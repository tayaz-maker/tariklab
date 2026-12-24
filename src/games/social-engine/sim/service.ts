// Military service, as it was asked of men in 2017: a letter, a postponement or a day to leave, a year away with something
// coming up about once a month, and the way back. What is left behind goes on: the rent, the debts, whoever said they would
// wait. In June 2019 the year became six months. Whoever has the money can pay for all but a few weeks of it: in the autumn
// of 2018 those born before 1994, and everybody since June 2019. Women are not asked, and nobody past forty-one.
import type { Service, World } from "../core/types.ts";
import { DAY, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf, clockText } from "../core/time.ts";
import { hash, hashStr, pick2, rnd2 } from "../core/rng.ts";
import { r2, tl } from "../core/money.ts";
import { levelIn, monthNo } from "../core/prices.ts";
import { atTime } from "../core/suffix.ts";
import { BARRACKS, BUNKS, IN_MONTHS, PAID, PRICE } from "../world/barracks.ts";
import { schoolOf } from "../world/schools.ts";
import { POSTS } from "../world/jobs.ts";
import { train } from "./rpg.ts";
import { bump, inch } from "./stats.ts";
import { chanceOf } from "./story.ts";
import { hold } from "./vice.ts";
import { rumour } from "./gossip.ts";
import { hasNumber, text } from "./phone.ts";
import { closeFor, type View, type WayOut } from "./career.ts";

const FERRY = { x: 25.5, y: 28.5 };
export const EXCUSE = 125; // lira for a postponement without a school
export const FINE = 281; // and for having let the day go by
const CALLED = ["tasra", "ogrenci"]; // the others have been, or have paid their way out abroad
export const emptyService = (): Service => ({ st: "", due: 0, until: 0, next: 0, put: 0, home: "", rent: 0, wait: "", job: null, pal: "", f: {} });

/** How things stand on the first morning. `sex` unknown: nobody is asked anything yet. */
export function serviceAtStart(w: World): void {
  const p = w.player,
    a = p.service,
    m = minuteOf(w);
  if (p.bio.sex !== "e") {
    a.st = p.bio.sex === "k" ? "muaf" : "";
    a.due = 0;
    return;
  }
  if (!CALLED.includes(p.bio.origin) || ageNow(w) >= 30) a.st = "yapti";
  else {
    a.st = "";
    a.due = m + (40 + Math.floor(hash(w.seed, 1111, 41) * 70) + Math.max(0, 20 - p.bio.age) * 365) * DAY;
  }
}
const ageNow = (w: World): number => (w.player.bio.born === undefined ? w.player.bio.age + Math.floor(dayOf(minuteOf(w)) / 365) : Math.floor((minuteOf(w) - w.player.bio.born) / (365 * DAY)));
const ymd = (m: number): string => {
  const q = dateOf(m);
  return `${q.y}-${String(q.mo).padStart(2, "0")}-${String(q.d).padStart(2, "0")}`;
};
const NEW_LAW = "2019-06-26";
/** What paying one's way costs on a day, or 0 if that cannot be done. The table is in the lira of its own days; past its end the sum goes
 *  up with everything else, twice a year. */
