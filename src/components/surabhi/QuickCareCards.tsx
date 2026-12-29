'use client';

import React from 'react';
import { ChevronRight } from 'lucide-react';

interface QuickCareCardsProps {
  onSelectCard: (prompt: string) => void;
  animalContextLabel?: string;
}

const CARDS = [
  {
    id: 'health',
    title: 'Health check',
    subtitle: 'Symptoms & care',
    prompt: (animal: string) => `I would like to do a health check for my ${animal}. What signs should I observe first?`,
    art: (
      <svg viewBox="0 0 180 140" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="hcCloth" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#CE6B3B" />
            <stop offset="100%" stopColor="#9C4321" />
          </linearGradient>
        </defs>
        <rect width="180" height="140" fill="#FBF1DD" />
        {/* Folded traditional terracotta cloth */}
        <path d="M36 96 L94 64 L148 88 L90 120 Z" fill="url(#hcCloth)" />
        <path d="M36 96 L90 120 L90 128 L36 104 Z" fill="#813418" />
        <path d="M90 120 L148 88 L148 96 L90 128 Z" fill="#A64B24" />
        <path d="M46 95 L98 67 M58 100 L110 72 M70 105 L122 77" stroke="#FFBD38" strokeWidth="1.4" opacity="0.55" />
        {/* Brass & dark green stethoscope */}
        <path d="M62 42 C52 68 88 86 106 72 C122 58 118 34 102 30" fill="none" stroke="#244735" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="62" cy="40" r="6" fill="#FFBD38" stroke="#8C5D11" strokeWidth="2" />
        <circle cx="100" cy="30" r="4" fill="#3B5E4B" />
        <circle cx="116" cy="76" r="10" fill="#D4DFE0" stroke="#244735" strokeWidth="3" />
        <circle cx="116" cy="76" r="5" fill="#7C968A" />
        {/* Fresh neem/tulsi leaves */}
        <path d="M34 106 Q18 92 26 78 Q42 84 44 104 Z" fill="#467A44" />
        <path d="M44 108 Q44 92 58 90 Q60 104 44 108 Z" fill="#639654" />
      </svg>
    ),
  },
  {
    id: 'food',
    title: 'Food & growth',
    subtitle: 'Fodder & ration',
    prompt: (animal: string) => `What is the best balanced food and fodder plan for my ${animal}?`,
    art: (
      <svg viewBox="0 0 180 140" className="w-full h-full" aria-hidden="true">
        <rect width="180" height="140" fill="#FAF0DA" />
        {/* Jute mat */}
        <ellipse cx="90" cy="112" rx="68" ry="16" fill="#E3CCA4" />
        {/* Fresh green Napier grass blades */}
        <path d="M74 68 Q44 26 32 34 Q46 58 66 76 Z" fill="#3A7138" />
        <path d="M84 66 Q66 16 74 14 Q86 38 92 70 Z" fill="#4C8A41" />
        <path d="M98 66 Q116 14 134 22 Q122 50 106 72 Z" fill="#5A9A45" />
        <path d="M108 72 Q142 36 150 48 Q134 68 112 78 Z" fill="#326330" />
        {/* Woven bamboo basket */}
        <path d="M48 70 L132 70 L120 112 Q90 120 60 112 Z" fill="#C99754" stroke="#8F632B" strokeWidth="2" />
        <path d="M52 82 Q90 90 128 82 M56 94 Q90 102 124 94 M60 105 Q90 113 120 105" stroke="#8F632B" strokeWidth="1.6" fill="none" />
        <path d="M46 70 Q90 60 134 70" stroke="#A67438" strokeWidth="6" strokeLinecap="round" fill="none" />
        {/* Cut fodder bundle */}
        <rect x="34" y="106" width="54" height="10" rx="5" fill="#639654" transform="rotate(-10 34 106)" />
        <rect x="38" y="112" width="48" height="8" rx="4" fill="#4A7A42" transform="rotate(-6 38 112)" />
        <circle cx="96" cy="112" r="5" fill="#FFBD38" />
        <circle cx="105" cy="115" r="4" fill="#E39D2E" />
      </svg>
    ),
  },
  {
    id: 'care',
    title: 'Care & behaviour',
    subtitle: 'Safe handling',
    prompt: (animal: string) => `Give me simple daily care and calm behaviour tips for my ${animal}.`,
    art: (
      <svg viewBox="0 0 180 140" className="w-full h-full" aria-hidden="true">
        <rect width="180" height="140" fill="#FCF0DC" />
        <circle cx="110" cy="52" r="44" fill="#FFE6A8" opacity="0.45" />
        {/* Gentle Gir cow portrait */}
        <path d="M52 44 Q32 28 38 14 Q45 14 48 26 Q48 34 60 44 Z" fill="#634B3A" />
        <path d="M98 44 Q118 28 112 14 Q105 14 102 26 Q102 34 90 44 Z" fill="#634B3A" />
        <path d="M50 54 Q28 66 26 98 Q32 108 42 98 Q50 86 56 68 Z" fill="#CF8653" />
        <path d="M100 54 Q124 66 126 98 Q120 108 110 98 Q102 86 96 68 Z" fill="#CF8653" />
        <path d="M48 54 Q52 34 75 34 Q98 34 102 54 Q104 82 90 104 Q75 114 60 104 Q46 82 48 54 Z" fill="#FFFDF6" stroke="#D9BE9A" strokeWidth="1.8" />
        {/* Peaceful happy closed eyes */}
        <path d="M58 68 Q64 62 70 68" fill="none" stroke="#3B2920" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M81 68 Q87 62 93 68" fill="none" stroke="#3B2920" strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="75" cy="94" rx="14" ry="9" fill="#DFC0A8" />
        {/* Gentle caretaker hand under chin */}
        <path d="M148 112 Q126 96 108 98 Q96 100 94 106 Q104 114 122 118 L152 128 Z" fill="#C98A5F" />
        <path d="M138 106 L180 120 L180 140 L128 140 Z" fill="#B96839" />
      </svg>
    ),
  },
  {
    id: 'wisdom',
    title: 'Indian wisdom',
    subtitle: 'Granthas & herbs',
    prompt: () => 'Share verified traditional Indian cow-care wisdom from classical texts and explain its evidence status.',
    art: (
      <svg viewBox="0 0 180 140" className="w-full h-full" aria-hidden="true">
        <rect width="180" height="140" fill="#FAF0DA" />
        {/* Open warm parchment manuscript */}
        <path d="M22 44 Q58 34 86 48 L86 106 Q54 96 22 106 Z" fill="#F2D7A4" stroke="#B48543" strokeWidth="1.6" />
        <path d="M146 44 Q112 34 86 48 L86 106 Q116 96 146 106 Z" fill="#F7E1B6" stroke="#B48543" strokeWidth="1.6" />
        <path d="M34 58 L76 56 M34 68 L76 66 M34 78 L72 76 M96 58 L134 56 M96 68 L134 66 M96 78 L128 76" stroke="#7A4C22" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
        {/* Red hibiscus flower */}
        <circle cx="38" cy="104" r="10" fill="#D94545" />
        <circle cx="52" cy="106" r="9" fill="#E3594D" />
        <circle cx="44" cy="95" r="9" fill="#C93B3B" />
        <circle cx="44" cy="102" r="4" fill="#FFBD38" />
        {/* Lit brass deepam oil lamp */}
        <ellipse cx="144" cy="112" rx="18" ry="6" fill="#C89328" />
        <rect x="138" y="88" width="12" height="22" rx="4" fill="#D9A334" />
        <path d="M126 88 Q144 100 162 88 Z" fill="#E8B848" stroke="#9B6E14" strokeWidth="1.2" />
        <path d="M144 58 Q154 74 144 82 Q134 74 144 58 Z" fill="#FFBD38" />
        <path d="M144 66 Q149 74 144 79 Q139 74 144 66 Z" fill="#FFF7D4" />
      </svg>
    ),
  },
];

