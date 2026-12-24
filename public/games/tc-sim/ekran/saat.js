/**
 * The watch on the wrist: how the body is doing, read at a glance. It ages with the
 * calendar as the telephone does: a wind-up watch, a digital one, from 2015 a smart
 * one that measures by itself. All numbers are read from energy, stress, health and
 * the choices of the week; nothing is stored and nothing here changes a rule.
 */
import { getJobById } from "../js/catalog.js?v=10";
import { ikon } from "./ikon.js?v=10";
import { etkiHtml, etkiler, kararKarti } from "./karar.js?v=10";
import { kacir, soz, tarihParca } from "./dil.js?v=10";

export const saatTuru = (state) => { const { yil } = tarihParca(state.time.date); return yil < 1990 ? "kurmali" : yil < 2015 ? "dijital" : "akilli"; };
const sinir = (v, a, b) => Math.max(a, Math.min(b, v));

/** Beats a minute at rest. Strain drives it up, a habit of sport brings it down. */
export const nabiz = ({ energy, stress, health }, sport = 0) => Math.round(sinir(58 + stress * 0.3 + (100 - energy) * 0.1 + (100 - health) * 0.1 - Math.min(6, sport) * 0.8, 50, 120));
/** A resting pulse from 60 to 100 is the usual range for adults; the words follow it. */
export const nabizSozu = (bpm) => (bpm > 100 ? soz("yüksek", "high", "wysokie") : bpm >= 85 ? soz("hızlıca", "a little fast", "nieco szybkie") : bpm >= 60 ? soz("sakin", "calm", "spokojne") : soz("yavaş, sporcu gibi", "slow, like an athlete's", "wolne, jak u sportowca"));

/** The readings of this week. `last` holds what the last week changed, so the pulse before it can be told. */
export function olcum(state, last = null) {
  const h = state.health, sport = state.flags?.pocket?.sport || 0, chosen = state.weekly?.selectedIds || [], once = { energy: h.energy, stress: h.stress, health: h.health };
  for (const c of last?.changes || []) if (c.kind === "body" && c.axis in once) once[c.axis] = c.from;
  const goods = (state.wealth?.durables || []).map((d) => d.id), load = getJobById(state.career?.jobId)?.load || 0;
  const bpm = nabiz(h, sport), uyku = Math.round(sinir(5.2 + h.energy * 0.03 - Math.max(0, h.stress - 40) * 0.016 + (chosen.includes("rest") ? 0.5 : 0), 4, 9) * 6) * 10;
  const adim = Math.round((3600 + load * 700 + Math.min(4, sport) * 500 + (chosen.includes("exercise") ? 3400 : 0) + (goods.includes("bike") ? 900 : 0) - (state.wealth?.vehicle ? 1100 : 0)) / 100) * 100;
  return { bpm, once: last ? nabiz(once, sport) : null, uyku, adim, oksijen: Math.round(94 + h.health * 0.05), enerji: h.energy, stres: h.stress, saglik: h.health };
}
const sure = (dk) => soz(`${Math.floor(dk / 60)} sa${dk % 60 ? ` ${dk % 60} dk` : ""}`, `${Math.floor(dk / 60)} h${dk % 60 ? ` ${dk % 60} min` : ""}`, `${Math.floor(dk / 60)} godz.${dk % 60 ? ` ${dk % 60} min` : ""}`);
const sayi = (n) => n.toLocaleString(soz("tr-TR", "en-GB", "pl-PL"));

// ---- the time of the player's own clock ----
const simdi = () => { const d = new Date(); return { yazi: `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`, saat: (d.getHours() % 12) * 30 + d.getMinutes() / 2, dakika: d.getMinutes() * 6 }; };
let tik = 0;
export function saatBagla(root) {
  clearInterval(tik);
  if (!root?.querySelector?.("[data-saat]")) return;
  tik = setInterval(() => {
    const t = simdi();
    for (const el of root.querySelectorAll("[data-saat]")) { if (el.dataset.saat === "yazi") { if (el.textContent !== t.yazi) el.textContent = t.yazi; } else el.setAttribute("transform", `rotate(${t[el.dataset.saat]} 50 50)`); }
  }, 5000);
}

