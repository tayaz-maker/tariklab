// The workshop, the three doors on the hill, and the last Saturday of the month on the quay. A colour changes who recognises a car, a plate
// whose it is; a door that can be pulled down is worth more than either. What is taken apart does not come back. What each of these things is
// called, and what is said over it, stands in world/street/garage.ts. It comes after the first screen (core/late.ts).
import type { Player, Wheels, World } from "../../core/types.ts";
import { DAY, clockText, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { q25, r2, tl } from "../../core/money.ts";
import { rnd2 } from "../../core/rng.ts";
import { COLOURS, DOORS, MEET, NOISE, RAID, SHOP, TURNS, WORK } from "../../world/street/garage.ts";
import { isHere } from "../../world/district.ts";
import { pursue } from "../crime/chase.ts";
import { record } from "../crime/crime.ts";
import { fromPurse } from "../money/estate.ts";
import type { Group, View } from "../money/finance.ts";
import { text } from "../phone.ts";
import { spend } from "../money/purse.ts";
import { train } from "../rpg.ts";
import { hush, pocket } from "../crime/shade.ts";
import { bump, inch } from "../stats.ts";
import { chanceOf } from "../people/story.ts";
import { VEHICLES, MODS, dismount, nameOf, park, rideOf, showOf, worthOf } from "./wheels.ts";

const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const one = <T>(w: World, l: readonly T[]): T => l[Math.floor(rnd2(w) * l.length)];
/** Where each of the two doors is, and the ground in front of it. */
const FRONT: Record<"kaporta" | "garaj", [number, number]> = { kaporta: [66.8, 7.6], garaj: [84, 7.4] };
/** Whether a machine stands before the doors on the hill. */
export const atDoor = (_w: World, c: Wheels): boolean => Math.hypot(c.x - FRONT.garaj[0], c.y - FRONT.garaj[1]) < 3.2;
const open = (m: number): boolean => todOf(m) >= hm(9) && todOf(m) < hm(22);
export const GARAGE = new Set(["kaporta", "garaj", "bulusma"]);
/** From here on a car is one that people turn round for. */
export const SHOWY = 5;
/** The most looked-at thing of the player's own that stands in the street. */
export const showpiece = (p: Player): Wheels | null => p.cars.filter((c) => c.how === "own" && !c.towed && showOf(c) >= SHOWY).sort((a, b) => showOf(b) - showOf(a))[0] ?? null;
export const DOOR_RENT = 140;
export const PLATE = 700;
export const ROOM = 3;
const paintPrice = (c: Wheels): number => (VEHICLES[c.k].two ? 260 : 480);
/** The player's own machine at this door, or the one they are sitting on. */
function here(w: World, at: [number, number], reach = 5): Wheels | null {
  const p = w.player,
    on = rideOf(w);
  if (on) return on;
  return p.cars.filter((c) => !c.towed && Math.hypot(c.x - at[0], c.y - at[1]) < reach).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] ?? null;
}
/** By the kerb near a door, wherever there is room for it. */
function outside(w: World, c: Wheels, [x, y]: [number, number]): void {
  // While the driver is away, gec() keeps the car's position by this door for their return.
  if (!isHere(c)) return;
  const spot = park(w, c, x, y, [Math.PI / 2, 0], 8);
  if (spot) [c.x, c.y, c.a] = spot;
  c.v = 0;
}
const facts = (c: Wheels): [string, string][] => [["Araç", nameOf(c)], ["Renk", COLOURS[c.col % COLOURS.length]], ["Üstünde", (c.mod ?? []).filter((q) => WORK[q]).map((q) => WORK[q].name.toLocaleLowerCase("tr")).join(", ") || "fabrikadan ne geldiyse"], ["Gösteriş", String(showOf(c))]];

