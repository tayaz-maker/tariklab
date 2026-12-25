// Son 100 Gün: the rules. Pure functions over one plain state object, no DOM, no clock, no Math.random.
// Twenty weeks of five days. Every week somebody knocks (one event), then one day belongs to the player (one action).
// The whole state is the save (kayit.js), so changing a text or a card never changes what an older save remembers.
import { KARTLAR, KIRILMA, TEKLIF } from "./icerik/olaylar.js";
import { ISLER } from "./icerik/isler.js";
import { ISTEKLER, SAHNELER, HABER, BARIS, OTURMA } from "./icerik/yakinlar.js";
import { GECELER, DINLENME, CALISMA } from "./icerik/gunler.js";
import { HAYATLAR } from "./icerik/hayatlar.js";

export const HAFTA = 20;
export const YUZ = 100;
export const KIM = ["kin", "friend", "young"];
export const OLCU = ["b", "p", "h"];
export const KIRILMA_HAFTASI = 11;
export const OKUMA_HAFTALARI = [5, 10, 15];
/** How far the scale has to lean before a door other than the middle one opens. The way up is steeper. */
export const ESIK = { yukari: 20, asagi: 15 };
export const IS_SAYISI = 3;
export const ADIM_SAYISI = 3;

export const gun = (s) => Math.min(YUZ, 1 + s.t * 5);
export const kalan = (s) => YUZ - gun(s) + 1;
export const hayat = (s) => HAYATLAR.find((h) => h.id === s.hayat);
export const isBul = (id) => ISLER.find((i) => i.id === id);
export const evre = (t) => (t < 4 ? 0 : t < 11 ? 1 : t < 16 ? 2 : 3);
const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
const var_ = (s, f) => s.bayrak.includes(f);
export const bayrakVar = var_;

function karma(metin) {
  let h = 0x811c9dc5;
  for (let i = 0; i < metin.length; i += 1) h = Math.imul(h ^ metin.charCodeAt(i), 0x01000193) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0;
  return (h ^ (h >>> 13)) >>> 0;
}
/** The same seed, week and name always give the same number: loading a save again cannot change a result. */
export const zar = (s, ad) => karma(`${s.seed}|${s.t}|${ad}`) / 4294967296;

// ——— Cards ———
const DEFTER = new Map();
for (const k of [...KARTLAR, ...Object.values(KIRILMA), ...TEKLIF, ...GECELER, ...DINLENME, ...CALISMA]) DEFTER.set(k.id, k);
for (const is of ISLER) is.adimlar.forEach((k, n) => DEFTER.set(`is:${is.id}:${n}`, { ...k, id: `is:${is.id}:${n}`, is: is.id }));
for (const i of ISTEKLER) {
  DEFTER.set(`iste:${i.id}`, { ...i.iste, id: `iste:${i.id}`, kim: i.kim, hayat: [i.hayat] });
  DEFTER.set(`soz:${i.id}`, { ...i.tut, id: `soz:${i.id}`, kim: i.kim, hayat: [i.hayat] });
}
for (const [h, kisiler] of Object.entries(SAHNELER))
  for (const [kim, kartlar] of Object.entries(kisiler)) kartlar.forEach((k, n) => DEFTER.set(`gor:${h}:${kim}:${n}`, { ...k, id: `gor:${h}:${kim}:${n}`, kim }));
for (const k of [...BARIS, ...OTURMA]) DEFTER.set(k.id, k);
export const kart = (id) => DEFTER.get(id);
export const tumKartlar = () => [...DEFTER.values()];
export const istek = (id) => ISTEKLER.find((i) => i.id === id);

// ——— A new hundred days ———
export function yeni(hayatId, seed = 1, bilinen = []) {
  const h = HAYATLAR.find((x) => x.id === hayatId);
  if (!h) throw new Error(`unknown life ${hayatId}`);
  const s = {
    v: 2, seed: seed >>> 0, hayat: h.id, t: 0, ekran: "kapi",
    b: h.bas.b, p: h.bas.p, h: h.bas.h, terazi: 0,
    kisi: Object.fromEntries(KIM.map((k) => [k, { bag: h.bas[k], kus: false, bilir: false, son: -1, hatir: [] }])),
    is: "tam", isler: [], sozler: [], bayrak: [], gelecek: [], gorulen: {}, bilinen: [...bilinen],
    defter: [], gunluk: [], imza: 0, kart: null, sonuc: null, son: null, armagan: 0,
  };
  s.kart = { id: "haber" };
  s.gorulen.haber = 0;
  return s;
}