// ---- faces ----
// Three arcs on the rim, one for each number of the body; the middle belongs to the time and the pulse.
const YAY = [["enerji", 215, "#f1c47e"], ["stres", 335, "#9fc3e6"], ["saglik", 95, "#86d3a3"]], CEVRE = 2 * Math.PI * 45, UZUN = 110 / 360;
const yaylar = (o) => `<svg class="s-yay" viewBox="0 0 100 100" aria-hidden="true">${YAY.map(([key, from, renk]) => [[".22", 1], ["1", Math.max(0.06, o[key] / 100)]].map(([opak, pay]) => `<circle cx="50" cy="50" r="45" fill="none" stroke="${renk}" stroke-opacity="${opak}" stroke-width="5.500" stroke-linecap="round" stroke-dasharray="${(CEVRE * UZUN * pay - 5).toFixed(1)} ${CEVRE.toFixed(1)}" transform="rotate(${from - 90 + 4} 50 50)"/>`).join("")).join("")}</svg>`;
const VURUS = "M0 34h26l5-7 6 7h8l4 5 6-33 7 43 6-19 5 4h27";
const egri = (bpm) => `<svg class="s-egri" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><g style="--vurus:${(60 / bpm).toFixed(2)}s">${[0, 100, 200].map((x) => `<path d="${VURUS}" transform="translate(${x} 0)"/>`).join("")}</g></svg>`;
const kalp = (bpm) => `<i class="s-kalp" style="--vurus:${(60 / bpm).toFixed(2)}s">${ikon("kalp")}</i>`;
export const YUZLER = ["halka", "nabiz", "uyku", "hareket", "oksijen"];
function yuz(state, o, face) {
  if (face === "nabiz") return `<span class="s-buyuk">${kalp(o.bpm)}<b>${o.bpm}</b></span><span class="s-alt">${soz("atış / dakika", "beats a minute", "uderzeń / min")}</span>${egri(o.bpm)}`;
  if (face === "uyku") return `<span class="s-simge">${ikon("ay")}</span><span class="s-buyuk"><b>${sure(o.uyku)}</b></span><span class="s-alt">${soz("gece başına uyku", "sleep a night", "snu na dobę")}</span><i class="s-cubuk"><i style="width:${sinir(o.uyku / 5.4, 0, 100)}%"></i></i>`;
  if (face === "hareket") return `<span class="s-simge">${ikon("ayakkabi")}</span><span class="s-buyuk"><b>${sayi(o.adim)}</b></span><span class="s-alt">${soz("günde adım", "steps a day", "kroków dziennie")}</span><i class="s-cubuk"><i style="width:${sinir(o.adim / 100, 0, 100)}%"></i></i>`;
  if (face === "oksijen") return `<span class="s-simge">${ikon("nefes")}</span><span class="s-buyuk"><b>${soz(`%${o.oksijen}`, `${o.oksijen}%`, `${o.oksijen}%`)}</b></span><span class="s-alt">${soz("kanda oksijen", "blood oxygen", "tlenu we krwi")}</span><i class="s-cubuk"><i style="width:${o.oksijen}%"></i></i>`;
  return `${yaylar(o)}<span class="s-orta"><b data-saat="yazi">${simdi().yazi}</b><small>${kalp(o.bpm)}${o.bpm}</small></span>`;
}
/** The watch itself, small on the main screen and large on its own page. */
export function kolSaati(state, o, { face = "halka", kucuk = false } = {}) {
  const tur = saatTuru(state), t = simdi(), g = tarihParca(state.time.date);
  const dial = tur === "akilli" ? yuz(state, o, face)
    : tur === "dijital" ? `<span class="s-lcd"><small>${g.gunAdi.slice(0, 3)} ${g.gun}</small><b data-saat="yazi">${t.yazi}</b></span>`
    : `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#f6efdd"/>${Array.from({ length: 12 }, (_, i) => `<path d="M50 6v${i % 3 ? 5 : 10}" stroke="#2c2318" stroke-width="${i % 3 ? 1.6 : 3}" transform="rotate(${i * 30} 50 50)"/>`).join("")}<rect x="66" y="44" width="16" height="12" rx="1.5" fill="#fff" stroke="#b9a67e"/><text x="74" y="53.500" font-size="10" font-weight="700" text-anchor="middle" fill="#a5231d">${g.gun}</text><path data-saat="saat" d="M50 56V26" stroke="#2c2318" stroke-width="4.500" stroke-linecap="round" transform="rotate(${t.saat} 50 50)"/><path data-saat="dakika" d="M50 58V13" stroke="#2c2318" stroke-width="2.600" stroke-linecap="round" transform="rotate(${t.dakika} 50 50)"/><circle cx="50" cy="50" r="3.500" fill="#a5231d"/></svg>`;
  return `<span class="kolsaat s-${tur}${kucuk ? " mini" : ""}${o.bpm > 100 ? " s-yuksek" : ""}" aria-hidden="true"><i class="s-kordon"></i><span class="s-kasa"><span class="s-kadran f-${tur === "akilli" ? face : tur}">${dial}</span><i class="s-tepe"></i></span><i class="s-kordon s-son"></i></span>`;
}

