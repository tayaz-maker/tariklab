// Son 100 Gün: the screens. The rules are in motor.js, the texts in icerik/, the moving pictures in canli.js. Silent by design.
import * as M from "./motor.js";
import * as K from "./kayit.js";
import { HAYATLAR } from "./icerik/hayatlar.js";
import { EKSILME, OKUMA, SON_AN, SONLAR, SONRASI, EKLER, HATIR } from "./icerik/sonlar.js";
import { ENDINGS as ESKI_SONLAR, SCENARIOS as ESKI_HAYATLAR } from "./eski/pov-data.js";
import { card as eskiKart } from "./eski/pov.js";
import { dil, dilHazirla, u, doldur, yaz, lira, ARAYUZ } from "./dil.js";
import { canlandir, hareketli, hareketAyar } from "./canli.js";

const kok = document.querySelector("#app"), perde = document.querySelector("#perde");
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const depo = {
  al: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  koy: (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } },
  sil: (k) => { try { localStorage.removeItem(k); return true; } catch { return false; } },
};
const liste = (k) => { try { const l = JSON.parse(depo.al(k)); return Array.isArray(l) ? l.filter((x) => typeof x === "string") : []; } catch { return []; } };

let ekran = "menu", g = null, yuva = 1, eskiOyun = null, kurulum = { hayat: null, yuva: 1 }, silinen = null, silHatasi = null;
let secilen = [], kayitHatasi = false, kayitGun = null, sahneOnce = null, tasindi = false, sonTerazi = 0, sonraki = null;
const W = (cift, who) => esc(yaz(cift, g, who));

// ——— Saving ———
function kaydet() {
  if (!g) return;
  kayitHatasi = !depo.koy(K.anahtar(yuva), K.yaz(g));
  if (!kayitHatasi) kayitGun = M.gun(g);
}
const yuvaOku = (n) => K.oku(depo.al(K.anahtar(n)));

// ——— Small pieces ———
const resim = (ad) => `./resim/${ad}.webp`;
function sahne(yer, ic = "", sinif = "") {
  const once = sahneOnce && sahneOnce !== yer ? `<img class="onceki" src="${resim(sahneOnce)}" alt="" aria-hidden="true">` : "";
  const yeni = sahneOnce !== yer;
  sahneOnce = yer;
  return `<div class="sahne ${sinif}">${once}<img class="simdi${yeni ? " gelir" : ""}" src="${resim(yer)}" width="832" height="512" alt="" decoding="async"><canvas data-yer="${yer}" aria-hidden="true"></canvas><div class="golge"></div>${ic}</div>`;
}
const kisi = (k) => M.hayat(g).kisi[k];
const portre = (k, ek = "") => `<span class="portre${g.kisi[k].kus ? " kus" : ""} ${ek}"><img src="${resim(kisi(k).yuz)}" width="224" height="256" alt="" decoding="async"></span>`;
const isAd = (id, who) => W(M.isBul(id).ad, who);
const olcuAd = (k) => (M.KIM.includes(k) ? kisi(k).ad : u(`olcu.${k}`));
function cip(fx, sinif = "") {
  return Object.entries(fx || {}).filter(([k, v]) => v && k !== "t").map(([k, v]) => `<span class="cip ${v > 0 ? "arti" : "eksi"} ${sinif}">${esc(olcuAd(k))} <b>${k === "p" ? esc(lira(v, true)) : `${v > 0 ? "+" : "−"}${Math.abs(v)}`}</b></span>`).join("");
}
const bagAd = (v) => u(`bag.${v >= 70 ? 0 : v >= 45 ? 1 : v >= 25 ? 2 : 3}`);
const egim = (t) => Math.max(-16, Math.min(16, t * 0.45));
const teraziAd = (t) => u(`teraziD.${t <= -M.ESIK.asagi ? 0 : t <= -6 ? 1 : t < 8 ? 2 : t < M.ESIK.yukari ? 3 : 4}`);
/** The scale: right pan up is the way up. `once` is where it stood before, so that it can be seen moving. */
function terazi(t, once = t, buyuk = false) {
  return `<svg class="terazi${buyuk ? " buyuk" : ""}" viewBox="0 0 64 44" aria-hidden="true" style="--once:${-egim(once)}deg;--simdi:${-egim(t)}deg">
    <path d="M32 6V38M22 40H42" class="direk"/><g class="kol"><path d="M10 12H54M10 12L4 27M10 12L16 27M54 12L48 27M54 12L60 27"/><path class="kefe" d="M3 27H17A7 6 0 0 1 3 27ZM47 27H61A7 6 0 0 1 47 27Z"/></g><circle cx="32" cy="11" r="2.6" class="mil"/></svg>`;
}
const noktalar = (n) => `<span class="nokta" aria-hidden="true">${[0, 1, 2].map((i) => `<i class="${i < n ? "dolu" : ""}"></i>`).join("")}</span>`;
const kelimeler = (t) => t.split(" ").map((k, i) => `<span style="--i:${i}">${k}</span>`).join(" ");

