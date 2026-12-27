# CLOCKED · Genişleme

## A1 · Metin ve çizimler

Üç yeni semtte toplam 18 yer, 45 hikâye adımı, 42 sokak olayı, 72 çift kalabalık sözü, 18 mesaj ve 30 iş sözü hazır. Dokuz kişinin her birinde reddetmenin açtığı bir konuşma var. 87 karar çiftinin tümünde her iki seçeneğin de en az bir sayısal avantajı var. Saat sınıflarının nihai ekonomik değerleri henüz ölçülmedi.

Dört varış, 12 iç mekân ve 12 kişinin ikişer yüzü yerleşik ChatGPT görsel üreticisiyle çizildi. [Tam tarifler](gorsel-tarifleri.md) ve WebP dosyaları bu dizinde. 40 dosya toplam 768.700 bayt. Denetçi dört semti de tam buldu. Paketleyici 40 resmi oyuna kopyaladı. Node sınaması dosyaların bire bir aynı olduğunu ve boyutlarını doğruluyor.

## A2 · Oynanış

Zemberek Sanayi (−1), Kum Saati Sahili (+2) ve Yelkovan Meydanı (−2) sırasıyla 4, 6 ve 8. gün açılır. Üç sokakta toplam 18 kapının hizmeti var. Rakkas dâhil dört semtte ilk yolculuğun sonunda varış resmi, içeride mekân ve hikâyenin belirli bir adımında ikinci yüz görünür.

- Hat’ta sağlam parçayı çizgide geçir, çatlağı beklet. Hal’de yükü dengele. Kâtip’te dilekçeyle mührün yazısını eşleştir.
- Tek tuş, düğme ve ekrana dokunma çalışıyor. Ortak günlük hak işe başlarken kaydoluyor. Yarım vardiyayı yenilemek ödeme yapmıyor. Çark, buz, ihbar ve sokak olayı günlük sınırlı.
- Akrep’in hedefini korumak için bisikleti yalnız diğer semtlerden çıkarken sundum. Çoklu durakta önce varış yeri seçiliyor. Böylece küçük ekranda son seçenek de görünüyor.

### Motorda gereken değişiklikler

`index.html` altı betiği sırayla yükler. `semt.js` ortak vardiyayı, hizmet kapısını, yolculuğu ve görsel yüklemeyi yönetir. Bütün seçenekler ücretliyse vazgeçmek konuşmayı tüketmez. `atlas.js` semtte yarım bırakılan rotayı temizler. `ekran.js` ve `ekran.css` iş tahtası, yol, küçük harita ve bildirim çakışmalarını giderir. Gece kulübünde aile göstergesi gizlenir. `nasil.js` yeni işleri açıklar.

`kayit.js` isteğe bağlı `semtler.hat`, `hal` ve `katip` alanlarında vardiya sayısını, puanı ve açık vardiyanın gününü denetler. Semtte kayıt alınırken Akrep’te yardım bekleyenlerin geçen süresi hesaba katılır. Kayıt anahtarları ve `veri.js` aynı kaldı.

### Ölçülenler

Yerel Chromium’da her profil için 12 vardiya. Tok, dinç, zamanında gelen oyuncunun ortalama brüt ücreti saat cinsinden.

| İş | Orta | Usta | Sakar | Açgözlü |
| --- | ---: | ---: | ---: | ---: |
| Tezgâh | 31,74 | 34,50 | 29,92 | 27,30 |
| Hat | 31,49 | 34,50 | 29,94 | 27,30 |
| Hal | 31,47 | 34,50 | 29,35 | 27,30 |
| Kâtip | 31,50 | 34,50 | 30,00 | 29,10 |

Üç yeni işte vardiyanın kendisi 600 dakika. Kapı konuşmasıyla birlikte yaklaşık 601 dakika. İlk giriş ve ilk çizim ölçümlerinde en yüksek süre 35,4 ms oldu. Oyun 7.749.697 bayt. Yeni 40 resim başlıkta istenmiyor. Yerel dosyadan 390 × 632 boyutta dönüşümlü 12 açılışta sayfa yükleme süresinin ortancası başlangıçta 123,95 ms, genişlemede 115,75 ms. Bu tek makine ölçümünde başka kontroller de çalışıyordu.

- `semt.py` dört semtte 232 seçenek, kapılar, yol, Atlas, günlük sınırlar, vardiyalar ve kayıt yükleme kontrollerini geçti. Başlangıç sürümünde oluşturulan bir Rakkas kaydıyla yeni sürümde Yelkovan’a ve Akrep’e gidildi.
- `ekran.py`, `kayit.py`, `atlas.py` geçti. `arayuz.py` ilk turda durak menüsünde 20 bulgu verdi. İki adımlı menüyle 495 ekranda sıfır bulgu çıktı. Ardından elle fark edilen bildirim çakışması için ölçüm güçlendirildi. Düzeltilen 55 sokak görünümü ve ayrıca 11 kulüp görünümü temizdi.
- `regresyon.py` sade sürümde 60/60. Akrep’te 30 güne yayılan 240 örnekte hedef, saat ve rastgele çekiliş sayısı başlangıçla aynıydı.
- Tam içerik denetimi ve paket karşılaştırması temiz. CLOCKED ve sessizlik için Node 17/17. Typecheck geçti. Lint 0 hata, değiştirilen dosyaların dışında 66 uyarı verdi.

### Eksik ve belirsiz kalanlar

- Dalda `test/ay_son.jsonl` yoktu. İstenen dosyayla karşılaştırma doğrulanamadı. Bunun yerine `0460461` ve genişlemede `python3 test/ay.py /tmp/ay.jsonl 1` eşdeğer çıktıları robot adına göre karşılaştırıldı. 29/29 robotun bütün alanları aynı. Bu sonuç Akrep’teki ayı kapsar.
- Firefox istek üzerine çalıştırılmadı. Fiziksel telefon, WebKit ve gerçek bağlantıda açılış ölçülmedi. Yeni semtlerde tam ay ekonomisi, insan oyuncunun zorluk algısı ve tüm hizmet birleşimleri ölçülmedi. Saat sınıfları F1’de dengelenecek. Görsellerin hak kaydındaki inceleme durumu REVIEW.
