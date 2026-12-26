'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, Calendar, ArrowRight, X } from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { offlineDB } from '@/lib/offline/db';
import { Reminder } from '@/lib/types';

interface RemindersBellControlProps {
  /** Optionally pass pre-loaded reminders (avoids duplicate IndexedDB read on homepage) */
  remindersOverride?: Reminder[];
  className?: string;
}

export function RemindersBellControl({
  remindersOverride,
  className = '',
}: RemindersBellControlProps) {
  const { language, t } = useApp();
  const [open, setOpen] = useState(false);
  const [loadedReminders, setLoadedReminders] = useState<Reminder[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Load real pending reminders from IndexedDB when not provided by parent
  useEffect(() => {
    if (remindersOverride) return;
    let mounted = true;
    offlineDB.reminders
      .toArray()
      .then(list => {
        if (!mounted) return;
        const pending = list
          .filter(r => !r.is_completed)
          .sort((a, b) => a.due_date.localeCompare(b.due_date));
        setLoadedReminders(pending);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [remindersOverride, open]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const pendingReminders = remindersOverride ?? loadedReminders;

  const getReminderTitle = (r: Reminder) =>
    language === 'te' ? r.title_te || r.title : language === 'hi' ? r.title_hi || r.title : r.title_en || r.title;

  const getReminderCow = (r: Reminder) =>
    language === 'te'
      ? r.cow_name_te || r.cow_name
      : language === 'hi'
      ? r.cow_name_hi || r.cow_name
      : r.cow_name_en || r.cow_name;

  return (
    <div ref={containerRef} className="relative inline-flex">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={
          pendingReminders.length > 0
            ? `${t.homeScene.remindersLabel} — ${pendingReminders.length} ${t.homeScene.pendingSuffix}`
            : t.homeScene.remindersLabel
        }
        title={t.homeScene.remindersLabel}
        className={`relative min-h-[40px] min-w-[40px] px-2.5 rounded-2xl inline-flex items-center justify-center bg-[#FFFAED]/95 hover:bg-[#F5E1BA] border border-[#E9D4AE] text-[#382820] shadow-xs transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBC4C] ${
          open ? 'ring-2 ring-[#FFBC4C] border-[#D89B42]' : ''
        } ${className}`}
      >
        <Bell className="w-4 h-4 text-[#B85A2B]" />
        {pendingReminders.length > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C0392B] text-white text-[10px] font-black flex items-center justify-center shadow-sm">
            {pendingReminders.length > 9 ? '9+' : pendingReminders.length}
          </span>
        )}
      </button>

      {/* Animated Reminders Popover */}
      <div
        role="dialog"
        aria-label={t.homeScene.remindersTitle}
        aria-hidden={!open}
        className={`fixed sm:absolute top-[72px] sm:top-[calc(100%+10px)] right-3 sm:right-0 w-[calc(100vw-24px)] sm:w-80 max-w-sm bg-[#FFFAED]/95 backdrop-blur-lg border border-[#E9D4AE] rounded-3xl shadow-elevated p-4 text-[#382820] z-50 origin-top-right transition-all duration-150 ease-out motion-reduce:transition-none ${
          open
            ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
        }`}
      >
        <div className="space-y-3.5">
          <div className="flex items-center justify-between border-b border-[#E9D4AE] pb-2.5">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#B85A2B]" />
              <h2 className="font-extrabold text-sm">{t.homeScene.remindersTitle}</h2>
              {pendingReminders.length > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D76A2E]/15 text-[#B85A2B] border border-[#D76A2E]/30">
                  {pendingReminders.length} {t.homeScene.pendingSuffix}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.homeScene.closeLabel}
              className="p-1.5 rounded-xl hover:bg-[#F5E1BA] text-[#79513A] transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {pendingReminders.length > 0 ? (
            <ul className="space-y-2 max-h-60 overflow-y-auto pr-0.5">
              {pendingReminders.slice(0, 4).map(rem => (
                <li
                  key={rem.id}
                  className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] space-y-0.5"
                >
                  <p className="text-xs font-bold text-[#382820] leading-snug">
                    {getReminderTitle(rem)}
                  </p>
                  <p className="text-[11px] text-[#79513A] font-medium">
                    {getReminderCow(rem) ? `${getReminderCow(rem)} • ` : ''}
                    {t.homeScene.duePrefix}: {rem.due_date.slice(0, 10)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-4 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] text-center space-y-1.5">
              <Calendar className="w-6 h-6 text-[#81ae46] mx-auto" />
              <p className="text-xs font-bold text-[#382820]">
                {t.homeScene.remindersEmptyTitle}
              </p>
              <p className="text-[11px] text-[#79513A] leading-relaxed">
                {t.homeScene.remindersEmptyDesc}
              </p>
            </div>
          )}

          <Link
            href="/calendar"
            onClick={() => setOpen(false)}
            className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] rounded-2xl text-xs font-black shadow-tactile transition"
          >
            <Calendar className="w-4 h-4" />
            <span>{t.homeScene.openCalendar}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