function ust() {
  return `<header class="ust">
    <button type="button" class="gunu" data-is="durum" aria-haspopup="dialog"><strong>${esc(u("gunSay", { n: M.gun(g) }))}</strong><span>${esc(u("kaldi", { n: M.kalan(g) }))}</span></button>
    ${g.isler.length ? `<button type="button" class="listecik" data-is="durum" aria-haspopup="dialog" aria-label="${esc(u("liste"))}">${g.isler.map((i) => `<span class="${i.adim >= 3 ? "tamam" : ""}">${noktalar(i.adim)}</span>`).join("")}</button>` : ""}
    <button type="button" class="dugme-terazi" data-is="durum" aria-haspopup="dialog" aria-label="${esc(`${u("terazi")}: ${teraziAd(g.terazi)}`)}">${terazi(g.terazi, sonTerazi)}</button>
  </header>${kayitHatasi ? `<p class="hata" role="alert">${esc(u("kayitHata"))} <button type="button" data-is="kaydet">${esc(u("tekrarKaydet"))}</button></p>` : ""}`;
}
function alt(fx = {}) {
  const m = (k, v, y) => `<li class="${v < y ? "az" : ""}"><span>${esc(u(`olcu.${k}`))}</span><b>${k === "p" ? esc(lira(g.p)) : Math.round(g[k])}</b><i style="--v:${Math.max(0, Math.min(100, k === "p" ? g.p * 2.2 : g[k]))}%"></i>${fx[k] ? `<em class="${fx[k] > 0 ? "arti" : "eksi"}">${k === "p" ? esc(lira(fx[k], true)) : `${fx[k] > 0 ? "+" : "−"}${Math.abs(fx[k])}`}</em>` : ""}</li>`;
  return `<ul class="alt" aria-label="${esc(u("durum"))}">${m("b", g.b, 25)}${m("h", g.h, 20)}${m("p", g.p, 4)}</ul>`;
}

// ——— A card and its choices ———
function etiketler(o, kim) {
  const e = [];
  const t = o.fx?.t || o.risk?.iyi.fx?.t || o.risk?.kotu.fx?.t;
  if (o.soz) e.push(`<span class="et soz">${esc(u("sozTag"))}</span>`);
  if (t) e.push(`<span class="et kalem">${esc(u("deftere"))}</span>`);
  if (o.sonra) e.push(`<span class="et">${esc(u("donerTag"))}</span>`);
  if (o.geri) e.push(`<span class="et son">${esc(u("donusYok"))}</span>`);
  const sans = o.risk ? `<span class="sans"><b>${esc(u("sansTag", { n: Math.round(o.risk.p * 100) }))}</b> ${cip(M.coz(o.risk.iyi.fx, kim)) || "·"}<small>${esc(u("sansK"))}</small> ${cip(M.coz(o.risk.kotu.fx, kim)) || "·"}</span>` : "";
  return `<span class="bedel">${cip(M.coz(o.fx, kim))}${e.join("")}</span>${sans}`;
}
function secimler(ref) {
  const kim = ref.kim || M.kart(ref.id).kim;
  return `<div class="secim">${M.secenekler(g, ref).map((o, i) => {
    const e = M.engel(g, o);
    return `<button type="button" data-sec="${o.id}" style="--i:${i}" ${e ? "disabled" : ""}><span class="ne">${W(o.ad, kim)}</span>${e ? `<span class="yok">${esc(u(e.beden ? "gucYok" : "paraYok"))}</span>` : etiketler(o, kim)}</button>`;
  }).join("")}</div>`;
}
const kartMetni = (ref, k) => (k.kirik && M.istek(ref.soz) ? M.istek(ref.soz).kirik : k.metin);
function hatir(ref, kim) {
  if (!M.KIM.includes(kim) || !/^(gor|otur|iste):/.test(ref.id)) return "";
  const ne = M.hatirSatiri(g, kim), c = HATIR[ne];
  return c ? `<p class="hatir">${W(c[(g.seed + g.t) % c.length], kim)}</p>` : "";
}
function kartEkrani(ref, geri) {
  const k = M.kart(ref.id), kim = ref.kim || k.kim, soz = /^iste:/.test(ref.id);
  const ustu = k.is ? `${isAd(k.is)} · ${g.isler.find((i) => i.id === k.is).adim + 1}/3` : soz ? `${kisi(kim).ad} · ${doldur(kisi(kim).rol)}` : M.KIM.includes(kim) ? kisi(kim).ad : u("hafta", { n: g.t + 1 });
  return `<main class="oyun">${ust()}${sahne(k.yer, `${M.KIM.includes(kim) ? portre(kim, "kose") : ""}<div class="baslik"><p>${k.is ? ustu : esc(ustu)}</p><h1 tabindex="-1">${W(k.ad, kim)}</h1></div>`)}
    <section class="govde"><div class="yazi">${hatir(ref, kim)}<p class="metin">${kelimeler(W(kartMetni(ref, k), kim))}</p></div>${secimler(ref)}${geri ? `<button type="button" class="ince" data-is="vazgec">${esc(u("baskaGun"))}</button>` : ""}</section>${alt()}</main>`;
}

