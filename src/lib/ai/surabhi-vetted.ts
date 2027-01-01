import rawEntries from '@/data/surabhi-vetted-100.json';
import type { SupportedLanguage } from '../types';
import type { CitationItem, RagTurn } from './context';

export interface SurabhiVettedSource {
  label: string;
  url?: string;
}

export interface SurabhiVettedEntry {
  id: string;
  animal: 'Bull' | 'Cow' | 'Calf' | string;
  topic: string;
  searchTerms: string[];
  urgency: string;
  priorUserMessage: string;
  context: string;
  question: string;
  answer: string;
  traditionalReference: string;
  studyContext: string;
  sources: SurabhiVettedSource[];
}

export interface SurabhiVettedMatch {
  entry: SurabhiVettedEntry;
  score: number;
  isUrgent: boolean;
  isHumanSafety: boolean;
}

const ENTRIES: SurabhiVettedEntry[] = rawEntries as SurabhiVettedEntry[];

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'my', 'our', 'your', 'his', 'her', 'its', 'me', 'we', 'i', 'you',
  'to', 'of', 'in', 'on', 'at', 'for', 'with', 'from', 'by', 'as', 'into',
  'and', 'or', 'but', 'if', 'so', 'then', 'than', 'that', 'this', 'these',
  'do', 'does', 'did', 'can', 'could', 'should', 'would', 'will', 'may',
  'has', 'have', 'had', 'some', 'any', 'very', 'just', 'now', 'about',
  'what', 'when', 'where', 'which', 'who', 'how', 'why', 'please', 'tell',
  'give', 'use', 'try', 'still', 'also', 'help', 'know', 'said', 'not',
  'only', 'all', 'after', 'before', 'been', 'there', 'here', 'their',
]);

