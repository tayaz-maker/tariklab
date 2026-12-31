/* ADDICTED — içerik: maddeler, argo sözlüğü, Ses konuşmaları, karakter diyalogları.
   Metinlerde {anahtar} maddeye göre doldurulur, [[kelime]] argo sözlüğüne bağlanır.
   Bu metinler doz, kullanım yöntemi ya da tedarik bilgisi içermez. */
(function (root) {
  'use strict';

  const MADDELER = {
    alkol: {
      sinif: 'depresan', bagim: 0.9, kat: 'yasal', yasal: true,
      ad: 'Alkol', kisa: 'içki', zor: 2,
      ac: 'Yasal, ucuz, her köşede. Kimse "bir tek"e laf etmez; ta ki her akşam olana kadar. Uzun süreli kullanımda yoksunluk tehlikeli olabilir.',
      ozellik: ['Maskelemesi kolay', 'Ucuz', 'Yoksunluk ağır'],
      yoks: [0.9, 1.15, 0.75, 0.3, 0.1], seyir: 'İlk saatlerde başlar, 2. ve 3. günde zirve yapar, çoğu 5–7 günde geçer. Birden kesmek nöbet yaptırabilir; doktorla bırakılır.',
      p: { fiyat: 0.45, tol: 1.0, yok: 1.25, sag: 1.05, gor: 0.85, tick: 0, kontrolluGor: 0.6, asiriDoz: 0 },
      dil: {
        sabahK: 'Kahvaltıdan önce bir duble. Titreme durdu; utanç durmadı.',
        ysg: ['Eller titriyor, terliyorsun, kalbin çarpıyor.', 'Titreme artıyor, uyku yok, her ses batıyor. En sert saatler bunlar.', 'En riskli gün: bilinç bulanıklaşabilir, olmayan şeyler görebilirsin. Böyle olursa 112.', 'Fırtına diniyor; geriye yorgunluk ve kaygı kalıyor.', 'Ellerin sakinledi. Uyku hâlâ bölük pörçük.'],
        mal: 'içki', stokEylem: "Tekel'e uğra", stokAc: 'Üç akşamlık şişe. Gece kapanmadan almaktan ucuz. Poşeti gören olabilir.',
        stokAl: '[[Tekel]]den üç şişe aldın, poşet çift kat.', gece: '[[Tekel]] kapanmadan son anda yetiştin',
        kulU: 'Önce bir tek, sonra şişenin dibi. [[Kafayı buldun]].', kulK: 'İki kadeh. "[[Demlenmek]] başka, sarhoşluk başka" dedin kendine.',
        hang: '[[Akşamdan kalma]]sın. Ağzın kuru, başın zonkluyor.', yoksun: 'Ellerin titriyor. Uyandığında aklına ilk gelen şişe.',
        kaanTeklif: 'meyhaneye çıkıyoruz, [[demleniyoruz]] 🍻', kaanMal: 'Rakıyı buzluğa koydum moruk, buz gibi 😏',
        satici: "Tekel'deki Rıza abi: \"Senin markadan geldi, bir tane ayırdım.\"", saticiAd: 'Rıza abi (Tekel)',
        yerAlt: 'Tekel ve meyhane', fis: ['Bir tek bir şey yapmaz.', 'Akşamcılık ayıp değil.', 'Muhabbet ediyorsun, içmiyorsun.'],
        ozelAd: 'Titreme', ozelAc: 'Uzun süre içip bırakınca yoksunluk sert gelir.',
      },
    },
    esrar: {
      sinif: 'kannabis', bagim: 0.7, kat: 'sokak',
      ad: 'Esrar', kisa: 'ot', zor: 1,
      ac: '"Doğal, zararsız" diye anlatılır. Bedene vurduğu daha yavaştır, ama kokusu ele verir ve sabahları seni uyuşturur.',
      ozellik: ['Sağlığa zararı yavaş', 'Kokusu ele verir', 'Sabah uyuşukluğu'],
      yoks: [0.3, 0.6, 0.65, 0.55, 0.45, 0.35, 0.2, 0.1], seyir: 'Bir iki günde başlar, 2–6. günlerde zirve yapar; uyku sorunu üç haftayı bulabilir.',
      p: { fiyat: 0.6, tol: 0.7, yok: 0.5, sag: 0.6, gor: 1.12, tick: -1, kontrolluGor: 0.9, asiriDoz: 0 },
      dil: {
        sabahK: 'Kahveyle birlikte yarım bir [[cigara]]. Gün biraz yumuşadı.',
        ysg: ['Huzursuzluk ve sinirlilik başladı.', 'Uyku zor geliyor; yatakta dönüp duruyorsun.', 'İştah yok, her şeye parlıyorsun.', 'Rüyalar çok canlı; ter içinde uyanıyorsun.', 'Gerginlik sürüyor ama araları açılıyor.', 'İştahın yavaş yavaş dönüyor.', 'Uyku toparlanıyor; rüyalar hâlâ çok canlı.', 'Belirtiler hafifliyor; uyku birkaç hafta daha nazlanabilir.'],
        mal: '[[ot]]', stokEylem: '[[Torbacı]]yla buluş', stokAc: 'Üç gecelik [[torba]]. Kokusu evin içine siner.',
        stokAl: 'Parkın arkasında [[torbacı]]dan bir [[torba]] aldın.', gece: '[[Torbacı]]yı aradın, köşede buluştunuz',
        kulU: 'Bir tane [[sardın]], sonra bir tane daha. [[Kafa]] ağır, tavan yavaşça dönüyor.', kulK: 'Yarım bir [[cigara]]. "Kokusu sabaha kalmaz" dedin. Kaldı.',
        hang: 'Kafan hâlâ bulanık; sabahki [[uyuşukluk]] geçmiyor.', yoksun: 'Uyku gelmiyor, her şey sinirine dokunuyor.',
        kaanTeklif: 'bizde [[sarıyoruz]], gel 🌿', kaanMal: '[[Mal]] süper geldi [[kanka]], böylesi görülmedi 😏',
        satici: '"[[Mal]] geldi. Eski yer, eski saat."', saticiAd: 'Bilinmeyen numara',
        yerAlt: 'Eski çevre', fis: ['Bir fırt. Rahatla.', 'Ot zaten doğal.', 'Herkes içiyor, sen mi abartacaksın?'],
        ozelAd: 'Uyuşukluk', ozelAc: 'Kullandığın gecenin sabahı bazen 1 enerji eksik başlarsın.',
      },
    },
    bonzai: {
      sinif: 'sentetik', bagim: 1.1, kat: 'sokak',
      ad: 'Bonzai', kisa: 'bonzai', zor: 4,
      ac: 'Ucuz ve her yerde. İçinde ne olduğunu kimse bilmez. Her paket bir kumar: bazen sadece [[kafa]], bazen acil servis.',
      ozellik: ['Çok ucuz', 'Sağlığa çok zararlı', 'Kötü kafa riski'],
      yoks: [0.9, 1.0, 0.65, 0.35, 0.2, 0.1], seyir: 'Saatler içinde başlayabilir ve esrarınkinden serttir; ağır belirtiler çoğunlukla bir haftada diner.',
      p: { fiyat: 0.35, tol: 1.1, yok: 0.9, sag: 1.3, gor: 1.1, tick: 1, kontrolluGor: 1, asiriDoz: 0.12 },
      dil: {
        sabahK: 'Sabah bir nefes. Gerginlik kesildi, yerine sis çöktü.',
        ysg: ['Kaygı, terleme, çarpıntı.', 'Uyku yok, bulantı, sinir; aynı anda hem üşüyor hem terliyorsun.', 'Kaygı dalga dalga geliyor; göğsün sıkışıyor.', 'Dalgalar seyreliyor; uyku hâlâ bölük pörçük.', 'Yavaş yavaş hafifliyor.', 'Kafan günler sonra ilk kez berrak.'],
        mal: '[[bonzai]]', stokEylem: '[[Torbacı]]yla buluş', stokAc: 'Bir paket [[jamaika]]. Ucuz. Fazla ucuz.',
        stokAl: 'Bir paket [[jamaika]] aldın. Üstünde ne yazdığını okumadın bile.', gece: 'Arka sokakta para uzattın, kimse kimsenin yüzüne bakmadı',
        kulU: 'İki nefes ve dünya kayboldu. Saatler sonra yerde uyandın.', kulK: 'Tek nefes. Yine de kalbin küt küt.',
        hang: 'Kafan boş, ağzın kum gibi. Dün geceden aklında bir şey yok.', yoksun: 'Kaygı dalga dalga geliyor, terliyorsun.',
        kaanTeklif: '[[bonzai]] var, [[kafa]] yapalım', kaanMal: 'Yeni [[sentetik]] geldi moruk, uçuruyor 😵',
        satici: '"[[Jamaika]] var. Ucuz."', saticiAd: 'Bilinmeyen numara',
        yerAlt: 'Eski çevre', fis: ['Ucuz zaten, ne kaybedersin?', 'Bir nefes. Sadece bir nefes.'],
        ozelAd: 'Kötü kafa', ozelAc: 'Her kullanımda küçük ama gerçek bir zehirlenme ihtimali var.',
      },
    },
    kokain: {
      sinif: 'uyarici', bagim: 1.1, kat: 'sokak',
      ad: 'Kokain', kisa: 'kar', zor: 3,
      ac: 'Toplantıların, gece hayatının, "başarılı" insanların maddesi. Seni keskin hissettirir, cüzdanını boşaltır, ertesi gün dünyayı griye boyar.',
      ozellik: ['Çok pahalı', 'Kendini güçlü sanırsın', 'Ertesi gün çöküş'],
      yoks: [1.1, 0.75, 0.5, 0.35, 0.25, 0.15, 0.1], seyir: 'Çöküş ilk gün en ağırdır, birkaç günde hafifler; istek dalgaları haftalarca gelebilir.',
      p: { fiyat: 1.55, tol: 1.05, yok: 0.7, sag: 0.85, gor: 0.8, tick: 1, kontrolluGor: 1, asiriDoz: 0.1 },
      dil: {
        sabahK: 'Evden çıkmadan biraz. Kendini keskin sandın.',
        ysg: ['Çöküş: bitkinlik, bir gün boyu uyku isteği.', 'Her şey gri; hiçbir şeyden zevk alamıyorsun.', 'Huzursuzluk ve yoğun istek dalgaları.', 'Enerjin biraz döndü; sinirlerin hâlâ açıkta.', 'Bir şarkı, bir mekân yetiyor: istek kapıda.', 'Uykun düzeliyor, keyif ağır ağır geliyor.', 'Beden toparlandı; istek haftalarca yoklayabilir.'],
        mal: '[[kar]]', stokEylem: 'Bağlantıyı ara', stokAc: 'Pahalı bir [[paket]]. Gece bulmaktan biraz ucuz.',
        stokAl: 'Bir bar tuvaletinde el sıkıştınız. Pahalı bir [[paket]].', gece: 'Bağlantıya yazdın, kapıya kadar geldi',
        kulU: 'Gece uzadı; konuştun, güldün, herkesi sevdin. Sabaha karşı kalbin hâlâ hızlı.', kulK: 'Biraz. Kendini keskin, hızlı hissettin.',
        hang: '[[Çöküş]]: her şey gri, hiçbir şeyin tadı yok.', yoksun: 'Enerjin yok, dünyanın rengi solmuş.',
        kaanTeklif: 'parti var, [[beyaz]] da var ❄️', kaanMal: '[[Kar]] yağdı [[kanka]] ❄️❄️',
        satici: '"Taze geldi. Bugün teslim."', saticiAd: 'Bilinmeyen numara',
        yerAlt: 'Gece hayatı', fis: ['Onunla daha hızlı, daha iyi olursun.', 'Bu toplantıyı onsuz nasıl atlatacaksın?'],
        ozelAd: 'Çöküş', ozelAc: 'Kullandığın gecenin sabahı mood düşer; o gün işte biraz daha verimli olursun.',
      },
    },
    eroin: {
      sinif: 'opioid', bagim: 1.35, kat: 'sokak',
      ad: 'Eroin', kisa: 'eroin', zor: 5,
      ac: 'Bedeni en hızlı esir alan madde. Tolerans çok hızlı yükselir, yoksunluk ([[kriz]]) acı verir. Ara verdikten sonra eski miktara dönmek ölümcül olabilir.',
      ozellik: ['Tolerans çok hızlı', 'Kriz çok ağır', 'Aşırı doz riski'],
      yoks: [0.7, 1.1, 0.85, 0.35, 0.15, 0.05], seyir: '8–24 saatte başlar, 2. ve 3. günde zirve yapar, 4–10 günde geçer. Tolerans hızla düşer: sonra eskisi kadar kullanmak öldürür.',
      p: { fiyat: 1.2, tol: 1.3, yok: 1.6, sag: 1.1, gor: 0.95, tick: 2, kontrolluGor: 1, asiriDoz: 0.4 },
      dil: {
        sabahK: '[[Kriz]]i kesmek için az aldın. Ağrı geçti; gün başlamadan teslim oldun.',
        ysg: ['Burun akıyor, esniyorsun, içinde bir huzursuzluk.', '[[Kriz]] başladı: kas ve kemik ağrısı, soğuk terleme, ishal.', 'Krizin zirvesi: uyku yok, mide kramp, tüylerin diken diken.', 'Ağrı azalıyor; bacakların hâlâ kurşun gibi.', 'Miden yemek tutuyor. Halsizlik sürüyor.', 'Kriz bitti; halsizlik ve istek haftalarca sürebilir.'],
        mal: '[[mal]]', stokEylem: 'Eski sokağa in', stokAc: 'Üç gecelik. Eski çevreye inmek her seferinde biraz daha zor.',
        stokAl: 'Eski sokaktaki tanıdıktan aldın. Ellerin titriyordu.', gece: 'Gecenin bir yarısı eski sokağa indin',
        kulU: 'Sıcak bir dalga, sonra hiçbir şey. Sessizlik.', kulK: 'Az aldın. "Sadece [[krize girmemek]] için."',
        hang: 'Gözler ağır, konuşmak bile zor.', yoksun: '[[Kriz]]: kemiklerin sızlıyor, burnun akıyor, uyku yok.',
        kaanTeklif: 'bir şey buldum, gel', kaanMal: 'Abi [[kriz]] fena geçti, bulmuşlar. Sana da ayırayım mı?',
        satici: '"Bulunuyor. Akşam."', saticiAd: 'Bilinmeyen numara',
        yerAlt: 'Eski çevre', fis: ['Krize girmeden önce…', 'Acıyı sadece ben dindiririm.'],
        ozelAd: 'Aşırı doz', ozelAc: 'Birkaç gece ara verdikten sonra "Kullan" seçersen hayati risk var.',
      },
    },
    buz: {
      sinif: 'uyarici', bagim: 1.25, kat: 'sokak',
      ad: 'Metamfetamin', kisa: 'buz', zor: 4,
      ac: 'Uykuyu, iştahı, korkuyu siler. Önce süper insan gibi hissettirir; sonra uykusuzluk, paranoya ve hızla eriyen bir beden.',
      ozellik: ['Ertesi gün +1 enerji', 'Sağlığa çok zararlı', 'Paranoya'],
      yoks: [1.0, 0.75, 0.55, 0.35, 0.25, 0.15, 0.1, 0.05], seyir: 'Çöküş ilk 24 saatte en ağırdır, bir haftada büyük ölçüde hafifler; keyifsizlik ve istek haftalarca sürebilir.',
      p: { fiyat: 0.95, tol: 1.15, yok: 1.0, sag: 1.2, gor: 1.05, tick: 1, kontrolluGor: 1, asiriDoz: 0.1 },
      dil: {
        sabahK: 'Sabah biraz. Gece zaten uyumamıştın; şimdi hiç uyumayacaksın.',
        ysg: ['Bitkinlik: bütün gün uyumak istiyorsun.', 'Derin bir boşluk; iştah patlaması.', 'Odaklanamıyorsun, ruh hali çok düşük.', 'Uyuyorsun, uyuyorsun, yine de yorgunsun.', 'Yavaş toparlanma; istek dalgalar hâlinde geliyor.', 'Konuşmalar yeniden anlam kazanıyor.', 'Renkler hâlâ soluk; ama yataktan kalktın.', 'Keyif ağır ağır dönüyor; haftalar sürebilir.'],
        mal: '[[buz]]', stokEylem: '[[Torbacı]]yla buluş', stokAc: 'Küçük bir paket [[kristal]]. Az görünüyor, değil.',
        stokAl: 'Küçük bir paket [[kristal]] aldın.', gece: '[[Torbacı]]ya yazdın, hemen cevap geldi',
        kulU: 'Saatlerce uyumadın. Evi üç kez temizledin, kafanda yüz plan.', kulK: 'Biraz. "Sadece bu geceyi çıkarmak için."',
        hang: 'Uykusuz bir gece daha. Gözlerin kum dolu, ama ayaktasın.', yoksun: 'Uyku, uyku, uyku… ve dipsiz bir boşluk.',
        kaanTeklif: '[[buz]] var, sabaha kadar ayaktayız', kaanMal: '[[Kristal]] geldi, saf 💎',
        satici: '"[[Buz]] var. Saf."', saticiAd: 'Bilinmeyen numara',
        yerAlt: 'Eski çevre', fis: ['Uyumana gerek yok.', 'Herkesten hızlısın onunla.'],
        ozelAd: 'Paranoya', ozelAc: 'Kullandığın gecenin sabahı +1 enerji ama sağlık kaybı; bazen herkesin bildiğini sanırsın.',
      },
    },
    ekstazi: {
      sinif: 'uyarici', bagim: 0.75, kat: 'sokak',
      ad: 'Ekstazi', kisa: 'hap', zor: 3,
      ac: 'Parti hapı. Birkaç saat herkesi seversin; iki gün sonra kimseyi sevemezsin. İçinde gerçekte ne olduğu çoğu zaman belli değildir.',
      ozellik: ['Hafta sonu tuzağı', 'Salı çöküşü', 'Aşırı ısınma riski'],
      yoks: [0.5, 0.95, 0.75, 0.45, 0.3, 0.15, 0.1], seyir: 'Bedenden çok ruh haline vurur: hüzün 2–4. günlerde en derindir, bir haftada hafifler.',
      p: { fiyat: 0.9, tol: 1.15, yok: 0.55, sag: 0.95, gor: 0.75, tick: 0, kontrolluGor: 0.8, asiriDoz: 0.06 },
      dil: {
        sabahK: 'Güne [[hap]]la başladın. Çenen kasıldı, gün parladı; öğlene kadar.',
        ysg: ['Boşluk ve isteksizlik; her şey tatsız.', 'Derin bir hüzün; sebepsiz ağlamaklısın.', 'Uyku dağınık, odak yok, sinirlisin.', 'Hüzün inceliyor; yorgunluk kalıyor.', 'Bir şakaya güldün. Fark ettin.', 'Uykun düzene giriyor.', 'Renkler yavaş yavaş geri geliyor.'],
        mal: '[[hap]]', stokEylem: '[[Torbacı]]yla buluş', stokAc: 'Bir avuç renkli [[hap]]. Üstündeki logo tanıdık, içi meçhul.',
        stokAl: 'Cemo avucuna renkli [[hap]]lar bıraktı: "Bunlar temiz, [[parti malı]]."', gece: 'Eski ekibin bildiği bir adrese uğradın',
        kulU: 'Müzik derine işledi, çenen kasıldı, herkese sarılmak istedin.', kulK: 'Az. "Sadece dans etmek için" dedin.',
        hang: 'Gözlerin kum dolu, çenen ağrıyor. İçinde koca bir boşluk var.', yoksun: 'Her şey gri. Geçen haftaki o mutluluk başkasınınmış gibi.',
        kaanTeklif: '[[parti]] var, [[hap]] da var 💊🎶', kaanMal: 'Bu sefer pembe [[hap]]lar geldi [[kanka]], uçuruyor 🦋',
        satici: '"Hafta sonu için [[parti malı]] ayırdım. Haber ver."', saticiAd: 'Cemo',
        yerAlt: 'Parti ve kulüp', fis: ['Hafta sonu herkes yapıyor.', 'Sadece bir gecelik.', 'Kimseye zararın yok, sadece mutlu oluyorsun.'],
        ozelAd: 'Salı çöküşü', ozelAc: 'Kullandığın geceden iki gün sonra mood sert düşer; hafta sonları istek artar.',
      },
    },
    ketamin: {
      sinif: 'dissosiyatif', bagim: 0.8, kat: 'sokak',
      ad: 'Ketamin', kisa: 'keta', zor: 3,
      ac: 'Sokakta "at bayıltıcısı" diye bilinir. Bedenden kopar, dünyayı bir camın arkasından izlersin. Sık kullanım mesaneyi ve hafızayı sessizce kemirir.',
      ozellik: ['Kopma hâli', 'K-deliği riski', 'Mesane hasarı'],
      yoks: [0.8, 0.95, 0.65, 0.4, 0.25, 0.15], seyir: 'Daha çok ruhsaldır: istek, kaygı, uykusuzluk. İlk günlerde en ağırdır, bir iki haftada diner.',
      p: { fiyat: 0.85, tol: 1.25, yok: 0.6, sag: 1.0, gor: 0.9, tick: 0, kontrolluGor: 0.8, asiriDoz: 0.05 },
      dil: {
        sabahK: 'Sabah biraz [[keta]]. Dünya uzaklaştı; sorunlar da.',
        ysg: ['Huzursuzluk, gerginlik, uykusuzluk.', 'Moral dibe vuruyor; kopukluk hissi sürüyor.', 'İstek dalga dalga geliyor.', 'Ellerindeki titreme geçti; can sıkıntısı kaldı.', 'Bir filmi baştan sona izleyebildin.', 'Zihin yavaş yavaş berraklaşıyor.'],
        mal: '[[keta]]', stokEylem: '[[Torbacı]]yla buluş', stokAc: 'Küçük bir [[torba]] beyaz kristal toz. Etiketi yok.',
        stokAl: 'Cemo bir [[torba]] [[keta]] uzattı: "Dikkat et, [[K-deliği]]ne düşen dönmüyor."', gece: 'Eski ekipten birinin evine uğradın',
        kulU: 'Bedenin uzaklaştı. Tavan bir okyanus oldu; sen dibinde. Saatler mi geçti, dakikalar mı?', kulK: 'Az bir [[keta]]. Müzik ağırlaştı, sen hafifledin.',
        hang: 'Dün geceden geriye yamuk parçalar kaldı. Karnının altında tuhaf bir sızı.', yoksun: 'Dünya fazla gerçek, fazla yüksek sesli.',
        kaanTeklif: 'bizde [[keta]] var, gel kopalım 🌀', kaanMal: 'Bu [[keta]] başka [[kanka]], uzaya gidiyorsun 🛸',
        satici: '"Özel bir şey geldi. Az ama temiz."', saticiAd: 'Cemo',
        yerAlt: 'Ev partileri', fis: ['Biraz uzaklaşmak sana iyi gelir.', 'Sadece bir saatlik tatil.', 'Hiçbir şey hissetmemek ne güzel.'],
        ozelAd: 'K-deliği', ozelAc: 'Ağır kullanımda bazen saatlerce kopar, düşer, eşya kaybedersin. Uzun vadede mesane hasarı.',
      },
    },
    xanax: {
      sinif: 'depresan', bagim: 1.05, kat: 'recete',
      ad: 'Xanax', kisa: 'zanax', zor: 4,
      ac: '[[Yeşil reçete]]li sakinleştirici. "Doktor yazdı" diye başlar. Kaygıyı siler, hafızayı da. Uzun kullanımdan sonra birden bırakmak tehlikelidir; alkolle birlikte nefesi keser.',
      ozellik: ['Hafıza boşlukları', 'Ani bırakmada nöbet', 'Alkolle ölümcül'],
      yoks: [0.55, 0.75, 0.65, 0.45, 0.3, 0.2, 0.15, 0.1, 0.05], seyir: '1–4 günde başlar, ilk iki haftada zirve yapar, haftalarca sürebilir. Birden kesmek nöbet yaptırabilir; doktorla, azaltarak bırakılır.',
      p: { fiyat: 0.55, tol: 1.2, yok: 1.35, sag: 0.8, gor: 0.55, tick: 1, kontrolluGor: 0.5, asiriDoz: 0.08 },
      dil: {
        sabahK: 'Kahvaltıdan önce [[zanax]]. Kalp çarpıntısı durdu. Sen de durdun.',
        ysg: ['Kaygı geri geldi, iki katı. Eller titriyor.', 'Uyku yok, kalp çarpıyor, ışık batıyor.', 'En riskli günler: kas seğirmesi, garip bir sersemlik. Nöbet olursa 112.', 'Kaygı hâlâ kapıda; sesler fazla yüksek.', 'Biraz uyudun. Rüya bile gördün.', 'Kaygı dalgalar hâlinde; araları açılıyor.', 'Işık artık batmıyor.', 'Dalga küçük ama bitmiş değil.', 'Kaygı bir süre daha yoklar. Bu ilaç haftalar içinde, azaltarak ve doktorla bırakılır.'],
        mal: '[[zanax]]', stokEylem: 'Cemo\'nun "eczacısı"yla buluş', stokAc: 'Reçetesiz bir kutu. Ambalajı tanıdık, sahibi meçhul.',
        stokAl: 'Bir şeritte on tablet. "Yeşil reçeteliden," dedi adam, "orijinal."', gece: 'Cemo\'nun tanıdığı "eczacı"ya uğradın',
        kulU: 'Kaygı silindi; yerine ağır, yumuşak bir sis çöktü. Gecenin sonu yok.', kulK: 'Az. "Sadece uyumak için."',
        hang: 'Dün gecenin yarısı yok. Ağzın kuru, kafan pamuk.', yoksun: 'Kalbin göğsünden çıkacak gibi, her ses irkiltiyor.',
        kaanTeklif: 'bende [[zanax]] var, sakinleşelim 😶‍🌫️', kaanMal: 'Annemin ilaçlarından buldum [[kanka]], [[yeşil reçete]] 😬',
        satici: '"Kutular geldi. Reçeteye gerek yok."', saticiAd: 'Eczacı(!)',
        yerAlt: 'Reçete ve sokak', fis: ['Doktor ilacı bu, uyuşturucu değil.', 'Sadece sakinleşmen lazım.', 'Kaygıyla nasıl yaşayacaksın?'],
        ozelAd: 'Hafıza boşluğu', ozelAc: 'Ağır kullanımda ertesi sabah dün geceyi hatırlamazsın. Uzun kullanımdan sonra birden bırakmak nöbete yol açabilir.',
      },
    },
    lirika: {
      sinif: 'depresan', bagim: 0.9, kat: 'recete',
      ad: 'Lirika', kisa: 'lirika', zor: 3,
      ac: 'Sinir ağrısı ilacı. Sokakta ucuz, "masum" sanılır. Alkolle ya da afyon türevleriyle birleşince nefesi keser.',
      ozellik: ['Ucuz, "masum" sanılır', 'Baş dönmesi', 'Karışımda tehlikeli'],
      yoks: [0.6, 0.9, 0.7, 0.45, 0.3, 0.15, 0.1], seyir: 'Birkaç günde başlar, bir haftayı bulabilir. Uzun süre kullanıldıysa birden kesmek nöbet yaptırabilir; doktorla, azaltarak bırakılır.',
      p: { fiyat: 0.4, tol: 1.1, yok: 1.0, sag: 0.85, gor: 0.6, tick: 1, kontrolluGor: 0.5, asiriDoz: 0.04 },
      dil: {
        sabahK: 'Güne [[kapsül]]le başladın. Gerginlik gevşedi, adımların yumuşadı.',
        ysg: ['Kaygı, terleme, uykusuzluk.', 'Sinirlilik, bulantı, baş ağrısı.', 'Huzursuz bacaklar, kesik kesik uyku.', 'Baş ağrısı geçti; iç sıkıntısı duruyor.', 'İlk kez kesintisiz dört saat uyudun.', 'Sinirlerin yatışıyor.', 'Yavaş yavaş hafifliyor.'],
        mal: '[[kapsül]]', stokEylem: '[[Torbacı]]yla buluş', stokAc: 'Bir kutu mor-beyaz [[kapsül]]. Fiyatı bir paket sigara kadar.',
        stokAl: 'Cemo bir kutu [[lirika]] attı cebine: "Bundan bir şey olmaz, ilaç bu."', gece: 'Arka sokakta bir şerit el değiştirdi',
        kulU: 'Sarhoşluk gibi ama değil; ayakların yere basmıyor, sözler ağzında yuvarlanıyor.', kulK: 'Az. "Ağrı için."',
        hang: 'Başın dönüyor, gözlerin bulanık. Merdivenleri sayarak indin.', yoksun: 'İçinde bir şey kaşınıyor gibi; huzur yok.',
        kaanTeklif: '[[lirika]] var, gel takılalım 😵‍💫', kaanMal: 'Ucuz [[kafa]] [[kanka]], [[lirika]] 💊',
        satici: '"[[Lirika]] var, kutu kutu."', saticiAd: 'Cemo',
        yerAlt: 'Mahalle ve sokak', fis: ['İlaç bu, uyuşturucu değil.', 'Doktorlar bile yazıyor.', 'Bundan bir şey olmaz.'],
        ozelAd: 'Masum maske', ozelAc: 'Ucuz ve "ilaç" diye hafife alınır. Alkol ya da afyon türeviyle karışım nefesi keser.',
      },
    },
    bahis: {
      sinif: 'davranis', bagim: 0.95, kat: 'davranis', yasal: true,
      ad: 'Bahis', kisa: 'kupon', zor: 3,
      ac: 'Cebinde, telefonunda, gece üçte bile açık. "Bu sefer tutacak." Bedeni değil cüzdanı, evi ve güveni yakar. Kaybı kovaladıkça dibe çeker.',
      ozellik: ['Bedene değil cebe vurur', 'Kayıp kovalama', 'Görünmez bağımlılık'],
      yoks: [0.85, 0.85, 0.6, 0.4, 0.25, 0.15, 0.1], seyir: 'Madde yok ama yoksunluk var: huzursuzluk, sinir, uykusuzluk. İlk günlerde en ağırdır, birkaç haftada diner.',
      p: { fiyat: 1.75, tol: 1.25, yok: 0.55, sag: 0.25, gor: 0.55, tick: 1, kontrolluGor: 0.45, asiriDoz: 0 },
      dil: {
        sabahK: 'Gözünü açar açmaz Asya liginden bir [[canlı bahis]]. Kalbin, kahveden önce uyandı.',
        ysg: ['Huzursuzluk; telefon elinden düşmüyor.', 'Sinirlisin, kimseyle konuşmak istemiyorsun.', 'Maç saatlerinde içini bir şey kemiriyor.', 'Canın sıkılıyor; akşamlar çok uzun.', 'Bir maçı kupon olmadan izledin. Tuhaftı.', 'Skorlara bakmadığın bir saat geçti.', 'Kafan biraz boşaldı; maç sesleri uzaktan geliyor.'],
        mal: '[[bakiye]]', stokEylem: 'Bakiye yükle', stokAc: 'Üç kuponluk bakiye.',
        stokAl: 'Hesaba yükledin; ekranda "%100 yatırım [[bonus]]u" parladı.', gece: '[[Kaçak site]]ye yatırım yaptın, [[kombine]] kurdun',
        kulU: 'Bir [[kombine]], sonra [[canlı bahis]], sonra bir tane daha. Gece üçte bilmediğin bir ligde [[korner]] sayıyordun.', kulK: 'Tek maç, küçük kupon. "Maç daha zevkli oluyor."',
        hang: 'Gece dörde kadar ekran. Gözlerin kan çanağı, kalbin hâlâ dakika sayıyor.', yoksun: 'Maç yayınlarına bakamıyorsun; bakmadan da duramıyorsun.',
        kaanTeklif: 'derbi var, [[kupon]] yapalım mı ⚽💸', kaanMal: 'Bende [[vip grup]] var [[kanka]], [[şike]] maç bilgisi 🤫',
        satici: '"[[Deneme bonusu]] tanımlandı, hemen kullan! 🎁"', saticiAd: 'Bahis sitesi',
        yerAlt: 'Telefon ve iddaa bayii', fis: ['Bu sefer tutacak.', 'Kaybettiğini geri alman lazım.', 'Sen futbolu biliyorsun, onlar bilmiyor.'],
        ozelAd: 'Kayıp kovalama', ozelAc: 'Kaybettiğin her gece ertesi akşam isteği büyütür. Para eksiye düşerse kart faizi ve icra başlar.',
      },
    },
    // Sorun izlemek değil, bırakamamak: hiçbir sahne anlatılmaz, yalnız uykuya, dikkate ve yakınlığa ne yaptığı görünür.
    // Dayanak: DSÖ ICD-11 6C72, zorlantılı cinsel davranış bozukluğu (dürtü denetimi başlığı altında; yalnız ahlaki rahatsızlık tanı için yetmez).
    porno: {
      sinif: 'davranis', bagim: 0.85, kat: 'davranis', yasal: true,
      ad: 'Porno', kisa: 'ekran', zor: 3,
      ac: 'Bedava, gizli, bir dokunuş ötede. "Sadece on dakika." Sorun izlemek değil; bırakamamak. Uykuyu, dikkati, yanındaki insanı yavaş yavaş siler.',
      ozellik: ['Kimse fark etmez', 'Uykuyu yer', 'Yakınlığı soğutur'],
      yoks: [0.5, 0.75, 0.65, 0.5, 0.4, 0.25, 0.15], seyir: 'Bedende nöbet yapmaz, herkeste aynı görülmez. İlk hafta huzursuzluk, sinir, uykusuzluk ve can sıkıntısı öne çıkabilir; sonra seyrekleşen dalgalarla gelir.',
      p: { fiyat: 0.25, tol: 1.3, yok: 0.55, sag: 0.2, gor: 0.5, tick: 1, kontrolluGor: 0.35, asiriDoz: 0 },
      dil: {
        sabahK: 'Gözünü açmadan elin telefona gitti. On dakika dedin; servise yetişemedin.',
        ysg: ['Huzursuzluk. Elin sürekli cebinde, telefon cebinde değil.', 'Sinirlisin; uykuya dalamıyorsun, sessizlik fazla sesli.', 'Can sıkıntısı duvar gibi. Boş kalan her dakika oraya çağırıyor.', 'Aklın dağınık, ama bir cümleyi sonuna kadar okudun.', 'Bir dalga geldi, yirmi dakika sürdü, geçti.', 'Altı saat uyudun. Rüyanı hatırlıyorsun.', 'Biri seninle konuşurken gözünün içine baktın.'],
        mal: 'eski telefon', stokEylem: 'Üyelik al', stokAc: 'Üç gecelik üyelik.',
        stokAl: 'Üyelik açıldı.', gece: 'Bir siteye üye oldun, faturada adı "dijital hizmet"',
        kulU: '[[Gizli sekme]], sonra bir tane daha, sonra bir tane daha. Aradığını bulamadın; saat dört oldu.', kulK: 'On dakika. Sonra telefonu ters çevirdin. "Bak, bırakabiliyorum."',
        hang: 'Üç saat uyku. Gözlerin kum dolu, kafan pamuk. Aynada kendine uzun bakamadın.', yoksun: 'Telefon masada, ekranı kapalı. Yine de ona bakıyorsun.',
        kaanTeklif: 'evde tek kalma [[moruk]], gel bizde takılalım 🥱', kaanMal: 'Bizim grupta ne ararsan var [[kanka]], ekleyim mi 👀',
        satici: '"Geri döndün! Senin için seçtiklerimiz hazır."', saticiAd: 'Öneri algoritması',
        yerAlt: 'Telefon, gece, kapalı kapı', fis: ['Sadece on dakika.', 'Kimseye zararın yok ki.', 'Uykun kaçtı zaten; bari kafan dağılsın.'],
        ozelAd: 'Tırmanış', ozelAc: 'Dün yeten bugün yetmez: her uzun gece bir öncekinden uykusuz geçer, yanındakiyle arana mesafe girer. Üç temiz gece tırmanışı sıfırlar.',
        hekimSoru: '"Sizi bu kadar yoran bir şey var mı? Gece kaçta uyuyorsunuz, ekranı kaçta kapatıyorsunuz?"',
        poliAc: 'Davranışsal bağımlılık polikliniği: psikiyatrist, haftalık terapi ve uyku planı. Bütün günü alır: güne bununla başlamalısın. 5 gün yoksunluk çok hafifler. 10 günde bir.',
        poli: 'Polikliniğe gittin. Cümleyi üç kere kurdun, dördüncüde çıktı. Doktor şaşırmadı: "Zorlantılı cinsel davranış; Dünya Sağlık Örgütü\'nün listesinde yeri var. Ahlak meselesi değil, denetim meselesi. Utanılacak bir şey değil." Haftalık terapi yazdı, işe uykudan başladı.',
        sabahUyari: 'Güne ekranla başlamak, denetimin elden gittiğinin en net işaretlerinden biri.',
        dipMetin: ['Gözlerini hastane tavanına açtın. Kaç gece uyumadığını sordular, sayamadın; metroda ayakta uyuyup düşmüşsün.', 'Ekran bedeni değil, bedeni ayakta tutan her şeyi yedi: uykuyu, yemeği, insanları.', 'Burası dip. İnsanlar dipten de dönüyor.'],
        maskeMetin: ['Otuz gün. İş yerinde parlıyorsun; göz altların için "ekran işi" diyorsun, yalan da sayılmaz.', 'Sadece sen biliyorsun: aynı şey için her hafta bir saat daha gidiyor, bir insan daha uzaklaşıyor.', 'Maske kusursuz. Yüzü olan herkes senden biraz uzakta.'],
      },
    },
  };

  /* ---------- Karışım etkileşimleri (sınıf bazlı, nitel; doz bilgisi yok) ---------- */
  const BASKILAYICI = ['depresan', 'opioid'];
  function etkilesim(a, b) {
    const A = MADDELER[a].sinif, B = MADDELER[b].sinif;
    const has = (x) => A === x || B === x;
    const bask = (x) => BASKILAYICI.includes(x);
    if ((a === 'porno' && b === 'bahis') || (a === 'bahis' && b === 'porno')) return { ad: 'İki ekran', uyari: 'Bir sekmede kupon, öbüründe kaçış. Gece ikisine de yetmez, uykuya hiç kalmaz.', saglik: -1, mood: -3 };
    if (a === 'porno' || b === 'porno') return { ad: 'Kafayla ekran', uyari: 'Madde muhakemeyi düşürür: gece uzar, sabah ağırlaşır, utanç büyür.', saglik: -1, mood: -3 };
    if (has('davranis')) return { ad: 'Kafayla kupon', uyari: 'Madde muhakemeyi düşürür: kupon büyür, kayıp derinleşir.', saglik: -1, mood: -2 };
    if (has('dissosiyatif') && (bask(A) || bask(B))) return { ad: 'Bilinç kaybı', uyari: 'Ketamin baskılayıcılarla birleşince bilinç kapanır; kusma ve nefes durması riski.', saglik: -7, mood: -2, asiriDoz: 0.12 };
    if (has('dissosiyatif') && has('uyarici')) return { ad: 'Kafa karışıklığı ve kalp yükü', uyari: 'Uyarıcı kopukluğu maskeler, kalp zorlanır.', saglik: -6, mood: -3, kalp: 0.06 };
    if (has('dissosiyatif')) return { ad: 'Derin kopukluk', uyari: 'Gerçeklikten kopma derinleşir; panik ve düşme riski.', saglik: -4, mood: -6 };
    if (has('sentetik')) return { ad: 'Tahmin edilemez karışım', uyari: 'Bonzainin içeriği belirsiz; neyle karışınca ne yapacağını kimse bilmez.', saglik: -6, mood: -3, kotuKafa: 0.2 };
    if (bask(A) && bask(B)) return { ad: 'Solunum baskılanması', uyari: 'İki baskılayıcı birlikte nefesi yavaşlatır. Aşırı doz riski katlanır.', saglik: -5, mood: 0, asiriDoz: 0.16 };
    if ((A === 'uyarici' && bask(B)) || (B === 'uyarici' && bask(A))) return { ad: 'Maskelenme ve kalp yükü', uyari: 'Uyarıcı, baskılayıcının etkisini gizler; fark etmeden fazlası alınır. Kalbe ağır yük biner.', saglik: -6, mood: 2, asiriDoz: 0.07 };
    if (A === 'uyarici' && B === 'uyarici') return { ad: 'Aşırı uyarılma', uyari: 'İki uyarıcı birlikte nabzı ve vücut ısısını tehlikeli biçimde yükseltir.', saglik: -8, mood: 0, kalp: 0.1 };
    if (has('kannabis') && has('uyarici')) return { ad: 'Kaygı ve paranoya', uyari: 'Kaygı ve paranoya katlanır; kalp hızlanır.', saglik: -3, mood: -8 };
    if (has('kannabis') && has('depresan')) return { ad: 'Kötü kafa', uyari: 'Alkolle birlikte baş dönmesi, bulantı, bayılma.', saglik: -3, mood: -6 };
    if (has('kannabis') && has('opioid')) return { ad: 'Derin sedasyon', uyari: 'Uyuşukluk derinleşir; bilinç bulanır.', saglik: -4, mood: -2, asiriDoz: 0.04 };
    return { ad: 'Karışım', uyari: 'İki maddenin yükü birden.', saglik: -6, mood: 0 };
  }
  const ayniAile = (a, b) => MADDELER[a].sinif === MADDELER[b].sinif || (BASKILAYICI.includes(MADDELER[a].sinif) && BASKILAYICI.includes(MADDELER[b].sinif));

  const SOZLUK = {
    'tekel': 'Alkol ve sigara satan bayi; gece geç saate kadar açık dükkân.',
    'kafayı buldun': 'Sarhoş olmak, "kafayı bulmak".',
    'demlenmek': 'Yavaş yavaş, sohbet ederek içmek.',
    'demleniyoruz': '"Demlenmek": yavaş yavaş, sohbet ederek içmek.',
    'akşamdan kalma': 'Gece içilen alkolün ertesi sabahki baş ağrısı ve bulantısı.',
    'ot': 'Esrarın sokak adı.',
    'torbacı': 'Sokak satıcısı; küçük miktarda madde satan kişi.',
    'torba': 'Küçük paket madde.',
    'sardın': '"Sarmak": esrarlı sigara hazırlamak.',
    'sarıyoruz': '"Sarmak": esrarlı sigara hazırlamak.',
    'cigara': 'Esrarlı sigara.',
    'kafa': 'Maddenin etkisi altında olma hâli.',
    'mal': 'Uyuşturucu madde için kullanılan argo.',
    'uyuşukluk': 'Esrar sonrası halsizlik, isteksizlik, odaklanamama.',
    'bonzai': 'Sentetik kannabinoid. İçeriği belirsizdir; ağır zehirlenme ve ölümlerle bilinir.',
    'jamaika': 'Bonzai gibi sentetik karışımların piyasa adlarından biri.',
    'sentetik': 'Laboratuvarda üretilmiş, içeriği belirsiz uyuşturucu.',
    'kar': 'Kokainin argo adlarından biri.',
    'beyaz': 'Kokain için kullanılan argo.',
    'paket': 'Satılan küçük madde paketi.',
    'çöküş': 'Uyarıcı maddenin etkisi geçince gelen yorgunluk ve çöküntü.',
    'kriz': 'Yoksunluk. Madde alınmayınca başlayan ağrılı dönem.',
    'krize girmemek': '"Kriz": yoksunluk. Krize girmemek için kullanmak, bağımlılığın ileri aşamasıdır.',
    'buz': 'Metamfetaminin sokak adı.',
    'kristal': 'Metamfetamin için kullanılan argo.',
    'kanka': 'Yakın arkadaş.',
    'moruk': 'Arkadaşa samimi hitap.',
    'ayık': 'Madde etkisinde olmayan; bırakmış kişi.',
    'kaydın': '"Kaymak": bıraktıktan sonra yeniden kullanmak. Tıptaki adı nüks.',
    'nüks': 'Bıraktıktan sonra yeniden başlama. İyileşmenin sık görülen bir parçasıdır, son değildir.',
    'dibe vurmak': 'Bağımlılığın getirdiği en kötü nokta.',
    'temiz': 'Madde kullanmadan geçen süre: "on gündür temizim".',
    'tetik': 'İsteği tetikleyen yer, kişi, koku ya da duygu.',
    'işlevsel bağımlı': 'Bağımlılığına rağmen işini, düzenini sürdüren, dışarıdan "iyi" görünen kişi.',
    'karışım': 'Birden fazla maddeyi aynı anda kullanmak. Aşırı doz vakalarında çok sık görülür; etkiler toplanmaz, katlanabilir.',
    'ikame': 'Bırakılan maddenin yerini başka bir maddenin alması.',
    'amatem': 'Alkol ve Madde Bağımlılığı Tedavi ve Eğitim Merkezi; devlet hastanelerindeki tedavi birimi.',
    'detoks': 'Tıbbi gözetim altında maddenin vücuttan atılması ve yoksunluğun yönetilmesi.',
    'sponsor': 'AA/NA gruplarında, uzun süredir temiz olan ve yeni gelene destek olan kişi.',
    'halt': 'Aç, öfkeli, yalnız, yorgun. Kaymaların çoğu bu dört hâlden birinde gelir; tedavide ilk öğretilen şeylerden biri.',
    'denetimli serbestlik': 'Ceza yerine toplum içinde takip: düzenli kontrol, tedavi ve test yükümlülükleri.',
    'veresiye': 'Sonra ödenmek üzere alınan mal. Torbacıya borç, en tehlikeli borçtur.',
    'aa': 'Adsız Alkolikler: alkol bağımlıları için kendi kendine yardım grupları.',
    'na': 'Narkotik Anonim: madde bağımlıları için kendi kendine yardım grupları.',
  };

  /* ---------- Akşam: Ses ile iki tur konuşma ---------- */
  const SES_TUR1 = [
    { id: 'cevap', ad: 'Cevabını ver', kosulCevap: true, istek: -6, q: 2, ses: ['…Bunu nereden öğrendin?', 'Ezberlemişsin. Peki inanıyor musun?', 'Sesin titredi ama.'] },
    { id: 'hayir', ad: '"Hayır. Bu gece değil."', istek: -2, q: 1, ses: ['Bu gece değilse ne zaman?', 'Dün de böyle demiştin.', 'Hayır mı? Emin misin?'] },
    { id: 'belki', ad: '"Belki biraz…"', istek: 4, q: -1, ses: ['İşte. Biraz. Kimse anlamaz.', 'Aferin. Biraz, o kadar.', 'Ben de onu diyorum.'] },
    { id: 'sus', ad: '"Sus."', istek: 0, q: 0, sans: true, ses: ['Beni susturamazsın. Ben sensin.', '…', 'Sustum. Ama buradayım.'] },
  ];
  const SES_TUR2 = [
    { id: 'direnc', ad: '"İkna edemezsin."', istek: -3, q: 1, ses: ['Göreceğiz. Gece yarısı daha gelmedi.', 'Gece uzun. Sen yorgunsan ben rahatlarım.'] },
    { id: 'ara', ad: 'Birini ara', istek: 0, q: 0, ara: true, ses: [] },
    { id: 'nefes', ad: 'Derin nefes al, saydır', istek: -2, q: 1, ses: ['Nefes almak bir şey değiştirmez.', 'On saydın. Ben hâlâ buradayım.'] },
    { id: 'tamam', ad: '"Tamam, kazandın."', istek: 5, q: -2, ses: ['Biliyordum. Sen de biliyordun, o yüzden sustun.', 'Hep kazanırım demem. Sen her seferinde aynı cümleyle gelirsin.'] },
  ];

  /* ---------- Karakter konuşmaları (bağlama göre dallanan) ---------- */
  // etki: { istek, mood, saglik, bag, suphe, yalan, itiraf, kaanSoz } — bag/suphe/yalan/itiraf konuşulan kişiye uygulanır.
  function diyalog(s, kisi) {
    const c = s.kisiler[kisi];
    const kul = s.dunKullandi;
    const seri = s.seri;
    const bg = (s.gun - 1) % 7, isten = s.isVar && bg >= 1 && bg <= 5; // dün iş günü müydü?
    if (kisi === 'partner') {
      if (!c.biliyor && kul && c.suphe >= 25) return [
        { id: 'a', soz: 'Dün gece neredeydin? Saat üçte geldin. Gözlerin hâlâ bir tuhaf.', sec: [
          { ad: isten ? '"Ofisten çıktık, biraz oturduk."' : '"Arkadaşlarla oturduk biraz."', puan: 0, etki: { yalan: 1, suphe: -6 }, git: 'b' },
          { ad: '"Kötüydüm. Konuşmamız lazım."', puan: 2, git: 'c' },
          { ad: '"Sorgulama beni."', puan: -1, etki: { bag: -5, suphe: 6 }, cevap: 'Deniz sustu. Tabakları sert bir sesle lavaboya bıraktı.' },
        ] },
        { id: 'b', soz: isten ? 'Hep aynı ofis, hep aynı "biraz". Bana dürüst ol.' : 'Hep aynı arkadaşlar, hep aynı "biraz". Bana dürüst ol.', sec: [
          { ad: '"Uykusuzum, o kadar."', puan: 0, etki: { yalan: 1, suphe: -2 }, cevap: '"Peki." İnanmadığını ikiniz de biliyorsunuz.' },
          { ad: '"Tamam… biraz fazla kaçırdım."', puan: 1, etki: { suphe: 4, bag: 2 }, cevap: '"Bu ilk değil ama, değil mi?"' },
        ] },
        { id: 'c', soz: 'Dinliyorum. Ne oluyor?', sec: [
          { ad: '"{M} kullanıyorum. Bırakmak istiyorum."', puan: 2, etki: { itiraf: 1, istek: -4 }, cevap: 'Deniz uzun süre bir şey demedi. Sonra elini tuttu.' },
          { ad: '"…Boşver. Sonra."', puan: 0, etki: { suphe: 5 }, cevap: '"Ne zaman \'sonra\'?"' },
        ] },
      ];
      if (c.biliyor && seri >= 1) return [
        { id: 'a', soz: 'Kaç gün oldu?', sec: [
          { ad: `"${seri} gün. Zor ama gidiyor."`, puan: 2, etki: { bag: 3, istek: -4 }, git: 'b' },
          { ad: '"Sayma şunu."', puan: 0, etki: { bag: -2 }, cevap: '"Tamam, saymıyorum. Ama ben buradayım."' },
        ] },
        { id: 'b', soz: 'Gurur duyuyorum. Bugün zor bir an oldu mu?', sec: [
          { ad: '"Öğlen bir an… geçti."', puan: 1, etki: { istek: -3 }, cevap: '"Geçti işte. Hep geçiyor."' },
          { ad: '"Sen yanımdayken daha kolay."', puan: 2, etki: { bag: 3, mood: 3 }, cevap: 'Deniz gülümsedi, bir şey demedi. Elini elinin üstüne koydu.' },
        ] },
      ];
      if (c.biliyor && kul) return [
        { id: 'a', soz: 'Yine mi?', sec: [
          { ad: '"Bırakacağım. Söz."', puan: 0, etki: { bag: -2 }, cevap: '"Kaçıncı söz bu?"' },
          { ad: '"Yardım lazım. Yalnız yapamıyorum."', puan: 2, etki: { istek: -6, bag: 4 }, cevap: '"Yarın gruba birlikte gidelim."' },
          { ad: '"Karışma."', puan: -1, etki: { bag: -8 }, cevap: 'Kapı kapandı.' },
        ] },
      ];
      return [
        { id: 'a', soz: 'Bugün nasıldı?', sec: [
          { ad: '"Sen anlat, seninki nasıldı?"', puan: 2, etki: { bag: 3 }, git: 'b' },
          { ad: '"Yorgunum."', puan: 0, cevap: '"Ben de." Sessizce yemek yediniz.' },
          { ad: 'Bir şaka patlat', puan: 1, etki: { mood: 3 }, cevap: 'Deniz kahkahayı bastı. "Salaksın."' },
        ] },
        { id: 'b', soz: 'Galerici yine sinir etti. Ama boşver… Bir ara bir yere kaçalım mı?', sec: [
          { ad: '"Kaçalım. Deniz kenarı."', puan: 2, etki: { bag: 2, mood: 3 }, cevap: '"Söz mü?"' },
          { ad: '"Bakarız."', puan: 0, cevap: '"Hep bakarız."' },
        ] },
      ];
    }
    if (kisi === 'aile') {
      if (c.biliyor) return [
        { id: 'a', soz: 'Oğlum, o toplantılara gidiyor musun? Bir şey lazım mı?', sec: [
          { ad: '"Gidiyorum anne. İyiyim."', puan: seri >= 1 ? 2 : 0, etki: seri >= 1 ? { bag: 3, istek: -3 } : { bag: -1 }, cevap: seri >= 1 ? '"Allah\'ım sana kuvvet versin."' : 'Annen sesinden anladı. Bir şey demedi.' },
          { ad: '"Zor anne. Çok zor."', puan: 2, etki: { bag: 4, istek: -4 }, cevap: '"{Pzr} gel. Bir tabak yemek, biraz uyku. Başka bir şey sorma."' },
        ] },
      ];
      return [
        { id: 'a', soz: 'Düzgün yemek yiyor musun? Sesin bir tuhaf geliyor.', sec: [
          { ad: '"Yiyorum anne, merak etme."', puan: 1, etki: kul ? { suphe: 2 } : {}, git: 'b' },
          { ad: '"Biraz zor günler. Anlatırım."', puan: 2, etki: { bag: 3, suphe: 3 }, git: 'b' },
          { ad: '"Ya anne, başlama yine."', puan: -1, etki: { bag: -4 }, cevap: '"Tamam, kapatıyorum." Telefon kapandı.' },
        ] },
        { id: 'b', soz: 'Teyzen de seni soruyor. {Pzr} gel, kuru fasulye yaparım.', sec: [
          { ad: '"Gelirim."', puan: 2, etki: { bag: 3, mood: 2 }, cevap: '"Pilav da yaparım o zaman."' },
          { ad: '"Bakarız anne."', puan: 0, cevap: '"Hep bakarız."' },
        ] },
      ];
    }
    if (kisi === 'kaan') {
      if (s.kaanAyik && seri === 0) return [
        { id: 'a', soz: 'Gözlerin kızarık. Yine mi lan? …Kızmıyorum. Ben de dün kapıya kadar gittim, geri döndüm.', sec: [
          { ad: '"Kaydım. Utanıyorum."', puan: 2, etki: { istek: -5, bag: 4 }, cevap: '"Utanma. {Prs} yanıma otur, o kadar."' },
          { ad: '"Yok bir şey, uykusuzum."', puan: -1, etki: { bag: -3 }, cevap: '"Bana yapma onu. O cümleyi ben icat ettim."' },
          { ad: '"Sen nasıl döndün o kapıdan?"', puan: 2, etki: { istek: -4, bag: 3 }, cevap: '"Annemi aradım. Ne diyeceğimi bilemedim, domates dolması sordum. Yarım saat anlattı."' },
        ] },
      ];
      if (s.kaanAyik) return [
        { id: 'a', soz: 'Elim ayağım titriyor lan. Ama dün gece uyudum. Vallahi uyudum.', sec: [
          { ad: '"Geçiyor o titreme. Bende geçti."', puan: 2, etki: { istek: -4, bag: 4 }, git: 'b' },
          { ad: '"{Prs} birlikte gidelim."', puan: 2, etki: { istek: -3, bag: 3 }, cevap: '"Gelirim. Poğaçayı sen alırsan."' },
          { ad: '"Eski günleri özlemiyor musun?"', puan: -1, etki: { istek: 4 }, cevap: 'Kaan yere baktı: "Özlüyorum. O yüzden sorma."' },
        ] },
        { id: 'b', soz: 'Akşamları ne yapıyorsun sen? Ben duvarlara bakıyorum.', sec: [
          { ad: '"Yürüyorum. Gel, sahile inelim."', puan: 2, etki: { bag: 3, mood: 4 }, cevap: 'İki saat yürüdünüz. Kimse önemli bir şey söylemedi. İyi geldi.' },
          { ad: '"Ben de bakıyorum. Aynı duvar galiba."', puan: 1, etki: { mood: 3 }, cevap: 'Kaan güldü. Uzun zamandır ilk kez sahiden güldü.' },
        ] },
      ];
      if (seri >= 3) return [
        { id: 'a', soz: 'Kayboldun [[moruk]]. Yoksa [[ayık]] mı takılıyorsun?', sec: [
          { ad: `"Evet. ${seri} gündür [[temiz]]im."`, puan: 2, etki: { istek: -3 }, git: 'b' },
          { ad: '"Yok ya, işler yoğun."', puan: 0, cevap: '"Hıh. Bekliyoruz seni."' },
        ] },
        { id: 'b', soz: '…Helal lan. Ben yapamazdım. Bazen ben de bırakmak istiyorum, biliyor musun?', sec: [
          { ad: '"Gel, gruba birlikte gidelim."', puan: 2, etki: { bag: 4, istek: -3, kaanDavet: 1 }, cevap: 'Kaan uzun süre sustu. "Belki. Bir gün."' },
          { ad: '"Sen bilirsin [[kanka]]."', puan: 1, cevap: '"Ben bilirim, evet."' },
        ] },
      ];
      return [
        { id: 'a', soz: 'Naber [[kanka]]! Bu akşam {kaanTeklif}', sec: [
          { ad: '"Var mı {mal}?"', puan: 1, etki: { istek: 8, bag: 4, kaanSoz: 1 }, cevap: 'Kaan sırıttı: "Var tabii, sen gel yeter."' },
          { ad: '"Ben biraz yavaşladım [[moruk]]."', puan: 1, git: 'b' },
          { ad: '"Asıl sen nasılsın? Kötü görünüyorsun."', puan: 2, etki: { bag: 4, istek: -2 }, git: 'c' },
        ] },
        { id: 'b', soz: 'Ne oldu lan, papaz mı oldun? Bir akşamdan bir şey olmaz.', sec: [
          { ad: '"Sağlık falan… Bu akşam yokum."', puan: 1, etki: { bag: -3, istek: -3 }, cevap: '"Sıkıcısın abi." Ama yüzünde bir şey kıpırdadı.' },
          { ad: '"Şaka şaka. Gelirim."', puan: 0, etki: { istek: 6, kaanSoz: 1 }, cevap: '"İşte benim [[kanka]]m!"' },
        ] },
        { id: 'c', soz: '…Bilmiyorum abi. Uyuyamıyorum. Annem aramıyor artık.', sec: [
          { ad: '"Buradayım. Ne zaman istersen."', puan: 2, etki: { bag: 4, istek: -3 }, cevap: 'Kaan gözlerini kaçırdı. "Sağ ol be."' },
          { ad: '"Hadi boşver, bu akşam açılırsın."', puan: 0, etki: { istek: 6, kaanSoz: 1 }, cevap: '"Aynen. Akşam görüşürüz."' },
        ] },
      ];
    }
    return null;
  }

  /* ---------- Beden: kalıcı durumlar ---------- */
  // kos(s): oluşma koşulu; iyi(s): iyileşme koşulu (null = kalıcı); belirti: teşhisten önce görülen işaret
  // Cinsel yolla bulaşanlar (bulas: tedavinin kaç gün sürdüğü) engine.js'teki s.bulas'tan doğar: gor = belirtinin geleceği gün, 0 ise hiç belirti vermez
  const bulasti = (s, k) => !!s.bulas && s.bulas.k === k && !s.bulas.ted && !s.bulas.sakin && s.bulas.gor > 0 && s.gun >= s.bulas.gor;
  const DURUMLAR = {
    karaciger: { ad: 'Karaciğer yağlanması', ac: 'Uzun süreli ağır alkol kullanımında karaciğer yağlanır. Alkol bırakılınca çoğu zaman geri döner; devam edilirse kalıcı hasara gider.', etki: 'Alkolün sağlığa zararı +%25', belirti: 'Sağ üst karında dolgunluk, sürekli yorgunluk.', kos: (s) => (s.kumul.alkol || 0) >= 14, iyi: (s) => s.gun - (s.sonKul.alkol ?? -99) >= 10 },
    kalp: { ad: 'Kalp ritim bozukluğu', ac: 'Uyarıcılar kalbi zorlar; ritim bozukluğu ani kalp olaylarının zeminini hazırlar.', etki: 'Kalp acil riski ×1.6', belirti: 'Arada bir kalbin tekliyor, göğsünde çarpıntı.', kos: (s) => (s.kumul.kokain || 0) + (s.kumul.buz || 0) >= 10 || s.kalpAcil, iyi: null },
    akciger: { ad: 'Kronik bronşit', ac: 'Dumanla kullanılan maddeler solunum yollarını tahriş eder.', etki: 'Koşu yapamazsın, sağlık toparlanması yavaş', belirti: 'Sabahları öksürük, merdivende nefes nefese.', kos: (s) => (s.kumul.esrar || 0) + (s.kumul.bonzai || 0) >= 12, iyi: (s) => s.gun - Math.max(s.sonKul.esrar ?? -99, s.sonKul.bonzai ?? -99) >= 12 },
    bobrek: { ad: 'Böbrek hasarı', ac: 'Sentetik kannabinoidler akut böbrek hasarıyla ilişkilendirilmiştir.', etki: 'Tüm maddelerin sağlığa zararı +%15', belirti: 'Bel ağrısı, idrarın rengi koyu.', kos: (s) => (s.kumul.bonzai || 0) >= 7, iyi: (s) => s.gun - (s.sonKul.bonzai ?? -99) >= 14 },
    dis: { ad: 'Diş ve diş eti hasarı', ac: 'Ağız kuruluğu, diş sıkma ve bakımsızlık; metamfetaminde sık görülür. Kendiliğinden düzelmez.', etki: 'Her gün mood −1; yakınların fark eder', belirti: 'Dişlerin hassas, diş etlerin kanıyor.', kos: (s) => (s.kumul.buz || 0) >= 8, iyi: null },
    kilo: { ad: 'Kilo kaybı ve yetersiz beslenme', ac: 'Uyarıcılar iştahı bastırır; beden kaynaklarını yemeye başlar.', etki: 'Yemek yemediğin günler sağlık toparlanmaz ve ek kayıp olur', belirti: 'Pantolonların bol geliyor.', kos: (s) => (s.kumul.kokain || 0) + (s.kumul.buz || 0) >= 8 && s.acGun >= 3, iyi: (s) => s.yemekSeri >= 5 },
    uyku: { ad: 'Uyku bozukluğu', ac: 'Uyarıcılar, alkol ve yoksunluk uyku düzenini bozar.', etki: 'Bazı sabahlar enerji −1', belirti: 'Gece üçte tavana bakıyorsun.', kos: (s) => s.uykusuzGece >= 5, iyi: (s) => s.uykusuzGece === 0 && s.seri >= 5 },
    mesane: { ad: 'Mesane hasarı', ac: 'Sık ketamin kullanımı mesane duvarını tahriş eder; ağrılı, sık idrara çıkma ile başlar. Erken bırakılırsa çoğu zaman düzelir.', etki: 'Her sabah mood −2', belirti: 'Sürekli tuvalete gidiyorsun, karnının altı sızlıyor.', kos: (s) => (s.kumul.ketamin || 0) >= 8, iyi: (s) => s.seri >= 10 && (s.sonKul.ketamin == null || s.gun - s.sonKul.ketamin >= 10) },
    belsoguklugu: { ad: 'Belsoğukluğu', bulas: 4, ac: 'Cinsel yolla bulaşan bir bakteri enfeksiyonu. Kısa bir antibiyotik tedavisiyle geçer; bakılmazsa kısırlığa kadar gidebilir. Partner de tedavi olmalıdır.', etki: 'Tedavi başlamazsa sağlık yavaş yavaş düşer', belirti: 'Tuvalette yanma, iç çamaşırında akıntı.', kos: (s) => bulasti(s, 'belsoguklugu'), iyi: null },
    klamidya: { ad: 'Klamidya', bulas: 7, ac: 'Cinsel yolla bulaşan en yaygın bakteri enfeksiyonlarından biri. Çoğu kişide hiç belirti vermez; yalnız tahlille bulunur, antibiyotikle geçer.', etki: 'Çoğu zaman sessiz; Deniz\'e bulaşabilir', belirti: 'Tuvalette hafif bir yanma. Belki de sana öyle geliyor.', kos: (s) => bulasti(s, 'klamidya'), iyi: null },
    frengi: { ad: 'Frengi', bulas: 8, ac: 'Ağrısız bir yarayla başlar, yara kendiliğinden kapanır, hastalık ilerler. Kan tahliliyle bulunur; erken yakalanınca tedavisi kolaydır.', etki: 'Tedavi başlamazsa sağlık yavaş yavaş düşer', belirti: 'Ağrımayan küçük bir yara. Ağrımaması seni rahatlattı; rahatlatmamalıydı.', kos: (s) => bulasti(s, 'frengi'), iyi: null },
    ucuk: { ad: 'Genital uçuk', bulas: 6, ac: 'Bir virüs. İlaç şikâyeti kısaltır ama virüs bedende kalır; yorgun, uykusuz, gergin dönemlerde geri gelebilir.', etki: 'Yatışır, geri gelebilir', belirti: 'Kasığında sızı, küçük su kabarcıkları.', kos: (s) => bulasti(s, 'ucuk'), iyi: null },
    depresyon: { ad: 'Depresif dönem', ac: 'Madde kullanımı ve yoksunluk beynin ödül sistemini bozar; depresyon sık eşlik eder ve tedavi edilebilir.', etki: 'Mood toparlanması yavaş', belirti: 'Hiçbir şey eskisi gibi tat vermiyor.', kos: (s) => s.dusukMoodGun >= 5, iyi: (s) => s.mood >= 50 && s.terapiSay >= 2 },
  };

  // argo eklerini birleştir
  const ARGO = typeof module !== 'undefined' && module.exports ? require('./argo.js') : root.ADX_ARGO;
  if (ARGO) {
    Object.assign(SOZLUK, ARGO.SOZLUK_EK);
    for (const [m, ek] of Object.entries(ARGO.DIL_EK)) {
      const D = MADDELER[m].dil;
      for (const [k, arr] of Object.entries(ek)) { const eski = D[k] == null ? [] : Array.isArray(D[k]) ? D[k] : [D[k]]; D[k] = eski.concat(arr.filter((x) => !eski.includes(x))); }
    }
  }
  /* ---------- Edebiyat komşuları: mahalleye sonradan gelen dört kişi (docs/npc/TarikLab_NPC_kadrosu.md, ilk dalga) ----------
     Adlar oyundaki adlardır; "esin" yalnız kartta görünür. Herkes yetişkin. Doz, yöntem, tedarik yok.
     soz: basamağa göre konuşma (0 yabancı, 1 tanıdık, 2 dost, 3 sırdaş ve üstü), an: oyuncuyla ilgili hatırladıkları, haber: başkasından duydukları. */
  const KOMSU = {
    mermer: {
      ad: 'Mermer Usta', tamAd: 'Mecit Marmara', yas: 52, rol: 'eski memur', esin: 'Marmeladov · Suç ve Ceza · Dostoyevski', ister: 'Kızının affı', korkar: 'Eve dönmek',
      tanisma: '"Sayın beyefendi, bir insanın gidecek yeri olması lazım, değil mi?"', gel: '"Yarın yine teşrif eder misiniz? Bir insanın bekleyeceği biri de olması lazım."',
      soz: [
        ['"Arz edeyim: bu masa bana tahsis edilmedi. Ben işgal ettim."', '"Otuz bir yıl evrak imzaladım efendim. Kendi hayatımın altına imza atamıyorum."', '"Bugün içmedim desem tekzip edersiniz. Az içtim. Kayıtlara öyle geçsin."'],
        ['"Hesabı sormayınız. Sidre Hanım\'ın defterinde benim sayfam, mütalaası alınmamış bir dosyadır."', '"Zatıâlinize bir hususu tebliğ edeyim: insan utandığı yere gidemez, utanmadığı yerde de duramaz."', '"Çocuklara horoz şekeri almıştım. Ceketimin cebindeydi. Ceket nerede, onu da ben bilmiyorum."'],
        ['"Kızım Safiye gelirse beni görmediniz. Gelmezse… yine görmediniz."', '"Kapıyı Safiye açarsa girerim. Başkası açarsa… merdiveni inmek çıkmaktan kolaydır beyefendi."', '"Sabahları parkta oturuyorum. Bizim pencere oradan görünür. Bakıyorum; tebligat yapılmış sayılmaz."'],
        ['"İçiyorum, çünkü orada acı arıyorum. Buluyorum da."', '"Beş gündür eve gitmedim. Maaşı da götürmedim. Maaş bende değil artık; tutanağı da yok."', '"Siz her akşam bir sesle pazarlık ediyorsunuz. Ben o pazarlığı otuz yıl önce kaybettim; usulünü bilirim, kazanmasını bilmem."'],
      ],
      kizgin: ['"Acımayın! Hayır, acıyın. Tek bir kişi acısın."', '"Benim hakkımda tahkikat mı yaptınız? Dosyamı benden önce mi okudunuz?"'],
      sonra: ['"Poliklinikte sıra numaram kırk iki. İlk defa bir kuyruğun sonunu görmek istiyorum."', '"Rakam küçük, ama resmî: içmediğim günleri sayıyorum. Elle, tek tek."', '"Safiye bana çay koydu. Şekerini sormadan koydu. Bundan büyük terfi görmedim."'],
      an: {
        soz_tuttu: '"Geleceğim dediniz, geldiniz. Bu memlekette bu bir usulsüzlüktür efendim. Şaşırdım."',
        soz_tutmadi: '"Dün bekledim. Tutanak tutmadım; ama bekledim."',
        yardim: '"O akşam zile siz bastınız. Bunu bir kâğıda yazdım. Kâğıdı kaybettim; ama yazdım."',
        kirgin: '"Kızımı bir yabancı savundu, ben köşemde oturdum. Size teşekkür borçluyum; onu da ödeyemiyorum."',
        kayma: '"Dün gece siz de… Tekzip etmeyin efendim. Ben de etmem."',
        temiz: '"Kaç gecedir temizmişsiniz, duydum. Tebrik edecektim; elim titrer diye uzatmadım."',
      },
      haber: {
        tanik: '"Kızımın adını temize çıkaran sizmişsiniz. Ben babasıyım; ben çıkaramadım."',
        odedi: '"Parayı siz kapatmışsınız. Safiye bunu borç sayar. Ben de sayarım; benimki ödenmez yalnız."',
        horoz_kiz: '"Şekerleri Safiye\'ye vermişsiniz. Bana sormadan. Doğrusu da oydu; ama sorulmayı isterdim."',
        kayikci: '"Sidre Hanım size Kayıkçı\'nın yerini söylemiş. Bana söylemedi. Demek siz karşıya geçecek adamsınız."',
        meryem: '"Garaj otelindeki Meryem Hanım hesabımı sormadı. Sormayan insandan korkarım; ona borcum büyür."',
        sidre: '"Sidre Hanım kapıyı sürgüleyince korkmayınız. O, içeridekini değil dışarıdakini kilitler."',
      },
    },
    safiye: {
      ad: 'Safiye', tamAd: 'Safiye Marmara', yas: 20, rol: 'Mermer Usta\'nın kızı', esin: 'Sonya · Suç ve Ceza · Dostoyevski', ister: 'Küçük kardeşlerinin kurtulması', korkar: 'Birinin yalnız başına acı çekmesi',
      tanisma: '"Girebilir miyim? Rahatsız ettiysem gideyim."', gel: '"Yarın da buralardayım. Gelirseniz sevinirim; gelmezseniz kızmam."',
      soz: [
        ['"Sıra bende değil. Ben beklerim, siz geçin."', '"Babamı gördünüz mü? Görmediyseniz de söyleyin. Bilmek, beklemekten hafif."', '"Üç kardeşim var. En küçüğü ayakkabısını ters giyiyor; düzeltmiyorum, öyle seviyor."'],
        ['"Ben yorulmam. Yorulursam da söylemem; söyleyince yorgunluk onların oluyor."', '"Babam kötü adam değil. Kötü olsaydı utanmazdı."', '"Akşamları şu bankta otururum. Meyhanenin kapısı buradan görünür. Girmem; çıkanı sayarım."'],
        ['"Siz de birinden saklıyorsunuz. Sormuyorum. Yalnız, saklarken çok yoruluyor insan; onu biliyorum."', '"Size dua ediyorum. Kızmayın; verecek başka bir şeyim yok."', '"Bu kolyeyi annem yonttu. Tahta. Değeri yok; o yüzden kimse elimden almadı."'],
        ['"Git, söyle. Ben de seninle gelirim. Sonuna kadar."', '"Bir gün biri cebime bir şey koyacak diye korkardım. Almadığın şeyin hesabını vermek, aldığından ağır."', '"Yalnız çekilen acıya dayanamıyorum. Benimki olsun, onunki olsun. Sizinki de."'],
      ],
      kizgin: ['"Bana ne yaptınız demiyorum. Kendinize ne yaptınız?"', '"Benim yerime karar verdiniz. İyi niyetle. En çok da o acıtıyor."'],
      sonra: ['"Babam dün akşam sofraya oturdu. Çatalı tutan eli titriyordu. Kimse bakmadı; hepimiz gördük."', '"Poliklinikte bana da sordular: \'Yakını mısınız?\' \'Evet\' demek ne güzelmiş."', '"En küçüğümüz babamın dizine oturdu. Ayakkabısı yine ters."'],
      an: {
        soz_tuttu: '"Geldiniz. Geleceğini söyleyenlerin çoğu gelmez; onun için teşekkür ederim."',
        soz_tutmadi: '"Gelecektiniz. Bekledim, sonra kardeşlerimi yatırdım. Olur böyle."',
        yardim: '"O gün yanımda durdunuz. Kimseye anlatmadım; anlatırsam küçülür diye."',
        kirgin: '"O gün başınızı çevirdiniz. Kızmadım. Yalnız, gördüğünüzü gördüm."',
        borc: '"Verdiğiniz parayı yazdım. Azar azar öderim. Reddetmeyin; borçsuz kalmak benim tek lüksüm."',
        kayma: '"Dün gece zor geçmiş. Sormuyorum. Buradasınız; bugünlük bu yeter."',
        temiz: '"Geceleri sayıyormuşsunuz. Ben de sayıyorum sizinkileri. İzin almadan; affedin."',
      },
      haber: {
        eve: '"Babamı kapıya kadar siz getirdiniz. Zile basan el sizinmiş; kardeşlerim söyledi."',
        tedavi: '"Babamı polikliniğe yazdırmışsınız. Bana sormadınız… Ama yazdırdınız. İkisini birden taşıyorum."',
        horoz_baba: '"Şekerleri babama vermişsiniz. Cebinde eve getirdi. Biri kırılmıştı; küçükler onu paylaştı."',
        meryem: '"Otelde Meryem Abla var. Babamın hesabını kendi cebinden kapatmış. Bana söylemedi; kâğıdı çöpte gördüm."',
        sidre: '"Sidre Hanım babama içki vermiyormuş artık. Çorba veriyormuş. Parasını da almıyormuş; bunu borç sayıyorum."',
        mermer: '"Babam sizi anlatıyor. \'Bir beyefendi var\' diyor. Adınızı bilmiyor; ama geldiğiniz saati biliyor."',
      },
    },
    sidre: {
      ad: 'Sidre', tamAd: 'Sidre Hanım', yas: 45, rol: 'meyhanenin sahibi', esin: 'Siduri · Gılgamış Destanı', ister: 'Müşterisinin evine dönmesi', korkar: 'Geri dönmeyenler',
      tanisma: '"Yüzün çökmüş yolcu. Önce otur, ölümsüzlük bekler."', gel: '"Yarın gel. Tabağını ayırırım; ayırdığım tabağı geri koymayı sevmem."',
      soz: [
        ['"Sana kadeh yok. Çorba var, ekmek var, sandalye var. Üçü de bedava değil ama veresiye."', '"Buraya gelen herkes bir şey arıyor. Bulan görmedim. Doyan gördüm."', '"Sürgüyü çektim. Dışarıdan kimse girmez; içeriden istediğin an çıkarsın."'],
        ['"Ece\'yi ben yetiştirdim. Dili benden keskin; ama kasayı hâlâ ben sayarım."', '"Müşterinin iyisi evine dönendir. Dönmeyenin parası elimde soğuyor."', '"Kaç geceyi sayıyorsun? Sayma demiyorum. Sabahları da say."'],
        ['"Karnın dolu olsun, sevdiğinin elinden tut. Aradığın bundan ibaret."', '"Sabah erkenden bakkala giderim, mutfak için. Haftada bir sabah da gölete inerim; onu sorma."', '"Aç adam yanlış kapıyı çalar. Ondan önce tabak koyarım, sonra soru sorarım."'],
        ['"Kayıkçı\'yı soruyorsun. Yerini bir ben bilirim. Soranların çoğu karşıya geçmek değil, kaçmak ister; onları göndermem."', '"Şu sarı küpü görüyor musun? İçinde ilk müşterimin hesabı durur. Ödemedi. Dönmedi de."', '"Ben de içtim yolcu. Tezgâhın bu yanına geçmem ondandır."'],
      ],
      kizgin: ['"Kapımı kırma. Açacaktım."', '"Arkamdan sormuşsun. Bilirim; bu sokakta söz benden önce bana gelir."'],
      sonra: ['"Kayıkçı seni sormuş. \'Kürek çekmeyi öğrendi mi?\' demiş. \'Öğreniyor\' dedim."', '"Marmara\'nın masasını kaldırmadım. Boş dursun; boş masa da bir şey anlatır."', '"Soframa oturanı unutmam. Kalkıp evine gideni hiç unutmam."'],
      an: {
        soz_tuttu: '"Otururum demiştin, oturdun. Söz tutanın çorbasına bir kepçe fazla koyarım."',
        soz_tutmadi: '"Tabağın soğudu dün. Isıtmam; yenisini koyarım. Ama saydım."',
        yardim: '"Marmara\'yı evine sen götürdün. O gece kasayı saymadım; eksik çıkarsa çıksın dedim."',
        kirgin: '"O gün \'benim işim değil\' dedin. Doğru, değildi. Benim de değildi; ben yine de yaptım."',
        kayma: '"Dün gece kaydın. Sormadım; sandalyeye oturuşundan bildim."',
        temiz: '"Yüzüne renk gelmiş. Kaç gece oldu, söyleme. Ben yüzden okurum."',
      },
      haber: {
        eve: '"Marmara evine girmiş diyorlar. Kapıyı kızı açmış. Bu gece sürgüyü erken çekerim."',
        tanik: '"Garsonu konuşturan senmişsin. O çocuğun işi bende; korkmasın. Lütfi Bey\'e bu kapı kapandı."',
        horoz_baba: '"Marmara cebinden iki horoz şekeri çıkardı, masaya koydu. Yemedi. Baktı."',
        meryem: '"Garajdaki Meryem\'i tanır mısın? Benim bulaşığımı yıkardı. Şimdi başkalarının hesabını yıkıyor."',
        safiye: '"Kız dün kapıdan baktı, girmedi. Babasını değil, babasının oturduğu sandalyeyi aradı gözüyle."',
        mermer: '"Marmara resmî konuşur. Dilekçe gibi adam. Kime verileceğini bilmiyor yalnız."',
      },
    },
    meryem: {
      ad: 'Meryem Han', tamAd: 'Meryem Han', yas: 37, rol: 'garaj otelinde kat görevlisi', esin: 'Maritornes · Don Quijote · Cervantes', ister: 'Kendi odasının anahtarı', korkar: 'Otelin el değiştirmesi',
      tanisma: '"Oda yok. Dur, yüzün sarı. Otur, su vereyim."', gel: '"Yarın gel. Bardak burada."',
      soz: [
        ['"İç. Sonra konuşursun. Konuşmazsan da olur."', '"Bu sokakta işin yoksa durma. Varsa da durma."', '"On dört oda, on dört çarşaf. Belim tuttu. Otur şuraya."'],
        ['"Parası olan yukarı çıkar. Olmayan burada oturur. İkisine de aynı bardak."', '"Ellerin titriyor. Sormadım. Bardağı iki elle tut."', '"Haftada bir, ikindiden sonra bakkala inerim. İşim var. Sorma."'],
        ['"Bu otelde herkes bir gece kaldığını sanıyor. Ben on bir yıldır kalıyorum."', '"Anahtarların hepsi bende. Kendi odamınki yok. Odam yok çünkü."', '"Gece gelme buraya. Gündüz gel. Gündüz su veririm; gece bir şey veremem."'],
        ['"Üç numaranın hesabını kapattım. Otelin sahibi bilmez. Sen de bilme."', '"Otel satılacak diyorlar. Satılırsa bu merdivenin altında kim oturur, onu düşünen yok."', '"Parasız kalanı sokağa koymam. Sokak onu benden iyi tanıyor; geri vermiyor."'],
      ],
      kizgin: ['"Bağırma. Üst katta uyuyan çocuk var."', '"Bir şey demiyorum. Bardağı yıkadım, kaldırdım."'],
      sonra: ['"Memur evine gitmiş. Üç numarayı havalandırdım."', '"Su ister misin? Sormam aslında. Koyarım."', '"Otel el değiştirirse anahtarları sayarlar. Biri eksik çıkacak. Sende olan."'],
      an: {
        soz_tuttu: '"Geldin. Bardak yerinde."',
        soz_tutmadi: '"Dün gelmedin. Su ısındı, döktüm."',
        yardim: '"Paketi sahibine götürmüşsün. İyi. Su?"',
        kirgin: '"Paket bende kaldı. Ben götürdüm. Yol uzunmuş."',
        kayma: '"Dün gece bu sokaktaydın. Gördüm. Bir şey demedim. Su?"',
        temiz: '"Yüzün sarı değil bugün. İyi."',
      },
      haber: {
        eve: '"Memur evine dönmüş. Sen götürmüşsün. Üç numaranın anahtarını yerine astım."',
        tanik: '"Kızı hırsız yapacaklarmış. Yaptırmamışsın. İyi."',
        kayikci: '"Sidre sana Kayıkçı\'yı söylemiş. O kadın kolay söylemez. Suyunu iç."',
        mermer: '"Üç numaradaki memur yastığın altına şeker koymuş. Çocuk şekeri. Beş gün ona baktım."',
        sidre: '"Sidre\'ye söyle, tenceresi bende. Getiririm. O bana, ben ona borçluyuz; ikimiz de saymıyoruz."',
        safiye: '"Bir kız geldi, babasını sordu. Fısıltıyla. \'Görmedim\' diyemedim."',
      },
    },
  };
  // Aynı yerde duran iki komşu, oyuncu yokken de konuşur (haritada balon)
  const KOMSU_IKILI = {
    'sidre+mermer': [['"Marmara, çorban soğudu."', '"Soğuk çorba da bir tebligattır hanımefendi. Aldım, kabul ettim."'], ['"Bugün kaçıncı gün?"', '"Sayı sizde hanımefendi. Ben imzayı atamıyorum."']],
    'mermer+safiye': [['"Safiye, beni bekleme."', '"Beklemiyorum baba. Buradayım yalnızca."'], ['"Kardeşlerin sordu mu?"', '"Sordular. \'İşte\' dedim. Yalan olmasın diye bugün işe girmeni istiyorum."']],
  };
  /* ---------- Raf: destek merkezindeki kitaplıktan bir sayfa. Sözler asıl dilinde ve kısaltılmadan; hepsi 1929'dan önce yayımlandı.
     Altındaki Türkçe bu oyun için yazılmış düz karşılıktır, bir yayınevi çevirisi değildir. */
  const RAF = [
    { yazar: 'J. W. von Goethe', eser: 'Faust', yil: 1808, soz: 'Zwei Seelen wohnen, ach! in meiner Brust, / Die eine will sich von der andern trennen', tr: 'Ah, göğsümde iki can oturuyor; biri ötekinden kopmak istiyor.' },
    { yazar: 'F. M. Dostoyevski', eser: 'Suç ve Ceza', yil: 1866, soz: 'Ко всему-то подлец-человек привыкает!', tr: 'Şu alçak insanoğlu her şeye alışıyor!' },
    { yazar: 'Franz Kafka', eser: 'Dönüşüm', yil: 1915, soz: 'Als Gregor Samsa eines Morgens aus unruhigen Träumen erwachte, fand er sich in seinem Bett zu einem ungeheueren Ungeziefer verwandelt.', tr: 'Gregor Samsa bir sabah tedirgin düşlerinden uyanınca, kendini yatağında kocaman bir haşereye dönmüş buldu.' },
    { yazar: 'F. M. Dostoyevski', eser: 'Yeraltından Notlar', yil: 1864, soz: 'Я человек больной... Я злой человек. Непривлекательный я человек.', tr: 'Ben hasta bir adamım... Kötü bir adamım. Sevimsiz bir adamım.' },
    { yazar: 'F. M. Dostoyevski', eser: 'Suç ve Ceza', yil: 1866, soz: 'Страдание и боль всегда обязательны для широкого сознания и глубокого сердца.', tr: 'Geniş bir bilinç ile derin bir yürek için acı da ıstırap da her zaman şarttır.' },
    { yazar: 'J. W. von Goethe', eser: 'Faust', yil: 1808, soz: 'Ich bin der Geist, der stets verneint!', tr: 'Ben hep "hayır" diyen ruhum!' },
    { yazar: 'F. M. Dostoyevski', eser: 'Yeraltından Notlar', yil: 1864, soz: 'Клянусь вам, господа, что слишком сознавать — это болезнь, настоящая, полная болезнь.', tr: 'Yemin ederim baylar, fazla bilinçli olmak hastalıktır; gerçek, tam bir hastalık.' },
    { yazar: 'F. M. Dostoyevski', eser: 'Suç ve Ceza', yil: 1866, soz: 'Соврать по-своему — ведь это почти лучше, чем правда по одному по-чужому; в первом случае ты человек, а во втором ты только что птица!', tr: 'Kendi aklınca yalan söylemek, başkasının aklıyla doğruyu söylemekten neredeyse iyidir: ilkinde insansın, ikincisinde yalnızca bir kuş!' },
    { yazar: 'F. M. Dostoyevski', eser: 'Yeraltından Notlar', yil: 1864, soz: 'А ведь дважды два четыре есть уже не жизнь, господа, а начало смерти.', tr: 'İki kere iki dört ise baylar, artık hayat değil, ölümün başlangıcıdır.' },
    { yazar: 'F. M. Dostoyevski', eser: 'Suç ve Ceza', yil: 1866, soz: 'Я не тебе поклонился, я всему страданию человеческому поклонился.', tr: 'Ben sana eğilmedim; bütün insan acısının önünde eğildim.' },
    { yazar: 'F. M. Dostoyevski', eser: 'Yeraltından Notlar', yil: 1864, soz: 'Свету ли провалиться, или вот мне чаю не пить? Я скажу, что свету провалиться, а чтоб мне чай всегда пить.', tr: 'Dünya mı batsın, ben mi çaysız kalayım? Derim ki dünya batsın, yeter ki ben hep çayımı içeyim.' },
  ];
  const ICERIK = { ARGO, DURUMLAR, MADDELER, SOZLUK, SES_TUR1, SES_TUR2, diyalog, etkilesim, ayniAile, BASKILAYICI, KOMSU, KOMSU_IKILI, RAF };
  if (typeof module !== 'undefined' && module.exports) module.exports = ICERIK;
  else root.ADX_ICERIK = ICERIK;
})(this);
