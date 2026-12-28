# SON KÖY MANAGER — Wave 2 / V2 contract

Display name: **SON KÖY MANAGER** (engine/save id remains `son-kasaba`). Canonical play route `/oyna/son-koy-manager`; `/oyna/son-kasaba` is a backward-compatible alias. Save keys stay `tariklab.nextwave.son-kasaba.slotN`.

Source: the user's **TARIKLAB_ASTRA_HAYAT_CETE_REFOUNDATION_PLUS_SON_KASABA_MASTER** and its complete Appendix A. The master strengthens the original minimum to seven endings; this implementation uses a 24-month campaign.

## Product and modules

- `public/games/son-kasaba/data.js`: 13 buildings, 8 mutually exclusive population cohorts, 12 named people, 9 interest groups, 7 investor offers and the original 45 bilingual events plus the Wave 2 catalog in `content.js`.
- `content.js`: NPC bibles, group/investor voices, 24 event chains (~105 extra nodes). Content flags live in existing `flags.townArcs`.
- `sim.js`: pure deterministic actions, economy, migration, service dependencies, delayed results, identity and endings. No DOM, timers, network or runtime AI.
- `presentation.js`: read-only panels, effect previews, reports, the ledger and the state of the map pins. New sentences carry `[tr, en, pl]`; older ones find their Polish in the site dictionary.
- `app.js`: opening, setup, the desk over the living village and the part of the screen it leaves free, control bindings, the passing of a month and the album. Commands capture the displayed month so stale callbacks cannot apply to the next month.
- `style.css`: the village fills the screen; the desk is dark dusk-blue glass over it. Road-sign blue is kept for the plate and for the one button that moves the game on, lamp yellow for people and for this month, the Overpass typeface for everything. On a phone the papers are a sheet with three heights.
- `world/` and `village/`: everything that is seen of the village (next section). Nothing in them changes the campaign.

Reuse is limited to the existing pregame/save/action gate/i18n/navigation helpers. Other games' engines and content packs are not imported into the town simulation.

## The village that can be seen

The game is played from inside the village: it is on the screen in the menu, in the setup and in the whole campaign, and a building is a button. There is no image file and no model file: everything is built and drawn by code.

Two artists read the same scene. Where the device has a graphics card, `world/` shows the valley in 3D (own WebGL2, no library). Where there is none, where it is too slow or where the card is lost in the middle of a game, `village/painting.js` paints the same village on a canvas and the game goes on. `?manzara=3d` or `?manzara=2d` forces one of them (also `localStorage["tariklab.son-koy.manzara"]`).

### The 3D village: `world/`

| Module | What it does |
|---|---|
| `theatre.js` | The adapter to the page: what to show, where to look, mouse, finger and wheel, and the governor that lowers the level when pictures take too long. |
| `world.js` | Meshes, state texture, shadow map, the passes of one picture, photographs for the album and the film, `close()`. |
| `camera.js` | One shot per part of the game and per building, flights between them, a slow drift, the hand of the player. It keeps the village inside the part of the screen the papers leave free. |
| `kit.js`, `homes.js`, `places.js`, `props.js` | Walls, roofs, bays, windows, doors, signs; 113 houses, 13 buildings and seven projects; poles, walls, fences, the entrance sign. |
| `land.js`, `green.js`, `life.js`, `rides.js` | Valley, stream, fields and mountains; trees and crops; people and animals; traffic. |
| `glsl.js`, `hours.js` | Materials, light, sky, weather, water and the lens; five hours, twelve months, snow. |
| `gl.js`, `vec.js` | The card: buffers, textures and programs with one keeper that gives all of them back. |

- Order of work: form, then material, then light, glow last. The village has to look right in grey clay and without the lens before the glow is allowed to help.
- Three levels (`LEVELS` in `world.js`): fewer trees, smaller shadows and fewer points on a weaker card. The level drops after 45 pictures slower than 27 ms; at the lowest level a card slower than 70 ms hands over to the painter.
- Reduced motion: the camera does not drift, does not follow the mouse and does not fly; a place opens in one step.
- Cost: shadows look four times and only at their edges more often, the sky is drawn last where nothing stands before it, and the noise of mountains is worked out on mountains only.
- The land goes on for 800 metres to both sides, so that no turn of the camera shows an end of the world.
- A window is lit when its house has people. From far off a window is one warm point, so the emptying village can be read in the small film as well.

