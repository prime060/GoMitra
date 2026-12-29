import { SupportedLanguage } from '../types';
import { evaluateTriage } from './triage-rules';

export interface NormalizedInput {
  original: string;
  trimmed: string;
  lowerCleaned: string;
  detectedInputLanguage: SupportedLanguage | 'mixed' | 'romanized';
  canonicalQuery: string;
  recognizedConcepts: string[];
  mentionedIngredients: string[];
  explicitSectionCode: string | null;
  asksAboutBook: boolean;
  isTopicSwitchCue: boolean;
  hasEmergencySignal: boolean;
}

const KNOWN_FARMER_VOCAB = [
  'mosquitoes',
  'mosquito',
  'turmeric',
  'aloe',
  'ticks',
  'mastitis',
  'bloat',
  'diarrhoea',
  'dysentery',
  'fever',
  'jaundice',
  'appetite',
  'rumination',
  'lactation',
  'prolapse',
  'placenta',
  'anaemia',
  'calcium',
  'vaccine',
];

function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0)
  );
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

export function detectInputLanguage(text: string): SupportedLanguage | 'mixed' | 'romanized' {
  const hasTe = /[\u0C00-\u0C7F]/.test(text);
  const hasHi = /[\u0900-\u0963\u0966-\u097F]/.test(text);
  const hasLatin = /[a-z]/i.test(text);

  if (hasTe && (hasHi || hasLatin)) return 'mixed';
  if (hasHi && hasLatin) return 'mixed';
  if (hasTe) return 'te';
  if (hasHi) return 'hi';

  if (
    /\b(gaay|khana|nahi|doodh|dudh|bukhar|dast|macchar|machar|chichad|than|sujan|pet|phool|batao|cheppu|aavu|govu|podugu|vaapu|paalu|kadupu|ubbaram|meta|tinadam|ledu|gomarlu|bagunnava)\b/i.test(
      text
    )
  ) {
    return 'romanized';
  }
  return 'en';
}

const INGREDIENT_PATTERNS: [string, RegExp][] = [
  ['turmeric', /\b(turmeric|turmaric|termeric|haldi|haldhi|pasupu)\b|పసుపు|हल्दी/i],
  ['aloe_vera', /\b(alovera|aloevera|aloveara|aloe\s*vera|aloe|kalabanda|gwarpatha|korphad|musambaram)\b|కలబంద|एलोवेरा|घृतकुमारी/i],
  ['slaked_lime', /\b(slaked\s*lime|lime|sunnam|chuna|choona)\b|సున్నం|चूना/i],
  ['neem', /\b(neem|nimba|vepa|vepaku)\b|వేప|నీమ్|नीम/i],
  ['ginger', /\b(ginger|dry\s*ginger|sonth|adrak|sonti|allam)\b|శొంఠి|అల్లం|सोंठ|अदरक/i],
  ['asafoetida', /\b(asafoetida|hing|heeng|inguva)\b|ఇంగువ|हींग/i],
  ['ajwain', /\b(ajwain|carom|vaamu|vamu)\b|వాము|अजवाइन/i],
  ['garlic', /\b(garlic|lahsun|vellulli)\b|వెల్లుల్లి|लहसुन/i],
  ['jaggery', /\b(jaggery|bellam|gud|gur)\b|బెల్లం|गुड़/i],
  ['salt', /\b(salt|uppu|namak|sandha\s*lavanam)\b|ఉప్పు|నల్ల ఉప్పు|नमक/i],
  ['butter', /\b(butter|venna|makkhan|makhan)\b|వెన్న|मक्खन/i],
  ['guava', /\b(guava|jama|jamakaya|amrood)\b|జామ|अमरूद/i],
  ['shatavari', /\b(shatavari|satavari|satawari)\b|శతావరి|शतावरी/i],
  ['amla', /\b(amla|usiri|gooseberry)\b|ఉసిరి|आंवला/i],
  ['sesame', /\b(sesame|nuvvulu|til)\b|నువ్వులు|तिल/i],
];

