# Racon Manager: living neighbourhood, screens and rules (since 2026-12-23)

How the current version is put together, for whoever changes it next. The original rules are in
[SPEC-V1-ORIJINAL.md](SPEC-V1-ORIJINAL.md); this file covers what was added on top.

## Files (`public/games/racon/`, flat folder, no build step)

| File | Job |
|---|---|
| `index.html` | Engine, screens and saves in one inline script. Single source of truth. |
| `arayuz.css` | Every screen's look. One text scale for all of them, see below. |
| `kopru.js` | Bridge (`window.RaconMahalle`): decides whether the 3D block can run, loads it after the page is usable, falls back to the plain map, plays short motions. |
| `mahalle.js` | Conductor: camera stands, street plates, time of day, job scenes, ceremony. |
| `mahalle-yapi.js`, `mahalle-isci.js` | The block's geometry, built from code in a worker. |
| `mahalle-malzeme.js`, `mahalle-sahne.js`, `mahalle-canli.js` | Shaders, renderer, people, traffic, boats, weather, fireworks. |
| `ulke.js` | The country (`window.RaconUlke`): cities and quarters, which are open at a rank, the three ways to hold one, loyalty, pay, texts in three languages, the SVG map. See below. |
| `ulke-veri.js` | The map's shapes, written by `scripts/cete/ulke-bake.py` from Natural Earth and GeoNames. |
| `portre.js`, `cizim.js` | Vector portraits; icons, shop items, properties, badges. |
| `content.js` | Story chains and choices. |
| `network.js`, `map-model.js`, `map-view.js` | Street orders and the plain map (PixiJS or SVG). |
| `dil.js`, `dil-en.json` | English layer. Built, see below. |

`#app` carries the state the stylesheet and the block read: `data-mod` (menu, oyun), `data-kip`
(menu, bant, harita, sahne, toren, son), `data-menu`, `data-sinema`, `data-kaydi`.

## Which map a player sees

3D when WebGL2 runs on a real graphics card; otherwise, or by choice ("Sade harita"), the plain map.
The choice is stored per browser in `tariklab::racon:gorunum`, never in the save. To force a view:

```js
localStorage.setItem("tariklab::racon:gorunum", JSON.stringify({ kip: "canli" })); // or "sade"
```

A lost graphics context falls back to the plain map at once. Slow devices lower the resolution, then
drop shadows, then redraw only on change. Where the browser has no graphics card at all and the player
still picks the 3D view, it starts in that last state (`tercih.yavas`): low resolution, no shadows, still
people, and the camera arrives in one step. Browser checks run in this state too. Motion follows two rules: page elements animate only
`transform` and `opacity`, and `prefers-reduced-motion` stops camera flights, fireworks and card motion.

The block lies *under* the page body. On the map screen `.body` has `pointer-events:none`, so the pointer falls through to the canvas and the street plates, and each panel switches it back on (`.nav`, `.side`, `.harita-sag`, `.harita-arac`). A new panel on that screen must do the same, or it cannot be clicked; test it with a real click, not with `element.click()`.

## The country (`S.screen = "ulke"`)

A new game chooses its home quarter; a save from before 31 December 2026 is asked once, on the country page. State:
`S.ulke = { v: 1, yurt, tut: { <quarter>: { week, sadakat, gidis } }, yol }`, carried by `canonical()` and `migrate()`.

- Rank opens cities, nearest to home first: a kabadayı has home and two more, every rank after that three more, an aile reisi all twelve.
- A quarter is held in one of three ways: money (always works), a word at the table (needs respect) or a show of force (needs fear). One trip a week.
- Loyalty falls by 3 a week (by 1 with the street desk open) and rises by 12 on a visit; at zero the quarter is lost. Its weekly pay is about 1/32 of its price, nothing below a loyalty of 20, and stands in the till's forecast.
- The old "Mahalleler" place is the lower half of this page. `scripts/racon-ulke.test.mjs` holds the rules, `scripts/racon-dil/11-ulke.tsv` the texts.

## Text sizes and screens

Every text takes a step of one scale, declared at the top of `arayuz.css`: `--y1` to `--y5` for reading, `--a0` to `--a5` for
the narrow poster face, which looks a third smaller than it is. A rule never writes a size of its own; only the title page,
the ceremony, the first night, the calendar leaf and the head of the newspaper do. Phones redefine the steps once, a phone on
its side the two largest, and `--k` lifts the whole scale on monitors from 1760 px. Street plates keep their size, because
`mahalle.js` places them by their width. `--bant`, the height of the scene behind a title, is read by `mahalle.js` as a number:
write it in plain px.

## The phone (`#telefon`)

