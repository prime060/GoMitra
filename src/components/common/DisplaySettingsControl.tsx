'use client';

import React, { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal, Globe, Type, X } from 'lucide-react';
import { useApp, MAX_STEPS, STEP_DELTA_PX } from '@/lib/context/AppContext';
import { SupportedLanguage } from '@/lib/types';

interface DisplaySettingsControlProps {
  /** Show text label beside the icon on md+ screens */
  showLabel?: boolean;
  /** Optional button height/surface class */
  className?: string;
}

export function DisplaySettingsControl({
  showLabel = false,
  className = '',
}: DisplaySettingsControlProps) {
  const {
    language,
    setLanguage,
    t,
    fontSizeStep,
    increaseFontSize,
    decreaseFontSize,
    resetFontSize,
  } = useApp();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const deltaPx = fontSizeStep * STEP_DELTA_PX;
  const deltaLabel = deltaPx > 0 ? `+${deltaPx}px` : deltaPx < 0 ? `${deltaPx}px` : '0px';

  const langOptions: { code: SupportedLanguage; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'te', label: 'తెలుగు' },
    { code: 'hi', label: 'हिन्दी' },
  ];

  return (
    <div ref={containerRef} className="relative inline-flex">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t.homeScene.settingsLabel}
        title={t.homeScene.settingsTitle}
        className={`min-h-[40px] min-w-[40px] px-2.5 sm:px-3 rounded-2xl inline-flex items-center justify-center gap-1.5 bg-[#FFFAED]/95 hover:bg-[#F5E1BA] border border-[#E9D4AE] text-[#382820] text-xs font-extrabold shadow-xs transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBC4C] ${
          open ? 'ring-2 ring-[#FFBC4C] border-[#D89B42]' : ''
        } ${className}`}
      >
        <SlidersHorizontal className="w-4 h-4 text-[#614337] flex-shrink-0" />
        {showLabel && <span className="hidden md:inline whitespace-nowrap">{t.homeScene.settingsLabel}</span>}
      </button>

      {/* Unified Language & Text Size Popover */}
      <div
        role="dialog"
        aria-label={t.homeScene.settingsTitle}
        aria-hidden={!open}
        className={`fixed sm:absolute top-[72px] sm:top-[calc(100%+10px)] right-3 sm:right-0 w-[calc(100vw-24px)] sm:w-80 max-w-sm bg-[#FFFAED]/95 backdrop-blur-lg border border-[#E9D4AE] rounded-3xl shadow-elevated p-4 text-[#382820] z-50 origin-top-right transition-all duration-150 ease-out motion-reduce:transition-none ${
          open
            ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
        }`}
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#E9D4AE] pb-2.5">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#614337]" />
              <h2 className="font-extrabold text-sm">{t.homeScene.settingsTitle}</h2>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.homeScene.closeLabel}
              className="p-1.5 rounded-xl hover:bg-[#F5E1BA] text-[#79513A] transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Language Selection */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#79513A]">
              {t.homeScene.languageHeading}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {langOptions.map(opt => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  className={`min-h-[42px] px-2 py-2 rounded-2xl text-xs font-extrabold border transition ${
                    language === opt.code
                      ? 'bg-[#FFBC4C] text-[#382820] border-[#D89B42] shadow-sm'
                      : 'bg-[#FFFDF7] text-[#614337] border-[#E9D4AE] hover:bg-[#F5E1BA]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Text Size Controls (A-, A, A+) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#79513A] flex items-center gap-1.5">
                <Type className="w-3.5 h-3.5" />
                <span>{t.homeScene.textSizeHeading}</span>
              </p>
              <span className="text-[11px] font-mono font-bold text-[#614337]">{deltaLabel}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={decreaseFontSize}
                disabled={fontSizeStep <= -MAX_STEPS}
                aria-label={t.header.fontDecrease}
                className="min-h-[42px] rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] hover:bg-[#FFBC4C] disabled:opacity-35 disabled:hover:bg-[#FFFDF7] disabled:cursor-not-allowed font-black text-sm text-[#382820] transition"
              >
                A-
              </button>
              <button
                type="button"
                onClick={resetFontSize}
                aria-label={t.header.fontReset}
                className={`min-h-[42px] rounded-2xl border font-black text-sm transition ${
                  fontSizeStep === 0
                    ? 'bg-[#81ae46]/20 border-[#81ae46]/45 text-[#24420A]'
                    : 'bg-[#F5E1BA] border-[#E9D4AE] text-[#382820] hover:bg-[#FFBC4C]'
                }`}
              >
                A
              </button>
              <button
                type="button"
                onClick={increaseFontSize}
                disabled={fontSizeStep >= MAX_STEPS}
                aria-label={t.header.fontIncrease}
                className="min-h-[42px] rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] hover:bg-[#FFBC4C] disabled:opacity-35 disabled:hover:bg-[#FFFDF7] disabled:cursor-not-allowed font-black text-sm text-[#382820] transition"
              >
                A+
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
