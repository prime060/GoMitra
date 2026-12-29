import fs from 'fs';
import path from 'path';
import type { BookChunk, SupportedLanguage } from '../types';
import type { CitationItem } from './context';

export type SurabhiV03Route =
  | 'HUMAN'
  | 'ALERT'
  | 'NOW'
  | 'TODAY'
  | 'HOLD'
  | 'PLAN'
  | 'INFO'
  | 'FARM'
  | 'TEXT'
  | 'EVIDENCE'
  | 'CAT';

export type SurabhiV03Collection =
  | 'safety'
  | 'husbandry'
  | 'evidence'
  | 'heritage'
  | 'bibliography'
  | 'agriculture'
  | 'breed_index'
  | 'plant_index';

export interface SurabhiV03Ref {
  source: string;
  locator: string;
  publisher?: string;
  title?: string;
  url?: string;
}

export interface SurabhiV03Card {
  id: string;
  topic: string;
  title: string;
  route: SurabhiV03Route;
  label: string;
  collection: SurabhiV03Collection;
  aliases: string[];
  summary: string;
  action: string;
  caution: string;
  ask: string;
  references: SurabhiV03Ref[];
  review_status: string;
  approved_for_live_use?: boolean;
  version?: string;
  checked_on?: string;
  search_text?: string;
  revision?: string;
}

interface SourceRecord {
  publisher: string;
  title: string;
  url?: string;
  checked?: string;
  access?: string;
  scope?: string;
}

export interface SurabhiV03Match {
  card: SurabhiV03Card;
  score: number;
  matchedTerms: string[];
  isUrgentFlag: boolean;
}

export interface SurabhiV03SearchResult {
  alerts: SurabhiV03Match[];
  matches: SurabhiV03Match[];
}

const URGENT_ROUTES = new Set<SurabhiV03Route>(['HUMAN', 'ALERT', 'NOW']);
const URGENT_RANK: Record<string, number> = { HUMAN: 4, ALERT: 3, NOW: 2 };
const REFERENCE_ONLY_COLLECTIONS = new Set<SurabhiV03Collection>([
  'plant_index',
  'breed_index',
  'heritage',
  'bibliography',
]);

const STOP_WORDS = new Set([
  'that', 'cow', 'cows', 'calf', 'animal', 'what', 'help', 'please', 'about', 'give',
  'after', 'there', 'today', 'from', 'very', 'with', 'have', 'this', 'milk', 'when',
  'does', 'should', 'which', 'need', 'want', 'days', 'question', 'morning', 'since',
  'your', 'first', 'little', 'only', 'just', 'much', 'will', 'hours', 'food', 'could',
]);

let cachedCards: SurabhiV03Card[] | null = null;
let cachedSources: Record<string, SourceRecord> | null = null;
let cachedCardsMtime = 0;

const NON_WORD_UNICODE_RE = new RegExp('[^\\p{L}\\p{N}\\p{M}]+', 'gu');
const FMD_VACCINE_RE = new RegExp('\\bfmd (vaccine|vaccination|vaccines|schedule|shot|टीका)', 'u');

function norm(s: string): string {
  return s
    .normalize('NFC')
    .toLowerCase()
    .normalize('NFD')
    .replace(/([a-z])[\u0300-\u036f]+/g, '$1')
    .normalize('NFC')
    .replace(NON_WORD_UNICODE_RE, ' ')
    .replace(/\bj(?:ee|i)vamr[iu]?t(?:ha|ham|hu|am|a)?\b/g, 'jivamrtam')
    .trim();
}

