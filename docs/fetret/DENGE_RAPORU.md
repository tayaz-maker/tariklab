# FETRET bot dengesi raporu

Ölçüm komutu: `node scripts/fetret-denge.mjs --oyun 1000` (her şehzade için 1000 oyun: 500 tarihî, 500 alternatif kip; toplam 4000 oyun; zorluk Şehzade; tohum `denge-0 ... denge-499`). Oyuncunun koltuğunda kurallarla oynayan bot oturur; aynı tohum aynı sonucu verir.

Üç sonuç vardır: **zafer** (1413 yazında hayatta kalan tek şehzade), **ölüm**, **fetret** (hayatta ama taht paylaşılıyor; kazanma sayılmaz).

## Hedef

Şehzadeler bilerek eşit değildir (görev: Süleyman zengin, Mehmed sabırlı, Musa yüksek risk, İsa zor mod). Hedef bantları (K-91): Süleyman zafer %25-35, Mehmed %20-30, Musa %10-18, İsa %5-10; fetret oranı düşsün.

## Ayardan önce (800 oyun, tohum denge-0 ... 99)

| Şehzade | Zafer | Ölüm | Fetret |
|---|---|---|---|
| Süleyman | %24,5 | %38 | %37,5 |
| Mehmed | %20 | %25 | %55 |
| Musa | %3 | %57 | %40 |
| İsa | %1,5 | %69 | %29,5 |

Tanı: (1) oyunların üçte birinden çoğu sonuçsuz bitiyordu; fetretle biten 121 oyunun 114'ünde rakipler aynı yakadaydı ve aralarında ahit yoktu, yani engel coğrafya ya da antlaşma değil, orduların birbirinden kaçıp boş il değiş tokuş etmesiydi. (2) Musa ve İsa botu kendisinden kat kat güçlü kardeşin üstüne yürüyüp ilk bozgunda boğduruluyordu (İsa'nın 41 ölümünün 39'u esir düştüğü mevsim).

## Yapılan ayarlar

| Ayar | Değer | Gerekçe |
|---|---|---|
| Ordu avı (`ORDU_AVI`) | 24. mevsimden sonra rakibin ordusunun bulunduğu ile mevsim başına +1,5 öncelik; iki kardeş kalınca +10 | 1410-1413'ün belirleyici olayları meydan muharebeleriydi; il kapmak savaşı bitirmez. |
| Hâkimiyet (`SAVAS.hakimiyetArtis`) | 24. mevsimden sonra il payı farkı, mevsim başına 5 puanla birlik farkına eklenir | Geç oyunda illerin çoğunu tutanın sancağı ağır basar; asker güçlüye geçer (1411'de Süleyman'ın, 1413'te Musa'nın ordusu böyle çözüldü). |
| Geç oyunda yakalanma (`SAVAS.gecOyunEnCok`) | bozgunda yakalanma payı 24. mevsimden sonra 0,1'den 0,3'e tırmanır | Yıllar geçtikçe kaçacak dost kapı azalır. |
| Esir kozu (`ESIR_KOZU`) | galipten güçlü bir üçüncü kardeş ayaktayken (36. mevsime dek) esiri öldürme olasılığı 0,4 düşer | Mehmed, Musa'yı yıllarca yanında tutup 1409'da Süleyman'ın üstüne saldı: esir kardeş bir kozdur. |
| Bot ihtiyatı (`BOT_IHTIYAT`) | oyuncu koltuğundaki bot güç payı 0,22'nin altındayken güçlüyü hedef almaz; kendisinin 1,3 katı güçlü kardeşe 0,3 daha yüksek üstünlükle yürür | Ölçüm, aklı başında bir oyuncuyu temsil etmeli; bu ayar yalnız botu etkiler, oyuncuyu ve rakipleri değil. |
| Akın mevsimi | gazi huylu rakip, evi tehdit altında değilse baharda akın salar | Ordu avı eklenince rakipler hiç akın yapmaz olmuştu (test yakaladı). |

Denenip geri alınan: İsa'nın başlangıç askeri ve akçesini artırmak (800 oyunda zaferi değiştirmedi, iki testi tohuma bağlı olarak bozdu).

## Ayardan sonra (4000 oyun)

