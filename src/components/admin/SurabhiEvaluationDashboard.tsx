'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  ArrowLeft,
  RefreshCw,
  Play,
  Download,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  BookOpen,
  FileWarning,
  Layers,
  Activity,
} from 'lucide-react';

interface EvalSummary {
  label: string;
  suite: string;
  finishedAt: string;
  passThreshold: number;
  total: number;
  passed: number;
  failed: number;
  passRate: number;
  avgScore: number;
  verifiedInvariantChecks: number;
  unverifiedChecks: number;
  autoFailCounts: Record<string, number>;
  failureCategories: Record<string, number>;
  domainSummary: { domain: string; total: number; passed: number; passRate: number; avgScore: number }[];
  disclaimer: string;
}

interface TraceItem {
  id: string;
  type: string;
  domain: string;
  query: string;
  lang: string;
  passed: boolean;
  score: number;
  autoFails: string[];
  failureCategories: string[];
  notes: string[];
  expectedPriority: string | null;
  actualPriority: string | null;
  kind: string;
  emergency: boolean;
  refusal: boolean;
  citations: { bookName: string; sectionCode?: string; page?: number; url?: string }[];
  contentPreview: string;
  referenceVerified: boolean;
}

interface EvalPayload {
  baseline: any;
  latestSummary: EvalSummary | null;
  heldOutSummary: EvalSummary | null;
  iterations: { label: string; suite: string; timestamp: string; total: number; passed: number; failed: number; passRate: number; avgScore: number; autoFailTotal: number }[];
  knowledgeGaps: { id: string; count: number; sampleQuery: string; review_status: string }[];
  latestTraces: TraceItem[];
  coreTraces?: TraceItem[];
  inventory: { bankCounts: Record<string, number>; conversationsCount: number; personasCount: number };
  recentLogs: string[];
}

