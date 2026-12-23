// Apartman · the page. Draws the screen for the current save, keeps the 3D map
// alive between redraws and turns clicks into the rules' actions.
import { HELP_SECTIONS } from "./help.js";
import { memoryLabel, managementLabel } from "./presentation.js";
import { createEstateMap } from "./map3d.js";
import { createTalkCache, factsFor, fallbackLine, requestLine } from "./ai-talk.js";
import {
  bindFrontMenu, bindSavePanel, bootGame, escapeHtml as h, frontMenu, helpSections, loc, savePanel, text as baseText,
} from "../next-wave/shared/runtime.js";
import * as motor from "./motor.js";
import { baslik, dil, L, para } from "./dil.js";
import { ikon, logo } from "./cizim.js";
import { yuz, yuzleriIsit } from "./yuzler.js";
import { KAT } from "./kisiler.js";
import { AD_SINIR, BINALAR, tabelaTemizle, tamAd } from "./isimler.js";
import { hava } from "./takvim.js";
import { IZ_AD } from "./izler.js";
import * as E from "./ekran.js";

const root = document.body;
const t = (tr, en) => managementLabel(tr, dil(), (value) => baseText(value, en));
const displayLabel = (value) => managementLabel(value, dil(), loc);
const sakinlik = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const dar = () => window.matchMedia?.("(max-width: 860px)").matches;

let view = "menu";
let pane = "queue";
let kurulum = { bina: null, ozel: "", neden: "kura", ad: "", tohum: 1 };
let siteScale = 2;
/** What is open on top of the desk. Never saved. */
const bosUi = () => ({ ekran: null, taslak: null, koltuk: null, butce: false, hepsi: false, hedef: [], turSon: null });
let ui = bosUi();
let sonAnahtar = "";
let kapaniyor = false;

// ---- the map ----------------------------------------------------------------------
// It lives across redraws: draw() rewrites the page's HTML, so the map's element
// (and its WebGL canvas) is created once and moved back into the fresh slot.
let estateMap = null;
let mapSession = null;
let demoState = null;
function harita() {
  estateMap ||= createEstateMap({
    t,
    label: (value, issue) => (issue ? baslik(issue) : E.SISTEM[SISTEM_ADI[value]] ? L(E.SISTEM[SISTEM_ADI[value]]) : displayLabel(value)),
    plan: (current) => courtyardSvg(current.building.parts),
    pinFace: (issue) => { const s = mapSession?.state; return s ? E.surat(s, E.meseleYuzleri(s, issue)[0]) : ""; },
    onResident: (id) => { if (mapSession?.state && !mapSession.state.runSummary) ac(`kapi:${id}`); },
    onFocusIssue: (id) => {
      if (!mapSession?.state?.issues?.some((issue) => issue.id === id && issue.status === "acik")) return;
      pane = "queue";
      mapSession.act(`focus:${id}`);
      root.querySelector('[data-pane="queue"] .dilekce.is-focus')?.scrollIntoView({ block: "nearest", behavior: sakinlik ? "auto" : "smooth" });
    },
  });
  return estateMap;
}
const SISTEM_ADI = { "Asansör": "asansor", "Çatı": "cati", "Su / Tesisat": "su", Elektrik: "elektrik", "Isıtma": "isitma", Temizlik: "temizlik", "Güvenlik": "guvenlik", Otopark: "otopark" };
function mountEstateMap(state, focus, open) {
  const slot = root.querySelector("[data-map-slot]");
  if (!slot) return;
  estateMap = harita();
  slot.replaceWith(estateMap.el);
  const serit = root.querySelector(dar() ? ".kunye .plaka" : ".kunye")?.getBoundingClientRect();
  const top = serit ? serit.bottom - estateMap.el.getBoundingClientRect().top : 0;
  estateMap.update(state, { focus: focus?.id || null, open, top });
}
/** Something a decision put up is news once: the camera goes over to look at it. */
let izDefteri = null;
function izHaberi(state, mesgul) {
  const izler = Object.entries(state.apt.iz || {}).map(([id, w]) => `${id}:${w}`);
  if (izDefteri?.tohum !== state.meta.seed) izDefteri = { tohum: state.meta.seed, gorulen: new Set(izler) };
  const yeni = izler.find((x) => !izDefteri.gorulen.has(x));
  if (!yeni || mesgul) return;
  izDefteri.gorulen.add(yeni);
  const id = yeni.split(":")[0];
  estateMap.show(id);
  const not = document.createElement("p");
  not.className = "iz-haber";
  not.setAttribute("role", "status");
  not.innerHTML = `${ikon("hedef")}<span><small>${h(L(["Kararın siteye işledi", "Your decision is on the map", "Twoja decyzja już stoi"]))}</small>${h(L(IZ_AD[id]))}</span>`;
  estateMap.el.querySelector(".iz-haber")?.remove();
  estateMap.el.append(not);
  setTimeout(() => not.remove(), 7000);
}
/** Night backdrop of the menu: the building you are about to inherit. */
function fon(bina, blok, gorunum) {
  const anahtar = `${bina}|${blok}`;
  if (demoState?.anahtar !== anahtar) {
    const s = motor.kur(motor.create("apartman"), { tohum: 20260 + blok, bina, blok });
    s.week = 9;
    s.apt.aksam = 2;
    demoState = { anahtar, s };
  }
  harita().backdrop({ hava: "acik", view: gorunum, spin: gorunum === "iso" ? 0.03 : 0 });
  mountEstateMap(demoState.s, null, []);
}

