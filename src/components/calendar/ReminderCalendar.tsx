'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { Reminder, SupportedLanguage } from '@/lib/types';
import { offlineDB } from '@/lib/offline/db';
import {
  Calendar as CalendarIcon, CheckCircle2, Plus, X, Trash2, Filter
} from 'lucide-react';
import { DropdownMenu } from '@/components/common/DropdownMenu';

const SEED_REMINDERS_LOCALIZED: Record<string, {
  cow_name: Record<SupportedLanguage, string>;
  title: Record<SupportedLanguage, string>;
  description: Record<SupportedLanguage, string>;
}> = {
  'rem-1': {
    cow_name: { en: 'Gauri', te: 'గౌరి', hi: 'गौरी' },
    title: {
      en: 'Estrus / Heat Observation Cycle (21 Days)',
      te: 'ఎద కాలం పరిశీలన (21 రోజుల చక్రం)',
      hi: 'मद चक्र अवलोकन (21 दिन का चक्र)'
    },
    description: {
      en: 'Examine for clear discharge, standing heat, and restlessness.',
      te: 'స్పష్టమైన స్రావం, నిలబడి ఉండటం మరియు అసౌకర్య లక్షణాలను గమనించండి.',
      hi: 'साफ स्राव, खड़े रहने और बेचैनी के लक्षणों की जांच करें।'
    }
  },
  'rem-2': {
    cow_name: { en: 'Kamadhenu', te: 'కామధేను', hi: 'कामधेनु' },
    title: {
      en: 'Quarterly Deworming Rotation',
      te: 'త్రైమాసిక నట్టల నివారణ చక్రం',
      hi: 'त्रैमासिक कृमिनाशक चक्र'
    },
    description: {
      en: 'Routine internal parasite deworming treatment schedule.',
      te: 'సాధారణ అంతర్గత పరాన్నజీవుల నివారణ చికిత్స సమయం.',
      hi: 'आंतरिक परजीवियों के लिए नियमित कृमिनाशक उपचार।'
    }
  },
  'rem-3': {
    cow_name: { en: 'Gauri', te: 'గౌరి', hi: 'गौरी' },
    title: {
      en: 'Foot-and-Mouth Disease (FMD) Bi-annual Booster',
      te: 'గాలికుంటు వ్యాధి (FMD) అర్ధవార్షిక బూస్టర్ టీకా',
      hi: 'खुरपका-मुंहपका (FMD) अर्धवार्षिक बूस्टर टीका'
    },
    description: {
      en: 'National bi-annual vaccination camp with local dispensary.',
      te: 'స్థానిక పశు వైద్యశాలలో జాతీయ టీకా కార్యక్రమం.',
      hi: 'स्थानीय पशु चिकित्सालय में राष्ट्रीय अर्धवार्षिक टीकाकरण शिविर।'
    }
  }
};