const CONCEPT_RULES: [string, RegExp, string][] = [
  [
    'mosquitoes',
    /\b(mousquitos?|mosquitos?|mosquitoes|mosquito|mosqito|maccharon|macchar|machar|machhar|macchr)\b|దోమలు|దోమ|మచ్ఛర్|मच्छर/i,
    'mosquitoes ectoparasites దోమలు మచ్ఛర్ మच्छर shed smoke neem',
  ],
  [
    'reduced_appetite',
    /(not\s+eating|doesn.?t\s+eat|stopped\s+eating|eating\s+less|off\s+feed|loss\s+of\s+appetite|no\s+appetite|khana\s+nahi|khana\s+kam|chara\s+nahi|chara\s+kam|kam\s+kha|bhookh\s+nahi|meta\s+tina|meta\s+thin|tindi\s+tin|మేత\s*(తినడం\s*లేదు|తక్కువ|తగ్గింది|తినట్లేదు)|తక్కువగా\s*తిం|ఆకలి\s*లే|खाना\s*(नहीं|कम)\s*खा|चारा\s*(नहीं|कम)|कम\s*खा\s*रही|भूख\s*नहीं)/i,
    'anorexia eating less not eating fodder reduced appetite 3.1.04 మేత మేయకపోవడం',
  ],
  [
    'indigestion',
    /\b(indigestion|ajirnam|ajeernam|ajirna)\b|అజీర్తి|अपच/i,
    'simple indigestion 3.1.05 అజీర్తి',
  ],
  [
    'rumination_loss',
    /(not\s+chewing\s+cud|no\s+cud|stopped\s+ruminat|jugali\s+(nahi|band|kam)|nemaru\s+(vey|ledu|tagg)|నెమరు|जुगाली)/i,
    'loss of rumination anorexia 3.1.04 నెమరు',
  ],
  [
    'bloat',
    /\b(bloat|bloated|bloating|tympany|afara|aaphara|aphara|kadupu\s*ubbaram|kadupu\s*ubbindi|potta\s*ubbindi|pet\s*(phool|ful|fools|phula))\b|కడుపు\s*ఉబ్బ|ఆఫరా|पेट\s*फूल/i,
    'bloat tympany gas 3.1.09 ఉబ్బరం',
  ],
  [
    'udder_swelling',
    /(swelling\s+in\s+(its\s+)?udder|swollen\s+udder|udder\s+swell|mastitis|blood\s+in\s+milk|clots\s+in\s+milk|pus\s+in\s+milk|podugu\s+vaapu|podugu\s+vapu|than\s*(me|mein)\s*sujan|thanaila|paalalo\s+raktam|doodh\s*me\s*khoon|పొదుగు\s*వాపు|పాలలో\s*రక్తం|थन\s*(में|मे)\s*सूजन|थनैला|दूध\s*में\s*खून)/i,
    'acute mastitis udder swelling blood clots in milk 4.13.6 పొదుగు వాపు',
  ],
  [
    'milk_yield_increase',
    /(increase\s+milk|more\s+milk|boost\s+milk|milk\s+production|milk\s+yield|paalu\s+pench|paalu\s+ekkuva|doodh\s+badh|dudh\s+badh|పాలు\s*పెరగ|పాల\s*ఉత్పత్తి|दूध\s*बढ़ा)/i,
    'improve milk production galactagogues 4.12.6 Table-36 పాల ఉత్పత్తి',
  ],
  [
    'milk_low',
    /(milk\s+(is\s+)?(coming\s+)?less|less\s+milk|low\s+milk|milk\s+drop|doodh\s+kam|dudh\s+kam|paalu\s+tagg|paalu\s+ravat|పాలు\s*(తగ్గాయి|తక్కువ)|दूध\s*कम)/i,
    'milk yield drop absence of letting down 4.12.2 4.12.6',
  ],
  [
    'milk_general',
    /\b(milk|doodh|dudh|paalu|palu)\b|పాలు|పాల|दूध/i,
    'milk',
  ],
  [
    'ticks_lice',
    /\b(ticks?|lice|mites|fleas?|flies|ectoparasites?|chichad|kilni|joo|gomarlu|gomari|pelu)\b|గోమార్లు|పేలు|ఈగలు|జీవాల|चीचड़|जूं|मक्खियां/i,
    'external parasites ticks lice flies 3.8.11 గోమార్లు',
  ],
  [
    'diarrhoea',
    /(diarrhoea|diarrhea|loose\s*motion|watery\s+dung|patle\s+dast|dast|virechana|నీళ్ళ\s*విరేచనాలు|విరేచనాలు|दस्त)/i,
    'diarrhoea watery dung 3.1.10 విరేచనాలు',
  ],
  [
    'dysentery',
    /(dysentery|blood\s+in\s+dung|bloody\s+dung|khoon.*gobar|rakta\s+virech|పేడలో\s*రక్తం|రక్త\s*విరేచనాలు)/i,
    'dysentery blood in dung 3.1.11 రక్త విరేచనాలు',
  ],
  [
    'fever',
    /\b(fever|pyrexia|high\s+temp|bukhar|bukhaar|jwaram|jwar)\b|జ్వరం|बुखार/i,
    'pyrexia fever 3.10.1 జ్వరం',
  ],
  [
    'jaundice',
    /\b(jaundice|hepatitis|peeliya|piliya|kamerlu)\b|కామెర్లు|పీలియా|पीलिया/i,
    'jaundice hepatitis 3.9.01 కామెర్లు',
  ],
  [
    'skin_itching',
    /\b(itching|skin\s+rash|mange|eczema|khujli|durada|gajji)\b|దురద|గజ్జి|చర్మ|खुजली/i,
    'allergic skin itching dermatitis 3.5.1',
  ],
  [
    'wound',
    /\b(wound|wounds|bleeding\s+cut|sore|ulcer|gaayam|pundu|ghav|zakhm)\b|గాయం|పుండు|घाव/i,
    'wounds bleeding external 3.6.1 3.8.08 3.8.09',
  ],
  [
    'pregnancy_diagnosis',
    /(how\s+to\s+check\s+(?:if|whether)\s+(?:a\s+|my\s+)?(?:\w+\s+){0,3}(?:cow|heifer)\s+is\s+pregnant|is\s+(?:my|the)\s+(?:\w+\s+){0,3}(?:cow|heifer)\s+pregnant|pregnancy\s+(?:check|test|diagnosis)|confirm\s+pregnancy|check\s+pregnancy|punyakoti|choodi\s+pariksha|gaay\s+gabhin\s+hai|aavu\s+choodi)/i,
    'pregnancy diagnosis punyakoti 4.6.1 చూడి నిర్ధారణ गर्भ जांच',
  ],
  [
    'post_calving_care',
    /(after\s+(?:a\s+|my\s+|the\s+)?(?:\w+\s+){0,3}(?:cow|she|heifer)\s+(?:gives|gave)\s+birth|after\s+calving|just\s+calved|gave\s+birth\s+(?:today|yesterday|just\s+now)|post[- ]calving\s+care|care\s+after\s+(?:delivery|calving)|first\s+24\s+hours\s+after\s+(?:normal\s+)?(?:cow\s+)?delivery|eenina\s+tarvata|byane\s+ke\s+baad\s+kya)/i,
    'post calving care after birth newborn colostrum placenta',
  ],
  [
    'lameness',
    /\b(limping|limp|lame|lameness|sore\s+hoof|foot\s*rot|hoof\s+pain|swollen\s+hoof)\b|కుంటు|लंगड़ा/i,
    'lameness limping foot rot sore hoof',
  ],
  [
    'weaning',
    /\b(wean|weaning|calf\s+weaning|stop\s+milk.*calf)\b/i,
    'calf weaning age starter feed',
  ],
  [
    'constipation',
    /(constipat|hard\s+(?:and\s+dry\s+)?dung|dry\s+(?:and\s+hard\s+)?dung|dung\s+(?:is\s+)?(?:very\s+|too\s+)?(?:hard|dry|pellet)|pellet\s*dung|not\s+passing\s+dung|no\s+dung|straining\s+to\s+(?:pass|defecate)|sakht\s+gobar|kabz|malabaddhakam|మలబద్ధకం|పేడ\s*గట్టిగా|कब्ज|सख्त\s*गोबर)/i,
    'constipation hard dung 3.1.06 మలబద్ధకం कब्ज',
  ],
  [
    'maggotted_wound',
    /(maggots?|worms?\s+in\s+(?:a\s+)?wound|wound.*worms?|fly\s*strike|myiasis|పురుగులు.*గాయ|గాయ.*పురుగు|घाव.*कीड़े|कीड़े.*घाव)/i,
    'maggots wound 3.4.11 maggot-infested wounds',
  ],
  [
    'estrus_heat',
    /(come\s+into\s+heat|comes\s+into\s+heat|coming\s+(?:in|into)\s+heat|how\s+to\s+know.*heat|signs?\s+of\s+heat|heat\s+cycle|when.*in\s+heat|standing\s+heat|estrus|oestrus)/i,
    'estrus heat signs breeding window 4.3.3',
  ],
  [
    'repeat_breeding',
    /(failing\s+to\s+get\s+pregnant|not\s+getting\s+pregnant|keeps\s+failing.*pregnant|not\s+conceiv|repeat\s+breed|failed\s+(?:ai|insemination|mating)|not\s+settling|missed\s+conception|repeatedly\s+heat)/i,
    'repeat breeding infertility not conceiving AI',
  ],
  [
    'dry_off',
    /(stop\s+milking|dry\s+off|drying\s+off|dry\s+period|when.*stop\s+milking|pause\s+milking)/i,
    'dry period dry off stop milking before calving',
  ],
  [
    'retained_placenta',
    /(afterbirth|retained\s+placenta|placenta.*(?:not\s+come|not\s+fallen|hanging|stuck|retained)|jer\s+nahi|maaya\s+raledu|మాయ\s*రాలేదు|जेर\s*नहीं)/i,
    'retained placenta afterbirth hanging',
  ],
  [
    'calf_scours',
    /(calf.*(?:loose\s*motion|diarrh|watery\s+dung|white\s+dung|white\s+loose|scours)|scours\b|white\s+loose\s*motion)/i,
    'calf scours neonatal diarrhoea white loose motion',
  ],
  [
    'vaccination',
    /(vaccin(?:e|es|ated|ation|ating)|how\s+often.*vaccin|immuniz|teeka|टीका|టీకా)/i,
    'vaccination schedule vaccines India 3.20.2',
  ],
  [
    'water_intake',
    /(how\s+much\s+water|daily\s+water|water\s+(?:requirement|intake)|water\s+drink\s+daily|drinking\s+water\s+daily|how\s+many\s+litres?\s+of\s+water)/i,
    'water availability trough intake drinking water',
  ],
  [
    'fodder_storage',
    /(store\s+(?:dry\s+)?fodder|storing\s+(?:dry\s+fodder|hay|straw|fodder)|fodder\s+storage|hay\s+store|save\s+fodder|dry\s+fodder\s+for\s+summer)/i,
    'fodder storage hay store dry months',
  ],
  [
    'horn_injury',
    /(broken\s+horn|horn\s+(?:injury|bleeding|cracked|fracture)|injured\s+horn)/i,
    'wound broken horn bleeding',
  ],
  [
    'heat_breeding',
    /\b(anoestrum|heat\s+signs|repeat\s+breeding|not\s+coming\s+to\s+heat|eda|edaku)\b|ఎద|గర్భధారణ|हीट|मद/i,
    'anoestrum heat breeding 4.3.1 4.3.3 Table-31',
  ],
  [
    'prolapse',
    /\b(prolapse|attipatti|kadimi|meyya)\b|మెయ్య|అత్తిపత్తి|प्रोलैप्स/i,
    'prolapse of vagina uterus 4.10.4 4.10.5 అత్తిపత్తి',
  ],
  [
    'placenta',
    /\b(placenta|afterbirth|jer|maaya)\b|మాయ|జేర్|जेर/i,
    'retention of placenta 4.10.7 Table-32',
  ],
  [
    'fmd',
    /\b(fmd|foot\s+and\s+mouth|khurpaka|muhpaka|galikuntu|galikunt)\b|గాలికుంటు|खुरपका|मुंहपका/i,
    'foot and mouth disease FMD 3.11.2 గాలికుంటు',
  ],
  [
    'anaemia',
    /\b(anaemia|anemia|pandurog|pandurogam|pale\s+gums)\b|పాండురోగం|రక్త\s*హీనత|अनीमिया|पांडुरोग/i,
    'anaemia 3.9.02 పాండురోగం',
  ],
  [
    'lymphadenoma',
    /\b(lymphadenoma|lymphangitis|lymph\s*node|jaw\s*swell)\b|శోషరస|लसीका/i,
    'lymphadenoma lymphangitis 3.9.03 శోషరస',
  ],
];