| Şehzade / kip | Oyun | Zafer | Ölüm | Fetret | Medyan bitiş (mevsim) |
|---|---|---|---|---|---|
| Süleyman / tarihî | 500 | %39,2 | %36,6 | %24,2 | 34 |
| Süleyman / alternatif | 500 | %21,4 | %54,2 | %24,4 | 33 |
| Mehmed / tarihî | 500 | %27,8 | %31,4 | %40,8 | 41 |
| Mehmed / alternatif | 500 | %25,4 | %37,0 | %37,6 | 39 |
| Musa / tarihî | 500 | %10,6 | %59,4 | %30,0 | 36 |
| Musa / alternatif | 500 | %8,6 | %59,2 | %32,2 | 37 |
| İsa / tarihî | 500 | %2,8 | %74,8 | %22,4 | 28 |
| İsa / alternatif | 500 | %4,0 | %67,2 | %28,8 | 32 |

| Şehzade | Zafer | Ölüm | Fetret | Hedef | Sonuç |
|---|---|---|---|---|---|
| Süleyman | %30,3 | %45,4 | %24,3 | %25-35 | bantta |
| Mehmed | %26,6 | %34,2 | %39,2 | %20-30 | bantta |
| Musa | %9,6 | %59,3 | %31,1 | %10-18 | sınırda (0,4 puan altında) |
| İsa | %3,4 | %71,0 | %25,6 | %5-10 | bandın altında |

Zorluk düzeyleri (800'er oyun, aynı ayarlar; 3 Aralık 2026'da yeniden ölçüldü, komut: `node scripts/fetret-denge.mjs --oyun 200 --zorluk celebi` ve `--zorluk padisah`):

| Zorluk | Süleyman | Mehmed | Musa | İsa |
|---|---|---|---|---|
| Çelebi (kolay) | %36 | %32,5 | %9 | %0,5 |
| Padişah (zor) | %28,5 | %34 | %7,5 | %4,5 |

Bu satırın ilk hâlindeki sayılar (Çelebi %29/%29/%9/%3, Padişah %29/%28/%6,5/%2,5) aynı komutla yeniden üretilemedi; bağımsız denetim bunu yakaladı (K-98). Şehzade başına 200 oyunda ±3 puanlık oynama olağandır; İsa'nın kolayda zordan az kazanması bu oynamanın içindedir, bir kural hatası kanıtı değildir.

## Okuma

- Süleyman ve Mehmed hedef bandında; fetret oranı Süleyman'da 37,5'ten 24,3'e, Mehmed'de 55'ten 39,2'ye indi.
- Musa üç kattan çok iyileşti (3 -> 9,6) ve "yüksek risk" tanımına uyuyor: en çok ölen ikinci, ama onda bir kazanıyor.
- İsa hâlâ çok zor: bot %3,4 kazanıyor (ayardan önce %1,5). Bu, görevdeki "zor mod" tanımıyla uyumlu ama hedef bandının altında; **bilinen eksik** olarak kayıtlıdır. İsa'nın ölümlerinin çoğu 1405-1409'da, Bursa'ya yürüyen Süleyman ve Mehmed eliyle oluyor; bu tarihteki akıbetidir. Bot ahit ve dış destekle zaman kazanmayı bir insan kadar iyi bilmez; insan oyuncunun oranı ölçülmedi.
- Süleyman alternatif kipte tarihî kipe göre belirgin zorlanıyor (%21 ve %39): alternatif kipte rakipler tarihteki çekingenliklerini taşımaz ve güçlüye karşı birleşir.
- Zorluk düzeyleri bot sonuçlarını az oynatıyor (gelir çarpanı ±%10-15): düzeyler arasındaki farkın açılması bilinen eksiktir.

## Bağımsız denetim (3 Aralık 2026)

İşi görmemiş ayrı bir denetçi raporu ve aracı kendi tohumlarıyla sınadı (K-97, K-98). Ayarların yapıldığı tohum ailesinin dışında, hiç kullanılmamış bir tohumla ölçüm: `node scripts/fetret-denge.mjs --oyun 1000 --tohum denetim` (4000 oyun, 365 sn).

| Şehzade | Zafer | Ölüm | Fetret | Hedef | Sonuç |
|---|---|---|---|---|---|
| Süleyman | %32,4 | %46,1 | %21,5 | %25-35 | bantta |
| Mehmed | %27,9 | %33,2 | %38,9 | %20-30 | bantta |
| Musa | %9,7 | %58,0 | %32,3 | %10-18 | bandın 0,3 puan altında |
| İsa | %2,9 | %69,5 | %27,6 | %5-10 | bandın altında |

