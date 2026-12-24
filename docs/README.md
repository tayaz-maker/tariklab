# Guides

One row per game, one guide per row. The catalogue in `src/lib/games.ts` decides what is live; this page follows it
(`scripts/docs-catalog.test.mjs`). Older plans, reports and hand-over notes are in the git history, not here.

## Live games

| Game | Slug | Route | Guide | Files |
| --- | --- | --- | --- | --- |
| SOCIAL ENGINE | `social-engine` | `/oyna/social-engine` | [social-engine](social-engine/README.md) | `src/games/social-engine/`, built into `public/games/social-engine/` |
| Çete Savaşları | `cete-savaslari` | `/cete-savaslari` | [cete-savaslari](cete-savaslari/README.md) | `src/game/`, `src/components/game/` |
| HANEDANIAN | `hanedanian` | `/oyna/hanedanian` | [hanedanian](hanedanian/README.md) | `public/games/hanedanian/` |
| Racon Manager | `racon` | `/oyna/racon` | [racon](racon/YASAYAN-MAHALLE.md) | `public/games/racon/` |
| FETRET 1402-1413 | `fetret` | `/oyna/fetret` | [fetret](fetret/README.md) | `public/games/fetret/` |
| ADDICTED | `addicted` | `/oyna/addicted` | [addicted](addicted/README.md) | `src/games/addicted/`, built into `public/games/addicted/` |
| TC SIM | `tc-sim` | `/oyna/tc-sim` | [tc-sim](tc-sim/README.md) | `public/games/tc-sim/` |
| TC SIM: Boardworld | `tc-sim-boardworld` | `/oyna/tc-sim-boardworld` | [tc-sim-boardworld](tc-sim-boardworld/README.md) | `public/games/tc-sim-boardworld/` |
| Apartman | `apartman` | `/oyna/apartman` | [apartman](apartman/README.md) | `public/games/apartman/` |
| SON KÖY MANAGER | `son-kasaba` | `/oyna/son-koy-manager` | [son-kasaba](son-kasaba/IMPLEMENTATION.md) | `public/games/son-kasaba/` |

## Shared

| What | Guide |
| --- | --- |
| Release log, newest at the end | [WEB_APP_SYNC_LEDGER.md](WEB_APP_SYNC_LEDGER.md) |
| Rights: asset register, notices, names | [ip/README.md](ip/README.md) |
| Home page: cabinet, books, engravings | [scripts/kapak-studyo/README.md](../scripts/kapak-studyo/README.md) |
| Maps drawn with PixiJS | [TARIKLAB_PIXIJS_MAP_STATUS.md](TARIKLAB_PIXIJS_MAP_STATUS.md) |
| Polish: what is translated and what is not | [TARIKLAB_PL_COVERAGE.md](TARIKLAB_PL_COVERAGE.md) |
| Publishing | [OPS.md](../OPS.md) |

## Retired / Archived

These games left the catalogue in autumn 2026. Saves stay in the players' browsers and are never touched.

| Game | Where it is now |
| --- | --- |
| İhtilâl, Kıyı Eşiği, Son Mahalle Bükücü | Still open at their old addresses for whoever has a save: [ihtilal](ihtilal/README.md), [esik](esik/ARCHIVE_2026-10-20.md), `/games/bukucu/index.html` |
| TC SIM: DEVLET, Kayıp Telefon, Son 100 Gün, VETO-H!, GETT-OH!, Satranç, Amiral Battı, Tek Taş, Labirent | Source kept, not published; the addresses lead home. [Record](archive/LEGACY_GAMES_B_2026-10-22.md), guides: [tc-sim-devlet](tc-sim-devlet/README.md), [kayip-telefon](kayip-telefon/README.md), [son-100-gun](son-100-gun/README.md), [veto-h](veto-h/README.md), [gett-oh](gett-oh/README.md), [amiral-batti](amiral-batti/README.md), [tlab-classics](tlab-classics/PROVENANCE_AND_LICENSES.md), [duel engine](duel/DUEL_ENGINE.md) |
| JITEM: Derin Ağ | Removed; [recovery package](archives/jitem/README.md) |
| Hayat | Merged into TC SIM; [record](archive/HAYAT_RETIREMENT.md) |

## Writing a guide

Say what is there, not what is planned. Numbers come from the code or a measurement. One guide per game; when a rebuild makes
a page untrue, replace the page.