function sonucEkrani() {
  const r = g.sonuc, k = M.kart(r.k), kim = r.kim || k.kim;
  const o = [...k.sec, ...(r.o === "haber" ? [M.haberKarti(g, kim)] : [])].find((x) => x.id === r.o) || {};
  const dal = r.kol ? o.risk?.[r.kol] : null;
  const metin = (dal?.son || o.son) ?? ["", ""];
  const satir = [dal, o].filter((x) => x?.fx?.t && x.defter).map((x) => `<p class="satir ${x.fx.t > 0 ? "iyi" : "kotu"}"><span>${W(x.defter, kim)}</span></p>`).join("");
  const islem = r.is ? `<p class="cizgi${r.is.adim >= 3 ? " bitti" : ""}">${noktalar(r.is.adim)} <span>${doldur(ARAYUZ[r.is.adim >= 3 ? "isBitti" : "isAdim"], { ad: isAd(r.is.id), n: r.is.adim })}</span></p>` : "";
  const h = r.hafta;
  const hafta = h ? `<div class="gecen"><h2>${esc(u("haftaOzet"))}</h2>${h.satir.map((x) => `<p>${haftaSatiri(x)}</p>`).join("")}<p class="bedel">${cip(gecenFx(h.fx))}</p></div>` : "";
  return `<main class="oyun sonuc">${ust()}${sahne(k.yer, `${M.KIM.includes(kim) ? portre(kim, "kose") : ""}<div class="baslik"><p>${W(k.ad, kim)}</p></div>`, "dar")}
    <section class="govde"><div class="yazi"><h1 tabindex="-1" class="secildi">${W(o.ad, kim)}</h1><p class="metin serif">${kelimeler(W(metin, kim))}</p>${r.soz ? `<p class="cizgi">${esc(u("tuttuS"))}</p>` : ""}${islem}
      ${satir ? `<div class="deftere">${terazi(g.terazi, sonTerazi, true)}<div>${satir}</div></div>` : ""}<p class="bedel ucar">${cip(r.fx)}</p>${hafta}</div>
      <button type="button" class="ana" data-is="ilerle">${esc(u(h ? "haftaBit" : "surdur"))}</button></section>${alt()}</main>`;
}
/** The slow drift of a week is not news; a real gain or loss is. */
const gecenFx = (fx) => Object.fromEntries(Object.entries(fx).filter(([k, v]) => !M.KIM.includes(k) || v > 0 || v < -3));
const haftaSatiri = (x) => arayuzKim(ARAYUZ.satir[x.k], x.kim, { ad: x.id ? yaz(M.istek(x.id).ad, g) : "" });
/** Interface texts with a person in them: first the language, then the name. */
const arayuzKim = (c, kim, deger) => esc(yaz([doldur(c, deger), doldur(c, deger)], g, kim));

// ——— The first list ———
function listeEkrani() {
  const l = M.secilebilirIsler(g), kalanSec = M.IS_SAYISI - secilen.length;
  return `<main class="oyun listeyaz">${ust()}${sahne("masa", `<div class="baslik"><p>${esc(u("liste"))}</p><h1 tabindex="-1">${esc(u("listeAd"))}</h1></div>`, "dar")}
    <section class="govde"><div class="yazi"><p class="metin">${esc(u(g.eski ? "listeEski" : "listeM"))}</p>${tasindi ? `<p class="not">${esc(u("eskiGelen"))}</p>` : ""}</div>
    <div class="kagit" role="group" aria-label="${esc(u("liste"))}">${l.map((i, n) => `<button type="button" data-liste="${i.id}" aria-pressed="${secilen.includes(i.id)}" style="--i:${n}" ${!kalanSec && !secilen.includes(i.id) ? "disabled" : ""}><b>${W(i.ad)}</b><span>${W(i.ozet)}</span></button>`).join("")}</div>
    <button type="button" class="ana yapis" data-is="listeTamam" ${kalanSec ? "disabled" : ""}>${esc(kalanSec ? u("sec3", { n: kalanSec }) : u("listeTamam"))}</button></section></main>`;
}

// ——— The day that is yours ———
function gunEkrani() {
  const l = M.eylemler(g);
  const soz = l.filter((e) => e.tur === "soz").map((e) => `<button type="button" class="satir-dugme soz${e.kalan <= 0 ? " acil" : ""}" data-eylem="${e.id}">${portre(e.kim, "minik")}<span><b>${W(M.istek(e.id.slice(4)).ad)}</b><small>${esc(u("soz"))} · ${esc(kisi(e.kim).ad)} · ${esc(e.kalan <= 0 ? u("sozBugun") : u("sozKalan", { n: e.kalan + 1 }))}</small></span></button>`).join("");
  const is = l.filter((e) => e.tur === "is").map((e) => `<button type="button" class="satir-dugme is${e.bitti ? " tamam" : ""}" data-eylem="${e.id}" ${e.bitti ? "disabled" : ""}><span><b>${isAd(e.is)}</b><small>${e.bitti ? esc(u("bitti")) : W(M.isBul(e.is).adimlar[e.adim].ad)}</small></span>${noktalar(e.adim)}</button>`).join("");
  const yakin = l.filter((e) => e.tur === "kisi").map((e) => {
    const p = g.kisi[e.kim];
    return `<button type="button" class="kisi${e.kus ? " kus" : ""}" data-eylem="${e.id}">${portre(e.kim)}<b>${esc(kisi(e.kim).ad)}</b><small>${esc(e.kus ? u("kusA") : p.bilir ? bagAd(p.bag) : u("bilmiyor"))}</small><i style="--v:${p.bag}%"></i></button>`;
  }).join("");
  const ben = l.filter((e) => e.tur === "ben").map((e) => `<button type="button" class="ben" data-eylem="${e.id}"><b>${esc(u(e.id))}</b><small>${esc(u(`${e.id}A`))}</small></button>`).join("");
  return `<main class="oyun gun">${ust()}${sahne(g.t < 8 ? "oda-gun" : "oda-gece", `<div class="baslik"><p>${esc(u("hafta", { n: g.t + 1 }))}</p><h1 tabindex="-1">${esc(u("gunAd"))}</h1></div>`, "serit")}
    <section class="govde">${g.t < 2 || g.t >= M.HAFTA - 1 ? `<p class="metin kucuk">${esc(u(g.t < 2 ? "gunM" : "gunSon"))}</p>` : ""}
    <div class="blok">${soz ? `<div class="kume">${soz}</div>` : ""}<h2>${esc(u("liste"))}</h2><div class="kume">${is}</div></div><div class="blok"><h2>${esc(u("yakinlar"))}</h2><div class="uclu">${yakin}</div><h2>${esc(u("ben"))}</h2><div class="uclu">${ben}</div></div></section>${alt()}</main>`;
}

