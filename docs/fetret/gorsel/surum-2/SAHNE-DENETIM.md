# FETRET sürüm 2: olay sahnesi denetimi (ham3, ham6, ham9, ham10, ham11)

Tarih: 7 Aralık 2026 (ham11 eki: 8 Aralık 2026) · Dal: `fetret/surum-2` · Denetleyen: görsel kol (tek denetçi; ek doğrulama ajanı
çalıştırılmadı).

Kapsam yalnız **olay sahneleridir** (`genel.*`, `kr.*`). Arayüz takımı (ham7), harita süsleri (ham8), ham9'daki
arayüz parçaları ve `yeniden/` klasörlerindeki portre ve kapaklar bu belgede karara bağlanmadı; durumları §5'te.

Ham dosyalar depoya **alınmadı**: Grok'un ham dalları ve çekme istekleri birleştirilmez. Yalnız dönüştürülmüş
WebP dosyaları `public/games/fetret/varlik/olay/` altındadır; her dosyanın kaynağı ve SHA-256 özeti
`varlik/gorsel-kaynak.json` içindedir.

## 1. Kaynaklar

| Ham klasör | Çekme isteği | Dal (baş) | Parti | Sahne | Geçti | Kullanılmadı |
|---|---|---|---|---:|---:|---:|
| `ham3` | #402 | `assets/fetret-gorseller-3` (`d59bde18`) | PARTİ 11 | 50 | 43 | 7 |
| `ham6` | #401 | `assets/fetret-gorseller-6` (`5e760a5e`) | PARTİ 14 | 14 | 10 | 4 |
| `ham9` | #404 | `assets/fetret-gorseller-9` (`819f6091`) | PARTİ 17 (düzeltmeler) | 7 | 3 | 4 |
| `ham10` | #405 | `assets/fetret-gorseller-10` (`ae4d21fc`) | PARTİ 18 | 24 | 23 | 1 |
| `ham11` | #406 | `assets/fetret-gorseller-11` (`c5873c39`) | PARTİ 19 (düzeltmeler) | 12 | 12 | 0 |
| **toplam** | | | | **107** | **91** | **16** |

"Kullanılmadı" sütunundaki 16 dosyanın 8'i, aynı sahnenin sonraki partide gelen düzeltilmiş çizimi yüzünden
dışarıda kaldı; kalan 8 dosya **yeniden çizim bekleyen 8 sahnedir** (§3).
ham11 bu 8 sahnenin hepsini, sürüm 1'den bekleyen `genel.kusatma` sahnesini ve notla geçen üç sahnenin yeni çizimini
getirdi; hepsi geçti (§6). ham11'in 12 dosyasından 9'u yeni sahne, 3'ü var olan dosyanın yerine geçen çizimdir.
Sürüm 1'deki 31 sahneyle birlikte oyunda 119 olay sahnesi var (65 `kr.*`, 54 `genel.*`). Yeniden çizim bekleyen sahne kalmadı.

## 2. Yöntem

Her dosyaya kontak sayfasında (parti başına 480 px küçük görünümler) ve kuşku duyulan yerlerde tam çözünürlüklü
kırpımda bakıldı. Bakılan ölçütler sürüm 1 denetimiyle aynıdır (`docs/fetret/gorsel/DENETIM.md`):

- **Dönem ve yer:** 1402-1413 Anadolu ve Rumeli. Klasik dönem (16. yüzyıl) cami silueti, kalem minare, Batı
  Avrupa mimarisi (Gotik, yarı ahşap), Batı tipi taç ve arma, İskandinav gemisi, Haçlı sancağı sahneyi düşürür.
- **Yazı:** harfe benzeyen işaret, okunur gibi duran levha ya da sancak yazısı sahneyi düşürür.
- **Teknik:** çerçeve, filigran, bozuk el ya da yüz, 16:9 kırpımda taşan ana konu.

Dönüştürme: `scripts/fetret-gorsel-donustur.py` (16:9, 1280x720 en çok 180 KB ve 640x360 küçük boy).

## 3. Yeniden çizim bekleyenler (8 sahne): ham11 ile kapandı

**Durum (8 Aralık):** aşağıdaki sekiz sahnenin ve `genel.kusatma` sahnesinin düzeltilmiş çizimi ham11'de geldi ve
geçti (§6). Tablo, hangi kusurun istendiğini göstermek için duruyor.

Her satırın son sütunu Grok'a verilecek tek cümlelik düzeltmedir.

