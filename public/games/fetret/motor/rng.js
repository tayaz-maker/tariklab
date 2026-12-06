/**
 * Tohumlu rastgelelik. Sayaç oyun durumunun içinde (durum.rng) tutulur;
 * böylece kaydet/yükle sonrasında oyun aynı zar dizisiyle devam eder.
 */
export function tohumdan(tohum) {
  if (typeof tohum === "number" && Number.isFinite(tohum)) return tohum >>> 0 || 1;
  const metin = String(tohum ?? "fetret");
  let h = 2166136261;
  for (let i = 0; i < metin.length; i++) h = Math.imul(h ^ metin.charCodeAt(i), 16777619);
  return h >>> 0 || 1;
}

/** mulberry32: [0,1) aralığında sayı döndürür ve durum.rng sayacını ilerletir. */
export function zar(durum) {
  durum.rng = (durum.rng + 0x6d2b79f5) >>> 0;
  let t = durum.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function zarAralik(durum, alt, ust) {
  return alt + zar(durum) * (ust - alt);
}

export function zarTam(durum, alt, ust) {
  return Math.floor(zarAralik(durum, alt, ust + 1));
}

export function sans(durum, olasilik) {
  return zar(durum) < olasilik;
}

export function karistir(durum, liste) {
  const a = liste.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(zar(durum) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function agirlikliSec(durum, liste, agirlikOku) {
  let toplam = 0;
  for (const o of liste) toplam += Math.max(0, agirlikOku(o));
  if (toplam <= 0) return liste.length ? liste[0] : null;
  let hedef = zar(durum) * toplam;
  for (const o of liste) {
    hedef -= Math.max(0, agirlikOku(o));
    if (hedef < 0) return o;
  }
  return liste[liste.length - 1];
}

export function sinirla(n, alt, ust) {
  const v = Number.isFinite(n) ? n : alt;
  return Math.max(alt, Math.min(ust, v)) + 0; // "+ 0": eksi sıfırı sıfıra çevirir (JSON eksi sıfırı tutmaz)
}

/** Ondalığı verilen basamakta keser; eksi sıfır üretmez (durum düz JSON kalır). */
export function kes(n, basamak = 1) {
  const c = 10 ** basamak;
  return Math.trunc(n * c) / c + 0;
}

/** Olay motorunun ayrı zar sayacı (olay.js): oyunun tohumundan türer, ana zar dizisinden bağımsızdır. */
export function olayTohumu(tohum) {
  return (tohumdan(tohum) ^ 0x9e3779b9) >>> 0 || 1;
}
