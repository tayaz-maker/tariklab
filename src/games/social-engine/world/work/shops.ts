// Shops one can have of one's own: the rooms that stand empty, the trades that can be plied in them, what goes on the
// shelves and what stands on the floor. Prices are those of 2017 in lira; the rules that read all this are in sim/work/shop.ts.
import type { Attr } from "../../core/types.ts";
import { hm } from "../../core/time.ts";

/** A room to let or to buy. Its door and its floor are on the map (world/map.ts) under the same id. */
export type Room = {
  id: string;
  /** What it is called, and where it stands ("Pazar Caddesi'nde"). */
  name: string;
  at: string;
  turf: string;
  /** A month's rent, and the price of the whole. */
  rent: number;
  price: number;
  /** How many go past: 1 is an ordinary street. */
  pass: number;
  /** What Nevzat has to say about it. */
  said: string;
};
export const ROOMS: Room[] = [
  { id: "selvi", name: "Selvi Apartmanı'nın altı", at: "Pazar Caddesi'nde", turf: "selvili", rent: 700, price: 168000, pass: 0.95, said: "\"Kırtasiyeciydi, emekli oldu. Rafların izi duvarda duruyor, istersen oradan ölçersin.\"" },
  { id: "cinar", name: "Çınar Apartmanı'nın altı", at: "Pazar Caddesi'nde", turf: "selvili", rent: 850, price: 205000, pass: 1.05, said: "\"Cadde üstü, güney cephe. Bir önceki de böyle demişti, sonra perde taktı.\"" },
  { id: "kosk", name: "Meydan Köşkü", at: "İskele Meydanı'nda", turf: "rihtim", rent: 1150, price: 276000, pass: 1.25, said: "\"Vapurdan inen önünden geçer. Küçüktür ama küçük derler, geçmezler.\"" },
];
export const roomOf = (id: string): Room => ROOMS.find((q) => q.id === id)!;

/** Something sold over the counter. */
export type Ware = {
  id: string;
  name: string;
  /** What one costs from the wholesaler, and what it goes for in a shop that asks a fair price. */
  cost: number;
  price: number;
  /** Days before it is thrown away; none: it keeps. */
  life?: number;
  /** Kept cold. */
  cold?: 1;
  /** How often it is asked for beside the others. */
  w: number;
  /** Hours of the day and months of the year in which anybody wants it. */
  from?: number;
  to?: number;
  months?: number[];
  /** Made that morning, in the quantity that was put on the stove: never ordered. */
  pot?: 1;
  /** Paid by the hour at a place of its own; nothing is used up. */
  hour?: 1;
  /** Has to be made while somebody waits: minutes. */
  make?: number;
  /** Taken home for a whole household: up to so many at once. */
  up?: number;
};
/** Something brought in to be mended, and fetched on the day that was promised. */
export type Mend = { id: string; name: string; parts: number; price: number; mins: number; /** Hard to get right. */ hard: number };
export type Trade = {
  id: string;
  name: string;
  /** What is on the board before the owner has thought of a name. */
  board: string;
  text: string;
  /** Licence, chamber, first fees. */
  paper: number;
  /** Visits a week by somebody young (to 30), grown and old (from 60) who likes the place well enough. */
  rate: [number, number, number];
  /** How many different things go into one basket. */
  basket: [number, number];
  wares: Ware[];
  mends?: Mend[];
  /** What the fitters put in on the first day, by thing (FIX). */
  set: Record<string, number>;
  hours: [number, number];
  /** The neighbour who lives by the same thing. */
  rival: string | null;
  attr: Attr;
  /** What is drawn in the window, and the stripes of the awning. */
  goods: "food" | "tea" | "bread" | "paper" | "tools" | "home" | "plain";
  awning: [string, string];
  ink: [string, string];
  /** A month's electricity and water. */
  power: number;
  /** Customers sit down, and for how long. */
  sit?: [number, number];
  /** Eaten here, it is a meal. */
  meal?: 1;
  /** Months in which it is asked for more, or less, than in the others. */
  season?: Record<number, number>;
  /** Only the owner can do it, and only with a paper or a head for it. */
  own?: { doc: string[]; zihin: number };
};
const ware = (id: string, name: string, cost: number, price: number, w: number, more: Partial<Ware> = {}): Ware => ({ id, name, cost, price, w, ...more });

