'use client';

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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
  NDDB_EVM_COLLECTION,
  EVM_COVER_ASSET,
  EvmTopic,
  topicMatchesFilters,
  getActiveVariant,
  buildEvmSpeechText,
} from '@/lib/data/nddb-evm-2021';
import { EvmTopicDialog } from './EvmTopicDialog';
import {
  BookOpen,
  Volume2,
  VolumeX,
  ShieldCheck,
  AlertCircle,
  AlertTriangle,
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
  Pin,
  Bookmark,
} from 'lucide-react';
import { BookChunk } from '@/lib/types';

type TreatmentCategory = 'all' | 'gow-health' | 'natural-remedies' | 'ayurveda' | 'homeopathy' | 'allopathy';

const SAVED_EVM_KEY = 'gomitra_saved_evm_topics_v1';
const EVM_COLLECTION_ID = NDDB_EVM_COLLECTION.collectionId; // 'nddb-evm-2021-en'

const CHAPTER_ART_MAP: Record<number, string> = {
  1: '/images/redesign/chapter-health.jpg',
  2: '/images/redesign/resting-calf.jpg',
  3: '/images/surabhi/card-health.jpg',
  4: '/images/surabhi/card-care.jpg',
  5: '/images/redesign/nutrition-basket.jpg',
};

