# Çete Savaşları

İstanbul by night, 1980s to today, seen from the air; below it the hand of a boss: black cards. A crew, work, corners,
districts, police and rivals on a real clock. Turkish, English and Polish. 18+ and fictional.

## Files

| Part | Where |
| --- | --- |
| Rules, prices, jobs, events | `src/game/` (`store.ts` is the state, `data.ts` the content, `formulas.ts` the numbers) |
| Amhane and what one can catch there | `src/game/amhane.ts`: one evening, protection, four illnesses, the test, the pills, whoever shares the bed. State: `kondom`, `bulas`; an older save has neither |
| The six literary acquaintances | `src/game/baglantilar.ts`: Pertev, Volfram Bey, Cino Paşa, Tuğrul Dolu, Ferhan Pala, Alime Yuvan (the owner's roster, `docs/npc/`). Each has a place and hours, lines for five steps of closeness, a secret at 60, a memory of five things, a word about somebody else's job, and one job with two ways and a refusal. One of them may ring on a new day. Texts are written there in three languages. Screen: Contacts › People (`telefon/rehber.tsx`), the call in Messages. State: `baglanti`, `baglantiArayan`, `baglantiGun`; an older save has none of them |
| Texts in English and Polish | `cete-en-*.ts`, `cete-pl*.ts`; words for Polish names in [PL_TERMINOLOGY.md](PL_TERMINOLOGY.md) |
| Screens | `src/components/game/`; everything hangs under `.cete-gece` / `.cete-dunya` in `cete.css` |
| The telephone | `telefon/`: ten apps (`uygulamalar.ts` lists them), opened with `?tel=<id>`. Bank, market, shop, cars, property, betting, contacts, messages, map, ledger |
| The watch | `saat/`, reads `src/game/saat-olcum.ts`: pulse, blood pressure, oxygen, stress, tiredness, drink, smoke. It only measures; no rule reads it and nothing is saved |
| The city | `sahne/` (camera, sky, light), `sehir/` (atlas; it is painted in a worker, leaf by leaf) |
| Map data | `src/game/sehir-veri.ts`, simplified from OpenStreetMap by `scripts/cete/sehir-bake.py` (ODbL 1.0); `src/game/ulke-veri.ts`, from Natural Earth and GeoNames by `scripts/cete/ulke-bake.py`, loaded only when the Türkiye sheet is opened |
| The country | `src/game/ulke.ts`: twelve cities, 29 quarters, what each quarter gives, who sits there. The city chosen at the start is open at once; from level 3 every level opens one more, the nearest to home first, the last at 13. A closed city has no jobs, no rivals' moves and no attacks. `yerel()` exchanges İstanbul's place words in shared texts. State: `turf` may lack quarters in an older save, `eksikRakipler` seats their owners |
| Portraits, items, signs | `cizim/`, drawn in code; typefaces cut by `scripts/cete/yazi.py` |

## Look

Black without a hue (`--kara-*`, `--celik`, `--masa`, `--metal`), one colour that burns (the player's own, `--benim`), and four
sizes of letters (`--y1` to `--y4`). A screen changes the scale at the top of `cete.css`, never a single word.
`scripts/cete-look.test.mjs` holds all of it, the map included.

## Saves

`localStorage`, three slots (`src/lib/save-slots.ts`), checked by `save-validation.ts` before they are read. Whoever signs in also
gets a copy in the cloud: Supabase, address and public key in `src/lib/supabase.ts`, tables in `supabase/schema.sql`. Playing
needs no account.

## Checks

```bash
node --experimental-strip-types --import ./scripts/ts-alias.mjs --test src/game/*.test.ts
node --experimental-strip-types --import ./scripts/ts-alias.mjs scripts/cete-quality-browser.mjs   # Chromium, built site
CETE_BASE=http://127.0.0.1:8080 node --experimental-strip-types --import ./scripts/ts-alias.mjs scripts/cete-telefon-browser.mjs   # dev server
node --test scripts/cete-look.test.mjs
```
