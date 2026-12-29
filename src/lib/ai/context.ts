import { BookChunk, SupportedLanguage } from '../types';
import { SEED_CHUNKS } from '../data/seed-book';

export interface CitationItem {
  bookId?: string;
  bookName: string;
  chapter: string;
  page?: number;
  sectionTitle: string;
  sectionCode?: string;
  knowledgeId?: string;
  url?: string;
  locator?: string;
  publisher?: string;
  reviewOnly?: boolean;
}

export interface RagTurn {
  role: 'user' | 'assistant';
  content: string;
  citations?: CitationItem[];
  intent?: string;
}

export type PendingClarificationKind =
  | 'none'
  | 'appetite_followup'
  | 'milk_intent'
  | 'mosquito_intent'
  | 'turmeric_intent'
  | 'broad_symptom'
  | 'photo_followup';

export interface ProvidedDetails {
  age?: string;
  duration?: string;
  fever?: 'yes' | 'no';
  rumination?: 'yes' | 'no';
  pregnancy?: 'yes' | 'no';
  milkIntent?: 'increase' | 'problem';
}

export interface ConversationMemory {
  recentUserMessages: string[];
  recentAssistantMessages: string[];
  lastUserMessage: string | null;
  lastAssistantMessage: string | null;
  lastChunks: BookChunk[];
  activeChunks: BookChunk[];
  pendingClarification: PendingClarificationKind;
  providedDetails: ProvidedDetails;
  alreadyAskedTopics: Set<string>;
}

const SOCIAL_BOUNDARY_REGEX =
  /^(hi+|hii+|hello+|helo+|hey+|namaste|namaskaram|good\s*(morning|afternoon|evening)|how\s*(are|r)\s*you|thank\s*you|thanks+|ok+|okay+|ధన్యవాదాలు|నమస్తే|హలో|धन्यवाद|नमस्ते|हेलो)[\s!?.🙏🐄]*$/i;

function resolveChunksFromTurn(turn: RagTurn): BookChunk[] {
  const matched: BookChunk[] = [];
  if (turn.citations && turn.citations.length > 0) {
    for (const c of turn.citations) {
      const code = (c.sectionCode || '').toLowerCase();
      const kid = (c.knowledgeId || '').toLowerCase();
      const found = SEED_CHUNKS.find(
        sc =>
          (code && (sc.section_code || '').toLowerCase() === code) ||
          (kid && (sc.knowledge_id || sc.id).toLowerCase() === kid)
      );
      if (found && !matched.some(m => m.id === found.id)) {
        matched.push(found);
      }
    }
  }
  if (matched.length === 0) {
    const codeMatches = turn.content.match(/\b(Table-\d+|[1-4]\.\d{1,2}(?:\.\d{1,2})?)\b/gi);
    if (codeMatches) {
      for (const cm of codeMatches) {
        const found = SEED_CHUNKS.find(
          sc => (sc.section_code || '').toLowerCase() === cm.toLowerCase()
        );
        if (found && !matched.some(m => m.id === found.id)) {
          matched.push(found);
        }
      }
    }
  }
  return matched;
}

function detectPendingClarification(lastAssistantText: string | null): PendingClarificationKind {
  if (!lastAssistantText) return 'none';
  if (
    /(increase milk|milk production|problem with.*milk|swelling or clots|పాలు పెంచ|పాలలో సమస్యా|दूध बढ़ाने|दूध की समस्या)/i.test(
      lastAssistantText
    )
  ) {
    return 'milk_intent';
  }
  if (
    /(mosquito|goshala|shed at night|bite|దోమల|కొట్టంలో|मच्छर|गौशाला)/i.test(lastAssistantText) &&
    /[?？]/.test(lastAssistantText)
  ) {
    return 'mosquito_intent';
  }
  if (
    /(eating less|off feed|chewing the cud|మేత తక్కువ|నెమరు|चारा कम|जुगाली)/i.test(lastAssistantText) &&
    /[?？]/.test(lastAssistantText)
  ) {
    return 'appetite_followup';
  }
  if (
    /(turmeric|skin|wound|udder wash|పసుపు|हल्दी)/i.test(lastAssistantText) &&
    /[?？]/.test(lastAssistantText)
  ) {
    return 'turmeric_intent';
  }
  if (
    /(photograph alone cannot|ఫోటోతో|फोटो देखकर)/i.test(lastAssistantText) &&
    /[?？]/.test(lastAssistantText)
  ) {
    return 'photo_followup';
  }
  if (/[?？]/.test(lastAssistantText)) {
    return 'broad_symptom';
  }
  return 'none';
}

