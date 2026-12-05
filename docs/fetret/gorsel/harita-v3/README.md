# FETRET harita sürüm 3: el çizimi atlas (`?harita=v3`)

Oyun `?harita=v3` ile açılınca bu harita yüklenir. Bayrak yoksa eski harita açılır, `?v2=1` ile sürüm 2 açılır.

Görünüm özgün bir parşömen atlası gibidir. Piri Reis ve portolan geleneğinden esinlenir ama hiçbir eseri kopyalamaz.

İl kimlikleri, il çokgenleri, komşuluk ve sınır parçaları sürüm 2 ile birebir aynıdır. Bunu `scripts/fetret-harita-v3.test.mjs` denetler.

## Dosyalar

| Dosya | Ne |
|---|---|
| `scripts/fetret-harita-v3-uret.py` | Üretici: statik vektör katmanları ve zemin raster'ı |
| `public/games/fetret/veri/harita-v3.json` | Sürüm 2'nin oyun alanları ve `sanat` (statik katmanlar) |
| `public/games/fetret/varlik/harita/zemin.webp` | Parşömen, suluboya deniz ve dağ gölgesi (tek parça, döşeme yok) |
| `public/games/fetret/varlik/harita/zemin@sm.webp` | Aynı raster, yarım çözünürlük (küçük ekran) |
| `public/games/fetret/arayuz/harita-v3.js` | Çizim ve etkileşim (sürüm 2 mantığı) |
| `public/games/fetret/arayuz/harita-v3.css` | Biçim |
| `public/games/fetret/arayuz/harita-v3-sus.js` | Kodla çizilen süsler ve şehir vinyetleri |

## Katmanlar (alttan üste)

1. **Sayfa.** Parşömen ve deniz raster'ı.
2. **Deniz çizimi.**
   - Rumbalar.
   - Kıyıdan açılan ve sönen su çizgileri.
   - Döşenmeyen el dalgası kümeleri. Poisson dağılımlıdırlar, tekrar eden desen yoktur.
   - Sığlık noktaları.
3. **Kabartma.**
   - Taramalı dağ kümeleri: Balkanlar, Rodoplar, Pindus, Uludağ, Toroslar, Kuzey Anadolu ve başkaları.
   - Ormanlar.
4. **Su.** Göller ve nehirler.
   - Ana nehirler kaynaktan ağza genişleyen şerittir: Tuna, Meriç, Vardar, Sakarya, Kızılırmak, Yeşilırmak, Gediz, Büyük Menderes.
5. **Kıyı.**
   - Kalınlığı değişen mürekkep kıyı çizgisi. Gölge yanı kalındır.
   - Boğaz suyu.
6. **Siyasi boya.** Parşömenle çarpılır (multiply).
   - İl içi açık bir yıkamadır.
   - Devlet sınırı boyunca iki adımda koyulaşan renk bandı vardır.
   - Sahipsiz il boyanmaz.
   - İsyandaki il kızıl taramalıdır.
7. **Şehzade deseni.** Renk ve desen birlikte kullanılır (renk körlüğü için).
8. **Sınırlar.** Bu katman da çarpılır.
   - Devlet sınırı: çift çizgi, arası boyayı gösterir.
   - İç sınır: noktalı.
   - İddia sınırı: kesikli.
   - Yaklaşık sınır: kesik-noktalı (#377 kuralı).
9. **Yollar ve geçişler.**
10. **Şehirler.**
    - Vinyetler önem sırasıyla çizilir: İstanbul büyük ve surludur, payitaht il merkezinden büyüktür, kasabalar noktadır.
    - Kale kipinde vinyetin yerine sur düzeyi rozeti gelir.
11. **Yazılar.**
    - Bölge adları büyük harfli, aralıklı ve hafif yaylıdır.
    - İl adları orta boydur.
    - Şehir, kasaba ve ada adları küçük italiktir.
    - Deniz adları aralıklı italiktir.
    - Hepsinin parşömen halesi vardır.
    - Çakışma yoktur. Uzağa kayan yer adına kılavuz çizgisi çizilir. Ayrıntı düzeyine göre yazılar gizlenir.
12. **Süsler.**
    - Portolan rüzgâr gülü (16 uç) ve küçük ikinci gül.
    - İki kadırga ve iki Latin yelkenli.
    - Kartuş: başlık, dönem ve ölçek çubuğu. Yakında söner.
    - Çift çerçeve, derece cetveli ve köşe gülleri.
13. **Ordular ve seçim.**

Statik katmanlar önceden üretilir. Titreme ve kalınlık değişimi yol verisine gömülüdür. SVG süzgeci yoktur (mobil).

Oyun yalnız dinamik katmanları değiştirir: boya rengi, bant rengi, sınır türü, işaretler ve yazılar.

## Boğaz ve Marmara okunurluk kuralı (küçük ölçek)

1. Boğaz kanalı haritada en az 4,5 birimdir.
2. Kıyı mürekkebinin üstüne boğazın orta çizgisi boyunca deniz renginde bir şerit çizilir.
   - Şerit ekranda en az 2,2 px'tir.
   - Mürekkep ne kadar kalın olursa olsun boğaz kapanmaz.
3. Dar sularda dalga, sığlık noktası, rumba ve dıştaki su çizgileri çizilmez.
4. Marmara ve boğaz adları uzak ölçekte gizlidir. İşaretler boğazın üstüne yerleşmez.

## Kipler ve lejant

- Isı kiplerinde (sadakat, gelir, kale, arazi) renk rampası parşömenle çarpılır.
  - Komşu ülkelerin boyası soluklaşır.
  - Renk bandı gizlenir.
- "Sınırlar yaklaşıktır" notu açılınca lejant görünür. Lejantta şunlar vardır:
  - devlet, iç, iddia ve yaklaşık sınır;
  - sahipsiz il;
  - belirsiz ad;
  - tarihî geçiş.

## Grok görselleri gelince

- **Parşömen (`harita.zemin.*`).** Üreticiyi şöyle çalıştırın:

  ```
  python3 -I scripts/fetret-harita-v3-uret.py public/games/fetret <ne-klasörü> --kagit <dosya>
  ```

  Deniz yıkaması, dağ gölgesi ve kenar kararması aynı kuralla basılır. Ardından `sanat.zemin.gecici` kaldırılır.
- **Süs çizimleri (PARTİ 12).** `sanat.susResmi = { dosya, x, y, w, h }` verilince resim süs katmanında çarpılarak bindirilir. Kod süsleri altta kalır. Yeni görseller `docs/ip/ASSET_REGISTER.csv`'ye ayrı satırla yazılır.

## Testler

- `node --test scripts/fetret-harita-v3.test.mjs` denetler:
  - oyun alanlarının sürüm 2 ile aynı olduğunu;
  - komşuluğu;
  - sanat katmanının eksiksiz olduğunu;
  - boyut bütçelerini.
- `node scripts/fetret-harita-v3-browser.mjs --serve public [--shots <klasör>] [--olc]` sürüm 2 tarayıcı testinin aynısıdır. Beş ekran boyunda şunları denetler:
  - bayrak ve ön yükleme;
  - üç ayrıntı düzeyinde ve beş kipte sıfır çakışma;
  - etkileşim (fare, dokunma, klavye).

  `--olc` 390x844 ölçümünü ekler.

Ekran görüntüleri bu klasördedir. `M1`–`M4` dosyaları eski haritayı ve sürüm 3'ü 1440x900 ve 390x844'te yan yana gösterir.
