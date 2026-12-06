# FETRET · Grok ham görsel denetimi

Kaynak: PR #367 (`assets/fetret-gorseller`, `public/games/fetret/varlik/ham/`), batch 1-34 ve iki düzeltme commit'i: `ce4cc5a3` (PARTİ 7, 10 dosya aynı adla) ve `ffc02ebc` (PARTİ 8'in ilk üç olayı ve `og.png`). Üretim tarihi 2026-12-04. PR #367 birleşmez: `public/` altı canlıda herkese açık servis edilir, ham dosyalar yayına girmez. Bu denetim ham dalı yalnız okudu; o dala commit atılmadı. PR #379'daki ikinci ham parti (`varlik/ham2/`: menü, sahne ve son görselleri) ayrı bölümde: "PARTİ 9 denetimi".

Yöntem:

- **1. tur (batch 1-34).** Her görsele bir denetçi ajan baktı (800 px genel görünüm ve dört köşenin tam çözünürlüklü kırpımı). İşaretlenen her sorunu ikinci, şüpheci bir ajan özgün dosyada yeniden doğruladı; yalnız doğrulanan sorunlar karara girdi.
- **2. tur (PARTİ 7 ve `ffc02ebc`, 14 dosya).** Her görsele iki ayrı denetçi tam çözünürlükte baktı: biri teknik (çerçeve, leke, harfe benzeyen işaret, yapay hata, ışık, göz çizgisi), biri dönem (çağ dışı mimari ve giysi: Çin, Gotik, Kuzey Avrupa). Her ikisi önceki sorunun gidip gitmediğini ayrıca yazdı. Denetçiler ayrıştığında kırpımlara ben baktım ve karar verdim (aşağıda).

Tarihî doğruluk kuşkuları karara katılmadı, Fable'a soru olarak ayrıldı (aşağıda). Kararların makine okunur hâli: `denetim.json`. Kontak sayfaları: `kontak/` (rozetler `denetim.json`'dan).

| Tür | Geçti (dönüştürüldü) | PARTİ 8 (gidecek) | Fable bekliyor | Kullanılmaz | Toplam |
|---|---:|---:|---:|---:|---:|
| portre | 75 | 3 | 0 | 0 | 78 |
| olay | 31 | 14 | 1 | 0 | 46 |
| kapak | 0 | 1 | 0 | 1 | 2 |
| **toplam** | **106** | **18** | **1** | **1** | **126** |

Portre satırı PARTİ 8 portre denetiminden sonradır (aşağıda): 6 portre geçti, 3 portre sonraki partiye gidiyor.

## 2. tur: PARTİ 7 ve ffc02ebc sonuçları

| Dosya | Önceki sorun | Gitti mi | Yeni ya da kalan sorun | Karar |
|---|---|---|---|---|
| `portre/kisi.ioannes7` | 1. turda geçti; PARTİ 7'de yeniden istendi (`DOKUM.json` istemi: harfe benzer işareti olmayan soyut geometrik zemin) | evet (zemin temiz) | Taçta Gotik sivri kemerli nişler ve figürler | PARTİ 8 |
| `portre/tip.eflakli.1` | PARTİ 7: yırtık parşömen kenarı | evet | Yok (küçük: göz %36,8, zemin gri-yeşil) | geçti, dönüştürüldü |
| `portre/tip.seyh.3` | PARTİ 7: zeminde altın leke | evet | Yakada sahte Arapça yazı; zeminde çatlak ağı | PARTİ 8 |
| `portre/tip.uc_beyi.3` | PARTİ 7: yırtık parşömen kenarı | evet | Yok (küçük: zemin koyu) | geçti, dönüştürüldü |
| `olay/genel.elci` | PARTİ 7: Çin saray mimarisi | evet | Yok (küçük: gökyüzü altın benekli, at bacakları) | geçti, dönüştürüldü |
| `olay/genel.isyan` | PARTİ 7: fachwerk ve Gotik kilise | evet | Yok (küçük: sol üçte birde kalabalığın ucu) | geçti, dönüştürüldü |
| `olay/genel.kitlik` | PARTİ 7: fachwerk ve sivri külahlı kilise | evet | Yok (küçük: sol üçte bir kenarında küçük yolcu, çatıda anlamsız nesne, camlı pencere) | geçti, dönüştürüldü |
| `olay/genel.yangin` | PARTİ 7: fachwerk ve Gotik kule | kısmen (fachwerk gitti; kule dumanda siluet olarak kaldı) | Camlı fener (yeni); dumanda haçlı, sivri kuleli siluet | PARTİ 8 |
| `olay/kr.ali_pasa_olumu` | PARTİ 7: Gotik manastır avlusu, türbe yok | evet | Yok (küçük: frizde büyütmede sahte yazı izlenimi) | geçti, dönüştürüldü |
| `olay/genel.hazine` | PARTİ 8 (ilk üç): cam lamba, Gotik tonoz, Rönesans giysisi | evet | Yok (küçük: yüksek masa, damaska örtü) | geçti, dönüştürüldü |
| `olay/kr.mehmed_edirne_culus` | PARTİ 8 (ilk üç): Avrupa kralı (taç, kakım, arma) | evet | Yok (küçük: Korint başlıklı revak, zeminde leke) | geçti, dönüştürüldü |
| `olay/kr.musa_culus` | PARTİ 8 (ilk üç): sol üçte birde yüzler | evet | Siluette merkezi kubbeli cami ve iki şerefeli minare | Fable bekliyor |
| `kapak/kapak` | PARTİ 7: dört şehzade aynı yüz; kaba ahşap taht | kısmen (taht düzeldi; yüzler hâlâ aynı) | Kaidede harfe benzeyen kakma (yeni) | PARTİ 8 |
| `kapak/og` | PARTİ 7: ayrı kompozisyon, barok taht | dosya kapakla aynı | — | Kullanılmaz |

Denetçilerin ayrıştığı üç dosya:

- **`kisi.ioannes7`.** Teknik denetçi geçirdi, dönem denetçisi PARTİ 8 dedi. Taç bandındaki sivri kemerli nişler Gotik kuyumcu işi; Gotik sivri kemer ev kuralıyla yasak, bu yüzden PARTİ 8. Taçın doğru biçimi tarih sorusu, Fable'da.
- **`genel.kitlik`.** Dönem denetçisi sol üçte birdeki yolcu yüzünden PARTİ 8 dedi, teknik denetçi geçirdi. Yolcu küçük (yaklaşık 170 px, görsel yüksekliğinin altıda biri), sahnenin konusu değil ve sol üçte birin sağ kenarında duruyor; sol üçte birin geri kalanı gökyüzü ve tarla. `genel.isyan`'daki kalabalık ucu gibi küçük not sayıldı (`genel.dugun`'da ise sol üçte bir yüzlerle dolu, o PARTİ 8'de). Ayrıca `05-ui-kilavuzu.md` olay penceresinde görseli üst bant olarak kullanır; metin görselin üstüne gelmez.
- **`kr.ali_pasa_olumu`.** Teknik denetçi saçak altındaki frizi sahte yazı saydı, dönem denetçisi geçirdi. Friz 1:1'de ve oyun boyunda (1280 px) süs bandı olarak okunuyor; yazı izlenimi yalnız 2-3 kat büyütmede. Geçti, not düşüldü.

