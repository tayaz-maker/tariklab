/**
 * Between the life and the living room.
 *
 * `evinTarifi` turns a life into a description of a room: which decade, whose
 * home, what was bought, who is in, how much of the week is gone. The rest of
 * this file keeps one room alive while the page around it is redrawn: it picks a
 * 3D room or a still picture, loads it after the first paint and never holds the
 * game up. Without a room every action is still in the lists.
 */
import { getWeeklyActivityLimit } from "../js/state.js?v=10";
import { isDetained } from "../js/risk-layer.js?v=10";
import { isServing } from "../js/askerlik.js?v=10";
import { currentDistrict } from "../js/locations.js?v=10";
import { childAge } from "../js/parenthood.js?v=10";
import { ARACLAR, DONEM, donemOf } from "../oda/donem.js?v=10";
import { binaLevhasi, oturulanBina } from "./bina.js?v=10";
import { cocukGorunumu, gorunumOf, oyuncuGorunumu } from "./gorunum.js?v=10";
import { portreCizeni } from "./portre.js?v=10";
import { tarihParca } from "./dil.js?v=10";

/** Homes keep their furniture: a parents' flat lags behind the shops by years. */
const GECIKME = { family: 8, shared: 6, studio: 2, own: 0, cell: 0, barrack: 0 };
const YASAM = { modest: 0, comfortable: 1, comfort: 2, high: 3 };

export function evTuru(state) {
  if (isDetained(state)) return "cell";
  if (isServing(state)) return "barrack";
  if (state.wealth?.properties?.some((p) => p.occupancy === "owner")) return "own";
  if (state.household?.semt?.holdings?.some((h) => h.occupancy === "live" && h.mode !== "rented")) return "own";
  return ["family", "shared", "studio"].includes(state.household?.homeId) ? state.household.homeId : "family";
}
export const evDonemi = (state, home = evTuru(state)) => donemOf((state.time?.year || 2027) - (GECIKME[home] ?? 0));
export const duvarRengi = (donem) => `#${(DONEM[donem] || DONEM["10"]).wall.toString(16).padStart(6, "0")}`;
export const birlikteMi = (state) => Boolean(state.social?.currentPartnerNpcId && state.household?.union?.cohabitingSince && !state.household.union.separatedSince);
const uniform = (look, home) => (home === "barrack" ? { ...look, ust: 0x5f6b4f, alt: 0x4a5440, etek: undefined, hirka: undefined, sakal: false, tarz: look.tarz === "kel" ? "kel" : "kisa", sac: look.sac } : home === "cell" ? { ...look, ust: 0x8d9067, alt: 0x4b4a45, hirka: undefined } : look);

