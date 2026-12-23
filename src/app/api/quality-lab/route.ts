import { NextRequest, NextResponse } from 'next/server';
import {
  loadOrInitializePersonas,
  addCustomPersona,
} from '@/lib/quality-lab/personas';
import {
  loadOrInitializeRegressions,
  loadQualityLabState,
  saveQualityLabState,
  saveRegressions,
} from '@/lib/quality-lab/store';
import { estimateRunConsumption } from '@/lib/quality-lab/budget';
import { setRunControlSignal } from '@/lib/quality-lab/runner';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const state = loadQualityLabState();
    const personas = loadOrInitializePersonas();
    const regressions = loadOrInitializeRegressions();
    const geminiEstimate = estimateRunConsumption({
      mode: 'gemini_enabled',
      targetConversations: Math.min(20, state.budgetConfig.maxConversationsPerRun),
      avgTurnsPerConversation: 5,
      budgetConfig: state.budgetConfig,
    });

    return NextResponse.json({
      state,
      personas,
      regressions,
      geminiEstimate,
    });
  } catch (error) {
    console.error('Quality Lab GET error:', error);
    return NextResponse.json({ error: 'Failed to load Quality Lab state' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body as { action?: string };

    if (action === 'update_budget') {
      const state = loadQualityLabState();
      state.budgetConfig = {
        ...state.budgetConfig,
        ...(body.budgetConfig || {}),
        // Enforce safety lock: production deployment and verified medical auto-modification stay OFF
        productionDeployment: false,
        humanApprovalForMerge: true,
      };
      saveQualityLabState(state);
      return NextResponse.json({ ok: true, budgetConfig: state.budgetConfig });
    }

    if (action === 'add_persona') {
      const p = body.persona;
      if (!p || !p.name || !p.state) {
        return NextResponse.json({ error: 'Persona name and state are required' }, { status: 400 });
      }
      const created = addCustomPersona({
        name: String(p.name).trim(),
        age: Number(p.age) || 38,
        state: String(p.state).trim(),
        background: p.background === 'semi_urban' ? 'semi_urban' : 'rural',
        literacy: p.literacy || 'basic',
        experience: p.experience || 'smallholder',
        herdSize: Number(p.herdSize) || 2,
        primaryLanguage: p.primaryLanguage || 'en',
        communicationStyle: p.communicationStyle || 'simple_english',
        typoRate: p.typoRate || 'medium',
        sampleTraits: Array.isArray(p.sampleTraits) && p.sampleTraits.length > 0 ? p.sampleTraits : ['Added via Quality Lab dashboard'],
      });
      return NextResponse.json({ ok: true, persona: created });
    }

    if (action === 'signal_run') {
      const signal = body.signal === 'pause' ? 'pause' : body.signal === 'stop' ? 'stop' : 'none';
      setRunControlSignal(signal);
      return NextResponse.json({ ok: true, signal });
    }

    if (action === 'review_regression') {
      const { regressionId, reviewed } = body as { regressionId: string; reviewed: boolean };
      const list = loadOrInitializeRegressions();
      const target = list.find(r => r.regressionId === regressionId);
      if (!target) {
        return NextResponse.json({ error: 'Regression case not found' }, { status: 404 });
      }
      target.reviewedForAccuracy = Boolean(reviewed);
      saveRegressions(list);
      return NextResponse.json({ ok: true, regression: target });
    }

    return NextResponse.json({ error: 'Unknown Quality Lab action' }, { status: 400 });
  } catch (error) {
    console.error('Quality Lab POST error:', error);
    return NextResponse.json({ error: 'Failed to process Quality Lab update' }, { status: 500 });
  }
}