Yeni tohum, ilk ölçümü doğruluyor: dört orandan ikisi bantta, Musa sınırın hemen altında, İsa belirgin biçimde altında. "Dengelendi" sözü bu yüzden yalnız Süleyman ve Mehmed için doğrudur.

Denetimin ölçüm aracına dair uyarıları (sayıları okurken bilinmeli):

- Bot ihtiyatı (`BOT_IHTIYAT`) yalnız ölçüm botunu etkiler ve ayarlandığı tohum ailesiyle sınandı. Bu ayar kapalıyken Musa'nın zaferi yaklaşık %6'dır; yani Musa'daki iyileşmenin bir bölümü oyunun değil, botun akıllanmasıdır.
- Hiçbir şey yapmayan (her mevsimi boş geçen) bir oyuncu, Musa ve İsa ile bottan daha uzun yaşıyor. Bot zayıf şehzadelerle fazla atılgan oynuyor; insan oyuncunun oranı bu sayılardan iyi olabilir, ama ölçülmedi.
- Araç, klasör adında boşluk olan bir yoldan çalıştırıldığında hiç çıktı vermeden bitiyordu; düzeltildi (K-98).

## Cila sonrası (3 Aralık 2026, K-102 ve K-103)

Ücretli asker eklendi ve Musa ile İsa'nın taban bağlılıkları ayarlandı (bot ayarına dokunulmadı). Komut: `node scripts/fetret-denge.mjs --oyun 1000 --tohum <tohum> --zorluk <zorluk>`.

| Ölçüm | Süleyman (%25-35) | Mehmed (%20-30) | Musa (%10-18) | İsa (%5-10) |
|---|---|---|---|---|
| Önce, tohum `denge`, 4000 oyun | %30,3 | %26,6 | %9,6 | %3,4 |
| Sonra, tohum `denge`, 4000 oyun | %24,9 | %29,0 | %10,9 | %4,2 |
| Sonra, tohum `dogrulama` (hiç ayarlanmamış), 4000 oyun | %28,4 | %27,8 | %10,9 | %4,1 |
| Sonra, Çelebi (kolay), `dogrulama`, 800 oyun | %33,5 | %26,5 | %15,5 | %3,5 |
| Sonra, Padişah (zor), `dogrulama`, 800 oyun | %29,0 | %25,0 | %12,0 | %3,0 |

- Mehmed ve Musa bantta. Süleyman ayarlanmamış tohumda bantta; `denge` tohumunda sınırın 0,1 puan altında (1000 oyunda ±1,4 puanlık oynama olağandır).
- **İsa hâlâ bandın altında** (%4,1): bilinen eksik. Denenip bırakılanlar: yenilgide dost kapıya kaçış (İsa %3,0-3,3; Süleyman ve Mehmed düştü), daha büyük başlangıç ordusu ve hazinesi (İsa %3,6; Musa %8,8), Süleyman'ın İsa'yı kollaması (İsa %3,0-3,2). İsa'yı %5'e ancak savaş becerisini artırmak gibi tarihle savunulması güç bir ayar çıkardı; yapılmadı.
- Süleyman alternatif kipte zayıf kalıyor (%17-19; tarihî kipte %33-38).

## PR-1d ve PR-1e sonrası (4 Aralık 2026)

Bu ölçüm hizip, haraç, aile, entrika ve Tarihi Akış (Sıkı / Esnek / Serbest) eklendikten sonra yapıldı. Komut:
`node scripts/fetret-denge.mjs --oyun 300 --zorluk <düzey> --tohum dogrulama` (her şehzade ve kip için 100 oyun;
`dogrulama` tohumu ayar sırasında hiç kullanılmadı). Şehzade başına 300 oyunda ±3 puanlık oynama olağandır.

**Yapılan ayarlar**