export function BookLibrary() {
  const { language, t, activeAudioId, playSpeech, stopSpeech, searchQuery, setSearchQuery } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Honour explicit URL selection (?collection=... or existing global search)
  const urlCollection = searchParams.get('collection');
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>(() => {
    if (urlCollection) return urlCollection;
    if (searchQuery.trim()) return SEED_CHAPTERS[0].id;
    return EVM_COLLECTION_ID;
  });

  useEffect(() => {
    if (urlCollection) {
      setSelectedCollectionId(urlCollection);
    } else if (!searchQuery.trim()) {
      setSelectedCollectionId(EVM_COLLECTION_ID);
    }
  }, [urlCollection, searchQuery]);

  const handleSelectCollection = useCallback(
    (collectionId: string) => {
      setSelectedCollectionId(collectionId);
      setMobilePickerOpen(false);
      if (collectionId === EVM_COLLECTION_ID && searchQuery.trim()) {
        setSearchQuery('');
      }
      const params = new URLSearchParams(searchParams.toString());
      if (collectionId === EVM_COLLECTION_ID) params.delete('collection');
      else params.set('collection', collectionId);
      const qs = params.toString();
      router.push(qs ? `/library?${qs}` : '/library', { scroll: false });
    },
    [router, searchParams, searchQuery, setSearchQuery]
  );

  // Mobile collection picker toggle
  const [mobilePickerOpen, setMobilePickerOpen] = useState(false);

  // NDDB Ethnoveterinary Care state
  const [evmSearch, setEvmSearch] = useState('');
  const [evmGroup, setEvmGroup] = useState('all');
  const [evmSavedOnly, setEvmSavedOnly] = useState(false);
  const [savedKeys, setSavedKeys] = useState<string[]>([]);
  const [variantSelections, setVariantSelections] = useState<Record<string, string>>({
    mastitis: 'mastitis-water',
  });
  const [openTopic, setOpenTopic] = useState<EvmTopic | null>(null);
  const topicTriggerRef = useRef<HTMLButtonElement | null>(null);

  // Load saved topics keyed by userId::collectionId::topicId::page
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVED_EVM_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed)) setSavedKeys(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const makeSaveKey = (topicId: string, pdfPage: number) =>
    `user-demo::${EVM_COLLECTION_ID}::${topicId}::${pdfPage}`;

  const isTopicSaved = (topic: EvmTopic, pdfPage: number) =>
    savedKeys.includes(makeSaveKey(topic.id, pdfPage));

  const toggleSaveTopic = (topic: EvmTopic, pdfPage: number) => {
    const key = makeSaveKey(topic.id, pdfPage);
    setSavedKeys(prev => {
      const next = prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key];
      try {
        localStorage.setItem(SAVED_EVM_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  };

  const handleSelectVariant = (topicId: string, variantId: string) => {
    stopSpeech();
    setVariantSelections(prev => ({ ...prev, [topicId]: variantId }));
  };

  const handleToggleListenEvm = (topic: EvmTopic, variantId?: string) => {
    const variant = getActiveVariant(topic, variantId);
    const audioId = `${EVM_COLLECTION_ID}:${topic.id}:${variant?.id || 'default'}`;
    playSpeech(audioId, buildEvmSpeechText(topic, variant));
  };

  const closeTopicDialog = useCallback(() => {
    setOpenTopic(null);
    requestAnimationFrame(() => topicTriggerRef.current?.focus());
  }, []);

  // Existing collections state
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

  const isEvmActive = selectedCollectionId === EVM_COLLECTION_ID && !searchQuery.trim();
  const selectedChapter =
    SEED_CHAPTERS.find(c => c.id === selectedCollectionId) || SEED_CHAPTERS[0];
  const localizedChapter = getLocalizedBookChapter(selectedChapter, language);
  const trimmedSearch = searchQuery.trim();

  const filteredEvmTopics = useMemo(() => {
    return NDDB_EVM_COLLECTION.topics.filter(topic => {
      if (!topicMatchesFilters(topic, evmSearch, evmGroup)) return false;
      if (evmSavedOnly) {
        const activeVar = getActiveVariant(topic, variantSelections[topic.id]);
        const pg = activeVar ? activeVar.pdfPage : topic.pdfPage || 2;
        return savedKeys.includes(makeSaveKey(topic.id, pg));
      }
      return true;
    });
  }, [evmSearch, evmGroup, evmSavedOnly, savedKeys, variantSelections]);

  const filteredChunks = useMemo(() => {
    const basePool = trimmedSearch ? findMatchingChunks(trimmedSearch, 20) : SEED_CHUNKS;

    return basePool.filter(chunk => {
      if (!trimmedSearch && chunk.chapter_id !== selectedChapter.id) return false;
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
      if (selectedCategory === 'allopathy') {
        return systems.includes('allopathy') || systems.includes('reference table');
      }
      if (selectedCategory === 'homeopathy') return systems.includes('homeopathy');
      return true;
    });
  }, [trimmedSearch, selectedChapter.id, selectedCategory]);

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
      localized.ingredients.length > 0
        ? `${t.library.ingredients}: ${localized.ingredients.join(', ')}`
        : ''
    }`;
    playSpeech(chunk.id, contentToRead);
  };

  const renderCollectionList = () => (
    <div className="space-y-2">
      {/* PINNED TOP COLLECTION — Always first, independent of sorting */}
      <button
        type="button"
        onClick={() => handleSelectCollection(EVM_COLLECTION_ID)}
        className={`w-full p-3 rounded-[16px] text-left transition border focus:outline-none focus-visible:ring-2 focus-visible:ring-[#204C3B] ${
          isEvmActive
            ? 'bg-[#E9F0E1] border-[#204C3B] text-[#204C3B]'
            : 'bg-[#E9F0E1]/55 border-[#D4DFC8] text-[#30271F] hover:bg-[#E9F0E1]'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <span className="w-8 h-8 rounded-[10px] bg-[#204C3B] text-white flex items-center justify-center flex-shrink-0 mt-0.5">
            <Pin className="w-4 h-4" strokeWidth={1.8} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-bold leading-snug text-[#204C3B]">
              Ethnoveterinary Care
            </div>
            <div className="text-[13px] font-medium text-[#30271F] leading-snug mt-0.5">
              Prof. N. Punniamurthy
            </div>
            <div className="text-[12px] font-medium text-[#70685E] mt-0.5">
              NDDB · 21 topics
            </div>
          </div>
        </div>
      </button>

      <div className="h-px bg-[#E7E1D4] my-2" />

      {/* Existing Care Reference Collections */}
      {SEED_CHAPTERS.map(ch => {
        const isSelected = !isEvmActive && !trimmedSearch && ch.id === selectedChapter.id;
        const localizedCh = getLocalizedBookChapter(ch, language);
        const artSrc = CHAPTER_ART_MAP[ch.chapter_number] || '/images/redesign/chapter-health.jpg';

        return (
          <button
            key={ch.id}
            type="button"
            onClick={() => handleSelectCollection(ch.id)}
            className={`w-full p-2 rounded-[14px] flex items-center gap-3 text-left transition min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#204C3B] ${
              isSelected
                ? 'bg-[#E9F0E1] text-[#204C3B]'
                : 'bg-transparent hover:bg-[#FAF7EF] text-[#30271F]'
            }`}
          >
            <div className="w-12 h-12 rounded-[12px] overflow-hidden bg-[#FFFEFA] border border-[#E7E1D4] flex-shrink-0">
              <img
                src={artSrc}
                alt={localizedCh.title}
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div
                className={`text-[14px] font-bold leading-snug line-clamp-2 ${
                  isSelected ? 'text-[#204C3B]' : 'text-[#30271F]'
                }`}
              >
                {localizedCh.title}
              </div>
              <div className="text-[12px] font-medium text-[#70685E] mt-0.5">
                pp. {ch.page_start}–{ch.page_end}
              </div>
            </div>
            <ChevronRight
              className={`w-4 h-4 flex-shrink-0 ${
                isSelected ? 'text-[#204C3B]' : 'text-[#70685E]'
              }`}
              strokeWidth={1.8}
            />
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="gm-page-enter w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-6 pb-28 md:pb-10 space-y-5 bg-[#FAF7EF] min-h-[calc(100dvh-72px)]">
      {/* Main Care Guide Header + Global Search across existing collections */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1">
        <div className="space-y-1">
          <h1 className="gm-page-title text-[#204C3B]">Care Guide</h1>
          <p className="text-[15px] font-medium text-[#70685E]">
            Explore traditional cattle-care collections and verified references.
          </p>
        </div>

        <div className="relative w-full md:w-80 flex items-center">
          <Search
            className="w-[18px] h-[18px] text-[#70685E] absolute left-3.5 pointer-events-none"
            strokeWidth={1.8}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search all collections…"
            aria-label="Search all Care Guide collections"
            className="w-full h-11 pl-10 pr-9 bg-[#FFFEFA] text-[#30271F] text-[14px] rounded-[12px] border border-[#E7E1D4] focus:outline-none focus:border-[#204C3B] placeholder-[#70685E]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 p-1 text-[#70685E] hover:text-[#30271F]"
              aria-label={t.library.clearSearch}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Desktop 285px Care Collections Rail + Main Area (24px gap) */}
      <div className="grid grid-cols-1 lg:grid-cols-[285px_minmax(0,1fr)] gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block space-y-4 lg:sticky lg:top-[92px]">
          <div className="rounded-[20px] bg-[#FFFEFA] border border-[#E7E1D4] p-3.5 space-y-3 shadow-[0_2px_10px_rgba(48,39,31,0.03)]">
            <div className="px-1.5 flex items-center justify-between border-b border-[#E7E1D4] pb-2">
              <h2 className="text-[13px] font-bold uppercase tracking-wider text-[#915123]">
                Care Collections
              </h2>
              <span className="text-[12px] font-medium text-[#70685E]">
                {SEED_CHAPTERS.length + 1}
              </span>
            </div>
            {renderCollectionList()}
          </div>
        </aside>

        {/* Mobile / Tablet Collection Picker — shows full pinned name + author BEFORE opening */}
        <div className="lg:hidden rounded-[20px] bg-[#FFFEFA] border border-[#E7E1D4] overflow-hidden">
          <button
            type="button"
            onClick={() => setMobilePickerOpen(v => !v)}
            aria-expanded={mobilePickerOpen}
            aria-label="Choose Care Collection"
            className="w-full min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 text-left"
          >
            <div className="min-w-0">
              <div className="text-[12px] font-bold uppercase tracking-wider text-[#915123]">
                Care Collections
              </div>
              <div className="text-[15px] font-bold text-[#204C3B] leading-snug">
                {isEvmActive ? 'Ethnoveterinary Care' : localizedChapter.title}
              </div>
              {isEvmActive && (
                <div className="text-[13px] font-medium text-[#70685E]">
                  Prof. N. Punniamurthy · NDDB · 21 topics
                </div>
              )}
            </div>
            {mobilePickerOpen ? (
              <ChevronUp className="w-5 h-5 text-[#204C3B] flex-shrink-0" />
            ) : (
              <ChevronDown className="w-5 h-5 text-[#204C3B] flex-shrink-0" />
            )}
          </button>

          {mobilePickerOpen && (
            <div className="px-3.5 pb-3.5 pt-2 border-t border-[#E7E1D4]">
              {renderCollectionList()}
            </div>
          )}
        </div>

        {/* MAIN READING AREA */}
        <div className="min-w-0 space-y-5">
          {isEvmActive ? (
            <>
              {/* Pinned NDDB Collection Banner (solid pale sage, exact credits left, restrained right image slot) */}
              <div className="rounded-[20px] bg-[#E9F0E1] border border-[#D4DFC8] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="space-y-1.5 min-w-0">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFFEFA] border border-[#D4DFC8] text-[#204C3B] text-[12px] font-semibold">
                    <Pin className="w-3.5 h-3.5" strokeWidth={1.8} />
                    <span>{NDDB_EVM_COLLECTION.statusLabel}</span>
                  </div>
                  <h2 className="gm-heading text-[28px] sm:text-[32px] leading-tight text-[#204C3B]">
                    Ethnoveterinary Care
                  </h2>
                  <p className="text-[15px] font-semibold text-[#30271F]">
                    Technical inputs by Prof. N. Punniamurthy
                  </p>
                  <p className="text-[14px] text-[#70685E]">
                    National Dairy Development Board, Anand · July 2021
                  </p>
                  <p className="text-[14px] font-semibold text-[#915123]">
                    21 topics · 22 reference pages
                  </p>
                </div>

                {EVM_COVER_ASSET.status !== 'pending' && EVM_COVER_ASSET.path ? (
                  <div className="w-full md:w-[300px] aspect-video rounded-[16px] overflow-hidden border border-[#D4DFC8] flex-shrink-0">
                    <img
                      src={EVM_COVER_ASSET.path}
                      alt={EVM_COVER_ASSET.alt}
                      width={EVM_COVER_ASSET.width || 1600}
                      height={EVM_COVER_ASSET.height || 900}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="hidden md:flex w-[260px] h-[140px] rounded-[16px] bg-[#FAF7EF] border border-[#D4DFC8] items-center justify-center text-[13px] font-medium text-[#70685E] text-center px-4 flex-shrink-0">
                    Cover photo pending
                  </div>
                )}
              </div>

              {/* Booklet Disclosure */}
              <div className="rounded-[16px] bg-[#FFFEFA] border border-[#E7E1D4] p-4 flex items-start gap-2.5 text-[14px] text-[#30271F]">
                <AlertCircle className="w-[18px] h-[18px] text-[#915123] flex-shrink-0 mt-0.5" strokeWidth={1.8} />
                <p className="leading-[1.5]">
                  <strong className="text-[#204C3B]">Booklet disclosure:</strong>{' '}
                  {NDDB_EVM_COLLECTION.disclosure}
                </p>
              </div>

              {/* Local Search, Topic-Group Dropdown, Saved Toggle */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-wrap">
                <div className="relative flex-1 min-w-[220px]">
                  <Search
                    className="w-[18px] h-[18px] text-[#70685E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.8}
                  />
                  <input
                    type="search"
                    value={evmSearch}
                    onChange={e => setEvmSearch(e.target.value)}
                    placeholder="Search topic, alternative wording, or ingredient"
                    aria-label="Search Ethnoveterinary Care topics"
                    className="w-full h-11 pl-10 pr-9 rounded-[12px] bg-[#FFFEFA] border border-[#E7E1D4] text-[14px] text-[#30271F] placeholder-[#70685E] focus:outline-none focus:border-[#204C3B]"
                  />
                  {evmSearch && (
                    <button
                      type="button"
                      onClick={() => setEvmSearch('')}
                      aria-label="Clear topic search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#70685E] hover:text-[#30271F]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="relative sm:w-[220px]">
                  <select
                    value={evmGroup}
                    onChange={e => setEvmGroup(e.target.value)}
                    aria-label="Filter by topic group"
                    className="w-full h-11 pl-3.5 pr-9 rounded-[12px] bg-[#FFFEFA] border border-[#E7E1D4] text-[14px] font-semibold text-[#30271F] focus:outline-none focus:border-[#204C3B] cursor-pointer !appearance-none bg-none"
                    style={{ appearance: 'none', WebkitAppearance: 'none', MozAppearance: 'none', backgroundImage: 'none' }}
                  >
                    <option value="all">All 8 topic groups</option>
                    {NDDB_EVM_COLLECTION.categories.map(cat => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="w-4 h-4 text-[#70685E] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.8}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setEvmSavedOnly(v => !v)}
                  className={`min-h-[44px] px-4 rounded-[12px] border text-[14px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    evmSavedOnly
                      ? 'bg-[#204C3B] border-[#204C3B] text-white'
                      : 'bg-[#FFFEFA] border-[#E7E1D4] text-[#30271F] hover:bg-[#E9F0E1]'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${evmSavedOnly ? 'fill-current' : ''}`} strokeWidth={1.8} />
                  <span>Saved</span>
                </button>
              </div>

              <div className="text-[13px] font-medium text-[#70685E] px-0.5">
                Showing {filteredEvmTopics.length} of {NDDB_EVM_COLLECTION.topics.length} topics
              </div>

              {/* Two Equal Article Cards per Row on Desktop */}
              {filteredEvmTopics.length === 0 ? (
                <div className="rounded-[20px] bg-[#FFFEFA] border border-[#E7E1D4] p-8 text-center space-y-3">
                  <p className="text-[16px] font-semibold text-[#30271F]">
                    {evmSavedOnly ? 'No saved topics match this view.' : 'No matching care topics found.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEvmSearch('');
                      setEvmGroup('all');
                      setEvmSavedOnly(false);
                    }}
                    className="min-h-[44px] px-5 rounded-[12px] bg-[#204C3B] text-white text-[14px] font-semibold"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
                  {filteredEvmTopics.map(topic => {
                    const activeVar = getActiveVariant(topic, variantSelections[topic.id]);
                    const displayPdfPage = activeVar ? activeVar.pdfPage : topic.pdfPage || 2;
                    const displaySummary = activeVar ? activeVar.summary : topic.summary;
                    const displayIngredients = activeVar
                      ? activeVar.ingredientLabels
                      : topic.ingredientLabels || [];
                    const saved = isTopicSaved(topic, displayPdfPage);
                    const shownIngredients = displayIngredients.slice(0, 3);
                    const extraCount = Math.max(0, displayIngredients.length - 3);
                    const audioId = `${EVM_COLLECTION_ID}:${topic.id}:${activeVar?.id || 'default'}`;
                    const isSpeaking = activeAudioId === audioId;

                    return (
                      <article
                        key={topic.id}
                        className="rounded-[20px] bg-[#FFFEFA] border border-[#E7E1D4] p-5 shadow-[0_2px_10px_rgba(48,39,31,0.03)] flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-3">
                          {/* Group + Title + Save */}
                          <div className="flex items-start justify-between gap-2.5">
                            <div className="min-w-0 space-y-1">
                              <span className="text-[13px] font-bold text-[#915123]">
                                {topic.group}
                              </span>
                              <h3 className="gm-heading text-[22px] leading-snug text-[#204C3B]">
                                {topic.title}
                              </h3>
                            </div>

                            <button
                              type="button"
                              onClick={() => toggleSaveTopic(topic, displayPdfPage)}
                              aria-label={saved ? `Remove ${topic.title} from saved` : `Save ${topic.title}`}
                              className={`min-w-[44px] min-h-[44px] rounded-[12px] border flex items-center justify-center flex-shrink-0 transition-colors ${
                                saved
                                  ? 'bg-[#E9F0E1] border-[#204C3B] text-[#204C3B]'
                                  : 'bg-[#FAF7EF] border-[#E7E1D4] text-[#70685E] hover:text-[#204C3B]'
                              }`}
                            >
                              <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} strokeWidth={1.8} />
                            </button>
                          </div>

                          {/* Mastitis Two Clearly Labelled Variant Tabs */}
                          {topic.variants && topic.variants.length > 0 && (
                            <div
                              role="tablist"
                              aria-label={`${topic.title} preparations`}
                              className="flex flex-wrap gap-2"
                            >
                              {topic.variants.map(variant => {
                                const isSel = activeVar?.id === variant.id;
                                return (
                                  <button
                                    key={variant.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={isSel}
                                    onClick={() => handleSelectVariant(topic.id, variant.id)}
                                    className={`min-h-[40px] px-3 rounded-[10px] text-[13px] font-bold border transition-colors ${
                                      isSel
                                        ? 'bg-[#204C3B] text-white border-[#204C3B]'
                                        : 'bg-[#FAF7EF] text-[#30271F] border-[#E7E1D4] hover:bg-[#E9F0E1]'
                                    }`}
                                  >
                                    {variant.label} (p. {variant.pdfPage})
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* Urgent guidance FIRST, strictly above summary */}
                          {topic.urgentWarning && (
                            <div className="rounded-[12px] bg-[#FDF1EF] border border-[#ECC6C1] px-3.5 py-2.5 flex items-start gap-2 text-[13.5px] text-[#7A2A22]">
                              <AlertTriangle
                                className="w-4 h-4 text-[#B84035] flex-shrink-0 mt-0.5"
                                strokeWidth={1.9}
                              />
                              <p className="leading-[1.45] font-medium">{topic.urgentWarning}</p>
                            </div>
                          )}

                          {/* Plain-language summary */}
                          <p className="text-[15.5px] leading-[1.55] text-[#30271F]">
                            {displaySummary}
                          </p>

                          {/* Up to 3 labelled ingredient items + count */}
                          {shownIngredients.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                              {shownIngredients.map(ing => (
                                <span
                                  key={ing.label}
                                  className={`px-2.5 py-1 rounded-full text-[12px] font-semibold border ${
                                    ing.flag === 'hold_identity'
                                      ? 'bg-[#FFF4E8] border-[#E8C5A0] text-[#915123]'
                                      : 'bg-[#FAF7EF] border-[#E7E1D4] text-[#30271F]'
                                  }`}
                                >
                                  {ing.label}
                                </span>
                              ))}
                              {extraCount > 0 && (
                                <span className="px-2 py-1 text-[12px] font-semibold text-[#70685E]">
                                  +{extraCount} more
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Card Footer */}
                        <div className="pt-3 border-t border-[#E7E1D4] flex flex-wrap items-center justify-between gap-2">
                          <div className="text-[12.5px] font-medium text-[#70685E]">
                            NDDB July 2021 ·{' '}
                            <strong className="text-[#30271F]">
                              {activeVar ? `PDF p. ${activeVar.pdfPage}` : topic.pdfPageLabel}
                            </strong>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleListenEvm(topic, activeVar?.id)}
                              aria-label={`Listen to ${topic.title}`}
                              className={`min-h-[44px] px-3 rounded-[12px] border text-[13px] font-semibold inline-flex items-center gap-1.5 ${
                                isSpeaking
                                  ? 'bg-[#FDF1EF] border-[#ECC6C1] text-[#B84035]'
                                  : 'bg-[#FAF7EF] border-[#E7E1D4] text-[#204C3B] hover:bg-[#E9F0E1]'
                              }`}
                            >
                              {isSpeaking ? (
                                <VolumeX className="w-4 h-4" />
                              ) : (
                                <Volume2 className="w-4 h-4" />
                              )}
                              <span>{isSpeaking ? 'Stop' : 'Listen'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={e => {
                                topicTriggerRef.current = e.currentTarget;
                                setOpenTopic(topic);
                              }}
                              className="min-h-[44px] px-4 rounded-[12px] bg-[#204C3B] hover:bg-[#173B2E] text-white text-[13px] font-semibold transition-colors"
                            >
                              Read guide
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            /* EXISTING CARE REFERENCE COLLECTIONS (preserved cleanly, zero "Go Sanjeevani" leaks!) */
            <div className="space-y-4">
              {trimmedSearch ? (
                <div className="rounded-[20px] bg-[#FFFEFA] border border-[#E7E1D4] px-5 py-3.5 flex items-center justify-between gap-2">
                  <span className="text-[15px] font-semibold text-[#30271F]">
                    {t.library.searchActivePrefix} &quot;{trimmedSearch}&quot; ({filteredChunks.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-[14px] font-semibold text-[#915123] hover:underline"
                  >
                    {t.library.clearSearch}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <span className="text-[12px] font-bold uppercase tracking-wider text-[#915123]">
                      Chapter {selectedChapter.chapter_number} · Pages {selectedChapter.page_start}–{selectedChapter.page_end}
                    </span>
                    <h2 className="gm-section-title mt-0.5 text-[#204C3B]">
                      {localizedChapter.title}
                    </h2>
                  </div>

                  <div className="relative sm:w-56">
                    <select
                      value={selectedCategory}
                      onChange={e => setSelectedCategory(e.target.value as TreatmentCategory)}
                      aria-label={t.library.selectDisciplineAria}
                      style={{ appearance: 'none', WebkitAppearance: 'none', backgroundImage: 'none' }}
                      className="w-full h-11 pl-3.5 pr-9 rounded-[12px] bg-[#FFFEFA] border border-[#E7E1D4] text-[14px] font-semibold text-[#30271F] focus:outline-none focus:border-[#204C3B] cursor-pointer"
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
              )}

              {filteredChunks.length === 0 ? (
                <div className="rounded-[20px] bg-[#FFFEFA] border border-[#E7E1D4] p-8 text-center space-y-3">
                  <p className="text-[15px] font-medium text-[#70685E]">
                    {t.library.noEntriesInDiscipline}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 rounded-[12px] bg-[#E9F0E1] text-[#204C3B] text-[14px] font-semibold"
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
                      (chunk.verification_status === 'Published' ||
                        chunk.verification_status === 'Verified');

                    return (
                      <article
                        key={chunk.id}
                        className="rounded-[20px] bg-[#FFFEFA] border border-[#E7E1D4] p-6 space-y-4 shadow-[0_2px_10px_rgba(48,39,31,0.03)]"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2 text-[13px] font-medium text-[#70685E]">
                              {chunk.section_code && (
                                <span className="font-semibold text-[#915123]">
                                  Section {chunk.section_code}
                                </span>
                              )}
                              <span>Care Reference · Page {chunk.page_number}</span>
                              {isGenuinelyVerified && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E9F0E1] text-[#204C3B] text-[12px] font-semibold">
                                  <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.8} />
                                  <span>{t.actions.verifiedBadge}</span>
                                </span>
                              )}
                            </div>
                            <h3 className="text-[19px] font-bold text-[#30271F] leading-snug">
                              {localized.sectionTitle}
                            </h3>
                          </div>

                          <button
                            type="button"
                            onClick={() => speakRemedy(chunk)}
                            className={`min-h-[44px] px-3.5 rounded-[12px] border text-[13px] font-semibold inline-flex items-center gap-1.5 flex-shrink-0 ${
                              isPlaying
                                ? 'bg-[#FDF1EF] border-[#ECC6C1] text-[#B84035]'
                                : 'bg-[#FAF7EF] border-[#E7E1D4] text-[#30271F] hover:bg-[#E9F0E1] hover:text-[#204C3B]'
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

                        <p
                          className={`text-[16px] leading-[1.65] text-[#30271F] max-w-[76ch] ${
                            isExpanded ? '' : 'line-clamp-3'
                          }`}
                        >
                          {localized.content}
                        </p>

                        <div className="gm-accordion-grid" data-open={isExpanded}>
                          <div className="gm-accordion-inner space-y-4 pt-1 max-w-[76ch]">
                            {localized.ingredients.length > 0 && (
                              <div className="rounded-[16px] bg-[#FAF7EF] border border-[#E7E1D4] p-4 space-y-2">
                                <div className="flex items-center gap-2 text-[14px] font-bold text-[#204C3B]">
                                  <Leaf className="w-[18px] h-[18px]" strokeWidth={1.8} />
                                  <span>{t.library.ingredients}</span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {localized.ingredients.map((ing, idx) => (
                                    <span
                                      key={idx}
                                      className="px-3 py-1 rounded-full bg-[#FFFEFA] border border-[#E7E1D4] text-[14px] text-[#30271F] font-medium"
                                    >
                                      {ing}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {localized.preparationSteps.length > 0 && (
                              <div className="rounded-[16px] bg-[#FAF7EF] border border-[#E7E1D4] p-4 space-y-2">
                                <div className="flex items-center gap-2 text-[14px] font-bold text-[#915123]">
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
                              <div className="rounded-[16px] bg-[#E9F0E1] p-4 flex items-start gap-2.5 text-[15px] text-[#204C3B]">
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

                            <div className="rounded-[16px] bg-[#FAF7EF] border border-[#E7E1D4] p-4 flex items-start gap-2.5 text-[14px] text-[#70685E]">
                              <Stethoscope className="w-[18px] h-[18px] text-[#64835B] flex-shrink-0 mt-0.5" strokeWidth={1.8} />
                              <span>
                                Consult a qualified veterinarian if symptoms persist, worsen, or involve fever or breathing difficulty.
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-1 border-t border-[#E7E1D4] flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedChunkIds(prev => ({
                                ...prev,
                                [chunk.id]: !prev[chunk.id],
                              }))
                            }
                            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#204C3B] hover:text-[#173B2E] min-h-[44px]"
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
              <div className="rounded-[20px] bg-[#FFFEFA] border border-[#E7E1D4] overflow-hidden">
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
                    <div className="px-6 pb-5 pt-2 border-t border-[#E7E1D4] max-h-72 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {chapterCatalogEntries.map(entry => {
                        const matchingChunk = SEED_CHUNKS.find(
                          c => c.section_code === entry.section_code
                        );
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
                            className="flex items-center justify-between gap-2 bg-[#FAF7EF] px-3.5 py-2.5 rounded-[12px] border border-[#E7E1D4] text-[13px]"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-[#915123] mr-1.5">
                                {entry.section_code}
                              </span>
                              <span className="font-semibold text-[#30271F]">
                                {localizedEntryTitle}
                              </span>
                              <span className="block text-[12px] text-[#70685E]">
                                pp. {entry.book_page_start}
                                {entry.book_page_end !== entry.book_page_start
                                  ? `–${entry.book_page_end}`
                                  : ''}
                              </span>
                            </div>
                            <span
                              className={`flex-shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                entry.verification_status === 'Published'
                                  ? 'bg-[#E9F0E1] text-[#204C3B]'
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
          )}
        </div>
      </div>

      {/* Accessible Reader Dialog / Mobile Sheet */}
      <EvmTopicDialog
        topic={openTopic}
        selectedVariantId={openTopic ? variantSelections[openTopic.id] : undefined}
        onSelectVariant={handleSelectVariant}
        isSaved={
          openTopic
            ? isTopicSaved(
                openTopic,
                getActiveVariant(openTopic, variantSelections[openTopic.id])?.pdfPage ||
                  openTopic.pdfPage ||
                  2
              )
            : false
        }
        onToggleSave={toggleSaveTopic}
        isSpeaking={
          openTopic
            ? activeAudioId ===
              `${EVM_COLLECTION_ID}:${openTopic.id}:${
                getActiveVariant(openTopic, variantSelections[openTopic.id])?.id || 'default'
              }`
            : false
        }
        onToggleListen={handleToggleListenEvm}
        onClose={closeTopicDialog}
      />
    </div>
  );
}
