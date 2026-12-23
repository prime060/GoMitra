import { BookChapter, BookChunk, SupportedLanguage } from '../types';
import { GO_SANJEEVANI_CHAPTERS } from './go-sanjeevani-chapters';
import { GO_SANJEEVANI_CH1_2_CHUNKS } from './go-sanjeevani-ch1-2';
import { GO_SANJEEVANI_CH3A_CHUNKS } from './go-sanjeevani-ch3a';
import { GO_SANJEEVANI_CH3B_CHUNKS } from './go-sanjeevani-ch3b';
import { GO_SANJEEVANI_CH4_5_CHUNKS } from './go-sanjeevani-ch4-5';
import catalogSummaryData from '../../../data/go_sanjeevani/catalog-summary.json';

export const SEED_CHAPTERS: BookChapter[] = GO_SANJEEVANI_CHAPTERS;

export const SEED_CHUNKS: BookChunk[] = [
  ...GO_SANJEEVANI_CH1_2_CHUNKS,
  ...GO_SANJEEVANI_CH3A_CHUNKS,
  ...GO_SANJEEVANI_CH3B_CHUNKS,
  ...GO_SANJEEVANI_CH4_5_CHUNKS,
];

export interface CatalogSectionEntry {
  knowledge_id: string;
  section_code: string;
  chapter_number: number;
  category: string;
  topic_te: string;
  book_page_start: number;
  book_page_end: number;
  pdf_pages: number[];
  source_filename: string;
  source_batches: string[];
  treatment_systems: string[];
  related_tables: string[];
  ocr_flags: string[];
  verification_status: 'Extracted' | 'Needs Review' | 'Reviewed' | 'Verified' | 'Published';
  preview_te: string;
}

const VERIFIED_IDS = new Set(
  SEED_CHUNKS.filter(
    c => c.is_verified && (c.verification_status === 'Published' || c.verification_status === 'Verified')
  ).map(c => c.knowledge_id || c.id)
);

export const GO_SANJEEVANI_CATALOG: CatalogSectionEntry[] = (
  catalogSummaryData as CatalogSectionEntry[]
).map(entry => ({
  ...entry,
  verification_status: VERIFIED_IDS.has(entry.knowledge_id)
    ? 'Published'
    : entry.verification_status,
}));

export function getLocalizedBookChapter(chapter: BookChapter, lang: SupportedLanguage) {
  return {
    title: lang === 'te' ? chapter.title_te : lang === 'hi' ? chapter.title_hi : chapter.title_en,
    description:
      lang === 'te'
        ? chapter.description_te || chapter.description || ''
        : lang === 'hi'
        ? chapter.description_hi || chapter.description || ''
        : chapter.description || '',
  };
}

export function getLocalizedBookChunk(chunk: BookChunk, lang: SupportedLanguage) {
  return {
    sectionTitle:
      lang === 'te'
        ? chunk.section_title_te || chunk.section_title
        : lang === 'hi'
        ? chunk.section_title_hi || chunk.section_title
        : chunk.section_title_en || chunk.section_title,
    content:
      lang === 'te'
        ? chunk.content_te
        : lang === 'hi'
        ? chunk.content_hi
        : chunk.content_en,
    ingredients:
      lang === 'te'
        ? chunk.ingredients_te || chunk.ingredients
        : lang === 'hi'
        ? chunk.ingredients_hi || chunk.ingredients
        : chunk.ingredients,
    preparationSteps:
      lang === 'te'
        ? chunk.preparation_steps_te || chunk.preparation_steps
        : lang === 'hi'
        ? chunk.preparation_steps_hi || chunk.preparation_steps
        : chunk.preparation_steps,
    dosage:
      lang === 'te'
        ? chunk.dosage_te || chunk.dosage_and_administration
        : lang === 'hi'
        ? chunk.dosage_hi || chunk.dosage_and_administration
        : chunk.dosage_and_administration,
    contraindications:
      lang === 'te'
        ? chunk.contraindications_te || chunk.contraindications || ''
        : lang === 'hi'
        ? chunk.contraindications_hi || chunk.contraindications || ''
        : chunk.contraindications || '',
  };
}

const STOP_WORDS = new Set([
  'the', 'is', 'am', 'are', 'was', 'were', 'in', 'on', 'at', 'of', 'for', 'to', 'and', 'or', 'my',
  'cow', 'cows', 'cattle', 'calf', 'what', 'how', 'when', 'can', 'give', 'has', 'have', 'had',
  'not', 'from', 'with', 'about', 'book', 'go', 'sanjeevani', 'does', 'it', 'a', 'an', 'she',
  'me', 'you', 'your', 'tell', 'more', 'if', 'try', 'apply', 'using', 'use', 'take', 'make',
  'mix', 'mixture', 'please', 'should', 'would', 'could', 'this', 'that', 'these', 'those',
  'they', 'them', 'then', 'there', 'just', 'only', 'want', 'know', 'help', 'yourself', 'myself',
  'ఆవు', 'ఆవుకు', 'గోవు', 'గోవుకు', 'ఏమి', 'ఎలా', 'ఇవ్వాలి', 'చేయాలి', 'ఉంది', 'లేదా', 'మరియు', 'నాకు', 'గురించి',
  'गाय', 'को', 'क्या', 'कैसे', 'है', 'हैं', 'और', 'के', 'में', 'की', 'से', 'दें', 'मुझे', 'अपने', 'बारे',
]);