| Ayar | Önce | Sonra | Neden |
|---|---|---|---|
| Esnek kipin tarihî önyargısı (`AKIS.esnek.agirlik`) | 0,5 | 0,75 | Esnek'te Mehmed Rumeli'ye erken geçiyor, Süleyman %13'e düşüyordu |
| Kolay: `oyuncuyaEsik` / `oyuncuHedef` | yok | +0,5 / −10 | Gelir çarpanı botun sonucunu oynatmıyordu; düzeyler ayrışmıyordu |
| Zor: `oyuncuyaEsik` / `oyuncuHedef` | yok | −0,25 / +15 | Aynı |
| Genel `rakipEsik` (kolay / zor) | +0,1 / −0,1 | 0 / 0 | Etkisi ölçülemedi; yerini oyuncuya özel eşik aldı |

Denenip bırakılanlar: gelir çarpanını büyütmek (kolay ×1,3-1,5, zor ×0,75-0,85): sonuçlar örneklem oynamasının
içinde kaldı, hatta kolayda Musa ve İsa düştü.

**Olağan düzey (Şehzade), zafer oranı**

| Şehzade | Sıkı | Esnek | Serbest | Toplam | Hedef | Sonuç |
|---|---|---|---|---|---|---|
| Süleyman | %50 | %22 | %14 | %28,7 | %25-35 | bantta |
| Mehmed | %22 | %33 | %33 | %29,3 | %20-30 | bantta |
| Musa | %10 | %16 | %16 | %14,0 | %10-18 | bantta |
| İsa | %4 | %7 | %10 | %7,0 | %5-10 | bantta |

**Zorluk düzeyleri (toplam, 300 oyun)**

| Şehzade | Kolay: zafer / ölüm | Olağan: zafer / ölüm | Zor: zafer / ölüm |
|---|---|---|---|
| Süleyman | %44 / %22 | %28,7 / %52,7 | %25 / %61,3 |
| Mehmed | %40 / %19 | %29,3 / %31,7 | %23,7 / %48 |
| Musa | %15,7 / %41,3 | %14 / %59 | %6,7 / %74,7 |
| İsa | %5,3 / %48,7 | %7 / %65,3 | %5,3 / %80,3 |

**Okuma**

- Dört şehzade de olağan düzeyde hedef bandında. İsa ilk kez bantta (%7); bu sonuç ayar tohumunda da (%7) aynıdır.
- Zorluk düzeyleri artık belirgin ayrışıyor: ölüm oranı her şehzadede kolaydan zora 26-34 puan artıyor.
- **Bilinen eksikler:** İsa'nın zafer oranı kolayda yükselmiyor (ölüm oranı düşüyor, oyun fetretle bitiyor). Süleyman
  Serbest kipte zayıf (%14), Sıkı kipte güçlü (%50): toplam bantta ama kipler arası fark büyük. İsa Sıkı kipte %4.
- Ölçüm, oyuncu koltuğundaki botu ölçer; gerçek oyuncunun sonucu farklı olabilir.

**Hedef güdümü eklendikten sonra (aynı gün):** rakipler etkin hedeflerinin gösterdiği ile ve komşu güce küçük bir
öncelik verir (prim 2). Prim 5 denendi, Mehmed bir tohumda %34'e çıktığı için bırakıldı. `dogrulama` tohumu, 300 oyun:
Süleyman %26 · Mehmed %28,3 · Musa %14,3 · İsa %5,3 (dördü de bantta; İsa bandın alt kenarında).

## PR-1g sonrası: oyun sonu kuralları (5 Aralık 2026)

Ana hedefle zafer, meşruiyet çöküşü ve Sıkı kipte sabit ölümler eklendi. Komut:
`node scripts/fetret-denge.mjs --oyun 300 --zorluk <düzey> --tohum dogrulama`. Şehzade başına 300 oyunda ±3 puan
oynama olağandır.

**Ayar adımları (olağan düzey, toplam zafer)**

| Adım | Süleyman | Mehmed | Musa | İsa |
|---|---|---|---|---|
| PR-1f-6 (önce) | %28,7 | %29,3 | %14 | %5,7 |
| Ana hedef "bir kez tut" + sabit ölüm | %39,7 | %35,3 | %19,7 | %9,7 |
| Ana hedef bir yıl tutulmalı | %37 | %31,7 | %18 | %7 |
| Galip illeri ve ordunun tamamını devralır; Süleyman ve Mehmed'e meşruiyet şartı | **%30** | **%29,7** | **%17,3** | **%7** |

**Olağan düzey, zafer oranı (son hâl)**

