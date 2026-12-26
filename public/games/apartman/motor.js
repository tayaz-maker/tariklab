// Apartman · the rules.
//
// A year is forty-eight weeks. Every week has a story at the door, three
// evenings to spend (a file, a doorstep, a night round), one meeting and a
// close. Everything the player sees on screen before deciding comes from the
// same functions that settle the decision, so a forecast never lies.
//
// This module sits on top of the shared engine: the resident sheet and the
// story chains come from there and the save format stays readable by it. One
// unit of money is ten lira; only the screen multiplies.

import { create as tabanKur, normalize as tabanOku } from "../next-wave.js";
import { ISSUES, ISSUE_TEMPLATES } from "../next-wave/apartman-data.js";
import {
  apartmanCandidates, applyApartmanEventChoice, openApartmanStory, resolveApartmanChainEffect, summarizeApartmanRun,
} from "../next-wave/apartman-chains.js";
import { BUTCE, cozumler, SABLON, sablonAnahtar, SOZLESME, TUR, yamaKazanci } from "./cozumler.js";
import { KISILER } from "./kisiler.js";
import { biliniyor, dosyali, endeks, fiyat, guvenOyu, HESAPCI, ilgililer, kisiAdi, oylama, sezgi, yuk } from "./oy.js";
import { hava, HAVA_YIPRANMA, karma, MEVSIM_YIPRANMA, takvim, YIL_HAFTA } from "./takvim.js";
import { SAHNELER } from "./tur.js";
import { asansorEtiketi, MEVSIM_OLAY, olayGovde } from "./mevsim.js";
import { konukKarar } from "./konuklar.js";
import { BINALAR, tabelaTemizle } from "./isimler.js";
import { HEDEFLER, karneYaz } from "./karne.js";
import { mansetSec } from "./gazete.js";
import { CAY_SOHBETI } from "./cay.js";
import { grupHafta, SORULAR } from "./grup.js";
import { HIKAYE_IZI, izBirak, KARAR_IZI } from "./izler.js";
import { bankada, telHafta, telIs, telKur } from "./telefon.js";

export { cozumler, fiyat, sezgi, oylama, guvenOyu, biliniyor, ilgililer, kisiAdi, yuk, dosyali, endeks };

export const LIRA = 10;
export const NEDENLER = ["kura", "kavga", "emekli"];
export const IKNA_HAK = 3;
export const TUR_DURAK = 3;
export const SOZ_SINIR = 4;
const D = () => globalThis.TarikLabDepth;
const kis = (n, a = 0, b = 100) => Math.max(a, Math.min(b, n));
const yuvarla = (n) => Math.round(n * 10) / 10;

export const kisi = (s, id) => s.residents.find((r) => r.id === id);
export const parca = (s, id) => s.building.parts.find((p) => p.id === id);
export const acikMeseleler = (s) => s.issues.filter((i) => i.status === "acik");
export const ortGuven = (s) => s.residents.reduce((n, r) => n + r.trust, 0) / Math.max(1, s.residents.length);
export const pay = (s) => Math.round((s.finance.dues * yuk(s)) / Math.max(1, s.residents.length));
/** What one flat pays or owes. In the accounts a neighbour stands for the flats of the other blocks as well. */
export const daire = (s, v) => Math.round((v || 0) / yuk(s));
export const toplamBorc = (s) => Object.values(s.apt?.borc || {}).reduce((n, v) => n + v, 0);

/** Deterministic dice kept in the save. */
function zar(s) {
  s.apt.rng = (s.apt.rng + 1) >>> 0;
  return karma(s.meta.seed || 1, s.apt.rng + 1000);
}
const sec = (s, dizi) => dizi[Math.floor(zar(s) * dizi.length)];
function agirlikli(s, dizi, agirlik) {
  const w = dizi.map(agirlik);
  let z = zar(s) * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < dizi.length; i += 1) {
    z -= w[i];
    if (z <= 0) return dizi[i];
  }
  return dizi.at(-1);
}

// ---- the week's paper trail -------------------------------------------------

const olay = (s, k, d = {}) => s.apt.bu.olay.push({ k, ...d });
function kasa(s, k, v, d = {}) {
  if (!v) return;
  s.finance.cash += v;
  s.apt.bu.kalem.push({ k, v, ...d });
}
export function guvenEkle(s, id, v) {
  const r = kisi(s, id);
  if (!r || !v) return;
  const once = r.trust;
  // Affection is hard to stack and contempt has a floor.
  const oran = v > 0 && once > 55 ? Math.max(0.25, 1 - (once - 55) / 45) : v < 0 && once < 35 ? Math.max(0.35, once / 35) : 1;
  r.trust = yuvarla(kis(r.trust + v * oran));
  s.apt.bu.guven[id] = yuvarla((s.apt.bu.guven[id] || 0) + r.trust - once);
}
const hepsine = (s, v) => s.residents.forEach((r) => guvenEkle(s, r.id, v));
function parcaEkle(s, id, v) {
  const p = parca(s, id);
  if (!p) return;
  p.condition = yuvarla(kis(p.condition + v));
  binaHesapla(s);
}
function binaHesapla(s) {
  s.building.condition = Math.round(s.building.parts.reduce((n, p) => n + p.condition, 0) / s.building.parts.length);
}
function iliskiEkle(s, a, b, v) {
  for (const [x, y] of [[a, b], [b, a]]) {
    const r = kisi(s, x);
    if (r && kisi(s, y)) r.relations[y] = kis((r.relations[y] || 0) + v, -100, 100);
  }
}
const gecmis = (s, satir) => {
  s.history = (s.history || []).concat({ week: s.week, ...satir }).slice(-80);
};
const hatirla = (s, r, type, sentiment) => D().remember(r, { id: `${type}-${s.week}`, type, turn: s.week, sentiment, weight: Math.abs(sentiment) || 1, tags: [] });

/** One vocabulary for the effects of seasonal events, night scenes and replies. */
export function uygula(s, e, kaynak) {
  if (!e) return;
  if (e.kasa) kasa(s, e.kasa > 0 ? "ek-gelir" : "ek-gider", e.kasa < 0 ? Math.round(e.kasa * yuk(s)) : e.kasa, { n: kaynak });
  for (const [id, v] of Object.entries(e.parca || {})) parcaEkle(s, id, v);
  for (const [id, v] of Object.entries(e.guven || {})) guvenEkle(s, id, v);
  if (e.hepsi) hepsine(s, e.hepsi);
  if (e.onlem) s.apt.onlem[e.onlem] = s.week;
  if (e.iliski) iliskiEkle(s, ...e.iliski);
  if (e.grup) grupEkle(s, e.grup);
  if (e.denetim) denetle(s);
  if (e.bil) {
    const kim = Array.isArray(e.bil) ? e.bil : [...s.residents].sort((a, b) => b.influence - a.influence).filter((r) => s.apt.bilinen[r.id] !== s.week).slice(0, e.bil).map((r) => r.id);
    for (const id of kim) s.apt.bilinen[id] = s.week;
  }
}

function denetle(s) {
  const renk = asansorEtiketi(parca(s, "asansor")?.condition ?? 60);
  s.apt.etiket = { renk, hafta: s.week };
  olay(s, "etiket", { renk });
  if (renk === "kirmizi") {
    s.apt.kapali.asansor = 999;
    if (!acikMeseleler(s).some((i) => i.system === "asansor")) meseleAc(s, "asansor-ariza");
  } else if (renk === "yesil") hepsine(s, 1);
}

// ---- issues -----------------------------------------------------------------

/** Every issue the building can throw at the desk, keyed by template. */
export const KATALOG = Object.fromEntries([
  ...[...ISSUES, ...ISSUE_TEMPLATES].map((t) => [t.id, { type: t.type, system: t.system || null, title: t.title, severity: t.severity || 2, parties: t.parties, cheapFails: t.cheapFails, m: SABLON[t.id]?.m }]),
  ...Object.entries(SABLON).filter(([, v]) => v.b).map(([id, v]) => [id, { type: v.tip, system: v.sistem || null, title: v.b[0], severity: v.sev || 2, parties: [...(v.sucu || []), ...(v.magdur || [])], m: v.m }]),
]);

