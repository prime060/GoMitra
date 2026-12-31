'use client';

import React from 'react';
import { ChevronRight } from 'lucide-react';

interface QuickCareCardsProps {
  onSelectCard: (prompt: string) => void;
  animalContextLabel?: string;
}

interface CareCardItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  imageAlt?: string;
  fallbackArt?: React.ReactNode;
  prompt: (animal: string) => string;
}

const CARDS: CareCardItem[] = [
  {
    id: 'health',
    title: 'Health check',
    subtitle: 'Symptoms & care',
    imageUrl: '/images/surabhi/card-health.jpg',
    imageAlt: 'Brass stethoscope on folded terracotta woven cloth with fresh neem leaves',
    prompt: (animal: string) =>
      `I would like to do a health check for ${animal}. What signs should I observe first?`,
  },
  {
    id: 'food',
    title: 'Food & growth',
    subtitle: 'Fodder & ration',
    imageUrl: '/images/surabhi/card-food.jpg',
    imageAlt: 'Woven bamboo basket filled with fresh green Napier fodder grass',
    prompt: (animal: string) =>
      `What is the best balanced food and fodder plan for ${animal}?`,
  },
  {
    id: 'care',
    title: 'Care & behaviour',
    subtitle: 'Safe handling',
    imageUrl: '/images/surabhi/card-care.jpg',
    imageAlt: 'Gentle indigenous white cow leaning peacefully into a caretaker hand',
    prompt: (animal: string) =>
      `Give me simple daily care and calm behaviour tips for ${animal}.`,
  },
  {
    id: 'wisdom',
    title: 'Indian wisdom',
    subtitle: 'Granthas & herbs',
    // Image generation returned HTTP 503 for card_wisdom; crisp warm fallback kept honestly until regenerated.
    fallbackArt: (
      <svg viewBox="0 0 180 140" className="w-full h-full" aria-hidden="true">
        <defs>
          <radialGradient id="diyaGlow" cx="78%" cy="48%" r="42%">
            <stop offset="0%" stopColor="#FFE17D" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FAF0DA" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="180" height="140" fill="#FAF0DA" />
        <rect width="180" height="140" fill="url(#diyaGlow)" />
        {/* Open manuscript */}
        <path d="M22 48 Q58 36 86 50 L86 106 Q54 96 22 106 Z" fill="#F2D7A4" stroke="#B48543" strokeWidth="1.5" />
        <path d="M146 48 Q112 36 86 50 L86 106 Q116 96 146 106 Z" fill="#F7E1B6" stroke="#B48543" strokeWidth="1.5" />
        <path d="M34 62 L75 60 M34 72 L75 70 M34 82 L71 80 M96 62 L134 60 M96 72 L134 70 M96 82 L127 80" stroke="#7A4C22" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
        {/* Hibiscus blossom */}
        <circle cx="38" cy="103" r="10" fill="#D9534F" />
        <circle cx="51" cy="105" r="9" fill="#E36858" />
        <circle cx="44" cy="94" r="9" fill="#C93B3B" />
        <circle cx="44" cy="101" r="3.6" fill="#FFBD38" />
        {/* Brass oil diya */}
        <ellipse cx="144" cy="112" rx="18" ry="6" fill="#C89328" />
        <rect x="138" y="88" width="12" height="22" rx="4" fill="#D9A334" />
        <path d="M126 88 Q144 100 162 88 Z" fill="#E8B848" stroke="#9B6E14" strokeWidth="1.2" />
        <path d="M144 58 Q154 74 144 82 Q134 74 144 58 Z" fill="#FFBD38" />
        <path d="M144 66 Q149 74 144 79 Q139 74 144 66 Z" fill="#FFF7D4" />
      </svg>
    ),
    prompt: () =>
      'Share verified traditional Indian cow-care wisdom from classical texts and explain its evidence status.',
  },
];

export function QuickCareCards({
  onSelectCard,
  animalContextLabel = 'my cow',
}: QuickCareCardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {CARDS.map(card => (
        <button
          key={card.id}
          type="button"
          onClick={() => onSelectCard(card.prompt(animalContextLabel))}
          className="group relative flex flex-col overflow-hidden rounded-[20px] bg-[#FFFDF7] border border-[#E7D8B8] shadow-[0_6px_18px_-8px_rgba(23,59,41,0.16)] hover:shadow-[0_14px_26px_-10px_rgba(23,59,41,0.28)] hover:-translate-y-0.5 transition-all duration-200 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBD38]"
        >
          <div className="aspect-[1.35/1] w-full overflow-hidden bg-[#FFF8E8]">
            {card.imageUrl ? (
              <img
                src={card.imageUrl}
                alt={card.imageAlt || card.title}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                draggable={false}
              />
            ) : (
              <div className="w-full h-full group-hover:scale-105 transition-transform duration-300">
                {card.fallbackArt}
              </div>
            )}
          </div>

          <div className="px-2.5 py-2 bg-[#FFF8E8]/95 border-t border-[#ECE0C6] flex items-center justify-between gap-1">
            <div className="min-w-0">
              <div className="font-subheading text-[12.5px] sm:text-[13px] text-[#173B29] leading-tight">
                {card.title}
              </div>
              <div className="text-[10px] text-[#5B6B5C] truncate hidden sm:block">
                {card.subtitle}
              </div>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-[#B96839] group-hover:translate-x-0.5 transition-transform flex-shrink-0" />
          </div>
        </button>
      ))}
    </div>
  );
}