/** 2D fallback of the map, also a player option. */
function courtyardSvg(parts) {
  const c = (id) => Math.round(parts.find((item) => item.id === id)?.condition || 0);
  const renk = (n) => (n >= 60 ? "#8cc4a3" : n >= 45 ? "#dcb565" : "#e07d66");
  const kutu = (id, x, y, w, hh) => `<g><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="2" fill="#191613" stroke="${renk(c(id))}" stroke-width="1.6" ${c(id) < 45 ? 'stroke-dasharray="5 4"' : ""}/><text x="${x + w / 2}" y="${y + hh / 2 - 2}" text-anchor="middle" fill="#ece3d2" font-size="13" font-weight="600">${h(L(E.SISTEM[id]))}</text><text x="${x + w / 2}" y="${y + hh / 2 + 16}" text-anchor="middle" fill="${renk(c(id))}" font-size="15" font-weight="800">${c(id)}</text></g>`;
  return `<svg class="courtyard" viewBox="0 0 360 280" role="img" aria-label="${h(L(["Avlu planı", "Courtyard plan", "Plan dziedzińca"]))}"><rect width="360" height="280" fill="#100e0c"/>
    ${kutu("cati", 60, 14, 240, 42)}${kutu("asansor", 60, 64, 76, 96)}${kutu("su", 224, 64, 76, 96)}<rect x="144" y="64" width="72" height="96" rx="2" fill="#17382e" stroke="#7a5a26"/><circle cx="180" cy="112" r="14" fill="#cda25a"/>${kutu("temizlik", 12, 64, 40, 96).replace('font-size="13"', 'font-size="9"')}
    ${kutu("elektrik", 12, 172, 80, 44)}${kutu("isitma", 98, 172, 80, 44)}${kutu("guvenlik", 184, 172, 80, 44)}${kutu("otopark", 12, 224, 336, 44)}</svg>`;
}

// ---- intercom ------------------------------------------------------------------------
const talks = createTalkCache();
async function talkTo(session, residentId) {
  const state = session.state;
  const resident = state?.residents.find((item) => item.id === residentId);
  if (!resident || talks.get(state.week, resident.id)) return;
  const week = state.week;
  const lang = dil();
  const odak = motor.odakMesele(state);
  const issue = odak ? baslik(odak) : "";
  const memory = resident.memories?.length ? memoryLabel(resident.memories.at(-1), loc, t) : "";
  const fallback = fallbackLine(resident, { lang, week, issue });
  talks.set(week, resident.id, { status: "loading" });
  session.render();
  const result = await requestLine(factsFor(state, resident, { lang, issue, memory }), fallback);
  talks.set(week, resident.id, { status: "done", line: result.line, source: result.source });
  if (session.state && session.state.week === week && !session.state.runSummary) session.render();
}

