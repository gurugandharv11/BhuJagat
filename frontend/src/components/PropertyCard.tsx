import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Scale, Heart, ArrowUpRight, UserCheck, Compass } from 'lucide-react';
import type { Property } from '../types';
import { useApp } from '../context/AppContext';
import { formatINR, LAND_TYPE_LABELS, pickText, UNIT_LABELS, VERIFICATION_LABELS } from '../i18n/translations';
import { PropertyPhoto } from './PropertyPhoto';
import { TiltCard } from './TiltCard';

interface Props {
  property: Property;
  isFavourite?: boolean;
  onToggleFavourite?: (id: string) => void;
}

export const PropertyCard: React.FC<Props> = ({ property, isFavourite, onToggleFavourite }) => {
  const { lang, t, compareIds, toggleCompare } = useApp();
  const inCompare = compareIds.includes(property.id);
  const vBadge = VERIFICATION_LABELS[property.verificationLevel] || VERIFICATION_LABELS.SELF_DECLARED;
  const lt = LAND_TYPE_LABELS[property.landType] || { hi: property.landType, en: property.landType, hinglish: property.landType };
  const unitLabel = UNIT_LABELS[property.areaUnit];

  return (
    <TiltCard maxTilt={4.5} className="h-full">
      <article className="bhu-card group flex h-full flex-col overflow-hidden">
        <div className="relative overflow-hidden">
          <Link to={`/property/${property.id}`}>
            <PropertyPhoto src={property.photos[0]} alt={pickText(lang, property.titleHi, property.titleEn)} className="h-44 sm:h-48 w-full" />
          </Link>
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <span className="rounded-lg bg-[#fffdf8]/95 px-2.5 py-0.5 text-[11px] font-bold text-[#0c3322] shadow-sm border border-[#e3ddd0]">
              {pickText(lang, lt.hi, lt.en, lt.hinglish)}
            </span>
            {property.isSampleData && (
              <span className="rounded-lg bg-[#b85d1e]/90 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                Demo
              </span>
            )}
          </div>
          {onToggleFavourite && (
            <button
              type="button"
              onClick={() => onToggleFavourite(property.id)}
              aria-label={t.save}
              className={`absolute right-3 top-3 rounded-full p-2 shadow-md transition ${
                isFavourite ? 'bg-[#b85d1e] text-white' : 'bg-[#fffdf8]/92 text-[#1e2d24] hover:text-[#b85d1e]'
              }`}
            >
              <Heart className="h-4 w-4" fill={isFavourite ? 'currentColor' : 'none'} />
            </button>
          )}
        </div>

        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <div className="mb-1.5 flex items-baseline justify-between gap-2">
            <span className="font-display text-2xl font-bold text-[#0c3322] tracking-tight">
              {formatINR(property.priceInr, lang)}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#f4efe5] px-2.5 py-0.5 text-[11px] font-semibold text-[#2d3f34] border border-[#e3ddd0]">
              <UserCheck className="h-3 w-3 text-[#b85d1e]" />
              {property.sellerType === 'OWNER' ? t.owner : t.agent}
            </span>
          </div>

          <Link to={`/property/${property.id}`} className="line-clamp-2 text-[15px] font-bold leading-snug text-[#18221c] hover:text-[#b85d1e] transition">
            {pickText(lang, property.titleHi, property.titleEn)}
          </Link>

          <p className="mt-2 flex items-start gap-1.5 text-xs font-medium text-[#525d56]">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b85d1e]" />
            <span>
              {pickText(lang, property.villageNameHi, property.villageNameEn)}, {pickText(lang, property.tehsilNameHi, property.tehsilNameEn)}, {pickText(lang, property.districtNameHi, property.districtNameEn)} ({property.stateId === 'up' ? 'UP' : 'Bihar'})
            </span>
          </p>

          <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-xl bg-[#f4efe5]/85 border border-[#e6dfd1] p-2.5 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#0c3322]">
              <Compass className="h-3.5 w-3.5 text-[#b85d1e]" />
              <span>
                {property.areaValue} {unitLabel ? pickText(lang, unitLabel.hi, unitLabel.en) : property.areaUnit}
              </span>
            </div>
            <div className="text-right font-semibold text-[#525d56]">
              ~{Math.round(property.areaSqftApprox).toLocaleString('en-IN')} sq ft
            </div>
          </div>

          <div className="mt-2.5">
            <span className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-semibold ${vBadge.cls}`}>
              {pickText(lang, vBadge.hi, vBadge.en)}
            </span>
          </div>

          <div className="mt-auto flex items-center gap-2 pt-4">
            <Link to={`/property/${property.id}`} className="bhu-btn-primary flex-1 !py-2 !min-h-[42px] text-xs">
              <span>{t.details}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => toggleCompare(property.id)}
              className={`inline-flex min-h-[42px] items-center gap-1 rounded-xl border px-3 text-xs font-semibold transition ${
                inCompare ? 'border-[#b85d1e] bg-[#b85d1e] text-white' : 'border-[#d6cfc0] bg-[#fffdf8] text-[#223429] hover:border-[#0c3322]'
              }`}
              title={t.compare}
            >
              <Scale className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{inCompare ? '✓' : t.compare}</span>
            </button>
          </div>
        </div>
      </article>
    </TiltCard>
  );
};
