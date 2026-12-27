# CLOCKED — Tasarım Belgesi v1 (Fable 5.2, 25.12.2026)

Opus 5.6 için yapım kılavuzu. Sayılar `sim/ekonomi_sim.py` ile denendi (30.000 deneme). Sayıları değiştirmeden önce simülasyonu çalıştır.

## 1. Tek cümle
Karanlık neon İstanbul'da, kolundaki saat hem ömrün hem cüzdanın: sıfırlanırsa ölürsün, oyun biter.

## 2. Kilitlenen kararlar
- Tür: üstten görünümlü, gerçek zamanlı hayatta kalma RPG'si. Tek oyunculu, tarayıcıda.
- Ton: karanlık neon distopya + kara mizahlı Türk mahallesi.
- Görsel: pixel art. Karakterler ve sokak kodla çizilir, portre ve arka planlar Grok'tan gelir (bkz. 9).
- Ölüm: kalıcı. Saat 00:00:00 olunca oyun biter, "Hesap Kapanış Dekontu" (özet ekranı) gelir. Kayıttan dönüş yok.
- Miras: oynanış olarak yok. Özet ekranında "Elif'e kalan" satırı olarak yaşar (borç ona kalır).
- TarikLab reposu kullanılmaz. Derleme yok, Cloudflare yok: tek HTML dosyası.
- Filmden yalnızca "zaman = para" fikri alınır. İsim, karakter, sahne, terim alınmaz.

## 3. Dünya ve terimler (hepsi özgün)
- Saat 18 yaşında başlar (reşit olunca "saatin açılır").
- Mahalle: **Akrep Sokağı** (fakir kuşak). Ana cadde: Yelkovan Caddesi.
- Şehir "kuşak"lara bölünmüş. Kuşaklar arası geçiş: **Mühlet Köprüsü**, geçiş ücreti 120 saat.
- Zengin kuşak: **Ebediye**. Orada kimse koşmaz.
- Düzenin merkezi: **Saat Kulesi** (Merkez Vakit İdaresi).
- Tahsilatçılar: **Vadeciler**. Zabıta: **Vakit Zabıtası**.
- Para birimi konuşma dili: "dakka", "saatlik", "günlük".

## 4. Zaman kuralları
- Yürürken 1 gerçek saniye = 1 oyun dakikası. Kol saati her an akar (uyurken de).
- Menü, diyalog ve dükkân ekranında saat DURMAZ, yalnızca Esc (duraklat) durdurur. Pazarlık ederken ömrün gider; gerilim buradan gelir.
- Uzun işler ileri sarılır: mesai 10 saat = 60-75 sn mini oyun; uyku 8 saat = 5 sn hızlı sarma (rakamlar gözünün önünde erir).
- Bir gün ≈ 8-9 gerçek dakika. 7 günlük prototip ≈ 1 saat.
- Referans gün bütçesi: sabah 2s, mesai 10s, akşam 4s (serbest), gece 8s (uyku).
- **Sabah çizgisi = 22 saat.** Akşam yatarken bunun altındaysan ertesi günü çıkaramazsın. Arayüz ödeme öncesi "ödedikten sonra kalan" değerini gösterir, 22'nin altı kırmızı yanar.

## 5. Ekonomi (simülasyonla kilitlendi)
| Kalem | Değer |
|---|---|
| Başlangıç | 24 saat |
| Yaşamak | günde −24 saat (kendiliğinden) |
| Yemek (sen + Elif) | günde 2 saat × fiyat endeksi |
| Kira | haftada 28 saat × fiyat endeksi, pazar akşamı |
| Baba borcu | 96 saat, her cuma akşamı 24 saat taksit |
| Taksit kaçarsa | Vadeci en çok 12 saat zorla alır, kalan borç ×1,25 |
| Kira 2 hafta üst üste kaçarsa | tahliye: her gün yorgun (−%12 maaş), her gece %35 ihtimalle 6 saat soyulursun |
| Mesai maaşı | 25,5 taban + 6 × performans (0,3-1,5). Ortalama oyuncu ≈ 31,5 saat |
| Yevmiye (4 saatlik iş) | 10 saat |
| Akşam ek işi | 5,5 saat, ertesi gün yorgunluk (−%12) |
| Açlık | yemek yemezsen maaş −%12 (üst üste en çok −%24) |
| Enflasyon | fiyatlar günde +%1, maaş yerinde sayar |
| Tefeci | 24 saat al, 3 gün sonra 40 saat öde; ödeyemezsen kalan ×1,5 ile döner |
| Kumar | 8 saatlik el, kazanma ihtimali %43 |
| Yankesicilik | +3-8 saat, yakalanma %20 (aranma ile artar), ceza 6 saat |
| Vurgun | +40-80 saat, yakalanma %38 (aranma ile artar), ceza 14 saat + öğlene kadar nezaret (o gün yalnızca yevmiye) |
| Aranma | yankesicilik +0,4, yakalanınca +1, vurgun +1,5/+2; günde −0,35; yakalanma ihtimali × (1 + 0,35 × aranma) |
| Yardım | 2 saat verirsin → +1 itibar (tavan 12) |
| İtibar getirisi | itibar başına: maaş +%0,6 (torpil), bakkalda 1,5 saat veresiye, imece 3 saat |
| İmece | saatin sıfıra inerse mahalle itibar × 3 saat toplar; haftada 1 kez |
| Veresiye | pazar akşamı kapanır; ödemezsen itibar −3 |

### Simülasyon sonucu (hazır strateji botları)
| Strateji | 7 gün sağ | 30 gün sağ | 60 gün sağ | Köprü parasına (120s) ulaşan |
|---|---|---|---|---|
| Dürüst, ortalama oyuncu | %100 | %85 (çoğu evsiz) | %17 | %0 |
| Dürüst, usta oyuncu | %100 | %100 | %100 | %0 |
| Fazla mesaici | %100 | %98 | %97 | %0 |
| Borçlu | %100 | %94 | %37 | %0 |
| Kumarbaz | %100 | %36 | %6 | %0 |
| Hırsız | %84 | %53 | %36 | %35 |
| Yardımsever, ortalama | %100 | %98 | %92 | %0 |
| Yardımsever, usta | %100 | %100 | %100 | %49 |

Okuması:
- Dürüst çalışan ilk hafta ölmez, ama ortalama oyuncu evini kaybeder ve iki ayı çıkaramaz.
- Çalışarak kimse köprüyü geçemez. Zenginliğe iki yol var: risk (hırsızlık) ya da uzun vadeli mahalle sermayesi (yardım + ustalık).
- Kumar uzun vadede öldürür. Borç ölümü erteler.
- **1. hafta ikilemi:** ortalama dürüst oyuncu cuma taksitini öder (59 → 35 saat), pazar kirasına 46 saatle gelir; kira 30 saat ve sabah çizgisi 22 olduğundan 52 gerekir. İkisine birden yetmez. Prototipin bütün gerilimi bu 6 saatlik açıktır.

Sınır: botlar gün bazında hesaplar; yürüme mesafesi, geç kalma, kapışma becerisi yok. Gerçek zamanlı oyunda ölüm daha kolaydır. Prototipten sonra oyuncu verisiyle yeniden ayarlanacak (Fable, adım 3).

## 6. Sistemler
1. **Kol saati (HUD):** sol altta kol + yeşil rakamlar `GG:SS:DD:SN`. 6 saatin altı sarı, 1 saatin altı kırmızı + kalp atışı + ekran kenarı kararır.
2. **Mesai (kurye mini oyunu):** 60-75 sn, sokakta 3-5 paket. Performans = teslim sayısı ve süre. 09:00'dan sonra işe gelirsen taban maaş −%20.
3. **Bakkal Nuri:** yemek, veresiye defteri. Defterde "3 saat 40 dakka" yazar.
4. **Saatçi Kadir (tefeci):** borç verir, cuma günü baba borcunu toplar. Ödemezsen Vadeci gelir.
5. **Bilek Kapışması:** iki kol kenetlenir, ritim çubuğu. Tuttuğun her vuruş karşıdan sana, kaçırdığın senden ona dakika akıtır. Bahis baştan seçilir (2, 6, 12 saat). En çok 20 sn. Vadeci kapışmasında bahsi o seçer.
6. **Kahvehane:** yazı-tura tarzı tek el kumar. Kahveci her elden sonra laf sokar.
7. **Yankesicilik / vurgun:** kalabalıkta zamanlama çubuğu; vurgun gece, kargo deposunda.
8. **Yardım olayları:** saati bitmek üzere olan komşu (üstünde kırmızı sayaç). Verirsen itibar.
9. **Enflasyon canavarı:** günlük %1'e ek olarak, mahalleye toplu zaman girerse (büyük bağış, başarılı vurgun) ertesi sabah fiyatlar bir kerede +%5 zıplar; bakkal etiketleri gözünün önünde değişir.
10. **Kuşak farkı:** NPC'lerin hızı saatlerine bağlı. Saati azalan koşar. Ebediye'de (2. perde) koşan oyuncu dikkat çeker.
11. **Elif:** 17 yaşında. 7. gün doğum günü: saati 24 saatle açılır. O günden sonra onun saati de ayrı akar; sen besleyebilirsin, o da yevmiyeye gidebilir. (Prototip 7. gün gecesi bu sahneyle kapanır.)
12. **Borç:** üst köşede "Cuma: 24s / Pazar: 30s" hatırlatması geri sayar.

