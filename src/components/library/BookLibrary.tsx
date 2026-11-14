'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { SEED_CHAPTERS, SEED_CHUNKS } from '@/lib/data/seed-book';
import { BookOpen, Volume2, VolumeX, ShieldCheck, AlertCircle, FileText, Sparkles } from 'lucide-react';
import { BookChunk } from '@/lib/types';

export function BookLibrary() {
  const { language, t } = useApp();
  const [selectedChapterId, setSelectedChapterId] = useState<string>(SEED_CHAPTERS[0].id);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  const selectedChapter = SEED_CHAPTERS.find(c => c.id === selectedChapterId) || SEED_CHAPTERS[0];
  const chapterChunks = SEED_CHUNKS.filter(chunk => chunk.chapter_id === selectedChapterId);

  // Audio Readout for rural farmers
  const speakRemedy = (chunk: BookChunk) => {
    if (playingAudioId === chunk.id) {
      window.speechSynthesis.cancel();
      setPlayingAudioId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const contentToRead = language === 'te' 
      ? `${chunk.section_title}. ${chunk.content_te}. కావలసిన పదార్థాలు: ${chunk.ingredients.join(', ')}`
      : language === 'hi'
      ? `${chunk.section_title}. ${chunk.content_hi}. सामग्री: ${chunk.ingredients.join(', ')}`
      : `${chunk.section_title}. ${chunk.content_en}. Ingredients: ${chunk.ingredients.join(', ')}`;

    const utterance = new SpeechSynthesisUtterance(contentToRead);
    utterance.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.9;

    utterance.onend = () => setPlayingAudioId(null);
    utterance.onerror = () => setPlayingAudioId(null);

    setPlayingAudioId(chunk.id);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4 pb-24">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-900 to-emerald-800 text-white rounded-2xl p-4 shadow-sm">
        <div className="flex items-center space-x-2 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-1">
          <BookOpen className="w-4 h-4" />
          <span>{t.library.title}</span>
        </div>
        <h2 className="text-xl font-extrabold leading-tight">
          {language === 'te' ? 'గో సంజీవని గ్రంథ సంగ్రహం' : 'Go Sanjeevani Digital Codex'}
        </h2>
        <p className="text-xs text-emerald-100 mt-1">
          {t.library.subtitle}
        </p>
      </div>

      {/* Chapters Carousel */}
      <div className="flex space-x-2 overflow-x-auto pb-1 scrollbar-none">
        {SEED_CHAPTERS.map(ch => {
          const isSelected = ch.id === selectedChapterId;
          const title = language === 'te' ? ch.title_te : language === 'hi' ? ch.title_hi : ch.title_en;
          return (
            <button
              key={ch.id}
              onClick={() => setSelectedChapterId(ch.id)}
              className={`flex-shrink-0 px-3.5 py-2.5 rounded-xl text-xs font-bold transition text-left border ${
                isSelected
                  ? 'bg-emerald-700 text-white border-emerald-800 shadow-md ring-2 ring-emerald-500/30'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-emerald-50'
              }`}
            >
              <div className="text-[10px] opacity-80 uppercase">
                {t.library.chapter} {ch.chapter_number}
              </div>
              <div className="max-w-[150px] truncate">{title}</div>
            </button>
          );
        })}
      </div>

      {/* Chapter Information */}
      <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3 flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold text-emerald-900">
            {language === 'te' ? selectedChapter.title_te : selectedChapter.title_en}
          </span>
          <p className="text-[11px] text-gray-600">
            {t.library.page} {selectedChapter.page_start} - {selectedChapter.page_end}
          </p>
        </div>
        <span className="bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full flex items-center space-x-1">
          <ShieldCheck className="w-3 h-3" />
          <span>{t.actions.verifiedBadge}</span>
        </span>
      </div>

      {/* Remedy Cards */}
      <div className="space-y-4">
        {chapterChunks.map(chunk => {
          const isPlaying = playingAudioId === chunk.id;
          const textContent = language === 'te' 
            ? chunk.content_te 
            : language === 'hi' 
            ? chunk.content_hi 
            : chunk.content_en;

          return (
            <div
              key={chunk.id}
              className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-3 relative overflow-hidden"
            >
              {/* Top Meta Bar */}
              <div className="flex items-start justify-between">
                <div>
                  <span className="inline-block text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded mb-1">
                    📖 {t.library.page} {chunk.page_number}
                  </span>
                  <h3 className="font-extrabold text-base text-gray-900 leading-snug">
                    {chunk.section_title}
                  </h3>
                </div>

                {/* Audio Listen Aloud Button */}
                <button
                  onClick={() => speakRemedy(chunk)}
                  className={`p-2 rounded-full border transition flex-shrink-0 ${
                    isPlaying
                      ? 'bg-red-50 border-red-300 text-red-600 animate-pulse'
                      : 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
                  }`}
                  title={t.actions.audioListen}
                >
                  {isPlaying ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
              </div>

              {/* Primary Passage Text */}
              <p className="text-sm text-gray-800 leading-relaxed bg-slate-50 p-3 rounded-xl border border-gray-100 font-normal">
                {textContent}
              </p>

              {/* Ingredients List */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-wider flex items-center">
                  <span className="mr-1.5">🌿</span>
                  {t.library.ingredients}
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {chunk.ingredients.map((ing, idx) => (
                    <span
                      key={idx}
                      className="text-xs bg-amber-50 text-amber-900 border border-amber-200 px-2 py-1 rounded-lg font-medium"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>

              {/* Preparation Steps */}
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center">
                  <span className="mr-1.5">🥣</span>
                  {t.library.steps}
                </h4>
                <ol className="list-decimal list-inside text-xs text-gray-700 space-y-1 bg-gray-50 p-2.5 rounded-xl">
                  {chunk.preparation_steps.map((st, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {st}
                    </li>
                  ))}
                </ol>
              </div>

              {/* Dosage */}
              <div className="text-xs text-gray-700 bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100">
                <strong className="text-emerald-950 block mb-0.5">{t.library.dosage}:</strong>
                {chunk.dosage_and_administration}
              </div>

              {/* Contraindications & Red-Flags */}
              {chunk.contraindications && (
                <div className="text-xs bg-red-50 text-red-900 p-2.5 rounded-xl border border-red-200 flex items-start space-x-2">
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
