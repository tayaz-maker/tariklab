# FETRET · Arayüz sürüm 2 (kabuk)

Kol B'nin arayüz v2 kaydı. Sürüm 1'den (`fetret/surum-1`, K-120) beri oyunun varsayılan arayüzüdür ve ayrı bir sayfada
durur: `public/games/fetret/arayuz/v2/index.html`. Eski sayfa (`index.html`) bayraksız ziyareti buraya yönlendirir
(sorgu ve çapa korunur); eski arayüz (`index.html`, `arayuz/*.js`, `stil.css`) yalnız `?v2=0` ile açılır. Harita,
sürüm 2'den (Faz 1) beri v3 atlasının **tuval çizicisidir** (`arayuz/harita-tuval.js`; mimari ve ölçüm:
`docs/fetret/gorsel/harita-v3/README.md` "Tuval haritası"); `?harita=v3` SVG haritayı, `?harita=v2` eski v2 haritasını
açar. Kullanıcı kararıyla v2 yarım hâliyle varsayılan yapıldı: Divan
kararları salt okunur, yedi panel boş, kayıt ve anlatıcı yok (§6); bunlar eski arayüzde `?v2=0` ile duruyor.

Dayanak: `docs/fetret/05-ui-kilavuzu.md` §6 (bileşenler), §8 (mobil ve duyarlı düzen); `docs/fetret/03-sistem-tasarimi.md`;
motor yığını `fetret/motor-hedef` (`e34b29f2`, salt okundu).

Bu belgede tarih iddiası yoktur. Kabuktaki tarih metinlerinin hepsi motordan ve veriden gelir; veride yoksa alan boş kalır.

---

## 1. Dosyalar

