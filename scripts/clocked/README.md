# CLOCKED: checks and bots

Python 3 with Playwright (`pip install playwright`). `oyun` is a link to `public/games/clocked`, so every check runs on what ships.
Run from this folder: `python3 test/<name>.py`. Exit code 0 is a pass; the last line says what was looked at.

| Command | What it looks at |
| --- | --- |
| `test/kapi.py` | age gate, way back to TarikLab, the guide, sound and vibration, four screens |
| `test/ekran.py` | map on the screen, key strip, P/K/M, the guided tour, the pace of the clock, five touch screens |
| `test/semt.py` | the Dakkabüs, Rakkas Çarşısı, all 58 choices, the counter job against the depot, saves and deaths away from home |
| `test/ekran.py` | map on the screen, key strip, P/K/M, the guided tour, the pace of the clock, five touch screens |
| `test/semt.py` | the Dakkabüs, Rakkas Çarşısı, all 58 choices, the counter job against the depot, saves and deaths away from home |
| `test/ekran.py` | map on the screen, key strip, P/K/M, the guided tour, the pace of the clock, five touch screens |
| `test/semt.py` | the Dakkabüs, Rakkas Çarşısı, all 58 choices, the counter job against the depot, saves and deaths away from home |
| `test/regresyon.py` | sixty weeks of the plain first edition (`?sade=1`) against `referans.jsonl`; they must stay the same bit by bit |
| `test/arayuz.py`, `test/ek-ekran.py <folder> N` | every screen from 320 px to a desktop: nothing cut, nothing out of reach |
| `test/kayit.py`, `test/guvence.py`, `test/saat-kayit.py` | saves: resume, broken saves, two tabs |
| `test/acilis.py`, `test/telefon.py`, `test/ayar.py`, `test/ogret.py` | opening, phone, settings, teaching |
| `test/ilham.py`, `test/fable.py`, `test/mahalle.py`, `test/kule.py`, … | one file for each part of the story |
| `test/ay-dagilimi.py` | bots play whole months; hours of work, run it when a number of the economy changes |
| `test/motorla.py firefox kapi.py` | any check in Firefox or WebKit |
| `test/dayaniklilik.py 3600` | an hour of play in real time: memory, frame rate |

`node icerik-denetle.mjs` checks the content of the coming quarters in `icerik/` (format in `icerik/ornek.json`, `--tam` for a finished one).
`node icerik-yap.mjs` packs the finished quarters into `oyun/icerik.js`; run it after every change to the JSON files (`--bak` only compares).
`node icerik-denetle.mjs` checks the content of the coming quarters in `icerik/` (format in `icerik/ornek.json`, `--tam` for a finished one).
`node icerik-yap.mjs` packs the finished quarters into `oyun/icerik.js`; run it after every change to the JSON files (`--bak` only compares).
`node icerik-denetle.mjs` checks the content of the coming quarters in `icerik/` (format in `icerik/ornek.json`, `--tam` for a finished one).
`node icerik-yap.mjs` packs the finished quarters into `oyun/icerik.js`; run it after every change to the JSON files (`--bak` only compares).
`test/yas.py` presses the button of the age gate for the checks that open the title; the game has no way round the gate.
`test/gorsel-istemleri.md` holds the written descriptions of the pictures, `test/conk-kaynak.md` the sources of the old verses.
