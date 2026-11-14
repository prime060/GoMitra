'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/context/AppContext';
import { 
  Sparkles, BookOpen, Calendar, Users, 
  Calculator, PhoneCall, ShieldCheck, HeartPulse, ChevronRight, Mic, Search, Plus, ArrowRight
} from 'lucide-react';
import { SAMPLE_NUTRITION_INGREDIENTS } from '@/lib/data/sample-nutrition';
import { SAMPLE_COMMUNITY_CASES } from '@/lib/data/sample-cases';

export default function HomePage() {
  const { language, t, searchQuery, setSearchQuery } = useApp();

  return (
    <div className="p-4 space-y-4 pb-28">
      {/* 1. Welcome Header & Platform Identity */}
      <div className="bg-ivory-100 rounded-3xl p-5 border border-earth-200 shadow-card relative overflow-hidden">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center space-x-2 bg-nature-50 px-3 py-1 rounded-full text-xs font-bold text-nature-800 border border-nature-200">
            <span className="w-2 h-2 rounded-full bg-nature-600 animate-pulse" />
            <span>{language === 'te' ? 'గో సంజీవని గ్రంథ ఆధారిత సంరక్షణ' : 'Go Sanjeevani Knowledge System'}</span>
          </div>

          <h2 className="text-2xl font-black text-charcoal-900 tracking-tight leading-snug">
            {language === 'te' 
              ? 'స్వాగతం, రైతు మిత్రమా!' 
              : language === 'hi' 
              ? 'स्वागत है, किसान मित्र!' 
              : 'Welcome, Livestock Caretaker!'}
          </h2>

          <p className="text-xs text-charcoal-600 leading-relaxed max-w-lg">
            {language === 'te'
              ? "'గో సంజీవని' గ్రంథం ఆధారంగా ధృవీకరించబడిన మూలికా సంరక్షణ, వ్యక్తిగత పశువుల రికార్డులు మరియు సురభి AI సలహాలు."
              : "Verified traditional ethnoveterinary wisdom from Go Sanjeevani, digital cattle records, and Surabhi health assistance."}
          </p>
        </div>

        {/* Nature background graphic illustration */}
        <div className="absolute -right-6 -bottom-8 opacity-10 pointer-events-none select-none text-9xl">
          🌾
        </div>
      </div>

      {/* 2. Prominent Cow Health Assistant ("Surabhi") Launchpad */}
      <div className="bg-gradient-to-br from-nature-700 via-nature-800 to-nature-900 text-white rounded-3xl p-5 shadow-elevated border border-nature-600 relative overflow-hidden">
        <div className="flex items-start justify-between relative z-10 mb-3">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-1.5 bg-nature-500/30 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-nature-200 border border-nature-400/40">
              <Sparkles className="w-3.5 h-3.5 text-nature-300" />
              <span>Grounded AI Assistant</span>
            </div>
            <h3 className="text-xl font-extrabold tracking-tight">
              {language === 'te' ? 'ఆవుల ఆరోగ్య సహాయకుడు' : 'Cattle Health Assistant'}
            </h3>
            <p className="text-xs text-nature-100/90 leading-relaxed max-w-md">
              {language === 'te'
                ? "లక్షణాలను మాట్లాడండి లేదా రాయండి. 'గో సంజీవని' గ్రంథం నుండి మాత్రమే సమాధానం లభిస్తుంది."
                : "Ask health questions using voice or text. Grounded strictly in Go Sanjeevani with emergency safety checks."}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-nature-600/40 border border-nature-400/30 flex items-center justify-center text-2xl flex-shrink-0 shadow-inner">
            🐄
          </div>
        </div>

        {/* Prominent Button Labelled "Surabhi" */}
        <div className="relative z-10 pt-2 flex flex-wrap gap-2.5">
          <Link
            href="/surabhi"
            className="flex-1 inline-flex items-center justify-center space-x-2.5 bg-ivory-50 hover:bg-white text-nature-850 px-5 py-3 rounded-2xl font-black text-sm shadow-tactile transition active:scale-98"
          >
            <Mic className="w-4 h-4 text-nature-700" />
            <span className="text-base tracking-wide">Surabhi</span>
            <Sparkles className="w-4 h-4 text-terracotta-500 fill-terracotta-500" />
          </Link>

          <Link
            href="/surabhi?mode=guided"
            className="inline-flex items-center space-x-1.5 bg-nature-600/80 hover:bg-nature-600 text-nature-50 px-3.5 py-3 rounded-2xl text-xs font-bold border border-nature-400/40 transition"
          >
            <span>{t.actions.guidedQuestions}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 3. Search Quick Bar */}
      <div className="bg-white rounded-2xl p-3 border border-earth-200 shadow-sm flex items-center space-x-2.5">
        <Search className="w-4 h-4 text-charcoal-400 ml-1 flex-shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.actions.searchPlaceholder}
          className="flex-1 text-xs text-charcoal-800 placeholder-charcoal-400 outline-none bg-transparent"
        />
        {searchQuery ? (
          <Link
            href="/library"
            className="px-3 py-1.5 bg-nature-700 text-white rounded-xl text-xs font-bold hover:bg-nature-800 transition"
          >
            Search
          </Link>
        ) : (
          <span className="text-[10px] text-charcoal-400 px-2 py-0.5 rounded bg-earth-100 font-medium">
            Tri-Lingual
          </span>
        )}
      </div>

      {/* 4. My Cows Summary Card */}
      <div className="bg-white rounded-3xl p-4 border border-earth-200 shadow-card space-y-3">
        <div className="flex items-center justify-between border-b border-earth-100 pb-2.5">
          <div className="flex items-center space-x-2">
            <span className="text-xl">🐄</span>
            <div>
              <h3 className="font-extrabold text-sm text-charcoal-900 leading-tight">
                {t.cows.title}
              </h3>
              <p className="text-[11px] text-charcoal-500 font-medium">
                {language === 'te' ? 'వ్యక్తిగత ఆరోగ్య పత్రాలు & టీకాలు' : 'Individual health files & vaccination status'}
              </p>
            </div>
          </div>
          <Link
            href="/cows"
            className="text-xs font-bold text-nature-700 hover:text-nature-900 flex items-center space-x-0.5"
          >
            <span>{t.actions.viewDetails}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Quick Cow Mini-List */}
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href="/cows"
            className="p-3 rounded-2xl bg-ivory-100/70 border border-earth-200 hover:border-nature-400 transition flex items-center space-x-2.5"
          >
            <div className="w-10 h-10 rounded-xl bg-nature-100 flex items-center justify-center text-lg flex-shrink-0">
              🐄
            </div>
            <div className="overflow-hidden">
              <h4 className="font-bold text-xs text-charcoal-900 truncate">Gauri (గౌరి)</h4>
              <p className="text-[10px] text-charcoal-500 truncate">Ongole • Early Lactation</p>
              <span className="text-[9px] text-nature-800 bg-nature-100/80 px-1.5 py-0.2 rounded font-semibold inline-block mt-0.5">
                Up to date
              </span>
            </div>
          </Link>

          <Link
            href="/cows"
            className="p-3 rounded-2xl bg-ivory-100/70 border border-earth-200 hover:border-nature-400 transition flex items-center space-x-2.5"
          >
            <div className="w-10 h-10 rounded-xl bg-earth-200 flex items-center justify-center text-lg flex-shrink-0">
              🐄
            </div>
            <div className="overflow-hidden">
              <h4 className="font-bold text-xs text-charcoal-900 truncate">Kamadhenu (కామధేను)</h4>
              <p className="text-[10px] text-charcoal-500 truncate">Gir • Mid Lactation</p>
              <span className="text-[9px] text-amber-800 bg-amber-100 px-1.5 py-0.2 rounded font-semibold inline-block mt-0.5">
                Deworming Due
              </span>
            </div>
          </Link>
        </div>
      </div>

      {/* 5. Core Feature Modules Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Book Knowledge (Go Sanjeevani) */}
        <Link
          href="/library"
          className="p-4 rounded-3xl bg-white border border-earth-200 hover:border-nature-400 shadow-card transition hover:shadow-elevated space-y-2 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-earth-100 text-earth-800 flex items-center justify-center group-hover:scale-105 transition">
            <BookOpen className="w-5 h-5 text-nature-700" />
          </div>
          <div>
            <div className="flex items-center space-x-1">
              <h3 className="font-extrabold text-sm text-charcoal-900 group-hover:text-nature-700">
                {t.nav.library}
              </h3>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-nature-100 text-nature-800">
                Verified
              </span>
            </div>
            <p className="text-[11px] text-charcoal-500 line-clamp-2 mt-0.5">
              {language === 'te' ? 'గ్రంథ పేజీలు & మూలికా నిధి' : 'Verified Go Sanjeevani chapters'}
            </p>
          </div>
        </Link>

        {/* Natural Nutrition */}
        <Link
          href="/nutrition"
          className="p-4 rounded-3xl bg-white border border-earth-200 hover:border-nature-400 shadow-card transition hover:shadow-elevated space-y-2 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-ivory-200 text-terracotta-700 flex items-center justify-center group-hover:scale-105 transition">
            <span className="text-xl">🌾</span>
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-charcoal-900 group-hover:text-terracotta-600">
              {t.nav.nutrition}
            </h3>
            <p className="text-[11px] text-charcoal-500 line-clamp-2 mt-0.5">
              {language === 'te' ? 'మేత చార్ట్ & పాల పెంపుదల' : 'Fodder cards & nutrient profiles'}
            </p>
          </div>
        </Link>

        {/* Community Cases */}
        <Link
          href="/community"
          className="p-4 rounded-3xl bg-white border border-earth-200 hover:border-nature-400 shadow-card transition hover:shadow-elevated space-y-2 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-earth-100 text-earth-800 flex items-center justify-center group-hover:scale-105 transition">
            <Users className="w-5 h-5 text-charcoal-700" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-charcoal-900 group-hover:text-nature-700">
              {t.nav.community}
            </h3>
            <p className="text-[11px] text-charcoal-500 line-clamp-2 mt-0.5">
              {language === 'te' ? 'రైతుల కేస్ స్టడీలు & కోలుకున్న వివరాలు' : 'Case studies & recovery timelines'}
            </p>
          </div>
        </Link>

        {/* Reminders & Health Calendar */}
        <Link
          href="/calendar"
          className="p-4 rounded-3xl bg-white border border-earth-200 hover:border-nature-400 shadow-card transition hover:shadow-elevated space-y-2 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center group-hover:scale-105 transition">
            <Calendar className="w-5 h-5 text-amber-700" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-charcoal-900 group-hover:text-amber-700">
              {t.nav.calendar}
            </h3>
            <p className="text-[11px] text-charcoal-500 line-clamp-2 mt-0.5">
              {language === 'te' ? 'టీకాలు, నట్టల నివారణ & ఎద తేదీలు' : 'Schedules & vaccination alerts'}
            </p>
          </div>
        </Link>
      </div>

      {/* 6. Emergency 1962 Veterinary Helpline Callout */}
      <div className="bg-red-50 border border-red-200 rounded-2xl p-3.5 flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-red-600 text-white flex items-center justify-center flex-shrink-0 animate-pulse">
            <PhoneCall className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-red-950">
              {t.emergencyHotline}
            </h4>
            <p className="text-[11px] text-red-800">
              {language === 'te' ? 'తీవ్రమైన అత్యవసర సంక్షోభంలో వెంటనే సంప్రదించండి' : 'Free 24/7 National Veterinary Ambulance'}
            </p>
          </div>
        </div>
        <a
          href="tel:1962"
          className="bg-red-600 hover:bg-red-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-black shadow-sm transition active:scale-95"
        >
          DIAL 1962
        </a>
      </div>

      {/* 7. Platform Safety & Educational Integrity Disclaimer */}
      <div className="bg-ivory-200/60 rounded-2xl p-3 border border-earth-200 text-center text-[11px] text-charcoal-600 leading-relaxed">
        🛡️ <strong className="text-charcoal-800">GoMitra Care Standard:</strong> {t.disclaimer}
      </div>
    </div>
  );
}