// ---- the workshop ------------------------------------------------------------------------------------------------------------------------------------
/** What a car somebody took fetches in pieces: a tenth or so of what it is worth whole, and less the harder it is being looked for. */
export const partsPrice = (c: Wheels): number => q25(worthOf(c) * (0.12 - 0.04 * (c.iz ?? 1)));
/** The shelves take one a fortnight: whoever brings the next one sooner is sent away with it. */
export const SHELF = 13 * DAY;
const shelvesFull = (p: Player, m: number): boolean => m < (p.phone.f.parca ?? -SHELF) + SHELF;
function shopView(w: World): View {
  const p = w.player,
    m = minuteOf(w),
    c = here(w, FRONT.kaporta),
    lines: [string, string][] = [["Cebindeki", tl(p.money)], ["Bankada", tl(p.fin.bank)]];
  if (!open(m)) return { title: SHOP.title, sub: SHOP.sub, lines, groups: [], closed: SHOP.kapali };
  const busy = p.cars.filter((q) => q.usta);
  for (const q of busy) lines.push(["Ustada", `${nameOf(q)} · ${dayOf(q.usta!.until) === dayOf(m) ? "bugün" : dateText(q.usta!.until, false)} ${clockText(q.usta!.until)}`]);
  if (!c) return { title: SHOP.title, sub: SHOP.sub, lines, groups: [{ title: "Kapı", note: SHOP.bos, actions: [] }] };
  if (c.how === "rent") return { title: SHOP.title, sub: SHOP.sub, lines: [...lines, ...facts(c)], groups: [{ title: "Kapı", note: SHOP.kirala, actions: [] }] };
  if (c.k === "bisiklet") return { title: SHOP.title, sub: SHOP.sub, lines, groups: [], closed: "Bisiklete egzoz mu takalım?" };
  const k = VEHICLES[c.k],
    groups: Group[] = [
      { title: "Boya", note: "Beş saat kurur. Arayanın elindeki tarif eskir.", actions: COLOURS.map((name, i) => ({ id: `boya:${i}`, label: `${name.charAt(0).toLocaleUpperCase("tr")}${name.slice(1)} · ${tl(paintPrice(c))}`, off: c.col % 6 === i ? "zaten bu renk" : undefined })) },
      { title: "Üstüne", note: "Üç saatlik iş. Her biri bir kere takılır, bir daha sökülmez; usta gurur meselesi yapıyor.", actions: Object.entries(MODS).filter(([, q]) => (k.two ? q.two : q.four)).map(([id, q]) => ({ id: `tak:${id}`, label: `${WORK[id].name} · ${tl(q.price)}`, not: WORK[id].not, off: c.mod?.includes(id) ? "takılı" : undefined })) },
    ];
  if (c.how === "stolen" || p.law.racon >= 10) groups.push({ title: "Arka oda", note: c.how === "stolen" ? "Usta kepengi yarıya indirdi, sesini de." : "Usta seni tanıyor. İyi mi, bilmiyor.", actions: [
    { id: "plaka", label: `Plakayı değiştir · ${tl(PLATE)}`, off: c.mod?.includes("plaka") && !(c.iz ?? 0) ? "yeni" : undefined },
    ...(c.how === "stolen" ? [{ id: "parca", label: `Parçalat, sat · ${tl(partsPrice(c))} al`, off: shelvesFull(p, m) ? "raflar dolu" : undefined }] : []),
  ] });
  return { title: SHOP.title, sub: SHOP.sub, lines: [...lines, ...facts(c), ...(c.how === "stolen" ? [["Aranıyor", (c.iz ?? 1) > 0.6 ? "her durakta" : (c.iz ?? 1) > 0.2 ? "arada bir" : "pek değil"] as [string, string]] : [])], groups };
}
/** Leave it with the master until then. */
function handOver(w: World, c: Wheels, k: string, hours: number): string {
  const p = w.player,
    m = minuteOf(w);
  if (p.on === c.id) dismount(w, true);
  let until = m + hours * 60;
  if (todOf(until) >= hm(22) || todOf(until) < hm(9)) until = (dayOf(until) + (todOf(until) >= hm(22) ? 1 : 0)) * DAY + hm(10); // he goes home at ten
  c.usta = { k, until };
  c.towed = true;
  return SHOP.is.replace("{saat}", clockText(until));
}
function shopAct(w: World, id: string): string {
  const p = w.player,
    m = minuteOf(w),
    c = here(w, FRONT.kaporta),
    [verb, k] = id.split(":");
  if (!open(m)) return SHOP.kapali;
  if (!c) return SHOP.bos;
  if (c.how === "rent") return SHOP.kirala;
  if (c.k === "bisiklet") return "Bisiklete egzoz mu takalım?";
  const pay = (v: number): boolean => spend(p, v, "araç", "cash") !== null;
  if (verb === "boya") {
    const v = paintPrice(c),
      n = Number(k);
    if (!(n >= 0 && n < COLOURS.length) || c.col % 6 === n) return "Zaten bu renk.";
    return pay(v) ? handOver(w, c, id, 5) : `Boya ${tl(v)}. Usta fırçayı yerine koydu.`;
  }
  if (verb === "tak") {
    const q = MODS[k];
    if (!q || !(VEHICLES[c.k].two ? q.two : q.four)) return "Bu ona takılmıyor.";
    if (c.mod?.includes(k)) return "Takılı zaten.";
    return pay(q.price) ? handOver(w, c, id, 3) : `${WORK[k].name} ${tl(q.price)}.`;
  }
  if (verb === "plaka") {
    if (c.how !== "stolen" && p.law.racon < 10) return SHOP.plakaYok;
    if (!hush(w, PLATE, "plaka")) return `Bu iş ${tl(PLATE)}. Veresiyesi de yok, faturası da.`;
    c.mod = [...new Set([...(c.mod ?? []), "plaka"])];
    c.iz = (c.iz ?? 1) * (c.how === "stolen" ? 0.35 : 0);
    if (c.iz < 0.2) c.iz = 0;
    p.done.plaka = (p.done.plaka ?? 0) + 1;
    bump(p, "maneviyat", -1);
    return SHOP.plaka;
  }
  if (verb === "parca") {
    if (c.how !== "stolen") return "Usta sana baktı: \"Kendi arabanı mı?\"";
    if (shelvesFull(p, m)) return SHOP.dolu;
    const v = partsPrice(c);
    p.phone.f.parca = m;
    if (p.on === c.id) dismount(w, true);
    p.cars = p.cars.filter((q) => q !== c);
    const where = pocket(w, v);
    p.law.racon = clamp(p.law.racon + 2, 0, 100);
    p.done.parca = (p.done.parca ?? 0) + 1;
    bump(p, "maneviyat", -2);
    // a door with a number on it turns up somewhere, sooner or later
    if (rnd2(w) < 0.24) record(w, "calinti", 0.35, 4);
    return one(w, SHOP.parca).replace("{tl}", tl(v) + where);
  }
  return "Bu burada yapılmıyor.";
}

