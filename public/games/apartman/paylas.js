// Apartman · things worth sending to somebody: the week's cover, the report card
// and the whole year as a flip-book of front pages. Loaded only when asked for.
import { yuzDosya, yuzZemin } from "./yuzler.js";
import { kapakYuzu, mansetMetni } from "./gazete.js";
import { DERSLER, HOCA_NOTU, NOTLAR, notu, unvan } from "./karne.js";
import { AYLAR, takvim } from "./takvim.js";
import { tamAd } from "./isimler.js";
import { L, para } from "./dil.js";
import { ad } from "./ekran.js";

const W = 1080;
const H = 1350;
const MUREKKEP = "#17120d";
const KEMIK = "#ece3d2";
const UI = '"Hanken Grotesk", "Helvetica Neue", Arial, sans-serif';
const BAS = '"Bodoni Moda", Didot, "Bodoni MT", Georgia, serif';
const ADRES = "tariklab.com/oyna/apartman";

const yazilar = () => Promise.all([`500 40px ${UI}`, `600 40px ${UI}`, `600 40px ${BAS}`, `italic 500 40px ${BAS}`].map((f) => document.fonts?.load?.(f, "Aığşİ").catch(() => null)));

const cekilmis = new Map();
function yuzResmi(id, m) {
  const k = yuzDosya(id, m, true);
  if (!cekilmis.has(k)) cekilmis.set(k, new Promise((coz, red) => { const img = new Image(); img.onload = () => coz(img); img.onerror = red; img.src = k; }));
  return cekilmis.get(k);
}
/** The studio wall behind a sitter, light falling from the upper right. */
function duvar(g, id, x, y, w, h) {
  const [acik, koyu] = yuzZemin(id);
  const d = g.createRadialGradient(x + w * 0.66, y + h * 0.28, 0, x + w * 0.6, y + h * 0.36, Math.max(w, h) * 0.78);
  d.addColorStop(0, acik); d.addColorStop(1, koyu);
  g.fillStyle = d; g.fillRect(x, y, w, h);
}
function satirlar(g, t, en) {
  const sonuc = [];
  let s = "";
  for (const k of String(t).split(/\s+/)) {
    const d = s ? `${s} ${k}` : k;
    if (g.measureText(d).width > en && s) { sonuc.push(s); s = k; } else s = d;
  }
  if (s) sonuc.push(s);
  return sonuc;
}
/** Largest size at which the text fits the box; returns the lines and the size. */
function sigdir(g, t, yazi, en, boy, ust, alt, aralik = 1) {
  for (let p = ust; ; p -= 4) {
    g.font = yazi(p);
    const s = satirlar(g, t, en);
    if (p <= alt || (s.length * p * aralik <= boy && s.every((x) => g.measureText(x).width <= en))) return { s, p };
  }
}
const yaz = (g, { s, p }, x, y, aralik = 1) => { s.forEach((t, i) => g.fillText(t, x, y + i * p * aralik)); return y + s.length * p * aralik; };
function zemin(renk, w = W, h = H) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  g.fillStyle = renk; g.fillRect(0, 0, w, h);
  g.textBaseline = "top"; g.fillStyle = MUREKKEP;
  return [c, g];
}