// ---- menu and setup --------------------------------------------------------------------
const ustSerit = (ic = "") => `<header class="topbar global-chrome"><a href="/">${h(L(["← Oyunlar", "← Games", "← Gry"]))}</a><div class="topbar__tools"><span data-lang-host></span>${ic}</div></header>`;

function slotSummary(state) {
  const s = motor.normalize("apartman", state) || state;
  const bina = s.apt?.bina ? `${s.apt.bina} Apt. · ` : "";
  return `${bina}${L(["{n}. hafta", "week {n}", "tydzień {n}"]).replace("{n}", s.week)} · ${para(s.finance.cash)} · ${s.issues.filter((issue) => issue.status === "acik").length} ${L(["açık mesele", "open matters", "otwarte sprawy"])}`;
}

function menu(session) {
  const kayit = session.slotState();
  root.innerHTML = `<main class="game-root giris-ekrani"><div class="fon"><div data-map-slot></div></div>${ustSerit()}
    <section class="giris-ic"><div class="giris-logo">${logo()}<p>${h(L(["Bir yıl, on altı komşu, bir asansör.", "One year, sixteen neighbours, one lift.", "Jeden rok, szesnastu sąsiadów, jedna winda."]))}</p></div>${frontMenu(session, {
      kicker: L(["GECE NÖBETİ", "NIGHT WATCH", "NOCNA WARTA"]), title: "APARTMAN",
      pitch: L(["Kapı çal, söz ver, toplantıda el kaldırt. Pazar günü duvar gazetesi ne yaptığını herkese anlatır.", "Knock on doors, make promises, win the show of hands. On Sunday the wall newspaper tells everyone what you did.", "Pukaj do drzwi, obiecuj, wygrywaj głosowania. W niedzielę gazetka ścienna opowie wszystkim, co się działo."]),
      summary: slotSummary, help: HELP_SECTIONS,
    })}</section></main>`;
  bindFrontMenu(root, session, {
    onNew: () => {
      view = "setup";
      const z = new Uint32Array(1);
      crypto.getRandomValues(z);
      kurulum = { bina: BINALAR[z[0] % BINALAR.length], ozel: "", neden: "kura", ad: kurulum.ad, tohum: z[0] || 1 };
      session.render();
    },
  });
  fon(kayit?.apt?.bina || "Otuzbirler", kayit?.site?.blocks || 2, "bina");
}