export function meseleAc(s, anahtar, ek = {}) {
  const t = KATALOG[anahtar];
  if (!t) return null;
  const id = s.issues.some((i) => i.id === anahtar) ? `${anahtar}@${s.week}` : anahtar;
  if (s.issues.some((i) => i.id === id)) return null;
  const issue = { id, type: t.type, system: t.system, title: t.title, status: "acik", severity: t.severity, parties: t.parties || [], acildi: s.week, ...ek };
  if (t.cheapFails) issue.cheapFails = true;
  s.issues.push(issue);
  olay(s, "mesele", { i: id });
  return issue;
}
function kapat(s, issue, nasil) {
  issue.status = "kapali";
  issue.kapandi = s.week;
  issue.nasil = nasil;
  s.apt.istat.kapanan += 1;
}


function meseleCikar(s) {
  const a = s.apt;
  const t = takvim(s.week);
  const acik = acikMeseleler(s);
  const olasi = acik.length < 3 ? 1 : acik.length < 5 ? 0.86 : acik.length < 7 ? 0.45 : 0.1;
  if (zar(s) > olasi) return;
  const aday = Object.entries(KATALOG).filter(([k, x]) => {
    if (x.m && !x.m.includes(t.mevsim)) return false;
    const eski = s.issues.filter((i) => sablonAnahtar(i) === k);
    if (eski.some((i) => i.status === "acik" || s.week - (i.kapandi || i.acildi || 0) < 14)) return false;
    if (x.system && acik.some((i) => i.system === x.system)) return false;
    return !(x.system && (a.hizmet[x.system] || 0) >= s.week);
  });
  if (!aday.length) return;
  const [k, x] = agirlikli(s, aday, ([, v]) => {
    if (!v.system) return 0.5;
    const c = parca(s, v.system)?.condition ?? 60;
    return 0.15 + ((100 - c) / 42) ** 2 * (MEVSIM_YIPRANMA[v.system]?.[t.mevsim] ?? 1);
  });
  if (x.system && a.onlem[x.system]) {
    delete a.onlem[x.system];
    a.istat.onlenen += 1;
    olay(s, "onlendi", { sistem: x.system });
    return;
  }
  const c = x.system ? parca(s, x.system)?.condition ?? 60 : 60;
  meseleAc(s, k, { severity: kis(x.severity + (c < 38 ? 1 : 0), 1, 5) });
}

function buyut(s) {
  for (const i of acikMeseleler(s)) {
    if (i.acildi == null) i.acildi = s.week;
    if (i.system && (s.apt.kapali[i.system] || 0) >= s.week) continue;
    const yas = s.week - i.acildi;
    if (yas > 0 && yas % 3 === 0 && i.severity < 5) {
      i.severity += 1;
      if (i.severity === 5) i.besinci = s.week;
      olay(s, "buyudu", { i: i.id, n: i.severity });
    }
    if (i.severity >= 5 && s.week - (i.besinci ?? s.week) >= 2) kriz(s, i);
  }
}

/** What a matter left at five does to the building. */
function kriz(s, i) {
  s.apt.istat.kriz += 1;
  s.apt.ilgi = { kriz: s.week };
  if (i.system) {
    parcaEkle(s, i.system, -14);
    kasa(s, "kriz", -Math.round(1100 * yuk(s) * endeks(s)), { i: i.id });
    hepsine(s, -3);
    i.severity = 4;
    delete i.besinci;
    i.acildi = s.week;
  } else {
    const { sucu, magdur, borclu } = ilgililer(s, i);
    for (const id of new Set([...magdur, ...borclu])) guvenEkle(s, id, -9);
    for (const a of sucu) for (const b of magdur) iliskiEkle(s, a, b, -22);
    hepsine(s, -2);
    i.severity = 3;
    delete i.besinci;
    i.acildi = s.week;
  }
  olay(s, "kriz", { i: i.id, sistem: i.system || null });
}

// ---- debts --------------------------------------------------------------------

export const borclular = (s) => s.residents.filter((r) => (s.apt.borc[r.id] || 0) > 0);
function borcYaz(s) {
  s.finance.arrears = Math.round(toplamBorc(s));
}
function taksiteBagla(s, id, hafta = 8) {
  const b = s.apt.borc[id] || 0;
  const r = kisi(s, id);
  if (!r || b <= 0) return false;
  s.apt.taksit[id] = { h: Math.ceil(b / hafta), k: hafta };
  r.pays = true;
  return true;
}

// ---- promises -------------------------------------------------------------------

function sozEkle(s, id) {
  const p = KISILER[id]?.soz;
  if (!p || s.apt.sozler.some((x) => x.kim === id) || s.apt.sozler.length >= SOZ_SINIR) return false;
  const soz = { kim: id, tur: p.tur, son: s.week + p.hafta, basladi: s.week };
  if (p.tur === "sistem") Object.assign(soz, { sistem: p.sistem, hedef: p.hedef });
  if (p.tur === "zamyok") soz.aidat = s.finance.dues;
  if (p.tur === "mesele") {
    const m = acikMeseleler(s).find((i) => { const k = ilgililer(s, i); return [...k.sucu, ...k.magdur, ...(i.parties || [])].includes(id); });
    if (!m) return false;
    soz.i = m.id;
  }
  s.apt.sozler.push(soz);
  return true;
}
/** Can this neighbour be promised anything right now? */
export function sozVerilir(s, id) {
  const p = KISILER[id]?.soz;
  if (!p || s.apt.sozler.length >= SOZ_SINIR || s.apt.sozler.some((x) => x.kim === id)) return false;
  if (p.tur === "sistem") return (parca(s, p.sistem)?.condition ?? 0) < p.hedef;
  if (p.tur === "mesele") return acikMeseleler(s).some((i) => { const k = ilgililer(s, i); return [...k.sucu, ...k.magdur, ...(i.parties || [])].includes(id); });
  return true;
}
/** true kept, false broken, null still running. */
export function sozDurum(s, x) {
  if (x.tur === "sistem") {
    if ((parca(s, x.sistem)?.condition ?? 0) >= x.hedef) return true;
  } else if (x.tur === "mesele") {
    const m = s.issues.find((i) => i.id === x.i);
    if (!m || m.status !== "acik") return true;
  } else if (x.tur === "zamyok") {
    if (s.finance.dues > x.aidat) return false;
    return s.week >= x.son ? true : null;
  }
  return s.week >= x.son ? false : null;
}
function sozleriTopla(s) {
  const kalan = [];
  for (const x of s.apt.sozler) {
    const d = sozDurum(s, x);
    if (d === null) { kalan.push(x); continue; }
    const r = kisi(s, x.kim);
    s.apt.sozSonuc = s.apt.sozSonuc.concat({ kim: x.kim, tuttu: d, hafta: s.week }).slice(-24);
    s.apt.istat[d ? "sozTuttu" : "sozBozdu"] += 1;
    guvenEkle(s, x.kim, d ? 11 : -17);
    if (r) hatirla(s, r, d ? "soz-tuttu" : "soz-bozdu", d ? 3 : -4);
    olay(s, d ? "soz-tuttu" : "soz-bozdu", { kim: x.kim });
  }
  s.apt.sozler = kalan;
}

// ---- setting up and reading saves ----------------------------------------------

const bosHafta = (s) => ({ hafta: s.week, kalem: [], olay: [], guven: {}, kasa0: Math.round(s.finance.cash), guven0: Math.round(ortGuven(s)), bina0: s.building.condition, parca0: Object.fromEntries(s.building.parts.map((p) => [p.id, Math.round(p.condition)])) });

function aptKur(s) {
  const yok = s.residents.filter((r) => r.pays === false);
  const borc = {};
  if (yok.length) for (const [n, r] of yok.entries()) borc[r.id] = Math.round((s.finance.arrears || 0) * (yok.length === 1 ? 1 : yok.length === 2 ? [0.55, 0.45][n] : n === 0 ? 0.36 : n === 1 ? 0.38 : 0.26 / (yok.length - 2)));
  return {
    v: 3, rng: 0, ad: "", neden: "kura", bina: BINALAR[0], aksamMax: 3, aksam: 3,
    borc, taksit: {}, sozler: [], sozSonuc: [], lobi: {}, bilinen: {}, cay: {}, onlem: {}, hizmet: {}, kapali: {}, etiket: null,
    tur: null, gorulen: {}, toplanti: null, rakip: null, rakipSon: 0, hedefAday: [], hedef: [], hedefSonuc: [],
    iz: {}, grup: [], grupSoru: null, grupSorulan: [], kapaklar: [], mevsim: {}, secimler: [], tekrar: null, olaganustu: null, acilSon: -9,
    istat: { kapanan: 0, onlenen: 0, kriz: 0, sozTuttu: 0, sozBozdu: 0, toplanti: 0, kabul: 0, tur: 0, cay: 0, tahsil: 0, acil: 0, zam: 0 },
    bu: null, rapor: null, yilSon: null, yilBasi: null, tel: telKur(),
  };
}

