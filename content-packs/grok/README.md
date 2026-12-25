# Grok içerik paketleri

Dal: `grok/icerik-paketleri`. Yalnız bu klasör. `main`'e yazılmaz, merge edilmez.

Claude sırası: dosyayı oyunun kendi metninin yanına, aşağıdaki nottaki çakışmaya bakarak eklesin. Rakamı kaynakta görmüyorsa kilitlemesin. Ortak havuzda kişi adı, o kişi kendi ağzından da söyleyebilir; notu oku.

## Durum

| Oyun | Durum | Dil | İçerik | Dosyalar |
|---|---|---|---|---|
| social-engine | bitti | 111 | 30 | `social-engine/analiz.md`, `dil.json`, `icerik.json`, `fikirler.md`, `telif.md` |
| addicted | başlanmadı | | | |
| cete-savaslari | başlanmadı | | | |
| racon | başlanmadı | | | |
| apartman | başlanmadı | | | |
| son-kasaba | başlanmadı | | | |
| tc-sim | başlanmadı | | | |
| tc-sim-boardworld | başlanmadı | | | |
| hanedanian | başlanmadı | | | |
| fetret | başlanmadı | | | |

Kaldığı yer: social-engine bitti. Sıradaki **addicted** (`src/games/addicted`, `docs/addicted/README.md`). "devam" denince oradan.

## social-engine — Claude nereye koysun

1. `dil.json` satırları `src/games/social-engine/world/lines.ts` içindeki **birebir** `eski_metin`. Önce dizinin elemanını bul. Alt dizge değiştirme.
2. `se-dil-035` yalnız `BUY_OK` içindeki müstakil "Hayırlı olsun." `sedatHeir` cümlesine dokunma.
3. `se-dil-047`–`050` sondaki boşluk duruyor; `NEWS_LEAD` birleştirmede kullanılıyor.
4. `se-dil-111` LORE satırı. `se-dil-083` başka cümle (`SMALL.sit`).
5. `icerik.json` yeni sahne. Kod bu dalda yok. Sıradaki paket D9. Açık PR **#550** (D8c: kedi, köpek, kulüp, seçim, meclis, ihale, aidat, ev partisi, Q, kurye hediye, taş-kâğıt-makas, rozet) ile çakışmasın; o sistemlerin kopyası yok.
6. Fiyat: çay ₺1,50, Martı giriş kirası ₺1.100, günün yemeği ₺14, poğaça ₺1,50 kodda var. Balık birimi kodda `FISH_PRICE = 1` (tasarım belgesi ₺2,50 diyor; kod esas). Geri kalan rakamlar "kilitleme" notlu; kaynak göstermeden sayı koyma.
7. Küfür bir satırda: `se-ic-23`. `kufur: true`, `temiz_metin` var. Varsayılan kapalı.
8. Telif: `telif.md`. Dört kamuya mal metin, İngilizce olanların yayınevi Türkçesi yok. Lolita ve listede "girmeyen" diye duranlar eklenmez. Cahit Sıtkı 1 Ocak 2027'den önce eklenmez.

## Emin olunmayanlar

- Pasaport harcı, salon aidatı, gazete turu ücreti, fişek, berber, vize dosyası: 2017 kaynağı bu turda açılmadı.
- "Ölüm, didinmelerin sükûna…" cümlesinin sahibi (Kemal Tahir mi, Samih Rıfat mı) emin değil; konmadı.
- "Geçme Namık Kemal köprüsünden" tekerlemesinin derleme künyesi yok; konmadı.
- "İflas eden kasap…" atasözü diye geçiyor, baktığım listelerde yok; konmadı.
- D8c kaynak kodu okunmadı; #550 yama özetinden gidildi.
