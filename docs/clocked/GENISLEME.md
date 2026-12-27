# CLOCKED genişleme planı

Tarık'ın sözü (27 Aralık 2026): "Prototip olarak süper ama artık profesyonel geliştirmeye geçmeliyiz, haritayı genişletip seçenekleri
çoğaltmalıyız." Bu belge ne ekleneceğini, kimin yapacağını ve neyin bozulmayacağını söyler. Oyunun bugünkü hâli: [TASARIM.md](TASARIM.md).

## 1. Hedef

Bugün bir sokak, tek meslek, on beş kadar yüz ve otuz gün var. Oyuncu ilk hafta her şeyi görüyor. Genişleyince her hayat başka geçmeli:
nerede çalıştığın, kime güvendiğin ve saati nerede harcadığın ayı değiştirmeli.

| | Şimdi | Genişleyince |
| --- | --- | --- |
| Bu yakadaki yer | 1 sokak, 10 kapı | 5 semt, 34 kapı |
| Meslek | kurye | 5 meslek, her birinin kendi oyunu ve üç basamağı |
| Hikâyesi olan komşu | 6 | 18 |
| Sokak olayı | 51 | en az 100 |
| Para dışı gelişme | itibar | itibar, dört beceri, eşya, ev |
| Son | 3 son | 3 son, 4 yan son |

Otuz gün, kalıcı ölüm, dekont, Ebediye ve Kule aynı kalır.

## 2. Harita: saatin parçaları

Akrep Sokağı ortada kalır. Öteki semtlerin adı da saatten gelir; hepsi kurgudur, gerçek bir semtin kopyası değildir.

| Semt | Havası | Kapılar | Orada ne yapılır |
| --- | --- | --- | --- |
| **Rakkas Çarşısı** | Kapalı çarşı, sarı ampuller, pazarlık sesi | Emanetçi, Lokanta, Kumaşçı, Sahaf, Tartı Memuru, Çay ocağı | Tezgâh mesleği: sabah al, akşam sat. Eşya rehin bırak, ikinci el al |
| **Zemberek Sanayi** | Sac atölyeler, kıvılcım, yeşil flüoresan | Montaj hattı, Tamirhane, Hurdalık, Lokal, Revir, Bekçi kulübesi | Hat mesleği: ritimle parça geçir. Bisiklet topla, sendikaya yazıl |
| **Kum Saati Sahili** | Sis, martı, eski iskele | Balık hali, Kayıkhane, Çay bahçesi, Fener, Buzhane, Vapur gişesi | Hal mesleği: gün doğmadan yük taşı, olta at. Dinlenmenin en ucuz yeri |
| **Yelkovan Meydanı** | Merkez, dev ekran, resmî kapılar | Vakit İdaresi, Hastane, Gazete, Arzuhalci, Karakol, Gece kulübü (18+) | Kâtip mesleği: dilekçe yaz, evrak yetiştir. İtiraz, sigorta, ihbar |

**Yol.** Her semtin girişinde Dakkabüs durağı var. Yayan 40 dakika, Dakkabüs 12 dakika ama bileti var, kendi bisikletin olursa 18 dakika.
Süreler `ONERI_SEMT` içinde durur. Semt değiştirmek saat işletir, sokak kapanıp açılırken kayıt alınır.
Küçük harita bulunduğun semti, Atlas beşini birden gösterir.

**Açılış.** Çarşı 2., Sanayi 4., Sahil 6., Meydan 8. gün açılır. Her birini tanıdık biri açar: Nuri, Amir, Hatice Teyze, Muhtar.

## 3. Yeni düzenekler

- **Beceriler.** Kol, El, Dil, Ayak. Kullandıkça artar (0-5), her basamak küçük ve görünür bir şey verir. Ders satın alınmaz.
- **Meslek basamağı.** Aynı işte 4, 9 ve 15 gün: çırak, kalfa, usta. Ustalık başka bir işin kapısını açar.
- **Eşya.** Altı göz. Rehin, tamir, hediye ve kanıt olarak iş görür. Hiçbir eşya yalnız süs değildir.
- **Ev.** Soba, kilit, radyo, ikinci yatak. Elif'in halini ve gece gelenleri değiştirir.
- **Üç taraf.** Esnaf Odası, Hat Sendikası, Vakit İdaresi. Üçüyle birden iyi geçinilmez. Ayın son haftası hangi kapının açık olduğunu belirler.

## 4. Kim ne yapıyor

| Paket | İş | Model | Bekler |
| --- | --- | --- | --- |
| G0 | Ekran haritası, tuş şeridi, tur, sakin akış | Opus 5.6 | bitti |
| **A1** | Dört semtin içeriği: kişiler, olaylar, sözler ve görseller (aşağıda 6. bölüm) | **Astra Codex** | G0 |
| **G1** | Semt motoru, Dakkabüs, Atlas, kayıt göçü; ilk oynanır semt Rakkas Çarşısı ve tezgâh mesleği | **Opus 5.6** | G0 |
| A2 | Sanayi, Sahil ve Meydan'ın G1'deki örneğe göre kurulması, üç mesleğin oyunu | Astra Codex | A1, G1 |
| F1 | Beceri, eşya, ev ve üç tarafın kuralları; bütün ekonominin robotlarla yeniden ölçülmesi | Fable 5.2 | A2 |
| O1 | Birleştirme, telefon ekranları, üç tarayıcı, kayıt sınaması | Opus 5.6 | F1 |
| F2 | Son cila: konuşmalar, yan sonlar, ilk saatin akışı | Fable 5.2 | O1 |

