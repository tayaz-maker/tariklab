# SOCIAL ENGINE — devir notu (1 Aralık 2026; güncelleme 26 Aralık 2026)

## 0. Büyük yükseltme: nerede kaldık (27 Aralık 2026)

**Sıradaki iş ve oyunun yönü [YOL_HARITASI.md](YOL_HARITASI.md)'de, her işin ayrıntılı planı [PAKETLER.md](PAKETLER.md)'dedir; bu not kodun nasıl
çalıştığını anlatır.**

**W1 bitti: harita tek değil.** `World.place` hangi semtte olunduğunu söyler (yoksa Daramcık), `World.areas` uyuyan semtlerin kedisini, köpeğini, park etmiş aracını, `World.yolda` süren yolculuğu tutar; komşunun semti `Npc.area`'dır. Üçü de yalnız Daramcık dışına çıkılınca yazılır.
- `sim/yer.ts: yerles` haritayı hayatın semtine getirir; `engine.ts: step` her adımda sorar, böylece sayfadaki iki hayat iki ayrı semtte olabilir.
- `sim/gecis.ts: gec` semt değiştirir: geride kalanlar `hidden: "away"` olur (oyunun "karşıda" dediği hâl), gelinen semtin insanı kendi kapısında uyanır. Her yeni semtin insanı kendi zarını (`n.rg`) atar.
- Başka semtteyken bir dakika `engine.ts: elsewhere` içindedir: oyuncuyla ilgili her şey sürer, Daramcık'ın sokağına bağlı olanlar bekler. Yeni bir `…Minute` yazan bu listeye de bakar. Gözaltından ya da cezadan çıkışta `playerMinute` semtin kendi karakolunu bildirir. Karakolsuz yerde Daramcık’a dönüş mesafeye bağlı değildir.
- Haritadan bir kez hesaplanıp saklanan her şey `HERE.n` değişince yeniden hesaplanmalıdır. Daramcık'a özel çizim ve kural `HERE.look` ya da `disarida(w)` ile ayrılır.
- Başka semtin işi, hikâyesi ve günü de veridir (`world/areas/semt.ts`); `areas/index.ts: ekle` onları `ISLER`, `ANLAR`, `HIKAYELER` içine koyar. İşi **her zaman `postOf(id)` ile oku**: bulunduğun semtten görünen kapıyı ve saatleri verir. `POSTS` yalnız Daramcık'ındır. Bir hayatın işi başka semtteyse `ui/app.ts: begin` o dosyayı bekler (`sim/yer.ts: bagliSemtler`).
- Yeni semt: [SEMT_REHBERI.md](SEMT_REHBERI.md). Dosyaların yeri: [DOSYALAR.md](DOSYALAR.md).

