'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { SEED_CHAPTERS, SEED_CHUNKS } from '@/lib/data/seed-book';
import { BookOpen, Volume2, VolumeX, ShieldCheck, AlertCircle } from 'lucide-react';
import { BookChunk } from '@/lib/types';

export function BookLibrary() {
  const { language, t, activeAudioId, playSpeech, stopSpeech } = useApp();
  const [selectedChapterId, setSelectedChapterId] = useState<string>(SEED_CHAPTERS[0].id);

  const selectedChapter = SEED_CHAPTERS.find(c => c.id === selectedChapterId) || SEED_CHAPTERS[0];
  const chapterChunks = SEED_CHUNKS.filter(chunk => chunk.chapter_id === selectedChapterId);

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
        <div className="inline-flex items-center space-x-1.5 text-[#B85A2B] text-xs font-bold uppercase tracking-wider mb-1">
          <BookOpen className="w-3.5 h-3.5" />
          <span>{t.library.title}</span>
        </div>
        <h2 className="text-xl font-black text-[#382820] leading-tight">
          {language === 'te' ? 'గో సంజీవని గ్రంథ సంగ్రహం' : 'Go Sanjeevani Traditional Codex'}
        </h2>
        <p className="text-xs text-[#79513A] mt-1 leading-relaxed font-medium">
          {t.library.subtitle}
        </p>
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
                  : 'bg-[#FFFAED] text-[#79513A] border-[#E9D4AE] hover:bg-[#FFF8B4]'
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

      {/* Chapter Information Banner */}
      <div className="bg-[#FFF8B4] border border-[#E9D4AE] rounded-2xl p-3.5 flex items-center justify-between text-xs">
        <div>
          <span className="font-extrabold text-[#382820] block">
            {language === 'te' ? selectedChapter.title_te : selectedChapter.title_en}
          </span>
          <p className="text-[11px] text-[#79513A] font-medium">
            {t.library.page} {selectedChapter.page_start} - {selectedChapter.page_end}
          </p>
        </div>
        <span className="bg-[#B85A2B] text-white text-[10px] font-bold px-2.5 py-1 rounded-xl flex items-center space-x-1 shadow-sm">
          <ShieldCheck className="w-3 h-3 text-[#FFF8B4]" />
          <span>{t.actions.verifiedBadge}</span>
        </span>
      </div>

      {/* Verified Remedy Cards */}
      <div className="space-y-4">
        {chapterChunks.map(chunk => {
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
                  <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider text-[#79513A] bg-[#FFF8B4] px-2.5 py-0.5 rounded-lg mb-1 border border-[#E9D4AE]">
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
                      : 'bg-[#F5E1BA] border-[#E9D4AE] text-[#79513A] hover:bg-[#FFBC4C] hover:text-[#382820]'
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
              <div className="text-xs text-[#382820] bg-[#FFF8B4]/60 p-3 rounded-2xl border border-[#E9D4AE]">
                <strong className="text-[#B85A2B] block mb-0.5">{t.library.dosage}:</strong>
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
        })}
      </div>
    </div>
  );
}