// ——— The book ———
function defterMetni(d) {
  const [ne, id] = d.k.split(":");
  const i = M.istek(id);
  if (["tuttu", "bozdu", "kaldi"].includes(ne) && i) return arayuzKim(ARAYUZ[`${ne}D`], i.kim, { ad: yaz(i.ad, g) });
  if (d.k === "gizli") return arayuzKim(ARAYUZ.gizliD, d.kim);
  const [k, o, kol] = d.k.split("/");
  const sec = o === "haber" ? M.haberKarti(g, d.kim) : M.kart(k)?.sec.find((x) => x.id === o);
  const m = (kol ? sec?.risk?.[kol] : sec)?.defter || (sec && sec.ad);
  return m ? W(m, d.kim) : "";
}
const defterSatiri = (d) => { const m = defterMetni(d); return m ? `<li class="${d.y > 0 ? "iyi" : "kotu"}">${m}</li>` : ""; };
function defterEkrani() {
  const n = M.OKUMA_HAFTALARI.indexOf(g.t), o = OKUMA[Math.max(0, n)], yol = g.terazi >= 8 ? "yukari" : g.terazi <= -8 ? "asagi" : "orta";
  const l = M.agirSatirlar(g).map(defterSatiri).join("");
  return `<main class="oyun okuma">${ust()}${sahne("vakur", `<div class="baslik"><p>${esc(u("okuma"))}</p><h1 tabindex="-1">${W(o.ad)}</h1></div>`)}
    <section class="govde"><div class="yazi"><p class="metin">${kelimeler(W(o.metin))}</p>${l ? `<ul class="defter el">${l}</ul>` : ""}<div class="deftere">${terazi(g.terazi, 0, true)}<p class="metin serif">${W(o.yol[yol])}</p></div></div>
    <button type="button" class="ana" data-is="ilerle">${esc(u("okuGonder"))}</button></section>${alt()}</main>`;
}

// ——— The end ———
function anEkrani() {
  const a = g.an;
  return `<main class="an"><div class="mum" aria-hidden="true"></div><section><p class="ustyazi">${esc(u("gunSay", { n: a.id === "erken" ? M.gun(g) : M.YUZ }))}</p><h1 tabindex="-1" class="metin serif">${kelimeler(W(SON_AN[a.id] || SON_AN.yalniz, a.kim))}</h1>
    <p class="metin gec">${esc(u("merdivenM"))}</p><button type="button" class="ana gec" data-is="ilerle">${esc(u("kapiAc"))}</button></section></main>`;
}
function esikEkrani() {
  const k = M.kart("savunma");
  return `<main class="oyun esik">${sahne("merdiven", `<div class="baslik"><h1 tabindex="-1">${W(k.ad)}</h1></div>`)}<section class="govde"><div class="yazi"><p class="metin">${kelimeler(W(k.metin))}</p>
    <ul class="defter el">${M.agirSatirlar(g).map(defterSatiri).join("")}</ul></div>${`<div class="secim">${k.sec.map((o, i) => `<button type="button" data-sec="${o.id}" style="--i:${i}"><span class="ne">${W(o.ad)}</span></button>`).join("")}</div>`}</section></main>`;
}
function sonEkrani() {
  const s = g.son, d = SONLAR[s.id], y = d.yer;
  const o = M.kart("savunma").sec.find((x) => x.id === g.gunluk.at(-1)?.o), kol = g.gunluk.at(-1)?.kol;
  const cevap = o ? (kol ? o.risk[kol].son : o.son) : null;
  const isler = g.isler.map((i) => { const x = M.isBul(i.id), b = i.adim >= 3; return `<li class="${b ? "tamam" : ""}"><b>${W(x.ad)}</b><span>${W(b ? x.bitti : x.kaldi)}</span></li>`; }).join("");
  const kalan = M.KIM.map((k) => { const p = g.kisi[k]; return `<li>${portre(k)}<span><b>${esc(kisi(k).ad)}</b>${W(SONRASI[g.hayat][k][p.kus || p.bag < 25 ? 2 : p.bag < 58 ? 1 : 0])}</span></li>`; }).join("");
  const ek = Object.keys(EKLER).filter((f) => g.bayrak.includes(f) && (f !== "borc" || g.p < 0)).map((f) => `<li>${W(EKLER[f])}</li>`).join("");
  return `<main class="bitis ${y}">${sahne(y, `<div class="baslik"><p>${esc(u(`yerAd.${y}`))}</p><h1 tabindex="-1">${W(d.ad)}</h1></div>`, "buyuk")}
    <section class="govde">${cevap ? `<p class="metin kucuk">${W(cevap)}</p>` : ""}<p class="metin serif iri">${W(d.metin, s.kim)}</p><div class="deftere orta">${terazi(g.terazi, 0, true)}<span>${esc(teraziAd(g.terazi))}</span></div>
      <h2>${esc(u("isler"))}</h2><ul class="son-liste">${isler}</ul><h2>${esc(u("geride"))}</h2><ul class="son-kisi">${kalan}</ul>${ek ? `<ul class="ekler">${ek}</ul>` : ""}
      ${g.defter.length ? `<h2>${esc(u("agir"))}</h2><ul class="defter el">${M.agirSatirlar(g, 6).map(defterSatiri).join("")}</ul>` : ""}
      <details><summary>${esc(u("yuzGun"))}</summary><ol class="gunluk">${gunluk(99)}</ol></details>
      <div class="ikili"><button type="button" class="ana" data-is="yeni">${esc(u("tekrar"))}</button><button type="button" data-is="menu">${esc(u("menu"))}</button></div></section></main>`;
}
function gunluk(n) {
  return g.gunluk.filter((x) => x.k !== "savunma").slice(-n).map((x) => {
    const k = M.kart(x.k), o = x.o === "haber" ? M.haberKarti(g, x.kim) : k?.sec.find((y) => y.id === x.o);
    return k && o ? `<li><span>${esc(u("gunSay", { n: 1 + x.t * 5 }))}</span> ${W(k.ad, x.kim)} → ${W(o.ad, x.kim)}</li>` : "";
  }).join("");
}

