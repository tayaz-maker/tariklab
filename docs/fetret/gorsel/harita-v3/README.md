# FETRET harita sürüm 3: ortaçağ atlası (`?harita=v3`)

Sürüm 1'de (K-120) varsayılan haritaydı. Oyunun 2. sürümünden (Faz 1) beri yeni arayüz (v2) bayraksız açılınca aynı
atlasın **tuval çizicisi** yüklenir (`arayuz/harita-tuval.js`; aşağıda "Tuval haritası"); bu SVG harita `?harita=v3`
ile dönüş yolu olarak kalır, `?harita=v2` harita sürüm 2'yi açar. Eski arayüzde (`?v2=0`) ilk harita bayraksız, bu
harita `?harita=v3`, sürüm 2 `?harita=v2` ile açılır. İki çizici aynı veriden (`veri/harita-v3.json`) beslenir: çizim,
renk, desen, sınır, yazı ve işaret kuralları bu belgede anlatıldığı gibidir.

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
| `scripts/fetret-ham8-donustur.py` | Grok PARTİ 16 çizimlerini (PR #403) süs katmanına çevirir |
| `scripts/fetret-harita-v3-uret.py` | Üretici: statik vektör katmanları, zemin raster'ı, güç paleti |
| `scripts/fetret-harita-pisir.mjs` | Tuval haritası için pişirme: statik katmanları üç düzeyde 512 px döşemeye keser, önizlemeyi, işaret atlasını ve `veri/harita-tuval.json` dosyasını yazar |
| `scripts/fetret-harita-yazi-uret.py` | Harita yazısını Fondamento'dan WOFF2 olarak, "Fetret Harita" adıyla üretir |
| `public/games/fetret/veri/harita-v3.json` | Sürüm 2'nin oyun alanları ve `sanat` (statik katmanlar) |
| `public/games/fetret/varlik/harita/zemin.webp`, `zemin~sm.webp` | Grok parşömeni, üstünde suluboya deniz ve dağ gölgesi |
| `public/games/fetret/varlik/harita/sus/` | Çevrilmiş Grok süsleri, `DONUSUM.json` (PARTİ 12), `DONUSUM-ham5.json` (PARTİ 13) ve `DONUSUM-ham8.json` (PARTİ 16) |
| `public/games/fetret/veri/harita-tuval.json` | Tuval haritasının verisi: oyun alanları, dinamik katmanların sanatı, döşeme dizini, yazı ölçüleri, sancak yolları, süs engelleri |
| `public/games/fetret/varlik/harita/doseme/`, `onizleme.webp`, `isaret.webp` | Pişirilmiş döşemeler (164 dosya, üç düzey), bütün sayfanın yarı ölçekli önizlemesi, şehir ve kale işareti atlası |
| `public/games/fetret/arayuz/harita-tuval.js`, `harita-tuval.css` | Tuval çizicisi (varsayılan harita) |
| `public/games/fetret/varlik/harita/madalyon/` | Hükümdar madalyonları (PARTİ 13 minyatürleri) ve `DONUSUM.json` |
| `public/games/fetret/varlik/yazi/harita/` | `fetret-harita.woff2` (Fondamento'dan) ve lisansı (OFL) |
| `public/games/fetret/arayuz/harita-v3.js` | Çizim ve etkileşim (sürüm 2 mantığı) |
| `public/games/fetret/arayuz/harita-v3-guc.js` | Güç rengi, desen, sahip ve kontrol bilgisi, güç adı yerleri |
| `public/games/fetret/arayuz/harita-v3-sus.js` | Çerçeve, kartuş, gül, gemiler, mil ölçeği, şehir çizimleri |
| `public/games/fetret/arayuz/harita-v3.css` | Biçim |

Betik sırası: `fetret-ham4-donustur.py`, `fetret-ham5-donustur.py`, `fetret-ham8-donustur.py`, sonra
`fetret-harita-v3-uret.py`, en son `fetret-harita-pisir.mjs`. Yazı betiği bağımsızdır (fontTools ve brotli ister).

```
python3 -I scripts/fetret-ham4-donustur.py <ham4-klasörü> public/games/fetret <kagit.png>
python3 -I scripts/fetret-ham5-donustur.py <ham5-klasörü> public/games/fetret
python3 -I scripts/fetret-ham8-donustur.py <ham8-klasörü> public/games/fetret
python3 -I scripts/fetret-yeniden-donustur.py <ham6/yeniden> <ham9/yeniden> public/games/fetret
python3 -I scripts/fetret-harita-v3-uret.py public/games/fetret <ne-klasörü> --kagit <kagit.png>
node scripts/fetret-harita-pisir.mjs
<venv>/bin/python -I scripts/fetret-harita-yazi-uret.py
```

Üretici `--kagit` ile çalıştırılınca `harita-v3.json` ve `zemin*.webp` bayt bayt aynı çıkar (belirlenimci). `--kagit`
verilmezse geçici bir kâğıt üretir ve zemin değişir: öyle çalıştırılmaz. Kâğıt görseli elde yokken yalnız il bölüşümü
değiştiyse (kıyı aynı) `--zemin-koru` kullanılır: zemin dosyalarına dokunmaz, boğaz şeridinin rengini eski
`harita-v3.json`'dan alır.

**İl bölme (harita genişletmesi, Aralık 2026).** Yeni il eklemek için `scripts/fetret-harita-uret.mjs` içindeki
`BOLMELER` tablosuna bir satır yazılır (ana il, yeni ilin kimliği, kesim hattı, şehir). Sıra: `oyun_verisi.json`'a ili
ekle (`ana` alanıyla), `node scripts/fetret-harita-uret.mjs`, `fetret-harita-v2-uret.py`, `fetret-harita-v3-uret.py
--zemin-koru`, `fetret-harita-pisir.mjs`; sonra komşulukları ve saray sınırlarını haritadan oyun verisine yaz
(`harita-v2.json > sinirlar`; `scripts/fetret-harita-v2.test.mjs` ikisinin birebir olduğunu sınar). Aynı eski ilden
kesilen illerin ortak sınırları haritada "yaklaşık" (kesik-noktalı) çizilir. `harita-v3.json` her değiştiğinde pişirme
yeniden çalıştırılır; `harita-tuval.json` içindeki `tuval.pisirme.harita` (kaynağın SHA-256'sı) bunu sınar.
Pişirme de pratikte belirlenimcidir: değişmeyen yerin döşemeleri bayt bayt aynı çıkar (8 Aralık'ta değişikliksiz
kaynakla denendi: 164 döşemenin 160'ı aynı, dördü ve önizleme birkaç bayt oynadı). Küçük bir değişiklikten sonra yalnız
gerçekten değişen döşemeler işlenir; yalnız gürültüden oynayanlar `git checkout` ile geri alınır.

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
- **Süsler.** Kartuş, rüzgâr gülü, kokalar, kadırgalar (PARTİ 16) ve köşe süsü Grok çizimidir. Dalgalar kodla
  çizilir. Açık denizde iki deniz süsü: Karadeniz'in doğusunda deniz yılanı (PARTİ 13), Kıbrıs'ın kuzeyinde deniz canavarı (PARTİ 14 yeniden çizimi; sürüm 2'de ikinci deniz yılanının yerine geçti, ayrılmış alanı aynı kaldı). Gemi, pusula,
  kartuş, deniz adı ve tarihî deniz yolundan uzaktır; dalga ve sığlık noktaları altına girmez. Kartuşun alt kenarı
  Kastamonu'nun 78 birim kuzeyindedir: Candar sancağı en uzak görünümde de kartuşa değmez.
- **Kabartma.** Dağ ve orman Grok damgalarıdır (PARTİ 12 ve 16: uzun sırtlarda iki sıradağ damgası dönüşümlü; kuzey
  ormanlarında köknar, ova ve yaylada yapraklı ağaç). Damga dik durur, şehir ve yer adının üstüne konmaz.
- **Kara süsleri (PARTİ 13 ve 16).** Dokuz tane, dağınık: Konya-Aksaray yolunda Sultan Hanı ve kervan, Bozok
  yaylasında Türkmen obası, Aşağı Meriç ovasında otağ, Sivas-Erzincan yolunda kervan, Bucak bozkırında Tatar obası,
  Çubuk ovasında boşalmış ordugâh (1402), Menteşe ve Germiyan'da köy. Yerler yaklaşıktır. Sınır çizgisinden en az 2,5
  birim, nehirden 1,5 birim uzakta durur; şehir, il adının yeri, göl, dağ, ağaç ve öteki süslerle çakışmaz. Tuval
  haritasında yazıya, sancağa ve işarete değen süs o görünümde çizilmez (aşağıda "Tuval haritası"); bu SVG haritada
  süsler statiktir.
- **Şehirler.** Küçük şehirler sur ve kuleli küçük çizim, bayraklıdır. Büyük çizimler: Edirne (nehir kıyısı şehri),
  Bursa ve Konya (surlu şehir), Amasya ve Ankara (tepe kalesi), Gelibolu (surlu liman), Selanik (yamaçta surlu şehir).
  İstanbul kodla çizilen büyük vinyettir; Grok'un büyük şehir çizimleri minareli olduğu için 1402 Konstantinopolis'ine
  uymaz.
- **Hükümdar.** Başkentte sancak ve yuvarlak madalyon durur. Madalyon PARTİ 13'ün tahttaki hükümdar minyatürüdür:
  şehzadeler ve Müslüman beylikler için sarıklı hükümdar minderde, Bizans, Sırbistan ve Eflak için taçlı hükümdar
  tahtta. Uzakta gizlidir, orta ve yakın ölçekte görünür.

Grok dosyalarının tek tek kararı ve yeniden çizim istemleri: `HAM4-DENETIM.md` (PARTİ 12), `HAM5-DENETIM.md` (PARTİ 13),
`HAM8-DENETIM.md` (PARTİ 16).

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

## Tuval haritası (sürüm 2, Faz 1)

Yeni arayüzün varsayılan haritası `arayuz/harita-tuval.js` (stil: `arayuz/harita-tuval.css`). Aynı atlası çizer, aynı
arayüzü sunar (`HARITA_MODLARI`, `karistir`, `haritaKur(kap, { harita, veri, olaylar })`); bu belgedeki SVG harita
`?harita=v3` ile açılır ve dönüş yolu olarak kalır. Bağdaştırıcı (`arayuz/v2/durum-adaptoru.js`) hangisini
yükleyeceğini sorgudan seçer.

**Neden.** SVG haritada yakınlaştırma ya da çimdik bitince yazılar yeniden ölçülüyor ve bütün SVG yeni ölçekte baştan
boyanıyordu: 4 kat yavaşlatılmış telefonda 112-124 ms donma, 2329 DOM öğesi, ilk boyama 2,4 sn
(`docs/fetret/gorsel/surum-2/faz0-olcum-svg.json`).

**Nasıl çizer.**

- **Statik sanat pişmiştir.** Parşömen, deniz, kıyı, kabartma, dağ ve orman damgaları, gemiler, deniz yaratıkları,
  pusula, kartuş ve çerçeve `scripts/fetret-harita-pisir.mjs` ile üç yakınlık düzeyinde (1, 2 ve 4 piksel / harita
  birimi) 512 px WebP döşemelere kesilir. Döşemeler `<img>` öğeleridir: çözme ve boyama tarayıcının arka iş
  parçacıklarında yapılır. Yalnız görünümün çevresindeki döşemeler yüklenir, uzaklaşanlar ve öteki düzeyinkiler
  kaldırılır (tarayıcı testi sayfada en çok 48 döşeme olduğunu denetler); açılışta 37 KB'lık önizleme
  (`varlik/harita/onizleme.webp`) görünür, döşemeler üstüne gelir.
- **Siyasi katman ayrı bir tuvaldir** ve döşemelerle çarpılır (`mix-blend-mode: multiply`): yıkama, güç deseni, sınır
  bandı, il ve devlet sınırı. Altında bütün haritayı kaplayan kaba bir kopya durur (0,5 piksel / birim): kaydırırken
  keskin tuvalin kenarından boş kâğıt görünmez. Keskin tuval en çok 0,9 Mpx'lik yatay parçalara bölünür; tuval belleği
  ayırmak ve aktarmak piksel sayısıyla orantılıdır, parça parça yapılınca hiçbiri bir kareyi aşmaz.
- **Üst tuval:** yazılar, şehir ve liman işaretleri, sancaklar, madalyonlar, ordular, kuşatma ve hak iddiası
  işaretleri, kara süsleri, seçim ve vurgu.
- **Hareket yalnız CSS dönüşümüdür.** Kaydırma ve yakınlaştırma boyunca hiçbir şey boyanmaz. Görünüm durulunca
  (130 ms) tuvaller ekran dışındaki çalışma tuvalinde kare başına birkaç milisaniyelik dilimlerle yeniden çizilir ve
  bitince tek adımda öne alınır: uzun görev oluşmaz, yarım çizim görünmez.
- **Sunum `bitmaprenderer` ile yapılır** (`OffscreenCanvas` + `transferToImageBitmap`). Görünen bir 2D tuval,
  yazılımla derleyen tarayıcıda her karede baştan kopyalanıyordu (ölçümde kare başına ~10 ms); `bitmaprenderer`
  içeriği değişmedikçe yük bindirmez. `OffscreenCanvas` yoksa (eski Safari) görünen tuval 2D'dir; `?tuval=2d` bu yolu
  zorlar ve test bu yolda pikselleri de okur.
- **Hiçbir şey ölçülmez.** Yazı kutuları pişirilmiş harf genişliklerinden hesaplanır (`tuval.yazi`; `getBBox` ve
  `measureText` yok, test dosyada aratır). Çakışma çözümü salt aritmetiktir; eğik yazılar (güç adları, limanlar)
  ayırıcı eksen sınamasıyla denetlenir.
- **İl seçimi** yol içi sınamasıyladır (`isPointInPath`); düzen okunmaz.
- **Erişilebilirlik.** Her il, her komşu saray ve İstanbul görünmez bir düğmedir (`.ht-capa`; `[data-il]`,
  `[data-ulke]`, `[data-sehir]`): Tab ile gezilir, Enter seçer, ipuçları bu düğmelere bağlanır. Düğmeler fareyi
  yutmaz (`pointer-events: none`); fare ve dokunma kökte dinlenir.

**Yerleşim kuralı (her görünümde yeniden hesaplanır).** Önce işaretler yerleşir; pişmiş süslerin kutuları
(`tuval.engeller`: gemiler, deniz yaratıkları, pusula, kartuş, ölçek) ve sayfadaki kutular (il kartı, güç listesi,
not, kip seçici) engeldir. Yazılar öncelik sırasıyla, aday kaymalar denenerek yerleşir; sığmayan yazı o görünümde
çizilmez. Kara süsleri (kervan, ordugâh, han, köy; `sanat.damgalar.kara`) döşemelere **pişirilmez**: en son yerleşir,
ekranda 16 pikselden dar kalan ya da bir yazıya, işarete, sancağa, orduya değen süs o görünümde çizilmez. Süslerin il
sınırlarından, nehirlerden ve şehir noktalarından uzak durması üreticinin işidir (birim testi denetler).

**SVG haritadan ayrıldığı yerler.**

- Kara süsleri dinamiktir (SVG'de sabit damgadır).
- En çok yakınlaşma 6 kattır; 380 pikselden dar telefonda altı kat en yakın ayrıntı düzeyine (LOD 2: boğaz ve küçük
  liman adları) yetmediği için sınır LOD 2 eşiğinin hemen üstüne dek açılır.
- Komşu sancakları ekranda sabit boydadır ve ölçek 0,4'ün altındayken gizlenir.
- Kartuş, Candar sancağına değmesin diye 26 birim kuzeye alındı (iki haritada da).
- `veri/harita-tuval.json` (gzip ≤ 100 KB) `veri/harita-v3.json` dosyasının yarısından küçüktür: statik sanat yolları
  döşemelerdedir. `tuval.pisirme.harita`, döşemelerin piştiği `harita-v3.json` dosyasının SHA-256'sıdır: veri yeniden
  üretilip pişirme unutulursa birim testi kırılır.

**Ölçüm kapısı** (`node scripts/fetret-harita-perf.mjs --kapi`; 390x844, DPR 2, dokunmatik, işlemci 4 kat yavaş; üç
tekrar; sonuç `docs/fetret/gorsel/surum-2/faz1-olcum.json`):

| Ölçü | Hedef | SVG harita (Faz 0) | Tuval haritası (Faz 1) |
|---|---|---|---|
| İlk boyama (yavaş 4G, gzip) | ≤ 2000 ms | 2416 ms | 696 ms |
| Harita DOM öğesi | ≤ 232 (2329'un onda biri) | 2329 | 82 |
| Teker | kare p95 ≤ 20 ms; uzun görev 0 | p95 17,6 ms; 1 uzun görev (en uzun 112 ms) | p95 16,7 ms (en kötü tekrar 16,8 ms); 3 tekrarda 0 uzun görev |
| Çimdik | kare p95 ≤ 20 ms; uzun görev 0 | p95 18,6 ms; 2 uzun görev (en uzun 124 ms) | p95 16,7 ms (en kötü tekrar 16,8 ms); 3 tekrarda 0 uzun görev |
| Kaydırma | kare p95 ≤ 20 ms; uzun görev 0 | p95 18,5 ms; 0 uzun görev | p95 16,7 ms (en kötü tekrar 16,8 ms); 3 tekrarda 0 uzun görev |
| Harita hazır (yavaş 4G; döşemeler dahil) | ölçülür, hedef yok | 6277 ms | 5307 ms (oyun ekranı sürüm 2 ile; Faz 1 sonunda 4939 ms) |

Hareket ölçümlerinde raporlanan değer üç tekrarın ortancasıdır; kapı en kötü tekrara bakar (tek bir uzun görev kapıyı
kırar). Uzun görev: hareket boyunca ve bırakıştan sonraki 800 ms içinde 50 ms'yi aşan ana iş parçacığı görevi.

**Seyrek uzun görevlerin kökü (8 Aralık).** Kapı aynı commit'te ara sıra kırılıyordu (150 teker tekrarının 5'inde
50-124 ms'lik tek bir görev). Kare kare tanıyla (`--tani`: her karenin işleri ve uzun animasyon kareleri; uzun görev
çıkan her tekrar saklanır) üç neden bulundu ve kapatıldı:

- **Resim çözme ana iş parçacığındaydı.** Parşömen dokusu ilk siyasi şerit çizilirken isteniyor,
  `createImageBitmap(<img>)` ile çözülüyordu (55-75 ms). Resimler artık `fetch` + `createImageBitmap(Blob)` ile arka
  planda çözülür (olmazsa eski yola düşer); parşömen harita kurulurken istenir.
- **Tek başına adımlar görünümün değiştiği kareye biniyordu.** Tuval belleği ayırma ve aktarım, olay işleme +
  dönüşümler + döşeme güncellemesiyle aynı karede 62-69 ms tutuyordu. Bu adımlar görünümün değişmediği kareye
  ertelenir (sürekli harekette iş aç kalmasın diye en çok iki kare).
- **Döşeme düzeyi değişince eksik döşemelerin hepsi tek karede isteniyordu** (84 ms'ye dek). Kare başına en çok dört
  yeni döşeme istenir, görünümün ortasından başlayarak; kalanı sonraki karelerde.

Düzeltmelerden sonra: tekerde 80 tekrarın 2'sinde (52 ve 76 ms), kaydırmada 60 tekrarın 2'sinde (58 ve 98 ms) tek bir
uzun görev kaldı; çimdikte 49 tekrarda hiç yok (40'ı üçüncü düzeltmeden önce ölçüldü). Kalan sıçramalar her seferinde başka bir işe denk geliyor (tek bir
yazının çizimi 92 ms, 0,9 megapiksellik tuvalin belleği 48 ms, hiçbir işin uzamadığı bir kare) ve **harita hiç
çizmeyen taban ölçümünde de görülüyor** (aynı sayfada kare başına 10 ms'lik boş döngü: 80 tekrarın 1'inde 94 ms). İz
kaydında hareket boyunca büyük çöp toplama yok (yalnız 7,5 ms'yi geçmeyen küçük toplamalar). Haritaya özgü dördüncü
bir neden bulunamadı: kalanın en azından bir bölümü ölçüm makinesinin gürültüsüdür (4 çekirdekli sanal makine, yazılımla
derleme). Bu makinede kapı bu yüzden kabaca beş-altı koşuda bir kırılabilir (düzeltmelerden sonraki üç koşunun
ikisi temiz, birinde kaydırmada tek 81 ms); kırılırsa `--tani` ile hangi karenin uzadığına bakılır. Üst katmanı
parçalara bölmek denenmedi: 0,9 megapiksellik siyasi parça da aynı sıçramayı gösterdiği için kazandırmaz, yazıların
ek yerinde iz bırakma riski vardır.

Ekran görüntüleri (tuval haritası, tarayıcı testinin çekimleri): `docs/fetret/gorsel/surum-2/faz1-390x844.jpg`,
`faz1-yakin-390x844.jpg`, `faz1-1440x900.jpg`, `faz1-kusatma-1440x900.jpg` (Bursa kuşatması ve Kocaeli isyanı).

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
- `node --test scripts/fetret-harita-tuval.test.mjs` tuval haritasının verisini denetler:
  - `veri/harita-tuval.json` ile `veri/harita-v3.json` aynı oyun alanlarını taşır; pişirme özeti güncel;
  - döşeme dizini, dosya listesi ve boyut bütçeleri (döşeme ≤ 60 KB, toplam ≤ 3 MB), önizleme, işaret atlası;
  - yazı ölçüleri haritadaki her harfi kapsar; sancak yolları SVG dosyalarıyla aynı;
  - kara süsleri çerçevenin içinde, sınırlardan, nehirlerden, şehir noktalarından ve pişmiş süslerden uzak;
  - modül ölçüm çağrısı içermez; bağdaştırıcı varsayılan olarak tuvali, `harita=v3` ile SVG'yi yükler.
- `node scripts/fetret-harita-tuval-browser.mjs --serve public [--shots <klasör>] [--topla]` altı ekran boyunda
  (390x844, 1440x900, 360x640, 844x390, 1024x768, 320x568) denetler:
  - `?harita=v3` SVG'yi açar; `?tuval=2d` yolunda yazıların ve süslerin gerçekten boyandığı pikselden okunur;
  - açılış, "tamamı" ve yakınlaşma merdiveninde sıfır çakışma (yazı, işaret, sancak, ordu, süs, pişmiş süs, sayfa
    kutuları); ayrıntı düzeyi kuralları; beş kip; dört şehzade;
  - sahiplik, sınır türleri (iç, devlet, iddia), kuşatma ve isyan işaretleri, il kartı;
  - fare, klavye ve dokunma (dokun-seç, basılı tut, çift dokun, sürükle, çimdik);
  - katman yapısı ve DOM bütçesi (≤ 232 öğe).

  `--topla` ilk hatada durmaz, bütün sorunları sayar.

## Ekran görüntüleri

Her dosya eski ile yeniyi yan yana gösterir; 1440x900 ve 390x844.

| Dosya | Ne |
|---|---|
| `M1`–`M4` | Eski harita ile sürüm 3'ün ilk dört adımı |
| `M5-*` | Ortaçağ biçimi: #391 başı ile şimdiki hali, uzak görünüm |
| `M5-yakin-*` | Ortaçağ biçimi, yakın görünüm (Rumeli ve Marmara) |
| `M6-*` | Sahiplik: #391 başı ile şimdiki hali, Edirne seçili |
| `M6-vurgu-*` | Sol: Edirne il kartı; sağ: Güçler listesinde Süleyman vurgulu |
