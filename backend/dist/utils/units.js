export function getEffectiveConversions(db, stateId, districtId) {
    const stateRows = db.prepare(`
    SELECT * FROM unit_conversions WHERE state_id = ? AND district_id IS NULL
  `).all(stateId);
    const map = new Map();
    for (const r of stateRows)
        map.set(r.unit_code, r);
    if (districtId) {
        const distRows = db.prepare(`
      SELECT * FROM unit_conversions WHERE state_id = ? AND district_id = ?
    `).all(stateId, districtId);
        for (const r of distRows)
            map.set(r.unit_code, r);
    }
    return Array.from(map.values());
}
export function convertArea(db, value, fromUnit, stateId, districtId, customSqftPerUnit) {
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
//# sourceMappingURL=units.js.map