/** Saves from the earlier rules get their missing pages; nothing they hold is rewritten twice. */
export function normalize(id, ham) {
  const s = tabanOku(id, ham);
  if (!s || id !== "apartman") return s;
  if (!s.residents?.length || !s.building?.parts?.length || !s.finance) return null;
  const yeni = aptKur(s);
  if (!s.apt || typeof s.apt !== "object") s.apt = yeni;
  else for (const [k, v] of Object.entries(yeni)) if (s.apt[k] === undefined) s.apt[k] = v;
  for (const [k, v] of Object.entries(yeni.istat)) if (!Number.isFinite(s.apt.istat[k])) s.apt.istat[k] = v;
  for (const [k, v] of Object.entries(yeni.tel)) if (s.apt.tel[k] === undefined) s.apt.tel[k] = v;
  s.flags ||= {};
  for (const i of s.issues) if (i.status === "acik" && i.acildi == null) i.acildi = s.week;
  if (!s.apt.bu) s.apt.bu = bosHafta(s);
  if (!s.apt.yilBasi) s.apt.yilBasi = { hafta: s.week, kasa: Math.round(s.finance.cash), guven: Math.round(ortGuven(s)), bina: s.building.condition, borc: Math.round(toplamBorc(s)) };
  if (!s.apt.hedefAday.length && !s.apt.hedef.length) hedefSun(s);
  // A year that ended under the earlier rules still gets its report card.
  if (s.runSummary && !s.apt.yilSon) s.apt.yilSon = { ...karneYaz(s, false), yil: takvim(s.week).yil, goruldu: false };
  return s;
}

export const SITE = {
  2: { load: 1, kapasite: 6, evre: "apartman yönetimi" },
  4: { load: 1.55, kapasite: 8, evre: "site kurulu" },
  10: { load: 2.6, kapasite: 11, evre: "profesyonel tesis yönetimi" },
};

/** Fresh game. `kur` turns the setup form into a different building every time. */
export function create(id = "apartman") {
  const s = tabanKur(id);
  if (id !== "apartman") return s;
  return normalize(id, s);
}
export function kur(s, { tohum = 12345, ad = "", neden = "kura", bina = BINALAR[0], blok = 2 } = {}) {
  const site = SITE[blok] || SITE[2];
  s.meta.seed = tohum >>> 0 || 1;
  s.site = { blocks: blok, units: blok * 16, serviceLoad: site.load, operationalCapacity: site.kapasite };
  s.finance = { cash: Math.round(12000 * site.load), dues: 2400, arrears: Math.round(1800 * site.load) };
  s.progression.phase = site.evre;
  s.issues = [];
  delete s.apt;
  s.apt = aptKur(s);
  Object.assign(s.apt, { ad: String(ad).trim().slice(0, 18), neden: NEDENLER.includes(neden) ? neden : "kura", bina: tabelaTemizle(bina) });
  // No two buildings start in the same state.
  for (const p of s.building.parts) p.condition = kis(Math.round(p.condition + (zar(s) - 0.5) * 14), 30, 84);
  for (const r of s.residents) r.trust = kis(Math.round(r.trust + (zar(s) - 0.5) * 12), 28, 78);
  const ekle = (h) => Object.entries(h).forEach(([k, v]) => { const r = kisi(s, k); if (r) r.trust = kis(r.trust + v); });
  if (s.apt.neden === "kavga") ekle({ r3: 10, r7: 8, r9: -8, r0: -4 });
  if (s.apt.neden === "emekli") { s.apt.aksamMax = 4; s.apt.aksam = 4; ekle({ r12: -6, r8: -6, r6: -6 }); }
  binaHesapla(s);
  s.apt.bu = bosHafta(s);
  s.apt.yilBasi = { hafta: 1, kasa: s.finance.cash, guven: Math.round(ortGuven(s)), bina: s.building.condition, borc: Math.round(toplamBorc(s)) };
  meseleAc(s, "i1");
  meseleAc(s, "i5");
  meseleAc(s, "i3");
  meseleAc(s, sec(s, ["i2", "i4", "temizlik-kapici", "kargo", "otopark-yer", "guvenlik-kapi"]));
  s.apt.bu.olay = [];
  // The shared engine opened its first story; put it back and let the director choose.
  if (s.activeEvent) {
    const st = s.flags.chains?.[s.activeEvent.chainId];
    if (st) st.status = "idle";
    if (s.eventDirector) { s.eventDirector.cooldowns = {}; s.eventDirector.history = []; }
    s.activeEvent = null;
  }
  hedefSun(s);
  hikayeSec(s, true);
  siyaset(s);
  grupYaz(s);
  return s;
}

function hedefSun(s) {
  const t = takvim(s.week);
  const havuz = HEDEFLER.filter((h) => !h.sart || h.sart(s, t));
  const secilen = [];
  const kalan = [...havuz];
  while (secilen.length < 4 && kalan.length) secilen.push(...kalan.splice(Math.floor(zar(s) * kalan.length), 1));
  s.apt.hedefAday = secilen.map((h) => ({ id: h.id, ...(h.kur?.(s, t) || {}) }));
  s.apt.hedef = [];
}

// ---- stories ---------------------------------------------------------------------

// Some of the older stories talk about the ballot box or about cold rooms: they
// wait until that is true.
const SANDIK_YAKINKEN = new Set(["su-kolon-3", "su-kolon-4", "gurultu-4-3", "gurultu-4-4", "aidat-leyla-3", "aidat-liste-3", "guven-3", "kamera-3"]);
const SOGUKTA = new Set(["yakit-1", "yakit-2", "yakit-4"]);
const vaktiGeldi = (s, t, id) =>
  (!SANDIK_YAKINKEN.has(id) || secimHaftasi(s) - s.week <= 4) && (!SOGUKTA.has(id) || t.ay <= 5);