`kr.musa_culus`: iki denetçi de arka plandaki camiyi çağ dışı buldu. Bu bir tarih yargısı, karar Fable'ın; onaylarsa aşağıdaki koşullu madde PARTİ 8'e eklenir. `kapak/og.png` bu turda `kapak.png` ile bayt bayt aynı (sha256 `427fcc80…`); og görseli kapaktan kırpılır, bu dosya kullanılmaz.

## Ham klasör ile dönüştürülmüş set

Sayım betikle yapıldı (ham dalın son hâli `06a7785f`, `public/games/fetret/varlik/ham/`; PARTİ 8 portreleri dahil).

| | portre | olay | kapak | doku | simge | toplam |
|---|---:|---:|---:|---:|---:|---:|
| Ham dosya | 78 | 46 | 2 | 8 | 21 | 155 |
| Dönüştürülen kimlik | 75 | 31 | 0 | — | — | 106 |
| Dönüştürülen dosya | 225 (×3 boy) | 62 (×2 boy) | 0 | — | — | 287 |
| Hamda olup dönüştürülmeyen | 3 | 15 | 2 | 8 | 21 | 49 |
| Dönüştürülüp hamda olmayan (fazla) | 0 | 0 | 0 | — | — | 0 |

- Dönüştürülmeyen 20 boyalı görselin her birinin nedeni aşağıdaki tabloda. `doku/` ve `simge/` bilerek dönüştürülmedi: oyun kendi çizdiğimiz açık lisanslı sancak ve dokuları kullanır (karşılaştırma: `kontak/sancaklar.png`, `kontak/doku-sus.png`, `secim.json`).
- Geçip dönüştürülmeyen: 0. Geçmeyip dönüştürülen: 0. Eksik boy: 0.
- `gorsel-kaynak.json` 287 dosyayı sayar; her birinin `kaynakSha256` değeri ham dosyanın bugünkü hâliyle aynı (üzerine yazılmış eski bir hamdan üretilmiş dosya yok).
- Fable'ın #385 eşleme tablosunda "#374'te yok" denen 9 ham dosya (`kisi.evrenos`, `kisi.ioannes7`, `kisi.suleyman.yasli`, `tip.alim.1`, `tip.hatun.2`, `tip.seyh.3`, `tip.sirp.2`, `tip.turkmen_beyi.1`, `tip.yeniceri.2`) yukarıdaki 9 dönüştürülmeyen portredir. Dokuzu da PARTİ 8'de; nedenleri "Dönüştürülmeyenler ve nedenleri" tablosunda. Grok dokuzunu `06a7785f`'te yeniledi: 6'sı geçti ve dönüştürüldü; `tip.alim.1`, `tip.sirp.2` ve `tip.yeniceri.2` sonraki partiye gidiyor ("PARTİ 8 portre denetimi").
- `DOKUM.json`: 156 kayıt, 155 görsel ve `LISANS.md`. Diskte olup dökümde olmayan dosya yok, dökümde olup diskte olmayan dosya yok, tekrarlanan kayıt yok.

## Portre kırpması (3:4 → 4:5)

Ham portreler 1200x1600 (3:4), oyun 4:5 istiyor: 1200x1500'lük bir pencere kesilir. Pencerenin yeri her portre için `scripts/fetret-portre-kirpma.json` dosyasındadır: göz çizgisi çıktının üçte birine olabildiğince yakın tutulur ve baş üstü (taç, börk, kavuk) kesilmez. Göz çizgisi OpenCV yüz ve göz bulucusuyla ölçüldü, dördü kontrol sayfasında gözle düzeltildi (`elle: true`). Dönüştürülen 69 portrede göz çizgisi çıktının %27-%37 yüksekliğinde; en yükseği `tip.eflakli.1` (%36,8, pencere alta dayalı). Kırpmanın düzeltemediği iki portre (`tip.alim.1` %41, `tip.yeniceri.2` %43) PARTİ 8'de.

## PARTİ 8 (Grok'a olduğu gibi yapıştırılacak metin)

Bu metin önceki PARTİ 8 metninin yerine geçer. Önceki listeden `genel.hazine` ve `kr.mehmed_edirne_culus` düştü (`ffc02ebc` ile geçtiler), `kr.musa_culus` Fable'ı bekliyor. Eklenenler: `kisi.ioannes7`, `tip.seyh.3`, `genel.yangin`, `kapak`.

