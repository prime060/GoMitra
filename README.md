# GoMitra (గోమిత్ర / गोमित्र) 🐄🌿
### Production-Ready Mobile-First Cattle Healthcare PWA Grounded in "Go Sanjeevani"

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20%2B%20pgvector-emerald?logo=supabase)](https://supabase.com/)
[![Google Gemini](https://img.shields.io/badge/AI-Gemini%201.5%20Flash-orange?logo=google)](https://ai.google.dev/)
[![Offline PWA](https://img.shields.io/badge/PWA-Offline%20First-green)](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)

---

## 📖 Project Purpose
**GoMitra** is a mobile-first Progressive Web Application designed for Indian cattle owners, dairy farmers, and rural paravets (Pashu Sakhis / Gopalamitras). It delivers culturally rooted, clinically verified traditional cattle healthcare wisdom exclusively retrieved from the Telugu reference treatise **"Go Sanjeevani"**, paired with digital herd records, natural nutrition planning, and proactive veterinary health calendars.

---

## 🛡️ Core Safety Principles
1. **Zero Hallucination of Medical Knowledge**: Surabhi AI **never** invents treatments, ingredients, quantities, dosages, or preparation procedures. Every remedy is directly grounded in verified excerpts from *Go Sanjeevani*.
2. **Honest Uncertainty & Fallback Refusal**: If information is absent from the book, Surabhi explicitly states so in Telugu, Hindi, or English, and directs the farmer to a registered veterinarian.
3. **Emergency Red-Flag Interceptor**: Acute life-threatening conditions (acute bloat with gas distress, dystocia/stuck calf, suspected anthrax bleeding, hemorrhagic septicemia) trigger an immediate **Emergency Alert Banner** and direct one-click dialer to the **National Livestock Helpline (1962)**.
4. **Photographic Non-Diagnostic Guardrail**: Photographs uploaded by farmers receive objective visual observations only; the application never diagnoses internal or infectious diseases from photos.
5. **Community Knowledge Quarantine**: Farmer community discussions are marked with prominent warnings (*"Farmer Experience - Unverified Post"*) and are strictly isolated from the AI RAG store.

---

## 📱 Rural-First Design & Accessibility
- **Tri-Lingual First**: English, Telugu (తెలుగు), and Hindi (हिन्दी) with seamless one-tap switching.
- **Voice-In & Audio-Out**: Web Speech recognition for hands-free queries in rural cattle sheds, plus audio recitation of remedies for semi-literate farmers.
- **Offline-First Resilience**: Local IndexedDB storage (via Dexie.js) preserves cattle profiles, health incident logs, upcoming vaccination reminders, and verified remedies without an active internet connection.
- **Large Tactile Touch Targets**: Minimum 48px to 56px touch controls with high-contrast color scheme for outdoor sunlight visibility.

---

## 🏗️ Architecture & Modules

### Modules
| Module | Purpose |
| :--- | :--- |
| **1. Surabhi AI** | Voice-enabled cattle health assistant grounded in *Go Sanjeevani* with emergency triage. |
| **2. My Cows** | Individual animal profiles, breed classification, lactation status, and medical history. |
| **3. Book Library** | Digitized digital codex of *Go Sanjeevani* with page-number fidelity and audio playback. |
| **4. Nutrition Chart** | Ration calculator (dry/green fodder, concentrate, minerals) and traditional galactagogues. |
| **5. Farmer Community** | Peer experience sharing with mandatory safety watermarks (isolated from AI store). |
| **6. Health Calendar** | Routine vaccination (FMD, HS, BQ), deworming, and 21-day estrus/heat cycle alerts. |
| **7. Veterinary Admin** | Backoffice portal for registered veterinarians to verify ingested book chunks (`is_verified = true`). |

---

## 🗄️ Database Schema & Supabase Migrations
The SQL migrations reside in `supabase/migrations/`:
- `001_initial_schema.sql`: Core entity tables (`profiles`, `cows`, `health_records`, `reminders`, `community_posts`).
- `002_book_knowledge_and_vector.sql`: `book_chapters`, `book_chunks` with `vector(768)` embeddings, HNSW index, and `match_book_chunks` RPC.
- `003_rls_security_policies.sql`: Row-Level Security (RLS) policies enforcing multi-tenant isolation.
- `004_seed_go_sanjeevani_sample.sql`: Seed data with authentic *Go Sanjeevani* chapters and verified remedies.

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 18+ or 20+
- npm or pnpm

### 2. Installation
```bash
git clone https://github.com/prime060/GoMitra.git
cd GoMitra
npm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env.local` and set your credentials:
```bash
cp .env.example .env.local
```
Configure your keys:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
GEMINI_API_KEY=your-google-gemini-api-key
```
*(Note: GoMitra includes complete offline seed mocks, so the application runs immediately even before backend keys are provided!)*

### 4. Running the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Running the Safety & Grounding Test Suite
```bash
npm test
```
Verifies:
- Detection of acute veterinary emergencies (bloat, dystocia, anthrax signs).
- Accurate citation of *Go Sanjeevani* book pages and ingredients.
- Rejection of unverified/modern pharmaceutical hallucination attempts.

### 6. Building for Production
```bash
npm run build
npm start
```

---

## 📄 License & Medical Disclaimer
**Medical Disclaimer**: GoMitra is an educational and traditional care reference system grounded in the historical ethnoveterinary literature of *Go Sanjeevani*. It is **not** a substitute for clinical diagnosis or treatment by a registered veterinary doctor. For acute emergencies or persistent illness, immediately consult a registered veterinary practitioner or call **1962**.