A1 ile G1 aynı anda yürür: A1 yalnız yeni dosya ekler, oyunun koduna dokunmaz. Her paket oynanabilir ve yayımlanabilir biter.
Yayına yalnız Tarık'ın sözüyle çıkılır; paketler mümkünse ikişer ikişer birleşip tek yayın olur (Cloudflare dakikası).

## 5. Bozulmayacaklar

1. `?sade=1` bit bit aynı kalır (`test/regresyon.py`, 60/60). `veri.js` içindeki `DENGE` ve `EK` değişmez.
2. Kayıt anahtarları değişmez, eski kayıt açılır. Yeni alanlar isteğe bağlıdır.
3. Dışarıya istek yok, yeni kütüphane yok, derleme adımı yok. Oyun dosyadan da açılır.
4. Ses kodla üretilir, dosya yok. Titreşim ayardan açılır. İkisinin istisnası `scripts/silence.test.mjs` içinde yazılıdır.
5. İçerik sınırı: açık cinsel sahne, doz ve kullanım bilgisi, intihar yok. 18+ sahnede herkes yetişkindir; Elif hiçbirinde ve hiçbir imada yer almaz.
   Gerçek kişi, parti, marka ve kopya eser yok. Küfür insana ya da topluluğa kimliğinden ötürü yönelmez.
6. Telefon önce: 390×587, 320×523, 750×295. Her yeni ekran `test/arayuz.py` ve `test/ekran.py` ölçüsünden geçer.

## 6. A1: içerik paketi (Astra Codex)

**Yer.** `scripts/clocked/icerik/<semt>.json`: `rakkas`, `zemberek`, `kumsaati`, `yelkovan`. Biçim ve sınırlar `ornek.json` ile
`node scripts/clocked/icerik-denetle.mjs` içindedir. Denetçi geçmeyen dosya bitmiş sayılmaz. Oyuna G1 bağlar.

**Her semt için en az:**

- 6 yer: ne satar, ne ister, açık saatleri, kapıda söylenen iki söz
- 3 kişi, her biri 5 adımlık bir hikâye. Adım bir öncekini hatırlar, en az bir adımda "hayır" demek de iyi bir yol açar
- 14 sokak olayı, her biri en az iki seçenekli; hiçbir seçenek ötekinden her bakımdan üstün değil
- 24 kalabalık sözü, sert ve temiz iki hâliyle
- 6 telefon mesajı, mesleğin sekiz sözü (iyi gün, kötü gün, terfi, kovulma)

**Sayı yazma.** Saat miktarları sınıfla yazılır: `cokaz`, `az`, `orta`, `cok`, başında `+` ya da `-`. Gerçek sayıyı ekonomi robotlarla
ölçülünce Fable koyar.

**Dil.** Kısa, konuşulan Türkçe. Mahalle ağzı, kuru mizah. Şaka saatten, borçtan ve bürokrasiden çıkar. Karakter kendini açıklamaz.
Bir kutuda en çok 170 harf, düğmede en çok 34. Kalıp cümle yok: aynı espri iki kez geçmez. Var olan sözler `sozler.js` içindedir.

**Görseller.** Kendi üreticinle, yalnız yazılı tarif ve oyunun kendi görselleri örnek alınarak:

- Her semt: 1 varış görünümü (16:9), 3 iç mekân (16:9), 3 kişinin portresi ve birer ikinci yüzü (kare). Toplam 40
- Ölçü ve ad: iç mekân `ic_<yer>.webp` 640×360, varış `semt_<semt>.webp` 640×360, portre `p_<kişi>.webp` 256×256. Dosya en çok 90 KB, portre 40 KB
- Palet: lacivert, mor, pembe neon, camgöbeği, sıcak amber, asit yeşili. Koyu mürekkep çizgi, iri piksel, yağmurlu gece
- Yazı, sayı, logo, filigran, gerçek yüz ve bilinen karakter yok. İç mekânlarda insan yok
- Yer: `scripts/clocked/icerik/gorsel/`. Her görselin tam tarifi `gorsel-tarifleri.md` içine yazılır

**Bitti demek:** denetçi temiz, 40 görsel yerinde, tarifler yazılı, `RAPOR.md` içinde neyin eksik ya da kuşkulu olduğu açıkça söylenmiş.

## 7. G1: semt motoru (Opus 5.6)

- `semt.js`: bir semt tanımından (`cepheler`, `bloklar`, `gecitler`, `noktalar`, `halk`, `isiklar`) dünyayı kurar. `KAPI`, `noktalar` ve
  yürüme sınırı o semte geçer. Akrep Sokağı bugünkü kodla çizilmeye devam eder ki eski ölçümler tutsun.
- İçerik JSON'dan tek dosyaya basılır (`icerik.js`), sayfa dışarı istek atmaz. Semt resmi semte gidince iner.
- Kayıt: `G.semt` isteğe bağlı alan, yoksa `akrep`. Göç gerekmez.
- Ölçü: semte giriş en çok 400 ms, kare hızı bugünküyle aynı, toplam ağırlık en çok 14 MB, ilk açılış bugünkünü geçmez.
- Robotlar her semtin mesleğiyle ayrı ay oynar. Hiçbir meslek ötekinin yüzde 25'inden iyi ya da kötü olmaz.
