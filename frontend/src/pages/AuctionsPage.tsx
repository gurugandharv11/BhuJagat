import React, { useEffect, useState } from 'react';
import { Gavel, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import { formatINR, pickText } from '../i18n/translations';

export const AuctionsPage: React.FC = () => {
  const { lang, user, setAuthModalOpen } = useApp();
  const [auctions, setAuctions] = useState<any[]>([]);
  const [razorpayEnabled, setRazorpayEnabled] = useState(false);
  const [rulesAccepted, setRulesAccepted] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const load = () => {
    apiRequest('/auctions').then((r) => {
      setAuctions(r.auctions);
      setRazorpayEnabled(r.razorpayEnabled);
    }).catch(() => {});
  };

  useEffect(() => {
    document.title = 'Live Auctions (Demo Workflow) — BhuJagat';
    load();
  }, []);

  const placeBid = async (auc: any) => {
    setError(''); setFeedback('');
    if (!user) { setAuthModalOpen(true); return; }
    const nextBid = Number(auc.current_bid_inr) + Number(auc.min_increment_inr);
    try {
      await apiRequest(`/auctions/${auc.id}/bid`, {
        method: 'POST',
        body: JSON.stringify({ amountInr: nextBid, rulesAccepted }),
      });
      setFeedback(pickText(lang, `डेमो बोली ₹${nextBid.toLocaleString('en-IN')} दर्ज की गई (कोई वास्तविक भुगतान नहीं)।`, `Demo bid of ₹${nextBid.toLocaleString('en-IN')} recorded (no real funds charged).`));
      load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-900">
          <ShieldAlert className="h-3.5 w-3.5" />
          {pickText(lang, 'डेमो नीलामी प्रक्रिया — कोई वास्तविक पैसा नहीं काटा जाता', 'DEMO WORKFLOW ONLY — No live payments charged')}
        </span>
        <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-bhu-950 flex items-center gap-2">
          <Gavel className="h-7 w-7 text-bhu-700" />
          {pickText(lang, 'लाइव ज़मीन नीलामी (कानूनी प्रक्रिया डेमो)', 'Live Land Auctions (Demo)')}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Razorpay Payment Gateway: <strong>{razorpayEnabled ? 'Configured' : 'Not connected (Sandbox/Demo mode)'}</strong>
        </p>
      </div>

      <label className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs font-medium text-amber-950 cursor-pointer">
        <input type="checkbox" checked={rulesAccepted} onChange={(e) => setRulesAccepted(e.target.checked)} className="mt-0.5 h-4 w-4 accent-bhu-700" />
        <span>
          {pickText(
            lang,
            'मैंने पढ़ा और समझा है कि यह केवल एक डेमो नीलामी प्रक्रिया है। वास्तविक ज़मीन नीलामी में वैधानिक नोटिस, टाइटल जाँच, KYC व एस्क्रो EMD नियम लागू होते हैं।',
            'I understand this is a DEMO auction workflow. Real land auctions require legal title diligence, statutory public notice, verified KYC, and compliant EMD escrow handling.'
          )}
        </span>
      </label>

      {feedback && <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-900">{feedback}</div>}
      {error && <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-bold text-rose-800">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {auctions.map((a) => (
          <div key={a.id} className="bhu-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${a.status === 'LIVE' ? 'bg-rose-600 text-white' : 'bg-amber-100 text-amber-900'}`}>
                {a.status === 'LIVE' ? '● LIVE (DEMO)' : a.status}
              </span>
              <span className="text-xs font-semibold text-slate-500">{a.district_name_en} ({a.state_id.toUpperCase()})</span>
            </div>
            <h2 className="text-lg font-extrabold text-bhu-950">{pickText(lang, a.title_hi, a.title_en)}</h2>
            <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-bhu-50 p-3 text-xs">
              <div><div className="text-slate-500">{pickText(lang, 'आधार मूल्य', 'Base Price')}</div><div className="font-bold text-slate-900">{formatINR(Number(a.base_price_inr), lang)}</div></div>
              <div><div className="text-slate-500">{pickText(lang, 'वर्तमान बोली', 'Current Bid')}</div><div className="text-base font-extrabold text-bhu-800">{formatINR(Number(a.current_bid_inr), lang)}</div></div>
              <div><div className="text-slate-500">{pickText(lang, 'न्यूनतम बढ़त', 'Min Increment')}</div><div className="font-bold">{formatINR(Number(a.min_increment_inr), lang)}</div></div>
              <div><div className="text-slate-500">{pickText(lang, 'EMD राशि (नीति)', 'EMD Policy')}</div><div className="font-bold">{formatINR(Number(a.emd_amount_inr), lang)}</div></div>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">{a.legal_workflow_note}</p>
            {a.status === 'LIVE' ? (
              <button type="button" onClick={() => placeBid(a)} className="bhu-btn-primary w-full text-xs">
                {pickText(lang, `डेमो बोली लगाएँ (+₹${Number(a.min_increment_inr).toLocaleString('en-IN')})`, `Place Demo Bid (+₹${Number(a.min_increment_inr).toLocaleString('en-IN')})`)}
              </button>
            ) : (
              <button type="button" disabled className="bhu-btn-soft w-full opacity-60 text-xs">{pickText(lang, 'जल्द शुरू होगी', 'Upcoming Demo Auction')}</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
