import { hm } from "../../../../core/time.ts";
import { SIX } from "../../../kisi.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "zol.perde", tur: "sinema", ad: "Mahalle Sineması", x: 71.5, y: 20.5, yer: "zol.kino", saat: [hm(14), hm(22)],
    karsila: ["Perdenin önünde iki sıra koltuğu değiştirmişler. Yerine geçenler başını yukarı kaldırıp eski balkona baktı.", "Gişede bir seyirci biletini yırtmadan alabilir miyim diye soruyor. Olek iki parmağıyla köşesine bir kıvrım yaptı."],
    isler: [
      { id: "kisa", ad: "İki kısa film izle", dk: 35, tl: 9, etki: "m6",
        olur: ["İlk filmdeki kahvaltı masasını tanıdın. Sokağın sonunda her gün yanından geçiyorsun.", "İki filmin arasında kimse yerinden kalkmadı. İkincisi başlayınca ilkinde yarım kalan kapı açıldı."] },
      { id: "ses", ad: "Kamil’le sesi kontrol et", dk: 15, biri: "zol.kamil", zar: ["zihin", 3], etki: "m3 b4", olmazEtki: "b1",
        olur: ["Kamil kabinden elini kaldırdı. Arka sıraya oturdun, ilk repliğin her kelimesi anlaşılınca başınla onayladın.", "İlk iki sırada konuşmaların altında hafif bir uğultu buldun. Kamil düğmeyi çevirince ses berraklaştı."],
        olmaz: ["Kamil ışığı yaktı. Senin filmden sandığın cızırtı arkandaki koltuğun yayıymış."] },
    ],
  },
  {
    id: "zol.sofra", tur: "lezzet", ad: "Uzun Pazar", x: 79.5, y: 20.5, yer: "zol.lokanta", saat: [hm(7), hm(15)],
    karsila: ["Masalarda küçük kâseler, taze peynirin üstünde doğranmış turp. Renia pazar kahvaltısını her gün kuruyor.", "Camın önündeki iki kişi gazeteyi ortadan paylaşmış. Buhardaki yazıya bakılırsa dün de buradalarmış."],
    isler: [
      { id: "kahvalti", ad: "Turplu taze peynir söyle", dk: 25, tl: 7, etki: "m4 t16",
        olur: ["Frenk soğanını peynirin içine ezdin. Sıcak ekmeğin ucuna bir parça da turp iliştirdin.", "Masaya önce çavdar ekmeği geldi. Peynirin üstündeki son ince turp dilimini de ona sardın."] },
      { id: "tepsi", ad: "Lidia’ya tabak taşı", dk: 15, biri: "zol.lidia", etki: "b3 m2",
        olur: ["Boş kâseleri iç içe koydun. Lidia kalan vişne kompostosunu ikinize böldü.", "Kapı açıldıkça masadaki peçeteleri uçuran rüzgârı tepsiyle kestin. Lidia önünden iki tur geçti."] },
    ],
  },
  {
    id: "zol.patika", tur: "bisiklet", ad: "Tek Vites", x: 86.5, y: 20.5, yer: "zol.bisiklet", saat: [hm(8), hm(16)], gunler: SIX,
    karsila: ["Bir sıra sepetli bisiklet dükkâna sırtını vermiş bekliyor. Direksiyonlarda kiralayanın adını yazdığı birer kâğıt var.", "Kapının üstündeki çıngırak bile bir bisiklet zili. Pan Walenty onu adımından önce duydu."],
    isler: [
      { id: "sepet", ad: "Sylwan’la sepet seç", dk: 15, biri: "zol.sylwan", etki: "m3 b3",
        olur: ["Yanındaki kitabı içine yatırdın, köşesi de sığıyor. Sylwan sıranın başındaki bisikleti çıkardı.", "Seçtiğin sepeti takınca zilin üstü kapandı. Sylwan sepeti geriye alınca önde bir elin daha rahat etti."] },
      { id: "rota", ad: "Kanal yolunu haritada izle", dk: 10, etki: "m2",
        olur: ["Tezgâha serilen haritada kâğıdın tam kat yerinden bir patika çıktı. Kanal boyunca dümdüz gidiyor.", "Kestirme diye gösterdikleri yolun sonunda merdiven var. Parmak ucunla bir sokak yukarıdan dolaştın."] },
    ],
  },
  {
    id: "zol.servis", tur: "spor", ad: "Çim Kort", x: 89.5, y: 9.5, yer: "zol.spor", saat: [hm(7), hm(21)],
    karsila: ["Tenis filesinin ötesinde bir pota, çizgi kenarındaysa bir sıra raket kılıfı. İki grubun da saati dolmak üzere.", "Köşedeki sepette bir top eksik. Çitin öbür yanından dönmesini bekliyorlar."],
    isler: [
      { id: "vole", ad: "Antek’le vole çalış", dk: 25, enerji: 6, saat: [hm(12), hm(21)], biri: "zol.antoni", zar: ["beden", 4], etki: "m4 b4", olmazEtki: "b1",
        olur: ["Top yere değmeden raketin ortasına oturdu. Antek fileden biraz geri çekilip bu kez sağa attı.", "İlk vuruşun çizgiyi buldu. Antek topu yeniden yolladı, bacaklarını büküp ikinciye de yetiştin."],
        olmaz: ["Top bileğinin yanından geçti. Antek raketini indirip aynı hareketi daha yavaş gösterdi."] },
      { id: "top", ad: "Topları sepete topla", dk: 10, enerji: 2, etki: "m2",
        olur: ["Bir tanesi bankın ayağının dibinde kalmış. Son top da gelince maçın ilk servisini sana verdiler.", "Çitin dibindeki iki topu bulup getirdin. Kapının oradaki oyuncu eski maç topunu sana uzattı."] },
    ],
  },
  {
    id: "zol.pencere", tur: "gazoz", ad: "Arka Bahçe", x: 69.5, y: 9.5, yer: "zol.kahve", saat: [hm(7), hm(23)],
    karsila: ["Bahçe masalarından biri boş duruyor. Sandalyede geniş kenarlı bir şapka, sahibi içeride ayakta kahvesini içiyor.", "Pencereyi iki yana açtılar. Bir bahçe dalı sessizce içeri girdi, tül perde dışarı çıktı."],
    isler: [
      { id: "buz", ad: "Nhung’dan buzlu kahve al", dk: 15, tl: 5, saat: [hm(15), hm(23)], biri: "zol.nhung", etki: "m3 b3",
        olur: ["Buzun üstünde gezdirdiği koyu kahve bardağın dibindeki süte yavaş yavaş karıştı. Nhung bakman için bardağı çevirdi.", "Bardaktaki son buz parçasını kaşığınla böldün. Nhung Hanoi’de ilk çalıştığı tezgâhın yerini sana haritada gösterdi."] },
      { id: "kitap", ad: "Pencere önünde bir bölüm oku", dk: 20, etki: "m3",
        olur: ["İki sayfada bir başını kaldırdın. Daldaki kuş bölümün sonunda hâlâ aynı yerdeydi.", "Saksının altından eski bir bilet çıktı. Kitabın arasında bırakıp masayı sıradakine verdin."] },
    ],
  },
  {
    id: "zol.cam", tur: "sahne", ad: "Fort Sokolnickiego", x: 39.5, y: 20.5, yer: "zol.fort", saat: [hm(13), hm(22)], gunler: SIX,
    karsila: ["Tuğla duvarların içindeki avluya girdin. Cam çatının altında sahne ışıkları öğleden sonra bile seçiliyor.", "Salondan avluya bir sandalye daha çıktı. Şimdi bütün sıralar küçük sahneye bakıyor."],
    isler: [
      { id: "prova", ad: "Jagoda’nın provasını dinle", dk: 25, biri: "zol.jagoda", etki: "m4 b3",
        olur: ["Jagoda boş bir sandalyeyi sana çevirdi. Kısa aralarda avlunun sesini dinlediniz.", "Gitarı dizine koyup son sırayı gösterdi. Oradan da duyduğunu söyleyince mikrofonu kenara çekti."] },
      { id: "yanki", ad: "Onur’a ses denemesinde yardım et", dk: 15, biri: "zol.onur", etki: "b3 m2",
        olur: ["Onur salonu dolaşırken sen kapıdan başlayıp sıra numaralarını okudun. Altıncı sırada küçük bir yankı var.", "Avlunun öbür ucuna geçip elini kaldırdın. Son kelime de cam tavanın altında seçildi."] },
    ],
  },
  {
    id: "zol.sur", tur: "ziyaret", ad: "Cytadela · Brama Żoliborska", x: 6.5, y: 20.5, yer: "zol.brama", saat: [hm(8), hm(18)],
    karsila: ["Parktan çıkıp surun önüne geldin. Kapı kemerinin iki yanında uzun tuğla duvarlar var.", "Ağaçların ardından Cytadela’nın girişi göründü. Kapıya yaklaşınca yolun sesi hafifledi."],
    isler: [
      { id: "dur", ad: "Kapı önünde sessizce dur", dk: 15, etki: "v2",
        olur: ["Kapının gölgesinde durdun. Burada tutulmuş insanların hatırasına sessizce bir süre bekledin.", "Sana doğru gelenler de kapının önünde yavaşladı. Yolu boş bırakıp kenarda sessizce durdun."] },
      { id: "yuru", ad: "Surların yanından yürü", dk: 25, etki: "v3",
        olur: ["Ağaçların arasındaki yol sur boyunca devam ediyor. Duvarın eteğine kadar uzanan gölgeleri izleyerek yürüdün.", "Hendeğe bakan tarafta sessizce ilerledin. Dönüp bakınca kapının kemeri artık görünmüyordu."] },
    ],
  },
  {
    id: "zol.kiyi", tur: "koru", ad: "Kępa Potocka", x: 104.5, y: 19.5, yer: "kanal", saat: [hm(6), hm(22)],
    karsila: ["Kanalın iki yanından ayrı hızlarda yürüyenler var. Suyun üstünde aynı ağaçlar onlara eşlik ediyor.", "Bankın tahtaları sabahın serinliğini tutmuş. Sazların içinden ince bir hışırtı geliyor."],
    isler: [
      { id: "tur", ad: "Remek’le kıyıyı dolaş", dk: 25, saat: [hm(9), hm(21)], biri: "zol.remigiusz", etki: "m4 b3",
        olur: ["Remek köpeğinin her durduğu yerde bir cümle not aldı. Sen okurken tasma üçünüzün etrafında bir tur attı.", "Köpek hızlanınca Remek defterini sana uzattı. Yetiştiğinizde yarım bıraktığı cümleyi birlikte tamamladınız."] },
      { id: "su", ad: "Kanalın kıyısında otur", dk: 20, etki: "m4",
        olur: ["Suya değen yaprakların altından iki ördek çıktı. Biri tam ayağının dibinden yeniden sazların arasına girdi.", "Yolun karşı tarafındaki koşucu suya da yansıdı. Dalgalar durulana kadar bir banka oturdun."] },
    ],
  },
];
