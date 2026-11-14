'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { SupportedLanguage } from '../types';
import { translations, getTranslation } from '../i18n';

interface AppContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: typeof translations.en;
  isOnline: boolean;
  lowDataMode: boolean;
  setLowDataMode: (enabled: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguage>('te'); // Telugu first default as requested by book origin
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [lowDataMode, setLowDataMode] = useState<boolean>(false);

  useEffect(() => {
    // Read persisted language preference from localStorage
    const savedLang = localStorage.getItem('gomitra_lang') as SupportedLanguage;
    if (savedLang && ['en', 'te', 'hi'].includes(savedLang)) {
      setLanguageState(savedLang);
    }

    const savedLowData = localStorage.getItem('gomitra_low_data') === 'true';
    setLowDataMode(savedLowData);

    // Network status listener
    setIsOnline(navigator.onLine);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    localStorage.setItem('gomitra_lang', lang);
  };

  const handleSetLowData = (val: boolean) => {
    setLowDataMode(val);
    localStorage.setItem('gomitra_low_data', String(val));
  };

  const t = getTranslation(language);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t,
        isOnline,
        lowDataMode,
        setLowDataMode: handleSetLowData
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
