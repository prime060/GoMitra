'use client';

import React, { useState } from 'react';
import { X, Crosshair } from 'lucide-react';

export type BodyMapAnimalKind = 'cow' | 'bull' | 'bullock' | 'calf' | 'heifer';

interface CattleBodyMapProps {
  animalKind: BodyMapAnimalKind;
  animalSex?: 'male' | 'female' | 'unknown';
  onSelectBodyPart: (partLabel: string, prompt: string) => void;
  onClose?: () => void;
}

interface BodyPartPin {
  id: string;
  label: string;
  x: string;
  y: string;
  femaleOnly?: boolean;
}

const BODY_PINS: BodyPartPin[] = [
  { id: 'horns', label: 'Horns', x: '24%', y: '13%' },
  { id: 'eyes', label: 'Eyes', x: '19%', y: '24%' },
  { id: 'ears', label: 'Ears', x: '28%', y: '27%' },
  { id: 'mouth', label: 'Mouth', x: '13%', y: '37%' },
  { id: 'neck', label: 'Neck', x: '31%', y: '39%' },
  { id: 'skin', label: 'Skin', x: '58%', y: '29%' },
  { id: 'abdomen', label: 'Abdomen', x: '57%', y: '49%' },
  { id: 'udder', label: 'Udder', x: '71%', y: '63%', femaleOnly: true },
  { id: 'legs', label: 'Legs', x: '39%', y: '69%' },
  { id: 'hooves', label: 'Hooves', x: '41%', y: '89%' },
  { id: 'tail', label: 'Tail', x: '86%', y: '56%' },
];

/**
 * Interactive "Show Surabhi where it hurts" body map.
 * Uses our bespoke anatomically accurate side-profile cow illustration (`bodymap-cow.jpg`)
 * for female/cow/heifer/calf, and a clean male-appropriate anatomical SVG profile (no udder)
 * for bull/bullock/male calf. Selecting a part helps describe symptoms — never implies a diagnosis.
 */
