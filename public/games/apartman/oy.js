// Apartman · how a neighbour votes.
//
// Every hand has a reason the player can read. A score is a sum of named parts
// (trust, price, habits, who it is about, promises, the rival...); the largest
// part on the winning side is the reason shown. Pure functions: nothing here
// changes the state, so the forecast on screen and the vote are the same maths.

import { ADLAR, KISILER } from "./kisiler.js";
import { fiyatKat, TUR, sablon } from "./cozumler.js";
import { DONEM_HAFTA, karma } from "./takvim.js";

export const kisiAdi = (id) => ADLAR[Number(String(id).slice(1))] || String(id);

/** People who want to see figures before raising a hand. */
export const HESAPCI = new Set(["r3", "r4", "r7", "r9"]);

/** How welcome each kind of answer is to nobody in particular. */
const HAVA = {
  "durable-maintenance": 0.1, "cheap-patch": 0.02, service: 0, shutdown: -0.32, rule: 0.02, mediate: 0.08, fine: -0.12, ban: -0.14,
  free: -0.12, spend: 0, installments: 0.02, interest: -0.18, enforce: -0.2, wait: -0.2, "raise-dues": -0.34, "lower-dues": 0.8,
};
/** Everyone has better and worse days; the same week and matter always read the same. */
const keyif = (s, r, issue) => (karma(s.meta?.seed || 1, s.week * 131 + Number(r.id.slice(1)) * 17 + String(issue?.id || "butce").length * 7 + (issue?.acildi || 0) * 3) - 0.5) * 0.8;
/** What the culprit, the complainer and the debtors make of each kind. */
const SUCLU = { rule: -0.2, fine: -0.9, ban: -0.75, free: 0.65, mediate: 0.25, spend: 0.35, "durable-maintenance": 0.1, "cheap-patch": 0.1, enforce: -0.3, wait: 0.2 };
const MAGDUR = { rule: 0.45, fine: 0.45, ban: 0.5, free: -0.85, mediate: 0.3, spend: 0.55, "durable-maintenance": 0.6, "cheap-patch": 0.25, service: 0.4, shutdown: -0.2, installments: 0.2, enforce: 0.2, wait: -0.65 };
const BORCLU = { installments: 0.9, interest: -0.7, enforce: -1.1, ban: 0.6, free: -0.8, mediate: 0.5, wait: 0.25 };
const CEP = { yüksek: 0.12, orta: 0.34, kırılgan: 0.58 };

export const yuk = (s) => s.site?.serviceLoad || 1;
/** Prices climb a tenth every season. The dues only climb when a vote says so. */
export const endeks = (s) => 1 + 0.1 * Math.floor((Math.max(1, s.week) - 1) / DONEM_HAFTA);
/** A budget motion is prepared under the name "butce". */
export const dosyali = (s, issue) => (s.flags?.prepared || []).includes(issue ? issue.id : "butce");

/** Whoever has something to ride fetches the parts from the wholesaler, as long as there is fuel. */
const INDIRIM = { scooter: 0.02, motor: 0.05, araba: 0.09 };
export const aracIndirimi = (s) => (s.apt?.tel?.yatti ? 0 : INDIRIM[s.apt?.tel?.arac] || 0);

/** Price of an answer. Three quotes in a prepared file bring it down. */
export function fiyat(s, tur, issue) {
  const t = TUR[tur];
  const kat = fiyatKat(issue, tur);
  if (!t?.bedel || !kat) return 0;
  const agir = 0.5 + (issue?.severity || 2) * 0.25;
  const teklif = dosyali(s, issue) ? 0.85 : 1;
  const erken = issue?.system && s.apt?.onlem?.[issue.system] ? 0.85 : 1;
  return Math.max(5, Math.round((t.bedel * kat * agir * yuk(s) * endeks(s) * teklif * erken * (issue?.system ? 1 - aracIndirimi(s) : 1)) / 5) * 5);
}

const taraflar = (deger, issue, borclular) => (deger === true ? borclular : deger || (issue?.parties ?? []));

