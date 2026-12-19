import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Lang, User } from '../types';
import { translations } from '../i18n/translations';
import { apiRequest } from '../services/api';

interface AppContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (typeof translations)['hi'];
  user: User | null;
  loginWithToken: (token: string, user: User) => void;
  logout: () => void;
  compareIds: string[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  authModalOpen: boolean;
  setAuthModalOpen: (v: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem('bhujagat_lang') as Lang | null;
    return saved && ['hi', 'hinglish', 'en'].includes(saved) ? saved : 'hi';
  });
  const [user, setUser] = useState<User | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('bhujagat_compare') || '[]'); } catch { return []; }
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem('bhujagat_lang', l);
    document.documentElement.lang = l === 'hi' ? 'hi' : 'en';
  };

  useEffect(() => {
    const token = localStorage.getItem('bhujagat_token');
    if (!token) return;
    apiRequest<{ user: any }>('/auth/me')
      .then((res) => {
        const u = res.user;
        setUser({
          id: u.id,
          phone: u.phone,
          name: u.name,
          email: u.email,
          role: u.role,
          kycStatus: u.kyc_status,
          preferredLang: u.preferred_lang || 'hi',
          isPhoneVerified: Boolean(u.is_phone_verified),
          consentDataSharing: Boolean(u.consent_data_sharing),
        });
      })
      .catch(() => {
        localStorage.removeItem('bhujagat_token');
        setUser(null);
      });
  }, []);

  const loginWithToken = (token: string, u: User) => {
    localStorage.setItem('bhujagat_token', token);
    setUser(u);
    setAuthModalOpen(false);
  };

  const logout = () => {
    localStorage.removeItem('bhujagat_token');
    setUser(null);
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length >= 4
          ? [...prev.slice(1), id]
          : [...prev, id];
      localStorage.setItem('bhujagat_compare', JSON.stringify(next));
      return next;
    });
  };

  const clearCompare = () => {
    setCompareIds([]);
    localStorage.removeItem('bhujagat_compare');
  };

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t: translations[lang] as (typeof translations)['hi'],
        user,
        loginWithToken,
        logout,
        compareIds,
        toggleCompare,
        clearCompare,
        authModalOpen,
        setAuthModalOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
