// The worst realistic lives, looked at on every screen: run by bot.mjs. The street was drawn for "Deniz", with a few
// hundred lira and four friends. Here somebody with a forty-letter name owns half the district and owes for the other
// half; somebody called "J" has nothing at all; and somebody with a fox in their name has one of everything. The lives
// are changed through the world itself, never through the page: what breaks here can break for a player.
import assert from "node:assert/strict";
import { join } from "node:path";
import { SIZES, audit, unfoldGuide } from "./phone.mjs";
import { life } from "./road.mjs";
import { createWorld } from "../../src/games/social-engine/sim/create.ts";
import { step } from "../../src/games/social-engine/sim/engine.ts";
import { openShop, takeOn } from "../../src/games/social-engine/sim/work/shop.ts";
import { makeKid } from "../../src/games/social-engine/sim/family/child.ts";

export const COUNTERS = "canta sir huy kedi kopek kulup parti secim emek bina hal mutfak tamirat hobi hayat salon dovme program kutup kitap armagan suc pasaj atm banka kuyumcu ganyan tekel av kumar torbaci silah gece emlak ticaret ibadet nikah daire sahaf avukat karakol eczane saglik keten kahve hamam muhtar halisaha tramvay kiralik galeri benzin kaporta garaj bulusma masa kutu rehin tefeci sandik giyim mobilya terzi berber kose yer:selvi yer:kosk mulk:marti mulk:han saatci deniz sokhane amhane cicekci cesme agac amivar sikkale kangele motor gorus hane:kamil zula".split(" ");
export const PAGES = ["home", "mesaj", "rehber", "is", "banka", "arac", "grup", "esya", "tayfa", "elden", "bende", "ajanda", "okul", "dukkan", "mulk", "balkon", "kibrit"];
export const TABS = ["goals", "self", "skills", "stories", "bag", "life", "people", "log", "gazete", "raf"];

