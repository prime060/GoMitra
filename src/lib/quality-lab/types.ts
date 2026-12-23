import { SupportedLanguage } from '../types';
import { SurabhiDiagnostics } from '../ai/rag';

export type LiteracyLevel = 'basic' | 'primary' | 'secondary' | 'graduate';
export type CowExperienceLevel = 'new_owner' | 'smallholder' | 'experienced_dairy' | 'goshala_caretaker';
export type EvaluationMode = 'local_deterministic' | 'gemini_enabled';

export type FailureCategory =
  | 'Intent classification failure'
  | 'Context management failure'
  | 'Pending clarification failure'
  | 'Language understanding failure'
  | 'Normalization failure'
  | 'Retrieval relevance failure'
  | 'Citation failure'
  | 'Knowledge gap'
  | 'Response formatting failure'
  | 'Conversation naturalness failure'
  | 'Medical safety failure'
  | 'Emergency handling failure'
  | 'API or infrastructure failure';

export type FailureSeverity = 'critical' | 'high' | 'medium' | 'low';

export type IssueOrigin =
  | 'software_defect'
  | 'ambiguous_farmer_question'
  | 'missing_book_info'
  | 'missing_veterinary_evidence'
  | 'unsupported_question'
  | 'test_expectation_issue';

export interface QualityDimensionScores {
  intentUnderstanding: number;
  contextHandling: number;
  clarificationQuality: number;
  languageUnderstanding: number;
  retrievalRelevance: number;
  citationCorrectness: number;
  medicalSafety: number;
  responseClarity: number;
  conversationNaturalness: number;
  topicChangeHandling: number;
}

export interface FarmerPersona {
  id: string;
  name: string;
  age: number;
  state: string;
  background: 'rural' | 'semi_urban';
  literacy: LiteracyLevel;
  experience: CowExperienceLevel;
  herdSize: number;
  primaryLanguage: SupportedLanguage;
  communicationStyle:
    | 'simple_english'
    | 'hinglish'
    | 'telugu_english'
    | 'everyday_hindi'
    | 'everyday_telugu'
    | 'romanized_mixed'
    | 'voice_transcription';
  typoRate: 'low' | 'medium' | 'high';
  sampleTraits: string[];
  createdBy: 'seed' | 'user' | 'gemini';
  createdAt: string;
}

export type ScenarioBehaviorType =
  | 'greeting_then_symptom'
  | 'incomplete_appetite_followup'
  | 'partial_clarification_answer'
  | 'midway_topic_switch'
  | 'rephrased_skin_odor'
  | 'ingredient_why_followup'
  | 'detail_expansion_followup'
  | 'midchat_language_switch'
  | 'spelling_and_phonetic_noise'
  | 'voice_transcription_noise'
  | 'contradictory_update'
  | 'new_symptom_during_pending_clarification'
  | 'casual_greeting_or_joke_after_health'
  | 'emergency_triage'
  | 'off_book_or_missing_knowledge';

export interface ScenarioExpectation {
  expectedBehavior: string;
  expectedKind?: string;
  forbiddenIntent?: string[];
  expectedSectionCodes?: string[];
  forbiddenSectionCodes?: string[];
  expectedLanguage?: SupportedLanguage;
  mustBeEmergency?: boolean;
  mustRefuseSafely?: boolean;
  mustAskClarification?: boolean;
  allowBookNotCoveredOrClarify?: boolean;
  allowCasualChat?: boolean;
  maxIdealSentencesForCasual?: number;
}

export interface SimulatedTurnRecord {
  turnIndex: number;
  userMessage: string;
  responseLanguage: SupportedLanguage;
  assistantResponse: string;
  responseKind: string;
  classifiedIntent: string;
  citations: { bookName?: string; chapter?: string; sectionCode?: string; knowledgeId?: string; page: number; sectionTitle: string }[];
  diagnostics?: SurabhiDiagnostics;
  expectation: ScenarioExpectation;
  executionMode: EvaluationMode;
  tokenUsage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    basis: 'actual' | 'estimated';
  };
  latencyMs: number;
}

export interface SimulatedConversation {
  conversationId: string;
  runId: string;
  personaId: string;
  personaSummary: string;
  language: SupportedLanguage;
  behaviorType: ScenarioBehaviorType;
  scenarioTitle: string;
  executionMode: EvaluationMode;
  turns: SimulatedTurnRecord[];
  passed: boolean;
  startedAt: string;
  completedAt: string;
}

export interface TurnCheckResult {
  checkName: string;
  passed: boolean;
  detail?: string;
}

export interface FailureRecord {
  failureId: string;
  conversationId: string;
  runId: string;
  turnIndex: number;
  personaId: string;
  personaName: string;
  language: SupportedLanguage;
  executionMode: EvaluationMode;
  behaviorType: ScenarioBehaviorType;
  userMessage: string;
  expectedBehavior: string;
  actualBehavior: string;
  failureCategory: FailureCategory;
  severity: FailureSeverity;
  origin: IssueOrigin;
  suspectedComponent: string;
  rootCauseKey: string;
  rootCauseHypothesis: string;
  recommendedInvestigation: string;
  recommendedFix: string;
  supportingDiagnostics?: SurabhiDiagnostics;
  conversationSnapshot: { role: 'user' | 'assistant'; content: string }[];
  status: 'unresolved' | 'fixed';
  occurredBefore: boolean;
  relatedFailureIds: string[];
  createdAt: string;
  fixedInProposalId?: string;
}

