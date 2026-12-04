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
| Grok görsellerinin denetimi ve WebP dönüşümü | `docs/fetret/gorsel/`, `varlik/portre`, `olay` | Ayrı PR; sorunlu dosyalar Grok'a geri |

## Harita sürüm 2 (#377)

| İş | Dosya | Durum |
|---|---|---|
| Harita sürüm 2 (`?v2=1`) | `arayuz/harita-v2.*`, `veri/harita-v2.json` | PR-2b (K-106); komşuluk ve alan testi, tarayıcı testi (etiket çakışması 0), ölçüm `docs/fetret/gorsel/harita/` (kaydırma, çimdik, teker 60 fps; 4 kat yavaş işlemci); Fable'ın tarih denetimi (14 madde) uygulandı (K-107): yaklaşık sınırlar kesik-noktalı, kaydı olmayan yerler "?", notlar ve kaynaklar `veri/harita-v2-tarih.json` ve açılır lejantta; ekran görüntüleri `docs/fetret/gorsel/harita/tarih-*.jpg`. Varlık kaydı A006 notu ve A032 |

## Arayüz sürüm 2

| İş | Dosya | Durum |
|---|---|---|
| Arayüz kabuğu (`?v2=1`) | `arayuz/v2/` | Başlamadı |

## Kural

Motor yığını (#357 ve sonrası) birleşene dek `arayuz/` ve `stil.css` altındaki var olan dosyalara dokunulmaz.