/** Everything the room needs to know, from what the page already shows. */
export function evinTarifi(state) {
  const home = evTuru(state), donem = evDonemi(state, home), t = state.time, limit = Math.max(1, getWeeklyActivityLimit(state));
  const { energy, stress, health } = state.health, together = birlikteMi(state), partnerId = state.social?.currentPartnerNpcId;
  const kids = (state.parenthood?.children || []).filter((c) => !c.adult && !c.deceased && c.livesWithPlayer !== false).map((c) => ({ c, age: childAge(state, c) })).filter((k) => k.age < 18);
  const people = [];
  const sit = (id, look, at, pose) => people.push({ id, look, at, pose });
  const alive = (id) => state.people?.some((p) => p.id === id && !p.deceased);
  const me = uniform(oyuncuGorunumu(state), home);
  // The player: tired people lie down, students sit at the desk, the others are at the table.
  const news = Boolean(state.world?.scenario?.pendingEvent); // the whole house watches the news of a new age
  const [at, pose] = news ? ["sofa2", "otur"] : health < 30 || energy < 18 ? ["uzan", "uzan"] : state.education?.active ? ["calis", "yaz"] : energy < 42 ? ["sofa2", "otur"] : stress > 68 ? ["pencere", "ayakta"] : home === "studio" ? ["masa0", "cay"] : t.absoluteWeek % 3 === 1 ? ["sofa1", t.year >= 2010 ? "ekran" : "otur"] : ["masa0", "cay"];
  sit("sen", me, at, pose);
  if (home === "barrack") sit("er", gorunumOf(state, "er"), "masa1", "cay");
  else if (home === "cell") sit("er", { ...gorunumOf(state, "esnaf"), onluk: undefined, ust: 0x7a7466 }, "masa1", "otur");
  else {
    if (home === "family" && !together) {
      const mum = gorunumOf(state, "anne"), dad = gorunumOf(state, "baba");
      if (alive("anne")) sit("anne", mum, "sofa0", t.year >= 2014 && mum.yas < 58 ? "ekran" : "orgu");
      if (alive("baba")) sit("baba", dad, "berjer", t.year >= 2018 ? "otur" : "gazete");
    }
    if (together && partnerId) { const tense = state.people.find((p) => p.id === partnerId)?.social?.tension >= 45; sit(partnerId, gorunumOf(state, partnerId), tense ? "pencere" : home === "studio" ? "masa1" : "sofa2", tense ? "ayakta" : home === "studio" ? "cay" : t.year >= 2012 ? "ekran" : "otur"); }
    if (home === "shared") sit("evark", { ...gorunumOf(state, "evark"), kadin: me.kadin, tarz: me.kadin ? "at" : "kivircik" }, "sofa1", t.year >= 2010 ? "ekran" : "gazete");
    kids.filter((k) => k.age >= 2).slice(0, 2).forEach((k, i) => sit(`cocuk${i}`, cocukGorunumu(state, k.c, k.age), i ? "yer1" : "yer0", k.age >= 13 ? "ekran" : "yer"));
  }
  const used = new Set(); // two people never share a seat
  for (const p of people) { if (used.has(p.at)) p.at = ["masa1", "masa2", "sofa0", "pencere", "kapi"].find((k) => !used.has(k)) || "kapi"; if (p.at.startsWith("masa") && ["orgu", "gazete"].includes(p.pose)) p.pose = "cay"; used.add(p.at); }
  const debts = state.wealth?.debts?.length || 0, late = (state.finances?.arrears || 0) > 0, date = tarihParca(t.date || `${t.year}-01-01`);
  return {
    donem, home, arac: ARACLAR[state.wealth?.vehicle?.tier] || null, levha: oturulanBina(state) < 0 ? "" : binaLevhasi(oturulanBina(state)), year: t.year, month: t.month, week: t.weekOfMonth, city: currentDistrict(state)?.city || "istanbul",
    lifestyle: YASAM[state.wealth?.lifestyle] ?? 0, owned: (state.wealth?.durables || []).map((d) => d.id || d), bills: late ? 4 : Math.min(3, 1 + debts), icra: (state.openCases || []).some((c) => c.type === "icra" && c.status !== "resolved"),
    diploma: Boolean(state.education?.fields?.length), studying: Boolean(state.education?.active), job: state.career?.jobId || "", baby: kids.some((k) => k.age < 2), kids: kids.some((k) => k.age >= 2 && k.age < 12),
    married: Boolean(state.household?.union?.marriedSince), couple: together, armchair: home === "family" || home === "own", boxes: (state.household?.history || []).some((h) => /move|home/.test(h.kind || "") && t.absoluteWeek - h.week < 3),
    show: news ? "haber" : ["dizi", "haber", "mac"][t.absoluteWeek % 3], people, gun: Math.min(1, state.weekly.used / limit), leaf: { day: date.gun, month: date.ay },
  };
}

