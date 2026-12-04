# FETRET — Durum

Son güncelleme: 3 Aralık 2026 · Aşama: **0 tamam (PR-0 incelemede) · Aşama 1 başladı (zaman çekirdeği)**

## Aşama 0'da yapılan

| İş | Dosya | Durum |
|---|---|---|
| Kod denetimi | `00-denetim.md`, `denetim/` | Tamam |
| Kronoloji (78 kayıt) | `01-kronoloji.md`, `data/kronoloji.json` | Tamam; 3 kayıtta TTK kaynağı doğrulanamadı |
| Kişiler ve aile (74 kişi) | `02-karakterler.md`, `data/karakterler.json` | Tamam; 9 kişide TTK kaynağı doğrulanamadı (C güvenle devralındı); şehzadelerin doğum yılı kaynakta yok, yalnız yaş sırası var |
| Sistem tasarımı | `03-sistem-tasarimi.md` | Tamam; zaman modeli onaylandı (Zaman Çarkı, §2.5) |
| İçerik planı | `04-icerik-plani.md` | Tamam |
| Arayüz kılavuzu | `05-ui-kilavuzu.md` | Tamam |
| Kaynaklar, lisanslar, sözlük | `KAYNAKLAR.md`, `LICENSES.md`, `SOZLUK.md` | Tamam |
| Şema doğrulayıcı ve testi | `scripts/fetret-sema-dogrula.mjs`, `scripts/fetret-sema.test.mjs` | Tamam; 9 test geçiyor |
| Grok istemleri | `GROK-ISTEMLERI.md` | Tamam |

Oyun koduna (`public/games/fetret/`) dokunulmadı.

## Bilinen eksikler

1. Uzunçarşılı, *Osmanlı Tarihi* I'in ilgili bölümleri (I 309-375) dijital nüshadan okundu; sayfa numaraları **bölüm aralığıdır**, basılı nüsha görülmedi.
2. TTK yayınları üç tarihte kendi içinde ayrışıyor (Süleyman'ın ölümü, İnceğiz, Çamurlu); seçim ve gerekçe ilgili kayıtlarda yazılı.
3. Kişi kayıtlarındaki kaynaklar kayıt eşleşmesiyle toplandı; kişi başına sayfa eşlemesi yapılmadı.
4. Şehzadelerin doğum yılı, annelerin adları ve devşirme için kaynak bulunamadı; uydurulmadı.

## Kararlar

- **Kaynak araması kapandı (3 Aralık 2026):** proje sahibi Uzunçarşılı ve İnalcık nüshalarını verdi; başka kaynak aranmayacak.
- **Zaman modeli (3 Aralık 2026):** gün tabanlı motor + Zaman Çarkı; oyuncu "Akan zaman" ile "Tur tur" arasında seçer (`03-sistem-tasarimi.md` §2.5). Bedeli: sürüm 2 kayıtları yeni oyuna taşınmaz.

## Sıradaki (onaydan sonra)

- PR-1a: zaman çekirdeği (`motor/cekirdek/gun.js`, `saat.js`) ve testleri — **bu adım**.
- PR-1a devamı: veri şemaları, dil altyapısı, kayıt sürüm 3.
- PR-1b: ekonomi, il, ordu ve savaş çekirdeğinin güne taşınması; Zaman Çarkı'nın oyuna bağlanması.
- Görseller: `GROK-ISTEMLERI.md` İstem 2.

## Veriyi yeniden üretmek

```bash
python3 docs/fetret/arastirma/derle.py "$PWD"
```

```bash
python3 docs/fetret/arastirma/belge.py "$PWD"
```

```bash
node scripts/fetret-sema-dogrula.mjs
```

`derle.py` araştırma kayıtlarını (`arastirma/R*.md`) ve `spec.py` içindeki eşlemeyi okuyup üç JSON
dosyasını yazar; `belge.py` bunlardan `01-kronoloji.md`, `02-karakterler.md` ve `KAYNAKLAR.md` dosyalarını üretir.

## Kol B: görsel tasarım, harita, arayüz (4 Aralık 2026)

| İş | Dosya | Durum |
|---|---|---|
| Tasarım jetonları, temel sınıflar, şehzade desenleri | `public/games/fetret/tasarim/` | PR-2a; oyuna henüz bağlı değil |
| Yazı tipleri (Spectral, Cormorant Garamond; OFL, kendi sunucumuzda) | `varlik/yazi/` | PR-2a; TR ve PL harf testi geçiyor |
| Arayüz simgeleri (89), sancaklar (21), süsler (4), dokular (4) | `varlik/ikon/`, `simge/`, `sus/`, `doku/` | PR-2a; Grok sürümleriyle karşılaştırıldı (K-105) |
| Önizleme sayfası ve testler | `onizleme/tasarim.html`, `scripts/fetret-tasarim*.mjs` | PR-2a; tarayıcı testi CI'a eklenmedi (iş akışı değişikliği proje sahibinde) |
| Grok görsellerinin denetimi ve WebP dönüşümü | `docs/fetret/gorsel/`, `varlik/portre`, `olay` | Ayrı PR; sorunlu dosyalar Grok'a geri |
| Harita sürüm 2 (`?v2=1`) | `arayuz/harita-v2.*`, `veri/harita-v2.json` | PR-2b (K-106); komşuluk ve alan testi, tarayıcı testi (etiket çakışması 0), ölçüm `docs/fetret/gorsel/harita/`; tarih denetimi Fable'da |

Motor yığını (#357 ve sonrası) birleşene dek `arayuz/` ve `stil.css` altındaki var olan dosyalara dokunulmaz.
