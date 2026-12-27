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
| **Rakkas Çarşısı** | Kapalı çarşı, sarı ampuller, pazarlık sesi | Emanetçi, Lokanta, Kumaşçı, Sahaf, Tartı Memuru, Çay ocağı | Tezgâh mesleği: pazarlıkta doğru anda bırak. Kaydını temizlet, yarının sütununu oku, bulaşık yıka |
| **Zemberek Sanayi** | Sac atölyeler, kıvılcım, yeşil flüoresan | Montaj hattı, Tamirhane, Hurdalık, Lokal, Revir, Bekçi kulübesi | Hat mesleği: ritimle parça geçir. Bisiklet topla, sendikaya yazıl |
| **Kum Saati Sahili** | Sis, martı, eski iskele | Balık hali, Kayıkhane, Çay bahçesi, Fener, Buzhane, Vapur gişesi | Hal mesleği: gün doğmadan yük taşı, olta at. Dinlenmenin en ucuz yeri |
| **Yelkovan Meydanı** | Merkez, dev ekran, resmî kapılar | Vakit İdaresi, Hastane, Gazete, Arzuhalci, Karakol, Gece kulübü (18+) | Kâtip mesleği: dilekçe yaz, evrak yetiştir. İtiraz, sigorta, ihbar |

**Yol.** Her semtin girişinde Dakkabüs durağı var. Dakkabüs komşu semte 12, uzağa 24 dakika sürer ve bileti var; yaya 40 ve 80 dakika. Bisiklet Sanayi'yle gelir.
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

| Paket | İş | Model | Durum |
| --- | --- | --- | --- |
| G0 | Ekran haritası, tuş şeridi, tur, sakin akış | Opus 5.6 | bitti |
| G1 | Semt motoru, Dakkabüs, Atlas, kayıt; oynanan ilk semt Rakkas Çarşısı ve tezgâh mesleği | Opus 5.6 | bitti |
| **A1** | Öteki üç semtin içeriği, dört semtin görselleri (6. bölüm) | **Astra Codex** | dalda tamam |
| **A2** | Sanayi, Sahil ve Meydan'ın sokağı, dükkân işleri ve üç mesleğin oyunu (7. bölüm) | **Astra Codex** | [dalda oynanır, ölçüm raporu](../../scripts/clocked/icerik/RAPOR.md) |
| F1 | Beceri, kıdem, çanta, ev ve üç tarafın kuralları; dört mesleğin robotlarla ay ölçümü | Fable 5.2 | bitti ([TASARIM 25](TASARIM.md)) |
| **O1** | Birleştirme, telefon ekranları, üç tarayıcı, kayıt sınaması (8. bölüm) | **Opus 5.6** | sırada |
| F2 | Son cila: konuşmalar, yan sonlar, ilk saatin akışı | Fable 5.2 | O1'i bekler |

**Hepsi tek dalda birikir: `clocked/genisleme`.** Tarık'ın sözü (27 Aralık): "Her şey yayına hazır olana dek yayınlamayacağız."
Ara paket yayımlanmaz, `main` dalına hiçbir şey birleşmez, birleştirme isteği açılmaz. Her paket yine de oynanabilir biter.

## 5. Bozulmayacaklar

1. `?sade=1` bit bit aynı kalır (`test/regresyon.py`, 60/60). `veri.js` içindeki `DENGE` ve `EK` değişmez.
2. Kayıt anahtarları değişmez, eski kayıt açılır. Yeni alanlar isteğe bağlıdır.
3. Dışarıya istek yok, yeni kütüphane yok, derleme adımı yok. Oyun dosyadan da açılır.
4. Ses kodla üretilir, dosya yok. Titreşim ayardan açılır. İkisinin istisnası `scripts/silence.test.mjs` içinde yazılıdır.
5. İçerik sınırı: açık cinsel sahne, doz ve kullanım bilgisi, intihar yok. 18+ sahnede herkes yetişkindir; Elif hiçbirinde ve hiçbir imada yer almaz.
   Gerçek kişi, parti, marka ve kopya eser yok. Küfür insana ya da topluluğa kimliğinden ötürü yönelmez.
