# Apartman — a year as the building's manager

The December 2026 edition. The slug, the save keys (`tariklab.nextwave.apartman.slot1..3`) and every
older save stay; the rules, the screens and the 3D estate are new.

## The idea

You are the elected manager of one block of flats for forty-eight weeks. Nothing on screen is a
dashboard: the desk is a cork board with petitions, a panel of doorbells and the manager's own phone, which
holds the books, the building's group chat and everything the manager does as a private person; the vote is an entrance hall with plastic chairs; the turn report is the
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

## People who come and go

`konuklar.js`: six people who are not behind one of the doors, the first wave of `docs/npc/TarikLab_NPC_kadrosu.md`
under their in-game names. Mazlum Davacı from the block across with his petitions and binoculars, Leyal Teyze in a bed at
Sevim's window, Firuze Kadın who cooks for Rıza, Cabbar Dede the night watchman, Bilal Düzgün who is sorry on everybody's
behalf, Gürkan Hamamcı behind the door of Elif's back room.

- **Two door stories each.** A meeting, then a matter with two ways and a refusal; every way pleases somebody and costs
  somebody else. They are entries of `MEVSIM_OLAY`, so the door, the vote faces and the save treat them like any seasonal
  story. A guest knocks when it is their turn, four weeks after their first story at the earliest, and never the week after
  another guest.
- **Memory.** The second story begins with what the guest remembers of the first answer (`olayGovde`). `s.apt.konuk` keeps
  the step, the closeness (five steps from stranger to companion) and the last five things; a save without it reads as
  nobody met.
- **The phone's Building page** lists who has been met under "Gelen giden": who they are, how close, and this week's word.
  The week after an answer they speak of it; later they talk about each other; the secret is said only to a confidant.
- Sixteen lines each in Turkish, English and Polish. The default building has fourteen neighbours (`r0` to `r13`); the
  stories name only those.

## Marks

`izler.js`: fourteen decisions and choices leave something standing on the estate (scaffolding for five
weeks and a clean front after it, solar panels, one dish instead of the forest, a cat house, goalposts, a
parcel locker, a real or a fake camera, a charging point, a rug rail, one of three trees that grow with the
weeks). New Year's lights and the snowman come with the calendar and the weather. The save holds only the
week each went up (`s.apt.iz`); the scene keeps every object in the same draw call and switches it with one
number per slot (`uIz`). The camera visits a new mark once, the phone's Building page lists them all, the neighbours talk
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
| `konuklar.js` | six people who come and go: cards, lines, two door stories each, what they remember |
| `mevsim.js`, `tur.js`, `grup.js`, `gazete.js`, `karne.js`, `takvim.js` | seasons, night scenes, group chat, headlines and classifieds, goals and report card, calendar and weather |
| `ekran.js`, `app.js`, `style.css` | the screens as pure markup, the controller, the look |
| `map3d.js`, `bina3d.js`, `cevre3d.js` | camera, pins, picking and quality; the estate itself and its neighbourhood (procedural geometry and shaders, no image files) |
| `telefon.js`, `telefon-ekran.js` | the manager's phone: its rules, and its screens as markup |
| `plan2d.js` | the 2D map: `planCiz()` is the sheet as pure SVG markup, `createPlan()` moves it and hangs the plates |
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

## The 2D map

A site plan from the architect's drawer, on the same ground as the 3D estate (`estateLayout`, metres, north up): hipped
roofs with their long shadows, green marble lawn, the yard with its pipes and cables, the car park, the streets around.

- **It says what the 3D one says.** Every system wears the colour of its condition on the thing itself and on its pipes;
  a leaking roof has its tarp, dirty weeks have their bags, everything in `izler.js` has its mark. Seasons, snow and the
  hour set under the gear change the colours.
- **Plates and faces** hang over the sheet at a size that can be read at any zoom. `planAyir()` gives each the nearest free
  place; on a tiny frame the healthy systems give way to the ones in trouble. A click does what it does in 3D.
- **It is what a weak device gets, so it stays light.** The sheet is drawn again only when something on it changed, moving
  it is one transform, nothing runs while nobody touches it, and there are no filters and no endless animations. The
  tests count its nodes; the browser check drags it on a processor slowed down six times.

## The phone

Three tabs instead of four: Board, Doors, Phone. The ledger and the group chat moved into the phone, and so did the guide.
The map stays on the table: it is what the game is played on. On an upright phone the open phone takes the whole screen.

