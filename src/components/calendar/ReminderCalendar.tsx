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
    <div className="max-w-2xl mx-auto p-4 space-y-4 pb-28">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center space-x-1 text-amber-800 text-[11px] font-bold uppercase tracking-wider mb-0.5">
            <CalendarIcon className="w-3.5 h-3.5 text-amber-700" />
            <span>{t.sampleDataBadge}</span>
          </div>
          <h2 className="text-xl font-black text-charcoal-900 leading-tight">
            {t.calendar.title}
          </h2>
          <p className="text-xs text-charcoal-500 font-medium">
            {t.calendar.upcoming}
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-1.5 bg-nature-700 hover:bg-nature-800 text-white px-3.5 py-2.5 rounded-2xl text-xs font-bold shadow-tactile transition touch-target active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>{t.calendar.addReminder}</span>
        </button>
      </div>

      {/* Calendar Strip Header */}
      <div className="bg-white rounded-3xl p-4 border border-earth-200 shadow-card space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-extrabold text-sm text-charcoal-900">
            November - December 2026
          </span>
          <span className="text-[10px] font-bold text-nature-800 bg-nature-100 px-2 py-0.5 rounded-full">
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
                className={`flex-shrink-0 w-13 py-2 px-2 rounded-2xl border text-center transition ${
                  isSelected
                    ? 'bg-nature-700 text-white border-nature-800 shadow-sm'
                    : 'bg-ivory-100 text-charcoal-700 border-earth-200 hover:bg-white'
                }`}
              >
                <div className="text-[9px] uppercase font-bold opacity-80">{item.label}</div>
                <div className="text-sm font-black my-0.5">{item.day}</div>
                <div className="flex justify-center">
                  {item.hasEvent && (
                    <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-amber-300' : 'bg-nature-600'}`} />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center bg-earth-100 p-1 rounded-2xl border border-earth-200 text-xs font-bold">
        <button
          onClick={() => setFilter('all')}
          className={`flex-1 py-1.5 rounded-xl transition ${
            filter === 'all' ? 'bg-white text-charcoal-900 shadow-sm' : 'text-charcoal-600'
          }`}
        >
          {t.calendar.filterAll} ({reminders.length})
        </button>
        <button
          onClick={() => setFilter('pending')}
          className={`flex-1 py-1.5 rounded-xl transition ${
            filter === 'pending' ? 'bg-white text-charcoal-900 shadow-sm' : 'text-charcoal-600'
          }`}
        >
          {t.calendar.filterPending} ({reminders.filter(r => !r.is_completed).length})
        </button>
        <button
          onClick={() => setFilter('completed')}
          className={`flex-1 py-1.5 rounded-xl transition ${
            filter === 'completed' ? 'bg-white text-charcoal-900 shadow-sm' : 'text-charcoal-600'
          }`}
        >
          {t.calendar.filterCompleted} ({reminders.filter(r => r.is_completed).length})
        </button>
      </div>

      {/* Reminders List */}
      <div className="space-y-3">
        {filteredReminders.map(rem => {
          const isDone = rem.is_completed;
          return (
            <div
              key={rem.id}
              className={`p-4 rounded-3xl border transition shadow-card flex items-start justify-between ${
                isDone
                  ? 'bg-ivory-100/60 border-earth-200 opacity-60'
                  : 'bg-white border-earth-200 hover:border-nature-400'
              }`}
            >
              <div className="space-y-1.5 pr-3">
                <div className="flex items-center space-x-2">
                  <span
                    className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
                      rem.reminder_type === 'vaccination'
                        ? 'bg-blue-100 text-blue-900 border border-blue-200'
                        : rem.reminder_type === 'deworming'
                        ? 'bg-amber-100 text-amber-900 border border-amber-200'
                        : rem.reminder_type === 'heat_check'
                        ? 'bg-purple-100 text-purple-900 border border-purple-200'
                        : 'bg-nature-100 text-nature-900 border border-nature-200'
                    }`}
                  >
                    {rem.reminder_type.replace('_', ' ')}
                  </span>
                  {rem.cow_name && (
                    <span className="text-xs font-bold text-charcoal-700">
                      🐄 {rem.cow_name}
                    </span>
                  )}
                </div>

                <h3 className={`font-black text-sm leading-snug ${isDone ? 'line-through text-charcoal-400' : 'text-charcoal-900'}`}>
                  {rem.title}
                </h3>

                {rem.description && (
                  <p className="text-xs text-charcoal-500 leading-relaxed">{rem.description}</p>
                )}

                <div className="flex items-center space-x-1.5 text-xs text-nature-800 font-bold pt-1">
                  <CalendarIcon className="w-3.5 h-3.5 text-nature-600" />
                  <span>Scheduled: {rem.due_date}</span>
                </div>
              </div>

              <button
                onClick={() => handleToggleComplete(rem.id, rem.is_completed)}
                className={`p-2.5 rounded-2xl transition flex-shrink-0 touch-target ${
                  isDone
                    ? 'text-nature-700 bg-nature-100'
                    : 'text-charcoal-300 hover:text-nature-700 hover:bg-nature-50'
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
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-elevated border border-earth-200 text-xs">
            <div className="flex items-center justify-between border-b border-earth-100 pb-2.5">
              <h3 className="font-extrabold text-base text-charcoal-900">{t.calendar.addReminder}</h3>
              <button onClick={() => setShowAddModal(false)} className="text-charcoal-400 hover:text-charcoal-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddReminder} className="space-y-3">
              <div>
                <label className="font-bold text-charcoal-700 block mb-1">Cattle</label>
                <input
                  type="text"
                  required
                  value={newCowName}
                  onChange={(e) => setNewCowName(e.target.value)}
                  placeholder="e.g. Gauri / గౌరి"
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-ivory-50 border-earth-300 focus:ring-2 focus:ring-nature-600"
                />
              </div>

              <div>
                <label className="font-bold text-charcoal-700 block mb-1">Reminder Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. FMD vaccination booster dose"
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-ivory-50 border-earth-300 focus:ring-2 focus:ring-nature-600"
                />
              </div>

              <div>
                <label className="font-bold text-charcoal-700 block mb-1">Care Category</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-ivory-50 border-earth-300 focus:ring-2 focus:ring-nature-600"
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
                <label className="font-bold text-charcoal-700 block mb-1">Scheduled Date *</label>
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full px-3 py-2.5 border rounded-2xl outline-none bg-ivory-50 border-earth-300 focus:ring-2 focus:ring-nature-600 font-mono"
                />
              </div>

              <div className="pt-2 flex space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 bg-earth-100 text-charcoal-700 font-bold rounded-2xl"
                >
                  {t.actions.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-nature-700 text-white font-bold rounded-2xl hover:bg-nature-800 shadow-tactile transition active:scale-95"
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