Seven places left the menu for the player's phone: map, contacts, bank, trade, garage, property, gambling (`TEL_APP`). A link
to one of them (`data-act="nav"`, or a paper's `href`) opens the phone; every other place opens on the table.

- `UI.tel` holds the app on its screen, `UI.telSekme` the leaf inside it. Neither is saved, `S.screen` stays what lies on the table.
- From 1341 px the phone stands in the place of the player's file and both sides can be used. Between 901 and 1340 px it lies
  over the right edge, up to 900 px over everything, and then the page behind it is `inert`.
- The map in the phone is always the plain one; "Büyük harita" puts the living one on the table (`S.screen = "harita"`).
  There is one map host at a time.
- Lawyer, muhtar and station (from Emniyet), favours, and matters of the heart (from Hayat) are the contacts. The rules, prices
  and the two personal errands a day are the same as before.
- Browser checks walk with `scripts/racon-nav.mjs`, which knows what is in the menu and what is in the phone.

## Rules worth knowing before changing numbers (`---- DENGE ----` in `index.html`)

- **Crew fit** (`IS_BECERI`, `isUyumu`): each job asks for two skills; the best man sent carries each.
  Fit moves pay between ×0.75 and ×1.3 and trouble between 2 % and 40 %. Whether a job goes wrong is a
  fixed roll per job, so reopening a save cannot change it.
- **Streets** (`SOKAK_BEDEL`, `SOKAK_IS`): price and jobs needed grow with every street, one a week.
- **File**: evidence fades from week 3 to 14, a raid uses up the two heaviest pieces, a week without jobs cools it.
- **Money sinks**: envelope price grows with rank (two a week), heavy jobs rest two weeks, table costs (`SOFRA`).
- **Ranks** (`KADEME_YOLU`): one table read by both the engine and the screen.
- **Stories**: at most two new ones a week, order fixed by the save's seed.

Measured with a bot that plays well every day (60 to 80 weeks, three origins): third rank after 4 to 7
weeks, fourth usually 11 to 27, dynasty 25 to 72.

## The six literary neighbours

Bodrum Reis, Profesör Muin, Muhsin Mosko, Mesut Tedik, Cengiz Basın and Efe Rokas come from the owner's
roster (`docs/npc/TarikLab_NPC_kadrosu.md`, first wave) and live in `content.js`: one record each at the
end of `NPCS` (`lit_*`) and one chain each at the end of `CHAINS`.

- A chain has three papers. The first is the meeting and reads differently for a hot-headed, a merciful
  and a feared boss (`idBody`). Its answer sets a flag and decides which second paper comes: one for the
  player who sat down with the person, one for the player who did not. A refusal is always the last choice.
- Every answer comes back some weeks later as an echo with its own sentence (`ECHO`).
- Their faces are drawn in `portre.js` (`lit_*`); `ZINCIR_KIM` and `YUZ_AD` in `index.html` put the
  face and the name on the paper and on its echo.
- Rules that hold for all of them: adults only, no likeness of a real person, no dose and no method,
  nobody only good or only bad. `scripts/racon-komsular.test.mjs` walks both branches of all six.
- Their sentences are in `scripts/racon-dil/09-komsular.tsv`.

## Texts and languages

The game is written and saved in Turkish. New interface words can use `tx("tr", "en", "pl")` in
`index.html`; everything else is translated on screen from one table, `scripts/racon-dil/*.tsv`
(Turkish, English, Polish). To add or change a sentence, add or change its row, then build both packs:

```
node scripts/racon-dil/build.mjs && node scripts/pl/build.mjs
node scripts/racon-dil/kontrol.mjs        # plays six lives and lists what is still Turkish
```

- `{0}` stands for any text, `{0#}` for a number, `{0'de}` for a name with a Turkish case ending
  (one row covers `'de 'da 'te 'ta`; also `'den 'e 'i 'in 'le`). Answers use plain `{0}`.
- Lines with ` · ` are translated part by part, so a part needs its own row.
- When a Turkish sentence changes, keep the old row as well: papers in older saves still show it.
- Names of people, streets and crews stay Turkish. A new name goes into `NAMES` in `kontrol.mjs`.
- `scripts/racon-dil.test.mjs` plays three short lives in both languages; a new sentence without a
  row fails there.
- English is applied by `dil.js` + `dil-en.json`, Polish by `/i18n/pl-body.js` + `/i18n/pl/racon.json`.
  Racon sentences do not belong in the site dictionary (`tlab-i18n.js`), which would answer first.

## Libraries

`node scripts/racon-vendor-build.mjs` rebuilds the three.js and anime.js subsets; add a class to
`THREE_EXPORTS` when the block starts using it.

## Save previews

The three menu cards use the same reader as Continue. A valid primary save takes priority.
If it is missing or invalid, the card shows the playable backup. An empty slot and an unreadable
one still have separate labels. Previewing a card never selects a slot, writes a save or changes
the recovery message. `scripts/racon-save-validation.test.mjs` covers these cases with a v1 save.

## Checks

`node --test scripts/racon-*.test.mjs`, `node scripts/racon-longrun.mjs`, the `racon-*-browser.mjs`
scripts (source and build) and `node scripts/racon-qa.mjs`, which clicks through a whole game.
After editing a file in the folder, renew its hash: `node scripts/pinned-files.mjs --write`.
