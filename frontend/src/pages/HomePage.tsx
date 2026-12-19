import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, PlusCircle, FileText, ArrowRight, ArrowUpRight, MapPin, Repeat, Sparkles, Gavel, Compass, Layers } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import type { DistrictItem, Property } from '../types';
import { VoiceSearchBar } from '../components/VoiceSearchBar';
import { PropertyCard } from '../components/PropertyCard';
import { TiltCard } from '../components/TiltCard';
import { pickText } from '../i18n/translations';
import { FALLBACK_DISTRICTS } from '../data/geoFallback';

export const HomePage: React.FC = () => {
  const { lang, t } = useApp();
  const [featured, setFeatured] = useState<Property[]>([]);
  const [districts, setDistricts] = useState<DistrictItem[]>(FALLBACK_DISTRICTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = lang === 'hi'
      ? 'BhuJagat (भूजगत) — उत्तर प्रदेश व बिहार ज़मीन बाज़ार'
      : 'BhuJagat — UP & Bihar Land Marketplace';
    Promise.all([
      apiRequest<{ properties: Property[] }>('/properties?featured=true'),
      apiRequest<{ districts: DistrictItem[] }>('/geo/districts?featured=true'),
    ])
      .then(([p, d]) => {
        setFeatured(p.properties.slice(0, 6));
        if (d.districts?.length) setDistricts(d.districts);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [lang]);

  return (
    <div className="overflow-x-clip">
      {/* Bespoke editorial asymmetric hero with 3D floating parcel card */}
      <section className="relative bg-contours text-white overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full blur-3xl opacity-25"
          style={{ background: 'radial-gradient(circle, #d9822b, transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full blur-3xl opacity-20"
          style={{ background: 'radial-gradient(circle, #4ade80, transparent 70%)' }}
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left content column */}
            <div className="lg:col-span-7 animate-rise">
              <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-bold leading-[1.15] tracking-tight text-[#fffdf8]">
                {t.heroTitle}
              </h1>
              <p className="mt-4 max-w-2xl text-sm sm:text-base lg:text-lg text-[#d6e2db] leading-relaxed">
                {t.heroSubtitle}
              </p>

              <div className="mt-7 max-w-2xl">
                <VoiceSearchBar />
                <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#c9d8cf] font-medium">{pickText(lang, 'प्रमुख ज़िले:', 'Quick jump:')}</span>
                  {[
                    { label: lang === 'hi' ? 'लखनऊ' : 'Lucknow', to: '/buy?stateId=up&districtId=up-lucknow' },
                    { label: lang === 'hi' ? 'पटना' : 'Patna', to: '/buy?stateId=br&districtId=br-patna' },
                    { label: lang === 'hi' ? 'वाराणसी' : 'Varanasi', to: '/buy?stateId=up&districtId=up-varanasi' },
                    { label: lang === 'hi' ? 'अयोध्या' : 'Ayodhya', to: '/buy?stateId=up&districtId=up-ayodhya' },
                    { label: lang === 'hi' ? 'मुजफ्फरपुर' : 'Muzaffarpur', to: '/buy?stateId=br&districtId=br-muzaffarpur' },
                    { label: lang === 'hi' ? 'गया' : 'Gaya', to: '/buy?stateId=br&districtId=br-gaya' },
                  ].map((c) => (
                    <Link
                      key={c.to}
                      to={c.to}
                      className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-semibold text-[#f8f5ee] hover:bg-[#c46a26] hover:border-[#c46a26] transition"
                    >
                      {c.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 3D perspective showcase column (laptop/tablet) */}
            <div className="hidden md:flex lg:col-span-5 justify-center perspective-1200">
              <div className="animate-float-3d relative w-full max-w-[390px] rounded-3xl border border-white/15 bg-[#fffdf8]/10 p-5 backdrop-blur-xl shadow-[0_30px_70px_-20px_rgba(0,0,0,0.55)]">
                {/* Isometric 3D Plot Illustration */}
                <div className="rounded-2xl bg-[#f4efe5] p-4 border border-[#dfd8c9] shadow-inner">
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#0c3322] mb-2">
                    <span className="inline-flex items-center gap-1"><Layers className="h-3.5 w-3.5 text-[#b85d1e]" /> UP · Bihar Survey View</span>
                    <span className="rounded-md bg-[#0c3322] px-2 py-0.5 text-[10px] text-white">44 Districts</span>
                  </div>
                  <svg viewBox="0 0 320 175" className="w-full h-auto">
                    <path d="M22 108 L160 46 L298 102 L162 162 Z" fill="#175137" />
                    <path d="M22 108 L162 162 L162 174 L22 120 Z" fill="#0d3322" />
                    <path d="M162 162 L298 102 L298 114 L162 174 Z" fill="#082417" />
                    {/* Plot subdivisions */}
                    <path d="M90 77 L230 132" stroke="#f5e6d8" strokeWidth="1.8" strokeDasharray="5 4" />
                    <path d="M100 138 L228 74" stroke="#f5e6d8" strokeWidth="1.8" strokeDasharray="5 4" />
                    {/* Pin marker */}
                    <circle cx="160" cy="84" r="14" fill="#c46a26" stroke="#fffdf8" strokeWidth="3" />
                    <circle cx="160" cy="84" r="4.5" fill="#fffdf8" />
                    {/* Corner stakes */}
                    <circle cx="22" cy="108" r="4" fill="#e59c5b" />
                    <circle cx="160" cy="46" r="4" fill="#e59c5b" />
                    <circle cx="298" cy="102" r="4" fill="#e59c5b" />
                  </svg>
                </div>

                {/* Floating stats chips */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-white/12 border border-white/15 p-3">
                    <div className="font-display text-2xl font-bold text-[#f3c391]">24</div>
                    <div className="text-[11px] text-[#dce7e0]">{pickText(lang, 'बिहार के ज़िले व अंचल', 'Bihar Districts & Anchals')}</div>
                  </div>
                  <div className="rounded-xl bg-white/12 border border-white/15 p-3">
                    <div className="font-display text-2xl font-bold text-[#9de0b7]">20</div>
                    <div className="text-[11px] text-[#dce7e0]">{pickText(lang, 'यूपी के ज़िले व तहसील', 'UP Districts & Tehsils')}</div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-[#0b2a1c]/80 border border-white/10 px-3.5 py-2.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#f8f5ee]">
                    <Compass className="h-4 w-4 text-[#e59c5b]" />
                    {pickText(lang, 'बीघा · कट्ठा · डिसमिल · एकड़', 'Bigha · Kattha · Dismil')}
                  </span>
                  <Link to="/buy" className="font-bold text-[#f3c391] hover:underline">→</Link>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Tactile Primary Actions */}
          <div className="mt-10 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <TiltCard maxTilt={5}>
              <Link to="/buy" className="flex h-full items-center gap-4 rounded-2xl bg-[#fffdf8] p-5 text-[#18221c] shadow-lg border border-[#e3ddd0] hover:border-[#c46a26] transition">
                <div className="flex h-13 w-13 p-3 shrink-0 items-center justify-center rounded-2xl bg-[#efeae0] text-[#0c3322]">
                  <Search className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-lg font-extrabold text-[#0c3322]">{t.ctaBuyTitle}</div>
                  <div className="text-xs text-[#525d56] truncate">{t.ctaBuyDesc}</div>
                </div>
                <ArrowRight className="h-5 w-5 text-[#b85d1e] shrink-0" />
              </Link>
            </TiltCard>

            <TiltCard maxTilt={5}>
              <Link to="/sell" className="flex h-full items-center gap-4 rounded-2xl bg-[#b85d1e] p-5 text-white shadow-lg border border-[#d6762e]/70 hover:bg-[#a65117] transition">
                <div className="flex p-3 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-white">
                  <PlusCircle className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-lg font-extrabold">{t.ctaSellTitle}</div>
                  <div className="text-xs text-orange-100 truncate">{t.ctaSellDesc}</div>
                </div>
                <ArrowRight className="h-5 w-5 text-white shrink-0" />
              </Link>
            </TiltCard>

            <TiltCard maxTilt={5}>
              <Link to="/land-records" className="flex h-full items-center gap-4 rounded-2xl bg-[#f4eadb] p-5 text-[#2d1e10] shadow-lg border border-[#e2ceb3] hover:border-[#b85d1e] transition">
                <div className="flex p-3 shrink-0 items-center justify-center rounded-2xl bg-[#e6d1b5] text-[#7c3e10]">
                  <FileText className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-lg font-extrabold">{t.ctaRecordsTitle}</div>
                  <div className="text-xs text-[#69492c] truncate">{t.ctaRecordsDesc}</div>
                </div>
                <ArrowRight className="h-5 w-5 text-[#7c3e10] shrink-0" />
              </Link>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#0c3322]">{t.featuredTitle}</h2>
            <p className="mt-1 text-xs sm:text-sm text-[#525d56]">{t.featuredNote}</p>
          </div>
          <Link to="/buy" className="bhu-btn-secondary !min-h-[42px] text-sm">
            {t.viewAll} <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => <div key={n} className="h-80 animate-pulse rounded-2xl bg-[#ebe6da]" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((prop) => <PropertyCard key={prop.id} property={prop} />)}
          </div>
        )}
      </section>

      {/* District Discovery */}
      <section className="border-y border-[#e3ddd0] bg-[#fffdf8] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#0c3322]">{t.districtTitle}</h2>
              <p className="mt-1 text-xs sm:text-sm text-[#525d56]">
                {pickText(lang, 'ज़िले पर क्लिक कर सभी अंचल/तहसील, गाँव और ज़मीन रिपोर्ट देखें', 'Click any district to view all anchals/tehsils, villages & land report')}
              </p>
            </div>
            <div className="flex gap-2">
              <Link to="/buy?stateId=up" className="bhu-btn-soft text-xs">उत्तर प्रदेश (20)</Link>
              <Link to="/buy?stateId=br" className="bhu-btn-soft text-xs">बिहार (24)</Link>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {districts.map((d) => (
              <TiltCard key={d.id} maxTilt={5}>
                <Link
                  to={`/buy?stateId=${d.stateId}&districtId=${d.id}`}
                  className="bhu-card flex items-center justify-between p-4 group h-full"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-sm sm:text-base font-bold text-[#0c3322] group-hover:text-[#b85d1e] transition truncate">
                      <MapPin className="h-4 w-4 text-[#b85d1e] shrink-0" />
                      <span className="truncate">{pickText(lang, d.nameHi, d.nameEn)}</span>
                    </div>
                    <div className="mt-1 text-[11px] text-[#525d56]">
                      {d.stateId === 'up' ? 'Uttar Pradesh' : 'Bihar'}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#b85d1e] shrink-0 transition-transform group-hover:translate-x-1" />
                </Link>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* Feature bento row */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              to: '/requirements',
              Icon: Repeat,
              bg: 'bg-[#efeae0] text-[#0c3322]',
              title: pickText(lang, 'खरीदार मांग बाज़ार', 'Reverse Marketplace'),
              desc: pickText(lang, 'अपनी पसंद की ज़मीन की आवश्यकता पोस्ट करें — विक्रेता स्वयं संपर्क करेंगे।', 'Post what land you want and matching sellers respond directly.'),
            },
            {
              to: '/future-vision',
              Icon: Sparkles,
              bg: 'bg-[#f5e6d8] text-[#b85d1e]',
              title: pickText(lang, 'AI भविष्य दर्शन', 'AI Future Vision'),
              desc: pickText(lang, 'प्लॉट पर संभावित घर, फार्महाउस या दुकान का वैचारिक लेआउट देखें।', 'Explore conceptual plot ideas clearly marked as AI concepts.'),
            },
            {
              to: '/auctions',
              Icon: Gavel,
              bg: 'bg-[#e3ede6] text-[#165237]',
              title: pickText(lang, 'लाइव नीलामी (डेमो)', 'Live Auctions (Demo)'),
              desc: pickText(lang, 'नियम, KYC और EMD सुरक्षा सहित पारदर्शी नीलामी प्रक्रिया।', 'Explore verified-participant demo auctions with clear rules.'),
            },
          ].map(({ to, Icon, bg, title, desc }) => (
            <TiltCard key={to} maxTilt={5}>
              <Link to={to} className="bhu-card p-6 flex h-full flex-col gap-3">
                <div className={`w-fit rounded-2xl p-3.5 ${bg}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#0c3322]">{title}</h3>
                <p className="text-xs sm:text-sm text-[#525d56] leading-relaxed">{desc}</p>
                <span className="mt-auto inline-flex items-center gap-1 pt-2 text-xs font-bold text-[#b85d1e]">
                  {pickText(lang, 'खोलें', 'Explore')} <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </TiltCard>
          ))}
        </div>
      </section>
    </div>
  );
};
