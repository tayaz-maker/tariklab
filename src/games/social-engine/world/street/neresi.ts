// What a house is, for somebody who looks at the map: a home, somewhere to eat, a shop … in one word, one colour and one small picture. Told from what one can
// do there, and else from its name, so that a quarter that is written tomorrow says it by itself.
import { SIMGE } from "../areas/kapida.ts";
import type { Tur } from "../areas/mekan.ts";

export type YerTuru = "ev" | "yemek" | "alis" | "saglik" | "resmi" | "kultur" | "gece" | "keyif";
/** In the order the key of the map tells them. */
export const YER_TURU: Record<YerTuru, { ad: string; renk: string; ikon: string }> = {
  ev: { ad: "Ev", renk: "#574a80", ikon: "hayat" },
  yemek: { ad: "Yeme içme", renk: "#a8501c", ikon: "pisir" },
  alis: { ad: "Dükkân, iş", renk: "#1f7466", ikon: "dukkan" },
  saglik: { ad: "Sağlık", renk: "#a92f55", ikon: "saglik" },
  resmi: { ad: "Resmî, okul", renk: "#2b56a6", ikon: "defter" },
  kultur: { ad: "Kültür, ibadet", renk: "#7a5a1c", ikon: "afis" },
  keyif: { ad: "Park, spor, keyif", renk: "#3c7a2c", ikon: "top" },
  gece: { ad: "Gece", renk: "#8a2592", ikon: "ay" },
};
const MEKANI: Record<Tur, YerTuru> = {
  pavyon: "gece", kulup: "gece", meyhane: "gece", bar: "gece", turkuevi: "gece", racon: "gece",
  caybahcesi: "yemek", nargile: "yemek", gazoz: "yemek", balik: "yemek", lezzet: "yemek", dernek: "yemek",
  muze: "kultur", sahne: "kultur", sinema: "kultur", ziyaret: "kultur",
  pazar: "alis", hal: "alis", sanayi: "alis", atolye: "alis", carsi: "alis",
  okulbahcesi: "resmi",
  hamam: "keyif", kaplica: "keyif", manzara: "keyif", teleferik: "keyif", sandal: "keyif", bisiklet: "keyif", lunapark: "keyif", hipodrom: "keyif", halisaha: "keyif", spor: "keyif",
  koru: "keyif", dugun: "keyif", vapurturu: "keyif", tribun: "keyif", fuar: "keyif", fayton: "keyif",
};
/** What can be done at a counter, by the name of the counter: what kind of place that makes it, the picture, and the word if the house has another name. */
const TEZGAH: Record<string, [YerTuru, string, string?]> = {
  bufe: ["yemek", "tokluk"], sgh: ["resmi", "defter"], daire: ["resmi", "haber"], emlak: ["ev", "hayat"],
  karakol: ["resmi", "polis"], muhtar: ["resmi", "haber", "muhtar"], ibadet: ["kultur", "yildiz"], kutup: ["kultur", "kitap"], hamam: ["keyif", "damla"], eczane: ["saglik", "saglik"], saglik: ["saglik", "saglik", "doktor"],
  gece: ["gece", "yildiz"], sokhane: ["gece", "ay"], amhane: ["gece", "ay"], berber: ["alis", "kisi"], terzi: ["alis", "dolap", "terzi"], giyim: ["alis", "dolap", "giyim"], mobilya: ["alis", "koltuk", "mobilya"],
  nalbur: ["alis", "kilit"], pasaj: ["alis", "kitap"], sahaf: ["alis", "kitap"], galeri: ["alis", "arac", "galeri"], acente: ["alis", "bavul", "turizm"], kahve: ["yemek", "cay"], salon: ["keyif", "demir", "spor salonu"], sube: ["alis", "is"], jeton: ["keyif", "istaka", "atari"], program: ["kultur", "film"],
};
/** By the name, the first that fits: whole words, or the way a word begins (`~`). */
const ADI: [YerTuru, string, string][] = [
  ["saglik", "saglik", "~eczane|~poliklini|~hastane|kliniği|~muayenehane|~sağlık|~revir"],
  ["kultur", "yildiz", "~camii|cami|~kilise|~şapel|~bazylika|~sinagog|~tekke|~türbe|~patrikhane|~mescit|kościół|~katedra|~archikatedra|~cerkiew|~sanktuarium|świątynia|~mauzoleum"],
  ["resmi", "polis", "~polis|~karakol|~komiserli"], ["resmi", "haber", "~muhtar|~adliye|~hükûmet|~belediye|~postane|meclis|yabancılar dairesi|~konsolos|nikâh"], ["resmi", "defter", "~anaokul|~ilkokul|~ortaokul|~ilköğretim|~kreş|~üniversite|~fakülte|lisesi|~okul|~mektep|~mektebi|~dershane|~yurdu|kampüs|hall|lodge|mühendislik|~politechnika|öğrenci|~kütüphane"],
  ["resmi", "ucak", "~havaliman"],
  ["resmi", "bin", "~istasyon|~tünel|garı|~aktarma|~viyadüğ"],
  ["gece", "ay", "bar|~meyhane|gece|~pavyon"],
  ["yemek", "cay", "~kahve|~kıraathane|çay|çayı|~demli|~kafe|~gazoz|dem"],
  ["yemek", "tokluk", "~fırın|~pastane|~tatlı|~simit|~börek|~pide|~lokma|~dondurma|şekeri|~mandıra|ezmesi"],
  ["yemek", "pisir", "~lokanta|~döner|~şerbetçi|~sofra|~çorba|~köfte|~kebap|~söğüş|~turşu|~büfe|~balık|~tost|~kumru|~kepçe|~tencere|~kaşık|~tava|~kahvaltı|yemekleri|ızgara|imaret|imareti|tabak|~ocakbaşı"],
  ["kultur", "afis", "oranżeria|pompownia|~opera|~sahne|~sinema|~müze|~saray|~geçidi|~tapınağ|~höyü|kalesi|kadifekale|kulesi|atakule|sarnıcı|~surlar|~agora|kasrı|~yalı|köşkü|~merdivenler|kemerleri|~anıt|~yetimhane|~hümâyun|kültür|~stüdyo|palas|feshane|~muzeum|pałac|zamek|~barbakan|brama|fort|tunel|~rynek|schodki|gazownia|~królikarnia|~gołębnik|köşk|hisarı|~fener|kapısı"],
  ["keyif", "top", "tenis|~kort|~tribün"],
  ["ev", "hayat", "villa|site|konutu|ev|~kamienica|apartmanı|bloğu|~blokları"],
  ["keyif", "cicek", "~park|~bahçe|~koru|ormanı|gölü|~hamam|~kaplıca|~teleferi|~asansör|~stad|~hipodrom|saha|~spor|diyarı|tepesi|~kültürpark|dağı|~şelale|çiftliği"],
  ["alis", "uyu", "~otel|~pansiyon"],
  ["ev", "hayat", "~apart|evleri|~lojman|~yamaçları|cumbaları|~yokuşu|ev|evi|katı|konağı|~avlu|blok|sitesi|~sıraev"],
];
const DESEN = ADI.map(([t, i, l]): [YerTuru, string, RegExp] => [t, i, new RegExp(l.split("|").map((q) => `(?:^|[\\s-])${q.startsWith("~") ? q.slice(1) : `${q}(?=$|[\\s·,])`}`).join("|"), "u")]);
/** `ad`: what it is called; `tezgah`: what one can do there; `ev`: whether one can live in it. `ne`: what its name does not say, if anything. */
export function neresi(ad: string, tezgah: string[] = [], mekan: Tur[] = [], ev = false): { tur: YerTuru; ikon: string; ne: string } {
  const isler = tezgah.flatMap((q) => (TEZGAH[q] ? [TEZGAH[q]] : [])), sade = ad.toLocaleLowerCase("tr"), bul = DESEN.find(([, , r]) => r.test(sade)),
    ne = [...new Set(isler.flatMap((q) => (q[2] && bul?.[0] !== q[0] && !sade.includes(q[2].slice(0, 5)) ? [q[2]] : [])))].slice(0, 2).join(", "),
    // a house of flats with a shop under it is where one goes for the shop
    is = isler[0], sozlu = !!bul && bul[0] !== "ev" && bul[0] !== "alis";
  if (ev) return { tur: "ev", ikon: YER_TURU.ev.ikon, ne };
  if (is && (!sozlu || bul![0] === is[0])) return { tur: is[0], ikon: is[1], ne };
  if (mekan.length && (!sozlu || bul![0] === MEKANI[mekan[0]] || mekan[0] === "racon")) return { tur: MEKANI[mekan[0]], ikon: SIMGE[mekan[0]], ne };
  return bul ? { tur: bul[0], ikon: bul[1], ne } : { tur: "alis", ikon: YER_TURU.alis.ikon, ne };
}
