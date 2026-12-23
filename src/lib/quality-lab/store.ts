import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import {
  QualityLabState,
  RegressionCase,
  FailureRecord,
} from './types';
import { createInitialUsageLedger, getDefaultBudgetConfig, rolloverDailyLedger } from './budget';
import { loadOrInitializePersonas } from './personas';
import { isSupabaseConfigured } from '../supabase/client';

const DATA_DIR = path.join(process.cwd(), 'data', 'quality-lab');
const STATE_FILE = path.join(DATA_DIR, 'state.json');
const REGRESSIONS_FILE = path.join(DATA_DIR, 'regressions.json');

export function detectEnvironmentCapabilities(): QualityLabState['environmentCapabilities'] {
  const apiKey = process.env.GEMINI_API_KEY;
  const geminiKeyConfigured = Boolean(apiKey && !apiKey.includes('your-gemini'));

  let gitAvailable = false;
  try {
    execSync('git rev-parse --is-inside-work-tree', { stdio: 'ignore' });
    gitAvailable = true;
  } catch {
    gitAvailable = false;
  }

  return {
    localDeterministicAvailable: true,
    geminiKeyConfigured,
    supabaseConfigured: Boolean(isSupabaseConfigured),
    gitAvailable,
  };
}

export function buildSeedRegressions(): RegressionCase[] {
  const now = new Date('2026-12-18T00:00:00Z').toISOString();
  return [
    {
      regressionId: 'REG-SKIN-ODOR-001',
      title: 'Cow Skin Dung Smell Conversation (User Reported Live Failure)',
      rootCauseKey: 'RC-PENDING-CLARIFICATION-HIJACK',
      language: 'en',
      behaviorType: 'rephrased_skin_odor',
      reviewedForAccuracy: true,
      addedAt: now,
      turns: [
        {
          userMessage: 'hello',
          expectation: { expectedBehavior: 'Greeting only', expectedKind: 'greeting', expectedLanguage: 'en' },
        },
        {
          userMessage: 'my cow skin is stinking',
          expectation: {
            expectedBehavior: 'Do NOT misclassify as FOLLOW_UP after greeting',
            forbiddenIntent: ['FOLLOW_UP'],
            forbiddenSectionCodes: ['1.01', '4.10.2'],
            allowBookNotCoveredOrClarify: true,
            expectedLanguage: 'en',
          },
        },
        {
          userMessage: 'smelly skin',
          expectation: {
            expectedBehavior: 'Ask relevant skin/coat odor clarification cleanly',
            forbiddenIntent: ['FOLLOW_UP'],
            forbiddenSectionCodes: ['1.01', '4.10.2'],
            allowBookNotCoveredOrClarify: true,
            expectedLanguage: 'en',
          },
        },
        {
          userMessage: 'how to remove smell from cow skin',
          expectation: {
            expectedBehavior: 'Do NOT match 1.01 Healthy Cow via repeated "skin" token',
            forbiddenSectionCodes: ['1.01', '4.10.2'],
            allowBookNotCoveredOrClarify: true,
            expectedLanguage: 'en',
          },
        },
        {
          userMessage: 'it smells like dung even after wash',
          expectation: {
            expectedBehavior: 'NEVER retrieve 4.10.2 Difficult Calving on "remove/after/wash"',
            forbiddenSectionCodes: ['4.10.2', '1.01'],
            allowBookNotCoveredOrClarify: true,
            expectedLanguage: 'en',
          },
        },
      ],
    },
    {
      regressionId: 'REG-PODUGU-FOLLOWUP-002',
      title: 'Greeting -> Casual Intro -> Podugu Vaapu -> Aloe Turmeric Lime Follow-Up',
      rootCauseKey: 'RC-SOURCE-ANCHORED-FOLLOWUP',
      language: 'en',
      behaviorType: 'ingredient_why_followup',
      reviewedForAccuracy: true,
      addedAt: now,
      turns: [
        {
          userMessage: 'hi',
          expectation: { expectedBehavior: 'Greeting without RAG', expectedKind: 'greeting', expectedLanguage: 'en' },
        },
        {
          userMessage: 'tell me more about you',
          expectation: { expectedBehavior: 'Introduce Surabhi', expectedKind: 'casual_chat', expectedLanguage: 'en' },
        },
        {
          userMessage: 'podugu vaapu',
          expectation: { expectedBehavior: 'Resolve to 4.13.6 Acute Mastitis', expectedSectionCodes: ['4.13.6'], expectedLanguage: 'en' },
        },
        {
          userMessage: 'what if i try with Alovera and turmeric and lime mixture and apply it',
          expectation: {
            expectedBehavior: 'Stay anchored to 4.13.6 mastitis paste — do not switch to 2.4.2 calf navel',
            expectedSectionCodes: ['4.13.6'],
            forbiddenSectionCodes: ['2.4.2'],
            expectedLanguage: 'en',
          },
        },
      ],
    },
    {
      regressionId: 'REG-CASUAL-JOKE-003',
      title: 'Casual Joke Request After Health Chat',
      rootCauseKey: 'RC-CASUAL-JOKE-MISROUTED-TO-HEALTH',
      language: 'en',
      behaviorType: 'midway_topic_switch',
      reviewedForAccuracy: true,
      addedAt: now,
      turns: [
        {
          userMessage: 'my cow has bloat',
          expectation: { expectedBehavior: 'Resolve 3.1.09 bloat', expectedSectionCodes: ['3.1.09'], expectedLanguage: 'en' },
        },
        {
          userMessage: 'tell me a joke',
          expectation: {
            expectedBehavior: 'Respond lightheartedly as casual chat without disease RAG or medical refusal',
            expectedKind: 'casual_chat',
            forbiddenIntent: ['HEALTH_QUESTION'],
            forbiddenSectionCodes: ['1.01', '3.1.09', '4.10.2'],
            expectedLanguage: 'en',
          },
        },
      ],
    },
  ];
}