/** A shop with two hands in it, opened by the game's own rules; the worst of the three lives swells it afterwards. */
const SHOP = (() => {
  const w = createWorld(3, "Ada");
  while (w.tick < 20 * 60 * 28) step(w);
  w.player.fin.bank = 1e5;
  for (const n of w.npcs) n.rel.player = 60;
  openShop(w, "cinar", "bakkal");
  for (const id of ["elif", "cemo"]) takeOn(w, id, id === "elif");
  return w.player.shop;
})();
/** A houseful, with the longest names there are: every school and every course at its dearest, two of them in two houses. */
export const KIDS = [["Muhammed Emirhan", 0.4], ["Zeynep Sudenaz", 3.4], ["Ömer Asaf Efe", 8.4], ["Elif Naz", 13.4], ["Alparslan", 16.4]].map(([name, age], i) => ({
  ...makeKid(createWorld(3, "Ada"), 0, "elif", name), ago: Math.round(age * 365 * 1440), nese: 100, rel: 100, okul: 100, yuk: [100, 100], kimde: i > 2 ? "sira" : "", club: age > 7 ? "satranc" : age > 3.5 ? "resim" : "",
  school: age > 6 ? "ozel" : "", care: ["bakici", "kres", "etut", "etut", ""][i], next: 1e9, f: { gun: 0 },
}));
/** What each of the three has, written into the world. */
export const LIVES = {
  // everything there is, and as much of it as the rules allow
  dolu: (kids) => {
    const w = window.__se.world(),
      p = w.player;
    if (window.__se.minute() < 1440 * 300) w.tick += 1440 * 400 * 20; // more than a year in
    const m = window.__se.minute(),
      ids = w.npcs.map((n) => n.id),
      long = (n) => "Aylardır bundan arıyordum, inanmazsın; üst komşunun ablasının kaynı söyledi de öyle duydum. ".repeat(n).trim();
    p.name = "Aleksandra Wiśniewska-Kowalczyk Öztürkeş";
    p.money = 9876543210.99;
    Object.assign(p.fin, { bank: 12345678901.5, usd: 1234567.89, eur: 7654321.01, altin: 98765.4, sicil: 100 });
    p.fin.deposit = { kind: "mevduat", amount: 1234567890.12, rate: 11.25, since: m, until: m + 9000 };
    p.fin.bonds = Array.from({ length: 9 }, (_, i) => ({ amount: 1000000 * (i + 1), rate: 10.8, until: m + 90000 * (i + 1) }));
    for (const k of Object.keys(w.eco.stocks)) p.fin.stocks[k] = 123456;
    p.fin.loan = { principal: 40000, rate: 1.39, months: 36, paid: 1, instalment: 1234567.89, nextDue: m + 9000, missed: 2 };
    Object.assign(p.stats, { itibar: 100, taninirlik: 100, sosyallik: 100, nufuz: 100, maneviyat: 100, moral: 100, saglik: 100, guc: 100 });
    Object.assign(p.rpg, { level: 99, points: 42, xp: 9 });
    for (const k of Object.keys(p.rpg.attr)) p.rpg.attr[k] = 10;
    for (const id of ids) {
      p.met[id] = { n: 99, day: 0, facts: 3, small: 0, news: 0 };
      w.npcs.find((n) => n.id === id).rel.player = id.length % 3 ? 95 : -95;
    }
    p.phone.who = [...ids];
    p.phone.msgs = [];
    ids.slice(0, 40).forEach((id, i) => {
      for (let k = 0; k < 4; k++) p.phone.msgs.push({ id: p.phone.next++, from: id, m: m - 500 * i - k, text: k === 3 ? long(3) : "Neredesin?", kind: "bilgi" });
    });
    p.phone.msgs.push({ id: p.phone.next++, from: "muzeyyen", m, text: long(2), kind: "para", n: 1234567.89, until: m + 900, opts: [{ id: "ok", label: "Olur · ₺1.234.567,89 gönder" }, { id: "dogru", label: "Olur ama üstünde bir çizik var, onu da söyleyeyim" }, { id: "son", label: "Son ₺1.234.567,89" }, { id: "yok", label: "Olmaz" }] });
    p.phone.ious = ids.slice(0, 8).map((who, i) => ({ who, v: (i % 2 ? -1 : 1) * 1234567.89, due: m + 900 * i }));
    p.phone.offers = Array.from({ length: 6 }, (_, i) => ({ id: 6000 + i, kind: ["paket", "kurye", "nakliye", "vardiya", "gece", "kurye"][i], from: "is", what: "Üç çekmeceli ceviz komodin ile beş kutu kitap · Tepe Mobilya → Selvili Muhtarlığı", pay: 1234567, need: ["", "teker", "araba", "", "", "teker"][i], stops: [{ x: 30, y: 20, name: "Tepe Mobilya'nın arka kapısı" }, { x: 40, y: 20, name: "Selvili Muhtarlığı" }], at: 0, mins: 240, ...(i === 3 ? { start: m + 300 } : {}), until: m + 900, due: 0 }));
    Object.assign(p.law, { sabika: 12, heat: 100, racon: 100, arrests: 44, served: 1234, trial: m + 5000, lawyer: 2, sold: 999 });
    p.law.charges = "yankesici tezgah darp soygun harac gasp ticaret madde silah rusvet arac trafik kacak calinti".split(" ").map((k, i) => ({ k, m: m - i * 1000, proof: 0.9 }));
    for (const id of ids.slice(0, 12)) p.law.rackets[id] = m + 100;
    p.cars = ["scooter", "motor", "araba", "panelvan", "araba", "motor"].map((k, i) => ({ id: 70 + i, k, x: 20 + i * 3, y: 22, a: 0, v: 0, fuel: 1, cond: 100, col: i, how: ["own", "own", "own", "own", "stolen", "rent"][i], tax: m + 1000, until: m + 5000, lock: true, ...(i === 2 ? { sale: { ask: 1234567, since: m } } : {}), ...(i === 3 ? { towed: true } : {}) }));
    // everything on one, one with the master, one behind a door, one before each of the three places where there is something to do with it
    const all = ["jant", "yazilim", "egzoz", "yay", "cam", "ses", "neon", "plaka"];
    Object.assign(p.cars[2], { x: 66.8, y: 7.6, mod: all });
    Object.assign(p.cars[3], { towed: true, usta: { k: "tak:ses", until: m + 9000 } });
    Object.assign(p.cars[4], { towed: true, garaj: true, mod: all, iz: 1 });
    Object.assign(p.cars[0], { x: 84, y: 7.4 });
    p.garaj = { until: m + 30 * 1440 };
    // a table with everything on it, somebody who saw each thing, a drawer and a line
    p.isler = { plan: { k: "ambar", since: 0, facts: ["giris", "saat", "icerisi"], kit: ["yelek", "telsiz", "minibus"], hands: [], style: "kilik", seen: 9, worn: "", day: 0 }, now: null, sack: null, done: {}, last: -1e9, talk: null, news: null };
    p.law.charges = p.law.charges.map((c, i) => ({ ...c, who: ids[i], ...(i % 2 ? { sus: { how: ["rica", "borc", "korku", "yol"][(i >> 1) % 4], m, was: 0.9 } } : {}) }));
    p.law.hat = { since: 0, paid: m + 90000, said: 0, miss: 0 };
    // every charge with everything there is to it, a line with the judge, a scarf up to the eyes, and two of one's own inside
    p.law.charges = p.law.charges.map((c, i) => ({ ...c, saat: 199, iz: { yuz: 1, mont: "x", arac: 70, kam: ["banka2", "lokanta", "eczane", "pasaj"][i % 4], at: m + 1440 * (i % 5), ...(i % 3 ? { hal: 1 } : {}) } }));
    p.law.dilek = { m: p.law.charges[0].m, k: p.law.charges[0].k, tur: "arac", at: m + 9 * 1440 };
    p.inv.boyunluk = 1;
    p.law.maske = 1;
    // a tin that no longer shuts, everything one owns with Münir, a debt nobody pays off, and a full store with a van before it
    p.golge = {
      kirli: 1234567890.5, oran: 70, gecti: [[Math.floor(m / 1440) - 3, 1234567.89]], muf: m + 9000, cep: [-99, 0], boz: [-99, 0],
      rehin: ["Beş gram altın", "Çeyrek altın", "Yeniköy Panelvan 1.9 Turbo Dizel", "Dört kapılı gardırop", "Beyaz yakalı akvaryum"].map((name, i) => ({ id: i + 1, k: `esya:${i}`, name, sum: 1234567.89, since: 0, until: m + 1440 * i, ...(i ? {} : { late: m }) })),
      sabri: { left: 9876543.21, miss: 2, asked: 0, gel: m + 90000 },
      depo: { until: m + 9000, mal: { cay: 10, ayakkabi: 10, parfum: 10, telefon: 10 }, yol: { cay: 16 }, yuk: { telefon: 20 }, kiyi: null, sat: true },
    };
    // a name as long as it gets, all four chairs, a word each way, everybody's cousins, and a Thursday
    p.nizam = {
      unvan: 4, since: 0, rol: { sag: "baris", katip: "mahmut", sofor: "ferhat", gozcu: "erkan" }, lakap: { baris: "Kargo", mahmut: "Temiz İş", ferhat: "Baş Masa", kamil: "Üç Aşağı", erkan: "Hakem" }, rica: { next: 1e12, had: [] }, adam: { next: 1e12, had: {} }, son: [],
      husum: ["muzeyyen", "nurettin", "gulsum"].map((who, i) => ({ who, yon: i ? "aile" : "sen", next: 1e12, n: 1, hot: i === 2 })), masa: { by: "keten", m: m + 1200 }, soz: { keten: { k: "ittifak", until: m + 90000, yok: 1 }, bulut: { k: "sinir", until: m + 99000 } }, kirik: { keten: 1 },
      orgut: { by: "bulut", rung: 2, m: 0, guven: 100, n: 40, next: 1e12, had: [] }, temiz: { m0: 0, n: 7, next: 1e12, by: "", ch: 0 }, yan: null, f: {},
    };
    // all thirteen at once, everything they do to a body, everybody knows, and a sum at the back door that nobody could pay
    const them = ["alkol", "sigara", "esrar", "bonzai", "amfetamin", "buz", "kokain", "ekstazi", "ketamin", "eroin", "sakin", "kapsul", "kumar"],
      seven = Array.from({ length: 28 }, (_, i) => Math.floor(m / 1440) - i).reverse();
    for (const k of them) Object.assign(p.body.dep, { [k]: 99 });
    for (const k of them) Object.assign(p.body.last, { [k]: m - 2.5 * 1440 });
    p.huy = {
      k: Object.fromEntries(them.map((k, i) => [k, { n: 4321, since: 0, top: 99, days: i % 2 ? seven : [], birak: i % 4 === 0 ? m - 1234 * 1440 : 0, slip: -99 }])), istek: 99, kim: "eroin", next: 0, son: 1e9, had: {}, cevap: ["sadece", "hakettin", "berbat", "kontrol", "anlamaz", "cuma", "para", "batti", "uyku", "davet", "kimse", "hedef", "hissetme"], gece: 1234, en: 1234, rozet: [1, 7, 30, 90, 180],
      iz: Object.fromEntries(["karaciger", "kalp", "akciger", "bobrek", "dis", "kilo", "uyku", "mesane", "hafiza", "cokuntu"].map((k) => [k, { st: 1, known: true, since: 0 }])), suphe: {}, bilen: { es: 1, anne: 1, patron: 1, doktor: 1, muzeyyen: 1, nurettin: 1, gulsum: 1, okan: 1 }, yalan: {}, borc: { sum: 1234567.89, since: 0, asked: m }, tedavi: { k: "ilac", m, until: m + 90000, n: 3, miss: 1 },
      bu: { gun: -1, is: 0, adim: 0, yer: {} }, komsu: {}, f: { ilk: 1e12, kontrol: m + 9000 },
    };
    // a cat of eighteen, three rooms and one's own, eight people for tonight, a seal with three promises, and a shelf with no gap on it
    p.mah = {
      okus: {}, kedi: { id: w.cats[0].id, m: 0, yas: 6000, sev: 100, iyi: 3, ac: 100, kum: 100, mama: 0, tur: "ciger", oyun: 0, asi: 1, had: {}, next: 1e12 },
      kulup: Object.fromEntries(["kitap", "koro", "dernek"].map((id) => [id, { m: 0, n: 1234, kaci: 0, bag: 100, son: -1, had: [], basi: 1 }])), kur: { id: "sikayet", m: 0, uye: ["muzeyyen", "nurettin", "gulsum"], n: 1234, bag: 100, son: -1, had: [] },
      secim: null, muhur: { m: m - 1440, until: m + 1440 * 1700, oy: 100, soz: ["merdiven", "kurs", "hicbir"].map((id, i) => ({ id, due: Math.floor(m / 1440) + 120, emek: 12, st: i })), next: 1e12, had: [] },
      rozet: Object.fromEntries("balik kova duraklar birin kilit kepenk tanidik dost kediler namaz halay besik diploma terhis temiz30 temiz365 kar gece sir bakan kulup miyav muhur yanki usta temizel seyyah raf".split(" ").map((id) => [id, m])),
      parca: { plak: 255, kart: 255, cam: 255, para: 255 }, harita: 7, kiyi: 0, parti: { m: m + 600, sofra: "ismarlama", muzik: "liste", kim: ["muzeyyen", "nurettin", "gulsum", "hikmet", "sukran", "gulay", "hatice", "meltem"], k: 27, had: [], ses: 2, next: 0 },
      tarz: { m: m + 3000, tema: "dugun", kat: 1 }, hal: Object.fromEntries(w.npcs.map((n) => [n.id, Math.floor(m / 1440) * 16 + 15])), next: 0, f: { raf: 1, muhtar: 0, tarz: 9999, zarf: 9999, emek: 1234, belge: 3, meclis: 1, aidat: 11, bekci: 1, gurultu: Math.floor(m / 1440) },
      // and a dog of thirteen with a bowl it has had enough of; two Saturdays a week for years; a war with whoever is upstairs; a card one stamp short
      kopek: { id: "boncuk", m: 0, yas: 4700, sev: 100, iyi: 2, mama: 0, tur: "kemik", yuru: 0, asi: 1, had: {}, next: 1e12 }, besle: { tarcin: [1, 2, 3, 4, 5].map((i) => Math.floor(m / 1440) - i), komur: [1].map((i) => Math.floor(m / 1440) - i) },
      emek: { asevi: { n: 1234, son: -1, had: [], kaci: 0 }, okuma: { n: 1234, son: -1, had: [], kaci: 0 } }, ihale: { st: 9, m: 0, next: 0 },
      kart: { d: Math.floor(m / 1440), l: ["uc", "bank", "ara"], b: [0, 0, 0], ok: 0, muhur: 11, dolu: 1234, tam: 1234 }, yolda: [{ who: "muzeyyen", g: "kitap", m: m + 9000 }],
    };
    w.yapi = { lamba: [1, 0], kasis: [1, 0], mama: [1, 0], resim: [1, 0], bostan: [1, 0], bekci: [1, 0], kaldirim: [1, 0, 1] };
    // eight reasons at once for what is felt, three wishes with the longest names, three fears, ten things wanted of a life of which nine are done; every
    // recipe, five pots in the fridge and a plate in the hand; six things that have given up; an artist, a musician and a gardener whose walls are full
    p.duygu = { l: ["terfi", "derman", "oldu", "sinavvar", "saldirdilar", "yakinlik", "kesinti", "bosduvar"].map((why, i) => [["gurur", "gurur", "keder", "gergin", "korku", "ask", "ofke", "biktim"][i], why, 90 - i, m + 9000, "Müzeyyen Teyze"]), s: {}, k: "keder", m, g: 100, z: { karizma: -0.05, zihin: -0.03, irade: -0.03 }, o: 0.8, f: { laf: Math.floor(m / 1440), isgun: 30 } };
    p.heves = {
      amac: { id: "yanisici", m: 0, st: 3 }, bitti: ["kepenk", "sofra", "agabey", "alkis", "sakin", "deniz", "usta", "kitap", "masabasi"], l: [{ id: "bolluk", son: 99999, b: 0, n: 1234567 }, { id: "bulus", ad: "muzeyyen", son: 99999, b: 0, n: 3 }, { id: "tramvay", son: 99999, b: 0, n: 1 }],
      kork: { direksiyon: { g: 100, n: 2, d: 0, m: 0 }, kalabalik: { g: 100, n: 2, d: 0, m: 0 }, karanlik: { g: 100, n: 2, d: 0, m: 0 } }, n: 1234, huy: ["erkenci", "tokgoz", "pratik", "iyimser", "kulak", "hafiza", "gozupek", "keyif"], hak: 1, next: 1e12, f: { sor: 99999 },
    };
    p.mutfak = {
      lv: 5, xp: 1234, bil: "makarna menemen corba kisir pogaca dolma borek yahni fasulye pilaki hamsi asure tursu nohut turlu karniyarik tarhana helva sutlac mucver gozleme kek pizza manti".split(" "), n: {},
      dolap: [["karniyarik", 0.99, 9, 9000], ["tarhana", 0.9, 9, 9000], ["dolma", 0.5, 9, 9000], ["fasulye", 0.2, 9, -10], ["gozleme", 0.7, 9, 9000]].map(([id, q, n, x]) => ({ id, q, n, m: m + x })), tabak: { id: "karniyarik", q: 0.99, m: m + 900 }, geri: [], f: {},
    };
    p.hobi = {
      k: Object.fromEntries(["muzik", "resim", "tamir", "bahce"].map((id) => [id, { lv: 5, xp: 1234, m: 0, n: 0 }])), saksi: ["sardunya", "domates", "feslegen", "cilek"].map((id, i) => ({ id, m: i % 2 ? 0 : m, su: 0, kuru: 3 })),
      resim: Array.from({ length: 8 }, (_, i) => ({ d: Array.from({ length: 384 }, (_, k) => ((k * (i + 3)) % 24).toString(36)).join(""), ad: "Kıraathanenin önünde 23.59, ikinci deneme", q: 0.99, m, ...(i < 3 ? { as: true } : {}) })), sarki: ["Değirmen Yokuşu'nda bir akşamüstü", "Kangele Motoru kaçtı", "Yıldız Kıraathanesi türküsü"],
      kurs: { id: "tornavida", n: 5, next: m + 9000, kac: 2 }, f: { mik: m + 9000, sec: 0, cicek: 9, belge: 5, saat: 1234 },
    };
    // eight lines on one skin with the longest names, a torn shoulder and lessons left; a promise for the longest title there is with whoever has the
    // longest name, everything seen, two books long overdue, three parcels under an arm, and whatever everybody is glad of; the top of three ladders
    p.govde = {
      uye: m + 1234 * 1440, prog: "kosu", hoca: 4, gun: [1, 2, 3, 4, 5].map((k) => Math.floor(m / 1440) - k), n: 1234, kon: 100, agri: m + 900, sakat: m + 9 * 1440, k0: 60, sakal: [5, Math.floor(m / 1440)], tirnak: [5, Math.floor(m / 1440) + 9],
      dovme: [["soz", "sirt"], ["isim", "kol"], ["pusula", "kol"], ["bardak", "boyun"], ["isim", "bilek"]].map(([id, yer], i) => ({ id, yer, m: m - 90 * 1440, iyi: i % 2 ? m + 9 * 1440 : m - 1440, sil: i % 3, ...(id === "isim" ? { ad: "Muzaffer" } : {}), ...(id === "soz" ? { hata: 1 } : {}) })), f: { dSec: 0 },
    };
    p.gezi = {
      plan: { k: "tiyatro", id: "golge", m: m + 2 * 1440, who: "muzeyyen", st: "soz", adim: 0 }, gordu: Object.fromEntries(["kayinco", "mars", "tencere", "terlik", "koridor", "gicirti", "mektup"].map((k) => [k, 1])), kitap: [{ id: "mahalle", by: 1, n: 2 }, { id: "hukuk", by: 1, n: 1 }], okudu: ["sabir", "borc"],
      bilir: Object.fromEntries(["muzeyyen", "nurettin", "gulsum", "hikmet"].map((k) => [k, ["mutfak", "giyim", "oyun"]])), paket: ["baharat", "lamba", "battaniye"].map((id) => ({ id, m })), verdi: {}, f: { kart: 1, "gun:mars": Math.floor(m / 1440) - 3 },
    };
    p.ring = { basamak: 6, galip: 123, maglup: 45, bilek: ["nuri", "tuncay", "kamil", "tolga", "hasan", "kadir", "bayram"], nisan: 60, f: { saat: 1234 } };
    Object.assign(p.done, { dans: 1234, dansEn: 100 });
    // a city that looks, twelve things on the line, everybody's secret, somebody at the other end of a match, and a paper that has got it wrong
    p.un = {
      bakan: 1234567.8, top: 9876543.2, son: {}, olay: {}, once: {}, iste: {}, ind: { hatice: m + 9000, elden: m + 9000 }, yan: [], had: {}, next: 1e12, f: { id: 99, asDay: Math.floor(m / 1440), asN: 1, sonm: m, yanM: 0 },
      as: ["para", "dugun", "arac", "bebek", "diploma", "ev", "kavga", "gece", "temiz", "kedi", "batim", "kar"].map((k, i) => ({ id: i + 1, k, ton: i % 3, m: m - 1440 * i - 60, q: 1, n: 1234567, y: [["muzeyyen", 0, 2], ["feride", 2, 2], ["nurettin", 4, 0]], ...(i % 4 === 0 ? { r: 1 + (i % 8 ? 1 : 0) } : {}) })),
      sir: ["muzeyyen", "nurettin", "gulsum", "hikmet", "sukran", "gulay", "hatice", "meltem"].map((id, i) => ({ id, m: 0, st: i % 4 === 3 ? 1 : 2, ...(i % 3 === 0 ? { bilir: 1 } : {}), ...(i % 3 === 1 ? { dedi: m } : {}) })), ric: { muzeyyen: Math.floor(m / 1440) + 1, gulsum: Math.floor(m / 1440) + 9 },
      kibrit: { ad: "pencere kenarı", kim: 0, bu: "ece", m, st: 1, step: 1, iyi: 1, soz: [[2, "\"Kaptan mısın, pilot mu? İkisini de yazmışsın.\""]], had: {}, next: m },
      posta: { n: 1234, m: m - 1440, abone: true, al: 1234, ben: { id: "unlu", m, n: 1234567, yan: 1 }, tashih: "bütün malını bağışlamış", kose: m, oku: 1234 },
    };
    p.licence = { st: 3, at: 0 };
    p.house.box = ["tv", "kanepe", "akvaryum", "hali", "pikap", "bitki", "lamba"];
    p.house.orders = [{ k: "tv", m: m + 900 }, { k: "bitki", m: m + 900 }];
    p.house.items.push(...["saz", "boya", "saksi", "tezgahcik", "tv", "bilgisayar", "camasir", "pikap", "radyo", "dikis"].map((k, i) => ({ id: 950 + i, k, x: 8 + (i % 6), y: 4 + (i % 2) })));
    p.ev = { boz: [4, 5, 6, 7, 8, 9].map((i) => ({ id: 950 + i, k: p.house.items.find((q) => q.id === 950 + i).k, s: 1, m, x: [], ...(i === 9 ? { by: m + 900 } : {}) })), f: { fis: 955 } };
    const e = p.elden;
    Object.assign(e, { n: 12345, made: 987654321.5, stars: [5, 4, 5, 5] });
    e.ads = [["kamera", "muzeyyen", 1234565], ["camasir", "nurettin", 99995], ["dizustu", "songul", 1450], ["hali", "ilyas", 1400], ["tablo", "yildiz", 1250]].map(([k, who, ask], i) => ({ id: 7100 + i, k, who, ask, cond: 60, told: 70, flaw: true, why: 0, since: m, until: m + 900, bak: 0, paz: false }));
    e.items = [["gitar", { flaw: true }], ["buzdolabi", { deal: { who: "muzeyyen", price: 1234565, by: m + 1300, told: false } }], ["akordeon", { known: false }], ["seker", { hot: "nurettin" }], ["konsol", { ask: 1234565 }]].map(([k, x], i) => ({ id: 7200 + i, k, paid: 1234567, cond: 58, flaw: false, known: true, fixed: false, ask: 0, since: m, ...x }));
    p.crew.name = "Değirmenaltı Selvi Yokuşu Çocukları";
    p.crew.kasa = 987654321.5;
    p.crew.hands = "baris mahmut ferhat kamil erkan".split(" ").map((id, i) => ({ id, sadik: 90 - i * 20, ucret: 1234, job: ["nobet", "topla", "baski", "bos", "nobet"][i], turf: "carsi", since: 100, usta: 10, out: i === 3 ? m + 9000 : 0, why: i === 3 ? "icerde" : "", borc: i, goz: 60 }));
    p.crew.log = Array.from({ length: 30 }, (_, i) => ({ m: m - i * 700, text: `Değirmenaltı: ${long(1)}` }));
    for (const t of Object.keys(w.turf)) w.turf[t] = { who: "sen", grip: 100 };
    p.love = { ...p.love, who: "songul", stage: 4, huzur: 100, kids: kids.map(({ ago, ...k }) => ({ ...k, born: m - ago, f: { gun: 0, hasta: m + 9000 } })), exes: ["selin", "meltem"], nafaka: 1234567.89, expecting: m + 9000, es: { pay: 1234567, purse: 1234567.89, joint: true, secret: "borc", hints: 2, next: 1e9, f: {} }, plan: null };
    // a year meant for the two longest things there are, and a dozen before it
    p.yil = { y: 2017, since: 0, aims: ["komsu", "para"], from: { para: 1234567.89, komsu: 0 }, past: Array.from({ length: 12 }, (_, i) => ({ y: 2005 + i, aims: [["komsu", i % 2 === 0], ["beden", true]], from: 0, to: 1 })) };
    p.cal = { y: 2017, oruc: 2, ate: 0, tuttu: 29, seker: 1, bilet: 4, f: {} };
    // every paper there is on the table, two of them red and one with a seal on it; a card at its end, a nest, a gold day, a coin
    p.bills = {
      el: 999, su: 99, due: ["el", "su", "net", "el"].map((k, i) => ({ k, sum: 1234567.89, m: m - 90000, by: m + 900 * (i - 1), ...(i < 2 ? { late: true } : {}) })), cut: { el: m }, auto: false, net: "hizli", soz: m + 900000,
      uye: Object.fromEntries(["perde", "kulak", "bulut", "sandik"].map((k) => [k, { since: 0, next: m + 9000, used: 0, idle: 9 }])), gun: { who: ["muzeyyen", "sukran", "gulsum", "hacer", "nuri", "cansu", "cemil", "gulay", "songul"], k: 8, turn: 2, next: m + 9000, by: "muzeyyen", miss: 1 }, f: {},
    };
    Object.assign(p.fin, {
      card: { limit: 12345678.9, open: 1234567.89, owed: 9876543.21, min: 2962962.96, by: m + 9000, next: m + 19000, miss: 1, how: "hep", taksit: ["eşya", "tadilat", "düğün", "diş", "araç"].map((what, i) => ({ what, sum: 123456.78, left: 6 - i })), since: 0 },
      bes: { ay: 12345.67, mine: 1234567.89, state: 308641.97, fund: 9876543.21, since: m - 1440 * 300 }, coin: { n: 12345.678901, cold: 98765.432109, cost: 987654321.09 },
    });
    p.done.uyelik = 1234567.89;
    // everybody at home at once: a debt nobody forgets, a sock full of coins, two guests who stay, and a flatmate behind with the rent
    Object.assign(p.family, { ev: "dagilmis", town: "kastamonu", debt: 1234567.89, due: m - 90000, gold: 12345, next: 1e9, visit: { from: m - 900, until: m + 90000 } });
    for (const k of p.family.kin) Object.assign(k, { rel: 100, sag: 14, alive: true, age: 92 });
    p.ortak = { id: "ege", since: m - 90000, mood: 100, owed: 1234567.89, next: 1e9, f: { cik: m + 9000 } };
    p.biz = { kind: "sirket", since: m - 90000, cash: 123456789.5, month: -98765432.1, red: 2, total: -987654321 };
    // every deed on the map: people in most of them, who owe, sue and ring; one on the board, one with workmen, one of one's own
    const deeds = { daire1: "Martı Apartmanı · 1+1", daire2: "Fener Apartmanı · 2+1", daire3: "Poyraz Apartmanı · 3+1", otuzbirler: "Otuzbirler Apartmanı · 1+1", gotalti: "Götaltı Apartmanı · bodrum", domalan: "Domalan Apartmanı · 2+1", daliyarak: "Dalıyarak Apartmanı · 2+1", dolluk: "Döllük Apartmanı · 3+1", yarakli: "Yaraklı Apartmanı · 2+1", yarakalti: "Yarakaltı Apartmanı · 2+1", "dk-selvi": "Dükkân · Selvi Yokuşu'nun başındaki boş dükkân", "dk-cinar": "Dükkân · Çınaraltı'nın karşısındaki dükkân", ofis: "Yokuş Han · üçüncü katta ofis", arsa: "Şile'de arsa" },
      faults = ["cati", "priz", "musluk"].map((k) => ({ k, m: m - 90000 }));
    p.props = Object.entries(deeds).map(([id, label], i) => ({
      id, label, kind: id === "arsa" ? "arsa" : id === "ofis" ? "ofis" : id.startsWith("dk-") ? "dukkan" : "daire", base: 6900000, paid: 12345678, cond: 20 + ((i * 17) % 80), let: false, faults: i % 2 && id !== "arsa" ? structuredClone(faults) : [], done: i % 3 ? {} : { duvar: 1, zemin: 1, mutfak: 1, banyo: 1, cam: 1 },
      ...(id === "arsa" ? {} : id === "gotalti" ? { ask: 130, offers: ["cihangir", "berkay", "rifat", "haydar"] } : id === "daire2" ? { work: { k: "banyo", arg: "", from: m, until: m + 9000 } } : id === "daire3" ? {} : { let: true, tenant: { id: ["berna", "rana", "berkay", "cihangir"][i % 4], rent: 1234560, since: m - 1440 * 390, dep: 1234567.89, mood: (i * 31) % 100, owed: i % 3 ? 9876543.21 : 0, f: { an: m + 1e6, ihtar: 9, ...(i % 4 === 1 ? { dava: m + 90000 } : {}), ...(i % 4 === 2 ? { out: m + 90000 } : {}) } } }),
    }));
    p.house.faults = structuredClone(faults);
    p.house.dirt = 100;
    p.house.call = { k: "yemek", what: "lahmacun", who: "baris", at: m + 1e5 };
    Object.assign(p.free, { ad: 100, on: ["ders", "tasarim", "yazilim", "dikis", "tamir"], next: 99, list: ["ders", "tasarim", "yazilim", "dikis", "tamir"].map((craft, i) => ({ id: 60 + i, craft, who: ids[i * 3], what: i % 3, pay: 1234567, need: 5400, done: [0, 60, 5400, 2700, 5340][i], due: m + (i % 2 ? -1440 : 9000), st: i ? 1 : 0, polish: i % 3, back: i % 2 })) });
    for (const k of ["errand", "gig", "rent", "met", "fishSold", "meals", "treat", "wish", "guest", "elden", "tram", "cooked", "raidWon", "bets"]) p.done[k] = 12345;
    p.done.gambleNet = -987654321.5;
    p.career.job = { post: "cagri", rung: 1, m: m - 90000, up: m - 9000, trial: 0, note: 100, off: false, pay: 1234567.89, day: 0, in: 0, miss: 0, worked: 31, since: 100, leave: 26, away: 0, mate: 60 };
    p.career.days = 7300;
    Object.assign(p.bio, { sex: "e", age: 23 });
    Object.assign(p.service, { st: "cagri", due: m + 1440 * 20, put: 0 });
    Object.assign(p.school, { level: 2, docs: ["lise", "teknik", "saglik", "ticaret", "usta", "kamu"], left: { uni: 6 } });
    p.school.at = { id: "uni2", term: 7, since: m - 1440 * 40, steps: 99, exam: m + 1440 * 80 + 37, again: 1, paid: 0, frozen: m - 1440 * 30, day: 0, read: -1, marks: [100, 100, 88, 100, 100], burs: false, pals: ids.slice(0, 2) };
    p.pets = 99999;
    // three before them, and half the street somebody else by now
    w.nesil = [["Aleksandra Wiśniewska-Kowalczyk Öztürkeş", 98765432.1], ["Bo", -1234567.8], ["Muhammed Emirhan Abdurrahman", 0]].map(([name, left], i) => ({ name, sex: "k", look: p.look, born: -(3 - i) * 31 * 525600, died: i < 2 ? -(2 - i) * 20 * 525600 : 0, how: "", left, job: "Rüzgâr Çağrı Merkezi", mate: "", kids: ["Bo"], town: "van" }));
    for (const n of w.npcs.slice(0, 20)) Object.assign(n, { gen: 3, name: "Abdurrahman Rüzgâroğlu", kin: "yeğeni", age: 98 });
    // a hundred years old, with everything a body can have and none of it looked after
    p.care = { ills: ["nefes", "tansiyon", "kalp", "seker"].map((k) => ({ k, st: 3, known: true, pill: false, since: 0, seen: m - 200 * 1440 })), teeth: 1, talk: { n: 7, next: m + 9000, miss: 2 }, floor: 24, check: m, next: 1e9, legs: 0.6, night: 60, f: { muayene: Math.floor(m / 1440), koltuk: Math.floor(m / 1440) } };
    // a watch that has seen all of it, four things the body says at once, and four names in an envelope
    p.saat = {
      k: "usta", kayis: "limon", yer: "bilek", sarj: 100, gece: true, d: Math.floor(m / 1440), hi: 219, adim: 123456, kal: 9876, aktif: 1439, uyku: [1439, 0, 59, 600, 601, 1, 720], gecen: 0, efor: 1, su: 0, nefes: 9999, x: p.x, y: p.y,
      ant: { m: m - 1439, adim: 0, sum: 1e6, n: 1439, zon: 1439 }, log: Array.from({ length: 30 }, (_, i) => ({ m: m - i * 60, text: `Ritim düzensiz görünüyor. Doktora görün. ${long(1)}` })), cekmece: ["bant", "kosu", "usta", "bant"], f: {},
    };
    p.omur = {
      kilo: 58.8, a: { s: 1, i: 1, u: 1, y: 1, m: 1, h: 0, c: 1, d: 1 }, f: { koru: 1e9 }, ihmal: ["kalp", "tefeci", "soba", "kanser", "felc", "kask"].map((k, i) => ({ k, m: m - i * 9000 })),
      acik: [["kanser", "tedavi"], ["kalp", "isaret"], ["tefeci", "isaret"], ["felc", "gec"]].map(([k, adim], i) => ({ k, m0: m - 90000, at: m + 90000 + i, n: 1, left: 0.4, adim })),
    };
    p.bulas = ["belso", "klamidya", "frengi", "ucuk"].map((k) => ({ k, gun: Math.floor(m / 1440) - 200, bas: 0, ad: 1, es: m - 9000 }));
    p.done.tahlil = m - 90;
    p.fish = 8;
    p.coal = 750;
    p.rent.owed = 123456.78;
    p.hunger = 97;
    p.energy = 3;
    w.feed = Array.from({ length: 60 }, (_, i) => ({ m: m - i * 50, text: `${p.name}, Müzeyyen Teyze'nin dükkânının önündeki karı kürüyor; ${long(1)}` }));
  },
  // one letter, not a lira, not a friend, not a word on the telephone
  bos: () => {
    const w = window.__se.world(),
      p = w.player;
    p.name = "J";
    p.money = 0;
    Object.assign(p.fin, { bank: 0 });
    for (const k of Object.keys(p.stats)) p.stats[k] = k === "saglik" ? 12 : 0;
    p.hunger = 100;
    p.energy = 0;
    p.met = {};
    Object.assign(p.phone, { who: [], msgs: [], offers: [], ious: [], meets: [], plan: 0, gig: null });
    p.elden.ads = [];
    p.elden.items = [];
    p.cars = [];
    delete p.garaj;
    delete p.isler;
    delete p.golge;
    delete p.nizam;
    delete p.huy;
    delete p.mah;
    delete p.un;
    p.body.dep = {};
    delete p.kogus;
    delete p.law.hat;
    p.inv = {};
    delete p.yil;
    delete p.cal;
    p.bills = { el: 0, su: 0, due: [], cut: { el: 0, su: 0, net: 0 }, auto: true, net: "", soz: 0, uye: {}, gun: null, f: {} };
    Object.assign(p.fin, { card: null, bes: null, sicil: 0 });
    delete p.fin.coin;
    p.love.plan = null;
    p.ortak = null;
    Object.assign(p.family, { debt: 0, gold: 0, visit: null, next: 1e9 });
    for (const k of p.family.kin) Object.assign(k, { rel: 0, sag: 14, alive: k.id === "kardes" });
    p.done = { adim: 1 };
    Object.assign(p.career, { job: null, at: null, seek: null, exp: {}, days: 0, past: [] });
    Object.assign(p.school, { level: 0, docs: [], at: null, left: {} });
    p.service.st = "muaf";
    p.rpg.perks = [];
    p.rpg.traits = [];
    p.story = {};
    delete p.care;
    delete p.omur;
    delete p.bulas;
    p.saat = { k: "", kayis: "siyah", yer: "ev", sarj: 0, gece: false, d: 0, hi: 0, adim: 0, kal: 0, aktif: 0, uyku: [], gecen: 0, efor: 0, su: 0, nefes: 0, x: 0, y: 0, log: [], cekmece: [], f: {} };
    w.feed = [];
    for (const n of w.npcs) n.rel.player = 0;
  },
  // exactly one of everything, a fox, and a debt
  bir: () => {
    const w = window.__se.world(),
      p = w.player,
      m = window.__se.minute();
    p.name = "🦊 Fox";
    p.money = 1;
    p.fin.bank = 0.01;
    p.fin.icra = { debt: 1234567.89, since: m - 1440, stage: 2 };
    p.bills = { el: 1, su: 1, due: [{ k: "su", sum: 0.01, m, by: m + 61 }], cut: {}, auto: true, net: "ev", soz: m + 61, uye: { bulut: { since: m, next: m + 61, used: 1, idle: 0 } }, gun: { who: ["muzeyyen"], k: 0, turn: 0, next: m + 61, by: "muzeyyen", miss: 0 }, f: {} };
    Object.assign(p.fin, { card: { limit: 1, open: 0.01, owed: 0.01, min: 0.01, by: m + 61, next: m + 62, miss: 2, how: "yok", taksit: [{ what: "eşya", sum: 0.01, left: 1 }], since: m, shut: true }, bes: { ay: 0, mine: 0.01, state: 0, fund: 0.01, since: m, geri: m + 61 }, coin: { n: 0.00001, cold: 0, cost: 0.01 } });
    p.met = { nuri: { n: 1, day: 0, facts: 1, small: 0, news: 0 } };
    w.npcs.find((n) => n.id === "nuri").rel.player = 25;
    Object.assign(p.phone, { who: ["nuri"], msgs: [{ id: 1, from: "nuri", m, text: "?", kind: "bilgi" }], next: 2, offers: [], ious: [{ who: "nuri", v: -1, due: m + 60 }] });
    Object.assign(p.law, { sabika: 1, arrests: 1, served: 1, heat: 1, charges: [{ k: "tezgah", m, proof: 0.05 }] });
    p.done = { adim: 1, errand: 1, gig: 1, rent: 1, met: 1, elden: 1, wish: 1, guest: 1 };
    Object.assign(p.elden, { n: 1, made: 1, stars: [1], ads: [{ id: 7100, k: "radyo", who: "nuri", ask: 5, cond: 30, told: 31, flaw: true, why: 0, since: m, until: m + 61, bak: 0, paz: false }], items: [{ id: 7200, k: "radyo", paid: 1, cond: 8, flaw: true, known: true, fixed: false, ask: 0, since: m }] });
    p.crew.hands = [{ id: "baris", sadik: 1, ucret: 1, job: "nobet", turf: "carsi", since: 1, usta: 0, out: 0, why: "", borc: 1, goz: 0 }];
    p.cars = [{ id: 70, k: "scooter", x: 30.5, y: 22, a: 0, v: 0, fuel: 0, cond: 1, col: 0, how: "own", tax: 0 }];
    p.career.seek = { post: "eczane", m: m + 61, ref: "nuri" };
    Object.assign(p.bio, { sex: "e", age: 21 });
    Object.assign(p.service, { st: "sevk", due: m + 61, put: 1 });
    p.school.docs = ["lise"];
    p.school.at = { id: "aof", term: 0, since: m - 1440, steps: 1, exam: m + 1440, again: 0, paid: 1e9, frozen: 0, day: 0, read: -1, marks: [1], burs: true, pals: ["nuri"] };
    p.body.dep = { sigara: 5 };
    p.huy = { k: { sigara: { n: 1, since: m, top: 5, days: [Math.floor(m / 1440)], birak: m - 1440, slip: -99 } }, istek: 1, kim: "", next: 0, son: 1e9, had: {}, cevap: ["para"], gece: 1, en: 1, rozet: [1], iz: { uyku: { st: 0.1, known: true, since: m } }, suphe: {}, bilen: { nuri: m }, yalan: {}, borc: { sum: 1, since: m, asked: 0 }, tedavi: { k: "randevu", m, until: m + 61, n: 0, miss: 0 }, bu: { gun: -1, is: 0, adim: 0, yer: {} }, komsu: {}, f: { ilk: 1e12 } };
    // one evening with one cat, one visit to one room, one vote, one of everything on the shelf
    p.mah = {
      okus: { [w.cats[1].id]: [Math.floor(m / 1440)] }, kedi: null, kulup: { olta: { m: 0, n: 1, kaci: 1, bag: 1, son: -1, had: [] } }, kur: null, secim: { y: 2019, st: 1, ben: "", soz: [], oy: 0, rakip: "necdet", had: [], next: 0 }, muhur: null,
      rozet: { balik: m }, parca: { plak: 1, kart: 1, cam: 1, para: 1 }, harita: 1, kiyi: 0, parti: null, tarz: null, hal: {}, next: 0, f: { raf: 1, tarz: 9999, zarf: 9999 },
      kopek: null, besle: { komur: [Math.floor(m / 1440)] }, emek: { kiyi: { n: 1, son: -1, had: ["sise"], kaci: 1 } }, kart: { d: Math.floor(m / 1440), l: ["kedi", "cay", "laf"], b: [99, 99, 0], ok: 1, muhur: 1, dolu: 0, tam: 0 },
    };
    w.yapi = { lamba: [0, 0] };
    p.duygu = { l: [["huzur", "nefeste", 20, m + 1]], s: {}, k: "huzur", m, g: 1, z: { irade: 0.01 }, o: 1, f: { laf: Math.floor(m / 1440), isgun: 0 } };
    p.heves = { amac: null, bitti: [], l: [{ id: "cay", son: Math.floor(m / 1440), b: 0, n: 1 }], kork: { ates: { g: 8, n: 0, d: -1, m } }, n: 1, huy: [], hak: 0, next: 1e12, f: { sor: 99999 } };
    p.mutfak = { lv: 0, xp: 1, bil: ["makarna"], n: {}, dolap: [{ id: "makarna", q: 0.01, n: 1, m: m + 1 }], tabak: null, geri: [], f: {} };
    p.ev = { boz: [], f: {} };
    p.govde = { uye: m + 1, prog: "esnek", hoca: 1, gun: [Math.floor(m / 1440) - 1], n: 1, kon: 1, agri: 0, sakat: m + 1, k0: 60, sakal: [1, Math.floor(m / 1440)], tirnak: null, dovme: [{ id: "cizgi", yer: "bilek", m, iyi: m + 1 }], f: {} };
    p.gezi = { plan: { k: "sinema", id: "sogan", m: m + 61, who: "", st: "soz", adim: 0 }, gordu: { sogan: -1 }, kitap: [{ id: "sabir", by: Math.floor(m / 1440), n: 0 }], okudu: [], bilir: { nuri: ["ev"] }, paket: [{ id: "atki", m }], verdi: {}, f: { kart: 1 } };
    p.ring = { basamak: 1, galip: 1, maglup: 1, bilek: [], nisan: 1, f: {} };
    p.hobi = { k: { muzik: { lv: 0, xp: 1, m, n: 0 } }, saksi: [null, null, null, null], resim: [{ d: "0".repeat(384), ad: "Çay", q: 0.01, m }], sarki: ["O"], kurs: null, f: { cicek: 1 } };
    p.un = {
      bakan: 1, top: 1, as: [{ id: 1, k: "cay", ton: 0, m: m - 1440, q: 0, n: 1, y: [["cemal", 6, 0]] }], son: {}, olay: {}, once: {}, sir: [{ id: "nuri", m, st: 1 }], iste: {}, ric: {}, ind: {}, yan: [], had: {}, next: 1e12, f: { id: 1, sonm: m },
      kibrit: { ad: "limonlu", kim: 2, bu: "", m, st: 0, step: 0, iyi: 0, soz: [], had: {}, next: m + 61 }, posta: { n: 1, m: m - 1440, al: 0, ben: null, kose: 0, oku: 0 },
    };
    p.fish = 1;
    p.coal = 1;
    p.care = { ills: [{ k: "diz", st: 0.1, known: true, pill: true, since: 0, seen: m }], teeth: 60, talk: null, floor: 1, check: 0, next: 1e9, f: {} };
    p.saat = { k: "bant", kayis: "siyah", yer: "bilek", sarj: 1, gece: false, d: Math.floor(m / 1440), hi: 1, adim: 1, kal: 1, aktif: 1, uyku: [1], gecen: 0, efor: 0, su: 1, nefes: m, x: p.x, y: p.y, log: [{ m, text: "1" }], cekmece: ["bant"], f: {} };
    p.bulas = [{ k: "ucuk", gun: Math.floor(m / 1440), bas: 1, ad: 1 }];
    p.rent.owed = 1;
    w.feed = [{ m, text: "Vapur yanaştı." }];
  },
};

