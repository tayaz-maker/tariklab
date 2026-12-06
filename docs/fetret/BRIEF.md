# FETRET 1402–1413 — Büyük Dönüşüm Brief'i

**Hedef oyun:** tariklab.com/oyna/fetret
**Repo:** github.com/tayaz-maker/tariklab (ana dal: `main`)
**Çalıştırılacak araç:** Claude Code, model: Fable 5.2 (`/model` ile seçilir)
**Hazırlanma tarihi:** 3 Aralık 2026

> **Önemli not (dürüstlük):** Bu dosyayı Claude Sonnet 5.5 hazırladı. Tarihi bilgiler web kaynaklarından (TDV İslâm Ansiklopedisi, Wikipedia, Kastritsis'in kitabının içindekiler sayfası, akademik makaleler) derlenmiş bir **başlangıç iskeletidir**. Hata içerebilir. Aşama 0'da her tarihi iddia bağımsız kaynakla yeniden doğrulanacak. Bu dosyada "kesin" gibi duran hiçbir tarih, kaynakla doğrulanmadan oyun verisine girmeyecek.

---

## 0. Bu dosya nasıl kullanılır

### 0.1 Claude Code'a ilk mesaj (kopyala-yapıştır)

```
Bu repodaki FETRET oyununu baştan sona dönüştüreceğiz. Önce docs/fetret/BRIEF.md dosyasını
(FETRET-Claude-Code-Brief.md) baştan sona oku. Sonra yalnızca Aşama 0'ı yap: kod tabanını denetle,
tarihi veriyi kaynaklardan doğrula, tasarım belgelerini ve veri şemalarını üret. Oyun koduna
dokunma. Bitince bana Türkçe, sade bir özet ver ve onayımı bekle. Onaydan sonra Aşama 1'den
itibaren brief'teki PR sırasıyla ilerle. Her PR'da testleri çalıştır, ekran görüntülerini üret,
kabul kriterlerini tek tek işaretle.
```

### 0.2 Çalışma düzeni

- Dosyayı repoya `docs/fetret/BRIEF.md` olarak koy (repo yapısına daha uygun bir yer varsa orayı seç ve söyle).
- Bu iş uzun. Her aşama sonunda `docs/fetret/DURUM.md` dosyasını güncelle: ne bitti, ne kaldı, hangi kararlar alındı, hangi PR'lar açık. Yeni oturum açılırsa önce `BRIEF.md` ve `DURUM.md` okunur.
- Önce plan modunda başla. Aşama 0 uzun plan yazmak için değil; veri üretmek ve kodu denetlemek için. Gereksiz planlama yapma, gerçek geliştirmeye geç.
- Headless / worktree ile çalış. Kullanıcının ekranında GUI penceresi açma.
- Uzun işlerde (build, test, toplu içerik üretimi) kısa durum mesajı at.
- Kullanıcıya yalnızca geri dönüşü zor ve makul biçimde iki yöne gidebilecek kararları sor. Geri kalan her karar için bu brief'teki varsayılanı seç, PR açıklamasında ve `DURUM.md` içinde işaretle.

---

## 1. Amaç ve başarı tanımı

FETRET şu an çalışan ama basit bir prototip. Hedef: Paradox tarzı bir büyük strateji oyununun derinliğinde, tarihe sadık, görsel olarak profesyonel, telefonda rahat oynanan bir **Fetret Devri (1402–1413) strateji oyunu**.

### 1.1 Kullanıcı isteklerinin tamamı ve bu dosyadaki karşılıkları

| # | Kullanıcının isteği | Bölüm |
|---|---|---|
| 1 | Harita çok kötü çizilmiş; daha sanatsal formata dönüştür | 9 |
| 2 | Oyunun renkleri dönemin Osmanlısına uygun palete dönüşsün | 8.2 |
| 3 | Oyun formatı Paradox oyunları gibi olsun; mekanikler ve detaylandırmalar aynı derinlikte | 6 |
| 4 | Gerçekçi olsun; tüm tarihi özellikler eksiksiz ve gerçekçi olsun | 4, 5, 15.1 |
| 5 | Oynanış eksiksiz olsun | 6, 12 |
| 6 | Oyun içi dil anlaşılır olsun; Paradox dil formatı gibi hafif ve etkileşimli | 7 |
| 7 | Şehzadelerin tutarlı portreleri çizilip oyuna eklensin; seçilen şehzade görsel olarak görünsün; HOI4 lider portreleri gibi | 10, 8.5 |
| 8 | İşaretler ve seçenekler daha anlaşılır tasarlansın | 8.4, 9.4 |
| 9 | Tasarım profesyonel kaliteye çıksın | 8, 12 |
| 10 | Yazı boyutu doğru optimize edilsin; taşma olmasın | 11, 12 |
| 11 | Mobilde kolay anlaşılır ve doğru küçültmelerle optimize olsun | 11 |
| 12 | Deniz görüntüsü düzgün ve tutarlı olsun | 9.3 |
| 13 | Amaçlar tarihi ve alternatif tarihi olarak tutarlı, mantıklı olsun | 6.10 |
| 14 | Kararların sonuçları olsun | 6.8, 6.9 |
| 15 | Rastgele olaylar olsun | 6.11 |
| 16 | Tüm kişiler ve aile üyeleri detaylı ve mantıklı eklensin | 5 |
| 17 | Oyun dinamikleri mantıklı ve detaylı işlensin | 6 |

### 1.2 Başarı ölçütü

İş ancak şu koşulların hepsi sağlandığında "bitti" sayılır (ayrıntı: Bölüm 12):

1. Her tarihi iddia kaynaklı, güven etiketli ve oyun içinde "Tarihte" notuyla görülebilir.
2. Dört şehzadenin her biri baştan sona oynanabilir, her birinin tarihi ve alternatif hedefleri var.
3. Harita ve deniz ekran görüntüsü olarak tarih atlası kalitesinde; "prototip" hissi vermiyor.
4. 320 px genişlikten 1920 px'e kadar hiçbir yerde yatay taşma, kırpılmış metin, üst üste binen etiket yok.
5. TR / EN / PL üç dilde eksiksiz.
6. Tüm testler yeşil; canlı sitede doğrulanmış.

---

## 2. Değişmez kurallar

### 2.1 Repo ve süreç kuralları (kullanıcının belirlediği)

- Repo: `tayaz-maker/tariklab`, ana dal `main`. Portal TanStack Start / React. Oyunlar `public/games/<slug>/` altında. FETRET'in gerçek yolunu Aşama 0'da doğrula (slug büyük olasılıkla `fetret`).
- **Commit mesajları ve PR açıklamaları İngilizce** olacak. İş küçük, birleştirilebilir PR'lara bölünecek.
- Birleştirme ve yayın: Kullanıcı "birleştir ve yayınla" derse ya da planı onaylarsa PR birleştirilir ve yayınlanır. Aksi halde PR açık kalır. `main`'e birleşince Cloudflare otomatik yayınlar. Ardından `cloudflare-production.yml` iş akışı `expected_sha` ile elle tetiklenir ve canlı site doğrulanır (tariklab.com/oyna/fetret).
- **Testler açık onay olmadan atlanmaz ve devre dışı bırakılmaz.** Test edilmemiş iş "bitti" sayılmaz. Her aşama ölçülebilir kabul kriterleriyle biter.
- Hash'i testlerle sabitlenmiş dosyalarda (örneğin `archives/legacy-games-b-2026-10-22/manifest.json`) gerekirse yalnızca `protectedFiles` güncellenir. Arşiv üyesi kayıtlarına dokunulmaz.
- **Dokunulmayacaklar:** portal ana sayfası, diğer oyunlar. Cloudflare altyapısı korunur: yeni Worker açılmaz, Vercel tarafında değişiklik yapılmaz. Hiçbir yere şifre yazılmaz.
- Yeni dosyaları repo yapısına uygun yere koy; mevcut kod stiline uy.

### 2.2 Özgünlük ve telif

- Hearts of Iron, Europa Universalis, Crusader Kings veya başka hiçbir oyunun görseli, ikonu, fontu, sesi, metni veya arayüz parçası kopyalanmaz. Sadece **tür tarzı ve mekanik fikirler** esin kaynağıdır; hepsi özgün uygulanır.
- Kullanılan her font, ikon ve veri kaynağı açık lisanslı olmalı (OFL, CC0, MIT, kamu malı). `docs/fetret/LICENSES.md` dosyasında tek tek listelenir.
- Portreler ve harita çizimi özgündür. Dönem minyatürlerinin (özellikle 16. yy. Hünername ve benzeri) doğrudan kopyası kullanılmaz; kullanılacaksa lisansı ve kamu malı durumu tek tek kontrol edilir.
- Harita altlığı olarak kamu malı kıyı verisi (ör. Natural Earth) referans olabilir. 1402 sınırları ve il çokgenleri elle çizilir.

### 2.3 Doğrulama ve dürüstlük kuralları

- Uydurma tarihi bilgi yok. Emin olunmayan her şey "belirsiz" diye işaretlenir; oyun içinde de öyle görünür.
- Her tarihi kayıt şu alanları taşır: `kaynaklar[]`, `guven` (A/B/C/K, Bölüm 4.2), `not`.
- Wikipedia yalnızca yönlendirici. Asıl dayanak: TDV İslâm Ansiklopedisi, Kastritsis'in *The Sons of Bayezid* kitabı, birincil kronikler ve hakemli makaleler.
- Kaynaklar çelişirse: seçimin gerekçesi `docs/fetret/KAYNAKLAR.md` içine yazılır; oyunda "Kaynaklar farklı anlatıyor" etiketi çıkar.
- Bu brief'teki bilgiler de doğrulanacak. Brief ile kaynak çelişirse kaynak kazanır ve fark raporlanır.

---

## 3. Mevcut durum (ekran görüntüsünden gözlemler)

> Bunlar tek bir ekran görüntüsünden çıkarıldı. Gerçek kod Aşama 0'da denetlenecek.

- Adres: `tariklab.com/oyna/fetret`. Başlık: "FETRET 1402-1413". Dil seçici: TR / EN / PL. Sol üstte "← Oyunlar".
- Üst bar: menü düğmesi; "Güz 1402 · Mevsim 1/44"; seçili şehzade "Çelebi Mehmed — Ordusu Amasya ilinde"; iki kaynak: "21 (+2)" ve "32 / 32"; dört meşruiyet çubuğu: **Hanedan 43, Ulema 50, Gaziler 50, Halk 56**.
- Harita modları: Siyasi, Sadakat, Gelir, Kale. Yakınlaştır / uzaklaştır düğmeleri. Sol altta renk açıklaması: Süleyman (kırmızı), Mehmed (mavi), Musa (yeşil), İsa (sarı).
- Haritada bayraklar: Edirne (48), Amasya (32), Bursa (28), Germiyan (Musa). Çokgenler düz renk, kenarlar sert, deniz düz mavi ve tekrarlayan desen, etiketler yer yer çakışıyor (Marmara, Bizans çevresi).
- Sağ panel sekmeleri: **Divan, İller, Saray, Kardeşler / Tertip, Hedefler, Defter, Günlük**.
- Divan sekmesi: "Bu mevsim ne yapabilirsin?" kutusu; Ordu bölümü ("32 bölük / 32"); duruş seçenekleri **Karşıla / Temkinli / Bekle**; sefer emri ("Ankara üzerine sefere çık", güç 2,4); "Yürüt: Sivas".
- Alt şerit: son günlük kaydı ("Timur'un elçisi: Tâbiiyet bildirdin, hediyeler gönderdin."), "Mevsimi bitir" düğmesi, üç eylem hakkı göstergesi.
- Dil sorunları: "salma sal", "ahit öner", "ihsanda bulun" gibi açıklamasız eski terimler; tek paragrafta üç ayrı eylem anlatımı.
- Eksikler: şehzade portresi yok; seçim ekranı yok; olay penceresi yok; kararların sonucu görünmüyor; mobil uyum şüpheli.

### 3.1 Aşama 0 denetim görevleri

Aşağıdakilerin hepsi çıkarılıp `docs/fetret/00-denetim.md` dosyasına yazılır:

1. Dosya ve klasör yapısı; build ve test komutları; mevcut test kapsamı.
2. Harita nasıl çiziliyor (SVG mı, canvas mı, CSS mi); il çokgenlerinin veri formatı; il kimlikleri (**oyun mantığı bu kimliklere bağlıysa kimlikleri koru veya eşleme tablosu yaz**).
3. Durum yönetimi, kayıt/yükleme (localStorage anahtarları, sürümleme).
4. i18n yapısı (TR / EN / PL sözlükleri nerede, eksik anahtar kontrolü var mı).
5. Mevcut oyun kuralları: kaynaklar, formüller, eylem hakları, savaş çözümü, AI davranışı, zafer ve yenilgi koşulları. Hangisi var, hangisi yok.
6. Ekrandaki **tüm UI metinleri** (TR / EN / PL) tek tabloya çıkarılır; her biri için "anlaşılır mı?" notu.
7. Sekmeler ne yapıyor? Özellikle "Tertip", "Kardeşler", "Defter", "Hedefler" içerikleri.
8. Mobil davranış, performans ölçümü (ilk yükleme, harita kaydırma).
9. Mevcut tarihi veri (isimler, tarihler, sayılar) ve bunların doğruluk denetimi.



---

## 4. Tarihi omurga (başlangıç iskeleti — Aşama 0'da yeniden doğrulanacak)

### 4.1 Kaynak hiyerarşisi

1. **Akademik ana kaynak:** Dimitris J. Kastritsis, *The Sons of Bayezid: Empire Building and Representation in the Ottoman Civil War of 1402–13* (Brill, 2007). Bölüm başlıkları dönemin ayrıntılı kronolojisini veriyor (ör. 1403 Anadolu mücadelesi, 1403–1410 Rumeli, 1409–1411 Süleyman–Musa, 1411–1413 Musa dönemi).
2. **TDV İslâm Ansiklopedisi:** "Fetret Devri", "Mehmed I", "Mûsâ Çelebi", "Süleyman Çelebi", "Îsâ Çelebi", "Bedreddin" maddeleri.
3. **Hakemli makaleler:** örneğin Nilgün Elam, "Musa Çelebi'nin Rumeli'ye Geçişinde Hristiyan Aktörlerin Rolü (1403–1410)"; Bizans–Osmanlı ilişkileri üzerine Dergipark'taki makaleler.
4. **Birincil kaynaklar:** Âşıkpaşazâde, Neşrî (Cihannümâ), Oruç b. Âdil, Enverî; Bizans tarafı: Dukas, Khalkokondyles; seyahatname: Ruy González de Clavijo (1403–04, Timur'un sarayına giderken Konstantinopolis ve Trabzon'da gözlemler); Timurlu tarafı: Şerefeddin Ali Yezdî; Doğu'dan eleştirel bakış: İbn Arabşah.
5. **Genel eserler** (künyelerini doğrula): Finkel *Osman's Dream*; Pitcher *An Historical Geography of the Ottoman Empire*; Ostrogorsky *History of the Byzantine State*; İnalcık; Imber; Zachariadou *Trade and Crusade*; Barker *Manuel II Palaeologus*; Nicol *The Last Centuries of Byzantium*.
6. Wikipedia: yalnızca yönlendirme, tek başına dayanak olamaz.

**Kaynak önyargısı uyarısı:** Dönemin Osmanlı kronikleri büyük ölçüde zaferi kazanan Mehmed'in hanedanı döneminde veya sonrasında yazıldı. Süleyman ve Musa'nın kronik anlatımlarındaki olumsuz tasviri (ör. "zevke düşkünlük", "zulüm") bu yüzden **iddia olarak** oyuna girer, kesin gerçek olarak değil. Oyunun karakter özellikleri bu belirsizliği taşımalı (ör. "Kronikler böyle anlatır").

### 4.2 Güven etiketleri (her tarihi kayıtta zorunlu)

| Etiket | Anlamı | Oyunda görünümü |
|---|---|---|
| **A** | Çok kaynakla teyitli | "Tarihte:" notu, düz |
| **B** | Kaynaklar tarih veya ayrıntıda farklı | "Kaynaklar farklı anlatıyor" simgesi + farklar tooltip'te |
| **C** | Tek kaynak, tahmin veya rekonstrüksiyon | "Belirsiz" simgesi |
| **K** | Kurgu; tarihte yok (alternatif tarih veya atmosfer) | "Alternatif tarih" etiketi |

### 4.3 Kronoloji iskeleti

> Aşağıdaki tablo, derlenen kaynaklara göre **başlangıç taslağıdır**. Tarih sütunundaki "veya" ifadeleri kaynak ihtilafını gösterir.

| Tarih | Olay | Güven | Not |
|---|---|---|---|
| 20 veya 28 Temmuz 1402 | Ankara Savaşı; Bayezid I Timur'a esir düşer | A (tarih B) | Kaynaklar 20 veya 28 Temmuz verir |
| Ağustos 1402 | Süleyman Gelibolu'ya ulaşır (20 Ağustos); bir kaynağa göre İsa onunla birliktedir | B | İsa'nın bu geçişteki rolü kaynağa göre değişir |
| 4 Eylül 1402 | Süleyman Bizans'a donanma, Gelibolu ve geniş bir toprak şeridi karşılığında barış teklif eder; müzakereler aylarca sürer | B | Bir makaleye dayanıyor; doğrula |
| Sonbahar–Aralık 1402 | Timur Batı Anadolu'da; Beylikler Timur eliyle eski topraklarına döner; Timur İzmir'de bulunur | B | İzmir'in alınış tarihini doğrula |
| 16 Aralık 1402 | İsa, Timur'a tâbi olarak Karesi (Balıkesir) valisi | C | Tek kaynak; doğrula |
| Kış 1402–1403 | İsa Bursa'yı ele geçirir. Timur, Musa'yı serbest bırakır. **İki anlatım var:** (a) Musa Germiyan Yakub Bey'in gözetiminde tutulur, Mehmed'in talebiyle serbest bırakılır; (b) Musa Bursa'ya gönderilir, İsa'yı yenip kısa süre Bursa'ya hâkim olur, Timur çekilince İsa geri gelir, Musa Kütahya'ya ve Karamanoğlu Mehmed Bey'in yanına gider | B | Ekrandaki başlangıç konumu (Musa Germiyan'da) (a) ile uyumlu |
| Ocak–Şubat 1403 | **Gelibolu Antlaşması:** Süleyman; Bizans, Venedik, Cenova, Rodos Şövalyeleri ve Naksos Dükalığı ile anlaşır. Bizans'ın haracı kalkar; Selanik, Marmara ve Karadeniz kıyısında bazı yerler, bazı Ege adaları Bizans'a bırakılır | A (kapsam B) | TDV, Venedik/Cenova ticari anlaşmasını Haziran 1403'e koyar; Wikipedia ocak/şubat verir. Antlaşma sonradan Mehmed I tarafından da uygulandı (1421'e kadar) |
| 8 Mart 1403 | Bayezid I Akşehir'de ölür (cenazesi Bursa'ya götürülür) | A (ayrıntı B) | Cenaze/Musa'nın serbest bırakılma sırası kaynaklarda karışık |
| Mart–Mayıs 1403 | Ermeni-beli ve **Ulubat** savaşları: Mehmed, İsa'yı yener. İsa İstanbul'a kaçar; Mehmed Bursa'ya girer ve Bayezid'in cenazesini gömdürür | B | Ulubat tarihi 9 Mart ile Mayıs başı arasında |
| 18 Mayıs 1403 sonrası | İsa, Süleyman'ın verdiği ordu ile Anadolu'ya döner, yeniden yenilir (Karesi) ve Karaman'a kaçar | B | |
| Eylül 1403 öncesi **veya** 1405–1406 | **İsa'nın ölümü:** Eskişehir'de bir hamamda Mehmed'in adamlarınca yakalanıp boğdurulur; Bursa'da babasının yanına gömülür | **B (büyük ihtilaf)** | Wikipedia ve Clavijo'ya dayanarak "Eylül 1403'te artık hayatta değil"; TDV 1405–1406 verir. Oyunda aralık olarak göster |
| 9 Haziran 1403 | Manuel II Konstantinopolis'e döner ve Gelibolu Antlaşması'nı onaylar | B | |
| 1403 | Stefan Lazarević Belgrad'ı Sırp Despotluğu'nun başkenti yapar | B | |
| Mart 1404 (veya 1406–1409) | Süleyman Anadolu'ya geçip Bursa'yı alır; aynı yıl (veya sonra) Ankara'yı alır; Mehmed Amasya–Tokat'a çekilir | B (büyük ihtilaf) | Wikipedia 1404; TDV 1406–1409 arası bir sefer anlatır |
| 1404 | Mehmed'in Bursa'da hükümdarlık ilanı (TDV) | B | |
| Şubat 1405 | Timur ölür | A | |
| 1406 | Çandarlı Ali Paşa'nın ölümü (Wikipedia: vezirlik 1402–1406) | B/C | TDV, Süleyman'ın 1406–1409 seferinde Ali Paşa'nın yanında olduğunu söyler |
| 1406–1409 | Süleyman'ın Anadolu seferi; Yenişehir ovasında Mehmed'i yener | B | |
| 1409 | Mehmed, Karamanoğlu'nun yanındaki Musa'yı (tâbi kalması şartıyla) Eflak üzerinden Rumeli'ye gönderir; Mircea ve Sırplar destek verir | B | |
| 14–15 Haziran 1410 | İstanbul yakınında savaş; Sırp birlikleri son anda Süleyman'ın tarafına geçer; Musa yenilip Eflak'a çekilir | B | |
| 11 Temmuz 1410 | Edirne önünde savaş (Kosmidion/Edirne) | B | Bir kaynakta Süleyman kazanır, TDV özetinde Musa'nın Sırpları yendiği yazar. Oyunda tek sonuç seçmeden önce kaynaklara bak |
| 17 Şubat 1411 | Süleyman'ın ordusu Edirne'de Musa'ya geçer; Süleyman kaçarken Düğüncü köyü yakınında yakalanır, Musa'nın muhafızı Koyun Musası tarafından boğdurulur; Bursa'ya, I. Murad'ın yanına gömülür | A (ayrıntı B) | |
| Şubat–Mart 1411 | Musa Edirne'de hükümdar olur; sikke bastırır; Kör Şah Melik vezir, Mihaloğlu Mehmed Bey beylerbeyi, **Şeyh Bedreddin kazasker** | B | |
| 3 Eylül 1411 | **Silivri (Selymbria) Antlaşması:** Musa–Venedik | A | |
| 1411 | Musa Bizans'a karşı Karadeniz kıyısı ve Tesalya'yı geri alır; **Konstantinopolis'i kuşatır**; Mehmed'in kuvvetleri şehre destek verir | B | |
| 1411–1412 | Musa Sırbistan'a yürür (Novo Brdo); Selanik'te Orhan (Süleyman'ın oğlu) isyan eder; Musa Selanik'i kuşatır | B | Orhan'ın adı bazı kaynaklarda Kasım |
| Ekim 1412 | **İnceğiz Savaşı** (Çatalca yakını): Musa, yeniçerilerle Mehmed'i yener; Mehmed İstanbul'a, oradan Bizans gemileriyle Anadolu'ya kaçar | B | |
| Bahar–yaz 1413 | Mehmed ikinci kez Rumeli'ye geçer. Yanında Stefan Lazarević, Dulkadıroğlu Nâsırüddin Mehmed Bey, Rumeli uç beylerinin bir kısmı (Gazi Evrenos Bey'in rolü) | B | |
| **5 Temmuz 1413** | **Çamurlu Savaşı** (Samokov yakını, bugünkü Bulgaristan): Musa yenilir; yaralı kaçarken yakalanıp boğdurulur; Bursa'da babasının yanına gömülür. Mehmed tek hükümdar olur (I. Mehmed) | A | |
| 1413 sonrası | Mehmed I Gelibolu Antlaşması'na bağlı kalır; Bizans ve Sırbistan ile yumuşak politika izler | A/B | |
| 1416–1421 (oyun dışı, epilog) | Şeyh Bedreddin ayaklanması; Mustafa Çelebi'nin (Ankara'da esir düşen kardeş) hak iddiası; 26 Mayıs 1421'de Mehmed ölür, II. Murad geçer | B | Epilog metni için; tarihleri doğrula |

