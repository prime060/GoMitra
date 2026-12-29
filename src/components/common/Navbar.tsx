'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Search,
  X,
  WifiOff,
  LayoutGrid,
  Sun,
  PhoneCall,
  Gamepad2,
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { DisplaySettingsControl } from './DisplaySettingsControl';
import { RemindersBellControl } from './RemindersBellControl';
import { DropdownMenu, DropdownItem } from './DropdownMenu';

export function Navbar() {
  const { t, isOnline, searchQuery, setSearchQuery } = useApp();
  const [showSearchBar, setShowSearchBar] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/library');
  };

  // Show active module title beside compact brand anchor
  const activePageTitle =
    pathname === '/cows'
      ? t.nav.cows
      : pathname === '/surabhi'
      ? t.nav.surabhi
      : pathname === '/library'
      ? t.nav.library
      : pathname === '/nutrition'
      ? t.nav.nutrition
      : pathname === '/calendar'
      ? t.nav.calendar
      : pathname === '/community'
      ? t.nav.community
      : pathname === '/admin'
      ? t.nav.admin
      : pathname === '/quality-lab'
      ? 'AI Quality Lab'
      : t.appTitle;

  // Review & Audit (/admin) and AI Quality Lab (/quality-lab) hidden from UI menus for now (routes preserved)
  const moreMenuItems: DropdownItem[] = [
    {
      id: 'gokul',
      label: 'GOKUL Game',
      description: 'HD-2D Bharatiya world',
      icon: Gamepad2,
      href: '/gokul',
      tone: 'accent',
    },
    {
      id: 'vision',
      label: t.homeScene.visionLabel,
      description: 'Anaadi Eco Futures & IFF 27',
      icon: Sun,
      href: '/vision',
      tone: 'accent',
    },
    {
      id: 'helpline',
      label: t.callVet,
      icon: PhoneCall,
      href: 'tel:1962',
      external: true,
      tone: 'danger',
    },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#FFFAED]/95 backdrop-blur-md border-b border-[#E9D4AE] shadow-xs">
      <div className="w-full h-16 px-3 sm:px-5 flex items-center justify-between gap-2">
        {/* Left: Minimal Back-to-Gaushala + Compact Brand & Active Module Title */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href="/"
            title={t.nav.home}
            aria-label={t.nav.home}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-2.5 sm:px-3 rounded-2xl bg-[#FFFDF7] hover:bg-[#F5E1BA] border border-[#E9D4AE] text-[#382820] text-xs font-extrabold transition flex-shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#B85A2B]" />
            <span className="hidden sm:inline whitespace-nowrap">{t.nav.home}</span>
          </Link>

          <Link href="/" className="flex items-center gap-2 min-w-0 group">
            <img
              src="/images/logo.png"
              alt="GoMitra"
              className="w-8 h-8 sm:w-9 sm:h-9 object-contain flex-shrink-0 group-hover:scale-105 transition-transform"
            />
            <div className="min-w-0 leading-tight">
              <p className="font-serif font-black text-base sm:text-lg text-[#382820] truncate leading-none">
                {activePageTitle}
              </p>
              <p className="hidden sm:block text-[10px] font-bold text-[#79513A] truncate mt-0.5">
                {t.appTitle}
              </p>
            </div>
          </Link>
        </div>

        {/* Right: Unified Minimal Utility Bar (Search + More Menu + Bell + Settings) */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => setShowSearchBar(v => !v)}
            aria-label={t.header.searchTooltip}
            aria-expanded={showSearchBar}
            title={t.header.searchTooltip}
            className={`min-h-[40px] min-w-[40px] px-2.5 rounded-2xl inline-flex items-center justify-center border shadow-xs transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBC4C] ${
              showSearchBar || searchQuery
                ? 'bg-[#B85A2B] text-white border-[#79513A]'
                : 'bg-[#FFFAED]/95 text-[#614337] border-[#E9D4AE] hover:bg-[#F5E1BA]'
            }`}
          >
            {showSearchBar ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>

          {/* Grouped Secondary Routes Dropdown */}
          <DropdownMenu
            label="More"
            icon={LayoutGrid}
            items={moreMenuItems}
            align="right"
            menuWidthClass="w-60"
            compactOnMobile
            ariaLabel="More modules and utilities"
          />

          {/* Unified Reminders Bell Popover (same component as homepage) */}
          <RemindersBellControl />

          {/* Unified Language + Text-Size Settings Icon/Popover (same component as homepage) */}
          <DisplaySettingsControl />
        </div>
      </div>

      {/* Expandable Search Drawer */}
      <div
        className={`overflow-hidden transition-all duration-200 ease-out motion-reduce:transition-none ${
          showSearchBar
            ? 'max-h-24 opacity-100 border-t border-[#E9D4AE]'
            : 'max-h-0 opacity-0 border-t-0'
        } bg-[#F5E1BA]/55`}
      >
        <div className="px-3 sm:px-5 py-2.5">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-2xl mx-auto">
            <div className="relative flex-1 flex items-center">
              <Search className="w-4 h-4 text-[#79513A] absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={t.actions.searchPlaceholder}
                className="w-full pl-9 pr-8 py-2 bg-[#FFFAED] text-[#382820] text-xs rounded-xl border border-[#E9D4AE] focus:outline-none focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] placeholder-[#9E8268] shadow-xs"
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
              className="px-3.5 py-2 bg-[#B85A2B] hover:bg-[#9E4920] text-white text-xs font-bold rounded-xl shadow-xs flex-shrink-0"
            >
              {t.home.searchButton}
            </button>
          </form>
        </div>
      </div>

      {/* Offline Status Warning Bar */}
      {!isOnline && (
        <div className="bg-[#D76A2E] text-white text-[11px] py-1 px-4 text-center font-bold flex items-center justify-center gap-1.5 shadow-sm">
          <WifiOff className="w-3.5 h-3.5" />
          <span>{t.actions.offlineMode}</span>
        </div>
      )}
    </header>
  );
}