| Dosya | Görev |
|---|---|
| `index.html` | Bağımsız sayfa: `tasarim/jetonlar.css`, `tasarim/temel.css`, `tasarim/gece.css` (gece teması, K-142), sonra bu klasörün beş biçem dosyası; modül ön bildirimleri; `lang="tr"` |
| `giris.js` | `?v2=0` ise eski oyuna (`../../index.html`, sorgu ve çapa korunur) yönlendirir; değilse kabuğu yükler (sürüm 1'e dek tersiydi: yalnız `?v2=1` ile açılırdı) |
| `kabuk.js` | Ekranları kurar (seçim, oyun), bağdaştırıcıya abone olur, saati karede yürütür, bildirimleri gösterir |
| `durum-adaptoru.js` | **Durumu okuyan ve motoru çağıran tek dosya** (§3) |
| `ust-cubuk.js` | Üst çubuk ve HUD: portre, tarih, oynat/hız/ilerle, kaynaklar, bekleyen karar, dört meşruiyet |
| `secim.js` | Başlangıç akışı (Senaryo seç → Şehzade seç → Başla): iki senaryo kartı; dört büyük portre kartı (Tarihî'de zorluk rozeti, zafer oranı ve tarih özeti), Alternatif'te zorluk seçimi, motorda varsa Sıkı/Esnek akış seçimi, oyun kodu (§10) |
| `senaryo.json` | Başlangıç akışının verisi: senaryo adları, imalı cümleleri ve açıklamaları, zorluk adları, şehzade başına zorluk ve özet (Fable doldurur; şema §10) |
| `olay.js` | Olay (karar) penceresi, kararın sonuç sayfası (K-155) ve oyun sonu görünümü |
| `ipucu.js` | İpucu sistemi (üzerine gelme, tık, basılı tutma, klavye odağı; telefonda alt sayfa) |
| `sekme.js` | Beş bölüm (`BOLUMLER`), on panel (`SEKMELER`): masaüstünde ray, telefonda alt gezinti, bölümün içinde alt sekmeler (K-149); "Nasıl kazanırsın" kutusu, Hedefler ve süzgeçli Günlük |
| `rehber.js` | İlk adımlar rehberi: harita ile kardeş şeridi arasında bir satır; adımlar oyuncunun gerçek işiyle ilerler (K-150) |
| `yol-seridi.js` | Taht yolu şeridi (K-155): haritanın üstünde tek satır; solda tuttuğun il / tahtın istediği il ve başından beri fark, sağda sıradaki iş (karar, duruş nedeni ya da ilk öneri). Ekrana değil kendi enine göre sadeleşir (`@container yol`); uzun ad iki satıra iner, şeridin boyu değişmez |
| `oneri.js` | Bir önerinin (`A.oneriler`) tam ve kısa yazısı; şerit, sonuç sayfası ve mevsim özeti aynı cümleyi kullanır |
| `kalemler.js` | "Ne değişti" listesi: kalemin öncesi, sonrası, farkı ve ne işe yaradığı (`KALEMLER`); zümre isteğinin yazısı |
| `gecis.js` | Geçiş sahneleri (savaş, ölüm, varis; en çok 3,2 sn, dokununca ya da tuşla geçilir) ve haritanın üstünde açılan sancak şeridi (il alındı, yitti, hedef tamam) |
| `cekmece.js` | Sağ panel / alt çekmece (kapalı, yarım, tam; tutamakla sürükleme) |
| `harita-bolmesi.js` | Harita alanı: parşömen harita (v3 atlasının tuval çizicisi; `?harita=v3` ile SVG, `?harita=v2` ile eski v2 haritası), kip düğmesi (açılan listede her kipin açıklaması, K-152) ve yakınlık düğmeleri, il ve saray ipuçları (il seçilince ipucu sabit açılır), dar ekranda iki payitaht ve oyuncunun yöresine açılış. Haritanın HTML katmanları (Güçler listesi, "Sınırlar yaklaşıktır" notu, il kartı) v2'de en az 12 px yazı ve 44 px dokunma hedefiyle çizilir (v2.css) |
| `portre.js` | Portre resmi ve çerçevesi (renk + desen şeridi + sancak yedeği) |
| `metin.js` | Sözlük köprüsü (sürüm 3): `m(anahtar)` oyunun tek sözlüğünden (`dil/tr|en|pl.json`, `v2.` önekli anahtarlar) okur; `eylemKarti(tip)` Divan karar kartının adı, imalı cümlesi ve etki satırı (§11); yerel biçimli sayı ve büyük/küçük harf. Metin içermez (§12) |
| `dom.js` | Küçük DOM ve sayı yardımcıları |
| `canli-kapak.js` | Açılış kapağının canlı katmanı (WebGL): sancak, bulut, fener, şafak; ekran kartı yoksa ya da "hareketi azalt" açıksa çalışmaz, ekrandan çıkınca kendini kapatır |
| `baslangic-haritasi.js` | Şehzade seçimindeki küçük harita (`veri/harita-secim.json`): seçilen senaryoda kim nerede başlıyor |
| `v2.css` | Temel: sıfırlama, desen, portre |
| `acilis.css` | Başlangıç ekranları, dil seçici, segment düğmesi |
| `oyun.css` | Oyun ekranının kabuğu: üst çubuk, saat, harita çerçevesi ve araçları, rakip şeridi, panel, sekme rayı |
| `icerik.css` | Panellerin içi: iş satırları, listeler, ölçekler, tablolar |
| `pencere.css` | Pencereler (karar, menü, kayıt, savaş raporu, soy ağacı, atlas…), ipuçları, haber balonları |

Biçem dosyaları yalnız jeton kullanır (ham renk ve ham z-index yok) ve kodun üretmediği sınıf taşımaz; ikisi de testle denetlenir.

Sınamalar: `scripts/fetret-arayuz-v2.test.mjs` (node --test), `scripts/fetret-mobil-matris.mjs` (Playwright) ve `scripts/fetret-arayuz-v2-browser.mjs` (Playwright: görünür düğmelerle ilk mevsimin ötesi; dört bot oyunu her mevsim arayüze yazılarak sonuna kadar, K-121).

---

## 2. Sınır kuralları (testle korunur)

1. Kabuğun öbür dosyaları yalnız `./` ve `../../tasarim/` içinden içe alır. Motora ve eski arayüze yalnız bağdaştırıcı dokunur:
   `motor/index.js`, `arayuz/parcalar.js` (etki satırı parçalayıcı) ve yığında `motor/cekirdek/{gun,mevsim-koprusu,saat}.js`, `arayuz/dil.js`.
2. Eski arayüzün `uygulama.js`, `sekmeler.js`, `panel-*`, `pencereler.js`, `harita.js`, `anlati.js`, `zaman-carki*` dosyaları içe alınmaz.
3. Kabuk ham durumu okumaz (`hamDurum`, `hamVeri`, `hamSaat` yalnız testler ve `window.__fetretV2` içindir).
4. Bilgi `title` özniteliğine konmaz; ipucu sistemi tek yoldur (kaynakta testle, sayfada matrisle).
5. Kabuğun her arayüz etiketi sözlükte (`dil/*.json`, `v2.` önekli); kullanılmayan anahtar kalmaz, `arayuz/v2`'de satır içi Türkçe metin kalmaz (§12).
6. Kabuğun adını yazdığı her simge simge kümesinde (`varlik/ikon/ikonlar.svg`) vardır.

---

## 3. Bağdaştırıcı sözleşmesi

`yukle({ oku, motor, sorgu, depo })` veriyi okur (`veri/tarih_verisi.json`, `oyun_verisi.json`, `kartlar.json`, `arayuz/v2/senaryo.json`), yığındaysa
çekirdek modülleri ve sözlüğü yükler, `motor.veriHazirla` ile veriyi hazırlar ve aşağıdaki nesneyi döndürür.
Yığına özgü modüller yalnız motor `gunuIlerlet` verdiğinde yüklenir; bugünkü motorda 404 üretmez.

### 3.1 Yüz

| Çağrı | Döner | Bugünkü motor | Motor yığını |
|---|---|---|---|
| `yigin` | gün saati ve sözlük yüklü mü | `false` | `true` |
| `abone(fn)` | aboneliği bırakan işlev | | |
| `sehzadeler()` | `{id, ad, renk, tanitim, beceri, ozellikler[{id, ad, aciklama}], baslangic{ilSayisi, iller, konum, konumAd, saray, sarayAd, emanet, asker, akce, mesruiyet}}` | | |
| `akisSecenekleri()` | `{liste[{id, ad, aciklama}], varsayilan}` | `tarihi`, `alternatif`; açıklama yok | `tarihi`, `esnek`, `alternatif` (adları `AKIS`'tan: Sıkı, Esnek, Serbest; açıklamalar sözlükten); varsayılan `esnek` |
| `zorlukSecenekleri()` | `{liste[{id, ad, ilkTur, oyuncuyaEsik, aciklama}], varsayilan: "sehzade"}` | `aciklama: null`; kabuk çarpanlardan yazar | `aciklama` sözlükten (`motor.zorluk.<id>`, çarpanlar `{senin, rakip}`) |
| `senaryolar()` | `{liste[{id, ad, ima, aciklama, zorlukSecilir, akislar[{id, ad, aciklama}], varsayilanAkis}], zorluklar[{id, ad, rakipEsik, oyuncuyaEsik, oyuncuyaIlkTur, oyuncuHedef, ilkTur, aciklama}], varsayilanZorluk, sehzade{<id>: {tarihOzeti, senaryo{<senaryo>: {zorluk{id, ad, sira, enCok, oran, oyun} \| null, ozet}}}}}` (§10); `zorluklar` yalnız motorda karşılığı olanlar (Kolay, Orta, Zor); boş metin `null` | senaryo `senaryo.json`'dan (Tarihî → `tarihi`, Alternatif → `alternatif`); rozet, özet, tarih özeti yok | senaryo `veri.senaryo`'dan; rozet ve oran `olcum`'dan; tarih özeti `veri.sehzade[p].tarihOzeti` |
| `senaryoSecimi(ayar)` | önceki ayardan `{senaryo, akis, seviye}` (seçim ekranının ayarı ya da URL'nin `mod`/`zorluk`'u); karşılığı yoksa `null` | | |
| `urlBaslangici(sorgu)` | `?sehzade=…&mod=…&zorluk=…&tohum=…` → ayar ya da `null` | | |
| `yeniOyun(ayar)` | `{tamam}` ya da `{tamam: false, hata}`; hatada oyun kurulmaz. Ayar iki biçimde: seçim ekranından `{senaryo, akis, seviye, sehzade, tohum}` (§10.4) ya da motorun kendi biçimi `{sehzade, mod, zorluk, tohum}` (URL, testler) | | |
| `ustCubuk()` | `{sehzade{…, durum, konumAd, sarayAd, tutanAd, unvan: null}, tarih{…, bitti, kalanGun, kalanMevsim}, hazine{akce, gelir, gider, net}, ordu{…}, divan{ep, epToplam, divanArtisi}, mesruiyet[4], tehdit{sayi, yuksek, liste}, bekleyen, kararSakli, sonuc, modAd, zorlukAd, erzak: null, prestij: null}`; oyun bitince kalan sayılar 0 | mevsim tarihi; `kalanGun: null`; `divanArtisi: null` | gün tarihi; `divanArtisi` |
| `hazineDokumu()` | `{gelir{toplam, kalemler}, gider{toplam, kalemler}}` | | |
| `mesruiyetDokumu(id)` | döküm ya da `null` | `null` | motordan |
| `tehditler()` | `[{…, duzey}]` | | |
| `bekleyenKarar()` | kart / esir / ahit görünümü: `tip`, `secenekler[{id, metin, etiket, etkiSatirlari[{metin, ton, yon}], zar}]`, `kapaliSecenekler`, kart için `baslik, metin, tema, gorsel, kurgu, celiski, kaynakNotu, kaynaklar[{anahtar, kunye, url, kurgu}]`; ahit için `kimden, tur, turAd, sure, kin, olay, kosullar{yil, bozma{hanedan, ulema}, retKini}` (satırları olay penceresi kurar; olaya bağlı ahitte kabul "tarihte olan", ret "alternatif", eski arayüz gibi); `kuyruk`, `sakli` | | |
| `kararVer(id)` | `{tamam, yeniHaberler}` ya da `{tamam: false, hata}` | | |
| `kararSakla()`, `kararGoster()` | "Önce haritaya bak" ve geri | | |
| `saatDurumu()` | `{gunluk, calisiyor, hiz, enYuksekHiz, gecerliHiz, tehlike, durmaNedeni, engel, ilerlemeBirimi}` | `gunluk: false`, birim mevsim | `gunluk: true`, birim gün |
| `oynatDuraklat()`, `hizAyarla(h)`, `saatKare(dtMs, {pencereAcik})` | saat | `false`, `null`, `null` | saat çekirdeği; açık pencere saati "oyuncu" nedeniyle durdurur |
| `ilerle()` | bir adım | bir mevsim (`turuBitir`) | bir gün (`adimAt`) |
| `eylemler()` | `[{tip, ad, kararAd, soz, sinif, divanGucu, metin, akce, bekleme{n, birim} \| null}]`; `kararAd` ve `soz` `veri.karar[tip]`'ten (yoksa `null`); `akce` motorun `eylemBedeli`'nden (bedelsizse `null`) | `divanGucu: null`; `bekleme` yalnız salmada (`SALMA_ARASI` mevsim) | `divanGucu` motordan; `bekleme` karar verisinden (`beklemeGun`, gün) |
| `zaferYolu()`, `oneriler()`, `ilEngeli(id)`, `ilIsleri(id)` | Divan, Hedefler, il kartı (K-150, K-151) | | |
| `yol()`, `bastanBeri()`, `baslangicIlleri()` | Taht yolu (K-155): `{il, gereken, bas, fark, oran, tutan, tutanGereken, kardes, kardesToplam}`; kalemlerin oyunun ilk gününden bugüne farkı; Fetihler kipi için baştaki iller. Baş hep senaryonun verisinden okunur | | |
| `destek(id)` | Hanedan, ulema, gazi ya da halkın bugünkü karşılığı: `{deger, tavir, etki, fetva, talep, kalanGun, odul, ceza}`; `etki` motorun kendi hesabıdır (savaş gücü çarpanı, vergi çarpanı, adamların sadakati) ve testle ona bağlıdır | | |
| `kararVer(id).kalemler`, `.onemli` | kararın değiştirdiği kalemler `[{id, once, sonra, fark, tavirAd, tavirDegisti}]` ve önemli değişimler `{fetih, kayip, olum, hedef, varis}` | | |
| abone olayı `{sebep, yeniHaberler, tepkiler, onemli, kalemler, mevsimOzeti}` | gün, mevsim, karar ve işte; `mevsimOzeti` yalnız mevsim kapanınca. Mevsimin başı `tariklab.fetret.v2.mevsimBasi` anahtarında, otomatik kayıtla birlikte yazılır | | |
| `durusNedeni()`, `mevsimOzetiAcik()`, `mevsimOzetiAyarla(acik)` | saatin kendiliğinden durma nedeni (`DURUS_NEDENLERI`) ve mevsim sonunda durma ayarı | `null` | saat çekirdeğinden |
| `sekmeSayaclari()`, `hedefler()`, `gunluk({sinir})`, `oyunSonu()`, `dil()` | paneller | | |
| `haritaGirdisi()` | `{durum, veri, hedefler{il: "intikal" \| "sefer"}, tehdit{il: düzey}, acilisIli, sehzadeler[{id, ad, renk, hayatta}]}`; oyun yoksa `null`. `durum` ve `veri` motorun kendisidir, kabuk içlerini okumaz, olduğu gibi harita modülüne verir (harita motorun yapılarını okuyan bir görünüm modülüdür) | | |
| `ilBilgisi(id)`, `ulkeBilgisi(id)` | il: `{ad, sahipAd, asi, asiAd, gelir, insan, kale, huzursuzluk, yikim, bey{ad, sadakat} \| null, ordular[{ad, asker}], kusatanAd}`; saray: `{ad, tarafAd, sadakat, ahit, konuklar[]}`; bilinmeyen id `null` | | |
| `haritaModuluYukle(sorgu)` (dışa açılan işlev) | harita modülü (bir kez yüklenir): `harita-tuval.js` (varsayılan), `?harita=v3` ile `harita-v3.js`, `?harita=v2` ile `harita-v2.js`. Kabuk dosyaları arayuz/v2 dışından içe almaz; harita modülü yalnız buradan gelir | | |

### 3.2 Yazma deseni

Her yazma çağrısı (`yeniOyun`, `kararVer`, `mevsimiBitir`, gün işleme) aynı yoldan geçer: motor hata döndürürse **durum
değişmez ve bildirim gitmez**; başarıda yeni durum yazılır, önbellek silinir, abonelere `{sebep, yeniHaberler}` gider ve
bekleyen karar ya da oyun sonu saati durdurur. Bildirim sebepleri: `oyun`, `karar`, `saat`, `gun`, `mevsim`, `anlati`.
Olağan günde bildirim gitmez (ay başı, haber, kuşatmada haftada bir; eski arayüzdeki ritim). Tarih ve sayılar yine her gün
akar: kabuk, `saatKare` bir ya da daha çok gün işlediğini döndürünce (`islenenGun > 0`) yalnız üst çubuğu tazeler; paneller ve
pencere bildirimle yenilenir.
Hata metinleri: "Oyun başlamadı.", "Önce bekleyen kararı ver.", "Oyun bitti."

### 3.3 Okunan motor alanları

- İşlevler: `veriHazirla`, `yeniOyun`, `ozet`, `kararVer`, `turuBitir`, `gunuIlerlet`, `eylemler`, `eylemBedeli`, `hedefDurumu`, `tehditler`,
  `gelirDokumu`, `giderDokumu`, `esirOngorusu`.
- Sabitler: `MODLAR`, `AKIS`, `MESRUIYET`, `MESRUIYET_ADI`, `KURGU_KAYNAK`, `AHIT_ADI`, `AHIT_SURESI`, `AHIT_BOZMA`, `AHIT_RET_KINI`, `SALMA_ARASI`.
- Durum: `bekleyen`, `gun`, `tur`, `gunluk`, `kusatmalar`, `oyuncu`, `sehzadeler`, `sonuc`.
- Veri: `sehzadeSirasi`, `sehzade`, `ozellik`, `zorluk`, `kart`, `kaynak`, `olay`, `aktor`, `bolge`, `sabit`, yığında `karar` (`beklemeGun`).
- Özet: `zaman`, `yil`, `mevsim`, `tur`, `turNo`, `turSayisi`, `ep`, `epToplam`, `divan`, `divanArtisi`, `orduHakki`, `mod`, `zorluk`,
  `sehzadeler`, `tertipler`, `mesruiyetDokumu`.
- Yığın çekirdeği: `saat.{saatYukle, saatKaydet, nedenleDurdur, duraklatDegistir, hizAyarla, gecerliHiz, ilerlet, adimAt, EN_YUKSEK_HIZ}`,
  `gun.{gunBilgisi, gunRitmi}`, `mevsim-koprusu.{mevsimIzi, gunNedenleri, turBasiGunu}`, `dil.{dilYukle, etkinDil, t}`.
  Saat tercihleri (hız, durmalar, tehlikede yavaşlama) eski arayüzle aynı anahtarda (`tariklab.fetret.saat`) tutulur. v2'nin
  biçim seçimi yoktur: saati her zaman `akan` biçimde kurar, kayıttaki `bicim` eski arayüzündür ve v2 onu değiştirmez (yoksa
  eski arayüzde "tur" seçilmişse v2'de Oynat ölü kalırdı).

Motor alanı eklenir ya da adı değişirse yalnız bu dosya değişir.

---

## 4. Yedekler (motorun bugün vermediği alanlar)

| Alan | Davranış |
|---|---|
| Erzak, Prestij (kılavuz §6) | Motor durumunda yok: `null`, kabuk gizler |
| Unvan (kılavuz §6) | Veride yok: `null`; HUD'da ad ve durum satırı ("Ordusu … ilinde", "Hükümdar", "Sürgün: …", "Tutsak: …" — eski arayüzün kalıpları) |
| Gün saati (bugünkü motor) | Oynat ve hız gizli; "ilerle" düğmesi "Mevsimi bitir" olur |
| Meşruiyet dökümü (bugünkü motor) | İpucu yalnız değeri gösterir; son değişimler listesi yığında gelir (çubuktaki 40/60 işaretleri her iki motorda) |
| Divan Gücü artışı | Yalnız motor `divanArtisi` verirse "her ay birikir" yazılır |
| Karar kartının Divan Gücü bedeli ve bekleme süresi (§11) | Motor verirse gösterilir: bedel yalnız yığında; bekleme bugünkü motorda yalnız salmada (`SALMA_ARASI`), yığında karar verisinden |
| Tarihî senaryoda şehzadenin zorluğu (§10) | Rozet bilgidir (motorun ölçtüğü zafer oranından), motora gitmez; motor zorluğu olağandır (`sehzade`), yığın motoru senaryoda bunu kendisi de zorlar |
| Kart görseli (`gorsel: null` ya da dosyası henüz çevrilmemiş) | Temaya göre genel olay görseli (§5); `kisi` ve `tarih` temalarında süs bandı ve simge |
| Portre dosyası yüklenemezse | Şehzadenin sancağı |
| Arayüz dili | Sürüm 3'ten beri TR, EN, PL (§12). Motorun ürettiği günlük, vakayiname, döküm nedenleri ve haberler Türkçe kalır (motor işi) |

---

## 5. Görsel önerileri (tarih iddiası değil)

1. **Tema → genel olay görseli** (`olay.js`, `TEMA_GORSELI`): savaş → `genel.ordugah`, saray → `genel.divan`, diplomasi → `genel.elci`,
   din → `genel.medrese`, ekonomi → `genel.hazine`, halk → `genel.pazar`. Yalnız süs bandıdır. Kart verisinin `gorsel` alanı (Fable,
   PR #394) yalnız o dosya çevrilmişse (`varlik/gorsel-kaynak.json`'da `olay/<ad>.webp` varsa) kullanılır; çizilmemiş görsel için istek
   gitmez, tema görseli kalır. Sürüm 2'de 306 kartın hepsi çevrilmiş bir sahne taşır (110 sahne; eşleşme ve gerekçesi
   `KART-GORSEL-ESLESME.md`), tema görseli yalnız yedektir.
2. **Güven rozeti** ("Tarihte" notunda): kurgu ya da alternatif → ✦, çelişkili kaynak → ◐, öbürleri → ●; renk + biçim + metin.
3. **Seçenek etiketleri**: "Tarihte olan" ve "Alternatif" (eski arayüzün sözcükleri).
4. **Oyun sonu görseli** (`durum-adaptoru.js` `SON_SAHNESI`, `olay.js`): zaferde kazananın `son.<şehzade>.taht`, ölümde
   oyuncunun `son.<şehzade>.yas`, süre dolunca ve meşruiyet çökünce oyuncunun `son.<şehzade>.fetret` sahnesi
   (`varlik/son/`). Yalnız çevrilmiş dosya (`gorsel-kaynak.json`'da `son/<ad>.webp`) istenir; yoksa pencere kazananın
   portresine ya da süs bandına düşer.

---

## 6. Kılavuzdan sapmalar ve bağlama aşamasına kalanlar

| Kılavuz | Bugün v2'de | Neden / ne zaman |
|---|---|---|
| §6 Üst çubuk: "adı ve unvanı" | Ad ve durum satırı | Unvan veride yok (§4) |
| §6 Üst çubuk: Erzak, Prestij | Gizli | Motorda yok (§4) |
| §6 Şehzade seçimi: "unvan" | Yok; yerine "Bu şehzadeyle: …" (verideki zorluk metni) | Unvan veride yok |
| §6 Şehzade seçimi: oyun türü ve zorluk aynı ekranda | Önce senaryo (1. adım), sonra şehzade; zorluk yalnız Alternatif tarihte seçilir (§10) | Başlangıç akışı |
| §8.2-6 `kartlar.json` tembel yüklenir | Seçim ekranı da (eski arayüz gibi) üç veri dosyasını bekler | `motor.veriHazirla` kartları ister; bağlama aşamasında seçim ekranı kartsız kurulur, kartlar arkada yüklenir |
| Harita | v3 parşömen haritanın tuval çizicisi bağlı (kipler, yakınlık, il ve saray ipuçları; iller ve saraylar görünmez `[data-il]` / `[data-ulke]` düğmeleridir); il paneli yok, il seçimi ipucunu sabit açar | İl paneli öbür panellerle gelir |
| Paneller | Divan (salt okunur karar kartları, §11), Hedefler, Günlük dolu; öbür yedisi boş durum yazısı | Fable'ın panelleri yığınla gelir; şıklaştırma bağlama aşamasında |
| Kayıt | v2 otomatik kayıt yapmaz | Eski arayüzün 1. yuvası ezilmesin diye |
| Anlatıcı (AI) | Bağlı değil | `durumYaz` yolu hazır |

---

## 7. Erişilebilirlik

- Olay penceresi `role="dialog"`, `aria-modal="true"`; açıkken gövde ve alt gezinti `inert`. Odak tuzağı belge düzeyindedir: Tab
  ve Shift+Tab pencerenin içinde döner ("Tarihte" özeti dahil; başlıktan Shift+Tab sona gider). Üst çubuk inert değildir (portre ve
  sayılar karar verirken de okunur, ipuçları fareyle açılır); odak oradayken Tab pencerenin başına, Shift+Tab sonuna döner.
  Telefondaki ipucu sayfası bu kuralın dışındadır. Kapanınca önce `inert` kalkar, sonra odak açılmadan önceki öğeye döner; o öğe
  artık odak alamıyorsa (gizlenen "Bekleyen karar" çipi gibi) sırayla çipe, "İlerle"ye, kimlik düğmesine. "Yeni oyun" odağı seçim
  ekranının başlığına verir.
- Kaynak künyesi bağlantıları satır boyunca 44 px.
- Sekmeler WAI-ARIA sekme deseni (oklar, Home, End). Şehzade kartları `radiogroup` (oklar).
- Başlangıç akışı: iki adımın tek başlığı (`h1`) vardır, metni adıma göre değişir ("Senaryo seç", "Şehzadeni seç"; altında
  "Adım 1/2"). Senaryo kartı düğmedir (adı `aria-labelledby`, imalı cümlesi ve açıklaması `aria-describedby`); seçilince odak başlığa,
  "Senaryoya dön" ile seçilen senaryo kartına gider. Zorluk seçimi yerli radyo grubudur (oklar), bölümlü düğme görünümünde;
  her bölüm en az 44 px, seçilenin açıklaması (kardeşlerin ne kadar erken yürüdüğü) kibarca okunur (`aria-live`). Tarihi Akış seçimi (Sıkı / Esnek)
  aynı biçimdedir; seçilenin açıklaması motorun sözlüğünden okunur. Zorluk rozeti renksizdir: yükselen dört çubuk (biçim) + yazı,
  altında düz yazıyla ölçülen zafer oranı. Rozet motorun ölçümünden gelir; yoksa hiç çizilmez (yer tutucu yok).
- Çekmece telefonda kapalıyken `inert`; Escape ya da kapat düğmesi çekmeceyi kapatır ve odağı açan alt gezinti düğmesine verir.
- İpucu: fareyle 220 ms sonra, dokunmatikte tık ya da 480 ms basılı tutma, klavye odağıyla; Escape ve sayfanın kapat düğmesi kapatır, odak kutudaysa çapaya döner; dikey telefon düzeninde (600 px altı, yatay telefon hariç) alt sayfa (`role="dialog"`, kapat düğmeli), öbür düzenlerde yüzen kutu. Yüzen kutu çapanın altına, sığmazsa üstüne konur; ikisine de sığmazsa (yatay telefon) çapanın yanında ekran boyunca açılır, yanda da yer yoksa geniş tarafa konup boyu sınırlanır, içi kaydırılır (çapayı ve portreyi örtmez); çapa klavye odağındayken oklar, PageUp/PageDown, Home ve End kutuyu kaydırır, kırpılan satırlara klavyeyle de ulaşılır; kutu o yönde sona dayanınca tuş tarayıcıya kalır (olay penceresi kayar). Klavyeyle odaklanan çapayı görünür kılan kaydırma ipucunu kapatmaz, kutu yeniden konumlanır. Telefondaki her ipucu sayfasının adı ve görünür başlığı vardır (etiket verilmemişse çapanın adı). Açık ipucu saat akarken her işlenen günde güncel veriden yenilenir (içinde odak ya da üstünde iç içe ipucu varsa dokunulmaz); çapası kalkan ya da gizlenen ipucu (seçilip kapanan karar penceresi, biten tehdit) kapanır. En çok iki düzey.
- Saat akarken üst çubuk her gün güncellenir ama yazılar yerinde değişir, simgeler yalnız durum değişince kurulur: imlecin altındaki
  öğe her gün değişseydi tarih ipucu 4. ve 5. hızda fareyle hiç açılmıyordu (her yeni öğe 220 ms'lik bekleme süresini sıfırlıyordu).
- Üst çubukta üzerine gelme ve açık ipucu yalnız çerçeveyle gösterilir, zemin değişmez: lacivert-orta zeminde ikincil yazı 4,46'ya,
  tehdit ve eksi hazine kırmızısı 4,32'ye, şehzade adı 4,44'e iniyordu (matris ve inceleme yakaladı).
- 600 px'ten dar yatay telefon (ör. 568x320) telefon değil yatay düzeni alır (CSS, `cekmece.js` ve `ipucu.js` aynı koşul); yoksa alt
  gezinti gizlenip yan sekmeler de çıkmıyor, hiçbir panel açılamıyordu. Yatay üst çubuk sığmazsa öğeler (kaynaklar dahil) kardeş gibi
  alt satıra kırılır; 540 px'ten dar yatayda aralıklar daralır (dokunma alanları değişmez) ve seçim kartları tek sütundur. Ölçüm
  (açılış tarihinde; 400–932 px genişlik, 300–428 px yükseklik, dört şehzade, iki motor; karar çipi görünür): yalnız çiple ölçülen her genişlikte en çok
  iki satır; iki tehdit ve ondalıklı meşruiyetle bugünkü motorda ölçülen her genişlikte, yığında 440 px'ten itibaren iki satır; buna 12.345 akçe
  ve 1.234 asker gibi çok uzun sayılar da eklenince bugünkü motorda 440 px'ten, yığında 500 px'ten itibaren iki satır. Daha darda
  üçüncü satıra iner; hiçbir ölçümde öğeler üst üste binmez, ekrandan taşmaz. Tarih yazısı uzayan sonraki günlerde bu sınırlar
  kayar (dördüncü turun raporuna göre 470 px'e kadar üçüncü satır görülebilir; doğrulanmadı, §8.3). Kaynaklar grubu bu düzende `display: contents` alır; Chromium'un
  erişilebilirlik ağacında "Kaynaklar" grubu adıyla korunur (ariaSnapshot ile denetlendi).
- Oyun kaldırılınca (yeni oyun, seçim ekranı) pencereye, belgeye ve medya sorgularına bağladığı bütün dinleyicileri çözer; yoksa her
  yeni oyun eskisinin paneli ve sekmeleriyle birlikte bellekte kalıyordu.
- `prefers-reduced-motion`: geçişler kapanır. `prefers-contrast: more`: desenler kalınlaşır, soluk tonlar koyulaşır.
- Şehzade renkleri renk + desen şeridi + sancakla ayrışır (portre çerçevesinde ve HUD'da).

---

## 8. Sınama

### 8.1 Bağdaştırıcı ve sınırlar (`scripts/fetret-arayuz-v2.test.mjs`, 20 test)

Kaynaklar ESLint'in ayrıştırıcısıyla (`espree`, eslint'in kendi bağımlılığı) okunur: yorum, dizgi ve tırnak türü yanıltamaz. İstisna
ve sınırlar: ham durum denetimi (test 2) hâlâ düzenli ifadedir; yalnız `arayuz/v2`'nin üst düzey `.js` dosyaları okunur; `m` ve `ikon`
yalnız kendi adlarıyla çağrıldığında okunur (takma ad ya da ad alanıyla çağrı görülmez); `title` denetimi büyük-küçük harf duyarlıdır. Sınır kuralları (§2; statik, yeniden dışa veren ve dinamik içe almalar okunur, yollar çözülerek denetlenir; yolu düz
dizgi olmayan dinamik içe alma denetlenemeyeceği için test düşürür), `title` (nesne özelliği, kısa yazım, `el.title`, `el["title"]`,
`setAttribute("title")`), metin anahtarları (üç tırnak türü ve koşullu seçilenler var olmalı; başka biçimde anahtar okunamazsa test
düşer; önekle kurulan anahtarlarda önekin anahtarları bildirilmiş kaynakla birebir aynıdır (`${…}` içindeki ifadenin o kaynaktan
geldiği ayrıca denetlenmez): `SEKMELER` +
`DAHA`, `PANEL_SINIFLARI`, `HEDEF_DURUMLARI`, bağdaştırıcının `METINSIZ_SECENEKLER` ve `SONUC_DURUMLARI` listeleri; bu iki liste
ayrı testte motor kaynağındaki düz dizgi karar seçenekleri ve oyun sonu durumlarıyla karşılaştırılır), simge adları (düz olmayan her simge
adının kaynağı dosya ve ifade metniyle bildirilir ve bütün değerleri denetlenir: sekme tablosu, tema eşlemesi, kaynak düğmeleri, meşruiyet kimlikleri),
`v2.css` jetonları, eski oyunun
v2'ye bağlanmamış olması, giriş yönlendirmesi; yükleme ve seçim verisi; oyun başlamadan çağrılar; URL başlangıcı; üst çubuk; karar
görünümü ve yazma deseni (hata durumu değiştirmez, bildirim üretmez); ahit koşulları (motor sabitleri, ret kini, olaya bağlı ahitte
etiketler); aynı oyun kodu aynı oyunu kurar; ilerleme ve paneller; saat (yığında); eski arayüzün saklı "tur" biçimi; oyun sonunda
kalan sayılar; dört şehzadeyle sonuna kadar oyun (bugünkü motor).

Yığında çalıştırma: yığın dalının oyun köküne `arayuz/v2`, `tasarim/`, `varlik/` kopyalanır, sonra
`FETRET_V2_KOK=<kök> node --test scripts/fetret-arayuz-v2.test.mjs`. İki motorda da 20/20. Sekiz bilinen kusurla denendi (satır
yorumundaki `/*` ardına gizlenmiş motor içe alması, yeniden dışa verme, `el.title`, ters tırnaklı eksik anahtar, silinen `son.olum`,
motora eklenen yeni seçenek, kaynağı bildirilmemiş simge, değişkenle anahtar): sekizi de yakalanıyor.

### 8.2 Mobil matris (`scripts/fetret-mobil-matris.mjs`)

Kılavuz §8.3'teki dokuz boy, artı incelemeden eklenen üç yatay telefon (`EK_BOYLAR`: 568x320 Mehmed, 480x320 ve tarayıcı
çubukları açık iPhone olarak 750x342 Süleyman; üst çubuğu en geniş şehzadeler) × altı durum (senaryo, seçim, olay penceresi, panel/çekmece, ipucu, Divan; seçim adımında senaryo boydan
boya değişir: çift sırada Tarihî, tekte Alternatif; Divan durumunda bekleyen kararlar verilir, yoksa motor karar listesi
vermez); bu boylarda bir de yük durumu (karar
çipi, iki tehdit, ondalıklı meşruiyet; açılış tarihinde). `--sehzade` bütün boyları tek şehzadeyle koşturur. Olay penceresinde "Tarihte" notu açılıp kaynak bağlantıları da ölçülür. Her durumda: konsol ve istek hatası,
yatay taşma (html ve body `overflow: hidden` olduğundan düzen kökleri, pencere katmanı ve ipucu kutusu ayrıca ölçülür), ekrandan
taşan yazı (muafiyet yalnız `[data-yatay-kaydirma]` kapları için; dikey kaydırma kabı muaf değil), kırpılan yazı (muafiyet yalnız
ipucu çapasında yatayda üç noktayla kısaltılan yazı için; üç noktasız kesme ve dikey kırpma her yerde sorun), üst üste binme
(`elementFromPoint`, katman sırasına göre), 44 px dokunma alanı, WCAG AA kontrast, 12 px altı yazı, oyun durumlarında HUD
portresinin görünür ve örtülmemiş olması, çizilen her simgenin kümede bulunması, yatay telefonda üst çubuğun en çok iki satır olması (grup kutuları sayılır; kendi içinde kırılan grup tek satır sayılır),
hiçbir öğede `title` olmaması, görünen her iletişim kutusunun adı ve ipucu sayfasının başlığı. Öz sınama: on iki bilinen kusur
enjekte edilir, hepsi yakalanmalı.

Davranış denetimleri. 1280x800: olay penceresinde Tab ve Shift+Tab sırası (başlıktan, "Tarihte" özetinden ve üst çubuktan), klavyeyle
karardan sonra odağın boşa düşmemesi, "Yeni oyun"da odağın seçim başlığına gitmesi, senaryo seçilince odağın 2. adımın başlığına,
"Senaryoya dön" ile seçilen senaryo kartına gitmesi; motor yığınında saat en yüksek hızda akarken
tarihin ilerlemesi, tarih ipucunun fareyle açılması ve açıkken güncellenmesi; üç yeni oyundan sonra pencereye, belgeye ve medya
sorgularına `addEventListener` ile bağlı canlı dinleyici sayısının artmaması (`on…` özellikleri, `addListener` ve bağdaştırıcı aboneliği
sayılmaz). 480x320: klavyeyle açılıp kırpılan Hazine ipucunun End, Home ve aşağı okla
kayması (odak çapada kalır). 390x844: üst çubuktaki dokuz ipucu sayfasının her birinin adı ve görünür başlığı. 390x844: bildirim
balonları ile ipucu sayfası (il kartı) birbirini örtmez: il kartı açıkken üç balon da kartın üstünde, üst çubuğun altında
durur ve hiçbiri kırpılmaz; sayfa 70dvh'ye uzayınca yalnız en yeni balon kalır (üst çubuğun alt kenarına biner, sayfaya
değil); sayfa kapanınca balonlar yerine döner (canlıda balon il kartının başlık satırını örtüyordu). Her denetim, ilgili
düzeltme geri alınarak denendi ve düşüyor (odak, saat ve ipucu denetimleri ikinci turda; sızıntı, klavyeyle kaydırma, sayfa adları,
açık ipucunun yenilenmesi ve yük durumundaki üç satır üçüncü turda).

İki motorda da 66/66 durum ve 2 yük durumu temiz, davranış denetimleri geçiyor, öz sınama 12/12 (başlangıç akışı ve Divan kartları
eklendikten sonra; önceki ölçüm 44/44).

Matrisin bulup düzeltildiği: 320 px'te alt gezintinin `fr` sütunları ekranı 12 px taşırıyordu (oyun ızgarasına `minmax(0, 1fr)`);
320 px'te kaynak satırı daralamıyordu; yatay telefonda gün saatiyle "Bekleyen karar" meşruiyet halkalarının altında kalıyordu
(yatayda yalnız simge); üzerine gelinen düğmede kontrast 4,46; 568x320'de üst çubuk sığmıyor, kaynaklar ve çip halkaların altında
kalıyordu (yatayda sığmayınca öğeler alt satıra kırılır); 568x320'de ipucu yatay düzende alt sayfa açılıyordu (yüzen kutuya bağlandı).

### 8.3 Çok ajanlı inceleme

Kabuk, bağdaştırıcı ve iki test betiği çok ajanlı bir incelemeden geçti; 16 bulgu doğrulandı ve hepsi düzeltildi. Başlıcaları:
600 px'ten dar yatay telefonda hiçbir panel açılamıyordu (CSS ile `cekmece.js` kırılımları ayrışıyordu); saat akarken HUD tarihi ve
sayıları donuyordu; eski arayüzde "tur" biçimi saklıysa Oynat ölüydü; ahit seçenekleri "Görünür etkisi yok" diyordu; pencere
kapanınca odak boşa düşüyordu, başlıktan Shift+Tab tuzaktan kaçıyordu; üst çubukta üzerine gelince kontrast 4,32'ye iniyordu;
kaynak bağlantıları 20 px yüksekti. Ayrıca: yüzdeli etkilerde yön, oyun sonunda kalan sayılar, yığında zorluk metni (motor sözlüğünden),
kullanılmayan bir metin anahtarı ve testlerin kendi açıkları (içe alma biçimleri, önekli anahtarlar, matrisin taşma muafiyeti).

Düzeltmeler ikinci bir doğrulama turundan geçti; 11 sorun daha doğrulandı ve düzeltildi. Çoğu ilk düzeltmelerin yan etkisiydi:
- Her gün yenilenen tarih öğeleri 4. ve 5. hızda tarih ipucunu fareyle açılmaz yapıyordu. Simgeler de her gün yeniden kurulup simge
  dosyasını yeniden istetiyordu.
- "Tarihte" özeti odak listesinde yoktu; Shift+Tab özetle "Önce haritaya bak" arasında takılıyordu.
- Yığında 568x320'de üst çubuk üç satıra çıkıyor, Hazine ipucu portreyi örtüyordu.
- Kısa yatay ekranda yüzen ipucu ekranın altından taşıyordu.
- Bozuk bir saat kaydı v2'nin ayar yazmasını sessizce durduruyordu.

Ayrıca eskiden kalan sorunlar da düzeltildi: dışarıdan Tab tuzağa girmiyordu, "Yeni oyun"dan sonra odak boşa düşüyordu, 480x320'de seçim kartları
taşıyordu. Testlerde de yolu düz dizgi olmayan dinamik içe alma ve kaynağı bağlanmamış önekli anahtarlar sessizce geçiyordu; bunlar
kapatıldı. Üst çubuk gruplarının ekran okuyucu adları da düzeltildi ("Takvim ve saat", "Kaynaklar").

Üçüncü doğrulama turu (dört alan, her bulgu ayrı bir şüpheci ajanca yeniden üretildi) 10 sorun doğruladı, 3 iddiayı çürüttü:
- Her oyun `cekmece.js`'in iki medya sorgusu dinleyicisini bırakmıyordu; eski oyunların paneli bellekte kalıyor, döndürmede eski
  çağrılar çalışıyordu. Oyun kaldırılınca çözülüyor.
- Kısa yatay ekranda klavyeyle açılan ipucu kırpılıyor, kırpılan satırlara klavyeyle ulaşılamıyordu. Çapa odaktayken oklar kaydırıyor.
- 480x320'de karar çipi ya da tehdit sayacı varken üst çubuk üç satıra iniyordu (kaynaklar tek parça kırılıyordu). Kaynaklar da kardeş
  gibi kırılıyor, dar yatayda aralıklar daralıyor; "en çok iki satır" sözü ölçümle değiştirildi (§7).
- Telefonda portre ve tarih ipucu sayfaları adsız ve başlıksızdı.
- Testlerde: satır yorumundaki `/*` ardından gelen içe almalar okunmuyordu; `el.title` ve ters tırnaklı anahtarlar kaçıyordu;
  `secenek.` ve `son.` önekleri bir değer kaynağına bağlı değildi (belgeler bağlı diyordu). Matrisin kırpma muafiyeti üç noktasız
  kesmeyi de geçiriyordu. Testler artık ayrıştırıcıyla okuyor, öneklerin listeleri bağdaştırıcıda ve motorla karşılaştırılıyor.
Çürütülenler: açık ipucunun saat akarken eskimesi bu turun gerilemesi değildi (tasarım gereği açılışta üretiliyordu; yine de
düzeltildi, yukarıda); davranış denetimlerinin "eski kodda düşer" sözü doğruydu; üst çubuktaki "Timur'un elinde rehine" durumu motorun
emanet bayrağının eski arayüzden aynen alınmış adıdır, kabuğun yazdığı yeni bir tarih iddiası değildir.

Dördüncü tur (iki alan; kota sınırına takıldığı için yalnız ipucu bulguları ayrı ajanlarca yeniden üretildi, düzeltmeler
yeniden üretme betikleriyle iki motorda denendi):
- Saat akarken gizlenen çapanın (biten tehdit) açık ipucu yenilenip ekranın sol üst köşesine, HUD portresinin üstüne taşınıyordu.
  Dokunmatikte seçenek ipucu, karar verilip pencere kapandıktan sonra eski satırlarla açık kalıyordu. Çapası kalkan ya da gizlenen
  ipucu artık kapanıyor (paneller ve pencere yenilendikten sonra).
- Olay penceresinde kırpık ipucunun çapası odaktayken oklar, PageUp/PageDown ve Home/End kutu sona dayansa da yutuluyor, pencere
  klavyeyle kaydırılamıyordu. Sona dayanınca tuş tarayıcıya kalıyor.
- Escape ve sayfanın kapat düğmesi odağı `<body>`'ye düşürüyordu (kutu kaldırıldıktan sonra bakılıyordu). Odak çapaya dönüyor.
- Klavyeyle odaklanan seçeneği görünür kılan kaydırma, o seçeneğin ipucunu hemen kapatıyordu. Kutu yeniden konumlanıyor.
Açık kalanlar (doğrulanmadı, Blok D'ye): 540 px ve üstü yatayda `display: contents` kaynak aralığını 4'ten 8 px'e çıkarıp bazı
genişliklerde üst çubuğu iki satıra indiriyor olabilir; §7'deki satır sınırları yalnız açılış tarihi içindir; test sınırları §8.1 ve
§8.2'de yazıldığı gibidir (takma adlı `m`/`ikon`, alt klasör, önek ifadesi, düz olmayan motor değerleri, satır sayacı, dinleyici sayacı).

CI'a ekleme (iş akışı dosyası proje sahibinde) PR açıklamasındadır.

---

## 9. Bağlama aşaması (motor yığını main'e birleşince)

1. `index.html` kabuğu yükler; `?v2=0` bir süre eski arayüzü açar (geri dönüş yolu).
2. Harita v2 (#377) `[data-is=harita]` alanına yerleşir; seçili ile ve ordulara üst çubuktan atlanır.
3. Fable'ın panelleri sekmelere bağlanır ve v2 jetonlarıyla şıklaştırılır; Divan eylemleri tıklanır olur.
4. Kayıt yuvaları, anlatıcı, mevsim özeti, muharebe ve antlaşma pencereleri bağlanır.
5. ~~`metin.js` etiketleri `dil/*.json`'a taşınır (TR, EN, PL).~~ Sürüm 3'te yapıldı (§12).
6. Seçim ekranı kartsız kurulur, `kartlar.json` arkada yüklenir (§8.2-6).
7. Eski `arayuz/*.js` ve `stil.css` ancak v2 bütün eski tarayıcı testlerini (dört tam oyun) geçince kaldırılır.

---

## 10. Başlangıç akışı: motorun senaryosu ve `senaryo.json`

Akış: **Senaryo seç → Şehzade seç → Başla.** 1. adımda iki büyük kart (Tarihî Senaryo, Alternatif Tarih); 2. adımda şehzade
kartları. Her kartta senaryodaki kısa özet ve saray dilinde tanıtım; Tarihî senaryoda ayrıca zorluk rozeti (Kolay / Orta / Zor /
Çok zor, altında ölçülen zafer oranı) ve "Tarih özeti" kutusu. Alternatif tarihte rozet ve tarih özeti yoktur, başlat düğmesinin
üstünde zorluk seçimi (Kolay / Orta / Zor) çıkar. Senaryonun birden çok Tarihi Akış'ı varsa (Tarihî: Sıkı, Esnek) ayarlarda akış
seçimi çıkar; varsayılan senaryonun önerdiğidir. "Senaryoya dön" 1. adıma döner; "Yeni oyun" akışı 1. adımdan başlatır (son
seçilen senaryo ve akış işaretli). URL başlangıcı (`?sehzade=…&mod=…&zorluk=…&tohum=…`) değişmedi.

**Boş metin çizilmez.** Yer tutucu yoktur ("Zorluk: —" ve yol metninden türetilen rozet kaldırıldı): rozeti olmayan kartta rozet,
özeti olmayan kartta özet satırı hiç yoktur.

### 10.1 Kaynaklar

| Kartta | Kaynak (motor yığını, PR #393/#394) | Motor senaryo vermezse |
|---|---|---|
| Senaryo adı, sade açıklaması | `veri.senaryo[s].ad`, `.aciklama` (sıra `veri.senaryoSirasi`) | `senaryo.json` `senaryolar.<id>.ad`, `.aciklama` |
| Senaryonun imalı cümlesi | `senaryo.json` `senaryolar.<id>.ima` (arayüz dili, Kol B) | aynı |
| Akışlar, varsayılan akış | `veri.senaryo[s].akislar`, `.varsayilanAkis`; adları `AKIS[a].ad`, açıklamaları sözlükte `motor.akis.<a>` | Tarihî → `tarihi`, Alternatif → `alternatif` (tek akış, seçim çıkmaz) |
| Zorluk seçici | `veri.senaryo[s].zorlukSecici` | Alternatif'te var, Tarihî'de yok |
| Şehzade rozeti | `veri.senaryo[s].sehzadeler[p].rozet` (`ROZETLER` sırası) | yok |
| Rozetin altındaki zafer oranı | `veri.senaryo[s].olcum.zafer[p]` (yüzde, "%30,7"), oyun sayısı `olcum.oyun` | yok |
| Senaryodaki kısa özet | `veri.senaryo[s].sehzadeler[p].ozet` | yok |
| Tarih özeti (Tarihî) | `veri.sehzade[p].tarihOzeti` | yok |
| Kartın tanıtımı | `veri.sehzade[p].sarayTanitimi` | `veri.sehzade[p].tanitim` |

### 10.2 Dosya: `public/games/fetret/arayuz/v2/senaryo.json`

```json
{
  "surum": 1,
  "not": "…",
  "senaryolar": {
    "tarihi":     { "ad": "Tarihî Senaryo",   "ima": "…", "aciklama": "…" },
    "alternatif": { "ad": "Alternatif Tarih", "ima": "…", "aciklama": "…" }
  },
  "zorluklar": [
    { "id": "kolay", "ad": "Kolay" }, { "id": "orta", "ad": "Orta" },
    { "id": "zor", "ad": "Zor" }, { "id": "cok_zor", "ad": "Çok zor" }
  ]
}
```

| Alan | Tür | Kimin | Anlamı |
|---|---|---|---|
| `surum` | sayı | Kol B | Şema sürümü (1) |
| `senaryolar.<id>.ad` | metin | Kol B | Motor senaryo vermezse kartın adı |
| `senaryolar.<id>.ima` | metin ya da yok | Kol B | Adın altında saray dilinde tek, imalı cümle (italik). Boşsa çizilmez |
| `senaryolar.<id>.aciklama` | metin ya da yok | Kol B | Motor senaryo vermezse sade açıklama |
| `zorluklar[]` | `{id, ad}` | Kol B | Rozet ve seçim basamaklarının adları, kolaydan zora |

Eski `durum` ("yer-tutucu") ve `sehzadeler.<id>.{zorluk, ozet}` alanları kaldırıldı: bunlar artık motorun verisindedir.

### 10.3 Motora geçen ayar

| Seçim | Motor `mod` | Motor `zorluk` | `senaryo` |
|---|---|---|---|
| Tarihî Senaryo | seçilen akış (`tarihi` = Sıkı ya da `esnek` = Esnek; varsayılan `esnek`) | `sehzade` (olağan; motor da zorlar) | `tarihi` (motor senaryo veriyorsa) |
| Alternatif Tarih + Kolay / Orta / Zor | `alternatif` (adı Serbest) | `celebi` / `sehzade` / `padisah` | `alternatif` (motor senaryo veriyorsa) |

Eşleme bağdaştırıcıdadır (`SENARYO_YEDEK`, `ZORLUK_MOTORU`, `TARIHI_SEVIYE`). "Çok zor"un motorda karşılığı yoktur; yalnız rozettir.
Motorun tanımadığı akış listeden düşer.

### 10.4 Ayar nesnesi

Seçim ekranı `yeniOyun({ senaryo, akis, seviye, sehzade, tohum })` çağırır. `seviye`: Alternatif'te seçilen zorluk, Tarihî'de
şehzadenin rozeti (`null` olabilir; motora gitmez). Kabuk son ayarı "Yeni oyun" için saklar; `senaryoSecimi(ayar)` onu (ya da URL'nin
`mod`/`zorluk`'unu) seçim ekranının başlangıç seçimine çevirir.

---

## 11. Divan karar kartları

Divan paneli kararları sınıfına göre (Divan, Ordu, Serbest) kart olarak gösterir. Dil rehberi (Blok A): saray dili yalnız ad ve
imalı cümlede; etki satırı, düğmeler ve ipuçları sade Türkçe.

- **Ad**: saray dilinde kısa karar adı, 2-4 sözcük ("Salma tahsil ettir", "Kardeşe el uzat", "Arzuhalleri dinle").
- **İmalı cümle**: adın altında tek cümle, italik ve ikincil renkte (en çok ~110 karakter; hitap "Şehzadem").
- **Etki satırı**: sade, rakamlı özet ("Halk +4 · Ulema +2 · …"). Sayılar motordaki sabitlerdir (`motor/eylemler.js`, `savas.js`,
  `kardes.js`, `ahit.js`, `tertip.js`, `ekonomi.js`); duruma göre değişen miktar sözle yazılır ("il gelirlerinin 1,2 katı").
  Terim ya sade adla ya ayraçla açıklanır ("Olağanüstü vergi (salma)", "Ahit (yeminli anlaşma)"). Motorda sabit değişirse satır
  da elle güncellenir.
- Üçü sözlükte `v2.eylem.ad.<tip>`, `v2.eylem.ima.<tip>`, `v2.eylem.etki.<tip>` anahtarlarındadır; `metin.js` `eylemKarti(tip)` ile okur; motorun karar kimliğine (`tip`) bağlıdır.
- **Motorun sözü önce gelir.** Motor kararın sözünü veriyorsa (`veri.karar[tip].soz`, saray dili, PR #394) başlık motorun karar adı
  (`veri.karar[tip].ad`), imalı cümle o sözdür; "Eski adı" satırı yazılmaz. Etki satırı yine tablodan gelir. Söz yoksa kabuğun
  adı ve cümlesi kullanılır.
- **Bedel**: akçe (motorun `eylemBedeli`), Divan Gücü (yığında), bekleme ("Yeniden: 4 mevsim sonra"; yığında gün). Biçimlere göre
  değişen bedel aralık olarak yazılır ("10–14 akçe"). Bedeller çipte durur, etki satırında tekrarlanmaz.
- **Eski adı**: motorun kendi adı ("Salma sal", "Kardeşe ahit öner", "İhsanda bulun") küçük ikincil satırda kalır; adı bilen oyuncu
  kararı yine bulur. Adla aynıysa yazılmaz.
- Aynı kararın birden çok biçimi (her il, her kişi için) tek kartta toplanır; "n seçenek" düğmesi biçimleri motorun yazısıyla ipucunda
  listeler.
- Sınıf başlıklarının altında tek satır: Divan "Her biri Divan Gücü harcar.", Ordu "Mevsimde bir ordu emri verilir.", Serbest
  "Bedelsizdir; Divan Gücü harcamaz."
- Tabloda olmayan karar kimliği (motora yeni eklenen) kartta motorun adıyla görünür; imalı cümle ve etki satırı çizilmez.

Kartlar salt okunurdur; karar kimlikleri ve davranış değişmedi. Kararlar bağlama aşamasında (§9-3) tıklanır olur.

## 12. Dil (sürüm 3)

- **Tek sözlük.** Arayüzün bütün metinleri `public/games/fetret/dil/tr.json`, `en.json`, `pl.json` içindedir (797'şer
  anahtar; 567'si kabuğun, `v2.` önekli). `metin.js` artık metin tutmaz: `m("panel.gun", { n })` sözlükten
  `v2.panel.gun` okur. Çekirdek `motor/cekirdek/ceviri.js`, yükleyici `arayuz/dil.js`. Eksik anahtar Türkçeye, o da yoksa
  anahtarın kendisine düşer. Çoğul biçimler `Intl.PluralRules` kategorileriyle (Lehçe one/few/many/other); `m()` `n`'den
  `adet`i kendisi çıkarır.
- **Seçici.** Açılış ekranının başında ve Menü > Ayarlar'da üç düğme (`dil-secici.js`; dil adları kendi dilinde). Tercih
  `tariklab.fetret.dil` anahtarında; `?dil=en|pl|tr` adresi önceliklidir. Dil değişince oyun otomatik kayda yazılır, sayfa
  yeni dille yeniden açılır ve aynı yerden sürer (`kabuk.js` `diliDegistir`, `sessionStorage` bayrağı
  `tariklab.fetret.v2.dilSurdur`). `<html lang>` etkin dile ayarlanır.
- **Metin kuralı.** Etki satırları, düğme adları ve ipuçları sadedir; saray dili yalnız kararların imalı cümlesinde,
  senaryo imasında ve kişi sözlerinde (KART_KILAVUZU §10). Terimler: EN Divan Power, akçe, company, Dynasty/Ulema/Ghazis/
  Commoners; PL Siła Dywanu, akcze, oddział, Dynastia/Ulemowie/Gazi/Lud.
- **Türkçe çıktı değişmedi.** Türkçede iş düğmeleri motorun kendi cümlesini (ekleriyle) yazar; EN/PL'de `v2.is.*` ve
  `v2.tertip.*` kalıpları kullanılır. Sabit adlar (aktör türü, beceri, ahit, bağ, duruş) `v2.ad.*` anahtarlarından okunur;
  Türkçeleri motorun sabitleriyle birebir aynıdır (test).
- **İçerik katmanı.** `veri/ceviri/<dil>.json` oyun verisinin metin alanlarını bindirir (`icerikCevirisiUygula`: yalnız
  dizgi yerine dizgi; kimlikli diziler kimliğe göre; `_` alanları atlanır). Sürüm 3 Faz A: senaryolar, zorluklar,
  makamlar, özellikler, siyasetler, hizipler, hedefler, şehzade/aktör/hane adları (kayıttaki `ad.en|pl`), il ve boğaz
  adları. Kartlar, kişi sözleri, tarih özetleri, epilog ve "Tarihte" notları sonraki adımda (Faz C); çevrilmeyen her
  metin Türkçe görünür.
- **Harita.** Tuval haritasının yazıları (Güçler listesi, il kartı, lejant, kip adları) sözlükten; haritaya pişirilmiş
  il ve ülke adları (`veri/harita-tuval.json`) Türkçe kalır.
- **Anlatıcı.** İstek gövdesi `dil` taşır; sunucu istemi dile göre kurar ("Yalnız İngilizce/Lehçe yaz", adlar olgulardaki
  gibi), motor çıktıyı o dilde denetler (Türkçe harf zorunluluğu yalnız TR'de; PL'de Lehçe harf; EN'de İngilizce sözcük).
  Hazır metinler (şablon) Türkçe kalır.
- **Yazı tipleri.** Spectral, Cormorant Garamond ve harita yazı tipi Lehçe harflerin hepsini taşır (ą ć ę ł ń ó ś ź ż ve
  büyükleri; `fontTools` ile cmap denetlendi); yedek yazı tipi gerekmedi.
- **Sınama.** `fetret-dil.test.mjs` (`sozlukSorunlari` boş), `fetret-arayuz-v2.test.mjs` (anahtar kaynakları, `arayuz/v2`'de
  Türkçe sabit taraması, içerik katmanı), mobil matris `--dil en|pl` (CI'da üç dilde).