### 4.4 Bilinen kaynak ihtilafları (oyunda nasıl ele alınacağıyla)

| Konu | Farklı anlatımlar | Oyunda |
|---|---|---|
| Ankara Savaşı tarihi | 20 Temmuz / 28 Temmuz 1402 | "28 Temmuz 1402 (kaynaklarda 20 Temmuz da geçer)" |
| Musa'nın Ankara sonrası seyri | Germiyan gözetimi vs Bursa'da İsa ile çatışma | Musa senaryosu başlangıcı (a), (b) bir olay zinciri olarak oynanabilir |
| İsa'nın ölümü | 1403 sonbaharından önce vs 1405–1406 | Ölüm "aralıklı" tarih; tarihi akışta olay tetikleyici aralık verilir |
| Süleyman'ın Bursa/Ankara'yı alışı | Mart 1404 vs 1406–1409 | Tarihi akış modunda 1404 aralığı varsayılan; ikinci sefer de sonraki olay |
| Mehmed'in Bursa'daki ilanı | 1403 vs 1404 | Oyunda "1403–1404" |
| Gelibolu Antlaşması'nın kapsamı | Venedik/Cenova ocak–şubat vs haziran 1403 | İki aşamalı olay |
| 1410 Edirne savaşının sonucu | Süleyman galibiyeti vs Musa'nın Sırpları yenmesi | Aşama 0'da Kastritsis'ten kesinleştir |
| Süleyman'ın oğlunun adı | Orhan / Kasım | "Orhan (kaynaklarda Kasım da geçer)" |
| Sikkeler | Yalnızca Mehmed "sultan" unvanıyla; Süleyman "Emir Süleyman b. Bayezid"; Musa "Musa b. Bayezid"; İsa'ya ait sikke bilinmiyor | Unvan sistemi bu bulguya uyar (Bölüm 4.5) |
| Timur'a tâbilik | Çelebilerin Timur'u üstün hükümdar tanıdığı; şartların ayrıntısı belirsiz | Başlangıçta tüm şehzadeler "Timur'a tâbi", şartlar mekanik olarak sade tutulur, güven C |

