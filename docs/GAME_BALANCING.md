# GOKUL — Game Balancing Parameters (Level 1 Provisional)

> All values below are **illustrative gameplay abstractions** tuned for an engaging first 30-minute loop, subject to playtest refinement.

## Starter Resources (Gokul Level 1)
- **Panam:** `250`
- **Seva:** `0`
- **Cows:** `1` (Gir or Sahiwal; valid lactation history)
- **Working Bullocks:** `1` (Kangayam or Hallikar; non-breeding working animal)
- **Farm Plots:** `3`
- **Starter Items:** `4` Fodder, `3` Water, `2` Napier seeds, `2` Jowar seeds, `2` Palak seeds, `1` Jaggery, `1` Pulse Flour, `1` Soil, `1` Broom, `1` Milk Pail, `1` Sickle

## Starter Fodder & Crops
| Crop | Seed Cost (Panam) | Accelerated Timer | Harvest Yield |
| :--- | ---: | ---: | ---: |
| Palak | 10 | 45 s *(prototype; doc ref 20 min)* | 3 |
| Bhindi | 15 | 60 s | 3 |
| Jowar (fodder) | 15 | 55 s | 4 |
| Brinjal | 20 | 75 s | 3 |
| Tomato | 25 | 75 s | 3 |
| Napier grass (fodder) | 25 | 90 s | 5 |
| Green gram | 30 | 85 s | 3 |
| Pumpkin | 35 | 100 s | 2 |
| Lucerne (legume fodder) | 40 | 120 s | 4 |

*(Slice 1 uses compressed live playtest timers so players experience growth, harvesting, crafting, and selling within the first few minutes; production timers remain easily configurable in `items-and-recipes.ts`.)*

## Crafting Recipes (Level 1 Shilpashala)
- **Dung Cakes:** `2` Fresh Dung → `3` Dung Cakes (sell `5` Panam each)
- **Jeevamrita:** `2` Fresh Dung + `1` Gomutra + `1` Jaggery + `1` Pulse Flour + `1` Water + `1` Soil → `1` Batch (sell `70` Panam or apply to plot)

## Gokul Level 2 Upgrade Requirements (Weighted Development Score)
- `>= 400` Panam
- Welfare average `>= 70%`
- At least `1` Dung Cake or Jeevamrita crafted
- At least `1` crop harvested
- At least `1` basic bullock training session completed
- At least `1` Mandir Puja completed
- At least `1` Gram Haat sale completed
