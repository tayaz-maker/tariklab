// Daramcık paketi — Social Engine'in mahalle, gece ve suç katmanı, oyundan bağımsız hâliyle.
//
// Bu dosyanın kanonik kopyası src/games/daramcik-pack/daramcik-pack.mjs'dir. TC SIM
// (public/games/tc-sim/js/daramcik-pack.js) ve Boardworld
// (public/games/tc-sim-boardworld/daramcik-pack.mjs) birebir aynı kopyayı taşır;
// scripts/daramcik-pack-sync.mjs kopyaları yeniler, testler eşitliği denetler.
//
// Kurallar, oranlar ve metinler Social Engine'den (src/games/social-engine/sim/*.ts) gelir:
// içki, sigara ve maddeler (bağımlılık, kriz, aşırı doz), tekel, torbacı, tezgâh altı silah,
// av bayii ve ruhsat, eczane, pavyon/Amhane/randevu dairesi/otel geceleri ve bulaşan hastalıklar, kumar (rulet, blackjack,
// beşli kapalı poker, ganyan), sokak suçları, aranma, gözaltı, duruşma, avukat, rüşvet, teslim,
// hüküm; kış (soba, kömür, grip), hamam, halı saha, muhtarlık, salı pazarı, ibadethaneler,
// kaymakamlık ve odalar, tramvay, sokak kedileri, sarraf/döviz/borsa/tahvil.
//
// Hiçbir şey bir kullanım kılavuzu değildir: miktarlar "bir kadeh", "bir çizgi", "bir paket"tir;
// etkiler oyunun kendi moral, enerji, sağlık, bağımlılık ve hukuk muhasebesidir.
//
// Durum (pack) düz JSON'dur. Oyun tarafı bir "host" verir:
//   now() mutlak dakika · tod() günün dakikası · dow() 0=Pzt … 6=Paz · date() {y, mo, d}
//   timeless  saat ve gün kısıtı olmayan haftalık oyunlar için true
//   rand() [0,1) · px(taban2017TL) oyun parası · fmt(n) para yazısı
//   cash() harcanabilir para · pay(n, etiket) → bool · gain(n, etiket)
//   mood(Δ) · health(Δ) · energy(Δ) · appetite(Δ; artı = daha aç)
//   healthValue() · energyValue() · age()
//   hold(neden, dakika) · die(metin) · news(metin)
//   crowd() çevredeki göz sayısı · patrol() devriye yakında mı · outdoors() sokakta mı
//   atHome() · stove() evde soba mı yanıyor · snowy() saha karla kaplı mı

export const PACK_VERSION = 1;
export const DAY = 1440;
export const hm = (h, m = 0) => h * 60 + m;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const r2 = (n) => Math.round(n * 100) / 100;
const whole = (n) => Math.round(Number(n) || 0);

// ---------------------------------------------------------------------------------------------
// Durum

export function createPack() {
  return {
    v: PACK_VERSION,
    inv: {},
    body: { alkol: 0, high: {}, dep: {}, last: {}, ill: false, sti: null, stiTest: 0, flu: 0, fluMed: false, fluSafe: 0, hang: 0 },
    law: {
      sabika: 0, denetim: 0, ruhsat: 0, ruhsatAt: 0, heat: 0, charges: [], trial: 0, remand: false,
      lawyer: 0, surrendered: false, racon: 0, rackets: {}, arrests: 0, served: 0, sold: 0,
    },
    stats: { itibar: 50, nufuz: 10, taninirlik: 10, maneviyat: 40, sosyallik: 40, guc: 35 },
    rel: {},
    gm: { bj: null, poker: null, bets: [], net: 0, count: 0 },
    done: {},
    held: null,
    coal: 0,
    tramPass: 0,
    faith: "",
    converted: false,
    fin: { usd: 0, eur: 0, altin: 0, stocks: {}, bonds: [] },
    eco: null,
    feed: [],
    last: 0,
    fish: 0,
    errand: null,
    met: {},
  };
}

const STAT_KEYS = ["itibar", "nufuz", "taninirlik", "maneviyat", "sosyallik", "guc"];
export function bumpStat(pk, key, by) {
  if (STAT_KEYS.includes(key)) pk.stats[key] = r2(clamp(pk.stats[key] + by, 0, 100));
}
function say(pk, h, text) {
  pk.feed.push({ m: h.now(), text });
  if (pk.feed.length > 24) pk.feed.shift();
  h.news?.(text);
}
const timeOk = (h, test) => h.timeless || test();
const between = (h, from, to) => {
  const t = h.tod();
  return from <= to ? t >= from && t < to : t >= from || t < to;
};
const dayOf = (m) => Math.floor(m / DAY);
const weekKey = (m) => Math.floor((dayOf(m) + 1) / 7);
const monthKey = (h) => {
  const { y, mo } = h.date();
  return y * 12 + mo;
};
const winterKey = (h) => {
  const { y, mo } = h.date();
  return mo >= 11 ? y : y - 1;
};
function hash(a, b, c) {
  let x = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647)) | 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
const rint = (h, a, b) => a + Math.floor(h.rand() * (b - a + 1));
const money = (h, base) => h.px(base);
const tl = (h, base) => h.fmt(h.px(base));

// ---------------------------------------------------------------------------------------------
// İçki, sigara, maddeler, silah

export const STUFF = {
  bira: { label: "Bira (50 cl)", price: 7.5, uses: 1, shop: "tekel", verb: "İç", alkol: 13, dep: 0.5, onset: 2 * DAY },
  sarap: { label: "Şarap (şişe, 5 kadeh)", price: 25, uses: 5, shop: "tekel", verb: "Bir kadeh iç", alkol: 14, dep: 0.5, onset: 2 * DAY },
  raki: { label: "Rakı (35'lik, 5 duble)", price: 46, uses: 5, shop: "tekel", verb: "Bir duble iç", alkol: 19, dep: 0.7, onset: 2 * DAY },
  sigara: { label: "Sigara (paket, 20 dal)", price: 11, uses: 20, shop: "tekel", verb: "Bir dal yak", mins: 20, dep: 1.2, onset: 180 },
  esrar: { label: "Esrar", price: 60, uses: 3, shop: "torbaci", illegal: true, verb: "Kullan", mins: 180, dep: 1.5, onset: 3 * DAY },
  amfetamin: { label: "Amfetamin", price: 35, uses: 1, shop: "torbaci", illegal: true, verb: "Kullan", mins: 360, dep: 5, onset: DAY, od: 0.008 },
  kokain: { label: "Kokain", price: 350, uses: 4, shop: "torbaci", illegal: true, verb: "Kullan", mins: 45, dep: 6, onset: DAY, od: 0.012 },
  eroin: { label: "Eroin", price: 80, uses: 2, shop: "torbaci", illegal: true, verb: "Kullan", mins: 240, dep: 14, onset: 10 * 60, od: 0.03 },
  // o sokakta adı olan öbürleri: SOCIAL ENGINE ile aynı sayılar (sim/vice.ts)
  bonzai: { label: "Bonzai", price: 20, uses: 2, shop: "torbaci", illegal: true, verb: "Kullan", mins: 90, dep: 6, onset: 6 * 60, od: 0.022 },
  buz: { label: "Metamfetamin", price: 110, uses: 2, shop: "torbaci", illegal: true, verb: "Kullan", mins: 720, dep: 9, onset: 12 * 60, od: 0.014 },
  ekstazi: { label: "Ekstazi", price: 40, uses: 1, shop: "torbaci", illegal: true, verb: "Kullan", mins: 240, dep: 3, onset: 30 * 60, od: 0.01 },
  ketamin: { label: "Ketamin", price: 90, uses: 2, shop: "torbaci", illegal: true, verb: "Kullan", mins: 60, dep: 4.5, onset: DAY, od: 0.01 },
  sakin: { label: "Yeşil reçeteli sakinleştirici", price: 45, uses: 3, shop: "torbaci", illegal: true, verb: "Kullan", mins: 360, dep: 5, onset: DAY, od: 0.006 },
  kapsul: { label: "Ağrı kapsülü", price: 30, uses: 3, shop: "torbaci", illegal: true, verb: "Kullan", mins: 300, dep: 4, onset: DAY, od: 0.004 },
  bicak: { label: "Sustalı", price: 45, uses: 1, shop: "silah", weapon: 1 },
  levye: { label: "Levye", price: 60, uses: 1, shop: "silah" },
  tabanca: { label: "Kaçak tabanca", price: 1900, uses: 1, shop: "silah", illegal: true, weapon: 3 },
  ruhsatli: { label: "Ruhsatlı tabanca", price: 3400, uses: 1, shop: "av", weapon: 3 },
};
export const DRUGS = ["esrar", "bonzai", "amfetamin", "buz", "kokain", "ekstazi", "ketamin", "eroin", "sakin", "kapsul"];
// Sonradan gelen altısı tabloyla işler; sayılar ve sözler SOCIAL ENGINE'in (sim/vice.ts, world/habits.ts).
// [moral, enerji, iştah, sağlık]; kötü gittiğinde [olasılık, moral, sağlık]; etkisi geçince [moral, enerji].
const NEW_NOW = { bonzai: [3, -14, 5, -2.2], buz: [9, 55, -35, -2.4], ekstazi: [13, 14, -12, -1.4], ketamin: [5, -14, 0, -1.1], sakin: [6, -16, 0, -0.5], kapsul: [4, -10, 3, -0.5] };
const NEW_BAD = { bonzai: [0.3, -14, -6], buz: [0.16, -9, 0], ekstazi: [0.12, -8, -5], ketamin: [0.18, -8, -3] };
const NEW_AFTER = { bonzai: [-9, -18], buz: [-14, -48], ekstazi: [-5, -22], ketamin: [-6, -10], sakin: [-3, -6], kapsul: [-2, -4] };
const NEW_HARD = { sakin: 1.7, buz: 1.7, bonzai: 1.4, kapsul: 1, ekstazi: 1, ketamin: 0.9 };
const NEW_TOLD = {
  bonzai: ["Dünya bir basamak kaydı. Sonra yer geldi.", "Üç saat eksik. Nereye gittiğini soracak kimse yok."],
  buz: ["Evi üç kere temizledin. Dördüncüde evin haberi oldu.", "Yüz plan yaptın, doksan dokuzunu yazdın. Yazı sana benzemiyor."],
  ekstazi: ["Herkesi sevdin. Kapıdaki görevliyi de; o da şaşırdı.", "Müzik içinden geçti, çıkarken bir şey götürdü."],
  ketamin: ["Elin uzakta kaldı. Senin elin; ama uzakta.", "Tavan aşağı indi, sonra bir şey olmamış gibi yerine çıktı."],
  sakin: ["Kaygı silindi. Yanında birkaç şey daha silindi; ne olduklarını sonra anlarsın.", "Yumuşak bir sis. Telefonda biriyle konuştun; kimdi?"],
  kapsul: ["Ayakların yere basmadı. Kelimeler ağzında yuvarlandı, bir tanesi hiç çıkmadı.", "Hafifledin. Merdiven de seninle hafifledi; az kalsın."],
};
const NEW_WRONG = {
  bonzai: "Kalbin önce kapıyı çaldı, sonra yumrukladı. Kaldırım soğuktu; soğuk olduğunu bilmek iyi geldi.",
  buz: "Karşı pencerede perde oynadı. Perde hep oynar; bu sefer saatini yazdın.",
  ekstazi: "Yandın. Başın döndü, biri seni dışarı, serine çıkardı. Kim olduğunu hiç öğrenemedin.",
  ketamin: "Düştün. Kalktığında dizin de cebin de eksikti.",
};
const drink = (id) => (STUFF[id].alkol ? "alkol" : id);
const short = (id) => STUFF[id].label.split(" (")[0];

export const has = (pk, id) => pk.inv[id] ?? 0;
export const armed = (pk) => Math.max(has(pk, "tabanca") || has(pk, "ruhsatli") ? 3 : 0, has(pk, "bicak") ? 1 : 0);
export const carriesIllegal = (pk) => Object.keys(pk.inv).some((k) => STUFF[k]?.illegal && pk.inv[k] > 0);
export const isHigh = (pk, id) => (pk.body.high[id] ?? 0) > 0;
export const wired = (pk) => isHigh(pk, "amfetamin") || isHigh(pk, "kokain");

export function drunkWord(a) {
  return a >= 75 ? "zil zurna" : a >= 50 ? "sarhoş" : a >= 25 ? "çakırkeyif" : a >= 8 ? "hafif keyifli" : "";
}
export function withdrawal(pk, key, m) {
  const d = pk.body.dep[key] ?? 0,
    onset = key === "alkol" ? 2 * DAY : (STUFF[key]?.onset ?? DAY);
  return d >= 25 && m - (pk.body.last[key] ?? -1e9) > onset ? d : 0;
}
export function bodyLine(pk, h) {
  const m = h.now(),
    parts = [];
  const dw = drunkWord(pk.body.alkol);
  if (dw) parts.push(dw);
  const highs = { esrar: "kafan dumanlı", bonzai: "nerede olduğundan emin değilsin", amfetamin: "gözün açık, çenen düşük", buz: "gözün kapanmıyor, herkes sana bakıyor", kokain: "kendini dev gibi hissediyorsun", ekstazi: "herkesi seviyorsun, yanıyorsun", ketamin: "elin uzakta", eroin: "her şey pamuk gibi", sakin: "bir sisin içindesin", kapsul: "ayakların yere basmıyor" };
  for (const k of DRUGS) if (isHigh(pk, k)) parts.push(highs[k]);
  const names = { eroin: "eroin", kokain: "kokain", amfetamin: "amfetamin", alkol: "içki", sigara: "sigara", esrar: "esrar", bonzai: "bonzai", buz: "metamfetamin", ekstazi: "ekstazi", ketamin: "ketamin", sakin: "sakinleştirici", kapsul: "ağrı kapsülü" };
  for (const k of ["eroin", "sakin", "buz", "kokain", "amfetamin", "bonzai", "alkol", "kapsul", "ekstazi", "ketamin", "sigara", "esrar"]) if (withdrawal(pk, k, m)) parts.push(`${names[k]} krizi`);
  if (pk.body.ill) parts.push("ateşin var");
  const sti = pk.body.sti;
  if (sti?.med) parts.push("ilaç tedavisindesin");
  else if (sti?.seen) parts.push(sti.known ? "tedavi olman gerek" : "muayene olman gerek");
  if (hasFlu(pk, m)) parts.push(pk.body.fluMed ? "gripsin, ilaç alıyorsun" : "gripsin");
  return parts.join(" · ");
}

/** Bir sokak araması ya da torbacıda baskın olasılığı. */
function bustRoll(pk, h, base) {
  return h.rand() < base * (h.patrol() ? 4 : 1) * (pk.law.denetim > h.now() ? 1.5 : 1);
}

export function buyStuff(pk, h, id, shop) {
  const s = STUFF[id];
  if (!s || s.shop !== shop) return "Burada satılmıyor.";
  if (id === "ruhsatli" && pk.law.ruhsat !== 2) return "Ruhsatın olmadan tabanca satamam.";
  if (s.weapon && has(pk, id)) return "Zaten bir tane taşıyorsun.";
  if (h.cash() < money(h, s.price)) return `${tl(h, s.price)} tutuyor; cebinde ${h.fmt(h.cash())} var.`;
  h.pay(money(h, s.price), s.label);
  pk.inv[id] = has(pk, id) + s.uses;
  if (s.shop === "torbaci" && bustRoll(pk, h, 0.035)) return bust(pk, h, "satın alırken");
  return `${s.label} aldın, ${tl(h, s.price)} ödedin.`;
}

export function consume(pk, h, id) {
  const s = STUFF[id],
    b = pk.body,
    m = h.now();
  if (!s || !s.verb) return "Bu kullanılacak bir şey değil.";
  if (!has(pk, id)) return "Yanında yok.";
  if (--pk.inv[id] <= 0) delete pk.inv[id];
  const key = drink(id),
    wd = withdrawal(pk, key, m),
    tol = 1 - Math.min(0.6, (b.dep[key] ?? 0) / 160); // alıştıkça daha az verir
  b.dep[key] = Math.min(100, (b.dep[key] ?? 0) + (s.dep ?? 0));
  b.last[key] = m;
  // kendi üstüne, içkinin üstüne ya da zayıf bir bedene binmek öldürür
  if (s.od) {
    const risk = s.od * (isHigh(pk, id) ? 4 : 1) * (b.alkol >= 50 ? 2 : 1) * (id === "eroin" && isHigh(pk, "kokain") ? 3 : 1) * (h.healthValue() < 35 ? 2 : 1);
    if (h.rand() < risk) return overdose(pk, h, id);
  }
  if (s.mins) b.high[id] = Math.max(b.high[id] ?? 0, s.mins);
  if (s.alkol) {
    b.alkol = Math.min(100, b.alkol + s.alkol);
    h.mood(2.5 * tol);
    if (b.alkol < 60) bumpStat(pk, "sosyallik", 0.2);
    pk.done.drank = (pk.done.drank ?? 0) + 1;
    return b.alkol >= 75 ? "Dünya dönüyor. Bu kadarı fazla." : b.alkol >= 50 ? "Kafan iyice güzelleşti; adımların dolaşıyor." : "İçin ısındı.";
  }
  if (id === "sigara") {
    h.mood(wd ? 3 : 0.6 * tol);
    h.health(-0.06);
    return wd ? "Derin bir nefes; kriz geçti." : "Bir dal yaktın.";
  }
  pk.done.used = (pk.done.used ?? 0) + 1;
  if (id === "esrar") {
    h.mood(6 * tol);
    h.appetite(12);
    h.energy(-8);
    if (h.rand() < 0.12) {
      h.mood(-9);
      return "Kafan güzel olacaktı; içine bir kuşku düştü, herkes sana bakıyor gibi.";
    }
    return "Omuzların gevşedi, her şey biraz yavaşladı. Karnın acıktı.";
  }
  if (id === "amfetamin") {
    h.energy(45 * tol);
    h.appetite(-25);
    h.mood(5 * tol);
    h.health(-1.2);
    return "Gözün açıldı, çenen düştü. Bu gece uyku yok.";
  }
  if (id === "kokain") {
    h.energy(30 * tol);
    h.mood(14 * tol);
    h.health(-1.5);
    return "Kırk beş dakikalığına dünyanın hâkimisin.";
  }
  if (NEW_NOW[id]) {
    const [mor, str, hun, hea] = NEW_NOW[id],
      bad = NEW_BAD[id];
    h.mood(mor * tol);
    h.energy(str > 0 ? str * tol : str);
    if (hun) h.appetite(hun);
    h.health(hea);
    if (bad && h.rand() < bad[0]) {
      h.mood(bad[1]);
      if (bad[2]) h.health(bad[2]);
      if (id === "ketamin") {
        const lost = Math.floor(h.cash() * 0.12);
        if (lost > 0) h.pay(lost, "Düşerken kaybolan para");
      }
      return NEW_WRONG[id];
    }
    return wd ? "Kriz bir anda sustu. Bedeli sonra." : NEW_TOLD[id][pk.done.used % 2];
  }
  h.mood(wd ? 30 : 22 * tol);
  h.energy(-25);
  h.health(-2.5);
  return wd ? "Kriz bir anda sustu. Bedeli sonra." : "Sıcak bir battaniye gibi sardı. Hiçbir şeyin önemi kalmadı.";
}

function overdose(pk, h, id) {
  h.health(id === "eroin" ? -32 : -22);
  h.mood(-15);
  if (h.healthValue() <= 4) {
    pk.done.dead = 1;
    h.die("Aşırı doz: göğsün sıkıştı, ışıklar söndü.");
    return "Göğsün sıkıştı, ışıklar söndü.";
  }
  pk.body.high = {};
  pk.done.overdose = (pk.done.overdose ?? 0) + 1;
  hold(pk, h, "hastane", 2 * DAY);
  say(pk, h, "Gece ambulans geldi; biri hastaneye kaldırılmış.");
  bumpStat(pk, "itibar", -3);
  return "Göğsün sıkıştı, yere yığıldın. Gözünü hastanede açacaksın.";
}

/** Oyuncuyu bir süre dünyadan çeker: koğuş, nezarethane, hücre. */
export function hold(pk, h, why, minutes) {
  pk.held = { why, until: h.now() + Math.max(1, whole(minutes)) };
  pk.gm.bj = null;
  pk.gm.poker = null;
  h.hold(why, minutes);
}
export const isHeld = (pk, m) => Boolean(pk.held && m < pk.held.until);
export const HELD_TEXT = {
  hastane: "Hastanedesin; serum takılı, doktor gözlemde tutuyor.",
  nezaret: "Nezarethanedesin; ifaden alınacak.",
  tutuklu: "Tutuklusun; duruşma gününü bekliyorsun.",
  cezaevi: "Cezaevindesin; günler sayılarak geçiyor.",
};

/** Yasak olanla yakalanmak: el konur, sabıka büyür, zaman gider. */
export function bust(pk, h, when) {
  const m = h.now(),
    gun = has(pk, "tabanca") > 0,
    drugs = DRUGS.some((k) => has(pk, k) > 0);
  for (const k in pk.inv) if (STUFF[k]?.illegal) delete pk.inv[k];
  pk.law.sabika++;
  const repeat = pk.law.denetim > m || pk.law.sabika > 1;
  // 2017'de kullanmak için bulundurmak denetimli serbestlikti; ikincisi ya da ruhsatsız silah içerisi
  const days = gun ? 5 : repeat ? 7 : 1;
  if (drugs) pk.law.denetim = m + 365 * DAY;
  bumpStat(pk, "itibar", gun ? -10 : -7);
  bumpStat(pk, "nufuz", -3);
  bumpStat(pk, "taninirlik", 3);
  h.mood(-10);
  pk.law.arrests++;
  pk.law.served += days;
  hold(pk, h, days > 1 ? "cezaevi" : "nezaret", days * DAY);
  say(pk, h, `Biri ${gun ? "ruhsatsız silahla" : "üstünde maddeyle"} yakalanmış; ekip arabası aldı götürdü.`);
  return `Polis ${when} bastı. Üstündekilere el kondu; ${days} gün ${days > 1 ? "içeridesin" : "nezarettesin"}${drugs ? ", bir yıl denetimli serbestlik aldın" : ""}.`;
}

