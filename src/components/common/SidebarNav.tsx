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

export function SidebarNav() {
  const pathname = usePathname();
  const { t, isOnline } = useApp();
  const [collapsed, setCollapsed] = useState(false);

  // Review & Audit (/admin) and AI Quality Lab (/quality-lab) hidden from sidebar UI for now (routes preserved)
  const navItems = [
    { href: '/', label: t.nav.home, icon: Home },
    { href: '/vision', label: t.homeScene.visionLabel, icon: Sun },
    { href: '/gokul', label: 'GOKUL', icon: Gamepad2 },
    { href: '/cows', label: t.nav.cows, icon: HeartPulse },
    { href: '/surabhi', label: t.nav.surabhi, icon: Sparkles, highlight: true },
    { href: '/library', label: t.nav.library, icon: BookOpen },
    { href: '/nutrition', label: t.nav.nutrition, icon: Wheat },
    { href: '/calendar', label: t.nav.calendar, icon: Calendar },
    { href: '/community', label: t.nav.community, icon: Users },
  ];

  return (
    <aside
      className={`hidden md:flex flex-col flex-shrink-0 bg-[#FFFAED]/95 backdrop-blur-md border-r border-[#E9D4AE] sticky top-16 h-[calc(100dvh-4rem)] transition-all duration-200 z-30 ${
        collapsed ? 'w-20' : 'w-20 lg:w-60'
      }`}
    >
      {/* Collapse Toggle */}
      <div className="hidden lg:flex items-center justify-end px-3 pt-2.5">
        <button
          type="button"
          onClick={() => setCollapsed(v => !v)}
          className="p-1.5 rounded-xl bg-[#F5E1BA]/60 hover:bg-[#FFBC4C] text-[#614337] border border-[#E9D4AE] transition"
          aria-label="Toggle Sidebar"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-2.5 py-3 space-y-1 overflow-y-auto">
        {navItems.map(item => {
          const isActive = pathname === item.href;
          const IconComp = item.icon;
          const showLabel = !collapsed;

          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={`flex items-center ${
                showLabel ? 'justify-center lg:justify-start lg:space-x-3 lg:px-3.5' : 'justify-center'
              } py-2.5 rounded-2xl transition-all border ${
                item.highlight
                  ? isActive
                    ? 'bg-gradient-to-r from-[#FFBC4C] to-[#D76A2E] text-[#382820] border-[#B85A2B] font-black shadow-tactile'
                    : 'bg-[#614337] text-white border-[#4E352B] hover:bg-[#4E352B] font-bold shadow-sm'
                  : isActive
                  ? 'bg-[#81ae46]/20 text-[#24420A] border-[#81ae46]/40 font-extrabold shadow-xs'
                  : 'bg-transparent border-transparent text-[#614337] hover:bg-[#F5E1BA]/60 hover:border-[#E9D4AE] font-semibold'
              }`}
            >
              <IconComp
                className={`w-5 h-5 flex-shrink-0 ${
                  item.highlight && !isActive ? 'text-[#FFBC4C]' : ''
                }`}
              />
              {showLabel && (
                <span className="hidden lg:inline text-sm truncate">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Quiet Bottom Emergency & Status Footer */}
      <div className="p-3 border-t border-[#E9D4AE] space-y-2">
        <a
          href="tel:1962"
          className={`flex items-center justify-center ${
            collapsed ? '' : 'lg:justify-between lg:px-3'
          } py-2.5 bg-[#FDEDEC] hover:bg-[#FADBD8] text-[#78281F] border border-[#F5B7B1] rounded-2xl text-xs font-black transition`}
          title={t.emergencyHotline}
        >
          <PhoneCall className="w-4 h-4 text-[#C0392B] flex-shrink-0" />
          {!collapsed && <span className="hidden lg:inline truncate ml-2">{t.callVet}</span>}
        </a>

        <div
          className={`hidden ${
            collapsed ? '' : 'lg:flex'
          } items-center justify-center space-x-1.5 text-[10px] font-bold py-0.5 ${
            isOnline ? 'text-[#3B5E1A]' : 'text-[#D76A2E]'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isOnline ? 'bg-[#81ae46]' : 'bg-[#D76A2E] animate-pulse'
            }`}
          />
          <span>{isOnline ? t.actions.onlineMode : t.actions.offlineMode}</span>
        </div>
      </div>
    </aside>
  );
}
