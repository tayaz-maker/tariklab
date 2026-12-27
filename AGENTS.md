# Working on TarikLab

Rules for anyone, human or AI, who changes this repository. The owner is Tarık; speak plain, short Turkish with him.
Commits, pull requests and code comments are in English, sentences a player can read are in the language of the game.

## What must not break

- **Saves.** They live in the player's browser. Never rename a storage key, never drop a field an older save has, never clear
  storage. A change of format needs a migration and a test with a real older save (`scripts/fixtures/`).
- **Pictures and texts.** Never make them worse to make them smaller. No picture, text, music, name or likeness that belongs to
  somebody else. Every new asset gets a row in `docs/ip/ASSET_REGISTER.csv`.
- **Silence.** No sound and no vibration anywhere (`scripts/silence.test.mjs`), but for two exceptions the owner made: the sound of
  SOCIAL ENGINE, and the sound and the vibration of CLOCKED. All synthesised, all with a switch. Do not add a third.
- **The mark.** The golden T is the owner's drawing (`scripts/brand/logo.mjs` writes every file of it) and stays as it is.
- **Tests.** Do not skip, disable or loosen one. When a design changes on purpose, rewrite the check so that it guards the new
  one just as strictly.
- **Phones first.** 390 x 632 is what Safari really leaves on an iPhone; also look at 320 px wide and at a phone held sideways.

## How a change goes out

1. Branch from `main`, keep one subject per pull request.
2. Run what you touched: `node --test 'scripts/<game>-*.test.mjs'`, `npm run typecheck`, `npm run lint`. The full `npm test`
   takes long; the checks on the pull request run it anyway.
3. Write an entry at the end of `docs/WEB_APP_SYNC_LEDGER.md` and bring the game's own guide up to date.
4. Open the pull request and wait until every check is green. Merge with a merge commit, never squash over somebody else's work,
   never force-push.
5. One release at a time. `main` goes live by itself about four minutes later (Cloudflare Workers Builds, `OPS.md`). Look at the
   live page before saying it is done.

### Cloudflare minutes are scarce

All projects of the owner share 3,000 build minutes a month. Previews of branches were switched off on 24 December 2026: here a push
to a branch costs none, only a release does, about one and a half for every merge into `main`. When the minutes are gone, nothing
goes live until the month turns. A push to an open pull request still starts all of GitHub's checks again, and they should not
run for nothing either. So:

- Try things on your own machine: `npm run build`, then any static server on `.output/public` (`node scripts/ci-built-preview.mjs`
  serves the whole site). Never push just to look at something.
- Push a branch once, when the work is finished and your own checks are green. Collect small follow-ups into one push.
- Bring `main` into your branch right before the merge, not after every release of somebody else.
- One release for a finished piece, not one for every step.

The owner's own saves live on www.tariklab.com: never play there in his browser.

## Where things are

`README.md` has the folders, `docs/README.md` the guides, `scripts/README.md` the tools.

- Static games are plain files in `public/games/<slug>/`, no build step. Change a file, reload.
- SOCIAL ENGINE, ADDICTED and Irrevocable are built from `src/games/`; never edit their built files under `public/` by hand.
- Asked to go on with SOCIAL ENGINE without being told what: Codex Astra takes the first waiting job in `docs/social-engine/ASTRA.md` and keeps to its rules.
- CLOCKED is plain files in `public/games/clocked/`; its browser checks and bots are in Python in `scripts/clocked/test/`.
- A 3D game prepares its shaders with `public/games/shared/three-hazirla.mjs` before the first picture, or the page freezes.
- Texts of the static games are translated in `public/i18n/`; Polish packs are built by `node scripts/pl/build.mjs`.

## Records that have to agree

| You change | Also change |
| --- | --- |
| A font, library, map or picture | `docs/ip/ASSET_REGISTER.csv`, `public/credits.html` and its EN/PL texts in `public/i18n/tlab-i18n.js` |
| `docs/ip/ASSET_REGISTER.csv` | `currentSha256` and `change` in `docs/fetret/IHTILAL_ARCHIVE_CONTINUITY_2026-10-20.json` |
| Packages that reach the browser | `docs/ip/client-packages.json`, then `node scripts/ip/third-party-notices.mjs` |
| A file listed in `scripts/pinned-files.json` | its hash there: `node scripts/pinned-files.mjs --write` |
| A book, the cabinet, a game's name or its line | the pictures of shared links: `node scripts/ip/render-original-art.mjs` |
| A live game | `src/lib/games.ts`, `docs/README.md`, `public/sitemap.xml`, and its book ([scripts/kapak-studyo](scripts/kapak-studyo/README.md)) |
