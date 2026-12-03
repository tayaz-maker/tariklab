# FETRET — 02 · Kişiler ve aile

> Bu dosya `data/karakterler.json` dosyasından üretilen okunabilir özettir. Asıl veri JSON'dadır.

## 1. Durum (dürüst özet)

- Toplam **74 kişi** (hedef en az 60). Güven A / B / C: 32 / 24 / 18.
- **9 kişide TTK kaynağı doğrulanamadı**; bunlar mevcut oyun verisinden ya da ön araştırma dosyasından **C güvenle devralındı**.
- Kaynaklar, kişinin adının geçtiği araştırma kayıtlarından toplandı; kişi başına ayrı sayfa eşlemesi yapılmadı. Kişi düzeyinde A etiketi "adı, üç ya da daha çok TTK destekli kayıtta geçiyor" demektir; biyografinin tamamı doğrulandı demek değildir.
- **Doğum tarihleri:** Uzunçarşılı yalnızca Bayezid için yıl verir (1362, çoğunluk görüşü) ve Murad'ın yaşını söyler. Şehzadelerin doğum yılı verilmez; yalnızca **yaş sırası** verilir: Süleyman, İsa, Mehmed, Musa, Mustafa, Kasım. Oyun yaşı bu sıradan türetir ve "yaklaşık" diye gösterir; yıl uydurulmadı.

## 2. Aile ağacı (doğrulanan bağlar)

```
Yıldırım Bayezid (d. 1362?, ö. 9 Mart 1403)
│  (yaş sırasıyla; Uzunçarşılı)
├─ Emir Süleyman (ö. 17 Şubat 1411)
│   └─ Orhan (1413'ten sonra kör edildi, Bursa)
├─ İsa Çelebi (ö. 1405-1406 dolayları)      annesi: Germiyanlı hatun (Devletşah)
├─ Çelebi Mehmed (ö. Mayıs 1421)             annesi: cariye (adı "Devlet Hatun" olarak anılır, C)
│   │  nişanlısı/eşi: Dulkadıroğlu Nâsırüddin Mehmed Bey'in kızı ("Emine")
│   ├─ Murad (II. Murad; d. 1403-1404?, tahta çıkış 1421)
│   └─ Selçuk Hatun
├─ Musa Çelebi (ö. 5 Temmuz 1413)            annesi: Germiyanlı hatun (Devletşah)
├─ Mustafa Çelebi (Ankara'da kayboldu; Timur götürdü)
├─ Kasım Çelebi  (çok küçük; Bizans'a rehin; ö. 1417 İstanbul, C)
└─ Fatma Hatun   (Bizans'a rehin)
```

Uzunçarşılı'ya göre İsa ile Musa, Germiyanoğlu Yakub Bey'in yeğenidir (anneleri Germiyan hanedanındandır); Mehmed'in annesi cariyedir. Olivera'nın (Sırp despotunun kız kardeşi) Ankara'dan sonra iki kızıyla Yenişehir'de yakalanıp Timur'a götürüldüğü yazılır. Annelerin **adları** Uzunçarşılı'nın bu bölümünde geçmez; adlar ön araştırma dosyasındandır.

## 3. Kişi listesi


### Hanedan (15)

