import React, { useState } from 'react';
import { ShieldAlert, HelpCircle, PhoneCall, FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import { pickText } from '../i18n/translations';

export const FaqPage: React.FC = () => {
  const { lang } = useApp();
  const faqs = [
    {
      qHi: 'क्या BhuJagat सरकारी वेबसाइट है?',
      qEn: 'Is BhuJagat a government website?',
      aHi: 'नहीं। BhuJagat एक निजी ज़मीन बाज़ार और सूचना सहायता मंच है। आधिकारिक खतौनी/जमाबंदी केवल upbhulekh.gov.in या biharbhumi.bihar.gov.in पर ही मिलती है।',
      aEn: 'No. BhuJagat is an independent marketplace and guidance platform. Certified land records are issued only by official state portals (UP Bhulekh, Bihar Bhumi).',
    },
    {
      qHi: 'क्या मेरे ज़िले का बीघा और कट्ठा पूरे राज्य में एक जैसा होता है?',
      qEn: 'Is one Bigha or Kattha equal everywhere in UP & Bihar?',
      aHi: 'नहीं! बीघा और कट्ठा तहसील/अंचल और स्थानीय लग्गी के अनुसार बदलता रहता है। हमारे कन्वर्टर में स्पष्ट चेतावनी व कस्टम वर्ग फुट भरने का विकल्प दिया गया है।',
      aEn: 'No! Bigha and Kattha differ across tehsils/anchals and local laggi lengths. Always confirm exact area with your local Amin/Lekhpal.',
    },
    {
      qHi: 'क्या इस वेबसाइट पर "कानूनी रूप से सत्यापित" दिखने का मतलब रजिस्ट्री पक्की है?',
      qEn: 'Does any listing badge guarantee legal ownership?',
      aHi: 'बिल्कुल नहीं। जब तक योग्य अधिवक्ता/अधिकारी द्वारा स्वतंत्र जाँच पूर्ण न हो जाए, तब तक कोई विज्ञापन कानूनी रूप से सत्यापित नहीं माना जाता। भुगतान से पहले स्वयं जाँच अवश्य करें।',
      aEn: 'Never. Listings default to Self-Declared or Documents Uploaded (Review Pending). Independent legal diligence at the Sub-Registrar office is always required.',
    },
    {
      qHi: 'क्या AI Future Vision द्वारा दिखाया गया घर का नक्शा सरकारी अनुमति है?',
      qEn: 'Are AI Future Vision layouts approved building plans?',
      aHi: 'नहीं, यह केवल वैचारिक परिकल्पना (concept) है — निर्माण हेतु नगर निकाय/प्राधिकरण/पंचायत की अनुमति लेना अनिवार्य है।',
      aEn: 'No. They are conceptual visualizations only, not architectural drawings or municipal approvals.',
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-6">
      <h1 className="text-3xl font-extrabold text-bhu-950 flex items-center gap-2">
        <HelpCircle className="h-7 w-7 text-bhu-700" />
        {pickText(lang, 'अक्सर पूछे जाने वाले प्रश्न (FAQ)', 'Frequently Asked Questions')}
      </h1>
      <div className="space-y-3">
        {faqs.map((f) => (
          <div key={f.qEn} className="bhu-card p-5 space-y-2">
            <h2 className="text-base font-extrabold text-bhu-950">{pickText(lang, f.qHi, f.qEn)}</h2>
            <p className="text-sm text-slate-700 leading-relaxed">{pickText(lang, f.aHi, f.aEn)}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SupportPage: React.FC = () => {
  const { lang } = useApp();
  const [phone, setPhone] = useState('');
  const [reason, setReason] = useState('Fraud / Suspicious Activity');
  const [details, setDetails] = useState('');
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/fraud-reports', { method: 'POST', body: JSON.stringify({ reporterPhone: phone, reason, details }) });
    setDone(true);
    setDetails('');
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 space-y-6">
      <h1 className="text-3xl font-extrabold text-bhu-950 flex items-center gap-2">
        <PhoneCall className="h-7 w-7 text-bhu-700" />
        {pickText(lang, 'सहायता केंद्र और धोखाधड़ी रिपोर्ट', 'Support & Fraud Reporting')}
      </h1>
      <div className="bhu-card p-6 space-y-4">
        {done && <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-900">{pickText(lang, 'आपका संदेश सुरक्षा टीम को मिल गया।', 'Report submitted to our safety team.')}</div>}
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="bhu-label">{pickText(lang, 'आपका मोबाइल नंबर (वैकल्पिक)', 'Your Mobile Number (optional)')}</label>
            <input className="bhu-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9876543210" />
          </div>
          <div>
            <label className="bhu-label">{pickText(lang, 'विषय', 'Issue Type')}</label>
            <select className="bhu-input" value={reason} onChange={(e) => setReason(e.target.value)}>
              <option>Fraud / Suspicious Activity</option>
              <option>Fake Document / Ownership Dispute</option>
              <option>Help using UP Bhulekh / Bihar Bhumi</option>
              <option>Technical Support</option>
            </select>
          </div>
          <div>
            <label className="bhu-label">{pickText(lang, 'विवरण लिखें', 'Details')}</label>
            <textarea required minLength={10} rows={4} className="bhu-input" value={details} onChange={(e) => setDetails(e.target.value)} />
          </div>
          <button type="submit" className="bhu-btn-primary">{pickText(lang, 'शिकायत / सहायता अनुरोध भेजें', 'Submit Request')}</button>
        </form>
      </div>
    </div>
  );
};

export const PolicyPage: React.FC<{ kind: 'privacy' | 'terms' | 'disclaimer' }> = ({ kind }) => {
  const { lang } = useApp();
  const content = {
    privacy: {
      titleHi: 'गोपनीयता नीति (Privacy Policy)',
      titleEn: 'Privacy Policy',
      body: [
        'We collect only necessary phone/account data to enable OTP sign-in, enquiries and site-visit coordination.',
        'Optional ownership documents uploaded by sellers are kept strictly private for moderation review and are never exposed publicly without explicit consent.',
        'We do not store raw Aadhaar numbers on BhuJagat servers. Optional KYC integrates solely through compliant third-party providers.',
      ],
    },
    terms: {
      titleHi: 'नियम एवं शर्तें (Terms of Use)',
      titleEn: 'Terms of Use',
      body: [
        'Sellers must honestly declare ownership or authorization before submitting any property listing.',
        'Listings undergo moderation and may be paused or removed if misleading information or fraud reports arise.',
        'BhuJagat provides information discovery and guided portal links; transactions take place independently under Indian property and registration laws.',
      ],
    },
    disclaimer: {
      titleHi: 'कानूनी अस्वीकरण एवं सरकारी रिकॉर्ड सूचना',
      titleEn: 'Legal & Government Records Disclaimer',
      body: [
        'BhuJagat (भूजगत) is NOT affiliated with the Government of Uttar Pradesh, Government of Bihar, UP Bhulekh, Bihar Bhumi, or any revenue authority.',
        'Sample/demo listings, sample auctions, and educational land-record previews are explicitly labeled and do NOT represent live offers or official records.',
        'BhuJagat-generated PDF summaries are NOT government-certified copies. Regional unit conversions (bigha/kattha/dhur/biswa) are configurable approximations only.',
        'AI Land DNA marks unavailable satellite/GIS/hazard data honestly as "Unavailable" and never guesses risk scores. AI Future Vision images are conceptual only.',
      ],
    },
  }[kind];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-5">
      <h1 className="text-3xl font-extrabold text-bhu-950 flex items-center gap-2">
        {kind === 'disclaimer' ? <ShieldAlert className="h-7 w-7 text-amber-700" /> : <FileText className="h-7 w-7 text-bhu-700" />}
        {pickText(lang, content.titleHi, content.titleEn)}
      </h1>
      <div className="bhu-card p-6 space-y-3 text-sm leading-relaxed text-slate-700">
        {content.body.map((p) => <p key={p}>{p}</p>)}
      </div>
    </div>
  );
};
