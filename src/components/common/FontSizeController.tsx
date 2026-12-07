'use client';

import React from 'react';
import { useApp } from '@/lib/context/AppContext';

export const MAX_STEPS = 3;
export const STEP_DELTA_PX = 2;

interface FontSizeControllerProps {
  className?: string;
}

export function FontSizeController({ className = '' }: FontSizeControllerProps) {
  const { t, fontSizeStep, increaseFontSize, decreaseFontSize, resetFontSize } = useApp();

  // Pixel delta calculation: step * 2px
  const deltaPx = fontSizeStep * STEP_DELTA_PX;
  const deltaDisplay = deltaPx > 0 ? `+${deltaPx}px` : deltaPx < 0 ? `${deltaPx}px` : '0px';

  return (
    <div
      className={`inline-flex items-center bg-[#F5E1BA] p-0.5 rounded-xl border border-[#E9D4AE] shadow-xs select-none ${className}`}
      role="group"
      aria-label={t.header.fontControllerLabel}
      title={`${t.header.fontStepLabel}: ${deltaDisplay} (${fontSizeStep > 0 ? `+${fontSizeStep}` : fontSizeStep} / ${MAX_STEPS} ${t.header.fontStepsOf})`}
    >
      {/* Decrease Button (-2px per click, max -3 steps / -6px) */}
      <button
        type="button"
        onClick={decreaseFontSize}
        disabled={fontSizeStep <= -MAX_STEPS}
        className="px-2 py-1 text-xs font-black rounded-lg text-[#614337] hover:bg-[#FFBC4C] active:scale-95 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition flex items-center justify-center leading-none"
        title={t.header.fontDecrease}
        aria-label={t.header.fontDecrease}
      >
        <span className="text-[10px] font-bold mr-0.5">A</span>
        <span className="text-xs font-black">-</span>
      </button>

      {/* Current Step / Reset Trigger */}
      <button
        type="button"
        onClick={resetFontSize}
        className="px-1.5 py-0.5 text-[10px] font-mono font-extrabold text-[#79513A] hover:text-[#382820] hover:bg-[#E9D4AE]/50 rounded transition"
        title={`${t.header.fontCurrentPrefix}: ${deltaDisplay} (${t.header.fontReset})`}
        aria-label={`${t.header.fontCurrentPrefix}: ${deltaDisplay}. ${t.header.fontReset}`}
      >
        {fontSizeStep === 0 ? 'A' : deltaDisplay}
      </button>

      {/* Increase Button (+2px per click, max +3 steps / +6px) */}
      <button
        type="button"
        onClick={increaseFontSize}
        disabled={fontSizeStep >= MAX_STEPS}
        className="px-2 py-1 text-xs font-black rounded-lg text-[#614337] hover:bg-[#FFBC4C] active:scale-95 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition flex items-center justify-center leading-none"
        title={t.header.fontIncrease}
        aria-label={t.header.fontIncrease}
      >
        <span className="text-[10px] font-bold mr-0.5">A</span>
        <span className="text-xs font-black">+</span>
      </button>
    </div>
  );
}
