# TarikLab

[![TarikLab'ın ana sayfasındaki raf ve oyunların deri ciltleri](public/og.jpg)](https://www.tariklab.com)

**[www.tariklab.com](https://www.tariklab.com)**: tarayıcıda oynanan on üç oyun. Üyelik gerekmez, kayıtlar oyuncunun kendi
cihazında durur. Site sessizdir (yalnız SOCIAL ENGINE ve CLOCKED'ın kapatılabilen kendi sesi var; CLOCKED'ta istenirse titreşim de açılır), reklam ve izleme yoktur. Türkçe, İngilizce ve Lehçe.

| Oyun | Adres | Kod | Belge |
| --- | --- | --- | --- |
| SOCIAL ENGINE | `/oyna/social-engine` | `src/games/social-engine/` | [docs/social-engine](docs/social-engine/README.md) |
| Çete Savaşları | `/cete-savaslari` | `src/game/`, `src/components/game/` | [docs/cete-savaslari](docs/cete-savaslari/README.md) |
| HANEDANIAN | `/oyna/hanedanian` | `public/games/hanedanian/` | [docs/hanedanian](docs/hanedanian/README.md) |
| Racon Manager | `/oyna/racon` | `public/games/racon/` | [docs/racon](docs/racon/YASAYAN-MAHALLE.md) |
| FETRET 1402-1413 | `/oyna/fetret` | `public/games/fetret/` | [docs/fetret](docs/fetret/README.md) |
| Son 100 Gün (18+) | `/oyna/son-100-gun` | `public/games/son-100-gun/` | [docs/son-100-gun](docs/son-100-gun/README.md) |
| ADDICTED (18+) | `/oyna/addicted` | `src/games/addicted/` | [docs/addicted](docs/addicted/README.md) |
| Irrevocable (18+) | `/oyna/irrevocable` | `src/games/irrevocable/` | [docs/irrevocable](docs/irrevocable/README.md) |
| CLOCKED (18+) | `/oyna/clocked` | `public/games/clocked/` | [docs/clocked](docs/clocked/README.md) |
| TC SIM | `/oyna/tc-sim` | `public/games/tc-sim/` | [docs/tc-sim](docs/tc-sim/README.md) |
| TC SIM: Boardworld | `/oyna/tc-sim-boardworld` | `public/games/tc-sim-boardworld/` | [docs/tc-sim-boardworld](docs/tc-sim-boardworld/README.md) |
| Apartman | `/oyna/apartman` | `public/games/apartman/` | [docs/apartman](docs/apartman/README.md) |
| SON KÖY MANAGER | `/oyna/son-koy-manager` | `public/games/son-kasaba/` | [docs/son-kasaba](docs/son-kasaba/IMPLEMENTATION.md) |

18+ olan oyunlar kurgudur; kumara, uyuşturucuya ya da şiddete özendirmez.

## Çalıştırma

Node 22 ister. Ortam değişkeni gerekmez.

```bash
npm install
npm run dev        # http://localhost:8080
npm run build      # yayındaki hâli .output/ içine kurar
npm run preview    # kurulan hâli açar
npm run typecheck && npm run lint
npm test           # hepsi uzun sürer; tek oyun için: node --test 'scripts/racon-*.test.mjs'
```

## Klasörler

| Klasör | İçinde ne var |
| --- | --- |
| `src/routes`, `src/components/portal` | Ana sayfanın rafları, oyun sayfaları, kitapların açılışı |
| `src/game`, `src/components/game` | Çete Savaşları |
| `src/games` | Derlenerek yayına giren iki oyunun kaynağı (SOCIAL ENGINE, ADDICTED) |
| `public` | Olduğu gibi yayına giden her şey: diğer oyunlar, resimler, yazı tipleri, çeviriler |
| `server` | Sunucudaki tek ara katman: arşivlenen oyunların yönlendirmesi |
| `scripts` | Denetimler ve üretim araçları ([scripts/README.md](scripts/README.md)) |
| `docs` | Belgeler ([docs/README.md](docs/README.md)) |
| `archives` | Kaldırılan oyunların doğrulanmış paketleri |
| `supabase` | Çete Savaşları'nın isteğe bağlı hesap ve bulut kaydının şeması |

## Yayın

`main` dalına giren her değişiklik, denetimler yeşilse, Cloudflare Workers üzerinden kendiliğinden yayına çıkar.
Ayrıntı: [OPS.md](OPS.md). Yapay zekâ ile çalışanlar için kurallar: [AGENTS.md](AGENTS.md).
