'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { SAMPLE_COMMUNITY_CASES } from '@/lib/data/sample-cases';
import { CommunityCase } from '@/lib/types';
import {
  Users, ThumbsUp, AlertTriangle, Plus, X,
  Clock, ChevronDown, ChevronUp, Camera, Send
} from 'lucide-react';

type BreedKey = 'ongole' | 'gir' | 'sahiwal' | 'murrah' | 'desi';
const COMMUNITY_STORAGE_KEY = 'gomitra_community_cases_v1';

export function CommunitySection() {
  const { language, t } = useApp();
  const [cases, setCases] = useState<CommunityCase[]>(SAMPLE_COMMUNITY_CASES);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(SAMPLE_COMMUNITY_CASES[0]?.id || null);
  const [showNewCaseModal, setShowNewCaseModal] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // New Case form state
  const [newFarmerName, setNewFarmerName] = useState('');
  const [newVillage, setNewVillage] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newBreedKey, setNewBreedKey] = useState<BreedKey>('ongole');
  const [newPhotoUrl, setNewPhotoUrl] = useState('/images/logo.png');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COMMUNITY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CommunityCase[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCases(parsed);
        }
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

  const handleUpvote = (caseId: string) => {
    const next = cases.map(c => (c.id === caseId ? { ...c, helpful_votes: c.helpful_votes + 1 } : c));
    persistCases(next);
  };

  const handleAddReply = (caseId: string, e: React.FormEvent) => {
    e.preventDefault();
    const text = (replyDrafts[caseId] || '').trim();
    if (!text) return;

    const next = cases.map(c => {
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
    });
    persistCases(next);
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
          status: 'observed'
        }
      ],
      community_responses: []
    };

    persistCases([newCase, ...cases]);
    setSelectedCaseId(newCase.id);
    setShowNewCaseModal(false);
    setNewFarmerName('');
    setNewVillage('');
    setNewTitle('');
    setNewDescription('');
    setNewPhotoUrl('/images/logo.png');
  };

  return (
    <div className="w-full p-3 sm:p-5 lg:p-6 space-y-5 pb-24 md:pb-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center space-x-1 text-[#3B5E1A] text-[11px] font-bold uppercase tracking-wider mb-0.5 bg-[#81ae46]/20 px-2.5 py-0.5 rounded-full border border-[#81ae46]/30">
            <Users className="w-3.5 h-3.5 text-[#3B5E1A]" />
            <span>{t.sampleDataBadge}</span>
          </div>
          <h2 className="text-xl font-black text-[#382820] leading-tight mt-1">
            {t.community.title}
          </h2>
          <p className="text-xs text-[#79513A] font-medium">
            {t.community.subtitle}
          </p>
        </div>
        <button
          onClick={() => setShowNewCaseModal(true)}
          className="flex items-center space-x-1.5 bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] px-3.5 py-2.5 rounded-2xl text-xs font-black shadow-tactile transition touch-target active:scale-95"
        >
          <Plus className="w-4 h-4 text-[#382820]" />
          <span>{t.community.newPost}</span>
        </button>
      </div>

      {/* Mandatory Safety Notice */}
      <div className="bg-[#81ae46]/15 border border-[#81ae46]/30 rounded-2xl p-3 flex items-start space-x-2 text-xs text-[#24420A]">
        <AlertTriangle className="w-4 h-4 text-[#B85A2B] flex-shrink-0 mt-0.5" />
        <p className="leading-snug font-medium">
          {t.community.warningNotice}
        </p>
      </div>

      {/* Case Studies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        {cases.map(caseItem => {
          const isExpanded = selectedCaseId === caseItem.id;
          const title = language === 'te' ? caseItem.title_te : language === 'hi' ? caseItem.title_hi : caseItem.title_en;
          const description = language === 'te' ? caseItem.description_te : language === 'hi' ? caseItem.description_hi : caseItem.description_en;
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
          const hasOriginalLangNotice =
            caseItem.source_language && caseItem.source_language !== language;

          return (
            <div
              key={caseItem.id}
              className="bg-[#FFFAED] rounded-3xl border border-[#E9D4AE] overflow-hidden shadow-card transition"
            >
              {/* Card Header & Photo */}
              <div className="p-4 space-y-3">
                {/* Farmer & Watermark Info */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-xl bg-[#81ae46]/20 border border-[#81ae46]/30 flex items-center justify-center font-bold text-xs text-[#3B5E1A]">
                      👨‍🌾
                    </div>
                    <div>
                      <h4 className="font-extrabold text-xs text-[#382820] leading-none">
                        {caseItem.farmer_name}
                      </h4>
                      <p className="text-[10px] text-[#79513A] mt-0.5">
                        {village ? `${village} • ` : ''}{createdAt}
                      </p>
                    </div>
                  </div>

                  <span className="text-[9px] font-bold text-[#D76A2E] bg-[#D76A2E]/15 border border-[#D76A2E]/30 px-2 py-0.5 rounded-full">
                    ⚠️ {t.actions.unverifiedCommunityBadge}
                  </span>
                </div>

                {/* Case Title */}
                <div className="space-y-1">
                  <h3 className="font-black text-sm text-[#382820] leading-snug">
                    {title}
                  </h3>
                  {hasOriginalLangNotice && caseItem.source_language && (
                    <span className="inline-block text-[10px] font-bold text-[#79513A] bg-[#F5E1BA] border border-[#E9D4AE] px-2 py-0.5 rounded-md">
                      {t.originalLanguageTag}: {t.languageNames[caseItem.source_language]}
                    </span>
                  )}
                </div>

                {/* Photograph Preview */}
                <div className="w-full h-44 rounded-2xl overflow-hidden bg-[#F5E1BA]/40 relative border border-[#E9D4AE] flex items-center justify-center p-2">
                  <img
                    src={caseItem.photo_url}
                    alt={title}
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute top-2 left-2 bg-[#382820]/80 backdrop-blur text-white text-[9px] px-2 py-0.5 rounded-lg font-bold">
                    🐄 {breed}
                  </div>
                  <div className="absolute bottom-2 right-2 bg-[#FFFAED]/95 backdrop-blur text-[#B85A2B] text-[10px] px-2.5 py-1 rounded-xl font-bold shadow-sm border border-[#E9D4AE]">
                    {conditionCat}
                  </div>
                </div>

                {/* Detailed Description */}
                <p className="text-xs text-[#382820] leading-relaxed bg-[#FFFDF7] p-3 rounded-2xl border border-[#E9D4AE]">
                  {description}
                </p>

                {/* Toggle Recovery Updates Timeline */}
                <button
                  onClick={() => setSelectedCaseId(isExpanded ? null : caseItem.id)}
                  className="w-full py-2 px-3 rounded-2xl bg-[#F5E1BA] hover:bg-[#E9D4AE] text-[#382820] font-extrabold text-xs flex items-center justify-between transition border border-[#E9D4AE]"
                >
                  <span className="flex items-center space-x-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#B85A2B]" />
                    <span>{t.community.recoveryTimeline} ({caseItem.recovery_updates.length} {t.community.updatesWord})</span>
                  </span>
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-[#79513A]" /> : <ChevronDown className="w-4 h-4 text-[#79513A]" />}
                </button>
              </div>

              {/* Expanded Recovery Updates Timeline & Community Responses */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-1 bg-[#FFFDF7] border-t border-[#E9D4AE] space-y-4 text-xs">
                  {/* Recovery Milestones */}
                  <div className="space-y-2.5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#79513A] block">
                      {t.community.chronologicalTimeline}
                    </span>
                    <div className="space-y-2 border-l-2 border-[#D76A2E] ml-2 pl-3">
                      {caseItem.recovery_updates.map((update, idx) => {
                        const milestoneTitle =
                          language === 'te'
                            ? update.title_te
                            : language === 'hi'
                            ? update.title_hi || update.title_en
                            : update.title_en;
                        const milestoneDesc =
                          language === 'te'
                            ? update.description_te
                            : language === 'hi'
                            ? update.description_hi || update.description_en
                            : update.description_en;
                        const statusLabel = t.community.statusLabels[update.status] || update.status;

                        return (
                          <div key={idx} className="relative space-y-0.5">
                            <div className="w-2.5 h-2.5 rounded-full bg-[#B85A2B] absolute -left-[17px] top-1" />
                            <div className="flex items-center justify-between">
                              <span className="font-extrabold text-xs text-[#382820]">
                                {milestoneTitle}
                              </span>
                              <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                                update.status === 'recovered'
                                  ? 'bg-[#E2F0E6] text-[#2E7D32]'
                                  : update.status === 'vet_inspected'
                                  ? 'bg-[#E3F2FD] text-[#1976D2]'
                                  : 'bg-[#F5E1BA] text-[#79513A]'
                              }`}>
                                {statusLabel}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#5C3A27] leading-relaxed">
                              {milestoneDesc}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Community Responses & Add Reply */}
                  <div className="space-y-2 pt-2 border-t border-[#E9D4AE]">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#79513A] block">
                      {t.community.responsesTitle}:
                    </span>
                    {caseItem.community_responses.map((resp, idx) => {
                      const roleLabel = t.community.roles[resp.role] || resp.role;
                      const respComment =
                        language === 'te'
                          ? resp.comment_te || resp.comment
                          : language === 'hi'
                          ? resp.comment_hi || resp.comment
                          : resp.comment;
                      const respTime =
                        language === 'te'
                          ? resp.time_ago_te || resp.time_ago
                          : language === 'hi'
                          ? resp.time_ago_hi || resp.time_ago
                          : resp.time_ago;

                      return (
                        <div key={idx} className="p-2.5 bg-[#FFFAED] rounded-2xl border border-[#E9D4AE] space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#382820]">
                              {resp.author} ({roleLabel})
                            </span>
                            <span className="text-[9px] text-[#79513A]">{respTime}</span>
                          </div>
                          <p className="text-[11px] text-[#5C3A27]">
                            {respComment}
                          </p>
                        </div>
                      );
                    })}

                    <form onSubmit={(e) => handleAddReply(caseItem.id, e)} className="flex items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={replyDrafts[caseItem.id] || ''}
                        onChange={(e) => setReplyDrafts(prev => ({ ...prev, [caseItem.id]: e.target.value }))}
                        placeholder={t.community.addReplyPlaceholder}
                        className="flex-1 min-w-0 px-3 py-2 bg-[#FFFAED] border border-[#E9D4AE] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#FFBC4C]"
                      />
                      <button
                        type="submit"
                        className="px-3 py-2 bg-[#B85A2B] hover:bg-[#9E4920] text-white rounded-xl text-xs font-bold flex items-center space-x-1 flex-shrink-0"
                        title={t.community.postReplyBtn}
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{t.community.postReplyBtn}</span>
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* Card Footer: Helpful Upvote & Meta */}
              <div className="px-4 py-2.5 border-t border-[#E9D4AE] flex items-center justify-between bg-[#FFFAED] text-xs">
                <button
                  onClick={() => handleUpvote(caseItem.id)}
                  className="flex items-center space-x-1.5 text-[#382820] hover:text-[#24420A] font-bold px-3 py-1 rounded-xl bg-[#81ae46]/20 border border-[#81ae46]/30 hover:bg-[#81ae46] hover:text-white transition"
                >
                  <ThumbsUp className="w-3.5 h-3.5 text-[#3B5E1A]" />
                  <span>{caseItem.helpful_votes} {t.community.upvote}</span>
                </button>

                <span className="text-[10px] text-[#79513A] font-medium">
                  {t.sampleDataBadge}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Share Case Modal */}
      {showNewCaseModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFFAED] rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-elevated border border-[#E9D4AE] max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between border-b border-[#E9D4AE] pb-2.5">
              <h3 className="font-extrabold text-base text-[#382820]">{t.community.newPost}</h3>
              <button onClick={() => setShowNewCaseModal(false)} className="text-[#79513A] hover:text-[#382820]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCase} className="space-y-3">
              <div>
                <label className="font-bold text-[#382820] block mb-1">{t.community.modal.nameLabel}</label>
                <input
                  type="text"
                  required
                  value={newFarmerName}
                  onChange={(e) => setNewFarmerName(e.target.value)}
                  placeholder={t.community.modal.namePlaceholder}
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-[#FFFDF7] border-[#E9D4AE] focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] text-[#382820]"
                />
              </div>

              <div>
                <label className="font-bold text-[#382820] block mb-1">{t.community.modal.villageLabel}</label>
                <input
                  type="text"
                  value={newVillage}
                  onChange={(e) => setNewVillage(e.target.value)}
                  placeholder={t.community.modal.villagePlaceholder}
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-[#FFFDF7] border-[#E9D4AE] focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] text-[#382820]"
                />
              </div>

              <div>
                <label className="font-bold text-[#382820] block mb-1">{t.community.modal.caseTitleLabel}</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={t.community.modal.titlePlaceholder}
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-[#FFFDF7] border-[#E9D4AE] focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] text-[#382820]"
                />
              </div>

              <div>
                <label className="font-bold text-[#382820] block mb-1">{t.community.modal.breedLabel}</label>
                <select
                  value={newBreedKey}
                  onChange={(e) => setNewBreedKey(e.target.value as BreedKey)}
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-[#FFFDF7] border-[#E9D4AE] focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] text-[#382820]"
                >
                  <option value="ongole">{t.cows.breeds.ongole}</option>
                  <option value="gir">{t.cows.breeds.gir}</option>
                  <option value="sahiwal">{t.cows.breeds.sahiwal}</option>
                  <option value="murrah">{t.cows.breeds.murrah}</option>
                  <option value="desi">{t.cows.breeds.desi}</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-[#382820] block mb-1">{t.cows.modal.cattlePhoto}</label>
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-2xl overflow-hidden bg-[#F5E1BA] border border-[#E9D4AE] flex items-center justify-center flex-shrink-0 p-1">
                    {newPhotoUrl ? (
                      <img src={newPhotoUrl} alt={t.cows.modal.cattlePhoto} className="w-full h-full object-contain" />
                    ) : (
                      <Camera className="w-5 h-5 text-[#79513A]" />
                    )}
                  </div>
                  <label className="cursor-pointer bg-[#F5E1BA] hover:bg-[#E9D4AE] text-[#382820] font-bold px-3 py-2 rounded-xl text-xs border border-[#E9D4AE] transition">
                    {t.cows.modal.uploadPhoto}
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="font-bold text-[#382820] block mb-1">{t.community.modal.detailedObsLabel}</label>
                <textarea
                  rows={3}
                  required
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder={t.community.modal.obsPlaceholder}
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-[#FFFDF7] border-[#E9D4AE] focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] text-[#382820]"
                />
              </div>

              <div className="p-2.5 bg-[#81ae46]/20 border border-[#81ae46]/30 rounded-xl text-[10px] text-[#3B5E1A] leading-tight font-medium">
                ⚠️ {t.community.modal.safetyWarning}
              </div>

              <div className="pt-2 flex space-x-2">
                <button
                  type="button"
                  onClick={() => setShowNewCaseModal(false)}
                  className="flex-1 py-3 bg-[#F5E1BA] text-[#79513A] font-bold rounded-2xl border border-[#E9D4AE]"
                >
                  {t.actions.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#B85A2B] hover:bg-[#9E4920] text-white font-bold rounded-2xl shadow-[0_3px_0_0_#79513A] transition active:scale-95"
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