export function loadOrInitializeRegressions(): RegressionCase[] {
  try {
    if (fs.existsSync(REGRESSIONS_FILE)) {
      const raw = fs.readFileSync(REGRESSIONS_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed as RegressionCase[];
    }
  } catch {
    // fallback to seed
  }
  const seeded = buildSeedRegressions();
  saveRegressions(seeded);
  return seeded;
}

export function saveRegressions(cases: RegressionCase[]): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(REGRESSIONS_FILE, JSON.stringify(cases, null, 2), 'utf8');
}

export function promoteFailuresToRegressions(failures: FailureRecord[]): number {
  const existing = loadOrInitializeRegressions();
  const existingKeys = new Set(existing.map(r => `${r.rootCauseKey}::${r.language}`));
  let added = 0;

  for (const f of failures) {
    if (f.origin !== 'software_defect') continue;
    const dedupKey = `${f.rootCauseKey}::${f.language}`;
    if (existingKeys.has(dedupKey)) continue;
    existingKeys.add(dedupKey);

    const turns = [];
    for (let i = 0; i < f.conversationSnapshot.length; i += 2) {
      const u = f.conversationSnapshot[i];
      if (!u) continue;
      const isLast = i + 2 >= f.conversationSnapshot.length;
      turns.push({
        userMessage: u.content,
        expectation: isLast
          ? {
              expectedBehavior: f.expectedBehavior,
              expectedLanguage: f.language,
              allowBookNotCoveredOrClarify: true,
            }
          : {
              expectedBehavior: 'Prior conversational turn',
              expectedLanguage: f.language,
              allowBookNotCoveredOrClarify: true,
            },
      });
    }

    existing.push({
      regressionId: `REG-AUTO-${existing.length + 1}`,
      title: `${f.failureCategory}: ${f.userMessage.slice(0, 48)}`,
      sourceFailureId: f.failureId,
      rootCauseKey: f.rootCauseKey,
      language: f.language,
      behaviorType: f.behaviorType,
      reviewedForAccuracy: false, // Requires explicit review before treated as golden expectation
      addedAt: new Date().toISOString(),
      turns,
    });
    added++;
  }

  if (added > 0) saveRegressions(existing);
  return added;
}

export function loadQualityLabState(): QualityLabState {
  loadOrInitializePersonas();
  loadOrInitializeRegressions();
  const envCaps = detectEnvironmentCapabilities();

  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, 'utf8');
      const parsed = JSON.parse(raw) as QualityLabState;
      return {
        ...parsed,
        usageLedger: rolloverDailyLedger(parsed.usageLedger || createInitialUsageLedger()),
        environmentCapabilities: envCaps,
      };
    }
  } catch {
    // rebuild initial state cleanly
  }

  const now = new Date().toISOString();
  const initial: QualityLabState = {
    version: 1,
    budgetConfig: getDefaultBudgetConfig(),
    usageLedger: createInitialUsageLedger(),
    agentStatuses: [
      {
        agent: 'Farmer Simulation Agent',
        state: 'idle',
        currentTask: 'Ready (100 Indian farmer personas saved locally)',
        lastCompletedActivity: 'Initialized 100 reusable Indian farmer personas across EN/HI/TE/Hinglish/Telglish',
        lastUpdatedAt: now,
      },
      {
        agent: 'Conversation Auditor',
        state: 'idle',
        currentTask: 'Ready (rule-based diagnostic auditing ON; Gemini auditing OFF)',
        lastCompletedActivity: 'Waiting for evaluation run',
        lastUpdatedAt: now,
      },
      {
        agent: 'Engineering Improvement Agent',
        state: 'idle',
        currentTask: 'Inactive until confirmed recurring defects are submitted for analysis',
        lastCompletedActivity: 'Standing by with human merge approval enforced',
        lastUpdatedAt: now,
      },
    ],
    latestRun: null,
    runHistory: [],
    recentConversations: [],
    failures: [],
    rootCauseGroups: [],
    proposals: [],
    geminiAuditCache: {},
    environmentCapabilities: envCaps,
  };

  saveQualityLabState(initial);
  return initial;
}

export function saveQualityLabState(state: QualityLabState): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
}