// ——— Where you stand ———
function durumPenceresi() {
  document.querySelector("dialog")?.remove();
  const d = document.createElement("dialog");
  d.className = "durum";
  d.setAttribute("aria-label", u("durum"));
  const isler = g.isler.map((i) => `<li class="${i.adim >= 3 ? "tamam" : ""}"><b>${isAd(i.id)}</b>${noktalar(i.adim)}<span>${i.adim >= 3 ? W(M.isBul(i.id).bitti) : W(M.isBul(i.id).ozet)}</span></li>`).join("");
  const kisiler = M.KIM.map((k) => { const p = g.kisi[k]; return `<li>${portre(k)}<span><b>${esc(kisi(k).ad)}</b> <small>${esc(doldur(kisi(k).rol))}, ${kisi(k).yas}</small><small>${esc(doldur(kisi(k).ne))}</small><small class="hal">${esc(p.kus ? u("kus") : bagAd(p.bag))}${p.bilir ? "" : ` · ${esc(u("bilmiyor"))}`}</small><i style="--v:${p.bag}%"></i></span></li>`; }).join("");
  const def = [...g.defter].reverse().map(defterSatiri).join("");
  d.innerHTML = `<form method="dialog"><h2>${esc(u("durum"))}</h2><button aria-label="${esc(u("kapat"))}">×</button></form>
    ${isler ? `<h3>${esc(u("liste"))}</h3><ul class="son-liste">${isler}</ul>` : ""}<h3>${esc(u("yakinlar"))}</h3><ul class="son-kisi">${kisiler}</ul>
    <h3>${esc(u("terazi"))}</h3><div class="deftere orta">${terazi(g.terazi, g.terazi, true)}<span>${esc(teraziAd(g.terazi))}</span></div>
    <h3>${esc(u("defter"))}</h3>${def ? `<ul class="defter el">${def}</ul>` : `<p class="not">${esc(u("defterBos"))}</p>`}
    ${g.gunluk.length ? `<details><summary>${esc(u("gunluk"))}</summary><ol class="gunluk">${gunluk(60)}</ol></details>` : ""}
    <p class="not">${esc(kayitGun ? u("kaydedildi", { n: kayitGun }) : "")}</p>
    <div class="ikili"><button type="button" data-is="hareket">${esc(u("hareket"))}: ${esc(u(hareketli ? "hareketAc" : "hareketKapa"))}</button><button type="button" data-is="menu">${esc(u("menu"))}</button></div>`;
  document.body.append(d);
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); else basildi(e); });
  d.addEventListener("close", () => d.remove());
  d.showModal();
}

