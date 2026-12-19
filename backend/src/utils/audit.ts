import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';

export function writeAuditLog(
  db: DatabaseSync,
  params: {
    actorId?: string | null;
    actorRole?: string | null;
    action: string;
    targetType: string;
    targetId: string;
    metadata?: Record<string, unknown>;
  }
) {
  db.prepare(`
    INSERT INTO audit_logs (id, actor_id, actor_role, action, target_type, target_id, metadata_json)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    crypto.randomUUID(),
    params.actorId ?? null,
    params.actorRole ?? null,
    params.action,
    params.targetType,
    params.targetId,
    JSON.stringify(params.metadata ?? {})
  );
}
