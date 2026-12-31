'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { Cow, Reminder, SupportedLanguage } from '@/lib/types';
import { offlineDB } from '@/lib/offline/db';
import {
  Plus,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  ShieldCheck,
  Pill,
  CalendarHeart,
  Stethoscope,
  HeartHandshake,
  Trash2,
  Edit3,
} from 'lucide-react';

const SEED_REMINDERS_LOCALIZED: Record<
  string,
  {
    cow_name: Record<SupportedLanguage, string>;
    title: Record<SupportedLanguage, string>;
    description: Record<SupportedLanguage, string>;
  }
> = {
  'rem-1': {
    cow_name: { en: 'Gauri', te: 'గౌరి', hi: 'गौरी' },
    title: {
      en: 'Estrus / Heat Observation Cycle (21 Days)',
      te: 'ఎద కాలం పరిశీలన (21 రోజుల చక్రం)',
      hi: 'मद चक्र अवलोकन (21 दिन का चक्र)',
    },
    description: {
      en: 'Examine for clear discharge, standing heat, and restlessness.',
      te: 'స్పష్టమైన స్రావం, నిలబడి ఉండటం మరియు అసౌకర్య లక్షణాలను గమనించండి.',
      hi: 'साफ स्राव, खड़े रहने और बेचैनी के लक्षणों की जांच करें।',
    },
  },
  'rem-2': {
    cow_name: { en: 'Kamadhenu', te: 'కామధేను', hi: 'कामधेनु' },
    title: {
      en: 'Quarterly Deworming Rotation',
      te: 'త్రైమాసిక నట్టల నివారణ చక్రం',
      hi: 'त्रैमासिक कृमिनाशक चक्र',
    },
    description: {
      en: 'Routine internal parasite deworming treatment schedule.',
      te: 'సాధారణ అంతర్గత పరాన్నజీవుల నివారణ చికిత్స సమయం.',
      hi: 'आंतरिक परजीवियों के लिए नियमित कृमिनाशक उपचार।',
    },
  },
  'rem-3': {
    cow_name: { en: 'Gauri', te: 'గౌరి', hi: 'गौरी' },
    title: {
      en: 'Foot-and-Mouth Disease (FMD) Bi-annual Booster',
      te: 'గాలికుంటు వ్యాధి (FMD) అర్ధవార్షిక బూస్టర్ టీకా',
      hi: 'खुरपका-मुंहपका (FMD) अर्धवार्षिक बूस्टर टीका',
    },
    description: {
      en: 'National bi-annual vaccination camp with local dispensary.',
      te: 'స్థానిక పశు వైద్యశాలలో జాతీయ టీకా కార్యక్రమం.',
      hi: 'स्थानीय पशु चिकित्सालय में राष्ट्रीय अर्धवार्षिक टीकाकरण शिविर।',
    },
  },
};

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getCategoryStyle(type: Reminder['reminder_type']) {
  if (type === 'vaccination') {
    return { bg: '#DDECF9', fg: '#23598A', dot: '#3E7EB8', Icon: ShieldCheck, label: 'Vaccination' };
  }
  if (type === 'deworming') {
    return { bg: '#E3EFD8', fg: '#214D3C', dot: '#64835B', Icon: Pill, label: 'Deworming' };
  }
  if (type === 'heat_check') {
    return { bg: '#EEE3FA', fg: '#5E3A8B', dot: '#845EC2', Icon: CalendarHeart, label: 'Heat observation' };
  }
  if (type === 'medication') {
    return { bg: '#F9E0D5', fg: '#9E4826', dot: '#B96942', Icon: Stethoscope, label: 'Veterinary visit' };
  }
  return { bg: '#FCEBC7', fg: '#80570D', dot: '#D99B26', Icon: HeartHandshake, label: 'General care' };
}

