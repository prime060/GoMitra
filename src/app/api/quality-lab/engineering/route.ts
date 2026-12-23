import { NextRequest, NextResponse } from 'next/server';
import {
  decideEngineeringProposal,
  requestEngineeringAnalysis,
} from '@/lib/quality-lab/engineering-agent';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, rootCauseKey, proposalId } = body as {
      action: 'analyze' | 'approve_isolated_branch' | 'reject';
      rootCauseKey?: string;
      proposalId?: string;
    };

    if (action === 'analyze') {
      const proposals = requestEngineeringAnalysis(rootCauseKey);
      return NextResponse.json({ ok: true, proposals });
    }

    if ((action === 'approve_isolated_branch' || action === 'reject') && proposalId) {
      const proposal = await decideEngineeringProposal({ proposalId, action });
      if (!proposal) {
        return NextResponse.json({ error: 'Proposal not found' }, { status: 404 });
      }
      return NextResponse.json({ ok: true, proposal });
    }

    return NextResponse.json({ error: 'Invalid engineering action' }, { status: 400 });
  } catch (error: any) {
    console.error('Quality Lab engineering API error:', error);
    return NextResponse.json(
      { error: error?.message || 'Engineering agent failed' },
      { status: 500 }
    );
  }
}
