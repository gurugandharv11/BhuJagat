import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Sparkles, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import { pickText } from '../i18n/translations';

export const FutureVisionPage: React.FC = () => {
  const { lang } = useApp();
  const [params] = useSearchParams();
  const [plotType, setPlotType] = useState('RURAL_HOME');
  const [areaSqft, setAreaSqft] = useState(params.get('area') || '1800');
  const [facing, setFacing] = useState(params.get('facing') || 'East');
  const [concept, setConcept] = useState<any>(null);

  const loadConcept = () => {
    apiRequest('/future-vision/concept', {
      method: 'POST',
      body: JSON.stringify({ plotType, areaSqft: Number(areaSqft) || 1800, facing }),
    }).then(setConcept).catch(() => {});
  };

  useEffect(() => {
    document.title = 'AI Future Vision (Concept Only) — BhuJagat';
    loadConcept();
  }, [plotType, facing]);

  const builtPct = concept?.coveragePercent || 55;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
          <AlertTriangle className="h-3.5 w-3.5" />
          {pickText(lang, 'केवल वैचारिक परिकल्पना — सरकारी स्वीकृति या नक्शा पास नहीं', 'AI CONCEPT ONLY — NOT AN APPROVED BUILDING PLAN')}
        </span>
        <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-bhu-950 flex items-center gap-2">
          <Sparkles className="h-7 w-7 text-bhu-700" />
          {pickText(lang, 'AI भविष्य दर्शन (प्लॉट परिकल्पना)', 'AI Future Vision (Conceptual Plot Planner)')}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {pickText(lang, 'देखें कि आपकी ज़मीन पर घर, फार्महाउस, दुकान या बाग़ कैसा संभावित रूप ले सकता है।', 'Explore illustrative footprint ideas for homes, farmhouses, shops or orchards.')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bhu-card p-5 space-y-4 h-fit">
          <div>
            <label className="bhu-label">{pickText(lang, 'आप क्या बनाना चाहते हैं?', 'Concept Type')}</label>
            <select className="bhu-input" value={plotType} onChange={(e) => setPlotType(e.target.value)}>
              <option value="RURAL_HOME">{pickText(lang, 'ग्रामीण पारिवारिक घर', 'Rural Family Home')}</option>
              <option value="FARMHOUSE">{pickText(lang, 'फार्महाउस एवं हरित भूमि', 'Farmhouse & Green Retreat')}</option>
              <option value="HIGHWAY_SHOP">{pickText(lang, 'सड़क किनारे दुकान', 'Roadside Shop / Commercial')}</option>
              <option value="MIXED_BUILDING">{pickText(lang, 'मिश्रित भवन (दुकान + घर)', 'Mixed-Use Building')}</option>
              <option value="ORCHARD">{pickText(lang, 'फलों का बाग़ एवं शेड', 'Fruit Orchard & Shed')}</option>
            </select>
          </div>
          <div>
            <label className="bhu-label">{pickText(lang, 'प्लॉट क्षेत्रफल (वर्ग फुट)', 'Plot Area (sq ft)')}</label>
            <input type="number" className="bhu-input" value={areaSqft} onChange={(e) => setAreaSqft(e.target.value)} />
          </div>
          <div>
            <label className="bhu-label">{pickText(lang, 'मुख्य दिशा (Facing)', 'Facing Direction')}</label>
            <select className="bhu-input" value={facing} onChange={(e) => setFacing(e.target.value)}>
              {['East', 'West', 'North', 'South', 'North-East'].map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <button type="button" onClick={loadConcept} className="bhu-btn-primary w-full">
            <Sparkles className="h-4 w-4" /> {pickText(lang, 'परिकल्पना अपडेट करें', 'Update Concept')}
          </button>
        </div>

        <div className="lg:col-span-2 space-y-4">
          {concept && (
            <div className="bhu-card p-5 sm:p-6 space-y-5">
              {/* Clearly Watermarked SVG Architectural Concept Block Diagram */}
              <div className="relative overflow-hidden rounded-2xl border-2 border-dashed border-bhu-300 bg-[#f0fdf4] p-4">
                <svg viewBox="0 0 600 280" className="w-full h-auto" aria-label="Conceptual plot layout">
                  <rect x="20" y="20" width="560" height="240" rx="14" fill="#dcfce7" stroke="#166534" strokeWidth="3" />
                  <rect x="20" y="246" width="560" height="24" fill="#cbd5e1" />
                  <text x="300" y="262" textAnchor="middle" fontSize="11" fill="#334155" fontWeight="700">ROAD / मुख्य मार्ग ({concept.facing} Facing)</text>
                  {/* Built-up concept zone */}
                  <rect
                    x={plotType === 'FARMHOUSE' || plotType === 'ORCHARD' ? 190 : 80}
                    y={plotType === 'HIGHWAY_SHOP' ? 115 : 55}
                    width={Math.max(140, Math.round(4.4 * builtPct))}
                    height={plotType === 'ORCHARD' ? 90 : 145}
                    rx="10"
                    fill={plotType === 'ORCHARD' ? '#fef08a' : '#14532d'}
                    opacity="0.92"
                  />
                  <text x="300" y="132" textAnchor="middle" fontSize="16" fill={plotType === 'ORCHARD' ? '#713f12' : '#ffffff'} fontWeight="800">
                    {plotType === 'ORCHARD' ? 'Shed / Storage' : `${builtPct}% Built-Up Concept`}
                  </text>
                  <text x="300" y="156" textAnchor="middle" fontSize="12" fill={plotType === 'ORCHARD' ? '#713f12' : '#bbf7d0'} fontWeight="600">
                    ~{concept.builtUpFootprintSqft.toLocaleString('en-IN')} sq ft ({concept.suggestedFloors})
                  </text>
                  {/* Trees / Open green zone */}
                  <circle cx="525" cy="70" r="20" fill="#22c55e" />
                  <circle cx="505" cy="110" r="14" fill="#16a34a" />
                  <circle cx="58" cy="70" r="18" fill="#4ade80" />
                  {/* Watermark */}
                  <text x="300" y="228" textAnchor="middle" fontSize="13" fill="#b45309" fontWeight="800" opacity="0.85">
                    AI CONCEPT ONLY • NOT AN APPROVED MAP / स्वीकृत नक्शा नहीं
                  </text>
                </svg>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-bhu-50 p-3 border border-bhu-100">
                  <div className="text-lg font-extrabold text-bhu-900">{concept.areaSqft.toLocaleString('en-IN')}</div>
                  <div className="text-[11px] font-semibold text-slate-600">{pickText(lang, 'कुल वर्ग फुट', 'Total Sq Ft')}</div>
                </div>
                <div className="rounded-xl bg-bhu-50 p-3 border border-bhu-100">
                  <div className="text-lg font-extrabold text-bhu-900">~{concept.builtUpFootprintSqft.toLocaleString('en-IN')}</div>
                  <div className="text-[11px] font-semibold text-slate-600">{pickText(lang, 'अनुमानित निर्माण क्षेत्र', 'Concept Footprint')}</div>
                </div>
                <div className="rounded-xl bg-bhu-50 p-3 border border-bhu-100">
                  <div className="text-lg font-extrabold text-bhu-900">~{concept.openSpaceSqft.toLocaleString('en-IN')}</div>
                  <div className="text-[11px] font-semibold text-slate-600">{pickText(lang, 'खुला / हरित भाग', 'Open / Green Zone')}</div>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-sm text-bhu-950 mb-2">{pickText(lang, 'प्राथमिक जाँच सूची:', 'Illustrative Planning Checklist:')}</h3>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {(lang === 'hi' ? concept.checklistHi : concept.checklistEn).map((c: string) => (
                    <li key={c} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-bhu-600 shrink-0" /> {c}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-semibold text-amber-950">
                {pickText(lang, concept.disclaimerHi, concept.disclaimerEn)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
