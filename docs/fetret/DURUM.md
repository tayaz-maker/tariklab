# FETRET — Durum

Son güncelleme: 5 Aralık 2026 · Aşama: **0 tamam (PR-0 incelemede) · Aşama 1 sürüyor (1a–1c açık PR; sıradaki 1d)**

## Aşama 0'da yapılan

| İş | Dosya | Durum |
|---|---|---|
| Kod denetimi | `00-denetim.md`, `denetim/` | Tamam |
| Kronoloji (78 kayıt) | `01-kronoloji.md`, `data/kronoloji.json` | Tamam; 3 kayıtta TTK kaynağı doğrulanamadı |
| Kişiler ve aile (74 kişi) | `02-karakterler.md`, `data/karakterler.json` | Tamam; 9 kişide TTK kaynağı doğrulanamadı (C güvenle devralındı); şehzadelerin doğum yılı kaynakta yok, yalnız yaş sırası var |
| Sistem tasarımı | `03-sistem-tasarimi.md` | Tamam; zaman modeli onaylandı (Zaman Çarkı, §2.5) |
| İçerik planı | `04-icerik-plani.md` | Tamam |
| Arayüz kılavuzu | `05-ui-kilavuzu.md` | Tamam |
| Kaynaklar, lisanslar, sözlük | `KAYNAKLAR.md`, `LICENSES.md`, `SOZLUK.md` | Tamam |
| Şema doğrulayıcı ve testi | `scripts/fetret-sema-dogrula.mjs`, `scripts/fetret-sema.test.mjs` | Tamam; 9 test geçiyor |
| Grok istemleri | `GROK-ISTEMLERI.md` | Tamam |

Oyun koduna (`public/games/fetret/`) dokunulmadı.

## Bilinen eksikler