export const SHOPS: Trade[] = [
  {
    id: "bufe", name: "Büfe", board: "BÜFE", text: "Tost, ayran, gazete. Az yer, çok ayak, her gün aynı yüzler.", paper: 900,
    rate: [10, 8.6, 5], basket: [2, 3], hours: [hm(8), hm(20)], rival: "ilyas", attr: "sokak", goods: "food", awning: ["#e0303a", "#ffd23f"], ink: ["#b3202c", "#fff2d0"], power: 260, meal: 1,
    set: { tezgah: 1, raf: 2, dolap: 1, tostcu: 1 },
    wares: [
      ware("tost", "Kaşarlı tost", 1.6, 4.5, 9, { make: 3, pot: 1, life: 1, up: 2 }), ware("sandvic", "Soğuk sandviç", 2.3, 6, 5, { pot: 1, life: 1 }), ware("portakal", "Portakal suyu", 1.7, 4.5, 4, { make: 2, life: 5 }), ware("ayran", "Ayran", 0.6, 1.5, 7, { life: 7, cold: 1, up: 2 }), ware("su", "Su", 0.3, 1, 6), ware("gazoz", "Gazoz", 1, 2.5, 4, { cold: 1 }),
      ware("gazete", "Gazete", 0.85, 1.25, 3, { life: 1, to: hm(14) }), ware("biskuvi", "Bisküvi", 0.7, 1.5, 3), ware("cikolata", "Çikolata", 1.1, 2.25, 3), ware("sahlep", "Sahlep", 0.9, 3.5, 4, { months: [11, 12, 1, 2] }), ware("dondurma", "Dondurma", 1.1, 3, 5, { months: [5, 6, 7, 8, 9], cold: 1 }),
    ],
  },
  {
    id: "bakkal", name: "Bakkal", board: "BAKKAL", text: "Ekmek, süt, veresiye defteri. Kimse zengin olmaz, kimse aç kalmaz.", paper: 1100,
    rate: [5, 7.4, 7.4], basket: [2, 5], hours: [hm(7, 30), hm(21)], rival: "hatice", attr: "karizma", goods: "food", awning: ["#2f9f5a", "#fff6df"], ink: ["#1f7a45", "#ffffff"], power: 340,
    set: { tezgah: 1, raf: 4, dolap: 1 },
    wares: [
      ware("ekmek", "Ekmek", 0.95, 1.25, 9, { life: 1, up: 4 }), ware("sut", "Süt", 2.5, 3.5, 6, { life: 6, cold: 1, up: 2 }), ware("yumurta", "Yumurta (6'lı)", 2.4, 3.6, 5, { life: 18, up: 2 }), ware("peynir", "Beyaz peynir", 6.2, 9.5, 5, { life: 18, cold: 1 }),
      ware("sebze", "Sebze", 2, 3.5, 6, { life: 4, up: 4 }), ware("makarna", "Makarna", 1.05, 1.75, 4, { up: 4 }), ware("cayp", "Çay (paket)", 11, 15.5, 2), ware("deterjan", "Deterjan", 7.6, 11.5, 2), ware("gazoz", "Gazoz", 1, 2.5, 4, { cold: 1, up: 3 }), ware("cips", "Cips", 1.3, 2.5, 4, { up: 3 }),
    ],
  },
  {
    id: "kafe", name: "Kahve dükkânı", board: "KAHVE", text: "Üç masa, bir makine. İnsan kahveye değil, oturmaya para verir.", paper: 1600,
    rate: [4.9, 3.7, 1.8], basket: [1, 3], hours: [hm(10), hm(22)], rival: "riza", attr: "karizma", goods: "tea", awning: ["#5a3018", "#ffe0a0"], ink: ["#3a1f14", "#ffd98a"], power: 420, sit: [22, 48],
    set: { tezgah: 1, makine: 1, masa: 3, raf: 2, bitki: 1 },
    wares: [
      ware("kahve", "Filtre kahve", 1.1, 6, 9, { make: 2 }), ware("sutlu", "Sütlü kahve", 1.7, 7.5, 6, { make: 3 }), ware("caybardak", "Çay", 0.2, 2, 5), ware("kek", "Havuçlu kek", 2, 6, 6, { pot: 1, life: 1 }), ware("kurabiye", "Kurabiye", 0.9, 3, 4, { life: 6 }),
      ware("limonata", "Limonata", 1, 5.5, 5, { months: [5, 6, 7, 8, 9], pot: 1, life: 1 }), ware("sicakcik", "Sıcak çikolata", 1.5, 7, 5, { months: [11, 12, 1, 2, 3], make: 2 }),
    ],
  },
  {
    id: "lokanta", name: "Ev yemekleri", board: "EV YEMEKLERİ", text: "Sabah altı tencere, akşam boş tencere. Boşalmayan, zarardır.", paper: 1500,
    rate: [4.6, 4.9, 3.3], basket: [2, 3], hours: [hm(11), hm(20)], rival: "zeki", attr: "irade", goods: "food", awning: ["#d8322f", "#fff6df"], ink: ["#a32a2a", "#fff2d0"], power: 520, sit: [18, 30], meal: 1,
    set: { tezgah: 1, ocak: 1, masa: 3, dolap: 1 },
    wares: [
      ware("corba", "Günün çorbası", 1.3, 5, 7, { pot: 1, life: 1 }), ware("kuru", "Kuru fasulye", 2.7, 8, 7, { pot: 1, life: 1 }), ware("pilav", "Pilav", 0.9, 4, 6, { pot: 1, life: 1 }), ware("kofte", "Köfte", 5.2, 13, 5, { pot: 1, life: 1 }),
      ware("zeytin", "Zeytinyağlı", 2.4, 7.5, 4, { pot: 1, life: 1 }), ware("tatli", "Sütlaç", 1.5, 5, 4, { pot: 1, life: 1 }), ware("ayran", "Ayran", 0.6, 1.5, 6, { life: 7, cold: 1 }),
    ],
  },
  {
    id: "kirtasiye", name: "Kırtasiye ve kitap", board: "KIRTASİYE", text: "Defter, kitap, hediye. Eylül gelince anlarsın.", paper: 900,
    rate: [3, 2.3, 1.6], basket: [1, 4], hours: [hm(8, 30), hm(19, 30)], rival: "nurettin", season: { 9: 2.1, 10: 1.3, 2: 1.4, 6: 0.8, 7: 0.6, 8: 0.9, 12: 1.15 }, attr: "zihin", goods: "paper", awning: ["#ffb52a", "#fff6df"], ink: ["#ffc93f", "#3a1f6a"], power: 220,
    set: { tezgah: 1, raf: 5, fotokopi: 1 },
    wares: [
      ware("defter", "Defter", 2.1, 4.5, 6, { up: 4 }), ware("kalem", "Kalem", 0.8, 2, 7, { up: 4 }), ware("kitap", "Kitap", 9.5, 17, 5), ware("boya", "Boya takımı", 8, 15, 2), ware("oyuncak", "Oyuncak", 9, 19, 3), ware("hediye", "Hediyelik", 6, 14, 3), ware("cikti", "Fotokopi (10 sayfa)", 0.4, 2.5, 6, { make: 2, up: 3 }),
    ],
  },
  {
    id: "tamir", name: "Tamir atölyesi", board: "TAMİRCİ", text: "Atılacak şey yoktur, bakılmamış şey vardır.", paper: 800,
    rate: [2.4, 3.1, 3.7], basket: [0, 1], hours: [hm(9, 30), hm(18, 30)], rival: "hasan", attr: "zihin", goods: "tools", awning: ["#e07a2a", "#fff6df"], ink: ["#a8431a", "#fff0c8"], power: 200,
    set: { tezgah: 1, isbasi: 1, raf: 2 },
    wares: [ware("pil", "Pil", 1.6, 3.5, 4), ware("ampul", "Ampul", 2.2, 4.5, 4), ware("kablo", "Kablo ve fiş", 3, 7, 3)],
    mends: [
      { id: "utu", name: "ütü", parts: 6, price: 36, mins: 45, hard: 3 }, { id: "radyo", name: "radyo", parts: 8, price: 48, mins: 70, hard: 4 }, { id: "telefon", name: "telefon", parts: 28, price: 90, mins: 60, hard: 5 }, { id: "saat", name: "duvar saati", parts: 4, price: 42, mins: 55, hard: 4 },
      { id: "semsiye", name: "şemsiye", parts: 1.5, price: 14, mins: 20, hard: 2 }, { id: "supurge", name: "elektrik süpürgesi", parts: 14, price: 66, mins: 80, hard: 4 }, { id: "abajur", name: "abajur", parts: 5, price: 30, mins: 35, hard: 2 }, { id: "tost", name: "tost makinesi", parts: 7, price: 36, mins: 40, hard: 3 },
    ],
  },
  {
    id: "internet", name: "İnternet ve oyun kafe", board: "İNTERNET", text: "Dört ekran, bir çaydanlık. Saat burada başka işler.", paper: 1400,
    rate: [10.5, 4, 0.7], basket: [1, 3], hours: [hm(11), hm(23)], rival: null, season: { 1: 1.2, 7: 1.3, 8: 1.3, 6: 1.15, 9: 0.85 }, attr: "sokak", goods: "plain", awning: ["#3b7be0", "#0d0718"], ink: ["#14224f", "#4fe3e0"], power: 420, sit: [80, 160],
    set: { tezgah: 1, ekran: 4, raf: 1, dolap: 1 },
    wares: [ware("saat", "Bir saat ekran", 0, 5.5, 12, { hour: 1 }), ware("caybardak", "Çay", 0.2, 1.5, 6), ware("gazoz", "Gazoz", 1, 2.5, 6, { cold: 1 }), ware("cips", "Cips", 1.3, 2.5, 6), ware("cikti", "Çıktı", 0.3, 1.5, 2)],
  },
  {
    id: "ders", name: "Ders stüdyosu", board: "DERSHANE", text: "Dört sandalye, bir tahta. Anlatan iki kere öğrenir.", paper: 1200,
    rate: [2.4, 1, 0.25], basket: [0, 0.2], hours: [hm(13), hm(21)], rival: null, season: { 5: 1.35, 6: 1.3, 7: 0.45, 8: 0.5, 9: 1.1, 1: 1.2 }, attr: "zihin", goods: "paper", awning: ["#1f7a62", "#fff2d0"], ink: ["#14503f", "#e8fff2"], power: 180, sit: [50, 50],
    set: { tezgah: 1, tahta: 1, sira: 4, raf: 1 }, own: { doc: ["lise", "ticaret", "teknik"], zihin: 6 },
    wares: [ware("ders", "Bir saat ders", 0, 26, 12, { hour: 1 }), ware("test", "Test kitabı", 11, 19, 1)],
  },
];
export const kindOf = (id: string): Trade => SHOPS.find((q) => q.id === id)!;

