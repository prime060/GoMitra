'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/lib/context/AppContext';
import {
  SEED_CHUNKS,
  GO_SANJEEVANI_CATALOG,
  CatalogSectionEntry,
  getLocalizedBookChunk
} from '@/lib/data/seed-book';
import { ShieldCheck, Check, AlertTriangle, FlaskConical, FileCheck2, Layers } from 'lucide-react';
import Link from 'next/link';
import { BookChunk, OcrVerificationStatus } from '@/lib/types';
import { DropdownMenu, DropdownItem } from '@/components/common/DropdownMenu';

const ADMIN_VERIFY_STORAGE_KEY = 'gomitra_admin_verify_v1';
const ADMIN_CATALOG_STORAGE_KEY = 'gomitra_admin_catalog_v1';

export function AdminPortal() {
  const { language, t } = useApp();
  const [chunks, setChunks] = useState<BookChunk[]>(SEED_CHUNKS);
  const [catalog, setCatalog] = useState<CatalogSectionEntry[]>(GO_SANJEEVANI_CATALOG);
  const [statusFilter, setStatusFilter] = useState<'ALL' | OcrVerificationStatus>('Needs Review');
  const [activeTab, setActiveTab] = useState<'verification' | 'ocr-queue' | 'audit'>('verification');

  useEffect(() => {
    try {
      const verifyRaw = localStorage.getItem(ADMIN_VERIFY_STORAGE_KEY);
      if (verifyRaw) {
        const overrides = JSON.parse(verifyRaw) as Record<string, boolean>;
        setChunks(SEED_CHUNKS.map(c => (c.id in overrides ? { ...c, is_verified: overrides[c.id] } : c)));
      }
      const catRaw = localStorage.getItem(ADMIN_CATALOG_STORAGE_KEY);
      if (catRaw) {
        const catOverrides = JSON.parse(catRaw) as Record<string, OcrVerificationStatus>;
        setCatalog(
          GO_SANJEEVANI_CATALOG.map(item =>
            item.knowledge_id in catOverrides ? { ...item, verification_status: catOverrides[item.knowledge_id] } : item
          )
        );
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleToggleVerify = (chunkId: string) => {
    setChunks(prev => {
      const next = prev.map(c => (c.id === chunkId ? { ...c, is_verified: !c.is_verified } : c));
      try {
        const map: Record<string, boolean> = {};
        next.forEach(c => { map[c.id] = c.is_verified; });
        localStorage.setItem(ADMIN_VERIFY_STORAGE_KEY, JSON.stringify(map));
      } catch {}
      return next;
    });
  };

  const handleAdvanceStatus = (knowledgeId: string, nextStatus: OcrVerificationStatus) => {
    setCatalog(prev => {
      const next = prev.map(item =>
        item.knowledge_id === knowledgeId ? { ...item, verification_status: nextStatus } : item
      );
      try {
        const map: Record<string, OcrVerificationStatus> = {};
        next.forEach(i => { map[i.knowledge_id] = i.verification_status; });
        localStorage.setItem(ADMIN_CATALOG_STORAGE_KEY, JSON.stringify(map));
      } catch {}
      return next;
    });
  };

  const filteredCatalog =
    statusFilter === 'ALL'
      ? catalog
      : catalog.filter(c => c.verification_status === statusFilter);

  return (
    <div className="w-full p-3 sm:p-5 lg:p-6 space-y-5 pb-24 md:pb-8">
      {/* Header */}
      <div className="bg-[#382820] text-white rounded-3xl p-5 shadow-card border border-[#79513A] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2 text-[#EAF3DF] text-xs font-bold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4 text-[#81ae46]" />
            <span>{t.admin.portalTag}</span>
          </div>
          <h2 className="text-xl font-black leading-tight text-white">
            {t.admin.portalTitle}
          </h2>
          <p className="text-xs text-[#F5E1BA] mt-1 leading-relaxed font-medium">
            {t.admin.portalSubtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto flex-shrink-0">
          <Link
            href="/admin/surabhi-evaluation"
            className="inline-flex items-center space-x-1.5 bg-[#81ae46] hover:bg-[#6e963a] text-white px-4 py-2.5 rounded-2xl text-xs font-black shadow-tactile"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Surabhi QA Evaluation</span>
          </Link>
          <Link
            href="/quality-lab"
            className="inline-flex items-center space-x-1.5 bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] px-4 py-2.5 rounded-2xl text-xs font-black shadow-tactile"
          >
            <FlaskConical className="w-4 h-4" />
            <span>Surabhi AI Quality Lab</span>
          </Link>
        </div>
      </div>

      {/* Section Selector Dropdown (replaces full-width horizontal tab strip) */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <DropdownMenu
          prefix="View:"
          label={
            activeTab === 'verification'
              ? t.admin.verificationTab
              : activeTab === 'ocr-queue'
              ? 'OCR Workflow'
              : t.admin.auditTab
          }
          triggerBadge={
            activeTab === 'verification'
              ? chunks.length
              : activeTab === 'ocr-queue'
              ? catalog.length
              : undefined
          }
          icon={
            activeTab === 'verification'
              ? FileCheck2
              : activeTab === 'ocr-queue'
              ? Layers
              : AlertTriangle
          }
          align="left"
          menuWidthClass="w-72"
          items={[
            {
              id: 'verification',
              label: t.admin.verificationTab,
              badge: chunks.length,
              icon: FileCheck2,
              active: activeTab === 'verification',
              onSelect: () => setActiveTab('verification'),
            },
            {
              id: 'ocr-queue',
              label: 'OCR Workflow',
              badge: catalog.length,
              icon: Layers,
              active: activeTab === 'ocr-queue',
              onSelect: () => setActiveTab('ocr-queue'),
            },
            {
              id: 'audit',
              label: t.admin.auditTab,
              icon: AlertTriangle,
              active: activeTab === 'audit',
              onSelect: () => setActiveTab('audit'),
            },
          ] as DropdownItem[]}
        />
      </div>

      {/* Content */}
      {activeTab === 'verification' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {chunks.map(chunk => {
            const localized = getLocalizedBookChunk(chunk, language);

            return (
              <div
                key={chunk.id}
                className={`p-5 rounded-3xl border transition shadow-card space-y-3 ${
                  chunk.is_verified
                    ? 'bg-[#FFFAED] border-[#E9D4AE]'
                    : 'bg-[#81ae46]/20 border-[#81ae46]/30'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-[#79513A] uppercase">
                      {t.bookTitle} • {t.library.page} {chunk.page_number}
                    </span>
                    <h3 className="font-extrabold text-sm text-[#382820] leading-snug">
                      {localized.sectionTitle}
                    </h3>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-xl flex items-center space-x-1 ${
                      chunk.is_verified
                        ? 'bg-[#E2F0E6] text-[#2E7D32] border border-[#2E7D32]/20'
                        : 'bg-[#81ae46]/20 text-[#3B5E1A] border border-[#81ae46]/30'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{chunk.is_verified ? t.admin.verifiedActive : t.admin.pendingSignOff}</span>
                  </span>
                </div>

                {/* Excerpt strictly in the active language */}
                <div className="text-xs bg-[#FFFDF7] p-3 rounded-2xl border border-[#E9D4AE] text-[#382820]">
                  <strong className="text-[#382820] block mb-1">{t.admin.clinicalTranslationLabel}</strong>
                  {localized.content}
                </div>

                {/* Ingredients Checklist */}
                <div className="text-xs">
                  <span className="font-bold text-[#382820]">{t.admin.verifiedIngredientsLabel}</span>{' '}
                  <span className="text-[#B85A2B] font-semibold">
                    {localized.ingredients.join(', ')}
                  </span>
                </div>

                {/* Action Button */}
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => handleToggleVerify(chunk.id)}
                    className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center space-x-1.5 touch-target ${
                      chunk.is_verified
                        ? 'bg-[#F5E1BA] text-[#79513A] hover:bg-[#E9D4AE] border border-[#E9D4AE]'
                        : 'bg-[#FFBC4C] text-[#382820] hover:bg-[#FFB033] shadow-tactile font-black'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    <span>{chunk.is_verified ? t.admin.revokeSignOff : t.admin.approveActivate}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : activeTab === 'ocr-queue' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(['Needs Review', 'Extracted', 'Reviewed', 'Verified', 'Published', 'ALL'] as const).map(st => {
              const count = st === 'ALL' ? catalog.length : catalog.filter(c => c.verification_status === st).length;
              return (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold border transition ${
                    statusFilter === st
                      ? 'bg-[#B85A2B] text-white border-[#B85A2B]'
                      : 'bg-[#FFFAED] text-[#382820] border-[#E9D4AE]'
                  }`}
                >
                  {st} ({count})
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 max-h-[60vh] overflow-y-auto pr-1">
            {filteredCatalog.map(item => {
              const matchingChunk = SEED_CHUNKS.find(c => c.section_code === item.section_code);
              const displayTopic =
                language === 'te'
                  ? item.topic_te
                  : language === 'hi'
                  ? matchingChunk
                    ? getLocalizedBookChunk(matchingChunk, 'hi').sectionTitle
                    : item.category
                  : matchingChunk
                  ? getLocalizedBookChunk(matchingChunk, 'en').sectionTitle
                  : item.category;
              const displayPreview =
                language === 'te'
                  ? item.preview_te
                  : language === 'hi'
                  ? matchingChunk
                    ? getLocalizedBookChunk(matchingChunk, 'hi').content
                    : ''
                  : matchingChunk
                  ? getLocalizedBookChunk(matchingChunk, 'en').content
                  : '';

              return (
              <div key={item.knowledge_id} className="p-4 bg-[#FFFAED] rounded-2xl border border-[#E9D4AE] space-y-2 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] font-bold text-[#79513A]">
                      {item.knowledge_id} • Ch {item.chapter_number} • {t.library.page} {item.book_page_start}
                      {item.book_page_end !== item.book_page_start ? `–${item.book_page_end}` : ''}
                    </span>
                    <h4 className="font-bold text-[#382820]">{displayTopic}</h4>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F5E1BA] text-[#382820]">
                    {item.verification_status}
                  </span>
                </div>
                {item.ocr_flags.length > 0 && (
                  <div className="flex items-center gap-1.5 text-[11px] text-[#C0392B] font-semibold bg-[#FDEDEC] p-2 rounded-xl">
                    <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{item.ocr_flags.join(', ')}</span>
                  </div>
                )}
                {displayPreview && (
                  <p className="text-[11px] text-[#5C3A27] bg-[#FFFDF7] p-2 rounded-xl border border-[#E9D4AE] line-clamp-3">
                    {displayPreview}
                  </p>
                )}
                <div className="flex flex-wrap gap-1.5 justify-end">
                  {(['Reviewed', 'Verified', 'Published'] as OcrVerificationStatus[]).map(nextSt => (
                    <button
                      key={nextSt}
                      onClick={() => handleAdvanceStatus(item.knowledge_id, nextSt)}
                      className="px-2.5 py-1 rounded-xl text-[10px] font-bold bg-[#F5E1BA] hover:bg-[#FFBC4C] text-[#382820] border border-[#E9D4AE]"
                    >
                      Mark {nextSt}
                    </button>
                  ))}
                </div>
              </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="p-4 bg-[#FDEDEC] border border-[#F5B7B1] rounded-3xl space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-[#78281F] font-black">
              <span>{t.admin.auditLog1Title}</span>
              <span className="text-[10px] text-[#79513A] font-mono">{t.admin.auditLog1Time}</span>
            </div>
            <p className="text-[#382820]">
              {t.admin.auditLog1Query}
            </p>
            <div className="text-[#C0392B] font-bold text-[11px]">
              {t.admin.auditLog1Action}
            </div>
          </div>

          <div className="p-4 bg-[#FDEDEC] border border-[#F5B7B1] rounded-3xl space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-[#78281F] font-black">
              <span>{t.admin.auditLog2Title}</span>
              <span className="text-[10px] text-[#79513A] font-mono">{t.admin.auditLog2Time}</span>
            </div>
            <p className="text-[#382820]">
              {t.admin.auditLog2Query}
            </p>
            <div className="text-[#C0392B] font-bold text-[11px]">
              {t.admin.auditLog2Action}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
