'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { Reminder } from '@/lib/types';
import { offlineDB } from '@/lib/offline/db';
import { 
  Calendar as CalendarIcon, CheckCircle2, Clock, Plus, 
  Bell, X, ChevronLeft, ChevronRight, Check
} from 'lucide-react';

export function ReminderCalendar() {
  const { language, t } = useApp();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>('2026-11-20');

  // New Reminder form state
  const [newTitle, setNewTitle] = useState('');
  const [newCowName, setNewCowName] = useState('Gauri (గౌరి)');
  const [newDate, setNewDate] = useState('2026-11-25');
  const [newType, setNewType] = useState<Reminder['reminder_type']>('vaccination');
  const [newDesc, setNewDesc] = useState('');

  // Sample calendar days (November 2026)
  const calendarDays = [
    { day: 16, date: '2026-11-16', label: 'Mon' },
    { day: 17, date: '2026-11-17', label: 'Tue' },
    { day: 18, date: '2026-11-18', label: 'Wed' },
    { day: 19, date: '2026-11-19', label: 'Thu' },
    { day: 20, date: '2026-11-20', label: 'Fri', hasEvent: true },
    { day: 21, date: '2026-11-21', label: 'Sat' },
    { day: 22, date: '2026-11-22', label: 'Sun' },
    { day: 23, date: '2026-11-23', label: 'Mon' },
    { day: 24, date: '2026-11-24', label: 'Tue' },
    { day: 25, date: '2026-11-25', label: 'Wed', hasEvent: true },
    { day: 26, date: '2026-11-26', label: 'Thu' },
    { day: 27, date: '2026-11-27', label: 'Fri' },
    { day: 28, date: '2026-11-28', label: 'Sat', hasEvent: true },
    { day: 29, date: '2026-11-29', label: 'Sun' },
    { day: 30, date: '2026-11-30', label: 'Mon' },
    { day: 1, date: '2026-12-01', label: 'Tue', hasEvent: true },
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
              cow_name: 'Gauri (గౌరి)',
              title: 'Estrus / Heat Observation Cycle (21 Days)',
              description: 'Examine for clear discharge, standing heat, and restlessness.',
              reminder_type: 'heat_check',
              due_date: '2026-11-20',
              is_completed: false
            },
            {
              id: 'rem-2',
              user_id: 'user-demo',
              cow_name: 'Kamadhenu (కామధేను)',
              title: 'Quarterly Deworming Rotation',
              description: 'Routine internal parasite deworming treatment schedule.',
              reminder_type: 'deworming',
              due_date: '2026-11-28',
              is_completed: false
            },
            {
              id: 'rem-3',
              user_id: 'user-demo',
              cow_name: 'Gauri (గౌరి)',
              title: 'Foot-and-Mouth Disease (FMD) Bi-annual Booster',
              description: 'National bi-annual vaccination camp with local dispensary.',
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
      cow_name: newCowName,
      title: newTitle.trim(),
      description: newDesc.trim(),
      reminder_type: newType,
      due_date: newDate,
      is_completed: false
    };

    await offlineDB.reminders.add(newRem);
    setReminders([newRem, ...reminders]);
    setShowAddModal(false);
    setNewTitle('');
    setNewDesc('');
  };

  const filteredReminders = reminders.filter(r => {
    if (filter === 'pending') return !r.is_completed;
    if (filter === 'completed') return r.is_completed;
    return true;
  });

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-4 pb-28">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center space-x-1 text-[#8B6E33] text-[11px] font-bold uppercase tracking-wider mb-0.5">
            <Bell className="w-3.5 h-3.5 text-[#D4A346]" />
            <span>{t.sampleDataBadge}</span>
          </div>
          <h2 className="font-serif font-bold text-xl text-[#194A2A] leading-tight">
            {t.calendar.title}
          </h2>
          <p className="text-xs text-[#5D6B60] font-medium">
            {t.calendar.upcoming}
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-1.5 bg-[#194A2A] hover:bg-[#215E35] text-white px-4 py-2.5 rounded-full text-xs font-bold shadow-md transition touch-target active:scale-95"
        >
          <Plus className="w-4 h-4 text-[#EEC96F]" />
          <span>{t.calendar.addReminder}</span>
        </button>
      </div>

      {/* Calendar Strip Header from Guide */}
      <div className="bg-[#FAF3E1] rounded-3xl p-4 border border-[#E7D6B5] shadow-card space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-serif font-bold text-sm text-[#194A2A]">
            November - December 2026
          </span>
          <span className="text-[10px] font-bold text-[#194A2A] bg-[#F3E5C7] px-2.5 py-0.5 rounded-full border border-[#DFC89E]">
            Active Care Schedule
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
                    ? 'bg-[#194A2A] text-[#FEE5A5] border-[#11341C] shadow-sm ring-1 ring-[#D4A346]'
                    : 'bg-[#FAF5E7] text-[#194A2A] border-[#E7D6B5] hover:bg-[#F3E5C7]'
                }`}
              >
                <div className="text-[9px] uppercase font-bold opacity-80">{item.label}</div>
                <div className="text-sm font-black my-0.5">{item.day}</div>
                <div className="flex justify-center">
                  {item.hasEvent && (
                    <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-[#EEC96F]' : 'bg-[#E67E22]'}`} />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center bg-[#F3E5C7] p-1 rounded-full border border-[#DFC89E] text-xs font-bold">
        <button
          onClick={() => setFilter('all')}
          className={`flex-1 py-1.5 rounded-full transition ${
            filter === 'all' ? 'bg-[#194A2A] text-white shadow-sm' : 'text-[#6E5D3F]'
          }`}
        >
          {t.calendar.filterAll} ({reminders.length})
        </button>
        <button
          onClick={() => setFilter('pending')}
          className={`flex-1 py-1.5 rounded-full transition ${
            filter === 'pending' ? 'bg-[#194A2A] text-white shadow-sm' : 'text-[#6E5D3F]'
          }`}
        >
          {t.calendar.filterPending} ({reminders.filter(r => !r.is_completed).length})
        </button>
        <button
          onClick={() => setFilter('completed')}
          className={`flex-1 py-1.5 rounded-full transition ${
            filter === 'completed' ? 'bg-[#194A2A] text-white shadow-sm' : 'text-[#6E5D3F]'
          }`}
        >
          {t.calendar.filterCompleted} ({reminders.filter(r => r.is_completed).length})
        </button>
      </div>

      {/* Reminders List with Warning Dots from Guide */}
      <div className="space-y-3">
        {filteredReminders.map(rem => {
          const isDone = rem.is_completed;
          return (
            <div
              key={rem.id}
              className={`p-4 rounded-3xl border transition shadow-card flex items-start justify-between ${
                isDone
                  ? 'bg-[#FAF5E7]/60 border-[#E7D6B5] opacity-60'
                  : 'bg-[#FAF3E1] border-[#E7D6B5] hover:border-[#D4A346]'
              }`}
            >
              <div className="space-y-1.5 pr-3">
                <div className="flex items-center space-x-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                      rem.reminder_type === 'vaccination'
                        ? 'bg-[#E67E22]'
                        : rem.reminder_type === 'deworming'
                        ? 'bg-[#D4A346]'
                        : rem.reminder_type === 'heat_check'
                        ? 'bg-[#8E44AD]'
                        : 'bg-[#27AE60]'
                    }`}
                  />
                  <span
                    className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      rem.reminder_type === 'vaccination'
                        ? 'bg-[#FDEDEC] text-[#C0392B] border border-[#F5B7B1]'
                        : rem.reminder_type === 'deworming'
                        ? 'bg-[#FEF9E7] text-[#B7950B] border border-[#F9E79F]'
                        : 'bg-[#E8F8F5] text-[#117864] border border-[#A3E4D7]'
                    }`}
                  >
                    {rem.reminder_type.replace('_', ' ')}
                  </span>
                  {rem.cow_name && (
                    <span className="text-xs font-bold text-[#194A2A]">
                      🐮 {rem.cow_name}
                    </span>
                  )}
                </div>

                <h3 className={`font-serif font-bold text-sm leading-snug ${isDone ? 'line-through text-[#8B6E33]' : 'text-[#1C2820]'}`}>
                  {rem.title}
                </h3>

                {rem.description && (
                  <p className="text-xs text-[#5D6B60] leading-relaxed">{rem.description}</p>
                )}

                <div className="flex items-center space-x-1.5 text-xs text-[#194A2A] font-bold pt-1">
                  <CalendarIcon className="w-3.5 h-3.5 text-[#8B6E33]" />
                  <span>Scheduled: {rem.due_date}</span>
                </div>
              </div>

              <button
                onClick={() => handleToggleComplete(rem.id, rem.is_completed)}
                className={`p-2.5 rounded-full transition flex-shrink-0 touch-target ${
                  isDone
                    ? 'text-[#27AE60] bg-[#E8F8F5]'
                    : 'text-[#DFC89E] hover:text-[#27AE60] hover:bg-[#FAF5E7]'
                }`}
                title="Toggle Completion"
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
          <div className="bg-[#FAF4E5] rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-elevated border border-[#E7D6B5] text-xs">
            <div className="flex items-center justify-between border-b border-[#E7D6B5] pb-2.5">
              <h3 className="font-serif font-bold text-base text-[#194A2A]">{t.calendar.addReminder}</h3>
              <button onClick={() => setShowAddModal(false)} className="text-[#8B6E33] hover:text-[#1C2820]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddReminder} className="space-y-3">
              <div>
                <label className="font-bold text-[#194A2A] block mb-1">Cattle</label>
                <input
                  type="text"
                  required
                  value={newCowName}
                  onChange={(e) => setNewCowName(e.target.value)}
                  placeholder="e.g. Gauri / గౌరి"
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-[#FAF5E7] border-[#DFC89E] focus:ring-2 focus:ring-[#194A2A]"
                />
              </div>

              <div>
                <label className="font-bold text-[#194A2A] block mb-1">Reminder Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. FMD vaccination booster dose"
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-[#FAF5E7] border-[#DFC89E] focus:ring-2 focus:ring-[#194A2A]"
                />
              </div>

              <div>
                <label className="font-bold text-[#194A2A] block mb-1">Care Category</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-[#FAF5E7] border-[#DFC89E] focus:ring-2 focus:ring-[#194A2A]"
                >
                  <option value="vaccination">Vaccination (టీకా)</option>
                  <option value="deworming">Deworming (నట్టల నివారణ)</option>
                  <option value="heat_check">Estrus / Heat Check (ఎద పరిశీలన)</option>
                  <option value="calving_due">Calving Due Date (ఈత సమయం)</option>
                  <option value="medication">Medication / Tonic</option>
                  <option value="custom">General Reminder</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-[#194A2A] block mb-1">Scheduled Date *</label>
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-[#FAF5E7] border-[#DFC89E] focus:ring-2 focus:ring-[#194A2A] font-mono"
                />
              </div>

              <div className="pt-2 flex space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 bg-[#EEDCB9] text-[#194A2A] font-bold rounded-full"
                >
                  {t.actions.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#194A2A] text-white font-bold rounded-full hover:bg-[#215E35] shadow-md transition active:scale-95"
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
