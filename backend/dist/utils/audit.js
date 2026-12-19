import crypto from 'node:crypto';
export function writeAuditLog(db, params) {
    db.prepare(`
    INSERT INTO audit_logs (id, actor_id, actor_role, action, target_type, target_id, metadata_json)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(crypto.randomUUID(), params.actorId ?? null, params.actorRole ?? null, params.action, params.targetType, params.targetId, JSON.stringify(params.metadata ?? {}));
}
//# sourceMappingURL=audit.js.map