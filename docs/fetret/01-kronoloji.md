# FETRET — 01 · Kronoloji (TTK esaslı)

> Bu dosya `data/kronoloji.json` dosyasından üretilen okunabilir özettir. Asıl veri JSON'dadır;
> ikisi çelişirse JSON geçerlidir. Doğrulama: `node scripts/fetret-sema-dogrula.mjs`.

## 1. Nasıl okunur

- **Esas kaynak Türk Tarih Kurumu (TTK)** yayınlarıdır. Her kayıtta TTK kaynağı (eser, cilt/sayı, sayfa) yazılıdır.
- TTK ile başka bir kaynak çelişirse **TTK anlatımı varsayılandır**; fark "Kaynaklar farklı anlatıyor" başlığı altında durur.
- Okunamayan kaynak okunmuş gibi gösterilmedi. TTK dayanağı bulunamayan kayıtlar **"TTK kaynağı doğrulanamadı"** diye işaretlidir.
- Güven etiketi: **A** = en az iki bağımsız kaynak aynı şeyi söylüyor, ihtilaf yok · **B** = sağlam ama tek kaynaklı ya da ayrıntıda ihtilaflı · **C** = zayıf / doğrulama bekliyor · **K** = kurgu (bu dosyada K yoktur; kurgu yalnızca oyun içeriğinde ve etiketli olur).

**Önemli sınır:** İ. H. Uzunçarşılı'nın *Osmanlı Tarihi* I. cildi (TTK) bu turda **okunamadı** (TTK'nın sitesinde yalnızca ön sayfalar açık; korsan tarama kullanılmadı). Bu eserden gelen sayfa numaraları yalnızca onu aktaran çalışmalardan alınmıştır ve "aktarım yoluyla" diye işaretlidir. Buna karşılık Belleten makalelerinin (Uzunçarşılı 1941, Wittek 1943, Keskin 2014 vb.) tam metni okundu.

## 2. Sayılar

| | |
|---|---|
| Toplam kayıt | 76 |
| Güven A / B / C | 14 / 55 / 7 |
| TTK tam metinle doğrulanan | 64 |
| TTK'ya aktarım yoluyla dayanan | 6 |
| TTK kaynağı doğrulanamayan | 6 |
| Kaynakların farklı anlattığı kayıt | 35 |

## 3. Zaman çizelgesi (kısa)

| Tarih | Olay | Güven | TTK | İhtilaf |
|---|---|---|---|---|
| 1389 – Temmuz 1402 | I. Bayezid'in saltanatı (`kr.bayezid_saltanati`) | B | aktarım |  |
| 1390 – 1402 | Şehzadelerin savaş öncesi sancakları (`kr.sehzade_sancaklari`) | C | ✔ |  |
| Mart 1402 – Mayıs 1402 | Timur Anadolu seferine çıkar (`kr.timur_sefere_cikar`) | C | ✘ |  |
| 28 Temmuz 1402 | Ankara Savaşı (`kr.ankara_savasi`) | B | ✔ | var |
| 28 Temmuz 1402 | Ankara'da ordunun dağılması (`kr.ankara_kuvvetler`) | B | ✔ |  |
| 28 Temmuz 1402 | Bayezid ve şehzadeler esir düşer (`kr.ankara_esirler`) | B | ✔ | var |
| 28 Temmuz 1402 – Ağustos 1402 | Şehzadeler savaş alanından kaçar (`kr.sehzadelerin_kacisi`) | A | ✔ |  |
| 29 Temmuz 1402 – 3 Ağustos 1402 | Süleyman Bursa'dan hazineyi alır (`kr.suleyman_bursada`) | B | ✔ |  |
| Ağustos 1402 – 1403 | Mehmed Rum vilayetine çekilir (`kr.mehmed_ruma_cekilir`) | B | ✔ |  |
| Ağustos 1402 – Aralık 1402 | Timur Batı Anadolu'da (`kr.timur_guzergahi`) | A | ✔ |  |
| Ağustos 1402 – Mart 1403 | Timur beylikleri yeniden kurar (`kr.beyliklerin_ihyasi`) | A | ✔ |  |
| 3 Ağustos 1402 | Timurlu ordusu Bursa'yı yağmalar (`kr.bursa_yagmasi`) | B | ✔ | var |
| 20 Ağustos 1402 | Süleyman Rumeli'ye geçer (`kr.suleyman_rumeliye_gecer`) | B | aktarım | var |
| Eylül 1402 – Kasım 1402 | Süleyman'ın Rumeli diplomasisi (`kr.suleyman_rumeli_diplomasisi`) | C | ✘ |  |
| Kasım 1402 – Ocak 1403 | İsa Bursa'ya yerleşir (`kr.isa_bursaya_yerlesir`) | B | ✔ | var |
| Aralık 1402 – 5 Ocak 1403 | Timur İzmir'i alır (`kr.izmirin_alinmasi`) | B | aktarım | var |
| Aralık 1402 – Ocak 1403 | Timur şehzadeleri tanır (`kr.timur_yarliklari`) | B | ✔ |  |
| Ocak 1403 – Şubat 1403 | 1403 Antlaşması (Gelibolu) (`kr.gelibolu_antlasmasi`) | B | ✔ | var |
| Ocak 1403 – Şubat 1403 | 1403 Antlaşması'nın hükümleri (`kr.gelibolu_hukumleri`) | B | ✔ | var |
| 1403 | Kasım ve Fatma Bizans'a rehin verilir (`kr.rehineler`) | B | ✔ | var |
| 1403 | Sırbistan: Stefan Lazarević ve Belgrad (`kr.stefan_belgrad`) | C | ✔ |  |
| 1403 | Timur Anadolu'dan ayrılır (`kr.timur_ayrilir`) | A | ✔ |  |
| 1403 – 1405 | Cüneyd Aydın-ili'ne hâkim olur (`kr.cuneyd_aydin`) | B | ✔ | var |
| 1403 – 1411 | Şehzadelerin sikke ve unvanları (`kr.sikke_unvanlar`) | B | ✔ | var |
| Mart 1403 | Bayezid'in ölüm sebebi (`kr.bayezid_olum_sebebi`) | B | ✔ | var |
| Mart 1403 – 1406 | Bayezid'in defni ve Bursa'ya nakli (`kr.bayezid_defni`) | B | ✔ | var |
| Mart 1403 – Mayıs 1403 | Musa serbest kalır; "Musa Bursa'da" anlatısı (`kr.musa_serbest`) | B | ✔ | var |
| Mart 1403 – Mayıs 1403 | Mehmed'in Germiyan ittifakı (`kr.mehmed_germiyan`) | B | ✔ |  |
| 9 Mart 1403 | Yıldırım Bayezid'in ölümü (`kr.bayezid_olumu`) | B | ✔ | var |
| 9 Mart 1403 – 18 Mayıs 1403 | Ulubat Savaşı (`kr.ulubat`) | B | ✔ | var |
| Mayıs 1403 – Haziran 1403 | Mehmed Bursa'ya girer ve tahta çıkar (`kr.mehmed_bursaya_girer`) | B | ✔ | var |
| Mayıs 1403 – Eylül 1403 | İsa Süleyman'ın desteğiyle döner (`kr.isa_donusu`) | B | ✔ | var |
| 9 Haziran 1403 | II. Manuel Konstantinopolis'e döner (`kr.manuel_doner`) | A | ✘ |  |
| Ağustos 1403 – Eylül 1403 | İsa Çelebi'nin sonu (`kr.isa_olumu`) | B | ✔ | var |
| 1404 | Süleyman Ankara'yı alır; Mehmed çekilir (`kr.ankaranin_alinmasi`) | B | ✔ |  |
| Mart 1404 | Süleyman Anadolu'ya geçer, Bursa'yı alır (`kr.suleyman_bursayi_alir`) | B | ✔ | var |
| Temmuz 1404 – Ağustos 1405 | Süleyman'ın Rumeli'ye dönüşü ve ikinci gelişi (`kr.suleyman_ikinci_gelis`) | C | ✔ |  |
| 1405 – 1407 | Süleyman'ın Batı Anadolu seferi (`kr.suleyman_bati_anadolu`) | C | ✔ | var |
| 18 Şubat 1405 | Timur'un ölümü (`kr.timur_olumu`) | A | ✔ |  |
| Aralık 1405 – Ocak 1406 | Çandarlı Ali Paşa'nın vakfiyesi (`kr.ali_pasa_vakfiyesi`) | B | ✔ |  |
| 1406 – 1409 | Mehmed'in Karaman ve Germiyan düzenlemeleri (`kr.mehmed_karaman_germiyan`) | C | ✔ |  |
| 1406 – 1409 | Mehmed ile Musa'nın anlaşması (`kr.mehmed_musa_anlasmasi`) | B | ✔ |  |
| Aralık 1406 – 1417 | Ali Paşa'nın halefi meselesi (`kr.ali_pasa_halefi`) | B | ✔ |  |
| 18 Aralık 1406 | Çandarlı Ali Paşa'nın ölümü (`kr.ali_pasa_olumu`) | A | ✔ |  |
| 1407 – 1409 | Yenişehir (Çakırpınarı) karşılaşması (`kr.yenisehir`) | B | ✔ | var |
| 1409 | Musa Sinop'tan Eflak'a geçer (`kr.musa_eflaka_gecer`) | B | ✔ | var |
| Eylül 1409 – Haziran 1410 | Musa'nın ilk destekçileri (`kr.musa_ilk_destekciler`) | A | ✔ |  |
| Şubat 1410 – Haziran 1410 | Süleyman Rumeli'ye döner (`kr.suleyman_rumeliye_doner`) | B | ✔ | var |
| 13 Şubat 1410 | Musa'nın ilk zaferi (Yanbolu) (`kr.yanbolu`) | A | ✔ |  |
| 15 Haziran 1410 | Kosmidion Savaşı (`kr.kosmidion`) | A | ✔ |  |
| 11 Temmuz 1410 | Edirne Savaşı (`kr.edirne_1410`) | B | ✔ | var |
| 1411 – 1413 | Musa'nın siyaseti ve akınları (`kr.musa_siyaseti`) | A | ✔ |  |
| 1411 | Musa Konstantinopolis'i sıkıştırır (`kr.istanbul_kusatmasi_1411`) | B | ✔ | var |
| 1411 – 1412 | Orhan meselesi (`kr.orhan_meselesi`) | B | ✔ | var |
| 1411 – 1413 | Musa'nın Sırbistan seferleri (`kr.sirbistan_seferleri`) | B | ✔ | var |
| 1411 – 1412 | Mehmed ile Bizans'ın anlaşması (`kr.fazlullah`) | B | ✔ |  |
| Şubat 1411 | Yeniçeri ağası Hasan Musa'ya geçer (`kr.hasan_aga`) | B | aktarım |  |
| Şubat 1411 – Mart 1411 | Musa Edirne'de hükümdar olur (`kr.musa_culus`) | B | ✔ | var |
| 17 Şubat 1411 | Emir Süleyman'ın ölümü (`kr.suleyman_olumu`) | B | ✔ | var |
| 3 Eylül 1411 | Silivri Antlaşması (Musa-Venedik) (`kr.silivri_antlasmasi`) | B | ✔ |  |
| 1412 | İnceğiz sonrası: firarlar ve ikinci teşebbüs (`kr.incegiz_sonrasi`) | B | ✔ |  |
| Temmuz 1412 | İnceğiz Savaşı (`kr.incegiz`) | B | ✔ | var |
| Ekim 1412 – Haziran 1413 | 1412-1413 ittifakı (`kr.ittifak_1413`) | A | ✔ |  |
| Mayıs 1413 – Temmuz 1413 | Mehmed'in son geçişi (`kr.son_gecis`) | B | ✔ |  |
| Temmuz 1413 | Musa'nın defni (`kr.musa_defni`) | B | ✘ |  |
| Temmuz 1413 | Karamanoğlu Bursa'yı kuşatır (`kr.karaman_bursa`) | B | ✔ |  |
| Temmuz 1413 – Aralık 1413 | Mehmed Edirne'de; 1403 tavizleri teyit edilir (`kr.mehmed_edirne_culus`) | B | aktarım |  |
| Temmuz 1413 – Aralık 1413 | Musa'nın adamlarına yapılan muamele (`kr.musa_adamlari`) | A | ✔ |  |
| 5 Temmuz 1413 | Çamurlu Savaşı ve Musa'nın ölümü (`kr.camurlu`) | B | ✔ | var |
| Ağustos 1415 – 1417 | Mustafa Çelebi'nin ilk hareketi (`kr.mustafa_ilk_hareket`) | B | ✔ | var |
| 1416 – 1420 | Şeyh Bedreddin, Börklüce Mustafa, Torlak Kemal (`kr.bedreddin_isyani`) | B | ✔ | var |
| 29 Mayıs 1416 | Gelibolu deniz yenilgisi (`kr.gelibolu_deniz_1416`) | B | ✘ | var |
| 17 Kasım 1417 | Evrenos Bey'in ölümü (`kr.evrenos_olumu`) | B | ✔ |  |
| Mayıs 1421 | Çelebi Mehmed'in ölümü (`kr.mehmed_olumu`) | B | ✔ |  |
| 25 Haziran 1421 | II. Murad'ın tahta çıkışı (`kr.murad_culus`) | A | aktarım |  |
| Ağustos 1421 – 1422 | Mustafa'nın 1421-1422 taht mücadelesi (`kr.mustafa_1421`) | B | ✘ |  |

## 4. Kayıtlar


### Oyun öncesi (arka plan)

#### 1389 – Temmuz 1402 — I. Bayezid'in saltanatı

`kr.bayezid_saltanati` · güven **B** · TTK, aktarım yoluyla · tarih kesinliği: aralik

I. Bayezid 1389'da tahta çıktı; Niğbolu zaferi 25 Eylül 1396, Karaman seferi 1397 sonbaharı, Sivas'ın Timur'ca alınması Ağustos 1400 olarak verilir.

