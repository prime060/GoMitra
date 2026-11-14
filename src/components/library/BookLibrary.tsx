'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { SEED_CHAPTERS, SEED_CHUNKS } from '@/lib/data/seed-book';
import { BookOpen, Volume2, VolumeX, ShieldCheck, AlertCircle, Sparkles } from 'lucide-react';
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
      <div className="bg-ivory-100 rounded-3xl p-5 border border-earth-200 shadow-card">
        <div className="inline-flex items-center space-x-1.5 text-nature-800 text-xs font-bold uppercase tracking-wider mb-1">
          <BookOpen className="w-3.5 h-3.5" />
          <span>{t.library.title}</span>
        </div>
        <h2 className="text-xl font-black text-charcoal-900 leading-tight">
          {language === 'te' ? 'గో సంజీవని గ్రంథ సంగ్రహం' : 'Go Sanjeevani Traditional Codex'}
        </h2>
        <p className="text-xs text-charcoal-600 mt-1 leading-relaxed">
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
                  ? 'bg-nature-700 text-white border-nature-800 shadow-tactile ring-2 ring-nature-400/30'
                  : 'bg-white text-charcoal-700 border-earth-200 hover:bg-ivory-50'
              }`}
            >
              <div className="text-[9px] opacity-80 uppercase tracking-wider">
                {t.library.chapter} {ch.chapter_number}
              </div>
              <div className="max-w-[160px] truncate mt-0.5">{title}</div>
            </button>
          );
        })}
      </div>

      {/* Chapter Information Banner */}
      <div className="bg-nature-50 border border-nature-200 rounded-2xl p-3.5 flex items-center justify-between text-xs">
        <div>
          <span className="font-extrabold text-nature-950 block">
            {language === 'te' ? selectedChapter.title_te : selectedChapter.title_en}
          </span>
          <p className="text-[11px] text-charcoal-500">
            {t.library.page} {selectedChapter.page_start} - {selectedChapter.page_end}
          </p>
        </div>
        <span className="bg-nature-700 text-white text-[10px] font-bold px-2.5 py-1 rounded-xl flex items-center space-x-1 shadow-sm">
          <ShieldCheck className="w-3 h-3 text-nature-200" />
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
              className="bg-white rounded-3xl border border-earth-200 p-5 shadow-card space-y-3 relative overflow-hidden"
            >
              {/* Top Meta Bar */}
              <div className="flex items-start justify-between">
                <div>
                  <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider text-nature-900 bg-nature-100 px-2.5 py-0.5 rounded-lg mb-1 border border-nature-200">
                    📖 {t.library.page} {chunk.page_number}
                  </span>
                  <h3 className="font-black text-sm text-charcoal-900 leading-snug">
                    {chunk.section_title}
                  </h3>
                </div>

                {/* Audio Listen Aloud Button */}
                <button
                  onClick={() => speakRemedy(chunk)}
                  className={`p-2.5 rounded-2xl border transition flex-shrink-0 touch-target ${
                    isPlaying
                      ? 'bg-red-50 border-red-300 text-red-600 animate-pulse'
                      : 'bg-ivory-100 border-earth-300 text-charcoal-700 hover:bg-nature-50 hover:text-nature-700'
                  }`}
                  title={t.actions.audioListen}
                >
                  {isPlaying ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
              </div>

              {/* Primary Passage Text */}
              <p className="text-xs text-charcoal-800 leading-relaxed bg-ivory-100/70 p-3.5 rounded-2xl border border-earth-200">
                {textContent}
              </p>

              {/* Ingredients List */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-nature-900 uppercase tracking-wider flex items-center">
                  <span className="mr-1.5">🌿</span>
                  {t.library.ingredients}
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {chunk.ingredients.map((ing, idx) => (
                    <span
                      key={idx}
                      className="text-xs bg-earth-100 text-charcoal-800 border border-earth-200 px-2.5 py-1 rounded-xl font-medium"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>

              {/* Preparation Steps */}
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-charcoal-700 uppercase tracking-wider flex items-center">
                  <span className="mr-1.5">🥣</span>
                  {t.library.steps}
                </h4>
                <ol className="list-decimal list-inside text-xs text-charcoal-700 space-y-1 bg-ivory-50 p-3 rounded-2xl border border-earth-100">
                  {chunk.preparation_steps.map((st, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {st}
                    </li>
                  ))}
                </ol>
              </div>

              {/* Dosage */}
              <div className="text-xs text-charcoal-700 bg-nature-50/50 p-3 rounded-2xl border border-nature-100">
                <strong className="text-nature-950 block mb-0.5">{t.library.dosage}:</strong>
                {chunk.dosage_and_administration}
              </div>

              {/* Contraindications & Red-Flags */}
              {chunk.contraindications && (
                <div className="text-xs bg-red-50/80 text-red-950 p-3 rounded-2xl border border-red-200 flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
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
