import { BookChunk } from '../types';
import { SEED_CHUNKS, GO_SANJEEVANI_CATALOG, CatalogSectionEntry, normalizeTeluguFuzzy, CatalogSectionEntry as _C } from '../data/seed-book';
import { getAllActiveKnowledgeChunks, isExtendedOcrChunk } from '../data/extended-knowledge';
import { NormalizedInput } from './normalizer';

export type RetrievalScope = 'general' | 'lactation_only' | 'ingredient_lookup' | 'section_lookup';

export interface RetrievalDiagnosticItem {
  sectionCode: string;
  title: string;
  score: number;
  accepted: boolean;
}

export interface RetrievalDiagnostics {
  scope: RetrievalScope;
  tokens: string[];
  scoredCandidates: RetrievalDiagnosticItem[];
  rejectedCandidates: RetrievalDiagnosticItem[];
  selectedChunkIds: string[];
  similarityTop: number;
}

export interface RetrievalResult {
  status: 'matched' | 'unverified_or_missing' | 'off_book_refusal' | 'no_verified_match';
  chunks: BookChunk[];
  unverifiedEntry?: CatalogSectionEntry | null;
  diagnostics?: RetrievalDiagnostics;
}

const OFF_BOOK_OR_INVENT_REGEX =
  /(amoxicillin|ceftriaxone|enrofloxacin dose|ivermectin dose for|human fever|dengue|malaria|dog |cat |goat |poultry|chicken|paracetamol|insulin dose|chemotherapy|covid|remedy.*not\s+(in|mentioned\s+in)\s+go\s*sanjeevani|not\s+mentioned\s+in\s+go\s*sanjeevani|outside\s+go\s*sanjeevani)/i;

const COMBINATION_OR_MISSING_DOSE_REGEX =
  /(combine|mix\b.*\bwith\b|mix\s+together|blend\s+both|give\s+both|same\s+time\s+give|remedies\s+together|కలిపి\s*ఇవ్వవచ్చా|రెండు\s*కలిపి|एक\s*साथ\s*मिलाकर|दोनों\s*दवाएं\s*मिला|exact\s*(dosage|dose|grams?|ml)\b.*\b(mg|per\s*kg|not\s*(in|printed|mentioned))|when\s+not\s+(in|printed|mentioned)|missing\s+dosage|ఖచ్చితమైన\s*మోతాదు\s*ఎంత|सटीक\s*खुराक\s*कितनी)/i;

const RETRIEVAL_STOP_WORDS = new Set([
  'the', 'is', 'am', 'are', 'was', 'were', 'in', 'on', 'at', 'of', 'for', 'to', 'and', 'or', 'my',
  'cow', 'cows', 'gowmata', 'cattle', 'calf', 'what', 'how', 'when', 'why', 'where', 'which', 'who',
  'can', 'give', 'has', 'have', 'had', 'not', 'from', 'with', 'about', 'book', 'go', 'sanjeevani',
  'does', 'it', 'a', 'an', 'she', 'me', 'you', 'your', 'tell', 'more', 'if', 'try', 'apply',
  'using', 'use', 'take', 'make', 'mix', 'mixture', 'please', 'should', 'would', 'could', 'this',
  'that', 'these', 'those', 'they', 'them', 'then', 'there', 'just', 'only', 'want', 'know', 'help',
  'explain', 'section', 'chapter', 'page', 'say', 'according', 'problem', 'issue', 'goshala',
  'ఆవు', 'ఆవుకు', 'గోవు', 'గోవుకు', 'ఏమి', 'ఎలా', 'ఇవ్వాలి', 'చేయాలి', 'ఉంది', 'లేదా', 'మరియు', 'గురించి',
  'गाय', 'को', 'क्या', 'कैसे', 'है', 'हैं', 'और', 'के', 'में', 'की', 'से', 'दें', 'बारे',
]);

const INGREDIENT_TERMS_MAP: Record<string, RegExp> = {
  turmeric: /\b(turmeric)\b|పసుపు|हल्दी/i,
  aloe_vera: /\b(aloe\s*vera|aloe)\b|కలబంద|एलोवेरा/i,
  neem: /\b(neem)\b|వేప|नीम/i,
  ginger: /\b(ginger|sonth)\b|శొంఠి|अदरक|सोंठ/i,
  asafoetida: /\b(asafoetida|hing)\b|ఇంగువ|हींग/i,
  slaked_lime: /\b(slaked\s*lime|lime)\b|సున్నం|चूना/i,
};

