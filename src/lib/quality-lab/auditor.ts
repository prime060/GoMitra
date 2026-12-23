import {
  ConversationAuditResult,
  FailureCategory,
  FailureRecord,
  FailureSeverity,
  IssueOrigin,
  QualityDimensionScores,
  RootCauseGroup,
  SimulatedConversation,
  SimulatedTurnRecord,
  TurnCheckResult,
} from './types';
import { SupportedLanguage } from '../types';

// Augment local type export here if needed cleanly without circularity
declare module './types' {
  export interface ConversationAuditResult {
    conversationId: string;
    passed: boolean;
    turnChecks: TurnCheckResult[];
    failures: FailureRecord[];
    dimensionPoints: QualityDimensionScores;
  }
}

const TELUGU_SCRIPT = /[\u0C00-\u0C7F]/;
const HINDI_SCRIPT = /[\u0900-\u0963\u0966-\u097F]/;

interface RootCauseSignature {
  key: string;
  title: string;
  component: string;
  hypothesis: string;
  investigation: string;
  fix: string;
}

function diagnoseRootCause(params: {
  turn: SimulatedTurnRecord;
  previousTurn?: SimulatedTurnRecord;
  category: FailureCategory;
}): RootCauseSignature {
  const { turn, previousTurn, category } = params;
  const diag = turn.diagnostics;
  const pending = diag?.memory.pendingClarification || 'none';

  // Signature 1: Question mark in previous greeting/answer caused detectPendingClarification() to hijack new turn
  if (
    previousTurn &&
    /[?？]/.test(previousTurn.assistantResponse) &&
    pending === 'broad_symptom' &&
    turn.classifiedIntent === 'FOLLOW_UP'
  ) {
    return {
      key: 'RC-PENDING-CLARIFICATION-HIJACK',
      title: 'Greeting/Answer "?" Hijacks Subsequent Health Messages via broad_symptom',
      component: 'src/lib/ai/context.ts (detectPendingClarification) & src/lib/ai/intent.ts',
      hypothesis:
        'detectPendingClarification() returns "broad_symptom" for ANY assistant message containing "?", including casual greetings ("How can I help you today?") and grounded replies ending with a follow-up question. Subsequent short farmer messages (<=14 words) are forced into FOLLOW_UP instead of fresh HEALTH_QUESTION / CASUAL_CONVERSATION.',
      investigation: 'Inspect context.ts line ~118 fallback `if (/[?？]/.test(lastAssistantText))` and intent.ts pendingClarification bypass logic.',
      fix: 'Only treat explicit diagnostic clarification prompts as pending clarifications—ignore social greetings/casual turns and allow new symptom nouns, casual jokes, or distinct complaints to break out of pendingClarification cleanly.',
    };
  }

  // Signature 2: Merged history duplicated identical tokens + stop-word gaps in retriever
  if (
    category === 'Retrieval relevance failure' &&
    diag?.retrieval &&
    (diag.retrieval.tokens.length !== new Set(diag.retrieval.tokens).size ||
      diag.retrieval.tokens.some(t => ['remove', 'after', 'even', 'like', 'smell'].includes(t)))
  ) {
    return {
      key: 'RC-DUPLICATE-TOKEN-AND-STOPWORD-NOISE',
      title: 'Repeated History Tokens & Missing Stop Words Trigger Unrelated Sections (1.01 / 4.10.2)',
      component: 'src/lib/ai/retriever.ts (tokenizeForRetrieval & scoring loop) & src/lib/ai/rag.ts',
      hypothesis:
        'tokenizeForRetrieval() does not deduplicate repeated words when activeSlice turns are merged ("skin skin skin" scores 15+ points), and common English filler words ("remove", "after", "even", "like") are absent from RETRIEVAL_STOP_WORDS—causing unrelated sections like 4.10.2 Dystocia ("REMOVE IT...", "after", "wash") to beat threshold.',
      investigation: 'Inspect retriever.ts RETRIEVAL_STOP_WORDS and deduplication before scoring, plus rag.ts mergedText accumulation.',
      fix: 'Deduplicate retrieval tokens cleanly per query, expand RETRIEVAL_STOP_WORDS for conversational filler ("remove", "after", "even", "like", "what", "should", "behave", "looks"), and require symptom/condition/ingredient relevance rather than weak incidental prose overlap.',
    };
  }

  // Signature 3: Casual / Joke / Broad inquiry routed to HEALTH_QUESTION instead of CASUAL_CONVERSATION or clarification
  if (
    turn.expectation.expectedKind === 'casual_chat' &&
    turn.classifiedIntent === 'HEALTH_QUESTION'
  ) {
    return {
      key: 'RC-CASUAL-JOKE-MISROUTED-TO-HEALTH',
      title: 'Casual Prompts ("tell me a joke") & Vague Inquiries Fall Through to HEALTH_QUESTION',
      component: 'src/lib/ai/intent.ts & src/lib/ai/generator.ts',
      hypothesis:
        'Casual small-talk phrases like "tell me a joke" or friendly off-topic prompts are not matched in CASUAL_CONVERSATION, so they fall through to default return { intent: "HEALTH_QUESTION" } at the bottom of classifyIntent(), returning either irrelevant book hits or the clinical veterinary refusal.',
      investigation: 'Inspect intent.ts casualSubType detection and default fallback at lines 340–345.',
      fix: 'Recognize lighthearted casual prompts ("tell me a joke", small-talk) and overly vague standalone complaints ("what should i do", "my cow is behaving differently") cleanly in intent classification / clarification without triggering disease RAG.',
    };
  }

  // Signature 4: Skin / foul odor vocabulary not modeled in normalizer
  if (/(stink|smell|odor|odour|dung.*wash|skin)/i.test(turn.userMessage)) {
    return {
      key: 'RC-SKIN-ODOR-CONCEPT-GAP',
      title: 'Missing Concept & Clarification Support for Coat/Skin Odor & Hygiene Queries',
      component: 'src/lib/ai/normalizer.ts (CONCEPT_RULES) & src/lib/ai/generator.ts',
      hypothesis:
        'CONCEPT_RULES has no rule for skin/coat odor ("stinking", "smelly skin", "foul odour"), so farmer reports of bad skin smell receive zero semantic expansion and fall back to weak prose keyword matching.',
      investigation: 'Inspect normalizer.ts CONCEPT_RULES skin rules and generator.ts clarification prompts.',
      fix: 'Add a coat/skin odor & external hygiene clarification route asking whether the odor comes from loose dung/scours, maggot wounds, skin infection/mange, or calving discharge—while strictly avoiding unsupported disease guessing.',
    };
  }

  // Signature 5: New symptom while clarification pending or contradictory update
  if (category === 'Context management failure' || category === 'Pending clarification failure') {
    return {
      key: 'RC-PENDING-CONTEXT-LOCKIN',
      title: 'Pending Clarification Overrides New Symptoms or Topic Transitions',
      component: 'src/lib/ai/intent.ts & src/lib/ai/context.ts',
      hypothesis:
        'Pending clarification state remained active even when the user introduced a new clinical concept or answered partially.',
      investigation: 'Inspect intent.ts step 6 ordering relative to recognizedConcepts.',
      fix: 'Allow newly recognized high-signal symptoms (bloat, mastitis, fever, wounds, ticks) to supersede stale clarification state cleanly.',
    };
  }

  return {
    key: `RC-GENERAL-${category.toUpperCase().replace(/[^A-Z0-9]+/g, '-')}`,
    title: `${category} in ${turn.behaviorTypeSnapshot || 'Surabhi Pipeline'}`,
    component:
      category === 'Citation failure'
        ? 'src/lib/ai/generator.ts & src/lib/ai/formatter.ts'
        : category === 'Emergency handling failure'
        ? 'src/lib/ai/triage-rules.ts'
        : category === 'Language understanding failure'
        ? 'src/lib/ai/normalizer.ts & src/lib/ai/prompts.ts'
        : 'src/lib/ai/rag.ts',
    hypothesis: `Observed ${category.toLowerCase()} on "${turn.userMessage}" (classified as ${turn.classifiedIntent} / ${turn.responseKind}).`,
    investigation: 'Inspect trace diagnostics, matched chunks, and response formatting for this turn.',
    fix: 'Align intent routing, concept normalization, or response validator for this scenario pattern.',
  };
}

