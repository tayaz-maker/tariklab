# FETRET harita sürüm 3: ortaçağ atlası (`?harita=v3`)

Sürüm 1'den (K-120) beri varsayılan haritadır: yeni arayüz (v2) bayraksız açılınca bu harita yüklenir, `?harita=v2`
sürüm 2'yi açar. Eski arayüzde (`?v2=0`) ilk harita bayraksız, bu harita `?harita=v3`, sürüm 2 `?harita=v2` ile açılır.

Görünüm özgün bir ortaçağ portolan haritasıdır; minyatür geleneğinden de esinlenir. Hiçbir eseri, oyun görselini ya da
yazı tipini kopyalamaz. Çağa uymayan şeyler yoktur: derece cetveli, enlem-boylam ağı, ince modern yazı, kusursuz
geometrik çizgi.

İl kimlikleri, il çokgenleri, komşuluk ve sınır parçaları sürüm 2 ile birebir aynıdır. Bunu
`scripts/fetret-harita-v3.test.mjs` denetler.

## Dosyalar

| Dosya | Ne |
|---|---|
| `scripts/fetret-ham4-donustur.py` | Grok PARTİ 12 çizimlerini (PR #389) süs katmanına çevirir |
| `scripts/fetret-ham5-donustur.py` | Grok PARTİ 13 çizimlerini (PR #392) süs katmanına ve madalyona çevirir |
| `scripts/fetret-harita-v3-uret.py` | Üretici: statik vektör katmanları, zemin raster'ı, güç paleti |
| `scripts/fetret-harita-yazi-uret.py` | Harita yazısını Fondamento'dan WOFF2 olarak, "Fetret Harita" adıyla üretir |
| `public/games/fetret/veri/harita-v3.json` | Sürüm 2'nin oyun alanları ve `sanat` (statik katmanlar) |
| `public/games/fetret/varlik/harita/zemin.webp`, `zemin@sm.webp` | Grok parşömeni, üstünde suluboya deniz ve dağ gölgesi |
| `public/games/fetret/varlik/harita/sus/` | Çevrilmiş Grok süsleri, `DONUSUM.json` (PARTİ 12) ve `DONUSUM-ham5.json` (PARTİ 13) |
| `public/games/fetret/varlik/harita/madalyon/` | Hükümdar madalyonları (PARTİ 13 minyatürleri) ve `DONUSUM.json` |
| `public/games/fetret/varlik/yazi/harita/` | `fetret-harita.woff2` (Fondamento'dan) ve lisansı (OFL) |
| `public/games/fetret/arayuz/harita-v3.js` | Çizim ve etkileşim (sürüm 2 mantığı) |
| `public/games/fetret/arayuz/harita-v3-guc.js` | Güç rengi, desen, sahip ve kontrol bilgisi, güç adı yerleri |
| `public/games/fetret/arayuz/harita-v3-sus.js` | Çerçeve, kartuş, gül, gemiler, mil ölçeği, şehir çizimleri |
| `public/games/fetret/arayuz/harita-v3.css` | Biçim |

Betik sırası: önce `fetret-ham4-donustur.py`, sonra `fetret-ham5-donustur.py`, en son `fetret-harita-v3-uret.py`. Yazı
betiği bağımsızdır (fontTools ve brotli ister).

```
python3 -I scripts/fetret-ham4-donustur.py <ham4-klasörü> public/games/fetret <kagit.png>
python3 -I scripts/fetret-ham5-donustur.py <ham5-klasörü> public/games/fetret
python3 -I scripts/fetret-harita-v3-uret.py public/games/fetret <ne-klasörü> --kagit <kagit.png>
<venv>/bin/python -I scripts/fetret-harita-yazi-uret.py
```

## Ortaçağ biçimi (M5)

- **Renkler.** Pigment paleti: sepya mürekkep (`#2a1b10`, `#5a4129`), zinober, azurit, malakit, yaldız. Neon ya da düz
  dijital renk yoktur.
- **Rumbalar.** İnce ve seyrek. 8 ana rüzgâr siyah mürekkep, 8 yarım rüzgâr yeşil, 16 çeyrek rüzgâr kızıl.
- **Çerçeve.** Çift çizgi arasında Grok tezhip şeridi (PARTİ 13; dikey kenarda aynı resim döner, desen haritanın
  ortasından başlar), köşelerde Grok köşe süsü. Şerit resmi yoksa kod yaldız çizgi ve mavi-kızıl nakış çizer.
- **Ölçek.** Kartuşun içinde noktalı mil ölçeği: 150 mil, her 50 milde küçük daire. Portolan mili yaklaşık 1,25 km
  (tahminen); km değeri yalnız ipucunda yazar.
- **Yazı.** "Fetret Harita": Fondamento'nun (OFL) WOFF2'ye çevrilmiş hali. Lisans "Fondamento" adını ayırdığı için
  çevrilen dosya yeni adla taşınır; glifler değişmedi. Bölge ve güç adları aralıklı büyük harfle, şehir adları küçük.
- **Limanlar.** Kıyıya dik yazılır, en fazla ±50° eğilir. Önemli limanlar kızıl, ötekiler siyahtır. Kuzey hep yukarıdır.
- **Süsler.** Kartuş, rüzgâr gülü, koka ve köşe süsü Grok çizimidir. Kadırgalar ve dalgalar Grok yeniden çizene kadar
  kodla çizilir. Açık denizde iki deniz yılanı (PARTİ 13): Karadeniz'in doğusu ve Kıbrıs'ın kuzeyi. Gemi, pusula,
  kartuş, deniz adı ve tarihî deniz yolundan uzaktır; dalga ve sığlık noktaları altına girmez.
- **Kabartma.** Dağ ve orman Grok damgalarıdır. Damga dik durur, şehir ve yer adının üstüne konmaz.
- **Kara süsleri (PARTİ 13).** Az ve dağınık: Konya-Aksaray kervan yolunda kervan, Bozok yaylasında Türkmen obası,
  Meriç ovasında otağ. Yerler yaklaşıktır; şehir, il adı, göl, dağ ve ağaçla çakışmaz.
- **Şehirler.** Küçük şehirler sur ve kuleli küçük çizim, bayraklıdır. Büyük çizimler: Edirne (nehir kıyısı şehri),
  Bursa ve Konya (surlu şehir), Amasya (tepe kalesi). İstanbul kodla çizilen büyük vinyettir; Grok'un iki çizimi de
  minareli olduğu için 1402 Konstantinopolis'ine uymaz ve yeniden çizime gitti.
- **Hükümdar.** Başkentte sancak ve yuvarlak madalyon durur. Madalyon PARTİ 13'ün tahttaki hükümdar minyatürüdür:
  şehzadeler ve Müslüman beylikler için sarıklı hükümdar minderde, Bizans, Sırbistan ve Eflak için taçlı hükümdar
  tahtta. Uzakta gizlidir, orta ve yakın ölçekte görünür.

Grok dosyalarının tek tek kararı ve yeniden çizim istemleri: `HAM4-DENETIM.md` (PARTİ 12), `HAM5-DENETIM.md` (PARTİ 13).

## Sahiplik netliği (M6)

- **Renk ve desen.** Her gücün kendi pigment rengi ve deseni vardır. Komşu iki güç renkte ayrılır (CIEDE2000, parşömenle
  çarpılmış haliyle en az 8). Renk körlüğünde ikinci kanal desendir: komşuların deseni hep farklıdır. Şehzade desenleri
  yabancı güçlerin desenleriyle karışmaz. Test bunları ölçer.
- **Yıkama.** İl yıkaması koyulaştı (il %52, saray %50, çevre %40, ada %46).
- **Sınırlar.** Devlet sınırı kalın ve koyu, iç sınır ince. Osmanlı hanedanının toprakları (dört şehzade) ince altın
  çizgiyle çevrilir.
- **Sahibi başka, eli başka.** Bir ilin sahibi ile fiilen elinde tutanı farklıysa il iki renkli şeritle boyanır.
- **Hak iddiası.** İddia edilen, isyandaki ya da sahipsiz il kesikli sınırla çizilir.
- **Güç adları.** En az üç ilden oluşan toprak parçasının üstüne gücün adı aralıklı büyük harfle yazılır; renk, gücün
  renginin koyu tonudur (kontrast en az 4,5). Ad sığmazsa il adının altına sahibin kısa adı yazılır ("Bursa / İsa").
- **Sancak.** Her gücün başkentinde sancak durur. Sancak çizimi olmayan güçlerde düz renkli bayrak durur (#367'ye kadar).
- **Güçler listesi.** Siyasi kipte sol altta her zaman görünür; mobilde katlanır. Şehzadeler il sayısıyla en üsttedir. 700 pikselden dar ekranda liste açıkken il kartı çekilir (360x640'ta ikisi aynı sütuna sığmaz), liste kapanınca geri gelir.
  Bir güce dokununca o güç vurgulanır, ötekiler solar; yeniden dokununca vurgu kalkar.
- **İl kartı.** Bir ile dokununca kartta "İl adı, Sahip, Kontrol eden, Hak iddia eden" yazar. Kuşatma varsa "Kuşatan",
  şehzadenin sarayı oradaysa "Sarayı burada" satırı eklenir; payitahtın adının yanında "payitaht" yazar.
- **Motorun il durumu.** Motor `ilDurumu(durum, veri)` veriyorsa (motor/il.js, PR #393) harita onu okur: sahip,
  kontrol `{tur, kim}`, kuşatan, hak iddia edenler, hükümdar, payitaht, saray. Kuşatma kontrolü değiştirmez (kuşatan ayrı
  yazılır). Şehzadenin sancağı ve madalyonu sarayının olduğu ilde durur (kendi iliyse; değilse elindeki payitaht, sonra
  Amasya, sonra en zengin ili: oyun kuralı). Motorda bu işlev yoksa eski kurallar geçerlidir.
- **Dar ekranda açılış.** Telefonda harita 1,5 kat yakın, iki payitahtın (Edirne, Bursa) ve oyuncunun ilinin ortasına
  açılır: üçünün sancağı, madalyonu ve ordusu ilk ekranda birlikte görünür. Eski haritalar oyuncunun yöresine 2 kat yakın
  açılır (uygulama.js).
- **Payitaht şeridi (dar ekran).** Telefonun uzak görünümünde (LOD 0) Trakya kalabalıktır, "Edirne" ve "Bursa" adları
  sığmaz. Bu yüzden payitaht il adının yerine şehir işaretinin altında payitahtın sahibinin kısa adı küçük bir şerit
  olarak yazılır (SÜLEYMAN, İSA). Şerit kâğıt zeminli, mürekkep yazılı, kenarı gücün renginde; sahip değişince yazısı da
  değişir. Sahipsiz ya da isyandaki payitahtta şerit çıkmaz, il adı kalır. Yakınlaşınca (LOD ≥ 1) şerit söner, il adı
  döner. Geniş ekranda şerit yoktur.
- **Durum görüntüleri.** `DURUM-1440x900.jpg` (Edirne'nin il kartı açık), `DURUM-390x844.jpg` (telefonda açılış, payitaht şeritleriyle).

### Oyun kuralı yedekleri

Motor şu üç alanı henüz vermiyor. Gelene kadar harita bunları kendisi çıkarır (oyun kuralı, tarih iddiası değil):

| Eksik alan | Yedek kural |
|---|---|
| `bolgeler[id].kontrol` | İsyandaki ilin kontrolü asidedir; kuşatma sürerken kuşatan güçtür; yoksa sahiptir |
| `bolgeler[id].iddia` | İsyandaki ilde asilerin başı hak iddia eder |
| `sehzadeler[p].baskent` | Edirne, Bursa, Amasya sırasıyla elindeki ilk il; hiçbiri yoksa en zengin ili |

## Katmanlar (alttan üste)

1. **Sayfa.** Grok parşömeni; deniz yıkaması, dağ gölgesi ve kenar kararması onun üstüne basılır.
2. **Deniz çizimi.** Rumbalar, kıyıdan açılan su çizgileri, el dalgaları, sığlık noktaları.
3. **Kabartma.** Grok dağ ve orman damgaları.
4. **Su.** Göller ve nehirler. Ana nehirler kaynaktan ağza genişler.
5. **Kıyı.** Kalınlığı değişen mürekkep kıyı çizgisi, boğaz suyu.
6. **Siyasi boya, desen ve sınırlar.** Tek bir çarpma (multiply) grubudur.
7. **Yollar ve geçişler.**
8. **Şehirler, sancaklar ve madalyonlar.** Kale kipinde çizimin yerine sur düzeyi rozeti gelir.
9. **Yazılar.** Bölge, güç, il, şehir, liman, ada ve deniz adları; hepsinin parşömen halesi vardır. Çakışma yoktur:
   yazılar öncelik sırasıyla yerleşir, eğik yazılar döndürülmüş kutuyla denetlenir. Ayrıntı düzeyine göre gizlenir.
10. **Süsler.** Rüzgâr gülü, gemiler, kartuş ve mil ölçeği, çerçeve.
11. **Ordular ve seçim.**

Statik katmanlar önceden üretilir. SVG süzgeci yoktur (mobil). Oyun yalnız dinamik katmanları değiştirir: boya, desen,
sınır türü, güç adları, işaretler ve yazılar.

## Boğaz ve Marmara okunurluk kuralı (küçük ölçek)

1. Boğaz kanalı haritada en az 4,5 birimdir.
2. Kıyı mürekkebinin üstüne boğazın orta çizgisi boyunca deniz renginde bir şerit çizilir; şerit ekranda en az 2,2
   px'tir. Mürekkep ne kadar kalın olursa olsun boğaz kapanmaz.
3. Dar sularda dalga, sığlık noktası, rumba ve dıştaki su çizgileri çizilmez.
4. Marmara ve boğaz adları uzak ölçekte gizlidir. İşaretler boğazın üstüne yerleşmez.

## Kipler ve lejant

- Isı kiplerinde (sadakat, gelir, kale, arazi) renk rampası parşömenle çarpılır, komşu ülkeler solar, güç listesi
  gizlenir ve kısa bir kip notu görünür.
- "Sınırlar yaklaşıktır" notu açılınca lejant görünür: devlet ve iç sınır, altın hanedan çizgisi, şeritli il, kesikli
  sınır, sahipsiz il, belirsiz ad, tarihî geçiş.

## Testler

- `node --test scripts/fetret-harita-v3.test.mjs` denetler:
  - oyun alanlarının ve komşuluğun sürüm 2 ile aynı olduğunu;
  - sanat katmanının eksiksiz olduğunu ve boyut bütçelerini;
  - Grok süslerinin kaydını (kaynak PR, bayt), limanları ve rumbaları;
  - güç paletini (renk farkı, renk körlüğü, komşu desenleri), sancak, madalyon ve başkent kayıtlarını;
  - yazı tipini (SHA-256, lisans, ad kayıtlarında ayrılmış ad yok, Türkçe ve Lehçe harfler, tek `@font-face`, dış adres
    yok).
- `node scripts/fetret-harita-v3-browser.mjs --serve public [--shots <klasör>] [--olc]` beş ekran boyunda denetler:
  - bayrak ve ön yükleme;
  - üç ayrıntı düzeyinde ve beş kipte sıfır çakışma;
  - etkileşim (fare, dokunma, klavye);
  - il kartı ve güç listesi (Bursa seçilince kartta sahip yazar; İsa vurgulanınca Edirne solar).

  `--olc` 390x844 ölçümünü ekler.

## Ekran görüntüleri

Her dosya eski ile yeniyi yan yana gösterir; 1440x900 ve 390x844.

| Dosya | Ne |
|---|---|
| `M1`–`M4` | Eski harita ile sürüm 3'ün ilk dört adımı |
| `M5-*` | Ortaçağ biçimi: #391 başı ile şimdiki hali, uzak görünüm |
| `M5-yakin-*` | Ortaçağ biçimi, yakın görünüm (Rumeli ve Marmara) |
| `M6-*` | Sahiplik: #391 başı ile şimdiki hali, Edirne seçili |
| `M6-vurgu-*` | Sol: Edirne il kartı; sağ: Güçler listesinde Süleyman vurgulu |