function hikayeSec(s, ilk = false) {
  if (s.activeEvent && !s.activeEvent.resolved) return;
  const t = takvim(s.week);
  const h = hava(s.meta.seed, s.week);
  const mevsim = ilk ? [] : MEVSIM_OLAY.filter((o) => {
    if (s.apt.mevsim[o.id] === t.yil || t.yilHafta < o.hafta[0] || t.yilHafta > o.hafta[1]) return false;
    if (o.hava && o.hava !== h && t.yilHafta < o.hafta[1]) return false;
    return !o.sart || o.sart(s);
  });
  for (const o of mevsim) {
    const kalan = o.hafta[1] - t.yilHafta + 1;
    // Seasonal windows close: the shorter what is left, the likelier it is now.
    if (zar(s) < (o.olasi ? o.olasi / 6 : Math.min(1, 1.5 / kalan))) return mevsimAc(s, o, t.yil);
  }
  // The very first story may also come from the ones written for week two.
  const hafta = s.week;
  if (ilk) s.week = Math.max(2, hafta);
  const aday = apartmanCandidates(s).filter((c) => vaktiGeldi(s, t, c.node.id));
  s.week = hafta;
  if (!aday.length || (!ilk && zar(s) > 0.9)) return;
  const yakin = secimHaftasi(s) - s.week <= 3;
  openApartmanStory(s, agirlikli(s, aday, (c) => {
    let w = 1 / (1 + Math.max(0, (c.node.minWeek || 0) - 4) * 0.02);
    if (c.st.stage > 0) w *= 2.2;
    if (c.node.family === "politik" || c.chain.family === "politik") w *= yakin ? 3 : 0.7;
    return w;
  }));
}
function mevsimAc(s, o, yil) {
  s.apt.mevsim[o.id] = yil;
  s.activeEvent = { chainId: "mevsim", nodeId: o.id, stage: 0, week: s.week, title: o.b[0], body: olayGovde(o, s)[0], family: "mevsim", choices: o.sec.map((c) => ({ id: c.id, label: c.ad[0] })) };
}
function olayKarar(s, belirtec) {
  const ev = s.activeEvent;
  if (!ev || ev.resolved) return;
  const [zincir, dugum, secim] = belirtec.split(":");
  if (ev.chainId !== zincir || ev.nodeId !== dugum) return;
  const baslik = { c: zincir, n: dugum };
  if (zincir === "mevsim") {
    const o = MEVSIM_OLAY.find((x) => x.id === dugum);
    const c = o?.sec.find((x) => x.id === secim) || o?.sec.at(-1);
    if (c) { uygula(s, c.etki, `mevsim:${dugum}`); izBirak(s, HIKAYE_IZI[`${dugum}:${c.id}`]); if (c.konuk) konukKarar(s, c.konuk); }
    gecmis(s, { type: "mevsim", node: dugum, choice: c?.id, text: `${ev.title} · ${c?.ad[0] || ""}` });
    olay(s, "hikaye", { ...baslik, s: c?.id });
    s.activeEvent = null;
    return;
  }
  // The shared chains write straight into the state: measure what they moved so
  // bills grow with the estate and the week's report can show them.
  const once = { kasa: s.finance.cash, bina: s.building.condition, guven: s.residents.map((r) => r.trust) };
  applyApartmanEventChoice(s, belirtec);
  const secilen = s.history.at(-1)?.choice;
  izBirak(s, HIKAYE_IZI[`${dugum}:${secilen}`]);
  const fark = s.finance.cash - once.kasa;
  if (fark) {
    s.finance.cash = once.kasa;
    kasa(s, fark < 0 ? "hikaye-gider" : "hikaye-gelir", fark < 0 ? Math.round(fark * yuk(s)) : fark, baslik);
  }
  const bina = s.building.condition - once.bina;
  if (bina) for (const p of s.building.parts) p.condition = kis(p.condition + bina);
  binaHesapla(s);
  s.residents.forEach((r, n) => {
    const d = r.trust - once.guven[n];
    if (d) s.apt.bu.guven[r.id] = yuvarla((s.apt.bu.guven[r.id] || 0) + d);
  });
  for (const i of s.issues) if (i.status === "acik" && i.acildi == null) i.acildi = s.week;
  olay(s, "hikaye", { ...baslik, s: secilen });
}

// ---- evenings ----------------------------------------------------------------------

export const aksamVar = (s) => !s.runSummary && s.apt.aksam > 0;
const aksamHarca = (s) => { s.apt.aksam -= 1; };

function hazirla(s, id) {
  const hazir = s.flags.prepared || [];
  if (!aksamVar(s) || hazir.length >= 2 || hazir.includes(id) || (id !== "butce" && !acikMeseleler(s).some((i) => i.id === id))) return;
  s.flags.prepared = hazir.concat(id);
  aksamHarca(s);
  gecmis(s, { type: "preparation", issue: id });
  olay(s, "dosya", { i: id });
}

/** Outcome of asking for a vote at the door, shown before the player knocks. */
export const oyVerir = (s, r) => r.trust + (s.apt.bilinen[r.id] === s.week ? 6 : 0) >= 46 && s.apt.rakip?.kim !== r.id;
export const borcVerir = (s, r) => r.trust >= 42;

function kapi(s, id, is) {
  const r = kisi(s, id);
  if (!r || !aksamVar(s)) return;
  const a = s.apt;
  let sonuc = is;
  let bolum = null;
  if (is === "cay") {
    const son = a.cay[id] ?? -9;
    if (son === s.week) { guvenEkle(s, id, -1); sonuc = "cay-"; }
    else { guvenEkle(s, id, s.week - son <= 4 ? 2 : 5); sonuc = "cay+"; a.istat.cay += 1; bolum = cayBolumu(a, id); }
    a.cay[id] = s.week;
  } else if (is === "oy") {
    if (oyVerir(s, r)) { a.lobi[id] = { v: 0.95 }; sonuc = "oy+"; }
    else { guvenEkle(s, id, -2); sonuc = "oy-"; }
  } else if (is === "soz") {
    if (!sozVerilir(s, id) || !sozEkle(s, id)) return;
    guvenEkle(s, id, 4);
    a.lobi[id] = { v: 1.25, soz: true };
  } else if (is === "borc") {
    if (!(a.borc[id] > 0) || a.taksit[id]) return;
    if (borcVerir(s, r)) { taksiteBagla(s, id); guvenEkle(s, id, 2); sonuc = "borc+"; }
    else { guvenEkle(s, id, -6); sonuc = "borc-"; }
  } else return;
  aksamHarca(s);
  a.bilinen[id] = s.week;
  // A visit from you is a visit the rival did not make.
  if (a.rakip && !a.rakip.bitti && a.rakip.imza.includes(id) && r.trust >= 58) {
    a.rakip.imza = a.rakip.imza.filter((x) => x !== id);
    olay(s, "imza-geri", { kim: id });
  }
  olay(s, "kapi", { kim: id, is: sonuc });
  a.sonKapi = { kim: id, is: sonuc, hafta: s.week, n: Math.floor(zar(s) * 97), ...(bolum === null ? {} : { b: bolum }) };
}
/** The next chapter of what they tell you over tea, or null once you have heard it all. */
function cayBolumu(a, id) {
  const n = (a.sohbet ||= {})[id] || 0;
  if (n >= (CAY_SOHBETI[id]?.length || 0)) return null;
  a.sohbet[id] = n + 1;
  return n;
}

export function turSesleri(s) {
  const t = takvim(s.week);
  const h = hava(s.meta.seed, s.week);
  return SAHNELER.filter((x) => {
    const g = s.apt.gorulen[x.id];
    return (g == null || s.week - g >= 10) && (!x.sart || x.sart(s, t, h));
  });
}
function turBasla(s) {
  if (!aksamVar(s) || s.apt.tur?.hafta === s.week) return;
  const havuz = turSesleri(s);
  const secilen = [];
  const yerler = new Set();
  while (secilen.length < 6 && havuz.length) {
    const x = agirlikli(s, havuz, (y) => (yerler.has(y.yer) ? 0.15 : 1) * (1 + y.onem * 0.6));
    havuz.splice(havuz.indexOf(x), 1);
    secilen.push(x.id);
    yerler.add(x.yer);
  }
  aksamHarca(s);
  s.apt.istat.tur += 1;
  s.apt.tur = { hafta: s.week, ses: secilen, kalan: TUR_DURAK, bakilan: [], acik: null };
}
function turIs(s, is) {
  const t = s.apt.tur;
  if (is === "basla") { turBasla(s); return; }
  if (!t || t.bitti) return;
  const [fiil, id, secim] = is.split(":");
  if (fiil === "bak" && !t.acik && t.kalan > 0 && t.ses.includes(id) && !t.bakilan.some((b) => b.id === id)) {
    t.acik = id;
    t.kalan -= 1;
    s.apt.gorulen[id] = s.week;
  } else if (fiil === "sec" && t.acik === id) {
    const sahne = SAHNELER.find((x) => x.id === id);
    const c = sahne?.sec.find((x) => x.id === secim);
    if (!c) return;
    uygula(s, c.etki, `tur:${id}`);
    t.bakilan.push({ id, s: secim });
    t.acik = null;
    olay(s, "tur", { id, s: secim });
  } else if (fiil === "bitir") {
    t.bitti = true;
    t.acik = null;
  }
}

// ---- the meeting ---------------------------------------------------------------------

export const odakMesele = (s) => acikMeseleler(s).find((i) => i.id === s.flags.focusIssue) || null;
/** Can the box carry this answer? Going a little into the red is allowed, once. */
export const yeter = (s, tur, issue) => s.finance.cash - fiyat(s, tur, issue) >= -600 * yuk(s) || fiyat(s, tur, issue) === 0;

function toplantiAc(s, issue) {
  if (s.apt.toplanti?.hafta !== s.week) s.apt.toplanti = { hafta: s.week, hak: IKNA_HAK, ikna: {}, kart: {} };
  s.apt.toplanti.issue = issue?.id || null;
}

