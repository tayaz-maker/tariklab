# Apartman — a year as the building's manager

The December 2026 edition. The slug, the save keys (`tariklab.nextwave.apartman.slot1..3`) and every
older save stay; the rules, the screens and the 3D estate are new.

## The idea

You are the elected manager of one block of flats for forty-eight weeks. Nothing on screen is a
dashboard: the desk is a cork board with petitions, a panel of doorbells, a school-notebook ledger and
the building's group chat; the vote is an entrance hall with plastic chairs; the turn report is the
newspaper the students of flat 12 pin up on Sunday; the end of the year is a school report card.

## A week

| Part | Costs | What it does |
| --- | --- | --- |
| At the door | nothing | A story from the 95 written ones or one of 17 seasonal events. Small faces show who will mind. |
| Evenings (three, four for a retired manager) | one each | A file (15 % cheaper, wins the number people), a doorstep (tea, a vote, a promise, instalments) or a night round. |
| Night round | one evening | Six sounds in the dark, time for three. 37 scenes; a fault caught early never becomes a bill. |
| The meeting | nothing, once a week | Every matter has its own answers. Known hands, guesses and riddles are shown before the vote; three attempts to win somebody over. A tie is a no. |
| Close the week | — | The stair light goes out floor by floor, then the newspaper. |

Prices rise a tenth every season, the dues only when a vote says so. Every twelve weeks there is a
confidence vote; a lost one leaves two weeks. Somebody influential who has lost faith starts collecting
signatures, and five of them call an extraordinary assembly.

**The forecast is the vote.** `oylama()` in `oy.js` is used by the screen and by the decision, so a hand
the player has been shown never changes its mind. A test compares hundreds of them.

## The names over the door

`isimler.js`: Daramcık, Otuzbirler, Döllük, Yaraklı, Dalıyarak, or a sign of the player's own. The chosen
one hangs on block A, its gable, the entrance, the estate gate, the meeting hall, the chat, the newspaper
masthead, the report card and the shared pictures; the others hang on the neighbouring blocks. The
ten-block estate needs five more and takes them from a short filler list.

## Files

| File | Holds |
| --- | --- |
| `motor.js` | the rules on top of the shared engine: `create`, `normalize`, `kur`, `applyAction` |
| `oy.js` | how a neighbour votes and why |
| `cozumler.js`, `basliklar.js` | answers and titles of every matter |
| `kisiler.js`, `yuzler.js` | sixteen neighbours: habits, words, promises; portraits drawn in SVG with four moods |
| `mevsim.js`, `tur.js`, `grup.js`, `gazete.js`, `karne.js`, `takvim.js` | seasons, night scenes, group chat, headlines and classifieds, goals and report card, calendar and weather |
| `ekran.js`, `app.js`, `style.css` | the screens as pure markup, the controller, the look |
| `map3d.js`, `bina3d.js` | camera, pins, picking and quality; the estate itself (procedural geometry and shaders, no image files) |
| `paylas.js` | the shared pictures: front page, report card, the year's covers as a GIF |
| `zincir-en.js` | English of the 95 stories; Polish is in `scripts/pl/screen/apartman-*.json` |

New text is written as `[tr, en, pl]` and picked in `dil.js`. The state of the new rules is `s.apt`
(version 3); older saves get it on reading, nothing they hold is changed.

## Promises to keep

- No sound and no vibration (`scripts/silence.test.mjs`).
- The page makes no request to anybody else: fonts, the 3D library and the GIF encoder are served from
  this site.
- `public/vendor/three/three-0.187.0-apartman.min.mjs` is rebuilt by `node scripts/three-vendor-build.mjs`
  and compared byte for byte by its test.
- The map falls back to a 2D plan without WebGL and is a player option.

## Originality

Everything here was written and drawn for TarikLab: the texts, the sixteen portraits, the building and the
interface objects. No screenshot, crop, colour pick, measurement, name or character of another product was
used. The building is seen from outside, as a lit block among others; there is no cut-away of its rooms,
no management grid of floors and no caretaker character on the stairs. The story chains and matters come
from the game's own earlier editions.

## Checks

`node --test scripts/apartman-*.test.mjs scripts/three-vendor.test.mjs scripts/canlilik.test.mjs
scripts/depth-rework.test.mjs scripts/next-wave-refoundation.test.mjs scripts/wave1-decision-repair.test.mjs`,
`node scripts/wave1-decision-browser.mjs` and `node scripts/canlilik-haber-browser.mjs`.
