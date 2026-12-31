'use client';

import React from 'react';

export type SurabhiExpression =
  | 'idle'
  | 'welcome'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'concerned'
  | 'acknowledged';

interface SurabhiAvatarProps {
  expression?: SurabhiExpression;
  size?: 'sm' | 'md' | 'lg' | 'hero';
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Consistent Surabhi (indigenous Indian Gir cow) companion portrait.
 * Uses the rendered standalone illustration `/images/surabhi/surabhi-portrait.jpg`
 * everywhere (header, welcome bar, messages, voice mode, loading states) —
 * zero geometric SVG faces. Expressive state is communicated via subtle breathing,
 * soft warm glow, and audio-reactive rings while respecting reduced motion.
 */
export function SurabhiAvatar({
  expression = 'idle',
  size = 'md',
  reducedMotion = false,
  className = '',
}: SurabhiAvatarProps) {
  const isListening = expression === 'listening';
  const isSpeaking = expression === 'speaking';
  const isThinking = expression === 'thinking';
  const isConcerned = expression === 'concerned';
  const isAcknowledged = expression === 'acknowledged';

  const dimClass =
    size === 'sm'
      ? 'w-10 h-10'
      : size === 'md'
      ? 'w-13 h-13 w-[52px] h-[52px]'
      : size === 'lg'
      ? 'w-20 h-20'
      : 'w-40 h-40 sm:w-44 sm:h-44';

  const ringClass = isListening
    ? 'border-[#FFBD38] ring-4 ring-[#FFBD38]/45 shadow-[0_0_24px_rgba(255,189,56,0.5)]'
    : isSpeaking
    ? 'border-[#244735] ring-4 ring-[#DCE8CF] shadow-[0_0_22px_rgba(36,71,53,0.28)]'
    : isThinking
    ? 'border-[#FFBD38]/85 ring-2 ring-[#FFBD38]/35'
    : isConcerned
    ? 'border-[#B96839] ring-4 ring-[#B96839]/30 shadow-[0_0_20px_rgba(185,104,57,0.3)]'
    : isAcknowledged
    ? 'border-[#244735] ring-2 ring-[#DCE8CF]'
    : 'border-[#E6C993]';

  const showBreathing = !reducedMotion && !isConcerned;

  return (
    <div
      className={`relative inline-flex items-center justify-center flex-shrink-0 select-none ${dimClass} ${className}`}
      aria-label={`Surabhi companion — ${expression}`}
    >
      {/* Subtle audio-reactive pulsing halo for listening / speaking states */}
      {(isListening || isSpeaking) && !reducedMotion && (
        <span
          aria-hidden="true"
          className={`absolute -inset-1.5 rounded-full pointer-events-none ${
            isListening
              ? 'bg-[#FFBD38]/30 animate-ping'
              : 'bg-[#DCE8CF]/55 animate-pulse'
          }`}
        />
      )}

      {/* Soft warm inner aura on large / hero portraits */}
      {(size === 'lg' || size === 'hero') && (
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-gradient-to-b from-[#FFEFCC]/60 to-transparent blur-md pointer-events-none"
        />
      )}

      <div
        className={`relative w-full h-full rounded-full overflow-hidden bg-[#FFF8E8] border-2 shadow-sm transition-all duration-300 ${ringClass} ${
          showBreathing ? 'surabhi-breathe' : ''
        }`}
      >
        <img
          src="/images/surabhi/surabhi-portrait.jpg"
          alt="Surabhi, a gentle cream-white indigenous Indian Gir cow wearing a marigold necklace and brass bell"
          className={`w-full h-full object-cover object-[50%_38%] ${
            isSpeaking && !reducedMotion ? 'scale-[1.03] transition-transform duration-300' : 'scale-100 transition-transform duration-300'
          }`}
          draggable={false}
        />
      </div>

      {/* Tiny status dot on sm/md portraits during active voice states */}
      {(isListening || isSpeaking || isThinking) && size !== 'hero' && (
        <span
          aria-hidden="true"
          className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#FFF8E8] ${
            isListening
              ? 'bg-[#FFBD38]'
              : isSpeaking
              ? 'bg-[#244735]'
              : 'bg-[#B96839]'
          } ${!reducedMotion ? 'animate-pulse' : ''}`}
        />
      )}
    </div>
  );
}
