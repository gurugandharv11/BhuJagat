import React from 'react';
import { useApp } from '../context/AppContext';

const THEME_CONFIG: Record<string, { sky1: string; sky2: string; field1: string; field2: string; accent: string; labelHi: string; labelEn: string }> = {
  'theme:farmland-green': { sky1: '#f4efe2', sky2: '#dce8d7', field1: '#235c3e', field2: '#0f3924', accent: '#c98838', labelHi: 'कृषि भूमि', labelEn: 'Agricultural Land' },
  'theme:residential-plot': { sky1: '#eef1ec', sky2: '#d9e3da', field1: '#1d563c', field2: '#0e3523', accent: '#cf7432', labelHi: 'आवासीय प्लॉट', labelEn: 'Residential Plot' },
  'theme:highway-plot': { sky1: '#f8efe0', sky2: '#e7dac2', field1: '#20553a', field2: '#0d3221', accent: '#d98a2b', labelHi: 'हाईवे प्लॉट', labelEn: 'Highway Belt Plot' },
  'theme:commercial-land': { sky1: '#ebe8e1', sky2: '#d5d9d4', field1: '#194731', field2: '#0b2b1d', accent: '#c46a26', labelHi: 'व्यावसायिक भूमि', labelEn: 'Commercial Land' },
  'theme:orchard': { sky1: '#f2f1e1', sky2: '#d5e4cb', field1: '#28643a', field2: '#113a1f', accent: '#8ca93f', labelHi: 'बाग़ / फार्म', labelEn: 'Orchard Land' },
  'theme:road-access': { sky1: '#f2efe7', sky2: '#dde3da', field1: '#1b5036', field2: '#0e3120', accent: '#b8763e', labelHi: 'सड़क संपर्क', labelEn: 'Road Access' },
  'theme:boundary-wall': { sky1: '#efede6', sky2: '#dadcd5', field1: '#1c4d35', field2: '#0e3120', accent: '#c46a26', labelHi: 'चारदीवारी प्लॉट', labelEn: 'Walled Plot' },
};

export const PropertyPhoto: React.FC<{ src?: string; alt: string; className?: string }> = ({ src, alt, className = 'h-48 w-full' }) => {
  const { lang } = useApp();
  const key = src || 'theme:farmland-green';

  if (key.startsWith('http') || key.startsWith('/uploads/')) {
    return <img src={key} alt={alt} loading="lazy" className={`${className} object-cover transition-transform duration-500 group-hover:scale-105`} />;
  }

  const cfg = THEME_CONFIG[key] || THEME_CONFIG['theme:farmland-green'];
  const uid = key.replace(/[^a-z]/g, '');

  return (
    <div className={`${className} relative overflow-hidden`} style={{ background: `linear-gradient(160deg, ${cfg.sky1}, ${cfg.sky2})` }}>
      <svg viewBox="0 0 420 230" className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]" preserveAspectRatio="xMidYMid slice" aria-label={alt}>
        <defs>
          <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={cfg.field1} />
            <stop offset="100%" stopColor={cfg.field2} />
          </linearGradient>
        </defs>
        {/* Warm sun disc */}
        <circle cx="338" cy="54" r="28" fill="#e8b878" opacity="0.55" />
        {/* Soft distant terrain contours */}
        <path d="M0 128 Q95 96 205 124 T420 112 L420 230 L0 230 Z" fill="#89a88e" opacity="0.45" />
        <path d="M0 150 Q120 122 250 150 T420 138 L420 230 L0 230 Z" fill={`url(#g-${uid})`} />
        {/* Isometric surveyed plot highlight */}
        <polygon points="82,172 208,128 334,158 214,208" fill="#2c6f4b" fillOpacity="0.65" stroke="#f0d1a8" strokeWidth="2.4" strokeDasharray="6 4" />
        {/* Corner survey pegs */}
        <circle cx="82" cy="172" r="4" fill={cfg.accent} stroke="#fffdf8" strokeWidth="1.5" />
        <circle cx="208" cy="128" r="4" fill={cfg.accent} stroke="#fffdf8" strokeWidth="1.5" />
        <circle cx="334" cy="158" r="4" fill={cfg.accent} stroke="#fffdf8" strokeWidth="1.5" />
        <circle cx="214" cy="208" r="4" fill={cfg.accent} stroke="#fffdf8" strokeWidth="1.5" />
        {/* Stylized access road */}
        <path d="M0 218 L112 162 L134 170 L28 230 Z" fill="#f3efe5" opacity="0.82" />
        {/* Minimal trees */}
        <circle cx="352" cy="130" r="14" fill="#174d31" />
        <circle cx="368" cy="136" r="10" fill="#21643f" />
        <circle cx="62" cy="144" r="11" fill="#1c5637" />
      </svg>
      <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-[#0c3322]/75 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#f8f5ee] backdrop-blur-sm">
        {lang === 'hi' ? cfg.labelHi : cfg.labelEn}
      </span>
    </div>
  );
};