```text
PARTİ 8 — 24 görsel yeniden üretilecek. Aynı dosya adıyla, aynı klasöre yaz; DOKUM.json'da parti: 8.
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
2. portre/kisi.ioannes7.png
   Düzelt: Aynı kişi, yüz, yaş, giysi, ışık ve lacivert zemin. Yalnız taç değişsin: taç bandı düz altın; üstünde yalnız değerli taş ve inci dizisi.
   OLMAMALI: Taçta sivri (Gotik) kemer ya da kemer dizisi; nişler; nişlerde küçük aziz figürleri; oyma kafes; Batı Avrupa kral tacı.
3. portre/kisi.suleyman.yasli.png
   Düzelt: kisi.suleyman ile aynı kişi, 10 yıl daha yaşlı: şakaklarda kırlaşma, göz kenarında kırışık, belirgin yanak-ağız çizgisi, daha dolgun sakal.
   OLMAMALI: Genç hâlin aynısına yalnız kısa sakal eklenmiş görüntü.
4. portre/tip.alim.1.png
   Düzelt: Baş daha yukarıda: göz hizası üstten yaklaşık %32, kavuk tepesinin üstünde %8-10 boşluk.
   OLMAMALI: Yüzün kadrajın ortasına düşmesi (şu an göz hizası %41).
5. portre/tip.hatun.2.png
   Düzelt: Saçlar başörtüsü ve peçeyle tamamen örtülü; alın ve şakaklar dahil.
   OLMAMALI: Başın arkasına itilmiş peçe; alında, şakakta ya da kulak üstünde açıkta saç.
6. portre/tip.seyh.3.png
   Düzelt: Aynı şeyh, yüz, sarık, cübbe ve ışık. Yaka şeritleri düz kumaş ya da yalnız basit geometrik örgü. Zemin pürüzsüz koyu lacivert #16324A, çok hafif geometrik tezhip.
   OLMAMALI: Yakada ya da kumaşta yazıya, harfe, Arapça ya da kufi yazıya benzeyen her işleme; zeminde çatlak ağı.
7. portre/tip.sirp.2.png
   Düzelt: Sade koyu lacivert zemin, çok hafif tezhip.
   OLMAMALI: Büyük, açık renkli düğüm ya da baklava motifleri; kenarda dikey kafes şeridi.
8. portre/tip.turkmen_beyi.1.png
   Düzelt: Zeminde yalnız çok hafif geometrik tezhip. Ana ışık izleyiciye göre sol üstten.
   OLMAMALI: Yazıya, harfe ya da kufi bloklara benzeyen her desen; sağdan gelen ana ışık.
9. portre/tip.yeniceri.2.png
   Düzelt: Göz hizası üstten %30-34. Uzun beyaz börk kadraja sığsın, tepesinin üstünde boşluk kalsın (gerekirse figür biraz küçülsün).
   OLMAMALI: Yüzün kadrajın ortasında olması (şu an göz hizası %43).
10. olay/genel.akin.png
   Düzelt: Akıncılar bir Rumeli köyüne yaklaşıyor. Köy Balkan köyü: alçak taş ve kerpiç evler, kiremit çatılar.
   OLMAMALI: Sivri külahlı çan kulesi; dik beşik çatılı Orta Avrupa evleri.
11. olay/genel.av.png
   Düzelt: Avcılar Anadolu-Rumeli giysisinde: kaftan, sarık ya da börk; doğan ve tazı.
   OLMAMALI: Geniş kenarlı şapka, bere, önü düğmeli ceket, beyaz gömlek yakası.
12. olay/genel.casus.png
   Düzelt: Gece, Doğu Akdeniz şehrinde dar sokak: ahşap çıkmalı evler ya da taş duvar, kandil ışığı.
   OLMAMALI: Camlı sokak feneri; Gotik sivri kemerli kapı; Kuzey Avrupa taş evleri ve bacalar.
13. olay/genel.dugun.png
   Düzelt: Aynı sahne, kalabalık sağdaki üçte ikide; sol üçte bir boş avlu ya da duvar.
   OLMAMALI: Sol üçte birde yüzü görünen figür.
14. olay/genel.kusatma.png
   Düzelt: Kuşatılan kale Anadolu-Balkan kalesi: düz bitişli burçlar, dendanlı surlar. Komuta grubu sağda ya da uzakta.
   OLMAMALI: Sivri külahlı kuleler, çan kuleleri; sol üçte birde figür.
15. olay/genel.yangin.png
   Düzelt: Aynı gece yangını (kiremit çatılar, kalabalık, duman, uzakta minare). Işık yalnız yangından ve meşaleden. Dumanın içinde yalnız alçak çatılar ve kubbe. Öndeki iki su taşıyıcı sağdaki üçte ikide.
   OLMAMALI: Camlı fener ya da demir kollu duvar feneri; dumanın içinde sivri kule, haç ya da kilise silueti; sol üçte birde figür; siperli şapka ya da kasket.
16. olay/kr.edirne_1410.png
   Düzelt: Rumeli'de, nehir kıyısında bir Osmanlı şehri; süvari çarpışması uzakta, toz içinde.
   OLMAMALI: Gotik kilise, yarı ahşap (fachwerk) ev, Orta Avrupa kasabası görünümü.
17. olay/kr.ittifak_1413.png
   Düzelt: Farklı sancaklı Anadolu beyleri: sarık ya da börk, kaftan.
   OLMAMALI: Yuvarlak bere; kürk yakalı İtalyan cüppesi; sarıksız, börksüz beyler.
18. olay/kr.kosmidion.png
   Düzelt: Surların ardında İstanbul silueti: kubbeler ve kalın, kare kuleler.
   OLMAMALI: İnce sivri Gotik kuleler; çan kulesi.
19. olay/kr.mehmed_bursaya_girer.png
   Düzelt: Şehzade ve sancaklar sağdaki üçte ikide; sol üçte bir boş yol (sahneyi aynada çevirmek yeter).
   OLMAMALI: Sol üçte birde atlı, sancaktar ya da yaya.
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
24. kapak/kapak.png
   Düzelt: 1792x1008 (16:9). Aynı kompozisyon: lacivert duvar, alçak minderli seki, dört şehzade. Dört şehzade dört AYRI kişi: yüz biçimi, burun, kaş, sakal ve yaş izlenimi açıkça farklı; her biri kendi portresindeki kişiye benzesin (kisi.suleyman, kisi.isa, kisi.musa, kisi.mehmed); duruşları ve el hareketleri farklı. Seki kaidesi düz ya da yalnız basit geometrik kakma. Alt üçte bir sakin: ayaklar ve kaide bu alanın üstünde.
   OLMAMALI: Aynı yüzün dört kopyası; kaidede ya da herhangi bir şeritte harfe benzeyen işaret; yazı.

Not: kapak/og.png artık gerekmiyor; og görseli kapaktan kırpılıyor.
```

Grok'a gitmeyen iki not:

- `kisi.ioannes7` maddesi yalnız Gotik kemerleri kaldırıyor. Taçın biçimi Fable'ın yanıtını bekliyor; yanıt gelirse maddeye eklenir.
- `kapak` maddesindeki yaş ve sakal farkı portrelerle tutarlılık içindir. Fable'ın yaş ve sakal yanıtı gelirse madde ona göre düzeltilir.

### Fable onaylarsa eklenecek madde

```text
25. olay/kr.musa_culus.png
   Düzelt: Aynı cülus sahnesi (alçak divan, sarıklı saray adamları sağda, düz sancaklar, sol üçte bir sakin). Arka plandaki şehir silueti Fable'ın tarifine göre; tarif yoksa siluet yerine yalnız tepeler ve gökyüzü.
   OLMAMALI: Büyük merkezi kubbeli cami; iki ya da daha çok şerefeli ince kalem minare.
```

## Dönüştürülmeyenler ve nedenleri

