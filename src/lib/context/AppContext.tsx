'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { SupportedLanguage } from '../types';
import { translations, getTranslation } from '../i18n';

export const MAX_STEPS = 3;
export const STEP_DELTA_PX = 2;

interface AppContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: typeof translations.en;
  isOnline: boolean;
  lowDataMode: boolean;
  setLowDataMode: (enabled: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeAudioId: string | null;
  playSpeech: (id: string, text: string) => void;
  stopSpeech: () => void;
  fontSizeStep: number;
  maxSteps: number;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
  resetFontSize: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguage>('te'); // Telugu first default
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [lowDataMode, setLowDataMode] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [fontSizeStep, setFontSizeStep] = useState<number>(0);

  // Apply font scale helper: clamps current step count strictly between -MAX_STEPS (-3) and MAX_STEPS (3)
  const applyFontStep = (nextStep: number) => {
    const clamped = Math.min(MAX_STEPS, Math.max(-MAX_STEPS, nextStep));
    setFontSizeStep(clamped);
    if (typeof document !== 'undefined') {
      const deltaPx = clamped * STEP_DELTA_PX;
      document.documentElement.style.setProperty('--font-scale-delta', `${deltaPx}px`);
    }
    localStorage.setItem('gomitra_font_step', String(clamped));
  };

  const increaseFontSize = () => {
    applyFontStep(fontSizeStep + 1);
  };

  const decreaseFontSize = () => {
    applyFontStep(fontSizeStep - 1);
  };

  const resetFontSize = () => {
    applyFontStep(0);
  };

  useEffect(() => {
    // Read persisted language preference from localStorage
    const savedLang = localStorage.getItem('gomitra_lang') as SupportedLanguage;
    const activeLang = savedLang && ['en', 'te', 'hi'].includes(savedLang) ? savedLang : 'te';
    if (savedLang && ['en', 'te', 'hi'].includes(savedLang)) {
      setLanguageState(savedLang);
    }
    document.documentElement.setAttribute('lang', activeLang);

    // Read persisted font size step (clamped between -3 and 3)
    const savedStep = Number(localStorage.getItem('gomitra_font_step'));
    if (!isNaN(savedStep)) {
      applyFontStep(savedStep);
    } else {
      applyFontStep(0);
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
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('lang', lang);
    }
  };

  const handleSetLowData = (val: boolean) => {
    setLowDataMode(val);
    localStorage.setItem('gomitra_low_data', String(val));
  };

  // Text-to-speech audio player
  const playSpeech = (id: string, text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (activeAudioId === id) {
      window.speechSynthesis.cancel();
      setActiveAudioId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*#_`•]/g, ' ');
    const utterance = new SpeechSynthesisUtterance(cleanText);

    utterance.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.88; // gentle, steady pace suitable for rural listeners

    utterance.onend = () => setActiveAudioId(null);
    utterance.onerror = () => setActiveAudioId(null);

    setActiveAudioId(id);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setActiveAudioId(null);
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
        setLowDataMode: handleSetLowData,
        searchQuery,
        setSearchQuery,
        activeAudioId,
        playSpeech,
        stopSpeech,
        fontSizeStep,
        maxSteps: MAX_STEPS,
        increaseFontSize,
        decreaseFontSize,
        resetFontSize,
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
