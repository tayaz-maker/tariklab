# TC SIM: Boardworld

A life as a board game for one: thirty-one districts of İstanbul, Ankara and İzmir, twelve and more people with lives of their
own, work, school, homes, love, debts, small businesses, and an underworld for whoever looks for it. Time moves only when the
player acts. Turkish, English and Polish; prices and people are fictional.

## The table

A real city map lies on a table and the next moves lie on a rack in front of it. Everything that is not done with the body
(map, transport, contacts, bank, shopping, property, gambling and more) is an app on the character's phone; a watch on the
wrist shows pulse and health. What each screen holds, the rules that keep a
phone calm, and how the map is baked from OpenStreetMap: [TABLE.md](TABLE.md).

## Files (`public/games/tc-sim-boardworld/`)

| Module | Job |
| --- | --- |
| `engine.mjs` | Pure rules: what is allowed, what it costs, what follows. No clock, no page |
| `content.mjs`, `*-content.mjs` | Districts, jobs, homes, courses, people, stories |
| `*-life.mjs`, `*-systems.mjs`, `calendar.mjs`, `city.mjs` | People with budgets and plans, households, appointments, routes |
| `expansion*.mjs` | The wider world, loaded only when it is played; it uses the same engine, never a copy |
| `masa*`, `masa/` | The table: 3D, the flat drawing, city data |
| `phone.mjs`, `phone.css` | The character's phone: home screen, notifications, the pages made for it |
| `watch.mjs` | The watch: pulse, sleep, illness, what helps now |
| `persistence.mjs`, `save-codec.mjs` | Saves |
| `locale-*.mjs`, `i18n.mjs` | English and Polish |

`npm run build` packs the modules (`scripts/boardworld-build-assets.mjs`).

## Saves

Local, versioned and checked. Every older format is read once, kept untouched and carried over; two open tabs cannot overwrite
each other. Where the wider world begins to matter for a save: [SAVE_BOUNDARY.md](SAVE_BOUNDARY.md). Real saves of every released
version lie packed in `scripts/fixtures/boardworld/` and have to open for ever; `scripts/boardworld-fixture.mjs` reads them.

## Weight

What is measured and why there is no fixed limit: [ASSET_POLICY.md](ASSET_POLICY.md).

## Checks

```bash
node --test 'scripts/boardworld*.test.mjs'
node scripts/boardworld-browser.mjs --serve .output/public
```