// ---- which picture fits this device ----
const TERCIH = "tariklab.tc-sim.sahne.v1";
// Until 27 December 2026 a tap on the room itself wrote a choice nobody had made, mostly "still picture". What was really
// chosen in the settings carries a second mark; without it the game chooses again.
const SECILDI = `${TERCIH}.secildi`;
export function sahneTercihi() { try { const v = localStorage.getItem(SECILDI) && localStorage.getItem(TERCIH); return v === "3b" || v === "resim" ? v : "oto"; } catch { return "oto"; } }
export function sahneTercihiYaz(value) { try { localStorage.setItem(TERCIH, value); localStorage.setItem(SECILDI, "1"); } catch { /* the choice lasts for this visit */ } }
/** Asks for real graphics hardware before anything heavy is downloaded; software drawing would crawl. */
function hasGraphicsCard() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    const names = gl.getExtension("WEBGL_debug_renderer_info"), name = String(gl.getParameter(names ? names.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch { return false; }
}
const zorla = () => { try { return new URLSearchParams(window.location.search).get("sahne"); } catch { return null; } };
const POSTER = { family: "aile", shared: "ortak", studio: "studyo", own: "aile", cell: "hucre", barrack: "kogus" };
export const posterYolu = (d) => new URL(`../assets/ev/${POSTER[d.home] ? `${POSTER[d.home]}${d.home === "cell" || d.home === "barrack" ? "" : `-${d.donem}`}` : d.home}.webp`, import.meta.url).href;

// ---- the place behind every inner screen, and the small pictures on the cards ----
const FON = { finance: "resmi", banks: "resmi", market: "carsi", emlak: "sokak", career: "is", education: "sinif", body: "hastane", city: "sokak", history: "durak", people: "kafe", relationships: "ev", home: "ev", inbox: "ev", esya: "carsi", kumar: "kafe", saat: "ev" };
const asset = (name) => new URL(`../assets/ev/${name}.webp`, import.meta.url).href;
export const fonYolu = (state, view) => { const yer = FON[view] || "ev"; return yer === "ev" ? posterYolu({ home: evTuru(state), donem: evDonemi(state) }) : asset(yer); };
const KART_YERI = { "body-care": "hastane", exercise: "sokak", friend: "kafe", "reconnect-mehmet": "kafe", "help-friend": "kafe", "lend-friend": "kafe", overtime: "is", "peer-shift": "is", "march-overtime": "is", "job-search": "sokak", "practice-skill": "is", "march-move": "sokak", "hatir-full": "dugun", "hatir-small": "dugun" };
export function kucukYol(state, kart) {
  const yer = KART_YERI[kart.id] || (kart.raf === "dosya" ? "resmi" : kart.raf === "risk" ? "sokak" : "ev");
  return yer === "ev" ? posterYolu({ home: evTuru(state), donem: evDonemi(state) }).replace("/ev/", "/ev/k-") : asset(`k-${yer}`);
}

let sadeKal = 0; // how much this device asked to leave out, kept for the visit
let kapPay = [0, 0, 0, 0], kap = null, resim = null, oda = null, durum = "yok", istek = null, bekleyen = [];
const dinleyen = new Set();
function kur() {
  kap = document.createElement("div"); kap.className = "oda-kap"; kap.dataset.sahne = "resim";
  resim = document.createElement("img"); resim.className = "oda-resim"; resim.alt = ""; resim.decoding = "async"; resim.draggable = false;
  kap.append(resim);
}
async function yukle() {
  if (durum !== "yok") return;
  const choice = zorla() || sahneTercihi();
  if (choice === "resim" || (choice !== "3b" && !hasGraphicsCard())) { durum = "resim"; return; }
  durum = "yukleniyor";
  try {
    await Promise.all(["900 40px Besley", "800 40px Archivo"].map((f) => document.fonts?.load(f).catch(() => {})));
    const { createOda } = await import(new URL("../oda/oda.js?v=10", import.meta.url).href);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    oda = await createOda({ host: kap, still, force: choice === "3b", quality: zorla() === "3b" ? "high" : "auto", onLost: () => { portreCizeni(null); oda?.destroy(); oda = null; durum = "resim"; kap.dataset.sahne = "resim"; haber(); }, onFrame: kare, sade: sadeKal, onSade: (n) => { sadeKal = n; } });
    oda.pay(...kapPay);
    if (istek) { oda.setState(istek); await oda.ilkKare; } // the still picture stays until the room can be drawn without a wait
    if (!oda) return;
    durum = "3b"; portreCizeni((look) => oda?.yuz(look) || "");
    oda.pause(!kap.isConnected);
    kap.dataset.sahne = "3b"; haber();
    for (const f of bekleyen.splice(0)) f();
  } catch (error) { durum = "resim"; kap.dataset.sahne = "resim"; kap.dataset.sorun = String(error?.message || error).slice(0, 160); oda?.destroy?.(); oda = null; }
}
const haber = () => { for (const f of dinleyen) f(); };
let kareIsi = null;
function kare() { kareIsi?.(); }

/** Puts the room into its frame on the page and brings it up to date. */
export function sahneBagla(frame, description, { onFrame = null, pay = [0, 0, 0, 0] } = {}) {
  if (typeof document === "undefined" || !document.createElement || !frame?.append) return null;
  if (!kap) kur();
  istek = description; kareIsi = onFrame;
  if (kap.parentElement !== frame) frame.prepend(kap);
  const src = posterYolu(description);
  if (resim.src !== src) resim.src = src;
  resim.style.setProperty("--gun", description.gun);
  kapPay = pay;
  if (oda) { oda.pause(false); oda.pay(...pay); oda.setState(description); oda.resize(); }
  else if (durum === "yok") { if ("requestIdleCallback" in window) requestIdleCallback(() => yukle(), { timeout: 900 }); else setTimeout(() => yukle(), 250); }
  return sahne;
}
export function sahneDurdur() { kareIsi = null; oda?.pause(true); if (kap?.isConnected) kap.remove(); }
/** Forgets the current room so the next draw follows a new choice. */
export function sahneYenile() { portreCizeni(null); oda?.destroy(); oda = null; durum = "yok"; if (kap) kap.dataset.sahne = "resim"; haber(); }
export const sahne = {
  get canli() { return Boolean(oda); }, get tur() { return durum; },
  oyna: (kind, id) => (oda && kind ? oda.play(kind, id) : Promise.resolve()), hafta: (sec) => (oda ? oda.hafta(sec) : Promise.resolve()),
  noktalar: () => (oda ? oda.anchors() : null), bas: (id) => oda?.headOf(id) || null, konus: (id, sec) => oda?.say(id, sec), bak: (key) => oda?.look(key), pay: (...p) => { kapPay = p; oda?.pay(...p); },
  dinle: (f) => { dinleyen.add(f); return () => dinleyen.delete(f); }, bilgi: () => oda?.info() || null,
};
