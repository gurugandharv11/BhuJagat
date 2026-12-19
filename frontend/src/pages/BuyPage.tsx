import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  SlidersHorizontal, BookmarkPlus, Map as MapIcon, List, RotateCcw,
  FileBarChart2, ExternalLink, MapPin, Compass, IndianRupee,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import type { Property } from '../types';
import { LocationSelector, type SelectedLocation } from '../components/LocationSelector';
import { PropertyCard } from '../components/PropertyCard';
import { VoiceSearchBar } from '../components/VoiceSearchBar';
import { formatINR, LAND_TYPE_LABELS, pickText, UNIT_LABELS } from '../i18n/translations';
import { MapView } from '../components/MapView';

interface GeoReport {
  state: { id: string; nameEn: string; nameHi: string; adminUnitLabelEn: string; adminUnitLabelHi: string; officialPortalUrl: string; mapPortalUrl: string };
  district: { id: string; nameEn: string; nameHi: string } | null;
  tehsil: { id: string; nameEn: string; nameHi: string; kind: string } | null;
  village: { id: string; nameEn: string; nameHi: string; thanaNo: string; mauzaCode: string; pincode: string } | null;
  counts: { tehsilsCount: number; villagesCount: number; activeListings: number };
  priceStats: { minPriceInr: number | null; maxPriceInr: number | null; avgPerSqftApprox: number | null };
  landTypeBreakdown: Array<{ landType: string; count: number }>;
  tehsils: Array<{ id: string; nameEn: string; nameHi: string; kind: string }>;
  villages: Array<{ id: string; nameEn: string; nameHi: string; thanaNo: string; mauzaCode: string; pincode: string }>;
  unitHighlights: Array<{ unitCode: string; sqftPerUnit: number; regionLabelEn: string; regionLabelHi: string }>;
}

