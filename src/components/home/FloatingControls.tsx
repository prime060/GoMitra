'use client';

import React from 'react';
import Link from 'next/link';
import {
  Bell,
  BookOpen,
  SlidersHorizontal,
  Tag,
  WifiOff,
  Home,
  Users,
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { ActiveHomePopover } from './HomePopovers';

interface FloatingControlsProps {
  activePopover: ActiveHomePopover;
  onTogglePopover: (target: Exclude<ActiveHomePopover, 'none'>) => void;
  pendingReminderCount: number;
  cowCount: number;
  labelsVisible: boolean;
  onToggleLabels: () => void;
}

export function FloatingControls({
  activePopover,
  onTogglePopover,
  pendingReminderCount,
  cowCount,
  labelsVisible,
  onToggleLabels,
}: FloatingControlsProps) {
  const { t, isOnline } = useApp();

  const pillSurface =
    'bg-[#FFFAED]/90 backdrop-blur-md border border-[#E9D4AE] text-[#382820] shadow-card hover:bg-[#FFFAED] transition-all';

  return (
    <>
      {/* TOP BAR: Transparent bold Brand left, Care Guide + Bell + Settings right */}
      <div className="fixed top-0 left-0 right-0 z-40 pointer-events-none px-3 sm:px-6 pt-3 sm:pt-4 flex items-start justify-between gap-2">
        {/* Top-left transparent bold GoMitra brand emblem (no card, no border, no subtitle) */}
        <div className="pointer-events-auto flex flex-col items-start gap-1.5">
          <div className="flex items-center gap-2.5 sm:gap-3.5 select-none">
            <img
              src="/images/logo.png"
              alt="GoMitra"
              className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 object-contain flex-shrink-0 drop-shadow-[0_4px_10px_rgba(56,40,32,0.28)]"
            />
            <span
              className="font-serif font-black text-2xl sm:text-3xl md:text-4xl text-[#382820] tracking-tight leading-none"
              style={{
                textShadow:
                  '0 2px 10px rgba(255, 250, 237, 0.92), 0 1px 3px rgba(56, 40, 32, 0.22)',
              }}
            >
              {t.appTitle}
            </span>
          </div>

          {!isOnline && (
            <div className="hidden sm:inline-flex items-center gap-1.5 bg-[#D76A2E]/95 text-white px-2.5 py-1 rounded-2xl text-[11px] font-bold shadow-card">
              <WifiOff className="w-3.5 h-3.5" />
              <span>{t.actions.offlineMode}</span>
            </div>
          )}
        </div>

        {/* Top-right floating minimal utility cluster (unchanged) */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 pt-1 sm:pt-2">
          {/* Contextual Care Guide Link */}
          <Link
            href="/library"
            className={`${pillSurface} hidden sm:inline-flex min-h-[44px] items-center gap-2 px-3.5 rounded-2xl text-xs font-extrabold hover:border-[#81ae46]`}
            title={t.homeScene.careGuideLink}
          >
            <BookOpen className="w-4 h-4 text-[#3B5E1A]" />
            <span className="hidden md:inline">{t.homeScene.careGuideLink}</span>
          </Link>

          {/* Notification Bell -> Reminders */}
          <button
            type="button"
            onClick={() => onTogglePopover('bell')}
            aria-label={
              pendingReminderCount > 0
                ? `${t.homeScene.remindersLabel} — ${pendingReminderCount} ${t.homeScene.pendingSuffix}`
                : t.homeScene.remindersLabel
            }
            aria-expanded={activePopover === 'bell'}
            className={`${pillSurface} relative min-h-[44px] min-w-[44px] px-3 rounded-2xl inline-flex items-center justify-center gap-1.5 ${
              activePopover === 'bell' ? 'ring-2 ring-[#FFBC4C] border-[#D89B42]' : ''
            }`}
          >
            <Bell className="w-4 h-4 text-[#B85A2B]" />
            {pendingReminderCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C0392B] text-white text-[10px] font-black flex items-center justify-center shadow-sm">
                {pendingReminderCount > 9 ? '9+' : pendingReminderCount}
              </span>
            )}
          </button>

          {/* Common Floating Settings Control (Language + Text Size) */}
          <button
            type="button"
            onClick={() => onTogglePopover('settings')}
            aria-label={t.homeScene.settingsLabel}
            aria-expanded={activePopover === 'settings'}
            className={`${pillSurface} min-h-[44px] min-w-[44px] px-3 rounded-2xl inline-flex items-center justify-center gap-1.5 text-xs font-extrabold ${
              activePopover === 'settings' ? 'ring-2 ring-[#FFBC4C] border-[#D89B42]' : ''
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 text-[#614337]" />
            <span className="hidden md:inline">{t.homeScene.settingsLabel}</span>
          </button>
        </div>
      </div>

      {/* BOTTOM RIGHT: Desktop subtle label visibility toggle (Review & Audit, AI Quality Lab & 1962 hidden on homepage only) */}
      <div className="hidden md:flex fixed bottom-4 right-5 z-30 pointer-events-none items-center justify-end">
        <button
          type="button"
          onClick={onToggleLabels}
          aria-pressed={labelsVisible}
          aria-label={t.homeScene.labelsToggleAria}
          className={`${pillSurface} pointer-events-auto min-h-[44px] inline-flex items-center gap-2 px-3.5 rounded-2xl text-xs font-extrabold`}
        >
          <Tag className={`w-4 h-4 ${labelsVisible ? 'text-[#3B5E1A]' : 'text-[#79513A]'}`} />
          <span>{labelsVisible ? t.homeScene.labelsOff : t.homeScene.labelsOn}</span>
        </button>
      </div>

      {/* MOBILE / PORTRAIT TABLET DOCK: Off-center buildings + Care Guide (3 balanced items, zero edge clipping) */}
      <div className="md:hidden fixed bottom-3 left-3 right-3 z-30 flex items-center justify-center">
        <div className="w-full max-w-sm bg-[#FFFAED]/95 backdrop-blur-md border border-[#E9D4AE] rounded-2xl shadow-elevated p-1.5 grid grid-cols-3 gap-1">
          <Link
            href="/cows"
            className="min-h-[48px] flex flex-col items-center justify-center rounded-xl hover:bg-[#F5E1BA] text-[#382820] px-1 transition relative"
          >
            <Home className="w-4 h-4 text-[#B85A2B]" />
            <span className="text-[10px] font-bold truncate max-w-full mt-0.5">
              {t.homeScene.hotspots.cows.title}
            </span>
            {cowCount > 0 && (
              <span className="absolute top-1 right-2 text-[9px] font-black px-1 rounded-full bg-[#81ae46]/25 text-[#24420A]">
                {cowCount}
              </span>
            )}
          </Link>

          <Link
            href="/community"
            className="min-h-[48px] flex flex-col items-center justify-center rounded-xl hover:bg-[#F5E1BA] text-[#382820] px-1 transition"
          >
            <Users className="w-4 h-4 text-[#614337]" />
            <span className="text-[10px] font-bold truncate max-w-full mt-0.5">
              {t.nav.community}
            </span>
          </Link>

          <Link
            href="/library"
            className="min-h-[48px] flex flex-col items-center justify-center rounded-xl hover:bg-[#F5E1BA] text-[#382820] px-1 transition"
          >
            <BookOpen className="w-4 h-4 text-[#3B5E1A]" />
            <span className="text-[10px] font-bold truncate max-w-full mt-0.5">
              {t.homeScene.careGuideLink}
            </span>
          </Link>
        </div>
      </div>
    </>
  );
}