const NEDEN_SEN = [
  { id: "kura", kim: "r9", ad: ["Kura sana çıktı", "You drew the short straw", "Padło na ciebie"], alt: ["Torbada tek isim vardı. Kimse sana kızgın değil, henüz.", "There was only one name in the bag. Nobody is angry with you. Yet.", "W worku było jedno nazwisko. Nikt się na ciebie nie gniewa. Jeszcze."] },
  { id: "kavga", kim: "r3", ad: ["Toplantıda sesini yükselttin", "You raised your voice", "Podniesiony głos na zebraniu"], alt: ["“Madem biliyorsun sen yönet” dediler. Elif'le Nuran arkanda, dosyaların daha etkili. Fatma'yla Hasan küs.", "“If you know so much, you run it.” Elif and Nuran back you and your files count for more. Fatma and Hasan are offended.", "„Skoro wiesz lepiej, to rządź.” Elif i Nuran są za tobą, teczki działają mocniej. Fatma i Hasan obrażeni."] },
  { id: "emekli", kim: "r0", ad: ["Emeklisin, vaktin var", "You're retired and have time", "Emerytura, czyli masz czas"], alt: ["Haftada dört akşam. Gençler sana “dinozor” diyor.", "Four evenings a week. The young ones call you a dinosaur.", "Cztery wieczory w tygodniu. Młodzi mówią na ciebie „dinozaur”."] },
];
function setup(session) {
  const ozel = kurulum.bina === null;
  const bina = ozel ? tabelaTemizle(kurulum.ozel) : kurulum.bina;
  root.innerHTML = `<main class="game-root giris-ekrani kurulum-ekrani"><div class="fon"><div data-map-slot></div></div>${ustSerit()}
    <section class="kurulum"><h1 class="gizli">APARTMAN</h1>
      <fieldset><legend>${h(L(["Tabelanı as", "Hang your sign", "Powieś szyld"]))}</legend><div class="tabelalar">${BINALAR.map((ad) => `<button type="button" class="tabela plaket" data-bina="${h(ad)}" aria-pressed="${!ozel && ad === kurulum.bina}"><b>${h(ad)}</b><i>Apt.</i></button>`).join("")}<label class="tabela plaket kendin ${ozel ? "secili" : ""}"><span class="gizli">${h(L(["Kendi tabelanı yaz", "Write your own sign", "Własny szyld"]))}</span><input id="bina-ozel" maxlength="${AD_SINIR}" autocomplete="off" spellcheck="false" enterkeyhint="done" placeholder="${h(L(["Kendin yaz", "Write your own", "Wpisz własny"]))}" value="${h(kurulum.ozel)}"><i>Apt.</i></label></div></fieldset>
      <fieldset><legend>${h(L(["Kaç blok?", "How many blocks?", "Ile bloków?"]))}</legend><div class="olcekler">${[2,4,10].map((n) => `<button type="button" data-scale="${n}" aria-pressed="${siteScale === n}"><b>${n} ${h(L(["blok", "blocks", n === 10 ? "bloków" : "bloki"]))}</b><small>${n * 16} ${h(L(["daire", "flats", "mieszkań"]))} · ${h(L(n === 2 ? ["sakin", "gentle", "spokojnie"] : n === 4 ? ["kalabalık", "crowded", "tłoczno"] : ["belalı", "brutal", "ostro"]))}</small></button>`).join("")}</div></fieldset>
      <fieldset><legend>${h(L(["Neden sen?", "Why you?", "Dlaczego ty?"]))}</legend><div class="nedenler">${NEDEN_SEN.map((x) => `<button type="button" data-neden="${x.id}" aria-pressed="${kurulum.neden === x.id}">${yuz(x.kim, x.id === "kavga" ? 0 : 3)}<span><b>${h(L(x.ad))}</b><small>${h(L(x.alt))}</small></span></button>`).join("")}</div></fieldset>
      <label class="yonetici-adi"><span>${h(L(["Kapıdaki isim (boş kalabilir)", "Name on your door (optional)", "Nazwisko na drzwiach (opcjonalnie)"]))}</span><input id="yonetici-adi" maxlength="18" autocomplete="off" spellcheck="false" value="${h(kurulum.ad)}"></label>
      <p class="oran"><b>${h(L(["Malik / kiracı dengesi", "Owners and tenants", "Właściciele i najemcy"]))}:</b> 9 / 5 · ${siteScale * 16} ${h(L(["daire", "flats", "mieszkań"]))}</p>
      <div class="kurulum-alt"><button type="button" id="cancel-setup">${h(L(["Vazgeç", "Cancel", "Anuluj"]))}</button><button type="button" id="confirm-start" class="primary ana">${h(L(["YÖNETİMİ DEVRAL", "TAKE OVER", "PRZEJMIJ ZARZĄD"]))}</button></div></section></main>`;
  root.querySelectorAll("[data-bina]").forEach((b) => b.addEventListener("click", () => { kurulum.bina = b.dataset.bina; session.render(); }));
  const alan = root.querySelector("#bina-ozel");
  alan.addEventListener("focus", () => { if (kurulum.bina !== null) { kurulum.bina = null; session.render(); root.querySelector("#bina-ozel").focus(); } });
  let bekle = 0;
  alan.addEventListener("input", () => { kurulum.ozel = alan.value; clearTimeout(bekle); bekle = setTimeout(() => fon(tabelaTemizle(kurulum.ozel), siteScale, siteScale === 2 ? "bina" : "iso"), 450); });
  root.querySelectorAll("[data-scale]").forEach((button) => button.addEventListener("click", () => { siteScale = Number(button.dataset.scale); session.render(); }));
  root.querySelectorAll("[data-neden]").forEach((b) => b.addEventListener("click", () => { kurulum.neden = b.dataset.neden; session.render(); }));
  root.querySelector("#yonetici-adi").addEventListener("input", (e) => { kurulum.ad = e.target.value; });
  root.querySelector("#cancel-setup").addEventListener("click", () => {
    session.cancelNew();
    view = "menu";
    session.render();
  });
  root.querySelector("#confirm-start").addEventListener("click", () => {
    ui = bosUi();
    pane = "queue";
    session.commitNew({ configure: (state) => {
      motor.kur(state, { tohum: kurulum.tohum, ad: kurulum.ad, neden: kurulum.neden, bina: kurulum.bina ?? kurulum.ozel, blok: siteScale });
      state.site = { ...state.site, blocks: siteScale, units: siteScale * 16 };
    } });
  });
  fon(bina, siteScale, siteScale === 2 ? "bina" : "iso");
}

