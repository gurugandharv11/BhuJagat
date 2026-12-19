import React, { useEffect, useState } from 'react';
import { ExternalLink, Layers } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import type { Property } from '../types';
import { MapView } from '../components/MapView';
import { pickText } from '../i18n/translations';

export const MapPage: React.FC = () => {
  const { lang } = useApp();
  const [stateFilter, setStateFilter] = useState('');
  const [properties, setProperties] = useState<Property[]>([]);

  useEffect(() => {
    document.title = lang === 'hi' ? 'ज़मीन नक्शा एवं भू-नक्शा — BhuJagat' : 'Land Map & Cadastral Viewer — BhuJagat';
    apiRequest<{ properties: Property[] }>(`/properties${stateFilter ? `?stateId=${stateFilter}` : ''}`)
      .then((r) => setProperties(r.properties))
      .catch(() => {});
  }, [stateFilter, lang]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-bhu-950">
            {pickText(lang, 'ज़मीन मानचित्र एवं भू-नक्शा दृश्य', 'Land Map & Cadastral Viewer')}
          </h1>
          <p className="text-sm text-slate-600">
            {pickText(lang, 'UP और बिहार के नमूना विज्ञापनों के अनुमानित स्थान पिन देखें।', 'Explore approximate location pins across UP & Bihar.')}
          </p>
        </div>
        <div className="flex gap-2">
          {[
            { id: '', label: pickText(lang, 'सभी राज्य', 'All') },
            { id: 'up', label: 'Uttar Pradesh' },
            { id: 'br', label: 'Bihar' },
          ].map((s) => (
            <button key={s.id} type="button" onClick={() => setStateFilter(s.id)} className={`rounded-xl px-4 py-2 text-xs font-bold border ${stateFilter === s.id ? 'bg-bhu-700 text-white border-bhu-700' : 'bg-white text-slate-700 border-slate-200'}`}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <MapView properties={properties} height="520px" />

      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Layers className="h-6 w-6 text-amber-800 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-950 space-y-1">
            <div className="font-extrabold text-sm">{pickText(lang, 'आधिकारिक गाटा/खेसरा सीमा (Cadastral Layer) स्थिति: असंबद्ध', 'Cadastral Parcel Boundary Layer: Authorized API Not Connected')}</div>
            <p>
              {pickText(
                lang,
                'हम अनुमानित या नकली खेत सीमाएँ नहीं खींचते। असली शजरा / भू-नक्शा सीमा देखने के लिए सीधे आधिकारिक पोर्टल खोलें।',
                'BhuJagat never draws guessed parcel polygons. Open official state portals for authoritative cadastral boundaries.'
              )}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <a href="https://upbhunaksha.gov.in/" target="_blank" rel="noreferrer" className="bhu-btn-secondary !min-h-[40px] text-xs">
            <ExternalLink className="h-3.5 w-3.5" /> UP Bhu-Naksha
          </a>
          <a href="https://bhuabhilekh.bihar.gov.in/" target="_blank" rel="noreferrer" className="bhu-btn-secondary !min-h-[40px] text-xs">
            <ExternalLink className="h-3.5 w-3.5" /> Bihar Bhu-Abhilekh
          </a>
        </div>
      </div>
    </div>
  );
};