function loadStore(): { cards: SurabhiV03Card[]; sources: Record<string, SourceRecord> } {
  const base = path.join(process.cwd(), 'data', 'surabhi_v03');
  const cardsPath = path.join(base, 'cards.jsonl');
  try {
    const mtime = fs.statSync(cardsPath).mtimeMs;
    if (cachedCards && cachedSources && mtime === cachedCardsMtime) {
      return { cards: cachedCards, sources: cachedSources };
    }
    cachedCardsMtime = mtime;
  } catch {
    if (cachedCards && cachedSources) return { cards: cachedCards, sources: cachedSources };
  }
  try {
    const rawCards = fs.readFileSync(cardsPath, 'utf8');
    cachedCards = rawCards
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean)
      .map(l => JSON.parse(l) as SurabhiV03Card);
  } catch (err) {
    console.warn('[surabhi-v03] Failed to load cards.jsonl:', err);
    cachedCards = [];
  }
  try {
    cachedSources = JSON.parse(
      fs.readFileSync(path.join(base, 'sources.json'), 'utf8')
    ) as Record<string, SourceRecord>;
  } catch (err) {
    console.warn('[surabhi-v03] Failed to load sources.json:', err);
    cachedSources = {};
  }
  return { cards: cachedCards, sources: cachedSources };
}

export function getSurabhiV03Stats(): { cardCount: number; sourceCount: number } {
  const { cards, sources } = loadStore();
  return { cardCount: cards.length, sourceCount: Object.keys(sources).length };
}

export function resetSurabhiV03Cache(): void {
  cachedCards = null;
  cachedSources = null;
}

const TYPO_FOLD_RE = /\b(countinuosly|continously|continuosly|contineously|continusly)\b/g;

function foldTypos(s: string): string {
  return s.replace(TYPO_FOLD_RE, 'continuously');
}

/**
 * Multilingual phrase + lexical retrieval across all 325 Surabhi India v0.3 cards
 * (English, Hindi, Telugu, Tamil, Kannada & transliterations).
 * Urgent HUMAN / ALERT / NOW matches always interrupt every other topic.
 */
export function searchSurabhiV03(query: string): SurabhiV03SearchResult {
  const { cards } = loadStore();
  const q = foldTypos(norm(query || ''));
  if (!q) return { alerts: [], matches: [] };
  const full = ` ${q} `;

  const tokens = new Set(q.split(' ').filter(w => w.length > 3 && !STOP_WORDS.has(w)));
  const list: SurabhiV03Match[] = [];

  for (const c of cards) {
    let score = 0;
    const matchedTerms: string[] = [];
    const title = norm(c.title);

    if (q === norm(c.id) || q === title) {
      score = 140;
      matchedTerms.push(c.title);
    }

    for (const raw of c.aliases || []) {
      const a = norm(raw);
      if (!a) continue;
      const isNonAscii = /[^\x00-\x7f]/.test(a);
      const hit = full.includes(` ${a} `) || (isNonAscii && a.length >= 5 && q.includes(a));
      if (!hit) continue;
      if (c.id === 'FMD' && a === 'fmd' && FMD_VACCINE_RE.test(q)) {
        continue;
      }
      matchedTerms.push(raw);
      score = Math.max(score, (q === a ? 100 : 42) + Math.min(23, a.length));
    }

    if (matchedTerms.length && c.route === 'TODAY') score += 30;
    if (matchedTerms.length && c.route === 'HOLD' && c.id !== 'DRUG') score += 18;
    if (matchedTerms.length > 1) score += Math.min(12, matchedTerms.length * 2);

    const bag = new Set(`${title} ${norm((c.aliases || []).join(' '))}`.split(' '));
    const hits = Array.from(tokens).filter(w => bag.has(w));
    if (!score && (hits.length >= 2 || (hits.length === 1 && q === hits[0]))) {
      score = hits.length * 5;
    }

    if (score && (c.collection === 'plant_index' || c.collection === 'breed_index')) {
      score = Math.max(1, score - 4);
    }

    if (score > 0) {
      list.push({
        card: c,
        score,
        matchedTerms,
        isUrgentFlag: URGENT_ROUTES.has(c.route) && matchedTerms.length > 0,
      });
    }
  }

  list.sort(
    (a, b) =>
      (b.isUrgentFlag ? URGENT_RANK[b.card.route] || 0 : 0) -
        (a.isUrgentFlag ? URGENT_RANK[a.card.route] || 0 : 0) || b.score - a.score
  );

  return {
    alerts: list.filter(m => m.isUrgentFlag),
    matches: list,
  };
}

