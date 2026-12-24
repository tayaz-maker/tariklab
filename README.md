# TarikLab: packages of the closed games

This branch holds nothing but the source packages of games that left the site. It shares no files with `main` and is never
merged or deleted; `main` stays light because these are here. The site sends every old address of these games to the home page.

| Package | Games | Taken from |
| --- | --- | --- |
| `legacy-games-b-2026-10-22/source.tar.xz` | TC SIM: DEVLET, Kayıp Telefon, Son 100 Gün, VETO-H!, GETT-OH!, Satranç, Amiral Battı, Tek Taş, Labirent | `02d22c0f46969aac3b86a616d671a7e7aeb517ae` |
| `retired-games-2026-10-21.tar.xz` | Son Mahalle Bükücü, Kıyı Eşiği, İhtilâl | `007ce1e310e6ce8feee49154fae18769d03928b6` |
| `jitem/jitem-recovery-2026-10-22.tar.xz` | JITEM: Derin Ağ | see `jitem/README.md` |

Each package has a manifest with the size and SHA-256 of every file. `python3 verify.py` checks all three without unpacking
anything to disk.

The last `main` that still carried the open files of these games, their tests and the raw card art is
`d7666b7e333ca7c3051a0231a23ab54dfd1eae8a` (2026-12-24). The trees before each retirement are kept in the other `archive/*`
branches.

To bring a game back: unpack its package into a new, empty folder, copy its own folder back into `public/games/`, take its name
out of `scripts/legacy-game-inventory.mjs` and `public/sw.js`, and put it back into `src/lib/games.ts`. Saves were never touched;
they are still in the players' browsers.
