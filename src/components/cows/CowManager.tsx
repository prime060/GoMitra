'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { Cow, HealthRecord } from '@/lib/types';
import { offlineDB } from '@/lib/offline/db';
import { 
  Plus, Sparkles, Calendar, ChevronRight, Activity, 
  X, Camera, ShieldCheck, HeartPulse, Check, Tag, Clock
} from 'lucide-react';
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
  const [newCowBreed, setNewCowBreed] = useState('Ongole (ఒంగోలు)');
  const [newCowSpecies, setNewCowSpecies] = useState<'indigenous_cow' | 'crossbred_cow' | 'buffalo'>('indigenous_cow');
  const [newCowAge, setNewCowAge] = useState<number>(4);
  const [newLactation, setNewLactation] = useState<'early' | 'mid' | 'late' | 'dry' | 'pregnant_lactating'>('early');
  const [newMilkYield, setNewMilkYield] = useState<number>(8);
  const [newVaccinationStatus, setNewVaccinationStatus] = useState('FMD & HS vaccinated');
  const [newMedicalNotes, setNewMedicalNotes] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState<string>('https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80');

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
          // Seed initial realistic cattle herd
          const initialCows: Cow[] = [
            {
              id: 'cow-1',
              owner_id: 'user-demo',
              tag_number: 'IN-AP-0982',
              name: 'Gauri (గౌరి)',
              species: 'indigenous_cow',
              breed: 'Ongole (ఒంగోలు)',
              gender: 'cow',
              age_years: 4,
              lactation_stage: 'early',
              calving_count: 2,
              daily_milk_yield_liters: 9,
              vaccination_status: 'FMD & HS Done (Due Dec 2026)',
              medical_notes: 'Healthy active rumination. Mild tick wash applied in October.',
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
              age_years: 5,
              lactation_stage: 'mid',
              calving_count: 3,
              daily_milk_yield_liters: 12,
              vaccination_status: 'Routine FMD booster pending',
              medical_notes: 'Good body condition score. Sprouted fenugreek fed during early lactation.',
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

  // Handle Photo input for new cow
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setNewPhotoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Save Cow
  const handleSaveCow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCowName.trim()) return;

    const newCow: Cow = {
      id: `cow-${Date.now()}`,
      owner_id: 'user-demo',
      tag_number: newCowTag.trim() || `IN-AP-${Math.floor(1000 + Math.random() * 9000)}`,
      name: newCowName.trim(),
      species: newCowSpecies,
      breed: newCowBreed,
      gender: 'cow',
      age_years: Number(newCowAge) || 3,
      lactation_stage: newLactation,
      calving_count: 1,
      daily_milk_yield_liters: Number(newMilkYield) || 0,
      vaccination_status: newVaccinationStatus.trim(),
      medical_notes: newMedicalNotes.trim(),
      photo_url: newPhotoUrl,
      is_active: true
    };

    await offlineDB.cows.add(newCow);
    setCows(prev => [...prev, newCow]);
    setSelectedCow(newCow);
    setShowAddCowModal(false);
    setNewCowName('');
    setNewCowTag('');
    setNewMedicalNotes('');
  };

  // Handle Save Health Record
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
    <div className="max-w-2xl mx-auto p-4 space-y-4 pb-28">
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center space-x-1 text-nature-800 text-[11px] font-bold uppercase tracking-wider mb-0.5">
            <span>🐄</span>
            <span>{t.sampleDataBadge}</span>
          </div>
          <h2 className="text-xl font-extrabold text-charcoal-900 leading-tight">
            {t.cows.title}
          </h2>
          <p className="text-xs text-charcoal-500 font-medium">
            {cows.length} {language === 'te' ? 'పశువుల రికార్డులు భద్రపరచబడ్డాయి' : 'individual cattle profiles active'}
          </p>
        </div>
        <button
          onClick={() => setShowAddCowModal(true)}
          className="flex items-center space-x-1.5 bg-nature-700 hover:bg-nature-800 text-white px-3.5 py-2.5 rounded-2xl text-xs font-bold shadow-tactile transition touch-target active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>{t.actions.addCow}</span>
        </button>
      </div>

      {/* Cows Horizontal Carousel / List */}
      <div className="flex space-x-3 overflow-x-auto pb-2 no-scrollbar">
        {cows.map(cow => {
          const isSelected = selectedCow?.id === cow.id;
          return (
            <div
              key={cow.id}
              onClick={() => setSelectedCow(cow)}
              className={`flex-shrink-0 w-48 p-3 rounded-3xl border-2 transition cursor-pointer shadow-card ${
                isSelected
                  ? 'border-nature-700 bg-ivory-100 ring-2 ring-nature-400/30'
                  : 'border-earth-200 bg-white hover:border-earth-400'
              }`}
            >
              <div className="w-full h-28 rounded-2xl overflow-hidden bg-earth-100 mb-2.5 relative border border-earth-200">
                {cow.photo_url ? (
                  <img src={cow.photo_url} alt={cow.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl">
                    🐄
                  </div>
                )}
                <span className="absolute bottom-1.5 right-1.5 bg-charcoal-900/80 backdrop-blur text-white text-[9px] px-2 py-0.5 rounded-lg font-mono font-bold">
                  {cow.tag_number}
                </span>
              </div>
              <h3 className="font-extrabold text-sm text-charcoal-900 truncate">{cow.name}</h3>
              <p className="text-[11px] text-charcoal-500 truncate">{cow.breed}</p>
              <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-earth-200 text-[10px]">
                <span className="font-semibold text-nature-800 bg-nature-100 px-2 py-0.5 rounded-md">
                  {cow.lactation_stage}
                </span>
                <span className="text-charcoal-600 font-bold">
                  {cow.age_years || 4} yrs
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Cow Full Dossier & Health Timeline */}
      {selectedCow && (
        <div className="bg-white rounded-3xl border border-earth-200 p-5 shadow-card space-y-4">
          <div className="flex items-start justify-between border-b border-earth-100 pb-4">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-mono font-bold text-nature-800 bg-nature-50 border border-nature-200 px-2 py-0.5 rounded-lg">
                  {selectedCow.tag_number}
                </span>
                <span className="text-xs text-charcoal-400">•</span>
                <span className="text-xs text-charcoal-600 font-semibold">
                  {selectedCow.species}
                </span>
              </div>
              <h3 className="text-xl font-black text-charcoal-900">
                {selectedCow.name}
              </h3>
              <p className="text-xs text-charcoal-600">
                {selectedCow.breed} • {selectedCow.age_years || 4} {language === 'te' ? 'సంవత్సరాలు' : 'Years Old'} • {selectedCow.calving_count} {language === 'te' ? 'ఈతలు' : 'Calvings'}
              </p>
            </div>

            <Link
              href="/surabhi"
              className="flex items-center space-x-1.5 bg-nature-50 hover:bg-nature-100 text-nature-800 border border-nature-300 px-3.5 py-2 rounded-2xl text-xs font-bold transition shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-nature-700" />
              <span>{t.actions.askSurabhi}</span>
            </Link>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-2xl bg-ivory-100 border border-earth-200">
              <span className="text-[10px] uppercase font-bold text-charcoal-500 block">
                {t.cows.lactation}
              </span>
              <span className="font-extrabold text-nature-900 text-sm capitalize">
                {selectedCow.lactation_stage}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-ivory-100 border border-earth-200">
              <span className="text-[10px] uppercase font-bold text-charcoal-500 block">
                {t.cows.milkYield}
              </span>
              <span className="font-extrabold text-nature-900 text-sm">
                {selectedCow.daily_milk_yield_liters || 8} L / day
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-ivory-100 border border-earth-200 col-span-2 sm:col-span-1">
              <span className="text-[10px] uppercase font-bold text-charcoal-500 block">
                {t.cows.vaccinationStatus}
              </span>
              <span className="font-bold text-charcoal-800 text-xs truncate block">
                {selectedCow.vaccination_status || 'Up to date'}
              </span>
            </div>
          </div>

          {/* Medical Notes */}
          {selectedCow.medical_notes && (
            <div className="p-3 bg-earth-50 rounded-2xl border border-earth-200 text-xs space-y-1">
              <span className="font-bold text-charcoal-700 block">
                {t.cows.medicalNotes}:
              </span>
              <p className="text-charcoal-600 leading-relaxed">
                {selectedCow.medical_notes}
              </p>
            </div>
          )}

          {/* Health Records Timeline Section */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-600 flex items-center space-x-1.5">
                <Clock className="w-3.5 h-3.5 text-nature-700" />
                <span>{t.cows.recentIncidents}</span>
              </h4>
              <button
                onClick={() => setShowAddRecordModal(true)}
                className="text-xs text-nature-700 font-bold hover:underline flex items-center space-x-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.cows.addRecord}</span>
              </button>
            </div>

            {healthRecords.length === 0 ? (
              <div className="bg-nature-50/60 border border-dashed border-nature-200 rounded-2xl p-4 text-center">
                <p className="text-xs text-charcoal-600">
                  {language === 'te' 
                    ? 'ఈ పశువుకు ఎలాంటి అనారోగ్య సమస్యలు నమోదు కాలేదు. అంతా ఆరోగ్యంగా ఉంది!'
                    : 'No health incidents logged for this animal. All is healthy and stable!'}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {healthRecords.map(rec => (
                  <div key={rec.id} className="p-3.5 rounded-2xl bg-ivory-100 border border-earth-200 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-charcoal-900">
                        {rec.symptoms.join(', ')}
                      </span>
                      <span className="text-[10px] text-charcoal-400 font-mono">{rec.incident_date}</span>
                    </div>
                    <p className="text-charcoal-700">
                      <strong>Treatment Applied:</strong> {rec.treatment_applied}
                    </p>
                    <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-md ${
                      rec.is_traditional_treatment 
                        ? 'bg-earth-200 text-earth-900 border border-earth-300' 
                        : 'bg-blue-100 text-blue-900 border border-blue-200'
                    }`}>
                      {rec.is_traditional_treatment ? '🌿 Go Sanjeevani Traditional Care' : '🏥 Clinical Veterinary Care'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add New Cow Modal */}
      {showAddCowModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-elevated border border-earth-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-earth-100 pb-2.5">
              <h3 className="font-extrabold text-base text-charcoal-900">{t.actions.addCow}</h3>
              <button onClick={() => setShowAddCowModal(false)} className="text-charcoal-400 hover:text-charcoal-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCow} className="space-y-3 text-xs">
              {/* Photo Input */}
              <div>
                <label className="font-bold text-charcoal-700 block mb-1">Cattle Photograph</label>
                <div className="flex items-center space-x-3">
                  <div className="w-14 h-14 rounded-2xl overflow-hidden bg-earth-100 border border-earth-300 flex items-center justify-center flex-shrink-0">
                    {newPhotoUrl ? (
                      <img src={newPhotoUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-6 h-6 text-charcoal-400" />
                    )}
                  </div>
                  <label className="cursor-pointer bg-earth-100 hover:bg-earth-200 text-charcoal-800 font-bold px-3 py-2 rounded-xl text-xs border border-earth-300 transition">
                    Upload Photo
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="font-bold text-charcoal-700 block mb-1">{t.cows.name} *</label>
                <input
                  type="text"
                  required
                  value={newCowName}
                  onChange={(e) => setNewCowName(e.target.value)}
                  placeholder="e.g. Ganga / గంగ"
                  className="w-full px-3 py-2.5 border rounded-2xl text-xs focus:ring-2 focus:ring-nature-600 outline-none bg-ivory-50 border-earth-300"
                />
              </div>

              <div>
                <label className="font-bold text-charcoal-700 block mb-1">{t.cows.tag}</label>
                <input
                  type="text"
                  value={newCowTag}
                  onChange={(e) => setNewCowTag(e.target.value)}
                  placeholder="e.g. IN-AP-1024"
                  className="w-full px-3 py-2.5 border rounded-2xl text-xs focus:ring-2 focus:ring-nature-600 outline-none bg-ivory-50 border-earth-300 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-charcoal-700 block mb-1">{t.cows.breed}</label>
                  <select
                    value={newCowBreed}
                    onChange={(e) => setNewCowBreed(e.target.value)}
                    className="w-full px-3 py-2.5 border rounded-2xl text-xs focus:ring-2 focus:ring-nature-600 outline-none bg-ivory-50 border-earth-300"
                  >
                    <option value="Ongole (ఒంగోలు)">Ongole (ఒంగోలు)</option>
                    <option value="Gir (గీర్)">Gir (గీర్)</option>
                    <option value="Sahiwal (సాహివాల్)">Sahiwal (సాహివాల్)</option>
                    <option value="Murrah Buffalo (ముర్రా గేదె)">Murrah Buffalo (ముర్రా గేదె)</option>
                    <option value="Hallikar (హళ్లికార్)">Hallikar (హళ్లికార్)</option>
                    <option value="Crossbred HF/Jersey">Crossbred (హెచ్.ఎఫ్/జెర్సీ)</option>
                    <option value="Desi / Local (నాటు)">Desi / Local (నాటు)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-charcoal-700 block mb-1">{t.cows.age}</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={newCowAge}
                    onChange={(e) => setNewCowAge(Number(e.target.value))}
                    className="w-full px-3 py-2.5 border rounded-2xl text-xs focus:ring-2 focus:ring-nature-600 outline-none bg-ivory-50 border-earth-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-charcoal-700 block mb-1">{t.cows.lactation}</label>
                  <select
                    value={newLactation}
                    onChange={(e) => setNewLactation(e.target.value as any)}
                    className="w-full px-3 py-2.5 border rounded-2xl text-xs focus:ring-2 focus:ring-nature-600 outline-none bg-ivory-50 border-earth-300"
                  >
                    <option value="early">Early Lactation</option>
                    <option value="mid">Mid Lactation</option>
                    <option value="late">Late Lactation</option>
                    <option value="dry">Dry Period</option>
                    <option value="pregnant_lactating">Pregnant & Lactating</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-charcoal-700 block mb-1">{t.cows.milkYield}</label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={newMilkYield}
                    onChange={(e) => setNewMilkYield(Number(e.target.value))}
                    className="w-full px-3 py-2.5 border rounded-2xl text-xs focus:ring-2 focus:ring-nature-600 outline-none bg-ivory-50 border-earth-300"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-charcoal-700 block mb-1">{t.cows.medicalNotes}</label>
                <textarea
                  rows={2}
                  value={newMedicalNotes}
                  onChange={(e) => setNewMedicalNotes(e.target.value)}
                  placeholder="e.g. Vaccinated for FMD in October, good appetite"
                  className="w-full px-3 py-2.5 border rounded-2xl text-xs focus:ring-2 focus:ring-nature-600 outline-none bg-ivory-50 border-earth-300"
                />
              </div>

              <div className="pt-2 flex space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddCowModal(false)}
                  className="flex-1 py-3 bg-earth-100 text-charcoal-700 font-bold rounded-2xl text-xs"
                >
                  {t.actions.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-nature-700 text-white font-bold rounded-2xl text-xs hover:bg-nature-800 shadow-tactile transition active:scale-95"
                >
                  {t.actions.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Health Event Modal */}
      {showAddRecordModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-elevated border border-earth-200">
            <div className="flex items-center justify-between border-b border-earth-100 pb-2.5">
              <h3 className="font-extrabold text-base text-charcoal-900">{t.cows.addRecord}</h3>
              <button onClick={() => setShowAddRecordModal(false)} className="text-charcoal-400 hover:text-charcoal-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveRecord} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-charcoal-700 block mb-1">Observed Symptoms *</label>
                <input
                  type="text"
                  required
                  value={incidentSymptoms}
                  onChange={(e) => setIncidentSymptoms(e.target.value)}
                  placeholder="e.g. Mild indigestion, slight left flank gas"
                  className="w-full px-3 py-2.5 border rounded-2xl text-xs focus:ring-2 focus:ring-nature-600 outline-none bg-ivory-50 border-earth-300"
                />
              </div>

              <div>
                <label className="font-bold text-charcoal-700 block mb-1">Care & Treatment Given *</label>
                <textarea
                  rows={2}
                  required
                  value={incidentTreatment}
                  onChange={(e) => setIncidentTreatment(e.target.value)}
                  placeholder="e.g. Asafoetida (10g) + Ginger paste as per Go Sanjeevani Page 18"
                  className="w-full px-3 py-2.5 border rounded-2xl text-xs focus:ring-2 focus:ring-nature-600 outline-none bg-ivory-50 border-earth-300"
                />
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="tradCheckbox"
                  checked={isTraditional}
                  onChange={(e) => setIsTraditional(e.target.checked)}
                  className="w-4 h-4 text-nature-700 rounded accent-nature-700"
                />
                <label htmlFor="tradCheckbox" className="font-medium text-charcoal-700">
                  Go Sanjeevani Verified Traditional Home Care
                </label>
              </div>

              <div className="pt-2 flex space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddRecordModal(false)}
                  className="flex-1 py-3 bg-earth-100 text-charcoal-700 font-bold rounded-2xl text-xs"
                >
                  {t.actions.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-nature-700 text-white font-bold rounded-2xl text-xs hover:bg-nature-800 shadow-tactile transition active:scale-95"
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
