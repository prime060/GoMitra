'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { SupportedLanguage } from '@/lib/types';

interface LanguageSelectorProps {
  language: SupportedLanguage;
  onChangeLanguage: (lang: SupportedLanguage) => void;
}

const PRIMARY_LANGS: { code: SupportedLanguage; short: string; label: string; native: string }[] = [
  { code: 'en', short: 'EN', label: 'English', native: 'English' },
  { code: 'hi', short: 'HI', label: 'Hindi', native: 'हिन्दी' },
  { code: 'te', short: 'TE', label: 'Telugu', native: 'తెలుగు' },
];

const INPUT_SUPPORTED_SCRIPTS = [
  'தமிழ் (Tamil)',
  'ಕನ್ನಡ (Kannada)',
  'മലയാളം (Malayalam)',
  'मराठी (Marathi)',
  'ગુજરાતી (Gujarati)',
];

/**
 * Elegant sanctuary language selector for Surabhi UI + note on regional script / Romanised input.
 */
export function LanguageSelector({ language, onChangeLanguage }: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const current = PRIMARY_LANGS.find(l => l.code === language) || PRIMARY_LANGS[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#FFFDF7] hover:bg-[#F5EBD4] border border-[#E2D4B7] text-[#173B29] text-xs font-bold shadow-xs transition"
      >
        <Globe className="w-3.5 h-3.5 text-[#244735]" />
        <span>{current.short}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-[#5D6B5F] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 mt-2 w-60 rounded-2xl bg-[#FFFDF7] border border-[#E2D4B7] shadow-[0_14px_34px_-10px_rgba(23,59,41,0.22)] p-2 z-50"
        >
          <div className="px-2 py-1 text-[10px] uppercase tracking-wider text-[#647366] font-bold">
            Interface Language
          </div>
          {PRIMARY_LANGS.map(item => (
            <button
              key={item.code}
              type="button"
              role="option"
              aria-selected={language === item.code}
              onClick={() => {
                onChangeLanguage(item.code);
                setOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition ${
                language === item.code
                  ? 'bg-[#DCE8CF] text-[#173B29] font-bold'
                  : 'text-[#244735] hover:bg-[#FFF3DA]'
              }`}
            >
              <span>
                {item.native} <span className="opacity-70">({item.label})</span>
              </span>
              {language === item.code && <Check className="w-3.5 h-3.5 text-[#173B29]" />}
            </button>
          ))}
          <div className="mt-2 pt-2 border-t border-[#ECE0C8] px-2 pb-1 space-y-1">
            <p className="text-[10px] font-bold text-[#647366] uppercase tracking-wider">
              Chat input also understands
            </p>
            <p className="text-[11px] text-[#4E5C50] leading-snug">
              {INPUT_SUPPORTED_SCRIPTS.join(' · ')} &amp; Romanised typing
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