### The scene and the painter: `village/`

| Module | What it does |
|---|---|
| `village/plan.js` | The ground plan in metres: 13 buildings, seven investor projects, square, roads, stream, about 113 house plots sorted by quarter. Houses keep out of the line of sight of the buildings and the square. |
| `village/light.js`, `brush.js` | Five hours of the day, twelve months, a perspective lens and shaded shapes. |
| `village/nature.js`, `homes.js`, `places.js`, `projects.js` | Land and seasons, houses (lived in, new, empty, falling apart), the buildings with their condition, what investors build. |
| `village/picture.js` | Paints one scene, far things first. A generator, so a slow phone can breathe between the steps. |
| `village/album.js` | One page of 46 letters per month in `state.album` (25 pages, about 2 KB) and the way back from pages to a scene. |
| `village/village.js` | Chooses the artist and gives the page one set of commands for both. |
| `village/painting.js` | The painted village: two plates that cross-fade, and a thin layer for smoke, people, traffic, birds and weather. |
| `village/pins.js` | The pins and the speech balloons over either village. The ring says the state of a building (also in words, in its name): green sound, white fair, orange worn, red falling apart, grey closed. |
| `village/voices.js`, `where.js`, `words.js`, `faces.js`, `icons.js` | What people say and when, which door a request belongs to and who brings it, signs and month news in three languages, portraits and line icons. |
| `village/futures.js` | The two futures on the first screen: both are played with the real rules, once by nobody and once by somebody who keeps repairing. |
| `village/film.js` | "24 ayda köyüm", see below. Loaded only when a player asks for it. |

- A house stands for twelve people of one population group. When the group shrinks, its outermost windows go dark first; after some months the roof goes. When it grows, empty houses are lit again and new ones rise at the edge.
- The hour follows the field capacity: morning, noon, golden hour, dusk when the crew is stretched. Closing the month brings one night: lights of those who left stay dark, a removal lorry drives out (or in), and the next morning belongs to the next month. Nothing waits for it; every button works meanwhile.
- Balloons choose their place together: above the pin, aside, beside it or in a narrower shape, never with the tail across somebody's words. They are as wide as their longest line.
- A press counts for the page the player saw (`meant()` in `app.js`): the second tap of a double tap neither closes the next month nor answers the request that moved up under the finger, however slow the device is.
- A decision shows at the building it was made for: `deedOf()` in `presentation.js` compares the village before and after, so the map can never promise more than was done. People come to work with dust in the air, or coloured paper flies.
- The first month shows the way in three steps (`drawCoach` in `app.js`); it is gone when the month is closed.
- The menu comes without loading the page again: `openGame()` starts a new sitting on the same page, and the old one draws no more. The game is silent, as the site's rule asks (`scripts/silence.test.mjs`). After every decision the keyboard stays where it was.
- `village.dataset` (`kind`, `month`, `hour`, `people`, `lit`) says what is on the screen; the browser test reads it.
- Reduced motion: still pictures without cross-fades, no traffic, no moving weather. The first screen then shows today's village only.
- The album is a record. The rules never read it, a damaged page is dropped and never the save, and a save from before the album gets a page for today and is recorded from then on.

### The film

`village/film.js` takes a picture of every page of the album at dusk (with the 3D village, or with the painter where there is none), in one look per season so that what changes is the village, and writes a GIF with gifenc 1.0.3: title, one picture a month (longer where something happened), a blend when the season turns, the ending and the address. 480x600 points, under 2 MB, 17 seconds; it shrinks if it would pass 3 MB. Unchanged points are written as see-through. It works in the middle of a campaign too ("9 ayda köyüm"), offers the share menu on phones and a file elsewhere, and stops when its window is closed. Nothing leaves the device.

## Monthly contract

