# FETRET · Grok ham görsel denetimi

Kaynak: PR #367 (`assets/fetret-gorseller`, `public/games/fetret/varlik/ham/`), batch 1-34, üretim tarihi 2026-12-04. PR #367 birleşmez: `public/` altı canlıda herkese açık servis edilir, ham dosyalar yayına girmez. Bu denetim ham dalı yalnız okudu; o dala commit atılmadı.

Yöntem: her görsele bir denetçi ajan baktı (800 px genel görünüm + dört köşenin tam çözünürlüklü kırpımı). İşaretlenen her sorunu ikinci, şüpheci bir ajan özgün dosyada yeniden doğruladı; yalnız doğrulanan sorunlar karara girdi. Tarihî doğruluk kuşkuları karara katılmadı, Fable'a soru olarak ayrıldı (aşağıda). Kararların makine okunur hâli: `denetim.json`. Kontak sayfaları: `kontak/`.

| Tür | Geçti (dönüştürüldü) | PARTİ 7 (gitti) | PARTİ 8 (gidecek) | Toplam |
|---|---:|---:|---:|---:|
| portre | 67 | 4 | 7 | 78 |
| olay | 25 | 5 | 16 | 46 |
| kapak | 0 | 2 | 0 | 2 |

`kisi.ioannes7` denetimde geçti ama PARTİ 7 ile yeniden istendiği için dönüştürülmedi. Grok'un `kapak/og.png` dosyası kullanılmaz: og görseli (1200x630) kapaktan ortadan kırpılarak üretilir; kapak PARTİ 7'den dönünce üretilecek.

## Portre kırpması (3:4 → 4:5)

Ham portreler 1200x1600 (3:4), oyun 4:5 istiyor: 1200x1500'lük bir pencere kesilir. Pencerenin yeri her portre için `scripts/fetret-portre-kirpma.json` dosyasındadır: göz çizgisi çıktının üçte birine olabildiğince yakın tutulur ve baş üstü (taç, börk, kavuk) kesilmez. Göz çizgisi OpenCV yüz ve göz bulucusuyla ölçüldü, dördü kontrol sayfasında gözle düzeltildi (`elle: true`). Dönüştürülen 67 portrede göz çizgisi çıktının %27-%36 yüksekliğinde. Kırpmanın düzeltemediği iki portre (`tip.alim.1` %41, `tip.yeniceri.2` %43) PARTİ 8'e kondu.

## PARTİ 8 (Grok'a olduğu gibi yapıştırılacak metin)

