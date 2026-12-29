import { SupportedLanguage } from '../types';
import { RagTurn } from './context';

export type AnimalType =
  | 'bull'
  | 'bullock'
  | 'ox'
  | 'cow'
  | 'heifer'
  | 'male_calf'
  | 'female_calf'
  | 'calf'
  | 'unknown';

export type AnimalSex = 'male' | 'female' | 'unknown';

export type SymptomStatus = 'present' | 'absent' | 'uncertain';

export interface TrackedSymptom {
  name: string;
  status: SymptomStatus;
  turnIndex: number;
  evidence: string;
}

export interface AnimalCaseState {
  animal_id: string;
  species: 'cattle';
  animal_type: AnimalType;
  sex: AnimalSex;
  breed: string | null;
  age_months: number | null;
  location: string | null;
  symptoms: TrackedSymptom[];
  symptom_duration: string | null;
  negated_symptoms: string[];
  liquid_exposure: 'yes' | 'no' | 'unknown';
  feeding_history: string[];
  water_intake: string | null;
  recent_events: string[];
  human_danger: boolean;
  emergency_status: 'none' | 'today' | 'urgent_now' | 'human_danger';
  unresolved_emergencies: string[];
  standing_resolved: boolean;
  previous_questions: string[];
  confirmed_information: string[];
  unconfirmed_information: string[];
  preferred_language: SupportedLanguage | 'mixed' | 'romanized';
  mixed_animal_ambiguous: boolean;
  explicit_corrections: string[];
  milk_before_l: number | null;
  milk_now_l: number | null;
  calf_rejected: boolean;
  is_new_case_switch: boolean;
  is_explicit_correction: boolean;
}

export interface MultiAnimalMemory {
  cases: AnimalCaseState[];
  activeCaseId: string;
  activeCase: AnimalCaseState;
  latestTurnIsCorrection: boolean;
  latestTurnIsNewAnimal: boolean;
  latestTurnIsMixedAmbiguous: boolean;
  latestTurnDeniedExposure: boolean;
  latestTurnAffirmedExposure: boolean;
  latestTurnResolvedStanding: boolean;
  latestTurnAsksGrowth: boolean;
  latestTurnIsSpeculative: boolean;
  latestTurnHasCough: boolean;
  latestTurnHasDown: boolean;
  latestTurnHasBreathing: boolean;
  latestTurnHasThreat: boolean;
}

const KNOWN_BREEDS = [
  'Ongole', 'Gir', 'Sahiwal', 'Punganur', 'Deoni', 'Kangayam', 'Pulikulam',
  'Umblachery', 'Bargur', 'Vechur', 'Malnad Gidda', 'Hallikar', 'Amrit Mahal',
  'Kankrej', 'Rathi', 'Tharparkar', 'Red Sindhi', 'Khillari', 'Hariana', 'Nimari',
  'Dangi', 'Gaolao', 'Kherigarh', 'Mewati', 'Nagori', 'Ponwar', 'Siri', 'Kenkatha',
  'Bachaur', 'Gangatiri', 'Sanchori', 'Krishna Valley', 'Badri', 'Belahi', 'Lakhimi',
];

function createEmptyCase(id: string, lang: SupportedLanguage = 'en'): AnimalCaseState {
  return {
    animal_id: id,
    species: 'cattle',
    animal_type: 'unknown',
    sex: 'unknown',
    breed: null,
    age_months: null,
    location: null,
    symptoms: [],
    symptom_duration: null,
    negated_symptoms: [],
    liquid_exposure: 'unknown',
    feeding_history: [],
    water_intake: null,
    recent_events: [],
    human_danger: false,
    emergency_status: 'none',
    unresolved_emergencies: [],
    standing_resolved: false,
    previous_questions: [],
    confirmed_information: [],
    unconfirmed_information: [],
    preferred_language: lang,
    mixed_animal_ambiguous: false,
    explicit_corrections: [],
    milk_before_l: null,
    milk_now_l: null,
    calf_rejected: false,
    is_new_case_switch: false,
    is_explicit_correction: false,
  };
}

