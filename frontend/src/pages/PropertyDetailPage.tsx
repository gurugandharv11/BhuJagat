import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  MapPin, Heart, Scale, Download, MessageCircle, Calendar, Flag,
  ShieldAlert, FileText, Sparkles, CheckCircle2, Droplets, Zap, Fence,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest, getPdfUrl } from '../services/api';
import type { Property } from '../types';
import { formatINR, LAND_TYPE_LABELS, pickText, UNIT_LABELS, VERIFICATION_LABELS } from '../i18n/translations';
import { PropertyPhoto } from '../components/PropertyPhoto';
import { MapView } from '../components/MapView';

export const PropertyDetailPage: React.FC = () => {
  const { id } = useParams();
  const { lang, user, setAuthModalOpen, compareIds, toggleCompare } = useApp();
  const [property, setProperty] = useState<Property | null>(null);
  const [isFav, setIsFav] = useState(false);
  const [landDna, setLandDna] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const [enquiryMsg, setEnquiryMsg] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [visitSlot, setVisitSlot] = useState<'MORNING' | 'AFTERNOON' | 'EVENING'>('MORNING');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Suspicious Ownership Claim');
  const [reportDetails, setReportDetails] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      apiRequest<{ property: Property; isFavourite: boolean }>(`/properties/${id}`),
      apiRequest<{ landDna: any }>(`/properties/${id}/land-dna`),
    ])
      .then(([p, dna]) => {
        setProperty(p.property);
        setIsFav(p.isFavourite);
        setLandDna(dna.landDna);
        document.title = `${p.property.titleEn} — BhuJagat`;
      })
      .catch(() => setProperty(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-12 text-center font-semibold text-bhu-800">लोड हो रहा है...</div>;
  if (!property) return <div className="mx-auto max-w-3xl px-4 py-16 text-center"><p className="text-lg font-bold">विज्ञापन उपलब्ध नहीं है / Listing not found.</p><Link to="/buy" className="bhu-btn-primary mt-4">वापस जाएँ</Link></div>;

  const vBadge = VERIFICATION_LABELS[property.verificationLevel] || VERIFICATION_LABELS.SELF_DECLARED;
  const lt = LAND_TYPE_LABELS[property.landType];
  const unitLabel = UNIT_LABELS[property.areaUnit];
  const waText = encodeURIComponent(
    `नमस्ते, मैंने BhuJagat पर आपका विज्ञापन देखा: ${property.code} (${property.titleHi}). कृपया अधिक जानकारी दें।`
  );

  const toggleFav = async () => {
    if (!user) { setAuthModalOpen(true); return; }
    const r = await apiRequest<{ favourited: boolean }>('/favourites/toggle', { method: 'POST', body: JSON.stringify({ propertyId: property.id }) });
    setIsFav(r.favourited);
  };

  const sendEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { setAuthModalOpen(true); return; }
    await apiRequest('/enquiries', { method: 'POST', body: JSON.stringify({ propertyId: property.id, message: enquiryMsg }) });
    setEnquiryMsg('');
    setFeedback(pickText(lang, 'आपकी पूछताछ विक्रेता को भेज दी गई!', 'Enquiry sent to seller!'));
  };

  const bookVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { setAuthModalOpen(true); return; }
    await apiRequest('/site-visits', { method: 'POST', body: JSON.stringify({ propertyId: property.id, preferredDate: visitDate, preferredSlot: visitSlot }) });
    setFeedback(pickText(lang, 'ज़मीन देखने (Site Visit) का अनुरोध भेजा गया!', 'Site visit request sent!'));
  };

  const submitFraudReport = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/fraud-reports', { method: 'POST', body: JSON.stringify({ propertyId: property.id, reason: reportReason, details: reportDetails }) });
    setReportOpen(false);
    setReportDetails('');
    setFeedback(pickText(lang, 'शिकायत सुरक्षा टीम को भेजी गई।', 'Fraud complaint submitted for review.'));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-7">
      {property.isSampleData && (
        <div className="mb-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-900">
          ⚠️ {pickText(lang, 'यह एक नमूना (Sample Demo) विज्ञापन है — यह वास्तविक बिक्री प्रस्ताव नहीं है।', 'SAMPLE / DEMO LISTING — Not a live property offer.')}
        </div>
      )}
      {feedback && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900">
          <CheckCircle2 className="h-4 w-4" /> {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left main column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bhu-card overflow-hidden">
            <PropertyPhoto src={property.photos[0]} alt={property.titleEn} className="h-64 sm:h-96 w-full" />
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="rounded-full bg-bhu-100 px-3 py-1 text-xs font-bold text-bhu-900">{property.code}</span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">{pickText(lang, lt.hi, lt.en)}</span>
                <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold ${vBadge.cls}`}>
                  <ShieldAlert className="h-3.5 w-3.5" /> {pickText(lang, vBadge.hi, vBadge.en)}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-bhu-950">
                {pickText(lang, property.titleHi, property.titleEn)}
              </h1>
              <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-slate-600">
                <MapPin className="h-4 w-4 text-bhu-700 shrink-0" />
                {pickText(lang, property.villageNameHi, property.villageNameEn)}, {pickText(lang, property.tehsilNameHi, property.tehsilNameEn)}, {pickText(lang, property.districtNameHi, property.districtNameEn)}, {pickText(lang, property.stateNameHi, property.stateNameEn)}
              </p>

              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl bg-bhu-50 p-4 border border-bhu-100">
                <div>
                  <div className="text-[11px] font-semibold text-slate-500">{pickText(lang, 'मांगी कीमत', 'Asking Price')}</div>
                  <div className="text-xl font-extrabold text-bhu-800">{formatINR(property.priceInr, lang)}</div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-slate-500">{pickText(lang, 'क्षेत्रफल', 'Area')}</div>
                  <div className="text-lg font-extrabold text-bhu-950">{property.areaValue} {unitLabel ? pickText(lang, unitLabel.hi, unitLabel.en) : property.areaUnit}</div>
                  <div className="text-[11px] text-slate-500">~{Math.round(property.areaSqftApprox).toLocaleString('en-IN')} sq ft</div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-slate-500">{pickText(lang, 'लगभग दर', 'Approx Rate')}</div>
                  <div className="text-base font-bold text-slate-900">₹{property.pricePerSqftApprox}/sq ft</div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-slate-500">{pickText(lang, 'सड़क / दिशा', 'Road / Facing')}</div>
                  <div className="text-sm font-bold text-slate-900">{property.roadWidthFt ? `${property.roadWidthFt} ft` : '—'} • {property.facing || '—'}</div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${property.hasWater ? 'bg-blue-50 text-blue-800' : 'bg-slate-100 text-slate-400'}`}>
                  <Droplets className="h-3.5 w-3.5" /> {pickText(lang, 'पानी', 'Water')}
                </span>
                <span className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${property.hasElectricity ? 'bg-amber-50 text-amber-800' : 'bg-slate-100 text-slate-400'}`}>
                  <Zap className="h-3.5 w-3.5" /> {pickText(lang, 'बिजली', 'Electricity')}
                </span>
                <span className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${property.hasBoundaryWall ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-400'}`}>
                  <Fence className="h-3.5 w-3.5" /> {pickText(lang, 'चारदीवारी', 'Boundary Wall')}
                </span>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-slate-700">
                {pickText(lang, property.descriptionHi, property.descriptionEn)}
              </p>

              {/* Action bar */}
              <div className="mt-5 flex flex-wrap gap-2.5 border-t border-slate-100 pt-4">
                <button type="button" onClick={toggleFav} className="bhu-btn-soft text-xs">
                  <Heart className="h-4 w-4 text-rose-600" fill={isFav ? 'currentColor' : 'none'} /> {pickText(lang, isFav ? 'पसंद में है' : 'पसंद करें', isFav ? 'Saved' : 'Save')}
                </button>
                <button type="button" onClick={() => toggleCompare(property.id)} className="bhu-btn-soft text-xs">
                  <Scale className="h-4 w-4" /> {compareIds.includes(property.id) ? '✓ Added' : pickText(lang, 'तुलना करें', 'Compare')}
                </button>
                <a href={getPdfUrl(`/reports/property/${property.id}/pdf`)} target="_blank" rel="noreferrer" className="bhu-btn-soft text-xs">
                  <Download className="h-4 w-4" /> {pickText(lang, 'PDF सारांश डाउनलोड', 'Download Summary PDF')}
                </a>
                <Link to={`/land-records?stateId=${property.stateId}&districtId=${property.districtId}&tehsilId=${property.tehsilId}&villageId=${property.villageId}`} className="bhu-btn-soft text-xs">
                  <FileText className="h-4 w-4" /> {pickText(lang, 'भूलेख जाँचें', 'Check Land Records')}
                </Link>
                <Link to={`/future-vision?area=${Math.round(property.areaSqftApprox)}&facing=${property.facing || 'East'}`} className="bhu-btn-soft text-xs">
                  <Sparkles className="h-4 w-4" /> {pickText(lang, 'AI भविष्य दर्शन', 'AI Future Vision')}
                </Link>
              </div>
            </div>
          </div>

          {/* Nearby facilities */}
          {property.nearbyFacilities.length > 0 && (
            <div className="bhu-card p-5">
              <h2 className="text-lg font-extrabold text-bhu-950 mb-3">{pickText(lang, 'आस-पास की सुविधाएँ (अनुमानित/घोषित)', 'Nearby Facilities (Declared / Sample)')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {property.nearbyFacilities.map((f, idx) => (
                  <div key={idx} className="flex items-center justify-between rounded-xl bg-bhu-50/70 px-3.5 py-2.5 text-xs">
                    <span className="font-bold text-slate-900">{pickText(lang, f.labelHi, f.labelEn)}</span>
                    <span className="text-slate-600">{f.distance}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Approximate Map */}
          <div className="bhu-card p-5">
            <h2 className="text-lg font-extrabold text-bhu-950 mb-2">{pickText(lang, 'मानचित्र स्थान (अनुमानित पिन)', 'Location Map (Approximate Pin)')}</h2>
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5 mb-3">
              {pickText(lang, 'यह केवल गाँव/क्षेत्र का अनुमानित पिन है — कानूनी गाटा सीमा देखने हेतु यूपी भू-नक्शा या बिहार भू-अभिलेख देखें।', 'Approximate location pin only — NOT an official cadastral parcel boundary.')}
            </p>
            <MapView properties={[property]} height="300px" />
          </div>

          {/* AI Land DNA Report */}
          {landDna && (
            <div className="bhu-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h2 className="text-lg font-extrabold text-bhu-950">{pickText(lang, 'AI लैंड DNA रिपोर्ट', 'AI Land DNA Report')}</h2>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-700">
                  {landDna.gisApiConnected ? 'Live GIS Connected' : 'No Guessed Scores / Source-Backed Only'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mb-4">{pickText(lang, landDna.disclaimerHi, landDna.disclaimerEn)}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {landDna.sections.map((s: any) => (
                  <div key={s.key} className={`rounded-xl border p-3.5 text-xs ${s.status === 'UNAVAILABLE' ? 'border-slate-200 bg-slate-50' : 'border-bhu-200 bg-bhu-50/50'}`}>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-bold text-slate-900">{pickText(lang, s.labelHi, s.labelEn)}</span>
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${s.status === 'UNAVAILABLE' ? 'bg-slate-200 text-slate-700' : 'bg-bhu-200 text-bhu-950'}`}>
                        {s.source}
                      </span>
                    </div>
                    <div className="font-semibold text-slate-800">{pickText(lang, s.valueHi, s.valueEn)}</div>
                    <div className="mt-1 text-[11px] text-slate-500">{pickText(lang, s.noteHi, s.noteEn)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right sticky contact & actions sidebar */}
        <div className="space-y-4">
          <div className="bhu-card p-5 space-y-4">
            <div>
              <div className="text-xs font-semibold text-slate-500">{property.sellerType === 'OWNER' ? pickText(lang, 'ज़मीन का मालिक', 'Owner') : pickText(lang, 'एजेंट', 'Agent')}</div>
              <div className="text-lg font-extrabold text-bhu-950">{property.sellerName}</div>
              <div className="text-xs text-slate-600">{property.sellerPhoneMasked || 'Contact via enquiry'}</div>
            </div>

            {property.whatsappNumber && !property.isSampleData && (
              <a href={`https://wa.me/${property.whatsappNumber}?text=${waText}`} target="_blank" rel="noreferrer" className="bhu-btn-primary w-full bg-[#16a34a] hover:bg-[#15803d]">
                <MessageCircle className="h-4 w-4" /> WhatsApp संपर्क
              </a>
            )}
            {property.isSampleData && (
              <div className="rounded-xl bg-slate-100 p-3 text-xs text-slate-700">
                {pickText(lang, 'नमूना विज्ञापन के लिए WhatsApp लिंक निष्क्रिय है। नीचे पूछताछ फ़ॉर्म से परीक्षण करें।', 'WhatsApp disabled on sample listing; test enquiry form below.')}
              </div>
            )}

            <form onSubmit={sendEnquiry} className="space-y-2.5 border-t border-slate-100 pt-4">
              <label className="bhu-label">{pickText(lang, 'विक्रेता को पूछताछ भेजें', 'Send Enquiry')}</label>
              <textarea required rows={3} value={enquiryMsg} onChange={(e) => setEnquiryMsg(e.target.value)} className="bhu-input" placeholder={pickText(lang, 'नमस्ते, क्या यह ज़मीन उपलब्ध है?', 'Hello, I am interested in this land...')} />
              <button type="submit" className="bhu-btn-primary w-full !min-h-[44px] text-xs">{pickText(lang, 'संदेश भेजें', 'Send Enquiry')}</button>
            </form>

            <form onSubmit={bookVisit} className="space-y-2.5 border-t border-slate-100 pt-4">
              <label className="bhu-label flex items-center gap-1.5"><Calendar className="h-4 w-4 text-bhu-700" /> {pickText(lang, 'ज़मीन देखने का समय तय करें', 'Schedule Site Visit')}</label>
              <input type="date" required value={visitDate} onChange={(e) => setVisitDate(e.target.value)} className="bhu-input" />
              <select value={visitSlot} onChange={(e) => setVisitSlot(e.target.value as any)} className="bhu-input">
                <option value="MORNING">{pickText(lang, 'सुबह (9 - 12)', 'Morning (9 - 12)')}</option>
                <option value="AFTERNOON">{pickText(lang, 'दोपहर (12 - 4)', 'Afternoon (12 - 4)')}</option>
                <option value="EVENING">{pickText(lang, 'शाम (4 - 6)', 'Evening (4 - 6)')}</option>
              </select>
              <button type="submit" className="bhu-btn-secondary w-full !min-h-[44px] text-xs">{pickText(lang, 'विज़िट अनुरोध भेजें', 'Request Site Visit')}</button>
            </form>

            <button type="button" onClick={() => setReportOpen(true)} className="flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-rose-700 hover:underline pt-2">
              <Flag className="h-3.5 w-3.5" /> {pickText(lang, 'संदिग्ध विज्ञापन की शिकायत करें', 'Report suspicious listing / fraud')}
            </button>
          </div>
        </div>
      </div>

      {/* Fraud Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <form onSubmit={submitFraudReport} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-3">
            <h3 className="text-lg font-extrabold text-rose-800">{pickText(lang, 'धोखाधड़ी / विवाद की रिपोर्ट', 'Report Fraud / Suspicious Listing')}</h3>
            <select value={reportReason} onChange={(e) => setReportReason(e.target.value)} className="bhu-input">
              <option>Suspicious Ownership Claim</option>
              <option>Wrong Price or Location</option>
              <option>Duplicate / Fake Photos</option>
              <option>Demanding Advance Payment</option>
            </select>
            <textarea required minLength={10} rows={3} className="bhu-input" value={reportDetails} onChange={(e) => setReportDetails(e.target.value)} placeholder={pickText(lang, 'कृपया कारण स्पष्ट लिखें...', 'Describe the issue...')} />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReportOpen(false)} className="bhu-btn-soft !min-h-[40px] text-xs">Cancel</button>
              <button type="submit" className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700">Submit Report</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
