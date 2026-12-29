# GOKUL — Multi-Agent Task Ownership Map

| Agent | Role | Owned Scope | Status (Slice 1) |
| :--- | :--- | :--- | :--- |
| **Agent 01** | Lead Architect & Game Director | Integration plan, `src/game/types/gokul.ts`, `docs/*`, route isolation | Active |
| **Agent 02** | Game Engine & World Dev | `src/game/engine/GokulScene.ts`, collision, camera, lighting, map loading | Active |
| **Agent 03** | Art Direction, Pixel Art & UI | `public/gokul-assets/*` integration, `GokulApp.tsx`, `GokulPanels.tsx`, asset manifest | Active |
| **Agent 04** | Go Vigyana, Husbandry & Genetics | `src/game/data/breeds.ts`, animal care/milk/training rules in `simulation.ts` | Active (Level 1) |
| **Agent 05** | Krishi, Crafting & Rural Tech | Crops, farm plots, dung cakes & Jeevamrita recipes in `items-and-recipes.ts` & `simulation.ts` | Active (Level 1) |
| **Agent 06** | Economy, Progression & Mgmt | Panam, Seva, Gram Haat trades, Level 2 progression checks | Active (Level 1) |
| **Agent 07** | Bharatiya Samskriti & Knowledge | Mandir Devata choice, Puja, `src/game/data/knowledge-entries.ts` (*Go Vigyana Grantha*) | Active (Level 1) |
| **Agent 08** | Data, Persistence & Integration | `src/game/services/save-service.ts`, `/gokul` lazy route, nav entry points | Active |
| **Agent 09** | QA & Playtesting | Deterministic checks, `tsc`, `next build`, browser playtest verification | Active |

## Coordination Rules
- No two agents modify the same file simultaneously.
- All simulation state changes flow exclusively through pure functions in `src/game/systems/simulation.ts` and persist via `save-service.ts`.
- Visual rendering (`GokulScene.ts`) communicates via clean typed callbacks/snapshots and never mutates save storage directly.
