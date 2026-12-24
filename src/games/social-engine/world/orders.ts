// Work that comes to the house: what can be done at home, with what on the table, for whom, and what they say when it is
// fetched. A neighbour is always the one who asks, for themselves or for somebody they know.
import type { Attr } from "../core/types.ts";

export type Craft = {
  id: string;
  name: string;
  attr: Attr;
  /** What must stand in the flat, and which papers make it worth more. */
  tool: string;
  docs: string[];
  /** Lira for an hour of it, from somebody nobody has heard of yet. */
  hour: number;
  text: string;
  /** What is asked for, and how many hours are in it. {n} is whoever asks. */
  asks: [string, number][];
  good: string[];
  bad: string[];
};
export const CRAFTS: Craft[] = [
  {
    id: "ders", name: "Özel ders", attr: "karizma", tool: "masa", docs: ["lise", "onlisans", "lisans"], hour: 21, text: "Bir masa, iki sandalye, bir de \"bunu nerede kullanacağım\" sorusu.",
    asks: [["Yeğeni kesirlerde kalmış. Kesirler de yeğeninde.", 3], ["İki haftaya yazılı var. Hangi dersten? \"Hepsinden.\"", 5], ["İngilizce konuşmak istiyor. Şimdilik kimseyle değil.", 4], ["Kendi sınava girecek. Yaşını sorma, konuyu sor.", 5], ["Çarpım tablosu. Yedilere kadar gelmiş, yedilerde oturuyor.", 2]],
    good: ["Yazılıdan yetmiş almış. Annesi yetmişi çerçeveletmiş.", "\"Anlatınca kolaymış\" dedi. En iyi yorum buydu.", "Bir soruyu senin çözdüğünden başka türlü çözdü. Doğruydu da."],
    bad: ["Yazılıya aynen senin anlattığın gibi yazmış. Öğretmen altını çizmiş, kırmızıyla.", "Konuyu anlamış ama başka konuyu."],
  },
  {
    id: "tasarim", name: "Tasarım", attr: "maske", tool: "bilgisayar", docs: [], hour: 19, text: "\"Basit olsun ama dikkat çeksin. Sade ama dolu.\"",
    asks: [["Dükkâna logo. \"Modern olsun, dedemin zamanındaki gibi.\"", 4], ["Düğün davetiyesi. İki aile, iki yazı tipi, bir kâğıt.", 3], ["Menü. Fiyatlar boş kalacak, kurşun kalemle yazıyor.", 3], ["Afiş: KAYIP KEDİ. Fotoğrafı yok, tarifi var.", 2], ["Kartvizit. Unvanı daha kararsız, dört unvan sığsın.", 2]],
    good: ["\"Tam istediğim gibi\" dedi. İstediğini ilk defa o zaman gördü.", "Üç kişi kimin yaptığını sormuş. Birine söylemiş, o da herkese.", "Kediyi bulmuşlar. Afişteki kediye benziyormuş."],
    bad: ["\"Güzel. Şimdi bir de öbür türlüsünü görelim.\" Öbür türlüsü yok.", "\"Biraz daha büyük\" dedi. Kâğıttan büyük oldu."],
  },
  {
    id: "yazilim", name: "Yazılım", attr: "zihin", tool: "bilgisayar", docs: ["teknik", "lisans"], hour: 27, text: "Çalışıyorsa dokunma. Çalışmıyorsa sen dokunmuşsundur.",
    asks: [["Berbere randevu sayfası. \"Ama herkes aynı saate yazılsın istemem.\"", 7], ["Stok tablosu. Şimdiki tablo bir defter, defterin yarısı yok.", 6], ["Derneğe üye listesi. Yarısı rahmetli, silinmesinler.", 5], ["Yavaş bilgisayar. İçinden on dört araç çubuğu çıktı.", 2], ["Pazarcıya hesap uygulaması. Kendisi zaten akıldan yapıyor, denetlemek istiyor.", 6]],
    good: ["Çalıştı. İkiniz de bir süre ekrana saygıyla baktınız.", "Bir haftadır bozulmamış. \"Bozuk mu?\" diye aradı.", "\"Bunu bizim oğlan da yapardı\" dedi, iki kat hızlı ödedi."],
    bad: ["Onda çalışmıyor. Sende çalışıyor. Bu cümleyi beş kere kurdun.", "Ayın otuz birinde çöküyormuş. Bugün otuz biri."],
  },
  {
    id: "dikis", name: "Dikiş", attr: "irade", tool: "dikis", docs: ["usta"], hour: 16, text: "Sökük küçükken gel, derler. Kimse küçükken gelmez.",
    asks: [["Perde. Pencere yamuk, perde düz duracak.", 3], ["Üç pantolon, beş ayrı paça ölçüsü.", 2], ["Gelinlik daralacak. Düğün cumartesi, gelin kararlı.", 5], ["Takım elbise genişleyecek. \"Kumaş çekmiş.\"", 3], ["Okul gösterisi: on iki papatya, bir arı.", 6]],
    good: ["Aynaya yandan baktı, sonra öbür yandan. Para konuşulmadan ödendi.", "Papatyalar sahnede dağılmadı. Arı dağıldı, o başkasının işiydi.", "\"Eskisinden iyi\" dedi. Eskisi zaten kötüydü ama olsun."],
    bad: ["Bir paça üç parmak kısa. Moda diyemedin.", "Perde duvarla değil, seninle uyumlu: ikisi de yamuk."],
  },
  {
    id: "tamir", name: "Tamir siparişi", attr: "beden", tool: "tezgahcik", docs: ["teknik", "usta"], hour: 17, text: "Kapına bırakılan her şeyin bir vidası eksiktir.",
    asks: [["Radyo. Tek kanal çekiyor, o da cızırtı.", 2], ["Dedesinin saati. Dedesi kadar geç kalıyor.", 3], ["Ütü. \"Çalışıyor ama kokuyor.\" Kokunun adı kablo.", 2], ["Oyuncak tren. Raydan çıkmış, sahibi de.", 2], ["Bisiklet. Freni yok, zili var. \"Zile basınca açılıyorlar.\"", 3]],
    good: ["Radyo iki kanal çekiyor artık. İkisi de aynı türkü.", "Saat doğru gösteriyor. Aile telaşa kapıldı.", "Çocuk treni aldı, seni unuttu. Doğrusu da bu."],
    bad: ["Çalıştı, sonra sustu, sonra içinden bir parça düştü. Parça senin tornavidanın ucuymuş.", "Tamir oldu ama artık yalnız çarşambaları çalışıyor."],
  },
];
export const craftOf = (id: string): Craft => CRAFTS.find((q) => q.id === id) ?? CRAFTS[0];

/** What can be had at the door: a dish, what it costs, how much of a hunger it takes, and whose kitchen it is from. */
export const DISHES: [id: string, name: string, price: number, food: number, from: string][] = [
  ["corba", "Mercimek, iki limon", 7, 38, "Zeki Usta"], ["lahmacun", "İki lahmacun, bol yeşillik", 11, 55, "Has Fırın"], ["pide", "Kıymalı pide", 15, 70, "Has Fırın"], ["kofte", "Köfte, piyaz, ayran", 21, 80, "Zeki Usta"], ["ev", "Günün ev yemeği", 14, 66, "Zeki Usta"], ["tatli", "Fırın sütlaç", 8, 22, "Zeki Usta"],
];
