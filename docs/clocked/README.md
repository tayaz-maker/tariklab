# CLOCKED

18+ survival game in pixel art, in Turkish. Route `/oyna/clocked`. Plain files in `public/games/clocked/`, no build step.

## What the player does

- **The clock.** The watch on the arm is life and wallet in one. Every minute costs a minute, every purchase is paid from it. At
  zero the life is over for good and a receipt is printed. There is no second chance and no old save to go back to.
- **The month.** Thirty days on Akrep Sokağı, an invented street in İstanbul: work, food, rent, the instalments of a father's debt.
- **The street.** Neighbours who remember what was done and said, a phone, the city atlas, side jobs, gambling, night life, a police
  cell, a savings circle.
- **Travel.** The bus reaches Rakkas on day 2, Zemberek on 4, Kum Saati on 6 and Yelkovan on 8. Each district has six doors and one job that uses the same daily shift as the depot.
- **The bridge.** From the tenth day on one can buy a passage to Ebediye, where time is never short, and from there to the tower.
- **What remains.** The book of inheritance keeps the last twenty receipts and the stamps earned.
- `?sade=1` opens the first edition of seven days. Its rules never change; sixty recorded weeks guard them.

## Rules of the content

- Adults only. The first screen asks "18 yaşımı doldurdum" and remembers the answer. "Doldurmadım" leads back to the site.
- Swearing, gambling, debt, violence and sex are part of the street; no explicit scene, no amounts, no instructions, no suicide.
  Everyone in an adult scene is an adult; Elif, the sister, is never part of one. Rough language can be switched off.
- No real person, party or brand. The verses in the notebook are by authors whose work is free (`scripts/clocked/test/conk-kaynak.md`).

## Technical

| Part | Where |
| --- | --- |
| Numbers | `veri.js` (`DENGE`, `EK`: never change them, the first edition rests on them), `ONERI_*` in the file of each part |
| Flow, dialogue, day | `akis.js`, `gun.js`, `olaylar.js`, `mantik.js` |
| Street, light, figures (canvas) | `oyun.js`, `cizim.js`, `canlilik.js`, `gorsel.js` |
| Second and third act | `ebediye.js`, `kule.js`, `katlar.js` |
| Phone, atlas, notebook, circle, inheritance | `telefon*.js`, `atlas.js`, `conk.js`, `gun.js`, `miras*.js` |
| On the screen: small map, key strip, guided tour, pace | `ekran.js`, `tanit.js`, `tempo.js`, `ekran.css` |
| Travel, Rakkas, stories and shared shift rules | `semt.js`, `semt-dunya.js`, `tezgah.js`, `icerik.js` (made from `scripts/clocked/icerik`) |
| Skills, ranks, bag, home goods, the three sides | `gelisim.js` (after `yelkovan.js`); numbers in `ONERI_GELISIM` |
| Other streets, services and jobs | `zemberek`, `kumsaati`, `yelkovan` each have a `-dunya.js` before `semt.js` and a `.js` after `tezgah.js` |
| Site: age gate, way back, guide | `yas.js`, `nasil.js`, `kapi.css` |
| Pictures | `assets/`, WebP on the pixel grid of the game |

- **Sound:** synthesised (`ses.js`, `partisyon.js`, `muzik.js`), no files. It starts with a life, never on the title. "Ses: kapalı" is
  remembered and then no audio context is made at all. **Vibration:** 18 milliseconds on a touch, off until switched on in Ayarlar.
  Both are an exception of the owner to the silence of the site; `scripts/silence.test.mjs` holds them to it.
- **Saves:** browser storage, keys `clocked-*`: `clocked-kayit-1` (the life), `clocked-miras-1` (receipts), `clocked-ayarlar`,
  `clocked-ses-1`, `clocked-yas`, `clocked-tanit`. Never rename them. Two tabs cannot play the same life at once.
- **Pace:** the clock runs at 0.82 minutes a second, a third of that while a choice is read; `ONERI_TEMPO`, and Sakin/Normal/Hızlı in Ayarlar.
  The ratios work in real time only, so the bots measure the same months as before.
- **Network:** none. No request leaves the page, both typefaces are inside `fontlar.css`.
- **Order matters:** the scripts share one page and load in the order of `index.html`. An extra `await` or a new `Math.random()` in the
  flow changes every recorded week.

## Checks

`python3 scripts/clocked/test/sprites.py` checks the RGBA pixels of 2,088 animation frames against the artwork in `d3dcebdd`.
Each character sheet uses a single palette. Outlines use the original alpha values inside each frame.

`node --test scripts/clocked-oyun.test.mjs` for files, gate, licences and weight. Browser checks and the bots that play whole months:
[scripts/clocked](../../scripts/clocked/README.md). Design, balance and its measurements, in Turkish: [TASARIM.md](TASARIM.md).
What comes next, quarter by quarter, and who does it: [GENISLEME.md](GENISLEME.md).

## Rights

Pictures: `docs/ip/ASSET_REGISTER.csv`, A078 and A080–A119. The [forty written prompts](../../scripts/clocked/icerik/gorsel-tarifleri.md) cover arrivals, interiors and pairs of expressions. Typefaces Jersey 10 and VT323 (A079, SIL OFL 1.1) travel with their licence texts.
