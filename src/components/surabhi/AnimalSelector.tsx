'use client';

import React, { useEffect, useState } from 'react';
import { Check, ChevronDown, ChevronUp, PlusCircle } from 'lucide-react';
import { offlineDB } from '@/lib/offline/db';
import { Cow } from '@/lib/types';

export type SelectedAnimalKind = 'cow' | 'bull' | 'bullock' | 'calf' | 'heifer';

export interface ActiveAnimalProfile {
  kind: SelectedAnimalKind;
  name?: string;
  breed?: string;
  age?: string;
  sex?: 'male' | 'female' | 'unknown';
  condition?: string;
  registeredId?: string;
}

interface AnimalSelectorProps {
  selectedAnimal: ActiveAnimalProfile | null;
  onSelectAnimal: (animal: ActiveAnimalProfile | null) => void;
}

const ANIMAL_CARDS: { kind: SelectedAnimalKind; label: string; defaultSex: 'male' | 'female' | 'unknown'; art: React.ReactNode }[] = [
  {
    kind: 'cow',
    label: 'Cow',
    defaultSex: 'female',
    art: (
      <svg viewBox="0 0 80 68" className="w-full h-full" aria-hidden="true">
        <rect width="80" height="68" fill="#F8EED8" />
        <path d="M26 24 Q14 12 18 6 Q24 6 26 16 Z" fill="#5D4435" />
        <path d="M54 24 Q66 12 62 6 Q56 6 54 16 Z" fill="#5D4435" />
        <path d="M24 28 Q12 36 12 52 Q18 56 24 48 Z" fill="#C97F4B" />
        <path d="M56 28 Q68 36 68 52 Q62 56 56 48 Z" fill="#C97F4B" />
        <path d="M24 26 Q28 14 40 14 Q52 14 56 26 Q58 44 48 56 Q40 62 32 56 Q22 44 24 26 Z" fill="#FFFDF6" stroke="#D7BD9A" strokeWidth="1.4" />
        <circle cx="33" cy="34" r="2.6" fill="#2A1D15" />
        <circle cx="47" cy="34" r="2.6" fill="#2A1D15" />
        <ellipse cx="40" cy="49" rx="9" ry="6" fill="#DFC0A8" />
        <circle cx="40" cy="24" r="1.6" fill="#D96A27" />
      </svg>
    ),
  },
  {
    kind: 'bull',
    label: 'Bull',
    defaultSex: 'male',
    art: (
      <svg viewBox="0 0 80 68" className="w-full h-full" aria-hidden="true">
        <rect width="80" height="68" fill="#EDE9DF" />
        {/* Muscular hump & shoulders */}
        <path d="M12 68 Q18 44 40 42 Q62 44 68 68 Z" fill="#C7C1B6" />
        <path d="M22 22 Q10 10 16 4 Q22 8 26 18 Z" fill="#463830" />
        <path d="M58 22 Q70 10 64 4 Q58 8 54 18 Z" fill="#463830" />
        <path d="M22 28 Q12 32 14 42 Q20 44 26 38 Z" fill="#9E9689" />
        <path d="M58 28 Q68 32 66 42 Q60 44 54 38 Z" fill="#9E9689" />
        <path d="M22 26 Q24 14 40 14 Q56 14 58 26 Q60 44 50 56 Q40 62 30 56 Q20 44 22 26 Z" fill="#D8D2C6" stroke="#8C8376" strokeWidth="1.4" />
        <circle cx="32" cy="34" r="2.5" fill="#231A15" />
        <circle cx="48" cy="34" r="2.5" fill="#231A15" />
        <ellipse cx="40" cy="49" rx="10" ry="6.5" fill="#5A4B42" />
      </svg>
    ),
  },
  {
    kind: 'calf',
    label: 'Calf',
    defaultSex: 'unknown',
    art: (
      <svg viewBox="0 0 80 68" className="w-full h-full" aria-hidden="true">
        <rect width="80" height="68" fill="#FAF0DA" />
        <path d="M22 30 Q10 30 12 40 Q18 44 26 38 Z" fill="#D6A678" />
        <path d="M58 30 Q70 30 68 40 Q62 44 54 38 Z" fill="#D6A678" />
        <path d="M24 28 Q26 18 40 18 Q54 18 56 28 Q58 46 48 56 Q40 60 32 56 Q22 46 24 28 Z" fill="#F9E8CC" stroke="#D1AE83" strokeWidth="1.4" />
        <circle cx="33" cy="36" r="3.2" fill="#2A1D15" />
        <circle cx="32" cy="34.8" r="1.1" fill="#fff" />
        <circle cx="47" cy="36" r="3.2" fill="#2A1D15" />
        <circle cx="46" cy="34.8" r="1.1" fill="#fff" />
        <ellipse cx="40" cy="50" rx="8" ry="5.5" fill="#E3BFA5" />
      </svg>
    ),
  },
  {
    kind: 'bullock',
    label: 'Bullock',
    defaultSex: 'male',
    art: (
      <svg viewBox="0 0 80 68" className="w-full h-full" aria-hidden="true">
        <rect width="80" height="68" fill="#F2EDE1" />
        <path d="M24 22 Q12 10 18 6 Q24 10 28 18 Z" fill="#5D4B3E" />
        <path d="M56 22 Q68 10 62 6 Q56 10 52 18 Z" fill="#5D4B3E" />
        <path d="M23 26 Q25 15 40 15 Q55 15 57 26 Q58 44 48 55 Q40 60 32 55 Q22 44 23 26 Z" fill="#EEE7D7" stroke="#A89C87" strokeWidth="1.4" />
        <path d="M24 44 Q40 50 56 44" fill="none" stroke="#B96839" strokeWidth="2.5" />
        <circle cx="33" cy="33" r="2.5" fill="#261B15" />
        <circle cx="47" cy="33" r="2.5" fill="#261B15" />
        <ellipse cx="40" cy="49" rx="9" ry="5.5" fill="#7D6B5D" />
      </svg>
    ),
  },
  {
    kind: 'heifer',
    label: 'Heifer',
    defaultSex: 'female',
    art: (
      <svg viewBox="0 0 80 68" className="w-full h-full" aria-hidden="true">
        <rect width="80" height="68" fill="#FBF1DD" />
        <path d="M28 24 Q20 14 24 12 Q28 14 30 20 Z" fill="#7B5B44" />
        <path d="M52 24 Q60 14 56 12 Q52 14 50 20 Z" fill="#7B5B44" />
        <path d="M24 30 Q14 34 15 46 Q21 48 26 40 Z" fill="#D9A372" />
        <path d="M56 30 Q66 34 65 46 Q59 48 54 40 Z" fill="#D9A372" />
        <path d="M25 27 Q28 16 40 16 Q52 16 55 27 Q56 45 47 56 Q40 60 33 56 Q24 45 25 27 Z" fill="#FFF7E8" stroke="#D8B690" strokeWidth="1.4" />
        <circle cx="33" cy="35" r="2.7" fill="#2A1D15" />
        <circle cx="47" cy="35" r="2.7" fill="#2A1D15" />
        <ellipse cx="40" cy="49" rx="8.5" ry="5.5" fill="#E3BCA0" />
      </svg>
    ),
  },
];