// ---- the desk ------------------------------------------------------------------------------
function deskIssues(open, focus) {
  const ranked = open.slice().sort((a, b) => (b.severity || 1) - (a.severity || 1) || String(a.id).localeCompare(String(b.id)));
  const top = ui.hepsi ? ranked : ranked.slice(0, 3);
  if (focus && !top.some((issue) => issue.id === focus.id)) return [focus, ...top.slice(0, 2)];
  return top;
}

function eylemler(s) {
  const bitti = s.flags.meetingWeek === s.week;
  const turVar = s.apt.tur?.hafta === s.week;
  const { aksam, aksamMax } = s.apt;
  return `<footer class="eylem"><div class="aksamlar" role="img" aria-label="${aksam}/${aksamMax} ${h(L(["akşam", "evenings", "wieczory"]))}"><span>${Array.from({ length: aksamMax }, (_, i) => `<i class="${i < aksam ? "yanik" : ""}">${ikon("lamba")}</i>`).join("")}</span><small>${h(aksam ? L(["{n} akşamın var", "Evenings: {n}", "Wieczory: {n}"]).replace("{n}", aksam) : L(["Akşamlar bitti", "No evenings left", "Koniec wieczorów"]))}</small></div>
    <button type="button" id="gece-turu" ${(aksam <= 0 && !(turVar && !s.apt.tur.bitti)) || (turVar && s.apt.tur.bitti) ? "disabled" : ""}>${ikon("fener")}<span>${h(L(["Gece turu", "Night round", "Obchód"]))}</span></button>
    <button type="button" id="meeting" class="${bitti ? "" : "ana"}" ${bitti || !motor.acikMeseleler(s).length ? "disabled" : ""}>${ikon("el")}<span>${h(bitti ? L(["Toplandı", "Held", "Odbyte"]) : L(["Toplantı", "Meeting", "Zebranie"]))}</span></button>
    <button type="button" id="advance" class="${bitti ? "ana" : ""}">${ikon("lamba")}<span>${h(L(["Haftayı kapat", "Close the week", "Zamknij tydzień"]))}</span></button></footer>`;
}
const SEKME = [["queue", "pano", ["Pano", "Board", "Tablica"]], ["people", "zil", ["Kapılar", "Doors", "Drzwi"]], ["ledger", "defter", ["Defter", "Ledger", "Księga"]], ["group", "sohbet", ["Grup", "Chat", "Grupa"]]];

function acilanEkran(s) {
  if (s.apt.rapor && !s.apt.rapor.goruldu) return ["rapor", E.raporEkrani(s)];
  if (!ui.ekran) return ["", ""];
  if (ui.ekran === "toplanti") return ["toplanti", E.toplantiEkrani(s, ui)];
  if (ui.ekran === "yardim") return ["yardim", `<div class="perde yardim" role="dialog" aria-modal="true"><section class="yardim-ic help-body"><button type="button" class="kapat" data-kapat aria-label="${h(L(["Kapat", "Close", "Zamknij"]))}">${ikon("kapat")}</button><h2>${h(L(["Nasıl oynanır?", "How to play", "Jak grać?"]))}</h2>${helpSections(HELP_SECTIONS)}</section></div>`];
  if (ui.ekran.startsWith("kapi:")) return [ui.ekran, E.kapiEkrani(s, ui.ekran.slice(5), ui, talks.get(s.week, ui.ekran.slice(5)))];
  if (ui.ekran.startsWith("kapak:")) return [ui.ekran, E.arsivEkrani(s, ui.ekran.slice(6))];
  return ["", ""];
}