The route only reads slot metadata. Final **Yönetimi devral / Take office** creates the state. Ten points of field capacity a month: a job takes one to three, four unused points bring two more next month, and up to three points of overtime come off the next month. One decision per subject each month. Closing a building and reopening it in the same month is blocked. Negotiating and accepting one offer in the same month is blocked.

An action validates its subject, current month, capacity and cash before applying costs and effects. Income is booked only by month close. Month close processes income/costs, wear, road/supply/price changes, cohort-specific migration, teacher and group consequences, due follow-ups and unanswered requests. The next agenda then opens. At 24 completed months, all gameplay commands stop and the final report remains saveable.

## Causality and accounting

- Bad roads or unavailable fuel reduce supply; supply disruption increases prices; prices and transport feed each cohort's migration pressure.
- School closure or pupil decline makes Elif leave; education service becomes zero and family migration worsens. Repairing/reopening the school provides a return route.
- Healthcare depends on clinic, pharmacy, medicine stocks and pollution. Retirees weight it more strongly than workers.
- What an offer shows is what the signature does: the panel and the action read the same `signingEffects()`.
- Investors pay one diminishing grant in exchange for persistent control, monthly service/land commitments and sector changes. Later signatures yield fewer jobs, add local-trust pressure, and conflicting portfolios add further control pressure. Their six-month tax concession lowers business revenue; later rents and inequality enter through saved follow-up files.
- Every group has a different priority. Influence weights contribute to public trust. A temporary coalition reduces building wear and expires after three months.
- Unpaid municipal costs become debt. Debt interest is 3% monthly. Emergency borrowing has a 10% principal premium and a 200,000 TL eligibility ceiling.
- A closed building keeps 15% preservation costs and produces no direct service or income.
- Population is the sum of eight separate cohorts; nobody is counted twice. Per-cohort monthly net migration is bounded to −5% departures / +1.5% arrivals before integer rounding.

Identity derives from company control, service viability, population age mix and sector strengths. It now gives a small, bounded pull to matching population cohorts and sector income, while migration remains driven primarily by services, work, prices and transport. Four saved governance stages unlock six mechanical institutional layers as services, trust, reputation, population and time support them: council smooths public trust, the service board improves service outcomes, the market desk improves local revenue, planning lowers maintenance pressure, the social council reduces migration pressure, and the charter resists company control. Investor eligibility expands from municipal to planning stages. Road/supply, school/family, investor dependency and town-charter chain state is visible and save-safe.

## Endings

The deterministic order resolves overlapping outcomes: Ghost (population below 350 or services below 20), Sold (company control at least 55), Divided (inequality at least 68), Rich but Soulless (cash at least 180,000 and identity below 45), Quiet (young/educated below 75 or retirees above 40%), Reborn (population at least 850, young/educated at least 130, trust at least 55 and services at least 50), Resilient (identity at least 50 and trust at least 40), otherwise Quiet.

Each report records the actual contributing population, services, trust, control, inequality, identity, cash and debt. Tests include seven valid final-month fixtures and varied full campaigns, rather than claiming that a single automatic strategy reaches every ending.

## Save and localization

Namespace: `tariklab.nextwave.son-kasaba.slot1` through `slot3`; backups are scoped under the same slot. State version 2 migrates the first public version in place and adds bounded progression, chain, identity-history, migration-log and resolved-effect ledgers. Migration is idempotent. Malformed, partial, nonfinite and foreign-game saves are rejected. A corrupt slot can recover its own previous valid snapshot. Failed load preserves the active game. Storage failures leave play in memory with an explicit retry message.

TR/EN prose is stored as pairs; changing language does not advance the clock, spend decisions or change outcomes. Son 100 Gün action labels are covered by the static phrase dictionary, while structured `[tr, en]` values render through the pair-aware helper. No dynamic translation service is used.

## Verification

`node --test scripts/son-koy-paths.test.mjs` compares road clearances in both renderers with a full scan of the original samples.
The drawing code checks each road's bounds first and measures the exact distance only for nearby points.

