// Apartman · the manager's own phone: the rules behind it.
//
// Two purses that never mix by accident: the building's money (s.finance.cash, everybody
// watches it) and the manager's own (s.apt.tel.cuzdan). Own money buys presents, second-hand
// goods, a vehicle or a bad evening with two dice; it can be given to the building, never taken
// from it. Prices are lira of autumn 2026, one unit is ten; sources in docs/apartman/README.md.
//
// Everything that is left to chance is a pure function of the save (seed, week, counter), so
// a reload never deals another hand. Rows of words are [tr, en, pl].

import { endeks, yuk } from "./oy.js";
import { karma } from "./takvim.js";

export const HARCLIK = 180; // what is left of a month's pay, by the week
export const EMEKLI_HARCLIK = 140;
export const DOLAP = 3;
export const EL_SINIR = 5;
/** 38 % a year before 17.5 % withholding tax, for one month of 32 days. */
export const VADE_NET = 0.38 * (1 - 0.175) * (32 / 365);
export const VADE_HAFTA = 4;
export const BAGISLAR = [100, 300];
export const BAHISLER = [20, 50, 200];

/** Presents, new from the shop: `b` price, `sever` who has been wanting one. */
export const HEDIYE = {
  cicek: { b: 45, ad: ["Saksıda menekşe", "Potted violet", "Fiołek w doniczce"], sever: ["r0", "r11"], simge: "cicek" },
  mama: { b: 60, ad: ["Kedi maması, 2 kilo", "Cat food, 2 kilos", "Karma dla kota, 2 kg"], sever: ["r1"], simge: "kedi" },
  baklava: { b: 130, ad: ["Bir kilo baklava", "A kilo of baklava", "Kilo baklawy"], sever: ["r4", "r9"], simge: "kutu" },
  kitap: { b: 40, ad: ["Kalın bir roman", "A thick novel", "Gruba powieść"], sever: ["r7", "r12"], simge: "defter" },
  oyuncak: { b: 70, ad: ["Yapboz, 500 parça", "Jigsaw, 500 pieces", "Puzzle, 500 części"], sever: ["r2", "r5"], simge: "yapboz" },
  termos: { b: 90, ad: ["Çelik termos", "Steel flask", "Stalowy termos"], sever: ["r8", "r10", "r13"], simge: "cay" },
  metre: { b: 110, ad: ["Lazerli metre", "Laser measure", "Dalmierz laserowy"], sever: ["r3", "r6"], simge: "alet" },
};
/** Second-hand goods: `b` is the usual price; every week asks its own. */
export const ESYA = {
  hali: { b: 550, ad: ["El dokuması halı", "Handwoven rug", "Ręcznie tkany dywan"], simge: "hali" },
  pikap: { b: 780, ad: ["Pikap, iğnesi yeni", "Record player, new needle", "Gramofon z nową igłą"], simge: "plak" },
  gitar: { b: 420, ad: ["Akustik gitar", "Acoustic guitar", "Gitara akustyczna"], simge: "gitar" },
  bisiklet: { b: 690, ad: ["Şehir bisikleti", "City bike", "Rower miejski"], simge: "bisiklet" },
  makine: { b: 940, ad: ["Çamaşır makinesi", "Washing machine", "Pralka"], simge: "makine" },
  koltuk: { b: 860, ad: ["Berjer koltuk", "Wing chair", "Fotel uszak"], simge: "koltuk" },
};
/** Vehicles: `h` a week of fuel and insurance, `ind` what fetching the parts yourself saves, `yer` room for goods. */
export const ARAC = {
  scooter: { b: 2400, h: 6, ind: 0.02, yer: 1, ad: ["Elektrikli scooter", "Electric scooter", "Hulajnoga elektryczna"], alt: ["Şarjı üç kat merdiven dayanıyor.", "The battery is good for three floors.", "Bateria starcza na trzy piętra."] },
  motor: { b: 4900, h: 28, ind: 0.05, yer: 3, ad: ["50'lik motor", "50cc moped", "Motorower 50 cm³"], alt: ["Barış uzaktan sesinden tanıyor.", "Barış can tell it by its sound.", "Barış poznaje go po dźwięku."] },
  araba: { b: 21000, h: 135, ind: 0.09, yer: 6, ad: ["1998 model hatchback", "1998 hatchback", "Hatchback z 1998"], alt: ["Kliması yok, hatırası çok.", "No air conditioning, plenty of memories.", "Bez klimatyzacji, za to ze wspomnieniami."] },
};
export const SATIS = 0.95; // the buyer always finds a scratch
export const ARAC_SATIS = 0.85;