export async function kapakTuvali(s, k) {
  await yazilar();
  const [c, g] = zemin("#100e0c");
  const [kim, ruh] = kapakYuzu(k);
  duvar(g, kim, 0, 0, W, H);
  g.fillStyle = KEMIK; g.textAlign = "center"; g.textBaseline = "alphabetic";
  // The building's name fills the width behind the sitter's head.
  let p = 420; do { p -= 4; g.font = `500 ${p}px ${BAS}`; } while (g.measureText(s.apt.bina).width > W - 84);
  const olcu = g.measureText(s.apt.bina);
  g.fillText(s.apt.bina, W / 2, 84 + Math.max(olcu.actualBoundingBoxAscent, 150));
  const en = 1190; const boy = (en * 804) / 720;
  g.drawImage(await yuzResmi(kim, ruh), (W - en) / 2, H - boy + 34, en, boy);
  const golge = g.createLinearGradient(0, H * 0.46, 0, H);
  golge.addColorStop(0, "#0a070600"); golge.addColorStop(0.62, "#0a0706d9"); golge.addColorStop(1, "#0a0706f2");
  g.fillStyle = golge; g.fillRect(0, H * 0.46, W, H);
  g.textBaseline = "top"; g.fillStyle = "#f8f0e1"; g.font = `500 27px ${UI}`;
  const t = takvim(k.w);
  g.textAlign = "left"; g.fillText(L(["Sayı {n}", "No. {n}", "Nr {n}"]).replace("{n}", k.w), 44, 30);
  g.textAlign = "right"; g.fillText(`${L(AYLAR[t.ay])}, ${L(["{n}. hafta", "week {n}", "tydzień {n}"]).replace("{n}", t.ayHafta)}`, W - 44, 30);
  const [b, alt] = mansetMetni(k, ad);
  g.textAlign = "left";
  const d = sigdir(g, L(alt), (q) => `italic 500 ${q}px ${BAS}`, W - 120, 150, 42, 28, 1.32);
  const m = sigdir(g, L(b), (q) => `600 ${q}px ${BAS}`, W - 108, 290, 146, 62, 0.98);
  const altY = H - 104 - d.s.length * d.p * 1.32;
  g.fillStyle = "#f8f0e1"; g.font = `600 ${m.p}px ${BAS}`; yaz(g, m, 54, altY - 26 - m.s.length * m.p * 0.98, 0.98);
  g.font = `italic 500 ${d.p}px ${BAS}`; yaz(g, d, 56, altY, 1.32);
  g.font = `500 27px ${UI}`; g.globalAlpha = 0.86; g.fillText(ad(kim), 56, H - 58); g.textAlign = "right"; g.fillText(ADRES, W - 54, H - 58); g.globalAlpha = 1;
  return c;
}

export async function karneTuvali(s, k) {
  await yazilar();
  const [c, g] = zemin(KEMIK);
  g.strokeStyle = "#9b7534"; g.lineWidth = 2; g.strokeRect(30, 30, W - 60, H - 60); g.strokeRect(40, 40, W - 80, H - 80);
  g.textAlign = "center"; g.font = `500 28px ${UI}`; g.fillText(L(["T.C. Apartman Yönetimi İlkokulu", "Primary School of Building Management", "Szkoła Podstawowa Zarządzania Kamienicą"]), W / 2, 82);
  if ("letterSpacing" in g) g.letterSpacing = "10px";
  g.font = `500 112px ${BAS}`; g.fillText(L(["KARNE", "REPORT CARD", "ŚWIADECTWO"]), W / 2, 136, W - 190);
  if ("letterSpacing" in g) g.letterSpacing = "0px";
  g.font = `500 30px ${UI}`; g.fillText([L(tamAd(s.apt.bina)), s.apt.ad].filter(Boolean).join(" · "), W / 2, 256, W - 190);
  const u = unvan(k.unvan);
  g.fillStyle = "#17382e"; g.fillRect(90, 318, W - 180, 190); g.fillStyle = "#ecd3a0";
  const ub = sigdir(g, L(u.ad), (p) => `600 ${p}px ${BAS}`, W - 250, 86, 80, 40); yaz(g, { s: ub.s.slice(0, 1), p: ub.p }, W / 2, 344);
  g.fillStyle = KEMIK; const ua = sigdir(g, L(u.alt), (p) => `italic 500 ${p}px ${BAS}`, W - 250, 64, 34, 22, 1.2); yaz(g, ua, W / 2, 438, 1.2);
  let y = 534;
  const satir = (a, n, genel) => {
    const not = notu(n);
    g.fillStyle = genel ? MUREKKEP : "#17120d2e"; g.fillRect(90, y, W - 180, 2);
    g.textAlign = "left"; g.fillStyle = MUREKKEP; g.font = `${genel ? 700 : 500} 33px ${UI}`; g.fillText(a, 96, y + 15);
    g.fillStyle = not >= 4 ? "#1f6a4c" : not === 3 ? "#8a5a12" : "#a3301f"; g.textAlign = "center"; g.font = `600 45px ${BAS}`; g.fillText(genel ? n : not, 742, y + 9);
    g.fillStyle = MUREKKEP; g.textAlign = "left"; g.font = `${genel ? 700 : 500} 31px ${UI}`; g.fillText(L(NOTLAR[not - 1]), 814, y + 16, 170);
    y += 60;
  };
  for (const d of DERSLER) satir(L(d.ad), k.puanlar[d.id]);
  satir(L(["Genel", "Overall", "Ogólnie"]), k.puan, true);
  g.fillStyle = MUREKKEP; g.fillRect(90, y, W - 180, 2);
  const ort = notu(k.puan);
  y = 982;
  duvar(g, "r7", 90, y, 206, 230);
  g.drawImage(await yuzResmi("r7", ort >= 4 ? 3 : ort >= 3 ? 2 : 0), 90, y, 206, 230);
  g.textAlign = "left"; g.fillStyle = "#7d5518"; g.font = `500 28px ${UI}`; g.fillText(L(["Öğretmenin görüşü", "Teacher's note", "Uwagi nauczycielki"]), 330, y + 8);
  g.fillStyle = MUREKKEP; yaz(g, sigdir(g, L(HOCA_NOTU[ort - 1]), (p) => `italic 500 ${p}px ${BAS}`, W - 330 - 92, 176, 40, 24, 1.3), 330, y + 50, 1.3);
  g.font = `500 28px ${UI}`; g.textAlign = "center"; g.fillText(`${k.hafta} ${L(["hafta", "weeks", "tyg."])}, ${k.istat.kabul}/${k.istat.toplanti} ${L(["kabul", "passed", "przyjętych"])}, ${k.istat.cay} ${L(["çay", "teas", "herbat"])}, ${para(k.kasa)}`, W / 2, 1234, W - 190);
  g.fillStyle = "#7d5518"; g.fillText(ADRES, W / 2, 1272);
  return c;
}

