'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/context/AppContext';
import { 
  Sparkles, BookOpen, Calendar, Users, 
  PhoneCall, HeartPulse, ChevronRight, Mic, Search, ArrowRight, Wheat, User
} from 'lucide-react';

export default function HomePage() {
  const { language, t, searchQuery, setSearchQuery } = useApp();

  const cow1Name = language === 'te' ? 'గౌరి' : language === 'hi' ? 'गौरी' : 'Gauri';
  const cow2Name = language === 'te' ? 'కామధేను' : language === 'hi' ? 'कामधेनु' : 'Kamadhenu';

  return (
    <div className="p-4 space-y-4 pb-28 max-w-2xl mx-auto">
      {/* 1. Welcome Header & Platform Identity */}
      <div className="bg-[#FFFAED] rounded-3xl p-5 border border-[#E9D4AE] shadow-card relative overflow-hidden">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center space-x-2 bg-[#81ae46]/20 px-3 py-1 rounded-full text-xs font-bold text-[#3B5E1A] border border-[#81ae46]/30">
            <span className="w-2 h-2 rounded-full bg-[#81ae46] animate-pulse" />
            <span>{t.home.knowledgeBadge}</span>
          </div>

          <h2 className="text-2xl font-black text-[#382820] tracking-tight leading-snug">
            {t.home.greeting}
          </h2>

          <p className="text-xs text-[#79513A] leading-relaxed max-w-lg font-medium">
            {t.home.heroDescription}
          </p>
        </div>

        {/* Soft background watermark inspired by logo */}
        <div className="absolute -right-4 -bottom-6 w-32 h-32 opacity-15 pointer-events-none select-none">
          <img src="/images/logo.png" alt="" className="w-full h-full object-contain" />
        </div>
      </div>

      {/* 2. Prominent Cow Health Assistant ("Surabhi") Launchpad - Dark Brown Theme */}
      <div className="bg-[#614337] text-white rounded-3xl p-5 shadow-elevated border border-[#4E352B] relative overflow-hidden">
        <div className="flex items-start justify-between relative z-10 mb-3">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-1.5 bg-[#81ae46]/30 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-[#EAF3DF] border border-[#81ae46]/40">
              <Sparkles className="w-3.5 h-3.5 text-[#81ae46]" />
              <span>{t.home.groundedAiBadge}</span>
            </div>
            <h3 className="text-xl font-extrabold tracking-tight text-white">
              {t.home.assistantTitle}
            </h3>
            <p className="text-xs text-[#F5E1BA]/90 leading-relaxed max-w-md font-medium">
              {t.home.assistantDesc}
            </p>
          </div>
          {/* Logo - Full size, perfectly fit, uncropped, no yellow border */}
          <div className="w-12 h-12 flex items-center justify-center p-0 flex-shrink-0">
            <img src="/images/logo.png" alt={t.surabhi.brandName} className="w-full h-full object-contain" />
          </div>
        </div>

        {/* Prominent Button Labelled "Surabhi" & Cream Guided Button */}
        <div className="relative z-10 pt-2 flex flex-wrap gap-2.5">
          <Link
            href="/surabhi"
            className="flex-1 inline-flex items-center justify-center space-x-2.5 bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] px-5 py-3 rounded-2xl font-black text-sm shadow-tactile transition active:scale-98"
          >
            <Mic className="w-4 h-4 text-[#382820]" />
            <span className="text-base tracking-wide">{t.home.surabhiButtonName}</span>
            <Sparkles className="w-4 h-4 text-[#614337]" />
          </Link>

          <Link
            href="/surabhi?mode=guided"
            className="inline-flex items-center space-x-1.5 bg-[#FFFAED] hover:bg-[#F5E1BA] text-[#614337] px-4 py-3 rounded-2xl text-xs font-bold border border-[#E9D4AE] shadow-sm transition"
          >
            <span>{t.actions.guidedQuestions}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#614337]" />
          </Link>
        </div>
      </div>

      {/* 3. Search Quick Bar with Profile Icon */}
      <div className="bg-[#FFFAED] rounded-2xl p-2.5 border border-[#E9D4AE] shadow-sm flex items-center space-x-2">
        <Link
          href="/cows"
          className="p-1.5 rounded-xl bg-[#81ae46]/20 text-[#3B5E1A] hover:bg-[#81ae46] hover:text-white transition flex items-center justify-center flex-shrink-0 shadow-xs"
          title={t.header.profileTooltip}
        >
          <User className="w-4 h-4" />
        </Link>
        <Search className="w-4 h-4 text-[#79513A] flex-shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.actions.searchPlaceholder}
          className="flex-1 text-xs text-[#382820] placeholder-[#9E8268] outline-none bg-transparent font-medium"
        />
        {searchQuery ? (
          <Link
            href="/library"
            className="px-3 py-1.5 bg-[#B85A2B] text-white rounded-xl text-xs font-bold hover:bg-[#9E4920] transition"
          >
            {t.home.searchButton}
          </Link>
        ) : (
          <span className="text-[10px] text-[#3B5E1A] px-2 py-0.5 rounded-full bg-[#81ae46]/20 font-bold border border-[#81ae46]/30">
            {t.home.triLingualBadge}
          </span>
        )}
      </div>

      {/* 4. My Cows Summary Card */}
      <div className="bg-[#FFFAED] rounded-3xl p-4 border border-[#E9D4AE] shadow-card space-y-3">
        <div className="flex items-center justify-between border-b border-[#E9D4AE] pb-2.5">
          <div className="flex items-center space-x-2">
            <HeartPulse className="w-5 h-5 text-[#B85A2B]" />
            <div>
              <h3 className="font-extrabold text-sm text-[#382820] leading-tight">
                {t.cows.title}
              </h3>
              <p className="text-[11px] text-[#79513A] font-medium">
                {t.home.herdSummarySubtitle}
              </p>
            </div>
          </div>
          <Link
            href="/cows"
            className="text-xs font-bold text-[#B85A2B] hover:text-[#D76A2E] flex items-center space-x-0.5"
          >
            <span>{t.actions.viewDetails}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Quick Cow Mini-List */}
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href="/cows"
            className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] hover:border-[#D76A2E] transition flex items-center space-x-2.5 shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-[#81ae46]/20 border border-[#81ae46]/30 flex items-center justify-center text-lg flex-shrink-0">
              <HeartPulse className="w-5 h-5 text-[#3B5E1A]" />
            </div>
            <div className="overflow-hidden">
              <h4 className="font-bold text-xs text-[#382820] truncate">{cow1Name}</h4>
              <p className="text-[10px] text-[#79513A] truncate font-medium">
                {t.cows.breeds.ongole} • {t.cows.lactationLabels.early}
              </p>
              <span className="text-[9px] text-[#2E7D32] bg-[#E2F0E6] border border-[#2E7D32]/20 px-1.5 py-0.2 rounded font-bold inline-block mt-0.5">
                {t.home.cowStatusUpToDate}
              </span>
            </div>
          </Link>

          <Link
            href="/cows"
            className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] hover:border-[#D76A2E] transition flex items-center space-x-2.5 shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F5E1BA] border border-[#E9D4AE] flex items-center justify-center text-lg flex-shrink-0">
              <HeartPulse className="w-5 h-5 text-[#D76A2E]" />
            </div>
            <div className="overflow-hidden">
              <h4 className="font-bold text-xs text-[#382820] truncate">{cow2Name}</h4>
              <p className="text-[10px] text-[#79513A] truncate font-medium">
                {t.cows.breeds.gir} • {t.cows.lactationLabels.mid}
              </p>
              <span className="text-[9px] text-[#D76A2E] bg-[#D76A2E]/15 border border-[#D76A2E]/30 px-1.5 py-0.2 rounded font-bold inline-block mt-0.5">
                {t.home.cowStatusDewormingDue}
              </span>
            </div>
          </Link>
        </div>
      </div>

      {/* 5. Core Feature Modules Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Book Knowledge Base */}
        <Link
          href="/library"
          className="p-4 rounded-3xl bg-[#FFFAED] border border-[#E9D4AE] hover:border-[#D76A2E] shadow-card transition hover:shadow-elevated space-y-2 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-[#81ae46]/20 text-[#3B5E1A] border border-[#81ae46]/30 flex items-center justify-center group-hover:scale-105 transition shadow-sm">
            <BookOpen className="w-5 h-5 text-[#3B5E1A]" />
          </div>
          <div>
            <div className="flex items-center space-x-1">
              <h3 className="font-extrabold text-sm text-[#382820] group-hover:text-[#B85A2B] transition-colors">
                {t.nav.library}
              </h3>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#81ae46]/20 text-[#3B5E1A] border border-[#81ae46]/30">
                {t.home.verifiedShort}
              </span>
            </div>
            <p className="text-[11px] text-[#79513A] line-clamp-2 mt-0.5 font-medium">
              {t.home.libraryCardDesc}
            </p>
          </div>
        </Link>

        {/* Natural Nutrition */}
        <Link
          href="/nutrition"
          className="p-4 rounded-3xl bg-[#FFFAED] border border-[#E9D4AE] hover:border-[#D76A2E] shadow-card transition hover:shadow-elevated space-y-2 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-[#F5E1BA] text-[#D76A2E] border border-[#E9D4AE] flex items-center justify-center group-hover:scale-105 transition shadow-sm">
            <Wheat className="w-5 h-5 text-[#D76A2E]" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-[#382820] group-hover:text-[#D76A2E] transition-colors">
              {t.nav.nutrition}
            </h3>
            <p className="text-[11px] text-[#79513A] line-clamp-2 mt-0.5 font-medium">
              {t.home.nutritionCardDesc}
            </p>
          </div>
        </Link>

        {/* Community Cases */}
        <Link
          href="/community"
          className="p-4 rounded-3xl bg-[#FFFAED] border border-[#E9D4AE] hover:border-[#D76A2E] shadow-card transition hover:shadow-elevated space-y-2 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-[#F9ECE4] text-[#79513A] border border-[#E8B49B] flex items-center justify-center group-hover:scale-105 transition shadow-sm">
            <Users className="w-5 h-5 text-[#79513A]" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-[#382820] group-hover:text-[#B85A2B] transition-colors">
              {t.nav.community}
            </h3>
            <p className="text-[11px] text-[#79513A] line-clamp-2 mt-0.5 font-medium">
              {t.home.communityCardDesc}
            </p>
          </div>
        </Link>

        {/* Reminders & Health Calendar */}
        <Link
          href="/calendar"
          className="p-4 rounded-3xl bg-[#FFFAED] border border-[#E9D4AE] hover:border-[#D76A2E] shadow-card transition hover:shadow-elevated space-y-2 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-[#81ae46]/20 text-[#3B5E1A] border border-[#81ae46]/30 flex items-center justify-center group-hover:scale-105 transition shadow-sm">
            <Calendar className="w-5 h-5 text-[#3B5E1A]" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-[#382820] group-hover:text-[#D76A2E] transition-colors">
              {t.nav.calendar}
            </h3>
            <p className="text-[11px] text-[#79513A] line-clamp-2 mt-0.5 font-medium">
              {t.home.calendarCardDesc}
            </p>
          </div>
        </Link>
      </div>

      {/* 6. Emergency 1962 Veterinary Helpline Callout */}
      <div className="bg-[#FDEDEC] border border-[#F5B7B1] rounded-2xl p-3.5 flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-[#C0392B] text-white flex items-center justify-center flex-shrink-0 animate-pulse">
            <PhoneCall className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-[#78281F]">
              {t.emergencyHotline}
            </h4>
            <p className="text-[11px] text-[#922B21] font-medium">
              {t.home.emergencySubtext}
            </p>
          </div>
        </div>
        <a
          href="tel:1962"
          className="bg-[#C0392B] hover:bg-[#A93226] text-white px-3.5 py-1.5 rounded-xl text-xs font-black shadow-sm transition active:scale-95"
        >
          {t.home.dial1962}
        </a>
      </div>

      {/* 7. Platform Safety & Educational Integrity Disclaimer */}
      <div className="bg-[#F5E1BA]/60 rounded-2xl p-3 border border-[#E9D4AE] text-center text-[11px] text-[#79513A] leading-relaxed font-medium">
        🛡️ <strong className="text-[#382820]">{t.home.careStandardPrefix}</strong> {t.disclaimer}
      </div>
    </div>
  );
}