// ——— Outside the game ———
function menu() {
  const gorulen = liste(K.EK_ANAHTAR.sonlar);
  const eski = [1, 2, 3].filter((n) => depo.al(`tariklab.nextwave.son-100-gun.slot${n}`) != null).length;
  const kartlar = [1, 2, 3].map((n) => {
    const r = yuvaOku(n);
    let ic = `<span class="durumu">${esc(u("bos"))}</span>`, dugme = "";
    if (r) {
      const x = r.s || r.eskiSon;
      if (r.bozuk) ic = `<span class="durumu">${esc(u("okunmaz"))}</span>`;
      else {
        const ad = r.s ? doldurHayat(r.s.hayat) : ESKI_HAYATLAR.find((h) => h.id === x.scenario).name[dil() === "tr" ? "tr" : "en"];
        const nerede = r.eskiSon ? ESKI_SONLAR[x.ending.id].title[dil() === "tr" ? "tr" : "en"] : x.son ? `${u(`yerAd.${x.son.yer}`)} · ${yaz(SONLAR[x.son.id].ad, x)}` : `${u("gunSay", { n: M.gun(x) })} · ${u("kaldi", { n: M.kalan(x) })}`;
        ic = `<span class="durumu"><b>${esc(ad)}</b>${esc(nerede)}</span>`;
        dugme = `<button type="button" class="${x.son || r.eskiSon ? "" : "ana"}" data-ac="${n}">${esc(u(x.son || r.eskiSon ? "bak" : "devam"))}</button>`;
      }
      dugme += silinen === n ? `<span class="sor" role="alert">${esc(u(silHatasi === n ? "silHata" : "silSor"))}</span><button type="button" data-sil-evet="${n}">${esc(u("silEvet"))}</button><button type="button" data-is="silHayir">${esc(u("vazgec"))}</button>` : `<button type="button" class="ince" data-sil="${n}" aria-label="${esc(`${u("sil")} · ${u("kayit")} ${n}`)}">${esc(u("sil"))}</button>`;
    }
    return `<li class="yuva${r ? " dolu" : ""}"><span class="no">${n}</span>${ic}<span class="dugmeler">${dugme}</span></li>`;
  }).join("");
  const son = Object.entries(SONLAR).map(([id, x]) => `<li class="${x.yer}${gorulen.includes(id) ? " var" : ""}" title="${esc(u(`yerAd.${x.yer}`))}">${gorulen.includes(id) ? esc(yaz(x.ad, null)) : "?"}</li>`).join("");
  return `<main class="menu"><a class="ev" href="/">← TarikLab</a>${sahne("merdiven", `<div class="baslik"><p>${esc(u("ustyazi"))}</p><h1 tabindex="-1">Son 100 Gün</h1><p class="slogan">${esc(u("slogan"))}</p></div>`, "buyuk")}
    <section class="govde"><button type="button" class="ana genis" data-is="yeni">${esc(u("yeni"))}</button><h2>${esc(u("kayitlar"))}</h2><ul class="yuvalar">${kartlar}</ul>
      <h2>${esc(u("sonGoruldu"))} <small>${esc(u("gordun", { n: gorulen.filter((x) => SONLAR[x]).length }))}</small></h2><ul class="sonlar">${son}</ul>
      <details class="nasil"><summary>${esc(u("nasil"))}</summary><ol>${ARAYUZ.nasilL.map((x) => `<li>${esc(doldur(x))}</li>`).join("")}</ol></details>
      <p class="not">${esc(u("sessiz"))} <button type="button" class="ince" data-is="hareket">${esc(u("hareket"))}: ${esc(u(hareketli ? "hareketAc" : "hareketKapa"))}</button></p>${eski ? `<p class="not">${esc(u("eskiler", { n: eski }))}</p>` : ""}</section></main>`;
}
const doldurHayat = (id) => doldur(HAYATLAR.find((h) => h.id === id).ad);
function yasEkrani() {
  return `<main class="yas"><section><p class="onsekiz" aria-hidden="true">18+</p><h1 tabindex="-1">${esc(u("yasAd"))}</h1><p class="metin">${esc(u("yasM"))}</p><p class="metin">${esc(u("yasD"))}</p><div class="ikili"><button type="button" class="ana" data-is="yasTamam">${esc(u("yasE"))}</button><button type="button" data-is="menu">${esc(u("yasH"))}</button></div></section></main>`;
}
function kimEkrani() {
  const dolu = [1, 2, 3].every((n) => depo.al(K.anahtar(n)) != null);
  return `<main class="kim"><button type="button" class="ince" data-is="menu">← ${esc(u("kayitlar"))}</button><h1 tabindex="-1">${esc(u("kim"))}</h1><p class="metin">${esc(u("kimAlt"))}</p>
    <div class="hayatlar">${HAYATLAR.map((h, i) => `<button type="button" data-hayat="${h.id}" aria-pressed="${kurulum.hayat === h.id}" style="--i:${i}"><img src="${resim({ ogretmen: "sinif", usta: "carsi", cevirmen: "masa" }[h.id])}" width="832" height="512" alt="" decoding="async"><b>${esc(doldur(h.ad))}</b><span>${esc(doldur(h.giris))}</span><small>${M.KIM.map((k) => `${esc(h.kisi[k].ad)}, ${esc(doldur(h.kisi[k].rol))}`).join(" · ")}</small></button>`).join("")}</div>
    ${dolu ? `<fieldset class="hangi"><legend>${esc(u("uzerine"))}</legend>${[1, 2, 3].map((n) => `<button type="button" data-yuva="${n}" aria-pressed="${kurulum.yuva === n}">${esc(u("kayit"))} ${n}</button>`).join("")}</fieldset>` : ""}
    <button type="button" class="ana genis yapis" data-is="basla" ${kurulum.hayat ? "" : "disabled"}>${esc(u("basla"))}</button></main>`;
}
/** A game finished in the first edition: its ending and its record, as they were. */
function eskiSonEkrani() {
  const e = eskiOyun, l = dil() === "tr" ? "tr" : "en", h = ESKI_HAYATLAR.find((x) => x.id === e.scenario), s = ESKI_SONLAR[e.ending.id];
  const koy = (t, hedef) => t.replace(/\{(\w+)(?:\.(\w+))?\}/g, (m, k, ek) => { const p = h.people[k === "target" ? hedef : k]; if (p) return l === "tr" && ek ? p[ek] : p.name; const v = h[k.toLowerCase()]?.[l]; return v ? (k === k.toLowerCase() ? v : v[0].toLocaleUpperCase(l) + v.slice(1)) : ""; });
  return `<main class="bitis eski">${sahne("oda-gece", `<div class="baslik"><p>${esc(u("eskiSon"))}</p><h1 tabindex="-1">${esc(s.title[l])}</h1></div>`)}<section class="govde"><p class="metin serif iri">${esc(koy(s.text[l]))}</p>
    <h2>${esc(u("yuzGun"))}</h2><ol class="gunluk">${e.log.map((x) => { const c = eskiKart(x.card), o = c.options.find((y) => y.id === x.option); return `<li><span>${esc(u("gunSay", { n: x.day }))}</span> ${esc(koy(c.title[l], x.target))} → ${esc(koy(o.label[l], x.target))}</li>`; }).join("")}</ol>
    <div class="ikili"><button type="button" class="ana" data-is="yeni">${esc(u("yeni"))}</button><button type="button" data-is="menu">${esc(u("menu"))}</button></div></section></main>`;
}

