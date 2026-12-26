// What is said over an open bonnet: the workshop in Tulumba Sokak, the row of doors in Selvi Yokuşu, and the last Saturday of the month down
// on the quay. What each thing does to a machine is in sim/street/wheels.ts (MODS); when what happens, in sim/street/garage.ts. It comes after the first
// screen (core/late.ts).
import type { Way } from "../work/moments.ts";
import type { Extra } from "../time/fairs.ts";

/** What can be done to it, as the master calls it. */
export const WORK: Record<string, { name: string; not: string; bitti: string }> = {
  jant: { name: "Jant", not: "Arabaya değil, kaldırıma göre seçilir.", bitti: "Jantlar takıldı. Usta bir tanesini gömleğiyle sildi, kendini gördü, beğendi." },
  yazilim: { name: "Motor ayarı", not: "Daha hızlı kalkar, biraz da hızlı gider. Garantisi ustanın sözü.", bitti: "Motor artık öksürmüyor, boğazını temizliyor." },
  egzoz: { name: "Egzoz", not: "Üst kat duyar, alt kat titrer.", bitti: "Egzoz takıldı. Mahallede iki pencere açıldı; biri senin için, biri sana karşı." },
  yay: { name: "Yay ve amortisör", not: "Virajda yatmaz. Kasiste her taşı tanırsın.", bitti: "İki parmak alçaldı. Kasislerle aranız açıldı." },
  cam: { name: "Cam filmi", not: "Sen dışarıyı görürsün; dışarısı da merak eder, memur da.", bitti: "Camlar karardı. İçeride kim var, sen bile tam göremiyorsun." },
  ses: { name: "Ses sistemi", not: "Bagaj artık bagaj değil.", bitti: "Bas geldi, ayna düştü. Usta \"ayarı yapılır\" dedi; aynanın." },
  neon: { name: "Alt neon", not: "Gece yol arkadaşın bir ışık. Mor, elbette.", bitti: "Neon yandı. Bir kedi önce ışığa, sonra sana baktı; ışığı seçti." },
};
/** The colours, by number (render/wheels.ts: PAINT). */
export const COLOURS = ["kırmızı", "zümrüt", "sarı", "mavi", "kırık beyaz", "mor"];
export const SHOP = {
  title: "Tulumba Kaporta", sub: "Tulumba Sokak'ın dibinde bir kepenk. Selami Usta her arabayı tanır, sahibini pek sormaz. 09:00–22:00.",
  kapali: "Kepenk inik. Arkasından radyo sesi geliyor; radyo da kapalıyız diyor.",
  bos: "Arabayı kapıya kadar getir; usta uzaktan teşhis koymuyor.",
  kirala: "\"Bu Rasim'in scooter'ı,\" dedi usta, eldivenini çıkarırken. \"Ona da dokunursam kiminle çay içerim?\"",
  is: "Selami Usta anahtarı aldı, bir bezin içine sardı. \"{saat} gibi gel. Erken gelirsen erken sorarsın, geç biter.\"",
  hazir: "Selami Usta: {arac} hazır, kapının önünde. Bir şey daha söylerdim ama telefonla olmaz.",
  boya: ["{renk} kurudu. Bir yere dokunma, öbür yerlere bakabilirsin.", "Boya bitti: {renk}. Usta kapıyı kapattı, araba bir an durdu, sanki kendini yeni görüyordu."],
  plaka: "Plaka değişti. Yeni numara çok sıradan; ustanın en çok övündüğü tarafı bu.",
  plakaYok: "\"O iş için önce seni tanımam lazım,\" dedi usta. Tanımak istemediğini de belli etti.",
  dolu: "Usta rafları gösterdi: iki kapı, bir direksiyon, yarım bagaj. \"İki haftaya,\" dedi. \"Bunlar bir yer değiştirsin.\"",
  parca: ["Yarım saat sonra araba yoktu. Raflar biraz daha doluydu, cebin de. {tl}.", "Usta kapıyı söktü, kapı kapı diye bir rafa girdi. Gerisi de öyle. {tl}."],
};
export const DOORS = {
  title: "Han Garajları", sub: "Selvi Yokuşu'nda üç kepenk, bir asma kilit. Kira aylık; kilidin anahtarı iki tane, biri kayıp.",
  tut: "Üçüncü kepenk senin. İçeride eski bir takvim, bir sandalye, bir de \"buraya park etme\" tabelası vardı.",
  birak: "Anahtarı geri verdin. Kepenk senden sonra biraz daha gıcırdadı.",
  dolu: "Üç araç sığar, dördüncünün aynası dışarıda kalır.",
  uzak: "Aracı kapının önüne getir; garaj ayağına gelmiyor.",
  girdi: "Kepenk indi. İçerisi serin, benzin kokuyor. Burada kimse bir şey aramaz, sen dahil.",
  girdiSiren: "Farları söndürdün, kepengi içeriden çektin. Siren kapının önünden geçti, bir an yavaşladı, sonra karşı yokuşu denedi.",
  cikti: "{arac} gözlerini kısarak güneşe çıktı.",
  goruyorlar: "Peşindekiler kepengi de görür. Önce gözden kaybol.",
  kira: "Han Garajları: bu ayın kirası çekildi, {tl}.",
  attilar: "Han Garajları: kira gelmeyince kepengi açtık, araçları kapının önüne dizdik. Kusura bakma, kilit de bizde kaldı.",
};

