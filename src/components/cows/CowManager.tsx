'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { Cow, HealthRecord } from '@/lib/types';
import { offlineDB } from '@/lib/offline/db';
import { Plus, ShieldAlert, Sparkles, Calendar, ChevronRight, Activity, X } from 'lucide-react';
import Link from 'next/link';

export function CowManager() {
  const { language, t } = useApp();
  const [cows, setCows] = useState<Cow[]>([]);
  const [selectedCow, setSelectedCow] = useState<Cow | null>(null);
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>([]);
  const [showAddCowModal, setShowAddCowModal] = useState(false);
  const [showAddRecordModal, setShowAddRecordModal] = useState(false);

  // New Cow form state
  const [newCowName, setNewCowName] = useState('');
  const [newCowTag, setNewCowTag] = useState('');
  const [newCowBreed, setNewCowBreed] = useState('Ongole / ఒంగోలు');
  const [newCowSpecies, setNewCowSpecies] = useState<'indigenous_cow' | 'crossbred_cow' | 'buffalo'>('indigenous_cow');
  const [newLactation, setNewLactation] = useState<'early' | 'mid' | 'late' | 'dry' | 'pregnant_lactating'>('early');

  // New Record form state
  const [incidentSymptoms, setIncidentSymptoms] = useState('');
  const [incidentTreatment, setIncidentTreatment] = useState('');
  const [isTraditional, setIsTraditional] = useState(true);

  // Load from Dexie IndexedDB
  useEffect(() => {
    async function loadCows() {
      try {
        const storedCows = await offlineDB.cows.toArray();
        if (storedCows.length > 0) {
          setCows(storedCows);
          setSelectedCow(storedCows[0]);
        } else {
          // Seed with default initial Desi cows
          const initialCows: Cow[] = [
            {
              id: 'cow-1',
              owner_id: 'user-demo',
              tag_number: 'IN-AP-0982',
              name: 'Gauri (గౌరి)',
              species: 'indigenous_cow',
              breed: 'Ongole (ఒంగోలు)',
              gender: 'cow',
              lactation_stage: 'early',
              calving_count: 2,
              photo_url: 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80',
              is_active: true
            },
            {
              id: 'cow-2',
              owner_id: 'user-demo',
              tag_number: 'IN-AP-1420',
              name: 'Kamadhenu (కామధేను)',
              species: 'indigenous_cow',
              breed: 'Gir (గీర్)',
              gender: 'cow',
              lactation_stage: 'mid',
              calving_count: 3,
              photo_url: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80',
              is_active: true
            }
          ];
          await offlineDB.cows.bulkAdd(initialCows);
          setCows(initialCows);
          setSelectedCow(initialCows[0]);
        }
      } catch (err) {
        console.error("Error reading cows from IndexedDB:", err);
      }
    }
    loadCows();
  }, []);

  // Load records for selected cow
  useEffect(() => {
    async function loadRecords() {
      if (!selectedCow) return;
      try {
        const records = await offlineDB.healthRecords
          .where('cow_id')
          .equals(selectedCow.id)
          .toArray();
        setHealthRecords(records);
      } catch (err) {
        console.error("Error loading health records:", err);
      }
    }
    loadRecords();
  }, [selectedCow]);

  // Handle Save Cow
  const handleSaveCow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCowName.trim()) return;

    const newCow: Cow = {
      id: `cow-${Date.now()}`,
      owner_id: 'user-demo',
      tag_number: newCowTag.trim() || `TAG-${Math.floor(1000 + Math.random() * 9000)}`,
      name: newCowName.trim(),
      species: newCowSpecies,
      breed: newCowBreed,
      gender: 'cow',
      lactation_stage: newLactation,
      calving_count: 1,
      is_active: true
    };

    await offlineDB.cows.add(newCow);
    setCows(prev => [...prev, newCow]);
    setSelectedCow(newCow);
    setShowAddCowModal(false);
    setNewCowName('');
    setNewCowTag('');
  };

  // Handle Save Incident
  const handleSaveRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCow || !incidentSymptoms.trim()) return;

    const newRecord: HealthRecord = {
      id: `rec-${Date.now()}`,
      cow_id: selectedCow.id,
      recorded_by: 'user-demo',
      incident_date: new Date().toISOString().split('T')[0],
      symptoms: incidentSymptoms.split(',').map(s => s.trim()),
      is_traditional_treatment: isTraditional,
      treatment_applied: incidentTreatment.trim(),
      veterinarian_consulted: !isTraditional
    };

    await offlineDB.healthRecords.add(newRecord);
    setHealthRecords(prev => [newRecord, ...prev]);
    setShowAddRecordModal(false);
    setIncidentSymptoms('');
    setIncidentTreatment('');
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-gray-900 leading-tight">
            {t.cows.title}
          </h2>
          <p className="text-xs text-gray-500 font-medium">
            {cows.length} {language === 'te' ? 'పశువులు నమోదు చేయబడ్డాయి' : 'cattle registered'}
          </p>
        </div>
        <button
          onClick={() => setShowAddCowModal(true)}
          className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow transition touch-btn"
        >
          <Plus className="w-4 h-4" />
          <span>{t.actions.addCow}</span>
        </button>
      </div>

      {/* Cows Horizontal Carousel / List */}
      <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-none">
        {cows.map(cow => {
          const isSelected = selectedCow?.id === cow.id;
          return (
            <div
              key={cow.id}
              onClick={() => setSelectedCow(cow)}
              className={`flex-shrink-0 w-44 p-3 rounded-2xl border-2 transition cursor-pointer shadow-sm ${
                isSelected
                  ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-500/20'
                  : 'border-gray-200 bg-white hover:border-emerald-300'
              }`}
            >
              <div className="w-full h-24 rounded-xl overflow-hidden bg-emerald-100 mb-2 relative">
                {cow.photo_url ? (
                  <img src={cow.photo_url} alt={cow.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl">
                    🐄
                  </div>
                )}
                <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded font-mono">
                  {cow.tag_number}
                </span>
              </div>
              <h3 className="font-bold text-sm text-gray-900 truncate">{cow.name}</h3>
              <p className="text-[11px] text-gray-500 truncate">{cow.breed}</p>
              <span className="inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {cow.lactation_stage}
              </span>
            </div>
          );
        })}
      </div>

      {/* Selected Cow Details & Health Records */}
      {selectedCow && (
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div>
              <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wider">
                {selectedCow.tag_number}
              </span>
              <h3 className="text-lg font-extrabold text-emerald-950">
                {selectedCow.name}
              </h3>
              <p className="text-xs text-gray-600">
                {selectedCow.breed} • {selectedCow.calving_count} {language === 'te' ? 'ఈతలు' : 'Calvings'}
              </p>
            </div>

            <Link
              href="/surabhi"
              className="flex items-center space-x-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 px-3 py-1.5 rounded-xl text-xs font-bold transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t.actions.askSurabhi}</span>
            </Link>
          </div>

          {/* Quick Action: Log Incident */}
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
              {t.cows.recentIncidents}
            </h4>
            <button
              onClick={() => setShowAddRecordModal(true)}
              className="text-xs text-emerald-700 font-bold hover:underline flex items-center space-x-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.cows.addRecord}</span>
            </button>
          </div>

          {/* Health Incident History Cards */}
          {healthRecords.length === 0 ? (
            <div className="bg-emerald-50/50 border border-dashed border-emerald-200 rounded-xl p-4 text-center">
              <p className="text-xs text-gray-600">
                {language === 'te' 
                  ? 'ఈ పశువుకు ఎలాంటి అనారోగ్య సమస్యలు నమోదు కాలేదు. అంతా క్షేమం!'
                  : 'No health incidents logged for this animal. All is healthy!'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {healthRecords.map(rec => (
                <div key={rec.id} className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-800">
                      {rec.symptoms.join(', ')}
                    </span>
                    <span className="text-[10px] text-gray-400">{rec.incident_date}</span>
                  </div>
                  <p className="text-gray-600">
                    <strong className="text-gray-700">Treatment:</strong> {rec.treatment_applied}
                  </p>
                  <span className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded ${
                    rec.is_traditional_treatment ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {rec.is_traditional_treatment ? 'Go Sanjeevani Traditional Care' : 'Veterinary Clinic Care'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add Cow Modal */}
      {showAddCowModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-extrabold text-base text-gray-900">{t.actions.addCow}</h3>
              <button onClick={() => setShowAddCowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCow} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">{t.cows.name}</label>
                <input
                  type="text"
                  required
                  value={newCowName}
                  onChange={(e) => setNewCowName(e.target.value)}
                  placeholder="e.g. Ganga / గంగ"
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">{t.cows.tag}</label>
                <input
                  type="text"
                  value={newCowTag}
                  onChange={(e) => setNewCowTag(e.target.value)}
                  placeholder="e.g. IN-AP-1024"
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">{t.cows.breed}</label>
                <select
                  value={newCowBreed}
                  onChange={(e) => setNewCowBreed(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="Ongole / ఒంగోలు">Ongole (ఒంగోలు)</option>
                  <option value="Gir / గీర్">Gir (గీర్)</option>
                  <option value="Sahiwal / సాహివాల్">Sahiwal (సాహివాల్)</option>
                  <option value="Murrah Buffalo / ముర్రా గేదె">Murrah Buffalo (ముర్రా గేదె)</option>
                  <option value="Hallikar / హళ్లికార్">Hallikar (హళ్లికార్)</option>
                  <option value="Crossbred HF/Jersey">Crossbred (హెచ్.ఎఫ్ / జెర్సీ క్రాస్)</option>
                  <option value="Desi / నాటు పశువు">Desi / Local (నాటు)</option>
                </select>
              </div>

              <div className="pt-2 flex space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddCowModal(false)}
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

      {/* Add Health Record Modal */}
      {showAddRecordModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-extrabold text-base text-gray-900">{t.cows.addRecord}</h3>
              <button onClick={() => setShowAddRecordModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveRecord} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Symptoms Observed</label>
                <input
                  type="text"
                  required
                  value={incidentSymptoms}
                  onChange={(e) => setIncidentSymptoms(e.target.value)}
                  placeholder="e.g. Mild bloat, reduced appetite"
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Treatment Applied</label>
                <textarea
                  rows={2}
                  required
                  value={incidentTreatment}
                  onChange={(e) => setIncidentTreatment(e.target.value)}
                  placeholder="e.g. Asafoetida + Ginger paste as per Go Sanjeevani Pg 18"
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="tradCare"
                  checked={isTraditional}
                  onChange={(e) => setIsTraditional(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded"
                />
                <label htmlFor="tradCare" className="text-xs font-medium text-gray-700">
                  Go Sanjeevani Traditional Home Care
                </label>
              </div>

              <div className="pt-2 flex space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddRecordModal(false)}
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