6. Telefon önce: 390×587, 320×523, 750×295. Her yeni ekran `test/arayuz.py` ve `test/ekran.py` ölçüsünden geçer.

## 6. A1: içerik paketi (Astra Codex)

**Yer.** `scripts/clocked/icerik/<semt>.json`: `zemberek`, `kumsaati`, `yelkovan`. `rakkas.json` bitmiş örnektir: uzunluk, ton ve
seçeneklerin dengesi oradaki gibi olur, cümleleri kullanılmaz. Biçim ve sınırlar
`node scripts/clocked/icerik-denetle.mjs` içindedir. Denetçi geçmeyen dosya bitmiş sayılmaz. Oyuna G1 bağlar.

**Her semt için en az:**

- 6 yer: ne satar, ne ister, açık saatleri, kapıda söylenen iki söz
- 3 kişi, her biri 5 adımlık bir hikâye. Adım bir öncekini hatırlar, en az bir adımda "hayır" demek de iyi bir yol açar
- 14 sokak olayı, her biri en az iki seçenekli; hiçbir seçenek ötekinden her bakımdan üstün değil
- 24 kalabalık sözü, sert ve temiz iki hâliyle
- 6 telefon mesajı, mesleğin on sözü (üç iyi gün, üç kötü gün, iki terfi, iki kovulma)

**Sayı yazma.** Saat miktarları sınıfla yazılır: `cokaz`, `az`, `orta`, `cok`, başında `+` ya da `-`. Gerçek sayıyı ekonomi robotlarla
ölçülünce Fable koyar.

**Dil.** Kısa, konuşulan Türkçe. Mahalle ağzı, kuru mizah. Şaka saatten, borçtan ve bürokrasiden çıkar. Karakter kendini açıklamaz.
Bir kutuda en çok 170 harf, düğmede en çok 34. Kalıp cümle yok: aynı espri iki kez geçmez. Var olan sözler `sozler.js` içindedir.

**Görseller.** Kendi üreticinle, yalnız yazılı tarif ve oyunun kendi görselleri örnek alınarak:

- Dört semtin her biri (Rakkas dâhil): 1 varış görünümü (16:9), 3 iç mekân (16:9), 3 kişinin portresi ve birer ikinci yüzü (kare). Toplam 40
- Ölçü ve ad: iç mekân `ic_<yer>.webp` 640×360, varış `semt_<semt>.webp` 640×360, portre `p_<kişi>.webp` 256×256. Dosya en çok 90 KB, portre 40 KB
- Palet: lacivert, mor, pembe neon, camgöbeği, sıcak amber, asit yeşili. Koyu mürekkep çizgi, iri piksel, yağmurlu gece
- Yazı, sayı, logo, filigran, gerçek yüz ve bilinen karakter yok. İç mekânlarda insan yok
- Yer: `scripts/clocked/icerik/gorsel/`. Her görselin tam tarifi `gorsel-tarifleri.md` içine yazılır

**Bitti demek:** denetçi temiz, 40 görsel yerinde, tarifler yazılı, `RAPOR.md` içinde neyin eksik ya da kuşkulu olduğu açıkça söylenmiş.

## 7. Semt motoru ve A2

**Kurulu olan (G1).** Bir semt iki parçadır: `icerik/<semt>.json` (söz) ve `semt-dunya.js` içindeki `SEMT_YER.<semt>` (sokak: genişlik,
bloklar, geçitler, renkler, dükkân sıraları, lambalar, harita harfleri, olay yerleri). `semt.js` ikisini okur; yol, kapılar, hikâye adımları,
sokak olayları, küçük harita, Atlas, kayıt ve ölüm kendiliğinden çalışır. `G.semt` yoksa hiçbir semt kuralı işlemez.

