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
- Çark canlı oyuna **mevsim köprüsüyle** bağlandı (`motor/cekirdek/mevsim-koprusu.js`): saat günü gösterir, yeni mevsimin ilk
  gününe varınca mevsimi kapatır. Kurallar hâlâ mevsimliktir (`motor/tur.js` değişmedi); kayıt biçimi ve eski kayıtlar aynen
  çalışır. Saatin ayarı ve mevsim içindeki gün `tariklab.fetret.saat` anahtarında, oyun kaydından ayrı tutulur.
- Saat kuralı: takvim önce bir gün ilerler, sonra varılan gün işlenir; saat bir olayda durduğunda görünen tarih olayın tarihidir.
- PR-1a devamı: veri şemaları, dil altyapısı, kayıt sürüm 3.
- PR-1b: ekonomi, il, ordu ve savaş çekirdeğinin güne taşınması (o zaman köprü kalkar, olaylar kendi gününde yaşanır).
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
