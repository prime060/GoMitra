'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/AppContext';
import {
  SEED_CHAPTERS,
  SEED_CHUNKS,
  getLocalizedBookChapter,
  getLocalizedBookChunk
} from '@/lib/data/seed-book';
import { 
  BookOpen, Volume2, VolumeX, ShieldCheck, AlertCircle, 
  HeartPulse, Leaf, Sparkles, Droplets, Filter, ChevronDown 
} from 'lucide-react';
import { BookChunk } from '@/lib/types';

type TreatmentCategory = 'all' | 'gow-health' | 'natural-remedies' | 'ayurveda' | 'homeopathy' | 'allopathy';

export function BookLibrary() {
  const { language, t, activeAudioId, playSpeech } = useApp();
  const [selectedChapterId, setSelectedChapterId] = useState<string>(SEED_CHAPTERS[0].id);
  const [selectedCategory, setSelectedCategory] = useState<TreatmentCategory>('all');

  const categoryOptions: {
    id: TreatmentCategory;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'all', label: t.library.disciplines.all, icon: BookOpen },
    { id: 'gow-health', label: t.library.disciplines.gowHealth, icon: HeartPulse },
    { id: 'natural-remedies', label: t.library.disciplines.naturalRemedies, icon: Leaf },
    { id: 'ayurveda', label: t.library.disciplines.ayurveda, icon: Sparkles },
    { id: 'homeopathy', label: t.library.disciplines.homeopathy, icon: Droplets },
    { id: 'allopathy', label: t.library.disciplines.allopathy, icon: ShieldCheck }
  ];

  const selectedChapter = SEED_CHAPTERS.find(c => c.id === selectedChapterId) || SEED_CHAPTERS[0];
  const localizedChapter = getLocalizedBookChapter(selectedChapter, language);

  // Filter chunks by selected chapter and optional category discipline
  const chapterChunks = SEED_CHUNKS.filter(chunk => {
    const matchesChapter = chunk.chapter_id === selectedChapterId;
    if (selectedCategory === 'all') return matchesChapter;
    if (selectedCategory === 'gow-health') return true;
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
    const localized = getLocalizedBookChunk(chunk, language);
    const contentToRead = `${localized.sectionTitle}. ${localized.content}. ${t.library.ingredients}: ${localized.ingredients.join(', ')}`;
    playSpeech(chunk.id, contentToRead);
  };

  const activeCategoryLabel = categoryOptions.find(c => c.id === selectedCategory)?.label || t.library.disciplines.all;

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4 pb-28">
      {/* Header */}
      <div className="bg-[#FFFAED] rounded-3xl p-5 border border-[#E9D4AE] shadow-card">
        <div className="inline-flex items-center space-x-1.5 text-[#3B5E1A] text-xs font-bold uppercase tracking-wider mb-1 bg-[#81ae46]/20 px-2.5 py-0.5 rounded-full border border-[#81ae46]/30">
          <BookOpen className="w-3.5 h-3.5 text-[#3B5E1A]" />
          <span>{t.library.title}</span>
        </div>
        <h2 className="text-xl font-black text-[#382820] leading-tight">
          {t.library.codexTitle}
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
              {t.library.treatmentDisciplines}
            </h3>
          </div>
          <span className="text-[10px] font-bold text-[#3B5E1A] bg-[#81ae46]/20 border border-[#81ae46]/30 px-2 py-0.5 rounded-full">
            {activeCategoryLabel}
          </span>
        </div>

        {/* Dropdown Selector */}
        <div className="relative">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as TreatmentCategory)}
            aria-label={t.library.selectDisciplineAria}
            className="w-full appearance-none bg-[#FFFDF7] text-[#382820] text-xs font-bold py-2.5 pl-3.5 pr-9 rounded-2xl border border-[#E9D4AE] focus:outline-none focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] shadow-sm cursor-pointer"
          >
            {categoryOptions.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-[#79513A] absolute right-3 top-3 pointer-events-none" />
        </div>

        {/* Visual Discipline Cards - Gow Health, Natural Remedies, Ayurveda, Homeopathy, Allopathy */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1">
          {categoryOptions.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const IconComp = cat.icon;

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
                <span className="text-[10px] font-bold leading-tight line-clamp-1">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chapters Carousel */}
      <div className="flex space-x-2 overflow-x-auto pb-1 no-scrollbar">
        {SEED_CHAPTERS.map(ch => {
          const isSelected = ch.id === selectedChapterId;
          const localizedCh = getLocalizedBookChapter(ch, language);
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
              <div className="max-w-[160px] truncate mt-0.5">{localizedCh.title}</div>
            </button>
          );
        })}
      </div>

      {/* Chapter Information Banner - Soft Natural Green */}
      <div className="bg-[#81ae46]/20 border border-[#81ae46]/30 rounded-2xl p-3.5 flex items-center justify-between text-xs">
        <div>
          <span className="font-extrabold text-[#382820] block">
            {localizedChapter.title}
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
              {t.library.noEntriesInDiscipline}
            </p>
            <button
              onClick={() => setSelectedCategory('all')}
              className="text-xs font-bold text-[#B85A2B] underline"
            >
              {t.library.viewAllEntries}
            </button>
          </div>
        ) : (
          chapterChunks.map(chunk => {
            const isPlaying = activeAudioId === chunk.id;
            const localized = getLocalizedBookChunk(chunk, language);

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
                      {localized.sectionTitle}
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
                  {localized.content}
                </p>

                {/* Ingredients List */}
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-[#B85A2B] uppercase tracking-wider flex items-center">
                    <span className="mr-1.5">🌿</span>
                    {t.library.ingredients}
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {localized.ingredients.map((ing, idx) => (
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
                    {localized.preparationSteps.map((st, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {st}
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Dosage */}
                <div className="text-xs text-[#382820] bg-[#81ae46]/15 p-3 rounded-2xl border border-[#81ae46]/30">
                  <strong className="text-[#3B5E1A] block mb-0.5">{t.library.dosage}:</strong>
                  {localized.dosage}
                </div>

                {/* Contraindications & Red-Flags */}
                {localized.contraindications && (
                  <div className="text-xs bg-[#FDEDEC] text-[#78281F] p-3 rounded-2xl border border-[#F5B7B1] flex items-start space-x-2">
                    <AlertCircle className="w-4 h-4 text-[#C0392B] flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-bold">{t.library.contraindications}:</strong>
                      <span>{localized.contraindications}</span>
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