| Kişi | Ölüm | Rol | Güven | TTK | Not |
|---|---|---|---|---|---|
| **Yıldırım Bayezid** (`kisi.bayezid_i`) | 9 Mart 1403 · Akşehir (esaret, B) | Osmanlı hükümdarı (1389-1402). Ankara'da Timur'a esir düştü, esarette öldü. | A | ✔ | Doğum yılı için çoğunlukla 763 / 1362 kabul edilir (Uzunçarşılı). Ölüm günü TTK'da 9 Mart, TDV'de 8 Mart; sebebi ihtilaflıdır. |
| **Emir Süleyman** (`kisi.suleyman`) ★ | 17 Şubat 1411 · Edirne-İstanbul yolu (bogdurma, B) | Bayezid'in oğlu; 1402'den 1411'e Edirne merkezli Rumeli hâkimi, 1404'ten sonra Bursa ve Ankara'yı da aldı. | A | ✔ |  |
| **İsa Çelebi** (`kisi.isa`) ★ | 1405 – 1406 · Eskişehir (bogdurma, B) | Bayezid'in oğlu; 1402-1403'te Bursa ve Karesi çevresinde hüküm sürdü, Mehmed'e yenildi. | A | ✔ | Ölüm tarihi ihtilaflıdır: TTK (Uzunçarşılı) 1405-1406 dolayları, Eskişehir; çağdaş tanık Clavijo 1403. Uzunçarşılı'ya göre Germiyanoğlu Yakub Bey'in yeğenidir. |
| **Çelebi Mehmed** (`kisi.mehmed`) ★ | Mayıs 1421 · Edirne (dogal, B) | Bayezid'in oğlu; Amasya-Tokat'tan başlayıp 1413'te tek hükümdar oldu (I. Mehmed). | A | ✔ | Ölümü: 824 Cemaziyelevvel / Mayıs 1421 (Uzunçarşılı); gün ihtilaflıdır (21 ya da 26 Mayıs). Uzunçarşılı'nın aktardığına göre annesi cariyedir. |
| **Musa Çelebi** (`kisi.musa`) ★ | 5 Temmuz 1413 · Çamurlu (Samokov yöresi) (bogdurma, A) | Bayezid'in oğlu; Ankara'da esir düştü, 1409'da Eflak üzerinden Rumeli'ye geçti, 1411-1413'te Edirne'de hüküm sürdü. | A | ✔ | Uzunçarşılı'ya göre Germiyanoğlu Yakub Bey'in yeğenidir; Âlî'den aktarılan bir kayda göre Eflak beyi Mircea'nın kızıyla evlendi. Uzunçarşılı ölüm gününü 10 Temmuz 1413 verir. |
| **Mustafa Çelebi** (`kisi.mustafa`) | — | Bayezid'in oğlu; Ankara'da esir düştü. 1415-1416 ve 1421-1422'de taht iddiasıyla ortaya çıktı. | A | ✔ |  |
| **Kasım Çelebi** (`kisi.kasim`) | 1417 · İstanbul (dogal, C) | Bayezid'in küçük oğlu; kız kardeşi Fatma ile Bizans'a rehin verildi. | A | ✔ | Rehin verilişin zamanı dört ayrı biçimde anlatılır. Süleyman'ın oğlu Orhan'la karıştırılmamalıdır. |
| **Fatma Hatun** (`kisi.fatma`) | — | Bayezid'in kızı; kardeşi Kasım ile Bizans'a rehin verildi. | A | ✔ |  |
| **Orhan Çelebi** (`kisi.orhan`) | — | Süleyman'ın oğlu; Bizans'ın Musa'ya karşı öne sürdüğü taht adayı. 1413'ten sonra gözlerine mil çekilip Bursa'da oturtuldu. | A | ✔ |  |
| **Murad (II. Murad)** (`kisi.murad`) | — | Mehmed'in oğlu; 1421'de tahta çıktı. | A | ✔ | Doğum yılı çıkarımdır: Uzunçarşılı 1421'de on sekiz yaşında olduğunu söyler (İnalcık on yedi); aynı eser 1413'te yedi yaşında gösterir, ikisi bağdaşmaz. |
| **Selçuk Hatun** (`kisi.selcuk_hatun`) | — | Mehmed'in kızı; evliliği Uzunçarşılı'nın Belleten makalesinin konusudur. | B | ✔ |  |
| **Devlet Hatun** (`kisi.devlet_hatun`) | — | Çelebi Mehmed'in annesi olarak anılır. | C | ✔ | Uzunçarşılı'nın bu konudaki bölümünün sonucu okunamadı; kimliği ve kökeni doğrulama bekliyor. Germiyanlı Devletşah Hatun ile karıştırılmamalıdır. |
| **Emine Hatun** (`kisi.emine_hatun`) | — | Dulkadırlı hanedan kızı; Mehmed'in eşi. | B | ✔ | Uzunçarşılı adını vermez: Mehmed, Dulkadıroğlu Nâsırüddin Mehmed Bey'in kızıyla nişanlandı. "Emine" adı ön araştırma dosyasındandır; yıl belli değildir. |
| **Olivera Despina** (`kisi.olivera`) | — | Sırp prensesi; Bayezid'in eşi, Stefan Lazarević'in kız kardeşi. | C | ✘ | Devralındı; doğrulama bekliyor. |
| **Devletşah Hatun** (`kisi.devletsah`) | — | Germiyanlı; Bayezid'in eşi. | B | ✔ | Uzunçarşılı adını vermeden İsa ve Musa'yı Germiyanoğlu Yakub Bey'in yeğeni, Germiyanoğlu'nu Musa'nın dayısı olarak anar; ad ön araştırma dosyasındandır. |