export function price(w: World, at = minuteOf(w)): number {
  const day = ymd(at),
    [from, lira] = PRICE.filter(([q]) => q <= day).at(-1) ?? ["", 0],
    half = (q: string): number => (Number(q.slice(0, 4)) - 2018) * 12 + (Number(q.slice(5, 7)) > 6 ? 6 : 0),
    now = levelIn(monthNo(at));
  if (!lira || (day < NEW_LAW && ageNow(w) < 25)) return 0;
  return r2((lira * (day > PRICE.at(-1)![0] ? levelIn(half(day)) / levelIn(half(from)) : 1)) / now);
}
/** In words, as people say it. */
const long = (days: number): string => (days > 200 ? "On iki ay" : days > 100 ? "Altı ay" : days > 25 ? "Bir ay" : "Yirmi bir gün");
/** The days it takes: a year, half of it for whoever has a degree; half for everybody from 26 June 2019. */
export function term(w: World, at = minuteOf(w)): number {
  return w.player.service.f.bed || (ymd(at) >= NEW_LAW || w.player.school.level >= 3 ? 182 : 365);
}
/** Somebody who studies is not called away from it, up to an age. */
const studying = (w: World): boolean => {
  const a = w.player.school.at;
  return !!a && !a.frozen && (schoolOf(a.id).level ?? 0) >= 1 && ageNow(w) < ((schoolOf(a.id).level ?? 0) >= 2 ? 29 : 23);
};
/** The next day on which men are sent: early in February, May, August and November; for those who have paid, early in any month. */
function nextDraft(w: World): number {
  let d = dayOf(minuteOf(w)) + 20;
  for (; ; d++) {
    const q = dateOf(d * DAY);
    if ((w.player.service.f.bed || [2, 5, 8, 11].includes(q.mo)) && q.d >= 3 && q.d <= 9 && dowOf(d * DAY) === 1) return d * DAY + hm(10);
  }
}
const PAID_DAYS = (w: World): number => (ymd(minuteOf(w)) >= NEW_LAW ? 30 : 21);
/** What can be said to the office now: id, label, and why not. */
export function choices(w: World): [string, string, string][] {
  const p = w.player,
    a = p.service,
    cost = a.f.bed ? 0 : price(w),
    sum = cost + (a.st === "kacak" ? FINE : 0),
    paid: [string, string, string][] = cost ? [["bedelli", `Bedelli · ${long(PAID_DAYS(w)).toLocaleLowerCase("tr")} · ${tl(sum)}`, p.money + p.fin.bank < sum ? "paran yetmiyor" : ""]] : [];
  if (a.st === "sevk") return paid;
  if (a.st !== "cagri" && a.st !== "tecil" && a.st !== "kacak") return [];
  return [
    ...(a.st === "tecil" ? [] : [["okul", "Okuyorum, tecil", studying(w) ? "" : "öğrenci değilsin"] as [string, string, string]]),
    ...(a.st === "cagri" ? [["mazeret", `Mazeret tecili · bir yıl · ${tl(EXCUSE)}`, a.put ? "bir kez olur" : ageNow(w) > 28 ? "bu yaşta olmaz" : p.money + p.fin.bank < EXCUSE ? "paran yetmiyor" : ""] as [string, string, string]] : []),
    ...paid,
    ["sevk", a.st === "kacak" ? `Teslim ol, sevkini al · ${tl(FINE)} ceza` : "Sevkimi alın", ""],
  ];
}
/** Said at the office, by telephone or in answer to its letter. */
export function office(w: World, id: string): string {
  const p = w.player,
    a = p.service,
    m = minuteOf(w),
    why = choices(w).find((q) => q[0] === id)?.[2];
  if (why === undefined) return "Şubede şu an senlik bir iş yok.";
  if (why) return `Olmadı: ${why}.`;
  if (id === "okul") {
    a.st = "tecil";
    a.f.okul = 1;
    a.due = m + 365 * DAY;
    return "Okul belgen işlendi. Okuduğun sürece çağırmayacaklar.";
  }
  if (id === "mazeret") {
    spend(w, EXCUSE);
    a.put++;
    a.st = "tecil";
    a.f.okul = 0;
    a.due = m + 365 * DAY;
    return `Memur mührü bastı, yüzüne bakmadan: "Seneye." Tecilin ${dateText(a.due, false)} gününe dek.`;
  }
  if (a.st === "kacak") {
    spend(w, FINE);
    p.law.heat = Math.max(0, p.law.heat - 4);
  }
  if (id === "bedelli") {
    spend(w, price(w));
    a.f.bed = PAID_DAYS(w);
  }
  a.st = "sevk";
  a.due = nextDraft(w);
  if (id === "bedelli") return `Dekont dosyaya girdi. ${dateText(a.due, false)}, ${clockText(a.due)}, iskele: ${long(a.f.bed).toLocaleLowerCase("tr")}. İşin seni ücretsiz izinli sayacak.`;
  return `Sevk günün ${dateText(a.due, false)}, ${clockText(a.due)}, iskele. ${long(term(w, a.due))}. Yanına az eşya al; çok eşya alan ilk gün pişman olur.`;
}
function spend(w: World, sum: number): void {
  const p = w.player,
    pocket = Math.min(p.money, sum);
  p.money = r2(p.money - pocket);
  p.fin.bank = r2(p.fin.bank - (sum - pocket));
}
/** The day to leave, when it is near. */
export function serviceCall(w: World, ahead = 60): { m: number; x: number; y: number; name: string; label: string } | null {
  const a = w.player.service,
    m = minuteOf(w);
  return a.st === "sevk" && m >= a.due - ahead && m <= a.due + 240 ? { ...FERRY, m: a.due, name: "İskele", label: "Askere git" } : null;
}
export function serviceDo(w: World): string {
  const a = w.player.service,
    m = minuteOf(w);
  if (m < a.due - 60) return `Vapur ${atTime(clockText(a.due))}. Daha helalleşecek vakit var.`;
  w.player.career.at = { k: "asker", id: "", m, what: "gidis" };
  return "";
}

