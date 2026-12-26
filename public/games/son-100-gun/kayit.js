// Saves. The key is the one of the first edition and stays: tariklab.son100.pov.v1.slot1 to slot3.
//  v 1  { v, scenario, seed, took }: a list of choices, replayed by the frozen first engine in eski/. Never replay it against new cards.
//  v 2  the whole state as it stands. Cards may change under it; whatever no longer exists is put right on opening (onar).
// An old save is carried over in memory and written only when its player goes on. Its original stays inside as `eski.kayit`.
import * as M from "./motor.js";
import * as E1 from "./eski/pov.js";
import { SONLAR } from "./icerik/sonlar.js";

export const ONEK = "tariklab.son100.pov.v1";
export const YUVA = 3;
export const anahtar = (n) => `${ONEK}.slot${n}`;
/** Beside the slots: endings seen, events met, the answer at the door. Losing them loses no game. */
export const EK_ANAHTAR = { sonlar: "tariklab.son100.sonlar", olaylar: "tariklab.son100.olaylar", yas: "tariklab.son100.yas", hareket: "tariklab.son100.hareket" };

export const yaz = (s) => JSON.stringify(s);

/** Text of a slot to a state: { s } to play, { eskiSon } finished in the first edition, { bozuk } not readable, null for empty. */
export function oku(ham) {
  if (ham == null || ham === "") return null;
  let d;
  try { d = JSON.parse(ham); } catch { return { bozuk: true }; }
  if (!d || typeof d !== "object") return { bozuk: true };
  if (d.v === 2) {
    const s = onar(d);
    return s ? { s } : { bozuk: true };
  }
  if (d.v === 1) {
    const e = E1.restore(d);
    if (!e) return { bozuk: true };
    return e.ending ? { eskiSon: e } : { s: tasi(e, d), tasindi: true };
  }
  return { bozuk: true };
}

// First edition cards whose story the new one tells again: not twice in one life.
const AYNI = { doctor: "tedavi", job: "is-yeri", accounts: "vasiyet", album: "foto", trial: "deney", "craft-ogretmen": "o-son-ders" };
/** A running game of the first edition becomes the same day of the new one. */
export function tasi(e, ham) {
  const s = M.yeni(e.scenario, e.seed);
  s.t = Math.min(M.HAFTA - 2, Math.max(0, Math.round((e.day - 1) / 5)));
  s.b = Math.max(1, Math.round(e.body));
  s.p = Math.round(e.money);
  s.h = Math.round(e.peace);
  const f = new Set(e.flags);
  for (const k of M.KIM) {
    const p = s.kisi[k];
    p.bag = Math.round(e.people[k]);
    p.son = Math.max(-1, s.t - 2);
    // "told" was said to one person or to all; the choice tells which.
    p.bilir = e.took.some(([c, o]) => c === "tell" && (o === "all" || (o === "kin" && k === "kin"))) || (k === "kin" && f.has("kin-moved")) || (f.has("told") && k === "kin");
  }
  s.is = { full: "tam", part: "yari", quit: "yok" }[e.job] || "tam";
  if (f.has("responding")) s.bayrak.push("tedavi");
  if (f.has("comfort")) s.bayrak.push("agri");
  if (f.has("will")) s.bayrak.push("vasiyet");
  if (f.has("letters")) s.bayrak.push("mektup");
  if (f.has("sold")) s.bayrak.push("satti");
  if (f.has("kin-moved")) s.bayrak.push("tasindi");
  if (f.has("debt") && e.money < 0) s.bayrak.push("borc");
  for (const c of Object.keys(e.seen)) if (AYNI[c]) s.gorulen[AYNI[c]] = 0;
  // What was left on the table of the old game counts towards the new list.
  s.armagan = Math.min(M.IS_SAYISI, Math.floor(e.mark / 25));
  s.gorulenTeklif = s.t > 9 ? 2 : s.t > 4 ? 1 : 0;
  s.sonIstek = s.t - 2;
  s.kart = null;
  s.ekran = "liste";
  s.eski = { gun: e.day, kayit: ham };
  return s;
}

