'use client';

import React, { useEffect, useRef, useState } from 'react';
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
  LayoutGrid,
  Sun,
  PhoneCall,
  Gamepad2,
} from 'lucide-react';
import { isEditorialPathname } from './AppShell';

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useApp();
  const isEditorial = isEditorialPathname(pathname);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [moreOpen]);

  const primaryTabs = [
    { href: '/', label: t.nav.home, icon: Home },
    { href: '/cows', label: t.nav.cows, icon: HeartPulse },
    { href: '/surabhi', label: t.nav.surabhi, icon: Sparkles, highlight: true },
    { href: '/library', label: t.nav.library, icon: BookOpen },
  ];

  // Review & Audit (/admin) and AI Quality Lab (/quality-lab) hidden from UI menus for now (routes preserved)
  const moreItems = [
    { href: '/gokul', label: 'GOKUL', icon: Gamepad2 },
    { href: '/vision', label: t.homeScene.visionLabel, icon: Sun },
    { href: '/nutrition', label: t.nav.nutrition, icon: Wheat },
    { href: '/calendar', label: t.nav.calendar, icon: Calendar },
    { href: '/community', label: t.nav.community, icon: Users },
  ];

  const isMoreActive = moreItems.some(i => i.href === pathname);

  return (
    <nav
      className={`md:hidden fixed bottom-0 left-0 right-0 z-50 border-t pb-safe ${
        isEditorial
          ? 'bg-[#FFFEFA] border-[#E7E0D3]'
          : 'bg-[#FFFAED]/95 backdrop-blur-md border-[#E9D4AE] shadow-elevated'
      }`}
    >
      <div className="w-full flex items-center justify-around px-1.5 py-1.5">
        {primaryTabs.map(item => {
          const isActive = pathname === item.href;
          const IconComp = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center flex-1 min-w-0 py-1 px-1 rounded-xl transition-all ${
                isEditorial
                  ? isActive
                    ? 'text-[#214D3C] font-bold'
                    : 'text-[#70685E] hover:text-[#214D3C] font-medium'
                  : item.highlight
                  ? isActive
                    ? 'text-[#B85A2B] font-extrabold'
                    : 'text-[#D76A2E] font-bold'
                  : isActive
                  ? 'text-[#B85A2B] font-bold'
                  : 'text-[#79513A] hover:text-[#382820] font-medium'
              }`}
            >
              <div
                className={`p-1.5 rounded-xl transition ${
                  isEditorial
                    ? isActive
                      ? 'bg-[#E9F0E1] text-[#214D3C]'
                      : item.highlight
                      ? 'text-[#F3B747]'
                      : ''
                    : item.highlight
                    ? 'bg-gradient-to-tr from-[#FFBC4C] to-[#D76A2E] text-[#382820] shadow-[0_3px_10px_rgba(215,106,46,0.3)] ring-2 ring-[#FFBC4C]/40'
                    : isActive
                    ? 'bg-[#81ae46]/20 text-[#24420A] border border-[#81ae46]/40'
                    : ''
                }`}
              >
                <IconComp className="w-[21px] h-[21px]" strokeWidth={1.8} />
              </div>
              <span
                className={`text-[10px] mt-0.5 tracking-tight truncate max-w-full text-center ${
                  isEditorial
                    ? isActive
                      ? 'font-bold text-[#214D3C]'
                      : 'text-[#70685E]'
                    : isActive
                    ? 'font-bold text-[#B85A2B]'
                    : 'text-[#79513A]'
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}

        {/* 5th Tab: Clean "More" Popover Grouping Remaining Modules */}
        <div ref={moreRef} className="relative flex-1 flex justify-center">
          <button
            type="button"
            onClick={() => setMoreOpen(v => !v)}
            aria-haspopup="menu"
            aria-expanded={moreOpen}
            className={`w-full flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all ${
              moreOpen || isMoreActive
                ? 'text-[#B85A2B] font-bold'
                : 'text-[#79513A] hover:text-[#382820] font-medium'
            }`}
          >
            <div
              className={`p-1.5 rounded-xl transition ${
                moreOpen || isMoreActive
                  ? 'bg-[#81ae46]/20 text-[#24420A] border border-[#81ae46]/40'
                  : ''
              }`}
            >
              <LayoutGrid className="w-5 h-5" />
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight">More</span>
          </button>

          {/* Animated Upward Sheet Menu */}
          <div
            role="menu"
            aria-hidden={!moreOpen}
            className={`fixed bottom-[72px] right-3 w-56 max-w-[calc(100vw-24px)] bg-[#FFFAED]/95 backdrop-blur-lg border border-[#E9D4AE] rounded-2xl shadow-elevated p-1.5 z-50 origin-bottom-right transition-all duration-150 ease-out motion-reduce:transition-none ${
              moreOpen
                ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 scale-95 translate-y-2 pointer-events-none'
            }`}
          >
            <div className="space-y-0.5">
              {moreItems.map(item => {
                const IconComp = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    role="menuitem"
                    onClick={() => setMoreOpen(false)}
                    className={`min-h-[42px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition ${
                      active
                        ? 'bg-[#81ae46]/20 text-[#24420A] font-extrabold'
                        : 'text-[#382820] hover:bg-[#F5E1BA]/70 font-semibold'
                    }`}
                  >
                    <IconComp className="w-4 h-4 text-[#614337] flex-shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}

              <div className="pt-1 mt-1 border-t border-[#E9D4AE]">
                <a
                  href="tel:1962"
                  role="menuitem"
                  onClick={() => setMoreOpen(false)}
                  className="min-h-[42px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-black text-[#922B21] hover:bg-[#FDEDEC] transition"
                >
                  <PhoneCall className="w-4 h-4 text-[#C0392B] flex-shrink-0" />
                  <span className="truncate">{t.callVet}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