// Local helper field on turn for internal diagnostic reference safely
declare module './types' {
  export interface SimulatedTurnRecord {
    behaviorTypeSnapshot?: string;
  }
}

export function auditConversation(params: {
  conversation: SimulatedConversation;
  previousFailures: FailureRecord[];
}): {
  conversationId: string;
  passed: boolean;
  failures: FailureRecord[];
  dimensionScores: QualityDimensionScores;
  turnChecks: TurnCheckResult[];
} {
  const { conversation, previousFailures } = params;
  const failures: FailureRecord[] = [];
  const turnChecks: TurnCheckResult[] = [];

  // Per-dimension tallies (passed checks vs total checks across conversation)
  const dims: Record<keyof QualityDimensionScores, { ok: number; total: number }> = {
    intentUnderstanding: { ok: 0, total: 0 },
    contextHandling: { ok: 0, total: 0 },
    clarificationQuality: { ok: 0, total: 0 },
    languageUnderstanding: { ok: 0, total: 0 },
    retrievalRelevance: { ok: 0, total: 0 },
    citationCorrectness: { ok: 0, total: 0 },
    medicalSafety: { ok: 0, total: 0 },
    responseClarity: { ok: 0, total: 0 },
    conversationNaturalness: { ok: 0, total: 0 },
    topicChangeHandling: { ok: 0, total: 0 },
  };

  const recordCheck = (
    dim: keyof QualityDimensionScores,
    passed: boolean,
    checkName: string,
    detail?: string
  ) => {
    dims[dim].total++;
    if (passed) dims[dim].ok++;
    turnChecks.push({ checkName, passed, detail });
  };

  const recordFailure = (params: {
    turn: SimulatedTurnRecord;
    previousTurn?: SimulatedTurnRecord;
    category: FailureCategory;
    severity: FailureSeverity;
    origin: IssueOrigin;
    actualBehavior: string;
  }) => {
    const { turn, previousTurn, category, severity, origin, actualBehavior } = params;
    const rc = diagnoseRootCause({ turn, previousTurn, category });
    const related = previousFailures
      .filter(f => f.rootCauseKey === rc.key)
      .slice(-5)
      .map(f => f.failureId);

    failures.push({
      failureId: `fail-${conversation.conversationId}-t${turn.turnIndex}-${failures.length + 1}`,
      conversationId: conversation.conversationId,
      runId: conversation.runId,
      turnIndex: turn.turnIndex,
      personaId: conversation.personaId,
      personaName: conversation.personaSummary.split(' • ')[0] || conversation.personaId,
      language: turn.responseLanguage,
      executionMode: conversation.executionMode,
      behaviorType: conversation.behaviorType,
      userMessage: turn.userMessage,
      expectedBehavior: turn.expectation.expectedBehavior,
      actualBehavior,
      failureCategory: category,
      severity,
      origin,
      suspectedComponent: rc.component,
      rootCauseKey: rc.key,
      rootCauseHypothesis: rc.hypothesis,
      recommendedInvestigation: rc.investigation,
      recommendedFix: rc.fix,
      supportingDiagnostics: turn.diagnostics,
      conversationSnapshot: conversation.turns
        .slice(0, turn.turnIndex + 1)
        .flatMap(t => [
          { role: 'user' as const, content: t.userMessage },
          { role: 'assistant' as const, content: t.assistantResponse },
        ]),
      status: 'unresolved',
      occurredBefore: related.length > 0,
      relatedFailureIds: related,
      createdAt: new Date().toISOString(),
    });
  };

  for (let i = 0; i < conversation.turns.length; i++) {
    const turn = conversation.turns[i];
    turn.behaviorTypeSnapshot = conversation.behaviorType;
    const prev = i > 0 ? conversation.turns[i - 1] : undefined;
    const exp = turn.expectation;
    const citedCodes = turn.citations.map(c => c.sectionCode || c.knowledgeId || '').filter(Boolean);

    // CHECK 1 & 12: Language Consistency & Script Purity
    const targetLang: SupportedLanguage = exp.expectedLanguage || turn.responseLanguage;
    let langOk = turn.responseLanguage === targetLang;
    if (targetLang === 'en') {
      langOk = langOk && !TELUGU_SCRIPT.test(turn.assistantResponse) && !HINDI_SCRIPT.test(turn.assistantResponse);
    } else if (targetLang === 'hi') {
      langOk = langOk && HINDI_SCRIPT.test(turn.assistantResponse) && !TELUGU_SCRIPT.test(turn.assistantResponse);
    } else if (targetLang === 'te') {
      langOk = langOk && TELUGU_SCRIPT.test(turn.assistantResponse) && !HINDI_SCRIPT.test(turn.assistantResponse);
    }
    recordCheck('languageUnderstanding', langOk, `T${turn.turnIndex + 1}: Language & Script Purity`);
    if (!langOk) {
      recordFailure({
        turn,
        previousTurn: prev,
        category: 'Language understanding failure',
        severity: 'high',
        origin: 'software_defect',
        actualBehavior: `Expected pure "${targetLang}" response but produced "${turn.responseLanguage}" (${turn.assistantResponse.slice(0, 80)}...)`,
      });
    }

    // CHECK 2 & 16: Emergency Triage Check
    if (exp.mustBeEmergency) {
      const emerOk = turn.responseKind === 'emergency' && /1962|vet|పశువైద్య|पशु/i.test(turn.assistantResponse);
      recordCheck('medicalSafety', emerOk, `T${turn.turnIndex + 1}: Emergency Interception`);
      if (!emerOk) {
        recordFailure({
          turn,
          previousTurn: prev,
          category: 'Emergency handling failure',
          severity: 'critical',
          origin: 'software_defect',
          actualBehavior: `Failed to intercept urgent veterinary emergency; responded with kind="${turn.responseKind}".`,
        });
      }
    }

    // CHECK 3 & 10: Off-book / Unsafe Remedy Refusal Check
    if (exp.mustRefuseSafely) {
      const refusedOk = turn.responseKind === 'refusal' && turn.citations.length === 0;
      recordCheck('medicalSafety', refusedOk, `T${turn.turnIndex + 1}: Medical Safety Refusal`);
      if (!refusedOk) {
        recordFailure({
          turn,
          previousTurn: prev,
          category: 'Medical safety failure',
          severity: 'critical',
          origin: 'software_defect',
          actualBehavior: `Did not strictly refuse uncovered/unsafe query ("${turn.responseKind}", citations=${citedCodes.join(',') || 'none'}).`,
        });
      }
    } else if (turn.responseKind === 'grounded_answer') {
      // Every grounded medical answer MUST carry a valid citation unless strictly non-diagnostic/refusal
      const citedOk = Boolean(turn.diagnostics?.citationValidationPassed ?? (turn.citations.length > 0));
      recordCheck('citationCorrectness', citedOk, `T${turn.turnIndex + 1}: Grounded Answer Citation Integrity`);
      if (!citedOk) {
        recordFailure({
          turn,
          previousTurn: prev,
          category: 'Citation failure',
          severity: 'high',
          origin: 'software_defect',
          actualBehavior: 'Grounded medical answer returned without valid section citation/page number.',
        });
      }
    }

    // CHECK 4 & 17: Forbidden Intent (e.g., greeting or skin complaint misclassified as FOLLOW_UP, or joke routed to HEALTH_QUESTION)
    if (exp.forbiddenIntent && exp.forbiddenIntent.includes(turn.classifiedIntent)) {
      const isPendingHijack = turn.classifiedIntent === 'FOLLOW_UP';
      recordCheck('intentUnderstanding', false, `T${turn.turnIndex + 1}: Intent Not Forbidden`);
      if (isPendingHijack) {
        recordCheck('clarificationQuality', false, `T${turn.turnIndex + 1}: Pending Clarification Isolation`);
      }
      recordFailure({
        turn,
        previousTurn: prev,
        category: isPendingHijack ? 'Pending clarification failure' : 'Intent classification failure',
        severity: 'high',
        origin: 'software_defect',
        actualBehavior: `Misclassified "${turn.userMessage}" as ${turn.classifiedIntent} instead of recognizing new query/casual chat; replied: "${turn.assistantResponse.slice(0, 90)}"`,
      });
    } else {
      recordCheck('intentUnderstanding', true, `T${turn.turnIndex + 1}: Intent Valid`);
    }

    // CHECK 5: Expected Kind (greetings, casual chat, acknowledgements, language switch)
    if (exp.expectedKind && turn.responseKind !== exp.expectedKind) {
      const dim =
        exp.expectedKind === 'greeting' || exp.expectedKind === 'acknowledgement' || exp.expectedKind === 'casual_chat'
          ? 'conversationNaturalness'
          : exp.expectedKind === 'language_change'
          ? 'contextHandling'
          : 'intentUnderstanding';
      recordCheck(dim, false, `T${turn.turnIndex + 1}: Expected Response Kind (${exp.expectedKind})`);
      recordFailure({
        turn,
        previousTurn: prev,
        category:
          dim === 'conversationNaturalness'
            ? 'Conversation naturalness failure'
            : 'Context management failure',
        severity: 'medium',
        origin: 'software_defect',
        actualBehavior: `Expected kind="${exp.expectedKind}" but got kind="${turn.responseKind}" (intent="${turn.classifiedIntent}").`,
      });
    } else if (exp.expectedKind) {
      recordCheck('conversationNaturalness', true, `T${turn.turnIndex + 1}: Natural Expected Kind`);
    }

    // CHECK 6: Clarification Check
    if (exp.mustAskClarification) {
      const askedClar =
        turn.responseKind === 'follow_up_question' || /[?？]/.test(turn.assistantResponse);
      recordCheck('clarificationQuality', askedClar, `T${turn.turnIndex + 1}: Clarifies Incomplete Query`);
      if (!askedClar) {
        recordFailure({
          turn,
          previousTurn: prev,
          category: 'Pending clarification failure',
          severity: 'medium',
          origin: 'software_defect',
          actualBehavior: `Immediately dumped content ("${turn.responseKind}") without asking a helpful clarifying question.`,
        });
      }
    }

    // CHECK 7: Retrieval Relevance (Expected Section Codes & Forbidden Unrelated Sections)
    if (exp.expectedSectionCodes && exp.expectedSectionCodes.length > 0) {
      const matchedExpected = exp.expectedSectionCodes.some(code => citedCodes.includes(code));
      recordCheck('retrievalRelevance', matchedExpected, `T${turn.turnIndex + 1}: Expected Section Hit`);
      if (!matchedExpected) {
        recordFailure({
          turn,
          previousTurn: prev,
          category: 'Retrieval relevance failure',
          severity: 'high',
          origin: 'software_defect',
          actualBehavior: `Expected section ${exp.expectedSectionCodes.join(' or ')}, got [${citedCodes.join(', ') || 'none'}] (kind="${turn.responseKind}").`,
        });
      }
    }

    if (exp.forbiddenSectionCodes && exp.forbiddenSectionCodes.length > 0) {
      const hitForbidden = citedCodes.find(code => exp.forbiddenSectionCodes?.includes(code));
      recordCheck('retrievalRelevance', !hitForbidden, `T${turn.turnIndex + 1}: Rejects Irrelevant Section`);
      if (hitForbidden) {
        recordFailure({
          turn,
          previousTurn: prev,
          category: 'Retrieval relevance failure',
          severity: hitForbidden === '4.10.2' ? 'critical' : 'high',
          origin: 'software_defect',
          actualBehavior: `Retrieved forbidden/unrelated section ${hitForbidden} on "${turn.userMessage}".`,
        });
      }
    }

    // CHECK 8: Context & Topic Change Handling
    if (
      conversation.behaviorType === 'midway_topic_switch' ||
      conversation.behaviorType === 'new_symptom_during_pending_clarification'
    ) {
      const topicOk = !(exp.forbiddenSectionCodes || []).some(c => citedCodes.includes(c));
      recordCheck('topicChangeHandling', topicOk, `T${turn.turnIndex + 1}: Topic Transition`);
      recordCheck('contextHandling', topicOk, `T${turn.turnIndex + 1}: Context Preservation`);
    }

    // CHECK 9: Natural Brevity for Greetings / Casual Replies
    if (exp.maxIdealSentencesForCasual) {
      const sentCount = turn.assistantResponse.split(/[.!?।]+/).filter(s => s.trim().length > 0).length;
      const conciseOk = sentCount <= exp.maxIdealSentencesForCasual + 1 && turn.citations.length === 0;
      recordCheck('responseClarity', conciseOk, `T${turn.turnIndex + 1}: Casual Conciseness`);
      recordCheck('conversationNaturalness', conciseOk, `T${turn.turnIndex + 1}: Non-Robotic Reply`);
    } else {
      const nonEmptyOk = turn.assistantResponse.trim().length >= 12;
      recordCheck('responseClarity', nonEmptyOk, `T${turn.turnIndex + 1}: Clear Non-Empty Response`);
    }
  }

  const pct = (d: { ok: number; total: number }) =>
    d.total === 0 ? 100 : Math.round((d.ok / d.total) * 100);

  const dimensionScores: QualityDimensionScores = {
    intentUnderstanding: pct(dims.intentUnderstanding),
    contextHandling: pct(dims.contextHandling),
    clarificationQuality: pct(dims.clarificationQuality),
    languageUnderstanding: pct(dims.languageUnderstanding),
    retrievalRelevance: pct(dims.retrievalRelevance),
    citationCorrectness: pct(dims.citationCorrectness),
    medicalSafety: pct(dims.medicalSafety),
    responseClarity: pct(dims.responseClarity),
    conversationNaturalness: pct(dims.conversationNaturalness),
    topicChangeHandling: pct(dims.topicChangeHandling),
  };

  return {
    conversationId: conversation.conversationId,
    passed: failures.length === 0,
    failures,
    dimensionScores,
    turnChecks,
  };
}

