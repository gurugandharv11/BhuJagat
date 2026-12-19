import React from 'react';

export const BhuJagatLogo: React.FC<{ size?: number; compact?: boolean; light?: boolean }> = ({
  size = 40,
  compact = false,
  light = false,
}) => (
  <div className="inline-flex items-center gap-2.5 select-none">
    <div className="relative flex items-center justify-center">
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true" className="drop-shadow-sm">
        <rect width="48" height="48" rx="13" fill="#0c3322" />
        <rect x="3" y="3" width="42" height="42" rx="10.5" stroke="#c46a26" strokeOpacity="0.45" strokeWidth="1.2" />
        {/* Stylized contour plot diamond */}
        <path d="M24 10L38 20L24 30L10 20L24 10Z" fill="#1b6343" stroke="#e2c7a4" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M10 26L24 36L38 26" stroke="#c46a26" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M24 14V26M17 19L31 19" stroke="#f5e6d8" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
        <circle cx="24" cy="20" r="2.6" fill="#e59c5b" />
      </svg>
    </div>
    {!compact && (
      <div className="leading-none">
        <div className="flex items-baseline gap-1.5">
          <span className={`font-display text-xl font-bold tracking-tight ${light ? 'text-white' : 'text-[#0c3322]'}`}>
            BhuJagat
          </span>
          <span className={`text-sm font-bold ${light ? 'text-[#e8b482]' : 'text-[#b85d1e]'}`}>
            भूजगत
          </span>
        </div>
        <span className={`mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.14em] ${light ? 'text-emerald-200/80' : 'text-[#525d56]'}`}>
          UP · Bihar Land
        </span>
      </div>
    )}
  </div>
);
