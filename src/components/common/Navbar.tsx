'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { PhoneCall, WifiOff, Search, X, Globe, User } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FontSizeController } from './FontSizeController';

export function Navbar() {
  const { language, setLanguage, t, isOnline, searchQuery, setSearchQuery } = useApp();
  const [showSearchBar, setShowSearchBar] = useState(false);
  const router = useRouter();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/library');
  };

  return (
    <header className="sticky top-0 z-50 bg-[#FFFAED]/95 backdrop-blur-md border-b border-[#E9D4AE] shadow-sm">
      <div className="max-w-7xl mx-auto px-2 sm:px-5 py-2 flex items-center justify-between gap-1 sm:gap-2">
        {/* Logo Branding */}
        <Link href="/" className="flex items-center space-x-1.5 sm:space-x-2 flex-shrink-0 group min-w-0">
          <div className="w-7 h-7 sm:w-11 sm:h-11 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
            <img
              src="/images/logo.png"
              alt="GoMitra Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-1.5">
              <h1 className="font-serif font-black text-sm sm:text-xl text-[#382820] tracking-tight leading-none group-hover:text-[#B85A2B] transition-colors">
                {t.appTitle}
              </h1>
              <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#81ae46]/20 text-[#3B5E1A] border border-[#81ae46]/30">
                {t.bookTitle}
              </span>
            </div>
            <p className="hidden sm:block text-[11px] text-[#79513A] font-medium tracking-tight mt-0.5">
              {t.header.tagline}
            </p>
          </div>
        </Link>

        {/* Action Controls - Responsive for 320px Mobile up to 1440px+ Desktop */}
        <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0">
          <FontSizeController className="hidden sm:inline-flex" />

          <Link
            href="/cows"
            className="hidden sm:flex p-2 rounded-xl border border-[#E9D4AE] bg-[#FFFAED] text-[#614337] hover:bg-[#F5E1BA] transition items-center justify-center shadow-sm"
            title={t.header.profileTooltip}
            aria-label={t.header.profileTooltip}
          >
            <User className="w-4 h-4 text-[#614337]" />
          </Link>

          <button
            type="button"
            onClick={() => setShowSearchBar(!showSearchBar)}
            className={`p-1.5 sm:p-2 rounded-xl border transition ${
              showSearchBar || searchQuery
                ? 'bg-[#B85A2B] text-white border-[#79513A] shadow-sm'
                : 'bg-[#FFFAED] text-[#79513A] border-[#E9D4AE] hover:bg-[#F5E1BA]'
            }`}
            title={t.header.searchTooltip}
            aria-label={t.header.searchTooltip}
          >
            <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          <a
            href="tel:1962"
            className="flex items-center space-x-0.5 sm:space-x-1 bg-[#C0392B] hover:bg-[#A93226] text-white px-1.5 sm:px-2.5 py-1.5 rounded-xl text-[10px] sm:text-xs font-bold shadow-sm transition active:scale-95"
            title={t.emergencyHotline}
          >
            <PhoneCall className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span className="font-mono">1962</span>
          </a>

          {/* Tri-Lingual Language Selector */}
          <div
            className="flex items-center bg-[#F5E1BA] p-0.5 rounded-xl border border-[#E9D4AE] sm:pl-2"
            title={t.header.changeLanguageTooltip}
          >
            <Globe className="hidden sm:block w-3.5 h-3.5 text-[#614337] mr-1 flex-shrink-0" />
            <button
              type="button"
              onClick={() => setLanguage('te')}
              className={`px-1 sm:px-2 py-1 text-[10px] sm:text-xs font-bold rounded-lg transition ${
                language === 'te'
                  ? 'bg-[#FFBC4C] text-[#382820] shadow-sm font-extrabold'
                  : 'text-[#79513A] hover:text-[#382820]'
              }`}
            >
              తెలుగు
            </button>
            <button
              type="button"
              onClick={() => setLanguage('hi')}
              className={`px-1 sm:px-2 py-1 text-[10px] sm:text-xs font-bold rounded-lg transition ${
                language === 'hi'
                  ? 'bg-[#FFBC4C] text-[#382820] shadow-sm font-extrabold'
                  : 'text-[#79513A] hover:text-[#382820]'
              }`}
            >
              हिन्दी
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-1 sm:px-2 py-1 text-[10px] sm:text-xs font-bold rounded-lg transition ${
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
        <div className="px-3 sm:px-5 pb-3 pt-1.5 max-w-7xl mx-auto border-t border-[#E9D4AE] bg-[#F5E1BA]/60 transition-all">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-2xl mx-auto">
            <div className="relative flex-1 flex items-center">
              <Search className="w-4 h-4 text-[#79513A] absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.actions.searchPlaceholder}
                className="w-full pl-9 pr-8 py-2 bg-[#FFFAED] text-[#382820] text-xs rounded-xl border border-[#E9D4AE] focus:outline-none focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] placeholder-[#9E8268] shadow-sm"
                autoFocus
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 p-1 text-[#79513A] hover:text-[#382820]"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="px-3.5 py-2 bg-[#B85A2B] hover:bg-[#9E4920] text-white text-xs font-bold rounded-xl shadow-sm flex-shrink-0"
            >
              {t.home.searchButton}
            </button>
          </form>
          <div className="sm:hidden flex items-center justify-between pt-2">
            <FontSizeController />
            <Link
              href="/cows"
              className="inline-flex items-center space-x-1 text-[11px] font-bold text-[#614337] bg-[#FFFAED] px-2.5 py-1 rounded-xl border border-[#E9D4AE]"
            >
              <User className="w-3.5 h-3.5" />
              <span>{t.nav.cows}</span>
            </Link>
          </div>
        </div>
      )}

      {/* Offline Status Warning Bar */}
      {!isOnline && (
        <div className="bg-[#D76A2E] text-white text-[11px] py-1 px-4 text-center font-bold flex items-center justify-center space-x-1.5 shadow-sm">
          <WifiOff className="w-3.5 h-3.5" />
          <span>{t.actions.offlineMode}</span>
        </div>
      )}
    </header>
  );
}