export function AnimalSelector({ selectedAnimal, onSelectAnimal }: AnimalSelectorProps) {
  const [myCows, setMyCows] = useState<Cow[]>([]);
  const [showMoreKinds, setShowMoreKinds] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    let active = true;
    offlineDB.cows
      .toArray()
      .then(list => {
        if (active) setMyCows(list);
      })
      .catch(() => {
        // Empty DB handled gracefully with zero fake records
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleCards = showMoreKinds ? ANIMAL_CARDS : ANIMAL_CARDS.slice(0, 3);

  const handleCardPick = (kind: SelectedAnimalKind, defaultSex: 'male' | 'female' | 'unknown') => {
    if (selectedAnimal?.kind === kind && !selectedAnimal.registeredId) {
      onSelectAnimal(null);
      return;
    }
    onSelectAnimal({
      kind,
      sex: defaultSex,
      name: '',
      breed: '',
      age: '',
      condition: '',
    });
    setShowDetails(true);
  };

  const handlePickRegistered = (cow: Cow) => {
    const mappedKind: SelectedAnimalKind =
      cow.gender === 'bull' ? 'bull' : cow.gender === 'heifer' ? 'heifer' : cow.gender === 'calf' ? 'calf' : 'cow';
    onSelectAnimal({
      kind: mappedKind,
      name: cow.name,
      breed: cow.breed,
      age: cow.age_years ? `${cow.age_years} yrs` : '',
      sex: mappedKind === 'bull' ? 'male' : mappedKind === 'cow' || mappedKind === 'heifer' ? 'female' : 'unknown',
      registeredId: cow.id,
    });
    setShowDetails(true);
  };

  return (
    <div className="rounded-[24px] bg-[#FFFDF7] border border-[#E6D6B8] p-4 shadow-[0_8px_24px_-12px_rgba(23,59,41,0.16)] space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-subheading text-base text-[#173B29]">
          Who are we caring for?
        </h3>
        <button
          type="button"
          onClick={() => setShowMoreKinds(v => !v)}
          className="text-[11px] font-bold text-[#B96839] hover:text-[#8E4B23] inline-flex items-center gap-0.5"
        >
          {showMoreKinds ? (
            <>Less <ChevronUp className="w-3.5 h-3.5" /></>
          ) : (
            <>+ Bullock / Heifer <ChevronDown className="w-3.5 h-3.5" /></>
          )}
        </button>
      </div>

      {/* Illustrated Animal Cards */}
      <div className="grid grid-cols-3 gap-2">
        {visibleCards.map(card => {
          const active = selectedAnimal?.kind === card.kind && !selectedAnimal.registeredId;
          return (
            <button
              key={card.kind}
              type="button"
              onClick={() => handleCardPick(card.kind, card.defaultSex)}
              className={`group relative rounded-2xl overflow-hidden border transition-all text-center ${
                active
                  ? 'border-[#244735] ring-2 ring-[#FFBD38]/70 bg-[#DCE8CF]/60'
                  : 'border-[#E7D8B8] bg-[#FFF8E8] hover:border-[#B96839]'
              }`}
            >
              <div className="aspect-[1.15/1] w-full overflow-hidden">
                <div className="w-full h-full group-hover:scale-105 transition-transform">
                  {card.art}
                </div>
              </div>
              <div className="py-1 text-xs font-bold text-[#173B29] flex items-center justify-center gap-1">
                {active && <Check className="w-3 h-3 text-[#244735]" />}
                <span>{card.label}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Registered My Cows selector (real offlineDB only, empty DB handled cleanly) */}
      {myCows.length > 0 && (
        <div className="pt-2 border-t border-[#ECE0C6] space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#5B6B5C]">
            From My Cows
          </p>
          <div className="flex flex-wrap gap-1.5">
            {myCows.slice(0, 6).map(cow => {
              const active = selectedAnimal?.registeredId === cow.id;
              return (
                <button
                  key={cow.id}
                  type="button"
                  onClick={() => handlePickRegistered(cow)}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border transition ${
                    active
                      ? 'bg-[#244735] text-[#FFF8E8] border-[#173B29]'
                      : 'bg-[#FFF8E8] text-[#244735] border-[#DFCFAF] hover:bg-[#DCE8CF]'
                  }`}
                >
                  {cow.name} {cow.breed ? `· ${cow.breed}` : ''}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Progressive optional details form */}
      {selectedAnimal && (
        <div className="pt-2 border-t border-[#ECE0C6] space-y-2">
          <button
            type="button"
            onClick={() => setShowDetails(v => !v)}
            className="w-full flex items-center justify-between text-xs font-bold text-[#244735]"
          >
            <span className="inline-flex items-center gap-1">
              <PlusCircle className="w-3.5 h-3.5 text-[#B96839]" />
              Details for {selectedAnimal.name || selectedAnimal.kind}
            </span>
            {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showDetails && (
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Name (optional)"
                value={selectedAnimal.name || ''}
                onChange={e => onSelectAnimal({ ...selectedAnimal, name: e.target.value })}
                className="px-2.5 py-1.5 rounded-xl bg-[#FFF8E8] border border-[#E2D4B7] text-xs text-[#173B29] focus:outline-none focus:ring-2 focus:ring-[#FFBD38]"
              />
              <input
                type="text"
                placeholder="Breed (e.g. Gir)"
                value={selectedAnimal.breed || ''}
                onChange={e => onSelectAnimal({ ...selectedAnimal, breed: e.target.value })}
                className="px-2.5 py-1.5 rounded-xl bg-[#FFF8E8] border border-[#E2D4B7] text-xs text-[#173B29] focus:outline-none focus:ring-2 focus:ring-[#FFBD38]"
              />
              <input
                type="text"
                placeholder="Age (e.g. 18 months)"
                value={selectedAnimal.age || ''}
                onChange={e => onSelectAnimal({ ...selectedAnimal, age: e.target.value })}
                className="px-2.5 py-1.5 rounded-xl bg-[#FFF8E8] border border-[#E2D4B7] text-xs text-[#173B29] focus:outline-none focus:ring-2 focus:ring-[#FFBD38]"
              />
              {selectedAnimal.kind === 'calf' ? (
                <select
                  value={selectedAnimal.sex || 'unknown'}
                  onChange={e => onSelectAnimal({ ...selectedAnimal, sex: e.target.value as 'male' | 'female' | 'unknown' })}
                  className="px-2 py-1.5 rounded-xl bg-[#FFF8E8] border border-[#E2D4B7] text-xs text-[#173B29] focus:outline-none focus:ring-2 focus:ring-[#FFBD38]"
                >
                  <option value="unknown">Sex: Unknown</option>
                  <option value="male">Male (Bull calf)</option>
                  <option value="female">Female calf</option>
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="Condition (optional)"
                  value={selectedAnimal.condition || ''}
                  onChange={e => onSelectAnimal({ ...selectedAnimal, condition: e.target.value })}
                  className="px-2.5 py-1.5 rounded-xl bg-[#FFF8E8] border border-[#E2D4B7] text-xs text-[#173B29] focus:outline-none focus:ring-2 focus:ring-[#FFBD38]"
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