/** Strength of one card on one neighbour; the screen shows the sign beforehand. */
export function iknaGucu(s, kart, r, issue) {
  if (kart === "rakam") return dosyali(s, issue) ? (HESAPCI.has(r.id) ? 0.7 : 0.3) : HESAPCI.has(r.id) ? -0.2 : 0.14;
  if (kart === "hatir") return r.trust >= 62 ? 0.55 : r.trust >= 52 ? 0.2 : -0.3;
  if (kart === "soz") return sozVerilir(s, r.id) ? 0.95 : 0;
  if (kart === "sert") return r.influence < 50 ? 0.55 : -0.45;
  if (kart === "dinle") return 0.22;
  return 0;
}
function ikna(s, kart, id) {
  const m = s.apt.toplanti;
  const r = kisi(s, id);
  if (!m || m.hafta !== s.week || m.hak <= 0 || !r || s.flags.meetingWeek === s.week || m.kart[id]) return;
  const g = iknaGucu(s, kart, r, s.issues.find((i) => i.id === m.issue));
  if (!g) return;
  if (kart === "soz" && !sozEkle(s, id)) return;
  if (kart === "sert") guvenEkle(s, id, -5);
  if (kart === "dinle") guvenEkle(s, id, 1);
  if (kart === "hatir" && g < 0) guvenEkle(s, id, -1);
  m.hak -= 1;
  m.ikna[id] = g;
  m.kart[id] = kart;
  s.apt.bilinen[id] = s.week;
}

function oyla(s, tur) {
  if (s.flags.meetingWeek === s.week) return;
  const olur = (i) => cozumler(i).some((c) => c.id === tur);
  const odak = odakMesele(s);
  // Lowering the dues is a budget motion, and also one answer to a matter on the
  // board: with that matter in front of everybody, the vote is about it.
  const butce = BUTCE.some((b) => b.id === tur) && !(odak && olur(odak));
  const issue = butce ? null : odak || acikMeseleler(s).find(olur);
  if (!TUR[tur] || (!butce && (!issue || !olur(issue))) || !yeter(s, tur, issue)) return;
  if (tur === "lower-dues" && s.finance.dues <= 1200) return;
  if (issue) s.flags.focusIssue = issue.id;
  const v = oylama(s, tur, issue);
  s.flags.meeting = true;
  s.flags.meetingWeek = s.week;
  s.lastMeeting = {
    type: butce ? "aidat-krizi" : issue.system ? "acil-onarim" : "mesele", proposal: tur, issue: issue?.id || null, title: issue?.title || null, system: issue?.system || null,
    yes: v.evet, no: v.hayir, accepted: v.kabul, bedel: v.bedel, week: s.week,
    ballots: Object.fromEntries(v.oylar.map((o) => [o.id, o.evet])), oylar: v.oylar.map(({ id, evet, neden }) => ({ id, evet, neden })),
  };
  s.flags.proposalCounts ||= {};
  s.apt.istat.toplanti += 1;
  gecmis(s, { type: "meeting", proposal: tur, issue: issue?.id || null, title: issue?.title || null, accepted: v.kabul, yes: v.evet, no: v.hayir });
  D().noteEvent(s, `proposal:${tur}`, s.week, 4);
  if (v.kabul) {
    s.flags.proposalCounts[tur] = (s.flags.proposalCounts[tur] || 0) + 1;
    s.apt.istat.kabul += 1;
    if (v.bedel) kasa(s, "karar", -v.bedel, { t: tur, i: issue?.id });
    s.lastMeeting.etki = kararUygula(s, tur, issue);
    const iz = issue && izBirak(s, KARAR_IZI[`${sablonAnahtar(issue)}:${tur}`]);
    if (iz) s.lastMeeting.etki.iz = iz;
  }
  for (const o of v.oylar) {
    const r = kisi(s, o.id);
    r.memory = (r.memory || []).concat(tur).slice(-6);
    if (v.kabul) guvenEkle(s, o.id, o.evet ? 0.5 : -1.2);
  }
  olay(s, "oylama", { t: tur, i: issue?.id || null, e: v.evet, h: v.hayir, ok: v.kabul });
  siyaset(s);
}

/** What the building looks like after an accepted answer. Returns a note for the screen. */
function kararUygula(s, tur, issue) {
  const t = TUR[tur];
  const a = s.apt;
  const sistem = issue?.system || null;
  const { sucu, magdur, borclu } = issue ? ilgililer(s, issue) : { sucu: [], magdur: [], borclu: [] };
  const her = (dizi, v, duygu = 0) => dizi.forEach((id) => { guvenEkle(s, id, v); const r = kisi(s, id); if (r && duygu) hatirla(s, r, tur, duygu); });
  if (sistem && t.parca) parcaEkle(s, sistem, yamaKazanci(issue, tur));
  if (issue && (t.kapatir || tur === "lower-dues")) kapat(s, issue, tur);
  if (sistem) {
    s.openCases = (s.openCases || []).concat({ id: `followup_${s.week}`, kind: "inspection", due: s.week + 2, system: sistem }).slice(-40);
    if (t.kapatir && (a.kapali[sistem] || 0) >= s.week) delete a.kapali[sistem];
  }
  switch (tur) {
    case "durable-maintenance":
      s.progression.investments = (s.progression.investments || 0) + 1;
      her(magdur, 5, 2);
      D().schedule(s, { id: `investment-${s.week}`, type: "investment-return", dueTurn: s.week + 4, system: sistem, cause: tur });
      break;
    case "cheap-patch":
      s.flags.cheapPatch = 3;
      s.flags.cheapSystem = sistem;
      s.flags.cheapCount = (s.flags.cheapCount || 0) + 1;
      her(magdur, 2);
      D().schedule(s, { id: `patch-${s.week}`, type: "patch-failure", dueTurn: s.week + 3, system: sistem || "asansor", issue: sablonAnahtar(issue), chainId: `bakim-${s.week}`, cause: tur });
      break;
    case "service":
      if (sistem && SOZLESME[sistem]) a.hizmet[sistem] = s.week + 24;
      her(magdur, 4, 1);
      break;
    case "shutdown":
      a.kapali[sistem] = s.week + 4;
      hepsine(s, -1);
      her(magdur, -4, -1);
      break;
    case "rule": {
      her(sucu, -4);
      her(magdur, 5, 2);
      const g = sucu.length ? Math.min(...sucu.map((id) => kisi(s, id)?.trust ?? 50)) : 60;
      if (g < 45) D().schedule(s, { id: `kural-${s.week}`, type: "geri-don", dueTurn: s.week + 5, issue: sablonAnahtar(issue), cause: tur });
      return { tutar: g >= 45 };
    }
    case "mediate": {
      const kim = [...new Set([...sucu, ...magdur, ...borclu])];
      if (!arabulOlur(s, issue)) {
        issue.status = "acik";
        a.istat.kapanan -= 1;
        delete issue.kapandi;
        her(kim, -2);
        return { olmadi: true };
      }
      her(kim, 5, 2);
      for (const x of sucu) for (const y of magdur) iliskiEkle(s, x, y, 24);
      break;
    }
    case "fine":
      her(sucu, -9, -3);
      her(magdur, 5, 1);
      kasa(s, "ceza", Math.round(160 * Math.max(1, sucu.length) * yuk(s)));
      for (const x of sucu) for (const y of magdur) iliskiEkle(s, x, y, -12);
      break;
    case "ban":
      her(sucu, -7, -2);
      her(magdur, 6, 2);
      if (!sucu.length) hepsine(s, -1);
      break;
    case "free":
      her(sucu, 7, 2);
      her(magdur, -8, -2);
      break;
    case "spend":
      her(magdur, 6, 2);
      her(sucu, 2);
      hepsine(s, 1);
      break;
    case "installments":
      for (const id of borclu) if (a.borc[id] > 0 && taksiteBagla(s, id)) { guvenEkle(s, id, 6); hatirla(s, kisi(s, id), tur, 2); }
      her(["r4", "r7"], -2);
      break;
    case "interest":
      for (const id of borclu) if (a.borc[id] > 0) {
        const r = kisi(s, id);
        // Whoever still trusts the manager pays half on the spot and goes back to paying every week.
        if (r.trust >= 48) { const v = Math.round(a.borc[id] * 0.5); a.borc[id] -= v; a.istat.tahsil += v; r.pays = true; kasa(s, "tahsilat", v, { kim: id }); }
        a.borc[id] = Math.round(a.borc[id] * 1.1);
        guvenEkle(s, id, -6);
        hatirla(s, r, tur, -2);
      }
      borcYaz(s);
      break;
    case "enforce":
      D().schedule(s, { id: `icra-${s.week}`, type: "icra", dueTurn: s.week + 3, kim: borclu.filter((id) => a.borc[id] > 0), cause: tur });
      her(borclu, -20, -4);
      s.residents.filter((r) => r.income === "kırılgan" && !borclu.includes(r.id)).forEach((r) => guvenEkle(s, r.id, -4));
      break;
    case "wait":
      if (issue) D().schedule(s, { id: `neglect-${s.week}`, type: "neglect", dueTurn: s.week + 2, issue: issue.id, cause: tur });
      break;
    case "raise-dues":
      s.finance.dues += 350;
      s.flags.duesHikes = (s.flags.duesHikes || 0) + 1;
      a.istat.zam += 1;
      for (const r of s.residents) {
        guvenEkle(s, r.id, r.income === "kırılgan" ? -8 : r.income === "orta" ? -5 : -3);
        r.satisfaction = kis(r.satisfaction - (r.pays ? 8 : 4));
        hatirla(s, r, tur, r.income === "kırılgan" ? -2 : -1);
      }
      D().schedule(s, { id: `dues-${s.week}`, type: "dues-opposition", dueTurn: s.week + 2, cause: tur });
      break;
    case "lower-dues":
      s.finance.dues -= 250;
      hepsine(s, 4);
      break;
    default:
  }
  return {};
}
/** Mediation only holds when both sides can stand the manager. */
export function arabulOlur(s, issue) {
  const k = ilgililer(s, issue);
  const kim = [...new Set([...k.sucu, ...k.magdur, ...k.borclu])].map((id) => kisi(s, id)).filter(Boolean);
  return !kim.length || kim.reduce((n, r) => n + r.trust, 0) / kim.length >= 48;
}

