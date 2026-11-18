'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/context/AppContext';
import { 
  Sparkles, BookOpen, Calendar, 
  Stethoscope, Lightbulb, Bell, Heart,
  ChevronRight, ArrowRight, CheckCircle2, Leaf
} from 'lucide-react';

export default function HomePage() {
  const { language, t } = useApp();

  return (
    <div className="p-3 sm:p-5 space-y-4 max-w-4xl mx-auto pb-28">
      {/* 1. Hero Pastoral Banner & Quick Health Check */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* Left 2 Cols: Authentic Indian Desi Cow & Calf Pastoral Banner */}
        <div className="md:col-span-2 relative overflow-hidden rounded-3xl border border-[#E7D6B5] bg-gradient-to-r from-[#F7EED9] via-[#FAF3E3] to-[#F1E4C3] p-5 shadow-card flex flex-col justify-between min-h-[200px]">
          <div className="relative z-10 space-y-1.5 max-w-sm">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#8B6E33] bg-[#EEDCB9]/80 px-2.5 py-0.5 rounded-full border border-[#DFC89E]">
              {language === 'te' ? 'భారతీయ దేశీ గో సంరక్షణ' : 'Indigenous Desi Cow Healthcare'}
            </span>
            <h2 className="font-serif italic font-bold text-2xl sm:text-3xl text-[#194A2A] tracking-tight leading-tight">
              {language === 'te' 
                ? 'ఆరోగ్యకరమైన గోవు... ఆనందకరమైన రైతు...' 
                : language === 'hi'
                ? 'स्वस्थ गो... खुशहाल किसान...'
                : 'Healthy Gow... Happy Farmer...'}
            </h2>
            <p className="text-xs text-[#5D6B60] leading-relaxed">
              {language === 'te'
                ? "'గో సంజీవని' ప్రామాణిక గ్రంథం ఆధారంగా భారతీయ దేశీ ఆవుల సంరక్షణ మరియు సురభి AI సలహాలు."
                : "Traditional Indian ethnoveterinary wisdom from Go Sanjeevani paired with Surabhi AI guidance."}
            </p>
          </div>

          {/* Quick Consultation Link */}
          <div className="relative z-10 pt-3">
            <Link
              href="/surabhi"
              className="inline-flex items-center space-x-2 bg-[#194A2A] hover:bg-[#215E35] text-white px-5 py-2.5 rounded-full text-xs font-bold shadow-md transition active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#EEC96F]" />
              <span>{language === 'te' ? 'సురభితో మాట్లాడండి' : 'Consult Surabhi AI'}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#EEC96F]" />
            </Link>
          </div>

          {/* Authentic Indian Desi Cow Art from Guide Image */}
          <div className="absolute right-0 bottom-0 top-0 w-44 sm:w-56 pointer-events-none select-none opacity-90 overflow-hidden flex items-end justify-end">
            <img
              src="/images/guide/hero_desi_cows.png"
              alt="Indian Desi Cow and Calf"
              className="h-full object-cover object-left"
            />
          </div>
        </div>

        {/* Right 1 Col: Quick Health Check Card from Guide */}
        <div className="rounded-3xl border border-[#E7D6B5] bg-[#FAF3E1] p-5 shadow-card flex flex-col justify-between space-y-3">
          <div className="space-y-1">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-[#194A2A]">
              <Leaf className="w-4 h-4 text-[#26603A]" />
              <span>{language === 'te' ? 'త్వరిత ఆరోగ్య తనిఖీ' : 'Quick Health Check'}</span>
            </div>
            <p className="font-serif italic text-sm text-[#3E4A40] font-medium leading-snug">
              {language === 'te' ? 'నేడు మీ గోవు ఆరోగ్యం ఎలా ఉంది?' : 'How is your Gow today?'}
            </p>
          </div>

          {/* Green Pill Button with Stethoscope Icon as per Guide */}
          <Link
            href="/surabhi"
            className="w-full flex items-center justify-center space-x-2 bg-[#194A2A] hover:bg-[#215E35] text-white py-3 px-4 rounded-full font-bold text-xs shadow-md transition active:scale-95 group"
          >
            <Stethoscope className="w-4 h-4 text-[#EEC96F] group-hover:scale-110 transition" />
            <span>{language === 'te' ? 'ఆరోగ్యం తనిఖీ చేయండి' : 'Check Health'}</span>
          </Link>
        </div>
      </div>

      {/* 2. Middle Section: Govar, Cow Health Tips & Reminders (No 5 treatment icons here, moved to Go Sanjeevani tab) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* Govar (Prasadam of Gomata) Card with Authentic Cropped Art from Guide */}
        <div className="rounded-3xl border border-[#E7D6B5] bg-[#FAF3E1] p-4 shadow-card flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-base text-[#194A2A] leading-tight">
                  Govar
                </h3>
                <p className="text-[10px] text-[#8B6E33] font-medium">
                  (Prasadam of Gomata)
                </p>
              </div>

              {/* Exact Govar Cakes Art from Guide Image */}
              <div className="w-16 h-12 rounded-xl overflow-hidden border border-[#DFC89E] bg-[#F3E5C7] flex-shrink-0">
                <img
                  src="/images/guide/govar_cakes.png"
                  alt="Govar Cakes"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <p className="text-xs text-[#5D6B60] leading-relaxed">
              {language === 'te' 
                ? 'సేంద్రియ వ్యవసాయం, నేల సారం మరియు సహజ సంరక్షణలో ఎంతో పవిత్రమైనది మరియు ఉపయోగకరం.' 
                : 'Useful in natural farming, soil fertility, health and eco-friendly care.'}
            </p>
          </div>

          <Link
            href="/nutrition"
            className="inline-flex items-center justify-between bg-[#194A2A] hover:bg-[#215E35] text-white px-4 py-2 rounded-full text-xs font-bold shadow-sm transition active:scale-95"
          >
            <span>{language === 'te' ? 'మరింత తెలుసుకోండి' : 'Learn More'}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#EEC96F]" />
          </Link>
        </div>

        {/* Cow Health Tips Card with Authentic Water Pot Art from Guide */}
        <div className="rounded-3xl border border-[#E7D6B5] bg-[#FAF3E1] p-4 shadow-card flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-[#194A2A]">
              <Lightbulb className="w-4 h-4 text-[#D4A346]" />
              <span>{language === 'te' ? 'గో సంరక్షణ సూత్రం' : 'Cow Health Tips'}</span>
            </div>
            <p className="text-xs text-[#3E4A40] leading-relaxed font-medium">
              {language === 'te'
                ? 'మీ దేశీ గోవుకు ఎల్లప్పుడూ స్వచ్ఛమైన చల్లని తాగునీరు మరియు తాజా పచ్చిమేత అందించండి.'
                : 'Ensure clean drinking water and fresh fodder for your Gow.'}
            </p>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-[#E7D6B5]">
            <Link
              href="/nutrition"
              className="text-xs font-bold text-[#194A2A] hover:text-[#215E35] flex items-center space-x-1"
            >
              <span>{language === 'te' ? 'చదవండి' : 'Read More'}</span>
              <ArrowRight className="w-3 h-3 text-[#D4A346]" />
            </Link>

            {/* Exact Water Pot Art from Guide */}
            <div className="w-14 h-12 rounded-xl overflow-hidden border border-[#DFC89E] bg-[#F3E5C7]">
              <img
                src="/images/guide/water_pot.png"
                alt="Clean Water Pot"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Reminders Card with Exact 3 Warning Dots from Guide */}
        <div className="rounded-3xl border border-[#E7D6B5] bg-[#FAF3E1] p-4 shadow-card flex flex-col justify-between space-y-2.5">
          <div className="space-y-2">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-[#194A2A]">
              <Bell className="w-4 h-4 text-[#8B6E33]" />
              <span>{t.calendar.title}</span>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-[#E67E22] flex-shrink-0" />
                <span className="text-[#3E4A40] font-medium truncate">
                  Vaccination Due – <strong className="text-[#C0392B]">5 Days</strong>
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-[#E67E22] flex-shrink-0" />
                <span className="text-[#3E4A40] font-medium truncate">
                  Deworming – <strong>15 Days</strong>
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-[#C0392B] flex-shrink-0" />
                <span className="text-[#C0392B] font-bold truncate">
                  Check for Fever
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-1 border-t border-[#E7D6B5]">
            <Link
              href="/calendar"
              className="text-xs font-bold text-[#194A2A] hover:text-[#215E35] flex items-center space-x-1"
            >
              <span>{language === 'te' ? 'అన్నీ చూడండి' : 'View All'}</span>
              <ArrowRight className="w-3 h-3 text-[#D4A346]" />
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Useful Knowledge Strip with Authentic Cropped Circular Icons from Guide */}
      <div className="rounded-3xl border border-[#E7D6B5] bg-[#FAF3E1] p-4 shadow-card space-y-3">
        <div className="flex items-center justify-between border-b border-[#E7D6B5] pb-2">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-4 h-4 text-[#194A2A]" />
            <div>
              <h3 className="font-serif font-bold text-sm text-[#194A2A] leading-tight">
                {language === 'te' ? 'ఉపయోగకరమైన విజ్ఞానం' : 'Useful Knowledge'}
              </h3>
              <p className="text-[10px] text-[#8B6E33] font-medium">
                Learn. Apply. Grow.
              </p>
            </div>
          </div>
          <Link
            href="/library"
            className="text-xs font-bold text-[#194A2A] hover:text-[#215E35] flex items-center space-x-0.5"
          >
            <span>{language === 'te' ? 'గ్రంథ నిధి' : 'Go Sanjeevani'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 5 Exact Cropped Circular Knowledge Badges from Guide Image */}
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 pt-1 text-center">
          <Link href="/library" className="flex flex-col items-center space-y-1.5 group">
            <div className="w-12 h-12 rounded-full overflow-hidden border border-[#DFC89E] group-hover:border-[#D4A346] group-hover:scale-105 transition shadow-sm bg-[#F3E5C7] flex items-center justify-center p-0.5">
              <img src="/images/guide/know_panchagavya.png" alt="Panchagavya" className="w-full h-full object-contain" />
            </div>
            <span className="text-[11px] font-medium text-[#194A2A] truncate w-full">Panchagavya</span>
          </Link>

          <Link href="/library" className="flex flex-col items-center space-y-1.5 group">
            <div className="w-12 h-12 rounded-full overflow-hidden border border-[#DFC89E] group-hover:border-[#D4A346] group-hover:scale-105 transition shadow-sm bg-[#F3E5C7] flex items-center justify-center p-0.5">
              <img src="/images/guide/know_dashapushpa.png" alt="Dashapushpa" className="w-full h-full object-contain" />
            </div>
            <span className="text-[11px] font-medium text-[#194A2A] truncate w-full">Dashapushpa</span>
          </Link>

          <Link href="/nutrition" className="flex flex-col items-center space-y-1.5 group">
            <div className="w-12 h-12 rounded-full overflow-hidden border border-[#DFC89E] group-hover:border-[#D4A346] group-hover:scale-105 transition shadow-sm bg-[#F3E5C7] flex items-center justify-center p-0.5">
              <img src="/images/guide/know_herbal_feeds.png" alt="Herbal Feeds" className="w-full h-full object-contain" />
            </div>
            <span className="text-[11px] font-medium text-[#194A2A] truncate w-full">Herbal Feeds</span>
          </Link>

          <Link href="/library" className="flex flex-col items-center space-y-1.5 group">
            <div className="w-12 h-12 rounded-full overflow-hidden border border-[#DFC89E] group-hover:border-[#D4A346] group-hover:scale-105 transition shadow-sm bg-[#F3E5C7] flex items-center justify-center p-0.5">
              <img src="/images/guide/know_disease_guide.png" alt="Disease Guide" className="w-full h-full object-contain" />
            </div>
            <span className="text-[11px] font-medium text-[#194A2A] truncate w-full">Disease Guide</span>
          </Link>

          <Link href="/nutrition" className="flex flex-col items-center space-y-1.5 group col-span-3 sm:col-span-1">
            <div className="w-12 h-12 rounded-full overflow-hidden border border-[#DFC89E] group-hover:border-[#D4A346] group-hover:scale-105 transition shadow-sm bg-[#F3E5C7] flex items-center justify-center p-0.5">
              <img src="/images/guide/know_healthy_dairy.png" alt="Healthy Dairy" className="w-full h-full object-contain" />
            </div>
            <span className="text-[11px] font-medium text-[#194A2A] truncate w-full">Healthy Dairy</span>
          </Link>
        </div>
      </div>

      {/* 4. Bottom Row: Our Purpose & Gow Health Status Widget with Guide Artwork */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {/* Our Purpose Card with Grazing Cows Artwork from Guide */}
        <div className="sm:col-span-2 rounded-3xl border border-[#E7D6B5] bg-[#FAF3E1] p-4 shadow-card flex items-center space-x-3.5">
          <div className="space-y-1 flex-1">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-[#194A2A]">
              <Leaf className="w-3.5 h-3.5 text-[#26603A]" />
              <span>{language === 'te' ? 'మా ఆశయం' : 'Our Purpose'}</span>
            </div>
            <p className="font-serif italic text-xs text-[#3E4A40] leading-relaxed">
              {language === 'te'
                ? "గోమాతను సేవించడం, భారతీయ గోజాతులను పరిరక్షించడం మరియు సాంప్రదాయ సేంద్రియ వ్యవసాయాన్ని ప్రోత్సహించడం."
                : "To serve our Gowmata, protect Indian indigenous breeds and promote natural farming."}
            </p>
          </div>

          {/* Authentic Cows Under Banyan Tree Art from Guide */}
          <div className="w-24 h-16 rounded-2xl overflow-hidden border border-[#DFC89E] bg-[#F3E5C7] flex-shrink-0">
            <img
              src="/images/guide/purpose_cows.png"
              alt="Desi Cows Grazing"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Gow Health Status Widget from Guide (92% Healthy & Active) */}
        <div className="rounded-3xl border border-[#E7D6B5] bg-[#FAF3E1] p-4 shadow-card flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center space-x-1 text-xs font-bold text-[#194A2A]">
              <Heart className="w-3.5 h-3.5 text-[#C0392B]" />
              <span>{language === 'te' ? 'గో ఆరోగ్య స్థితి' : 'Gow Health Status'}</span>
            </div>
            <div className="flex items-center space-x-1 text-xs font-bold text-[#194A2A]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#27AE60]" />
              <span>Healthy & Active</span>
            </div>
          </div>

          {/* Circular Progress Gauge */}
          <div className="w-14 h-14 rounded-full border-4 border-[#27AE60] bg-[#F3E5C7] flex items-center justify-center font-black text-xs text-[#194A2A] shadow-inner flex-shrink-0">
            92%
          </div>
        </div>
      </div>

      {/* 5. Emergency 1962 Veterinary Helpline Callout */}
      <div className="bg-[#FDEDEC] border border-[#F5B7B1] rounded-2xl p-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-2.5">
          <span className="text-xl">🚑</span>
          <div>
            <h4 className="font-bold text-xs text-[#78281F]">
              {t.emergencyHotline}
            </h4>
            <p className="text-[10px] text-[#922B21]">
              {language === 'te' ? 'అత్యవసర సమయంలో 24/7 ఉచిత పశువైద్య సేవ' : '24/7 National Livestock Emergency Ambulance'}
            </p>
          </div>
        </div>
        <a
          href="tel:1962"
          className="bg-[#C0392B] hover:bg-[#A93226] text-white px-3 py-1.5 rounded-full text-xs font-black shadow-sm transition active:scale-95"
        >
          DIAL 1962
        </a>
      </div>
    </div>
  );
}