| Dosya | Durum | Neden |
|---|---|---|
| `portre/tip.alim.1` | Sonraki parti | PARTİ 8'den sonra da göz çok aşağıda (%45); zeminde belirgin çatlak ağı |
| `portre/tip.sirp.2` | Sonraki parti | PARTİ 8'de zemin düzeldi ama istenmeyen bir miğfer eklendi (tarif: başı açık yaşlı soylu) |
| `portre/tip.yeniceri.2` | Sonraki parti | PARTİ 8'den sonra da göz çok aşağıda (%46); uzun börk yüzü aşağı itiyor |
| `olay/genel.akin` | PARTİ 8 | Köy Orta Avrupa köyü: sivri çan kulesi |
| `olay/genel.av` | PARTİ 8 | Avcılar Batı Avrupa giysili (geniş şapka, düğmeli ceket) |
| `olay/genel.casus` | PARTİ 8 | Camlı sokak feneri; Gotik Avrupa sokağı |
| `olay/genel.dugun` | PARTİ 8 | Sol üçte birde yüzler (metin kutusu üstüne gelir) |
| `olay/genel.kusatma` | PARTİ 8 | Sol üçte birde komuta grubu; Batı Avrupa kalesi |
| `olay/genel.yangin` | PARTİ 8 | Demir kol üstünde camlı fener (yasak), sol üçte birde parlak odak; dumanın içinde sivri kuleli, haçlı bir kilise silueti (eski Gotik kulenin kalıntısı) |
| `olay/kr.edirne_1410` | PARTİ 8 | Kasaba Orta Avrupa Gotik kasabası |
| `olay/kr.ittifak_1413` | PARTİ 8 | Beyler İtalyan tüccar gibi giyinmiş; sarık/börk yok |
| `olay/kr.kosmidion` | PARTİ 8 | Şehir siluetinde Gotik sivri kuleler |
| `olay/kr.mehmed_bursaya_girer` | PARTİ 8 | Ana konu (atlı şehzade, sancaklar) sol üçte birde |
| `olay/kr.musa_culus` | Fable bekliyor | Arka plandaki siluette büyük merkezi kubbeli cami ve iki şerefeli ince kalem minare; iki denetçi de çağ dışı buldu. Bu bir tarih yargısı: karar Fable'ın. |
| `olay/kr.son_gecis` | PARTİ 8 | Gemiler Kuzey Avrupa uzun gemisi; kadırga olmalı |
| `olay/kr.suleyman_olumu` | PARTİ 8 | Arkada fachwerk evli Kuzey Avrupa kasabası |
| `olay/kr.timur_yarliklari` | PARTİ 8 | Cam şişeli lambalar ve fener; sol üçte bir dolu |
| `olay/kr.yenisehir` | PARTİ 8 | Tek ordugâh var; karşı karşıya iki ordugâh olmalı |
| `kapak/kapak` | PARTİ 8 | Dört şehzade hâlâ aynı yüz (yalnız giysi rengi farklı); taht kaidesindeki kakma bantlarda harfe benzeyen işaretler, başlık alanının içinde |
| `kapak/og` | Kullanılmaz | kapak.png ile bayt bayt aynı dosya; og görseli (1200x630) kapaktan kırpılır |

## PARTİ 9 denetimi (PR #379, `varlik/ham2/`)

Kaynak: `assets/fetret-gorseller-2` dalı, commit `4497f982`, `public/games/fetret/varlik/ham2/`: 17 görsel (1792x1008) ve `DOKUM.json` (17 kayıt, hepsi `parti: 9`, Grok Imagine, 2026-12-04). Ham dal yalnız okundu; o dala commit atılmadı. PR #379 birleşmez (ham dosyalar yayına girmez).

Yöntem: tek geçiş, ajan yok. Her görsele 900 px genel görünümde, dört köşenin ve şüpheli bölgelerin tam çözünürlüklü kırpımında bakıldı. Ölçüt öncekiyle aynı: yazı ve harfe benzeyen işaret, çerçeve, leke, çağ dışı mimari (Çin, Gotik, Kuzey Avrupa). Tarih kuşkusu karara katılmadı, Fable'a soru olarak ayrıldı. Kontak sayfası (kararlar rozetli): `kontak/parti9.jpg`.

| Tür | Geçti (dönüştürüldü) | PARTİ 10 (gidecek) | Fable bekliyor | Toplam |
|---|---:|---:|---:|---:|
| menu | 1 | 0 | 0 | 1 |
| sahne | 1 | 2 | 1 | 4 |
| son | 10 | 2 | 0 | 12 |
| **toplam** | **12** | **4** | **1** | **17** |

| Dosya | Karar | Neden ya da not |
|---|---|---|
| `menu.arkaplan` | geçti | Parşömen ve haritada yazı yok; mühürde yalnız kabartma desen; kamış kalem |
| `sahne.isa_bursa` | Fable bekliyor | Şehrin ortasında büyük merkezi kubbeli cami ve ince minare (`kr.musa_culus` ile aynı soru) |
| `sahne.mehmed_amasya` | PARTİ 10 | İstemdeki nehir yerine fiyort gibi geniş göl; mavi sancak direğe gerilmiş bez olarak çizilmiş |
| `sahne.musa_germiyan` | geçti | Küçük: tepedeki kasabada ince bir minare |
| `sahne.suleyman_edirne` | PARTİ 10 | Şehir siluetinde soğan kubbeler ve sivri külahlı kuleler (Rus ya da Kuzey Avrupa manastırı görünümü) |
| `son.isa.fetret` | geçti | Küçük: revakta Korint benzeri sütun başlıkları (`genel.medrese`, `kr.mehmed_edirne_culus` ile aynı) |
| `son.isa.taht` | geçti | — |
| `son.isa.yas` | geçti | — |
| `son.mehmed.fetret` | geçti | Sancak askısı ip ve kanca (haç değil) |
| `son.mehmed.taht` | geçti | Küçük: dilimli niş (İslam mimarisi, Gotik değil); üst duvarda yalnız büyütmede seçilen çizikler |
| `son.mehmed.yas` | geçti | — |
| `son.musa.fetret` | PARTİ 10 | Sağ üstte Gotik kaburgalı tonoz; kaburgalar konsolda toplanıyor |
| `son.musa.taht` | PARTİ 10 | Kemerlerin üstünde yukarı yayılan kaburgalar (Gotik kaburgalı tonoz) |
| `son.musa.yas` | geçti | — |
| `son.suleyman.fetret` | geçti | — |
| `son.suleyman.taht` | geçti | — |
| `son.suleyman.yas` | geçti | — |

Dönüşüm: geçen 12 görsel olay kuralıyla (16:9, 1280x720 ≤ 180 KB ve `@sm` 640x360) `varlik/menu/`, `varlik/sahne/`, `varlik/son/` altına yazıldı: 24 dosya, en büyüğü 179 530 bayt. Kaynak, SHA-256 ve kalite `varlik/gorsel-kaynak.json`'da (`ham2/<dosya>`). Geçip dönüştürülmeyen: 0. Geçmeyip dönüştürülen: 0.

## PARTİ 10 (Grok'a olduğu gibi yapıştırılacak metin)