1. Uzunçarşılı, *Osmanlı Tarihi* I'in ilgili bölümleri (I 309-375) dijital nüshadan okundu; sayfa numaraları **bölüm aralığıdır**, basılı nüsha görülmedi.
2. TTK yayınları üç tarihte kendi içinde ayrışıyor (Süleyman'ın ölümü, İnceğiz, Çamurlu); seçim ve gerekçe ilgili kayıtlarda yazılı.
3. Kişi kayıtlarındaki kaynaklar kayıt eşleşmesiyle toplandı; kişi başına sayfa eşlemesi yapılmadı.
4. Şehzadelerin doğum yılı, annelerin adları ve devşirme için kaynak bulunamadı; uydurulmadı.

## Kararlar

- **Kaynak araması kapandı (3 Aralık 2026):** proje sahibi Uzunçarşılı ve İnalcık nüshalarını verdi; başka kaynak aranmayacak.
- **Zaman modeli (3 Aralık 2026):** gün tabanlı motor + Zaman Çarkı; oyuncu "Akan zaman" ile "Tur tur" arasında seçer (`03-sistem-tasarimi.md` §2.5). Bedeli: sürüm 2 kayıtları yeni oyuna taşınmaz.
- **Onaylanan oyun sayıları (4 Aralık 2026):** Divan Gücü başlangıç 3, tavan 4, ayda +1; ilan, iade ve infaz 2 puan,
  ötekiler 1; salma, sığınma ve ahit teklifi 360 gün bekler; kin sınamasının eşiği 1,5 kat ve en az 10 düşmanca iş;
  mevsim başı kart çekilişi mevsim başında kalır.
- **KURGU kaynak anahtarı (4 Aralık 2026):** sahnesi oyun için yazılmış kartlar `kaynak` listesinin başında `KURGU`
  taşır (108 kart). Rastgele olaylar yalnız `["KURGU"]` taşır; çerçevesi belgeli kurgu kartlarda çerçevenin kaynağı
  `KURGU`'dan sonra gelir. `KURGU` kaynakçada sayılmaz, tarih kayıtlarında ve `tarihte_olan` etiketiyle kullanılamaz;
  veri denetimi bunları sınar (`KART_KILAVUZU.md` kural 2).
- **Çalışma sınırları (4 Aralık 2026):** motor ve içerik kolu (Fable) ile görsel kol (Opus) aynı depoda paralel çalışır.
  Motor kolunun yeni dalları `fetret/motor-<konu>` adını taşır; yeni mekaniğin arayüzü yalnız yeni dosyalara yazılır
  (`arayuz/panel-<konu>.js` ve `.css`; panel kendi stil dosyasını kendisi yükler). `stil.css`, harita, ikon ve varlık
  dosyaları görsel kolundur. Çeviri anahtarları motor kolunda `motor.`, `olay.`, `karar.`, `hedef.`, `aile.`,
  `diplomasi.` önekiyle eklenir. Bu dosyayı yalnız motor kolu günceller.

## Sıradaki (onaydan sonra)

- PR-1a: zaman çekirdeği (`motor/cekirdek/gun.js`, `saat.js`), Zaman Çarkı arayüzü (`arayuz/zaman-carki.js`, `.css`) ve
  denenebilir önizleme (`/games/fetret/onizleme/zaman-carki.html`) — **PR açık, incelemede**.
- Çark canlı oyuna bağlı. **Gün motoru (PR-1b, 1. parça)** ile oyun durumu günü kendi taşır (`durum.gun`; sürüm 2
  kayıtlarına mevsim başı günü yazılarak açılır, kayıt sürümü değişmedi). `motor/tur.js` üç ritimle işler:
  - **her gün:** kuşatmalar ilerler; kale, dayanma süresinin dolduğu gün düşer (sur 2 yarım mevsim = 45 gün, sur 3 bir
    buçuk, sur 4 iki buçuk mevsim; üstün kuşatan 1,25 kat hızlı, kış yarı hız). Yürüyen ordular varır; oynama günü gelen
    rakip hamlesini yapar;
  - **her ayın 1'i:** gelir ve giderin üçte biri hazineye işlenir (hazine mevsim içinde eksiye düşebilir);
  - **mevsimin ilk günü:** mevsim kapanışı (ulufe hesabı ve firar, sadakat, meşruiyet, iller, olaylar).
- **Yürüyüş (PR-1b, 2. parça):** sefer ve intikal artık emirdir. Komşu ile 10 gün, boğaz geçişi 20 gün, iki konaklık
  intikal 20 gün, sürgünün seferi 15 gün, huruç 1 gün; kış yolu 1,5 kat uzatır. Ordu varış gününe dek eski yerinde sayılır
  (orada savunur), muharebe varış günü olur. Emir yolda geri alınabilir; ordu hakkı geri gelmez. Yolda koşullar değişirse
  (ordu yerinden oldu, hedef geçersizleşti) emir düşer. Alan: `sehzadeler[p].yuruyus` (eski kayıtlara `null` yazılır).
- **Rakip günleri:** rakipler mevsim kapanışında toplu oynamaz; her biri mevsim içinde kendi gününde oynar (5.–14.,
  25.–34., 45.–54. gün; sıra her mevsim döner, gün oyunun tohumuna bağlıdır, zar harcanmaz). Bir önceki parçadaki
  "kapanışta başlayan kuşatmaya peşin pay" geçici kuralı kaldırıldı.
- **Durma nedenleri:** oyuncunun taraf olduğu çarpışma (`muharebe`) ve üstüne yürüyen ordu (`dusman_sinirda`) saati de
  "Mevsimi bitir"i de o gün durdurur; haber penceresi açılır, oyuncu karşılık verebilir.
- **Divan Gücü (PR-1b, 3. parça):** "mevsimde üç divan eylemi" kuralı ayda biriken kaynağa döndü. Oyun 3 eylemlik
  güçle açılır; her ayın 1'inde 1 eylemlik birikir, en çok 4 birikir, harcanmayan güç sonraki aya kalır; her divan
  eylemi (ve verilen her söz) 1 harcar. Alan: `sehzadeler[p].divan` (eski kayıtta 3 eksi o mevsim harcanan).
  Tasarım belgesindeki başlangıç sayıları (tavan 6, beceriye bağlı birikim) ölçümde dengeyi bozdu (tavan 6'da Musa'nın
  zaferi %6'ya indi, beceri payı Mehmed'i %37'ye çıkardı); bu yüzden tavan 4, beceri payı şimdilik 0. Bedelin eyleme
  göre 1–3 olması karar sistemiyle (PR-1c) birlikte ele alınacak.
- **Olay motoru (PR-1c, 1. parça):** `motor/olay.js`. Üç parça:
  - *Rastgele olaylar:* `kartlar.json` içinde `olay: true` ve `mtth` (ortalama gerçekleşme süresi, gün) taşıyan kartlar.
    Mevsim çekilişine girmezler; her gün her şehzade için tek zar atılır (olasılık `1 − 2^(−Σ 1/mtth)`), çıkan olay
    1/mtth ağırlığıyla seçilir. Oyuncuya karar olarak gelir (saat durur); rakipler de yaşar ve `yz` ağırlığıyla seçer
    (rakibin olayı oyuncunun günlüğünde görünmez). Olay zarı ayrı sayaçtandır (`durum.olayZar`): olay çıkmayan gün ana
    zar dizisine dokunmaz. Şimdilik 9 örnek olay var; hepsi kurgudur (`alternatif`), tarih iddiası taşımaz.
  - *Etkenler:* süreli değiştiriciler (`kartlar.json > etkenler`, 8 tanım). Alanlar: `gelir`, `bakim`, `muharebe` (oran)
    ve `divan` (aylık puan). Etki dilinde `etken: { id: gün }`; aynı etken yığılmaz, süresi uzar; günü dolunca kalkar.
    Gelir, gider ve muharebe dökümünde "Etkenler" kalemi olarak, Divan sekmesinde ad, etki ve kalan günle görünür.
  - *Gecikmeli etkiler:* etki dilinde `gecikme: { gun, olasilik, kart }`; vakti gelince olay olarak çıkar, koşulu
    tutmuyorsa 30 gün bekleyip düşer.
  - Seçenek rozetleri (ipuçları) etken tanımından kendiliğinden üretilir: "Güvenli yollar: Gelir +%8 (1 yıl)".
  - Yeni kayıt alanları: `olayZar`, `etkenler`, `gecikenler`, `olayGunleri` (eski kayıt açılır; kayıt sürümü 2 kalır).
  - Denge (200 oyun): %30 · %30,5 · %13,5 · %6; öncekiyle örneklem hatası içinde aynı.
  - Yol üstünde iki eski hata düzeldi: mevsim ortasında geçersizleşen hazır tertip artık listelenmiyor; hazinede
    yuvarlamadan doğan `-0` kayıt biçimini bozmuyor.
- **Karar sistemi (PR-1c, 2. parça):** eylem türleri artık veridir (`oyun_verisi.json > kararlar`, 28 kayıt): ad,
  sınıf (`ordu`, `divan`, `serbest`), Divan Gücü bedeli (`divanGucu`, 1–3), bekleme süresi (`beklemeGun`) ve
  `mevsimdeBir` kuralı. Koddaki `SINIF`, `EYLEM_ADI`, `SALMA_ARASI`, `SIGINMA_ARASI` sabitleri kalktı.
  - Bedeller: hükümdarlık ilanı, iade isteği ve tutsak kardeşi idam 2 eylemlik; ötekiler 1. Gücü yetmeyen karar
    listelenmez; düğmede iki baklava görünür.
  - Bekleme: salma, saray değiştirme ve kardeşe ahit teklifi 360 gün bekler. Süre, kararın verildiği mevsimin ilk
    gününden sayılır (eski "dört mevsim" kuralıyla birebir aynı); Divan sekmesi kalan günü yazar.
  - Denge (200 oyun): %27,5 · %27 · %11,5 · %4,5. Ücretli askerin 2 eylemlik olduğu deneme Süleyman'ı %24,5'e
    indirip Mehmed'i %36'ya çıkardı; bu yüzden ücretli asker 1 eylemlik kaldı.
  - Anlatı süzgecine takılan bir kart başlığı düzeltildi ("Venedik'in gizli talimatı" → "buyruğu").
- **Tarih tetiği (PR-1c, 3. parça):** koşul diline `tarih: ["1403-01-05", "1403-02-28"]` eklendi (gün esaslı; `"1403-03"`
  ya da `"1403"` yazılırsa o ayın ya da yılın tamamı). `olay: true` ve `zorunlu: true` taşıyan kart "tetikli olay"dır:
  koşulu tuttuğu ilk gün zar atılmadan gelir, oyuncunun önünde karar beklese de sıraya girer, her şehzadeye bir kez
  gelir; koşul aralık boyunca tutmazsa düşer. Rakip, tarihî kipte tarihte yapılmış seçimi yapar; alternatif kipte
  `yz` ağırlığıyla seçer. Oyun verisine bu parçada içerik eklenmedi (denge aynı): tarihî olayların günleri
  `docs/fetret/data/kronoloji.json` kayıtlarından alınarak PR-1f'te girilecek; motor sınama kartlarıyla sınanıyor.
- PR-1c'de bilerek yapılmayan: mevsim başı kart çekilişinin güne yayılması. "Tur tur" oynayan oyuncuyu her mevsim
  birkaç kez durduracağı için çekiliş mevsim başında kaldı; yıl içi sürprizi rastgele ve tetikli olaylar sağlıyor.
- **Dil altyapısı (PR-1a devamı; sürüm 3'te açıldı):** `motor/cekirdek/ceviri.js` (saf çekirdek) ve `arayuz/dil.js`.
  Sözlükler `public/games/fetret/dil/tr.json`, `en.json`, `pl.json` (797'şer anahtar; 567'si arayüz v2'nin, `v2.` önekli):
  düz anahtar → metin ya da çoğul biçimleri (`Intl.PluralRules` kategorileri; Lehçe one/few/many/other). Türkçe kaynak
  dildir; eksik anahtar Türkçeye düşer.
  - `sozlukSorunlari` üç sözlüğü denetler: eksik ya da fazla anahtar, boş metin, uyuşmayan yer tutucu, eksik çoğul
    biçimi. Test bunu boş ister (eksik anahtar testi).
  - Etkin dil `?dil=en|pl` ile ya da kayıtlı tercihle (`tariklab.fetret.dil`) seçilir; **dil seçici açık** (açılış
    ekranı ve Menü > Ayarlar). Arayüz v2'nin bütün metinleri ve harita yazıları sözlükte; oyun verisinin metinleri
    `veri/ceviri/<dil>.json` katmanıyla çevrilir (sürüm 3 Faz A: mekanik metinler ve adlar; kartlar ve sözler Faz C).
    Ayrıntı: `gorsel/ARAYUZ-V2.md` §12.
  - **Motor cümleleri (sürüm 3 Faz D):** motor günlük, haber, meşruiyet nedeni, hata, oyun sonu ve döküm (sadakat,
    gelir, gider, sefer tahmini) cümlelerini `ileti(k, p)` (`motor/ileti.js`) ile yazar: Türkçe `metin` aynı kalır,
    yanına `m: {k, p}` eklenir. Şablonlar sözlükte `ileti.*` (349 anahtar, tr/en/pl); motorun Türkçe aynası
    `motor/ileti-sozluk.js`, `node scripts/fetret-ileti-uret.mjs` ile üretilir (`--denetle` CI testinde). Türkçe ek
    yer tutucuları `{x__i|e|in|da|k}`; iç içe ileti değerleri; Lehçe çoğullar one/few/many/other. Arayüz `iletiCevir`
    (`arayuz/dil.js`) ile etkin dilde gösterir, eksik anahtar ya da yer tutucuda Türkçe metne düşer. Test:
    `scripts/fetret-ileti.test.mjs` (EN/PL bot oyunlarının bütün günlük, neden ve döküm satırlarında Türkçe artığı
    taraması). Kalan Türkçe: `tarih.js` sapma metinleri (yalnız eski arayüz), `kayit.js` hataları (v2 kendi
    anahtarlarını kullanır), tertip hızı dökümü (v2'de gösterilmez), vakayiname şablonu (`anlati.js`), harita
    döşemelerine gömülü yer yazıları ve Güçler listesindeki ülke kısa adları (harita verisi; Fable işi, ertelendi).
    Anlatıcı (`/api/ai/fetret`) arayüzün dilinde yazar.
- PR-1a'da kalan: kayıt sürüm 3 (alan adlarının toplu değişimi gerektiğinde), veri şemalarının JSON Schema dökümü.
- Saatin yalnız tercihleri (hız, biçim, durma ayarları) `tariklab.fetret.saat` anahtarında durur; gün oyun kaydındadır.
- Saat kuralı: takvim önce bir gün ilerler, sonra varılan gün işlenir; saat bir olayda durduğunda görünen tarih olayın tarihidir.
- **Denge ölçümü (200 oyun, bot), zafer oranı:** mevsim motoru Süleyman %24,5 · Mehmed %26 · Musa %15 · İsa %4;
  yürüyüşlü gün motoru %25,5 · %29 · %13,5 · %4,5; Divan Gücü ile %29,5 · %31 · %15 · %4 (örneklem hatası yaklaşık 3
  puan). Kuşatma süresi bu ölçümle ayarlandı: rakipler artık mevsim ortasında kuşattığı için süre yarım mevsim kısaltıldı.
  Mevsim motoruna göre Süleyman ve Mehmed yaklaşık 5 puan yukarıda; izlenecek.
- **Hizipler (PR-1d, 1. parça):** dört meşruiyet çubuğunun her biri bir hizbin memnuniyetidir (hanedan ve kapı halkı,
  ulema, gaziler, halk). Tavır: 60 ve üstü sadık, 35 altı huzursuz. Her ayın 1'inde hükümdar şehzadeler için talep zarı
  atılır (çubuk 50 iken %10; hoşnutsuz hizip daha sık ister; ayda en çok bir, aynı anda en çok iki talep; aynı hizip
  240 günde bir). Talep var olan bir iştir (makam atama, ihsan, vakıf, divan, akın, han) ve 180 gün açık kalır:
  karşılanırsa çubuk +5, süresi dolarsa −3. Rakipler de talep alır ve karşılamaya meyleder. Zar olay sayacından atılır.
  Alanlar: `talepler`, `talepGunleri` (eski kayıtlara boş eklenir). Veri: `oyun_verisi.json > hizipler`. Hizipler oyun
  soyutlamasıdır; tarih iddiası değildir. Ölçüm (200 oyun): Süleyman %33,5 · Mehmed %35 · Musa %11,5 · İsa %2
  (örneklem hatası yaklaşık 3 puan; İsa'nın oranı PR-1e'de ele alınacak).
- **Haraç (PR-1d, 2. parça, diplomasi):** hükümdar şehzade, sınırındaki Hristiyan komşudan (Bizans, Sırbistan, Eflak)
  haraç isteyebilir: güç payı en az %30, o komşuyla ahit ya da evlilik yok, komşu başkasına ödemiyor. Haraç mevsimlik
  gelire eklenir (komşunun gücü × 0,3 akçe), Gaziler +3, komşunun hatırı −12 ve bağlılık kalemi −8. Güç payı %20'nin
  altına inerse, sınır ya da taht yitirilirse, komşuya akın edilirse kesilir. Haracı kaldırmak: Gaziler −3, hatır +12.
  Dayanak: `kr.gelibolu_hukumleri` (Süleyman haracı kaldırdı) ve `kr.musa_culus` (Musa haraç istedi); tutar ve şartlar
  oyun soyutlamasıdır, Sırbistan ve Eflak için ayrı kayıt yoktur. Alan: `harac` (eski kayıtlara boş eklenir).
  Ölçüm (200 oyun): Süleyman %31 · Mehmed %32,5 · Musa %8 · İsa %4,5. **Rehine**, aile üyeleri oyuna girince (aile
  parçası) eklenecek.
- **Aile (PR-1d, 3. parça):** hane üyeleri (`oyun_verisi.json > aile`): Kasım, Fatma, Orhan (Süleyman'ın hanesi) ve
  Murad (Mehmed'in oğlu; 1403-1404 tetiğiyle doğar, yıl çıkarımdır ve kartta belirtilir). Doğum yılı, anne adı yoktur.
  Adı kaynaklarda olmayan çocuklar yalnız KURGU olaylarla doğar/ölür ve `kurgu: true` taşır. **Rehine:** elçi eylemi;
  komşunun hatırı +8, bağlılık kalemi +10, Hanedan −2; ahit eşiği 55 → 45; rehinesini tutandan haraç istenmez; erkek
  rehineyi tutana akın Hanedan −4 (taht adayı tehdidi); bağlılık 60 olunca geri istenir. Dayanak: `kr.rehineler`,
  `kr.orhan_meselesi`; sayılar oyun dengesidir. **Evlilik:** Dulkadir ve Eflak kartları artık evlilik bağını kurar.
  **Veraset:** yaş sırası (Süleyman, İsa, Mehmed, Musa); şehzade ölünce oğulları Bizans'a sığınır, rehineler yerinde
  kalır, ötekiler mirasçıya geçer. Saray sekmesinde aile paneli, Divan sekmesinde meşruiyet dökümü (çubuk başına
  tek tek neden). Alan: `aile` (eski kayıtlara başlangıç haneleriyle eklenir; eski rehine bayrakları okunur).
- **Entrika (PR-1d, 4. parça):** tertip türlerinin sayıları koddan veriye taşındı:
  `oyun_verisi.json > kararlar > tertip > turler` altında her türün akçe bedeli, Divan Gücü bedeli, bekleme süresi
  (aynı tür aynı kardeşe), başarı tabanı, mevsimlik ifşa tabanı ve ifşa bedeli (meşruiyet kaybı + kin) durur.
  Türler: casusluk (yeni), suikast, bey ayartma, isyan kışkırtma, hizip desteği (yeni), iftira, tutsak kaçırma.
  Sonuç gecikmelidir: tertip mevsim mevsim olgunlaşır; casusluk ve hizip desteği olgunlaşınca kendiliğinden
  sonuçlanır, ötekiler emir bekler. Casus bir yıl çalışır: rakibin hazinesi, ordusu, Divan Gücü ve tertipleri görünür;
  rakibin sana kurduğu tertibin açığa çıkma olasılığı +%10. Hizip desteği: rakibin o hizbi −5, seninki +2, hizbin
  talep beklemesi kalkar. Bekleme: suikast 360, isyan/casusluk/hizip 180 gün. Hepsi oyun soyutlamasıdır.
  Alan: `entrika` (bekleme, casus; eski kayıtlara boş eklenir).
- **Tarihi Akış (PR-1e, 1. parça):** oyun başında üç kip: **Sıkı** (`tarihi`), **Esnek** (`esnek`, yeni ve
  arayüzde varsayılan), **Serbest** (`alternatif`). Kimlikler eski kayıtlar için korunur. Ayarlar `motor/durum.js >
  AKIS` içindedir: tarihî önyargı ağırlığı (1 / 0,5 / 0), dünya olaylarının kayması (0 / ±1 mevsim / −2..+3), iptal
  (yalnız Serbest), rakip Musa'nın adım adım senaryosu (yalnız Sıkı), kurgu dünya olayları (yalnız Serbest).
  Esnek'te rakip, olaylarda tarihteki seçimi üç kat ağırlıkla ama zorunlu olmadan yapar. **Yapılmadı:** Sıkı kipte
  "sabit ölüm tarihleri" (kaynaklar aralık verir; rakibi senaryoyla öldürmek ayrı bir karar ister) ve gözlemci
  kipi (dört taraf da yapay zekâ).
- **Zorluk ve denge (PR-1e, 2. parça):** zorluk düzeyleri iki yeni ayar taşır (`oyun_verisi.json > zorluklar`):
  `oyuncuyaEsik` (rakibin oyuncuya yürümek için aradığı üstünlük: kolay +0,5, zor −0,25) ve `oyuncuHedef` (rakibin
  oyuncunun illerine verdiği değer: kolay −10, zor +15). Gelir çarpanları aynı kaldı; genel `rakipEsik` 0 oldu. Hile
  yok: rakibin gücü değişmez, yalnız kime yürüdüğü değişir. Esnek kipin tarihî önyargısı 0,5'ten 0,75'e çıktı
  (Süleyman Esnek'te çok erken düşüyordu). Ölçüm DENGE_RAPORU.md'nin son bölümündedir.
- **Dönem sonu özeti ve epilog (PR-1e, 3. parça):** oyun sonu ekranında "tarihe uygunluk" yüzdesi (kim hayatta,
  hangi il kimde, hangi dünya olayı yaşandı: tutan ölçüt / toplam ölçüt), sapmaların türüne göre sayımı ve epilog.
  Epilog yedi kayıttır (`tarih_verisi.json > epilog`): `docs/fetret/data/kronoloji.json` içindeki `kapsam: epilog`
  kayıtlarının tarihi, özeti, güven etiketi, "kaynaklar farklı anlatıyor" sayısı ve TTK atıflarıdır; bir test iki
  dosyanın eşleştiğini denetler. Motor: `motor/donem.js > donemSonu`. **Yapılmadı:** ana hedefle zafer ve meşruiyet
  çöküşüyle yenilgi (tasarım 12.3); karar bekliyor.
- **Hedef motoru (PR-1e, 4. parça):** `motor/hedef.js` her hedefin ilerlemesini (0..1) koşulundan hesaplar ve her
  şehzadenin "etkin hedefi"ni seçer: `değer × ulaşılabilirlik × tarihî önyargı` en yüksek olan açık hedef (önyargı
  Tarihi Akış ağırlığından gelir; süresi geçmiş hedef seçilmez). Rakip, etkin hedefinin gösterdiği ile +2 değer,
  gösterdiği komşu güçle ahit/evlilik puanına +2 verir (`HEDEF.ilPrimi`, `HEDEF.gucPrimi`); oyuncu koltuğundaki bot
  etkilenmez. Hedefler sekmesinde düz bir ilerleme paneli var (`arayuz/panel-hedef.js`). Ölçüm (300 oyun,
  `dogrulama`): Süleyman %26, Mehmed %28,3, Musa %14,3, İsa %5,3; dördü de bantta.
- **Tarihî zincirler, 1402-1405 (PR-1f-1):** oyunun tarih verisi artık araştırma kronolojisinin dizinini taşır
  (`tarih_verisi.json > kronoloji`, 71 kayıt; `node scripts/fetret-sema-kronoloji.mjs` üretir, elle yazılmaz). Kartlar
  `tarihRef` ile bu kayıtlara bağlanır; kart penceresindeki "Tarihte" notu kaydın özetini, güven etiketini (A/B/C),
  TTK atıflarını, "rivayet" (güven C ya da TTK kaynağı doğrulanamadı) ve "Kaynaklar farklı anlatıyor" işaretini
  gösterir (`M.tarihNotu`, `arayuz/panel-tarih-notu.js`). 1402-1405 için 46 mevcut kart bağlandı, 9 yeni gün esaslı
  halka yazıldı (`t1_` önekli; A1-A5, A7, B3, C1, D3). İçerik planındaki A-D zincirlerinin 32 kaydının hepsine en az
  bir kart bağlı. Bağlanamayan tarihî kartlar "tamamlayıcı kaynak" diye gösterilir. Oyun 1 Eylül 1402'de başladığı
  için Ağustos 1402 olayları (kaçış, Bursa yağması, Boğaz geçişi) Eylül-Ekim'de geriye dönük anlatılır.
- **Tarihî zincirler, 1406-1410 (PR-1f-2):** 30 mevcut kart kronolojiye bağlandı; eksik tek halka yazıldı
  (`t2_vezirin_vakfi`: Ali Paşa vakfiyesi, Aralık 1405 - Ocak 1406). Plandaki E zincirinin ve F zincirinin 1410'a
  kadarki halkalarının dayandığı 14 kaydın hepsine en az bir kart bağlı.
- **Tarihî zincirler, 1411-1413 (PR-1f-3):** 35 mevcut kart kronolojiye bağlandı; dört eksik halka yazıldı
  (`t3_aga_uyariyor`: Hasan Ağa, Ocak-Şubat 1411; `t3_son_gecis`: Mayıs-Haziran 1413; `t3_musanin_naasi` ve
  `t3_tek_taht`: Temmuz 1413 sonrası). Plandaki G ve H zincirlerinin 18 kaydının hepsine en az bir kart bağlı. Musa'nın
  defni kaydının TTK kaynağı doğrulanamadığı için kartı "rivayet" işareti taşır. Oyun kapsamındaki 71 kayıttan kartsız
  kalanlar arka plan kayıtlarıdır: `kr.bayezid_saltanati`, `kr.sehzade_sancaklari`, `kr.kurumlar`,
  `kr.timur_sefere_cikar`, `kr.ankara_kuvvetler` (oyun başlamadan önce) ve `kr.suleyman_ikinci_gelis` (güven C).
- **Hedef ağaçları (PR-1f-4):** her şehzadenin 12 hedefi var (toplam 48): 5 **tarihî yol** (`dal: tarihi`; kronoloji
  kaydına `tarihRef` ile bağlı, TTK kaynaklı), 4 **sağlamlaştırma** (`saglam`), 3 **alt tarih** (`alt`; etiketi
  `alternatif`, varsa saptığı kayıt `sapma`). 16 yeni hedef eklendi; yeni alt tarih ve hazine hedefleri `KURGU`
  kaynaklıdır. Yeni alan `sure` (son gün): süresi geçen hedef tamamlanmaz, etkin seçilmez, panelde "süresi doldu"
  görünür (`hedefSuresiGecti`). Panel hedefleri dala göre gruplar, [T] / [A] işareti ve son günü gösterir.
  İçerik planından bilinçli sapmalar: Süleyman'ın "Rumeli'ye geç" hedefi yok (oyun başında zaten Rumeli'de), yerine
  "Musa'yı püskürt" (`kr.kosmidion`); Mehmed'in tarihî yolunda Çamurlu yerine "Rumeli'ye ayak bas" duruyor; İsa'nın
  "Mehmed'i durdur" hedefi tarihte olmadığı için alt tarih dalında.
  Ölçüm (300 oyun, `dogrulama`): Süleyman %25,7, Mehmed %26,7, Musa %9,3, İsa %5; Musa bandın 0,7 puan altında
  (örneklem oynaması ±3); ayar PR-1g'de.
- **Kişiler ve portre eşlemesi (PR-1f-5):** araştırmadaki 74 kişi oyun verisine alındı (`tarih_verisi.json >
  karakterler`; `scripts/fetret-sema-kronoloji.mjs` üretir, elle yazılmaz): ad (tr/en/pl), grup, rol, doğum, ölüm,
  güven, TTK atıfları, oyundaki kimliği ve portre kimliği. `M.kisiNotu(veri, kimlik)` kişi ya da oyun kimliğinden
  kaydı verir; aktör penceresindeki "Tarihte kimdi?" bölümü bunu gösterir (`arayuz/panel-kisi.js`). Portre eşlemesi
  `docs/fetret/data/portre_esleme.json` dosyasındadır: 26 kişinin kendi portresi (`kisi.*`), 48 kişinin temsilî tip
  portresi (`tip.<tip>.<1-3>`) var. Dosya adı `<kimlik>.webp`. Oyun henüz görsel yüklemez; panel yalnız kimliği taşır
  (`data-portre`). Dönüştürülmüş sette olmayan dosyalar tabloda `donusmeyen` listesindedir; PARTİ 20'den (ham12, PR #410) beri boş: `tip.yeniceri.2` çevrildi (henüz kimseye verilmedi; test, listenin dosyalarla uyuştuğunu denetler).
- **Rastgele olay şeması ve görsel alanı (PR-1f-6):** rastgele olay (`olay: true`, `zorunlu` değil) artık bir
  `kume` taşır (`il_halk`, `ordu`, `saray`, `uc`, `ulema`, `ticaret`, `dis_saray`, `hazine`, `kisisel`); kurgu
  kaynaklı ve `alternatif` etiketli olmak zorundadır. 34 yeni örnek olay yazıldı: her kümede 5 örnek var (toplam 45
  rastgele olay; içerik planı hedefi 90 + 40 kişisel, kalan hacmi görsel kol yazacak). Şema, yazım kuralları, küme
  tablosu ve doğrulama komutu `KART_KILAVUZU.md` §9'dadır; `node scripts/fetret-kart-denetle.mjs` küme sayımını
  hedefle birlikte yazar. Kartlara `gorsel` alanı eklendi: 55 kart kendi kronoloji sahnesini (`kr.*`), 206 kart
  genel sahneyi (`genel.*`) taşır; 45 kartın (kişi ve tarih temaları) görseli yoktur. Katalog ve eksik listeleri
  `docs/fetret/data/olay_gorselleri.json` dosyasındadır. Oyun henüz görsel yüklemez.
  **Sıklık tavanı:** bir şehzadeye rastgele olay ortalama 220 günde birden sık gelmez (`OLAY.tavanGun`,
  `olayOlasiligi`); havuz büyüdükçe sıklık değil çeşit artar. Tavan olmadan 45 olayla dört şehzadeye yılda 8 olay
  düşüyordu. Ölçüm (300 oyun, `dogrulama`): Süleyman %28,7, Mehmed %29,3, Musa %14, İsa %5,7; dördü de bantta.
- **Rastgele olay havuzu tamam (sürüm 3 Faz B):** 85 yeni olay yazıldı; havuz 90 rastgele olay (il_halk 18, ordu
  14, saray 14, uc 10, ulema 10, ticaret 10, dis_saray 8, hazine 6) ve 40 kişisel olay (`kume: "kisisel"`); kart
  sayısı 391. Hepsi `KURGU` kaynaklı, `alternatif` etiketli, saray dilinde; kaynak notu "Kurgusal oyun olayı; belgeli
  bir olaya dayanmaz" der, kişisel olaylarda şehzadenin huyu hakkında hüküm verilmez. Her olay bir `genel.*` sahnesi
  taşır; hekim sahnesi olmadığı için üç olay yakın sahneyi kullanır ve `genel.hekim` `olay_gorselleri.json > istenen`
  listesindedir. `OLAY.tavanGun` (220) değişmedi. Ölçüm (300 oyun, `dogrulama`): Süleyman %30, Mehmed %29,3, Musa
  %13,7, İsa %6; dördü de bantta. Havuz üç katına çıkınca bot ölçümü yaklaşık iki kat yavaşladı (her gün her olayın
  koşuluna bakılıyor); `kosulSaglar` sahip olunan illeri ve rakip sayısını artık yalnız gerektiğinde hesaplar (aynı
  tohumla sonuç aynı, yaklaşık %30 daha hızlı).
- **Oyun sonu kuralları (PR-1g, `motor/oyunsonu.js`):**
  **Ana hedef:** her şehzadenin bir ana hedefi var (`oyun_verisi.json > sehzadeler[].anaHedef`; `alternatif` etiketli,
  `KURGU` kaynaklı). Oyuncu koşulu dört mevsim üst üste tutarsa oyun zaferle biter (`sonuc.alt: "hedef"`); rakipler ana
  hedefle oyunu bitirmez. Süleyman ve Mehmed: 18 ilin hepsi ve dört meşruiyet çubuğu 45 üstü; Musa: Edirne dahil 15 il;
  İsa: Bursa dahil 15 il. Hedef paneli ana hedefi ve sayacı gösterir.
  **Meşruiyet çöküşü:** dört çubuğun ortalaması dört mevsim üst üste 10'un altındaysa yenilgi (`sonuc.durum:
  "yenilgi"`); panel sayaç başlayınca uyarır. Bot oyunlarında hiç görülmedi (1.200 oyunda %0).
  **Sabit ölüm (yalnız Sıkı kip):** rakip şehzade tarihteki ölüm mevsimini aşamaz (İsa 1403 güzü, Süleyman 1411 kışı,
  Musa 1413 yazı; `tarih_verisi.json` olaylarından). Tarihteki galip hayatta ve hükümdarsa kurban o mevsimin
  kapanışında ölür; galip onun bütün illerini ve ordusunu devralır. Oyuncunun şehzadesi ve oyuncunun tarihteki
  kurbanı (Mehmed için İsa ve Musa, Musa için Süleyman) kapsam dışıdır. İsa'nın ölüm tarihi kaynaklarda çelişkilidir
  (1403 ya da 1405-1406); oyun eski kararıyla 1403'ü esas alır.
  **Gözlemci kipi:** `M.gozlemciOyunu` dört şehzadeyi de rakip yapay zekâsıyla oynatır; oyun koltuğun ölümüyle
  bitmez. Ölçüm: `node scripts/fetret-denge.mjs --gozlemci`. Arayüzde izleme ekranı yok (yalnız motor ve ölçüm).
  Bilinen eksik: kartlar ve bazı dünya olayları hâlâ koltuğa göre işler; ölçüm koltuğu döndürerek ortalar.
  Ölçüm (300 oyun, `dogrulama`, olağan): Süleyman %30, Mehmed %29,7, Musa %17,3, İsa %7; dördü de bantta.
  Gözlemci, Sıkı kip (200 oyun): Mehmed %55 (tasarım hedefi %70'in altında; bilinen eksik).
- **İki senaryo (`motor/durum.js`, `motor/veri.js`, `oyun_verisi.json > senaryolar`):**
  **Tarihî Senaryo:** başlangıçlar gerçeğe yakın; zorluk şehzadeden gelir, zorluk seçici yok (motor `sehzade` düzeyini
  kullanır). Tarihi Akış yalnız Sıkı ya da Esnek. Rozet ölçümden gelir (`rozetHesapla`: %30 ve üstü Kolay, %20-30 Orta,
  %10-20 Zor, altı Çok zor): Süleyman Kolay (%30,7), Mehmed Kolay (%33), Musa Zor (%15,4), İsa Çok zor (%6,4).
  **Alternatif Tarih:** dört şehzade benzer güçle, farklı dağılımla başlar (her birine 30 bölük, 30 akçe; Süleyman Edirne
  çevresinde 5 il, Musa Sofya çevresinde 5 il ve baştan hükümdar, İsa Bursa çevresinde 6 il, Mehmed Amasya ve Tokat).
  Kimlikler, özellikler ve hedefler aynı kalır. Tarihi Akış yalnız Serbest; zorluk seçici yalnız burada. Paket KURGU'dur
  (oyun kuralı). Ölçüm: 1000 oyunluk doğrulamada (`--tohum bin`) Süleyman %28, Mehmed %20,5,
  Musa %24,5, İsa %17,3. Hedef (dördü de %22-29) Mehmed ve İsa için tutmadı; bilinen eksik, veri `hedefTuttu: false` der.
  Yeni oyun sırası: senaryo -> şehzade -> başla. Alan listesi `03-sistem-tasarimi.md` §12.4'te.
  **Şehzade metinleri:** `sehzadeler[].tarihOzeti` (2-3 cümle, sade "Tarihte" dili) ve `sarayTanitimi` (tek satır,
  saray dili). **Harita için il durumu:** `M.ilDurumu(durum, veri)` her il için sahip, fiilî denetim (şehzade, asi,
  sahipsiz), kuşatan, hak iddia edenler, hükümdar adı, payitaht ve saray bilgisini verir.
  **Tarih kararları (tek satır):** İsa'nın ölümü 1406 kışı alındı (`tarih_verisi.json > isa_olumu`; kaynaklar farklı
  anlatıyor, 1403 diyen de var). "Sivas" ili haritada "Tokat" kısa adıyla görünür (Mehmed'in elindeki yer Tokat-Amasya
  kesimidir; Sivas şehri Timur'un yıkımından sonra tartışmalı). Selanik 1403'te Bizans'a geri verildi; oyunda Süleyman'ın
  başlangıç illerinde kalır (oyun kuralı). Ankara oyun başında sahipsizdir (oyun kuralı; Mehmed'e verilince hedefler ve
  denge bozuldu).
  Gözlemci hedefleri tutmadı: Tarihî Sıkı'da Mehmed %56,5 (hedef %70), Alternatif'te kazanan çıkmayan oyun %42 olduğu
  için şehzadeler %9-20 arasında (hedef her biri %25). Bilinen eksik.
- **Saray dili (ilk parti):** 34 örnek olayın başlığı, anlatısı ve seçenek adları ile 28 kararın `soz` satırı saray
  diliyle yeniden yazıldı (kural: `KART_KILAVUZU.md` §10). Etki satırları, düğme adları, ipuçları ve "Tarihte" notları
  sade kaldı; altı kararın adı açıklamalı oldu ("Olağanüstü vergi topla (salma)" gibi). **İkinci parti:** kalan 272 kart ve 74 kişinin tanıtım satırı da
  yazıldı (`kisiSozleri`, `veri.kisiSozu`); 306 kartın tümü artık bu üslupta (sürüm 3'te eklenen 85 olay da). EN/PL çevirisi sürüm 3 Faz C'de: ilk parçada
  28 karar sözü, 74 kişi sözü ve rolü, şehzade tanıtımları, tarih özetleri, saray tanıtımları, epilog, 29 tarihî
  olayın adı, özeti ve notu ile 71 kronoloji özeti `veri/ceviri/en|pl.json`'a girdi. Kartlar partiler hâlinde
  çevriliyor (`kartlar.kartlar.<id>`: başlık, anlatı, seçenekler, sonuç, zar metni, kaynak notu); ilk 20 kart sürüm 3 Faz B ile, kalan 371 kart PR #413 ile girdi (391/391; test artık bütün kartları ister). Kurgu
  kartının notu çeviride "Fictional" / "Fikcyjn…" diye başlar; `veri.js` kurgu denetimi üç dilde arar.
- **Alternatif Tarih dengesi kapandı (K-114):** ayarsız D paketi kalıcı, yeni tur yok. Bilinen eksik: Süleyman %28,
  Mehmed %20,5, Musa %24,5, İsa %17,3 (1000'er oyun). Metinlerde "eşit şans" denmez; senaryo açıklaması
  (`veri.senaryo.alternatif.aciklama`) "Dört şehzade benzer güçle, farklı dağılımla başlar" der. Alan adları değişmedi.
- **Tarihî Senaryo hızlı tarih denetimi (K-115):** 29 olay, 8 tarihî akış adımı ve kişi kayıtlarının ölüm bilgileri
  `data/kronoloji.json` ile karşılaştırıldı. Düzeltilen: Bayezid'in ölümü 9 Mart 1403, İnceğiz Temmuz 1412, İsa'nın
  kişi kaydındaki ölüm yılı 1406. İşaretlenen ("Kaynaklar farklı anlatıyor"): İsa'nın dönüş günü. Kart metinleri tek
  tek okunmadı; yalnız tarih geçen kaynak notları tarandı.
- **Ahit dengesi (oyun testi A1):** ittifak tektir (`motor/ahit.js > AHIT_KURALI`): ikinci ittifak reddedilir
  (`neden: "tekIttifak"`), motor yeni ittifak bağlarsa tarafların öteki ittifakı saldırmazlığa iner (`ahit_indi`). Bir
  kardeşle ahit sürerken başka kardeşe ahit önermek 1 Divan Gücü fazla ister (`kararBedeli`). Rakip, çıkarı bitince
  ahdi bozabilir (`ahitCikariBitti`: ahit en az 2 mevsimlik, ikisinden de güçlü üçüncü kardeş yok, güç payı ortağından
  0,08 fazla); o zaman da ancak açık üstünlükle yürür (eşik 1,6; ittifakta 2,2). Oyuncu yerine oynayan bot sözünde
  durur. Aile panelinde "ahit sallantıda" notu. Ölçüm (300 oyun, `dogrulama`): Süleyman %35,7, Mehmed %33, Musa %12,3,
  İsa %5,7 (öncesi %27,4 · %36,7 · %13,4 · %6,7). Bilinen eksik: Süleyman bandın 0,7 puan üstünde; Mehmed bandın
  üstünde (değişiklikten önce de üstündeydi).
- **Ahit haritada, sefer öngörüsü (oyun testi A2-A3):** oyuncunun ahitli kardeşiyle en uzun ortak sınırının ortasında
  "kılıç kınında" işareti ve kalan mevsim (çift halka: ittifak; ortak sınır yoksa işaret yok). Sefer hedeflerinin altında
  sonuç cümlesi: `motor/ongoru.js > seferOngorusu` (zar yok, durumu değiştirmez) ilin sahibinde birikecek kini
  (+12, eşik 30'u aşarsa "öncelikli hedef") ve il alınınca bir konak öteden yürüyebilecek kardeşleri (güç oranı 0,9 ve
  üstü) verir. Denge aynı (yalnız gösterim).
- **Savaş raporu (oyun testi B4):** oyuncunun saldıran ya da savunan olduğu her çatışma (meydan, hücum, huruç, yardım
  ordusu) günlük kaydına `veri.rapor` bırakır (`motor/savas.js > raporYaz`): iki ordunun önceki ve sonraki sayısı,
  komutan, arazi, kış, sur, güç kalemleri, güç oranı, zar, saf değiştirenler, esir. İki rakip arasındaki savaşlara rapor
  yazılmaz (kayıt küçük kalsın). Kurallar ve zar sırası değişmedi; rapor yalnız okur. Arayüz v2 haber gelince "savaş
  raporu" penceresini açar, günlük satırından da açılır (`arayuz/v2/savas-raporu.js`, `A.savasRaporu`).
- **Sahipsiz illerde garnizon (oyun testi B5):** sahipsiz ilin garnizonu artık `kale × 5 + 5 + nüfus × 0,8`dir
  (yıkım başına %8 eksilir; `motor/savas.js` `SAHIPSIZ`); kazanan saldıranın kaybı sabit %10 yerine güç oranına göre
  %8–20. Ankara ilk on günde savaşsız düşmez. İsyandaki ve dış güçteki iller eski kuralda kaldı. Tek başına ölçüm
  (300 oyun, `dogrulama`, tarihî): Süleyman %34,7 · Mehmed %39,3 · Musa %13,7 · İsa %2,7; İsa'nın düşüşünü sonraki
  madde (sancağa çağrı) kapatır.
- **Söz ver arayüzde (oyun testi C9):** kişi penceresinde sadakat çubuğunun hemen altında "Söz ver" bölümü: motorun
  o kişi için sunduğu sözler (`sozSecenekleri`), teveccüh kazancı ve vadesi, açık söz ve kalan mevsim, akçe sözü için
  "Sözü tut". Söz verilemiyorsa neden yazılır. Kural değişmedi (`motor/soz.js`); bağdaştırıcı `A.sozBilgisi`,
  `A.sozVer`, `A.sozTut`.
- **Divan yuvaları ve danışman (oyun testi C10-C11):** Divan panelinin başında hep açık üç iş yuvası (salma, asker,
  tertip); Divan Gücü tavandayken iş verilebilecek boş yuva parlar. Üstünde danışman uyarıları (`A.danisman`): oyuncunun
  iline sefere yürüyen kardeş (kalan gün), tavana vurmuş Divan Gücü, boşta bekleyen akçe (`DANISMAN.akce` = 40 ve
  harcanacak iş varsa). Divan sekmesinin sayacı uyarı sayısıdır. Yalnız arayüz; kural değişmedi.
- **Zorluk = kardeşler ne kadar erken yürür (oyun testi D15):** zorluk düzeylerinden gelir çarpanları kalktı
  (`oyuncuGelir`, `rakipGelir` alanları ve gelir dökümündeki "Zorluk ayarı" kalemi yok). Yeni alan `oyuncuyaIlkTur`:
  rakipler oyun başından bu kadar mevsim geçmeden oyuncunun iline yürümez (kolay 10, olağan 0, zor 0); oyuncu ilk taşı
  atıp kin eşiğini (30) aşarsa mühlet biter. `oyuncuyaEsik` kolay +0,3, zor −0,35; `oyuncuHedef` aynı (−10, +15).
  Olağan düzey değişmedi (Tarihî Senaryo ve denge ölçümü bu düzeyi kullanır). Seçim ekranındaki zorluk cümlesi
  (`motor.zorluk.*`) artık bunu söyler. Zorluk seçici yalnız Alternatif Tarih'tedir.
- **İsa'ya özgü eylem: sancağa çağrı (oyun testi D14):** İsa Çelebi'nin `ozelEylem`i `cagri` (Divan işi, 2 Divan Gücü,
  yılda bir): toprağı olan hükümdarken, kendisine iyi bakan (sadakat ≥ 50) ve başka kardeşe bağlı olmayan Müslüman Anadolu
  beyliklerinden en çok üçü ikişer bölük gönderir; her biri 8 hatır yitirir (`motor/eylemler.js` `CAGRI`). Rakip İsa da
  kullanır. Ahit + garnizon + çağrı birlikte ölçüm (300 oyun, `dogrulama`, tarihî): Süleyman %32,7 · Mehmed %36,7 ·
  Musa %13 · İsa %6,3 (bantlar 25–35 · 20–30 · 10–18 · 5–10). Mehmed bu işlerden önce de %36,7 idi; bandına çekmek
  ayrı bir denge işi olarak açık.
- **Sade harita ve @'sız dosya adları (Aralık 2026):** proje sahibi 43 illik haritayı "bozuk gibi" buldu: her ilin
  şehir işareti, flaması, adı ve sahibinin adı birden çizilince telefonda harita okunmuyordu. Değişenler
  (`arayuz/harita-tuval.js`): **kasaba** (kökten kesilen küçük il) uzak görünümde (LOD 0) yalnız rengi ve sınırıyla
  görünür; işareti (boy 17, merkez 22) ve adı orta yakınlıkta (LOD 1) belirir. Kasabanın altında sahibinin adı
  yazılmaz. **İl sınırı** ince düz çizgidir (noktalıydı, telefonda kayboluyordu); iki yanı da sahipsiz sınır da iç
  sınırdır (kesikli kalın çizgi değil). Güç deseni (tarama) daha silik (`DESEN_ALFA` 0,2; 0,4 idi). Parşömen zemin,
  döşemeler ve kipler aynı. **İntikal çerçevesi** (kesikli mavi: ordunun yürüyebileceği kendi illerin) yalnız ordunun
  durduğu il seçiliyken çizilir (yirmi dört illi Süleyman'da bütün ülke mavi ağla kaplanıyordu); sefer hedefi hep
  görünür. **Telefon:** il sayfasındaki ikincil emir düğmesi ("Orduyu buraya yürüt") koyu zeminde koyu yazıydı,
  okunmuyordu (`v2.css`: sayfa da koyu zeminlidir); sade il kartı (tek sahip; kuşatma, hak iddiası, saray yok) dar
  ekranda gizlenir (`data-sade`), bilgi alttaki il sayfasındadır. **Dosya adları:** boy eki `@` yerine `~` ile yazılır (`kapak~sm.webp`, `kisi.isa~xs.webp`,
  `ikonlar~kucuk.webp`; 306 dosya). Cloudflare `@`li yolu `%40`lı adrese yönlendiriyordu (307): her görsel bir fazla
  gidiş-dönüş istiyor, araya giren bazı vekillerde yönlendirme döngüye girip görsel hiç yüklenmiyordu. Test:
  `fetret-gorsel.test.mjs` ("dosya adlarında @ yok"). `fetret-harita-tuval-browser.mjs` yeni kurallara uyarlandı (CI'da
  koşmaz; 43 ille birlikte açılışta düşüyordu). O test hâlâ 1440×900 en yakın görünümde "TEKE" ile "Antalya" yazısının
  bir piksel değmesinde durur; bu eski bir kusurdur (ana dalda da aynı), ayrı iş.
- **Harita yazıları çevrildi, oyun sonu yatay ekranda düzeldi (Aralık 2026):** hata taramasında (üç dilde uzun bot
  oyunu, rastgele tıklama, ekran taraması; motor 60 oyunda değişmezler temiz) iki kusur bulundu. **Dil:** İngilizce ve
  Lehçede tuval haritasının yazıları Türkçe kalıyordu (denizler, boğazlar, İstanbul, komşu devletler, adalar,
  başkentler, limanlar; güçler listesinde "Bizans", "Sırbistan"); çevrilen il adının altına merkez şehrin Türkçe adı
  ikinci kez yazılıyordu ("Didymoteicho" altında "Dimetoka"); büyük harf Türkçe kuralla yapıldığı için "BYZANTİUM"
  çıkıyordu; şehzade deseninin adı ("Yatay tarama") çevrilmiyordu. Çeviri `veri/ceviri/en|pl.json > harita.adlar`
  sözlüğündedir (anahtar haritadaki Türkçe ad); adaptör `A.haritaAdlari()` ile verir, harita `adCevir` ve etkin dilin
  büyük harf kuralıyla yazar. Ekran okuyucu adları da çevrilir. Kartuş ("Rumeli ve Anadolu") pişmiş resimdir, Türkçe
  kalır. **Oyun sonu:** alçak ekranda (yatay telefon, 700 px'ten alçak pencere) sahne katın ortasına hizalıydı; döküm
  uzayınca resim ekranın çok altına düşüyor, sol sütun boş kalıyordu. Sahne artık üste yaslanır ve yazı kayarken
  yerinde durur (`v2-ek.css`). Testler: `fetret-arayuz-v2.test.mjs` ("harita yazılarının çevirisi", "oyun sonu, alçak
  ekran").
- **Canlılık (Aralık 2026):** kullanıcı "daha canlı bir oyun" istedi; dört parça. **Zaman:** kayıtlı hız yoksa saat 2.
  kademede açılır (günde 1 sn; 1. kademe bir mevsimi üç dakikaya yayıyordu). Saat karar, savaş raporu ya da açılan
  pencere yüzünden durduysa iş bitince kendiliğinden sürer (`kabuk.js` `surdurGerekirse`, K-126); oyuncunun
  duraklatması sürdürmez. Duraklamış saatte Oynat yaldızla nabız atar. **Harita hareketi:** `harita-tuval.js` "canlı
  katman", üst katmanın üstünde ekran boyunda ayrı bir tuval. Yürüyen ordu (bütün şehzadelerin) kendi ilinde değil
  yolda çizilir, günün payıyla kayar (`A.zamanAkisi()`), ardında toz kalkar; il düşünce yeni sahibin renginde halka
  yayılıp sancak dikilir, savaşta kılıçlar çakışır, akın ve yağmada kor, isyanda kızıl halka; kuşatılan il saat
  akarken nabız atar. Efektler günlüğe yeni düşen görünür kayıtlardan ve il sahibi farkından çıkar; yükleme ve yeni oyun
  efekt patlatmaz, az hareket tercihinde efekt yok. Katman yalnız bir şey kıpırdarken kare ister. **Rakipler:**
  oyuncuyla ilgisiz yürüyüşlerin kalan yolu da kesikli çizgiyle görünür. Yeri olan haber (il düştü, sefer, akın)
  balonu sahibinin renginde kenar taşır, dokununca harita o ile kayar ve ilde yaldız halka atar. **Olaylar:**
  oyuncunun rastgele olay tavanı 220 günden 110 güne indi, 120 gün olaysız geçerse 30 güne kısalır (`olayTavani`);
  rakiplerin tavanı değişmedi. Ölçüm: oyuncu yılda 4,75 olay yerine 6 görür (rastgele 1,4 → 2,6), en uzun olaysız
  aralık 549 günden 366 güne indi. Mekanik ölçen beş test (ulufe, tur sonu, ay başı geliri, etken süresi, Kırşehir
  zinciri) oyuncuya olay gelmemesini tohum şansına bırakıyordu; bu artık `olaysiz()` (test yardımcısı) ile açıkça
  sağlanır. Rakip yapay zekâ testinin tohum takımı 0, 1, 3 oldu (akın 8 oyunda bir görülür). Kin davranışı testi 48
  yerine 96 oyunla, 1,5 yerine 1,3 kat eşikle ölçer: gerçek oran 144 oyunda ana dalda 1,54, bu dalda 1,50; 48 oyunluk
  örnek tohuma göre 1,1-1,5 arasında oynuyordu, eşik ana dalda bile sınırdaydı. **Hata:** yapay zekâ Divan Gücü yettikçe aynı gün aynı kata ikinci hediyeli elçi
  gönderiyordu (puan değişmediği için aynı eylem yeniden seçiliyordu; iki haber, iki bedel). Aynı gün aynı elçilik
  artık seçilmez (`yzDivanEylemi` `haric`). **Denge** (300'er oyun, tohum `dogrulama`): Tarihî Süleyman %24,7, Mehmed
  %23,7, Musa %10,4, İsa %6 (önce 21,4 / 16,7 / 8 / 7,7; Mehmed, Musa ve İsa bantta, Süleyman bandın hemen altında);
  Alternatif 25,3 / 18 / 28 / 27,7 (fark 10, sınır 12). Testler: `fetret-arayuz-v2.test.mjs` ("canlılık"), `fetret-motor-rastgele.test.mjs`
  ("oyuncunun olay tavanı"), `fetret-arayuz-v2-browser.mjs` (canlılık bölümü).
- **Son cila (20 Aralık 2026):** **Kartuş:** "Rumeli ve Anadolu" başlığı döşemeye pişmişti (EN/PL'de de Türkçe
  görünüyor, iç çerçeveye de değiyordu). Pişirme betiği yazıyı artık çıkarır (`fetret-harita-pisir.mjs`); yalnız
  kartuşu taşıyan dört döşeme ile önizleme yenilendi, başlık ve alt başlık siyasi tuvalde oyunun diliyle yazılır
  (`harita.kartus.baslik`, `harita.kartus.alt`; kartuşun olmadığı en yakın düzeyde yazılmaz). **İkinci yıl (K-129):**
  oyuncu 5.–8. mevsimlerde de idam edilmez (zindana atılabilir); Alternatif'te Mehmed'in 1404 idamı 22'den 0'a indi.
  **Denge** (300'er oyun, tohum `dogrulama`): Tarihî aynı (25 / 23,3 / 10,7 / 6); Alternatif 25,3 / 21 / 26 / 27
  (fark 6; Mehmed hâlâ 22–29 bandının bir puan altında). **Açılış yükü (telefon):** yalnız kaynak dil ve seçilen dil
  sözlüğü iner (`dil.js`; öbür ikisi ~65 KB idi), telefonda küçük parşömen zemini kullanılır (372 → 107 KB).
  **Haber balonları:** telefonda aynı anda en çok iki balon (üçü haritanın yarısını örtüyordu). Testler:
  `fetret-harita-tuval.test.mjs` ("kartuş yazısı"), `fetret-dil.test.mjs` ("dil yükleme"),
  `fetret-arayuz-v2.test.mjs` ("haber balonları"), `fetret-motor.test.mjs` ("ilk yıl amanı").
- **Cila turu 2 (19 Aralık 2026):** oyuncu gözüyle ikinci tur; bulunan kusurlar. **Kayıt:** sayfa ay ortasında kapanınca
  son günler kayboluyordu (40. günde kapanan oyun 31. günden açılıyordu); artık sekme gizlenince, sayfa kapanınca ve
  saat her durduğunda da yazılır (`kabuk.js` `gizlenince`, adaptör `gizlenirkenKaydet` ve `saatKare`; ilk karardan
  önce yazılmaz: açılış ekranında boş bir "sürdür" çıkmaz). **İlk yıl amanı (K-128):** ilk dört
  mevsimde esir düşen oyuncu idam edilmez, zindana da atılmaz; salıverilir ve bir saraya sürgüne gider (Alternatif'te
  oyuncu Mehmed 300 oyunun 41'inde 1403'te idam ediliyordu: oyun beş dakikada bitiyordu). **Zindandan kaçış:** her
  boşa giden deneme şansa %8 ekler, tavan %75 (`KACIS`; oyuncu yıllarca yalnız "kaçmayı dene"ye basıyordu); eylem
  kartı bunu yazar. **Sürgün danışmanı:** Divan'ın danışman kartı sürgündeki oyuncuya dönüş yolunun sıradaki adımını
  söyler (adam topla → ev sahibinin gönlü → sınırdaki ile sefer; `danisman()` `tur: "surgun"`, üç dilde). **Denge**
  (300'er oyun, tohum `dogrulama`): Tarihî Süleyman %25, Mehmed %23,3, Musa %10,7, İsa %6 (dördü de bantta; Süleyman
  24,7 idi); Alternatif 26 / 19,7 / 26 / 27 (fark 7,3; önce 10). Alternatif'te Mehmed'in 1403 ölümü 41'den 0'a indi
  (1404'te 22). Şehzade kartlarındaki oranlar buna göre. **CI:** FETRET test dosyalarının ölçülen süreleri
  `scripts/ci-parallel.mjs` maliyet tablosunda (iki ağır dosya aynı kümeye düşüp ana dal CI'ını 15 dakikanın üstüne
  çıkarıyor, Cloudflare yayını bekleme sınırını aşıp düşüyordu). Tarayıcı testi il çapalarını okumadan önce haritanın
  boşa çıkmasını (`data-bosta`) bekler (yüklü makinede sabit bekleme yetmiyor, test ara sıra düşüyordu). Testler:
  `fetret-motor.test.mjs` ("ilk yıl amanı", "zindandan kaçış"), `fetret-arayuz-v2.test.mjs` ("otomatik kayıt",
  "sürgün danışmanı").
- **Cila turu 1 (19 Aralık 2026):** oyun baştan bir oyuncu gözüyle oynandı; bulunan kusurlar. **Ortak canlılık katmanı
  (FETRET profili, `public/games/shared/canlilik/fetret.js`):** sayı rozetleri düğmenin ortasından çıkıyordu (meşruiyet
  düğmesi başlığın dörtte biri: rozetler ilgisiz yerlerde uçuşuyordu), artık sayının kendisinden çıkar; kar, yaprak ve
  toz bütün ekrana (karar penceresine, panellere) yağıyordu, artık yalnız haritaya yağar; kırmızı "tehlike" çerçevesi
  tek halka 30'un altına inince atıyordu (Süleyman'ın oyununun çoğu), artık oyunun gerçek kuralını izler (dört halkanın
  ortalaması çöküş çizgisine yaklaşınca). **İl kutusu** haber balonlarının üstünde (balonlar emirleri örtüyordu).
  **Telefon:** sahipsiz ilin kartı da sadedir (kart ve sayfa aynı bilgiyi iki kez gösteriyordu); açılış görünümü önce
  oyuncunun ülkesini ekrana sığdırır (doğudaki Mehmed'in illeri kenarda kesiliyordu); İngilizce ve Lehçe kip çubuğu
  sığar, sığmazsa devamı olan kenar solar. **İlk oyun:** seçim ekranından başlayan ilk oyunda açılış kararları bitince
  bir kez karşılama balonu çıkar, dokununca Nasıl oynanır açılır (sayfa menüde saklıydı). **Varis:** il kartı sahibi
  varisin adıyla yazar ("Sahip: Emir Süleyman, Kontrol eden: Orhan Çelebi" yazıyordu). **Şehzade kartları:** deneme
  oyunu zafer oranları ve zorluk rozetleri son ölçüme göre (Tarihî 24,7 / 23,7 / 10,4 / 6; Mehmed "Orta", Musa "Zor";
  Alternatif 25,3 / 18 / 28 / 27,7, tohum `dogrulama`). Testler: `fetret-arayuz-v2.test.mjs` ("ilk oyun", "il kutusu",
  "ortak canlılık katmanı"), `fetret-arayuz-v2-browser.mjs` (telefonda açılış, ilk oyun, varis).
- **Harita genişletmesi, 2. parça: Anadolu 8 → 19 il (Aralık 2026):** toplam 43 il (Rumeli 24, Anadolu 19). Yeni iller:
  Bursa → İznik; Kocaeli → Akyazı; Karesi → Biga, Bergama; Sultanönü → Söğüt; Bolu → Ereğli; Ankara → Kırşehir, Bozok;
  Amasya → Çorum, Canik; Sivas ili ikiye ayrıldı: `sivas` kimliği Tokat'ı (Niksar, Turhal) taşır, `sivaskent` Sivas
  şehridir (Timur 1400'de surlarını yıktırdı: sur 1; kimlik eski kayıtlar ve kartlar için korundu). Anadolu'nun
  kasabaları sursuzdur (sur 1): fazladan kuşatma tempoyu düşürüyordu. Çanakkale Boğazı artık Gelibolu–Biga arasındadır: Rumeli'den geçen ordu önce Biga'ya çıkar.
  Saray sınırları haritadan: Germiyan Bursa, İznik, Karesi, Sultanönü, Söğüt; Candar Bolu, Ereğli, Ankara, Bozok,
  Amasya, Çorum, Canik; Karaman Sultanönü, Ankara, Kırşehir; Saruhan Karesi, Bergama; Dulkadir Sivas.
  **Kural değişiklikleri (`savas.js`, 1. parçanın üstüne):**
  - *Kalenin ardı (`kaleArdinda`):* surlu merkezi (sur 2+) aynı elde durdukça sursuz kasabaya karadan sefer açılmaz;
    ordu kasabanın içinden geçip kaleye yürür (bir konak, tam emir), kale düşünce kasaba teslim olur. "Aynı el" aynı
    şehzade ya da ikisi de sahipsizdir. Sahibinin ordusu kasabadaysa kasaba açıktır; boğazdan çıkarma kasabaya iner
    (Kocaeli'den Çorlu'ya); sürgün de kalenin ardına yürüyemez. Neden: 1. parçada ordular kaleyi kuşatmadan açık
    kasabaları topluyordu; kuşatma yoktu, yardıma koşan ordunun meydan muharebesi de yoktu (Serbest senaryoda İsa
    eski haritada Ankara'yı kuşatan Mehmed'i 30 oyunda 28 kez yardım muharebesiyle bozuyordu, yeni haritada hiç).
    Kuralla Serbest senaryonun toplam zafer payı %65'ten %91'e döndü (eski harita %95).
  - *Yarım emir sadeleşti:* komşu küçük ile (merkez ya da kasaba) sefer yarım emirdir; meydan muharebesini kazanan
    ordu da ikinci emrini alır (kovalama). Kuşatmaya oturan, yardıma koşan ya da eli boş dönen ordu yorgundur.
  - *Merkezin savunması (`cevreHalki`):* merkezin garnizonuna ve meydan savunmasına ailenin aynı eldeki halkı katılır;
    merkez, il bölünmeden önceki gücüyle savunur. Kale himayesi sur başına 3 oldu (5 idi); yalnız boğazdan çıkarmada
    ve kasabadaki meydan savunmasında işler.
  **Açılış ahdi:** Tarihî Senaryo, Süleyman ile İsa arasında iki yıllık (8 mevsim) saldırmazlık ahdiyle başlar
  (`senaryolar[0].ahitler`; kaynak TDV-FETRET, KURE-ISA; tarih kaydı `isa_doner`: Süleyman 1403'te İsa'yı Mehmed'e
  karşı destekledi). Rakip, çıkarı bitince ahdi bozabilir; oyuncu bozarsa bedelini öder. Serbest senaryoda yoktur.
  **Sayılar:** ana hedefler 43 (Süleyman, Mehmed)
  ve 36 (Musa: Rumeli 24 + Anadolu'nun sekizde beşi; İsa: Anadolu 19 + Rumeli'nin onda yedisi); hedefler s5 10, s8 34,
  m5 ve i8 17 il; sayıya bakan üç kart koşulu aynı oranla ölçeklendi (`b_evrenos_karaman` 5, `c_dis_germiyan_safi`
  7, `c_dis_candar_hesabi` en çok 10). Sürgünün ordu tavanı 28 (24 idi). Serbest senaryonun
  açılış meşruiyetleri: Süleyman gazi 33, halk 47 (36, 50 idi); Musa gazi 42, halk 44 (66, 54 idi); İsa gazi 56, halk 58
  (44, 50 idi). Musa'yı 12 bölükle başlatmak denendi: Musa %8,7, İsa %3,3'e düştü; 9 bölükte bırakıldı.
  **Ölçüm (300 oyun):** Tarihî (`dogrulama`) Süleyman %21,4 · Mehmed %16,7 · Musa %8 · İsa %7,7 (bantlar 25–35 ·
  20–30 · 10–18 · 5–10). İsa bandında; **Süleyman, Mehmed ve Musa bantlarının altında, açık not:** dört şehzade
  birbirine yaklaştı (Rumeli parçasında 29 · 29 · 6,3 · 5,3 idi). Seçim rozetleri ölçümden türer: Mehmed "Zor" oldu.
  Bantları geri kazanmak ayrı bir denge işidir. Serbest (`bin`) Süleyman %24,3 · Mehmed %18 · Musa %27,3 · İsa %20,7
  (fark 9,3 ≤ 12; Rumeli parçasında 10,7; 22–29 hedefini Mehmed ve İsa tutmuyor).
- **Harita genişletmesi, 1. parça: Rumeli 10 → 24 il (Aralık 2026):** on sekiz eski il "kök"tür; büyükleri iç çizgiyle
  bölünür (`scripts/fetret-harita-uret.mjs` `BOLMELER`), yeni il verisinde `ana` (kök il) taşır. Rumeli'nin yeni illeri:
  Edirne → Dimetoka, Vize, Çorlu, Yanbolu; Filibe → Zağra; Niğbolu → Vidin, Tırnova; Silistre → Varna, Dobruca;
  Üsküp → Pirlepe, Köstendil; Serez → Gümülcine; Selanik → Vardar (Yenice); Tırhala → Yenişehir. Gelibolu ve Sofya
  bölünmedi. Bir ailenin gelir ve insan toplamı eski ilinkiyle aynıdır. İstanbul Boğazı artık Çorlu–Kocaeli arasındadır;
  Bizans'ın kara sınırı Çorlu, Eflak'ınki Tuna boyu (Vidin, Niğbolu, Tırnova, Silistre, Dobruca), Sırbistan'ınki Vidin,
  Sofya, Köstendil, Üsküp.
  **Kurallar (`motor/veri.js`, `durum.js`, `savas.js`):** ilke, eski haritanın temposunu korumaktır. Her ilin `pay`ı
  (ailesindeki gelir+insan payı; bölünmemiş ilde 1), `konak`ı (bölünmüş ilde 0,5) ve `kok`ü vardır; kök il ailenin
  "merkez"i, ötekiler "kasaba"dır. Yurt, kök ilin bütün ailesidir.
  - *Pay:* il sayısına bakan kurallar (geniş ülke çarpanları, güç payı, rakip YZ eşikleri) `ulkeBuyuklugu` (pay
    toplamı) ile, il almanın bedelleri (`ilOlcegi`: kin, halk, gazi, kayıp, isyan cezası) payla ölçeklenir.
  - *Konak:* küçük ile yürüyüş 5 gündür; intikal menzili 2 konaktır (`intikalYollari`). **Sefer menzili bir
    konaktır** (`SEFER_MENZILI`): komşu il her zaman, ayrıca ordunun kendi kuşatmasız küçük ilinden geçerek onun
    ötesindeki küçük il (iki yarım konak, 10 gün). Boğaz yalnız doğrudan komşuya geçilir. **Karşılama** ve **çekilme**
    de bir konak içindedir (`konakIcinde`, yol kendi illerinden); bozulan ordu bozulduğu ilin ailesinin dışına çekilir
    (`cekilmeYeri`): bütün toprağı tek sancak olan şehzade kaleye kapanır ya da ele düşer.
  - *Yarım emir:* bir kasabaya komşusundan kavgasız sefer ya da yarım konaklık intikal ordu hakkının yarısını
    harcar (`orduEmriPayi`, `orduHarcanan`). Merkeze sefer, boğaz geçişi, sürgünün seferi ve iki adımlık sefer tam
    emirdir; meydan muharebesine giren, kuşatmaya oturan, yardıma koşan ya da eli boş dönen ordu o mevsim başka emir
    almaz. Rakip YZ yarım hakla kalırsa 12 gün arayla en çok iki emir daha verir (`RAKIP_ARDIL`).
  - *Kale himayesi (`himayeMerkezi`, `HIMAYE`):* surlu merkez (sur 2+), aynı eldeki sursuz kasabalarının garnizonuna
    suru başına 5 güç katar; merkez kuşatılınca ya da el değiştirince himaye biter.
  - *Çevrenin teslimi (`teslimOlacaklar`):* merkez bir şehzadenin eline geçince, aynı elde duran sursuz (sur ≤ 1)
    kasabalar direnmeden teslim olur (yıkım yok, huzursuzluk +1); surlu kasaba (Dimetoka, Vidin), sahibinin
    ordusunun ya da muhafız kolunun durduğu il, kuşatılan ve asi il teslim olmaz; komşu devletin aldığı merkezde
    kural işlemez. Rakip YZ hedef değerine teslim olacak illeri katar.
  Denge yolu: ilk ölçümlerde Serbest senaryoda Musa %35–40'a çıktı, Süleyman %14'e düştü. Neden: ordular birbirinden
  uzak kaldı, meydan muharebesi azaldı (Süleyman botu oyun başına 2,5 yerine 1 meydan kazandı), açık kasabalar
  yarım emirle toplandı. Sefer menzili, himaye, merkeze tam emir ve çekilme kuralı bunun için eklendi.
  **Eski kayıt:** eksik iller yüklenirken analarının sahibini, yıkımını ve huzursuzluğunu alır (`kayit.js` `illeriBol`).
  **Hedefler:** Süleyman ve Mehmed'in ana hedefi bütün iller (32); Musa'nınki 29 (bütün Rumeli + 5; eskiden 10 + 5),
  İsa'nınki 25 (Anadolu 8 + Rumeli'nin onda yedisi); "on dört il" hedefi 28 (Rumeli 24 + 4), Rumeli hedefi 14 il oldu.
  Anadolu bölününce yeniden ölçeklenecek. İsa Tarihî senaryoya 31 bölükle başlar (28 idi); Karesi'nin suru 2 oldu
  (1 idi): İsa 300 oyunda %4'te kalıyordu (asker ve hazine artışı işe yaramadı), surlu Karesi ile %5,3. Mircea kartı ve olayı Silistre ile birlikte Dobruca'yı da devreder.
  **Harita üretimi:** `fetret-harita-v3-uret.py --zemin-koru` kâğıt zeminini ve boğaz renklerini korur (Grok kâğıdı
  depoda yok); adımlar `docs/fetret/gorsel/harita-v3/README.md` içinde. **Arayüz:** ipucunda "yarım konak", emirde
  "yarım emir", kasabada "… kalesinin himayesinde", merkez ilde "düşerse teslim olur: …"; Nasıl Oynanır'da ordu maddesi.
  **Ölçüm (300 oyun):** Tarihî (`dogrulama`) Süleyman %29 · Mehmed %29 · Musa %6,3 · İsa %5,3 (bantlar 25–35 ·
  20–30 · 10–18 · 5–10). Süleyman, Mehmed ve İsa bandında; **Musa bandının altında, açık not:** üç ayrı 300'lük
  ölçümde %6,3, %7,4 ve %8 çıktı (önceki harita %10,3). Denenen ve işe yaramayanlar: Süleyman 45 ve Mehmed 30 bölükle
  başlasın (Musa %7,4, İsa %4,7), İsa'ya 42 akçe (%4,7), İsa'nın çağrısı bey başına 4 bölük ve 32 asker (İsa %1,4:
  güçlenen bot devlere erken yürüyor). Seçim rozetleri ölçümden türer: Mehmed "Orta", Musa "Çok zor" oldu. Musa'nın
  dengesi Anadolu bölünürken yeniden ele alınacak (çıkış yolu olan Germiyan–Karesi–Bursa hattı o parçada değişiyor).
  Serbest (`bin`) Süleyman %20,7 · Mehmed %16,3 · Musa %24,7 · İsa %14 (fark 10,7 ≤ 12; önceki harita 11,4; 22–29
  hedefi tutmuyor, önceden de tutmuyordu). Kimsenin kazanamadığı oyun payı Serbest'te %43–51.
- **Dış güçlerin kendi kararları, güçlü rakip YZ, yaş ve doğum (Aralık 2026):** `motor/disguc.js` (`DIS_GUC`): mevsim
  sonunda (Timur çapulunun ardından) serbest bir komşu (hayatta, kimsenin safında değil, şehzadeyle ahdi ve evliliği yok,
  Anadolu'daysa Timur gitmiş, ilk iki mevsim geçmiş) sınırındaki şehzadeye kırgınsa (sadakat < 30) sınır ilini
  **yağmalar** (ordunun durduğu ya da komşusunda durduğu il korunur; yıkım +1, huzursuzluk +1, en çok güç × 0,5 akçe ve hazinenin dörtte biri, halk −1; güç başına 4 mevsimde bir). Sadakat < 22, ordu ilde
  ya da komşusunda değil, güç henüz il tutmuyor ve sefer gücü (güç × 2,6) savunmayı 1,45 kat aşıyorsa ili **alır**
  (8 mevsimde bir; hanedan −3). Alınan il seferle geri alınır. Tarihî Senaryo'da olasılıklar × 0,7. Tehdit listesinde
  "akın edebilir" / "alabilir: ordun uzakta". Rakip YZ (`yzKolKarari`): komşunun alabileceği ilden ya da tehdit altındaki
  merkezden ayrılırken (sefer yine tutuyorsa, en çok iki kol) muhafız kolu bırakır, tehdit kalkınca toplar; komşunun
  almaya hazırlandığı ile ordusunu çeker; sürgündeki şehzade dönüş kapısı olan saraya dost saraylar üzerinden yürür
  (`kapiyaUzaklik`; Menteşe'de ömür boyu beklemez). Yaş: `sehzade.dogum.yil` kaynaklı aralık (Süleyman y. 1377 WP,
  İsa 1377–1380 WP, Mehmed 1386–1387 TDV/İnalcık, Musa bilinmiyor); soy ağacı yaklaşık yaşı yazar. Doğum (`DOGUM`,
  aile.js): yalnız Serbest kipte, yıl sonunda hükümdar ya da evli şehzadenin hanesine kurgu çocuk doğabilir (%18, evliyse
  +%10, hanede en çok 3); zar tohum + yıl + şehzadeden türer, oyunun zar dizisine dokunmaz. Kurgu çocuklar ad alır
  ("Ahmed Çelebi", "Hafsa Hatun"; adlar kurgudur) ve doğum yılı taşır.
  Tutarlılık: şehzadeye haraç ödeyen komşu ona akın etmez; komşunun aldığı il eski sahibini hatırlar
  (`bayraklar.disguc_il_<il>`), o şehzadeyle ahit ya da evlilik kurulunca komşu ili geri verir (`disguc_iade`); rakip
  YZ bu ili geri almayı boş ilden önde tutar. Harita: imlecin altındaki ile ince çerçeve, Güçler'in yanında açılır
  kapanır "İşaretler" anahtarı; ipuçlarında komşu tehdidi ve "bu il senindi". Yan paneldeki başlıklı bölümler açılır
  kapanır, kapalılar tarayıcıda hatırlanır (`fetret.v2.kapaliBolumler`).
  Ölçüm (300 oyun): Tarihî (`dogrulama`) Süleyman %25,4 · Mehmed %30 · Musa %10,3 · İsa %5 (bantların içinde ya da
  sınırında; Mehmed'in seçim rozeti ölçümden türediği için "Kolay"a geçti); Serbest (`bin`) Süleyman %29,7 · Mehmed %20,3 · Musa %27 · İsa %18,3 (fark 11,4 ≤ 12; 22–29 hedefi
  tutmuyor, önceki ölçümde de tutmuyordu). İlk denemede Serbest'te fark 12,3 çıktı (Mehmed %15,7: Anadolu beyliklerinin
  akını); "ordunun yanındaki il akından korunur" ve "yağma hazinenin dörtte birini aşmaz" kurallarıyla düzeldi.
- **Muhafız kolu, yürüyüş yıpranması (Aralık 2026):** `KOL` (durum.js): hükümdar ordusu kendi ilindeyken 4 bölüklük kol
  bırakır (`kolAyir`) ya da geri alır (`kolTopla`); kol ili savunur (garnizonGucu, muharebeGucu "savunan"), yürümez,
  ulufe, tavan ve güç payında sayılır (`tumAsker`), il el değiştirince dağılır. Kayıtta `s.kollar` yalnız kol varken
  bulunur (eski kayıt değişmeden yüklenir). Rakip YZ de kol kullanır (aşağıda). `YIPRANMA` (savas.js): kış seferinde
  %5, boğaz geçişinde %3 (toplanır, en az 1 bölük); intikalde ve sürgünün seferinde yok. İsa'nın çağrısı bey başına
  3 bölük (2 idi): yıpranma İsa'yı %3'e düşürüyordu. Ölçüm (300 oyun, `dogrulama`): Süleyman %23,7 · Mehmed %26 ·
  Musa %13,4 · İsa %5,4. Süleyman bandının (25–35) 1,3 puan altında, ölçüm gürültüsü içinde; açık not. Denenen:
  %4/%2 yıpranma (Mehmed %32 ve %28,7; Musa %10; Süleyman %31; İsa %7) geri alındı.
- **Mehmed'in dengesi: karşı yakada ikmal (Aralık 2026):** Mehmed oyuncu koltuğunda %40,4 kazanıyordu (bant 20–30).
  Denenen ve işe yaramayanlar: başlangıç askeri 32→26 (%41,7), rakip YZ'nin güç payı %40'ı aşan kardeşe daha erken
  yürümesi (%40,7); ikisi de geri alındı. Tanı (60 oyun): Mehmed Anadolu'yu toplayıp boğazı geçiyor, oyun başına
  Süleyman'dan 3 il alıyordu. `sabit.karsiYakaCarpani` 0,9 → 0,75: kendi yakası dışında hücum eden ordu gücünün dörtte
  birini yitirir (evYaka'sı olmayan Musa etkilenmez). Ölçüm (300 oyun, `dogrulama`, tarihî): Süleyman %24,4 · Mehmed
  %25,7 · Musa %12,7 · İsa %5,3. Süleyman bandının (25–35) 0,6 puan altında; ölçüm gürültüsü içinde, açık not. 0,78
  denendi: Mehmed %36,7 (eşik sert). Rozetler ölçümden: Süleyman ve Mehmed artık "Orta". Alternatif Tarih eski
  çarpanı (0,9) kendi `sabit` alanında taşır: 0,75 ile ölçülünce (300 oyun, `bin`) fark 13,3 puana çıkıyordu.
- **Kardeş şeridi (oyun testi C7):** haritanın alt kenarında, her sekmede görünen kardeş kartları (`A.kardesSeridi`,
  `harita-bolmesi.js`): il, asker, oyuncuya kin, ahit (kalan mevsim) ve sıradaki niyet. Niyet `motor/ongoru.js`
  `kardesNiyeti`dir: rakip YZ'nin sefer tartısını (`seferEsigi` + `hedefDegeri`) zarsız okur, durumu değiştirmez; yoldaki
  ordu ve kuşatma olduğu gibi yazılır. "Sefer" dediği yerde YZ de sefere çıkar (sınamada ölçülür). Hedefi oyuncu olan kart
  kırmızı çerçevelidir. Yatay telefonda (yükseklik ≤ 480 px) haritaya yer kalmadığından şerit gizlenir. Yalnız arayüz ve
  salt okunur tahmin; kural değişmedi.
- **İzlenen komplo (oyun testi C8):** Entrika panelinde oyuncunun her tertibi bir karttır (`paneller.js` `komplo`,
  `A.entrika().tertipler`): hedef, elebaşı (oyuncunun subaşısı; yoksa "kendi adamların"), hedefin sarayındaki suç ortakları,
  ilerleme çubuğu ve "bu mevsim ilerliyor: +N · yaklaşık K mevsim kaldı", mevsimlik ifşa riski, tutma olasılığı. Uygula ve
  vazgeç emirleri ait oldukları kartın içindedir. Sayılar motorun kendi hesabıdır (`motor/tertip.js`); kural değişmedi.
- **Rehinenin tek büyük işi (oyun testi D13):** rehine (emanet) şehzade için "taraftar topla" akçe istemez, mevsimde bir
  kezdir ve `REHINE_TARAFTARI` (2) bölük getirir; rehine olmayan sürgünde kural aynıdır (6 akçe, 4 bölük). Tarihî
  senaryoda Musa'nın ilk mevsimi artık boş değildir (5 akçeyle eski bedele yetmiyordu). Arayüz: haritanın ortasında tek
  düğmeli kart (`A.rehine`, `harita-bolmesi.js`), Ordu panelinde neden yürünemediği. Küçük telefonda kart küçülür (açıklama gizlenir, kip
  düğmelerinin altına oturur); yatık telefonda haritada yer yoktur, kart gizlenir (iş Ordu panelinde ve Divan işlerinde). Ölçüm (300 oyun, `dogrulama`,
  tarihî, buraya kadarki bütün işlerle): Süleyman %33 · Mehmed %40 · Musa %14 · İsa %5 (örneklem hatası ≈ ±2,7).
  Mehmed bandının (20–30) üstünde kalmayı sürdürüyor; bu seriden önce de %36,7 idi.
- **Meşruiyete yüz, bildirimler harita kenarında (oyun testi C12, E17):** oyuncunun bir sütundaki meşruiyeti en az
  `MESRUIYET_TEPKISI` (1) puan değişince bildirim saraydan bir kişinin ağzından çıkar (`A.mesruiyetYuzu`: makam sahibi →
  o zümreden en sadık adam → vezir → saraydaki en sadık adam); portresi düşüşte kızarır, artışta yeşerir, balona
  dokununca kişi penceresi açılır. Geniş ekranda balonlar ekranın ortasında değil, haritanın panele bakan kenarında,
  kardeş şeridinin üstünde durur (`kabuk.js` `haritaKenari`). Aynı ana yığılan balonlar en az 0,9 sn arayla art arda
  görünür (`BILDIRIM_ARALIK`); bir günün haberlerinden en çok dördü balon olur (eskiden iki). Kural değişmedi.
- Harita okunurluğu: Güçler listesinde "Sahipsiz" satırı (boyasız parşömen örneği ve sahipsiz il sayısı; hiç yoksa
  gizli). Ülke adı haritada da "Dulkadır" (oyun metniyle aynı). "Doğu beylikleri" yazısı doğu kenarındaki dar şeridin
  ortasında, şerit boyunca akar; "Dulkadır" ile aynı satırda değildir. "Boğdan" ülkenin en geniş yerinde düz durur.
  Gelir kipinde sahibin rengi ton olarak kalır: devlet sınırı boyunca renk bandı ve sahibin deseni gelir rampasının
  üstüne çizilir (öteki ısı kipleri aynı). Veri: `harita.json`, `harita-v2.json`, `harita-v3.json` üretici kaynaklarıyla
  birlikte elle güncellendi (`fetret-harita-uret.mjs` birebir üretir; `fetret-harita-v3-uret.py` Natural Earth
  kaynakları olmadığı için burada koşulmadı, yaylar üreticinin formülüyle hesaplandı); `harita-tuval.json`
  `fetret-harita-pisir.mjs` ile yeniden pişti, döşemeler bayt bayt aynı çıktı.
- Bitiş ekranı (v2) oyunun nasıl geçtiğini anlatır: sonuca göre tek cümlelik özet, elde kalan (mevsim, il, asker,
  hazine, meşruiyet, öldüren), oyunun sayıları (muharebe, kuşatma, saf değiştiren, tertip, isyan, kardeş kanı,
  tutulan/bozulan söz, hedef), dört kardeşin bu oyundaki ve tarihteki sonu, tarihe uygunluk yüzdesi ile başlıca
  sapmalar ve açılır "Gerçekte sonra ne oldu?" epilogu. Veri `oyunSonu()` üzerinden motorun var olan
  işlevlerinden okunur; kural değişmedi.
- Varis (kurgu, "alternatif"): oyuncunun şehzadesi öldürülürse (idam ya da suikast) ve hayatta bir oğlu varsa oyun
  bitmez. Oğul bir saraya sığınır (rehin tutulduğu saray; yoksa Bizans; o da yoksa katilin yanında olmayan ilk saray),
  lalaları taht iddiasını onun adına sürdürür: koltuk sürgünde 3 bölük askerle, kalan hazinenin yarısıyla, hanedan −8
  ve gazi −10 meşruiyetle, kardeş kanı sayacı sıfırlanmış ve katile kinli olarak devam eder. Bir kez olur; varis de
  öldürülürse oyun biter. Rakiplerin ve gözlemci kipinin varisi olmaz. Koltuk motorda şehzadenin kimliğiyle kalır
  (`sehzadeler[p].varis`); geçişten sonraki günlük kayıtları, özet, üst çubuk (ad ve portre) ve bitiş ekranı varisin
  adını taşır. 300'er oyunda zafer oranları değişmedi (Süleyman 33, Mehmed 40, Musa 14, İsa 5); ölümle biten oyunlar
  azaldı (Süleyman %51 → %33, Mehmed %36 → %18).
- Saruhan ile Menteşe ayrı güçlerdir: eski birleşik `saruhan_mentese` aktörü `saruhan` (Saruhan beyi Hızır Şah; güç 3;
  Karesi'ye komşu) ve `mentese` (Menteşe beyi; güç 2; hiçbir Osmanlı iline komşu değil) olarak ikiye bölündü. Bağlılık
  tabanları ve tarih kaydı ortaktır. Saray geçişleri, iki "beyliklerle bağ kur" hedefi ve yedi kart buna göre
  güncellendi (Hızır Şah kartı Saruhan'ı, "Menteşe'ye geç" seçeneği Menteşe'yi gösterir). Eski kayıtlar yüklenirken
  ikiye bölünür. Haritada iki ayrı ülke, renk, sancak ve başkent (Manisa, Milas) vardır; `harita-v2/v3.json` üreticinin
  kurallarıyla elle bölündü (Python üretici Natural Earth kaynakları olmadığı için burada koşulmadı).
  300'er oyunda zafer oranları: Süleyman 27, Mehmed 40,4, Musa 11,4, İsa 5,7 (Mehmed önceden de bandının üstündeydi).
- Henüz mevsimlik kalanlar: sadakat, meşruiyet akışı, il gelişimi, olay kartları, tertipler.
- CI'da çark tarayıcı sınaması (`scripts/fetret-zaman-carki-browser.mjs`) henüz iş akışına eklenmedi (iş akışı dosyası için
  yetki gerekiyor); yerelde çalıştırılıyor.
- PR-1b devamı: sadakat ve il işlerinin aya ya da güne taşınması.
- Görseller: `GROK-ISTEMLERI.md` İstem 2.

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