/** What can be read on the page that nobody wrote: a value that is not there, a sum with two signs, letters cut in half. */
export const misread = () => {
  const bad = [],
    seen = (e) => {
      const r = e.getBoundingClientRect(),
        s = getComputedStyle(e);
      return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && Number(s.opacity) > 0;
    },
    walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const e = n.parentElement,
      t = n.data.trim();
    if (!t || !e || !seen(e) || /^(SCRIPT|STYLE)$/.test(e.tagName)) continue;
    if (/\b(undefined|NaN|null|Infinity|true|false)\b|\[object|₺-|−₺?-|--/.test(t)) bad.push(`“${t.slice(0, 60)}” is not something to read`);
    if (/(^|\s)[1Bb]ir? gün(ler)\b/.test(t)) bad.push(`“${t.slice(0, 60)}”`);
    // cut off without saying so: the box hides what does not fit and shows no sign of it
    for (let q = e; q && q !== document.body; q = q.parentElement) {
      const s = getComputedStyle(q);
      if (s.overflowX === "visible") continue;
      if ((s.overflowX === "hidden" || s.overflowX === "clip") && q.scrollWidth > q.clientWidth + 1 && s.textOverflow !== "ellipsis" && !q.closest(".city-scroll, .toast, .send, #die")) bad.push(`“${t.slice(0, 40)}” is cut off in ${q.tagName.toLowerCase()}.${String(q.className).split(" ")[0]} (${q.scrollWidth} of ${q.clientWidth})`);
      break;
    }
  }
  // what is written on a plate stays on the plate
  for (const plate of document.querySelectorAll("#hud .hud, #hud-id, #hud .clock, #goal, #need, #talk")) {
    if (!seen(plate)) continue;
    const box = plate.getBoundingClientRect(),
      inside = document.createTreeWalker(plate, NodeFilter.SHOW_TEXT);
    for (let n = inside.nextNode(); n; n = inside.nextNode()) {
      if (!n.data.trim() || !n.parentElement || !seen(n.parentElement) || parseFloat(getComputedStyle(n.parentElement).fontSize) < 1) continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      for (const q of r.getClientRects()) if (q.width && (q.left < box.left - 1 || q.right > box.right + 1)) bad.push(`“${n.data.trim().slice(0, 30)}” sticks out of ${plate.id || plate.className} (${Math.round(q.left)}…${Math.round(q.right)} of ${Math.round(box.left)}…${Math.round(box.right)})`);
    }
  }
  // one thing on top of another in the corners of the screen
  const boxes = ["#hud-id", "#hud .clock", "#goal", "#way", "#mini", "#need", "#bag"].map((q) => [q, document.querySelector(q)]).filter(([, e]) => e && seen(e)).map(([q, e]) => [q, e.getBoundingClientRect()]);
  if (document.querySelector("#panel")?.hidden) for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const [a, r] = boxes[i],
      [b, s] = boxes[j],
      ox = Math.min(r.right, s.right) - Math.max(r.left, s.left),
      oy = Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top);
    if (ox > 2 && oy > 2 && !document.querySelector(a).contains(document.querySelector(b)) && !document.querySelector(b).contains(document.querySelector(a))) bad.push(`${a} and ${b} lie on top of each other (${Math.round(ox)}×${Math.round(oy)})`);
  }
  return [...new Set(bad)];
};

