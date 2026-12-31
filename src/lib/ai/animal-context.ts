import { offlineDB } from '@/lib/offline/db';
import { Cow, HealthRecord, Reminder, SupportedLanguage } from '@/lib/types';

export interface AuthorizedAnimalHealthEntry {
  incident_date: string;
  symptoms: string[];
  treatment_applied: string;
  is_traditional_treatment: boolean;
  veterinarian_consulted: boolean;
  veterinarian_name?: string;
  diagnosis_notes?: string;
  follow_up_date?: string;
}

export interface AuthorizedAnimalReminder {
  title: string;
  due_date: string;
  reminder_type: string;
  is_completed: boolean;
}

export interface AuthorizedAnimalContext {
  id: string;
  owner_id: string;
  name: string;
  breed: string;
  species: string;
  gender: 'cow' | 'bull' | 'heifer' | 'calf';
  age_years?: number;
  tag_number?: string;
  lactation_stage?: string;
  calving_count?: number;
  daily_milk_yield_liters?: number;
  vaccination_status?: string;
  medical_notes?: string;
  photo_url?: string;
  recentHealthRecords: AuthorizedAnimalHealthEntry[];
  upcomingReminders: AuthorizedAnimalReminder[];
  missingFields: string[];
  loadedAt: string;
}

const DEFAULT_DEMO_OWNER_ID = 'user-demo';

/**
 * Loads an authorized animal profile and available local offlineDB records
 * for the active user scope without fabricating missing history or modifying records.
 */
export async function loadAuthorizedAnimalContext(
  cowId: string,
  ownerId: string = DEFAULT_DEMO_OWNER_ID
): Promise<AuthorizedAnimalContext | null> {
  if (!cowId || typeof cowId !== 'string') return null;

  const cow: Cow | undefined = await offlineDB.cows.get(cowId);
  if (!cow) return null;

  // Enforce ownership check — only allow animals belonging to the active user scope
  if (cow.owner_id && cow.owner_id !== ownerId) {
    return null;
  }

  let healthRows: HealthRecord[] = [];
  let reminderRows: Reminder[] = [];

  try {
    healthRows = await offlineDB.healthRecords
      .where('cow_id')
      .equals(cow.id)
      .toArray();
    healthRows.sort((a, b) => (b.incident_date || '').localeCompare(a.incident_date || ''));
  } catch {
    healthRows = [];
  }

  try {
    reminderRows = await offlineDB.reminders
      .where('cow_id')
      .equals(cow.id)
      .toArray();
    reminderRows.sort((a, b) => (a.due_date || '').localeCompare(b.due_date || ''));
  } catch {
    reminderRows = [];
  }

  // Honestly record which standard clinical/care sections are not stored in the current DB schema
  const missingFields: string[] = [
    'weight and growth history',
    'daily feeding and nutrition logs',
    'milk production time-series history',
  ];

  if (typeof cow.age_years !== 'number') missingFields.push('exact age');
  if (!cow.vaccination_status?.trim()) missingFields.push('vaccination status');
  if (!cow.medical_notes?.trim()) missingFields.push('caretaker observations / medical notes');
  if (healthRows.length === 0) missingFields.push('past health incident records');
  if (reminderRows.length === 0) missingFields.push('scheduled reminders / deworming dates');
  if (cow.gender === 'cow' && typeof cow.calving_count !== 'number') {
    missingFields.push('calving count');
  }
  if (cow.gender === 'cow') {
    missingFields.push('detailed pregnancy timeline dates');
  }

  return {
    id: cow.id,
    owner_id: cow.owner_id || ownerId,
    name: cow.name_en || cow.name,
    breed: cow.breed_en || cow.breed,
    species: cow.species,
    gender: cow.gender || 'cow',
    age_years: cow.age_years,
    tag_number: cow.tag_number,
    lactation_stage: cow.lactation_stage,
    calving_count: cow.calving_count,
    daily_milk_yield_liters: cow.daily_milk_yield_liters,
    vaccination_status: cow.vaccination_status_en || cow.vaccination_status,
    medical_notes: cow.medical_notes_en || cow.medical_notes,
    photo_url: cow.photo_url,
    recentHealthRecords: healthRows.slice(0, 6).map(r => ({
      incident_date: r.incident_date,
      symptoms: Array.isArray(r.symptoms) ? r.symptoms.slice(0, 6) : [],
      treatment_applied: r.treatment_applied,
      is_traditional_treatment: Boolean(r.is_traditional_treatment),
      veterinarian_consulted: Boolean(r.veterinarian_consulted),
      veterinarian_name: r.veterinarian_name,
      diagnosis_notes: r.diagnosis_notes,
      follow_up_date: r.follow_up_date,
    })),
    upcomingReminders: reminderRows.slice(0, 6).map(rem => ({
      title: rem.title_en || rem.title_te || rem.reminder_type,
      due_date: rem.due_date,
      reminder_type: rem.reminder_type,
      is_completed: Boolean(rem.is_completed),
    })),
    missingFields,
    loadedAt: new Date().toISOString(),
  };
}

