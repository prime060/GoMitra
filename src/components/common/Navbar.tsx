'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { PhoneCall, WifiOff, Search, X, Volume2, Shield } from 'lucide-react';
import Link from 'next/link';

export function Navbar() {
  const { language, setLanguage, t, isOnline, searchQuery, setSearchQuery } = useApp();
  const [showSearchBar, setShowSearchBar] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-ivory-50/95 backdrop-blur-md border-b border-earth-200 shadow-sm">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
        {/* Modern Nature-Inspired Branding */}
        <Link href="/" className="flex items-center space-x-2.5 flex-shrink-0">
          <div className="w-10 h-10 rounded-xl bg-nature-700 flex items-center justify-center text-white shadow-sm border border-nature-600">
            <span className="text-xl">🌿</span>
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h1 className="font-extrabold text-xl text-charcoal-900 tracking-tight leading-none">
                GoMitra
              </h1>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-nature-100 text-nature-800 border border-nature-200">
                {t.bookTitle}
              </span>
            </div>
            <p className="text-[11px] text-charcoal-500 font-medium tracking-tight">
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
                ? 'bg-nature-700 text-white border-nature-800 shadow-sm'
                : 'bg-white text-charcoal-600 border-earth-200 hover:bg-earth-50'
            }`}
            title="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Emergency 1962 One-Touch Call */}
          <a
            href="tel:1962"
            className="flex items-center space-x-1 bg-red-600 hover:bg-red-700 text-white px-2.5 py-1.5 rounded-xl text-xs font-bold shadow-sm transition active:scale-95"
            title={t.emergencyHotline}
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span className="font-mono">1962</span>
          </a>

          {/* Tri-Lingual Language Selector */}
          <div className="flex items-center bg-earth-100 p-0.5 rounded-xl border border-earth-300">
            <button
              onClick={() => setLanguage('te')}
              className={`px-2 py-1 text-xs font-bold rounded-lg transition ${
                language === 'te'
                  ? 'bg-nature-700 text-white shadow-sm'
                  : 'text-charcoal-700 hover:text-nature-700'
              }`}
            >
              తెలుగు
            </button>
            <button
              onClick={() => setLanguage('hi')}
              className={`px-2 py-1 text-xs font-bold rounded-lg transition ${
                language === 'hi'
                  ? 'bg-nature-700 text-white shadow-sm'
                  : 'text-charcoal-700 hover:text-nature-700'
              }`}
            >
              हिन्दी
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`px-2 py-1 text-xs font-bold rounded-lg transition ${
                language === 'en'
                  ? 'bg-nature-700 text-white shadow-sm'
                  : 'text-charcoal-700 hover:text-nature-700'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Integrated Search Bar */}
      {showSearchBar && (
        <div className="px-4 pb-3 pt-1 max-w-2xl mx-auto border-t border-earth-200 bg-earth-50/60 transition-all">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-charcoal-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.actions.searchPlaceholder}
              className="w-full pl-9 pr-8 py-2.5 bg-white text-charcoal-900 text-xs rounded-xl border border-earth-300 focus:outline-none focus:ring-2 focus:ring-nature-600 focus:border-transparent placeholder-charcoal-400 shadow-sm"
              autoFocus
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 p-1 text-charcoal-400 hover:text-charcoal-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Offline Status Warning Bar if disconnected */}
      {!isOnline && (
        <div className="bg-amber-600 text-white text-[11px] py-1 px-4 text-center font-bold flex items-center justify-center space-x-1.5 shadow-sm">
          <WifiOff className="w-3.5 h-3.5" />
          <span>{t.actions.offlineMode}</span>
        </div>
      )}
    </header>
  );
}