```text
PARTİ 10 — 4 görsel yeniden üretilecek. Aynı dosya adıyla ham2/ klasörüne yaz; DOKUM.json'da parti: 10.
Değişmeyen kurallar: yazı, harf, imza, filigran, çerçeve, yırtık kâğıt kenarı YOK. Boyalı, mat, kâğıt dokulu yarı
gerçekçi resim, 1792x1008 (16:9). Dünya: 15. yüzyıl başı Anadolu ve Rumeli.
Hiçbirinde OLMAMALI: Gotik kaburgalı tonoz, sivri kemer dizisi ya da sivri külahlı kule; soğan kubbe; çan kulesi;
Kuzey Avrupa manzarası (fiyort); cam şişeli lamba; Batı Avrupa giysisi.

1. sahne.suleyman_edirne.png
   Düzelt: Aynı kompozisyon: sol önde nehir, taş kemerli köprü, ortada surlu şehir, sağda uzakta kırmızı ordugâh,
   bahar sabahı. Şehir silueti alçak: sur, kare burçlar, kiremit damlı alçak evler, servi ve kavaklar.
   OLMAMALI: Soğan kubbe; sivri külahlı ya da çan kulesi gibi kule; manastır silueti.
2. sahne.mehmed_amasya.png
   Düzelt: Kayalık dağın tepesinde kale; dibinde DAR bir vadide akan nehir; nehir kıyısında taş ve ahşap evler;
   mavi sancak bir direğin ucunda dalgalanıyor.
   OLMAMALI: Göl ya da fiyort gibi geniş su; direğe gerilmiş çadır bezi.
3. son.musa.fetret.png
   Düzelt: Aynı sahne: boş alçak sedir, duvarda yeşil ve altın sancak, sağda dört sarıklı saray adamı.
   Tavan düz ahşap kirişli ya da sade, süssüz beşik tonoz.
   OLMAMALI: Kaburgalı (Gotik) tonoz; köşede kaburgaların toplandığı konsol.
4. son.musa.taht.png
   Düzelt: Aynı kişi, yeşil kaftan, sedir, halı ve ışık. Kemerler sade, düz yüzeyli; tavan düz ya da sade kubbe.
   OLMAMALI: Kemerlerin üstünde yukarı yayılan kaburgalar; kaburgalı tonoz; katedral iç mekânı.
```

### Fable onaylarsa PARTİ 10'a eklenecek madde

```text
5. sahne.isa_bursa.png
   Düzelt: Aynı kompozisyon: Uludağ eteğinde yeşil vadi, çiçekli ağaçlar, surlu şehir. Şehir siluetindeki dinî
   yapılar Fable'ın tarifine göre; tarif yoksa yalnız sur, burçlar ve alçak kiremit damlı evler.
   OLMAMALI: Büyük merkezi kubbeli cami; ince kalem minare.
```

## PARTİ 10 denetimi (PR #379, `836ef7d6`)

Kaynak: `assets/fetret-gorseller-2` dalı, commit `836ef7d6`: PARTİ 9'da kalan dört görsel ve Fable sorusundaki
`sahne.isa_bursa`, aynı adla `varlik/ham2/` içinde (1792x1008, `DOKUM.json`'da `parti: 10`, 2026-12-06). Ham dal yalnız
okundu. Yöntem PARTİ 9'la aynı: tek geçiş, ajan yok; 1344 px genel görünüm, dört köşe ve şüpheli bölgeler tam çözünürlükte.

| Dosya | Karar | Neden ya da not |
|---|---|---|
| `sahne.isa_bursa` | geçti | Çok kubbeli ulu cami silueti (merkezi kubbe yok) ve tepede kale; Bursa Ulu Cami 1399-1400'de bitti. Fable'ın PARTİ 9 sorusu bu sürümde konu dışı kaldı |
| `sahne.mehmed_amasya` | yeniden | Dar vadi, nehir ve köprü doğru; ama mavi sancak yok, sol altta yere serili mavi bez ve direkte asılı bez parçası var (sol üçte bir sakin değil); kale yıkık görünüyor |
| `sahne.suleyman_edirne` | yeniden | Soğan kubbe gitti; ama surların içinde beş ince kalem minareli, kubbe kümeli büyük cami külliyesi var (sonraki yüzyılların silueti); istenen kiremit damlı alçak evler yok |
| `son.musa.fetret` | geçti | Yuvarlak kemerler, sade yarım kubbe; Gotik tonoz yok |
| `son.musa.taht` | geçti | Yuvarlak kemerli, kubbeli köşk; kaburga yok. Küçük: sarıkta sorguç |

Dönüşüm: geçen 3 görsel PARTİ 9'la aynı kuralla `varlik/sahne/` ve `varlik/son/` altına yazıldı (6 dosya, en büyüğü
176 530 bayt); kaynak ve SHA-256 `varlik/gorsel-kaynak.json`'da. Son görselleri arayüz v2'nin oyun sonu penceresine
bağlandı (zaferde kazananın `taht`, ölümde oyuncunun `yas`, süre dolunca ve meşruiyet çökünce oyuncunun `fetret`
sahnesi; çevrilmemişse portre ya da süs bandı). Başlangıç sahneleri ve menü arka planı henüz ekranda kullanılmıyor.

Yeniden çizim cümleleri (sonraki partiye, aynı adla `ham2/`):

```text
sahne.suleyman_edirne.png
   Düzelt: Aynı kompozisyon: sol önde nehir ve taş kemerli köprü, sağda uzakta kırmızı ordugâh. Surların içinde kiremit
   damlı alçak evler, kare burçlar, servi ve kavaklar; en çok bir kısa, tek şerefeli minare.
   OLMAMALI: Kalem minare dizisi; kubbe kümesi; büyük cami külliyesi.
sahne.mehmed_amasya.png
   Düzelt: Aynı kompozisyon (dar vadide nehir, taş köprü, kayalık tepede kale, kıyıda evler). Sol alttaki yere serili
   mavi bezi ve direği kaldır; kalenin burcunda bir direğin ucunda dalgalanan mavi sancak olsun. Kale sağlam, yıkık değil.
   OLMAMALI: Yerde bez; çadır bezi; yıkık burçlar.
```

## PARTİ 8 portre denetimi (PR #367, `06a7785f`)

Grok 9 portreyi aynı adla yeniledi. Tek geçiş, ajan yok: her görsel tam boyda, kırpımlarıyla ve önceki sürümüyle yan
yana bakıldı; göz çizgisi OpenCV Haar ile ölçüldü. Geçenler aynı portre kurallarıyla dönüştürüldü (4:5, üç boy; kırpma
ofsetleri `scripts/fetret-portre-kirpma.json`). Dönüştürülenler entegrasyon PR'ına girer.

| Portre | İstenen | Karar | Not |
|---|---|---|---|
| `kisi.evrenos` | Lacivert zemin, soluk geometri, çatlak yok | geçti | Çatlak ağı soluk, yalnız tam boyda seçiliyor |
| `kisi.ioannes7` | Taç düz altın bant, taş ve inci | geçti | Gotik kemer yok. Taç biçimi sorusu Fable'da açık |
| `kisi.suleyman.yasli` | On yaş büyük, kır şakak, dolgun sakal | geçti | Aynı yüz, belirgin yaşlı. Sakal sorusu Fable'da açık |
| `tip.hatun.2` | Saç alın ve şakaklar dahil örtülü | geçti | Zeminde soluk geometrik ağ |
| `tip.seyh.3` | Sade yaka şeridi, düz lacivert | geçti | Şerit geometrik örgü, harfe benzemiyor |
| `tip.turkmen_beyi.1` | Soluk geometri, ışık sol üstten | geçti | — |
| `tip.alim.1` | Gözler daha yukarıda | kaldı | Göz %45 (önceki %41); zeminde belirgin çatlak ağı |
| `tip.sirp.2` | Düz lacivert, düğüm ve kafes yok | kaldı | Zemin düzeldi ama istenmeyen miğfer eklendi |
| `tip.yeniceri.2` | Gözler daha yukarıda, börk sığsın | kaldı | Göz %46 (önceki %43); börk yüzü aşağı itiyor |

