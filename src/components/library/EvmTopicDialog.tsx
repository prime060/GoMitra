'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  AlertTriangle,
  Volume2,
  VolumeX,
  Bookmark,
  BookOpen,
  ShieldAlert,
  PhoneCall,
  Info,
} from 'lucide-react';
import {
  EvmTopic,
  NDDB_EVM_COLLECTION,
  getActiveVariant,
  getFlagHelperLabel,
} from '@/lib/data/nddb-evm-2021';

interface EvmTopicDialogProps {
  topic: EvmTopic | null;
  selectedVariantId?: string;
  onSelectVariant: (topicId: string, variantId: string) => void;
  isSaved: boolean;
  onToggleSave: (topic: EvmTopic, pdfPage: number) => void;
  isSpeaking: boolean;
  onToggleListen: (topic: EvmTopic, variantId?: string) => void;
  onClose: () => void;
}

export function EvmTopicDialog({
  topic,
  selectedVariantId,
  onSelectVariant,
  isSaved,
  onToggleSave,
  isSpeaking,
  onToggleListen,
  onClose,
}: EvmTopicDialogProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!topic) return;
    closeBtnRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [topic, onClose]);

  if (!topic || !mounted || typeof document === 'undefined') return null;

  const activeVariant = getActiveVariant(topic, selectedVariantId);
  const currentPdfPage = activeVariant ? activeVariant.pdfPage : topic.pdfPage || 2;
  const currentHeading = activeVariant
    ? activeVariant.sourceHeading
    : topic.sourceHeading || topic.title;
  const currentSummary = activeVariant ? activeVariant.summary : topic.summary;
  const currentIngredients = activeVariant
    ? activeVariant.ingredientLabels
    : topic.ingredientLabels || [];
  const currentSafety = activeVariant
    ? activeVariant.editorialSafetyNotice
    : topic.editorialSafetyNotice;
  const hasIngredients = activeVariant
    ? activeVariant.hasIngredientsSection
    : topic.hasIngredientsSection !== false;
  const hasPreparation = activeVariant
    ? activeVariant.hasPreparationSection
    : topic.hasPreparationSection !== false;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="evm-dialog-title"
      onClick={onClose}
      className="gm-editorial fixed inset-0 z-[100] bg-[#30271F]/45 flex items-end sm:items-center justify-center p-0 sm:p-5"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full sm:max-w-3xl h-full sm:h-auto sm:max-h-[90vh] bg-[#FFFEFA] sm:rounded-[20px] border border-[#E7E1D4] shadow-xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E7E1D4] flex items-start justify-between gap-3 flex-shrink-0">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-bold text-[#915123]">
                {topic.group}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E9F0E1] text-[#204C3B] text-[12px] font-semibold">
                Traditional reference · NDDB 2021
              </span>
            </div>
            <h2
              id="evm-dialog-title"
              className="gm-heading text-[24px] sm:text-[26px] leading-tight text-[#204C3B]"
            >
              {topic.title}
            </h2>
            <p className="text-[13px] font-medium text-[#70685E]">
              {NDDB_EVM_COLLECTION.publisher} · PDF p. {currentPdfPage}
            </p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="w-11 h-11 rounded-[12px] border border-[#E7E1D4] bg-[#FAF7EF] hover:bg-[#E9F0E1] text-[#30271F] flex items-center justify-center flex-shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#204C3B]"
          >
            <X className="w-5 h-5" strokeWidth={1.8} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Mastitis Separate Variant Tabs */}
          {topic.variants && topic.variants.length > 0 && (
            <div
              role="tablist"
              aria-label="Preparation variant"
              className="flex flex-wrap gap-2"
            >
              {topic.variants.map(variant => {
                const selected = activeVariant?.id === variant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => onSelectVariant(topic.id, variant.id)}
                    className={`min-h-[44px] px-4 rounded-[12px] text-[14px] font-bold border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#204C3B] ${
                      selected
                        ? 'bg-[#204C3B] text-white border-[#204C3B]'
                        : 'bg-[#FAF7EF] text-[#30271F] border-[#E7E1D4] hover:bg-[#E9F0E1]'
                    }`}
                  >
                    {variant.label} (PDF p. {variant.pdfPage})
                  </button>
                );
              })}
            </div>
          )}

          {/* Action Bar: Listen & Save */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onToggleListen(topic, activeVariant?.id)}
              className={`min-h-[44px] px-4 rounded-[12px] border text-[14px] font-semibold inline-flex items-center gap-2 transition-colors ${
                isSpeaking
                  ? 'bg-[#FDF1EF] border-[#ECC6C1] text-[#B84035]'
                  : 'bg-[#FAF7EF] border-[#E7E1D4] text-[#204C3B] hover:bg-[#E9F0E1]'
              }`}
            >
              {isSpeaking ? (
                <VolumeX className="w-4 h-4" strokeWidth={1.8} />
              ) : (
                <Volume2 className="w-4 h-4" strokeWidth={1.8} />
              )}
              <span>{isSpeaking ? 'Stop listening' : 'Listen'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleSave(topic, currentPdfPage)}
              className={`min-h-[44px] px-4 rounded-[12px] border text-[14px] font-semibold inline-flex items-center gap-2 transition-colors ${
                isSaved
                  ? 'bg-[#E9F0E1] border-[#204C3B] text-[#204C3B]'
                  : 'bg-[#FAF7EF] border-[#E7E1D4] text-[#30271F] hover:bg-[#E9F0E1]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} strokeWidth={1.8} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          </div>

          {/* Urgent Warning FIRST (never hidden behind accordions) */}
          {topic.urgentWarning && (
            <div
              role="alert"
              className="rounded-[16px] bg-[#FDF1EF] border border-[#ECC6C1] p-4 flex items-start gap-3 text-[15px] text-[#7A2A22]"
            >
              <AlertTriangle className="w-5 h-5 text-[#B84035] flex-shrink-0 mt-0.5" strokeWidth={1.9} />
              <div className="space-y-2">
                <p className="font-bold leading-snug">Urgent veterinary guidance</p>
                <p className="leading-[1.5]">{topic.urgentWarning}</p>
                <a
                  href="tel:1962"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-[#B84035] text-white text-[13px] font-bold"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Call Emergency Vet (1962)</span>
                </a>
              </div>
            </div>
          )}

          {/* Plain-language Summary */}
          <section className="space-y-1.5">
            <h3 className="text-[14px] font-bold uppercase tracking-wide text-[#915123]">
              Overview
            </h3>
            <p className="text-[16px] leading-[1.6] text-[#30271F]">
              {currentSummary}
            </p>
          </section>

          {/* Botanical / Item Labels (explicit identity holds & distinctions, NO unreviewed recipes) */}
          <section className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[14px] font-bold uppercase tracking-wide text-[#915123]">
                Pictured items referenced on PDF p. {currentPdfPage}
              </h3>
              <span className="text-[12px] text-[#70685E]">
                Labels only — not a recipe or dose
              </span>
            </div>

            {(!hasIngredients || !hasPreparation) && (
              <p className="text-[14px] text-[#70685E] bg-[#FAF7EF] border border-[#E7E1D4] rounded-[12px] p-3">
                Note: The original booklet on PDF p. {currentPdfPage} has no separate Ingredients or Preparation paragraphs.
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentIngredients.map((item, idx) => {
                const helper = getFlagHelperLabel(item.flag);
                const isHold = item.flag === 'hold_identity';
                return (
                  <div
                    key={`${item.label}-${idx}`}
                    className={`rounded-[12px] border p-3 ${
                      isHold
                        ? 'bg-[#FFF4E8] border-[#E8C5A0]'
                        : 'bg-[#FAF7EF] border-[#E7E1D4]'
                    }`}
                  >
                    <div className="text-[15px] font-semibold text-[#30271F]">
                      {item.label}
                    </div>
                    {helper && (
                      <div
                        className={`text-[12px] font-medium mt-0.5 ${
                          isHold ? 'text-[#915123]' : 'text-[#64835B]'
                        }`}
                      >
                        {helper}
                      </div>
                    )}
                    {item.holdNote && (
                      <p className="text-[12px] text-[#70685E] mt-1">{item.holdNote}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Editorial Safety Context (visibly separate from booklet) */}
          {currentSafety && (
            <section className="rounded-[16px] bg-[#E9F0E1]/70 border border-[#D4DFC8] p-4 space-y-1">
              <div className="flex items-center gap-2 text-[14px] font-bold text-[#204C3B]">
                <ShieldAlert className="w-[18px] h-[18px]" strokeWidth={1.8} />
                <span>GoMitra editorial safety notice</span>
              </div>
              <p className="text-[15px] leading-[1.55] text-[#30271F]">
                {currentSafety}
              </p>
            </section>
          )}

          {/* Review-Gate Notice for Dosing, Application & Video */}
          <section className="rounded-[16px] bg-[#FAF7EF] border border-[#E7E1D4] p-4 space-y-1.5 text-[14px] text-[#70685E]">
            <div className="flex items-center gap-2 font-bold text-[#30271F]">
              <Info className="w-4 h-4 text-[#915123]" strokeWidth={1.8} />
              <span>Pending qualified veterinary review</span>
            </div>
            <p className="leading-[1.5]">
              Exact ingredient quantities, preparation steps, application instructions, and the archived QR video link for PDF p. {currentPdfPage} are withheld from public display until signed off by a qualified veterinarian (page, reviewer, date, approved wording, and version).
            </p>
          </section>

          {/* Full Bibliographic Citation */}
          <section className="pt-4 border-t border-[#E7E1D4] space-y-1.5 text-[14px] text-[#30271F]">
            <div className="flex items-center gap-2 font-bold text-[#915123] uppercase tracking-wide text-[13px]">
              <BookOpen className="w-4 h-4" strokeWidth={1.8} />
              <span>Original Source Citation</span>
            </div>
            <p className="font-semibold">{NDDB_EVM_COLLECTION.documentTitle}</p>
            <p className="text-[#70685E]">
              Source heading: <strong className="text-[#30271F]">{currentHeading}</strong> · PDF p. {currentPdfPage}
            </p>
            <p className="text-[#70685E]">
              {NDDB_EVM_COLLECTION.technicalInputCredit} · {NDDB_EVM_COLLECTION.publisher} · {NDDB_EVM_COLLECTION.edition} (credit page: PDF p. {NDDB_EVM_COLLECTION.creditPage})
            </p>
          </section>
        </div>
      </div>
    </div>,
    document.body
  );
}