export function secilebilirIsler(s) {
  return ISLER.filter((i) => !i.hayat || i.hayat.includes(s.hayat));
}
export function listeYaz(s, idler) {
  const uygun = secilebilirIsler(s).map((i) => i.id);
  const secim = [...new Set(idler)].filter((id) => uygun.includes(id));
  if (s.ekran !== "liste" || secim.length !== IS_SAYISI) return false;
  s.isler = secim.map((id, n) => ({ id, adim: n < (s.armagan || 0) ? 1 : 0, bitti: -1 }));
  s.ekran = "gun";
  return true;
}
export const bitenIs = (s) => s.isler.filter((i) => i.adim >= ADIM_SAYISI).length;

// ——— What a card offers ———
export function engel(s, o) {
  if (o.beden && s.b < o.beden) return { beden: o.beden };
  if (o.para && s.p < o.para) return { para: o.para };
  if (o.sart && !o.sart(s)) return { gizli: true };
  return null;
}
export function secenekler(s, ref = s.kart) {
  const k = kart(ref.id);
  if (!k) return [];
  const kim = ref.kim || k.kim;
  const out = k.sec.filter((o) => !engel(s, o)?.gizli);
  // Whoever does not know yet can be told on every visit.
  if (/^(gor|otur):/.test(k.id) && KIM.includes(kim) && !s.kisi[kim].bilir) out.push(HABER[s.hayat][kim]);
  return out;
}
export const haberKarti = (s, kim) => HABER[s.hayat][kim];
/** Concrete effects: `who` is the person of the card, `all` the three of them. */
export function coz(fx = {}, kim) {
  const out = {};
  const ekle = (k, v) => v && (out[k] = (out[k] || 0) + v);
  for (const [k, v] of Object.entries(fx)) {
    if (k === "all") for (const p of KIM) ekle(p, v);
    else if (k === "who") ekle(kim, v);
    else if (k !== "t") ekle(k, v);
  }
  return out;
}
function uygula(s, fx, kim) {
  for (const [k, v] of Object.entries(coz(fx, kim))) {
    if (KIM.includes(k)) {
      s.kisi[k].bag = sinir(s.kisi[k].bag + v, 0, 100);
    } else if (k === "p") s.p = sinir(s.p + v, -60, 200);
    else s[k] = sinir(s[k] + v, 0, 100);
  }
  if (fx?.t) s.terazi = sinir(s.terazi + fx.t, -100, 100);
}
const foto = (s) => ({ b: s.b, p: s.p, h: s.h, ...Object.fromEntries(KIM.map((k) => [k, s.kisi[k].bag])) });
function fark(a, b) {
  const out = {};
  for (const k of Object.keys(a)) if (a[k] !== b[k]) out[k] = b[k] - a[k];
  return out;
}
export function hatirla(s, kim, ne) {
  const l = s.kisi[kim].hatir;
  l.push({ t: s.t, ne });
  if (l.length > 6) l.shift();
}
function yaz(s, k, y, kim) {
  if (y) s.defter.push({ t: s.t, k, y, ...(kim ? { kim } : {}) });
}