| Şehzade | Sıkı | Esnek | Serbest | Toplam | Hedef | Sonuç |
|---|---|---|---|---|---|---|
| Süleyman | %44 | %20 | %26 | %30,0 | %25-35 | bantta |
| Mehmed | %40 | %22 | %27 | %29,7 | %20-30 | bantta (üst sınırda) |
| Musa | %16 | %17 | %19 | %17,3 | %10-18 | bantta (üst sınırda) |
| İsa | %6 | %7 | %8 | %7,0 | %5-10 | bantta |

Ana hedefle gelen zaferin payı: Süleyman %1-5, Mehmed %2-7, Musa %3-5, İsa %1-3 (kipe göre). Meşruiyet çöküşü
1.200 bot oyununda hiç görülmedi.

**Zorluk düzeyleri (toplam, 300 oyun): zafer / ölüm**

| Şehzade | Kolay | Olağan | Zor |
|---|---|---|---|
| Süleyman | %41 / %21,3 | %30 / %45,3 | %27,3 / %55 |
| Mehmed | %47 / %14,3 | %29,7 / %38 | %30,3 / %46,3 |
| Musa | %17,3 / %37 | %17,3 / %57 | %11 / %72,3 |
| İsa | %6,3 / %54,3 | %7 / %68 | %5 / %79,3 |

Okuma: ölüm oranı üç düzeyde de düzgün ayrışıyor. Zafer oranı Süleyman'da ayrışıyor; Mehmed'de zor ile olağan
arasında fark yok (%30,3 ve %29,7), Musa ve İsa'da kolay ile olağan arasında fark yok. Bilinen eksik: zayıf
şehzadelerde kolay düzey yalnız hayatta kalmayı kolaylaştırıyor.

**Gözlemci kipi** (`node scripts/fetret-denge.mjs --gozlemci --oyun 600 --tohum dogrulama`; kip başına 200 oyun)

| Kip | Süleyman | Mehmed | Musa | İsa | Kazanan yok |
|---|---|---|---|---|---|
| Sıkı | %15,5 | %55 | %23 | %0 | %6,5 |
| Esnek | %11 | %31 | %13,5 | %1,5 | %43 |
| Serbest | %13 | %29 | %9 | %4 | %45 |

Tasarım hedefleri (§15): Sıkı'da Mehmed ≥ %70 tutmadı (%55); Serbest'te "hiçbir şehzade %5'in altında değil" İsa
için tutmadı (%4). Kilitlenen koşu yok. İkisi de bilinen eksik olarak yazıldı.

## İki senaryo (5 Aralık 2026)

Komut: `node scripts/fetret-denge.mjs --senaryo <tarihi|alternatif> --oyun 300 --tohum dogrulama`. Şehzade başına 300
oyunda oynama ±2,5 puandır.

**Tarihî Senaryo (olağan düzey; zorluk seçici yok)**

| Şehzade | Sıkı | Esnek | Toplam | Rozet |
|---|---|---|---|---|
| Süleyman | %42 | %19,3 | %30,7 | Kolay |
| Mehmed | %38 | %28 | %33 | Kolay |
| Musa | %14,7 | %16 | %15,4 | Zor |
| İsa | %6 | %6,7 | %6,4 | Çok zor |

İsa en az %5 şartını tutuyor. Gözlemci (200 oyun, kip başına): Sıkı'da Mehmed %56,5, Süleyman %18, Musa %14,5, İsa
%0,5, kazanan yok %6,5; Esnek'te Mehmed %31. Sıkı hedefi (Mehmed %70) tutmadı.

**Alternatif Tarih: denenen paketler (olağan düzey, zafer)**

| Paket | Oyun | Süleyman | Mehmed | Musa | İsa |
|---|---|---|---|---|---|
| Taban: herkese 4 il | 100 | %18 | %28 | %22 | %17 |
| B | 100 | %28 | %23 | %26 | %16 |
| C | 100 | %19 | %30 | %28 | %19 |
| **D (seçilen)** | 300 | %28,3 | %27,7 | %25,3 | %21 |
| E | 300 | %27,7 | %21,7 | %21 | %20 |
| F | 300 | %32,3 | %14 | %23,7 | %26,3 |

