'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/context/AppContext';
import { Cow, HealthRecord, SupportedLanguage } from '@/lib/types';
import { offlineDB } from '@/lib/offline/db';
import {
  Plus,
  Sparkles,
  X,
  Camera,
  HeartPulse,
  Trash2,
  Check,
  Milk,
  Droplet,
  ShieldCheck,
  Weight,
  Stethoscope,
  Leaf,
  FileText,
} from 'lucide-react';

type BreedKey = 'ongole' | 'gir' | 'sahiwal' | 'murrah' | 'hallikar' | 'desi';

const SEED_COW_PHOTOS: Record<string, string> = {
  'cow-1': '/images/cows/gauri.jpg',
  'cow-2': '/images/cows/kamadhenu.jpg',
};

const SEED_COWS_LOCALIZED: Record<
  string,
  {
    name: Record<SupportedLanguage, string>;
    breedKey: BreedKey;
    vaccination_status: Record<SupportedLanguage, string>;
    medical_notes: Record<SupportedLanguage, string>;
  }
> = {
  'cow-1': {
    name: { en: 'Gauri', te: 'గౌరి', hi: 'गौरी' },
    breedKey: 'ongole',
    vaccination_status: {
      en: 'FMD & HS Done (Due Dec 2026)',
      te: 'FMD & HS పూర్తయింది (తదుపరి డిసెంబర్ 2026)',
      hi: 'FMD और HS पूर्ण (अगला दिसंबर 2026)',
    },
    medical_notes: {
      en: 'Healthy active rumination. Mild tick wash applied in October.',
      te: 'ఆరోగ్యంగా నెమరు వేస్తోంది. అక్టోబర్‌లో వేప కషాయం స్పాంజ్ చేయబడింది.',
      hi: 'स्वस्थ और सक्रिय जुगाली। अक्टूबर में नीम काढ़े से हल्का स्पंज किया गया।',
    },
  },
  'cow-2': {
    name: { en: 'Kamadhenu', te: 'కామధేను', hi: 'कामधेनु' },
    breedKey: 'gir',
    vaccination_status: {
      en: 'Routine FMD booster pending',
      te: 'సాధారణ FMD బూస్టర్ టీకా పెండింగ్‌లో ఉంది',
      hi: 'नियमित FMD बूस्टर टीका शेष है',
    },
    medical_notes: {
      en: 'Good body condition score. Sprouted fenugreek fed during early lactation.',
      te: 'శరీర ఆరోగ్య స్థితి బాగుంది. తొలి పాడి దశలో మొలకెత్తిన మెంతులు అందించబడినవి.',
      hi: 'शारीरिक स्वास्थ्य उत्तम है। प्रारंभिक दुग्ध काल में अंकुरित मेथी दी गई।',
    },
  },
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
  const [newPhotoUrl, setNewPhotoUrl] = useState<string>('/images/cows/gauri.jpg');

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
        medicalNotes: seeded.medical_notes[language],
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
        ? cow.breed_te || t.cows.breeds[cow.breed as BreedKey] || cow.breed
        : language === 'hi'
        ? cow.breed_hi || t.cows.breeds[cow.breed as BreedKey] || cow.breed
        : cow.breed_en || t.cows.breeds[cow.breed as BreedKey] || cow.breed;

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
      medicalNotes: localizedNotes,
    };
  };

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
              is_active: true,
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
              is_active: true,
            },
          ];
          await offlineDB.cows.bulkAdd(initialCows);
          setCows(initialCows);
          setSelectedCow(initialCows[0]);
        }
      } catch (err) {
        console.error('Error reading cows from IndexedDB:', err);
      }
    }
    loadCows();
  }, []);

  useEffect(() => {
    async function loadRecords() {
      if (!selectedCow) return;
      try {
        const records = await offlineDB.healthRecords
          .where('cow_id')
          .equals(selectedCow.id)
          .toArray();
        records.sort((a, b) => (b.incident_date || '').localeCompare(a.incident_date || ''));
        setHealthRecords(records);
      } catch (err) {
        console.error('Error loading health records:', err);
      }
    }
    loadRecords();
  }, [selectedCow]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setNewPhotoUrl(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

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
      is_active: true,
    };

    await offlineDB.cows.add(newCow);
    setCows(prev => [...prev, newCow]);
    setSelectedCow(newCow);
    setShowAddCowModal(false);
    setNewCowName('');
    setNewCowTag('');
    setNewMedicalNotes('');
  };

  const handleSaveRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCow || !incidentSymptoms.trim()) return;

    const newRecord: HealthRecord = {
      id: `rec-${Date.now()}`,
      cow_id: selectedCow.id,
      recorded_by: 'user-demo',
      incident_date: new Date().toISOString().split('T')[0],
      symptoms: incidentSymptoms.split(',').map(s => s.trim()).filter(Boolean),
      is_traditional_treatment: isTraditional,
      treatment_applied: incidentTreatment.trim(),
      veterinarian_consulted: !isTraditional,
      source_language: language,
    };

    await offlineDB.healthRecords.add(newRecord);
    setHealthRecords(prev => [newRecord, ...prev]);
    setShowAddRecordModal(false);
    setIncidentSymptoms('');
    setIncidentTreatment('');
  };

  const handleDeleteCow = async (cowId: string) => {
    await offlineDB.cows.delete(cowId);
    await offlineDB.healthRecords.where('cow_id').equals(cowId).delete();
    const remaining = cows.filter(c => c.id !== cowId);
    setCows(remaining);
    setSelectedCow(remaining[0] || null);
  };

  const handleDeleteRecord = async (recId: string) => {
    await offlineDB.healthRecords.delete(recId);
    setHealthRecords(prev => prev.filter(r => r.id !== recId));
  };

  const selectedCowDisplay = selectedCow ? getCowDisplay(selectedCow) : null;
  const selectedWeightKg = (selectedCow as (Cow & { weight_kg?: number }) | null)?.weight_kg;
  const isFemaleCow = selectedCow ? selectedCow.gender === 'cow' || selectedCow.gender === 'heifer' : false;

  return (
    <div className="gm-page-enter w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-6 pb-28 md:pb-10 space-y-5">
      {/* 154px Illustrated Panoramic Header */}
      <div className="relative overflow-hidden rounded-[24px] bg-[#F1F2DF] border border-[#E7E0D3] min-h-[154px] flex flex-col sm:flex-row sm:items-center justify-between">
        {/* Background illustration pinned cleanly on the right */}
        <img
          src="/images/redesign/my-goshala-header.jpg"
          alt="Indigenous Indian cattle resting beside a traditional Goshala"
          className="hidden sm:block absolute inset-y-0 right-0 h-full w-auto max-w-[68%] object-cover object-right pointer-events-none select-none"
        />
        <div
          className="hidden sm:block absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, #F1F2DF 0%, #F1F2DF 40%, rgba(241,242,223,0.72) 56%, rgba(241,242,223,0) 76%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 p-6 sm:px-8 w-full sm:w-auto">
          <div className="space-y-1">
            <h1 className="gm-page-title">My Goshala</h1>
            <p className="text-[15px] font-medium text-[#70685E]">
              {cows.length} {cows.length === 1 ? 'animal' : 'cattle'} in your care
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddCowModal(true)}
            className="h-12 px-5 rounded-[14px] bg-[#214D3C] hover:bg-[#173B2E] text-white text-[15px] font-semibold inline-flex items-center justify-center gap-2 shadow-sm gm-btn-press flex-shrink-0 w-fit"
          >
            <Plus className="w-[21px] h-[21px]" strokeWidth={1.8} />
            <span>Register Cow</span>
          </button>
        </div>

        {/* Mobile compact artwork preview */}
        <div className="sm:hidden h-32 w-full overflow-hidden">
          <img
            src="/images/redesign/my-goshala-header.jpg"
            alt="Indigenous Indian cattle resting beside a traditional Goshala"
            className="w-full h-full object-cover object-right"
          />
        </div>
      </div>

      {/* 32% Cattle Directory / 68% Selected Cattle Profile */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,32%)_minmax(0,68%)] gap-5 items-start">
        {/* Cattle Directory (32%) */}
        <div className="flex lg:flex-col gap-4 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 no-scrollbar">
          {cows.length === 0 ? (
            <div className="gm-card w-full p-6 text-center space-y-3">
              <img
                src="/images/redesign/resting-calf.jpg"
                alt="Resting Indian calf"
                className="w-[105px] h-[105px] object-contain mx-auto mix-blend-multiply"
              />
              <p className="text-[14px] font-medium text-[#70685E]">{t.cows.emptyState}</p>
            </div>
          ) : (
            cows.map(cow => {
              const isSelected = selectedCow?.id === cow.id;
              const display = getCowDisplay(cow);
              const lactationLabel = t.cows.lactationLabels[cow.lactation_stage] || cow.lactation_stage;

              return (
                <button
                  key={cow.id}
                  type="button"
                  onClick={() => setSelectedCow(cow)}
                  className={`group text-left flex-shrink-0 w-[260px] lg:w-full rounded-[22px] bg-[#FFFEFA] overflow-hidden gm-card-interactive gm-btn-press ${
                    isSelected
                      ? 'border-2 border-[#214D3C] shadow-[0_6px_22px_rgba(33,77,60,0.14)]'
                      : 'border border-[#E7E0D3] shadow-[0_4px_18px_rgba(61,49,30,0.045)]'
                  }`}
                >
                  {/* 180px high actual cattle photograph */}
                  <div className="relative w-full h-[180px] overflow-hidden bg-[#F1F2DF]">
                    {cow.photo_url ? (
                      <img
                        src={cow.photo_url}
                        alt={display.name}
                        className="w-full h-full object-cover object-center gm-photo-zoom"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <HeartPulse className="w-10 h-10 text-[#64835B]" strokeWidth={1.6} />
                      </div>
                    )}

                    {/* Identification tag in top-right */}
                    {cow.tag_number && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#FFFEFA]/95 text-[#30271F] text-[12px] font-semibold border border-[#E7E0D3]">
                        {cow.tag_number}
                      </span>
                    )}

                    {/* Selected check indicator */}
                    {isSelected && (
                      <span
                        aria-label="Selected animal"
                        className="absolute top-3 left-3 w-7 h-7 rounded-full bg-[#214D3C] text-white flex items-center justify-center shadow-sm"
                      >
                        <Check className="w-4 h-4" strokeWidth={2.5} />
                      </span>
                    )}
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-[18px] font-bold text-[#30271F] leading-tight truncate">
                          {display.name}
                        </h3>
                        <p className="text-[14px] font-medium text-[#70685E] truncate mt-0.5">
                          {display.breed} • {cow.age_years || 4} yrs
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#E9F0E1] text-[#214D3C] text-[12px] font-semibold">
                      {lactationLabel}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Selected Cattle Profile (68%) */}
        {selectedCow && selectedCowDisplay && (
          <div
            key={selectedCow.id}
            className="gm-card gm-crossfade p-6 space-y-6"
          >
            {/* Top Profile Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E7E0D3]">
              <div className="flex items-center gap-5 min-w-0">
                {/* 112px Circular Cattle Photograph */}
                <label
                  className="relative w-[112px] h-[112px] rounded-full overflow-hidden bg-[#E9F0E1] border-2 border-[#E7E0D3] flex-shrink-0 cursor-pointer group"
                  title={t.cows.modal.uploadPhoto}
                >
                  {selectedCow.photo_url ? (
                    <img
                      src={selectedCow.photo_url}
                      alt={selectedCowDisplay.name}
                      className="w-full h-full object-cover object-center gm-photo-zoom"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <HeartPulse className="w-9 h-9 text-[#64835B]" strokeWidth={1.6} />
                    </div>
                  )}
                  <span className="absolute bottom-1 right-1 w-8 h-8 rounded-full bg-[#214D3C] text-white flex items-center justify-center shadow-sm border-2 border-[#FFFEFA]">
                    <Camera className="w-4 h-4" strokeWidth={1.8} />
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSelectedCowPhotoUpdate}
                    className="hidden"
                  />
                </label>

                <div className="min-w-0 space-y-1">
                  <h2 className="gm-section-title text-[26px] leading-tight truncate">
                    {selectedCowDisplay.name}
                  </h2>
                  <p className="text-[15px] font-medium text-[#70685E]">
                    {selectedCowDisplay.breed} • {selectedCow.age_years || 4} years
                    {typeof selectedCow.calving_count === 'number' && isFemaleCow
                      ? ` • ${selectedCow.calving_count} calvings`
                      : ''}
                  </p>
                  {selectedCow.tag_number && (
                    <p className="text-[13px] font-semibold text-[#64835B]">
                      Ear tag: {selectedCow.tag_number}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2.5 flex-shrink-0">
                <Link
                  href={`/surabhi?cowId=${encodeURIComponent(selectedCow.id)}`}
                  className="h-12 px-5 rounded-[14px] bg-[#214D3C] hover:bg-[#173B2E] text-white text-[14px] font-semibold inline-flex items-center gap-2 shadow-sm gm-btn-press"
                >
                  <Sparkles className="w-[19px] h-[19px] text-[#F3B747]" strokeWidth={1.8} />
                  <span>Talk to Surabhi about {selectedCowDisplay.name}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => handleDeleteCow(selectedCow.id)}
                  className="w-12 h-12 rounded-[14px] border border-[#E7E0D3] bg-[#FFFEFA] text-[#70685E] hover:text-[#B84035] hover:border-[#ECC6C1] flex items-center justify-center gm-btn-press"
                  title="Remove Cow Profile"
                  aria-label="Remove Cow Profile"
                >
                  <Trash2 className="w-[19px] h-[19px]" strokeWidth={1.8} />
                </button>
              </div>
            </div>

            {/* Compact Health Metric Cards (real values only — hide irrelevant/missing metrics) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {isFemaleCow && typeof selectedCow.daily_milk_yield_liters === 'number' && (
                <div className="rounded-[18px] bg-[#FAF7EF] border border-[#E7E0D3] p-4 space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#E6F1FA] text-[#2B6496] flex items-center justify-center">
                    <Milk className="w-[21px] h-[21px]" strokeWidth={1.8} />
                  </div>
                  <div>
                    <div className="text-[28px] font-bold text-[#30271F] leading-none">
                      {selectedCow.daily_milk_yield_liters} L
                    </div>
                    <div className="text-[13px] font-medium text-[#70685E] mt-1">Milk Yield / day</div>
                  </div>
                </div>
              )}

              {isFemaleCow && selectedCow.lactation_stage && selectedCow.lactation_stage !== 'not_applicable' && (
                <div className="rounded-[18px] bg-[#FAF7EF] border border-[#E7E0D3] p-4 space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#E9F0E1] text-[#214D3C] flex items-center justify-center">
                    <Droplet className="w-[21px] h-[21px]" strokeWidth={1.8} />
                  </div>
                  <div>
                    <div className="text-[20px] font-bold text-[#30271F] leading-snug">
                      {t.cows.lactationLabels[selectedCow.lactation_stage] || selectedCow.lactation_stage}
                    </div>
                    <div className="text-[13px] font-medium text-[#70685E] mt-1">Lactation Stage</div>
                  </div>
                </div>
              )}

              {selectedCowDisplay.vaccinationStatus && (
                <div className="rounded-[18px] bg-[#FAF7EF] border border-[#E7E0D3] p-4 space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#EEE3FA] text-[#5C3B88] flex items-center justify-center">
                    <ShieldCheck className="w-[21px] h-[21px]" strokeWidth={1.8} />
                  </div>
                  <div>
                    <div className="text-[15px] font-bold text-[#30271F] leading-snug">
                      {selectedCowDisplay.vaccinationStatus}
                    </div>
                    <div className="text-[13px] font-medium text-[#70685E] mt-1">Vaccination</div>
                  </div>
                </div>
              )}

              {typeof selectedWeightKg === 'number' && selectedWeightKg > 0 && (
                <div className="rounded-[18px] bg-[#FAF7EF] border border-[#E7E0D3] p-4 space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#FFF0D0] text-[#8E5B08] flex items-center justify-center">
                    <Weight className="w-[21px] h-[21px]" strokeWidth={1.8} />
                  </div>
                  <div>
                    <div className="text-[28px] font-bold text-[#30271F] leading-none">
                      {selectedWeightKg} kg
                    </div>
                    <div className="text-[13px] font-medium text-[#70685E] mt-1">Body Weight</div>
                  </div>
                </div>
              )}
            </div>

            {/* Medical Notes */}
            {selectedCowDisplay.medicalNotes && (
              <div className="rounded-[18px] bg-[#FAF7EF] border border-[#E7E0D3] p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#FFF0D0] text-[#B96942] flex items-center justify-center flex-shrink-0">
                  <FileText className="w-[19px] h-[19px]" strokeWidth={1.8} />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="text-[14px] font-bold text-[#30271F]">{t.cows.medicalNotes}</div>
                  <p className="text-[15px] text-[#70685E] leading-relaxed">
                    {selectedCowDisplay.medicalNotes}
                  </p>
                </div>
              </div>
            )}

            {/* Health Timeline */}
            <div className="space-y-4 pt-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="gm-section-title">Health Timeline</h3>
                <button
                  type="button"
                  onClick={() => setShowAddRecordModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] bg-[#E9F0E1] hover:bg-[#dce7d0] text-[#214D3C] text-[14px] font-semibold gm-btn-press"
                >
                  <Plus className="w-4 h-4" strokeWidth={2} />
                  <span>{t.cows.addRecord}</span>
                </button>
              </div>

              {healthRecords.length === 0 ? (
                <div className="rounded-[18px] bg-[#FAF7EF] border border-dashed border-[#D8CEBC] p-6 flex flex-col sm:flex-row items-center justify-center gap-5 text-center sm:text-left">
                  <img
                    src="/images/redesign/resting-calf.jpg"
                    alt="Peacefully resting Indian calf"
                    className="w-[105px] h-[105px] object-contain flex-shrink-0 mix-blend-multiply"
                  />
                  <div className="space-y-1">
                    <p className="text-[16px] font-semibold text-[#30271F]">
                      No health events recorded yet.
                    </p>
                    <p className="text-[14px] text-[#70685E]">
                      Log observations, traditional care, or veterinary visits to build {selectedCowDisplay.name}&apos;s record.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative pl-9 space-y-4">
                  {/* Thin sage connecting line */}
                  <div
                    className="absolute left-[15px] top-3 bottom-3 w-[1.5px] bg-[#CBD6BE]"
                    aria-hidden="true"
                  />
                  {healthRecords.map(rec => (
                    <div key={rec.id} className="relative">
                      <span
                        className={`absolute -left-9 top-3 w-8 h-8 rounded-full flex items-center justify-center border-2 border-[#FFFEFA] ${
                          rec.is_traditional_treatment
                            ? 'bg-[#E9F0E1] text-[#214D3C]'
                            : 'bg-[#F9E0D5] text-[#B96942]'
                        }`}
                      >
                        {rec.is_traditional_treatment ? (
                          <Leaf className="w-4 h-4" strokeWidth={1.8} />
                        ) : (
                          <Stethoscope className="w-4 h-4" strokeWidth={1.8} />
                        )}
                      </span>

                      <div className="rounded-[16px] bg-[#FAF7EF] border border-[#E7E0D3] p-4 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-[15px] font-bold text-[#30271F]">
                            {rec.symptoms.join(', ')}
                          </h4>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="text-[13px] font-medium text-[#70685E]">
                              {rec.incident_date}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteRecord(rec.id)}
                              className="text-[#70685E] hover:text-[#B84035]"
                              title="Delete record"
                            >
                              <Trash2 className="w-4 h-4" strokeWidth={1.8} />
                            </button>
                          </div>
                        </div>
                        <p className="text-[14px] text-[#70685E] leading-relaxed">
                          <strong className="text-[#30271F]">{t.cows.treatmentAppliedLabel}</strong>{' '}
                          {rec.treatment_applied}
                        </p>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-semibold ${
                            rec.is_traditional_treatment
                              ? 'bg-[#E9F0E1] text-[#214D3C]'
                              : 'bg-[#F9E0D5] text-[#B96942]'
                          }`}
                        >
                          {rec.is_traditional_treatment
                            ? t.cows.traditionalCareBadge
                            : t.cows.clinicalCareBadge}
                        </span>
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
        <div className="fixed inset-0 z-50 bg-[#30271F]/45 flex items-center justify-center p-4">
          <div className="gm-modal-enter bg-[#FFFEFA] rounded-[22px] max-w-md w-full p-6 space-y-5 shadow-2xl border border-[#E7E0D3] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E7E0D3] pb-3">
              <h3 className="gm-section-title">Register Cow</h3>
              <button
                type="button"
                onClick={() => setShowAddCowModal(false)}
                className="text-[#70685E] hover:text-[#30271F]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCow} className="space-y-3.5 text-[14px]">
              <div>
                <label className="font-semibold text-[#30271F] block mb-1.5">
                  {t.cows.modal.cattlePhoto}
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-[#E9F0E1] border border-[#E7E0D3] flex-shrink-0">
                    {newPhotoUrl ? (
                      <img src={newPhotoUrl} alt={t.cows.modal.cattlePhoto} className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-6 h-6 text-[#70685E]" />
                    )}
                  </div>
                  <label className="cursor-pointer bg-[#FAF7EF] hover:bg-[#E9F0E1] text-[#214D3C] font-semibold px-4 py-2 rounded-[12px] border border-[#E7E0D3] transition">
                    {t.cows.modal.uploadPhoto}
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#30271F] block mb-1">{t.cows.name} *</label>
                <input
                  type="text"
                  required
                  value={newCowName}
                  onChange={e => setNewCowName(e.target.value)}
                  placeholder={t.cows.modal.namePlaceholder}
                  className="w-full px-3.5 py-2.5 border border-[#E7E0D3] rounded-[12px] bg-[#FAF7EF] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#30271F] block mb-1">{t.cows.tag}</label>
                <input
                  type="text"
                  value={newCowTag}
                  onChange={e => setNewCowTag(e.target.value)}
                  placeholder={t.cows.modal.tagPlaceholder}
                  className="w-full px-3.5 py-2.5 border border-[#E7E0D3] rounded-[12px] bg-[#FAF7EF] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#30271F] block mb-1">{t.cows.breed}</label>
                  <select
                    value={newCowBreedKey}
                    onChange={e => setNewCowBreedKey(e.target.value as BreedKey)}
                    className="w-full px-3 py-2.5 border border-[#E7E0D3] rounded-[12px] bg-[#FAF7EF] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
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
                  <label className="font-semibold text-[#30271F] block mb-1">{t.cows.age}</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={newCowAge}
                    onChange={e => setNewCowAge(Number(e.target.value))}
                    className="w-full px-3 py-2.5 border border-[#E7E0D3] rounded-[12px] bg-[#FAF7EF] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#30271F] block mb-1">{t.cows.lactation}</label>
                  <select
                    value={newLactation}
                    onChange={e => setNewLactation(e.target.value as any)}
                    className="w-full px-3 py-2.5 border border-[#E7E0D3] rounded-[12px] bg-[#FAF7EF] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
                  >
                    <option value="early">{t.cows.lactationLabels.early}</option>
                    <option value="mid">{t.cows.lactationLabels.mid}</option>
                    <option value="late">{t.cows.lactationLabels.late}</option>
                    <option value="dry">{t.cows.lactationLabels.dry}</option>
                    <option value="pregnant_lactating">{t.cows.lactationLabels.pregnant_lactating}</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-[#30271F] block mb-1">{t.cows.milkYield}</label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={newMilkYield}
                    onChange={e => setNewMilkYield(Number(e.target.value))}
                    className="w-full px-3 py-2.5 border border-[#E7E0D3] rounded-[12px] bg-[#FAF7EF] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#30271F] block mb-1">{t.cows.medicalNotes}</label>
                <textarea
                  rows={2}
                  value={newMedicalNotes}
                  onChange={e => setNewMedicalNotes(e.target.value)}
                  placeholder={t.cows.modal.notesPlaceholder}
                  className="w-full px-3.5 py-2.5 border border-[#E7E0D3] rounded-[12px] bg-[#FAF7EF] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddCowModal(false)}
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

      {/* Add Health Event Modal */}
      {showAddRecordModal && (
        <div className="fixed inset-0 z-50 bg-[#30271F]/45 flex items-center justify-center p-4">
          <div className="gm-modal-enter bg-[#FFFEFA] rounded-[22px] max-w-md w-full p-6 space-y-4 shadow-2xl border border-[#E7E0D3]">
            <div className="flex items-center justify-between border-b border-[#E7E0D3] pb-3">
              <h3 className="gm-section-title">{t.cows.addRecord}</h3>
              <button
                type="button"
                onClick={() => setShowAddRecordModal(false)}
                className="text-[#70685E] hover:text-[#30271F]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveRecord} className="space-y-3.5 text-[14px]">
              <div>
                <label className="font-semibold text-[#30271F] block mb-1">
                  {t.cows.modal.observedSymptoms}
                </label>
                <input
                  type="text"
                  required
                  value={incidentSymptoms}
                  onChange={e => setIncidentSymptoms(e.target.value)}
                  placeholder={t.cows.modal.symptomsPlaceholder}
                  className="w-full px-3.5 py-2.5 border border-[#E7E0D3] rounded-[12px] bg-[#FAF7EF] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#30271F] block mb-1">
                  {t.cows.modal.careGiven}
                </label>
                <textarea
                  rows={2}
                  required
                  value={incidentTreatment}
                  onChange={e => setIncidentTreatment(e.target.value)}
                  placeholder={t.cows.modal.treatmentPlaceholder}
                  className="w-full px-3.5 py-2.5 border border-[#E7E0D3] rounded-[12px] bg-[#FAF7EF] text-[#30271F] focus:outline-none focus:border-[#214D3C]"
                />
              </div>

              <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isTraditional}
                  onChange={e => setIsTraditional(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#214D3C]"
                />
                <span className="font-medium text-[#30271F]">
                  {t.cows.modal.traditionalCheckbox}
                </span>
              </label>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddRecordModal(false)}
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
