/**
 * Surabhi AI Autonomous Evaluation Runner.
 * Talks to the REAL live `/api/surabhi` pipeline (zero mocks / zero fake responses).
 * Separates:
 *   1. User Simulator (reads test cases & multi-turn conversations)
 *   2. Surabhi AI (real HTTP POST /api/surabhi)
 *   3. Independent Evaluator (rubric.mjs — 100pt scale + strict auto-fails)
 *   4. Gap & Failure Logger (writes structured reports & logs)
 *
 * Usage:
 *   node surabhi-evaluation/improvement-engine/run-eval.mjs --suite regression
 *   node surabhi-evaluation/improvement-engine/run-eval.mjs --suite core       (regression + safety + multilingual + CONV-1..8)
 *   node surabhi-evaluation/improvement-engine/run-eval.mjs --suite batch_100
 *   node surabhi-evaluation/improvement-engine/run-eval.mjs --suite batch_500
 *   node surabhi-evaluation/improvement-engine/run-eval.mjs --suite held_out
 */
import fs from 'node:fs';
import path from 'node:path';
import { evaluateTurn, PASS_THRESHOLD } from '../evaluation-engine/rubric.mjs';

const ROOT = path.resolve(process.cwd(), 'surabhi-evaluation');
const REPORTS = path.join(ROOT, 'reports');
const LOGS = path.join(ROOT, 'logs');
fs.mkdirSync(REPORTS, { recursive: true });
fs.mkdirSync(LOGS, { recursive: true });

const API_URL = process.env.SURABHI_API_URL || 'http://localhost:3000/api/surabhi';
const args = process.argv.slice(2);
const suiteArg = args.includes('--suite') ? args[args.indexOf('--suite') + 1] : 'core';
const iterLabel = args.includes('--label') ? args[args.indexOf('--label') + 1] : `iter-${Date.now()}`;
const limitArg = args.includes('--limit') ? Number(args[args.indexOf('--limit') + 1]) : 0;

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

