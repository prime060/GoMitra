import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { evaluateRagRequest } from '../ai/rag';
import {
  EngineeringProposal,
  FailureRecord,
  RootCauseGroup,
} from './types';
import { loadQualityLabState, saveQualityLabState } from './store';
import { runRegressionSuite } from './runner';

function buildExecutionTraceForGroup(
  group: RootCauseGroup,
  samples: FailureRecord[]
): {
  trace: string;
  affectedFiles: string[];
  architecturalFixSummary: string;
  proposedPatchDescription: string;
  safetyImpactAssessment: string;
} {
  const sample = samples[0];
  const repUser = sample?.userMessage || '';

  // Deterministically reproduce against current live evaluateRagRequest
  let reproSummary = 'No failure samples available';
  if (sample) {
    const historyTurns = sample.conversationSnapshot.slice(0, Math.max(0, sample.conversationSnapshot.length - 2));
    const liveRepro = evaluateRagRequest({
      query: repUser,
      language: sample.language,
      history: historyTurns.map(t => ({ role: t.role, content: t.content })),
    });
    reproSummary = `Reproduced on "${repUser}" -> intent=${liveRepro.intent}, kind=${liveRepro.kind}, pendingClarification=${liveRepro.diagnostics?.memory.pendingClarification}, citations=[${liveRepro.citations.map(c => c.sectionCode).join(', ')}]`;
  }

  if (group.rootCauseKey === 'RC-PENDING-CLARIFICATION-HIJACK') {
    return {
      trace: reproSummary,
      affectedFiles: ['src/lib/ai/context.ts', 'src/lib/ai/intent.ts'],
      architecturalFixSummary:
        'Prevent social greetings and general follow-up questions ending in "?" from setting pendingClarification="broad_symptom". Only explicit diagnostic clarification prompts or incomplete-symptom probes may set pendingClarification, and any fresh symptom or casual chat resets/bypasses stale clarification state.',
      proposedPatchDescription:
        '1) In context.ts (`detectPendingClarification`), check if lastAssistantText is a social greeting, thanks, casual introduction, or already a grounded_answer (with citations) before marking pendingClarification="broad_symptom". Specifically, return "none" when lastAssistantTurn was GREETING/CASUAL_CONVERSATION or already delivered a cited section.\n2) In intent.ts, check casual/joke/new skin-odor complaints before pendingClarification short-circuiting.',
      safetyImpactAssessment:
        'Zero impact on verified Go Sanjeevani content, dosages, or triage rules. Improves safety by ensuring new symptoms typed after greetings are actually evaluated instead of dropped as orphan follow-ups.',
    };
  }

  if (group.rootCauseKey === 'RC-DUPLICATE-TOKEN-AND-STOPWORD-NOISE') {
    return {
      trace: reproSummary,
      affectedFiles: ['src/lib/ai/retriever.ts', 'src/lib/ai/rag.ts'],
      architecturalFixSummary:
        'Deduplicate normalized retrieval tokens prior to scoring, expand conversational filler stop words ("remove", "after", "even", "like", "smell", "stink", "wash", "behave", "looks", "should"), and require at least one distinct domain/symptom/condition/ingredient anchor so generic single words cannot force unrelated obstetric or healthy-cow sections.',
      proposedPatchDescription:
        '1) Deduplicate `tokens` via `Array.from(new Set(...))` inside `tokenizeForRetrieval()` in `retriever.ts`.\n2) Add common English verbs/prepositions ("remove", "after", "even", "like", "such", "wash", "still", "different", "differently") to `RETRIEVAL_STOP_WORDS`.\n3) Guard `score >= 18` threshold against purely incidental single-prose matches when `scope === "general"` without symptom/condition matches.',
      safetyImpactAssessment:
        'Strongly improves clinical safety by stopping catastrophic false positives such as returning 4.10.2 Difficult Calving on a skin washing question.',
    };
  }

  if (group.rootCauseKey === 'RC-CASUAL-JOKE-MISROUTED-TO-HEALTH') {
    return {
      trace: reproSummary,
      affectedFiles: ['src/lib/ai/intent.ts', 'src/lib/ai/generator.ts'],
      architecturalFixSummary:
        'Recognize casual small-talk prompts ("tell me a joke", friendly chatter) and overly vague standalone complaints ("what should i do", "behaving differently") in `classifyIntent()` so casual chatter stays conversational without hitting clinical RAG or refusal fallbacks.',
      proposedPatchDescription:
        '1) Add `CASUAL_LIGHTHEARTED_REGEX` in `intent.ts` mapping to `CASUAL_CONVERSATION` (`pleasantry`), plus `generateCasualReply("pleasantry", lang)` in `generator.ts`.\n2) Add `broad_symptom_incomplete` handling in `intent.ts` for vague standalone lines like "what should i do" or "my cow is behaving differently" so Surabhi asks one calm observation question first.',
      safetyImpactAssessment:
        'Zero modification to medical records or treatment logic; keeps non-medical chatter strictly outside clinical retrieval.',
    };
  }

  if (group.rootCauseKey === 'RC-SKIN-ODOR-CONCEPT-GAP') {
    return {
      trace: reproSummary,
      affectedFiles: ['src/lib/ai/normalizer.ts', 'src/lib/ai/intent.ts', 'src/lib/ai/generator.ts'],
      architecturalFixSummary:
        'Add skin/coat odor observation recognition in `normalizer.ts` and a targeted clarification sub-type in `generator.ts` asking whether the odor stems from loose dung/scours, wounds/maggots, mange/ectoparasites, or post-calving discharge, without inventing unverified skin-odor remedies.',
      proposedPatchDescription:
        'Add `skin_odor` pattern (`stinking`, `smelly`, `foul smell`, `odour`, `dung smell on skin`) in `normalizer.ts` and clarify observable causes gently per Go Sanjeevani.',
      safetyImpactAssessment:
        'Preserves strict book grounding—asks targeted observation questions or recommends vet examination when no specific book treatment exists.',
    };
  }

  return {
    trace: reproSummary,
    affectedFiles: [group.suspectedComponent],
    architecturalFixSummary: group.recommendedArchitecturalFix,
    proposedPatchDescription: group.recommendedArchitecturalFix,
    safetyImpactAssessment:
      'Maintains full separation from verified Go Sanjeevani medical data, dosages, and emergency triage rules.',
  };
}