// ——— Drawing ———
const OYUN = { kapi: () => kartEkrani(g.kart), eylem: () => kartEkrani(g.kart, true), sonuc: sonucEkrani, liste: listeEkrani, gun: gunEkrani, defter: defterEkrani, an: anEkrani, esik: esikEkrani, son: sonEkrani };
function goster(odak = true) {
  document.documentElement.lang = dil();
  document.body.dataset.evre = ekran === "oyun" ? (g.ekran === "son" ? `son-${g.son.yer}` : g.ekran === "an" || g.ekran === "esik" ? "4" : M.evre(g.t)) : "0";
  document.documentElement.style.setProperty("--solma", ekran === "oyun" && g.ekran !== "son" ? (g.t / (M.HAFTA - 1)).toFixed(3) : "0.25");
  document.body.classList.toggle("zayif", ekran === "oyun" && g.b < 22 && g.ekran !== "son");
  kok.innerHTML = { menu, yas: yasEkrani, kim: kimEkrani, eski: eskiSonEkrani, oyun: () => OYUN[g.ekran]() }[ekran]();
  if (g) sonTerazi = g.terazi;
  for (const t of kok.querySelectorAll("canvas[data-yer]")) canlandir(t, t.dataset.yer);
  // The three doors are fetched on the stairs, so that the last one opens at once on a slow line.
  if (ekran === "oyun" && (g.ekran === "an" || g.ekran === "esik")) getir("merdiven", "cennet", "araf", "cehennem");
  if (odak) {
    scrollTo(0, 0);
    kok.querySelector("h1")?.focus({ preventScroll: true });
  }
}
/** Between two weeks: a leaf is torn off the calendar and one line says what went with it. */
function yaprak(eskiGun, sonra) {
  const c = EKSILME[g.t]?.[g.seed % 2];
  if (!c || !c[0]) { sonra(); return; }
  perde.innerHTML = `<button type="button" class="takvim-perde" aria-label="${esc(u("surdur"))}"><span class="takvim" aria-hidden="true"><span class="yeni">${M.gun(g)}</span><span class="eski">${eskiGun}</span></span><span class="eksilme">${W(c)}</span><small>${esc(u("kaldi", { n: M.kalan(g) }))}</small></button>`;
  perde.hidden = false;
  let bitti = false;
  const kapat = () => {
    if (bitti) return;
    bitti = true;
    clearTimeout(sonraki);
    perde.classList.add("gider");
    sonra();
    setTimeout(() => { perde.hidden = true; perde.classList.remove("gider"); perde.innerHTML = ""; }, hareketli ? 420 : 0);
  };
  perde.firstChild.addEventListener("click", kapat);
  perde.firstChild.focus({ preventScroll: true });
  // It goes by itself; without motion it waits for a press.
  if (hareketli) sonraki = setTimeout(kapat, 4200);
}
function sonaYaz() {
  const l = liste(K.EK_ANAHTAR.sonlar);
  if (!l.includes(g.son.id)) depo.koy(K.EK_ANAHTAR.sonlar, JSON.stringify([...l, g.son.id]));
  const o = [...new Set([...g.gunluk.map((x) => x.k), ...liste(K.EK_ANAHTAR.olaylar)])].slice(0, 90);
  depo.koy(K.EK_ANAHTAR.olaylar, JSON.stringify(o));
}
// A full store can still hold readable saves. Keep an unwritten answer only on this page.
let geciciYasOnayi = false;
const yasOnayli = () => geciciYasOnayi || depo.al(K.EK_ANAHTAR.yas) === "1";
function yeniOyun() {
  const bos = [1, 2, 3].find((n) => depo.al(K.anahtar(n)) == null);
  kurulum = { hayat: null, yuva: bos || yuva };
  ekran = yasOnayli() ? "kim" : "yas";
}
function ac(n) {
  const r = yuvaOku(n);
  if (!r || r.bozuk) return;
  yuva = n;
  if (!yasOnayli()) { bekleyen = n; ekran = "yas"; return; }
  if (r.eskiSon) { eskiOyun = r.eskiSon; ekran = "eski"; return; }
  g = r.s;
  tasindi = Boolean(r.tasindi);
  secilen = [];
  sonTerazi = g.terazi;
  kayitGun = r.tasindi ? null : M.gun(g);
  kayitHatasi = false;
  ekran = "oyun";
}
let bekleyen = null;

