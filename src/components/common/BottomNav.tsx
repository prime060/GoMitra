'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/lib/context/AppContext';
import { Sparkles, BookOpen, Calendar, Users, Home } from 'lucide-react';

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useApp();

  const navItems = [
    {
      href: '/',
      label: t.nav.home,
      icon: Home,
      isEmoji: false,
    },
    {
      href: '/surabhi',
      label: t.nav.surabhi,
      icon: Sparkles,
      isEmoji: false,
      highlight: true
    },
    {
      href: '/cows',
      label: t.nav.cows,
      emoji: '🐄',
      isEmoji: true,
    },
    {
      href: '/library',
      label: t.nav.library,
      icon: BookOpen,
      isEmoji: false,
    },
    {
      href: '/calendar',
      label: t.nav.calendar,
      icon: Calendar,
      isEmoji: false,
    },
    {
      href: '/community',
      label: t.nav.community,
      icon: Users,
      isEmoji: false,
    }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg pb-safe">
      <div className="max-w-2xl mx-auto flex items-center justify-around px-1 py-1.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const IconComp = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center min-w-[56px] py-1 px-1 rounded-xl transition-all ${
                item.highlight
                  ? isActive
                    ? 'text-emerald-700 font-bold'
                    : 'text-emerald-600 font-semibold'
                  : isActive
                  ? 'text-emerald-700 font-bold'
                  : 'text-gray-500 hover:text-gray-900 font-medium'
              }`}
            >
              <div
                className={`p-1.5 rounded-full ${
                  item.highlight
                    ? 'bg-emerald-600 text-white shadow-md'
                    : isActive
                    ? 'bg-emerald-50 text-emerald-700'
                    : ''
                }`}
              >
                {item.isEmoji ? (
                  <span className="text-lg leading-none inline-block w-5 h-5 text-center">
                    {item.emoji}
                  </span>
                ) : IconComp ? (
                  <IconComp className="w-5 h-5" />
                ) : null}
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight truncate max-w-[64px] text-center">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
