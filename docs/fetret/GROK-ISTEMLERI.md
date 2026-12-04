# FETRET — Grok istemleri

İki istem var. İkisi de **tek seferde** yapıştırılacak biçimde yazıldı.
Grok'un çıktısı repoya girdikten sonra Claude yalnızca denetler (şema, boyut, tutarlılık) ve işler.

- **İstem 1 — Araştırma (artık isteğe bağlı):** kaynak araması 3 Aralık 2026'da kapandı; Uzunçarşılı okumasıyla soruların çoğu yanıtlandı. İstem, ileride ek doğrulama istenirse diye duruyor. Çıktı: tek bir `.md` dosyası.
- **İstem 2 — Görseller:** portreler, sancak simgeleri, olay resimleri, dokular. Çıktı: dosyalar + tek PR.

---

## İstem 1 — Araştırma (kopyala-yapıştır)

````text
Bir tarih strateji oyunu (Osmanlı Fetret Devri, 1402-1413) için kaynak araştırması yapıyorsun.
Çıktın doğrudan veri dosyasına işlenecek; bu yüzden biçime harfiyen uy.

KAYNAK KURALI
1. Esas kaynak Türk Tarih Kurumu (TTK) yayınlarıdır: İ. H. Uzunçarşılı, Osmanlı Tarihi c. I;
   Belleten makaleleri (belleten.gov.tr tam metin açık); TTK'nın diğer kitapları.
   Önce bunlara bak.
2. TTK'da yoksa sırayla: TDV İslâm Ansiklopedisi (islamansiklopedisi.org.tr),
   D. Kastritsis "The Sons of Bayezid" (2007), hakemli makaleler. Wikipedia KAYNAK DEĞİLDİR;
   yalnızca oradaki dipnotu izleyip asıl kaynağa gitmek için kullan.
3. Okumadığın kaynağı okumuş gibi gösterme. Sayfa numarası UYDURMA.
   Sayfayı kendin görmediysen "sayfa doğrulanamadı" yaz. Bilgiyi başka bir çalışma
   aktarıyorsa "aktaran: ..." diye yaz.
4. TTK ile başka kaynak çelişirse ikisini de yaz; hangisinin ne dediğini ayır.
5. Bulamadığın şeye "BULUNAMADI" yaz. Tahmin yürütme.

ÇIKTI
Tek bir Markdown dosyası: R4-kisiler-kurumlar.md. Başka açıklama yazma.
Her kayıt TAM OLARAK şu kalıpta olsun:

### <kısa başlık>
- iddia: <tek cümlelik, sınanabilir bilgi>
- tarih: <YYYY-AA-GG | YYYY-AA | YYYY | YYYY..YYYY | bilinmiyor>
- ttk_kaynak: <eser, cilt/sayı, sayfa> | TTK kaynağı doğrulanamadı
- erisim: tam_metin | kismi | ikincil (aktaran: ...) | yok
- tamamlayici_kaynaklar: <yazar, eser/madde, sayfa; noktalı virgülle ayır>
- farkli_anlatimlar: <Kaynak A → ...; Kaynak B → ...> | yok
- guven: A | B | C     (A = en az iki bağımsız kaynak, ihtilaf yok; B = tek sağlam kaynak
                         ya da ayrıntıda ihtilaf; C = zayıf)
- not: <varsa düzeltme, uyarı>

BÖLÜM 1 — HANEDAN VE AİLE (her soru için ayrı kayıt)
1.1 Yıldırım Bayezid'in oğulları: Süleyman, İsa, Mehmed, Musa, Mustafa, Kasım (varsa Yusuf,
    Ertuğrul, Hasan). Her biri için: doğum yılı (ya da 1402'deki yaklaşık yaşı), annesi, hangi
    kaynak ne diyor.
1.2 Anneler: Devlet Hatun kimdir, kimin annesidir, kökeni nedir (Uzunçarşılı'nın Belleten'deki
    "Çelebi Sultan Mehmed'in annesi" tartışması dahil)? Devletşah Hatun (Germiyanlı) kimin
    annesidir? Olivera Despina'nın çocuğu var mı; Ankara'dan sonra ne oldu, ne zaman öldü?
1.3 Bayezid'in kızları: Fatma Hatun ve diğerleri; kiminle, ne zaman evlendiler?
1.4 Eşler ve evlilikler: Süleyman'ın eşleri (Theodoros Palaiologos'un kızı iddiası dahil);
    Mehmed - Emine Hatun (Dulkadırlı): evlilik yılı, Emine'nin babası kim; Kumru Hatun;
    Musa'nın evlilikleri (Mircea'nın kızı iddiası, Carlo Tocco'nun kızı iddiası).
