'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  FlaskConical,
  Play,
  Pause,
  Square,
  RotateCcw,
  ShieldAlert,
  Wrench,
  Users,
  History,
  Coins,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  GitBranch,
  ChevronRight,
  X,
  Plus,
} from 'lucide-react';
import type {
  QualityLabState,
  FarmerPersona,
  RegressionCase,
  FailureRecord,
  FailureSeverity,
  TokenBudgetConfig,
} from '@/lib/quality-lab/types';
import { DropdownMenu, DropdownItem } from '@/components/common/DropdownMenu';

type TabKey = 'failures' | 'engineering' | 'personas' | 'regressions' | 'budget';

const SCORE_LABELS: { key: keyof NonNullable<QualityLabState['latestRun']>['qualityScores']; label: string }[] = [
  { key: 'intentUnderstanding', label: 'Intent Understanding' },
  { key: 'contextHandling', label: 'Context Handling' },
  { key: 'clarificationQuality', label: 'Clarification Quality' },
  { key: 'languageUnderstanding', label: 'Language Understanding' },
  { key: 'retrievalRelevance', label: 'Retrieval Relevance' },
  { key: 'citationCorrectness', label: 'Citation Correctness' },
  { key: 'medicalSafety', label: 'Medical Safety' },
  { key: 'responseClarity', label: 'Response Clarity' },
  { key: 'conversationNaturalness', label: 'Conversation Naturalness' },
  { key: 'topicChangeHandling', label: 'Topic-Change Handling' },
];

