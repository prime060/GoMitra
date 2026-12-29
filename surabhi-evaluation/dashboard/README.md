# Surabhi AI Evaluation Dashboard

The live interactive evaluation dashboard is integrated inside GoMitra at:

- **`/admin/surabhi-evaluation`** (UI)
- **`/api/admin/surabhi-evaluation`** (API)

It reads real persisted data directly from `surabhi-evaluation/reports/` and `surabhi-evaluation/logs/`:
- `baseline.json` (pre-repair live `/api/surabhi` baseline)
- `latest-summary.json` (most recent evaluation run metrics)
- `iterations.json` (iteration-by-iteration before/after history)
- `knowledge-gaps.json` (honestly logged missing authoritative topics pending expert veterinary review)
- `held-out-summary.json` (locked unseen evaluation set score)
- `latest-traces.json` (redacted sample failure/pass traces)

**Important Notice:** Benchmark pass rates measure adherence to this evaluation suite's safety, routing, grounding, and conversation-memory invariants. They do **not** guarantee real-world clinical veterinary accuracy. All knowledge gaps and unreviewed cards remain marked `pending_expert_review` / `source_checked_draft` until verified by qualified veterinarians.