export function QuickCareCards({ onSelectCard, animalContextLabel = 'cow' }: QuickCareCardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5">
      {CARDS.map(card => (
        <button
          key={card.id}
          type="button"
          onClick={() => onSelectCard(card.prompt(animalContextLabel))}
          className="group relative flex flex-col overflow-hidden rounded-[22px] bg-[#FFFDF7] border border-[#E7D8B8] shadow-[0_6px_18px_-8px_rgba(23,59,41,0.16)] hover:shadow-[0_14px_26px_-10px_rgba(23,59,41,0.28)] hover:-translate-y-1 transition-all duration-200 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBD38]"
        >
          <div className="aspect-[1.25/1] w-full overflow-hidden">
            <div className="w-full h-full group-hover:scale-105 transition-transform duration-300">
              {card.art}
            </div>
          </div>

          <div className="px-3 py-2.5 bg-[#FFF8E8]/95 border-t border-[#ECE0C6] flex items-center justify-between gap-1">
            <div className="min-w-0">
              <div className="font-subheading text-[13px] sm:text-sm text-[#173B29] leading-tight truncate">
                {card.title}
              </div>
              <div className="text-[10px] text-[#5B6B5C] truncate hidden sm:block">
                {card.subtitle}
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#B96839] group-hover:translate-x-0.5 transition-transform flex-shrink-0" />
          </div>
        </button>
      ))}
    </div>
  );
}
