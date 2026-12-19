import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Scale } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import type { Property } from '../types';
import { formatINR, pickText } from '../i18n/translations';

export const ComparePage: React.FC = () => {
  const { lang, compareIds, toggleCompare, clearCompare } = useApp();
  const [items, setItems] = useState<Property[]>([]);

  useEffect(() => {
    document.title = 'Compare Properties — BhuJagat';
    if (compareIds.length === 0) { setItems([]); return; }
    apiRequest<{ properties: Property[] }>(`/properties/compare?ids=${compareIds.join(',')}`)
      .then((r) => setItems(r.properties))
      .catch(() => {});
  }, [compareIds]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-bhu-950 flex items-center gap-2">
          <Scale className="h-6 w-6 text-bhu-700" />
          {pickText(lang, 'ज़मीन की तुलना करें', 'Compare Land Listings')}
        </h1>
        {items.length > 0 && (
          <button type="button" onClick={clearCompare} className="bhu-btn-soft text-xs">
            <Trash2 className="h-3.5 w-3.5" /> {pickText(lang, 'सब हटाएँ', 'Clear All')}
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bhu-card p-12 text-center space-y-3">
          <p className="font-bold text-slate-700">{pickText(lang, 'तुलना के लिए कोई विज्ञापन चुना नहीं गया है।', 'No listings selected for comparison yet.')}</p>
          <Link to="/buy" className="bhu-btn-primary">{pickText(lang, 'विज्ञापन चुनें', 'Browse Listings')}</Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-bhu-200 bg-white shadow-sm">
          <table className="w-full text-left text-xs sm:text-sm min-w-[640px]">
            <thead className="bg-bhu-900 text-white">
              <tr>
                <th className="p-3.5">{pickText(lang, 'तुलना बिंदु', 'Attribute')}</th>
                {items.map((p) => (
                  <th key={p.id} className="p-3.5">
                    <div className="font-extrabold">{p.code}</div>
                    <button type="button" onClick={() => toggleCompare(p.id)} className="text-[11px] font-normal text-bhu-200 underline">Remove</button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                { label: 'Title', render: (p: Property) => <Link to={`/property/${p.id}`} className="font-bold text-bhu-800 hover:underline">{pickText(lang, p.titleHi, p.titleEn)}</Link> },
                { label: 'Location', render: (p: Property) => `${p.villageNameEn}, ${p.districtNameEn} (${p.stateId.toUpperCase()})` },
                { label: 'Price', render: (p: Property) => <strong className="text-bhu-800">{formatINR(p.priceInr, lang)}</strong> },
                { label: 'Declared Area', render: (p: Property) => `${p.areaValue} ${p.areaUnit} (~${Math.round(p.areaSqftApprox).toLocaleString('en-IN')} sq ft)` },
                { label: 'Approx Rate/SqFt', render: (p: Property) => `₹${p.pricePerSqftApprox}` },
                { label: 'Road Width', render: (p: Property) => p.roadWidthFt ? `${p.roadWidthFt} ft` : '—' },
                { label: 'Seller Type', render: (p: Property) => p.sellerType },
                { label: 'Verification Level', render: (p: Property) => p.verificationLevel },
                { label: 'Sample Flag', render: (p: Property) => p.isSampleData ? 'SAMPLE DATA' : 'User-Submitted' },
              ].map((row) => (
                <tr key={row.label}>
                  <td className="p-3.5 font-bold bg-bhu-50/50 text-slate-800">{row.label}</td>
                  {items.map((p) => <td key={p.id} className="p-3.5">{row.render(p)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