/** Emergency powers: a dangerous fault can be fixed tonight without a vote. */
export const acilOlur = (s, issue) => Boolean(issue?.system && issue.severity >= 3 && s.week - s.apt.acilSon >= 3 && s.flags.meetingWeek !== s.week && s.finance.cash >= Math.round(fiyat(s, "durable-maintenance", issue) * 1.2));
function acil(s, id) {
  const issue = acikMeseleler(s).find((i) => i.id === id);
  if (!acilOlur(s, issue)) return;
  const v = Math.round((fiyat(s, "durable-maintenance", issue) * 1.2) / 5) * 5;
  kasa(s, "acil", -v, { i: id });
  parcaEkle(s, issue.system, 12);
  kapat(s, issue, "acil");
  delete s.apt.kapali[issue.system];
  s.apt.acilSon = s.week;
  s.apt.istat.acil += 1;
  for (const [k, d] of Object.entries({ r7: -5, r9: -4, r4: -3, r3: -2, r0: 2 })) guvenEkle(s, k, d);
  ilgililer(s, issue).magdur.forEach((k) => guvenEkle(s, k, 6));
  gecmis(s, { type: "acil", issue: id, title: issue.title });
  olay(s, "acil", { i: id });
  siyaset(s);
}

// ---- closing the week ------------------------------------------------------------------

function geciken(s, e) {
  const a = s.apt;
  if (e.type === "chain" || e.type === "chain-echo") { resolveApartmanChainEffect(s, e); olay(s, "yanki", { c: e.chainId, e: e.echo }); return; }
  if (e.type === "patch-failure") {
    if (a.hizmet[e.system] >= s.week || zar(s) > 0.7) { olay(s, "yama-tuttu", { sistem: e.system }); return; }
    const id = `callback-${e.system}-${s.week}`;
    if (!s.issues.some((i) => i.id === id)) s.issues.push({ id, type: "bakım", system: e.system, title: "Ucuz yama yeniden arızalandı", status: "acik", severity: 4, acildi: s.week, chainId: e.chainId });
    parcaEkle(s, e.system, -5);
    s.residents.forEach((r) => { if (s.lastMeeting?.ballots?.[r.id]) hatirla(s, r, "cheap-patch", -1); });
    hepsine(s, -2);
    olay(s, "yama-patladi", { sistem: e.system, i: id });
  } else if (e.type === "investment-return") {
    parcaEkle(s, e.system || "asansor", 5);
    s.progression.score = (s.progression.score || 0) + 12;
    s.residents.forEach((r) => guvenEkle(s, r.id, r.owner ? 2 : 1));
    olay(s, "yatirim", { sistem: e.system });
  } else if (e.type === "dues-opposition") {
    s.residents.filter((r) => r.income === "kırılgan" && r.pays).forEach((r) => {
      guvenEkle(s, r.id, -5);
      if (r.trust < 30) { r.pays = false; olay(s, "odemiyor", { kim: r.id }); }
    });
    olay(s, "zam-tepki");
  } else if (e.type === "neglect") {
    const i = s.issues.find((x) => x.id === e.issue && x.status === "acik");
    if (!i) return;
    i.severity = Math.min(5, i.severity + 1);
    if (i.severity === 5) i.besinci ??= s.week;
    hepsine(s, -1);
    olay(s, "ihmal", { i: i.id });
  } else if (e.type === "geri-don") {
    if (e.issue && KATALOG[e.issue]) { const m = meseleAc(s, e.issue); if (m) olay(s, "kural-delindi", { i: m.id }); }
  } else if (e.type === "icra") {
    let t = 0;
    for (const id of e.kim || []) { const v = Math.round((a.borc[id] || 0) * 0.8); a.borc[id] = 0; delete a.taksit[id]; t += v; const r = kisi(s, id); if (r) r.pays = true; }
    if (t) { a.istat.tahsil += t; kasa(s, "tahsilat", t); olay(s, "icra", { v: t }); }
    borcYaz(s);
  }
}