/** The corner of the main screen: the watch and the three numbers of the body; a tap opens the page of the watch. */
export function bilekHtml(state, last = null) {
  const o = olcum(state, last), rows = [["enerji", soz("Enerji", "Energy", "Energia"), o.enerji <= 35], ["stres", soz("Stres", "Stress", "Stres"), o.stres >= 65], ["saglik", soz("Sağlık", "Health", "Zdrowie"), o.saglik <= 35]];
  return `<button type="button" class="beden" data-view="saat">${kolSaati(state, o, { kucuk: true })}<span class="beden-liste">${rows.map(([id, ad, bad]) => `<span class="${id}${bad ? " kotu" : ""}"><b data-olcu="${id}">${o[id]}</b> ${ad}</span>`).join("")}</span></button>`;
}

/** Whether the watch has something to say to the telephone. */
export function saatUyarisi(state) {
  if (saatTuru(state) !== "akilli") return null;
  const { bpm } = olcum(state);
  return bpm > 100 ? { git: "saat", simge: "nabiz", acil: true, ad: soz("Saatin uyarıyor", "Your watch warns you", "Zegarek ostrzega"), alt: soz(`Dinlenirken nabzın ${bpm}`, `Your resting pulse is ${bpm}`, `Tętno w spoczynku: ${bpm}`) } : null;
}