### Devlet adamları (6)

| Kişi | Ölüm | Rol | Güven | TTK | Not |
|---|---|---|---|---|---|
| **Çandarlı Ali Paşa** (`kisi.candarli_ali`) | 18 Aralık 1406 · İznik (mezarı) (dogal, A) | Bayezid'in ve ardından Süleyman'ın veziri; Süleyman'ı Ankara'dan çıkaranlardan. | A | ✔ | Vezirliği 1402'de değil, çok önce başlar; brief'teki "vezirlik 1402-1406" ifadesi yanıltıcıdır. Ölüm tarihi mezar kitabesine dayanır. |
| **Çandarlı İbrahim Paşa** (`kisi.candarli_ibrahim`) | — | Ali Paşa'nın kardeşi; Musa'nın elçisi olarak gittiği İstanbul'dan dönmedi, Mehmed'e geçti. | A | ✔ | Ali Paşa'nın hemen ardından vezir olduğu bilgisi Uzunçarşılı'ya göre yanlıştır. |
| **Bayezid Paşa** (`kisi.bayezid_pasa`) | — | Mehmed'in lalası ve baş komutanı; sonra veziri. | A | ✔ |  |
| **Kör Şah Melik** (`kisi.kor_sah_melik`) | — | Musa'nın veziri; sonra Mehmed'e geçti. | A | ✔ |  |
| **Hacı İvaz Paşa** (`kisi.haci_ivaz`) | — | Mehmed'in adamlarından; Karamanoğlu kuşatmasında Bursa'yı savunan subaşı. | C | ✔ |  |
| **İmamzade Halil Paşa** (`kisi.imamzade_halil`) | — | Mehmed'in vezirlerinden olarak anılır. | C | ✘ | Devralındı; doğrulama bekliyor. |

### Komutanlar (13)

| Kişi | Ölüm | Rol | Güven | TTK | Not |
|---|---|---|---|---|---|
| **Timurtaş Paşaoğlu Umur Bey** (`kisi.umur_bey`) | — | Çamurlu'da Musa'nın yanında kalan beylerden. | B | ✔ |  |
| **Timurtaş Paşa** (`kisi.sari_timurtas`) | 1403 · Ulubat sonrası (idam, B) | Beylerbeyi; Ankara'da esir düşüp serbest kaldı, İsa'nın yanında yer aldı; Ulubat'tan sonra Mehmed öldürtüp başını Süleyman'a gönderdi. | A | ✔ |  |
| **Koyun Musası** (`kisi.koyun_musasi`) | — | Musa'nın adamı; bir anlatıma göre Süleyman'ı öldüren kişi. | B | ✔ |  |
| **Derzi Saruca** (`kisi.derzi_saruca`) | — | Bir anlatıma göre Musa'yı yakalayan kulu. | C | ✘ |  |
| **Hasan Ağa** (`kisi.hasan_aga`) | — | Yeniçeri ağası; 1411'de Süleyman'dan Musa'ya geçti. | A | ✔ | Uzunçarşılı: Ankara'dan Süleyman'la çıktı; Süleyman sakalını kestirince yeniçerilerle Musa'ya geçti. Brief'teki "Mehmed tarafında, Çamurlu'da öldürüldü" bilgisi TTK anlatımıyla uyuşmaz. |
| **Eyne Bey** (`kisi.eyne_bey`) | 1403 · Ulubat (savas, B) | Balıkesir subaşısı; Ankara'dan Süleyman'la çıktı, sonra Mehmed'in serdarı oldu; Ulubat'ta İsa tarafından öldürüldü. | B | ✔ |  |
| **Azab Bey** (`kisi.azab_bey`) | — | Musa'nın çevresinde anılan bey. | C | ✘ | Devralındı; doğrulama bekliyor. |
| **Hamza Bey** (`kisi.hamza_bey`) | — | Bayezid Paşa'nın kardeşi; Mehmed'in komutanlarından. | C | ✔ |  |
| **Firuz Bey** (`kisi.firuz_bey`) | — | Bayezid döneminden gelen bey; oğlu Yakub Bey Mehmed'in Ankara muhafızıydı. (Timur'un idam ettirdiği Rumeli beylerbeyi Firuz Paşa ile aynı kişi olup olmadığı açık değil.) | A | ✔ |  |
| **Baltaoğlu** (`kisi.baltaoglu`) | — | Uzunçarşılı'ya göre Çamurlu'da Musa'yı boğan kişi. | B | ✔ |  |
| **Şarabdar İlyas** (`kisi.sarabdar_ilyas`) | — | Mehmed'in emiri; Yenişehir'de gizlice Süleyman'a geçti. | B | ✔ |  |
| **Kara Halil** (`kisi.kara_halil`) | — | Musa'nın 1413'te Vize tarafında yenilen öncü komutanı. | B | ✔ |  |
| **Çalı Bey** (`kisi.cali_bey`) | Mayıs 1416 · Gelibolu açıkları (savas, A) | Osmanlı donanma komutanı; 1416 deniz savaşında öldü. | B | ✔ |  |

