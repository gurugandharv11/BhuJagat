import React, { useEffect, useState } from 'react';
import { Repeat, Plus, MessageSquare } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import { formatINR, LAND_TYPE_LABELS, pickText, UNIT_LABELS } from '../i18n/translations';

export const RequirementsPage: React.FC = () => {
  const { lang, user, setAuthModalOpen } = useApp();
  const [items, setItems] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [respondId, setRespondId] = useState<string | null>(null);
  const [responseMsg, setResponseMsg] = useState('');
  const [feedback, setFeedback] = useState('');

  const [form, setForm] = useState({
    title: '', stateId: 'up', districtId: 'up-lucknow', preferredAreaNote: '',
    landType: 'RESIDENTIAL', budgetMaxInr: '2500000', minAreaValue: '2', areaUnit: 'biswa', purpose: '',
  });

  const load = () => {
    apiRequest<{ requirements: any[] }>('/requirements').then((r) => setItems(r.requirements)).catch(() => {});
  };

  useEffect(() => {
    document.title = 'Reverse Marketplace — BhuJagat';
    load();
  }, []);

  useEffect(() => {
    apiRequest(`/geo/districts?stateId=${form.stateId}`).then((r) => {
      setDistricts(r.districts);
      if (r.districts.length > 0 && !r.districts.some((d: any) => d.id === form.districtId)) {
        setForm((prev) => ({ ...prev, districtId: r.districts[0].id }));
      }
    }).catch(() => {});
  }, [form.stateId]);

  const submitReq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { setAuthModalOpen(true); return; }
    await apiRequest('/requirements', {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        budgetMaxInr: Number(form.budgetMaxInr),
        minAreaValue: Number(form.minAreaValue),
      }),
    });
    setShowForm(false);
    setFeedback(pickText(lang, 'आपकी ज़मीन मांग पोस्ट हो गई!', 'Requirement posted successfully!'));
    load();
  };

  const submitResponse = async (reqId: string) => {
    if (!user) { setAuthModalOpen(true); return; }
    await apiRequest(`/requirements/${reqId}/respond`, {
      method: 'POST',
      body: JSON.stringify({ message: responseMsg }),
    });
    setRespondId(null);
    setResponseMsg('');
    setFeedback(pickText(lang, 'आपका प्रस्ताव खरीदार को भेजा गया!', 'Response sent to buyer!'));
    load();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-bhu-950 flex items-center gap-2">
            <Repeat className="h-7 w-7 text-bhu-700" />
            {pickText(lang, 'रिवर्स बाज़ार (खरीदार मांग)', 'Reverse Marketplace (Buyer Requirements)')}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {pickText(lang, 'खरीदार अपनी आवश्यकता पोस्ट करते हैं और उपयुक्त विक्रेता सीधे जवाब देते हैं।', 'Buyers post land requirements; matching sellers respond directly.')}
          </p>
        </div>
        <button type="button" onClick={() => (user ? setShowForm(!showForm) : setAuthModalOpen(true))} className="bhu-btn-primary text-xs">
          <Plus className="h-4 w-4" /> {pickText(lang, 'मांग पोस्ट करें', 'Post Requirement')}
        </button>
      </div>

      {feedback && <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-900">{feedback}</div>}

      {showForm && (
        <form onSubmit={submitReq} className="bhu-card p-5 space-y-3">
          <h2 className="font-extrabold text-bhu-950">{pickText(lang, 'अपनी ज़मीन की आवश्यकता लिखें', 'Post Your Land Requirement')}</h2>
          <input required minLength={8} className="bhu-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={pickText(lang, 'जैसे: पटना बिहटा में 3 कट्ठा आवासीय प्लॉट चाहिए', 'e.g. Looking for 3 kattha plot near Bihta')} />
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select className="bhu-input" value={form.stateId} onChange={(e) => setForm({ ...form, stateId: e.target.value })}>
              <option value="up">Uttar Pradesh</option>
              <option value="br">Bihar</option>
            </select>
            <select className="bhu-input" value={form.districtId} onChange={(e) => setForm({ ...form, districtId: e.target.value })}>
              {districts.map((d) => <option key={d.id} value={d.id}>{lang === 'hi' ? d.nameHi : d.nameEn}</option>)}
            </select>
            <select className="bhu-input" value={form.landType} onChange={(e) => setForm({ ...form, landType: e.target.value })}>
              {Object.entries(LAND_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{pickText(lang, v.hi, v.en)}</option>)}
            </select>
            <input type="number" className="bhu-input" value={form.budgetMaxInr} onChange={(e) => setForm({ ...form, budgetMaxInr: e.target.value })} placeholder="Max Budget ₹" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <input type="number" step="0.5" className="bhu-input" value={form.minAreaValue} onChange={(e) => setForm({ ...form, minAreaValue: e.target.value })} placeholder="Min Area" />
            <select className="bhu-input" value={form.areaUnit} onChange={(e) => setForm({ ...form, areaUnit: e.target.value })}>
              {Object.entries(UNIT_LABELS).map(([k, v]) => <option key={k} value={k}>{lang === 'hi' ? v.hi : v.en}</option>)}
            </select>
            <input className="bhu-input col-span-2 sm:col-span-1" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} placeholder={pickText(lang, 'उद्देश्य (घर/खेती/दुकान)', 'Purpose')} />
          </div>
          <button type="submit" className="bhu-btn-primary text-xs">{pickText(lang, 'मांग प्रकाशित करें', 'Publish Requirement')}</button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((r) => (
          <div key={r.id} className="bhu-card p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <span className="rounded-full bg-bhu-100 px-2.5 py-0.5 text-[11px] font-bold text-bhu-900">
                {lang === 'hi' ? r.district_name_hi : r.district_name_en} ({r.state_id.toUpperCase()})
              </span>
              <span className="text-xs font-bold text-bhu-700">{r.responses_count} {pickText(lang, 'प्रस्ताव', 'responses')}</span>
            </div>
            <h3 className="text-base font-extrabold text-bhu-950">{r.title}</h3>
            <div className="flex flex-wrap gap-3 text-xs text-slate-600">
              <span><strong>{pickText(lang, 'अधिकतम बजट:', 'Max Budget:')}</strong> {formatINR(Number(r.budget_max_inr), lang)}</span>
              <span><strong>{pickText(lang, 'क्षेत्रफल:', 'Area:')}</strong> {r.min_area_value}+ {r.area_unit}</span>
              <span><strong>{pickText(lang, 'प्रकार:', 'Type:')}</strong> {r.land_type}</span>
            </div>
            {respondId === r.id ? (
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <textarea rows={2} className="bhu-input" value={responseMsg} onChange={(e) => setResponseMsg(e.target.value)} placeholder={pickText(lang, 'अपने प्लॉट का संक्षिप्त विवरण लिखें...', 'Share matching plot details...')} />
                <div className="flex gap-2">
                  <button type="button" onClick={() => submitResponse(r.id)} className="bhu-btn-primary !min-h-[38px] text-xs">{pickText(lang, 'भेजें', 'Send')}</button>
                  <button type="button" onClick={() => setRespondId(null)} className="bhu-btn-soft !min-h-[38px] text-xs">Cancel</button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => (user ? setRespondId(r.id) : setAuthModalOpen(true))} className="bhu-btn-soft !min-h-[40px] text-xs">
                <MessageSquare className="h-3.5 w-3.5" /> {pickText(lang, 'विक्रेता के रूप में जवाब दें', 'Respond as Seller')}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
