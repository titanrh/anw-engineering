/**
 * Drizzle ORM SQLite adapter backed by Node.js built-in `node:sqlite` (DatabaseSync).
 * Preserves synchronous Drizzle query and migration semantics on drizzle-orm@0.45.x
 * without any native third-party addon.
 */
import { DatabaseSync } from 'node:sqlite'
import {
  DefaultLogger,
  NoopLogger,
  createTableRelationsHelpers,
  entityKind,
  extractTablesRelationalConfig,
  fillPlaceholders,
  mapResultRow,
  sql,
} from 'drizzle-orm'
import { NoopCache } from 'drizzle-orm/cache/core'
import { readMigrationFiles } from 'drizzle-orm/migrator'
import {
  BaseSQLiteDatabase,
  SQLitePreparedQuery as PreparedQueryBase,
  SQLiteSession,
  SQLiteSyncDialect,
  SQLiteTransaction,
} from 'drizzle-orm/sqlite-core'
import { isConfig } from 'drizzle-orm/utils'

function normalizeRow(row) {
  return { ...row }
}

export class NodeSQLiteDatabase extends BaseSQLiteDatabase {
  static [entityKind] = 'NodeSQLiteDatabase'
}

export class NodeSQLiteTransaction extends SQLiteTransaction {
  static [entityKind] = 'NodeSQLiteTransaction'

  transaction(transaction) {
    const savepointName = `sp${this.nestedIndex}`
    const tx = new NodeSQLiteTransaction(
      'sync',
      this.dialect,
      this.session,
      this.schema,
      this.nestedIndex + 1,
    )
    this.session.run(sql.raw(`savepoint ${savepointName}`))
    try {
      const result = transaction(tx)
      this.session.run(sql.raw(`release savepoint ${savepointName}`))
      return result
    } catch (err) {
      try {
        this.session.run(sql.raw(`rollback to savepoint ${savepointName}`))
        this.session.run(sql.raw(`release savepoint ${savepointName}`))
      } catch {
        /* Preserve the original transaction error if rollback fails. */
      }
      throw err
    }
  }
}

export class NodeSQLitePreparedQuery extends PreparedQueryBase {
  static [entityKind] = 'NodeSQLitePreparedQuery'

  constructor(
    stmt,
    query,
    logger,
    cache,
    queryMetadata,
    cacheConfig,
    fields,
    executeMethod,
    isResponseInArrayModeFlag,
    customResultMapper,
  ) {
    super('sync', executeMethod, query, cache, queryMetadata, cacheConfig)
    this.stmt = stmt
    this.logger = logger
    this.fields = fields
    this._isResponseInArrayMode = isResponseInArrayModeFlag
    this.customResultMapper = customResultMapper
  }

  run(placeholderValues) {
    const params = fillPlaceholders(this.query.params, placeholderValues ?? {})
    this.logger.logQuery(this.query.sql, params)
    this.stmt.setReturnArrays(false)
    return this.stmt.run(...params)
  }

  all(placeholderValues) {
    const { fields, joinsNotNullableMap, query, logger, stmt, customResultMapper } = this
    if (!fields && !customResultMapper) {
      const params = fillPlaceholders(query.params, placeholderValues ?? {})
      logger.logQuery(query.sql, params)
      stmt.setReturnArrays(false)
      return stmt.all(...params).map(normalizeRow)
    }
    const rows = this.values(placeholderValues)
    if (customResultMapper) {
      return customResultMapper(rows)
    }
    return rows.map((row) => mapResultRow(fields, row, joinsNotNullableMap))
  }

  get(placeholderValues) {
    const params = fillPlaceholders(this.query.params, placeholderValues ?? {})
    this.logger.logQuery(this.query.sql, params)
    const { fields, stmt, joinsNotNullableMap, customResultMapper } = this
    if (!fields && !customResultMapper) {
      stmt.setReturnArrays(false)
      const row = stmt.get(...params)
      return row ? normalizeRow(row) : undefined
    }
    stmt.setReturnArrays(true)
    const row = stmt.get(...params)
    if (!row) {
      return undefined
    }
    if (customResultMapper) {
      return customResultMapper([row])
    }
    return mapResultRow(fields, row, joinsNotNullableMap)
  }

