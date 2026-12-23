import { loadOrInitializePersonas } from '../src/lib/quality-lab/personas';
import { executeQualityLabEvaluation, runRegressionSuite } from '../src/lib/quality-lab/runner';
import { requestEngineeringAnalysis } from '../src/lib/quality-lab/engineering-agent';

async function main() {
  const args = process.argv.slice(2);
  const convCountArg = args.find(a => a.startsWith('--conversations='));
  const targetConversations = convCountArg ? Number(convCountArg.split('=')[1]) : 120;
  const runAnalyze = args.includes('--analyze');

  console.log('=== SURABHI AI QUALITY LAB CLI ===\n');
  const personas = loadOrInitializePersonas();
  console.log(`Saved Farmer Personas Ready: ${personas.length}`);

  const evalResult = await executeQualityLabEvaluation({
    mode: 'local_deterministic',
    targetConversations,
  });

  const { run, state } = evalResult;
  console.log(`\nRun ID: ${run.runId} (${run.mode})`);
  console.log(`Status: ${run.status}${run.stopReason ? ` — ${run.stopReason}` : ''}`);
  console.log(`Conversations Completed: ${run.completedConversations}`);
  console.log(`Total Conversation Turns: ${run.totalTurns}`);
  console.log(`Passed: ${run.passedConversations} | Failed: ${run.failedConversations} | Critical Failures: ${run.criticalFailures}`);
  console.log('Quality Scores (0-100):', JSON.stringify(run.qualityScores, null, 2));
  console.log('Failure Count By Category:', JSON.stringify(run.failureCountByCategory, null, 2));
  console.log(`\nGrouped Root Causes (${state.rootCauseGroups.length}):`);
  for (const g of state.rootCauseGroups) {
    console.log(
      ` - [${g.severity.toUpperCase()}] ${g.rootCauseKey} (${g.occurrenceCount}x across ${g.affectedConversationIds.length} convs): ${g.title}`
    );
  }

  const reg = await runRegressionSuite('local_deterministic');
  console.log(`\nPermanent Regression Suite: ${reg.passed}/${reg.total} passed, ${reg.failed} failed`);
  for (const r of reg.results) {
    console.log(` - ${r.passed ? '[PASS]' : '[FAIL]'} ${r.regressionId}: ${r.title}${r.details ? ` -> ${r.details}` : ''}`);
  }

  if (runAnalyze && state.rootCauseGroups.length > 0) {
    const proposals = requestEngineeringAnalysis();
    console.log(`\nEngineering Agent Generated ${proposals.length} Proposal(s):`);
    for (const p of proposals) {
      console.log(` - ${p.proposalId} (${p.branchName}): ${p.title}`);
      console.log(`   Affected files: ${p.affectedFiles.join(', ')}`);
      console.log(`   Trace: ${p.executionTrace}`);
    }
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