const ISLEM = {
  durum() { durumPenceresi(); return false; },
  kaydet() { kaydet(); },
  hareket() { hareketAyar(!hareketli); document.querySelector("dialog")?.close(); },
  menu() { document.querySelector("dialog")?.close(); ekran = "menu"; g = null; silinen = null; bekleyen = null; },
  yeni() { bekleyen = null; yeniOyun(); },
  yasTamam() {
    geciciYasOnayi = !depo.koy(K.EK_ANAHTAR.yas, "1");
    if (bekleyen) { const n = bekleyen; bekleyen = null; ac(n); }
    else ekran = "kim";
  },
  silHayir() { silinen = null; silHatasi = null; },
  basla() {
    if (!kurulum.hayat) return false;
    yuva = kurulum.yuva;
    g = M.yeni(kurulum.hayat, (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0, liste(K.EK_ANAHTAR.olaylar));
    secilen = [];
    tasindi = false;
    sonTerazi = 0;
    kayitGun = null;
    ekran = "oyun";
    kaydet();
  },
  listeTamam() { if (!M.listeYaz(g, secilen)) return false; tasindi = false; kaydet(); },
  vazgec() { M.vazgec(g); kaydet(); },
  ilerle() {
    const t = g.t, gun = M.gun(g);
    if (!M.ilerle(g)) return false;
    kaydet();
    if (g.t !== t) { yaprak(gun, () => goster()); return false; }
  },
};
function basildi(olay) {
  const d = olay.target.closest("button");
  if (!d || d.disabled) return;
  const v = d.dataset;
  let ciz = true, odak = true;
  if (v.is) ciz = ISLEM[v.is]() !== false;
  else if (v.sec) {
    if (!M.sec(g, v.sec)) return;
    if (g.ekran === "son") sonaYaz();
    kaydet();
    if (g.ekran === "son" && hareketli) { merdiven(); return; }
  } else if (v.eylem) { if (!M.eylem(g, v.eylem)) return; kaydet(); }
  else if (v.liste) {
    secilen = secilen.includes(v.liste) ? secilen.filter((x) => x !== v.liste) : [...secilen, v.liste].slice(0, 3);
    const y = scrollY;
    goster(false);
    scrollTo(0, y);
    kok.querySelector(`[data-liste="${v.liste}"]`)?.focus({ preventScroll: true });
    return;
  } else if (v.hayat) {
    kurulum.hayat = v.hayat;
    for (const x of kok.querySelectorAll("[data-hayat]")) x.setAttribute("aria-pressed", String(x === d));
    kok.querySelector('[data-is="basla"]').disabled = false;
    return;
  } else if (v.yuva) {
    kurulum.yuva = Number(v.yuva);
    for (const x of kok.querySelectorAll("[data-yuva]")) x.setAttribute("aria-pressed", String(x === d));
    return;
  } else if (v.ac) ac(Number(v.ac));
  else if (v.sil) { silinen = Number(v.sil); silHatasi = null; odak = false; }
  else if (v.silEvet) { const n = Number(v.silEvet); if (depo.sil(K.anahtar(n))) { silinen = null; silHatasi = null; } else silHatasi = n; odak = false; }
  else return;
  if (ciz) goster(odak);
  if (v.sil) kok.querySelector(`[data-sil-evet="${v.sil}"]`)?.focus({ preventScroll: true });
}
/** The last walk: up, along or down, then the door. */
function merdiven() {
  const y = g.son.yer;
  perde.innerHTML = `<div class="yolculuk ${y}"><img src="${resim("merdiven")}" alt=""><img class="varis" src="${resim(y)}" alt=""></div>`;
  perde.hidden = false;
  setTimeout(() => { goster(); perde.classList.add("gider"); }, 3600);
  setTimeout(() => { perde.hidden = true; perde.classList.remove("gider"); perde.innerHTML = ""; }, 4200);
}

kok.addEventListener("click", basildi);
document.addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector("dialog[open]") || !perde.hidden) return;
  const n = Number(e.key);
  if (n >= 1 && n <= 9) kok.querySelectorAll(".secim button")[n - 1]?.click();
});
window.tlabI18n?.onLang?.(async () => { await dilHazirla(); document.querySelector("dialog")?.close(); goster(false); });
// The pictures of the next screens, once the first one stands.
const getir = (...adlar) => { for (const ad of adlar) new Image().src = resim(ad); };
const onden = () => getir("oda-gun", "oda-gece", "masa", "kapi", "hastane");
(window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(onden);
await dilHazirla();
goster(false);