// Strip common Telugu vowel signs / anusvara / doubled consonants to handle misspelled Telugu queries
export function normalizeTeluguFuzzy(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u0C3E-\u0C4D\u0C02\u0C03]/g, '')
    .replace(/(.)\1+/g, '$1')
    .trim();
}

function tokenizeQuery(query: string): string[] {
  return query
    .toLowerCase()
    .replace(/[?,!.;:()'"“”‘’]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 2 && !STOP_WORDS.has(w));
}

// Strict gate: reject modern clinical/off-book pharmacological queries that are outside verified excerpts
const OFF_BOOK_PHARMA_PATTERNS =
  /(amoxicillin|ceftriaxone|enrofloxacin dose|ivermectin dose for|human fever|dog |cat |goat |poultry|chicken|paracetamol dose|insulin dose|chemotherapy|antibiotic injection.*dose|millets.*milk.*ratio)/i;

// Expand informal Indian English, Hinglish, Telugu-English phonetic phrases, and common typos into canonical search terms
export function normalizeFarmerQuery(query: string): string {
  let q = query.toLowerCase().trim();
  const expansions: [RegExp, string][] = [
    [/(not\s+eating|no\s+appetite|off\s+feed|eating\s+less|eats\s+less|khana\s+nahi|chara\s+nahi|kam\s+kha|bhookh\s+nahi|meta\s+tin|meta\s+thin|tindi\s+tin|మేత\s+తిన|ఆకలి\s+లే)/i, 'eating less anorexia loss of appetite off feed మేత మేయకపోవడం ఆకలి లేకపోవడం'],
    [/(not\s+chewing\s+cud|stopped\s+ruminat|jugali\s+(nahi|band|kam)|nemaru\s+(vey|ledu|tagg)|నెమరు)/i, 'not chewing cud rumination అజీర్తి'],
    [/(stomach\s+bloat|belly\s+swell|bloated|gas\s+in\s+stomach|pet\s+(phool|ful|fools|gass)|afara|aaphara|kadupu\s+ubb|potta\s+ubb)/i, 'bloat tympany gas ఉబ్బరం కడుపు'],
    [/(milk\s+(is\s+)?(coming\s+)?less|low\s+milk|less\s+milk|milk\s+drop|doodh\s+kam|dudh\s+kam|paalu\s+tagg|paalu\s+ravat)/i, 'low milk yield lactation galactagogue పాల ఉత్పత్తి'],
    [/(blood\s+in\s+milk|swollen\s+udder|udder\s+swell|than\s+(me|mein)\s+suj|thanaila|podugu\s+vaap|paalalo\s+rakt)/i, 'mastitis udder swelling blood in milk పొదుగు వాపు'],
    [/(loose\s+motion|watery\s+dung|diarrhoea|diarrhea|dast|patle\s+dast|virechana|neeru\s+virech)/i, 'watery diarrhoea loose motion విరేచనాలు'],
    [/(blood\s+in\s+dung|bloody\s+stool|khoon.*gobar|rakta\s+virech|పేడలో\s+రక్తం)/i, 'dysentery blood in dung రక్త విరేచనాలు'],
    [/(tick|ticks|lice|mites|chichad|kilni|joo|gomarl|gomari|pelu)/i, 'ticks lice mites parasites గోమార్లు పేలు'],
    [/(jaundice|yellow\s+eye|peeliya|piliya|kamerlu)/i, 'jaundice hepatitis కామెర్లు'],
    [/(fever|high\s+temp|bukhar|jwaram|jwar)/i, 'fever pyrexia జ్వరం'],
    [/(mouth\s+blister|hoof\s+blister|foot\s+and\s+mouth|khurpaka|muhpaka|galikuntu|galikunt)/i, 'foot and mouth disease FMD గాలికుంటు'],
    [/(not\s+coming\s+to\s+heat|heat\s+signs|repeat\s+breed|eda\s+ravat|edaku\s+ra|వెద|ఎదకు)/i, 'anoestrum heat breeding ఎద'],
    [/(placenta\s+not|afterbirth|jer\s+nahi|maaya\s+pada|మాయ\s+పడ)/i, 'retention of placenta మాయ'],
    [/(attipatti|memosa|mimosa)/i, 'attipatti 4.10.5 అత్తిపత్తి'],
    [/(alovera|aloevera|aloe\s*vera)/i, 'aloe vera'],
    [/(lymph|node\s+swell|jaw\s+swell|శోషరస|గ్రంథుల)/i, 'lymphadenoma lymphangitis 3.9.03 శోషరస'],
    [/(anaemia|anemia|pale\s+gum|pandurog|rakta\s+heen)/i, 'anaemia pandurogam 3.9.02 పాండురోగం'],
  ];

  const added: string[] = [];
  for (const [pattern, boost] of expansions) {
    if (pattern.test(q)) {
      added.push(boost);
    }
  }
  return added.length > 0 ? `${query} ${added.join(' ')}` : query;
}

export function scoreBookChunk(chunk: BookChunk, query: string): number {
  const expandedQuery = normalizeFarmerQuery(query);
  const qLower = expandedQuery.toLowerCase().trim();
  if (!qLower || OFF_BOOK_PHARMA_PATTERNS.test(qLower)) return 0;

  // Enforce verification workflow: only Verified / Published entries may answer treatments
  const status = chunk.verification_status || (chunk.is_verified ? 'Published' : 'Extracted');
  if (!chunk.is_verified || (status !== 'Verified' && status !== 'Published')) {
    return 0;
  }

  let score = 0;

  // Exact section code match (e.g. "3.1.09", "4.13.6", "Table-1")
  if (chunk.section_code && qLower.includes(chunk.section_code.toLowerCase())) {
    score += 100;
  }

  const haystacks = [
    chunk.section_title,
    chunk.section_title_en || '',
    chunk.section_title_te || '',
    chunk.section_title_hi || '',
    chunk.content_en,
    chunk.content_te,
    chunk.content_hi,
    ...chunk.symptoms_addressed,
    ...chunk.target_conditions,
    ...chunk.ingredients,
    ...(chunk.ingredients_te || []),
    ...(chunk.ingredients_hi || []),
  ];
  const joined = haystacks.join(' ').toLowerCase();

  // Direct phrase matches in symptoms / target conditions get high priority
  for (const sym of chunk.symptoms_addressed) {
    const s = sym.toLowerCase();
    if (s.length >= 3 && qLower.includes(s)) {
      score += 30;
    } else if (qLower.length >= 4 && s.includes(qLower)) {
      score += 25;
    }
  }
  for (const cond of chunk.target_conditions) {
    if (qLower.includes(cond.toLowerCase())) score += 25;
  }

  // Token overlap + Telugu fuzzy consonant-stem matching (whole-word safe for Latin tokens)
  const tokens = tokenizeQuery(expandedQuery);
  const fuzzyHaystack = normalizeTeluguFuzzy(joined);
  for (const tok of tokens) {
    const isAscii = /^[a-z0-9-]+$/i.test(tok);
    const matchedAscii = isAscii
      ? new RegExp(`\\b${tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i').test(joined)
      : joined.includes(tok);
    if (matchedAscii) {
      score += tok.length >= 5 ? 8 : 5;
    } else if (/[\u0C00-\u0C7F]/.test(tok)) {
      const fTok = normalizeTeluguFuzzy(tok);
      if (fTok.length >= 3 && fuzzyHaystack.includes(fTok)) {
        score += 6;
      }
    }
  }

  return score;
}

export function findMatchingChunks(query: string, limit = 3): BookChunk[] {
  const scored = SEED_CHUNKS.map(chunk => ({
    chunk,
    score: scoreBookChunk(chunk, query),
  }))
    .filter(item => item.score >= 8)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map(s => ({
    ...s.chunk,
    similarity: Math.min(0.99, 0.55 + s.score / 120),
  }));
}

export function findUnverifiedOrMissingCatalogMatch(
  query: string
): (CatalogSectionEntry & { matchScore: number }) | null {
  const qLower = query.toLowerCase();
  if (!qLower || OFF_BOOK_PHARMA_PATTERNS.test(qLower)) return null;
  const tokens = tokenizeQuery(query);
  const fuzzyTokens = tokens.map(t => normalizeTeluguFuzzy(t)).filter(t => t.length >= 3);

  let best: { entry: CatalogSectionEntry; score: number } | null = null;
  for (const entry of GO_SANJEEVANI_CATALOG) {
    if (entry.verification_status === 'Published' || entry.verification_status === 'Verified') {
      continue;
    }
    const topicLower = entry.topic_te.toLowerCase();
    const fuzzyTopic = normalizeTeluguFuzzy(topicLower);
    let score = 0;

    if (entry.section_code && qLower.includes(entry.section_code.toLowerCase())) {
      score += 60;
    } else if (/^Tables\s+(\d+)[–-](\d+)$/i.test(entry.section_code || '')) {
      const rangeMatch = entry.section_code.match(/^Tables\s+(\d+)[–-](\d+)$/i);
      const queryTblMatches = Array.from(qLower.matchAll(/\btables?\s*[-#:]?\s*(\d+)/gi));
      if (rangeMatch && queryTblMatches.length > 0) {
        const minT = Number(rangeMatch[1]);
        const maxT = Number(rangeMatch[2]);
        if (queryTblMatches.some(m => Number(m[1]) >= minT && Number(m[1]) <= maxT)) {
          score += 60;
        }
      }
    }
    for (const tok of tokens) {
      if (topicLower.includes(tok)) score += 10;
    }
    for (const ft of fuzzyTokens) {
      if (fuzzyTopic.includes(ft)) score += 8;
    }
    if (score >= 16 && (!best || score > best.score)) {
      best = { entry, score };
    }
  }
  return best ? { ...best.entry, matchScore: best.score } : null;
}