/** Scratch cards: [chance, prize]. A 100-lira card gives back 68 on average, and the screen says so. */
export const KART = { b: 10, odul: [[0.006, 250], [0.03, 50], [0.1, 20], [0.18, 10]] };
/** Two dice. Every bet gives back 83 of 100 in the long run. */
export const ZAR = { kucuk: [2, 6, 2], yedi: [7, 7, 5], buyuk: [8, 12, 2] };

export const telKur = () => ({ cuzdan: 1500, sayac: 0, arama: -9, bagis: -9, hatir: -9, hediye: {}, sevdi: {}, dolap: [], canta: [], arac: null, vade: null, el: { w: 0, n: 0 }, oyunNet: 0, uyari: 0, hareket: [], son: null });

const sans = (s, n) => karma((s.meta?.seed || 1) ^ 0x51f3, 70000 + n);
const atis = (s) => { s.apt.tel.sayac += 1; return sans(s, s.apt.tel.sayac); };
const sira = (id) => Object.keys(ESYA).indexOf(id);

/** This week's asking price of second-hand goods, between about 0.74 and 1.3 of the usual one. */
export function esyaFiyat(s, id, hafta = s.week) {
  const x = karma((s.meta?.seed || 1) ^ 0x2b1d, hafta * 11 + sira(id));
  return Math.round((ESYA[id].b * endeks(s) * (0.74 + x * 0.56)) / 5) * 5;
}
export const esyaSatis = (s, id) => Math.round((esyaFiyat(s, id) * SATIS) / 5) * 5;
export const hediyeFiyat = (s, id) => Math.round((HEDIYE[id].b * endeks(s)) / 5) * 5;
export const aracFiyat = (s, id) => Math.round((ARAC[id].b * endeks(s)) / 10) * 10;
export const aracSatis = (s, id) => Math.round((aracFiyat(s, id) * ARAC_SATIS) / 10) * 10;
export const dolapYeri = (s) => DOLAP + (ARAC[s.apt.tel?.arac]?.yer || 0);
export const harclik = (s) => (s.apt.neden === "emekli" ? EMEKLI_HARCLIK : HARCLIK);
/** The sums a building may put away for a month: a quarter or half of the box. */
export const vadeler = (s) => [0.25, 0.5].map((k) => Math.floor((s.finance.cash * k) / 50) * 50).filter((v) => v >= 500);
export const vadeFaizi = (v) => Math.round(v * VADE_NET);
export const elKaldi = (s) => EL_SINIR - (s.apt.tel.el.w === s.week ? s.apt.tel.el.n : 0);

/** e-Vatandaş: how many weeks before the engineer or the municipality comes again. */
export const MUAYENE_ARA = 12;
export const ILACLAMA_ARA = 12;
export const muayeneBekle = (s) => Math.max(0, MUAYENE_ARA - (s.week - (s.apt.etiket?.hafta ?? -99)));
export const ilaclamaBekle = (s) => Math.max(0, ILACLAMA_ARA - (s.week - (s.apt.tel.ilaclama ?? -99)));

/** Own money only ever moves through here. */
function cuzdan(s, k, v, d = {}) {
  if (!v) return;
  const t = s.apt.tel;
  t.cuzdan = Math.round(t.cuzdan + v);
  t.hareket = t.hareket.concat({ w: s.week, k, v: Math.round(v), ...d }).slice(-24);
}