/**
 * Cinsel yolla bulaşan hastalıklar. Kuluçka günlerle sayılır; "silent" ihtimalle hiç belirti vermez ve
 * yalnız tahlilde çıkar. İlaç bitince geçer; uçuk yatışır ama arada bir geri gelir (back).
 */
export const STI = {
  belsoguklugu: { label: "Bel soğukluğu", weight: 4, days: [3, 9], silent: 0.2, condom: 0.12, price: 90, heal: 7, sign: "Tuvalete her gidişin yanıyor. Bu grip değil." },
  klamidya: { label: "Klamidya", weight: 4, days: [10, 21], silent: 0.6, condom: 0.12, price: 90, heal: 7, sign: "Kasığında bir sızı var, tuvalette yanma başladı." },
  frengi: { label: "Frengi", weight: 2, days: [18, 30], silent: 0.35, condom: 0.4, price: 120, heal: 14, sign: "Ağrısız bir yara fark ettin. Geçer sandın, geçmedi." },
  ucuk: { label: "Genital uçuk", weight: 2, days: [4, 12], silent: 0.3, condom: 0.4, price: 80, heal: 10, back: [45, 120], sign: "Kaşıntı, hafif ateş ve küçük kabarcıklar. Vücudun haber veriyor." },
};
/** Hastalık şu an başkasına geçebilir mi? */
export const contagious = (pk) => Boolean(pk.body.sti && !pk.body.sti.med && !pk.body.sti.calm);
const STI_TEST = 45;

function catchSti(pk, h, chance, condom) {
  if (pk.body.sti) return;
  const kinds = Object.keys(STI);
  let roll = h.rand() * kinds.reduce((sum, k) => sum + STI[k].weight, 0);
  const k = kinds.find((id) => (roll -= STI[id].weight) < 0) ?? kinds[0];
  if (h.rand() >= chance * (condom ? STI[k].condom : 1)) return;
  const silent = h.rand() < STI[k].silent;
  delete pk.done.stiTold;
  pk.body.sti = { k, at: h.now(), show: silent ? 0 : h.now() + rint(h, ...STI[k].days) * DAY, seen: false, known: false, med: 0, calm: false };
}

/** Kuluçka, belirti, tahlil sonucu ve iyileşme: hepsi gece yarısı bir gün ilerler. */
function stepSti(pk, h, t, notes) {
  const b = pk.body;
  if (b.stiTest && t >= b.stiTest) {
    b.stiTest = 0;
    if (b.sti) {
      b.sti.known = true;
      h.mood(-8);
      notes.push(`Tahlil sonucun çıktı: ${STI[b.sti.k].label}. Tedavisi var; eczaneye uğra.`);
    } else {
      h.mood(4);
      notes.push("Tahlil sonucun temiz çıktı. İçin rahatladı.");
    }
  }
  const x = b.sti;
  if (!x) return;
  const kind = STI[x.k];
  if (x.med) {
    if (t < x.med) return;
    if (kind.back) {
      b.sti = { ...x, med: 0, seen: false, calm: true, show: t + rint(h, ...kind.back) * DAY };
      notes.push("Uçuk yatıştı. Bu virüs vücutta kalır; yorulunca geri gelebilir.");
    } else {
      b.sti = null;
      notes.push(`${kind.label} geçti; kontrol tahlilin temiz.`);
    }
    return;
  }
  if (!x.seen && x.show && t >= x.show) {
    x.seen = true;
    x.calm = false;
    h.mood(-6);
    notes.push(kind.sign);
  }
  // görmezden gelinen hastalık iki ay sonra bedeni yemeye başlar
  if (!x.calm && t - x.at > 60 * DAY) h.health(-0.4);
}

function testSti(pk, h) {
  if (pk.body.stiTest) return "Tahlilin laboratuvarda; sonucu bekliyorsun.";
  if (h.cash() < money(h, STI_TEST)) return `Tahlil ${tl(h, STI_TEST)} tutuyor.`;
  h.pay(money(h, STI_TEST), "Eczane · cinsel sağlık tahlili");
  pk.body.stiTest = h.now() + DAY;
  return "Kan verdin, kimse soru sormadı. Sonuç yarın çıkar.";
}

/** Sevgilisine söyler: canı yanar ama ikisi de tedavi olur, güven yalanla kırılmaz. */
function tellLover(pk, h) {
  const name = h.lover?.();
  if (!name || !pk.body.sti?.known) return "Konuşacak bir şey yok.";
  pk.done.stiTold = 1;
  h.loverHears?.(true);
  return `${name} önce sustu, sonra teşekkür etti. O da tahlil yaptıracak.`;
}

/** Eczane: gecenin bıraktığını tedavi eder. */
export function cure(pk, h) {
  const x = pk.body.sti;
  if (x && !x.med && !x.calm && (x.seen || x.known)) {
    const kind = STI[x.k];
    if (!x.known) {
      if (h.cash() < money(h, 60)) return `Muayene ${tl(h, 60)} tutuyor.`;
      h.pay(money(h, 60), "Eczane · muayene ve tedavi");
      x.known = true;
      pk.body.stiTest = 0;
      return `Muayenede belli oldu: ${kind.label}. Utanacak bir şey yok, ilacı var.`;
    }
    if (h.cash() < money(h, kind.price)) return `Tedavi ${tl(h, kind.price)} tutuyor.`;
    h.pay(money(h, kind.price), "Eczane · muayene ve tedavi");
    x.med = h.now() + kind.heal * DAY;
    return `İlaca başladın. ${kind.heal} gün aksatma; o zamana kadar kimseyle yatma.`;
  }
  if (!pk.body.ill) return "Bir şikâyetin yok.";
  if (h.cash() < money(h, 60)) return `Tedavi ${tl(h, 60)} tutuyor.`;
  h.pay(money(h, 60), "Eczane · muayene ve tedavi");
  pk.body.ill = false;
  return "İğneni vuruldun, ilacını aldın. Birkaç güne geçer.";
}

// ---------------------------------------------------------------------------------------------
// Saatler ve tezgâhlar

export const tekelOpen = (h) => timeOk(h, () => between(h, hm(6), hm(22)));
export const toteOpen = (h) => timeOk(h, () => between(h, hm(11), hm(18)));
export const shopOpen = (h) => timeOk(h, () => h.dow() < 6 && between(h, hm(10), hm(19)));
export const pharmacyOpen = (h) => timeOk(h, () => h.dow() < 6 && between(h, hm(9), hm(19)));
export const backDoorOpen = (h) => timeOk(h, () => between(h, hm(21), hm(4)));
export const dealerIn = (h) => backDoorOpen(h) && hash(dayOf(h.now() - hm(12)), 77, 5) < 0.8;
export const officeOpen = (h) => timeOk(h, () => h.dow() < 5 && between(h, hm(9), hm(17)));
export const bathOpen = (h) => timeOk(h, () => between(h, hm(8), hm(21)));
export const pitchHours = (h) => timeOk(h, () => between(h, hm(18), hm(23, 30)));
export const coalerOpen = (h) => timeOk(h, () => between(h, hm(8), hm(20)));
export const jewellerOpen = (h) => timeOk(h, () => h.dow() < 6 && between(h, hm(9, 30), hm(19)));
export const exchangeOpen = (h) => timeOk(h, () => h.dow() < 5 && between(h, hm(10), hm(18)));
export const tramRuns = (h) => timeOk(h, () => h.tod() >= hm(6));
export const MARKET_DAY = 1; // salı
export const marketOpen = (h) => timeOk(h, () => h.dow() === MARKET_DAY && between(h, hm(7, 30), hm(18)));
const canHelpAtMarket = (h) => timeOk(h, () => h.dow() === MARKET_DAY && between(h, hm(7, 30), hm(10)));

// ---------------------------------------------------------------------------------------------
// Gece: dört adres, dört fiyat. "ill" hastalık kapma ihtimalidir; prezervatif onu çok düşürür.

export const NIGHTS = {
  pavyon: { label: "Pavyon arkası", text: "Loş bir koridor, ince duvarlar. Ucuzdur, tekin değildir.", price: 150, moral: 8, rob: 0.12, raid: 0.06, ill: 0.09 },
  // SOCIAL ENGINE ile aynı (sim/night.ts): Amhane, randevu dairesinin yerindedir; kapıda kural bellidir
  amhane: { label: "Amhane", text: "Amvere Çıkmazı No: 2. Sessiz bir ev; herkes yetişkin, herkes kendi isteğiyle. Kural bellidir: kondomsuz olmaz.", price: 400, moral: 12, rob: 0.03, raid: 0.02, ill: 0.05 },
  otel: { label: "Lüks otel süiti", text: "Karşı yakada beş yıldızlı bir otel; kimse kimseye soru sormaz.", price: 1200, moral: 18, rob: 0.005, raid: 0.003, ill: 0.02 },
};
const LICENCE_FEE = 1350;
const RUBBER = 9; // üçlü paket; Amhane kapıda tek tek satar

function night(pk, h, tier) {
  const n = NIGHTS[tier];
  if (!n) return "Öyle bir yer yok.";
  if (h.age() < 18) return "Bu kapı on sekiz yaşından küçüklere açılmaz.";
  if (tier === "amhane" && pk.body.sti?.seen) return "Kapıdaki hemşire seni geri çevirdi: önce tedavi, sonra Amhane.";
  // Amhane'de kural: kondomsuz olmaz. Yanında yoksa kapıda bir tane satılır.
  const kapida = tier === "amhane" && !has(pk, "kondom") ? RUBBER / 3 : 0;
  if (h.cash() < money(h, n.price + kapida)) return `${n.label} ${tl(h, n.price + kapida)}; cebinde ${h.fmt(h.cash())} var.`;
  if (kapida) { h.pay(money(h, kapida), "Amhane · prezervatif"); pk.inv.kondom = 1; }
  h.pay(money(h, n.price), n.label);
  pk.done.night = (pk.done.night ?? 0) + 1;
  h.mood(n.moral);
  h.energy(-10);
  // baskın, ne ödendiyse ödensin, geceyi hücrede bitirir
  if (h.rand() < n.raid) {
    bumpStat(pk, "itibar", -5);
    h.mood(-n.moral - 6);
    hold(pk, h, "nezaret", 12 * 60);
    say(pk, h, `Gece ${n.label.toLocaleLowerCase("tr")} basılmış; alınanlar arasında tanıdık bir yüz de varmış.`);
    return "Kapı kırıldı, içerisi polis doldu. Sabaha kadar karakolda ifade vereceksin.";
  }
  pk.done.strayed = (pk.done.strayed ?? 0) + 1;
  const out = [`Geceyi orada geçirdin (${tl(h, n.price)}).`];
  if (h.rand() < n.rob * (armed(pk) ? 0.4 : 1)) {
    const lost = Math.floor(h.cash() * (0.25 + h.rand() * 0.25));
    if (lost > 0) h.pay(lost, "Gece · kaybolan para");
    h.mood(-8);
    out.push(`Çıkarken cüzdanın hafiflemişti: ${h.fmt(lost)} yok.`);
  }
  const condom = has(pk, "kondom") > 0;
  if (condom && --pk.inv.kondom <= 0) delete pk.inv.kondom;
  catchSti(pk, h, n.ill, condom); // sonraki günlerde kendini belli eder, ya da hiç etmez
  if (h.rand() < 0.08) {
    bumpStat(pk, "itibar", -2);
    say(pk, h, "Biri gece yarısı oralarda görülmüş; mahallede fısıltı var.");
    out.push("Dönerken biri seni tanıdı.");
  }
  return out.join(" ");
}

function licence(pk, h) {
  const m = h.now();
  if (pk.law.ruhsat === 2) return "Ruhsatın var.";
  if (pk.law.ruhsat === 1) return `Dosyan Emniyet'te; ${dateText(h, pk.law.ruhsatAt)} çıkar.`;
  if (h.age() < 21) return "Ruhsat için 21 yaşını doldurmuş olman gerekir.";
  if (pk.law.sabika) return "Sabıka kaydın var; ruhsat çıkmaz.";
  if (h.healthValue() < 40) return "Sağlık kurulu raporun çıkmaz; önce toparlan.";
  if (h.cash() < money(h, LICENCE_FEE)) return `Harç ve rapor masrafı ${tl(h, LICENCE_FEE)} tutuyor.`;
  h.pay(money(h, LICENCE_FEE), "Bulundurma ruhsatı · harç ve rapor");
  // daireleri bilen daha az bekler
  const days = Math.max(7, Math.round(30 - pk.stats.nufuz / 3));
  pk.law.ruhsat = 1;
  pk.law.ruhsatAt = m + days * DAY;
  return `Bulundurma ruhsatı dosyan verildi; harç ${tl(h, LICENCE_FEE)}. Yaklaşık ${days} gün sürer.`;
}
const dateText = (h, m) => {
  const days = Math.max(0, Math.ceil((m - h.now()) / DAY));
  return days <= 0 ? "bugün" : days === 1 ? "yarın" : `${days} gün sonra`;
};

// ---------------------------------------------------------------------------------------------
// Kumar. Zar dünyanın zarıdır; oranlar gerçektir: tek sıfırlı çark, 17'de duran krupiye,
// liranın 28 kuruşunu kesen ganyan. Uzun vadede kasa kazanır.

export const STAKES = { rulet: [5, 25, 100], bj: [10, 50, 200], poker: [20, 100, 400], at: [2, 10, 50] };
function gambleMood(pk, h, net, staked) {
  h.mood(net > 0 ? Math.min(8, 1 + (net / Math.max(money(h, 20), staked)) * 2) : Math.max(-6, -1 - staked / money(h, 150)));
  pk.body.dep.kumar = Math.min(100, (pk.body.dep.kumar ?? 0) + 0.6 + (net > 0 ? 0.6 : 0));
  pk.gm.count++;
  pk.gm.net = Math.round(pk.gm.net + net);
}
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const ROULETTE = {
  kirmizi: ["Kırmızı", 1, (n) => RED.has(n)],
  siyah: ["Siyah", 1, (n) => n > 0 && !RED.has(n)],
  tek: ["Tek", 1, (n) => n % 2 === 1],
  cift: ["Çift", 1, (n) => n > 0 && n % 2 === 0],
  d1: ["1–12", 2, (n) => n >= 1 && n <= 12],
  d2: ["13–24", 2, (n) => n >= 13 && n <= 24],
  d3: ["25–36", 2, (n) => n >= 25],
  n7: ["Tek sayı: 7", 35, (n) => n === 7],
  n17: ["Tek sayı: 17", 35, (n) => n === 17],
  n0: ["Tek sayı: 0", 35, (n) => n === 0],
};
function stakeOf(h, game, tier) {
  const base = STAKES[game]?.[tier];
  return base === undefined ? 0 : money(h, base);
}
export function roulette(pk, h, bet, tier) {
  const b = ROULETTE[bet],
    amount = stakeOf(h, "rulet", tier);
  if (!b || !amount) return "Böyle bir bahis yok.";
  if (h.cash() < amount) return `Cebinde ${h.fmt(h.cash())} var.`;
  const n = rint(h, 0, 36),
    colour = n === 0 ? "yeşil" : RED.has(n) ? "kırmızı" : "siyah",
    win = b[2](n),
    net = win ? amount * b[1] : -amount;
  if (win) h.gain(net, "Rulet · kazanç");
  else h.pay(amount, "Rulet · kayıp");
  gambleMood(pk, h, net, amount);
  return `Top döndü: ${n} ${colour}. ${win ? `${b[0]} tuttu, ${h.fmt(net)} kazandın.` : `${b[0]} tutmadı, ${h.fmt(amount)} gitti.`}`;
}

const draw = (h) => rint(h, 1, 13);
export function handValue(cards) {
  let v = 0,
    aces = 0;
  for (const c of cards) {
    v += c === 1 ? 11 : Math.min(10, c);
    if (c === 1) aces++;
  }
  while (v > 21 && aces--) v -= 10;
  return v;
}
const FACE = ["", "As", "2", "3", "4", "5", "6", "7", "8", "9", "10", "Vale", "Kız", "Papaz"];
export const cardsText = (cards) => `${cards.map((c) => FACE[c]).join(" · ")} · toplam ${handValue(cards)}`;
export function blackjack(pk, h, act, tier) {
  if (act === "deal") {
    if (pk.gm.bj) return "Önce elindeki eli bitir.";
    const amount = stakeOf(h, "bj", tier);
    if (!amount) return "Böyle bir bahis yok.";
    if (h.cash() < amount) return `Cebinde ${h.fmt(h.cash())} var.`;
    h.pay(amount, "Blackjack · bahis");
    pk.gm.bj = { stake: amount, me: [draw(h), draw(h)], dealer: [draw(h), draw(h)] };
    if (handValue(pk.gm.bj.me) === 21) return settleBj(pk, h);
    return `Kartların: ${cardsText(pk.gm.bj.me)}. Krupiyenin açık kartı: ${FACE[pk.gm.bj.dealer[0]]}.`;
  }
  const g = pk.gm.bj;
  if (!g) return "Önce bahsini koy, kâğıtlar dağıtılsın.";
  if (act === "double") {
    if (g.me.length !== 2) return "İkiye katlama yalnız ilk iki kâğıtta olur.";
    if (h.cash() < g.stake) return "İkiye katlayacak paran yok.";
    h.pay(g.stake, "Blackjack · ikiye katlama");
    g.stake *= 2;
    g.me.push(draw(h));
    return settleBj(pk, h);
  }
  if (act === "hit") {
    g.me.push(draw(h));
    if (handValue(g.me) >= 21) return settleBj(pk, h);
    return `Çektin: ${cardsText(g.me)}. Krupiyenin açık kartı: ${FACE[g.dealer[0]]}.`;
  }
  if (act === "stand") return settleBj(pk, h);
  return "Çek, dur ya da ikiye katla.";
}
function settleBj(pk, h) {
  const g = pk.gm.bj,
    me = handValue(g.me);
  if (me <= 21) while (handValue(g.dealer) < 17) g.dealer.push(draw(h));
  const d = handValue(g.dealer),
    natural = me === 21 && g.me.length === 2 && !(d === 21 && g.dealer.length === 2);
  const back = me > 21 ? 0 : natural ? Math.floor(g.stake * 2.5) : d > 21 || me > d ? g.stake * 2 : me === d ? g.stake : 0;
  if (back) h.gain(back, "Blackjack · ödeme");
  const net = back - g.stake;
  gambleMood(pk, h, net, g.stake);
  pk.gm.bj = null;
  const head = `Sen: ${cardsText(g.me)}. Krupiye: ${cardsText(g.dealer)}. `;
  return head + (me > 21 ? `Battın; ${h.fmt(g.stake)} gitti.` : natural ? `Blackjack! ${h.fmt(net)} kazandın.` : net > 0 ? `Kazandın: ${h.fmt(net)}.` : net === 0 ? "Berabere; paran geri geldi." : `Krupiye aldı; ${h.fmt(g.stake)} gitti.`);
}

const SUIT = ["♠", "♥", "♦", "♣"],
  RANK = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "V", "K", "P", "A"];
