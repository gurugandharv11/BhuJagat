import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { writeAuditLog } from '../utils/audit.js';
const router = Router();
router.use(requireAuth, requireRole('ADMIN', 'VERIFIER'));
router.get('/analytics', (_req, res) => {
    const db = getDb();
    const count = (sql) => Number(db.prepare(sql).get().c || 0);
    res.json({
        totalUsers: count('SELECT COUNT(*) as c FROM users'),
        totalListings: count('SELECT COUNT(*) as c FROM properties'),
        activeListings: count("SELECT COUNT(*) as c FROM properties WHERE status = 'ACTIVE'"),
        pendingReview: count("SELECT COUNT(*) as c FROM properties WHERE status = 'PENDING_REVIEW'"),
        openFraudReports: count("SELECT COUNT(*) as c FROM fraud_reports WHERE status IN ('OPEN','INVESTIGATING')"),
        landRecordSearches: count('SELECT COUNT(*) as c FROM land_record_searches'),
        reverseRequirements: count('SELECT COUNT(*) as c FROM buyer_requirements'),
        totalEnquiries: count('SELECT COUNT(*) as c FROM enquiries'),
    });
});
router.get('/listings', (req, res) => {
    const db = getDb();
    const status = req.query.status ? String(req.query.status) : null;
    let sql = `
    SELECT p.*, u.name as seller_name, u.phone as seller_phone,
      d.name_en as district_name_en, d.name_hi as district_name_hi,
      s.name_en as state_name_en
    FROM properties p
    JOIN users u ON u.id = p.seller_id
    JOIN districts d ON d.id = p.district_id
    JOIN states s ON s.id = p.state_id
  `;
    const params = [];
    if (status) {
        sql += ' WHERE p.status = ?';
        params.push(status);
    }
    sql += " ORDER BY p.status = 'PENDING_REVIEW' DESC, p.created_at DESC";
    res.json({ listings: db.prepare(sql).all(...params) });
});
router.patch('/listings/:id/moderate', (req, res) => {
    const schema = z.object({
        status: z.enum(['ACTIVE', 'CHANGES_REQUESTED', 'REJECTED', 'PENDING_REVIEW']),
        verificationLevel: z.enum(['SELF_DECLARED', 'DOCUMENTS_UPLOADED', 'REVIEW_IN_PROGRESS', 'LEGAL_REVIEW_COMPLETED']).optional(),
        note: z.string().max(600).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: 'Invalid moderation payload.' });
        return;
    }
    const db = getDb();
    const prop = db.prepare('SELECT id, seller_id, code FROM properties WHERE id = ?').get(req.params.id);
    if (!prop) {
        res.status(404).json({ error: 'Listing not found.' });
        return;
    }
    const d = parsed.data;
    db.prepare(`
    UPDATE properties SET
      status = ?,
      verification_level = COALESCE(?, verification_level),
      moderation_note = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `).run(d.status, d.verificationLevel || null, d.note || null, String(prop.id));
    writeAuditLog(db, {
        actorId: req.user.id,
        actorRole: req.user.role,
        action: 'PROPERTY_MODERATED',
        targetType: 'PROPERTY',
        targetId: String(prop.id),
        metadata: { status: d.status, verificationLevel: d.verificationLevel, note: d.note },
    });
    res.json({ ok: true });
});
router.get('/users', requireRole('ADMIN'), (_req, res) => {
    const db = getDb();
    const users = db.prepare('SELECT id, phone, name, email, role, is_phone_verified, kyc_status, is_active, created_at FROM users ORDER BY created_at DESC').all();
    res.json({ users });
});
router.patch('/users/:id/role', requireRole('ADMIN'), (req, res) => {
    const role = String(req.body?.role || '');
    if (!['USER', 'SELLER', 'AGENT', 'VERIFIER', 'ADMIN'].includes(role)) {
        res.status(400).json({ error: 'Invalid role.' });
        return;
    }
    const db = getDb();
    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, req.params.id);
    writeAuditLog(db, {
        actorId: req.user.id,
        actorRole: req.user.role,
        action: 'USER_ROLE_UPDATED',
        targetType: 'USER',
        targetId: String(req.params.id),
        metadata: { newRole: role },
    });
    res.json({ ok: true });
});
router.get('/fraud-reports', (_req, res) => {
    const db = getDb();
    const rows = db.prepare(`
    SELECT fr.*, p.code as property_code, p.title_en
    FROM fraud_reports fr
    LEFT JOIN properties p ON p.id = fr.property_id
    ORDER BY fr.status = 'OPEN' DESC, fr.created_at DESC
  `).all();
    res.json({ reports: rows });
});
router.patch('/fraud-reports/:id', (req, res) => {
    const status = String(req.body?.status || '');
    if (!['OPEN', 'INVESTIGATING', 'RESOLVED', 'DISMISSED'].includes(status)) {
        res.status(400).json({ error: 'Invalid status.' });
        return;
    }
    const db = getDb();
    db.prepare("UPDATE fraud_reports SET status = ?, resolution_note = ?, handled_by = ?, updated_at = datetime('now') WHERE id = ?")
        .run(status, req.body?.resolutionNote || null, req.user.id, req.params.id);
    writeAuditLog(db, {
        actorId: req.user.id,
        actorRole: req.user.role,
        action: 'FRAUD_REPORT_UPDATED',
        targetType: 'FRAUD_REPORT',
        targetId: String(req.params.id),
        metadata: { status },
    });
    res.json({ ok: true });
});
router.get('/audit-logs', (_req, res) => {
    const db = getDb();
    const rows = db.prepare(`
    SELECT a.*, u.name as actor_name
    FROM audit_logs a
    LEFT JOIN users u ON u.id = a.actor_id
    ORDER BY a.created_at DESC LIMIT 100
  `).all();
    res.json({ logs: rows });
});
router.patch('/unit-conversions/:id', requireRole('ADMIN'), (req, res) => {
    const sqft = Number(req.body?.sqftPerUnit);
    if (!Number.isFinite(sqft) || sqft <= 0) {
        res.status(400).json({ error: 'sqftPerUnit must be positive.' });
        return;
    }
    const db = getDb();
    db.prepare("UPDATE unit_conversions SET sqft_per_unit = ?, note_en = COALESCE(?, note_en), note_hi = COALESCE(?, note_hi), updated_by = ?, updated_at = datetime('now') WHERE id = ?")
        .run(sqft, req.body?.noteEn || null, req.body?.noteHi || null, req.user.id, req.params.id);
    writeAuditLog(db, {
        actorId: req.user.id,
        actorRole: req.user.role,
        action: 'UNIT_CONVERSION_UPDATED',
        targetType: 'UNIT_CONVERSION',
        targetId: String(req.params.id),
        metadata: { sqftPerUnit: sqft },
    });
    res.json({ ok: true });
});
export default router;
//# sourceMappingURL=admin.js.map