/**
 * One tap on the phone. `el` are the rules' own hands: { kasa, guvenEkle, hepsine, kisi, pay, denetle, parcaEkle }.
 * The answer is left in `tel.son` for the screen.
 */
export function telIs(s, is, el) {
  const t = s.apt.tel;
  const [fiil, id, ek] = is.split(":");
  const de = (k, d = {}) => { t.son = { w: s.week, a: fiil, k, ...d }; };
  const yeter = (v) => { if (t.cuzdan >= v) return true; de("para-yok"); return false; };

  if (fiil === "ara") {
    const r = el.kisi(s, id);
    if (!r || t.arama === s.week) return;
    t.arama = s.week;
    // A call is worth most to those who are neither friends nor enemies yet.
    el.guvenEkle(s, id, r.trust < 30 ? 1 : 3);
    de("ara", { kim: id, b: r.trust < 30 ? 0 : r.trust < 46 ? 1 : r.trust < 64 ? 2 : 3, n: Math.floor(atis(s) * 3) });
  } else if (fiil === "hediye") {
    const r = el.kisi(s, id);
    const yer = t.canta.indexOf(ek);
    if (!r || yer < 0 || s.week - (t.hediye[id] ?? -9) < 6) return;
    t.canta.splice(yer, 1);
    t.hediye[id] = s.week;
    const sever = HEDIYE[ek].sever.includes(id);
    if (sever) t.sevdi[id] = ek;
    el.guvenEkle(s, id, sever ? 9 : 3);
    de("hediye", { kim: id, x: ek, sever });
  } else if (fiil === "al") {
    if (HEDIYE[id]) {
      const v = hediyeFiyat(s, id);
      if (t.canta.length >= 4) { de("yer-yok"); return; }
      if (!yeter(v)) return;
      cuzdan(s, "al", -v, { x: id });
      t.canta.push(id);
      de("al", { x: id, v });
    } else if (ESYA[id]) {
      const v = esyaFiyat(s, id);
      if (t.dolap.length >= dolapYeri(s)) { de("yer-yok"); return; }
      if (!yeter(v)) return;
      cuzdan(s, "al", -v, { x: id });
      t.dolap.push({ x: id, v });
      de("al", { x: id, v });
    }
  } else if (fiil === "sat") {
    const i = Number(id);
    const m = t.dolap[i];
    if (!m) return;
    const v = esyaSatis(s, m.x);
    t.dolap.splice(i, 1);
    cuzdan(s, "sat", v, { x: m.x });
    de("sat", { x: m.x, v, kar: v - m.v });
  } else if (fiil === "arac") {
    if (id === "sat") {
      if (!t.arac) return;
      if (t.dolap.length > DOLAP) { de("once-bosalt"); return; }
      const v = aracSatis(s, t.arac);
      cuzdan(s, "sat", v, { x: t.arac });
      de("sat", { x: t.arac, v });
      t.arac = null;
    } else if (ARAC[id] && id !== t.arac) {
      const eski = t.arac ? aracSatis(s, t.arac) : 0;
      const v = aracFiyat(s, id);
      if (t.dolap.length > DOLAP + ARAC[id].yer) { de("once-bosalt"); return; }
      if (!yeter(v - eski)) return;
      if (eski) cuzdan(s, "sat", eski, { x: t.arac });
      cuzdan(s, "al", -v, { x: id });
      t.arac = id;
      de("arac", { x: id, v });
    }
  } else if (fiil === "vade") {
    if (id === "boz") {
      if (!t.vade) return;
      el.kasa(s, "vade", t.vade.v);
      de("vade-boz", { v: t.vade.v });
      t.vade = null;
    } else {
      const v = vadeler(s)[Number(id)];
      if (!v || t.vade) return;
      el.kasa(s, "vade", -v);
      t.vade = { v, f: vadeFaizi(v), w: s.week + VADE_HAFTA };
      de("vade", { v });
    }
  } else if (fiil === "bagis") {
    const v = BAGISLAR[Number(id)];
    if (!v || s.week - t.bagis < 4 || !yeter(v)) return;
    t.bagis = s.week;
    cuzdan(s, "bagis", -v);
    el.kasa(s, "bagis", v);
    el.hepsine(s, v >= 300 ? 2 : 1);
    de("bagis", { v });
  } else if (fiil === "muayene") {
    // The same inspection the season sends anyway, asked for: the label tells the truth, good or bad.
    if (muayeneBekle(s)) return;
    el.denetle(s);
    de("etiket", { r: s.apt.etiket.renk });
  } else if (fiil === "ilaclama") {
    if (ilaclamaBekle(s)) return;
    t.ilaclama = s.week;
    el.parcaEkle(s, "temizlik", 4);
    de("ilaclandi");
  } else if (fiil === "hatirlat") {
    const r = el.kisi(s, id);
    const borc = s.apt.borc[id] || 0;
    if (!r || !borc || s.apt.taksit[id] || t.hatir === s.week) return;
    t.hatir = s.week;
    if (r.trust >= 42) {
      const v = Math.min(borc, el.pay(s));
      s.apt.borc[id] = borc - v;
      s.apt.istat.tahsil += v;
      el.kasa(s, "tahsilat", v);
      el.guvenEkle(s, id, -1);
      de("odedi", { kim: id, v: Math.round(v / yuk(s)) });
    } else {
      el.guvenEkle(s, id, -3);
      de("gormedi", { kim: id });
    }
  } else if (fiil === "kart" || fiil === "zar") {
    if (elKaldi(s) <= 0) { de("el-bitti"); return; }
    const v = fiil === "kart" ? KART.b : BAHISLER[Number(ek)];
    if (!v || (fiil === "zar" && !ZAR[id]) || !yeter(v)) return;
    t.el = { w: s.week, n: (t.el.w === s.week ? t.el.n : 0) + 1 };
    let odul = 0;
    const d = {};
    if (fiil === "kart") {
      let z = atis(s);
      for (const [p, o] of KART.odul) { if (z < p) { odul = o; break; } z -= p; }
    } else {
      d.z = [1 + Math.floor(atis(s) * 6), 1 + Math.floor(atis(s) * 6)];
      const top = d.z[0] + d.z[1];
      const [a, b, kat] = ZAR[id];
      if (top >= a && top <= b) odul = v * kat;
    }
    cuzdan(s, "sans", odul - v);
    t.oyunNet += odul - v;
    de(odul ? "kazandi" : "kaybetti", { v: odul || v, ...d });
    // A staircase hears everything: every five thousand lira lost is a rumour.
    if (t.oyunNet <= -500 * (t.uyari + 1)) {
      t.uyari += 1;
      for (const k of ["r7", "r9", "r0"]) el.guvenEkle(s, k, -3);
      t.son.duyuldu = true;
    }
  }
}

/** The week closes: pay comes in, the vehicle wants its fuel, the deposit comes home. */
export function telHafta(s, el) {
  const t = s.apt.tel;
  cuzdan(s, "harclik", harclik(s));
  if (t.arac) {
    const v = Math.round(ARAC[t.arac].h * endeks(s));
    // No money, no fuel: it stays in the car park and helps nobody (see aracIndirimi).
    if (t.cuzdan >= v) { cuzdan(s, "yakit", -v, { x: t.arac }); t.yatti = false; } else t.yatti = true;
  }
  if (t.vade && s.week >= t.vade.w) {
    el.kasa(s, "vade", t.vade.v);
    el.kasa(s, "vade-faiz", t.vade.f);
    t.son = { w: s.week, a: "vade", k: "vade-doldu", v: t.vade.v + t.vade.f, f: t.vade.f };
    t.vade = null;
  }
}
/** The deposit has to be counted when somebody asks whether the building is broke. */
export const bankada = (s) => s.apt?.tel?.vade?.v || 0;
