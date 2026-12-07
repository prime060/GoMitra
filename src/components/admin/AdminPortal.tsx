'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { SEED_CHUNKS, getLocalizedBookChunk } from '@/lib/data/seed-book';
import { ShieldCheck, Check } from 'lucide-react';
import { BookChunk } from '@/lib/types';

export function AdminPortal() {
  const { language, t } = useApp();
  const [chunks, setChunks] = useState<BookChunk[]>(SEED_CHUNKS);
  const [activeTab, setActiveTab] = useState<'verification' | 'audit'>('verification');

  const handleToggleVerify = (chunkId: string) => {
    setChunks(prev =>
      prev.map(c => (c.id === chunkId ? { ...c, is_verified: !c.is_verified } : c))
    );
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4 pb-28">
      {/* Header */}
      <div className="bg-[#382820] text-white rounded-3xl p-5 shadow-card border border-[#79513A]">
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

      {/* Tabs */}
      <div className="flex border-b border-[#E9D4AE]">
        <button
          onClick={() => setActiveTab('verification')}
          className={`flex-1 py-3 text-xs font-bold text-center border-b-2 transition ${
            activeTab === 'verification'
              ? 'border-[#B85A2B] text-[#B85A2B] font-extrabold'
              : 'border-transparent text-[#79513A] hover:text-[#382820]'
          }`}
        >
          {t.admin.verificationTab} ({chunks.length})
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`flex-1 py-3 text-xs font-bold text-center border-b-2 transition ${
            activeTab === 'audit'
              ? 'border-[#B85A2B] text-[#B85A2B] font-extrabold'
              : 'border-transparent text-[#79513A] hover:text-[#382820]'
          }`}
        >
          {t.admin.auditTab}
        </button>
      </div>

      {/* Content */}
      {activeTab === 'verification' ? (
        <div className="space-y-3">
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
