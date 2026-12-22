# ADDICTED

18+ thirty-day addiction RPG in pixel art. Turkish game text. Route `/oyna/addicted`, files in `public/games/addicted/`.

## What the player does

- Picks an addiction (11: alcohol, cannabis, synthetic cannabinoids, cocaine, heroin, methamphetamine, ecstasy, ketamine, alprazolam, pregabalin, online betting), a life goal, a name, a background (office worker, courier, unemployed graduate, bar musician, neighbourhood kid) and two traits. Each step has a live stage: eleven faces of the Voice, a scene per goal, an outfit and a place per background, a mirror for the traits. The avatar keeps that outfit everywhere and its face pales when health drops.
- Each day: morning intention, daytime actions in a walkable pixel neighbourhood (home, office, tavern, support centre, park, back street, grocery) with four drawn interiors whose furniture are action hotspots; phone with messages, bank, jobs, shop and feed.
- Each evening the inner Voice argues; the player resists, uses in a controlled way or uses (optionally mixing, shown only as risk).
- Trial nights: the 7th, 14th and 21st clean night are announced in the morning; that evening the Voice plays its strongest excuse and passing weakens all of them.
- The evening talk offers three replies per excuse; the strong one only works if it is true that day (ate, worked, told someone), otherwise it backfires.
- Resisting is a real-time duel: the player is a small light on a dark sea, dodges the words of tonight's excuse and collects breaths; three breaths fire an answer that clears the arena and shortens the craving wave. Each of the 13 excuses attacks with its own pattern and each substance adds its own particle; trial nights have three phases. HALT states are handicaps, sponsor, partner, group and learned answers are help, three attributes tune it. `Sakin` slows it without lowering the score; skipping gives x0.80. The result multiplier stays on the 0.6 to 1.4 scale the engine is balanced for.
- Full-screen pixel scenes: every evening, morning, night, event (71), conversation, rhythm job and ending (12 tableaux) has its own drawn place; what was used that night bends the picture for a few seconds, then drains its colour.
- The menu also has the opening film, "Sonsuz gece" (endless duel with a local record) and an album of endings already reached. The ending screen makes a 1080x1350 result card in the browser and copies a feedback text.
- The neighbourhood has a day palette, moving sun shadows, snow, rain with puddles and reflections. As craving rises the world loses colour, only lit signs, the back street and the Voice keep theirs, and signs start calling the player.
- Reading the map at a glance (v15.1): every surface has one tone (dark road, light pavement, green gardens, coloured roofs) and every building one colour, a dark outline and a shadow. The name board sits right above the door and every door has the same GİRİŞ mat. The player and people you can talk to have a coloured outline; passers-by wear muted clothes, are few and turn transparent when they cross someone who matters. Vehicles are drawn from the same angle as people and take turns at crossings. Daytime is bright in every weather. The home building is called Karamcık Apartmanı.
- The camera keeps the player centred at the map edges too: the streets go on into faded neighbour blocks (`cevrePix`), so boards never hide under the panels. Zoom fits the screen; mouse wheel or `+` `-` `0` changes it. On touch screens one button says what it does (GİR, KONUŞ, OTUR) and where.
- Body ceiling: use over the last seven nights caps how far health can recover.
- First-day coach, quick start with a ready character, context tips, a "why did I slip" breakdown and replay hints on the ending screen.
- Walking matters: passing the tavern, the back street or (for alcohol and betting) the grocery raises craving once a day; the park and support centre calm it. Map auto-walk steers clear of trigger doors unless they are the destination.
- Progressive HUD: tolerance, stock and HALT appear once they matter; on phones the minimap is folded into the map button and goals collapse into one chip.
- RPG layer: six attributes that grow by use, levels, 18 skills, inventory, dice-checked choices, six story chains (grocer Nuri, Kaan, Deniz, barmaid Ece, dealer Cemo, twelve steps), fights, custody, 12 endings including death, 21 cross-run achievements.

## Safety line