/** Text that ends in three dots because there was no room: not wrong, but each one must be readable somewhere else. */
export const cutShort = () =>
  [...document.querySelectorAll("#hud *, #panel *, #talk *, #title *, #fight *")]
    .filter((e) => e.getClientRects().length && getComputedStyle(e).textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 1 && !e.title && !e.closest("[title]"))
    .map((e) => `${e.tagName.toLowerCase()}.${String(e.className).split(" ")[0]} “${e.textContent.trim().slice(0, 50)}”`);

/** A tablet and a desk, besides the phones. */
const WIDE = [[768, 1024], [1440, 810]];

export async function worstChecks(browser, base, out, only = Object.keys(LIVES), sizes = [...SIZES, ...WIDE]) {
  const report = {};
  for (const name of only) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
      { page, errs, se } = await life(ctx, base, true),
      problems = new Set(),
      short = new Set();
    let looked = 0;
    const shot = (what) => page.screenshot({ path: join(out, `worst-${name}-${what.replace(/[^\w-]+/g, "-")}.png`) }),
      look = async (label, picture = label) => {
        await page.waitForTimeout(420); // the HUD looks at the world a few times a second, and may have something new to slide in
        for (const [width, height] of sizes) {
          await page.setViewportSize({ width, height });
          await page.waitForTimeout(60);
          looked++;
          for (const b of [...(await se(audit)), ...(await se(misread))]) problems.add(`${label} at ${width}×${height}: ${b}`);
          for (const b of await se(cutShort)) short.add(`${label} at ${width}×${height}: ${b}`);
        }
        await page.setViewportSize({ width: 390, height: 844 });
        await shot(picture);
      };
    // the change is made again before every look: a day in this life moves on, and its worst moment should not
    const again = () => se(LIVES[name], KIDS);
    await again();
    await page.waitForTimeout(500);
    await look("street");
    if (name === "dolu") {
      // the card under the money grows with what a body feels: on the worst day of all it still leaves a street to look at
      await again();
      const body = await se(() => {
        const p = window.__se.world().player,
          m = window.__se.minute(),
          was = JSON.stringify(p.body);
        Object.assign(p.body, { ill: 1, flu: m + 9000, alkol: 90 });
        for (const k of ["eroin", "kokain", "amfetamin", "alkol", "sigara", "esrar"]) {
          p.body.dep[k] = 90;
          p.body.last[k] = m - 4000;
        }
        for (const k of ["esrar", "amfetamin", "kokain", "eroin"]) p.body.high[k] = 900;
        return was;
      });
      await look("street, on the day a body feels everything at once", "street-beden");
      await se((was) => (window.__se.world().player.body = JSON.parse(was)), body);
    }
    for (const tab of TABS) {
      await again();
      await se((t) => window.__se.open("journal", t), tab);
      if (name === "dolu" && tab === "life") {
        const { lists, expected, aligned } = await se(() => {
          const p = window.__se.world().player,
            rows = [...document.querySelectorAll("#panel .rows ul")];
          return {
            lists: rows.map((u) => [...u.children].map((e) => e.textContent)),
            expected: [p.love.kids.map((k) => k.name), p.props.map((x) => x.label)],
            aligned: rows.every((u) => [...u.children].every((e) => e.offsetHeight > 0 && getComputedStyle(e).textAlign === "left")),
          };
        });
        assert.deepEqual(lists, expected, "one entry for every child and deed");
        assert.ok(aligned, "long lists start on the left");
      }
      await look(`notebook: ${tab}`, `book-${tab}`);
    }
    for (const c of ["pause", "help", "saves", "map", "over", "miras", ...COUNTERS.map((c) => `svc:${c}`)]) {
      await again();
      if (c === "miras" && !(await se(() => window.__se.world().player.love.kids.length))) continue; // nobody to sit at that table
      if (await se((n) => window.__se.open(n), c)) {
        if (c === "help") await se(unfoldGuide);
        await look(c, c.replace(":", "-"));
      }
    }
    // the page of time, a day that is let go by, and whatever stops it first
    for (const leaf of ["gec", "duzen", "ajanda"]) {
      await again();
      if (await se((l) => window.__se.open("zaman", l), leaf)) await look(`time: ${leaf}`, `zaman-${leaf}`);
    }
    await again();
    await se(() => window.__se.open("zaman", "gec"));
    if (await page.locator('#panel [data-t="gec:hafta"]').isEnabled()) {
      await page.locator('#panel [data-t="gec:hafta"]').tap();
      await page.waitForSelector("#panel > .gecis.dur, #panel > .gecis.bitti, #panel > .fight, #panel > .intro", { timeout: 90000 });
      await look("days going by, and what stopped them", "gecis");
      if (await page.locator('#panel [data-t="surdur"]').count()) {
        await page.locator('#panel [data-t="surdur"]').first().tap();
        await page.waitForTimeout(150);
        if (await page.locator('#panel [data-t="dur"]').count()) await page.locator('#panel [data-t="dur"]').tap({ timeout: 4000 }).catch(() => 0);
        await page.waitForSelector("#panel > .gecis.dur, #panel > .gecis.bitti, #panel > .fight, #panel > .intro", { timeout: 90000 });
        await look("the story of them", "gecis-son");
      }
      await page.keyboard.press("Escape");
    }
    for (const app of PAGES) {
      await again();
      await se((a) => window.__se.phone(a, a === "bende" ? "1" : ""), app);
      await look(`telephone: ${app}`, `phone-${app}`);
    }
    for (const [verb, arg] of [["konu", "muzeyyen"], ["kisi", "nuri"], ["adam", "baris"], ["bolge", "carsi"], ["ilanbak", "7100"], ["mal", "7200"], ["mal", "7201"]]) {
      await again();
      await se(([v, a]) => window.__se.phone(v, a), [verb, arg]);
      await look(`telephone: ${verb} ${arg}`, `phone-${verb}-${arg}`);
    }
    // the watch, page by page
    await again();
    await se(() => window.__se.open("kol"));
    for (const leaf of await se(() => [...document.querySelectorAll('#panel [data-kol^="sayfa:"]')].map((b) => b.dataset.kol))) {
      await again();
      await page.locator(`#panel [data-kol="${leaf}"]`).tap();
      await look(`the watch: ${leaf.slice(6)}`, `saat-${leaf.slice(6)}`);
    }
    await look("the watch as it is", "saat");
    await page.keyboard.press("Escape");
    // a word about one's own life, the last chance there is, and a closed envelope, with everything else as it is
    for (const [id, what, step] of [["tefeci", "isaret", 1], ["kalp", "isaret", 0], ["kask", "an", 0], ["kanser", "zarf", 0], ["kanser", "tedavi", 0]]) {
      await again();
      await se(([id, what, step]) => {
        const p = window.__se.world().player,
          m = window.__se.minute();
        p.omur ??= { kilo: 24, a: { s: 0, i: 0, u: 0, y: 0, m: 0, h: 0.5, c: 0, d: 0 }, f: {}, ihmal: [], acik: [] };
        p.omur.f.koru = 1e9;
        p.omur.acik = [{ k: id, m0: m, at: m, n: step, left: 1, adim: what }];
        p.career.at = { k: "can", id, m, what, step };
        window.__se.open("mesai");
      }, [id, what, step]);
      await look(`one's own life: ${id}, ${what}`, `can-${id}-${what}`);
      await se(() => (window.__se.world().player.career.at = null));
      await page.keyboard.press("Escape");
    }
    // the bank past its first page
    for (const leaf of ["fatura", "kart", "birikim", "mangir"]) {
      await again();
      await se((l) => window.__se.phone("banka", l), leaf);
      await look(`telephone: the bank, ${leaf}`, `phone-banka-${leaf}`);
    }
    // a shop of one's own: a name as long as its board, sums as long as its till, everybody in its book
    for (const leaf of ["bugun", "raf", "ekip", "yer"]) {
      await again();
      await se(([shop, big]) => {
        const w = window.__se.world(),
          m = window.__se.minute(),
          s = (w.player.shop = structuredClone(shop)),
          d = Math.floor(m / 1440);
        Object.assign(s, { since: m - 90000, ready: m - 80000, last: d });
        for (const h of s.hands) h.since = m - 50000;
        if (big) {
          Object.assign(s, { name: "WMWMWMWM MWMWMWMWM", till: 12345678.95, owe: 987654.32, tab: 765432.1, tabDue: m + 9000, onTab: true, ad: 100, trust: 2 });
          s.today = { sales: 123456.75, cost: 9, n: 1234, lost: 987, glad: 0, waste: 0, sold: {}, miss: { sebze: 999, deterjan: 888, peynir: 777 } };
          s.month = { sales: 9876543.21, cost: 8765432.1, out: 7654321.09 };
          s.f.gecenAy = -1234567.89;
          s.log = Array.from({ length: 40 }, (_, i) => ({ d: d - 40 + i, sales: i % 7 ? 98765.43 : 0, cost: 1, n: 999, lost: 99, sold: { ekmek: 9999 }, miss: { sebze: 99 } }));
          for (const n of w.npcs) s.book[n.id] = { sum: 12345.67, since: 1 };
          for (const k of ["sut", "yumurta", "makarna"]) s.stock[k] = [[98765, d]];
          for (const h of s.hands) h.pay = 1234567;
        }
        window.__se.phone("dukkan");
      }, [SHOP, name === "dolu"]);
      await page.locator(`#panel [data-ph="yaprak:${leaf}"]`).tap();
      await look(`telephone: the shop, ${leaf}`, `phone-dukkan-${leaf}`);
    }
    await se(() => (window.__se.world().player.shop = null));
    // walls of one's own, and what goes on inside them
    for (const [app, arg] of [["mulkum", "daire1"], ["mulkum", "daire2"], ["mulkum", "daire3"], ["mulkum", "gotalti"], ["mulkum", "daliyarak"], ["mulkum", "dk-selvi"], ["mulkum", "ofis"], ["mulkum", "arsa"], ["is", "evden"], ["esya", "tadilat"], ["esya", "cagir"]]) {
      await again();
      if (app === "mulkum" && !(await se((id) => window.__se.world().player.props.some((q) => q.id === id), arg))) continue;
      await se(([a, b]) => window.__se.phone(a, b), [app, arg]);
      await look(`telephone: ${app} ${arg}`, `phone-${app}-${arg}`);
    }
    // one's own people, and a wedding: with everything at its dearest, and with nothing to pay it with
    for (const arg of ["", "ev", "dugun"]) {
      await again();
      if (arg === "dugun") await se((big) => {
        const p = window.__se.world().player,
          m = window.__se.minute();
        Object.assign(p.love, { who: "songul", stage: 3, since: m - 9000, divorce: null, es: null, plan: { hall: "kir", menu: "bufe", music: "saz", wear: "arif", photo: "usta", list: big ? "yakin" : "herkes", view: big ? 100 : 3, met: m - 5000, asked: big ? m - 4000 : 0, party: 0, henna: 0, date: big ? m + 1000 : 0, paid: big ? 1234567.89 : 0, on: big ? { k: "dugun", m: m + 1000 } : null, f: {} } });
      }, name === "dolu");
      await se((a) => window.__se.phone("aile", a), arg);
      await look(`telephone: the family, ${arg || "home"}`, `phone-aile-${arg || "memleket"}`);
    }
    // children: a houseful, or one who has nothing either
    await again();
    const many = await se((kid) => {
      const w = window.__se.world(),
        l = w.player.love;
      if (l.kids.length) return l.kids.length;
      l.kids = [{ ...kid, name: "U", born: window.__se.minute() - kid.ago, nese: 0, rel: 0, okul: 0, yuk: [0, 0], kimde: "", club: "", school: "devlet", care: "anahtar", f: { gun: -90 } }];
      return 1;
    }, KIDS[2]);
    for (let i = 0; i < many; i++) {
      await se(() => window.__se.phone("aile", "cocuk"));
      if (many > 1) await page.locator(`#panel [data-ph="kacinci:${i}"]`).tap();
      await look(`telephone: the family, child ${i}`, `phone-aile-cocuk-${i}`);
      await page.evaluate(() => (document.querySelector("#panel .ph-body").scrollTop = 1e6));
      await look(`telephone: the family, child ${i}, the end of the page`, `phone-aile-cocuk-${i}-son`);
      await se((i) => window.__se.open(`svc:cocuk:${i}`), i);
      await look(`a child's sheet, ${i}`, `svc-cocuk-${i}`);
    }
    await se(() => (window.__se.world().player.love.kids = []));
    // this life shown to others: the card and its film are drawn with the same name and the same sums
    await again();
    await se(() => window.__se.open("pause"));
    await page.locator('#panel [data-a="share"]').first().tap();
    await page.waitForSelector(".sheet.send img", { timeout: 20000 });
    await look("the share sheet", "send");
    await page.keyboard.press("Escape");
    await se(() => window.__se.open("pause"));
    await page.keyboard.press("Escape");
    // somebody to talk to: the landlady about the rent, and a neighbour
    for (const id of ["muzeyyen", "nuri"]) {
      await again();
      if (!(await se((q) => window.__se.talk(q), id))) continue;
      await page.waitForSelector("#talk:not([hidden])");
      await page.waitForTimeout(2500);
      await look(`talking to ${id}`, `talk-${id}`);
      await page.locator('#talk-opts [data-opt="bye"]').tap();
      await page.waitForSelector("#talk", { state: "hidden" });
    }
    // and a fight, blow by blow
    await again();
    await se(() => window.__se.fight({ name: "Rıhtımın Eski Kabadayısı Kürekçi Şaban", skill: 3 }));
    await page.waitForTimeout(900);
    await look("a fight", "fight");
    report[name] = { looked, problems: [...problems], short: [...short], errs: [...new Set(errs)] };
    await ctx.close();
  }
  return report;
}
/** The same, for the bot: any problem at all is a failure. A few very different sizes are enough there. */
export async function worstMust(browser, base, out) {
  const r = await worstChecks(browser, base, out, undefined, [[320, 568], [667, 375], [1440, 810]]);
  for (const [name, q] of Object.entries(r)) {
    assert.deepEqual(q.problems, [], `${name}, ${q.problems.length} things in ${q.looked} looks: ${q.problems.slice(0, 5).join(" | ")}`);
    assert.deepEqual(q.errs, [], `${name}: ${q.errs.join(" | ")}`);
  }
  return Object.fromEntries(Object.entries(r).map(([k, q]) => [k, q.looked]));
}
