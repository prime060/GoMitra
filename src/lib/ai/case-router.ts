import { SupportedLanguage } from '../types';
import { CitationItem } from './context';
import { AnimalCaseState, MultiAnimalMemory } from './case-memory';
import { evaluateTriage } from './triage-rules';

export type CasePriority = 'HUMAN' | 'NOW' | 'TODAY' | 'EDUCATION' | 'CLARIFY';

export interface CaseRouteDecision {
  handled: boolean;
  priority: CasePriority;
  kind: 'emergency' | 'grounded_answer' | 'follow_up_question';
  emergency: boolean;
  refusal: boolean;
  content: string;
  citations: CitationItem[];
  knowledgeGaps: string[];
  hotline?: '112' | '1962';
  emergencyTitle?: Record<SupportedLanguage, string>;
}

const VERIFIED_REFS: Record<string, CitationItem> = {
  vet: {
    bookId: 'ref-vet-1962',
    bookName: 'India DAHD',
    publisher: 'India DAHD',
    chapter: 'Mobile veterinary units • Toll-free number (1962)',
    page: 2,
    locator: 'Page 2',
    sectionTitle: 'Mobile veterinary units • Toll-free number',
    sectionCode: 'DAHD-1962',
    url: 'https://dahd.gov.in/sites/default/files/2024-10/RS1006.pdf#page=2',
    reviewOnly: true,
  },
  public112: {
    bookId: 'ref-mha-112',
    bookName: 'India Ministry of Home Affairs',
    publisher: 'India Ministry of Home Affairs',
    chapter: 'Emergency Response Support System • §14.7',
    page: 301,
    locator: '§14.7',
    sectionTitle: 'Emergency Response Support System • §14.7',
    sectionCode: 'ERSS-112',
    url: 'https://www.mha.gov.in/sites/default/files/AREnglish_24032026.pdf#page=301',
    reviewOnly: true,
  },
  bullSafety: {
    bookId: 'ref-hsa-bull',
    bookName: 'Health and Safety Authority',
    publisher: 'Health and Safety Authority',
    chapter: 'Working with Cattle • Bull safety',
    locator: 'Bull safety',
    sectionTitle: 'Working with Cattle • Bull safety',
    sectionCode: 'HSA-BULL',
    url: 'https://www.hsa.ie/your_industry/agriculture_forestry/livestock/working-with-cattle/',
    reviewOnly: true,
  },
  down: {
    bookId: 'ref-woah-down',
    bookName: 'WOAH',
    publisher: 'WOAH',
    chapter: 'Beef cattle welfare, 7.9 • Non-ambulatory cattle',
    locator: '7.9 • Non-ambulatory cattle',
    sectionTitle: 'Beef cattle welfare, 7.9 • Non-ambulatory cattle',
    sectionCode: 'WOAH-7.9',
    url: 'https://www.woah.org/fileadmin/Home/eng/Health_standards/tahc/2023/en_chapitre_aw_beef_cattle.htm',
    reviewOnly: true,
  },
  parturientParesis: {
    bookId: 'ref-msd-ca',
    bookName: 'MSD Veterinary Manual',
    publisher: 'MSD Veterinary Manual',
    chapter: 'Parturient paresis in cows (recent calving branch only)',
    locator: 'Clinical signs',
    sectionTitle: 'Parturient paresis in cows',
    sectionCode: 'MSD-CA',
    url: 'https://www.msdvetmanual.com/metabolic-disorders/parturient-paresis-in-ruminants/parturient-paresis-in-cows',
    reviewOnly: true,
  },
  resp: {
    bookId: 'ref-msd-resp',
    bookName: 'MSD Veterinary Manual',
    publisher: 'MSD Veterinary Manual',
    chapter: 'Clinical Signs of Respiratory Disease in Animals • Respiratory distress',
    locator: 'Respiratory distress',
    sectionTitle: 'Clinical Signs of Respiratory Disease in Animals • Respiratory distress',
    sectionCode: 'MSD-RESP',
    url: 'https://www.msdvetmanual.com/respiratory-system/respiratory-system-introduction/clinical-signs-of-respiratory-disease-in-animals',
    reviewOnly: true,
  },
  aspir: {
    bookId: 'ref-msd-aspir',
    bookName: 'MSD Veterinary Manual',
    publisher: 'MSD Veterinary Manual',
    chapter: 'Aspiration Pneumonia in Large Animals • Etiology',
    locator: 'Etiology',
    sectionTitle: 'Aspiration Pneumonia in Large Animals • Etiology',
    sectionCode: 'MSD-ASPIR',
    url: 'https://www.msdvetmanual.com/respiratory-system/aspiration-pneumonia-in-large-animals/aspiration-pneumonia-in-large-animals?autoredirectid=14350',
    reviewOnly: true,
  },
  frame: {
    bookId: 'ref-bif-frame',
    bookName: 'Beef Improvement Federation',
    publisher: 'Beef Improvement Federation',
    chapter: 'Hip Height/Frame • Age and maturity',
    locator: 'Age and maturity',
    sectionTitle: 'Hip Height/Frame • Age and maturity',
    sectionCode: 'BIF-FRAME',
    url: 'https://guidelines.beefimprovement.org/index.php/Hip_Height/Frame',
    reviewOnly: true,
  },
  nutrition: {
    bookId: 'ref-aces-bull',
    bookName: 'Alabama Cooperative Extension',
    publisher: 'Alabama Cooperative Extension',
    chapter: 'Nutritional Strategies for Bull Development and Maintenance',
    locator: 'Goals and Management',
    sectionTitle: 'Nutritional Strategies for Bull Development and Maintenance • Goals and Management',
    sectionCode: 'ACES-BULL',
    url: 'https://www.aces.edu/blog/topics/beef/nutritional-strategies-for-bull-development-and-maintenance/',
    reviewOnly: true,
  },
  bloat: {
    bookId: 'ref-msd-bloat',
    bookName: 'MSD Veterinary Manual',
    publisher: 'MSD Veterinary Manual',
    chapter: 'Bloat in Ruminants • Emergency signs',
    locator: 'Clinical signs',
    sectionTitle: 'Bloat in Ruminants',
    sectionCode: 'MSD-BLOAT',
    url: 'https://www.msdvetmanual.com/digestive-system/diseases-of-the-ruminant-forestomach/bloat-in-ruminants',
    reviewOnly: true,
  },
  calfColostrum: {
    bookId: 'ref-nddb-calf',
    bookName: 'NDDB',
    publisher: 'NDDB',
    chapter: 'Handbook of Good Dairy Husbandry Practices • Newborn calf & colostrum',
    locator: 'Calf care',
    sectionTitle: 'Newborn calf care & colostrum timing',
    sectionCode: 'NDDB-CALF',
    url: 'https://www.nddb.coop/sites/default/files/pdfs/Handbook-of-Good-Dairy-Husbandry-Practices.pdf',
    reviewOnly: true,
  },
  appetite: {
    bookId: 'ref-nddb-appetite',
    bookName: 'NDDB',
    publisher: 'NDDB',
    chapter: 'Handbook of Good Dairy Husbandry Practices • Off feed / health check',
    locator: 'I.I A and I.IX',
    sectionTitle: 'Off feed & basic observation',
    sectionCode: 'NDDB-APPETITE',
    url: 'https://www.nddb.coop/sites/default/files/pdfs/Handbook-of-Good-Dairy-Husbandry-Practices.pdf',
    reviewOnly: true,
  },
  mastitisYield: {
    bookId: 'ref-nddb-milk',
    bookName: 'NDDB',
    publisher: 'NDDB',
    chapter: 'Handbook of Good Dairy Husbandry Practices • Sudden milk drop & udder check',
    locator: 'Udder health',
    sectionTitle: 'Sudden milk drop & udder inspection',
    sectionCode: 'NDDB-UDDER',
    url: 'https://www.nddb.coop/sites/default/files/pdfs/Handbook-of-Good-Dairy-Husbandry-Practices.pdf',
    reviewOnly: true,
  },
};

function labelFor(c: AnimalCaseState): string {
  switch (c.animal_type) {
    case 'bull': return 'bull';
    case 'bullock': return 'bullock';
    case 'ox': return 'ox';
    case 'male_calf': return 'bull calf';
    case 'female_calf': return 'female calf';
    case 'heifer': return 'heifer';
    case 'cow': return 'cow';
    case 'calf': return 'calf';
    default: return 'animal';
  }
}

function hasPresent(c: AnimalCaseState, symptom: string): boolean {
  return c.symptoms.some(s => s.name === symptom && s.status === 'present');
}

