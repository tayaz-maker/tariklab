# FETRET — Durum

Son güncelleme: 3 Aralık 2026 · Aşama: **0 (denetim, araştırma, tasarım) — onay bekliyor**

## Aşama 0'da yapılan

| İş | Dosya | Durum |
|---|---|---|
| Kod denetimi | `00-denetim.md`, `denetim/` | Tamam |
| Kronoloji (76 kayıt) | `01-kronoloji.md`, `data/kronoloji.json` | Tamam; 6 kayıtta TTK kaynağı doğrulanamadı |
| Kişiler ve aile (69 kişi) | `02-karakterler.md`, `data/karakterler.json` | **Kısmen**: 23 kişide TTK kaynağı doğrulanamadı; doğum tarihleri ve annelik bağları eksik |
| Sistem tasarımı | `03-sistem-tasarimi.md` | Tamam; zaman modeli kararı onay bekliyor |
| İçerik planı | `04-icerik-plani.md` | Tamam |
| Arayüz kılavuzu | `05-ui-kilavuzu.md` | Tamam |
| Kaynaklar, lisanslar, sözlük | `KAYNAKLAR.md`, `LICENSES.md`, `SOZLUK.md` | Tamam |
| Şema doğrulayıcı ve testi | `scripts/fetret-sema-dogrula.mjs`, `scripts/fetret-sema.test.mjs` | Tamam; 9 test geçiyor |
| Grok istemleri | `GROK-ISTEMLERI.md` | Tamam |

Oyun koduna (`public/games/fetret/`) dokunulmadı.

## Bilinen eksikler

1. **Uzunçarşılı, *Osmanlı Tarihi* I okunamadı.** Bu eserden gelen sayfa numaraları yalnızca aktarım yoluyladır.
2. **Kişi ve aile araştırması yarım.** Dördüncü araştırma kolu kullanım sınırına takıldı. Eksikler Grok istemine konuldu.
3. **Kurumlar ve anakronizm** bölümü ihtiyatlı varsayılanlarla yazıldı (`02-karakterler.md` §5).
4. Kişi kayıtlarındaki kaynaklar kayıt eşleşmesiyle toplandı; kişi başına sayfa eşlemesi yapılmadı.

## Onay bekleyen karar

**Zaman modeli:** gün esaslı, duraklatılabilir saat; aylık ve mevsimlik kapanışlar
(`03-sistem-tasarimi.md` §2). Bedeli: eski kayıtlar (sürüm 2) yeni oyuna taşınmaz.
Seçenek: bugünkü mevsimlik tur düzenini korumak.

## Sıradaki (onaydan sonra)

- Grok araştırması gelirse `arastirma/R4-kisiler-kurumlar.md` olarak eklenir; veri yeniden derlenir.
- Aşama 1: yeni motor çekirdeği (zaman, kayıt sürüm 3, veri yükleyici) ve testleri.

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
