# GOKUL — Technical Architecture

## Integration with Existing GoMitra Application
- **Host Framework:** Existing Next.js `14.2.15` (App Router), React `18.3.1`, TypeScript `5.6.3`, Tailwind CSS `3.4.14`.
- **Active Game Renderer (HD-2D):** **Three.js** (`three` `0.188.x`), lazy-loaded strictly on `/gokul` via `next/dynamic(..., { ssr: false })` — zero impact on existing routes.
- **Preserved 2D Fallback:** `src/game/engine/GokulScene.ts` (Phaser 3 tilemap renderer) remains intact in the repo for reference/fallback.
- **Typography Standard:** Inherits GoMitra's mandatory **Ultra + Slabo 27px** pairing (`AGENTS.md`).
- **Route Isolation:** `AppShell.tsx` hides legacy `Navbar`, `SidebarNav`, and `BottomNav` on `/gokul` (same pattern as `/` and `/vision`).
- **No Destructive Changes:** Zero edits to existing database migrations, Supabase RLS, `/api/surabhi`, `offlineDB` (`GoMitraOfflineDB`), or existing feature modules.

## Module Layout (`src/game/`)
- `src/game/types/gokul.ts` — Shared immutable TypeScript contracts & versioned save format (`GokulSaveStateV1`), with backward-compatible optional `player.pos3d` in glTF Y-up metres.
- `src/game/data/breeds.ts` — Indigenous Indian cattle breeds & illustrative game-balancing stats.
- `src/game/data/items-and-recipes.ts` — Items, crops, crafting recipes, starter market catalogue, and Level 2 upgrade requirements.
- `src/game/data/knowledge-entries.ts` — *Go Vigyana Grantha* entries linking gameplay discoveries to GoMitra routes.
- `src/game/services/save-service.ts` — Dedicated local persistence (`localStorage` key `gomitra_gokul_save_v1`, versioned migration hook, anti-clock-manipulation timestamp clamping). Future cloud-sync maps cleanly onto Supabase additive migrations.
- `src/game/systems/simulation.ts` — Pure deterministic simulation functions (animal care, milk schedule guards, bullock training, farming timers, crafting, atomic buy/sell, Mandir Puja, Vanam gathering, Level 2 eligibility).
- `src/game/engine3d/gokulAssets.ts` — Typed Three.js asset loader adapted from `Gokul_Level1_HD2D_GLB_Pack`: caches GLBs via `GLTFLoader`, applies crisp `NearestFilter` / `alphaTest: 0.5` on `HD2D_` pixel materials, exposes `setRoofVisible()`, and builds pixel-crisp player & cattle billboards with ground-contact shadows.
- `src/game/engine3d/GokulWorld3D.ts` — Self-contained HD-2D Three.js world engine: instantiates `scene/scene_layout.json` modularly (never loading `gokul_level1_demo.glb` alongside it), elevated orthographic player-following camera with damping, warm day-night directional shadow lighting (`PCFSoftShadowMap`), animated pond water & foliage wind sway, auto-hiding shelter roofs (`goshala`, `shilpashala`), dynamic 3D `young`→`mature` crops per `save.farmPlots`, box + elliptical water collision (bridge-exempt), camera-relative 8-directional movement, and contextual `[E]` prompts.
- `src/game/engine/GokulScene.ts` — Preserved Phaser 3 2D tile-based fallback renderer.
- `src/game/ui/GokulApp.tsx` & `GokulPanels.tsx` — Onboarding flow, preload progress / error overlays, minimal HUD (including shelter `Roofs` toggle), and contextual frosted warm-parchment panels.

## Static Assets
- **Active HD-2D 3D pack:** `public/gokul-level1/` (172 files from `Gokul_Level1_HD2D_GLB_Pack/Gokul_Level1_HD2D_GLTF/` — `asset_manifest.json`, `models/`, `scene/`, `sprites/`).
- **UI icons / Devata art / 2D fallback:** `public/gokul-assets/` (124 files from `Gokul_Level1_Asset_Pack`).
- Existing `public/images/` assets remain untouched.

## Future Cloud Architecture (Phase 9 — Not Applied Yet)
Additive Supabase tables (`gokul_saves`, `gokul_animals`, `gokul_farm_plots`, `gokul_transactions`) with strict `auth.uid()` RLS policies and server-side atomic RPC validation will be proposed for approval only once authentication is connected.