export function isReferenceOnlyCollection(c: SurabhiV03Card): boolean {
  return REFERENCE_ONLY_COLLECTIONS.has(c.collection);
}

/**
 * Resolve trusted, deduplicated citations directly from `sources.json` by source ID and locator.
 * NEVER fabricates page numbers (e.g. `page: 1`) for web URLs without verified printed edition metadata.
 */
export function resolveV03Citations(card: SurabhiV03Card): CitationItem[] {
  const { sources } = loadStore();
  const seen = new Set<string>();
  const out: CitationItem[] = [];
  for (const ref of card.references || []) {
    const src = sources[ref.source];
    const url = ref.url || src?.url || undefined;
    const publisher = ref.publisher || src?.publisher || ref.title || src?.title || ref.source;
    const key = `${ref.source}|${ref.locator}|${url || ''}`;
    if (seen.has(key)) continue;
    seen.add(key);

    // Extract page number ONLY when explicitly verified in URL fragment `#page=N`
    let verifiedPage: number | undefined;
    if (url) {
      const pMatch = url.match(/#page=(\d+)/i);
      if (pMatch) verifiedPage = Number(pMatch[1]);
    }

    out.push({
      bookId: `v03-${ref.source}`,
      bookName: publisher,
      publisher,
      chapter: ref.title || src?.title || card.topic,
      page: verifiedPage,
      locator: ref.locator,
      url,
      sectionTitle: `${card.title} (${ref.locator})`,
      sectionCode: `${card.id} • ${ref.locator}`,
      knowledgeId: card.id,
      reviewOnly: card.approved_for_live_use !== true,
    });
  }
  return out;
}

/** Convert a v0.3 card into a BookChunk-compatible record for consistent diagnostics/memory. */
export function v03CardToBookChunk(card: SurabhiV03Card): BookChunk {
  const refLine = (card.references || [])
    .map(r => `${r.publisher || r.source} — ${r.title || ''} (${r.locator})${r.url ? ` ${r.url}` : ''}`)
    .join('\n');
  return {
    id: `v03-${card.id}`,
    knowledge_id: card.id,
    section_code: card.id,
    chapter_id: card.collection,
    category: card.topic,
    section_title: card.title,
    section_title_en: card.title,
    section_title_te: card.title,
    section_title_hi: card.title,
    page_number: 0,
    content_en: `${card.summary}\n${card.action}\nCaution: ${card.caution}\n${refLine}`.trim(),
    content_te: `${card.summary}\n${card.action}\nCaution: ${card.caution}`.trim(),
    content_hi: `${card.summary}\n${card.action}\nCaution: ${card.caution}`.trim(),
    treatment_systems: [card.collection],
    symptoms_addressed: card.aliases || [],
    target_conditions: [card.topic],
    ingredients: [],
    preparation_steps: [],
    dosage_and_administration: '',
    contraindications: card.caution,
    verification_status: 'Verified',
    is_verified: true,
    book_id: `surabhi-v03-${card.collection}`,
    book_title: `${card.topic} (Surabhi India v0.3)`,
    source_collection: 'approved_book',
    original_language: 'en',
  };
}

/**
 * Format a v0.3 card strictly following SYSTEM_PROMPT.md Output Contract:
 * - Urgent (HUMAN / ALERT / NOW): Immediate action FIRST -> caution -> question -> sources
 * - Normal: Recognition -> practical next step -> caution -> 1–2 questions -> sources
 * - Includes explicit provenance reminder for Telugu secondary citations & 1954 Tamil edition.
 */
export function formatV03CardResponse(
  card: SurabhiV03Card,
  lang: SupportedLanguage
): string {
  const { sources } = loadStore();
  const isUrgent = URGENT_ROUTES.has(card.route);
  const refs = (card.references || [])
    .slice(0, 3)
    .map(r => {
      const s = sources[r.source];
      const pub = r.publisher || s?.publisher || r.source;
      const ttl = r.title || s?.title || '';
      const urlPart = r.url || s?.url ? ` (${r.url || s?.url})` : '';
      return `• ${pub}${ttl ? ` — *${ttl}*` : ''} [${r.locator}]${urlPart}`;
    })
    .join('\n');

  const isSecondaryTelugu = card.id.startsWith('TE') || card.topic.includes('Sahadeva');
  const isTamil1954 = card.id.startsWith('TA') || card.topic.includes('Māṭṭu Vākaṭam');

  const provenanceNote = isSecondaryTelugu
    ? '\n\n*Provenance note: Prasad and Narayana report these Telugu readings (2011 article citing the 1947 print); the original print has not been directly verified here.*'
    : isTamil1954
      ? '\n\n*Provenance note: Cites the 1954 Tamil edition (verify printed vs. viewer page numbering). Historical text only — never used as clinical dosing advice.*'
      : card.collection === 'heritage' || card.collection === 'plant_index' || card.collection === 'bibliography'
        ? '\n\n*Scope note: Reference/historical study record only — do not use to treat a currently sick animal.*'
        : '';

  const langHint =
    lang === 'te'
      ? '\n\n*గమనిక: ఈ సూచన సమాచారం (Surabhi India v0.3) ఆంగ్ల మూల సారాంశంలో ఉంది — త్వరలో పూర్తి తెలుగు అనువాదం చేర్చబడుతుంది.*'
      : lang === 'hi'
        ? '\n\n*नोट: यह संदर्भ जानकारी (Surabhi India v0.3) अंग्रेज़ी मूल सारांश में है — पूर्ण हिंदी अनुवाद समीक्षाधीन है।*'
        : '';

  if (isUrgent) {
    const icon = card.route === 'HUMAN' ? '🚨' : card.route === 'ALERT' ? '⚠️' : '🩺';
    const hotline =
      card.route === 'HUMAN'
        ? 'Call **112** immediately for human danger.'
        : 'Call your local veterinarian immediately (India livestock helpline **1962** where available).';
    return [
      `${icon} **${card.label.toUpperCase()} — ${card.title}**\n${card.action}\n${hotline}`,
      `**What to watch / Caution:** ${card.caution}`,
      `**Key check:** ${card.summary}`,
      card.ask ? `**Helpful details for the vet:** ${card.ask}` : '',
      refs ? `**Sources:**\n${refs}` : '',
      `${langHint.trim()}`,
    ]
      .filter(Boolean)
      .join('\n\n');
  }

  const badgeIcon =
    card.collection === 'breed_index'
      ? '🐄'
      : card.collection === 'agriculture'
        ? '🌱'
        : card.collection === 'heritage' || card.collection === 'bibliography'
          ? '📜'
          : card.collection === 'plant_index' || card.collection === 'evidence'
            ? '🌿'
            : '📋';

  const vetHandoff =
    card.collection === 'safety' || card.collection === 'husbandry'
      ? '\n\n*Optional vet handoff: Share species/age, standing & breathing status, onset, cud/appetite, temperature with units, and any products already given.*'
      : '';

  return [
    `${badgeIcon} **${card.title}** *(${card.topic} • ${card.label})*\n${card.summary}`,
    `**Practical next step:** ${card.action}`,
    card.caution ? `**Caution:** ${card.caution}` : '',
    card.ask ? `**Quick question:** ${card.ask}` : '',
    refs ? `**Sources:**\n${refs}${provenanceNote}${vetHandoff}` : `${provenanceNote.trim()}${vetHandoff}`,
    `${langHint.trim()}`,
  ]
    .filter(Boolean)
    .join('\n\n');
}
