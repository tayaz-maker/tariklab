// What two people can give each other besides a telephone number. Four of them, with what is known about each: how long before it shows, how often
// it never does, how much a condom takes off it, what is done about it. The figures are the health services' own (docs/social-engine/BALANCE.md, E1);
// the odds of meeting one at a place are this game's. Nobody is laughed at in here, and nobody is told how much of what to take: that is the
// doctor's. It comes after the first screen.

export type Bulas = "belso" | "klamidya" | "frengi" | "ucuk";
export type Hal = {
  ad: string;
  /** Days before it shows: at the least, as a rule, at the most. */
  kulucka: [number, number, number];
  /** How many of a hundred never notice, women and men. */
  sessiz: { k: number; e: number };
  /** What a condom takes off the chance of it. */
  koruma: number;
  /** How often it is this one, when it is one. */
  pay: number;
  /** How likely it goes to somebody one lives with, in a month. */
  gecer: number;
  /** What one notices; what it is like the second time, or later on. */
  belirti: string; sonra: string;
  /** What the doctor says, what is done, and what it costs. */
  soz: string; tedavi: string; bedel: number;
};
export const BULAS: Record<Bulas, Hal> = {
  belso: {
    ad: "Belsoğukluğu", kulucka: [1, 5, 14], sessiz: { k: 0.6, e: 0.25 }, koruma: 0.71, pay: 0.28, gecer: 0.45,
    belirti: "Tuvalette bir yanma. \"Geçer,\" dedin. O öyle düşünmüyor.", sonra: "O yanma geri geldi; adresi biliyor.",
    soz: "\"Belsoğukluğu,\" dedi Dr. Sibel, hava durumu der gibi. \"Yalnız siz değilsiniz. Sıradaki on kişiden biri de bunun için burada.\"",
    tedavi: "Bir iğne, küçük bir kutu. Bir hafta kimseyle beraber olmayacaksın; bitince bir tahlil daha.", bedel: 24,
  },
  klamidya: {
    ad: "Klamidya", kulucka: [7, 13, 21], sessiz: { k: 0.75, e: 0.5 }, koruma: 0.75, pay: 0.42, gecer: 0.35,
    belirti: "Aşağıda, adını koyamadığın bir sızı. Bir gün var, bir gün yok.", sonra: "O sızı döndü; bu sefer valiziyle.",
    soz: "\"Klamidya. Çoğu kişi taşıdığını bilmez,\" dedi Dr. Sibel. \"Siz bilenlerdensiniz; şanslısınız.\"",
    tedavi: "Küçük bir kutu. Bir hafta kimseyle beraber olmayacaksın; bitince bir tahlil daha.", bedel: 22,
  },
  frengi: {
    ad: "Frengi", kulucka: [10, 21, 90], sessiz: { k: 0.5, e: 0.3 }, koruma: 0.66, pay: 0.08, gecer: 0.25,
    belirti: "Küçük, yuvarlak, acımayan bir yara. Acımadığı için ciddiye almadın.", sonra: "Avuçlarında soluk bir döküntü, omuzlarında bir yorgunluk. Yarayı çoktan unutmuştun.",
    soz: "\"Frengi,\" dedi Dr. Sibel. \"Romanlarda kalmadı. Ama artık tedavisi var, romanlarda yoktu.\"",
    tedavi: "İğne yapıldı. Üç ay sonra kana bir daha bakılacak; o zamana kadar rahat, ama dikkatli.", bedel: 30,
  },
  ucuk: {
    ad: "Uçuk", kulucka: [2, 4, 12], sessiz: { k: 0.8, e: 0.8 }, koruma: 0.5, pay: 0.22, gecer: 0.06,
    belirti: "Gece bir karıncalanma, sabah bir küme su toplamış kabarcık. Oturmak bile bir karar.", sonra: "O karıncalanma. Üç gün kendini belli edecek, sonra yine susacak.",
    soz: "\"Uçuk. Dudaktakinin kuzeni,\" dedi Dr. Sibel. \"Gitmez, ama çoğu zaman susar. İnsanlar bununla evleniyor, çocuk yapıyor, yaşlanıyor.\"",
    tedavi: "Bir kutu verdi: gelişini kısaltır, geçmesini zorlaştırır. Gitmeyecek; ama her yıl biraz daha seyrek uğrayacak.", bedel: 26,
  },
};
export const SIRA: Bulas[] = ["klamidya", "belso", "ucuk", "frengi"];
export const TAHLIL = 35;
export const SOZ = {
  verdin: "Kan verdin, bir de küçük bir kap doldurdun. \"İki güne çıkar,\" dedi hemşire. \"Telefonda isim söylemiyoruz.\"",
  mesaj: "Tahlil sonucunuz çıktı. Telefonda bilgi veremiyoruz; giriş katına uğramanız yeterli.",
  temiz: "Dr. Sibel kâğıdı çevirdi. \"Tertemiz.\" Kâğıdı katlayıp cebine koydun; çerçeveletmek olmaz.",
  erken: " \"Bir de şu var,\" dedi, \"bazısı üç aya kadar kendini kanda göstermez. Üç ay sonra bir daha bakalım.\"",
  kapandi: "O küçük yara kapanmış. \"Bak geçti,\" dedin. Geçmedi; yalnız sustu.",
  bitti: "Bir hafta doldu. İçin de temiz, kâğıdın da.",
  eszaman: "{a} sofrada kaşığı bıraktı: \"Doktora gittim. Bana bir şey sordu, ben de sana soruyorum. Nereden geldi bu?\"",
  geri: "Doktor önce sana, sonra kapıya baktı. \"Yalnız siz tedavi olursanız,\" dedi, \"bu evde dolaşıp durur.\"",
};
/** What is said to the one at home, or is not. */
export const HABER: Record<string, [string, string]> = {
  soyle: ["{d} söyle", "Söyledin. Uzun bir sessizlik oldu; buzdolabı bile sustu. Sonra ceketini aldı: \"Yarın ben de gidiyorum doktora.\" Kapıyı çarpmadı. Keşke çarpsaydı."],
  sus: ["Söyleme", "Söylemedin. Bir hafta \"yorgunum\" dedin. O da bir hafta sana baktı."],
};
