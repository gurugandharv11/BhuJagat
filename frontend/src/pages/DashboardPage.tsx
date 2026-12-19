import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Bell, Heart, Calendar, MessageSquare, Bookmark, FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import { formatINR, pickText } from '../i18n/translations';

export const DashboardPage: React.FC = () => {
  const { lang, user, setAuthModalOpen } = useApp();
  const [tab, setTab] = useState<'listings' | 'enquiries' | 'visits' | 'favourites' | 'searches' | 'notifications'>('listings');
  const [myListings, setMyListings] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [visits, setVisits] = useState<any[]>([]);
  const [favs, setFavs] = useState<any[]>([]);
  const [searches, setSearches] = useState<any[]>([]);
  const [notifs, setNotifs] = useState<any[]>([]);

  useEffect(() => {
    document.title = 'Dashboard — BhuJagat';
    if (!user) return;
    apiRequest('/properties?mine=true').then((r) => setMyListings(r.properties)).catch(() => {});
    apiRequest('/enquiries').then((r) => setEnquiries(r.enquiries)).catch(() => {});
    apiRequest('/site-visits').then((r) => setVisits(r.siteVisits)).catch(() => {});
    apiRequest('/favourites').then((r) => setFavs(r.favourites)).catch(() => {});
    apiRequest('/saved-searches').then((r) => setSearches(r.savedSearches)).catch(() => {});
    apiRequest('/notifications').then((r) => setNotifs(r.notifications)).catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="bhu-card p-8 space-y-4">
          <User className="mx-auto h-12 w-12 text-bhu-700" />
          <h1 className="text-xl font-extrabold text-bhu-950">{pickText(lang, 'अपने खाते में लॉग-इन करें', 'Sign in to Your Dashboard')}</h1>
          <p className="text-xs text-slate-600">{pickText(lang, 'अपने विज्ञापन, पूछताछ, साइट विज़िट और पसंदीदा ज़मीन देखने के लिए OTP से प्रवेश करें।', 'View your listings, enquiries, saved searches, site visits and notifications.')}</p>
          <button type="button" onClick={() => setAuthModalOpen(true)} className="bhu-btn-primary w-full">{pickText(lang, 'OTP से लॉग-इन करें', 'Login with OTP')}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <div className="bhu-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-bhu-950">{user.name}</h1>
          <p className="text-xs text-slate-600">
            +91-{user.phone} • Role: <strong>{user.role}</strong> • Phone Verified: {user.isPhoneVerified ? 'Yes' : 'No'} • KYC: <strong>{user.kycStatus}</strong>
          </p>
        </div>
        <Link to="/sell" className="bhu-btn-primary text-xs">{pickText(lang, '+ नया विज्ञापन डालें', '+ Post New Land')}</Link>
      </div>

      <div className="flex overflow-x-auto gap-2 pb-1">
        {[
          { id: 'listings', label: pickText(lang, `मेरे विज्ञापन (${myListings.length})`, `My Listings (${myListings.length})`), Icon: FileText },
          { id: 'enquiries', label: pickText(lang, `पूछताछ (${enquiries.length})`, `Enquiries (${enquiries.length})`), Icon: MessageSquare },
          { id: 'visits', label: pickText(lang, `विज़िट (${visits.length})`, `Visits (${visits.length})`), Icon: Calendar },
          { id: 'favourites', label: pickText(lang, `पसंदीदा (${favs.length})`, `Saved (${favs.length})`), Icon: Heart },
          { id: 'searches', label: pickText(lang, `खोज अलर्ट (${searches.length})`, `Saved Searches (${searches.length})`), Icon: Bookmark },
          { id: 'notifications', label: pickText(lang, `सूचनाएँ (${notifs.length})`, `Notifications (${notifs.length})`), Icon: Bell },
        ].map(({ id, label, Icon }) => (
          <button key={id} type="button" onClick={() => setTab(id as any)} className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold border ${tab === id ? 'bg-bhu-700 text-white border-bhu-700' : 'bg-white text-slate-700 border-slate-200'}`}>
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      <div className="bhu-card p-5">
        {tab === 'listings' && (
          myListings.length === 0 ? <p className="text-sm text-slate-500">{pickText(lang, 'अभी कोई विज्ञापन नहीं है।', 'No listings posted yet.')}</p> : (
            <div className="space-y-3">
              {myListings.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 text-xs">
                  <div>
                    <Link to={`/property/${p.id}`} className="font-extrabold text-sm text-bhu-900 hover:underline">{pickText(lang, p.titleHi, p.titleEn)}</Link>
                    <div className="text-slate-600">{p.code} • {formatINR(p.priceInr, lang)} • {p.areaValue} {p.areaUnit}</div>
                  </div>
                  <div className="flex gap-2">
                    <span className="rounded-full bg-amber-100 px-3 py-1 font-bold text-amber-900">{p.status}</span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 font-bold text-slate-700">{p.verificationLevel}</span>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {tab === 'enquiries' && (
          enquiries.length === 0 ? <p className="text-sm text-slate-500">No enquiries yet.</p> : (
            <div className="space-y-3">
              {enquiries.map((e) => (
                <div key={e.id} className="rounded-xl border border-slate-200 p-4 text-xs space-y-1">
                  <div className="font-bold text-bhu-900">{e.property_code} — {e.buyer_name} → {e.seller_name}</div>
                  <div className="text-slate-700">{e.message}</div>
                </div>
              ))}
            </div>
          )
        )}

        {tab === 'visits' && (
          visits.length === 0 ? <p className="text-sm text-slate-500">No site visits scheduled.</p> : (
            <div className="space-y-3">
              {visits.map((v) => (
                <div key={v.id} className="flex flex-wrap justify-between gap-2 rounded-xl border border-slate-200 p-4 text-xs">
                  <div><strong>{v.property_code}</strong> • {v.preferred_date} ({v.preferred_slot})</div>
                  <span className="rounded-full bg-bhu-100 px-3 py-1 font-bold text-bhu-900">{v.status}</span>
                </div>
              ))}
            </div>
          )
        )}

        {tab === 'favourites' && (
          favs.length === 0 ? <p className="text-sm text-slate-500">No saved favourites yet.</p> : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {favs.map((f) => (
                <Link key={f.id} to={`/property/${f.id}`} className="rounded-xl border border-slate-200 p-4 text-xs hover:border-bhu-400">
                  <div className="font-extrabold text-bhu-950">{pickText(lang, f.title_hi, f.title_en)}</div>
                  <div className="text-bhu-700 font-bold mt-1">{formatINR(Number(f.price_inr), lang)} • {f.area_value} {f.area_unit}</div>
                </Link>
              ))}
            </div>
          )
        )}

        {tab === 'searches' && (
          searches.length === 0 ? <p className="text-sm text-slate-500">No saved searches yet.</p> : (
            <div className="space-y-2">
              {searches.map((s) => (
                <div key={s.id} className="rounded-xl border border-slate-200 p-3 text-xs flex justify-between">
                  <span className="font-bold">{s.label}</span>
                  <span className="text-bhu-700 font-semibold">Alert: ON</span>
                </div>
              ))}
            </div>
          )
        )}

        {tab === 'notifications' && (
          notifs.length === 0 ? <p className="text-sm text-slate-500">No notifications.</p> : (
            <div className="space-y-2.5">
              {notifs.map((n) => (
                <div key={n.id} className="rounded-xl border border-bhu-100 bg-bhu-50/50 p-3.5 text-xs">
                  <div className="font-extrabold text-bhu-950">{pickText(lang, n.title_hi, n.title_en)}</div>
                  <div className="text-slate-700 mt-0.5">{pickText(lang, n.body_hi, n.body_en)}</div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
};
