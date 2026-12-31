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
import { isEditorialPathname } from './AppShell';

export function Navbar() {
  const { t, isOnline, searchQuery, setSearchQuery } = useApp();
  const [showSearchBar, setShowSearchBar] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const isEditorial = isEditorialPathname(pathname);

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
    <header
      className={`sticky top-0 z-50 border-b ${
        isEditorial
          ? 'bg-[#FFFEFA] border-[#E7E0D3]'
          : 'bg-[#FFFAED]/95 backdrop-blur-md border-[#E9D4AE] shadow-xs'
      }`}
    >
      <div
        className={`w-full px-3 sm:px-6 flex items-center justify-between gap-2 ${
          isEditorial ? 'h-[72px]' : 'h-16'
        }`}
      >
        {/* Left: Minimal Back-to-Gaushala + Preserved Brand & Active Module Title */}
        <div className="flex items-center gap-2 sm:gap-3.5 min-w-0">
          <Link
            href="/"
            title={t.nav.home}
            aria-label={t.nav.home}
            className={`min-h-[40px] inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 text-xs font-semibold transition flex-shrink-0 gm-btn-press ${
              isEditorial
                ? 'rounded-xl bg-[#FAF7EF] hover:bg-[#E9F0E1] border border-[#E7E0D3] text-[#30271F]'
                : 'rounded-2xl bg-[#FFFDF7] hover:bg-[#F5E1BA] border border-[#E9D4AE] text-[#382820] font-extrabold'
            }`}
          >
            <ArrowLeft
              className={`w-4 h-4 ${isEditorial ? 'text-[#214D3C]' : 'text-[#B85A2B]'}`}
              strokeWidth={1.8}
            />
            <span className="hidden sm:inline whitespace-nowrap">{t.nav.home}</span>
          </Link>

          <Link href="/" className="flex items-center gap-2.5 min-w-0 group">
            <img
              src="/images/logo.png"
              alt="GoMitra"
              className="w-8 h-8 sm:w-9 sm:h-9 object-contain flex-shrink-0 group-hover:scale-105 transition-transform"
            />
            <div className="min-w-0 leading-tight">
              <p
                className={`truncate leading-none ${
                  isEditorial
                    ? 'gm-heading text-[19px] sm:text-[21px] text-[#30271F]'
                    : 'font-serif font-black text-base sm:text-lg text-[#382820]'
                }`}
              >
                {activePageTitle}
              </p>
              <p
                className={`hidden sm:block text-[11px] truncate mt-0.5 ${
                  isEditorial ? 'text-[#70685E] font-medium' : 'text-[#79513A] font-bold text-[10px]'
                }`}
              >
                {t.appTitle}
              </p>
            </div>
          </Link>
        </div>

        {/* Right: Unified Minimal Utility Bar */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => setShowSearchBar(v => !v)}
            aria-label={t.header.searchTooltip}
            aria-expanded={showSearchBar}
            title={t.header.searchTooltip}
            className={`min-h-[40px] min-w-[40px] px-2.5 inline-flex items-center justify-center border transition-all duration-150 focus:outline-none gm-btn-press ${
              isEditorial
                ? showSearchBar || searchQuery
                  ? 'rounded-xl bg-[#214D3C] text-white border-[#214D3C]'
                  : 'rounded-xl bg-[#FAF7EF] text-[#30271F] border-[#E7E0D3] hover:bg-[#E9F0E1]'
                : showSearchBar || searchQuery
                ? 'rounded-2xl bg-[#B85A2B] text-white border-[#79513A] shadow-xs'
                : 'rounded-2xl bg-[#FFFAED]/95 text-[#614337] border-[#E9D4AE] hover:bg-[#F5E1BA] shadow-xs'
            }`}
          >
            {showSearchBar ? (
              <X className="w-[19px] h-[19px]" strokeWidth={1.8} />
            ) : (
              <Search className="w-[19px] h-[19px]" strokeWidth={1.8} />
            )}
          </button>

          <DropdownMenu
            label="More"
            icon={LayoutGrid}
            items={moreMenuItems}
            align="right"
            menuWidthClass="w-60"
            compactOnMobile
            ariaLabel="More modules and utilities"
          />

          <RemindersBellControl />
          <DisplaySettingsControl />
        </div>
      </div>

      {/* Expandable Search Drawer */}
      <div
        className={`overflow-hidden transition-all duration-200 ease-out motion-reduce:transition-none ${
          showSearchBar
            ? isEditorial
              ? 'max-h-24 opacity-100 border-t border-[#E7E0D3]'
              : 'max-h-24 opacity-100 border-t border-[#E9D4AE]'
            : 'max-h-0 opacity-0 border-t-0'
        } ${isEditorial ? 'bg-[#FAF7EF]' : 'bg-[#F5E1BA]/55'}`}
      >
        <div className="px-3 sm:px-6 py-2.5">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-2xl mx-auto">
            <div className="relative flex-1 flex items-center">
              <Search
                className={`w-4 h-4 absolute left-3 pointer-events-none ${
                  isEditorial ? 'text-[#70685E]' : 'text-[#79513A]'
                }`}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={t.actions.searchPlaceholder}
                className={`w-full pl-9 pr-8 py-2 text-sm rounded-xl border focus:outline-none ${
                  isEditorial
                    ? 'bg-[#FFFEFA] text-[#30271F] border-[#E7E0D3] focus:border-[#214D3C] placeholder-[#70685E]'
                    : 'bg-[#FFFAED] text-[#382820] text-xs border-[#E9D4AE] focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] placeholder-[#9E8268]'
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 p-1 text-[#70685E] hover:text-[#30271F]"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className={`px-4 py-2 text-white text-xs font-semibold rounded-xl flex-shrink-0 gm-btn-press ${
                isEditorial ? 'bg-[#214D3C] hover:bg-[#173B2E]' : 'bg-[#B85A2B] hover:bg-[#9E4920]'
              }`}
            >
              {t.home.searchButton}
            </button>
          </form>
        </div>
      </div>

      {/* Offline Status Warning Bar */}
      {!isOnline && (
        <div
          className={`text-white text-[12px] py-1 px-4 text-center font-semibold flex items-center justify-center gap-1.5 ${
            isEditorial ? 'bg-[#B96942]' : 'bg-[#D76A2E]'
          }`}
        >
          <WifiOff className="w-3.5 h-3.5" />
          <span>{t.actions.offlineMode}</span>
        </div>
      )}
    </header>
  );
}
