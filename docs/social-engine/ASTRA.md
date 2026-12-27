# Astra'nın iş listesi

Bu belge ChatGPT Codex Astra içindir. Sahibi yalnız "SOCIAL ENGINE'e devam et" dese de ne yapılacağı burada yazar. **[Karar]** (sahibi, 28 Aralık 2026, 01:09): "Astra pixel art yaratır. Astra için de gerekli talimatları github’da yerleştir. Eğer sen prompt’a yazmasan bile Astra ne yapması gerektiğini bilsin."

**İş bölümü:** Claude altyapıyı, kuralı, sayfayı, denetimi ve yayını yapar. Astra resmi, haritayı ve semtin hayatını yapar.

## Başlarken

1. `git fetch origin`. `origin/social-engine-k0` dalı duruyor ve main'e girmemişse **oradan** başla; girmişse `origin/main`'den. Dalının adı `social-engine-astra-<iş>`.
2. Oku: bu belge, [SEMT_REHBERI.md](SEMT_REHBERI.md) (biçim), [YERLER.md](YERLER.md) (yerler), Varşova için [KURESEL.md](KURESEL.md).
3. Aşağıdaki listeden **durumu "Bekliyor" olan ilk işi** al. Sahibi başka bir iş söylediyse o geçerlidir.
4. Bitince dalı gönder (`git push`), taslak PR aç: ne yaptın, hangi kaynağa baktın, neyi eksik gördün. Sonra dur ve sahibine kısa bir özet yaz.

**Her işte geçerli kurallar**

- **Yayınlama, birleştirme, PR kapatma yok.** Main'e yazma, force-push yok. Yayını yalnız sahibi ister, Claude yapar.
- Yalnız işin satırında yazan dosyalara dokun. `sim/`, `ui/`, `tests/`, `scripts/` ve `public/` senin değil. Derlenmiş dosyaları gönderme; bakmak için `SE_OUT_DIR=/tmp/onizleme node scripts/social-engine/build.mjs`.
- Kural değişmesi gerekiyorsa kod yazma, PR'a "eksik altyapı" diye yaz.
- Piksel sanatı, düz üstten, neon. Resim, ses, font dosyası yok; her şey çizim komutu ya da `Pix`. Gerçek marka, gerçek kişi, kulüp arması, kopya logo yok. Yer, durak, havalimanı ve yapı adları gerçektir.
- Her resmi gerçek fotoğraflarla karşılaştır, sonra oyundaki hâline bak: 390 × 632, 320 × 568 ve yatık telefon; gündüz ve gece. **Bakılmayan resim bitmiş sayılmaz.**
- Firefox çalıştırma; Chromium yeter. Aynı testi gereksiz yere tekrarlama.
- Herkes yetişkindir. Açık sahne, madde dozu ve yöntemi, intihar iması, çocuğa zarar yazılmaz.
- Bitmeden limitin dolacaksa yarım yeri gönderme: biten yerleri kaydet, PR'a nerede kaldığını yaz.

## Sıra