**H3 (31 Aralık 2026).** Yemek, müzik, denetim süresi, Mokotów (#617) ve iç mekânlar (#618) tek dalda: `social-engine-yemek`. Ayrıntı [PAKETLER.md](PAKETLER.md) H3.
- **Nerede yenir:** `sim/street/karin.ts`; en yakın açık yer `acikana`, evin erzağı `erzakci`. Büfenin yerini `areas/index.ts: bufesi` haritadan bulur, resmi `render/ozel.ts: bufeIsaret`.
- **Dükkânın işi:** `world/street/meslek.ts` (veri), `sim/street/meslek.ts` (sayfa `tezgah:<bina>`). Yeni dükkân `DUKKAN`a ve `IMZA`ya bir satır ister.
- **Ortak tezgâhlar** (berber, eczane, sağlık ocağı, hamam, terzi, kahve, muhtar, nalbur, pasaj…): kuralı tek, adı semtin. `sim/street/burada.ts` sayfanın adını binadan, sözünü orada çalışandan alır; Daramcık'ın adları (`world/street/burada.ts: adlar`) başka semtte görünmez. Yeni bir ortak sayfada Daramcıklı bir ad geçiyorsa o listeye eklenir; `burada.test.ts` arar.
- **Berbere, eczaneye, terziye, sağlık ocağına oda vermek:** harita satırına `venue`, `door`, `hours` ve `dukkan("berber", …)`, bir de içeride `berber` hizmeti yazılır. Ustayı tezgâha `areas/index.ts: tezgahaGecir` geçirir, sokaktaki hizmeti o kaldırır; `kisiler` satırına dokunulmaz.
- **İş kıyafeti** yalnız resimdedir (`render/isgiysi.ts`); odaya girilmeyen dar evlerin içi sayfanın başında görünür (`ui/street/iceri.ts`).

**A4 ve M2 bitti (27 Aralık 2026).** İstanbul'un ilk on ikisi ve semtlerin kendi oyunları: [PAKETLER.md](PAKETLER.md) M2. **G0 bitti (28 Aralık):** Varşova’nın altyapısı, plan [KURESEL.md](KURESEL.md). **G1–G8, V4 (uçak), V5 (duraklar) ve W4 (açık hava) bitti, canlıda (28 Aralık, PR #588).** Astra'nın sırası [ASTRA.md](ASTRA.md). **A5 ve U1 de bitti:** Şişli, Mecidiyeköy, Eyüpsultan, Ümraniye, Sarıyer ve Boğaziçi. Ertelenenler (Gaziosmanpaşa, Bakırköy, Ataşehir, Beykoz, Sarıyer'in kalanı) Astra'nın limiti yenilenince: [YERLER.md](YERLER.md#i̇stanbul).
- **Boğaziçi (U1):** bölümler `world/work/schools.ts` (`BOGAZICI`), sözler `world/work/bogazici.ts`, kulüp, çim ve şenlik `sim/work/bogazici.ts`; başka semtteki okulun yolu `school.ts: okulYolu`. Başka semtte gönül: `Semt.bekar`.
- **Metrobüs (V3):** hat ve semtlerin durağı `world/metrobus.ts` (`MB`), kuralı `sim/street/metrobus.ts` (bilet `BusTicket.mb`, eylemler `mbSec`), sözleri `world/street/metrobus.ts`, sahnesi `render/yol/metrobus.ts`, durakların arkasındaki yapı `render/yol/duraklar.ts` (`ARKA`; bakmak için `scripts/social-engine/yol-bak.mjs`), sokaktaki merdiven `areas/istanbul/metrobus.yapilar.ts`. `MB`de olan semtin haritasında `metrobus` kapısı olmak zorundadır.
- **Özel mülk:** verisi `<semt>.mulk.ts` (`MULK`, biçim `world/areas/mulk.ts`), kuralı `sim/money/ozel.ts`, sayfası `ozel:<kimlik>`, levhası `render/ozel.ts`, resmi `ui/money/ozel.ts`. Hayatta `Player.ozel`. Her gün 08.00'de `ozelMinute`. Yeni semtte dosyayı Claude yazar; Astra yapıyı, boş kapı önünü ve bakacak komşuyu.
- **Racon:** `sim/crime/racon.ts`; karşı tayfa `RAKIP`, semtin kendi tayfası `kose` (Daramcık'ta `DARAMCIK_TARAF`). Eylemler `rc:` ile başlar. `Player.racon`.
- **Semtin oyunları:** `sim/play/semtoyun.ts` (`carsi`, `vapurturu`, `tribun`, `hipodrom`), mekânın türüne bağlıdır. Yeni bir vapur hattı `HATLAR` içine yazılır.
- **Ada:** `akis.ts: faytonDevri` takvimi, `neyle` sokağın aracını söyler; fayton ve elektrikli araç `render/wheels.ts` modelidir (atın adımı `step`). Tur ve geceleme `sim/play/ada.ts`; gece `held: "yati"`, dakikası `yatiDakika`.
- Bir semt gelince: `kural` (denetim), `levha-bak.mjs`, `semt-bak.mjs` resimleri, sayfa turunda `mekan` (`SE_YER`), özel mülkü yazmak, sözleri okumak.

**A2 ve A3 bitti (27 Aralık 2026).** Ankara'nın sekizi ve İzmir'in sekizi oynanıyor: [PAKETLER.md](PAKETLER.md) A2 ve A3.
- Yeni bir yer gelince: denetim, `levha-bak.mjs`, dokuz resim, sayfa turunda `mekan` (`SE_YER=<kimlik>`), sözleri okumak.

**M1 bitti (27 Aralık 2026).** Yerin mekânları: [PAKETLER.md](PAKETLER.md) M1, nasıl yazılır [SEMT_REHBERI.md](SEMT_REHBERI.md).
- Mekân veridir (`<yer>.mekanlar.ts`), kapısı `mekan:<kimlik>` hizmetidir (`areas/index.ts: ekle`). Yeni bir türe kendi kuralı `sim/play/mekan.ts: turGrup` ve `turAct` içinde yazılır; içinin resmi `ui/play/mekan.ts: IC`. Türün kapıdaki sözü, simgesi ve kısa adı `areas/kapida.ts`.
- Ne nerede olur, `UYGUN` söyler; değiştirmek sahibinin kararıdır. Pavyon masası `player.masa`, defterdeki borç `done["mkb:<kimlik>"]`, vadesi `done["mkv:<kimlik>"]`. Sayaçlar `mk:` (bu gece), `mk#` (toplam), `mk@` (son gelinen gece).
- Toplu taşıma 2026–2027'nindir ve baştan açıktır **[Karar]**; takvim ve fiyatlar 2017'de başlar.

**V1 ve V2 bitti (27 Aralık 2026).** Araçlar ve yolculuk: [PAKETLER.md](PAKETLER.md) V1 ve V2.
- `w.yolda.how`: `durak`, `dolmus`, `taksi`, `araba:<no>`, `misafir:<komşu>`, `metro`, `tramvay`, `iskele`, `otogar`, `yaya`, `kamyon`. Yeni bir gidiş yolu ekleyen `ui/street/gecit.ts: HOW` ve `render/yol/index.ts` içine sahnesini de yazar.
- `gecit.ts` yalnız bakar: hangi sahne, ne kadar süre, saat ne hızla aksın (`gecitHizi`). Sahne açıkken sokak çizilmez, `#hud` ve `#sleep` gizlidir (`body.in-gecit`); konuşma, panel ve `ui/yolculuk.ts` üstte kalır. Yolculuğun adı (`simdi`) yol boyunca değişmemeli: değişirse sahne baştan başlar. `kapi` bu yüzden adın içinde yok, varışta değişir.
- Sahneler `render/yol/{metro,disari,iceri}.ts`; ortak parçalar `kit.ts`. Bir sahne `Sahne` alır, `t` 0–1 arasıdır, durum tutmaz: aynı `t` aynı resmi verir. Kare başına 1–5 ms.
- Yerin trafiği `HERE.trafik`’tir. `akis.ts: seritEngeli` bir şeridi baştan sona dener.

**W3e bitti (27 Aralık 2026).** Yerel şube ve karakol aynı haritada iki ayrı hizmettir. Semt dosyası ve kurallar [SEMT_REHBERI.md](SEMT_REHBERI.md) 5. bölümde.
- `Shop.subeler?` yalnız açılmış şubeleri semt kimliğiyle tutar. Sonuncu devredilince alan silinir. Eski kayıtta yoktur. Sürüm 11 ve anahtarlar aynı. `bagliSemtler` şubelerin dosyalarını da işlerin yanında yükler.
- `sim/work/subeyeri.ts` içerideki tezgâhı bulur. `subesayfa.ts` teklif ve hesap, `sube.ts` açma, denetim, devir ve kapanış içindir. Oyuncu nerede olursa olsun `engine.ts` içindeki üç dakika yolu 23.55’te aynı hesabı yapar. `last` bir günü iki kere yazdırmaz. Komşu cebinden öder. Fiş farkı `eksik` alanındadır. Kasa tükenince `ref: sube:<semt>` mesajını `pass.ts` sessizde bile borç sayar ve Dükkân › Şube’ye götürür. Askerlik şubesinin mesajıyla karıştırılmaz.
- `sim/crime/karakol.ts` kapıyı ve çekilen aracın hangi semtte olduğunu bulur. Tutukluluk, tahliye ve telefon aynı adresi kullanır. Aracı getirmek için kapının yanında boş bir yer aranır. Eski haritada karakol yoksa Daramcık görev yapar. Dosya bütün semtlerde ortaktır.
- `sim/yer.ts: evcilYerles` kamyonla taşınan evcil hayvanı yeni evin listesine alır. Kısa ziyaretlerde hayvan evinde kalır. Eski bir kayıtta önceki semtte kalmışsa kayıt açılınca düzelir. `tests/evcil-tasinma.test.ts` iki yönü, emaneti ve kayıt açılışını sınar.
- Denetimler `tests/{sube,sube-yol,karakol,ties}.test.ts` ve `scripts/social-engine/{sube,karakol}.mjs`. Son ikisi hem botta hem üç tarayıcı turunda yer alır. Yalnız yenileri denemek için `node scripts/social-engine/tour.mjs webkit,firefox,chromium sube,karakol`.

**C1 bitti (çalışma #562, birleşme #566).** Oyuncunun kayıt sürümü, anahtarları ve Daramcık’ın kuralları için yeni bir biçim yok. Kayıt listesi her yuvayı bir kez okur.
`ui/keep.ts` otomatik kayıt ve hayatın kapanışında sekmenin açtığı kopyayı denetler. Dosyadan yüklemede ve yer kalmadığında son sağlam kopya korunur.
Para işlemlerinde yalnız eldeki kullanılabilir tutar çekilir. Borçlu oyuncu ücretsiz yolu seçebilir. Düzen, sefer saatine, kapanan yere ve derse elle oynayanla aynı koşullarda bakar.
Görünmeyen sayfa ilerlemez. Geri dönünce eski parmak hareketi sürmez. C1’in ölçümleri ve açık telefon denemesi [PAKETLER.md](PAKETLER.md) içinde.

Sahibi oyunu "iyi prototip"ten tamamlanmış oyuna taşıyan sekiz aşamalı bir iş verdi. Her aşama ayrı
PR'dır ve canlıya çıkar. Sıra: **A** telefon temeli, **B** görüntü (gerçek piksel üretimi), **C** ilk 10
dakika ve arayüz, **D** his, **E** oynanış derinliği (telefon, araç, ev eşyası, kıyafet, tayfa ve bölge,
dedikodu; en az 12 yeni sahne), **F** denge (200 tohum × 180 gün), **G** paylaşım (kart ve GIF),
**H** sağlamlık (üç tarayıcı, en kötü veri).

- **A bitti.** Arayüz parmağa göre baştan yazıldı: `ui/touch.ts` (yürüme çubuğu, dokunma, sıkıştırma, çentik
  payı), `ui/citymap.ts` (köşe haritası ve büyük harita), `ui/creator.ts` (altı kısa adım ve "Rastgele
  başla"), `ui/icons.ts` ve `render/pix.ts` (tam piksel ızgarası; B aşamasının temeli), `ui/styles.css`
  (kod olarak yazılmış piksel çerçeveler). Dokunulan insana, dükkâna, banka yürünür ve iş kendiliğinden
  yapılır. `scripts/social-engine/phone.mjs` bütün ekranları altı telefon boyunda ölçer: her dokunma hedefi
  en az 44×44, giriş yazısı en az 16 piksel, yana taşma yok; bot bunu her seferinde koşar.
- **B bitti.** Çizim katmanı baştan yazıldı; eski eğrili çizim (`iso.ts`, `props.ts`, `people.ts`) silindi. Sokak
  küçük bir tuvale bire bir pikselle çizilir, sayfaya tam sayı katıyla ve yumuşatmasız konur. `pix.ts` ızgara
  ve dış hat, `font.ts` tabela harfleri (Türkçe), `folk.ts` insan, kedi, portre, `things.ts` eşya, ağaç, tramvay,
  vapur, `buildings.ts` evler ve odalar, `ground.ts` zemin ve deniz, `renderer.ts` sahne ve ışık. Her görüntü
  bir kez üretilir, sonra önbellekten basılır. Işık sol üstten; gece ikinci bir küçük tuval çarpılarak konur,
  tabela ve pencere kendi ışığını korur. Mekâna girince çatı yavaşça (0,76 sn) kalkar, dışarısı kararır ve oda
  ekranı doldurur; oda **tamamen üstten** çizilir: arka duvar şeridi yok, duvarların yalnız üstü görünür, adlar ve
  yazılar duvarın üstündeki levhada, tezgâhtaki panoda ya da zemindeki karoda (`BOARDS`, `MOSAIC`). Oyuncunun
  çevresinde her ışıkta beyaz çizgi, başında pembe ok durur. `tests/picture.test.ts` tabelaların çakışmadığını,
  her insanın dış hatlı ve sınırlı paletli olduğunu, çizimde eğri ve dosya bulunmadığını sınar; bot ekranın
  gerçekten tam piksel olduğunu ölçer. Ölçümler: öğle meydanı doygunluğu 38 → 118, masaüstü kare süresi (ekran
  kartsız makinede) 39 → 17 ms, 4 kat yavaş işlemcide 170 → 35 ms.
- **C bitti.** Karşılama metni kalktı; hayat kapının çalınmasıyla başlar (`sim/time/opening.ts`): Şükran Hanım kapıya gelir
  ve kendisi konuşur, tencere Rıza Usta'ya gider (para, ilk çay), Cemo'nun zarfı bir seçim ve bir risktir (polise yakın
  geçince Maske zarı), sonra Nuri Amca'nın hikâyesi. Durum `player.opening` alanındadır; eski kayıtlarda ve testlerin
  kurduğu dünyalarda bu alan yoktur ve hiçbir şey değişmez. `sim/time/guide.ts` hedefleri yere çevirir: `leadOf` (sırada ne
  var, nerede, konuşmada hangi seçenek), `needOf` (açlık, yorgunluk, hastalık, moral, soğuk: yalnız kritikse). Arayüz
  aynı yeri dört biçimde gösterir: yerde sarı ışıklar ve halka (`Frame.trail`, `Frame.goal`), hedefin üstünde ok, ekran
  kenarında yön oku (`#way`), iki haritada işaret. Karta dokununca ya da **G** ile oraya yürünür; telefonda boş kalan
  büyük düğme "Git" olur. HUD sadeleşti: dört ihtiyaç dört ikon, kritik olan `#need` uyarısı olur. Defter, Hayat, Cep ve
  Yetenek tek defterde altı sayfa (`ui/app.ts: book`). `scripts/social-engine/eyes.mjs` okuma bilmeyen bir oyuncudur:
  yalnız sarı düğmeye, sarı seçeneğe ve bayraklı karta bakar; ilk günün dört hedefini bitirmesi şarttır.
- **D bitti.** Oyuncunun başına gelen her şey aynı anda görülür ve duyulur; bunu tek yer yönetir: `ui/feel.ts` her karede
  hayatı bir önceki anla karşılaştırır, fark varsa (adım, kapı, para, seviye, bölüm, uyku, ölüm) küçük resmini
  (`render/fx.ts`: toz, su, kar izi, para, kıvılcım, ışık sütunu, kalp ve bulut, sarsıntı), sesini (`ui/audio.ts`) ve
  gerekiyorsa ekranı kaplayan pikselli yazıyı (`#banner`) çıkarır. Zar atışı `ui/die.ts`'tedir: gerçekten dönen küp,
  piksel piksel hesaplanır; altı "tuttu", kırmızı tek "olmadı". Kavgada darbe geri çekilip iner, vurulan savrulur ve
  beyaz parlar, can çubuğu darbe değdiği an düşer. Konuşanın yüzü sözüne göre değişir (`folk.ts: Mood`), ağzı oynar,
  sesi kişiye özgüdür. Yağmurda yerdeki su neonu ve lambaları yansıtır, şimşek çakar. Uyurken görüntü daralır, ölümde
  renk çekilip kapanır; son sayfa ancak ondan sonra açılır. Konuşma kutusu baştan son boyundadır: yazı akarken
  düğmeler yerinden oynamaz; dokununca ya da **Enter** ile yazı tamamlanır. `tests/feel.test.ts` ve
  `scripts/social-engine/moments.mjs` (bot koşar) arayüzde yalnız `transform` ve `opacity` oynadığını, hareketi azalt
  ayarında hiçbir şeyin oynamadığını sınar.
- **E1 bitti (telefon ve tekerlek).** `sim/phone.ts` telefonun kurallarıdır: numara konuşarak alınır, yazan herkes
  oyunun kendi kurallarıyla yazar (selam, davet, borç, iş, kira, dolandırıcı, gece işi); verilen söz tutulur, çünkü karşıdaki
  gerçekten çay ocağına gidip bekler. İş Kapısı'nda paket (yaya), kurye (tekerlek), nakliye (araba) ve vardiya vardır.
  `sim/street/wheels.ts` araçtır: yön, hız, ağırlık, yakıt, hasar, sigorta, ehliyet, çevirme, kaza, çalma, ilan; rıhtımda kiralık,
  Yokuş Han'da galeri, Tulumba Sokak'ta pompa (`ROAD`). `sim/people/group.ts` mahalle grubudur: hiçbir şey saklamaz, dünyayı
  değiştirmez, konuşma tarihten çıkar. Ekran `ui/phone.ts`'tedir. Araçlar `render/wheels.ts`'te küçük bloklardan kurulur ve
  24 yönde bir kez çizilir. Bu aşamadan sonra eklenen bütün şans **`w.rng2`** akışından çekilir (`core/rng.ts: rnd2, rint2,
  pick2`): eski sistemlerin günü yeni özellik yüzünden değişmesin diye; yeni kod `rnd` kullanmamalı. Dokunarak sürüşü
  `sim/time/autopilot.ts: driveTo` yapar: güney şeridi tutar, yayaya yavaşlar ve korna çalar, köprüde tramvaya yol verir.
  Kayıt sürümü 11'dir; 9 ve 10 açılır (`sim/save.ts: bringForward` eksik ne varsa verir). `tests/fixtures/life-v10.json`
  eski kodla üretilmiş gerçek bir sürüm 10 hayatıdır. `scripts/social-engine/road.mjs` telefonu ve yolu elle kullanır gibi sınar.
  Ek ve saat ekleri tek yerdedir: `core/suffix.ts` ("Tarık'ı", "18:30'da").
- **E2 bitti (ev ve kıyafet).** `sim/family/house.ts` evin eşyasıdır: 14 eşya (`FURN`) ve eskisinin yerine geçen dört şey (`BETTER`:
  yatak, kanepe, kilit, alarm). Alınan ertesi sabah 10:30'da kutuyla gelir, oyuncu yerleştirir (`ui/family/decor.ts`; dünya o
  sırada durur). Yere konan eşya yürümeyi gerçekten kapatır (`world/map.ts: setFurniture, blockAt`); `canPut` kapıya, yatağa,
  ocağa, dolaba ve misafir yerine giden yolu kapatacak yeri kabul etmez. Rahatlık uykuyu ve günlük morali, zevk misafiri,
  göz alıcılık hırsızı etkiler. Ahbap telefonla eve çağrılır, gelir ve sözü o açar; ev için ne düşündüğünü söyler, çay,
  sofra, film ve plak ayrı ayrı işler. Hırsız gece ev boşken ya da uyurken girer (kilit, alarm ve sokaktaki ad caydırır);
  evde yakalanırsa kavga olur, yenilen eşyayı bırakır. `sim/body/wear.ts` kıyafettir: 16 parça (`CLOTHES`), dört yer (üst, dış,
  alt, baş). `player.look` artık dolaptan çıkar (`lookIn`); doğrudan `look` yazma, `closet.base`i değiştirip `dress` çağır.
  Şıklık Karizma zarına, sokak Sokak zarına, kapüşon ve gözlük Maskeye işler; sıcaklık kışı keser; üst baş kirlenir ve
  yıkanır. Suçtan sonra üstünü değiştiren, tarifteki kişi değildir (`law.worn`, `changed`): takip daha çabuk soğur. Dükkânlar
  Değirmenaltı'nda: Değirmen Giyim, Tepe Mobilya, Berber Cemil; takım elbise Terzi Arif'te. `scripts/social-engine/flat.mjs`
  yerleştirmeyi, dolabı ve misafiri elle kullanır gibi sınar.
- **E3 bitti (tayfa, bölge, dedikodu, dertler, beş yeni hikâye).** `world/crime/turf.ts` mahalleyi dörde böler; her bölgenin sokakta bir
  köşesi vardır. `sim/crime/crew.ts`: Keten Necmi Değirmenaltı'nı, Bulut Ferdi Selvili'yi tutar; Çarşı ve Rıhtım sahipsiz başlar.
  Racon 10 ya da itibar 40 olunca ahbap komşular (`ABLE`, 11 kişi) işe alınır. Nöbetçi akşam gerçekten köşeye gidip durur
  (`npc.ts: postAt`, act `nobet`), baskı başkasının tutuşunu gevşetir, tahsilat cumartesi zarf toplar, haftalık cuma kasadan
  çıkar. Bölge kollanır (az para, itibar, %8 indirim) ya da haraca bağlanır (çok para, dosya, küskün esnaf). Baskın telefona
  yazılır (paket bittiyse yazılmaz); gidilir, adamlara bırakılır ya da çekilinir. Sadakati düşeni öbür taraf ayartır: önce ihbar
  gelir, yüzüne sorulabilir, yoksa kasayla gider, köşeyi açar ya da karakola konuşur. `sim/people/memory.ts` komşunun oyuncuyla
  ilgili hatırladığıdır (`remember`, `heart`): selamda söylenir, fiyata yansır, çok ağırsa mal satılmaz. `sim/people/gossip.ts`
  dedikodudur (`w.talk`): gören bilir, sohbeti biten çiftler birbirine aktarır, adı geçen kendi hakkında söyleneni duyar.
  `sim/people/aims.ts` herkesin kendi derdidir (para, araya girecek biri, cesaret); oyuncu karışmasa da kendi kendine olur ya da
  olmaz. `sim/people/tales.ts` beş yeni hikâyedir (Emre, Songül, Cansu, Feride Teyze, Yıldız Hanım: 16 sahne); `story.ts` ile aynı
  biçimdedir ve onun içinden okunur. Küskün iki komşu yan yana gelince atışır (`feuding`); sohbet zarı yine ana akıştan
  çekilir, böylece eski günler değişmez. Komşuların kendi ağzından bilgileri `world/lines.ts: BIO`dadır: yeni metin yazarken
  önce oraya bak. `scripts/social-engine/crew.mjs` tayfayı, köşeyi, baskını ve uzun konuşma listesini telefonda sınar.
- **F bitti (denge ve Elden).** Beş yol (dürüst iş, ticaret, suç, kumar, karışık) `tests/lives.ts`'teki botlarla oynanır: insanın
  kullandığı kapılardan geçerler, dünyayı elle değiştirmezler. `scripts/social-engine/balance.mjs` binlerce hayatı bütün
  çekirdeklerde oynatır, yarıda kalırsa kaldığı yerden sürer; sonuç tablosu `BALANCE.md`dedir. Ölçüm şunları değiştirdi:
  soyulan dükkân 45 gün kilidini ve kasasını değiştirir (`WARY`), art arda soygun dosyayı kalınlaştırır, dosya her sabah
  yeniden okunur; ispatlanamayan dosya düşer, evde durmak takibi gerçekten söndürür; cezaların en ağırı tam, ötekiler üçte bir
  yatılır; uyuşturucu alıcısı kendi cebinden, dört günde bir öder; üçüncü kira ödenmezse evden çıkılır; açlık ve bakımsızlık
  öldürmez, hastaneye düşürür; ilk hafta sokakta bıçaklanan ölmez (`Fight.early`); küçük iyilikler adı ancak bir yere kadar
  taşır (`stats.ts: inch`). **Elden** (`sim/money/trade.ts`, `world/money/goods.ts`, `render/goods.ts`, `ui/money/elden.ts`) ikinci el alım
  satımdır: ilan telefona düşer, eşya sahibinin kapısında ya da yanında görülür, kusuru zarla bulunur, pazarlık edilir, evde
  onarılır, ilana konur, alana götürülür; kusuru saklanan mal geri konuşulur, üstünde isim kazılı olan çalıntıdır. Satıcı
  tanındıkça pahalı mal gelir ama herkes fiyatı bilir (`RANKS`). `tests/loops.test.ts` bütün tezgâhlarda ikişerli bütün
  basışları dener: hiçbiri zaman ya da emek harcamadan para bırakmaz. Yol bulucu aynı yolları 2,6 kat hızlı bulur.
- **G bitti (paylaşım).** Bir hayat tek karta ve üç saniyelik filme sığar. Ne yazacağına `sim/time/legend.ts` karar verir: hayat
  boyunca bir şey saklanmaz, her şey kayıtta zaten duranlardan okunur (unvan, en çok dört cümle, dört rakam, yanında duracak en
  çok altı kişi, yer). Resmi `ui/share.ts` çizer: oyunun kendi pikselleriyle 216×270, her piksel beş nokta (1080×1350); sokak
  oyundaki çizicinin ta kendisidir (`createRenderer(canvas, true)`), kurulmuş küçük bir dünyayı çizer ve oynanan hayata
  dokunmaz. Film 648×810 ve 34 karedir: günler akar, mevsim döner, insanlar tek tek yanına gelir. Küçük harfler
  `render/font.ts`'tedir (`print`). GIF'i `gifenc` 1.0.3 sarar (MIT, `LICENSES.txt`); `ui/gif.ts` ayrı dosyadır ve ancak GIF
  istenince iner. 1,9 MB'ı geçerse renk sayısını düşürüp yeniden sarar. `ui/send.ts` kartı gösterir: telefonda sistemin
  paylaşma menüsü (`navigator.share`), yoksa indirme. Resim menüden önce hazırlanır, çünkü tarayıcı menüyü yalnız taze bir
  dokunuşta açar. Mola menüsünde, hayat bittiğinde ve fotoğraf modunda ("GIF": gördüğünün iki buçuk saniyesi) vardır.
  `scripts/social-engine/share.mjs` dosyaların boyunu, kare sayısını, ağırlığını ve iki yolu da sınar. Derleme artık birkaç
  dosya çıkarır (`app-*`, `gif-*`, `chunk-*`): sesler yalnız `app-*` içinde kalmalı, `silence.test.mjs` bunu ister.
- **H bitti (sağlamlık).** `scripts/social-engine/worst.mjs` üç hayatı her ekranda, yedi boyda ölçer: her şeyi olan (40 harfli ad,
  milyarlar, dolu listeler), hiçbir şeyi olmayan (tek harf, sıfır lira, boş listeler) ve her şeyden birer tane olan (adında tilki,
  bir kuruş, bir gün). Bozulan şey kaydın içine yazılan veriyle bozulur; sayfaya el sürülmez. Ad `core/name.ts`'ten geçer: 1–40
  işaret, her alfabe; komşular uzun adın ilk sözcüğünü söyler (`calledBy`). Ekler `core/suffix.ts`'te adın okunuşuna uyar
  ("J'nin", "Can 7'ye", "Halûk'un"); cümleye elle "'in" yazma. Dar yerde para sözle yazılır (`money.ts: tlShort`), sayılar
  `count` ile. Kayıt: `sim/save.ts` her yuvanın ne olduğunu söyler (`slotState`: açılır, eski, yeni, bozuk, boş); `ui/keep.ts`
  yer kalmayınca hayatı sayfada tutar ve bunu bir kez söyler, sayfa arka plana atılınca kaydeder, hayatı dosyaya alır ve
  dosyadan açar (yabancı dosyadaki hiçbir işaret sayfaya kod olarak geçemez). Yeni hayat, eskisini boş bir yuvaya taşımadan
  üstüne yazmaz. `scripts/social-engine/saves.mjs` dolu, kapalı ve yarım depoyu gerçek tarayıcıda dener.
  `scripts/social-engine/tour.mjs` aynı sınamaları WebKit, Firefox ve Chromium'da baştan sona koşar; yayından önce çalıştır.
  iPhone'da ses yalnız biten bir dokunuşun içinde uyanır (`audio.wake`).
- **Baştan sona oynama turu (23 Aralık 2026, öğleden sonra).** Oyun masaüstünde ve telefon boyunda elle oynandı; çıkanlar kapandı:
  - *Ekrandan taşan düğme:* karakter kutusu Safari'nin çubukları açıkken (390×664) büyüyüp "İleri"yi ekranın altında bırakıyordu. `phone.mjs`
    artık her düğmenin **ulaşılabilir** olduğunu da ölçer (ekranda ya da ekranda duran, kayan bir kutunun içinde) ve sekiz boya bakar.
  - *Bas bas kazan:* tek konuşmada aynı soruyla dost olunuyor, ATM'ye para yatırıp çekmek deneyim, kedi ve çay sınırsız moral ve enerji
    veriyordu. Bir konuşmada her soru bir kez sorulur (`Convo.asked`); komşu, tezgâh, kedi, çay ve berberin günlük bir sınırı vardır (`player.ts:
    pep, pet, custom`, `rpg.ts: lesson`). `tests/loops.test.ts` her basışı otuz kez dener. Yeni bir eylem eklerken bu sınama ona da bakar.
  - *Geciken misafir:* çağrılan komşu yolun uzunluğuna göre erken çıkar (`phone.ts: wayOf`), gecikirse yazar; bekleme süresi oturduğu andan
    sayılır. Eskiden kendi geciken komşu oyuncuyu "ekti" sayıyordu.
  - *Büyük düğme:* konuşma bitince ya da kova dolunca aynı şeyi yeniden önermez, hedefe götürür (`app.ts: inHand`). Yürünen hedef, elde
    edilebildiği sürece değişmez (`guide.ts: leadOf(w, held)`).
  - *Kıyafet ve ad:* gün içinde ilk konuşulan kişi üst başa bakar (`wear.ts: firstLook`). Böylece altı sistemin altısı da paraya, ada, zamana ve
    en az iki başka sisteme bağlıdır; bunu `tests/ties.test.ts` oynayarak sınar.
  - Zarın sonucu ayrı bir levhada durur (`#talk-cast`); ekranda cihazın kendi zar resmi yerine oyununki çıkar.
  - Telefonda sokak adı ve yön oku kartların bittiği yerin altında durur (`app.ts: cardsEnd`); mola menüsü eş düğmelerden, tek sayıda kalmayan
    sıralardan oluşur (`.menu.even`).
  - *Canlıda, ilk dakika:* yön okunun yeri ayrı bir hesaptır (`ui/way.ts`, `tests/way.test.ts`): kartlarla düğmeler arasında kalır, hedefin olmadığı
    yana çıkmaz; orada bir şey söylenirken üç saniye çekilir. Kendi kendine yürürken büyük düğme hep "Dur"dur, yanından geçilen scooter ya da
    komşu onu değiştirmez (`app.ts: inHand`). Bunlara ve eksik seçim uyarısının okunduğuna `phone.mjs` bakar.
- **D1 bitti: zaman ve düzen (23 Aralık 2026).** Karakter kurulan düzeni kendi yaşar; "yarına", "haftaya", "aya" geçilir; önemli bir şey olunca
  zaman durur, nedenini tek cümleyle söyler ve oyuncuyu olayın yerine götürür.
  - *Tek kural:* ayrı bir hızlı hesap yoktur. Düzen (`sim/time/routine.ts`) her adımda ne yapılacağını seçer (`next`), işi `DO` tablosu yürütür ve dünyaya
    **yalnız oyuncunun kapılarından** dokunur (`DOORS`: tezgâh, konuşma, telefon, iş). Zaman geçirme (`sim/time/pass.ts`) aynı `step`'i çağırır, üstünde
    dakikada bir bakan bir göz taşır. `tests/time.test.ts` düzenin bir haftasını kapı kapı kaydeder, düzen kapalıyken elle yeniden basar: aynı dünya çıkar.
  - *Durma:* `pass.ts: judge` neyin önemli olduğunu, `WEIGHT` hangisinin önce geldiğini söyler. **Yeni bir önemli olay ekleyen, onu buraya da yazar.**
    `tests/watcher.ts` ayrı yazılmış ikinci bir gözdür: on iki çeşit hayatta görülmesi gerekeni kendisi arar, duranla karşılaştırır.
    `node --experimental-strip-types tests/watcher.ts 200 14 1` → 200 hayat, görülmesi gereken 3.907 şey, kaçan 0 (altı on dakika).
  - *Ajanda* (`sim/time/agenda.ts`): gelecek her şey (`agenda`), söz verme, saat önerme (`slots`, `nameTime`), erteleme, iptal, çakışma (`clash`: başka söz,
    vardiya, tutulduğu yer). Söz bozmak ilişkiyi, tekrarı mahalledeki adı bozar (`wordOf`, `wordBroken`).
  - *Hikâye* (`sim/time/diary.ts`): defterden, ilişkiden ve mahalle olaylarından seçilir; olmayan bir şeyi söylemez (`tell`).
  - *Ekran* (`ui/time/time.ts`, `ui/app.ts: startRun, run, endRun`): saat kartına basınca ya da N ile açılır. Geçerken sokak arada bir görünür, çubuk ilerler,
    "Dur" hep çalışır; bir seferde en çok 92 ms çalışılır. İlk gün kapalıdır, ikinci sabah kendini bir kez tanıtır. Tuşa, çubuğa ya da ekrana dokunan
    direksiyonu geri alır (`letGo`).
  - *Hız:* bir hafta 4 kat yavaş işlemcide 2–3,5 sn, ay 9–14,5 sn (`scripts/social-engine/time.mjs` ölçer, 5 saniyeyi aşan hafta düşürür). Kazanç
    yinelenen işten geldi: her komşu kaydı aynı biçimde (`npc.ts: fitNpc, fitAct`; kayıt açılırken de), yol arama tek yığınlı ve hep en kısa yol
    (`path.ts: search`), geçerken kamera sabit. Hiçbir kural kısaltılmadı.
  - *Kayıt:* `player.routine` eski kayıtta yoktur, açılınca boş gelir; sürüm 11'de kaldı. Sürüm 9, 10 ve 11'in o günkü kodla yazılmış gerçek kayıtları
    `tests/fixtures/`tedir.
  - *Klavye:* açık sayfada Tab sayfanın içinde döner (`app.ts`, `keydown`); eskiden sayfayı kapatıyordu.
- **D2 bitti: kariyer (23 Aralık 2026).** On işyeri, dokuz meslek yolu. İlan, görüşme, iki aylık deneme, ayın beşinde maaş, izin, terfi, kovulma, tazminat,
  işsizlik ödeneği, emeklilik.
  - *Veri ve kural ayrıdır:* `world/work/jobs.ts` işyerlerini (`Post`: yer kimliği, saat, günler, basamaklar, patron, yanındaki), `world/work/moments.ts` işte
    olanları tutar; `sim/work/career.ts` ikisini de okur. Yeni işyeri eklemek iki satır veridir; `career.test.ts` yürünüp gidildiğini, altı an'ı ve
    ücretin asgariden aşağı olmadığını kendisi denetler.
  - *An'ların dili:* her yol `[etiket, zar, olan, iz, tutmazsa, izi]`; iz harfleri `n` patronun notu, `b` patronla ilişki, `a` yanındaki, `m` moral,
    `p` para, `e` enerji, `i` ad. `momentView` ekrana, `momentAct` dünyaya bakar; görüşme, terfi ve zam da aynı kapıdan geçer.
  - *Bir gün:* `workStop` nereye ve ne zaman gidileceğini söyler (hedef kartı, sarı düğme ve düzen aynı şeyi okur); `workDo` içeri alır
    (`held = "mesai"`), `workOver` akşam bırakır. Not `rate` ile oynar; yükseldikçe zor yükselir, her sabah 50'ye biraz yaklaşır.
  - *Düzen:* işe girince gün mesaiye göre kurulur (`hoursFor`), işten ayrılınca eski saatler geri gelir (`c.f.kalk`, `c.f.yat`). Zaman › Düzenim'de
    "Mesai dışında" ne yapılacağı ayrıca seçilir. Geç kalınacak kalkış saati sayfada söylenir.
  - *Durma:* görüşme, terfi, zam ve işten çıkarılma her zaman, işteki an'lar istenirse zamanı durdurur (`quiet: "is"`). `tests/watcher.ts` artık on çeşit
    hayat dener: işi olan ve iş arayan da var.
  - *Denge:* gündelik iş doyar (`phone.ts: glut, oddDone`), maaşlının üstünlüğü bankada, eczanede ve depozitoda görünür (`onPayroll`, `insured`).
  - *Ekran:* `ui/work/work.ts` görüşme ve an sayfasını (`mesai` paneli), İş Kapısı'nın Kadrolu ve İşim sayfalarını çizer. Geri alınamayan iki şey
    (istifa, şikâyet) iki kez sorulur.
  - *Durma kartı:* yeni açılan kart ilk 300 milisaniyede basışı saymaz (`app.ts: timeButton`): "Dur"a giden parmak davete cevap vermiş olmasın.
  - *Betik:* `build.mjs` telefona giden boyu ölçer, 450 KB'ı aşınca derlemez. Ham boy sınırı kalktı, çünkü açılışı o belirlemiyor: D1 ile D2 arasında 68 KB
    ham fark var, 4 kat yavaş işlemci ve 9 Mbit hatta açılış ikisinde de 4–5 saniye.
  - *Kanıt:* `career.test.ts` (14 sınama), `career.mjs` (görüşmeye yürür, on işyerinde birer gün çalışır, 66 an'ı en küçük ekranlarda ölçer),
    `lives.ts`'te "kariyer" yolu.
- **D3 bitti: eğitim ve askerlik (24 Aralık 2026).** On okul, altı belge, üç diploma; yoklama, tecil, sevk, bir yıl, dönüş, bedelli.
  - *Veri ve kural ayrıdır:* `world/work/schools.ts` okulları (`School`: yer, gün, saat, dönem, gereken adım, harç, verdiği belge), `world/work/barracks.ts` kışlada olanları,
    bedellinin üç an'ını (`PAID`) ve ücretini (`PRICE`: tarih, lira) tutar. `sim/work/school.ts` ve `sim/work/service.ts` okur. Yeni okul bir satırdır.
  - *Tek liste:* saati ve kapısı olan her şey (mesai, görüşme, ders, sınav, sevk) `career.ts: nextCall`'dan çıkar; hedef kartı, sarı düğme, ajanda ve düzen aynı
    yeri okur. İki şeyin çakışıp çakışmadığını `engaged` söyler: gündelik iş, davet, görüşme saati buna bakar.
  - *Sınav ve sevk de birer an'dır:* `career.at.k` = `sinav` ya da `asker`; ekranı `ui/work/work.ts` ve geçiş kartı ortak çizer.
  - *Adım:* derse gitmek, evde okumak ve birlikte çalışmak aynı sayacı doldurur (`school.at.steps`, gereken `per`); yorgun ve aç öğrenmez. Geçme olasılığı `ready`
    ile ekranda yazar, sonuç `rng2`'den çekilir.
  - *Belgenin karşılığı* `career.ts: papered, learnt, entryRung`: belge, istenen haftanın bir kısmı yerine geçer ve işe yukarıdan başlatır.
  - *Askerlik:* durum `player.service.st` ("", cagri, tecil, sevk, gorevde, yapti, kacak, muaf). Giderken `depart`, dönerken `serviceOver`; arada `held = "asker"`, `player.fx`
    dışında kimse yer değiştirmez, kira ve borç işler, sevgili `waiting` ile bekler ya da beklemez. Zaman sayfasında "Terhise geç" çıkar.
  - *Cinsiyet* `bio.sex` ("k" | "e"): yaratıcıda sorulur, eski hayata bir kez sorulur (`kimlik` paneli); sorulana kadar şube kimseyi aramaz. Ad, yüz ve hitap buna uyar.
  - *İlan her zaman vardır:* işi olmayan, en kısır haftada bile üç ilan bulur ve biri acemiden bir şey istemez (`career.ts: vacant`). Tarayıcı denetimi buldu:
    1.500 hayatın 20'sinde ilk hafta üçten az ilan asılıydı, 10'unda acemiye göre olanı yoktu.
  - *Kanıt:* `school.test.ts` (13 sınama; `SE_N=100` ile yüz kişinin bir yılı), `scripts/social-engine/school.mjs` (kayıt, ilk ders, sınav, on sekiz kışla an'ı, sevk ve
    dönüş, eski hayatın sorusu), `watcher.ts` on iki çeşit hayat, `lives.ts`'te "diploma" yolu.
- **D4a bitti: içine girilen dükkân (24 Aralık 2026).** Üç boş dükkân, sekiz iş, toptancı, fiyat, veresiye, eleman, denetim, batma.
  - *Veri:* `world/work/shops.ts`: `ROOMS` (yer, kira, tapu), `SHOPS` (iş: haftada kaç kez gelinir [genç, orta, yaşlı], sepet, saat, mal, mevsim, kurulum), `FIX` (demirbaş: boyu, raf ya
    da soğuk yeri, oturulan yeri, güzelliği), `HANDS` (eleman). Tezgâhta olanlar `world/work/counter.ts: COUNTER`. Yeni iş bir satır, bir oda resmi (`render/shopfit.ts`) ve bir tabeladır.
  - *Müşteri gerçek komşudur:* `callShop` boş vakti ya da açlığı olana sorulur, `wishes` haftada kaç kez geleceğini (ad, fiyat, çeşit, görünüş, yakınlık, ilişki, alışkanlık,
    sahibin gözü) hesaplar, `serve` parayı komşunun cebinden kasaya geçirir. An'lardan gelen para `month.out`'a yazılır, ciroya karışmaz.
  - *Para tek kapıdan çıkar:* `fromShop` sırayla kasadan, hesaptan, cepten öder ve hikâyeye yazar.
  - *Saatler:* dükkânın sabahı da `career.ts: nextCall`'dan çıkar; ajanda, hedef kartı, düzen ve söz çakışması onu mesai gibi görür. `held = "dukkan"` iken oyun
    dakikaları tezgâhtaki "Hız" düğmesine göre akar (`app.ts: PACE`).
  - *Eleman* `npc.job.spot = "w.dk"` olur, tezgâhta yer, evinden vaktinde çıkar (`npc.ts: decide`). İşten ayrılınca eski işine ve saatine döner.
  - *Yerleştirme* evinkiyle aynı araçtır (`ui/family/decor.ts`); dükkânın karoları `SHOP_ROOMS`'tadır, tezgâhın arkası ve önü boş kalır.
  - *Geç gelen parçalar:* betik bütçesi (450 KB) doluyordu. `core/late.ts` ve `build.mjs`'teki `LATE` listesi, uzun metinleri ve ilk dakikada açılmayan sayfaları (telefon,
    yaratıcı, zaman, okul, iş; kışla, işyeri ve tezgâh an'ları) ayrı dosyaya koyar. Oyun açılınca hemen arkadan inerler; hayat, hepsi gelince başlar (`app.ts: onceHere`).
    **Yeni uzun metin ve yeni sayfa bu listeye girer.** Yolda inen betik 440 KB'tan 374 KB'a indi.
  - *Para tuzakları kapandı:* ilk fatura dükkânın açık durduğu günlerindir (`monthBill`), bekleyen borç her gece kasadan ödenir, kapanışta iki sabahlık mal parası kasada kalır ve
    gerisi bankaya yatar (`shopShut`), sipariş eldeki paradan fazla olmaz (`order`). Bunlar yokken bakkal ve büfe iki ayda batıyordu.
  - *Kanıt:* `shop.test.ts` (19 sınama), `scripts/social-engine/shop.mjs`, `watcher.ts`'te on üçüncü hayat, `lives.ts`'te "esnaf" yolu; ölçüm GitHub'da yalnız istenen yol
    için de başlatılabilir (`paths`).
- **D4b bitti: mülk, tadilat, evden iş, kapıya gelen (24 Aralık 2026).**
  - *Veri:* `world/money/lease.ts` (`DEEDS`: kâğıdın yeri; `DOOR_OF`: hangi tapu hangi kapıda; `FAULTS`, `WORKS`, `WALL_INK`, `FLOOR_INK`), `world/money/tenancy.ts` (`TENANTS`, `LEASE`: kiracının
    aradığı an'lar; etkiler tek harflidir, dosyanın başında yazar), `world/work/orders.ts` (`CRAFTS`, `DISHES`). Son ikisi ayrı parçayla iner.
  - *Mülk* `player.props[]`'tadır: `cond`, `faults`, `tenant`, `ask`, `offers`, `work`, `done`, `look`. Değer = taban × mahalle fiyatı × hâl × yapılanlar (`estate.ts: worthOf`). Kira = değerin
    binde 4,2'si (`YIELD`). Alım satım `life.ts`'te, kalanı `sim/money/estate.ts`'te, telefon sayfaları `ui/money/estate.ts`'te.
  - *Kapı* bir tezgâhtır: `services.ts` `mulk:<kapı>`yı `life.ts: doorView`'a yollar; döngü testi de onu açar.
  - *Kiracının ve kapının soruları* iş an'ları gibi `career.at`'ten geçer (`kiraci`, `kapi`). Düzen işini sana bırakmadığında sakince kendi cevaplar.
  - *Evden iş* `player.free`'dedir; bir saat oturunca `held = "evis"`. Düzen, akşam boş vakit bulursa oturur (`routine.ts: evis`) ve biteni teslim eder.
  - *Eskiden kirada yazan mülk* açılışta gerçek bir kiracıya kavuşur (`settleIn`).
  - *Hikâyede para bir kez yazılır:* kapının öbür tarafı parayı kendisi yazdıysa `door()` bir daha yazmaz. Tarihler oyundan öncesini de gösterir (`dateOfDay`).
  - *Kanıt:* `estate.test.ts` (15 sınama), `scripts/social-engine/estate.mjs`, `watcher.ts`'te on dördüncü hayat (mülk sahibi), `loops.test.ts`'te beş kapı.
- **D5a bitti: aile, ev arkadaşı, eş, düğün (24 Aralık 2026).**
  - *Veri* (dördü de ayrı parçayla iner, `build.mjs: LATE`): `world/family/kin.ts` (`TOWNS`, `HOUSES`, `RINGS`: aradıkları şeyler), `world/family/stay.ts` (`STAY`: kalmaya geldiklerinde),
    `world/family/couple.ts` (`BETWEEN`, `SECRETS`, `MATES`, `SHARED`), `world/family/wedding.ts` (`PLAN`, `LISTS`, `STEPS`). Etkiler tek harflidir, `kin.ts`'in başında yazar. `{anne}`, `{sen}` gibi yerleri
    `family.ts: said` doldurur; cümle başını o büyütür.
  - *Durum:* `player.family` (kişiler, borç, altın, ziyaret), `player.ortak` (ev arkadaşı), `love.es` (eşin maaşı, kesesi, sırrı), `love.plan` (düğün). Aile hayatın tohumundan kurulur (`makeFamily`),
    `rng2`'den hiç çekmez; bu yüzden aynı tohum eski hayatın aynısıdır.
  - *Kod:* `sim/family/family.ts` (telefon, ziyaret, para, `said`), `sim/family/household.ts` (evdekiler, ev arkadaşı, eş), `sim/family/wedding.ts`, `ui/family/family.ts` (telefondaki on altıncı uygulama), `ui/scene.ts`
    (memleketin ve gecelerin resmi; `an-sahne` dört kareyi yalnız saydamlıkla çevirir).
  - *Evdeki insanlar komşu değildir:* `house.folk`'ta dururlar, `w.npcs`'e girmezler; suç, aşk ve kavga onlara uzanamaz. D5b'deki çocuk da burada durur.
  - *Sorular* `career.at.k = "aile"` ile gelir (`id`: ara, kal, ortak, es, sir, dugun). `far` işaretli yol (gitmek, çağırmak) yalnız oyuncunun kendisinden çıkar; sakin cevap onu seçmez.
  - *Yola çıkan haber verir:* `ties` nelerin beklemeyeceğini söyler, kalan sözler geri alınır (`depart`). Askerlikten farkı budur; oradaki sözler silinir.
  - *Kanıt:* `family.test.ts` (19 sınama), `scripts/social-engine/family.mjs`, `watcher.ts`'te on beşinci hayat.
- **D5b bitti: çocuk (24 Aralık 2026).**
  - *Veri:* `world/family/kids.ts` (ayrı parçayla iner): `COMING` (bekleyiş), `KID_MOMENTS` (yaşa göre), `BIRTHDAY`, `REPORT` (karne), `VELI`, `CARE`, `SCHOOLING`, `CLUBS`, `DOES`, `SAYS`. Etki harfleri dosyanın
    başında yazar: r yakınlık, n keyif, o okul, l dersin yükü, w arkadaşın yükü. `from`–`to` yaştır; tam sayı o yaşı içine alır.
  - *Durum:* `love.kids[]` (`Kid`: `gen` doğuştan sınır, `attr` bugünkü yetenek, `rel`, `nese`, `okul`, `yuk`, `care`, `school`, `club`, `kimde`, `next`, `f`). `makeKid` şansını yalnız `hash`'ten alır. Eski
    kayıttaki `{name, born}` ilk açılışta tamamlanır (`settleKids`).
  - *Kod:* `sim/family/child.ts`. `whereIs` bir çocuğun o dakika nerede olduğunu söyler (ev, dışarı, okul, elde, onda, uzakta) ve yalnız saate bakar; çizim de oradan bilir. `ui/family/kids.ts` telefondaki "Çocuk" sekmesi.
  - *Sorular* `career.at = {k: "aile", id: "cocuk", what: "<kaçıncı>:<olay>"}`; bekleyişte kaçıncı −1'dir. Beş ad ayrılmıştır, `KID_MOMENTS`'ta kullanılamaz: isim, izin, okul, yol, velayet.
  - *Elinden tutulan* çocuk `house.yan`'dadır, `house.el` kaçıncı olduğudur (1'den başlar). `crime.ts` ve `wheels.ts` bunu sorar.
  - *Kanıt:* `child.test.ts` (15 sınama), `scripts/social-engine/kids.mjs`, `watcher.ts`'te on altıncı hayat.
- **D5c bitti: yıllar (24 Aralık 2026).**
  - *Veri:* `world/body/clinic.ts` (ayrı parçayla iner): `ILLS` (belirti, teşhis sözü, aylık ilaç), `KEPT` (hastalıkla yaşarken), `TOOTH`, `LOST`, `CHAIR`, `TALKS` (sekiz perşembe), `YEARS`, `WILL`. Etki harfleri dosyanın
    başında yazar: y hastalığın hızı, d adı konur, t dişler, f terapiden kalan taban.
  - *Durum:* `player.care` (`Care`: `ills[]` 0–3 arası ilerleme, `teeth`, `talk`, `floor`, `next`, `f`). İlk sabah 05.40'ta kurulur; şansını yalnız `hash`'ten alır, sokağın zarlarına dokunmaz.
  - *Kod:* `sim/body/clinic.ts` (hastalık, sorular, Köşe Han tezgâhı `saglik`), `sim/body/age.ts` (yaşın sayıları; her adımda okunduğu için ilk parçada durur), `sim/time/years.ts` ("Seneye geç").
  - *Anlatılan yıl:* `beginPass(w, to, true)` bir `Paper` açar; ilk ay bitince `paperStep` beşer dakika atlar ve engine.ts'teki `paperMinute`'u çağırır. **Kendi günü olan yeni bir sistem yazan onu
    `paperMinute`'a da eklemelidir**, yoksa o yıl hiç yaşanmamış gibi olur. `w.paper` doluyken sokak uyur; ilk gerçek adım herkesi kapısından uyandırır (`wakeStreet`).
  - *Sorular* `career.at = {k: "aile", id: "beden", what: "<liste>:<olay>"}`. Listeler: is, terapi, dis, dustu, koltuk, tut, yil, vasiyet.
  - *Parça kuralı:* `build.mjs`'teki `LATE` listesindeki bir modülü başka bir `LATE` modülü en üst satırda okuyamaz (henüz inmemiş olabilir); yalnız fonksiyon içinde okunur.
  - *Kanıt:* `clinic.test.ts` (8), `years.test.ts` (9), `scripts/social-engine/years.mjs`, `watcher.ts`'te on yedinci hayat; ömür boyu denge için `scripts/social-engine/lifetimes.mjs`.
- **D5d bitti: kuşak (24 Aralık 2026).**
  - *Veri:* `world/people/comers.ts` (veda, taşınma, düğün, yeni gelen; ad havuzu), `world/family/heir.ts` (son mevsim, noter masası, anne babanın kaybı, memleketteki ev). İkisi de ayrı parçayla iner.
  - *Durum:* `w.folk` (yıl, o yılın planı, evli çiftler, olanların günlüğü), `n.gen` / `n.kin` / `n.since` (zilin arkasındaki kaçıncı kişi, kimin nesi, ne zamandan beri), `w.nesil[]` (öncekiler),
    `care.son` (son mevsimin bittiği dakika), `bio.born` (devralanın doğum dakikası; yaş buradan hesaplanır, yoksa `bio.age`'den).
  - *Kod:* `sim/people/comers.ts`: `plan` yılbaşında kurulur, `replace` kişiyi değiştirir. **Kimlik (`id`), lakap (`title`), iş ve kapı değişmez;** yeni bir komşu listesi yazan bu dördüne güvenebilir, `n.name`,
    `n.look`, `n.age`'e güvenemez. Oyuncuyla yeni bir bağ kuran sistem onu `tied()`'a eklemelidir, yoksa komşu işin ortasında gider.
  - *Kod:* `sim/family/heir.ts`: `estateOf` (mal ve borç dökümü; yeni bir varlık türü buraya da yazılır), `shareOf`, `taxOn`, `giftTax`, `inherit`. Yeni oyuncu `create.ts`'teki `blankPlayer`'dan başlar.
  - *Sorular:* `id: "mahalle"` (cenaze, veda, dugun, yeni, es), `id: "son"`, `id: "yas"`. Karaktere bırakılamayanlar tek yerde sayılır: `career.ts` → `ownToAnswer`.
  - *Ekran:* `ui/family/heir.ts` (hayatın sonu, masa, yeni sabah). Devralınca kayıt yazılır ve yeniden açılır; sayfada önceki hayattan iz kalmaz.
  - *Kanıt:* `comers.test.ts` (8), `heir.test.ts` (11), `scripts/social-engine/heir.mjs`, `lifetimes.mjs` → `kusak`.
- **D6a bitti: para (24 Aralık 2026).** *Kural:* `World`'deki **her tutar 2017 lirasıdır**; ekrana `core/money.ts: tl()` çıkarır, günün lirasıyla.
  - *Yeni bir fiyat:* 2017 lirasıyla tek sabit. Etikette `tl(q25(x))`, "100 / 500" düğmelerinde `even(x)`, hazır metindeki ₺ rakamında `priced(metin)` (başka tutar yerine konmadan önce). Oyuncunun yazdığı
    `amountOf` → `typed` ile 2017'ye çevrilir. **Hiçbir modülün en üstünde `tl()` çağrılmaz:** o satır 2017'de donar.
  - *Üstünde anlaşılmış yeni bir tutar* (alacak, borç, maaş, birikim) `sim/money/prices.ts: fade` listesine yazılır; yazılmazsa enflasyon ona işlemez.
  - *Ayın saati:* `core/time.ts: minuteOf(w)` fiyatları o güne çevirir (`core/prices.ts: at`). Başka bir günün fiyatı gerekirse `levelIn(monthNo(m))`.
  - *Veri:* aylık fiyatlar `core/prices.ts`'te; asgari ücret, kira tavanı, tabela, konut `sim/money/prices.ts`'te; sözler `world/money/dues.ts`'te. 2025'ten sonrası `LATER`.
  - *Durum:* `eco.lev` (fiyatların son eridiği düzey; eski kayıtta yoktur, ilk dakikada kurulur), `job.lev` ve `hand.lev` (maaşın anlaşıldığı düzey), `home.since`, `home.f` (yil, ihtiyac, dava, tespit, cik, son).
  - *Kod:* `sim/money/dues.ts` (sözleşme yılı, "ev bana lazım", dava, tespit, 2018 yazı), sorular `k: "para"`. Ev sahibinin tarafı `estate.ts: raiseRent, sueForRent`.
  - *İlk ekran* 436 KB'tan 395 KB'a indi: hikâyeler, sokak lafları ve düğün de artık sonradan iner (`build.mjs: LATE`). O modüllerin adları ilk anda boştur; en üstte okuyan satırı `late.test.ts` yakalar, yavaş ve
    kopan hattı `slow.mjs` dener.
  - *Kanıt:* `prices.test.ts` (14), `dues.test.ts` (11), `late.test.ts`, `scripts/social-engine/dues.mjs`, `watcher.ts` → "yillar".
  - *Eşin işe dönmesi:* `household.ts: backToWork`, soru `couple.ts: donus` (koşulu `evde`, etkisi `w1`). *Yılın kapısı:* `years.ts: yearWhy`.
  - *Bulunan eski hata:* tutar kutusuna "1.250" yazan 1,25 lira yatırıyordu.
- **D6b bitti: faturalar, kart, birikim (24 Aralık 2026).** *Durum:* `player.bills` (sayaçlar, kâğıtlar, kesikler, hat, üyelikler, altın günü), `fin.card`, `fin.bes`, `fin.coin`, `routine.save`. Eski kayıtta hiçbiri
    yoktur; `billsOf(w)` ilk sorulduğunda kurar.
  - *Para nereden çıkar:* `sim/money/purse.ts: able, spend` — önce cep ve banka, yetmezse (ya da oyuncu öyle istediyse) kart. **Yeni bir alışverişte** `p.money -= x` yazılmaz, `spend(p, x, "ne")` çağrılır; kartın
    geçtiği yerler (`TAKEN`) orada sayılıdır.
  - *Kod:* `sim/money/bills.ts` (sayaç, kâğıt, kesme, hat, üyelik, `monthSum`), `sim/money/card.ts` (limit, ekstre, faiz, icraya giden yol), `sim/money/nest.ts` (emeklilik, artan para, altın günü, Mangır), sözler ve gerçek
    fiyatlar `world/money/bills.ts`, sayfa `ui/money/bank.ts`. Hepsi sonradan iner (`LATE`). Dakikada bir sorulur, işini günde birkaç kere yapar; "Seneye geç"in adımında da vardır.
  - *Işık:* `powerOn(p)`, `waterOn(p)`, `lineAt(w)` (0 yok, 1 telefon, 2 hat). Elektrikle çalışan yeni bir eşya ya da iş önce bunu sorar.
  - *Kanıt:* `bills.test.ts` (20), `scripts/social-engine/bills.mjs` (üç motorda), `watcher.ts` → "faturali", en kötü hayatlarda bankanın dört yaprağı.
- **D6c bitti: takvim (24 Aralık 2026).** *Durum:* `player.cal` (oruç kararı, tutulan gün, evdeki şeker, bilet, hangisi en son hangi gün soruldu), `player.yil` (yılın hedefleri, başındaki hâl, geçmiş yıllar). Eski
    kayıtta yoktur; ilk dakikada kurulur.
  - *Hangi gün ne:* `core/season.ts: festsOn(gün)`, `feastOn`, `ramadanOn`, `muharremOn`, `isHoliday`, `sunset`, `dawn`, `stillAt`. Yeni bir özel gün önce oraya, sonra `world/time/days.ts: DAYS`'e yazılır (metin, cevaplar,
    etkiler; harflerin anlamı dosyanın başında), ne zaman sorulacağı `sim/time/days.ts: dueAt`'e.
  - *Sorular:* `k: "takvim"`; kendi kararı olanlar `ownDay` (hedef, hesap, oruç, Muharrem), ötekiler "sessiz" denebilir.
  - *Sokak:* `world/time/fairs.ts: outAt(dakika)` ne kurulu olduğunu söyler; `layStreet(w)` haritaya basar (`setFurniture(..., "gun")`), `render/feast.ts` çizer, `sim/time/days.ts: gather` komşuları çağırır (`callOver`),
    `extrasAt` komşu olmayanları koyar (tezgâhtar, sınıf, bando). Yerler `map.ts`'te: "masa", "karsi", "fuar", "alay".
  - *Kanıt:* `days.test.ts` (14), `scripts/social-engine/days.mjs` (dokuz manzara, 60'tan çok soru, üç motorda), `watcher.ts` → "bayramci".
- **D7a bitti: araç ve kaçış (24 Aralık 2026).** *Durum:* `w.chase` (peşindekiler, görüyorlar mı, kaç tiktir görmüyorlar, okunan plaka), `player.garaj`, araçta `mod` (üstündekiler, "plaka" dahil), `iz` (çalıntının
    arandığı, 0–1), `usta` (kaportada, ne zamana kadar), `garaj` (kepengin arkasında); ustadaki ve garajdaki araç `towed`'dur, yediemindekini `wheels.ts: pound` ayırır. `law.plaka`: ertesi sabahki mektup.
  - *Kovalamaca:* `sim/crime/chase.ts`: `pursue(w, neden)` başlatır (nedenler `world/crime/chase.ts: WHY`), `chaseTick` her tikte yürütür, `giveUp` / `pullOver` bitirir. Yol bulma: harita bir hücreye doğru bir kez taranır
    (`field`), en son sorulan 24 tanesi saklanır. Araba `fits("araba")`, memur `isOpen` zemininde kalır. Konuşma, kavga, uyku ve "seneye geç" sırasında kimse kovalanmaz.
  - *Kaporta, garaj, buluşma:* `sim/street/garage.ts` (`GARAGE` servisleri, `services.ts` üstünden), sözleri `world/street/garage.ts`; ne işe yaradıkları `sim/street/wheels.ts: MODS` ve `spec(araç)`. Hız, kalkış, dönüş her yerde
    `KINDS[k]` yerine `spec(c)`'den okunur. Buluşma `meetNow(dakika)`; orada duranlar `SHOWN`, `STANDERS`.
  - *Ekran:* `#chase` şeridi (`chaseNow`), `render/wheels.ts`: "ekip" modeli, jant, koyu cam, ses kutusu (`looksOf`), neon ve tepe ışığı `renderer.ts`'te ışık olarak; siren, egzoz ve bas `audio.ts`'te.
  - *Kanıt:* `chase.test.ts` (13), `garage.test.ts` (11), `scripts/social-engine/chase.mjs`, `watcher.ts` → "tekerlekli".
- **D7b bitti: iş ve tanık (24 Aralık 2026).** *Durum:* `player.isler` (`plan` sofradaki, `now` içeride olan, `sack` çanta, `done`/`last` günleri, `talk` kimin ağzı gevşek, `news` ertesi sabahın lafı); dosyada `law.charges[].who`
    (gören), `sus` (nasıl susturuldu), `no` (hayır dediği güne kadar); `law.hat` (Kenan ile hat), `law.arsiv` (rafa kalkan dosyalar), `law.acil` (çekmecenin açılacağı an). Yeni suç: `CRIMES.nitelikli`.
  - *Büyük iş ve gündüz soygunu:* `sim/crime/caper.ts` (`tableView`, `lookAround`, `begin`, `holdUp`, `caperAct`, `settle`), anlatılan her şey `world/crime/capers.ts`: bir an = `Beat`, bir yol = `[etiket, zar, tutarsa, etkisi, tutmazsa, etkisi]`;
    etki harfleri dosyanın başında. An `career.at.k === "isbasi"` olarak gelir, cevabı hep oyuncunundur; "kendin seç" diyen yaşam `cik` der. Çubuklar `View.bars`.
  - *Tanık ve komiser:* `sim/crime/witness.ts` (`witnessOptions`, `witnessTalk`, `copOptions`, `copTalk`, `lineAnswer`), sözleri `world/crime/witness.ts`; konuşma ekranına `ConvoOpt` olarak girer.
  - *Resimler:* `ui/crime/caper.ts` (`caperPic` içerisi, `tablePic` sofra), `ui/work/work.ts` üstünden.
  - *Kanıt:* `caper.test.ts` (15), `witness.test.ts` (8), `scripts/social-engine/caper.mjs`, `watcher.ts` → "isli".
- **D7c bitti: içerisi ve kara para (24 Aralık 2026).** *Durum:* `player.kogus` (yalnız içerideyken: kaç gün, defterin hakkında ne dediği, Dayı ile ara, kantin, sabahların neye ayrıldığı, ne anlatıldı), `player.golge` (`kirli` kutu, `ekip` tayfa
    kasasına kutudan konan, `oran`/`gecti`/`muf` dükkândan geçen ve vergi dairesi, `cep`/`boz` bu haftanın sınırları, `rehin`, `sabri`, `depo`); araçta `rehin`. Yeni suç: `CRIMES.aklama`.
  - *İçerisi:* `sim/crime/jail.ts` (`jailMinute`, `wardView`, `wardAct`, `gate`), anlatılanlar `world/crime/jail.ts` (etki harfleri başında). An `career.at.k === "icerde"` olarak gelir; geçen günlerde "polis" başlığıyla durdurur.
  - *Para:* `sim/crime/shade.ts`: tezgâhlar `kutu`, `rehin`, `tefeci`, `sandik` (`SHADE`). Bir işin parası `pocket(w, tutar)` ile verilir (₺600'den çoğu kutuya), sormayana `hush(w, tutar, ne)` ile ödenir (önce kutudan). `shadeMinute` haftanın ve ayın
    günlerini yürütür, `shadeDates` ajandaya yazar. Sözleri `world/crime/shade.ts`.
  - *Sokakta:* `LANDING` (rıhtım), `STORE_AT` (yeşil kapı); görünüşleri `render/feast.ts: quayside`. Koğuşun ve görüş camının resmi `ui/crime/caper.ts: wardPic`.
  - *Kanıt:* `jail.test.ts` (7), `shade.test.ts` (10), `scripts/social-engine/ward.mjs`, `watcher.ts` → "golgeli".
- **E1 bitti: ömür, saat, adlar (25 Aralık 2026).** *Durum:* `player.omur` (`a`: aylara yayılan ortalamalar; `kilo`; `acik`: kendini göstermiş ya da yolda olan tehlikeler; `f`: en son ne zaman; `ihmal`: geçiştirilenler; `ayar`: "yasli"; `son`, `oldu`), `player.saat`, `player.bulas`.
    Eski kayıtta hiçbiri yoktur; `omurOf(w)`, `saatOf(w)` ilk sorulduğunda kurar ve on dört gün kimseye dokunmaz.
  - *Ömür:* `world/body/fate.ts` (tablo `TABLO`, sebepler `OLUM`: işaretler, son şans, sözler; etki harfleri dosyanın başında), `sim/body/fate.ts`. Yeni bir sebep: `Cause`'a adı, `OLUM`'a kaydı, `ALL`'a sırası, `fateMinute`'a ne zaman başlayacağı (`baslat(w, sebep, dakika)`), `fate.test.ts`'e bir test.
    Oyuncunun önünde olan bir şey son şansı doğrudan açar: `an(w, sebep)`. İhtimal tek yerde hesaplanır: `sansOf`. Soru `career.at.k === "can"` olarak gelir ve hiçbir düzen onun yerine cevap vermez; geçen günlerde "hastalik", "polis" ya da "aile" başlığıyla durdurur (`pass.ts: judge`).
  - *Kapanan hayat:* `ui/keep.ts: seal, sealed` (anahtar `tariklab.social-engine.bitti`). Kayıtlar silinmez.
  - *Saat:* `sim/body/saat.ts: olc(w)` her değeri o anın durumundan hesaplar, zar yoktur; `saatMinute` adımı, uykuyu, şarjı ve uyarıyı yürütür, anlatılan yıllarda `saatPaper`. Suçun izi `iz`, çalınması `calinir`, 112 `arar`. Ekranı `ui/body/saat.ts`, düğmesi `#kol-open`.
  - *Yerler:* `world/map.ts` (`SERVICES`, `areaName`), adres ve sözler `world/street/semt.ts`, tezgâhlar `sim/street/semt.ts`, görünüş `render/yer.ts`. Çınarın altındaki masaların türü `aga`'dır: çay ocağında verilen söz çay ocağında tutulsun diye ayrı.
  - *Hastalıklar:* `world/body/bulas.ts`, `sim/body/bulas.ts` (`gece`, `kap`, `bulasMinute`, `tahlilGrup`). `body.ill` "bir şey hissediliyor" demektir.
  - *Kanıt:* `fate.test.ts`, `saat.test.ts`, `bulas.test.ts`, `semt.test.ts`, `ties.test.ts`; ömürler `tests/omur.ts`; ekranda `scripts/social-engine/fate.mjs`; `watcher.ts` → "tehlikede"; en kötü hayatlarda saatin bütün sayfaları.
  - *Bulunan eski hatalar:* büyük haritanın listesinde bir satır "undefined" yazıyordu (Köşk); tehdit edilen tanık dosyayı hafifletmek yerine bazen ağırlaştırabiliyordu; bir söze giderken gelen iftar sorusu sözü kaçırtabiliyordu; akşam yemeğine giden biri panayıra geri çağrılıyordu.
- **D7c'nin kalanı bitti: neyle tanındığın, içeridekinin evi (25 Aralık 2026).** *Durum:* `law.maske`, `law.dilek`, `charges[].iz` (`yuz`, `ort`, `mont`, `arac`, `kam`, `at`, `hal`, `red`), `World.kor` (hangi kutu ne zamana kadar kör), `Hand.aile`, `crew.cam`. Hepsi isteğe bağlıdır; `iz`'i olmayan eski bir suç "yüzü
    bilinen" sayılır.
  - *Tanınma:* `sim/crime/tani.ts`; sözleri `world/crime/tani.ts`; kutular `world/map.ts: GOZLER` (yeri, baktığı yön, sahibi). Suç dosyaya girerken `yazil(w, suç)` ne görüldüyse yazar; `bilinen(w)` ve `taniRate(w)` polisin gözünü, `aranan(w)` yıldızların altındaki cümleyi verir. Yeni bir suç türü sokakta işleniyorsa
    `SOKAKTA` kümesine girer.
  - *Kapı:* `sim/crime/gorus.ts`; tezgâhı `hane:<komşu>` (yaşadığı evin sokak kapısı) ve `gorus` (pazar minibüsü, yalnız içeride biri varken). Tutulan zamanın adı `gorus`.
  - *Kanıt:* `tani.test.ts`, `gorus.test.ts`, `ties.test.ts`; ekranda `scripts/social-engine/tani.mjs`; `watcher.ts` → "goruntulu".
- **D7d bitti: örgüt ve insan (25 Aralık 2026); D7 bitti.** *Durum:* `player.nizam` (types.ts'te `Nizam`): `unvan` 0–5, `rol`, `lakap`, `rica`, `adam`, `son` (sokakta sonradan söylenecek), `husum`, `masa`, `soz`, `kirik`, `orgut`, `temiz`, `yan`. Adı ve adamı
    olmayan bir hayatta hiç oluşmaz. İzinli adam `why: "izin"`.
  - *Kurallar:* `sim/crime/nizam.ts`; anlatılan her şey `world/crime/nizam.ts` (bir olay = `Tale`, etki harfleri başında, kendine özgü sonuçlar `!sözcük` → `OWN`). An `career.at.k === "nizam"`, `id` = `tür:kim:öbürü`. Akşam 19:40'ta en çok bir şey gelir (`evening`),
    sırası: tören, husumet, ocak, ittifak çağrısı, adamlar, kapı.
  - *Bağları:* sandalyeler ve basamaklar `crew.ts`, `caper.ts`, `crime.ts`, `fight.ts` içinde yalnız okunur (`player.nizam?.…`), çünkü o dosyalar ilk ekranla gelir. Köşedeki ek sözler `cornerMore`, masa `tableNow` / `sitDown`, yanında yürüyen `besideTick`
    (oyuncunun bastığı yerlerden, bir iki adım geriden; yol aramaz).
  - *Tarz, ad, yük, cuma:* `sim/crime/ad.ts`, sözleri `world/crime/ad.ts`. `law.tarz` (üç puan) ve `law.tarzNe`; `tarzYaz` her suçta çağrılır, etkileri okuyan yerde sorulur (`sogur`, `bakis`, `cezaPay`, `haracGuc`, `tanikPay`, `kapiAra`). Sokağın adı `nizam.ad`, avludaki randevu `nizam.cuma`, dolaptaki ve bagajdaki
    `player.zula` (tezgâhı `zula`), eşyalar `celik` ve `yardim`. Dosyası olan eski bir hayatın tarzı dosyasından çıkarılır (`dosyadan`).
  - *Resimler:* `ui/crime/nizam.ts` (merdiven sahanlığı, arka oda, sandalye halkası).
  - *Kanıt:* `nizam.test.ts` (13), `ad.test.ts` (10), `scripts/social-engine/nizam.mjs`, `watcher.ts` → "adli".
- **D8a bitti: bağımlılık (25 Aralık 2026).** *Durum:* `player.huy` (types.ts'te `Habit`): `k` (alışkanlık başına kaç akşam, en derin yer, son geceler, bıraktığı an, son kayma), `istek` 0–100, `kim` (konuşan), `cevap`, `rozet`, `iz`, `suphe`, `bilen`, `yalan`,
    `borc`, `tedavi`, `komsu`, `f`. Hiçbir şeyi olmayan bir hayatta oluşmaz (ilk teklife ya da bağımlılık 5'i geçene kadar) ve **şans çekmez**: tekliflerin günü ve cinsi `hash` ile tohumdan gelir.
  - *Veri:* `world/body/habits.ts` (on üç alışkanlık, karışım, basamak, ilk teklif, iz), `world/body/voice.ts` (on üç bahane ve cevapları, oyalanmalar, sınav geceleri), `world/body/mend.ts` (şüphe, soran, borç, poliklinik, yatış, perşembe, sabah, komşular, tahlil).
  - *Kurallar:* `sim/body/habit.ts`; maddelerin kendisi `sim/body/vice.ts` (`YOKS`: saat saat yoksunluk, `without()`; `mixed()`; aşırı doz). An `career.at.k === "huy"`, `id` = `tür:kim`; `score: 1` "bunu yalnız oyuncu cevaplar" demektir. Sıra: 07:30–10:00 ertesi sabah, 09:40
    poliklinik ve tahlil, 19:00–23:30 akşam. `habitMinute` `nizamMinute`'tan sonra çağrılır; `sim/time/pass.ts` durakları "hal", kapatılan durak "saglik".
  - *Öbür ucu:* `sim/body/sabah.ts` (niyet, eğri, neden, satış, nöbet, koruma), sözleri `world/body/sabah.ts`; `h.niyet`, `h.neden`, `h.nobet`, `h.bu.e`. Yüzleşme `sim/body/yuzles.ts` (saf kural) ve `ui/body/yuzles.ts` (çizim, parmak, tuş); sonuç `h.f.duel`'e yazılır, `yol:d` onu bir kez okur. Kanıt: `sabah.test.ts` (10).
  - *Resimler:* `ui/body/habit.ts` (gece mutfağı ve karşısında kendi gölgesi, acilin koridoru, boş ev, sabah, soran, koridor, koğuş, bahçe, arka sokağın lambası). Yüzdeki iz `ui/work/work.ts` portresine sınıf olarak girer (`ic`).
  - *Yazarken uyulan sınır:* metinlerde doz, miktar, yöntem ve satılan yer yok; `habit.test.ts` bütün metinleri bunun için tarar. Yardım satırları (112, 115, 191) sayfanın altında, yardım sayfasında ve bu yüzden biten hayatın sonundadır.
  - *Kanıt:* `habit.test.ts` (22), `scripts/social-engine/habit.mjs`, `watcher.ts` → "bagimli", `lives.ts` → "bagimli" ve "birakan".
  - *D8a'da bulunan, E1'den beri canlıda duran hata:* `sim/body/fate.ts` "tutulmayan söz"ü `(f.soz ?? 0) > day - 60` ile soruyordu; hiç yazılmamış bir gün sıfır sayılınca **ilk iki ay herkes sözünden dönmüş** görünüyordu (200 hayatın 117'sinde boş yere tehdit). Artık gün yalnız söz gerçekten bozulunca yazılır (`sim/crime/nizam.ts: broken`), yazılmamışsa sorulmaz; `fate.test.ts` 120 hayatla korur. Ders: bir günü `?? 0` ile karşılaştırma.
- **D8b bitti: ün, sır ve taksi (25 Aralık 2026).** *Durum:* `player.un` (types.ts'te `Fame`): `bakan`, `top`, `as` (ipteki son on iki), `sir`, `ric`, `kibrit`, `posta`, `yan` (dönecek olanlar), `had`, `f`. Her hayatın üçüncü gününde oluşur; hiçbirini istemeyen bir hayatta **yalnız gazetenin** ve kulağa çalınanların izi vardır.
  - *Akış:* `world/street/fame.ts` (yirmi beş kare, yorumlar, canlı yayın, reklam, rezil olmalar), `sim/street/fame.ts` (`canHang`, `hang`, `goLive`, `fameMinute`). An `career.at.k === "un"`, `id` = `tür:kim`; `sim/people/told.ts` anlatılan her şeyin ortak harflerini okur (`leave`).
  - *Sır:* `world/people/secret.ts`, `sim/people/secret.ts` (`listen`, `tail`, `secretSay`; sayfası `sir` tezgâhı). *Eşleşme:* `world/family/match.ts`, `sim/family/match.ts`. *Gazete:* `world/street/paper.ts`, `sim/street/paper.ts`; `issue(w)` aynı hafta hep aynı sayıyı verir. *Yankı:* `world/people/echo.ts`, `sim/people/echo.ts` (`remembered` her cevapta bir satır saklar).
  - *Taksi:* `world/street/dama.ts`, `sim/street/dama.ts` (`cagir`, `binTaksi`, `damaTick` arabayı güney şeridinden getirir ve götürür; `w.taksi`), çizimi `render/wheels.ts cab()`. Dakikayla motosiklet `w.kareli` ve `car.dk`; aynı arabanın kurallarıyla sürülür (`sim/street/wheels.ts`).
  - *Ekranlar:* `ui/street/fame.ts` (ip, sır defteri, kart, yazışma, gazete, taksi kartı). Telefonun beş uygulaması: balkon, kibrit, posta, dama, kareli.
  - *Kanıt:* `fame.test.ts`, `dama.test.ts`, `scripts/social-engine/fame.mjs`, `dama.mjs`, `watcher.ts` → "unlu".
- **D8c bitti: mahalle hayatı (25 Aralık 2026); D8 bitti.** *Durum:* `player.mah` (types.ts'te `Quarter`): `kedi`, `okus`, `kopek`, `besle`, `kulup`, `kur`, `secim`, `muhur`, `emek`, `ihale`, `ust`, `kart`, `yolda`, `parti`, `tarz`, `rozet`, `parca`, `harita`, `hal`, `f`. İkinci günden sonra her hayatta vardır (kart); şans
    çeken her şey oyuncunun başlattığı bir şeydir, gerisi `hash`. Dünya: `w.dogs`, `w.yapi` (meclisin yaptırdıkları), `w.soz` (havadaki söz), `w.kacis` (kaçılan yer).
  - *An:* `career.at.k === "mah"`; hepsi `sim/street/quarter.ts`'te dağıtılır, `at.id`'nin ilk sözcüğü parçayı söyler (kedi, kopek, kulup, secim, muhur, emek, meclis, ihale, bina, ortak, parti, tarz). `quarterMinute` beş dakikada bir bakar; yeni bir parça `ask()` ile sorar.
  - *Parçalar:* `sim/street/quarter.ts` + `sim/people/kopek.ts` (köpek), `sim/street/meclis.ts` (cumartesi, meclis, ihale; `yapiAt` sokakta duranlar, `render/yapi.ts` çizimi), `sim/family/bina.ts` (apartman ve ev arkadaşı), `sim/play/kart.ts` (kart, hediye, oyun), `sim/people/sokak.ts` (söz ve kaçış). Sözleri `world/` altında aynı adlarla.
  - *Bağları:* meclisin yaptırdığı şey soran yerde okunur (`geceTehlike`, `yolTehlike`, `kapiTehlike`, `panoda`), köpek `bekci(w)` ile, gönüllü belgesi `belgePay` ile. Kapı gibi saati olan işler `career.ts workStop/workDo`'dadır ("Kolları sıva", "Meclise gir", "Misafirleri karşıla", "Yürü").
  - *Ekranlar:* `ui/street/quarter.ts` (Defter › Mahallen, el oyunu, paket), `ui/people/soz.ts` (Q tuşu ve telefonda kornanın yerindeki düğme). Tezgâhlar: kedi, kopek, kulup, secim, parti, emek, bina.
  - *Kanıt:* `quarter.test.ts`, `sokak.test.ts`, `kopek.test.ts`, `meclis.test.ts`, `bina.test.ts`, `kart.test.ts`; `scripts/social-engine/quarter.mjs`, `sokak.mjs`, `kopek.mjs`, `meclis.mjs`, `bina.mjs`, `kart.mjs`; `watcher.ts` → "mahalleli".
- **D9a bitti: hâl ve heves (25 Aralık 2026).** *Durum:* `player.duygu` (hâl: `l` nedenler, `s` son bakış, `f` alışkanlık ve sayaç), `player.heves` (`amac`, `l` istekler, `kork`, `huy`), `player.mutfak` (`bil`, `n`, `dolap`, `tabak`, `geri`), `player.ev` (`boz`), `player.hobi` (`k`, `saksi`, `resim`, `sarki`, `kurs`). Hepsi seçmelidir;
    eski kayıtta yoktur, ilk gün kendiliğinden doğar.
  - *An:* `career.at.k === "hal"`; hepsi `sim/body/hal.ts`'te dağıtılır, `at.id`'nin ilk sözcüğü parçayı söyler (amac, kork, yangin, tamir, ders, mik…). `halMinute` beş dakikada bir bakar.
  - *Parçalar:* `sim/body/duygu.ts` (hâl; kimse ona bir şey söylemez, o hayata bakar; dışarıdan görülmeyen için `duy(w, neden)`), `sim/body/heves.ts` (hedef, istek, korku), `sim/family/ev.ts` (mutfak, yangın, bozulanlar), `sim/play/hobi.ts` (dört hobi, kurs, mikrofon). Sözleri `world/duygu, heves, mutfak, tamirat, hobi`. Hiçbirini açılışta gelen bir dosya okumaz (LATE).
  - *Küçük oyunlar:* kuralı `sim/play/el.ts` (`TEZGAH`: `kur`, `adim`, `nokta`, `bitti`, `yol`, `puan`, `kendi`), ekranı `ui/play/el.ts` (`elOyna`). Puan kurala bir sayı olarak girer (`ocak:<yemek>:0.83`), yani oyun kaydı ve tohumu bozmaz; sınama `kendi()` ile kendi kendine oynar. **Yeni bir küçük oyun buraya bir satır olarak eklenir.**
  - *Ekranlar:* `ui/body/hal.ts` (soruların resimleri, duvardaki resimler, `gorulen(w)`: sokağın 24×16 karelik resmi), Defter › Hayat › "Sen" (hâlin, mutfak, hobi, tamirat), üstteki yüz (`ui/icons.ts y<hâl>`). Tezgâhlar: hal, mutfak, tamirat, hobi.
  - *Düzen:* `routine.free = "heves"`; evdeki dört eşya `routine.ts OWN` ile seçilir (yanına gidilebilen tarafı aranır, bir şey çıkmazsa o gün bir daha denenmez).
  - *Kanıt:* `hal.test.ts`, `ev.test.ts`, `hobi.test.ts`, `el.test.ts`, `ties.test.ts`; `scripts/social-engine/hal.mjs`; `watcher.ts` → "hevesli".
  - *Sınamalarda sessizlik:* `scripts/social-engine/road.mjs` her sayfaya `__sus()` verir: kendiliğinden soru soran ne varsa uzağa atılır. **Yeni bir soru kaynağı ekleyen, satırını oraya da ekler.**
- **D9b bitti: beden ve akşam (25 Aralık 2026).** *Durum:* `player.govde` (üyelik, program, son idmanlar, `kon` nefes, `agri`, `sakat`, `k0` ilk beden ölçüsü, sakal, tırnak, `dovme`), `player.gezi` (`plan` tek söz, `gordu`, `kitap`, `bilir`, `paket`, `verdi`), `player.ring` (basamak, galip, `bilek`, `nisan`). Üçü de seçmelidir. `look.ek`: yüzdeki ekler
    (sakal, dövme, göz altı, kas, tırnak; bitleri `sim/body/wear.ts EK`); çizen `render/folk.ts`.
  - *An:* `career.at.k === "aks"`; hepsi `sim/play/aksam.ts`'te dağıtılır, `at.id`'nin ilk sözcüğü parçayı söyler (salon, ring, sok; gerisi gezi). Hepsi `world/crime/nizam.ts` biçiminde hikâyedir, `sim/people/told.ts leave` okur.
  - *Parçalar:* `sim/body/govde.ts` (salon, dövme, sakal, silme, görünüş), `sim/play/gezi.ts` (program, davet, kapı, akşam, kütüphane, hediye), `sim/play/ring.ts` (dövüş gecesi, bilek, poligon), `sim/play/pist.ts` (Sokhane). Sözleri `world/govde, gezi, ring`. Hepsi LATE.
  - *Söz:* `aksCall` ajandaya ve düzene (`career.ts nextCall`) bağlıdır; `engaged()` artık kurs, meclis ve bilet akşamına vardiya yazdırmaz. Kapıda yarım saat önceden "İçeri gir" çıkar; on sekiz dakika geç kalan sözünü kaçırmıştır.
  - *Dövüş:* `sim/crime/fight.ts` `why: "ring"`: yalnız dört hamle, `bas` (başlangıç canı), erken durdurma; `ring.ts ringBitti` sonucu yazar.
  - *Küçük oyunlar:* kuralı `sim/play/el2.ts`, ressamı `ui/play/el2.ts`; ortak parçalar `ui/play/ressam.ts`. Hangi tezgâhta hangisi: `sim/play/aksam.ts aksBench`.
  - *Ekranlar:* `ui/play/aksam.ts` (akşamın resimleri, ring), Defter › Hayat › "Akşam", telefonda "Akşam" uygulaması, tezgâhlar: salon, program, kutup, kitap, armagan, dovme. Sokakta konser: `world/time/fairs.ts konserGunu`, `render/feast.ts rig`.
  - *Düzen:* `routine.ts` `salon`, `kutup`, `oku`; istekten bilet `kendiGecesi`.
  - *Kanıt:* `gezi.test.ts`, `govde.test.ts`, `ring.test.ts`, `el.test.ts`, `ties.test.ts`; `scripts/social-engine/aksam.mjs`; `watcher.ts` → "aksamci".
- **D9c bitti: oyun ve su (25 Aralık 2026).** *Durum:* `player.dis` (`bil`, `pota` yenilenler, `yaris`, `rekor`, `kupa` raftakiler, `tur` yazıldığın kupa, `yuz` kaçıncı mesafe, `kar` kardan adam, `f` günlük sayaçlar). Seçmelidir; ilk oyunda doğar.
  - *An:* `career.at.k === "dis"`; `sim/play/dis.ts`'te dağıtılır, `at.id`'nin ilk sözcüğü parçayı söyler (kup, laf: `sim/play/oyun.ts`; dalis, yuzuk, firtina, carpan, top: `sim/play/su.ts`). Sözleri `world/play/oyun.ts`, `world/play/su.ts`; biçim `world/crime/nizam.ts`, okuyan `sim/people/told.ts leave`. Hepsi LATE.
  - *Tezgâhlar:* `jeton`, `konsol`, `pota`, `sandal`, `luna`, `kar` (`dis.ts disSheets/disPress`); eski tezgâhlara eklenenler `disEk/disEkPress` (deniz, sikkale, kahve, halisaha, bulusma). Mevsimlik olanlar `vardir()` ile görünür.
  - *Söz:* kupanın akşamı `kupaCall` ile ajandaya ve düzene bağlıdır; yarım saat önceden "Maçına çık" çıkar.
  - *Piknik ve sandal:* `sim/play/gezi.ts` türleri (`DISARI`); resimleri `ui/play/dis.ts`.
  - *Küçük oyunlar:* kuralları `sim/play/el3.ts` (bilardo, basket, yarış) ve `sim/play/el4.ts` (kulaç, kürek, vapur, tırtıl), ressamları `ui/play/el3.ts`, `ui/play/el4.ts`. Bilardo saniyenin 1/120'si sabit adımla yuvarlanır: aynı vuruş her makinede aynı yere gider. Eşikler: `oyun.ts YETER` (bilardo), `ONDA` (pota), 0,62 (yarış, kulaç).
  - *Yüzü olmayanlar:* rakiplerin ve çocukların yüzü `sim/people/yuzsuz.ts`'te adlarından doğar; kayda yazılmaz.
  - *Çizim:* dönme dolap, çadır, pist ve kardan adam `render/dis.ts disarda`; tabela ve çember `render/yer.ts`.
  - *Kanıt:* `oyun.test.ts`, `su.test.ts`, `el.test.ts`, `ties.test.ts`; `scripts/social-engine/dis.mjs`; `watcher.ts` → "oyuncu".
- **D9d bitti: iş, yol ve sokak (25 Aralık 2026).** *Durum:* `player.sok` (`next`, `son` son görülen gün, `dost` kapıya gelecekler, `deste`, `cek`, `f`), `player.yol` (`at` şu an nerede, `soz` bilet, `pas`, `vize`, `bas` bekleyen başvuru, `gitti`, `posta`, `f`), `world.olay` (sokakta şu an olan tek şey). Hepsi seçmelidir.
  - *An:* yine `career.at.k === "dis"`; ilk sözcük parçayı söyler: `olay`, `dost` → `sim/people/olay.ts`; `kapida`, `copte` → `sim/work/ufak.ts`; `yol` → `sim/play/yol.ts`. Sözleri `world/people/olay.ts`, `world/work/ufak.ts`, `world/play/yol.ts`. Hepsi LATE.
  - *Sokakta:* `olayMinute` başlatır (dışarıda, elin boşken, 9–30 hücre ötede), `olayTick` koşanı koşturur (`engine.ts` her adımda, yalnız `st === "kac"` iken), `olayNear/olayBak` düğmesidir. Düzen açıkken karakter kendi bakar; `agir` olanı sana sorar.
  - *Küçük işler:* gazete, `phone.gig` türü `"gazete"`dir (kapılar `gig.stops`; `gigDo` → `kapiya`); çekçek `sok.cek`'tir, çöpler `world/map.ts BINS` (çizilen kutular da oradan). Elde çekçek varken araca binilmez, başka iş alınmaz; 23.00'te kendiliğinden iade olur.
  - *Yol:* `acenteSheet/acentePress`, `yolCall/yolNow` (ajanda ve "Yola çık"), `yolaCik` → `held "uzak"`, `yolMinute` anları yayar, `yolOver` (player.ts, dönüş). İşten izin, sözlerin iptali `family.ts goneUntil`, gidilemeyecek günler `family.ts clash`. Yanındakiler `hidden "away"`, `act.until` ile döner.
  - *El oyunu:* kalp masajı `sim/play/el5.ts`, `ui/play/el5.ts`; sonucu `olay.ts kalpEl`.
  - *Çizim:* `render/olay.ts` (kişiler, eşya, ambulans, itfaiye, çekçek, deste); araçlar `render/wheels.ts` "ambulans", "itfaiye". Resimler `ui/play/yol.ts`: on dört yer, yol, sokak yakından; uzaktayken perdenin içinde (`#sleep-pic`).
  - *Kanıt:* `olay.test.ts`, `ufak.test.ts`, `yol.test.ts`, `el.test.ts`, `ties.test.ts`; `scripts/social-engine/yol.mjs`; `watcher.ts` → "yolcu".
- **D9e bitti: yılların izi (25 Aralık 2026).** *Durum:* `player.donem` (`gor` hangi gün görüldü, `canta`, `dask` sigortanın sonu, `asi`, `asiM`, `cov` hastalık ve evde kalınan son dakika, `f`). Seçmelidir; eski kayıtta yoktur, ilk dokunuşta doğar.
  - *Takvim:* `core/genelge.ts` erken gelir ve başka hiçbir şeyi okumaz: `genelge(m)`, `kapaliMi(m)`, `evdeKal(m)`, `maasPayi`, `musteriPayi`, `maskeli`, `DOLU`. **Kapanan bir yer ekleyen, `sim/time/donem.ts EGLENCE`'ye yazar.**
  - *An:* `career.at.k === "dis"`, ilk sözcük `donem`; `donemMinute` getirir, `donemAct` işler, sözleri `world/time/donem.ts`. `f.sus`: sınamalarda hiçbir şey sorulmaz.
  - *Kesinti:* `karanlik(w)`, `susuz(w)`; `bills.ts powerOn/waterOn` bunları da okur. Yeni bir elektrikli şey ekleyen yalnız `powerOn`'a bakar.
  - *Çizim:* `ui/time/donem.ts` (on dokuz resim), sokakta dolu ve maske `render/`, masada mum.
  - *Kanıt:* `donem.test.ts`, `ties.test.ts`; `scripts/social-engine/donem.mjs`; `watcher.ts` → "devirli".
- **D9f bitti: verilen sözler (25 Aralık 2026).** *Durum:* `player.vefa` (`sira` bekleyen anlar, `kefil`, `kefilim`, `senet`, `cay`, `bakim`, `yuva`, `kagit` vasiyet, `f`). Seçmelidir.
  - *An:* ilk sözcük `vefa`; `sirala(w, id, gün)` sıraya koyar, eli boş olunca sorulur (`bos`). Sözleri `world/family/vefa.ts`, kuralı `sim/family/vefa.ts`, resimleri `ui/family/vefa.ts`.
  - *Bağlar:* kredi `finance.ts loanLimit`, kart `mobilya` ve `banka` tezgâhlarına eklenen gruplar (`dis.ts EK`), miras `heir.ts shareOf` (`vasiyetPay`), evdeki kişi `household.ts present`, takas `trade.ts`.
  - *Kanıt:* `vefa.test.ts`, `ties.test.ts`; `scripts/social-engine/vefa.mjs`; `watcher.ts` → "vefali".
- **E2 yazıldı: edebiyat komşuları (25 Aralık 2026).** *Durum:* `player.edeb` (`from` sayılmaya başlanan gün, `k` kişi başına son söz ve basamak, `g` açık ve bitmiş dertler, `haber`, `gece` radyoda dinlenen, `f`; `cak`, `cakSira`, `cakPost` aynı saate düşenler; `conk` defter). Hepsi seçmelidir. `npc.rg`: kendi şansı (`engine.ts` onun dakikasında `w.rng` yerine onu kullanır).
  - *Kadro:* `world/people.ts` sonunda on iki `P(...)`, `EDEBIYAT`; kartları `world/people/edebiyat.ts KARTLAR`, dertleri `world/people/edebgorev.ts`. `createWorld` onları koymaz; `sim/people/edebiyat.ts gelenler` 10.32'de getirir. **Yeni bir kişi:** `PEOPLE`'a bir satır, `BIO` ve `OWN`'a sözleri, işi yoksa `NE`'ye bir kelime, kartı ve derdi; sonra ortak paketin üç adımı (aşağıda).
  - *An:* `career.at.k === "dis"`; ilk sözcük `edeb` → `sim/people/edebiyat.ts` (`SONUC` tablosu), `cakis` → `sim/people/cakisma.ts` (kendiliğinden gelenler `GELIR`, bir işin peşinden gelenler `hemen(w, id)`), `cakis:conk:<id>` → `sim/people/conk.ts` (`YERI`: hangi cümle nerede).
  - *Kapılar:* saati olan dört buluşma `edebCall/edebNow` ile ajandaya ve düzene bağlıdır (`EDEB_LABELS`). Sınamalarda sessizlik: `edeb.f.sus`.
  - *Ekranlar:* sorular `ui/people/edebiyat.ts` ve `ui/people/cakisma.ts`; telefonda "Radyo"; Defter › Hayat'ta "Edebiyat komşuları" ve cönk; kartta "Esin". Başkasının sözü `View.soz` / `Group.soz` ile, kendi dilinde (`lang`) bir kâğıda yazılır (`ui/work/work.ts alinti`).
  - *Ortak paket (55 komşu):* `world/people.ts` ya da `world/lines.ts` değişince sırayla `node scripts/daramcik-lines-build.mjs`, `node scripts/daramcik-pack-sync.mjs`, `node scripts/daramcik-locale-apply.mjs`; çıktı aynı PR'a girer. `scripts/daramcik-pack.test.mjs` sayıyı, `scripts/management-desk.test.mjs` TC SIM'in bakılmış özetini tutar; ikisi bilerek, notuyla değiştirilir. Yalnız `STORY_CAST` (altı hikâye kişisi) ve `STORY_REMARKS` pakete girmez. Yeni adın, işin ve ürünün İngilizcesi ile Lehçesi `src/games/daramcik-pack/daramcik-locale.mjs`'e yazılır.
  - *Pakette bizden alınan tablolar:* `NIGHTS`, `DRUGS`, `STUFF`, `CRIMES`, `JOBS_PER_DAY`. Bunlarda bir sayı ya da ad değişirse **rapora yazılır**; paketi SOHBET YÖNETİMİ düzeltir, buradan dokunulmaz.
  - *Kanıt:* `edebiyat.test.ts`, `cakisma.test.ts`, `ties.test.ts`; `scripts/social-engine/edebiyat.mjs` (`edebChecks`, `cakisChecks`); `watcher.ts` → "komsulu".
- **D9g bitti: eller ve oyunlar (25 Aralık 2026).** *Durum:* `player.zanaat` (yazılan cümleler, öyküler, kitap, şişteki iş, bitenler, on iki kare ve kuş, kavanozlar, çözülen tahta sayısı, dizi), `player.trafik` (gelen cezalar, sayaç), `player.dis.masa` (masa tenisinde yenilenler), `Wheels.mua` (muayene sonu), `vefa.f.yas65`. Hepsi seçmelidir; eski kayıtta yoktur, ilk dokunuşta doğar.
  - *Raf:* `sim/play/zanaat.ts` kuralı, `world/play/zanaat.ts` ve `world/play/tahta.ts` sözleri, `ui/play/zanaat.ts` resimleri. Sayfa `svc:zanaat` (`services.ts PARENT` ile `hobi`den açılır); grubun `pic` alanı yanına ne çizileceğini söyler. Becerileri `HOBILER`dedir (`yazi`, `orgu`, `foto`), `kac`/`ilerle` ortaktır.
  - *Üç el oyunu:* `sim/play/el6.ts` (`ilmek`, `kare`, `raket`), ressamları `ui/play/el6.ts`. Yeni bir el oyunu ekleyen `el.test.ts`'e onu oynayan birini de yazar.
  - *Kapılar:* imza, sergi, set `zanCall/zanNow/zanDo` ile öbür saatli kapılara katılır; an `career.at` içinde ilk sözcüğü `zan`dır.
  - *Yol:* `sim/street/trafik.ts`; `wheels.ts` erken gelir, bu yüzden onu yalnız `allHere()` ile çağırır. Ceza tutarı `cezaTl`'dedir, tek yerde.
  - *Kanıt:* `zanaat.test.ts` (içinde `tests/satranc.ts` motoru), `trafik.test.ts`, `el.test.ts`, `oyun.test.ts`, `ring.test.ts`, `vefa.test.ts`, `ties.test.ts`; `scripts/social-engine/zanaat.mjs`; `watcher.ts` → "rafli".
- **D10 bitti: son kontrol (26 Aralık 2026).**
  - *Her gün duyulan sözler:* `world/lines.ts`'teki ilk birkaç söz hemen vardır (ortak pakete de gider); kalanı `world/people/ses.ts`'te, sonradan iner. Çekmek için `soz(w, r, ilkler, anahtar, n)` (kendi şansını sen verirsin) ya da `sozAt(w, m, n, …)` (şans harcamaz). `<` genç, `>` yaşlı ağzıdır. `player.duyulan` son kırk sözün sayısıdır; eski kayıtta yoktur, ilk sözde doğar.
    **Yeni bir yerde tek cümle yazma:** her gün görülen şeyin en az beş sözü olsun (`ses.test.ts` sayar). `HABER`: mahallenin küçük haberi; yazdığın şey o anda doğru olmalı (`ev`, `is`, `dis`).
  - *Yasak saatleri:* takvim `core/genelge.ts`'tedir (`evdeKal`, `ekmekSaati`, `yasak`), kimin sokakta olabileceği `sim/time/donem.ts nedeni`'nde. Sokağa çıkaran yeni bir iş eklersen ikisine de bak: hem oyuncunun sebebi sayılmalı mı, hem düzen o saatte onu yapmaya kalkar mı.
  - *Parçalar:* `LATE` listesindekiler `build.mjs PARCELS` (sekiz) parçada iner; kural aynıdır (HANDOFF "Parça kuralı").
- Bu aşamalarda düzeltilen hatalar: hastaneden taburcu olan oyuncu anıtın içine konuyor, bir daha yürüyemiyordu; W/A/S/D eski izometrik düzenden kaldığı için çapraz yürütüyordu; dar yere
  dokununca karakter olduğu yerde yürüyordu; perşembe toplantısı cumaya yazılmıştı; arka kapıdaki
  malların adında miktar ve kullanım biçimi geçiyordu.

Bu not, oyunu bundan sonra sürdürecek kişi ya da model içindir. 18 Aralık 2026'da 3B (WebGL)
görünüm kaldırıldı; oyun tek bir 2B görünümle çizilir: düz üstten, piksel sanatı, gece neon. Buradaki
her şey depoda doğrulanabilir; doğrulanamayanlar ayrıca yazıldı.

## 1. Sahibinin değişmez kuralları

- Oyun yalnızca `tariklab.com/oyna/social-engine` adresinde yaşar (dosyalar `public/games/social-engine/`). Yeni ad, yeni adres açılmaz.
- Ana sayfa (portal) tasarımına ve diğer oyunlara dokunulmaz. Yeni Worker açılmaz, Vercel'e dokunulmaz.
- Testler sahibinin açık onayı olmadan atlanmaz, kapatılmaz, gevşetilmez. Test edilmemiş iş bitmiş sayılmaz.
- Hiçbir zaman sahibinin yerine şifre yazılmaz.
- Telifli hiçbir varlık yok: bütün görseller kodla çizilir; oyunda resim, ses ya da font dosyası bulunmaz.
- Sahibiyle sade Türkçe konuşulur; commit ve PR metinleri İngilizcedir.
- **Görünüm sabit: piksel sanatı** (sahibinin "son kararı", 18 Aralık 2026). TarikLab'ın RPG oyunları (SOCIAL ENGINE ve ADDICTED) aynı piksel sanatı, üstten neon görünümü paylaşır; yön değiştirilmez.
- **18+ sınırı** (sahibinin tanımı): sert küfürlü dil (açılıp kapatılabilir), şiddet, ölüm ve ekran dışında kalan cinsellik olabilir. Açık cinsel sahne yok. Madde dozu, kullanım yöntemi ya da maddeye nereden ulaşılacağı hiçbir metinde yazmaz.
- Oyun masaüstünde (klavye + fare) ve telefonda (dokunmatik) eksiksiz oynanır; her yeni ekran ikisinde de sınanır (`bot.mjs` 390×844 dokunmatik turu).
- **Ses yalnız SOCIAL ENGINE'de açıktır** (sahibi 3 Aralık 2026'da onayladı). Bütün sesler tarayıcıda üretilir (`ui/audio.ts`); ses dosyası yoktur. Ses oyuncunun ilk tıklaması ya da tuşuyla başlar, Mola menüsündeki "Ses" düğmesiyle kapatılır ve bu seçim cihazda saklanır. `scripts/silence.test.mjs` sitenin geri kalanında sesi yasaklamayı sürdürür; istisna yalnız bu modül ve oyunun derlenmiş betiği içindir. `docs/social-engine/parked/` altındaki dosyalar eski taslaktır.

## 2. Kod haritası

**C1’den sonra nereden başlanır**

- `world/district.ts` Daramcık haritasındaki güncel değerleri aktarır. Eşya ve yer listelerini kopyalama. `district-boundary.test.ts` oyunda doğrudan `map.ts` okuyan başka dosya kalmadığını denetler.
- `sim/player.ts` eski çağrıları korur. Yürüme `movement.ts`, günlük bakım `upkeep.ts`, gündelik işler `errands.ts`, konuşma `talk.ts`, yanıt `reply.ts`, erişim ve etkileşim `reach.ts` içindedir.
- `sim/play/dis.ts` sokaktaki her soru için `questions` tablosuna bakar. Sonradan inen bir parçadaki değeri tablo kurulurken okuma. Değeri onu kullanan işlev içinde al.
- `render/renderer.ts` çizim sırasını yönetir. Kare ve kamera `frame.ts`, insanlar `actors.ts`, dış cepheler `facades.ts`, odalar `interiors.ts`, sokak `outdoors.ts`, araçlar `traffic.ts`, yazılar `lettering.ts`, şekiller `sprites.ts`, hava `weather.ts`, hareket süreleri `motion.ts` içinde.
- `ui/app.ts` döngü ve panelleri bağlar. Defter `book.ts`, tezgâh `counter.ts`, konuşma `talk.ts`, işaretler `marks.ts`, eylem düğmesi `prompt.ts`, zar `odds.ts`, fotoğraf `photo.ts`, yardım `help.ts` içinde.

`src/games/social-engine/`

| Klasör | Ne var |
|---|---|
| `core/` | Zaman (`time.ts`), para (`money.ts`), yılların fiyatı (`prices.ts`), rastgelelik, tipler, mevsim takvimi (`season.ts`) |
| `world/` | Söz ve veri, konu klasörlerinde ([DOSYALAR.md](DOSYALAR.md)). Harita `district.ts` üzerinden okunur, semtler `areas/` altındadır (Daramcık: 120×36 karo; eski dilim, kanalın ötesinde Değirmenaltı, caminin ötesinde Selvili), mahalleli (`people.ts`, 49 kişi), işyerleri (`jobs.ts`), işte olanlar (`moments.ts`), okullar (`schools.ts`), kışla (`barracks.ts`) |
| `sim/` | Kurallar. `engine.ts` adımı atar; `npc.ts` mahalleli, `player.ts` oyuncu, `services.ts` tezgâh yönlendirici, `tram.ts`, `crime.ts`, `finance.ts`, `life.ts`, `night.ts`, `vice.ts`, `winter.ts` (soba, kömür, doğalgaz, grip), `goals.ts` (hedef zinciri), `selvili.ts` (Salı pazarı, erzak ve evde yemek, hamam, muhtarlık, halı saha), `save.ts` (`SAVE_VERSION = 11`), `routine.ts`, `pass.ts`, `agenda.ts`, `diary.ts` (D1: düzen, zaman geçirme, ajanda, hikâye), `career.ts` (D2: kadrolu iş), `phone.ts`, `group.ts`, `wheels.ts`, `house.ts`, `wear.ts`, `crew.ts`, `gossip.ts`, `memory.ts`, `aims.ts`, `tales.ts`, `rpg.ts` (nitelikler, huylar, seviye, yetenek ağacı, çanta), `story.ts` (hikâye motoru ve ilk altı zincir, zar, perşembe toplantısı, sert dil), `fight.ts` (tur tur kavga, gece soygunu), `leisure.ts` (kıraathane) |
| `render/` | Piksel üretimi ve sahne: `pix.ts`, `font.ts`, `folk.ts`, `things.ts`, `buildings.ts`, `ground.ts`, `renderer.ts`, `palette.ts` |
| `ui/` | `app.ts` (döngü, kamera ve yakınlaştırma, paneller, fotoğraf modu), `audio.ts` (tarayıcıda üretilen ses), `share.ts`, `send.ts`, `gif.ts` (ömür kartı, paylaşma, GIF), `keep.ts` (kayıtların durduğu yer ve dosya), `time.ts` (Zaman sayfası, geçiş, ajanda), `work.ts` (görüşme, işteki an'lar, İş Kapısı'nın iki sayfası), `index.html`, `styles.css` |
| `tests/` | `sim.test.ts`, `crime.test.ts`, `district.test.ts`, `winter.test.ts`, `tram.test.ts`, `goals.test.ts`, `dialogue.test.ts`, `economy.test.ts` (+ `economy.ts`: bir yıllık ölçüm), `balance.test.ts` (+ `lives.ts`: beş yol, `kariyer` ve `duzen`), `loops.test.ts` (bas bas kazan yok), `ties.test.ts` (altı sistemin bağları), `trade.test.ts`, `legend.test.ts`, `name.test.ts`, `save.test.ts`, `selvili.test.ts`, `mood.test.ts`, `time.test.ts` (+ `watcher.ts`: ikinci göz), `career.test.ts` |

Simülasyon deterministiktir: `World` düz JSON'dur, aynı tohum aynı sonucu verir. **Görünüme
özgü şeyler (kuşlar, duman, düşen yapraklar) kurallara dokunmaz.** Kurala giren her şey `sim/`
altında ve testlidir. Tramvay vagonu artık kuralın sefer çizelgesine göre gider (`sim/street/tram.ts:
tramCar`); görünüm vagonu oraya çizer, böylece binen de inen de vagonun yanında olur.

## 3. Çalışma döngüsü

```
npx tsc --noEmit -p src/games/social-engine/tsconfig.json           # tip denetimi
npx eslint src/games/social-engine scripts/social-engine            # lint
node --test scripts/social-engine-core.test.mjs scripts/silence.test.mjs scripts/social-engine/serve.test.mjs
node scripts/social-engine/takim.mjs                                # bütün sınama, en uzun dosya önce (ad yazılırsa yalnız o: takim.mjs heir save)
node --experimental-strip-types src/games/social-engine/tests/watcher.ts 200 14 1
node --experimental-strip-types scripts/social-engine/stress.mjs 1 7200
node scripts/social-engine/build.mjs && node scripts/social-engine/build.mjs --check
node scripts/social-engine/serve.mjs &                              # 127.0.0.1:8098
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/google-chrome node scripts/social-engine/bot.mjs
SE_PART=0/5 … bot.mjs   ·   SE_ONLY=karin,hal … bot.mjs               # beşte biri, ya da adıyla seçilenler
git diff --check origin/main...HEAD                                 # CI "changes" işi bunu ister
node scripts/social-engine/balance.mjs all 200 180                  # on bir yol × 200 hayat × 180 gün (saatler sürer, sürdürülebilir)
                                                                    # GitHub'da on makineyle yarım saat: Actions → SOCIAL ENGINE balance → Run workflow (elle)
node scripts/social-engine/tour.mjs webkit,firefox                  # baştan sona geçiş, öteki iki tarayıcıda
scripts/social-engine/ship.sh <pr>                                  # birleştir, bekle, canlı sayfayı karşılaştır, doğrula
```

Bilinmesi gerekenler:

- **Kod ayırırken** önce `node --experimental-strip-types scripts/social-engine/replay.mjs write /tmp/se-ilk` ile yeni bir dizine yaz. Sonra aynı komutta `write` yerine `check` kullan. Tohum 1–20 için on bir yolu dönüşümlü oynar. Her 24 saatin sonunda ve hayat ölçümü kapanınca kaydın bütün baytlarını karşılaştırır. İlk farkta dosyayı ve yeri söyler.
- **Denge ölçümünde** makine doluysa `SE_BALANCE_JOBS=2` ile aynı anda en çok iki hayat oynat. Hayat sayısı ve süre sınırı aynı kalır. Aynı çıktı dosyasıyla devam edince tamamlanan tohumlar korunur.
- **Takılma avında** süre işlemci saniyesidir. Tek hayatı yeniden görmek için son tohumu da yaz. Örneğin `stress.mjs 47 7200 47` yalnız 47’yi çalıştırır.
- **Tarayıcıda** `tour.mjs` kendi boş bağlantı noktasını alır. `bot.mjs` için önce `serve.mjs` çalışsın. İkisi de `SE_URL` alır. `interruptions` sayfanın uyumasını, dokunuşu, haritayı, dört ayrı zorunlu kalışta ekranları ve yön değişimini dener.
- **Derleme çıktısı commit edilir.** Kaynak değişince `build.mjs` çalıştırılır. esbuild ilk ekranla geç inen parçaları ayırır. Kilit dosyasında Vite ile gelen Rolldown küçük ortak dosyaları bağımlılık sırasına göre toplar. Ardından `public/games/social-engine/` altındaki dosyalar da commit'e girer. `--check` bunu denetler.
- **Belgelerin sonunda boş satır kalmamalı**; `git diff --check` yoksa CI'yi düşürür.
- **Yayın sırası:** PR → zorunlu kontroller → squash merge → Cloudflare'in kendi derlemesi (merge commit'indeki "Workers
  Builds: tariklab" kontrolü). Siteyi canlıya çıkaran budur: main'in `ci`, TC ve Boardworld koşularını en çok 15 dakika bekler
  (`scripts/release-wait.mjs`), bitmezse **derlemeyi reddeder** ve canlı sayfa eskide kalır. Makineler kalabalıkken bu olur;
  reddedilen iş, kontrolleri vaktinde biten bir sonraki birleştirmeyle çıkar. `cloudflare-production.yml` yalnız kabul
  sınamasıdır, eski sürüm canlıyken de geçer. Kanıt: canlı `build.json` ile main'inkinin `sourceDigest` alanı aynı olmalı.
  `ship.sh` bunların hepsini yapar.
- **Cloudflare dakikaları sınırlıdır (ayda 3.000) ve bütün siteyle ortaktır.** GitHub'a gönderilen **her** değişiklik, deneme dalında bile, Cloudflare'de 1,5–2,5 dakika derleme demektir; 24 Aralık 2026'da
  harcananın dörtte üçü canlıya hiç çıkmayan ara gönderimlerdi. Bu yüzden: paket burada bitirilir, bütün sınamalar burada koşulur, belge de içinde olarak dala **bir kere** gönderilir. "Bir bakayım CI ne
  diyecek" diye gönderilmez; yalnız belge ya da yazım düzeltmesi için gönderilmez, sonraki pakete bırakılır. Göndermeden hemen önce main içeri alınır ki `ship.sh` dalı bir daha eşitlemek zorunda
  kalmasın. Kontroller atlanmaz: düşen kontrolün düzeltmesi yine tek gönderimdir; düşen sınamanın kendisi yarışıyorsa yalnız o iş yeniden koşturulur (`gh api -X POST …/actions/jobs/<iş>/rerun`), dala
  dokunulmaz. Sahibi 24 Aralık'ta deneme dallarının önizlemesini Cloudflare'den kapattı; kapalıyken dalda "Workers Builds" kontrolü görünmez. Kural yine geçerlidir: önizleme bir gün açılabilir.
- **Aynı anda tek yayın.** Yayın iş akışı, commit artık `main`'in başı değilse reddeder. İki işi birlikte çıkarmak için ilkini birleştir, yayınlamadan ikincisini birleştir, sonuncuyu yayınla.
- Force-push yapılmaz; rebase sonrası yeni dal adı kullanılır.
- `scripts/social-engine-core.test.mjs` dosyasının özeti `scripts/ci-optimization.test.mjs` içinde sabitlenmiştir; sarmalayıcı değişirse o sabit de güncellenir. Aynı test ortak `unit` parçalarını `[0,1,2,3]` olarak sabitler; bunlar zorunlu kontrol olabilir, adları değiştirilmemelidir.
- **Oyunun kendi iş akışı** (`social-engine-quality.yml`), 31 Aralık 2026'da bölündü. GitHub bu depoya aynı anda **20 makine** verir (macOS 5); süreyi belirleyen budur.
  - *20 tekrar:* yine yirmi, her biri üç parçada (`takim.mjs`, `SE_PAY=0/3`, paylaşım `bol.mjs`), dört çekirdekli ARM makinede. İlk parça bölünemeyen en uzun dosyayı taşır (yavaş makinede 8 dakika), öbür ikisi beşer dakikadır. ARM makineler iki hızda gelir; biri ötekinin iki katı sürer.
  - *Tarayıcı:* elli küsur denetim `denetimler.mjs` listesindedir; saniyelerine göre beşe bölünür (`SE_PART=0/5`), parça 13–15 dakika. Yeni denetim yazan listeye satır ekler ve kaç saniye sürdüğünü yazar.
  - `parts.test.mjs` parçaların toplamının eski liste, üç parçanın toplamının bütün dosyalar, tekrarın da 20 olduğunu her PR'da denetler; listeye yazılmayan denetim kırmızı yapar.
  - Uzun işler dosyada önce durur, makineler o sırayla dağıtılır. `simulation` ve `browser` işleri hepsi geçerse geçer; adları değişmedi. İş yaklaşık 460 makine dakikasıdır; ölçülen parçalardan hesapla, yirmi makine boşken 23–25 dakikada biter. Makineler başka PR'larla paylaşılınca uzar: sıra beklemek denetimden uzun sürebilir. Ölçülen süre her PR'ın kendi koşusunda yazar.
- **Rastgele düşen denetim.** İki kök vardı. *Pencere:* denetim bir düğmeye uzanırken oyun kendiliğinden pencere açıyordu; `road.mjs: life()` artık `__se.sakin(true)` ile başlar, kendiliğinden gelmesi sınanan sahne `sakin(false)` der. *Makine:* "bir hafta beş saniyeden kısa" ölçümü çalıştığı makineye göre geçip kalıyordu; artık her makine önce aynı işle ölçülür ve aynı yavaş telefona indirilir (`time.mjs: PHONE`).
- **Yeri sayıyla yazan denetim** harita yeniden çizilince düşer: `__se.yeri("w.tamir")` diye sorulur.
- `npm audit --audit-level=high` CI'de zorunludur; yeni bir uyarı bütün PR'ları düşürür. Çözüm genelde `npm audit fix` (yalnızca kilit dosyası).

## 4. Sınama anahtarları (yalnızca `?qa=1` ile)

- `window.__se`: `world()`, `open(panel, sekme)` (`"svc:banka"` gibi tezgâhlar da), `toScreen(x, y)`, `minute()`, `look(x, y, zoom)`, `attractTo(dakika)`, `rain(true|false)`, `season(ay, gün)`, `portraits()`, `card()`, `film()`, `zoom()`, `perf()`.
- Fotoğraf çekmek için en kolay yol oyunun kendi fotoğraf modudur (mola menüsü).
- **Görüntünün değişmediğini kanıtlamak** için: Playwright'ta `page.clock.install()` ardından `page.clock.pauseAt()` ile saati durdur, `Math.random`'u tohumlu bir üreteçle değiştir (güvercinler rastgele uçar), oyunu başlat, fotoğraf modunda "İnsanlar"ı kapat; saat, hava ve mevsimi seç, tekerlekle uzaklaş ve `#view` tuvalinin görüntüsünü al. Aynı sürüm kendisiyle (birkaç kuş dışında) piksel piksel aynı çıkar; iki sürüm arasındaki fark gerçek bir değişikliktir. 18 Aralık'ta 3B silinirken altı sahne (gündüz, gece, uzak gece, yağmur, kış, yakın bahar) eski ve yeni sürümde 0 farklı pikselle aynı çıktı.

## 5. Bilinen sınırlar ve doğrulanamayanlar

- **Ölçüldü (18 Aralık 2026, sahibinin Apple M2 Retina makinesi, Chrome):** 3B görünüm saniyede 29 kare veriyordu, 100 ms'lik takılmalar oluyordu: kare başına ~22 ms betik (figürler her karede yeniden kuruluyordu, Retina'da figür başına ~3.650 üçgen) ve yarım çözünürlükte bile ~20 ms ekran kartı (en çok yansıma için şehrin ikinci kez çizilmesi ve son işleme). 2B görünüm sabit 60 kare (en kötü kare 17,7 ms, 9 ms betik). Sahibinin onayıyla 3B görünüm, "Görüntü" ayarı, 3B testi ve WebKit sınaması kaldırıldı; oyun betiği 474 KB'tan 339 KB'a indi. Eski kayıtlı "Görüntü" seçimi açılışta silinir.
- **Gerçek iPhone'da denenmedi.** WebKit ve Firefox `tour.mjs` ile baştan sona koşulur, ama bu makinede gerçek telefon yok: çentik,
  tarayıcı çubuğunun açılıp kapanması, paylaşma menüsünün kendisi ve sesin uyanışı telefonda gözle görülmeli.
- **Renk düzeni resmin içindedir.** Sıcak-soğuk renk düzeni, film greni ve kararan köşeler çizimin sonunda resme işlenir (`renderer.ts: grade`). Tuvalin üstüne `mix-blend-mode` ile harmanlanan bir CSS katmanı eklenmemeli: WebKit bunu gri bir perde gibi gösterir. Fotoğraf modunda kaydedilen resim ekrandakiyle aynıdır.
- Canlı site geliştirme ortamından açılabilir (`curl`, Playwright): her yayından sonra sayfa açılıp bakılır.
- Görünümde tramvay ve mevsimler vardır (Aralık 2026): erguvanlar baharda pembe açar, ekimde yapraklar ağaç ağaç sararır, kasımda dökülür, kışın dallar çıplak ve karlıdır; çimen sararır, yere yaprak düşer, kar ayak basılmayan yerde kalın, sokakta ince ve çamurlu durur, damlar beyazlar; kar yağarken yağmur yerine kar taneleri düşer; açıkta mahalleli palto ve atkı giyer. Zemin parçaları mevsim değişince (onda bir adımla) yeniden boyanır (`renderer.ts: lastSeason`, `ground.ts: seasonTile`, `props.ts: setSeason`). Fotoğraf modunun mevsimi `core/season.ts: showSeason`'dadır.
- Haritanın doğusundaki dekor bloklar sokağın güneyinde alçaktır (1–2 kat); eskiden yüksek oldukları için doğu ucu görünmüyordu. Selvili'nin doğusunda harita biter.
- Yeni bir mekân (venue) eklenirse `render/buildings.ts` içindeki `FLOORS` ve `WALLS` kayıtları da eklenmelidir; mekânın içi (`drawInterior`) bunlarla boyanır (`selvili.test.ts` bunu denetler).
- Fotoğraf modunda kış seçilince mahalleli kışlık giyinir ama davranışı oyunun kendi tarihine göredir.
- Portal kartında oyun hâlâ "Prototip / Geliştiriliyor" yazar; portal kuralı nedeniyle değiştirilmedi. Sahibi isterse değiştirilir.
- Yağmur başlayınca açıkta oturanlar (bank, çay bahçesi, olta, kedi besleme, sokak dinleyicisi) iki dakika içinde toparlanıp kalkar; süren bir sohbet önce biter (`npc.ts: RAINED_OFF`, `weather.test.ts`). Yağmurda kedi beslemeye de gidilmez.
- **Yer tutma.** Bank, tabure, saha gibi yerler gidenin ya da oradakinin adına tutulur (`w.spots`). Sahada topun peşinden koşanlar yerlerini bırakmıyordu; sekiz koşudan sonra saha sonsuza dek dolu kalıyordu (60 günde 403 istekten 8 maç). Düzeltildi; `soak.test.ts` kırk gün yaşatıp her tutulan yerin sahibinin oraya gittiğini ya da orada olduğunu denetler.
- Aynı karoda iki sokak eşyası duramaz (`district.test.ts`): rıhtımdaki bir bank ATM'nin içinde kalmıştı.
- **Harita büyüyecek** (sahibinin isteği). Zemin parçaları yalnızca ekrana giren alan için boyanır; haritayı büyütürken yeni bir sabit gerekmez.
- Canlandırmayı kare kare görmek için: sayfaya `requestAnimationFrame` ve `performance.now` yerine elle ilerleyen bir saat konur (Playwright `page.clock`), her karede ekran görüntüsü alınır. Gerçek zamanlı ekran görüntüsü kareleri atlar, yanıltır.
- 3B motorun ayrıntılı notları (gerçekçilik, sarım ve NaN kuralları, yürüyüş, su) motorla birlikte kaldırıldı; gerekirse git geçmişinde `render3d/` silinmeden önceki commit'te durur.

## 6. Yapılmış işlerin ayrıntısı

Yeni iş buradan seçilmez: sıra [YOL_HARITASI.md](YOL_HARITASI.md)'dedir.

Hiçbiri görüntü motoruna dokunmayı gerektirmez.

1. ~~**Kış içeriği**~~ — yapıldı (Aralık 2026): sıcak yiyecek/içecek üşümeyi alır, kışın çay ocağında salep; Martı'daki iki evde soba ve kömür (Hayat menüsünden kömürcü, günde 15 kg), üst evlerde kombi ve her ayın biri doğalgaz faturası; soğuk evde uyku dinlendirmez, moral düşer; ayazda ya da soğuk evde grip, eczanede ilacı; karlı sabahlarda esnafın önünü kürüme işi. Mahalleli de grip olur (soğuk aylarda günde kişi başı %0,4, kar varken %1,2): 3–6 gün evden çıkmaz, esnafın tezgâhı boş kalır, mahallede konuşulur; dün ya da bugün konuştuğun biri hastalanırsa %25 sana da bulaşır.
2. ~~**Tramvay**~~ — yapıldı (Aralık 2026): tek vagon, sabit çizelge (44 dk'da bir tur); oyuncu ve mahalleli durakta bekleyip vagon gelince biner; uzun yolda yürümekten hızlıysa (yağmurda/karda biraz daha sabırlı) mahalleli tramvaya biner, 65 yaş üstü ücretsiz; 30 günlük abonman ₺69; kaçak binişte %18 kontrolör, ₺60 ceza ve ilk durakta indirilme.
3. ~~**Hedefler**~~ — yapıldı (Aralık 2026): hedefler `sim/time/goals.ts`'e taşındı ve yedi bölüme çıktı (İlk gün, Geçim, Mahalleli, Ayakta, Esnaf, Yuva, Mahallenin büyüğü). Tutturulan hedef kalıcıdır (`done["g:<id>"]`); bölüm bitince moral, uzun bölümlerde tanınırlık ve mahalle haberi gelir. Defterde geçilen bölümler, içinde olunan ve bir sonraki görünür.
4. ~~**Diyalog**~~ — yapıldı (Aralık 2026): her komşunun selamlaşınca açtığı kendi üç lafı (`lines.ts: OWN`), mevsime ve kara göre sohbet (`SEASON_TALK`), oyuncunun hâline ve dedikodusuna göre selamın ardından gelen söz (`REMARK`: sabıka, polisin gözü, grip, ayaz, sarhoşluk, yeni tahliye, geciken kira, tramvay cezası, kar küreme, iş, evlilik, itibar, tanınırlık).
5. ~~**Denge**~~ — ölçüldü (Aralık 2026): `node --experimental-strip-types src/games/social-engine/tests/economy.ts 365 1 tasra` dürüst ve çok çalışkan bir oyuncuyu (emanet, balık, kar küreme, kira, kömür, ısınma) bir yıl oynatıp aylık dökümü basar (~30 sn). Balık ₺2,50 iken ayda ~₺5.000 (asgarinin 3,5 katı) çıkıyordu; ₺1'e indi. Şimdi günde 16 saat, haftada 7 gün çalışan ayda ~₺3.200 kazanır (saatte ₺6–7, asgarinin biraz altı), kışın sıcak içecek ve kömürle fazlası ~₺600'e düşer, bir yılın sonunda net varlık ~₺18.700. En fakir başlangıç (₺300) ilk kirayı öder. Moral artık anlamlı: kendi hâline bırakılınca 65'e doğru yavaşça döner; üç gün üst üste hiç soluklanmayan (sohbet, çay, ısmarlama, kedi sevme, bankta/masada oturma, hamam, maç yok) bezginleşir, moral günde ~4 düşer ve balıktan alınan keyif azalır (HUD'da "bezgin", sabah 10'da uyarı). Ölçüm: hiç mola vermeyen çalışkan bot ~47'de, günde bir kez iki laf eden ~100'de kalır (`economy.ts … mola`, `mood.test.ts`). Kumar ve yatırım kâğıt üstünde denetlendi (Aralık 2026): rulet tek sıfırlıdır (kasa %2,7), ganyan gişesi yatırılanın %28'ini tutar, pokerde masa her pottan %5 alır, yirmi birde krupiye 17'de durur; hiçbirinde oyuncunun lehine beklenti yoktur. Vadeli net ~%8,8, tahvil bir yıllıktır, tüketici kredisi yılda ~%18'dir; borç alıp vadeliye yatırmak kazandırmaz, döviz ve hisse kazandırabilir ama risklidir (günlük rastgele yürüyüş, ara sıra şok). İş kurma ölçüldü (Aralık 2026, `tests/business.test.ts`): eskiden dükkânlar yılda fiyatlarının %50–100'ünü, ₺12.500'lük ithalat ofisi ayda ₺20.000'e kadar getiriyordu. Şimdi tanınan, sevilen birinin dükkânı yılda fiyatının üçte biri kadar, tanınmayanınki onda biri kadar kazandırır; seyyar tezgâh cep harçlığıdır; ithalat ofisi tanıdıksız zarar eder, en iyi tanıdıklarla iyi kazandırır. Yankesicilik ve gaspta alınan para kurbanın cebinden çıkar. Suç yolu kâğıt üstünde: yankesicilik uzun vadede kazandırmaz (yakalanınca ceza ve hapis); gece soygunu ve haraç kazandırabilir ama şikâyet ve dava riski taşır.
6. ~~**Yeni mahalle**~~ — yapıldı (Aralık 2026): **Selvili** (x 84–119). Has Fırın (girilebilir, fırıncı Kadir), Selvili Çifte Hamamı (yıkanma ₺30, kese köpük ₺55: üşümeyi alır, moral ve sağlık verir, gribi bir gün kısaltır), Selvili Muhtarlığı (haftalık çay → nüfuz; eli dara ayda ₺150 nakit yardım; sobalı fakir eve kışta bir kez 250 kg kömür), Lale/Selvi/Çınar apartmanları, Yokuş Han, Selvi Yokuşu. Salı Pazarı: sekiz tezgâh, üçü pazarcı (Bayram, Zeliha'nın gözlemesi, Kâmil), salı 07:30–18:00; alışverişi seven mahalleli o gün pazara gider. Erzak: pazardan ₺24, bakkaldan ₺35 (7 öğün, en çok 21); evde ocağın başında **E** ile pişer (açlık −62, 25 dk). Işıklı halı saha (akşam 18:00–23:30, karda kapalı, ₺15, 75 dk): güç, moral, birlikte oynayanlarla yakınlık; maç seven gençler akşamları sahada koşturur. Tramvay iki durak uzadı (Pazaryeri, Selvili; tur 70 dk). Dokuz yeni komşu (biyografi + kendi lafları). Polis devriyesi Selvili'yi de dolaşır, kurye Barış iki mahalleyi arşınlar.
   Selvili'de ev: Lale Apartmanı'nda kiralık 2+1 (₺1.450, kombili; emlakçıda 5. kiralık, `tier 4`). Ev sıraları kayıtlarda numara olarak durduğu için yeni ev sona eklendi; konfor sırası `map.ts: comfortOf` ile ayrı tutulur (Lale, deniz gören 2+1 ile aynı konforda). Salı sabahı 10:00'a kadar pazarcıya "Tezgâha yardım edeyim mi?" denebilir: öğlene kadar 4 saat, ₺40, haftada bir. Halı sahada oynayanlar koşar (2,3 kat hız). Pazar tezgâhlarındaki mallar yalnız salı pazar saatlerinde görünür (2B `props.ts: setMarket`, 3B hareketli katmanda `stallGoods`).
7. ~~**Erişilebilirlik ve dokunmatik**~~ — yapıldı (Aralık 2026): oyun klavyesiz oynanır. Yere dokun/tıkla → oraya yürür; ekrandaki istem ("Rıza Usta ile konuş") bir düğmedir; alt çubuktaki etkileş/defter/cep/hayat/karanlık işler düğmeleri tuşlarla aynı işi yapar (`ui/app.ts: press`). Telefonda (≤860 px) çubuk tam genişlikte, akış tek satır, bölge adı ve istem üst üste binmez. Tarayıcı botu telefon görünümünde dokunarak yürür, konuşur, defteri ve Hayat'ı açar (`checks.touch`). Koşmak dokunmatikte yoktur (yere dokununca zaten koşarak gider).
8. **Tarayıcı sınaması:** `tour.mjs` WebKit, Firefox ve Chromium'da baştan sona koşar. Açık kalan: gerçek iPhone'da elle bir tur (çentik, Safari çubukları, paylaşma menüsü, sesin uyanması).
9. ~~**Gerçekçilik**~~ — vazgeçildi (18 Aralık 2026). Sahibi "GTA gerçekçiliği" yönünü bıraktı; 3B görünüm kaldırıldı.
10. ~~**Yeni görsel yön**~~ — yapıldı (18 Aralık 2026). Sahibinin kararları: düz üstten 3/4 görünüm, **piksel sanatı** ("son kararım"), koyu neon gece paleti, cam HUD; mekân içleri **tamamen üstten** (arka duvar şeridi yok), duvar yazıları odanın içindeki tabela ve panolarda, girişte çatı **yavaşça** kaybolur. Bugün nasıl çalıştığı 0. bölümde (B aşaması)
   ve `TECHNICAL_SPEC.md`'de yazar; ilk çizim (eğrili, `iso.ts`/`props.ts`/`people.ts`) 23 Aralık 2026'da silindi. Değişmeyenler:
   karo yatayda 20, dikeyde 15 resim pikseli; `renderer.pick(cihazX, cihazY)` ekrandaki noktayı karoya çevirir; HUD kimlikleri
   (`#money`, `#date`, `#weather` …) ve `index.html` başlığı başka sohbetlerin katmanlarınca okunur, adları değiştirilmez.
   **Kalite kuralı (sahibinin isteği):** hafifleme çözünürlük, ayrıntı ya da efekt düşürerek değil, gereksiz işi silerek yapılır (her karede yeniden çizilen sabit katmanlar, tekrar eden hesaplar, kullanılmayan kod). Işık, gece atmosferi, canlandırmalar, insan ve araç çeşitliliği, mevsimler ve HUD aynı ya da daha iyi kalır. Her büyük değişiklikten önce ve sonra aynı noktadan ekran görüntüsü alınır (4. bölümdeki yöntem); gözle görülür kayıp varsa değişiklik geri alınır ya da başka yoldan çözülür.
11. **RPG genişlemesi (sahibinin planı, 18 Aralık 2026).** SOCIAL ENGINE; GTA 6, Sanalika, The Sims, TC SIM, TC SIM Boardworld, Racon Manager ve ADDICTED'ın harmanı, gerçekçi ve oyun içi akıllı sistemle (canlı yapay zekâ yok; sahibinin seçimi) yürüyen bir RPG olur. Sahibinin kararları: eski kayıtlar taşınmaz (temiz başlangıç, `SAVE_VERSION` 9); ADDICTED'ın karakterleri (Nuri amca, Kaan, Deniz, Cemo, Hasan abi) Daramcık'a taşınır. Parçalar sırayla:
   - ~~**1. Karakter**~~ — yapıldı. Yaratıcıda isim, geçmiş, iki huy (`TRAITS`, 10 tane) ve 3 serbest nitelik puanı. Altı nitelik (`sim/rpg.ts`: İrade, Beden, Zihin, Karizma, Sokak, Maske; 1–10) **yapılan işle** büyür: koşu, emanet, kürek, pazar → Beden; sohbet, ısmarlama, gönül → Karizma; banka, evrak, kitap → Zihin; yatakta uyku, vaktinde kira, alışkanlıktan uzak geçen gün, yemek pişirmek → İrade; racon kazandıran işler → Sokak; iz bırakmadan yapılan işler → Maske. Eğitim iki noktadan bağlanır: `talkChoose` (seçenekten bir sonuç çıktıysa) ve `serviceAct` (tezgâhta bir şey değiştiyse); koşu `playerTick`, sabah İrade `playerMinute`'ta. Her nitelik bir şeyi gerçekten değiştirir (`tireRate`, `charm`, `hook`, `crave`, `sleight`, `brawn`, `proofRate`, `noticeRate`, `coolRate`, `foundRate`, `payRate`, `wageRate`, `raconRate`). Seviye her atlayışta 1 yetenek puanı verir; ağaç 6 × 3 basamak (`PERKS`), basamak için nitelik 3/5/7. Çanta Bedene göre kilo taşır (`capacity`, `room`, `WEIGHT`); erzak evdeki dolaptadır, çantaya sayılmaz. Sahaf Nurettin (Sahaf Pasajı) kitap ve sırt çantası satar; kitap günde bir oturuş okunur. Arayüz: seviye rozeti (HUD), **K** tuşu ve alt çubukta "yetenek" düğmesi, Defter'de "Karakter" ve "Yetenekler" sekmeleri, çantada "Yük" ve "Bırak".
   - ~~**2. Zarlı diyalog**~~ — yapıldı (19 Aralık 2026). `sim/people/story.ts`: bir zar bir niteliği bir zorlukla sınar (`chanceOf`: nitelik zorluğa eşitse %50, her puan ±13, %5–%95). Şans **atılmadan önce** seçeneğin üstünde yazar (`🎲 Karizma 5 · %63`); zar dünyanın kendi rastgele akışından gelir, kayıt aynı şekilde yeniden oynar. Tutsa da tutmasa da nitelik öğrenir. Sıradan sohbette tanıdık herkese günde bir "gönlünü kazanmaya çalış" zarı.
   - ~~**3. Hikâye zincirleri**~~ — yapıldı. ADDICTED'ın beş kişisi Daramcık'a taşındı (`world/people.ts`): **Nuri Amca** (Çarşı Bakkalı'nın kurucusu; zincir market dükkânı istiyor), **Kaan** (motokurye, eski arkadaş; bırakamıyor), **Deniz** (Martı'da üst kat komşusu; fark eder), **Cemo** (gecenin iş adamı), **Hasan Abi** (nalbur; on bir yıldır temiz, perşembe toplantıları). Altıncısı mahallenin kendi insanı: **Sedat Reis** (kıraathanenin eski sözü geçeni). Her biri 2–3 sahnelik bir zincir taşır; sahneler `SCENES` içinde veridir (kim, kanca cümlesi, ne zaman, ne der, seçenekler). Oyuncunun `story` alanı her zincirin yerini, bekleme süresini, sonunu ve sahnelerin birbirine bıraktığı küçük sayaçları tutar; zincirler birbirine dokunur (Kaan'ı Hasan abiye götürmek Hasan'ın zincirini açar; Cemo'nun adamı olan Sedat Reis'in masasından kovulur; Kaan'ın borcu Cemo'ya gider). Sonlar `ENDINGS` içinde; mahalle sonları hatırlar (`remark` içindeki `nuriSaved`, `kaanDead` … satırları) ve hayat bitince son ekranda sıralanır (`epilogue`). Sırası gelenin başında sarı "!" (renderer), Defter'de **Hikâyeler** sekmesi. Kaan ölürse dünyadan çıkar (`storyMinute`).
   - ~~**4. Kavga sistemi**~~ — yapıldı. `sim/crime/fight.ts`: `World.fight` bir kavgayı tur tur tutar. Hamleler: yumruk, ağır vuruş, gard, kirli oyun (Sokak), silaha davranma, yatıştırma (Karizma), kaçma, soyguncuya parayı verme. Her hamlenin şansı düğmede yazar (`moveChance`). Sağlık 12'ye inince yere serilirsin (hastane); **bıçaklıya karşı ağır yaralıyken yenen son darbe hayatı bitirir** (`w.over`). "Darp" artık bir kavga başlatır (suç ilk darbede dosyaya girer); Cemo'yla hesaplaşma gerçek bir kavgadır ve hikâyenin sonunu kavga yazar. Gece 23:00–04:30 arası arka sokakta (ALLEY karosu), cebinde ₺150+ ile yalnız yürüyen oyuncunun önü kesilebilir (`fightMinute`; racon 40+ olana ya da yakında bekçi/polis varken olmaz; üç günde bir kereden fazla olmaz).
   - ~~**5. Yeni aktiviteler**~~ — yapıldı. **Değirmen Kıraathanesi** (`sim/play/leisure.ts`, `kahve` tezgâhı, kapısı 59.5, 9.5): çay + günün söylentisi (sırası gelen hikâyeye yönlendirir), tavla (günde 3 el, şans Zihin'e göre), okey (40 dk, kaynaşma). **Halı sahada gündüz idman** (`drill`, günde bir, Beden'i en hızlı büyüten şey). **Perşembe toplantısı** (muhtarlığın alt katı, 20:00–21:30; isteği azaltır, İradeyi büyütür; Hasan abi sponsor olursa yoksunluk hafifler).
   - ~~**6. Ölümle bitebilen son ve küfür ayarı**~~ — yapıldı. Ölüm yolları: aşırı doz (eskiden vardı; son ekranda 112 ve 115 YEDAM notu), bıçaklı soygun/kavga. Kaan'ın ölümü ekran dışında olur. **Sert dil** Mola menüsünde aç/kapa (`setHarsh`, `localStorage`'da `tariklab.social-engine.harsh`; varsayılan kapalı); açıkken yalnız Kaan, Cemo ve Sedat Reis'in bazı cümleleri küfürlü hâliyle gelir (`h(yumuşak, sert)`). İçerik sınırı testle korunur (`tests/story.test.ts`: hiçbir hikâye metni doz, kullanım yolu ya da bulma yeri söylemez).
   - ~~**7. Derinlik turu**~~ — yapıldı (20 Aralık 2026). Hikâyeler 24 sahne, her zincir en az üç sahne; yeni sonlar (`cirak`, `terazi`, `nalbur`, `vefa`, `dost`, `kitap`). Kavga sokakta çizilir (`brawlPose`; panel kenara çekilir). Tarayıcıda üretilen müzik: gündüz, gece ve kavga havası; Mola menüsünde ayrı düğme.
   - **Kayıt:** `SAVE_VERSION` 10. Sürüm 9 kayıtları açılır ve ileri taşınır (hikâyeler boş başlar, altı kişi mahalleye eklenir); 9'dan eskiler açılmaz.
   - **Testlerde not:** altı yeni sakin rastgele akışı değiştirdi; birkaç eski test belirli bir tohumun tesadüfüne dayanıyordu (tramvayda oyun başında zaten binmiş yolcu, yağmur başlamadan banka yürüyüp yağmurda oturan kişi, 03:30'da uyanık gece insanları). İlki testte, ikincisi simülasyonda düzeltildi (`startAct`: yağmurda varan kişi oturmaz), üçüncüsü için Kaan ile Cemo'nun yatış saatleri 01:45 ve 02:30 yapıldı.
