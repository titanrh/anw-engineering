import type { DatabaseSync, DatabaseSyncOptions, StatementResultingChanges } from 'node:sqlite'
import type { MigrationConfig } from 'drizzle-orm/migrator'
import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core'
import type { DrizzleConfig } from 'drizzle-orm'

export type DrizzleNodeSQLiteDatabaseConfig =
  | ({ source?: string } & DatabaseSyncOptions)
  | string
  | undefined

export declare class NodeSQLiteDatabase<
  TSchema extends Record<string, unknown> = Record<string, never>,
> extends BaseSQLiteDatabase<'sync', StatementResultingChanges, TSchema> {}

export declare function drizzle<
  TSchema extends Record<string, unknown> = Record<string, never>,
>(
  ...params:
    | []
    | [DatabaseSync | string]
    | [DatabaseSync | string, DrizzleConfig<TSchema>]
    | [
        DrizzleConfig<TSchema> &
          (
            | { connection?: DrizzleNodeSQLiteDatabaseConfig }
            | { client: DatabaseSync }
          ),
      ]
): NodeSQLiteDatabase<TSchema> & { $client: DatabaseSync }

export declare function migrate<
  TSchema extends Record<string, unknown> = Record<string, never>,
>(db: NodeSQLiteDatabase<TSchema>, config: string | MigrationConfig): void
