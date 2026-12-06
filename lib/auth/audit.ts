import 'server-only'
import { getDb } from '../db/client'
import { activityLog } from '../db/schema'

export type AuditInput = {
  actorId?: string | null
  action: string
  entityType: string
  entityId?: string | null
  metadata?: Record<string, unknown>
  ipHash?: string | null
}

/**
 * Audit writes must never break the action being audited (for example, a
 * successful login should not fail because the log insert failed).
 */
export function audit(input: AuditInput): void {
  try {
    let metadataJson = '{}'
    try {
      metadataJson = JSON.stringify(input.metadata ?? {}).slice(0, 4000)
    } catch {
      metadataJson = '{}'
    }

    getDb()
      .insert(activityLog)
      .values({
        actorId: input.actorId ?? null,
        action: input.action.slice(0, 100),
        entityType: input.entityType.slice(0, 60),
        entityId: input.entityId ?? null,
        metadataJson,
        ipHash: input.ipHash ?? null,
      })
      .run()
  } catch (error) {
    console.error('[audit] Could not write activity entry.', error instanceof Error ? error.message : 'unknown')
  }
}