### Uç beyleri (6)

| Kişi | Ölüm | Rol | Güven | TTK | Not |
|---|---|---|---|---|---|
| **Mihaloğlu Mehmed Bey** (`kisi.mihaloglu_mehmed`) | — | Akıncı beyi; Musa'nın beylerbeyi. 1413'ten sonra Tokat'ta hapsedildi. | A | ✔ |  |
| **Mihaloğlu Yahşi Bey** (`kisi.mihaloglu_yahsi`) | — | Uç beyi; bir anlatıma göre Çamurlu'da Musa'yı yakalayanlardan. | B | ✔ |  |
| **Evrenos Bey** (`kisi.evrenos`) | 17 Kasım 1417 · Yenice-i Vardar (dogal, A) | Rumeli'nin en büyük uç beyi; 1413'te Mehmed'i destekledi. | A | ✔ | Ölüm tarihi mezar kitabesine dayanır. |
| **Burak (Barak) Bey** (`kisi.burak_bey`) | — | Evrenos'un oğlu; bir anlatıma göre Çamurlu'da Musa'yı yakalayanlardan. | B | ✔ |  |
| **Paşa Yiğit Bey** (`kisi.pasa_yigit`) | — | Üsküp uç beyi; Musa'dan Mehmed'e geçti. | A | ✔ |  |
| **Tırhala Beyi Sinan Bey** (`kisi.sinan_bey`) | — | Tırhala (Tesalya) beyi; Musa'dan Mehmed'e geçti. | B | ✔ |  |

### Ulema, şeyhler, edipler (8)

| Kişi | Ölüm | Rol | Güven | TTK | Not |
|---|---|---|---|---|---|
| **Sofu Bayezid** (`kisi.sofu_bayezid`) | — | Mehmed'in hocası; Timur'a gönderdiği elçi. | B | ✔ |  |
| **Şeyh Ramazan** (`kisi.seyh_ramazan`) | — | Süleyman'ın Timur'a gönderdiği elçi. | A | ✔ |  |
| **Şeyh Bedreddin** (`kisi.seyh_bedreddin`) | 1416 – 1420 · Serez (idam, B) | Fakih ve mutasavvıf; Musa'nın kazaskeri. 1413'te İznik'e sürüldü. | A | ✔ | İdam yılı ihtilaflıdır (1416 / 1420). |
| **Börklüce Mustafa** (`kisi.borkluce_mustafa`) | — | Bedreddin'e bağlanan Aydın-ili ayaklanmasının önderi. | B | ✔ |  |
| **Torlak Kemal** (`kisi.torlak_kemal`) | — | Bedreddin'e bağlanan Manisa ayaklanmasının önderi. | B | ✔ |  |
| **Gebze Kadısı Fazlullah** (`kisi.fazlullah`) | — | Mehmed ile İmparator Manuel arasında aracı. | B | ✔ |  |
| **Ahmedî** (`kisi.ahmedi`) | — | Şair; Süleyman'ın çevresinde bulundu. | C | ✘ | Devralındı; doğrulama bekliyor. |
| **Konstantin Kostenečki** (`kisi.kostenecki`) | — | Stefan Lazarević'in biyografi yazarı; 1410-1411 olaylarının Sırp tanığı. | B | ✔ |  |

