# Irrevocable

18+ life on the road in pixel art. Turkish, English, Polish. Route `/oyna/irrevocable`. The source is plain browser JavaScript in
`src/games/irrevocable/`; `node scripts/irrevocable/build.mjs` writes the page files into `public/games/irrevocable/`.

## What the player does

- **The way.** A one-way ticket from Istanbul, a camper bought in New York, north to Alaska, then south to Ushuaia: 61 stops,
  39,545 km. There is no turning back.
- **The camper.** Three of them, with their own price, thirst and load. Fuel, fresh water, the toilet tank, battery, tyres and
  food run down and are looked after at the stops.
- **The dog.** Chosen and named by the player. It never dies.
- **The day.** Four parts. Working, exploring, cooking, sleeping, fishing, surfing, a fire in the evening. A drive is steered by
  tempo, brakes and a stop at the roadside.
- **People.** Thirteen fellow travellers in 53 meetings; an answer given today comes back at the next one.
- **Chance.** 112 events and 48 small stories at the roadside.
- **The journal.** Postcards, photographs taken on the road, a diary, and twelve dreams, each with its stamp.
- **The end.** Thirteen endings. Which one it is depends on friendships, debts and the days spent on the way.

## Rules of the content

- Adults only: alcohol, drugs, gambling, crime and sex are hinted at. No amounts, no instructions, no explicit scene. The first
  screen asks; "Karanlık taraf kapalı oyna" shuts all of it, and it can be shut later in the settings too.
- No visa, border or residence mechanics. No real brand. All people are invented.
- The dog never dies.

## Technical

| Part | Where |
| --- | --- |
| Rules, days, money, saves | `sim.js`, `yasam.js` |
| Stops, people, meetings, events, endings | `data.js`, `ek-*.js`, `yol.js`, `geo.js`, `atlas.js` |
| The road, campers, animals, landmarks (three.js, everything from code) | `world.js`, `models.js`, `ek-anit.js`, `piksel.js` |
| Screens | `main.js`, `kitaplik.js`, `rehber.js`, `simge.js`, `public/games/irrevocable/yol.css`, `index.html` |
| Languages | Turkish text is the key: `dil.js`, `sozluk/en.json`, `sozluk/pl.json` |
| Pictures | `public/games/irrevocable/r/`, 131 WebP files of at most 24 KB (the two backgrounds 90 KB) |

- **Sound:** none. The car radio of the first release was taken out on the owner's word (26 December 2026); a radio is only spoken of
  in the stories.
- **Saves:** three slots, browser storage, keys `irv.*`. Never rename them. A save can be copied as a code and loaded elsewhere.
- **Language:** inside the site it follows the site's own button (`tariklab.language`), also while the game runs, and is Turkish like
  the button when nothing was chosen; opened alone it follows the browser. The journey goes on where it was.
- **Weight:** 530 KB for the first screen, packed; pictures and a dictionary come when they are needed.
- **Roadside animals.** Each animal owns its geometry and shares a material with other models. Release its geometry on
  replacement, once it falls more than 60 metres behind the camper, or when rebuilding the world.
- **Weak devices:** the game measures its own frame rate and turns to a lighter picture; `Ayarlar` can fix either. A lost WebGL
  context saves the journey and offers to reopen it.

## Checks

| Command | What it looks at |
| --- | --- |
| `node --test scripts/irrevocable-oyun.test.mjs` | build is the source, contents and sizes, both dictionaries, hundreds of simulated journeys, endings |
| `node scripts/irrevocable/dil.mjs ekran en` (`pl`, `xx`) | opens the screens in a browser: untranslated or cut text |
| `node scripts/irrevocable-browser.mjs 120` | roadside animal cleanup and two minutes of random play on a desktop and a phone |

The browser checks take `CHROMIUM=/path/to/chrome` and write their pictures to `/tmp/irrevocable` (`OUT`).

## Rights

Pictures: `docs/ip/ASSET_REGISTER.csv`, A075. The descriptions of the two backgrounds are in [gorsel-istemleri.txt](gorsel-istemleri.txt).
Typeface Jersey 20 (SIL OFL 1.1) and three.js 0.187.0 (MIT) travel with their licence texts in the page's folder.
