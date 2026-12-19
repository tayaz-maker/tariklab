# ADDICTED

18+ thirty-day addiction RPG in pixel art. Turkish game text. Route `/oyna/addicted`, files in `public/games/addicted/`.

## What the player does

- Picks an addiction (11: alcohol, cannabis, synthetic cannabinoids, cocaine, heroin, methamphetamine, ecstasy, ketamine, alprazolam, pregabalin, online betting), a life goal, a name, a background (office worker, courier, unemployed graduate, bar musician, neighbourhood kid) and two traits.
- Each day: morning intention, daytime actions in a walkable pixel neighbourhood (home, office, tavern, support centre, park, back street, grocery) with four drawn interiors whose furniture are action hotspots; phone with messages, bank, jobs, shop and feed.
- Each evening the inner Voice argues; the player resists, uses in a controlled way or uses (optionally mixing, shown only as risk).
- RPG layer: six attributes that grow by use, levels, 18 skills, inventory, dice-checked choices, six story chains (grocer Nuri, Kaan, Deniz, barmaid Ece, dealer Cemo, twelve steps), fights, custody, 14 endings including death, 16 cross-run achievements.

## Safety line

Real substance names and street slang appear; dosing, use methods and supply information do not. Mixing is described only as risk. The game opens with an 18+ gate and a strong-language toggle; support lines (112, 115 YEDAM) appear at the start, in help and in the death ending.

## Technical

- One self-contained offline HTML page (no remote scripts, styles or network calls). Source is built outside this repo into the single file.
- The TarikLab build is silent: no audio and no vibration (site policy); feedback is a light screen shake.
- Saves: `localStorage` keys `addicted_kayit_v3`, `addicted_18`, `addicted_sert`, `addicted_titresim`, `addicted_basarim`.
- Test: `scripts/addicted.test.mjs` (offline single file, 18+ gate and support lines, no dosing quantities).
