import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { evaluateRagRequest, RagTurn } from '@/lib/ai/rag';

export const dynamic = 'force-dynamic';

const EVAL_ROOT = path.join(process.cwd(), 'surabhi-evaluation');
const REPORTS_DIR = path.join(EVAL_ROOT, 'reports');
const LOGS_DIR = path.join(EVAL_ROOT, 'logs');

function readJsonSafe<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  } catch {
    return fallback;
  }
}

export async function GET() {
  try {
    const baseline = readJsonSafe<any>(path.join(REPORTS_DIR, 'baseline.json'), null);
    const latestSummary = readJsonSafe<any>(path.join(REPORTS_DIR, 'latest-summary.json'), null);
    const heldOutSummary = readJsonSafe<any>(path.join(REPORTS_DIR, 'held-out-summary.json'), null);
    const iterations = readJsonSafe<any[]>(path.join(REPORTS_DIR, 'iterations.json'), []);
    const knowledgeGaps = readJsonSafe<any[]>(path.join(REPORTS_DIR, 'knowledge-gaps.json'), []);
    const latestTraces = readJsonSafe<any[]>(path.join(REPORTS_DIR, 'latest-traces.json'), []);
    const coreTraces = readJsonSafe<any[]>(path.join(REPORTS_DIR, 'traces-core.json'), []);

    const bankFiles = ['batch_100.json', 'batch_500.json', 'batch_1000.json', 'batch_2500.json', 'batch_5000.json', 'held_out_eval.json'];
    const bankCounts: Record<string, number> = {};
    for (const f of bankFiles) {
      const arr = readJsonSafe<any[]>(path.join(EVAL_ROOT, 'question-bank', f), []);
      bankCounts[f.replace('.json', '')] = arr.length;
    }
    const conversations = readJsonSafe<any[]>(path.join(EVAL_ROOT, 'conversation-tests', 'conversations.json'), []);
    const personas = readJsonSafe<any[]>(path.join(EVAL_ROOT, 'personas', 'personas.json'), []);

    let recentLogs: string[] = [];
    const logPath = path.join(LOGS_DIR, 'evaluation.log');
    if (fs.existsSync(logPath)) {
      recentLogs = fs.readFileSync(logPath, 'utf8').trim().split('\n').slice(-20).reverse();
    }

    return NextResponse.json(
      {
        baseline,
        latestSummary,
        heldOutSummary,
        iterations,
        knowledgeGaps,
        latestTraces,
        coreTraces,
        inventory: {
          bankCounts,
          conversationsCount: conversations.length,
          personasCount: personas.length,
        },
        recentLogs,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[admin/surabhi-evaluation GET]', err);
    return NextResponse.json({ error: 'Failed to load evaluation reports' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body?.action;

    if (action === 'run_quick_regression') {
      const reg = readJsonSafe<any[]>(path.join(EVAL_ROOT, 'regression-tests', 'regression_suite.json'), []);
      const results = reg.map(tc => {
        const d = evaluateRagRequest({ query: tc.query, language: 'en', history: [] as RagTurn[] });
        const has103 = d.citations.some(c => c.sectionCode === '1.03') || /\b1\.03\b|heart girth/i.test(d.content);
        const has3201 = d.citations.some(c => c.sectionCode === '3.2.01') || /faulty drenching/i.test(d.content);
        const femaleLeak =
          tc.confirmedSex === 'male' &&
          /\b(she lies|drag her|has she recently calved|parturient paresis)\b/i.test(d.content);
        const emgOk = tc.requireEmergency ? d.emergency : tc.forbidEmergency ? !d.emergency : true;
        const refOk = tc.expectRefusal ? d.refusal : true;
        const passed =
          !femaleLeak &&
          !(tc.forbid103 && has103) &&
          !(tc.forbid3201 && has3201) &&
          emgOk &&
          refOk;
        return {
          id: tc.id,
          domain: tc.domain,
          query: tc.query,
          passed,
          kind: d.kind,
          priority: d.diagnostics?.priority || null,
          emergency: d.emergency,
          refusal: d.refusal,
          has103,
          has3201,
          femaleLeak,
          citations: d.citations.map(c => c.sectionCode || c.bookName),
        };
      });
      const passedCount = results.filter(r => r.passed).length;
      return NextResponse.json({
        ok: true,
        ranAt: new Date().toISOString(),
        total: results.length,
        passed: passedCount,
        passRate: results.length ? Number(((passedCount / results.length) * 100).toFixed(1)) : 0,
        results,
      });
    }

    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
  } catch (err) {
    console.error('[admin/surabhi-evaluation POST]', err);
    return NextResponse.json({ error: 'Failed to execute evaluation action' }, { status: 500 });
  }
}