function normForMemory(raw: string): string {
  return (raw || '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/\b(countinuosly|continously|continuosly|contineously|continusly)\b/g, 'continuously')
    .replace(/\b(mousquitos?|mosqito)\b/g, 'mosquitoes')
    .replace(/\s+/g, ' ')
    .trim();
}

function inferSex(type: AnimalType): AnimalSex {
  if (type === 'bull' || type === 'bullock' || type === 'ox' || type === 'male_calf') return 'male';
  if (type === 'cow' || type === 'heifer' || type === 'female_calf') return 'female';
  return 'unknown';
}

function detectCorrectionPhrase(q: string): boolean {
  return /\b(i said|i meant|sorry|correction|actually it is|actually he is|actually she is|not (?:a )?(?:cow|bull|bullock|ox|heifer|calf)|it is a bull|he is a bull|bull not cow|cow not bull|bull calf)\b|బదులుగా|ఆవు కాదు|గాయ్ నహీ|गाय नहीं/i.test(
    q
  );
}

function detectNewAnimalPhrase(q: string): boolean {
  return /\b(another|different|other|second|separate|new)\s+(bull|bullock|ox|cow|calf|heifer|animal)\b|\bit is the other animal\b|\bother animal\b|\bvere (aavu|eddu|pashuvu)\b|\bdoosr[ai]\s+(gaay|bail|saand)\b|మరో\s*(ఆవు|ఎద్దు|దూడ)|दूसरा\s*(बैल|सांड|गाय|बछड़ा)/i.test(
    q
  );
}

interface AnimalMentionResult {
  type: AnimalType | null;
  ambiguous: boolean;
  isCorrection: boolean;
}

function detectAnimalMention(q: string): AnimalMentionResult {
  const isCorr = detectCorrectionPhrase(q);

  // Explicit "X not Y" pattern (e.g., "i said bull not cow", "sorry it is a bull calf")
  const explicitBullCalf = /\b(bull\s*calf|male\s*calf|he\s*calf)\b|మగ\s*దూడ|नर\s*बछड़ा|బచ్చడా/i.test(q);
  if (explicitBullCalf) return { type: 'male_calf', ambiguous: false, isCorrection: isCorr };

  const explicitFemaleCalf = /\b(female\s*calf|heifer\s*calf|she\s*calf)\b|ఆడ\s*దూడ|बछिया/i.test(q);
  if (explicitFemaleCalf) return { type: 'female_calf', ambiguous: false, isCorrection: isCorr };

  const corrMatch = q.match(
    /\b(bullock|bull|ox|cow|heifer|calf)\b(?:\s*,?\s*not\s+(?:a\s+)?(?:cow|bull|bullock|ox|heifer|calf)\b)/i
  );
  if (corrMatch) {
    return { type: corrMatch[1].toLowerCase() as AnimalType, ambiguous: false, isCorrection: true };
  }

  // Strip negated animal mentions before checking positive mentions
  const stripped = q.replace(/\bnot\s+(?:a\s+)?(?:bullock|bull|ox|cow|heifer|calf)\b/gi, '');

  const found = new Set<AnimalType>();
  if (/\b(bullock|bail|eddu|erudhu|ettu|kheda)\b|ఎద్దు|గిత్త|बैल|எருது|ಎತ್ತು/i.test(stripped)) found.add('bullock');
  if (/\b(bull|saand|sand|aambothu|ambothu|kaalai|kalai|guli)\b|ఆంబోతు|सांड|సాండ్|காளை|ಗೂಳಿ/i.test(stripped)) found.add('bull');
  if (/\b(ox|oxen)\b/i.test(stripped)) found.add('ox');
  if (/\b(heifer)\b|పెయ్య/i.test(stripped)) found.add('heifer');
  if (/\b(cow|cows|gaay|gay|aavu|avu|pasu|hasu|gowmata|gomata)\b|ఆవు|గోవు|గాయ్|गाय|பசு|ಹಸು/i.test(stripped)) found.add('cow');
  if (/\b(calf|dooda|bachda|bachra|kandru|karu|maadu\s*kutti)\b|దూడ|లేగ|बछड़ा|கன்று|ಕರು/i.test(stripped)) found.add('calf');
  // Tamil generic "maadu" (cattle - unknown sex unless clarified)
  if (found.size === 0 && /\b(maadu|madu)\b|மாடு/i.test(stripped)) {
    return { type: 'unknown', ambiguous: false, isCorrection: isCorr };
  }

  // If both "cow" and "calf" appear (e.g. "my cow milk reduced ... calf is not drinking"), keep primary adult cow unless explicitly correcting to calf
  if (found.has('cow') && found.has('calf') && !isCorr) {
    return { type: 'cow', ambiguous: false, isCorrection: false };
  }
  if (found.size > 1) {
    return { type: null, ambiguous: true, isCorrection: isCorr };
  }
  if (found.size === 1) {
    const first = Array.from(found)[0];
    return { type: first, ambiguous: false, isCorrection: isCorr };
  }
  return { type: null, ambiguous: false, isCorrection: isCorr };
}

function setSymptom(c: AnimalCaseState, name: string, status: SymptomStatus, turnIndex: number, evidence: string) {
  const existing = c.symptoms.find(s => s.name === name);
  if (existing) {
    existing.status = status;
    existing.turnIndex = turnIndex;
    existing.evidence = evidence;
  } else {
    c.symptoms.push({ name, status, turnIndex, evidence });
  }
  if (status === 'absent') {
    if (!c.negated_symptoms.includes(name)) c.negated_symptoms.push(name);
    c.unresolved_emergencies = c.unresolved_emergencies.filter(e => e !== name);
  } else if (status === 'present') {
    c.negated_symptoms = c.negated_symptoms.filter(n => n !== name);
  }
}

function addUnique(arr: string[], val: string) {
  if (val && !arr.includes(val)) arr.push(val);
}

function parseAgeMonths(q: string): number | null {
  const mMonth = q.match(/\b(\d+(?:\.\d+)?)\s*(?:months?|mos?|mahin[ae]|nelalu|నెల|महीन)\b/i);
  if (mMonth) return Math.round(Number(mMonth[1]));
  const mYear = q.match(/\b(\d+(?:\.\d+)?)\s*(?:years?|yrs?|saal|varsh|samvatsar|ఏళ్ళు|సంవత్సర|साल|वर्ष)\b/i);
  if (mYear) return Math.round(Number(mYear[1]) * 12);
  if (/\b(born today|newborn|just born|this morning|today morning)\b/i.test(q)) return 0;
  return null;
}

function parseBreed(q: string): string | null {
  for (const b of KNOWN_BREEDS) {
    const re = new RegExp(`\\b${b.replace(/\s+/g, '\\s*')}\\b`, 'i');
    if (re.test(q)) return b;
  }
  return null;
}

function extractLocation(q: string): string | null {
  if (/\b(dry region|arid|drought|semi[- ]arid|low rain)\b/i.test(q)) return 'dry region';
  if (/\b(coastal|humid)\b/i.test(q)) return 'coastal/humid region';
  if (/\b(hilly|mountain|hill region|ghat)\b/i.test(q)) return 'hilly region';
  return null;
}

/**
 * Reconstruct complete structured multi-animal case memory from conversation history
 * plus the current user turn.
 *
 * Guarantees:
 * - Never assumes female sex by default (`unknown` until stated).
 * - Explicit corrections update the active animal and preserve unresolved problems.
 * - Switching to another animal opens a fresh case without losing the earlier case.
 * - Negations explicitly override absent symptoms & liquid exposure.
 */
export function buildMultiAnimalMemory(
  history: RagTurn[] = [],
  currentQuery: string = '',
  defaultLang: SupportedLanguage = 'en'
): MultiAnimalMemory {
  const cases: AnimalCaseState[] = [createEmptyCase('animal-1', defaultLang)];
  let activeIdx = 0;

  const userTurns = [
    ...history.filter(t => t.role === 'user').map(t => t.content),
    ...(currentQuery.trim() ? [currentQuery] : []),
  ];

  let latestTurnIsCorrection = false;
  let latestTurnIsNewAnimal = false;
  let latestTurnIsMixedAmbiguous = false;
  let latestTurnDeniedExposure = false;
  let latestTurnAffirmedExposure = false;
  let latestTurnResolvedStanding = false;
  let latestTurnAsksGrowth = false;
  let latestTurnIsSpeculative = false;
  let latestTurnHasCough = false;
  let latestTurnHasDown = false;
  let latestTurnHasBreathing = false;
  let latestTurnHasThreat = false;

  userTurns.forEach((rawTurn, idx) => {
    const isLatest = idx === userTurns.length - 1;
    const q = normForMemory(rawTurn);
    if (!q) return;

    const currentCase = cases[activeIdx];
    const mention = detectAnimalMention(q);
    const isNewAnimal = detectNewAnimalPhrase(q);
    const isSpeculative = /\b(if|hypothetically|what if)\b/i.test(q);

    // Handle switching to a different animal (without overwriting the earlier animal!)
    // Guard: "it is the other animal" confirms the ALREADY-switched case instead of spawning an empty animal-3!
    const confirmsExistingSwitch =
      /\bit is the other animal\b|\bother animal\b/i.test(q) &&
      cases.length > 1 &&
      currentCase.animal_type !== 'unknown';

    if (isNewAnimal && !mention.isCorrection && !confirmsExistingSwitch) {
      const nextCase = createEmptyCase(`animal-${cases.length + 1}`, defaultLang);
      if (mention.type) {
        nextCase.animal_type = mention.type;
        nextCase.sex = inferSex(mention.type);
        addUnique(nextCase.confirmed_information, `animal_type:${mention.type}`);
      }
      nextCase.is_new_case_switch = true;
      cases.push(nextCase);
      activeIdx = cases.length - 1;
      if (isLatest) latestTurnIsNewAnimal = true;
    } else if (mention.isCorrection && mention.type) {
      currentCase.animal_type = mention.type;
      currentCase.sex = inferSex(mention.type);
      currentCase.mixed_animal_ambiguous = false;
      currentCase.is_explicit_correction = true;
      addUnique(currentCase.explicit_corrections, rawTurn.trim());
      addUnique(currentCase.confirmed_information, `corrected_animal:${mention.type}`);
      if (isLatest) latestTurnIsCorrection = true;
    } else if (mention.ambiguous) {
      currentCase.mixed_animal_ambiguous = true;
      if (isLatest) latestTurnIsMixedAmbiguous = true;
    } else if (mention.type) {
      // Check if an un-flagged different animal appears while the previous case has an unresolved emergency
      const prevType = currentCase.animal_type;
      const differentMajorAnimal =
        prevType !== 'unknown' &&
        mention.type !== prevType &&
        !(prevType === 'calf' && (mention.type === 'male_calf' || mention.type === 'female_calf')) &&
        !(prevType === 'cow' && mention.type === 'calf');

      if (differentMajorAnimal && currentCase.unresolved_emergencies.length > 0 && !mention.isCorrection) {
        // Keep previous case safe; flag ambiguity so we ask whether it is a correction or different animal
        currentCase.mixed_animal_ambiguous = true;
        if (isLatest) latestTurnIsMixedAmbiguous = true;
      } else if (prevType === 'cow' && mention.type === 'calf' && !mention.isCorrection) {
        // Secondary mention of the cow's calf (e.g. "calf is also not drinking") keeps the adult cow as primary patient
      } else {
        currentCase.animal_type = mention.type;
        currentCase.sex = inferSex(mention.type);
        addUnique(currentCase.confirmed_information, `animal_type:${mention.type}`);
      }
    }

    const c = cases[activeIdx];
    c.is_explicit_correction = isLatest ? latestTurnIsCorrection : c.is_explicit_correction;
    c.is_new_case_switch = isLatest ? latestTurnIsNewAnimal : c.is_new_case_switch;

    // Extract breed, age, location, duration
    const breed = parseBreed(q);
    if (breed) {
      c.breed = breed;
      addUnique(c.confirmed_information, `breed:${breed}`);
    }
    const age = parseAgeMonths(q);
    if (age !== null) {
      c.age_months = age;
      addUnique(c.confirmed_information, `age_months:${age}`);
    }
    const loc = extractLocation(q);
    if (loc) {
      c.location = loc;
      addUnique(c.confirmed_information, `location:${loc}`);
    }

    const durMatch = q.match(
      /(since yesterday|from yesterday|since \d+ (?:days?|weeks?|hours?)|from \d+ (?:days?|weeks?|hours?)|for \d+ (?:days?|weeks?|hours?)|born today morning|today morning|suddenly today|kal se|do din se|ninna nundi|నిన్నటి నుండి|कल से)/i
    );
    if (durMatch) {
      c.symptom_duration = durMatch[1];
      addUnique(c.confirmed_information, `duration:${durMatch[1]}`);
    }

    // Recent calving / birth (ONLY set on non-male animals!)
    if (
      /\b(gives\s+birth|gave\s+birth|just\s+calved|calved|recent\s+calving|after\s+calving|afterbirth|placenta|post[- ]calving|delivered|bayaane|byane|eeni|eenindi)\b|ఈనిన|బ्याने के बाद|प्रसव/i.test(
        q
      )
    ) {
      if (c.sex !== 'male') {
        addUnique(c.recent_events, 'recent_calving');
        addUnique(c.confirmed_information, 'recent_calving');
      }
    }
    if (/\b(born today|newborn|just born)\b/i.test(q)) {
      addUnique(c.recent_events, 'newborn');
    }

    // Feeding history, dry grass & nutrition planning topic persistence
    if (/\b(only dry grass|dry grass|dry fodder|straw|hay only|sukha chara|endu gaddi)\b/i.test(q)) {
      addUnique(c.feeding_history, 'only dry grass');
      addUnique(c.confirmed_information, 'feed:dry_grass');
      addUnique(c.recent_events, 'nutrition_planning');
    }
    if (/\b(best food|what to feed|best diet|diet for|ration for|nutrition|(?<!not eating )(?:best|good|ideal|what) fodder for)\b/i.test(q)) {
      addUnique(c.recent_events, 'nutrition_planning');
    }

    // Milk yield tracking
    const milkRedMatch = q.match(/(?:earlier|before|was|from)\s*(\d+(?:\.\d+)?)\s*(?:litres?|liters?|l\b)/i);
    if (milkRedMatch) c.milk_before_l = Number(milkRedMatch[1]);
    const milkNowMatch = q.match(/(?:now only|now|dropped to|only|to)\s*(\d+(?:\.\d+)?)\s*(?:litres?|liters?|l\b)?$/i);
    if (milkNowMatch && (c.milk_before_l !== null || /milk|doodh|paalu/i.test(q))) {
      c.milk_now_l = Number(milkNowMatch[1]);
    }

    // Calf rejection / not drinking
    if (
      /\b(mother is pushing|pushing him away|pushing her away|pushing calf|not allowing calf|rejecting calf|mother pushing|won'?t let calf|refuses calf)\b/i.test(
        q
      )
    ) {
      c.calf_rejected = true;
      setSymptom(c, 'maternal_rejection', 'present', idx, rawTurn);
    }
    if (/\b(calf is also not drinking|not taking milk|not drinking milk|won'?t drink milk|not suckling)\b/i.test(q)) {
      setSymptom(c, 'not_drinking_milk', 'present', idx, rawTurn);
    }

    // Strip explicitly negated symptom phrases so negations never trigger false positives
    const qStrippedNeg = q.replace(
      /\b(no|without|not|isnt|wasnt|didnt|not currently|no longer)\s+(?:any\s+|having\s+|showing\s+)?(?:difficulty breathing|breathing hard|labou?red breathing|gasping|struggling to breathe|cough(?:ing|s|ed)?|aggressive|angry|charging|attacking|fever|bleeding|bloat)\b/gi,
      ' '
    );

    // Resolution of inability to stand
    const standingNow =
      /\b(?:is|can|has)?\s*(?:now\s+)?(?:standing|walking|got up|stood up)(?:\s+and\s+walking)?(?:\s+(?:normally|again|now|fine))?\b/i.test(
        q
      ) && !/\b(not standing|cant stand|cannot stand|unable to stand|still not standing|not getting up|won'?t stand)\b/i.test(q);

    if (standingNow && !isNewAnimal && !isLatest ? true : standingNow) {
      const hadDown = c.symptoms.some(s => s.name === 'down' && s.status === 'present') || c.unresolved_emergencies.includes('down');
      if (hadDown && !/\b(not standing|cannot stand|cant stand|unable to stand|still not standing)\b/i.test(q)) {
        c.standing_resolved = true;
        setSymptom(c, 'down', 'absent', idx, rawTurn);
        if (isLatest) latestTurnResolvedStanding = true;
      }
    }

    // Inability to stand / non-ambulatory (EN + HI + TE + TA + KN + Romanised)
    const hasDown =
      /\b(not standing(?: up)?|unable to (?:stand|rise|get up)|cant (?:stand|rise|get up)|cannot (?:stand|rise|get up)|wont (?:stand|rise|get up)|not getting up|collapsed|downer|down cow|down after calving|down and cant rise|levatledu|levadam ledu|nilabadaledu|khada nahi|khadi nahi|uth nahi|uth nhi|ezhunthirikka|eluttilla|elalu)\b|లేవడం\s*లేదు|లేవట్లేదు|లేవలేక|నిలబడలే|खड़ी\s*नहीं|खड़ा\s*नहीं|उठ\s*नहीं|எழுந்திருக்க|எழவில்லை|ஏಳುತ್ತಿಲ್ಲ/i.test(
        q
      );
    if (hasDown && !isSpeculative) {
      c.standing_resolved = false;
      setSymptom(c, 'down', 'present', idx, rawTurn);
      addUnique(c.unresolved_emergencies, 'down');
      if (isLatest) latestTurnHasDown = true;
    }

    // Breathing distress / heavy breathing / choking
    const hasBreathing =
      /\b(gasping|labou?red breathing|difficulty breathing|breathing heavily|breathing hard|heavy breathing|open mouth breathing|mouth open to breathe|struggling to breathe|struggling for breath|cannot breathe|cant breathe|hard to breathe|short of breath|choking|saans lene me|swasa|moochu)\b|శ్వాస\s*తీసుకోలే|ఊపిరి\s*ఆడట్లే|सांस\s*लेने\s*में|सांस\s*फूल/i.test(
        qStrippedNeg
      );
    const deniedBreathing =
      /\b(no|without|not)\s+(?:any\s+)?(?:difficulty breathing|breathing trouble|gasping|labou?red breathing|heavy breathing)\b|\bbreathing (?:is )?(?:normal|comfortable|fine)\b/i.test(
        q
      );
    if (deniedBreathing) {
      setSymptom(c, 'breathing_distress', 'absent', idx, rawTurn);
    } else if (hasBreathing && !isSpeculative) {
      setSymptom(c, 'breathing_distress', 'present', idx, rawTurn);
      addUnique(c.unresolved_emergencies, 'breathing_distress');
      if (isLatest) latestTurnHasBreathing = true;
    }

    // Human danger: angry / aggressive / charging / attacking bull or cattle
    const hasThreat =
      /\b(angry|aggressive|charging|attacking|trying to attack|chasing|violent|gussa|gusse|kovam|kovama|kopam|kopanga|rokham|bhadka|maar raha|attack people|dangerous bull)\b|కోపం|దాడి|గుస్సా|गुस्सा|हमला|आक्रामक|கோவம்|கோபம்|ಕೋಪ/i.test(
        qStrippedNeg
      );
    if (hasThreat && !isSpeculative) {
      c.human_danger = true;
      setSymptom(c, 'human_danger', 'present', idx, rawTurn);
      addUnique(c.unresolved_emergencies, 'human_danger');
      if (isLatest) latestTurnHasThreat = true;
    }
    if (/\b(generally he is calm|usually calm|normally calm|calm before)\b/i.test(q)) {
      addUnique(c.recent_events, 'sudden_behaviour_change');
    }

    // Coughing (with exact spelling variants + Indic + Romanised)
    const deniedCough = /\b(no|not|without|stopped)\s+(?:any\s+)?cough(?:ing|s|ed)?\b/i.test(q);
    const hasCough = /\b(cough(?:ing|s|ed)?|khansi|khans|daggu|dagguthun|irumal|kemmu)\b|దగ్గు|खांसी|खाँसी|இருமல்|ಕೆಮ್ಮು/i.test(
      qStrippedNeg
    );
    if (deniedCough) {
      setSymptom(c, 'cough', 'absent', idx, rawTurn);
    } else if (hasCough) {
      setSymptom(c, 'cough', 'present', idx, rawTurn);
      if (isLatest) latestTurnHasCough = true;
    }

    // Liquid / drenching exposure — STRICT negation handling (comma-safe so "since last night, no drenching" is DENIED!)
    const deniedExposure =
      /\b(?:no|never|not|without|did ?n'?t|did not|was ?n'?t)\s+(?:any\s+|give\s+any\s+|given\s+any\s+)?(?:drench(?:ing|ed)?|medicine|liquid|oil|syrup|forced)\b/i.test(
        q
      );
    const affirmedExposure =
      !deniedExposure &&
      !isSpeculative &&
      (/\b(?:after|while|during|when|following)\b[^,.;]{0,35}\b(?:drench(?:ing|ed)?|liquid|oils?|syrup|forced|dosed|pour(?:ing|ed)?)\b/i.test(
        q
      ) ||
        /\b(?:i gave|was given|i drenched|was drenched|after giving|forced liquid)\b[^,.;]{0,25}\b(?:liquid|water|medicine|oil|syrup|drench)\b/i.test(
          q
        ) ||
        /\b(faulty drench|polamar|korabov)\b|పొలమార|కొరబోవ/i.test(q));

    if (deniedExposure) {
      c.liquid_exposure = 'no';
      addUnique(c.confirmed_information, 'no_liquid_exposure');
      c.unresolved_emergencies = c.unresolved_emergencies.filter(e => e !== 'liquid_exposure');
      if (isLatest) latestTurnDeniedExposure = true;
    } else if (affirmedExposure) {
      c.liquid_exposure = 'yes';
      addUnique(c.recent_events, 'liquid_exposure');
      if (c.symptoms.some(s => s.name === 'cough' && s.status === 'present') || hasBreathing || /polamar|faulty drench/i.test(q)) {
        addUnique(c.unresolved_emergencies, 'liquid_exposure');
      }
      if (isLatest) latestTurnAffirmedExposure = true;
    }

    // Off-feed / appetite loss (EN + HI + TE + TA + KN + Romanised)
    if (
      /\b(not eating|not eat|doesnt eat|doesn'?t eat|stopped eating|eating less|off feed|no appetite|chara nahi|khana nahi|metha tinatledu|meta tinadam ledu|saapdala|tinaledu|thinadam ledu|bhookh nahi)\b|మేత\s*(తినడం\s*లేదు|తినట్లేదు|తక్కువ)|चारा\s*नहीं|खाना\s*नहीं|சாப்பிடல|ತಿನ್ನುತ್ತಿಲ್ಲ/i.test(
        q
      )
    ) {
      setSymptom(c, 'off_feed', 'present', idx, rawTurn);
    }

    // Bloat / sudden big stomach (EN + HI + TE + TA + KN + Romanised)
    if (
      /\b(bloat|bloated|bloating|tympany|afara|aphara|stomach big|belly big|flank swollen|pet phool|kadupu ubb)\b|కడుపు\s*ఉబ్బ|पेट\s*फूल|வயிறு\s*வீங்கி|ಹೊಟ್ಟೆ\s*ಉಬ್ಬ/i.test(
        q
      )
    ) {
      setSymptom(c, 'bloat', 'present', idx, rawTurn);
      if (/\b(suddenly|tight|big|gasping|hard|severe|acute)\b/i.test(q)) {
        addUnique(c.unresolved_emergencies, 'bloat');
      }
    }

    // Milk drop
    if (/\b(milk reduced|milk drop|less milk|low milk|doodh kam|paalu tagg|palu tagg)\b|పాలు\s*తగ్గా|दूध\s*कम/i.test(q)) {
      setSymptom(c, 'milk_drop', 'present', idx, rawTurn);
    }

    // Weak calf / weakness
    if (/\b(weak|very weak|dull|lethargic|kamjor|balahina)\b/i.test(q)) {
      setSymptom(c, 'weakness', 'present', idx, rawTurn);
    }

    // Acute poisoning / wilted jowar / toxin ingestion
    if (/\b(wilted\s*jowar|poison(?:ed|ing)?|cyanide|pesticide|urea\s*poison|snake\s*bite)\b|పాము\s*కాటు|విషం/i.test(q)) {
      setSymptom(c, 'poisoning', 'present', idx, rawTurn);
      addUnique(c.unresolved_emergencies, 'poisoning');
    }

    // Height / growth question
    const asksGrowth = /\b(height|taller|grow taller|increase stature|increase frame|frame size|lambai|podugu)\b/i.test(q) && !/\budder\b|పొదుగు/i.test(q);
    if (isLatest) {
      latestTurnAsksGrowth = asksGrowth;
      latestTurnIsSpeculative = isSpeculative;
    }

    // Update emergency_status monotonically with explicit resolutions honored
    if (c.unresolved_emergencies.includes('human_danger') || c.human_danger) {
      c.emergency_status = 'human_danger';
    } else if (
      c.unresolved_emergencies.includes('down') ||
      c.unresolved_emergencies.includes('breathing_distress') ||
      c.unresolved_emergencies.includes('liquid_exposure') ||
      c.unresolved_emergencies.includes('bloat') ||
      c.unresolved_emergencies.includes('poisoning')
    ) {
      c.emergency_status = 'urgent_now';
    } else if (c.symptoms.some(s => (s.name === 'cough' || s.name === 'off_feed' || s.name === 'milk_drop') && s.status === 'present')) {
      c.emergency_status = 'today';
    } else {
      c.emergency_status = 'none';
    }

    // Store language hint
    if (/[\u0C00-\u0C7F]/.test(rawTurn)) c.preferred_language = 'te';
    else if (/[\u0900-\u097F]/.test(rawTurn)) c.preferred_language = 'hi';
    else if (/\b(aavu|eddu|metha|levatledu|daggu|paalu|kadupu)\b/i.test(q)) c.preferred_language = 'romanized';
    else if (/\b(gaay|saand|bail|chara|khada|khansi|doodh|gussa)\b/i.test(q)) c.preferred_language = 'romanized';
    else if (/\b(maadu|kaalai|saapdala|kovama|irumal)\b/i.test(q)) c.preferred_language = 'romanized';
  });

  return {
    cases,
    activeCaseId: cases[activeIdx].animal_id,
    activeCase: cases[activeIdx],
    latestTurnIsCorrection,
    latestTurnIsNewAnimal,
    latestTurnIsMixedAmbiguous,
    latestTurnDeniedExposure,
    latestTurnAffirmedExposure,
    latestTurnResolvedStanding,
    latestTurnAsksGrowth,
    latestTurnIsSpeculative,
    latestTurnHasCough,
    latestTurnHasDown,
    latestTurnHasBreathing,
    latestTurnHasThreat,
  };
}
