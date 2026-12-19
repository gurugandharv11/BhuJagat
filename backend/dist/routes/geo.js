import { Router } from 'express';
import { getDb } from '../db/database.js';
import { convertArea, getEffectiveConversions } from '../utils/units.js';
const router = Router();
function parseAliases(row) {
    try {
        return JSON.parse(String(row.aliases_json || '[]'));
    }
    catch {
        return [];
    }
}
router.get('/states', (_req, res) => {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM states ORDER BY name_en').all();
    res.json({
        states: rows.map((r) => ({
            id: r.id,
            code: r.code,
            nameEn: r.name_en,
            nameHi: r.name_hi,
            aliases: parseAliases(r),
            adminUnitLabelEn: r.admin_unit_label_en,
            adminUnitLabelHi: r.admin_unit_label_hi,
            officialPortalUrl: r.official_portal_url,
            mapPortalUrl: r.map_portal_url,
            lat: r.lat,
            lng: r.lng,
        })),
    });
});
router.get('/districts', (req, res) => {
    const db = getDb();
    const stateId = req.query.stateId ? String(req.query.stateId) : null;
    const featured = req.query.featured === 'true';
    let sql = 'SELECT d.*, (SELECT COUNT(*) FROM properties p WHERE p.district_id = d.id AND p.status = \'ACTIVE\') as active_count FROM districts d WHERE 1=1';
    const params = [];
    if (stateId) {
        sql += ' AND d.state_id = ?';
        params.push(stateId);
    }
    if (featured) {
        sql += ' AND d.is_featured = 1';
    }
    sql += ' ORDER BY d.is_featured DESC, d.name_en ASC';
    const rows = db.prepare(sql).all(...params);
    res.json({
        districts: rows.map((r) => ({
            id: r.id,
            stateId: r.state_id,
            nameEn: r.name_en,
            nameHi: r.name_hi,
            aliases: parseAliases(r),
            slug: r.slug,
            lat: r.lat,
            lng: r.lng,
            isFeatured: Boolean(r.is_featured),
            activeCount: Number(r.active_count || 0),
        })),
    });
});
router.get('/tehsils', (req, res) => {
    const db = getDb();
    const districtId = req.query.districtId ? String(req.query.districtId) : null;
    const rows = districtId
        ? db.prepare('SELECT * FROM tehsils_anchals WHERE district_id = ? ORDER BY name_en').all(districtId)
        : db.prepare('SELECT * FROM tehsils_anchals ORDER BY name_en').all();
    res.json({
        tehsils: rows.map((r) => ({
            id: r.id,
            districtId: r.district_id,
            nameEn: r.name_en,
            nameHi: r.name_hi,
            aliases: parseAliases(r),
            kind: r.kind,
        })),
    });
});
router.get('/blocks', (req, res) => {
    const db = getDb();
    const tehsilId = req.query.tehsilId ? String(req.query.tehsilId) : null;
    const rows = tehsilId
        ? db.prepare('SELECT * FROM blocks WHERE tehsil_id = ? ORDER BY name_en').all(tehsilId)
        : db.prepare('SELECT * FROM blocks ORDER BY name_en').all();
    res.json({
        blocks: rows.map((r) => ({
            id: r.id,
            tehsilId: r.tehsil_id,
            nameEn: r.name_en,
            nameHi: r.name_hi,
            aliases: parseAliases(r),
        })),
    });
});
router.get('/villages', (req, res) => {
    const db = getDb();
    const tehsilId = req.query.tehsilId ? String(req.query.tehsilId) : null;
    const districtId = req.query.districtId ? String(req.query.districtId) : null;
    let sql = 'SELECT * FROM villages WHERE 1=1';
    const params = [];
    if (tehsilId) {
        sql += ' AND tehsil_id = ?';
        params.push(tehsilId);
    }
    if (districtId) {
        sql += ' AND district_id = ?';
        params.push(districtId);
    }
    sql += ' ORDER BY name_en';
    const rows = db.prepare(sql).all(...params);
    res.json({
        villages: rows.map((r) => ({
            id: r.id,
            districtId: r.district_id,
            tehsilId: r.tehsil_id,
            blockId: r.block_id,
            nameEn: r.name_en,
            nameHi: r.name_hi,
            aliases: parseAliases(r),
            slug: r.slug,
            thanaNo: r.thana_no,
            mauzaCode: r.mauza_code,
            pincode: r.pincode,
            lat: r.lat,
            lng: r.lng,
        })),
    });
});
// Unified Hindi + English + alias search across districts, tehsils/anchals, villages
router.get('/search', (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    if (!q) {
        res.json({ results: [] });
        return;
    }
    const db = getDb();
    const districts = db.prepare('SELECT id, state_id, name_en, name_hi, aliases_json, slug FROM districts').all();
    const tehsils = db.prepare(`
    SELECT t.id, t.district_id, t.name_en, t.name_hi, t.aliases_json, t.kind, d.state_id, d.name_en as dist_en, d.name_hi as dist_hi
    FROM tehsils_anchals t JOIN districts d ON d.id = t.district_id
  `).all();
    const villages = db.prepare(`
    SELECT v.id, v.district_id, v.tehsil_id, v.name_en, v.name_hi, v.aliases_json, v.slug, d.state_id, d.name_en as dist_en, d.name_hi as dist_hi, d.slug as dist_slug
    FROM villages v JOIN districts d ON d.id = v.district_id
  `).all();
    const matches = (row) => {
        const hay = `${row.name_en} ${row.name_hi} ${row.aliases_json}`.toLowerCase();
        return hay.includes(q);
    };
    const results = [
        ...districts.filter(matches).slice(0, 6).map((d) => ({
            type: 'DISTRICT',
            id: d.id,
            stateId: d.state_id,
            districtId: d.id,
            nameEn: d.name_en,
            nameHi: d.name_hi,
            subEn: d.state_id === 'up' ? 'Uttar Pradesh District' : 'Bihar District',
            subHi: d.state_id === 'up' ? 'उत्तर प्रदेश जिला' : 'बिहार जिला',
            slug: d.slug,
        })),
        ...tehsils.filter(matches).slice(0, 6).map((t) => ({
            type: String(t.kind),
            id: t.id,
            stateId: t.state_id,
            districtId: t.district_id,
            tehsilId: t.id,
            nameEn: t.name_en,
            nameHi: t.name_hi,
            subEn: `${t.kind === 'TEHSIL' ? 'Tehsil' : 'Anchal'}, ${t.dist_en}`,
            subHi: `${t.kind === 'TEHSIL' ? 'तहसील' : 'अंचल'}, ${t.dist_hi}`,
        })),
        ...villages.filter(matches).slice(0, 8).map((v) => ({
            type: 'VILLAGE',
            id: v.id,
            stateId: v.state_id,
            districtId: v.district_id,
            tehsilId: v.tehsil_id,
            villageId: v.id,
            nameEn: v.name_en,
            nameHi: v.name_hi,
            subEn: `Village/Mauza, ${v.dist_en}`,
            subHi: `ग्राम/मौज़ा, ${v.dist_hi}`,
            slug: v.slug,
            distSlug: v.dist_slug,
        })),
    ].slice(0, 15);
    res.json({ results });
});
router.get('/units', (req, res) => {
    const db = getDb();
    const stateId = String(req.query.stateId || 'up');
    const districtId = req.query.districtId ? String(req.query.districtId) : null;
    const rules = getEffectiveConversions(db, stateId, districtId);
    res.json({
        stateId,
        districtId,
        disclaimerEn: 'Local units (Bigha, Kattha, Dhur, Biswa) vary across districts and tehsils/anchals. Values below are configurable reference presets — always confirm exact measurement with the local Amin/Lekhpal.',
        disclaimerHi: 'बीघा, कट्ठा, धुर और बिस्वा का मानक जिले और तहसील/अंचल के अनुसार बदलता रहता है। नीचे दिए गए मान केवल बदलने योग्य संदर्भ हैं — सौदे से पहले स्थानीय अमीन/लेखपाल से सटीक माप की पुष्टि करें।',
        units: rules.map((r) => ({
            id: r.id,
            unitCode: r.unit_code,
            sqftPerUnit: r.sqft_per_unit,
            regionLabelEn: r.region_label_en,
            regionLabelHi: r.region_label_hi,
            noteEn: r.note_en,
            noteHi: r.note_hi,
            districtSpecific: Boolean(r.district_id),
            isIllustrativeDefault: Boolean(r.is_illustrative_default),
        })),
    });
});
router.get('/units/convert', (req, res) => {
    const db = getDb();
    const value = Number(req.query.value || 1);
    const unit = String(req.query.unit || 'bigha');
    const stateId = String(req.query.stateId || 'up');
    const districtId = req.query.districtId ? String(req.query.districtId) : null;
    const customSqft = req.query.customSqftPerUnit ? Number(req.query.customSqftPerUnit) : null;
    if (!Number.isFinite(value) || value <= 0) {
        res.status(400).json({ error: 'Value must be a positive number.' });
        return;
    }
    res.json(convertArea(db, value, unit, stateId, districtId, customSqft));
});
// Full District / Tehsil / Anchal / Village Land Report endpoint
router.get('/report', (req, res) => {
    const db = getDb();
    const stateId = req.query.stateId ? String(req.query.stateId) : null;
    const districtId = req.query.districtId ? String(req.query.districtId) : null;
    const tehsilId = req.query.tehsilId ? String(req.query.tehsilId) : null;
    const villageId = req.query.villageId ? String(req.query.villageId) : null;
    if (!stateId) {
        res.status(400).json({ error: 'stateId is required' });
        return;
    }
    const state = db.prepare('SELECT * FROM states WHERE id = ?').get(stateId);
    if (!state) {
        res.status(404).json({ error: 'State not found' });
        return;
    }
    const district = districtId
        ? db.prepare('SELECT * FROM districts WHERE id = ?').get(districtId)
        : undefined;
    const tehsil = tehsilId
        ? db.prepare('SELECT * FROM tehsils_anchals WHERE id = ?').get(tehsilId)
        : undefined;
    const village = villageId
        ? db.prepare('SELECT * FROM villages WHERE id = ?').get(villageId)
        : undefined;
    const tehsilsList = districtId
        ? db.prepare('SELECT id, name_en as nameEn, name_hi as nameHi, kind FROM tehsils_anchals WHERE district_id = ? ORDER BY name_en').all(districtId)
        : [];
    const villagesList = tehsilId
        ? db.prepare('SELECT id, name_en as nameEn, name_hi as nameHi, thana_no as thanaNo, mauza_code as mauzaCode, pincode FROM villages WHERE tehsil_id = ? ORDER BY name_en').all(tehsilId)
        : districtId
            ? db.prepare('SELECT id, name_en as nameEn, name_hi as nameHi, thana_no as thanaNo, mauza_code as mauzaCode, pincode FROM villages WHERE district_id = ? ORDER BY name_en').all(districtId)
            : [];
    let countSql = "SELECT COUNT(*) as total, MIN(price_inr) as minPrice, MAX(price_inr) as maxPrice, AVG(price_inr / NULLIF(area_sqft_approx, 0)) as avgPerSqft FROM properties WHERE status = 'ACTIVE' AND state_id = ?";
    const params = [stateId];
    if (districtId) {
        countSql += ' AND district_id = ?';
        params.push(districtId);
    }
    if (tehsilId) {
        countSql += ' AND tehsil_id = ?';
        params.push(tehsilId);
    }
    if (villageId) {
        countSql += ' AND village_id = ?';
        params.push(villageId);
    }
    const stats = db.prepare(countSql).get(...params);
    let typeSql = "SELECT land_type as landType, COUNT(*) as count FROM properties WHERE status = 'ACTIVE' AND state_id = ?";
    const tParams = [stateId];
    if (districtId) {
        typeSql += ' AND district_id = ?';
        tParams.push(districtId);
    }
    if (tehsilId) {
        typeSql += ' AND tehsil_id = ?';
        tParams.push(tehsilId);
    }
    if (villageId) {
        typeSql += ' AND village_id = ?';
        tParams.push(villageId);
    }
    typeSql += ' GROUP BY land_type';
    const landTypes = db.prepare(typeSql).all(...tParams);
    const units = getEffectiveConversions(db, stateId, districtId);
    res.json({
        generatedAt: new Date().toISOString(),
        state: {
            id: state.id,
            nameEn: state.name_en,
            nameHi: state.name_hi,
            adminUnitLabelEn: state.admin_unit_label_en,
            adminUnitLabelHi: state.admin_unit_label_hi,
            officialPortalUrl: state.official_portal_url,
            mapPortalUrl: state.map_portal_url,
        },
        district: district ? { id: district.id, nameEn: district.name_en, nameHi: district.name_hi, slug: district.slug } : null,
        tehsil: tehsil ? { id: tehsil.id, nameEn: tehsil.name_en, nameHi: tehsil.name_hi, kind: tehsil.kind } : null,
        village: village ? { id: village.id, nameEn: village.name_en, nameHi: village.name_hi, thanaNo: village.thana_no, mauzaCode: village.mauza_code, pincode: village.pincode } : null,
        counts: {
            tehsilsCount: tehsilsList.length,
            villagesCount: villagesList.length,
            activeListings: Number(stats.total || 0),
        },
        priceStats: {
            minPriceInr: stats.minPrice ? Number(stats.minPrice) : null,
            maxPriceInr: stats.maxPrice ? Number(stats.maxPrice) : null,
            avgPerSqftApprox: stats.avgPerSqft ? Math.round(Number(stats.avgPerSqft)) : null,
        },
        landTypeBreakdown: landTypes,
        tehsils: tehsilsList,
        villages: villagesList,
        unitHighlights: units.filter((u) => ['bigha', 'kattha', 'biswa', 'dismil', 'acre'].includes(u.unit_code)).map((u) => ({
            unitCode: u.unit_code,
            sqftPerUnit: u.sqft_per_unit,
            regionLabelEn: u.region_label_en,
            regionLabelHi: u.region_label_hi,
        })),
    });
});
export default router;
//# sourceMappingURL=geo.js.map