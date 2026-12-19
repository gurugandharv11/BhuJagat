import React, { useEffect, useState } from 'react';
import { Calculator, X, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import { pickText, UNIT_LABELS } from '../i18n/translations';

export const UnitConverterModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { lang } = useApp();
  const [stateId, setStateId] = useState<'up' | 'br'>('up');
  const [districtId, setDistrictId] = useState('');
  const [value, setValue] = useState('1');
  const [unit, setUnit] = useState('bigha');
  const [customSqft, setCustomSqft] = useState('');
  const [districts, setDistricts] = useState<{ id: string; nameEn: string; nameHi: string }[]>([]);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    if (!open) return;
    apiRequest(`/geo/districts?stateId=${stateId}`).then((r) => setDistricts(r.districts)).catch(() => {});
  }, [stateId, open]);

  useEffect(() => {
    if (!open) return;
    const num = Number(value);
    if (!Number.isFinite(num) || num <= 0) return;
    const params = new URLSearchParams({ value: String(num), unit, stateId });
    if (districtId) params.set('districtId', districtId);
    if (customSqft && Number(customSqft) > 0) params.set('customSqftPerUnit', customSqft);
    apiRequest(`/geo/units/convert?${params.toString()}`).then(setResult).catch(() => {});
  }, [open, value, unit, stateId, districtId, customSqft]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl border border-bhu-200">
        <button type="button" onClick={onClose} className="absolute right-4 top-4 rounded-lg p-1.5 hover:bg-slate-100">
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 flex items-center gap-2.5">
          <div className="rounded-xl bg-bhu-100 p-2.5 text-bhu-800"><Calculator className="h-5 w-5" /></div>
          <div>
            <h3 className="text-lg font-extrabold text-bhu-950">{pickText(lang, 'क्षेत्रीय ज़मीन माप कन्वर्टर', 'Regional Land Area Converter')}</h3>
            <p className="text-xs text-slate-600">{pickText(lang, 'बीघा, कट्ठा, धुर, डिसमिल, एकड़ (बदलने योग्य मानक)', 'Configurable UP & Bihar area presets')}</p>
          </div>
        </div>

        <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            {pickText(
              lang,
              'ध्यान दें: एक ही बीघा या कट्ठा पूरे यूपी/बिहार में समान नहीं होता। नीचे दिया गया माप केवल सांकेतिक मानक है — आप नीचे अपना स्थानीय वर्ग फुट मान भी भर सकते हैं।',
              'Important: Bigha and Kattha are NOT universal across UP & Bihar. Values shown are configurable illustrative presets — override sq ft per unit below if your local laggi/tehsil differs.'
            )}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <div>
            <label className="bhu-label">{pickText(lang, 'राज्य', 'State')}</label>
            <select className="bhu-input" value={stateId} onChange={(e) => { setStateId(e.target.value as 'up' | 'br'); setDistrictId(''); }}>
              <option value="up">उत्तर प्रदेश (Uttar Pradesh)</option>
              <option value="br">बिहार (Bihar)</option>
            </select>
          </div>
          <div>
            <label className="bhu-label">{pickText(lang, 'ज़िला (वैकल्पिक मानक)', 'District (Optional Override)')}</label>
            <select className="bhu-input" value={districtId} onChange={(e) => setDistrictId(e.target.value)}>
              <option value="">{pickText(lang, 'राज्य का सामान्य मानक', 'State Default Preset')}</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>{lang === 'hi' ? d.nameHi : d.nameEn}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="bhu-label">{pickText(lang, 'क्षेत्रफल', 'Area Value')}</label>
            <input type="number" step="0.01" min="0.01" className="bhu-input" value={value} onChange={(e) => setValue(e.target.value)} />
          </div>
          <div>
            <label className="bhu-label">{pickText(lang, 'इकाई', 'Unit')}</label>
            <select className="bhu-input" value={unit} onChange={(e) => setUnit(e.target.value)}>
              {Object.entries(UNIT_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{lang === 'hi' ? `${v.hi} (${v.en})` : v.en}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-4">
          <label className="bhu-label">{pickText(lang, 'कस्टम वर्ग फुट / इकाई (वैकल्पिक — यदि अमीन ने अलग मान बताया हो)', 'Custom Sq Ft per Unit (Optional override)')}</label>
          <input type="number" step="0.1" placeholder={result ? `Current preset: ${result.input.factorUsedSqft} sq ft` : ''} className="bhu-input" value={customSqft} onChange={(e) => setCustomSqft(e.target.value)} />
        </div>

        {result && (
          <div>
            <div className="mb-2 text-xs font-semibold text-bhu-800">
              {pickText(lang, result.presetUsed?.noteHi || '', result.presetUsed?.noteEn || '')}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {result.equivalents.map((eq: any) => (
                <div key={eq.unitCode} className="rounded-xl border border-bhu-100 bg-bhu-50/70 p-3">
                  <div className="text-lg font-extrabold text-bhu-900">{eq.value}</div>
                  <div className="text-xs font-semibold text-bhu-800">
                    {UNIT_LABELS[eq.unitCode] ? pickText(lang, UNIT_LABELS[eq.unitCode].hi, UNIT_LABELS[eq.unitCode].en) : eq.unitCode}
                  </div>
                  <div className="text-[10px] text-slate-500">1 = {eq.sqftPerUnit} sq ft</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
