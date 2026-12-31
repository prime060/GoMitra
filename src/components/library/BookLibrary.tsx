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
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Search,
  X,
  ClipboardList,
  Scale,
  Stethoscope,
} from 'lucide-react';
import { BookChunk } from '@/lib/types';

type TreatmentCategory = 'all' | 'gow-health' | 'natural-remedies' | 'ayurveda' | 'homeopathy' | 'allopathy';

const CHAPTER_ART_MAP: Record<number, string> = {
  1: '/images/redesign/chapter-health.jpg',
  2: '/images/redesign/resting-calf.jpg',
  3: '/images/surabhi/card-health.jpg',
  4: '/images/surabhi/card-care.jpg',
  5: '/images/redesign/nutrition-basket.jpg',
};

export function BookLibrary() {
  const { language, t, activeAudioId, playSpeech, searchQuery, setSearchQuery } = useApp();
  const [selectedChapterId, setSelectedChapterId] = useState<string>(SEED_CHAPTERS[0].id);
  const [selectedCategory, setSelectedCategory] = useState<TreatmentCategory>('all');
  const [expandedChunkIds, setExpandedChunkIds] = useState<Record<string, boolean>>({});
  const [showSectionIndex, setShowSectionIndex] = useState(false);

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

  const toggleExpand = (id: string) => {
    setExpandedChunkIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="gm-page-enter w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-6 pb-28 md:pb-10 space-y-5">
      {/* 165px Warm Parchment Header */}
      <div className="relative overflow-hidden rounded-[24px] bg-[#F5EFE2] border border-[#E7E0D3] min-h-[165px] flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:px-8">
        <div className="relative z-10 flex-1 max-w-2xl space-y-3">
          <div className="space-y-1">
            <h1 className="gm-page-title">Care Guide</h1>
            <p className="text-[15px] font-medium text-[#70685E]">
              Explore traditional knowledge of cattle care.
            </p>
          </div>

          <div className="relative w-full max-w-xl flex items-center">
            <Search className="w-[19px] h-[19px] text-[#70685E] absolute left-4 pointer-events-none" strokeWidth={1.8} />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={t.actions.searchPlaceholder}
              className="w-full h-11 pl-11 pr-9 bg-[#FFFEFA] text-[#30271F] text-[15px] rounded-[14px] border border-[#E7E0D3] focus:outline-none focus:border-[#214D3C] placeholder-[#70685E]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 p-1 text-[#70685E] hover:text-[#30271F]"
                aria-label={t.library.clearSearch}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="relative z-10 hidden md:block w-[270px] h-[150px] flex-shrink-0 overflow-hidden rounded-[18px]">
          <img
            src="/images/redesign/care-guide-books.jpg"
            alt="Traditional Indian reference books and botanical ingredients"
            className="w-full h-full object-cover object-center"
          />
        </div>
      </div>

      {/* 300px Chapter Directory / Reading Area */}
      <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-5 items-start">
        {/* Chapter Directory (300px) */}
        <aside className="space-y-4 lg:sticky lg:top-[92px]">
          <div className="gm-card p-3 space-y-1.5">
            <div className="px-2.5 pt-1 pb-2 flex items-center justify-between border-b border-[#E7E0D3]">
              <h2 className="text-[13px] font-bold uppercase tracking-wider text-[#70685E]">
                Chapters
              </h2>
              <span className="text-[12px] font-semibold text-[#64835B]">
                {SEED_CHAPTERS.length} total
              </span>
            </div>

            {SEED_CHAPTERS.map(ch => {
              const isSelected = !trimmedSearch && ch.id === selectedChapterId;
              const localizedCh = getLocalizedBookChapter(ch, language);
              const artSrc = CHAPTER_ART_MAP[ch.chapter_number] || '/images/redesign/chapter-health.jpg';

              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    if (trimmedSearch) setSearchQuery('');
                    setSelectedChapterId(ch.id);
                  }}
                  className={`w-full p-2 rounded-[16px] flex items-center gap-3 text-left transition gm-btn-press ${
                    isSelected
                      ? 'bg-[#E9F0E1] text-[#214D3C]'
                      : 'bg-transparent hover:bg-[#FAF7EF] text-[#30271F]'
                  }`}
                >
                  <div className="w-[58px] h-[58px] rounded-[14px] overflow-hidden bg-[#FFFEFA] border border-[#E7E0D3] flex-shrink-0">
                    <img
                      src={artSrc}
                      alt={localizedCh.title}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-[14px] font-bold leading-snug line-clamp-2 ${
                        isSelected ? 'text-[#214D3C]' : 'text-[#30271F]'
                      }`}
                    >
                      {localizedCh.title}
                    </div>
                    <div className="text-[12px] font-medium text-[#70685E] mt-0.5">
                      pp. {ch.page_start}–{ch.page_end}
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-[18px] h-[18px] flex-shrink-0 ${
                      isSelected ? 'text-[#214D3C]' : 'text-[#70685E]'
                    }`}
                    strokeWidth={1.8}
                  />
                </button>
              );
            })}
          </div>

          {/* Discipline Filter */}
          <div className="gm-card p-4 space-y-2.5">
            <label
              htmlFor="discipline-select"
              className="text-[13px] font-bold uppercase tracking-wider text-[#70685E] block"
            >
              {t.library.treatmentDisciplines}
            </label>
            <div className="relative">
              <select
                id="discipline-select"
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value as TreatmentCategory)}
                className="w-full appearance-none bg-[#FAF7EF] text-[#30271F] text-[14px] font-semibold h-11 pl-3.5 pr-9 rounded-[12px] border border-[#E7E0D3] focus:outline-none focus:border-[#214D3C] cursor-pointer"
              >
                {categoryOptions.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#70685E] absolute right-3 top-3.5 pointer-events-none" />
            </div>
          </div>
        </aside>

        {/* Main Clear Reading Layout */}
        <div className="space-y-4 min-w-0">
          {trimmedSearch ? (
            <div className="gm-card px-5 py-3.5 flex items-center justify-between gap-2">
              <span className="text-[15px] font-semibold text-[#30271F]">
                {t.library.searchActivePrefix} &quot;{trimmedSearch}&quot; ({filteredChunks.length})
              </span>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[14px] font-semibold text-[#B96942] hover:underline"
              >
                {t.library.clearSearch}
              </button>
            </div>
          ) : (
            <div className="px-1 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <span className="text-[12px] font-semibold uppercase tracking-wider text-[#B96942]">
                  Chapter {selectedChapter.chapter_number} • Pages {selectedChapter.page_start}–{selectedChapter.page_end}
                </span>
                <h2 className="gm-section-title mt-0.5">{localizedChapter.title}</h2>
              </div>
              <span className="text-[13px] font-medium text-[#70685E]">
                {filteredChunks.length} reading entries
              </span>
            </div>
          )}

          {filteredChunks.length === 0 ? (
            <div className="gm-card p-8 text-center space-y-3">
              <p className="text-[15px] font-medium text-[#70685E]">
                {t.library.noEntriesInDiscipline}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-[12px] bg-[#E9F0E1] text-[#214D3C] text-[14px] font-semibold gm-btn-press"
              >
                {t.library.viewAllEntries}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredChunks.map(chunk => {
                const isPlaying = activeAudioId === chunk.id;
                const isExpanded = Boolean(expandedChunkIds[chunk.id]);
                const localized = getLocalizedBookChunk(chunk, language);
                const isGenuinelyVerified =
                  chunk.is_verified &&
                  (chunk.verification_status === 'Published' || chunk.verification_status === 'Verified');

                return (
                  <article key={chunk.id} className="gm-card p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-[13px] font-medium text-[#70685E]">
                          {chunk.section_code && (
                            <span className="font-semibold text-[#B96942]">
                              Section {chunk.section_code}
                            </span>
                          )}
                          <span>Go Sanjeevani • Page {chunk.page_number}</span>
                          {isGenuinelyVerified && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E9F0E1] text-[#214D3C] text-[12px] font-semibold">
                              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.8} />
                              <span>{t.actions.verifiedBadge}</span>
                            </span>
                          )}
                        </div>
                        <h3 className="text-[19px] font-bold text-[#30271F] leading-snug">
                          {localized.sectionTitle}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => speakRemedy(chunk)}
                          className={`h-10 px-3.5 rounded-[12px] border text-[13px] font-semibold inline-flex items-center gap-1.5 gm-btn-press ${
                            isPlaying
                              ? 'bg-[#FDF1EF] border-[#ECC6C1] text-[#B84035]'
                              : 'bg-[#FAF7EF] border-[#E7E0D3] text-[#30271F] hover:bg-[#E9F0E1] hover:text-[#214D3C]'
                          }`}
                        >
                          {isPlaying ? (
                            <VolumeX className="w-4 h-4" strokeWidth={1.8} />
                          ) : (
                            <Volume2 className="w-4 h-4" strokeWidth={1.8} />
                          )}
                          <span>{isPlaying ? 'Stop' : 'Listen'}</span>
                        </button>
                      </div>
                    </div>

                    {/* First 3 lines preview when collapsed; full comfortable width when expanded */}
                    <p
                      className={`text-[16px] leading-[1.65] text-[#30271F] max-w-[76ch] ${
                        isExpanded ? '' : 'line-clamp-3'
                      }`}
                    >
                      {localized.content}
                    </p>

                    {/* Expandable full article details */}
                    <div className="gm-accordion-grid" data-open={isExpanded}>
                      <div className="gm-accordion-inner space-y-4 pt-1 max-w-[76ch]">
                        {localized.ingredients.length > 0 && (
                          <div className="rounded-[16px] bg-[#FAF7EF] border border-[#E7E0D3] p-4 space-y-2">
                            <div className="flex items-center gap-2 text-[14px] font-bold text-[#214D3C]">
                              <Leaf className="w-[18px] h-[18px]" strokeWidth={1.8} />
                              <span>{t.library.ingredients}</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {localized.ingredients.map((ing, idx) => (
                                <span
                                  key={idx}
                                  className="px-3 py-1 rounded-full bg-[#FFFEFA] border border-[#E7E0D3] text-[14px] text-[#30271F] font-medium"
                                >
                                  {ing}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {localized.preparationSteps.length > 0 && (
                          <div className="rounded-[16px] bg-[#FAF7EF] border border-[#E7E0D3] p-4 space-y-2">
                            <div className="flex items-center gap-2 text-[14px] font-bold text-[#B96942]">
                              <ClipboardList className="w-[18px] h-[18px]" strokeWidth={1.8} />
                              <span>{t.library.steps}</span>
                            </div>
                            <ol className="list-decimal list-inside space-y-1.5 text-[15px] text-[#30271F] leading-relaxed">
                              {localized.preparationSteps.map((st, idx) => (
                                <li key={idx}>{st}</li>
                              ))}
                            </ol>
                          </div>
                        )}

                        {localized.dosage && (
                          <div className="rounded-[16px] bg-[#E9F0E1] p-4 flex items-start gap-2.5 text-[15px] text-[#214D3C]">
                            <Scale className="w-[19px] h-[19px] flex-shrink-0 mt-0.5" strokeWidth={1.8} />
                            <div>
                              <strong className="font-bold block">{t.library.dosage}</strong>
                              <span className="text-[#30271F]">{localized.dosage}</span>
                            </div>
                          </div>
                        )}

                        {localized.contraindications && (
                          <div className="rounded-[16px] bg-[#FDF1EF] border border-[#ECC6C1] p-4 flex items-start gap-2.5 text-[15px] text-[#7A2A22]">
                            <AlertCircle className="w-[19px] h-[19px] text-[#B84035] flex-shrink-0 mt-0.5" strokeWidth={1.8} />
                            <div>
                              <strong className="font-bold block">{t.library.contraindications}</strong>
                              <span>{localized.contraindications}</span>
                            </div>
                          </div>
                        )}

                        <div className="rounded-[16px] bg-[#FAF7EF] border border-[#E7E0D3] p-4 flex items-start gap-2.5 text-[14px] text-[#70685E]">
                          <Stethoscope className="w-[18px] h-[18px] text-[#64835B] flex-shrink-0 mt-0.5" strokeWidth={1.8} />
                          <span>
                            Consult a qualified veterinarian if symptoms persist, worsen, or involve fever or breathing difficulty.
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-1 border-t border-[#E7E0D3] flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => toggleExpand(chunk.id)}
                        className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#214D3C] hover:text-[#173B2E] py-1 gm-btn-press"
                      >
                        <span>{isExpanded ? 'Show less' : 'Read full article'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" strokeWidth={2} />
                        ) : (
                          <ChevronDown className="w-4 h-4" strokeWidth={2} />
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Collapsible Section Index */}
          <div className="gm-card overflow-hidden">
            <button
              type="button"
              onClick={() => setShowSectionIndex(v => !v)}
              className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-[#FAF7EF] transition"
            >
              <div>
                <h3 className="text-[16px] font-bold text-[#30271F]">
                  Chapter {selectedChapter.chapter_number} Section Index ({chapterCatalogEntries.length} sections)
                </h3>
                <p className="text-[13px] font-medium text-[#70685E]">
                  {chapterCatalogEntries.filter(e => e.verification_status === 'Published').length} published references
                </p>
              </div>
              {showSectionIndex ? (
                <ChevronUp className="w-5 h-5 text-[#70685E]" />
              ) : (
                <ChevronDown className="w-5 h-5 text-[#70685E]" />
              )}
            </button>

            <div className="gm-accordion-grid" data-open={showSectionIndex}>
              <div className="gm-accordion-inner">
                <div className="px-6 pb-5 pt-2 border-t border-[#E7E0D3] max-h-72 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-2.5">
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
                        className="flex items-center justify-between gap-2 bg-[#FAF7EF] px-3.5 py-2.5 rounded-[12px] border border-[#E7E0D3] text-[13px]"
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-[#B96942] mr-1.5">{entry.section_code}</span>
                          <span className="font-semibold text-[#30271F]">{localizedEntryTitle}</span>
                          <span className="block text-[12px] text-[#70685E]">
                            pp. {entry.book_page_start}
                            {entry.book_page_end !== entry.book_page_start ? `–${entry.book_page_end}` : ''}
                          </span>
                        </div>
                        <span
                          className={`flex-shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                            entry.verification_status === 'Published'
                              ? 'bg-[#E9F0E1] text-[#214D3C]'
                              : entry.verification_status === 'Needs Review'
                              ? 'bg-[#FDF1EF] text-[#B84035]'
                              : 'bg-[#FFF0D0] text-[#70685E]'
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
      </div>
    </div>
  );
}