  values(placeholderValues) {
    const params = fillPlaceholders(this.query.params, placeholderValues ?? {})
    this.logger.logQuery(this.query.sql, params)
    this.stmt.setReturnArrays(true)
    return this.stmt.all(...params)
  }

  isResponseInArrayMode() {
    return this._isResponseInArrayMode
  }
}

export class NodeSQLiteSession extends SQLiteSession {
  static [entityKind] = 'NodeSQLiteSession'

  constructor(client, dialect, schema, options = {}) {
    super(dialect)
    this.client = client
    this.schema = schema
    this.logger = options.logger ?? new NoopLogger()
    this.cache = options.cache ?? new NoopCache()
    this.txDepth = 0
  }

  prepareQuery(
    query,
    fields,
    executeMethod,
    isResponseInArrayMode,
    customResultMapper,
    queryMetadata,
    cacheConfig,
  ) {
    const stmt = this.client.prepare(query.sql)
    return new NodeSQLitePreparedQuery(
      stmt,
      query,
      this.logger,
      this.cache,
      queryMetadata,
      cacheConfig,
      fields,
      executeMethod,
      isResponseInArrayMode,
      customResultMapper,
    )
  }

  transaction(transaction, config = {}) {
    if (this.txDepth > 0) {
      const savepointName = `sp_root_${this.txDepth}`
      const tx = new NodeSQLiteTransaction('sync', this.dialect, this, this.schema, this.txDepth)
      this.client.exec(`savepoint ${savepointName}`)
      this.txDepth += 1
      try {
        const result = transaction(tx)
        this.client.exec(`release savepoint ${savepointName}`)
        return result
      } catch (err) {
        try {
          this.client.exec(`rollback to savepoint ${savepointName}`)
          this.client.exec(`release savepoint ${savepointName}`)
        } catch {
          /* Preserve original error. */
        }
        throw err
      } finally {
        this.txDepth -= 1
      }
    }

    const tx = new NodeSQLiteTransaction('sync', this.dialect, this, this.schema)
    const behavior = config.behavior ? ` ${config.behavior.toUpperCase()}` : ''
    this.client.exec(`BEGIN${behavior}`)
    this.txDepth += 1
    try {
      const result = transaction(tx)
      this.client.exec('COMMIT')
      return result
    } catch (err) {
      try {
        this.client.exec('ROLLBACK')
      } catch {
        /* Preserve original error. */
      }
      throw err
    } finally {
      this.txDepth -= 1
    }
  }
}

function construct(client, config = {}) {
  const dialect = new SQLiteSyncDialect({ casing: config.casing })
  let logger
  if (config.logger === true) {
    logger = new DefaultLogger()
  } else if (config.logger !== false) {
    logger = config.logger
  }
  let schema
  if (config.schema) {
    const tablesConfig = extractTablesRelationalConfig(config.schema, createTableRelationsHelpers)
    schema = {
      fullSchema: config.schema,
      schema: tablesConfig.tables,
      tableNamesMap: tablesConfig.tableNamesMap,
    }
  }
  const session = new NodeSQLiteSession(client, dialect, schema, { logger })
  const db = new NodeSQLiteDatabase('sync', dialect, session, schema)
  db.$client = client
  return db
}

export function drizzle(...params) {
  if (params[0] === undefined || typeof params[0] === 'string') {
    const instance = new DatabaseSync(params[0] ?? ':memory:')
    return construct(instance, params[1])
  }
  if (isConfig(params[0])) {
    const { connection, client, ...drizzleConfig } = params[0]
    if (client) return construct(client, drizzleConfig)
    if (typeof connection === 'object') {
      const { source, ...options } = connection
      return construct(new DatabaseSync(source ?? ':memory:', options), drizzleConfig)
    }
    return construct(new DatabaseSync(connection ?? ':memory:'), drizzleConfig)
  }
  return construct(params[0], params[1])
}

export function migrate(db, config) {
  const migrations = readMigrationFiles(config)
  db.dialect.migrate(migrations, db.session, config)
}