```text
PARTİ 8 — 23 görsel yeniden üretilecek. Aynı dosya adıyla, aynı klasöre yaz; DOKUM.json'da parti: 8.
Değişmeyen kurallar: yazı, harf, imza, filigran, çerçeve, yırtık kâğıt kenarı YOK. Boyalı, mat, kâğıt dokulu yarı
gerçekçi resim. Dünya: 15. yüzyıl başı Anadolu, Rumeli (Balkanlar), Bizans, Karadeniz, Ege.
Hiçbirinde OLMAMALI: ateşli silah, saat, gözlük, cam şişeli lamba ya da camlı fener, Gotik sivri kule ve kemer,
yarı ahşap (fachwerk) ev, Batı Avrupa giysisi (şapka, bere, düğmeli ceket), Kuzey Avrupa gemisi.
Portre: 1200x1600, göğüsten yukarı büst, hafif üç çeyrek; zemin sade koyu lacivert #16324A, çok hafif geometrik
tezhip; ana ışık izleyiciye göre sol üstten; göz hizası üstten %30-34, başlığın üstünde boşluk.
Olay: 1792x1008 (16:9); sol üçte bir SAKİN (boş yol, gökyüzü, toprak; yüz, kalabalık, ana konu yok);
savaşlar uzaktan ve toz-duman içinde, kan yok.

1. portre/kisi.evrenos.png
   Düzelt: Zemin serinin geri kalanı gibi koyu lacivert (#16324A), üstünde çok hafif geometrik tezhip. Kişi, yaş, giysi ve ışık aynı kalsın.
   OLMAMALI: Açık gri-yeşil zemin; üst köşelerde okra/kahve leke; belirgin çatlak ağı; harfe benzeyen kutucuklar.
2. portre/kisi.suleyman.yasli.png
   Düzelt: kisi.suleyman ile aynı kişi, 10 yıl daha yaşlı: şakaklarda kırlaşma, göz kenarında kırışık, belirgin yanak-ağız çizgisi, daha dolgun sakal.
   OLMAMALI: Genç hâlin aynısına yalnız kısa sakal eklenmiş görüntü.
3. portre/tip.alim.1.png
   Düzelt: Baş daha yukarıda: göz hizası üstten yaklaşık %32, kavuk tepesinin üstünde %8-10 boşluk.
   OLMAMALI: Yüzün kadrajın ortasına düşmesi (şu an göz hizası %41).
4. portre/tip.turkmen_beyi.1.png
   Düzelt: Zeminde yalnız çok hafif geometrik tezhip. Ana ışık izleyiciye göre sol üstten.
   OLMAMALI: Yazıya, harfe ya da kufi bloklara benzeyen her desen; sağdan gelen ana ışık.
5. portre/tip.hatun.2.png
   Düzelt: Saçlar başörtüsü ve peçeyle tamamen örtülü; alın ve şakaklar dahil.
   OLMAMALI: Başın arkasına itilmiş peçe; alında, şakakta ya da kulak üstünde açıkta saç.
6. portre/tip.sirp.2.png
   Düzelt: Sade koyu lacivert zemin, çok hafif tezhip.
   OLMAMALI: Büyük, açık renkli düğüm ya da baklava motifleri; kenarda dikey kafes şeridi.
7. portre/tip.yeniceri.2.png
   Düzelt: Göz hizası üstten %30-34. Uzun beyaz börk kadraja sığsın, tepesinin üstünde boşluk kalsın (gerekirse figür biraz küçülsün).
   OLMAMALI: Yüzün kadrajın ortasında olması (şu an göz hizası %43).
8. olay/genel.akin.png
   Düzelt: Akıncılar bir Rumeli köyüne yaklaşıyor. Köy Balkan köyü: alçak taş ve kerpiç evler, kiremit çatılar.
   OLMAMALI: Sivri külahlı çan kulesi; dik beşik çatılı Orta Avrupa evleri.
9. olay/genel.av.png
   Düzelt: Avcılar Anadolu-Rumeli giysisinde: kaftan, sarık ya da börk; doğan ve tazı.
   OLMAMALI: Geniş kenarlı şapka, bere, önü düğmeli ceket, beyaz gömlek yakası.
10. olay/genel.casus.png
   Düzelt: Gece, Doğu Akdeniz şehrinde dar sokak: ahşap çıkmalı evler ya da taş duvar, kandil ışığı.
   OLMAMALI: Camlı sokak feneri; Gotik sivri kemerli kapı; Kuzey Avrupa taş evleri ve bacalar.
11. olay/genel.dugun.png
   Düzelt: Aynı sahne, kalabalık sağdaki üçte ikide; sol üçte bir boş avlu ya da duvar.
   OLMAMALI: Sol üçte birde yüzü görünen figür.
12. olay/genel.hazine.png
   Düzelt: Hazine odası: tonozlu taş oda, sandıklar, keseler, kandil ya da şamdan; kâtip kaftanlı ve sarıklı.
   OLMAMALI: Cam şişeli lamba; Gotik kaburgalı tonoz; sivri kemerli pencere; Rönesans giysisi ve bere.
13. olay/genel.kusatma.png
   Düzelt: Kuşatılan kale Anadolu-Balkan kalesi: düz bitişli burçlar, dendanlı surlar. Komuta grubu sağda ya da uzakta.
   OLMAMALI: Sivri külahlı kuleler, çan kuleleri; sol üçte birde figür.
14. olay/kr.edirne_1410.png
   Düzelt: Rumeli'de, nehir kıyısında bir Osmanlı şehri; süvari çarpışması uzakta, toz içinde.
   OLMAMALI: Gotik kilise, yarı ahşap (fachwerk) ev, Orta Avrupa kasabası görünümü.
15. olay/kr.ittifak_1413.png
   Düzelt: Farklı sancaklı Anadolu beyleri: sarık ya da börk, kaftan.
   OLMAMALI: Yuvarlak bere; kürk yakalı İtalyan cüppesi; sarıksız, börksüz beyler.
16. olay/kr.kosmidion.png
   Düzelt: Surların ardında İstanbul silueti: kubbeler ve kalın, kare kuleler.
   OLMAMALI: İnce sivri Gotik kuleler; çan kulesi.
17. olay/kr.mehmed_bursaya_girer.png
   Düzelt: Şehzade ve sancaklar sağdaki üçte ikide; sol üçte bir boş yol (sahneyi aynada çevirmek yeter).
   OLMAMALI: Sol üçte birde atlı, sancaktar ya da yaya.
18. olay/kr.mehmed_edirne_culus.png
   Düzelt: Tahta oturan şehzade: sarık, kaftan, minderli alçak taht (seki).
   OLMAMALI: Taç, kakım kürk pelerin, Gotik taht, arma kalkanı.
19. olay/kr.musa_culus.png
   Düzelt: Saray adamları sağdaki üçte ikide; sol üçte bir boş revak ya da duvar.
   OLMAMALI: Sol üçte birde yüzü görünen saray adamı.
20. olay/kr.son_gecis.png
   Düzelt: Akdeniz kadırgaları: uzun, alçak gövde, kürek sıraları, üçgen (latin) yelken.
   OLMAMALI: Kuzey Avrupa uzun gemisi: ejder başı, kare yelken, borda boyunca kalkan sırası.
21. olay/kr.suleyman_olumu.png
   Düzelt: Arka planda boş kır ya da alçak taş evli bir Rumeli köyü.
   OLMAMALI: Yarı ahşap (fachwerk) evler, dik üçgen alınlıklar, sivri külahlı kilise.
22. olay/kr.timur_yarliklari.png
   Düzelt: Işık kandil, mum ya da meşaleden. Figürler sağdaki üçte ikide; sol üçte bir sakin.
   OLMAMALI: Cam şişeli lamba; camlı fener; sol üçte birde bey.
23. olay/kr.yenisehir.png
   Düzelt: Ovada karşı karşıya iki ordugâh: biri sağda yakın, öbürü uzakta ufukta küçük. Sol üçte bir yine sakin kalsın.
   OLMAMALI: Tek ordugâh.

Not: kapak/og.png artık gerekmiyor; og görseli kapaktan kırpılıyor.
```

