'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/context/AppContext';
import { 
  Sparkles, BookOpen, Calendar, Users, 
  Calculator, PhoneCall, ShieldCheck, HeartPulse, ChevronRight, Mic
} from 'lucide-react';

export default function HomePage() {
  const { language, t } = useApp();

  return (
    <div className="p-4 space-y-4 pb-24">
      {/* Hero Welcome Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-900 text-white rounded-3xl p-5 shadow-lg border border-emerald-600">
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center space-x-1.5 bg-emerald-600/60 backdrop-blur px-2.5 py-1 rounded-full text-xs font-semibold text-emerald-100 border border-emerald-400/30">
            <span>🌿</span>
            <span>{language === 'te' ? 'గో సంజీవని గ్రంథ ఆధారితం' : 'Go Sanjeevani Verified'}</span>
          </div>

          <h2 className="text-2xl font-black tracking-tight leading-tight">
            {language === 'te' 
              ? 'మీ ఆవుల ఆరోగ్య రక్షణ' 
              : language === 'hi' 
              ? 'आपके पशुधन का प्राकृतिक स्वास्थ्य' 
              : 'Holistic Cattle Care & Wisdom'}
          </h2>

          <p className="text-xs text-emerald-100 leading-relaxed max-w-md">
            {language === 'te'
              ? "'గో సంజీవని' గ్రంథంలోని ప్రామాణిక మూలికా చికిత్సలు, వ్యక్తిగత పశువుల రికార్డులు మరియు సురభి AI సలహాలు."
              : "Verified traditional ethnoveterinary wisdom from Go Sanjeevani, health records, and AI assistance."}
          </p>

          {/* Primary Surabhi Quick Launch Button */}
          <div className="pt-2">
            <Link
              href="/surabhi"
              className="inline-flex items-center space-x-2 bg-white text-emerald-900 px-4 py-2.5 rounded-2xl font-black text-sm shadow-md hover:bg-emerald-50 active:scale-95 transition"
            >
              <Mic className="w-4 h-4 text-emerald-600" />
              <span>{language === 'te' ? 'సురభితో మాట్లాడండి' : 'Talk with Surabhi AI'}</span>
              <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
            </Link>
          </div>
        </div>

        {/* Ambient background cow icon */}
        <div className="absolute right-[-10px] bottom-[-15px] opacity-15 text-8xl pointer-events-none select-none">
          🐄
        </div>
      </div>

      {/* Emergency Vet 1962 Card */}
      <div className="bg-gradient-to-r from-red-500 to-red-600 text-white rounded-2xl p-4 shadow-md flex items-center justify-between">
        <div className="space-y-0.5">
          <div className="flex items-center space-x-1.5 text-xs font-black uppercase tracking-wider text-red-100">
            <HeartPulse className="w-4 h-4 animate-pulse" />
            <span>24/7 Veterinary Emergency</span>
          </div>
          <h3 className="font-extrabold text-base">
            {language === 'te' ? 'పశు ఆరోగ్య సేవ: 1962' : 'Pashu Arogya Seva: 1962'}
          </h3>
          <p className="text-[11px] text-red-100">
            {language === 'te' ? 'తీవ్రమైన అత్యవసర పరిస్థితుల్లో వెంటనే కాల్ చేయండి' : 'Direct emergency assistance'}
          </p>
        </div>
        <a
          href="tel:1962"
          className="flex-shrink-0 bg-white text-red-600 hover:bg-red-50 px-3.5 py-2 rounded-xl text-xs font-black shadow transition flex items-center space-x-1"
        >
          <PhoneCall className="w-4 h-4" />
          <span>CALL</span>
        </a>
      </div>

      {/* Main Touch Module Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Module 1: Surabhi Assistant */}
        <Link
          href="/surabhi"
          className="p-4 rounded-2xl bg-white border border-emerald-200 hover:border-emerald-400 shadow-sm transition hover:shadow-md space-y-2 group"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center group-hover:scale-105 transition">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-gray-900 group-hover:text-emerald-700">
              {t.nav.surabhi}
            </h3>
            <p className="text-[11px] text-gray-500 line-clamp-2">
              {language === 'te' ? 'గ్రంథ ఆధారిత AI సహాయకుడు' : 'Voice-guided cattle health assistant'}
            </p>
          </div>
        </Link>

        {/* Module 2: My Cows */}
        <Link
          href="/cows"
          className="p-4 rounded-2xl bg-white border border-emerald-200 hover:border-emerald-400 shadow-sm transition hover:shadow-md space-y-2 group"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center text-xl group-hover:scale-105 transition">
            🐄
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-gray-900 group-hover:text-amber-700">
              {t.nav.cows}
            </h3>
            <p className="text-[11px] text-gray-500 line-clamp-2">
              {language === 'te' ? 'వ్యక్తిగత ఆరోగ్య రికార్డులు' : 'Digital animal records & history'}
            </p>
          </div>
        </Link>

        {/* Module 3: Book Library */}
        <Link
          href="/library"
          className="p-4 rounded-2xl bg-white border border-emerald-200 hover:border-emerald-400 shadow-sm transition hover:shadow-md space-y-2 group"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center group-hover:scale-105 transition">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-gray-900 group-hover:text-blue-700">
              {t.nav.library}
            </h3>
            <p className="text-[11px] text-gray-500 line-clamp-2">
              {language === 'te' ? 'ధృవీకరించబడిన మూలికా నిధి' : 'Verified Go Sanjeevani chapters'}
            </p>
          </div>
        </Link>

        {/* Module 4: Nutrition */}
        <Link
          href="/nutrition"
          className="p-4 rounded-2xl bg-white border border-emerald-200 hover:border-emerald-400 shadow-sm transition hover:shadow-md space-y-2 group"
        >
          <div className="w-10 h-10 rounded-xl bg-lime-100 text-lime-800 flex items-center justify-center group-hover:scale-105 transition">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-gray-900 group-hover:text-lime-700">
              {t.nav.nutrition}
            </h3>
            <p className="text-[11px] text-gray-500 line-clamp-2">
              {language === 'te' ? 'సహజ మేత & పాల పెంపుదల' : 'Ration balance & galactagogues'}
            </p>
          </div>
        </Link>

        {/* Module 5: Community */}
        <Link
          href="/community"
          className="p-4 rounded-2xl bg-white border border-emerald-200 hover:border-emerald-400 shadow-sm transition hover:shadow-md space-y-2 group"
        >
          <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center group-hover:scale-105 transition">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-gray-900 group-hover:text-purple-700">
              {t.nav.community}
            </h3>
            <p className="text-[11px] text-gray-500 line-clamp-2">
              {language === 'te' ? 'తోటి రైతుల అనుభవాలు' : 'Peer farmer observations'}
            </p>
          </div>
        </Link>

        {/* Module 6: Calendar */}
        <Link
          href="/calendar"
          className="p-4 rounded-2xl bg-white border border-emerald-200 hover:border-emerald-400 shadow-sm transition hover:shadow-md space-y-2 group"
        >
          <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-800 flex items-center justify-center group-hover:scale-105 transition">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-gray-900 group-hover:text-orange-700">
              {t.nav.calendar}
            </h3>
            <p className="text-[11px] text-gray-500 line-clamp-2">
              {language === 'te' ? 'టీకాలు & ఎద పరిశీలన' : 'Vaccination & health schedules'}
            </p>
          </div>
        </Link>
      </div>

      {/* Admin Review & Audit Quick Link */}
      <div className="bg-slate-100 rounded-2xl p-3.5 border border-slate-200 flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-slate-800 text-white flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-gray-800">
              {language === 'te' ? 'పశువైద్య సమీక్ష & ధృవీకరణ' : 'Veterinary Review & Audit'}
            </h4>
            <p className="text-[10px] text-gray-500">
              {language === 'te' ? 'పుస్తక విశ్లేషణ & క్లినికల్ తనిఖీ' : 'Verify Go Sanjeevani knowledge'}
            </p>
          </div>
        </div>
        <Link
          href="/admin"
          className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center"
        >
          <span>Open</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