| Sahne | Ham | Sorun | Düzeltme cümlesi |
|---|---|---|---|
| `kr.ali_pasa_halefi` | ham3 | Salon Batı katedrali gibi: Gotik pencere örgüsü, armalı sancaklar | Sahneyi 15. yüzyıl başı Osmanlı divanhanesinde kur: alçak ahşap tavan, sedir, halı, kemerli niş; Gotik pencere ve armalı sancak olmasın. |
| `kr.izmirin_alinmasi` | ham3 | Kuşatan ordunun mancınıkları arasında Haçlı sancağı ve şövalyeler var; taraflar karışmış | Kuşatanlar Timur'un Orta Asyalı askerleri olsun (lamelli zırh, tuğ, konik miğfer); haçlı sancak ve Batılı şövalye yalnız surun üstünde, kalenin içinde görünsün. |
| `kr.mehmed_musa_anlasmasi` | ham3 | Şehzadelerden birinin başında Batı tipi taç (çember) var | İki şehzade de sarıklı ve kaftanlı olsun; taç, çember ya da Batı tipi hükümdarlık alameti olmasın. |
| `kr.mehmed_bursaya_girer` | ham6 | Arkada Sinan tarzı kademeli kubbeli cami ve kalem minareler; kapı üstünde yazı gibi duran levha | Arkadaki camiyi erken Osmanlı Bursa tarzında çiz (çok kubbeli alçak ulu cami ya da tek kubbeli mescit, kalın tek minare); kapı üstündeki levhayı yazısız, düz taş bırak. |
| `kr.rehineler` | ham9 | Gemi kare yelkenli, gövdesi İskandinav teknesine benziyor | Gemiyi 15. yüzyıl başı Akdeniz kadırgası olarak çiz: üçgen (Latin) yelken, alçak uzun gövde, kürek sırası; ejder başlı pruva ve kare yelken olmasın. |
| `kr.son_gecis` | ham9 | Ufuk çizgisinde çok minareli klasik dönem camisi | Karşı kıyıdaki şehri 1413 Konstantinopolis'i olarak çiz: kara ve deniz surları, kubbeli kiliseler; minare ve cami silueti olmasın. |
| `kr.suleyman_rumeliye_doner` | ham9 | Ayasofya minareli çizilmiş; gemiler İskandinav tarzı | Ayasofya'yı minaresiz (1410 hâliyle) çiz ya da ufuktan çıkar; gemiler Latin yelkenli Akdeniz kadırgası olsun. |
| `genel.liman_yukleme` | ham10 | Gemi Viking tarzı; hamallardan biri Batı kıyafetli | Gemiyi Latin yelkenli Akdeniz ticaret gemisi ya da kadırga olarak çiz; bütün hamallar Anadolu giyiminde olsun (şalvar, kuşak, başta sarık ya da külah). |

Sürüm 1'den beri bekleyen: `genel.kusatma` (`DENETIM.md`: Batı tipi plaka zırhlı atlılar, Batı Avrupa kalesi).

Bu sahnelerin kartları 8 Aralık'ta kendi sahnelerine bağlandı (`docs/fetret/gorsel/KART-GORSEL-ESLESME.md` §3).

## 4. Kararlar

### ham10 (PARTİ 18, 24 sahne)

Geçti, dönüştürüldü (23): `genel.asik`, `genel.bayram`, `genel.cirit`, `genel.demirci`, `genel.deprem`,
`genel.dervis`, `genel.esnaf`, `genel.gece_nobet`, `genel.gocmen`, `genel.hac`, `genel.hamam`, `genel.kadi`,
`genel.kopru`, `genel.kuraklik`, `genel.manastir`, `genel.panayir`, `genel.sel`, `genel.sinir`,
`genel.tahta_cikis_hazirlik`, `genel.talim`, `genel.vergi`, `genel.yangin`, `genel.yayla`.

`genel.yangin` bu partideki düzeltilmiş çizimdir (yarı ahşap evler gitti); oyunda bu kullanılır.

Kullanılmadı (1): `genel.liman_yukleme` (§3).

### ham9 (PARTİ 17, 7 sahne)

Geçti, dönüştürüldü (3): `kr.isa_donusu`, `kr.manuel_doner`, `kr.musa_culus`.

