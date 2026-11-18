'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { PhoneCall, WifiOff, Search, X, User, ChevronDown } from 'lucide-react';
import Link from 'next/link';

export function Navbar() {
  const { language, setLanguage, t, isOnline, searchQuery, setSearchQuery } = useApp();
  const [showSearchBar, setShowSearchBar] = useState(false);

  const tagline = {
    en: "Gowmata Raksha • Go Seva • Go Aarogya",
    te: "గోమాత రక్షణ • గో సేవ • గో ఆరోగ్యం",
    hi: "गोमाता रक्षा • गो सेवा • गो आरोग्य"
  };

  const welcomeText = {
    en: "Welcome, Farmer",
    te: "స్వాగతం, రైతు మిత్రమా",
    hi: "स्वागत है, किसान"
  };

  return (
    <header className="sticky top-0 z-50 bg-[#FAF4E5]/95 backdrop-blur-md border-b border-[#E7D6B5] shadow-sm">
      <div className="max-w-4xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
        {/* Authentic Logo with User's Cropped Cow Portrait */}
        <Link href="/" className="flex items-center space-x-2.5 flex-shrink-0 group">
          <div className="w-11 h-11 rounded-full overflow-hidden border border-[#D4A346] shadow-sm bg-[#194A2A] flex items-center justify-center flex-shrink-0">
            <img
              src="/images/guide/logo_portrait.png"
              alt="GoMitra Desi Cow"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-baseline space-x-1.5">
              <h1 className="font-serif font-black text-2xl text-[#194A2A] tracking-tight leading-none group-hover:text-[#215E35] transition">
                GoMitra
              </h1>
            </div>
            <p className="text-[11px] font-serif italic text-[#8B6E33] tracking-wide mt-0.5">
              {tagline[language] || tagline.en}
            </p>
          </div>
        </Link>

        {/* Action Controls & User Pill */}
        <div className="flex items-center space-x-2">
          {/* Welcome User Pill from Guide */}
          <div className="hidden sm:flex items-center space-x-1.5 bg-[#F5E8CE] border border-[#DFC89E] px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#1C2820] shadow-sm">
            <User className="w-3.5 h-3.5 text-[#8B6E33]" />
            <span className="truncate max-w-[130px]">{welcomeText[language] || welcomeText.en}</span>
            <ChevronDown className="w-3 h-3 text-[#8B6E33]" />
          </div>

          {/* Search Toggle Button */}
          <button
            onClick={() => setShowSearchBar(!showSearchBar)}
            className={`p-2 rounded-full border transition ${
              showSearchBar || searchQuery
                ? 'bg-[#194A2A] text-white border-[#194A2A] shadow-sm'
                : 'bg-[#FBF5E7] text-[#1C2820] border-[#E7D6B5] hover:bg-[#F3E5C7]'
            }`}
            title="Search"
          >
            <Search className="w-3.5 h-3.5 text-[#8B6E33]" />
          </button>

          {/* Emergency 1962 One-Touch Call */}
          <a
            href="tel:1962"
            className="flex items-center space-x-1 bg-[#C0392B] hover:bg-[#A93226] text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-sm transition active:scale-95"
            title={t.emergencyHotline}
          >
            <PhoneCall className="w-3 h-3" />
            <span className="font-mono text-[11px]">1962</span>
          </a>

          {/* Tri-Lingual Language Selector with Golden Active Pill */}
          <div className="flex items-center bg-[#EDE0C4] p-0.5 rounded-full border border-[#DFC89E]">
            <button
              onClick={() => setLanguage('te')}
              className={`px-2.5 py-1 text-xs font-bold rounded-full transition ${
                language === 'te'
                  ? 'bg-[#D4A346] text-[#11341C] shadow-sm'
                  : 'text-[#4A584E] hover:text-[#194A2A]'
              }`}
            >
              తెలుగు
            </button>
            <button
              onClick={() => setLanguage('hi')}
              className={`px-2.5 py-1 text-xs font-bold rounded-full transition ${
                language === 'hi'
                  ? 'bg-[#D4A346] text-[#11341C] shadow-sm'
                  : 'text-[#4A584E] hover:text-[#194A2A]'
              }`}
            >
              हिन्दी
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`px-2.5 py-1 text-xs font-bold rounded-full transition ${
                language === 'en'
                  ? 'bg-[#D4A346] text-[#11341C] shadow-sm'
                  : 'text-[#4A584E] hover:text-[#194A2A]'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Integrated Search Bar */}
      {showSearchBar && (
        <div className="px-4 pb-3 pt-1 max-w-4xl mx-auto border-t border-[#E7D6B5] bg-[#F7EED9]/80 transition-all">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#8B6E33] absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.actions.searchPlaceholder}
              className="w-full pl-9 pr-8 py-2 bg-[#FBF5E7] text-[#1C2820] text-xs rounded-full border border-[#DFC89E] focus:outline-none focus:ring-2 focus:ring-[#194A2A] focus:border-transparent placeholder-[#8B6E33]/70 shadow-inner"
              autoFocus
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 p-1 text-[#8B6E33] hover:text-[#1C2820]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Offline Status Warning Bar if disconnected */}
      {!isOnline && (
        <div className="bg-[#D4A346] text-[#11341C] text-[11px] py-1 px-4 text-center font-bold flex items-center justify-center space-x-1.5 shadow-sm">
          <WifiOff className="w-3.5 h-3.5" />
          <span>{t.actions.offlineMode}</span>
        </div>
      )}
    </header>
  );
}
