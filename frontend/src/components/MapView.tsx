import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Property } from '../types';
import { useApp } from '../context/AppContext';
import { formatINR, pickText } from '../i18n/translations';

export const MapView: React.FC<{ properties: Property[]; height?: string }> = ({ properties, height = '420px' }) => {
  const { lang } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  const valid = properties.filter((p) => p.lat !== null && p.lng !== null);

  useEffect(() => {
    if (!containerRef.current) return;
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const center: [number, number] = valid.length > 0
      ? [valid[0].lat!, valid[0].lng!]
      : [26.2, 83.2];

    const map = L.map(containerRef.current, { scrollWheelZoom: false }).setView(center, valid.length === 1 ? 12 : 7);
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const bounds: [number, number][] = [];
    for (const p of valid) {
      const latlng: [number, number] = [p.lat!, p.lng!];
      bounds.push(latlng);
      const marker = L.circleMarker(latlng, {
        radius: 9,
        fillColor: p.stateId === 'up' ? '#0c3322' : '#c46a26',
        color: '#fffdf8',
        weight: 2.5,
        fillOpacity: 0.94,
      }).addTo(map);

      marker.bindPopup(`
        <div style="min-width:190px;font-family:'Noto Sans Devanagari',sans-serif;">
          <div style="font-size:11px;font-weight:700;color:#b85d1e;">${p.code}</div>
          <div style="font-weight:700;margin:2px 0;color:#0c3322;">${lang === 'hi' ? p.titleHi : p.titleEn}</div>
          <div style="font-size:12px;font-weight:800;color:#0c3322;">${formatINR(p.priceInr, lang)}</div>
          <div style="font-size:11px;color:#525d56;margin-bottom:6px;">${p.areaValue} ${p.areaUnit} • ${p.districtNameEn}</div>
          <a href="/property/${p.id}" style="font-size:11px;font-weight:700;color:#b85d1e;text-decoration:underline;">View Details →</a>
        </div>
      `);
    }

    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [36, 36] });
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [properties, lang]);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#dcd6c8] shadow-sm bg-[#fffdf8]">
      <div ref={containerRef} style={{ height }} className="w-full" />
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e3ddd0] bg-[#fffdf8] px-4 py-2.5 text-[11px] text-[#525d56]">
        <span>
          <span className="mr-3 inline-flex items-center gap-1.5 font-semibold"><span className="inline-block h-2.5 w-2.5 rounded-full bg-[#0c3322]" /> UP</span>
          <span className="inline-flex items-center gap-1.5 font-semibold"><span className="inline-block h-2.5 w-2.5 rounded-full bg-[#c46a26]" /> Bihar</span>
        </span>
        <span>{pickText(lang, 'सीमा रेखाएँ अधिकृत Bhu-Naksha डेटा जुड़ने पर दिखेंगी।', 'Parcel boundaries display when authorized cadastral data is connected.')}</span>
      </div>
    </div>
  );
};
