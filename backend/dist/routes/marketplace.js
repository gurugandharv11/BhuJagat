import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { getDb } from '../db/database.js';
import { env } from '../config/env.js';
import { requireAuth } from '../middleware/auth.js';
import { writeAuditLog } from '../utils/audit.js';
const router = Router();
// ---------- REVERSE MARKETPLACE ----------
router.get('/requirements', (_req, res) => {
    const db = getDb();
    const rows = db.prepare(`
    SELECT r.*, s.name_en as state_name_en, s.name_hi as state_name_hi,
      d.name_en as district_name_en, d.name_hi as district_name_hi,
      u.name as buyer_name,
      (SELECT COUNT(*) FROM requirement_responses rr WHERE rr.requirement_id = r.id) as responses_count
    FROM buyer_requirements r
    JOIN states s ON s.id = r.state_id
    JOIN districts d ON d.id = r.district_id
    JOIN users u ON u.id = r.buyer_id
    ORDER BY r.created_at DESC
  `).all();
    res.json({ requirements: rows });
});
router.post('/requirements', requireAuth, (req, res) => {
    const schema = z.object({
        title: z.string().min(8).max(180),
        stateId: z.enum(['up', 'br']),
        districtId: z.string().min(2),
        preferredAreaNote: z.string().max(200).optional(),
        landType: z.enum(['AGRICULTURAL', 'RESIDENTIAL', 'COMMERCIAL', 'PLOT', 'ORCHARD', 'INDUSTRIAL']),
        budgetMinInr: z.number().nonnegative().default(0),
        budgetMaxInr: z.number().positive(),
        minAreaValue: z.number().positive(),
        areaUnit: z.string().min(2),
        purpose: z.string().max(200).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid requirement' });
        return;
    }
    const db = getDb();
    const d = parsed.data;
    const id = crypto.randomUUID();
    db.prepare(`
    INSERT INTO buyer_requirements (id, buyer_id, title, state_id, district_id, preferred_area_note, land_type, budget_min_inr, budget_max_inr, min_area_value, area_unit, purpose)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, req.user.id, d.title, d.stateId, d.districtId, d.preferredAreaNote || null, d.landType, d.budgetMinInr, d.budgetMaxInr, d.minAreaValue, d.areaUnit, d.purpose || null);
    res.status(201).json({ ok: true, id });
});
router.get('/requirements/:id/responses', requireAuth, (req, res) => {
    const db = getDb();
    const rows = db.prepare(`
    SELECT rr.*, u.name as seller_name, p.code as property_code
    FROM requirement_responses rr
    JOIN users u ON u.id = rr.seller_id
    LEFT JOIN properties p ON p.id = rr.property_id
    WHERE rr.requirement_id = ?
    ORDER BY rr.created_at DESC
  `).all(req.params.id);
    res.json({ responses: rows });
});
router.post('/requirements/:id/respond', requireAuth, (req, res) => {
    const schema = z.object({
        propertyId: z.string().optional().nullable(),
        message: z.string().min(8).max(800),
        offeredPriceInr: z.number().positive().optional().nullable(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid response' });
        return;
    }
    const db = getDb();
    const reqRow = db.prepare('SELECT id, buyer_id, title FROM buyer_requirements WHERE id = ?').get(req.params.id);
    if (!reqRow) {
        res.status(404).json({ error: 'Requirement not found.' });
        return;
    }
    const id = crypto.randomUUID();
    db.prepare(`
    INSERT INTO requirement_responses (id, requirement_id, seller_id, property_id, message, offered_price_inr)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, String(reqRow.id), req.user.id, parsed.data.propertyId || null, parsed.data.message, parsed.data.offeredPriceInr || null);
    db.prepare(`
    INSERT INTO notifications (id, user_id, title_en, title_hi, body_en, body_hi, kind, link)
    VALUES (?, ?, ?, ?, ?, ?, 'REQUIREMENT', '/requirements')
  `).run(crypto.randomUUID(), String(reqRow.buyer_id), 'New Match for Your Land Requirement', 'आपकी ज़मीन मांग पर विक्रेता का जवाब आया', `${req.user.name} responded to "${reqRow.title}".`, `${req.user.name} ने आपकी मांग पर प्रस्ताव भेजा है।`);
    res.status(201).json({ ok: true, id });
});
// ---------- AUCTIONS (DEMO WORKFLOW WITH LEGAL SAFEGUARDS) ----------
router.get('/auctions', (_req, res) => {
    const db = getDb();
    const rows = db.prepare(`
    SELECT a.*, d.name_en as district_name_en, d.name_hi as district_name_hi,
      s.name_en as state_name_en, s.name_hi as state_name_hi,
      (SELECT COUNT(*) FROM auction_bids b WHERE b.auction_id = a.id) as bid_count
    FROM auctions a
    JOIN districts d ON d.id = a.district_id
    JOIN states s ON s.id = a.state_id
    ORDER BY a.status = 'LIVE' DESC, a.starts_at ASC
  `).all();
    res.json({
        razorpayEnabled: env.RAZORPAY_ENABLED,
        auctions: rows.map((r) => ({ ...r, isSampleDemo: Boolean(r.is_sample_demo) })),
    });
});
router.post('/auctions/:id/bid', requireAuth, (req, res) => {
    const amountInr = Number(req.body?.amountInr);
    const rulesAccepted = Boolean(req.body?.rulesAccepted);
    if (!rulesAccepted) {
        res.status(400).json({ error: 'Please read and accept the auction legal workflow rules.' });
        return;
    }
    const db = getDb();
    const auc = db.prepare('SELECT * FROM auctions WHERE id = ?').get(req.params.id);
    if (!auc) {
        res.status(404).json({ error: 'Auction not found.' });
        return;
    }
    if (auc.status !== 'LIVE') {
        res.status(400).json({ error: 'Bidding is only open for LIVE auctions.' });
        return;
    }
    const minRequired = Number(auc.current_bid_inr) + Number(auc.min_increment_inr);
    if (!Number.isFinite(amountInr) || amountInr < minRequired) {
        res.status(400).json({ error: `Minimum valid bid is ₹${minRequired.toLocaleString('en-IN')}.` });
        return;
    }
    const isVerifiedBidder = req.user.kycStatus === 'VERIFIED_BY_PROVIDER';
    const bidId = crypto.randomUUID();
    db.prepare(`
    INSERT INTO auction_bids (id, auction_id, bidder_id, amount_inr, is_verified_bidder)
    VALUES (?, ?, ?, ?, ?)
  `).run(bidId, String(auc.id), req.user.id, amountInr, isVerifiedBidder ? 1 : 0);
    db.prepare('UPDATE auctions SET current_bid_inr = ? WHERE id = ?').run(amountInr, String(auc.id));
    writeAuditLog(db, {
        actorId: req.user.id,
        actorRole: req.user.role,
        action: 'DEMO_AUCTION_BID',
        targetType: 'AUCTION',
        targetId: String(auc.id),
        metadata: { amountInr, isVerifiedBidder, isSampleDemo: Boolean(auc.is_sample_demo) },
    });
    res.status(201).json({ ok: true, bidId, currentBidInr: amountInr, isSampleDemo: Boolean(auc.is_sample_demo) });
});
export default router;
//# sourceMappingURL=marketplace.js.map