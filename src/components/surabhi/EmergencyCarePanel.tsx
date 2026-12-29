'use client';

import React from 'react';
import { AlertTriangle, PhoneCall, ShieldAlert } from 'lucide-react';

interface EmergencyCarePanelProps {
  title: string;
  hotline?: '112' | '1962';
  animalLabel?: string;
}

/**
 * Calm, high-contrast, focused emergency header shown inside urgent consultations.
 * Decorative animations are intentionally suppressed. Never playful or gamified.
 */
export function EmergencyCarePanel({
  title,
  hotline = '1962',
  animalLabel,
}: EmergencyCarePanelProps) {
  const isHumanDanger = hotline === '112';

  return (
    <div
      role="alert"
      className={`rounded-2xl p-3.5 border-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 ${
        isHumanDanger
          ? 'bg-[#FCECE9] border-[#B43D2C] text-[#6E1F14]'
          : 'bg-[#FFF1EA] border-[#B96839] text-[#5C2B12]'
      }`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        {isHumanDanger ? (
          <ShieldAlert className="w-5 h-5 text-[#B43D2C] flex-shrink-0 mt-0.5" />
        ) : (
          <AlertTriangle className="w-5 h-5 text-[#B96839] flex-shrink-0 mt-0.5" />
        )}
        <div className="min-w-0">
          <p className="font-subheading text-xs sm:text-sm leading-snug">{title}</p>
          <p className="text-[11px] opacity-90 mt-0.5">
            {isHumanDanger
              ? 'Protect people first behind a secure barrier. Do not restrain the animal yourself.'
              : `Urgent veterinary attention advised${animalLabel ? ` for ${animalLabel}` : ''}. Do not force liquids or medicines.`}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {isHumanDanger && (
          <a
            href="tel:112"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#B43D2C] hover:bg-[#922F21] text-white text-xs font-bold shadow-xs"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Call 112</span>
          </a>
        )}
        <a
          href="tel:1962"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFDF7] hover:bg-[#F5E1BA] text-[#78281F] border border-[#D49D88] text-xs font-bold shadow-xs"
        >
          <PhoneCall className="w-3.5 h-3.5 text-[#B43D2C]" />
          <span>Vet 1962</span>
        </a>
      </div>
    </div>
  );
}
