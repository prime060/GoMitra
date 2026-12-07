'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/lib/context/AppContext';
import { Sparkles, BookOpen, Calendar, Users, Home, HeartPulse, Wheat } from 'lucide-react';

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useApp();

  const navItems = [
    {
      href: '/',
      label: t.nav.home,
      icon: Home,
    },
    {
      href: '/cows',
      label: t.nav.cows,
      icon: HeartPulse,
    },
    {
      href: '/surabhi',
      label: t.nav.surabhi,
      icon: Sparkles,
      highlight: true
    },
    {
      href: '/library',
      label: t.nav.library,
      icon: BookOpen,
    },
    {
      href: '/nutrition',
      label: t.nav.nutrition,
      icon: Wheat,
    },
    {
      href: '/calendar',
      label: t.nav.calendar,
      icon: Calendar,
    },
    {
      href: '/community',
      label: t.nav.community,
      icon: Users,
    }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#FFFAED]/95 backdrop-blur-md border-t border-[#E9D4AE] shadow-elevated pb-safe">
      <div className="max-w-2xl mx-auto flex items-center justify-around px-1 py-1.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const IconComp = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center min-w-[46px] py-1 px-1 rounded-xl transition-all ${
                item.highlight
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
                  item.highlight
                    ? 'bg-gradient-to-tr from-[#FFBC4C] to-[#D76A2E] text-[#382820] shadow-[0_3px_10px_rgba(215,106,46,0.3)] ring-2 ring-[#FFBC4C]/40'
                    : isActive
                    ? 'bg-[#81ae46]/20 text-[#24420A] border border-[#81ae46]/40'
                    : ''
                }`}
              >
                {IconComp && <IconComp className="w-5 h-5" />}
              </div>
              <span className={`text-[10px] mt-0.5 tracking-tight truncate max-w-[58px] text-center ${
                isActive ? 'font-bold text-[#B85A2B]' : 'text-[#79513A]'
              }`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