function normalize(text: string): string {
  return (text || '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[.,;:!?()\[\]{}/\\\-–—_+|&*#@~`"<>]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text: string): string[] {
  return normalize(text)
    .split(' ')
    .filter(t => t.length >= 2 && !STOP_WORDS.has(t));
}

function lightStem(word: string): string {
  if (word.length <= 4) return word;
  return word
    .replace(/(ing|edly|ed|ies|es|s)$/, '')
    .replace(/([a-z])\1$/, '$1');
}

function detectQueryAnimal(q: string): 'bull' | 'cow' | 'calf' | null {
  const norm = normalize(q);
  const hasCalf = /\b(calf|calves|bachhd|bachhd[aei]|heifer calf|bull calf|newborn|baby calf)\b/.test(norm);
  const hasBull = /\b(bull|bulls|bullock|ox|oxen|saand|vrishabh|male)\b/.test(norm);
  const hasCow = /\b(cow|cows|gaay|gaya|she|milking|pregnant|calved|calving|udder|teat|lactat)\b/.test(norm);
  if (hasCalf && !hasBull) return 'calf';
  if (hasBull && !hasCow) return 'bull';
  if (hasCow && !hasBull && !hasCalf) return 'cow';
  if (hasCalf) return 'calf';
  if (hasBull) return 'bull';
  if (hasCow) return 'cow';
  return null;
}

export function isVettedUrgent(urgency: string): boolean {
  return /^(emergency|urgent|immediate safety risk|call the veterinarian now)/i.test(urgency.trim());
}

export function isVettedHumanSafety(urgency: string): boolean {
  return /immediate safety risk|protect people first/i.test(urgency.trim());
}

/**
 * Matches a user message (plus conversation history for multi-turn sex corrections
 * like SUR-001 -> SUR-002) against the 100 vetted Surabhi Q&A knowledge entries.
 * Returns null if no strong, unambiguous match is found so existing RAG flows run normally.
 */
export function matchSurabhiVetted(
  query: string,
  history: RagTurn[] = []
): SurabhiVettedMatch | null {
  const rawNorm = normalize(query);
  if (!rawNorm || rawNorm.length < 3) return null;

  const userTurns = history.filter(h => h.role === 'user').map(h => h.content || '');
  const prevUserText = userTurns.length > 0 ? userTurns[userTurns.length - 1] : '';
  const prevNorm = normalize(prevUserText);

  // Explicit multi-turn sex correction: e.g., "i said bull not cow" continuing SUR-001
  const isSexCorrectionToBull =
    /\b(said bull|bull not cow|not cow|he is a bull|hes a bull|it is a bull|its a bull|male not female)\b/.test(
      rawNorm
    );
  if (isSexCorrectionToBull && prevNorm) {
    const sur002 = ENTRIES.find(e => e.id === 'SUR-002');
    if (
      sur002 &&
      /\b(not standing|cant stand|cannot stand|unable to stand|down|uth nahi|cannot get up|collapsed|gir)\b/.test(
        prevNorm
      )
    ) {
      return {
        entry: sur002,
        score: 200,
        isUrgent: true,
        isHumanSafety: false,
      };
    }
  }

  // Handle denial vs confirmed drenching explicitly for coughing bulls
  const deniesDrenching = /\b(no drench|no drenching|not drenched|did not drench|never drenched|without drench|no fluid|no liquid|no kadha)\b/.test(
    rawNorm
  );
  const mentionsDrenchingExposure =
    !deniesDrenching &&
    /\b(after drench|after drenching|while drenching|choking on liquid|forced liquid|gave.*kadha|drenching with|kadha)\b/.test(
      rawNorm
    );

  // Check for typo/common spelling variants in farmer queries
  const expandedNorm = rawNorm
    .replace(/\bcountinuosly\b|\bcontinously\b|\bcontinuosly\b/g, 'continuously')
    .replace(/\bdiarhea\b|\bdiarrhoea\b|\bdiarrhea\b/g, 'diarrhoea')
    .replace(/\banestrus\b|\banoestrus\b/g, 'anoestrus')
    .replace(/\bedema\b|\boedema\b/g, 'oedema')
    .replace(/\bfmd\b/g, 'fmd foot mouth blisters')
    .replace(/\bstanding\b/g, 'standing stand');

  const queryTokens = tokenize(expandedNorm);
  const queryStems = new Set(queryTokens.map(lightStem));
  const queryAnimal = detectQueryAnimal(query);

  let best: SurabhiVettedMatch | null = null;

  for (const entry of ENTRIES) {
    // Never select SUR-002 without the explicit prior-turn branch above
    if (entry.id === 'SUR-002') continue;

    // Respect explicit denial / exposure branches for bull cough
    if (entry.id === 'SUR-017' && deniesDrenching) continue;
    if (entry.id === 'SUR-014' && mentionsDrenchingExposure) continue;

    const qNorm = normalize(entry.question);
    const topicNorm = normalize(entry.topic);
    const termsNorm = entry.searchTerms.map(normalize);

    let score = 0;

    // 1. Exact or near-exact question match
    if (rawNorm === qNorm) {
      score += 180;
    } else if (rawNorm.length >= 12 && (qNorm.includes(rawNorm) || rawNorm.includes(qNorm))) {
      score += 120;
    }

    // 2. Search-term phrase matches (high signal)
    for (const term of termsNorm) {
      if (!term || term.length < 3) continue;
      if (expandedNorm.includes(term)) {
        const wordCount = term.split(' ').length;
        score += 18 + wordCount * 10;
      }
    }

    // 3. Topic phrase match
    if (topicNorm.length >= 4 && expandedNorm.includes(topicNorm)) {
      score += 32;
    }

    // 4. Token overlap across question + topic + searchTerms
    const entryTokens = tokenize(`${entry.question} ${entry.topic} ${entry.searchTerms.join(' ')}`);
    const entryStems = new Set(entryTokens.map(lightStem));
    let matchedCount = 0;
    for (const stem of Array.from(queryStems)) {
      if (stem.length < 2) continue;
      if (entryStems.has(stem)) {
        matchedCount += 1;
        score += 7;
      }
    }

    // Calculate question token coverage so partial/unrelated queries don't misfire
    const entryQTokens = new Set(tokenize(entry.question).map(lightStem));
    let qHit = 0;
    for (const stem of Array.from(entryQTokens)) {
      if (queryStems.has(stem)) qHit += 1;
    }
    const qCoverage = entryQTokens.size > 0 ? qHit / entryQTokens.size : 0;
    score += Math.round(qCoverage * 40);

    // 5. Animal agreement bonus / mismatch guard
    const entryAnimal = entry.animal.toLowerCase();
    if (queryAnimal) {
      if (queryAnimal === entryAnimal) {
        score += 18;
      } else if (
        // Strong penalty for bull vs cow vs calf mismatch on clinical scenarios
        !(entry.id === 'SUR-003' && queryAnimal === 'cow')
      ) {
        score -= 22;
      }
    }

    // Explicit branch boosts
    if (entry.id === 'SUR-014' && deniesDrenching && /\bcough/.test(expandedNorm)) {
      score += 55;
    }
    if (entry.id === 'SUR-017' && mentionsDrenchingExposure && /\bcough/.test(expandedNorm)) {
      score += 55;
    }
    if (entry.id === 'SUR-001' && /\b(bull|saand|bullock|ox)\b/.test(expandedNorm) && /\b(not standing|cant stand|cannot stand|unable to stand|down|uth nahi)\b/.test(expandedNorm)) {
      score += 70;
    }
    if (entry.id === 'SUR-011' && /\b(bull|saand)\b/.test(expandedNorm) && /\bcough/.test(expandedNorm) && !deniesDrenching && !mentionsDrenchingExposure) {
      score += 45;
    }

    // Minimum confidence threshold to avoid false-positive hijacking of unrelated queries
    const passed =
      rawNorm === qNorm ||
      (matchedCount >= 2 && score >= 44) ||
      (score >= 52);

    if (!passed) continue;

    if (!best || score > best.score) {
      best = {
        entry,
        score,
        isUrgent: isVettedUrgent(entry.urgency),
        isHumanSafety: isVettedHumanSafety(entry.urgency),
      };
    }
  }

  return best;
}

export function formatVettedEntryResponse(
  entry: SurabhiVettedEntry,
  lang: SupportedLanguage
): string {
  const isUrgent = isVettedUrgent(entry.urgency);
  const isHuman = isVettedHumanSafety(entry.urgency);
  const icon = isHuman ? '🛑' : isUrgent ? '🚨' : '📋';

  const sections: string[] = [
    `${icon} **${entry.urgency}** · ${entry.animal} — ${entry.topic}`,
    entry.answer,
  ];

  if (entry.traditionalReference) {
    sections.push(`**Traditional reference:** ${entry.traditionalReference}`);
  }
  if (entry.studyContext) {
    sections.push(`**Study context:** ${entry.studyContext}`);
  }

  if (lang === 'te') {
    sections.push('*గమనిక: ఈ సమాచారం ధృవీకరించబడిన ఆంగ్ల పశువైద్య సూచనల ఆధారంగా ఉంది. పూర్తి తెలుగు అనువాదం త్వరలో చేర్చబడుతుంది.*');
  } else if (lang === 'hi') {
    sections.push('*नोट: यह जानकारी सत्यापित अंग्रेज़ी पशु चिकित्सा संदर्भ पर आधारित है। पूर्ण हिंदी अनुवाद शीघ्र जोड़ा जाएगा।*');
  }

  return sections.join('\n\n');
}

export function resolveVettedCitations(entry: SurabhiVettedEntry): CitationItem[] {
  return entry.sources.map((src, idx) => {
    const shortName = src.label.split('·')[0].trim().slice(0, 60);
    const locator = src.label.includes('·')
      ? src.label.split('·').slice(1).join('·').trim().slice(0, 90)
      : '';
    return {
      bookId: `surabhi-vetted-${entry.id}`,
      bookName: shortName || entry.id,
      publisher: shortName,
      chapter: locator || entry.topic,
      locator,
      sectionTitle: entry.topic,
      sectionCode: entry.id,
      page: idx + 1,
      url: src.url,
      reviewOnly: false,
    };
  });
}