`scripts/son-koy-manzara.test.mjs` covers the ground plan, the album, old and damaged saves, month news, requests and voices, the film's plan, the encoder's checksum, offers against their effects, the triangle budget of the 3D village, the still camera, and that every sentence of the game has its Polish. `scripts/son-kasaba.test.mjs` covers economy, action safety, causal chains, investors, people, coalitions, delayed outcomes, seven final fixtures, corruption and 100 varied 24-month campaigns. `scripts/son-kasaba-browser.mjs` uses real buttons for purchases, negotiation, follow-ups, reload, save and a full campaign in both languages; it also reads the painted village, opens doors from the map, leafs through the album, opens the 3D village where the machine can draw it, takes the card away in the middle of the game, and decodes the finished GIF with the browser's own decoder. The canonical CI also measures every live route across mobile, short landscape, tablet and desktop viewports.

## Phone, money scale, vehicles and seasons (2026-12-24)

- `public/games/son-kasaba/phone.js` draws the phone: messages (open requests, answered in place), contacts (a list, then one person), map (from `village/plan.js`), bank, vehicle market, draw, album, month report, view. It shows state and uses the desk's commands. Which page is open is not saved. Behind it the desk is `inert`; Escape goes one step back.
- The books still count in the same units; one unit is shown as `LIRA` (10) lira, so saves made before this change keep their value and need no migration.
- Debt interest is 3% a month (policy rate 36% a year, December 2026). Staff 80,000 TL and district support 142,000 TL a month. The monthly burden of an investor starts at 11,000 TL.
- Vehicles (`s.vehicles`, optional) are priced after second-hand listings of December 2026: tractor 590,000, 4x4 pickup 690,000, five-tonne towed tanker 130,000, 16+1 minibus 1,000,000 TL. Running costs and earnings are design values. Selling returns 70% and takes the first benefit away; the monthly one stops.
- The draw is one ticket of 1,000 TL a month (the full New Year ticket of Milli Piyango), fixed by village and month, with a negative expected return and a loss of trust. Game money only.
- A request may carry `season` (calendar months, January is 0) and then opens only in it: no coal list in August, iftar in Ramadan (February and March of the campaign).
- Repairs, civic works and most request costs are scaled, not sourced one by one: they stand for small village jobs, far below a full tender.

## The six literary neighbours (2026-12-25)

- `public/games/son-kasaba/komsular.js` holds the six people of the owner's roster (`docs/npc/TarikLab_NPC_kadrosu.md`, first wave): Lütfü Toprak, Vasfi Ağa, Belma Benli, Kâşif Efendi, Feyzullah Dede ile Bergüzar Nine, Bahadır Nihil. They are not villagers with a card of their own; they are requests (`LIT_EVENTS`) and what the village says (`LIT_VOICES`).
- Each has three requests: an arrival (`setFlag: "lit-<who>"`; helping sets it to `true`, turning away to `"declined"`) and two ways of settling their matter (`exclusive: "lit-<who>-yol"` with a `branch`). The second way carries `after: <first way>` and is only offered once the first has been answered or has lapsed, so the two are never open together. Buttons have their own words instead of the general two.
- `sim.js`: requests marked `lit` do not pass through the theme gates and never take one of the two places at the door. At most one of them is open, at most one comes in a month; up to month 12 only in even months (the six arrivals), after that one a month (their matters). A game in which everything is accepted has all six settled by month 18. A neighbour's request is added after the month's usual ones and, while it waits, is kept at the end of the open requests, so a headman who answers in order hears the village first. With a neighbour in front, a careful headman spent his last room of the month on them and ended deeper in debt than one who accepts every investor (`scripts/wave2-depth.test.mjs`, policy matrix: 175021 against 168706); behind the others it is 164482 against 169455.
- `village/voices.js` gives every line `c.arc(flag)`: lines are heard only once the neighbour has come and follow the way that was taken; a neighbour who was turned away has one line of their own; Belma Hanım talks about three of the others. `village/where.js` puts each request at the neighbour's door (`LIT_PLACE`); whoever keeps that door brings it.
- Polish for the requests is in `scripts/pl/screen/son-kasaba-komsular.json`; the lines carry theirs. Saves need nothing new: flags live in `flags.townArcs`, as for every story.
- `scripts/son-koy-komsular.test.mjs` plays whole games three ways and checks the order, the doors, the three languages, the lengths, the memory and an older save.
