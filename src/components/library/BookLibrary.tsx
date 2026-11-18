'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { SEED_CHAPTERS, SEED_CHUNKS } from '@/lib/data/seed-book';
import { 
  BookOpen, Volume2, VolumeX, ShieldCheck, AlertCircle, 
  HeartPulse, Leaf, Sparkles, Droplets, Cross, Filter, ChevronDown 
} from 'lucide-react';
import { BookChunk } from '@/lib/types';

type TreatmentCategory = 'all' | 'gow-health' | 'natural-remedies' | 'ayurveda' | 'homeopathy' | 'allopathy';

interface CategoryOption {
  id: TreatmentCategory;
  label_te: string;
  label_hi: string;
  label_en: string;
  icon: React.ComponentType<{ className?: string }>;
  tag: string;
}

const CATEGORY_OPTIONS: CategoryOption[] = [
  {
    id: 'all',
    label_te: 'అన్ని విభాగాలు',
    label_hi: 'सभी श्रेणियां',
    label_en: 'All Disciplines',
    icon: BookOpen,
    tag: 'Overview'
  },
  {
    id: 'gow-health',
    label_te: 'గో ఆరోగ్యం',
    label_hi: 'गौ स्वास्थ्य',
    label_en: 'Gow Health',
    icon: HeartPulse,
    tag: 'Wellness'
  },
  {
    id: 'natural-remedies',
    label_te: 'సహజ నివారణలు',
    label_hi: 'प्राकृतिक उपचार',
    label_en: 'Natural Remedies',
    icon: Leaf,
    tag: 'Desi Herbals'
  },
  {
    id: 'ayurveda',
    label_te: 'ఆయుర్వేదం',
    label_hi: 'आयुर्वेद',
    label_en: 'Ayurveda',
    icon: Sparkles,
    tag: 'Shastra'
  },
  {
    id: 'homeopathy',
    label_te: 'హోమియోపతి',
    label_hi: 'होम्योपैथी',
    label_en: 'Homeopathy',
    icon: Droplets,
    tag: 'Gentle Care'
  },
  {
    id: 'allopathy',
    label_te: 'అల్లోపతి & ప్రథమ చికిత్స',
    label_hi: 'एलोपैथी / प्राथमिक उपचार',
    label_en: 'Allopathy & First Aid',
    icon: ShieldCheck,
    tag: 'Clinical Guide'
  }
];