export function ReminderCalendar() {
  const { language, t } = useApp();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // New Reminder form state
  const [newTitle, setNewTitle] = useState('');
  const [newCowName, setNewCowName] = useState('');
  const [newDate, setNewDate] = useState('2026-12-13');
  const [newType, setNewType] = useState<Reminder['reminder_type']>('vaccination');
  const [newDesc, setNewDesc] = useState('');

  // Calendar strip covering Nov 20 – Dec 19, 2026 with real event dots
  const baseDates = [
    '2026-11-20', '2026-11-28', '2026-12-01',
    '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13',
    '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19',
  ];
  const weekKeys: (keyof typeof t.calendar.weekDays)[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const calendarDays = baseDates.map(dateStr => {
    const d = new Date(`${dateStr}T00:00:00`);
    return {
      day: d.getDate(),
      date: dateStr,
      labelKey: weekKeys[d.getDay()],
      hasEvent: reminders.some(r => r.due_date === dateStr && !r.is_completed),
    };
  });

  useEffect(() => {
    async function loadReminders() {
      try {
        const stored = await offlineDB.reminders.toArray();
        if (stored.length > 0) {
          setReminders(stored);
        } else {
          // Pre-populate national cattle health calendar
          const initialReminders: Reminder[] = [
            {
              id: 'rem-1',
              user_id: 'user-demo',
              cow_name: 'Gauri',
              title: SEED_REMINDERS_LOCALIZED['rem-1'].title.en,
              description: SEED_REMINDERS_LOCALIZED['rem-1'].description.en,
              reminder_type: 'heat_check',
              due_date: '2026-11-20',
              is_completed: false
            },
            {
              id: 'rem-2',
              user_id: 'user-demo',
              cow_name: 'Kamadhenu',
              title: SEED_REMINDERS_LOCALIZED['rem-2'].title.en,
              description: SEED_REMINDERS_LOCALIZED['rem-2'].description.en,
              reminder_type: 'deworming',
              due_date: '2026-11-28',
              is_completed: false
            },
            {
              id: 'rem-3',
              user_id: 'user-demo',
              cow_name: 'Gauri',
              title: SEED_REMINDERS_LOCALIZED['rem-3'].title.en,
              description: SEED_REMINDERS_LOCALIZED['rem-3'].description.en,
              reminder_type: 'vaccination',
              due_date: '2026-12-01',
              is_completed: false
            }
          ];
          await offlineDB.reminders.bulkAdd(initialReminders);
          setReminders(initialReminders);
        }
      } catch (err) {
        console.error("Error reading reminders:", err);
      }
    }
    loadReminders();
  }, []);

  const getReminderDisplay = (rem: Reminder) => {
    const seeded = SEED_REMINDERS_LOCALIZED[rem.id];
    if (seeded) {
      return {
        cowName: seeded.cow_name[language],
        title: seeded.title[language],
        description: seeded.description[language]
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
          : rem.description_en || rem.description
    };
  };

  const handleToggleComplete = async (id: string, current: boolean) => {
    await offlineDB.reminders.update(id, { is_completed: !current });
    setReminders(prev =>
      prev.map(r => (r.id === id ? { ...r, is_completed: !current } : r))
    );
  };

  const handleDeleteReminder = async (id: string) => {
    await offlineDB.reminders.delete(id);
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDate) return;

    const newRem: Reminder = {
      id: `rem-${Date.now()}`,
      user_id: 'user-demo',
      cow_name: newCowName.trim() || (language === 'te' ? 'గౌరి' : language === 'hi' ? 'गौरी' : 'Gauri'),
      title: newTitle.trim(),
      description: newDesc.trim(),
      reminder_type: newType,
      due_date: newDate,
      is_completed: false,
      source_language: language
    };

    await offlineDB.reminders.add(newRem);
    setReminders([newRem, ...reminders]);
    setShowAddModal(false);
    setNewTitle('');
    setNewCowName('');
    setNewDesc('');
  };

  const filteredReminders = reminders.filter(r => {
    if (selectedDate && r.due_date !== selectedDate) return false;
    if (filter === 'pending') return !r.is_completed;
    if (filter === 'completed') return r.is_completed;
    return true;
  });

  return (
    <div className="w-full p-3 sm:p-5 lg:p-6 space-y-5 pb-24 md:pb-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-[#3B5E1A] text-[11px] font-bold uppercase tracking-wider mb-0.5 bg-[#81ae46]/20 px-2.5 py-0.5 rounded-full border border-[#81ae46]/30">
            <CalendarIcon className="w-3.5 h-3.5 text-[#3B5E1A]" />
            <span>{t.sampleDataBadge}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#382820] leading-tight mt-1">
            {t.calendar.title}
          </h2>
          <p className="text-xs text-[#79513A] font-medium">
            {t.calendar.upcoming}
          </p>
        </div>
        <button
          onClick={() => {
            if (selectedDate) setNewDate(selectedDate);
            setShowAddModal(true);
          }}
          className="flex items-center space-x-1.5 bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] px-4 py-2.5 rounded-2xl text-xs font-black shadow-tactile transition touch-target active:scale-95"
        >
          <Plus className="w-4 h-4 text-[#382820]" />
          <span>{t.calendar.addReminder}</span>
        </button>
      </div>

      {/* Desktop 2-Column Split: Calendar Strip Left + Reminders List Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Calendar Strip Header */}
      <div className="lg:col-span-5 bg-[#FFFAED] rounded-3xl p-4 sm:p-5 border border-[#E9D4AE] shadow-card space-y-3 lg:sticky lg:top-[80px]">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="font-extrabold text-sm text-[#382820]">
            {t.calendar.monthHeader}
          </span>
          {selectedDate ? (
            <button
              onClick={() => setSelectedDate(null)}
              className="text-[10px] font-bold text-[#B85A2B] bg-[#F5E1BA] px-2.5 py-0.5 rounded-full border border-[#E9D4AE] hover:bg-[#FFBC4C]"
            >
              {t.calendar.showDateFilterLabel}: {selectedDate} ✕
            </button>
          ) : (
            <span className="text-[10px] font-bold text-[#3B5E1A] bg-[#81ae46]/20 px-2.5 py-0.5 rounded-full border border-[#81ae46]/30">
              {t.calendar.showAllDatesLabel}
            </span>
          )}
        </div>

        {/* Date Picker Grid/Carousel */}
        <div className="flex lg:grid lg:grid-cols-5 gap-2 overflow-x-auto lg:overflow-visible pb-1 no-scrollbar">
          {calendarDays.map(item => {
            const isSelected = selectedDate === item.date;
            return (
              <button
                key={item.date}
                onClick={() => setSelectedDate(isSelected ? null : item.date)}
                className={`flex-shrink-0 w-14 lg:w-full py-2 px-2 rounded-2xl border text-center transition ${
                  isSelected
                    ? 'bg-[#FFBC4C] text-[#382820] border-[#D89B42] shadow-sm font-black'
                    : 'bg-[#FFFDF7] text-[#79513A] border-[#E9D4AE] hover:bg-[#81ae46]/15 hover:border-[#81ae46]'
                }`}
              >
                <div className="text-[9px] uppercase font-bold opacity-80">{t.calendar.weekDays[item.labelKey]}</div>
                <div className="text-sm font-black my-0.5">{item.day}</div>
                <div className="flex justify-center h-2">
                  {item.hasEvent && (
                    <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-[#382820]' : 'bg-[#D76A2E]'}`} />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Column: Filters + Reminders */}
      <div className="lg:col-span-7 space-y-4">
      {/* Clean Filter Dropdown */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <DropdownMenu
          prefix="Filter:"
          label={
            filter === 'all'
              ? t.calendar.filterAll
              : filter === 'pending'
              ? t.calendar.filterPending
              : t.calendar.filterCompleted
          }
          triggerBadge={
            filter === 'all'
              ? reminders.length
              : filter === 'pending'
              ? reminders.filter(r => !r.is_completed).length
              : reminders.filter(r => r.is_completed).length
          }
          icon={Filter}
          align="left"
          menuWidthClass="w-56"
          items={[
            {
              id: 'all',
              label: t.calendar.filterAll,
              badge: reminders.length,
              active: filter === 'all',
              onSelect: () => setFilter('all'),
            },
            {
              id: 'pending',
              label: t.calendar.filterPending,
              badge: reminders.filter(r => !r.is_completed).length,
              active: filter === 'pending',
              onSelect: () => setFilter('pending'),
            },
            {
              id: 'completed',
              label: t.calendar.filterCompleted,
              badge: reminders.filter(r => r.is_completed).length,
              active: filter === 'completed',
              onSelect: () => setFilter('completed'),
            },
          ]}
        />
        <span className="text-[11px] font-bold text-[#79513A]">
          {filteredReminders.length} {t.homeScene.cowsCountSuffix}
        </span>
      </div>

      {/* Reminders List */}
      <div className="space-y-3">
        {filteredReminders.length === 0 ? (
          <div className="bg-[#FFFAED] border border-dashed border-[#E9D4AE] rounded-3xl p-6 text-center text-xs text-[#79513A] space-y-2">
            <p>{t.calendar.noRemindersOnDate}</p>
            {selectedDate && (
              <button
                onClick={() => setSelectedDate(null)}
                className="text-xs font-bold text-[#B85A2B] underline"
              >
                {t.calendar.showAllDatesLabel}
              </button>
            )}
          </div>
        ) : (
        filteredReminders.map(rem => {
          const isDone = rem.is_completed;
          const display = getReminderDisplay(rem);
          const typeLabel = t.calendar.types[rem.reminder_type] || rem.reminder_type;

          return (
            <div
              key={rem.id}
              className={`p-4 rounded-3xl border transition shadow-card flex items-start justify-between ${
                isDone
                  ? 'bg-[#FFFAED]/60 border-[#E9D4AE] opacity-60'
                  : 'bg-[#FFFAED] border-[#E9D4AE] hover:border-[#D76A2E]'
              }`}
            >
              <div className="space-y-1.5 pr-3">
                <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                  <span
                    className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
                      rem.reminder_type === 'vaccination'
                        ? 'bg-[#E3F2FD] text-[#0D47A1] border border-[#BBDEFB]'
                        : rem.reminder_type === 'deworming'
                        ? 'bg-[#81ae46]/20 text-[#3B5E1A] border border-[#81ae46]/30'
                        : rem.reminder_type === 'heat_check'
                        ? 'bg-[#F3E5F5] text-[#4A148C] border border-[#E1BEE7]'
                        : 'bg-[#F5E1BA] text-[#79513A] border border-[#E9D4AE]'
                    }`}
                  >
                    {typeLabel}
                  </span>
                  {display.cowName && (
                    <span className="text-xs font-bold text-[#382820]">
                      {display.cowName}
                    </span>
                  )}
                  {rem.source_language && rem.source_language !== language && (
                    <span className="text-[9px] font-bold text-[#79513A] bg-[#F5E1BA] border border-[#E9D4AE] px-1.5 py-0.5 rounded-md">
                      {t.originalLanguageTag}: {t.languageNames[rem.source_language]}
                    </span>
                  )}
                </div>

                <h3 className={`font-black text-sm leading-snug ${isDone ? 'line-through text-[#9E8268]' : 'text-[#382820]'}`}>
                  {display.title}
                </h3>

                {display.description && (
                  <p className="text-xs text-[#79513A] leading-relaxed font-medium">{display.description}</p>
                )}

                <div className="flex items-center space-x-1.5 text-xs text-[#B85A2B] font-bold pt-1">
                  <CalendarIcon className="w-3.5 h-3.5 text-[#B85A2B]" />
                  <span>{t.calendar.scheduledPrefix} {rem.due_date}</span>
                </div>
              </div>

              <div className="flex items-center space-x-1 flex-shrink-0">
                <button
                  onClick={() => handleToggleComplete(rem.id, rem.is_completed)}
                  className={`p-2.5 rounded-2xl transition touch-target ${
                    isDone
                      ? 'text-[#2E7D32] bg-[#E2F0E6]'
                      : 'text-[#9E8268] hover:text-[#3B5E1A] hover:bg-[#81ae46]/20'
                  }`}
                  title={t.calendar.toggleCompletionTooltip}
                >
                  <CheckCircle2 className="w-6 h-6" />
                </button>
                <button
                  onClick={() => handleDeleteReminder(rem.id)}
                  className="p-2 rounded-2xl text-[#9E8268] hover:text-[#C0392B] hover:bg-[#FDEDEC] transition"
                  title={t.calendar.deleteReminderTooltip}
                  aria-label={t.calendar.deleteReminderTooltip}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })
        )}
      </div>
      </div>
      </div>

      {/* Add Reminder Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFFAED] rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-elevated border border-[#E9D4AE] text-xs">
            <div className="flex items-center justify-between border-b border-[#E9D4AE] pb-2.5">
              <h3 className="font-extrabold text-base text-[#382820]">{t.calendar.addReminder}</h3>
              <button onClick={() => setShowAddModal(false)} className="text-[#79513A] hover:text-[#382820]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddReminder} className="space-y-3">
              <div>
                <label className="font-bold text-[#382820] block mb-1">{t.calendar.modal.cattleLabel}</label>
                <input
                  type="text"
                  required
                  value={newCowName}
                  onChange={(e) => setNewCowName(e.target.value)}
                  placeholder={t.calendar.modal.cattlePlaceholder}
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-[#FFFDF7] border-[#E9D4AE] focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] text-[#382820]"
                />
              </div>

              <div>
                <label className="font-bold text-[#382820] block mb-1">{t.calendar.modal.titleLabel}</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={t.calendar.modal.titlePlaceholder}
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-[#FFFDF7] border-[#E9D4AE] focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] text-[#382820]"
                />
              </div>

              <div>
                <label className="font-bold text-[#382820] block mb-1">{t.calendar.modal.categoryLabel}</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-[#FFFDF7] border-[#E9D4AE] focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] text-[#382820]"
                >
                  <option value="vaccination">{t.calendar.types.vaccination}</option>
                  <option value="deworming">{t.calendar.types.deworming}</option>
                  <option value="heat_check">{t.calendar.types.heat_check}</option>
                  <option value="calving_due">{t.calendar.types.calving_due}</option>
                  <option value="medication">{t.calendar.types.medication}</option>
                  <option value="custom">{t.calendar.types.custom}</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-[#382820] block mb-1">{t.calendar.modal.dateLabel}</label>
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-[#FFFDF7] border-[#E9D4AE] focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] font-mono text-[#382820]"
                />
              </div>

              <div className="pt-2 flex space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 bg-[#F5E1BA] text-[#79513A] font-bold rounded-2xl border border-[#E9D4AE]"
                >
                  {t.actions.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#B85A2B] hover:bg-[#9E4920] text-white font-bold rounded-2xl shadow-[0_3px_0_0_#79513A] transition active:scale-95"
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
