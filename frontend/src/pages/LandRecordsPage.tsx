import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ExternalLink, ShieldAlert, Copy, Check, Download, FileText, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest, getPdfUrl } from '../services/api';
import { LocationSelector, type SelectedLocation } from '../components/LocationSelector';
import type { OfficialPortalCard } from '../types';
import { pickText } from '../i18n/translations';

export const LandRecordsPage: React.FC = () => {
  const { lang } = useApp();
  const [params] = useSearchParams();
  const [portals, setPortals] = useState<OfficialPortalCard[]>([]);
  const [loc, setLoc] = useState<SelectedLocation>({
    stateId: (params.get('stateId') as '' | 'up' | 'br') || 'up',
    districtId: params.get('districtId') || '',
    tehsilId: params.get('tehsilId') || '',
    villageId: params.get('villageId') || '',
  });
  const [queryType, setQueryType] = useState<'KHASRA' | 'KHATA'>('KHASRA');
  const [queryValue, setQueryValue] = useState('');
  const [result, setResult] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [areaReport, setAreaReport] = useState<any>(null);

  useEffect(() => {
    if (!loc.stateId || !loc.districtId) { setAreaReport(null); return; }
    const p = new URLSearchParams({ stateId: loc.stateId, districtId: loc.districtId });
    if (loc.tehsilId) p.set('tehsilId', loc.tehsilId);
    apiRequest(`/geo/report?${p.toString()}`).then(setAreaReport).catch(() => setAreaReport(null));
  }, [loc.stateId, loc.districtId, loc.tehsilId]);

  useEffect(() => {
    document.title = lang === 'hi' ? 'भूलेख एवं खसरा केंद्र — BhuJagat' : 'Land Records Centre (UP & Bihar) — BhuJagat';
    apiRequest<{ portals: OfficialPortalCard[] }>('/land-records/portals')
      .then((r) => setPortals(r.portals))
      .catch(() => {});
  }, [lang]);

  const handleGuidedSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!loc.stateId || !loc.districtId || !loc.tehsilId || !loc.villageId) {
      setError(pickText(lang, 'कृपया राज्य, ज़िला, तहसील/अंचल और गाँव/मौज़ा चुनें।', 'Please select state, district, tehsil/anchal and village/mauza.'));
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest('/land-records/guided-search', {
        method: 'POST',
        body: JSON.stringify({
          stateId: loc.stateId,
          districtId: loc.districtId,
          tehsilId: loc.tehsilId,
          villageId: loc.villageId,
          queryType,
          queryValue: queryValue.trim(),
        }),
      });
      setResult(res);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copySummary = () => {
    if (!result) return;
    const s = result.summary;
    const txt = `State: ${s.stateNameEn}\nDistrict: ${s.districtNameEn} (${s.districtNameHi})\n${s.adminUnitLabelEn}: ${s.tehsilNameEn} (${s.tehsilNameHi})\nVillage/Mauza: ${s.villageNameEn} (${s.villageNameHi})\n${s.queryType}: ${s.queryValue}`;
    navigator.clipboard.writeText(txt).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
          <ShieldAlert className="h-3.5 w-3.5" />
          {pickText(lang, 'कोई अनधिकृत स्क्रैपिंग नहीं • सीधा आधिकारिक पोर्टल लिंक', 'No unauthorized scraping • Official portal redirects only')}
        </span>
        <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-bhu-950">
          {pickText(lang, 'भू-अभिलेख केंद्र (UP भूलेख व बिहार भूमि)', 'Land Records Centre (UP Bhulekh & Bihar Bhumi)')}
        </h1>
        <p className="mt-1 text-sm text-slate-600 max-w-3xl">
          {pickText(
            lang,
            'यहाँ अपना ज़िला, तहसील/अंचल, गाँव और खसरा/गाटा या खाता संख्या भरकर गाइडेड सर्च सारांश तैयार करें और सीधे सरकारी पोर्टल पर अपना असली रिकॉर्ड देखें।',
            'Prepare your District, Tehsil/Anchal, Village and Khasra/Khata lookup checklist here, then open the official government portal directly.'
          )}
        </p>
      </div>

      {/* Guided Search Form */}
      <form onSubmit={handleGuidedSearch} className="bhu-card p-5 sm:p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-bhu-950 flex items-center gap-2">
          <FileText className="h-5 w-5 text-bhu-700" />
          {pickText(lang, 'गाइडेड खसरा / खाता खोज', 'Guided Khasra / Gata / Khata Lookup')}
        </h2>

        {error && <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-bold text-rose-800">{error}</div>}

        <LocationSelector value={loc} onChange={setLoc} requireAll />

        {areaReport && (
          <div className="rounded-xl border border-[#dfd8c9] bg-[#f8f5ee] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <strong className="text-[#0c3322]">
                {areaReport.district?.nameHi} ({areaReport.district?.nameEn}): {areaReport.counts.tehsilsCount} {areaReport.state.adminUnitLabelHi} · {areaReport.counts.villagesCount} {pickText(lang, 'गाँव / मौज़ा', 'Villages')} · {areaReport.counts.activeListings} {pickText(lang, 'ज़मीन विज्ञापन', 'listings')}
              </strong>
            </div>
            {areaReport.tehsils?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {areaReport.tehsils.map((te: any) => (
                  <button
                    key={te.id}
                    type="button"
                    onClick={() => setLoc({ ...loc, tehsilId: te.id, villageId: '' })}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition ${loc.tehsilId === te.id ? 'bg-[#0c3322] text-white border-[#0c3322]' : 'bg-white text-[#1d2e24] border-[#d6cfc0] hover:border-[#b85d1e]'}`}
                  >
                    {te.nameHi}
                  </button>
                ))}
              </div>
            )}
            {areaReport.villages?.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5 max-h-44 overflow-y-auto pr-1">
                {areaReport.villages.map((v: any) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setLoc({ ...loc, villageId: v.id })}
                    className={`rounded-lg px-2.5 py-1.5 text-left text-[11px] font-semibold border transition truncate ${loc.villageId === v.id ? 'bg-[#b85d1e] text-white border-[#b85d1e]' : 'bg-white text-[#1e2c23] border-[#e2dcd0] hover:border-[#0c3322]'}`}
                  >
                    {v.nameHi} ({v.nameEn})
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="bhu-label">{pickText(lang, 'खोज का प्रकार', 'Search By')}</label>
            <select className="bhu-input" value={queryType} onChange={(e) => setQueryType(e.target.value as 'KHASRA' | 'KHATA')}>
              <option value="KHASRA">{pickText(lang, 'खसरा / गाटा / खेसरा संख्या', 'Khasra / Gata / Khesra No.')}</option>
              <option value="KHATA">{pickText(lang, 'खाता / जमाबंदी संख्या', 'Khata / Jamabandi No.')}</option>
            </select>
          </div>
          <div>
            <label className="bhu-label">{queryType === 'KHASRA' ? pickText(lang, 'खसरा / गाटा नंबर', 'Enter Khasra / Gata No.') : pickText(lang, 'खाता नंबर', 'Enter Khata No.')} *</label>
            <input required className="bhu-input font-semibold" value={queryValue} onChange={(e) => setQueryValue(e.target.value)} placeholder={pickText(lang, 'जैसे: 214/2 या 00142', 'e.g. 214/2 or 00142')} />
          </div>
          <button type="submit" disabled={loading} className="bhu-btn-primary">
            {loading ? '...' : pickText(lang, 'सर्च गाइड तैयार करें', 'Prepare Guided Lookup')}
          </button>
        </div>
      </form>

      {/* Guided Result Box */}
      {result && (
        <div className="rounded-2xl border-2 border-bhu-300 bg-white p-5 sm:p-6 shadow-md space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${result.isOfficialLiveData ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}`}>
                {result.isOfficialLiveData ? 'Official API Record' : pickText(lang, 'गाइडेड पोर्टल लिंक (आधिकारिक API अभी जुड़ा नहीं)', 'Guided Redirect (Live Gov API Not Connected)')}
              </span>
              <h3 className="mt-2 text-xl font-extrabold text-bhu-950">{result.recordSource}</h3>
              <p className="text-xs text-slate-500">
                {pickText(lang, 'तैयार तिथि:', 'Prepared At:')} {new Date(result.retrievedAt).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={copySummary} className="bhu-btn-soft text-xs">
                {copied ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
                {copied ? pickText(lang, 'कॉपी हो गया!', 'Copied!') : pickText(lang, 'विवरण कॉपी करें', 'Copy Details')}
              </button>
              <a
                href={getPdfUrl(`/reports/land-records/pdf?stateId=${loc.stateId}&districtId=${loc.districtId}&tehsilId=${loc.tehsilId}&villageId=${loc.villageId}&queryType=${queryType}&queryValue=${encodeURIComponent(queryValue)}`)}
                target="_blank"
                rel="noreferrer"
                className="bhu-btn-soft text-xs"
              >
                <Download className="h-4 w-4" />
                {pickText(lang, 'चेकलिस्ट PDF', 'Checklist PDF')}
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-xl bg-bhu-50 p-4 border border-bhu-200 space-y-2 text-sm">
              <div className="font-extrabold text-bhu-950 mb-2">{pickText(lang, 'सरकारी पोर्टल पर यही विवरण भरें:', 'Use These Exact Details on Official Portal:')}</div>
              <div><strong>{pickText(lang, 'राज्य:', 'State:')}</strong> {pickText(lang, result.summary.stateNameHi, result.summary.stateNameEn)}</div>
              <div><strong>{pickText(lang, 'ज़िला:', 'District:')}</strong> {result.summary.districtNameHi} ({result.summary.districtNameEn})</div>
              <div><strong>{pickText(lang, result.summary.adminUnitLabelHi, result.summary.adminUnitLabelEn)}:</strong> {result.summary.tehsilNameHi} ({result.summary.tehsilNameEn})</div>
              <div><strong>{pickText(lang, 'गाँव / मौज़ा:', 'Village / Mauza:')}</strong> {result.summary.villageNameHi} ({result.summary.villageNameEn}) {result.summary.thanaNo ? `• थाना नं. ${result.summary.thanaNo}` : ''}</div>
              <div><strong>{result.summary.queryType}:</strong> <span className="font-extrabold text-bhu-800">{result.summary.queryValue}</span></div>

              <div className="flex flex-wrap gap-2 pt-3">
                <a href={result.primaryPortal.url} target="_blank" rel="noreferrer" className="bhu-btn-primary text-xs">
                  <ExternalLink className="h-4 w-4" />
                  {pickText(lang, result.primaryPortal.nameHi, result.primaryPortal.nameEn)}
                </a>
                {result.mapPortal && (
                  <a href={result.mapPortal.url} target="_blank" rel="noreferrer" className="bhu-btn-secondary text-xs !min-h-[46px]">
                    <ExternalLink className="h-4 w-4" />
                    {pickText(lang, result.mapPortal.nameHi, result.mapPortal.nameEn)}
                  </a>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 space-y-2">
              <div className="flex items-start gap-2 text-xs font-bold text-amber-950">
                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{pickText(lang, result.educationalSamplePreview.warningHi, result.educationalSamplePreview.warningEn)}</span>
              </div>
              <div className="mt-2 space-y-1.5">
                {result.educationalSamplePreview.fields.map((f: any) => (
                  <div key={f.labelEn} className="flex justify-between gap-3 rounded-lg bg-white px-3 py-2 text-xs border border-amber-200/70">
                    <span className="font-semibold text-slate-700">{pickText(lang, f.labelHi, f.labelEn)}</span>
                    <span className="text-slate-500 italic">{f.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-extrabold text-bhu-950 mb-2">{pickText(lang, 'आधिकारिक पोर्टल पर रिकॉर्ड कैसे देखें (सरल चरण):', 'Step-by-step Instructions:')}</h4>
            <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-700">
              {(lang === 'hi' ? result.primaryPortal.stepsHi : result.primaryPortal.stepsEn).map((st: string, i: number) => (
                <li key={i}>{st}</li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {/* 4 Separate Official Integration Cards */}
      <div>
        <h2 className="text-xl font-extrabold text-bhu-950 mb-4">
          {pickText(lang, '4 आधिकारिक सरकारी भू-अभिलेख पोर्टल', 'Official State Revenue Portal Integrations')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {portals.map((p) => (
            <div key={p.id} className="bhu-card p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="rounded-md bg-bhu-100 px-2 py-0.5 text-[11px] font-bold text-bhu-900">
                    {p.stateId === 'up' ? 'Uttar Pradesh' : 'Bihar'}
                  </span>
                  <h3 className="mt-1.5 text-lg font-extrabold text-bhu-950">{pickText(lang, p.nameHi, p.nameEn)}</h3>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${p.apiConnected ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}`}>
                  {p.apiConnected ? 'API Live' : 'Portal Redirect'}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{pickText(lang, p.purposeHi, p.purposeEn)}</p>
              <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-[11px] text-slate-600">
                {pickText(lang, p.statusNoteHi, p.statusNoteEn)}
              </div>
              <a href={p.url} target="_blank" rel="noreferrer" className="bhu-btn-primary mt-auto !min-h-[42px] text-xs w-fit">
                <ExternalLink className="h-3.5 w-3.5" />
                {pickText(lang, 'आधिकारिक पोर्टल खोलें', 'Open Official Portal')}
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