// ——— A choice ———
export function sec(s, secId) {
  if (!["kapi", "eylem", "esik"].includes(s.ekran)) return null;
  const ref = s.kart, k = kart(ref.id);
  const o = secenekler(s, ref).find((x) => x.id === secId);
  if (!o || engel(s, o)) return null;
  const kim = ref.kim || k.kim || null;
  const once = foto(s);
  let kol = null, dal = o;
  if (o.risk) {
    kol = zar(s, `${k.id}:${o.id}`) < o.risk.p ? "iyi" : "kotu";
    dal = o.risk[kol];
  }
  for (const d of kol ? [o, dal] : [o]) {
    uygula(s, d.fx, kim);
    for (const f of [d.bayrak].flat()) if (f && !var_(s, f)) s.bayrak.push(f);
    if (d.is) s.is = d.is;
    if (d.bilir) for (const p of d.bilir === "all" ? KIM : [d.bilir === "who" ? kim : d.bilir]) s.kisi[p].bilir = true;
    if (d.kus) { s.kisi[d.kus === "who" ? kim : d.kus].kus = true; }
    if (d.baris) { s.kisi[d.baris === "who" ? kim : d.baris].kus = false; }
    if (d.hatir && kim) hatirla(s, kim, d.hatir);
    if (d.imza) s.imza += 1;
    for (const [n, id, who] of d.sonra || []) s.gelecek.push({ t: s.t + n, id, ...(who || kim ? { kim: who || kim } : {}) });
    if (d.soz) s.sozler.push({ id: d.soz, son: s.t + (d.hafta || 3), d: "acik" });
    if (d.fx?.t && s.ekran !== "esik") yaz(s, `${k.id}/${o.id}${d === o ? "" : `/${kol}`}`, d.fx.t, kim);
  }
  const kayit = { t: s.t, k: k.id, o: o.id, ...(kol ? { kol } : {}), ...(kim ? { kim } : {}) };
  const sonuc = { ...kayit, tur: s.ekran, terazi: (o.fx?.t || 0) + (kol ? dal.fx?.t || 0 : 0) };
  if (s.ekran === "esik") {
    s.gunluk.push(kayit);
    bitir(s);
    return sonuc;
  }
  if (s.ekran === "eylem") eylemSonu(s, k, o, sonuc);
  for (const p of KIM) if (s.kisi[p].bag <= 8 && !s.kisi[p].kus && s.kisi[p].son < s.t) s.kisi[p].kus = true;
  sonuc.fx = fark(once, foto(s));
  s.gunluk.push(kayit);
  if (s.ekran === "eylem") sonuc.hafta = haftaKapat(s);
  s.sonuc = sonuc;
  s.kart = null;
  s.ekran = "sonuc";
  return sonuc;
}

function eylemSonu(s, k, o, sonuc) {
  if (k.is) {
    const i = s.isler.find((x) => x.id === k.is);
    if (i && !o.durur) {
      i.adim += 1;
      sonuc.is = { id: i.id, adim: i.adim };
      if (i.adim >= ADIM_SAYISI) { i.bitti = s.t; uygula(s, { h: 5 }); }
    }
  }
  if (k.id.startsWith("soz:")) {
    const z = s.sozler.find((x) => `soz:${x.id}` === k.id && x.d === "acik");
    if (z) {
      z.d = "tutuldu";
      uygula(s, { t: 3 });
      yaz(s, `tuttu:${z.id}`, 3, k.kim);
      hatirla(s, k.kim, "tuttu");
      sonuc.soz = "tutuldu";
    }
  }
  const kim = s.kart.kim || k.kim;
  if (KIM.includes(kim)) s.kisi[kim].son = s.t;
}

