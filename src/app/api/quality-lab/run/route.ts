import { NextRequest, NextResponse } from 'next/server';
import {
  executeQualityLabEvaluation,
  runRegressionSuite,
} from '@/lib/quality-lab/runner';
import { loadQualityLabState } from '@/lib/quality-lab/store';
import { estimateRunConsumption } from '@/lib/quality-lab/budget';
import { EvaluationMode } from '@/lib/quality-lab/types';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      action = 'run_local',
      targetConversations,
      confirmLargeGeminiRun = false,
      resumeFromPaused = false,
    } = body as {
      action?: 'run_local' | 'run_gemini' | 'run_regressions';
      targetConversations?: number;
      confirmLargeGeminiRun?: boolean;
      resumeFromPaused?: boolean;
    };

    if (action === 'run_regressions') {
      const regressionReport = await runRegressionSuite('local_deterministic');
      return NextResponse.json({ ok: true, regressionReport });
    }

    const mode: EvaluationMode = action === 'run_gemini' ? 'gemini_enabled' : 'local_deterministic';
    const state = loadQualityLabState();

    if (mode === 'gemini_enabled') {
      if (!state.environmentCapabilities.geminiKeyConfigured) {
        return NextResponse.json(
          {
            error:
              'Gemini-enabled evaluation blocked: GEMINI_API_KEY is not configured in .env.local. Local deterministic mode remains available.',
          },
          { status: 400 }
        );
      }

      const requestedCount = Math.min(
        targetConversations || 15,
        state.budgetConfig.maxConversationsPerRun
      );
      const est = estimateRunConsumption({
        mode: 'gemini_enabled',
        targetConversations: requestedCount,
        avgTurnsPerConversation: 5,
        budgetConfig: state.budgetConfig,
      });

      if (est.requiresLargeRunWarning && !confirmLargeGeminiRun) {
        return NextResponse.json({
          requiresConfirmation: true,
          estimate: est,
        });
      }
    }

    const result = await executeQualityLabEvaluation({
      mode,
      targetConversations,
      resumeFromPaused,
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (error: any) {
    console.error('Quality Lab RUN error:', error);
    return NextResponse.json(
      { error: error?.message || 'Quality Lab run failed' },
      { status: 500 }
    );
  }
}