function gelirler(s) {
  const a = s.apt;
  const p = pay(s);
  let gelir = 0;
  let taksit = 0;
  for (const r of s.residents) {
    if (r.pays) gelir += p;
    else a.borc[r.id] = Math.round((a.borc[r.id] || 0) + p);
    const t = a.taksit[r.id];
    if (t) {
      const v = Math.min(t.h, a.borc[r.id] || 0);
      a.borc[r.id] = Math.max(0, (a.borc[r.id] || 0) - v);
      taksit += v;
      a.istat.tahsil += v;
      t.k -= 1;
      if (t.k <= 0 || !a.borc[r.id]) { delete a.taksit[r.id]; a.borc[r.id] = 0; guvenEkle(s, r.id, 3); olay(s, "borc-bitti", { kim: r.id }); }
    }
  }
  kasa(s, "aidat", gelir);
  kasa(s, "taksit", taksit);
  borcYaz(s);
  // A paying household that has lost all faith stops paying.
  for (const r of s.residents) if (r.pays && r.trust < 22 && !a.taksit[r.id] && zar(s) < 0.35) { r.pays = false; olay(s, "odemiyor", { kim: r.id }); }
  if (toplamBorc(s) > 1200 * yuk(s) && !acikMeseleler(s).some((i) => i.type === "aidat") && borclular(s).some((r) => !a.taksit[r.id])) {
    const son = s.issues.filter((i) => sablonAnahtar(i) === "i3").pop();
    if (!son || s.week - (son.kapandi || 0) >= 4) meseleAc(s, "i3");
  }
}
/** Standing costs of a week: light, water, cleaning, small repairs; gas from November to March. */
export function haftalikGider(s) {
  const kat = yuk(s) * endeks(s);
  const kondisyon = s.building.condition;
  const w = takvim(s.week).yilHafta;
  return {
    isletme: Math.round(980 * kat + (kondisyon < 50 ? (50 - kondisyon) * 13 * kat : 0)),
    yakit: w >= 5 && w <= 24 ? Math.round((250 + Math.max(0, 62 - (parca(s, "isitma")?.condition ?? 60)) * 6) * kat) : 0,
    sozlesme: Object.entries(s.apt.hizmet).filter(([, son]) => son >= s.week).reduce((n, [id]) => n + Math.round(SOZLESME[id].hafta * kat), 0),
  };
}
function giderler(s) {
  const g = haftalikGider(s);
  kasa(s, "isletme", -g.isletme);
  kasa(s, "yakit", -g.yakit);
  s.flags.ledgerWeek = s.week;
  const fatura = acikMeseleler(s).filter((i) => i.type === "fatura");
  if (s.finance.cash >= 0) fatura.forEach((i) => kapat(s, i, "odendi"));
  else {
    hepsine(s, -2);
    if (!fatura.length) {
      s.issues.push({ id: `fatura-${s.week}`, type: "fatura", system: null, title: "Ortak giderler ödenemedi: elektrik ve temizlik faturası gecikti", status: "acik", severity: 3, acildi: s.week });
      olay(s, "mesele", { i: `fatura-${s.week}` });
    }
  }
  for (const [sistem, son] of Object.entries(s.apt.hizmet)) {
    if (son < s.week) { delete s.apt.hizmet[sistem]; olay(s, "sozlesme-bitti", { sistem }); continue; }
    kasa(s, "sozlesme", -Math.round(SOZLESME[sistem].hafta * yuk(s) * endeks(s)), { sistem });
  }
  for (const i of acikMeseleler(s)) if (i.acildi == null) i.acildi = s.week;
}
function yipran(s) {
  const t = takvim(s.week);
  const h = HAVA_YIPRANMA[hava(s.meta.seed, s.week)] || {};
  const temel = 0.72 * (0.75 + 0.25 * yuk(s));
  for (const p of s.building.parts) {
    if ((s.apt.hizmet[p.id] || 0) >= s.week) continue;
    const kapali = (s.apt.kapali[p.id] || 0) >= s.week;
    const yama = s.flags.cheapPatch > 0 && p.id === s.flags.cheapSystem ? 1.2 : 0;
    p.condition = yuvarla(kis(p.condition - (kapali ? 0.2 : temel * (MEVSIM_YIPRANMA[p.id]?.[t.mevsim] ?? 1) + (h[p.id] || 0) * 0.6 + yama)));
  }
  if (s.flags.cheapPatch > 0) s.flags.cheapPatch -= 1;
  for (const [id, son] of Object.entries(s.apt.kapali)) if (son < s.week) { delete s.apt.kapali[id]; olay(s, "acildi", { sistem: id }); }
  binaHesapla(s);
}
/** Slow weather of opinion: comfort, neglect and time. */
function egilim(s) {
  const agir = acikMeseleler(s).filter((i) => i.severity >= 4);
  for (const r of s.residents) {
    let v = (50 - r.trust) * 0.078;
    if (s.building.condition < 46) v -= 1.1;
    else if (s.building.condition >= 68) v += 0.5;
    for (const i of agir) if ((i.parties || []).includes(r.id) || ilgililer(s, i).magdur.includes(r.id)) v -= 1.1;
    if (agir.length >= 3) v -= 0.4;
    if ((s.apt.kapali.asansor || 0) >= s.week && ["r13", "r11", "r12", "r9"].includes(r.id)) v -= 1.6;
    r.trust = yuvarla(kis(r.trust + v));
  }
}

export const secimHaftasi = (s) => s.apt?.tekrar || s.politics.electionDue || 12;
function siyaset(s) {
  const agir = acikMeseleler(s).reduce((n, i) => n + (i.severity || 1), 0);
  s.politics.confidence = kis(Math.round(ortGuven(s) - agir * 0.7 + s.building.condition * 0.2));
  s.politics.opposition = s.residents.filter((r) => r.trust < 40).sort((x, y) => y.influence - x.influence).map((r) => r.id);
  const blok = {};
  s.residents.forEach((r) => (blok[r.bloc] ||= []).push(r));
  s.politics.alliances = Object.entries(blok).filter(([, k]) => k.length >= 2 && k.reduce((n, r) => n + r.trust, 0) / k.length >= 54).map(([b]) => b);
  s.politics.warnings = [];
  s.residents.forEach((r) => {
    r.currentAttitude = r.trust < 35 ? "muhalif" : r.trust >= 65 ? "destekçi" : "kararsız";
    r.currentIssue = acikMeseleler(s).find((i) => (i.parties || []).includes(r.id))?.id || null;
  });
}

function rakipler(s) {
  const a = s.apt;
  const r = a.rakip;
  if (!r || r.bitti) {
    if (s.week < 7 || s.week - a.rakipSon < 8 || a.olaganustu) return;
    // Later in the year it takes less to make somebody want the job.
    const esik = 43 + Math.min(12, s.week / 4);
    const aday = s.residents.filter((x) => x.influence >= 44 && x.trust < esik).sort((x, y) => y.influence - y.trust - (x.influence - x.trust))[0];
    if (!aday) return;
    a.rakip = { kim: aday.id, imza: [], basladi: s.week };
    olay(s, "rakip", { kim: aday.id });
    return;
  }
  const lider = kisi(s, r.kim);
  r.imza = r.imza.filter((id) => (kisi(s, id)?.trust ?? 0) < 66);
  if (!lider || lider.trust >= 66) {
    r.bitti = true;
    a.rakipSon = s.week;
    olay(s, "rakip-cekildi", { kim: r.kim });
    return;
  }
  const hedef = s.residents.filter((x) => x.id !== r.kim && !r.imza.includes(x.id) && x.trust < 56 && !(a.lobi[x.id]?.soz) && a.cay[x.id] !== s.week - 1)
    .map((x) => ({ x, p: 56 - x.trust + (x.relations[r.kim] || 0) * 0.4 })).sort((p, q) => q.p - p.p)[0];
  if (hedef && hedef.p > 5 && zar(s) < 0.55) { r.imza.push(hedef.x.id); olay(s, "imza", { kim: hedef.x.id, n: r.imza.length }); }
  // A third of the owners can force an extraordinary assembly.
  const malik = r.imza.filter((id) => kisi(s, id)?.owner).length + (lider.owner ? 1 : 0);
  if (r.imza.length >= 5 && malik >= 3 && !a.olaganustu) { a.olaganustu = s.week + 2; olay(s, "olaganustu", { kim: r.kim }); }
}

function guvenOylamasi(s, tur) {
  const v = guvenOyu(s);
  const kayit = { hafta: s.week, tur, evet: v.evet, hayir: v.hayir, kabul: v.kabul, oylar: v.oylar.map(({ id, evet, neden }) => ({ id, evet, neden })) };
  s.apt.secimler = s.apt.secimler.concat(kayit).slice(-6);
  gecmis(s, { type: "election", text: v.kabul ? "Güven oylamasını geçtin; yeni dönem başladı." : "Güven oylamasını kaybettin.", confidence: s.politics.confidence });
  olay(s, v.kabul ? "secim-gecti" : "secim-kaldi", { e: v.evet, h: v.hayir, t: tur });
  return v.kabul;
}
function secimler(s) {
  const a = s.apt;
  const vakti = (w) => w && s.week > w;
  if (vakti(a.olaganustu)) {
    a.olaganustu = null;
    const gecti = guvenOylamasi(s, "olaganustu");
    if (a.rakip) { a.rakip.bitti = true; a.rakipSon = s.week + 2; }
    if (!gecti) return bitir(s, "devrildi");
    hepsine(s, 2);
    return;
  }
  if (vakti(a.tekrar)) {
    a.tekrar = null;
    if (!guvenOylamasi(s, "tekrar")) return bitir(s, "secim");
    return;
  }
  const t = takvim(s.week - 1);
  if (s.week > s.politics.electionDue) {
    s.politics.electionDue = s.week + 11;
    const genel = t.yilHafta === YIL_HAFTA;
    const gecti = guvenOylamasi(s, genel ? "genel" : "donem");
    if (genel) return yilKapat(s, gecti);
    if (!gecti) a.tekrar = s.week + 1;
  }
}

function yilKapat(s, gecti) {
  s.apt.yilSon = { ...karneYaz(s, gecti), yil: takvim(s.week - 1).yil, goruldu: false };
  if (!gecti) bitir(s, "genel");
}
const SEBEP = {
  secim: "Güven kaybı toparlanma penceresinde giderilemedi",
  devrildi: "Olağanüstü genel kurul yönetimi değiştirdi",
  genel: "Yıllık genel kurul yeni yönetici seçti",
  kayyum: "Bina yönetilemez hale geldi; mahkeme yönetici atadı",
  iflas: "Kasa battı; ortak giderler ödenemedi, mahkeme yönetici atadı",
  istifa: "Anahtarları bıraktın",
};
function bitir(s, neden) {
  if (s.runSummary) return;
  if (!s.apt.yilSon || s.apt.yilSon.goruldu) s.apt.yilSon = { ...karneYaz(s, false), yil: takvim(s.week).yil, goruldu: false };
  s.runSummary = {
    result: "Yönetim değişti", neden, week: s.week, cause: SEBEP[neden], confidence: s.politics.confidence, phase: s.progression.phase,
    decisions: s.history.filter((x) => x.type === "meeting").slice(-8), traces: summarizeApartmanRun(s),
  };
  olay(s, "son", { neden });
}

