# TC SIM

One person's life in Türkiye, week by week: work, school, family, love, money, health. It can start in the 1980s, the 1990s or
today and goes on until the person dies and the family carries on. Turkish, English and Polish.

## The screen

The home itself, a room built in code that changes with the decade, the home and what the player owns. The family sits in it and
grows old in it. Around it one dark glass interface; the leaf of the wall calendar ends the week. Without 3D the same room is a
still picture and the game goes on.

The opening screen and the character form share one resize listener. `acilisDurdur()` in `ekran/acilis.js` removes it and
cancels the room preview timers before either screen is replaced or play begins.

**The watch.** The three numbers of the body stand beside a watch in the corner of the room. It is a wind-up watch before 1990, a
digital one until 2015 and a smartwatch after that, with five faces: time and pulse, pulse, sleep, steps, blood oxygen. The
readings are computed from energy, stress, health and the choices of the week (`ekran/saat.js`, `olcum`); nothing is stored and no
rule reads them. A resting pulse over 100 sends a warning to the telephone. The body map opens from the watch.

**The telephone.** Whatever is done from afar is done inside a telephone: messages, contacts, loved ones, calendar, banks, shops,
buying and selling things, vehicles, gambling, the map, housing. On a phone an app fills the screen; on wide screens the device
lies on the page and the app runs inside it, in the measures of a phone (`telefon.css`). The device follows the calendar: a home
telephone with its notebook before 1994, a keypad phone until 2008, a smartphone after that (`ekran/telefon.js`). Everything that
wants attention arrives there as a notification; the room shows one sign. The menu lists only its own screens; its search finds the
apps too. Which screen lives where: `MENU_PRIMARY`, `MENU_REST` and `PHONE_GROUPS` in `js/navigation.js`.

## Files (`public/games/tc-sim/`, plain modules, no build step)

| Folder | What is in it |
| --- | --- |
| `js/` | The rules. `state.js` and `save.js` hold the life, `time.js` the week, `events.js` and its sisters the stories, `bank-*.js` the bank, `period-economy.js` prices and wages of the time |
| `ekran/` | The screens: telephone, watch, gambling, decisions, stories, people, album, search, icons, words |
| `oda/` | The home in 3D: rooms, furniture, people, light, the film camera |
| `assets/` | Still pictures of the homes and small photographs of things, both made from the same code (`scripts/tc-sim-resim/`) |
| `data/` | Market history |

How the systems hang together: [SYSTEMS.md](SYSTEMS.md).

## Facts and where they come from

- Wages and prices of the past: [HISTORICAL_ECONOMY.md](HISTORICAL_ECONOMY.md).
- Historical beginnings and their dates: [HISTORICAL_STARTS.md](HISTORICAL_STARTS.md).
- Exchange and small business: [EXCHANGE_BUSINESS_METHOD.md](EXCHANGE_BUSINESS_METHOD.md).
- Law and social security, and what is left out: [FINANCE_LEGAL_GAPS.md](FINANCE_LEGAL_GAPS.md).
- City maps: illustrations, not surveyed maps. Positions were checked for direction and shoreline against the
  [map of İstanbul](https://sehirharitasiapi.ibb.gov.tr/), [Beşiktaş on Bebek](https://besiktas.bel.tr/kurumsal/mahalleler-ve-muhtarliklar/bebek/),
  [Ümraniye's plan](https://umraniye.bel.tr/wp-content/uploads/2025/01/stratejik-planlar_1445.pdf),
  [Ankara's city guide](https://cbsbaskent.ankara.bel.tr/kent-rehberi/) and [İzmir's map](https://www.izmir.bel.tr/tr/buyuksehirsinirharitasi/125/212).
  Borders are approximate. Details: [region-map-provenance.json](region-map-provenance.json).

## Saves

Format 6, three slots plus a backup of each. Older lives open as they are. Additions go into the free `flags` part.

## Checks

```bash
node --test 'scripts/tc-sim*.test.mjs'
node scripts/tc-sim-job-start-outcome-browser.mjs    # and the other tc-sim-*-browser.mjs: Chromium
node scripts/tc-sim-longrun.mjs                      # whole lives, for balance
```
