'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/lib/context/AppContext';
import { Sparkles, BookOpen, Calendar, Users, Home, Apple } from 'lucide-react';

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
      emoji: '🐄',
      isEmoji: true,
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
      emoji: '🌾',
      isEmoji: true,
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
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-ivory-50/95 backdrop-blur-md border-t border-earth-200 shadow-elevated pb-safe">
      <div className="max-w-2xl mx-auto flex items-center justify-around px-1 py-1.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const IconComp = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center min-w-[48px] py-1 px-1 rounded-xl transition-all ${
                item.highlight
                  ? isActive
                    ? 'text-nature-800 font-extrabold'
                    : 'text-nature-700 font-bold'
                  : isActive
                  ? 'text-nature-800 font-bold'
                  : 'text-charcoal-500 hover:text-charcoal-800 font-medium'
              }`}
            >
              <div
                className={`p-1.5 rounded-xl transition ${
                  item.highlight
                    ? 'bg-nature-700 text-white shadow-tactile ring-2 ring-nature-400/40'
                    : isActive
                    ? 'bg-nature-100 text-nature-800'
                    : ''
                }`}
              >
                {item.isEmoji ? (
                  <span className="text-base leading-none inline-block w-5 h-5 text-center">
                    {item.emoji}
                  </span>
                ) : IconComp ? (
                  <IconComp className="w-5 h-5" />
                ) : null}
              </div>
              <span className={`text-[10px] mt-0.5 tracking-tight truncate max-w-[58px] text-center ${
                isActive ? 'font-bold' : ''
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
