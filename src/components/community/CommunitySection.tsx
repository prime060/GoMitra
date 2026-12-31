'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { SAMPLE_COMMUNITY_CASES } from '@/lib/data/sample-cases';
import { CommunityCase } from '@/lib/types';
import {
  Plus,
  X,
  Camera,
  Send,
  Bookmark,
  Clock,
  Info,
  ThumbsUp,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  MoreHorizontal,
} from 'lucide-react';

type BreedKey = 'ongole' | 'gir' | 'sahiwal' | 'murrah' | 'desi';
const COMMUNITY_STORAGE_KEY = 'gomitra_community_cases_v2';
const SAVED_STORAGE_KEY = 'gomitra_community_saved_v1';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'GS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function CommunitySection() {
  const { language, t } = useApp();
  const [cases, setCases] = useState<CommunityCase[]>(SAMPLE_COMMUNITY_CASES);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [expandedCaseIds, setExpandedCaseIds] = useState<Record<string, boolean>>({});
  const [timelineOpenIds, setTimelineOpenIds] = useState<Record<string, boolean>>({});
  const [showNewCaseModal, setShowNewCaseModal] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // New Case form state
  const [newFarmerName, setNewFarmerName] = useState('');
  const [newVillage, setNewVillage] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newBreedKey, setNewBreedKey] = useState<BreedKey>('ongole');
  const [newPhotoUrl, setNewPhotoUrl] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COMMUNITY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CommunityCase[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Ensure sample cases always use our upgraded authentic photos instead of legacy logo.png
          const patched = parsed.map(item => {
            if (item.id === 'case-1' && (!item.photo_url || item.photo_url === '/images/logo.png')) {
              return { ...item, photo_url: '/images/redesign/community-ongole.jpg' };
            }
            if (item.id === 'case-2' && (!item.photo_url || item.photo_url === '/images/logo.png')) {
              return { ...item, photo_url: '/images/redesign/community-gir.jpg' };
            }
            return item;
          });
          setCases(patched);
        }
      }
      const bookmarks = localStorage.getItem(SAVED_STORAGE_KEY);
      if (bookmarks) {
        const parsed = JSON.parse(bookmarks) as string[];
        if (Array.isArray(parsed)) setSavedIds(parsed);
      }
    } catch {
      // ignore invalid cache
    }
  }, []);

  const persistCases = (nextCases: CommunityCase[]) => {
    setCases(nextCases);
    try {
      localStorage.setItem(COMMUNITY_STORAGE_KEY, JSON.stringify(nextCases));
    } catch {
      // ignore quota error
    }
  };

  const toggleSave = (id: string) => {
    setSavedIds(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      try {
        localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleUpvote = (caseId: string) => {
    persistCases(
      cases.map(c => (c.id === caseId ? { ...c, helpful_votes: c.helpful_votes + 1 } : c))
    );
  };

  const handleAddReply = (caseId: string, e: React.FormEvent) => {
    e.preventDefault();
    const text = (replyDrafts[caseId] || '').trim();
    if (!text) return;

    persistCases(
      cases.map(c => {
        if (c.id !== caseId) return c;
        return {
          ...c,
          community_responses: [
            ...c.community_responses,
            {
              author: t.community.farmerCaretakerDefault,
              role: 'farmer' as const,
              comment: text,
              comment_en: text,
              comment_te: text,
              comment_hi: text,
              time_ago: t.community.justNow,
              time_ago_en: t.community.justNow,
              time_ago_te: t.community.justNow,
              time_ago_hi: t.community.justNow,
              source_language: language,
            },
          ],
        };
      })
    );
    setReplyDrafts(prev => ({ ...prev, [caseId]: '' }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setNewPhotoUrl(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleCreateCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDescription.trim()) return;

    const breedDisplay = t.cows.breeds[newBreedKey];
    const newCase: CommunityCase = {
      id: `case-${Date.now()}`,
      farmer_name: newFarmerName.trim() || t.community.farmerCaretakerDefault,
      village_state: newVillage.trim() || '',
      title_en: newTitle.trim(),
      title_te: newTitle.trim(),
      title_hi: newTitle.trim(),
      description_en: newDescription.trim(),
      description_te: newDescription.trim(),
      description_hi: newDescription.trim(),
      photo_url: newPhotoUrl,
      cattle_breed: breedDisplay,
      condition_category: t.community.observedCareCategory,
      helpful_votes: 1,
      created_at: t.community.justNow,
      source_language: language,
      is_sample_data: false,
      recovery_updates: [
        {
          day_number: 1,
          title_en: t.community.day1ObservationTitle,
          title_te: t.community.day1ObservationTitle,
          title_hi: t.community.day1ObservationTitle,
          description_en: newDescription.trim(),
          description_te: newDescription.trim(),
          description_hi: newDescription.trim(),
          status: 'observed',
        },
      ],
      community_responses: [],
    };

    persistCases([newCase, ...cases]);
    setShowNewCaseModal(false);
    setNewFarmerName('');
    setNewVillage('');
    setNewTitle('');
    setNewDescription('');
    setNewPhotoUrl('');
  };

  return (
    <div className="gm-page-enter w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-6 pb-28 md:pb-10 space-y-5">
      {/* Compact 145px Panoramic Community Header */}
      <div className="relative overflow-hidden rounded-[24px] bg-[#F5EFE2] border border-[#E7E0D3] min-h-[145px] flex flex-col sm:flex-row sm:items-center justify-between">
        <img
          src="/images/redesign/community-header.jpg"
          alt="Indian cattle caretakers standing beside indigenous Gir and Ongole cattle"
          className="hidden sm:block absolute inset-y-0 right-0 h-full w-auto max-w-[66%] object-cover object-right pointer-events-none select-none"
        />
        <div
          className="hidden sm:block absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, #F5EFE2 0%, #F5EFE2 42%, rgba(245,239,226,0.68) 58%, rgba(245,239,226,0) 76%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 p-6 sm:px-8">
          <div className="space-y-1 max-w-md">
            <h1 className="gm-page-title">Gau Sevak Community</h1>
            <p className="text-[15px] font-medium text-[#70685E]">
              Stories, experiences and learning from fellow cattle caretakers.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowNewCaseModal(true)}
            className="h-12 px-5 rounded-[14px] bg-[#214D3C] hover:bg-[#173B2E] text-white text-[14px] font-semibold inline-flex items-center gap-2 shadow-sm gm-btn-press flex-shrink-0 w-fit"
          >
            <Plus className="w-[20px] h-[20px]" strokeWidth={1.8} />
            <span>Share a Case Study</span>
          </button>
        </div>

        <div className="sm:hidden h-32 w-full overflow-hidden">
          <img
            src="/images/redesign/community-header.jpg"
            alt="Indian cattle caretakers beside indigenous cattle"
            className="w-full h-full object-cover object-right"
          />
        </div>
      </div>

      {/* Compact Medical Disclaimer Information Bar */}
      <div className="rounded-[16px] bg-[#FFF0D0]/65 border border-[#E7E0D3] px-4 py-3 flex items-start gap-2.5 text-[14px] text-[#30271F]">
        <Info className="w-[18px] h-[18px] text-[#B96942] flex-shrink-0 mt-0.5" strokeWidth={1.8} />
        <p className="leading-snug font-medium">
          {t.community.warningNotice}{' '}
          <span className="text-[#70685E]">
            Sample photographs are AI-generated illustrative images, not clinical evidence.
          </span>
        </p>
      </div>

      {/* 2 Equal Columns on Desktop / Single Column on Mobile (max 680px card width) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {cases.map(caseItem => {
          const isTextExpanded = Boolean(expandedCaseIds[caseItem.id]);
          const isTimelineOpen = Boolean(timelineOpenIds[caseItem.id]);
          const isSaved = savedIds.includes(caseItem.id);
          const title =
            language === 'te' ? caseItem.title_te : language === 'hi' ? caseItem.title_hi : caseItem.title_en;
          const description =
            language === 'te'
              ? caseItem.description_te
              : language === 'hi'
              ? caseItem.description_hi
              : caseItem.description_en;
          const village =
            language === 'te'
              ? caseItem.village_state_te || caseItem.village_state
              : language === 'hi'
              ? caseItem.village_state_hi || caseItem.village_state
              : caseItem.village_state;
          const breed =
            language === 'te'
              ? caseItem.cattle_breed_te || caseItem.cattle_breed
              : language === 'hi'
              ? caseItem.cattle_breed_hi || caseItem.cattle_breed
              : caseItem.cattle_breed;
          const conditionCat =
            language === 'te'
              ? caseItem.condition_category_te || caseItem.condition_category
              : language === 'hi'
              ? caseItem.condition_category_hi || caseItem.condition_category
              : caseItem.condition_category;
          const createdAt =
            language === 'te'
              ? caseItem.created_at_te || caseItem.created_at
              : language === 'hi'
              ? caseItem.created_at_hi || caseItem.created_at
              : caseItem.created_at;
          const hasPhoto = Boolean(caseItem.photo_url && caseItem.photo_url !== '/images/logo.png');

          return (
            <article
              key={caseItem.id}
              className="group gm-card gm-card-interactive overflow-hidden w-full max-w-[680px]"
            >
              {/* 1. Farmer Avatar (Initials in sage circle) + Meta */}
              <div className="p-5 pb-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-[#E9F0E1] text-[#214D3C] border border-[#D4DFC8] flex items-center justify-center text-[14px] font-bold flex-shrink-0">
                    {getInitials(caseItem.farmer_name)}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[15px] font-bold text-[#30271F] leading-tight truncate">
                      {caseItem.farmer_name}
                    </h4>
                    <p className="text-[13px] font-medium text-[#70685E] truncate mt-0.5">
                      {village ? `${village} • ` : ''}
                      {createdAt}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleUpvote(caseItem.id)}
                  title="Mark experience helpful"
                  className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-full bg-[#FAF7EF] hover:bg-[#E9F0E1] border border-[#E7E0D3] text-[12px] font-semibold text-[#30271F] gm-btn-press flex-shrink-0"
                >
                  <ThumbsUp className="w-3.5 h-3.5 text-[#64835B]" strokeWidth={1.8} />
                  <span>{caseItem.helpful_votes}</span>
                </button>
              </div>

              {/* 2. Large Actual Cattle Photograph */}
              {hasPhoto ? (
                <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#F1F2DF]">
                  <img
                    src={caseItem.photo_url}
                    alt={title}
                    className="w-full h-full object-cover object-center gm-photo-zoom"
                  />
                  {caseItem.is_sample_data && (
                    <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-[#30271F]/70 text-[#FFFEFA] text-[11px] font-medium">
                      Illustrative AI-generated image
                    </span>
                  )}
                </div>
              ) : (
                <div className="mx-5 rounded-[16px] bg-[#FAF7EF] border border-dashed border-[#D8CEBC] h-28 flex items-center justify-center text-[13px] text-[#70685E] font-medium">
                  No photograph uploaded for this experience
                </div>
              )}

              {/* 3. Breed & Observation Category + Title + 3-line Experience */}
              <div className="p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E9F0E1] text-[#214D3C] font-semibold">
                    {breed}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0D0] text-[#8E5B08] font-semibold">
                    {conditionCat}
                  </span>
                </div>

                <h3 className="text-[19px] font-bold text-[#30271F] leading-snug">
                  {title}
                </h3>

                <p
                  className={`text-[15px] text-[#70685E] leading-relaxed ${
                    isTextExpanded ? '' : 'line-clamp-3'
                  }`}
                >
                  {description}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    setExpandedCaseIds(prev => ({ ...prev, [caseItem.id]: !isTextExpanded }))
                  }
                  className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#214D3C] hover:text-[#173B2E] gm-btn-press"
                >
                  <span>{isTextExpanded ? 'Show less' : 'Read full experience'}</span>
                  <ArrowRight
                    className={`w-4 h-4 transition-transform ${isTextExpanded ? 'rotate-90' : ''}`}
                    strokeWidth={1.8}
                  />
                </button>

                {/* Bottom Action Strip: Recovery timeline + Save */}
                <div className="pt-3 border-t border-[#E7E0D3] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setTimelineOpenIds(prev => ({ ...prev, [caseItem.id]: !isTimelineOpen }))
                    }
                    className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#30271F] hover:text-[#214D3C] gm-btn-press"
                  >
                    <Clock className="w-[18px] h-[18px] text-[#B96942]" strokeWidth={1.8} />
                    <span>Recovery timeline ({caseItem.recovery_updates.length})</span>
                    {isTimelineOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#70685E]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#70685E]" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSave(caseItem.id)}
                    aria-label={isSaved ? 'Remove saved post' : 'Save post'}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border text-[13px] font-semibold gm-btn-press ${
                      isSaved
                        ? 'bg-[#E9F0E1] border-[#214D3C] text-[#214D3C]'
                        : 'bg-[#FAF7EF] border-[#E7E0D3] text-[#70685E] hover:text-[#30271F]'
                    }`}
                  >
                    <Bookmark
                      className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
                      strokeWidth={1.8}
                    />
                    <span>{isSaved ? 'Saved' : 'Save'}</span>
                  </button>
                </div>

                {/* Expandable Recovery Timeline & Responses */}
                <div className="gm-accordion-grid" data-open={isTimelineOpen}>
                  <div className="gm-accordion-inner space-y-4 pt-3">
                    <div className="relative pl-6 space-y-3 border-l-2 border-[#CBD6BE] ml-2">
                      {caseItem.recovery_updates.map((update, idx) => {
                        const mTitle =
                          language === 'te'
                            ? update.title_te
                            : language === 'hi'
                            ? update.title_hi || update.title_en
                            : update.title_en;
                        const mDesc =
                          language === 'te'
                            ? update.description_te
                            : language === 'hi'
                            ? update.description_hi || update.description_en
                            : update.description_en;

                        return (
                          <div key={idx} className="relative space-y-0.5">
                            <span
                              className="w-2.5 h-2.5 rounded-full bg-[#214D3C] absolute -left-[30px] top-1.5 ring-4 ring-[#FFFEFA]"
                              aria-hidden="true"
                            />
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[14px] font-bold text-[#30271F]">{mTitle}</span>
                              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#E9F0E1] text-[#214D3C]">
                                {t.community.statusLabels[update.status] || update.status}
                              </span>
                            </div>
                            <p className="text-[13px] text-[#70685E] leading-relaxed">{mDesc}</p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="pt-3 border-t border-[#E7E0D3] space-y-2.5">
                      <span className="text-[12px] font-bold uppercase tracking-wider text-[#70685E] block">
                        Community Responses
                      </span>
                      {caseItem.community_responses.map((resp, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-[12px] bg-[#FAF7EF] border border-[#E7E0D3] space-y-0.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-[13px]">
                            <strong className="text-[#30271F]">{resp.author}</strong>
                            <span className="text-[11px] text-[#70685E]">
                              {language === 'te'
                                ? resp.time_ago_te || resp.time_ago
                                : language === 'hi'
                                ? resp.time_ago_hi || resp.time_ago
                                : resp.time_ago}
                            </span>
                          </div>
                          <p className="text-[13px] text-[#70685E]">
                            {language === 'te'
                              ? resp.comment_te || resp.comment
                              : language === 'hi'
                              ? resp.comment_hi || resp.comment
                              : resp.comment}
                          </p>
                        </div>
                      ))}

                      <form
                        onSubmit={e => handleAddReply(caseItem.id, e)}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={replyDrafts[caseItem.id] || ''}
                          onChange={e =>
                            setReplyDrafts(prev => ({ ...prev, [caseItem.id]: e.target.value }))
                          }
                          placeholder={t.community.addReplyPlaceholder}
                          className="flex-1 min-w-0 h-10 px-3 bg-[#FAF7EF] border border-[#E7E0D3] rounded-[12px] text-[13px] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
                        />
                        <button
                          type="submit"
                          className="h-10 px-3.5 bg-[#214D3C] hover:bg-[#173B2E] text-white rounded-[12px] text-[13px] font-semibold inline-flex items-center gap-1.5 gm-btn-press"
                        >
                          <Send className="w-3.5 h-3.5" strokeWidth={1.8} />
                          <span className="hidden sm:inline">Post</span>
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Share a Case Study Modal */}
      {showNewCaseModal && (
        <div className="fixed inset-0 z-50 bg-[#30271F]/45 flex items-center justify-center p-4">
          <div className="gm-modal-enter bg-[#FFFEFA] rounded-[22px] max-w-md w-full p-6 space-y-4 shadow-2xl border border-[#E7E0D3] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E7E0D3] pb-3">
              <h3 className="gm-section-title">Share a Case Study</h3>
              <button
                type="button"
                onClick={() => setShowNewCaseModal(false)}
                className="text-[#70685E] hover:text-[#30271F]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCase} className="space-y-3.5 text-[14px]">
              <div>
                <label className="font-semibold text-[#30271F] block mb-1">
                  {t.community.modal.nameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={newFarmerName}
                  onChange={e => setNewFarmerName(e.target.value)}
                  placeholder={t.community.modal.namePlaceholder}
                  className="w-full px-3.5 py-2.5 border border-[#E7E0D3] rounded-[12px] bg-[#FAF7EF] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#30271F] block mb-1">
                  {t.community.modal.villageLabel}
                </label>
                <input
                  type="text"
                  value={newVillage}
                  onChange={e => setNewVillage(e.target.value)}
                  placeholder={t.community.modal.villagePlaceholder}
                  className="w-full px-3.5 py-2.5 border border-[#E7E0D3] rounded-[12px] bg-[#FAF7EF] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#30271F] block mb-1">
                  {t.community.modal.caseTitleLabel}
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder={t.community.modal.titlePlaceholder}
                  className="w-full px-3.5 py-2.5 border border-[#E7E0D3] rounded-[12px] bg-[#FAF7EF] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#30271F] block mb-1">
                  {t.community.modal.breedLabel}
                </label>
                <select
                  value={newBreedKey}
                  onChange={e => setNewBreedKey(e.target.value as BreedKey)}
                  className="w-full px-3 py-2.5 border border-[#E7E0D3] rounded-[12px] bg-[#FAF7EF] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
                >
                  <option value="ongole">{t.cows.breeds.ongole}</option>
                  <option value="gir">{t.cows.breeds.gir}</option>
                  <option value="sahiwal">{t.cows.breeds.sahiwal}</option>
                  <option value="murrah">{t.cows.breeds.murrah}</option>
                  <option value="desi">{t.cows.breeds.desi}</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#30271F] block mb-1">
                  {t.cows.modal.cattlePhoto}
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-12 rounded-[12px] overflow-hidden bg-[#FAF7EF] border border-[#E7E0D3] flex items-center justify-center flex-shrink-0">
                    {newPhotoUrl ? (
                      <img src={newPhotoUrl} alt="Upload preview" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-5 h-5 text-[#70685E]" />
                    )}
                  </div>
                  <label className="cursor-pointer bg-[#FAF7EF] hover:bg-[#E9F0E1] text-[#214D3C] font-semibold px-4 py-2 rounded-[12px] border border-[#E7E0D3] transition">
                    {t.cows.modal.uploadPhoto}
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#30271F] block mb-1">
                  {t.community.modal.detailedObsLabel}
                </label>
                <textarea
                  rows={3}
                  required
                  value={newDescription}
                  onChange={e => setNewDescription(e.target.value)}
                  placeholder={t.community.modal.obsPlaceholder}
                  className="w-full px-3.5 py-2.5 border border-[#E7E0D3] rounded-[12px] bg-[#FAF7EF] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
                />
              </div>

              <div className="p-3 bg-[#FFF0D0]/65 border border-[#E7E0D3] rounded-[12px] text-[12px] text-[#30271F] flex items-start gap-2">
                <MoreHorizontal className="w-4 h-4 text-[#B96942] flex-shrink-0 mt-0.5" />
                <span>{t.community.modal.safetyWarning}</span>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowNewCaseModal(false)}
                  className="flex-1 h-11 bg-[#FAF7EF] text-[#70685E] font-semibold rounded-[12px] border border-[#E7E0D3] gm-btn-press"
                >
                  {t.actions.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 h-11 bg-[#214D3C] hover:bg-[#173B2E] text-white font-semibold rounded-[12px] gm-btn-press"
                >
                  {t.actions.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