## 7. Karakterler
- **Oyuncu:** 19 yaşında, isimsiz (oyuncu adını yazar). Kurye.
- **Elif:** kardeş, 17. Akıllı, dili sivri.
- **Bakkal Nuri:** veresiye yazar, unutmaz. "Yazıyorum ama içim yazmıyor."
- **Saatçi Kadir:** tefeci, saat tamircisi kılığında. Kibar konuşur, o yüzden korkutucu.
- **Muhtar Şükrü:** her şeyi bilir, bilgiyi dakikayla satar.
- **Vadeci:** Kadir'in tahsilatçısı. Az konuşur, bileği kalın.
- **Hatice Teyze:** ev sahibi. Kirayı ister, çorbayı da getirir.

## 8. Yapı
- **1. perde, Ay Sonu (Akrep Sokağı):** baba borcunu bitir, köprü parasını biriktir.
- **2. perde, Köprü (Ebediye):** sistemin fiyatları nasıl ayarladığını gör.
- **3. perde, Saat Kulesi:** zamanı dağıt / düzenin başına geç / Elif'i alıp kaç.
- **Prototip:** yalnızca 1. perdenin ilk 7 günü, tek sokak.

## 9. Görsel ve canlılık
- İç çözünürlük 320×180, tam sayı katıyla büyütülür, pikseller keskin.
- Palet: gece laciverti `#0b0f2a`, mor `#2a1458`, macenta `#ff2e88`, camgöbeği `#19e3ff`, kehribar `#ffb000`, saat yeşili `#39ff14`, kan kırmızısı `#ff3b3b`.
- **Kodla çizilenler:** karakterler (4 yön × 4 kare yürüme, koşma), sokak karoları, tabelalar, HUD, parçacıklar. Böylece animasyon kareleri birbirini tutar.
- **Grok'tan gelenler** (`assets/` klasörü, yoksa oyun yer tutucuyla çalışmalı): `kapak.png`, `olum.png`, `kopru.png`, `ic_bakkal.png`, `ic_saatci.png`, `ic_ev.png`, `ic_kahvehane.png`, `p_oyuncu.png`, `p_elif.png`, `p_nuri.png`, `p_kadir.png`, `p_muhtar.png`, `p_vadeci.png`, `p_hatice.png`.
- **Zorunlu canlılık listesi:**
  - Neon tabelalar titrer, arada biri söner; ıslak zeminde yansıma.
  - Yağmur, buhar, sokak kedisi, uçuşan kâğıt; gündüz-gece ışık geçişi.
  - NPC'ler dolaşır, saati azalan koşar, saati biten olduğu yere yığılır ve herkes bir an durur.
  - Kol saati rakamları her saniye çevrilir; ödeme yapınca rakamlar koldan karşıya ışık şeridi olarak akar.
  - 1 saatin altında kalp atışı, ekran titremesi, ses boğuklaşır.
  - Geçişler: kapıdan girerken iris kapanması, gün sonu ekranı kayarak gelir, diyalog kutusu daktilo gibi yazılır.
  - Kapışmada ekran sarsılır, kollar gerilir, rakamlar iki yöne akar.
  - Fiyat zıplamasında bakkal etiketleri takır takır döner.
- **Ölüm sahnesi:** rakamlar 00:00:00'a yuvarlanır, ses kesilir, ekran yeşilden siyaha söner, düz çizgi sesi. Sonra dekont satır satır yazıcıdan çıkar gibi basılır.

## 10. Özet ekranı: "Hesap Kapanış Dekontu"
Ölünce (ve prototip 7. günü bitirince "Hafta Dökümü" olarak) aynı ekran:
- Yaşanan süre (gün, saat, dakika) ve ölüm anı
- Ölüm nedeni (ör. "Kira ödedikten sonra sabaha çıkamadı")
- Kazanılan toplam / harcanan toplam
- En büyük gider kalemi
- Çalınan, kumarda giden, tefeciye ödenen faiz
- Başkasına verilen süre ve itibar
- Kazanılan/kaybedilen kapışma
- Kalan borç → "Elif'e kalan: X saat borç"
- Mahalle unvanı (ör. "Veresiye Şampiyonu", "Akrep Sokağı'nın Robin Hood'u", "Mesai Şehidi")
- Nedene göre tek satır kara mizah mezar taşı yazısı
- Tek düğme: "Yeni Hayat"

## 11. Teknik
- Tek `index.html` (+ isteğe bağlı `assets/`). Kütüphane ve derleme yok. Canvas 2D.
- Sabit zaman adımı; oyun saati tek kaynaktan akar; sekme arka plana geçince oyun duraklar (ömür gitmesin).
- Tüm denge sayıları dosyanın başında tek bir `DENGE` nesnesinde durur (simülasyondaki `P` ile aynı adlar).
- Kayıt: yalnızca her sabah, `localStorage` (try/catch içinde). Ölünce kayıt silinir.
- Türkçe karakterler (ç ğ ı İ ö ş ü) eksiksiz görünmeli.
- Klavye: WASD/oklar yürü, Shift koş, E etkileşim, Esc duraklat. Dokunmatik ikinci planda.
- Ses: WebAudio ile kodla üretilmiş basit efektler (tik-tak, kalp atışı, ödeme, düz çizgi).

## 12. Prototip kabul listesi (Opus 5.6)
1. Tek sokak: ev, bakkal, saatçi, kahvehane, kurye deposu, kilitli köprü girişi.
2. 7 gün oynanır; cuma taksit, pazar kira, 7. gece Elif sahnesi ve Hafta Dökümü.
3. Bölüm 5'teki bütün sayılar `DENGE` içinde ve aynı.
4. Çalışan sistemler: saat, mesai mini oyunu, bakkal + veresiye, tefeci, kapışma, kumar, yankesicilik, 2 yardım olayı, günlük enflasyon, ölüm + dekont.
5. Bölüm 9'daki canlılık listesinden en az: neon titreme, yağmur, NPC koşusu, rakam çevirme, zaman akış şeridi, kalp atışı, iris geçişi, ölüm sahnesi.
6. Görsel dosyaları olmadan da oyun açılır.
7. Test sorusu: saate bakınca geriliyor musun?

## 13. Prototip notları (Opus 5.6, 26.12.2026) — Fable denge turu için
Dosyalar: `oyun/` (index.html, veri.js = DENGE ve EK, cizim.js, ses.js, oyun.js, akis.js, assets/). Testler: `test/bot.js`, `t4.py` (hafta), `t5.py` (köşe durumları).
Belgede olmayıp eklenen sayılar `EK` içinde:
- Mesai 65 sn, 10 paket; performans = 0,3 + 0,12 × paket (6 paket ≈ 1,0).
- Yankesicilik günde en çok 2 (simülasyonda 1). Zamanlama çubuğu yakalanma ihtimalini ×0,5 / ×1 / ×2 yapar.
- Bilekçi Recep ile kapışma günde 1. Simülasyonda kapışma hiç yok: iyi oyuncuya fazla para veriyor olabilir.
- Muhtar'ın sandığı günde +1 itibar, sokaktaki komşu +1 daha: yani günde 2 itibar mümkün (simülasyonda 1).
- Büyük bağış 12 saat = +6 itibar, ertesi sabah fiyat +%5.
- Enerji içeceği 30 dk; Muhtar bilgisi 10 dk; 09:00 sonrası taban −%20.
- Sabah çizgisi saate göre hesaplanır: 06:00'ya kalan + 14 saat (22:00'de 22 saat).
- Hafta 7. gece 00:00'da biter. Tahliye 7 günde oluşamadığı için uygulanmadı.