export const BuyPage: React.FC = () => {
  const { lang, t, user, setAuthModalOpen } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState<Property[]>([]);
  const [favIds, setFavIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [saveMsg, setSaveMsg] = useState('');
  const [report, setReport] = useState<GeoReport | null>(null);

  const [loc, setLoc] = useState<SelectedLocation>({
    stateId: (searchParams.get('stateId') as '' | 'up' | 'br') || '',
    districtId: searchParams.get('districtId') || '',
    tehsilId: searchParams.get('tehsilId') || '',
    villageId: searchParams.get('villageId') || '',
  });
  const [landType, setLandType] = useState(searchParams.get('landType') || '');
  const [sellerType, setSellerType] = useState(searchParams.get('sellerType') || '');
  const [maxBudget, setMaxBudget] = useState(searchParams.get('maxBudget') || '');
  const [minAreaValue, setMinAreaValue] = useState('');
  const [areaUnit, setAreaUnit] = useState('bigha');
  const [sort, setSort] = useState('newest');
  const [q, setQ] = useState(searchParams.get('q') || '');

  const fetchListings = async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      if (loc.stateId) p.set('stateId', loc.stateId);
      if (loc.districtId) p.set('districtId', loc.districtId);
      if (loc.tehsilId) p.set('tehsilId', loc.tehsilId);
      if (loc.villageId) p.set('villageId', loc.villageId);
      if (landType) p.set('landType', landType);
      if (sellerType) p.set('sellerType', sellerType);
      if (maxBudget) p.set('maxBudget', maxBudget);
      if (q) p.set('q', q);
      if (sort) p.set('sort', sort);
      if (minAreaValue && Number(minAreaValue) > 0) {
        const conv = await apiRequest(`/geo/units/convert?value=${minAreaValue}&unit=${areaUnit}&stateId=${loc.stateId || 'up'}${loc.districtId ? `&districtId=${loc.districtId}` : ''}`);
        p.set('minAreaSqft', String(conv.sqftApprox));
      }
      const res = await apiRequest<{ properties: Property[] }>(`/properties?${p.toString()}`);
      setProperties(res.properties);
    } catch {
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  // Load full district / anchal / village report whenever location changes
  useEffect(() => {
    if (!loc.stateId) { setReport(null); return; }
    const p = new URLSearchParams({ stateId: loc.stateId });
    if (loc.districtId) p.set('districtId', loc.districtId);
    if (loc.tehsilId) p.set('tehsilId', loc.tehsilId);
    if (loc.villageId) p.set('villageId', loc.villageId);
    apiRequest<GeoReport>(`/geo/report?${p.toString()}`)
      .then(setReport)
      .catch(() => setReport(null));
  }, [loc.stateId, loc.districtId, loc.tehsilId, loc.villageId]);

  useEffect(() => {
    document.title = lang === 'hi' ? 'ज़मीन खरीदें — BhuJagat' : 'Buy Land — BhuJagat';
    fetchListings();
  }, [loc.stateId, loc.districtId, loc.tehsilId, loc.villageId, landType, sellerType, maxBudget, sort, q]);

  useEffect(() => {
    if (!user) { setFavIds([]); return; }
    apiRequest<{ favourites: { id: string }[] }>('/favourites')
      .then((r) => setFavIds(r.favourites.map((f) => f.id)))
      .catch(() => {});
  }, [user]);

  const handleToggleFav = async (propertyId: string) => {
    if (!user) { setAuthModalOpen(true); return; }
    const res = await apiRequest<{ favourited: boolean }>('/favourites/toggle', {
      method: 'POST',
      body: JSON.stringify({ propertyId }),
    });
    setFavIds((prev) => res.favourited ? [...prev, propertyId] : prev.filter((x) => x !== propertyId));
  };

  const handleSaveSearch = async () => {
    if (!user) { setAuthModalOpen(true); return; }
    await apiRequest('/saved-searches', {
      method: 'POST',
      body: JSON.stringify({
        label: `${loc.districtId || loc.stateId.toUpperCase() || 'UP/BR'} ${landType || 'All Land'}`.trim(),
        filters: { ...loc, landType, maxBudget, q },
      }),
    });
    setSaveMsg(pickText(lang, 'खोज सहेजी गई!', 'Search saved!'));
    setTimeout(() => setSaveMsg(''), 3000);
  };

  const resetAll = () => {
    setLoc({ stateId: '', districtId: '', tehsilId: '', villageId: '' });
    setLandType(''); setSellerType(''); setMaxBudget(''); setMinAreaValue(''); setQ('');
    setReport(null);
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-7 sm:py-10 animate-rise">
      <div className="mb-6">
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#0c3322]">
          {pickText(lang, 'ज़मीन खोजें एवं पूरा क्षेत्र विवरण देखें', 'Explore Land & Complete Area Report')}
        </h1>
        <p className="mt-1.5 text-sm text-[#525d56]">
          {pickText(lang, 'राज्य, ज़िला, तहसील/अंचल और गाँव चुनें — नीचे सभी गाँव, अंचल और ज़मीन की रिपोर्ट तुरंत दिखेगी।', 'Select state, district, tehsil/anchal or village to see all villages, land listings and full area report.')}
        </p>
      </div>

      <div className="mb-5">
        <VoiceSearchBar initialValue={q} onSearch={setQ} />
      </div>

      {/* Filter Card */}
      <div className="bhu-card mb-6 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-[#0c3322]">
            <SlidersHorizontal className="h-4 w-4 text-[#b85d1e]" />
            <span>{pickText(lang, 'स्थान और फ़िल्टर', 'Location & Filters')}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={handleSaveSearch} className="bhu-btn-soft !min-h-[38px] text-xs">
              <BookmarkPlus className="h-3.5 w-3.5 text-[#b85d1e]" />
              {pickText(lang, 'खोज सहेजें', 'Save')}
            </button>
            <button type="button" onClick={resetAll} className="inline-flex items-center gap-1 rounded-xl border border-[#d6cfc0] bg-white px-3 py-1.5 text-xs font-semibold text-[#2d3e33] hover:bg-[#f3eee4]">
              <RotateCcw className="h-3.5 w-3.5" />
              {pickText(lang, 'रीसेट', 'Reset')}
            </button>
          </div>
        </div>
        {saveMsg && <p className="text-xs font-bold text-[#165237]">{saveMsg}</p>}

        <LocationSelector value={loc} onChange={setLoc} />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="bhu-label">{pickText(lang, 'ज़मीन का प्रकार', 'Land Type')}</label>
            <select className="bhu-input" value={landType} onChange={(e) => setLandType(e.target.value)}>
              <option value="">{pickText(lang, 'सभी प्रकार', 'All Types')}</option>
              {Object.entries(LAND_TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{pickText(lang, v.hi, v.en, v.hinglish)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="bhu-label">{pickText(lang, 'अधिकतम बजट', 'Max Budget')}</label>
            <select className="bhu-input" value={maxBudget} onChange={(e) => setMaxBudget(e.target.value)}>
              <option value="">{pickText(lang, 'कोई सीमा नहीं', 'Any Budget')}</option>
              <option value="2000000">₹20 Lakh</option>
              <option value="3500000">₹35 Lakh</option>
              <option value="5000000">₹50 Lakh</option>
              <option value="10000000">₹1 Cr</option>
            </select>
          </div>
          <div>
            <label className="bhu-label">{pickText(lang, 'न्यूनतम क्षेत्रफल', 'Min Area')}</label>
            <div className="flex gap-1.5">
              <input type="number" step="0.5" min="0" placeholder="1" className="bhu-input w-20" value={minAreaValue} onChange={(e) => setMinAreaValue(e.target.value)} />
              <select className="bhu-input flex-1" value={areaUnit} onChange={(e) => setAreaUnit(e.target.value)}>
                {Object.entries(UNIT_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{lang === 'hi' ? v.hi : v.en}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="bhu-label">{pickText(lang, 'विक्रेता प्रकार', 'Seller Type')}</label>
            <select className="bhu-input" value={sellerType} onChange={(e) => setSellerType(e.target.value)}>
              <option value="">{pickText(lang, 'सभी', 'All')}</option>
              <option value="OWNER">{t.owner}</option>
              <option value="AGENT">{t.agent}</option>
            </select>
          </div>
          <div>
            <label className="bhu-label">{pickText(lang, 'क्रमबद्ध करें', 'Sort By')}</label>
            <div className="flex gap-2">
              <select className="bhu-input flex-1" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="newest">{pickText(lang, 'नए पहले', 'Newest')}</option>
                <option value="price_asc">{pickText(lang, 'कम दाम पहले', 'Price: Low')}</option>
                <option value="price_desc">{pickText(lang, 'ज़्यादा दाम पहले', 'Price: High')}</option>
                <option value="area_desc">{pickText(lang, 'बड़ा क्षेत्रफल', 'Largest Area')}</option>
              </select>
              <button type="button" onClick={fetchListings} className="bhu-btn-primary !px-3.5 !min-h-[46px] text-xs">OK</button>
            </div>
          </div>
        </div>
      </div>

      {/* FULL DISTRICT / ANCHAL / VILLAGE LAND REPORT */}
      {report && (
        <div className="bhu-card mb-7 overflow-hidden border-[#c9bfa9]">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0c3322] px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white/15 p-2.5">
                <FileBarChart2 className="h-5 w-5 text-[#f3c391]" />
              </div>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold">
                  {report.village
                    ? pickText(lang, `${report.village.nameHi} (${report.village.nameEn}) — पूरा गाँव रिपोर्ट`, `${report.village.nameEn} Village Report`)
                    : report.tehsil
                      ? pickText(lang, `${report.tehsil.nameHi} (${report.tehsil.nameEn}) — पूरा ${report.state.adminUnitLabelHi} रिपोर्ट`, `${report.tehsil.nameEn} ${report.state.adminUnitLabelEn} Report`)
                      : report.district
                        ? pickText(lang, `${report.district.nameHi} (${report.district.nameEn}) — पूरा ज़िला रिपोर्ट`, `${report.district.nameEn} District Land Report`)
                        : pickText(lang, `${report.state.nameHi} — राज्य रिपोर्ट`, `${report.state.nameEn} Overview Report`)}
                </h2>
                <p className="text-[11px] text-[#cfe0d6]">
                  {report.state.nameHi} ({report.state.nameEn})
                  {report.district ? ` → ${report.district.nameHi}` : ''}
                  {report.tehsil ? ` → ${report.tehsil.nameHi}` : ''}
                  {report.village ? ` → ${report.village.nameHi} (थाना नं. ${report.village.thanaNo}, पिन ${report.village.pincode})` : ''}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={report.state.officialPortalUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-xl bg-[#c46a26] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#a85519] transition">
                <ExternalLink className="h-3.5 w-3.5" /> {report.state.id === 'up' ? 'UP भूलेख' : 'बिहार भूमि'}
              </a>
              <a href={report.state.mapPortalUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/25 transition">
                <ExternalLink className="h-3.5 w-3.5" /> {report.state.id === 'up' ? 'भू-नक्शा' : 'भू-अभिलेख'}
              </a>
            </div>
          </div>

          <div className="p-5 space-y-5">
            {/* Key report stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-[#f4efe5] p-3.5 border border-[#e3ddd0]">
                <div className="text-[11px] font-semibold text-[#525d56]">{report.state.adminUnitLabelHi} ({report.state.adminUnitLabelEn})</div>
                <div className="font-display text-2xl font-bold text-[#0c3322]">{report.counts.tehsilsCount || '—'}</div>
              </div>
              <div className="rounded-xl bg-[#f4efe5] p-3.5 border border-[#e3ddd0]">
                <div className="text-[11px] font-semibold text-[#525d56]">{pickText(lang, 'गाँव / मौज़ा सूची', 'Villages / Mauzas')}</div>
                <div className="font-display text-2xl font-bold text-[#0c3322]">{report.counts.villagesCount || '—'}</div>
              </div>
              <div className="rounded-xl bg-[#f4efe5] p-3.5 border border-[#e3ddd0]">
                <div className="text-[11px] font-semibold text-[#525d56]">{pickText(lang, 'उपलब्ध ज़मीन विज्ञापन', 'Active Listings')}</div>
                <div className="font-display text-2xl font-bold text-[#b85d1e]">{report.counts.activeListings}</div>
              </div>
              <div className="rounded-xl bg-[#f4efe5] p-3.5 border border-[#e3ddd0]">
                <div className="flex items-center gap-1 text-[11px] font-semibold text-[#525d56]"><IndianRupee className="h-3 w-3" /> {pickText(lang, 'औसत दर (लगभग)', 'Approx Rate')}</div>
                <div className="font-display text-xl font-bold text-[#0c3322]">
                  {report.priceStats.avgPerSqftApprox ? `₹${report.priceStats.avgPerSqftApprox}/sq ft` : '—'}
                </div>
              </div>
            </div>

            {/* All Tehsils / Anchals clickable pills */}
            {report.tehsils.length > 0 && (
              <div>
                <div className="mb-2 text-xs font-bold text-[#0c3322] flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#b85d1e]" />
                  {pickText(lang, `${report.district?.nameHi} के सभी ${report.state.adminUnitLabelHi} (चुनने के लिए क्लिक करें):`, `All ${report.state.adminUnitLabelEn}s in ${report.district?.nameEn}:`)}
                </div>
                <div className="flex flex-wrap gap-2">
                  {report.tehsils.map((te) => (
                    <button
                      key={te.id}
                      type="button"
                      onClick={() => setLoc({ ...loc, tehsilId: te.id, villageId: '' })}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold border transition ${
                        loc.tehsilId === te.id
                          ? 'bg-[#0c3322] text-white border-[#0c3322]'
                          : 'bg-[#fffdf8] text-[#1c2f24] border-[#d6cfc0] hover:border-[#b85d1e]'
                      }`}
                    >
                      {te.nameHi} ({te.nameEn})
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* All Villages / Mauzas clickable grid */}
            {report.villages.length > 0 && (
              <div>
                <div className="mb-2 text-xs font-bold text-[#0c3322] flex items-center gap-1.5">
                  <Compass className="h-3.5 w-3.5 text-[#b85d1e]" />
                  {pickText(lang, `गाँव / मौज़ा के नाम (${report.villages.length}):`, `Villages / Mauzas (${report.villages.length}):`)}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {report.villages.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setLoc({ ...loc, villageId: v.id })}
                      className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs border transition ${
                        loc.villageId === v.id
                          ? 'bg-[#b85d1e] text-white border-[#b85d1e]'
                          : 'bg-[#fffdf8] text-[#18221c] border-[#e2dcd0] hover:border-[#0c3322]'
                      }`}
                    >
                      <span className="font-bold">{v.nameHi} <span className="font-normal opacity-80">({v.nameEn})</span></span>
                      <span className="text-[10px] opacity-75 shrink-0 ml-2">थाना {v.thanaNo}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Regional unit highlights */}
            <div className="flex flex-wrap items-center gap-2 border-t border-[#e6dfd1] pt-3.5 text-[11px]">
              <span className="font-bold text-[#0c3322]">{pickText(lang, 'स्थानीय माप मानक:', 'Local Area Standards:')}</span>
              {report.unitHighlights.map((u) => (
                <span key={u.unitCode} className="rounded-lg bg-[#f4efe5] border border-[#e0d9c9] px-2.5 py-1 font-semibold text-[#2d3e33]">
                  1 {UNIT_LABELS[u.unitCode]?.hi || u.unitCode} ≈ {u.sqftPerUnit} sq ft
                </span>
              ))}
              {report.priceStats.minPriceInr && report.priceStats.maxPriceInr && (
                <span className="ml-auto font-bold text-[#b85d1e]">
                  {pickText(lang, 'मूल्य सीमा:', 'Price Range:')} {formatINR(report.priceStats.minPriceInr, lang)} – {formatINR(report.priceStats.maxPriceInr, lang)}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Listings header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-[#18221c]">
          {properties.length} {pickText(lang, 'ज़मीन विज्ञापन उपलब्ध', 'land listings found')}
        </p>
        <div className="inline-flex overflow-hidden rounded-xl border border-[#d6cfc0] bg-[#fffdf8]">
          <button type="button" onClick={() => setViewMode('list')} className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold transition ${viewMode === 'list' ? 'bg-[#0c3322] text-white' : 'text-[#24342a]'}`}>
            <List className="h-4 w-4" /> {pickText(lang, 'सूची', 'List')}
          </button>
          <button type="button" onClick={() => setViewMode('map')} className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold transition ${viewMode === 'map' ? 'bg-[#0c3322] text-white' : 'text-[#24342a]'}`}>
            <MapIcon className="h-4 w-4" /> {pickText(lang, 'नक्शा', 'Map')}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => <div key={n} className="h-80 animate-pulse rounded-2xl bg-[#ebe6da]" />)}
        </div>
      ) : properties.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#c9bfa9] bg-[#fffdf8] p-10 text-center space-y-3">
          <p className="text-base font-bold text-[#18221c]">{t.emptyListings}</p>
          {loc.villageId && (
            <button type="button" onClick={() => setLoc({ ...loc, villageId: '' })} className="bhu-btn-soft text-xs">
              {pickText(lang, 'पूरे ज़िले / अंचल की सभी ज़मीनें देखें', 'View all listings in this tehsil/district')}
            </button>
          )}
        </div>
      ) : viewMode === 'map' ? (
        <MapView properties={properties} height="520px" />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((p) => (
            <PropertyCard key={p.id} property={p} isFavourite={favIds.includes(p.id)} onToggleFavourite={handleToggleFav} />
          ))}
        </div>
      )}
    </div>
  );
};
