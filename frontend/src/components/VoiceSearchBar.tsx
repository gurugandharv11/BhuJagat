import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff, Search, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import { pickText } from '../i18n/translations';

interface GeoSuggestion {
  type: string;
  id: string;
  stateId: string;
  districtId: string;
  tehsilId?: string;
  villageId?: string;
  nameEn: string;
  nameHi: string;
  subEn: string;
  subHi: string;
}

export const VoiceSearchBar: React.FC<{ onSearch?: (q: string) => void; initialValue?: string }> = ({ onSearch, initialValue = '' }) => {
  const { lang, t } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState(initialValue);
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const [suggestions, setSuggestions] = useState<GeoSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) { setSuggestions([]); return; }
    const timer = setTimeout(() => {
      apiRequest<{ results: GeoSuggestion[] }>(`/geo/search?q=${encodeURIComponent(query.trim())}`)
        .then((r) => { setSuggestions(r.results); setOpen(true); })
        .catch(() => {});
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const startVoice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setVoiceNote(pickText(lang, 'इस ब्राउज़र में बोलकर खोज उपलब्ध नहीं है — कृपया लिखकर खोजें।', 'Voice search is not supported in this browser. Please type your location.'));
      return;
    }
    const recognition = new SR();
    recognition.lang = lang === 'en' ? 'en-IN' : 'hi-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    setListening(true);
    setVoiceNote('');
    recognition.onresult = (event: any) => {
      const spoken = event.results?.[0]?.[0]?.transcript || '';
      setQuery(spoken);
      setListening(false);
    };
    recognition.onerror = () => {
      setListening(false);
      setVoiceNote(pickText(lang, 'आवाज़ स्पष्ट नहीं मिली — दोबारा प्रयास करें।', 'Could not hear clearly. Please try again.'));
    };
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    if (onSearch) {
      onSearch(query.trim());
    } else {
      navigate(`/buy?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleSelectSuggestion = (s: GeoSuggestion) => {
    setOpen(false);
    setQuery(lang === 'hi' ? s.nameHi : s.nameEn);
    const params = new URLSearchParams();
    params.set('stateId', s.stateId);
    params.set('districtId', s.districtId);
    if (s.tehsilId) params.set('tehsilId', s.tehsilId);
    if (s.villageId) params.set('villageId', s.villageId);
    navigate(`/buy?${params.toString()}`);
  };

  return (
    <div ref={wrapRef} className="relative w-full">
      <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2 rounded-2xl bg-[#fffdf8] p-2 shadow-xl border border-[#e3ddd0]">
        <div className="relative flex-1 flex items-center">
          <Search className="ml-3 h-5 w-5 text-[#0c3322] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => suggestions.length > 0 && setOpen(true)}
            placeholder={t.searchPlaceholder}
            className="w-full bg-transparent px-3 py-3 text-base sm:text-sm text-[#18221c] placeholder:text-[#7c857e] focus:outline-none"
          />
          <button
            type="button"
            onClick={startVoice}
            title={t.voiceStart}
            aria-label={t.voiceStart}
            className={`mr-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
              listening ? 'bg-rose-600 text-white animate-pulse' : 'bg-[#f4efe5] text-[#0c3322] hover:bg-[#e8dfd0]'
            }`}
          >
            {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </button>
        </div>
        <button type="submit" className="bhu-btn-accent sm:px-7 text-sm sm:text-base">
          {t.searchBtn}
        </button>
      </form>

      {listening && <p className="mt-1.5 text-xs font-semibold text-rose-700">🎤 {t.voiceListening}</p>}
      {voiceNote && <p className="mt-1.5 text-xs font-medium text-amber-800">{voiceNote}</p>}

      {open && suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-30 mt-2 max-h-72 overflow-auto rounded-2xl border border-bhu-200 bg-white p-1.5 shadow-xl">
          {suggestions.map((s) => (
            <li key={`${s.type}-${s.id}`}>
              <button
                type="button"
                onClick={() => handleSelectSuggestion(s)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-bhu-50 transition"
              >
                <MapPin className="h-4 w-4 text-bhu-700 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {lang === 'hi' ? `${s.nameHi} (${s.nameEn})` : `${s.nameEn} (${s.nameHi})`}
                  </div>
                  <div className="text-xs text-slate-500">{lang === 'hi' ? s.subHi : s.subEn}</div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