/** Things that stand in a shop: the cells they take, what they are good for, and what the fitters charge. */
export type Fix = {
  name: string;
  price: number;
  w: number;
  h: number;
  /** Units it holds on the shelf, and in the cold. */
  raf?: number;
  soguk?: number;
  /** Places to sit down at it: cells from its corner, and which way one looks there. */
  seats?: [number, number, number, number][];
  /** What people make of it. */
  zevk?: number;
  not: string;
  /** Only in these trades. */
  only?: string[];
  /** Goes on the counter or the wall: takes no floor. */
  up?: 1;
};
export const FIX: Record<string, Fix> = {
  tezgah: { name: "Tezgâh ve kasa", price: 650, w: 2, h: 1, not: "Dükkânın kalbi. Yeri sabittir." },
  raf: { name: "Raf", price: 190, w: 1, h: 1, raf: 60, not: "Altmış parça alır. Doluysa güzeldir." },
  dolap: { name: "Soğuk dolap", price: 980, w: 1, h: 1, soguk: 70, not: "Uğuldar. Uğuldamazsa telaşlan." },
  vitrin: { name: "Camlı vitrin", price: 540, w: 1, h: 1, raf: 25, zevk: 5, not: "Geçen bakar, bakan girer." },
  masa: { name: "Masa, iki sandalye", price: 240, w: 3, h: 1, seats: [[0, 0, 1, 0], [2, 0, -1, 0]], zevk: 1, not: "İki kişi oturur, biri uzun oturur.", only: ["kafe", "lokanta"] },
  ekran: { name: "Bilgisayar masası", price: 1150, w: 1, h: 2, seats: [[0, 1, 0, -1]], not: "Biri kalkar, biri oturur.", only: ["internet"] },
  sira: { name: "Okul sırası", price: 120, w: 1, h: 1, seats: [[0, 0, 0, -1]], not: "Üstünde eski bir kalp var, iki harf.", only: ["ders"] },
  tahta: { name: "Kara tahta", price: 160, w: 2, h: 1, zevk: 1, not: "Silinmez kalem ayrı satılır. Satılmasa da olurdu.", only: ["ders"] },
  isbasi: { name: "Tamir tezgâhı", price: 620, w: 2, h: 1, not: "Vidalar kutuda, kutu nerede?", only: ["tamir"] },
  ocak: { name: "Sanayi ocağı", price: 1450, w: 2, h: 1, not: "Altı göz. Altısı da sana bakar.", only: ["lokanta"] },
  bitki: { name: "Saksı", price: 70, w: 1, h: 1, zevk: 2, not: "Konuşursan büyür. Kimse yokken." },
  lamba: { name: "Ayaklı lamba", price: 140, w: 1, h: 1, zevk: 3, not: "Akşamı içeri alır." },
  radyo: { name: "Lambalı radyo", price: 120, w: 1, h: 1, zevk: 2, not: "Müşteri şarkıya kalır." },
  akvaryum: { name: "Akvaryum", price: 380, w: 1, h: 1, zevk: 4, not: "Çocuk bakar, annesi alışveriş eder." },
  // on the counter, the wall or over the door
  makine: { name: "Kahve makinesi", price: 2400, w: 0, h: 0, up: 1, zevk: 2, not: "Olmadan kahve olmaz.", only: ["kafe"] },
  tostcu: { name: "Tost makinesi", price: 280, w: 0, h: 0, up: 1, not: "Dört tost birden basar.", only: ["bufe"] },
  fotokopi: { name: "Fotokopi makinesi", price: 1900, w: 0, h: 0, up: 1, not: "Sıkışır. Yavaşça çek.", only: ["kirtasiye"] },
  tabela: { name: "Işıklı tabela", price: 750, w: 0, h: 0, up: 1, zevk: 1, not: "Adın gece de okunur." },
  kepenk: { name: "Çelik kepenk", price: 480, w: 0, h: 0, up: 1, not: "Gece gelen, sabah gider." },
  kamera: { name: "Kamera", price: 390, w: 0, h: 0, up: 1, not: "Cebe girmeden önce iki kere düşünülür." },
};
/** What a customer says at the counter, loud enough for the shop: {w} is the thing it is about. */
export const SAYS: Record<string, string[]> = {
  ilk: ["Hayırlı olsun komşu!", "Hayırlı uğurlu olsun.", "Bir bakayım dedim. Güzel olmuş."],
  yok: ["{w} kalmadı mı?", "{w} yokmuş. Neyse.", "Bir tek {w} için gelmiştim."],
  pahali: ["Öbür dükkânda elli kuruş ucuz.", "{w} altın kaplama mı?", "Fiyatı okudum, gözlüğümü sildim, yine aynı."],
  ucuz: ["Bu fiyata iki tane alayım.", "Yanlış yazmadın, değil mi?", "Kimseye söylemem. Söylerim."],
  iyi: ["Eline sağlık.", "Bereketli olsun.", "Yarın yine uğrarım.", "Üstü kalsın. Yok, kalmasın.", "Kolay gelsin.", "Buranın kokusu bile iyi."],
  deftere: ["Sen yaz, ben unutmam.", "Ay başında tamam."],
  hazir: ["Çalışıyor! Eskisinden de sessiz.", "Bunu atacaktım, düşün."],
  gec: ["Bugün demiştin.", "Hangi bugündü o?"],
};
/** What a machine is needed for: without it these are not to be had. */
export const NEEDS: Record<string, string> = { tost: "tostcu", kahve: "makine", sutlu: "makine", sicakcik: "makine", cikti: "fotokopi" };
/** The steps in which a price can be set beside the fair one. */
export const STEPS = [0.8, 0.9, 1, 1.1, 1.2, 1.35, 1.5];

/** Neighbours who would stand behind somebody else's counter: how quick they are, how pleasant, how straight (0 to 1). */
export const HANDS: Record<string, { hiz: number; guler: number; duz: number; ask: number; say: string }> = {
  cansu: { hiz: 0.55, guler: 0.95, duz: 0.95, ask: 1450, say: "Resim satana kadar olur. Vitrini de ben yaparım." },
  cemo: { hiz: 0.9, guler: 0.7, duz: 0.35, ask: 1500, say: "Temiz iş mi? İlk defa soruyorlar. Olur." },
  elif: { hiz: 0.75, guler: 0.85, duz: 0.9, ask: 1480, say: "Karşıya gidip gelmekten yoruldum. Ne zaman başlıyorum?" },
  aylin: { hiz: 0.85, guler: 0.6, duz: 0.95, ask: 1750, say: "Vapuru özlerim. Ama uyumayı daha çok özledim." },
  burak: { hiz: 0.7, guler: 0.65, duz: 0.7, ask: 1650, say: "Müdürüm yok, değil mi? Tamamdır." },
  nazli: { hiz: 0.8, guler: 0.75, duz: 0.85, ask: 1700, say: "Defteri de tutarım. Tutmamı istemezsen daha pahalı." },
};