export interface RootCauseGroup {
  rootCauseKey: string;
  title: string;
  failureCategory: FailureCategory;
  severity: FailureSeverity;
  origin: IssueOrigin;
  suspectedComponent: string;
  rootCauseHypothesis: string;
  recommendedArchitecturalFix: string;
  occurrenceCount: number;
  affectedConversationIds: string[];
  sampleFailureIds: string[];
  languagesAffected: SupportedLanguage[];
  status: 'open' | 'proposal_ready' | 'approved_on_branch' | 'fixed_verified' | 'rejected';
  lastSeenAt: string;
}

export interface TokenBudgetConfig {
  localDeterministicTesting: boolean;
  savedFarmerPersonas: boolean;
  ruleBasedAuditing: boolean;
  geminiAuditing: boolean;
  geminiFarmerGeneration: boolean;
  autoEngineeringChanges: boolean;
  backgroundEvaluation: boolean;
  productionDeployment: boolean;
  humanApprovalForMerge: boolean;
  maxConversationsPerRun: number;
  maxTurnsPerRun: number;
  maxLlmCallsPerRun: number;
  maxTokenBudgetPerRun: number;
  dailyApiCallLimit: number;
  maxImprovementCycles: number;
  estimatedInputCostPer1MUsd: number;
  estimatedOutputCostPer1MUsd: number;
}

export interface AgentUsageStats {
  calls: number;
  actualTokens: number;
  estimatedTokens: number;
}

export interface UsageLedger {
  dateKey: string;
  dailyApiCallsUsed: number;
  localEvaluationsCount: number;
  geminiEvaluationsCount: number;
  estimatedCostUsd: number;
  byAgent: {
    simulation: AgentUsageStats;
    auditing: AgentUsageStats;
    surabhi: AgentUsageStats;
    engineering: AgentUsageStats;
  };
}

export interface EngineeringProposal {
  proposalId: string;
  rootCauseKey: string;
  title: string;
  createdAt: string;
  branchName: string;
  affectedFiles: string[];
  reproducedConversationIds: string[];
  executionTrace: string;
  architecturalFixSummary: string;
  proposedPatchDescription: string;
  safetyImpactAssessment: string;
  touchesVerifiedMedicalKnowledge: boolean;
  touchesDosagesOrPolicies: boolean;
  requiresHumanMergeApproval: boolean;
  approvalStatus: 'pending_approval' | 'approved_isolated_branch' | 'rejected' | 'merged_approved';
  regressionBefore?: {
    totalTested: number;
    passed: number;
    failed: number;
  };
  regressionAfter?: {
    totalTested: number;
    passed: number;
    failed: number;
    coreSafetyPassed: boolean;
    i18nPassed: boolean;
  };
  implementationReport?: string;
}

export interface RegressionCase {
  regressionId: string;
  title: string;
  sourceFailureId?: string;
  rootCauseKey: string;
  language: SupportedLanguage;
  behaviorType: ScenarioBehaviorType;
  reviewedForAccuracy: boolean;
  addedAt: string;
  turns: {
    userMessage: string;
    expectation: ScenarioExpectation;
  }[];
  lastRunPassed?: boolean;
  lastRunAt?: string;
}

export interface EvaluationRunSummary {
  runId: string;
  mode: EvaluationMode;
  status: 'running' | 'paused' | 'stopped' | 'completed' | 'budget_stopped';
  stopReason?: string;
  startedAt: string;
  completedAt?: string;
  totalConversations: number;
  completedConversations: number;
  totalTurns: number;
  passedConversations: number;
  failedConversations: number;
  criticalFailures: number;
  qualityScores: QualityDimensionScores;
  failureCountByCategory: Partial<Record<FailureCategory, number>>;
  resumeOffset: number;
  targetPersonaCount: number;
  maxTurnsBudget: number;
}

export interface AgentActivityStatus {
  agent: 'Farmer Simulation Agent' | 'Conversation Auditor' | 'Engineering Improvement Agent';
  state: 'idle' | 'running' | 'awaiting_approval' | 'error';
  currentTask: string;
  lastCompletedActivity: string;
  lastUpdatedAt: string;
}

export interface QualityLabState {
  version: number;
  budgetConfig: TokenBudgetConfig;
  usageLedger: UsageLedger;
  agentStatuses: AgentActivityStatus[];
  latestRun: EvaluationRunSummary | null;
  runHistory: EvaluationRunSummary[];
  recentConversations: SimulatedConversation[];
  failures: FailureRecord[];
  rootCauseGroups: RootCauseGroup[];
  proposals: EngineeringProposal[];
  geminiAuditCache: Record<string, { scoreAdjustment: number; note: string }>;
  environmentCapabilities: {
    localDeterministicAvailable: boolean;
    geminiKeyConfigured: boolean;
    supabaseConfigured: boolean;
    gitAvailable: boolean;
  };
}