function extractProvidedDetails(userTexts: string[]): ProvidedDetails {
  const joined = userTexts.join(' ').trim();
  const details: ProvidedDetails = {};

  const ageMatch = joined.match(/\b(\d+\s*(?:years?|yrs?|months?|weeks?|సంవత్సర|నెల|साल|वर्ष|महीन))\b/i);
  if (ageMatch) details.age = ageMatch[1];

  const durMatch = joined.match(
    /(since\s+yesterday|from\s+yesterday|yesterday|today|for\s+\d+\s*(?:days?|weeks?|hours?)|since\s+\d+\s*(?:days?|weeks?|hours?)|kal\s*se|do\s*din\s*se|ninna\s*nundi|నిన్నటి\s*నుండి|నిన్న|రోజుల|कल\s*से|दिनों?\s*से)/i
  );
  if (durMatch) details.duration = durMatch[1];

  if (/(no\s+fever|without\s+fever|జ్వరం\s*లేదు|बुखार\s*नहीं)/i.test(joined)) {
    details.fever = 'no';
  } else if (/\b(fever|bukhar|jwaram)\b|జ్వరం|बुखार/i.test(joined)) {
    details.fever = 'yes';
  }

  if (/(not\s+chewing\s+cud|stopped\s+ruminat|jugali\s+(nahi|band)|nemaru\s+ledu|నెమరు\s*వేయడం\s*లేదు)/i.test(joined)) {
    details.rumination = 'no';
  } else if (/(chewing\s+cud|ruminating|నెమరు\s*వేస్తోంది|जुगाली\s*कर\s*रही)/i.test(joined)) {
    details.rumination = 'yes';
  }

  if (/(not\s+pregnant|gabh.*nahi|చూడి\s*కాదు)/i.test(joined)) {
    details.pregnancy = 'no';
  } else if (/\b(pregnant|pregnancy|calved|recent\s+calving)\b|చూడి|ఈనిన|गर्भवती|ब्यात/i.test(joined)) {
    details.pregnancy = 'yes';
  }

  if (/(for\s+increasing\s+milk|to\s+increase\s+milk|more\s+milk|milk\s+yield|दूध\s*बढ़ाने|పాలు\s*పెరగ)/i.test(joined)) {
    details.milkIntent = 'increase';
  } else if (/(problem\s+with.*milk|udder|mastitis|clots|blood\s+in\s+milk|swelling)/i.test(joined)) {
    details.milkIntent = 'problem';
  }

  return details;
}

export function buildConversationMemory(history: RagTurn[] = []): ConversationMemory {
  if (!history || history.length === 0) {
    return {
      recentUserMessages: [],
      recentAssistantMessages: [],
      lastUserMessage: null,
      lastAssistantMessage: null,
      lastChunks: [],
      activeChunks: [],
      pendingClarification: 'none',
      providedDetails: {},
      alreadyAskedTopics: new Set(),
    };
  }

  // Gather active slice since the last pure greeting/thanks boundary
  const activeSlice: RagTurn[] = [];
  for (let i = history.length - 1; i >= 0; i--) {
    const turn = history[i];
    if (turn.role === 'user' && SOCIAL_BOUNDARY_REGEX.test(turn.content.trim())) {
      break;
    }
    activeSlice.unshift(turn);
  }

  const allUserMsgs = history.filter(t => t.role === 'user').map(t => t.content.trim());
  const allAssistantMsgs = history.filter(t => t.role === 'assistant');

  const lastUserMessage = allUserMsgs.length > 0 ? allUserMsgs[allUserMsgs.length - 1] : null;
  const lastAssistantTurn = allAssistantMsgs.length > 0 ? allAssistantMsgs[allAssistantMsgs.length - 1] : null;
  const lastAssistantMessage = lastAssistantTurn ? lastAssistantTurn.content : null;

  // Immediate prior answer chunks (used for "Why turmeric?", "Tell me more", "Tell me in Hindi")
  const lastChunks = lastAssistantTurn ? resolveChunksFromTurn(lastAssistantTurn) : [];

  // Active topic chunks within current non-reset slice
  let activeChunks: BookChunk[] = [...lastChunks];
  if (activeChunks.length === 0) {
    const reversedAssistant = [...activeSlice].reverse().filter(t => t.role === 'assistant');
    for (const ast of reversedAssistant) {
      const resolved = resolveChunksFromTurn(ast);
      if (resolved.length > 0) {
        activeChunks = resolved;
        break;
      }
    }
  }

  const activeUserTexts = activeSlice.filter(t => t.role === 'user').map(t => t.content);
  const providedDetails = extractProvidedDetails(activeUserTexts);
  const pendingClarification = detectPendingClarification(lastAssistantMessage);

  const alreadyAskedTopics = new Set<string>();
  const joinedAst = activeSlice
    .filter(t => t.role === 'assistant')
    .map(t => t.content)
    .join(' ');
  if (/how old|age|వయస్సు|उम्र/i.test(joinedAst)) alreadyAskedTopics.add('age');
  if (/since when|how long|ఎప్పటి నుండి|कब से/i.test(joinedAst)) alreadyAskedTopics.add('duration');
  if (/fever|జ్వరం|बुखार/i.test(joinedAst)) alreadyAskedTopics.add('fever');
  if (/chewing\s+the\s+cud|ruminat|నెమరు|जुगाली/i.test(joinedAst)) alreadyAskedTopics.add('rumination');

  return {
    recentUserMessages: activeUserTexts.slice(-4),
    recentAssistantMessages: activeSlice.filter(t => t.role === 'assistant').map(t => t.content).slice(-4),
    lastUserMessage,
    lastAssistantMessage,
    lastChunks,
    activeChunks,
    pendingClarification,
    providedDetails,
    alreadyAskedTopics,
  };
}

export function detectLanguageChangeRequest(text: string): SupportedLanguage | null {
  const q = text.toLowerCase().trim();
  if (
    /(in\s+hindi|hindi\s+(me|mein|please|batao|explain)|translate\s+(to|in)\s+hindi|hindi\s*లో|హిందీలో|हिंदी\s*में\s*(बताएं|समझाएं|बोलो)?)/i.test(
      q
    )
  ) {
    return 'hi';
  }
  if (
    /(in\s+telugu|telugu\s+(lo|cheppu|cheat|batao|please)|translate\s+(to|in)\s+telugu|తెలుగులో\s*(చెప్పండి|వివరించండి)?|तेलुगु\s*में)/i.test(
      q
    )
  ) {
    return 'te';
  }
  if (
    /(in\s+english|english\s+(lo|me|mein|please)|explain\s+in\s+english|translate\s+(to|in)\s+english|ఇంగ్లీష్‌లో|अंग्रेजी\s*में)/i.test(
      q
    )
  ) {
    return 'en';
  }
  return null;
}
