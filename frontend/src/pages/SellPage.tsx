import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldAlert, ArrowLeft, ArrowRight, Upload, Smartphone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import { LocationSelector, type SelectedLocation } from '../components/LocationSelector';
import { LAND_TYPE_LABELS, pickText, UNIT_LABELS } from '../i18n/translations';

export const SellPage: React.FC = () => {
  const { lang, user, setAuthModalOpen } = useApp();
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdProp, setCreatedProp] = useState<{ id: string; code: string; status: string } | null>(null);

  const [sellerType, setSellerType] = useState<'OWNER' | 'AGENT'>('OWNER');
  const [loc, setLoc] = useState<SelectedLocation>({ stateId: 'up', districtId: '', tehsilId: '', villageId: '' });
  const [landmark, setLandmark] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');

  const [landType, setLandType] = useState('AGRICULTURAL');
  const [titleHi, setTitleHi] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [description, setDescription] = useState('');
  const [areaValue, setAreaValue] = useState('1');
  const [areaUnit, setAreaUnit] = useState('bigha');
  const [customSqft, setCustomSqft] = useState('');
  const [conversionPreview, setConversionPreview] = useState<any>(null);

  const [priceInr, setPriceInr] = useState('');
  const [isNegotiable, setIsNegotiable] = useState(true);
  const [roadWidthFt, setRoadWidthFt] = useState('');
  const [facing, setFacing] = useState('East');
  const [hasBoundaryWall, setHasBoundaryWall] = useState(false);
  const [hasWater, setHasWater] = useState(false);
  const [hasElectricity, setHasElectricity] = useState(false);
  const [khasraNumber, setKhasraNumber] = useState('');
  const [khataNumber, setKhataNumber] = useState('');
  const [ownershipDeclared, setOwnershipDeclared] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState('');

  useEffect(() => {
    document.title = lang === 'hi' ? 'ज़मीन बेचें — BhuJagat' : 'Sell Land — BhuJagat';
  }, [lang]);

  useEffect(() => {
    const val = Number(areaValue);
    if (!Number.isFinite(val) || val <= 0 || !loc.stateId) return;
    const p = new URLSearchParams({ value: String(val), unit: areaUnit, stateId: loc.stateId });
    if (loc.districtId) p.set('districtId', loc.districtId);
    if (customSqft && Number(customSqft) > 0) p.set('customSqftPerUnit', customSqft);
    apiRequest(`/geo/units/convert?${p.toString()}`).then(setConversionPreview).catch(() => {});
  }, [areaValue, areaUnit, loc.stateId, loc.districtId, customSqft]);

  const handleSubmit = async () => {
    if (!user) { setAuthModalOpen(true); return; }
    if (!ownershipDeclared) {
      setError(pickText(lang, 'कृपया स्वामित्व घोषणा स्वीकार करें।', 'Please accept the ownership declaration.'));
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        sellerType,
        titleEn: titleEn.trim() || titleHi.trim(),
        titleHi: titleHi.trim() || titleEn.trim(),
        descriptionEn: description,
        descriptionHi: description,
        landType,
        stateId: loc.stateId || 'up',
        districtId: loc.districtId,
        tehsilId: loc.tehsilId,
        villageId: loc.villageId,
        landmark,
        lat: lat ? Number(lat) : null,
        lng: lng ? Number(lng) : null,
        areaValue: Number(areaValue),
        areaUnit,
        customSqftPerUnit: customSqft ? Number(customSqft) : null,
        priceInr: Number(priceInr),
        isNegotiable,
        roadWidthFt: roadWidthFt ? Number(roadWidthFt) : null,
        facing,
        hasBoundaryWall,
        hasWater,
        hasElectricity,
        khasraNumber,
        khataNumber,
        ownershipDeclared: true,
        videoUrl: videoUrl.trim() || undefined,
      };
      const res = await apiRequest<{ property: { id: string; code: string; status: string } }>('/properties', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (photoFile) {
        const fd = new FormData();
        fd.append('file', photoFile);
        fd.append('purpose', 'photo');
        await apiRequest(`/properties/${res.property.id}/upload`, { method: 'POST', body: fd });
      }
      if (docFile) {
        const fd = new FormData();
        fd.append('file', docFile);
        fd.append('purpose', 'document');
        fd.append('docType', 'KHATAUNI_COPY');
        await apiRequest(`/properties/${res.property.id}/upload`, { method: 'POST', body: fd });
      }

      setCreatedProp(res.property);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (createdProp) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <div className="bhu-card p-8 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-bhu-600 mb-3" />
          <h1 className="text-2xl font-extrabold text-bhu-950">
            {pickText(lang, 'विज्ञापन समीक्षा के लिए भेजा गया!', 'Listing Submitted for Moderation!')}
          </h1>
          <p className="mt-2 text-sm text-slate-700">
            {pickText(lang, 'आपका विज्ञापन कोड:', 'Listing Reference Code:')} <strong className="text-bhu-800">{createdProp.code}</strong>
          </p>
          <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
            {pickText(
              lang,
              'स्थिति: PENDING_REVIEW (स्व-घोषित)। मॉडरेशन जाँच के बाद ही विज्ञापन सार्वजनिक होगा। बिना योग्य कानूनी जाँच के इसे "कानूनी रूप से सत्यापित" नहीं लिखा जाएगा।',
              'Status: PENDING_REVIEW (Self-Declared). Listings go live after moderation review and are never labeled legally verified without qualified professional review.'
            )}
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/dashboard" className="bhu-btn-primary">{pickText(lang, 'मेरे विज्ञापन देखें', 'Go to My Dashboard')}</Link>
            <Link to="/buy" className="bhu-btn-secondary">{pickText(lang, 'बाज़ार देखें', 'Browse Marketplace')}</Link>
          </div>
        </div>
      </div>
    );
  }

  const steps = [
    pickText(lang, '1. विक्रेता', '1. Seller'),
    pickText(lang, '2. स्थान', '2. Location'),
    pickText(lang, '3. क्षेत्रफल', '3. Plot & Area'),
    pickText(lang, '4. दाम व खसरा', '4. Price & Info'),
    pickText(lang, '5. फ़ोटो/दस्तावेज़', '5. Media & Docs'),
    pickText(lang, '6. समीक्षा व भेजें', '6. Review'),
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-bhu-950">
          {pickText(lang, 'आसान चरणों में अपनी ज़मीन बेचें', 'Sell Your Land — Guided Wizard')}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {pickText(lang, 'खेत, प्लॉट या दुकान का विज्ञापन सीधे पोस्ट करें।', 'List farmland, residential plots or commercial property with transparent moderation.')}
        </p>
      </div>

      {/* Stepper */}
      <div className="mb-6 flex overflow-x-auto gap-2 pb-1">
        {steps.map((s, idx) => (
          <button
            key={s}
            type="button"
            onClick={() => idx + 1 < step && setStep(idx + 1)}
            className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition ${
              step === idx + 1 ? 'bg-bhu-700 text-white' : step > idx + 1 ? 'bg-bhu-100 text-bhu-900' : 'bg-slate-100 text-slate-500'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="bhu-card p-5 sm:p-7 space-y-5">
        {error && <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-bold text-rose-800">{error}</div>}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-bhu-950">{pickText(lang, 'विक्रेता सत्यापन (Phone OTP)', 'Seller Verification (Phone OTP)')}</h2>
            {!user ? (
              <div className="rounded-2xl border border-bhu-200 bg-bhu-50 p-6 text-center">
                <Smartphone className="mx-auto h-10 w-10 text-bhu-700 mb-2" />
                <p className="text-sm font-semibold text-bhu-950 mb-3">
                  {pickText(lang, 'विज्ञापन डालने से पहले अपने मोबाइल नंबर से लॉग-इन करें।', 'Please verify your mobile number via OTP to post a listing.')}
                </p>
                <button type="button" onClick={() => setAuthModalOpen(true)} className="bhu-btn-primary">
                  {pickText(lang, 'OTP से लॉग-इन करें', 'Login with OTP')}
                </button>
              </div>
            ) : (
              <div className="rounded-xl bg-bhu-50 border border-bhu-200 p-4 text-sm">
                <strong>{user.name}</strong> • 📱 +91-{user.phone} ✅
              </div>
            )}
            <div>
              <label className="bhu-label">{pickText(lang, 'आप कौन हैं?', 'You are listing as')}</label>
              <div className="grid grid-cols-2 gap-3">
                {(['OWNER', 'AGENT'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setSellerType(st)}
                    className={`rounded-xl border-2 p-4 text-sm font-bold ${sellerType === st ? 'border-bhu-700 bg-bhu-50 text-bhu-900' : 'border-slate-200 text-slate-600'}`}
                  >
                    {st === 'OWNER' ? pickText(lang, 'ज़मीन का मालिक (Owner)', 'Land Owner') : pickText(lang, 'एजेंट / ब्रोकर', 'Agent / Broker')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-bhu-950">{pickText(lang, 'ज़मीन का स्थान चुनें', 'Select Land Location')}</h2>
            <LocationSelector value={loc} onChange={setLoc} compact requireAll />
            <div>
              <label className="bhu-label">{pickText(lang, 'आस-पास की पहचान (Landmark)', 'Nearby Landmark')}</label>
              <input className="bhu-input" value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder={pickText(lang, 'जैसे: मुख्य सड़क/मंडी के पास', 'e.g. Near primary school / highway')} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="bhu-label">{pickText(lang, 'अक्षांश Latitude (वैकल्पिक)', 'Map Pin Latitude (optional)')}</label>
                <input className="bhu-input" type="number" step="0.0001" value={lat} onChange={(e) => setLat(e.target.value)} placeholder="26.8467" />
              </div>
              <div>
                <label className="bhu-label">{pickText(lang, 'देशांतर Longitude (वैकल्पिक)', 'Map Pin Longitude (optional)')}</label>
                <input className="bhu-input" type="number" step="0.0001" value={lng} onChange={(e) => setLng(e.target.value)} placeholder="80.9462" />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-bhu-950">{pickText(lang, 'ज़मीन का प्रकार और क्षेत्रफल', 'Land Type & Local Area')}</h2>
            <div>
              <label className="bhu-label">{pickText(lang, 'ज़मीन का प्रकार', 'Land Type')}</label>
              <select className="bhu-input" value={landType} onChange={(e) => setLandType(e.target.value)}>
                {Object.entries(LAND_TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{pickText(lang, v.hi, v.en, v.hinglish)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="bhu-label">{pickText(lang, 'विज्ञापन शीर्षक (हिन्दी में)', 'Listing Title (Hindi or English)')} *</label>
              <input className="bhu-input" value={titleHi} onChange={(e) => setTitleHi(e.target.value)} placeholder={pickText(lang, 'जैसे: मुख्य मार्ग के पास उपजाऊ 2 बीघा खेत', 'e.g. Fertile farm plot near link road')} />
            </div>
            <div>
              <label className="bhu-label">{pickText(lang, 'English Title (वैकल्पिक)', 'English Title (optional)')}</label>
              <input className="bhu-input" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} placeholder="Fertile farmland near main road" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="bhu-label">{pickText(lang, 'क्षेत्रफल', 'Area Value')} *</label>
                <input className="bhu-input" type="number" step="0.01" min="0.01" value={areaValue} onChange={(e) => setAreaValue(e.target.value)} />
              </div>
              <div>
                <label className="bhu-label">{pickText(lang, 'स्थानीय इकाई', 'Local Unit')}</label>
                <select className="bhu-input" value={areaUnit} onChange={(e) => setAreaUnit(e.target.value)}>
                  {Object.entries(UNIT_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{lang === 'hi' ? `${v.hi} (${v.en})` : v.en}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="bhu-label">{pickText(lang, 'कस्टम वर्ग फुट/इकाई', 'Custom sq ft/unit')}</label>
                <input className="bhu-input" type="number" placeholder="Optional" value={customSqft} onChange={(e) => setCustomSqft(e.target.value)} />
              </div>
            </div>
            {conversionPreview && (
              <div className="rounded-xl bg-bhu-50 border border-bhu-200 p-3 text-xs text-bhu-900">
                <strong>~{Number(conversionPreview.sqftApprox).toLocaleString('en-IN')} sq ft</strong> ({pickText(lang, conversionPreview.presetUsed?.noteHi || '', conversionPreview.presetUsed?.noteEn || '')})
              </div>
            )}
            <div>
              <label className="bhu-label">{pickText(lang, 'विवरण (सड़क, सिंचाई, आस-पास की जानकारी)', 'Description')}</label>
              <textarea rows={3} className="bhu-input" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-bhu-950">{pickText(lang, 'कीमत, सुविधाएँ और निजी खसरा विवरण', 'Price, Features & Private Khasra')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="bhu-label">{pickText(lang, 'कुल मांगी गई कीमत (₹ रुपये में)', 'Total Asking Price (INR)')} *</label>
                <input className="bhu-input text-base font-bold" type="number" min="10000" value={priceInr} onChange={(e) => setPriceInr(e.target.value)} placeholder="2500000" />
              </div>
              <div>
                <label className="bhu-label">{pickText(lang, 'सड़क की चौड़ाई (फुट में)', 'Road Width (ft)')}</label>
                <input className="bhu-input" type="number" value={roadWidthFt} onChange={(e) => setRoadWidthFt(e.target.value)} placeholder="20" />
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-semibold">
              {[
                { label: pickText(lang, 'मोल-भाव संभव', 'Negotiable'), checked: isNegotiable, set: setIsNegotiable },
                { label: pickText(lang, 'चारदीवारी', 'Boundary Wall'), checked: hasBoundaryWall, set: setHasBoundaryWall },
                { label: pickText(lang, 'पानी की सुविधा', 'Water'), checked: hasWater, set: setHasWater },
                { label: pickText(lang, 'बिजली उपलब्ध', 'Electricity'), checked: hasElectricity, set: setHasElectricity },
              ].map((c) => (
                <label key={c.label} className="flex items-center gap-2 rounded-xl border border-slate-200 p-3 cursor-pointer">
                  <input type="checkbox" checked={c.checked} onChange={(e) => c.set(e.target.checked)} className="h-4 w-4 accent-bhu-700" />
                  <span>{c.label}</span>
                </label>
              ))}
            </div>
            <div>
              <label className="bhu-label">{pickText(lang, 'दिशा (Facing)', 'Facing Direction')}</label>
              <select className="bhu-input" value={facing} onChange={(e) => setFacing(e.target.value)}>
                {['East', 'West', 'North', 'South', 'North-East', 'Corner'].map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="text-xs font-bold text-slate-800">
                🔒 {pickText(lang, 'वैकल्पिक खसरा/गाटा एवं खाता (सार्वजनिक रूप से छिपा रहता है)', 'Optional Khasra / Khata (kept private for moderation)')}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input className="bhu-input" value={khasraNumber} onChange={(e) => setKhasraNumber(e.target.value)} placeholder={pickText(lang, 'खसरा / गाटा संख्या', 'Khasra / Gata No.')} />
                <input className="bhu-input" value={khataNumber} onChange={(e) => setKhataNumber(e.target.value)} placeholder={pickText(lang, 'खाता / जमाबंदी संख्या', 'Khata / Jamabandi No.')} />
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-bhu-950">{pickText(lang, 'फ़ोटो, वीडियो और वैकल्पिक दस्तावेज़', 'Photos, Video & Optional Documents')}</h2>
            <div className="rounded-2xl border-2 border-dashed border-bhu-300 bg-bhu-50/50 p-5">
              <label className="bhu-label flex items-center gap-2"><Upload className="h-4 w-4 text-bhu-700" /> {pickText(lang, 'ज़मीन की फ़ोटो अपलोड करें (वैकल्पिक)', 'Upload Site Photo (optional, max 8MB)')}</label>
              <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} className="text-xs" />
            </div>
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5">
              <label className="bhu-label text-amber-950">{pickText(lang, 'खतौनी / जमाबंदी की कॉपी (निजी समीक्षा हेतु — सार्वजनिक नहीं होगी)', 'Optional Ownership Document (Private — Admin Review Only)')}</label>
              <input type="file" accept=".pdf,image/*" onChange={(e) => setDocFile(e.target.files?.[0] || null)} className="text-xs" />
            </div>
            <div>
              <label className="bhu-label">{pickText(lang, 'वीडियो लिंक (YouTube / Google Drive, वैकल्पिक)', 'Video Link (optional)')}</label>
              <input className="bhu-input" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://..." />
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-bhu-950">{pickText(lang, 'अंतिम समीक्षा और घोषणा', 'Review & Ownership Declaration')}</h2>
            <div className="rounded-xl bg-bhu-50 border border-bhu-200 p-4 text-sm space-y-1">
              <div><strong>{pickText(lang, 'शीर्षक:', 'Title:')}</strong> {titleHi || titleEn}</div>
              <div><strong>{pickText(lang, 'प्रकार:', 'Type:')}</strong> {landType} ({sellerType})</div>
              <div><strong>{pickText(lang, 'क्षेत्रफल:', 'Area:')}</strong> {areaValue} {areaUnit} (~{conversionPreview ? Math.round(conversionPreview.sqftApprox).toLocaleString('en-IN') : '-'} sq ft)</div>
              <div><strong>{pickText(lang, 'कीमत:', 'Price:')}</strong> ₹{Number(priceInr || 0).toLocaleString('en-IN')}</div>
            </div>
            <label className="flex items-start gap-3 rounded-xl border-2 border-amber-300 bg-amber-50 p-4 cursor-pointer text-xs text-amber-950">
              <input type="checkbox" checked={ownershipDeclared} onChange={(e) => setOwnershipDeclared(e.target.checked)} className="mt-0.5 h-5 w-5 accent-bhu-700" />
              <span>
                <strong>{pickText(lang, 'स्वामित्व घोषणा:', 'Ownership Declaration:')}</strong>{' '}
                {pickText(
                  lang,
                  'मैं घोषणा करता/करती हूँ कि दी गई जानकारी मेरी जानकारी के अनुसार सही है और मैं इस भूमि को बेचने/प्रस्तुत करने हेतु अधिकृत हूँ। मुझे पता है कि BhuJagat समीक्षा के बाद ही इसे प्रकाशित करेगा।',
                  'I declare that the information provided is accurate to the best of my knowledge and I am authorized to list this property. I understand it enters moderation before going live and is not automatically marked legally verified.'
                )}
              </span>
            </label>
            <div className="flex items-start gap-2 text-xs text-slate-600">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              <span>{pickText(lang, 'गलत या भ्रामक विज्ञापन पाए जाने पर खाता निलंबित किया जा सकता है।', 'Misleading listings are subject to removal and audit logging.')}</span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-slate-200 pt-4">
          <button type="button" onClick={() => setStep(Math.max(1, step - 1))} disabled={step === 1} className="bhu-btn-secondary !min-h-[44px] text-xs disabled:opacity-40">
            <ArrowLeft className="h-4 w-4" /> {pickText(lang, 'पीछे', 'Back')}
          </button>
          {step < 6 ? (
            <button
              type="button"
              onClick={() => {
                if (step === 1 && !user) { setAuthModalOpen(true); return; }
                if (step === 2 && (!loc.stateId || !loc.districtId || !loc.tehsilId || !loc.villageId)) {
                  setError(pickText(lang, 'कृपया राज्य, ज़िला, तहसील/अंचल और गाँव चुनें।', 'Please select state, district, tehsil/anchal and village.'));
                  return;
                }
                if (step === 3 && (titleHi.trim().length < 5 && titleEn.trim().length < 5)) {
                  setError(pickText(lang, 'कृपया कम से कम 5 अक्षरों का शीर्षक लिखें।', 'Please enter a title (min 5 characters).'));
                  return;
                }
                if (step === 4 && (!priceInr || Number(priceInr) <= 0)) {
                  setError(pickText(lang, 'कृपया वैध कीमत भरें।', 'Please enter a valid asking price.'));
                  return;
                }
                setError('');
                setStep(step + 1);
              }}
              className="bhu-btn-primary !min-h-[44px] text-xs"
            >
              {pickText(lang, 'आगे बढ़ें', 'Next')} <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button type="button" disabled={submitting} onClick={handleSubmit} className="bhu-btn-primary !min-h-[44px] text-xs">
              {submitting ? '...' : pickText(lang, 'समीक्षा के लिए सबमिट करें', 'Submit for Review')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
