'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { PhoneCall, WifiOff, Search, X } from 'lucide-react';
import Link from 'next/link';

export function Navbar() {
  const { language, setLanguage, t, isOnline, searchQuery, setSearchQuery } = useApp();
  const [showSearchBar, setShowSearchBar] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[#FFFAED]/95 backdrop-blur-md border-b border-[#E9D4AE] shadow-sm">
      <div className="max-w-2xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
        {/* Logo Branding */}
        <Link href="/" className="flex items-center space-x-2.5 flex-shrink-0 group">
          <div className="w-11 h-11 rounded-full overflow-hidden bg-[#FFF8B4] border border-[#E9D4AE] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform flex-shrink-0">
            <img
              src="/images/logo.png"
              alt="GoMitra Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h1 className="font-serif font-black text-xl text-[#382820] tracking-tight leading-none group-hover:text-[#B85A2B] transition-colors">
                GoMitra
              </h1>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#FFF8B4] text-[#79513A] border border-[#E9D4AE]">
                {t.bookTitle}
              </span>
            </div>
            <p className="text-[11px] text-[#79513A] font-medium tracking-tight mt-0.5">
              {language === 'te' ? 'పశు ఆరోగ్య సంరక్షణ' : language === 'hi' ? 'पशु स्वास्थ्य संदर्भ' : 'Livestock Health'}
            </p>
          </div>
        </Link>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          {/* Search Toggle Button */}
          <button
            onClick={() => setShowSearchBar(!showSearchBar)}
            className={`p-2 rounded-xl border transition ${
              showSearchBar || searchQuery
                ? 'bg-[#B85A2B] text-white border-[#79513A] shadow-sm'
                : 'bg-[#FFFAED] text-[#79513A] border-[#E9D4AE] hover:bg-[#F5E1BA]'
            }`}
            title="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Emergency 1962 One-Touch Call */}
          <a
            href="tel:1962"
            className="flex items-center space-x-1 bg-[#C0392B] hover:bg-[#A93226] text-white px-2.5 py-1.5 rounded-xl text-xs font-bold shadow-sm transition active:scale-95"
            title={t.emergencyHotline}
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span className="font-mono">1962</span>
          </a>

          {/* Tri-Lingual Language Selector */}
          <div className="flex items-center bg-[#F5E1BA] p-0.5 rounded-xl border border-[#E9D4AE]">
            <button
              onClick={() => setLanguage('te')}
              className={`px-2 py-1 text-xs font-bold rounded-lg transition ${
                language === 'te'
                  ? 'bg-[#FFBC4C] text-[#382820] shadow-sm font-extrabold'
                  : 'text-[#79513A] hover:text-[#382820]'
              }`}
            >
              తెలుగు
            </button>
            <button
              onClick={() => setLanguage('hi')}
              className={`px-2 py-1 text-xs font-bold rounded-lg transition ${
                language === 'hi'
                  ? 'bg-[#FFBC4C] text-[#382820] shadow-sm font-extrabold'
                  : 'text-[#79513A] hover:text-[#382820]'
              }`}
            >
              हिन्दी
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`px-2 py-1 text-xs font-bold rounded-lg transition ${
                language === 'en'
                  ? 'bg-[#FFBC4C] text-[#382820] shadow-sm font-extrabold'
                  : 'text-[#79513A] hover:text-[#382820]'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Integrated Search Bar */}
      {showSearchBar && (
        <div className="px-4 pb-3 pt-1 max-w-2xl mx-auto border-t border-[#E9D4AE] bg-[#F5E1BA]/60 transition-all">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#79513A] absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.actions.searchPlaceholder}
              className="w-full pl-9 pr-8 py-2.5 bg-[#FFFAED] text-[#382820] text-xs rounded-xl border border-[#E9D4AE] focus:outline-none focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] placeholder-[#9E8268] shadow-sm"
              autoFocus
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 p-1 text-[#79513A] hover:text-[#382820]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Offline Status Warning Bar if disconnected */}
      {!isOnline && (
        <div className="bg-[#D76A2E] text-white text-[11px] py-1 px-4 text-center font-bold flex items-center justify-center space-x-1.5 shadow-sm">
          <WifiOff className="w-3.5 h-3.5" />
          <span>{t.actions.offlineMode}</span>
        </div>
      )}
    </header>
  );
}
