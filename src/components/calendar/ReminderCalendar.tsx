'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { Reminder, SupportedLanguage } from '@/lib/types';
import { offlineDB } from '@/lib/offline/db';
import { 
  Calendar as CalendarIcon, CheckCircle2, Plus, X
} from 'lucide-react';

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
  const [selectedDate, setSelectedDate] = useState<string>('2026-11-20');

  // New Reminder form state
  const [newTitle, setNewTitle] = useState('');
  const [newCowName, setNewCowName] = useState('');
  const [newDate, setNewDate] = useState('2026-11-25');
  const [newType, setNewType] = useState<Reminder['reminder_type']>('vaccination');
  const [newDesc, setNewDesc] = useState('');

  // Sample calendar days (November 2026)
  const calendarDays: { day: number; date: string; labelKey: keyof typeof t.calendar.weekDays; hasEvent?: boolean }[] = [
    { day: 16, date: '2026-11-16', labelKey: 'Mon' },
    { day: 17, date: '2026-11-17', labelKey: 'Tue' },
    { day: 18, date: '2026-11-18', labelKey: 'Wed' },
    { day: 19, date: '2026-11-19', labelKey: 'Thu' },
    { day: 20, date: '2026-11-20', labelKey: 'Fri', hasEvent: true },
    { day: 21, date: '2026-11-21', labelKey: 'Sat' },
    { day: 22, date: '2026-11-22', labelKey: 'Sun' },
    { day: 23, date: '2026-11-23', labelKey: 'Mon' },
    { day: 24, date: '2026-11-24', labelKey: 'Tue' },
    { day: 25, date: '2026-11-25', labelKey: 'Wed', hasEvent: true },
    { day: 26, date: '2026-11-26', labelKey: 'Thu' },
    { day: 27, date: '2026-11-27', labelKey: 'Fri' },
    { day: 28, date: '2026-11-28', labelKey: 'Sat', hasEvent: true },
    { day: 29, date: '2026-11-29', labelKey: 'Sun' },
    { day: 30, date: '2026-11-30', labelKey: 'Mon' },
    { day: 1, date: '2026-12-01', labelKey: 'Tue', hasEvent: true },
  ];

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
    if (filter === 'pending') return !r.is_completed;
    if (filter === 'completed') return r.is_completed;
    return true;
  });

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4 pb-28">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-[#3B5E1A] text-[11px] font-bold uppercase tracking-wider mb-0.5 bg-[#81ae46]/20 px-2.5 py-0.5 rounded-full border border-[#81ae46]/30">
            <CalendarIcon className="w-3.5 h-3.5 text-[#3B5E1A]" />
            <span>{t.sampleDataBadge}</span>
          </div>
          <h2 className="text-xl font-black text-[#382820] leading-tight mt-1">
            {t.calendar.title}
          </h2>
          <p className="text-xs text-[#79513A] font-medium">
            {t.calendar.upcoming}
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-1.5 bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] px-3.5 py-2.5 rounded-2xl text-xs font-black shadow-tactile transition touch-target active:scale-95"
        >
          <Plus className="w-4 h-4 text-[#382820]" />
          <span>{t.calendar.addReminder}</span>
        </button>
      </div>

      {/* Calendar Strip Header */}
      <div className="bg-[#FFFAED] rounded-3xl p-4 border border-[#E9D4AE] shadow-card space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-extrabold text-sm text-[#382820]">
            {t.calendar.monthHeader}
          </span>
          <span className="text-[10px] font-bold text-[#3B5E1A] bg-[#81ae46]/20 px-2.5 py-0.5 rounded-full border border-[#81ae46]/30">
            {t.calendar.activeCareBadge}
          </span>
        </div>

        {/* Horizontal Calendar Date Carousel */}
        <div className="flex space-x-2 overflow-x-auto pb-1 no-scrollbar">
          {calendarDays.map(item => {
            const isSelected = selectedDate === item.date;
            return (
              <button
                key={item.date}
                onClick={() => setSelectedDate(item.date)}
                className={`flex-shrink-0 w-13 py-2 px-2.5 rounded-2xl border text-center transition ${
                  isSelected
                    ? 'bg-[#FFBC4C] text-[#382820] border-[#D89B42] shadow-sm font-black'
                    : 'bg-[#FFFDF7] text-[#79513A] border-[#E9D4AE] hover:bg-[#81ae46]/15 hover:border-[#81ae46]'
                }`}
              >
                <div className="text-[9px] uppercase font-bold opacity-80">{t.calendar.weekDays[item.labelKey]}</div>
                <div className="text-sm font-black my-0.5">{item.day}</div>
                <div className="flex justify-center">
                  {item.hasEvent && (
                    <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-[#382820]' : 'bg-[#D76A2E]'}`} />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center bg-[#F5E1BA] p-1 rounded-2xl border border-[#E9D4AE] text-xs font-bold">
        <button
          onClick={() => setFilter('all')}
          className={`flex-1 py-1.5 rounded-xl transition ${
            filter === 'all' ? 'bg-[#FFFAED] text-[#382820] shadow-sm font-extrabold' : 'text-[#79513A] hover:text-[#382820]'
          }`}
        >
          {t.calendar.filterAll} ({reminders.length})
        </button>
        <button
          onClick={() => setFilter('pending')}
          className={`flex-1 py-1.5 rounded-xl transition ${
            filter === 'pending' ? 'bg-[#FFFAED] text-[#382820] shadow-sm font-extrabold' : 'text-[#79513A] hover:text-[#382820]'
          }`}
        >
          {t.calendar.filterPending} ({reminders.filter(r => !r.is_completed).length})
        </button>
        <button
          onClick={() => setFilter('completed')}
          className={`flex-1 py-1.5 rounded-xl transition ${
            filter === 'completed' ? 'bg-[#FFFAED] text-[#382820] shadow-sm font-extrabold' : 'text-[#79513A] hover:text-[#382820]'
          }`}
        >
          {t.calendar.filterCompleted} ({reminders.filter(r => r.is_completed).length})
        </button>
      </div>

      {/* Reminders List */}
      <div className="space-y-3">
        {filteredReminders.map(rem => {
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

              <button
                onClick={() => handleToggleComplete(rem.id, rem.is_completed)}
                className={`p-2.5 rounded-2xl transition flex-shrink-0 touch-target ${
                  isDone
                    ? 'text-[#2E7D32] bg-[#E2F0E6]'
                    : 'text-[#9E8268] hover:text-[#3B5E1A] hover:bg-[#81ae46]/20'
                }`}
                title={t.calendar.toggleCompletionTooltip}
              >
                <CheckCircle2 className="w-6 h-6" />
              </button>
            </div>
          );
        })}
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
