import { EvaluationMode, TokenBudgetConfig, UsageLedger } from './types';

export function getDefaultBudgetConfig(): TokenBudgetConfig {
  return {
    localDeterministicTesting: true,
    savedFarmerPersonas: true,
    ruleBasedAuditing: true,
    geminiAuditing: false,
    geminiFarmerGeneration: false,
    autoEngineeringChanges: false,
    backgroundEvaluation: false,
    productionDeployment: false,
    humanApprovalForMerge: true,
    maxConversationsPerRun: 120,
    maxTurnsPerRun: 550,
    maxLlmCallsPerRun: 25,
    maxTokenBudgetPerRun: 35000,
    dailyApiCallLimit: 50,
    maxImprovementCycles: 3,
    estimatedInputCostPer1MUsd: 0.075,
    estimatedOutputCostPer1MUsd: 0.3,
  };
}

export function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createInitialUsageLedger(): UsageLedger {
  return {
    dateKey: getTodayDateKey(),
    dailyApiCallsUsed: 0,
    localEvaluationsCount: 0,
    geminiEvaluationsCount: 0,
    estimatedCostUsd: 0,
    byAgent: {
      simulation: { calls: 0, actualTokens: 0, estimatedTokens: 0 },
      auditing: { calls: 0, actualTokens: 0, estimatedTokens: 0 },
      surabhi: { calls: 0, actualTokens: 0, estimatedTokens: 0 },
      engineering: { calls: 0, actualTokens: 0, estimatedTokens: 0 },
    },
  };
}

export function rolloverDailyLedger(ledger: UsageLedger): UsageLedger {
  const today = getTodayDateKey();
  if (ledger.dateKey === today) return ledger;
  return {
    ...ledger,
    dateKey: today,
    dailyApiCallsUsed: 0,
  };
}

export function estimateRunConsumption(params: {
  mode: EvaluationMode;
  targetConversations: number;
  avgTurnsPerConversation: number;
  budgetConfig: TokenBudgetConfig;
}): {
  estimatedLlmCalls: number;
  estimatedTokens: number;
  estimatedCostUsd: number;
  requiresLargeRunWarning: boolean;
  warningMessage: string | null;
} {
  const { mode, targetConversations, avgTurnsPerConversation, budgetConfig } = params;
  const estTurns = targetConversations * avgTurnsPerConversation;

  if (mode === 'local_deterministic') {
    return {
      estimatedLlmCalls: 0,
      estimatedTokens: 0,
      estimatedCostUsd: 0,
      requiresLargeRunWarning: false,
      warningMessage: null,
    };
  }

  // Only health/book grounded turns invoke Gemini in Surabhi (~45% of turns); optional LLM audit/sim add calls if toggled
  let estimatedLlmCalls = Math.ceil(estTurns * 0.45);
  if (budgetConfig.geminiAuditing) estimatedLlmCalls += targetConversations;
  if (budgetConfig.geminiFarmerGeneration) estimatedLlmCalls += Math.ceil(targetConversations * 0.5);

  const avgTokensPerCall = 750;
  const estimatedTokens = estimatedLlmCalls * avgTokensPerCall;
  const estimatedCostUsd =
    Number(
      (
        (estimatedTokens * 0.7 * budgetConfig.estimatedInputCostPer1MUsd +
          estimatedTokens * 0.3 * budgetConfig.estimatedOutputCostPer1MUsd) /
        1_000_000
      ).toFixed(4)
    ) || 0;

  const requiresLargeRunWarning = estimatedLlmCalls > 15 || estimatedTokens > 12000;
  const warningMessage = requiresLargeRunWarning
    ? `Large Gemini-enabled run estimated at ~${estimatedLlmCalls} API calls (~${estimatedTokens.toLocaleString()} tokens, est. $${estimatedCostUsd.toFixed(4)}). Caps apply automatically at ${budgetConfig.maxLlmCallsPerRun} calls / ${budgetConfig.maxTokenBudgetPerRun.toLocaleString()} tokens.`
    : null;

  return {
    estimatedLlmCalls,
    estimatedTokens,
    estimatedCostUsd,
    requiresLargeRunWarning,
    warningMessage,
  };
}

export function canConsumeLlmBudget(params: {
  runCallsUsed: number;
  runTokensUsed: number;
  ledger: UsageLedger;
  config: TokenBudgetConfig;
}): { allowed: boolean; reason?: string } {
  const { runCallsUsed, runTokensUsed, ledger, config } = params;
  if (runCallsUsed >= config.maxLlmCallsPerRun) {
    return { allowed: false, reason: `Run LLM call limit reached (${config.maxLlmCallsPerRun})` };
  }
  if (runTokensUsed >= config.maxTokenBudgetPerRun) {
    return { allowed: false, reason: `Run token budget reached (${config.maxTokenBudgetPerRun})` };
  }
  if (ledger.dailyApiCallsUsed >= config.dailyApiCallLimit) {
    return { allowed: false, reason: `Daily API call limit reached (${config.dailyApiCallLimit})` };
  }
  return { allowed: true };
}
