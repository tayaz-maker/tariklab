// Apartman · what your decisions leave standing on the estate. A mark is the week
// it went up (s.apt.iz); the 3D scene gets one number per slot and shows, grows or
// clears the thing. New Year's lights and the snowman come and go by themselves.
// Words are [tr, en, pl].

import { hava, takvim } from "./takvim.js";

/** Slot order is shared with the scene in bina3d.js. */
export const YUVA = ["iskele", "gunes", "gunesAz", "canak", "kedievi", "kale", "dolap", "kamera", "sahte", "ihlamur", "erik", "muz", "sarj", "aski", "yilbasi", "kardan"];
export const ISKELE_HAFTA = 5;

export const IZ_AD = {
  iskele: ["Cephede iskele", "Scaffolding on the façade", "Rusztowanie na fasadzie"],
  gunes: ["Çatıda güneş panelleri", "Solar panels on the roof", "Panele słoneczne na dachu"],
  gunesAz: ["Çatıda iki güneş paneli", "Two solar panels on the roof", "Dwa panele słoneczne na dachu"],
  canak: ["Tek çanak, derli toplu çatı", "One dish, one tidy roof", "Jedna antena, porządek na dachu"],
  kedievi: ["Bahçede kedi evi", "A cat house in the garden", "Domek dla kotów w ogrodzie"],
  kale: ["Avluda iki kale, bir top", "Two goals and a ball in the courtyard", "Dwie bramki i piłka na podwórku"],
  dolap: ["Girişte kargo dolabı", "A parcel locker by the entrance", "Paczkomat przy wejściu"],
  kamera: ["Otoparkta kamera", "A camera in the car park", "Kamera na parkingu"],
  sahte: ["Otoparkta sahte kamera", "A fake camera in the car park", "Atrapa kamery na parkingu"],
  ihlamur: ["Bahçede bir ıhlamur", "A linden in the garden", "Lipa w ogrodzie"],
  erik: ["Bahçede bir süs eriği", "An ornamental plum in the garden", "Śliwa ozdobna w ogrodzie"],
  muz: ["Bahçede bir muz ağacı", "A banana tree in the garden", "Bananowiec w ogrodzie"],
  sarj: ["Otoparkta şarj noktası", "A charging point in the car park", "Punkt ładowania na parkingu"],
  aski: ["Avluda halı askısı", "A rug rail in the courtyard", "Trzepak na podwórku"],
};
const CEPHE_YENI = ["Yenilenmiş cephe", "A renewed façade", "Odnowiona fasada"];

/** An accepted answer (template:kind) and what it puts up. */
export const KARAR_IZI = {
  "dis-cephe:durable-maintenance": "iskele",
  "cati-gunes:durable-maintenance": "gunes",
  "cati-gunes:cheap-patch": "gunesAz",
  "internet-kablo:durable-maintenance": "canak",
  "hayvan:spend": "kedievi",
  "cocuk-bahce:spend": "kale",
  "kargo-dolap:spend": "dolap",
  "kamera-park:durable-maintenance": "kamera",
  "kamera-park:cheap-patch": "sahte",
  "sarj-kablosu:durable-maintenance": "sarj",
  "hali-silkme:spend": "aski",
};
/** A choice at the door (story step:choice) and what it puts up. */
export const HIKAYE_IZI = { "cephe-3:kur": "iskele", "fidan:ihlamur": "ihlamur", "fidan:erik": "erik", "fidan:cocuk": "muz" };

const YERINE = { gunes: "gunesAz", kamera: "sahte" };
export function izBirak(s, iz) {
  if (!iz) return null;
  s.apt.iz ||= {};
  // The scaffold can come back another year; everything else stays where it is.
  if (s.apt.iz[iz] && iz !== "iskele") return null;
  s.apt.iz[iz] = s.week;
  delete s.apt.iz[YERINE[iz]];
  return iz;
}

const AGAC = new Set(["ihlamur", "erik", "muz"]);
export const iskeleVar = (s) => Boolean(s.apt?.iz?.iskele && s.week - s.apt.iz.iskele < ISKELE_HAFTA);
/** The painters are done: the front of the building is as good as new. */
export const cepheYeni = (s) => Boolean(s.apt?.iz?.iskele) && !iskeleVar(s);

/** One number per slot: 0 is not there, 1 is there, trees grow in between. */
export function izDegerleri(s) {
  const iz = s.apt?.iz || {};
  const t = takvim(s.week);
  return YUVA.map((id) => {
    if (id === "yilbasi") return t.yilHafta >= 11 && t.yilHafta <= 14 ? 1 : 0;
    if (id === "kardan") return hava(s.meta?.seed || 1, s.week) === "kar" ? 1 : 0;
    if (id === "iskele") return iskeleVar(s) ? 1 : 0;
    if (!iz[id]) return 0;
    return AGAC.has(id) ? Math.min(1, 0.42 + (s.week - iz[id]) * 0.02) : 1;
  });
}

/** For the ledger: newest first, with the finished façade under its own name. */
export function izListesi(s) {
  return Object.entries(s.apt?.iz || {}).filter(([id]) => IZ_AD[id])
    .map(([id, hafta]) => ({ id, hafta, ad: id === "iskele" && cepheYeni(s) ? CEPHE_YENI : IZ_AD[id] }))
    .sort((a, b) => b.hafta - a.hafta);
}