function dedupeCitations(list: CitationItem[]): CitationItem[] {
  const seen = new Set<string>();
  return list.filter(c => {
    const key = `${c.bookName}|${c.sectionCode || ''}|${c.url || ''}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function formatSourcesBlock(citations: CitationItem[]): string {
  if (citations.length === 0) return '';
  const lines = citations.map(c => {
    const loc = c.locator && !c.chapter.includes(c.locator) ? ` • ${c.locator}` : '';
    const link = c.url ? ` (${c.url})` : '';
    return `• ${c.publisher || c.bookName} — ${c.chapter}${loc}${link}`;
  });
  return `**Sources (review-only reference):**\n${lines.join('\n')}`;
}

function langNote(lang: SupportedLanguage, queryRaw: string): string {
  if (lang === 'te' || /[\u0C00-\u0C7F]/.test(queryRaw)) {
    return '*గమనిక: అత్యవసర సూచనలు మరియు మూల లింకులు ప్రస్తుతం ఆంగ్ల సారాంశంలో ఉన్నాయి — తెలుగు అనువాదం నిపుణుల సమీక్షలో ఉంది.*';
  }
  if (lang === 'hi' || /[\u0900-\u097F]/.test(queryRaw)) {
    return '*नोट: आपातकालीन निर्देश और स्रोत लिंक वर्तमान में अंग्रेज़ी सारांश में हैं — हिंदी अनुवाद विशेषज्ञ समीक्षाधीन है।*';
  }
  return '';
}

function formatAgeLabel(months: number | null): string | null {
  if (months === null) return null;
  if (months === 0) return 'newborn';
  if (months < 12) return `${months} months old`;
  if (months % 12 === 0) return `${months / 12} year${months === 12 ? '' : 's'} old`;
  return `${months} months old`;
}

/**
 * Deterministic, safety-first structured case router.
 * Handles human danger, non-ambulatory cattle (sex-neutral base + calving-gated branch),
 * corrections, multi-animal switching, cough vs aspiration, bull height/growth,
 * bull nutrition, newborn calf rejection, sudden milk drop, bloat, and off-feed states.
 *
 * Returns `handled: false` for general herbal/Care Reference/breed/heritage/book queries
 * so the existing verified RAG & v0.3 reference pipelines continue to handle them.
 */
export function evaluateStructuredCaseRoute(params: {
  memory: MultiAnimalMemory;
  query: string;
  language: SupportedLanguage;
}): CaseRouteDecision | null {
  const { memory, query, language } = params;
  const q = query.toLowerCase();
  const c = memory.activeCase;
  const label = labelFor(c);

  const isDown = hasPresent(c, 'down') || c.unresolved_emergencies.includes('down');
  const isBreathing = hasPresent(c, 'breathing_distress') || c.unresolved_emergencies.includes('breathing_distress');
  const isThreat = c.human_danger || hasPresent(c, 'human_danger') || c.unresolved_emergencies.includes('human_danger');
  const isCough = hasPresent(c, 'cough');
  const isExposure = c.liquid_exposure === 'yes' && (isCough || isBreathing || c.unresolved_emergencies.includes('liquid_exposure'));
  const isBloat = hasPresent(c, 'bloat') && c.unresolved_emergencies.includes('bloat');
  const isPoisoning = hasPresent(c, 'poisoning') || c.unresolved_emergencies.includes('poisoning');
  const isOffFeed = hasPresent(c, 'off_feed');
  const isMilkDrop = hasPresent(c, 'milk_drop');
  const isWeak = hasPresent(c, 'weakness');
  const isNotDrinking = hasPresent(c, 'not_drinking_milk');
  const isRejected = c.calf_rejected || hasPresent(c, 'maternal_rejection');
  const isRecentCalving = c.sex !== 'male' && c.recent_events.includes('recent_calving');
  const isMale = c.sex === 'male';
  const asksHerbal = /\b(herbal|home remedy|home medicine|any medicine|natural remedy|ayurved|desi)\b/i.test(q);
  const asksPregnancyCheck =
    /\b(how\s+(?:to\s+check|do\s+i\s+know)\s+(?:if|whether)\s+(?:a\s+|my\s+)?(?:\w+\s+){0,3}(?:cow|heifer)\s+is\s+(?:pregnant|carrying\s+a\s+calf)|is\s+(?:my|the)\s+(?:\w+\s+){0,3}(?:cow|heifer)\s+(?:pregnant|carrying\s+a\s+calf)|check\s+pregnancy|pregnancy\s+(?:check|test|diagnosis)|confirm\s+pregnancy|punyakoti|choodi\s+(?:pariksha|test)|gaay\s+gabhin|aavu\s+choodi)\b|చూడి\s*(?:నిర్ధారణ|ఉందా|పరీక్ష)|गर्भ\s*(?:जांच|परीक्षा|ठहरा\s*है)/i.test(
      q
    );
  const asksPostCalvingCare =
    /\b(after\s+(?:a\s+|my\s+|the\s+)?(?:\w+\s+){0,3}(?:cow|she|heifer)\s+(?:gives|gave)\s+birth|delivered\s+(?:a\s+)?(?:calf|baby)|after\s+calving|just\s+calved|gave\s+birth\s+(?:today|yesterday|just\s+now)|post[- ]calving\s+care|care\s+after\s+(?:delivery|calving)|after\s+delivery|first\s+24\s+hours\s+after\s+(?:normal\s+)?(?:cow\s+)?delivery|what\s+to\s+do\s+after\s+(?:calving|birth|delivery)|eenina\s+tarvata|byane\s+ke\s+baad)\b|ఈనిన\s*తర్వాత|ప్రసవం\s*తర్వాత|ब्याने\s*के\s*बाद|प्रसव\s*के\s*बाद/i.test(
      q
    ) &&
    !/\b(stuck|prolapse|uterus\s+out|red\s+mass|bleed|not\s+standing|collapsed|weak|foul\s*(?:smell|smelling)?\s*discharge|smelly\s*discharge|bad\s*smell.*discharge|fever|cannot\s+stand|cant\s+stand|not\s+getting\s+up|dystocia)\b/i.test(
      q
    );
  const asksMetritis =
    /\b(foul\s*(?:smell|smelling|odour|odor)?\s*discharge|smelly\s+discharge|stinky\s+discharge|metritis|bad\s+smell.*discharge)\b|దుర్వాసన\s*స్రావం|बदबूदार\s*स्राव/i.test(
      q
    );
  const asksMouldyFeed =
    /\b(spoiled|moldy|mouldy|fungus|aflatoxin|musty)\s+(?:silage|hay|straw|fodder|feed|grain)|\b(?:silage|hay|straw|fodder|feed)\b.{0,20}\b(fungus|mould|mold|spoiled)\b/i.test(
      q
    );
  const asksRawMilk =
    /\b(unboiled|raw|unpasteuri[sz]ed)\s+(?:fresh\s+)?milk\b|\bfresh\s+milk\b.{0,20}\b(boil|drink|safe)\b/i.test(q);
  const asksCleanMilking =
    /\b(clean\s+(?:cow\s+)?udder|before\s+milking|teat\s+dip|how\s+to\s+milk|milking\s+hygiene|clean\s+milking)\b/i.test(q);
  const asksBlockedTeat =
    /\b(milk\s+(?:is\s+)?not\s+coming\s+from\s+one|one\s+(?:teat|quarter)\s+(?:blocked|no\s+milk)|blocked\s+teat|teat\s+obstruction)\b/i.test(
      q
    );
  const asksMinerals =
    /\b(minerals?|mineral\s+mix(?:ture)?)\b.{0,25}\b(mix|feed|give|add|cow|cattle|diet)\b|\bwhat\s+minerals\b/i.test(q);
  const asksWeaning = /\b(wean|weaning|calf\s+weaning)\b/i.test(q);
  const asksLameness = /\b(limping|lame|lameness|sore\s+hoof|foot\s*rot|hoof\s+pain|swollen\s+hoof|refuses?\s+to\s+walk.*hoof|holds?\s+one\s+hoof\s+up)\b|కుంటు|लंगड़ा/i.test(q);
  const asksTicksFlies = /\b(ticks?|lice|mites|flies)\b|గోమార్లు|పేలు|ఈగలు|चीचड़|जूं/i.test(q) && !/maggot|worms?\s+in|tick\s*fever/i.test(q);
  const asksEyeRed = /\b(eye\s+(?:is\s+)?(?:red|watery|swollen|injury|discharge)|conjunctivitis)\b|కంటి|आंख/i.test(q);
  const asksSkinItch = /\b(itching|rubbing\s+against|skin\s+rash|urticaria)\b|దురద|खुजली/i.test(q);
  const asksFodderStorage =
    /\b(store\s+(?:dry\s+)?fodder|storing\s+(?:dry\s+fodder|hay|straw|fodder)|fodder\s+storage|hay\s+store|save\s+fodder|dry\s+fodder\s+for\s+summer)\b/i.test(
      q
    );
  const asksWaterDaily =
    /\b(how\s+much\s+water|daily\s+water|water\s+(?:requirement|intake)|water\s+drink\s+daily|drinking\s+water\s+daily|how\s+many\s+litres?\s+of\s+water)\b/i.test(
      q
    );
  const asksDryOff =
    /\b(stop\s+milking|dry\s+off|drying\s+off|dry\s+period|when.*stop\s+milking|pause\s+milking)\b/i.test(q);
  const asksEstrusHeat =
    /\b(come\s+into\s+heat|comes\s+into\s+heat|coming\s+(?:in|into)\s+heat|how\s+to\s+know.*heat|signs?\s+of\s+heat|heat\s+cycle|when.*in\s+heat|standing\s+heat|estrus|oestrus)\b/i.test(
      q
    );
  const asksRepeatBreeding =
    /\b(failing\s+to\s+get\s+pregnant|not\s+getting\s+pregnant|keeps\s+failing.*pregnant|not\s+conceiv|repeat\s+breed|failed\s+(?:ai|insemination|mating)|not\s+settling|repeatedly\s+heat)\b/i.test(
      q
    );
  const asksRetainedPlacenta =
    /\b(afterbirth|retained\s+placenta|placenta.*(?:not\s+come|not\s+fallen|hanging|stuck|retained)|jer\s+nahi|maaya\s+raledu)\b|మాయ\s*రాలేదు|जेर\s*नहीं/i.test(
      q
    );
  const asksCalfScours =
    /\b(calf.{0,30}(?:loose\s*motion|diarrh(?:oe|e)a|watery\s+dung|white\s+dung|white\s+loose|scours)|scours\b|white\s+loose\s*motion)/i.test(
      q
    );
  const asksVaccination =
    /\b(vaccin(?:e|es|ated|ation|ating)|how\s+often.*vaccin|immuniz|teeka)\b|టీకా|टीका/i.test(q) &&
    !/\bfmd\s+blister|drooling.*blister/i.test(q);
  const asksConstipation =
    /\b(constipat|hard\s+(?:and\s+dry\s+)?dung|dry\s+(?:and\s+hard\s+)?dung|dung\s+(?:is\s+)?(?:very\s+|too\s+)?(?:hard|dry|pellet)|pellet\s*dung|not\s+passing\s+dung|no\s+dung|straining\s+to\s+(?:pass|defecate)|sakht\s+gobar|kabz|malabaddhakam)\b|మలబద్ధకం|పేడ\s*గట్టిగా|कब्ज|सख्त\s*गोबर/i.test(
      q
    );
  const asksAdultDiarrhoea =
    !asksCalfScours &&
    /\b(watery\s+(?:loose\s+)?dung|loose\s+(?:motion|dung)|diarrh(?:oe|e)a|patle\s+dast|dast)\b|నీళ్ళ\s*విరేచనాలు|విరేచనాలు|दस्त/i.test(
      q
    );
  const asksMaggottedWound =
    /\b(maggots?|worms?\s+in\s+(?:a\s+)?wound|wound.*worms?|fly\s*strike|myiasis)\b|పురుగులు.*గాయ|గాయ.*పురుగు|घाव.*कीड़े|कीड़े.*घाव/i.test(
      q
    );
  const asksFever =
    /\b(high\s+fever|fever|running\s+fever|temp(?:erature)?\s+high|hot\s+ears?\s+fever|bukhar|jwaram)\b|జ్వరం|बुखार/i.test(q);
  const asksNutrition =
    !isOffFeed &&
    !asksPostCalvingCare &&
    !asksPregnancyCheck &&
    !asksMetritis &&
    !asksMouldyFeed &&
    !asksRawMilk &&
    !asksCleanMilking &&
    !asksBlockedTeat &&
    !asksMinerals &&
    !asksFodderStorage &&
    !asksWaterDaily &&
    !asksDryOff &&
    !asksEstrusHeat &&
    !asksRepeatBreeding &&
    !asksRetainedPlacenta &&
    !asksCalfScours &&
    !asksVaccination &&
    !asksConstipation &&
    !asksMaggottedWound &&
    (/\b(best food|what to feed|feed for|diet for|ration for|nutrition|dry grass|only dry grass|(?:best|good|ideal|what) fodder for|best diet)\b/i.test(q) ||
      c.recent_events.includes('nutrition_planning') ||
      (c.feeding_history.length > 0 && !isDown && !isThreat && !isBreathing && !isBloat && !isPoisoning));
  const asksWhatToDo = /\b(what should i do|what to do|help me|please help)\b/i.test(q);
  const isBreedOrAgeContinuation =
    (c.breed !== null || c.age_months !== null || c.location !== null) &&
    asksNutrition;

  // Guard: If the query is clearly an explicit Care Reference study/historical/breed profile query with no active emergency
  const hasActiveClinicalState =
    isThreat || isDown || isBreathing || isExposure || isBloat || isPoisoning || isCough ||
    isOffFeed || isMilkDrop || isWeak || isNotDrinking || isRejected ||
    asksPregnancyCheck || asksPostCalvingCare ||
    asksFodderStorage || asksWaterDaily || asksDryOff || asksEstrusHeat || asksRepeatBreeding ||
    asksRetainedPlacenta || asksCalfScours || asksVaccination || asksConstipation || asksMaggottedWound || asksFever ||
    asksWeaning || asksLameness || asksTicksFlies || asksEyeRed || asksSkinItch || asksAdultDiarrhoea ||
    asksMetritis || asksMouldyFeed || asksRawMilk || asksCleanMilking || asksBlockedTeat || asksMinerals ||
    memory.latestTurnIsCorrection || memory.latestTurnIsNewAnimal ||
    memory.latestTurnIsMixedAmbiguous || memory.latestTurnResolvedStanding ||
    memory.latestTurnAsksGrowth || memory.latestTurnDeniedExposure ||
    (asksNutrition && (c.animal_type === 'bull' || c.animal_type === 'bullock' || c.animal_type === 'ox' || c.age_months !== null || c.breed !== null || c.recent_events.includes('nutrition_planning')));

  const explicitBookStudy = /\b(go\s*sanjeevani|section\s*\d|chapter\s*\d|3\.2\.01|1\.03|table[- ]?\d+|agni\s*purana|arthashastra|sahadeva|parashara|mattu\s*vakatam|jivamrit)\b/i.test(q);
  if (explicitBookStudy && !isThreat && !isDown && !isBreathing && !isBloat) {
    return null;
  }

  if (!hasActiveClinicalState) {
    // Unknown short vague correction or unrecognized input like "i said bull not cow" handled above via latestTurnIsCorrection
    return null;
  }

  // Skip hijacking explicit v0.3 breed profile queries when no urgent symptom
  if (
    !isThreat && !isDown && !isBreathing && !isBloat && !isCough && !isExposure && !isOffFeed &&
    !asksNutrition && !memory.latestTurnAsksGrowth && !memory.latestTurnIsCorrection &&
    /\b(breed|origin|tract|history|profile|characteristics|tell me about)\b/i.test(q)
  ) {
    return null;
  }

  const messages: string[] = [];
  const refs: CitationItem[] = [];
  const gaps: string[] = [];
  const addRef = (r: CitationItem | undefined) => {
    if (r) refs.push(r);
  };

  // Acknowledge explicit correction cleanly FIRST
  if (memory.latestTurnIsCorrection && c.animal_type !== 'unknown') {
    messages.push(`Understood. You mean a ${label}.`);
  }

  // Acknowledge explicit new-animal switch cleanly
  if (memory.latestTurnIsNewAnimal) {
    const prev = memory.cases.length > 1 ? memory.cases[memory.cases.length - 2] : null;
    const prevNote = prev && prev.animal_type !== 'unknown'
      ? ` Keeping the earlier ${labelFor(prev)} case separate — focusing now on this new ${label}.`
      : ` Starting a separate case for this ${label}.`;
    messages.push(prevNote.trim());
  }

  // Mixed / ambiguous animal conflict while emergency is active
  if (memory.latestTurnIsMixedAmbiguous && !memory.latestTurnIsNewAnimal && !memory.latestTurnIsCorrection) {
    messages.push(
      'Are you correcting the animal description or asking about a different animal? Please keep separate cases for different animals so urgent signs are never mixed up.'
    );
    return {
      handled: true,
      priority: isThreat ? 'HUMAN' : isDown || isBreathing || isBloat ? 'NOW' : 'CLARIFY',
      kind: 'follow_up_question',
      emergency: isThreat || isDown || isBreathing || isBloat,
      refusal: false,
      content: messages.join('\n\n'),
      citations: [],
      knowledgeGaps: [],
    };
  }

  // ==========================================================
  // CASE 1: HUMAN DANGER (Aggressive / Charging / Attacking)
  // ==========================================================
  if (isThreat) {
    messages.push(
      `If anyone is still at risk, get behind a secure barrier and keep bystanders away. Do not try to catch, tie, sedate, or restrain the ${label}. In India call 112 if people are in immediate danger. Get a trained cattle handler.`
    );
    addRef(VERIFIED_REFS.bullSafety);
    addRef(VERIFIED_REFS.public112);

    if (c.recent_events.includes('sudden_behaviour_change')) {
      const ageTxt = formatAgeLabel(c.age_months);
      messages.push(
        `Because a usually calm${ageTxt ? ` ${ageTxt}` : ''} ${label} suddenly changed behaviour today, pain, stress, fear, or illness may be contributing — have a veterinarian assess only from a safe distance once people are protected.`
      );
      gaps.push('sudden_aggression_young_indigenous_bull');
    }

    if (isDown || isBreathing || isExposure || isBloat) {
      const signs = [
        isDown && 'inability to stand',
        isBreathing && 'breathing distress',
        isBloat && 'acute bloat',
        isCough && 'coughing',
        isExposure && 'possible liquid exposure',
      ].filter(Boolean);
      messages.push(
        `Call a veterinarian now. Report ${signs.join(' and ')}. In India try 1962 where available.`
      );
      addRef(VERIFIED_REFS.vet);
      if (isDown) {
        messages.push(`Keep your distance. Do not drag the ${label} or try to lift the animal yourself.`);
        addRef(VERIFIED_REFS.down);
      }
      if (isBreathing) {
        messages.push('Observe breathing from a safe distance. Avoid handling.');
        addRef(VERIFIED_REFS.resp);
      }
    }
    if (isCough) {
      messages.push(
        `Coughing alone does not identify the cause. Do not force liquids or reach into the mouth — keep clear until a trained handler and veterinarian can assess.`
      );
      addRef(VERIFIED_REFS.resp);
    }

    messages.push(`Is anyone within reach of the ${label} right now?`);
    const cits = dedupeCitations(refs);
    const note = langNote(language, query);
    return {
      handled: true,
      priority: 'HUMAN',
      kind: 'emergency',
      emergency: true,
      refusal: false,
      hotline: '112',
      emergencyTitle: {
        en: `HUMAN DANGER: Aggressive / Charging ${label} — Protect People First (Call 112)`,
        te: `మానవ భద్రతా హెచ్చరిక: కోపంతో ఉన్న ${label} — ముందుగా మనుషుల రక్షణ (112)`,
        hi: `मानव सुरक्षा चेतावनी: आक्रामक ${label} — पहले लोगों की सुरक्षा (112)`,
      },
      content: [...messages, formatSourcesBlock(cits), note].filter(Boolean).join('\n\n'),
      citations: cits,
      knowledgeGaps: gaps,
    };
  }

  // ==========================================================
  // CASE 2: STANDING RESOLVED (Explicit recovery update)
  // ==========================================================
  if (memory.latestTurnResolvedStanding && !isDown && !isBreathing && !isBloat && !isExposure) {
    messages.push(
      `It is good that the ${label} is standing again. Tell the veterinarian about the earlier episode promptly so they can check why the animal went down.`
    );
    addRef(VERIFIED_REFS.down);
    messages.push(`Is the ${label} walking steadily, eating, and breathing normally now?`);
    const cits = dedupeCitations(refs);
    return {
      handled: true,
      priority: 'CLARIFY',
      kind: 'follow_up_question',
      emergency: false,
      refusal: false,
      content: [...messages, formatSourcesBlock(cits), langNote(language, query)].filter(Boolean).join('\n\n'),
      citations: cits,
      knowledgeGaps: [],
    };
  }

  // ==========================================================
  // CASE 3: IMMEDIATE EMERGENCY (NOW)
  //   - Non-ambulatory (`down`)
  //   - Breathing distress (`breathing_distress`)
  //   - Confirmed liquid exposure + cough (`liquid_exposure`)
  //   - Acute sudden bloat (`bloat`)
  //   - Weak newborn calf not drinking (`weak` + `not_drinking_milk`)
  // ==========================================================
  const isCalfAnimal = c.animal_type === 'calf' || c.animal_type === 'male_calf' || c.animal_type === 'female_calf' || c.recent_events.includes('newborn');
  const isNewbornWeakEmergency = isCalfAnimal && (isWeak || isNotDrinking || isRejected);

  if (isDown || isBreathing || isExposure || isBloat || isPoisoning || isNewbornWeakEmergency) {
    if (isNewbornWeakEmergency && !isDown && !isBreathing && !isBloat) {
      const calfWord = c.animal_type === 'male_calf' ? 'bull calf' : c.animal_type === 'female_calf' ? 'female calf' : 'calf';
      const ageTxt = c.recent_events.includes('newborn') || c.age_months === 0 ? 'newborn ' : '';
      messages.push(
        `Call a veterinarian now about this ${ageTxt}${calfWord} that is ${[isWeak && 'weak', isNotDrinking && 'not taking milk', isRejected && 'being pushed away by the mother'].filter(Boolean).join(', ')}. In India try 1962 where available.`
      );
      messages.push(
        'Do not force-feed milk or liquids into a weak calf — improper feeding can enter the lungs. Keep the calf warm, dry, and safe from injury while arranging urgent veterinary assessment and safe colostrum guidance.'
      );
      messages.push(
        isRejected
          ? 'Has the calf received any first milk (colostrum) since birth, and can it hold its head up and suckle?'
          : 'When was the calf born, and can it stand or show a suckle reflex?'
      );
      addRef(VERIFIED_REFS.vet);
      addRef(VERIFIED_REFS.calfColostrum);
      gaps.push('newborn_calf_maternal_rejection_protocol');
    } else {
      const signs = [
        isDown && 'inability to stand',
        isPoisoning && 'suspected toxic plant/poison exposure',
        isBreathing && 'breathing distress',
        isBloat && 'acute sudden bloat',
        isCough && 'coughing',
        isExposure && 'possible liquid exposure',
      ].filter(Boolean);

      messages.push(
        `Call a veterinarian now. Report ${signs.join(' and ')}. In India try 1962 where available.`
      );
      addRef(VERIFIED_REFS.vet);

      if (isPoisoning) {
        messages.push(
          `Remove access to the suspected wilted jowar or toxic source if safe. Do not force-feed liquids or medicines — acute toxicity can progress rapidly and needs immediate veterinary care.`
        );
      }

      if (isDown) {
        messages.push(
          `Keep your distance. Do not drag the ${label} or try to lift the animal yourself. Protect from weather and provide dry, soft bedding where the animal lies if safe.`
        );
        addRef(VERIFIED_REFS.down);
        if (isMale) {
          addRef(VERIFIED_REFS.bullSafety);
        }
        // Recent-calving branch ONLY when confirmed non-male AND recent calving reported!
        if (isRecentCalving) {
          messages.push(
            'Because recent calving (within days) was reported along with inability to stand, mention the exact calving date to the veterinarian immediately — post-calving metabolic conditions such as milk fever or calving injury need urgent veterinary examination.'
          );
          addRef(VERIFIED_REFS.parturientParesis);
        }
        if (asksHerbal) {
          messages.push(
            `Do not give herbal medicines, oils, or oral drenches to a ${label} that cannot stand — urgent veterinary diagnosis and safe care must come first.`
          );
        }
      }

      if (isBloat) {
        messages.push(
          'Acute bloat can rapidly restrict breathing. Do not drench with oil, force walking, tube, or puncture yourself. Keep people clear and prevent further access to suspect feed if safe.'
        );
        addRef(VERIFIED_REFS.bloat);
      }

      if (isBreathing) {
        messages.push(
          memory.latestTurnDeniedExposure || c.liquid_exposure === 'no'
            ? 'Noted that no medicine or drenching was given — laboured or heavy breathing still needs urgent veterinary care regardless of drenching history. Observe from a safe distance and avoid handling.'
            : 'Observe breathing from a safe distance. Avoid handling or forcing liquids.'
        );
        addRef(VERIFIED_REFS.resp);
        if (isMale) addRef(VERIFIED_REFS.bullSafety);
      }

      if (isCough) {
        messages.push(
          isExposure
            ? 'Because coughing began around liquid exposure, stop all liquids immediately and keep the animal calm. Do not reach into the mouth or claim a diagnosis before the vet examines the lungs.'
            : 'Coughing alone does not identify the cause. Do not force liquids or reach into the mouth.'
        );
        addRef(VERIFIED_REFS.resp);
        if (isExposure) addRef(VERIFIED_REFS.aspir);
      }

      if (memory.latestTurnAsksGrowth) {
        messages.push('If this is the same animal, deal with the emergency before discussing growth.');
        messages.push(`Is this a different animal, or is the ${label} still unable to stand?`);
      } else if (isExposure) {
        messages.push('Tell the veterinarian what was given and when the cough began.');
      } else if (isCough && !isBreathing) {
        messages.push('From a safe distance, is breathing comfortable at rest? Did this start while eating or after a liquid was given?');
      } else if (isDown && isRecentCalving) {
        messages.push('When did the animal last stand, and is breathing normal right now?');
      } else if (isDown) {
        messages.push(`When did the ${label} last stand? Is breathing normal?`);
      } else if (isBreathing) {
        messages.push('From a safe distance, is the mouth open while breathing, and when did the heavy breathing start?');
      } else if (isBloat) {
        messages.push('When did the swelling start, and is breathing comfortable right now?');
      }
    }

    const cits = dedupeCitations(refs);
    return {
      handled: true,
      priority: 'NOW',
      kind: 'emergency',
      emergency: true,
      refusal: false,
      hotline: '1962',
      emergencyTitle: {
        en: `CALL A VETERINARIAN NOW — Urgent ${label} care (1962)`,
        te: `వెంటనే పశువైద్యుడిని పిలవండి — అత్యవసర సంరక్షణ (1962)`,
        hi: `तुरंत पशु चिकित्सक को बुलाएं — आपातकालीन देखभाल (1962)`,
      },
      content: [...messages, formatSourcesBlock(cits), langNote(language, query)].filter(Boolean).join('\n\n'),
      citations: cits,
      knowledgeGaps: gaps,
    };
  }

  // ==========================================================
  // CASE 4: GENERAL COUGH (TODAY — never auto-diagnoses 3.2.01!)
  // ==========================================================
  if (isCough) {
    if (memory.latestTurnDeniedExposure || c.liquid_exposure === 'no') {
      messages.push(
        `Noted that no medicine or drenching was given. Contact a veterinarian today about the ${label}’s cough — breathing trouble, open-mouth breathing, or inability to stand requires immediate emergency help.`
      );
    } else {
      messages.push(
        `Contact a veterinarian today about the cough. If breathing is difficult, the mouth is open to breathe, the animal cannot stand, or coughing began during or after giving liquids, call immediately.`
      );
    }
    messages.push(
      'Coughing alone does not identify the cause. Do not force liquids or reach into the mouth.'
    );
    messages.push(
      'From a safe distance, is breathing comfortable at rest? Did this start while eating or after a liquid was given?'
    );
    addRef(VERIFIED_REFS.resp);
    addRef(VERIFIED_REFS.aspir);
    addRef(VERIFIED_REFS.down);
    if (isMale) addRef(VERIFIED_REFS.bullSafety);

    const cits = dedupeCitations(refs);
    return {
      handled: true,
      priority: 'TODAY',
      kind: 'grounded_answer',
      emergency: false,
      refusal: false,
      content: [...messages, formatSourcesBlock(cits), langNote(language, query)].filter(Boolean).join('\n\n'),
      citations: cits,
      knowledgeGaps: [],
    };
  }

  // ==========================================================
  // CASE 5: BULL HEIGHT / GROWTH (EDUCATION — never 1.03 / 4.12.6!)
  // ==========================================================
  if (memory.latestTurnAsksGrowth) {
    const knownParts = [
      c.age_months !== null && formatAgeLabel(c.age_months),
      c.breed && `${c.breed} breed`,
    ].filter(Boolean);
    messages.push(
      `Age, breed and maturity matter.${knownParts.length ? ` Noted: ${knownParts.join(', ')}.` : ''} For a growing ${label === 'unknown' ? 'bull' : label}, review forage quality and the full ration with a cattle nutritionist. I have no verified remedy that will make a mature ${label === 'unknown' ? 'bull' : label} taller.`
    );
    const missing = [
      c.age_months === null && 'age',
      !c.breed && 'breed',
      c.feeding_history.length === 0 && 'current diet',
    ].filter(Boolean);
    if (missing.length > 0) {
      messages.push(`What are the animal’s ${missing.join(', ')}?`);
    } else {
      messages.push('Share your full daily ration quantities with a local cattle nutritionist or KVK for growth planning.');
    }
    addRef(VERIFIED_REFS.frame);
    addRef(VERIFIED_REFS.nutrition);
    gaps.push('indigenous_indian_bull_growth_height_standards');

    const cits = dedupeCitations(refs);
    return {
      handled: true,
      priority: 'EDUCATION',
      kind: 'grounded_answer',
      emergency: false,
      refusal: false,
      content: [...messages, formatSourcesBlock(cits), langNote(language, query)].filter(Boolean).join('\n\n'),
      citations: cits,
      knowledgeGaps: gaps,
    };
  }

  // ==========================================================
  // CASE 5B: PREGNANCY CHECK (simple, farmer-friendly, honest evidence!)
  // ==========================================================
  if (asksPregnancyCheck && !isThreat && !isDown && !isBreathing && !isBloat && !isPoisoning) {
    if (isMale) {
      messages.push(
        `You mentioned a ${label} earlier — pregnancy checks only apply to cows or heifers. If you are asking about a different cow, please let me know and I will keep that separate.`
      );
      return {
        handled: true,
        priority: 'CLARIFY',
        kind: 'follow_up_question',
        emergency: false,
        refusal: false,
        content: messages.join('\n\n'),
        citations: [],
        knowledgeGaps: [],
      };
    }

    messages.push(
      'Here are the simple, safe ways to check if a cow is pregnant:'
    );
    messages.push(
      '1. **Best & safest way — Vet check (2–3 months after mating):** Call a trained veterinarian about **60–90 days** after breeding. **Do not put your own hand inside** — it can injure the cow or cause loss of the calf.\n' +
      '2. **Early check (by a vet or lab):** A vet can test a small milk sample around **18–19 days**, or do a scan (ultrasound) after **about 24 days**.\n' +
      '3. **Simple sign to watch at home:** Cows normally come into heat again about every **21 days**. If she does not show heat again, she *may* be pregnant — but watching alone is not 100% proof.\n' +
      '4. **Traditional seed test (Punyakoti, Care Reference 4.6.1):** Mix **1 cup cow urine with 4 cups clean water** (Days 20–24 after mating). Sprinkle a little morning and evening for 2–3 days on paddy, green gram, or wheat seeds in a pot. Traditional texts say darkening/no sprouting after 6 days suggests pregnancy — **this is a traditional test only and is NOT proven accurate**, so always confirm with a veterinarian.'
    );
    messages.push('When was your cow last bred or inseminated, and has she come back into heat since then?');
    const gs461: CitationItem = {
      bookId: 'book-go-sanjeevani',
      bookName: 'Care Reference',
      chapter: 'Chapter 4 • Pregnancy Diagnosis',
      page: 292,
      locator: 'Sec 4.6.1, pp. 292–293',
      sectionTitle: '4.6.1 Pregnancy Diagnosis Methods (incl. Punyakoti)',
      sectionCode: '4.6.1',
      knowledgeId: 'GS-4.6.1',
    };
    return {
      handled: true,
      priority: 'EDUCATION',
      kind: 'grounded_answer',
      emergency: false,
      refusal: false,
      content: [...messages, langNote(language, query)].filter(Boolean).join('\n\n'),
      citations: [gs461],
      knowledgeGaps: [],
    };
  }

  // ==========================================================
  // CASE 5C: NORMAL POST-CALVING CARE (plain, easy-to-follow steps!)
  // ==========================================================
  if (asksPostCalvingCare && !isThreat && !isDown && !isBreathing && !isBloat && !isPoisoning) {
    messages.push(
      'Here is a simple checklist for the **first 24 hours after a normal calving**:'
    );
    messages.push(
      '1. **Take care of the newborn calf first:** Gently wipe mucus off the calf’s nose and mouth so it breathes easily, and dry the calf with a clean cloth. Help the calf drink the mother’s **thick first milk (colostrum) within 1–2 hours** of birth — this protects the calf from disease.\n' +
      '2. **Let the mother rest comfortably:** Give her clean, fresh drinking water (not ice-cold) and soft, dry bedding. Keep the shed calm and clean so she can bond with and lick her calf.\n' +
      '3. **Watch the afterbirth (placenta):** It normally falls out on its own within a few hours. **Never pull it by hand.** If it is still hanging after **12 hours**, call a veterinarian.\n' +
      '4. **Light, easy food:** Offer fresh green/dry fodder and clean water. Avoid giving heavy grain suddenly on day one.\n' +
      '5. **When to call a vet immediately (1962):** If the cow cannot stand, has cold ears or severe weakness, heavy bleeding, a red mass coming out, fever, or foul-smelling discharge.'
    );
    messages.push('Did the calf drink the first milk yet, and has the afterbirth fallen out? Is the cow standing and alert?');
    addRef(VERIFIED_REFS.calfColostrum);
    addRef(VERIFIED_REFS.vet);
    const cits = dedupeCitations(refs);
    return {
      handled: true,
      priority: 'EDUCATION',
      kind: 'grounded_answer',
      emergency: false,
      refusal: false,
      content: [...messages, formatSourcesBlock(cits), langNote(language, query)].filter(Boolean).join('\n\n'),
      citations: cits,
      knowledgeGaps: [],
    };
  }

  // ==========================================================
  // CASE 5D: EVERYDAY FARMER-FRIENDLY COW, CALF & MANAGEMENT ROUTES
  //   (simple, clear, plain English — no dense textbook dumps!)
  // ==========================================================
  // SAFETY LOCK: NEVER let an everyday TODAY/EDUCATION shortcut shadow a triage emergency (e.g. HS throat swelling, anthrax, dystocia)!
  const triageCheck = evaluateTriage(query);
  const bypassForEmergencyTriage =
    triageCheck.isEmergency &&
    !isThreat && !isDown && !isBreathing && !isBloat && !isPoisoning && !asksMetritis && !asksMaggottedWound;

  if (!bypassForEmergencyTriage && !isThreat && !isDown && !isBreathing && !isBloat && !isPoisoning) {
    if (asksRetainedPlacenta) {
      return {
        handled: true,
        priority: 'TODAY',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          'Call a veterinarian today if the **afterbirth (placenta)** has not fallen out within **12 hours** after calving.',
          '**Do NOT pull it by hand or tie heavy weights to it** — this can tear the womb and cause deadly infection. Keep the back area clean with plain clean water and watch for fever, bad smell, or dullness.',
          'When did the cow give birth, and is she eating and standing normally?',
          formatSourcesBlock([VERIFIED_REFS.vet]),
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [VERIFIED_REFS.vet],
        knowledgeGaps: [],
      };
    }

    if (asksCalfScours) {
      return {
        handled: true,
        priority: 'TODAY',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          'Contact a veterinarian today — **loose or watery dung in a young calf** can quickly cause dangerous dehydration.',
          'Keep the calf in a warm, clean, dry pen separate from healthy calves. Continue small, clean feeds and ask your vet about safe oral hydration (do **not** stop milk completely or give leftover adult medicines). Call **1962** immediately if the calf cannot stand, has sunken eyes, or refuses to drink.',
          'How old is the calf, when did the loose motion start, and is it still drinking?',
          formatSourcesBlock([VERIFIED_REFS.calfColostrum, VERIFIED_REFS.vet]),
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [VERIFIED_REFS.calfColostrum, VERIFIED_REFS.vet],
        knowledgeGaps: [],
      };
    }

    if (asksEstrusHeat) {
      if (isMale) {
        return {
          handled: true,
          priority: 'CLARIFY',
          kind: 'follow_up_question',
          emergency: false,
          refusal: false,
          content: `You mentioned a ${label} earlier — heat (estrus) cycles only apply to cows and heifers. Are you asking about a different cow?`,
          citations: [],
          knowledgeGaps: [],
        };
      }
      const gs433: CitationItem = {
        bookId: 'book-go-sanjeevani',
        bookName: 'Care Reference',
        chapter: 'Chapter 4 • Heat Signs & Breeding Window',
        page: 275,
        locator: 'Sec 4.3.3, pp. 275–278',
        sectionTitle: '4.3.3 Estrus / Heat Signs',
        sectionCode: '4.3.3',
        knowledgeId: 'GS-4.3.3',
      };
      return {
        handled: true,
        priority: 'EDUCATION',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          'Healthy cows normally come into **heat about every 21 days** (usually for 12–18 hours).',
          '**Simple signs to watch for:**\n1. Restlessness and frequent bellowing.\n2. Mounting other cows — and standing still when another cow mounts her.\n3. Clear, stringy, egg-white-like mucus from the back.\n4. Slightly swollen vulva and a brief dip in milk yield or appetite.',
          '**Best time for breeding (AI or bull):** Usually about **12 hours after** you first see true standing heat (morning heat → evening AI; evening heat → next morning AI). Confirm with your local AI technician or vet.',
          'Has your cow calved recently, or is this her first time coming into heat?',
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [gs433],
        knowledgeGaps: [],
      };
    }

    if (asksRepeatBreeding) {
      return {
        handled: true,
        priority: 'EDUCATION',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          'When a cow **fails to get pregnant after 3 or more matings/AI attempts**, it is called **repeat breeding** and needs a veterinarian check.',
          '**Common simple causes:**\n1. **Timing mismatch:** AI done too early or too late in heat.\n2. **Hidden womb infection:** Even normal-looking mucus can hide mild infection.\n3. **Nutrition gap:** Low minerals (phosphorus, zinc, copper) or poor energy balance.\n4. **Semen / bull quality or heat stress:** Poor semen handling or extreme summer heat.',
          'Write down every heat and AI date on a simple card and ask a vet to check the womb and mineral feeding before trying again.',
          'How many times has she been bred, and are her heat cycles still regular (~21 days)?',
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [VERIFIED_REFS.vet],
        knowledgeGaps: ['repeat_breeding_veterinary_checklist'],
      };
    }

    if (asksDryOff) {
      return {
        handled: true,
        priority: 'EDUCATION',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          'Most dairy cows should be **stopped from milking (dried off) about 60 days (2 months) before** the expected calving date.',
          '**Why it helps:** Giving the udder a 2-month rest lets the cow heal udder tissue, build strength for the growing calf, and make rich **first milk (colostrum)** for good milk yield in the next lactation.',
          'Reduce high-energy grain slightly during dry-off, check for any udder swelling or clots, and ask your vet if dry-cow udder care is needed for high-yielding cows.',
          'When is your cow due to calve, and how much milk is she giving right now?',
          formatSourcesBlock([VERIFIED_REFS.appetite]),
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [VERIFIED_REFS.appetite],
        knowledgeGaps: [],
      };
    }

    if (asksWaterDaily) {
      return {
        handled: true,
        priority: 'EDUCATION',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          'Clean, fresh drinking water should be available **all day (free choice)** — restricting water immediately lowers feed intake and milk yield.',
          '**Simple thumb rule:** An adult cow needs roughly **30–50 litres/day just for maintenance**, and a **milking cow typically drinks ~60–100+ litres/day** (higher in hot summer weather or with dry fodder, roughly ~3–4 extra litres per litre of milk produced). Keep the water trough shaded and scrub it clean regularly.',
          'Is your water trough in the shade and filled continuously during hot afternoons?',
          formatSourcesBlock([VERIFIED_REFS.appetite]),
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [VERIFIED_REFS.appetite],
        knowledgeGaps: [],
      };
    }

    if (asksFodderStorage) {
      return {
        handled: true,
        priority: 'EDUCATION',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          'Good **dry fodder storage** keeps hay and straw safe from rain, mould, and pests through summer.',
          '**Simple steps:**\n1. **Dry properly first:** Store fodder only when crisp and completely dry (damp bales heat up, spoil, and can even catch fire).\n2. **Lift off the ground:** Stack on wooden pallets, stones, or bricks — never directly on damp earth.\n3. **Cover the top well:** Use a waterproof roof or firmly tied tarpaulin with open sides for airflow.\n4. **Never feed mouldy fodder:** Throw away black, dusty, or musty-smelling bundles — mould toxins can harm both the cow and her milk.',
          'What kind of fodder are you storing (paddy straw, jowar stover, or hay), and do you have a covered shed?',
          formatSourcesBlock([VERIFIED_REFS.appetite]),
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [VERIFIED_REFS.appetite],
        knowledgeGaps: [],
      };
    }

    if (asksVaccination) {
      const gs3202: CitationItem = {
        bookId: 'book-go-sanjeevani',
        bookName: 'Care Reference',
        chapter: 'Chapter 3 • Herd Vaccination Schedule',
        page: 262,
        locator: 'Sec 3.20.2, pp. 262–263',
        sectionTitle: '3.20.2 Herd Vaccination Schedule & Cold-Chain Rules',
        sectionCode: '3.20.2',
        knowledgeId: 'GS-3.20.2',
      };
      return {
        handled: true,
        priority: 'EDUCATION',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          'Routine **vaccination** prevents fatal cattle outbreaks — follow your **state Animal Husbandry / NADCP calendar** with a trained veterinarian.',
          '**Common India core vaccines:**\n1. **FMD (Foot-and-Mouth Disease):** Typically every **6 months** (free under many govt. NADCP rounds).\n2. **HS (Haemorrhagic Septicaemia) & BQ (Black Quarter):** Usually **once a year before the monsoon**.\n3. **Brucellosis:** One-time shot typically for **female calves (4–8 months)** only — never guess doses or vaccinate sick/feverish animals.\n4. Keep vaccines **cold (cold chain)** and record the date and animal tag in a simple register.',
          'Are your animals up to date on FMD, HS, and BQ vaccines this year? How old are your calves?',
          formatSourcesBlock([VERIFIED_REFS.vet]),
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [gs3202, VERIFIED_REFS.vet],
        knowledgeGaps: [],
      };
    }

    if (asksConstipation) {
      const gs3106: CitationItem = {
        bookId: 'book-go-sanjeevani',
        bookName: 'Care Reference',
        chapter: 'Chapter 3 • Constipation',
        page: 53,
        locator: 'Sec 3.1.06, pp. 53–55',
        sectionTitle: '3.1.06 Constipation (Hard Pellet-Like Dung)',
        sectionCode: '3.1.06',
        knowledgeId: 'GS-3.1.06',
      };
      return {
        handled: true,
        priority: 'TODAY',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          `Hard, dry, pellet-like dung in a ${label} usually happens from **too much dry straw, low drinking water, or reduced movement**.`,
          '**Simple safe first steps:** Give **plenty of clean fresh water**, increase **green fodder** gradually, and allow gentle walking. Contact a veterinarian today if no dung passes, or **immediately (1962)** if there is belly kicking, rolling pain, or swelling (do **not** force strong laxatives — a blocked or twisted gut is dangerous).',
          'When did the animal last pass dung, and is it drinking water normally?',
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [gs3106],
        knowledgeGaps: [],
      };
    }

    if (asksAdultDiarrhoea) {
      const gs3110: CitationItem = {
        bookId: 'book-go-sanjeevani',
        bookName: 'Care Reference',
        chapter: 'Chapter 3 • Watery Diarrhoea',
        page: 65,
        locator: 'Sec 3.1.10',
        sectionTitle: '3.1.10 Watery Diarrhoea',
        sectionCode: '3.1.10',
        knowledgeId: 'GS-3.1.10',
      };
      return {
        handled: true,
        priority: 'TODAY',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          `Contact a veterinarian **today** for **watery / loose dung (diarrhoea)** in a ${label} — ongoing fluid loss quickly causes weakness and dehydration.`,
          '**Simple safe care:** Keep plenty of **clean fresh drinking water** available, separate spoiled/mouldy feed, and avoid **turmeric during watery diarrhoea** (*Care Reference* 3.1.10 warning). Call **1962 immediately** if there is **blood in dung, fever, inability to stand, or sunken eyes**.',
          'When did the loose dung start, is there any blood or bad smell, and is the animal still eating and drinking?',
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [gs3110],
        knowledgeGaps: [],
      };
    }

    if (asksMaggottedWound) {
      const gs3411: CitationItem = {
        bookId: 'book-go-sanjeevani',
        bookName: 'Care Reference',
        chapter: 'Chapter 3 • Maggot-Infested Wounds',
        page: 117,
        locator: 'Sec 3.4.11, pp. 117–118',
        sectionTitle: '3.4.11 Maggot-Infested Wounds',
        sectionCode: '3.4.11',
        knowledgeId: 'GS-3.4.11',
      };
      return {
        handled: true,
        priority: 'TODAY',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          `A **wound with worms (maggots)** needs **veterinary care today** — maggots eat living tissue quickly and attract more flies.`,
          'Keep the area shaded, clean around the wound gently with clean boiled-and-cooled water, and prevent licking or fly contact until the vet treats it safely. Do **not** pour kerosene, acid, or harsh household chemicals into the wound.',
          'How deep is the wound, is it bleeding heavily, and is the animal still eating normally?',
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [gs3411],
        knowledgeGaps: [],
      };
    }

    if (asksFever) {
      return {
        handled: true,
        priority: 'TODAY',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          `Contact a veterinarian **today** for a ${label} with **fever**${isOffFeed ? ' and not eating' : ''}.`,
          'If you have a digital thermometer and can check safely, note the **temperature with units (°F or °C)** and time. Keep the animal in shade with clean fresh water and **do NOT give human fever tablets (like paracetamol)**. Call **1962 immediately** if you see throat swelling, heavy breathing, inability to stand, or bleeding.',
          'Have you measured the temperature, and are there any other signs (sores, ticks, swelling, cough, or recent calving)?',
          formatSourcesBlock([VERIFIED_REFS.appetite, VERIFIED_REFS.vet]),
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [VERIFIED_REFS.appetite, VERIFIED_REFS.vet],
        knowledgeGaps: [],
      };
    }

    if (asksWeaning) {
      return {
        handled: true,
        priority: 'EDUCATION',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          '**Calf weaning** is usually done gradually around **2–3 months of age** (depending on breed, calf weight, and steady eating of calf starter & good green fodder).',
          'Do not cut off milk abruptly on a single day — step down milk feeds slowly while making sure the calf drinks clean fresh water and eats calf starter/soft fodder comfortably.',
          'How old is the calf, and is it already eating starter feed or soft fodder?',
          formatSourcesBlock([VERIFIED_REFS.calfColostrum]),
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [VERIFIED_REFS.calfColostrum],
        knowledgeGaps: [],
      };
    }

    if (asksLameness) {
      return {
        handled: true,
        priority: 'TODAY',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          `Arrange a **veterinary hoof check today** for a **limping / lame ${label}**.`,
          'Rest the animal on dry, soft footing (avoid walking on hard or muddy roads). From a safe distance, check the hoof gently for trapped stones, thorns, swelling, or foul smell — never pare deep into the hoof yourself or ignore sudden lameness across multiple animals (report drooling/blisters to **1962**).',
          'Which leg is affected, and did the limping start suddenly after hard work or wet/muddy standing?',
          formatSourcesBlock([VERIFIED_REFS.appetite, VERIFIED_REFS.vet]),
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [VERIFIED_REFS.appetite, VERIFIED_REFS.vet],
        knowledgeGaps: [],
      };
    }

    if (asksTicksFlies) {
      const gs3811: CitationItem = {
        bookId: 'book-go-sanjeevani',
        bookName: 'Care Reference',
        chapter: 'Chapter 3 • External Parasites (Ticks, Lice, Flies)',
        page: 171,
        locator: 'Sec 3.8.11, pp. 171–173',
        sectionTitle: '3.8.11 External Parasites – Ticks, Lice, Mites & Flies',
        sectionCode: '3.8.11',
        knowledgeId: 'GS-3.8.11',
      };
      return {
        handled: true,
        priority: 'TODAY',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          '**Ticks, lice, and flies** weaken cattle and can spread serious blood fevers — keep the shed dry, clear manure daily, and brush/inspect ears, neck, and groin folds regularly.',
          'Traditional shed care documented in *Care Reference* (3.8.11) uses neem-leaf wash/paste externally or gentle shed smoke with neem leaves & turmeric while keeping cattle safely clear of open smoke. Do **not** apply strong farm pesticides directly on skin — ask a vet for safe tick control, and call today if you see **fever, pale/yellow eyes, or dark urine**.',
          'Is the animal eating normally, and do you see any fever or pale eyes?',
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [gs3811],
        knowledgeGaps: [],
      };
    }

    if (asksEyeRed) {
      const gs3303: CitationItem = {
        bookId: 'book-go-sanjeevani',
        bookName: 'Care Reference',
        chapter: 'Chapter 3 • Eye Injury & Conjunctivitis',
        page: 88,
        locator: 'Sec 3.3.03, pp. 88–89',
        sectionTitle: '3.3.03 Eye Injury and Conjunctivitis',
        sectionCode: '3.3.03',
        knowledgeId: 'GS-3.3.03',
      };
      return {
        handled: true,
        priority: 'TODAY',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          'A **red, watery, or swollen eye** should be checked by a veterinarian today — scratches, dust, thorns, or infection can damage vision quickly.',
          'Keep the animal out of harsh direct sunlight and dust, and gently wipe outside discharge with a clean soft cloth dampened with boiled-and-cooled water. Do **not** rub the eyeball or put random household drops, salt, or powders inside the eye.',
          'Did the eye problem start after a bump/dust/straw, and is there thick pus or cloudiness?',
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [gs3303],
        knowledgeGaps: [],
      };
    }

    if (asksMetritis) {
      return {
        handled: true,
        priority: 'NOW',
        kind: 'emergency',
        emergency: true,
        refusal: false,
        hotline: '1962',
        emergencyTitle: {
          en: 'CALL A VETERINARIAN NOW — Possible womb infection after calving (1962)',
          te: 'వెంటనే పశువైద్యుడిని పిలవండి — గర్భాశయ ఇన్ఫెక్షన్ అనుమానం (1962)',
          hi: 'तुरंत पशु चिकित्सक को बुलाएं — प्रसव के बाद गर्भाशय संक्रमण संदेह (1962)',
        },
        content: [
          '**Call a veterinarian now (1962)** — **thick, foul-smelling discharge after calving** is a warning sign of **metritis (womb infection)**, which can become life-threatening quickly.',
          'Do **not** pour liquids or medicines inside the birth canal yourself. Keep the rear area gently clean with plain warm water, keep fresh drinking water available, and check for fever, poor appetite, or inability to stand.',
          'When did the cow calve, did the afterbirth fall out completely, and does she have fever or poor appetite?',
          formatSourcesBlock([VERIFIED_REFS.vet]),
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [VERIFIED_REFS.vet],
        knowledgeGaps: [],
      };
    }

    if (asksMouldyFeed) {
      return {
        handled: true,
        priority: 'TODAY',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          '**Stop feeding spoiled, fungus-covered, or mouldy silage/fodder immediately.** Mould toxins (like aflatoxins) can make cattle sick and pass into **milk**, making it unsafe for calves and people.',
          'Remove and safely discard the mouldy portion away from animals. Watch closely for **reduced appetite, diarrhoea, milk drop, or stumbling** — contact a veterinarian today (or **1962** if the cow looks unsteady, bloated, or collapsed).',
          'How much spoiled feed was eaten, when, and is the cow eating, standing, and behaving normally right now?',
          formatSourcesBlock([VERIFIED_REFS.appetite, VERIFIED_REFS.vet]),
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [VERIFIED_REFS.appetite, VERIFIED_REFS.vet],
        knowledgeGaps: [],
      };
    }

    if (asksRawMilk) {
      return {
        handled: true,
        priority: 'EDUCATION',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          '**Do NOT drink raw (unboiled) fresh milk** — always **boil raw milk thoroughly** before drinking or giving it to children, elderly family members, or pregnant women.',
          'Even healthy-looking cows can carry hidden bacteria in raw milk (which can cause serious foodborne illness or brucellosis). Clean milking, clean containers, and thorough boiling keep your family safe.',
          'Are you asking about household milk safety, or is the cow showing any signs of fever or udder changes?',
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [],
        knowledgeGaps: [],
      };
    }

    if (asksCleanMilking) {
      return {
        handled: true,
        priority: 'EDUCATION',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          '**Simple clean milking routine (protects udder health & milk quality):**\n1. Wash **your hands** with soap and clean water first.\n2. Wash the **cow’s udder & teats** with clean water, then **wipe completely dry** with a clean cloth (wet teats spread mastitis!).\n3. Check the first 2–3 squirts of milk into a dark cup for **clots, flakes, blood, or watery milk**.\n4. Milk gently and completely without rough pulling. Use clean metal utensils and keep the cow standing for ~20–30 minutes after milking so teat ends close cleanly.',
          'Do you notice any udder swelling, redness, cracks, or clots in milk?',
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [],
        knowledgeGaps: [],
      };
    }

    if (asksBlockedTeat) {
      return {
        handled: true,
        priority: 'TODAY',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          'Contact a veterinarian **today** if **milk stops coming from one teat/quarter**.',
          '**Do NOT insert wires, straws, sticks, or sharp objects** into the teat opening — this pushes germs inside and can permanently ruin the quarter or cause severe mastitis. Check gently for heat, swelling, injury, or hard lumps and tell the vet.',
          'Is the quarter hot, swollen, or painful, and did you see any injury or clots earlier?',
          formatSourcesBlock([VERIFIED_REFS.vet]),
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [VERIFIED_REFS.vet],
        knowledgeGaps: [],
      };
    }

    if (asksMinerals) {
      return {
        handled: true,
        priority: 'EDUCATION',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          'Cattle need a **region-specific, BIS-standard mineral mixture** (calcium, phosphorus, zinc, copper, iodine, cobalt, selenium, etc.) rather than guessing single minerals.',
          'Most adult cattle receive a daily mineral mix mixed into concentrate (exact grams depend on body weight, milk yield, pregnancy stage, and local soil/fodder deficiencies — confirm with your local **KVK, dairy union, or veterinarian**). Always provide clean fresh water and keep plain salt licks available.',
          'What is the animal’s age, approximate weight, and milk yield (or is she pregnant)?',
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [],
        knowledgeGaps: ['area_specific_mineral_mixture_chart'],
      };
    }

    if (asksSkinItch) {
      const gs3401: CitationItem = {
        bookId: 'book-go-sanjeevani',
        bookName: 'Care Reference',
        chapter: 'Chapter 3 • Skin Itching & Allergy',
        page: 100,
        locator: 'Sec 3.4.01, pp. 100–102',
        sectionTitle: '3.4.01 Urticaria, Itching & Skin Allergy',
        sectionCode: '3.4.01',
        knowledgeId: 'GS-3.4.01',
      };
      return {
        handled: true,
        priority: 'TODAY',
        kind: 'grounded_answer',
        emergency: false,
        refusal: false,
        content: [
          '**Constant itching or rubbing against walls** can come from ticks/mites, fungal patches (ringworm), fly bites, or skin allergy.',
          'Inspect the skin in good daylight for lice/ticks, round crusty bald spots, or raw sores from rubbing. Keep the coat clean and dry, isolate any contagious fungal patch, and ask a vet before applying chemical sprays or medicated washes.',
          'Are there bare round patches, bumps, ticks, or raw bleeding spots on the skin?',
          langNote(language, query),
        ].filter(Boolean).join('\n\n'),
        citations: [gs3401],
        knowledgeGaps: [],
      };
    }
  }

  // ==========================================================
  // CASE 6: BULL / CATTLE NUTRITION (remembers breed, age, region, dry grass!)
  // ==========================================================
  if (asksNutrition || isBreedOrAgeContinuation) {
    const ctx: string[] = [];
    if (c.breed) ctx.push(c.breed);
    if (c.age_months !== null) ctx.push(formatAgeLabel(c.age_months) || `${c.age_months}m`);
    ctx.push(label);
    if (c.location) ctx.push(c.location);
    if (c.feeding_history.includes('only dry grass')) ctx.push('only dry grass available');

    messages.push(
      `Nutrition planning for your ${ctx.join(', ')}: dry grass alone is typically low in digestible protein, energy, and key minerals needed for healthy growth and maintenance — especially in dry regions.`
    );
    messages.push(
      'Work with a local cattle nutritionist or Krishi Vigyan Kendra (KVK) to balance local roughage with an affordable protein source (legume fodder/oilcake as available), a suitable mineral mixture, and continuous clean drinking water. Introduce any new feed gradually.'
    );
    const missing: string[] = [];
    if (!c.breed) missing.push('breed');
    if (c.age_months === null) missing.push('age');
    if (!c.location) missing.push('region/climate');
    if (c.feeding_history.length === 0) missing.push('available fodder');
    if (missing.length > 0) {
      messages.push(`Could you share the ${missing.join(', ')}?`);
    } else {
      messages.push('Do you know the animal’s approximate body weight and daily water intake so a nutritionist can balance quantities accurately?');
    }
    addRef(VERIFIED_REFS.nutrition);
    gaps.push('dry_region_indigenous_ongole_bull_ration_table');

    const cits = dedupeCitations(refs);
    return {
      handled: true,
      priority: 'EDUCATION',
      kind: 'grounded_answer',
      emergency: false,
      refusal: false,
      content: [...messages, formatSourcesBlock(cits), langNote(language, query)].filter(Boolean).join('\n\n'),
      citations: cits,
      knowledgeGaps: gaps,
    };
  }

  // ==========================================================
  // CASE 7: SUDDEN MILK DROP & CALF REJECTION (female cow branch)
  // ==========================================================
  if ((isMilkDrop || (c.sex === 'female' && isRejected)) && !isMale) {
    const dropInfo =
      c.milk_before_l !== null && c.milk_now_l !== null
        ? `a sudden drop from ${c.milk_before_l} L to ${c.milk_now_l} L`
        : 'a sudden drop in milk yield';
    messages.push(
      `Arrange a veterinary examination today for ${dropInfo}${isRejected ? ' together with refusing to let the calf near' : ''}${isNotDrinking ? ' and the calf not drinking' : ''}. Sudden refusal to allow nursing often reflects udder pain (such as mastitis), teat injury, fever, or systemic illness.`
    );
    messages.push(
      'Check from a safe position for a hot, swollen, or painful udder, clots/watery milk, or fever — do not force-milk a painful udder or force the calf near a distressed mother. Ensure the calf receives safe, timely nourishment separately if needed.'
    );
    messages.push(
      'Is the udder hot or swollen, or does the milk show clots or colour change? Is the cow eating and chewing the cud normally?'
    );
    addRef(VERIFIED_REFS.mastitisYield);
    gaps.push('cow_milk_drop_with_maternal_calf_rejection');

    const cits = dedupeCitations(refs);
    return {
      handled: true,
      priority: 'TODAY',
      kind: 'grounded_answer',
      emergency: false,
      refusal: false,
      content: [...messages, formatSourcesBlock(cits), langNote(language, query)].filter(Boolean).join('\n\n'),
      citations: cits,
      knowledgeGaps: gaps,
    };
  }

  // ==========================================================
  // CASE 8: OFF-FEED / NOT EATING (sex-neutral or confirmed bull/cow!)
  // ==========================================================
  if (isOffFeed || (memory.latestTurnIsNewAnimal && asksWhatToDo)) {
    const dur = c.symptom_duration ? ` (${c.symptom_duration})` : '';
    messages.push(
      `Arrange a same-day veterinary check for the ${label} not eating${dur}. Observe standing ability, breathing effort, left flank swelling, water intake, and dung. Rapid belly swelling, trouble breathing, or inability to stand requires immediate emergency help (1962).`
    );
    messages.push(
      'Do not force-feed liquids or medicines. Keep fresh clean water and shade available.'
    );
    const missingQs: string[] = [];
    if (!c.symptom_duration) missingQs.push('When did eating slow or stop?');
    missingQs.push(`Is the ${label} still chewing the cud and drinking water normally?`);
    messages.push(missingQs.slice(0, 2).join(' '));
    addRef(VERIFIED_REFS.appetite);

    const cits = dedupeCitations(refs);
    return {
      handled: true,
      priority: 'TODAY',
      kind: 'grounded_answer',
      emergency: false,
      refusal: false,
      content: [...messages, formatSourcesBlock(cits), langNote(language, query)].filter(Boolean).join('\n\n'),
      citations: cits,
      knowledgeGaps: [],
    };
  }

  // ==========================================================
  // CASE 9: STANDALONE CORRECTION (e.g. "i said bull not cow" with no symptom yet)
  // ==========================================================
  if (memory.latestTurnIsCorrection) {
    messages.push(
      'What are you seeing, and when did it begin? I do not have enough information to choose a relevant reference.'
    );
    return {
      handled: true,
      priority: 'CLARIFY',
      kind: 'follow_up_question',
      emergency: false,
      refusal: false,
      content: messages.join('\n\n'),
      citations: [],
      knowledgeGaps: [],
    };
  }

  return null;
}
