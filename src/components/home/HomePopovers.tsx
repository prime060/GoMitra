'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  X,
  Bell,
  Calendar,
  Globe,
  User,
  HeartPulse,
  ArrowRight,
  Type,
  ShieldCheck,
  Pencil,
  Check,
  MapPin,
  Phone,
  RotateCcw,
} from 'lucide-react';
import { useApp, MAX_STEPS, STEP_DELTA_PX } from '@/lib/context/AppContext';
import { Cow, Reminder, SupportedLanguage } from '@/lib/types';

export type ActiveHomePopover = 'none' | 'bell' | 'settings' | 'profile';

export type LocalProfileRole = '' | 'farmer' | 'paravet' | 'veterinarian';

export interface LocalProfileData {
  fullName: string;
  role: LocalProfileRole;
  phone: string;
  village: string;
  district: string;
  state: string;
  notes: string;
}

const LOCAL_PROFILE_STORAGE_KEY = 'gomitra_local_profile_v1';

const EMPTY_PROFILE: LocalProfileData = {
  fullName: '',
  role: '',
  phone: '',
  village: '',
  district: '',
  state: '',
  notes: '',
};

interface HomePopoversProps {
  active: ActiveHomePopover;
  onClose: () => void;
  cows: Cow[];
  pendingReminders: Reminder[];
}