function donemKapat(s) {
  const t = takvim(s.week);
  if (t.donemHafta !== 1) return;
  for (const h of s.apt.hedef) {
    const tanim = HEDEFLER.find((x) => x.id === h.id);
    const oldu = Boolean(tanim?.bak(s, h));
    s.apt.hedefSonuc.push({ ...h, oldu, hafta: s.week });
    if (oldu) hepsine(s, 2);
    olay(s, oldu ? "hedef-oldu" : "hedef-olmadi", { h: h.id });
  }
  s.apt.hedefSonuc = s.apt.hedefSonuc.slice(-12);
  hedefSun(s);
}

function grupEkle(s, id) {
  s.apt.grup = s.apt.grup.concat({ w: s.week, id }).slice(-120);
}
function grupYaz(s) {
  const { satir, soru } = grupHafta(s, () => zar(s));
  for (const x of satir) grupEkle(s, x);
  s.apt.grupSoru = soru ? { id: soru, w: s.week, cevap: null } : null;
  if (soru) s.apt.grupSorulan = s.apt.grupSorulan.concat(soru).slice(-8);
}
function grupCevap(s, id, secim) {
  const q = s.apt.grupSoru;
  const c = SORULAR.find((x) => x.id === id)?.c.find((x) => x.id === secim);
  if (!q || q.id !== id || q.cevap || !c) return;
  q.cevap = secim;
  uygula(s, c.etki, `grup:${id}`);
}

function haftayiKapat(s) {
  if (s.activeEvent && !s.activeEvent.resolved) {
    const ev = s.activeEvent;
    olayKarar(s, `${ev.chainId}:${ev.nodeId}:${ev.chainId === "mevsim" ? ev.choices.at(-1).id : "bekle"}`);
  }
  const a = s.apt;
  if (a.tur && !a.tur.bitti) a.tur.bitti = true;
  if (s.flags.meetingWeek !== s.week) olay(s, "toplanti-yok");
  const kapanan = s.week;
  s.week += 1;
  s.flags.meeting = false;
  telHafta(s, ELLER);
  gelirler(s);
  giderler(s);
  yipran(s);
  for (const k of Object.keys(s.flags.proposalCounts || {})) s.flags.proposalCounts[k] = Math.max(0, s.flags.proposalCounts[k] - 0.15);
  for (const c of s.openCases.slice()) {
    if ((!c.status || c.status === "open") && typeof c.due === "number" && c.due <= s.week) {
      c.status = "due";
      const el = s.residents.find((r) => !r.pays);
      if (el) el.satisfaction = kis(el.satisfaction - 6);
    }
  }
  D().settleDue(s, s.week, (e) => geciken(s, e));
  sozleriTopla(s);
  buyut(s);
  egilim(s);
  siyaset(s);
  rakipler(s);
  secimler(s);
  if (!s.runSummary) {
    if (s.building.condition < 24) bitir(s, "kayyum");
    else if (s.finance.cash + bankada(s) < -4500 * yuk(s)) bitir(s, "iflas");
  }
  if (!s.runSummary) {
    donemKapat(s);
    meseleCikar(s);
  }
  // The two redevelopment stories wait for this phase. The estate's own label
  // used to sit in its place, so nobody ever met the developer.
  if (s.week >= 8) s.progression.phase = "yenileme baskısı";
  if (s.week >= 20) {
    const yatirim = (s.progression.investments || 0) >= 2;
    s.progression.phase = yatirim ? "kademeli yenileme" : "dönüşüm tartışması";
    s.progression.path = yatirim ? "yenile" : "diren/borçlan";
  }
  siyaset(s);
  // The sheet the week is judged by, then a clean page.
  const b = a.bu;
  a.rapor = {
    hafta: kapanan, kasa0: b.kasa0, kasa1: Math.round(s.finance.cash), guven0: b.guven0, guven1: Math.round(ortGuven(s)), bina0: b.bina0, bina1: s.building.condition,
    kalem: b.kalem, olay: b.olay.slice(-40), guven: b.guven, hava: hava(s.meta.seed, kapanan), goruldu: false,
  };
  a.rapor.manset = mansetSec(s, a.rapor, zar(s));
  a.kapaklar = a.kapaklar.concat({ w: kapanan, ...a.rapor.manset }).slice(-50);
  // Settled issues stay a season for the ledger, then leave the save.
  s.issues = s.issues.filter((i) => i.status === "acik" || s.week - (i.kapandi ?? s.week) < 16);
  s.flags.prepared = [];
  s.flags.focusIssue = null;
  a.lobi = {};
  a.toplanti = null;
  a.aksam = a.aksamMax;
  for (const [k, w] of Object.entries(a.bilinen)) if (w < s.week - 1) delete a.bilinen[k];
  a.bu = bosHafta(s);
  if (!s.runSummary) {
    hikayeSec(s);
    grupYaz(s);
  }
}

/** What the phone may do to the building. */
const ELLER = { kasa, guvenEkle, hepsine, kisi, pay, denetle, parcaEkle };

// ---- actions ------------------------------------------------------------------------------

export function applyAction(id, s, is) {
  if (!s || typeof is !== "string") return s;
  if (!s.apt) normalize(id, s);
  if (is === "rapor:kapat") { if (s.apt.rapor) s.apt.rapor.goruldu = true; return s; }
  if (is === "yil:devam") { if (s.apt.yilSon) s.apt.yilSon.goruldu = true; if (!s.runSummary) s.apt.yilBasi = { istat: { ...s.apt.istat }, yama: s.flags.cheapCount || 0, hafta: s.week, kasa: Math.round(s.finance.cash), guven: Math.round(ortGuven(s)), bina: s.building.condition, borc: Math.round(toplamBorc(s)) }; return s; }
  if (s.runSummary) return s;
  const [fiil] = is.split(":");
  const gerisi = is.slice(fiil.length + 1);
  if (fiil === "focus") {
    if (gerisi === "") { s.flags.focusIssue = null; if (s.apt.toplanti?.hafta === s.week && s.flags.meetingWeek !== s.week) s.apt.toplanti.issue = null; }
    else if (acikMeseleler(s).some((i) => i.id === gerisi)) { s.flags.focusIssue = gerisi; if (s.apt.toplanti?.hafta === s.week && s.flags.meetingWeek !== s.week) s.apt.toplanti.issue = gerisi; }
  } else if (fiil === "prepare") hazirla(s, gerisi);
  else if (fiil === "kapi") kapi(s, ...gerisi.split(":"));
  else if (fiil === "tur") turIs(s, gerisi);
  else if (fiil === "toplanti") toplantiAc(s, odakMesele(s));
  else if (fiil === "ikna") {
    const [kart, kim] = gerisi.split(":");
    if (!kisi(s, kim) || !iknaGucu(s, kart, kisi(s, kim), odakMesele(s))) return s;
    if (s.apt.toplanti?.hafta !== s.week) toplantiAc(s, odakMesele(s));
    ikna(s, kart, kim);
  }
  else if (fiil === "proposal") oyla(s, gerisi);
  else if (fiil === "acil") acil(s, gerisi);
  else if (fiil === "event-choice") { olayKarar(s, gerisi); siyaset(s); }
  else if (fiil === "grup") grupCevap(s, ...gerisi.split(":"));
  else if (fiil === "tel") { telIs(s, gerisi, ELLER); siyaset(s); }
  else if (fiil === "hedef") {
    const ids = gerisi.split(",").filter(Boolean).slice(0, 2);
    if (!s.apt.hedef.length && ids.length && ids.every((x) => s.apt.hedefAday.some((h) => h.id === x))) s.apt.hedef = s.apt.hedefAday.filter((h) => ids.includes(h.id));
  } else if (fiil === "istifa") bitir(s, "istifa");
  else if (fiil === "advance") haftayiKapat(s);
  s.openCases = (s.openCases || []).slice(-40);
  return s;
}