// ——— Closing a week ———
export const UCRET = { tam: 2.6, yari: 1.4, yok: 0 };
export function haftaGideri(s) {
  let y = 2.35 + 0.095 * s.t;
  if (var_(s, "tedavi")) y *= 0.8;
  if (s.is === "tam") y *= 1.12;
  if (s.is === "yok") y *= 0.95;
  if (s.h >= 60) y *= 0.9;
  if (s.h <= 15) y *= 1.15;
  // Calm wears away on its own, a little faster every week: nobody stays at peace by standing still.
  return { b: -Math.round(y), h: -Math.round(5 + 0.35 * s.t), p: Math.round((UCRET[s.is] - hayat(s).gider) * 2) / 2 };
}
function haftaKapat(s) {
  const once = foto(s), satir = [];
  uygula(s, haftaGideri(s));
  if (s.p < 0) {
    uygula(s, { h: -2 });
    satir.push({ k: "borc" });
    if (!var_(s, "borc")) s.bayrak.push("borc");
  }
  for (const kim of KIM) {
    const p = s.kisi[kim];
    const uzak = s.t - p.son;
    uygula(s, { [kim]: s.is === "tam" ? -2 : -1 });
    if (p.kus) continue;
    // People have a will of their own: the close ones come by, the neglected ones go quiet.
    const z = zar(s, `kendi:${kim}`);
    if (p.bag >= 60 && z < 0.22) { uygula(s, { h: 2 }); satir.push({ k: "ugradi", kim }); }
    else if (p.bag < 32 && uzak > 3 && z < 0.4) { uygula(s, { [kim]: -2 }); satir.push({ k: "sustu", kim }); }
    else if (!p.bilir && s.t >= 6 && z < 0.3 && !s.gelecek.some((g) => g.id === "duydu" && g.kim === kim) && s.gorulen[`duydu:${kim}`] == null) {
      s.gelecek.push({ t: s.t + 1, id: "duydu", kim });
    }
  }
  for (const z of s.sozler) {
    if (z.d !== "acik" || z.son > s.t) continue;
    const i = istek(z.id);
    z.d = "bozuldu";
    if (!i) continue;
    uygula(s, { [i.kim]: -13, t: -3 });
    s.kisi[i.kim].kus = true;
    hatirla(s, i.kim, "bozdu");
    yaz(s, `bozdu:${z.id}`, -3, i.kim);
    satir.push({ k: "bozuldu", kim: i.kim, id: z.id });
    for (const p of KIM) if (p !== i.kim) uygula(s, { [p]: -2 });
    s.gelecek.push({ t: s.t + 2, id: "yuzlesme", kim: i.kim, soz: z.id });
  }
  return { fx: fark(once, foto(s)), satir };
}

// ——— What comes to the door ———
const teklifHaftasi = (s, n) => [2, 7, 13][n] + (karma(`${s.seed}|mahir|${n}`) % 3);
export function kirilmaTuru(s) {
  const ort = KIM.reduce((a, k) => a + s.kisi[k].bag, 0) / 3;
  const w = [["beden", s.b * 1.15], ["para", sinir(s.p * 3, 0, 100)], ["insan", ort], ["anlam", s.h]];
  return w.reduce((m, x) => (x[1] < m[1] ? x : m))[0];
}
export function kisiSec(s, kural) {
  const sira = KIM.filter((k) => !s.kisi[k].kus);
  const l = (sira.length ? sira : [...KIM]).sort((a, b) => s.kisi[a].bag - s.kisi[b].bag);
  return kural === "yakin" ? l.at(-1) : l[0];
}
function uygun(s, k) {
  if (k.hayat && !k.hayat.includes(s.hayat)) return false;
  if (k.evre && (s.t < k.evre[0] || s.t > k.evre[1])) return false;
  if (s.gorulen[k.id] != null) return false;
  if (k.kim && KIM.includes(k.kim) && s.kisi[k.kim].kus) return false;
  if (k.sart && !k.sart(s)) return false;
  return k.sec.some((o) => !engel(s, o));
}
function kapiSec(s) {
  if (s.t >= HAFTA - 1) return { id: "son-gece" };
  if (s.t === KIRILMA_HAFTASI) {
    const k = KIRILMA[kirilmaTuru(s)];
    return { id: k.id, ...(k.kisi ? { kim: kisiSec(s, k.kisi) } : {}) };
  }
  const gec = s.gelecek.filter((g) => g.t <= s.t && kart(g.id)).sort((a, b) => a.t - b.t);
  const al = (g) => { s.gelecek.splice(s.gelecek.indexOf(g), 1); return { id: g.id, ...(g.kim ? { kim: g.kim } : {}), ...(g.soz ? { soz: g.soz } : {}) }; };
  if (gec.length && gec[0].t < s.t) return al(gec[0]);
  const n = s.gorulenTeklif || 0;
  if (n < 3 && s.t >= teklifHaftasi(s, n)) {
    // The first time he has to introduce himself.
    const havuz = TEKLIF.filter((k) => uygun(s, k) && (n > 0 || k.id === "teklif-gun")).sort((a, b) => zar(s, a.id) - zar(s, b.id));
    if (havuz.length) { s.gorulenTeklif = n + 1; return { id: havuz[0].id }; }
  }
  if (gec.length) return al(gec[0]);
  // Requests of the three, spread over the weeks; never more than two promises open at once.
  const acik = s.sozler.filter((z) => z.d === "acik").length;
  if (s.t >= 1 && s.t <= 15 && acik < 2 && s.t - (s.sonIstek ?? -3) >= 3) {
    const l = ISTEKLER.filter((i) => i.hayat === s.hayat && uygun(s, kart(`iste:${i.id}`)) && (!i.evre || (s.t >= i.evre[0] && s.t <= i.evre[1])));
    if (l.length) {
      s.sonIstek = s.t;
      return { id: `iste:${l.sort((a, b) => zar(s, a.id) - zar(s, b.id))[0].id}` };
    }
  }
  const sonEtiket = s.gunluk.slice(-6).map((g) => kart(g.k)?.etiket).filter(Boolean);
  const havuz = KARTLAR.filter((k) => !k.donen && uygun(s, k)).map((k) => {
    let w = typeof k.agirlik === "function" ? k.agirlik(s) : k.agirlik || 1;
    if (k.hayat) w *= 1.6;
    if (k.etiket && sonEtiket.includes(k.etiket)) w *= 0.3;
    if (s.bilinen.includes(k.id)) w *= 0.2;
    return [-Math.log(1 - zar(s, `kart:${k.id}`) * 0.999999) / w, k];
  });
  havuz.sort((a, b) => a[0] - b[0]);
  const k = havuz[0]?.[1] || kart("bos-gun");
  return { id: k.id, ...(k.kisi ? { kim: kisiSec(s, k.kisi) } : {}) };
}
function kapiAc(s) {
  s.kart = kapiSec(s);
  s.gorulen[s.kart.id] = s.t;
  if (s.kart.kim) s.gorulen[`${s.kart.id}:${s.kart.kim}`] = s.t;
  s.ekran = "kapi";
}