let cizilen = null;
function draw(session) {
  cizilen = session;
  mapSession = session;
  const state = session.state;
  if (!state) {
    document.body.classList.remove("estate-map-open", "tur-acik");
    root.dataset.ekran = view;
    sonAnahtar = "";
    return view === "setup" ? setup(session) : menu(session);
  }
  estateMap?.backdrop(null);
  // The year is over: the report card takes the whole page. The save panel stays
  // reachable, so an ended slot is never a dead end.
  if (state.apt.yilSon && (!state.apt.yilSon.goruldu || state.runSummary) && (!state.apt.rapor || state.apt.rapor.goruldu)) {
    document.body.classList.remove("estate-map-open", "tur-acik");
    root.dataset.ekran = "karne";
    root.innerHTML = `<main class="game-root karne-sayfasi">${ustSerit(savePanel(session))}${E.karneEkrani(state)}</main>`;
    bindSavePanel(root, session);
    ortakBagla(session);
    return;
  }
  const open = motor.acikMeseleler(state);
  const focus = open.find((issue) => issue.id === state.flags.focusIssue) || null;
  const turda = state.apt.tur?.hafta === state.week && !state.apt.tur.bitti;
  const [anahtar, perde] = turda ? ["tur", ""] : acilanEkran(state);
  const tam = `${state.week}|${pane}|${anahtar}`;
  const kaydir = Object.fromEntries([".panel-ic", ".toplanti-sag", ".perde", ".grup-akis"].map((q) => [q, root.querySelector(q)?.scrollTop || 0]));
  const odakli = odakIzi(document.activeElement);
  const onceki = sonAnahtar.split("|");
  root.dataset.ekran = "oyun";
  root.innerHTML = `<main class="game-root apt ${sonAnahtar === tam ? "" : "yeni"} ${turda ? "turda" : ""}" data-sekme="${pane}" data-hafta="${state.week}" data-hava="${hava(state.meta.seed, state.week)}" data-acik="${open.length}" data-borclu="${motor.borclular(state).length}" data-adlar="${h(state.residents.map((r) => E.ad(r.id)).join(","))}">
    ${ustSerit(`<button type="button" class="simge-dugme" id="yardim" aria-label="${h(L(["Nasıl oynanır?", "How to play", "Jak grać?"]))}">${ikon("yardim")}</button>${savePanel(session)}`)}
    <h1 class="gizli">${h(L(tamAd(state.apt.bina)))}</h1><section class="sahne" aria-label="${h(L(["Site", "The estate", "Osiedle"]))}"><div data-map-slot></div>${turda ? E.turPaneli(state, ui) : ""}</section>
    ${turda ? "" : E.kunye(state)}
    ${turda ? "" : `<section class="panel ${onceki[1] === pane ? "" : "sekme-yeni"}"><nav class="sekmeler" aria-label="${h(L(["Masa bölümleri", "Desk sections", "Sekcje biurka"]))}">${SEKME.map(([id, i, ad]) => `<button type="button" data-pane="${id}" aria-pressed="${pane === id}">${ikon(i)}<span>${h(L(ad))}</span>${id === "group" && state.apt.grupSoru && !state.apt.grupSoru.cevap ? "<i class=\"nokta\"></i>" : ""}${id === "queue" && state.activeEvent ? "<i class=\"nokta\"></i>" : ""}</button>`).join("")}</nav><div class="panel-ic" tabindex="0" role="region" aria-label="${h(L(SEKME.find((x) => x[0] === pane)[2]))}"><h2 class="gizli">${h(L(SEKME.find((x) => x[0] === pane)[2]))}</h2>${pane === "people" ? E.kapilar(state) : pane === "ledger" ? E.defter(state) : pane === "group" ? E.grup(state) : E.masa(state, ui, deskIssues(open, focus), open)}</div></section>
    ${eylemler(state)}`}
    <p class="notice gizli" aria-live="polite">${h(session.notice)}</p></main>${perde ? `<div class="perde-yuvasi ${onceki[2] === anahtar ? "" : "acilis"}">${perde}</div>` : ""}<div class="gece-perde" aria-hidden="true"></div>`;
  mountEstateMap(state, focus, open);
  for (const [q, y] of Object.entries(kaydir)) { const el = root.querySelector(q); if (el && (q === ".panel-ic" || q === ".grup-akis" ? onceki[1] === pane : onceki[2] === anahtar)) el.scrollTop = y; }
  if (perde && anahtar !== onceki[2]) { const g = root.querySelector(".gundem-sec"); const d = g?.querySelector('[aria-pressed="true"]'); if (d) g.scrollLeft = d.offsetLeft - (g.clientWidth - d.offsetWidth) / 2; }
  if (pane === "group" && onceki[1] !== pane) { const g = root.querySelector(".panel-ic"); if (g) g.scrollTop = g.scrollHeight; }
  sonAnahtar = tam;
  document.body.dataset.pane = pane;
  document.body.classList.toggle("tur-acik", turda);
  const main = root.querySelector("main.apt");
  if (perde) { main.inert = true; if (onceki[2] !== anahtar) root.querySelector(".perde .ana, .perde .kapat")?.focus({ preventScroll: true }); }
  if (!perde || onceki[2] === anahtar) odagaDon(odakli);
  estateMap.hold(Boolean(perde) && !anahtar.startsWith("kapi:"));
  estateMap.stairs(anahtar.startsWith("kapi:") ? KAT[anahtar.slice(5)] ?? 0 : -1);
  estateMap.tour(turda ? E.turSesListesi(state) : null, (id) => tur(session, `bak:${id}`));
  izHaberi(state, Boolean(perde) || turda);
  bindSavePanel(root, session);
  oyunBagla(session, state);
  ortakBagla(session);
}

