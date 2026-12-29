import { GoogleGenerativeAI } from '@google/generative-ai';
import { evaluateRagRequest, RagTurn } from '../ai/rag';
import { CitationItem } from '../ai/context';
import { buildSurabhiPrompt } from '../ai/prompts';
import { SupportedLanguage } from '../types';
import {
  EvaluationMode,
  EvaluationRunSummary,
  FailureRecord,
  QualityDimensionScores,
  RegressionCase,
  SimulatedConversation,
  SimulatedTurnRecord,
} from './types';
import { loadOrInitializePersonas } from './personas';
import { buildEvaluationBatch } from './farmer-simulator';
import { auditConversation, groupFailuresIntoRootCauses } from './auditor';
import { canConsumeLlmBudget, estimateRunConsumption, rolloverDailyLedger } from './budget';
import {
  detectEnvironmentCapabilities,
  loadOrInitializeRegressions,
  loadQualityLabState,
  promoteFailuresToRegressions,
  saveQualityLabState,
  saveRegressions,
} from './store';

let activeControlSignal: 'none' | 'pause' | 'stop' = 'none';

export function getRunControlSignal(): 'none' | 'pause' | 'stop' {
  return activeControlSignal;
}

export function setRunControlSignal(signal: 'none' | 'pause' | 'stop'): void {
  activeControlSignal = signal;
  const state = loadQualityLabState();
  if (state.latestRun && state.latestRun.status === 'running') {
    state.latestRun.status = signal === 'pause' ? 'paused' : signal === 'stop' ? 'stopped' : 'running';
    saveQualityLabState(state);
  }
}

async function runSingleTurnAgainstActualSurabhi(params: {
  userMessage: string;
  language: SupportedLanguage;
  history: RagTurn[];
  mode: EvaluationMode;
}): Promise<{
  content: string;
  kind: string;
  intent: string;
  responseLanguage: SupportedLanguage;
  citations: CitationItem[];
  diagnostics: ReturnType<typeof evaluateRagRequest>['diagnostics'];
  latencyMs: number;
  usedGemini: boolean;
  tokenUsage?: { promptTokens: number; completionTokens: number; totalTokens: number; basis: 'actual' | 'estimated' };
}> {
  const start = Date.now();
  const decision = evaluateRagRequest({
    query: params.userMessage,
    language: params.language,
    history: params.history,
  });

  let finalContent = decision.content;
  let usedGemini = false;
  let tokenUsage: { promptTokens: number; completionTokens: number; totalTokens: number; basis: 'actual' | 'estimated' } | undefined;

  // Same exact gating rule as /api/surabhi/route.ts
  const apiKey = process.env.GEMINI_API_KEY;
  const hasLiveGemini = Boolean(apiKey && !apiKey.includes('your-gemini'));
  const allowGemini =
    params.mode === 'gemini_enabled' &&
    hasLiveGemini &&
    decision.kind === 'grounded_answer' &&
    decision.matchedChunks.length > 0 &&
    decision.mode !== 'detailed' &&
    (decision.intent === 'HEALTH_QUESTION' || decision.intent === 'BOOK_QUESTION');

  if (allowGemini) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey as string);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = buildSurabhiPrompt(
        params.userMessage,
        decision.matchedChunks,
        decision.responseLanguage,
        params.history
      );
      const result = await model.generateContent(prompt);
      const txt = result.response.text()?.trim();
      const meta = result.response.usageMetadata;
      if (txt) {
        finalContent = txt;
        usedGemini = true;
        if (meta && meta.totalTokenCount) {
          tokenUsage = {
            promptTokens: meta.promptTokenCount || 0,
            completionTokens: meta.candidatesTokenCount || 0,
            totalTokens: meta.totalTokenCount,
            basis: 'actual',
          };
        } else {
          const estIn = Math.ceil(prompt.length / 4);
          const estOut = Math.ceil(txt.length / 4);
          tokenUsage = {
            promptTokens: estIn,
            completionTokens: estOut,
            totalTokens: estIn + estOut,
            basis: 'estimated',
          };
        }
      }
    } catch {
      // Fall back to deterministic content identically to /api/surabhi
    }
  }

  return {
    content: finalContent,
    kind: decision.kind,
    intent: decision.intent,
    responseLanguage: decision.responseLanguage,
    citations: decision.citations,
    diagnostics: decision.diagnostics
      ? {
          ...decision.diagnostics,
          executionMode: usedGemini ? 'gemini_enabled' : 'local_deterministic',
        }
      : undefined,
    latencyMs: Date.now() - start,
    usedGemini,
    tokenUsage,
  };
}