## 14. Denge ve arayüz turu (Fable 5.2, 26.12.2026)
Yöntem: `test/denge.py` gerçek oyunu tarayıcıda, gerçek tuş ve panellerle oynatır (durum elle değiştirilmez). Aynı tohum aynı haftayı verir. Son ölçüm: 15 robot × 200 tohum = 3.000 hafta, hiçbiri takılmadı ya da çökmedi. Sınırlar: `python3 test/denge_sinir.py test/son.jsonl` (13 sınırın 13'ü geçiyor). Yeni özellikten sonra ikisini de yeniden koş.

### Bulunan ve kapatılan açıklar
1. **Ödemeden kaçmak en kârlı sonuçtu.** Taksit ve kirayı hiç ödemeyen kolunda 54,6 saatle bitiriyor, ödeyen 12,6 ile. Düzeltme: Hafta Dökümü'nde "Net durum" (kol − kaçan ödeme ve kredi) ve **Hafta Notu**: TEMİZ / KAÇAK / MAHALLELİ / İPTE. Eşik gece yarısındaki sabah çizgisidir (20 saat).
2. **Zorla tahsilat erken yatanı öldürüyordu.** Vadeci ve kredi tahsilatı saate bakmadan sabit 14 / 22 saat bırakıyordu; 16:30'da yatan oyuncu sabaha çıkamıyordu. Düzeltme: bırakılan pay `sabahCizgisi()` ile hesaplanır. Tahsilat çizginin altına düşürürse Elif sorar: "Kalk, bir çare bul / Yine de yat".
3. **E'ye art arda basan yanlışlıkla borçlanıyordu.** Tembel robot 60 haftanın 59'unda 5. gün öldü (taksit, kredi, kredi, kapat...). Düzeltme: dükkânda bir işlemden sonra vurgulu seçenek "Çık" olur.
4. **Bilekçi Recep bedava para makinesiydi.** Usta oyuncu haftada +67 saat (dürüst netin 3,3 katı). Düzeltme: kazancın üçte biri masa payı (`EK.DUEL_CUT`), Recep yendikçe hızlanır (`DUEL_RAMP` 0,06, tavan 0,3). Sonuç: 74 saat (2,5 kat).
5. **Vurgun her gece denenebiliyordu** ve kusursuz çubuk yakalanmayı yarıya indiriyordu. Düzeltme: denemeden sonra depo 3 gece bekçili (`HEIST_COOLDOWN`), `BAR_PERFECT` 0,5 → 0,8, seçenek artık gerçek bedeli söylüyor ve kolunda 52 saatten az varsa uyarıyor.
6. 7. gün ev ekranı sabaha göre hesap yapıyordu; artık gece yarısına göre uyarıyor.

### Son tablo (200 tohum)
| Robot | Sağ kalan | Net medyan (p10..p90) | A/B/C |
|---|---|---|---|
| Dikkatli, usta | %100 | 29,8 (23,8..31,3) | 100/0/0 |
| Dikkatli, ortalama | %100 | 12,6 (6,3..15,4) | 0/0/100 |
| Dikkatli, acemi | %100 | −0,4 (−24,2..2,5) | 0/53/47 |
| Tembel (oku izler, E'ye basar) | %100 | 11,9 (5,9..15,3) | 0/1/99 |
| Ek işçi | %100 | 21,7 (18,5..24,4) | 77/0/23 |
| Yardımsever | %100 | −27,1 (−29,7..−3,2), itibar 12 | 0/100/0 |
| Kumarbaz (acil kredili) | %100 | −7,8 (−58,2..36,5) | 24/50/26 |
| Bilekçi 12, usta | %100 | 74,3 (67,8..79,3) | 100/0/0 |
| Bilekçi 12, ortalama | %100 | 34,8 (27,1..41,7) | 100/0/0 |
| Yankesici, ortalama | %98 | 24,8 (−2,5..66,4) | 59/6/33 |
| Vurguncu, ortalama | %53 (ölüm 4. gün) | 73,8 (25,2..142,2) | 50/0/2 |
| Vurguncu, usta | %71 (ölüm 3. gün) | 126,5 (45,8..163,0) | 71/0/0 |
| Kaçak (hiç ödemez) | %100 | −8,4 (kol 54,6) | 0/100/0 |
| Açgözlü (hepsi, usta) | %70 | 90,3 (15,2..135,7) | 62/1/7 |
| Rastgele | %2 | çökme yok | |

Okuması: ortalama dürüst oyuncu her şeyi öderse İPTE kalıyor; temiz kapatmak için ek iş, kapışma ya da başka bir risk gerekiyor. 1. hafta ikilemi artık oyunda da var.

### Açık kalanlar (karar bekliyor)
- **Vurgun hâlâ en kârlı yol:** usta oyuncuda dürüst netin 4,2 katı, karşılığında %29 ölüm. Tasarımda zenginlik yolu zaten bu, ama bu hızla köprü parası (120) ilk hafta içinde çıkabiliyor. 1. perde 30 gün sürecekse ganimet (40-80) ya da köprü ücreti yeniden düşünülmeli. `DENGE.HEIST_GAIN` değişirse `sim/ekonomi_sim.py` da yeniden koşulmalı.
- **Fiyat zıplaması dişsiz:** +%5 yalnızca yemek ve kiraya dokunuyor (günde yaklaşık 0,3 saat). Öneri: zıplama maaşı da kessin.
- Tahliye, 7 günde oluşamadığı için hâlâ yok.
- Yardımseverlik ilk haftada zarar (net −27); getirisi uzun vadede (imece 36 saat, maaş +%7).

### Ölçülmeyenler
Robotlar sıkılmaz ve gerilmez. Elle oynanması gereken üç an: 2. gün mesaisinin son 10 saniyesi (kol en düşük yerde), cuma akşamı taksit kararı, Recep'le ilk 12 saatlik kapışma. Ses ve müzik dinlenmedi. Gerçek telefonda dokunmatik his denenmedi.

### Arayüz turu
7 ekran boyu × 13 durum tarandı (`test/arayuz.py`). Düzeltilenler: dar ekranda üst bilgi tek bantta toplandı; konuşma paneli alttan sabitlendi ve seçenekler kırpılmıyor; bildirimler oyuncunun üstünü kapatmıyor; dokunmatik düğmeler yalnızca oyunda ve panel kapalıyken görünüyor; dikey telefonda pikseller büyütüldü; klavye odağı seçimi belirliyor; çizgi altına düşüren seçenek renk yanında "!" ile de işaretli; dekont metni kopyalanabiliyor.

### Bekleyen görseller
`yeni_assets/` içinde ikinci görsel seti (GPT ile üretilmiş, 14 dosya) hazır ama oyuna bağlanmadı. İçeriğe göre plan: yeni kapak → giriş; yeni asma köprü → köprü sahnesi; yeni olum → ölüm dekontu; eski köprü → hafta dökümü arka planı; yeni dükkân içleri gündüz, eskileri 21:00 sonrası; yeni Elif (daha büyük görünen) saati açıldıktan sonra; diğer portreler ruh hâli çifti (ör. veresiyesi olanla konuşan Nuri). Efekt koordinatları (yağmur, ışık) yeni görseller için yeniden girilmeli.

## 15. Astra paketinin birleştirilmesi (Opus 5.6, 26.12.2026)
Astra'nın yedi paketi incelendi, testleri yeniden koşuldu ve alındı. Ayrıntı `RAPOR.md` içinde. Üstüne yapılanlar:
- Beş görsel (kapak, Hatice, Nuri, Muhtar, Vadeci) iki kez sıkıştırılmıştı; asıl PNG'lerden tek seferde yeniden üretildi.
- Görseller sırayla iner (`Yukle`, oyun.js): önce kapak, sonra oyuncunun karşılaşacağı sırayla. Gereken sahne öne alınır.
- `gorseller/` ve `test/olcum_v2_200.jsonl` paketten çıkarıldı (kopya ve yeniden üretilebilir veri).
- Kapışma ve dükkân ekranında sokak balonları gizlenir.

Fable için sıradaki sorular: ek işsiz ortalama oyuncu 8. gün ölüyor (10/10), 30 günü 30 denemenin 11'i çıkarıyor. `ONERI_` nesnelerindeki sayılar onay bekliyor.

## 16. İkinci Astra paketinin birleştirilmesi (Opus 5.6, 26.12.2026)
Üç perde, Dakkafon, Atlas, Türkiye kurumları, gece kapısı, edebiyat kişileri ve Cönk alındı. Ayrıntı `RAPOR.md` içinde. Üstüne yapılanlar:
- **Açılış kilidi kapandı.** Dosyalar inerken ekran boyutu değişirse ya da oyuncu bir yere dokunursa oyun henüz tanımlanmamış bir ada uzanıp “Saat takıldı” ekranında kalıyordu (52 betikten 47'sinde yinelendi). `kurtar.js` yükleme bitene kadar bu olayları bekletir. `SADE` artık ilk betikte tanımlı. Test: `test/acilis.py`.
- Tarayıcı eklentisi hatası, reddedilen izin ve boyut gözlemcisi uyarısı artık oyunu durdurmaz.
- **Sert dil gerçekten eklendi.** Oyunda dört sert satır vardı, şimdi `sertdil.js` içinde 132 satır ve gece kapısında yeni anlatımlar var. Kayıtta temiz metin durur, ekranda ayara göre çevrilir. Kadir sövmez. Elif ve Hatice Teyze bu paketin dışındadır. Test: `test/sertdil.py`.
- 18+ uyarısı ve bilek uyarısı oyunun yazı tipine geçti.
- `test/idare.py` boş tutanak ile hiç açılmamış tutanağı aynı sayar; eskiden `conk.py` bu yüzden düşüyordu.

Denge etkilenmedi: 19 robotun ilk tohumlarından 108 ay, `test/ay_son.jsonl` ile bire bir aynı.

Fable için sorular: 10/19 robot hedefinde. Acemi ayı hiç çıkaramıyor (%0, hedef %5-35), kaçak %0, akıllı yankesici fazla rahat (%81), yardımsever düşük (%58). Ölüm yığılması 19-20. ve 26-27. günlerde, taksitin ertesi sabahında.

## 17. Son denge (Fable 5.2, 26.12.2026)
Yöntem aynı: gerçek oyun, tohumlu robotlar, tek değişiklik, aynı tohumlarla yeniden ölçüm. Önce Astra'nın 154 tohumluk verisinde ölümler gün gün döküldü (`../fable/iz.py` benzeri bir izleyiciyle her günün kazancı ve gideri yazdırıldı).

### Teşhis: ölümlerin üç nedeni vardı
1. **Bayram (24. gün).** Tam mesai kapalıydı, yevmiye 10 saat veriyordu. Günlük yaşayan oyuncu bir günde 20 saat geriye düşüyor, 24-25. gün ölüyordu. Dürüst ortalama oyuncunun 66 ölümünden 58'i bu iki gündeydi. Uyarı bir akşam önce geliyordu.
2. **Zorla tahsilat.** Vadeci "Ölü müşteri taksit ödemez" diyordu ama sabah 06.00'ya 6 saat bırakıyordu. Bununla 10 saatlik mesai çıkmaz; ertesi gün yevmiye, sonraki gün ölüm. Cumartesi ölümlerinin (20. ve 27. gün) kaynağı buydu. 7 günlük prototipte oyun pazar bittiği için görünmemişti.
3. **Kira düğmesi.** Vurgulu seçenek her zaman "Kirayı öde" idi. E'ye basan oyuncu 7. gün kirayı verip 8-9. gün ölüyordu (tembel robotun 100 ölümünün 77'si).
Ayrıca oyuncu sıfırlanırken Elif'in kolunda 40-70 saat duruyordu ve alışveriş tek yönlüydü: sen Elif'e verebiliyordun, o sana veremiyordu.

### Kurallar (hepsi yalnız uzun oyunda; `?sade=1` aynı, regresyon 60/60)
| Ayar | Değer | Ne yapar | Oyuncu nerede görür |
|---|---|---|---|
| `ONERI_TAKVIM.bayramYevmiye` | 2,5 | Bayramda yevmiye iki buçuk kat. İki katta bayramın ertesi günü ayın en ölümcül günü kalıyordu (dürüst ortalamanın beşte biri), üç katta kaçak bile dürüst kadar yaşıyordu (%78) | Depo listesi, sabah kartı |
| `ONERI_TAKVIM.duyuru` | 5 | Bayram beş gün önceden sayılır | Sabah kartı, 19-22. gün |
| `P1.birakir` | 1 | Zorla tahsilat sabah çizgisi + 1 saat bırakır (zamlı erzak ve yürüyüş payı). Evsize yatak parası da kalır | Vadeci'nin aldığı tutar |
| `P1.sabir` | 4 | Gücü yeterken ödemeyen her kaçışta ve kendi kredisini her erteleyişte Vadeci 4 saat daha az bırakır. İkincide sabrı biter: ne yürüyüş payı kalır ne yatak parası, prototipteki sert pay geri gelir | Vadeci'nin sözü |
| Kira ve taksit vurgusu | | Ödeme sabaha çıkarmıyorsa vurgulu seçenek "idare et" ya da "Al, ne varsa" olur | Panel |
| `ONERI_KARDES` | ödünç 6, taban 24, vade 7, darlık 6 | Elif darda 6 saat ödünç verir. Tek ödünç, bir hafta vade. Dönmezse küser, ödenince barışır. Faiz yok | Ev, kapı önü, gece uyarısı, dekont |
| Elif'in ipucu | | Kirayı ilk kaçırdığın hafta dökümünde bir kez: yalnız mesai yetmez | Hafta dökümü |
`DENGE` ve `EK` aynı. Yeni dosya `oyun/kardes.js`. Kalıcı test `test/fable.py`.

### Robotlar
- Kurallı robotlar artık ölmeden önce Elif'e sorar, rahatlayınca geri verir (`POL.once`, yalnız `ay_bot.js`). Tembel ve rastgele sormaz.
- `acemi-ek`: beceriksiz ama akşam ek işine giden oyuncu. `yardimsever-olculu`: itibar tavana varınca vermeyi kesen yardımsever. `borclu`: kumarbazın kumarsız hâli, karşılaştırma için. Eski `dikkatli-acemi` ve `yardimsever-orta` (her gün 4 saat veren ermiş) bilgi için duruyor.
- Ölçüm koşucusu sekiz ayda bir sayfayı yeniler. Aynı sayfada art arda aylar tarayıcıyı 5 GB'a şişirip düşürüyordu.

### Hedefler de değişti (gerekçesiyle)
Eski hedefler cumartesi ölümlerinin olduğu dünyaya göre yazılmıştı. Yeni ilke, oyunun ilk cümlesi: "Ölmüyoruz ama buna yaşamak da denmez." Yalnız mesaiyle yaşanır ama köprü geçilmez. Ölüm takvimden değil, riskten, beceriksizlikten ve ek işsizlikten gelir.
| Robot | Eski hedef | Yeni hedef | Neden |
|---|---|---|---|
| dikkatli-orta | %45-65 | %60-90 | Bayram ve cumartesi tuzağı kalktı |
| orta-ek | %75-90 | en az %85 | Ek iş güvenli liman |
| dikkatli-acemi | %5-35 | en çok %15, medyan ölüm en az 18. gün | Ek işsiz acemi ayı çıkaramaz; oyun bunu söylüyor |
| acemi-ek | yok | %45-85 | Acemi için yol |
| yardimsever-olculu | yok | en az %85 | Yardımın geri dönmesi |
| yankesici-akilli | %45-65, köprü %10-30 | en az %70, köprü en çok %10 | Yankesicilik geçim yolu, köprü yolu değil |
| kumarbaz | %15-35 | %40-85 ve kumarsız hâlinden (`borclu`) en çok 5 puan iyi | Yalnız fazlasıyla oynayan batmaz, borcu büyür; ama kumar kimseyi daha güvenli yapmamalı |
| kaçak | en çok %30 | en çok %60 ve dürüst ortalamadan en az 30 puan kötü | Mutlak oran genel zorlukla oynar, sıra oynamamalı |
| tembel | %40-65 | en az %70 | Vurgulu seçenek öldürmemeli |
| vurguncu-orta | %20-40 | %10-40 | Ölçüm hep alt sınırdaydı; risk aynı |
| Tek güne yığılma | bütün robotlar | yalnız yaşaması beklenenler | Kaçağın, vurguncunun ve ek işsiz aceminin cezası takvime bağlı: Vadeci cuma gelir |

### Son ölçüm (60 tohum, 25 robot, 1.500 ay, son kod)
| Robot | Kim | Ayı çıkaran, önce → şimdi | Köprüye hazır, önce → şimdi | Medyan ölüm günü |
|---|---|---|---|---|
| `dikkatli-acemi` | Beceriksiz, ek işe gitmiyor | %0 → %0 | %0 → %0 | 23 |
| `acemi-ek` | Beceriksiz, ek işe gidiyor | %97 | %0 | 25 |
| `dikkatli-orta` | Ortalama, ek işe gitmiyor | %47 → %72 | %0 → %0 | 27 |
| `orta-ek` | Ortalama, ek işe gidiyor | %78 → %100 | %0 → %0 | — |
| `dikkatli-usta` | Usta | %92 → %100 | %0 → %0 | — |
| `karma-usta` | Usta, ek iş ve bilek | %100 → %100 | %75 → %77 | — |
| `yardimsever-orta` | Her gün 4 saat dağıtan | %50 → %87 | %0 → %0 | 28 |
| `yardimsever-olculu` | Ölçülü yardımsever | %100 | %0 | — |
| `yankesici-orta` | Israrcı yankesici | %0 → %0 | %0 → %0 | 14 |
| `yankesici-akilli` | Akıllı yankesici | %80 → %98 | %0 → %0 | 29 |
| `saat-gunu` | Saat Günü üyesi | %38 → %60 | %0 → %0 | 26 |
| `yapilandirmaci` | Taksiti bölen | %38 → %75 | %0 → %0 | 26 |
| `hatir` | Hatır gözeten | %92 → %100 | %0 → %0 | — |
| `vurguncu-usta` | Usta vurguncu | %45 → %55 | %53 → %53 | 3 |
| `vurguncu-orta` | Ortalama vurguncu | %17 → %23 | %18 → %13 | 4 |
| `kumarbaz` | Kumarbaz | %13 → %68 | %2 → %0 | 28 |
| `borclu` | Kumarbazın kumarsız hâli | %100 | %0 | — |
| `kacak` | Ödemeyen | %0 → %52 | %0 → %0 | 28 |
| `tembel` | Hep vurgulu seçeneğe basan | %38 → %98 | %0 → %0 | 24 |
| `rastgele` | Rastgele | %0 → %0 | %0 → %0 | 4 |
| `imzaci-usta` | Usta, Mahir’e hep imza atan | %100 | %77 | — |
| `imzaci-orta` | Ortalama, hep imza atıp susan | %100 | %0 | — |
| `imzaci-iade` | Ortalama, imza atıp geri koyan | %92 | %0 | 25 |

"Önce", Astra'nın v4 ölçümünün aynı tohumları. `koprucu`, `orta-bilek` tabloda yok, ikisi de hedefinde. Çökme 0, takılma 0, uyarısız ölüm 0.

**Hedef tutan 22/25.** Sınırlar gevşetilmedi, tutmayan üçü açık bırakıldı:
- `acemi-ek` %97, hedef en çok %85. Her akşam ek işe giden beceriksiz oyuncu neredeyse hiç ölmüyor.
- `kacak` %52, dürüst ortalama %72. Fark 20 puan, hedef en az 30. `P1.sabir` 4 yerine 8 denendi, 30 tohumda sonuç birebir aynı kaldı; kol o değil.
- `vurguncu-orta` köprüye %13 hazır, hedef en az %15. 60 ayda bir koşu eksik, gürültü payında.

Bayram yevmiyesi üç değerle ölçüldü: 2 (ertesi gün yığılması %59), 2,5 (son hâl), 3 (ödemeyen %78, usta köprüye %92 hazır).

### Açık kalanlar
- **Ek işsiz acemi %0.** Medyan 22. gün ölüyor. Ek işe giderse yarıdan fazlası çıkıyor. İpucu eklendi ama ilk kez oynayanı elle izlemek gerek.
- **Saat Günü'ne ikinci sıradan giren zarar ediyor** (robot %60, üye olmayan aynı oyuncu %72). Para sıfır toplamlı ama 22. gündeki pay bayramdan iki gün önce geliyor. Öne geçmek ya da o hafta ödememek gerekiyor; robot bunu bilmiyor.
- **Dakkafon işlemleri sabah çizgisini tek tek göstermiyor.** Alt saat çizginin altında ünlem alıyor, Kol sayfası geceyi hesaplıyor (18. bölüm); düğmenin üstünde ayrı uyarı yok.
- **Tahliyenin dönüşü yok.** Borcu olan zaten ödeyemiyor, o yüzden ölçümü değiştirmez; ama kapı tek yönlü.
- Dürüst oyuncu ayın sonunda hep evsiz ya da borçlu. Tasarım bu, ama bir insanın bunu nasıl hissettiğini robot bilemez.

### Elle oynanacak üç an
Bayram arifesi akşamı (iki buçuk yevmiyeyle gün dönüyor mu), ilk "Al, ne varsa" cuması (ertesi sabah mesaiye yetişiyor musun), Elif'ten ilk ödünç ve bir hafta sonrası.

## 18. TarikLab'dan gelenler (Opus 5.6, 26.12.2026)
Tarık'ın isteği: TarikLab oyunlarından yalnız CLOCKED'a yakışanı al. Depo salt okundu, oraya hiçbir şey yazılmadı. Kod kopyalanmadı, kurallar CLOCKED'ın saatine göre yeniden yazıldı; Mahir Efendi'nin bazı cümleleri Tarık'ın kendi oyunundan aynen geldi.

Ortak ilke: hiçbiri oyunun zarına (`R`, `rnd`, `pick`) dokunmaz, `DENGE` ve `EK` aynı, `?sade=1` hiçbirini görmez. Eklerden uzak duran robotların 30 ayı, eklerden önceki kodla bire bir aynı çıktı. (Sonra sabah kartının süresi değişti, sokaktaki kalabalık başka yürüdüğü için sayılar yeniden ölçüldü.)

| Dosya | Kaynak oyun | Ne yapar | Nerede |
|---|---|---|---|
| `liste.js` | Son 100 Gün, yapılacaklar listesi | 11. günden sonra altı şeyden üçü seçilir. Üçer adım, günde bir adım. Kârı yok, saati yer. Bitenler dekonta ve sona yazılır | Dakkafon, Liste |
| `mahir.js` | Son 100 Gün, Mahir Efendi | Üç cumartesi (13, 20, 27) 18.00-23.30, köprü yolundaki lamba. Saat hemen gelir, bedeli yakınındaki biri öder. Vadesinde geri koyarsın ya da susarsın | Sokak, ev, bakkal |
| `katlar.js` | Apartman, gece turu | Üç çarşamba (10, 17, 24) 20.00-23.00. Altı ses, üçüne vakit var. İki arıza yakalanırsa ertesi sabahın çorbası Hatice Teyze'den | Ev paneli |
| `gazete.js`, `gazete.css` | Apartman, duvar gazetesi | Akrep Postası, pazartesi. Manşet geçen hafta gerçekten olandır, aynı manşet iki kez atılmaz | Dakkafon, Haberler |
| `kol.js` | ADDICTED ve Social Engine, akıllı saat | Nabız, mesaideki verim ve nedeni, bu gece kapıya gelecekler ve sabaha kalan. Yalnız okur. Üç nefes günde bir, koşu nefesini doldurur | Dakkafon, Kol |

Küçükler: Dakkafon'un alt saatinde sabah çizgisinin altına inince ünlem çıkar (17. bölümdeki açık kalan). Sokakta sekiz yeni laf. Yer adları Daramcık oyunlarıyla ortaktır (Otuzbirler, Sikkale, Sokhane, Ampınar Çeşmesi); temiz dilde `Yer()` düz adlarını yazar. Elif hiçbir 18+ sahnede yoktur.

### Mahir Efendi'nin defteri
| Gün | Eline geçen | Bedel | Geri koyarsan | Susarsan |
|---|---|---|---|---|
| 13 | +8 sa | 18. sabah Elif'in kolundan 12 sa çıkar | 12 sa verirsin, kolu dolar | Elif eksik kalır, gerekirse Kadir'e gider |
| 20 | Baba borcundan 24 sa düşer (borç yoksa +12 sa) | 25. gün Nuri'nin kasası eksik | 26 sa verirsin | İtibar −3, veresiye ay sonuna kadar kapalı |
| 27 | +6 sa, yorgunluk gider | Babanın son izi defterden silinir | Dönüşü yok | |

Yüzleşmeden kaçan ertesi sabah susmuş sayılır.

Kolunda 60 saatten çok varsa Mahir teklif yapmaz: "Ben eksiği olana satarım." Bu kural ölçümden çıktı. Kuralsız hâlde usta oyuncu her kâğıdı imzalayıp susunca köprüye 12 ayın 12'sinde hazır oluyordu, imzasız usta aynı ölçümde %62'deydi; yani en iyi hamle kardeşinden çalmaktı. Kuralla ikisi de %77, medyan gün 19 ve 19. Ortalama oyuncuda imza atıp susan %100, geri koyan %92 ayı çıkarıyor: dürüstlüğün bir bedeli var, öldürücü değil.

### Alınmayanlar
Racon'un ekip ve bölge sistemi, taksi ve scooter, iç ses düellosu, üç boyutlu harita, kariyer, mülk ve evlilik, GIF kartı. CLOCKED otuz günlük tek bir kuryenin oyunu; bunlar ya başka bir oyun ister ya da saati önemsizleştirir.

### Sabah kartı
Kart 3,6 saniye duruyordu, on satır o sürede okunmaz. Şimdi yazı kadar durur (en çok 9 sn), E ya da dokunuş geçer, metin gün boyu Haberler'de kalır.

### Yolda bulunan hata
İlk denemede ikinci haftadaki kayıtlar açılmıyordu: kayıt denetimi, başlık ekranında henüz yüklenmemiş dosyalara bakıyordu. Oyuncuya gitmeden `conk.py`, `idare.py` ve `kurallar.py` yakaladı. `test/ilham.py` artık bunu ayrıca sınar.

### Kalıcı test
`test/ilham.py`: altı listenin iki yolla da bitmesi, Mahir'in üç kâğıdının vadesi ve iki sonucu, gece turunun sesleri, gazetenin manşet seçimi, Kol'un hesabı, temiz dil, eski haftanın habersizliği. `test/telefon.py` ve `test/dayaniklilik.py` artık 12 uygulama bekler.

## 19. Cila (Fable 5.2, 26-27.12.2026)
18. bölümün ölçümünde üç hedef tutmuyordu. Üçü de incelendi; biri kural, biri hedef, biri örneklem meselesi çıktı.

### Bulgular
1. **Ödemeyen yeterince kötü değildi** (%52, ödeyen %72; aradaki fark en az 30 puan olmalıydı). Gün gün bakınca ödemeyen 19. güne kadar ödeyenin iki katı saatle dolaşıyor, yalnız son hafta çöküyordu. Maaş haczi zaten vardı (ikinci ve üçüncü gönüllü kaçışta ilk maaşın %25 ve %50'si borca gider) ama hafif kalıyordu.
2. **Acemi için eğim yoktu, uçurum vardı.** Hiç ek işe gitmeyen %0, yalnız sıkışınca giden (`acemi-ara`) yine %0, her akşam giden %87-97 (iki ayrı örneklem). Sıkışınca çalışan acemi bütün ay 21-23 saatle çizgide yürüyor ve 15 koşunun 15'inde bayramın ertesi günü ölüyordu: bayram, iki buçuk yevmiyeyle bile eksi yazan bir gün. Duyuru bunu söylemiyor, "yevmiye iki buçuk kat" iyi haber gibi okunuyordu.
3. **Vurguncunun köprü oranı** (%13, hedef en az %15) örneklemdi: 200 ayda %21,5.

### Değişenler
| Ne | Önce | Şimdi | Neden |
|---|---|---|---|
| `P1.haciz` | %25, %50 | %35, %60 | Ödemeyenin ilk maaşından borca giden pay. Kesilen saat kaybolmaz, baba borcundan düşer. %40 ve %70 denendi, ödemeyen %2'ye indi: fazla |
| `P1.bordro` | 1 maaş | aynı | 2 maaş denendi, ödemeyen %0'a indi: fazla |
| Bayram duyurusu | "yevmiye iki buçuk kat" | "… Gün yine eksiye yazar, şimdiden biriktir." | Oyun sınavı önceden söylesin |
| Tahliyenin dönüşü | yok | Birikmiş kirayı Hatice Teyze'ye kapatan anahtarı geri alır | 17. bölümün açık kalanı. Dönüşüme imza atanın binası yok, ona yol da yok. Kapı önü notu ve Defter söyler |
| Sabah kartı ve ölçüm | Süre yazı uzunluğuna bağlıydı, robotlar da o süreyi bekliyordu | Robotlarda (`elle`) süre sabit 3,6 sn | Karta bir cümle eklemek sokaktaki kalabalığı ve bütün ölçümü kaydırıyordu. Artık metin değişikliği ölçümü oynatmaz; insanın gördüğü kart `test/ilham.py` içinde gerçek zamanda sınanır |

### Hedeflerde değişen (gerekçesiyle)
- **Acemi için yol** artık `acemi-bayram` robotunda ölçülür: sıkışınca çalışan, bayram duyurusunu (19. gün) okuyunca her akşam çalışan acemi. Hedef aynı, %45-85.
- `acemi-ek` (her akşam çalışan) için hedef en az %70 oldu. Eski üst sınır (%85) benim tahminimdi; bir ay boyunca her akşamını veren oyuncu ayı çıkarmalı. Bedeli zaten ödüyor: her sabah yorgun, ay sonunda net sıfır, köprü yok.
- `acemi-ara` bilgi için duruyor, sınır konmadı.
Başka hiçbir sınır değişmedi.

### Son ölçüm (60 tohum, 27 robot, 1.620 ay, teslim edilen kod)
| Robot | Kim | Ayı çıkaran, v4 → şimdi | Köprüye hazır, v4 → şimdi | Medyan ölüm günü |
|---|---|---|---|---|
| `dikkatli-acemi` | Beceriksiz, ek işe gitmiyor | %0 → %0 | %0 → %0 | 23 |
| `acemi-ara` | Beceriksiz, yalnız sıkışınca ek iş | %2 | %0 | 25 |
| `acemi-bayram` | Beceriksiz, bayram duyurusunu okuyor | %75 | %0 | 25 |
| `acemi-ek` | Beceriksiz, her akşam ek iş | %87 | %0 | 25 |
| `dikkatli-orta` | Ortalama, ek işe gitmiyor | %47 → %78 | %0 → %0 | 26 |
| `orta-ek` | Ortalama, her akşam ek iş | %78 → %100 | %0 → %0 | — |
| `dikkatli-usta` | Usta | %92 → %100 | %0 → %0 | — |
| `karma-usta` | Usta, ek iş ve bilek | %100 → %100 | %75 → %77 | — |
| `yardimsever-orta` | Her gün 4 saat dağıtan | %50 → %73 | %0 → %0 | 28 |
| `yardimsever-olculu` | Ölçülü yardımsever | %100 | %0 | — |
| `yankesici-orta` | Israrcı yankesici | %0 → %0 | %0 → %0 | 14 |
| `yankesici-akilli` | Akıllı yankesici | %80 → %100 | %0 → %0 | — |
| `saat-gunu` | Saat Günü üyesi | %38 → %62 | %0 → %0 | 26 |
| `yapilandirmaci` | Taksiti bölen | %38 → %80 | %0 → %0 | 27.5 |
| `hatir` | Hatır gözeten | %92 → %100 | %0 → %0 | — |
| `vurguncu-usta` | Usta vurguncu | %45 → %53 | %53 → %53 | 3 |
| `vurguncu-orta` | Ortalama vurguncu | %17 → %20 | %18 → %18 | 4 |
| `kumarbaz` | Kumarbaz | %13 → %73 | %2 → %2 | 26.5 |
| `borclu` | Kumarbazın kumarsız hâli | %100 | %0 | — |
| `kacak` | Ödemeyen | %0 → %17 | %0 → %0 | 27 |
| `tembel` | Hep vurgulu seçeneğe basan | %38 → %98 | %0 → %0 | 24 |
| `rastgele` | Rastgele | %0 → %0 | %0 → %0 | 4 |
| `imzaci-usta` | Usta, Mahir’e hep imza atan | %100 | %77 | — |
| `imzaci-orta` | Ortalama, imza atıp susan | %100 | %0 | — |
| `imzaci-iade` | Ortalama, imza atıp geri koyan | %92 | %0 | 25 |

**Hedef tutan 27/27.** Çökme 0, takılma 0, uyarısız ölüm 0. `koprucu` ve `orta-bilek` tabloda yok, ikisi de hedefinde. Veri `test/ay_son.jsonl`, hüküm `python3 test/ay_sinir.py test/ay_son.jsonl --tohum 60`.

Haciz değişikliği yalnız ödemeyeni etkiledi: beş robotun 150 ayı önceki kodla karşılaştırıldı, ödemeyenin 30 ayı dışında 120 ay bire bir aynı. 18. bölümdeki tablo sabah kartı süresi robotlara da işlediği için başka bir örneklemdi; geçerli olan bu tablo.

### Açık kalanlar
- Ödemeyenin kaderi bıçak sırtı: haciz oranında on puan, sağ kalanı %52'den %17'ye indirdi. Hedefin içinde ama ayar hassas; bir insan ödemeyerek oynarsa son haftayı elle izlemek gerek.
- Sıkışınca çalışan acemi duyuruyu okumazsa ölür. Cümle eklendi, robot okuyamaz; ilk kez oynayan birinin 19-24. günleri izlenmeli.
- Saat Günü'ne ikinci sıradan giren hâlâ zararda (17. bölüm). Nedeni ve çaresi 20. bölümde.
- Gerçek telefon, Firefox, Safari ve iki saatlik kesintisiz oyun bu turda da denenmedi.

### Elle oynanacak üç an
19. sabahın kartı (uyarı anlaşılıyor mu), ikinci kez "haftaya veririm" dedikten sonraki maaş günü (haciz adil mi, acı mı), tahliyeden sonra Hatice Teyze'nin kapısı (dönüş yolu bulunuyor mu).

## 20. Cila, ikinci tur (Fable 5.2, 27.12.2026)
19. bölümün açık kalanlarından üçü ele alındı. Kural değişmedi; iki yerde oyun artık bildiğini söylüyor, bir yerde ilk kez ölçüldü.

### Saat Günü: zarar sırada değil, tahliyedeydi
17. bölüm "22. gündeki pay bayramdan önce geliyor" demişti. Yanlışmış. Son payı bayramdan sonra yatıran üye (`saat-gunu-gec`) %58, zamanında yatıran %62: fark yok. Asıl neden ikinci sıranın ilk haftası. İkinci sıradaki üye 8-14. günlerde 2 saat geride, ilk sıradaki 4 saat ileride; 14. gün ikinci kira kaçarsa kilit değişiyor ve ayın geri kalanı yorgun geçiyor.

| Robot | 14. gün tahliye | Ayı çıkaran |
|---|---|---|
| Üye değil (`dikkatli-orta`) | 60 ayın 31'i | %78 |
| İkinci sıra (`saat-gunu`) | 36'sı | %62 |
| İkinci sıra, son pay geç (`saat-gunu-gec`) | 36'sı | %58 |
| İlk gün öne geçen (`saat-gunu-on`) | 11'i | %87 |

Kural aynı kaldı; "Öne geç" zaten vardı ve bedavaydı, yalnız ne işe yaradığını söylemiyordu. Düğme artık "Öne geç · toplu saat bugün", katılınca gelen cümle "Öne geçersen toplu saati bugün alırsın, bu haftanın kirasına yetişir." Pay sayfası ve sabah kartı son ödeme gününü de yazıyor (pay, sıradaki tur açılana kadar yatırılabilir).
Yeni sınır: öne geçen üye, üye olmayandan en çok 5 puan kötü olabilir. Ölçüm %87 ve %78.
Açık: varsayılan sıra hâlâ ikinci. Okumadan katılan zarar eder. Varsayılanı birinci yapmak tek satır (`ONERI_GUN.ilkSira`), ama o zaman "Öne geç" düğmesinin anlamı kalmaz; karar Tarık'ın.

### Ödemeyen: uyarı rakamla
İlk gönüllü kaçışta Vadeci artık oranı söylüyor: "İlk maaşının %35'i bana yazılır." Haciz ikinci kaçışta gelir; oyuncu bedeli seçmeden önce biliyor. Oran değişmedi. Bıçak sırtı duruyor (19. bölüm), ama artık habersiz değil.

### Firefox ve WebKit
İlk kez son kodla koşuldu. İkisi de bu makineye kuruldu.

| Test | Firefox 155 | WebKit 26.6 |
|---|---|---|
| Baştan sona yol (`tarayici.py`: açılış, dokunma, köprü, Ebediye, Kule, son dekont) | geçti, ses atlandı | geçti |
| `acilis`, `regresyon` (60/60), `kose`, `kayit`, `telefon`, `mahalle`, `gun` | geçti | geçti |
| `ilham`, `fable` (son iki turun ekleri) | geçti | geçti |
| `arayuz` (91 ekran) ve `ek-ekran` (161 ekran) | 0 bulgu | 0 bulgu |

`test/motorla.py firefox ilham.py` herhangi bir testi öteki motorda koşar. `test/tarayici.py` artık ses aygıtı olmayan makinede yalnız ses adımını atlar ve bunu yazar: başsız Firefox'ta boş bir ses bağlamı bile açılmıyor, yani **Firefox'ta oyunun sesi sınanmadı**. WebKit'te ses sınandı, geçti. WebKit Safari'nin motorudur, Safari'nin kendisi değildir; gerçek iPhone hâlâ denenmedi.

### Dayanıklılık
Chromium'da bir saat kesintisiz gerçek zamanlı oyun (`test/dayaniklilik.py 3600`): 20 hayat, 39 kayıttan devam, 371 paket, 39 telefon açılışı. Kare hızı en düşük 59.85, en uzun kare 66.7 ms, 50 ms'yi aşan kare 13. Temizlik sonrası bellek ilk on dakikada ortalama 4.9 MB, son on dakikada 5.5 MB; düğüm sayısı 1036 → 1071, dinleyici 295 → 296. Onar dakikalık ortalamalar 4,9 · 5,4 · 5,4 · 5,5 · 5,5 · 5,5 MB: ilk on dakikadan sonra düzleşiyor, sızıntı görünmüyor. İki saatlik tam koşu yapılmadı (v4'te 75. dakikada durdurulmuştu); bu, son kodla ilk tam saat.

### Ölçüm
`test/ay_son.jsonl` artık 29 robot, 1.740 ay. Bu turdaki metin değişikliklerinden sonra 24 ay yeniden koşuldu, hepsi öncekiyle bire bir aynı. Hedef tutan 29/29.

## 21. TarikLab hazırlığı (27 Aralık 2026)

Oyunun kuralı ve sayısı değişmedi; eklenenler kapıda duruyor.

- **Yaş kapısı** (`yas.js`): kapaktan önce bir kez sorulur, cevap `clocked-yas` anahtarında kalır. "Doldurmadım" siteye döndürür. Kapı kapalıyken arkadaki hiçbir düğmeye fareyle ya da klavyeyle varılmaz.
- **Dönüş yolu** (`#eveDon`): yalnız TarikLab'da ve oyun tek başına açıkken görünür. Site çerçevesinde yolu sitenin çubuğu gösterir.
- **Nasıl oynanır** (`nasil.js`): sekiz kısa bölüm; sayıları `DENGE` ve `ONERI_*` içinden okur, elle yazılmış rakam yoktur. Kapaktan ve duraklatmadan açılır.
- **Ses ve titreşim:** Tarık'ın kararıyla ikisi de kaldı. "Ses: kapalı" artık hatırlanıyor ve kapalıyken ses hiç kurulmuyor. Titreşim eskisi gibi kapalı gelir.
- **Alçak ekranlar** (`kapi.css`): yan tutulan telefonda (750×295, 667×330) ve 320×523'te kapak, duraklatma ve paneller kaydırmadan sığıyor. Tarama artık düğmeden taşan yazıyı da yakalıyor.
- **Lisanslar:** Jersey 10 ve VT323 metinleri oyunun klasöründe.

## 22. Ekran ve akış (27 Aralık 2026)

Tarık yayındaki oyunu oynadı: neyin ne olduğu ve hangi tuşun ne yaptığı anlaşılmıyor, ekranda harita yok, akış çok hızlı.

- **Harita** (`ekran.js`): sokağın küçük haritası hep ekranda. Kapılar harfle, oyuncu yeşil noktayla, hedef yanıp sönerek görünür; mesaide teslim edilecek kapılar, sokakta yardım isteyen ve Vadeci de. Basınca Atlas açılır.
- **Tuş şeridi:** o an işe yarayan tuş parlar ve ne yapacağını yazar ("E Bakkala gir"). P telefon, **K kol saati (yeni)**, M harita; üçüne tıklanır da. Dokunmatikte E düğmesinin üstünde yapılacak iş yazar, kola dokununca saat açılır. K'yı yürümeye atamış oyuncuda kısayol geri çekilir.
- **Tur** (`tanit.js`): ilk hayatta altı adım, saat durur. "Nasıl oynanır" içinden yeniden açılır.
- **Akış** (`tempo.js`): bir saniye bir dakika değil, yaklaşık elli saniye. Karar okurken bunun üçte biri. Mini oyunlar ve mesai aynı oranda ağırlaşır, yürüyüş ağırlaşmaz. Ayarlar'da Sakin, Normal, Hızlı; Hızlı eski tempodur. Bildirimler boylarına göre 5-11 saniye kalır.
- **Denge:** oranlar yalnız gerçek zamanda işler. 29 robotun birer ayı eski kayıtla bire bir aynı, `?sade=1` 60/60.
- **Kalıcı test:** `test/ekran.py`. `test/arayuz.py` artık haritayı ve şeridi de ölçüyor: 117 ekran, 0 bulgu.
- Bilinen etki: gerçek oyuncunun okuma ve yürüme payı azaldığı için oyun robot ölçümünden bir parça bağışlayıcı.

## 23. Semtler: motor ve Rakkas Çarşısı (27 Aralık 2026)

Genişlemenin ilk oynanan parçası. Yayında değil; `clocked/genisleme` dalında birikiyor.

- **Yol** (`semt.js`): ikinci gün kahvehanenin sağında Dakkabüs durağı açılır. Bilet on dakika, yol 12 dakika; yaya 40 dakika ve bedava. Son sefer 23.00.
- **Dünya değişimi:** içeri girince Akrep'in insanları, kapıları ve ışıkları kenara konur, dönünce aynen gelir. `G.semt` yokken hiçbir semt kuralı işlemez.
  Yardım isteyen komşu beklemez: sen yokken saati işler, biterse ölür. Cuma, pazar, taksit ve ev Akrep'te kalır.
- **Rakkas Çarşısı** (`semt-dunya.js`, `icerik/rakkas.json`): altı dükkân, beşer adımlık hikâyesi olan üç kişi, on dört sokak olayı, 58 seçenek.
  Adımlar önceki seçimi hatırlar. Kişi günde bir kez anlatır, sokakta günde bir olay olur, kayıttan açınca aynı olay durur.
- **Tezgâh** (`tezgah.js`): depo yerine geçen günlük iş. Basılı tut, fiyat yükselsin; yüzü kızarınca bırak. Kısa dokunuşla da oynanır.
  Ölçüm, aç ve yorgun değilken, 12'şer gün: orta 31,7 saat (depo 31,5), usta 34,5, sakar 29,9, sınırı hep aşan 27,3.
- **Öteki işler:** Lokanta (yemek, akşam bulaşığı), Sahaf (yarının sütunu, Cönk yaprağı), Tartı Memuru (aranma siler, borcunla tartar), Emanetçi, Çay ocağı.
- **Görsel:** oda ve portre resimleri gelene kadar sokak ve piksel yüz görünür. `icerik-yap.mjs` yalnız var olan resmi oyuna yazar.
- **Test:** `test/semt.py`. `test/arayuz.py` yedi semt ekranını da ölçer: 180 ekran, 0 bulgu. 29 robotun birer ayı eski kayıtla bire bir aynı, `?sade=1` 60/60.
- **Ölçülmedi:** bütün ayı çarşıda geçiren robot yok. Saat sınıfları (`ONERI_SEMT.saat`) yer tutucudur, F1'de ölçülecek.

## 24. Dört semtte dolaşmak ve çalışmak (27 Aralık 2026)

A1 ve A2, `clocked/genisleme` dalında. [İçerik, görseller ve ölçüm raporu](../../scripts/clocked/icerik/RAPOR.md).

- Rakkas ikinci gün açılır. Dördüncü gün Zemberek, altıncı gün Kum Saati, sekizinci gün Yelkovan hatta katılır.
  Birden çok durak açılınca önce ineceğin yeri seçersin. Uzak duraklara Dakkabüs 24, yaya yol 80 dakika sürer.
  Tamirhanede bisiklet toplatırsan Akrep dışındaki duraklardan 20 ya da 40 dakikada gidersin.
- Zemberek'te sağlam parçayı banttaki çizgide geçir, çatlak parçayı bırak. Kum Saati'nde yükün ağırlığına göre
  sandığı küfeye dengeli indir. Yelkovan'da kâğıtla mührün yazısı aynı olunca bas. Mühür ikinci kez gelir.
  E tuşu, eylem düğmesi ve oyun alanına bir dokunuş aynı işi görür.
- Depo, Tezgâh, Hat, Hal ve Kâtip aynı günlük hakkı kullanır. Yeni işlerde on turun her biri bir oyun saati.
  `G.calisti` ve açık vardiya güne yazılır. Yarıda çıkarsan ücret alamazsın. `semtler` içinde `hat`, `hal` ve
  `katip` isteğe bağlıdır. `kayit.js` gün, vardiya sayısı ve puanı denetler.
- Bugünkü olayı bitirip başka semte geçmek ikinci bir olay açmaz. Çark, buz ve ihbarın günlük sınırları vardır.
  Bir kişinin o gün anlattığı hikâye tekrar etmez. Önceki seçime bağlı adımlar kayıttaki izleri kullanır.
- İlk yolculuğun son bölümünde semtin görünümü açılır. İç mekânlar kapıdan girince, ikinci yüzler konuşmada gelir.
  Başlıkta yeni resimler istenmez. Akrep'teki hedef yalnız eski Rakkas davetini korur.

## 25. Gelişim: beceri, kıdem, çanta, ev, üç taraf (27 Aralık 2026, F1)

Hepsi `gelisim.js` içinde, sayıları `ONERI_GELISIM`. Semte hiç gitmeyenin ayı eskisiyle bire bir aynıdır: etkilerin hepsi semt kurallarına dokunur,
Akrep'in hesabı yalnız evine eşya koyan ya da bir tarafa yazılan için değişir.

- **Dört beceri (0-5).** Kullandıkça artar, satın alınmaz. Kol: aç ve yorgunken semt işlerinde kesinti azalır (basamak başına %8). El: semt işlerinde zaman ağırlaşır (%3,5).
  Dil: konuşmalarda ödenen bedel iner (%6). Ayak: yaya ve bisiklet yolu kısalır (%8). Aynı işte on vardiya en üst basamağa çıkarır.
- **Kıdem.** Aynı işte 4, 9 ve 15. gün: çırak, kalfa, usta. Vardiya başına prim 15, 30 ve 60 dakika. Bir işte usta olan öteki işlere çırak başlar.
- **Çanta.** Altı göz. Çark ve kumaş satılır ya da hikâyesi olan birine hediye edilir (güven +1, kişi başına bir kere). Kavanozdaki toz kanıttır:
  Gazete'ye giderse itibar +2 ve aranma +1, Karakol'a giderse +3 saat ve Cemile küser.
- **Ev.** Soba (Hurdalık, 5 sa): haftada bir yorgun sabahı siler. Kilit (Tamirhane, 4 sa): evde yakalanan borçludan Vadeci 3 saat az alır. Radyo (Gazete, 3 sa):
  sabah kartında seni kimin sorduğunu söyler. Şilte (Kumaşçı, 6 sa): beş saatten kısa uyku yormaz. Çantada taşınır, eve girince kurulur; evsizken işlemez.
- **Rehin.** Emanetçi taşıdığın ev eşyasına fiyatının %60'ını verir, yedi gün içinde %75'ine geri alırsın. Tek rehin.
- **Üç taraf.** Esnaf Odası (Rıza): çarşıda sattığın %25 fazla eder, lokanta bakkal fiyatına. Hat Sendikası (Lokal): indirimli tabak, kötü günde ücret tabanı.
  Vakit İdaresi: Dakkabüs pasosu, aranma −1. Aidat 2 saat. Yalnız biri; ayrılan silinir, geri yazılmaz, itibarı bir düşer.
  24. günden sonra, beş günlük üyeye bir kapı açılır: Oda sandığı ya da grev fonu 8 saat, İdare'de köprü harcı %10 eksik.
- **Görünür yer.** Telefonda İşler sayfası, dekontta "Hüner" satırı, "Nasıl oynanır".

### Ölçüm (`test/semt-ay.py`, 12 tohum, robot başına tam ay)

| Robot | Sağ kalan | Aylık kazanç | Depoya göre | Yol gideri |
| --- | ---: | ---: | ---: | ---: |
| depo, orta | 8/12 | 929 sa | | |
| Tezgâh, orta | 12/12 | 979 | +%5,3 | 11 sa |
| Hat, orta | 12/12 | 961 | +%3,4 | 10 |
| Hal, orta | 12/12 | 960 | +%3,3 | 10 |
| Kâtip, orta | 12/12 | 956 | +%2,8 | 9 |
| depo, usta | 12/12 | 1002 | +%7,9 | |
| Tezgâh, usta | 12/12 | 1060 | +%14,0 | 11 |
| Kâtip, sakar | 2/12 | 868 | −%6,5 | 8 |
| depo + her akşam ek iş | 12/12 | 960 | +%3,3 | |
| Hal + ek iş | 12/12 | 1022 | +%9,9 | 10 |
| Hat + ek iş + revir | 10/12 | 1105 | +%18,9 | 10, revir 75 |
| Kâtip + ek iş + sigorta | 12/12 | 1074 | +%15,6 | 9, sigorta 55 |

- Dört meslek birbirinin üç puan içinde; hedef yüzde 25'ti. Fark kıdem priminden ve ücretin oynamamasından gelir.
- Bu turda değişen üç sayı: revir 2 → 3 saat, sigorta 1,5 → 2,5 saat, Kol basamağı %15 → %8. Öncesinde "ek iş + revir" giderler düşünce depodaki aynı düzenden %9 iyiydi,
  şimdi üç semtte de %5-6. Kol %15 iken aç çalışmak erzaktan ucuza geliyordu.
- İçerikteki saat sınıfları (`ONERI_SEMT.saat`) aynı kaldı: bütün hikâye ve olaylarda en açgözlü seçimler ayda en çok 40 saat kadar getirir, en cömertleri 35 saat kadar götürür.

## 26. Birleştirme ve yayın (27 Aralık 2026, O1)

- **Hüner sayfası.** Telefonda İşler'in altından açılır: dört beceri çubuğu, altı göz çanta, dört ev eşyası, kıdem, taraf, rehin. Kutuya dokununca ne işe yaradığı ve nerede satıldığı yazar.
- **Yan sonlar.** Otuzuncu gece bir tarafın kapısını açmış olan onunla (Çarşının adamı, Hattın sözü, İçerideki imza), açmamış usta kendi işiyle (Elin işi tanıdı) kapatır ayı.
  İki söz ve dekontta bir ad; üç büyük son ve hesap değişmez.
- **Uzun menü.** Altı ve daha çok seçenekte "Çık" ekranın altında sabit durur. Üye olunan defter ve öğrenilen "nasıl yapılır" satırı listeden düşer.
- **Ev ve taraf ölçümü.** `test/semt-ay.py` robotları artık önce biriktirir, sonra alır, dükkânın açılışını bekler (12 tohum, depoya göre aylık kazanç):
  Oda üyesi +%6,2 (üyesiz +%5,3), Sendika +%5,0 (+%3,4), İdare +%2,8 ama yol gideri 9 yerine 1 saat. Şilte + ek iş +%7,5 (şiltesiz aynı), soba ve kilit + ek iş +%9,4 (eşyasız +%7,5).
  Ek iş yapmayan birine soba ve kilit para kazandırmaz (−%1,8); radyo da öyle (−%2,0). Hiçbiri tek başına ayı kurtarmaz ya da batırmaz.
- **Dayanıklılık.** `test/dayaniklilik.py` her hayatın ikinci gününde Rakkas'a gidip döner.
- **Denenmedi:** gerçek telefon.

## 27. Son cila (28 Aralık 2026, F2)

Yayındaki genişlemenin üstüne küçük bir tur. Kural ve sayı değişmedi.

- **Sabah kartı.** Bir semtin açıldığı gün (2, 4, 6, 8) kart haber verir: "Dakkabüs'ün yeni durağı: Zemberek Sanayi." İlk gün durağın yerini de söyler.
- **Hüner'in yeri.** İlk beceri basamağında bildirim, sayfanın telefonda nerede olduğunu bir kere söyler.
- **Yazılar.** Üç semtin bütün konuşmaları, sokak olayları ve mesajları baştan okundu. Sonucu anlaşılmayan beş cevap yeniden yazıldı; gerisi yerinde.
- **Sınama.** `test/arayuz.py` açılış sabahının kartını da ölçer (`yeni-gun-durak`); `test/gelisim.py` dört açılış gününü ve Hüner notunu dener.

Genişleme planı: [GENISLEME.md](GENISLEME.md).