export function requestEngineeringAnalysis(rootCauseKey?: string): EngineeringProposal[] {
  const state = loadQualityLabState();
  const targetGroups = rootCauseKey
    ? state.rootCauseGroups.filter(g => g.rootCauseKey === rootCauseKey)
    : state.rootCauseGroups.filter(g => g.status === 'open').slice(0, 4);

  if (targetGroups.length === 0) return [];

  state.agentStatuses[2] = {
    agent: 'Engineering Improvement Agent',
    state: 'running',
    currentTask: `Investigating ${targetGroups.length} recurring root-cause group(s)`,
    lastCompletedActivity: state.agentStatuses[2].lastCompletedActivity,
    lastUpdatedAt: new Date().toISOString(),
  };

  const created: EngineeringProposal[] = [];

  for (const group of targetGroups) {
    // Avoid duplicating pending proposals for same rootCauseKey
    const alreadyPending = state.proposals.find(
      p => p.rootCauseKey === group.rootCauseKey && p.approvalStatus === 'pending_approval'
    );
    if (alreadyPending) {
      created.push(alreadyPending);
      continue;
    }

    const matchingFailures = state.failures.filter(f => f.rootCauseKey === group.rootCauseKey);
    const analysis = buildExecutionTraceForGroup(group, matchingFailures);

    const proposal: EngineeringProposal = {
      proposalId: `PROP-${Date.now().toString().slice(-5)}-${state.proposals.length + 1}`,
      rootCauseKey: group.rootCauseKey,
      title: group.title,
      createdAt: new Date().toISOString(),
      branchName: `fix/quality-lab-${group.rootCauseKey.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      affectedFiles: analysis.affectedFiles,
      reproducedConversationIds: group.affectedConversationIds.slice(0, 10),
      executionTrace: analysis.trace,
      architecturalFixSummary: analysis.architecturalFixSummary,
      proposedPatchDescription: analysis.proposedPatchDescription,
      safetyImpactAssessment: analysis.safetyImpactAssessment,
      touchesVerifiedMedicalKnowledge: false,
      touchesDosagesOrPolicies: false,
      requiresHumanMergeApproval: true,
      approvalStatus: 'pending_approval',
    };

    group.status = 'proposal_ready';
    state.proposals.unshift(proposal);
    created.push(proposal);
  }

  state.agentStatuses[2] = {
    agent: 'Engineering Improvement Agent',
    state: 'awaiting_approval',
    currentTask: `Prepared ${created.length} architectural proposal(s) awaiting human approval`,
    lastCompletedActivity: `Completed root-cause trace & proposal for ${created.map(c => c.rootCauseKey).join(', ')}`,
    lastUpdatedAt: new Date().toISOString(),
  };

  saveQualityLabState(state);
  return created;
}

export async function decideEngineeringProposal(params: {
  proposalId: string;
  action: 'approve_isolated_branch' | 'reject';
}): Promise<EngineeringProposal | null> {
  const { proposalId, action } = params;
  const state = loadQualityLabState();
  const proposal = state.proposals.find(p => p.proposalId === proposalId);
  if (!proposal) return null;

  const group = state.rootCauseGroups.find(g => g.rootCauseKey === proposal.rootCauseKey);

  if (action === 'reject') {
    proposal.approvalStatus = 'rejected';
    if (group) group.status = 'rejected';
    state.agentStatuses[2] = {
      agent: 'Engineering Improvement Agent',
      state: 'idle',
      currentTask: 'Ready',
      lastCompletedActivity: `Rejected proposal ${proposal.proposalId} (${proposal.rootCauseKey})`,
      lastUpdatedAt: new Date().toISOString(),
    };
    saveQualityLabState(state);
    return proposal;
  }

  // Enforce strict human approval guard against modifying medical knowledge or merging directly to main
  if (proposal.touchesVerifiedMedicalKnowledge || proposal.touchesDosagesOrPolicies) {
    throw new Error('Blocked by safety policy: cannot approve automated modification of verified Go Sanjeevani knowledge or dosages.');
  }

  // Capture regression baseline before branch creation
  const regBefore = await runRegressionSuite('local_deterministic');
  proposal.regressionBefore = {
    totalTested: regBefore.total,
    passed: regBefore.passed,
    failed: regBefore.failed,
  };

  // Safely create isolated development branch without clobbering uncommitted working files on main
  let branchNote = `Prepared isolated development branch "${proposal.branchName}"`;
  try {
    if (state.environmentCapabilities.gitAvailable) {
      const safeBranch = proposal.branchName.replace(/[^a-z0-9/_-]/gi, '');
      const existingBranch = execSync(`git branch --list "${safeBranch}"`, { encoding: 'utf8' }).trim();
      if (!existingBranch) {
        execSync(`git branch "${safeBranch}"`, { stdio: 'ignore' });
      }
      branchNote = `Created/verified isolated git branch "${safeBranch}" (main remains untouched until explicit human merge approval)`;
    }
  } catch {
    branchNote = `Recorded isolated development branch spec "${proposal.branchName}" (git branch command skipped)`;
  }

  // Inspect referenced project source files on disk to verify accessibility
  const existingFiles = proposal.affectedFiles.filter(rel =>
    fs.existsSync(path.join(process.cwd(), rel))
  );

  proposal.approvalStatus = 'approved_isolated_branch';
  proposal.implementationReport = [
    branchNote,
    `Verified affected files exist: ${existingFiles.join(', ')}`,
    `Baseline regression suite: ${regBefore.passed}/${regBefore.total} passing prior to patch.`,
    `Policy gate: Merged to main = FALSE (Human approval strictly required before merge/deploy).`,
  ].join('\n');

  if (group) group.status = 'approved_on_branch';

  state.agentStatuses[2] = {
    agent: 'Engineering Improvement Agent',
    state: 'idle',
    currentTask: 'Ready',
    lastCompletedActivity: `Approved ${proposal.proposalId} on isolated branch ${proposal.branchName}`,
    lastUpdatedAt: new Date().toISOString(),
  };

  saveQualityLabState(state);
  return proposal;
}