Real substance names and street slang appear; dosing, use methods and supply information do not. Mixing is described only as risk. The game opens with an 18+ gate and a strong-language toggle; support lines (112, 115 YEDAM) appear at the start, in help and in the death ending.

## Technical

- One self-contained offline HTML page (no remote scripts, styles or network calls).
- Source: `src/games/addicted/` (`src/` game modules, `build.py`, `sim/` balance simulator, `test/` fuzz and browser scripts, `araclar/` content audit and balance tools). It is excluded from `tsc` and ESLint and is never served.
- Build: `SESSIZ=1 python3 src/games/addicted/build.py` writes `src/games/addicted/dist/index.html` (git-ignored). Check it with `cmp src/games/addicted/dist/index.html public/games/addicted/index.html`, which must print nothing. To publish a change, edit the source, build, then copy the output over the public file; never edit the public file by hand.
- All checks in one command: `python3 src/games/addicted/test/hepsi.py`. It builds both variants, compares the site build with the published file, then runs the content audit, 440 random games, old-save continuation, duel balance and 32 browser runs (about 25 minutes; `--hizli` skips the browser and takes seconds). Browser runs need Python Playwright and Chrome; set `CHROME` if it is not `/usr/bin/google-chrome`.
- Modules added in v15, joined by `build.py` in this order: `mevsim.js` (time of day, weather, tempting signs) before `world.js`; `sahne.js` (stage engine, the smoke figure, evening room, substance effects), `duello.js` (duel rules, no drawing, runs in node), `duello-ciz.js`, `yerler.js` (places), `sonlar.js` (title, film, chapter cards, endings), `secim.js` (character creation stage) after `ic.js`. If a scene fails to draw it closes and the text window keeps working.
- A new event needs a line in `OLAY_SAHNE` (`ui.js`), a new ending a tableau in `sonlar.js`; `araclar/denetim.js` fails when one is missing. `araclar/duello.js` plays every duel pattern with three bots and fails when one is out of range.
- Neighbourhood code: `pixzemin.js` paints the ground, buildings and surroundings (`F` in `BINALAR` is the visible facade height in art pixels), `pix.js` the people, vehicles and trees, `mevsim.js` the light, `world.js` the rest. `test/v15b.py` fails when a name board or the player ends up under a panel at six screen sizes, when a morning is dark, when people block a door or when cars overlap at a crossing.
- Balance tools: `sim/sim.js`, `araclar/egri.js` (day-by-day tension), `araclar/sinav.js` (trial nights), `araclar/tekrar.js` (event repetition), `araclar/hikaye.js` (story steps), `araclar/iz.js` (one game day by day). Text tools: `araclar/metin.js`, `araclar/sozluk.js`.
- Before changing the save format, run `araclar/eskikayit.js` with the previous engine; the file header shows how.
- Standalone offline copy: `python3 src/games/addicted/build.py` (without `SESSIZ`) writes `dist/ADDICTED.html`, the same game with vibration. It is for personal use and must never go under `public/`; delete it before running `scripts/silence.test.mjs` locally, because that guard also reads untracked files. Its vibration block lives in `docs/addicted/cevrimdisi/live-titresim.js`, outside the shipped trees that `scripts/silence.test.mjs` guards.
- Screenshots: `src/games/addicted/ekran/` holds the development screenshots as lossless WebP; the `v15_` files show the scenes, the `v151_` files the current neighbourhood. New runs of the browser scripts write PNG files that git ignores.
- The TarikLab build is silent: no audio and no vibration (site policy); feedback is a light screen shake.
- Saves: `localStorage` keys `addicted_kayit_v3`, `addicted_18`, `addicted_sert`, `addicted_titresim`, `addicted_basarim`; since v15 also `addicted_film`, `addicted_duello`, `addicted_sakin`, `addicted_rekor`; since v15.1 `addicted_yakin` (map zoom). Older saves continue.
- Test: `scripts/addicted.test.mjs` (offline single file, 18+ gate and support lines, no dosing quantities).