export const cardName = (c) => `${RANK[c % 13]}${SUIT[Math.floor(c / 13)]}`;
const HAND_NAMES = ["yüksek kart", "per", "döper", "üçlü", "kent", "renk", "ful", "kare", "floş"];
export function pokerRank(hand) {
  const ranks = hand.map((c) => c % 13).sort((a, b) => b - a),
    flush = hand.every((c) => Math.floor(c / 13) === Math.floor(hand[0] / 13)),
    counts = new Map();
  for (const r of ranks) counts.set(r, (counts.get(r) ?? 0) + 1);
  const groups = [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0]),
    shape = groups.map((g) => g[1]).join(""),
    wheel = ranks.join() === "12,3,2,1,0",
    straight = groups.length === 5 && (ranks[0] - ranks[4] === 4 || wheel),
    order = wheel ? [3, 2, 1, 0, -1] : groups.map((g) => g[0]);
  const cat = straight && flush ? 8 : shape === "41" ? 7 : shape === "32" ? 6 : flush ? 5 : straight ? 4 : shape === "311" ? 3 : shape === "221" ? 2 : shape === "2111" ? 1 : 0;
  return [cat, ...order];
}
const beats = (a, b) => {
  for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] ?? -1) !== (b[i] ?? -1)) return (a[i] ?? -1) - (b[i] ?? -1);
  return 0;
};
export const handName = (hand) => HAND_NAMES[pokerRank(hand)[0]];
export function poker(pk, h, act, tier) {
  if (act === "deal") {
    if (pk.gm.poker) return "Masada açık elin var.";
    const amount = stakeOf(h, "poker", tier);
    if (!amount) return "Böyle bir bahis yok.";
    if (h.cash() < amount) return `Cebinde ${h.fmt(h.cash())} var.`;
    // gerçek bir desteyi dünyanın zarıyla kar
    const deck = Array.from({ length: 52 }, (_, i) => i);
    for (let i = 51; i > 0; i--) {
      const j = rint(h, 0, i);
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    h.pay(amount, "Poker · giriş");
    pk.gm.poker = { ante: amount, hand: deck.splice(0, 5), drop: [false, false, false, false, false], deck: deck.slice(0, 35) };
    return `Kâğıtların: ${pk.gm.poker.hand.map(cardName).join(" · ")} — ${handName(pk.gm.poker.hand)}. Atacaklarını işaretle, sonra değiştir.`;
  }
  const g = pk.gm.poker;
  if (!g) return "Önce masaya otur; giriş parasını koy.";
  if (act.startsWith("toggle")) {
    const i = Number(act.slice(6));
    if (i >= 0 && i < 5) g.drop[i] = !g.drop[i];
    return `Atılacaklar: ${g.hand.filter((_, k) => g.drop[k]).map(cardName).join(" · ") || "yok"}.`;
  }
  if (act !== "draw") return "Kâğıt işaretle ya da değiştir.";
  for (let i = 0; i < 5; i++) if (g.drop[i]) g.hand[i] = g.deck.shift();
  // üç müdavim aynı oyunu oynar: eşleşeni tutar, gerisini değiştirir
  let best = null;
  const shown = [];
  for (let k = 0; k < 3; k++) {
    const hand = g.deck.splice(0, 5),
      counts = new Map();
    for (const c of hand) counts.set(c % 13, (counts.get(c % 13) ?? 0) + 1);
    const made = pokerRank(hand)[0] >= 4,
      top = Math.max(...hand.map((c) => c % 13));
    for (let i = 0; i < 5 && !made; i++) if (counts.get(hand[i] % 13) < 2 && !(counts.size === 5 && hand[i] % 13 === top)) hand[i] = g.deck.shift();
    shown.push(`${["Rıfkı", "Tayfun", "Müfit"][k]}: ${handName(hand)}`);
    if (!best || beats(pokerRank(hand), pokerRank(best)) > 0) best = hand;
  }
  const cmp = beats(pokerRank(g.hand), pokerRank(best)),
    pot = g.ante * 4,
    // kasa her pottan yüzde beş keser
    back = cmp > 0 ? Math.floor(pot * 0.95) : cmp === 0 ? Math.floor((pot * 0.95) / 2) : 0,
    net = back - g.ante;
  if (back) h.gain(back, "Poker · pot");
  gambleMood(pk, h, net, g.ante);
  const text = `Elin: ${g.hand.map(cardName).join(" · ")} — ${handName(g.hand)}. ${shown.join(" · ")}. `;
  pk.gm.poker = null;
  return text + (cmp > 0 ? `Pot senin: ${h.fmt(net)} kazandın.` : cmp === 0 ? "Pot bölüşüldü." : `Kaybettin; ${h.fmt(g.ante)} gitti.`);
}

const HORSES = ["Poyraz", "Karayel", "Gülbatur", "Şimşek", "Yıldırım", "Kısmet", "Bozdoğan", "Lodos", "Akıncı", "Demirkır", "Sultan", "Cesur", "Alkım", "Tayfun", "Doru", "Küheylan", "Yağız", "Meltem", "Kasırga", "Boran", "Efe", "Zümrüt", "Bora", "Şahin"];
export const RACE_TIMES = [hm(13, 30), hm(14, 15), hm(15), hm(15, 45), hm(16, 30), hm(17, 15)];
export const RACE_NAMES = ["Birinci", "İkinci", "Üçüncü", "Dördüncü", "Beşinci", "Altıncı"];
/** Günün bülteni yalnız tarihe bağlıdır; tahta bütün gün aynı okunur. */
export function racesOf(day) {
  return RACE_TIMES.map((time, r) => {
    const n = 6 + Math.floor(hash(day, r, 1) * 3),
      first = Math.floor(hash(day, r, 2) * HORSES.length),
      power = Array.from({ length: n }, (_, i) => 0.4 + hash(day, r, 10 + i) ** 2 * 3),
      sum = power.reduce((a, b) => a + b, 0);
    return {
      time,
      // ganyan her liranın yetmiş iki kuruşunu dağıtır
      horses: power.map((s, i) => ({ name: HORSES[(first + i * 5) % HORSES.length], p: s / sum, odds: Math.max(1.1, Math.round((0.72 / (s / sum)) * 20) / 20) })),
    };
  });
}
const ODDS = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const oddsText = (n) => ODDS.format(n);
export function betHorse(pk, h, race, horse, tier) {
  const m = h.now(),
    card = racesOf(dayOf(m))[race],
    amount = stakeOf(h, "at", tier);
  if (!card || !card.horses[horse] || !amount) return "Böyle bir koşu yok.";
  if (!h.timeless && h.tod() >= card.time) return "Bu koşu başladı; gişe kapandı.";
  if (h.cash() < amount) return `Cebinde ${h.fmt(h.cash())} var.`;
  h.pay(amount, "Ganyan · bilet");
  pk.gm.bets.push({ day: dayOf(m), race, horse, stake: amount });
  const text = `${RACE_NAMES[race]} koşu, ${card.horses[horse].name} ganyan: ${h.fmt(amount)} yattı. Tutarsa ${oddsText(card.horses[horse].odds)} verir.`;
  // haftalık oyunlarda koşu bilet kesildikten hemen sonra izlenir
  return h.timeless ? `${text} ${runRace(pk, h, dayOf(m), race)}` : text;
}
function runRace(pk, h, day, r) {
  if (!pk.gm.bets.some((b) => b.day === day && b.race === r)) return "";
  const card = racesOf(day)[r];
  let roll = h.rand(),
    winner = 0;
  for (let i = 0; i < card.horses.length; i++) {
    roll -= card.horses[i].p;
    if (roll < 0) {
      winner = i;
      break;
    }
  }
  let staked = 0,
    back = 0;
  for (const b of pk.gm.bets) {
    if (b.day !== day || b.race !== r) continue;
    staked += b.stake;
    if (b.horse === winner) back += b.stake * card.horses[winner].odds;
  }
  pk.gm.bets = pk.gm.bets.filter((b) => !(b.day === day && b.race === r));
  back = Math.floor(back);
  if (back) h.gain(back, "Ganyan · ikramiye");
  gambleMood(pk, h, back - staked, staked);
  return `${RACE_NAMES[r]} koşuyu ${card.horses[winner].name} kazandı. ${back > 0 ? `Biletin tuttu: ${h.fmt(back)}.` : `Biletin yattı; ${h.fmt(staked)} gitti.`}`;
}

// ---------------------------------------------------------------------------------------------
// Suç ve adalet: yankesicilik, tezgâhtan aşırmak, kavga, gasp, haraç, mal satmak, gece kepenk.
// Her biri iz bırakır: tanık söylentiyi, söylenti polisi, polis dosyayı, dosya duruşmayı getirir.

export const CRIMES = {
  yankesici: { label: "Hırsızlık (yankesicilik)", days: [8, 20], fine: 1500, weight: 1 },
  tezgah: { label: "Hırsızlık (tezgâhtan)", days: [4, 12], fine: 900, weight: 1 },
  darp: { label: "Kasten yaralama", days: [8, 18], fine: 2000, weight: 2 },
  soygun: { label: "Gece vakti işyerinden hırsızlık", days: [14, 26], fine: 0, weight: 3 },
  harac: { label: "Tehdit ve haraç", days: [14, 26], fine: 0, weight: 3 },
  gasp: { label: "Yağma (gasp)", days: [24, 40], fine: 0, weight: 4 },
  ticaret: { label: "Uyuşturucu ticareti", days: [24, 40], fine: 0, weight: 4 },
  madde: { label: "Kullanmak için madde bulundurma", days: [2, 6], fine: 600, weight: 1 },
  silah: { label: "Ruhsatsız silah taşıma", days: [10, 20], fine: 0, weight: 2 },
  rusvet: { label: "Rüşvet teklifi", days: [10, 20], fine: 3000, weight: 2 },
  // SOCIAL ENGINE'deki öbür suçlar (sim/crime.ts); bu pakette henüz işlenemez, ceza cetveli aynı kalsın diye durur
  arac: { label: "Araç hırsızlığı", days: [15, 28], fine: 0, weight: 3 },
  trafik: { label: "Taksirle yaralama, olay yerini terk", days: [6, 16], fine: 1800, weight: 2 },
  kacma: { label: "Dur ihtarına uymamak", days: [3, 9], fine: 900, weight: 1 },
  kacak: { label: "Kaçak mal taşımak", days: [5, 12], fine: 1600, weight: 1 },
  calinti: { label: "Çalıntı eşya satmak", days: [4, 10], fine: 1300, weight: 1 },
  aklama: { label: "Kara para aklama", days: [16, 30], fine: 0, weight: 3 },
  nitelikli: { label: "Nitelikli hırsızlık", days: [24, 40], fine: 0, weight: 4 },
  mala: { label: "Mala zarar verme", days: [2, 6], fine: 700, weight: 1 },
  ihale: { label: "İhaleye fesat karıştırma", days: [14, 28], fine: 0, weight: 3 },
};
export const LAWYER_FEE = 2500;
export const MAX_DAYS = 45;
export const heatWord = (v) => (v >= 70 ? "her yerde aranıyorsun" : v >= 40 ? "aranıyorsun" : v >= 20 ? "polis seni tanıyor" : v > 0 ? "hakkında söylenti var" : "temiz");
export const heatStars = (v) => "★".repeat(v >= 70 ? 3 : v >= 40 ? 2 : v >= 20 ? 1 : 0);

/** Social Engine'in Daramcık sakinleri. Hepsi yetişkin ve kurgusaldır. */
export const SHOPKEEPERS = [
  ["riza", "Rıza Usta", "Karabatak Çay Ocağı"],
  ["hatice", "Hatice Abla", "Çarşı Bakkalı"],
  ["zeki", "Zeki Usta", "Rıhtım Lokantası"],
  ["sami", "Kaptan Sami", "balık tezgâhı"],
  ["ilyas", "İlyas", "simit tezgâhı"],
  ["nurettin", "Nurettin Bey", "sahaf"],
  ["arif", "Arif Usta", "terzi"],
  ["hikmet", "Hikmet Usta", "turşucu"],
  ["cemil", "Berber Cemil", "berber"],
  ["kadir", "Fırıncı Kadir", "fırın"],
  ["bayram", "Pazarcı Bayram", "pazar tezgâhı"],
  ["zeliha", "Zeliha Abla", "gözleme tezgâhı"],
];
export const PASSERSBY = [
  ["tuncay", "Tuncay"], ["emre", "Emre"], ["songul", "Songül"], ["ferhat", "Ferhat"], ["tolga", "Tolga"],
  ["gulay", "Gülay"], ["mahmut", "Mahmut"], ["selin", "Selin Hanım"], ["ozan", "Ozan"], ["aylin", "Aylin"],
  ["burak", "Burak"], ["meltem", "Meltem Hoca"], ["okan", "Okan Bey"], ["elif", "Elif"], ["nazli", "Nazlı"],
  ["yusuf", "Yusuf Reis"], ["muzeyyen", "Müzeyyen Teyze"], ["halil", "Halil Amca"], ["ismet", "İsmet Bey"],
  ["sukran", "Şükran Hanım"], ["cansu", "Cansu"], ["yildiz", "Yıldız Hanım"], ["kamil", "Kâmil"],
  ["erkan", "Erkan"], ["feride", "Feride Teyze"], ["baris", "Kurye Barış"],
];
const shopBy = (id) => SHOPKEEPERS.find(([k]) => k === id);
/** Sabit bir huy: dört komşudan biri alır. */
const buys = (id) => {
  let x = 0;
  for (const ch of id) x = (x * 31 + ch.charCodeAt(0)) % 997;
  return x % 4 === 0;
};
/** O an yakındaki kişi: saat ve kalabalık kimin geçtiğini belirler. */
function markOf(pk, h, kind) {
  const list = kind === "esnaf" ? SHOPKEEPERS : PASSERSBY,
    slot = Math.floor(h.now() / 20);
  const [id, title] = list[Math.floor(hash(slot, list.length, kind === "esnaf" ? 3 : 7) * list.length)];
  return { id, title };
}
const dark = (h) => !h.timeless && (h.tod() >= hm(21) || h.tod() < hm(5, 30));
const purse = (h, shop) => money(h, shop ? rint(h, 60, 240) : rint(h, 30, 150));
function record(pk, h, k, proof, heat) {
  pk.law.charges.push({ k, m: h.now(), proof: clamp(proof, 0.05, 0.97) });
  if (pk.law.charges.length > 24) pk.law.charges.shift();
  pk.law.heat = clamp(pk.law.heat + heat, 0, 100);
}
function hurt(pk, id, by) {
  pk.rel[id] = clamp((pk.rel[id] ?? 0) - by, -100, 100);
}

export function crimeAct(pk, h, id) {
  const l = pk.law,
    m = h.now(),
    seen = h.crowd(),
    night = dark(h),
    n = markOf(pk, h, id === "tezgah" || id === "harac" || id === "topla" ? "esnaf" : "yolcu");
  if (h.age() < 18) return "Bu işlere bulaşmak için çok gençsin.";
  if (id === "yankesici") {
    const chance = clamp(0.42 + l.racon / 200 + (seen >= 3 ? 0.12 : 0) + (night ? 0.08 : 0) - (pk.body.alkol >= 50 ? 0.2 : 0), 0.1, 0.85);
    if (h.rand() < chance) {
      const got = Math.min(purse(h, false), money(h, 400));
      h.gain(got, "Yankesicilik");
      l.racon = clamp(l.racon + 0.6, 0, 100);
      // kimse hissetmedi ama biri görmüş olabilir
      if (h.rand() < seen * 0.035) record(pk, h, "yankesici", 0.35, 6);
      else l.heat = clamp(l.heat + 1, 0, 100);
      bumpStat(pk, "maneviyat", -0.6);
      return `${n.title} fark etmedi. Cüzdanından ${h.fmt(got)} çıktı.`;
    }
    hurt(pk, n.id, 35);
    bumpStat(pk, "itibar", -4);
    record(pk, h, "yankesici", 0.85, 14);
    say(pk, h, `${n.title}, bir yankesiciyi eli cebindeyken yakalamış. Çarşı bunu konuşuyor.`);
    return `${n.title} bileğini yakaladı: "Hırsız var!" Etraf sana bakıyor.`;
  }
  if (id === "tezgah") {
    const chance = clamp(0.5 + l.racon / 250 + (seen >= 2 ? 0.1 : -0.05), 0.15, 0.8);
    if (h.rand() < chance) {
      h.appetite(-22);
      l.heat = clamp(l.heat + 1, 0, 100);
      bumpStat(pk, "maneviyat", -0.4);
      return `${n.title} arkasını dönmüşken tezgâhtan bir şeyler kaptın. Karnın doydu.`;
    }
    hurt(pk, n.id, 25);
    bumpStat(pk, "itibar", -3);
    record(pk, h, "tezgah", 0.8, 9);
    return `${n.title} gördü: "Bırak onu! Bir daha dükkânıma gelme."`;
  }
  if (id === "darp") {
    const win = h.rand() * 100 < pk.stats.guc + armed(pk) * 12 - (pk.body.alkol >= 50 ? 15 : 0);
    hurt(pk, n.id, 55);
    bumpStat(pk, "itibar", -5);
    record(pk, h, "darp", seen ? 0.85 : 0.5, seen ? 14 : 8);
    say(pk, h, `${n.title} sokakta kavgaya tutuşmuş. Araya girenler olmuş.`);
    if (win) {
      l.racon = clamp(l.racon + 2, 0, 100);
      bumpStat(pk, "guc", 0.6);
      return `${n.title} yerde kaldı. Kimse sana yaklaşmıyor ama herkes yüzünü ezberledi.`;
    }
    h.health(-9);
    h.mood(-4);
    return `${n.title} senden çevik çıktı; dudağın patladı, burnun kanıyor.`;
  }
  if (id === "gasp") {
    if (!armed(pk)) return "Elinde gösterecek bir şey olmadan kimse parasını vermez.";
    const got = purse(h, false) * (armed(pk) >= 3 ? 3 : 2);
    hurt(pk, n.id, 80);
    bumpStat(pk, "itibar", -9);
    bumpStat(pk, "maneviyat", -3);
    l.racon = clamp(l.racon + 3.5, 0, 100);
    // mağdur her zaman polise gider; seni tarif edip edemeyeceği başka iş
    record(pk, h, "gasp", seen || !night ? 0.9 : 0.55, seen || !night ? 34 : 20);
    h.gain(got, "Gasp");
    say(pk, h, `${n.title} ${night ? "gece karanlığında" : "güpegündüz"} soyulmuş. Karakola gitmiş.`);
    return `${n.title} titreyerek cebindekileri uzattı: ${h.fmt(got)}. Koşarak uzaklaştı; polise gidecek.`;
  }
  if (id === "harac") {
    if (l.rackets[n.id] !== undefined) return `${n.title} zaten sana ödüyor.`;
    const power = l.racon + pk.stats.guc * 0.4 + armed(pk) * 12 + pk.stats.nufuz * 0.3;
    if (h.rand() * 100 < power - 18) {
      l.rackets[n.id] = m;
      hurt(pk, n.id, 40);
      l.racon = clamp(l.racon + 3, 0, 100);
      bumpStat(pk, "itibar", -4);
      bumpStat(pk, "maneviyat", -2);
      l.heat = clamp(l.heat + 4, 0, 100);
      return `${n.title} gözlerini kaçırdı: "Tamam… haftada bir uğra." Dükkân artık senin koruman altında.`;
    }
    hurt(pk, n.id, 45);
    bumpStat(pk, "itibar", -5);
    record(pk, h, "harac", 0.8, 22);
    say(pk, h, `${n.title}, kendisinden haraç istendiğini anlatıyor.`);
    return `${n.title} kapıyı gösterdi: "Sen kimsin lan? Karakolu arıyorum."`;
  }
  if (id.startsWith("topla:")) {
    const who = shopBy(id.slice(6));
    if (!who || l.rackets[who[0]] === undefined) return "Sana ödeyen biri değil.";
    if (m < l.rackets[who[0]]) return `${who[1]} bu haftayı ödedi. ${dateText(h, l.rackets[who[0]])} yine gel.`;
    const got = money(h, rint(h, 150, 400));
    l.rackets[who[0]] = m + 7 * DAY;
    h.gain(got, "Haftalık zarf");
    hurt(pk, who[0], 6);
    l.heat = clamp(l.heat + 3, 0, 100);
    // er geç biri konuşur
    if (h.rand() < 0.12 - l.racon / 1200) {
      delete l.rackets[who[0]];
      record(pk, h, "harac", 0.85, 24);
      say(pk, h, `${who[1]} sonunda dayanamamış, haraç için şikâyetçi olmuş.`);
      return `${who[1]} zarfı uzattı: ${h.fmt(got)}. Ama gözlerinde bu sefer başka bir şey vardı; şikâyet etmiş.`;
    }
    return `${who[1]} zarfı uzattı: ${h.fmt(got)}.`;
  }
  if (id.startsWith("sat:")) {
    const k = id.slice(4);
    if (!DRUGS.includes(k) || has(pk, k) < 1) return "Üstünde satacak mal yok.";
    if (!buys(n.id + dayOf(m))) {
      hurt(pk, n.id, 20);
      if (h.rand() < 0.3) {
        record(pk, h, "ticaret", 0.6, 16);
        return `${n.title} yüzünü buruşturdu ve hızla uzaklaştı. Birine haber verecek gibi.`;
      }
      return `${n.title}: "Benden uzak dur."`;
    }
    const price = money(h, Math.round((STUFF[k].price * 1.7) / 5) * 5);
    pk.inv[k] = has(pk, k) - 1;
    if (pk.inv[k] <= 0) delete pk.inv[k];
    h.gain(price, "Mal satışı");
    l.racon = clamp(l.racon + 0.8, 0, 100);
    l.sold++;
    bumpStat(pk, "maneviyat", -1.2);
    if (h.rand() < 0.06 + seen * 0.02) record(pk, h, "ticaret", 0.7, 12);
    else l.heat = clamp(l.heat + 2.5, 0, 100);
    return `${n.title} parayı avucuna sıkıştırdı: ${h.fmt(price)}. ${STUFF[k].label} el değiştirdi.`;
  }
  if (id === "soygun") {
    if (!h.timeless && !(h.tod() < hm(5, 30))) return "Gece yarısından sonra, kapalı bir dükkânın kapısında olman gerek.";
    if (!has(pk, "levye")) return "Kepengi açacak bir levyen yok. Keten Sokak'taki arka kapıdan bulunur.";
    const shop = shopBy(SHOPKEEPERS[Math.floor(hash(dayOf(m), 9, 4) * 3)][0]);
    if (h.patrol() && h.rand() < 0.6) {
      record(pk, h, "soygun", 0.95, 30);
      return arrest(pk, h, `Bekçi düdüğü çaldı: ${shop[2]} kapısında suçüstü yakalandın.`);
    }
    h.energy(-12);
    if (h.rand() < clamp(0.5 + pk.stats.guc / 220 + l.racon / 300, 0.3, 0.9)) {
      const got = money(h, rint(h, 600, 2600));
      h.gain(got, "Gece işi");
      l.racon = clamp(l.racon + 4, 0, 100);
      bumpStat(pk, "maneviyat", -3);
      record(pk, h, "soygun", seen ? 0.7 : 0.25, seen ? 22 : 9);
      say(pk, h, `${shop[2]} gece soyulmuş; kasa boşaltılmış. Polis parmak izi alıyor.`);
      return `Kepenk gıcırdayarak açıldı. Kasadan ${h.fmt(got)} aldın ve karanlığa karıştın.`;
    }
    record(pk, h, "soygun", 0.5, 18);
    say(pk, h, `${shop[2]} kepengini gece zorlamışlar; alarm çalınca kaçmışlar.`);
    return "Kepenk açılmadı, alarm ötmeye başladı. Kaç!";
  }
  return "Öyle bir iş yok.";
}

/** Gözaltı: yasak olana el konur, bir gece nezaret, sonra duruşma günü. */
export function arrest(pk, h, how) {
  const l = pk.law,
    m = h.now();
  if (has(pk, "tabanca")) l.charges.push({ k: "silah", m, proof: 0.97 });
  if (DRUGS.some((k) => has(pk, k) > 0)) l.charges.push({ k: DRUGS.reduce((s, k) => s + has(pk, k), 0) >= 5 ? "ticaret" : "madde", m, proof: 0.97 });
  for (const k in pk.inv) if (STUFF[k]?.illegal || k === "levye") delete pk.inv[k];
  l.heat = 0;
  l.arrests++;
  bumpStat(pk, "itibar", -6);
  bumpStat(pk, "taninirlik", 2);
  h.mood(-8);
  const heavy = l.charges.some((c) => CRIMES[c.k].weight >= 3) || l.sabika >= 2;
  // duruşma hafta içinde, sabah onda
  const day = dayOf(m) + (heavy ? 3 : rint(h, 4, 6));
  l.trial = day * DAY + hm(10);
  l.remand = heavy;
  hold(pk, h, heavy ? "tutuklu" : "nezaret", heavy ? l.trial - m : DAY);
  say(pk, h, "Biri gözaltına alınmış; ekip otosu çarşıdan geçerken herkes baktı.");
  return `${how} ${heavy ? `Savcılık tutuklama istedi: duruşmaya kadar içeridesin (${dateText(h, l.trial)}).` : `Bir gece nezarettesin; duruşman ${dateText(h, l.trial)}, saat 10:00'da.`}`;
}

/** Mahkeme karar verir: her suçlama delile, avukata ve tanıdığa göre ya durur ya düşer. */
export function verdict(pk, h) {
  const l = pk.law,
    m = h.now(),
    soft = l.lawyer === 2 ? 0.62 : l.lawyer === 1 ? 0.9 : 1,
    pull = 1 - pk.stats.nufuz / 260;
  let days = 0,
    fine = 0;
  const guilty = [],
    cleared = [];
  // " · " ayracı çeviri motorlarının suç adlarını tek tek tanımasını sağlar
  for (const c of l.charges) {
    const def = CRIMES[c.k];
    if (h.rand() < c.proof * soft * pull) {
      guilty.push(def.label);
      if (def.weight <= 1 && l.sabika === 0) fine += def.fine;
      else days += rint(h, def.days[0], def.days[1]);
    } else cleared.push(def.label);
  }
  if (l.sabika > 0) days = Math.round(days * 1.3);
  if (l.lawyer === 2) days = Math.round(days * 0.7);
  if (l.surrendered) days = Math.round(days * 0.75);
  // tutuklulukta geçen süre cezadan düşer
  const served = l.remand ? Math.max(0, Math.round((m - (l.trial - 3 * DAY)) / DAY)) : 0;
  const total = days;
  days = clamp(days - served, 0, MAX_DAYS);
  l.charges = [];
  l.trial = 0;
  l.remand = false;
  l.lawyer = 0;
  l.surrendered = false;
  pk.held = null;
  if (!guilty.length) {
    h.mood(6);
    say(pk, h, "Mahkemeden bir beraat kararı çıkmış.");
    return "Mahkeme: delil yetersizliğinden beraat. Kapıdan serbest çıktın.";
  }
  l.sabika++;
  bumpStat(pk, "itibar", -6 - guilty.length * 2);
  bumpStat(pk, "nufuz", -3);
  let fineMoney = 0;
  if (fine) {
    fineMoney = money(h, fine);
    const paid = Math.min(h.cash(), fineMoney);
    if (paid) h.pay(paid, "Adli para cezası");
    // ödenemeyen her yüz lira bir gün yatılır
    if (paid < fineMoney) days = clamp(days + Math.ceil(((fineMoney - paid) / fineMoney) * fine / 100), 0, MAX_DAYS);
  }
  if (total > MAX_DAYS || (days === 0 && guilty.length)) l.denetim = Math.max(l.denetim, m + 180 * DAY);
  say(pk, h, `Mahkemeden bir mahkûmiyet çıkmış: ${guilty.join(" · ")}.`);
  const head = `Mahkeme: mahkûm oldun. Suçlar: ${guilty.join(" · ")}.${cleared.length ? ` Düşenler: ${cleared.join(" · ")}.` : ""}`;
  if (days > 0) {
    l.served += days;
    hold(pk, h, "cezaevi", days * DAY);
    return `${head} ${fine ? `${h.fmt(fineMoney)} adli para cezası ve ` : ""}${days} gün hapis${total > MAX_DAYS ? "; kalanı denetimli serbestlik" : ""}. Cezaevi aracı bekliyor.`;
  }
  return `${head} ${fine ? `${h.fmt(fineMoney)} adli para cezası; ` : ""}hapis cezası ertelendi, altı ay denetimli serbestlik.`;
}

export const fixCost = (pk) => 2000 * pk.law.charges.reduce((s, c) => s + CRIMES[c.k].weight, 0);
export function lawyerAct(pk, h, id) {
  const l = pk.law;
  if (id === "baro") {
    if (!l.trial) return "Açık bir davan yok.";
    if (l.lawyer) return "Zaten bir avukatın var.";
    l.lawyer = 1;
    return "Barodan bir avukat atandı. Dosyana duruşma sabahı bakacak.";
  }
  if (id === "tut") {
    if (!l.trial) return "Açık bir davan yok.";
    if (l.lawyer === 2) return "Av. Selim Bey zaten dosyanda.";
    if (h.cash() < money(h, LAWYER_FEE)) return `Vekâlet ücreti ${tl(h, LAWYER_FEE)}.`;
    h.pay(money(h, LAWYER_FEE), "Av. Selim Bey · vekâlet ücreti");
    l.lawyer = 2;
    return 'Av. Selim Bey dosyayı aldı: "Tanıkları konuşturmam. Sen ağzını açma yeter."';
  }
  if (id === "kapat") {
    if (!l.charges.length) return "Kapatılacak bir dosya yok.";
    const cost = money(h, fixCost(pk));
    if (h.cash() < cost) return `Bu iş ${h.fmt(cost)} ister; o kadar paran yok.`;
    h.pay(cost, "Dosya için zarf");
    if (h.rand() < clamp(0.2 + pk.stats.nufuz / 140, 0.1, 0.85)) {
      l.charges = [];
      l.trial = 0;
      l.remand = false;
      l.heat = Math.max(0, l.heat - 30);
      bumpStat(pk, "maneviyat", -3);
      return `Zarf el değiştirdi (${h.fmt(cost)}). Dosya "takipsizlik" kararıyla kapandı.`;
    }
    if (h.rand() < 0.3) {
      l.charges.push({ k: "rusvet", m: h.now(), proof: 0.9 });
      l.heat = clamp(l.heat + 20, 0, 100);
      return `Zarfı uzattığın memur müfettişmiş. Para gitti (${h.fmt(cost)}), dosyana rüşvet teklifi de eklendi.`;
    }
    return `Para gitti (${h.fmt(cost)}) ama dosya yerinde duruyor. "Yukarıdan soruyorlar" dediler.`;
  }
  if (id === "belge") {
    if (h.cash() < money(h, 15)) return `Adli sicil belgesi harcı ${tl(h, 15)}.`;
    h.pay(money(h, 15), "Adli sicil belgesi harcı");
    return l.sabika ? `Belge çıktı: adli sicil kaydınız VARDIR (${l.sabika} kayıt). İşverenler bunu görür.` : "Belge çıktı: adli sicil kaydınız YOKTUR.";
  }
  if (id === "teslim") {
    if (l.heat < 20 || l.trial) return "Teslim olmanı gerektiren bir durum yok.";
    l.surrendered = true;
    return arrest(pk, h, "Karakola kendi ayağınla gittin; bu, dosyana iyi hal olarak geçti.");
  }
  return "Öyle bir işlem yok.";
}

// ---------------------------------------------------------------------------------------------
// Kış: soba, kömür, soğuk gece, grip

export const heatingSeason = (h) => {
  const { mo } = h.date();
  return mo >= 11 || mo <= 3;
};
const isWinter = (h) => {
  const { mo } = h.date();
  return mo === 12 || mo <= 2;
};
export const COAL_DAY = 15;
export const COAL_ORDERS = [
  { kg: 50, price: 46 },
  { kg: 250, price: 215 },
  { kg: 1000, price: 820 },
];
export const COAL_MAX = 1500;
export const FLU_CURE = 28;
export const hasFlu = (pk, m) => (pk.body.flu ?? 0) > m;
export function heated(pk, h) {
  if (!heatingSeason(h)) return true;
  return h.stove() ? pk.coal > 0 : true;
}
export function catchFlu(pk, h, why) {
  const m = h.now(),
    b = pk.body;
  if (hasFlu(pk, m) || (b.fluSafe ?? 0) > m) return "";
  b.flu = m + rint(h, 5, 7) * DAY;
  b.fluMed = false;
  pk.done.flu = (pk.done.flu ?? 0) + 1;
  return `${why} Boğazın yanıyor, burnun akıyor: grip oldun. Eczane iki günde toparlar; yatarak da geçer ama uzun sürer.`;
}
/** Evde geçen bir gecenin sabahı: soğuk ev uykuyu, morali ve bazen sağlığı götürür. */
export function coldNight(pk, h) {
  pk.done.coldDue = 0;
  if (heated(pk, h)) return "";
  const hard = isWinter(h) ? 1 : 0.5;
  // ne kadar yatarsan yat, tutulmuş ve yorgun uyanırsın
  const cap = hard === 1 ? 65 : 75;
  if (h.energyValue() > cap) h.energy(cap - h.energyValue());
  h.mood(-3 * hard);
  h.health(-1 * hard);
  pk.done.coldNights = (pk.done.coldNights ?? 0) + 1;
  pk.done.coldAt = h.now();
  const chance = isWinter(h) ? 0.2 : hard === 1 ? 0.08 : 0.03;
  const sick = h.rand() < chance ? catchFlu(pk, h, "Soğuk odada sabahladın.") : "";
  return sick || "Soba sönük, ev buz gibiydi; doğru dürüst uyuyamadın.";
}
export function cureFlu(pk, h) {
  const m = h.now();
  if (!hasFlu(pk, m)) return "Grip değilsin.";
  if (pk.body.fluMed) return "İlacını aldın; şimdi dinlenme zamanı.";
  if (h.cash() < money(h, FLU_CURE)) return `Grip ilacı ve muayene ${tl(h, FLU_CURE)}.`;
  h.pay(money(h, FLU_CURE), "Eczane · grip ilacı");
  pk.body.flu = Math.min(pk.body.flu, m + 2 * DAY);
  pk.body.fluMed = true;
  return '"Bol sıvı, sıcak çorba; iki güne bir şeyin kalmaz," dedi eczacı Selin Hanım.';
}
function orderCoal(pk, h, kg) {
  if (!h.stove()) return "Bu evde soba yok.";
  if (!coalerOpen(h)) return "Kömürcü telefonu açmıyor; sabah sekizden akşam sekize kadar çalışır.";
  const o = COAL_ORDERS.find((x) => x.kg === kg);
  if (!o) return "Öyle bir sipariş yok.";
  if (pk.coal + o.kg > COAL_MAX) return "Kömürlükte o kadar yer yok.";
  if (h.cash() < money(h, o.price)) return `${o.kg} kg kömür ${tl(h, o.price)}; paran yetmiyor.`;
  h.pay(money(h, o.price), `Kömür · ${o.kg} kg`);
  pk.coal += o.kg;
  pk.done.coalBought = (pk.done.coalBought ?? 0) + o.kg;
  return `Kömürcü çuvalları kapının önüne bıraktı: ${o.kg} kg. Kömürlükte ${pk.coal} kg var, ${Math.floor(pk.coal / COAL_DAY)} gün yeter.`;
}

// ---------------------------------------------------------------------------------------------
// Selvili: salı pazarı, erzak ve ocak, pazarda yevmiye, hamam, muhtarlık, halı saha

export const GROCERY_MEALS = 7;
export const GROCERY_PRICE = { pazar: 24, bakkal: 35 };
export const GROCERY_MAX = 21;
export const MARKET_HAND = { pay: 40, minutes: 240, energy: 20 };
export const BATH = { yikan: { price: 30, minutes: 60, moral: 4, health: 1, energy: 8 }, kese: { price: 55, minutes: 85, moral: 7, health: 2, energy: 12 } };
export const AID = { cash: 150, coal: 250, poor: 400, poorCoal: 1200 };
export const PITCH = { price: 15, minutes: 75, energy: 25, minEnergy: 30 };

function buyGroceries(pk, h, where) {
  const price = GROCERY_PRICE[where],
    have = pk.inv.erzak ?? 0;
  if (!price) return "Burada erzak satılmıyor.";
  if (where === "pazar" && !marketOpen(h)) return "Pazar salı günleri 07:30–18:00 arası kurulur.";
  if (have + GROCERY_MEALS > GROCERY_MAX) return "Dolabın dolu; önce elindekini pişir.";
  if (h.cash() < money(h, price)) return "Paran çıkışmıyor galiba; sonra gel, konuşuruz.";
  h.pay(money(h, price), where === "pazar" ? "Salı pazarı · erzak" : "Çarşı Bakkalı · erzak");
  pk.inv.erzak = have + GROCERY_MEALS;
  pk.done.groceries = (pk.done.groceries ?? 0) + 1;
  return where === "pazar"
    ? `Pazarcı Bayram fileni doldurdu: bulgur, mercimek, domates, biraz peynir, bir paket makarna. Bir haftaya yeter, afiyet olsun. (${GROCERY_MEALS} öğünlük erzak)`
    : `Hatice Abla: "Al bakalım: pirinç, salça, yumurta, bir kalıp peynir. Pazardan pahalı ama kapında." (${GROCERY_MEALS} öğünlük erzak)`;
}
function cook(pk, h) {
  if (!(pk.inv.erzak ?? 0)) return "Dolap boş; pazardan ya da bakkaldan erzak al.";
  if (!h.atHome()) return "Ocak evde; önce eve git.";
  if (--pk.inv.erzak <= 0) delete pk.inv.erzak;
  h.appetite(-62);
  h.energy(3);
  h.mood(1.5);
  pk.done.cooked = (pk.done.cooked ?? 0) + 1;
  return `Ocakta bir tencere ${["mercimek çorbası", "bulgur pilavı", "menemen", "taze fasulye", "makarna"][dayOf(h.now()) % 5]} pişirdin. Ev yemeği gibisi yok.`;
}
function helpAtMarket(pk, h) {
  const day = dayOf(h.now());
  if (!canHelpAtMarket(h)) return "Bugünlük adam aldım, sağ ol.";
  if (pk.done.marketDay === day) return "Bugün bir tezgâhta çalıştın zaten; yarın değil, haftaya.";
  if (h.energyValue() < 30) return "Bu hâlinle kasa taşıyamazsın; dinlen, haftaya gel.";
  pk.done.marketDay = day;
  pk.done.marketWork = (pk.done.marketWork ?? 0) + 1;
  h.energy(-MARKET_HAND.energy);
  h.gain(money(h, MARKET_HAND.pay), "Salı pazarı · yevmiye");
  bumpStat(pk, "guc", 0.8);
  bumpStat(pk, "taninirlik", 0.6);
  pk.rel.bayram = clamp((pk.rel.bayram ?? 0) + 5, -100, 100);
  return `Pazarcı Bayram önlüğü uzattı. Kasaları indirdin, tartıyı kurdun, öğlene kadar bağırdın. Eline ${tl(h, MARKET_HAND.pay)} ve bir torba domates tutuşturdu.`;
}
function bathe(pk, h, kind) {
  const b = BATH[kind],
    m = h.now();
  if (!b) return "Öyle bir şey yok.";
  if (!bathOpen(h)) return "Hamam kapalı; sabah sekizden akşam dokuza kadar açık.";
  if (h.cash() < money(h, b.price)) return `${kind === "kese" ? "Kese köpük" : "Hamam"} ${tl(h, b.price)}; paran yetmiyor.`;
  h.pay(money(h, b.price), kind === "kese" ? "Selvili Çifte Hamamı · kese köpük" : "Selvili Çifte Hamamı");
  h.energy(b.energy);
  h.mood(b.moral);
  h.health(b.health);
  pk.done.hamam = (pk.done.hamam ?? 0) + 1;
  let flu = "";
  if (hasFlu(pk, m)) {
    pk.body.flu = Math.max(m + b.minutes + 60, pk.body.flu - DAY);
    flu = " Göğsün açıldı, ateşin düştü; grip bir gün erken geçecek.";
  }
  return (kind === "kese" ? "Göbek taşında terledin, Gülsüm Abla'nın tellağı keseyi bir attı, köpüğe boğdu. Hafifledin." : "Kurnanın başında sıcak suyu döktün, göbek taşında uzandın. İçin ısındı.") + flu;
}
function headman(pk, h, id) {
  const m = h.now(),
    purseNow = h.cash();
  if (!officeOpen(h)) return "Muhtarlık hafta içi 09:00–17:00 açık.";
  if (id === "cay") {
    if (pk.done.muhtarWeek === weekKey(m)) return "Bu hafta oturdunuz; Muhtar Necdet'in önünde bekleyen var.";
    pk.done.muhtarWeek = weekKey(m);
    bumpStat(pk, "nufuz", 0.8);
    bumpStat(pk, "itibar", 0.3);
    bumpStat(pk, "sosyallik", 0.3);
    pk.rel.necdet = clamp((pk.rel.necdet ?? 0) + 3, -100, 100);
    return "Muhtar Necdet iki çay söyledi; mahallenin derdini, belediyenin kulağının ağırlığını konuştunuz. “Bir işin olursa kapım açık.”";
  }
  if (id === "yardim") {
    if (purseNow >= money(h, AID.poor)) return `Yardım, eli dar olana (cebi ve hesabı ${tl(h, AID.poor)}'ün altında olana) verilir.`;
    if (pk.done.aidMonth === monthKey(h)) return "Bu ayın yardımını aldın; gelecek ay yeniden başvur.";
    pk.done.aidMonth = monthKey(h);
    h.gain(money(h, AID.cash), "Muhtarlık · nakit yardım");
    pk.done.aid = (pk.done.aid ?? 0) + 1;
    return `Dilekçeni yazdık, vakfa bildirdik. Bu aylık ${tl(h, AID.cash)} nakit yardım çıktı; utanılacak bir şey yok, herkesin başına gelir.`;
  }
  if (id === "komur") {
    if (!heatingSeason(h)) return "Kömür yardımı kasımla başlar.";
    if (!h.stove()) return "Kömür yardımı sobalı evlere veriliyor.";
    if (purseNow >= money(h, AID.poorCoal)) return "Kömür yardımı ihtiyacı olana; senin durumun buna uymuyor.";
    if (pk.done.coalAid === winterKey(h)) return "Bu kışın kömür yardımını aldın.";
    pk.done.coalAid = winterKey(h);
    pk.coal = Math.min(COAL_MAX, pk.coal + AID.coal);
    return `Belediyenin kömür yardımı listesine yazıldın; ${AID.coal} kg kömür yarın değil bugün kapında. Muhtar “sağlıcakla ısın” dedi.`;
  }
  return "Bu işlem burada yapılmıyor.";
}
function football(pk, h) {
  if (!pitchHours(h)) return "Maçlar akşam altıdan sonra; ışıklar yanınca gel.";
  if (h.snowy()) return "Saha karla kaplı; bu akşam maç yok.";
  if (h.energyValue() < PITCH.minEnergy) return "Bu yorgunlukla doksan dakika değil, beş dakika koşamazsın. Önce dinlen.";
  if (h.cash() < money(h, PITCH.price)) return `Adam başı ${tl(h, PITCH.price)}; paran yetmiyor.`;
  h.pay(money(h, PITCH.price), "Selvili halı saha");
  h.energy(-PITCH.energy);
  h.appetite(8);
  h.mood(5);
  bumpStat(pk, "guc", 1.2);
  bumpStat(pk, "sosyallik", 0.8);
  pk.done.halisaha = (pk.done.halisaha ?? 0) + 1;
  // Sahanın müdavimlerinden işte olmayanlar maça gelir; birlikte oynadıkların sana ısınır.
  const mates = residents(h).filter((r) => r.pitch && !onShift(h, r)).slice(0, 7);
  for (const r of mates) rel(pk, r.id, 3);
  const goals = rint(h, 0, 3);
  say(pk, h, `Akşam Selvili'deki maçta ${goals ? `${goals} gol atan biri` : "kalede döktüren biri"} konuşuluyor.`);
  const team = mates.length ? ` Sahada mahallenin müdavimlerinden ${mates.length} kişi de vardı.` : "";
  return (goals ? `Işıklar altında yetmiş beş dakika koştun; ${goals} gol attın. Maç sonu çaylar Erkan'dan.` : "Gol atamadın ama kaleye geçtiğinde iki penaltı çıkardın; herkes sırtını sıvazladı.") + team;
}
/** Sakin şu an mesaide mi (gece vardiyası dahil)? Haftalık oyunlarda akşam maçı mesai dışıdır. */
function onShift(h, r) {
  if (!r.job || h.timeless) return false;
  const t = h.tod(),
    { start, end, days } = r.job;
  const inside = start <= end ? t >= start && t < end : t >= start || t < end;
  return inside && Boolean(days & (1 << h.dow()));
}

// ---------------------------------------------------------------------------------------------
// İnanç, kaymakamlık ve odalar, sokak kedileri, tramvay

export const FAITHS = [["sunni", "Müslüman (Sünni)"], ["alevi", "Alevi"], ["hristiyan", "Hristiyan"], ["yahudi", "Yahudi"], ["inancsiz", "İnançsız"]];
export const TEMPLE = {
  sunni: { place: "Daramcık Camii", daily: "Vakit namazına dur", weekly: "Cuma namazına katıl", dow: 4, from: hm(12, 30), to: hm(14), alms: "Sadaka ver" },
  alevi: { place: "Daramcık Cemevi", daily: "Dedeyle muhabbete otur", weekly: "Perşembe cemine katıl", dow: 3, from: hm(19), to: hm(22), alms: "Lokma dağıt" },
  hristiyan: { place: "Aya Yorgi Kilisesi", daily: "Mum yak, dua et", weekly: "Pazar ayinine katıl", dow: 6, from: hm(9), to: hm(12), alms: "Kiliseye bağış yap" },
  yahudi: { place: "Daramcık Sinagogu", daily: "Dua et", weekly: "Şabat duasına katıl", dow: 5, from: hm(9), to: hm(12), alms: "Tzedaka ver" },
};
export const ALMS = [10, 50, 200];
function faithAct(pk, h, id) {
  const m = h.now(),
    t = TEMPLE[pk.faith];
  if (id.startsWith("din:")) {
    const to = id.slice(4);
    if (!FAITHS.some(([f]) => f === to)) return "Öyle bir inanç yok.";
    if (to === pk.faith) return "Zaten öylesin.";
    if (!pk.faith) {
      pk.faith = to;
      return `İnancın ${FAITHS.find(([f]) => f === to)[1]} olarak yazıldı.`;
    }
    if (pk.converted) return "İnsan inancını bir kez değiştirir; sen o hakkını kullandın.";
    pk.faith = to;
    pk.converted = true;
    pk.stats.maneviyat = 25;
    bumpStat(pk, "itibar", -3);
    bumpStat(pk, "taninirlik", 2);
    h.mood(5);
    say(pk, h, "Mahallede biri inancını değiştirmiş; kimi hayırlı olsun dedi, kimi yüz çevirdi.");
    return `Artık ${FAITHS.find(([f]) => f === to)[1]} olarak anılacaksın. Mahalle bunu konuşacak.`;
  }
  if (!t) {
    if (id !== "sukut") return "Bir ibadethanen yok.";
    if (pk.done.prayDay === dayOf(m)) return "Bugün yeterince kendinle kaldın.";
    pk.done.prayDay = dayOf(m);
    bumpStat(pk, "maneviyat", 1);
    h.mood(1.5);
    return "Rıhtımda sessizce oturdun, denizi dinledin.";
  }
  if (id.startsWith("sadaka:")) {
    const amount = money(h, ALMS[Number(id.slice(7))] ?? 0),
      base = ALMS[Number(id.slice(7))] ?? 0;
    if (!amount) return "Ne kadar vereceğini seç.";
    if (h.cash() < amount) return `Cebinde ${h.fmt(h.cash())} var.`;
    h.pay(amount, t.alms);
    bumpStat(pk, "maneviyat", Math.min(3, 0.4 + base / 60));
    bumpStat(pk, "itibar", Math.min(2.5, base / 120));
    h.mood(Math.min(2, base / 100));
    return `${h.fmt(amount)} verdin. Kimse görmedi; sen biliyorsun.`;
  }
  if (id === "vakit") {
    if (!h.timeless && (h.tod() < hm(5) || h.tod() >= hm(22, 30))) return `${t.place} bu saatte kapalı.`;
    if (pk.done.prayDay === dayOf(m)) return "Bugün uğradın; yarın yine gel.";
    pk.done.prayDay = dayOf(m);
    pk.done.prayed = (pk.done.prayed ?? 0) + 1;
    bumpStat(pk, "maneviyat", 1.4);
    h.mood(1.2);
    return `${t.place}: yarım saat dünyayı kapının dışında bıraktın.`;
  }
  if (id === "hafta") {
    if (pk.done.prayWeek === (h.timeless ? weekKey(m) : dayOf(m))) return "Bu hafta katıldın.";
    if (!h.timeless && (h.dow() !== t.dow || h.tod() < t.from || h.tod() >= t.to)) return "Vakti değil.";
    pk.done.prayWeek = h.timeless ? weekKey(m) : dayOf(m);
    pk.done.prayed = (pk.done.prayed ?? 0) + 1;
    bumpStat(pk, "maneviyat", 4);
    bumpStat(pk, "sosyallik", 1);
    bumpStat(pk, "itibar", 0.6);
    bumpStat(pk, "taninirlik", 0.4);
    h.mood(2);
    return `${t.place} doluydu. Çıkışta üç beş kişiyle selamlaştın; cemaat seni tanımaya başladı.`;
  }
  return "Bu burada yapılmaz.";
}
function officeAct(pk, h, id) {
  const m = h.now();
  if (!officeOpen(h)) return "Daireler hafta içi 09:00–17:00 açık.";
  if (id === "uyelik") {
    if (pk.done.uyeDay !== undefined && dayOf(m) - pk.done.uyeDay < 365) return "Bu yılın aidatını ödedin.";
    if (h.cash() < money(h, 300)) return `Yıllık aidat ${tl(h, 300)}.`;
    h.pay(money(h, 300), "Hemşehri derneği ve esnaf odası aidatı");
    pk.done.uyeDay = dayOf(m);
    bumpStat(pk, "nufuz", 4);
    bumpStat(pk, "itibar", 1);
    bumpStat(pk, "sosyallik", 1);
    return "Hemşehri derneğine ve esnaf odasına kaydoldun. Artık toplantılarda adın okunuyor, kapılar biraz daha kolay açılıyor.";
  }
  if (id === "zarf") {
    if (h.cash() < money(h, 200)) return `Zarfa koyacak ${tl(h, 200)}'ün yok.`;
    h.pay(money(h, 200), "Dairede bırakılan zarf");
    if (h.rand() < 0.06) {
      pk.law.sabika++;
      const fine = Math.min(h.cash(), money(h, 1000));
      if (fine) h.pay(fine, "Rüşvet tutanağı · ceza");
      bumpStat(pk, "itibar", -6);
      bumpStat(pk, "nufuz", -4);
      say(pk, h, "Dairede memura zarf uzatan birine tutanak tutulmuş.");
      return `Memur zarfı masaya koydu, amirini çağırdı. Tutanak tutuldu; ${tl(h, 1000)} de ceza. Bu iş sabıkana işlendi.`;
    }
    bumpStat(pk, "nufuz", 2);
    return "Zarf çekmeceye girdi. “Siz yarın bir uğrayın,” dedi memur; dosyan üste alındı.";
  }
  return "Bu işlem burada yapılmıyor.";
}
export const CAT_FOOD = 12;
function feedCats(pk, h) {
  const m = h.now();
  if (pk.done.catDay === dayOf(m)) return "Kediler bugün doydu; kabın başında Tekir uyuyor.";
  if (h.cash() < money(h, CAT_FOOD)) return `Bir paket mama ${tl(h, CAT_FOOD)}.`;
  h.pay(money(h, CAT_FOOD), "Sokak kedilerine mama");
  pk.done.catDay = dayOf(m);
  pk.done.catFed = (pk.done.catFed ?? 0) + 1;
  h.mood(2);
  bumpStat(pk, "maneviyat", 0.3);
  const names = ["Tekir", "Duman", "Pamuk", "Zeytin", "Paşa"];
  return `Kaba mamayı döktün; ${names[dayOf(m) % names.length]} ilk geldi, diğerleri arkasından. Biri bacağına süründü.`;
}
export const TRAM_FARE = 2.3;
export const TRAM_PASS = 69;
export const TRAM_FINE = 60;
const INSPECT = 0.18;
export const hasPass = (pk, m) => (pk.tramPass ?? 0) > m;
function tramAct(pk, h, id) {
  const m = h.now();
  if (id === "abonman") {
    if (hasPass(pk, m)) return "Abonmanın zaten geçerli.";
    if (h.cash() < money(h, TRAM_PASS)) return `Abonman ${tl(h, TRAM_PASS)}; paran yetmiyor.`;
    h.pay(money(h, TRAM_PASS), "Tramvay · 30 günlük abonman");
    pk.tramPass = (dayOf(m) + 30) * DAY;
    return "Abonman kartın dolduruldu; otuz gün geçerli.";
  }
  if (!tramRuns(h)) return "Bu saatte tramvay çalışmıyor.";
  if (id === "bilet") {
    if (hasPass(pk, m)) {
      pk.done.tram = (pk.done.tram ?? 0) + 1;
      return "Abonmanını okuttun. Tramvay Çarşı Sokağı'ndan Selvili'ye tıngırdayarak gitti.";
    }
    if (h.cash() < money(h, TRAM_FARE)) return "Bilet parası çıkışmıyor.";
    h.pay(money(h, TRAM_FARE), "Tramvay bileti");
    pk.done.tram = (pk.done.tram ?? 0) + 1;
    return "Bileti bastın. Tramvay Çarşı Sokağı'ndan Selvili'ye tıngırdayarak gitti.";
  }
  if (id === "kacak") {
    pk.done.tram = (pk.done.tram ?? 0) + 1;
    if (h.rand() >= INSPECT) return "Arka kapıya yanaştın, bilet basmadın. Kimse bir şey demedi.";
    const fine = money(h, TRAM_FINE),
      paid = Math.min(h.cash(), fine);
    if (paid) h.pay(paid, "Tramvay · kaçak yolcu cezası");
    bumpStat(pk, "itibar", paid < fine ? -3 : -1.5);
    h.mood(-2);
    pk.done.tramFine = (pk.done.tramFine ?? 0) + 1;
    pk.done.tramFineAt = m;
    return paid < fine ? `Kontrolör! Biletin yok. Cebindekini (${h.fmt(paid)}) aldı, kalanı için tutanak tuttu; ilk durakta indirildin.` : `Kontrolör! Biletin yok: ${h.fmt(fine)} ceza. İlk durakta indirildin.`;
  }
  return "Öyle bir durak yok.";
}

// ---------------------------------------------------------------------------------------------
// Sarraf Agop ve yatırım masası: dolar, euro, gram altın, beş hayalî şirket, devlet tahvili.
// Piyasa 18 Nisan 2017 düzeyleriyle açılır; sonrası her iş günü yeni bir zar.

export const PACK_STOCKS = {
  DRMCK: { name: "Daramcık Holding", start: 8.4, beta: 1.0 },
  BOGAZ: { name: "Boğaz Enerji", start: 3.15, beta: 1.2 },
  ANPER: { name: "Anadolu Perakende", start: 21.5, beta: 0.8 },
  MARTI: { name: "Martı Havayolları", start: 6.8, beta: 1.5 },
  KRBTK: { name: "Karabatak Gıda", start: 12.25, beta: 0.7 },
};
const GRAMS_PER_OUNCE = 31.1035;
const FX_SPREAD = 0.004,
  GOLD_SPREAD = 0.008,
  COMMISSION = 0.002;
export const LOTS = { usd: [100, 1000], eur: [100, 1000], altin: [1, 10], stock: [100, 1000] };
export function createEco(day) {
  const stocks = {};
  for (const k in PACK_STOCKS) stocks[k] = PACK_STOCKS[k].start;
  return { day, usd: 3.65, eur: 3.91, ons: 1285, faiz: 11.4, stocks };
}
/** Oyunun para birimiyle fiyat (2017 lirası × oyunun ölçeği). */
export function quote(pk, h, k, eco = pk.eco) {
  const e = eco;
  const base = k === "usd" ? e.usd : k === "eur" ? e.eur : k === "altin" ? (e.ons * e.usd) / GRAMS_PER_OUNCE : e.stocks[k];
  return (h.px(1000) / 1000) * base;
}
const gauss = (h) => (h.rand() + h.rand() + h.rand() - 1.5) * 2;
function marketDay(pk, h, day) {
  const e = pk.eco;
  const roll = h.rand(),
    shock = roll < 0.012 ? 0.02 + h.rand() * 0.035 : roll > 0.994 ? -0.02 - h.rand() * 0.015 : 0;
  const dUsd = 0.00045 + 0.0062 * gauss(h) + shock;
  e.usd *= Math.exp(dUsd);
  e.eur *= Math.exp(0.0005 + dUsd * 0.8 + 0.004 * gauss(h));
  e.ons *= Math.exp(0.0001 + 0.0075 * gauss(h));
  const dBist = 0.0006 + 0.0115 * gauss(h) - 0.35 * dUsd;
  e.faiz = Math.max(6.5, Math.min(32, e.faiz + 0.05 * gauss(h) + dUsd * 22));
  for (const k in PACK_STOCKS) e.stocks[k] = Math.max(0.05, e.stocks[k] * Math.exp(PACK_STOCKS[k].beta * dBist + 0.011 * gauss(h)));
  e.day = day;
  if (shock > 0) say(pk, h, `Dolar bir günde ${(shock * 100).toFixed(1).replace(".", ",")} puan fırladı; döviz bürosunun önünde kuyruk var.`);
}
function trade(pk, h, verb, asset, lot) {
  const stock = Boolean(PACK_STOCKS[asset]);
  if (!pk.eco) pk.eco = createEco(dayOf(h.now()));
  if (stock ? !exchangeOpen(h) : !jewellerOpen(h)) return stock ? "Borsa kapalı; hafta içi 10:00–18:00 arası işlem yapılır." : "Dükkân kapalı.";
  const qty = (stock ? LOTS.stock : LOTS[asset])?.[lot];
  if (!qty) return "Öyle bir işlem yok.";
  const spread = stock ? COMMISSION : asset === "altin" ? GOLD_SPREAD : FX_SPREAD,
    unit = quote(pk, h, asset);
  const label = stock ? PACK_STOCKS[asset].name : { usd: "dolar", eur: "euro", altin: "gram altın" }[asset];
  if (verb === "al") {
    const cost = Math.ceil(stock ? qty * unit * (1 + spread) : qty * unit * (1 + spread));
    if (h.cash() < cost) return `${h.fmt(cost)} gerekiyor; cebinde ${h.fmt(h.cash())} var.`;
    h.pay(cost, stock ? `Borsa · alış · ${asset}` : `Sarraf Agop · alış · ${label}`);
    if (stock) pk.fin.stocks[asset] = (pk.fin.stocks[asset] ?? 0) + qty;
    else pk.fin[asset] = r2(pk.fin[asset] + qty);
    return `${qty} ${stock ? `adet ${asset}` : asset === "altin" ? "gram altın" : asset === "usd" ? "dolar" : "euro"} · alındı; ${h.fmt(cost)} ödedin.`;
  }
  const held = stock ? (pk.fin.stocks[asset] ?? 0) : pk.fin[asset];
  if (held < qty) return `Elinde o kadar ${label} yok.`;
  const got = Math.floor(qty * unit * (1 - spread));
  if (stock) {
    pk.fin.stocks[asset] -= qty;
    if (!pk.fin.stocks[asset]) delete pk.fin.stocks[asset];
  } else pk.fin[asset] = r2(pk.fin[asset] - qty);
  h.gain(got, stock ? `Borsa · satış · ${asset}` : `Sarraf Agop · satış · ${label}`);
  return `${qty} ${stock ? `adet ${asset}` : asset === "altin" ? "gram altın" : asset === "usd" ? "dolar" : "euro"} · satıldı; eline ${h.fmt(got)} geçti.`;
}
export const BOND_LOTS = [1000, 10000];
function bond(pk, h, id) {
  if (!pk.eco) pk.eco = createEco(dayOf(h.now()));
  if (!exchangeOpen(h)) return "Yatırım masası hafta içi 10:00–18:00 arası açık.";
  const m = h.now();
  if (id.startsWith("tahvil:")) {
    const amt = money(h, BOND_LOTS[Number(id.slice(7))] ?? 0);
    if (!amt) return "Öyle bir tahvil yok.";
    if (h.cash() < amt) return `Cebinde ${h.fmt(h.cash())} var.`;
    if (pk.fin.bonds.length >= 12) return "Yatırım masası daha fazla kâğıt açmıyor; önce vadesi gelenleri bekle.";
    h.pay(amt, "Devlet tahvili");
    pk.fin.bonds.push({ amount: amt, rate: r2(pk.eco.faiz), since: m, until: m + 364 * DAY });
    return `${h.fmt(amt)} tutarında bir yıllık devlet tahvili aldın; yıllık %${pk.eco.faiz.toFixed(1).replace(".", ",")}.`;
  }
  if (id === "tahvilsat") {
    const b = pk.fin.bonds.pop();
    if (!b) return "Tahvilin yok.";
    const got = Math.floor(b.amount * (1 + ((b.rate / 100) * (m - b.since)) / (365 * DAY)) * 0.99);
    h.gain(got, "Tahvil · vadesinden önce satış");
    return `Tahvil vadesinden önce satıldı; ${h.fmt(got)} aldın.`;
  }
  return "Öyle bir işlem yok.";
}

// ---------------------------------------------------------------------------------------------
// Komşular ve çarşı: tezgâhlardan yiyecek-içecek, rıhtımda olta, esnafın ayak işleri, kar küreme,
// sohbet ve bir çay ısmarlamak. Sakinler, ürünler ve satırlar Social Engine'den üretilen
// daramcik-lines verisinden gelir (host.lines).

export const BUCKET = 8;
export const FISH_PRICE = 1;
export const JOBS_PER_DAY = 4;
export const SHOVEL_MINUTES = 35;
const CATCH = ["Bir istavrit", "Bir çinekop", "Bir izmarit", "Bir kefal", "Bir istavrit"];
const VOWELS = "aıoueiöü";
export function dative(title) {
  const low = title.toLocaleLowerCase("tr");
  const v = [...low].filter((ch) => VOWELS.includes(ch));
  const last = v[v.length - 1] ?? "e";
  return `${title}'${VOWELS.includes(low.slice(-1)) ? "y" : ""}${"aıou".includes(last) ? "a" : "e"}`;
}
export function genitive(title) {
  const low = title.toLocaleLowerCase("tr");
  const v = [...low].filter((ch) => VOWELS.includes(ch));
  const vowel = { a: "ı", ı: "ı", e: "i", i: "i", o: "u", u: "u", ö: "ü", ü: "ü" }[v[v.length - 1] ?? "e"];
  return `${title}'${VOWELS.includes(low.slice(-1)) ? "n" : ""}${vowel}n`;
}
const residents = (h) => h.lines?.RESIDENTS ?? [];
const resident = (h, id) => residents(h).find((r) => r.id === id);
const pickOf = (h, list) => (list?.length ? list[Math.floor(h.rand() * list.length)] : "");
const named = (h, text) => String(text).replaceAll("{p}", h.playerName?.() || "komşu");
const tillOf = (r) => (r?.job?.spot || "").replace(/^w\./, "");
/** Esnaf tezgâhının başında mı? Haftalık oyunlarda pazarcılar dahil herkes açıktır. */
export function atStall(h, r) {
  if (!r?.job || !r.job.spot) return false;
  if (h.timeless) return true;
  const t = h.tod();
  return t >= r.job.start && t < r.job.end && Boolean(r.job.days & (1 << h.dow()));
}
const vendors = (h) => residents(h).filter((r) => r.job?.sells?.length && atStall(h, r));
const relOf = (pk, id) => pk.rel[id] ?? 0;
function rel(pk, id, by) {
  pk.rel[id] = clamp(relOf(pk, id) + by, -100, 100);
}
function meet(pk, id) {
  pk.met[id] ??= {};
  return pk.met[id];
}
/** Şu saatte karşına çıkan üç komşu: iki saatlik dilimlerde değişir. */
export function neighboursNow(h) {
  const list = residents(h).filter((r) => r.job?.kind !== "route");
  if (!list.length) return [];
  const slot = Math.floor(h.now() / 120);
  const out = [];
  for (let i = 0; out.length < Math.min(3, list.length) && i < 12; i++) {
    const r = list[Math.floor(hash(slot, i, 31) * list.length)];
    if (!out.includes(r)) out.push(r);
  }
  return out;
}
const seasonKey = (h) => {
  if (h.snowy()) return "snow";
  const { mo } = h.date();
  return mo === 12 || mo <= 2 ? "winter" : mo === 11 || mo === 3 ? "cold" : mo <= 5 ? "spring" : mo <= 8 ? "summer" : "autumn";
};
function remarkKey(pk, h) {
  const m = h.now(),
    keys = [];
  if (hasFlu(pk, m)) keys.push("flu");
  if ((pk.done.coldAt ?? -1e9) > m - DAY) keys.push("frozen");
  if (pk.body.alkol >= 50) keys.push("drunk");
  if ((pk.done.freedAt ?? -1e9) > m - 3 * DAY) keys.push("freed");
  if ((pk.done.tramFineAt ?? -1e9) > m - 2 * DAY) keys.push("fine");
  if (pk.done.shovelDay === dayOf(m)) keys.push("shovel");
  if (pk.law.heat >= 40) keys.push("wanted");
  if (pk.law.sabika > 0) keys.push("record");
  if (pk.stats.itibar >= 70) keys.push("respected");
  if (pk.stats.itibar <= 20) keys.push("disliked");
  if (pk.stats.taninirlik >= 60) keys.push("famous");
  return keys.find((k) => h.lines?.LINES?.REMARK?.[k]);
}
function talk(pk, h, id, kind) {
  const r = resident(h, id),
    L = h.lines?.LINES;
  if (!r || !L) return "Öyle biri yok.";
  const m = h.now(),
    day = dayOf(m),
    met = meet(pk, id);
  if (kind === "hal") {
    let text;
    if (!met.known) {
      met.known = day;
      met.bio = 1;
      const intro = r.job?.label ? pickOf(h, L.INTRO).replace("{job}", r.job.label) : pickOf(h, L.INTRO_FREE);
      text = `${intro.replace("{t}", r.title).replace("{n}", r.name.split(" ")[0])} ${L.BIO?.[id]?.[0] ?? ""}`.trim();
      rel(pk, id, 3);
    } else {
      const key = remarkKey(pk, h);
      const roll = h.rand();
      const working = atStall(h, r) && L.SMALL?.[`work_${tillOf(r)}`];
      text =
        key && roll < 0.35
          ? pickOf(h, L.REMARK[key])
          : relOf(pk, id) >= 8 && roll < 0.55 && L.OWN?.[id]
            ? pickOf(h, L.OWN[id])
            : working && roll < 0.8
              ? pickOf(h, L.SMALL[`work_${tillOf(r)}`])
              : pickOf(h, L.SEASON_TALK?.[seasonKey(h)] ?? L.LORE);
      rel(pk, id, met.small === day ? 0.5 : 3);
      if (met.small !== day) {
        bumpStat(pk, "sosyallik", 0.4);
        h.mood(0.3);
      }
    }
    met.small = day;
    pk.done.talks = (pk.done.talks ?? 0) + 1;
    return `${r.title}: “${named(h, text)}”`;
  }
  if (kind === "bio") {
    const bio = L.BIO?.[id] ?? [];
    if (!met.known) return talk(pk, h, id, "hal");
    if ((met.bio ?? 0) >= bio.length) return `${r.title}: “${named(h, pickOf(h, L.NO_MORE))}”`;
    const line = bio[met.bio ?? 0];
    met.bio = (met.bio ?? 0) + 1;
    rel(pk, id, 2);
    return `${r.title}: “${named(h, line)}”`;
  }
  if (kind === "haber") {
    const item = [...pk.feed].reverse().find((f) => m - f.m < 2 * DAY && f.m !== met.news);
    rel(pk, id, 1);
    if (item) {
      met.news = item.m;
      return `${r.title}: “${pickOf(h, L.NEWS_LEAD)}${item.text}”`;
    }
    return `${r.title}: “${named(h, pickOf(h, L.LORE))}”`;
  }
  if (kind === "cay") {
    const price = money(h, h.lines.ITEMS.cay.price);
    if (met.treat === day) return `${r.title}: “${named(h, pickOf(h, L.TREAT_AGAIN))}”`;
    if (h.cash() < price) return `${r.title}: “${named(h, pickOf(h, L.BUY_POOR))}”`;
    h.pay(price, `Çay ısmarladın · ${r.title}`);
    met.treat = day;
    pk.done.treat = (pk.done.treat ?? 0) + 1;
    bumpStat(pk, "sosyallik", 1);
    bumpStat(pk, "itibar", 0.5);
    h.mood(0.5);
    rel(pk, id, 6);
    return `${r.title}: “${named(h, pickOf(h, L.TREAT_OK))}”`;
  }
  return "Öyle bir laf yok.";
}
function buyItem(pk, h, vendorId, itemId) {
  const r = resident(h, vendorId),
    item = h.lines?.ITEMS?.[itemId],
    L = h.lines?.LINES;
  if (!r || !item || !r.job?.sells?.includes(itemId)) return "Burada satılmıyor.";
  if (!atStall(h, r)) return `${r.title} şu an tezgâhın başında değil.`;
  if (item.cold && !heatingSeason(h)) return `${item.label} yalnız soğuk aylarda yapılıyor.`;
  const price = money(h, item.price);
  if (h.cash() < price) return `${r.title}: “${named(h, pickOf(h, L.BUY_POOR))}”`;
  h.pay(price, `${item.label} · ${r.title}`);
  h.appetite(item.hunger);
  h.energy(item.energy);
  if (item.done === "tea") h.mood(0.6);
  pk.done.bought = (pk.done.bought ?? 0) + 1;
  rel(pk, vendorId, 1);
  return `${item.label} aldın (${h.fmt(price)}). ${r.title}: “${named(h, pickOf(h, L.BUY_OK))}”`;
}
function fishing(pk, h) {
  if (pk.fish >= BUCKET) return "Kova dolu; önce balıkları Kaptan Sami'nin tezgâhına götür.";
  if (!h.timeless && (h.tod() < hm(6) || h.tod() >= hm(21))) return "Karanlıkta olta atılmaz; sabahı bekle.";
  let caught = 0;
  for (let i = 0; i < 60 && pk.fish + caught < BUCKET; i++) if (h.rand() < 0.075) caught++;
  pk.fish += caught;
  pk.done.fishCaught = (pk.done.fishCaught ?? 0) + caught;
  h.mood(caught ? 1.5 : 0.5);
  h.energy(-3);
  if (!caught) return "Bir saat bekledin; martılar senden şanslıydı. Kova boş.";
  return pk.fish >= BUCKET ? `Kova doldu (${pk.fish}). Kaptan'ın tezgâhına götür.` : `${pickOf(h, CATCH)} çektin${caught > 1 ? `, ardından ${caught - 1} balık daha` : ""}. Kovada ${pk.fish} balık var.`;
}
function sellFish(pk, h) {
  const sami = resident(h, "sami");
  if (!pk.fish) return "Kovan boş.";
  if (!sami || !atStall(h, sami)) return "Kaptan Sami tezgâhın başında değil; 08:00–18:30 arası gel.";
  const pay = money(h, pk.fish * FISH_PRICE);
  h.gain(pay, "Kaptan Sami · balık");
  pk.done.fishSold = (pk.done.fishSold ?? 0) + pk.fish;
  pk.fish = 0;
  rel(pk, "sami", 2);
  return `Kaptan Sami: “${named(h, pickOf(h, h.lines.LINES.FISH_SOLD).replace("{pay}", h.fmt(pay)))}”`;
}
function jobsLeft(pk, h) {
  const day = dayOf(h.now());
  if (pk.done.jobDay !== day) {
    pk.done.jobDay = day;
    pk.done.jobs = 0;
  }
  return JOBS_PER_DAY - pk.done.jobs;
}
function askJob(pk, h, vendorId) {
  const r = resident(h, vendorId),
    L = h.lines?.LINES;
  if (!r || !L?.PARCEL?.[tillOf(r)]) return "Bu esnafın gönderecek bir şeyi olmaz.";
  if (!atStall(h, r)) return `${r.title} şu an tezgâhın başında değil.`;
  if (pk.errand) return `${r.title}: “${named(h, pickOf(h, L.JOB_BUSY))}”`;
  if (jobsLeft(pk, h) <= 0) return `${r.title}: “${named(h, pickOf(h, L.JOB_TIRED))}”`;
  const pool = residents(h).filter((x) => x.id !== vendorId && x.job?.kind !== "route");
  if (!pool.length || h.rand() < 0.15) return `${r.title}: “${named(h, pickOf(h, L.JOB_NONE))}”`;
  const to = pickOf(h, pool);
  const pay = Math.round((4 + rint(h, 0, 6) + rint(h, 0, 4)) * (pk.stats.itibar >= 40 ? 1.15 : 1) * 2) / 2;
  pk.errand = { from: vendorId, to: to.id, what: L.PARCEL[tillOf(r)], pay, due: h.now() + 120 };
  pk.done.jobs++;
  return `${r.title}: “${named(h, pickOf(h, L.JOB_OFFER).replace("{what}", pk.errand.what).replace("{to}", dative(to.title)).replace("{pay}", tl(h, pay)).replace("{where}", "çarşı"))}”`;
}
function deliver(pk, h) {
  const e = pk.errand;
  if (!e) return "Elinde teslim edilecek bir şey yok.";
  const from = resident(h, e.from),
    to = resident(h, e.to);
  pk.errand = null;
  h.gain(money(h, e.pay), `Ayak işi · ${from?.title ?? ""}`.trim());
  pk.done.errand = (pk.done.errand ?? 0) + 1;
  bumpStat(pk, "itibar", 1.5);
  bumpStat(pk, "guc", 0.2);
  bumpStat(pk, "taninirlik", 0.3);
  rel(pk, e.to, 5);
  rel(pk, e.from, 3);
  say(pk, h, `${genitive(from?.title ?? "Esnaf")} ${e.what} ${to ? dative(to.title) : "sahibine"} ulaştırıldı.`);
  return `${to?.title ?? "Alıcı"}: “${named(h, pickOf(h, h.lines.LINES.GIVE_OK).replace("{from}", from?.title ?? ""))}”`;
}
function shovelSnow(pk, h, vendorId) {
  const r = resident(h, vendorId),
    m = h.now(),
    met = meet(pk, vendorId);
  if (!r || !r.job?.spot) return "Burada kürenecek bir kaldırım yok.";
  if (!isWinter(h)) return "Kar yok; kürek bahara kadar kenarda.";
  if (!h.timeless && (h.tod() < hm(7) || h.tod() >= hm(12))) return "Kar sabah kürenir; yedi ile öğlen arası gel.";
  if (!atStall(h, r)) return `${r.title} şu an tezgâhın başında değil.`;
  if (met.shovel === dayOf(m)) return "Bu kaldırımı bugün zaten açtın.";
  if (jobsLeft(pk, h) <= 0) return `${r.title}: “${named(h, pickOf(h, h.lines.LINES.JOB_TIRED))}”`;
  if (h.energyValue() < 15) return "Hâline bak, kürek seni kaldırmaz. Git bir çay iç, dinlen.";
  const pay = Math.round((10 + rint(h, 0, 5)) * (pk.stats.itibar >= 40 ? 1.15 : 1) * 2) / 2;
  met.shovel = dayOf(m);
  pk.done.jobs++;
  pk.done.shovel = (pk.done.shovel ?? 0) + 1;
  pk.done.shovelDay = dayOf(m);
  h.gain(money(h, pay), `Kar küreme · ${r.title}`);
  h.energy(-12);
  bumpStat(pk, "guc", 0.6);
  bumpStat(pk, "itibar", 0.8);
  rel(pk, vendorId, 4);
  say(pk, h, `Biri ${genitive(r.title)} dükkânının önündeki karı kürüyor.`);
  return `${r.title} küreği uzattı. Yarım saatte kaldırımı açtın; eline ${tl(h, pay)} sıkıştırdı: "Eksik olma."`;
}

// ---------------------------------------------------------------------------------------------
// Zaman: bedenin saati, polisin sabrı, mahkemenin takvimi, kış, ganyan, piyasa

/** İki an arasında geçen zamanı işler. Döndürdüğü metinler oyuncuya gösterilecek notlardır. */
export function elapse(pk, h, from, to) {
  const notes = [];
  if (!(to > from)) return notes;
  let t = from;
  let guard = 0;
  while (t < to && ++guard < 20000) {
    const dayEnd = (dayOf(t) + 1) * DAY;
    let end = Math.min(to, t + 30, dayEnd);
    if (pk.law.trial && pk.law.trial > t && pk.law.trial < end) end = pk.law.trial;
    const mins = end - t;
    stepBody(pk, h, t, mins, notes);
    stepLaw(pk, h, t, end, mins, notes);
    // ganyan: zamanı gelen koşular koşar
    if (!h.timeless)
      for (let r = 0; r < RACE_TIMES.length; r++) {
        const at = dayOf(t) * DAY + RACE_TIMES[r];
        if (at > t && at <= end) {
          const text = runRace(pk, h, dayOf(t), r);
          if (text) notes.push(text);
        }
      }
    t = end;
    if (t === dayEnd) stepDay(pk, h, t, notes);
  }
  pk.last = to;
  if (pk.held && to >= pk.held.until) {
    if (pk.held.why !== "hastane") pk.done.freedAt = pk.held.until;
    pk.held = null;
  }
  // ayak işi vaktinde teslim edilmezse esnaf başkasına verir
  if (pk.errand && to > pk.errand.due) {
    const from = resident(h, pk.errand.from);
    rel(pk, pk.errand.from, -3);
    bumpStat(pk, "itibar", -2);
    pk.errand = null;
    notes.push(`Geç kaldın: ${from?.title ?? "esnaf"} işi başkasına verdi.`);
  }
  return notes;
}

function stepBody(pk, h, t, mins, notes) {
  const b = pk.body,
    away = isHeld(pk, t);
  if (b.alkol > 0) {
    const was = b.alkol;
    if (b.alkol >= 50) {
      b.hang = Math.min(120, (b.hang ?? 0) + 0.5 * mins);
      h.health(-0.004 * mins);
    }
    b.alkol = Math.max(0, b.alkol - 0.22 * mins);
    // ertesi sabah: bedel etki geçerken ödenir
    if (was >= 1 && b.alkol < 1 && b.hang) {
      h.mood(-Math.min(10, b.hang / 6));
      h.energy(-Math.min(25, b.hang / 3));
      b.hang = 0;
      if (!away) notes.push("Başın çatlıyor, ağzın kuru. Dün gecenin hesabı.");
    }
  }
  for (const k of Object.keys(b.high)) {
    if (b.high[k] <= 0) continue;
    b.high[k] -= mins;
    if (k === "esrar") h.energy(-0.01 * Math.min(mins, b.high[k] + mins));
    if (k === "amfetamin") h.appetite(-0.04 * Math.min(mins, b.high[k] + mins));
    if (b.high[k] > 0) continue;
    delete b.high[k];
    // çıkan iner
    if (k === "kokain") {
      h.mood(-12);
      h.energy(-15);
      if (!away) notes.push("Etki geçti. Yerinde kocaman bir boşluk var.");
    } else if (k === "amfetamin") {
      h.mood(-9);
      h.energy(-40);
      if (!away) notes.push("Hap bıraktı; vücudun kurşun gibi.");
    } else if (k === "eroin") h.mood(-8);
    else if (k === "esrar") h.mood(-1);
    else if (NEW_AFTER[k]) {
      h.mood(NEW_AFTER[k][0]);
      h.energy(NEW_AFTER[k][1]);
    }
  }
  // kriz: alışkanlık ne kadar kötüyse, onsuz günler o kadar kötü
  for (const k of Object.keys(b.dep)) {
    if (k === "kumar") {
      if (b.dep.kumar >= 30) h.mood(-0.00008 * b.dep.kumar * mins);
      continue;
    }
    const d = withdrawal(pk, k, t);
    if (!d) continue;
    const hard = k === "eroin" ? 3 : k === "alkol" || k === "kokain" || k === "amfetamin" ? 1.4 : (NEW_HARD[k] ?? 0.5);
    h.mood(-0.00016 * d * hard * mins);
    if (k === "eroin" || k === "alkol" || k === "sakin") h.health(-0.00004 * d * hard * mins);
    h.energy(-0.00012 * d * hard * mins);
  }
  if (b.ill) h.health(-0.004 * mins);
  if (b.sti?.seen && !b.sti.med) {
    h.health(-0.0008 * mins);
    h.mood(-0.0015 * mins);
  }
  if (b.flu) {
    if (t + mins >= b.flu) {
      b.flu = 0;
      b.fluMed = false;
      b.fluSafe = t + mins + 30 * DAY;
      notes.push("Grip geçti. Başın hafifledi, iştahın yerine geldi.");
    } else {
      const k = b.fluMed ? 0.5 : 1;
      if (!away) h.energy(-0.025 * k * mins);
      h.mood(-0.002 * k * mins);
      h.health(-0.0012 * k * mins);
    }
  }
  // ayazda sokakta kalmak gribin en bilinen yoludur
  if (!away && !h.timeless && isWinter(h) && h.outdoors() && h.rand() < 1 - Math.pow(1 - 0.00005, mins)) {
    const text = catchFlu(pk, h, "Ayaz iliklerine işledi.");
    if (text) notes.push(text);
  }
}

function stepLaw(pk, h, t, end, mins, notes) {
  const l = pk.law;
  if (l.trial && end >= l.trial) {
    notes.push(verdict(pk, h));
    return;
  }
  if (isHeld(pk, t)) {
    if (pk.held.why === "cezaevi" || pk.held.why === "tutuklu") {
      // içeride: beden sertleşir, ruh sertleşmez, avlu kendi dersini verir
      bumpStat(pk, "guc", 0.0012 * mins);
      h.mood(-0.003 * mins);
      h.health(-0.0008 * mins);
      l.racon = clamp(l.racon + 0.0012 * mins, 0, 100);
    }
    return;
  }
  // gece devriyesi yanına gelirse durdurur, arar; içeride kimse aramaz
  const night = !h.timeless && (h.tod() >= hm(22) || h.tod() < hm(6));
  if ((night || h.timeless) && h.outdoors() && carriesIllegal(pk)) {
    const perMinute = (h.timeless ? 0.000008 : 0.00025) * (pk.body.alkol >= 50 || Object.keys(pk.body.high).length ? 2.5 : 1) * (h.patrol() ? 4 : 1);
    if (h.rand() < 1 - Math.pow(1 - perMinute, mins)) {
      notes.push(bust(pk, h, "üst aramasında"));
      return;
    }
  }
  if (l.heat <= 0) return;
  // sessiz bir gün kenarını alır; evde yatmak daha çok
  const home = h.atHome();
  l.heat = Math.max(0, l.heat - ((home ? 3.2 : 1.6) / DAY) * mins);
  if (l.heat < 25 || l.trial || !l.charges.length) return;
  // devriye otosu tarife uyar; bekçi yüzleri bilir
  const perMinute = (l.heat / 2600) * (h.patrol() ? 4 : 1) * (home ? (l.heat >= 70 ? 0.35 : 0.08) : 1) * (h.timeless ? 0.05 : 1);
  if (h.rand() < 1 - Math.pow(1 - perMinute, mins)) notes.push(arrest(pk, h, home ? "Sabaha karşı kapı çalındı: polis." : "Bir ekip otosu yanında durdu: “Kimlik!”"));
}

function stepDay(pk, h, t, notes) {
  const b = pk.body;
  // uzak durmak, alışkanlığın pençesini yavaş yavaş gevşetir
  for (const k of Object.keys(b.dep)) {
    if (k === "kumar") {
      b.dep.kumar = Math.max(0, b.dep.kumar - 0.8);
      if (b.dep.kumar <= 0) delete b.dep.kumar;
      continue;
    }
    if (t - (b.last[k] ?? 0) > (k === "alkol" ? 2 * DAY : (STUFF[k]?.onset ?? DAY))) {
      b.dep[k] = Math.max(0, b.dep[k] - (k === "eroin" ? 1.2 : 2));
      if (b.dep[k] <= 0) {
        delete b.dep[k];
        delete b.last[k];
      }
    }
  }
  stepSti(pk, h, t, notes);
  pk.gm.bets = pk.gm.bets.filter((x) => x.day >= dayOf(t));
  if (pk.law.ruhsat === 1 && t >= pk.law.ruhsatAt) {
    pk.law.ruhsat = 2;
    notes.push("Bulundurma ruhsatın çıktı. Av bayiinden tabancanı alabilirsin.");
  }
  // sobası sönük her gece sayılır; haftalık oyunlar bunu hafta sonunda soğuk gece olarak işler
  if (heatingSeason(h) && h.stove() && pk.coal <= 0) pk.done.coldDue = Math.min(7, (pk.done.coldDue ?? 0) + 1);
  // soba gece yarısı günün kömürünü yakar
  if (heatingSeason(h) && h.stove() && pk.coal > 0) {
    pk.coal = Math.max(0, pk.coal - COAL_DAY);
    if (!pk.coal) notes.push("Kömür bitti; soba söndü. Kömürcüyü ara.");
    else if (pk.coal < COAL_DAY * 3) notes.push(`Kömür azaldı: ${Math.ceil(pk.coal / COAL_DAY)} günlük kaldı.`);
  }
  // vadesi gelen tahvil ana para ve faiziyle döner
  const due = pk.fin.bonds.filter((x) => x.until <= t);
  if (due.length) {
    pk.fin.bonds = pk.fin.bonds.filter((x) => x.until > t);
    for (const x of due) {
      const got = Math.floor(x.amount * (1 + x.rate / 100));
      h.gain(got, "Devlet tahvili · vade");
      notes.push(`Tahvilin vadesi doldu: ${h.fmt(got)} hesabına geçti.`);
    }
  }
  // hafta içi her gün piyasa yeni bir zar atar
  if (pk.eco && !h.timeless && h.dow() < 5) marketDay(pk, h, dayOf(t));
  if (pk.eco && h.timeless) marketDay(pk, h, dayOf(t));
}

// ---------------------------------------------------------------------------------------------
// Menü: her tezgâh kendini düz veri olarak anlatır; oyunlar aynı veriyi kendi arayüzlerine döker.

const act = (id, label, minutes, off, note) => ({ id, label, minutes, ...(off ? { off } : {}), ...(note ? { note } : {}) });

export function packMenu(pk, h) {
  const m = h.now(),
    l = pk.law,
    sections = [];
  const cash = [["Cebindeki", h.fmt(h.cash())]];
  const adult = h.age() >= 18;
  const shut = !backDoorOpen(h);
  if (isHeld(pk, m)) {
    sections.push({
      id: "icerisi", title: "İçerisi", sub: HELD_TEXT[pk.held.why] ?? "Bir süre dünyadan uzaktasın.",
      lines: [["Çıkış", dateText(h, pk.held.until)], ...(l.trial ? [["Duruşma", dateText(h, l.trial)]] : [])],
      actions: [act("bekle", "Günleri say", Math.min(pk.held.until - m, 2 * DAY))],
    });
    return sections;
  }
  // üstündekiler ve beden
  const inv = Object.keys(pk.inv).map((k) => [STUFF[k] ? short(k) : k === "kondom" ? "Prezervatif" : k === "erzak" ? "Erzak · evde ocakta pişer" : k, `${pk.inv[k]} ${STUFF[k]?.verb ? "kullanımlık" : k === "erzak" ? "öğünlük" : "adet"}`]);
  const habitName = { alkol: "içki", sigara: "sigara", esrar: "esrar", amfetamin: "amfetamin", kokain: "kokain", eroin: "eroin", kumar: "kumar", bonzai: "bonzai", buz: "metamfetamin", ekstazi: "ekstazi", ketamin: "ketamin", sakin: "sakinleştirici", kapsul: "ağrı kapsülü" };
  const habits = Object.keys(pk.body.dep).filter((k) => pk.body.dep[k] >= 5).map((k) => [`Alışkanlık · ${habitName[k] ?? k}`, `${Math.round(pk.body.dep[k])}/100${withdrawal(pk, k, m) ? " · kriz" : ""}`]);
  sections.push({
    id: "canta", title: "Üstündekiler", sub: bodyLine(pk, h) || "Ayıksın, aklın başında.",
    note: habits.length ? "Alışkanlık kullandıkça artar, uzak durdukça yavaş yavaş azalır. Kriz moralini, gücünü, ağır olanlarda sağlığını yer." : undefined,
    lines: [...(inv.length ? inv : [["Cebin boş", "—"]]), ...habits],
    actions: Object.keys(pk.inv).filter((k) => STUFF[k]?.verb).map((k) => act(`use:${k}`, `${short(k)}: ${STUFF[k].verb.toLocaleLowerCase("tr")}`, k === "sigara" ? 5 : STUFF[k].alkol ? 15 : 10)),
  });
  const sick = pk.body.sti;
  // Sahaf Pasajı tezgâhları
  const buy = (id, minutes = 5) => act(`buy:${id}`, `${STUFF[id].label} · ${tl(h, STUFF[id].price)}`, minutes, adult ? undefined : "18 yaş sınırı");
  sections.push({
    id: "tekel", title: "Tekel Bayii", sub: "Sahaf Pasajı, zemin kat. Her gün 06:00–22:00; gece içki satılmaz.", lines: cash,
    closed: tekelOpen(h) ? undefined : "Saat 22:00'den sonra içki satışı yasak; bayi kapalı.",
    actions: tekelOpen(h) ? ["bira", "sarap", "raki", "sigara"].map((k) => buy(k)) : [],
  });
  sections.push({
    id: "eczane", title: "Derman Eczanesi", sub: "Pazartesiden cumartesiye 09:00–19:00. Eczacı Selin Hanım.",
    lines: [...cash], closed: pharmacyOpen(h) ? undefined : "Kapalı",
    actions: pharmacyOpen(h)
      ? [
          act("cure", sick?.known ? `Tedavi (${STI[sick.k].label}) · ${tl(h, STI[sick.k].price)}` : `Muayene ve tedavi · ${tl(h, 60)}`, 20, sick?.med ? "ilacını alıyorsun" : pk.body.ill || (sick && !sick.calm && (sick.seen || sick.known)) ? undefined : "şikâyetin yok"),
          ...(adult ? [act("tahlil", `Cinsel sağlık tahlili · ${tl(h, STI_TEST)}`, 15, pk.body.stiTest ? "sonuç bekleniyor" : sick?.known ? "ne olduğunu biliyorsun" : undefined, "Bazı hastalıklar hiç belirti vermez.")] : []),
          ...(sick?.known && !pk.done.stiTold && h.lover?.() ? [act("soyle", `${h.lover()} ile açık açık konuş`, 30)] : []),
          act("grip", `Grip ilacı · ${tl(h, FLU_CURE)}`, 15, !hasFlu(pk, m) ? "grip değilsin" : pk.body.fluMed ? "ilacını aldın" : undefined),
          act("kondom", `Prezervatif (3'lü) · ${tl(h, 9)}`, 5, adult ? undefined : "18 yaş sınırı"),
        ]
      : [],
  });
  const ruhsatState = l.ruhsat === 2 ? "var" : l.ruhsat === 1 ? `dosyada · ${dateText(h, l.ruhsatAt)}` : "yok";
  sections.push({
    id: "av", title: "Avcı Kemal · Av Bayii", sub: "Sahaf Pasajı, birinci kat. Ruhsat evrakını da takip eder.",
    note: `Bulundurma ruhsatı: 21 yaş, temiz sabıka, sağlık raporu ve ${tl(h, LICENCE_FEE)} harç. Dairelerde tanıdığı olan daha kısa bekler.`,
    lines: [...cash, ["Bulundurma ruhsatı", ruhsatState], ["Sabıka", String(l.sabika)]],
    closed: shopOpen(h) ? undefined : "Kapalı",
    actions: shopOpen(h) ? [act("ruhsat", "Ruhsat dosyası ver", 45, l.ruhsat ? "dosyan var" : undefined), act("buy:ruhsatli", `${STUFF.ruhsatli.label} · ${tl(h, STUFF.ruhsatli.price)}`, 20, l.ruhsat === 2 ? (has(pk, "ruhsatli") ? "zaten taşıyorsun" : undefined) : "ruhsat gerekli")] : [],
  });
  // ganyan
  const day = dayOf(m),
    card = racesOf(day);
  const next = card.map((r, i) => [r, i]).filter(([r]) => h.timeless || r.time > h.tod()).slice(0, h.timeless ? 1 : 2);
  const tickets = pk.gm.bets.filter((b) => b.day === day).map((b) => [`${RACE_NAMES[b.race]} koşu · ${card[b.race].horses[b.horse].name}`, h.fmt(b.stake)]);
  sections.push({
    id: "ganyan", title: "Ganyan Bayii", sub: `Sahaf Pasajı, zemin kat. Günde ${RACE_TIMES.length} koşu; gişe koşu saatinde kapanır. Oynanan her liranın 28 kuruşu kesilir.`,
    lines: [...cash, ...tickets],
    closed: !adult ? "18 yaş sınırı" : toteOpen(h) ? (next.length ? undefined : "Bugünün koşuları bitti") : "Bayi kapalı; 11:00–18:00 arası açık.",
    actions: adult && toteOpen(h)
      ? next.flatMap(([r, i]) => r.horses.flatMap((horse, k) => STAKES.at.map((_, tier) => act(`at:${i}:${k}:${tier}`, `${RACE_NAMES[i]} koşu ${h.timeless ? "" : `(${String(Math.floor(r.time / 60)).padStart(2, "0")}:${String(r.time % 60).padStart(2, "0")}) `}· ${horse.name} ${oddsText(horse.odds)} · ${tl(h, STAKES.at[tier])}`, 5))))
      : [],
  });
  // Keten Sokak, arka kapı
  if (adult) {
    sections.push({
      id: "torbaci", title: "Keten Sokak · Torbacı", sub: "Gözü hep sokağın başında. Bekçi yakındaysa iş tehlikeli.",
      note: "Yakalanırsan üstündekine el konur. İlk seferde nezaret ve bir yıl denetimli serbestlik, tekrarında içerisi.",
      lines: cash, closed: shut ? "Kapı kapalı. Gece dokuzdan sonra gel." : dealerIn(h) ? undefined : "Bu gece ortada yok",
      actions: !shut && dealerIn(h) ? DRUGS.map((k) => buy(k, 10)) : [],
    });
    sections.push({
      id: "silah", title: "Keten Sokak · Tezgâh altı", sub: "Soru sorulmaz, fiş kesilmez.",
      note: "Kaçak tabancayla aramaya takılırsan beş gün içerisi ve sabıka.",
      lines: [...cash, ["Üstünde", armed(pk) >= 3 ? "tabanca" : armed(pk) ? "sustalı" : "silah yok"]],
      closed: shut ? "Kapalı" : undefined,
      actions: shut ? [] : ["bicak", "levye", "tabanca"].map((k) => buy(k, 10)),
    });
    sections.push({
      id: "gece", title: "Keten Sokak · Gece", sub: "Hayat kadınları; dört adres, dört fiyat. Herkes yetişkin, kimse zorla durmuyor. Yer ucuzladıkça başına iş gelme ihtimali artar.",
      note: has(pk, "kondom") ? undefined : "Prezervatifin yok; hastalık kapma ihtimalin yüksek. Eczaneden alınır.",
      lines: cash, closed: shut ? "Bu saatte kimse yok" : undefined,
      actions: shut ? [] : Object.keys(NIGHTS).map((k) => act(`gece:${k}`, `${NIGHTS[k].label} · ${tl(h, NIGHTS[k].price)}`, 100, undefined, NIGHTS[k].text)),
    });
    const g = pk.gm.bj,
      k = pk.gm.poker;
    sections.push({
      id: "kumar", title: "Keten Sokak · Arka oda", sub: "Duman, yeşil çuha, kısık sesler. Kasa her zaman kazanır; baskın da her zaman mümkün.",
      note: "Rulet tek sıfırlı: renk, tek-çift bire bir; düzine bire iki; tek sayı bire otuz beş. Blackjack'te krupiye 17'de durur; blackjack bire bir buçuk öder. Poker beşli kapalı: dört kişilik masa, bir kez değiştir; kasa pottan yüzde beş keser.",
      lines: [...cash, ["Bugüne dek kumarda", h.fmt(pk.gm.net)], ...(g ? [["Senin elin", cardsText(g.me)], ["Krupiyenin açık kartı", FACE[g.dealer[0]]], ["Bahis", h.fmt(g.stake)]] : []), ...(k ? [["Elin", `${k.hand.map(cardName).join(" · ")} · ${handName(k.hand)}`], ["Giriş", h.fmt(k.ante)]] : [])],
      closed: shut ? "Kapalı" : undefined,
      actions: shut
        ? []
        : [
            ...Object.keys(ROULETTE).flatMap((b) => STAKES.rulet.map((s, tier) => act(`rulet:${b}:${tier}`, `Rulet · ${ROULETTE[b][0]} · ${tl(h, s)}`, 3))),
            ...(g
              ? [act("bj:hit", "Blackjack · kart çek", 2), act("bj:stand", "Blackjack · dur", 2), act("bj:double", "Blackjack · ikiye katla", 2, g.me.length === 2 ? undefined : "yalnız ilk iki kartta")]
              : STAKES.bj.map((s, tier) => act(`bj:deal:${tier}`, `Blackjack · bahsi koy, dağıt · ${tl(h, s)}`, 5))),
            ...(k
              ? [...k.hand.map((c, i) => act(`poker:toggle${i}`, `Poker · ${k.drop[i] ? "✕ " : ""}${cardName(c)}`, 0)), act("poker:draw", "Poker · değiştir ve aç", 10)]
              : STAKES.poker.map((s, tier) => act(`poker:deal:${tier}`, `Poker · masaya otur · ${tl(h, s)}`, 5))),
          ],
    });
    // karanlık işler
    const carried = DRUGS.filter((d) => has(pk, d) > 0);
    const racketRows = Object.keys(l.rackets).map((id) => shopBy(id)).filter(Boolean);
    sections.push({
      id: "suc", title: "Karanlık işler", sub: "Kimse bakmıyorken yapılanlar. Her biri iz bırakır: tanık, söylenti, dosya.",
      note: "Kalabalık ve karanlık el çabukluğunu kolaylaştırır; silah gösterirsen para gelir ama mağdur doğruca karakola gider. Racon, güç ve silah esnafı ikna eder. Herkes alıcı değildir; üstünde çok malla yakalanırsan suç ticarete döner. Kepenk gece yarısından sonra, levyeyle açılır.",
      lines: [["Durum", `${heatWord(l.heat)} ${heatStars(l.heat)}`.trim()], ["Racon", `${Math.round(l.racon)}/100`], ["Sabıka", String(l.sabika)], ["Duruşma", l.trial ? dateText(h, l.trial) : "yok"], ...l.charges.map((c) => [CRIMES[c.k].label, c.proof >= 0.8 ? "delil güçlü" : c.proof >= 0.5 ? "tanık var" : "şüphe"]), ...racketRows.map(([id, title]) => [`Haraç · ${title}`, m >= l.rackets[id] ? "zarf hazır" : dateText(h, l.rackets[id])])],
      actions: [
        act("suc:yankesici", "Cebine uzan", 10),
        act("suc:tezgah", "Tezgâhtan aşır", 10),
        act("suc:darp", "Yumruk at", 10),
        act("suc:gasp", "Silah göster, soy", 15, armed(pk) ? undefined : "silahın yok"),
        act("suc:harac", "Bir dükkânı korumana al", 20),
        ...racketRows.map(([id, title]) => act(`suc:topla:${id}`, `Haftalığı topla · ${title}`, 15, m >= l.rackets[id] ? undefined : "bu hafta ödedi")),
        ...carried.map((d) => act(`suc:sat:${d}`, `${short(d)} sat · ${tl(h, Math.round((STUFF[d].price * 1.7) / 5) * 5)} (${has(pk, d)} var)`, 15)),
        act("suc:soygun", "Kapalı bir dükkânın kepengini aç", 40, has(pk, "levye") ? (h.timeless || h.tod() < hm(5, 30) ? undefined : "gece yarısından sonra") : "levyen yok"),
      ],
    });
  }
  // karakol ve avukat
  sections.push({
    id: "karakol", title: "Daramcık Polis Merkezi", sub: "Karakol Meydanı, Değirmenaltı. Nöbetçi memur yirmi dört saat masada.",
    note: "Aranıyorsan kapıdan girmen yeter; kendi gelen, getirilenden iyi karşılanır ve bu dosyana iyi hal olarak geçer.",
    lines: [["Durum", `${heatWord(l.heat)} ${heatStars(l.heat)}`.trim()], ["Sabıka", String(l.sabika)], ["Gözaltı sayısı", String(l.arrests)], ["İçeride geçen gün", String(l.served)], ["Duruşma", l.trial ? dateText(h, l.trial) : "yok"]],
    actions: [act("law:teslim", "Teslim ol", 30, l.heat >= 20 && !l.trial ? undefined : "aranmıyorsun"), act("law:belge", `Adli sicil belgesi al · ${tl(h, 15)}`, 20)],
  });
  sections.push({
    id: "avukat", title: "Av. Selim Bey · Hukuk Bürosu", sub: "Sahaf Pasajı, birinci kat. Ceza davaları, icra, tapu.",
    note: "İyi bir avukat delili zayıflatır, cezayı indirir. Baro avukatı parasızdır ama dosyayı duruşma sabahı okur. Tanıdığın çoksa dosya kapanabilir; kapanmazsa para gider, yanlış kişiye denk gelirsen dosya kabarır.",
    lines: [...cash, ["Avukat", l.lawyer === 2 ? "Av. Selim Bey" : l.lawyer === 1 ? "baro avukatı" : "yok"]],
    actions: [
      act("law:baro", "Barodan avukat iste · ücretsiz", 30, !l.trial ? "açık dava yok" : l.lawyer ? "avukatın var" : undefined),
      act("law:tut", `Av. Selim Bey'i tut · ${tl(h, LAWYER_FEE)}`, 30, !l.trial ? "açık dava yok" : l.lawyer === 2 ? "zaten tuttun" : undefined),
      act("law:kapat", `Dosyayı kapattır · ${h.fmt(money(h, fixCost(pk)))}`, 30, l.charges.length ? undefined : "dosya yok"),
    ],
  });
  // Selvili
  const pazar = marketOpen(h);
  sections.push({
    id: "pazar", title: "Selvili · Salı pazarı ve bakkal", sub: "Pazar salı günleri 07:30–18:00 kurulur; Çarşı Bakkalı her gün açık.",
    lines: [...cash, ["Dolapta", pk.inv.erzak ? `${pk.inv.erzak} öğünlük erzak` : "boş"]],
    actions: [
      act("erzak:pazar", `Pazardan haftalık erzak · ${tl(h, GROCERY_PRICE.pazar)}`, 30, pazar ? undefined : "pazar salı kurulur"),
      act("erzak:bakkal", `Bakkaldan haftalık erzak · ${tl(h, GROCERY_PRICE.bakkal)}`, 10),
      act("pisir", "Ocakta yemek pişir", 25, pk.inv.erzak ? (h.atHome() ? undefined : "evde değilsin") : "erzak yok"),
      act("pazarci", `Pazarda tezgâha yardım et · ${tl(h, MARKET_HAND.pay)}`, MARKET_HAND.minutes, canHelpAtMarket(h) ? undefined : "salı sabahı 07:30–10:00"),
    ],
  });
  sections.push({
    id: "hamam", title: "Selvili Çifte Hamamı", sub: "Her gün 08:00–21:00. Natır Gülsüm Abla.", lines: cash,
    closed: bathOpen(h) ? undefined : "Kapalı",
    actions: bathOpen(h) ? [act("hamam:yikan", `Yıkan · ${tl(h, BATH.yikan.price)} · 1 saat`, BATH.yikan.minutes), act("hamam:kese", `Kese köpük · ${tl(h, BATH.kese.price)} · 1,5 saat`, BATH.kese.minutes)] : [],
  });
  sections.push({
    id: "muhtar", title: "Selvili Muhtarlığı", sub: "Hafta içi 09:00–17:00. Muhtar Necdet.", lines: cash,
    note: "Haftada bir uğrayıp mahallenin derdini konuşan, dairelerde de sözü geçen biri olur. Yardım eli dar olana verilir.",
    closed: officeOpen(h) ? undefined : "Kapalı",
    actions: officeOpen(h) ? [act("muhtar:cay", "Bir çay iç, dertleş", 30), act("muhtar:yardim", `Nakit yardım iste · ${tl(h, AID.cash)}`, 30), act("muhtar:komur", `Kömür yardımı iste · ${AID.coal} kg`, 30, h.stove() ? undefined : "sobalı evlere")] : [],
  });
  sections.push({
    id: "saha", title: "Selvili Halı Saha", sub: "Işıklar akşam altıda yanar; işletmeci Erkan.", lines: cash,
    closed: pitchHours(h) ? (h.snowy() ? "Saha karla kaplı" : undefined) : "Maçlar akşam altıdan sonra",
    actions: pitchHours(h) && !h.snowy() ? [act("saha", `Maça gir · ${tl(h, PITCH.price)} · 75 dk`, PITCH.minutes)] : [],
  });
  // kış
  if (h.stove()) {
    sections.push({
      id: "soba", title: "Isınma · soba", sub: `Soba kasımdan marta kadar yanar; günde ${COAL_DAY} kg kömür yakar. Kömür yoksa ev soğur: uykun kaçar, moralin düşer, grip kapabilirsin.`,
      lines: [["Kömürlük", pk.coal ? `${pk.coal} kg · ${Math.floor(pk.coal / COAL_DAY)} günlük` : "boş"], ["Mevsim", heatingSeason(h) ? "soba yanıyor" : "soba sönük, yaz"]],
      actions: COAL_ORDERS.map((o) => act(`komur:${o.kg}`, `Kömürcüyü ara: ${o.kg} kg · ${tl(h, o.price)}`, 10, !coalerOpen(h) ? "kömürcü 08:00–20:00" : pk.coal + o.kg > COAL_MAX ? "kömürlük dolu" : undefined)),
    });
  }
  // inanç
  const t = TEMPLE[pk.faith];
  const faithName = FAITHS.find(([f]) => f === pk.faith)?.[1] ?? "seçilmedi";
  sections.push({
    id: "ibadet", title: t ? t.place : pk.faith === "inancsiz" ? "Rıhtım" : "İbadethane", sub: `İnancın: ${faithName} · Manevi gücün ${Math.round(pk.stats.maneviyat)}/100.`,
    note: pk.faith ? "İnsan inancını ömründe bir kez değiştirir. Mahalle konuşur." : "Önce inancını yaz; mahallede bir ibadethanen olsun.",
    lines: [],
    actions: [
      ...(t
        ? [act("din:vakit", t.daily, 25), act("din:hafta", t.weekly, 75, h.timeless || (h.dow() === t.dow && h.tod() >= t.from && h.tod() < t.to) ? undefined : "vakti değil"), ...ALMS.map((a, i) => act(`din:sadaka:${i}`, `${t.alms} · ${tl(h, a)}`, 5))]
        : pk.faith === "inancsiz"
          ? [act("din:sukut", "Rıhtımda sessizce otur", 30)]
          : []),
      ...FAITHS.filter(([f]) => f !== pk.faith).map(([f, label]) => act(`din:din:${f}`, pk.faith ? `İnanç değiştir: ${label}` : `İnancın: ${label}`, 10, pk.faith && pk.converted ? "bir kez değiştirdin" : undefined)),
    ],
  });
  sections.push({
    id: "daire", title: "Kaymakamlık ve odalar", sub: "Evrak burada yürür ya da yürümez. Hafta içi 09:00–17:00.",
    note: "Dernek ve oda üyeliği yılda bir yenilenir; sözün dinlenir, ruhsat ve dosya işlerinde bekleme kısalır. Zarf hızlıdır ama yüzde altı ihtimalle tutanak, ceza ve sabıka.",
    lines: [...cash, ["Bürokratik gücün", `${Math.round(pk.stats.nufuz)}/100`]], closed: officeOpen(h) ? undefined : "Kapalı",
    actions: officeOpen(h) ? [act("daire:uyelik", `Hemşehri derneği ve esnaf odası aidatı · ${tl(h, 300)}`, 45), act("daire:zarf", `Memura zarf bırak · ${tl(h, 200)}`, 20, adult ? undefined : "18 yaş sınırı")] : [],
  });
  if (h.lines) {
    const open = vendors(h);
    const e = pk.errand;
    const winterMorning = isWinter(h) && (h.timeless || (h.tod() >= hm(7) && h.tod() < hm(12)));
    sections.push({
      id: "carsi", title: "Çarşı tezgâhları", sub: "Çay ocağı, bakkal, lokanta, balıkçı, simitçi, fırın; salı günleri Selvili pazarı. Esnaf ayak işine adam arar, kışın kaldırımın karını kürettirir.",
      note: `Günde en çok ${JOBS_PER_DAY} iş alınır; paket iki saat içinde yerine ulaşmazsa esnaf işi başkasına verir.`,
      lines: [...cash, ["Elindeki iş", e ? `${e.what} → ${resident(h, e.to)?.title ?? "?"}` : "yok"], ...(e ? [["Teslim", dateText(h, e.due) === "bugün" ? "iki saat içinde" : dateText(h, e.due)]] : [])],
      closed: open.length ? undefined : "Bu saatte açık tezgâh yok",
      actions: [
        ...(e ? [act("teslim", `Paketi teslim et · ${resident(h, e.to)?.title ?? ""}`, 20)] : []),
        ...open.flatMap((r) => [
          ...r.job.sells.map((id) => {
            const item = h.lines.ITEMS[id];
            return act(`al:${r.id}:${id}`, `${r.title} · ${item.label} · ${tl(h, item.price)}`, item.done === "ate" ? 15 : 5, item.cold && !heatingSeason(h) ? "yalnız soğuk aylarda" : undefined);
          }),
          ...(h.lines.LINES.PARCEL?.[tillOf(r)] ? [act(`is:${r.id}`, `${r.title} · iş var mı?`, 5, e ? "elinde iş var" : jobsLeft({ ...pk, done: { ...pk.done } }, h) <= 0 ? "bugünlük yeter" : undefined)] : []),
          ...(winterMorning ? [act(`kurek:${r.id}`, `${r.title} · dükkânın önündeki karı küre`, SHOVEL_MINUTES, meet({ ...pk, met: { ...pk.met } }, r.id).shovel === dayOf(m) ? "bugün kürendi" : undefined)] : []),
        ]),
      ],
    });
    sections.push({
      id: "rihtim", title: "Rıhtım · olta", sub: "İskele Meydanı'nın ucunda, martıların arasında. İstavrit, çinekop, kefal; kova dolunca Kaptan Sami alır.",
      lines: [["Kova", `${pk.fish}/${BUCKET}`], ["Bugüne dek tutulan", String(pk.done.fishCaught ?? 0)]],
      actions: [
        act("olta", "Olta at · bir saat", 60, pk.fish >= BUCKET ? "kova dolu" : !h.timeless && (h.tod() < hm(6) || h.tod() >= hm(21)) ? "hava karanlık" : undefined),
        act("balik", `Balıkları Kaptan Sami'ye sat · ${tl(h, pk.fish * FISH_PRICE)}`, 10, !pk.fish ? "kovan boş" : atStall(h, resident(h, "sami")) ? undefined : "Kaptan tezgâhta değil"),
      ],
    });
    const people = neighboursNow(h);
    sections.push({
      id: "komsu", title: "Komşular", sub: "Mahallede o an karşına çıkanlar. Hal hatır sormak, dinlemek ve bir çay ısmarlamak ilişkiyi ısıtır.",
      lines: people.map((r) => [r.title, `${r.job?.label ?? "mahalleli"} · yakınlık ${Math.round(relOf(pk, r.id))}`]),
      actions: people.flatMap((r) => [
        act(`komsu:hal:${r.id}`, `${r.title} · hal hatır sor`, 10),
        act(`komsu:bio:${r.id}`, `${r.title} · biraz kendinden bahsetsin`, 10, pk.met[r.id]?.known ? undefined : "önce tanış"),
        act(`komsu:haber:${r.id}`, `${r.title} · ne var ne yok?`, 10),
        act(`komsu:cay:${r.id}`, `${r.title} · çay ısmarla · ${tl(h, h.lines.ITEMS.cay.price)}`, 20, pk.met[r.id]?.treat === dayOf(m) ? "bugün ısmarladın" : undefined),
      ]),
    });
  }
  sections.push({
    id: "kedi", title: "Sokak kedileri", sub: "Rıhtımdaki mama kabının başında beş kedi: Tekir, Duman, Pamuk, Zeytin, Paşa.",
    lines: [["Bugüne dek beslediğin gün", String(pk.done.catFed ?? 0)]],
    actions: [act("kedi", `Mama koy · ${tl(h, CAT_FOOD)}`, 10, pk.done.catDay === dayOf(m) ? "bugün doydular" : undefined)],
  });
  sections.push({
    id: "tramvay", title: "Tramvay · Çarşı Sokağı–Selvili", sub: "Tek vagon; ilk sefer 06:00, son sefer gece yarısı. 65 yaş üstü ücretsiz.",
    note: `Abonmanla otuz gün istediğin kadar binersin. Biletsiz binersen kontrolör çıkarsa ${tl(h, TRAM_FARE)} değil ${tl(h, TRAM_FINE)} ödersin.`,
    lines: [...cash, ["Abonman", hasPass(pk, m) ? `geçerli · ${dateText(h, pk.tramPass)}` : "yok"]],
    closed: tramRuns(h) ? undefined : "Gece yarısından sabah altıya kadar tramvay çalışmaz.",
    actions: [
      act("tram:bilet", hasPass(pk, m) ? "Abonmanla bin" : `Bilet bas, bin · ${tl(h, TRAM_FARE)}`, 20, tramRuns(h) ? undefined : "sefer yok"),
      act("tram:kacak", "Arka kapıdan biletsiz bin", 20, tramRuns(h) ? undefined : "sefer yok"),
      act("tram:abonman", `30 günlük abonman · ${tl(h, TRAM_PASS)}`, 5, hasPass(pk, m) ? "abonmanın var" : undefined),
    ],
  });
  if (h.investments !== false) {
    const eco = pk.eco ?? createEco(dayOf(m));
    const row = (k, name) => [name, `${h.fmt(Math.round(quote(pk, h, k, eco) * 100) / 100)}`];
    sections.push({
      id: "sarraf", title: "Sarraf Agop · Kuyumcu & Döviz", sub: "Sahaf Pasajı, zemin kat. Pazartesiden cumartesiye 09:30–19:00.",
      note: "Dövizde alış-satış farkı binde dört, altında binde sekizdir.",
      lines: [...cash, row("usd", "Dolar"), row("eur", "Euro"), row("altin", "Gram altın"), ["Elindeki", `$${pk.fin.usd} · €${pk.fin.eur} · ${pk.fin.altin} gr`]],
      closed: jewellerOpen(h) ? undefined : "Dükkân kapalı",
      actions: jewellerOpen(h)
        ? ["usd", "eur", "altin"].flatMap((k) => LOTS[k].flatMap((q, i) => [act(`fx:al:${k}:${i}`, `${q} ${k === "altin" ? "gr altın" : k === "usd" ? "dolar" : "euro"} al`, 10), act(`fx:sat:${k}:${i}`, `${q} ${k === "altin" ? "gr altın" : k === "usd" ? "dolar" : "euro"} boz`, 10, pk.fin[k] >= q ? undefined : "elinde yok")]))
        : [],
    });
    sections.push({
      id: "borsa", title: "Daramcık Bankası · Yatırım masası", sub: "Hafta içi 10:00–18:00. Hisse alımında binde iki komisyon.",
      lines: [...Object.keys(PACK_STOCKS).map((k) => [`${k} · ${PACK_STOCKS[k].name}`, `${h.fmt(Math.round(quote(pk, h, k, eco) * 100) / 100)}${pk.fin.stocks[k] ? ` · ${pk.fin.stocks[k]} adet` : ""}`]), ["Tahvil faizi", `%${eco.faiz.toFixed(1).replace(".", ",")}`], ["Tahvillerin", String(pk.fin.bonds.length)]],
      closed: exchangeOpen(h) ? undefined : "Borsa kapalı",
      actions: exchangeOpen(h)
        ? [
            ...Object.keys(PACK_STOCKS).flatMap((k) => LOTS.stock.flatMap((q, i) => [act(`fx:al:${k}:${i}`, `${k} · ${q} adet al`, 10), act(`fx:sat:${k}:${i}`, `${k} · ${q} adet sat`, 10, (pk.fin.stocks[k] ?? 0) >= q ? undefined : "elinde yok")])),
            ...BOND_LOTS.map((a, i) => act(`tahvil:${i}`, `Bir yıllık devlet tahvili · ${tl(h, a)}`, 15)),
            act("tahvilsat", "Bir tahvili vadesinden önce sat", 15, pk.fin.bonds.length ? undefined : "tahvilin yok"),
          ]
        : [],
    });
  }
  return sections;
}

// Oyuncuya dokunan her şey; bunların hiçbiri olmadan ve paket değişmeden dönen eylem geri çevrilmiştir.
const TOUCHES = ["pay", "gain", "mood", "health", "energy", "appetite", "hold", "die", "news", "loverHears"];

/**
 * packAct ile aynı, ama geri çevrilen eylemi ayırır: parası yetmeyen, kapıdan dönen, işi olmayan oyuncu
 * o işe saat de harcamaz. İş sormak ("is:") cevabı "yok" olsa da sorulmuştur; saati gider.
 */
export function packTry(pk, h, id, before = JSON.stringify(pk)) {
  let touched = false;
  const host = { ...h };
  for (const k of TOUCHES)
    if (h[k]) host[k] = (...x) => ((touched = true), h[k](...x));
  const message = packAct(pk, host, id);
  return { message, refused: !touched && !/^(is:|bekle$)/.test(id) && JSON.stringify(pk) === before };
}

/** Bir menü eylemini uygular ve oyuncuya gösterilecek metni döndürür. */
export function packAct(pk, h, id) {
  const m = h.now();
  if (pk.done.dead) return "Bu hayat burada bitti.";
  if (isHeld(pk, m)) return id === "bekle" ? HELD_TEXT[pk.held.why] ?? "Günler geçiyor." : "İçeridesin; bekle.";
  const [head, ...rest] = id.split(":");
  const tail = rest.join(":");
  const adultOnly = new Set(["gece", "rulet", "bj", "poker", "at", "suc"]);
  if (adultOnly.has(head) && h.age() < 18) return "Bu kapı on sekiz yaşından küçüklere açılmaz.";
  if (head === "use") return consume(pk, h, tail);
  if (head === "buy") {
    const s = STUFF[tail];
    if (!s) return "Burada satılmıyor.";
    if (h.age() < 18) return "On sekiz yaşından küçüklere satış yok.";
    if (s.shop === "tekel") return tekelOpen(h) ? buyStuff(pk, h, tail, "tekel") : "Saat 22:00'den sonra içki satışı yasak; bayi kapalı.";
    if (s.shop === "av") return shopOpen(h) ? buyStuff(pk, h, tail, "av") : "Dükkân kapalı.";
    if (!backDoorOpen(h)) return "Kapı kapalı. Gece dokuzdan sonra gel.";
    if (s.shop === "torbaci") return dealerIn(h) ? buyStuff(pk, h, tail, "torbaci") : "Bu gece ortada yok.";
    return buyStuff(pk, h, tail, "silah");
  }
  if (head === "cure") return pharmacyOpen(h) ? cure(pk, h) : "Eczane kapalı.";
  if (head === "tahlil") return h.age() < 18 ? "18 yaş sınırı" : pharmacyOpen(h) ? testSti(pk, h) : "Eczane kapalı.";
  if (head === "soyle") return tellLover(pk, h);
  if (head === "grip") return pharmacyOpen(h) ? cureFlu(pk, h) : "Eczane kapalı.";
  if (head === "kondom") {
    if (!pharmacyOpen(h)) return "Eczane kapalı.";
    if (h.cash() < money(h, 9)) return `Üçlü paket ${tl(h, 9)}.`;
    h.pay(money(h, 9), "Eczane · prezervatif");
    pk.inv.kondom = has(pk, "kondom") + 3;
    return "Bir paket aldın.";
  }
  if (head === "ruhsat") return shopOpen(h) ? licence(pk, h) : "Dükkân kapalı.";
  if (head === "at") {
    if (!toteOpen(h)) return "Bayi kapalı; 11:00–18:00 arası açık.";
    const [race, horse, tier] = rest.map(Number);
    return betHorse(pk, h, race, horse, tier);
  }
  if (head === "gece") return backDoorOpen(h) ? night(pk, h, tail) : "Bu saatte kimse yok.";
  if (head === "rulet" || head === "bj" || head === "poker") {
    if (!backDoorOpen(h)) return "Kapı kapalı. Gece dokuzdan sonra gel.";
    // arada bir kapı menteşesinden çıkar
    if ((rest[0] === "deal" || head === "rulet") && bustRoll(pk, h, 0.004)) {
      const lost = (pk.gm.bj?.stake ?? 0) + (pk.gm.poker?.ante ?? 0),
        fine = Math.min(h.cash(), money(h, 225));
      pk.gm.bj = pk.gm.poker = null;
      if (fine) h.pay(fine, "Kumar cezası");
      bumpStat(pk, "itibar", -3);
      h.mood(-6);
      say(pk, h, "Keten Sokak'taki kıraathanenin arka odası basıldı; masadakilere ceza yazıldı.");
      return `Baskın! Masadaki ${h.fmt(lost)} gitti, üstüne ${h.fmt(fine)} kumar cezası yazıldı.`;
    }
    if (head === "rulet") return roulette(pk, h, rest[0], Number(rest[1]));
    if (head === "bj") return blackjack(pk, h, rest[0], Number(rest[1]));
    return poker(pk, h, rest[0], Number(rest[1]));
  }
  if (head === "suc") return crimeAct(pk, h, tail);
  if (head === "law") return lawyerAct(pk, h, tail);
  if (head === "erzak") return buyGroceries(pk, h, tail);
  if (head === "pisir") return cook(pk, h);
  if (head === "pazarci") return helpAtMarket(pk, h);
  if (head === "hamam") return bathe(pk, h, tail);
  if (head === "muhtar") return headman(pk, h, tail);
  if (head === "saha") return football(pk, h);
  if (head === "komur") return orderCoal(pk, h, Number(tail));
  if (head === "din") return faithAct(pk, h, tail);
  if (head === "daire") return officeAct(pk, h, tail);
  if (head === "kedi") return feedCats(pk, h);
  if (head === "tram") return tramAct(pk, h, tail);
  if (head === "al") return buyItem(pk, h, rest[0], rest[1]);
  if (head === "is") return askJob(pk, h, tail);
  if (head === "kurek") return shovelSnow(pk, h, tail);
  if (head === "teslim") return deliver(pk, h);
  if (head === "olta") return fishing(pk, h);
  if (head === "balik") return sellFish(pk, h);
  if (head === "komsu") return talk(pk, h, rest[1], rest[0]);
  if (head === "fx") {
    const [verb, asset, lot] = rest;
    if (asset !== "usd" && asset !== "eur" && asset !== "altin" && !PACK_STOCKS[asset]) return "Öyle bir işlem yok.";
    return trade(pk, h, verb, asset, Number(lot));
  }
  if (head === "tahvil" || head === "tahvilsat") return bond(pk, h, id);
  return "Bu işlem burada yapılmıyor.";
}

/** Menüdeki bir eylemi kimliğiyle bulur (oyunlar süre ve kapalılık nedenini buradan okur). */
export function findAction(pk, h, id) {
  for (const s of packMenu(pk, h)) {
    if (s.closed && s.actions.length === 0) continue;
    const a = s.actions.find((x) => x.id === id);
    if (a) return { ...a, section: s };
  }
  return null;
}

// ---------------------------------------------------------------------------------------------
// Doğrulama: içe aktarılan kayıtlar şekil olarak denetlenir.

const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const fin = (v, lo = -1e12, hi = 1e12) => typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi;
/** Eski paket kayıtlarına sonradan eklenen alanları tamamlar. */
export function upgradePack(pk) {
  if (pk && typeof pk === "object") {
    pk.fish ??= 0;
    pk.errand ??= null;
    pk.met ??= {};
    if (pk.body && typeof pk.body === "object") {
      pk.body.sti ??= null;
      pk.body.stiTest ??= 0;
    }
  }
  return pk;
}
export function validatePack(pk) {
  try {
    if (!isObj(pk) || pk.v !== PACK_VERSION) return false;
    if (!isObj(pk.inv) || !Object.entries(pk.inv).every(([k, n]) => (STUFF[k] || k === "kondom" || k === "erzak") && Number.isInteger(n) && n >= 0 && n <= 999)) return false;
    const b = pk.body;
    if (!isObj(b) || !fin(b.alkol, 0, 100) || !isObj(b.high) || !isObj(b.dep) || !isObj(b.last) || typeof b.ill !== "boolean" || !fin(b.flu, 0) || typeof b.fluMed !== "boolean" || !fin(b.fluSafe, 0) || !fin(b.hang, 0, 120)) return false;
    if (!Object.values(b.high).every((v) => fin(v, -1e6, 1e6)) || !Object.values(b.dep).every((v) => fin(v, 0, 100)) || !Object.values(b.last).every((v) => fin(v))) return false;
    const x = b.sti ?? null; // eski kayıtlarda bu iki alan yoktur
    if (!fin(b.stiTest ?? 0, 0) || (x !== null && !(isObj(x) && Object.hasOwn(STI, x.k) && [x.at, x.show, x.med].every((v) => fin(v, 0)) && [x.seen, x.known, x.calm].every((v) => typeof v === "boolean")))) return false;
    const l = pk.law;
    if (!isObj(l) || !["sabika", "arrests", "served", "sold"].every((k) => Number.isInteger(l[k]) && l[k] >= 0 && l[k] <= 1e6)) return false;
    if (![0, 1, 2].includes(l.ruhsat) || ![0, 1, 2].includes(l.lawyer) || !fin(l.heat, 0, 100) || !fin(l.racon, 0, 100) || !fin(l.trial, 0) || !fin(l.denetim, 0) || !fin(l.ruhsatAt, 0)) return false;
    if (typeof l.remand !== "boolean" || typeof l.surrendered !== "boolean" || !isObj(l.rackets) || !Object.entries(l.rackets).every(([k, v]) => shopBy(k) && fin(v, 0))) return false;
    if (!Array.isArray(l.charges) || l.charges.length > 24 || !l.charges.every((c) => isObj(c) && CRIMES[c.k] && fin(c.m, 0) && fin(c.proof, 0, 1))) return false;
    if (!isObj(pk.stats) || !STAT_KEYS.every((k) => fin(pk.stats[k], 0, 100))) return false;
    if (!isObj(pk.rel) || !Object.values(pk.rel).every((v) => fin(v, -100, 100))) return false;
    const g = pk.gm;
    if (!isObj(g) || !Array.isArray(g.bets) || g.bets.length > 60 || !fin(g.net) || !Number.isInteger(g.count)) return false;
    if (g.bj !== null && !(isObj(g.bj) && fin(g.bj.stake, 0) && Array.isArray(g.bj.me) && Array.isArray(g.bj.dealer))) return false;
    if (g.poker !== null && !(isObj(g.poker) && fin(g.poker.ante, 0) && Array.isArray(g.poker.hand) && g.poker.hand.length === 5 && Array.isArray(g.poker.deck))) return false;
    if (!isObj(pk.done) || !Object.values(pk.done).every((v) => fin(v))) return false;
    if (pk.held !== null && !(isObj(pk.held) && typeof pk.held.why === "string" && pk.held.why.length <= 20 && fin(pk.held.until, 0))) return false;
    if (!fin(pk.coal, 0, COAL_MAX) || !fin(pk.tramPass, 0) || typeof pk.faith !== "string" || (pk.faith && !FAITHS.some(([f]) => f === pk.faith)) || typeof pk.converted !== "boolean") return false;
    const f = pk.fin;
    if (!isObj(f) || !fin(f.usd, 0) || !fin(f.eur, 0) || !fin(f.altin, 0) || !isObj(f.stocks) || !Object.entries(f.stocks).every(([k, v]) => PACK_STOCKS[k] && Number.isInteger(v) && v >= 0) || !Array.isArray(f.bonds) || f.bonds.length > 12) return false;
    if (pk.eco !== null && !(isObj(pk.eco) && fin(pk.eco.usd, 0) && fin(pk.eco.eur, 0) && fin(pk.eco.ons, 0) && fin(pk.eco.faiz, 0) && isObj(pk.eco.stocks))) return false;
    if (!Array.isArray(pk.feed) || pk.feed.length > 24 || !pk.feed.every((x) => isObj(x) && typeof x.text === "string" && x.text.length <= 400)) return false;
    if (!Number.isInteger(pk.fish) || pk.fish < 0 || pk.fish > BUCKET) return false;
    if (pk.errand !== null && !(isObj(pk.errand) && typeof pk.errand.from === "string" && typeof pk.errand.to === "string" && typeof pk.errand.what === "string" && fin(pk.errand.pay, 0, 1000) && fin(pk.errand.due, 0))) return false;
    if (!isObj(pk.met) || Object.keys(pk.met).length > 80 || !Object.values(pk.met).every((x) => isObj(x) && Object.values(x).every((v) => fin(v)))) return false;
    return fin(pk.last, 0);
  } catch {
    return false;
  }
}
