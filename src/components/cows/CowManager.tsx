'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { Cow, HealthRecord, SupportedLanguage } from '@/lib/types';
import { offlineDB } from '@/lib/offline/db';
import {
  Plus, Sparkles, X, Camera, HeartPulse, Clock, Trash2
} from 'lucide-react';
import Link from 'next/link';

type BreedKey = 'ongole' | 'gir' | 'sahiwal' | 'murrah' | 'hallikar' | 'desi';

const SEED_COW_PHOTOS: Record<string, string> = {
  'cow-1': '/images/cows/gauri.jpg',
  'cow-2': '/images/cows/kamadhenu.jpg',
};

const SEED_COWS_LOCALIZED: Record<string, {
  name: Record<SupportedLanguage, string>;
  breedKey: BreedKey;
  vaccination_status: Record<SupportedLanguage, string>;
  medical_notes: Record<SupportedLanguage, string>;
}> = {
  'cow-1': {
    name: { en: 'Gauri', te: 'గౌరి', hi: 'गौरी' },
    breedKey: 'ongole',
    vaccination_status: {
      en: 'FMD & HS Done (Due Dec 2026)',
      te: 'FMD & HS పూర్తయింది (తదుపరి డిసెంబర్ 2026)',
      hi: 'FMD और HS पूर्ण (अगला दिसंबर 2026)'
    },
    medical_notes: {
      en: 'Healthy active rumination. Mild tick wash applied in October.',
      te: 'ఆరోగ్యంగా నెమరు వేస్తోంది. అక్టోబర్‌లో వేప కషాయం స్పాంజ్ చేయబడింది.',
      hi: 'स्वस्थ और सक्रिय जुगाली। अक्टूबर में नीम काढ़े से हल्का स्पंज किया गया।'
    }
  },
  'cow-2': {
    name: { en: 'Kamadhenu', te: 'కామధేను', hi: 'कामधेनु' },
    breedKey: 'gir',
    vaccination_status: {
      en: 'Routine FMD booster pending',
      te: 'సాధారణ FMD బూస్టర్ టీకా పెండింగ్‌లో ఉంది',
      hi: 'नियमित FMD बूस्टर टीका शेष है'
    },
    medical_notes: {
      en: 'Good body condition score. Sprouted fenugreek fed during early lactation.',
      te: 'శరీర ఆరోగ్య స్థితి బాగుంది. తొలి పాడి దశలో మొలకెత్తిన మెంతులు అందించబడినవి.',
      hi: 'शारीरिक स्वास्थ्य उत्तम है। प्रारंभिक दुग्ध काल में अंकुरित मेथी दी गई।'
    }
  }
};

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
  const [newCowBreedKey, setNewCowBreedKey] = useState<BreedKey>('ongole');
  const [newCowSpecies] = useState<'indigenous_cow' | 'crossbred_cow' | 'buffalo'>('indigenous_cow');
  const [newCowAge, setNewCowAge] = useState<number>(4);
  const [newLactation, setNewLactation] = useState<'early' | 'mid' | 'late' | 'dry' | 'pregnant_lactating'>('early');
  const [newMilkYield, setNewMilkYield] = useState<number>(8);
  const [newMedicalNotes, setNewMedicalNotes] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState<string>('/images/logo.png');

  // New Record form state
  const [incidentSymptoms, setIncidentSymptoms] = useState('');
  const [incidentTreatment, setIncidentTreatment] = useState('');
  const [isTraditional, setIsTraditional] = useState(true);

  const getCowDisplay = (cow: Cow) => {
    const seeded = SEED_COWS_LOCALIZED[cow.id];
    if (seeded) {
      return {
        name: seeded.name[language],
        breed: t.cows.breeds[seeded.breedKey],
        vaccinationStatus: seeded.vaccination_status[language],
        medicalNotes: seeded.medical_notes[language]
      };
    }

    const localizedName =
      language === 'te'
        ? cow.name_te || cow.name
        : language === 'hi'
        ? cow.name_hi || cow.name
        : cow.name_en || cow.name;

    const localizedBreed =
      language === 'te'
        ? cow.breed_te || (t.cows.breeds[cow.breed as BreedKey] || cow.breed)
        : language === 'hi'
        ? cow.breed_hi || (t.cows.breeds[cow.breed as BreedKey] || cow.breed)
        : cow.breed_en || (t.cows.breeds[cow.breed as BreedKey] || cow.breed);

    const localizedVacc =
      language === 'te'
        ? cow.vaccination_status_te || cow.vaccination_status || t.cows.upToDateFallback
        : language === 'hi'
        ? cow.vaccination_status_hi || cow.vaccination_status || t.cows.upToDateFallback
        : cow.vaccination_status_en || cow.vaccination_status || t.cows.upToDateFallback;

    const localizedNotes =
      language === 'te'
        ? cow.medical_notes_te || cow.medical_notes || ''
        : language === 'hi'
        ? cow.medical_notes_hi || cow.medical_notes || ''
        : cow.medical_notes_en || cow.medical_notes || '';

    return {
      name: localizedName,
      breed: localizedBreed,
      vaccinationStatus: localizedVacc,
      medicalNotes: localizedNotes
    };
  };

  // Load from Dexie IndexedDB
  useEffect(() => {
    async function loadCows() {
      try {
        const storedCows = await offlineDB.cows.toArray();
        if (storedCows.length > 0) {
          const updatedCows = storedCows.map(c => {
            const seedPhoto = SEED_COW_PHOTOS[c.id];
            if (
              seedPhoto &&
              (!c.photo_url ||
                c.photo_url === '/images/logo.png' ||
                c.photo_url.startsWith('https://images.unsplash.com/'))
            ) {
              return { ...c, photo_url: seedPhoto };
            }
            return c;
          });
          const changed = updatedCows.filter((c, idx) => c.photo_url !== storedCows[idx].photo_url);
          if (changed.length > 0) {
            await offlineDB.cows.bulkPut(changed);
          }
          setCows(updatedCows);
          setSelectedCow(updatedCows[0]);
        } else {
          // Seed initial realistic indigenous cattle herd
          const initialCows: Cow[] = [
            {
              id: 'cow-1',
              owner_id: 'user-demo',
              tag_number: 'IN-AP-0982',
              name: 'Gauri',
              name_en: 'Gauri',
              name_te: 'గౌరి',
              name_hi: 'गौरी',
              species: 'indigenous_cow',
              breed: 'ongole',
              gender: 'cow',
              age_years: 4,
              lactation_stage: 'early',
              calving_count: 2,
              daily_milk_yield_liters: 9,
              vaccination_status: SEED_COWS_LOCALIZED['cow-1'].vaccination_status.en,
              medical_notes: SEED_COWS_LOCALIZED['cow-1'].medical_notes.en,
              photo_url: SEED_COW_PHOTOS['cow-1'],
              is_active: true
            },
            {
              id: 'cow-2',
              owner_id: 'user-demo',
              tag_number: 'IN-AP-1420',
              name: 'Kamadhenu',
              name_en: 'Kamadhenu',
              name_te: 'కామధేను',
              name_hi: 'कामधेनु',
              species: 'indigenous_cow',
              breed: 'gir',
              gender: 'cow',
              age_years: 5,
              lactation_stage: 'mid',
              calving_count: 3,
              daily_milk_yield_liters: 12,
              vaccination_status: SEED_COWS_LOCALIZED['cow-2'].vaccination_status.en,
              medical_notes: SEED_COWS_LOCALIZED['cow-2'].medical_notes.en,
              photo_url: SEED_COW_PHOTOS['cow-2'],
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

  // Update existing cow photo
  const handleSelectedCowPhotoUpdate = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedCow) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const nextUrl = reader.result as string;
      const updated = { ...selectedCow, photo_url: nextUrl };
      await offlineDB.cows.put(updated);
      setCows(prev => prev.map(c => (c.id === updated.id ? updated : c)));
      setSelectedCow(updated);
    };
    reader.readAsDataURL(file);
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
      breed: newCowBreedKey,
      gender: 'cow',
      age_years: Number(newCowAge) || 3,
      lactation_stage: newLactation,
      calving_count: 1,
      daily_milk_yield_liters: Number(newMilkYield) || 0,
      vaccination_status: t.cows.upToDateFallback,
      medical_notes: newMedicalNotes.trim(),
      source_language: language,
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
      veterinarian_consulted: !isTraditional,
      source_language: language
    };

    await offlineDB.healthRecords.add(newRecord);
    setHealthRecords(prev => [newRecord, ...prev]);
    setShowAddRecordModal(false);
    setIncidentSymptoms('');
    setIncidentTreatment('');
  };

  // Handle Delete Cow (IndexedDB)
  const handleDeleteCow = async (cowId: string) => {
    await offlineDB.cows.delete(cowId);
    await offlineDB.healthRecords.where('cow_id').equals(cowId).delete();
    const remaining = cows.filter(c => c.id !== cowId);
    setCows(remaining);
    setSelectedCow(remaining[0] || null);
  };

  // Handle Delete Record (IndexedDB)
  const handleDeleteRecord = async (recId: string) => {
    await offlineDB.healthRecords.delete(recId);
    setHealthRecords(prev => prev.filter(r => r.id !== recId));
  };

  const selectedCowDisplay = selectedCow ? getCowDisplay(selectedCow) : null;

  return (
    <div className="w-full p-3 sm:p-5 lg:p-6 space-y-5 pb-24 md:pb-8">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-[#3B5E1A] text-[11px] font-bold uppercase tracking-wider mb-0.5 bg-[#81ae46]/20 px-2.5 py-0.5 rounded-full border border-[#81ae46]/30">
            <HeartPulse className="w-3.5 h-3.5 text-[#3B5E1A]" />
            <span>{t.sampleDataBadge}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#382820] leading-tight mt-1">
            {t.cows.title}
          </h2>
          <p className="text-xs text-[#79513A] font-medium">
            {cows.length} {t.cows.activeProfilesSuffix}
          </p>
        </div>
        <button
          onClick={() => setShowAddCowModal(true)}
          className="flex items-center space-x-1.5 bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] px-4 py-2.5 rounded-2xl text-xs font-black shadow-tactile transition touch-target active:scale-95"
        >
          <Plus className="w-4 h-4 text-[#382820]" />
          <span>{t.actions.addCow}</span>
        </button>
      </div>

      {/* Master-Detail Split on Desktop / Horizontal Scroll on Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Cows Herd Selector */}
      <div className="lg:col-span-4 flex lg:flex-col space-x-3 lg:space-x-0 lg:space-y-3 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 no-scrollbar">
        {cows.length === 0 ? (
          <div className="w-full bg-[#FFFAED] border border-dashed border-[#E9D4AE] rounded-3xl p-6 text-center text-xs text-[#79513A]">
            {t.cows.emptyState}
          </div>
        ) : (
        cows.map(cow => {
          const isSelected = selectedCow?.id === cow.id;
          const display = getCowDisplay(cow);
          const lactationLabel = t.cows.lactationLabels[cow.lactation_stage] || cow.lactation_stage;

          return (
            <div
              key={cow.id}
              onClick={() => setSelectedCow(cow)}
              className={`flex-shrink-0 w-48 lg:w-full p-3 rounded-3xl border-2 transition cursor-pointer shadow-card ${
                isSelected
                  ? 'border-[#B85A2B] bg-[#FFFDF7] ring-2 ring-[#FFBC4C]/40'
                  : 'border-[#E9D4AE] bg-[#FFFAED] hover:border-[#D76A2E]'
              }`}
            >
              <div
                className={`w-full h-24 lg:h-28 rounded-2xl overflow-hidden bg-[#F5E1BA]/40 mb-2.5 relative border border-[#E9D4AE] flex items-center justify-center ${
                  cow.photo_url && cow.photo_url !== '/images/logo.png' ? '' : 'p-2'
                }`}
              >
                {cow.photo_url ? (
                  <img
                    src={cow.photo_url}
                    alt={display.name}
                    className={`w-full h-full ${
                      cow.photo_url !== '/images/logo.png' ? 'object-cover object-center' : 'object-contain'
                    }`}
                  />
                ) : (
                  <HeartPulse className="w-8 h-8 text-[#B85A2B]" />
                )}
                <span className="absolute bottom-1.5 right-1.5 bg-[#382820]/90 backdrop-blur text-white text-[9px] px-2 py-0.5 rounded-lg font-mono font-bold">
                  {cow.tag_number}
                </span>
              </div>
              <h3 className="font-extrabold text-sm text-[#382820] truncate">{display.name}</h3>
              <p className="text-[11px] text-[#79513A] truncate font-medium">{display.breed}</p>
              <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-[#E9D4AE] text-[10px] gap-1">
                <span className="font-bold text-[#3B5E1A] bg-[#81ae46]/20 px-2 py-0.5 rounded-md border border-[#81ae46]/30 truncate">
                  {lactationLabel}
                </span>
                <span className="text-[#382820] font-bold flex-shrink-0">
                  {cow.age_years || 4} {t.cows.yearsShort}
                </span>
              </div>
            </div>
          );
        })
        )}
      </div>

      {/* Selected Cow Full Dossier & Health Timeline */}
      {selectedCow && selectedCowDisplay && (
        <div className="lg:col-span-8 bg-[#FFFAED] rounded-3xl border border-[#E9D4AE] p-4 sm:p-5 shadow-card space-y-4">
          <div className="flex items-start justify-between border-b border-[#E9D4AE] pb-4 gap-3 flex-wrap">
            <div className="flex items-center space-x-3.5 min-w-0">
              <label
                className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-[#F5E1BA]/50 border border-[#E9D4AE] flex-shrink-0 cursor-pointer group shadow-sm"
                title={t.cows.modal.uploadPhoto}
                aria-label={t.cows.modal.uploadPhoto}
              >
                {selectedCow.photo_url ? (
                  <img
                    src={selectedCow.photo_url}
                    alt={selectedCowDisplay.name}
                    className={`w-full h-full ${
                      selectedCow.photo_url !== '/images/logo.png' ? 'object-cover object-center' : 'object-contain p-1.5'
                    }`}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <HeartPulse className="w-7 h-7 text-[#B85A2B]" />
                  </div>
                )}
                <span className="absolute bottom-1 right-1 bg-[#382820]/80 text-white p-1 rounded-lg opacity-85 group-hover:opacity-100 transition">
                  <Camera className="w-3 h-3" />
                </span>
                <input type="file" accept="image/*" onChange={handleSelectedCowPhotoUpdate} className="hidden" />
              </label>

              <div className="space-y-1 min-w-0">
                <div className="flex items-center space-x-2 flex-wrap">
                  <span className="text-xs font-mono font-bold text-[#3B5E1A] bg-[#81ae46]/20 border border-[#81ae46]/30 px-2 py-0.5 rounded-lg">
                    {selectedCow.tag_number}
                  </span>
                  <span className="text-xs text-[#79513A]">•</span>
                  <span className="text-xs text-[#79513A] font-bold">
                    {t.cows.speciesLabels[selectedCow.species] || selectedCow.species}
                  </span>
                </div>
                <h3 className="text-xl font-black text-[#382820] truncate">
                  {selectedCowDisplay.name}
                </h3>
                <p className="text-xs text-[#79513A] font-medium truncate">
                  {selectedCowDisplay.breed} • {selectedCow.age_years || 4} {t.cows.yearsOld} • {selectedCow.calving_count} {t.cows.calvingsLabel}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 flex-shrink-0">
              <Link
                href={`/surabhi?cow=${encodeURIComponent(selectedCowDisplay.name)}`}
                className="flex items-center space-x-1.5 bg-[#81ae46]/20 hover:bg-[#81ae46] hover:text-white text-[#382820] border border-[#81ae46]/30 px-3.5 py-2 rounded-2xl text-xs font-bold transition shadow-sm flex-shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#3B5E1A]" />
                <span>{t.actions.askSurabhi}</span>
              </Link>
              <button
                onClick={() => handleDeleteCow(selectedCow.id)}
                className="p-2 rounded-2xl border border-[#E9D4AE] bg-[#FFFDF7] text-[#9E8268] hover:text-[#C0392B] hover:border-[#F5B7B1] transition"
                title="Remove Cow Profile"
                aria-label="Remove Cow Profile"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE]">
              <span className="text-[10px] uppercase font-bold text-[#79513A] block">
                {t.cows.lactation}
              </span>
              <span className="font-extrabold text-[#382820] text-sm">
                {t.cows.lactationLabels[selectedCow.lactation_stage] || selectedCow.lactation_stage}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE]">
              <span className="text-[10px] uppercase font-bold text-[#79513A] block">
                {t.cows.milkYield}
              </span>
              <span className="font-extrabold text-[#382820] text-sm">
                {selectedCow.daily_milk_yield_liters || 8} {t.cows.perDayUnit}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] col-span-2 sm:col-span-1">
              <span className="text-[10px] uppercase font-bold text-[#79513A] block">
                {t.cows.vaccinationStatus}
              </span>
              <span className="font-bold text-[#382820] text-xs truncate block">
                {selectedCowDisplay.vaccinationStatus}
              </span>
            </div>
          </div>

          {/* Medical Notes */}
          {selectedCowDisplay.medicalNotes && (
            <div className="p-3 bg-[#F5E1BA]/50 rounded-2xl border border-[#E9D4AE] text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#382820] block">
                  {t.cows.medicalNotes}:
                </span>
                {selectedCow.source_language && selectedCow.source_language !== language && (
                  <span className="text-[10px] font-bold text-[#79513A] bg-[#FFFAED] border border-[#E9D4AE] px-2 py-0.5 rounded-md">
                    {t.originalLanguageTag}: {t.languageNames[selectedCow.source_language]}
                  </span>
                )}
              </div>
              <p className="text-[#79513A] leading-relaxed font-medium">
                {selectedCowDisplay.medicalNotes}
              </p>
            </div>
          )}

          {/* Health Records Timeline Section */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#79513A] flex items-center space-x-1.5">
                <Clock className="w-3.5 h-3.5 text-[#B85A2B]" />
                <span>{t.cows.recentIncidents}</span>
              </h4>
              <button
                onClick={() => setShowAddRecordModal(true)}
                className="text-xs text-[#B85A2B] font-bold hover:underline flex items-center space-x-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.cows.addRecord}</span>
              </button>
            </div>

            {healthRecords.length === 0 ? (
              <div className="bg-[#FFFDF7] border border-dashed border-[#E9D4AE] rounded-2xl p-4 text-center">
                <p className="text-xs text-[#79513A] font-medium">
                  {t.cows.emptyIncidents}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {healthRecords.map(rec => (
                  <div key={rec.id} className="p-3.5 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] text-xs space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-[#382820]">
                        {rec.symptoms.join(', ')}
                      </span>
                      <div className="flex items-center space-x-2 flex-shrink-0">
                        <span className="text-[10px] text-[#79513A] font-mono">{rec.incident_date}</span>
                        <button
                          onClick={() => handleDeleteRecord(rec.id)}
                          className="text-[#9E8268] hover:text-[#C0392B]"
                          title="Delete record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-[#5C3A27]">
                      <strong>{t.cows.treatmentAppliedLabel}</strong> {rec.treatment_applied}
                    </p>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-md ${
                        rec.is_traditional_treatment 
                          ? 'bg-[#81ae46]/20 text-[#24420A] border border-[#81ae46]/30' 
                          : 'bg-[#F9ECE4] text-[#B85A2B] border border-[#E8B49B]'
                      }`}>
                        {rec.is_traditional_treatment ? `🌿 ${t.cows.traditionalCareBadge}` : `🏥 ${t.cows.clinicalCareBadge}`}
                      </span>
                      {rec.source_language && rec.source_language !== language && (
                        <span className="text-[10px] font-bold text-[#79513A] bg-[#F5E1BA] border border-[#E9D4AE] px-2 py-0.5 rounded-md">
                          {t.originalLanguageTag}: {t.languageNames[rec.source_language]}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      </div>

      {/* Add New Cow Modal */}
      {showAddCowModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFFAED] rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-elevated border border-[#E9D4AE] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E9D4AE] pb-2.5">
              <h3 className="font-extrabold text-base text-[#382820]">{t.actions.addCow}</h3>
              <button onClick={() => setShowAddCowModal(false)} className="text-[#79513A] hover:text-[#382820]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCow} className="space-y-3 text-xs">
              {/* Photo Input */}
              <div>
                <label className="font-bold text-[#382820] block mb-1">{t.cows.modal.cattlePhoto}</label>
                <div className="flex items-center space-x-3">
                  <div className="w-14 h-14 rounded-2xl overflow-hidden bg-[#81ae46]/20 border border-[#81ae46]/30 flex items-center justify-center flex-shrink-0 p-1">
                    {newPhotoUrl ? (
                      <img src={newPhotoUrl} alt={t.cows.modal.cattlePhoto} className="w-full h-full object-contain" />
                    ) : (
                      <Camera className="w-6 h-6 text-[#79513A]" />
                    )}
                  </div>
                  <label className="cursor-pointer bg-[#F5E1BA] hover:bg-[#E9D4AE] text-[#382820] font-bold px-3 py-2 rounded-xl text-xs border border-[#E9D4AE] transition">
                    {t.cows.modal.uploadPhoto}
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="font-bold text-[#382820] block mb-1">{t.cows.name} *</label>
                <input
                  type="text"
                  required
                  value={newCowName}
                  onChange={(e) => setNewCowName(e.target.value)}
                  placeholder={t.cows.modal.namePlaceholder}
                  className="w-full px-3 py-2.5 border rounded-2xl text-xs focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] outline-none bg-[#FFFDF7] border-[#E9D4AE] text-[#382820]"
                />
              </div>

              <div>
                <label className="font-bold text-[#382820] block mb-1">{t.cows.tag}</label>
                <input
                  type="text"
                  value={newCowTag}
                  onChange={(e) => setNewCowTag(e.target.value)}
                  placeholder={t.cows.modal.tagPlaceholder}
                  className="w-full px-3 py-2.5 border rounded-2xl text-xs focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] outline-none bg-[#FFFDF7] border-[#E9D4AE] text-[#382820] font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-[#382820] block mb-1">{t.cows.breed}</label>
                  <select
                    value={newCowBreedKey}
                    onChange={(e) => setNewCowBreedKey(e.target.value as BreedKey)}
                    className="w-full px-3 py-2.5 border rounded-2xl text-xs focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] outline-none bg-[#FFFDF7] border-[#E9D4AE] text-[#382820]"
                  >
                    <option value="ongole">{t.cows.breeds.ongole}</option>
                    <option value="gir">{t.cows.breeds.gir}</option>
                    <option value="sahiwal">{t.cows.breeds.sahiwal}</option>
                    <option value="murrah">{t.cows.breeds.murrah}</option>
                    <option value="hallikar">{t.cows.breeds.hallikar}</option>
                    <option value="desi">{t.cows.breeds.desi}</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-[#382820] block mb-1">{t.cows.age}</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={newCowAge}
                    onChange={(e) => setNewCowAge(Number(e.target.value))}
                    className="w-full px-3 py-2.5 border rounded-2xl text-xs focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] outline-none bg-[#FFFDF7] border-[#E9D4AE] text-[#382820]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-[#382820] block mb-1">{t.cows.lactation}</label>
                  <select
                    value={newLactation}
                    onChange={(e) => setNewLactation(e.target.value as any)}
                    className="w-full px-3 py-2.5 border rounded-2xl text-xs focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] outline-none bg-[#FFFDF7] border-[#E9D4AE] text-[#382820]"
                  >
                    <option value="early">{t.cows.lactationLabels.early}</option>
                    <option value="mid">{t.cows.lactationLabels.mid}</option>
                    <option value="late">{t.cows.lactationLabels.late}</option>
                    <option value="dry">{t.cows.lactationLabels.dry}</option>
                    <option value="pregnant_lactating">{t.cows.lactationLabels.pregnant_lactating}</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-[#382820] block mb-1">{t.cows.milkYield}</label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={newMilkYield}
                    onChange={(e) => setNewMilkYield(Number(e.target.value))}
                    className="w-full px-3 py-2.5 border rounded-2xl text-xs focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] outline-none bg-[#FFFDF7] border-[#E9D4AE] text-[#382820]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-[#382820] block mb-1">{t.cows.medicalNotes}</label>
                <textarea
                  rows={2}
                  value={newMedicalNotes}
                  onChange={(e) => setNewMedicalNotes(e.target.value)}
                  placeholder={t.cows.modal.notesPlaceholder}
                  className="w-full px-3 py-2.5 border rounded-2xl text-xs focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] outline-none bg-[#FFFDF7] border-[#E9D4AE] text-[#382820]"
                />
              </div>

              <div className="pt-2 flex space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddCowModal(false)}
                  className="flex-1 py-3 bg-[#F5E1BA] text-[#79513A] font-bold rounded-2xl text-xs border border-[#E9D4AE]"
                >
                  {t.actions.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] font-black rounded-2xl text-xs shadow-tactile transition active:scale-95"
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
          <div className="bg-[#FFFAED] rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-elevated border border-[#E9D4AE]">
            <div className="flex items-center justify-between border-b border-[#E9D4AE] pb-2.5">
              <h3 className="font-extrabold text-base text-[#382820]">{t.cows.addRecord}</h3>
              <button onClick={() => setShowAddRecordModal(false)} className="text-[#79513A] hover:text-[#382820]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveRecord} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-[#382820] block mb-1">{t.cows.modal.observedSymptoms}</label>
                <input
                  type="text"
                  required
                  value={incidentSymptoms}
                  onChange={(e) => setIncidentSymptoms(e.target.value)}
                  placeholder={t.cows.modal.symptomsPlaceholder}
                  className="w-full px-3 py-2.5 border rounded-2xl text-xs focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] outline-none bg-[#FFFDF7] border-[#E9D4AE] text-[#382820]"
                />
              </div>

              <div>
                <label className="font-bold text-[#382820] block mb-1">{t.cows.modal.careGiven}</label>
                <textarea
                  rows={2}
                  required
                  value={incidentTreatment}
                  onChange={(e) => setIncidentTreatment(e.target.value)}
                  placeholder={t.cows.modal.treatmentPlaceholder}
                  className="w-full px-3 py-2.5 border rounded-2xl text-xs focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] outline-none bg-[#FFFDF7] border-[#E9D4AE] text-[#382820]"
                />
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="tradCheckbox"
                  checked={isTraditional}
                  onChange={(e) => setIsTraditional(e.target.checked)}
                  className="w-4 h-4 text-[#B85A2B] rounded accent-[#B85A2B]"
                />
                <label htmlFor="tradCheckbox" className="font-medium text-[#382820]">
                  {t.cows.modal.traditionalCheckbox}
                </label>
              </div>

              <div className="pt-2 flex space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddRecordModal(false)}
                  className="flex-1 py-3 bg-[#F5E1BA] text-[#79513A] font-bold rounded-2xl text-xs border border-[#E9D4AE]"
                >
                  {t.actions.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#B85A2B] hover:bg-[#9E4920] text-white font-bold rounded-2xl text-xs shadow-[0_3px_0_0_#79513A] transition active:scale-95"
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
