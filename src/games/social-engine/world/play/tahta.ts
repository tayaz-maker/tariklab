// Twelve boards on which it is one move to mate, as Nuri Amca lays them out with whatever pieces he has left: how it stands (by ranks from the far side, light
// below and to move), three moves of which only the first ends it, and what he says meanwhile. That each of them is what it says is proved in the tests by
// playing it. It comes after the first screen (core/late.ts).
export interface Tahta { fen: string; /** From where to where; the first is mate, the others are only moves. */ kod: [string, string, string]; t: string }
export const TAHTALAR: Tahta[] = [
  { fen: "6k1/5ppp/8/8/8/8/5PPP/4R1K1", kod: ["e1e8", "e1e7", "g1f1"], t: "Üç piyonun arkasına saklanmış bir şah. \"Sağlam görünüyor,\" dedi. \"Kapısı kilitli bir ev gibi. Anahtar da içeride.\"" },
  { fen: "6k1/R7/8/8/8/8/8/1R4K1", kod: ["b1b8", "a7a8", "b1b7"], t: "Bir şah, iki kale. \"Biri kapıyı tutar, öbürü girer,\" dedi. \"Apartman toplantısında da böyle oluyor.\"" },
  { fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR", kod: ["h5f7", "h5e5", "c4d5"], t: "Oyun daha dört hamlelik. \"Bunu askerde bana yaptılar,\" dedi. \"İki kere. İkincisinde uyanıktım.\"" },
  { fen: "6k1/4Pppp/8/8/8/8/5PPP/6K1", kod: ["e7e8", "g1f1", "f2f4"], t: "Bir piyon yedinci yatayda bekliyor. \"Kırk yıllık memur,\" dedi, piyonu göstererek. \"Yarın müdür.\"" },
  { fen: "7k/5K2/8/8/8/8/8/1Q6", kod: ["b1h1", "b1h7", "b1b8"], t: "\"Şahı köşeye getirmişler, gerisini unutmuşlar,\" dedi. \"Misafir kapıda, ayakkabısını giymiş, bir türlü gitmiyor.\"" },
  { fen: "5rk1/5pp1/8/7Q/8/3B4/8/6K1", kod: ["h5h7", "h5h8", "d3h7"], t: "Vezirle fil aynı kareye bakıyor. \"Önce kim girecek, bütün mesele o,\" dedi. \"Tramvayda da.\"" },
  { fen: "7k/R7/5N2/8/8/8/8/6K1", kod: ["a7h7", "a7a8", "a7g7"], t: "Köşede bir şah, önünde bir at. Atın yerinde şişe kapağı var. \"O at,\" dedi Nuri Amca. \"Alışırsın.\"" },
  { fen: "8/8/5Bpp/7k/8/7P/6P1/6K1", kod: ["g2g4", "g2g3", "f6g5"], t: "\"Bunu bir çocuk çözdü geçen yaz,\" dedi. \"Dondurması eriyordu, acelesi vardı.\"" },
  { fen: "3rkr2/8/8/8/8/1Q6/8/6K1", kod: ["b3e6", "b3b5", "b3g8"], t: "Şahın iki yanında kendi kaleleri. \"Korumadan boğulan adam,\" dedi. \"Adını söylemeyeyim, gazetede hâlâ yazıyor.\"" },
  { fen: "6rk/6pp/8/6N1/8/8/5PPP/6K1", kod: ["g5f7", "g5h7", "g5e6"], t: "\"Bak,\" dedi, \"herkes şahın etrafında, hepsi kendi adamı. Kıpırdayacak yer yok. Bayram ziyareti.\"" },
  { fen: "2kr4/3p4/8/8/2B2B2/8/8/6K1", kod: ["c4a6", "c4e6", "f4c7"], t: "İki fil, iki çapraz. \"Hiç karşılaşmazlar,\" dedi. \"Biri akta yürür, biri karada. Yine de beraber iş tutarlar. Biz karımla öyleyiz.\"" },
  { fen: "1n2kb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2KR4", kod: ["d1d8", "g5e7", "d1d7"], t: "Son tahta. Karşıda vezir, kale, bir sürü asker; sende bir kale, bir fil. \"Az olan kazanıyor bunda,\" dedi. \"O yüzden en sona sakladım.\"" },
];
const ADI: Record<string, string> = { K: "Şah", Q: "Vezir", R: "Kale", B: "Fil", N: "At", P: "Piyon" };
const EK = ["", "'e", "'ye", "'e", "'e", "'e", "'ya", "'ye", "'e"];
/** What stands on a square, as in the string above; "" for nothing. */
export function tasta(fen: string, kare: string): string {
  const row = fen.split("/")[8 - Number(kare[1])];
  let x = 0;
  for (const c of row) {
    if (/\d/.test(c)) x += Number(c);
    else if (x++ === kare.charCodeAt(0) - 97) return c;
    if (x > kare.charCodeAt(0) - 97) return "";
  }
  return "";
}
/** A move as it is said across a table: "Kale, e8'e". */
export const hamleAdi = (t: Tahta, i: number): string => `${ADI[tasta(t.fen, t.kod[i].slice(0, 2)).toUpperCase()]}, ${t.kod[i].slice(2)}${EK[Number(t.kod[i][3])]}`;