/**
 * Sanitizes incoming animalContext on the server so malformed or oversized payloads are rejected safely.
 */
export function sanitizeAnimalContext(raw: unknown): AuthorizedAnimalContext | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const id = typeof obj.id === 'string' ? obj.id.trim().slice(0, 80) : '';
  const name = typeof obj.name === 'string' ? obj.name.trim().slice(0, 80) : '';
  if (!id || !name) return null;

  const allowedGenders = new Set(['cow', 'bull', 'heifer', 'calf']);
  const gender =
    typeof obj.gender === 'string' && allowedGenders.has(obj.gender)
      ? (obj.gender as AuthorizedAnimalContext['gender'])
      : 'cow';

  const recentHealthRecords = Array.isArray(obj.recentHealthRecords)
    ? obj.recentHealthRecords.slice(0, 6).map(r => {
        const rec = (r || {}) as Record<string, unknown>;
        return {
          incident_date: typeof rec.incident_date === 'string' ? rec.incident_date.slice(0, 32) : '',
          symptoms: Array.isArray(rec.symptoms)
            ? rec.symptoms.slice(0, 6).map(s => String(s).slice(0, 80))
            : [],
          treatment_applied:
            typeof rec.treatment_applied === 'string' ? rec.treatment_applied.slice(0, 240) : '',
          is_traditional_treatment: Boolean(rec.is_traditional_treatment),
          veterinarian_consulted: Boolean(rec.veterinarian_consulted),
          veterinarian_name:
            typeof rec.veterinarian_name === 'string' ? rec.veterinarian_name.slice(0, 80) : undefined,
          diagnosis_notes:
            typeof rec.diagnosis_notes === 'string' ? rec.diagnosis_notes.slice(0, 200) : undefined,
          follow_up_date:
            typeof rec.follow_up_date === 'string' ? rec.follow_up_date.slice(0, 32) : undefined,
        };
      })
    : [];

  const upcomingReminders = Array.isArray(obj.upcomingReminders)
    ? obj.upcomingReminders.slice(0, 6).map(r => {
        const rem = (r || {}) as Record<string, unknown>;
        return {
          title: typeof rem.title === 'string' ? rem.title.slice(0, 120) : '',
          due_date: typeof rem.due_date === 'string' ? rem.due_date.slice(0, 32) : '',
          reminder_type: typeof rem.reminder_type === 'string' ? rem.reminder_type.slice(0, 40) : '',
          is_completed: Boolean(rem.is_completed),
        };
      })
    : [];

  const missingFields = Array.isArray(obj.missingFields)
    ? obj.missingFields.slice(0, 12).map(m => String(m).slice(0, 80))
    : [];

  return {
    id,
    owner_id: typeof obj.owner_id === 'string' ? obj.owner_id.slice(0, 80) : DEFAULT_DEMO_OWNER_ID,
    name,
    breed: typeof obj.breed === 'string' ? obj.breed.trim().slice(0, 60) : 'Indigenous breed',
    species: typeof obj.species === 'string' ? obj.species.trim().slice(0, 40) : 'indigenous_cow',
    gender,
    age_years: typeof obj.age_years === 'number' && Number.isFinite(obj.age_years) ? obj.age_years : undefined,
    tag_number: typeof obj.tag_number === 'string' ? obj.tag_number.trim().slice(0, 40) : undefined,
    lactation_stage:
      typeof obj.lactation_stage === 'string' ? obj.lactation_stage.trim().slice(0, 40) : undefined,
    calving_count:
      typeof obj.calving_count === 'number' && Number.isFinite(obj.calving_count)
        ? obj.calving_count
        : undefined,
    daily_milk_yield_liters:
      typeof obj.daily_milk_yield_liters === 'number' && Number.isFinite(obj.daily_milk_yield_liters)
        ? obj.daily_milk_yield_liters
        : undefined,
    vaccination_status:
      typeof obj.vaccination_status === 'string' ? obj.vaccination_status.trim().slice(0, 160) : undefined,
    medical_notes:
      typeof obj.medical_notes === 'string' ? obj.medical_notes.trim().slice(0, 320) : undefined,
    photo_url: typeof obj.photo_url === 'string' ? obj.photo_url.slice(0, 200) : undefined,
    recentHealthRecords,
    upcomingReminders,
    missingFields,
    loadedAt: typeof obj.loadedAt === 'string' ? obj.loadedAt.slice(0, 40) : new Date().toISOString(),
  };
}

/**
 * Checks whether the user is asking specifically about the connected animal's stored profile/records.
 */