export function HomePopovers({
  active,
  onClose,
  cows,
  pendingReminders,
}: HomePopoversProps) {
  const {
    language,
    setLanguage,
    t,
    fontSizeStep,
    increaseFontSize,
    decreaseFontSize,
    resetFontSize,
  } = useApp();
  const panelRef = useRef<HTMLDivElement>(null);

  // Locally persisted editable profile (zero fake default data, zero auth changes)
  const [profile, setProfile] = useState<LocalProfileData>(EMPTY_PROFILE);
  const [draft, setDraft] = useState<LocalProfileData>(EMPTY_PROFILE);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCAL_PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<LocalProfileData>;
        const merged: LocalProfileData = {
          fullName: typeof parsed.fullName === 'string' ? parsed.fullName : '',
          role:
            parsed.role === 'farmer' || parsed.role === 'paravet' || parsed.role === 'veterinarian'
              ? parsed.role
              : '',
          phone: typeof parsed.phone === 'string' ? parsed.phone : '',
          village: typeof parsed.village === 'string' ? parsed.village : '',
          district: typeof parsed.district === 'string' ? parsed.district : '',
          state: typeof parsed.state === 'string' ? parsed.state : '',
          notes: typeof parsed.notes === 'string' ? parsed.notes : '',
        };
        setProfile(merged);
        setDraft(merged);
      }
    } catch {
      // ignore invalid local cache
    }
  }, []);

  useEffect(() => {
    if (active === 'none') {
      setIsEditingProfile(false);
      setSavedNotice(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [active, onClose]);

  if (active === 'none') return null;

  const handleStartEdit = () => {
    setDraft(profile);
    setSavedNotice(false);
    setIsEditingProfile(true);
  };

  const handleCancelEdit = () => {
    setDraft(profile);
    setIsEditingProfile(false);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: LocalProfileData = {
      fullName: draft.fullName.trim(),
      role: draft.role,
      phone: draft.phone.trim(),
      village: draft.village.trim(),
      district: draft.district.trim(),
      state: draft.state.trim(),
      notes: draft.notes.trim(),
    };
    setProfile(cleaned);
    setDraft(cleaned);
    try {
      localStorage.setItem(LOCAL_PROFILE_STORAGE_KEY, JSON.stringify(cleaned));
    } catch {
      // ignore storage quota errors
    }
    setIsEditingProfile(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2600);
  };

  const handleClearProfile = () => {
    setProfile(EMPTY_PROFILE);
    setDraft(EMPTY_PROFILE);
    try {
      localStorage.removeItem(LOCAL_PROFILE_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    setIsEditingProfile(false);
    setSavedNotice(false);
  };

  const roleLabels: Record<LocalProfileRole, string> = {
    '': t.homeScene.profileFields.roleUnset,
    farmer: t.homeScene.profileFields.roleFarmer,
    paravet: t.homeScene.profileFields.roleParavet,
    veterinarian: t.homeScene.profileFields.roleVet,
  };

  const locationText = [profile.village, profile.district, profile.state]
    .filter(Boolean)
    .join(', ');
  const hasAnySavedDetails = Boolean(
    profile.fullName || profile.role || profile.phone || locationText || profile.notes
  );
  const greetingHeading = profile.fullName
    ? `${t.homeScene.profileGreetingPrefix}, ${profile.fullName}`
    : t.homeScene.profileTitle;
  const avatarInitial = profile.fullName ? profile.fullName.charAt(0).toUpperCase() : null;

  const deltaPx = fontSizeStep * STEP_DELTA_PX;
  const deltaLabel = deltaPx > 0 ? `+${deltaPx}px` : deltaPx < 0 ? `${deltaPx}px` : '0px';

  const getReminderTitle = (r: Reminder) =>
    language === 'te' ? r.title_te || r.title : language === 'hi' ? r.title_hi || r.title : r.title_en || r.title;

  const getReminderCow = (r: Reminder) =>
    language === 'te'
      ? r.cow_name_te || r.cow_name
      : language === 'hi'
      ? r.cow_name_hi || r.cow_name
      : r.cow_name_en || r.cow_name;

  const getCowName = (c: Cow) =>
    language === 'te' ? c.name_te || c.name : language === 'hi' ? c.name_hi || c.name : c.name_en || c.name;

  const langOptions: { code: SupportedLanguage; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'te', label: 'తెలుగు' },
    { code: 'hi', label: 'हिन्दी' },
  ];

  const positionClass =
    active === 'profile'
      ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 sm:top-20 sm:left-auto sm:right-5 sm:translate-x-0 sm:translate-y-0 lg:left-1/2 lg:right-auto lg:-translate-x-1/2 lg:top-20'
      : 'top-[76px] right-3 sm:right-6';

  const inputClass =
    'w-full px-3 py-2 text-xs font-medium bg-[#FFFDF7] text-[#382820] placeholder-[#9E8268] border border-[#E9D4AE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FFBC4C] focus:border-[#D76A2E] transition';

  return (
    <div className="fixed inset-0 z-50" role="presentation">
      <div
        className="absolute inset-0 bg-[#382820]/20 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        className={`fixed ${positionClass} w-[calc(100vw-24px)] ${
          active === 'profile' ? 'max-w-md' : 'max-w-sm'
        } max-h-[82dvh] overflow-y-auto bg-[#FFFAED]/95 backdrop-blur-lg border border-[#E9D4AE] rounded-3xl shadow-elevated p-4 sm:p-5 text-[#382820] z-50 transition-all`}
      >
        {/* SETTINGS POPOVER: Language + Text Size only */}
        {active === 'settings' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#E9D4AE] pb-2.5">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#614337]" />
                <h2 className="font-extrabold text-sm">{t.homeScene.settingsTitle}</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.homeScene.closeLabel}
                className="p-1.5 rounded-xl hover:bg-[#F5E1BA] text-[#79513A] transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#79513A]">
                {t.homeScene.languageHeading}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {langOptions.map(opt => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLanguage(opt.code)}
                    className={`min-h-[44px] px-2 py-2 rounded-2xl text-xs font-extrabold border transition ${
                      language === opt.code
                        ? 'bg-[#FFBC4C] text-[#382820] border-[#D89B42] shadow-sm'
                        : 'bg-[#FFFDF7] text-[#614337] border-[#E9D4AE] hover:bg-[#F5E1BA]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#79513A] flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5" />
                  <span>{t.homeScene.textSizeHeading}</span>
                </p>
                <span className="text-[11px] font-mono font-bold text-[#614337]">{deltaLabel}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={decreaseFontSize}
                  disabled={fontSizeStep <= -MAX_STEPS}
                  aria-label={t.header.fontDecrease}
                  className="min-h-[44px] rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] hover:bg-[#FFBC4C] disabled:opacity-35 disabled:hover:bg-[#FFFDF7] disabled:cursor-not-allowed font-black text-sm text-[#382820] transition"
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={resetFontSize}
                  aria-label={t.header.fontReset}
                  className={`min-h-[44px] rounded-2xl border font-black text-sm transition ${
                    fontSizeStep === 0
                      ? 'bg-[#81ae46]/20 border-[#81ae46]/45 text-[#24420A]'
                      : 'bg-[#F5E1BA] border-[#E9D4AE] text-[#382820] hover:bg-[#FFBC4C]'
                  }`}
                >
                  A
                </button>
                <button
                  type="button"
                  onClick={increaseFontSize}
                  disabled={fontSizeStep >= MAX_STEPS}
                  aria-label={t.header.fontIncrease}
                  className="min-h-[44px] rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] hover:bg-[#FFBC4C] disabled:opacity-35 disabled:hover:bg-[#FFFDF7] disabled:cursor-not-allowed font-black text-sm text-[#382820] transition"
                >
                  A+
                </button>
              </div>
            </div>
          </div>
        )}

        {/* REMINDERS POPOVER: Real offlineDB.reminders only */}
        {active === 'bell' && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between border-b border-[#E9D4AE] pb-2.5">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#B85A2B]" />
                <h2 className="font-extrabold text-sm">{t.homeScene.remindersTitle}</h2>
                {pendingReminders.length > 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D76A2E]/15 text-[#B85A2B] border border-[#D76A2E]/30">
                    {pendingReminders.length} {t.homeScene.pendingSuffix}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.homeScene.closeLabel}
                className="p-1.5 rounded-xl hover:bg-[#F5E1BA] text-[#79513A] transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {pendingReminders.length > 0 ? (
              <ul className="space-y-2 max-h-60 overflow-y-auto pr-0.5">
                {pendingReminders.slice(0, 4).map(rem => (
                  <li
                    key={rem.id}
                    className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] space-y-0.5"
                  >
                    <p className="text-xs font-bold text-[#382820] leading-snug">
                      {getReminderTitle(rem)}
                    </p>
                    <p className="text-[11px] text-[#79513A] font-medium">
                      {getReminderCow(rem) ? `${getReminderCow(rem)} • ` : ''}
                      {t.homeScene.duePrefix}: {rem.due_date.slice(0, 10)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-4 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] text-center space-y-1.5">
                <Calendar className="w-6 h-6 text-[#81ae46] mx-auto" />
                <p className="text-xs font-bold text-[#382820]">
                  {t.homeScene.remindersEmptyTitle}
                </p>
                <p className="text-[11px] text-[#79513A] leading-relaxed">
                  {t.homeScene.remindersEmptyDesc}
                </p>
              </div>
            )}

            <Link
              href="/calendar"
              onClick={onClose}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] rounded-2xl text-xs font-black shadow-tactile transition"
            >
              <Calendar className="w-4 h-4" />
              <span>{t.homeScene.openCalendar}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* PROFILE POPOVER: Editable local profile (persisted in localStorage, zero fake data) */}
        {active === 'profile' && (
          <div className="space-y-3.5">
            {/* Header */}
            <div className="flex items-start justify-between gap-2 border-b border-[#E9D4AE] pb-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-[#81ae46]/20 border border-[#81ae46]/40 flex items-center justify-center text-[#24420A] font-black text-base flex-shrink-0">
                  {avatarInitial ? avatarInitial : <User className="w-5 h-5" />}
                </div>
                <div className="min-w-0">
                  <h2 className="font-extrabold text-sm leading-tight truncate">
                    {greetingHeading}
                  </h2>
                  <p className="text-[11px] text-[#79513A] font-medium truncate">
                    {profile.role ? roleLabels[profile.role] : t.homeScene.profileSubtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.homeScene.closeLabel}
                className="p-1.5 rounded-xl hover:bg-[#F5E1BA] text-[#79513A] transition flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {savedNotice && (
              <div className="p-2.5 rounded-2xl bg-[#EAF3DF] border border-[#81ae46]/45 text-[#24420A] text-[11px] font-bold flex items-center gap-2">
                <Check className="w-4 h-4 flex-shrink-0" />
                <span>{t.homeScene.profileSavedNotice}</span>
              </div>
            )}

            {isEditingProfile ? (
              <form onSubmit={handleSaveProfile} className="space-y-2.5">
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-[#614337]">
                    {t.homeScene.profileFields.fullName}
                  </label>
                  <input
                    type="text"
                    value={draft.fullName}
                    onChange={e => setDraft(d => ({ ...d, fullName: e.target.value }))}
                    placeholder={t.homeScene.profileFields.fullNamePlaceholder}
                    className={inputClass}
                    autoFocus
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-[#614337]">
                      {t.homeScene.profileFields.role}
                    </label>
                    <select
                      value={draft.role}
                      onChange={e =>
                        setDraft(d => ({ ...d, role: e.target.value as LocalProfileRole }))
                      }
                      className={inputClass}
                    >
                      <option value="">{t.homeScene.profileFields.roleUnset}</option>
                      <option value="farmer">{t.homeScene.profileFields.roleFarmer}</option>
                      <option value="paravet">{t.homeScene.profileFields.roleParavet}</option>
                      <option value="veterinarian">{t.homeScene.profileFields.roleVet}</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-[#614337]">
                      {t.homeScene.profileFields.phone}
                    </label>
                    <input
                      type="tel"
                      value={draft.phone}
                      onChange={e => setDraft(d => ({ ...d, phone: e.target.value }))}
                      placeholder={t.homeScene.profileFields.phonePlaceholder}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-[#614337]">
                      {t.homeScene.profileFields.village}
                    </label>
                    <input
                      type="text"
                      value={draft.village}
                      onChange={e => setDraft(d => ({ ...d, village: e.target.value }))}
                      placeholder={t.homeScene.profileFields.villagePlaceholder}
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-[#614337]">
                      {t.homeScene.profileFields.district}
                    </label>
                    <input
                      type="text"
                      value={draft.district}
                      onChange={e => setDraft(d => ({ ...d, district: e.target.value }))}
                      placeholder={t.homeScene.profileFields.districtPlaceholder}
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-[#614337]">
                      {t.homeScene.profileFields.state}
                    </label>
                    <input
                      type="text"
                      value={draft.state}
                      onChange={e => setDraft(d => ({ ...d, state: e.target.value }))}
                      placeholder={t.homeScene.profileFields.statePlaceholder}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-[#614337]">
                    {t.homeScene.profileFields.notes}
                  </label>
                  <textarea
                    rows={2}
                    value={draft.notes}
                    onChange={e => setDraft(d => ({ ...d, notes: e.target.value }))}
                    placeholder={t.homeScene.profileFields.notesPlaceholder}
                    className={`${inputClass} resize-none`}
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] rounded-2xl text-xs font-black shadow-tactile transition"
                  >
                    <Check className="w-4 h-4" />
                    <span>{t.homeScene.profileSaveBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="min-h-[42px] px-3.5 rounded-2xl bg-[#FFFDF7] hover:bg-[#F5E1BA] text-[#614337] border border-[#E9D4AE] text-xs font-bold transition"
                  >
                    {t.homeScene.profileCancelBtn}
                  </button>
                  {hasAnySavedDetails && (
                    <button
                      type="button"
                      onClick={handleClearProfile}
                      title={t.homeScene.profileClearBtn}
                      aria-label={t.homeScene.profileClearBtn}
                      className="min-h-[42px] px-2.5 rounded-2xl bg-[#FFFDF7] hover:bg-[#FDEDEC] text-[#79513A] hover:text-[#C0392B] border border-[#E9D4AE] transition"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </form>
            ) : (
              <>
                {/* User-entered details (rendered only when saved by user) */}
                {(locationText || profile.phone || profile.notes) && (
                  <div className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] space-y-1.5 text-xs text-[#382820]">
                    {locationText && (
                      <p className="flex items-center gap-2 font-medium text-[#614337]">
                        <MapPin className="w-3.5 h-3.5 text-[#B85A2B] flex-shrink-0" />
                        <span>{locationText}</span>
                      </p>
                    )}
                    {profile.phone && (
                      <p className="flex items-center gap-2 font-medium text-[#614337]">
                        <Phone className="w-3.5 h-3.5 text-[#3B5E1A] flex-shrink-0" />
                        <span>{profile.phone}</span>
                      </p>
                    )}
                    {profile.notes && (
                      <p className="text-[11px] text-[#79513A] leading-relaxed pt-1 border-t border-[#E9D4AE]/60">
                        {profile.notes}
                      </p>
                    )}
                  </div>
                )}

                <div className="p-3 rounded-2xl bg-[#F5E1BA]/55 border border-[#E9D4AE] flex items-start gap-2 text-[11px] text-[#614337] leading-relaxed font-medium">
                  <ShieldCheck className="w-4 h-4 text-[#3B5E1A] flex-shrink-0 mt-0.5" />
                  <span>{t.homeScene.profileLocalNote}</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE]">
                    <p className="text-[10px] font-bold uppercase text-[#79513A]">
                      {t.homeScene.profileLanguageLabel}
                    </p>
                    <p className="text-xs font-extrabold text-[#382820] mt-0.5">
                      {t.languageNames[language]}
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE]">
                    <p className="text-[10px] font-bold uppercase text-[#79513A]">
                      {t.homeScene.profileHerdCountLabel}
                    </p>
                    <p className="text-xs font-extrabold text-[#382820] mt-0.5">
                      {cows.length > 0 ? `${cows.length} ${t.homeScene.cowsCountSuffix}` : '0'}
                    </p>
                  </div>
                </div>

                {cows.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {cows.slice(0, 4).map(c => (
                      <span
                        key={c.id}
                        className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#EAF3DF] text-[#24420A] border border-[#81ae46]/35"
                      >
                        <HeartPulse className="w-3 h-3" />
                        <span>{getCowName(c)}</span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-[#79513A] font-medium text-center py-1">
                    {t.homeScene.profileEmptyHerd}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={handleStartEdit}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] rounded-2xl text-xs font-black shadow-tactile transition"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>{t.homeScene.profileEditBtn}</span>
                  </button>

                  <Link
                    href="/cows"
                    onClick={onClose}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-[#614337] hover:bg-[#4E352B] text-white rounded-2xl text-xs font-bold transition"
                  >
                    <HeartPulse className="w-3.5 h-3.5 text-[#FFBC4C]" />
                    <span className="truncate">{t.homeScene.profileOpenCows}</span>
                  </Link>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