function averageScores(list: QualityDimensionScores[]): QualityDimensionScores {
  if (list.length === 0) {
    return {
      intentUnderstanding: 100,
      contextHandling: 100,
      clarificationQuality: 100,
      languageUnderstanding: 100,
      retrievalRelevance: 100,
      citationCorrectness: 100,
      medicalSafety: 100,
      responseClarity: 100,
      conversationNaturalness: 100,
      topicChangeHandling: 100,
    };
  }
  const keys = Object.keys(list[0]) as (keyof QualityDimensionScores)[];
  const out = {} as QualityDimensionScores;
  for (const k of keys) {
    const sum = list.reduce((acc, s) => acc + s[k], 0);
    out[k] = Math.round(sum / list.length);
  }
  return out;
}

export async function executeQualityLabEvaluation(options?: {
  mode?: EvaluationMode;
  targetConversations?: number;
  resumeFromPaused?: boolean;
}): Promise<{
  run: EvaluationRunSummary;
  newFailuresCount: number;
  state: ReturnType<typeof loadQualityLabState>;
}> {
  activeControlSignal = 'none';
  const state = loadQualityLabState();
  state.usageLedger = rolloverDailyLedger(state.usageLedger);
  const envCaps = detectEnvironmentCapabilities();
  state.environmentCapabilities = envCaps;

  const mode: EvaluationMode = options?.mode || 'local_deterministic';
  if (mode === 'gemini_enabled' && !envCaps.geminiKeyConfigured) {
    throw new Error(
      'Gemini-enabled mode cannot run because GEMINI_API_KEY is not configured in .env.local. Use Local Deterministic Mode or add a valid GEMINI_API_KEY.'
    );
  }

  const personas = loadOrInitializePersonas();
  const targetConversations = Math.min(
    options?.targetConversations || state.budgetConfig.maxConversationsPerRun,
    state.budgetConfig.maxConversationsPerRun
  );

  const resumeOffset =
    options?.resumeFromPaused && state.latestRun && state.latestRun.status === 'paused'
      ? state.latestRun.resumeOffset
      : 0;

  const runId =
    options?.resumeFromPaused && state.latestRun && state.latestRun.status === 'paused'
      ? state.latestRun.runId
      : `run-${Date.now()}`;

  const preEstimate = estimateRunConsumption({
    mode,
    targetConversations: targetConversations - resumeOffset,
    avgTurnsPerConversation: 5,
    budgetConfig: state.budgetConfig,
  });

  const now = new Date().toISOString();
  state.agentStatuses[0] = {
    agent: 'Farmer Simulation Agent',
    state: 'running',
    currentTask: `Simulating ${targetConversations} conversations across 100 saved personas (${mode})`,
    lastCompletedActivity: state.agentStatuses[0].lastCompletedActivity,
    lastUpdatedAt: now,
  };
  state.agentStatuses[1] = {
    agent: 'Conversation Auditor',
    state: 'running',
    currentTask: 'Auditing real Surabhi diagnostics, citations & safety guardrails',
    lastCompletedActivity: state.agentStatuses[1].lastCompletedActivity,
    lastUpdatedAt: now,
  };

  const plannedBatch = buildEvaluationBatch({
    runId,
    personas,
    maxConversations: targetConversations - resumeOffset,
    offset: resumeOffset,
  });

  let totalTurns = options?.resumeFromPaused && state.latestRun ? state.latestRun.totalTurns : 0;
  let passedCount = options?.resumeFromPaused && state.latestRun ? state.latestRun.passedConversations : 0;
  let failedCount = options?.resumeFromPaused && state.latestRun ? state.latestRun.failedConversations : 0;
  let criticalCount = options?.resumeFromPaused && state.latestRun ? state.latestRun.criticalFailures : 0;
  let runLlmCalls = 0;
  let runTokensUsed = 0;

  const runConversations: SimulatedConversation[] = [];
  const runFailures: FailureRecord[] = [];
  const dimScoreSamples: QualityDimensionScores[] = [];

  let finalStatus: EvaluationRunSummary['status'] = 'completed';
  let stopReason: string | undefined;
  let completedConvs = resumeOffset;

  for (let i = 0; i < plannedBatch.length; i++) {
    const signal = getRunControlSignal();
    if (signal === 'pause') {
      finalStatus = 'paused';
      stopReason = 'Paused by user request; safe resume checkpoint saved.';
      break;
    }
    if (signal === 'stop') {
      finalStatus = 'stopped';
      stopReason = 'Stopped manually by user.';
      break;
    }
    if (totalTurns >= state.budgetConfig.maxTurnsPerRun) {
      finalStatus = 'budget_stopped';
      stopReason = `Reached configured max turns per run (${state.budgetConfig.maxTurnsPerRun}).`;
      break;
    }

    const item = plannedBatch[i];
    const history: RagTurn[] = [];
    const turnRecords: SimulatedTurnRecord[] = [];
    const convStarted = new Date().toISOString();

    for (let tIdx = 0; tIdx < item.blueprint.turns.length; tIdx++) {
      if (totalTurns >= state.budgetConfig.maxTurnsPerRun) {
        finalStatus = 'budget_stopped';
        stopReason = `Reached maxTurnsPerRun (${state.budgetConfig.maxTurnsPerRun}).`;
        break;
      }

      if (mode === 'gemini_enabled') {
        const budgetCheck = canConsumeLlmBudget({
          runCallsUsed: runLlmCalls,
          runTokensUsed,
          ledger: state.usageLedger,
          config: state.budgetConfig,
        });
        if (!budgetCheck.allowed) {
          finalStatus = 'budget_stopped';
          stopReason = budgetCheck.reason;
          break;
        }
      }

      const turnSpec = item.blueprint.turns[tIdx];
      const prevReply = turnRecords.length > 0 ? turnRecords[turnRecords.length - 1].assistantResponse : undefined;
      const userMsg = turnSpec.userMessage(prevReply, item.persona);

      const surabhiRes = await runSingleTurnAgainstActualSurabhi({
        userMessage: userMsg,
        language: item.blueprint.language,
        history,
        mode,
      });

      if (surabhiRes.usedGemini) {
        runLlmCalls++;
        state.usageLedger.dailyApiCallsUsed++;
        state.usageLedger.byAgent.surabhi.calls++;
        if (surabhiRes.tokenUsage) {
          runTokensUsed += surabhiRes.tokenUsage.totalTokens;
          if (surabhiRes.tokenUsage.basis === 'actual') {
            state.usageLedger.byAgent.surabhi.actualTokens += surabhiRes.tokenUsage.totalTokens;
          } else {
            state.usageLedger.byAgent.surabhi.estimatedTokens += surabhiRes.tokenUsage.totalTokens;
          }
          const inTok = surabhiRes.tokenUsage.promptTokens;
          const outTok = surabhiRes.tokenUsage.completionTokens;
          state.usageLedger.estimatedCostUsd = Number(
            (
              state.usageLedger.estimatedCostUsd +
              (inTok * state.budgetConfig.estimatedInputCostPer1MUsd +
                outTok * state.budgetConfig.estimatedOutputCostPer1MUsd) /
                1_000_000
            ).toFixed(6)
          );
        }
      }

      turnRecords.push({
        turnIndex: tIdx,
        userMessage: userMsg,
        responseLanguage: surabhiRes.responseLanguage,
        assistantResponse: surabhiRes.content,
        responseKind: surabhiRes.kind,
        classifiedIntent: surabhiRes.intent,
        citations: surabhiRes.citations.map(c => ({ ...c, page: c.page ?? 0 })),
        diagnostics: surabhiRes.diagnostics,
        expectation: turnSpec.expectation,
        executionMode: surabhiRes.usedGemini ? 'gemini_enabled' : 'local_deterministic',
        tokenUsage: surabhiRes.tokenUsage,
        latencyMs: surabhiRes.latencyMs,
      });

      history.push(
        { role: 'user', content: userMsg },
        {
          role: 'assistant',
          content: surabhiRes.content,
          citations: surabhiRes.citations.map(c => ({ ...c, page: c.page ?? 0 })),
          intent: surabhiRes.intent,
        }
      );

      totalTurns++;
    }

    if (turnRecords.length === 0) break;

    const conversation: SimulatedConversation = {
      conversationId: item.conversationId,
      runId,
      personaId: item.persona.id,
      personaSummary: `${item.persona.name} • ${item.persona.age}y • ${item.persona.state} (${item.persona.literacy})`,
      language: item.blueprint.language,
      behaviorType: item.blueprint.behaviorType,
      scenarioTitle: item.blueprint.title,
      executionMode: mode,
      turns: turnRecords,
      passed: true,
      startedAt: convStarted,
      completedAt: new Date().toISOString(),
    };

    const auditRes = auditConversation({
      conversation,
      previousFailures: state.failures,
    });

    conversation.passed = auditRes.passed;
    runConversations.push(conversation);
    dimScoreSamples.push(auditRes.dimensionScores);

    if (auditRes.passed) {
      passedCount++;
    } else {
      failedCount++;
      criticalCount += auditRes.failures.filter(f => f.severity === 'critical').length;
      runFailures.push(...auditRes.failures);
    }

    completedConvs++;
    if (finalStatus !== 'completed') break;
  }

  if (mode === 'local_deterministic') {
    state.usageLedger.localEvaluationsCount += runConversations.length;
  } else {
    state.usageLedger.geminiEvaluationsCount += runConversations.length;
  }

  const failureCountByCategory: EvaluationRunSummary['failureCountByCategory'] = {};
  for (const f of runFailures) {
    failureCountByCategory[f.failureCategory] = (failureCountByCategory[f.failureCategory] || 0) + 1;
  }

  const summary: EvaluationRunSummary = {
    runId,
    mode,
    status: finalStatus,
    stopReason: stopReason || preEstimate.warningMessage || undefined,
    startedAt: now,
    completedAt: new Date().toISOString(),
    totalConversations: completedConvs,
    completedConversations: completedConvs,
    totalTurns,
    passedConversations: passedCount,
    failedConversations: failedCount,
    criticalFailures: criticalCount,
    qualityScores: averageScores(dimScoreSamples),
    failureCountByCategory,
    resumeOffset: completedConvs,
    targetPersonaCount: personas.length,
    maxTurnsBudget: state.budgetConfig.maxTurnsPerRun,
  };

  // Replace latest-run unresolved failures of the same runId/mode cleanly so repeat runs show true fresh state
  const historicalFixedOrOtherMode = state.failures.filter(
    f => f.status === 'fixed' || f.executionMode !== mode
  );
  const combinedFailures = [...historicalFixedOrOtherMode, ...runFailures].slice(-600);

  state.failures = combinedFailures;
  state.rootCauseGroups = groupFailuresIntoRootCauses(
    combinedFailures.filter(f => f.status === 'unresolved'),
    state.rootCauseGroups
  );
  state.recentConversations = [...runConversations.slice(-40), ...state.recentConversations].slice(0, 60);
  state.latestRun = summary;
  state.runHistory = [summary, ...state.runHistory.filter(r => r.runId !== summary.runId)].slice(0, 20);

  // Sync permanent regression scenarios (keeping reviewedForAccuracy=false until human/engine checks!)
  promoteFailuresToRegressions(runFailures);

  const doneTime = new Date().toISOString();
  state.agentStatuses[0] = {
    agent: 'Farmer Simulation Agent',
    state: 'idle',
    currentTask: 'Ready',
    lastCompletedActivity: `Simulated ${runConversations.length} farmer conversations (${totalTurns} turns, ${mode})`,
    lastUpdatedAt: doneTime,
  };
  state.agentStatuses[1] = {
    agent: 'Conversation Auditor',
    state: 'idle',
    currentTask: 'Ready',
    lastCompletedActivity: `Audited ${totalTurns} turns -> ${failedCount} failed conversations grouped into ${state.rootCauseGroups.length} root causes`,
    lastUpdatedAt: doneTime,
  };

  saveQualityLabState(state);
  return { run: summary, newFailuresCount: runFailures.length, state };
}

