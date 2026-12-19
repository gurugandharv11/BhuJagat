import type { DatabaseSync } from 'node:sqlite';

export interface ConversionRule {
  id: string;
  state_id: string;
  district_id: string | null;
  region_label_en: string;
  region_label_hi: string;
  unit_code: string;
  sqft_per_unit: number;
  note_en: string;
  note_hi: string;
  is_illustrative_default: number;
}

export function getEffectiveConversions(db: DatabaseSync, stateId: string, districtId?: string | null): ConversionRule[] {
  const stateRows = db.prepare(`
    SELECT * FROM unit_conversions WHERE state_id = ? AND district_id IS NULL
  `).all(stateId) as unknown as ConversionRule[];

  const map = new Map<string, ConversionRule>();
  for (const r of stateRows) map.set(r.unit_code, r);

  if (districtId) {
    const distRows = db.prepare(`
      SELECT * FROM unit_conversions WHERE state_id = ? AND district_id = ?
    `).all(stateId, districtId) as unknown as ConversionRule[];
    for (const r of distRows) map.set(r.unit_code, r);
  }
  return Array.from(map.values());
}

export function convertArea(
  db: DatabaseSync,
  value: number,
  fromUnit: string,
  stateId: string,
  districtId?: string | null,
  customSqftPerUnit?: number | null
) {
  const rules = getEffectiveConversions(db, stateId, districtId);
  const fromRule = rules.find((r) => r.unit_code === fromUnit);
  const factor = customSqftPerUnit && customSqftPerUnit > 0
    ? customSqftPerUnit
    : fromRule?.sqft_per_unit ?? 1;

  const sqft = value * factor;
  const equivalents = rules.map((r) => ({
    unitCode: r.unit_code,
    value: Number((sqft / r.sqft_per_unit).toFixed(r.unit_code === 'sqft' ? 1 : 3)),
    sqftPerUnit: r.sqft_per_unit,
    regionLabelEn: r.region_label_en,
    regionLabelHi: r.region_label_hi,
    noteEn: r.note_en,
    noteHi: r.note_hi,
    isIllustrativeDefault: Boolean(r.is_illustrative_default),
  }));

  return {
    input: { value, unitCode: fromUnit, factorUsedSqft: factor },
    sqftApprox: Number(sqft.toFixed(2)),
    presetUsed: fromRule
      ? {
          id: fromRule.id,
          regionLabelEn: fromRule.region_label_en,
          regionLabelHi: fromRule.region_label_hi,
          noteEn: fromRule.note_en,
          noteHi: fromRule.note_hi,
          isIllustrativeDefault: Boolean(fromRule.is_illustrative_default),
        }
      : null,
    equivalents,
  };
}
