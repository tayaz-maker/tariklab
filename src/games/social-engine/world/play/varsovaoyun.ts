// What only Warsaw has (sim/play/semtoyun.ts): a bazaar in the yard where the first price is said to somebody else, a white boat on the Vistula from May to
// September, and the neons. The city hung up neons when it had little else to hang up; those that still burn are hunted on foot, after dark, two in each
// quarter. The volleyball girl and the turning globe are real ones; the rest are made up.
import type { CARSI, Hat } from "./semtoyun.ts";

/** What the man says of each thing (their names and what may be the matter with them: world/money/goods.ts). */
export const ESYA_PL: Record<string, string> = {
  semaver: "“Doğudan geldi, yürüyerek.” Semaver yorgun görünüyor, olabilir.",
  seker: "“Bir kontesin.” Kontes kutunun altına fiyatını yazmış, silmiş, yine yazmış.",
  hali: "“Bunun üstünde bir düğün oldu.” Hangi köşesinde oturdukları hâlâ belli.",
  tablo: "“Manzara.” Neresinin manzarası, sordun. “Arka taraf,” dedi.",
  saat: "“Trenler buna göre kalkardı.” Trenlerin neden geç kaldığı anlaşıldı.",
  fener: "“Madenden.” İçinde bir avuç kömür tozu var. Hediyesi.",
  plak: "“Polka, tango, bir de konuşma.” Konuşmayı çok övdü, tangoyu geçti.",
  daktilo: "“Ś harfi sağlam.” Demek ki ötekileri de sormak lazım.",
  radyo: "“Uzun dalgası hâlâ çalışıyor.” Kulağını dayadın. Uzaktan biri hava durumu okudu, 1983’ünkini.",
  kamera: "“İçinde film var, hediye.” Yarısı çekilmiş. Kimin tatili bilmiyoruz.",
};
/** What is said otherwise than in a covered bazaar. */
export const CARSI_PL: Partial<typeof CARSI> = {
  inmedi: ["“Yarısı,” dedin. “Hangi yarısı?” diye sordu, eşyayı bıçakla gösterdi. Yan tezgâh güldü.", "Söylediğin rakamı yan tezgâha tekrarladı. Yan tezgâh onun yanındakine. Avlu öğrendi.", "“Bu fiyata ben sana kutusunu veririm.” Kutu da güzeldi aslında."],
  kustu: "Muşambayı üstüne çekti. “Kapalı.” Yanındaki tezgâh açıktı, o da onun.",
  cagirdi: ["Döndün, on adım attın. On birincide “Pan!” diye bir ses. Bütün avlu döndü, sen de.", "Kapıya kadar yürüdün. Arkandan bir çocuk değil, kendisi koştu. Yetmiş yaşında, hızlı.", "Arkana bakmadın. O da bağırmadı, öksürdü. Öksürük indirim demekmiş."],
  gitti: ["Yürüdün. Avlu bitti, Targowa başladı. Tramvay geçti, gururun bindi, sen kaldın.", "On adım, yirmi adım. Dönüp baktın: Aynı şeyi başkasına anlatıyor, daha uzun."],
  aldin: ["Eski bir gazeteye sardı. Gazete de ilginçmiş, onu da ayrıca satmaya kalktı.", "Naylon poşete koydu, poşeti ikinci poşete. “Bunlar bedava,” dedi, en çok ona üzüldü."],
  not: "Avluda fiyat önce havaya söylenir, sonra sana. Ortasını bulan alır.",
};

/** May to September. */
export const WISLA: Hat = {
  ad: "Wisła turu", dugme: "Köprülerin altından dolaş", tl: 18, dk: 60, aylar: [5, 6, 7, 8, 9],
  not: "Beyaz gemi köprü köprü iniyor, sonra akıntıya karşı aynı yolu geri kazanıyor.",
  bitti: "Wisła’da bakmadığın kıyı kalmadı. Kaptan bu sefer dümeni göstere göstere kırdı.",
  defter: "Wisła defterin doldu. Kaptan sana kasketini değil, dürbününü verdi. Ters tutmuşsun, yine de güzeldi.",
  yer: [
    ["Zamek", "Kale sudan bakınca tepeye sonradan konmuş gibi. Öyle de zaten: taş taş yeniden dizmişler."],
    ["Most Śląsko-Dąbrowski", "Üstünden tramvay geçti, altından sen. İkiniz de birbirinizi kısa buldunuz."],
    ["Praga kumsalı", "Şehrin ortasında kum, kumda şezlong, şezlongda bir memur, dizinde evrak."],
    ["Most Świętokrzyski", "Tek ayak, kırk sekiz tel. Yanındaki çift hangi notada olduğunu tartışıyor."],
    ["Kıyıdaki Syrenka", "Kılıcı havada, bütün gemileri tek tek kontrol ediyor. Bizimki geçti."],
    ["Bilim merkezi", "Damında otlar, önünde bir okul gezisi değil, bir emekli kulübü. Robota soru soruyorlar."],
    ["Ulusal Stadyum", "Kırmızı beyaz bir sepet. Yaşlı bir teyze “Üstünü örtsünler, yağmur girer,” dedi. Örtüyorlarmış."],
    ["Floriana’nın iki kulesi", "Karşı kıyıda yan yana iki sivri uç. Sis olunca birbirlerini görmeyip merak ediyorlar."],
    ["Hayvanat bahçesi kıyısı", "Ağaçların arkasından bir ses geldi. Kaptan “Fil,” dedi, güverte sustu, fil tekrar etti."],
    ["Most Gdański", "İki katlı köprü: altta tramvay, üstte arabalar. Alttakiler yukarıya ev sahibi gibi bakıyor."],
  ],
};

