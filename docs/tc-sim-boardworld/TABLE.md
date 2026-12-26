# TC SIM: Boardworld — the city table (2026-12-23)

The interface was rebuilt around one idea: a real city map lies on a table, and the player's
next moves lie on a rack in front of it. Rules, balance, texts of events and saves did not change;
`engine.mjs` and every simulation module are byte-identical to the release before.

## What a screen holds

| Part | Module | Holds |
| --- | --- | --- |
| Top strip | `masa-ui.mjs` `renderHud` | date, time, running day, weather, the watch with the pulse, four needs, money, menu |
| Map | `masa-scene.mjs`, `masa/*` | the city; district plates are buttons for a pointer, the list is the same for a keyboard |
| Goal line | `expansion-ui.mjs` `renderLifePath({ strip: true })` | one sentence; opens the Goals page |
| Place card | `masa-ui.mjs` `renderPlace` | the chosen district: how to get there, its places, what can be done |
| Rack | `masa-ui.mjs` `renderRack`, `suggest.mjs` | at most three suggested moves and one big button that moves time on |
| Areas | `masa-ui.mjs` `AREAS` | City, Life, Work and the Phone; every page lies in exactly one of them |
| Phone | `phone.mjs`, `phone.css` | fifteen apps, up to three notifications, the settings |

Rules that keep it calm (held by `scripts/boardworld-foundation-browser.mjs`, "a phone shows one
calm screen", and `scripts/boardworld-table.test.mjs`):

- an area shows all its pages side by side, down to 320 px; no row of pages scrolls;
- the map carries only the buttons that move the map;
- the city screen of a phone is exactly one screen and offers at most 24 controls;
- no text below 12px, no text below 4.5:1 contrast, no sideways scroll, in Turkish, English and Polish;
- a move is one row: name, time, price. Its forecast is one tap away. A move that binds the player
  (an answer to an event or story, a loan, a lease, a purchase, a contract, a new business) also tells
  its terms in the row; a job offer tells its pay and a course its length;
- moves that cannot be made now fold into one closed line with their reasons; when the goal's own next
  move is locked, the goal line names it and says why, never its whole description;
- no button lies under another part of the screen, from 320×536 to a desktop, upright or sideways;
- the size to design for is the window a phone really gives: 390×632 in Safari on an iPhone 14, not 390×844.
  The browser's bars and the 32 px strip of the portal page are gone from it. Below 740 px of height the goal
  is one line, the chosen district one row (its places and moves open with a tap on it) and the result of a
  move two lines;
- the start form is exactly as tall as its longest life description needs (`fitStart`), so nothing jumps when
  another life is picked; at least 72 px of map stay free above it and name the chosen district;
- the page measures itself (`measureScene`), so nothing it measures may be in a transition: with reduced
  motion transitions are off, not short;
- the result of a move lies on the slip above the rack; other messages show as a short note.

`suggest.mjs` only orders moves the engine already offers. It never suggests leaving a job, never
answers a story and never repeats the big button. A decision counts as waiting only when it can be
answered where the player stands: city matters of Kadıköy, Beşiktaş and Şişli offer no choice elsewhere.

## The phone (2026-12-24)

What the body does stays on the pages Life and Work. What a person does with a phone in the hand is done on the
character's phone: it lies on the table on a wide screen and fills the screen of a real phone.

| App | Page | Holds |
| --- | --- | --- |
| Map, Transport | `expansion-world`, `rides` | all districts and their places; every way of getting there, the tram, another city |
| Contacts, Stories | `people`, `stories` | calls, meetings, relationships; decisions that stop the clock |
| Bank, Invest | `wallet`, `invest` | accounts, loans, payments; currency, gold, shares |
| Shopping, Property | `shop`, `expansion-finance` | groceries, things, furniture, the neighbourhood's shops; homes |
| Schedule, Gambling | `plan`, `gamble` | plans and routine; roulette, blackjack, poker, horses |
| Underworld, Local life | `night`, `daramcik` | the back door and the organizations; neighbours, quay, hammam |
| e-Citizen (offices), Journal, Find a move | `civic`, `log`, `search` | the papers of the life, petitions, authorities, police, lawyer; the record of a life and of the world; search |

- The phone adds no rule and no move. Every action it shows is one the engine offers, at the engine's price and time;
  saves are untouched. `scripts/boardworld-foundation-browser.mjs` walks every page and fails when a move the engine
  offers has no page.
- Back and Escape go one step: from an app to the home screen, from there to the map.
- Notifications: being locked up, decisions, a payment within three days, confirmed plans and offers to answer. The
  number on the nav button counts decisions and offers.
- Counters of the neighbourhood are given to an app by their section id (`renderCounters`); moves that differ only in
  their stake share one row (`rowsOf`).
- A new app needs a row in `APPS`, its id in `PHONE_PAGES`, a name in `pageName` and a panel in `app.mjs`.

## The watch (2026-12-24)

`watch.mjs`. The strip of needs shows a pulse and opens the watch from every page: a dial with one quarter of the ring
for each need, then pulse, sleep, illness, what is in the blood, the next appointment, and at most two moves that help now.

- The engine has no pulse. `pulseOf` reads it off stress, energy, health, hunger, illness, the blood and the last move;
  the same life has the same pulse. Nothing is saved and nothing in the game depends on it. It is a toy, not advice.
- It names a reason only when that reason really moved the number.
- `watchAlert` passes a cry of the body on to the phone as a notification.
- The heart on the dial beats at the pulse it shows, unless motion is off in the menu or in the system.

## The map

`masa/geo-<city>.mjs` is baked from OpenStreetMap by `scripts/boardworld-masa-geo.py`: shoreline, islands,
lakes, district borders, main roads, rail, runways, ferry lines, woods, parks, cemeteries, built-up
areas, stadiums, ports and named places. Every named place also has a position written by hand in
`scripts/boardworld_masa_places.py`; the bake stops when the two disagree. Houses and trees are thinned
out: it is a model of the city, not a navigation map.

- 3D: `masa/table.mjs` with a vendored three.js subset, only on devices with real graphics hardware.
- Flat: `masa/flat.mjs` draws the same data on a 2D canvas. Used without a graphics card, when the
  graphics context is lost, when pictures take longer than a fifth of a second, or by choice.
- The menu offers view (auto, 3D, flat), detail and motion. The choice stays in the browser under
  `tariklab.boardworld.table`; it is not part of a save.
- Nothing of the table is needed to play. It loads after the first paint and stops drawing while a
  page covers it, while the tab is hidden and after a minute without input on a phone.

To add a named place: add a row to `boardworld_masa_places.py`, run the bake, and commit the changed
`geo-*.mjs`. Data © OpenStreetMap contributors, ODbL 1.0; the attribution must stay in the menu, in the
help and on `/credits.html`.

## Text in three languages

Interface text written with `say(tr, en, pl)` sits inside `data-localized` elements and is left alone by
the catalogue. Texts that come from the engine still go through the catalogue. New rows of the game go at
the end of its own part of `locale-keys.mjs`, `locale-en.mjs` and `locale-pl.mjs`, before the
`// daramcik-pack` mark; `scripts/daramcik-locale-apply.mjs` writes everything after the mark.