### Anadolu beyleri (7)

| Kişi | Ölüm | Rol | Güven | TTK | Not |
|---|---|---|---|---|---|
| **Karamanoğlu Mehmed Bey** (`kisi.karamanoglu_mehmed`) | — | Karaman beyi; 1413'te Bursa'yı kuşattı. | A | ✔ |  |
| **Germiyanoğlu II. Yakub Bey** (`kisi.yakub2`) | — | Germiyan beyi; Timur'la beyliğini geri aldı, Musa'nın emanet edildiği bey. | A | ✔ |  |
| **İsfendiyar Bey** (`kisi.isfendiyar`) | — | Candaroğlu beyi (Kastamonu, Sinop); İsa'nın müttefiki, Musa'yı Sinop'tan Eflak'a geçirdi. | A | ✔ |  |
| **İzmiroğlu Cüneyd Bey** (`kisi.cuneyd`) | — | İzmir ve Aydın-ili hâkimi; her kardeşle sırayla anlaştı. | A | ✔ |  |
| **Aydınoğlu II. Umur Bey** (`kisi.umur2`) | 1405 · Aydın-ili (belirsiz, C) | Timur'un yeniden kurduğu Aydın beyliğinin beyi; Cüneyd'in rakibi. | C | ✔ |  |
| **Saruhanoğlu Hızır Şah** (`kisi.hizir_sah`) | 1405 – 1410 · Manisa (idam, C) | Saruhan beyi; Mehmed tarafından Manisa'da yakalatılıp öldürtüldü. | C | ✔ | Saruhan'ın ilhak tarihi TTK yayınları içinde çelişkilidir (1410 / İsa'nın yenilgisi sırası). |
| **Dulkadıroğlu Nâsırüddin Mehmed Bey** (`kisi.nasireddin_dulkadir`) | — | Dulkadır beyi; 1413'te Mehmed'i destekledi. | A | ✔ |  |

### Yerel rakipler (4)

| Kişi | Ölüm | Rol | Güven | TTK | Not |
|---|---|---|---|---|---|
| **Mezid Bey** (`kisi.mezid_bey`) | — | Sivas-Tokat yöresinde Türkmen beyi; Mehmed'in ilk rakiplerinden. | B | ✔ |  |
| **Kara Devletşah** (`kisi.kara_devletsah`) | — | Mehmed'in 1402-1403'te Amasya çevresinde çarpıştığı Türkmen beyi. | C | ✔ |  |
| **Kubadoğlu** (`kisi.kubadoglu`) | — | Mehmed'in 1402-1403'te çarpıştığı yerel bey. | C | ✔ |  |
| **İnaloğlu** (`kisi.inaloglu`) | — | Mehmed'in 1402-1403'te çarpıştığı Türkmen beyi. | C | ✔ |  |

### Dış hükümdarlar ve soylular (11)

| Kişi | Ölüm | Rol | Güven | TTK | Not |
|---|---|---|---|---|---|
| **Timur** (`kisi.timur`) | 18 Şubat 1405 · Otrar (dogal, A) | Ankara galibi; Anadolu beyliklerini yeniden kurdu, şehzadeleri kendine bağladı. | A | ✔ |  |
| **Muhammed Sultan Mirza** (`kisi.muhammed_sultan`) | — | Timur'un torunu; Bursa'ya gönderilen kuvvetlerin başında. | C | ✔ |  |
| **II. Manuel Palaiologos** (`kisi.manuel2`) | — | Bizans imparatoru; 9 Haziran 1403'te Batı yolculuğundan döndü. | A | ✔ |  |
| **VII. İoannes Palaiologos** (`kisi.ioannes7`) | — | Manuel yokken Bizans'ı yöneten naip-imparator; 1403 antlaşmasını Bizans adına o imzaladı. | B | ✔ |  |
| **Theodoros Palaiologos** (`kisi.theodoros`) | — | Mora despotu; Süleyman'ın evliliğiyle ilişkilendirilir. | C | ✔ |  |
| **Stefan Lazarević** (`kisi.stefan`) | — | Sırp despotu; 1410'da ve 1413'te belirleyici rol oynadı. | A | ✔ | Kosmidion'da hangi safta olduğu ihtilaflıdır. |
| **Vuk Lazarević** (`kisi.vuk`) | 1410 · belirsiz (idam, B) | Stefan'ın kardeşi ve rakibi. | A | ✔ | Uzunçarşılı'ya göre Musa onu bir baskınla yakalayıp öldürdü; verdiği gün (6 Haziran 1410) 15 Haziran'daki savaştan önce olduğu için güvenilmez. |
| **Đurađ Branković** (`kisi.durad`) | — | Sırp soylusu, sonradan despot. | B | ✘ |  |
| **Lazar Branković** (`kisi.lazar_brankovic`) | — | Sırp soylusu; Đurađ'ın kardeşi. | C | ✘ | Uzunçarşılı Vuk'la aynı sonu paylaştığını yazar, ama onu "despot Stefan'ın oğlu" diye anar; kimliği yeniden bakılmalı. |
| **Mircea (Yaşlı Mircea)** (`kisi.mircea`) | — | Eflak voyvodası; Musa'nın, sonra Mustafa'nın hâmisi. | A | ✔ |  |
| **Sigismund** (`kisi.sigismund`) | — | Macar kralı. | C | ✘ | Devralındı; doğrulama bekliyor. |

### Elçiler ve tanıklar (4)

| Kişi | Ölüm | Rol | Güven | TTK | Not |
|---|---|---|---|---|---|
| **Demetrios Laskaris Leontares** (`kisi.leontares`) | — | Bizanslı devlet adamı ve elçi. | C | ✔ |  |
| **Pietro Zeno** (`kisi.pietro_zeno`) | — | Andros beyi; 1403 antlaşması görüşmelerinde Venedik elçisi ve görüşmelerin raportörü. | B | ✔ |  |
| **Gerardo Sagredo** (`kisi.sagredo`) | — | Bursa'nın yağmalanışının çağdaş tanığı; raporu yağmanın tarihini verir. | B | ✔ |  |
| **Ruy González de Clavijo** (`kisi.clavijo`) | — | Kastilya kralının Timur'a gönderdiği elçi; 1403 sonbaharında bölgeden geçti, İsa'nın akıbeti için çağdaş tanık. | B | ✘ |  |

★ = oynanabilir şehzade. TTK sütunu: ✔ tam metinle doğrulanan kayıtlarda geçiyor · aktarım = TTK'ya ikinci elden · ✘ = TTK kaynağı doğrulanamadı.

## 4. Dört şehzadenin oyun değerleri ve gerekçesi

Sayılar **oyun soyutlamasıdır**, tarihî ölçüm değildir. Dört değer (askerlik, idare, entrika, ilim) mevcut oyundan devralındı; beşinci değer (diplomasi) yeni eklendi ve gerekçesi kronoloji kaydına bağlandı.

| Şehzade | Diplomasi | İdare | Askerlik | Entrika | İlim | Özellikler |
|---|---|---|---|---|---|---|
| Emir Süleyman | 8 | 6 | 5 | 5 | 6 | comert, sulhsever, zevke_duskun |
| İsa Çelebi | 5 | 5 | 4 | 4 | 5 | gururlu |
| Çelebi Mehmed | 7 | 7 | 7 | 6 | 5 | sabirli, adil |
| Musa Çelebi | 3 | 3 | 8 | 5 | 4 | sert, gazi_sehzade |

- **Emir Süleyman:** Sayılar oyun soyutlamasıdır ve mevcut oyun verisinden devralındı. Diplomasi 8: 1403'te Bizans, Venedik, Ceneviz ve Rodos ile çok taraflı antlaşma yaptı (kr.gelibolu_antlasmasi). Kroniklerdeki "zevke düşkünlük" tasviri kazanan tarafın anlatımıdır; özellik olarak yalnızca iddia etiketiyle kullanılır.
- **İsa Çelebi:** Sayılar oyun soyutlamasıdır ve mevcut oyun verisinden devralındı. Diplomasi 5: Batı Anadolu beyleriyle ittifak kurabildi ama kalıcı kılamadı (kr.isa_donusu).
- **Çelebi Mehmed:** Sayılar oyun soyutlamasıdır ve mevcut oyun verisinden devralındı. Diplomasi 7: Germiyan, Karaman, Candar, Dulkadır, Bizans ve Sırbistan'la ardı ardına anlaşmalar kurdu (kr.mehmed_germiyan, kr.ittifak_1413).
- **Musa Çelebi:** Sayılar oyun soyutlamasıdır ve mevcut oyun verisinden devralındı. Diplomasi 3: büyük beyleri ve Hristiyan komşuları kısa sürede karşısına aldı (kr.musa_siyaseti); buna karşılık Eflak desteğini sağlamıştı.

Kural: kişilik özelliği yalnızca kaynakta dayanağı varsa verilir. Kazanan tarafın kroniklerinden gelen yargılar ("zevke düşkün", "sert") özellik olarak değil, **iddia** etiketiyle ve kaynağı gösterilerek kullanılır.

## 5. Kurumlar ve anakronizm

Dayanak: Uzunçarşılı, *Osmanlı Tarihi* I, s. 309-345 (`kr.kurumlar`) ve İnalcık, *Klasik Çağ*, s. 24-26.

| Konu | Kaynakta görülen | Güven | Oyundaki karar |
|---|---|---|---|
| Vezir, kazasker, beylerbeyi | Uzunçarşılı: Çandarlı Ali Paşa "vezir-i âzam"; Şeyh Ramazan ve Şeyh Bedreddin kazasker; Firuz Paşa, Sarı Timurtaş Paşa, Mihaloğlu Mehmed Bey beylerbeyi; Musa'nın veziri Kör Melikşah. | A | Üç makam da oyunda vardır. |
| "Vezir-i âzam" adı | Uzunçarşılı'nın kullandığı addır; dönem belgesindeki unvanı göstermez. | B | Arayüzde "baş vezir" denir, ipucunda "vezir-i âzam" yazılır. "Sadrazam" denmez. |
| Yeniçeri | Yeniçeri ağası Hasan Ağa adıyla anılır. Ankara'da on bin, İnceğiz'de Musa'nın yanında yedi bin yeniçeri rivayet edilir; İnalcık dönem için altı-yedi bin der. Yeniçerilerin taraf değiştirmesi 1411'de sonucu belirledi. | B | Birkaç bin kişilik seçkin kapıkulu birliği; kime bağlı olduğu ayrı izlenir ve taraf değiştirebilir. |
| Devşirme | Okunan bölümlerde geçmiyor. | C | Oyuncu kararı olarak yer almaz. |
| Ateşli silah | Uzunçarşılı Bayezid'in İstanbul kuşatması için "o tarihte surları dövüp yıkacak kudretli toplar yoktu" der; Neşrî'den "o zamanda şimdiki gibi top çok değildi" aktarılır. Yani top biliniyordu ama azdı ve zayıftı. | B | Ayrı bir ateşli silah birliği **yoktur**; kuşatmada top, sur yıkan bir etken olarak yer almaz. Tüfek yoktur. |
| Sikke ve unvan | Mehmed'in Timur adına 806 tarihli Bursa darplı sikkeleri; Musa'nın 813 tarihli akçesi doğrulandı. "Yalnızca Mehmed sultan unvanını kullandı" iddiası doğrulanamadı. | A | Unvan seçimi meşruiyet kararıdır; hiçbir şehzadeye tekel verilmez. |
| Sancak beyi, subaşı, kadı, lala | Hepsi geçiyor (Balıkesir subaşısı, Üsküp sancak beyi, Gebze kadısı, şehzade lalası). | A | Kullanılır. |
| Donanma | 1415'te Gelibolu'da otuz kadırga hazırlandı. 1402-1413'te Boğaz geçişlerini Venedik, Ceneviz ve Bizans gemileri sağladı. | A | Şehzadelerin kendi donanması yoktur; geçiş için anlaşma gerekir. |
| Kapudan paşa, defterdar, nişancı, şeyhülislam | Okunan bölümlerde bu dönem için geçmiyor. | C | Oyunda makam olarak yer almaz. |

## 6. Mevcut oyun verisi → yeni veri (kişiler)

| Eski kimlik | Yeni kimlik | Eski ölüm kaydı | Yeni ölüm kaydı | Durum |
|---|---|---|---|---|
| `bayezid1` | `kisi.bayezid_i` | 8 Mart 1403 | 9 Mart 1403 | kronoloji kayıtlarında kaynakla geçiyor; **tarih değişti** |
| `timur` | `kisi.timur` | 1405 | 18 Şubat 1405 | kronoloji kayıtlarında kaynakla geçiyor; **tarih değişti** |
| `suleyman` | `kisi.suleyman` | 17 Şubat 1411 | 17 Şubat 1411 | kronoloji kayıtlarında kaynakla geçiyor |
| `isa` | `kisi.isa` | 1403 | 1405 – 1406 | kronoloji kayıtlarında kaynakla geçiyor; **tarih değişti** |
| `mehmed` | `kisi.mehmed` | 26 Mayıs 1421 | Mayıs 1421 | kronoloji kayıtlarında kaynakla geçiyor; **tarih değişti** |
| `musa` | `kisi.musa` | 5 Temmuz 1413 | 5 Temmuz 1413 | kronoloji kayıtlarında kaynakla geçiyor |
| `mustafa` | `kisi.mustafa` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `kasim` | `kisi.kasim` | — | 1417 | kronoloji kayıtlarında kaynakla geçiyor; **tarih değişti** |
| `orhan` | `kisi.orhan` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `candarli_ali` | `kisi.candarli_ali` | 18 Aralık 1406 | 18 Aralık 1406 | kronoloji kayıtlarında kaynakla geçiyor |
| `candarli_ibrahim` | `kisi.candarli_ibrahim` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `bayezid_pasa` | `kisi.bayezid_pasa` | Temmuz 1421 | — | kronoloji kayıtlarında kaynakla geçiyor; eski ölüm tarihi doğrulanamadığı için boş bırakıldı |
| `imamzade_halil` | `kisi.imamzade_halil` | — | — | devralındı; doğrulama bekliyor |
| `eyne_bey` | `kisi.eyne_bey` | — | 1403 | kronoloji kayıtlarında kaynakla geçiyor; **tarih değişti** |
| `hasan_aga` | `kisi.hasan_aga` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `evrenos` | `kisi.evrenos` | — | 17 Kasım 1417 | kronoloji kayıtlarında kaynakla geçiyor; **tarih değişti** |
| `mihaloglu_mehmed` | `kisi.mihaloglu_mehmed` | Ocak 1423 | — | kronoloji kayıtlarında kaynakla geçiyor; eski ölüm tarihi doğrulanamadığı için boş bırakıldı |
| `pasa_yigit` | `kisi.pasa_yigit` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `sinan_bey` | `kisi.sinan_bey` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `kor_sah_melik` | `kisi.kor_sah_melik` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `umur_bey` | `kisi.umur_bey` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `sari_timurtas` | `kisi.sari_timurtas` | — | 1403 | kronoloji kayıtlarında kaynakla geçiyor; **tarih değişti** |
| `koyun_musasi` | `kisi.koyun_musasi` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `mezid_bey` | `kisi.mezid_bey` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `seyh_bedreddin` | `kisi.seyh_bedreddin` | 1420 | 1416 – 1420 | kronoloji kayıtlarında kaynakla geçiyor; **tarih değişti** |
| `fazlullah` | `kisi.fazlullah` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `ahmedi` | `kisi.ahmedi` | 1412 | — | devralındı; doğrulama bekliyor; eski ölüm tarihi doğrulanamadığı için boş bırakıldı |
| `manuel2` | `kisi.manuel2` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `ioannes7` | `kisi.ioannes7` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `stefan` | `kisi.stefan` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `vuk` | `kisi.vuk` | 6 Temmuz 1410 | 1410 | kronoloji kayıtlarında kaynakla geçiyor; **tarih değişti** |
| `durad` | `kisi.durad` | — | — | devralındı; doğrulama bekliyor |
| `mircea` | `kisi.mircea` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `karamanoglu_mehmed` | `kisi.karamanoglu_mehmed` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `yakub2` | `kisi.yakub2` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `isfendiyar` | `kisi.isfendiyar` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `cuneyd` | `kisi.cuneyd` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `nasireddin_dulkadir` | `kisi.nasireddin_dulkadir` | — | — | kronoloji kayıtlarında kaynakla geçiyor |
| `sigismund` | `kisi.sigismund` | — | — | devralındı; doğrulama bekliyor |

Eski veride 39 kişi vardı; yeni veride 74 kişi var, bunların 35 tanesi yenidir.

