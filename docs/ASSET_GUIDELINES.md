# GOKUL — Asset Guidelines & Manifest Reference

## Active HD-2D 3D Pack (`public/gokul-level1/`)
- **Source:** Copied verbatim from `Gokul_Level1_HD2D_GLB_Pack/Gokul_Level1_HD2D_GLTF/` (`asset_manifest.json`, `models/`, `scene/`, `sprites/`).
- **Loading Rule:** Load modular GLBs driven by `scene/scene_layout.json` (208 instances across terrain, architecture, vegetation, props). **Never** load `scene/gokul_level1_demo.glb` simultaneously with `scene_layout.json`.
- **Coordinate System:** glTF Y-up metres (`x: -12.3..12.1`, `z: -13.4..12.4`). Camera angle from layout `[18, 25, 29]` scaled for close player-following orthographic view.
- **Pixel-Art Materials (`HD2D_*`):** `magFilter = NearestFilter`, `minFilter = NearestFilter`, `generateMipmaps = false`, `alphaTest = 0.5`, `SRGBColorSpace`, `DoubleSide`.
- **Roof Splitting:** `goshala`, `shilpashala`, `gokul_sabha`, `tamil_house`, `gram_haat`, `fodder_store`, and `storage_shed` expose `__roof*` child nodes controlled via `setRoofVisible(obj, visible)`.
- **Crops:** All 8 crops (`bhindi`, `brinjal`, `jowar`, `lucerne`, `napier`, `palak`, `pumpkin`, `tomato`) ship with both `*_young.glb` and `*_mature.glb`. Static baked crops in `scene_layout.json` are skipped at runtime so `save.farmPlots` drives live 3D crop rows.
- **Actor Billboards:**
  - Player: `sprites/actors/player_48x64.png` (`192 × 256`, 4 cols × 4 rows: `south=0, west=1, east=2, north=3`, 7 fps walk / 10 fps run).
  - Starter Cattle: Per-breed 4-direction sheets `sprites/actors/{gir_cow,sahiwal_cow,kangayam_bullock,hallikar_bullock}_112x96.png` (`448 × 96`, 4 cols × 1 row: `south=0, west=1, east=2, north=3`). Standing frames only — no walk cycle exists in v1.
- **Collision:** Ground-plane `colliders` (`type: 'box'` rotated conservatively around Y, plus `type: 'zone' && shape: 'ellipse'` on `village_pond` with `wooden_bridge` deck exempted).

## Preserved 2D Pack (`public/gokul-assets/`)
- Still supplies crisp UI inventory item icons (`/gokul-assets/items/*.png`), starter cattle/Devata onboarding portraits, and the preserved Phaser 3 2D fallback (`src/game/engine/GokulScene.ts`).