/** "Go on": from a result, a reading or the last night to whatever comes next. */
export function ilerle(s) {
  if (s.ekran === "defter") { kapiAc(s); return true; }
  if (s.ekran === "an") { s.kart = { id: "savunma" }; s.ekran = "esik"; return true; }
  if (s.ekran !== "sonuc") return false;
  const tur = s.sonuc.tur;
  s.sonuc = null;
  if (tur === "kapi") {
    if (s.b <= 0) { esik(s, true); return true; }
    s.ekran = s.isler.length ? "gun" : "liste";
    return true;
  }
  if (s.b <= 0) { esik(s, true); return true; }
  if (s.t >= HAFTA - 1) { esik(s, false); return true; }
  s.t += 1;
  if (OKUMA_HAFTALARI.includes(s.t)) s.ekran = "defter";
  else kapiAc(s);
  return true;
}

// ——— The day that is yours ———
export function eylemler(s) {
  const l = [];
  for (const z of s.sozler) if (z.d === "acik" && kart(`soz:${z.id}`)) l.push({ id: `soz:${z.id}`, tur: "soz", kim: istek(z.id).kim, kalan: z.son - s.t });
  for (const i of s.isler) l.push({ id: `is:${i.id}`, tur: "is", is: i.id, adim: i.adim, bitti: i.adim >= ADIM_SAYISI });
  for (const kim of KIM) l.push({ id: `gor:${kim}`, tur: "kisi", kim, kus: s.kisi[kim].kus });
  l.push({ id: "dinlen", tur: "ben" });
  if (s.is !== "yok") l.push({ id: "calis", tur: "ben" });
  l.push({ id: "gece", tur: "ben" });
  return l;
}
const enAz = (s, liste) => [...liste].sort((a, b) => (s.gorulen[a.id] ?? -9) - (s.gorulen[b.id] ?? -9) || zar(s, a.id) - zar(s, b.id))[0];
export function eylem(s, id) {
  if (s.ekran !== "gun" || !eylemler(s).some((e) => e.id === id && !e.bitti)) return false;
  let ref = null;
  const [tur, alt] = id.split(":");
  if (tur === "soz") ref = { id };
  else if (tur === "is") ref = { id: `is:${alt}:${s.isler.find((i) => i.id === alt).adim}` };
  else if (tur === "gor") {
    if (s.kisi[alt].kus) ref = { id: enAz(s, BARIS).id, kim: alt };
    else {
      const n = SAHNELER[s.hayat][alt].findIndex((k, i) => s.gorulen[`gor:${s.hayat}:${alt}:${i}`] == null && (!k.sart || k.sart(s)));
      ref = n >= 0 ? { id: `gor:${s.hayat}:${alt}:${n}` } : { id: enAz(s, OTURMA).id, kim: alt };
    }
  } else if (tur === "dinlen") ref = { id: enAz(s, DINLENME).id };
  else if (tur === "calis") ref = { id: enAz(s, CALISMA.filter((k) => k.hayat.includes(s.hayat))).id };
  else ref = { id: enAz(s, GECELER.filter((k) => (!k.sart || k.sart(s)) && (!k.evre || (s.t >= k.evre[0] && s.t <= k.evre[1])))).id };
  s.kart = ref;
  s.gorulen[ref.id] = s.t;
  s.ekran = "eylem";
  return true;
}
/** Until a choice is made the day can still be spent on something else. */
export function vazgec(s) {
  if (s.ekran !== "eylem") return false;
  delete s.gorulen[s.kart.id];
  s.kart = null;
  s.ekran = "gun";
  return true;
}

