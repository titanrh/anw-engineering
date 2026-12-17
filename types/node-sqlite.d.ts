declare module 'node:sqlite' {
  export type SQLInputValue = null | number | bigint | string | Uint8Array
  export type SQLOutputValue = null | number | bigint | string | Uint8Array

  export interface StatementResultingChanges {
    changes: number | bigint
    lastInsertRowid: number | bigint
  }

  export interface DatabaseSyncOptions {
    open?: boolean
    readOnly?: boolean
    enableForeignKeyConstraints?: boolean
    enableDoubleQuotedStringLiterals?: boolean
    allowExtension?: boolean
    timeout?: number
  }

  export interface StatementSync {
    all(...anonymousParameters: SQLInputValue[]): Record<string, SQLOutputValue>[] | SQLOutputValue[][]
    get(...anonymousParameters: SQLInputValue[]): Record<string, SQLOutputValue> | SQLOutputValue[] | undefined
    run(...anonymousParameters: SQLInputValue[]): StatementResultingChanges
    setReadBigInts(enabled: boolean): void
    setReturnArrays(enabled: boolean): void
  }

  export class DatabaseSync {
    constructor(location: string, options?: DatabaseSyncOptions)
    open(): void
    close(): void
    exec(sql: string): void
    prepare(sql: string): StatementSync
  }
}
