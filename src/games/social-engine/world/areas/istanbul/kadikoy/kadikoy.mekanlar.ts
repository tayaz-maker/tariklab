// KADIKÖY after the shops: a cellar that is a club, a tavern with its tables by the water, a bar under the records, the opera, a tea garden that has seen
// every break-up of Moda, and the fish market before it opens. No pavyon: nobody here would know what to do with one. Prices are those of 2017.
import { hm } from "../../../../core/time.ts";
import { SIX } from "../../../kisi.ts";
import type { Mekan } from "../../mekan.ts";

/** Wednesday to Saturday. */
const GECE = 4 + 8 + 16 + 32;

export const MEKANLAR: Mekan[] = [
  {
    id: "kad.gece", tur: "kulup", ad: "Bodrum Sahne", x: 77.4, y: 20.5, yer: "kad.bodrum", saat: [hm(22), hm(5)], gunler: GECE, giris: 25,
    karsila: [
      "Merdiven dar, bas geniş. Göğüs kafesinden içeri girdi, sen arkasından.",
      "Kapıda Ruhi Abi damgayı bastı. “Mürekkep çıkar, gece çıkmaz.”",
      "Duvarda yirmi yılın afişi üst üste. En alttakinin tarihi yırtık, saati duruyor.",
    ],
    isler: [
      { id: "kulis", ad: "Ruhi Abi’yle kulise gir", dk: 25, etki: "m6 b4 i1", biri: "kad.ruhi",
        olur: ["Kulis bir dolap kadar. Üç grup aynı anda ısınıyor, biri yanlış şarkıya ısınmış.", "Ruhi Abi eski bir set listesi çıkardı. “Bu adamlar şimdi dişçi,” dedi, gururla."] },
      { id: "kabin", ad: "Kabine parça fısılda", dk: 10, zar: ["maske", 6], etki: "m8 i2 ma2", olmazEtki: "m-2",
        olur: ["Parça girdi, bütün pist aynı anda bağırdı. Kimin istediğini bir sen biliyorsun.", "DJ başını salladı, iki parça sonra çaldı. Gelip sana baktı. Haklıydın."],
        olmaz: ["DJ kulaklığını kaldırdı, dinledi, geri taktı. İki saat konuşulacak bir sessizlikti."] },
      { id: "duvar", ad: "Duvar dibinde nefes al", dk: 20, etki: "m3 e6",
        olur: ["Ter, neon, buğulu ayna. Aynaya biri “buradaydım” yazmış, tarihsiz.", "Yanına oturan ayakkabısını çıkardı. “Bir şarkı dinlensinler,” dedi. Ayakları için."] },
    ],
    dedikodu: ["{ad} sabaha karşı Kadife Sokak’tan çıkmış. Kulağı hâlâ çalıyormuş.", "{ad} için Bodrum’da yer açmışlar pistte. Kendiliğinden."],
  },
  {
    id: "kad.kupeste", tur: "meyhane", ad: "Küpeşte", x: 67, y: 25.9, yer: "kupeste", saat: [hm(18), hm(1, 30)],
    karsila: [
      "Masa suya bir karış. Örtünün ucu ıslak, kimse şikâyetçi değil.",
      "Garson mezeleri tepside gezdirdi. Parmağınla değil, bakışınla seçtin.",
      "Vapur geçti, kadehlerdeki su da onunla gitti, sonra döndü.",
    ],
    isler: [
      { id: "sofra", ad: "Üç meze söyle, acele etme", dk: 80, tl: 48, etki: "m8 t40 a1 v1",
        olur: ["Fava, lakerda, bir de deniz börülcesi. Üçü bitene kadar iki kişiyi affettin.", "Kavunu en sona bıraktın. En son hiç gelmedi, vapurlar bitti yine de gelmedi.", "Yan masa bir türküye başladı. Bilmeyen de girdi, bilen sustu dinledi."] },
      { id: "rustem", ad: "Balıkçı Rüstem’i masaya çağır", dk: 60, tl: 35, etki: "m7 t25 a1 b5", biri: "kad.rustem",
        olur: ["Rüstem balığı görünce kokladı. “Bunu ben tuttum,” dedi. Selam verdi balığa, yemedi.", "Rüstem lodosu parmağıyla ölçtü. Yarın çıkmayacakmış denize. Bir tane daha söylediniz."] },
      { id: "kadeh", ad: "Kalkıp iki söz söyle", dk: 15, zar: ["karizma", 6], etki: "m7 i3 ka3", olmazEtki: "m-3 ka1",
        olur: ["“Gidenlere değil, gelmeyenlere,” dedin. Kıyı sustu. Sonra bütün masalar kalktı.", "Kısa kestin. Bir amca gözünü sildi, sonra limonu suçladı."],
        olmaz: ["Söze güzel başladın. Ortasında vapur düdüğü çaldı, sonunu düdük söyledi.", "“Ben çok konuşmam,” dedin, yirmi dakika konuştun."] },
    ],
    dedikodu: ["{ad} dün gece Küpeşte’den en son kalkmış. Sandalyeyi de masaya dayamış, terbiyeli.", "{ad} için garson “suyu az, sözü çok” demiş. İltifatmış."],
  },
  {
    id: "kad.falso", tur: "bar", ad: "Falso", x: 66.6, y: 9.5, yer: "falso", saat: [hm(19), hm(2)],
    karsila: [
      "Plak Pasajı’nın altı. Kural tek: doğru basan alkışlanmaz.",
      "Tezgâhın arkasındaki plak ters dönüyor. Kimse düzeltmemiş, böyle daha iyiymiş.",
    ],
    isler: [
      { id: "mikrofon", ad: "Açık mikrofona çık", dk: 20, enerji: 6, zar: ["maske", 4], etki: "m9 i2 ma3", olmazEtki: "m4 ma2",
        olur: ["Yanlış yerden girdin, orada kaldın. Salon seni takip etti. Artık şarkı öyle.", "Sesin çatladı. Tam o yerde bütün bar ayağa kalktı."],
        olmaz: ["Her notaya doğru bastın. Kibar bir sessizlik oldu. Biri “olur öyle” dedi.", "Tertemiz söyledin. Barda buna acıdılar, bir bardak su getirdiler."] },
      { id: "plak", ad: "Sado Abi’yle plak seç", dk: 35, etki: "m6 b4 zi1", biri: "kad.sadettin",
        olur: ["Sado Abi iğneyi koydu. Üç dakika konuşmadı. Bitince “işte bu yüzden boşandım,” dedi.", "Çizik bir plak seçtin. Aynı yerde takılıyor, aynı yerde güldünüz. On bir kere."] },
      { id: "kose", ad: "Köşedeki koltuğa göm kendini", dk: 40, etki: "m5 e4",
        olur: ["Koltuk seni yuttu. Yarım saat sonra bir çatal, bir küpe ve huzur buldun.", "Nilay karşıda bir şey çiziyor. Peçeteyi bıraktı gitti. Sensin, burnun büyük."] },
    ],
    dedikodu: ["{ad} Falso’da mikrofona çıkmış. Yanlış söylemiş, yani çok iyi söylemiş.", "Plak Pasajı’nın altında {ad} diye bir ses konuşuluyor."],
  },
  {
    id: "kad.perde", tur: "sahne", ad: "Süreyya Operası", x: 81.2, y: 9.5, yer: "kad.opera", saat: [hm(19), hm(22, 30)], gunler: SIX, giris: 20,
    karsila: ["Merdiven mermer, avize yüz yaşında. Mantonu alan kadın sana numarayı değil, iyi akşamı verdi.", "Orkestra akort yapıyor. En sevdiğin bölüm burası, kimseye söylemiyorsun."],
    isler: [
      { id: "temsil", ad: "Balkondan temsili izle", dk: 120, etki: "m8 zi2 v2",
        olur: ["Üçüncü perdede herkes ölecekti, biliyordun. Yine de bir ihtimal dedin.", "Yanındaki amca bütün operayı içinden söyledi. Yalnız bir yerde sesli çıktı, doğru yerdi.", "Alkış bitmedi. Perde beş kere açıldı, altıncıda temizlikçi selam verdi."] },
      { id: "derin", ad: "Soprano Derin’e çiçek götür", dk: 20, tl: 12, etki: "m6 b6 i1", biri: "kad.derin",
        olur: ["Derin korodan. Çiçeği görünce solistin sandı. “Sana,” dedin. Sesi ilk kez kısıldı.", "Derin çiçeği aldı, bir la verdi. Koridor hâlâ çınlıyor."] },
      { id: "yer", ad: "Boş locaya kay", dk: 30, zar: ["sokak", 5], etki: "m6 so2", olmazEtki: "m-3 i-1",
        olur: ["Kadife koltuk, altın yaldız, kimse yok. Bir perdelik konttun.", "Yer gösterici seni gördü. Feneri başka tarafa tuttu."],
        olmaz: ["Loca boş değilmiş. İki kişi vardı, onlar da oraya kaymış. Üçünüzü birden çıkardılar."] },
    ],
    dedikodu: ["{ad} dün operadaymış. Çıkışta Bahariye’yi mırıldanarak yürümüş.", "{ad} Süreyya’da yanlış yerde alkışlamış. Arkasından herkes alkışlamış."],
  },
  {
    id: "kad.bahce", tur: "caybahcesi", ad: "Fikret’in Çay Bahçesi", x: 98.7, y: 20.5, yer: "kad.cay", saat: [hm(8), hm(23)],
    karsila: ["Masalar denize bakıyor, sandalyeler birbirine. Fikret Usta hiçbirini düzeltmiyor.", "Burada üç kuşak ayrılmış, ikisi barışmış. Ağaca sormuşsun, ikinci masa diyor."],
    isler: [
      { id: "semaver", ad: "Semaver söyle", dk: 45, tl: 14, etki: "m6 e5 t5",
        olur: ["Semaver geldi, buhar gözlüğüne yürüdü. Bir süre hiçbir şey görmemek de iyi.", "Yedinci bardakta Adalar göründü. Sekizincide yakınlaştı."] },
      { id: "falci", ad: "Huriye Hanım’a fincanını uzat", dk: 25, tl: 8, etki: "m5 b4 v1", biri: "kad.huriye",
        olur: ["Fincanda bir kuş gördü, bir de yol. “Kuş sensin, yol belediyenin,” dedi.", "Uzun uzun baktı. “Bulaşığı biriktiriyorsun,” dedi. Bunu fincandan mı anladı, sormadın."] },
      { id: "tavla", ad: "Tavlada talihini dene", dk: 40, zar: ["zihin", 5], etki: "m6 i1 zi2", olmazEtki: "m-1 zi2",
        olur: ["Son zar düşeş. Karşındaki tavlayı kapattı, açtı, bir daha baktı.", "Kazandın. Yenilen çayları söyledi, sonra senin şekerini de o attı."],
        olmaz: ["Mars oldun. Seyreden üç kişi üç ayrı hata söyledi, üçü de haklıydı."] },
    ],
  },
  {
    id: "kad.mezat", tur: "balik", ad: "Balık Pazarı mezadı", x: 31.7, y: 20.5, yer: "kad.balik", saat: [hm(5), hm(20)],
    karsila: ["Buzun üstünde kırk gümüş göz. Hepsi senden önce uyanmış.", "“Derya kuzusu bunlar!” Kuzular hiç oralı değil."],
    isler: [
      { id: "mezat", ad: "Mezatta bir kasaya el kaldır", dk: 20, tl: 18, saat: [hm(5), hm(9)], zar: ["karizma", 5], etki: "p34 m4 so2", olmazEtki: "m-2 so2",
        olur: ["Kasa sende kaldı. Kapıdaki lokanta iki katına aldı, daha soğumadan.", "Bir kaş oynattın, bütün mezat durdu. Rüstem uzaktan gülüyor."],
        olmaz: ["Burnunu kaşıdın. Bir kasa istavrit senin oldu. Kedilere dağıttın, bayram ettiler."] },
      { id: "ekmek", ad: "Balık ekmek ye", dk: 15, tl: 9, saat: [hm(10), hm(20)], kere: 2, etki: "t35 m3",
        olur: ["Soğan burnuna, limon gözüne, balık kalbine. Sırayla geldi, sıra doğruydu.", "Yarım ekmek, bütün mutluluk. Bir martı bu hesabı bozmaya çalıştı."] },
      { id: "ayikla", ad: "Rüstem’e hamsi ayıkla", dk: 45, enerji: 6, etki: "m4 b5 be1 p15", biri: "kad.rustem",
        olur: ["Üç kilo ayıkladın. Rüstem ellerine baktı. “Oldu,” dedi. Ondan bu bir nişan.", "Kılçığı tek hamlede çektin. Yan tezgâhtan ıslık geldi. Ellerin bir hafta kokacak."] },
    ],
    dedikodu: ["{ad} gün doğmadan mezattaymış. Eve kediler eşlik etmiş.", "{ad} için Rüstem “eli yatkın” demiş, sonra lafını geri almamış."],
  },
  {
    id: "kad.macgunu", tur: "tribun", ad: "Doksan Artı’dan maça", x: 61.4, y: 20.5, yer: "kad.kahve", saat: [hm(12), hm(23, 30)],
    karsila: [
      "Kahvenin camı sarı lacivert buğulanmış. İçeride üç televizyon, tek bir maç, kırk ayrı hakem var.",
      "Amigo Cihat kapıda sesini ısıtıyor. Karşıdaki terzi ölçü alırken iğneyi bırakıp bekledi.",
      "Dereye kadar herkes yürür, dolmuş boşuna bekler. Yolun yarısı zaten tezahürat.",
    ],
    isler: [
      { id: "beste", ad: "Cihat’la yeni beste dene", dk: 30, biri: "kad.cihat", zar: ["karizma", 5], etki: "m6 b5 ka2", olmazEtki: "m1 b1",
        olur: ["Üç dize, bir “oley”. Cihat dördüncüsünde başını salladı, sokak beşincisinde ezberlemişti.", "“Bu olur,” dedi Cihat. Kahveci bardakları masaya aynı ölçüde bıraktı."],
        olmaz: ["Kafiye “lacivert”e takıldı. Kırk kişi düşündü, yalnız “cevher” çıktı."] },
      { id: "tekrar", ad: "Geçen haftanın golünü izle", dk: 25, tl: 5, etki: "m4 t2",
        olur: ["Gol on dokuzuncu kez oldu. On dokuzuncuda da ofsayt mı diye bakıldı.", "Yavaş çekimde top bir türlü girmedi. Kahvenin yarısı ayağa kalktı, girdi."] },
      { id: "atki", ad: "Yavuz’dan bir atkı seç", dk: 15, tl: 18, etki: "m4 i1", biri: "kad.yavuz",
        olur: ["Yavuz iki atkı çıkardı. Biri yeni, biri uğurlu. Uğurlu olan daha pahalıydı.", "Atkıyı taktın, kaşındırdı. “Şampiyonluk kaşıntısı,” dedi Yavuz, “geçmez.”"] },
    ],
    dedikodu: ["{ad} Doksan Artı’da ofsayt çizmiş, masaya, tebeşirle. Çizgi hâlâ duruyor.", "{ad} golü önceden bildi diyorlar. Televizyon üç saniye geriden geliyormuş."],
  },
  {
    id: "kad.fici", tur: "lezzet", ad: "Nimet Turşuları", x: 42.2, y: 20.5, yer: "kad.tursu", saat: [hm(9, 30), hm(20, 30)],
    karsila: [
      "Kavanozlar rafa renk sırasıyla dizilmiş. En üstteki kırmızıya kimse bakmıyor, o da kimseye.",
      "Fıçının kapağı kalktı. Kaldırımdaki üç kişi aynı anda yutkundu.",
    ],
    isler: [
      { id: "su", ad: "Bir bardak acılı turşu suyu iç", dk: 10, tl: 3, kere: 2, etki: "m3 a-6",
        olur: ["İlk yudumda gözün yaşardı, ikincide yol açıldı. Üçüncüde dün akşamı affettin.", "Nimet Hanım bardağa baktı, sana baktı. “Bitirdiysen bir şeyin yok,” dedi."] },
      { id: "sokak", ad: "Çarşıda ayaküstü ye", dk: 25, tl: 14, etki: "t34 m5",
        olur: ["Yarım ekmek, üç midye, bir turşu. Oturacak yer yoktu, karnın bunu sorun etmedi.", "Kokoreççi satırı vurdu, sen adım uydurdun. Çarşıda herkes biraz öyle yürüyor."] },
      { id: "fici", ad: "Nimet Hanım’a fıçı taşı", dk: 40, enerji: 9, biri: "kad.nimet", zar: ["beden", 5], etki: "m4 b6 be1 p25", olmazEtki: "m1 b2",
        olur: ["Fıçı yerine oturdu, bir damla dökülmedi. Nimet Hanım cebine bir kavanoz koydu, cep de kabul etti.", "“Eğilme, çök,” dedi. Çöktün, kalktın. Altmış üç yaşında, senden önce kalkmıştı."],
        olmaz: ["Fıçı bir karış kaydı. Pantolonun artık acılı. “Yakıştı,” dedi Nimet Hanım."] },
    ],
  },
];
