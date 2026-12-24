# Çete Savaşları

İstanbul by night, 1980s to today, seen from the air; below it the hand of a boss: black metal cards. A crew, work, corners,
districts, police and rivals on a real clock. Turkish, English and Polish. 18+ and fictional.

## Files

| Part | Where |
| --- | --- |
| Rules, prices, jobs, events | `src/game/` (`store.ts` is the state, `data.ts` the content, `formulas.ts` the numbers) |
| Texts in English and Polish | `cete-en-*.ts`, `cete-pl*.ts`; words for Polish names in [PL_TERMINOLOGY.md](PL_TERMINOLOGY.md) |
| Screens | `src/components/game/`; everything hangs under `.cete-gece` / `.cete-dunya` in `cete.css` |
| The city | `sahne/` (camera, sky, light), `sehir/` (atlas; it is painted in a worker, leaf by leaf) |
| Map data | `src/game/sehir-veri.ts`, simplified from OpenStreetMap by `scripts/cete/sehir-bake.py` (ODbL 1.0) |
| Portraits, items, signs | `cizim/`, drawn in code; typefaces cut by `scripts/cete/yazi.py` |

## Saves

`localStorage`, three slots (`src/lib/save-slots.ts`), checked by `save-validation.ts` before they are read. Whoever signs in also
gets a copy in the cloud: Supabase, address and public key in `src/lib/supabase.ts`, tables in `supabase/schema.sql`. Playing
needs no account.

## Checks

```bash
node --experimental-strip-types --import ./scripts/ts-alias.mjs --test src/game/*.test.ts
node --experimental-strip-types --import ./scripts/ts-alias.mjs scripts/cete-quality-browser.mjs   # Chromium, built site
```
