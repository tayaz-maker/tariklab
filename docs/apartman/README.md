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

**The stories keep the calendar.** The ones that talk about the ballot box wait until a vote is four weeks
away at most, the ones about cold rooms wait for October to March. The two redevelopment stories
(`donusum`, `muteahhit`) had never opened for anybody: they wait for the phase `yenileme baskısı`, and the
estate's own label sat in its place. They open between weeks 8 and 19 now.

**A cheaper-dues matter is answered by cheaper dues.** `lower-dues` is a budget motion and also one answer to
the neighbouring estate's price; with that matter in front of the meeting the vote is about it and closes it.

## Marks

`izler.js`: fourteen decisions and choices leave something standing on the estate (scaffolding for five
weeks and a clean front after it, solar panels, one dish instead of the forest, a cat house, goalposts, a
parcel locker, a real or a fake camera, a charging point, a rug rail, one of three trees that grow with the
weeks). New Year's lights and the snowman come with the calendar and the weather. The save holds only the
week each went up (`s.apt.iz`); the scene keeps every object in the same draw call and switches it with one
number per slot (`uIz`). The camera visits a new mark once, the ledger lists them all, the neighbours talk
about them in the chat and the report card closes with what is left standing.

## The names over the door

`isimler.js`: Daramcık, Otuzbirler, Döllük, Yaraklı, Dalıyarak, Domalan, Yarakaltı, Götaltı, or a sign of the player's own. The chosen
one hangs on block A, its gable, the entrance, the estate gate, the meeting hall, the chat, the newspaper
masthead, the report card and the shared pictures; the others hang on the neighbouring blocks. The
ten-block estate needs five more and takes them from a short filler list.

## Files

| File | Holds |
| --- | --- |
| `motor.js` | the rules on top of the shared engine: `create`, `normalize`, `kur`, `applyAction` |
| `oy.js` | how a neighbour votes and why |
| `cozumler.js`, `basliklar.js` | answers and titles of every matter |
| `kisiler.js`, `yuzler.js` | sixteen neighbours: habits, words, promises; four moods each; the portraits are sculpted, lit and rendered in code by `scripts/apartman-studyo/` and served as WebP (`gorsel/`) |
| `izler.js` | what decisions leave standing on the estate |
| `mevsim.js`, `tur.js`, `grup.js`, `gazete.js`, `karne.js`, `takvim.js` | seasons, night scenes, group chat, headlines and classifieds, goals and report card, calendar and weather |
| `ekran.js`, `app.js`, `style.css` | the screens as pure markup, the controller, the look |
| `map3d.js`, `bina3d.js`, `cevre3d.js` | camera, pins, picking and quality; the estate itself and its neighbourhood (procedural geometry and shaders, no image files) |
| `paylas.js` | the shared pictures: front page, report card, the year's covers as a GIF |
| `zincir-en.js` | English of the 95 stories; Polish is in `scripts/pl/screen/apartman-*.json` |

New text is written as `[tr, en, pl]` and picked in `dil.js`. The state of the new rules is `s.apt`
(version 3); older saves get it on reading, nothing they hold is changed.

## The look

An expensive Istanbul block of 1962 and the people who can hardly afford it any more: black lacquer, green
marble, brass plates. Bodoni Moda speaks, Hanken Grotesk does the paperwork. The weekly paper is a fashion
magazine with a neighbour on the cover, the meeting sits in the marble hall, a doorstep is a warm landing.
Colour means something only twice: jade is a yes, coral a no.

The 3D estate is built in the order form, material, light, glow:

- **Form:** window reveals, a marble porch, cars with a profile, terraces with bay windows and shops, plane
  trees and lamps along the streets around the estate.
- **Material:** one number per vertex says matte, brass, lacquer, polished stone, glass or leaves. Polished
  things mirror a cube picture taken from the court whenever the light changes; the ground gets a mirrored
  pass, sharp in puddles, smeared on asphalt.
- **Light:** lamplight on standing things is worked out once; street lamps follow a rule instead of being
  light sources; floodlights wash the front; contact shadows hold cars and trees down.
- **Glow:** last, and only where a lamp or a lit window wrote it into the alpha channel.

Quality steps down by itself: high and medium mirror the ground and glow, low does neither, and below that
the picture loses pixels and runs at thirty frames. "Automatic" remembers what the device managed.
A pin never lies under a map button, and the news card stays inside the picture on a phone.

## Promises to keep

- No sound and no vibration (`scripts/silence.test.mjs`).
- The page makes no request to anybody else: fonts, the 3D library and the GIF encoder are served from
  this site.
- `public/vendor/three/three-0.187.0-apartman.min.mjs` is rebuilt by `node scripts/three-vendor-build.mjs`
  and compared byte for byte by its test.
- The map falls back to a 2D plan without WebGL and is a player option.

## Originality

Everything here was written, drawn or modelled in code for TarikLab: the texts, the sixteen portraits, the building and the
interface objects. No screenshot, crop, colour pick, measurement, name or character of another product was
used. The building is seen from outside, as a lit block among others; there is no cut-away of its rooms,
no management grid of floors and no caretaker character on the stairs. The story chains and matters come
from the game's own earlier editions.

## Checks

`node --test scripts/apartman-*.test.mjs scripts/three-vendor.test.mjs scripts/canlilik.test.mjs
scripts/depth-rework.test.mjs scripts/next-wave-refoundation.test.mjs scripts/wave1-decision-repair.test.mjs`,
`node scripts/wave1-decision-browser.mjs` and `node scripts/canlilik-haber-browser.mjs`.

## A room behind every door
- `cay.js`: six chapters per council member, told in order, one per glass (`apt.sohbet[id]`). After the last one the ordinary tea lines return.
- `gorsel/oda/r0…r15.webp`: the flat behind each door, built by `scripts/apartman-studyo/odalar.py`.
- The forecast (`sezgi` in `oy.js`) includes everything the whole staircase could know, being tired of the same kind of answer among it.
- Small talk in the group runs once a year; a story that returns takes a headline that has not hung yet.