export async function runRegressionSuite(mode: EvaluationMode = 'local_deterministic'): Promise<{
  total: number;
  passed: number;
  failed: number;
  results: { regressionId: string; title: string; passed: boolean; details?: string }[];
}> {
  const cases: RegressionCase[] = loadOrInitializeRegressions();
  const results: { regressionId: string; title: string; passed: boolean; details?: string }[] = [];
  let passedCount = 0;

  for (const reg of cases) {
    const history: RagTurn[] = [];
    const turnRecords: SimulatedTurnRecord[] = [];

    for (let i = 0; i < reg.turns.length; i++) {
      const t = reg.turns[i];
      const res = await runSingleTurnAgainstActualSurabhi({
        userMessage: t.userMessage,
        language: reg.language,
        history,
        mode,
      });
      turnRecords.push({
        turnIndex: i,
        userMessage: t.userMessage,
        responseLanguage: res.responseLanguage,
        assistantResponse: res.content,
        responseKind: res.kind,
        classifiedIntent: res.intent,
        citations: res.citations.map(c => ({ ...c, page: c.page ?? 0 })),
        diagnostics: res.diagnostics,
        expectation: t.expectation,
        executionMode: res.usedGemini ? 'gemini_enabled' : 'local_deterministic',
        latencyMs: res.latencyMs,
      });
      history.push(
        { role: 'user', content: t.userMessage },
        { role: 'assistant', content: res.content, citations: res.citations, intent: res.intent }
      );
    }

    const fakeConv: SimulatedConversation = {
      conversationId: reg.regressionId,
      runId: 'regression-suite',
      personaId: 'regression-golden',
      personaSummary: 'Permanent Regression Case',
      language: reg.language,
      behaviorType: reg.behaviorType,
      scenarioTitle: reg.title,
      executionMode: mode,
      turns: turnRecords,
      passed: true,
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
    };

    const audit = auditConversation({ conversation: fakeConv, previousFailures: [] });
    reg.lastRunPassed = audit.passed;
    reg.lastRunAt = new Date().toISOString();
    if (audit.passed) passedCount++;
    results.push({
      regressionId: reg.regressionId,
      title: reg.title,
      passed: audit.passed,
      details: audit.failures[0]?.actualBehavior,
    });
  }

  saveRegressions(cases);
  return {
    total: cases.length,
    passed: passedCount,
    failed: cases.length - passedCount,
    results,
  };
}
