# FETRET 1402-1413

Ankara lost, the sultan a prisoner, four princes. Forty-four seasons from autumn 1402 to summer 1413, one turn a season, in a
historical and an alternative mode. The game is in Turkish; English and Polish exist for the interface and the cards.

## Guides

| Page | What it answers |
| --- | --- |
| [BRIEF.md](BRIEF.md) | What the owner asked for in December 2026 |
| [03-sistem-tasarimi.md](03-sistem-tasarimi.md) | How the rules work |
| [05-ui-kilavuzu.md](05-ui-kilavuzu.md), [gorsel/ARAYUZ-V2.md](gorsel/ARAYUZ-V2.md) | Colours, type, screens |
| [gorsel/harita-v3/README.md](gorsel/harita-v3/README.md), [scripts/fetret-arazi](../../scripts/fetret-arazi/README.md) | The map and its relief |
| [KART_KILAVUZU.md](KART_KILAVUZU.md), [04-icerik-plani.md](04-icerik-plani.md) | How an event card is written |
| [01-kronoloji.md](01-kronoloji.md), [02-karakterler.md](02-karakterler.md), [KAYNAKLAR.md](KAYNAKLAR.md), `arastirma/`, `data/` | History, people, sources. The checks read `data/` |
| [KARAR_GUNLUGU.md](KARAR_GUNLUGU.md) | Every decision, one line each |
| [DENGE_RAPORU.md](DENGE_RAPORU.md) | Balance, measured by bots |
| [LICENSES.md](LICENSES.md), [GROK-ISTEMLERI.md](GROK-ISTEMLERI.md) | Where every picture comes from and how it was asked for |
| [SOZLUK.md](SOZLUK.md) | Words of the time |

## Files (`public/games/fetret/`)

`motor/` rules (the same files run in the browser and in Node), `arayuz/` screens, `arayuz/kabartma/` the map in relief,
`veri/` cards and history, `dil/` and `veri/ceviri/` texts, `varlik/` pictures, `tasarim/` colours and ornaments.

The animated cover pauses during prince selection so that Back can resume it. When the selection screen closes,
the shell releases its WebGL context and removes its visibility and reduced-motion listeners.

## Checks

```bash
node --test 'scripts/fetret-*.test.mjs'
node scripts/fetret-arayuz-v2-browser.mjs          # the opening cover, game screens and saves, Chromium
node scripts/fetret-ilerleme-browser.mjs             # what a decision did, the road to the throne, battle and season, Chromium
node scripts/fetret-harita-kabartma-browser.mjs      # the map, Chromium
node scripts/fetret-denge.mjs --oyun 200             # balance
```

### Production JSON

`npm run build` runs `scripts/fetret-build-assets.mjs` on the production copies of the data, image index and dictionaries
before the release manifests are written. Only whitespace outside strings is removed. Edit the readable files under
`public/games/fetret/` as before.
