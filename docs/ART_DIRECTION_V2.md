# GoMitra — Gokulam HD-2D Art Direction V2

## 1. Visual Goal & Reference Philosophy
Transform GoMitra's `/gokul` experience from a flat low-poly diorama into a **warm, luminous, lived-in Bharatiya HD-2D adventure RPG**. Every visual choice prioritizes **richness of silhouette, layered depth, hand-crafted surface variation, warm sunlight, and clear pixel-art figure-ground separation** — never Western fantasy architecture, fictional creatures, or generic neon bloom.

## 2. Color Palette (Warm South Indian Morning)
| Role | Hex / Tone | Notes |
|---|---|---|
| Morning Sunlight | `#FFE6B5` | Low golden key light (`~28°–36°` elevation) |
| Sky Fill / Hemisphere Top | `#FFF5E0` | Warm ivory skylight keeping roofs luminous |
| Bounce / Shadow Fill | `#5A7550` | Cool-sage foliage bounce (no crushed black shadows) |
| Atmospheric Horizon Haze | `#E8DFC5` | Soft aerial perspective blending distant hills |
| Red Laterite Pathway | `#9E5A38` → `#B36E45` | Pebbled irregular edges fading into damp grass |
| Rich Pasture Grass | `#4D6D2E` → `#6B8C3B` | Multi-tone mottled patches + sunlit yellow-green highlights |
| Fertile Farm Soil | `#3C281B` → `#523624` | Damp darkened furrows when watered |
| Weathered Terracotta Tiles | `#A94426`, `#C45930`, `#8B3A21` | Per-tile variation + subtle moss crevices |
| Dressed Granite & Temple Stone | `#6E695F` → `#8A8376` | Warm grey granite with lichen & ochre dust |
| Aged Teak Timber | `#4A2E1B` → `#633D24` | Visible grain, carved joints, oiled sheen |
| Sacred Brass & Deepam Glow | `#D99B26` / `#FFBE55` | Selective restrained emissive highlights |
| Shallow → Deep Pond Water | `#4B9B8C` → `#1B525A` | Depth absorption over pebbled bed + Fresnel sky glint |

## 3. Architectural Language (Unmistakably Indian)
- **Dravidian Stone Mandir**: Stepped *adhishthana* granite plinth, carved pillar porch (*mandapa*), dark recessed sanctum lit by warm brass *deepam* lamps, multi-tiered *vimana/shikhara* with *kudu* niches and brass *kalasha* finial, stone steps flanked by subtle rice-flour *kolam*, hanging brass bell, and adjacent *Tulasi Vrindavana*.
- **Open-Sided Traditional Goshala**: Dressed granite base plinth, teak pillars with carved brackets, exposed rafters and purlins, pitched weathered terracotta tile roof with ridge caps, woven bamboo wind screen, overflowing hay manger, granite water trough, hanging lantern, earthen milk pots, and grass broom.
- **Village Well**: Individual dressed masonry stone courses, weathered wet apron slab with moss, timber A-frame pulley crossbeam, hemp rope, and brass bucket.

## 4. Vegetation Rules (Zero Sphere / Icosphere Canopies)
- **Banyan (*Vata*)**: Gnarled buttressed trunk, curved fractal branching limbs, hanging aerial prop roots grounded to soil, layered alpha-masked leaf-cluster cards with `customDepthMaterial` cutout shadows and gentle breeze sway.
- **Neem (*Nimba*)**: Curved slender bark-textured trunk, forked branches, fine feathery pinnate alpha-masked leaf-cluster cards catching golden rim light.
- **Ground Layer**: Instanced curved grass blades, tall fodder *Napier* rows, wildflowers, damp-edge reeds, scattered granite rocks, and fallen dry leaves placed in natural ecological clusters (denser around pond, tree roots, and fence lines; worn clear along footways).

## 5. Pixel-Art & Camera Composition
- **Camera**: Gentle low-FOV elevated perspective (`fov: 28°`) as the default cinematic exploration camera — creates natural parallax depth and grounded horizon framing while keeping crisp `NearestFilter` HD-2D sprites upright and readable. Manual `360°` orbit, `±20%` zoom, `R` reset, and smooth close-up focus transitions for Cow / Temple / Well interactions.
- **Sprites**: Strictly `NearestFilter`, `generateMipmaps = false`, `alphaTest = 0.5`, `SRGBColorSpace`, bottom-center ground anchoring (`origin.y`), soft radial contact shadow disc underneath.

## 6. Lighting & Post-Processing Discipline
- **ACES Filmic Tone Mapping** (`exposure: 1.12`–`1.18`), **`PCFSoftShadowMap` (`2048×2048`)** centered on the player.
- **Warm Diagonal God-Rays**: Translucent additive gradient light shafts slanting softly through the Banyan canopy (minimal GPU cost, huge emotional warmth).
- **Selective Restrained Bloom** (`threshold: 0.94`, `strength: 0.20`, `radius: 0.35`): kisses only *deepam* flames, sunlit pond glints, and bright rim highlights — never washes out pixel art or foliage.
- **Readable Shadows**: Warm hemisphere sky + cool sage ground bounce ensure shaded pillars, cow faces, and temple carvings retain crisp detail.

## 7. Honest Asset Provenance & Phase A Benchmark Inventory (`/gokul/art-lab`)
Because Blender and Aseprite GUI authoring tools are not installed in this environment, **Phase A** replaces the prototype geometric assets using **custom code-authored high-detail procedural PBR Canvas textures, multi-part carved 3D geometry, branching fractal trees with alpha-cutout leaf cards, and custom GLSL water/wind shaders** paired with the existing GoMitra animated pixel-art sprites:

| Asset | Phase A Implementation | Status / Future Upgrade Path |
|---|---|---|
| Terrain (`40×40m`) | Sculpted heightfield + splat-blended painted Canvas PBR textures (grass, red earth pathway, damp pond mud, granite steps) + normal/roughness maps | Benchmark Ready (upgradeable with Blender sculpt/splat export) |
| Banyan (*Vata*) & Neem (*Nimba*) | Curved branching tube/limb geometry, aerial roots, bark PBR texture, alpha-masked leaf-cluster cards, cutout shadows, breeze sway | Benchmark Ready (upgradeable with SpeedTree/Blender cards) |
| Dravidian Mandir & Tulasi | Multi-part stepped plinth, carved pillars, tiered *vimana*, *kalasha*, brass *deepam* lights, *kolam* threshold, hanging bell | Benchmark Ready (upgradeable with sculpted Blender GLB) |
| Traditional Goshala & Props | Raised plinth, carved teak pillars, rafters, weathered terracotta roof tiles, manger w/ hay, trough, pots, lantern, broom | Benchmark Ready (upgradeable with sculpted Blender GLB) |
| Village Well | Individual masonry stone ring, A-frame pulley, hemp rope, animated brass bucket, wet mossy apron | Benchmark Ready |
| Pond Water | Custom GLSL shader: depth-based absorption over pebbled bed, dual-layer animated normals, Fresnel sky reflection, rock/shore foam ring | Benchmark Ready |
| Player, Gir Cow, Kangayam Bullock | Existing `sprites/animated/` 6-frame × 4-dir sheets (crisp `NearestFilter`, grounded shadows, live `[E]` interactions + cinematic camera focus) | Ready (future custom Aseprite 8-dir / high-res repaint optional) |
