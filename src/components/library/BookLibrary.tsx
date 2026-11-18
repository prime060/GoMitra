'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { SEED_CHAPTERS, SEED_CHUNKS } from '@/lib/data/seed-book';
import { 
  BookOpen, Volume2, VolumeX, ShieldCheck, 
  AlertCircle, ChevronRight, PhoneCall, Sparkles 
} from 'lucide-react';
import { BookChunk } from '@/lib/types';

interface TreatmentStream {
  id: string;
  name_en: string;
  name_te: string;
  name_hi: string;
  icon: string;
  targetChapterId: string;
  summary_en: string;
  summary_te: string;
}

const TREATMENT_STREAMS: TreatmentStream[] = [
  {
    id: 'gow-health',
    name_en: 'Gow Health',
    name_te: 'గో ఆరోగ్యం',
    name_hi: 'गो स्वास्थ्य',
    icon: '/images/guide/icon_gow_health.png',
    targetChapterId: 'ch-1',
    summary_en: 'Routine physical wellness, digestion, and daily cattle observation.',
    summary_te: 'రోజువారీ సంరక్షణ, కడుపు ఉబ్బరం నివారణ మరియు ఆరోగ్య సూత్రాలు.'
  },
  {
    id: 'natural-remedies',
    name_en: 'Natural Remedies',
    name_te: 'సహజ నివారణలు',
    name_hi: 'प्राकृतिक उपचार',
    icon: '/images/guide/icon_natural_remedies.png',
    targetChapterId: 'ch-2',
    summary_en: 'Herbal decoctions, neem washes, turmeric, and parasite management.',
    summary_te: 'వేప కషాయం, పసుపు, కర్పూరం మరియు బాహ్య పరాన్నజీవుల నివారణ.'
  },
  {
    id: 'ayurveda',
    name_en: 'Ayurveda',
    name_te: 'ఆయుర్వేదం',
    name_hi: 'आयुर्वेद',
    icon: '/images/guide/icon_ayurveda.png',
    targetChapterId: 'ch-3',
    summary_en: 'Traditional rasayanas, Shatavari, and milk letdown nutrition.',
    summary_te: 'సాంప్రదాయ రసాయనాలు, శతావరి మరియు సహజ క్షీర వర్ధక పోషణ.'
  },
  {
    id: 'homeopathy',
    name_en: 'Homeopathy',
    name_te: 'హోమియోపతి',
    name_hi: 'होम्योपैथी',
    icon: '/images/guide/icon_homeopathy.png',
    targetChapterId: 'ch-5',
    summary_en: 'Gentle supportive comfort for sprains, fatigue, and muscle stiffness.',
    summary_te: 'నడక అలసట, స్వల్ప బెణుకులు మరియు కండరాల నొప్పులకు సహాయక సంరక్షణ.'
  },
  {
    id: 'allopathy',
    name_en: 'Allopathy',
    name_te: 'అల్లోపతి & ఎమర్జెన్సీ',
    name_hi: 'एलोपैथी / आपातकाल',
    icon: '/images/guide/icon_allopathy.png',
    targetChapterId: 'ch-4',
    summary_en: 'Critical emergency warning signs, acute mastitis, and Helpline 1962.',
    summary_te: 'తీవ్రమైన పొదుగు వాపు, రక్తస్రావం మరియు నమోదిత పశువైద్య ప్రోటోకాల్.'
  }
];

