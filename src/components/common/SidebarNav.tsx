'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/lib/context/AppContext';
import {
  Sparkles,
  BookOpen,
  Calendar,
  Users,
  Home,
  HeartPulse,
  Wheat,
  PhoneCall,
  ChevronLeft,
  ChevronRight,
  Sun,
  Gamepad2,
} from 'lucide-react';
import { isEditorialPathname } from './AppShell';

export function SidebarNav() {
  const pathname = usePathname();
  const { t, isOnline } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const isEditorial = isEditorialPathname(pathname);

  // Review & Audit (/admin) and AI Quality Lab (/quality-lab) hidden from sidebar UI for now (routes preserved)
  const navItems = [
    { href: '/', label: t.nav.home, icon: Home },
    { href: '/vision', label: t.homeScene.visionLabel, icon: Sun },
    { href: '/gokul', label: 'GOKUL', icon: Gamepad2 },
    { href: '/cows', label: t.nav.cows, icon: HeartPulse },
    { href: '/surabhi', label: t.nav.surabhi, icon: Sparkles, isSurabhi: true },
    { href: '/library', label: t.nav.library, icon: BookOpen },
    { href: '/nutrition', label: t.nav.nutrition, icon: Wheat },
    { href: '/calendar', label: t.nav.calendar, icon: Calendar },
    { href: '/community', label: t.nav.community, icon: Users },
  ];

  return (
    <aside
      className={`hidden md:flex flex-col flex-shrink-0 sticky transition-all duration-200 z-30 ${
        isEditorial
          ? `top-[72px] h-[calc(100dvh-72px)] bg-[#FFFEFA] border-r border-[#E7E0D3] ${
              collapsed ? 'w-[76px]' : 'w-[76px] lg:w-[235px]'
            }`
          : `top-16 h-[calc(100dvh-4rem)] bg-[#FFFAED]/95 backdrop-blur-md border-r border-[#E9D4AE] ${
              collapsed ? 'w-20' : 'w-20 lg:w-60'
            }`
      }`}
    >
      {/* Collapse Toggle */}
      <div className="hidden lg:flex items-center justify-end px-3 pt-3">
        <button
          type="button"
          onClick={() => setCollapsed(v => !v)}
          className={`p-1.5 rounded-xl border transition gm-btn-press ${
            isEditorial
              ? 'bg-[#FAF7EF] hover:bg-[#E9F0E1] text-[#214D3C] border-[#E7E0D3]'
              : 'bg-[#F5E1BA]/60 hover:bg-[#FFBC4C] text-[#614337] border-[#E9D4AE]'
          }`}
          aria-label="Toggle Sidebar"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" strokeWidth={1.8} /> : <ChevronLeft className="w-4 h-4" strokeWidth={1.8} />}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-2.5 py-3 space-y-1 overflow-y-auto">
        {navItems.map(item => {
          const isActive = pathname === item.href;
          const IconComp = item.icon;
          const showLabel = !collapsed;

          const itemClass = isEditorial
            ? isActive
              ? 'bg-[#E9F0E1] text-[#214D3C] font-bold border-l-[3px] border-l-[#214D3C] border-y border-r border-y-transparent border-r-transparent'
              : 'bg-transparent text-[#30271F] hover:bg-[#FAF7EF] hover:text-[#214D3C] font-medium border-l-[3px] border-l-transparent border-y border-r border-transparent'
            : item.isSurabhi
            ? isActive
              ? 'bg-gradient-to-r from-[#FFBC4C] to-[#D76A2E] text-[#382820] border border-[#B85A2B] font-black shadow-tactile'
              : 'bg-[#614337] text-white border border-[#4E352B] hover:bg-[#4E352B] font-bold shadow-sm'
            : isActive
            ? 'bg-[#81ae46]/20 text-[#24420A] border border-[#81ae46]/40 font-extrabold shadow-xs'
            : 'bg-transparent border border-transparent text-[#614337] hover:bg-[#F5E1BA]/60 hover:border-[#E9D4AE] font-semibold';

          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={`flex items-center ${
                showLabel ? 'justify-center lg:justify-start lg:gap-3 lg:px-3.5' : 'justify-center'
              } ${isEditorial ? 'py-2.5 rounded-xl text-[14px]' : 'py-2.5 rounded-2xl text-sm'} transition-all gm-btn-press ${itemClass}`}
            >
              <IconComp
                className={`w-[21px] h-[21px] flex-shrink-0 ${
                  isEditorial
                    ? item.isSurabhi
                      ? 'text-[#F3B747]'
                      : isActive
                      ? 'text-[#214D3C]'
                      : 'text-[#70685E]'
                    : item.isSurabhi && !isActive
                    ? 'text-[#FFBC4C]'
                    : ''
                }`}
                strokeWidth={1.8}
              />
              {showLabel && (
                <span className="hidden lg:inline truncate">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Emergency & Status Footer */}
      <div
        className={`p-3 border-t space-y-2 ${
          isEditorial ? 'border-[#E7E0D3]' : 'border-[#E9D4AE]'
        }`}
      >
        <a
          href="tel:1962"
          className={`flex items-center justify-center ${
            collapsed ? '' : 'lg:justify-center lg:gap-2 lg:px-3'
          } py-2.5 rounded-xl text-[13px] font-bold transition gm-btn-press ${
            isEditorial
              ? 'bg-[#FDF1EF] hover:bg-[#FAE1DD] text-[#B84035] border border-[#ECC6C1]'
              : 'bg-[#FDEDEC] hover:bg-[#FADBD8] text-[#78281F] border border-[#F5B7B1] rounded-2xl text-xs font-black'
          }`}
          title={t.emergencyHotline}
        >
          <PhoneCall
            className={`w-[18px] h-[18px] flex-shrink-0 ${
              isEditorial ? 'text-[#B84035]' : 'text-[#C0392B]'
            }`}
            strokeWidth={1.8}
          />
          {!collapsed && <span className="hidden lg:inline truncate">{t.callVet}</span>}
        </a>

        <div
          className={`hidden ${
            collapsed ? '' : 'lg:flex'
          } items-center justify-center gap-1.5 text-[11px] font-medium py-0.5 ${
            isEditorial
              ? isOnline
                ? 'text-[#64835B]'
                : 'text-[#B96942]'
              : isOnline
              ? 'text-[#3B5E1A] font-bold text-[10px]'
              : 'text-[#D76A2E] font-bold text-[10px]'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isEditorial
                ? isOnline
                  ? 'bg-[#64835B]'
                  : 'bg-[#B96942]'
                : isOnline
                ? 'bg-[#81ae46]'
                : 'bg-[#D76A2E] animate-pulse'
            }`}
          />
          <span>{isOnline ? t.actions.onlineMode : t.actions.offlineMode}</span>
        </div>
      </div>
    </aside>
  );
}
