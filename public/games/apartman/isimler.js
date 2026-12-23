// Apartman · what is written over the front door. The player picks the sign of
// their own building at the start; the rest hang on the neighbouring blocks.
// Names are proper names: they stay the same in every language.

export const BINALAR = ["Daramcık", "Otuzbirler", "Döllük", "Yaraklı", "Dalıyarak", "Domalan", "Yarakaltı", "Götaltı"];
/** Only used to fill the signs of the ten-block estate. */
const DOLGU = ["Huzur", "Manzara", "Saadet", "Çınar", "Kardeşler"];

export const AD_SINIR = 16;
export const buyuk = (ad) => String(ad).toLocaleUpperCase("tr");

/** A custom sign: letters, digits and a little punctuation, one line, short. */
export function tabelaTemizle(ham) {
  const ad = String(ham ?? "").replace(/[^\p{L}\p{N} .'’-]/gu, "").replace(/\s+/g, " ").trim().slice(0, AD_SINIR).trim();
  return ad || BINALAR[0];
}

/** Signs of every block, the player's own first. */
export function blokAdlari(bina, adet) {
  const kalan = [...BINALAR, ...DOLGU].filter((x) => x !== bina);
  return [bina, ...kalan].slice(0, Math.max(1, adet));
}

/** "Otuzbirler Apartmanı" / "Otuzbirler House" / "Dom Otuzbirler" */
export const tamAd = (bina) => [`${bina} Apartmanı`, `${bina} Apartments`, `Kamienica ${bina}`];
/** Masthead of the wall newspaper. */
export const gazeteAdi = (bina) => [`${bina} Postası`, `The ${bina} Post`, `Kurier ${bina}`];
/** The same in capitals: the name keeps its Turkish İ, the rest follows its own language. */
export const gazeteBasi = (bina) => [`${buyuk(bina)} POSTASI`, `THE ${buyuk(bina)} POST`, `KURIER ${buyuk(bina)}`];
