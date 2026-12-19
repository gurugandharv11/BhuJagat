import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import type { DistrictItem, Property } from '../types';
import { PropertyCard } from '../components/PropertyCard';
import { pickText } from '../i18n/translations';

export const LocationSeoPage: React.FC = () => {
  const { stateSlug, districtSlug } = useParams();
  const { lang } = useApp();
  const stateId = stateSlug === 'br' || stateSlug === 'bihar' ? 'br' : 'up';
  const [districts, setDistricts] = useState<DistrictItem[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [district, setDistrict] = useState<DistrictItem | null>(null);

  useEffect(() => {
    apiRequest<{ districts: DistrictItem[] }>(`/geo/districts?stateId=${stateId}`).then((r) => {
      setDistricts(r.districts);
      const found = districtSlug ? r.districts.find((d) => d.slug === districtSlug) || null : null;
      setDistrict(found);
      const stateLabel = stateId === 'up' ? 'Uttar Pradesh' : 'Bihar';
      document.title = found
        ? `Land for Sale in ${found.nameEn} (${found.nameHi}), ${stateLabel} — BhuJagat`
        : `Land for Sale in ${stateLabel} — BhuJagat`;

      const query = found ? `stateId=${stateId}&districtId=${found.id}` : `stateId=${stateId}`;
      apiRequest<{ properties: Property[] }>(`/properties?${query}`)
        .then((pr) => setProperties(pr.properties))
        .catch(() => {});
    }).catch(() => {});
  }, [stateId, districtSlug, lang]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-bhu-900 to-bhu-700 p-6 sm:p-8 text-white">
        <div className="text-xs text-bhu-200 font-semibold mb-2">
          <Link to="/" className="hover:underline">Home</Link> / <Link to={`/lands/${stateId}`} className="hover:underline">{stateId === 'up' ? 'Uttar Pradesh' : 'Bihar'}</Link>
          {district ? ` / ${district.nameEn}` : ''}
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold">
          {district
            ? pickText(lang, `${district.nameHi} (${district.nameEn}) में ज़मीन एवं प्लॉट`, `Land & Plots for Sale in ${district.nameEn} (${district.nameHi})`)
            : pickText(lang, stateId === 'up' ? 'उत्तर प्रदेश में ज़मीन एवं प्लॉट' : 'बिहार में ज़मीन एवं प्लॉट', `Land for Sale in ${stateId === 'up' ? 'Uttar Pradesh' : 'Bihar'}`)}
        </h1>
        <p className="mt-2 text-sm text-bhu-100 max-w-2xl">
          {pickText(
            lang,
            'किसी भी सौदे से पहले आधिकारिक सरकारी पोर्टल (UP भूलेख / बिहार भूमि) पर खसरा और जमाबंदी की जाँच अवश्य करें।',
            'Always verify Khasra/Khatauni or Jamabandi on the official state revenue portal before any payment.'
          )}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to={`/land-records?stateId=${stateId}${district ? `&districtId=${district.id}` : ''}`} className="inline-flex items-center gap-1.5 rounded-xl bg-amber-100 px-4 py-2 text-xs font-bold text-amber-950">
            <FileText className="h-4 w-4" />
            {pickText(lang, 'आधिकारिक भूलेख गाइड खोलें', 'Open Land Records Guide')}
          </Link>
        </div>
      </div>

      {!district && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {districts.map((d) => (
            <Link key={d.id} to={`/lands/${stateId}/${d.slug}`} className="bhu-card p-4 flex items-center gap-2 font-bold text-bhu-950 hover:text-bhu-700">
              <MapPin className="h-4 w-4 text-bhu-600 shrink-0" />
              <span>{pickText(lang, d.nameHi, d.nameEn)}</span>
            </Link>
          ))}
        </div>
      )}

      <div>
        <h2 className="text-xl font-extrabold text-bhu-950 mb-4">
          {properties.length} {pickText(lang, 'उपलब्ध नमूना विज्ञापन', 'Active Listings (Sample data flagged)')}
        </h2>
        {properties.length === 0 ? (
          <div className="bhu-card p-10 text-center text-sm text-slate-600">
            {pickText(lang, 'इस क्षेत्र में अभी कोई विज्ञापन नहीं है। पहला विज्ञापन आप डाल सकते हैं!', 'No listings in this district yet. Be the first to post!')}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {properties.map((p) => <PropertyCard key={p.id} property={p} />)}
          </div>
        )}
      </div>
    </div>
  );
};
