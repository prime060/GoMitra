# GOKUL — QA & Playtest Plan

## Automated / Type Checks
- `npx tsc --noEmit` — zero TypeScript errors across `src/` including `src/game/`.
- `npm run build` — full Next.js production bundle passes with `/gokul` lazy-loaded.

## Phase 1 & Vertical Slice Acceptance Checklist
- [ ] Entering `/gokul` from GoMitra navigation works cleanly; exiting returns to `/` or `/cows` with existing chrome intact.
- [ ] All supplied sprite sheets, atlases, terrain tiles, and `gokul_level1.json` load with HTTP `200` and crisp nearest-neighbor scaling.
- [ ] Onboarding lets the player pick Name, Gokul Name, Gir/Sahiwal cow, Kangayam/Hallikar bullock, and one of 4 equal-value Devatas (with real Devata artwork).
- [ ] WASD / Arrow keys move the player smoothly in 4 directions with matching walk/run (Shift) animations; camera follows smoothly within world bounds.
- [ ] Ground-footprint collisions prevent walking through buildings, well, water tiles, and tree trunks (while allowing natural passage near roofs).
- [ ] Contextual `[E]` prompts appear cleanly near Goshala/Cattle, Farm Plots, Shilpashala, Gram Haat, Mandir, Gokul Sabha, and Vanam entrance.
- [ ] Cattle care (feed, water, groom, clean, milk, dung, gomutra) updates persistent state; repeated clicks cannot duplicate milk/dung.
- [ ] Working bullock training progresses skills safely and respects energy/rest limits.
- [ ] Planting → growing → harvesting → crafting (Dung Cakes / Jeevamrita) → selling at Gram Haat → earning Panam completes end-to-end with zero negative inventory.
- [ ] Save persists across browser reload (`localStorage` key `gomitra_gokul_save_v1`).
- [ ] Zero browser console errors and zero regression on existing GoMitra pages (`/`, `/vision`, `/cows`, `/surabhi`, `/library`).