| App | What it does |
| --- | --- |
| Messages | the group, with its polls |
| Contacts | one call a week, a present every six weeks (everybody has one they really want), a word about a debt |
| Bank | the building's week, a deposit of a quarter or half of the box for a month, debts, the manager's own account, a gift to the building once a month |
| Building | the eight systems, promises, marks, the minute book |
| Market | six second-hand goods whose price moves every week, seven presents |
| Garage | three vehicles: fetching the parts yourself saves 2, 5 or 9 % on repairs and gives room for goods |
| Luck | two dice and a scratch card, five goes a week; the screen prints what they give back (83 and 68 of 100) and the running total |

**Two purses.** `s.finance.cash` is the building's and `s.apt.tel.cuzdan` the manager's own. Own money can be given to the
building, never the other way round. None of it costs an evening. All chance is `karma(seed, counter)`, so a reload deals the
same hand. Every five thousand lira lost at dice is overheard on the stairs. Money on deposit counts when the building is asked
whether it is broke. Played hard over thirty seeds the phone is worth five to eight points of trust, not a year.

## The figures of 2026

One unit is ten lira. Checked in December 2026; what is an estimate says so.

| In the game | Behind it |
| --- | --- |
| Dues of 6,840 lira a flat and month | Istanbul's average that autumn was 6,629 |
| Prices up a tenth each season | consumer prices were 30.08 % up on the year in November |
| Rent rise of 31 % at most | the twelve-month average that caps it, 31.13 % |
| Dues change by vote only | the 2026 amendment of the Condominium Act |
| Deposit: 38 % a year, 17.5 % withheld, 32 days | banks' 32-day offers with the policy rate at 36 %, and the withholding tax on them |
| Lift contract, cleaning contract | the lift trade's own yearly tariff (3,000 a month, 500 for each extra stop, VAT on top); about 3,500 a month for a weekly clean of twelve flats |
| Façade insulation, solar panels, risk survey | 450 to 850 lira a square metre; 90,000 to 130,000 for 3 kW; 25,000 to 50,000 |
| Simit, lahmacun | 30 and about 140 lira |
| Scooter 24,000, moped 49,000 | shop prices from about 25,000 to 90,000 |
| Second-hand goods, presents, the 1998 hatchback, repairs by the hour | estimates in line with the above |

The rule book: `cozumler.js` (`FIYAT_KAT`, `SOZLESME`), `telefon.js`, `mevsim.js`, `tur.js`. When a year is added, start there
and in `help.js`.

## Sizes

Type comes in 12, 13, 14, 15, 16, 18, 20, 24, 28, 32, 36 and 40 px and in nothing between; only the masthead, the title and
the cover lines follow the width. Twelve is the floor. Below 340 px the map keeps only its two buttons that matter there.

## Promises to keep

- No sound and no vibration (`scripts/silence.test.mjs`).
- The page makes no request to anybody else: fonts, the 3D library and the GIF encoder are served from
  this site.
- `public/vendor/three/three-0.187.0-apartman.min.mjs` is rebuilt by `node scripts/three-vendor-build.mjs`
  and compared byte for byte by its test.
- The map falls back to the 2D plan without WebGL; it is a player option as well.

## Originality

Everything here was written, drawn or modelled in code for TarikLab: the texts, the sixteen portraits, the building and the
interface objects. No screenshot, crop, colour pick, measurement, name or character of another product was
used. The building is seen from outside, as a lit block among others; there is no cut-away of its rooms,
no management grid of floors and no caretaker character on the stairs. The story chains and matters come
from the game's own earlier editions.

## Checks

`node --test scripts/apartman-*.test.mjs scripts/three-vendor.test.mjs scripts/canlilik.test.mjs
scripts/depth-rework.test.mjs scripts/next-wave-refoundation.test.mjs scripts/wave1-decision-repair.test.mjs`,
`node scripts/wave1-decision-browser.mjs`, `node scripts/canlilik-haber-browser.mjs` `node scripts/apartman-plan-browser.mjs`
and `node scripts/apartman-telefon-browser.mjs`.

## A room behind every door
- `cay.js`: six chapters per council member, told in order, one per glass (`apt.sohbet[id]`). After the last one the ordinary tea lines return.
- `gorsel/oda/r0…r15.webp`: the flat behind each door, built by `scripts/apartman-studyo/odalar.py`.
- The forecast (`sezgi` in `oy.js`) includes everything the whole staircase could know, being tired of the same kind of answer among it.
- Small talk in the group runs once a year; a story that returns takes a headline that has not hung yet.
