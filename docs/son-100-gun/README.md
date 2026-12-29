# Son 100 Gün

18+ narrative game about the last hundred days of a life. Turkish, English, Polish. Route `/oyna/son-100-gun`, plain files in
`public/games/son-100-gun/`, no build step. Second edition, December 2026; the first one (one decision from three cards, four
endings) lives on only as the frozen reader of its saves in `eski/`.

## What the player does

- **The aim.** The second screen is a list: three of eight things to finish, three steps each. Six are shared (the sea, an old
  love, the man who took the money, a street dog, one's own funeral, one last big night), two belong to each life. The list stays
  in the bar as three times three dots.
- **The week.** Twenty weeks of five days. First somebody knocks (one event, one decision). Then one day is the player's: a step
  of the list, one of the three people, rest, work or a night out. There are more things worth doing than days.
- **The three.** Every life has a relative, a friend and somebody young, each with two requests, three visits and a way of taking
  the news. They drift away, sulk, forgive, drop by on their own, find out what was kept from them, and remember: the first line of
  a visit comes from the last thing that happened between you.
- **Promises have a date.** Kept, they weigh well in the book. Broken, the person stops talking to you, the others hear of it, and
  two weeks later they stand at the door with their own words for it.
- **The book and the scale.** Everything that weighs is announced as "goes into the book" without saying on which side; the line is
  written on the result screen and the scale moves. Vakur, the night guide, reads the heaviest lines on days 26, 51 and 76.
- **Mahir's offers.** Three times a broker offers time, money, calm, forgiveness, youth or a clean page. It works at once; the price
  arrives three weeks later and somebody close pays it.
- **Day 56.** Whatever is weakest gives way: the body, the money, a person or the sense of it.
- **The end.** Death comes, always, and quietly; who is in the room depends on the game. Then the stairs, one last answer, and
  Heaven (scale at 20 or more), Hell (at −15 or less) or Limbo, each in three forms: nine endings. The page lists what became of the
  list, the three people, and the heaviest lines.
- **The slow part.** Between two weeks a leaf is torn off the calendar and one line says what went with it. The pictures lose their
  colour as the weeks go.

## Rules of the content

- No suicide, in no form. No amounts, methods or sources of any drug, no real drug names. Love scenes end at the door. Violence at
  home is heard, not shown, and the player can help. Everybody in an adult situation is an adult. `scripts/son100-oyun.test.mjs`
  checks the words.
- The game opens with a question of age. Swearing is part of the voice.
- Vakur Rehberoğlu and Mahir Efendi come from the owner's roster (`docs/npc/TarikLab_NPC_kadrosu.md`, no. 34 and 84). Amhane,
  Sokhane, Yıldız Pavyon, Martı, the Kangele motorboat and the Ampınar fountain are the places of Daramcık the other games share.
- No religious figure appears. Heaven, Limbo and Hell are a table, a waiting hall and an office.

## Files

| File | What it is |
| --- | --- |
| `motor.js` | The rules: pure functions over one state object, seeded, no clock, no page |
| `kayit.js` | Saves: reading, repairing, carrying the first edition over |
| `icerik/` | Texts: `hayatlar` (three lives), `isler` (the list), `yakinlar` (requests, visits, news), `olaylar` (events, what comes back, day 56, offers), `gunler` (rest, work, nights), `sonlar` (calendar lines, readings, endings) |
| `dil.js`, `dil-pl.js` | Interface texts, Turkish case endings, quotation marks; Polish keyed by the English text, fetched only by Polish readers |
| `uygulama.js`, `oyun.css` | Screens. All motion stands at the end of the style sheet behind `data-hareket` |
| `canli.js` | Rain, smoke, dust, embers, water and lamps: one canvas over the scene, 30 frames a second at most |
| `resim/` | 24 scenes and 9 portraits, linocuts drawn by an open image model from the descriptions in `scripts/son100-gravur` |
| `eski/` | The first edition's engine and cards, byte for byte. Never edit: old saves are replayed by them |

Effects in a card: `b` body, `p` money (one unit is 5,000 lira), `h` calm, `kin` `friend` `young` `all` `who`, `t` the scale. A
`t` needs a `defter` line. `sonra: [[weeks, card]]` brings a card back. Every card needs one way that is always open.

## Saves

- Slots: `tariklab.son100.pov.v1.slot1` to `slot3`, the key of the first edition. Version 2 is the whole state, so changing cards
  cannot spoil a save; `onar` drops what no longer exists and offers the day again.
- Version 1 was a list of choices. `kayit.js` replays it with `eski/` and carries day, body, money, calm, people, work and lasting
  decisions over; the "mark" becomes first steps on the new list. Nothing is written until the player goes on, and the original
  stays inside as `eski.kayit`. A finished version 1 game shows its own ending and record.
- Beside the slots: `tariklab.son100.sonlar` (endings seen), `.olaylar` (events met, so that the next game brings others), `.yas`,
  `.hareket`. The much older `tariklab.nextwave.son-100-gun.*` saves are counted on the first screen and never touched.
- If the browser cannot store age confirmation, the answer lasts only on the current page. A readable save still opens after
  confirmation. Reloading asks again. `node --test scripts/son100-age.test.mjs` covers this with both save versions.

## Measured

`scripts/son100-policies.mjs` plays eight kinds of player. 1,200 games each, December 2026:

| Player | Heaven | Limbo | Hell | List finished | Most frequent ending |
| --- | --- | --- | --- | --- | --- |
| random | 2 % | 74 % | 24 % | 5 % | `a-yarim` 30 % |
| always the first button | 12 % | 89 % | 0 % | 100 % | `a-salon` 67 % |
| always the last button | 5 % | 95 % | 0 % | 0 % | `a-yarim` 95 % |
| kind | 100 % | 0 % | 0 % | 36 % | `c-sofra` 64 % |
| ruthless | 0 % | 0 % | 100 % | 92 % | `h-imza` 100 % |
| follows the list | 68 % | 32 % | 0 % | 100 % | `c-is` 68 % |
| lives for the three | 97 % | 3 % | 0 % | 0 % | `c-sofra` 97 % |
| out every night | 0 % | 77 % | 23 % | 0 % | `a-kapi` 40 % |

The first edition, same method: random play 65 % "unfinished", always the first button 93 %.
Two games in a row share 44 % of their events.

## Checks

`node --test scripts/son100-canli.test.mjs` checks that a picture scrolled completely out of view stops painting.
Particles keep their usual timing and random draws so the first frame back is up to date.

`node --test scripts/son100-oyun.test.mjs` (rules, texts, balance, saves, with ten real saves of the first edition in
`scripts/fixtures/son-100-gun/`), `node scripts/son100-browser.mjs` (whole lives at seven sizes and in three languages; a turn on
390 x 632 is one screen, never more than one and a half).