export function normalizeInput(rawQuery: string): NormalizedInput {
  const trimmed = (rawQuery || '').replace(/\s+/g, ' ').trim();
  const lowerCleaned = trimmed.toLowerCase().replace(/[?!.।,]+$/g, '').trim();

  // Fuzzy single-token typo rescue against farmer vocabulary (e.g. "mousquitos" -> "mosquitoes")
  const words = lowerCleaned.split(/\s+/).filter(Boolean);
  const repairedWords = words.map(w => {
    const cleanW = w.replace(/[^a-z]/g, '');
    if (cleanW.length < 6) return w;
    if (KNOWN_FARMER_VOCAB.includes(cleanW)) return w;
    for (const target of KNOWN_FARMER_VOCAB) {
      if (editDistance(cleanW, target) <= 2) {
        return target;
      }
    }
    return w;
  });
  const fuzzyRepaired = repairedWords.join(' ');
  const combinedForMatch = `${trimmed} ${fuzzyRepaired}`;

  const recognizedConcepts: string[] = [];
  const conceptExpansions: string[] = [];
  for (const [concept, pattern, expansion] of CONCEPT_RULES) {
    if (pattern.test(combinedForMatch)) {
      recognizedConcepts.push(concept);
      conceptExpansions.push(expansion);
    }
  }

  const mentionedIngredients: string[] = [];
  for (const [ing, pattern] of INGREDIENT_PATTERNS) {
    if (pattern.test(combinedForMatch)) {
      mentionedIngredients.push(ing);
    }
  }

  const secMatch = trimmed.match(/\b(Table\s*[-]?\s*\d+|[1-4]\.\d{1,2}(?:\.\d{1,2})?)\b/i);
  const explicitSectionCode = secMatch
    ? secMatch[1].replace(/\s+/g, '-').replace(/^table(\d)/i, 'Table-$1')
    : null;

  const asksAboutBook = /\b(go\s*sanjeevani|gosanjeevani|book|section|chapter|page)\b|గో\s*సంజీవని|పుస్తకం|విభాగం|गो\s*संजीवनी|पुस्तक|अध्याय/i.test(
    trimmed
  );

  const isTopicSwitchCue = /^\s*(by\s+the\s+way|btw|actually|wait|forget\s+that|another\s+question|new\s+topic|never\s+mind|change\s+subject|వేరే\s*విషయం|సరే\s*కానీ|वैसे|अच्छा\s*एक\s*और\s*बात)/i.test(
    trimmed
  );

  const triage = evaluateTriage(trimmed);

  return {
    original: rawQuery,
    trimmed,
    lowerCleaned,
    detectedInputLanguage: detectInputLanguage(trimmed),
    canonicalQuery:
      conceptExpansions.length > 0 ? `${fuzzyRepaired} ${conceptExpansions.join(' ')}` : fuzzyRepaired,
    recognizedConcepts,
    mentionedIngredients,
    explicitSectionCode,
    asksAboutBook,
    isTopicSwitchCue,
    hasEmergencySignal: triage.isEmergency,
  };
}
