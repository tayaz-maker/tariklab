// Plays Racon Manager and lists what an English or Polish reader would still
// read in Turkish. Every screen, every paper and every job scene is opened.
//
//   node scripts/racon-dil/kontrol.mjs [weeks] [lives]     default 14 6
//
// Names of people, streets and crews stay Turkish in every language.
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { pathToFileURL } from "node:url";
import { loadGame } from "../racon-harness.mjs";
import { rows } from "./build.mjs";

const read = (p) => readFileSync(new URL(`../../public/${p}`, import.meta.url), "utf8");

const NAMES =
  "Kırık Avlu|Bakır Eşik|Çift Kandil|Kül Merdiven|Dilsiz Çatı|Son Kepenk|Demir Kapı|Uzak Terminal|Avlu|Eşik|" +
  "Hacılar|Dökmeciler|Bıçakçılar|Sazlar|Sessizler|Kartallar|Rız|Fazıl|İsmail|Rüstem|Müdür|Şevket|Bülent|" +
  "Şükrü|İlyas|Ergün|Yaşar|Sadık|Sadik|Kısa|Kör|Yağlı|Tırnak|Balık|Soğuk|Taş|Gölge|Çığırtkan|Gevşek|" +
  "Haliç|Eminönü|Şehzadebaşı|Rakı|Çemberlitaş|Yıldırım|Karagöz|Tarık|Üsküdar|rakı|" +
  // literary neighbours (content.js, the last six chains)
  "Bodrum Reis|Reis|Mesut|Muhsin Mosko|Mosko|Cengiz Basın|Cengiz|Efe Rokas|Efe|Rokas|Muin";
const NAME = new RegExp(`(?<!\\p{L})(?:${NAMES})\\p{Ll}*`, "gu");
const UPPER = new RegExp(`(?<!\\p{L})(?:${NAMES.toLocaleUpperCase("tr-TR")})`, "gu");
const TURKISH = { en: /[ğĞıİşŞ]/, pl: /[ğĞıİşŞçÇöÖüÜ]/ };
/** English words that no Polish sentence has: some texts reach a Polish page in English first. */
const ENGLISH = /\b(?:the|and|of|is|are|with|your|you|from|weeks?|this|that|each|until|nobody|there)\b/i;

/** A text without the names that may stay; Turkish letters left in it are a gap. */
export const stripNames = (s) => s.replace(/"\p{Lu}\p{Ll}+"/gu, "").replace(NAME, "").replace(UPPER, "");

function site(lang) {
  const w = { localStorage: { getItem: () => lang }, addEventListener() {}, dispatchEvent() {} };
  w.window = w;
  const cx = vm.createContext({ window: w, globalThis: w, localStorage: w.localStorage, console });
  for (const f of ["tlab-i18n", "deep-en", "deep-en-final"]) vm.runInContext(read(`i18n/${f}.js`), cx);
  return w.tlabI18n;
}

/** What the page shows for a text in this language: site dictionary first, then the Racon tables. */
export async function reader(lang) {
  const I = site(lang);
  if (lang === "en") {
    const w = { tlabI18n: { getLang: () => "tr" } };
    new Function("window", "document", "MutationObserver", "fetch", read("games/racon/dil.js"))(
      w,
      { body: null, addEventListener() {} },
      class {},
      () => null,
    );
    w.RaconDil.load(JSON.parse(read("games/racon/dil-en.json")));
    return { I, show: (t) => w.RaconDil.translate(t) ?? I.phrase(t) };
  }
  const w = { addEventListener() {} };
  const cx = vm.createContext({
    window: w,
    document: { currentScript: { getAttribute: () => "racon" }, addEventListener() {}, body: null, title: "" },
    localStorage: { getItem: () => "pl" },
    location: { pathname: "/games/racon/" },
    MutationObserver: class {},
    fetch: async () => ({ ok: true, json: async () => JSON.parse(read("i18n/pl/racon.json")) }),
    console,
  });
  vm.runInContext(read("i18n/pl-body.js"), cx);
  await w.tlabPlBody.ready();
  const pl = (t) => w.tlabPlBody.translate(t);
  return { I, show: (t) => pl(t) ?? pl(I.phrase(t)) ?? I.phrase(t) };
}