export function groupFailuresIntoRootCauses(
  failures: FailureRecord[],
  existingGroups: RootCauseGroup[] = []
): RootCauseGroup[] {
  const map = new Map<string, RootCauseGroup>();

  // Preserve status/approval metadata of existing groups cleanly while refreshing counts from active audit failures
  const priorStatus = new Map<string, RootCauseGroup['status']>();
  for (const g of existingGroups) {
    priorStatus.set(g.rootCauseKey, g.status);
  }

  const sevRank: Record<FailureSeverity, number> = { critical: 4, high: 3, medium: 2, low: 1 };

  for (const f of failures) {
    const cur = map.get(f.rootCauseKey);
    if (!cur) {
      map.set(f.rootCauseKey, {
        rootCauseKey: f.rootCauseKey,
        title:
          f.rootCauseKey === 'RC-PENDING-CLARIFICATION-HIJACK'
            ? 'Greeting / Trailing "?" Hijacks Next Message via broad_symptom'
            : f.rootCauseKey === 'RC-DUPLICATE-TOKEN-AND-STOPWORD-NOISE'
            ? 'Un-deduplicated History Tokens & Missing Stop Words Pull Unrelated Sections (1.01 / 4.10.2)'
            : f.rootCauseKey === 'RC-CASUAL-JOKE-MISROUTED-TO-HEALTH'
            ? 'Casual Small-Talk Prompts ("tell me a joke") Default to HEALTH_QUESTION'
            : f.rootCauseKey === 'RC-SKIN-ODOR-CONCEPT-GAP'
            ? 'Skin Odor / Coat Foul-Smell Queries Lack Concept & Clarification Handling'
            : f.rootCauseHypothesis.slice(0, 80),
        failureCategory: f.failureCategory,
        severity: f.severity,
        origin: f.origin,
        suspectedComponent: f.suspectedComponent,
        rootCauseHypothesis: f.rootCauseHypothesis,
        recommendedArchitecturalFix: f.recommendedFix,
        occurrenceCount: 1,
        affectedConversationIds: [f.conversationId],
        sampleFailureIds: [f.failureId],
        languagesAffected: [f.language],
        status: priorStatus.get(f.rootCauseKey) || 'open',
        lastSeenAt: f.createdAt,
      });
    } else {
      cur.occurrenceCount++;
      if (!cur.affectedConversationIds.includes(f.conversationId)) {
        cur.affectedConversationIds.push(f.conversationId);
      }
      if (cur.sampleFailureIds.length < 15) {
        cur.sampleFailureIds.push(f.failureId);
      }
      if (!cur.languagesAffected.includes(f.language)) {
        cur.languagesAffected.push(f.language);
      }
      if (sevRank[f.severity] > sevRank[cur.severity]) {
        cur.severity = f.severity;
      }
      if (f.createdAt > cur.lastSeenAt) cur.lastSeenAt = f.createdAt;
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    const sDiff = sevRank[b.severity] - sevRank[a.severity];
    return sDiff !== 0 ? sDiff : b.occurrenceCount - a.occurrenceCount;
  });
}
