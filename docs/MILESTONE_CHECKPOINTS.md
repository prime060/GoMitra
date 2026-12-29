# GOKUL — Milestone Checkpoints

## Baseline Before Milestone 1 (2026-12-28)
- Existing GoMitra app routes (`/`, `/vision`, `/cows`, `/surabhi`, `/library`, `/nutrition`, `/calendar`, `/community`, `/admin`, `/quality-lab`) verified intact.
- Existing `/gokul` runs Three.js HD-2D vertical slice (`src/game/engine3d/GokulWorld3D.ts`) using `public/gokul-level1/` (`scene_layout.json`, 42 requests, `0` console errors, `0` 404s).
- Legacy Phaser 2D renderer preserved at `src/game/engine/GokulScene.ts`.
- Supplied three-map expansion assets located at `C:\Users\DELL\Downloads\GoMitra_Three_Map_Expansion_Pack\GoMitra_Three_Map_Expansion\` (136 GLBs, 53 animation sheets, 28 audio clips, 8 PBR material sets, 3 map layouts) — queued for Milestones 2–10.
- `npx tsc --noEmit` passing (`0` errors).
- `data/quality-lab/state.json` intentionally left unstaged (pre-existing runtime file).

## Milestone 1: Interactive Camera System (Verified — 2026-12-28)
- Reusable `src/game/engine3d/Hd2dCameraController.ts`:
  - Full 360° horizontal orbit (mouse drag, trackpad drag/horizontal swipe, single-finger touch)
  - Pitch clamped to `24°–62°` above horizontal + ground height floor (`y >= 2.4m`)
  - Orthographic zoom via `viewHeight` scaling strictly clamped to `0.8×–1.2×` (`±20%` of default viewing dimensions — verified `Zoom 125%` max in / `Zoom 83%` max out) via mouse wheel, trackpad pinch (`ctrlKey`), and mobile two-finger pinch
  - Smooth damping & exponential interpolation
  - Camera reset button (`R` shortcut + HUD **Reset View** button with golden active highlight)
- Raycast-based player visibility occlusion fading (buildings, roofs, trees) verified smoothly semi-transparent on `Gokul Sabha`, with isolated per-mesh cloned materials so non-occluding instances stay crisp.
- Camera-relative WASD/Arrow movement and screen-relative 4-dir sprite facing after any orbit rotation.
- Expanded blended horizon ground skirt + subtle distant rolling hills ring so 360° orbit feels naturally enclosed.
- UI isolation verified (dragging/wheeling inside modals does not orbit or zoom camera).
- `npx tsc --noEmit` passing (`0` errors); `0` console errors and `0` failed requests on `/gokul`.

## Milestone 2: Multi-Map World Architecture (Verified — 2026-12-28)
- Copied `GoMitra_Three_Map_Expansion_Pack` (`models/`, `scene/`, `sprites/`, `audio/`, `textures/`, `asset_manifest.json`) into `public/gomitra-expansion/`.
- Central `src/game/engine3d/WorldManager.ts` manages map registry, lazy metadata preloading, shared GLB cache, triangle-diagonal `sampleTerrainHeight()`, safe arrival resolution, and audio crossfade hook slot (`onMapChange`).
- Chunk-streamed Three.js engine `src/game/engine3d/GokulMultiMapWorld.ts` powers all three routes independently (never loading `*_world.glb` alongside `layout.json` and never loading all three scenes simultaneously):
  - `/gokul` — **Gokulam** (`120 × 120m`, `520` modular objects)
  - `/gokul/forest` — **Forest** (`300 × 300m`, `1,784` modular objects, river, footbridges, cave trail)
  - `/gokul/marketplace` — **Marketplace** (`70 × 65m`, `131` modular objects, 10 shops + cattle paddock)
- Confirmed gateway transition system verified end-to-end (`Gokulam → Marketplace`): `"Do you want to enter the Marketplace?"` (`No` disarms cleanly until leaving trigger zone and re-entering; `Yes` preloads destination metadata, persists shared state + safe arrival offset, fades smoothly, and navigates cleanly without auto-triggering return gate).
- Shared state (`panam`, `seva`, `gokulLevel`, `animals`, `farmPlots`, `inventory`, `posByMap`, `pendingArrival`) verified preserved across maps.
- Distant mountain/hill silhouette ring + wide blended outer skirt + atmospheric perspective fog hide map boundaries across 360° orbit.
- `Gokul World Atlas` modal lists all three connected realms cleanly with zero clipping.
- `npx tsc --noEmit` passing (`0` errors); `0` Next.js overlays and `0` failed requests across `/gokul`, `/gokul/marketplace`, and `/gokul/forest`.

## Milestone 3: Gokulam — Expansive Living Cattle Sanctuary (Verified — 2026-12-28)
- Added typed animated sprite loader `src/game/engine3d/spriteAnimator.ts` (nearest-neighbor filtering, `origin.y` foot grounding, `cameraRelativeFacing`, event hooks, texture caching for all 53 expansion sprite sheets).
- Added welfare-aware autonomous cattle AI `src/game/engine3d/CattleBehaviorController.ts` (`idle` with tail swish, `walking`, `grazing`, `drinking`, `resting`, `ruminating`, `looking_at_player`, `returning_to_goshala`) with obstacle avoidance, inter-animal spacing, evening/fatigue return to Goshala, hydration check toward the water trough, and live prompt tracking.
- Added ambient animated wildlife in Gokulam: butterflies across Gochar Bhumi & Mandir courtyard, dragonflies skimming above Jalashaya pond, and birds gliding over tree canopies.
- Verified in browser (`http://localhost:3000/gokul`, `1440×900`): `10/10` animated sheets returned `200`, `0` failed requests, `0` console errors, `0` overlays, live prompt **`E Attend to Gauri — Gir • Attentive to you`**.

