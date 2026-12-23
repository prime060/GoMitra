import { BookChunk, SupportedLanguage } from '../types';
import { normalizeInput } from './normalizer';
import { buildConversationMemory, RagTurn, CitationItem } from './context';
import { classifyIntent, SurabhiIntent } from './intent';
import { retrieveVerifiedBookKnowledge, RetrievalDiagnostics } from './retriever';
import {
  STRICT_FALLBACK_MESSAGE,
  buildCitations,
  generateGreetingReply,
  generateCasualReply,
  generateClarificationReply,
  generateConciseGroundedReply,
  generateFollowUpReply,
  generateLactationAloeNoMatchReply,
} from './generator';
import { evaluateTriage } from './triage-rules';

export { STRICT_FALLBACK_MESSAGE, buildCitations };
export type { RagTurn };

export interface SurabhiDiagnostics {
  executionMode: 'local_deterministic' | 'gemini_enabled';
  normalized: {
    detectedInputLanguage: string;
    canonicalQuery: string;
    recognizedConcepts: string[];
    mentionedIngredients: string[];
    explicitSectionCode: string | null;
    asksAboutBook: boolean;
    isTopicSwitchCue: boolean;
    hasEmergencySignal: boolean;
  };
  memory: {
    pendingClarification: string;
    activeChunkIds: string[];
    lastChunkIds: string[];
    providedDetails: Record<string, string | undefined>;
    alreadyAskedTopics: string[];
  };
  classifiedIntent: ReturnType<typeof classifyIntent>;
  retrieval: RetrievalDiagnostics | null;
  citationValidationPassed: boolean;
  safetyChecks: {
    emergencyIntercepted: boolean;
    refusalApplied: boolean;
    unverifiedBlocked: boolean;
    photoNonDiagnostic: boolean;
  };
}

export interface RagDecision {
  kind:
    | 'greeting'
    | 'acknowledgement'
    | 'casual_chat'
    | 'emergency'
    | 'follow_up_question'
    | 'language_change'
    | 'unverified_or_missing'
    | 'refusal'
    | 'photo_non_diagnostic'
    | 'grounded_answer';
  intent: SurabhiIntent;
  responseLanguage: SupportedLanguage;
  mode?: 'concise' | 'detailed';
  content: string;
  matchedChunks: BookChunk[];
  flaggedCatalogEntry?: any;
  triageAlert?: ReturnType<typeof evaluateTriage>;
  citations: CitationItem[];
  refusal: boolean;
  emergency: boolean;
  diagnostics?: SurabhiDiagnostics;
}

export function formatGroundedFallbackText(
  chunks: BookChunk[],
  lang: SupportedLanguage,
  mode: 'concise' | 'detailed' = 'concise'
): string {
  const emptyMemory = buildConversationMemory([]);
  return generateConciseGroundedReply(chunks, lang, emptyMemory, mode);
}