export function BookLibrary() {
  const { language, t, activeAudioId, playSpeech, stopSpeech } = useApp();
  const [selectedStreamId, setSelectedStreamId] = useState<string>('gow-health');
  const [selectedChapterId, setSelectedChapterId] = useState<string>(SEED_CHAPTERS[0].id);

  const selectedChapter = SEED_CHAPTERS.find(c => c.id === selectedChapterId) || SEED_CHAPTERS[0];
  const chapterChunks = SEED_CHUNKS.filter(chunk => chunk.chapter_id === selectedChapterId);

  // Audio Readout for rural cattle keepers
  const speakRemedy = (chunk: BookChunk) => {
    const contentToRead = language === 'te' 
      ? `${chunk.section_title}. ${chunk.content_te}. కావలసిన పదార్థాలు: ${chunk.ingredients.join(', ')}`
      : language === 'hi'
      ? `${chunk.section_title}. ${chunk.content_hi}. सामग्री: ${chunk.ingredients.join(', ')}`
      : `${chunk.section_title}. ${chunk.content_en}. Ingredients: ${chunk.ingredients.join(', ')}`;

    playSpeech(chunk.id, contentToRead);
  };

  const handleSelectStream = (stream: TreatmentStream) => {
    setSelectedStreamId(stream.id);
    setSelectedChapterId(stream.targetChapterId);
  };

  return (
    <div className="max-w-4xl mx-auto p-3 sm:p-5 space-y-4 pb-28">
      {/* 1. Header & Source Authority Banner */}
      <div className="bg-[#FAF3E1] rounded-3xl p-5 border border-[#E7D6B5] shadow-card">
        <div className="flex items-center justify-between mb-1.5">
          <div className="inline-flex items-center space-x-1.5 text-[#8B6E33] text-[11px] font-bold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t.library.title}</span>
          </div>
          <span className="bg-[#194A2A] text-[#FEE5A5] text-[10px] font-bold px-3 py-1 rounded-full flex items-center space-x-1 shadow-sm border border-[#11341C]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#EEC96F]" />
            <span>{t.actions.verifiedBadge}</span>
          </span>
        </div>
        <h2 className="font-serif font-black text-2xl sm:text-3xl text-[#194A2A] leading-tight">
          {language === 'te' ? 'గో సంజీవని ప్రామాణిక గ్రంథ నిధి' : 'Go Sanjeevani Knowledge Library'}
        </h2>
        <p className="text-xs text-[#5D6B60] mt-1.5 leading-relaxed max-w-2xl font-medium">
          {language === 'te'
            ? 'శతాబ్దాల నాటి ప్రాచీన తెలుగు పశుసంరక్షణ గ్రంథం నుండి సేకరించిన శాస్త్రీయ మరియు సంప్రదాయ జ్ఞానం. ఏ విధమైన కల్పిత లేదా ధృవీకరించని సమాచారం ఉండదు.'
            : 'Authentic ethnoveterinary treatise knowledge strictly retrieved from Go Sanjeevani. Zero invented remedies, dosages, or unverified treatments.'}
        </p>
      </div>

      {/* 2. Five Authentic Treatment Streams from User Guide (Transferred from Home to Library) */}
      <div className="rounded-3xl border border-[#E7D6B5] bg-[#FAF3E1] p-4 shadow-card space-y-3">
        <div className="flex items-center justify-between border-b border-[#E7D6B5] pb-2">
          <div>
            <h3 className="font-serif font-bold text-sm text-[#194A2A] leading-tight">
              {language === 'te' ? 'చికిత్సా మరియు సంరక్షణ విధానాలు' : 'Five Treatment Streams in Go Sanjeevani'}
            </h3>
            <p className="text-[10px] text-[#8B6E33] font-medium">
              {language === 'te' ? 'నిర్దిష్ట విభాగాన్ని ఎంచుకోవడానికి క్రింది ఐకాన్లపై నొక్కండి' : 'Tap any system card below to explore verified guidance'}
            </p>
          </div>
          <span className="text-[10px] font-mono font-bold bg-[#F3E5C7] text-[#194A2A] px-2.5 py-1 rounded-full border border-[#DFC89E]">
            5 Systems
          </span>
        </div>

        {/* 5 Distinct Cards matching the user's uploaded guide layout */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
          {TREATMENT_STREAMS.map(stream => {
            const isSelected = selectedStreamId === stream.id;
            const displayName = language === 'te' 
              ? stream.name_te 
              : language === 'hi' 
              ? stream.name_hi 
              : stream.name_en;

            return (
              <button
                key={stream.id}
                onClick={() => handleSelectStream(stream)}
                className={`flex flex-col items-center justify-between p-3 rounded-2xl border transition text-center group ${
                  isSelected
                    ? 'bg-[#F2E5C5] border-[#194A2A] shadow-md ring-2 ring-[#194A2A]/30 scale-[1.02]'
                    : 'bg-[#FAF5E7] border-[#E7D6B5] hover:bg-[#F3E5C7] hover:border-[#DFC89E]'
                }`}
              >
                {/* Authentic Cropped Artwork from Guide Photo */}
                <div className="w-14 h-14 rounded-2xl overflow-hidden bg-white/70 border border-[#DFC89E] p-1 flex items-center justify-center shadow-inner group-hover:scale-105 transition">
                  <img
                    src={stream.icon}
                    alt={stream.name_en}
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="mt-2 w-full">
                  <span className={`block font-serif font-bold text-xs truncate ${
                    isSelected ? 'text-[#194A2A]' : 'text-[#2C3E2D]'
                  }`}>
                    {displayName}
                  </span>
                  <span className="text-[9px] text-[#8B6E33] font-medium block truncate mt-0.5">
                    {stream.name_en}
                  </span>
                </div>

                {isSelected && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#194A2A] mt-1.5" />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Stream Insight Callout */}
        {(() => {
          const activeStream = TREATMENT_STREAMS.find(s => s.id === selectedStreamId);
          if (!activeStream) return null;
          return (
            <div className="bg-[#FAF5E7] border border-[#DFC89E] rounded-2xl p-3 flex items-start space-x-2.5 text-xs text-[#3E4A40]">
              <Sparkles className="w-4 h-4 text-[#D4A346] flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#194A2A] font-bold">
                  {language === 'te' ? activeStream.name_te : activeStream.name_en}:
                </strong>{' '}
                <span>
                  {language === 'te' ? activeStream.summary_te : activeStream.summary_en}
                </span>
              </div>
            </div>
          );
        })()}
      </div>

      {/* 3. Chapters Selection Strip */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold text-[#194A2A] px-1">
          <span>{language === 'te' ? 'గ్రంథ అధ్యాయాలు' : 'Book Chapters'}</span>
          <span className="text-[10px] text-[#8B6E33] font-medium">
            {SEED_CHAPTERS.length} {language === 'te' ? 'అధ్యాయాలు అందుబాటులో ఉన్నాయి' : 'Chapters Catalogued'}
          </span>
        </div>

        <div className="flex space-x-2 overflow-x-auto pb-1 no-scrollbar">
          {SEED_CHAPTERS.map(ch => {
            const isSelected = ch.id === selectedChapterId;
            const title = language === 'te' ? ch.title_te : language === 'hi' ? ch.title_hi : ch.title_en;
            return (
              <button
                key={ch.id}
                onClick={() => {
                  setSelectedChapterId(ch.id);
                  // sync active stream if one matches
                  const matched = TREATMENT_STREAMS.find(s => s.targetChapterId === ch.id);
                  if (matched) setSelectedStreamId(matched.id);
                }}
                className={`flex-shrink-0 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition text-left border ${
                  isSelected
                    ? 'bg-[#194A2A] text-[#FEE5A5] border-[#11341C] shadow-md ring-2 ring-[#D4A346]/40'
                    : 'bg-[#FAF5E7] text-[#194A2A] border-[#E7D6B5] hover:bg-[#F3E5C7]'
                }`}
              >
                <div className="text-[9px] opacity-80 uppercase tracking-wider text-[#D4A346]">
                  {t.library.chapter} {ch.chapter_number}
                </div>
                <div className="max-w-[170px] truncate mt-0.5 font-medium">{title}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Active Chapter Information Banner */}
      <div className="bg-[#FAF3E1] border border-[#E7D6B5] rounded-2xl p-3.5 flex items-center justify-between text-xs shadow-sm">
        <div>
          <span className="font-serif font-bold text-[#194A2A] text-sm block">
            {language === 'te' ? selectedChapter.title_te : selectedChapter.title_en}
          </span>
          <p className="text-[11px] text-[#8B6E33] font-medium mt-0.5">
            {t.library.page} {selectedChapter.page_start} - {selectedChapter.page_end} • {selectedChapter.description}
          </p>
        </div>
        <div className="text-right flex-shrink-0 pl-2">
          <span className="text-[10px] font-mono bg-[#EEDCB9] text-[#194A2A] px-2.5 py-1 rounded-full border border-[#DFC89E] font-bold">
            {chapterChunks.length} {language === 'te' ? 'సూత్రాలు' : 'Formulations'}
          </span>
        </div>
      </div>

      {/* 5. Verified Remedy Cards */}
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
              className="bg-[#FAF3E1] rounded-3xl border border-[#E7D6B5] p-5 shadow-card space-y-3.5 relative overflow-hidden"
            >
              {/* Top Meta Bar */}
              <div className="flex items-start justify-between">
                <div>
                  <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider text-[#194A2A] bg-[#F3E5C7] px-2.5 py-0.5 rounded-full mb-1 border border-[#DFC89E]">
                    Go Sanjeevani • {t.library.page} {chunk.page_number}
                  </span>
                  <h3 className="font-serif font-bold text-base text-[#194A2A] leading-snug">
                    {chunk.section_title}
                  </h3>
                </div>

                {/* Audio Listen Aloud Button */}
                <button
                  onClick={() => speakRemedy(chunk)}
                  className={`p-2.5 rounded-full border transition flex-shrink-0 touch-target ${
                    isPlaying
                      ? 'bg-[#FDEDEC] border-[#C0392B] text-[#C0392B] animate-pulse'
                      : 'bg-[#F5E8CE] border-[#DFC89E] text-[#194A2A] hover:bg-[#EEDCB9]'
                  }`}
                  title={t.actions.audioListen}
                >
                  {isPlaying ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5 text-[#8B6E33]" />}
                </button>
              </div>

              {/* Primary Passage Text */}
              <p className="text-xs text-[#1C2820] leading-relaxed bg-[#FAF5E7] p-3.5 rounded-2xl border border-[#E7D6B5]">
                {textContent}
              </p>

              {/* Ingredients List */}
              <div className="space-y-1.5">
                <h4 className="text-[11px] font-bold text-[#194A2A] uppercase tracking-wider">
                  {t.library.ingredients}
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {chunk.ingredients.map((ing, idx) => (
                    <span
                      key={idx}
                      className="text-xs bg-[#F5E8CE] text-[#194A2A] border border-[#DFC89E] px-2.5 py-1 rounded-full font-medium"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>

              {/* Preparation Steps */}
              <div className="space-y-1">
                <h4 className="text-[11px] font-bold text-[#194A2A] uppercase tracking-wider">
                  {t.library.steps}
                </h4>
                <ol className="list-decimal list-inside text-xs text-[#3E4A40] space-y-1 bg-[#FAF5E7] p-3 rounded-2xl border border-[#E7D6B5]">
                  {chunk.preparation_steps.map((st, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {st}
                    </li>
                  ))}
                </ol>
              </div>

              {/* Dosage */}
              <div className="text-xs text-[#1C2820] bg-[#F5E8CE]/60 p-3 rounded-2xl border border-[#DFC89E]">
                <strong className="text-[#194A2A] block mb-0.5">{t.library.dosage}:</strong>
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

      {/* 6. Emergency Callout in Allopathy Section */}
      <div className="bg-[#FDEDEC] border border-[#F5B7B1] rounded-2xl p-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-2.5">
          <PhoneCall className="w-4 h-4 text-[#C0392B]" />
          <div>
            <h4 className="font-bold text-xs text-[#78281F]">
              {t.emergencyHotline}
            </h4>
            <p className="text-[10px] text-[#922B21]">
              {language === 'te' ? 'తీవ్రమైన లక్షణాల విషయంలో సంకోచించకుండా పశువైద్యుడిని సంప్రదించండి' : 'For acute bloat, fractures or high fever, call national helpline 1962'}
            </p>
          </div>
        </div>
        <a
          href="tel:1962"
          className="bg-[#C0392B] hover:bg-[#A93226] text-white px-3 py-1.5 rounded-full text-xs font-black shadow-sm transition active:scale-95"
        >
          1962
        </a>
      </div>
    </div>
  );
}
