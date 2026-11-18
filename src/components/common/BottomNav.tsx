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
      label: 'Surabhi',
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
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#143823]/95 backdrop-blur-md border-t border-[#D4A346]/40 shadow-elevated pb-safe">
      <div className="max-w-4xl mx-auto flex items-center justify-around px-1 py-1.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const IconComp = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center min-w-[46px] py-1 px-1 rounded-2xl transition-all ${
                item.highlight
                  ? isActive
                    ? 'text-[#FEE5A5] font-extrabold'
                    : 'text-[#E5B85C] font-bold'
                  : isActive
                  ? 'text-[#FEE5A5] font-bold'
                  : 'text-[#9EBAA5] hover:text-[#FFFFFF] font-medium'
              }`}
            >
              <div
                className={`p-1.5 rounded-2xl transition ${
                  item.highlight
                    ? 'bg-gradient-to-br from-[#E5B85C] to-[#D4A346] text-[#11341C] shadow-gold ring-2 ring-[#FEE5A5]/40'
                    : isActive
                    ? 'bg-[#1E4D2B] text-[#FEE5A5] border border-[#D4A346]/40'
                    : ''
                }`}
              >
                {IconComp && <IconComp className="w-5 h-5" />}
              </div>
              <span className={`text-[10px] mt-0.5 tracking-tight truncate max-w-[58px] text-center ${
                isActive ? 'font-bold text-[#FEE5A5]' : 'text-[#9EBAA5]'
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