// ---- what comes up --------------------------------------------------------------------------------------------------------------------
const momentOf = (id = ""): (typeof BARRACKS)[number] => [...BARRACKS, ...PAID].find((q) => q.id === id)!;
const owns = (w: World): boolean => !(w.player.home.rent > 0);
export function serviceView(w: World): View {
  const p = w.player,
    a = p.service,
    at = p.career.at!,
    // cropped hair and the same shirt on everybody; the faces are their own
    face = (name: string, n: number): number => Math.floor(hash(hashStr(name), n, 19) * 100),
    man = (name: string, style = 0): View["who"] => ({ name, look: { skin: face(name, 1) % 4, hair: face(name, 2) % 4, style, top: 7, bottom: 3, build: face(name, 3) % 3, extra: face(name, 4) % 3 ? 0 : 1 } });
  if (at.what === "gidis") {
    const rent = p.home.rent,
      dear = p.love.stage >= 1 && p.love.who ? w.npcs.find((n) => n.id === p.love.who)?.title : "";
    return {
      k: "asker", title: "Sevk günü", who: man("Sevk memuru"),
      text: `Listede adını buldu, üstünü çizdi. İskelede davul var, teyzeler ağlıyor, kimin için olduğu karışık.${dear ? ` ${dear} elini bırakmıyor.` : ""} ${owns(w) ? "\"Evin duruyor nasılsa.\"" : "\"Evi ne yaptın?\""}`,
      ways: owns(w)
        ? [{ id: "birak", label: "Vapura bin" }, { id: "don", label: "Binme, geri dön" }]
        : [
            { id: "bosalt", label: "Odayı boşalttım, eşya Şükran Hanım'ın bodrumunda" },
            { id: "ode", label: `Kira bankadan ödensin · ayda ${tl(rent)}` },
            { id: "birak", label: "Olduğu gibi bıraktım" },
            { id: "don", label: "Binme, geri dön" },
          ],
    };
  }
  if (at.what === "kontrol") {
    const check: [import("../core/types.ts").Attr, number] = ["sokak", 5];
    return {
      k: "asker", title: "Kimlik kontrolü", who: man("Polis memuru", 1), text: "\"Kimlik.\" Telsize adını okudu. Telsizden ses gelmedi, sonra çok ses geldi.",
      ways: [{ id: "ver", label: "\"Biliyorum memur bey\"" }, { id: "kac", label: "Yan sokağa sap", check, chance: chanceOf(p, { attr: check[0], diff: check[1] }) }],
    };
  }
  const q = momentOf(at.what),
    said = (t: string): string => t.replaceAll("{pal}", a.pal.split(" ")[1] ?? "arkadaşın");
  return {
    k: "asker", title: `Askerde · ${Math.max(1, Math.ceil((a.until - minuteOf(w)) / DAY))} gün kaldı`, who: man(a.pal, 0), text: said(q.text),
    ways: q.ways.map((x, i): WayOut => ({ id: String(i), label: said(x[0]), ...(x[1] ? { check: x[1], chance: chanceOf(p, { attr: x[1][0], diff: x[1][1] }) } : {}) })),
  };
}
export function serviceAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    a = p.service,
    at = p.career.at!;
  p.career.at = null;
  if (at.what === "gidis") {
    if (id === "don") {
      a.st = "sevk";
      bump(p, "moral", -4);
      return "Vapur sensiz kalktı. Davulcu sana baktı, çalmayı bıraktı. Akşama kadar vaktin var; sonrası kaçak yazılır.";
    }
    return depart(w, id as Service["home"]);
  }
  if (at.what === "kontrol") {
    if (id === "kac" && ok) {
      inch(p, "taninirlik", 1, 60);
      a.f.kontrol = dayOf(minuteOf(w));
      return "Tezgâhların arasından geçtin, bir kahveye girdin, arka kapıdan çıktın. Çayın parasını bırakmayı unuttun.";
    }
    spend(w, Math.min(FINE, p.money + p.fin.bank));
    rumour(w, "is", "sen", `${p.name} asker kaçağıymış; kimlik kontrolünde almışlar, iskeleden bindirmişler.`, -4);
    return `${id === "kac" ? "Sokak çıkmazdı. " : ""}Ceza yazıldı, ifade alındı, aynı gün iki memurla iskeleye indin. ${depart(w, "birak")}`;
  }
  const q = momentOf(at.what),
    way = q.ways[Number(id)];
  weigh(w, ok ? way[3] : way[5] ?? "");
  return (ok ? way[2] : way[4] ?? way[2]).replaceAll("{pal}", a.pal.split(" ")[1] ?? "arkadaşın");
}
function weigh(w: World, fx: string): void {
  const p = w.player,
    a = p.service;
  for (const q of fx.split(" ")) {
    const v = Number(q.slice(1));
    if (!v) continue;
    if (q[0] === "m") bump(p, "moral", v);
    else if (q[0] === "e") p.energy = Math.max(10, Math.min(100, p.energy + v * 5));
    else if ("bikz".includes(q[0])) train(w, ({ b: "beden", i: "irade", k: "karizma", z: "zihin" } as const)[q[0] as "b"], v * 5);
    else if (q[0] === "p") p.money = Math.max(0, r2(p.money + v));
    else if (q[0] === "l") a.f.pal = (a.f.pal ?? 0) + v;
    else if (q[0] === "w") a.f.wait = (a.f.wait ?? 0) + v;
    else if (q[0] === "u") {
      a.until -= v * DAY; // leave earned is served at the end, at home
      p.sleepUntil = a.until;
    }
  }
}
/** Onto the ferry. */
function depart(w: World, home: Service["home"]): string {
  const p = w.player,
    a = p.service,
    c = p.career,
    m = minuteOf(w),
    days = term(w);
  Object.assign(a, { st: "gorevde", home, until: m + days * DAY, next: m + 2 * DAY, pal: pick2(w, BUNKS), rent: p.home.rent, wait: p.love.stage >= 1 && p.love.stage < 4 ? p.love.who ?? "" : "", job: c.job ? { post: c.job.post, rung: c.job.rung, note: c.job.note } : null });
  a.f = { ...a.f, pal: 0, wait: 0, n: 0, sent: m };
  // whoever leaves for this is owed for the years they have worked, as if sent away; whoever has paid is on leave without pay
  const owed = c.job && !a.f.bed ? closeFor(w, "asker") : 0;
  if (c.job) c.job.away = dayOf(a.until) + 1;
  c.seek = null;
  if (p.phone.gig) p.phone.gig = null;
  p.errand = null;
  p.phone.meets = []; // everybody has heard where one is
  if (home === "bosalt") p.home.rent = 0;
  hold(w, "asker", days * DAY);
  w.feed.push({ m, text: `${p.name} askere uğurlandı. İskelede davul çaldı, Nuri Amca suyu arkasından döktü.` });
  return `Vapur ayrıldı. ${owed ? `Kıdemin ödendi: ${tl(owed)}. ` : ""}Daramcık küçüldü, küçüldü, bir ışık oldu. ${long(days)}.`;
}
/** Off the ferry again. */
export function serviceOver(w: World): string {
  const p = w.player,
    a = p.service,
    m = minuteOf(w),
    paid = !!a.f.bed;
  a.st = "yapti";
  if (a.home === "bosalt") {
    p.home.rent = a.rent;
    p.rent.due = Math.max(p.rent.due, m + 20 * DAY);
  }
  [p.x, p.y] = [FERRY.x, FERRY.y - 2];
  p.fx = 0;
  p.fy = -1;
  p.hunger = 45;
  p.energy = 85;
  bump(p, "moral", paid ? 8 : 14);
  bump(p, "saglik", paid ? 2 : 6);
  inch(p, "itibar", paid ? 1 : 5, 85);
  inch(p, "taninirlik", 2, 80);
  train(w, "beden", paid ? 6 : 40);
  train(w, "irade", paid ? 6 : 40);
  p.done.asker = 1;
  w.feed.push({ m, text: `${p.name} tezkereyi aldı, ${paid ? "saçı uzamadan döndü. Rıza Usta çayı getirdi, parasını aldı" : "sabah vapuruyla döndü. Rıza Usta ilk çayı kendi elleriyle getirdi"}.` });
  rumour(w, "is", "sen", paid ? `${p.name} bedelli yapmış. "Benim zamanımda yirmi aydı" diyen diyene.` : `${p.name} askerden dönmüş, omuzları genişlemiş. "Bir çay ısmarlayalım" diyorlar.`, paid ? 0 : 4);
  if (!paid) for (const n of w.npcs) if ((n.rel.player ?? 0) >= 25) n.rel.player = Math.min(100, (n.rel.player ?? 0) + 3);
  const friend = w.npcs.filter((n) => (n.rel.player ?? 0) >= 25 && hasNumber(w, n.id)).sort((x, y) => (y.rel.player ?? 0) - (x.rel.player ?? 0))[0];
  p.phone.plan = Math.max(p.phone.plan, m + 7 * DAY); // the first thing anybody does
  if (friend) text(w, friend.id, "Hoş geldin! Akşam çay ocağındayız, masayı büyüttük. Gelmezsen masayı sana getiririz.", { kind: "bilgi" });
  text(w, "sube", `Terhis belgen işlendi. Bundan sonra soran olursa: yaptın.${(a.f.pal ?? 0) >= 12 ? ` ${a.pal} de selam yolladı; adresi arkasında.` : ""}`, { kind: "bilgi", read: true });
  // whoever had the post last may have it still
  if (a.job && a.job.note >= 65 && POSTS.some((q) => q.id === a.job!.post)) a.f.is = m + 2 * DAY;
  return `${a.f.erken ? "Kanun değişti: on iki ay altıya indi, dolduran evine. " : ""}Döndün. ${a.home === "bosalt" ? "Oda seni beklemiş; Şükran Hanım çarşafı bile değiştirmiş. " : p.rent.owed ? `Kapıda biriken kira ${tl(p.rent.owed)}. ` : ""}Sokak aynı, ${paid ? "sen de öylesin; saçın kısa" : "sen biraz daha dik yürüyorsun"}.`;
}