const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function ReminderCalendar() {
  const { language, t } = useApp();
  const todayStr = useMemo(() => toDateKey(new Date()), []);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [cows, setCows] = useState<Cow[]>([]);
  const [currentMonth, setCurrentMonth] = useState<Date>(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Modal state (Add / Edit)
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newCowName, setNewCowName] = useState('');
  const [newDate, setNewDate] = useState(todayStr);
  const [newType, setNewType] = useState<Reminder['reminder_type']>('vaccination');
  const [newDesc, setNewDesc] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const [storedRem, storedCows] = await Promise.all([
          offlineDB.reminders.toArray(),
          offlineDB.cows.toArray(),
        ]);
        setCows(storedCows);

        if (storedRem.length > 0) {
          setReminders(storedRem);
        } else {
          const initialReminders: Reminder[] = [
            {
              id: 'rem-1',
              user_id: 'user-demo',
              cow_name: 'Gauri',
              title: SEED_REMINDERS_LOCALIZED['rem-1'].title.en,
              description: SEED_REMINDERS_LOCALIZED['rem-1'].description.en,
              reminder_type: 'heat_check',
              due_date: '2026-11-20',
              is_completed: false,
            },
            {
              id: 'rem-2',
              user_id: 'user-demo',
              cow_name: 'Kamadhenu',
              title: SEED_REMINDERS_LOCALIZED['rem-2'].title.en,
              description: SEED_REMINDERS_LOCALIZED['rem-2'].description.en,
              reminder_type: 'deworming',
              due_date: '2026-11-28',
              is_completed: false,
            },
            {
              id: 'rem-3',
              user_id: 'user-demo',
              cow_name: 'Gauri',
              title: SEED_REMINDERS_LOCALIZED['rem-3'].title.en,
              description: SEED_REMINDERS_LOCALIZED['rem-3'].description.en,
              reminder_type: 'vaccination',
              due_date: '2026-12-01',
              is_completed: false,
            },
          ];
          await offlineDB.reminders.bulkAdd(initialReminders);
          setReminders(initialReminders);
        }
      } catch (err) {
        console.error('Error reading reminders:', err);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    if (!openMenuId) return;
    const close = () => setOpenMenuId(null);
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, [openMenuId]);

  const getReminderDisplay = (rem: Reminder) => {
    const seeded = SEED_REMINDERS_LOCALIZED[rem.id];
    if (seeded) {
      return {
        cowName: seeded.cow_name[language],
        title: seeded.title[language],
        description: seeded.description[language],
      };
    }
    return {
      cowName:
        language === 'te'
          ? rem.cow_name_te || rem.cow_name
          : language === 'hi'
          ? rem.cow_name_hi || rem.cow_name
          : rem.cow_name_en || rem.cow_name,
      title:
        language === 'te'
          ? rem.title_te || rem.title
          : language === 'hi'
          ? rem.title_hi || rem.title
          : rem.title_en || rem.title,
      description:
        language === 'te'
          ? rem.description_te || rem.description
          : language === 'hi'
          ? rem.description_hi || rem.description
          : rem.description_en || rem.description,
    };
  };

  const getCowPhoto = (cowName?: string): string | null => {
    if (!cowName) return null;
    const lower = cowName.toLowerCase();
    const match = cows.find(
      c =>
        c.name.toLowerCase() === lower ||
        (c.name_en && c.name_en.toLowerCase() === lower) ||
        (c.name_te && c.name_te === cowName) ||
        (c.name_hi && c.name_hi === cowName)
    );
    if (match?.photo_url && match.photo_url !== '/images/logo.png') return match.photo_url;
    if (lower.includes('gauri') || cowName === 'గౌరి' || cowName === 'गौरी') return '/images/cows/gauri.jpg';
    if (lower.includes('kamadhenu') || cowName === 'కామధేను' || cowName === 'कामधेनु') return '/images/cows/kamadhenu.jpg';
    return null;
  };

  // Proper 7-column Monday-first month grid
  const calendarCells = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startWeekday = (firstDay.getDay() + 6) % 7; // Mon=0 .. Sun=6
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: { dateStr: string; dayNum: number; inMonth: boolean }[] = [];

    const prevMonthLast = new Date(year, month, 0).getDate();
    for (let i = startWeekday - 1; i >= 0; i--) {
      const d = new Date(year, month - 1, prevMonthLast - i);
      cells.push({ dateStr: toDateKey(d), dayNum: d.getDate(), inMonth: false });
    }
    for (let dNum = 1; dNum <= daysInMonth; dNum++) {
      const d = new Date(year, month, dNum);
      cells.push({ dateStr: toDateKey(d), dayNum: dNum, inMonth: true });
    }
    while (cells.length % 7 !== 0) {
      const nextIndex = cells.length - (startWeekday + daysInMonth) + 1;
      const d = new Date(year, month + 1, nextIndex);
      cells.push({ dateStr: toDateKey(d), dayNum: d.getDate(), inMonth: false });
    }
    return cells;
  }, [currentMonth]);

  const monthLabel = currentMonth.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const handleToggleComplete = async (id: string, current: boolean) => {
    await offlineDB.reminders.update(id, { is_completed: !current });
    setReminders(prev => prev.map(r => (r.id === id ? { ...r, is_completed: !current } : r)));
  };

  const handleDeleteReminder = async (id: string) => {
    await offlineDB.reminders.delete(id);
    setReminders(prev => prev.filter(r => r.id !== id));
    setOpenMenuId(null);
  };

  const openCreateModal = () => {
    setEditingId(null);
    setNewTitle('');
    setNewCowName('');
    setNewDate(selectedDate || todayStr);
    setNewType('vaccination');
    setNewDesc('');
    setShowModal(true);
  };

  const openEditModal = (rem: Reminder) => {
    setEditingId(rem.id);
    setNewTitle(rem.title);
    setNewCowName(rem.cow_name || '');
    setNewDate(rem.due_date);
    setNewType(rem.reminder_type);
    setNewDesc(rem.description || '');
    setOpenMenuId(null);
    setShowModal(true);
  };

  const handleSaveReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDate) return;

    if (editingId) {
      const updates: Partial<Reminder> = {
        cow_name: newCowName.trim() || 'Gauri',
        title: newTitle.trim(),
        description: newDesc.trim(),
        reminder_type: newType,
        due_date: newDate,
      };
      await offlineDB.reminders.update(editingId, updates);
      setReminders(prev => prev.map(r => (r.id === editingId ? { ...r, ...updates } : r)));
    } else {
      const newRem: Reminder = {
        id: `rem-${Date.now()}`,
        user_id: 'user-demo',
        cow_name: newCowName.trim() || 'Gauri',
        title: newTitle.trim(),
        description: newDesc.trim(),
        reminder_type: newType,
        due_date: newDate,
        is_completed: false,
        source_language: language,
      };
      await offlineDB.reminders.add(newRem);
      setReminders(prev => [newRem, ...prev]);
    }
    setShowModal(false);
  };

  const visibleReminders = selectedDate
    ? reminders.filter(r => r.due_date === selectedDate)
    : reminders;

  const grouped = useMemo(() => {
    const overdue: Reminder[] = [];
    const today: Reminder[] = [];
    const upcoming: Reminder[] = [];
    const completed: Reminder[] = [];

    for (const r of visibleReminders) {
      if (r.is_completed) completed.push(r);
      else if (r.due_date < todayStr) overdue.push(r);
      else if (r.due_date === todayStr) today.push(r);
      else upcoming.push(r);
    }

    const byDateAsc = (a: Reminder, b: Reminder) => a.due_date.localeCompare(b.due_date);
    overdue.sort(byDateAsc);
    today.sort(byDateAsc);
    upcoming.sort(byDateAsc);
    completed.sort((a, b) => b.due_date.localeCompare(a.due_date));

    return [
      { key: 'overdue', title: 'Overdue', items: overdue, tone: 'text-[#B84035]' },
      { key: 'today', title: 'Today', items: today, tone: 'text-[#214D3C]' },
      { key: 'upcoming', title: 'Upcoming', items: upcoming, tone: 'text-[#30271F]' },
      { key: 'completed', title: 'Completed', items: completed, tone: 'text-[#70685E]' },
    ].filter(g => g.items.length > 0);
  }, [visibleReminders, todayStr]);

  return (
    <div className="gm-page-enter w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-6 pb-28 md:pb-10 space-y-5">
      {/* Compact Header with 110px calendar calf spot illustration (no large hero banner) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="flex items-center gap-4">
          <img
            src="/images/redesign/calendar-calf.jpg"
            alt="Small calf looking toward a wooden calendar"
            className="w-[88px] sm:w-[110px] h-[88px] sm:h-[110px] object-contain flex-shrink-0 mix-blend-multiply"
          />
          <div className="space-y-1">
            <h1 className="gm-page-title">Care Calendar</h1>
            <p className="text-[15px] font-medium text-[#70685E]">
              Your cattle&apos;s upcoming care and activities.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="h-12 px-5 rounded-[14px] bg-[#214D3C] hover:bg-[#173B2E] text-white text-[15px] font-semibold inline-flex items-center justify-center gap-2 shadow-sm gm-btn-press w-fit flex-shrink-0"
        >
          <Plus className="w-[21px] h-[21px]" strokeWidth={1.8} />
          <span>Create Reminder</span>
        </button>
      </div>

      {/* 40% Monthly Calendar / 60% Upcoming Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,40%)_minmax(0,60%)] gap-5 items-start">
        {/* Monthly 7-column Calendar (40%) */}
        <div className="gm-card p-6 space-y-4 lg:sticky lg:top-[92px]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="gm-section-title">{monthLabel}</h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const n = new Date();
                  setCurrentMonth(new Date(n.getFullYear(), n.getMonth(), 1));
                  setSelectedDate(todayStr);
                }}
                className="px-2.5 h-8 rounded-[10px] bg-[#E9F0E1] text-[#214D3C] text-[12px] font-semibold gm-btn-press"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))}
                aria-label="Previous month"
                className="w-8 h-8 rounded-[10px] border border-[#E7E0D3] flex items-center justify-center text-[#30271F] hover:bg-[#FAF7EF] gm-btn-press"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.8} />
              </button>
              <button
                type="button"
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))}
                aria-label="Next month"
                className="w-8 h-8 rounded-[10px] border border-[#E7E0D3] flex items-center justify-center text-[#30271F] hover:bg-[#FAF7EF] gm-btn-press"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAY_HEADERS.map(day => (
              <div
                key={day}
                className="text-[12px] font-semibold text-[#70685E] py-1"
              >
                {day}
              </div>
            ))}

            {calendarCells.map(cell => {
              const isToday = cell.dateStr === todayStr;
              const isSelected = selectedDate === cell.dateStr;
              const dayEvents = reminders.filter(r => r.due_date === cell.dateStr);

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(isSelected ? null : cell.dateStr)}
                  className={`h-11 rounded-[12px] flex flex-col items-center justify-center gap-0.5 text-[14px] transition gm-btn-press ${
                    isSelected
                      ? 'bg-[#E9F0E1] text-[#214D3C] font-bold'
                      : cell.inMonth
                      ? 'text-[#30271F] hover:bg-[#FAF7EF] font-medium'
                      : 'text-[#B5ADA1] font-normal'
                  }`}
                >
                  <span
                    className={`w-7 h-7 flex items-center justify-center rounded-full leading-none ${
                      isToday ? 'bg-[#214D3C] text-white font-bold' : ''
                    }`}
                  >
                    {cell.dayNum}
                  </span>
                  <div className="flex items-center justify-center gap-1 h-1.5">
                    {dayEvents.slice(0, 3).map(ev => (
                      <span
                        key={ev.id}
                        className="w-1.5 h-1.5 rounded-full"
                        style={{
                          backgroundColor: ev.is_completed ? '#B9C9A8' : getCategoryStyle(ev.reminder_type).dot,
                        }}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {selectedDate && (
            <div className="pt-2 border-t border-[#E7E0D3] flex items-center justify-between text-[13px]">
              <span className="font-medium text-[#70685E]">
                Showing: <strong className="text-[#30271F]">{selectedDate}</strong>
              </span>
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="font-semibold text-[#214D3C] hover:underline"
              >
                Show all dates
              </button>
            </div>
          )}
        </div>

        {/* Grouped Upcoming Activities (60%) */}
        <div className="space-y-5">
          {grouped.length === 0 ? (
            <div className="gm-card p-8 flex flex-col sm:flex-row items-center justify-center gap-5 text-center sm:text-left">
              <img
                src="/images/redesign/resting-calf.jpg"
                alt="Resting Indian calf"
                className="w-[105px] h-[105px] object-contain mix-blend-multiply flex-shrink-0"
              />
              <div className="space-y-1">
                <p className="text-[17px] font-semibold text-[#30271F]">
                  Nothing scheduled for this day.
                </p>
                <p className="text-[14px] text-[#70685E]">
                  {selectedDate ? 'Pick another date or create a new reminder.' : 'Use Create Reminder to schedule vaccinations or care.'}
                </p>
              </div>
            </div>
          ) : (
            grouped.map(section => (
              <section key={section.key} className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h3 className={`gm-section-title ${section.tone}`}>{section.title}</h3>
                  <span className="text-[13px] font-semibold text-[#70685E]">
                    {section.items.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {section.items.map(rem => {
                    const display = getReminderDisplay(rem);
                    const cat = getCategoryStyle(rem.reminder_type);
                    const CatIcon = cat.Icon;
                    const photo = getCowPhoto(rem.cow_name);
                    const isDone = rem.is_completed;

                    return (
                      <div
                        key={rem.id}
                        className={`gm-card gm-card-interactive p-4 flex items-center gap-4 ${
                          isDone ? 'opacity-70' : ''
                        }`}
                      >
                        {/* 56px Circular Cattle Photo */}
                        <div className="relative w-14 h-14 flex-shrink-0">
                          {photo ? (
                            <img
                              src={photo}
                              alt={display.cowName || 'Cow'}
                              className="w-14 h-14 rounded-full object-cover border border-[#E7E0D3]"
                            />
                          ) : (
                            <div
                              className="w-14 h-14 rounded-full flex items-center justify-center border border-[#E7E0D3]"
                              style={{ backgroundColor: cat.bg, color: cat.fg }}
                            >
                              <CatIcon className="w-[22px] h-[22px]" strokeWidth={1.8} />
                            </div>
                          )}
                          <span
                            className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full flex items-center justify-center border-2 border-[#FFFEFA]"
                            style={{ backgroundColor: cat.bg, color: cat.fg }}
                            title={cat.label}
                          >
                            <CatIcon className="w-3 h-3" strokeWidth={2} />
                          </span>
                        </div>

                        {/* Center Details */}
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <h4
                            className={`text-[16px] font-bold leading-snug ${
                              isDone ? 'line-through text-[#70685E]' : 'text-[#30271F]'
                            }`}
                          >
                            {display.title}
                          </h4>
                          <p className="text-[14px] font-medium text-[#70685E]">
                            {display.cowName ? `${display.cowName} • ` : ''}
                            {rem.due_date}
                          </p>
                        </div>

                        {/* Right Actions: Mark Complete + 3-dot Menu */}
                        <div className="relative flex items-center gap-1.5 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleComplete(rem.id, rem.is_completed)}
                            aria-label={isDone ? 'Mark pending' : 'Mark complete'}
                            title={isDone ? 'Mark pending' : 'Mark complete'}
                            className={`w-10 h-10 rounded-full border flex items-center justify-center gm-btn-press ${
                              isDone
                                ? 'bg-[#214D3C] border-[#214D3C] text-white'
                                : 'bg-[#FFFEFA] border-[#D8CEBC] text-[#70685E] hover:border-[#214D3C] hover:text-[#214D3C]'
                            }`}
                          >
                            <Check
                              className={`w-5 h-5 ${isDone ? 'gm-check-pop' : ''}`}
                              strokeWidth={2.2}
                            />
                          </button>

                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              setOpenMenuId(openMenuId === rem.id ? null : rem.id);
                            }}
                            aria-label="Reminder options"
                            className="w-9 h-9 rounded-full hover:bg-[#FAF7EF] text-[#70685E] flex items-center justify-center"
                          >
                            <MoreVertical className="w-[19px] h-[19px]" strokeWidth={1.8} />
                          </button>

                          {openMenuId === rem.id && (
                            <div
                              onClick={e => e.stopPropagation()}
                              className="absolute right-0 top-11 z-30 w-40 rounded-[14px] bg-[#FFFEFA] border border-[#E7E0D3] shadow-lg p-1.5 space-y-0.5"
                            >
                              <button
                                type="button"
                                onClick={() => openEditModal(rem)}
                                className="w-full px-3 py-2 rounded-[10px] text-[13px] font-semibold text-[#30271F] hover:bg-[#FAF7EF] flex items-center gap-2"
                              >
                                <Edit3 className="w-4 h-4 text-[#64835B]" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteReminder(rem.id)}
                                className="w-full px-3 py-2 rounded-[10px] text-[13px] font-semibold text-[#B84035] hover:bg-[#FDF1EF] flex items-center gap-2"
                              >
                                <Trash2 className="w-4 h-4" />
                                <span>Delete</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      </div>

      {/* Add / Edit Reminder Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-[#30271F]/45 flex items-center justify-center p-4">
          <div className="gm-modal-enter bg-[#FFFEFA] rounded-[22px] max-w-md w-full p-6 space-y-4 shadow-2xl border border-[#E7E0D3]">
            <div className="flex items-center justify-between border-b border-[#E7E0D3] pb-3">
              <h3 className="gm-section-title">{editingId ? 'Edit Reminder' : 'Create Reminder'}</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-[#70685E] hover:text-[#30271F]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveReminder} className="space-y-3.5 text-[14px]">
              <div>
                <label className="font-semibold text-[#30271F] block mb-1">
                  {t.calendar.modal.cattleLabel}
                </label>
                <input
                  type="text"
                  required
                  value={newCowName}
                  onChange={e => setNewCowName(e.target.value)}
                  placeholder={t.calendar.modal.cattlePlaceholder}
                  className="w-full px-3.5 py-2.5 border border-[#E7E0D3] rounded-[12px] bg-[#FAF7EF] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#30271F] block mb-1">
                  {t.calendar.modal.titleLabel}
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder={t.calendar.modal.titlePlaceholder}
                  className="w-full px-3.5 py-2.5 border border-[#E7E0D3] rounded-[12px] bg-[#FAF7EF] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#30271F] block mb-1">
                  {t.calendar.modal.categoryLabel}
                </label>
                <select
                  value={newType}
                  onChange={e => setNewType(e.target.value as Reminder['reminder_type'])}
                  className="w-full px-3 py-2.5 border border-[#E7E0D3] rounded-[12px] bg-[#FAF7EF] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
                >
                  <option value="vaccination">Vaccination</option>
                  <option value="deworming">Deworming</option>
                  <option value="heat_check">Heat observation</option>
                  <option value="medication">Veterinary visit</option>
                  <option value="custom">General care</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#30271F] block mb-1">
                  {t.calendar.modal.dateLabel}
                </label>
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={e => setNewDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#E7E0D3] rounded-[12px] bg-[#FAF7EF] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 h-11 bg-[#FAF7EF] text-[#70685E] font-semibold rounded-[12px] border border-[#E7E0D3] gm-btn-press"
                >
                  {t.actions.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 h-11 bg-[#214D3C] hover:bg-[#173B2E] text-white font-semibold rounded-[12px] gm-btn-press"
                >
                  {t.actions.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
