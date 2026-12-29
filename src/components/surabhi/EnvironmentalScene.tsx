'use client';

import React from 'react';

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

export function detectLocalTimeOfDay(): TimeOfDay {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 20) return 'evening';
  return 'night';
}

interface EnvironmentalSceneProps {
  timeOfDay: TimeOfDay;
  reducedMotion?: boolean;
  isEmergency?: boolean;
  compact?: boolean;
  children: React.ReactNode;
}

const SCENE_CONFIG: Record<TimeOfDay, { src: string; tint: string; mist: string; filter: string }> = {
  morning: {
    src: '/images/surabhi/hero-afternoon.jpg',
    tint: 'linear-gradient(120deg, rgba(255,244,200,0.44) 0%, rgba(255,236,178,0.22) 48%, rgba(255,214,130,0.10) 100%)',
    mist: 'radial-gradient(ellipse at 44% 48%, rgba(255,250,234,0.82) 0%, rgba(255,248,228,0.42) 48%, rgba(255,248,228,0) 76%)',
    filter: 'brightness(1.04) saturate(1.12) contrast(1.02)',
  },
  afternoon: {
    src: '/images/surabhi/hero-afternoon.jpg',
    tint: 'linear-gradient(120deg, rgba(244,250,236,0.16) 0%, rgba(255,251,238,0.08) 50%, rgba(180,210,175,0.04) 100%)',
    mist: 'radial-gradient(ellipse at 44% 48%, rgba(255,252,242,0.82) 0%, rgba(255,250,235,0.42) 48%, rgba(255,248,228,0) 76%)',
    filter: 'brightness(1.02) saturate(1.06) contrast(1.02)',
  },
  evening: {
    src: '/images/surabhi/hero-afternoon.jpg',
    tint: 'linear-gradient(120deg, rgba(255,198,130,0.42) 0%, rgba(235,148,88,0.30) 52%, rgba(130,72,56,0.28) 100%)',
    mist: 'radial-gradient(ellipse at 44% 48%, rgba(255,242,216,0.78) 0%, rgba(255,224,180,0.38) 50%, rgba(255,224,180,0) 76%)',
    filter: 'brightness(0.95) saturate(1.18) sepia(0.22)',
  },
  night: {
    src: '/images/surabhi/hero-night.jpg',
    tint: 'linear-gradient(120deg, rgba(15,32,46,0.24) 0%, rgba(18,38,52,0.14) 55%, rgba(12,24,36,0.18) 100%)',
    mist: 'radial-gradient(ellipse at 44% 48%, rgba(18,36,52,0.62) 0%, rgba(18,36,52,0.26) 50%, rgba(18,36,52,0) 78%)',
    filter: 'brightness(1.02) contrast(1.04)',
  },
};

/**
 * Dynamic Gośālā hero scene powered by bespoke pixel-aligned stylised 3D paintings
 * (`hero-afternoon.jpg` tinted for morning/afternoon/evening, and `hero-night.jpg` for night).
 * Includes lightweight sunbeams, evening lamps, drifting pollen motes, birds, and butterflies.
 * Automatically disables decorative motion when reducedMotion or isEmergency is active.
 */
export function EnvironmentalScene({
  timeOfDay,
  reducedMotion = false,
  isEmergency = false,
  compact = false,
  children,
}: EnvironmentalSceneProps) {
  const cfg = SCENE_CONFIG[timeOfDay];
  const animate = !reducedMotion && !isEmergency;

  return (
    <div
      className={`relative overflow-hidden rounded-[26px] border transition-all duration-500 ease-out shadow-[0_12px_36px_-14px_rgba(23,59,41,0.26)] ${
        timeOfDay === 'night'
          ? 'border-[#3A566B] bg-[#0F202E]'
          : 'border-[#E6D6B8] bg-[#FFF8E8]'
      } ${compact ? 'min-h-[112px]' : 'min-h-[250px] sm:min-h-[285px] lg:min-h-[315px]'}`}
    >
      {/* Real painterly Gośālā base illustration (Surabhi rests naturally in right foreground) */}
      <img
        src={cfg.src}
        alt="Traditional Indian Gośālā sanctuary with Surabhi resting peacefully beneath a neem tree"
        className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
          compact ? 'object-[center_76%]' : 'object-[center_58%]'
        }`}
        style={{ filter: cfg.filter }}
      />

      {/* Dynamic time-of-day wash */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-700"
        style={{ background: cfg.tint }}
      />

      {/* Luminous mist pocket behind center-left headline so text stays razor-crisp */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: cfg.mist }}
      />

      {/* Warm golden sunrise/sunset ray glow */}
      {(timeOfDay === 'morning' || timeOfDay === 'evening') && !isEmergency && (
        <div
          className={`absolute -top-20 left-[34%] w-80 h-80 rounded-full pointer-events-none blur-3xl ${
            timeOfDay === 'morning' ? 'bg-[#FFE79A]/50' : 'bg-[#FF9F4A]/40'
          }`}
        />
      )}

      {/* Soft lantern glow in the cattle shed during evening */}
      {timeOfDay === 'evening' && !isEmergency && (
        <span className="absolute left-[19%] top-[44%] w-9 h-9 rounded-full bg-[#FFBD38]/75 blur-[10px] pointer-events-none" />
      )}

      {/* Lightweight drifting pollen, birds & butterfly (suppressed on emergency or reducedMotion) */}
      {animate && !compact && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          {[
            ['26%', '34%', '0s'], ['42%', '62%', '1.3s'], ['58%', '46%', '2.5s'],
            ['68%', '28%', '0.9s'], ['76%', '64%', '1.9s'],
          ].map(([left, top, delay], idx) => (
            <span
              key={idx}
              className="surabhi-pollen absolute w-1.5 h-1.5 rounded-full bg-[#FFE99E]/85"
              style={{ left, top, animationDelay: delay }}
            />
          ))}

          {timeOfDay !== 'night' && (
            <>
              <svg
                viewBox="0 0 80 28"
                className="surabhi-birds absolute top-7 left-[46%] w-16 h-6 text-[#244735]/45"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M6 16 Q12 9 18 16 Q24 9 30 16" />
                <path d="M44 11 Q49 6 54 11 Q59 6 64 11" />
              </svg>
              <span className="surabhi-butterfly absolute right-[34%] bottom-[26%] text-sm opacity-80">
                🦋
              </span>
            </>
          )}
        </div>
      )}

      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