// ---- the minute -------------------------------------------------------------------------------------------------------------------------
export function serviceMinute(w: World, m: number): void {
  const p = w.player,
    a = p.service;
  if (a.st === "yapti" || a.st === "muaf") {
    if (a.f.is && m >= a.f.is && todOf(m) === hm(10)) {
      const post = POSTS.find((q) => q.id === a.job?.post);
      a.f.is = 0;
      if (post && !p.career.job && !p.career.seek) {
        delete p.career.f[`ret:${post.id}`];
        text(w, typeof post.boss === "string" && hasNumber(w, post.boss) ? post.boss : "isyeri", `${typeof post.boss === "string" ? "" : `${post.boss.name}: `}Döndüğünü duydum. Yerin duruyor sayılır; gel, konuşalım.`, { kind: "isteklif", ref: post.id, opts: [{ id: "ver", label: "Gelirim" }, { id: "yok", label: "Sağ ol, başka planım var" }], until: m + 4 * DAY });
      }
    }
    return;
  }
  if (a.st === "gorevde") {
    if (p.held !== "asker") return;
    // three meals, one bunk, and lights out at ten
    p.hunger += (25 - p.hunger) * 0.02;
    p.energy += (80 - p.energy) * 0.01;
    if (m % 10 === 0) bump(p, "moral", (52 - p.stats.moral) * 0.0002);
    if (a.f.bed) {
      if (!p.career.at && m >= a.next && a.until - m > DAY && PAID[a.f.n ?? 0]) {
        a.next = m + 8 * DAY;
        p.career.at = { k: "asker", id: "", m, what: PAID[a.f.n ?? 0].id };
        a.f.n = (a.f.n ?? 0) + 1;
      }
    } else if (!p.career.at && m >= a.next && a.until - m > DAY) {
      const seen = a.f,
        left = BARRACKS.filter((q) => !seen[`g:${q.id}`] && (q.id !== "sac" || !a.f.n) && (q.id !== "safak" || a.until - m < 40 * DAY) && (!IN_MONTHS[q.id] || IN_MONTHS[q.id].includes(dateOf(m).mo))),
        q = !a.f.n ? BARRACKS[0] : a.until - m < 40 * DAY && !seen["g:safak"] ? BARRACKS.at(-1)! : left[Math.floor(rnd2(w) * left.length)];
      a.next = m + (24 + Math.floor(rnd2(w) * 10)) * DAY;
      if (q) {
        a.f[`g:${q.id}`] = 1;
        a.f.n = (a.f.n ?? 0) + 1;
        p.career.at = { k: "asker", id: "", m, what: q.id };
      }
    }
    // the standing order, on the evening the rent falls due
    if (a.home === "ode" && p.rent.owed && p.fin.bank >= p.rent.owed && todOf(m) === hm(21)) {
      p.fin.bank = r2(p.fin.bank - p.rent.owed);
      p.rent.owed = 0;
      p.done.rent = (p.done.rent ?? 0) + 1;
    }
    // the day the year became half a year: whoever has done that much goes home, the others when they have
    if (!a.f.bed && todOf(m) === hm(9) && ymd(m) === NEW_LAW && a.until > Math.max(a.f.sent + 182 * DAY, m + 2 * DAY)) {
      a.until = Math.max(a.f.sent + 182 * DAY, m + 2 * DAY);
      a.f.erken = 1;
      p.sleepUntil = a.until;
    }
    if (!a.f.bed && dateOf(m).d === 1 && todOf(m) === hm(9)) {
      p.money = r2(p.money + 45); // what a private is paid
      waiting(w, m);
    }
    return;
  }
  if (m % 10 || p.bio.sex !== "e") return;
  const tod = todOf(m);
  if (ageNow(w) > 41) {
    a.st = "yapti";
    return;
  }
  // a law that lets one pay is news for everybody it is about
  if (tod === hm(12) && a.st && !a.f.bed && (ymd(m) === PRICE[0][0] || ymd(m) === NEW_LAW) && price(w)) {
    const can = choices(w).find((q) => q[0] === "bedelli");
    text(w, "sube", ymd(m) === NEW_LAW ? `Kanun değişti: er için askerlik altı ay. Bedelli de kalıcı oldu: ${tl(price(w))} ve bir ay.` : `Bedelli çıktı: 1994'ten önce doğanlara ${tl(price(w))} ve yirmi bir gün. Son başvuru 3 Kasım.`, { kind: "celp", ...(can && !can[2] ? { opts: [{ id: "bedelli", label: can[1] }], until: m + 30 * DAY } : {}) });
  }
  if (a.st === "" && a.due && m >= a.due && tod === hm(10) && !p.held) {
    a.st = "cagri";
    a.due = m + 45 * DAY;
    const go = choices(w).filter((q) => !q[2]);
    text(w, "sube", `Sayın ${p.name}, yoklamanız geldi. ${dateText(a.due, false)} gününe kadar cevap verin; vermeyen yoklama kaçağı sayılır.`, { kind: "celp", opts: go.map(([id, label]) => ({ id, label })), until: a.due });
  } else if (a.st === "cagri" && m >= a.due) runaway(w, "Süre doldu, cevap yok.");
  else if (a.st === "tecil" && tod === hm(10) && (m >= a.due || (a.f.okul && !studying(w)))) {
    if (a.f.okul && studying(w)) a.due = m + 365 * DAY;
    else {
      a.st = "cagri";
      a.due = m + 45 * DAY;
      a.f.okul = 0;
      text(w, "sube", `Tecilin bitti. ${dateText(a.due, false)} gününe kadar karar ver.`, { kind: "celp", opts: choices(w).filter((q) => !q[2]).map(([id, label]) => ({ id, label })), until: a.due });
    }
  } else if (a.st === "sevk" && m > a.due + 240 && p.career.at?.k !== "asker") runaway(w, "Sevk günü geçti, vapur sensiz gitti.");
  else if (a.st === "kacak" && !p.held && !p.sleepUntil && !w.convo && !p.career.at && !w.fight && tod >= hm(9) && tod < hm(23) && hash(w.seed, m, 97) < 0.00016) p.career.at = { k: "asker", id: "", m, what: "kontrol" };
}
function runaway(w: World, why: string): void {
  const p = w.player,
    a = p.service;
  a.st = "kacak";
  a.due = 0;
  a.f.kac = (a.f.kac ?? 0) + 1;
  bump(p, "itibar", -4);
  text(w, "sube", `${why} Kaydına yoklama kaçağı yazıldı. Sigortalı iş, kimlik kontrolü, resmî evrak: hepsinde karşına çıkar. Teslim olursan ceza ${tl(FINE)}.`, { kind: "celp", opts: [{ id: "sevk", label: "Teslim ol, sevkimi alın" }] });
}
/** Whoever said they would wait, month after month. */
function waiting(w: World, m: number): void {
  const p = w.player,
    a = p.service,
    l = p.love,
    n = w.npcs.find((q) => q.id === l.who);
  if (l.stage >= 4) {
    l.huzur = Math.max(5, l.huzur - 2 + Math.min(3, (a.f.wait ?? 0) * 0.15));
    return;
  }
  if (!a.wait || !n || l.who !== a.wait) return;
  // a month is long; a voice on the telephone, a photograph, a line in a letter make it shorter
  a.f.wait = (a.f.wait ?? 0) - 2.4;
  if ((n.rel.player ?? 0) * 0.7 + a.f.wait * 1.6 + l.stage * 6 < 38 && rnd2(w) < 0.22) {
    text(w, n.id, "Bunu mektupla söylemek istemezdim. Bekleyemedim. Kendine iyi bak, lütfen.", { kind: "ayrilik" });
    Object.assign(l, { stage: 0, who: null, exes: [...l.exes, n.id] });
    a.wait = "";
    bump(p, "moral", -14);
    n.rel.player = Math.max(-20, (n.rel.player ?? 0) - 15);
  } else if (hash(w.seed, dayOf(m), 61) < 0.4) {
    text(w, n.id, pick2(w, ["Bugün çay ocağının önünden geçtim, sandalyen boş. Oturdum biraz.", "Günleri ben de çiziyorum. Benim kalem daha kalın.", "Kediler seni sordu. Ben de sordum."]), { kind: "bilgi", read: true });
    bump(p, "moral", 3);
  }
}
/** In a word, for the page that shows it. */
export function serviceWord(w: World): string {
  const a = w.player.service;
  return a.st === "muaf" ? "" : a.st === "yapti" ? "yapıldı" : a.st === "gorevde" ? `görevde, ${Math.max(1, Math.ceil((a.until - minuteOf(w)) / DAY))} gün kaldı` : a.st === "cagri" ? `yoklama geldi, son gün ${dateText(a.due, false)}` : a.st === "tecil" ? (a.f.okul ? "okul bitene dek tecilli" : `${dateText(a.due, false)} gününe dek tecilli`) : a.st === "sevk" ? `sevk ${dateText(a.due, false)}, iskele` : a.st === "kacak" ? "yoklama kaçağı" : w.player.bio.sex === "e" ? "daha çağrılmadın" : "";
}
