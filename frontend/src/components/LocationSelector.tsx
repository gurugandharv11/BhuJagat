import React, { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import type { DistrictItem, StateItem, TehsilItem, VillageItem } from '../types';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { FALLBACK_DISTRICTS, FALLBACK_STATES, FALLBACK_TEHSILS, FALLBACK_VILLAGES } from '../data/geoFallback';

export interface SelectedLocation {
  stateId: '' | 'up' | 'br';
  districtId: string;
  tehsilId: string;
  villageId: string;
}

interface Props {
  value: SelectedLocation;
  onChange: (next: SelectedLocation) => void;
  showVillage?: boolean;
  compact?: boolean;
  requireAll?: boolean;
}

export const LocationSelector: React.FC<Props> = ({ value, onChange, showVillage = true, compact = false, requireAll = false }) => {
  const { lang } = useApp();
  const [states, setStates] = useState<StateItem[]>(FALLBACK_STATES);
  const [districts, setDistricts] = useState<DistrictItem[]>([]);
  const [tehsils, setTehsils] = useState<TehsilItem[]>([]);
  const [villages, setVillages] = useState<VillageItem[]>([]);
  const [loadingTehsil, setLoadingTehsil] = useState(false);
  const [loadingVillage, setLoadingVillage] = useState(false);

  useEffect(() => {
    apiRequest<{ states: StateItem[] }>('/geo/states')
      .then((r) => { if (r.states?.length) setStates(r.states); })
      .catch(() => setStates(FALLBACK_STATES));
  }, []);

  useEffect(() => {
    if (!value.stateId) { setDistricts([]); return; }
    apiRequest<{ districts: DistrictItem[] }>(`/geo/districts?stateId=${value.stateId}`)
      .then((r) => setDistricts(r.districts || []))
      .catch(() => setDistricts(FALLBACK_DISTRICTS.filter((d) => d.stateId === value.stateId)));
  }, [value.stateId]);

  useEffect(() => {
    if (!value.districtId) { setTehsils([]); return; }
    setLoadingTehsil(true);
    apiRequest<{ tehsils: TehsilItem[] }>(`/geo/tehsils?districtId=${value.districtId}`)
      .then((r) => setTehsils(r.tehsils || []))
      .catch(() => setTehsils(FALLBACK_TEHSILS.filter((t) => t.districtId === value.districtId)))
      .finally(() => setLoadingTehsil(false));
  }, [value.districtId]);

  useEffect(() => {
    if (!showVillage) { setVillages([]); return; }
    // Load villages by tehsil if chosen, OR all villages in the district so user can immediately see villages!
    if (!value.tehsilId && !value.districtId) { setVillages([]); return; }
    setLoadingVillage(true);
    const qs = value.tehsilId
      ? `tehsilId=${value.tehsilId}`
      : `districtId=${value.districtId}`;
    apiRequest<{ villages: VillageItem[] }>(`/geo/villages?${qs}`)
      .then((r) => setVillages(r.villages || []))
      .catch(() =>
        setVillages(
          FALLBACK_VILLAGES.filter((v) =>
            value.tehsilId ? v.tehsilId === value.tehsilId : v.districtId === value.districtId
          )
        )
      )
      .finally(() => setLoadingVillage(false));
  }, [value.tehsilId, value.districtId, showVillage]);

  const tehsilLabel = value.stateId === 'br'
    ? pickText(lang, 'अंचल (Anchal)', 'Anchal', 'Anchal')
    : value.stateId === 'up'
      ? pickText(lang, 'तहसील (Tehsil)', 'Tehsil', 'Tehsil')
      : pickText(lang, 'तहसील / अंचल', 'Tehsil / Anchal', 'Tehsil / Anchal');

  return (
    <div className={`grid gap-3 ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'}`}>
      <div>
        <label className="bhu-label">
          {pickText(lang, 'राज्य चुनें', 'State', 'State')}{requireAll ? ' *' : ''}
        </label>
        <select
          className="bhu-input"
          value={value.stateId}
          required={requireAll}
          onChange={(e) => onChange({ stateId: e.target.value as '' | 'up' | 'br', districtId: '', tehsilId: '', villageId: '' })}
        >
          <option value="">{pickText(lang, '-- राज्य चुनें --', '-- Select State --')}</option>
          {states.map((s) => (
            <option key={s.id} value={s.id}>{lang === 'hi' ? `${s.nameHi} (${s.nameEn})` : `${s.nameEn} (${s.nameHi})`}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="bhu-label flex items-center justify-between">
          <span>{pickText(lang, 'ज़िला', 'District', 'District')}{requireAll ? ' *' : ''}</span>
          {districts.length > 0 && <span className="text-[10px] font-semibold text-[#165237]">{districts.length}</span>}
        </label>
        <select
          className="bhu-input"
          value={value.districtId}
          disabled={!value.stateId}
          required={requireAll}
          onChange={(e) => onChange({ ...value, districtId: e.target.value, tehsilId: '', villageId: '' })}
        >
          <option value="">{pickText(lang, '-- ज़िला चुनें --', '-- Select District --')}</option>
          {districts.map((d) => (
            <option key={d.id} value={d.id}>{lang === 'hi' ? `${d.nameHi} (${d.nameEn})` : `${d.nameEn} (${d.nameHi})`}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="bhu-label flex items-center justify-between">
          <span>{tehsilLabel}{requireAll ? ' *' : ''}</span>
          {tehsils.length > 0 && <span className="text-[10px] font-semibold text-[#b85d1e]">{tehsils.length} {pickText(lang, 'उपलब्ध', 'listed')}</span>}
        </label>
        <select
          className="bhu-input"
          value={value.tehsilId}
          disabled={!value.districtId || loadingTehsil}
          required={requireAll}
          onChange={(e) => onChange({ ...value, tehsilId: e.target.value, villageId: '' })}
        >
          <option value="">
            {loadingTehsil
              ? pickText(lang, 'लोड हो रहा है...', 'Loading...')
              : pickText(lang, `-- ${tehsilLabel} चुनें --`, `-- Select ${tehsilLabel} --`)}
          </option>
          {tehsils.map((te) => (
            <option key={te.id} value={te.id}>{lang === 'hi' ? `${te.nameHi} (${te.nameEn})` : `${te.nameEn} (${te.nameHi})`}</option>
          ))}
        </select>
      </div>

      {showVillage && (
        <div>
          <label className="bhu-label flex items-center justify-between">
            <span>{pickText(lang, 'गाँव / मौज़ा', 'Village / Mauza', 'Gaon / Mauza')}{requireAll ? ' *' : ''}</span>
            {villages.length > 0 && <span className="text-[10px] font-semibold text-[#165237]">{villages.length} {pickText(lang, 'गाँव', 'villages')}</span>}
          </label>
          <select
            className="bhu-input"
            value={value.villageId}
            disabled={(!value.districtId && !value.tehsilId) || loadingVillage}
            required={requireAll}
            onChange={(e) => {
              const chosenId = e.target.value;
              const vObj = villages.find((vv) => vv.id === chosenId);
              onChange({
                ...value,
                villageId: chosenId,
                tehsilId: vObj ? vObj.tehsilId : value.tehsilId,
              });
            }}
          >
            <option value="">
              {loadingVillage
                ? pickText(lang, 'गाँव लोड हो रहे हैं...', 'Loading villages...')
                : pickText(lang, '-- गाँव / मौज़ा चुनें --', '-- Select Village / Mauza --')}
            </option>
            {villages.map((v) => (
              <option key={v.id} value={v.id}>
                {lang === 'hi' ? `${v.nameHi} (${v.nameEn})` : `${v.nameEn} (${v.nameHi})`}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
};
