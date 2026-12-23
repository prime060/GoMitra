# Surabhi AI Quality Lab — Stage 1 Architecture Report & Implementation Plan

## 1. How Surabhi Currently Works
Surabhi (`POST /api/surabhi` -> `evaluateRagRequest` in `src/lib/ai/rag.ts`) executes a hybrid deterministic-first, optional-Gemini pipeline grounded in *Go Sanjeevani*:
- **Local Deterministic Mode (Default / Currently Active)**: Runs 100% offline/locally with zero external API keys required (`hasLiveGemini === false` when `GEMINI_API_KEY` is absent). Uses `SEED_CHUNKS` (`52` verified & published book records) and `GO_SANJEEVANI_CATALOG` (`293` sections, including `10` flagged `Needs Review` / physically damaged).
- **Gemini-Enabled Mode**: When `GEMINI_API_KEY` is configured cleanly in `.env.local`, `/api/surabhi` embeds `HEALTH_QUESTION`/`BOOK_QUESTION` queries via `text-embedding-004` against Supabase `match_book_chunks` (when Supabase is configured), runs deterministic `evaluateRagRequest` for safety/citations/routing, and invokes `gemini-1.5-flash` via `buildSurabhiPrompt` (`src/lib/ai/prompts.ts`) ONLY for concise `grounded_answer` conversational phrasing. Emergency, greeting, casual, language-switch, unverified-OCR block, photo screening, detailed multi-option format, and strict refusal paths always remain deterministic.

## 2. Message Flow Through the System
1. **Frontend (`src/components/surabhi/SurabhiAssistant.tsx`)**: Captures text, voice transcription (`SpeechRecognition`), optional photo (`photoBase64`), and selected `language` (`en` | `te` | `hi`), trims active history (`last 8 turns` with `citations`), and `POST`s to `/api/surabhi`.
2. **Normalizer (`src/lib/ai/normalizer.ts`)**: `normalizeInput` runs input language detection, edit-distance typo rescue (`editDistance <= 2` against `KNOWN_FARMER_VOCAB`), regex concept expansion (`CONCEPT_RULES`), ingredient extraction, explicit section code detection, and emergency triage check (`triage-rules.ts`).
3. **Conversation Memory (`src/lib/ai/context.ts`)**: `buildConversationMemory` slices recent history after greetings/thanks (`SOCIAL_BOUNDARY_REGEX`), resolves prior cited `BookChunk[]` (`lastChunks`, `activeChunks`), extracts `ProvidedDetails`, and calls `detectPendingClarification`.
4. **Intent Classifier (`src/lib/ai/intent.ts`)**: `classifyIntent` routes messages across `EMERGENCY`, `LANGUAGE_CHANGE`, `GREETING`, `CASUAL_CONVERSATION`, `FOLLOW_UP`, `CLARIFICATION`, `BOOK_QUESTION`, and `HEALTH_QUESTION`.
5. **Retriever (`src/lib/ai/retriever.ts`)**: `retrieveVerifiedBookKnowledge` filters off-book drug/combination queries, enforces `verification_status === 'Verified' | 'Published'`, applies scoped lookups (`lactation_only`, `ingredient_lookup`, `section_lookup`), and runs token + symptom scoring with thresholding (`score >= 18` or `tokenHits >= 2 && score >= 14`).
6. **Formatter & Generator (`src/lib/ai/generator.ts`, `src/lib/ai/formatter.ts`)**: Formats greetings, casual chat, clarifications, follow-ups, or 5-tier Natural-First structured *Go Sanjeevani* guidance (`Wheat` Food -> `Leaf` Herbal -> `Bowl` Traditional -> `Pill` Ayurvedic -> `Hospital` Pharma/Homeopathy) alongside separated Precautions, Vet Oversight, and Citations.

## 3. Existing Diagnostics Available (and Extension Plan)
Currently, `RagDecision` exposes `kind`, `intent`, `responseLanguage`, `mode`, `content`, `matchedChunks`, `flaggedCatalogEntry`, `triageAlert`, `citations`, `refusal`, and `emergency`. It computes `normalized`, `memory`, `classified`, and `retrieval` internally without returning them.
- **Non-Breaking Extension**: Add an optional `diagnostics?: SurabhiDiagnostics` object on `RagDecision` and `/api/surabhi` responses exposing: `classifiedIntent`, `memorySnapshot`, `normalizedInput`, `retrievalTrace` (scope, tokens, scoredTop, rejectedChunks, selectedChunkIds), `citationValidation`, and `executionMode` (`local_deterministic` | `gemini_enabled`). Existing UI consumers ignore extra JSON fields cleanly.

## 4. Reusable Existing Components
- `src/lib/ai/rag.ts`, `normalizer.ts`, `context.ts`, `intent.ts`, `retriever.ts`, `triage-rules.ts`, `formatter.ts`, `generator.ts`
- `src/lib/data/seed-book.ts` (`SEED_CHUNKS`, `GO_SANJEEVANI_CATALOG`, `getLocalizedBookChunk`)
- `scripts/test-safety.ts` & `scripts/test-i18n.ts` assertions & multilingual script purity checks
- `src/components/admin/AdminPortal.tsx` & `src/components/common/SidebarNav.tsx` visual design tokens & navigation shell

## 5. Non-Breaking Integration Design
- **Isolated Storage (`data/quality-lab/`)**: `personas.json` (100 saved Indian farmer profiles), `regressions.json` (permanent regression cases), `state.json` (budget/config, pause/resume checkpoint, usage ledger, runs, root-cause groups, engineering proposals). Zero production Supabase tables, `SEED_CHUNKS`, or user herd records are ever touched by simulated data.
- **Local-First Hybrid Cost Guard (`src/lib/quality-lab/budget.ts`)**: All paid LLM/Gemini switches default to `OFF`; simulation uses saved personas + deterministic scenario generators + optional budgeted Gemini phrasing; auditor uses code rules + backend diagnostics first.
- **Isolated Engineering Branch Workflow (`src/lib/quality-lab/engineering-agent.ts`)**: Agent 3 writes proposals and isolated git worktree/branch patches (`fix/quality-lab-...`) and runs regressions there; merging to `main`, deploying, or altering verified medical data/safety policies is strictly blocked without explicit human approval.
