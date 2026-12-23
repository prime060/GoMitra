import fs from 'fs';
import path from 'path';
import { FarmerPersona, LiteracyLevel, CowExperienceLevel } from './types';
import { SupportedLanguage } from '../types';

const QUALITY_LAB_DATA_DIR = path.join(process.cwd(), 'data', 'quality-lab');
const PERSONAS_FILE = path.join(QUALITY_LAB_DATA_DIR, 'personas.json');

const FIRST_NAMES_TE = [
  'Ramaiah', 'Subbarao', 'Venkanna', 'Lakshmi', 'Padmavathi', 'Srinivas', 'Narasimha', 'Anitha',
  'Satyavati', 'Prabhakar', 'Mallesh', 'Kavitha', 'Raghava', 'Sujatha', 'Nagesh', 'Bhagyamma',
  'Koteswara', 'Savithri', 'Balaiah', 'Venkatesh', 'Sarada', 'Haribabu', 'Rajeshwari', 'Veeranna',
  'Govindu', 'Durgamma', 'Pullaiah', 'Swathi', 'Madhava', 'Yellamma', 'Sivaiah', 'Manjula', 'Ramana', 'Krishnamurthy',
];

const FIRST_NAMES_HI = [
  'Ramesh', 'Suresh', 'Sunita', 'Kamlesh', 'Dinesh', 'Meena', 'Brijesh', 'Geeta',
  'Mahendra', 'Kiran', 'Harish', 'Shanti', 'Vikram', 'Radha', 'Santosh', 'Poonam',
  'Naresh', 'Rekha', 'Gopal', 'Urmila', 'Mukesh', 'Saroj', 'Devendra', 'Babita',
  'Jagdish', 'Savitri', 'Kailash', 'Anita', 'Rajendra', 'Pushpa', 'Omprakash', 'Champa', 'Mohan',
];

const FIRST_NAMES_EN = [
  'Prakash', 'Anand', 'Deepak', 'Nandini', 'Karthik', 'Shoba', 'Ravi', 'Meera',
  'Arjun', 'Latha', 'Sandeep', 'Gayatri', 'Ganesh', 'Vani', 'Ashok', 'Indira',
  'Nikhil', 'Sudha', 'Murali', 'Suma', 'Venu', 'Hema', 'Kishore', 'Usha',
  'Surya', 'Asha', 'Rohith', 'Vidya', 'Raghu', 'Nirmala', 'Teja', 'Bindu', 'Pavan',
];

const TE_REGIONS = ['Guntur', 'Prakasam', 'Karimnagar', 'Nalgonda', 'Khammam', 'Chittoor', 'Anantapur', 'Warangal', 'Nellore', 'Kurnool'];
const HI_REGIONS = ['Mathura', 'Varanasi', 'Jaipur', 'Udaipur', 'Bhopal', 'Indore', 'Patna', 'Nagpur', 'Jodhpur', 'Hisar'];
const SOUTH_SEMI = ['Vijayawada Outskirts', 'Tirupati Rural', 'Hyderabad Outskirts', 'Vizag Rural', 'Mysuru Rural', 'Coimbatore Rural', 'Pune Outskirts', 'Nashik Rural'];

const LITERACY_LEVELS: LiteracyLevel[] = ['basic', 'primary', 'secondary', 'graduate'];
const EXPERIENCES: CowExperienceLevel[] = ['new_owner', 'smallholder', 'experienced_dairy', 'goshala_caretaker'];
const TYPO_RATES: ('low' | 'medium' | 'high')[] = ['low', 'medium', 'high'];

const STYLES_BY_LANG: Record<SupportedLanguage, FarmerPersona['communicationStyle'][]> = {
  en: ['simple_english', 'voice_transcription', 'romanized_mixed'],
  hi: ['everyday_hindi', 'hinglish', 'voice_transcription', 'romanized_mixed'],
  te: ['everyday_telugu', 'telugu_english', 'voice_transcription', 'romanized_mixed'],
};

