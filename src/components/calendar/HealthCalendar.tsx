'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { Reminder } from '@/lib/types';
import { offlineDB } from '@/lib/offline/db';
import { Calendar as CalendarIcon, CheckCircle2, Clock, Plus, Bell, X, ShieldAlert } from 'lucide-react';

export function HealthCalendar() {
  const { language, t } = useApp();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newType, setNewType] = useState<Reminder['reminder_type']>('vaccination');

  useEffect(() => {
    async function loadReminders() {
      try {
        const stored = await offlineDB.reminders.toArray();
        if (stored.length > 0) {
          setReminders(stored);
        } else {
      const localizedSeeded: Record<string, { cow: string; title: string; desc: string }> = {
        'rem-1': {
          cow: language === 'te' ? 'గౌరి' : language === 'hi' ? 'गौरी' : 'Gauri',
          title: t.calendar.vaccinationDue,
          desc: t.calendar.upcoming
        },
        'rem-2': {
          cow: language === 'te' ? 'కామధేను' : language === 'hi' ? 'कामधेनु' : 'Kamadhenu',
          title: t.calendar.dewormingDue,
          desc: t.calendar.upcoming
        },
        'rem-3': {
          cow: language === 'te' ? 'గౌరి' : language === 'hi' ? 'गौरी' : 'Gauri',
          title: t.calendar.heatCycle,
          desc: t.calendar.upcoming
        }
      };

      const initialReminders: Reminder[] = [
            {
              id: 'rem-1',
              user_id: 'user-demo',
              cow_name: 'Gauri',
              title: 'Foot-and-Mouth Disease (FMD) Bi-annual Vaccination',
              description: 'Routine national livestock vaccination schedule.',
              reminder_type: 'vaccination',
              due_date: '2026-12-01',
              is_completed: false
            },
            {
              id: 'rem-2',
              user_id: 'user-demo',
              cow_name: 'Kamadhenu',
              title: 'Routine Deworming Cycle',
              description: 'Quarterly internal parasite deworming treatment.',
              reminder_type: 'deworming',
              due_date: '2026-11-28',
              is_completed: false
            },
            {
              id: 'rem-3',
              user_id: 'user-demo',
              cow_name: 'Gauri',
              title: 'Estrus / Heat Observation Cycle (21 Days)',
              description: 'Check for signs of standing heat, clear mucous discharge.',
              reminder_type: 'heat_check',
              due_date: '2026-11-20',
              is_completed: false
            }
          ];
          void localizedSeeded;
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
      title: newTitle.trim(),
      reminder_type: newType,
      due_date: newDate,
      is_completed: false
    };

    await offlineDB.reminders.add(newRem);
    setReminders([newRem, ...reminders]);
    setShowAddModal(false);
    setNewTitle('');
    setNewDate('');
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-gray-900 leading-tight">
            {t.calendar.title}
          </h2>
          <p className="text-xs text-gray-500 font-medium">
            {t.calendar.upcoming}
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow transition touch-btn"
        >
          <Plus className="w-4 h-4" />
          <span>{t.calendar.addReminder}</span>
        </button>
      </div>

      {/* Reminders List */}
      <div className="space-y-3">
        {reminders.map(rem => {
          const isDone = rem.is_completed;
          return (
            <div
              key={rem.id}
              className={`p-4 rounded-2xl border transition shadow-sm flex items-start justify-between ${
                isDone
                  ? 'bg-gray-50 border-gray-200 opacity-60'
                  : 'bg-white border-gray-200 hover:border-emerald-300'
              }`}
            >
              <div className="space-y-1 pr-3">
                <div className="flex items-center space-x-2">
                  <span
                    className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                      rem.reminder_type === 'vaccination'
                        ? 'bg-blue-100 text-blue-800'
                        : rem.reminder_type === 'deworming'
                        ? 'bg-amber-100 text-amber-800'
                        : rem.reminder_type === 'heat_check'
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {rem.reminder_type}
                  </span>
                  {rem.cow_name && (
                    <span className="text-xs font-bold text-gray-700">
                      🐄 {rem.cow_name}
                    </span>
                  )}
                </div>

                <h3 className={`font-extrabold text-sm ${isDone ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                  {rem.title}
                </h3>

                {rem.description && (
                  <p className="text-xs text-gray-500">{rem.description}</p>
                )}

                <div className="flex items-center space-x-1.5 text-xs text-emerald-800 font-semibold pt-1">
                  <CalendarIcon className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Due: {rem.due_date}</span>
                </div>
              </div>

              <button
                onClick={() => handleToggleComplete(rem.id, rem.is_completed)}
                className={`p-2 rounded-full transition ${
                  isDone
                    ? 'text-emerald-600 bg-emerald-50'
                    : 'text-gray-300 hover:text-emerald-600 hover:bg-emerald-50'
                }`}
                title="Mark Completed"
              >
                <CheckCircle2 className="w-6 h-6" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Add Reminder Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-extrabold text-base text-gray-900">{t.calendar.addReminder}</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddReminder} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Reminder Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. FMD booster dose"
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Type</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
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
                <label className="text-xs font-bold text-gray-700 block mb-1">Scheduled Date</label>
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="pt-2 flex space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 bg-gray-100 text-gray-700 font-bold rounded-xl text-xs"
                >
                  {t.actions.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 text-white font-bold rounded-xl text-xs hover:bg-emerald-700 shadow"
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