- **TTK kaynağı:** `TTK-UZUNCARSILI-OT1` — OT I (sayfa doğrulanamadı (aktaran: `TDV-MEHMED1`)
- Tamamlayıcı: `TDV-MEHMED1` — İnalcık, DİA "Bayezid I", https://islamansiklopedisi.org.tr/bayezid-i
- Kişiler: Yıldırım Bayezid
- Not: Gün tarihleri yalnız DİA'dan (İnalcık); Uzunçarşılı'nın verdiği gün tarihleri doğrulanamadı.

#### 1390 – 1402 — Şehzadelerin savaş öncesi sancakları

`kr.sehzade_sancaklari` · güven **C** · TTK tam metin okundu · tarih kesinliği: aralik

Savaştan önce Süleyman Aydın-Saruhan-Karesi tarafında, Mehmed Rum vilâyetinde (Amasya-Tokat-Sivas-Ankara), İsa Hamîd-ili'nde sancakbeyiydi. Süleyman Saruhan–Karesi, Ertuğrul Aydın, Mustafa Hamid, İsa Antalya, Mehmed Amasya, Musa Kütahya sancağındaydı; Kasım küçük olup Bursa sarayındaydı.

- **TTK kaynağı:** `TTK-UZUNCARSILI-OT1` — OT I (sayfa doğrulanamadı) (aktaran: `TTK-BELLETEN-UZUNCARSILI-1975`); `TTK-BELLETEN-UZUNCARSILI-1975` — Uzunçarşılı, Belleten XXXIX/156 (1975), s. 661 (sayfa no sayımla
- Tamamlayıcı: `TDV-SULEYMAN` — Kayapınar, DİA "Süleyman Çelebi, Emîr" (1389-90 sonrası Aydın-ili; `TDV-MEHMED1` — İnalcık, DİA "Mehmed I" (Şevval 801 / Haziran 1399'dan itibaren Rum vilâyeti; `TDV-ISA` — Aykut, DİA "Îsâ Çelebi" (793/1391 Hamîd-ili sancakbeyi; `TDV-DIGER` — Y. Yücel (Süleyman'ın 1398 Sivas valiliği için s. 161 — eser adı DİA'da kısaltılmış)
- Not: Musa, Mustafa ve Kasım'ın savaş öncesi sancağı okuduğum kaynaklarda yok. Bayezid'in oğulları Başar'a (DİA "Fetret Devri") göre: Süleyman, İsa, Musa, Mehmed, Mustafa, Kasım; Ertuğrul 802/1400'de ölmüştü (İnalcık, DİA "Mehmed I").

#### Mart 1402 – Mayıs 1402 — Timur Anadolu seferine çıkar

`kr.timur_sefere_cikar` · güven **C** · **TTK kaynağı doğrulanamadı** · tarih kesinliği: aralik

Timur 7 Şevval 804 (10 Mayıs 1402) tarihinde Anadolu üzerine harekete geçti; öncesinde 13 Mart 1402'de Tebriz'den elçi göndermişti.

- **TTK kaynağı doğrulanamadı.**
- Tamamlayıcı: `TDV-DIGER` — Aka, DİA "Timur" (10 Mayıs 1402)
- Kişiler: Timur
- Not: TTK kaynağı doğrulanamadı. Aka'nın TTK kitabı okunamadı; tarih aynı yazarın DİA maddesinden.

#### 28 Temmuz 1402 — Ankara Savaşı

`kr.ankara_savasi` · güven **B** · TTK tam metin okundu · tarih kesinliği: gun

Ankara (Çubuk ovası) Savaşı 28 Temmuz 1402 Cuma (27 Zilhicce 804) günü yapıldı. Ankara Savaşı 28 Temmuz 1402'de Ankara yakınında yapıldı ve bir gün sürdü.

- **TTK kaynağı:** `TTK-BELLETEN-KESKIN-2014` — Keskin, Belleten LXXVIII/283, s. 894; `TTK-BELLETEN-BASTAV-2004` — Baştav, Belleten LXVIII/251; `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar, Belleten (Kastritsis tanıtması), s. 797 (Kastritsis'in bölüm başlığı "28 Temmuz 1402"); `TTK-UZUNCARSILI-OT1` — OT I, s. 301-315 (savaş anlatısı (aktaran: `TTK-BELLETEN-KESKIN-2014`); `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27 (1943), s. 570–571
- Tamamlayıcı: `TDV-DIGER` — Halaçoğlu, DİA "Ankara Savaşı" ("büyük bir ihtimalle 28 Temmuz 1402 Cuma"); `TDV-MEHMED1` — İnalcık, DİA "Bayezid I"
- **Kaynaklar farklı anlatıyor:**
  - Wittek/İnalcık çev., Belleten VII/27, s. 570 → "28 Ağustos 1402" (aynı makale s. 571'de Bayezid'in ölümünü savaştan sekiz ay sonra Mart 1403'e koyduğu için dizgi/çeviri hatası olarak görünüyor) (`TTK-BELLETEN-WITTEK-1943`)
  - İnalcık, Belleten XI/42, s. 341-345 → Alexandrescu-Dersca'nın kitabında savaş tarihinin tartışıldığı ayrı bir ek (Ek III) vardır, yani tarih literatürde tartışılmıştır (`TTK-BELLETEN-INALCIK-1947`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1402-07-28 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: Yıldırım Bayezid, Timur
- Not: BRIEF DÜZELTME: "20 Temmuz 1402" tarihini okuduğum HİÇBİR kaynakta bulamadım; brief'teki "20 veya 28 Temmuz" ikiliğinin 20 Temmuz ayağı doğrulanamadı. Kendi hesabım: 28 Temmuz 1402 (Jülyen) = Cuma = 27 Zilhicce 804; 20 Temmuz 1402 = Perşembe = 19 Zilhicce 804. Oyun için varsayılan: 28 Temmuz 1402.

#### 28 Temmuz 1402 — Ankara'da ordunun dağılması

`kr.ankara_kuvvetler` · güven **B** · TTK tam metin okundu · tarih kesinliği: gun

Savaş Ankara'nın kuzeydoğusunda Çubuk ovasında yapıldı; Kara Tatarlar ve eski beylik askerleri Timur tarafına geçti. Savaşta Anadolu sipahileri eski beylerinin tarafına geçti; yalnız yeniçeriler ve Sırp yardımcı kuvvetleri dayandı. Ankara'da Rumeli beylerbeyi Firuz Paşa, Anadolu beylerbeyi Sarı Timurtaş Paşa idi; Firuz Paşa esir düşüp sonradan öldürüldü; Kara Timurtaş Paşa savaşta yoktu.

- **TTK kaynağı:** `TTK-UZUNCARSILI-OT1` — OT I, s. 301-315 (aktaran: `TTK-BELLETEN-WITTEK-1943`); `TTK-SAMI-ZAFERNAME` — Şâmî, *Zafernâme* (Lugal), s. 297, 299, 303 (aktaran: `TTK-BELLETEN-WITTEK-1943`); `TTK-NESRI` — Neşrî (Unat–Köymen) I, s. 343-361 (aktaran: `TTK-BELLETEN-WITTEK-1943`); `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 570; `TTK-BELLETEN-UZUNCARSILI-1957A` — Uzunçarşılı, Belleten XXI/81 (1957), s. 176
- Tamamlayıcı: `TDV-DIGER` — Halaçoğlu, DİA "Ankara Savaşı": Timur 160.000
- Not: Sayılar tek madde üzerinden; oyunda kesin sayı gibi sunulmamalı.

#### 28 Temmuz 1402 — Bayezid ve şehzadeler esir düşer

`kr.ankara_esirler` · güven **B** · TTK tam metin okundu · tarih kesinliği: gun

Savaşta I. Bayezid ile oğulları Musa ve Mustafa esir düştü. Musa ve Mustafa Çelebi, Bayezid'le birlikte Timur'a esir düştü; Musa esaret boyunca babasının yanındaydı.

- **TTK kaynağı:** `TTK-BELLETEN-KESKIN-2014` — Keskin, Belleten LXXVIII/283, s. 894 (dn. 17: Enverî; `TTK-BELGELER-AKA` — Aka, *Belgeler* XI/15) (aktaran: `TTK-BELLETEN-KESKIN-2014`); `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 575; `TTK-BELLETEN-UZUNCARSILI-1941` — Uzunçarşılı, Belleten V/20, s. 569
- Tamamlayıcı: `TDV-MEHMED1` — İnalcık, DİA "Mehmed I" (Mustafa 804'te esir alınıp Semerkant'a götürüldü — Enverî s. 90; `TDV-DIGER` — Başar, DİA "Mustafa Çelebi, Düzme"
- **Kaynaklar farklı anlatıyor:**
  - APZ, Neşrî (aktaran: Başar, DİA "Mustafa Çelebi") → Mustafa savaşta kayboldu (`BIRINCIL-AKTARIM`, `TTK-NESRI`, `TDV-DIGER`)
  - Şükrullah, Enverî (aktaran: Başar) → esir düştü, muhtemelen Semerkant'a götürüldü (`BIRINCIL-AKTARIM`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1402-07-28 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: Yıldırım Bayezid, Musa Çelebi, Mustafa Çelebi
- Not: Mustafa'nın akıbeti kaynaklarda ihtilaflı; Musa'nın esareti üzerinde ayrılık görmedim.


### Oyun dönemi (1402-1413)

#### 28 Temmuz 1402 – Ağustos 1402 — Şehzadeler savaş alanından kaçar

`kr.sehzadelerin_kacisi` · güven **A** · TTK tam metin okundu · tarih kesinliği: aralik

Süleyman Bursa yönüne, İsa Balıkesir (Karesi) tarafına, Mehmed Amasya yönüne çekildi. Çandarlı Ali Paşa, Emir Süleyman'ı, yeniçeri ağası Hasan'ı ve subaşı İnebey'i alarak Bursa → İznik → Gemlik (deniz) → Anadoluhisarı yoluyla, imparatorla anlaşma sonrası Rumeli'ye/Edirne'ye geçirdi.

- **TTK kaynağı:** `TTK-BELLETEN-KESKIN-2014` — Keskin, Belleten LXXVIII/283, s. 894; `TTK-UZUNCARSILI-OT1` — OT I, s. 320-321 (aktaran: `TTK-BELLETEN-KESKIN-2014`); `TTK-BELLETEN-UZUNCARSILI-1941` — Uzunçarşılı, Belleten V/20 (1941), s. 568–569; `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 572
- Tamamlayıcı: `TDV-FETRET` — Başar, DİA "Fetret Devri"; `TDV-ISA` — Aykut, DİA "Îsâ Çelebi" (İsa Balıkesir dolaylarında gizlendi); `TDV-DIGER` — DİA "Amasya"
- Kişiler: Emir Süleyman, İsa Çelebi, Çelebi Mehmed, Çandarlı Ali Paşa
- Not: OT I sayfa numaraları baskıya göre değişir; Keskin 2011 baskısını, Kılıç 1988 baskısını kullanıyor.

#### 29 Temmuz 1402 – 3 Ağustos 1402 — Süleyman Bursa'dan hazineyi alır

`kr.suleyman_bursada` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Süleyman Bursa'ya uğrayıp taşınabilir hazineyi ve hanedan mensuplarını (Kasım ve Fatma dahil) alarak şehirden ayrıldı.

- **TTK kaynağı:** `TTK-BELLETEN-KESKIN-2014` — Keskin, Belleten LXXVIII/283, s. 895; `TTK-UZUNCARSILI-OT1` — OT I, s. 316 (harem için) (aktaran: `TTK-BELLETEN-KESKIN-2014`)
- Tamamlayıcı: `TDV-FETRET` — Başar, DİA "Fetret Devri" (hazine, arşiv, aile, Kasım ve Fatma)
- Kişiler: Emir Süleyman
- Not: Sagredo'ya göre (aktaran: Elam s. 9) Süleyman Bursa'dan 3 Ağustos'ta kaçtı — Timurlu kuvvetlerin varış günüyle aynı.

#### Ağustos 1402 – 1403 — Mehmed Rum vilayetine çekilir

`kr.mehmed_ruma_cekilir` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Mehmed savaştan sonra Amasya-Tokat bölgesine çekildi ve yolda/bölgede yerel Türkmen beyleriyle çarpıştı.

- **TTK kaynağı:** `TTK-BELLETEN-KESKIN-2014` — Keskin, Belleten LXXVIII/283, s. 894 (Amasya'ya yöneliş); `TTK-UZUNCARSILI-OT1` — OT I, s. 320-321 (aktaran: `TTK-BELLETEN-KESKIN-2014`); `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 572
- Tamamlayıcı: `TDV-MEHMED1` — İnalcık, DİA "Mehmed I" (Kara Devletşah, Kubad-oğlu, Mezid Bey, Taşan ailesi Timur'u tanıdı); `TDV-DIGER` — Günal, DİA "İsfendiyar Bey" (İsfendiyar'ın yeğeni Kara Yahya Mehmed'in yolunu kesmeye çalıştı)
- Kişiler: Çelebi Mehmed
- Not: Bu çarpışmaların tek tek tarihleri BELİRSİZ; anlatı esas olarak *Ahvâl-i Sultan Mehemmed* (Neşrî'deki) geleneğine dayanır. Yüksel, Hüseyin Hüsameddin'in (*Amasya Tarihi*) verdiği ayrıntıların güvenilmez olduğunu belirtir.

#### Ağustos 1402 – Aralık 1402 — Timur Batı Anadolu'da

`kr.timur_guzergahi` · güven **A** · TTK tam metin okundu · tarih kesinliği: aralik

Timur Ankara'dan Sivrihisar ve Seyitgazi üzerinden Kütahya'ya, oradan Denizli, Aydın, Ayasuluk, Tire üzerinden İzmir'e yürüdü.

- **TTK kaynağı:** `TTK-BELLETEN-KESKIN-2014` — Keskin, Belleten LXXVIII/283, s. 896 (Sivrihisar–Seyitgazi–Kütahya, Şâmî'ye dayanarak); `TTK-BELLETEN-ARIKAN-1990` — Arıkan, Belleten LIV/209 (Ayasuluğ üs olarak
- Tamamlayıcı: `TDV-DIGER` — Aka, DİA "Timur" (Kütahya, Denizli, Aydın, Ayasuluk, Tire, İzmir); `BIRINCIL-AKTARIM` — Dukas'a göre 30 gün kaldı
- Kişiler: Timur
- Not: Kütahya'da kalış süresi ve gün tarihleri okuduğum kaynaklarda yok.

#### Ağustos 1402 – Mart 1403 — Timur beylikleri yeniden kurar

`kr.beyliklerin_ihyasi` · güven **A** · TTK tam metin okundu · tarih kesinliği: aralik

Timur, Bayezid'in ilhak ettiği Anadolu beyliklerini eski hanedanlarına geri verdi. Timur, Erzincan'dan Menteşe'ye beylikleri eski sahiplerine geri verdi; Karaman'ı Sivrihisar ve Beypazarı'nı da içerecek biçimde genişletti.

- **TTK kaynağı:** `TTK-UZUNCARSILI-AB` — AB, s. 39-54 (Germiyan), 70-83 (Menteşe), 84-91 (Saruhan), 104-120 (Aydın), 121-147 (Candar) (aktaran: `TTK-BELLETEN-ARIKAN-1990`); `TTK-BELLETEN-ARIKAN-1990` — Arıkan, Belleten LIV/209; `TTK-BELLETEN-EMECEN-1996` — Emecen, Belleten LX/227; `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 571–572 (n. 21)
- Tamamlayıcı: `TDV-DIGER` — DİA "Germiyanoğulları" (II. Yâkub 1399'da Timur'a sığınmıştı, 1402'de geri döndü)
- Kişiler: Timur
- Not: Sivrihisar'ın Karamanoğlu'na verildiği kaydı (Sümer) brief'teki "Sivrihisar" sorusuyla ilgilidir; Süleyman'ın Sivrihisar'ı aldığına dair okuduğum kaynaklarda açık bir kayıt YOK (bkz. kayıt 40).

#### 3 Ağustos 1402 — Timurlu ordusu Bursa'yı yağmalar

`kr.bursa_yagmasi` · güven **B** · TTK tam metin okundu · tarih kesinliği: gun

Timur'un torunu Muhammed Sultan komutasındaki kuvvetler 3 Ağustos 1402'de Bursa'ya girip sarayı ve şehri yağmaladı. Muhammed Sultan komutasındaki Timurlu kuvveti (30.000) savaştan beş gün sonra, 3 Ağustos 1402'de Bursa'ya ulaştı ve saray yağmalandı.

- **TTK kaynağı:** `TTK-BELLETEN-KESKIN-2014` — Keskin, Belleten LXXVIII/283, s. 895-896
- **Kaynaklar farklı anlatıyor:**
  - Gerardo Sagredo (aktaran: Keskin s. 895) → 3 Ağustos 1402 (`TTK-BELLETEN-KESKIN-2014`)
  - Şâmî (aktaran: Keskin) → kuvvetler dördüncü günün seherinde Bursa'ya vardı (gün adı yok) (`TTK-BELLETEN-KESKIN-2014`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1402-08-03 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Not: Komutanlar: Muhammed Sultan, yanında Ebubekir ve Cihanşah (Şâmî, aktaran Keskin). Ganimet (Despina/Olivera dahil) Kütahya'da Timur'a sunuldu (Keskin s. 896).

#### 20 Ağustos 1402 — Süleyman Rumeli'ye geçer

`kr.suleyman_rumeliye_gecer` · güven **B** · TTK, aktarım yoluyla · tarih kesinliği: gun

Süleyman 20 Ağustos 1402'de Gelibolu'ya ulaştı. Tek bir Bizans kısa kroniği, Süleyman'ın Gelibolu'ya kardeşi İsa ("Esebeis") ile birlikte geçtiğini yazar.

- **TTK kaynağı:** `TTK-UZUNCARSILI-OT1` — OT I (sayfa ve içerik doğrulanamadı) (aktaran: `TDV-SULEYMAN`)
- Tamamlayıcı: `TDV-SULEYMAN` — Kayapınar, DİA "Süleyman Çelebi" (Schreiner I, 634; `DENNIS-1967` — Dennis 72-88); `ELAM-2011` — Elam, s. 9 dn. 36 (Schreiner kronik 95 §3'ün Yunanca metni: ayın "κ΄" = 20'si)
- **Kaynaklar farklı anlatıyor:**
  - Elam s. 9 (ana metin) → "29 Ağustos 1402" (kendi dipnotundaki Yunanca alıntı 20'yi gösterdiği için yazım hatası görünüyor) (`ELAM-2011`)
  - Sagredo (aktaran: Elam) → 3 Ağustos'ta Bursa'dan kaçtı, 22 Ağustos'ta haber İstanbul'a ulaştı/İstanbul yakınına geldi, geçiş yeri "Mierete" (`ELAM-2011`)
  - Başar ve Aktepe (DİA) → Bursa–Gemlik–gemiyle Güzelcehisar (Anadoluhisarı)–Bizans'la anlaşma–Rumeli (`TDV-DIGER`)
  - Gökbilgin (aktaran: Elam) → Anadoluhisarı üzerinden (`ELAM-2011`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1402-08-20 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: Emir Süleyman
- Not: İki güzergâh anlatısı var (Gelibolu'dan geçiş / Boğaz'dan Anadoluhisarı üzerinden); kaynaklar bunları uzlaştırmıyor. Brief'teki "20 Ağustos 1402 Gelibolu" DOĞRU (Dennis ve Kayapınar'a göre). Kendi hesabım: 20 Ağustos 1402 = 20 Muharrem 805.

#### Eylül 1402 – Kasım 1402 — Süleyman'ın Rumeli diplomasisi

`kr.suleyman_rumeli_diplomasisi` · güven **C** · **TTK kaynağı doğrulanamadı** · tarih kesinliği: aralik

Süleyman 4 Eylül 1402'den önce Bizans'a barış teklif etti, 20 Eylül 1402'de teklifini yineledi, Ekim 1402'de Niğbolu'da Mircea ile anlaştı.

- **TTK kaynağı doğrulanamadı.**
- Tamamlayıcı: `TDV-SULEYMAN` — Kayapınar, DİA "Süleyman Çelebi" (4 Eylül 1402 "tarihinden önce" barış teklifi
- Kişiler: Emir Süleyman
- Not: TTK kaynağı doğrulanamadı. BRIEF DÜZELTME: "4 Eylül 1402 Süleyman Bizans'a donanma, Gelibolu ve toprak karşılığı barış teklif eder" — okuduğum kaynak teklifin 4 Eylül'DEN ÖNCE yapıldığını söyler (4 Eylül terminus ante quem); teklifin içeriği (donanma, Gelibolu, toprak) okuduğum hiçbir metinde bu tarihle birlikte geçmiyor: DOĞRULANAMADI.

#### Kasım 1402 – Ocak 1403 — İsa Bursa'ya yerleşir

`kr.isa_bursaya_yerlesir` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

İsa, Timur henüz Anadolu'dayken (İzmir kuşatması sıralarında) Bursa'yı ele geçirdi. İsa, Timur henüz Anadolu'dayken, Timurluların yerleştirdiği Savcı oğlunu çıkararak Bursa'yı ele geçirdi.

- **TTK kaynağı:** `TTK-UZUNCARSILI-OT1` — OT I, s. 330 (aktaran: `TTK-BELLETEN-KESKIN-2014`); `TTK-BELLETEN-KESKIN-2014` — Keskin, Belleten LXXVIII/283, s. 901; `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 574
- Tamamlayıcı: `TDV-FETRET` — Başar, DİA "Fetret Devri" (Timur İzmir'deyken); `TDV-ISA` — Aykut, DİA "Îsâ Çelebi" (Kasım 1402'de Boğaz'ın Asya yakası ve Güney Marmara denetiminde
- **Kaynaklar farklı anlatıyor:**
  - Sagredo (aktaran: Keskin s. 901) → Timurlular Bursa'yı Bayezid'in kör kardeşinin oğluna bıraktı (`TTK-BELLETEN-KESKIN-2014`)
  - Yezdî (aktaran: Keskin) → Timur'un yarlığı İsa'yı Bursa'da tanıdı (`TTK-BELLETEN-KESKIN-2014`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1402-11..1403-01 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: İsa Çelebi
- Not: Brief'teki "Kış 1402–03 İsa Bursa'yı ele geçirir" kabul edilebilir; kesin ay belirsiz. Venedik Senatosu 24 Mart 1403'te Süleyman'a ve "Turchia"daki İsa'ya elçi kararı aldı; Pera 19 Mart 1403'te İsa'ya giden elçiye ödeme yaptı (Kayapınar, DİA — Zachariadou 283-284).

#### Aralık 1402 – 5 Ocak 1403 — Timur İzmir'i alır

`kr.izmirin_alinmasi` · güven **B** · TTK, aktarım yoluyla · tarih kesinliği: aralik

Timur, Rodos Şövalyelerinin elindeki (aşağı/sahil) İzmir kalesini Aralık 1402'de aldı.

- **TTK kaynağı:** `TTK-AKA-TIMUR` — İ. Aka, *Timur ve Devleti* (içerik görülemedi) (aktaran: `TDV-ISA`)
- Tamamlayıcı: `TDV-ISA` — Aykut, DİA "Îsâ Çelebi"; `TDV-MEHMED1` — İnalcık, DİA "Mehmed I"; `TDV-DIGER` — DİA "İzmir" (Aralık 1402)
- **Kaynaklar farklı anlatıyor:**
  - Aykut → İzmir'in alınışı 20 Cemâziyelevvel 805 / 16 Aralık 1402 (`TDV-ISA`)
  - İnalcık → kuşatma 6 Cemâziyelevvel–10 Cemâziyelâhir 805 / 2 Aralık 1402–5 Ocak 1403 (`TDV-MEHMED1`)
  - DİA "İzmir" → Aralık 1402 (`TDV-DIGER`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1402-12..1403-01-05 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: Timur
- Not: İnalcık'ın aralığı Timur'un İzmir önünde kalış süresini, Aykut'unki kalenin düşüşünü gösteriyor olabilir; kaynaklar bunu açıkça ayırmıyor. Kendi hesabım: 16 Aralık 1402 = 20 Cemâziyelevvel 805 (Aykut'la uyumlu).

#### Aralık 1402 – Ocak 1403 — Timur şehzadeleri tanır

`kr.timur_yarliklari` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Timur, şehzadelerden kendisine tâbi olmalarını isteyip Süleyman'a Rumeli, İsa'ya Karesi/Bursa için yarlık verdi; Mehmed'i de Amasya'da tanımak durumunda kaldı. Timur; Süleyman, İsa ve Mehmed'i bulundukları yerde yarlığla hükümdar tanıdı; Süleyman ve İsa al-damgalı yarlığ aldı, Mehmed Timur adına sikke kestirdi.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 572 (Mehmed'in Amasya'da tanınması ve Timur adına sikke); `TTK-BELLETEN-KESKIN-2014` — Keskin, Belleten LXXVIII/283, s. 901 (Yezdî: Timur'un yarlığı İsa'yı Bursa'da tanıdı); `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar, Belleten s. 797 (Kastritsis s. 44-50: Timur'un şehzadelere siyaseti); `TTK-BELLETEN-UZUNCARSILI-1941` — Uzunçarşılı, Belleten V/20, s. 560 (n. 15), 569; `TTK-BELLETEN-UZUNCARSILI-1975` — Belleten XXXIX/156, s. 661
- Tamamlayıcı: `TDV-MEHMED1` — İnalcık, DİA "Mehmed I" (İzmir kuşatması sırasında Süleyman'a Boğazlar ötesi için yarlık — Şerefeddin Yezdî 424; `TDV-SULEYMAN` — Kayapınar, DİA "Süleyman Çelebi" (Rumeli yarlığı İzmir kuşatması sırasında — Şerefeddin 417-431); `TDV-ISA` — Aykut, DİA "Îsâ Çelebi" (İsa elçisi Kutbüddin İznikî ile Karesi'yi, menşurla Bursa'yı aldı; `ZACHARIADOU-1983` — Ocak 1403'te hükümdar olarak tanındı — Zachariadou 284-285)
- Kişiler: Timur, Çelebi Mehmed, İsa Çelebi, Emir Süleyman
- Not: BRIEF DÜZELTME: "16 Aralık 1402 İsa, Timur'a tâbi olarak Karesi valisi" — 16 Aralık 1402 Aykut'ta İsa'nın tayin günü değil, İZMİR'İN ALINIŞ tarihidir; İsa elçisini "bundan hemen sonra" göndermiştir. Doğru ifade: "16 Aralık 1402'den hemen sonra". Kesin gün belirsiz.

#### Ocak 1403 – Şubat 1403 — 1403 Antlaşması (Gelibolu)

`kr.gelibolu_antlasmasi` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Süleyman ile Hıristiyan birliği arasındaki antlaşma Gelibolu'da Ocak veya Şubat 1403'te akdedildi. Antlaşmanın tarafları Süleyman ile Bizans (ortak imparator VII. Ioannes), Venedik, Ceneviz (Sakız dahil), Rodos Şövalyeleri ve Naksos Dükü'dür. Emir Süleyman 1403'te Selânik, Tesalya, İstanbul çevresi, Karadeniz kıyıları ve bazı adaları Bizans'a bıraktı; Venedik de kazanımlar elde etti.

- **TTK kaynağı:** `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar, Belleten (Kastritsis tanıtması), s. 797 ("1403 Anlaşması ve Rumeli'de Emir Süleyman", Kastritsis s. 50-59 — tarih ayrıntısı yok); `TTK-UZUNCARSILI-OT1` — OT I (görülemedi) (aktaran: `TTK-BELLETEN-KAYAPINAR-2009`); `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 573; `TTK-BELLETEN-DELILBASI-1976` — Delilbaşı, Belleten XL/160, s. 573, 576
- Tamamlayıcı: `TDV-SULEYMAN` — Kayapınar, DİA "Süleyman Çelebi" (Ocak veya Şubat 1403); `TDV-FETRET` — Başar, DİA "Fetret Devri" (Şubat 1403); `MOLLAOGLU-2009` — Mollaoğlu, DTCFD 49/2 (Ocak/Şubat 1403); `DENNIS-1967` — Mollaoğlu, dn. (Dennis 153-166; `ZACHARIADOU-1983` — Zachariadou 270-271, 274-283; `KASTRITSIS-2007` — Kastritsis 50-59)
- **Kaynaklar farklı anlatıyor:**
  - Dennis, Kayapınar, Mollaoğlu → Ocak veya Şubat 1403 (`DENNIS-1967`, `TTK-BELLETEN-KAYAPINAR-2009`, `MOLLAOGLU-2009`)
  - eski literatür (Dennis'in reddettiği) → 3 Haziran 1403 (`DENNIS-1967`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1403-01..1403-02 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: Emir Süleyman, VII. İoannes Palaiologos
- Not: Brief'teki "Ocak–Şubat 1403" DOĞRU. Müzakereler Dennis'e göre yaklaşık üç buçuk ay sürdü; Venedik temsilcisi Pietro Zeno (Andros beyi) ve Marco Grimani, Ceneviz temsilcisi Châteaumorand (11 Ocak 1403'te atandı).

#### Ocak 1403 – Şubat 1403 — 1403 Antlaşması'nın hükümleri

`kr.gelibolu_hukumleri` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Süleyman Selânik ve çevresini, Marmara-Karadeniz kıyı şeridini ve bazı adaları Bizans'a bıraktı, haraçları kaldırdı ve gemilerinin Boğazlar'dan izinsiz çıkmamasını kabul etti. Antlaşma metninde Süleyman, Bizans imparatoruna "babam" diye hitap eder ve kendisi "sultan" olarak anılır. Selânik 1387–1389 ve 1394–1402 arasında Türk idaresindeydi; 1403'te Süleyman Çelebi tarafından Bizans'a geri verildi; 1403–1408'de VII. İoannes yönetti.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 574 (Süleyman Sultan unvanını kullanmaktan kaçındı); `TTK-BELLETEN-DELILBASI-1976` — Delilbaşı, Belleten XL/160, s. 573, 576
- **Kaynaklar farklı anlatıyor:**
  - Başar (DİA "Fetret Devri") → Kartal, Pendik, Gebze, bazı adalar, Misivri'ye kadar Karadeniz kıyısı, Selânik ve Tesalya (`TDV-FETRET`)
  - Dukas (aktaran: Elam s. 12) → Selânik, Strymon'dan Zetounion'a kadar, Mora, Panidos'tan Hieron Stomion'a ve Varna'ya kadar kıyı (`ELAM-2011`)
  - Dennis metni → Tesalya, Mora ve Varna geçmez (`DENNIS-1967`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1403-01..1403-02 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: Emir Süleyman
- Not: En güvenilir liste antlaşma metnidir (Dennis Ek I). Selânik akropolünden Osmanlıların çıkışı 17 Haziran 1403 (Symeon; aktaran: Kayapınar, DİA).

#### 1403 — Kasım ve Fatma Bizans'a rehin verilir

`kr.rehineler` · güven **B** · TTK tam metin okundu · tarih kesinliği: yil

Süleyman kardeşi Kasım'ı ve kız kardeşi Fatma'yı Bizans'a rehin bıraktı; ancak bunun zamanı kaynağa göre değişir. Süleyman, bir erkek ve bir kız kardeşini (Uzunçarşılı'ya göre Kasım ve Fatma) Bizans'a rehin verdi.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 573; `TTK-BELLETEN-UZUNCARSILI-1953` — Uzunçarşılı, Belleten XVII/68 (1953), s. 519–523 (n. 7)
- Tamamlayıcı: `TDV-FETRET` — Başar, DİA "Fetret Devri"; `TDV-MEHMED1` — İnalcık, DİA "Mehmed I"; `TDV-SULEYMAN` — Kayapınar, DİA "Süleyman Çelebi"; `KILIC-2012` — Kılıç, s. 288-289; `ELAM-2011` — Elam, s. 12
- **Kaynaklar farklı anlatıyor:**
  - Dukas (aktaran: Elam) → antlaşmayla küçük bir erkek kardeş ve Fatma Hatun rehin verildi (`ELAM-2011`)
  - İnalcık → Süleyman 1403'te Anadolu'ya geçip Mehmed üzerine yürümeye karar verdiğinde (`TDV-MEHMED1`)
  - Kayapınar → 1404 ikinci yarısı–1405 yazı arasında Rumeli'ye dönerken (`TTK-BELLETEN-KAYAPINAR-2009`)
  - Oruç/APZ/Anonim (aktaran: Kılıç) → Musa'yı Bursa'dan kaçırıp Rumeli'ye dönerken (h. 805 (`BIRINCIL-AKTARIM`, `KILIC-2012`)
  - antlaşma metni (Dennis) → rehine maddesi YOK (`DENNIS-1967`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1403 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: Kasım Çelebi, Fatma Hatun
- Not: Rehinelerin varlığı sağlam, zamanı ihtilaflı. Oyun bunu "Gelibolu Antlaşması maddesi" olarak sunmamalı (metinde yok); "1403 dolayında" denmeli.

#### 1403 — Sırbistan: Stefan Lazarević ve Belgrad

`kr.stefan_belgrad` · güven **C** · TTK tam metin okundu · tarih kesinliği: yil

Stefan Lazarević 1403'te Belgrad'ı Macarlardan alıp merkezini buraya taşıdı. Ankara'dan sonra Vuk, Süleyman'ın askeriyle Stefan Lazarević'e karşı ayaklandı; Stefan Ragusa üzerinden ülkesine döndü.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 573
- Tamamlayıcı: `TDV-DIGER` — DİA "Belgrad" (1403'te şehri Macarlardan aldı, merkezi Kruševac'tan buraya taşıdı)
- Kişiler: Stefan Lazarević, Vuk Lazarević
- Not: Brief'teki "1403 Belgrad'ı başkent yapar" DİA ile uyumlu, ama tek kaynak; TTK kaynağı bulunamadı. "Aldı" ifadesinin fetih mi tahsis mi olduğu DİA'da açık değil.

#### 1403 — Timur Anadolu'dan ayrılır

`kr.timur_ayrilir` · güven **A** · TTK tam metin okundu · tarih kesinliği: yil

Timur, Bayezid'in ölümünden kısa süre sonra Anadolu'dan çekildi ve Şubat 1405'te öldü.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 572; `TTK-BELLETEN-BASTAV-2004` — Baştav, Belleten LXVIII/251, s. 73 (1405); `TTK-BELGELER-AKA` — Aka, Belgeler XI/15, s. 3 (1405) (aktaran: `TTK-BELLETEN-WITTEK-1943`)
- Kişiler: Timur
- Not: Brief'teki "Şubat 1405" doğrulandı (gün TTK metinlerinde görülmedi). Aka s. 2–3: Timur 16 Kasım 1403'te Beylekan'da, 1403/04 kışı Karabağ'da.

#### 1403 – 1405 — Cüneyd Aydın-ili'ne hâkim olur

`kr.cuneyd_aydin` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

İzmiroğlu Cüneyd, Timur'un Aydın-ili'ni verdiği Aydınoğullarından İzmir ve Ayasuluk'u aldı, Süleyman'a bağlandı, 1405'te ise ondan yüz çevirdi.

- **TTK kaynağı:** `TTK-BELLETEN-ARIKAN-1990` — Arıkan, Belleten LIV/209 (Cüneyd İzmir'i, ardından 1404'te Ayasuluğ'u aldı; `TTK-UZUNCARSILI-AB` — AB, s. 115-118 (aktaran: `TTK-BELLETEN-ARIKAN-1990`)
- Tamamlayıcı: `TDV-DIGER` — Emecen, DİA "Cüneyd Bey" (Cüneyd ve Kara Hasan İzmir ve Ayasuluk'u ele geçirdi, Süleyman'a bağlılık bildirdi
- **Kaynaklar farklı anlatıyor:**
  - Arıkan (Belleten) → II. Umur 1405'te öldü (`TTK-BELLETEN-ARIKAN-1990`)
  - Emecen (DİA) → 1405-06 kışında (`TDV-DIGER`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1403..1405 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: İzmiroğlu Cüneyd Bey
- Not: Cüneyd'in Süleyman'a nihai itaatinin (Süleyman'ın Ayasuluk seferi) tarihi okuduğum kaynaklarda açık değil; 1405 sonu–1406 olarak anlaşılıyor, kesin değil.

#### 1403 – 1411 — Şehzadelerin sikke ve unvanları

`kr.sikke_unvanlar` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Emîr Süleyman'ın ilk sikkeleri 806 tarihlidir ve tuğrası "Emîr Süleyman b. Bâyezîd"dir; Mehmed 806'da Bursa'da Timur'un adıyla birlikte kendi adını taşıyan sikke bastırmıştır; Musa'nın sikkeleri 813 tarihli ve "Mûsâ b. Bâyezîd" ibarelidir. Kardeşler içinde yalnız Mehmed Sultan unvanını kullandı (en geç 1407 tarihli sikke); atabeyi Arnavut asıllı Bayezid Paşa idi.

- **TTK kaynağı:** `TTK-BELLETEN-UNVER-1947` — Ünver, Belleten XI/42, s. 339 (Uzunçarşılı'ya göre tuğralı ilk sikke Emîr Süleyman'ın 806 tarihli sikkesi; `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 572 ve dn. 22 (Mehmed ilk sikkelerini Timur'un adıyla bastırdı), s. 574 (Süleyman Sultan unvanından kaçındı); `TTK-BELLETEN-UZUNCARSILI-1939` — Uzunçarşılı, Belleten III/11–12, s. 390 (n. 1: Bayezid Paşa, Hacı İvaz Paşa, Sofu Bayezid, Bicaroğlu Hamza Bey Amasya–Tokat çevresinden)
- Tamamlayıcı: `TDV-DIGER` — Tekin, DİA "Sikke" (Emîr Süleyman'ın ilk sikkeleri 806
- **Kaynaklar farklı anlatıyor:**
  - Tekin (DİA) → 806'yı "(1403)" diye verir (`TDV-DIGER`)
  - Ünver (Belleten) → 806 (1403-1404) (`TTK-BELLETEN-UNVER-1947`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1403..1411 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Not: BRIEF: (i) "Mehmed'in sikkesinde Timur adı" DOĞRU (Wittek/Belleten; Çalık). (ii) "Süleyman: Emir Süleyman b. Bayezid" DOĞRU (Ünver/Belleten; Tekin). (iii) "Musa: Musa b. Bayezid" DOĞRU (Tekin), ama Musa'nın sikkeleri 813 (1410-11) tarihlidir, 1402-1405 dönemine ait değildir. (iv) "Yalnızca Mehmed'in sikkelerinde sultan unvanı" DOĞRULANAMADI: okuduğum kaynaklarda Mehmed'in bu dönem sikkesindeki ibare "Muhammed ibn Bayezıd"dir, "sultan" kelimesi aktarılmıyor; Wittek yalnız Süleyman'ın bu unvandan kaçındığını söyler. (v) "İsa'ya ait sikke bilinmiyor": DİA "Sikke" İsa'ya sikke atfetmez (sessizlikten çıkarım); buna karşılık Aykut Mehmed'in Bursa'da "hutbe ve sikke" sahibi olduğunu yazar, İsa için böyle bir kayıt vermez. Kesin "yoktur" denemez; "okunan kaynaklarda geçmiyor" denmeli.

#### Mart 1403 — Bayezid'in ölüm sebebi

`kr.bayezid_olum_sebebi` · güven **B** · TTK tam metin okundu · tarih kesinliği: ay

Bayezid'in ölüm sebebi ihtilaflıdır: intihar (zehir) veya hastalık. Köprülü'ye göre demir kafes tarihîdir ve Bayezid yüzüğündeki zehirle intihar etmiştir.

- **TTK kaynağı:** `TTK-BELLETEN-KOPRULU-1937` — Köprülü, Belleten I/2 (1937), s. 591-603; `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 571; `TTK-BELLETEN-KESKIN-2014` — Keskin, Belleten LXXVIII/283, s. 899
- **Kaynaklar farklı anlatıyor:**
  - Köprülü (Belleten, iki makale) → demir kafes ve yüzüğündeki zehirle intihar kesindir (`TTK-BELLETEN-KOPRULU-1943`)
  - Wittek (Belleten) → kendi hayatına son verdi (`TTK-BELLETEN-WITTEK-1943`)
  - aktaran: Köprülü 1943) → intiharı reddeder (`TTK-BELLETEN-KOPRULU-1943`)
  - kaynak dökümü (aktaran: Köprülü 1943): APZ, Neşrî, Anonim Tevârih → intihar (`TTK-BELLETEN-KOPRULU-1943`, `TTK-NESRI`)
  - Şükrullah, Enverî, Karamânî Mehmed Paşa, Behiştî (hummâ-yı muhrıka), İbn Arabşah → tabiî ölüm (`BIRINCIL-AKTARIM`)
  - Dukas → kendini zehirlediği söylentisi (`BIRINCIL-AKTARIM`)
  - Keskin → kimi tarihçilere göre zehir, kimine göre hastalık (`TTK-BELLETEN-KESKIN-2014`)
- **Oyundaki varsayılan:** Oyun ölüm sebebi için tek anlatım seçmez: olay metni "esarette öldü" der, intihar ve hastalık anlatımlarını ipucunda verir.
- Not: Oyun metninde kesin sebep verilmemeli. APZ'nin ravisi: Bayezid'in yanında ölümüne kadar bulunan bir solak (Köprülü 1943).

#### Mart 1403 – 1406 — Bayezid'in defni ve Bursa'ya nakli

`kr.bayezid_defni` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Bayezid önce Akşehir'de Mahmud Hayrânî türbesine geçici olarak defnedildi; naaşı sonra Bursa'ya götürüldü.

- **TTK kaynağı:** `TTK-BELLETEN-KESKIN-2014` — Keskin, Belleten LXXVIII/283, s. 899, 901; `TTK-UZUNCARSILI-OT1` — OT I, s. 320-321 (aktaran: `TTK-BELLETEN-KESKIN-2014`)
- Tamamlayıcı: `KILIC-2012` — Kılıç, s. 291; `TDV-DIGER` — DİA "Yıldırım Külliyesi" (türbe kitabesi: 809/1406'da Bayezid'in oğlu Süleyman yaptırdı)
- **Kaynaklar farklı anlatıyor:**
  - Yezdî (aktaran: Keskin, Kılıç) → naaşı Bursa'ya Musa götürdü (Timur'un izniyle) (`TTK-BELLETEN-KESKIN-2014`, `KILIC-2012`)
  - Neşrî/Ahvâl (aktaran: Kılıç, Keskin s. 901) → naaş Germiyanoğlu Yâkub'da kaldı, Mehmed alıp Musa ile birlikte Bursa'ya getirdi ve defnetti (1403) (`TTK-NESRI`, `KILIC-2012`, `TTK-BELLETEN-KESKIN-2014`)
  - türbe kitabesi (DİA) → türbeyi 809/1406'da Süleyman yaptırdı (`TDV-DIGER`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1403-03..1406 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Not: Naaşı kimin getirdiği (Musa mı Mehmed mi) ve türbeyi kimin yaptırdığı (Süleyman, 1406) ayrı sorulardır; defin 1403, türbe inşası 1406 olabilir — kaynaklar bunu açıkça uzlaştırmıyor.

#### Mart 1403 – Mayıs 1403 — Musa serbest kalır; "Musa Bursa'da" anlatısı

`kr.musa_serbest` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Musa'nın esaretten kurtuluşu ve Bursa'da hüküm sürüp sürmediği konusunda iki ayrı anlatı vardır.

- **TTK kaynağı:** `TTK-UZUNCARSILI-OT1` — OT I, s. 330 ve dn. 2 (aktaran: `TTK-BELLETEN-KESKIN-2014`); `TTK-BELLETEN-KESKIN-2014` — Keskin, Belleten LXXVIII/283, s. 899 (Yezdî); `TTK-NESRI` — Neşrî (Unat–Köymen), s. 364-365 ve II, 429 (aktaran: `TTK-BELLETEN-KESKIN-2014`)
- Tamamlayıcı: `KILIC-2012` — Kılıç, s. 286-294; `TDV-FETRET` — Başar, DİA "Mûsâ Çelebi" ve "Fetret Devri"
- **Kaynaklar farklı anlatıyor:**
  - Kılıç s. 291) → Timur, Bayezid'in ölümünden sonra Musa'yı hil'at, kemer, kılıç vererek serbest bıraktı, Bursa'yı ve babasının naaşını ona verdi (`KILIC-2012`)
  - APZ, Oruç, Anonim (aktaran: Kılıç s. 288-289) → Musa ile İsa Karesi'de birbirini kovaladı, Musa İsa'yı uzaklaştırıp Bursa'da oturdu, sonra Süleyman gelince Karaman'a kaçtı (h. 805 (`BIRINCIL-AKTARIM`, `KILIC-2012`)
  - Musa 1403'ten sonra Mehmed'in yanında. Ek: Neşrî nüsha farkı (Kılıç s. 290) → bir nüshada "Mûsâ kaçub Karaman'a", Unat–Köymen neşrinde (s. 364-365) "Îsa kaçub" (`TTK-NESRI`)
  - Enverî → Musa Menteşe'ye (`BIRINCIL-AKTARIM`)
  - İbn Arabşah → Musa Amasya'da Mehmed'e (`BIRINCIL-AKTARIM`)
- **Oyundaki varsayılan:** Oyunda Musa, Germiyan'da emanet şehzade olarak başlar; Bursa anlatısı oynanabilir bir olay zinciridir. Uzunçarşılı'nın bu anlatıya "şüphelidir" kaydı düştüğü aktarılır.
- Kişiler: Musa Çelebi
- Not: Brief'teki "Musa iki anlatım" DOĞRU. Kılıç'ın sonucu: Musa'nın 1403'te "sultan" olduğu iddiası kaynaklarca desteklenmiyor. Aykut (DİA) ara bir versiyon verir: Musa Timur'un "al damgalı yarlığ"ıyla gelince İsa çekildi, Timur ayrılınca (1403 baharı) Bursa'yı geri aldı.

#### Mart 1403 – Mayıs 1403 — Mehmed'in Germiyan ittifakı

`kr.mehmed_germiyan` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Mehmed 1403 baharında Germiyanoğlu Yâkub'la anlaşıp Bursa üzerine yürüdü ve Domaniç/Ermeni Beli geçidinde İsa'nın kuvvetini (Sarı Timurtaş Paşa) yendi.

- **TTK kaynağı:** `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar, Belleten s. 797 (Kastritsis s. 81-89 "Ulubad'da Yığınak: Mehmed'in Germiyan ile ittifakı"); `TTK-UZUNCARSILI-OT1` — OT I, s. 325-337 (aktaran: `TTK-BELLETEN-KAYAPINAR-2009`)
- Tamamlayıcı: `TDV-ISA` — Aykut, DİA "Îsâ Çelebi" (İsa Ermenidağı ve Domaniç geçitlerini tuttu; `KILIC-2012` — Kılıç, s. 292 (Mehmed–Yâkub sevgendnâmesi — Ş. Tekin; `KASTRITSIS-2007` — Kastritsis 86); `TDV-FETRET` — Başar, DİA "Fetret Devri" (Mehmed paylaşım teklif etti)
- Kişiler: Çelebi Mehmed, Germiyanoğlu II. Yakub Bey
- Not: "Ermeni Beli" çarpışmasının gün tarihi hiçbir kaynakta yok. Brief'teki "Mart–Mayıs 1403 Ermeni-beli ve Ulubat" Kastritsis'in aralığıyla (9 Mart–18 Mayıs 1403) uyumludur; aralık terminus'lardan çıkarılmış bir tahmindir, kesin tarih değil.

#### 9 Mart 1403 — Yıldırım Bayezid'in ölümü

`kr.bayezid_olumu` · güven **B** · TTK tam metin okundu · tarih kesinliği: gun

I. Bayezid Mart 1403 başında Akşehir'de esarette öldü. Yıldırım Bayezid, esarette Akşehir'de 14 Şaban 805 / 9 Mart 1403'te öldü.

- **TTK kaynağı:** `TTK-BELLETEN-KESKIN-2014` — Keskin, Belleten LXXVIII/283, s. 899 (9 Mart 1403); `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 571 (Mart 1403); `TTK-UZUNCARSILI-OT1` — OT I (Uzunçarşılı'nın verdiği gün görülemedi) (aktaran: `TTK-BELLETEN-KESKIN-2014`); `TTK-BELLETEN-BASTAV-1957` — Baştav, Belleten XXI/81, s. 155 → "1403 baharında Akşehir'de"; `TTK-BELLETEN-KOPRULU-1937` — Köprülü, Belleten I/2, s. 593 → Akşehir; `TTK-BELGELER-AKA` — Aka, Belgeler XI/15, s. 2 → Muhammed Sultan 18 Şaban 805 (13 Mart 1403) Pazartesi, Bayezid'den 4 gün sonra Karahisar'da öldü (aktaran: `TTK-BELLETEN-KESKIN-2014`)
- Tamamlayıcı: `TDV-MEHMED1` — İnalcık, DİA "Bayezid I" (8 Mart 1403, Akşehir); `TDV-DIGER` — Aka, DİA "Timur" (Mart 1403; `KILIC-2012` — Kılıç, s. 292 (Schreiner'e göre en geç 9 Mart 1403)
- **Kaynaklar farklı anlatıyor:**
  - İnalcık (DİA) → 8 Mart 1403 (`TDV-MEHMED1`)
  - Keskin (Belleten), Schreiner/Kastritsis (aktaran: Kılıç, Kayapınar) → 9 Mart 1403 (`TTK-BELLETEN-KESKIN-2014`, `KASTRITSIS-2007`, `TTK-BELLETEN-KAYAPINAR-2009`)
  - Wittek, Aka → yalnız "Mart 1403" (`TTK-BELLETEN-WITTEK-1943`)
- **Oyundaki varsayılan:** 9 Mart 1403, Akşehir (Belleten'deki tarih). TDV'deki 8 Mart farklı anlatım olarak gösterilir.
- Kişiler: Yıldırım Bayezid
- Not: BRIEF: "8 Mart 1403" tek tarih olarak verilmemeli; TTK yayını (Belleten, Keskin) 9 Mart der. Varsayılan (TTK): 9 Mart 1403; alternatif: 8 Mart (İnalcık). Kendi hesabım: 8 Mart 1403 = Perşembe = 13 Şâban 805; 9 Mart = Cuma = 14 Şâban 805 — fark, hicrî günün akşamdan başlamasıyla açıklanabilir (bu benim yorumum, kaynak değil).

#### 9 Mart 1403 – 18 Mayıs 1403 — Ulubat Savaşı

`kr.ulubat` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Mehmed, Ulubat'ta İsa'yı yendi; İsa Yalova üzerinden İstanbul'a kaçtı. Mehmed, İsa'yı yenip Bursa'yı aldı; babasının naaşını ve Musa'yı Bursa'ya getirtti.

- **TTK kaynağı:** `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar, Belleten s. 797 (Kastritsis s. 89-92: "Ulubad Savaşı (9 Mart–18 Mayıs 1403)"); `TTK-UZUNCARSILI-OT1` — OT I, s. 325-337 (aktaran: `TTK-BELLETEN-KAYAPINAR-2009`); `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 574-575; `TTK-BELLETEN-KESKIN-2014` — Keskin, Belleten LXXVIII/283, s. 901
- Tamamlayıcı: `TDV-ISA` — Aykut, DİA "Îsâ Çelebi" (Yalakâbâd/Yalova üzerinden İstanbul); `TDV-FETRET` — Başar, DİA "Fetret Devri"; `KILIC-2012` — Kılıç, s. 294; `ELAM-2011` — Elam, s. 10 (Schreiner kr. 12 §12: babalarının ölümünden sonra İsa ile "Kyritzes" savaştı, 5000 ölü; `KASTRITSIS-2007` — Kastritsis, The Sons of Bayezid (2007) — yalnız Belleten tanıtması üzerinden.
- **Kaynaklar farklı anlatıyor:**
  - Ahvâl/Neşrî geleneği → İsa'yı yenen Mehmed (`BIRINCIL-AKTARIM`, `TTK-NESRI`)
  - Bizans kısa kroniği (aktaran: Elam) → rakip "Kyritzes" (genelde Mehmed'in lakabı (`ELAM-2011`)
  - Kayapınar (DİA) → kısa kroniğe göre Mart–Haziran 1403'te İsa Süleyman'ın yanında/VII. Ioannes'in yanındadır (`TDV-SULEYMAN`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1403-03-09..1403-05-18 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: Çelebi Mehmed, İsa Çelebi
- Not: Tarih aralığı Kastritsis'in çıkarımıdır (Bayezid'in ölümü ile bir Pera/Ceneviz belgesi arasında). Sarı Timurtaş'ın başı kesilip Süleyman'a gönderildi (Aykut).

#### Mayıs 1403 – Haziran 1403 — Mehmed Bursa'ya girer ve tahta çıkar

`kr.mehmed_bursaya_girer` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Mehmed Ulubat'tan sonra Bursa'ya girip hükümdarlığını ilan etti.

- **TTK kaynağı:** `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar, Belleten s. 797 (Kastritsis s. 97-100: "Bursa'da Mehmed Çelebi'nin Tahta Çıkması ve Bayezid'in Toprağa Verilmesi", 1403 ilkbahar–Eylül bölümü içinde); `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 574-575; `TTK-BELLETEN-KESKIN-2014` — Keskin, Belleten s. 901
- Tamamlayıcı: `TDV-ISA` — Aykut, DİA "Îsâ Çelebi" (Bursa'da tahta çıktı, hutbe ve sikke); `TDV-SULEYMAN` — Kayapınar, DİA "Süleyman Çelebi" (1403 baharı; `TDV-MEHMED1` — İnalcık, DİA "Mehmed I" (805-806 / 1403-1404'te Batı Anadolu ve Bursa'ya hâkim); `TDV-FETRET` — Başar, DİA "Fetret Devri" (Bursa'da hükümdarlık ilanı "(1404)")
- **Kaynaklar farklı anlatıyor:**
  - Kastritsis (aktaran: Kayapınar/Belleten), Aykut, Kayapınar → 1403 ilkbahar-yaz (`TTK-BELLETEN-KAYAPINAR-2009`, `TDV-ISA`)
  - Başar (DİA "Fetret Devri") → 1404 (`TDV-FETRET`)
- **Oyundaki varsayılan:** 1403 ilkbahar-yaz (çoğunluk). 1404 yalnızca bir kaynakta geçer ve farklı anlatım olarak gösterilir.
- Kişiler: Çelebi Mehmed
- Not: BRIEF: "1404 Mehmed'in Bursa'da hükümdarlık ilanı (TDV)" — TDV'de bunu yalnız Başar'ın "Fetret Devri" maddesi söyler; aynı ansiklopedinin "Îsâ Çelebi" ve "Süleyman Çelebi" maddeleri ile Belleten'deki Kastritsis özeti 1403'ü gösterir. Varsayılan: 1403 (ilkbahar–yaz); 1404 azınlık görüşü. 806 tarihli sikke iki tarihle de bağdaşır.

#### Mayıs 1403 – Eylül 1403 — İsa Süleyman'ın desteğiyle döner

`kr.isa_donusu` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

İsa, Süleyman'ın desteğiyle Rumeli'den Anadolu'ya dönüp Karesi'yi aldı, Bursa'ya giremedi ve Anadolu beyleriyle ittifak kurarak Mehmed'e birkaç kez daha yenildi.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 574-575 (Süleyman, İstanbul'a sığınan İsa'yı dönmeye teşvik etti; `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar, Belleten s. 797 (Kastritsis s. 92-96 "Süleyman ve İsa Müttefikler miydi?", s. 100-110 "Mehmed ve İsa'nın Daha Sonraki Savaşları"); `TTK-UZUNCARSILI-OT1` — OT I, s. 325-337 (aktaran: `TTK-BELLETEN-WITTEK-1943`); `TTK-NESRI` — Neşrî (Unat–Köymen) II, 431-435 (aktaran: `TTK-BELLETEN-WITTEK-1943`)
- Tamamlayıcı: `TDV-ISA` — Aykut, DİA "Îsâ Çelebi": 1403 yazında Edirne'ye; `TDV-FETRET` — Karamanoğlu Mehmed'e. Başar, DİA "Fetret Devri": Süleyman'ın isteğiyle Edirne'ye gönderildi, orduyla döndü, Bursa direndi; `TDV-DIGER` — Karaman-ili. Günal, DİA "İsfendiyar Bey": İsfendiyar ile İsa Gerede yakınında yenildi "(1405)". Elam s. 13: İsa'ya karşı dört savaş
- **Kaynaklar farklı anlatıyor:**
  - Aykut (Ahvâl'i izler) → olaylar "kış" içerir, yani en az 1403-1404'e uzanır (`TDV-ISA`)
  - Clavijo (aktaran: Aykut, Kayapınar, Elam) → Eylül 1403'te İsa artık hayatta değil — bu durumda bütün savaşların Mayıs–Ağustos 1403'e sığması gerekir (`TDV-ISA`, `TTK-BELLETEN-KAYAPINAR-2009`, `ELAM-2011`)
  - Günal → Gerede savaşı 1405 (`TDV-DIGER`)
  - Chalkokondyles (aktaran: Kayapınar, DİA) → İsa Süleyman'la savaştı ve esir düştü (`TTK-BELLETEN-KAYAPINAR-2009`, `TDV-DIGER`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1403-05..1403-09 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: İsa Çelebi, Emir Süleyman, İsfendiyar Bey, İzmiroğlu Cüneyd Bey
- Not: BRIEF: "18 Mayıs 1403 sonrası İsa Süleyman'ın ordusuyla döner, Karesi'de yenilir, Karaman'a kaçar" — kısmen doğru ama fazla sadeleştirilmiş: Aykut'a göre Karesi'de yenilmez, Karesi'yi ALIR; yenilgiler Bursa çevresi, Gerede ve Batı Anadolu ittifakı safhalarındadır; Karaman son duraktır. Savaşların sırası Ahvâl'e dayanır; tarihleri belirsiz. Ahvâl'in anlattığı dört savaşın tümünün tarihîliği Kastritsis'te tartışılır (Belleten tanıtması bölüm başlığı).

#### 9 Haziran 1403 — II. Manuel Konstantinopolis'e döner

`kr.manuel_doner` · güven **A** · **TTK kaynağı doğrulanamadı** · tarih kesinliği: gun

II. Manuel Batı yolculuğundan 9 Haziran 1403'te İstanbul'a döndü ve antlaşmayı onayladı.

- **TTK kaynağı doğrulanamadı.**
- Tamamlayıcı: `TDV-SULEYMAN` — Kayapınar, DİA "Süleyman Çelebi"; `MOLLAOGLU-2009` — Mollaoğlu, DTCFD 49/2
- Kişiler: II. Manuel Palaiologos
- Not: TTK kaynağı doğrulanamadı. Brief DOĞRU. Başar'a göre Venedik ve Ceneviz'le anlaşmalar da Haziran 1403'tedir (DİA "Fetret Devri") — Dennis Ek III: Venedik Senatosu kararı 2 Haziran 1403.

#### Ağustos 1403 – Eylül 1403 — İsa Çelebi'nin sonu

`kr.isa_olumu` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

İsa Çelebi öldürüldü; ölüm tarihi (1403, 1403-04, 1405-06), yeri ve faili kaynaklara göre değişir. İsa İstanbul'a sığındı, Süleyman'ın teşvikiyle döndü, Anadolu beyleriyle birleşti ve yenilip ortadan kalktı.

- **TTK kaynağı:** `TTK-UZUNCARSILI-OT1` — OT I, s. 318, 327, 330 (Uzunçarşılı'nın verdiği tarih görülemedi) (aktaran: `TTK-BELLETEN-WITTEK-1943`); `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 575 (tarih vermeden: İsa Anadolu beyleriyle birleşti ve yok oldu); `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar, Belleten s. 797-798 (Ahvâl İsa'nın sonunu "ortadan kaybolma" diye yumuşatır)
- Tamamlayıcı: `TDV-ISA` — Aykut, DİA "Îsâ Çelebi"; `TDV-FETRET` — Başar, DİA "Fetret Devri"; `TDV-MEHMED1` — İnalcık, DİA "Mehmed I"; `TDV-SULEYMAN` — Kayapınar, DİA "Süleyman Çelebi"; `ELAM-2011` — Elam, s. 10-13
- **Kaynaklar farklı anlatıyor:**
  - Elam) → Eylül 1403'te (Sakız'dayken) İsa'nın öldürüldüğünü kaydeder (`ELAM-2011`)
  - Kayapınar → Ağustos 1403 (Clavijo 29 (`TTK-BELLETEN-KAYAPINAR-2009`)
  - İnalcık → 806 / 1403-1404, Eskişehir (`TDV-MEHMED1`)
  - Günal → 1405'te hâlâ Gerede'de savaşıyor. FAİL: Ahvâl/Osmanlı geleneği, Başar, Aykut → Mehmed'in adamları (`TDV-DIGER`)
  - Kılıç s. 294) → Süleyman öldürttü (`KILIC-2012`)
  - Dukas (aktaran: Elam s. 10) → Mehmed "Temirtes"i gönderdi, o İsa'nın başını kesti. YER/ŞEKİL: Aykut, Başar → Eskişehir yakınında bir hamamda yakalanıp yay kirişiyle boğuldu, Bursa'ya gömüldü (`ELAM-2011`)
  - Elam s. 12 dn. 44 → hamam hikâyesinin tek Osmanlı kaynağı Hoca Sâdeddin'dir (II, 26 (`ELAM-2011`)
- **Oyundaki varsayılan:** Oyun Ağustos-Eylül 1403'ü esas alır (çağdaş tanık Clavijo'nun aktarılan kaydı). TTK'nın (Uzunçarşılı) verdiği tarih doğrulanamadı; 1403-04 ve 1405-06 anlatımları ile failin kim olduğu ihtilafı ipucunda gösterilir.
- Kişiler: İsa Çelebi
- Not: Brief'teki "Eylül 1403 öncesi veya 1405–06, Eskişehir hamamı" çerçevesi DOĞRU ama eksik: (i) 806/1403-04 (İnalcık) üçüncü tarihtir; (ii) fail ihtilaflıdır (Mehmed / Süleyman); (iii) hamam ayrıntısı geç bir kaynağa (Hoca Sâdeddin, 16. yy sonu) dayanır. Çağdaş tanık Clavijo olduğundan en sağlam terminus Eylül 1403'tür. TTK varsayılanı (Uzunçarşılı'nın tarihi) doğrulanamadı.

#### 1404 — Süleyman Ankara'yı alır; Mehmed çekilir

`kr.ankaranin_alinmasi` · güven **B** · TTK tam metin okundu · tarih kesinliği: yil

Süleyman Bursa'dan sonra Ankara'yı da aldı; Mehmed Tokat-Amasya'ya çekildi.

- **TTK kaynağı:** `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar, Belleten s. 797 (Kastritsis s. 112-118); `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 575 (Süleyman Mehmed'e kendi yurdunda saldırdı); `TTK-NESRI` — Neşrî II, 450-455 (aktaran: `TTK-BELLETEN-KAYAPINAR-2009`)
- Tamamlayıcı: `TDV-MEHMED1` — İnalcık, DİA "Mehmed I" (806: Bursa ve Ankara kaybı, Tokat-Amasya'ya çekiliş); `TDV-FETRET` — Başar, DİA "Fetret Devri" (Süleyman Ankara'yı aldı; `TDV-DIGER` — Aktepe, DİA "Çandarlı Ali Paşa" (Ali Paşa Ankara kalesini hileyle teslim aldı); `TDV-SULEYMAN` — Kayapınar, DİA (Ankara ve Cüneyd'in Aydın'ı tâbi); `ELAM-2011` — Elam s. 14 (Mehmed Bursa'dan Ankara'ya çekildi)
- Kişiler: Emir Süleyman, Çelebi Mehmed
- Not: Brief'in sorduğu "Sivrihisar": Süleyman'ın Sivrihisar'ı kuşattığı/aldığı bilgisini okuduğum kaynaklarda BULAMADIM; Sivrihisar bu dönemde Karamanoğlu'na verilmiş (Sümer, DİA) ve İsa'nın güzergâhında (Aykut) geçer. Doğrulanamadı.

#### Mart 1404 — Süleyman Anadolu'ya geçer, Bursa'yı alır

`kr.suleyman_bursayi_alir` · güven **B** · TTK tam metin okundu · tarih kesinliği: ay

Süleyman, İsa'nın ortadan kalkmasından sonra Anadolu'ya geçip Bursa'yı Mehmed'den aldı; en çok kabul gören tarih Ramazan 806 / Mart 1404'tür. Emîr Süleyman, Çandarlı Ali Paşa ile Anadolu'ya geçip Bursa'yı, ardından Ankara'yı aldı; Ankara kalesini tutan Yakub Bey, Ali Paşa'nın düzenlettiği sahte mektup üzerine teslim oldu.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 575 (tarihsiz: Süleyman Bursa'yı kolayca aldı); `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar, Belleten s. 797 (Kastritsis III. bölüm: "1403 Martından önce–14 Haziran 1410"; `TTK-BELLETEN-UNVER-1947` — Ünver, Belleten XI/42, s. 339 (Receb 808 tarihli, Emîr Süleyman tuğralı Arapça vakfiye; `TTK-UZUNCARSILI-OT1` — OT I, s. 325-337 (aktaran: `TTK-BELLETEN-WITTEK-1943`); `TTK-NESRI` — Neşrî II, 450-455 (aktaran: `TTK-BELLETEN-WITTEK-1943`); `TTK-BELLETEN-UZUNCARSILI-1941` — Uzunçarşılı, "Çandarlı Zâde Ali Paşa Vakfiyesi", Belleten 5/20, s. 569-570
- Tamamlayıcı: `TDV-SULEYMAN` — Kayapınar, DİA "Süleyman Çelebi" (1404 başına kadar geçemedi — Zachariadou 290-291; `BIRINCIL-AKTARIM` — Clavijo 22 Mart 1404: Karadeniz Ereğlisi ve Samsun Süleyman'a bağlı); `TDV-MEHMED1` — İnalcık, DİA "Mehmed I" (806 / 1403-1404'te Mehmed Bursa ve Ankara'yı kaybetti; `ELAM-2011` — Elam, s. 13-14 (1403'te geçmek istedi, erteledi; `TDV-FETRET` — Başar, DİA "Fetret Devri" (İsa'nın 1405-1406'daki ölümünden sonra); `TDV-DIGER` — Aktepe, DİA "Çandarlı Ali Paşa"; `OZTURK-1999` — M6 (Mehmed Ankara'da Firuzoğlu Yakub Bey'i bıraktı); `KASTRITSIS-2007` — T4 (Kastritsis s. 112-118)
- **Kaynaklar farklı anlatıyor:**
  - Kayapınar (DİA) → Mart 1404 (`TDV-SULEYMAN`)
  - İnalcık → 806 (1403-1404) (`TDV-MEHMED1`)
  - Elam → Mart 1404 belgesi + 1404 sonbaharı/1405 baharı (Neşrî'den çıkarım) + 1405/6 (kendi içinde tutarsız) (`ELAM-2011`)
  - Oruç/APZ/Anonim (aktaran: Kılıç) → Süleyman Bursa'ya h. 805'te (Musa'ya karşı) geldi (`BIRINCIL-AKTARIM`, `KILIC-2012`)
- **Oyundaki varsayılan:** Mart 1404. Brief'teki "1406-1409" tarihi hiçbir kaynakta bulunamadı.
- Kişiler: Emir Süleyman, Çandarlı Ali Paşa
- Not: BRIEF: "Mart 1404 Süleyman Bursa'yı alır (veya 1406–09)" — Mart 1404 Kayapınar/DİA ile doğrulanır; "1406–09" seçeneğini okuduğum HİÇBİR kaynakta bulamadım (Başar'ın 1405-06 sonrası sıralaması en geç tarihtir). UYARI: Elam "Mart 1404 temliknamesi" için Ünver, Belleten XI/42, s. 339'a atıf yapar; okuduğum Ünver metninde s. 339'da geçen belge Receb 808 (Aralık 1405–Ocak 1406) tarihli vakfiyedir, "Mart 1404" tarihli bir temliknameyi orada GÖRMEDİM — bu atıf doğrulanamadı. Ayrıca Timurtaş Paşa'nın Bursa'da ölümü de Ramazan 806 / Mart 1404'tür (Emecen, DİA "Timurtaş Paşa").

#### Temmuz 1404 – Ağustos 1405 — Süleyman'ın Rumeli'ye dönüşü ve ikinci gelişi

`kr.suleyman_ikinci_gelis` · güven **C** · TTK tam metin okundu · tarih kesinliği: aralik

Süleyman 1404'ün ikinci yarısı ile 1405 yazı arasında Rumeli'ye döndü ve 808 (1405) yazında yeniden Anadolu'ya geçerek yaklaşık beş yıl kaldı.

- **TTK kaynağı:** `TTK-BELLETEN-UNVER-1947` — Ünver, Belleten XI/42, s. 339 (Receb 808 vakfiyesi — Süleyman'ın 808'de Bursa'daki otoritesini gösterir)
- Tamamlayıcı: `TDV-SULEYMAN` — Kayapınar, DİA "Süleyman Çelebi" (dönüş ve ikinci geliş; `TDV-DIGER` — Aktepe, DİA "Çandarlı Ali Paşa" (Ali Paşa'nın vakfiyesi Receb 808 / Ocak 1406)
- Kişiler: Emir Süleyman
- Not: Tek kaynağa dayalı yeniden kurma; oyun takviminde "yaklaşık" işaretiyle kullanılmalı.

#### 1405 – 1407 — Süleyman'ın Batı Anadolu seferi

`kr.suleyman_bati_anadolu` · güven **C** · TTK tam metin okundu · tarih kesinliği: aralik

Süleyman Aydın-ili'ne yürüdü; Cüneyd, Germiyan ve Karaman'la birleşti, sonra yalnız kalıp boyun eğdi ve Ohri sancakbeyi yapıldı; Süleyman Karamanoğlu'na karşı Sivrihisar yönünde harekât yaptı.

- **TTK kaynağı:** `TTK-BELLETEN-UZUNCARSILI-1941` — Uzunçarşılı, Belleten 5/20, s. 571 (Ali Paşa sağken Süleyman Ankara'dan Ege'ye kadar hâkimdi) — Sivrihisar için yok
- Tamamlayıcı: `TDV-DIGER` — D8 Emecen (1405 yazı Ayasuluk hazırlığı; `TDV-SULEYMAN` — D4 (Evrenos'un Karaman'a gönderilmesi); `YENI-2025` — M5 (Ahvâl: önce Yenişehir, sonra Sivrihisar; `OZTURK-1999` — M6 (Süleyman Sivrihisar'da "Karaman-oğlu tarafından mağlup edildi")
- **Kaynaklar farklı anlatıyor:**
  - Ahvâl (M5) → sıra: Bursa, Ankara, Yenişehir, Sivrihisar (`YENI-2025`)
  - Öztürk → Sivrihisar'da Süleyman yenildi (`OZTURK-1999`)
  - D4 → Karamanoğlu Sivrihisar'ı Süleyman Rumeli'ye döndükten sonra (1410) aldı (`TDV-SULEYMAN`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1405..1407 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: Emir Süleyman, İzmiroğlu Cüneyd Bey
- Not: Olayların sırası kaynağa göre değişiyor; kesin tarih verilemez.

#### 18 Şubat 1405 — Timur'un ölümü

`kr.timur_olumu` · güven **A** · TTK tam metin okundu · tarih kesinliği: gun

Timur 1403 içinde Anadolu'dan ayrıldı, Temmuz 1404'te Semerkant'a döndü ve 18 Şubat 1405'te Otrar'da öldü. Timur, Bayezid'in ölümünden kısa süre sonra Anadolu'dan çekildi ve Şubat 1405'te öldü.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 572 (Şubat 1405); `TTK-BELLETEN-BASTAV-2004` — Baştav, Belleten LXVIII/251 (1405); `TTK-AKA-TIMUR` — İ. Aka, *Timur ve Devleti* (görülemedi) (aktaran: `TTK-BELLETEN-WITTEK-1943`); `TTK-BELGELER-AKA` — Aka, Belgeler XI/15, s. 3 (1405) (aktaran: `TTK-BELLETEN-WITTEK-1943`)
- Tamamlayıcı: `TDV-DIGER` — Aka, DİA "Timur" (Semerkant'a dönüş Muharrem 807 / Temmuz 1404; `TDV-SULEYMAN` — Kayapınar, DİA "Süleyman Çelebi" (Timur 1403 başında çekildi)
- Kişiler: Timur
- Not: Brief'teki "Şubat 1405 Timur ölür" DOĞRU. Kendi hesabım: 18 Şubat 1405 = Çarşamba = 17 Şâban 807 (Aka ile uyumlu).

#### Aralık 1405 – Ocak 1406 — Çandarlı Ali Paşa'nın vakfiyesi

`kr.ali_pasa_vakfiyesi` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Ali Paşa'nın vakfiyesi Receb 808'de düzenlendi, "Emir Süleyman ibni Bayezid" tuğrasını taşır ve Kazasker Ramazan ibn Bayezid tarafından tasdik edildi.

- **TTK kaynağı:** `TTK-BELLETEN-UZUNCARSILI-1941` — Uzunçarşılı, Belleten V/20, s. 549, 556, 558–559
- Kişiler: Çandarlı Ali Paşa
- Not: Süleyman belgede "Emir" unvanıyla; Wittek s. 575: Süleyman Sultan unvanından kaçındı.

#### 1406 – 1409 — Mehmed'in Karaman ve Germiyan düzenlemeleri

`kr.mehmed_karaman_germiyan` · güven **C** · TTK tam metin okundu · tarih kesinliği: aralik

Mehmed, Süleyman'a karşı Karamanoğlu ile ittifak yaptı; Musa'nın sadakat şartıyla Rumeli'ye geçmesi bu çerçevede kararlaştırıldı.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 575 (Mehmed bağımsız beylerin sempatisini kazandı
- Tamamlayıcı: `YENI-2025` — M5 (Cemâle Kalesi, Ahvâl); `TDV-DIGER` — D12 Varlık (Karaman 1410-11'de Germiyan'a saldırıp Kütahya'yı aldı
- Kişiler: Çelebi Mehmed
- Not: Germiyan'la ayrı bir Mehmed anlaşması okunan kaynaklarda tarihli olarak yok.

#### 1406 – 1409 — Mehmed ile Musa'nın anlaşması

`kr.mehmed_musa_anlasmasi` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Musa, Mehmed'e bağlı kalacağına and içerek gönderildi; Rumeli'de sikke ve hutbeyi Mehmed adına yürütmeyi vaat etti.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 575-576 (Mehmed Musa'yı Eflak'a gönderdi; `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar tanıtımı (T4)
- Tamamlayıcı: `OZTURK-1999` — M6 (sikke ve hutbe vaadi; `TDV-FETRET` — D2 ("bağlı kalmak şartıyla"); `TDV-MEHMED1` — D3 (Neşrî II 473-474)
- Kişiler: Çelebi Mehmed, Musa Çelebi
- Not: Musa 813 tarihli akçeyi kendi adına bastırdı (D1; T3), yani anlaşmaya uymadı.

#### Aralık 1406 – 1417 — Ali Paşa'nın halefi meselesi

`kr.ali_pasa_halefi` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Ali Paşa'dan sonra kardeşi İbrahim Paşa'nın vezir-i âzam olduğu yolundaki kayıtlar doğru değildir; İbrahim 1406'da Bursa kadısı, Muharrem 818 / Mart 1415'te kazasker, ancak 820/1417'den sonra vezirdir.

- **TTK kaynağı:** `TTK-BELLETEN-UZUNCARSILI-1941` — Uzunçarşılı, Belleten 5/20, s. 560
- Tamamlayıcı: `TDV-DIGER` — D5 Aktepe (1420'de ikinci vezir; `OZTURK-1999` — M6 Öztürk (İbrahim'i Musa'nın veziri ve Mehmed'in vezir-i âzamı gösterir)
- Kişiler: Çandarlı İbrahim Paşa
- Not: Süleyman'ın 1406 sonrası vezirinin adı okunan TTK metinlerinde yok: belirsiz.

#### 18 Aralık 1406 — Çandarlı Ali Paşa'nın ölümü

`kr.ali_pasa_olumu` · güven **A** · TTK tam metin okundu · tarih kesinliği: gun

Çandarlı Ali Paşa 7 Receb 809'da öldü ve İznik'te babasının yanına gömüldü. Ali Paşa 7 Receb 809 / 18 Aralık 1406 Cumartesi gecesi öldü ve İznik'te babasının yanına gömüldü.

- **TTK kaynağı:** `TTK-BELLETEN-UZUNCARSILI-1941` — Uzunçarşılı, Belleten 5/20, s. 574-575 (İznik'teki mezar kitabesi: 7 Receb 809 cumartesi gecesi = 18 Birincikânun 1406)
- Tamamlayıcı: `TDV-DIGER` — D5 Aktepe (18 Aralık 1406; `TDV-MEHMED1` — D3 İnalcık (İdrîs-i Bitlisî'ye dayanarak 17 Receb 809 / 28 Aralık 1406); `KASTRITSIS-2007` — M1 (Kastritsis s. 120-121: 18 Aralık 1406)
- Kişiler: Çandarlı Ali Paşa
- Not: Brief'teki "1406" doğru. Ölüm yeri kesin değil.

#### 1407 – 1409 — Yenişehir (Çakırpınarı) karşılaşması

`kr.yenisehir` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Mehmed Bursa üzerine yürüdü; Süleyman Rumeli'ye çekilmek istedi, Ali Paşa Yenişehir'de direnmeye ikna etti; Ali Paşa'nın hileli mektubu ve Şarabdar İlyas'ın saf değiştirmesi üzerine Mehmed savaşmadan çekildi.

- **TTK kaynağı:** `TTK-BELLETEN-UZUNCARSILI-1941` — Uzunçarşılı, Belleten 5/20, s. 569-571 ("muharebe etmeden çekilip gitti")
- Tamamlayıcı: `TDV-FETRET` — D2 ("Yenişehir ovasında … mağlûp olarak" Amasya'ya döndü; `YENI-2025` — M5 (Ahvâl'e göre Evrenos ile Mehmed'in öncüleri arasında bir hafta süren çarpışmalar, sonra Mehmed Rum'a çekildi)
- **Kaynaklar farklı anlatıyor:**
  - Başar (D2) → Mehmed mağlup oldu (`TDV-FETRET`)
  - Ahvâl (aktaran M5) → öncü çarpışmaları (`YENI-2025`)
- **Oyundaki varsayılan:** TTK anlatımı (Uzunçarşılı, Belleten): meydan savaşı olmadı, Mehmed savaşmadan çekildi. "Süleyman yendi" anlatımı farklı anlatım olarak gösterilir.
- Kişiler: Emir Süleyman, Çelebi Mehmed
- Not: BRIEF DÜZELTME: "Yenişehir ovasında Mehmed'i yener" ifadesi ihtilaflı; TTK metnine göre meydan savaşı olmadı, Mehmed hile ve firar yüzünden çekildi. Oyunda "savaşsız geri çekilme" olarak modellenmesi TTK varsayılanıdır.

#### 1409 — Musa Sinop'tan Eflak'a geçer

`kr.musa_eflaka_gecer` · güven **B** · TTK tam metin okundu · tarih kesinliği: yil

Musa, Karaman ve Candar (İsfendiyar) beyleriyle görüştükten sonra Sinop'tan deniz yoluyla Eflak'a geçti. Mehmed, Musa'yı Eflak'a (Mircea ile anlaşarak) gönderdi; Musa 1409 sonunda Rumeli'de göründü ve 13 Şubat 1410'da Rumeli beylerbeyine karşı tam bir zafer kazandı. Eflak voyvodası Mircea Musa'yı destekledi ve kızını verdi.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 576 (Osmanlı topraklarında görünüşü "1409 yılının sonlarında olmalıdır"); `TTK-UZUNCARSILI-OT1` — Uzunçarşılı, Osmanlı Tarihi I, s. 335-336 (aktaran: `TTK-BELLETEN-WITTEK-1943`); `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar, Belleten LXXIII/268, s. 797–798 ("1409?"
- Tamamlayıcı: `ELAM-2011` — M1 Elam (tartışmanın özeti); `TDV-MUSA` — D1 Başar (tarihsiz, bağlamdan 1409); `TDV-FETRET` — D2 Başar (1409); `OZTURK-1999` — M6 Öztürk (1409); `TDV-MEHMED1` — D3 İnalcık (809/1406); `TDV-SULEYMAN` — D4 Kayapınar (1406 sonları); `TDV-DIGER` — D12 Günal (Sinop'tan Eflak beyinin elindeki Kili limanına)
- **Kaynaklar farklı anlatıyor:**
  - Hammer, Zinkeisen, Alexandrescu-Dersca, İnalcık, Kayapınar → 1406 (`TTK-BELLETEN-KAYAPINAR-2009`)
  - Tekindağ (İA) → Temmuz 1409 (Elam: delil gösterilmeden) (`ELAM-2011`)
  - Kastritsis s. 135 → Eylül 1409'dan az önce (Venedik senatosu kaydı (`KASTRITSIS-2007`)
  - Wittek → 1409 sonu (`TTK-BELLETEN-WITTEK-1943`)
- **Oyundaki varsayılan:** 1409 (Wittek, Belleten: yılın sonları). 1406 anlatımı farklı anlatım olarak gösterilir; ay belirsizdir.
- Kişiler: Musa Çelebi, Mircea (Yaşlı Mircea), İsfendiyar Bey
- Not: Brief'teki "1409" savunulabilir ama AY belirsizdir. Varsayılan olarak "1409 yazı–sonbaharı" önerilir; 1406 görüşü alternatif olarak kaydedilmeli. Brief "Karamanoğlu'nun yanındaki Musa" diyor: D2 ile uyumlu; D1'e göre Musa önce Mehmed'in yanındaydı (yak. 1403-1406), sonra Karaman ve Candar'a gitti.

#### Eylül 1409 – Haziran 1410 — Musa'nın ilk destekçileri

`kr.musa_ilk_destekciler` · güven **A** · TTK tam metin okundu · tarih kesinliği: aralik

Musa'ya Rumeli akıncıları, tovicalar ve timar erleri katıldı; Sırp despotu Stefan Lazarević de askerle yardım etti.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 576 ve n. 25-26 (Bulgar vekayinâmesi: ordu Ulah, Sırp ve Bulgarlardan)
- Tamamlayıcı: `YENI-2025` — M5 (Aşıkpaşazade: Rumeli beyleri davet etti, Silistre'de katılım; `KASTRITSIS-2007` — T4 (Kastritsis s. 137-142: Mircea, Bizans, akıncılar); `TDV-MUSA` — D1
- Kişiler: Musa Çelebi
- Not: Brief'teki "Mircea ve Sırplar destek verir" doğru.

#### Şubat 1410 – Haziran 1410 — Süleyman Rumeli'ye döner

`kr.suleyman_rumeliye_doner` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Süleyman Anadolu'yu bırakıp Bizans gemileriyle Boğaz'ı geçti.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 576
- Tamamlayıcı: `TDV-MUSA` — D1 (II. Manuel'in yardımıyla); `TDV-SULEYMAN` — D4 (Lapseki–Gelibolu yoluyla Edirne'ye; `KASTRITSIS-2007` — T4 (Kastritsis s. 144-149)
- **Kaynaklar farklı anlatıyor:**
  - Wittek/Başar → Boğaz'dan, Bizans gemileriyle (`TTK-BELLETEN-WITTEK-1943`)
  - Kayapınar (D4) → Lapseki–Gelibolu üzerinden (`TDV-SULEYMAN`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1410-02..1410-06 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: Emir Süleyman, II. Manuel Palaiologos
- Not: Geçiş güzergâhı iki kaynakta farklı.

#### 13 Şubat 1410 — Musa'nın ilk zaferi (Yanbolu)

`kr.yanbolu` · güven **A** · TTK tam metin okundu · tarih kesinliği: gun

Musa, Süleyman'ın Rumeli beylerbeyini Yanbolu'da yendi; ardından Edirne'ye girdi ve Gelibolu'ya kadar ilerledi.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 576 ("13 Şubat 1410" — yer adı vermez
- Tamamlayıcı: `TDV-MUSA` — D1 (Yanbolu; `TDV-MEHMED1` — D3; `TDV-SULEYMAN` — D4; `KASTRITSIS-2007` — T4 (Kastritsis s. 142-144: "Yambol Savaşı ve Mesembria Kuşatması")
- Kişiler: Musa Çelebi
- Not: Yenilen beylerbeyinin adı okunan kaynaklarda geçmedi (belirsiz).

#### 15 Haziran 1410 — Kosmidion Savaşı

`kr.kosmidion` · güven **A** · TTK tam metin okundu · tarih kesinliği: gun

Süleyman, İstanbul surları önünde bekleyen Musa'yı Kosmidion'da (Hasköy) yendi. Stefan Lazarević Kosmidion'da bizzat Musa'nın yanındaydı; savaş sırasında Sırp kuvvetleri Süleyman'a geçti. Bizans gemileriyle Rumeli'ye geçen Süleyman, Musa'yı 15 Haziran 1410'da Kosmidion'da yendi; Stefan Lazarević Musa'nın yanında savaştı.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 576; `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar tanıtımı (Kastritsis s. 149-153)
- Tamamlayıcı: `TDV-MUSA` — D1; `TDV-FETRET` — D2; `TDV-MEHMED1` — D3 (Safer 813 / Haziran 1410)
- Kişiler: Emir Süleyman, Musa Çelebi, Stefan Lazarević, Vuk Lazarević
- Not: BRIEF DÜZELTME: "14–15 Haziran" yerine tek gün: 15 Haziran 1410. (14 Haziran, Kastritsis'in 3. bölümünün bitiş sınırı olarak T4'te geçer; savaş günü değildir.)

#### 11 Temmuz 1410 — Edirne Savaşı

`kr.edirne_1410` · güven **B** · TTK tam metin okundu · tarih kesinliği: gun

Musa, Edirne'den uzak olmayan bir yerde Süleyman'a ikinci kez yenildi ve bir süre ortadan kayboldu. Süleyman, Musa'yı Edirne yakınında ikinci kez yendi. Yenilen Musa kuzeye çekildi ve mücadeleyi sürdürdü.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 576 ("11 Temmuz'da … ikinci bir bozguna uğradıktan sonra ortadan kayboldu"); `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar, Belleten LXXIII/268, s. 798 → "14 Temmuz 1410"
- Tamamlayıcı: `TDV-MUSA` — D1 ("temmuz ayında tekrar yenildi"); `TDV-MEHMED1` — D3 ve D4 (Musa Haziran 1410'a kadar iki kez yenildi); `KASTRITSIS-2007` — T4 (Kastritsis bölüm başlığı tanıtımda "Edirne (14 Temmuz 1410)" diye basılmış); `TDV-FETRET` — D2 (Musa 11 Temmuz 1410'da kendisine ihanet eden Sırpları yendi, sonra Edirne yakınında Süleyman'a karşı başarısız oldu); `ELAM-2011` — M1 (Bizans kısa kroniği: Musa "Tatarlardan" geldi)
- **Kaynaklar farklı anlatıyor:**
  - Wittek → 11 Temmuz, kazanan Süleyman (`TTK-BELLETEN-WITTEK-1943`)
  - Kayapınar tanıtımı → 14 Temmuz (olası dizgi hatası) (`TTK-BELLETEN-KAYAPINAR-2009`)
  - Başar 1995 → 11 Temmuz Sırplara karşı Musa zaferi, Edirne savaşı ayrı ve tarihsiz (`TDV-FETRET`)
- **Oyundaki varsayılan:** 11 Temmuz 1410, galip Süleyman (Wittek, Belleten). Belleten'deki kitap tanıtmasında basılı "14 Temmuz" farklı anlatım olarak gösterilir.
- Kişiler: Emir Süleyman, Musa Çelebi
- Not: KAZANAN SÜLEYMAN'DIR (bütün kaynaklar). BRIEF DÜZELTME: "Kosmidion/Edirne" tek savaş değildir; Kosmidion 15 Haziran (İstanbul), Edirne 11 Temmuz 1410.

#### 1411 – 1413 — Musa'nın siyaseti ve akınları

`kr.musa_siyaseti` · güven **A** · TTK tam metin okundu · tarih kesinliği: aralik

Musa gazâyı yeniden başlattı, büyük beylere ve ulemaya karşı sert davrandı, sancakları kendi kullarına verdi; beyler İstanbul'a, Sırplara ve Mehmed'e kaçmaya başladı. Musa'nın kuvvetleri Trakya, Teselya ve Sırbistan'da Süleyman'ın bıraktığı yerleri geri aldı; akınlar Karintiya'ya kadar uzandı.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 577-578; `TTK-BELLETEN-TRIFONOV-1996` — Trifonov, Belleten 60/229 (Evliya'ya göre 814/1411'de Provadi vb. Mihalzade Mehmed Bey'in yardımıyla alındı)
- Tamamlayıcı: `BIRINCIL-AKTARIM` — Evrenos'un kör numarası — anonim s. 54); `TDV-DIGER` — D7 (Evrenos hastalık/yaşlılık bahanesiyle çağrıya gitmedi); `OZTURK-1999` — M6 (Pravadi, Mederni, Köprü, Akçabolu — anonim vekayinâme); `TDV-FETRET` — D2 (Novoberda, Vidin)
- Kişiler: Musa Çelebi, Mihaloğlu Mehmed Bey
- Not: Wittek'in "halk hareketi" yorumu 1943 tarihlidir; yorum olarak işaretlenmeli.

#### 1411 — Musa Konstantinopolis'i sıkıştırır

`kr.istanbul_kusatmasi_1411` · güven **B** · TTK tam metin okundu · tarih kesinliği: yil

Musa Bizans'tan vergi istedi ve İstanbul'u kuşattı; kuşatma sonuçsuz kaldı.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 577 (vergi istedi, "İstanbul'a karşı bir hücuma bile kalkıştı")
- Tamamlayıcı: `TDV-MUSA` — D1 (1411 sonbaharı; `TDV-FETRET` — D2 (İbrahim Paşa haraç istemeye gönderildi, dönmeyip Mehmed'e katıldı); `YENI-2025` — M5 (İbrahim'in firarı 1411 yazı kuşatmasında olabilir)
- **Kaynaklar farklı anlatıyor:**
  - Mihaloğlu Mehmed'in firarı: Konstantin (Kastritsis s. 172, aktaran Yeni) → İbrahim'le aynı anda (`KASTRITSIS-2007`)
  - Ahvâl (s. 80) → İnceğiz sırasında (`BIRINCIL-AKTARIM`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1411 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: Musa Çelebi, II. Manuel Palaiologos
- Not: BRIEF DÜZELTME: "Mehmed'in kuvvetleri şehre destek verir" ifadesi okunan hiçbir kaynakta bu şekilde yok. Kaynaklara göre Bizans Mehmed'i Rumeli'ye geçirmeyi vaat etti; Mehmed'in geçişi (İnceğiz) kuşatmayı sona erdiren/izleyen ayrı bir harekâttır. Doğrulanamadı → "ihtilaflı/kanıtsız".

#### 1411 – 1412 — Orhan meselesi

`kr.orhan_meselesi` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Bizans, Süleyman'ın oğlu Orhan'ı Musa'ya karşı Rumeli'ye saldı; Musa Selanik yakınında Orhan'ı yendi, Orhan Selanik kalesine sığındı.

- **TTK kaynağı:** `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar tanıtımı (Kastritsis s. 184-187: "Musa'nın 1411-1412 Sırbistan seferleri ve Süleyman'ın oğlu Orhan'ın meydan okuması")
- Tamamlayıcı: `TDV-FETRET` — D2; `TDV-MUSA` — D1; `TDV-MEHMED1` — D3 (Süleyman önce kardeşi Kasım ile kız kardeşi Fatma'yı, sonra oğlu Orhan'ı rehin verdi; `TDV-SULEYMAN` — D4 (Orhan 1395-1429
- **Kaynaklar farklı anlatıyor:**
  - Başar (D2) → rehin bırakılan küçük kardeş Kasım "(bazı kaynaklarda Orhan)" (`TDV-FETRET`)
  - İnalcık/Kayapınar → Kasım kardeş, Orhan oğul: iki ayrı kişi (`TTK-BELLETEN-KAYAPINAR-2009`)
- **Oyundaki varsayılan:** Orhan, Süleyman'ın oğludur; Kasım ise 1403'te rehin verilen kardeştir. İkisi ayrı kişilerdir.
- Kişiler: Orhan Çelebi, Musa Çelebi, II. Manuel Palaiologos
- Not: Oyun için: Kasım = Süleyman'ın (ve Mehmed'in) küçük kardeşi, 1403'ten beri İstanbul'da rehin; Orhan = Süleyman'ın oğlu, 1411-1413 taht iddiacısı. Brief'teki "Selanik'te Orhan isyanı" doğru, tarih 1411-12 veya 1413 başı.

#### 1411 – 1413 — Musa'nın Sırbistan seferleri

`kr.sirbistan_seferleri` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Musa Sırbistan'a seferler yaptı, Novo Brdo'yu (Novoberda) kuşattı ve birçok Sırp kalesini aldı.

- **TTK kaynağı:** `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar tanıtımı (Kastritsis s. 184-187: 1411-1412 seferleri); `TTK-BELLETEN-WITTEK-1943` — Wittek s. 577 (Sırbistan'da harekât)
- Tamamlayıcı: `TDV-MUSA` — D1 (1413 başında Sofya'dan çıkıp Novoberda'yı kuşattı, sonra Selanik'te Orhan'a yöneldi); `TDV-FETRET` — D2 (Novoberda ve Vidin'i aldı)
- **Kaynaklar farklı anlatıyor:**
  - Başar 2020 → Novoberda kuşatması 1413 başı (`TDV-MUSA`)
  - Başar 1995 → cülûstan hemen sonra, alındı (`TDV-FETRET`)
  - Kastritsis (başlık) → 1411-1412 (`KASTRITSIS-2007`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1411..1413 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: Musa Çelebi, Stefan Lazarević
- Not: Brief'teki "1411–12 Novo Brdo" ihtilaflı; kuşatmanın yılı (1412 / 1413 başı) ve kalenin düşüp düşmediği kaynaklar arasında farklı.

#### 1411 – 1412 — Mehmed ile Bizans'ın anlaşması

`kr.fazlullah` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Mehmed, Gebze kadısı Fazlullah'ı elçi göndererek imparatorla anlaştı: İstanbul üzerinden geçiş, yenilirse sığınma, Musa'nın aldığı yerlerin iadesi.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 578 (imparator Mehmed'i Avrupa'ya geçirmeyi vaat etti) — Fazlullah adı yok
- Tamamlayıcı: `OZTURK-1999` — M6 (anonim vekayinâme, Giese s. 55; `BIRINCIL-AKTARIM` — Aşıkpaşazade s. 83-84; `TDV-FETRET` — D2
- Kişiler: Çelebi Mehmed, II. Manuel Palaiologos, Gebze Kadısı Fazlullah
- Not: Brief'in Fazlullah'ı 1412–13'e koyması kaynaklarla tam örtüşmüyor; kaynaklar onu İLK geçişten (İnceğiz) önce anar.

#### Şubat 1411 — Yeniçeri ağası Hasan Musa'ya geçer

`kr.hasan_aga` · güven **B** · TTK, aktarım yoluyla · tarih kesinliği: ay

Yeniçeri ağası Hasan Ağa, 1411'de Edirne'de Süleyman'ı uyardığı için aşağılanınca Musa'ya geçti.

- **TTK kaynağı:** `TTK-NESRI` — Neşrî II, s. 482 vdd. (aktaran: `OZTURK-1999`)
- Tamamlayıcı: `OZTURK-1999` — M6; `YENI-2025` — M5
- Kişiler: Hasan Ağa, Musa Çelebi
- Not: BRIEF DÜZELTME: "Hasan (yeniçeri ağası) Çamurlu'da Musa tarafından öldürülür" iddiası okunan hiçbir kaynakta bulunamadı → doğrulanamadı. Kaynaklarda Hasan Ağa 1411'de Musa'ya GEÇEN kişidir. (Sırp/Bizans anlatılarında başka bir sahne olabilir; Kastritsis tam metnine ulaşılamadı.)

#### Şubat 1411 – Mart 1411 — Musa Edirne'de hükümdar olur

`kr.musa_culus` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Musa Edirne'de hükümdarlığını ilan etti, 813 tarihli akçe bastırdı; yaklaşık iki buçuk yıl hüküm sürdü. Musa, Kör Şah Melik'i vezir, Mihaloğlu Mehmed Bey'i beylerbeyi, Simavna kadısı oğlu Şeyh Bedreddin'i kazasker yaptı. Musa, Şeyh Bedreddin'i kazasker, Mihaloğlu Mehmed Bey'i Rumeli beylerbeyi yaptı; akınları yeniden başlattı, Bizans'tan haraç isteyip İstanbul'a saldırdı.

- **TTK kaynağı:** `TTK-BELLETEN-IPSIRLI-1997` — İpşirli, Belleten 61/232, s. 608-609; `TTK-UZUNCARSILI-OT1` — Uzunçarşılı, Osmanlı Tarihi I, s. 339, 362 (aktaran: `TTK-BELLETEN-IPSIRLI-1997`); `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 576 (Bedreddin kadıasker); `TTK-BELLETEN-UZUNCARSILI-1957A` — Uzunçarşılı, Belleten XXI/81, s. 182–183
- Tamamlayıcı: `TDV-MUSA` — D1 (813 tarihli sikke); `TDV-MEHMED1` — D3 (Menâkıbnâme: 2 yıl 7 ay 20 gün); `TDV-FETRET` — D2; `TDV-DIGER` — D10 (Bedreddin kazasker 814/1411); `YENI-2025` — M5 (ayrıca kulu Azeb Bey mîralem; `KASTRITSIS-2007` — Kastritsis'e göre Kör Şah Melik ile Çandarlı İbrahim aynı kişi olabilir); `OZTURK-1999` — M6 ("İbrahim Paşa ve Kör Şahmelik'i" vezir)
- **Kaynaklar farklı anlatıyor:**
  - İpşirli → iki buçuk yıl (`TTK-BELLETEN-IPSIRLI-1997`)
  - Menâkıbnâme (D3) → 2 yıl 7 ay 20 gün (bu süre 17 Şubat 1411'den hesaplanınca 5 Temmuz 1413'ü aşar (`TDV-MEHMED1`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1411-02..1411-03 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: Musa Çelebi, Kör Şah Melik, Mihaloğlu Mehmed Bey, Şeyh Bedreddin
- Not: —

#### 17 Şubat 1411 — Emir Süleyman'ın ölümü

`kr.suleyman_olumu` · güven **B** · TTK tam metin okundu · tarih kesinliği: gun

Musa ertesi yıl kuvvetle Edirne'ye yürüdü; Süleyman'ın ordusu Musa'ya geçti; Süleyman gece İstanbul yönüne kaçtı. Süleyman kaçarken Düğüncü köyünde yakalanıp boğuldu. Musa'nın Edirne baskınında ordusu Musa'ya geçen Süleyman İstanbul yönüne kaçarken köylülerce öldürüldü; tarih 17 Şubat 1411. Süleyman'ın naaşı Bursa'ya gönderilip I. Murad'ın türbesi yanına gömüldü.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 576-577 ve n. 27-28 (17 Şubat 1411 bir Yunan kısa kroniğine göre; `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar, Belleten LXXIII/268, s. 798
- Tamamlayıcı: `TDV-MUSA` — D1; `TDV-MEHMED1` — D3; `TDV-SULEYMAN` — D4; `YENI-2025` — M5 (Evrenos ve Hasan Ağa Süleyman'ı uyardı; `OZTURK-1999` — M6 (yeniçeri ağası Hasan Ağa sakalı yolunarak aşağılandı, Musa'ya geçti); `BIRINCIL-AKTARIM` — anonim vekayinâmeler: köylüler öldürdü, öfkelenen Musa köylüleri evlerinde yaktırdı; `TDV-FETRET` — D2 (Musa'nın adamlarınca yakalanıp boğduruldu)
- **Kaynaklar farklı anlatıyor:**
  - Wittek/İnalcık/Başar 2020 → 17 Şubat 1411 (`TTK-BELLETEN-WITTEK-1943`, `TDV-MUSA`)
  - Saadeddin hesabı (Wittek n. 28) → 18 Şubat 1411 (`TTK-BELLETEN-WITTEK-1943`)
  - Başar 1995 (D2) → metinde "(18 Mayıs 1410)" (açık hata) (`TDV-FETRET`)
  - Sırp kronikleri → 5 Haziran 1411 (Wittek: yanlış) (`TTK-BELLETEN-WITTEK-1943`)
- **Oyundaki varsayılan:** 17 Şubat 1411. Katilin kim olduğu (Koyun Musası ya da köylüler) tek anlatıma indirilmez.
- Kişiler: Emir Süleyman, Musa Çelebi
- Not: Saltanat süresi: Menâkıbnâme/Neşrî 8 yıl 10 ay 17 gün (D3, M6); Saadeddin 8 yıl 2 ay 10 gün (Wittek n. 28).

#### 3 Eylül 1411 — Silivri Antlaşması (Musa-Venedik)

`kr.silivri_antlasmasi` · güven **B** · TTK tam metin okundu · tarih kesinliği: gun

Musa ile Venedik arasında 3 Eylül 1411'de Silivri'de antlaşma yapıldı.

- **TTK kaynağı:** `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar, Kastritsis tanıtımı, Belleten (s. 795-799): bölüm başlığı "Musa ve Venedik: Silivri Antlaşması (3 Eylül 1411)", Kastritsis s. 172-178
- Tamamlayıcı: `TDV-MUSA` — D1 (Venedik'le anlaşma, tarihsiz)
- Kişiler: Musa Çelebi
- Not: Brief doğru görünüyor; şartlar doğrulanamadı.

#### 1412 — İnceğiz sonrası: firarlar ve ikinci teşebbüs

`kr.incegiz_sonrasi` · güven **B** · TTK tam metin okundu · tarih kesinliği: yil

İnceğiz'den sonra Musa, Paşa Yiğit ile Tırhala beyi Yusuf'u Dimetoka'da hapsetti; kaçıp Stefan Lazarević'e sığındılar; Mehmed'in ikinci geçişi hava/taşkın yüzünden sonuçsuz kaldı.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 578 (zaferden sonra beyler Mehmed'in müdahalesini istemeyi sürdürdü); `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar tanıtımı (Kastritsis s. 182-184: Mehmed'in ikinci seferi)
- Tamamlayıcı: `TDV-MUSA` — D1 (Paşa Yiğit ve Mihaloğlu Stefan'a kaçtı; `YENI-2025` — M5 (Imber s. 71: Stefan'la ortak girişim sel yüzünden bozuldu); `OZTURK-1999` — M6 (ertesi yıl İstanbul yakınında sonuçsuz ikinci savaş); `TDV-FETRET` — D2 (ikinci başarısız geçiş); `TDV-MEHMED1` — Uzunçarşılı, "Mehmed I", İA VII, s. 500
- Kişiler: Çelebi Mehmed, Musa Çelebi
- Not: Toplam üç geçiş (İnceğiz; ikinci teşebbüs; 1413) bütün kaynaklarda ortak.

#### Temmuz 1412 — İnceğiz Savaşı

`kr.incegiz` · güven **B** · TTK tam metin okundu · tarih kesinliği: ay

Mehmed Bizans'ın yardımıyla Rumeli'ye geçti; Çatalca yakınındaki İnceğiz'de Musa kazandı; Mehmed İstanbul'a çekilip Bizans gemileriyle Anadolu'ya döndü. Mehmed'in Bizans gemileriyle ilk Rumeli geçişi Çatalca yakınındaki İnceğiz'de Musa'nın zaferiyle sonuçlandı.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 578 ("İnciyiz muharebesi, Temmuz 1412"; `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar tanıtımı (Kastritsis s. 179-180: "Kış sonu–ilkbahar başı 1412?"); `TTK-UZUNCARSILI-OT1` — Uzunçarşılı, Osmanlı Tarihi I (Öztürk'ün atfı "I, 314" — sayfa numarası şüpheli) (aktaran: `TTK-BELLETEN-WITTEK-1943`); `TTK-BELLETEN-UZUNCARSILI-1957A` — Uzunçarşılı, Belleten XXI/81, s. 182 (yer: Çatalca civarı)
- Tamamlayıcı: `TDV-MUSA` — D1 (815/1412 baharı); `TDV-FETRET` — D2 (Ekim 1412; `TDV-MEHMED1` — D3 ("814'te (1411) iki başarısız teşebbüs"); `YENI-2025` — M5 (Imber: 1412 baharı; `OZTURK-1999` — M6 (anlaşma şartları: İstanbul'dan geçiş, yenilirse sığınma — Aşıkpaşazade)
- **Kaynaklar farklı anlatıyor:**
  - Wittek → Temmuz 1412 (`TTK-BELLETEN-WITTEK-1943`)
  - Kastritsis → kış sonu/ilkbahar başı 1412 (soru işaretli) (`KASTRITSIS-2007`)
  - Imber, Başar 2020 → 1412 baharı (`TDV-MUSA`)
  - Başar 1995 → Ekim 1412 (`TDV-FETRET`)
  - Öztürk, İnalcık → 1411 (`OZTURK-1999`)
- **Oyundaki varsayılan:** Temmuz 1412 (Wittek, Belleten). 1411, 1412 ilkbaharı ve Ekim 1412 anlatımları farklı anlatım olarak gösterilir.
- Kişiler: Çelebi Mehmed, Musa Çelebi
- Not: BRIEF DÜZELTME: "Ekim 1412" yalnız Başar 1995'e dayanır ve azınlık görüşüdür. TTK tam metni (Wittek) Temmuz 1412, TTK'da yayımlanan Kastritsis özeti 1412 kışı sonu–ilkbaharı der. Varsayılan öneri: "1412 (ilkbahar–yaz)"; AY belirsiz. "Yeniçerilerle yener" ve "Bizans gemileriyle kaçar" kısımları doğru (D2, M5).

#### Ekim 1412 – Haziran 1413 — 1412-1413 ittifakı

`kr.ittifak_1413` · güven **A** · TTK tam metin okundu · tarih kesinliği: aralik

Mehmed son sefer öncesi Bizans imparatoru, Stefan Lazarević ve batı uçlarındaki gazi beyleriyle anlaştı; Dulkadıroğlu Nâsırüddin Mehmed Bey yardımcı kuvvet gönderdi.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 578-579 (Bizans, Stefan, "garp serhadlerindeki büyük gazi reisleri")
- Tamamlayıcı: `TDV-FETRET` — D2 (Evrenos ve Dulkadıroğlu Nâsırüddin Bey'in yardımcı kuvvetleri); `TDV-DIGER` — D12 Yinanç (Nâsırüddin Mehmed kızını Çelebi Mehmed'e verdi, oğlu Süleyman'ı yardıma gönderdi — tarihsiz); `TDV-MEHMED1` — D3 (Tatar ve Türkmen tümenleri — Neşrî II 512-513); `OZTURK-1999` — M6 (Evrenos'un oğlu Ali Bey aracı; `TDV-MUSA` — D1 (Sırp, Macar, Bosna kuvvetleri)
- Kişiler: Çelebi Mehmed, II. Manuel Palaiologos, Stefan Lazarević, Evrenos Bey, Dulkadıroğlu Nâsırüddin Mehmed Bey
- Not: Brief'teki "Stefan Lazarević, Dulkadıroğlu Nâsırüddin Mehmed Bey, Evrenos" doğru. Emine Hatun'la evliliğin TARİHİ okunan hiçbir kaynakta yok → belirsiz (Uluçay'a ulaşılamadı).

#### Mayıs 1413 – Temmuz 1413 — Mehmed'in son geçişi

`kr.son_gecis` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Mehmed 1413 yazına doğru Bizans gemileriyle geçti; Edirne üzerinden batıya yürüyüp Sırp topraklarında müttefikleriyle birleşti ve Sofya güneyine döndü.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 579 (Musa üstün kuvvet karşısında geriledi); `TTK-NESRI` — Neşrî II, s. 503 vdd. (aktaran: `TTK-BELLETEN-WITTEK-1943`)
- Tamamlayıcı: `OZTURK-1999` — M6 (Yalova; `YENI-2025` — M5 (Vize suyu; `TDV-MUSA` — D1 (Musa Zağra, Değirmendere, Çamurluova'ya çekildi); `TDV-FETRET` — D2 (Kara Halil'in öncüleri yenildi)
- Kişiler: Çelebi Mehmed
- Not: Güzergâh tek gelenekten (Ahvâl/Neşrî) gelir.

#### Temmuz 1413 — Musa'nın defni

`kr.musa_defni` · güven **B** · **TTK kaynağı doğrulanamadı** · tarih kesinliği: ay

Musa'nın naaşı Bursa'ya gönderilip babası Yıldırım Bayezid'in türbesine gömüldü.

- **TTK kaynağı doğrulanamadı.**
- Tamamlayıcı: `TDV-MUSA` — D1 (babasının türbesi); `OZTURK-1999` — M6 (Bursa'ya gönderildi)
- Not: TTK kaynağı doğrulanamadı. —

#### Temmuz 1413 — Karamanoğlu Bursa'yı kuşatır

`kr.karaman_bursa` · güven **B** · TTK tam metin okundu · tarih kesinliği: ay

Mehmed Rumeli'deyken Karamanoğlu Mehmed Bey Bursa'yı 31 gün kuşatıp yaktı; Mehmed 1414'te Cüneyd'i yenip İzmir'i aldı, 1415'te Konya'yı kuşattı. Karamanoğlu Mehmed Bey Bursa'yı 31 gün kuşattı; Hacı İvaz Paşa savundu; kuşatma Musa'nın naaşı gelince kalktı.

- **TTK kaynağı:** `TTK-NESRI` — Neşrî II, s. 519-520 (Bursa kuşatması) (aktaran: `TTK-BELLETEN-KESKIN-2014`); `TTK-BELLETEN-KESKIN-2014` — Keskin, Belleten LXXVIII/283, s. 901
- Tamamlayıcı: `TDV-MEHMED1` — D3; `TDV-DIGER` — D12 Varlık (1413 Bursa yangını
- Kişiler: Karamanoğlu Mehmed Bey
- Not: Hamîd-ili ve Said-ili ilhak edildi (D3).

#### Temmuz 1413 – Aralık 1413 — Mehmed Edirne'de; 1403 tavizleri teyit edilir

`kr.mehmed_edirne_culus` · güven **B** · TTK, aktarım yoluyla · tarih kesinliği: aralik

Mehmed Edirne'de tek hükümdar olarak tahta oturdu; Bizans, Sırbistan, Eflak, Mora ve Atina elçilerini kabul etti; Bizans'a Karadeniz kıyısı kalelerini, Teselya'daki yerleri ve Marmara kıyılarını geri verdi/teyit etti; Stefan Lazarević'e toprak verdi.

- **TTK kaynağı:** `TTK-UZUNCARSILI-OT1` — Uzunçarşılı, Osmanlı Tarihi I, s. 328 n. 1 (1403 antlaşması) (aktaran: `TDV-MEHMED1`)
- Tamamlayıcı: `TDV-MEHMED1` — D3 (elçiler); `BIRINCIL-AKTARIM` — M2 (Dukas: Karadeniz kaleleri, Teselya köy/kaleleri, Propontis
- Kişiler: Çelebi Mehmed, II. Manuel Palaiologos
- Not: —

#### Temmuz 1413 – Aralık 1413 — Musa'nın adamlarına yapılan muamele

`kr.musa_adamlari` · güven **A** · TTK tam metin okundu · tarih kesinliği: aralik

Mihaloğlu Mehmed Bey Tokat'ta hapsedildi; Şeyh Bedreddin 1000 akçe maaşla İznik'te ikamete mecbur edildi. Musa'nın düşüşünden sonra Bedreddin İznik'e sürüldü, Mircea üzerinden Eflak'a sonra Rumeli'ye geçti; hareket 1416'da eyleme döndü; Bedreddin 823 H.'de idam edildi.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 585 (Bedreddin İznik'e sürüldü); `TTK-BELLETEN-UYANIK-1991` — Uyanık, Belleten 55/213; `TTK-BELLETEN-UZUNCARSILI-1957A` — Uzunçarşılı, Belleten XXI/81, s. 184 (idam 823)
- Tamamlayıcı: `TDV-DIGER` — D7 (Mihaloğlu kısa süre Tokat'ta hapsedilip bırakıldı; `OZTURK-1999` — M6 (Giese s. 56)
- Kişiler: Şeyh Bedreddin, Mihaloğlu Mehmed Bey
- Not: Yahşi Bey (Mihaloğlu) 816/1413'te öldü (D7).

#### 5 Temmuz 1413 — Çamurlu Savaşı ve Musa'nın ölümü

`kr.camurlu` · güven **B** · TTK tam metin okundu · tarih kesinliği: gun

Mehmed, Musa'yı Sofya güneyinde, Samokov yakınındaki Çamurlu ovasında yendi. Musa savaştan kaçarken (Eflak yönüne) yaralandı, yakalandı ve boğduruldu. Çamurlu'da Musa'nın yanında büyük beylerden yalnız beylerbeyi Mihaloğlu Mehmed ile Timurtaş Paşaoğlu Umur Bey kaldı. Mehmed; Bizans, Stefan Lazarević ve uç beyleriyle birleşerek 5 Temmuz 1413'te Sofya dağlarında Musa'yı yendi; Musa yakalanıp boğduruldu.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 579 ve n. 31 ("5 temmuz 1413 de Sofya dağlarında"; `TTK-BELLETEN-KAYAPINAR-2009` — Kayapınar tanıtımı (Kastritsis s. 188-194); `TTK-NESRI` — Neşrî II, s. 507 vdd. (aktaran: `TTK-BELLETEN-WITTEK-1943`); `TTK-BELLETEN-UZUNCARSILI-1957A` — Uzunçarşılı, Belleten XXI/81, s. 181, 183 (816 H./1413)
- Tamamlayıcı: `TDV-MUSA` — D1; `TDV-FETRET` — D2 (Sofya güneyinde Samakov yakınında); `TDV-MEHMED1` — D3; `OZTURK-1999` — M6 (Samako yakını; `YENI-2025` — M5 (Musa İhtiman'da); `TDV-DIGER` — D6
- **Kaynaklar farklı anlatıyor:**
  - Wittek, İnalcık, Başar, Kastritsis → 5 Temmuz 1413 (`TTK-BELLETEN-WITTEK-1943`, `KASTRITSIS-2007`)
  - Öztürk → Musa'nın ölümü "10 Temmuz 1413" (`OZTURK-1999`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1413-07-05 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: Çelebi Mehmed, Musa Çelebi, Bayezid Paşa, Timurtaş Paşaoğlu Umur Bey
- Not: Brief doğru (tarih ve "Samokov yakını").


### Sonrası (epilog)

#### Ağustos 1415 – 1417 — Mustafa Çelebi'nin ilk hareketi

`kr.mustafa_ilk_hareket` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Mustafa Çelebi Eflak üzerinden Rumeli'ye geçti, Cüneyd'le birleşti, yenilip Selanik'e sığındı; Bizans yıllık 300.000 akçe karşılığı onu Limni'de, Cüneyd'i İstanbul'da bir manastırda gözetimde tuttu.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 585 (Mustafa Rumeli'yi karıştırdı: "1415 yazı"); `TTK-UZUNCARSILI-OT1` — Uzunçarşılı, Osmanlı Tarihi I, s. 367-368 (1947 baskısı) (aktaran: `TTK-BELLETEN-WITTEK-1943`)
- Tamamlayıcı: `MOLLAOGLU-2009` — M3 (Ocak 1415 yardım arayışı; `TDV-DIGER` — D9 (Trabzon 1415; `TDV-MEHMED1` — D3 (Şâhruh Mustafa'yı 819/1416'da bıraktı)
- **Kaynaklar farklı anlatıyor:**
  - Wittek, Mollaoğlu, Sphrantzes (aktaran Elâm) → 1415–1416/17 (`TTK-BELLETEN-WITTEK-1943`, `MOLLAOGLU-2009`, `ELAM-2011`)
  - TDV (Başar, Emecen) → 1419–1420 (`TDV-DIGER`, `TTK-BELLETEN-EMECEN-1996`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1415-08..1417 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: Mustafa Çelebi, İzmiroğlu Cüneyd Bey
- Not: TTK varsayılanı: 1415–1416. TDV'nin 1419-20'si alternatif olarak kaydedilmeli.

#### 1416 – 1420 — Şeyh Bedreddin, Börklüce Mustafa, Torlak Kemal

`kr.bedreddin_isyani` · güven **B** · TTK tam metin okundu · tarih kesinliği: aralik

Börklüce Mustafa Karaburun'da, Torlak Kemal Manisa'da ayaklandı ve bastırıldı; İznik'ten kaçan Bedreddin İsfendiyar ve Eflak üzerinden Rumeli'ye (Deliorman) geçti, yakalanıp Serez'de yargılanarak idam edildi.

- **TTK kaynağı:** `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten 7/27, s. 585-586 (Aydın'da isyan patlayınca Bedreddin Mircea ile anlaşıp Eflak'a, oradan Rumeli'ye); `TTK-BELLETEN-UYANIK-1991` — Uyanık, Belleten 55/213 (hareket 1416'da)
- Tamamlayıcı: `TDV-DIGER` — D10 Dindar (kaçış muhtemelen 1416; `MOLLAOGLU-2009` — M3 (isyanın bastırılması 18 Aralık 1416)
- **Kaynaklar farklı anlatıyor:**
  - Mollaoğlu → 18 Aralık 1416 (`MOLLAOGLU-2009`)
  - TDV (Dindar, Taneri) → 1420 (`TDV-DIGER`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1416..1420 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Kişiler: Şeyh Bedreddin
- Not: İdam yeri (Serez) bütün kaynaklarda ortak; yıl ihtilaflı. Uzunçarşılı OT I'in verdiği tarih okunamadı.

#### 29 Mayıs 1416 — Gelibolu deniz yenilgisi

`kr.gelibolu_deniz_1416` · güven **B** · **TTK kaynağı doğrulanamadı** · tarih kesinliği: gun

Venedik donanması (Pietro Loredan) Gelibolu önünde Osmanlı donanmasını yok etti; Çalı Bey öldü.

- **TTK kaynağı doğrulanamadı.**
- Tamamlayıcı: `TDV-DIGER` — D11 İnalcık (29 Mayıs 1416); `MOLLAOGLU-2009` — M3 (29 Mayıs 1416)
- **Kaynaklar farklı anlatıyor:**
  - İnalcık, Emecen, Mollaoğlu → 29 Mayıs 1416 (`TTK-BELLETEN-EMECEN-1996`, `MOLLAOGLU-2009`)
  - Elâm 2021 → bir yerde Haziran (yazım hatası olmalı) (`ELAM-2021`)
- **Oyundaki varsayılan:** Oyun, özet alanındaki anlatımı ve 1416-05-29 tarihini esas alır (TTK yayınındaki anlatım önceliklidir); diğer anlatımlar "Kaynaklar farklı anlatıyor" notunda gösterilir.
- Not: TTK kaynağı doğrulanamadı. —

#### 17 Kasım 1417 — Evrenos Bey'in ölümü

`kr.evrenos_olumu` · güven **B** · TTK tam metin okundu · tarih kesinliği: gun

Evrenos Bey 1413'te hâlâ sahadaydı ve 17 Kasım 1417'de öldü.

- **TTK kaynağı:** `TTK-BELLETEN-KILIC-2011` — Kılıç, Belleten LXXV/274, s. 746, 756, 761 (mezar kitabesi)
- Kişiler: Evrenos Bey
- Not: Fetret'te Ali Paşa'yla birlikte Süleyman'ın yanında (Uzunçarşılı, Belleten V/20, s. 569).

#### Mayıs 1421 — Çelebi Mehmed'in ölümü

`kr.mehmed_olumu` · güven **B** · TTK tam metin okundu · tarih kesinliği: ay

Çelebi Mehmed Edirne'de öldü; ölümü, Mustafa tehlikesi yüzünden vezirlerce yaklaşık 40 gün gizlendi. Çelebi Mehmed 824 H./1421'de öldü; ölümü Murad Amasya'dan Bursa'ya gelene dek gizlendi.

- **TTK kaynağı:** `TTK-UZUNCARSILI-OT1` — Uzunçarşılı, Osmanlı Tarihi I, s. 373 ve n. 4 (Mayıs 1421 (aktaran: `TTK-BELLETEN-WITTEK-1943`); `TTK-BELLETEN-WITTEK-1943` — Wittek, Belleten VII/27, s. 581; `TTK-BELLETEN-UZUNCARSILI-1957B` — Uzunçarşılı, Belleten XXI/82 (1957), s. 253
- Tamamlayıcı: `BIRINCIL-AKTARIM` — Dukas: 40 gün; `KILIC-2012` — Kılıç: 41 gün); `MOLLAOGLU-2009` — M4 (21 Mayıs 1421); `TDV-DIGER` — D11 (ölüm gizlendi
- Kişiler: Çelebi Mehmed
- Not: BRIEF DÜZELTME: "26 Mayıs 1421" yalnız Alderson'a dayanır ve Barker'ca şüpheli bulunur. TTK varsayılanı "Mayıs 1421"; gün verilecekse en iyi belgelenen 21 Mayıs 1421'dir (çağdaş Bizans notları).

#### 25 Haziran 1421 — II. Murad'ın tahta çıkışı

`kr.murad_culus` · güven **A** · TTK, aktarım yoluyla · tarih kesinliği: gun

II. Murad Bursa'da tahta çıktı.

- **TTK kaynağı:** `TTK-UZUNCARSILI-OT1` — Uzunçarşılı, Osmanlı Tarihi I, s. 373, 375 (aktaran: `MOLLAOGLU-2009`)
- Tamamlayıcı: `TDV-DIGER` — D11 İnalcık; `MOLLAOGLU-2009` — M4
- Kişiler: Murad (II. Murad)
- Not: 21 Mayıs ile 25 Haziran arası 35 gün; "40 gün" geleneğiyle kabaca uyumlu.

#### Ağustos 1421 – 1422 — Mustafa'nın 1421-1422 taht mücadelesi

`kr.mustafa_1421` · güven **B** · **TTK kaynağı doğrulanamadı** · tarih kesinliği: aralik

Bizans'ın serbest bıraktığı Mustafa ve Cüneyd Gelibolu'ya çıktı; Sazlıdere'de Bayezid Paşa öldürüldü; Mustafa Edirne'de hükümdarlık ilan etti; Anadolu'ya geçince Ulubat'ta ordusu dağıldı; Kızılağaç Yenicesi'nde yakalanıp Edirne'de asıldı.

- **TTK kaynağı doğrulanamadı.**
- Tamamlayıcı: `TDV-DIGER` — D9 (Gelibolu 15 Ağustos 1421
- Kişiler: Mustafa Çelebi, Murad (II. Murad), Bayezid Paşa
- Not: TTK kaynağı doğrulanamadı. İdamın kesin günü okunan kaynaklarda yok (belirsiz; "825/1422 kışı").

## 5. Mevcut oyun verisi → yeni veri (olaylar)

Oyunun bugünkü `tarih_verisi.json` dosyasında 29 olay var. Her birinin yeni veride karşılığı:

| Eski kayıt | Eski tarih | Yeni kayıt | Değişiklik |
|---|---|---|---|
| Ankara Savaşı (`ankara_savasi`) | 28 Temmuz 1402 | `kr.ankara_savasi` | Aynı (28 Temmuz 1402). Eski verideki "20 Temmuz" alternatifi hiçbir akademik kaynakta bulunamadı; kaldırıldı. |
| Süleyman hazineyle Rumeli'ye geçer (`suleyman_rumeliye_gecer`) | 20 Ağustos 1402 | `kr.suleyman_rumeliye_gecer` | Aynı (20 Ağustos 1402). |
| Timur İzmir önünde; şehzadeler Timur'a tâbi (`timur_izmir`) | Aralık 1402 | `kr.izmirin_alinmasi` | Aralık 1402 → kuşatma 2 Aralık 1402 – 5 Ocak 1403 (İnalcık); 16 Aralık anlatımı ayrıca kayıtlı. |
| Gelibolu Antlaşması (`gelibolu_antlasmasi`) | Şubat 1403 | `kr.gelibolu_antlasmasi` | Şubat 1403 → Ocak-Şubat 1403. Bizans adına imzalayan Manuel değil VII. İoannes. Rehin maddesi antlaşma metninde yok. |
| Yıldırım Bayezid'in ölümü (`bayezid_olumu`) | 8 Mart 1403 | `kr.bayezid_olumu` | 8 Mart → **9 Mart 1403** (Belleten). 8 Mart farklı anlatım olarak duruyor. |
| Timur Anadolu'dan çekilir (`timur_ayrilir`) | Nisan 1403 | `kr.timur_ayrilir` | Nisan 1403 → yalnızca yıl doğrulandı (1403); ay doğrulanamadı. |
| Ermeni Beli ve Ulubat muharebeleri (`ulubat`) | Nisan 1403 | `kr.ulubat` | Nisan 1403 → 9 Mart – 18 Mayıs 1403 arası; kesin gün yok. |
| İsa, Süleyman'ın desteğiyle Anadolu'ya döner (`isa_doner`) | 18 Mayıs 1403 | `kr.isa_donusu` | 18 Mayıs 1403 (tek gün) → Mayıs-Eylül 1403 aralığı; 18 Mayıs Ulubat için üst sınırdır. |
| İsa Çelebi'nin sonu (`isa_olumu`) | Eylül 1403 | `kr.isa_olumu` | Eylül 1403 → Ağustos-Eylül 1403; üç ayrı tarih ve fail ihtilafı kayıtlı. |
| Mehmed'in Dulkadır evliliği (`mehmed_dulkadir_evliligi`) | Temmuz 1403 | — | Tarihi doğrulanamadı; kronolojiden çıkarıldı. Evlilik `kisi.emine_hatun` kaydında C güvenle duruyor (Grok doğrulaması bekliyor). |
| Süleyman Anadolu'ya geçer, Bursa'yı alır (`suleyman_bursa`) | Mart 1404 | `kr.suleyman_bursayi_alir` | Aynı (Mart 1404). |
| Mircea Silistre'yi ve Dobruca'yı geri alır (`mircea_silistre`) | Haziran 1404 | — | Bu turda araştırılmadı; kronolojiye alınmadı (Grok doğrulaması bekliyor). |
| Timur'un ölümü (`timur_olumu`) | Şubat 1405 | `kr.timur_olumu` | Şubat 1405 → 18 Şubat 1405. |
| Cüneyd İzmir ve Ayasuluk'a hâkim olur (`cuneyd_izmir`) | Temmuz 1405 | `kr.cuneyd_aydin` | Temmuz 1405 → 1403-1405 aralığı; ay doğrulanamadı. |
| Çandarlı Ali Paşa'nın ölümü (`candarli_ali_olumu`) | 18 Aralık 1406 | `kr.ali_pasa_olumu` | Aynı (18 Aralık 1406; mezar kitabesi). 28 Aralık farklı anlatım. |
| Mehmed ile Musa'nın Kırşehir ittifakı (`kirsehir_ittifaki`) | Mart 1409 | `kr.mehmed_musa_anlasmasi` | Mart 1409 → 1406-1409 aralığı; ay ve yer doğrulanamadı. |
| Musa Eflak üzerinden Rumeli'ye geçer (`musa_rumeliye_gecer`) | Temmuz 1409 | `kr.musa_eflaka_gecer` | Temmuz 1409 → 1409 (ay belirsiz; Wittek "yılın sonları"). 1406 anlatımı kayıtlı. |
| Mehmed Ankara ve Bursa'yı geri alır (`mehmed_bursayi_geri_alir`) | Ekim 1409 | `kr.suleyman_rumeliye_doner` | Ekim 1409 → Süleyman'ın 1410 başında Rumeli'ye dönüşü kaydının içinde; ayrı tarih doğrulanamadı. |
| Kosmidion (Eyüp) Muharebesi (`kosmidion`) | 15 Haziran 1410 | `kr.kosmidion` | Aynı (15 Haziran 1410). |
| Vuk Lazarević'in idamı (`vuk_idami`) | 6 Temmuz 1410 | — | 6 Temmuz 1410 idamı **doğrulanamadı**; kronolojiden çıkarıldı (`kisi.vuk` notuna bakınız). |
| Edirne Muharebesi (`edirne_1410`) | 11 Temmuz 1410 | `kr.edirne_1410` | Aynı (11 Temmuz 1410). Bir Belleten tanıtmasındaki 14 Temmuz kayıtlı. |
| Süleyman Çelebi'nin ölümü (`suleyman_olumu`) | 17 Şubat 1411 | `kr.suleyman_olumu` | Aynı (17 Şubat 1411). Katil ihtilafı kayıtlı. |
| Musa Edirne'de hükümdarlığını ilan eder (`musa_hukumdar`) | Mart 1411 | `kr.musa_culus` | Mart 1411 → Şubat-Mart 1411. |
| Musa İstanbul'u kuşatır (`istanbul_kusatmasi_1411`) | Ağustos 1411 | `kr.istanbul_kusatmasi_1411` | Ağustos 1411 → yalnızca yıl (1411). |
| Silivri (Selymbria) Antlaşması (`silivri_antlasmasi`) | 3 Eylül 1411 | `kr.silivri_antlasmasi` | Aynı (3 Eylül 1411); yalnızca başlık düzeyinde doğrulandı, maddeleri değil. |
| Orhan'ın isyanı (`orhan_isyani`) | Nisan 1412 | `kr.orhan_meselesi` | Nisan 1412 → 1411-1412; 1413 başı anlatımı kayıtlı. |
| İnceğiz Muharebesi (`incegiz`) | Mart 1412 | `kr.incegiz` | Mart 1412 → **Temmuz 1412** (Wittek, Belleten). İlkbahar 1412, 1411 ve Ekim 1412 farklı anlatım. |
| Çandarlı İbrahim İstanbul'da kalır (`ibrahim_istanbulda_kalir`) | Ekim 1412 | `kr.ali_pasa_halefi` | Ekim 1412 tarihi doğrulanamadı; olay İbrahim Paşa'nın kariyeri kaydına alındı. |
| Çamurlu Muharebesi (`camurlu`) | 5 Temmuz 1413 | `kr.camurlu` | Aynı (5 Temmuz 1413). |

Yeni veride olup eski veride **hiç bulunmayan** kayıt sayısı: 50.

## 6. Brief'teki ve ön araştırmadaki hatalı ya da doğrulanmayan bilgiler

| # | Brief / ön araştırma ne diyordu | Doğrulama sonucu | Kayıt |
|---|---|---|---|
| 1 | Ankara Savaşı "20 Temmuz 1402" olabilir | **Yanlış.** 28 Temmuz 1402; "20 Temmuz" hiçbir kaynakta yok. | `kr.ankara_savasi` |
| 2 | Bayezid 8 Mart 1403'te öldü | TTK (Belleten, Keskin) **9 Mart** verir; 8 Mart TDV anlatımı. Ölüm sebebi ihtilaflı (intihar / hastalık). | `kr.bayezid_olumu`, `kr.bayezid_olum_sebebi` |
| 3 | "16 Aralık 1402: İsa Karesi valisi" | **Yanlış tarihleme.** 16 Aralık, bir anlatımda İzmir'in düşüş günüdür. | `kr.izmirin_alinmasi` |
| 4 | 1403 antlaşmasını İmparator Manuel imzaladı | **Yanlış.** Manuel Batı'daydı; Bizans adına VII. İoannes imzaladı. Antlaşma Ocak-Şubat 1403. | `kr.gelibolu_antlasmasi` |
| 5 | Antlaşmada rehin maddesi var | Antlaşma metninde **yok**; rehin verilişin zamanı dört ayrı biçimde anlatılıyor. | `kr.rehineler` |
| 6 | Kasım, Süleyman'ın oğlu Orhan'ın diğer adı | **Yanlış.** Kasım Bayezid'in oğlu (Süleyman'ın kardeşi), Orhan Süleyman'ın oğlu. | `kr.orhan_meselesi` |
| 7 | Mehmed Bursa'da 1404'te tahta çıktı | Çoğunluk **1403 ilkbahar-yaz**; 1404 tek kaynakta. | `kr.mehmed_bursaya_girer` |
| 8 | "İsa Karesi'de yenilir", "hamamda boğuldu" kesin bilgi | Yer ve ayrıntı kesin değil; hamam ayrıntısı yalnızca geç bir kronikte. Tarih 1403 / 1403-04 / 1405-06; fail Mehmed ya da Süleyman. | `kr.isa_olumu` |
| 9 | Süleyman Bursa'yı "1406-1409" arasında aldı | **Yanlış.** Mart 1404. | `kr.suleyman_bursayi_alir` |
| 10 | Yenişehir'de Süleyman Mehmed'i yendi | TTK (Uzunçarşılı, Belleten): **meydan savaşı olmadı**, Mehmed çekildi. | `kr.yenisehir` |
| 11 | Ali Paşa "1402-1406 veziri"; halefi kardeşi İbrahim | Vezirliği 1402'den çok önce başlar. Ölümü 18 Aralık 1406 (kitabe). Halefinin İbrahim olduğu Uzunçarşılı'ya göre **yanlış**. | `kr.ali_pasa_olumu`, `kr.ali_pasa_halefi` |
| 12 | Musa 1409'da geçti (kesin) | TTK (Wittek) 1409 sonları; başka kaynaklar 1406. İlk zafer 13 Şubat 1410. | `kr.musa_eflaka_gecer`, `kr.yanbolu` |
| 13 | Kosmidion "14-15 Haziran" | Tek gün: **15 Haziran 1410**. | `kr.kosmidion` |
| 14 | Süleyman'ı kimin öldürdüğü belli | **İhtilaflı** (Koyun Musası / köylüler). | `kr.suleyman_olumu` |
| 15 | İnceğiz "Ekim 1412" | Yalnızca bir kaynakta. TTK (Wittek): **Temmuz 1412**. | `kr.incegiz` |
| 16 | Musa'yı kimin yakaladığı belli | **İhtilaflı** (Bayezid Paşa-Yahşi-Burak / Derzi Saruca). | `kr.camurlu` |
| 17 | Mehmed 26 Mayıs 1421'de öldü | Uzunçarşılı "Mayıs 1421"; 21 Mayıs Bizans notları; 26 Mayıs tek kaynak. | `kr.mehmed_olumu` |
| 18 | "Yalnızca Mehmed sultan unvanını kullandı" | **Doğrulanamadı.** Sikke yazıları ayrıca kayıtlı. | `kr.sikke_unvanlar` |
| 19 | Hasan Ağa Mehmed tarafında, Çamurlu'da öldürüldü | **Doğrulanamadı**; kaynaklar onu 1411'de Musa'ya geçerken gösteriyor. | `kr.hasan_aga` |
| 20 | Vuk Lazarević ve Lazar Branković'in Musa'ca idamı; Musa'nın Tocco evliliği; Emine Hatun evliliğinin tarihi | **Doğrulanamadı**; oyuna kesin bilgi olarak girmez. | `kisi.vuk`, `kisi.lazar_brankovic`, `kisi.emine_hatun` |
| 21 | Bedreddin 1416'da idam edildi (kesin) | 1416 / 1420 ihtilafı var. | `kr.bedreddin_isyani` |
| 22 | Mustafa'nın ilk hareketi 1415-16 (kesin) | 1415-16 / 1419-20 ihtilafı var. | `kr.mustafa_ilk_hareket` |

## 7. Doğrulama bekleyenler

Aşağıdaki kayıtlarda TTK dayanağı bulunamadı. Bunlar Grok araştırma istemine konuldu (`GROK-ISTEMLERI.md`):

- `kr.timur_sefere_cikar` — Timur Anadolu seferine çıkar (Mart 1402 – Mayıs 1402)
- `kr.suleyman_rumeli_diplomasisi` — Süleyman'ın Rumeli diplomasisi (Eylül 1402 – Kasım 1402)
- `kr.manuel_doner` — II. Manuel Konstantinopolis'e döner (9 Haziran 1403)
- `kr.musa_defni` — Musa'nın defni (Temmuz 1413)
- `kr.gelibolu_deniz_1416` — Gelibolu deniz yenilgisi (29 Mayıs 1416)
- `kr.mustafa_1421` — Mustafa'nın 1421-1422 taht mücadelesi (Ağustos 1421 – 1422)

Ayrıca eski oyun verisindeki şu olaylar yeni kronolojiye **alınmadı** (doğrulanamadı): Mehmed'in Dulkadır evliliği (Temmuz 1403), Mircea'nın Silistre'yi alması (Haziran 1404), Vuk Lazarević'in idamı (6 Temmuz 1410).