// ——— The line somebody remembers ———
export function hatirSatiri(s, kim) {
  const p = s.kisi[kim];
  const h = [...p.hatir].reverse().find((x) => x.t < s.t);
  if (h && s.t - h.t <= 6) return h.ne;
  if (p.son >= 0 && s.t - p.son >= 5) return "uzak";
  return null;
}

// ——— The end ———
function esik(s, erken) {
  s.erken = erken;
  for (const z of s.sozler) if (z.d === "acik") { z.d = "kaldi"; uygula(s, { t: -1 }); yaz(s, `kaldi:${z.id}`, -1, istek(z.id)?.kim); }
  for (const kim of KIM) if (!s.kisi[kim].bilir) { uygula(s, { t: -1 }); yaz(s, "gizli", -1, kim); }
  const n = bitenIs(s);
  if (n) uygula(s, { t: n * 2 });
  const seven = KIM.filter((k) => !s.kisi[k].kus && s.kisi[k].bag >= 40).sort((a, b) => s.kisi[b].bag - s.kisi[a].bag);
  s.an = { id: erken ? "erken" : seven.length === 3 ? "sofra" : seven.length ? "biri" : "yalniz", ...(seven.length ? { kim: seven[0] } : {}) };
  s.kart = null;
  s.ekran = "an";
}
export const yer = (terazi) => (terazi >= ESIK.yukari ? "cennet" : terazi <= -ESIK.asagi ? "cehennem" : "araf");
export function sonHangi(s) {
  const ort = KIM.reduce((a, k) => a + s.kisi[k].bag, 0) / 3, n = bitenIs(s), y = yer(s.terazi);
  if (y === "cennet") return n === IS_SAYISI ? "c-is" : ort >= 58 ? "c-sofra" : "c-bahce";
  if (y === "cehennem") return s.imza >= 3 || (s.imza === 2 && ort >= 34) ? "h-imza" : ort < 34 ? "h-ev" : "h-ayna";
  return n === 0 || (n === 1 && s.erken) ? "a-yarim" : KIM.some((k) => s.kisi[k].kus) ? "a-kapi" : "a-salon";
}
function bitir(s) {
  s.son = { id: sonHangi(s), yer: yer(s.terazi), terazi: s.terazi, gun: s.erken ? gun(s) : YUZ, erken: Boolean(s.erken), biten: bitenIs(s), kim: KIM.find((k) => s.kisi[k].kus) || kisiSec(s, "uzak") };
  s.kart = null;
  s.ekran = "son";
}
/** The heaviest lines of the book, both sides, for the readings and the last landing. */
export function agirSatirlar(s, n = 3) {
  return [...s.defter].map((d, i) => ({ ...d, i })).sort((a, b) => Math.abs(b.y) - Math.abs(a.y) || b.i - a.i).slice(0, n);
}