| No | İş | Durum |
|---|---|---|
| 1 | [Durakların binası](#1-durakların-binası) | **Bekliyor** |
| 2 | [Metrobüs durakları](#2-metrobüs-durakları) | **Bekliyor** |
| 3 | [Havalimanı sahneleri](#3-havalimanı-sahneleri) | **Bekliyor** |
| 4 | [Varşova: Śródmieście ve Mokotów](#4-varşovanın-ilk-iki-semti) | **Bekliyor** |
| 5 | [Varşova'nın kalanı](#5-varşovanın-kalanı) | 4 denetlenince |
| 6 | [Ertelenen İstanbul](#6-ertelenen-istanbul) | Sahibi söyleyince |

## 1. Durakların binası

Sahibi (28 Aralık 2026, 01:28): "oyunda ulaşım noktaları tam belli olmuyor duraklar istasyonlar falan. Haritada bulmakta zorlanıyor yürürken."

**Claude'un yaptığı, senin çizmeyeceğin:** her durağın direği, renkli tabelası ve yerdeki halkası (`render/durak.ts`), haritadaki işareti, ekran kenarındaki ok. Oyun bunları her semtte kendisi koyar. **Kendi resmine ayrıca "OTOBÜS", "METRO", "VAPUR" tabelası yazma;** durağın adı (`KIZILAY`, `BEBEK İSKELESİ`) yazılabilir.

**Senin işin:** tabelanın yanında ne olduğu ilk bakışta anlaşılan bir yapı.

- **Otobüs durağı:** camlı sundurma, bank, saat panosu; şehrin rengiyle (İstanbul turkuaz, Ankara kırmızı, İzmir mavi). Önünden geçilir, içine girilmez.
- **Metro girişi:** aşağı inen merdiven ya da yürüyen merdiven, korkuluk, ışıklı saçak; gerçek girişi nasılsa öyle (cam kutu, taş kemer, asansör kulesi).
- **İskele:** kendi binası, bekleme kapısı, bağlama babaları.
- **Otogar servisi:** beyaz servis otobüsü ve bavullar.

**Bugün yapısı olmayanlar, önce bunlar:** Kadıköy İskelesi, Konak durakları (sundurma yok), Bornova aktarma durağı (sundurma yok). **Sonra gözden geçir:** `merdiven` ve `sundurma` resmi semtten semte aynı kalanlar; en az metro girişleri kendi semtine benzesin (Taksim, Üsküdar, Karaköy, Kızılay, Konak, Üçyol). Daramcık'ın Kanal durağı ve Rüzgâr Turizm servisi için yalnız resmi yaz (`Resim`, yeni dosya `world/areas/daramcik.duraklar.ts`); yerine Claude koyar.

**Dosyalar:** `world/areas/**/<semt>.yapilar.ts`, aynı semtin `plan.decor` satırları, `world/areas/daramcik.duraklar.ts`.
**Kural:** kapının durduğu hücre ve iki yanındaki birer hücre boş kalır (direk oraya dikilir). Durağın önünden caddeye çıkan yol kapanmaz.
**Bakmak:** `node --experimental-strip-types --no-warnings scripts/social-engine/semt-bak.mjs <semt>`.

## 2. Metrobüs durakları

Metrobüsün penceresinden bakınca hangi durakta olduğun arkadaki yapıdan anlaşılmalı. Örnek çizilmiş durak: Edirnekapı.

- **Dosya:** `render/yol/duraklar.ts`, yalnız `ARKA` satırları. Ölçü 176 yüksek; alttaki 66 pikseli otobüs ve durak çatısı örter, tanınacak şey üstteki 110'da, ortanın sağında ya da solunda durur. `gece`: karanlıkta yanan, `isik`: vuran ışık.
- **Sıra:** Söğütlüçeşme, Mecidiyeköy, Ayvansaray–Eyüpsultan; sonra Zincirlikuyu, Altunizade, Çağlayan, Okmeydanı, Halıcıoğlu, Uzunçayır, Acıbadem, Fikirtepe; sonra İncirli, Topkapı, Cevizlibağ. Kalan duraklarda ofis sırası kalır.
- **Sokaktaki merdivenler** (`world/areas/istanbul/metrobus.yapilar.ts`) birbirine benziyor: Söğütlüçeşme, Edirnekapı, Ayvansaray ve Mecidiyeköy kendi hâlini alsın. Ölçü ve kapının yeri aynı kalır.
- **Bakmak:** `node scripts/social-engine/yol-bak.mjs Söğütlüçeşme` → `/tmp/yol/metrobus.png`.

## 3. Havalimanı sahneleri

Uçuş çalışıyor: bilet, yol, salon, güvenlik, pasaport, kapı, uçuş, bavul bandı. Sahneleri Claude örnek olarak çizdi (`render/yol/ucak.ts`); sen zenginleştireceksin.

- **Her alan kendine benzesin** (`q.uc.a` ve `q.uc.b` alanın kodudur): **IST** yüksek kemerli beyaz tavan, tavandan süzülen gün ışığı, lale biçimli kule; **SAW** geniş cam cephe, çelik kirişler; **ESB** alçak ve sakin salon, bozkır ufku; **ADB** cam ve çelik, palmiye, körfez ışığı; **WAW** gri kalkan cephe, ahşap sıcaklığı, dışarıda huş ağaçları ve kışın kar.
- **Pasaport kulübesi:** memurun yüzü saate ve ülkeye göre değişsin (en az üç Türk, üç Polonyalı memur; hepsi uydurma), masada damga, mühür yastığı, bardak, evrak. Damganın inişi ağır ve tok olsun.
- **Güvenlik:** tarayıcının ekranında bavulun içi (çorap, kitap, simit, şampuan). **Kapı:** pist, yer hizmeti araçları, körük. **Uçuş:** bulut üstü, gün batımı, gece şehir ışıkları, inişte o şehrin kuşbakışı.
- **Uçakların boyası:** Daramcık Airlines, Dalıyarak Jet, Sikkale Air, Domalan Air; adlar ve renkler `world/havalimani.ts` içindedir, değiştirme. Kuyruk amblemi uydurma olsun, var olan bir şirketi andırmasın.
- **Dosyalar:** `render/yol/ucak.ts`; büyürse yanına `render/yol/alanlar.ts`. Dışarı verilen `ucakta(c, q)` imzası ve `UcSahne` alanları değişmez.
- **Bakmak:** `node scripts/social-engine/ucak-bak.mjs salon pasaport` → `/tmp/yol/ucak.png` (adsız: hepsi).

## 4. Varşova'nın ilk iki semti

Śródmieście ve Mokotów. Biçim [SEMT_REHBERI.md](SEMT_REHBERI.md) ile aynıdır, çıta İstanbul'unkidir (28 bina, 42 komşu, 8 büyük yapı, 8 mekân, 4 iş, 6 hikâye).

```
node scripts/social-engine/semt-yeni.mjs varsova srodmiescie srodmiescie srd "Śródmieście"
node scripts/social-engine/semt-yeni.mjs varsova mokotow mokotow mok "Mokotów"
```

**Hazır olan:** ilçe satırları ve aradaki yol (`world/turkiye.ts`), M1 ve M2 hatları (`world/ulasim.ts`), hangi mekân olur ve olmaz (`world/areas/mekan.ts: UYGUN`), Varşova havası, zloty, Lehçe harfler (Ą Ć Ę Ł Ń Ó Ś Ź Ż). Semt haritaya girince Chopin Havalimanı kendiliğinden açılır.

| Semt | Durağı (`istasyon`) | Tanınacak yerler (fotoğraftan doğrula) | Hayat |
|---|---|---|---|
| Śródmieście | `Centrum` | Kültür ve Bilim Sarayı ve meydanı, Merkez Garı, Marszałkowska ve Aleje Jerozolimskie, Nowy Świat, Chmielna, Plac Zbawiciela, Politechnika | Süt barı, avlu barları, gece kulübü, sahne, ofis, oturum dairesi, yabancıların ilk günü |
| Mokotów | `Pole Mokotowskie` | SGH'nin ana binası ve piramit camlı aulası, kütüphanesi, Pole Mokotowskie parkı, Puławska caddesi, Morskie Oko parkı, Królikarnia, Mordor denen ofis bölgesi | Öğrenci evi, kampüs çimi, bisiklet, süt barı, ofis servisi, kiralık oda |

- **Kapılar:** `durak` (otobüs ve tramvay) ve `metro`. `iskele`, `otogar`, `metrobus` konmaz. Tramvay hattı (`hat`) Śródmieście'de Marszałkowska'dan geçer.
- **Halk:** çoğu Polonyalı, birkaç Ukraynalı ve Vietnamlı, üç dört Türk. Hepsi uydurma ve yetişkin. Oyuncu Türkçe okur: Polonyalılar Türkçe yazılır, araya kısa Lehçe söz girer (`Dzień dobry`, `Dziękuję`, `Na zdrowie`), anlamı cümleden belli olur. Şaka herkese eşittir; millet aşağılanmaz.
- **Sahibinin kendi Varşova karakterleri gelecek.** Komşu listesinde **on kişilik yer bırak** (42'nin üstüne), evleri dolu ama kapısı boş üç daire ayır. Onların adını sen yazma.
- **Yıl 2017:** fiyat, dükkân, iş 2017'dir; ulaşım 2027'dir. Pazar günleri dükkân kapanması Mart 2018'de başlar, sözlerde "geçen yıl" gibi zaman verme.
- **Olmaz:** pavyon, meyhane, hamam, amhane, dolmuş, simitçi, vapur, nargile, düğün salonu. Süt barı `lezzet`, votka barı `bar` türüdür.
- **SGH ve oturum dairesinin** binasını çiz, önünü boş bırak; kuralını Claude yazar.
- **Dosyalar:** `world/areas/varsova/**`, `world/areas/index.ts` içinde kendi satırların.

## 5. Varşova'nın kalanı

Stare Miasto (`staremiasto` · `stm`, ilçesi `srodmiescie`, durağı `Ratusz Arsenał`), Praga-Północ (`praga` · `prg`, ilçesi `pragapolnoc`, `Dworzec Wileński`), Wola (`wola` · `wol`, `Rondo Daszyńskiego`), Żoliborz (`zoliborz` · `zol`, `Plac Wilsona`), Wilanów (`wilanow` · `wil`, durağı yok). Nesi özgün: [KURESEL.md](KURESEL.md#varşovanın-semtleri-öneri). Sıra ve kurallar 4. işle aynıdır.

## 6. Ertelenen İstanbul

**[Karar]** (27 Aralık 2026, 21:21): Gaziosmanpaşa, Bakırköy, Ataşehir, Beykoz ve Sarıyer'in kalanı bekliyor. "belki zaten daha çok semti daha ekleyebiliriz istanbula veya daha çok detay ile." Sahibi söylemeden başlanmaz. Bilgisi [YERLER.md](YERLER.md#i̇stanbul)'dedir.

## Biten işler

| Ne | Ne zaman |
|---|---|
| Çankaya; Ankara'nın yedisi; İzmir'in sekizi | 26–27 Aralık 2026, canlıda |
| Araçların resmi (#572 içeriği) | 27 Aralık 2026, canlıda |
| İstanbul'un on yedisi | 27–28 Aralık 2026, canlıda |
