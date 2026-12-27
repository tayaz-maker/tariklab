# TarikLab — Polish (PL) game coverage

PL is offered on the site toggle. This file records, per game, what a Polish
reader actually sees. The machine-readable copy lives in
`docs/INTERACTIVE_LANGUAGE_I18N_COVERAGE.json` (`pl`, `plNote`).

## Rule

- **Interface.** Polish covers static interface text through the shared layer
  (`public/i18n/tlab-i18n.js`): shell, menus, save slots, navigation, primary
  buttons, section and help headings.
- **Game text (`pl: "body"`).** Story, event, card, report and help text is
  translated on screen by `public/i18n/pl-body.js`. Games keep rendering their
  English content for Polish readers; when the language is `pl`, the layer
  loads `/i18n/pl/<game>.json` and swaps each text node for its Polish
  translation: whole text first, then `" · "` parts, then patterns such as
  `Draw {0} cards` (`{0#}` matches a number only). Game state and saves never
  change; switching language restores the original text.
- **Turkish-only text.** A few games still show Turkish in English mode (the
  Apartman event chains, the Bükücü log, some TC SIM panels). Their Polish
  entries are keyed by the Turkish source, so Polish readers get Polish there
  too, not Turkish.
- **Honest fallback.** Anything without Polish stays in English (or in the
  language it is shown in for English readers). Proper names (people,
  districts, places) keep their spelling.

## How the dictionaries are built

- `scripts/pl/extract-en.mjs` collects the English strings each game can show
  (`scripts/pl/games.json` lists the source files per game).
- `scripts/pl/translations/*.json` hold the Polish text by string id.
- `scripts/pl/screen/*.json` add on-screen text the extractor cannot see
  (composed lines, Turkish-only text), keyed by the displayed text.
- `node scripts/pl/build.mjs` writes `public/i18n/pl/<game>.json` and
  `scripts/pl/coverage.json`.
- `scripts/pl-body.test.mjs` checks the loader tag on every covered game, that
  dictionaries hold Polish (no Turkish words, no `$n`, placeholders kept) and
  that the runtime translates sample lines.

## Per game

`native`: the game has its own Polish text files. `body`: the shared layer translates it on screen. `interface`: only the
shell. The machine-readable copy says the same, per game, with a note.

| Game | Polish | Where |
|---|---|---|
| FETRET 1402-1413 | native | `public/games/fetret/dil/pl.json`, `public/games/fetret/veri/ceviri/pl.json` |
| HANEDANIAN | native | `public/games/hanedanian/text-pl.js` |
| TC SIM: Boardworld | native | `public/games/tc-sim-boardworld/locale-pl.mjs` |
| TC SIM, Racon Manager, Apartman, SON KÖY MANAGER | body | `public/i18n/pl/<game>.json` |
| Son 100 Gün | native | `public/games/son-100-gun/dil-pl.js` |
| Irrevocable | native | `src/games/irrevocable/sozluk/pl.json`, built into `public/games/irrevocable/dil/pl.js` |
| Çete Savaşları | interface | bottom tabs and shared `common.*` labels; panels, events and help are English |
| SOCIAL ENGINE, ADDICTED, CLOCKED | none | Turkish only, and the catalogue and Sources say so in Polish |
| The archived games | body | `public/i18n/pl/<game>.json` |

Names of people and places stay as written everywhere.

## Measured

`node scripts/pl/build.mjs` writes `scripts/pl/coverage.json`: for every game of the shared layer, how many English strings it
can show, how many of them have a Polish translation, and how many on-screen supplements come on top. On 2026-12-24 every one
of the sixteen games stood above 90 percent, the four live ones above 98. The extractor over-counts (games share string pools),
so the real share on screen is higher. `scripts/pl-body.test.mjs` runs the real translator over sample lines of every game, and
`scripts/pl-language-fallback.test.mjs` keeps the honest fallback.

## Not done

- Çete Savaşları has no Polish game text; SOCIAL ENGINE and ADDICTED have neither English nor Polish.
- No native speaker has reviewed the Polish. It should be read before PL is promoted.
- A line composed in a way the patterns do not cover may still show English deep in a campaign.
