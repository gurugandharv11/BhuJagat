import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home, Search, PlusCircle, FileText, Map, User, Menu, X, Calculator,
  Scale, ShieldCheck, Gavel, Sparkles, Repeat, HelpCircle, LogOut,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BhuJagatLogo } from './Logo';
import { AuthModal } from './AuthModal';
import { UnitConverterModal } from './UnitConverterModal';
import { pickText } from '../i18n/translations';
import type { Lang } from '../types';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang, setLang, t, user, logout, setAuthModalOpen, compareIds } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [converterOpen, setConverterOpen] = useState(false);
  const location = useLocation();

  const isActive = (p: string) => (p === '/' ? location.pathname === '/' : location.pathname.startsWith(p));

  const langOptions: { code: Lang; label: string }[] = [
    { code: 'hi', label: 'हिन्दी' },
    { code: 'hinglish', label: 'Hinglish' },
    { code: 'en', label: 'EN' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f5ee]">
      {/* Clean single glassmorphic sticky header — no cluttered top strip */}
      <header className="sticky top-0 z-40 border-b border-[#dfd9cb]/80 bg-[#fffdf8]/88 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3.5 sm:px-6 py-2.5">
          <Link to="/" onClick={() => setMenuOpen(false)} className="shrink-0">
            <BhuJagatLogo />
          </Link>

          <nav className="hidden lg:flex items-center gap-1 rounded-2xl border border-[#e3ddd0] bg-[#f4efe5]/80 p-1">
            {[
              { to: '/buy', label: t.navBuy },
              { to: '/sell', label: t.navSell },
              { to: '/land-records', label: t.navRecords },
              { to: '/map', label: t.navMap },
              { to: '/requirements', label: pickText(lang, 'मांग बाज़ार', 'Requirements') },
              { to: '/auctions', label: pickText(lang, 'नीलामी', 'Auctions') },
              { to: '/future-vision', label: pickText(lang, 'भविष्य दर्शन', 'Vision') },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-200 ${
                  isActive(item.to)
                    ? 'bg-[#0c3322] text-white shadow-sm'
                    : 'text-[#24342a] hover:bg-white/80 hover:text-[#0c3322]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {/* Compact language switcher */}
            <div className="inline-flex overflow-hidden rounded-xl border border-[#d6cfc0] bg-[#f3eee4] p-0.5">
              {langOptions.map((o) => (
                <button
                  key={o.code}
                  type="button"
                  onClick={() => setLang(o.code)}
                  className={`rounded-lg px-2 sm:px-2.5 py-1 text-[11px] font-bold transition ${
                    lang === o.code
                      ? 'bg-[#0c3322] text-white shadow-sm'
                      : 'text-[#314237] hover:bg-white/70'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setConverterOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#d6cfc0] bg-[#fffdf8] px-3 py-2 text-xs font-bold text-[#0c3322] hover:bg-[#f2ece0] transition"
              title={pickText(lang, 'बीघा/कट्ठा कन्वर्टर', 'Unit Converter')}
            >
              <Calculator className="h-4 w-4 text-[#b85d1e]" />
              <span className="hidden xl:inline">{pickText(lang, 'इकाई', 'Units')}</span>
            </button>

            {user ? (
              <div className="flex items-center gap-1.5">
                <Link to="/dashboard" className="bhu-btn-soft !min-h-[40px] !px-3 text-xs">
                  <User className="h-4 w-4 text-[#0c3322]" />
                  <span className="hidden sm:inline max-w-[90px] truncate">{user.name}</span>
                </Link>
                {(user.role === 'ADMIN' || user.role === 'VERIFIER') && (
                  <Link to="/admin" className="hidden md:inline-flex items-center gap-1 rounded-xl bg-[#f5e6d8] border border-[#e0be9f] px-3 py-2 text-xs font-bold text-[#8a3e0d] hover:bg-[#efd8c2]">
                    <ShieldCheck className="h-4 w-4" />
                    {t.navAdmin}
                  </Link>
                )}
                <button type="button" onClick={logout} title={t.logout} className="hidden sm:inline-flex rounded-xl p-2 text-slate-600 hover:bg-[#efeae0]">
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => setAuthModalOpen(true)} className="bhu-btn-primary !min-h-[40px] !px-3.5 sm:!px-4 text-xs sm:text-sm">
                <User className="h-4 w-4" />
                <span className="hidden xs:inline sm:inline">{t.login}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#d6cfc0] bg-[#fffdf8] text-[#0c3322]"
              aria-label="Menu"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Slide Drawer */}
        {menuOpen && (
          <div className="lg:hidden border-t border-[#e0d9ca] bg-[#fffdf8] px-4 py-4 shadow-xl animate-rise">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                { to: '/buy', label: t.navBuy, Icon: Search },
                { to: '/sell', label: t.navSell, Icon: PlusCircle },
                { to: '/land-records', label: t.navRecords, Icon: FileText },
                { to: '/map', label: t.navMap, Icon: Map },
                { to: '/requirements', label: pickText(lang, 'मांग बाज़ार', 'Requirements'), Icon: Repeat },
                { to: '/auctions', label: pickText(lang, 'नीलामी', 'Auctions'), Icon: Gavel },
                { to: '/future-vision', label: pickText(lang, 'भविष्य दर्शन', 'AI Vision'), Icon: Sparkles },
                { to: '/faq', label: pickText(lang, 'सहायता / FAQ', 'FAQ & Help'), Icon: HelpCircle },
              ].map(({ to, label, Icon }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl border border-[#e3ddd0] bg-[#f8f5ee] px-3 py-3 text-sm font-semibold text-[#13291d] active:scale-[0.98] transition"
                >
                  <Icon className="h-4 w-4 text-[#b85d1e] shrink-0" />
                  <span className="truncate">{label}</span>
                </Link>
              ))}
              <button
                type="button"
                onClick={() => { setMenuOpen(false); setConverterOpen(true); }}
                className="flex items-center gap-2 rounded-xl border border-[#e3ddd0] bg-white px-3 py-3 text-sm font-semibold text-[#0c3322]"
              >
                <Calculator className="h-4 w-4 text-[#b85d1e]" />
                <span>{pickText(lang, 'बीघा/कट्ठा', 'Units')}</span>
              </button>
              {user && (user.role === 'ADMIN' || user.role === 'VERIFIER') && (
                <Link
                  to="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl bg-[#f5e6d8] px-3 py-3 text-sm font-bold text-[#8a3e0d]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>{t.navAdmin}</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="flex-1 pb-24 lg:pb-0">{children}</main>

      {/* Floating Compare Pill */}
      {compareIds.length > 0 && (
        <Link
          to="/compare"
          className="fixed bottom-24 right-4 lg:bottom-6 z-30 inline-flex items-center gap-2 rounded-full bg-[#0c3322] border border-[#c46a26]/60 px-5 py-3 text-sm font-bold text-white shadow-2xl hover:bg-[#165237] transition"
        >
          <Scale className="h-4 w-4 text-[#e8b482]" />
          <span>{pickText(lang, `तुलना (${compareIds.length})`, `Compare (${compareIds.length})`)}</span>
        </Link>
      )}

      {/* Clean bespoke footer — bottom disclaimer banner removed as requested */}
      <footer className="border-t border-[#1e4633] bg-[#0b2a1c] text-[#d6e2db] pb-20 lg:pb-0">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <BhuJagatLogo light />
            <p className="mt-3 text-xs leading-relaxed text-[#b9c9c0]">
              {pickText(
                lang,
                'उत्तर प्रदेश और बिहार के लिए सरल, तेज़ और पारदर्शी ज़मीन बाज़ार व भू-अभिलेख गाइड।',
                'Modern real estate marketplace and land-record guidance platform for Uttar Pradesh and Bihar.'
              )}
            </p>
          </div>
          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#e8b482]">
              {pickText(lang, 'प्रमुख सेवाएँ', 'Marketplace')}
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/buy" className="hover:text-white transition">{t.navBuy}</Link></li>
              <li><Link to="/sell" className="hover:text-white transition">{t.navSell}</Link></li>
              <li><Link to="/land-records" className="hover:text-white transition">{t.navRecords}</Link></li>
              <li><Link to="/requirements" className="hover:text-white transition">{pickText(lang, 'खरीदार मांग बाज़ार', 'Reverse Marketplace')}</Link></li>
              <li><Link to="/auctions" className="hover:text-white transition">{pickText(lang, 'नीलामी', 'Auctions')}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#e8b482]">
              {pickText(lang, 'आधिकारिक पोर्टल', 'State Portals')}
            </h4>
            <ul className="space-y-2 text-xs">
              <li><a href="https://upbhulekh.gov.in/" target="_blank" rel="noreferrer" className="hover:text-white transition">UP Bhulekh ↗</a></li>
              <li><a href="https://upbhunaksha.gov.in/" target="_blank" rel="noreferrer" className="hover:text-white transition">UP Bhu-Naksha ↗</a></li>
              <li><a href="https://biharbhumi.bihar.gov.in/" target="_blank" rel="noreferrer" className="hover:text-white transition">Bihar Bhumi ↗</a></li>
              <li><a href="https://bhuabhilekh.bihar.gov.in/" target="_blank" rel="noreferrer" className="hover:text-white transition">Bihar Bhu-Abhilekh ↗</a></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#e8b482]">
              {pickText(lang, 'सहायता और नीतियाँ', 'Support & Legal')}
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/faq" className="hover:text-white transition">FAQ / सहायता</Link></li>
              <li><Link to="/support" className="hover:text-white transition">{pickText(lang, 'संपर्क / रिपोर्ट', 'Support & Fraud Report')}</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition">{pickText(lang, 'गोपनीयता नीति', 'Privacy Policy')}</Link></li>
              <li><Link to="/terms" className="hover:text-white transition">{pickText(lang, 'नियम व शर्तें', 'Terms of Use')}</Link></li>
              <li><Link to="/disclaimer" className="hover:text-white transition">{pickText(lang, 'विवरण व शर्तें', 'Disclaimer')}</Link></li>
            </ul>
          </div>
        </div>
      </footer>

      {/* Mobile / iPhone bottom navigation with safe-area padding */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#ddd6c7] bg-[#fffdf8]/95 backdrop-blur-xl pb-safe shadow-[0_-4px_20px_rgba(12,51,34,0.08)]">
        <div className="grid grid-cols-5">
          {[
            { to: '/', label: pickText(lang, 'होम', 'Home'), Icon: Home },
            { to: '/buy', label: pickText(lang, 'खरीदें', 'Buy'), Icon: Search },
            { to: '/sell', label: pickText(lang, 'बेचें', 'Sell'), Icon: PlusCircle },
            { to: '/land-records', label: pickText(lang, 'भूलेख', 'Records'), Icon: FileText },
            { to: '/dashboard', label: pickText(lang, 'खाता', 'Account'), Icon: User },
          ].map(({ to, label, Icon }) => {
            const active = isActive(to);
            return (
              <Link
                key={to}
                to={to}
                className={`flex flex-col items-center justify-center py-2 text-[11px] font-bold transition ${
                  active ? 'text-[#0c3322]' : 'text-[#647068]'
                }`}
              >
                <span className={`mb-0.5 rounded-full px-2.5 py-0.5 transition ${active ? 'bg-[#e6dfd1] text-[#b85d1e]' : ''}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <AuthModal />
      <UnitConverterModal open={converterOpen} onClose={() => setConverterOpen(false)} />
    </div>
  );
};