/** Remember which control had the focus, so a redraw does not lose keyboard users. */
function odakIzi(el) {
  if (!el || el === document.body || !root.contains(el)) return null;
  if (el.id) return `#${CSS.escape(el.id)}`;
  const [k, v] = Object.entries(el.dataset || {})[0] || [];
  return k ? `${el.closest(".sekmeler") ? ".sekmeler " : ""}[data-${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}="${CSS.escape(v)}"]` : null;
}
const odagaDon = (q) => { if (q) root.querySelector(q)?.focus({ preventScroll: true }); };

/** A closed window hands the keyboard back to whatever opened it. */
let acan = null;
function ac(ekran) { if (!ui.ekran) acan = odakIzi(document.activeElement); ui.ekran = ekran; ui.koltuk = null; cizilen.render(); }
function kapat() { ui.ekran = null; ui.koltuk = null; ui.taslak = null; ui.butce = false; cizilen.render(); odagaDon(acan); acan = null; }
function raporKapat() { cizilen.act("rapor:kapat"); odagaDon(`.sekmeler [data-pane="${pane}"]`); }
function tur(session, is) {
  if (is === "devam") { ui.turSon = null; if (session.state.apt.tur.kalan <= 0) session.act("tur:bitir"); else session.render(); return; }
  if (is.startsWith("sec:")) ui.turSon = is.split(":")[1];
  else if (is.startsWith("bak:") || is === "bitir") ui.turSon = null;
  session.act(`tur:${is}`);
}

function haftayiKapat(session) {
  if (kapaniyor) return;
  const bitir = () => { ui = bosUi(); pane = "queue"; kapaniyor = false; session.act("advance"); };
  if (sakinlik) { bitir(); return; }
  // The stair light clicks off, floor by floor, and the week goes dark.
  kapaniyor = true;
  estateMap?.stairs(8);
  setTimeout(() => estateMap?.stairs(-1), 420);
  root.classList.add("kapaniyor");
  setTimeout(() => { root.classList.remove("kapaniyor"); bitir(); }, 1250);
}