/** The neons: in which place of a quarter one sets out from, and what burns there. */
export const NEON: Record<string, { yer: string; isik: [ad: string, soz: string][] }> = {
  srodmiescie: { yer: "srd.sontramvay", isik: [
    ["Voleybolcu kız", "Plac Konstytucji’nin üstünde bir kız top atıyor. Top basamak basamak düşüyor, tam yere değecekken yeniden onun elinde."],
    ["Dönen küre", "Bir damda mavi bir küre dönüyor. Aşağıda taksi bekleyenler bir turda bir ülke seçiyor, taksi gelince vazgeçiyor."],
  ] },
  mokotow: { yer: "mok.kantin", isik: [
    ["KINO’nun K’si", "Sinema kapanmış, K yanıyor. Öğrenciler ne demek olduğuna oy vermiş, “kahve” kazanmış."],
    ["Yeşil haç", "Gece eczanesinin haçı üç kere büyüyor, bir kere küçülüyor. Bakınca başın ağrısı biraz hafifliyor."],
  ] },
  staremiasto: { yer: "stm.nehir", isik: [
    ["Yarım denizkızı", "Kuyruğu yanıyor, üstü sönük. Alttan görenler balıkçı sanıp içeri giriyormuş. Çıkan memnun."],
    ["Şarap bardağı", "Doluyor, doluyor, taşıyor, boşalıyor. Kırk yıldır aynı bardak, kimse “şerefe” dememiş. Sen dedin."],
  ] },
  praga: { yer: "prg.avlu", isik: [
    ["Yumurtlayan tavuk", "Tavuk yanıyor, yumurta düşüyor, yumurta sönüyor. Kırk yılda bir tane bile biriktirememiş, vazgeçmiyor."],
    ["DANCING", "Avlunun dibinde, sarmaşığın altında. Altında kimse dans etmiyordu. Siz üç saniye ettiniz."],
  ] },
  wola: { yer: "wol.kopuk", isik: [
    ["Vardiya oku", "Fabrika gitmiş, ok kalmış: İÇERİ. Gösterdiği yerde bir çamaşırhane var, işler iyiymiş."],
    ["Ampul", "Ampul şeklinde bir neon, ampul fabrikasından. İçinde yanmayan tek yer ampulün teli."],
  ] },
  zoliborz: { yer: "zol.pencere", isik: [
    ["Açılan kitap", "Sayfası çevriliyor, hep aynı sayfa. Bir adam altında durmuş okuyor, başını sallıyor."],
    ["Üç top dondurma", "Pembe, sarı, yeşil, sırayla yanıyor. Eksi sekizde de. Kimse kapatmaya kıyamamış."],
  ] },
  wilanow: { yer: "wil.mola", isik: [
    ["Pembe kuğu", "Göle bakıyor, göldeki de ona. Rüzgâr çıkınca ikisi de titriyor, önce aşağıdaki."],
    ["Son durak", "Tramvay hattının ucunda bir yıldız. Yeni takmışlar, eski görünsün diye bir ucunu söndürmüşler."],
  ] },
};
export const AV = {
  ad: "Neon avı", dugme: "Neon aramaya çık", dk: 40,
  not: "Bu şehir bir zamanlar bakkalına bile neon asmış. Yananları kaldı. Yürüyerek aranır, yukarı bakarak.",
  gunduz: "Gündüz hepsi boru. Hava kararınca gel.",
  burada: "Buranın neonları defterinde. Yine de altından geçtin, cızırtısını duydun.",
  defter: "Neon defterin doldu: on dört ışık, yedi semt. Eve dönerken sokak lambaları sana biraz sönük geldi.",
};
/** When it is dark enough there, month by month. */
export const KARANLIK = [16.5, 17.5, 18.5, 20.5, 21.25, 22, 21.75, 20.75, 19.5, 18.25, 16.5, 16];