// ---- three doors on the hill -----------------------------------------------------------------------------------------------------------------------------
const inside = (p: Player): Wheels[] => p.cars.filter((c) => c.garaj);
function doorView(w: World): View {
  const p = w.player,
    g = p.garaj,
    lines: [string, string][] = [["Cebindeki", tl(p.money)], ...(g ? ([["Kirası", `${tl(DOOR_RENT)} · ${dateText(g.until, false)}`], ["İçeride", `${inside(p).length} / ${ROOM}`]] as [string, string][]) : [])];
  if (!g) return { title: DOORS.title, sub: DOORS.sub, lines, groups: [{ title: "Üçüncü kepenk", note: "İçerideki araç çalınmaz, çekilmez, aranmaz.", actions: [{ id: "tut", label: `Kirala · ayda ${tl(DOOR_RENT)}` }] }] };
  const c = here(w, FRONT.garaj);
  return { title: DOORS.title, sub: DOORS.sub, lines, groups: [
    { title: "Kepenk", note: w.chase ? "Peşinde biri varken en iyi kapı, kapanan kapıdır." : undefined, actions: c && !c.garaj ? [{ id: "sok", label: `${nameOf(c)} girsin`, off: inside(p).length >= ROOM ? "yer yok" : undefined }] : [] },
    ...(inside(p).length ? [{ title: "İçeride", actions: inside(p).map((q) => ({ id: `cikar:${q.id}`, label: `Çıkar · ${nameOf(q)}`, not: COLOURS[q.col % COLOURS.length] })) }] : []),
    { title: "Kira", actions: [{ id: "birak", label: "Anahtarı geri ver", off: inside(p).length ? "önce boşalt" : undefined }] },
  ] };
}
function doorAct(w: World, id: string): string {
  const p = w.player,
    m = minuteOf(w),
    [verb, k] = id.split(":");
  if (verb === "tut") {
    if (p.garaj) return "";
    if (spend(p, DOOR_RENT, "araç", "cash") === null) return `Kira peşin: ${tl(DOOR_RENT)}.`;
    p.garaj = { until: m + 30 * DAY };
    return DOORS.tut;
  }
  if (!p.garaj) return "Kapı kilitli.";
  if (verb === "birak") {
    if (inside(p).length) return "Önce içeridekini çıkar.";
    p.garaj = null;
    return DOORS.birak;
  }
  if (verb === "sok") {
    const c = here(w, FRONT.garaj);
    if (!c || c.garaj) return DOORS.uzak;
    if (inside(p).length >= ROOM) return DOORS.dolu;
    if (w.chase?.seen) return DOORS.goruyorlar;
    if (p.on === c.id) dismount(w, true);
    c.garaj = true;
    c.towed = true;
    c.v = 0;
    // whoever is after a car does not find one
    if (w.chase) {
      w.chase.ride = c.id;
      w.chase.lost = w.chase.need;
      return DOORS.girdiSiren;
    }
    return DOORS.girdi;
  }
  if (verb === "cikar") {
    const c = p.cars.find((q) => q.id === Number(k) && q.garaj);
    if (!c) return "";
    delete c.garaj;
    delete c.towed;
    outside(w, c, FRONT.garaj);
    return DOORS.cikti.replace("{arac}", nameOf(c));
  }
  return "";
}