const hepsi = (q, f) => root.querySelectorAll(q).forEach((el) => el.addEventListener("click", (e) => f(el, e)));
function oyunBagla(session, s) {
  hepsi(".sekmeler [data-pane], .kunye [data-pane]", (b) => { pane = b.dataset.pane; session.render(); });
  hepsi("[data-issue]", (b) => session.act(`focus:${b.dataset.issue}`));
  hepsi("[data-iz]", (b) => estateMap.show(b.dataset.iz, true));
  hepsi("[data-prepare]", (b) => session.act(`prepare:${b.dataset.prepare}`));
  hepsi("[data-acil]", (b) => session.act(`acil:${b.dataset.acil}`));
  hepsi("[data-event-choice]", (b) => session.act(`event-choice:${b.dataset.eventChoice}`));
  hepsi("[data-digerleri]", () => { ui.hepsi = !ui.hepsi; session.render(); });
  hepsi("[data-hedef]", (b) => { const id = b.dataset.hedef; ui.hedef = ui.hedef.includes(id) ? ui.hedef.filter((x) => x !== id) : [...ui.hedef, id].slice(-2); session.render(); });
  hepsi("#hedef-onay", () => { const secilen = ui.hedef; ui.hedef = []; session.act(`hedef:${secilen.join(",")}`); });
  hepsi("[data-kapi]", (b) => ac(`kapi:${b.dataset.kapi}`));
  hepsi("[data-is]", (b) => session.act(`kapi:${ui.ekran.slice(5)}:${b.dataset.is}`));
  hepsi("[data-talk]", (b) => talkTo(session, b.dataset.talk));
  hepsi("[data-kapak]", (b) => ac(`kapak:${b.dataset.kapak}`));
  hepsi("[data-grup]", (b) => session.act(`grup:${b.dataset.grup}`));
  hepsi("[data-tur]", (b) => tur(session, b.dataset.tur));
  hepsi("#gece-turu", () => { ui.turSon = null; session.act("tur:basla"); });
  hepsi("#yardim", () => ac("yardim"));
  root.querySelector("#meeting")?.addEventListener("click", () => { acan = "#meeting"; ui.ekran = "toplanti"; ui.butce = false; ui.taslak = null; if (!s.flags.focusIssue) { const ilk = motor.acikMeseleler(s).sort((a, b) => b.severity - a.severity)[0]; if (ilk) { session.act(`focus:${ilk.id}`); return; } } session.render(); });
  hepsi("[data-butce]", () => { acan = "[data-butce]"; ui.ekran = "toplanti"; ui.butce = true; ui.taslak = "raise-dues"; session.act("focus:"); });
  hepsi("[data-gundem]", (b) => { ui.taslak = null; ui.koltuk = null; ui.butce = b.dataset.gundem === "butce"; session.act(`focus:${ui.butce ? "" : b.dataset.gundem}`); });
  hepsi("[data-taslak]", (b) => { ui.taslak = b.dataset.taslak; session.render(); });
  hepsi("[data-koltuk]", (b) => { ui.koltuk = ui.koltuk === b.dataset.koltuk ? null : b.dataset.koltuk; session.render(); });
  hepsi("[data-ikna]", (b) => session.act(`ikna:${b.dataset.ikna}:${ui.koltuk}`));
  root.querySelectorAll("[data-proposal]").forEach((button) => button.addEventListener("click", () => { ui.koltuk = null; session.act(`proposal:${button.dataset.proposal}`); }));
  root.querySelector("#advance")?.addEventListener("click", () => haftayiKapat(session));
  hepsi("[data-rapor]", () => raporKapat());
}
function ortakBagla(session) {
  hepsi("[data-kapat]", () => kapat());
  hepsi(".perde", (el, e) => { if (e.target === el && !el.classList.contains("gazete-ekrani")) kapat(); });
  hepsi("[data-yil]", () => session.act("yil:devam"));
  hepsi("#yeni-oyun", () => { location.reload(); });
  hepsi("[data-paylas]", async (b) => { const { paylas } = await import("./paylas.js"); paylas(session.state, b.dataset.paylas, b.dataset.hafta ? Number(b.dataset.hafta) : null, b); });
}
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !cizilen?.state || document.body.matches(".estate-map-open, .estate-settings-open")) return;
  if (ui.koltuk) { ui.koltuk = null; cizilen.render(); } else if (ui.ekran) kapat(); else if (root.querySelector("#rapor-kapat")) raporKapat();
});

setTimeout(yuzleriIsit, 4000);
bootGame("apartman", draw, { safe: true, create: motor.create, normalize: motor.normalize, applyAction: motor.applyAction });