1.5 Çocuklar: Süleyman'ın oğlu Orhan (doğum, akıbet, kör edilme iddiası); Mehmed'in çocukları
    (Murad'ın doğum yılı ve yeri, Mustafa, Selçuk Hatun ve diğerleri); Musa'nın çocukları.
1.6 Kasım Çelebi ile Fatma'nın Bizans'taki yılları ve akıbetleri.

BÖLÜM 2 — KİŞİLER (her kişi için: doğum/ölüm, 1402-1413 arasında kimin yanındaydı ve ne zaman
taraf değiştirdi, makamı, sonu)
Çandarlı Ali Paşa, Çandarlı İbrahim Paşa, Bayezid Paşa, Kör Şah Melik, İmamzade Halil Paşa,
Hacı İvaz Paşa, Evrenos Bey ve oğulları (Ali, Barak/Burak, İsa), Mihaloğlu Mehmed Bey,
Mihaloğlu Yahşi Bey, Paşa Yiğit Bey, Tırhala beyi Sinan Bey, Timurtaş Paşa'nın oğulları
(Umur, Oruç, Ali), Koyun Musası, Derzi Saruca, yeniçeri ağası Hasan Ağa, Eyne Bey subaşı,
Azab Bey, Hamza Bey (Bayezid Paşa'nın kardeşi), Firuz Bey ve oğlu Yakub Bey, Şeyh Ramazan,
Şeyh Bedreddin, Börklüce Mustafa, Torlak Kemal, Gebze kadısı Fazlullah, şair Ahmedî,
Karamanoğlu Mehmed Bey, Germiyanoğlu II. Yakub, Candaroğlu İsfendiyar, İzmiroğlu Cüneyd,
Aydınoğlu II. Umur, Saruhanoğlu Hızır Şah, Menteşeoğlu İlyas, Dulkadıroğlu Nâsırüddin Mehmed,
Mezid Bey, Kara Devletşah, Kubadoğlu, İnaloğlu, Gözleroğlu, Köpekoğlu,
Timur, Muhammed Sultan Mirza, Şahruh, II. Manuel, VII. İoannes, Theodoros Palaiologos,
Demetrios Leontares, Stefan Lazarević, Vuk Lazarević, Đurađ Branković, Lazar Branković,
Mircea, Sigismund, Pietro Zeno, Carlo Tocco.
Ayrıca: bu listede olmayıp 1402-1413'te önemli rol oynayan en az 10 kişi daha öner (aynı kalıpla).

BÖLÜM 3 — DOĞRULANAMAYAN İDDİALAR (her biri için: doğru mu, yanlış mı, kaynağı ne?)
3.1 Hasan Ağa Çamurlu'da (1413) Musa tarafından mı öldürüldü?
3.2 Vuk Lazarević ve Lazar Branković 1410'da Musa tarafından idam edildi mi? Günü belli mi?
3.3 Mircea 1404'te Silistre ve Dobruca'yı geri aldı mı?
3.4 Mehmed'in Dulkadır evliliği hangi yıl?
3.5 1411'de Musa İstanbul'u kuşatırken Mehmed'in askerleri şehre yardım etti mi?
3.6 Süleyman'ın Eylül 1402'de Bizans ve Venedik'e yaptığı teklifin içeriği neydi?
3.7 İsa Çelebi'nin ölümü: Uzunçarşılı, Osmanlı Tarihi I hangi yılı ve hangi anlatımı verir?
3.8 Çandarlı Ali Paşa'dan sonra Süleyman'ın veziri kimdi?
3.9 Mehmed'in Ekim 1409'da Bursa ve Ankara'yı geri alışı: tarih ve kaynak.
3.10 Timur Anadolu'dan hangi ay ayrıldı (1403)? Musa'yı kime, ne zaman teslim etti?
3.11 Çamurlu Savaşı'nın yeri ve iki tarafın komutanları.
3.12 Saruhan ne zaman Osmanlı'ya katıldı (1410 mu, İsa'nın yenilgisi sırasında mı)?

BÖLÜM 4 — KURUMLAR VE ANAKRONİZM (oyunda yanlış çağ ögesi olmasın diye)
Her biri için "1402-1413'te var mıydı, adı neydi, kaynak ne diyor":
4.1 "Vezir-i âzam" unvanı; divan; kaç vezir vardı.
4.2 Kazasker, beylerbeyi (Rumeli/Anadolu), subaşı, sancak beyi, kadı, defterdar, nişancı.
4.3 Yeniçeri ocağı: yaklaşık sayı, Ankara'daki ve iç savaştaki rolü. Devşirme bu dönemde
    uygulanıyor muydu (pençik ile farkı)?
4.4 Ateşli silah: Osmanlı'da top ve tüfeğin ilk güvenilir kullanımı ne zaman?
    1402-1413'te var mı?
4.5 Donanma: Gelibolu tersanesi, 1402-1413'te Osmanlı gemi gücü, Boğaz geçişlerini kim sağladı.
4.6 Ordu bileşimi: tımarlı sipahi, azab, yaya-müsellem, akıncı, kapıkulu; yaklaşık sayılar.
4.7 Sikke: dört şehzadenin akçeleri (darp yeri, yıl, yazı). Hangi unvanı kullandılar
    (emir, çelebi, sultan, han)? Hutbe kimin adına okundu?
4.8 Payitaht: Bursa ve Edirne'nin 1402-1413'teki durumu; saray nerede.
4.9 Nüfus ve gelir için güvenilir bir sayı var mı (şehirler, haraç tutarları, 1403 antlaşmasında
    bırakılan haraç)?
4.10 Dönemde kullanılan sancak/bayrak ve renkler için güvenilir bilgi var mı?
     (Yoksa açıkça "güvenilir bilgi yok" yaz.)

BÖLÜM 5 — KAYNAK LİSTESİ
Kullandığın her kaynağın tam künyesi, bağlantısı ve "tamamını okudum / bir bölümünü okudum /
yalnızca aktarımdan biliyorum" notu.
````

**Grok'un çıktısı gelince:** dosyayı `docs/fetret/arastirma/R4-kisiler-kurumlar.md` olarak koy.
Claude şunu yapar: `spec.py` içindeki kişi kayıtlarını günceller, `derle.py` + `belge.py` çalıştırır,
`node scripts/fetret-sema-dogrula.mjs` ile doğrular. Grok'un verdiği sayfa numaraları "ikincil" olarak
işaretlenir (Claude kendisi görmediği için).

---

## İstem 2 — Görseller (kopyala-yapıştır)

Önemli: bu istem Grok'un **görsel üretip GitHub'a yükleyebildiği** varsayımıyla yazıldı. Yükleyemiyorsa
dosyaları zip olarak ver; Claude yerleştirir.

````text
Bir tarayıcı strateji oyunu için görsel varlık seti üreteceksin ve GitHub deposuna yükleyeceksin.
Oyun: FETRET — Osmanlı Fetret Devri (1402-1413). Depo: tayaz-maker/tariklab.

DOKUNMA KURALLARI
- Yalnızca public/games/fetret/varlik/ klasörünün altına dosya EKLE.
- Başka hiçbir dosyayı değiştirme, silme, taşıma. Koda, index.html'e, stil.css'e, portal ana
  sayfasına ve diğer oyunlara dokunma.
- main dalına doğrudan gönderme. Dal: assets/fetret-gorseller. Tek PR aç, BİRLEŞTİRME.
  PR başlığı ve açıklaması İngilizce.
- Her görsel özgün olsun. Var olan bir oyunun, filmin, dizinin, müze eserinin, minyatürün ya da
  sanatçının kopyası/taklidi olmasın. Gerçek bir oyuncunun yüzüne benzemesin. Logo, yazı, imza,
  filigran olmasın. Görsellerin içinde HİÇBİR YAZI olmasın (adlar oyunda kodla yazılır).

ORTAK ÜSLUP (bütün görsellerde aynı)
- 15. yüzyıl başı Osmanlı-Anadolu-Balkan dünyası. Minyatür ve tezhipten ESİNLENEN ama boyalı,
  yarı gerçekçi dijital resim; mat, kâğıt dokulu, yumuşak yandan ışık.
- Palet (yalnızca bunlar ve ara tonları): parşömen #EBDDBA / #D8C497 / #BFA877, mürekkep #2A1B10,
  sepya #5A4129, lacivert #16324A / #24506B, turkuaz #3F7A89, yaldız #B8923A / #D9B65E,
  şangar kırmızısı #9C3326, zümrüt #2F6B52, çini mavisi #2B5F94, safran #C98A2B.
- Neon, parlak plastik, fantastik zırh, anime, karikatür, fotoğraf görünümü YOK.
- DÖNEM DOĞRULUĞU: 1402-1413. Kavuklar sade ve küçük (16. yüzyılın dev kavukları YOK);
  börk, sarık, kaftan, zincir-plaka zırh, sivri miğfer, yay, kılıç, mızrak, kalkan.
  Tüfek, top, tabanca YOK. Lale Devri süsü, 16-17. yüzyıl saray görkemi YOK.
  Bizanslılar geç Paleologos giyimi; Sırplar geç ortaçağ Balkan şövalye zırhı;
  Timurlular Orta Asya zırhı ve başlığı.
- Bu kişilerin güvenilir dönem portresi yoktur: yüzler hayalîdir, belirli bir tarihî resme
  benzetmeye çalışma.

A) PORTRELER — klasör: varlik/portre/
Biçim: WebP, dikey 4:5. Her portre için ÜÇ boy: 768x960, 384x480 (@sm), 192x240 (@xs).
Dosya adı: <kimlik>.webp, <kimlik>@sm.webp, <kimlik>@xs.webp
Kadraj: göğüsten yukarı, yüz üst üçte birde, hafif üç çeyrek dönük, HEPSİNDE AYNI kadraj ve
aynı ışık yönü (sol üst). Arka plan: sade koyu lacivert (#16324A) üstüne çok hafif tezhip
deseni; çerçeve ÇİZME (çerçeveyi kod çizer). 768x960 dosya en çok 120 KB.

A1. Dört şehzade (tam ayrıntı; her birinin kaftanında kendi rengi baskın):
  kisi.suleyman — 20'li yaşların sonu, kendinden emin, zarif giyimli; şangar kırmızısı kaftan.
  kisi.mehmed   — genç (yaklaşık 15-20), ciddi, dikkatli bakış; çini mavisi kaftan.
  kisi.musa     — genç (yaklaşık 15-20), sert, gergin; zümrüt yeşili kaftan.
  kisi.isa      — 20'li yaşlar, düşünceli, biraz yorgun; safran sarısı kaftan.
  Her şehzade için ek olarak YAŞLANMIŞ hâl (10 yıl sonrası): <kimlik>.yasli.webp (üç boy).

A2. Adlı kişiler (her biri tek portre, üç boy):
  kisi.bayezid_i (yaşlı, esir, yıpranmış hükümdar), kisi.timur (yaşlı, sert, Orta Asyalı),
  kisi.candarli_ali (yaşlı vezir, âlim görünümlü), kisi.candarli_ibrahim, kisi.bayezid_pasa
  (genç komutan-lala), kisi.kor_sah_melik (tek gözü kör vezir), kisi.evrenos (çok yaşlı uç beyi,
  ak sakallı), kisi.mihaloglu_mehmed (akıncı beyi), kisi.pasa_yigit, kisi.seyh_bedreddin
  (âlim-sufi, sade), kisi.cuneyd (kurnaz Batı Anadolu beyi), kisi.karamanoglu_mehmed,
  kisi.yakub2, kisi.isfendiyar (yaşlı bey), kisi.manuel2 (yaşlı Bizans imparatoru, ak sakal),
  kisi.ioannes7, kisi.stefan (Sırp despotu, şövalye), kisi.mircea (Eflak voyvodası),
  kisi.sigismund, kisi.mustafa, kisi.orhan (çocuk-genç), kisi.murad (çocuk).

A3. Tip portreleri (adı olmayan ya da portresi çizilmeyen kişiler için; her tipten 3 değişik yüz):
  tip.vezir.1-3, tip.uc_beyi.1-3, tip.komutan.1-3, tip.alim.1-3, tip.seyh.1-3, tip.kadi.1-3,
  tip.anadolu_beyi.1-3, tip.turkmen_beyi.1-3, tip.hatun.1-3 (dönem başlığı, saçlar örtülü),
  tip.sehzade_cocuk.1-3, tip.bizansli.1-3, tip.sirp.1-3, tip.eflakli.1-3, tip.timurlu.1-3,
  tip.latin_elci.1-3 (Venedikli/Cenevizli tüccar-elçi), tip.yeniceri.1-3 (sade börk, yay ve kılıç).

B) SANCAK SİMGELERİ — klasör: varlik/simge/
Biçim: SVG (tek renk, düz vektör; degrade, gölge, bitmap gömme YOK), viewBox 0 0 64 64,
her dosya en çok 3 KB. Çizgi kalınlığı tutarlı, 24 pikselde okunur olsun.
Bunlar oyuna özgü simgelerdir; tarihî arma iddiası taşımaz.
  sancak.suleyman.svg (hilal), sancak.mehmed.svg (sekiz köşeli yıldız),
  sancak.musa.svg (kılıç), sancak.isa.svg (kandil),
  sancak.bizans.svg, sancak.venedik.svg, sancak.ceneviz.svg, sancak.sirp.svg, sancak.eflak.svg,
  sancak.macar.svg, sancak.timur.svg, sancak.karaman.svg, sancak.germiyan.svg,
  sancak.candar.svg, sancak.aydin.svg, sancak.saruhan.svg, sancak.mentese.svg,
  sancak.dulkadir.svg, sancak.memluk.svg, sancak.trabzon.svg, sancak.rodos.svg.
  (Bunlar için de sade, geometrik, özgün simgeler çiz; gerçek armaların birebir kopyası olmasın.)

