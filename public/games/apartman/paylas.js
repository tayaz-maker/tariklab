// Apartman · things worth sending to somebody: the week's cover, the report card
// and the whole year as a flip-book of front pages. Loaded only when asked for.
import { yuz } from "./yuzler.js";
import { kapakYuzu, mansetMetni } from "./gazete.js";
import { DERSLER, HOCA_NOTU, NOTLAR, notu, unvan } from "./karne.js";
import { AYLAR, takvim } from "./takvim.js";
import { gazeteBasi, tamAd } from "./isimler.js";
import { L, para } from "./dil.js";
import { ad } from "./ekran.js";

const W = 1080;
const H = 1350;
const MUREKKEP = "#15161c";
const UI = '"Sofia Sans Semi Condensed", "Arial Narrow", sans-serif';
const SES = '"Shantell Sans", "Segoe Print", cursive';
const ADRES = "tariklab.com/oyna/apartman";

const yazilar = () => Promise.all([`900 40px ${UI}`, `700 40px ${UI}`, `800 40px ${SES}`, `500 40px ${SES}`].map((f) => document.fonts?.load?.(f, "Aığşİ").catch(() => null)));

const cizilmis = new Map();
function yuzResmi(id, m) {
  const k = `${id}${m}`;
  if (!cizilmis.has(k)) {
    const ham = yuz(id, m);
    const ten = /--ten:(#[0-9a-f]+)/i.exec(ham)?.[1] || "#e8b68c";
    const svg = ham.replaceAll("var(--ten)", ten).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="804" ');
    cizilmis.set(k, new Promise((coz, red) => {
      const img = new Image();
      img.onload = () => coz(img);
      img.onerror = red;
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    }));
  }
  return cizilmis.get(k);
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
function nokta(g, renk, adim) {
  g.fillStyle = renk;
  for (let y = 0; y < H; y += adim) for (let x = (y / adim) % 2 ? adim / 2 : 0; x < W; x += adim) g.fillRect(x, y, 2, 2);
}

export async function kapakTuvali(s, k) {
  await yazilar();
  const [c, g] = zemin("#e7e6de");
  nokta(g, "#00000010", 9);
  g.fillStyle = MUREKKEP;
  g.textAlign = "center";
  const bas = sigdir(g, L(gazeteBasi(s.apt.bina)), (p) => `800 ${p}px ${SES}`, W - 110, 150, 134, 46);
  yaz(g, { s: bas.s.slice(0, 1), p: bas.p }, W / 2, 58 + (134 - bas.p) / 2);
  const t = takvim(k.w);
  g.fillRect(56, 208, W - 112, 6); g.fillRect(56, 266, W - 112, 6);
  g.font = `700 34px ${UI}`; g.textAlign = "left"; g.fillText(L(["Sayı {n}", "No. {n}", "Nr {n}"]).replace("{n}", k.w), 60, 224);
  g.textAlign = "right"; g.fillText(`${L(AYLAR[t.ay])}, ${L(["{n}. hafta", "week {n}", "tydzień {n}"]).replace("{n}", t.ayHafta)}`, W - 60, 224);
  const [b, alt] = mansetMetni(k, ad);
  g.textAlign = "left";
  const m = sigdir(g, L(b), (p) => `900 ${p}px ${UI}`, W - 116, 390, 176, 66, 0.94);
  let y = yaz(g, m, 58, 300, 0.94) + 26;
  const [kim, ruh] = kapakYuzu(k);
  const boy = Math.min(690, H - 128 - y);
  const en = (boy * 120) / 134;
  const x = W - 58 - en;
  g.drawImage(await yuzResmi(kim, ruh), x, y, en, boy);
  g.lineWidth = 9; g.strokeStyle = MUREKKEP; g.strokeRect(x, y, en, boy);
  const d = sigdir(g, L(alt), (p) => `500 ${p}px ${SES}`, x - 58 - 34, boy - 60, 50, 28, 1.28);
  y = yaz(g, d, 58, y + 4, 1.28);
  g.fillRect(56, H - 100, W - 112, 5);
  g.font = `700 34px ${UI}`; g.fillText(L(tamAd(s.apt.bina)), 58, H - 76);
  g.textAlign = "right"; g.fillText(ADRES, W - 58, H - 76);
  return c;
}

export async function karneTuvali(s, k) {
  await yazilar();
  const [c, g] = zemin("#f7f4ea");
  g.strokeStyle = "#a3301c"; g.lineWidth = 12; g.strokeRect(24, 24, W - 48, H - 48); g.lineWidth = 4; g.strokeRect(42, 42, W - 84, H - 84);
  g.textAlign = "center"; g.fillStyle = "#a3301c"; g.font = `900 132px ${UI}`; g.fillText(L(["KARNE", "REPORT CARD", "ŚWIADECTWO"]), W / 2, 66, W - 170);
  g.fillStyle = MUREKKEP; g.font = `700 38px ${UI}`; g.fillText([L(tamAd(s.apt.bina)), s.apt.ad].filter(Boolean).join(" · "), W / 2, 202, W - 150);
  const u = unvan(k.unvan);
  g.fillStyle = "#123f93"; g.fillRect(78, 262, W - 156, 188); g.fillStyle = "#fff";
  const ub = sigdir(g, L(u.ad), (p) => `900 ${p}px ${UI}`, W - 210, 92, 88, 40); yaz(g, ub, W / 2, 276);
  const ua = sigdir(g, L(u.alt), (p) => `500 ${p}px ${SES}`, W - 210, 66, 33, 22, 1.15); yaz(g, ua, W / 2, 374, 1.15);
  let y = 474;
  const satir = (a, n, not, kalin) => {
    if (kalin) { g.fillStyle = "#ffe9b0"; g.fillRect(78, y, W - 156, 62); }
    g.strokeStyle = "#15161c66"; g.lineWidth = 2; g.strokeRect(78, y, W - 156, 62);
    g.textAlign = "left"; g.fillStyle = MUREKKEP; g.font = `${kalin ? 900 : 700} 37px ${UI}`; g.fillText(a, 100, y + 14);
    const r = notu(kalin ? n : n) >= 4 ? "#1c7a52" : notu(n) === 3 ? "#8a5a12" : "#b8321e";
    g.fillStyle = r; g.font = `900 42px ${UI}`; g.textAlign = "center"; g.fillText(kalin ? n : notu(n), 690, y + 11);
    g.textAlign = "right"; g.font = `800 35px ${UI}`; g.fillText(L(NOTLAR[notu(n) - 1]), W - 100, y + 15);
    y += 62;
  };
  for (const d of DERSLER) satir(L(d.ad), k.puanlar[d.id]);
  satir(L(["Genel", "Overall", "Ogólnie"]), k.puan, null, true);
  const ort = notu(k.puan);
  g.drawImage(await yuzResmi("r7", ort >= 4 ? 3 : ort >= 3 ? 2 : 0), 78, 938, 224, 250);
  g.strokeStyle = MUREKKEP; g.lineWidth = 7; g.strokeRect(78, 938, 224, 250);
  g.textAlign = "left"; g.fillStyle = MUREKKEP; g.font = `800 36px ${UI}`; g.fillText(L(["Öğretmenin görüşü", "Teacher's note", "Uwagi nauczycielki"]), 332, 940);
  yaz(g, sigdir(g, L(HOCA_NOTU[ort - 1]), (p) => `500 ${p}px ${SES}`, W - 332 - 82, 196, 38, 22, 1.28), 332, 988, 1.28);
  g.font = `700 33px ${UI}`; g.textAlign = "center"; g.fillText(`${k.hafta} ${L(["hafta", "weeks", "tyg."])} · ${k.istat.kabul}/${k.istat.toplanti} ${L(["kabul", "passed", "przyjętych"])} · ${k.istat.cay} ${L(["çay", "teas", "herbat"])} · ${para(k.kasa)}`, W / 2, 1212, W - 170);
  g.fillText(ADRES, W / 2, 1256);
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
    const palet = quantize(data, 64, { format: "rgb444" });
    gif.writeFrame(applyPalette(data, palet, "rgb444"), w, h, { palette: palet, delay: i === kapaklar.length - 1 ? 2600 : 850 });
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