## Milestone 4: Forest — Large Exploration Environment (Verified — 2026-12-28)
- Added autonomous shy spotted deer controller `src/game/engine3d/ForestWildlifeController.ts` using the 6-frame `deer_walk` sprite sheet (gentle exploration + moving away respectfully when humans approach within `6.8m`).
- Mounted native 3D wildlife models (`peacock`, `bonnet_macaque`, `indian_squirrel`) with subtle idle breathing, plus animated butterflies, river-crossing dragonflies, and gliding canopy birds in `/gokul/forest`.
- Added responsible botanical discovery & gathering hotspots (`Nimba Grove Discovery`, `Vamsha Bamboo Patch`, `River Crossing Herbs`, `Deer Clearing Flora`, `Granite Cave Trail`) wired to the existing `Vanam Forest Trail` panel and Grantha system.
- Verified in browser (`http://localhost:3000/gokul/forest`, `1440×900`): `41/41` requests returned `200` (`11/11` target sprites/GLBs), `0` console errors, `0` overlays, spotted deer & birds live on trails, **`E Vamsha Bamboo Patch`** triggered and opened cleanly.

## Milestone 5: Marketplace — Living Indian Gram Haat (Verified — 2026-12-28)
- Added `src/game/engine3d/MarketNpcController.ts` animating 10 stall vendors and 9 strolling villagers/farmers/sevaks using the 12 NPC sheets (`idle`, `walk`, `talk`), facing approaching players, and showing cooldown-gated proximity dialogue bubbles (projected from 3D world space, never continuously open).
- All 10 market shops + `Cattle_Trading_Paddock` wired cleanly to the atomic `Gram Haat` trading panel (buying `Green Fodder` updated `Panam 250 → 242`, `Green Fodder 4 → 5`).
- Verified `13/13` animated sheets loaded `HTTP 200`, `0` console errors, `0` failed requests, `0` overlays, and unclipped `Gram Haat Marketplace` header (`y = 84.61px`) after applying `maxHeight: 82vh` across all modal cards in `GokulPanels.tsx`.

## Milestone 6: Comprehensive Player Animation System (Verified — 2026-12-28)
- Added central state machine `src/game/engine3d/PlayerAnimationController.ts` driving all 17 articulated HD-2D 6-frame player actions (`idle`, `walk`, `run`, `stairs`, `well`, `plant`, `pet`, `feed`, `water`, `darshan`, `sweep`, `milk`, `pickup`, `carry`, `harvest`, `craft`, `talk`) across all three maps with frame event hooks ready for Milestones 8–9 `AudioManager`.
- Wired slope-aware `stairs`, well rope/bucket `well`, farm `plant`/`water`/`harvest`, cattle `feed`/`pet`/`milk`/`sweep`, Mandir `darshan` (*Anjali Mudra*), crafting `craft`, forest `pickup`, and market `talk` animations plus transient green action feedback pill.
- Fixed QA-caught bug where `spawnGokulamCattle()` accidentally nulled `this.playerAnim`; re-verified smooth movement and actions on `/gokul` (`player_idle`, `player_walk`, `player_run`, `player_stairs`, `player_well` all `HTTP 200`, `Drawing Water from Well` action pill + toast verified, `0` errors).

