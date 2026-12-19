import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { getDb } from '../db/database.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { getOfficialPortals } from '../services/landServices.js';
const router = Router();
router.get('/portals', (_req, res) => {
    res.json({
        portals: getOfficialPortals(),
        policyNoteEn: 'BhuJagat never scrapes restricted government portals or invents land records. If no authorized API is configured, users are guided cleanly to the official government portal.',
        policyNoteHi: 'भूजगत कभी भी सरकारी पोर्टल से अनधिकृत स्क्रैपिंग नहीं करता और न ही नकली खतौनी/जमाबंदी बनाता है। सीधा एपीआई उपलब्ध न होने पर उपयोगकर्ता को आधिकारिक सरकारी पोर्टल पर ले जाया जाता है।',
    });
});
const guidedSearchSchema = z.object({
    stateId: z.enum(['up', 'br']),
    districtId: z.string().min(2),
    tehsilId: z.string().min(2),
    villageId: z.string().min(2),
    queryType: z.enum(['KHASRA', 'KHATA']),
    queryValue: z.string().min(1).max(60),
});
router.post('/guided-search', optionalAuth, (req, res) => {
    const parsed = guidedSearchSchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid land record query' });
        return;
    }
    const db = getDb();
    const d = parsed.data;
    const state = db.prepare('SELECT * FROM states WHERE id = ?').get(d.stateId);
    const district = db.prepare('SELECT * FROM districts WHERE id = ?').get(d.districtId);
    const tehsil = db.prepare('SELECT * FROM tehsils_anchals WHERE id = ?').get(d.tehsilId);
    const village = db.prepare('SELECT * FROM villages WHERE id = ?').get(d.villageId);
    if (!state || !district || !tehsil || !village) {
        res.status(404).json({ error: 'Selected location hierarchy not found.' });
        return;
    }
    const portals = getOfficialPortals().filter((p) => p.stateId === d.stateId);
    const primaryPortal = portals[0];
    const mapPortal = portals[1];
    const id = crypto.randomUUID();
    db.prepare(`
    INSERT INTO land_record_searches (id, user_id, state_id, district_id, tehsil_id, village_id, query_type, query_value, portal_used, integration_mode)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, req.user?.id ?? null, d.stateId, d.districtId, d.tehsilId, d.villageId, d.queryType, d.queryValue.trim(), primaryPortal.id, primaryPortal.integrationMode);
    res.json({
        searchId: id,
        retrievedAt: new Date().toISOString(),
        isOfficialLiveData: primaryPortal.apiConnected,
        recordSource: primaryPortal.apiConnected ? `${primaryPortal.nameEn} Official API` : 'Guided Search Summary (Redirect to Official Portal Required)',
        summary: {
            stateNameEn: state.name_en,
            stateNameHi: state.name_hi,
            districtNameEn: district.name_en,
            districtNameHi: district.name_hi,
            adminUnitLabelEn: state.admin_unit_label_en,
            adminUnitLabelHi: state.admin_unit_label_hi,
            tehsilNameEn: tehsil.name_en,
            tehsilNameHi: tehsil.name_hi,
            villageNameEn: village.name_en,
            villageNameHi: village.name_hi,
            thanaNo: village.thana_no,
            mauzaCode: village.mauza_code,
            queryType: d.queryType,
            queryValue: d.queryValue.trim(),
        },
        primaryPortal,
        mapPortal,
        // Educational sample schema only — explicitly flagged, never pretends to be official data for user's Khasra!
        educationalSamplePreview: {
            isSampleEducationalOnly: true,
            warningEn: 'EDUCATIONAL SAMPLE ONLY — This is NOT your actual land record. Open the official portal above to fetch your real Khatauni / Jamabandi.',
            warningHi: 'केवल उदाहरण (नमूना) — यह आपका वास्तविक भू-अभिलेख नहीं है। असली खतौनी/जमाबंदी देखने के लिए ऊपर दिए आधिकारिक पोर्टल पर जाएँ।',
            fields: d.stateId === 'up'
                ? [
                    { labelHi: 'खसरा / गाटा संख्या', labelEn: 'Khasra / Gata No.', value: d.queryValue.trim() },
                    { labelHi: 'खाता संख्या', labelEn: 'Khata No.', value: '[Official portal par dekhein]' },
                    { labelHi: 'खातेदार का नाम', labelEn: 'Tenure Holder Name', value: '[Official portal par dekhein]' },
                    { labelHi: 'क्षेत्रफल (हेक्टेयर में)', labelEn: 'Area (Hectares)', value: '[Official portal par dekhein]' },
                    { labelHi: 'आदेश / बंधक विवरण', labelEn: 'Mutation / Charge Orders', value: '[Official portal par dekhein]' },
                ]
                : [
                    { labelHi: 'खेसरा / प्लॉट संख्या', labelEn: 'Khesra / Plot No.', value: d.queryValue.trim() },
                    { labelHi: 'जमाबंदी संख्या / खाता', labelEn: 'Jamabandi / Khata No.', value: '[Official portal par dekhein]' },
                    { labelHi: 'रैयत का नाम', labelEn: 'Raiyat (Holder) Name', value: '[Official portal par dekhein]' },
                    { labelHi: 'रकबा (एकड़ / डिसमिल)', labelEn: 'Area (Acre / Dismil)', value: '[Official portal par dekhein]' },
                    { labelHi: 'लगान स्थिति', labelEn: 'Rent / Lagaan Status', value: '[Official portal par dekhein]' },
                ],
        },
    });
});
router.get('/history', requireAuth, (req, res) => {
    const db = getDb();
    const rows = db.prepare(`
    SELECT l.*, d.name_en as dist_en, d.name_hi as dist_hi, t.name_en as teh_en, t.name_hi as teh_hi, v.name_en as vil_en, v.name_hi as vil_hi
    FROM land_record_searches l
    JOIN districts d ON d.id = l.district_id
    JOIN tehsils_anchals t ON t.id = l.tehsil_id
    JOIN villages v ON v.id = l.village_id
    WHERE l.user_id = ?
    ORDER BY l.created_at DESC LIMIT 20
  `).all(req.user.id);
    res.json({ history: rows });
});
export default router;
//# sourceMappingURL=landRecords.js.map