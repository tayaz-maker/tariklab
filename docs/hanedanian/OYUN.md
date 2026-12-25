# HANEDANIAN: oyun belgesi (ikinci sürüm, Aralık 2026)

Oyun baştan yapıldı. Eski sürümün belgeleri git geçmişinde.
Kod: `public/games/hanedanian/`. Bütün kurallar `rules.js` içinde sayı olarak durur; ekrandaki yazılar aynı sayıları söyler (testli).

## Bir cümlede

Bir ailenin yüz yılı: çocuklarını yetiştir, evlendir, sefere yolla; kırk iki ilin Kurultay'ında çoğunluğu topla ve Hakan ol.

## Amaç

- Ülkede 54 oy var, 28'i çoğunluk. Özel yerler 2, Altın Otağ 5, diğer iller 1 oy.
- Çoğunluk arkandayken 60 itibarla Kurultay'ı toplarsın. Çoğunluğu üç yıl korursan Hakan olursun.
- Yüzüncü yıl biterse en çok oyu olan hane kazanır.
- Kaybetmek mümkün: soy kurur, son toprak gider ya da bir rakip üç yılı doldurur.

## Bir tur

Bir tur bir yıldır. On altısını dolduran her aile ferdi yılda bir iş yapar: sefer, imar, yatıştırma, davet, elçilik, gizli iş, ders. Evlilik, veliaht ilanı, asker toplama, fidye, yurt verme ve Kurultay çağrısı iş sayılmaz. "Boştakiler çalışsın" düğmesi yalnız sessiz işleri dağıtır (imar, yatıştırma, ders).

## Dört kural

1. **Huzur ve oy.** Huzuru 45 ve üstünde olan il oy verir. 25'in altındaki il isyan edebilir. Merkeze uzaklık huzuru düşürür, her sefer bütün illeri yorar.
2. **İdare.** Hane kaç ili idare edebilir: 4 + reisin aklı + eşinin aklının yarısı + sadakati 45 ve üstü yetişkin akrabalar + töre. Önce merkez, sonra özel yerler, sonra yakın iller sayılır. Sınırın dışında kalan il başıboştur: huzuru düşer, oy vermez, sonunda kopar. Geri kalan iller bundan zarar görmez.
3. **Yurt verme.** Yetişkin bir akraba 2–7 il alıp sana bağlı bir hane kurar (20 itibar, en çok üç kol hane). Oyları sana gelir, o kişi evden ayrılır.
4. **Gösterilen şans gerçek şanstır.** Ekrandaki yüzde ile zar aynı sayıyı kullanır (testli). Emir kâğıdı iki tarafın gücünün nereden geldiğini yazar: asker, dost asker, komuta; muhafız, asker, yardım, yer. İl panelindeki savunma aynı sayıdır.

## Oy dışarıdan nasıl gelir

- Bağlı hane efendisiyle oy verir.
- Müttefik, aranız 65'i geçince ve sen ondan ağır basıyorsan sana oy verir.
- Oy sözü altınla alınır, on yıl sürer.

## Aile

Yüz, saç, göz ve çene kalıtımla geçer; herkes yaşlanır ve ölür. Reis ölünce sıra çocuklarda, sonra kardeşlerdedir. Sadakati düşük bir akraba tahta el koymak isteyebilir; veliaht ilan etmek bunu azaltır. Her yeni reis haneye kalıcı bir töre getirir. Çocuk tahta çıkarsa yanında naip olur.

## Konuklar

Sahibin kadrosundan sekiz edebiyat konuğu (`docs/npc/TarikLab_NPC_kadrosu.md`, ilk dalga): Gülgemiş Han, Enkin, Dide Hatun, Arda Han, Mordan, Rüstem Pehlivan, Küntogdı Bey, Odgurmış. Yalnız ilk ad ve unvanla anılırlar; huyları oyunun kendi anahtarlarıdır (`LIT`, `events-data.js`).

- Her biri bir kez kapıyı çalar: beşinci yıldan başlayarak yedi yılda bir. Sıra harita koduna göre döner, zar kullanmaz.
- Her gelişte üç yol vardır: konuk etmek (bedeli vardır), başka bir iş görmek, uğurlamak. Konuk edilen kişi haneye katılır, her yıl bir iş yapar, yaşlanır ve ölür; kandan değildir, tahta geçemez. Aynı anda en çok iki konuk kalır.
- Kalan konuk en az üç yıl sonra kendi meselesini getirir: yine iki yol ve bir çıkış. Yılda en çok bir konuk olayı gelir.
- Olaylar `events.js` içinde `lit_*` adıyla durur; yazılar üç dilde `ev.lit_*`. Konuğun yüzü adından çizilir, her oyunda aynıdır.
- Test: `scripts/hanedanian-konuklar.test.mjs`.

## Zorluk

Botlarla ölçüldü (24 harita, `scripts/hanedanian-campaign-probe.mjs`): orta halli oynayan bot ve divanın her sözünü dinleyen bot.

| Zorluk | Orta halli bot | Divanı dinleyen bot |
| --- | --- | --- |
| Rahat | 22 / 24 kazandı | 24 / 24 |
| Dengeli | 15 / 24 | 18 / 24 |
| Çetin | 8 / 24 | 15 / 24 |

