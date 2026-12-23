# HANEDANIAN

HANEDANIAN is TarikLab's single-player dynasty game: a family, forty-two
provinces and a hundred years, one turn a year. The aim is to collect 28 of
the 54 votes of the Kurultai and hold them for three years. It plays in
Turkish, English and Polish.

The rules, numbers, files, save names and tests are in
[docs/hanedanian/OYUN.md](../hanedanian/OYUN.md) (in Turkish). This path is
kept so that existing links continue to work. Until December 2026 it described
the first edition, a settlement and queue strategy; that text is in the git
history, and the dated documents in `docs/hanedanian/` belong to that edition.

## Routes and older saves

- Canonical portal route: `/oyna/hanedanian`.
- Standalone runtime: `/games/hanedanian/index.html`.
- `/oyna/hanedan` resolves to the same game through `canonicalPlaySlug`.
- `/games/hanedan/index.html` leads to the new game.
- The original squad and raid game, HANEDAN, remains playable at
  `/games/hanedan/legacy.html`. Its simulation and its localStorage records
  (`tariklab::hanedan:1..3` with their `:bak` entries, `cete_hanedan_v2`,
  `cete_hanedan_v1` and `cete_hanedan_bak`) are untouched. The first screen of
  HANEDANIAN links to it.
- Saves of the first HANEDANIAN edition (IndexedDB `tariklab-hanedanian`) are
  neither changed nor deleted. They do not open in the new game; its first
  screen offers them as a file.

Browser storage belongs to an origin. A campaign saved on `www.tariklab.com`
is not on another host, browser or device; use the export and import buttons
of the save menu to carry it.