/** Every front page of the year, one after another. */
async function yilGifi(s, ilerle) {
  const { GIFEncoder, quantize, applyPalette } = await import("/vendor/gifenc/gifenc-1.0.3.esm.js");
  const w = 540; const h = 675;
  const gif = GIFEncoder();
  const kucuk = document.createElement("canvas");
  kucuk.width = w; kucuk.height = h;
  const g = kucuk.getContext("2d", { willReadFrequently: true });
  const kapaklar = s.apt.kapaklar.slice(-48);
  for (const [i, k] of kapaklar.entries()) {
    g.drawImage(await kapakTuvali(s, k), 0, 0, w, h);
    const { data } = g.getImageData(0, 0, w, h);
    const palet = quantize(data, 200, { format: "rgb565" });
    gif.writeFrame(applyPalette(data, palet, "rgb565"), w, h, { palette: palet, delay: i === kapaklar.length - 1 ? 2600 : 850 });
    ilerle(Math.round(((i + 1) / kapaklar.length) * 100));
    await new Promise((r) => setTimeout(r));
  }
  gif.finish();
  return new Blob([gif.bytes()], { type: "image/gif" });
}

async function ver(blob, isim) {
  const dosya = new File([blob], isim, { type: blob.type });
  if (window.matchMedia?.("(pointer: coarse)").matches && navigator.canShare?.({ files: [dosya] })) {
    try { await navigator.share({ files: [dosya] }); return true; } catch (e) { if (e?.name === "AbortError") return false; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = isim;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 20000);
  return true;
}
const sade = (x) => String(x).toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "apartman";

export async function paylas(s, ne, hafta, dugme) {
  if (dugme.disabled) return;
  const eski = dugme.innerHTML;
  const soyle = (t) => { dugme.textContent = t; };
  dugme.disabled = true;
  try {
    let blob;
    if (ne === "yil") blob = await yilGifi(s, (n) => soyle(`%${n}`));
    else {
      const k = ne === "karne" ? null : hafta ? s.apt.kapaklar.find((x) => x.w === hafta) : { w: s.apt.rapor.hafta, ...s.apt.rapor.manset };
      const c = ne === "karne" ? await karneTuvali(s, s.apt.yilSon) : await kapakTuvali(s, k);
      blob = await new Promise((coz) => c.toBlob(coz, "image/png"));
    }
    const isim = `${sade(s.apt.bina)}-${ne === "yil" ? "yilin-kapaklari.gif" : ne === "karne" ? "karne.png" : `postasi-${hafta || s.apt.rapor.hafta}.png`}`;
    const oldu = await ver(blob, isim);
    soyle(oldu ? L(["Hazır", "Ready", "Gotowe"]) : L(["Vazgeçildi", "Cancelled", "Anulowano"]));
  } catch (e) {
    console.warn("[apartman] paylaşım", e);
    soyle(L(["Olmadı, tekrar dene", "That failed, try again", "Nie wyszło, spróbuj ponownie"]));
  }
  setTimeout(() => { if (dugme.isConnected) { dugme.innerHTML = eski; dugme.disabled = false; } }, 1800);
}