Hiçbir şey yapmayan bot hiçbir zorlukta kazanamaz.

## Dosyalar

| Dosya | İşi |
| --- | --- |
| `world.js`, `geometry.js` | Koddan ülke: kıyı, dağ, nehir, 42 il, ortak sınırlar |
| `rules.js` | Bütün sayılar |
| `state.js` | Durumu okuyan hesaplar: oy, huzur, idare, gelir, asker |
| `people.js`, `war.js`, `orders.js`, `rivals.js`, `events.js`, `events-data.js` | Aile, savaş, emirler, rakipler, olaylar |
| `engine.js` | Oyunu kurar, yılı çevirir, divanın önerileri, kayıt denetimi |
| `map.js` | Harita çizimi, sınırın ve oyların hareketi, dokunma (Canvas 2D) |
| `motion.js` | Haritanın dışındaki kısa sahneler: yıl, ölüm, taç |
| `portrait.js`, `tamga.js`, `icons.js`, `scenes.js` | Yüzler, tamgalar, simgeler, sahneler (hepsi koddan) |
| `app.js`, `panels.js`, `sheets.js`, `ui.js`, `describe.js` | Ekran |
| `text-tr.js`, `text-en.js`, `text-pl.js` | Bütün yazılar, üç dilde elle yazıldı |
| `gallery.js`, `share.js` | Bitmiş kampanyanın kartı ve yüz yılın filmi; istenince yüklenir |
| `gifenc-1.0.3.esm.js` | GIF kodlayıcı (MIT, Matt DesLauriers); yalnız film istenince yüklenir |
| `save.js`, `sw.js` | Kayıt ve çevrimdışı kopya |

Oyun motoru saat, `Math.random` ve sayfa kullanmaz: aynı harita kodu ve aynı emirler hep aynı hikâyeyi verir.

## Hareket

Beş sahne vardır ve her biri bir şey anlatır: yıl geçer, il el değiştirir (renk şehre doğru yayılır), biri ölür, taç yeni reise geçer, oylar Altın Otağ'a yürür.

- Ekran tıklandığı anda son hâlini alır; sahne onun üstünde oynar. Yalnız sıradaki pencere sahnenin sonunu bekler.
- Dokunmak veya bir tuşa basmak sahneyi bitirir ve o basış işini yapar. Pencere bekliyorsa aynı parmak o pencerede bir düğmeye basmaz.
- Sayfada yalnız `transform` ve `opacity` oynar. Haritada yeni ülke bir kez çizilir, sonra daire daire açılır.
- Hareketi azalt ayarında sahne yoktur, pencere hemen açılır.

## Paylaşım

Kampanya bitince (kazanç ya da kayıp) son pencereden açılır.

- **Kart:** 1080×1350 PNG. Son harita, sonuç, oy ve il sayısı, bütün reisler yıllarıyla, harita kodu ve adres.
- **Yüz yılda hanedanım:** 480×600 GIF. Her yıl bir kare: harita o yılki sahipleriyle, altta yıl, reis (dört yılda bir yaşlanır) ve taca doğru dolan oy çubuğu. El değiştiren il o yıl parlar. Son kare sonuçtur. En çok 120 kare; 2 MB aşılırsa film küçülür (400×500, sonra 320×400).
- Telefonda paylaşma menüsü, masaüstünde indirme. Her şey cihazda çizilir, hiçbir yere gönderilmez, çevrimdışı da çalışır.
- Dosyanın küçük kalması için film haritası kumlanmadan çizilir ve değişmeyen noktalar saydam yazılır.

## Kayıt

- `history` her yıl bir satır tutar: `v` oylar, `o` illerin sahibi (il başına bir harf, haneler kuruluş sırasıyla, nokta sahipsiz), `r` reis. Yüz yıl yaklaşık 5 KB eder. `o` ve `r` olmayan eski satırlar geçerlidir; film kaydı olan ilk yıldan başlar.
- Veri tabanı `tariklab-hanedanian-2`: son kayıt, bir önceki, elle kayıt. Kapanış kaydı `tariklab::hanedanian:emergency:v2`.
- Eski sürümün kayıtları (`tariklab-hanedanian`) silinmez ve değiştirilmez. Yeni oyunda açılmaz; açılış ekranından dosya olarak indirilebilir.
- Eski sürümü tarayıcısında kurulu olan oyuncuya yeni oyun ilk açılışta kendiliğinden gelir. Sonraki güncellemeler açık oyunu bölmez.

## Test

- `node --test scripts/hanedanian-*.test.mjs`: harita, oyun, emirler, aile, yazılar, ekranlar, kayıt, yıl kaydı, çevrimdışı.
- `node scripts/hanedanian-browser.mjs`: gerçek tarayıcı, dokunma, sahneler, kayıt, çevrimdışı, bozuk kayıt, kart ve film (tarayıcının kendi GIF çözücüsüyle okunur).
- `node scripts/hanedanian-quality-browser.mjs`: derlenmiş oyun, 14 ekran boyu, üç dil, okunurluk.
- `SEEDS=24 LEVEL=normal node scripts/hanedanian-campaign-probe.mjs`: denge.

Oyun klasöründe bir dosya değişince `node scripts/pinned-files.mjs --write` ile özetler de yenilenir (`pinned-files.test.mjs` hatırlatır).