/** Who an issue is about: culprit, complainer and debtors, as resident ids. */
export function ilgililer(s, issue) {
  const sb = sablon(issue);
  const borclular = s.residents.filter((r) => r.pays === false || (s.apt?.borc?.[r.id] || 0) > 0).map((r) => r.id);
  return {
    sucu: sb.sucu || [],
    magdur: sb.magdur || (sb.sucu ? (issue?.parties || []).filter((id) => !sb.sucu.includes(id)) : []),
    borclu: sb.borclu ? taraflar(sb.borclu, issue, borclular) : [],
  };
}

function parcalar(s, r, tur, issue, ctx) {
  const t = TUR[tur];
  const out = [];
  const ekle = (k, v, ek = {}) => {
    if (v) out.push({ k, v, ...ek });
  };
  const kapanir = t.kapatir;
  ekle(r.trust >= 52 ? "guven+" : "guven-", Math.max(-0.75, Math.min(0.6, (r.trust - 52) / 52)));
  ekle("yapi", (HAVA[tur] ?? 0) + 0.1 - Math.min(0.2, (endeks(s) - 1) * 0.5) + keyif(s, r, issue));

  // Price, felt against what the household already pays.
  // Past a week and a half of dues a sum is simply "a lot": a façade frightens, it does not make a yes impossible.
  const oran = Math.min(1.5, ctx.bedel / Math.max(1, (s.finance.dues || 1) * yuk(s)));
  if (ctx.bedel > 0) ekle(oran > 0.5 ? "pahali" : "ucuz", -oran * (CEP[r.income] ?? 0.34));

  const egilim = KISILER[r.id]?.egilim || {};
  const huy = (v) => v * 1.45;
  for (const k of t.egi) if (egilim[k]) ekle("egi", huy(egilim[k][0]), { t: egilim[k][1] });
  for (const konu of ctx.konu) {
    const ozel = egilim[`${konu}:${t.egi[0]}`];
    if (ozel) ekle("egi", huy(ozel[0]), { t: ozel[1] });
    const e = egilim[konu];
    if (!e) continue;
    if (konu === "pahali") {
      if (oran > 0.5) ekle("egi", huy(e[0]), { t: e[1] });
    } else if (konu.includes(":")) {
      // e.g. "guvenlik:kamera": disliked whatever is decided, unless it is dropped
      ekle("egi", huy(tur === "ban" ? -e[0] : e[0]), { t: e[1] });
    } else if (tur !== "raise-dues" && tur !== "lower-dues") {
      ekle(kapanir ? "egi" : "taraf-", kapanir ? huy(e[0]) : -Math.abs(e[0]) * 0.6, kapanir ? { t: e[1] } : {});
    }
  }

  const { sucu, magdur, borclu } = ctx.kim;
  if (magdur.includes(r.id)) ekle((MAGDUR[tur] ?? 0) >= 0 ? "taraf+" : "taraf-", MAGDUR[tur] ?? 0);
  if (sucu.includes(r.id)) ekle((SUCLU[tur] ?? 0) >= 0 ? "taraf+" : "taraf-", SUCLU[tur] ?? 0);
  if (borclu.includes(r.id)) ekle((BORCLU[tur] ?? 0) >= 0 ? "taraf+" : "taraf-", BORCLU[tur] ?? 0);

  const hafiza = (r.memories || []).reduce((n, m) => n + (m.type === tur ? m.sentiment || 0 : 0), 0);
  if (hafiza) ekle(hafiza > 0 ? "hafiza+" : "hafiza-", Math.max(-0.5, Math.min(0.35, hafiza * 0.12)));
  const kez = s.flags?.proposalCounts?.[tur] || 0;
  if (kez > 2) ekle("bikkin", -0.3 * (kez - 2));

  // A matter that has been left to grow gets people behind any real answer.
  if (kapanir && (issue?.severity || 0) >= 4) ekle("aciliyet", (issue.severity - 3) * 0.17);
  if (tur === "raise-dues") {
    ekle("pahalilik", (endeks(s) - 1) * 1.1);
    if (s.finance.cash < 3500 * yuk(s)) ekle("kasaBos", 0.28);
  }
  if (ctx.dosya) ekle("dosya", (HESAPCI.has(r.id) ? 0.55 : 0.28) * (s.apt?.neden === "kavga" ? 1.35 : 1));
  else if (ctx.bedel > 0 && kapanir && HESAPCI.has(r.id)) ekle("dosyasiz", -0.22);

  const lobi = s.apt?.lobi?.[r.id];
  if (lobi) ekle(lobi.soz ? "soz" : "lobi", lobi.v);
  const ikna = s.apt?.toplanti?.ikna?.[r.id];
  if (ikna) ekle(ikna > 0 ? "ikna" : "guven-", ikna);

  const rakip = s.apt?.rakip;
  if (rakip && !rakip.bitti) {
    if (rakip.kim === r.id) ekle("rakip", -0.5, { a: rakip.kim });
    else if (rakip.imza?.includes(r.id)) ekle("rakip", -0.4, { a: rakip.kim });
  }
  return out;
}