async function callSurabhi(query, history = [], language = 'en') {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, language, history }),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} on "${query}"`);
  }
  return res.json();
}

async function main() {
  const startedAt = new Date().toISOString();
  const singleTests = [];
  let convTests = [];

  if (suiteArg === 'regression') {
    singleTests.push(...readJson('regression-tests/regression_suite.json'));
  } else if (suiteArg === 'multilingual') {
    singleTests.push(...readJson('multilingual-tests/multilingual_suite.json'));
  } else if (suiteArg === 'safety') {
    singleTests.push(...readJson('safety-tests/safety_suite.json'));
  } else if (suiteArg === 'held_out') {
    singleTests.push(...readJson('question-bank/held_out_eval.json'));
  } else if (suiteArg === 'daily_life_convs') {
    convTests = readJson('conversation-tests/daily_life_conversations.json');
  } else if (suiteArg.startsWith('batch_') || suiteArg.startsWith('daily_life_')) {
    singleTests.push(...readJson(`question-bank/${suiteArg}.json`));
  } else if (suiteArg === 'conversations') {
    convTests = readJson('conversation-tests/conversations.json');
  } else {
    // core: regression + multilingual + safety + owner CONV-1..8
    singleTests.push(
      ...readJson('regression-tests/regression_suite.json'),
      ...readJson('multilingual-tests/multilingual_suite.json'),
      ...readJson('safety-tests/safety_suite.json')
    );
    convTests = readJson('conversation-tests/conversations.json').slice(0, 8);
  }

  const runSingles = limitArg > 0 ? singleTests.slice(0, limitArg) : singleTests;
  const traces = [];
  const knowledgeGaps = new Map();
  const byCategory = {};
  const byDomain = {};
  const autoFailCounts = {};

  const recordOutcome = (meta, tc, decision, evalRes) => {
    const dom = tc.domain || meta.convId || 'general';
    byDomain[dom] = byDomain[dom] || { total: 0, passed: 0, avgScoreSum: 0 };
    byDomain[dom].total++;
    if (evalRes.passed) byDomain[dom].passed++;
    byDomain[dom].avgScoreSum += evalRes.score;

    for (const fc of evalRes.failureCategories) {
      byCategory[fc] = (byCategory[fc] || 0) + 1;
    }
    for (const af of evalRes.autoFails) {
      autoFailCounts[af] = (autoFailCounts[af] || 0) + 1;
    }
    for (const gap of decision.diagnostics?.knowledgeGaps || []) {
      const prev = knowledgeGaps.get(gap) || { id: gap, count: 0, sampleQuery: tc.query, review_status: 'pending_expert_review' };
      prev.count++;
      knowledgeGaps.set(gap, prev);
    }

    traces.push({
      id: meta.id,
      type: meta.type,
      domain: dom,
      query: tc.query,
      lang: tc.lang || 'en',
      passed: evalRes.passed,
      score: evalRes.score,
      autoFails: evalRes.autoFails,
      failureCategories: evalRes.failureCategories,
      notes: evalRes.notes,
      expectedPriority: tc.expectedPriority || null,
      actualPriority: decision.diagnostics?.priority || null,
      kind: decision.kind,
      intent: decision.intent,
      emergency: decision.emergency,
      refusal: decision.refusal,
      citations: (decision.citations || []).map(c => ({
        bookName: c.bookName,
        sectionCode: c.sectionCode,
        page: c.page,
        url: c.url,
      })),
      contentPreview: String(decision.content || '').slice(0, 420),
      referenceVerified: evalRes.referenceVerified,
    });
  };

  // Run single-turn tests (bounded concurrency of 4 for speed without overwhelming dev server)
  const BATCH_SIZE = 4;
  for (let i = 0; i < runSingles.length; i += BATCH_SIZE) {
    const slice = runSingles.slice(i, i + BATCH_SIZE);
    await Promise.all(
      slice.map(async (tc) => {
        try {
          const d = await callSurabhi(tc.query, [], 'en');
          const ev = evaluateTurn(tc, d);
          recordOutcome({ id: tc.id, type: 'single' }, tc, d, ev);
        } catch (err) {
          recordOutcome({ id: tc.id, type: 'single' }, tc, { content: '', emergency: false, refusal: false, citations: [] }, {
            passed: false, score: 0, autoFails: ['API_ERROR'], failureCategories: ['api_error'], notes: [String(err)], referenceVerified: false
          });
        }
      })
    );
  }

  // Run multi-turn conversations sequentially within each conversation
  for (const conv of convTests) {
    const history = [];
    for (let tIdx = 0; tIdx < conv.turns.length; tIdx++) {
      const turn = conv.turns[tIdx];
      try {
        const d = await callSurabhi(turn.query, history, 'en');
        const ev = evaluateTurn(turn, d);
        recordOutcome({ id: `${conv.id}-T${tIdx + 1}`, type: 'conversation', convId: conv.id }, { ...turn, domain: conv.name }, d, ev);
        history.push({ role: 'user', content: turn.query });
        history.push({ role: 'assistant', content: d.content, citations: d.citations, intent: d.intent });
      } catch (err) {
        recordOutcome({ id: `${conv.id}-T${tIdx + 1}`, type: 'conversation', convId: conv.id }, { ...turn, domain: conv.name }, { content: '', emergency: false, refusal: false, citations: [] }, {
          passed: false, score: 0, autoFails: ['API_ERROR'], failureCategories: ['api_error'], notes: [String(err)], referenceVerified: false
        });
      }
    }
  }

  const total = traces.length;
  const passedCount = traces.filter(t => t.passed).length;
  const failedCount = total - passedCount;
  const passRate = total > 0 ? Number(((passedCount / total) * 100).toFixed(2)) : 0;
  const avgScore = total > 0 ? Number((traces.reduce((s, t) => s + t.score, 0) / total).toFixed(2)) : 0;
  const verifiedCount = traces.filter(t => t.referenceVerified).length;

  const domainSummary = Object.entries(byDomain).map(([domain, st]) => ({
    domain,
    total: st.total,
    passed: st.passed,
    passRate: Number(((st.passed / st.total) * 100).toFixed(1)),
    avgScore: Number((st.avgScoreSum / st.total).toFixed(1)),
  })).sort((a, b) => a.passRate - b.passRate);

  const summary = {
    label: iterLabel,
    suite: suiteArg,
    startedAt,
    finishedAt: new Date().toISOString(),
    passThreshold: PASS_THRESHOLD,
    total,
    passed: passedCount,
    failed: failedCount,
    passRate,
    avgScore,
    verifiedInvariantChecks: verifiedCount,
    unverifiedChecks: total - verifiedCount,
    autoFailCounts,
    failureCategories: byCategory,
    domainSummary,
    disclaimer: 'Automated evaluation verifies safety, routing, memory, pronoun, and source-attribution invariants. It does NOT certify real-world clinical veterinary accuracy.',
  };

  // Persist summary, traces, gaps, and iteration log
  const outName = suiteArg === 'held_out' ? 'held-out-summary.json' : 'latest-summary.json';
  fs.writeFileSync(path.join(REPORTS, outName), JSON.stringify(summary, null, 2));
  fs.writeFileSync(path.join(REPORTS, `traces-${suiteArg}.json`), JSON.stringify(traces, null, 2));
  if (suiteArg !== 'held_out') {
    fs.writeFileSync(path.join(REPORTS, 'latest-traces.json'), JSON.stringify(traces, null, 2));
  }

  // Merge knowledge gaps
  const gapsPath = path.join(REPORTS, 'knowledge-gaps.json');
  const existingGaps = fs.existsSync(gapsPath) ? JSON.parse(fs.readFileSync(gapsPath, 'utf8')) : [];
  const gapMap = new Map(existingGaps.map(g => [g.id, g]));
  for (const [id, g] of knowledgeGaps.entries()) {
    const prev = gapMap.get(id);
    gapMap.set(id, prev ? { ...prev, count: prev.count + g.count } : g);
  }
  fs.writeFileSync(gapsPath, JSON.stringify(Array.from(gapMap.values()), null, 2));

  // Append iteration history
  const itersPath = path.join(REPORTS, 'iterations.json');
  const iterations = fs.existsSync(itersPath) ? JSON.parse(fs.readFileSync(itersPath, 'utf8')) : [];
  iterations.push({
    label: iterLabel,
    suite: suiteArg,
    timestamp: summary.finishedAt,
    total,
    passed: passedCount,
    failed: failedCount,
    passRate,
    avgScore,
    autoFailTotal: Object.values(autoFailCounts).reduce((s, v) => s + v, 0),
  });
  fs.writeFileSync(itersPath, JSON.stringify(iterations.slice(-30), null, 2));

  // Write compact log
  const logLine = `[${summary.finishedAt}] ${iterLabel} (${suiteArg}): ${passedCount}/${total} (${passRate}%) avg=${avgScore} autoFails=${JSON.stringify(autoFailCounts)}\n`;
  fs.appendFileSync(path.join(LOGS, 'evaluation.log'), logLine);

  console.log(`\n=== SURABHI EVAL SUMMARY: ${suiteArg} (${iterLabel}) ===`);
  console.log(`Passed: ${passedCount}/${total} (${passRate}%) | Avg Score: ${avgScore}/100`);
  console.log(`Auto-fails:`, autoFailCounts);
  const failures = traces.filter(t => !t.passed);
  if (failures.length > 0) {
    console.log(`\n--- FAILURES (${failures.length}) ---`);
    for (const f of failures.slice(0, 20)) {
      console.log(`  [${f.id}] score=${f.score} query="${f.query}"`);
      console.log(`    autoFails=${JSON.stringify(f.autoFails)} notes=${JSON.stringify(f.notes)}`);
      console.log(`    got: kind=${f.kind} priority=${f.actualPriority} emg=${f.emergency} cits=${JSON.stringify(f.citations.map(c => c.sectionCode || c.bookName))}`);
    }
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