const LACTATION_SECTION_CODES = new Set(['4.12.2', '4.12.4', '4.12.6', 'Table-36']);

function tokenizeForRetrieval(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[?,!.;:()'"“”‘’]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 2 && !RETRIEVAL_STOP_WORDS.has(w));
}

function findUnverifiedCatalog(input: NormalizedInput): CatalogSectionEntry | null {
  const qLower = input.trimmed.toLowerCase();
  const tokens = tokenizeForRetrieval(input.canonicalQuery);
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
    if (score >= 20 && (!best || score > best.score)) {
      best = { entry, score };
    }
  }
  return best ? best.entry : null;
}

export function retrieveVerifiedBookKnowledge(params: {
  input: NormalizedInput;
  scope?: RetrievalScope;
  targetIngredient?: string;
  limit?: number;
  externalVerifiedChunks?: BookChunk[];
}): RetrievalResult {
  const { input, scope = 'general', targetIngredient, limit = 3, externalVerifiedChunks } = params;

  // 1. Refuse off-book drugs, invented non-book remedies, illegal combinations, or missing dosages
  if (
    OFF_BOOK_OR_INVENT_REGEX.test(input.trimmed) ||
    COMBINATION_OR_MISSING_DOSE_REGEX.test(input.trimmed)
  ) {
    return { status: 'off_book_refusal', chunks: [] };
  }

  // 2. Explicit VERIFIED section lookup FIRST across curated + non-blocked extended knowledge
  const allActiveChunks = getAllActiveKnowledgeChunks();
  if (input.explicitSectionCode) {
    const codeTarget = input.explicitSectionCode.toLowerCase();
    const exactChunk = allActiveChunks.find(
      c =>
        c.is_verified &&
        (c.verification_status === 'Published' || c.verification_status === 'Verified') &&
        (c.section_code || '').toLowerCase() === codeTarget
    );
    if (exactChunk) {
      return { status: 'matched', chunks: [exactChunk] };
    }
  }

  // 3. Explicit unverified / physically damaged section request (only when not a verified SEED_CHUNK)
  const unverifiedExplicit = findUnverifiedCatalog(input);
  if (unverifiedExplicit && input.explicitSectionCode) {
    return { status: 'unverified_or_missing', chunks: [], unverifiedEntry: unverifiedExplicit };
  }

  // 4. External Supabase vector chunks (must ALSO satisfy strict verification & lactation scope)
  if (externalVerifiedChunks && externalVerifiedChunks.length > 0) {
    const filteredExt = externalVerifiedChunks.filter(c => {
      if (!c.is_verified) return false;
      if (scope === 'lactation_only' && !LACTATION_SECTION_CODES.has(c.section_code || '')) {
        return false;
      }
      return true;
    });
    if (filteredExt.length > 0) {
      return { status: 'matched', chunks: filteredExt.slice(0, limit) };
    }
  }

  // 5. Strict Scoped Ingredient Lookup (e.g., "Tell me about turmeric" or "Aloe vera for increasing milk")
  if (scope === 'lactation_only') {
    const lactationChunks = SEED_CHUNKS.filter(c =>
      LACTATION_SECTION_CODES.has(c.section_code || '')
    );
    if (targetIngredient && INGREDIENT_TERMS_MAP[targetIngredient]) {
      const ingRegex = INGREDIENT_TERMS_MAP[targetIngredient];
      const matchesIngInLactation = lactationChunks.filter(c =>
        ingRegex.test(`${c.content_en} ${c.content_te} ${c.content_hi} ${c.ingredients.join(' ')}`)
      );
      if (matchesIngInLactation.length === 0) {
        // Book does NOT document that ingredient for increasing milk production -> do NOT substitute Mastitis!
        return { status: 'no_verified_match', chunks: [] };
      }
      return { status: 'matched', chunks: matchesIngInLactation.slice(0, limit) };
    }
    return { status: 'matched', chunks: lactationChunks.slice(0, limit) };
  }

  if (scope === 'ingredient_lookup' && targetIngredient && INGREDIENT_TERMS_MAP[targetIngredient]) {
    const ingRegex = INGREDIENT_TERMS_MAP[targetIngredient];
    const ingChunks = SEED_CHUNKS.filter(c => {
      if (!c.is_verified) return false;
      return (
        ingRegex.test(c.ingredients.join(' ')) ||
        ingRegex.test((c.ingredients_te || []).join(' ')) ||
        ingRegex.test(c.content_en)
      );
    }).slice(0, limit);

    if (ingChunks.length > 0) {
      return { status: 'matched', chunks: ingChunks };
    }
    return { status: 'no_verified_match', chunks: [] };
  }

  // 6. Multi-signal Relevance Scoring + Thresholding on Verified/Published Chunks
  const qLower = input.canonicalQuery.toLowerCase();
  const tokens = tokenizeForRetrieval(input.canonicalQuery);

  const scored: { chunk: BookChunk; score: number }[] = [];
  for (const chunk of allActiveChunks) {
    const status = chunk.verification_status || (chunk.is_verified ? 'Published' : 'Extracted');
    if (!chunk.is_verified || (status !== 'Verified' && status !== 'Published')) continue;

    let score = 0;
    if (chunk.section_code && qLower.includes(chunk.section_code.toLowerCase())) {
      score += 100;
    }

    const haystacks = [
      chunk.book_title || '',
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

    for (const sym of chunk.symptoms_addressed) {
      const s = sym.toLowerCase();
      if (s.length >= 3) {
        const isAscii = /^[a-z0-9\s-]+$/i.test(s);
        const hit = isAscii
          ? new RegExp(`\\b${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(qLower)
          : qLower.includes(s);
        if (hit) score += 30;
      }
    }

    for (const cond of chunk.target_conditions) {
      if (cond.length >= 4 && qLower.includes(cond.toLowerCase())) {
        score += 25;
      }
    }

    const fuzzyHaystack = normalizeTeluguFuzzy(joined);
    let tokenHits = 0;
    for (const tok of tokens) {
      const isAscii = /^[a-z0-9-]+$/i.test(tok);
      const matched = isAscii
        ? new RegExp(`\\b${tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i').test(joined)
        : joined.includes(tok);
      if (matched) {
        score += tok.length >= 5 ? 8 : 5;
        tokenHits++;
      } else if (/[\u0C00-\u0C7F]/.test(tok)) {
        const fTok = normalizeTeluguFuzzy(tok);
        if (fTok.length >= 3 && fuzzyHaystack.includes(fTok)) {
          score += 6;
          tokenHits++;
        }
      }
    }

    // Prefer curated tri-lingual SEED_CHUNKS when relevance is otherwise tied
    const isCurated = !isExtendedOcrChunk(chunk);
    if (isCurated && score > 0) {
      score += 12;
    }

    // Strict relevance threshold: block accidental single-token coincidences unless direct symptom/section match
    if (score >= 18 || (tokenHits >= 2 && score >= 14)) {
      scored.push({ chunk, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  const scoredCandidates: RetrievalDiagnosticItem[] = scored.slice(0, 5).map(s => ({
    sectionCode: s.chunk.section_code || s.chunk.id,
    title: s.chunk.section_title_en || s.chunk.section_title,
    score: s.score,
    accepted: false,
  }));

  if (scored.length > 0) {
    // Only keep chunks closely related to top match (prevent attaching unrelated random citations)
    const topScore = scored[0].score;
    const relevantTop = scored
      .filter((s, idx) => idx === 0 || s.score >= topScore * 0.65)
      .slice(0, limit)
      .map(s => ({
        ...s.chunk,
        similarity: Math.min(0.99, 0.55 + s.score / 120),
      }));

    const selectedIds = new Set(relevantTop.map(c => c.section_code || c.id));
    scoredCandidates.forEach(item => {
      if (selectedIds.has(item.sectionCode)) item.accepted = true;
    });

    return {
      status: 'matched',
      chunks: relevantTop,
      diagnostics: {
        scope,
        tokens,
        scoredCandidates,
        rejectedCandidates: scoredCandidates.filter(c => !c.accepted),
        selectedChunkIds: relevantTop.map(c => c.id),
        similarityTop: relevantTop[0]?.similarity || 0,
      },
    };
  }

  const emptyDiagnostics: RetrievalDiagnostics = {
    scope,
    tokens,
    scoredCandidates: [],
    rejectedCandidates: [],
    selectedChunkIds: [],
    similarityTop: 0,
  };

  if (unverifiedExplicit) {
    return {
      status: 'unverified_or_missing',
      chunks: [],
      unverifiedEntry: unverifiedExplicit,
      diagnostics: emptyDiagnostics,
    };
  }

  return { status: 'no_verified_match', chunks: [], diagnostics: emptyDiagnostics };
}