// ---- the last Saturday of the month --------------------------------------------------------------------------------------------------------------------------
/** The stretch of the quay it is on. */
export const QUAY: [number, number] = [110.5, 24.6];
export function meetDay(day: number): boolean {
  return dowOf(day * DAY) === 5 && dateOf((day + 7) * DAY).mo !== dateOf(day * DAY).mo;
}
/** From ten in the evening until one, on the night of such a Saturday. */
export function meetNow(m: number): boolean {
  const tod = todOf(m);
  return tod >= hm(22) ? meetDay(dayOf(m)) : tod < hm(1) && meetDay(dayOf(m) - 1);
}
const night = (m: number): number => (todOf(m) < hm(7) ? dayOf(m) - 1 : dayOf(m));
function meetView(w: World): View {
  const p = w.player,
    m = minuteOf(w),
    c = here(w, QUAY, 9),
    was = p.phone.f.bulus === night(m) ? (p.phone.f.bulusn ?? 0) : 0,
    lines: [string, string][] = c ? facts(c) : [["Araç", "yok"]];
  if (!meetNow(m)) return { title: MEET.title, sub: MEET.sub, lines, groups: [], closed: "Sahil boş. Asfaltta altı yağ lekesi, bir çay kaşığı." };
  return { title: MEET.title, sub: MEET.sub, lines, groups: [{ title: "Gece", note: c ? undefined : MEET.arabasiz, actions: TURNS.map((q, i) => {
    const has = !q.need || (q.need === "arac" ? !!c : !!c?.mod?.includes(q.need)),
      odds = q.way[1] ? clamp(chanceOf(p, { attr: q.way[1][0], diff: q.way[1][1] }) + (q.id === "goster" && c ? showOf(c) * 0.03 : 0), 0.05, 0.95) : 0;
    return { id: `gece:${q.id}`, label: `${q.label}${odds ? ` · 🎲 %${Math.round(odds * 100)}` : ""}`, not: q.not, off: was & (1 << i) ? "bu gece oldu" : has ? undefined : q.need === "arac" ? "araç ister" : `${WORK[q.need!].name.toLocaleLowerCase("tr")} ister` };
  }) }] };
}
function meetAct(w: World, id: string): string {
  const p = w.player,
    m = minuteOf(w),
    i = TURNS.findIndex((q) => `gece:${q.id}` === id),
    t = TURNS[i],
    c = here(w, QUAY, 9);
  if (!t || !meetNow(m)) return "";
  if (p.phone.f.bulus !== night(m)) Object.assign(p.phone.f, { bulus: night(m), bulusn: 0 });
  if (p.phone.f.bulusn & (1 << i)) return "Bu gece oldu; ikinci seferi kimse alkışlamıyor.";
  if (t.need && !(t.need === "arac" ? c : c?.mod?.includes(t.need))) return "Eline bir şey al da gel.";
  const cost = Number(/p-(\d+)/.exec(t.way[3])?.[1] ?? 0);
  if (cost && spend(p, cost, "yemek", "cash") === null) return `${tl(cost)} yok.`;
  p.phone.f.bulusn |= 1 << i;
  const check = t.way[1],
    ok = !check || rnd2(w) < clamp(chanceOf(p, { attr: check[0], diff: check[1] }) + (t.id === "goster" && c ? showOf(c) * 0.03 : 0), 0.05, 0.95);
  if (check) train(w, check[0], ok ? 7 : 3);
  for (const q of ((ok ? t.way[3] : t.way[5]) ?? "").split(" ")) {
    const v = Number(q.slice(1));
    if (q[0] === "m") bump(p, "moral", v);
    else if (q[0] === "s") bump(p, "sosyallik", v * 0.5);
    else if (q[0] === "i") bump(p, "itibar", v * 0.5);
  }
  p.done.bulusma = (p.done.bulusma ?? 0) + 1;
  if (ok && t.id === "goster") p.done.birinci = (p.done.birinci ?? 0) + 1;
  return `${check ? `🎲 ${ok ? "Tuttu" : "Tutmadı"}. ` : ""}${ok ? t.way[2] : t.way[4]}`;
}
// ---- once a minute ----------------------------------------------------------------------------------------------------------------------------------------------
export function garageMinute(w: World, m: number): void {
  const p = w.player,
    tod = todOf(m);
  if (tod % 5) return;
  // whoever drives something that is looked at is looked at; and whoever is heard at night is heard by everybody
  const on = rideOf(w);
  if (on && Math.abs(on.v) > 1 && !w.paper) {
    if (showOf(on) >= SHOWY) p.phone.f.goster = dayOf(m);
    const loud = (on.mod ?? []).reduce((s, q) => s + (MODS[q]?.loud ?? 0), 0);
    if (loud && (tod >= hm(23) || tod < hm(7)) && p.phone.f.gurultu !== night(m)) {
      p.phone.f.gurultu = night(m);
      bump(p, "itibar", -0.6 * loud);
      w.toast = { text: one(w, NOISE), tick: w.tick };
    }
  }
  if (tod === hm(21) && p.phone.f.goster === dayOf(m)) inch(p, "taninirlik", 0.3, 45);
  for (const c of p.cars) if (c.usta && m >= c.usta.until) {
    const [verb, k] = c.usta.k.split(":");
    delete c.usta;
    delete c.towed;
    let said = "";
    if (verb === "boya") {
      c.col = Number(k);
      if (c.how === "stolen") c.iz = (c.iz ?? 1) * 0.45;
      said = one(w, SHOP.boya).replace("{renk}", COLOURS[c.col].charAt(0).toLocaleUpperCase("tr") + COLOURS[c.col].slice(1));
    } else {
      c.mod = [...new Set([...(c.mod ?? []), k])];
      said = WORK[k]?.bitti ?? "";
      p.done.modifiye = (p.done.modifiye ?? 0) + 1;
      bump(p, "moral", 2);
    }
    outside(w, c, [66.8, 8.4]);
    text(w, "usta", `${SHOP.hazir.replace("{arac}", nameOf(c))} ${said}`, { kind: "bilgi" });
  }
  // what nobody has asked about for a while is asked about less
  if (tod === hm(4)) for (const c of p.cars) if (c.how === "stolen") c.iz = Math.max(0, r2((c.iz ?? 1) - 0.012));
  if (p.garaj && m >= p.garaj.until && tod === hm(10)) {
    if (fromPurse(w, DOOR_RENT, "araç")) {
      p.garaj.until += 30 * DAY;
      text(w, "garaj", DOORS.kira.replace("{tl}", tl(DOOR_RENT)), { read: true });
    } else {
      for (const c of inside(p)) {
        delete c.garaj;
        delete c.towed;
        outside(w, c, FRONT.garaj);
      }
      p.garaj = null;
      text(w, "garaj", DOORS.attilar, { kind: "bilgi" });
    }
  }
  const day = dayOf(m);
  if (tod === hm(18) && meetDay(day)) {
    w.feed.push({ m, text: MEET.duyuru });
    if (p.cars.some((c) => c.how !== "rent") && !w.paper && !p.held) text(w, "baris", MEET.davet, { kind: "bilgi" });
  }
  // now and then a blue light at the end of the quay, for whoever is there with an engine
  if (tod === hm(0, 20) && meetNow(m) && !w.chase && !w.convo && !p.held && Math.hypot(p.x - QUAY[0], p.y - QUAY[1]) < 10 && rnd2(w) < 0.3) {
    w.toast = { text: RAID.text, tick: w.tick };
    const c = rideOf(w);
    if (c && (c.how === "stolen" || (c.mod ?? []).some((q) => MODS[q]?.eye))) pursue(w, "bulusma");
    else {
      bump(p, "moral", -1);
      w.feed.push({ m, text: c ? RAID.kal : RAID.dagil });
    }
  }
}
/** What of all this belongs in an agenda. */
export function wheelDates(w: World): { id: string; m: number; title: string; note: string }[] {
  const p = w.player,
    day = dayOf(minuteOf(w)),
    out = p.cars.filter((c) => c.usta).map((c) => ({ id: `usta:${c.id}`, m: c.usta!.until, title: `${nameOf(c)} hazır`, note: "Tulumba Kaporta'nın önünde" }));
  if (p.garaj) out.push({ id: "garajkira", m: p.garaj.until, title: "Garaj kirası", note: `${tl(DOOR_RENT)} · kendiliğinden` });
  if (p.cars.some((c) => c.how !== "rent")) for (let d = day; d < day + 36; d++) if (meetDay(d)) {
    out.push({ id: "bulusma", m: d * DAY + hm(22), title: "Araç buluşması", note: "sahilin doğu ucu, 01:00'e kadar" });
    break;
  }
  return out;
}
export function garageView(w: World, svc: string): View {
  return svc === "kaporta" ? shopView(w) : svc === "garaj" ? doorView(w) : meetView(w);
}
export function garageAct(w: World, svc: string, id: string): string {
  return svc === "kaporta" ? shopAct(w, id) : svc === "garaj" ? doorAct(w, id) : meetAct(w, id);
}