export function BookLibrary() {
  const { language, t, activeAudioId, playSpeech } = useApp();
  const [selectedChapterId, setSelectedChapterId] = useState<string>(SEED_CHAPTERS[0].id);
  const [selectedCategory, setSelectedCategory] = useState<TreatmentCategory>('all');

  const selectedChapter = SEED_CHAPTERS.find(c => c.id === selectedChapterId) || SEED_CHAPTERS[0];

  // Filter chunks by selected chapter and optional category discipline
  const chapterChunks = SEED_CHUNKS.filter(chunk => {
    const matchesChapter = chunk.chapter_id === selectedChapterId;
    if (selectedCategory === 'all') return matchesChapter;
    if (selectedCategory === 'gow-health') return true; // Gow health encompasses overall codified well-being
    if (selectedCategory === 'natural-remedies') {
      return chunk.ingredients.length > 0;
    }
    if (selectedCategory === 'ayurveda') {
      return chunk.chapter_id === 'ch-1' || chunk.chapter_id === 'ch-3';
    }
    if (selectedCategory === 'allopathy') {
      return chunk.chapter_id === 'ch-4' || !!chunk.contraindications;
    }
    if (selectedCategory === 'homeopathy') {
      return chunk.chapter_id === 'ch-2' || chunk.section_title.toLowerCase().includes('skin');
    }
    return matchesChapter;
  });

  // Audio Readout for rural farmers
  const speakRemedy = (chunk: BookChunk) => {
    const contentToRead = language === 'te' 
      ? `${chunk.section_title}. ${chunk.content_te}. కావలసిన పదార్థాలు: ${chunk.ingredients.join(', ')}`
      : language === 'hi'
      ? `${chunk.section_title}. ${chunk.content_hi}. सामग्री: ${chunk.ingredients.join(', ')}`
      : `${chunk.section_title}. ${chunk.content_en}. Ingredients: ${chunk.ingredients.join(', ')}`;

    playSpeech(chunk.id, contentToRead);
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4 pb-28">
      {/* Header */}
      <div className="bg-[#FFFAED] rounded-3xl p-5 border border-[#E9D4AE] shadow-card">
        <div className="inline-flex items-center space-x-1.5 text-[#3B5E1A] text-xs font-bold uppercase tracking-wider mb-1 bg-[#81ae46]/20 px-2.5 py-0.5 rounded-full border border-[#81ae46]/30">
          <BookOpen className="w-3.5 h-3.5 text-[#3B5E1A]" />
          <span>{t.library.title}</span>
        </div>
        <h2 className="text-xl font-black text-[#382820] leading-tight">
          {language === 'te' ? 'గో సంజీవని గ్రంథ సంగ్రహం' : 'Go Sanjeevani Traditional Codex'}
        </h2>
        <p className="text-xs text-[#79513A] mt-1 leading-relaxed font-medium">
          {t.library.subtitle}
        </p>
      </div>

      {/* Option Selection: Treatment Discipline Dropdown & Filter Cards */}
      <div className="bg-[#FFFAED] rounded-3xl p-4 border border-[#E9D4AE] shadow-card space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-[#B85A2B]" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#382820]">
              {language === 'te' ? 'చికిత్సా విభాగాలు' : language === 'hi' ? 'चिकित्सा प्रणाली' : 'Treatment Disciplines'}
            </h3>
          </div>
          <span className="text-[10px] font-bold text-[#3B5E1A] bg-[#81ae46]/20 border border-[#81ae46]/30 px-2 py-0.5 rounded-full">
            {CATEGORY_OPTIONS.find(c => c.id === selectedCategory)?.label_en}
          </span>
        </div>

        {/* Dropdown Selector */}
        <div className="relative">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as TreatmentCategory)}
            aria-label="Select Treatment Discipline"
            className="w-full appearance-none bg-[#FFFDF7] text-[#382820] text-xs font-bold py-2.5 pl-3.5 pr-9 rounded-2xl border border-[#E9D4AE] focus:outline-none focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] shadow-sm cursor-pointer"
          >
            {CATEGORY_OPTIONS.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {language === 'te' ? `${cat.label_te} (${cat.label_en})` : language === 'hi' ? `${cat.label_hi} (${cat.label_en})` : cat.label_en}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-[#79513A] absolute right-3 top-3 pointer-events-none" />
        </div>

        {/* Visual Discipline Cards - Gow Health, Natural Remedies, Ayurveda, Homeopathy, Allopathy */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1">
          {CATEGORY_OPTIONS.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const IconComp = cat.icon;
            const label = language === 'te' ? cat.label_te : language === 'hi' ? cat.label_hi : cat.label_en;

            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`p-2.5 rounded-2xl flex flex-col items-center justify-center text-center transition border ${
                  isSelected
                    ? 'bg-[#81ae46]/20 border-[#81ae46] text-[#24420A] shadow-sm font-black'
                    : 'bg-[#FFFDF7] border-[#E9D4AE] text-[#79513A] hover:bg-[#81ae46]/10 hover:border-[#81ae46]/40'
                }`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center mb-1.5 transition ${
                  isSelected 
                    ? 'bg-[#81ae46] text-white shadow-xs' 
                    : 'bg-[#F5E1BA] text-[#614337]'
                }`}>
                  <IconComp className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold leading-tight line-clamp-1">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chapters Carousel */}
      <div className="flex space-x-2 overflow-x-auto pb-1 no-scrollbar">
        {SEED_CHAPTERS.map(ch => {
          const isSelected = ch.id === selectedChapterId;
          const title = language === 'te' ? ch.title_te : language === 'hi' ? ch.title_hi : ch.title_en;
          return (
            <button
              key={ch.id}
              onClick={() => setSelectedChapterId(ch.id)}
              className={`flex-shrink-0 px-4 py-3 rounded-2xl text-xs font-bold transition text-left border ${
                isSelected
                  ? 'bg-[#FFBC4C] text-[#382820] border-[#D89B42] shadow-tactile font-black'
                  : 'bg-[#FFFAED] text-[#79513A] border-[#E9D4AE] hover:bg-[#81ae46]/15 hover:border-[#81ae46]'
              }`}
            >
              <div className="text-[9px] opacity-80 uppercase tracking-wider text-[#79513A]">
                {t.library.chapter} {ch.chapter_number}
              </div>
              <div className="max-w-[160px] truncate mt-0.5">{title}</div>
            </button>
          );
        })}
      </div>

      {/* Chapter Information Banner - Soft Natural Green */}
      <div className="bg-[#81ae46]/20 border border-[#81ae46]/30 rounded-2xl p-3.5 flex items-center justify-between text-xs">
        <div>
          <span className="font-extrabold text-[#382820] block">
            {language === 'te' ? selectedChapter.title_te : selectedChapter.title_en}
          </span>
          <p className="text-[11px] text-[#3B5E1A] font-medium">
            {t.library.page} {selectedChapter.page_start} - {selectedChapter.page_end}
          </p>
        </div>
        <span className="bg-[#B85A2B] text-white text-[10px] font-bold px-2.5 py-1 rounded-xl flex items-center space-x-1 shadow-sm">
          <ShieldCheck className="w-3 h-3 text-[#EAF3DF]" />
          <span>{t.actions.verifiedBadge}</span>
        </span>
      </div>

      {/* Verified Remedy Cards */}
      <div className="space-y-4">
        {chapterChunks.length === 0 ? (
          <div className="bg-[#FFFAED] rounded-3xl border border-[#E9D4AE] p-6 text-center space-y-2">
            <p className="text-xs text-[#79513A] font-medium">
              {language === 'te' ? 'ఈ విభాగంలో చికిత్సలు చూడటానికి అన్ని అధ్యాయాలను లేదా వేరొక విభాగాన్ని ఎంచుకోండి.' : 'No entries found for this specific discipline in the active chapter. Select another discipline or chapter above.'}
            </p>
            <button
              onClick={() => setSelectedCategory('all')}
              className="text-xs font-bold text-[#B85A2B] underline"
            >
              View All Entries
            </button>
          </div>
        ) : (
          chapterChunks.map(chunk => {
            const isPlaying = activeAudioId === chunk.id;
            const textContent = language === 'te' 
              ? chunk.content_te 
              : language === 'hi' 
              ? chunk.content_hi 
              : chunk.content_en;

            return (
              <div
                key={chunk.id}
                className="bg-[#FFFAED] rounded-3xl border border-[#E9D4AE] p-5 shadow-card space-y-3 relative overflow-hidden"
              >
                {/* Top Meta Bar */}
                <div className="flex items-start justify-between">
                  <div>
                    <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider text-[#3B5E1A] bg-[#81ae46]/20 px-2.5 py-0.5 rounded-lg mb-1 border border-[#81ae46]/30">
                      📖 {t.library.page} {chunk.page_number}
                    </span>
                    <h3 className="font-black text-sm text-[#382820] leading-snug">
                      {chunk.section_title}
                    </h3>
                  </div>

                  {/* Audio Listen Aloud Button */}
                  <button
                    onClick={() => speakRemedy(chunk)}
                    className={`p-2.5 rounded-2xl border transition flex-shrink-0 touch-target ${
                      isPlaying
                        ? 'bg-[#FDEDEC] border-[#F5B7B1] text-[#C0392B] animate-pulse'
                        : 'bg-[#F5E1BA] border-[#E9D4AE] text-[#79513A] hover:bg-[#81ae46] hover:text-white'
                    }`}
                    title={t.actions.audioListen}
                  >
                    {isPlaying ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5 text-[#B85A2B]" />}
                  </button>
                </div>

                {/* Primary Passage Text */}
                <p className="text-xs text-[#382820] leading-relaxed bg-[#FFFDF7] p-3.5 rounded-2xl border border-[#E9D4AE]">
                  {textContent}
                </p>

                {/* Ingredients List */}
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-[#B85A2B] uppercase tracking-wider flex items-center">
                    <span className="mr-1.5">🌿</span>
                    {t.library.ingredients}
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {chunk.ingredients.map((ing, idx) => (
                      <span
                        key={idx}
                        className="text-xs bg-[#F5E1BA] text-[#382820] border border-[#E9D4AE] px-2.5 py-1 rounded-xl font-medium"
                      >
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Preparation Steps */}
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-[#79513A] uppercase tracking-wider flex items-center">
                    <span className="mr-1.5">🥣</span>
                    {t.library.steps}
                  </h4>
                  <ol className="list-decimal list-inside text-xs text-[#5C3A27] space-y-1 bg-[#FFFDF7] p-3 rounded-2xl border border-[#E9D4AE]">
                    {chunk.preparation_steps.map((st, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {st}
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Dosage */}
                <div className="text-xs text-[#382820] bg-[#81ae46]/15 p-3 rounded-2xl border border-[#81ae46]/30">
                  <strong className="text-[#3B5E1A] block mb-0.5">{t.library.dosage}:</strong>
                  {chunk.dosage_and_administration}
                </div>

                {/* Contraindications & Red-Flags */}
                {chunk.contraindications && (
                  <div className="text-xs bg-[#FDEDEC] text-[#78281F] p-3 rounded-2xl border border-[#F5B7B1] flex items-start space-x-2">
                    <AlertCircle className="w-4 h-4 text-[#C0392B] flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-bold">{t.library.contraindications}:</strong>
                      <span>{chunk.contraindications}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
