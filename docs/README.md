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
| Son 100 Gün | `son-100-gun` | `/oyna/son-100-gun` | [son-100-gun](son-100-gun/README.md) | `public/games/son-100-gun/` |
| Irrevocable | `irrevocable` | `/oyna/irrevocable` | [irrevocable](irrevocable/README.md) | `src/games/irrevocable/`, built into `public/games/irrevocable/` |
| CLOCKED | `clocked` | `/oyna/clocked` | [clocked](clocked/README.md) | `public/games/clocked/` |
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
| Literary neighbours: the cast for every game, its rules and first waves (Turkish, the owner's design) | [npc/TarikLab_NPC_kadrosu.md](npc/TarikLab_NPC_kadrosu.md) |
| Publishing | [OPS.md](../OPS.md) |

## Retired / Archived

| Game | Where it is now |
| --- | --- |
| İhtilâl | Out of the catalogue, still open at its old address for whoever has a save: [ihtilal](ihtilal/README.md) |
| Son Mahalle Bükücü, Kıyı Eşiği, TC SIM: DEVLET, Kayıp Telefon, VETO-H!, GETT-OH!, Satranç, Amiral Battı, Tek Taş, Labirent, JITEM: Derin Ağ | Closed; the addresses lead home, the packages are in a branch of their own: [archive](archive/README.md) |
| Hayat | Merged into TC SIM; [record](archive/HAYAT_RETIREMENT.md) |

## Writing a guide

Say what is there, not what is planned. Numbers come from the code or a measurement. One guide per game; when a rebuild makes
a page untrue, replace the page.