### 4.5 Anakronizm yasak listesi (oyunda olmamalı)

- **Unvanlar:** Yalnızca Mehmed'in sikkelerinde "sultan" unvanı var. Süleyman "Emir", Musa "Musa b. Bayezid". Oyun arayüzünde şehzadelere **Çelebi / Emir / Şehzade** denir; "Sultan" yalnızca taht hakkı bağlamında kullanılır.
- **Kardeş katli kanunu** (Fatih Sultan Mehmed'e atfedilen kanunname) yok. Emsal olaylar var ama yasal bir kural yok. Oyun kardeş öldürmeyi "kanun"la değil "siyasi risk ve meşruiyet maliyeti" ile ele alır. (Emsaller: Savcı Bey isyanı I. Murad döneminde, Yakub Çelebi 1389 — doğrula.)
- **Barutlu topçu kuşatması** ve sonraki dönem silah sistemleri yok veya çok sınırlı olmalı. Dönemde ateşli silahın yaygınlığını doğrula.
- **Yeniçeri Ocağı** vardır (kaynaklarda Musa ile İnceğiz'de yeniçeri anılır), ama sayıları ve kurumsal yapısı belirsizdir (güven B). Devşirme sisteminin bu tarihte oturmuşluğunu doğrula.
- **Sonraki dönem kurumları:** Enderun düzeni, sonraki divan yapısı, Fatih-sonrası kanunnameler, kul sistemine ait sonraki rütbeler yok.
- **"Sadrazam"** yerine dönemin ifadesi (vezir / vezir-i azam; Çandarlı Ali Paşa'ya "vezir-i azam" deniyor) kullanılır; doğrula.
- **Ulus/modern coğrafya adları** yok: "Türkiye", "Bulgaristan", "Romanya" gibi adlar oyun metninde görünmez; Eflak, Boğdan, Rumeli, Anadolu gibi dönem adları kullanılır.
- **Konstantinopolis'in adı:** "Konstantinopolis (Osmanlıcada Kostantiniyye / İstanbul)". İlk geçişte açıklayıcı tooltip.
- **Takvim:** Tarihler Miladi gösterilir. Hicri karşılığı tooltip'te isteğe bağlı gösterilebilir (Hicri 804–816 aralığı), doğru bir dönüştürücü ile.

### 4.6 Dış aktörler (taslak; hepsi doğrulanacak)

| Aktör | Rol | Güven |
|---|---|---|
| **Timur** (Aksak Timur) | 1402'de Bayezid'i yener, Anadolu'yu paylaştırır; 1403 başında Anadolu'dan ayrılır; Şubat 1405'te ölür | A (Anadolu'dan ayrılış tarihi B) |
| **Manuel II Palaiologos** | Bizans imparatoru; Batı seyahatinden 9 Haziran 1403'te döner; Süleyman'ın müttefiki, 1411–1412'de Mehmed'i Rumeli'ye çağırır | A/B |
| **VII. Ioannes (John VII) Palaiologos** | Manuel'in yeğeni; Manuel yokken İstanbul vekili; Gelibolu Antlaşması'nı imzalayan; sonradan Selanik'te hükümdar (doğrula) | B |
| **Theodoros I Palaiologos** | Mora Despotu (doğrula) | B |
| **Stefan Lazarević** | Sırp Despotu; Bayezid'in eşi Olivera Despina'nın kardeşi (doğrula); 1410'da Süleyman'a, 1413'te Mehmed'e destek | B |
| **Mircea cel Bătrân** | Eflak voyvodası; Musa'nın Rumeli'ye geçişini destekler | A/B |
| **Sigismund (Zsigmond)** | Macar kralı | A |
| **İskender (Alexandru cel Bun)** | Boğdan voyvodası (doğrula) | B |
| **Venedik** | Gelibolu (1403), Silivri (1411) anlaşmaları; ticari çıkar | A |
| **Cenova** | Pera/Galata; Süleyman'la ticari anlaşma | A/B |
| **Rodos Şövalyeleri** | Gelibolu Antlaşması tarafı | A/B |
| **Naksos Dükalığı, Atina Dükalığı** | Ege'de Latin devletleri | B |
| **Carlo I Tocco** | Epir/Arnavutluk'ta; kızı Musa ile evlendirilir (güven C) | C |
| **Memlükler** | Mısır–Suriye; Timur'un 1400–1401 seferinin hedefi (doğrula) | B |
| **Trabzon İmparatorluğu** | Karadeniz'de; Clavijo'nun yolu üzerinde | B |
| **Altın Orda / Kırım** | Haritada var; Rumeli'ye etkisi sınırlı | B |
| **Karamanoğlu Mehmed Bey** | Karaman beyi; Musa'ya sığınma verir; Mehmed ve Süleyman'ın rakibi | A/B |
| **Germiyanoğlu Yakub Bey** | Germiyan beyi; Musa'yı Timur'dan teslim alan (bir anlatıma göre) | B |
| **İsfendiyar (Candaroğlu)** | Kastamonu/Candar; İsa'nın ittifak aradığı beylerden | B |
| **Aydınoğlu Cüneyd** | İsa'nın müttefiki olarak anılır | B |
| **Saruhan, Menteşe, Hamid-Teke** | Timur eliyle geri dönen beylikler | B |
| **Dulkadıroğlu Nâsırüddin Mehmed Bey** | 1413'te Mehmed'e destek | B |
| **Akkoyunlu / Karakoyunlu** | Doğu komşular (doğrula) | C |



---

## 5. Karakterler ve aile

> İstek: "Tüm kişiler ve aile üyeleri detaylı ve mantıklı şekilde eklensin." Hedef: **en az 60 adlandırılmış karakter** (şehzadeler, aile, vezirler, komutanlar, uç beyleri, din adamları, dış hükümdarlar ve elçiler). Sayıyı doldurmak için kişi uydurulmaz. Kaynaklı kişi sayısı 60'a ulaşmazsa, gerçek adlar + "dönem tipi" yan karakterler (açıkça kurgu olarak etiketli, güven K) birlikte kullanılır.

### 5.1 Hanedan (Bayezid ailesi) — taslak

| Kişi | Durum | Not | Güven |
|---|---|---|---|
| **Bayezid I (Yıldırım)** | Oyun başında esir; Mart 1403'te ölür | Oyunda "ölü baba" etkisi: cenaze, hatıra, meşruiyet kaynağı | A |
| **Süleyman Çelebi (Emir Süleyman)** | En büyük oğul (doğum yaklaşık 1377); Edirne | Eşi Theodora (doğrula); oğlu **Orhan** (Bizans'ta rehine; kaynaklarda Kasım da geçer) | B |
| **İsa Çelebi** | Doğum yaklaşık 1380; Antalya sancak beyi idi; Ankara'da babasının yanında savaştı; Batı Anadolu'ya kaçtı | Annesi Devletşah Hatun (kaynak: Wikipedia, doğrula) | B |
| **Mehmed Çelebi** | Doğum yaklaşık 1386–1387 (kaynaklar farklı); Amasya | Timur tarafından onaylanır; oğlu **Murad** (II. Murad) 1404 civarı doğar (doğrula); Mahmud ve Yusuf 1413'ten sonra doğar (oyun dışı) | B |
| **Musa Çelebi** | Ankara'da esir; Timur tarafından serbest bırakılır | Annesi Devletşah Hatun (doğrula); eşleri: Eflak ve Tocco bağlantılı iki evlilik anlatılır (**C**, doğrula) | B/C |
| **Mustafa Çelebi** | Ankara'da esir düşer ve Timur'un yanında kalır | Oyun içinde Doğu'da bir "kayıp prens" olarak yaşar; alternatif tarihte dönüş olayı (güven K); 1419–1421 hak iddiası oyun dışı | B |
| Diğer oğullar (Yusuf, Kasım, Ertuğrul gibi adlar geçebilir) | Kaynak taraması yap | Kayda değer rolleri varsa ekle | C |
| **Bayezid'in eşleri** (ör. Olivera Despina Hatun — Sırp prenses, Stefan Lazarević'in kız kardeşi; Devletşah Hatun; diğerleri) | Kaynak taraması yap | Her şehzadenin annesi ve annelerin hanedan/beylik bağları (Germiyan, Aydın, Sırp, Bizans vb.) tek tek doğrulanacak | B/C |
| Kızlar, damatlar, torunlar | Kaynak taraması yap | Evlilik ittifaklarında kullanılır | C |

**Aile ağacı görünümü** (arayüz): sürüklenebilir ağaç; kişiye dokununca portre, özellikler, ilişkiler, "Tarihte" notu.

### 5.2 Oynanabilir şehzadeler

Dört şehzade oynanabilir. Her birinin başlangıcı, avantajı, zorluğu ve **tarihi ile alternatif yolları** vardır. Her kart HOI4 lider kartı gibi portre, ad, unvan, özellikler ve istatistiklerle açılır.

#### Çelebi Mehmed — Amasya (Orta zorluk, mevcut varsayılan)
- **Başlangıç:** Amasya–Sivas–Tokat çevresi. Timur'un onayı; sikkede Timur adı. Kaynak/hazine sınırlı.
- **Güçlü yanlar:** Anadolu'da halk ve gazi desteği, Bursa'ya ulaşabilme, Timur'un koruması.
- **Zayıf yanlar:** Dar toprak; İsa ve Süleyman iki yandan baskı; Karamanoğlu komşu.
- **Tarihi yol:** 1403'te İsa'yı yen, Bursa'yı al, Süleyman'ın Anadolu baskısına dayan, Musa'yı Rumeli'ye gönder (1409), 1412'de Bizans'la anlaş, 1413'te Çamurlu.
- **Alternatif yollar:** Anadolu–Rumeli bölünmesine razı olmak (ayrı Anadolu sultanlığı); Süleyman'la ittifak; Musa'yı kullanmadan Edirne'yi almak; Bizans'tan erken destek.
- **Özel mekanik:** "Timur'a tâbilik" (Bölüm 6.6).

#### Emir Süleyman — Edirne (Kolay)
- **Başlangıç:** Rumeli: Edirne, Gelibolu, Selanik çevresi, Balkan şehirleri. Vezir Çandarlı Ali Paşa. Büyük ordu ve hazine, deniz yolları.
- **Güçlü yanlar:** Zengin Rumeli, güçlü ordu, Gelibolu Antlaşması'nın verdiği barış ve ticaret.
- **Zayıf yanlar:** Uç beylerinin ve akıncıların sadakati kırılgan; Sırplar ve Eflak; Anadolu'ya geçmek için Boğaz kontrolü gerek; kronik anlatımlarda "yönetime ilgisizlik" iddiası.
- **Tarihi yol:** Gelibolu Antlaşması (1403), İsa'yı destekleyip Mehmed'e karşı kullanma, 1404 Anadolu seferi, Musa'nın 1409 geçişini karşılama, 1410 savaşları, 1411'de ordunun ayrılması.
- **Alternatif yollar:** Anadolu'yu tamamen almak; Musa'yı erken ezmek; Bizans ittifakını derinleştirmek; Sırpları kazanmak.
- **Özel mekanik:** "Hristiyan komşularla antlaşma sistemi" (Gelibolu tipi çok taraflı anlaşma).

#### İsa Çelebi — Bursa / Karesi (Zor)
- **Başlangıç:** Karesi (Balıkesir) ve Bursa çevresi; Bursa dâr-üs-saltana ve babasının mezarı olarak yüksek prestij.
- **Güçlü yanlar:** Bursa'nın simgesel değeri; Batı Anadolu beylikleri (Aydın, Saruhan, Menteşe, Germiyan) ve Candar ile ittifak imkânı.
- **Zayıf yanlar:** Mehmed ve Süleyman arasında sıkışmış; sikke/otorite sınırlı; tarihte kaybeden taraf.
- **Tarihi yol:** 1403'te Bursa'yı tut, Ulubat'ta yenil, Süleyman'ın ordusuyla geri dön, yenil, öl.
- **Alternatif yollar:** Batı Anadolu koalisyonu kurmak; Süleyman'la gerçek ortaklık; Mehmed'le Anadolu'yu bölüşmek.
- **Özel mekanik:** "Beylik koalisyonu".

#### Musa Çelebi — Germiyan gözetimi (Çok zor / hikâye zorluğu)
- **Başlangıç:** Timur'un serbest bıraktığı, Germiyan Yakub Bey'in gözetiminde bir esir-konuk. Toprağı yok, ordusu yok.
- **Güçlü yanlar:** Rakipler tarafından hafife alınmak; Rumeli'de ve Eflak'ta bağlantı kurma ihtimali; hırs.
- **Zayıf yanlar:** Başlangıçta hiçbir kaynak yok; kimsenin sadakati yok.
- **Tarihi yol:** Serbest kalma → Bursa/İsa çatışması (anlatım b) → Kütahya → Karamanoğlu → 1409'da Mehmed'in desteği ile Eflak üzerinden Rumeli → 1410 yenilgi → Edirne ve Süleyman'ın düşüşü (1411) → Şeyh Bedreddin ve sert yönetim → İstanbul kuşatması → İnceğiz zaferi → Çamurlu.
- **Alternatif yollar:** Mehmed'e sadık kalmak; Rumeli'de kalıcı bir devlet kurmak; Bedreddin'le toplumsal düzen reformu; Sırpları ve Bizans'ı kazanmak.
- **Özel mekanik:** "Misafir/Esir statüsü" ve "Haydut-sürgün komutan" evresi: Musa'nın önce takipçi (kadro) toplaması gerekir.

### 5.3 Devlet adamları ve komutanlar — başlangıç listesi

| Kişi | Taraf | Rol | Güven |
|---|---|---|---|
| Çandarlı Ali Paşa | Süleyman | Vezir (vezir-i azam), 1406 civarında ölüm iddiası | B |
| Çandarlı İbrahim Paşa | Musa → Manuel ile iş birliği | Musa'nın İstanbul'a harâc için gönderdiği elçi | B |
| Kör Şah Melik | Musa | Vezir | B |
| Mihaloğlu Mehmed Bey | Musa | Beylerbeyi | B |
| Şeyh Bedreddin Mahmud (Simavna Kadısıoğlu) | Musa | Kazasker; sonradan 1416 ayaklanması (oyun dışı) | A/B |
| Koyun Musası | Musa | Muhafız; Süleyman'ı boğdurur | B |
| Kara Halil | Musa | Komutan (önder birliklerin başında; doğrula) | C |
| Timurtaş Paşaoğlu Umur Bey | Musa | 1413'te Musa'nın yanında kalan nadir beylerden | B |
| Mihaloğlu Yahşi Bey, Burak Bey | Mehmed (1413) | Çamurlu'da Musa'yı yakalayanlar arasında | B |
| Bayezid Paşa | Mehmed | Komutan; Çamurlu'da Musa'yı yakalayan | B |
| İmamzade Halil Paşa | Mehmed | Komutan (kaynak listesinde) | C |
| Fazlullah (Gebze Kadısı) | Mehmed | Bizans ile 1412 anlaşmasında arabulucu | B |
| Hasan (yeniçeri ağası) | Mehmed | Çamurlu'da Musa'nın askerini kazanmaya çalışır, Musa tarafından öldürülür | B |
| Gazi Evrenos Bey | Rumeli uç beyi | 1413'te Sırpları ve uç beylerini Mehmed'e çeker | B |
| Hacı İvaz Paşa ve diğer Mehmed vezirleri | Mehmed | Araştırılacak | C |
| İsa'nın kurmayları | İsa | Araştırılacak | C |

Ayrıca: kazaskerler, kadılar, defterdarlar, nişancılar, beylerbeyleri, subaşılar, akıncı beyleri, tarikat şeyhleri, Bursa tüccarları, Hristiyan komutanlar. Kaynaklı olmayanlar "dönem tipi (K)" olarak ve **kullanıcıya açık biçimde** etiketlenir.

### 5.4 Karakter veri şeması

```yaml
id: sehzade.mehmed
adlar: { tr: "Çelebi Mehmed", en: "Mehmed Çelebi", pl: "Mehmed Çelebi" }
unvanlar: [ "Çelebi", "Amasya hâkimi" ]
dogum: { tarih: "1386..1387", guven: B }
olum: { tarih: "1421-05-26", guven: A, tip: dogal }   # oyun dışı olabilir
anne: kisi.devletshah_hatun?      # doğrula
baba: kisi.bayezid_i
esler: [ ... ]
cocuklar: [ kisi.murad ]
hane: hane.osmanli
kultur_inanc: { kultur: turkmen_osmanli, inanc: sunni }
ozellikler: [ temkinli, dindar_dostu, ... ]      # Bölüm 5.5
istatistik: { diplomasi: 6, idare: 7, askerlik: 6, entrika: 5, ilim: 4 }
ilişkiler: [ { hedef: sehzade.musa, tip: kardes, guven: 40, sevgi: 20, korku: 10 } ]
sadakat_hedefi: sehzade.mehmed
portre: portreler/mehmed.webp
oynanabilir: true
tarihi_yol: [ olay.ulubat_1403, olay.bursa_1404, ... ]
kaynaklar: [ "TDV, Mehmed I", "Kastritsis 2007, s. ..." ]
guven: B
not: "Doğum yılı kaynaklara göre farklı."
```

### 5.5 Özellikler (Paradox tarzı), istatistikler ve sağlık

- **İstatistikler (0–10):** Diplomasi, İdare, Askerlik, Entrika, İlim. Başlangıç değerleri kaynaklı tasvirlerle uyumlu ve savunulabilir olmalı (nedenleri `docs/fetret/02-karakterler.md`).
- **Özellikler** (en az 40, her biri etki satırları, zıtlıkları ve **kaynak notu** ile): Cesur, Temkinli, Hırslı, Cömert, Cimri, Adil, Zalim, Dindar, Gazi, Alim Dostu, Zevk Düşkünü (*kronik iddiası*), Kıskanç, Vefalı, Entrikacı, Sabırlı, Öfkeli, Yetenekli Komutan, İyi Yönetici, Hasta, Yaralı, Esir, Sürgün vb.
- **Özellik edinme/kaybı:** olaylar, savaşlar, yaşlanma, kararlar.
- **Sağlık ve ölüm:** hastalık, yaralanma, savaşta ölüm, suikast, doğal ölüm. **Tarihi ölüm tarihleri** "Tarihi Akış: Sıkı" modunda sabittir (Bölüm 6.12); diğer modlarda olasılıksal.

### 5.6 Aile mekanikleri

- **Evlilik:** siyasi ittifak aracı (Bizans, Sırp, Eflak, Germiyan, Aydın, Candar, Dulkadir vb. ile). Evlilik, ittifak ve miras etkilerini doğurur. Her evlilik tarihi emsale veya makul alternatife dayanır.
- **Doğum ve çocuklar:** olasılıkla; yaş sınırları ve evlilik koşulları mantıklı (ör. makul yaş altında doğum yok).
- **Veraset:** Şehzade ölürse yerine geçecek kişi (oğlu veya kardeşi) kurala göre belirlenir; Orhan (Süleyman'ın oğlu) gibi isimler veraset adayı olabilir.
- **Rehine:** Çocuk veya akrabalar rehine olarak verilebilir (Gelibolu Antlaşması'ndaki Orhan örneği). Rehine sadakati artırır, ama olay riski taşır.
- **Kardeş ilişkileri:** sevgi / güven / korku değerleri; **ahit** (yazılı kardeş anlaşması) ile ateşkes, bölüşüm veya ittifak.
- **Entrika sonuçları:** suikast, esir alma, kör etme (dönemde kullanılan siyasi cezalar için kaynak kontrolü), sürgün.

---

## 6. Oyun sistemleri (Paradox tarzı, özgün uygulama)

> **Ana ilke:** Derinlik, sayısal şeffaflık ve neden-sonuç zinciri. Oyuncu hiçbir sayının nedensiz değişmediğini hissetmeli; her değer üzerine gelince/dokununca **dökümünü** göstermeli.

### 6.1 Zaman

- **Varsayılan öneri:** Gün tabanlı, duraklatılabilir zaman; 5 hız; olay penceresi oyunu otomatik duraklatır. Toplam yaklaşık 3.900 gün. Mevcut "mevsim" kavramı **sezon döngüsü** olarak kalır (hasat, vergi toplama, kış kampı); "sezon sonu özeti" penceresi vardır.
- Hızlı ilerleme: "Sonraki sezona kadar ilerle".
- Mobilde tek elle kullanılabilir hız/duraklat çubuğu.
- Karar: Bu bir mimari değişiklik. Aşama 0 denetimi sonrası Fable karar verir ve gerekçesini belgeler. Mevcut tabanda ciddi engel varsa "sezonluk tur + Paradox derinliği" alternatifi seçilebilir, ama bu **kullanıcıya bildirilir**.

### 6.2 Kaynaklar

- **Hazine (akçe):** gelir (vergi/öşür, cizye, ticaret, ganimet, haraç) – gider (ulûfe/ordu maaşı, saray, hediye ve bağış, haraç, inşa).
- **Asker:** bölükler/binlikler; türlerine göre (Bölüm 6.5).
- **Erzak/ikmal:** sefer ve kuşatma maliyeti; kış ve kıtlık.
- **Prestij:** zaferler, antlaşmalar, hanedan itibarı; diplomatik ve meşruiyet etkisi.
- **Divan Gücü:** vezirin ve hükümdarın yeteneklerine bağlı; kararlar için harcanır (mevcut "3 eylem hakkı" bunun dönüştürülmüş hâli).
- Her kaynak üzerine gelince **gelir/gider dökümü**.

### 6.3 Meşruiyet ve fraksiyonlar

Mevcut dört çubuk korunur ve derinleştirilir: **Hanedan, Ulema, Gaziler, Halk**. Üstüne:
- **Fraksiyonlar:** Gaziler/Akıncılar, Kapıkulu/Yeniçeriler, Rumeli uç beyleri (Evrenosoğulları, Mihaloğulları vb.), Anadolu beylik tebaası ve Türkmen aşiretleri, Ulema ve tarikatlar, Esnaf/tüccar (Bursa ipek ticareti), Hristiyan tebaa ve vasaller.
- Her fraksiyon: memnuniyet, güç, talepler (ör. "Beylerbeyiliği istiyor"), tavır (sadık / kararsız / isyan).
- **Meşruiyet** bir tek sayı değil; her şehzade için dört çubuğun bileşkesi ve kaynakları (hak iddiası, Timur onayı, Bursa'nın kontrolü, babanın cenazesi/mezarı, antlaşmalar). Dökümü görünür.
- Eşikler: düşük meşruiyette isyan, ordu firarı, vezir ihaneti olayları.

### 6.4 İl sistemi

Mevcut illerin kimlikleri korunur (Edirne, Gelibolu, Filibe, Sofya, Üsküp, Niğbolu, Silistre, Serez, Selanik, Tırhala; Karesi, Bursa, Saruhan, Aydın, Menteşe, Germiyan, Hamid-Teke, Sultanönü, Kocaeli, Bolu, Ankara, Amasya, Sivas, Karaman, Dulkadir, Trabzon vb.) ve Aşama 0'da gerçek listeyle karşılaştırılır.
- **Alanlar:** nüfus, vergi, ticaret/ipek/liman, kale seviyesi, yol/geçit, sadakat (şehzade bazlı), kontrol, yerel hanedan (uç beyi ailesi), din/etnik bileşim (Müslüman Türkmen, Hristiyan Slav/Rum, Ulah vb. — tarihî ve saygılı dille), akıncı havuzu, tımar oranı, iklim/arazi.
- **Şehir etkileri:** yağma, kuşatma hasarı, kıtlık, salgın, isyan.
- **Başkent kavramı:** Edirne (Rumeli) ve Bursa (dâr-üs-saltana) için prestij.
- **Boğaz geçişi:** Gelibolu ve İstanbul Boğazı'nda geçiş; donanma veya Bizans/Ceneviz izniyle.

### 6.5 Ordu ve savaş

- **Birlik türleri:** Kapıkulu/Yeniçeri (sayıları belirsiz), tımarlı sipahi, akıncı, azap/yaya, Türkmen aşiret atlıları, Hristiyan vasal birlikleri (ör. Sırp ağır süvarisi), Eflak desteği. Başlangıç sayıları kaynak taramasıyla (Aşama 0).
- **Komutanlar:** komutan istatistikleri ve özellikleri savaşa etki eder.
- **Hareket:** il komşuluk grafiği üzerinde gün bazlı; mesafe, arazi, mevsim ve ikmal etkiler.
- **Duruşlar:** mevcut Karşıla / Temkinli / Bekle seçenekleri simge ve tek satır açıklamayla yeniden adlandırılır; anlamlar Aşama 0'da netleşir.
- **Savaş çözümü:** arazi, sayı, moral, komutan, süvari/piyade dengesi, yorgunluk. **Savaş penceresi** (Paradox'taki gibi): iki taraf kartı, güçler, çarpan listesi, sonuç ve kayıplar.
- **Kuşatma:** kale seviyesi, süre, açlık, ihanet; kuşatma ilerleme çubuğu.
- **Savaş sonrası:** esir, ganimet, yağma, sadakat değişimi.
- **Firar ve isyan:** ulûfe ödenmezse veya moral düşerse.
- Topçu/baruta dair her şey için Bölüm 4.5 kuralı.

### 6.6 Diplomasi

- **Eylemler:** elçi gönder, hediye/bağış, ittifak, evlilik, ateşkes, barış, vasallık/tâbilik, rehine al-ver, haraç iste, geçiş izni, ticaret anlaşması, hak iddiası ilanı.
- **Tâbilik (Timur):** başlangıçta tüm şehzadeler Timur'a tâbi sayılır (güven C); Timur'un ölümü (1405) bu mekaniği çözer. Haraç/hediye ve koruma dengesi.
- **Antlaşma sistemi:** Gelibolu tipi çok taraflı, maddeli antlaşmalar; maddelerin süresi ve ihlali.
- **Dış aktörlerin tavrı:** "Görüş (opinion)" sistemi; her aktör için olumlu/olumsuz etkenler listesi.
- **Hristiyan ve Müslüman komşular:** dinî-siyasi etkiler gazi/ulema memnuniyetini etkiler (ör. Hristiyan müttefik = Gaziler'de düşüş riski).

### 6.7 Entrika

Paradox'un "plan/scheme" sistemine benzer: **gizli planlar**; başarı şansı, süre, ifşa riski; casus/ajan atama; hedef: suikast, esir alma, ayaklandırma, sadakat satın alma, evlilik bozma, sahte mektup. Başarısızlıkta diplomatik ceza.

### 6.8 Divan kararları (aksiyonlar)

En az 25 karar; her birinin maliyeti, bekleme süresi, ön koşulu ve **sonuç zinciri** vardır. Başlangıç listesi:
- Asker yaz (tımar/ulûfe), Olağanüstü vergi topla (**Salma**), Divanı topla, Hediye/bağış ver, Ahit öner, Elçi gönder, Evlilik teklif et, Casus yerleştir, Kale tahkim et, Yol ve köprü onar, Gaziler'e ganimet vaadi, Ulemaya vakıf bağışı, Tüccara imtiyaz, Vezir/Kazasker/Beylerbeyi ata veya azlet, Uç beyine ikta ver, Sürgün et, Hapset, Kör et (kaynağa uygunluğu kontrol), Af ilan et, Kıtlıkta tahıl dağıt, Esir fidyesi öde/iste, Haraç iste, Sefer ilanı, Kış kampı kur, Gizli bir plan başlat.
- Her karar tooltip'inde: **maliyet, doğrudan etki, gecikmeli etki ihtimalleri, risk**.

### 6.9 Olay motoru

**Ana yapı:**
- **Olay türleri:** tarihi (tarihe bağlı tetikleyici), rastgele (MTTH: ortalama gerçekleşme süresi), zincir (başka olayın devamı), alternatif tarih (sapma sonrası), kişisel (karakter bazlı).
- **Tetikleyici ve koşullar:** tarih aralığı, oyuncu, il kontrolü, karakter durumu, ilişki, kaynak, bayrak, mevsim, rastgelelik, "bu olay yalnız bir kez".
- **Seçenekler:** her seçenek **anında etki**, **gecikmeli etki** (N gün sonra olay/modifier), **kalıcı modifier** (süreli etkenler), **bayraklar**, **yapay zekâ tercihi**.
- **Modifier sistemi:** "Etkenler" listesi; her etken kaynak, süre ve etkilerle görünür.
- **Tooltip'ler** her seçenekte otomatik üretilir (Bölüm 7.4).
- **Tarihte notu:** olayın tarihi dayanağı, güven etiketi, kaynak.

**Olay şeması (örnek):**
```yaml
id: olay.hist.timur_elcisi_1402
tur: tarihi
tetik: { tarih_aralik: ["1402-09-01", "1402-10-15"], oyuncu: [mehmed], kez: 1 }
baslik: { tr: "Timur'un Elçisi", en: "Timur's Envoy", pl: "Wysłannik Timura" }
metin:
  tr: "Timur'un elçisi Amasya'ya geldi. Ankara'daki yenilginin gölgesinde, Çağatay çadırlarının
       gölgesi artık Anadolu'nun üstünde. Elçi sessizce bekliyor: cevabını bekliyor."
gorsel: olay/elci.webp
secenekler:
  - id: tabi_ol
    etiket: { tr: "Tâbiiyet bildir, hediye gönder" }
    ai_tercih: 70
    etkiler: [ { hazine: -10 }, { iliski: [timur, +20, sure_gun: 365] }, { bayrak: timur_tabi },
               { fraksiyon: [gaziler, -3] } ]
    gecikmeli: [ { gun: 90, olay: olay.timur_haraci } ]
  - id: oyala
    etiket: { tr: "Cevabı oyala" }
    etkiler: [ { iliski: [timur, -5] }, { rastgele_olay_olasiligi: [olay.timur_ofkesi, 25] } ]
tarihte: { metin: "Mehmed Timur'un üstünlüğünü tanıdı; sikkelerinde Timur adı geçti.",
           guven: B, kaynaklar: ["Wikipedia: Ottoman Interregnum", "doğrula: Kastritsis 2007"] }
```
> Bu bir **biçim örneğidir**; metnin tarihî ayrıntıları Aşama 0'da doğrulanır.

**Hedef sayıları (asgari):** tarihi/zincir olaylar **≥ 45**; rastgele olaylar **≥ 90**; karakter/kişisel olaylar **≥ 40**; alternatif tarih olayları **≥ 30**. Her olayda en az 2 seçenek ve en az bir görünür sonuç. **Kalite > miktar:** sayı doldurmak için uydurma tarihi iddia yazılmaz.

### 6.10 Hedefler (amaç ağacı): tarihi + alternatif tarihi

**Kurallar (mantıksızlığı önlemek için):**
1. Her hedef şu alanları taşır: `dayanak: tarihi | alt_tarih`, `gerekce` (neden makul), `onkosul[]`, `sonuc`, `basarisizlik_sonucu`, `cakisma[]` (aynı anda yapılamayan hedefler), `kaynak`, `guven`.
2. **Alternatif tarih hedefi** yalnızca gerçek bir **sapma noktasından** (aşağıda) türetilir ve makul bir nedensellik zinciriyle ulaşılabilir olmalıdır (kaynak, ordu, diplomasi, meşruiyet koşulları).
3. Hedef ağacı her şehzade için **en az 12 düğüm** (tarihi + alternatif); "Tarihi Akış" modunda tarihi düğümler öne çıkar.
4. Ödüller makul (aşırı güç artışı yok); başarısızlığın gerçek bir bedeli var.
5. Otomatik test: her hedefin önkoşulu oyunda gerçekten sağlanabilir mi? (Bölüm 12.2)

**Doğrulanmış sapma noktaları (hook'lar):**
1. **1403 Ermeni-beli/Ulubat:** İsa kazanırsa Bursa onda kalır.
2. **1403 Gelibolu:** Süleyman–Bizans ittifakı derinleşirse (ortak Anadolu seferi, evlilik).
3. **1404 Süleyman'ın Bursa seferi:** Bursa halkı kimden yana?
4. **Şubat 1405 Timur'un ölümü:** tâbilik çözülür; beyliklerin tavrı.
5. **1409 Musa'nın Eflak üzerinden geçişi:** Eflak ve Sırp desteği, Mehmed'in şartı.
6. **Haziran–Temmuz 1410:** Sırpların taraf değiştirmesi; Edirne önündeki savaş.
7. **Şubat 1411:** Süleyman'ın ordusunun ayrılması (Çandarlı Ali Paşa'nın yokluğu).
8. **1411 İstanbul kuşatması:** Mehmed'in Bizans'a desteği veya desteksizliği.
9. **Ekim 1412 İnceğiz:** Mehmed'in yenilgisi ve Bizans gemileriyle kaçışı.
10. **1413 Çamurlu:** Evrenos Bey, Sırplar ve Dulkadır desteğinin dengesi.

**Örnek hedef ağaçları (taslak):**
- *Mehmed:* [T] İsa'yı bertaraf et → [T] Bursa'yı al → [T] Anadolu'da nüfuzunu sağlamlaştır → [T] Musa'yı Rumeli'ye yönlendir (1409) → [T] Bizans ile anlaş (1412) → [T] Rumeli'ye geç ve Çamurlu'yu kazan. Alternatif: [A] Anadolu Sultanlığı'nı kalıcı tanıt (Süleyman'la Boğaz sınırı), [A] Süleyman'la ortak Musa karşıtı ittifak, [A] Karamanoğlu'nu zayıflat, [A] Bizans ile erken ittifak.
- *Süleyman:* [T] Gelibolu Antlaşması → [T] Rumeli'de otoriteyi kur → [T] Anadolu'ya geç (1404) → [T] Musa'ya karşı savun. Alternatif: [A] Anadolu'yu Mehmed'e karşı tamamen al, [A] Musa'yı daha erken sistemden ele, [A] Sırp ittifakını sağlamlaştır.
- *İsa:* [T] Bursa'yı tut → [T] Batı Anadolu koalisyonu → [T] Mehmed'i durdur. Alternatif: [A] Süleyman'la ortak Anadolu seferi, [A] Mehmed'le bölüşüm.
- *Musa:* [T] Serbest kal → [T] Müttefik bul (Karaman/Eflak) → [T] Rumeli'ye geç → [T] Edirne'yi al → [T] İstanbul'u kuşat. Alternatif: [A] Bedreddin ile toplumsal düzen reformu, [A] Mehmed'le sadık ortaklık, [A] Sırpları kazan.
- Düğüm etiketleri: [T] tarihi, [A] alternatif tarih.

### 6.11 Rastgele olay kataloğu (kategori ve örnek)

Rastgele olaylar **tarihî bir iddia taşımaz**; döneme uygun "olabilirlik" taşır ve MTTH ile tetiklenir. Kategoriler (her biri ≥ 8 olay):
- **Ekonomi/çevre:** hasat bolluğu, kıtlık, kış sertliği, sel, çekirge, salgın (hastalık), ticaret kervanı, haydut baskını.
- **Askerî:** firar, ulûfe isyanı, komutan başarısı/hatası, casus yakalama, ganimet paylaşımı kavgası, kale komutanının ihaneti.
- **Siyasi:** vezir entrikası, uç beyi talebi, ulema fetvası, derviş vaazı, halk şikâyeti, elçi gelişi, rehine kaçışı.
- **Hanedan:** hastalık, doğum, evlilik teklifi, kardeşten mektup, annelerin entrikası, av kazası.
- **Dış:** Bizans'tan teklif, Sırp elçisi, Venedik tüccarı, Cenevizli ticaret şartı, Karamanoğlu baskını.
- **Dinî/kültürel:** vakıf, medrese inşası, şeyhin kehaneti (çok hafif, atmosferik), kutlama.
- **Kişisel:** karakter özelliğine göre (ör. "Cömert" bir şehzade için hediye taleplerinde artış).
- Her olay: koşul, ağırlık, soğuma süresi (cooldown), **seçenekler ve sonuçlar**.

### 6.12 Yapay zekâ ve "Tarihi Akış" ayarı

- Oyuncu olmayan şehzadeler **hedef güdümlü** karar verir (hedef puanlaması + kaynak + tehdit + tarihi önyargı).
- **Tarihi Akış** modu (oyun başında seçilir): **Sıkı** (AI ve olaylar tarihi yolu izler; sapmalar yalnızca oyuncu eylemiyle), **Esnek** (varsayılan; tarihi eğilim + serbestlik), **Serbest** (tarihi önyargı kapalı).
- Zorluk: Kolay / Normal / Zor (AI bonus/ceza; olay şiddeti).
- Rastgelelik: **tohumlu (seeded) RNG**; oyun kaydı tohumu saklar (tekrarlanabilirlik, hata ayıklama).

### 6.13 Oyun sonu

- **Zafer:** tek hayatta kalan şehzade olmak (tarihi: Mehmed, 5 Temmuz 1413 öncesi veya sonrasında) veya belirlenmiş ana hedef.
- **Yenilgi:** şehzade ölür/esir düşer/sürgün olur ve veraset yok; meşruiyet çöker.
- **Zaman sınırı:** 1413 sonu. Süre bitiminde "Dönem Sonu" özeti.
- **Dönem sonu ekranı:** sonucun tarihe uygunluğu; hangi sapma noktalarında ayrıldığınız; **epilog** (gerçekte olanlar: 1416 Bedreddin, 1421 II. Murad vb.; kaynak doğrulanarak).

### 6.14 Kayıt ve yükleme

- Sürümlü kayıt (şema sürümü); geriye dönük uyum (eski kayıtlar migrate edilir veya nazikçe reddedilir).
- Dışa/içe aktarma (dosya).

### 6.15 Denge ve doğrulama

- Otomatik **AI-vs-AI simülasyonu** (Bölüm 12.3): binlerce tohumlu koşu; "Tarihi Akış: Sıkı"da sonuçların büyük çoğunluğu Mehmed zaferi; "Serbest"te makul çeşitlilik; hiçbir şehzade %0 veya %100 kazanma oranına çökmez.



---

## 7. Dil ve metin rehberi (Paradox tarzı: hafif, net, etkileşimli)

### 7.1 İlkeler

1. **Kısa, etken, açık cümle.** "Elçiyi ağırla." "Hazine −15."
2. **Her sayı görünür ve renkli:** artış yeşil (+), azalış kırmızı (−), simge + sayı. Yalnız renge güvenme (renk körlüğü: simge ve işaret şart).
3. **Tek terim, tek anlam.** Eski terim kullanılacaksa ilk karşılaşmada **tooltip** (iç içe tooltip desteği: tooltip içindeki terim de tıklanabilir).
4. **Olay metni:** 2–4 cümle atmosfer + 1 cümle somut durum. Sonda küçük, italik **"Tarihte:"** notu (güven etiketiyle).
5. **Seçenek etiketi:** en çok 6 kelime, fiille başlar. Altında 1–3 **etki satırı**.
6. **Neden değişti?** Her değerin üzerine gelince/dokununca döküm: kaynaklar ve etkenler.
7. **Dönemin tadı:** eski kelimeler az ve **her biri açıklamalı** (Divan, Çelebi, Beylerbeyi, Akıncı, Tımar, Kazasker, Salma, Ahit). Modern argo ve anakronik ifade yok.
8. **Rehber:** oyunun ilk 3 sezonunda **vezirin ipuçları** (etkileşimli rehber; atlanabilir). "Bu mevsim ne yapabilirsin?" kutusu **Yapılacaklar** paneline dönüşür: tıklanabilir kısa görevler.
9. **Üç dil eşit:** TR kaynak metindir; EN ve PL anlam olarak aynı ve doğal. Lehçe dönem terimleri için ortak sözlük (`docs/fetret/SOZLUK.md`).
10. **Uzunluk bütçesi:** başlık ≤ 40 karakter; seçenek ≤ 48; olay metni ≤ 420 (mobil okunabilirlik); tooltip ≤ 200. Aşıldığında test uyarır.

### 7.2 Örnek dönüşümler (ekrandaki mevcut metinlerden)

| Şimdi | Öneri | Not |
|---|---|---|
| "Üç divan eylemin var: asker yaz, salma sal, divan kur; ya da Saray sekmesinden bir beye ihsanda bulun, Kardeşler sekmesinden ahit öner." | "Bu mevsim **3 Divan hakkın** var. Asker topla, olağanüstü vergi (**Salma**) iste, Divan'ı topla, bir beye hediye gönder ya da kardeşine ahit öner." | "Salma", "Ahit", "Divan" tooltip'li |
| "Üstteki dört çubuk meşruiyetindir; üstüne gelirsen ya da dokunursan neden değiştiğini görürsün." | "Üstteki 4 çubuk **meşruiyetini** gösterir. Üzerine gel veya dokun: **neden değiştiğini** görürsün." | |
| "Bu mevsim ne yapabilirsin?" | "Bu mevsim: yapabileceklerin" (tıklanabilir liste) | |
| "Salma sal" | "Olağanüstü vergi topla (**Salma**)" | Tooltip: savaş zamanı halktan istenen ek vergi; Hazine artar, Halk memnuniyeti düşer |
| "İhsanda bulun" | "Hediye / bağış ver" | |
| "Ahit öner" | "Ahit (yazılı anlaşma) öner" | Barış, ittifak veya bölüşüm türleri alt menüde |
| Duruş: "Karşıla / Temkinli / Bekle" | Simge + tek satır açıklama; anlamı denetimde kesinleşir | |
| "Mevsimi bitir" | (Gün tabanlı zamanda) hız/duraklat çubuğu + "Sezon sonuna kadar ilerle" | |

### 7.3 Olay metni şablonu

```
[Başlık: ≤ 40 karakter]
[Atmosfer: 2–4 cümle, dönemin sesinde ama sade]
[Durum: 1 cümle, ne karar vereceksin]
-------------
[Seçenek A: fiil + nesne]
   ► Hazine −10   ► Timur ile görüş +20 (1 yıl)   ► %25: "Timur'un öfkesi" olayı
[Seçenek B: ...]
-------------
Tarihte: [1–2 cümle; güven: A/B/C/K; kaynak kısaltması]
```

### 7.4 Tooltip sözdizimi

- Her tooltip: **başlık**, **kısa tanım**, **sayısal etkiler**, **kaynak/nedenler**.
- **Otomatik üretim:** etki nesnelerinden tooltip metni üretilir; elle yazılan tooltip yalnızca terim açıklamasında.
- Mobilde: tooltip `(i)` düğmesi veya basılı tutma ile açılır; dokunmayla kapanır; kenara taşmaz (gerekirse alt çekmece olarak açılır).

---

## 8. Görsel tasarım sistemi

### 8.1 İlke

Oyun, 15. yüzyıl başı Osmanlı dünyasına **esinlenmiş bir tarih atlası + divan defteri** hissi vermeli: parşömen, mürekkep, yaldız, çini mavisi, kızıl, zümrüt. Modern "neon" veya düz Material hissi yok. Okunabilirlik estetikten önce gelir.

### 8.2 Renk paleti (başlangıç önerisi; kontrast testiyle kesinleştirilecek)

**Zemin ve mürekkep**

| Ad | Hex | Kullanım |
|---|---|---|
| Parşömen Açık | `#EBDDBA` | Kara zemini, paneller |
| Parşömen Orta | `#D8C497` | Kartlar, vurgulu zemin |
| Parşömen Koyu | `#BFA877` | Gölge, ayırıcı |
| Mürekkep | `#2A1B10` | Ana metin, çizgi |
| Sepya | `#5A4129` | İkincil metin, ince çizgi |

**Deniz**

| Ad | Hex | Kullanım |
|---|---|---|
| Lacivert Derin | `#16324A` | Derin deniz |
| Lacivert Orta | `#24506B` | Orta deniz |
| Turkuaz Sığ | `#3F7A89` | Kıyı şeridi |
| Dalga Çizgisi | `#8DB3B8` (%35 opaklık) | Dalga motifi |

**Vurgu**

| Ad | Hex | Kullanım |
|---|---|---|
| Yaldız (altın) | `#B8923A` / açık `#D9B65E` | Çerçeve, başlık, seçili öğe |
| Şangar (kızıl) | `#9C3326` | Süleyman, tehlike, kırmızı etki |
| Zümrüt | `#2F6B52` | Musa, olumlu etki |
| Çini Mavisi | `#2B5F94` | Mehmed, bilgi |
| Safran | `#C98A2B` | İsa (UI yaldızından farklı: desen farkı ekle) |

**Dış aktör/beylik tonları (soluk, doygunluğu düşük):** Bizans mor `#6B4A7A`, Karaman toprak `#A98C5F`, Germiyan gül kurusu `#B88A84`, Candar zeytin `#7D8450`, Dulkadir okra `#B5A06A`, Batı Anadolu beylikleri gri-bej `#A6A18E`, Sırp çivit `#4F6A8F`, Eflak kiremit `#B0663F`, Macar gri-yeşil `#7F8C84`, Memlük koyu gri `#6D6A63`, Trabzon `#A5683F`.

**Kurallar:**
- Metin–zemin kontrastı **WCAG AA (≥ 4.5:1)**.
- Şehzade renkleri yalnızca renkle ayırt edilmez: **desen/ikon farkı** da olur (renk körlüğü).
- Neon ve saf siyah yok; gölgeler sıcak kahve.
- Renkler **CSS değişkenleri / tasarım jetonları** olarak tek yerde (`tokens`).

### 8.3 Tipografi

- Glif desteği: **Türkçe** (ğ ı İ ş ç ö ü) ve **Lehçe** (ą ć ę ł ń ó ś ź ż) tam olmalı. Aday: EB Garamond, Cormorant, Spectral (OFL). Glif testi yapılır; **kendi sunucuda barındır** (dış istek yok).
- Başlıklar serif display, gövde okunaklı serif; sayılar tabular.
- Boyut ölçeği ve satır yüksekliği jetonları; mobilde gövde ≥ 15 px, etiket ≥ 12 px.
- Harita etiketleri: araları açık, küçük başlık harfli (kartografik).

### 8.4 İkonlar ve işaretler

Özgün SVG ikon seti (24 px ızgara, tutarlı çizgi kalınlığı). **Her ikonun metin karşılığı** (erişilebilirlik).
- **Kaynak ikonları:** Hazine (akçe kesesi), Asker (miğfer/kılıç), İkmal (buğday/tulum), Moral (sancak), Meşruiyet (taç/tuğra benzeri özgün), Prestij (yıldız/rozet), Divan Gücü (mühür).
- **Harita işaretleri:** şehir (nüfusa göre boyut), başkent (kubbe), kale (burç sayısı = seviye), ordu sancağı (şehzade renginde, sayı rozeti, hareket oku), kuşatma, yağma, salgın, olay uyarısı, antlaşma, limanlar.
- **Etki göstergeleri:** ▲ yeşil / ▼ kırmızı ile sayı.
- **Lejant:** haritada her zaman erişilebilir "Simge Açıklamaları" paneli.
- Seçili öğe: yaldız halka + hafif parlama; üzerine gelince tooltip.

### 8.5 Bileşenler

- **Şehzade portre kartı (HOI4 lider kartı esinli, özgün):** üç boy: HUD (küçük), seçim ekranı (büyük), karakter paneli (orta). Çift çerçeve: yaldız dış çerçeve + hanedan renginde iç şerit; isim levhası; üç özellik ikonu; durum rozeti (esir/yaralı/hasta/ölü).
- **Üst çubuk:** sol: seçili şehzade portresi + adı/unvanı; ortada tarih ve hız/duraklat; sağda kaynaklar (simge + sayı; dokununca döküm). Meşruiyet çubukları kompakt halka veya çubuk.
- **Sağ panel (masaüstü) / alt çekmece (mobil):** Divan, İller, Saray, Kardeşler/Aile, Ordu, Diplomasi, Entrika, Hedefler, Defter, Günlük.
- **Olay penceresi:** üst görsel/ikon bandı, başlık, metin, seçenek düğmeleri (etki satırlarıyla), "Tarihte" notu.
- **Savaş penceresi, antlaşma penceresi, sezon özeti, aile ağacı, ayarlar, rehber.**
- Düğmeler: birincil (yaldız dolgu), ikincil (çerçeve), tehlikeli (kızıl); minimum dokunma alanı 44×44 px.
- **Hareket:** ince, kısa geçişler; "azaltılmış hareket" tercihine uyum.

---

## 9. Harita ve deniz

### 9.1 Hedef

Harita ekran görüntüsünde **tarih atlası / portolan harita** gibi görünmeli: sıcak parşömen, mürekkep kıyı çizgisi, hafif tarama (hatching), el çizimi dağ simgeleri, ince nehirler, süslü kartuş ve pusula gülü. Düz renkli çokgenler ve sert kenarlar yok.

### 9.2 Veri ve çizim hattı

- **Veri:** `provinces.json` (il kimliği, adlar TR/EN/PL, çokgen, merkez, başlangıç sahibi, arazi, özellikler), komşuluk grafiği (simetrik), kıyı, nehir, dağ, etiket yolları (eğri metin), deniz bölgeleri.
- **Çizim katmanları (alttan üste):** (1) parşömen zemin (önceden üretilmiş doku, mobilde ağır SVG filtresi yok), (2) deniz, (3) kara dolgusu (siyasi renk, multiply karışımı), (4) tarama ve ince çizgiler, (5) nehirler, (6) dağlar, (7) sınırlar (çift çizgi; hak iddiaları kesikli), (8) şehir/kale işaretleri, (9) etiketler, (10) kartuş + pusula + ölçek, (11) seçim/vurgu.
- **Modlar:** Siyasi, Sadakat, Gelir, Kale (mevcut) + **Arazi**. Isı modları parşömenle uyumlu renk rampaları (saf neon yok).
- **Etkileşim:** sürükle, kıskaç yakınlaştırma, çift dokunma; il seçimi; hover/dokunma tooltip'i; ordu hareket okları; klavye erişimi.
- **Yakınlaştırma seviyelerine göre ayrıntı (LOD):** uzakta yalnız bölge adları, yakında il ve şehir adları; etiket çakışması otomatik yönetilir.

### 9.3 Deniz (tutarlı ve düzgün)

- Tek bir **deniz stil kuralı**: tüm denizlerde (Karadeniz, Marmara, Ege, Akdeniz, Adriyatik, Boğazlar) aynı üç tonlu derinlik bantları, kıyıdan içeri 2–3 ince eşmerkezli su çizgisi (giderek solan), seyrek ve hizalı dalga motifi (rastgele dağılım yok), kartografik deniz adları (italik, harf aralıklı, eğri).
- **Marmara ve Boğazlar:** ölçeği küçük olduğundan özel okunabilirlik kuralları; Gelibolu ve İstanbul Boğazı geçiş noktaları net.
- **Kıyı çizgisi** sade ve tutarlı kalınlıkta; adalar okunur; Ege adaları (Naksos, Atina Dükalığı çevresi, Mora) kaybolmaz.
- Deniz üzerinde **etkileşimli öğe** (donanma, liman) ayrı simge sınıfı.

### 9.4 Tarihî coğrafya doğruluğu

- Sınırlar **yaklaşıktır** ve 1402–1403 durumuna göre elle çizilir (tarihî atlas ve TDV ile). Haritada "Sınırlar yaklaşıktır" notu.
- Bayraklar ve sayı rozetleri (ör. ordu gücü) okunur ve kümelenmez; iki ordu aynı ilde ise üst üste değil yan yana.
- Mevcut il kimlikleri korunur.

---

## 10. Portreler

### 10.1 Gerçekler ve sınırlar

- Bu şehzadelerin güvenilir dönem portreleri bildiğimiz kadarıyla **yok**. Mevcut tasvirler çok sonraki dönem (16. yy. Hünername ve Batı'da Veronese çevresine atfedilenler gibi) hayal ürünüdür. **Yüzler kurgudur**, tarihî doğruluk iddiası taşımaz; oyunda "Hayali portre" notu.
- Claude **fotogerçekçi veya boyalı raster portre üretmez**. İki yol var:
  - **Yol A (kodla):** SVG ile **Osmanlı minyatür/tezhip tarzı madalyon portre**: dönemin estetiğine yakışır, tutarlıdır, hafiftir ve ölçeklenir. Aşama 4'te kalıcı kalitede yapılır.
  - **Yol B (harici görsel aracı):** HOI4 lider portresine daha yakın, boyalı/yarı-gerçekçi portreler için kullanıcı kendi görsel üretim aracını kullanır. Claude Code: tutarlılık için **karakter bibli** ve **istem şablonu** hazırlar, ürettiğin görselleri alır, optimize eder, çerçeveler ve oyuna bağlar.
- **Varsayılan karar:** Önce **Yol A** ile kalıcı SVG portreler yapılır ve oyun bununla yayınlanır; Yol B görselleri geldiğinde **aynı dosya adlarıyla** üstüne konur (kod değişmez).

### 10.2 Tutarlılık kuralları (bütün portreler için)

- Aynı kadraj: bust, hafif 3/4 görünüm, aynı baş boyutu ve göz hizası.
- Aynı arka plan mantığı: koyu sıcak vinyet + ince geometrik motif; aynı ışık yönü (sol üst).
- Aynı çizim stili ve doku.
- Kıyafet hanedan rengiyle uyumlu: **Mehmed** çini mavisi, **Süleyman** şangar kırmızısı, **Musa** zümrüt, **İsa** safran. Başlık: börk/sarık, kaftan; dönem dışı unsur yok.
- Yaşa uygun görünüm: Süleyman 20'li yaşların ortası, İsa 20'li yaşlar, Mehmed genç, Musa genç. (Kesin yaşlar Bölüm 5.1'deki belirsizliğe tabi.)
- Metin, logo, filigran yok.

### 10.3 Kurgusal karakter bibli (taslak; tarihî iddia değildir)

| Şehzade | Görünüm çizgisi (kurgu) | Duruş |
|---|---|---|
| Mehmed | Genç, dikkatli ve ciddi bakış; kontrollü ifade | Temkinli, yapıcı |
| Süleyman | Daha olgun, bakımlı sakal; rahat ve özgüvenli bakış | Kendinden emin, hâkim |
| İsa | Gergin, hırslı ve tetikte ifade | Sıkışmış, kararlı |
| Musa | Sert hatlar, keskin bakış | Azimli, tehlikeli |

### 10.4 İstem şablonu (Yol B için)

```
Fictional painted bust portrait, three-quarter view, young early-15th-century Ottoman prince,
{{özellikler}}, wearing a {{renk}} kaftan and {{başlık}}, warm dark vignette background with
a subtle geometric pattern, soft top-left lighting, oil-on-parchment texture, consistent
character-series style, no text, no watermark, no logo, original artwork.
```
- İlk portre "stil çıpası" olur; diğerleri aynı çıpa ve aynı şablonla üretilir.
- Teslim biçimi: **768×960** ana dosya; WebP; çıktılar `384×480` ve `192×240`.
- Yerleştirme: `public/games/fetret/assets/portreler/<id>.webp`; yedek olarak SVG.

### 10.5 Oyuna ekleme

- **Şehzade seçim ekranı:** dört büyük portre kartı (HOI4 lider kartı düzeni, özgün), her kartta ad, unvan, **zorluk**, başlangıç konumu, 3 özellik ikonu, kısa tarihi özet, "Seç" düğmesi.
- **Seçili şehzade her zaman görünür:** üst çubuk solunda portre + ad; seçilen kart vurgulu; oyun içinde değişmez.
- **Kardeşler/Aile** sekmesi: diğer şehzadelerin ve aile üyelerinin portreleri; ilişki göstergeleri.
- Portre durumları: esir, yaralı, hasta (CSS filtre ve rozet ile), ölü (gri tonlu).
- Yüklenme: tembel yükleme, boyuta uygun kaynak seçimi, yedek SVG.

---

## 11. Mobil ve duyarlı tasarım

### 11.1 Hedefler

- **Mobil öncelikli** düzen; masaüstüne genişler.
- Test ekran boyutları: 320×568, 360×640, 390×844, 412×915, 768×1024, 1024×768, 1280×800, 1920×1080, **yatay telefon** (844×390).
- **Hiçbir yatay taşma, kırpılmış metin, üst üste binen öğe, erişilemeyen düğme.**

### 11.2 Mobil düzen

- Harita tam ekran; üstte **kompakt çubuk** (portre küçük, ikonlar + sayılar; dokununca döküm); altta **alt gezinti çubuğu** (Divan, İller, Aile, Hedefler, Daha Fazla).
- Paneller **alt çekmece** (sürükleme tutacağı; yarı açık / tam açık); olay ve savaş pencereleri **tam ekran sayfa** olarak açılır.
- Hız/duraklat çubuğu başparmakla ulaşılır alanda.
- Tooltip'ler `(i)` ile veya basılı tutmayla, alt çekmece olarak.

### 11.3 Yazı ve boyut kuralları

- Akışkan tipografi (`clamp()`), minimum gövde 15 px, etiket 12 px.
- Uzun metinler için `min-width: 0`, `overflow-wrap: anywhere`, gerekli yerde satır kısaltma; **kırpma tooltip ile tamamlanır** (bilgi kaybı yok).
- Güvenli alan boşlukları (`env(safe-area-inset-*)`); dokunma alanı ≥ 44 px.
- `prefers-reduced-motion`, yüksek kontrast ve yazı boyutu tercihlerine uyum.

### 11.4 Performans bütçesi (öneri; ölçüme göre ayarlanır)

- Orta seviye telefonda harita kaydırma ve yakınlaştırma **akıcı** (hedef 60 fps).
- Portre toplamı mümkünse < 400 KB (WebP); harita verisi sıkıştırılmış < 300 KB; ilk anlamlı boyama makul sürede (4G).
- Ağır SVG filtre ve gölge mobilde kapalı; önceden üretilmiş dokular.



---

## 12. Test, doğrulama ve kabul kriterleri

### 12.1 Genel kurallar

- Mevcut testler çalışır ve geçer; yeni testler eklenir. **Test devre dışı bırakma veya atlama yok.**
- Her PR'da: lint/typecheck (varsa), birim testleri, i18n eksik-anahtar testi, görsel/taşma testi, ilgili akış testi.
- Her PR açıklamasında (İngilizce): ne değişti, nasıl test edildi, ekran görüntüsü yolları, kabul kriteri onay listesi, açık kararlar.

### 12.2 Veri ve tutarlılık testleri (otomatik)

1. **Şema doğrulama:** tüm veri dosyaları (karakter, olay, karar, hedef, il, ordu, diplomasi) şemaya uyar.
2. **Referans bütünlüğü:** her `id` referansı mevcut bir kayda işaret eder; yetim bayrak/olay/hedef yok; döngüsel zincir yok (veya bilinçli işaretli).
3. **Zaman tutarlılığı:** kimse doğumundan önce olayda yer almaz; ölü karakter yeni olayda aktör olmaz (ölüm olayı hariç); makul yaş (evlilik, çocuk) kuralları; tarihî olaylar kendi tarih aralığında.
4. **Coğrafi tutarlılık:** komşuluk simetrik; her il en az bir yola sahip; ordu hareketi yalnızca komşulara; başlangıç sahipliği haritayla uyumlu.
5. **Tarihî veri denetimi:** her tarihi kayıtta `kaynaklar` ve `guven` dolu; **B/C etiketli** kayıtlarda `not` zorunlu; "Tarihte" notu olmayan tarihi olay yok.
6. **Dil:** her anahtar TR/EN/PL'de dolu; uzunluk bütçesi (Bölüm 7.1) aşılırsa uyarı; yasak anakronizm sözcük listesi (Bölüm 4.5) taraması.
7. **Hedef mantık denetimi:** her hedefin önkoşulu oyunda sağlanabilir mi (arama/simülasyon); alternatif hedef bir sapma noktasına bağlı mı; çakışan hedefler tanımlı mı.
8. **Olay erişilebilirliği:** her olay en az bir senaryoda tetiklenebilir (kapsama testi); hiçbir seçeneğin etkisi boş değil.

### 12.3 Simülasyon testleri

- **Tohumlu determinizm:** aynı tohum + aynı girdi = aynı sonuç.
- **AI-vs-AI toplu koşu** (örneğin her modda ≥ 1000 koşu, otomatik): oyun 1413 sonuna dek kilitlenmeden biter; "Tarihi Akış: Sıkı"da sonuçların büyük çoğunluğu tarihî sonuca (Mehmed) varır; "Serbest"te çeşitlilik var; hiçbir şehzade ≈ %0 veya ≈ %100'e çökmez.
- **Ekonomi sağlaması:** hazine sonsuz artmaz/eksiye gidip tıkanmaz; asker sayıları makul.
- **Kayıt/yükleme:** kayıt → yükleme → aynı durum (hash).

### 12.4 Arayüz ve mobil testleri (otomatik + elle)

- **Görüntü alanı matrisi** (Bölüm 11.1) için Playwright ekran görüntüleri; her PR'da güncel görüntüler.
- **Taşma dedektörü:** sayfada `scrollWidth > clientWidth` olan öğe, ekran dışına çıkan öğe, kırpılmış metin (`text-overflow`/`line-clamp` ile saklanan ama tooltip'siz) arayan test.
- **Dokunma hedefi testi:** etkileşimli öğeler ≥ 44×44 px.
- **Kontrast testi:** metin/zemin ≥ 4.5:1.
- **Etiket çakışması:** harita etiketleri ve bayrak rozetleri her yakınlaştırma seviyesinde çakışmaz.
- **Performans ölçümü:** harita kaydırma kare hızı, ilk yükleme (Bölüm 11.4).
- **Erişilebilirlik:** klavye ile gezinme, odak halkası, ikonlara metin karşılığı.

### 12.5 İnsan gözüyle kalite kontrolü (elle, her görsel PR'da)

Aşağıdakilerden hepsi "evet" olmalı:
1. Harita tek başına bir ekran görüntüsünde tarih atlası gibi görünüyor.
2. Deniz tüm bölgelerde aynı stilde; Marmara okunuyor.
3. Portreler aynı seriye ait görünüyor.
4. Seçilen şehzade üst çubukta her an görünüyor.
5. Hiçbir ekranda metin kırpılmıyor, taşmıyor.
6. Telefonda tek elle oynanıyor.
7. İlk 3 sezonda ne yapacağımı rehber söylüyor.
8. Bir kararın sonucunu 10 saniye içinde bulabiliyorum (Defter/Günlük/Etkenler).

### 12.6 Tamamlanma tanımı (Definition of Done)

İş **bitti** denir ancak: (a) tüm kabul kriterleri işaretli, (b) tüm testler yeşil, (c) PR'lar kullanıcı onayıyla birleştirilmiş, (d) Cloudflare yayın iş akışı `expected_sha` ile tetiklenmiş ve **canlı sitede** (tariklab.com/oyna/fetret) masaüstü ve mobil boyutlarda doğrulanmış, (e) `DURUM.md` güncel.

---

## 13. Aşama planı (PR dizisi)

> Her PR küçük ve birleştirilebilir olmalı. PR başlığı ve açıklaması İngilizce. Her aşama kabul kriteriyle biter.

### Aşama 0 — Denetim ve tasarım belgeleri (kod yok)
**PR-0:** `docs/fetret/` altında:
- `00-denetim.md` (Bölüm 3.1)
- `01-kronoloji.md` + `data/kronoloji.json` (Bölüm 4; her kayıt kaynaklı, güven etiketli)
- `02-karakterler.md` + `data/karakterler.json` (Bölüm 5; ≥ 60 kişi hedefi)
- `03-sistem-tasarimi.md` (Bölüm 6: zaman modeli kararı, formüller, veri şemaları)
- `04-icerik-plani.md` (olay/hedef/rastgele olay listeleri, sayı hedefleri)
- `05-ui-kilavuzu.md` (Bölüm 7–11 özeti ve kararlar)
- `KAYNAKLAR.md`, `LICENSES.md`, `SOZLUK.md` (TR/EN/PL terimler)
- Şema doğrulayıcı betik (oyunu etkilemez) ve testi.

**Kabul:** (1) kronoloji kayıtlarının %100'ü kaynaklı ve güven etiketli; (2) kaynak ihtilafı listesi dolu; (3) denetim dosyası tüm UI metinlerini içeriyor; (4) zaman modeli kararı gerekçeli; (5) şemalar geçerli ve doğrulayıcıdan geçiyor.
**Durak:** kullanıcıya sade, Türkçe, tek sayfalık özet; **onay bekle**.

### Aşama 1 — Motor ve içerik verisi
- **PR-1a:** veri şemaları, doğrulayıcı testler, i18n altyapısı (eksik anahtar testi), tohumlu RNG, kayıt sürümlemesi.
- **PR-1b:** zaman sistemi, kaynak/ekonomi, il sistemi, ordu ve savaş çekirdeği, kuşatma.
- **PR-1c:** olay motoru (MTTH, tetikleyici, modifier, gecikmeli etki), karar sistemi, tooltip otomatik üretimi.
- **PR-1d:** diplomasi, entrika, aile (evlilik/doğum/veraset/rehine), fraksiyonlar ve meşruiyet dökümü.
- **PR-1e:** AI, "Tarihi Akış" ayarı, hedef (misyon) motoru, oyun sonu, dönem sonu özeti.
- **PR-1f:** içerik: karakterler (Bölüm 5), tarihi olay zincirleri, hedef ağaçları, rastgele olaylar, kararlar (sayı hedefleri Bölüm 6.9).
**Kabul:** Bölüm 12.2 ve 12.3 testleri yeşil; dört şehzadenin tamamı 1413'e kadar oynanabilir ve bitebilir; içerik sayıları hedeflerin altında değil.

### Aşama 2 — Harita ve deniz
- **PR-2a:** tasarım jetonları, renk paleti, tipografi, ikon seti, parşömen dokuları.
- **PR-2b:** harita veri yeniden çizimi (il çokgenleri, kıyı, nehir, dağ), çizim hattı, modlar.
- **PR-2c:** deniz stili, etiketler, kartuş/pusula, lejant, ordu/şehir işaretleri.
**Kabul:** Bölüm 9 ve 12.5 (1–2) maddeleri; il kimlikleri korunmuş; etiket çakışması testi yeşil; kare hızı hedefte.

### Aşama 3 — Arayüz ve portreler
- **PR-3a:** üst çubuk, sağ panel/alt çekmece, olay/savaş/antlaşma/sezon özeti pencereleri, tooltip sistemi.
- **PR-3b:** şehzade seçim ekranı, HUD portresi, aile ağacı, Defter/Günlük/Etkenler.
- **PR-3c:** portre varlıkları (Yol A SVG; Yol B yerleşimi hazır).
- **PR-3d:** dil cilası (Bölüm 7), rehber (ilk 3 sezon), TR/EN/PL doğrulaması.
**Kabul:** Bölüm 7, 8.5, 10 maddeleri; 12.5 (3–8) maddeleri.

### Aşama 4 — Mobil, performans, yayın
- **PR-4a:** duyarlı düzen, alt gezinti, çekmeceler, dokunma, safe-area.
- **PR-4b:** taşma/kontrast/dokunma testleri, performans iyileştirme, erişilebilirlik.
- **PR-4c:** son tarihi denetim (rastgele örnek), denge ayarı, dokümantasyon.
- **Yayın:** kullanıcı onayı → birleştir → `cloudflare-production.yml` (`expected_sha`) → canlı doğrulama (masaüstü ve mobil).
**Kabul:** Bölüm 12.6.

---

## 14. Raporlama biçimi

Her PR sonrası kullanıcıya **sade Türkçe**, kısa rapor:
1. Ne bitti (2–3 cümle).
2. Test sonucu (ne çalıştırıldı, sonuç).
3. Ekran görüntüleri (dosya yolları).
4. Kabul listesi (✔ / ✖).
5. Karar gerektiren bir şey varsa **tek soru** (varsayılan öneriyle).
6. Sonraki PR.

Teknik jargondan kaçın. Uzun işlerde kısa durum mesajı gönder.

---

## 15. Ekler

### 15.1 "Eksiksiz tarih" üzerine açık not

Fetret Devri kaynakları çelişkili ve eksik. **Mükemmel doğruluk iddiası yoktur; kaynaklı, belirsizlikleri işaretli ve dürüst bir oyun hedeflenir.** Bu nedenle: (a) her tarihi öğede güven etiketi, (b) ihtilaflı konularda oyun içinde "Kaynaklar farklı anlatıyor" simgesi, (c) epilogda gerçekte olanın özeti ve belirsizliklerin listesi. Kullanıcı isteği "eksiksiz" olduğu için hedef: **bilinen ve kaynaklanabilen her önemli kişi, olay, antlaşma ve kurum oyunda temsil edilir**; temsil edilemeyenler `docs/fetret/KAPSAM-DISI.md` içinde gerekçesiyle listelenir.

### 15.2 Başlangıçta açık kararlar ve varsayılanlar

| Karar | Varsayılan |
|---|---|
| Zaman modeli | Gün tabanlı, duraklatılabilir (Bölüm 6.1) |
| Oynanabilir şehzade | 4 (Mehmed, Süleyman, İsa, Musa) |
| Portre yöntemi | Önce Yol A (SVG minyatür), sonra Yol B görselleri aynı adlarla üstüne |
| Diller | TR / EN / PL eşit |
| Zorluk | Kolay / Normal / Zor + Tarihi Akış (Sıkı / Esnek / Serbest) |
| Çok oyunculu | Kapsam dışı |
| Müzik/ses | Kapsam dışı (eklenirse telifsiz) |
| Kayıt | Tarayıcı içi (localStorage), sürümlü, dışa/içe aktarma |

### 15.3 Başlangıç kontrol listesi (Claude Code için)

- [ ] Bu brief'i ve `DURUM.md`'yi okudum.
- [ ] Aşama 0'da hiçbir oyun koduna dokunmadım.
- [ ] Tüm tarihi iddialar kaynaklı ve güven etiketli.
- [ ] Brief'teki hatalı veya çelişkili bilgileri düzelttim ve raporladım.
- [ ] Mevcut il kimlikleri ve kayıt anahtarları korundu (veya eşleme yazıldı).
- [ ] Portal ana sayfasına ve diğer oyunlara dokunmadım.
- [ ] Commit ve PR metinleri İngilizce.
- [ ] Testler atlanmadı.
- [ ] Yeni font/ikon/varlıkların lisansı `LICENSES.md`'de.
- [ ] Mobil boyut matrisinde taşma yok.

### 15.4 Bu brief'in dayandığı kaynaklar (başlangıç)

- TDV İslâm Ansiklopedisi: "Fetret Devri" (islamansiklopedisi.org.tr/fetret-devri), "Mehmed I".
- Wikipedia: Ottoman Interregnum; Musa Çelebi; İsa Çelebi; Süleyman Çelebi; Mehmed I; Battle of Ulubad; Battle of Edirne (1410); Battle of Çamurlu; Siege of Constantinople (1411); Treaty of Gallipoli; Treaty of Selymbria.
- Kastritsis, *The Sons of Bayezid* (2007) — içindekiler sayfasından dönem bölümlemesi.
- Dergipark/Uludağ Üniv. makaleleri (Bizans–Osmanlı ilişkileri; Nilgün Elam).
- Ashmolean Müzesi, İznik seramikleri sayfası (Timur'a tâbilik özeti).

> Bu listenin **tamamı** Aşama 0'da birincil kaynaklara ve hakemli yayınlara karşı yeniden doğrulanacaktır.
