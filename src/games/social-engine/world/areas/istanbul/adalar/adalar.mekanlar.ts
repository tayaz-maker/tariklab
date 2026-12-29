import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "adl.tepe", tur: "ziyaret", ad: "Aya Yorgi yokuşu", x: 81.5, y: 9.5, yer: "adl.yorgi", saat: [hm(8), hm(18)],
    karsila: ["Birlik Meydanı geride kaldı. Önünde taş döşeli bir yol ve uzun bir sessizlik var.", "Tepeye varan biri elindeki boş makarayı cebine koydu."],
    isler: [
      { id: "ip", ad: "İpi çözerek yürü", dk: 40, enerji: 8, acik: true, etki: "m6 v1",
        olur: ["İpin senin adımına göre açıldı. Son virajda dönüp baktın, bir çizgi kalmış.", "Dileğini kendine sakladın. Dönüşte dallara takılan ipi toplayıp cebine koydun."] },
      { id: "mum", ad: "Kilisenin avlusunda dur", dk: 15, etki: "m3 v1",
        olur: ["Taş duvardan gelen serinlik yüzüne değdi. İçeri girecek olana yol verdin.", "Çanın son sesi de kesilince denizden bir düdük duyuldu."] },
    ],
  },
  {
    id: "adl.recine", tur: "koru", ad: "Dilburnu çamlığı", x: 112.5, y: 18.5, yer: "camlik", saat: [hm(7), hm(21)],
    karsila: ["Bir çam kozalağı masanın üstüne düştü. Altındaki gazete geçen yazdan kalmış.", "Rüzgâr ağaçların üstünden gidiyor, aşağıda bir yaprak kıpırdamıyor."],
    isler: [
      { id: "golge", ad: "Örtünü gölgeye ser", dk: 35, acik: true, etki: "e7 m3",
        olur: ["Çam iğneleri örtünün kenarından içeri girdi. Uyandığında güneş karşı masadaydı.", "Yukarıdan bir kuş ses verdi. İki sıra öteden bir başkası cevapladı."] },
      { id: "atik", ad: "Piknik yerini topla", dk: 25, enerji: 2, etki: "m3 v2",
        olur: ["Çöp poşetinin yanına bir poşet de öbür masadan geldi.", "Reçine parmaklarına yapıştı. Bıraktığın yerde yediğin yemekten iz kalmadı."] },
    ],
  },
  {
    id: "adl.pedal", tur: "bisiklet", ad: "Pedal’da küçük tur", x: 34.5, y: 20.5, yer: "adl.bisiklet", saat: [hm(8), hm(19)],
    karsila: ["“Dönüşte anahtarı zile as.” Murat seleye bir kez daha bastı.", "Körüğün sesi bitti. Lastiği başparmağınla yokladın."],
    isler: [
      { id: "tur", ad: "Nizam yolunu pedalla", dk: 50, tl: 8, enerji: 6, zar: ["beden",4], acik: true, etki: "m6 be1", olmazEtki: "m-1",
        olur: ["Son yokuşu hiç inmeden çıktın. Dönüşte deniz bir görünüp bir kayboldu.", "Köşkün önünde durdun. Bisikletin zilini karşı bahçeden bir kuş taklit etti."],
        olmaz: ["Rüzgârı karşına alınca kaldın. Son yokuşu bisikleti iterek çıktın."] },
      { id: "ayar", ad: "Murat’la seleyi ayarla", dk: 15, biri: "adl.murat", etki: "m3 b4",
        olur: ["Ayağın ilk kez yere tam bastı. Murat “Şimdi oldu” diye iki adım geri çekildi.", "Selenin vidası bir tur döndü. Dizinle gidon barıştı."] },
    ],
  },
  {
    id: "adl.masa", tur: "meyhane", ad: "Kuzey’de kış masası", x: 106.5, y: 20.5, yer: "adl.meyhane", saat: [hm(17), hm(1)],
    karsila: ["“Pencere yazın açık, kışın sana ayrılmış.” Bir sandalye çekildi.", "Son vapurun düdüğü duyuldu. İki kişi birden ceplerini yokladı."],
    isler: [
      { id: "tabak", ad: "Bir tabak piyaz söyle", dk: 30, tl: 12, etki: "t14 m4",
        olur: ["Soğanı ayrı istedin. Yanındaki tabaktan bir çatal da turşu geldi.", "Son fasulyeyi ekmeğin ucuyla aldın. Masada adanın bütün kışı konuşuldu."] },
      { id: "kadeh", ad: "Bir kadeh iste", dk: 25, tl: 13, etki: "a1 m3",
        olur: ["Beyaz örtünün üstünde bir su halkası kaldı. Pencereler birer birer kapandı.", "İskeleye doğru koşanlar azaldı. Sen bardağını masaya bıraktın."] },
    ],
  },
  {
    id: "adl.kulah", tur: "lezzet", ad: "Külah sırası", x: 82.5, y: 20.5, yer: "adl.dondurma", saat: [hm(10), hm(21)],
    karsila: ["Eriyen ilk damla sıranın önündeki adamın bileğine indi.", "“İki top bir külaha mı?” Lale cevabı beklemeden üçüncü kapağı açtı."],
    isler: [
      { id: "sakiz", ad: "Sakızlıyı dene", dk: 15, tl: 4, etki: "m4 t5",
        olur: ["Sakız kokusu rüzgârla denize kadar geldi. Sen daha yarısındasın.", "Külahın son kırıntısı yere düştü. Martının yetişmesi bir saniye sürmedi."] },
      { id: "sira", ad: "Lale’ye külah tut", dk: 20, biri: "adl.lale", etki: "b4 m3",
        olur: ["Bütün sıranın önünden geçen sen oldun. Lale kırık külahları sana ayırdı.", "Bir elde üç külahla durdun. Lale sana da boş bir el buldu."] },
    ],
  },
  {
    id: "adl.dal", tur: "caybahcesi", ad: "Dal Çay Bahçesi", x: 39.5, y: 20.5, yer: "adl.dal", saat: [hm(6), hm(23)],
    karsila: ["Selim bakmadan bir sandalye ekledi. “Birazdan kapı açılır.”", "Kışın dört masa yetiyor. İlkbaharda beşincinin ayağı aranıyor."],
    isler: [
      { id: "yaz", ad: "Yazlıkçı sofrasını aç", dk: 25, biri: "adl.selim", mevsim: "yaz", saat: [hm(9), hm(13)], etki: "m4 b3",
        olur: ["Vapurdan inen aile yıllardır aynı masayı biliyor. Selim seni onlarla tanıştırdı.", "Sandalyeleri açtığınız anda sıranın önü kayboldu. Selim göz kırptı."] },
      { id: "kis", ad: "Kışçıların çayına yetiş", dk: 25, mevsim: "kis", saat: [hm(6), hm(9)], etki: "m4 e3",
        olur: ["İskele daha uykudayken çaylar geldi. Kış sabahının ilk yolcusu bir tekir.", "Yarım saattir kimse konuşmuyor. Ocağın üstünde suyun sesi var."] },
      { id: "aksam", ad: "Bir demli söyle", dk: 15, tl: 2, etki: "m3",
        olur: ["Tahta masada bardağın gölgesi büyüdü, küçüldü, silindi.", "İnce belli bardağın altından geçen yılın vapur bileti çıktı."] },
    ],
  },
  {
    id: "adl.hatira", tur: "muze", ad: "Dantel Köşk Müzesi", x: 109.5, y: 8.5, yer: "adl.muze", saat: [hm(10), hm(18)],
    karsila: ["Bir duvarda yazlıkçı ailelerin bıraktığı yelpazeler, öbüründe fırtına kayıtları.", "Camın arkasında üç anahtar. Biri çoktan yıkılmış bir köşkün."],
    isler: [
      { id: "ses", ad: "Ada’yla ses kaydını dinle", dk: 25, biri: "adl.ada", etki: "m4 b4",
        olur: ["Gürültünün arasında bir cümle seçtin. “Panjuru kapat, lodos var.”", "Ada kayıt bitti sandı. Biraz sonra tahtada ayak sesleri başladı."] },
      { id: "tarih", ad: "İki yazı birbirinden ayır", dk: 30, zar: ["zihin",4], etki: "m4 zi1", olmazEtki: "m-1",
        olur: ["Fotoğrafta aynı pencere, başka bir sarmaşık. İkinci yazı buldun.", "Vapur tarifesinin kenarındaki kurşunkalem notu yılları ele verdi."],
        olmaz: ["Ön yüzler aynı çıktı. Ada fotoğrafları çevirince farkı gördün."] },
    ],
  },
  {
    id: "adl.kumsal", tur: "manzara", ad: "Maden kıyısı", x: 23.5, y: 26.5, yer: "plaj", saat: [hm(7), hm(22)],
    karsila: ["Tahta basamakların altında genişçe bir taş var. Sular çekilince ortaya çıkıyor.", "Kumda üç ince iz denize inmiş. Martı dönmemiş daha."],
    isler: [
      { id: "sabah", ad: "Sabah kıyısını dolaş", dk: 20, saat: [hm(7), hm(11)], acik: true, etki: "m4",
        olur: ["Dün akşamın ayak izleri gitmiş. Bugünün ilk çiftini bıraktın.", "Sabah güneşinde çakılların arasındaki mavi camı gördün."] },
      { id: "aksam", ad: "Karşı kıyıyı seyret", dk: 25, acik: true, etki: "m5",
        olur: ["Her vapur geçişinde kıyıdaki binaların sudaki kat sayısı değişti.", "Ayakkabını çıkardın. Dönüşte çorabından iki çakıl çıktı."] },
    ],
  },
  {
    id: "adl.tur", tur: "vapurturu", ad: "Ada vapurunun güvertesi", x: 55.5, y: 27.5, yer: "iskele", saat: [hm(6), hm(22)],
    karsila: ["Mendireği dönen ilk vapura hep aynı beş kişi el sallıyor.", "Nazif işaret etti. “Çabuk, üstte daha yer var.”"],
    isler: [
      { id: "erken", ad: "Kışın ilk turuna yetiş", dk: 40, tl: 6, mevsim: "kis", saat: [hm(7, 30), hm(8, 15)], etki: "m5",
        olur: ["Güvertede bir tek sen vardın. Salondan uzanan bir el termosun kapağına çay doldurdu.", "Kışçıların hepsi cam dibini sana bıraktı. Buğuyu silince adanın burnu göründü."] },
      { id: "yazlik", ad: "Yazın gün batımına açıl", dk: 45, tl: 6, mevsim: "yaz", saat: [hm(18, 45), hm(20)], acik: true, etki: "m5",
        olur: ["İskeledeki son güneş lekesini ardında bıraktın. Karşıya dönenlerin güvertesi hâlâ sıcaktı.", "Güneş batarken evlere doğru baktın. Sabah kapalı olan panjurların çoğu açılmıştı."] },
      { id: "kisa", ad: "Adaları güverteden say", dk: 50, tl: 6, saat: [hm(10), hm(17)], acik: true, etki: "m6",
        olur: ["Büyükada arkada kalınca bu kez tepedeki köşkün arka cephesini gördün.", "İki ada bir göründü. Vapur biraz dönünce aradaki suyu seçebildin."] },
      { id: "son", ad: "Nazif’le son yolcuları say", dk: 20, biri: "adl.nazif", etki: "m3 b3",
        olur: ["“Kışın bir eksik çıksa kimin gelmediğini bilirim.” Nazif elindeki listeyi katladı.", "Son bavul da içeri girdi. İskelede yalnızca uğurlayanlar kaldı."] },
    ],
  },
  {
    id: "adl.fayton", tur: "fayton", ad: "Fayton durağı", x: 50.5, y: 18.5, yer: "fayton", saat: [hm(8), hm(19)],
    karsila: ["Tahtada tarife, altında tekir bir kedi. Kedi de tarifeye dâhilmiş gibi oturuyor.", "Haydar Abi iskemleden kalkmadan selam verdi. “Ada küçük, acele büyük. Buyur.”"],
    isler: [
      { id: "dinle", ad: "Durakta otur, dinle", dk: 20, etki: "m4",
        olur: ["Saat kulesi bir şey söyledi, vapur başka bir şey. Durak ikisine de hak verdi.", "Bir aile yarım saat hesap yaptı, sonunda yürüdü. Yokuşun başında hesabı yeniden yaptılar."] },
      { id: "cay", ad: "Haydar Abi’yle çay iç", dk: 25, biri: "adl.arabaci", etki: "b5 m3",
        olur: ["Haydar Abi iki şeker attı, üçüncüyü cebine koydu. Kimin için olduğunu sormadın.", "“Buraya herkes acelesiz gelir, aceleyle gider,” dedi. Kendi çayını da bir dikişte bitirdi."] },
    ],
  },
];