Sonraki portre partisine yapıştırılacak satırlar (aynı dosya adıyla `ham/portre/`):

```text
tip.alim.1.png: Aynı âlim, kadrajda daha küçük: gözler üstten üçte birde, sarığın üstünde az boşluk; zemin düz lacivert, çatlak ağı yok.
tip.sirp.2.png: Aynı yaşlı Sırp soylusu, başı açık ve kır saçlı (miğfer yok), kürk yaka; bu sürümdeki düz lacivert zemin kalsın.
tip.yeniceri.2.png: Aynı yeniçeri, kadrajda daha küçük (göğsü daha çok görünsün): gözler üstten üçte birde, beyaz börkün tamamı çerçevenin içinde.
```

## Fable'a sorular (tarih denetimi; karara katılmadı)

Denetçiler ölçüt listesi dışında kalan tarihî kuşkuları buraya yazdı. Yanıta göre görsel geçer kalır ya da sonraki partiye girer. Sıra: kişiler, tipler, olaylar, kapak. 2. turdaki 14 dosyanın soruları yeni görsele göre yeniden yazıldı; eski `og` sorusu, o görsel artık olmadığı için kaldırıldı.

- **`kisi.bayezid_i`** (geçti): I. Bayezid 1402'de esir düştüğünde yaklaşık 42-48 yaşındaydı (doğumu 1354-1360). Portre 60'larında birini gösteriyor; tarif 'yaşlı' diyor. Yıpranmış ama 40'larında bir yüz mü olmalı?
- **`kisi.candarli_ali`** (geçti): 15. yüzyıl başında bir vezir/âlim için bu hacimde geniş, yuvarlak beyaz sarık uygun mu?
- **`kisi.cuneyd`** (geçti): Kırmızı külahlı sarık ve omuza uzun sarkan sarık ucu (taylasan benzeri) 1400'lerde bir Aydın/Batı Anadolu beyi için uygun mu?
- **`kisi.ioannes7`** (PARTİ 8): Taç: açık, silindirik bant taç yerine kubbeli ve sarkıtlı (pendilia) bir taç mı olmalı? Altın şeritli koyu lacivert manto yerine loros ya da başka bir imparatorluk giysisi mi gerekir? PARTİ 8 maddesi şimdilik yalnız Gotik kemerleri kaldırıyor; yanıta göre taç tarifi eklenir.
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
- **`tip.eflakli.1`** (geçti): Uzun, kıvırcık siyah kürk kalpak ve kıvrık bıyık 1400 dolayı bir Eflak boyarına mı uyuyor, yoksa daha geç bir dönemi mi çağrıştırıyor? Boyar için kürk yakalı kaftan gibi daha zengin bir giysi mi beklenir?
- **`tip.eflakli.2`** (geçti): Geniş yuvarlak kürk kalpak, içte açık renkli devrik yakalı gömlek/atkı ve Orta Asyalı izlenimi veren yüz hatları Eflaklı yaşlı boyar olarak okunuyor mu, yoksa Timurlu/bozkır tipine mi benziyor?
- **`tip.hatun.1`** (geçti): Kadının başında kırmızı taşlı, yüksek, altın bir taç var; altında kırmızı ve lacivert bantlı bir başlık. Bu biçim Bizans ya da Doğu Avrupa tacını andırıyor. 15. yüzyıl başında Türk-Anadolu soylu bir hatun için uygun bir başlık mı?
- **`tip.hatun.2`** (PARTİ 8): Peçe altında saçın önden açık görünmesi dönem için uygunsa karar 'gecer'e çevrilebilir. 15. yüzyıl başı Anadolu soylu kadını için kabul edilebilir mi?
- **`tip.komutan.1`** (geçti): Sivri miğferin altına sarılmış mavi-altın sarık bandı ve şerit şerit sarkan zincir perde, 1402-1413 arasının bir Osmanlı ya da beylik komutanı için uygun mu?
- **`tip.komutan.2`** (geçti): Komutanın başı açık ve saçı kısa, kıvırcık, oldukça modern bir kesim. Grok isteminde miğfer yok. 1402-1413 arasında başı açık bir Müslüman komutan portresi kabul edilebilir mi, yoksa börk, sarık ya da miğfer mi eklenmeli?
- **`tip.komutan.3`** (geçti): Kaftanın dik (mandarin) yakası, yakadaki kordon ilikli kapama ve kıvrık uçlu bıyık 19. yüzyıl askerî üniformasını andırıyor. 1402-1413 arasının bir komutanı için bu kesim kabul edilebilir mi?
- **`tip.sehzade_cocuk.1`** (geçti): Sarıksız, işlemeli mavi takke ve dik yakalı dar kaftan 15. yy başında bir Osmanlı çocuk şehzade için uygun mu?
- **`tip.sehzade_cocuk.3`** (geçti): Dik kenarlı, düz tepeli, silindir biçimli koyu işlemeli başlık (fes ya da kalpak benzeri) 15. yy başı Osmanlı şehzadesi için uygun mu, yoksa sonraki dönemi mi çağrıştırıyor?
- **`tip.seyh.1`** (geçti): Başlık sarık gibi sarılmış kalın yün/keçe bir sargı (istemde 'small cap'). 1400'lerde Anadolu'daki bir tarikat şeyhi için uygun mu, yoksa keçe külah/tac mı beklenir?
- **`tip.seyh.3`** (PARTİ 8): Sarığın içinde görünen keçe tac ya da sikke olmalı mı? Çizgili açık renk sarık uygun mu? (1. turdaki soru da açık: geniş altın yaka şeridi zahit şeyh imgesiyle çelişir mi? PARTİ 8 şeridi sade kumaş yapıyor.)
- **`tip.sirp.1`** (geçti): Tek parça, sivri tepeli, burunluğu olmayan miğfer ile zincir enselik ve yuvarlak tokalı pelerin 1400'lerin Sırp şövalyesi için uygun mu? Bu miğfer Rus/Kiev tipini, daha erken bir dönemi çağrıştırıyor; dönemin Balkan şövalyesinde basinet beklenebilir.
- **`tip.sirp.3`** (geçti): Zincir zırh üstüne giyilen, sırma şeritli kısa kollu tabard (Batı tarzı surcoat) 15. yy başı Sırp silahtarı için uygun mu?
- **`tip.timurlu.1`** (geçti): Miğferin alnından yüzün önüne ve yanlarına sarkan metal plaka saçağı 15. yüzyıl başı Timurlu miğferine uyuyor mu?
- **`tip.timurlu.2`** (geçti): Altın sırmalı, düz tepeli silindirik takke (bugünkü Özbek doppasına benziyor), 15. yüzyıl başı Timurlu soylusu için uygun mu, yoksa sarık veya kürk kenarlı başlık mı olmalı? Ayrıca 'zırh/başlık' tarifinde zırh yok; soylu varyantı için yalnız başlık yeterli mi?
- **`tip.timurlu.3`** (geçti): Avrupalı görünümlü yüz, Timurlu genç süvari tipi olarak kabul edilebilir mi (ordudaki Fars/Tacik unsuru), yoksa Orta Asyalı yüzle yeniden mi üretilmeli?
- **`tip.uc_beyi.2`** (geçti): Başı açık; uzun, geriye taranmış saç, kalın pala bıyık ve kürk yakalı brokar kaftanla bir 17-19. yüzyıl Macar/Leh soylusunu andırıyor. 1400'lerde başı açık Müslüman bir uç beyi ne kadar olası; başlık (börk/sarık) eklenmeli mi?
- **`tip.uc_beyi.3`** (geçti): Sarıksız, zincir enseliksiz düz konik demir miğfer ve kukuletalı koyu yün pelerin (kepenek benzeri) 15. yüzyıl başı bir uç beyi için uygun mu? Pelerin Batılı bir keşiş cüppesi gibi mi okunuyor?
- **`tip.vezir.1`** (geçti): Sarık geniş ve yuvarlak, yaklaşık baş boyunda (dev kavuk değil). Fetret dönemi bir vezir için bu hacimde bir sarık uygun mu?
- **`tip.vezir.2`** (geçti): Sarık geniş ve yuvarlak, yaklaşık baş boyunda. Fetret dönemi vezir sarığı için bu hacim uygun mu?
- **`tip.yeniceri.1`** (geçti): Haç biçimli düz balçaklı, topuzlu, Avrupa tipi bir kılıç kabzası var; erken yeniçeri için uygun mu, yoksa kılıç mı olmalı? Ayrıca börk arka sarkıtması (yatırtma) olmayan düz silindir; erken ak börk için bu biçim yeterli mi?
- **`tip.yeniceri.2`** (PARTİ 8): 1402-1413 döneminde yeniçeri börkü arkaya sarkan yatırtmasız, ön kaşıklıksız düz uzun külah olarak çizilebilir mi? Bu biçim Mevlevi sikkesini andırıyor; tip için yatırtma eklenmeli mi?
- **`tip.yeniceri.3`** (geçti): Kenarı kıvrık, tüylü yumuşak beyaz takke 15. yy başı acemi/genç yeniçeri için kabul edilebilir bir börk biçimi mi, yoksa tip tutarlılığı için uzun ak börk mü şart? Börk altından görünen uzun kıvırcık saç dönemin yeniçerisi için uygun mu?
- **`genel.akin`** (PARTİ 8): Akın sahnesinde hedef köyün Macaristan/Hırvatistan gibi bir Latin Hristiyan bölgesi olması (sivri kuleli kilise) 1402-1413 akınları için kabul edilebilir mi, yoksa köy Balkan/Rum tipi (kubbeli kilise, düz damlı evler) mi olmalı?
- **`genel.av`** (PARTİ 8): Avcıların giysisi (geniş kenarlı şapka, beyaz gömlek yakası, Batı tarzı ceket) 'modern giysi' sayılıp çağ dışı (REDDET) mı işlenmeli?
- **`genel.cenaze`** (geçti): 15. yy başı Anadolu Müslüman cenazesinde siyah başlıklı uzun cüppeli tek sıra yas alayı uygun mu, yoksa gündelik giysili erkeklerin tabutu omuzlayarak taşıması mı gösterilmeli?
- **`genel.dugun`** (PARTİ 8): 1402-1413 Osmanlı/Anadolu Müslüman düğününde kadın-erkek karışık avlu töreni ve gelinin krem-beyaz elbise ile tül duvağı uygun mu? Gelin kırmızı duvak/renkli giysiyle, kadınlar ayrı mı gösterilmeli; yoksa sahne Balkan Hristiyan düğünü olarak mı okunmalı?
- **`genel.elci`** (geçti): Ahşap konsollu revak ve kasnaklı kubbe 1402-1413 Bursa ya da Edirne saray avlusu için uygun mu? Sarığın tepesinden çıkan uzun sivri külahlar ve büyük yuvarlak beyaz sarıklar dönem için doğru mu? Kabul avlusunda, halının yanında atlıların durması olası mı?
- **`genel.hasat`** (geçti): Arka plandaki köy (dik beşik çatılar, piramit külahlı kare taş kule) 15. yüzyıl başı Rumeli/Balkan köyü olarak kabul edilebilir mi, yoksa Orta Avrupa köyü mü sayılır? Orakçıların başlık ve kapüşonları Batı Avrupa köylüsü tipinde; bölge için sorun olur mu?
- **`genel.hazine`** (geçti): Kâtip yüksek masada mı, yoksa rahle ya da diz üstünde mi yazmalı? Defter uzun, dar Osmanlı defteri biçiminde mi olmalı? Lacivert-altın damaska örtü fazla Avrupalı mı?
- **`genel.isyan`** (geçti): Kafesli ahşap cumbalar ve tek şerefeli, konik külahlı ince minare 15. yüzyıl başı bir Anadolu kasabası için uygun mu, yoksa daha geç biçimler mi?
- **`genel.kis`** (geçti): Köy evleri çok pencereli, iki katlı, düzenli Osmanlı-Balkan konak tipinde (Safranbolu benzeri). Bu ev tipi 1402-1413 için fazla geç mi (18-19. yy) görünüyor?
- **`genel.kitlik`** (geçti): Sıradan kasaba evlerinde çok bölmeli camlı pencere 1402-1413 Anadolu'su için uygun mu, yoksa ahşap kepenk ya da kafes mi olmalı? Moloz taş evlerde ahşap cumba bu döneme mi, daha geç bir döneme mi ait?
- **`genel.kusatma`** (PARTİ 8): Ön plandaki atlılar Batı tipi tam plaka zırh ve bascinet/sallet benzeri miğferlerle çizilmiş, sancaklar kırmızı/koyu. Bunlar Osmanlı kuşatma ordusu olarak kabul edilebilir mi? Konik külahlı kuleleri olan bir sur 1402-1413 Rumeli/Bizans kuşatması için savunulabilir mi?
- **`genel.liman`** (geçti): Gemiler kadırgadan çok Viking tipi bindirme gövdeli, kıvrık ve yüksek pruvalı teknelere benziyor (latin yelkenli ve kürekli). 15. yy başı Ege/Karadeniz kadırgası olarak kabul edilebilir mi? Büyük gemi direğindeki mavi zemin üstündeki sarı haç/yıldız benzeri bayrak simgesi kimin bayrağı sayılır?
- **`genel.medrese`** (geçti): Revak sütunlarında klasik (Korint benzeri) başlıklar var. 15. yy başı Anadolu medresesinde devşirme malzeme olarak kabul edilebilir mi?
- **`genel.pazar`** (geçti): Bazı figürlerde fese benzeyen kırmızı başlıklar var (sağ ön planda ve sırada). Bunlar dönem için kırmızı börk/külah sayılabilir mi? Arka plandaki ince kalem tipi minare 1402-1413 için uygun mu?
- **`genel.salgin`** (geçti): Avlu kare çan kulesi (kampanil), sivri kemerli revak ve servilerle İtalyan/Latin manastırı görünümünde. Salgın sahnesi için Bizans ya da Latin Ege bağlamında kabul edilebilir mi, yoksa Anadolu-Osmanlı mimarisi mi istenmeli?
- **`genel.yangin`** (PARTİ 8): Hımış (ahşap iskelet, sıva dolgu) üst kat ve çıkmalar bu dönem için uygun mu? Perçinli, telli madeni kovalar mı, yoksa ahşap ya da deri kova mı olmalı? Tek şerefeli, konik külahlı minare uygun mu?
- **`kr.ali_pasa_olumu`** (geçti): Türbe gerçek Çandarlı türbesine (yeri ve biçimi) benzemeli mi, yoksa genel bir sekizgen kümbet yeterli mi? Kukuletalı koyu pelerinli üç yaslı Hristiyan keşişi gibi mi okunuyor; sarık ya da derviş külahı mı giymeli?
- **`kr.ankara_savasi`** (geçti): Sancaklar lacivert zemin üzerinde altın, zambak ya da arma benzeri amblemler taşıyor; bu Osmanlı veya Timurlu ordusu için uygun mu? Filler üzerindeki taçlı biniciler Timurlu fil birliği için kabul edilebilir mi?
- **`kr.bursa_yagmasi`** (geçti): Şehirde çok sayıda ince kalem minare ve büyük merkezi kubbeler var; görüntü 16. yüzyıl sonrası klasik Osmanlı ya da Kudüs/Levant siluetini andırıyor (düz damlı taş evler, kurak zeytinlik tepeler). 1402 Bursası (Uludağ eteğinde, yeşil çevreli) için kabul edilebilir mi?
- **`kr.gelibolu_antlasmasi`** (geçti): Gemi yelkenindeki hilal (Osmanlı gemisi için hilal simgesi 1403 Gelibolu Antlaşması döneminde uygun mu?) ve elçilerin Rönesans tipi siyah bere/cübbeleri dönem için doğru mu? Ayrıca gemi tipi (karaka benzeri) kadırga yerine kabul edilebilir mi?
- **`kr.incegiz`** (geçti): Önde atlının başındaki geniş kenarlı demir başlık (Batı tipi 'chapel de fer') Osmanlı/Anadolu kuvvetleri için uygun mu, yoksa Bizans/Batı birliği gibi mi okunur?
- **`kr.isa_olumu`** (geçti): Kapı solundaki asılı fener metal kafesli, cam panelli bir fener (Mağrip tipi). Cam şişeli gaz lambası değil, mum/kandil feneri gibi; 15. yy başı Anadolu için bu tip camlı duvar feneri uygun mu?
- **`kr.istanbul_kusatmasi_1411`** (geçti): Surlar tek sıra, kare burçlu düz bir duvar olarak çizilmiş; İstanbul kara surlarının çift sur + hendek yapısı yok. Bu sadeleştirme kabul edilebilir mi?
- **`kr.kosmidion`** (PARTİ 8): Süvariler Batı tipi plaka zırh ve şapkamsı miğferlerle, mavi flamalı mızraklarla çizilmiş. 1410 Kosmidion çarpışmasındaki Osmanlı süvarileri için bu görünüm kabul edilebilir mi?
- **`kr.mehmed_edirne_culus`** (geçti): Korint başlıklı sütunlu salon 1413 Edirne sarayı için uygun mu (devşirme Bizans yapısı), yoksa kubbeli ya da ahşap tavanlı bir Osmanlı salonu mu olmalı? Mehmed burada sakalsız genç, kapakta sakallı: hangisi esas? Cülus sahnesinde saray adamı olmaması uygun mu?
- **`kr.musa_culus`** (Fable bekliyor): 1411 Edirne'si için büyük merkezi kubbeli cami ve iki şerefeli ince minare çağ dışı mı? Çağ dışıysa siluet ne olmalı (çok kubbeli cami, Bizans surları, yalnız tepeler ve gökyüzü)? Korint başlıklı, sivri kemerli revak uygun mu? Musa burada sakalsız genç, kapakta sakallı: hangisi esas?
- **`kr.son_gecis`** (PARTİ 8): 1400'lerin başında Bizans kadırgası nasıl görünmeli (latin yelken mi, kare yelken mi)? Yelkendeki altın uçları genişleyen haç (cross pattée) Bizans gemisi için uygun bir simge mi?
- **`kr.suleyman_rumeliye_gecer`** (geçti): Gemi flamasındaki hilal ve sağdaki büyük lacivert sancaktaki altın arma benzeri simge, 1400'lerin başındaki Osmanlı (Süleyman Çelebi) donanması ve sancağı için uygun mu?
- **`kr.timur_yarliklari`** (PARTİ 8): Hükümdarın sarığındaki siyah tüylü sorguç Timur dönemi (1402) için uygun mu?
- **`kr.ulubat`** (geçti): Ulubat'taki iki Osmanlı şehzade ordusu için çanak miğferli, cüppeli, Avrupa armalı sancaklı asker görünümü kabul edilebilir mi?
- **`kr.yenisehir`** (PARTİ 8): Sancaklardaki zambak (fleur-de-lis) armaları ve uçlu tepelikli Avrupa tipi köşk çadırlar, Yenişehir'deki Osmanlı şehzade ordugâhları için uygun mu, yoksa bu armalar kaldırılmalı mı?
- **`kapak`** (PARTİ 8): Dört şehzade arasında yaş ve sakal farkı nasıl olmalı (her biri ayrı yüz için)? Olay görsellerinde Musa ve Mehmed sakalsız genç, kapakta dördü de sakallı: hangisi esas? Renkli külah üstüne sarılı büyük yuvarlak beyaz sarık bu dönem için uygun mu? Sedef kakmalı alçak seki ve yığılı minderler taht olarak uygun mu?
- **`sahne.isa_bursa`** (PARTİ 9, Fable bekliyor): 1402 Bursa'sı için şehrin ortasında büyük merkezi kubbeli cami ve ince tek minare çağ dışı mı? Çağ dışıysa siluet ne olmalı (çok kubbeli cami, yalnız sur ve evler)? (`kr.musa_culus` ve `kr.bursa_yagmasi` ile aynı soru.)
