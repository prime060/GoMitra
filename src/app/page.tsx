'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context/AppContext';
import { offlineDB } from '@/lib/offline/db';
import { Cow } from '@/lib/types';
import {
  Sparkles,
  BookOpen,
  Calendar,
  Users,
  PhoneCall,
  HeartPulse,
  ChevronRight,
  Mic,
  Search,
  ArrowRight,
  Wheat,
  User,
} from 'lucide-react';

export default function HomePage() {
  const { language, t, searchQuery, setSearchQuery } = useApp();
  const router = useRouter();
  const [herdCows, setHerdCows] = useState<Cow[]>([]);

  useEffect(() => {
    const seedPhotos: Record<string, string> = {
      'cow-1': '/images/cows/gauri.jpg',
      'cow-2': '/images/cows/kamadhenu.jpg',
    };
    offlineDB.cows
      .toArray()
      .then(async list => {
        if (list.length > 0) {
          const upgraded = list.map(c => {
            const p = seedPhotos[c.id];
            if (
              p &&
              (!c.photo_url ||
                c.photo_url === '/images/logo.png' ||
                c.photo_url.startsWith('https://images.unsplash.com/'))
            ) {
              return { ...c, photo_url: p };
            }
            return c;
          });
          const changed = upgraded.filter((c, i) => c.photo_url !== list[i].photo_url);
          if (changed.length > 0) await offlineDB.cows.bulkPut(changed);
          setHerdCows(upgraded);
        }
      })
      .catch(() => {});
  }, []);

  const cow1Name = language === 'te' ? 'గౌరి' : language === 'hi' ? 'गौरी' : 'Gauri';
  const cow2Name = language === 'te' ? 'కామధేను' : language === 'hi' ? 'कामधेनु' : 'Kamadhenu';

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/library');
  };

  return (
    <div className="p-3 sm:p-5 lg:p-6 space-y-5 pb-24 md:pb-8 w-full">
      {/* 1. Desktop 2-Column Hero & Surabhi Launchpad */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Welcome Header & Platform Identity */}
        <div className="lg:col-span-6 bg-[#FFFAED] rounded-3xl p-5 sm:p-6 border border-[#E9D4AE] shadow-card relative overflow-hidden flex flex-col justify-between">
          <div className="space-y-2.5 relative z-10">
            <div className="inline-flex items-center space-x-2 bg-[#81ae46]/20 px-3 py-1 rounded-full text-xs font-bold text-[#3B5E1A] border border-[#81ae46]/30">
              <span className="w-2 h-2 rounded-full bg-[#81ae46] animate-pulse" />
              <span>{t.home.knowledgeBadge}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-[#382820] tracking-tight leading-snug">
              {t.home.greeting}
            </h2>

            <p className="text-xs sm:text-sm text-[#79513A] leading-relaxed max-w-xl font-medium">
              {t.home.heroDescription}
            </p>
          </div>

          <div className="pt-4 relative z-10">
            <form
              onSubmit={handleSearchSubmit}
              className="bg-[#FFFDF7] rounded-2xl p-2 border border-[#E9D4AE] shadow-sm flex items-center space-x-2"
            >
              <Link
                href="/cows"
                className="p-1.5 rounded-xl bg-[#81ae46]/20 text-[#3B5E1A] hover:bg-[#81ae46] hover:text-white transition flex items-center justify-center flex-shrink-0"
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
                className="flex-1 min-w-0 text-xs text-[#382820] placeholder-[#9E8268] outline-none bg-transparent font-medium"
              />
              {searchQuery ? (
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-[#B85A2B] text-white rounded-xl text-xs font-bold hover:bg-[#9E4920] transition flex-shrink-0"
                >
                  {t.home.searchButton}
                </button>
              ) : (
                <span className="hidden sm:inline-block text-[10px] text-[#3B5E1A] px-2 py-0.5 rounded-full bg-[#81ae46]/20 font-bold border border-[#81ae46]/30 flex-shrink-0">
                  {t.home.triLingualBadge}
                </span>
              )}
            </form>
          </div>

          <div className="absolute -right-4 -bottom-6 w-32 h-32 opacity-15 pointer-events-none select-none">
            <img src="/images/logo.png" alt="" className="w-full h-full object-contain" />
          </div>
        </div>

        {/* 2. Prominent Surabhi AI Launchpad */}
        <div className="lg:col-span-6 bg-[#614337] text-white rounded-3xl p-5 sm:p-6 shadow-elevated border border-[#4E352B] relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3 relative z-10 mb-3">
            <div className="space-y-1.5">
              <div className="inline-flex items-center space-x-1.5 bg-[#81ae46]/30 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-[#EAF3DF] border border-[#81ae46]/40">
                <Sparkles className="w-3.5 h-3.5 text-[#81ae46]" />
                <span>{t.home.groundedAiBadge}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                {t.home.assistantTitle}
              </h3>
              <p className="text-xs sm:text-sm text-[#F5E1BA]/90 leading-relaxed max-w-lg font-medium">
                {t.home.assistantDesc}
              </p>
            </div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center flex-shrink-0">
              <img src="/images/logo.png" alt={t.surabhi.brandName} className="w-full h-full object-contain" />
            </div>
          </div>

          <div className="relative z-10 pt-2 flex flex-wrap gap-2.5">
            <Link
              href="/surabhi"
              className="flex-1 min-w-[160px] inline-flex items-center justify-center space-x-2 bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] px-5 py-3 rounded-2xl font-black text-sm shadow-tactile transition active:scale-98"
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
      </div>

      {/* 3. My Cows Live Herd Card */}
      <div className="bg-[#FFFAED] rounded-3xl p-4 sm:p-5 border border-[#E9D4AE] shadow-card space-y-3">
        <div className="flex items-center justify-between border-b border-[#E9D4AE] pb-2.5 gap-2">
          <div className="flex items-center space-x-2 min-w-0">
            <HeartPulse className="w-5 h-5 text-[#B85A2B] flex-shrink-0" />
            <div className="min-w-0">
              <h3 className="font-extrabold text-sm sm:text-base text-[#382820] leading-tight truncate">
                {t.cows.title}
              </h3>
              <p className="text-[11px] text-[#79513A] font-medium truncate">
                {t.home.herdSummarySubtitle}
              </p>
            </div>
          </div>
          <Link
            href="/cows"
            className="text-xs font-bold text-[#B85A2B] hover:text-[#D76A2E] flex items-center space-x-0.5 flex-shrink-0"
          >
            <span>{t.actions.viewDetails}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {herdCows.length > 0 ? (
            herdCows.slice(0, 3).map(cow => {
              const displayName =
                language === 'te'
                  ? cow.name_te || cow.name
                  : language === 'hi'
                  ? cow.name_hi || cow.name
                  : cow.name_en || cow.name;
              const breedLabel = t.cows.breeds[cow.breed as keyof typeof t.cows.breeds] || cow.breed;
              const lactLabel = t.cows.lactationLabels[cow.lactation_stage] || cow.lactation_stage;

              return (
                <Link
                  key={cow.id}
                  href="/cows"
                  className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] hover:border-[#D76A2E] transition flex items-center space-x-3 shadow-sm"
                >
                  <div
                    className={`w-11 h-11 rounded-xl bg-[#81ae46]/20 border border-[#81ae46]/30 flex items-center justify-center flex-shrink-0 overflow-hidden ${
                      cow.photo_url && cow.photo_url !== '/images/logo.png' ? '' : 'p-1'
                    }`}
                  >
                    {cow.photo_url ? (
                      <img
                        src={cow.photo_url}
                        alt={displayName}
                        className={`w-full h-full ${
                          cow.photo_url !== '/images/logo.png' ? 'object-cover object-center' : 'object-contain'
                        }`}
                      />
                    ) : (
                      <HeartPulse className="w-5 h-5 text-[#3B5E1A]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-xs sm:text-sm text-[#382820] truncate">{displayName}</h4>
                    <p className="text-[11px] text-[#79513A] truncate font-medium">
                      {breedLabel} • {lactLabel}
                    </p>
                    <span className="text-[10px] text-[#2E7D32] bg-[#E2F0E6] border border-[#2E7D32]/20 px-1.5 py-0.5 rounded font-bold inline-block mt-1">
                      {cow.tag_number || t.home.cowStatusUpToDate}
                    </span>
                  </div>
                </Link>
              );
            })
          ) : (
            <>
              <Link
                href="/cows"
                className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] hover:border-[#D76A2E] transition flex items-center space-x-2.5 shadow-sm"
              >
                <div className="w-11 h-11 rounded-xl bg-[#81ae46]/20 border border-[#81ae46]/30 flex items-center justify-center flex-shrink-0 overflow-hidden">
                  <img src="/images/cows/gauri.jpg" alt={cow1Name} className="w-full h-full object-cover object-center" />
                </div>
                <div className="overflow-hidden">
                  <h4 className="font-bold text-xs text-[#382820] truncate">{cow1Name}</h4>
                  <p className="text-[10px] text-[#79513A] truncate font-medium">
                    {t.cows.breeds.ongole} • {t.cows.lactationLabels.early}
                  </p>
                  <span className="text-[9px] text-[#2E7D32] bg-[#E2F0E6] border border-[#2E7D32]/20 px-1.5 py-0.5 rounded font-bold inline-block mt-0.5">
                    {t.home.cowStatusUpToDate}
                  </span>
                </div>
              </Link>

              <Link
                href="/cows"
                className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] hover:border-[#D76A2E] transition flex items-center space-x-2.5 shadow-sm"
              >
                <div className="w-11 h-11 rounded-xl bg-[#F5E1BA] border border-[#E9D4AE] flex items-center justify-center flex-shrink-0 overflow-hidden">
                  <img src="/images/cows/kamadhenu.jpg" alt={cow2Name} className="w-full h-full object-cover object-center" />
                </div>
                <div className="overflow-hidden">
                  <h4 className="font-bold text-xs text-[#382820] truncate">{cow2Name}</h4>
                  <p className="text-[10px] text-[#79513A] truncate font-medium">
                    {t.cows.breeds.gir} • {t.cows.lactationLabels.mid}
                  </p>
                  <span className="text-[9px] text-[#D76A2E] bg-[#D76A2E]/15 border border-[#D76A2E]/30 px-1.5 py-0.5 rounded font-bold inline-block mt-0.5">
                    {t.home.cowStatusDewormingDue}
                  </span>
                </div>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* 4. Core Feature Modules Grid (2 cols mobile/tablet, 4 cols desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Link
          href="/library"
          className="p-4 sm:p-5 rounded-3xl bg-[#FFFAED] border border-[#E9D4AE] hover:border-[#D76A2E] shadow-card transition hover:shadow-elevated space-y-2.5 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-[#81ae46]/20 text-[#3B5E1A] border border-[#81ae46]/30 flex items-center justify-center group-hover:scale-105 transition shadow-sm">
            <BookOpen className="w-5 h-5 text-[#3B5E1A]" />
          </div>
          <div>
            <div className="flex items-center flex-wrap gap-1">
              <h3 className="font-extrabold text-sm text-[#382820] group-hover:text-[#B85A2B] transition-colors">
                {t.nav.library}
              </h3>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#81ae46]/20 text-[#3B5E1A] border border-[#81ae46]/30">
                {t.home.verifiedShort}
              </span>
            </div>
            <p className="text-[11px] text-[#79513A] line-clamp-2 mt-1 font-medium">
              {t.home.libraryCardDesc}
            </p>
          </div>
        </Link>

        <Link
          href="/nutrition"
          className="p-4 sm:p-5 rounded-3xl bg-[#FFFAED] border border-[#E9D4AE] hover:border-[#D76A2E] shadow-card transition hover:shadow-elevated space-y-2.5 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-[#F5E1BA] text-[#D76A2E] border border-[#E9D4AE] flex items-center justify-center group-hover:scale-105 transition shadow-sm">
            <Wheat className="w-5 h-5 text-[#D76A2E]" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-[#382820] group-hover:text-[#D76A2E] transition-colors">
              {t.nav.nutrition}
            </h3>
            <p className="text-[11px] text-[#79513A] line-clamp-2 mt-1 font-medium">
              {t.home.nutritionCardDesc}
            </p>
          </div>
        </Link>

        <Link
          href="/community"
          className="p-4 sm:p-5 rounded-3xl bg-[#FFFAED] border border-[#E9D4AE] hover:border-[#D76A2E] shadow-card transition hover:shadow-elevated space-y-2.5 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-[#F9ECE4] text-[#79513A] border border-[#E8B49B] flex items-center justify-center group-hover:scale-105 transition shadow-sm">
            <Users className="w-5 h-5 text-[#79513A]" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-[#382820] group-hover:text-[#B85A2B] transition-colors">
              {t.nav.community}
            </h3>
            <p className="text-[11px] text-[#79513A] line-clamp-2 mt-1 font-medium">
              {t.home.communityCardDesc}
            </p>
          </div>
        </Link>

        <Link
          href="/calendar"
          className="p-4 sm:p-5 rounded-3xl bg-[#FFFAED] border border-[#E9D4AE] hover:border-[#D76A2E] shadow-card transition hover:shadow-elevated space-y-2.5 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-[#81ae46]/20 text-[#3B5E1A] border border-[#81ae46]/30 flex items-center justify-center group-hover:scale-105 transition shadow-sm">
            <Calendar className="w-5 h-5 text-[#3B5E1A]" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-[#382820] group-hover:text-[#D76A2E] transition-colors">
              {t.nav.calendar}
            </h3>
            <p className="text-[11px] text-[#79513A] line-clamp-2 mt-1 font-medium">
              {t.home.calendarCardDesc}
            </p>
          </div>
        </Link>
      </div>

      {/* 5. Emergency 1962 & Safety Footer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="bg-[#FDEDEC] border border-[#F5B7B1] rounded-2xl p-3.5 sm:p-4 flex items-center justify-between gap-2 shadow-sm">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#C0392B] text-white flex items-center justify-center flex-shrink-0 animate-pulse">
              <PhoneCall className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="font-bold text-xs text-[#78281F] truncate">{t.emergencyHotline}</h4>
              <p className="text-[11px] text-[#922B21] font-medium truncate">{t.home.emergencySubtext}</p>
            </div>
          </div>
          <a
            href="tel:1962"
            className="bg-[#C0392B] hover:bg-[#A93226] text-white px-3.5 py-2 rounded-xl text-xs font-black shadow-sm transition active:scale-95 flex-shrink-0"
          >
            {t.home.dial1962}
          </a>
        </div>

        <div className="bg-[#F5E1BA]/60 rounded-2xl p-3.5 sm:p-4 border border-[#E9D4AE] flex items-center justify-center text-center text-[11px] sm:text-xs text-[#79513A] leading-relaxed font-medium">
          <span>
            🛡️ <strong className="text-[#382820]">{t.home.careStandardPrefix}</strong> {t.disclaimer}
          </span>
        </div>
      </div>
    </div>
  );
}
