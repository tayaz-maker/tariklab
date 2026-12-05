# FETRET · Kol B durumu (görsel tasarım, harita, arayüz)

Kol B'nin durum kaydı. `docs/fetret/DURUM.md` motor ve içerik kolunundur; Kol B oraya yazmaz.
Her PR yalnız kendi bölümünü günceller.

## Tasarım sistemi (#372, PR-2a)

| İş | Dosya | Durum |
|---|---|---|
| Tasarım jetonları, temel sınıflar, şehzade desenleri | `public/games/fetret/tasarim/` | Oyuna henüz bağlı değil |
| Yazı tipleri (Spectral, Cormorant Garamond; OFL, kendi sunucumuzda) | `varlik/yazi/` | TR ve PL harf testi geçiyor |
| Arayüz simgeleri (89), sancaklar (21), süsler (4), dokular (4) | `varlik/ikon/`, `simge/`, `sus/`, `doku/` | Grok sürümleriyle karşılaştırıldı (K-105) |
| Önizleme sayfası ve testler | `onizleme/tasarim.html`, `scripts/fetret-tasarim*.mjs` | Tarayıcı testi CI'a eklenmedi (iş akışı değişikliği proje sahibinde) |
| Merkezî varlık kaydı | `docs/ip/ASSET_REGISTER.csv`, `docs/fetret/IHTILAL_ARCHIVE_CONTINUITY_2026-10-20.json` | A004 güncellendi, A027-A030 eklendi; IHTILAL arşiv testi süreklilik kaydıyla (Racon'daki gibi) |

## Görseller (#374)

| İş | Dosya | Durum |
|---|---|---|
| Grok görsellerinin denetimi ve WebP dönüşümü | `docs/fetret/gorsel/`, `varlik/portre`, `olay` | İki tur denetim (batch 1-34; PARTİ 7 ve `ffc02ebc`). 100 görsel geçti ve dönüştürüldü: 69 portre, 31 olay, 269 dosya |
| PARTİ 8 portreleri (`06a7785f`) | `docs/fetret/gorsel/DENETIM.md`, `varlik/portre` | 9 portre denetlendi: 6 geçti ve dönüştürüldü (18 dosya; portre toplamı 75), 3 portre sonraki partiye (tek satırlık düzeltmeler yazılı) |
| PARTİ 8 (Grok'a gidecek) | `docs/fetret/gorsel/DENETIM.md` | 24 dosya, metin hazır; `kr.musa_culus` Fable'ın tarih denetimini bekliyor; kapak PARTİ 8'de, og kapaktan kırpılacak |
| Ham klasör ile dönüştürülmüş set | `docs/fetret/gorsel/DENETIM.md` | Fazla dosya 0, eksik boy 0, eski hamdan üretilmiş dosya 0; dönüştürülmeyen 26 boyalı görselin her birinin nedeni yazılı |
| Kontak sayfaları | `docs/fetret/gorsel/kontak/portreler.png`, `olaylar.png`, `parti9.jpg` | Yenilendi; rozetler `denetim.json`'dan |
| Merkezî varlık kaydı | `docs/ip/ASSET_REGISTER.csv` (A031) | 269 görsel ve kaynak kaydı; süreklilik kaydındaki `currentSha256` güncellendi |
| İkinci ham parti (PR #379, `varlik/ham2/`) | `varlik/menu`, `sahne`, `son`; `docs/fetret/gorsel/DENETIM.md` | PARTİ 9 tek geçişte denetlendi: 12 geçti ve dönüştürüldü (24 dosya; A033), 4 PARTİ 10'da (metin hazır), `sahne.isa_bursa` Fable'ı bekliyor |

## Harita sürüm 2 (#377)

| İş | Dosya | Durum |
|---|---|---|
| Harita sürüm 2 (`?v2=1`) | `arayuz/harita-v2.*`, `veri/harita-v2.json` | Ayrı PR (PR-2b) |

## Arayüz sürüm 2

| İş | Dosya | Durum |
|---|---|---|
| Arayüz kabuğu (`?v2=1`) | `arayuz/v2/` | Başlamadı |

## Kural

Motor yığını (#357 ve sonrası) birleşene dek `arayuz/` ve `stil.css` altındaki var olan dosyalara dokunulmaz.