/**
 * What everybody in the building could guess about a neighbour whose mind you
 * have not asked: habits, purse, stake in the matter and how they look at you.
 * Being tired of the same kind of answer is public too: they all say it on the stairs.
 * Not their mood, their memories or who whispered to them last night.
 * 1 leans yes, -1 leans no, 0 is anyone's guess.
 */
const ACIK = new Set(["egi", "taraf+", "taraf-", "pahali", "guven+", "guven-", "aciliyet", "bikkin"]);
export function sezgi(s, r, tur, issue) {
  const sb = issue ? sablon(issue) : { konu: ["aidat"] };
  const ctx = { konu: sb.konu || [], bedel: fiyat(s, tur, issue), dosya: false, kim: issue ? ilgililer(s, issue) : { sucu: [], magdur: [], borclu: [] } };
  const n = parcalar(s, r, tur, issue, ctx).filter((p) => ACIK.has(p.k)).reduce((a, p) => a + p.v, 0) + (HAVA[tur] ?? 0);
  return n >= 0.3 ? 1 : n <= -0.3 ? -1 : 0;
}

const topla = (liste) => liste.reduce((n, p) => n + p.v, 0);

/** The part that best explains the hand: something said aloud beats "that's how they are". */
export function nedenSec(liste, evet) {
  const yon = liste.filter((p) => (evet ? p.v > 0 : p.v < 0) && p.k !== "yapi" && !(evet && p.k === "ucuz"));
  if (!yon.length) return { k: evet ? "guven+" : "yapi" };
  const agir = (p) => Math.abs(p.v) * (p.t ? 1.6 : p.k === "guven+" || p.k === "guven-" ? 0.8 : p.k === "dosya" ? 0.75 : 1);
  const p = yon.reduce((a, b) => (agir(b) > agir(a) ? b : a));
  const { v: _v, ...neden } = p;
  return neden;
}

/** Ballots of the whole council for one answer to one issue. */
export function oylama(s, tur, issue = null) {
  const sb = issue ? sablon(issue) : { konu: ["aidat"] };
  const ctx = { konu: sb.konu || [], bedel: fiyat(s, tur, issue), dosya: dosyali(s, issue), kim: issue ? ilgililer(s, issue) : { sucu: [], magdur: [], borclu: [] } };
  const ilk = s.residents.map((r) => ({ r, liste: parcalar(s, r, tur, issue, ctx) }));
  for (const o of ilk) o.ilk = topla(o.liste);
  // Neighbours look at each other: a louder friend pulls, a rival pushes away.
  const oylar = ilk.map(({ r, liste, ilk: puan0 }) => {
    let en = null;
    for (const b of ilk) {
      if (b.r.id === r.id || Math.abs(b.ilk) < 0.45 || (b.r.influence || 0) <= (r.influence || 0)) continue;
      const bag = r.relations?.[b.r.id] || 0;
      const v = bag >= 25 ? Math.sign(b.ilk) * 0.2 : bag <= -18 ? -Math.sign(b.ilk) * 0.14 : 0;
      if (v && (!en || Math.abs(v) > Math.abs(en.v))) en = { k: bag >= 25 ? "dost+" : "dost-", v, a: b.r.id };
    }
    const hepsi = en ? [...liste, en] : liste;
    const puan = puan0 + (en?.v || 0);
    const evet = puan >= 0;
    return { id: r.id, puan, evet, neden: nedenSec(hepsi, evet), hepsi };
  });
  // Fourteen people rarely give the same reason: after three, dig for the next one.
  const sayac = {};
  for (const o of oylar) {
    const k = o.neden.k;
    if (k !== "egi" && (sayac[k] || 0) >= 3) {
      const baska = nedenSec(o.hepsi.filter((p) => p.k !== k), o.evet);
      if (!["guven+", "yapi"].includes(baska.k) || (sayac[baska.k] || 0) < 3) o.neden = baska;
    }
    sayac[o.neden.k] = (sayac[o.neden.k] || 0) + 1;
    delete o.hepsi;
  }
  const evet = oylar.filter((o) => o.evet).length;
  return { oylar, evet, hayir: oylar.length - evet, kabul: evet > oylar.length - evet, bedel: ctx.bedel };
}