Kullanılmadı (4): `genel.yangin` (evler hâlâ yarı ahşap; ham10'daki çizim kullanıldı), `kr.rehineler`,
`kr.son_gecis`, `kr.suleyman_rumeliye_doner` (üçü §3'te).

Not: `kr.manuel_doner` notla geçti: şehir siluetinde İtalyan tarzı çan kuleleri var.

### ham6 (PARTİ 14, 14 sahne)

Geçti, dönüştürüldü (10): `genel.akin`, `genel.av`, `genel.casus`, `genel.dugun`, `kr.edirne_1410`,
`kr.ittifak_1413`, `kr.kosmidion`, `kr.suleyman_olumu`, `kr.timur_yarliklari`, `kr.yenisehir`.

Kullanılmadı (4): `kr.son_gecis` ve `kr.musa_culus` (ham9'da düzeltilmiş çizimleri geldi; `kr.son_gecis` orada
da geçmedi), `genel.yangin` (ham10'daki kullanıldı), `kr.mehmed_bursaya_girer` (§3).

### ham3 (PARTİ 11, 50 sahne)

Geçti, dönüştürüldü (43): `genel.armagan`, `genel.dogum`, `genel.esir`, `genel.hasta_cocuk`, `genel.iddiaci`,
`genel.ogut`, `genel.ruya`, `genel.sair`, `genel.surgun`, `genel.ulak`, `genel.zindan`, `kr.ali_pasa_vakfiyesi`,
`kr.ankara_esirler`, `kr.ankaranin_alinmasi`, `kr.bayezid_defni`, `kr.bayezid_olum_sebebi`,
`kr.beyliklerin_ihyasi`, `kr.cuneyd_aydin`, `kr.fazlullah`, `kr.gelibolu_hukumleri`, `kr.hasan_aga`,
`kr.incegiz_sonrasi`, `kr.isa_bursaya_yerlesir`, `kr.mehmed_dulkadir_nisani`, `kr.mehmed_germiyan`,
`kr.mehmed_karaman_germiyan`, `kr.mehmed_ruma_cekilir`, `kr.musa_adamlari`, `kr.musa_defni`,
`kr.musa_ilk_destekciler`, `kr.musa_serbest`, `kr.musa_siyaseti`, `kr.orhan_meselesi`, `kr.sikke_unvanlar`,
`kr.sirbistan_seferleri`, `kr.stefan_belgrad`, `kr.suleyman_bati_anadolu`, `kr.suleyman_bursada`,
`kr.suleyman_rumeli_diplomasisi`, `kr.timur_ayrilir`, `kr.timur_guzergahi`, `kr.timur_olumu`, `kr.yanbolu`.

Kullanılmadı (7): `kr.manuel_doner`, `kr.rehineler`, `kr.suleyman_rumeliye_doner`, `kr.isa_donusu` (dördünün
ham9'da düzeltilmiş çizimi geldi), `kr.ali_pasa_halefi`, `kr.izmirin_alinmasi`, `kr.mehmed_musa_anlasmasi`
(üçü §3'te).

Notla geçenler (oyunu durdurmaz; `genel.iddiaci`, `kr.suleyman_bursada` ve `kr.musa_ilk_destekciler` ham11'de
yeniden çizildi ve oyundaki dosyaları değişti, §6):

| Sahne | Not |
|---|---|
| `genel.iddiaci` | Dik padavra çatılar ve ahşap üst katlar Anadolu'dan çok Orta Avrupa'yı andırıyor |
| `genel.ulak` | Geometrik friz var; yazı olarak okunmuyor |
| `kr.ali_pasa_vakfiyesi` | Pencereden görünen siluette minareler |
| `kr.suleyman_bursada` | Mimari Hint-İslam havasında |
| `kr.musa_ilk_destekciler` | Atlılar arasında haç taşıyan şövalyeler var |

## 5. Bu belgede karara bağlanmayanlar

| Parti | İçerik | Durum |
|---|---|---|
| ham6 `yeniden/` (8) ve ham9 `yeniden/` (2) | `hayvan.deniz.1`, `kapak.1`, `kapak.2`, `kapak.3`, `minyatur.tahtta.3`, `tip.alim.1`, `tip.sirp.2`, `tip.yeniceri.2`; ham9: `kapak.2`, `minyatur.tahtta.3` | **Karara bağlandı (8 Aralık):** `YENIDEN-DENETIM.md`. Kullanıcı `kapak.3`'ü seçti; 5 dosya çevrildi, 2'si ret, 3 kapak kullanılmadı. |
| ham7 (73) | Arayüz takımı | Denetlenmedi. Simgelerin zemini hafif geçişli; saydamlaştırırken hesaba katılacak. Arayüz işiyle (Faz 2) birlikte ele alınır. |
| ham8 (36) | Harita süsleri | Denetlenmedi. **Kullanılmayacak (kullanıcı talimatı):** `dag.kume.5`, `dag.kume.7`, `dalga.kume.8`, `sehir.han.2`. Harita motoru işiyle (Faz 1) birlikte ele alınır. |
| ham9 arayüz parçaları (6) | `panel.cerceve.1`, `dugme.1`, `dugme.2`, `doku.ipek_lacivert`, `doku.ceviz`, `muhur.2` | **Karara bağlandı (8 Aralık):** `ARAYUZ-DENETIM.md` §5. Ceviz doku (pencere çerçevesi) ve mühür kullanıldı; iki düğme ve ipek doku yine ret; panel çerçevesi geçti, kullanılmadı. |

## 6. ham11 (PARTİ 19, 12 sahne): 8 Aralık 2026

Kaynak: PR #406, dal `assets/fetret-gorseller-11` (`c5873c39`). Ham dal birleştirilmedi; dosyalar daldan okunup
depo dışında çevrildi. Her dosyaya tam çözünürlükte (1920x1080) bakıldı. Dönüştürme:
`scripts/fetret-sahne-donustur.mjs` (Pillow'suz makine için; `fetret-gorsel-donustur.py` ile aynı kurallar,
kodlama Chromium'da).

Geçti, dönüştürüldü (12). Hiçbirinde okunur yazı, ateşli silah, Batı tipi taç ya da İskandinav gemisi yok.

| Sahne | Yerine geçtiği | Görülen | Not |
|---|---|---|---|
| `genel.iddiaci` | ham3 çizimi (notla geçmişti) | Taş duvarlı, alaturka kiremitli köy evleri; kukuletalı yolcu ve köylüler | Orta Avrupa havası gitti |
| `genel.kusatma` | sürüm 1'den beri bekliyordu | Mancınık, kuşatma merdiveni, sarıklı ve miğferli piyade | Plaka zırh ve Batı kalesi yok |
| `genel.liman_yukleme` | ham10 (kullanılmamıştı) | Latin yelkenli tekne, kemerli taş ambarlar, şalvarlı hamallar | |
| `kr.ali_pasa_halefi` | ham3 (kullanılmamıştı) | Alçak tavanlı divanhane, sedir, sarıklı vezirler | Gotik pencere ve arma yok |
| `kr.izmirin_alinmasi` | ham3 (kullanılmamıştı) | Lamelli zırhlı, tuğlu atlılar ve üç mancınık kıyı kalesini dövüyor; haçlı sancak yalnız burçta | Taraflar artık ayrı |
| `kr.mehmed_bursaya_girer` | ham6 (kullanılmamıştı) | Beş atlı düz lentolu taş kapıdan giriyor; arkada çok kubbeli alçak cami, kalın tek minare | Kapı üstü yazısız |
| `kr.mehmed_musa_anlasmasi` | ham3 (kullanılmamıştı) | Çadırda mavi ve yeşil kaftanlı iki sarıklı şehzade, aralarında mühürlü boş kâğıt | Sağdaki kandilin camı sonraki yüzyılların fanusuna benziyor; küçük, oyunu durdurmaz |
| `kr.musa_ilk_destekciler` | ham3 çizimi (notla geçmişti) | Yeşil kaftanlı şehzade, karşısında miğferli piyade ve atlılar, çadırlar | Haçlı şövalye yok |
| `kr.rehineler` | ham9 (kullanılmamıştı) | Taş iskele, Latin yelkenli kürekli tekne, binen sarıklı yolcular | Karşı kıyıda birkaç ışık noktası var; küçük boyda seçilmiyor |
| `kr.son_gecis` | ham9 (kullanılmamıştı) | Kıyıdan bakan üç atlı; karşıda surlu şehir, kubbeli kilise ve kare kule | Minare yok |
| `kr.suleyman_bursada` | ham3 çizimi (notla geçmişti) | Taş duvarlı, ahşap çıkmalı köşk; çinili kemerli eyvanda oturan şehzade | Hint-İslam havası gitti |
| `kr.suleyman_rumeliye_doner` | ham9 (kullanılmamıştı) | Kıyıda kırmızı kaftanlı şehzade, yüklü katırlar; üç Latin yelkenli kadırga | Karşı kıyıdaki kubbeler masalsı; minare yok |

Kullanılmadı: yok. Yeniden çizim istenen: yok.