C) OLAY RESİMLERİ — klasör: varlik/olay/
Biçim: WebP, yatay 16:9, 1280x720 ve 640x360 (@sm). 1280x720 dosya en çok 180 KB.
Kompozisyon: sol üçte bir sakin kalsın (üstüne metin kutusu gelebilir). Kan, vahşet, kesik
uzuv YOK; savaş sahneleri uzaktan ve toz-duman içinde.
  kr.ankara_savasi (bozkırda bozgun, filler uzakta), kr.sehzadelerin_kacisi (gece atlılar),
  kr.bursa_yagmasi (uzaktan duman tüten şehir), kr.suleyman_rumeliye_gecer (boğazda gemiler),
  kr.timur_yarliklari (otağda ferman), kr.gelibolu_antlasmasi (liman, elçiler, kadırgalar),
  kr.bayezid_olumu (boş otağ, yas), kr.ulubat (göl kıyısında iki ordu),
  kr.mehmed_bursaya_girer (şehre giriş, halk), kr.isa_olumu (boş hamam kapısı, alacakaranlık),
  kr.suleyman_bursayi_alir (surlar ve sancaklar), kr.ali_pasa_olumu (türbe, yağmur),
  kr.yenisehir (ovada karşı karşıya iki ordugâh, savaş yok),
  kr.musa_eflaka_gecer (Karadeniz'de tek gemi, kış), kr.kosmidion (surların önünde savaş,
  Haliç), kr.edirne_1410 (nehir kıyısında savaş), kr.suleyman_olumu (köy yolu, gece, tek atlı),
  kr.musa_culus (Edirne'de tahta çıkış), kr.silivri_antlasmasi (masa, mühür, Venedikli elçi),
  kr.istanbul_kusatmasi_1411 (surlar önünde ordugâh, TOP YOK), kr.incegiz (yağmurda geri çekilme),
  kr.ittifak_1413 (farklı sancaklı beyler bir arada), kr.son_gecis (Bizans gemileriyle geçiş),
  kr.camurlu (dağ eteğinde savaş, çamur), kr.karaman_bursa (kale kuşatması),
  kr.mehmed_edirne_culus (tek taht, sakin saray).
  Genel sahneler (rastgele olaylar için): genel.divan, genel.pazar, genel.kitlik, genel.salgin,
  genel.yangin, genel.akin, genel.elci, genel.dugun, genel.cenaze, genel.medrese, genel.tekke,
  genel.liman, genel.hazine, genel.ordugah, genel.kusatma, genel.isyan, genel.casus,
  genel.av, genel.kis, genel.hasat.

D) DOKULAR VE SÜSLER — klasör: varlik/doku/
  parsomen-acik.webp, parsomen-orta.webp, parsomen-koyu.webp — 512x512, KUSURSUZ DÖŞENEN
  (seamless) kâğıt dokusu, çok düşük kontrast, her biri en çok 40 KB.
  deniz.webp — 512x512, döşenen, lacivert üstüne çok hafif dalga çizgileri, en çok 40 KB.
  kose-susu.svg — tek renk tezhip köşe süsü (panel köşeleri için), en çok 4 KB.
  ayrac.svg — tek renk yatay süs çizgisi, en çok 2 KB.
  pusula.svg — tek renk harita pusula gülü, en çok 6 KB.
  kartus.svg — harita başlığı için boş kartuş çerçevesi, tek renk, en çok 6 KB.