/** The last Saturday of the month: what it is like, and what there is to do there once. */
export const MEET = {
  title: "Sahilde buluşma", sub: "Ayın son cumartesisi, 22:00'den sonra. Altı kaput açık, altı kişi aynı motora bakıyor; motor da sıkıldı.",
  duyuru: "Bu gece sahilin doğu ucunda araç buluşması var. Herkes \"öylesine geldim\" diyecek, kimse öylesine gelmeyecek.",
  davet: "Bu gece sahildeyiz, doğu ucu. Ondan sonra gel, ışıkları yak gel. Boş gelme; boş gelirsen de gel.",
  arabasiz: "Arabasız da gelinir. Kaputun değil, elin boş kalıyor.",
};
export type Turn = { id: string; label: string; not: string; way: Way };
/** Fits only whoever has come on or in something, whoever has something that is heard, or anybody. */
export const TURNS: (Turn & { need?: "arac" | "ses" | "egzoz" })[] = [
  { id: "goster", need: "arac", label: "Kaputu aç, sıraya gir", not: "Kaç baş dönecek: gösterişi ve anlatışı.", way: ["", ["karizma", 5], "Üçüncü sıradaydın, ikinci oldun, sonra biri el feneriyle geldi: birinci. Fener senindi.", "m8 i3 s2", "Altıncı oldun. Beşinci bir bisikletti; ama iyi bisikletti.", "m1 s1"] },
  { id: "ses", need: "ses", label: "Ses yarışına gir", not: "Bagajlar açılır, kuşlar kalkar.", way: ["", ["beden", 4], "Bas vurdu, deniz bir adım geri çekildi. Kupayı bir termosla verdiler.", "m7 s2", "Hoparlörün teki sustu. Öbürü iki kişilik çaldı; yetmedi.", "m2"] },
  { id: "gaz", need: "egzoz", label: "Yerinde gaz ver", not: "Duran arabanın en hızlı hâli.", way: ["", ["sokak", 4], "Egzoz üç kere patladı, dördüncüsü alkıştı. Üst sokaktan biri de katıldı; o alkışlamıyordu.", "m6 s2 i1", "Motor sustu, sessizlik uzadı. \"Bujidir,\" dedi altı kişi aynı anda.", "m-1 s1"] },
  { id: "muhabbet", label: "Kaputlara bak, sohbet et", not: "Her cümle \"benimki\" diye başlar.", way: ["", null, "Bir saat motor konuştun. Eve dönerken bir motorun olmadığını fark ettin; canın istedi.", "m5 s3"] },
  { id: "cay", label: "Çay dağıt", not: "Termos kimde ise gecenin sahibi odur.", way: ["", null, "On beş bardak. \"Sen kimdin?\" dediler, \"çaycı,\" dedin. Artık seni öyle tanıyorlar.", "m4 s2 i1 p-10"] },
];
/** A light at the end of the quay, and everybody's hands on their keys. */
export const RAID = {
  text: "Sahil yolunun ucunda mavi ışık. On beş kişi aynı anda \"ben öylesine geldim\" dedi; motorlar aynı anda çalıştı.",
  kal: "Belgeleri uzattın. Memur kaputa baktı, elini cebine soktu: \"Güzelmiş. Hadi dağılın.\"",
  dagil: "Kalabalıkla dağıldın. On beş araba on beş yöne gitti; sahilde bir termos kaldı.",
};

/** What they have come in, for whoever draws it: what, its colour, what is on it, where, and which way it points. */
export const SHOWN: { k: string; col: number; mod: string[]; x: number; y: number; a: number }[] = [
  { k: "araba", col: 0, mod: ["jant", "neon", "yay"], x: 104.6, y: 25.1, a: -1.2 }, { k: "araba", col: 5, mod: ["jant", "cam"], x: 107.2, y: 25.1, a: -1.2 }, { k: "motor", col: 2, mod: ["neon"], x: 109, y: 25.3, a: -1.1 },
  { k: "araba", col: 3, mod: ["jant", "neon", "ses"], x: 113, y: 25.1, a: -1.9 }, { k: "panelvan", col: 1, mod: ["ses"], x: 116.4, y: 25.1, a: -1.9 },
];
const man = (i: number, x: number, y: number, fx: number, skin: number, hair: number, style: number, top: number, bottom: number): Extra => ({ id: `bulusma:${i}`, look: { skin, hair, style, top, bottom, build: i % 3, extra: 0 }, x, y, fx, fy: 0 });
/** And whoever stands about there, and is nobody's neighbour. */
export const STANDERS: Extra[] = [man(0, 103.1, 26.1, 1, 1, 0, 1, 8, 1), man(1, 105.9, 26.2, -1, 2, 1, 0, 3, 0), man(2, 106.3, 23.7, 1, 1, 3, 2, 10, 2), man(3, 107.2, 23.6, -1, 0, 2, 4, 1, 1), man(4, 114.7, 26.1, 1, 3, 0, 1, 6, 0), man(5, 115.5, 26.2, -1, 1, 1, 3, 12, 1), man(6, 118.1, 25.6, -1, 2, 0, 5, 4, 2)];

/** Heard at night, once a night. */
export const NOISE = ["Üst kattan bir pencere açıldı, sonra bir tane daha. Egzoz bir tane, uyanan altı kişi.", "Arabandan önce sesin gitti; dönüşte ikisini birden bekleyen bir amca vardı.", "Bir bebek uyandı, bir köpek cevap verdi, bir terlik uçtu. Terlik ıskaladı."];
/** What the young ones write to whoever has something people turn round for. */
export const RIDE = ["o araba senin mi?? {a} çay bahçesindeyim, onunla gel ama", "arabayı gördüm. {a} çay? arabayı da getir, onu ayrıca davet ediyorum"];