export function CattleBodyMap({
  animalKind,
  animalSex,
  onSelectBodyPart,
  onClose,
}: CattleBodyMapProps) {
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const isMale =
    animalSex === 'male' || animalKind === 'bull' || animalKind === 'bullock';
  const pins = BODY_PINS.filter(p => !p.femaleOnly || !isMale);

  const handlePick = (part: BodyPartPin) => {
    setSelectedPart(part.id);
    const label = animalKind === 'calf' && animalSex === 'male' ? 'bull calf' : animalKind;
    const prompt = `I noticed an issue around my ${label}'s ${part.label.toLowerCase()}. What simple signs should I check and tell a vet?`;
    onSelectBodyPart(part.label, prompt);
  };

  return (
    <div className="rounded-[24px] bg-[#FFFDF7] border border-[#E6D6B8] p-4 shadow-[0_10px_28px_-12px_rgba(23,59,41,0.2)] space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-subheading text-base text-[#173B29] flex items-center gap-1.5">
            <Crosshair className="w-4 h-4 text-[#B96839]" />
            Show Surabhi where it hurts
          </h3>
          <p className="text-[11px] text-[#5B6B5C]">
            Tap a body part ({isMale ? 'male anatomy' : 'female anatomy'}) to help describe what you see — not a diagnosis.
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close body map"
            className="p-1.5 rounded-full hover:bg-[#F5EBD4] text-[#244735]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Interactive Anatomical Canvas */}
      <div className="relative rounded-2xl overflow-hidden bg-[#FFF8E8] border border-[#E7D8B8] aspect-[1.5/1]">
        {isMale ? (
          /* Clean male bull/bullock anatomical side-profile (NO udder) */
          <svg viewBox="0 0 600 400" className="w-full h-full" role="img" aria-label="Bull side-profile body map">
            <rect width="600" height="400" fill="#FFF8E8" />
            {/* Legs */}
            <rect x="200" y="232" width="26" height="118" rx="10" fill="#DDD7CB" stroke="#9B9283" strokeWidth="2" />
            <rect x="234" y="236" width="24" height="114" rx="10" fill="#CEC7B9" stroke="#9B9283" strokeWidth="2" />
            <rect x="424" y="232" width="26" height="118" rx="10" fill="#CEC7B9" stroke="#9B9283" strokeWidth="2" />
            <rect x="454" y="236" width="26" height="114" rx="10" fill="#DDD7CB" stroke="#9B9283" strokeWidth="2" />
            {/* Hooves */}
            <path d="M198 348 L228 348 L226 364 L194 364 Z" fill="#5B4D42" />
            <path d="M232 348 L260 348 L258 364 L228 364 Z" fill="#5B4D42" />
            <path d="M422 348 L452 348 L450 364 L418 364 Z" fill="#5B4D42" />
            <path d="M452 348 L482 348 L480 364 L448 364 Z" fill="#5B4D42" />
            {/* Tail */}
            <path d="M498 140 Q522 180 518 286" fill="none" stroke="#B7AEA0" strokeWidth="10" strokeLinecap="round" />
            <ellipse cx="518" cy="296" rx="9" ry="18" fill="#5E5246" />
            {/* Body + muscular shoulder + hump */}
            <path d="M150 138 Q190 96 248 94 Q276 58 312 88 Q364 114 470 118 Q506 124 504 176 Q498 238 456 246 L236 246 Q180 250 150 198 Z" fill="#E6E0D3" stroke="#9B9283" strokeWidth="2.5" />
            {/* Neck & dewlap */}
            <path d="M128 118 Q170 100 198 134 Q188 214 148 218 Q132 184 128 118 Z" fill="#DFD9CB" stroke="#9B9283" strokeWidth="2" />
            {/* Head */}
            <path d="M72 140 Q88 92 134 86 Q156 96 154 132 Q132 162 84 166 Q68 164 72 140 Z" fill="#E8E2D6" stroke="#9B9283" strokeWidth="2.2" />
            {/* Upright curved horns */}
            <path d="M126 86 Q114 54 126 36 Q136 38 136 60 Q138 76 142 86 Z" fill="#5A4B40" />
            <path d="M144 88 Q162 56 174 44 Q174 56 164 74 Q156 86 150 92 Z" fill="#6F5D4F" />
            {/* Ear */}
            <path d="M146 102 Q178 106 176 132 Q158 132 144 118 Z" fill="#CFC6B7" stroke="#8C8376" strokeWidth="1.5" />
            {/* Eye & muzzle */}
            <circle cx="114" cy="112" r="5" fill="#2A1F18" />
            <ellipse cx="78" cy="150" rx="11" ry="12" fill="#5E4F45" />
          </svg>
        ) : (
          /* Our bespoke high-resolution anatomically accurate Gir cow illustration */
          <img
            src="/images/surabhi/bodymap-cow.jpg"
            alt="Cow side-profile body map illustration"
            className="w-full h-full object-contain"
          />
        )}

        {/* Interactive Hotspot Pins */}
        {pins.map(pin => {
          const active = selectedPart === pin.id;
          return (
            <button
              key={pin.id}
              type="button"
              onClick={() => handlePick(pin)}
              style={{ left: pin.x, top: pin.y }}
              aria-label={`Select ${pin.label}`}
              className={`-translate-x-1/2 -translate-y-1/2 absolute w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 flex items-center justify-center transition-all shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBD38] ${
                active
                  ? 'bg-[#B96839] border-white scale-115 ring-4 ring-[#FFBD38]/55'
                  : 'bg-[#244735]/85 hover:bg-[#B96839] border-[#FFF8E8] hover:scale-110'
              }`}
              title={pin.label}
            >
              <span className="w-2 h-2 rounded-full bg-[#FFBD38]" />
            </button>
          );
        })}
      </div>

      {/* Quick chip selector mirroring pins for effortless mobile tapping */}
      <div className="flex flex-wrap gap-1.5">
        {pins.map(pin => (
          <button
            key={pin.id}
            type="button"
            onClick={() => handlePick(pin)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
              selectedPart === pin.id
                ? 'bg-[#244735] text-[#FFF8E8] border-[#173B29]'
                : 'bg-[#FFF8E8] hover:bg-[#DCE8CF] text-[#244735] border-[#DFCFAF]'
            }`}
          >
            {pin.label}
          </button>
        ))}
      </div>
    </div>
  );
}
