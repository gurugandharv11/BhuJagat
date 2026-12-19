import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { getDb } from '../db/database.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
const router = Router();
// Enquiries
router.post('/enquiries', requireAuth, (req, res) => {
    const schema = z.object({
        propertyId: z.string().min(2),
        message: z.string().min(5).max(1000),
        buyerPhone: z.string().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid enquiry' });
        return;
    }
    const db = getDb();
    const prop = db.prepare('SELECT id, seller_id, code, title_hi FROM properties WHERE id = ?').get(parsed.data.propertyId);
    if (!prop) {
        res.status(404).json({ error: 'Property not found.' });
        return;
    }
    const id = crypto.randomUUID();
    db.prepare(`
    INSERT INTO enquiries (id, property_id, buyer_id, seller_id, message, buyer_phone)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, String(prop.id), req.user.id, String(prop.seller_id), parsed.data.message, parsed.data.buyerPhone || req.user.phone);
    db.prepare(`
    INSERT INTO notifications (id, user_id, title_en, title_hi, body_en, body_hi, kind, link)
    VALUES (?, ?, ?, ?, ?, ?, 'ENQUIRY', '/dashboard')
  `).run(crypto.randomUUID(), String(prop.seller_id), `New Enquiry on ${prop.code}`, `${prop.code} पर नई पूछताछ`, `${req.user.name} sent an enquiry regarding your listing.`, `${req.user.name} ने आपके विज्ञापन के संबंध में संदेश भेजा है।`);
    res.status(201).json({ ok: true, id });
});
router.get('/enquiries', requireAuth, (req, res) => {
    const db = getDb();
    const rows = db.prepare(`
    SELECT e.*, p.code as property_code, p.title_en, p.title_hi,
      ub.name as buyer_name, us.name as seller_name
    FROM enquiries e
    JOIN properties p ON p.id = e.property_id
    JOIN users ub ON ub.id = e.buyer_id
    JOIN users us ON us.id = e.seller_id
    WHERE e.buyer_id = ? OR e.seller_id = ?
    ORDER BY e.created_at DESC
  `).all(req.user.id, req.user.id);
    res.json({ enquiries: rows });
});
// Site Visits
router.post('/site-visits', requireAuth, (req, res) => {
    const schema = z.object({
        propertyId: z.string().min(2),
        preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        preferredSlot: z.enum(['MORNING', 'AFTERNOON', 'EVENING']),
        note: z.string().max(400).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid visit request' });
        return;
    }
    const db = getDb();
    const prop = db.prepare('SELECT id, seller_id, code FROM properties WHERE id = ?').get(parsed.data.propertyId);
    if (!prop) {
        res.status(404).json({ error: 'Property not found.' });
        return;
    }
    const id = crypto.randomUUID();
    db.prepare(`
    INSERT INTO site_visits (id, property_id, buyer_id, seller_id, preferred_date, preferred_slot, note)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, String(prop.id), req.user.id, String(prop.seller_id), parsed.data.preferredDate, parsed.data.preferredSlot, parsed.data.note || null);
    db.prepare(`
    INSERT INTO notifications (id, user_id, title_en, title_hi, body_en, body_hi, kind, link)
    VALUES (?, ?, ?, ?, ?, ?, 'VISIT', '/dashboard')
  `).run(crypto.randomUUID(), String(prop.seller_id), `Site Visit Request: ${prop.code}`, `ज़मीन देखने का अनुरोध: ${prop.code}`, `Requested date: ${parsed.data.preferredDate} (${parsed.data.preferredSlot})`, `तारीख: ${parsed.data.preferredDate} (${parsed.data.preferredSlot})`);
    res.status(201).json({ ok: true, id, status: 'REQUESTED' });
});
router.get('/site-visits', requireAuth, (req, res) => {
    const db = getDb();
    const rows = db.prepare(`
    SELECT sv.*, p.code as property_code, p.title_en, p.title_hi, ub.name as buyer_name, us.name as seller_name
    FROM site_visits sv
    JOIN properties p ON p.id = sv.property_id
    JOIN users ub ON ub.id = sv.buyer_id
    JOIN users us ON us.id = sv.seller_id
    WHERE sv.buyer_id = ? OR sv.seller_id = ?
    ORDER BY sv.created_at DESC
  `).all(req.user.id, req.user.id);
    res.json({ siteVisits: rows });
});
router.patch('/site-visits/:id', requireAuth, (req, res) => {
    const db = getDb();
    const status = String(req.body?.status || '');
    if (!['CONFIRMED', 'COMPLETED', 'CANCELLED'].includes(status)) {
        res.status(400).json({ error: 'Invalid status.' });
        return;
    }
    const visit = db.prepare('SELECT * FROM site_visits WHERE id = ?').get(req.params.id);
    if (!visit) {
        res.status(404).json({ error: 'Visit not found.' });
        return;
    }
    if (visit.buyer_id !== req.user.id && visit.seller_id !== req.user.id) {
        res.status(403).json({ error: 'Forbidden.' });
        return;
    }
    db.prepare('UPDATE site_visits SET status = ? WHERE id = ?').run(status, req.params.id);
    res.json({ ok: true, status });
});
// Favourites
router.get('/favourites', requireAuth, (req, res) => {
    const db = getDb();
    const rows = db.prepare(`
    SELECT p.id, p.code, p.title_en, p.title_hi, p.price_inr, p.area_value, p.area_unit, p.is_sample_data,
      d.name_en as district_name_en, d.name_hi as district_name_hi, p.photos_json, p.verification_level
    FROM favourites f
    JOIN properties p ON p.id = f.property_id
    JOIN districts d ON d.id = p.district_id
    WHERE f.user_id = ?
    ORDER BY f.created_at DESC
  `).all(req.user.id);
    res.json({ favourites: rows });
});
router.post('/favourites/toggle', requireAuth, (req, res) => {
    const propertyId = String(req.body?.propertyId || '');
    if (!propertyId) {
        res.status(400).json({ error: 'propertyId required' });
        return;
    }
    const db = getDb();
    const existing = db.prepare('SELECT 1 FROM favourites WHERE user_id = ? AND property_id = ?').get(req.user.id, propertyId);
    if (existing) {
        db.prepare('DELETE FROM favourites WHERE user_id = ? AND property_id = ?').run(req.user.id, propertyId);
        res.json({ favourited: false });
    }
    else {
        db.prepare('INSERT INTO favourites (user_id, property_id) VALUES (?, ?)').run(req.user.id, propertyId);
        res.json({ favourited: true });
    }
});
// Saved searches
router.get('/saved-searches', requireAuth, (req, res) => {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM saved_searches WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
    res.json({ savedSearches: rows.map((r) => ({ ...r, filters: JSON.parse(String(r.filters_json || '{}')) })) });
});
router.post('/saved-searches', requireAuth, (req, res) => {
    const db = getDb();
    const label = String(req.body?.label || 'Saved Land Search').slice(0, 120);
    const filters = req.body?.filters || {};
    const id = crypto.randomUUID();
    db.prepare('INSERT INTO saved_searches (id, user_id, label, filters_json) VALUES (?, ?, ?, ?)').run(id, req.user.id, label, JSON.stringify(filters));
    res.status(201).json({ ok: true, id });
});
router.delete('/saved-searches/:id', requireAuth, (req, res) => {
    const db = getDb();
    db.prepare('DELETE FROM saved_searches WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    res.json({ ok: true });
});
// Chat messages
router.get('/messages', requireAuth, (req, res) => {
    const db = getDb();
    const rows = db.prepare(`
    SELECT m.*, us.name as sender_name, ur.name as recipient_name, p.code as property_code
    FROM chat_messages m
    JOIN users us ON us.id = m.sender_id
    JOIN users ur ON ur.id = m.recipient_id
    LEFT JOIN properties p ON p.id = m.property_id
    WHERE m.sender_id = ? OR m.recipient_id = ?
    ORDER BY m.created_at DESC LIMIT 100
  `).all(req.user.id, req.user.id);
    res.json({ messages: rows });
});
router.post('/messages', requireAuth, (req, res) => {
    const schema = z.object({
        recipientId: z.string().min(2),
        propertyId: z.string().optional().nullable(),
        body: z.string().min(1).max(1000),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: 'Invalid message.' });
        return;
    }
    const db = getDb();
    const { recipientId, propertyId, body } = parsed.data;
    const pair = [req.user.id, recipientId].sort().join(':');
    const threadKey = propertyId ? `${propertyId}:${pair}` : pair;
    const id = crypto.randomUUID();
    db.prepare(`
    INSERT INTO chat_messages (id, thread_key, property_id, sender_id, recipient_id, body)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, threadKey, propertyId || null, req.user.id, recipientId, body.trim());
    res.status(201).json({ ok: true, id, threadKey });
});
// Notifications
router.get('/notifications', requireAuth, (req, res) => {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30').all(req.user.id);
    res.json({ notifications: rows });
});
router.patch('/notifications/read-all', requireAuth, (req, res) => {
    const db = getDb();
    db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user.id);
    res.json({ ok: true });
});
// Fraud / Dispute Reporting (allowed logged-in or anonymous with contact)
router.post('/fraud-reports', optionalAuth, (req, res) => {
    const schema = z.object({
        propertyId: z.string().optional().nullable(),
        reporterPhone: z.string().max(15).optional(),
        reason: z.string().min(3).max(80),
        details: z.string().min(10).max(1500),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please provide clear report details.' });
        return;
    }
    const db = getDb();
    const id = crypto.randomUUID();
    db.prepare(`
    INSERT INTO fraud_reports (id, property_id, reporter_id, reporter_phone, reason, details, status)
    VALUES (?, ?, ?, ?, ?, ?, 'OPEN')
  `).run(id, parsed.data.propertyId || null, req.user?.id || null, parsed.data.reporterPhone || req.user?.phone || null, parsed.data.reason, parsed.data.details);
    res.status(201).json({ ok: true, id, message: 'Fraud complaint submitted to BhuJagat Safety Team.' });
});
export default router;
//# sourceMappingURL=interactions.js.map