- `node icerik-yap.mjs` JSON'ları `oyun/icerik.js` dosyasına basar. Var olan görselleri kendisi bulur; olmayan görsel istenmez, yerine kod çizer.
- Semt Dakkabüs listesine iki parçası da tamam olunca ve açılış günü gelince (`ONERI_SEMT.acilis`) girer.
- Bir yerin işleri `semt.js` içindeki `hizmet.<yer>` nesnesidir: `sc()` seçenekleri, `yap(id)` sonucu verir. Olmayan yalnız konuşur.
- Mesleğin örneği `tezgah.js`: kendi `ONERI_` sayıları, `adim(dt)`, `ciz(c)`, `bas()`, `mesai()`; ücreti depodaki formülle öder.

- Dosya düzeni: her yeni semt iki dosya getirir. `<semt>-dunya.js` (`SEMT_YER`, `SEMT_SPR`, `SEMT_SUS` listelerine ekler, `semt-dunya.js` ile `semt.js`
  arasında yüklenir) ve `<semt>.js` (`Object.assign(Semt.hizmet, {...})` ile `Meslek.ekle(...)`, `tezgah.js`'ten sonra yüklenir). Var olan dosyalara
  yalnız `index.html` satırları eklenir; motorda eksik bulunan şey `RAPOR.md`'ye yazılıp en küçük değişiklikle açılır.
- Hattaki yer (`yol`): Rakkas 1, Zemberek -1, Kum Saati 2, Yelkovan -2. Açılış günleri `ONERI_SEMT.acilis` içinde hazır.

**A2'nin işi.** Üç semtin sokağı ve süslemesi, on sekiz yerin `hizmet`i, üç meslek:

| Meslek | Oyun | Neye bakar |
| --- | --- | --- |
| Hat (Zemberek) | Bant ritmi: parça çizgiye gelince bas, kusurluyu geçirme | dikkat |
| Hal (Kum Saati) | Sandık istifi: ağır ve hafif kasayı ölçülü bas, küfe devrilmesin | denge |
| Kâtip (Yelkovan) | Dilekçe: doğru mührü doğru kâğıda, sıra dolmadan | hız ve okuma |

- Günde on saat, `G.calisti` ortaktır: bir günde tek meslek. Ortalama oyuncu 31,5 saat kazanır (depo ve tezgâh böyle), usta en çok yüzde 25 fazla.
- Tek tuşla, dokunuşla ve basılı tutamayan biri için de oynanır. Yarıda sayfayı yenileyen o günün işini kaybeder.
- Her meslek `test/semt.py` içindeki tezgâh ölçümünün eşini alır: usta, orta, sakar, açgözlü.
- Ölçü: semte giriş en çok 400 ms, toplam ağırlık en çok 14 MB, ilk açılış bugünkünü geçmez.

## 8. O1: birleştirme (Opus 5.6)

F1'den kalanlar ve yayından önce bakılacaklar:

1. **Üç tarayıcı.** `test/semt.py` ve `test/gelisim.py` Firefox ve WebKit'te (`test/motorla.py`); A2 ve F1 yalnız Chromium'da koşuldu.
2. **Telefon ekranları.** `test/arayuz.py` içine gelişim ekranları: İşler sayfasındaki beş satır, üyelik ve rehin seçenekleri olan uzun dükkân menüleri (320×523, 750×295).
   Kumaşçı'da altı, Emanetçi'de yedi seçeneğe kadar çıkıyor; küçük ekranda son seçenek görünmeli.
3. **Gelişim için kendi sayfası.** Şimdilik İşler sayfasının sonunda beş yazı. Çanta ve beceriler dokunulur bir ekran ister.
4. **Ev ve taraf ölçümü.** Sıra bilen bir robot: önce birikim, sonra soba ya da üyelik. `test/semt-ay.py` içindeki `rakkas-oda` ilk gün alıp evsiz kalıyor.
5. **Bir saatlik gerçek zamanlı oyun** (`test/dayaniklilik.py`) semtlerle; bellek ve kare hızı.
6. **Gerçek telefon.** Kimse denemedi.
7. Yayın yok: hepsi bittiğinde tek PR, Tarık'ın sözüyle.
