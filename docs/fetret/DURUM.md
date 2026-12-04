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

- PR-1a: zaman çekirdeği (`motor/cekirdek/gun.js`, `saat.js`), Zaman Çarkı arayüzü (`arayuz/zaman-carki.js`, `.css`) ve
  denenebilir önizleme (`/games/fetret/onizleme/zaman-carki.html`) — **PR açık, incelemede**.
- Çark canlı oyuna bağlı. **Gün motoru (PR-1b, 1. parça)** ile oyun durumu günü kendi taşır (`durum.gun`; sürüm 2
  kayıtlarına mevsim başı günü yazılarak açılır, kayıt sürümü değişmedi). `motor/tur.js` üç ritimle işler:
  - **her gün:** kuşatmalar ilerler; kale, dayanma süresinin dolduğu gün düşer (sur 2 bir, sur 3 iki, sur 4 üç mevsim;
    üstün kuşatan 1,25 kat hızlı, kış yarı hız);
  - **her ayın 1'i:** gelir ve giderin üçte biri hazineye işlenir (hazine mevsim içinde eksiye düşebilir);
  - **mevsimin ilk günü:** mevsim kapanışı (rakip hamleleri, ulufe hesabı ve firar, sadakat, iller, olaylar).
- Saatin yalnız tercihleri (hız, biçim, durma ayarları) `tariklab.fetret.saat` anahtarında durur; gün oyun kaydındadır.
- Saat kuralı: takvim önce bir gün ilerler, sonra varılan gün işlenir; saat bir olayda durduğunda görünen tarih olayın tarihidir.
- **Geçici kural:** rakipler hâlâ mevsim kapanışında oynar. Kapanışta başlayan kuşatma peşin pay alır (eski motordaki ilk
  mevsim ilerlemesinin karşılığı, 15 gün eksiğiyle); rakip hamleleri güne taşınınca kalkacak.
- **Denge ölçümü (200 oyun, bot):** zafer oranı mevsim motorunda Süleyman %24,5 · Mehmed %26 · Musa %15 · İsa %4; gün
  motorunda %28 · %24,5 · %11 · %4,5 (örneklem hatası içinde).
- Henüz mevsimlik kalanlar: ordu yürüyüşü ve seferler, rakip hamleleri, sadakat, il gelişimi, olay kartları.
- CI'da çark tarayıcı sınaması (`scripts/fetret-zaman-carki-browser.mjs`) henüz iş akışına eklenmedi (iş akışı dosyası için
  yetki gerekiyor); yerelde çalıştırılıyor.
- PR-1a devamı: veri şemaları, dil altyapısı, kayıt sürüm 3.
- PR-1b devamı: ordu yürüyüşünün ve rakip hamlelerinin güne taşınması, Divan Gücü.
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
