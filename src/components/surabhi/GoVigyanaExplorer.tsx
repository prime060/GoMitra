'use client';

import React, { useState } from 'react';
import { ChevronRight, ChevronUp, Info } from 'lucide-react';

interface GoVigyanaExplorerProps {
  onExploreTopic: (query: string) => void;
}

interface WisdomItem {
  title: string;
  badge: 'Historical' | 'Traditional' | 'Reference' | 'Pending Vet Review';
  query: string;
}

const EXPLORE_GROUPS: {
  id: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  imageAlt?: string;
  fallbackArt?: React.ReactNode;
  items: WisdomItem[];
}[] = [
  {
    id: 'texts',
    title: 'Traditional texts',
    subtitle: 'Granthas & śāstras',
    imageUrl: '/images/surabhi/explore-texts.jpg',
    imageAlt: 'Tied bundle of traditional Indian palm-leaf manuscripts',
    items: [
      { title: 'Krishi Parashara', badge: 'Historical', query: 'What does Krishi Parashara record about cattle care?' },
      { title: 'Sahadeva Pashuvaidya Shastramu', badge: 'Historical', query: 'What does Sahadeva Pashuvaidya Shastramu document?' },
      { title: 'Mattu Vakatam (1954 Tamil edition)', badge: 'Historical', query: 'Tell me about Mattu Vakatam classical cattle text' },
      { title: 'Agni Purana (Ch. 292)', badge: 'Historical', query: 'What is in Agni Purana Chapter 292 on cattle?' },
      { title: 'Kautilya Arthashastra (Book 2, Ch. 29)', badge: 'Historical', query: 'Explain Kautilya Arthashastra Book 2 Chapter 29 cattle rules' },
      { title: 'Go Sanjeevani (Verified Sections)', badge: 'Reference', query: 'What does Go Sanjeevani cover?' },
      { title: 'NDDB Ethnoveterinary Resources', badge: 'Reference', query: 'How does NDDB document ethnoveterinary care?' },
    ],
  },
  {
    id: 'herbs',
    title: 'Herbs & care',
    subtitle: 'Ayurveda, Siddha & Gopalan',
    // Image generation returned HTTP 503 for explore_herbs; crisp warm fallback kept honestly until regenerated.
    fallbackArt: (
      <svg viewBox="0 0 64 56" className="w-full h-full" aria-hidden="true">
        <rect width="64" height="56" fill="#F2F6EA" />
        <path d="M16 28 Q32 48 48 28 Z" fill="#A99E8D" stroke="#6F6558" strokeWidth="1.5" />
        <rect x="28" y="12" width="6" height="18" rx="3" fill="#8A7E6E" transform="rotate(24 28 12)" />
        <path d="M18 28 Q14 14 26 16 Q28 24 18 28 Z" fill="#467A44" />
        <path d="M40 28 Q48 16 54 22 Q48 30 40 28 Z" fill="#639654" />
      </svg>
    ),
    items: [
      { title: 'Turmeric & Neem uses', badge: 'Traditional', query: 'Tell me about turmeric in Go Sanjeevani' },
      { title: 'Indigenous Cattle Breeds', badge: 'Reference', query: 'Tell me about Gir cattle breed origin' },
      { title: 'Cow-based Natural Farming (Jīvāmṛtam)', badge: 'Traditional', query: 'What is Jivamritam?' },
      { title: 'Panchagavya & Sustainable Gośālā', badge: 'Pending Vet Review', query: 'Overview of Panchagavya natural farming' },
      { title: 'Biogas & Composting', badge: 'Reference', query: 'How to make gobar gas from cow dung' },
    ],
  },
];

const BADGE_STYLE: Record<WisdomItem['badge'], string> = {
  Historical: 'bg-[#ECEFF4] text-[#3B4D6B]',
  Traditional: 'bg-[#FFF0D6] text-[#8F4D1E]',
  Reference: 'bg-[#DCE8CF] text-[#173B29]',
  'Pending Vet Review': 'bg-[#FCECE9] text-[#8A3122]',
};

export function GoVigyanaExplorer({ onExploreTopic }: GoVigyanaExplorerProps) {
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);

  return (
    <div className="rounded-[22px] bg-[#FFFDF7] border border-[#E6D6B8] p-3.5 shadow-[0_8px_24px_-12px_rgba(23,59,41,0.16)] space-y-2.5">
      <h3 className="font-subheading text-[15px] text-[#173B29]">
        Explore Go Vigyāna
      </h3>

      <div className="space-y-2">
        {EXPLORE_GROUPS.map(group => {
          const isOpen = expandedGroup === group.id;
          return (
            <div key={group.id} className="rounded-2xl border border-[#E7D8B8] bg-[#FFF8E8] overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedGroup(isOpen ? null : group.id)}
                aria-expanded={isOpen}
                className="w-full p-2 flex items-center justify-between gap-2.5 hover:bg-[#F5EBD4] transition text-left"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-12 h-10 rounded-xl overflow-hidden border border-[#E2D4B7] bg-[#FFF8E8] flex-shrink-0">
                    {group.imageUrl ? (
                      <img
                        src={group.imageUrl}
                        alt={group.imageAlt || group.title}
                        className="w-full h-full object-cover object-center"
                        draggable={false}
                      />
                    ) : (
                      group.fallbackArt
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-subheading text-sm text-[#173B29] leading-tight truncate">
                      {group.title}
                    </div>
                    <div className="text-[10px] text-[#5B6B5C] truncate">{group.subtitle}</div>
                  </div>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#244735] flex-shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[#B96839] flex-shrink-0" />
                )}
              </button>

              {isOpen && (
                <div className="px-2.5 pb-2.5 pt-1 border-t border-[#E9DCC2] space-y-1.5 bg-[#FFFDF7]">
                  {group.items.map(item => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => onExploreTopic(item.query)}
                      className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#DCE8CF]/55 border border-transparent hover:border-[#BFD4AA] transition flex items-center justify-between gap-2"
                    >
                      <span className="text-xs font-bold text-[#173B29] leading-snug">
                        {item.title}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold flex-shrink-0 ${BADGE_STYLE[item.badge]}`}>
                        {item.badge}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Honest provenance note */}
      <div className="pt-2 border-t border-[#ECE0C6] flex items-start gap-2 text-[11px] text-[#526052]">
        <Info className="w-3.5 h-3.5 text-[#244735] flex-shrink-0 mt-0.5" />
        <p className="leading-snug">
          <strong className="text-[#173B29]">Sources &amp; guidance:</strong> Answers are rooted in traditional ethnoveterinary knowledge. Traditional claims are labelled separately from veterinary evidence.
        </p>
      </div>
    </div>
  );
}
