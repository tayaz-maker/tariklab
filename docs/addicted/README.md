# ADDICTED

18+ thirty-day addiction RPG in pixel art. Turkish game text. Route `/oyna/addicted`, files in `public/games/addicted/`.

## What the player does

- Picks an addiction (11: alcohol, cannabis, synthetic cannabinoids, cocaine, heroin, methamphetamine, ecstasy, ketamine, alprazolam, pregabalin, online betting), a life goal, a name, a background (office worker, courier, unemployed graduate, bar musician, neighbourhood kid) and two traits.
- Each day: morning intention, daytime actions in a walkable pixel neighbourhood (home, office, tavern, support centre, park, back street, grocery) with four drawn interiors whose furniture are action hotspots; phone with messages, bank, jobs, shop and feed.
- Each evening the inner Voice argues; the player resists, uses in a controlled way or uses (optionally mixing, shown only as risk).
- Trial nights: the 7th, 14th and 21st clean night are announced in the morning; that evening the Voice plays its strongest excuse and passing weakens all of them.
- The Voice duel offers three replies per excuse; the strong one only works if it is true that day (ate, worked, told someone), otherwise it backfires.
- Body ceiling: use over the last seven nights caps how far health can recover.
- First-day coach, quick start with a ready character, context tips, a "why did I slip" breakdown and replay hints on the ending screen.
- Walking matters: passing the tavern, the back street or (for alcohol and betting) the grocery raises craving once a day; the park and support centre calm it. Map auto-walk steers clear of trigger doors unless they are the destination.
- Progressive HUD: tolerance, stock and HALT appear once they matter; on phones the minimap is folded into the map button and goals collapse into one chip.
- RPG layer: six attributes that grow by use, levels, 18 skills, inventory, dice-checked choices, six story chains (grocer Nuri, Kaan, Deniz, barmaid Ece, dealer Cemo, twelve steps), fights, custody, 14 endings including death, 17 cross-run achievements.

## Safety line

Real substance names and street slang appear; dosing, use methods and supply information do not. Mixing is described only as risk. The game opens with an 18+ gate and a strong-language toggle; support lines (112, 115 YEDAM) appear at the start, in help and in the death ending.

## Technical

- One self-contained offline HTML page (no remote scripts, styles or network calls).
- Source: `src/games/addicted/` (`src/` game modules, `build.py`, `sim/` balance simulator, `test/` fuzz and browser scripts, `araclar/` content audit and balance tools). It is excluded from `tsc` and ESLint and is never served.
- Build: `SESSIZ=1 python3 src/games/addicted/build.py` writes `src/games/addicted/dist/index.html` (git-ignored). Check it with `cmp src/games/addicted/dist/index.html public/games/addicted/index.html`, which must print nothing. To publish a change, edit the source, build, then copy the output over the public file; never edit the public file by hand.
- Engine checks: `node src/games/addicted/test/fuzz.js`, `node src/games/addicted/araclar/denetim.js`, `node src/games/addicted/sim/sim.js 150`. Browser scripts need Python Playwright and Chrome, and a finished build. Current ones: `test/play.py`, `v9`-`v12` (except `v9m`), `v8c`, `perf`, `araclar/tasma.py`, `araclar/rota.py`. The other `test/*.py` files target older screens, no longer finish and are kept for history.
- Standalone offline copy: `python3 src/games/addicted/build.py` (without `SESSIZ`) writes `dist/ADDICTED.html`, the same game with vibration. It is for personal use and must never go under `public/`. Its vibration block lives in `docs/addicted/cevrimdisi/live-titresim.js`, outside the shipped trees that `scripts/silence.test.mjs` guards.
- Screenshots: `src/games/addicted/ekran/` holds 112 development screenshots as lossless WebP. New runs of the browser scripts write PNG files that git ignores.
- The TarikLab build is silent: no audio and no vibration (site policy); feedback is a light screen shake.
- Saves: `localStorage` keys `addicted_kayit_v3`, `addicted_18`, `addicted_sert`, `addicted_titresim`, `addicted_basarim`.
- Test: `scripts/addicted.test.mjs` (offline single file, 18+ gate and support lines, no dosing quantities).
