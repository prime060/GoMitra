'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/lib/context/AppContext';
import {
  SEED_CHAPTERS,
  SEED_CHUNKS,
  GO_SANJEEVANI_CATALOG,
  getLocalizedBookChapter,
  getLocalizedBookChunk,
  findMatchingChunks,
} from '@/lib/data/seed-book';
import {
  BookOpen,
  Volume2,
  VolumeX,
  ShieldCheck,
  AlertCircle,
  HeartPulse,
  Leaf,
  Sparkles,
  Droplets,
  Filter,
  ChevronDown,
  Search,
  X,
} from 'lucide-react';
import { BookChunk } from '@/lib/types';

type TreatmentCategory = 'all' | 'gow-health' | 'natural-remedies' | 'ayurveda' | 'homeopathy' | 'allopathy';

export function BookLibrary() {
  const { language, t, activeAudioId, playSpeech, searchQuery, setSearchQuery } = useApp();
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
    { id: 'allopathy', label: t.library.disciplines.allopathy, icon: ShieldCheck },
  ];

  const selectedChapter = SEED_CHAPTERS.find(c => c.id === selectedChapterId) || SEED_CHAPTERS[0];
  const localizedChapter = getLocalizedBookChapter(selectedChapter, language);

  const trimmedSearch = searchQuery.trim();

  // Filter verified chunks by active search across ALL chapters OR selected chapter + treatment discipline
  const filteredChunks = useMemo(() => {
    const basePool = trimmedSearch ? findMatchingChunks(trimmedSearch, 20) : SEED_CHUNKS;

    return basePool.filter(chunk => {
      if (!trimmedSearch && chunk.chapter_id !== selectedChapterId) return false;
      const systems = (chunk.treatment_systems || []).join(' ').toLowerCase();
      if (selectedCategory === 'all' || selectedCategory === 'gow-health') return true;
      if (selectedCategory === 'natural-remedies') {
        return (
          chunk.ingredients.length > 0 ||
          systems.includes('home') ||
          systems.includes('backyard') ||
          systems.includes('herbs')
        );
      }
      if (selectedCategory === 'ayurveda') return systems.includes('ayurveda');
      if (selectedCategory === 'allopathy') return systems.includes('allopathy') || systems.includes('reference table');
      if (selectedCategory === 'homeopathy') return systems.includes('homeopathy');
      return true;
    });
  }, [trimmedSearch, selectedChapterId, selectedCategory]);

  const chapterCatalogEntries = GO_SANJEEVANI_CATALOG.filter(entry => {
    if (trimmedSearch) {
      const q = trimmedSearch.toLowerCase();
      return (
        entry.section_code.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        entry.topic_te.toLowerCase().includes(q)
      );
    }
    return entry.chapter_number === selectedChapter.chapter_number;
  });

  const speakRemedy = (chunk: BookChunk) => {
    const localized = getLocalizedBookChunk(chunk, language);
    const contentToRead = `${localized.sectionTitle}. ${localized.content}. ${
      localized.ingredients.length > 0 ? `${t.library.ingredients}: ${localized.ingredients.join(', ')}` : ''
    }`;
    playSpeech(chunk.id, contentToRead);
  };

  const activeCategoryLabel = categoryOptions.find(c => c.id === selectedCategory)?.label || t.library.disciplines.all;

  return (
    <div className="w-full p-3 sm:p-5 lg:p-6 space-y-5 pb-24 md:pb-8">
      {/* Header + Inline Library Search */}
      <div className="bg-[#FFFAED] rounded-3xl p-5 border border-[#E9D4AE] shadow-card space-y-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <div className="inline-flex items-center space-x-1.5 text-[#3B5E1A] text-xs font-bold uppercase tracking-wider mb-1 bg-[#81ae46]/20 px-2.5 py-0.5 rounded-full border border-[#81ae46]/30">
              <BookOpen className="w-3.5 h-3.5 text-[#3B5E1A]" />
              <span>{t.library.title}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#382820] leading-tight">
              {t.library.codexTitle}
            </h2>
            <p className="text-xs text-[#79513A] mt-1 leading-relaxed font-medium">
              {t.library.subtitle}
            </p>
          </div>

          {/* Search input synced with global searchQuery */}
          <div className="relative w-full md:w-80 flex items-center">
            <Search className="w-4 h-4 text-[#79513A] absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.actions.searchPlaceholder}
              className="w-full pl-9 pr-8 py-2.5 bg-[#FFFDF7] text-[#382820] text-xs rounded-2xl border border-[#E9D4AE] focus:outline-none focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 p-1 text-[#79513A] hover:text-[#382820]"
                aria-label={t.library.clearSearch}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {trimmedSearch && (
          <div className="flex items-center justify-between bg-[#F5E1BA]/60 px-3.5 py-2 rounded-2xl text-xs">
            <span className="font-bold text-[#382820]">
              {t.library.searchActivePrefix} &quot;{trimmedSearch}&quot; ({filteredChunks.length})
            </span>
            <button
              onClick={() => setSearchQuery('')}
              className="font-extrabold text-[#B85A2B] hover:underline"
            >
              {t.library.clearSearch}
            </button>
          </div>
        )}
      </div>

      {/* Desktop 2-Column Workspace: Filters/Chapters Left + Cards Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-[80px]">
          {/* Discipline Filter */}
          <div className="bg-[#FFFAED] rounded-3xl p-4 border border-[#E9D4AE] shadow-card space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-[#B85A2B]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#382820]">
                  {t.library.treatmentDisciplines}
                </h3>
              </div>
              <span className="text-[10px] font-bold text-[#3B5E1A] bg-[#81ae46]/20 border border-[#81ae46]/30 px-2 py-0.5 rounded-full truncate">
                {activeCategoryLabel}
              </span>
            </div>

            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as TreatmentCategory)}
                aria-label={t.library.selectDisciplineAria}
                className="w-full appearance-none bg-[#FFFDF7] text-[#382820] text-xs font-bold py-2.5 pl-3.5 pr-9 rounded-2xl border border-[#E9D4AE] focus:outline-none focus:ring-2 focus:ring-[#FFBC4C] cursor-pointer"
              >
                {categoryOptions.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#79513A] absolute right-3 top-3 pointer-events-none" />
            </div>

            <div className="grid grid-cols-3 lg:grid-cols-2 gap-2 pt-1">
              {categoryOptions.map(cat => {
                const isSelected = selectedCategory === cat.id;
                const IconComp = cat.icon;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`p-2.5 rounded-2xl flex flex-col items-center justify-center text-center transition border ${
                      isSelected
                        ? 'bg-[#81ae46]/20 border-[#81ae46] text-[#24420A] shadow-sm font-black'
                        : 'bg-[#FFFDF7] border-[#E9D4AE] text-[#79513A] hover:bg-[#81ae46]/10'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center mb-1 transition ${
                        isSelected ? 'bg-[#81ae46] text-white' : 'bg-[#F5E1BA] text-[#614337]'
                      }`}
                    >
                      <IconComp className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold leading-tight line-clamp-1">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chapters Selector */}
          {!trimmedSearch && (
            <div className="flex lg:flex-col space-x-2 lg:space-x-0 lg:space-y-2 overflow-x-auto lg:overflow-visible pb-1 no-scrollbar">
              {SEED_CHAPTERS.map(ch => {
                const isSelected = ch.id === selectedChapterId;
                const localizedCh = getLocalizedBookChapter(ch, language);
                return (
                  <button
                    key={ch.id}
                    onClick={() => setSelectedChapterId(ch.id)}
                    className={`flex-shrink-0 lg:w-full px-4 py-3 rounded-2xl text-xs font-bold transition text-left border ${
                      isSelected
                        ? 'bg-[#FFBC4C] text-[#382820] border-[#D89B42] shadow-tactile font-black'
                        : 'bg-[#FFFAED] text-[#79513A] border-[#E9D4AE] hover:bg-[#81ae46]/15 hover:border-[#81ae46]'
                    }`}
                  >
                    <div className="text-[9px] opacity-80 uppercase tracking-wider text-[#79513A]">
                      {t.library.chapter} {ch.chapter_number} • {t.library.page} {ch.page_start}–{ch.page_end}
                    </div>
                    <div className="max-w-[160px] lg:max-w-none truncate mt-0.5">{localizedCh.title}</div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Main Knowledge Cards Column */}
        <div className="lg:col-span-8 space-y-4">
          {!trimmedSearch && (
            <div className="bg-[#81ae46]/20 border border-[#81ae46]/30 rounded-2xl p-3.5 flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <span className="font-extrabold text-[#382820] block truncate">{localizedChapter.title}</span>
                <p className="text-[11px] text-[#3B5E1A] font-medium">
                  {t.library.page} {selectedChapter.page_start} - {selectedChapter.page_end}
                </p>
              </div>
              <span className="bg-[#B85A2B] text-white text-[10px] font-bold px-2.5 py-1 rounded-xl flex items-center space-x-1 shadow-sm flex-shrink-0">
                <ShieldCheck className="w-3 h-3 text-[#EAF3DF]" />
                <span>{t.actions.verifiedBadge}</span>
              </span>
            </div>
          )}

          {filteredChunks.length === 0 ? (
            <div className="bg-[#FFFAED] rounded-3xl border border-[#E9D4AE] p-6 text-center space-y-2">
              <p className="text-xs text-[#79513A] font-medium">{t.library.noEntriesInDiscipline}</p>
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className="text-xs font-bold text-[#B85A2B] underline"
                >
                  {t.library.viewAllEntries}
                </button>
                {trimmedSearch && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-xs font-bold text-[#3B5E1A] underline"
                  >
                    {t.library.clearSearch}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {filteredChunks.map(chunk => {
                const isPlaying = activeAudioId === chunk.id;
                const localized = getLocalizedBookChunk(chunk, language);

                return (
                  <div
                    key={chunk.id}
                    className="bg-[#FFFAED] rounded-3xl border border-[#E9D4AE] p-4 sm:p-5 shadow-card space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider text-[#3B5E1A] bg-[#81ae46]/20 px-2.5 py-0.5 rounded-lg mb-1 border border-[#81ae46]/30">
                            📖 {t.library.page} {chunk.page_number}
                          </span>
                          <h3 className="font-black text-sm text-[#382820] leading-snug">
                            {localized.sectionTitle}
                          </h3>
                        </div>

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

                      <p className="text-xs text-[#382820] leading-relaxed bg-[#FFFDF7] p-3.5 rounded-2xl border border-[#E9D4AE]">
                        {localized.content}
                      </p>

                      {localized.ingredients.length > 0 && (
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
                      )}

                      {localized.preparationSteps.length > 0 && (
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
                      )}
                    </div>

                    <div className="space-y-2.5 pt-1">
                      {localized.dosage && (
                        <div className="text-xs text-[#382820] bg-[#81ae46]/15 p-3 rounded-2xl border border-[#81ae46]/30">
                          <strong className="text-[#3B5E1A] block mb-0.5">{t.library.dosage}:</strong>
                          {localized.dosage}
                        </div>
                      )}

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
                  </div>
                );
              })}
            </div>
          )}

          {/* Chapter Section Index (strict language purity: Telugu topics shown only in Telugu mode) */}
          <div className="bg-[#FFFAED] rounded-3xl border border-[#E9D4AE] p-4 shadow-card space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#382820]">
                {t.library.chapter} {selectedChapter.chapter_number} • {chapterCatalogEntries.length} Sections
              </h3>
              <span className="text-[10px] font-bold text-[#79513A]">
                {chapterCatalogEntries.filter(e => e.verification_status === 'Published').length} {t.admin.verifiedActive}
              </span>
            </div>
            <div className="max-h-64 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-1.5 pr-1">
              {chapterCatalogEntries.map(entry => {
                const matchingChunk = SEED_CHUNKS.find(c => c.section_code === entry.section_code);
                const localizedEntryTitle =
                  language === 'te'
                    ? entry.topic_te
                    : language === 'hi'
                    ? matchingChunk
                      ? getLocalizedBookChunk(matchingChunk, 'hi').sectionTitle
                      : entry.category
                    : matchingChunk
                    ? getLocalizedBookChunk(matchingChunk, 'en').sectionTitle
                    : entry.category;

                return (
                  <div
                    key={entry.knowledge_id}
                    className="flex items-center justify-between gap-2 bg-[#FFFDF7] px-3 py-2 rounded-xl border border-[#E9D4AE] text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] font-bold text-[#B85A2B] mr-1.5">
                        {entry.section_code}
                      </span>
                      <span className="font-semibold text-[#382820] truncate">{localizedEntryTitle}</span>
                      <span className="block text-[10px] text-[#79513A]">
                        {t.library.page} {entry.book_page_start}
                        {entry.book_page_end !== entry.book_page_start ? `–${entry.book_page_end}` : ''}
                      </span>
                    </div>
                    <span
                      className={`flex-shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        entry.verification_status === 'Published'
                          ? 'bg-[#E2F0E6] text-[#2E7D32]'
                          : entry.verification_status === 'Needs Review'
                          ? 'bg-[#FDEDEC] text-[#C0392B]'
                          : 'bg-[#F5E1BA] text-[#79513A]'
                      }`}
                    >
                      {entry.verification_status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