const TRAIT_POOL = [
  'Uses short 2–5 word voice notes',
  'Often skips duration or age unless asked',
  'Mixes English words into native speech',
  'Sometimes switches language mid-chat',
  'Asks "why" before trusting a home paste',
  'Repeats symptoms in simpler words if confused',
  'Adds a second cow symptom midway',
  'Uses phonetic Roman spellings (e.g. aavu, gaay, macchar)',
  'Prefers natural/herbal options before medicines',
  'Sends casual greetings or jokes between questions',
];

export function buildSeed100Personas(): FarmerPersona[] {
  const personas: FarmerPersona[] = [];
  const now = new Date('2026-12-18T00:00:00Z').toISOString();

  for (let i = 0; i < 100; i++) {
    const langCycle: SupportedLanguage = i < 34 ? 'te' : i < 67 ? 'hi' : 'en';
    const localIdx = langCycle === 'te' ? i : langCycle === 'hi' ? i - 34 : i - 67;

    const firstName =
      langCycle === 'te'
        ? FIRST_NAMES_TE[localIdx % FIRST_NAMES_TE.length]
        : langCycle === 'hi'
        ? FIRST_NAMES_HI[localIdx % FIRST_NAMES_HI.length]
        : FIRST_NAMES_EN[localIdx % FIRST_NAMES_EN.length];

    const state =
      langCycle === 'te'
        ? TE_REGIONS[i % TE_REGIONS.length]
        : langCycle === 'hi'
        ? HI_REGIONS[i % HI_REGIONS.length]
        : SOUTH_SEMI[i % SOUTH_SEMI.length];

    const background: 'rural' | 'semi_urban' = i % 4 === 3 ? 'semi_urban' : 'rural';
    const literacy = LITERACY_LEVELS[(i + (background === 'rural' ? 0 : 2)) % LITERACY_LEVELS.length];
    const experience = EXPERIENCES[(i * 3) % EXPERIENCES.length];
    const styles = STYLES_BY_LANG[langCycle];
    const style = styles[i % styles.length];
    const typoRate = literacy === 'basic' || style === 'voice_transcription' ? 'high' : TYPO_RATES[i % TYPO_RATES.length];

    const traitA = TRAIT_POOL[i % TRAIT_POOL.length];
    const traitB = TRAIT_POOL[(i + 3) % TRAIT_POOL.length];

    personas.push({
      id: `farmer-${String(i + 1).padStart(3, '0')}`,
      name: `${firstName}${i >= 90 ? ` ${i - 89}` : ''}`,
      age: 23 + ((i * 7) % 49),
      state,
      background,
      literacy,
      experience,
      herdSize: experience === 'goshala_caretaker' ? 18 + (i % 45) : 1 + (i % 6),
      primaryLanguage: langCycle,
      communicationStyle: style,
      typoRate,
      sampleTraits: traitA === traitB ? [traitA] : [traitA, traitB],
      createdBy: 'seed',
      createdAt: now,
    });
  }

  return personas;
}

export function loadOrInitializePersonas(): FarmerPersona[] {
  try {
    if (fs.existsSync(PERSONAS_FILE)) {
      const raw = fs.readFileSync(PERSONAS_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length >= 100) {
        return parsed as FarmerPersona[];
      }
    }
  } catch {
    // Re-seed if missing or corrupted
  }

  const seeded = buildSeed100Personas();
  savePersonas(seeded);
  return seeded;
}

export function savePersonas(personas: FarmerPersona[]): void {
  fs.mkdirSync(QUALITY_LAB_DATA_DIR, { recursive: true });
  fs.writeFileSync(PERSONAS_FILE, JSON.stringify(personas, null, 2), 'utf8');
}

export function addCustomPersona(input: Omit<FarmerPersona, 'id' | 'createdBy' | 'createdAt'>): FarmerPersona {
  const existing = loadOrInitializePersonas();
  const nextPersona: FarmerPersona = {
    ...input,
    id: `farmer-${String(existing.length + 1).padStart(3, '0')}`,
    createdBy: 'user',
    createdAt: new Date().toISOString(),
  };
  const updated = [...existing, nextPersona];
  savePersonas(updated);
  return nextPersona;
}