## Dönüştürülmeyenler ve nedenleri

| Dosya | Durum | Neden |
|---|---|---|
| `olay/genel.elci` | PARTİ 7 | Kapı ve avlu Çin saray mimarisi |
| `olay/genel.isyan` | PARTİ 7 | Fachwerk evler ve Gotik kilise |
| `olay/genel.kitlik` | PARTİ 7 | Fachwerk evler ve sivri külahlı kilise |
| `olay/genel.yangin` | PARTİ 7 | Fachwerk evler ve Gotik kule |
| `kapak/kapak` | PARTİ 7 | Dört şehzade aynı yüz; taht kaba ahşap koltuk |
| `portre/kisi.ioannes7` | PARTİ 7 | PARTİ 7'de yeniden isteniyor (denetimde geçmişti) |
| `olay/kr.ali_pasa_olumu` | PARTİ 7 | Gotik manastır avlusu ve baldaken; türbe yok |
| `kapak/og` | PARTİ 7 | Kapakla ayrı kompozisyon, yaldızlı barok taht (kullanılmıyor: og kapaktan kırpılır) |
| `portre/tip.eflakli.1` | PARTİ 7 | Yırtık parşömen kenarı (çerçeve) |
| `portre/tip.seyh.3` | PARTİ 7 | Zeminin sol yarısı parşömen renginde |
| `portre/tip.uc_beyi.3` | PARTİ 7 | Yırtık parşömen kenarı (çerçeve) |
| `olay/genel.akin` | PARTİ 8 | Köy Orta Avrupa köyü: sivri çan kulesi |
| `olay/genel.av` | PARTİ 8 | Avcılar Batı Avrupa giysili (geniş şapka, düğmeli ceket) |
| `olay/genel.casus` | PARTİ 8 | Camlı sokak feneri; Gotik Avrupa sokağı |
| `olay/genel.dugun` | PARTİ 8 | Sol üçte birde yüzler (metin kutusu üstüne gelir) |
| `olay/genel.hazine` | PARTİ 8 | Cam şişeli lamba; Gotik tonoz, Rönesans giysili kâtip |
| `olay/genel.kusatma` | PARTİ 8 | Sol üçte birde komuta grubu; Batı Avrupa kalesi |
| `portre/kisi.evrenos` | PARTİ 8 | Zemin açık gri-yeşil, üst köşelerde okra leke, çatlak deseni çok belirgin |
| `portre/kisi.suleyman.yasli` | PARTİ 8 | Genç hâliyle neredeyse aynı; 10 yaş büyük görünmüyor |
| `olay/kr.edirne_1410` | PARTİ 8 | Kasaba Orta Avrupa Gotik kasabası |
| `olay/kr.ittifak_1413` | PARTİ 8 | Beyler İtalyan tüccar gibi giyinmiş; sarık/börk yok |
| `olay/kr.kosmidion` | PARTİ 8 | Şehir siluetinde Gotik sivri kuleler |
| `olay/kr.mehmed_bursaya_girer` | PARTİ 8 | Ana konu (atlı şehzade, sancaklar) sol üçte birde |
| `olay/kr.mehmed_edirne_culus` | PARTİ 8 | Tahttaki figür Avrupa kralı: taç, kakım kürk, arma |
| `olay/kr.musa_culus` | PARTİ 8 | Sol üçte birde yüzü görünen saray adamları |
| `olay/kr.son_gecis` | PARTİ 8 | Gemiler Kuzey Avrupa uzun gemisi; kadırga olmalı |
| `olay/kr.suleyman_olumu` | PARTİ 8 | Arkada fachwerk evli Kuzey Avrupa kasabası |
| `olay/kr.timur_yarliklari` | PARTİ 8 | Cam şişeli lambalar ve fener; sol üçte bir dolu |
| `olay/kr.yenisehir` | PARTİ 8 | Tek ordugâh var; karşı karşıya iki ordugâh olmalı |
| `portre/tip.alim.1` | PARTİ 8 | Yüz çok aşağıda (göz %41); kırpma düzeltemiyor |
| `portre/tip.hatun.2` | PARTİ 8 | Peçe geride, saç açıkta (tarif: saç örtülü) |
| `portre/tip.sirp.2` | PARTİ 8 | Zeminde büyük açık renkli düğüm motifi ve kafes şeridi |
| `portre/tip.turkmen_beyi.1` | PARTİ 8 | Zeminde sahte kufi yazı blokları; ışık sağdan |
| `portre/tip.yeniceri.2` | PARTİ 8 | Uzun börk yüzü aşağı itiyor (göz %43); kırpma düzeltemiyor |

