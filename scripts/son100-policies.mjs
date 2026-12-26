// Scripted players for the balance checks of Son 100 Gün. Not shipped to the browser.
import * as M from "../public/games/son-100-gun/motor.js";

/** A small generator of its own, so that the players never lean on the game's dice. */
export function uretec(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TIP = {
  // What each kind of player cares about. `t`: how much the feel of right and wrong weighs (they see the text, not the number).
  iyi: { b: 0.6, p: 0.3, h: 0.3, kin: 0.5, friend: 0.5, young: 0.5, t: 1.6, soz: 5 },
  kotu: { b: 0.5, p: 1.3, h: 0.5, kin: 0.1, friend: 0.1, young: 0.1, t: -0.9, soz: -2 },
  hedef: { b: 0.8, p: 0.5, h: 0.3, kin: 0.25, friend: 0.25, young: 0.25, t: 0.3, soz: 1 },
  yakin: { b: 0.5, p: 0.3, h: 0.3, kin: 1, friend: 1, young: 1, t: 0.4, soz: 6 },
  keyif: { b: 0.3, p: 0.1, h: 1.4, kin: 0.1, friend: 0.1, young: 0.1, t: 0, soz: 0 },
};
function deger(s, o, w, kim) {
  const katki = (fx) => Object.entries({ ...M.coz(fx, kim), t: fx?.t || 0 }).reduce((n, [k, v]) => n + (w[k] || 0) * v, 0);
  let v = katki(o.fx);
  if (o.risk) v += o.risk.p * katki(o.risk.iyi.fx) + (1 - o.risk.p) * katki(o.risk.kotu.fx);
  if (o.soz) v += w.soz;
  return v;
}
function secim(s, tip, rng) {
  const l = M.secenekler(s).filter((o) => !M.engel(s, o));
  if (tip === "ilk") return l[0];
  if (tip === "son") return l.at(-1);
  if (tip === "rastgele") return l[Math.floor(rng() * l.length)];
  const kim = s.kart.kim || M.kart(s.kart.id).kim, w = TIP[tip];
  return l.reduce((m, o) => (deger(s, o, w, kim) > deger(s, m, w, kim) ? o : m));
}
function gunSec(s, tip, rng) {
  const l = M.eylemler(s).filter((e) => !e.bitti);
  if (tip === "ilk") return l[0].id;
  if (tip === "son") return l.at(-1).id;
  if (tip === "rastgele") return l[Math.floor(rng() * l.length)].id;
  const soz = l.filter((e) => e.tur === "soz").sort((a, b) => a.kalan - b.kalan)[0];
  const is = l.filter((e) => e.tur === "is").sort((a, b) => b.adim - a.adim)[0];
  const uzak = M.KIM.slice().sort((a, b) => s.kisi[a].bag - s.kisi[b].bag)[0];
  const varsa = (id) => l.some((e) => e.id === id) && id;
  if (tip === "keyif") return s.t % 3 === 0 && is ? is.id : "gece";
  if (tip === "kotu") return (s.p < 14 && varsa("calis")) || (s.t % 2 && is?.id) || "gece";
  if (soz && (tip === "iyi" || tip === "yakin" || soz.kalan <= 0)) return soz.id;
  if (s.b < 24 + (M.HAFTA - s.t)) return "dinlen";
  if (s.p < 3 && varsa("calis")) return "calis";
  if (tip === "yakin") return s.t % 5 === 4 && is ? is.id : `gor:${uzak}`;
  if (is && (tip === "hedef" || s.t % 5 < 3)) return is.id;
  return `gor:${uzak}`;
}

export function oyna(hayat, seed, tip, { bilinen = [], isler } = {}) {
  const s = M.yeni(hayat, seed, bilinen), rng = uretec(seed + 77);
  let guard = 0;
  const olay = [];
  while (s.ekran !== "son") {
    if (guard++ > 400) throw new Error(`${hayat}/${seed}/${tip} does not end (${s.ekran})`);
    if (s.ekran === "liste") {
      const l = M.secilebilirIsler(s).map((i) => i.id);
      const sec = isler || (tip === "ilk" ? l.slice(0, 3) : tip === "son" ? l.slice(-3) : l.map((x) => [rng(), x]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((x) => x[1]));
      if (!M.listeYaz(s, sec)) throw new Error("the list was refused");
    } else if (s.ekran === "gun") {
      const id = gunSec(s, tip, rng);
      if (!M.eylem(s, id)) throw new Error(`refused day ${id}`);
    } else if (["kapi", "eylem", "esik"].includes(s.ekran)) {
      if (s.ekran === "kapi") olay.push(s.kart.id);
      const o = secim(s, tip, rng);
      if (!o) throw new Error(`no choice on ${JSON.stringify(s.kart)} b${s.b} p${s.p}`);
      if (!M.sec(s, o.id)) throw new Error(`refused choice ${s.kart.id}/${o.id}`);
    } else if (!M.ilerle(s)) throw new Error(`stuck at ${s.ekran}`);
  }
  s.olaylar = olay;
  return s;
}
export const TIPLER = ["rastgele", "ilk", "son", "iyi", "kotu", "hedef", "yakin", "keyif"];