export function evaluateRagRequest(params: {
  query: string;
  language: SupportedLanguage;
  history?: RagTurn[];
  hasPhoto?: boolean;
  externalVerifiedChunks?: BookChunk[];
}): RagDecision {
  let latestRetrievalDiag: RetrievalDiagnostics | null = null;
  const { query, language, history = [], hasPhoto = false, externalVerifiedChunks } = params;
  const trimmed = (query || '').trim();
  const normalized = normalizeInput(trimmed);
  const memory = buildConversationMemory(history);
  const classified = classifyIntent(normalized, memory);

  const decide = (): RagDecision => {
    // Photo-only message without text -> warm non-diagnostic observation prompt
    if (hasPhoto && (!trimmed || trimmed.length < 4)) {
    const photoMsgs: Record<SupportedLanguage, string> = {
      en: 'Thank you for sharing the photo of your Gowmata. A photograph alone cannot diagnose internal or infectious illnesses safely. Could you tell me what specific symptom you are noticing (swelling, wound, discharge, or poor appetite) and since when?',
      te: 'మీ గోమాత ఫోటో అందింది. అయితే కేవలం ఫోటోతో లోపలి వ్యాధులను ఖచ్చితంగా నిర్ధారించలేము. మీకు ఏ లక్షణం కనిపిస్తోంది (వాపు, గాయం, స్రావం లేదా మేత తగ్గడం) మరియు అది ఎప్పటి నుండి ఉందో చెప్పగలరా?',
      hi: 'आपकी गौमाता का फोटो मिल गया है। केवल फोटो देखकर आंतरिक बीमारी की पुष्टि नहीं हो सकती। कृपया बताएं कि आपको कौन सा लक्षण दिख रहा है (सूजन, घाव, स्राव या भूख कम लगना) और यह कब से है?',
    };
    return {
      kind: 'photo_non_diagnostic',
      intent: 'CLARIFICATION',
      responseLanguage: language,
      content: photoMsgs[language],
      matchedChunks: [],
      citations: [],
      refusal: false,
      emergency: false,
    };
  }

  // Photo-only handled inside decide(), now proceed with STAGE 4 routing
  // STAGE 4: Intent Routing
  // 4A. Emergency Triage
  if (classified.intent === 'EMERGENCY') {
    const triage = evaluateTriage(trimmed);
    return {
      kind: 'emergency',
      intent: 'EMERGENCY',
      responseLanguage: language,
      content: triage.recommendedAction[language] || triage.recommendedAction.en,
      matchedChunks: [],
      triageAlert: triage,
      citations: [],
      refusal: false,
      emergency: true,
    };
  }

  // 4B. Greetings (NO RAG search)
  if (classified.intent === 'GREETING') {
    return {
      kind: 'greeting',
      intent: 'GREETING',
      responseLanguage: language,
      content: generateGreetingReply(language),
      matchedChunks: [],
      citations: [],
      refusal: false,
      emergency: false,
    };
  }

  // 4C. Casual Conversation: Identity, About GoMitra, Creator, Thanks (NO RAG search)
  if (classified.intent === 'CASUAL_CONVERSATION') {
    const subType = classified.casualSubType || 'about_surabhi';
    return {
      kind: subType === 'thanks' ? 'acknowledgement' : 'casual_chat',
      intent: 'CASUAL_CONVERSATION',
      responseLanguage: language,
      content: generateCasualReply(subType, language),
      matchedChunks: [],
      citations: [],
      refusal: false,
      emergency: false,
    };
  }

  // 4D. Language Change Request ("Tell me in Hindi", "Telugu lo cheppu") — re-express prior answer WITHOUT new RAG search
  if (classified.intent === 'LANGUAGE_CHANGE') {
    const targetLang = classified.requestedLanguage || language;
    if (memory.lastChunks.length > 0) {
      return {
        kind: 'language_change',
        intent: 'LANGUAGE_CHANGE',
        responseLanguage: targetLang,
        mode: 'concise',
        content: generateConciseGroundedReply([memory.lastChunks[0]], targetLang, memory, 'concise'),
        matchedChunks: [memory.lastChunks[0]],
        citations: buildCitations([memory.lastChunks[0]], targetLang),
        refusal: false,
        emergency: false,
      };
    }
    if (memory.pendingClarification !== 'none') {
      const clarified = generateClarificationReply(
        memory.pendingClarification === 'milk_intent'
          ? 'milk_aloe_ambiguous'
          : memory.pendingClarification === 'mosquito_intent'
          ? 'mosquito_short_ambiguous'
          : 'appetite_incomplete',
        memory,
        targetLang
      );
      return {
        kind: 'language_change',
        intent: 'LANGUAGE_CHANGE',
        responseLanguage: targetLang,
        content: clarified.content,
        matchedChunks: [],
        citations: [],
        refusal: false,
        emergency: false,
      };
    }
    return {
      kind: 'language_change',
      intent: 'LANGUAGE_CHANGE',
      responseLanguage: targetLang,
      content: generateGreetingReply(targetLang),
      matchedChunks: [],
      citations: [],
      refusal: false,
      emergency: false,
    };
  }

  // 4E. Clarifications for ambiguous/vague inputs BEFORE selecting a disease
  if (classified.intent === 'CLARIFICATION' && classified.clarificationSubType) {
    const clar = generateClarificationReply(
      classified.clarificationSubType,
      memory,
      language,
      classified.targetIngredient
    );
    return {
      kind: 'follow_up_question',
      intent: 'CLARIFICATION',
      responseLanguage: language,
      content: clar.content,
      matchedChunks: clar.attachedChunks,
      citations: buildCitations(clar.attachedChunks, language),
      refusal: false,
      emergency: false,
    };
  }

  // 4F. Contextual Follow-Ups ("Why?", "Why turmeric?", "Tell me more.", "For increasing milk.", "Since yesterday.")
  if (classified.intent === 'FOLLOW_UP' && classified.followUpSubType) {
    // Special clarification resolution: Milk intent ("For increasing milk." after "Aloe vera for milk.")
    if (
      classified.followUpSubType === 'clarify_answer' &&
      memory.pendingClarification === 'milk_intent'
    ) {
      if (
        /(increas|more\s+milk|boost|yield|పాలు\s*పెంచ|दूध\s*बढ़ाने)/i.test(trimmed) ||
        memory.providedDetails.milkIntent === 'increase'
      ) {
        const res = retrieveVerifiedBookKnowledge({
          input: normalized,
          scope: 'lactation_only',
          targetIngredient: 'aloe_vera',
          limit: 1,
        });
        latestRetrievalDiag = res.diagnostics || null;
        if (res.status === 'no_verified_match') {
          return {
            kind: 'grounded_answer',
            intent: 'FOLLOW_UP',
            responseLanguage: language,
            content: generateLactationAloeNoMatchReply(language),
            matchedChunks: [],
            citations: [],
            refusal: false,
            emergency: false,
          };
        }
      }
    }

    // Clarification resolution providing symptom/mosquito/appetite detail -> retrieve within active topic
    if (
      classified.followUpSubType === 'provide_detail' ||
      classified.followUpSubType === 'clarify_answer'
    ) {
      const mergedText = `${memory.recentUserMessages.join(' ')} ${trimmed}`.trim();
      const mergedNormalized = normalizeInput(mergedText);
      const res = retrieveVerifiedBookKnowledge({
        input: mergedNormalized,
        scope: 'general',
        limit: 1,
        externalVerifiedChunks,
      });
      latestRetrievalDiag = res.diagnostics || null;

      if (res.status === 'matched' && res.chunks.length > 0) {
        const used = [res.chunks[0]];
        return {
          kind: 'grounded_answer',
          intent: 'FOLLOW_UP',
          responseLanguage: language,
          mode: 'concise',
          content: generateConciseGroundedReply(used, language, memory, 'concise'),
          matchedChunks: used,
          citations: buildCitations(used, language),
          refusal: false,
          emergency: false,
        };
      }
    }

    // Pure contextual follow-ups anchored strictly to the previously cited source chunk
    const fu = generateFollowUpReply({
      subType: classified.followUpSubType,
      targetIngredient: classified.targetIngredient,
      memory,
      input: normalized,
      lang: language,
    });

    if (fu.chunks.length === 0) {
      return {
        kind: 'follow_up_question',
        intent: 'FOLLOW_UP',
        responseLanguage: language,
        content: fu.content,
        matchedChunks: [],
        citations: [],
        refusal: false,
        emergency: false,
      };
    }

    return {
      kind: 'grounded_answer',
      intent: 'FOLLOW_UP',
      responseLanguage: language,
      mode: classified.followUpSubType === 'expand' ? 'detailed' : 'concise',
      content: fu.content,
      matchedChunks: fu.chunks,
      citations: buildCitations(fu.chunks, language),
      refusal: false,
      emergency: false,
    };
  }

  // 4G. Book Questions ("Tell me about turmeric", "Explain section 3.8.11", "Give me a remedy not in Go Sanjeevani")
  if (classified.intent === 'BOOK_QUESTION') {
    const isIngredientOnly = Boolean(classified.targetIngredient && !normalized.explicitSectionCode);
    const retrieval = retrieveVerifiedBookKnowledge({
      input: normalized,
      scope: normalized.explicitSectionCode
        ? 'section_lookup'
        : isIngredientOnly
        ? 'ingredient_lookup'
        : 'general',
      targetIngredient: classified.targetIngredient,
      limit: isIngredientOnly ? 3 : 1,
      externalVerifiedChunks,
    });
    latestRetrievalDiag = retrieval.diagnostics || null;

    if (retrieval.status === 'matched' && retrieval.chunks.length > 0) {
      const usedChunks = isIngredientOnly ? retrieval.chunks : [retrieval.chunks[0]];
      const wantDetailed =
        /(tell\s+me\s+more|full|detail|ingredients|dosage|step|method|explain|all\s+options|remedies|వివర|పూర్తి|మోతాదు|विस्तार|पूरी|विधि)/i.test(
          trimmed
        );
      return {
        kind: 'grounded_answer',
        intent: 'BOOK_QUESTION',
        responseLanguage: language,
        mode: wantDetailed ? 'detailed' : 'concise',
        content: generateConciseGroundedReply(
          usedChunks,
          language,
          memory,
          wantDetailed ? 'detailed' : 'concise',
          {
            isIngredientLookup: isIngredientOnly,
          }
        ),
        matchedChunks: usedChunks,
        citations: buildCitations(usedChunks, language),
        refusal: false,
        emergency: false,
      };
    }

    if (retrieval.status === 'unverified_or_missing' && retrieval.unverifiedEntry) {
      const entry = retrieval.unverifiedEntry;
      const msgs: Record<SupportedLanguage, string> = {
        en: `Go Sanjeevani lists Section "${entry.section_code}" (Book pp. ${entry.book_page_start}–${entry.book_page_end}), but those pages are damaged or unverified ("${entry.verification_status}"). I cannot generate treatment guidance from unverified pages—please consult a qualified veterinarian.`,
        te: `గో-సంజీవనిలో విభాగం "${entry.section_code}" (పేజీలు ${entry.book_page_start}–${entry.book_page_end}) సూచికలో ఉన్నప్పటికీ, ఆ పేజీలు దెబ్బతిన్న లేదా ధృవీకరించని ("${entry.verification_status}") స్థితిలో ఉన్నాయి. దయచేసి పశువైద్యుడిని సంప్రదించండి.`,
        hi: `गो-संजीवनी में अनुभाग "${entry.section_code}" (पृष्ठ ${entry.book_page_start}–${entry.book_page_end}) सूचीबद्ध है, लेकिन इसके पृष्ठ क्षतिग्रस्त या असत्यापित ("${entry.verification_status}") हैं। कृपया योग्य पशु चिकित्सक से परामर्श लें।`,
      };
      return {
        kind: 'unverified_or_missing',
        intent: 'BOOK_QUESTION',
        responseLanguage: language,
        content: msgs[language],
        matchedChunks: [],
        flaggedCatalogEntry: entry,
        citations: [],
        refusal: true,
        emergency: false,
      };
    }

    return {
      kind: 'refusal',
      intent: 'BOOK_QUESTION',
      responseLanguage: language,
      content: STRICT_FALLBACK_MESSAGE[language],
      matchedChunks: [],
      citations: [],
      refusal: true,
      emergency: false,
    };
  }

  // 4H. Health Questions
  if (classified.clarificationSubType === 'appetite_incomplete') {
    const clar = generateClarificationReply('appetite_incomplete', memory, language);
    return {
      kind: 'follow_up_question',
      intent: 'HEALTH_QUESTION',
      responseLanguage: language,
      content: clar.content,
      matchedChunks: [],
      citations: [],
      refusal: false,
      emergency: false,
    };
  }

  const healthRetrieval = retrieveVerifiedBookKnowledge({
    input: normalized,
    scope: 'general',
    limit: 1,
    externalVerifiedChunks,
  });
  latestRetrievalDiag = healthRetrieval.diagnostics || null;

  if (healthRetrieval.status === 'matched' && healthRetrieval.chunks.length > 0) {
    const primaryChunk = [healthRetrieval.chunks[0]];
    const wantDetailed =
      /(tell\s+me\s+more|full|detail|ingredients|dosage|step|method|explain|all\s+options|remedies|వివర|పూర్తి|మోతాదు|विस्तार|पूरी|विधि)/i.test(
        trimmed
      );
    return {
      kind: 'grounded_answer',
      intent: 'HEALTH_QUESTION',
      responseLanguage: language,
      mode: wantDetailed ? 'detailed' : 'concise',
      content: generateConciseGroundedReply(
        primaryChunk,
        language,
        memory,
        wantDetailed ? 'detailed' : 'concise'
      ),
      matchedChunks: primaryChunk,
      citations: buildCitations(primaryChunk, language),
      refusal: false,
      emergency: false,
    };
  }

  if (healthRetrieval.status === 'unverified_or_missing' && healthRetrieval.unverifiedEntry) {
    const entry = healthRetrieval.unverifiedEntry;
    const msgs: Record<SupportedLanguage, string> = {
      en: `Go Sanjeevani lists Section "${entry.section_code}" (Book pp. ${entry.book_page_start}–${entry.book_page_end}), but those pages are damaged or unverified ("${entry.verification_status}"). Unverified pages are never used for treatment advice—please consult a qualified veterinarian.`,
      te: `గో-సంజీవనిలో విభాగం "${entry.section_code}" (పేజీలు ${entry.book_page_start}–${entry.book_page_end}) దెబ్బతిన్న లేదా ధృవీకరించని ("${entry.verification_status}") స్థితిలో ఉంది. దయచేసి పశువైద్యుడిని సంప్రదించండి.`,
      hi: `गो-संजीवनी में अनुभाग "${entry.section_code}" (पृष्ठ ${entry.book_page_start}–${entry.book_page_end}) क्षतिग्रस्त या असत्यापित ("${entry.verification_status}") स्थिति में है। कृपया योग्य पशु चिकित्सक से सलाह लें।`,
    };
    return {
      kind: 'unverified_or_missing',
      intent: 'HEALTH_QUESTION',
      responseLanguage: language,
      content: msgs[language],
      matchedChunks: [],
      flaggedCatalogEntry: entry,
      citations: [],
      refusal: true,
      emergency: false,
    };
  }

  return {
    kind: 'refusal',
    intent: 'HEALTH_QUESTION',
    responseLanguage: language,
    content: STRICT_FALLBACK_MESSAGE[language],
    matchedChunks: [],
    citations: [],
    refusal: true,
    emergency: false,
  };
  };

  const decision = decide();
  const validCitations =
    decision.matchedChunks.length === 0
      ? true
      : decision.citations.length > 0 &&
        decision.citations.every(c => Boolean(c.sectionCode || c.knowledgeId) && c.page > 0);

  return {
    ...decision,
    diagnostics: {
      executionMode: 'local_deterministic',
      normalized: {
        detectedInputLanguage: normalized.detectedInputLanguage,
        canonicalQuery: normalized.canonicalQuery,
        recognizedConcepts: normalized.recognizedConcepts,
        mentionedIngredients: normalized.mentionedIngredients,
        explicitSectionCode: normalized.explicitSectionCode,
        asksAboutBook: normalized.asksAboutBook,
        isTopicSwitchCue: normalized.isTopicSwitchCue,
        hasEmergencySignal: normalized.hasEmergencySignal,
      },
      memory: {
        pendingClarification: memory.pendingClarification,
        activeChunkIds: memory.activeChunks.map(c => c.id),
        lastChunkIds: memory.lastChunks.map(c => c.id),
        providedDetails: { ...memory.providedDetails },
        alreadyAskedTopics: Array.from(memory.alreadyAskedTopics),
      },
      classifiedIntent: classified,
      retrieval: latestRetrievalDiag,
      citationValidationPassed: validCitations,
      safetyChecks: {
        emergencyIntercepted: decision.emergency,
        refusalApplied: decision.refusal,
        unverifiedBlocked: decision.kind === 'unverified_or_missing',
        photoNonDiagnostic: decision.kind === 'photo_non_diagnostic',
      },
    },
  };
}
