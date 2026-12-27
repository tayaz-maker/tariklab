# Scripts

One flat folder on purpose: the name says whose a file is, and the checks on a pull request choose by that name
(`ci-changes.mjs`, `ci-test-plan.mjs`).

| Name | What it is |
| --- | --- |
| `<game>-….test.mjs` | Checks without a browser: `node --test 'scripts/racon-*.test.mjs'` |
| `<game>-…-browser.mjs` | The same game played by a real browser (Playwright). `--serve public` or `--serve .output/public` |
| `portal-*`, `site-*`, `sitewide-*`, `root-*` | Home page, Sources, all pages together, the offline copy |
| `ci-*`, `release-wait.mjs`, `cloudflare-deploy.mjs` | How the checks are split and when the site may go out |
| `old-branches.mjs` | What the button "Eski dalları sil" under Actions may delete |

Prefixes: `cete`, `hanedanian`, `racon`, `fetret`, `tc-sim`, `boardworld`, `apartman`, `son-koy` and `son-kasaba`, `addicted`,
`social-engine`, `son100` (Son 100 Gün), `irrevocable`, `clocked`, `daramcik` (texts several games share), `ihtilal` (out of the catalogue, still open). `closed-games` and
`pinned-files` watch the closed games and the files that may only change on purpose.

## Things that make pictures, maps and texts

Whatever they write is in the repository already; run one only to change its result.

| Tool | Writes |
| --- | --- |
| [`kapak-studyo/`](kapak-studyo/README.md) | The thirteen books of the home page and their cabinet |
| `brand/logo.mjs` | The golden T: marks, tab icon, app icons |
| `ip/render-original-art.mjs` | The pictures of a shared link |
| [`son100-gravur/`](son100-gravur/README.md) | Son 100 Gün's scenes and portraits |
| `irrevocable/paketle.mjs` | Irrevocable's page: script, dictionaries |
| [`clocked/`](clocked/README.md) | CLOCKED: browser checks and the bots that play whole months (Python, Playwright) |
| [`apartman-studyo/`](apartman-studyo/README.md) | Apartman's neighbours, rooms, covers |
| `tc-sim-resim/` | TC SIM's small photographs of things |
| [`fetret-arazi/`](fetret-arazi/README.md), `fetret-harita-*-uret.*`, `fetret-*-donustur.*` | FETRET's relief, maps and converted pictures |
| `boardworld-masa-geo.py`, `cete/sehir-bake.py` | City maps from OpenStreetMap |
| `cete/yazi.py`, `hanedanian-fonts.py`, `racon-lira-yazi.py` | Typefaces cut to the letters a game uses |
| `*-vendor*.mjs` | The small builds of three.js and anime.js in `public/vendor/` |
| `pl/build.mjs`, `racon-dil/` | Polish packs, Racon's three languages |
| `ip/third-party-notices.mjs` | `docs/ip/THIRD_PARTY_NOTICES.md` |
| `social-engine/`, `daramcik-pack-sync.mjs` | SOCIAL ENGINE's build and the shared Daramcık texts |
| `daramcik-pack-audit.mjs` | What differs between the shared pack (TC SIM, Boardworld) and SOCIAL ENGINE |

`fixtures/` holds real saves of older versions, packed. They have to open for ever; never edit one
(`fixtures/lossless-sources.json` has the fingerprint of every original).