## Fable'a sorular (tarih denetimi; karara katılmadı)

Denetçiler ölçüt listesi dışında kalan tarihî kuşkuları buraya yazdı. Yanıta göre görsel geçer kalır ya da sonraki partiye girer. Sıra: kişiler, tipler, olaylar.

- **`kisi.bayezid_i`** (geçti): I. Bayezid 1402'de esir düştüğünde yaklaşık 42-48 yaşındaydı (doğumu 1354-1360). Portre 60'larında birini gösteriyor; tarif 'yaşlı' diyor. Yıpranmış ama 40'larında bir yüz mü olmalı?
- **`kisi.candarli_ali`** (geçti): 15. yüzyıl başında bir vezir/âlim için bu hacimde geniş, yuvarlak beyaz sarık uygun mu?
- **`kisi.cuneyd`** (geçti): Kırmızı külahlı sarık ve omuza uzun sarkan sarık ucu (taylasan benzeri) 1400'lerde bir Aydın/Batı Anadolu beyi için uygun mu?
- **`kisi.ioannes7`** (PARTİ 7): Taç, açık ve Gotik kemerli silindirik bir bant taç. Geç Paleologos kamelaukion'una (kubbeli, pendilia sarkıtlı) benzemiyor ve loros yok. Bu taç ve giysi, 1402-1408 dönemindeki eş-imparator VII. Ioannes için kabul edilebilir mi?
- **`kisi.isfendiyar`** (geçti): İsfendiyar Bey 1439-40'a kadar hüküm sürdü. Oyun 1402-1413 yıllarını kapsıyor. Onu yaklaşık 70 yaşında, 'çok yaşlı' göstermek dönemle tutarlı mı?
- **`kisi.karamanoglu_mehmed`** (geçti): Kenarı işlemeli, sarıksız silindirik keçe börk (yaklaşık baş yüksekliğinde). Bu başlık 15. yüzyıl başında bir Karamanoğlu beyi için uygun mu, yoksa börk üstüne sarık mı beklenir?
- **`kisi.manuel2`** (geçti): Taç kubbe biçimli ve üstünde haç var, ama geç Paleologos taçlarındaki yanlardan sarkan inci pandantifler (pendilia/prependulia) yok. Örneğin Louvre'daki 1403-05 tarihli Manuel II minyatüründe bunlar var. Bu eksiklik kabul edilebilir mi?
- **`kisi.mehmed`** (geçti): Sarığın altından omuza dökülen gür, kıvırcık, açıkta saç 15. yüzyıl başı Osmanlı şehzadesi için uygun mu? Sarık yuvarlak, yumuşak, keçe külah gibi bir biçimde; bu da uygun mu?
- **`kisi.mehmed.yasli`** (geçti): Genç hâldeki soru burada da geçerli: sarık altından açıkta kalan gür, kıvırcık saç dönem için uygun mu?
- **`kisi.mihaloglu_mehmed`** (geçti): Bir akıncı beyi için sivri tolga ile örme zırh, altın şeritli lacivert kaftan uygun mu, yoksa börk ya da kalpak daha mı yerinde?
- **`kisi.mircea`** (geçti): Cozia freskinde Mircea taçlı, uzun saçlı ve Batı tarzı giysili gösteriliyor. Altın şeritli kürk kalpak 1400 dolayı Eflak voyvodası için uygun mu, yoksa taç mı tercih edilmeli?
- **`kisi.murad`** (geçti): Bir şehzadenin işlemeli takkenin altından açıkta kalan kıvırcık saçı ve dik yakalı, işlemeli safran kaftanı 1410'lar için uygun mu?
- **`kisi.mustafa`** (geçti): Sarığın tepesinden görünen kırmızı külah/börk 1400'ler Osmanlı şehzadesi için uygun mu, yoksa izleyiciye sonraki dönemin Kızılbaş tacını mı çağrıştırır?
- **`kisi.orhan`** (geçti): Sarıksız, altın işlemeli küçük takke (sarıksız başlık) 15. yy başında 14 yaşlarında bir şehzade için olası mı?
- **`kisi.sigismund`** (geçti): Kırmızı cübbenin dik, boynu saran yakası 1400'ler Macar kraliyet giysisine uygun mu? Kahverengi saç ve kısa sakal, Sigismund'un bilinen sarışın ve çatal sakallı ikonografisinden uzak; bu bilinçli bir uzaklaşma olarak kabul edilebilir mi?
- **`kisi.stefan`** (geçti): Sivri konik miğfer ile tam zincir başlık ve pelerin birleşimi daha çok 11-13. yüzyıl görünümü veriyor. 1400 dolayında bir Sırp despotu için bascinet ve plaka öğeler mi, yoksa despot tacı ve kaftanı mı daha doğru olur? 'Geç ortaçağ Balkan şövalye zırhı' tarifi bu hâliyle karşılanmış sayılır mı?
- **`kisi.suleyman`** (geçti): Ortadan kapanan dik yakalı ve altın şeritli kaftan, 15. yüzyıl başı Osmanlı kesiminden çok 19. yüzyıl oryantalist ya da şervani görünümünde; çapraz kapanan kaftan daha mı doğru olur? Sarığın altından omza dökülen uzun kıvırcık saç ile sakalsız, yalnız bıyıklı şehzade görünümü dönem için uygun mu?
- **`kisi.suleyman.yasli`** (PARTİ 8): Şehzadenin hükümdarlık iddiası döneminde (yaklaşık 1402-1411) tam sakal bırakması beklenir mi? Yaşlı hâlde sakalın uzunluğu ve biçimi buna göre mi belirlenmeli?
- **`kisi.timur`** (geçti): Lameller omuzluk yalnızca bir omuzda, öbür omuzda yalnızca kaftan ve kayış var; bu asimetrik zırh Timurlu dönem için olası mı? Ayrıca yüz tipi, Barlas Türk-Moğol kökenli Timur için uygun bir 'Orta Asyalı' tasvir sayılır mı?
- **`kisi.yakub2`** (geçti): Portre 60 yaş civarında bir bey gösteriyor. II. Yakub'un 1402-1413 arasındaki tahmini yaşı bu görünüme uyuyor mu? Sarık orta büyüklükte ve yuvarlak; dev kavuk değil, ama 'küçük sarık' tarifinden biraz büyük. Germiyan beyi için uygun mu?
- **`tip.alim.1`** (PARTİ 8): Dik yakalı, önü gizli patlı kahverengi cüppe kesimi 15. yüzyıl başı bir Anadolu âlimi için uygun mu?
- **`tip.alim.3`** (geçti): Dışa kıvrık açık yakalı iç gömlek 15. yüzyıl başı için uygun mu?
- **`tip.anadolu_beyi.1`** (geçti): Sarıksız keçe börk/başlık 15. yüzyıl başı bir Anadolu beyi için uygun mu?
- **`tip.anadolu_beyi.3`** (geçti): Sarıksız, nakışlı küçük takke 15. yüzyıl başı bir Anadolu beyi için uygun mu?
- **`tip.bizansli.1`** (geçti): Başı açık, işlemeli yakalı lacivert cübbeli saray adamı: geç Paleologos saray giyimi için başlık (skiadion vb.) gerekli mi, yoksa başı açık hali kabul edilebilir mi?
- **`tip.bizansli.2`** (geçti): İnci dizili beyaz takke Bizanslı yaşlı memur için uygun mu (geç Bizans skiadion/kalyptra yerine başka bir kültürün takkesi gibi okunabilir mi)?
- **`tip.bizansli.3`** (geçti): Kubbe biçimli, ortası haç madalyonlu miğfer ve zincir zırh 1400'ler Bizans askeri için uygun mu? Miğferdeki haçlı yuvarlak madalyon kabul edilebilir mi?
- **`tip.eflakli.2`** (geçti): Geniş yuvarlak kürk kalpak, içte açık renkli devrik yakalı gömlek/atkı ve Orta Asyalı izlenimi veren yüz hatları Eflaklı yaşlı boyar olarak okunuyor mu, yoksa Timurlu/bozkır tipine mi benziyor?
- **`tip.hatun.1`** (geçti): Kadının başında kırmızı taşlı, yüksek, altın bir taç var; altında kırmızı ve lacivert bantlı bir başlık. Bu biçim Bizans ya da Doğu Avrupa tacını andırıyor. 15. yüzyıl başında Türk-Anadolu soylu bir hatun için uygun bir başlık mı?
- **`tip.hatun.2`** (PARTİ 8): Peçe altında saçın önden açık görünmesi dönem için uygunsa karar 'gecer'e çevrilebilir. 15. yüzyıl başı Anadolu soylu kadını için kabul edilebilir mi?
- **`tip.komutan.1`** (geçti): Sivri miğferin altına sarılmış mavi-altın sarık bandı ve şerit şerit sarkan zincir perde, 1402-1413 arasının bir Osmanlı ya da beylik komutanı için uygun mu?
- **`tip.komutan.2`** (geçti): Komutanın başı açık ve saçı kısa, kıvırcık, oldukça modern bir kesim. Grok isteminde miğfer yok. 1402-1413 arasında başı açık bir Müslüman komutan portresi kabul edilebilir mi, yoksa börk, sarık ya da miğfer mi eklenmeli?
- **`tip.komutan.3`** (geçti): Kaftanın dik (mandarin) yakası, yakadaki kordon ilikli kapama ve kıvrık uçlu bıyık 19. yüzyıl askerî üniformasını andırıyor. 1402-1413 arasının bir komutanı için bu kesim kabul edilebilir mi?
- **`tip.sehzade_cocuk.1`** (geçti): Sarıksız, işlemeli mavi takke ve dik yakalı dar kaftan 15. yy başında bir Osmanlı çocuk şehzade için uygun mu?
- **`tip.sehzade_cocuk.3`** (geçti): Dik kenarlı, düz tepeli, silindir biçimli koyu işlemeli başlık (fes ya da kalpak benzeri) 15. yy başı Osmanlı şehzadesi için uygun mu, yoksa sonraki dönemi mi çağrıştırıyor?
- **`tip.seyh.1`** (geçti): Başlık sarık gibi sarılmış kalın yün/keçe bir sargı (istemde 'small cap'). 1400'lerde Anadolu'daki bir tarikat şeyhi için uygun mu, yoksa keçe külah/tac mı beklenir?
- **`tip.seyh.3`** (PARTİ 7): Şeyh cübbesinde altın işlemeli geniş yaka şeridi var. Zahit derviş/şeyh imgesiyle çelişir mi?
- **`tip.sirp.1`** (geçti): Tek parça, sivri tepeli, burunluğu olmayan miğfer ile zincir enselik ve yuvarlak tokalı pelerin 1400'lerin Sırp şövalyesi için uygun mu? Bu miğfer Rus/Kiev tipini, daha erken bir dönemi çağrıştırıyor; dönemin Balkan şövalyesinde basinet beklenebilir.
- **`tip.sirp.3`** (geçti): Zincir zırh üstüne giyilen, sırma şeritli kısa kollu tabard (Batı tarzı surcoat) 15. yy başı Sırp silahtarı için uygun mu?
- **`tip.timurlu.1`** (geçti): Miğferin alnından yüzün önüne ve yanlarına sarkan metal plaka saçağı 15. yüzyıl başı Timurlu miğferine uyuyor mu?
- **`tip.timurlu.2`** (geçti): Altın sırmalı, düz tepeli silindirik takke (bugünkü Özbek doppasına benziyor), 15. yüzyıl başı Timurlu soylusu için uygun mu, yoksa sarık veya kürk kenarlı başlık mı olmalı? Ayrıca 'zırh/başlık' tarifinde zırh yok; soylu varyantı için yalnız başlık yeterli mi?
- **`tip.timurlu.3`** (geçti): Avrupalı görünümlü yüz, Timurlu genç süvari tipi olarak kabul edilebilir mi (ordudaki Fars/Tacik unsuru), yoksa Orta Asyalı yüzle yeniden mi üretilmeli?
- **`tip.uc_beyi.2`** (geçti): Başı açık; uzun, geriye taranmış saç, kalın pala bıyık ve kürk yakalı brokar kaftanla bir 17-19. yüzyıl Macar/Leh soylusunu andırıyor. 1400'lerde başı açık Müslüman bir uç beyi ne kadar olası; başlık (börk/sarık) eklenmeli mi?
- **`tip.uc_beyi.3`** (PARTİ 7): Yuvarlak madenî kopçalı kukuletalı pelerin Batı Avrupa ortaçağ havası veriyor. 1402-1413 Rumeli uç beyi giyimi için uygun mu?
- **`tip.vezir.1`** (geçti): Sarık geniş ve yuvarlak, yaklaşık baş boyunda (dev kavuk değil). Fetret dönemi bir vezir için bu hacimde bir sarık uygun mu?
- **`tip.vezir.2`** (geçti): Sarık geniş ve yuvarlak, yaklaşık baş boyunda. Fetret dönemi vezir sarığı için bu hacim uygun mu?
- **`tip.yeniceri.1`** (geçti): Haç biçimli düz balçaklı, topuzlu, Avrupa tipi bir kılıç kabzası var; erken yeniçeri için uygun mu, yoksa kılıç mı olmalı? Ayrıca börk arka sarkıtması (yatırtma) olmayan düz silindir; erken ak börk için bu biçim yeterli mi?
- **`tip.yeniceri.2`** (PARTİ 8): 1402-1413 döneminde yeniçeri börkü arkaya sarkan yatırtmasız, ön kaşıklıksız düz uzun külah olarak çizilebilir mi? Bu biçim Mevlevi sikkesini andırıyor; tip için yatırtma eklenmeli mi?
- **`tip.yeniceri.3`** (geçti): Kenarı kıvrık, tüylü yumuşak beyaz takke 15. yy başı acemi/genç yeniçeri için kabul edilebilir bir börk biçimi mi, yoksa tip tutarlılığı için uzun ak börk mü şart? Börk altından görünen uzun kıvırcık saç dönemin yeniçerisi için uygun mu?
- **`genel.akin`** (PARTİ 8): Akın sahnesinde hedef köyün Macaristan/Hırvatistan gibi bir Latin Hristiyan bölgesi olması (sivri kuleli kilise) 1402-1413 akınları için kabul edilebilir mi, yoksa köy Balkan/Rum tipi (kubbeli kilise, düz damlı evler) mi olmalı?
- **`genel.av`** (PARTİ 8): Avcıların giysisi (geniş kenarlı şapka, beyaz gömlek yakası, Batı tarzı ceket) 'modern giysi' sayılıp çağ dışı (REDDET) mı işlenmeli?
- **`genel.cenaze`** (geçti): 15. yy başı Anadolu Müslüman cenazesinde siyah başlıklı uzun cüppeli tek sıra yas alayı uygun mu, yoksa gündelik giysili erkeklerin tabutu omuzlayarak taşıması mı gösterilmeli?
- **`genel.dugun`** (PARTİ 8): 1402-1413 Osmanlı/Anadolu Müslüman düğününde kadın-erkek karışık avlu töreni ve gelinin krem-beyaz elbise ile tül duvağı uygun mu? Gelin kırmızı duvak/renkli giysiyle, kadınlar ayrı mı gösterilmeli; yoksa sahne Balkan Hristiyan düğünü olarak mı okunmalı?
- **`genel.hasat`** (geçti): Arka plandaki köy (dik beşik çatılar, piramit külahlı kare taş kule) 15. yüzyıl başı Rumeli/Balkan köyü olarak kabul edilebilir mi, yoksa Orta Avrupa köyü mü sayılır? Orakçıların başlık ve kapüşonları Batı Avrupa köylüsü tipinde; bölge için sorun olur mu?
- **`genel.kis`** (geçti): Köy evleri çok pencereli, iki katlı, düzenli Osmanlı-Balkan konak tipinde (Safranbolu benzeri). Bu ev tipi 1402-1413 için fazla geç mi (18-19. yy) görünüyor?
- **`genel.kusatma`** (PARTİ 8): Ön plandaki atlılar Batı tipi tam plaka zırh ve bascinet/sallet benzeri miğferlerle çizilmiş, sancaklar kırmızı/koyu. Bunlar Osmanlı kuşatma ordusu olarak kabul edilebilir mi? Konik külahlı kuleleri olan bir sur 1402-1413 Rumeli/Bizans kuşatması için savunulabilir mi?
- **`genel.liman`** (geçti): Gemiler kadırgadan çok Viking tipi bindirme gövdeli, kıvrık ve yüksek pruvalı teknelere benziyor (latin yelkenli ve kürekli). 15. yy başı Ege/Karadeniz kadırgası olarak kabul edilebilir mi? Büyük gemi direğindeki mavi zemin üstündeki sarı haç/yıldız benzeri bayrak simgesi kimin bayrağı sayılır?
- **`genel.medrese`** (geçti): Revak sütunlarında klasik (Korint benzeri) başlıklar var. 15. yy başı Anadolu medresesinde devşirme malzeme olarak kabul edilebilir mi?
- **`genel.pazar`** (geçti): Bazı figürlerde fese benzeyen kırmızı başlıklar var (sağ ön planda ve sırada). Bunlar dönem için kırmızı börk/külah sayılabilir mi? Arka plandaki ince kalem tipi minare 1402-1413 için uygun mu?
- **`genel.salgin`** (geçti): Avlu kare çan kulesi (kampanil), sivri kemerli revak ve servilerle İtalyan/Latin manastırı görünümünde. Salgın sahnesi için Bizans ya da Latin Ege bağlamında kabul edilebilir mi, yoksa Anadolu-Osmanlı mimarisi mi istenmeli?
- **`kr.ankara_savasi`** (geçti): Sancaklar lacivert zemin üzerinde altın, zambak ya da arma benzeri amblemler taşıyor; bu Osmanlı veya Timurlu ordusu için uygun mu? Filler üzerindeki taçlı biniciler Timurlu fil birliği için kabul edilebilir mi?
- **`kr.bursa_yagmasi`** (geçti): Şehirde çok sayıda ince kalem minare ve büyük merkezi kubbeler var; görüntü 16. yüzyıl sonrası klasik Osmanlı ya da Kudüs/Levant siluetini andırıyor (düz damlı taş evler, kurak zeytinlik tepeler). 1402 Bursası (Uludağ eteğinde, yeşil çevreli) için kabul edilebilir mi?
- **`kr.gelibolu_antlasmasi`** (geçti): Gemi yelkenindeki hilal (Osmanlı gemisi için hilal simgesi 1403 Gelibolu Antlaşması döneminde uygun mu?) ve elçilerin Rönesans tipi siyah bere/cübbeleri dönem için doğru mu? Ayrıca gemi tipi (karaka benzeri) kadırga yerine kabul edilebilir mi?
- **`kr.incegiz`** (geçti): Önde atlının başındaki geniş kenarlı demir başlık (Batı tipi 'chapel de fer') Osmanlı/Anadolu kuvvetleri için uygun mu, yoksa Bizans/Batı birliği gibi mi okunur?
- **`kr.isa_olumu`** (geçti): Kapı solundaki asılı fener metal kafesli, cam panelli bir fener (Mağrip tipi). Cam şişeli gaz lambası değil, mum/kandil feneri gibi; 15. yy başı Anadolu için bu tip camlı duvar feneri uygun mu?
- **`kr.istanbul_kusatmasi_1411`** (geçti): Surlar tek sıra, kare burçlu düz bir duvar olarak çizilmiş; İstanbul kara surlarının çift sur + hendek yapısı yok. Bu sadeleştirme kabul edilebilir mi?
- **`kr.kosmidion`** (PARTİ 8): Süvariler Batı tipi plaka zırh ve şapkamsı miğferlerle, mavi flamalı mızraklarla çizilmiş. 1410 Kosmidion çarpışmasındaki Osmanlı süvarileri için bu görünüm kabul edilebilir mi?
- **`kr.musa_culus`** (PARTİ 8): Arka plandaki şehir siluetinde büyük merkezi kubbeli cami ve ince kalem minareler var, klasik 16. yy Osmanlı cami silueti gibi. 1411 Edirne'si için uygun mu?
- **`kr.son_gecis`** (PARTİ 8): 1400'lerin başında Bizans kadırgası nasıl görünmeli (latin yelken mi, kare yelken mi)? Yelkendeki altın uçları genişleyen haç (cross pattée) Bizans gemisi için uygun bir simge mi?
- **`kr.suleyman_rumeliye_gecer`** (geçti): Gemi flamasındaki hilal ve sağdaki büyük lacivert sancaktaki altın arma benzeri simge, 1400'lerin başındaki Osmanlı (Süleyman Çelebi) donanması ve sancağı için uygun mu?
- **`kr.timur_yarliklari`** (PARTİ 8): Hükümdarın sarığındaki siyah tüylü sorguç Timur dönemi (1402) için uygun mu?
- **`kr.ulubat`** (geçti): Ulubat'taki iki Osmanlı şehzade ordusu için çanak miğferli, cüppeli, Avrupa armalı sancaklı asker görünümü kabul edilebilir mi?
- **`kr.yenisehir`** (PARTİ 8): Sancaklardaki zambak (fleur-de-lis) armaları ve uçlu tepelikli Avrupa tipi köşk çadırlar, Yenişehir'deki Osmanlı şehzade ordugâhları için uygun mu, yoksa bu armalar kaldırılmalı mı?
- **`kapak`** (PARTİ 7): 1402'de Süleyman, İsa ve Musa yetişkindi, Mehmed 13-16 yaşlarındaydı. Dördünün de sakalsız genç gösterilmesi uygun mu? Yetişkin şehzadeler sakallı mı çizilmeli? Ayrıca sade ahşap bir taht erken Osmanlı (Bursa dönemi) için yerinde bir sadelik mi, yoksa minderli ve sekili bir taht mı beklenmeli?
- **`og`** (PARTİ 7): Taht minderinde ve arkadaki perdede tekrarlanan desen zambak (fleur-de-lis) biçiminde; Avrupa hanedan simgesi gibi okunuyor, Osmanlı bağlamına uygun mu? Sarıklardaki siyah sorguç tüyleri 1402-1413 şehzadeleri için yerinde mi, yoksa daha geç bir döneme mi ait?