const ENTITY = { "&quot;": '"', "&#39;": "'", "&lt;": "<", "&gt;": ">", "&nbsp;": " ", "&amp;": "&" };
const plain = (s) => s.replace(/&(?:quot|#39|lt|gt|nbsp|amp);/g, (m) => ENTITY[m]);

function* pieces(html) {
  const clean = String(html || "").replace(/<svg[^>]*data-i18n-skip[\s\S]*?<\/svg>/g, "");
  for (const m of clean.matchAll(/\s(?:aria-label|title|placeholder|alt)="([^"]*)"/g)) yield plain(m[1]);
  for (const m of clean.matchAll(/>([^<]+)</g)) yield plain(m[1]);
}

const SCREENS =
  "olaylar takvim adamlar harita isler pazar emlak hayat emniyet husumet kasa siralama mahalleler ekip masa rehber arac kumar".split(" ");
const LIVES = [
  ["koy", "sessiz", "masa", "konus"],
  ["hapis", "ates", "pusu", "bas"],
  ["borc", "sikistir", "bolusme", "cekil"],
  ["koy", "cekil", "kapi", "bas"],
  ["borc", "sessiz", "kapi", "konus"],
  ["hapis", "sikistir", "masa", "bas"],
];
/** What this player does with each kind of paper; z is 0, 1 or 2. */
const ANSWER = {
  komiser: (z) => ["kom-zarf", "kom-sus", "kom-tehdit"][z],
  zam: (z) => (z ? "zam-kabul" : "zam-red"),
  izin: (z) => (z ? "izin-ver" : "izin-red"),
  lakap: () => "lakap-al",
  cay: () => "cay-dinle",
  dilekce: (z) => (z ? "dilekce-kabul" : "dilekce-red"),
  basin: (z) => ["basin-kisa", "basin-tehdit", "basin-yoksay"][z],
  tuyo: () => "kepenk-indir",
  aday: (z) => (z ? "aday-al" : "aday-pazarlik"),
  intikam: (z) => (z ? "intikam-pesine" : "intikam-birak"),
  "lakap-hirsiz": (z) => (z ? "lakap-hirsiz-izin" : "lakap-hirsiz-red"),
  hazirlik: () => "hazirlik",
};
const ERRANDS = [
  ["semt-ac", { id: "kuzey" }],
  ["semt-ac", { id: "esik" }],
  ["semt-git", { id: "kuzey" }],
  ["sehir-ac", {}],
  ["zarf", {}],
  ["avukat-tut", {}],
  ["kahve-turu", {}],
  ["kucuk-kasa", {}],
  ["gozdagi", {}],
  ["pazarlik", {}],
  ["adam-ara", {}],
  ["muhtar-destek", {}],
  ["front-sec", { id: "iftar" }],
  ["kose", {}],
  ["iyilik-tanistir", {}],
  ["iyilik-sozle", {}],
  ["iyilik-kesif", {}],
  ["okey", {}],
  ["at", { id: "at1" }],
];

/** One life, seen through one language: calls see(text, screen) for everything on screen. */
export function play(life, weeks, I, see) {
  const [origin, order, style, choice] = LIVES[life % LIVES.length];
  const g = loadGame();
  g.win.tlabI18n = I;
  g.win.__raconSeedSabit = 501 + life * 7919;
  const ev = g.ev;
  const list = (code) => JSON.parse(ev(`JSON.stringify(${code})`));
  const look = (screen) => {
    for (const html of [ev("screenHtml()"), ev("ustHtml()")]) for (const t of pieces(html)) see(t, screen);
    if (ev("UI.feedback")) see(ev("UI.feedback"), screen);
  };
  const part = (id) => g.document.getElementById(id);
  const frame = () => {
    // the phone shows its home screen or one of its apps, a different one every day
    const apps = list('["ana"].concat(TEL_APP)');
    ev(`UI.tel="${apps[(ev("S.week") * 7 + ev("S.day")) % apps.length]}";drawNav();drawTop();drawSide();drawTelefon();`);
    for (const id of ["nav", "top-meta", "side", "telefon"]) for (const t of pieces(part(id).innerHTML)) see(t, id);
    see(String(part("btn-ilerlet").textContent), "top-meta");
    ev("UI.tel=null");
  };
  const act = (code, p = {}) => {
    const no = ev(`actionReason(${JSON.stringify(code)},${JSON.stringify(p)})`);
    if (no) return see(no, "refusal"), false;
    ev(`act(${JSON.stringify(code)},${JSON.stringify(p)})`);
    return true;
  };
  ev('showMenu("origin");fillOrigin();');
  for (const t of pieces(part("origin-kartlar").innerHTML)) see(t, "origin");
  ev(`UI.pendingLakap="Kara";act("origin",{id:"${origin}"})`);
  for (const t of pieces(part("night-acts").innerHTML)) see(t, "first night");
  for (const id of ["night-lead", "night-body"]) see(String(part(id).textContent), "first night");
  ev(`act("night",{id:"${["kahve", "sokak", "konus", "dinle"][life % 4]}"});UI.fastJob=true;`);
  for (let day = 0; day < weeks * 7 && !ev("S.flags.oyunSonu"); day++) {
    for (const id of SCREENS) {
      ev(`S.screen="${id}";UI.manAcik=${day % 2 === 0};UI.showCmp=false;UI.streetId=S.streets[${day % 6}].id;UI.gazete=${day % 2 === 1};UI.inboxId="";UI.telSekme=["resmi","iyilik","gonul","ekip"][${day % 4}];`);
      look(id);
    }
    frame();
    for (const kind of ["koru", "yatirim", "cekil", "iliski"]) {
      ev(`S.screen="harita";UI.agKind="${kind}"`);
      look("harita");
    }
    ev("UI.agKind=null");
    const papers = list(
      '(S.inbox||[]).filter(function(x){return !x.kapali;}).map(function(x){return {id:x.id,kind:x.kind||"",order:!!x.siparis,choices:(x.choices||[]).map(function(c){return c.id;}),cal:x.calId||""};})',
    );
    for (const p of papers) {
      ev(`S.screen="olaylar";UI.gazete=false;UI.inboxId="${p.id}"`);
      look("paper");
      const z = (day + p.id.length + life) % 3;
      if (p.kind === "chain") {
        const cid = p.choices[z % p.choices.length];
        if (!act("chain-choice", { id: p.id, cid })) act("chain-choice", { id: p.id, cid: "bekle" });
      } else if (ANSWER[p.kind]) act(ANSWER[p.kind](z), { id: p.id, tip: ["kahve", "sokak", "talim"][z] });
      else if (p.order) act("siparis", { id: p.id });
      else if (!p.cal) act(z ? "paper-dosya" : "paper-agiz", { id: p.id });
    }
    for (const id of list("S.jobs.filter(function(j){return !jobReason(j);}).map(function(j){return j.id;})")) {
      ev(`act("sahne",{id:"${id}"})`);
      for (let k = 0; k < 24 && ev("UI.sahne&&!UI.jobDone"); k++) {
        look("job");
        ev(`act("job-emir",{id:jobBy(UI.jobId).okulBekliyor?"cekil":"${order}"})`);
      }
      if (ev("UI.jobDone")) {
        look("job summary");
        ev('act("job-tamam",{})');
      }
    }
    ev('S.jobs.filter(function(j){return j.phase!=="done"&&j.prepLeft===0&&jobReason(j);}).forEach(function(j){act("job-cancel",{id:j.id});})');
    const today = (strip) =>
      list(`S.calendar.filter(function(c){return c.strip==="${strip}"&&c.status==="bekler"&&c.week===S.week&&c.day===S.day;}).map(function(c){return c.id;})`);
    for (const id of today("randevu")) {
      if (day % 9 === 4) act("randevu-ertele", { id });
      else if (day % 11 !== 5 && act("randevu-git", { id, tarz: style }))
        for (let n = 0; n < 30 && ev("!!UI.rnd"); n++) {
          look("meeting");
          ev(`if(UI.rnd.bekle)act("rnd-karar",{k:"${choice}"});else rndTick();`);
        }
    }
    for (const id of today("yukumluluk")) if (day % 4) act("duty-go", { id });
    if (!ev("UI.sahne")) {
      ev("if(S.kasa<60000)cashChange(9000)");
      const each = (code, table, extra = {}) => {
        for (const id of list(`${table}.map(function(x){return x.id;})`)) if (act(code, { id, ...extra })) return;
      };
      each("tedavi", 'S.men.filter(function(m){return m.durum==="yarali";})');
      each("hire", "HIRE");
      each("ag", "S.streets", { kind: ["yatirim", "koru", "iliski", "cekil"][day % 4] });
      if (day % 6 === 2) each("estate", "EMLAK");
      if (day % 5 === 1) each("buy", "SHOP");
      ERRANDS.forEach(([code, p], i) => (day + i) % 5 === 0 && act(code, p));
      each(["tanik-korkut", "tanik-satinal", "tanik-uzaklastir"][day % 3], 'S.evidence.filter(function(e){return e.kind==="tanik";})');
      const free = list("S.men.filter(function(m){return availableMan(m);}).map(function(m){return m.id;})");
      if (free.length) {
        const street = list("S.streets.map(function(s){return s.id;})")[day % 6];
        const kind = list("IS_TUR")[day % 10];
        g.document.getElementById("job-street").value = street;
        g.document.getElementById("job-kind").value = kind;
        g.document.querySelectorAll = (q) => (q === "input[data-man]:checked" ? free.map((id) => ({ getAttribute: () => id })) : []);
        ev(`UI.planMen=null;UI.planKind="${kind}";UI.planStreet="${street}";act("planla",{})`);
        if (ev("UI.feedback")) see(ev("UI.feedback"), "refusal");
      }
      each("tut", 'S.streets.filter(function(s){return s.sahip==="bos";})');
      ev('act("ilerlet",{})');
      if (ev("!!UI.modal")) {
        see(ev("UI.modal.text"), "dialog");
        for (const label of list("UI.modal.buttons.map(function(b){return b.label;})")) see(label, "dialog");
        ev('act("threat-yes",{})');
      }
    }
  }
}

/** Turkish words the tables translate, found inside an answer: "Equipped: Eski tabanca". */
function turkishInside(lang) {
  const keys = rows().filter((r) => !/\{/.test(r.tr) && /^\p{L}[\p{L} ']{3,}$/u.test(r.tr) && r.tr !== r[lang]);
  const words = new Set(rows().map((r) => r[lang]).join(" ").split(/[^\p{L}']+/u));
  const known = new Map();
  for (const r of keys) if (r.tr.split(" ").some((w) => !words.has(w))) known.set(r.tr, true);
  const starts = new Map();
  for (const k of known.keys()) starts.set(k.split(" ")[0], [...(starts.get(k.split(" ")[0]) || []), k]);
  return (out) => {
    for (const m of out.matchAll(/\p{L}+/gu))
      for (const k of starts.get(m[0]) || []) if (out.startsWith(k, m.index) && !/^\p{L}/u.test(out.slice(m.index + k.length))) return k;
    return "";
  };
}

/** Texts that are still Turkish (or, on a Polish page, English), whole or in part, with their screen. */
export async function leftovers(lang, weeks = 14, lives = LIVES.length) {
  const { I, show } = await reader(lang);
  const inside = turkishInside(lang);
  const found = new Map();
  const seen = new Set();
  for (let life = 0; life < lives; life++)
    play(life, weeks, I, (raw, screen) => {
      const text = String(raw).replace(/\s+/g, " ").trim();
      if (!text || seen.has(text)) return;
      seen.add(text);
      const out = show(text);
      const bare = stripNames(out);
      if (TURKISH[lang].test(bare) || inside(bare) || (lang === "pl" && ENGLISH.test(bare))) found.set(text, { screen, out });
    });
  return { count: seen.size, found };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [weeks = 14, lives = LIVES.length] = process.argv.slice(2).map(Number);
  for (const lang of ["en", "pl"]) {
    const { count, found } = await leftovers(lang, weeks, lives);
    console.log(`${lang}: ${count} texts, ${found.size} without a translation`);
    for (const [text, { screen, out }] of found) console.log(`  [${screen}] ${text}${out === text ? "" : `\n      → ${out}`}`);
    if (found.size) process.exitCode = 1;
  }
}