E) KAPAK — klasör: varlik/kapak/
  kapak.webp 1600x900 (en çok 220 KB) ve kapak@sm.webp 800x450: dört şehzade dört yönde,
  ortada boş taht; alt üçte bir sakin (başlık kodla yazılır). YAZI YOK.
  og.webp 1200x630: aynı kompozisyonun sosyal paylaşım kırpması.

F) DÖKÜM DOSYASI — varlik/DOKUM.json
Ürettiğin HER dosya için bir satır:
  { "dosya": "portre/kisi.suleyman.webp", "genislik": 768, "yukseklik": 960, "bayt": 0,
    "tur": "portre|simge|olay|doku|kapak", "arac": "<kullandığın model/araç>",
    "istem": "<o görsel için kullandığın istem>", "tarih": "YYYY-AA-GG" }
Ayrıca varlik/LISANS.md: hangi araçla üretildiği, üretim tarihi, ve "Bu görseller bu proje için
üretilmiştir; üçüncü taraf eser içermez" beyanı. Aracın kullanım koşullarının ticari kullanıma
izin verip vermediğini de bir cümleyle yaz.

KENDİ DENETİMİN (yüklemeden önce)
- Dosya adları harfiyen yukarıdaki gibi mi (küçük harf, nokta ve @ dahil)?
- Hiçbir görselde yazı, harf, rakam, imza, filigran var mı? Varsa yeniden üret.
- Ateşli silah, saat, gözlük, 16. yüzyıl kavuğu gibi çağ dışı öge var mı? Varsa yeniden üret.
- Portrelerin hepsinde kadraj ve ışık aynı mı?
- Boyut ve bayt sınırları tutuyor mu?
- Üretemediğin dosyaları PR açıklamasında "MISSING:" başlığı altında tek tek say.
  Üretmediğin dosyayı üretmiş gibi gösterme.
````

**Grok'un PR'ı gelince Claude şunu denetler:** dosya adları `data/karakterler.json` ve
`data/kronoloji.json` kimlikleriyle birebir mi; boyut ve bayt sınırları; görsellerde yazı ya da çağ dışı
öge; SVG'lerin içinde betik ya da dış bağlantı olmaması; `DOKUM.json` ile klasörün tutarlılığı;
`LICENSES.md` kaydı. Uymayanlar için kısa bir düzeltme listesi çıkarır.

Not: Bu görseller **Yol B**'dir (`05-ui-kilavuzu.md` §7). Oyun, görseller gelmese de kodla çizilen
madalyon portrelerle (Yol A) çalışacak biçimde yazılır; Grok'un dosyaları gelince üstüne oturur.