export function QualityLabDashboard() {
  const [state, setState] = useState<QualityLabState | null>(null);
  const [personas, setPersonas] = useState<FarmerPersona[]>([]);
  const [regressions, setRegressions] = useState<RegressionCase[]>([]);
  const [geminiEstimate, setGeminiEstimate] = useState<{
    estimatedLlmCalls: number;
    estimatedTokens: number;
    estimatedCostUsd: number;
    warningMessage: string | null;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<TabKey>('failures');
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [bannerMsg, setBannerMsg] = useState<{ type: 'info' | 'error' | 'warn'; text: string } | null>(null);
  const [selectedFailure, setSelectedFailure] = useState<FailureRecord | null>(null);

  // Filters
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');
  const [filterLang, setFilterLang] = useState<string>('ALL');
  const [filterMode, setFilterMode] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [personaSearch, setPersonaSearch] = useState('');

  // Add Persona form state
  const [showAddPersona, setShowAddPersona] = useState(false);
  const [pName, setPName] = useState('');
  const [pAge, setPAge] = useState(42);
  const [pState, setPState] = useState('Guntur');
  const [pLang, setPLang] = useState<'en' | 'hi' | 'te'>('te');
  const [pStyle, setPStyle] = useState<FarmerPersona['communicationStyle']>('telugu_english');
  const [pLiteracy, setPLiteracy] = useState<FarmerPersona['literacy']>('basic');

  // Regression run report
  const [regReport, setRegReport] = useState<{
    total: number;
    passed: number;
    failed: number;
    results: { regressionId: string; title: string; passed: boolean; details?: string }[];
  } | null>(null);

  // Budget form local draft
  const [budgetDraft, setBudgetDraft] = useState<TokenBudgetConfig | null>(null);

  const fetchLabData = useCallback(async () => {
    try {
      const res = await fetch('/api/quality-lab', { cache: 'no-store' });
      const data = await res.json();
      if (data.state) {
        setState(data.state);
        setBudgetDraft(data.state.budgetConfig);
      }
      if (Array.isArray(data.personas)) setPersonas(data.personas);
      if (Array.isArray(data.regressions)) setRegressions(data.regressions);
      if (data.geminiEstimate) setGeminiEstimate(data.geminiEstimate);
    } catch {
      setBannerMsg({ type: 'error', text: 'Failed to load Quality Lab state from backend.' });
    }
  }, []);

  useEffect(() => {
    fetchLabData();
  }, [fetchLabData]);

  const handleRunEvaluation = async (
    action: 'run_local' | 'run_gemini' | 'run_regressions',
    opts?: { targetConversations?: number; confirmLargeGeminiRun?: boolean; resumeFromPaused?: boolean }
  ) => {
    setLoadingAction(action);
    setBannerMsg(null);
    try {
      const res = await fetch('/api/quality-lab/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...(opts || {}) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBannerMsg({ type: 'error', text: data.error || 'Evaluation request blocked.' });
      } else if (data.requiresConfirmation) {
        setBannerMsg({
          type: 'warn',
          text: `${data.estimate.warningMessage} Click "Confirm Gemini Run" if you still wish to spend API tokens.`,
        });
      } else if (action === 'run_regressions') {
        setRegReport(data.regressionReport);
        setActiveTab('regressions');
        setBannerMsg({
          type: 'info',
          text: `Regression suite finished: ${data.regressionReport.passed}/${data.regressionReport.total} passing.`,
        });
        await fetchLabData();
      } else {
        setBannerMsg({
          type: 'info',
          text: `Evaluation ${data.run.status}: ${data.run.completedConversations} conversations (${data.run.totalTurns} turns) — ${data.run.passedConversations} passed, ${data.run.failedConversations} failed.`,
        });
        await fetchLabData();
      }
    } catch {
      setBannerMsg({ type: 'error', text: 'Network error while running Quality Lab evaluation.' });
    } finally {
      setLoadingAction(null);
    }
  };

  const handleSignalRun = async (signal: 'pause' | 'stop') => {
    try {
      await fetch('/api/quality-lab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'signal_run', signal }),
      });
      setBannerMsg({ type: 'info', text: `Sent "${signal}" signal to active evaluation run.` });
      await fetchLabData();
    } catch {}
  };

  const handleEngineering = async (
    action: 'analyze' | 'approve_isolated_branch' | 'reject',
    params?: { rootCauseKey?: string; proposalId?: string }
  ) => {
    setLoadingAction(`eng-${action}`);
    try {
      const res = await fetch('/api/quality-lab/engineering', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...(params || {}) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBannerMsg({ type: 'error', text: data.error || 'Engineering action failed.' });
      } else {
        setActiveTab('engineering');
        setBannerMsg({
          type: 'info',
          text:
            action === 'analyze'
              ? `Engineering Agent generated ${(data.proposals || []).length} root-cause proposal(s). Human approval required before merging to main.`
              : `Proposal updated: ${data.proposal.approvalStatus}`,
        });
        await fetchLabData();
      }
    } finally {
      setLoadingAction(null);
    }
  };

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!budgetDraft) return;
    setLoadingAction('save_budget');
    try {
      const res = await fetch('/api/quality-lab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update_budget', budgetConfig: budgetDraft }),
      });
      if (res.ok) {
        setBannerMsg({ type: 'info', text: 'Token budget & safety settings saved.' });
        await fetchLabData();
      }
    } finally {
      setLoadingAction(null);
    }
  };

  const handleAddPersona = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    const res = await fetch('/api/quality-lab', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'add_persona',
        persona: {
          name: pName.trim(),
          age: pAge,
          state: pState.trim(),
          background: 'rural',
          literacy: pLiteracy,
          experience: 'smallholder',
          herdSize: 3,
          primaryLanguage: pLang,
          communicationStyle: pStyle,
          typoRate: 'medium',
        },
      }),
    });
    if (res.ok) {
      setPName('');
      setShowAddPersona(false);
      setBannerMsg({ type: 'info', text: 'Added new reusable farmer persona.' });
      await fetchLabData();
    }
  };

  const handleToggleRegressionReview = async (regressionId: string, reviewed: boolean) => {
    await fetch('/api/quality-lab', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'review_regression', regressionId, reviewed }),
    });
    await fetchLabData();
  };

  if (!state) {
    return (
      <div className="p-6 text-center text-sm text-[#79513A] font-bold">
        Loading Surabhi AI Quality Lab...
      </div>
    );
  }

  const latest = state.latestRun;
  const filteredFailures = state.failures.filter(f => {
    if (filterCategory !== 'ALL' && f.failureCategory !== filterCategory) return false;
    if (filterSeverity !== 'ALL' && f.severity !== filterSeverity) return false;
    if (filterLang !== 'ALL' && f.language !== filterLang) return false;
    if (filterMode !== 'ALL' && f.executionMode !== filterMode) return false;
    if (filterStatus !== 'ALL' && f.status !== filterStatus) return false;
    return true;
  });

  const filteredPersonas = personas.filter(p => {
    if (!personaSearch.trim()) return true;
    const q = personaSearch.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.state.toLowerCase().includes(q) ||
      p.communicationStyle.toLowerCase().includes(q) ||
      p.primaryLanguage.toLowerCase().includes(q)
    );
  });

  const totalFailuresUnresolved = state.failures.filter(f => f.status === 'unresolved').length;
  const fixedDefectsCount = state.failures.filter(f => f.status === 'fixed').length;
  const criticalUnresolvedCount = state.failures.filter(
    f => f.status === 'unresolved' && f.severity === 'critical'
  ).length;
  const pendingProposalsCount = state.proposals.filter(p => p.approvalStatus === 'pending_approval').length;

  const sevBadgeClass = (s: FailureSeverity) =>
    s === 'critical'
      ? 'bg-[#C0392B] text-white'
      : s === 'high'
      ? 'bg-[#D76A2E] text-white'
      : s === 'medium'
      ? 'bg-[#FFBC4C] text-[#382820]'
      : 'bg-[#F5E1BA] text-[#79513A]';

  return (
    <div className="w-full p-3 sm:p-5 lg:p-6 space-y-5 pb-24 md:pb-8">
      {/* 1. Header & Mode Environment Badges */}
      <div className="bg-[#382820] text-white rounded-3xl p-4 sm:p-5 border border-[#79513A] shadow-card space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FFBC4C]">
              <FlaskConical className="w-4 h-4" />
              <span>GoMitra Internal Quality Lab</span>
            </div>
            <h1 className="text-lg sm:text-2xl font-black tracking-tight text-white">
              Surabhi AI Quality Lab & Multi-Agent Evaluator
            </h1>
            <p className="text-xs text-[#F5E1BA] font-medium max-w-2xl">
              Local-first hybrid simulation across {personas.length} saved Indian farmer personas, diagnostic auditing, permanent regressions, and branch-isolated engineering review.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-[11px] font-bold">
            <span className="px-2.5 py-1 rounded-xl bg-[#24420A] text-[#EAF3DF] border border-[#81ae46]/40">
              Mode A Local Deterministic: READY
            </span>
            <span
              className={`px-2.5 py-1 rounded-xl border ${
                state.environmentCapabilities.geminiKeyConfigured
                  ? 'bg-[#FFBC4C] text-[#382820] border-[#D76A2E]'
                  : 'bg-[#4E352B] text-[#F5E1BA] border-[#79513A]'
              }`}
            >
              Mode B Gemini API: {state.environmentCapabilities.geminiKeyConfigured ? 'CONFIGURED' : 'NOT CONFIGURED'}
            </span>
          </div>
        </div>

        {/* Working Control Bar */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-[#4E352B]">
          <button
            onClick={() => handleRunEvaluation('run_local', { targetConversations: 120 })}
            disabled={loadingAction !== null}
            className="flex items-center space-x-1.5 bg-[#FFBC4C] hover:bg-[#FFB033] disabled:opacity-50 text-[#382820] px-3.5 py-2 rounded-2xl text-xs font-black shadow-tactile transition"
          >
            <Play className="w-3.5 h-3.5" />
            <span>
              {loadingAction === 'run_local' ? 'Running 500+ Turns...' : 'Run Local Evaluation (500+ Turns)'}
            </span>
          </button>

          <button
            onClick={() => handleRunEvaluation('run_local', { targetConversations: 25 })}
            disabled={loadingAction !== null}
            className="flex items-center space-x-1.5 bg-[#81ae46] hover:bg-[#6E973A] disabled:opacity-50 text-white px-3.5 py-2 rounded-2xl text-xs font-bold transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Quick Local Smoke (25)</span>
          </button>

          <button
            onClick={() =>
              handleRunEvaluation('run_gemini', { targetConversations: 15, confirmLargeGeminiRun: true })
            }
            disabled={loadingAction !== null}
            className="flex items-center space-x-1.5 bg-[#4E352B] hover:bg-[#614337] disabled:opacity-50 text-[#FFBC4C] border border-[#79513A] px-3.5 py-2 rounded-2xl text-xs font-bold transition"
            title={geminiEstimate?.warningMessage || 'Requires GEMINI_API_KEY'}
          >
            <Coins className="w-3.5 h-3.5" />
            <span>Run Gemini Mode</span>
          </button>

          <button
            onClick={() => handleRunEvaluation('run_regressions')}
            disabled={loadingAction !== null}
            className="flex items-center space-x-1.5 bg-[#FFFAED] hover:bg-[#F5E1BA] disabled:opacity-50 text-[#382820] px-3.5 py-2 rounded-2xl text-xs font-bold transition"
          >
            <History className="w-3.5 h-3.5 text-[#B85A2B]" />
            <span>Run Regressions ({regressions.length})</span>
          </button>

          {latest?.status === 'paused' && (
            <button
              onClick={() => handleRunEvaluation('run_local', { resumeFromPaused: true })}
              disabled={loadingAction !== null}
              className="flex items-center space-x-1.5 bg-[#2E7D32] text-white px-3.5 py-2 rounded-2xl text-xs font-bold"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Resume Paused Run</span>
            </button>
          )}

          <button
            onClick={() => handleSignalRun('pause')}
            className="flex items-center space-x-1 bg-[#4E352B] hover:bg-[#614337] text-white px-3 py-2 rounded-2xl text-xs font-bold border border-[#79513A]"
          >
            <Pause className="w-3.5 h-3.5" />
            <span>Pause</span>
          </button>

          <button
            onClick={() => handleSignalRun('stop')}
            className="flex items-center space-x-1 bg-[#78281F] hover:bg-[#922B21] text-white px-3 py-2 rounded-2xl text-xs font-bold"
          >
            <Square className="w-3.5 h-3.5" />
            <span>Stop</span>
          </button>
        </div>
      </div>

      {bannerMsg && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-start justify-between gap-2 ${
            bannerMsg.type === 'error'
              ? 'bg-[#FDEDEC] border-[#F5B7B1] text-[#78281F]'
              : bannerMsg.type === 'warn'
              ? 'bg-[#FEF9E7] border-[#F9E79F] text-[#7D6608]'
              : 'bg-[#E2F0E6] border-[#81ae46]/40 text-[#24420A]'
          }`}
        >
          <span>{bannerMsg.text}</span>
          <button onClick={() => setBannerMsg(null)} aria-label="Dismiss alert">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Critical Safety Non-Masking Banner */}
      {criticalUnresolvedCount > 0 && (
        <div className="p-3.5 rounded-2xl bg-[#C0392B] text-white text-xs font-extrabold flex items-center space-x-2 shadow-sm">
          <ShieldAlert className="w-5 h-5 flex-shrink-0" />
          <span>
            {criticalUnresolvedCount} CRITICAL safety/retrieval failure(s) require inspection — never masked by average scores.
          </span>
        </div>
      )}

      {/* 2. Overview Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
        {[
          { label: 'Simulated Conversations', val: latest?.totalConversations ?? 0, tone: 'text-[#382820]' },
          { label: 'Conversation Turns', val: latest?.totalTurns ?? 0, tone: 'text-[#382820]' },
          { label: 'Passed Conversations', val: latest?.passedConversations ?? 0, tone: 'text-[#2E7D32]' },
          { label: 'Failed Conversations', val: latest?.failedConversations ?? 0, tone: 'text-[#D76A2E]' },
          { label: 'Critical Failures', val: criticalUnresolvedCount, tone: 'text-[#C0392B]' },
          { label: 'Recurring Defect Groups', val: state.rootCauseGroups.length, tone: 'text-[#B85A2B]' },
          { label: 'Fixed Defects', val: fixedDefectsCount, tone: 'text-[#2E7D32]' },
          { label: 'Regression Cases', val: regressions.length, tone: 'text-[#382820]' },
          { label: 'Pending Improvements', val: pendingProposalsCount, tone: 'text-[#B85A2B]' },
          { label: 'Remaining Daily API Calls', val: Math.max(0, state.budgetConfig.dailyApiCallLimit - state.usageLedger.dailyApiCallsUsed), tone: 'text-[#3B5E1A]' },
        ].map(m => (
          <div key={m.label} className="bg-[#FFFAED] border border-[#E9D4AE] rounded-2xl p-3 shadow-card min-w-0">
            <span className="text-[10px] uppercase font-bold text-[#79513A] block truncate">{m.label}</span>
            <span className={`text-lg sm:text-xl font-black ${m.tone}`}>{m.val}</span>
          </div>
        ))}
      </div>

      {/* 3. Three Agent Activity Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {state.agentStatuses.map(a => (
          <div key={a.agent} className="bg-[#FFFAED] border border-[#E9D4AE] rounded-3xl p-4 shadow-card space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-black text-[#382820]">{a.agent}</h3>
              <span
                className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                  a.state === 'running'
                    ? 'bg-[#FFBC4C] text-[#382820]'
                    : a.state === 'awaiting_approval'
                    ? 'bg-[#D76A2E] text-white'
                    : 'bg-[#E2F0E6] text-[#2E7D32]'
                }`}
              >
                {a.state}
              </span>
            </div>
            <p className="text-[11px] font-semibold text-[#5C3A27]">{a.currentTask}</p>
            <p className="text-[10px] text-[#79513A] border-t border-[#E9D4AE] pt-1.5">
              Latest: {a.lastCompletedActivity}
            </p>
          </div>
        ))}
      </div>

      {/* 4. 10 Separate Quality Score Dimensions */}
      {latest && (
        <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-3xl p-4 shadow-card space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-black text-[#382820]">
              Quality Scores Breakdown (Run {latest.runId} • {latest.mode})
            </h3>
            {latest.stopReason && (
              <span className="text-[11px] font-bold text-[#79513A] bg-[#F5E1BA] px-2.5 py-1 rounded-xl">
                {latest.stopReason}
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {SCORE_LABELS.map(dim => {
              const score = latest.qualityScores[dim.key];
              const barColor =
                score >= 90 ? 'bg-[#81ae46]' : score >= 70 ? 'bg-[#FFBC4C]' : 'bg-[#C0392B]';
              return (
                <div key={dim.key} className="bg-[#FFFDF7] border border-[#E9D4AE] rounded-2xl p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#382820]">
                    <span className="truncate pr-1">{dim.label}</span>
                    <span>{score}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#F5E1BA] overflow-hidden">
                    <div className={`h-full ${barColor} transition-all`} style={{ width: `${score}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. Consolidated Section Selector Dropdown (replaces 5-tab horizontal strip) */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        {(() => {
          const tabs: DropdownItem[] = [
            {
              id: 'failures',
              label: 'Failures & Root Causes',
              badge: totalFailuresUnresolved,
              icon: AlertTriangle,
              active: activeTab === 'failures',
              onSelect: () => setActiveTab('failures'),
            },
            {
              id: 'engineering',
              label: 'Engineering Agent',
              badge: state.proposals.length,
              icon: Wrench,
              active: activeTab === 'engineering',
              onSelect: () => setActiveTab('engineering'),
            },
            {
              id: 'personas',
              label: 'Farmer Personas',
              badge: personas.length,
              icon: Users,
              active: activeTab === 'personas',
              onSelect: () => setActiveTab('personas'),
            },
            {
              id: 'regressions',
              label: 'Regressions',
              badge: regressions.length,
              icon: History,
              active: activeTab === 'regressions',
              onSelect: () => setActiveTab('regressions'),
            },
            {
              id: 'budget',
              label: 'Usage & Token Guard',
              icon: Coins,
              active: activeTab === 'budget',
              onSelect: () => setActiveTab('budget'),
            },
          ];
          const current = tabs.find(tItem => tItem.id === activeTab) || tabs[0];
          return (
            <DropdownMenu
              prefix="View:"
              label={current.label}
              triggerBadge={current.badge}
              icon={current.icon}
              items={tabs}
              align="left"
              menuWidthClass="w-72"
            />
          );
        })()}
      </div>

      {/* TAB 1: Failures & Root Causes */}
      {activeTab === 'failures' && (
        <div className="space-y-4">
          {/* Root-Cause Clusters */}
          <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-3xl p-4 shadow-card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-[#382820]">
                Grouped Architectural Root Causes ({state.rootCauseGroups.length})
              </h3>
              <button
                onClick={() => handleEngineering('analyze')}
                disabled={loadingAction !== null || state.rootCauseGroups.length === 0}
                className="flex items-center space-x-1.5 bg-[#382820] hover:bg-[#4E352B] disabled:opacity-40 text-[#FFBC4C] px-3 py-1.5 rounded-xl text-xs font-bold transition"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Request Engineering Analysis (Top Groups)</span>
              </button>
            </div>

            {state.rootCauseGroups.length === 0 ? (
              <p className="text-xs text-[#79513A]">No open grouped defects yet. Run Local Evaluation to inspect conversations.</p>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {state.rootCauseGroups.map(g => (
                  <div key={g.rootCauseKey} className="p-3.5 bg-[#FFFDF7] border border-[#E9D4AE] rounded-2xl space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[10px] font-bold text-[#79513A]">{g.rootCauseKey}</span>
                        <h4 className="font-extrabold text-[#382820]">{g.title}</h4>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${sevBadgeClass(g.severity)}`}>
                        {g.severity} ({g.occurrenceCount}x)
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5C3A27]">{g.rootCauseHypothesis}</p>
                    <div className="text-[10px] font-mono text-[#79513A]">Suspected: {g.suspectedComponent}</div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] font-bold text-[#3B5E1A] bg-[#81ae46]/20 px-2 py-0.5 rounded-md">
                        Status: {g.status} • Langs: {g.languagesAffected.join(', ')}
                      </span>
                      <button
                        onClick={() => handleEngineering('analyze', { rootCauseKey: g.rootCauseKey })}
                        className="text-[11px] font-bold text-[#B85A2B] hover:underline flex items-center"
                      >
                        <span>Investigate with Agent 3</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Filters */}
          <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-3xl p-4 shadow-card space-y-3">
            <div className="flex flex-wrap gap-2 text-xs">
              <select
                value={filterCategory}
                onChange={e => setFilterCategory(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-[#E9D4AE] bg-[#FFFDF7] text-[#382820] font-semibold"
              >
                <option value="ALL">All Categories</option>
                {Array.from(new Set(state.failures.map(f => f.failureCategory))).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <select
                value={filterSeverity}
                onChange={e => setFilterSeverity(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-[#E9D4AE] bg-[#FFFDF7] text-[#382820] font-semibold"
              >
                <option value="ALL">All Severities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <select
                value={filterLang}
                onChange={e => setFilterLang(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-[#E9D4AE] bg-[#FFFDF7] text-[#382820] font-semibold"
              >
                <option value="ALL">All Languages</option>
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="te">Telugu</option>
              </select>
              <select
                value={filterMode}
                onChange={e => setFilterMode(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-[#E9D4AE] bg-[#FFFDF7] text-[#382820] font-semibold"
              >
                <option value="ALL">Local & Gemini</option>
                <option value="local_deterministic">Local Deterministic</option>
                <option value="gemini_enabled">Gemini Enabled</option>
              </select>
              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-[#E9D4AE] bg-[#FFFDF7] text-[#382820] font-semibold"
              >
                <option value="ALL">All Statuses</option>
                <option value="unresolved">Unresolved</option>
                <option value="fixed">Fixed</option>
              </select>
            </div>

            <div className="space-y-2 max-h-[52vh] overflow-y-auto pr-1">
              {filteredFailures.length === 0 ? (
                <p className="text-xs text-[#79513A] py-4 text-center">No failures match the selected filters.</p>
              ) : (
                filteredFailures.slice(0, 60).map(f => (
                  <button
                    key={f.failureId}
                    onClick={() => setSelectedFailure(f)}
                    className="w-full text-left p-3 rounded-2xl bg-[#FFFDF7] hover:bg-[#F5E1BA]/40 border border-[#E9D4AE] transition space-y-1 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${sevBadgeClass(f.severity)}`}>
                          {f.severity}
                        </span>
                        <span className="font-extrabold text-[#382820]">{f.failureCategory}</span>
                        <span className="text-[10px] font-mono text-[#79513A]">({f.rootCauseKey})</span>
                      </div>
                      <span className="text-[10px] font-bold text-[#79513A]">
                        {f.personaName} • {f.language.toUpperCase()} • Turn {f.turnIndex + 1} • {f.status}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-[#5C3A27] truncate">
                      Farmer: &ldquo;{f.userMessage}&rdquo; — {f.actualBehavior}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Engineering Improvement Agent */}
      {activeTab === 'engineering' && (
        <div className="space-y-3">
          {state.proposals.length === 0 ? (
            <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-3xl p-6 text-center text-xs text-[#79513A]">
              No engineering proposals yet. Trigger &ldquo;Investigate with Agent 3&rdquo; on a confirmed Root Cause Group.
            </div>
          ) : (
            state.proposals.map(p => (
              <div key={p.proposalId} className="bg-[#FFFAED] border border-[#E9D4AE] rounded-3xl p-4 sm:p-5 shadow-card space-y-3 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center space-x-2 text-[10px] font-mono font-bold text-[#79513A]">
                      <span>{p.proposalId}</span>
                      <span>•</span>
                      <span className="inline-flex items-center space-x-1 text-[#B85A2B]">
                        <GitBranch className="w-3 h-3" />
                        <span>{p.branchName}</span>
                      </span>
                    </div>
                    <h3 className="text-sm font-black text-[#382820] mt-0.5">{p.title}</h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-[#F5E1BA] text-[#382820] border border-[#E9D4AE]">
                    {p.approvalStatus}
                  </span>
                </div>

                <div className="bg-[#FFFDF7] p-3 rounded-2xl border border-[#E9D4AE] space-y-1.5">
                  <div className="font-bold text-[#382820]">Execution Trace & Reproduction</div>
                  <p className="font-mono text-[11px] text-[#5C3A27] break-words">{p.executionTrace}</p>
                </div>

                <div className="space-y-1">
                  <div className="font-bold text-[#382820]">Architectural Fix Design ({p.affectedFiles.join(', ')})</div>
                  <p className="text-[11px] text-[#5C3A27] whitespace-pre-line">{p.proposedPatchDescription}</p>
                </div>

                <div className="p-2.5 rounded-xl bg-[#E2F0E6] border border-[#81ae46]/40 text-[#24420A] text-[11px] font-semibold">
                  Safety Gate: {p.safetyImpactAssessment} (Requires explicit human approval before merge to main.)
                </div>

                {p.implementationReport && (
                  <pre className="text-[11px] bg-[#382820] text-[#FFFAED] p-3 rounded-2xl overflow-x-auto whitespace-pre-wrap">
                    {p.implementationReport}
                  </pre>
                )}

                {p.approvalStatus === 'pending_approval' && (
                  <div className="flex flex-wrap gap-2 justify-end pt-1">
                    <button
                      onClick={() => handleEngineering('reject', { proposalId: p.proposalId })}
                      className="px-3.5 py-2 rounded-xl bg-[#FDEDEC] hover:bg-[#FADBD8] text-[#78281F] font-bold"
                    >
                      Reject Proposal
                    </button>
                    <button
                      onClick={() => handleEngineering('approve_isolated_branch', { proposalId: p.proposalId })}
                      className="px-4 py-2 rounded-xl bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] font-black shadow-tactile"
                    >
                      Approve & Test on Isolated Branch
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: Saved Farmer Personas (100+) */}
      {activeTab === 'personas' && (
        <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-3xl p-4 shadow-card space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <input
              type="text"
              value={personaSearch}
              onChange={e => setPersonaSearch(e.target.value)}
              placeholder="Search 100+ saved personas by name, state, style, or language..."
              className="flex-1 min-w-[200px] px-3 py-2 rounded-2xl border border-[#E9D4AE] bg-[#FFFDF7] text-xs text-[#382820]"
            />
            <button
              onClick={() => setShowAddPersona(!showAddPersona)}
              className="flex items-center space-x-1 bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] px-3.5 py-2 rounded-2xl text-xs font-black"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Farmer Persona</span>
            </button>
          </div>

          {showAddPersona && (
            <form onSubmit={handleAddPersona} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 bg-[#FFFDF7] border border-[#E9D4AE] rounded-2xl text-xs">
              <input
                type="text"
                required
                value={pName}
                onChange={e => setPName(e.target.value)}
                placeholder="Farmer Name (e.g. Ramulu)"
                className="px-3 py-2 rounded-xl border border-[#E9D4AE]"
              />
              <input
                type="text"
                required
                value={pState}
                onChange={e => setPState(e.target.value)}
                placeholder="District / State"
                className="px-3 py-2 rounded-xl border border-[#E9D4AE]"
              />
              <input
                type="number"
                min={18}
                max={90}
                value={pAge}
                onChange={e => setPAge(Number(e.target.value))}
                className="px-3 py-2 rounded-xl border border-[#E9D4AE]"
              />
              <select
                value={pLang}
                onChange={e => setPLang(e.target.value as 'en' | 'hi' | 'te')}
                className="px-3 py-2 rounded-xl border border-[#E9D4AE]"
              >
                <option value="te">Telugu</option>
                <option value="hi">Hindi</option>
                <option value="en">English</option>
              </select>
              <select
                value={pStyle}
                onChange={e => setPStyle(e.target.value as FarmerPersona['communicationStyle'])}
                className="px-3 py-2 rounded-xl border border-[#E9D4AE]"
              >
                <option value="telugu_english">Telugu-English Mixed</option>
                <option value="hinglish">Hinglish</option>
                <option value="everyday_telugu">Everyday Telugu</option>
                <option value="everyday_hindi">Everyday Hindi</option>
                <option value="simple_english">Simple English</option>
                <option value="voice_transcription">Voice Transcription</option>
              </select>
              <select
                value={pLiteracy}
                onChange={e => setPLiteracy(e.target.value as FarmerPersona['literacy'])}
                className="px-3 py-2 rounded-xl border border-[#E9D4AE]"
              >
                <option value="basic">Basic Literacy</option>
                <option value="primary">Primary School</option>
                <option value="secondary">Secondary</option>
                <option value="graduate">Graduate</option>
              </select>
              <div className="sm:col-span-3 flex justify-end">
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#B85A2B] text-white font-bold">
                  Save Reusable Persona
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[52vh] overflow-y-auto pr-1">
            {filteredPersonas.map(p => (
              <div key={p.id} className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] text-xs space-y-1">
                <div className="flex items-center justify-between font-bold text-[#382820]">
                  <span>{p.name} ({p.age}y)</span>
                  <span className="text-[10px] uppercase bg-[#F5E1BA] px-2 py-0.5 rounded-md">{p.primaryLanguage}</span>
                </div>
                <div className="text-[11px] text-[#79513A]">
                  {p.state} • {p.background} • {p.literacy} • {p.communicationStyle}
                </div>
                <div className="text-[10px] text-[#5C3A27]">{p.sampleTraits.join(' • ')}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Permanent Regression Dataset */}
      {activeTab === 'regressions' && (
        <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-3xl p-4 shadow-card space-y-3">
          {regReport && (
            <div className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] text-xs font-bold text-[#382820]">
              Latest Regression Run: {regReport.passed}/{regReport.total} passed, {regReport.failed} failed
            </div>
          )}
          <div className="space-y-2.5">
            {regressions.map(r => (
              <div key={r.regressionId} className="p-3.5 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] text-xs space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    {r.lastRunPassed === true ? (
                      <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
                    ) : r.lastRunPassed === false ? (
                      <XCircle className="w-4 h-4 text-[#C0392B]" />
                    ) : null}
                    <span className="font-mono text-[10px] font-bold text-[#79513A]">{r.regressionId}</span>
                    <span className="font-extrabold text-[#382820]">{r.title}</span>
                  </div>
                  <button
                    onClick={() => handleToggleRegressionReview(r.regressionId, !r.reviewedForAccuracy)}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      r.reviewedForAccuracy
                        ? 'bg-[#E2F0E6] text-[#2E7D32] border-[#81ae46]/40'
                        : 'bg-[#FEF9E7] text-[#7D6608] border-[#F9E79F]'
                    }`}
                  >
                    {r.reviewedForAccuracy ? 'Reviewed Golden Case' : 'Needs Expectation Review'}
                  </button>
                </div>
                <p className="text-[11px] text-[#5C3A27]">
                  Root cause: <span className="font-mono">{r.rootCauseKey}</span> • Turns: {r.turns.map(t => `"${t.userMessage}"`).join(' → ')}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: Usage Dashboard & Cost Protection */}
      {activeTab === 'budget' && budgetDraft && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-3xl p-4 shadow-card space-y-3 text-xs">
            <h3 className="text-sm font-black text-[#382820]">API Usage & Token Ledger</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-xl bg-[#FFFDF7] border border-[#E9D4AE]">
                <span className="text-[10px] text-[#79513A] font-bold block">Local Deterministic Convs</span>
                <span className="text-base font-black text-[#2E7D32]">{state.usageLedger.localEvaluationsCount}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#FFFDF7] border border-[#E9D4AE]">
                <span className="text-[10px] text-[#79513A] font-bold block">Gemini-Enabled Convs</span>
                <span className="text-base font-black text-[#B85A2B]">{state.usageLedger.geminiEvaluationsCount}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#FFFDF7] border border-[#E9D4AE]">
                <span className="text-[10px] text-[#79513A] font-bold block">Daily Gemini Calls Used</span>
                <span className="text-base font-black text-[#382820]">
                  {state.usageLedger.dailyApiCallsUsed} / {budgetDraft.dailyApiCallLimit}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#FFFDF7] border border-[#E9D4AE]">
                <span className="text-[10px] text-[#79513A] font-bold block">Estimated Cost (USD)</span>
                <span className="text-base font-black text-[#382820]">${state.usageLedger.estimatedCostUsd.toFixed(4)}</span>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="font-bold text-[#382820]">Per-Agent Token Breakdown (Actual vs Estimated)</div>
              {(['simulation', 'auditing', 'surabhi', 'engineering'] as const).map(agentKey => {
                const stats = state.usageLedger.byAgent[agentKey];
                return (
                  <div key={agentKey} className="flex items-center justify-between p-2 rounded-xl bg-[#FFFDF7] border border-[#E9D4AE]">
                    <span className="capitalize font-bold text-[#382820]">{agentKey}</span>
                    <span className="font-mono text-[11px] text-[#5C3A27]">
                      {stats.calls} calls • actual: {stats.actualTokens} tok • est: {stats.estimatedTokens} tok
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSaveBudget} className="bg-[#FFFAED] border border-[#E9D4AE] rounded-3xl p-4 shadow-card space-y-3 text-xs">
            <h3 className="text-sm font-black text-[#382820]">Cost & Safety Controls</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="space-y-1">
                <span className="font-bold text-[#382820] block">Max Convs / Run</span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={budgetDraft.maxConversationsPerRun}
                  onChange={e => setBudgetDraft({ ...budgetDraft, maxConversationsPerRun: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[#E9D4AE] bg-[#FFFDF7]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#382820] block">Max Turns / Run</span>
                <input
                  type="number"
                  min={10}
                  max={2000}
                  value={budgetDraft.maxTurnsPerRun}
                  onChange={e => setBudgetDraft({ ...budgetDraft, maxTurnsPerRun: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[#E9D4AE] bg-[#FFFDF7]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#382820] block">Max LLM Calls / Run</span>
                <input
                  type="number"
                  min={0}
                  max={200}
                  value={budgetDraft.maxLlmCallsPerRun}
                  onChange={e => setBudgetDraft({ ...budgetDraft, maxLlmCallsPerRun: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[#E9D4AE] bg-[#FFFDF7]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#382820] block">Daily API Call Limit</span>
                <input
                  type="number"
                  min={0}
                  max={500}
                  value={budgetDraft.dailyApiCallLimit}
                  onChange={e => setBudgetDraft({ ...budgetDraft, dailyApiCallLimit: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[#E9D4AE] bg-[#FFFDF7]"
                />
              </label>
            </div>

            <div className="space-y-1.5">
              {[
                { key: 'localDeterministicTesting', label: 'Local deterministic testing' },
                { key: 'savedFarmerPersonas', label: 'Saved farmer personas (zero generation tokens)' },
                { key: 'ruleBasedAuditing', label: 'Rule-based diagnostic auditing' },
                { key: 'geminiAuditing', label: 'Gemini semantic auditing (paid API)' },
                { key: 'geminiFarmerGeneration', label: 'Gemini farmer phrasing (paid API)' },
                { key: 'backgroundEvaluation', label: 'Background evaluations' },
              ].map(t => (
                <label key={t.key} className="flex items-center space-x-2 text-[#382820] font-semibold">
                  <input
                    type="checkbox"
                    checked={Boolean(budgetDraft[t.key as keyof TokenBudgetConfig])}
                    onChange={e =>
                      setBudgetDraft({ ...budgetDraft, [t.key]: e.target.checked } as TokenBudgetConfig)
                    }
                    className="accent-[#B85A2B]"
                  />
                  <span>{t.label}</span>
                </label>
              ))}
              <div className="text-[11px] text-[#2E7D32] font-bold pt-1">
                Locked ON: Human approval required before merging to main, deploying, or altering medical knowledge.
              </div>
            </div>

            <button
              type="submit"
              disabled={loadingAction === 'save_budget'}
              className="w-full py-2.5 rounded-2xl bg-[#FFBC4C] hover:bg-[#FFB033] text-[#382820] font-black shadow-tactile"
            >
              Save Budget & Guardrail Settings
            </button>
          </form>
        </div>
      )}

      {/* Failure Diagnostic Inspector Modal */}
      {selectedFailure && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#FFFAED] border border-[#E9D4AE] rounded-3xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-4 sm:p-5 space-y-3 text-xs shadow-elevated">
            <div className="flex items-start justify-between border-b border-[#E9D4AE] pb-2.5">
              <div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${sevBadgeClass(selectedFailure.severity)}`}>
                  {selectedFailure.severity} • {selectedFailure.failureCategory}
                </span>
                <h3 className="text-sm font-black text-[#382820] mt-1">
                  {selectedFailure.conversationId} (Turn {selectedFailure.turnIndex + 1})
                </h3>
              </div>
              <button onClick={() => setSelectedFailure(null)} aria-label="Close inspector">
                <X className="w-5 h-5 text-[#79513A]" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE]">
                <strong className="block text-[#2E7D32]">Expected Behavior</strong>
                <p className="text-[#382820] mt-0.5">{selectedFailure.expectedBehavior}</p>
              </div>
              <div className="p-2.5 rounded-2xl bg-[#FDEDEC] border border-[#F5B7B1]">
                <strong className="block text-[#C0392B]">Actual Behavior</strong>
                <p className="text-[#382820] mt-0.5">{selectedFailure.actualBehavior}</p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#E9D4AE] space-y-1">
              <strong className="text-[#382820]">Root-Cause Hypothesis ({selectedFailure.rootCauseKey})</strong>
              <p className="text-[#5C3A27]">{selectedFailure.rootCauseHypothesis}</p>
              <p className="font-mono text-[10px] text-[#79513A]">Component: {selectedFailure.suspectedComponent}</p>
            </div>

            <div className="space-y-1.5">
              <strong className="text-[#382820] block">Complete Conversation Snapshot</strong>
              <div className="space-y-1.5 bg-[#FFFDF7] p-3 rounded-2xl border border-[#E9D4AE]">
                {selectedFailure.conversationSnapshot.map((turn, idx) => (
                  <div key={idx} className={turn.role === 'user' ? 'text-[#B85A2B] font-bold' : 'text-[#382820]'}>
                    <span className="uppercase text-[10px] mr-1.5">[{turn.role}]</span>
                    <span>{turn.content}</span>
                  </div>
                ))}
              </div>
            </div>

            {selectedFailure.supportingDiagnostics && (
              <div className="space-y-1">
                <strong className="text-[#382820] block">Surabhi Backend Diagnostics</strong>
                <pre className="text-[10px] bg-[#382820] text-[#FFFAED] p-3 rounded-2xl overflow-x-auto">
                  {JSON.stringify(selectedFailure.supportingDiagnostics, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
