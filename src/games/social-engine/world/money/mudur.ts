// Whoever looks after somebody else's walls for eight in a hundred of the rent (sim/money/mudur.ts). Three to choose from, each good at something and
// bad at something else, and what they write on the second of the month. {n} the manager, {q} the place, {k} a sum. It comes after the first screen.
export type Mudur = {
  id: string; ad: string; is: string; say: string;
  /** What Nevzat has heard. */
  clue: string;
  /** How likely a broken thing is seen to on a given day; what the bill is multiplied by; how hard a late tenant is chased; how honest. */
  hiz: number; fatura: number; tahsil: number; durust: number;
  /** Whom they take of those who have come: who pays, who pays more, whoever is there. */
  secer: "oder" | "cok" | "ilk";
  /** How much of what the law allows the rent goes up by at the end of a year. */
  zam: number;
  look: [skin: number, hair: number, style: number, top: number, bottom: number, build: number, extra: number];
};
export const MUDURLER: Mudur[] = [
  { id: "nezih", ad: "Nezih Bey", is: "emekli banka şefi", say: "Her kuruşu yazarım. Yazmam vakit alır, onu da yazarım.", clue: "Kimsenin kuruşu kalmamış onda. Musluğun suyu da kalmamış, üç gün akmış.", hiz: 0.24, fatura: 1, tahsil: 0.12, durust: 1, secer: "oder", zam: 100, look: [1, 5, 1, 1, 1, 1, 4] },
  { id: "sermin", ad: "Şermin Hanım", is: "on iki binanın yöneticisi", say: "Arıza bana akşam gelir, sabah gider. Kiracı da öyle.", clue: "Kiracılar ondan çekiniyor. Musluklar da.", hiz: 0.7, fatura: 1.06, tahsil: 0.4, durust: 0.94, secer: "cok", zam: 150, look: [1, 4, 3, 8, 1, 0, 0] },
  { id: "cuneyt", ad: "Cüneyt", is: "Nevzat'ın yeğeni", say: "Abi sen hiç düşünme. Ben de düşünmüyorum.", clue: "Kiracı onu seviyor, usta onu seviyor. Fişler biraz şişman. Yeğenim diye demiyorum, diyorum.", hiz: 0.45, fatura: 1.22, tahsil: 0.05, durust: 0.6, secer: "ilk", zam: 50, look: [2, 0, 5, 9, 0, 0, 2] },
];
export const mudurOf = (id: string): Mudur => MUDURLER.find((q) => q.id === id) ?? MUDURLER[0];
export const MUDUR_SOZ = {
  basla: "{n} anahtarları aldı, halkaya taktı, halkayı salladı. Yüzde sekiz; ayın ikisinde hesap yazar.",
  birak: "Anahtarlar geri geldi. Halka gelmedi.",
  kiraci: "{q}: anahtarı {kim} aldı. Kira {k}.",
  usta: "{q}: {ne}. Usta geldi, {k}.",
  gecikti: "{q}: {ne} duruyor. Bakacağım dedim, bakıyorum.",
  tahsil: "{q}: geciken {k} yattı. Nasıl olduğunu sorma.",
  zam: "{q}: yılı doldu, kira {k} oldu.",
  hesap: "{n}: {ay} hesabı. Kira {gelir}, masraf {gider}, payım {pay}. {not}",
  bos: ["Kayda değer bir şey yok; onu da kaydettim.", "Bir şey olmadı. Olmaması için uğraştım.", "Sakin geçti. Sakin geçen ay da emektir."],
  // asked to show the books
  temiz: ["Defteri açtı, sayfaları çevirdi, her satırda durdu. Hepsi yerli yerinde. Kapatırken biraz sert kapattı.", "Fişleri masaya dizdi, tarih sırasıyla. Eksik yok. Çayını bitirmeden kalktı."],
  yakala: "Üçüncü fişte durdun: aynı musluk iki kere tamir olmuş, aynı gün. \"Çok bozulmuştur\" dedi. Sonra {k} geri yattı.",
  kacti: "Fişlere baktın, toplam tuttu. Bir şey var, ama fişte yazmıyor.",
  gitti: "{n} anahtarları kapıcıya bırakmış, üstünde bir not: \"Güven olmayan yerde halka taşımam.\"",
};
