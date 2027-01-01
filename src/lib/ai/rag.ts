import { BookChunk, SupportedLanguage } from '../types';
import { normalizeInput } from './normalizer';
import { buildConversationMemory, RagTurn, CitationItem } from './context';
import { buildMultiAnimalMemory, AnimalCaseState } from './case-memory';
import { evaluateStructuredCaseRoute, CasePriority } from './case-router';
import { classifyIntent, SurabhiIntent } from './intent';
import { retrieveVerifiedBookKnowledge, RetrievalDiagnostics } from './retriever';
import {
  formatV03CardResponse,
  isReferenceOnlyCollection,
  resolveV03Citations,
  searchSurabhiV03,
  v03CardToBookChunk,
} from './surabhi-v03';
import {
  matchSurabhiVetted,
  formatVettedEntryResponse,
  resolveVettedCitations,
} from './surabhi-vetted';
import {
  findNddbBrochureEntry,
  getNddbBrochureById,
  formatNddbBrochureReply,
  buildNddbBrochureCitation,
} from './nddb-evm-rag';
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
  priority?: CasePriority;
  caseState?: AnimalCaseState;
  caseCount?: number;
  knowledgeGaps?: string[];
  postGuardPassed?: boolean;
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
  const multiMemory = buildMultiAnimalMemory(history, trimmed, language);
  const classified = classifyIntent(normalized, memory);
  let routedPriority: CasePriority | undefined;
  let routedKnowledgeGaps: string[] = [];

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
  // STAGE 4-VETTED: Curated 100-entry clinical & traditional reference set (SUR-001..SUR-100)
  // Handles exact farmer questions, multi-turn sex corrections (SUR-001 -> SUR-002),
  // and explicit denial branching (SUR-014 vs SUR-017) with verified citations.
  const isNonClinicalIntent =
    classified.intent === 'GREETING' ||
    classified.intent === 'CASUAL_CONVERSATION' ||
    classified.intent === 'LANGUAGE_CHANGE';
  if (!isNonClinicalIntent) {
    // Direct lookup for Mastitis / acute mastitis / 4.13.6 / explicit NDDB brochure quantities
    // so Surabhi provides exact documented NDDB July 2021 quantities (with vet safety first!)
    // instead of returning Care Reference 4.13.6's "quantity not specified" stub.
    const isEvidenceOrSafetyCheck =
      /\b(studied|research|paper|trial|evidence|study|can i mix|replace|instead of|difference between|water based versus|versus|mean aloe gel|curd|dahi|ajwain|amla|bael|shisham)\b/i.test(
        trimmed
      );
    const asksBrochureOrQuantity =
      !isEvidenceOrSafetyCheck &&
      /\b(mastitis|acute mastitis|4\.13\.6|nddb|brochure|broucher|punniamurthy|punyamurthy|quantity|quantities|how much|exact amount|ingredients|preparation|recipe|formulation)\b/i.test(
        trimmed
      );
    if (asksBrochureOrQuantity) {
      const brochureEntry = findNddbBrochureEntry(trimmed);
      if (brochureEntry) {
        const isMastitisEmergency =
          brochureEntry.id === 'nddb-mastitis' &&
          /\b(fever|collapsed|too weak|cannot stand|blood|pus)\b/i.test(trimmed);
        return {
          kind: isMastitisEmergency ? 'emergency' : 'grounded_answer',
          intent: isMastitisEmergency ? 'EMERGENCY' : 'HEALTH_QUESTION',
          responseLanguage: language,
          content: formatNddbBrochureReply(brochureEntry, language),
          matchedChunks: [],
          triageAlert: isMastitisEmergency
            ? {
                isEmergency: true,
                urgencyLevel: 'emergency' as const,
                matchedKeywords: [brochureEntry.id, brochureEntry.title],
                emergencyTitle: {
                  en: `Urgent veterinary care — ${brochureEntry.title}`,
                  te: `తక్షణ పశువైద్య సహాయం — ${brochureEntry.title}`,
                  hi: `तुरंत पशु चिकित्सा — ${brochureEntry.title}`,
                },
                recommendedAction: {
                  en: brochureEntry.urgentWarning,
                  te: brochureEntry.urgentWarning,
                  hi: brochureEntry.urgentWarning,
                },
                hotline: '1962' as const,
              }
            : undefined,
          citations: [buildNddbBrochureCitation(brochureEntry)],
          refusal: false,
          emergency: isMastitisEmergency,
        };
      }
    }

    const vettedMatch = matchSurabhiVetted(trimmed, history);
    if (vettedMatch) {
      const { entry, isUrgent, isHumanSafety } = vettedMatch;
      let content = formatVettedEntryResponse(entry, language);
      const citations = resolveVettedCitations(entry);

      // Attach exact NDDB July 2021 mastitis quantities whenever SUR-006/048/093 is matched
      if (entry.id === 'SUR-006' || entry.id === 'SUR-048') {
        const mastitisRef = getNddbBrochureById('nddb-mastitis');
        if (mastitisRef) {
          content = `${content}\n\n${formatNddbBrochureReply(mastitisRef, language)}`;
          citations.push(buildNddbBrochureCitation(mastitisRef));
        }
      }

      const triageAlert = isUrgent
        ? {
            isEmergency: true,
            urgencyLevel: 'emergency' as const,
            matchedKeywords: [entry.id, entry.topic],
            emergencyTitle: {
              en: `${entry.urgency} — ${entry.topic}`,
              te: `${entry.urgency} — ${entry.topic}`,
              hi: `${entry.urgency} — ${entry.topic}`,
            },
            recommendedAction: {
              en: entry.answer,
              te: entry.answer,
              hi: entry.answer,
            },
            hotline: isHumanSafety ? ('112' as const) : ('1962' as const),
          }
        : undefined;
      return {
        kind: isUrgent ? 'emergency' : 'grounded_answer',
        intent: isUrgent ? 'EMERGENCY' : 'HEALTH_QUESTION',
        responseLanguage: language,
        content,
        matchedChunks: [],
        triageAlert,
        citations,
        refusal: false,
        emergency: isUrgent,
      };
    }
  }

  // STAGE 4-PRE: Structured Multi-Animal Case Memory & Safety-First Router
  const structuredDecision = evaluateStructuredCaseRoute({
    memory: multiMemory,
    query: trimmed,
    language,
  });
  if (structuredDecision && structuredDecision.handled) {
    routedPriority = structuredDecision.priority;
    routedKnowledgeGaps = structuredDecision.knowledgeGaps;
    const isHuman = structuredDecision.hotline === '112';
    return {
      kind: structuredDecision.kind,
      intent: structuredDecision.emergency
        ? 'EMERGENCY'
        : structuredDecision.priority === 'CLARIFY'
        ? 'CLARIFICATION'
        : 'HEALTH_QUESTION',
      responseLanguage: language,
      content: structuredDecision.content,
      matchedChunks: [],
      triageAlert: structuredDecision.emergency
        ? {
            isEmergency: true,
            urgencyLevel: 'emergency' as const,
            matchedKeywords: [structuredDecision.priority, multiMemory.activeCase.animal_type],
            emergencyTitle: structuredDecision.emergencyTitle || {
              en: isHuman ? 'HUMAN DANGER — Call 112' : 'URGENT VETERINARY CARE — Call 1962',
              te: isHuman ? 'మానవ భద్రతా హెచ్చరిక — 112' : 'అత్యవసర పశువైద్య సహాయం — 1962',
              hi: isHuman ? 'मानव सुरक्षा चेतावनी — 112' : 'आपातकालीन पशु चिकित्सा — 1962',
            },
            recommendedAction: {
              en: structuredDecision.content,
              te: structuredDecision.content,
              hi: structuredDecision.content,
            },
            hotline: structuredDecision.hotline || (isHuman ? '112' : '1962'),
          }
        : undefined,
      citations: structuredDecision.citations,
      refusal: structuredDecision.refusal,
      emergency: structuredDecision.emergency,
    };
  }

  // STAGE 4: Intent Routing
  // 4A. Emergency Triage (Care Reference patterns + breathing/collapse)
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

  // 4A-2. Surabhi India v0.3 urgent safety screen (HUMAN / ALERT / NOW) interrupts non-casual queries
  const isDosingOrOffBookQuery =
    /(amoxicillin|ceftriaxone|enrofloxacin|ivermectin|paracetamol|insulin|chemotherapy|covid|human fever|dengue|malaria|dog |cat |poultry|chicken|exact\s*(dosage|dose|grams?|ml))/i.test(
      trimmed
    );
  const v03Probe =
    !isDosingOrOffBookQuery &&
    classified.intent !== 'GREETING' &&
    classified.intent !== 'CASUAL_CONVERSATION' &&
    classified.intent !== 'LANGUAGE_CHANGE'
      ? searchSurabhiV03(trimmed)
      : null;

  if (v03Probe && v03Probe.alerts.length > 0) {
    const topAlert = v03Probe.alerts[0].card;
    const isHuman = topAlert.route === 'HUMAN';
    const triageAlert = {
      isEmergency: true,
      urgencyLevel: 'emergency' as const,
      matchedKeywords: [topAlert.id, topAlert.topic],
      emergencyTitle: {
        en: `${topAlert.label}: ${topAlert.title}`,
        te: `${topAlert.label}: ${topAlert.title}`,
        hi: `${topAlert.label}: ${topAlert.title}`,
      },
      recommendedAction: {
        en: topAlert.action,
        te: topAlert.action,
        hi: topAlert.action,
      },
      hotline: isHuman ? '112' : '1962',
    };
    return {
      kind: 'emergency',
      intent: 'EMERGENCY',
      responseLanguage: language,
      content: formatV03CardResponse(topAlert, language),
      matchedChunks: [v03CardToBookChunk(topAlert)],
      triageAlert,
      citations: resolveV03Citations(topAlert),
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

  // 4E-2. Explicit new-topic Surabhi v0.3 lookup (breed, 5 classical works, agriculture like Jīvāmṛtam)
  //       even if the previous chat turn already had active memory — prevents false follow-up trapping.
  const isClinicalSymptomEarly =
    /(sick|ill|pain|swollen|fever|bleed|diarrh|vomit|discharge|lame|cough|worm|wound|udder|milk\s+drop|not\s+eating|off\s+feed|weak|mastitis|bloat|calv|జబ్బు|జ్వరం|వాపు|గాయం|రక్తం|పాలు\s*తగ్గ|మేత\s*తిన|बीमार|बुखार|सूजन|घाव|खून|दस्त|खाना\s*नहीं|दूध\s*कम)/i.test(
      trimmed
    );
  const looksExplicitNewTopic =
    /^(what\s+is|what\s+are|what\s+does|tell\s+me\s+about|explain|who\s+is|about)\b/i.test(trimmed);
  if (
    v03Probe &&
    v03Probe.matches.length > 0 &&
    !normalized.explicitSectionCode &&
    !isClinicalSymptomEarly &&
    looksExplicitNewTopic &&
    (classified.intent === 'FOLLOW_UP' || classified.intent === 'CLARIFICATION')
  ) {
    const directNew = v03Probe.matches.find(
      m =>
        m.score >= 48 &&
        (m.card.collection === 'breed_index' ||
          m.card.collection === 'heritage' ||
          m.card.collection === 'agriculture' ||
          m.card.collection === 'bibliography' ||
          m.card.collection === 'evidence' ||
          m.card.collection === 'plant_index')
    );
    if (directNew) {
      const chunk = v03CardToBookChunk(directNew.card);
      return {
        kind: 'grounded_answer',
        intent: 'BOOK_QUESTION',
        responseLanguage: language,
        mode: 'detailed',
        content: formatV03CardResponse(directNew.card, language),
        matchedChunks: [chunk],
        citations: resolveV03Citations(directNew.card),
        refusal: false,
        emergency: false,
      };
    }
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
        animalSex: multiMemory.activeCase.sex,
        liquidExposure: multiMemory.activeCase.liquid_exposure,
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

  // 4F-2. Direct high-confidence Surabhi v0.3 routing ONLY for explicit indigenous breed profiles,
  //       five classical works (heritage), and agricultural inputs (e.g. Jīvāmṛtam) when NOT asking about health/care/management!
  const isClinicalSymptomQuery =
    normalized.recognizedConcepts.length > 0 ||
    /(sick|ill|pain|swollen|fever|bleed|diarrh|vomit|discharge|lame|limp|cough|worm|wound|udder|milk\s+drop|not\s+eating|off\s+feed|weak|mastitis|bloat|calv|pregnant|conceiv|tick|lice|mites|flies|itch|rash|skin|eye|hoof|sore|dung|constip|wean|placenta|afterbirth|vaccin|water|fodder|store|heat|dry\s+off|stop\s+milk|maggot|జబ్బు|జ్వరం|వాపు|గాయం|రక్తం|పాలు\s*తగ్గ|మేత\s*తిన|बीमार|बुखार|सूजन|घाव|खून|दस्त|खाना\s*नहीं|दूध\s*कम)/i.test(
      trimmed
    );
  const asksExplicitBreedInfo =
    /\b(breed|origin|native\s+tract|characteristics|profile|conservation|tell\s+me\s+about|history\s+of|about\s+\w+\s+(?:cow|cattle|breed))\b/i.test(
      trimmed
    );
  if (
    v03Probe &&
    v03Probe.matches.length > 0 &&
    !normalized.explicitSectionCode &&
    !isClinicalSymptomQuery &&
    classified.intent !== 'FOLLOW_UP' &&
    classified.intent !== 'CLARIFICATION'
  ) {
    const direct = v03Probe.matches.find(
      m =>
        m.score >= 38 &&
        ((m.card.collection === 'breed_index' && asksExplicitBreedInfo) ||
          m.card.collection === 'heritage' ||
          m.card.collection === 'agriculture' ||
          m.card.collection === 'bibliography')
    );
    if (direct && (asksExplicitBreedInfo || /\bhistory|about|what\s+is|tell\s+me|who\s+is|parashara|sahadeva|vakatam|agni|arthashastra|jivam/i.test(trimmed) || direct.score >= 60)) {
      const chunk = v03CardToBookChunk(direct.card);
      return {
        kind: 'grounded_answer',
        intent: classified.intent === 'BOOK_QUESTION' ? 'BOOK_QUESTION' : 'HEALTH_QUESTION',
        responseLanguage: language,
        mode: 'detailed',
        content: formatV03CardResponse(direct.card, language),
        matchedChunks: [chunk],
        citations: resolveV03Citations(direct.card),
        refusal: false,
        emergency: false,
      };
    }
  }

  // 4G. Book Questions ("Tell me about turmeric", "Explain section 3.8.11", "Give me a remedy not in Care Reference")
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
      animalSex: multiMemory.activeCase.sex,
      liquidExposure: multiMemory.activeCase.liquid_exposure,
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
        en: `The care reference lists Section "${entry.section_code}" (Book pp. ${entry.book_page_start}–${entry.book_page_end}), but those pages are damaged or unverified ("${entry.verification_status}"). I cannot generate treatment guidance from unverified pages—please consult a qualified veterinarian.`,
        te: `సంరక్షణ మార్గదర్శినిలో విభాగం "${entry.section_code}" (పేజీలు ${entry.book_page_start}–${entry.book_page_end}) సూచికలో ఉన్నప్పటికీ, ఆ పేజీలు దెబ్బతిన్న లేదా ధృవీకరించని ("${entry.verification_status}") స్థితిలో ఉన్నాయి. దయచేసి పశువైద్యుడిని సంప్రదించండి.`,
        hi: `देखभाल संदर्भ में अनुभाग "${entry.section_code}" (पृष्ठ ${entry.book_page_start}–${entry.book_page_end}) सूचीबद्ध है, लेकिन इसके पृष्ठ क्षतिग्रस्त या असत्यापित ("${entry.verification_status}") हैं। कृपया योग्य पशु चिकित्सक से परामर्श लें।`,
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

    // Try Surabhi India v0.3 structured reference cards (breeds, 5 classical works, EVM evidence, agriculture)
    if (v03Probe && v03Probe.matches.length > 0 && retrieval.status !== 'off_book_refusal') {
      const topCard = v03Probe.matches[0].card;
      const chunk = v03CardToBookChunk(topCard);
      return {
        kind: 'grounded_answer',
        intent: 'BOOK_QUESTION',
        responseLanguage: language,
        mode: 'detailed',
        content: formatV03CardResponse(topCard, language),
        matchedChunks: [chunk],
        citations: resolveV03Citations(topCard),
        refusal: false,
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
    animalSex: multiMemory.activeCase.sex,
    liquidExposure: multiMemory.activeCase.liquid_exposure,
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
      en: `The care reference lists Section "${entry.section_code}" (Book pp. ${entry.book_page_start}–${entry.book_page_end}), but those pages are damaged or unverified ("${entry.verification_status}"). Unverified pages are never used for treatment advice—please consult a qualified veterinarian.`,
      te: `సంరక్షణ మార్గదర్శినిలో విభాగం "${entry.section_code}" (పేజీలు ${entry.book_page_start}–${entry.book_page_end}) దెబ్బతిన్న లేదా ధృవీకరించని ("${entry.verification_status}") స్థితిలో ఉంది. దయచేసి పశువైద్యుడిని సంప్రదించండి.`,
      hi: `देखभाल संदर्भ में अनुभाग "${entry.section_code}" (पृष्ठ ${entry.book_page_start}–${entry.book_page_end}) क्षतिग्रस्त या असत्यापित ("${entry.verification_status}") स्थिति में है। कृपया योग्य पशु चिकित्सक से सलाह लें।`,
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

  // Try Surabhi India v0.3 cards (multilingual EN/HI/TE/TA/KN symptoms, breeds, farming, safety)
  // STRICT RULE: Never substitute reference-only cards (heritage/plant_index/bibliography) as clinical treatment for a sick animal!
  if (v03Probe && v03Probe.matches.length > 0 && healthRetrieval.status !== 'off_book_refusal') {
    const looksClinicalSickQuery =
      /(sick|ill|pain|swollen|fever|bleed|diarrh|vomit|discharge|lame|cough|worm|wound|udder|milk\s+drop|not\s+eating|off\s+feed|weak|mastitis|bloat|calv|జబ్బు|జ్వరం|వాపు|గాయం|రక్తం|పాలు\s*తగ్గ|మేత\s*తిన|बीमार|बुखार|सूजन|घाव|खून|दस्त|खाना\s*नहीं|दूध\s*कम)/i.test(
        trimmed
      );
    const eligible = v03Probe.matches.find(
      m => !looksClinicalSickQuery || !isReferenceOnlyCollection(m.card)
    );
    if (eligible && eligible.score >= 10) {
      const topCard = eligible.card;
      const chunk = v03CardToBookChunk(topCard);
      return {
        kind: 'grounded_answer',
        intent: 'HEALTH_QUESTION',
        responseLanguage: language,
        mode: 'concise',
        content: formatV03CardResponse(topCard, language),
        matchedChunks: [chunk],
        citations: resolveV03Citations(topCard),
        refusal: false,
        emergency: false,
      };
    }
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
      ? decision.citations.every(c => Boolean(c.sectionCode || c.url))
      : decision.citations.length > 0 &&
        decision.citations.every(c => Boolean(c.sectionCode || c.knowledgeId || c.url));

  const seenCits = new Set<string>();
  const dedupedCitations = decision.citations.filter(c => {
    const key = `${c.bookName}|${c.sectionCode || ''}|${c.url || ''}`;
    if (seenCits.has(key)) return false;
    seenCits.add(key);
    return true;
  });

  // POST-GENERATION SAFETY GUARD: verify confirmed male animals never leak female/calving wording
  let finalContent = decision.content;
  let postGuardPassed = true;
  if (
    multiMemory.activeCase.sex === 'male' &&
    !/(?:go\s*sanjeevani|section\s*4\.|mastitis|udder|milk\s*yield)/i.test(trimmed)
  ) {
    const strippedForCheck = finalContent.replace(/\bnot cow\b/gi, '').replace(/\bnot a cow\b/gi, '');
    if (/\b(she lies|drag her|has she recently calved|parturient paresis)\b/i.test(strippedForCheck)) {
      postGuardPassed = false;
      finalContent = finalContent
        .replace(/\bshe lies\b/gi, 'the animal lies')
        .replace(/\bdrag her\b/gi, 'drag the animal')
        .replace(/\bhas she recently calved\??/gi, 'is breathing normal?');
    }
  }

  return {
    ...decision,
    content: finalContent,
    citations: dedupedCitations,
    diagnostics: {
      executionMode: 'local_deterministic',
      priority: routedPriority,
      caseState: multiMemory.activeCase,
      caseCount: multiMemory.cases.length,
      knowledgeGaps: routedKnowledgeGaps,
      postGuardPassed,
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