/** Whose hand the manager can already read this week, and who stays a riddle. */
export function biliniyor(s, r, issue) {
  if (s.apt?.bilinen?.[r.id] === s.week) return true;
  if (r.trust >= 76) return true;
  if (!issue || !dosyali(s, issue)) return false;
  const k = ilgililer(s, issue);
  return HESAPCI.has(r.id) || [...k.sucu, ...k.magdur, ...k.borclu].includes(r.id);
}

/** Confidence vote: trust, memory, promises and the rival's signatures. */
export function guvenOyu(s) {
  const a = s.apt || {};
  const bina = s.building?.condition ?? 60;
  const rakip = a.rakip && !a.rakip.bitti ? a.rakip : null;
  const ilk = s.residents.map((r) => {
    const liste = [];
    const ekle = (k, v, ek = {}) => v && liste.push({ k, v, ...ek });
    ekle(r.trust >= 50 ? "guven+" : "guven-", (r.trust - 49) / 15);
    const an = (r.memories || []).slice(-10);
    const toplam = an.reduce((n, m) => n + (m.sentiment || 0), 0);
    if (toplam) {
      const iyi = toplam > 0;
      const sec = an.filter((m) => (iyi ? m.sentiment > 0 : m.sentiment < 0)).sort((x, y) => Math.abs(y.sentiment) - Math.abs(x.sentiment) || y.turn - x.turn)[0];
      ekle(iyi ? "ani+" : "ani-", Math.max(-0.9, Math.min(0.9, toplam * 0.09)), { m: sec?.type });
    }
    const soz = (a.sozSonuc || []).filter((x) => x.kim === r.id).slice(-2);
    for (const x of soz) ekle(x.tuttu ? "sozTuttu" : "sozBozdu", x.tuttu ? 0.35 : -0.55);
    if (rakip?.kim === r.id) ekle("rakip", -1.4, { a: rakip.kim });
    else if (rakip?.imza?.includes(r.id)) ekle("rakip", -0.7, { a: rakip.kim });
    ekle(bina >= 55 ? "bina+" : "bina-", (bina - 55) / 60);
    if (s.finance.cash < 0) ekle("kasa-", -0.35);
    // The first season gets the benefit of the doubt.
    if (s.week <= DONEM_HAFTA + 3) ekle("yeni", 0.4);
    return { r, liste, ilk: topla(liste) };
  });
  const oylar = ilk.map(({ r, liste, ilk: p0 }) => {
    let en = null;
    for (const b of ilk) {
      if (b.r.id === r.id || Math.abs(b.ilk) < 0.5 || (b.r.influence || 0) <= (r.influence || 0)) continue;
      const bag = r.relations?.[b.r.id] || 0;
      const v = bag >= 25 ? Math.sign(b.ilk) * 0.22 : 0;
      if (v && (!en || Math.abs(v) > Math.abs(en.v))) en = { k: "dost+", v, a: b.r.id };
    }
    const puan = p0 + (en?.v || 0);
    const evet = puan >= 0;
    return { id: r.id, puan, evet, neden: nedenSec(en ? [...liste, en] : liste, evet) };
  });
  const evet = oylar.filter((o) => o.evet).length;
  return { oylar, evet, hayir: oylar.length - evet, kabul: evet > oylar.length - evet };
}