export function isAnimalRecordQuestion(query: string, animalName?: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return false;
  const recordIntent =
    /\b(what do you know|tell me about|profile|records?|history|vaccination|vaccines?|deworming|milk yield|how much milk|calving|lactation|age|breed|tag|reminders?|notes?|observations?|past issues?|previous health|missing|what is recorded)\b/i.test(
      q
    );
  const refersToThisAnimal =
    /\b(her|his|my cow|my bull|my calf|this cow|this bull|this calf|this animal|she|he)\b/i.test(q) ||
    (animalName ? q.includes(animalName.toLowerCase()) : false);
  // Avoid intercepting active clinical symptoms like "my cow has fever" or "how to check if cow is pregnant"
  const activeSymptom =
    /\b(fever|bleed|bloat|cough|diarrh|swoll|not eating|not standing|unable to stand|pregnant\?|check if|after.*gives birth|limp|injury|wound|pain|vomit|salivat|mastitis)\b/i.test(
      q
    );
  return recordIntent && refersToThisAnimal && !activeSymptom;
}

/**
 * Formats an honest, grounded summary of the connected animal's recorded vs missing information.
 * Clearly separates historical records from any new/current symptoms.
 */
export function buildAnimalRecordSummaryResponse(
  ctx: AuthorizedAnimalContext,
  language: SupportedLanguage
): string {
  const recordedLines: string[] = [
    `• **Name:** ${ctx.name}${ctx.tag_number ? ` (Tag: ${ctx.tag_number})` : ''}`,
    `• **Breed / Type:** ${ctx.breed} (${ctx.gender})`,
  ];

  if (typeof ctx.age_years === 'number') recordedLines.push(`• **Age:** ${ctx.age_years} years`);
  if (ctx.lactation_stage && ctx.lactation_stage !== 'not_applicable') {
    recordedLines.push(`• **Lactation stage:** ${ctx.lactation_stage.replace(/_/g, ' ')}`);
  }
  if (typeof ctx.calving_count === 'number') {
    recordedLines.push(`• **Recorded calvings:** ${ctx.calving_count}`);
  }
  if (typeof ctx.daily_milk_yield_liters === 'number') {
    recordedLines.push(`• **Current recorded milk yield:** ${ctx.daily_milk_yield_liters} L/day (single snapshot — no historical trend stored)`);
  }
  if (ctx.vaccination_status) {
    recordedLines.push(`• **Vaccination status (profile note):** ${ctx.vaccination_status}`);
  }
  if (ctx.medical_notes) {
    recordedLines.push(`• **Historical caretaker notes:** ${ctx.medical_notes}`);
  }

  const healthSection =
    ctx.recentHealthRecords.length > 0
      ? ctx.recentHealthRecords
          .map(
            r =>
              `• **${r.incident_date || 'Undated'}** — ${r.symptoms.join(', ') || 'Recorded observation'}` +
              (r.treatment_applied ? ` | Care noted: ${r.treatment_applied}` : '') +
              (r.veterinarian_consulted
                ? ` (Vet consulted${r.veterinarian_name ? `: ${r.veterinarian_name}` : ''})`
                : '')
          )
          .join('\n')
      : `• No past health incident records are saved for ${ctx.name} yet.`;

  const reminderSection =
    ctx.upcomingReminders.length > 0
      ? ctx.upcomingReminders
          .map(
            rem =>
              `• **${rem.due_date || 'Scheduled'}** — ${rem.title} (${rem.is_completed ? 'completed' : 'pending'})`
          )
          .join('\n')
      : `• No reminders or deworming dates are saved for ${ctx.name} yet.`;

  const missingLine =
    ctx.missingFields.length > 0
      ? ctx.missingFields.map(m => `• ${m}`).join('\n')
      : '• None noted.';

  const header =
    language === 'te'
      ? `📋 **${ctx.name} కోసం సేవ్ చేసిన వివరాలు (రికార్డు సమీక్ష):**`
      : language === 'hi'
      ? `📋 **${ctx.name} के उपलब्ध रिकॉर्ड की जानकारी:**`
      : `📋 **Here is what I have on file for ${ctx.name}:**`;

  const disclaimer =
    language === 'te'
      ? `ఇవి *పాత రికార్డులు* మాత్రమే — ప్రస్తుత లక్షణాలు వేరుగా ఉంటే దయచేసి చెప్పండి. నేను మీ అనుమతి లేకుండా ఏ ఆరోగ్య రికార్డునూ మార్చను.`
      : language === 'hi'
      ? `ये केवल *पिछले सहेजे गए रिकॉर्ड* हैं — यदि आज कोई नया लक्षण है तो कृपया बताएं। मैं आपकी सहमति के बिना कोई रिकॉर्ड नहीं बदलती।`
      : `*These are historical records only — not current symptoms. I never fabricate missing data or overwrite ${ctx.name}'s health records automatically.*`;

  return [
    header,
    recordedLines.join('\n'),
    `**Past Health Incidents (Historical)**\n${healthSection}`,
    `**Saved Reminders**\n${reminderSection}`,
    `**Not Currently Recorded (Missing Data)**\n${missingLine}`,
    disclaimer,
    `What would you like to check for ${ctx.name} today?`,
  ].join('\n\n');
}
