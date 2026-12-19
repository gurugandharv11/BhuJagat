import { Router } from 'express';
import { getDb } from '../db/database.js';
import { streamLandRecordChecklistPdf, streamPropertySummaryPdf } from '../services/pdfService.js';
import { getOfficialPortals } from '../services/landServices.js';

const router = Router();

router.get('/property/:id/pdf', (req, res) => {
  const db = getDb();
  const row = db.prepare(`
    SELECT p.*,
      s.name_en as state_name_en,
      d.name_en as district_name_en,
      t.name_en as tehsil_name_en,
      v.name_en as village_name_en,
      uc.note_en as conversion_note
    FROM properties p
    JOIN states s ON s.id = p.state_id
    JOIN districts d ON d.id = p.district_id
    JOIN tehsils_anchals t ON t.id = p.tehsil_id
    JOIN villages v ON v.id = p.village_id
    LEFT JOIN unit_conversions uc ON uc.id = p.conversion_preset_id
    WHERE p.id = ? OR p.code = ?
  `).get(req.params.id, req.params.id) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ error: 'Property not found.' });
    return;
  }

  streamPropertySummaryPdf(res, {
    code: String(row.code),
    titleEn: String(row.title_en),
    stateName: String(row.state_name_en),
    districtName: String(row.district_name_en),
    tehsilName: String(row.tehsil_name_en),
    villageName: String(row.village_name_en),
    landType: String(row.land_type),
    sellerType: String(row.seller_type),
    areaText: `${row.area_value} ${row.area_unit}`,
    areaSqft: Number(row.area_sqft_approx).toLocaleString('en-IN'),
    priceText: `INR ${Number(row.price_inr).toLocaleString('en-IN')}`,
    verificationLevel: String(row.verification_level),
    isSample: Boolean(row.is_sample_data),
    roadWidthFt: row.road_width_ft ? Number(row.road_width_ft) : null,
    facing: row.facing ? String(row.facing) : null,
    generatedAt: new Date().toISOString(),
    conversionNote: String(row.conversion_note || 'Bigha/Kattha values vary by tehsil/anchal. Confirm exact measurement with local Amin/Lekhpal.'),
  });
});

router.get('/land-records/pdf', (req, res) => {
  const db = getDb();
  const { stateId = 'up', districtId, tehsilId, villageId, queryType = 'KHASRA', queryValue = 'N/A' } = req.query;
  const state = db.prepare('SELECT * FROM states WHERE id = ?').get(String(stateId)) as Record<string, unknown> | undefined;
  const district = db.prepare('SELECT * FROM districts WHERE id = ?').get(String(districtId || '')) as Record<string, unknown> | undefined;
  const tehsil = db.prepare('SELECT * FROM tehsils_anchals WHERE id = ?').get(String(tehsilId || '')) as Record<string, unknown> | undefined;
  const village = db.prepare('SELECT * FROM villages WHERE id = ?').get(String(villageId || '')) as Record<string, unknown> | undefined;

  if (!state || !district || !tehsil || !village) {
    res.status(400).json({ error: 'Valid stateId, districtId, tehsilId and villageId are required.' });
    return;
  }

  const portal = getOfficialPortals().find((p) => p.stateId === String(stateId))!;
  streamLandRecordChecklistPdf(res, {
    stateName: String(state.name_en),
    districtName: String(district.name_en),
    tehsilLabel: String(state.admin_unit_label_en),
    tehsilName: String(tehsil.name_en),
    villageName: String(village.name_en),
    queryType: String(queryType),
    queryValue: String(queryValue),
    portalName: portal.nameEn,
    portalUrl: portal.url,
    integrationMode: portal.integrationMode,
    generatedAt: new Date().toISOString(),
  });
});

export default router;
