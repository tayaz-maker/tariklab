// The day one moves to another quarter: the lorry at the old door, whoever comes down to it, and the stairs of the new house. {n} is the neighbour,
// {dk} how long the road is, {yer} where to. The marks after an answer: e energy, m peace of mind, p money, i standing, r how one stands with the
// neighbour, k things that break, u everything is put in its place, s a promise to come back within a fortnight.
import type { Attr } from "../../core/types.ts";

export type Yol = [label: string, check: [Attr, number] | null, said: string, fx: string, saidNot?: string, fxNot?: string];
export type Sahne = { ad: string; text: string; ways: Yol[] };
export const KAPI: Sahne = {
  ad: "Taşınma günü",
  text: "Kamyonetin iki tekerleği kaldırımda. Nakliyeci Satılmış Usta kapıya baktı, merdivene baktı, sana baktı. \"Kaçıncı kat?\" Söyledin. \"Asansör?\" Sustun. O da sustu; sonra kemerini sıktı.",
  ways: [
    ["Kolları sıva, beraber taşıyın", ["beden", 4], "Dolap üçüncü basamakta sana yaslandı, sen duvara. İndi. Satılmış Usta elini uzattı: \"Bizde çalış.\" Teklif ciddiydi.", "e-14 m4 i1", "Sehpa merdivenin dönüşünde fikrini değiştirdi. Köşesi gitti, belin de.", "e-18 m-2 k1"],
    ["Çay söyle, battaniyeleri sen tut", null, "İki çay, bir battaniye. Hiçbir şey çizilmedi. \"Çay içirenin eşyası kırılmaz,\" dedi Satılmış Usta. Bilimsel bir şey gibi söyledi.", "p-8 e-5 m2"],
    ["\"Sen bilirsin usta\"", ["karizma", 4], "Bilirmiş. Kırk dakikada ev kamyona girdi, bir de sana yer kaldı.", "e-3 m2", "Bilirmiş gibi yaptı. Kutunun birinden ses geldi; ses küçük parçalıydı.", "e-3 m-3 k1"],
  ],
};
export const VEDA: Sahne[] = [
  {
    ad: "Kapının önü",
    text: "{n} kapıda. Elinde bir tabak, üstünde peçete. \"Yolda yersin,\" dedi. Yol {dk} dakika.",
    ways: [
      ["\"Haftaya gelirim\"", null, "\"Herkes öyle der,\" dedi {n}. Tabağı geri istemedi. Tabak sende rehin.", "r6 m2 s1"],
      ["Sarıl", null, "Uzun sürdü. Kamyonet korna çaldı, ikiniz de duymadınız.", "r9 m3"],
      ["\"Büyütme, {dk} dakikalık yol\"", null, "\"Ben büyütmüyorum,\" dedi {n}. Arkasını döndü. Omuzları büyütüyordu.", "r-3 m-2"],
    ],
  },
  {
    ad: "Son kutu",
    text: "Son kutuyu {n} indirdi. Yere koydu, üstüne oturdu. \"Bu gitmesin,\" dedi. Kutunun üstünde MUTFAK yazıyor.",
    ways: [
      ["Yanına otur", null, "On dakika oturdunuz. Satılmış Usta saatine bakmadı; o da taşındığı evleri sayıyormuş.", "r8 m4 e-1"],
      ["\"İki haftaya kalmaz, çaya gelirim\"", null, "\"Çay demlenir de,\" dedi {n}, \"iki hafta demlenmez.\" Kutudan kalktı.", "r5 m1 s1"],
      ["Kutuyu altından çek", ["karizma", 5], "Güldü. Gülerken kalktı. Kutu geldi, {n} kaldı.", "r5 m3", "Çektin. {n} yere oturdu. Kimse gülmedi; kutu da.", "r-6 m-3"],
    ],
  },
];
/** When nobody was at the door. */
export const YALNIZ = "Satılmış Usta: Kapıda bekledim, kimse yoktu. Anahtar paspasın altındaymış, herkesin olduğu yerde. Eşyan {yer} evinde.{kirik}";
export const KIRIK = " Bir kutu düştü. İçinde ne olduğunu sormadım, sen de sorma: {ne}.";
export const YENI: Sahne[] = [
  {
    ad: "Yeni kapı",
    text: "Kapıyı açtın. Boş ev sesini geri verdi. Merdivenden {n} bakıyor: \"Yeni gelen siz misiniz?\" Kutular da sen de oradasınız; inkâr zor.",
    ways: [
      ["\"Benim. Çay var, bardak yok\"", null, "{n} iki bardak getirdi. Biri sende kaldı. Bu apartmanda bardak böyle el değiştiriyormuş.", "r11 m4 e-2"],
      ["Önce kutular: hepsini yerleştir", null, "Akşama kadar. Son kutudan bir anahtar çıktı; hangi kapının, kimse bilmiyor. Atmadın.", "u1 e-15 m3 r2"],
      ["Selam ver, kapıyı kapat, yere otur", null, "Yere oturdun. Karşı duvarda eski kiracının tablosunun izi var. İz de artık senin.", "m2"],
    ],
  },
  {
    ad: "Yeni kapı",
    text: "Zilin üstünde hâlâ eski kiracının adı yazıyor. {n} kapıda durdu, ada baktı, sana baktı. \"Siz o değilsiniz,\" dedi. Doğru.",
    ways: [
      ["Kâğıda adını yaz, zile yapıştır", null, "Bant yetmedi, {n} yara bandı getirdi. Zilde adın var, üstünde ayıcık.", "r9 m4"],
      ["Önce kutular: hepsini yerleştir", null, "Gece oldu. Ampulü taktın. Ev, ilk defa senin gibi göründü: yorgun, biraz da sarı.", "u1 e-15 m3"],
      ["\"Ben de emin değilim\"", ["karizma", 4], "{n} güldü. \"Burada kimse emin değil,\" dedi. Apartman seni kabul etti.", "r10 m3", "{n} düşündü. \"Emin olunca haber verin,\" dedi ve indi.", "r-2"],
    ],
  },
];
/** The promise that was not kept, a fortnight later. */
export const SOZ = "Haftaya demiştin. Tabağı saymıyorum. Tabak helal.";
export const ES = {
  hayir: "\"Ben buradan bir yere gitmem,\" dedi {n}. Aranız düzelmeden bu konu açılmaz.",
  evet: " {n} camdaki perdenin boyunu sordu; yani razı.",
};