## Milestone 7: World Animations & Environmental Life (Verified — 2026-12-28)
- Added `src/game/engine3d/WorldEnvironmentFX.ts` (GPU-lightweight `InstancedMesh` falling dry leaves, drifting sunlit pollen/dust motes, animated `water_normal.png` river/pond ripple scrolling, dynamic breeze modulation driving tree/bamboo/grass sway, and pooled water-splash droplet bursts for well/watering actions).
- Verified on `/gokul/forest` (`water_normal.png` `HTTP 200`, `47/47` requests `200`, `0` console errors, `0` overlays) and `/gokul` (`50/50` requests `200`, `0` console errors, `0` overlays).

## Milestones 8 & 9: Centralized Spatial Audio Engine & Map-Specific Sound Design (Verified — 2026-12-28)
- Added singleton Web Audio mixer `src/game/engine3d/AudioManager.ts` (7 buses: `master 75%`, `music 25%`, `ambience 20%`, `animal 30%`, `npc 35%`, `action 60%`, `ui 50%`; dynamics compressor limiter, `12`-voice concurrency cap, ducking, cooldowns, gapless WAV crossfades, HRTF 3D spatial loops, autoplay-safe unlock on first gesture).
- Map-specific beds: Gokulam (`gokulam_bansuri.wav` + `gokulam_ambience.wav` + spatial `breeze_spatial_loop.wav` + rare `cow_soft_moo` & `forest_bird_chirps`), Forest (`forest_ambience.wav` + spatial `river_spatial_loop.wav` & `insects_spatial_loop.wav`, no continuous music), Marketplace (`market_ambience.wav` + `market_chime`).
- Wired surface-specific footsteps (`step_dirt_*`, `step_grass_*`, `step_stone_*`) and action SFX (`well_rope_bucket`, `planting_soil`, `water_splash`, `temple_bell` w/ ducking, `broom_sweep`, `milk_pour`, `ui_click`) directly to `PlayerAnimationController` event frames.
- Added `src/game/ui/AudioSettingsControl.tsx` HUD mixer popover with `localStorage` persistence (`gomitra_audio_prefs_v1`).
- Verified in browser (`http://localhost:3000/gokul`, `1440×900` & `390×844`): all audio files returned `HTTP 200`, defaults exact (`75% / 25% / 20% / 60%`), mute persistence across reload verified, footsteps triggered `HTTP 200`, mobile HUD fits cleanly (`13.5..303.7px`), `0` console errors, `0` failed requests.

## Milestone 10: Graphical Enhancements & Presets (Verified — 2026-12-28)
- Added `src/game/engine3d/GraphicsConfig.ts` with `localStorage`-persisted **`Performance`**, **`Balanced`**, and **`Cinematic`** presets controlling pixel ratio (`1.0× / 1.5× / 2.0×`), shadow map size (`1024 / 2048`), `PCFShadowMap` vs `PCFSoftShadowMap`, ACES Filmic exposure (`1.12 / 1.15 / 1.18`), rim lighting, and lazy `EffectComposer` + `RenderPass` + selective `UnrealBloomPass` + `OutputPass` (active only in `Cinematic`).
- Wired live preset switching into Pause menu (`GokulPanels.tsx` / `GokulApp.tsx`) and `GokulMultiMapWorld.ts`.
- Verified `Cinematic` selective bloom renders crisply with `0` WebGL/console errors and persists across reload; Audio Mixer (`w-72`) spacing crisp (`Mute All` single-line).
- Final full-regression pass: `/gokul`, `/gokul/forest`, `/gokul/marketplace`, `/`, `/vision`, `/cows`, and `/surabhi` all returned `HTTP 200` with `0` overlays, `0` failed requests, and `0` console errors.
- `npx tsc --noEmit` passing (`0` errors).