export const SAATTEN = ["rest", "reset-routine", "quiet-evening", "exercise", "body-care"];
/** The page of the watch: the device, its readings, and what can be started from the wrist. */
export function saatHtml(state, { face = "halka", last = null, todo = [], unread = 0, money, result = "" } = {}) {
  const o = olcum(state, last), akilli = saatTuru(state) === "akilli", fark = o.once === null ? 0 : o.bpm - o.once;
  const row = (id, simge, ad, deger, alt, bad = false) => akilli
    ? `<button type="button" class="s-satir${bad ? " kotu" : ""}" data-saat-yuz="${id}" aria-pressed="${face === id}">${ikon(simge)}<span><b>${ad}</b><small>${alt}</small></span><strong>${deger}</strong></button>`
    : `<p class="s-satir${bad ? " kotu" : ""}">${ikon(simge)}<span><b>${ad}</b><small>${alt}</small></span><strong>${deger}</strong></p>`;
  const rows = [
    row("nabiz", "nabiz", soz("Nabız", "Pulse", "Tętno"), o.bpm, `${akilli ? "" : `${soz("Parmağın bileğinde, sayarak", "Finger on the wrist, counting", "Palec na nadgarstku, licząc")}: `}${nabizSozu(o.bpm)}${fark ? ` · ${soz("geçen haftadan", "since last week", "od zeszłego tygodnia")} ${fark > 0 ? "+" : "−"}${Math.abs(fark)}` : ""}`, o.bpm > 100),
    row("uyku", "ay", soz("Uyku", "Sleep", "Godziny snu"), sure(o.uyku), o.uyku >= 420 ? soz("Dinlenmiş uyanıyorsun", "You wake up rested", "Budzisz się wypoczęty(-a)") : o.uyku >= 360 ? soz("Biraz daha iyi olurdu", "A little more would help", "Przydałoby się trochę więcej") : soz("Az uyuyorsun", "You sleep too little", "Śpisz za mało"), o.uyku < 360),
    ...(akilli ? [
      row("hareket", "ayakkabi", soz("Hareket", "Movement", "Ruch"), sayi(o.adim), o.adim >= 8000 ? soz("Bu hafta epey yürüdün", "Plenty of walking this week", "Dużo chodzenia w tym tygodniu") : soz("Spor yaparsan artar", "Exercise brings it up", "Ćwiczenia to podniosą")),
      row("oksijen", "nefes", soz("Kanda oksijen", "Blood oxygen", "Tlen we krwi"), soz(`%${o.oksijen}`, `${o.oksijen}%`, `${o.oksijen}%`), soz("Genel sağlığını izler", "Follows your general health", "Zależy od ogólnego zdrowia"), o.oksijen < 95)] : [])];
  const axes = [["enerji", soz("Enerji", "Energy", "Energia"), o.enerji, o.enerji <= 35], ["stres", soz("Stres", "Stress", "Stres"), o.stres, o.stres >= 65], ["saglik", soz("Sağlık", "Health", "Zdrowie"), o.saglik, o.saglik <= 35]];
  const dial = kolSaati(state, o, { face });
  return `<div class="saat-ekrani"><div class="saat-sol">${akilli ? `<button type="button" class="saat-dugme" data-saat-yuz="${YUZLER[(YUZLER.indexOf(face) + 1) % YUZLER.length]}" aria-label="${soz("Sıradaki saat yüzü", "Next watch face", "Następna tarcza")}">${dial}</button><div class="saat-nokta" aria-hidden="true">${YUZLER.map((id) => `<i${id === face ? ' class="on"' : ""}></i>`).join("")}</div>` : `<div class="saat-dugme">${dial}</div>`}
      <ul class="saat-halka">${axes.map(([id, ad, value, bad]) => `<li class="${id}${bad ? " kotu" : ""}"><b>${value}</b><span>${ad}</span></li>`).join("")}</ul></div>
    <div class="saat-sag">${result}<section class="panel"><div class="panel-head"><h2>${soz("Bu hafta bedenin", "Your body this week", "Twoje ciało w tym tygodniu")}</h2></div>${rows.join("")}<p class="context-note">${akilli ? soz("Değerler oyundaki enerji, stres, sağlık ve haftalık seçimlerinden hesaplanır. Tıbbi ölçüm değildir.", "The readings follow your energy, stress, health and choices in the game. They are not medical measurements.", "Odczyty wynikają z energii, stresu, zdrowia i wyborów w grze. To nie są pomiary medyczne.") : soz("Bu yılların saati yalnız zamanı gösterir; gerisini kendin sayar, kendin hissedersin.", "A watch of these years only tells the time; the rest you count and feel yourself.", "Zegarek z tych lat pokazuje tylko godzinę; resztę liczysz i czujesz sam(a).")}</p></section>
      ${todo.length ? `<section class="panel"><div class="panel-head"><h2>${akilli ? soz("Bileğinden başlat", "Start it from the wrist", "Zacznij z nadgarstka") : soz("Kendine bak", "Look after yourself", "Zadbaj o siebie")}</h2></div><div class="tel-is">${todo.map((d) => { const card = kararKarti(d.id); return `<button type="button" data-decision="${d.id}">${ikon(card.simge)}<span>${kacir(d.title)}</span><span class="etkiler">${etkiHtml(etkiler(d.detail, d.id), money, 3)}</span></button>`; }).join("")}</div></section>` : ""}
      <div class="screen-links"><button type="button" class="button" data-view="body">${ikon("nabiz")}${soz("Beden haritan", "Your body map", "Mapa ciała")}</button>${akilli && unread ? `<button type="button" class="button button-quiet" data-view="telefon">${ikon("cep")}${soz(`Telefonda ${unread} bildirim`, `${unread} on your phone`, `W telefonie: ${unread}`)}</button>` : ""}</div></div></div>`;
}