**1000 oyunluk tek doğrulama (D paketi, `--oyun 1000 --tohum bin`):** Süleyman %28, Mehmed %20,5, Musa %24,5, İsa
%17,3. Hedef dördünün de %22-29 arasında olmasıydı; Süleyman ve Musa tuttu, Mehmed ve İsa altta kaldı. 300 oyunluk
ölçüm (Mehmed %27,7, İsa %21) iyimser çıkmış: o tohumda Mehmed şanslıydı. Neden: Mehmed iki ille (Amasya, Tokat)
başlıyor ve kuşatılınca erken ölüyor (ölümlerinin çoğu İsa eliyle, 1403-1404); İsa altı ille başlasa da Musa ve
Süleyman'ın arasında kalıyor ve bot onu ayakta tutamıyor. Kural gereği yeni paket denenmedi; D veride kaldı ve
`olcum.hedefTuttu: false` yazıldı.

**Zorluk düzeyleri (D paketi, 200 oyun)**

| Düzey | Süleyman | Mehmed | Musa | İsa |
|---|---|---|---|---|
| Kolay (Çelebi) | %38,5 | %33,5 | %44,5 | %18 |
| Zor (Padişah) | %26 | %16 | %20,5 | %14,5 |

**Gözlemci, Alternatif (400 oyun):** Süleyman %17, Mehmed %12,3, Musa %20,3, İsa %8,8, kazanan yok %41,8. "Her biri
yaklaşık %25" hedefi tutmadı: oyunların beşte ikisi 1413'e kadar tek hükümdar çıkmadan bitiyor. Denenen: yalnız paket
değişiklikleri; rakip yapay zekâsına dokunulmadı. Bilinen eksik.

## Alternatif Tarih: rakip yapay zekâ denemesi (5 Aralık 2026, benimsenmedi)

Ölçülen yüzdeler oyunların tümüne göredir (zafer + ölüm + fetret = %100); yalnız kazananı çıkan oyunlara göre
değildir. Koltuklu ölçümde oyunların %26-32'si, gözlemci ölçümünde %42'si 1413 sonundaki süre sınırında birden çok
şehzade hayattayken biter (bitişte ortalama 1,8-2 şehzade sağ). Rakipler pasif değil: ölümler her yıla yayılıyor.
Kilit, son iki şehzadenin birbirine yürümek için aradığı üstünlükten doğuyor (koddan çıkarım; ayrıca ölçülmedi).

Paket (D) değiştirilmeden, yalnız Alternatif'te çalışan iki ayar denendi (şehzade başına 1000 oyun, `--tohum bin`):

| Tur | Ayar | Süleyman | Mehmed | Musa | İsa | Fetret |
|---|---|---|---|---|---|---|
| Taban | ayar yok | %28 | %20,5 | %24,5 | %17,3 | %26-32 |
| A | İlk 6 mevsim rakipler kardeşe yürümek için 0,6 daha fazla üstünlük arar; 28. mevsimden sonra 0,15 daha az | %20,7 | %31 | %22,1 | %12,2 | %23-30 |
| B | A + güçlüyü hedef alma ağırlığı 40 yerine 80 | %21,2 | %31,9 | %21,3 | %12,2 | %23-31 |

Erken koruma Mehmed'i kurtardı (1404 ölümleri azaldı, zafer %31), ama büyüyen Mehmed İsa'yı daha çok ezdi ve
Süleyman'ı da düşürdü; kazanansız bitişler ancak 2-3 puan azaldı. İki tur da tabandan kötü: hiçbiri dört şehzadeyi
%20-30'a sokmadı. Kural gereği en iyi tur (taban, ayarsız D) veride kaldı ve yeni tur açılmadı. Deneme kodu ana
dallara alınmadı. Bilinen eksik: İsa %17,3 (hedefin 4,7 puan altında), Mehmed %20,5.

**Kapanış (6 Aralık 2026, K-114):** Alternatif Tarih dengesi kapandı; ayarsız D paketi kalıcıdır, yeni tur
açılmayacak. Bilinen eksik olarak kalan son ölçüm (şehzade başına 1000 oyun, `--tohum bin`): Süleyman %28,
Mehmed %20,5, Musa %24,5, İsa %17,3. Şans eşit olmadığından senaryo açıklaması "eşit şans" demez: "Dört şehzade
benzer güçle, farklı dağılımla başlar."
