import { Router } from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import multer from 'multer';
import { z } from 'zod';
import { getDb } from '../db/database.js';
import { env } from '../config/env.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { convertArea } from '../utils/units.js';
import { writeAuditLog } from '../utils/audit.js';
import { buildLandDnaReport } from '../services/landServices.js';
const router = Router();
const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, env.UPLOAD_DIR),
    filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase().slice(0, 10);
        const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'];
        const safeExt = allowed.includes(ext) ? ext : '.bin';
        cb(null, `${crypto.randomUUID()}${safeExt}`);
    },
});
const upload = multer({
    storage,
    limits: { fileSize: 8 * 1024 * 1024 },
});
function formatProperty(row, includePrivate = false) {
    let photos = [];
    let facilities = [];
    try {
        photos = JSON.parse(String(row.photos_json || '[]'));
    }
    catch {
        photos = [];
    }
    try {
        facilities = JSON.parse(String(row.nearby_facilities_json || '[]'));
    }
    catch {
        facilities = [];
    }
    const phone = row.seller_phone ? String(row.seller_phone) : '';
    const maskedPhone = phone.length >= 10 ? `${phone.slice(0, 2)}******${phone.slice(-2)}` : '';
    return {
        id: row.id,
        code: row.code,
        sellerId: row.seller_id,
        sellerName: row.seller_name || 'Seller',
        sellerType: row.seller_type,
        sellerPhoneMasked: maskedPhone,
        sellerPhone: includePrivate ? phone : undefined,
        whatsappNumber: phone ? `91${phone}` : undefined,
        titleEn: row.title_en,
        titleHi: row.title_hi,
        descriptionEn: row.description_en,
        descriptionHi: row.description_hi,
        landType: row.land_type,
        stateId: row.state_id,
        stateNameEn: row.state_name_en,
        stateNameHi: row.state_name_hi,
        districtId: row.district_id,
        districtNameEn: row.district_name_en,
        districtNameHi: row.district_name_hi,
        districtSlug: row.district_slug,
        tehsilId: row.tehsil_id,
        tehsilNameEn: row.tehsil_name_en,
        tehsilNameHi: row.tehsil_name_hi,
        blockId: row.block_id,
        villageId: row.village_id,
        villageNameEn: row.village_name_en,
        villageNameHi: row.village_name_hi,
        villageSlug: row.village_slug,
        landmark: row.landmark,
        lat: row.lat,
        lng: row.lng,
        boundarySource: row.boundary_source || 'NONE',
        areaValue: Number(row.area_value),
        areaUnit: row.area_unit,
        areaSqftApprox: Number(row.area_sqft_approx),
        conversionPresetId: row.conversion_preset_id,
        priceInr: Number(row.price_inr),
        pricePerSqftApprox: Number(row.area_sqft_approx) > 0 ? Math.round(Number(row.price_inr) / Number(row.area_sqft_approx)) : 0,
        isNegotiable: Boolean(row.is_negotiable),
        roadWidthFt: row.road_width_ft ? Number(row.road_width_ft) : null,
        facing: row.facing,
        hasBoundaryWall: Boolean(row.has_boundary_wall),
        hasWater: Boolean(row.has_water),
        hasElectricity: Boolean(row.has_electricity),
        ownershipDeclared: Boolean(row.ownership_declared),
        khasraNumber: includePrivate ? row.khasra_number_private : undefined,
        khataNumber: includePrivate ? row.khata_number_private : undefined,
        hasKhasraProvided: Boolean(row.khasra_number_private),
        status: row.status,
        verificationLevel: row.verification_level,
        moderationNote: row.moderation_note,
        isSampleData: Boolean(row.is_sample_data),
        isFeatured: Boolean(row.is_featured),
        photos,
        videoUrl: row.video_url,
        nearbyFacilities: facilities,
        viewsCount: Number(row.views_count || 0),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}
const baseSelect = `
  SELECT p.*,
    s.name_en as state_name_en, s.name_hi as state_name_hi,
    d.name_en as district_name_en, d.name_hi as district_name_hi, d.slug as district_slug,
    t.name_en as tehsil_name_en, t.name_hi as tehsil_name_hi,
    v.name_en as village_name_en, v.name_hi as village_name_hi, v.slug as village_slug,
    u.name as seller_name, u.phone as seller_phone
  FROM properties p
  JOIN states s ON s.id = p.state_id
  JOIN districts d ON d.id = p.district_id
  JOIN tehsils_anchals t ON t.id = p.tehsil_id
  JOIN villages v ON v.id = p.village_id
  JOIN users u ON u.id = p.seller_id
`;
router.get('/', optionalAuth, (req, res) => {
    const db = getDb();
    const { stateId, districtId, tehsilId, villageId, landType, sellerType, verificationLevel, minBudget, maxBudget, minAreaSqft, maxAreaSqft, q, featured, sort, status, mine, } = req.query;
    let sql = `${baseSelect} WHERE 1=1`;
    const params = [];
    if (mine === 'true' && req.user) {
        sql += ' AND p.seller_id = ?';
        params.push(req.user.id);
    }
    else if (status && req.user && (req.user.role === 'ADMIN' || req.user.role === 'VERIFIER')) {
        sql += ' AND p.status = ?';
        params.push(String(status));
    }
    else {
        sql += " AND p.status = 'ACTIVE'";
    }
    if (stateId) {
        sql += ' AND p.state_id = ?';
        params.push(String(stateId));
    }
    if (districtId) {
        sql += ' AND p.district_id = ?';
        params.push(String(districtId));
    }
    if (tehsilId) {
        sql += ' AND p.tehsil_id = ?';
        params.push(String(tehsilId));
    }
    if (villageId) {
        sql += ' AND p.village_id = ?';
        params.push(String(villageId));
    }
    if (landType) {
        sql += ' AND p.land_type = ?';
        params.push(String(landType));
    }
    if (sellerType) {
        sql += ' AND p.seller_type = ?';
        params.push(String(sellerType));
    }
    if (verificationLevel) {
        sql += ' AND p.verification_level = ?';
        params.push(String(verificationLevel));
    }
    if (featured === 'true') {
        sql += ' AND p.is_featured = 1';
    }
    if (minBudget) {
        sql += ' AND p.price_inr >= ?';
        params.push(Number(minBudget));
    }
    if (maxBudget) {
        sql += ' AND p.price_inr <= ?';
        params.push(Number(maxBudget));
    }
    if (minAreaSqft) {
        sql += ' AND p.area_sqft_approx >= ?';
        params.push(Number(minAreaSqft));
    }
    if (maxAreaSqft) {
        sql += ' AND p.area_sqft_approx <= ?';
        params.push(Number(maxAreaSqft));
    }
    if (q) {
        const like = `%${String(q).trim().toLowerCase()}%`;
        sql += ` AND (LOWER(p.title_en) LIKE ? OR LOWER(p.title_hi) LIKE ? OR LOWER(d.name_en) LIKE ? OR LOWER(d.name_hi) LIKE ? OR LOWER(v.name_en) LIKE ? OR LOWER(v.name_hi) LIKE ? OR LOWER(p.code) LIKE ? OR LOWER(d.aliases_json) LIKE ?)`;
        params.push(like, like, like, like, like, like, like, like);
    }
    switch (String(sort || 'newest')) {
        case 'price_asc':
            sql += ' ORDER BY p.price_inr ASC';
            break;
        case 'price_desc':
            sql += ' ORDER BY p.price_inr DESC';
            break;
        case 'area_desc':
            sql += ' ORDER BY p.area_sqft_approx DESC';
            break;
        default: sql += ' ORDER BY p.is_featured DESC, p.created_at DESC';
    }
    const rows = db.prepare(sql).all(...params);
    res.json({
        total: rows.length,
        properties: rows.map((r) => formatProperty(r, Boolean(req.user && (req.user.id === r.seller_id || req.user.role === 'ADMIN' || req.user.role === 'VERIFIER')))),
    });
});
router.get('/compare', (req, res) => {
    const idsParam = String(req.query.ids || '').trim();
    if (!idsParam) {
        res.json({ properties: [] });
        return;
    }
    const ids = idsParam.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 4);
    const db = getDb();
    const placeholders = ids.map(() => '?').join(',');
    const rows = db.prepare(`${baseSelect} WHERE p.id IN (${placeholders}) AND p.status = 'ACTIVE'`).all(...ids);
    res.json({ properties: rows.map((r) => formatProperty(r, false)) });
});
router.get('/:id', optionalAuth, (req, res) => {
    const db = getDb();
    const row = db.prepare(`${baseSelect} WHERE p.id = ? OR p.code = ?`).get(req.params.id, req.params.id);
    if (!row) {
        res.status(404).json({ error: 'Property listing not found.' });
        return;
    }
    const isPrivileged = Boolean(req.user && (req.user.id === row.seller_id || req.user.role === 'ADMIN' || req.user.role === 'VERIFIER'));
    if (row.status !== 'ACTIVE' && !isPrivileged) {
        res.status(404).json({ error: 'Listing is not publicly available.' });
        return;
    }
    db.prepare('UPDATE properties SET views_count = views_count + 1 WHERE id = ?').run(String(row.id));
    let isFavourite = false;
    if (req.user) {
        const fav = db.prepare('SELECT 1 FROM favourites WHERE user_id = ? AND property_id = ?').get(req.user.id, String(row.id));
        isFavourite = Boolean(fav);
    }
    const documents = isPrivileged
        ? db.prepare('SELECT id, doc_type, original_filename, review_status, review_note, consent_share_with_buyers, created_at FROM property_documents WHERE property_id = ?').all(String(row.id))
        : [];
    res.json({
        property: formatProperty(row, isPrivileged),
        isFavourite,
        documents,
    });
});
router.get('/:id/land-dna', (req, res) => {
    const db = getDb();
    const row = db.prepare(`${baseSelect} WHERE p.id = ? OR p.code = ?`).get(req.params.id, req.params.id);
    if (!row) {
        res.status(404).json({ error: 'Property not found.' });
        return;
    }
    res.json({ landDna: buildLandDnaReport(row) });
});
const createPropertySchema = z.object({
    sellerType: z.enum(['OWNER', 'AGENT']).default('OWNER'),
    titleEn: z.string().min(5).max(200),
    titleHi: z.string().min(3).max(200).optional(),
    descriptionEn: z.string().max(3000).optional(),
    descriptionHi: z.string().max(3000).optional(),
    landType: z.enum(['AGRICULTURAL', 'RESIDENTIAL', 'COMMERCIAL', 'PLOT', 'ORCHARD', 'INDUSTRIAL']),
    stateId: z.enum(['up', 'br']),
    districtId: z.string().min(2),
    tehsilId: z.string().min(2),
    blockId: z.string().optional().nullable(),
    villageId: z.string().min(2),
    landmark: z.string().max(200).optional(),
    lat: z.number().min(20).max(32).optional().nullable(),
    lng: z.number().min(75).max(90).optional().nullable(),
    areaValue: z.number().positive(),
    areaUnit: z.enum(['bigha', 'kattha', 'dhur', 'biswa', 'dismil', 'acre', 'hectare', 'sqft', 'sqm']),
    customSqftPerUnit: z.number().positive().optional().nullable(),
    priceInr: z.number().positive(),
    isNegotiable: z.boolean().default(true),
    roadWidthFt: z.number().nonnegative().optional().nullable(),
    facing: z.string().max(30).optional(),
    hasBoundaryWall: z.boolean().default(false),
    hasWater: z.boolean().default(false),
    hasElectricity: z.boolean().default(false),
    khasraNumber: z.string().max(80).optional(),
    khataNumber: z.string().max(80).optional(),
    ownershipDeclared: z.literal(true, { errorMap: () => ({ message: 'Ownership declaration must be accepted.' }) }),
    photos: z.array(z.string()).max(8).optional(),
    videoUrl: z.string().max(300).optional(),
    nearbyFacilities: z.array(z.object({
        type: z.string(),
        labelEn: z.string(),
        labelHi: z.string(),
        distance: z.string(),
    })).optional(),
});
router.post('/', requireAuth, (req, res) => {
    const parsed = createPropertySchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid listing data', issues: parsed.error.issues });
        return;
    }
    const db = getDb();
    const d = parsed.data;
    const village = db.prepare('SELECT lat, lng FROM villages WHERE id = ?').get(d.villageId);
    const conversion = convertArea(db, d.areaValue, d.areaUnit, d.stateId, d.districtId, d.customSqftPerUnit ?? null);
    const id = crypto.randomUUID();
    const code = `BHJ-${d.stateId.toUpperCase()}-${Math.floor(10000 + crypto.randomInt(0, 89999))}`;
    const photos = d.photos && d.photos.length > 0 ? d.photos : ['theme:farmland-green'];
    db.prepare(`
    INSERT INTO properties (
      id, code, seller_id, seller_type, title_en, title_hi, description_en, description_hi,
      land_type, state_id, district_id, tehsil_id, block_id, village_id, landmark,
      lat, lng, boundary_source, area_value, area_unit, area_sqft_approx, conversion_preset_id,
      price_inr, is_negotiable, road_width_ft, facing, has_boundary_wall, has_water, has_electricity,
      khasra_number_private, khata_number_private, ownership_declared, status, verification_level,
      is_sample_data, is_featured, photos_json, video_url, nearby_facilities_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'NONE', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'PENDING_REVIEW', 'SELF_DECLARED', 0, 0, ?, ?, ?)
  `).run(id, code, req.user.id, d.sellerType, d.titleEn, d.titleHi || d.titleEn, d.descriptionEn || '', d.descriptionHi || d.descriptionEn || '', d.landType, d.stateId, d.districtId, d.tehsilId, d.blockId || null, d.villageId, d.landmark || null, d.lat ?? village?.lat ?? null, d.lng ?? village?.lng ?? null, d.areaValue, d.areaUnit, conversion.sqftApprox, conversion.presetUsed?.id || null, d.priceInr, d.isNegotiable ? 1 : 0, d.roadWidthFt ?? null, d.facing || null, d.hasBoundaryWall ? 1 : 0, d.hasWater ? 1 : 0, d.hasElectricity ? 1 : 0, d.khasraNumber || null, d.khataNumber || null, JSON.stringify(photos), d.videoUrl || null, JSON.stringify(d.nearbyFacilities || []));
    // Promote regular user to SELLER if they publish their first listing
    if (req.user.role === 'USER') {
        db.prepare("UPDATE users SET role = 'SELLER' WHERE id = ?").run(req.user.id);
    }
    db.prepare(`
    INSERT INTO notifications (id, user_id, title_en, title_hi, body_en, body_hi, kind, link)
    VALUES (?, ?, ?, ?, ?, ?, 'MODERATION', '/dashboard')
  `).run(crypto.randomUUID(), req.user.id, 'Listing Submitted for Moderation', 'विज्ञापन समीक्षा के लिए भेजा गया', `Your listing ${code} is in PENDING_REVIEW status. It will never be labeled legally verified without qualified review.`, `आपका विज्ञापन ${code} समीक्षाधीन है। बिना विशेषज्ञ जाँच के इसे कानूनी रूप से सत्यापित नहीं लिखा जाएगा।`);
    writeAuditLog(db, {
        actorId: req.user.id,
        actorRole: req.user.role,
        action: 'PROPERTY_CREATED',
        targetType: 'PROPERTY',
        targetId: id,
        metadata: { code, status: 'PENDING_REVIEW' },
    });
    const created = db.prepare(`${baseSelect} WHERE p.id = ?`).get(id);
    res.status(201).json({
        property: formatProperty(created, true),
        conversionUsed: conversion.presetUsed,
    });
});
// Upload site photos or private ownership documents
router.post('/:id/upload', requireAuth, upload.single('file'), (req, res) => {
    const db = getDb();
    const prop = db.prepare('SELECT id, seller_id, photos_json FROM properties WHERE id = ?').get(req.params.id);
    if (!prop) {
        res.status(404).json({ error: 'Property not found.' });
        return;
    }
    if (String(prop.seller_id) !== req.user.id && req.user.role !== 'ADMIN') {
        res.status(403).json({ error: 'Not authorized to upload to this listing.' });
        return;
    }
    if (!req.file) {
        res.status(400).json({ error: 'No file received.' });
        return;
    }
    const purpose = String(req.body.purpose || 'photo');
    if (purpose === 'document') {
        const docId = crypto.randomUUID();
        db.prepare(`
      INSERT INTO property_documents (id, property_id, uploaded_by, doc_type, storage_key, original_filename, mime_type, consent_share_with_buyers)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(docId, String(prop.id), req.user.id, String(req.body.docType || 'KHATAUNI_COPY'), req.file.filename, req.file.originalname, req.file.mimetype, req.body.consentShare === 'true' ? 1 : 0);
        db.prepare("UPDATE properties SET verification_level = CASE WHEN verification_level = 'SELF_DECLARED' THEN 'DOCUMENTS_UPLOADED' ELSE verification_level END WHERE id = ?").run(String(prop.id));
        writeAuditLog(db, {
            actorId: req.user.id,
            actorRole: req.user.role,
            action: 'DOCUMENT_UPLOADED',
            targetType: 'PROPERTY',
            targetId: String(prop.id),
            metadata: { docId, docType: req.body.docType || 'KHATAUNI_COPY' },
        });
        res.status(201).json({ ok: true, docId, reviewStatus: 'PENDING_ADMIN_REVIEW', private: true });
        return;
    }
    let photos = [];
    try {
        photos = JSON.parse(String(prop.photos_json || '[]'));
    }
    catch {
        photos = [];
    }
    const publicUrl = `/uploads/${req.file.filename}`;
    photos.push(publicUrl);
    db.prepare('UPDATE properties SET photos_json = ? WHERE id = ?').run(JSON.stringify(photos), String(prop.id));
    res.status(201).json({ ok: true, url: publicUrl, photos });
});
router.patch('/:id/status', requireAuth, (req, res) => {
    const db = getDb();
    const prop = db.prepare('SELECT id, seller_id FROM properties WHERE id = ?').get(req.params.id);
    if (!prop) {
        res.status(404).json({ error: 'Listing not found.' });
        return;
    }
    if (prop.seller_id !== req.user.id && req.user.role !== 'ADMIN') {
        res.status(403).json({ error: 'Forbidden.' });
        return;
    }
    const status = String(req.body?.status || '');
    if (!['SOLD', 'ARCHIVED', 'PENDING_REVIEW'].includes(status)) {
        res.status(400).json({ error: 'Invalid status transition for seller.' });
        return;
    }
    db.prepare("UPDATE properties SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, prop.id);
    res.json({ ok: true, status });
});
export default router;
//# sourceMappingURL=properties.js.map