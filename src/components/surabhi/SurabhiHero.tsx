'use client';

import React from 'react';
import { Mic, MicOff, Sun, Sunrise, Sunset, Moon } from 'lucide-react';
import { EnvironmentalScene, TimeOfDay } from './EnvironmentalScene';
import { SurabhiAvatar, SurabhiExpression } from './SurabhiAvatar';

interface SurabhiHeroProps {
  timeOfDay: TimeOfDay;
  onCycleTimeOfDay: () => void;
  expression: SurabhiExpression;
  isListening: boolean;
  onTalkToSurabhi: () => void;
  compact: boolean;
  isEmergency: boolean;
  reducedMotion: boolean;
  greetingHeading: string;
  subheading: string;
  supportingLine: string;
  talkLabel: string;
  listeningLabel: string;
}

const TIME_META: Record<TimeOfDay, { label: string; Icon: React.ComponentType<{ className?: string }> }> = {
  morning: { label: 'Morning', Icon: Sunrise },
  afternoon: { label: 'Afternoon', Icon: Sun },
  evening: { label: 'Evening', Icon: Sunset },
  night: { label: 'Night', Icon: Moon },
};

export function SurabhiHero({
  timeOfDay,
  onCycleTimeOfDay,
  expression,
  isListening,
  onTalkToSurabhi,
  compact,
  isEmergency,
  reducedMotion,
  greetingHeading,
  subheading,
  supportingLine,
  talkLabel,
  listeningLabel,
}: SurabhiHeroProps) {
  const isNight = timeOfDay === 'night';
  const TimeIcon = TIME_META[timeOfDay].Icon;

  return (
    <EnvironmentalScene
      timeOfDay={timeOfDay}
      reducedMotion={reducedMotion}
      isEmergency={isEmergency}
      compact={compact}
    >
      {/* Time-of-day preview chip — positioned cleanly clear of compact avatar; high-contrast in Night mode */}
      <button
        type="button"
        onClick={onCycleTimeOfDay}
        title="Switch Gośālā time of day"
        className={`absolute z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold backdrop-blur-md border shadow-xs transition ${
          compact ? 'top-2.5 right-3' : 'top-3 left-3'
        } ${
          isNight
            ? 'bg-[#173B29]/95 text-[#FFF8E8] border-[#9CB8C0]/70 hover:bg-[#244735]'
            : 'bg-[#FFF8E8]/92 text-[#173B29] border-[#DFCFAF] hover:bg-[#FFF8E8]'
        }`}
      >
        <TimeIcon className="w-3.5 h-3.5 text-[#FFBD38]" />
        <span>{TIME_META[timeOfDay].label}</span>
      </button>

      {/* Expression status chip when listening/thinking/speaking */}
      {(expression === 'listening' || expression === 'thinking' || expression === 'speaking') && (
        <div className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#244735]/90 text-[#FFF8E8] text-[11px] font-bold backdrop-blur-md border border-[#FFBD38]/50">
          <span
            className={`w-2 h-2 rounded-full ${
              expression === 'listening'
                ? 'bg-[#FFBD38] animate-ping'
                : 'bg-[#DCE8CF] animate-pulse'
            }`}
          />
          <span className="capitalize">{expression}...</span>
        </div>
      )}

      {compact ? (
        /* Smooth compact sanctuary strip once a conversation is active */
        <div className="px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 min-h-[112px]">
          <div className="flex items-center gap-3 min-w-0">
            <SurabhiAvatar expression={expression} size="md" reducedMotion={reducedMotion} />
            <div className="min-w-0">
              <h1
                className={`font-serif text-lg sm:text-xl tracking-tight leading-tight truncate ${
                  isNight ? 'text-[#FFF8E8]' : 'text-[#173B29]'
                }`}
              >
                {greetingHeading}
              </h1>
              <p
                className={`text-xs sm:text-sm truncate mt-0.5 ${
                  isNight ? 'text-[#DCE8CF]' : 'text-[#244735]'
                }`}
              >
                {subheading}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onTalkToSurabhi}
            className={`flex-shrink-0 mr-24 sm:mr-28 inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-md transition active:scale-95 ${
              isListening
                ? 'bg-[#C0392B] text-white ring-4 ring-red-300/60'
                : 'bg-[#244735] hover:bg-[#173B29] text-[#FFF8E8]'
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-[#FFBD38]" />}
            <span className="hidden sm:inline">{isListening ? listeningLabel : talkLabel}</span>
          </button>
        </div>
      ) : (
        /* Full welcoming Gośālā hero — painted Surabhi stays unobstructed on the right! */
        <div className="px-5 sm:px-8 py-12 sm:py-14 lg:py-16 flex flex-col items-center justify-center md:items-center md:pr-[26%] lg:pr-[22%] text-center min-h-[250px] sm:min-h-[285px] lg:min-h-[315px]">
          <div className="max-w-lg space-y-2.5 z-10">
            <h1
              className={`font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] tracking-tight ${
                isNight
                  ? 'text-[#FFF8E8] drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]'
                  : 'text-[#173B29] drop-shadow-[0_1px_4px_rgba(255,252,240,0.9)]'
              }`}
            >
              <span className="relative inline-block">
                {greetingHeading}
                {/* Hand-drawn marigold gold underline accent */}
                <svg
                  viewBox="0 0 220 14"
                  className="w-3/4 h-3 mx-auto -mt-0.5 text-[#FFBD38]"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 10 Q95 2 214 8"
                    stroke="currentColor"
                    strokeWidth="4.8"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </span>
            </h1>

            <p
              className={`font-subheading text-base sm:text-lg lg:text-xl leading-snug ${
                isNight
                  ? 'text-[#EAF3DF] drop-shadow-[0_1px_8px_rgba(0,0,0,0.5)]'
                  : 'text-[#173B29]'
              }`}
            >
              {subheading}
            </p>

            <p
              className={`text-xs sm:text-sm italic ${
                isNight ? 'text-[#DCE8CF]/95' : 'text-[#244735]'
              }`}
            >
              {supportingLine}
            </p>

            <div className="pt-2.5 flex justify-center">
              <button
                type="button"
                onClick={onTalkToSurabhi}
                className={`inline-flex items-center gap-2.5 px-6 sm:px-7 py-3 rounded-full text-sm sm:text-base font-bold shadow-[0_6px_18px_-4px_rgba(23,59,41,0.5)] transition transform hover:-translate-y-0.5 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FFBD38]/60 ${
                  isListening
                    ? 'bg-[#C0392B] hover:bg-[#A93226] text-white ring-4 ring-red-200/70'
                    : 'bg-[#244735] hover:bg-[#173B29] text-[#FFF8E8]'
                }`}
              >
                {isListening ? (
                  <MicOff className="w-5 h-5" />
                ) : (
                  <Mic className="w-5 h-5 text-[#FFBD38]" />
                )}
                <span>{isListening ? listeningLabel : talkLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </EnvironmentalScene>
  );
}