export function SurabhiEvaluationDashboard() {
  const [data, setData] = useState<EvalPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [runningQuick, setRunningQuick] = useState(false);
  const [quickResult, setQuickResult] = useState<any>(null);
  const [traceFilter, setTraceFilter] = useState<'all' | 'failed' | 'passed'>('all');
  const [activeView, setActiveView] = useState<'overview' | 'before-after' | 'traces' | 'gaps'>('overview');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/surabhi-evaluation', { cache: 'no-store' });
      const json = await res.json();
      setData(json);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRunQuick = async () => {
    setRunningQuick(true);
    try {
      const res = await fetch('/api/admin/surabhi-evaluation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'run_quick_regression' }),
      });
      const json = await res.json();
      setQuickResult(json);
    } finally {
      setRunningQuick(false);
    }
  };

  const handleExport = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `surabhi-eval-report-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const latest = data?.latestSummary;
  const heldOut = data?.heldOutSummary;
  const autoFailTotal = latest
    ? Object.values(latest.autoFailCounts || {}).reduce((s, v) => s + v, 0)
    : 0;

  const filteredTraces = (data?.latestTraces || []).filter(t => {
    if (traceFilter === 'failed') return !t.passed;
    if (traceFilter === 'passed') return t.passed;
    return true;
  });

  const baselineConv1 = data?.baseline?.conversations?.find((c: any) => c.id === 'CONV-1');

  return (
    <div className="w-full max-w-6xl mx-auto p-3 sm:p-5 lg:p-6 space-y-5 pb-24 md:pb-10">
      {/* Header */}
      <div className="bg-[#382820] text-[#FFFDF7] rounded-3xl p-5 shadow-card border border-[#79513A] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[#FFBC4C] uppercase tracking-wider">
            <Link href="/admin" className="inline-flex items-center gap-1 hover:underline text-[#F5E1BA]">
              <ArrowLeft className="w-3.5 h-3.5" />
              Admin Portal
            </Link>
            <span>•</span>
            <ShieldCheck className="w-3.5 h-3.5 text-[#81ae46]" />
            <span>Autonomous QA Engine</span>
          </div>
          <h1 className="font-serif text-xl sm:text-2xl text-white leading-tight">
            Surabhi AI Evaluation
          </h1>
          <p className="text-xs sm:text-sm text-[#F5E1BA]">
            Live persisted benchmarks, baseline before/after replay, safety auto-fail checks, and unverified knowledge gaps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRunQuick}
            disabled={runningQuick}
            className="inline-flex items-center gap-1.5 bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] px-3.5 py-2 rounded-2xl text-xs font-bold shadow-sm transition active:scale-95 disabled:opacity-60"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{runningQuick ? 'Running...' : 'Run Regression (15)'}</span>
          </button>
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 bg-[#614337] hover:bg-[#4E352B] text-[#FFFDF7] px-3.5 py-2 rounded-2xl text-xs font-bold border border-[#79513A] transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={!data}
            className="inline-flex items-center gap-1.5 bg-[#FFFDF7] hover:bg-[#F5E1BA] text-[#382820] px-3.5 py-2 rounded-2xl text-xs font-bold transition disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Clinical Honesty Disclaimer */}
      <div className="bg-[#FDF8EE] border border-[#D99B26]/60 rounded-2xl px-4 py-3 flex items-start gap-2.5 text-xs text-[#5C3A27]">
        <AlertTriangle className="w-4 h-4 text-[#C86428] flex-shrink-0 mt-0.5" />
        <p>
          Automated scores verify safety, routing, gender/animal memory, source attribution, and refusal rules.
          They do <strong>not</strong> certify real-world clinical veterinary accuracy. Any topic lacking expert-reviewed reference answers remains marked <code className="px-1 py-0.5 rounded bg-[#F5E1BA]">pending_expert_review</code>.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-2xl p-4 shadow-sm">
          <div className="text-[11px] uppercase tracking-wider text-[#79513A]">Latest Pass Rate</div>
          <div className="font-serif text-2xl text-[#382820] mt-1">
            {latest ? `${latest.passRate}%` : '—'}
          </div>
          <div className="text-xs text-[#79513A] mt-0.5">
            {latest ? `${latest.passed}/${latest.total} passed (≥${latest.passThreshold})` : 'Run eval CLI to populate'}
          </div>
        </div>

        <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-2xl p-4 shadow-sm">
          <div className="text-[11px] uppercase tracking-wider text-[#79513A]">Avg Rubric Score</div>
          <div className="font-serif text-2xl text-[#2F6B3F] mt-1">
            {latest ? `${latest.avgScore}` : '—'}
          </div>
          <div className="text-xs text-[#79513A] mt-0.5">
            {latest ? `Auto-fails: ${autoFailTotal}` : '100-pt independent scale'}
          </div>
        </div>

        <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-2xl p-4 shadow-sm">
          <div className="text-[11px] uppercase tracking-wider text-[#79513A]">Locked Held-Out</div>
          <div className="font-serif text-2xl text-[#3B4D6B] mt-1">
            {heldOut ? `${heldOut.passRate}%` : '—'}
          </div>
          <div className="text-xs text-[#79513A] mt-0.5">
            {heldOut ? `${heldOut.passed}/${heldOut.total} unseen cases` : `${data?.inventory?.bankCounts?.held_out_eval || 0} unseen ready`}
          </div>
        </div>

        <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-2xl p-4 shadow-sm">
          <div className="text-[11px] uppercase tracking-wider text-[#79513A]">Test Bank &amp; Gaps</div>
          <div className="font-serif text-2xl text-[#C86428] mt-1">
            {data?.inventory?.bankCounts?.batch_5000?.toLocaleString() || '—'}
          </div>
          <div className="text-xs text-[#79513A] mt-0.5">
            {data?.inventory?.conversationsCount || 0} convs • {data?.knowledgeGaps?.length || 0} gaps logged
          </div>
        </div>
      </div>

      {/* Live Quick Regression Result */}
      {quickResult && (
        <div className="bg-[#FFFDF7] border-2 border-[#81ae46]/60 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="font-subheading text-sm text-[#2F6B3F] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Live In-Process Regression Run: {quickResult.passed}/{quickResult.total} ({quickResult.passRate}%)
            </h3>
            <span className="text-[11px] text-[#79513A]">{quickResult.ranAt}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {quickResult.results.map((r: any) => (
              <div
                key={r.id}
                className={`p-2.5 rounded-xl border text-xs ${
                  r.passed ? 'bg-[#EAF3DF]/60 border-[#81ae46]/40 text-[#24420A]' : 'bg-[#FDEDEC] border-[#C0392B]/40 text-[#78281F]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 font-bold">
                  <span>{r.id}: {r.domain}</span>
                  {r.passed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                </div>
                <div className="truncate mt-0.5 opacity-90">&ldquo;{r.query}&rdquo;</div>
                <div className="text-[10px] mt-0.5 opacity-75">
                  priority={r.priority || r.kind} • emg={String(r.emergency)} • 103={String(r.has103)} • 3.2.01={String(r.has3201)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* View Switcher */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'overview', label: 'Overview & Iterations', icon: Activity },
          { key: 'before-after', label: 'Before vs After (Owner 5 Turns)', icon: Layers },
          { key: 'traces', label: `Trace Inspector (${data?.latestTraces?.length || 0})`, icon: BookOpen },
          { key: 'gaps', label: `Knowledge Gaps (${data?.knowledgeGaps?.length || 0})`, icon: FileWarning },
        ].map(tab => {
          const Icon = tab.icon;
          const active = activeView === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveView(tab.key as any)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold border transition ${
                active
                  ? 'bg-[#614337] text-white border-[#614337]'
                  : 'bg-[#FFFAED] text-[#382820] border-[#E9D4AE] hover:bg-[#F5E1BA]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {activeView === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Domain breakdown */}
          <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-2xl p-4 space-y-3">
            <h3 className="font-subheading text-base text-[#382820]">Pass Rate by Domain</h3>
            {latest?.domainSummary?.length ? (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {latest.domainSummary.map(d => (
                  <div key={d.domain} className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-[#382820]">
                      <span className="truncate max-w-[65%]">{d.domain}</span>
                      <span className="font-bold">{d.passed}/{d.total} ({d.passRate}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E9D4AE]/60 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${d.passRate >= 95 ? 'bg-[#2F6B3F]' : d.passRate >= 80 ? 'bg-[#D99B26]' : 'bg-[#C0392B]'}`}
                        style={{ width: `${d.passRate}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#79513A]">No evaluation run recorded yet.</p>
            )}
          </div>

          {/* Iteration History */}
          <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-2xl p-4 space-y-3">
            <h3 className="font-subheading text-base text-[#382820]">Iteration History</h3>
            {data?.iterations?.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-[#E9D4AE] text-[#79513A]">
                      <th className="py-1.5 pr-2">Run</th>
                      <th className="py-1.5 pr-2">Suite</th>
                      <th className="py-1.5 pr-2">Pass</th>
                      <th className="py-1.5 pr-2">Avg</th>
                      <th className="py-1.5">Auto-Fails</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...data.iterations].reverse().map((it, idx) => (
                      <tr key={idx} className="border-b border-[#E9D4AE]/40 text-[#382820]">
                        <td className="py-1.5 pr-2 font-bold">{it.label}</td>
                        <td className="py-1.5 pr-2">{it.suite}</td>
                        <td className="py-1.5 pr-2">{it.passed}/{it.total} ({it.passRate}%)</td>
                        <td className="py-1.5 pr-2">{it.avgScore}</td>
                        <td className="py-1.5">{it.autoFailTotal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-[#79513A]">No iterations recorded yet.</p>
            )}

            {/* Question bank inventory */}
            <div className="pt-2 border-t border-[#E9D4AE] flex flex-wrap gap-1.5">
              {Object.entries(data?.inventory?.bankCounts || {}).map(([k, v]) => (
                <span key={k} className="px-2 py-0.5 rounded-full bg-[#FFFDF7] border border-[#E9D4AE] text-[11px] text-[#5C3A27]">
                  {k}: {v}
                </span>
              ))}
              <span className="px-2 py-0.5 rounded-full bg-[#FFFDF7] border border-[#E9D4AE] text-[11px] text-[#5C3A27]">
                personas: {data?.inventory?.personasCount || 0}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* BEFORE VS AFTER */}
      {activeView === 'before-after' && (
        <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-2xl p-4 space-y-3">
          <h3 className="font-subheading text-base text-[#382820]">
            Owner 5-Turn Bull Conversation: Pre-Repair Baseline vs Post-Repair Trace
          </h3>
          {baselineConv1 ? (
            <div className="space-y-3">
              {baselineConv1.turns.map((bt: any, i: number) => {
                const after =
                  data?.coreTraces?.find(t => t.id === `CONV-1-T${i + 1}`) ||
                  data?.latestTraces?.find(t => t.id === `CONV-1-T${i + 1}`);
                return (
                  <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#FFFDF7] border border-[#E9D4AE] rounded-2xl p-3">
                    <div className="space-y-1">
                      <div className="text-[10px] uppercase tracking-wider text-[#C0392B] font-bold">
                        BEFORE — Turn {i + 1}: &ldquo;{bt.query}&rdquo;
                      </div>
                      <div className="text-[11px] text-[#79513A]">
                        kind={bt.kind} • emg={String(bt.emergency)} • cits={(bt.citations || []).map((c: any) => c.sectionCode || c.bookName).join(', ') || 'none'}
                      </div>
                      <p className="text-xs text-[#382820] whitespace-pre-line">{String(bt.content || '').slice(0, 260)}</p>
                    </div>
                    <div className="space-y-1 md:border-l md:border-[#E9D4AE] md:pl-3">
                      <div className="text-[10px] uppercase tracking-wider text-[#2F6B3F] font-bold">
                        AFTER — {after ? `${after.passed ? 'PASS' : 'FAIL'} (${after.score}/100) • priority=${after.actualPriority}` : 'Run core eval'}
                      </div>
                      {after ? (
                        <>
                          <div className="text-[11px] text-[#79513A]">
                            kind={after.kind} • emg={String(after.emergency)} • cits={after.citations.map(c => c.sectionCode || c.bookName).join(', ') || 'none'}
                          </div>
                          <p className="text-xs text-[#382820] whitespace-pre-line">{after.contentPreview}</p>
                        </>
                      ) : (
                        <p className="text-xs text-[#79513A]">No post-repair trace yet.</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-[#79513A]">No baseline snapshot found.</p>
          )}
        </div>
      )}

      {/* TRACES */}
      {activeView === 'traces' && (
        <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="font-subheading text-base text-[#382820]">Trace Inspector</h3>
            <div className="flex gap-1.5">
              {(['all', 'failed', 'passed'] as const).map(f => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setTraceFilter(f)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold border ${
                    traceFilter === f
                      ? 'bg-[#614337] text-white border-[#614337]'
                      : 'bg-[#FFFDF7] text-[#382820] border-[#E9D4AE]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
            {filteredTraces.slice(0, 100).map(tr => (
              <div
                key={tr.id}
                className={`p-3 rounded-2xl border text-xs space-y-1 ${
                  tr.passed ? 'bg-[#FFFDF7] border-[#81ae46]/40' : 'bg-[#FDEDEC] border-[#C0392B]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-bold text-[#382820]">
                    {tr.id} • {tr.domain} • &ldquo;{tr.query}&rdquo;
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${tr.passed ? 'bg-[#81ae46]/25 text-[#24420A]' : 'bg-[#C0392B]/20 text-[#78281F]'}`}>
                    {tr.passed ? 'PASS' : 'FAIL'} • {tr.score}/100
                  </span>
                </div>
                <div className="text-[11px] text-[#79513A]">
                  priority={tr.actualPriority || '—'} (exp {tr.expectedPriority || '—'}) • kind={tr.kind} • emg={String(tr.emergency)} • refVerified={String(tr.referenceVerified)}
                </div>
                {tr.autoFails.length > 0 && (
                  <div className="text-[11px] text-[#C0392B] font-bold">Auto-fails: {tr.autoFails.join(', ')}</div>
                )}
                {tr.notes.length > 0 && (
                  <div className="text-[11px] text-[#78281F]">{tr.notes.join(' | ')}</div>
                )}
                <p className="text-[11px] text-[#382820] whitespace-pre-line opacity-90">{tr.contentPreview}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* KNOWLEDGE GAPS */}
      {activeView === 'gaps' && (
        <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-2xl p-4 space-y-3">
          <h3 className="font-subheading text-base text-[#382820]">Logged Knowledge Gaps (Pending Expert Review)</h3>
          {data?.knowledgeGaps?.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {data.knowledgeGaps.map(g => (
                <div key={g.id} className="bg-[#FFFDF7] border border-[#D99B26]/50 rounded-2xl p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <code className="font-bold text-[#C86428]">{g.id}</code>
                    <span className="px-2 py-0.5 rounded-full bg-[#F5E1BA] text-[#5C3A27] text-[10px]">
                      {g.review_status} • {g.count} hits
                    </span>
                  </div>
                  <div className="text-[#79513A]">Sample query: &ldquo;{g.sampleQuery}&rdquo;</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#79513A]">No knowledge gaps logged yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