const say = (v, a, b, yoksa) => (typeof v === "number" && Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : yoksa);
const dizi = (v) => (Array.isArray(v) ? v : []);
const nesne = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const EKRAN = ["kapi", "sonuc", "liste", "gun", "eylem", "defter", "an", "esik", "son"];

/** Trusts nothing from storage: known names, numbers in range, and a card that still exists. Unknown fields are kept. */
export function onar(d) {
  let taban;
  try { taban = M.yeni(d.hayat, Number.isInteger(d.seed) && d.seed >= 0 ? d.seed : 1); } catch { return null; }
  const s = { ...taban, ...d, v: 2, seed: taban.seed };
  s.t = Math.floor(say(d.t, 0, M.HAFTA - 1, 0));
  for (const k of ["b", "h"]) s[k] = say(d[k], 0, 100, taban[k]);
  s.p = say(d.p, -60, 200, taban.p);
  s.terazi = say(d.terazi, -100, 100, 0);
  s.imza = say(d.imza, 0, 9, 0);
  s.armagan = say(d.armagan, 0, 3, 0);
  s.is = Object.hasOwn(M.UCRET, d.is) ? d.is : "tam";
  s.kisi = Object.fromEntries(M.KIM.map((k) => {
    const p = nesne(nesne(d.kisi)[k]);
    return [k, { ...p, bag: say(p.bag, 0, 100, taban.kisi[k].bag), kus: p.kus === true, bilir: p.bilir === true, son: say(p.son, -1, M.HAFTA, -1), hatir: dizi(p.hatir).filter((x) => x && typeof x.ne === "string" && typeof x.t === "number") }];
  }));
  s.isler = dizi(d.isler).filter((i) => i && M.isBul(i.id)).map((i) => ({ ...i, adim: Math.floor(say(i.adim, 0, M.ADIM_SAYISI, 0)), bitti: say(i.bitti, -1, M.HAFTA, -1) }));
  s.sozler = dizi(d.sozler).filter((z) => z && M.istek(z.id) && typeof z.son === "number");
  s.bayrak = dizi(d.bayrak).filter((f) => typeof f === "string");
  s.gelecek = dizi(d.gelecek).filter((g) => g && typeof g.t === "number" && typeof g.id === "string");
  s.gorulen = nesne(d.gorulen);
  s.bilinen = dizi(d.bilinen).filter((x) => typeof x === "string");
  s.defter = dizi(d.defter).filter((x) => x && typeof x.k === "string" && typeof x.y === "number");
  s.gunluk = dizi(d.gunluk).filter((x) => x && typeof x.k === "string");
  s.ekran = EKRAN.includes(d.ekran) ? d.ekran : "gun";
  // An ending nobody knows would stop the first screen, and with it the way to the other two saves.
  const sonBilinir = typeof nesne(d.son).id === "string" && Object.hasOwn(SONLAR, d.son.id);
  if (s.ekran === "son" && !sonBilinir) return null;
  if (!sonBilinir) s.son = null;
  // A list with a hole in it (a task that left the game) is written anew; what was done stays done.
  if (s.isler.length !== M.IS_SAYISI && s.ekran !== "son" && s.gorulen.haber != null && s.t > 0) {
    s.armagan = Math.min(3, s.isler.filter((i) => i.adim).length);
    s.isler = [];
    s.ekran = "liste";
    s.kart = null;
    s.sonuc = null;
  }
  if (["kapi", "eylem", "esik"].includes(s.ekran) && !(s.kart && M.kart(s.kart.id) && M.secenekler(s).some((o) => !M.engel(s, o)))) {
    s.kart = null;
    s.ekran = s.isler.length ? "gun" : "liste";
  }
  if (s.ekran === "sonuc") {
    const r = nesne(d.sonuc), k = M.kart(r.k);
    if (!k) { s.sonuc = null; s.ekran = s.isler.length ? "gun" : "liste"; }
  }
  if (s.ekran === "an" && !nesne(d.an).id) s.an = { id: "yalniz" };
  return s;
}
