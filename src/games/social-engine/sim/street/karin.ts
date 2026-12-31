// Where one eats. Every quarter has a cook, a grocer and a window that is lit all night; which of them is open now, what it costs, how far it fills one and how
// far it is, is worked out here for the warning on the screen (sim/time/guide.ts), the map and the kitchen. It comes after the first screen (core/late.ts).
import type { Npc, World } from "../../core/types.ts";
import { clockText, dayOf, minuteOf } from "../../core/time.ts";
import { hash } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { ITEMS } from "../../world/people.ts";
import { BUILDINGS, SERVICES, SPOTS, homeSpots, isHere } from "../../world/district.ts";
import { semtOf } from "../../world/areas/index.ts";
import { BUFE, BUFE_ZAM, DOLAP_BOS, PENCERE } from "../../world/street/karin.ts";
import type { Action, Group, View } from "../money/finance.ts";
import { fromPurse } from "../money/estate.ts";
import { kapali, yenir } from "../play/mekan.ts";
import { clamp } from "../people/told.ts";
import { homeId } from "../movement.ts";
import { payRate } from "../rpg.ts";
import { bump } from "../stats.ts";
import { heatingSeason } from "../time/winter.ts";
import { pep } from "../upkeep.ts";
import { KIND_OF, atWork, priceFor, tillOf } from "../work/errands.ts";
import { street } from "../work/shop.ts";
import { burasi, evdenUzak, ulkesi } from "../yer.ts";
import { groceryPrice } from "./selvili.ts";
import { nobette } from "./tezgah.ts";

export type Yemek = {
  id: string; ad: string; x: number; y: number;
  /** What is eaten there: its name, its price now, how many points of hunger it takes away. */
  ne: string; tl: number; doy: number; sicak: boolean;
  /** "10:00–22:00", and whether somebody serves one this minute. */
  saat: string; acik: boolean;
  /** Within its hours, though whoever serves has just gone for a tea: one calls out (sim/street/tezgah.ts). */
  birazdan?: true;
  npc?: string; svc?: string; opts?: string[]; gece?: true;
};
/** Fewer points than this are a bite, not a meal. */
export const DOYURAN = 14;
const uzak = (w: World, x: number, y: number): number => Math.abs(x - w.player.x) + Math.abs(y - w.player.y);
const buyuk = (t: string): string => t.replace(/^./, (c) => c.toLocaleUpperCase("tr"));
const aralik = (a: number, b: number): string => `${clockText(a % 1440)}–${clockText(b % 1440)}`;
/** One line for shifts that follow each other. */
export function saatleri(l: [number, number][]): string {
  const out: [number, number][] = [];
  for (const [a, b] of [...l].sort((p, q) => p[0] - q[0])) {
    const son = out.at(-1), bitis = b <= a ? b + 1440 : b;
    if (son && a <= son[1]) son[1] = Math.max(son[1], bitis);
    else out.push([a, bitis]);
  }
  return out.map(([a, b]) => aralik(a, b)).join(", ");
}
const pl = (w: World): boolean => ulkesi(burasi(w)) === "pl";
const bufeTl = (w: World, id: string): number => Math.max(0.5, Math.round(ITEMS[id].price * BUFE_ZAM * payRate(w.player) * street(w, KIND_OF[id] ?? "gida") * 4) / 4);
const bufeMali = (w: World): string[] => BUFE[pl(w) ? "pl" : "tr"].filter((id) => ITEMS[id]);
/** The most filling thing one can pay for; else the cheapest. */
function tabak(l: { id: string; tl: number }[], para: number): { id: string; tl: number } | undefined {
  const olur = l.filter((q) => q.tl <= para).sort((a, b) => ITEMS[a.id].hunger - ITEMS[b.id].hunger);
  return olur[0] ?? [...l].sort((a, b) => a.tl - b.tl)[0];
}

/** Every place in this quarter where a meal is to be had, open ones first, the nearest first. */
export function yemekler(w: World): Yemek[] {
  const p = w.player, m = minuteOf(w), out: Yemek[] = [], semt = w.place ?? "", tezgah = new Map<string, Npc[]>();
  for (const n of w.npcs) {
    if ((n.area ?? "") !== semt || !n.job?.spot || !SPOTS[n.job.spot]) continue;
    if (n.job.sells?.some((i) => ITEMS[i]?.done === "ate" && (!ITEMS[i].cold || heatingSeason(m)))) tezgah.set(tillOf(n), [...(tezgah.get(tillOf(n)) ?? []), n]);
  }
  for (const [till, l] of tezgah) {
    const n = l.find(atWork) ?? l[0], s = SPOTS[n.job!.spot!], b = BUILDINGS.find((q) => s.x >= q.x0 && s.x < q.x1 && s.y >= q.y0 && s.y < q.y1),
      t = tabak(n.job!.sells!.filter((i) => ITEMS[i].done === "ate" && (!ITEMS[i].cold || heatingSeason(m))).map((id) => ({ id, tl: priceFor(n, id, p, w) })), p.money)!, acik = atWork(n);
    out.push({
      id: `t:${till}`, ad: b?.name ?? buyuk(n.job!.label), x: acik ? n.x : s.x, y: acik ? n.y : s.y, ne: ITEMS[t.id].label, tl: t.tl, doy: -ITEMS[t.id].hunger, sicak: !!ITEMS[t.id].warm,
      saat: saatleri(l.map((q) => [q.job!.start, q.job!.end])), acik, ...(!acik && l.some((q) => nobette(q, m)) ? { birazdan: true as const } : {}), npc: n.id, opts: [`buy:${t.id}`],
    });
  }
  for (const q of semtOf(burasi(w))?.mekanlar ?? []) {
    const l = yenir(w, q).filter((e) => e.doy >= DOYURAN), e = l.filter((x) => !x.off).sort((a, b) => b.doy - a.doy)[0] ?? l.sort((a, b) => b.doy - a.doy)[0];
    if (!e || q.giris || q.tur === "pavyon") continue;
    out.push({ id: `m:${q.id}`, ad: q.ad, x: q.x, y: q.y, ne: e.ad, tl: e.tl, doy: e.doy, sicak: true, saat: aralik(q.saat[0], q.saat[1]), acik: !kapali(w, q) && !e.off, svc: `mekan:${q.id}` });
  }
  const bufe = SERVICES.find((s) => s.id === "bufe" && isHere(s));
  if (bufe) {
    const t = tabak(bufeMali(w).filter((id) => ITEMS[id].done === "ate").map((id) => ({ id, tl: bufeTl(w, id) })), p.money)!;
    out.push({ id: "bufe", ad: bufe.label.split(" · ")[0], x: bufe.x, y: bufe.y, ne: ITEMS[t.id].label, tl: t.tl, doy: -ITEMS[t.id].hunger, sicak: !!ITEMS[t.id].warm, saat: "24 saat", acik: true, svc: "bufe", gece: true });
  }
  const sira = (q: Yemek): number => (q.acik ? 2 : q.birazdan ? 1 : 0);
  return out.sort((a, b) => sira(b) - sira(a) || uzak(w, a.x, a.y) - uzak(w, b.x, b.y));
}
/** Whether there is something to eat at home, and home is in this quarter. */
export const evdeYemek = (w: World): boolean => !evdenUzak(w) && ((w.player.inv.erzak ?? 0) > 0 || !!w.player.mutfak?.dolap.some((d) => d.m >= minuteOf(w)));

export type Yol = { at?: [number, number]; npc?: string; svc?: string; opts?: string[]; /** Where that is, in a word or two. */ yer: string };
/** Where a hungry person goes: the nearest open place they can pay for, a warm plate rather than a bite, a counter with somebody behind it rather than the
 *  window; their own stove if there is something in the cupboard; and with an empty purse, the bread that is paid for. */
export function acikana(w: World): Yol {
  const p = w.player, l = yemekler(w).filter((q) => q.acik && q.tl <= p.money && q.doy >= DOYURAN),
    bedel = (q: Yemek): number => uzak(w, q.x, q.y) + (q.gece ? 24 : 0) - Math.min(16, q.doy * 0.25), q = l.sort((a, b) => bedel(a) - bedel(b))[0];
  if (evdeYemek(w)) {
    const s = SPOTS[homeSpots(homeId(w)).cook];
    if (s && (!q || uzak(w, s.x, s.y) - 18 < bedel(q))) return { at: [s.x, s.y], yer: "Evde yemek var" };
  }
  if (q) return { at: [q.x, q.y], npc: q.npc, svc: q.svc, opts: q.opts, yer: q.ad };
  const bufe = SERVICES.find((s) => s.id === "bufe" && isHere(s));
  return bufe ? { at: [bufe.x, bufe.y], svc: "bufe", yer: askidaWhy(w) ? `${bufe.label.split(" · ")[0]}` : pl(w) ? "Ortak buzdolabı" : "Askıda ekmek var" } : { yer: "" };
}
/** Whoever sells a week's groceries here: the grocer, and the market on its day. */
export function erzakci(w: World): { ad: string; tl: number; saat: string; acik: boolean; x: number; y: number; npc: string }[] {
  const l = new Map<string, Npc[]>();
  for (const n of w.npcs) if ((n.area ?? "") === (w.place ?? "") && groceryPrice(n) && SPOTS[n.job!.spot!]) l.set(tillOf(n).replace(/\d$/, ""), [...(l.get(tillOf(n).replace(/\d$/, "")) ?? []), n]);
  return [...l.values()].map((q) => {
    const n = q.find(atWork) ?? q[0], s = SPOTS[n.job!.spot!], b = BUILDINGS.find((x) => s.x >= x.x0 && s.x < x.x1 && s.y >= x.y0 && s.y < x.y1), gun = q[0].job!.days;
    return { ad: b?.name ?? "Pazaryeri", tl: r2(groceryPrice(n) * payRate(w.player) * street(w, "gida")), saat: `${gun === 2 ? "salı " : ""}${saatleri(q.map((x) => [x.job!.start, x.job!.end]))}`, acik: atWork(n) || q.some((x) => nobette(x, minuteOf(w))), x: s.x, y: s.y, npc: n.id };
  }).sort((a, b) => Number(b.acik) - Number(a.acik) || a.tl - b.tl);
}
export const erzakGrup = (w: World): { title: string; note: string; lines: [string, string][]; actions: [] } => ({
  title: "Erzak nereden?", note: "Bir hafta evde yersin: yedi öğün.", actions: [], lines: erzakci(w).map((q): [string, string] => [`${q.ad} · ${tl(q.tl)}`, `${q.saat} · ${q.acik ? "açık" : "kapalı"}`]),
});
/** Every minute (sim/body/hal.ts): the last of it is gone, and it is said once. */
export function erzakMinute(w: World): void {
  const p = w.player;
  if ((p.inv.erzak ?? 0) > 0 || p.mutfak?.dolap.length) p.done.erzakVar = 1;
  else if (p.done.erzakVar && !p.held && !p.sleepUntil) {
    delete p.done.erzakVar;
    const l = evdenUzak(w) ? [] : erzakci(w), yakin = l.find((q) => q.acik) ?? l[0];
    w.toast = { text: `${DOLAP_BOS[Math.floor(hash(w.seed, dayOf(minuteOf(w)), 7731) * DOLAP_BOS.length)]}${yakin ? ` ${yakin.ad} ${yakin.acik ? "açık" : yakin.saat.split(",")[0]}: haftalığı ${tl(yakin.tl)}.` : ""}`, tick: w.tick };
  }
}

// ---- the window, and the bread somebody has paid for ----------------------------------------------------------------------------------------------------
/** Why there is none for one today; "" if there is. */
export function askidaWhy(w: World): string {
  const p = w.player;
  if (p.done.askida === dayOf(minuteOf(w))) return "bugün aldın";
  if (p.hunger < 45) return "karnın tok";
  return p.money >= bufeTl(w, "simit") ? "paran var, başkasına kalsın" : "";
}
export function askidan(w: World): string {
  const p = w.player, l = pl(w) ? PENCERE.dolap : PENCERE.askida;
  if (askidaWhy(w)) return `${buyuk(askidaWhy(w))}.`;
  p.done.askida = dayOf(minuteOf(w));
  p.done.ate = (p.done.ate ?? 0) + 1;
  p.hunger = clamp(p.hunger - 40, 0, 100);
  return l[(p.done.askidaN = (p.done.askidaN ?? 0) + 1) % l.length];
}
export function bufeView(w: World): View {
  const p = w.player, m = minuteOf(w), yok = SERVICES.find((s) => s.id === "bufe" && isHere(s)), var_ = pl(w), ekmek = bufeTl(w, "simit"), why = askidaWhy(w);
  if (!yok) return { title: "Gece büfesi", sub: "", closed: "Bu semtte büfe yok.", lines: [], groups: [] };
  const pencere: Group = { title: "Pencereden", actions: bufeMali(w).map((id): Action => ({ id: `al:${id}`, label: `${ITEMS[id].label} · ${tl(bufeTl(w, id))}`, not: ITEMS[id].hunger <= -DOYURAN ? `tokluk +${-ITEMS[id].hunger}${ITEMS[id].warm ? " · sıcak" : ""}` : ITEMS[id].warm ? "içini ısıtır, doyurmaz" : "susuzluğunu alır", ...(p.money < bufeTl(w, id) ? { off: "para yetmiyor" } : {}) })) },
    askida: Group = { title: var_ ? "Ortak buzdolabı" : "Askıda ekmek", note: var_ ? "Yanı başında duruyor. Bırakan bırakır, alan alır." : "Parası olan bir fazlasını öder, olmayan alır.", actions: [
      { id: "askidan", label: var_ ? "Dolaptan ye" : "Askıdan bir ekmek al", ...(why ? { off: why } : {}) },
      { id: "as", label: `${var_ ? "Dolaba ekmek bırak" : "Askıya ekmek as"} · ${tl(ekmek)}`, ...(p.done.asti === dayOf(m) ? { off: "bugün astın" } : p.money < ekmek ? { off: "para yetmiyor" } : {}) },
    ] };
  return {
    title: yok.label.split(" · ")[0], sub: PENCERE.sub[Math.floor(hash(w.seed, dayOf(m), 7732) * PENCERE.sub.length)], lines: [["Cebinde", tl(p.money)], ["Tokluk", `${Math.round(100 - p.hunger)}/100`]],
    // whoever has nothing sees first what is there for them
    groups: why ? [pencere, askida] : [askida, pencere],
  };
}
export function bufeAct(w: World, action: string): string {
  const p = w.player, m = minuteOf(w), day = dayOf(m), [verb, id] = action.split(":");
  if (verb === "askidan") return askidan(w);
  if (verb === "as") {
    if (p.done.asti === day) return "Bugün astın.";
    if (!fromPurse(w, bufeTl(w, "simit"), "hediye")) return "Yetmiyor.";
    p.done.asti = day;
    bump(p, "maneviyat", 1);
    bump(p, "moral", 1);
    const l = pl(w) ? PENCERE.biraktin : PENCERE.astin;
    return l[day % l.length];
  }
  const q = ITEMS[id];
  if (verb !== "al" || !q || !bufeMali(w).includes(id)) return "Pencerede o yok.";
  if (p.money < bufeTl(w, id)) return "Cam açıldı, bozukluklara baktı, geri itti.";
  p.money = r2(p.money - bufeTl(w, id));
  p.hunger = Math.max(0, p.hunger + q.hunger);
  p.energy = Math.min(100, p.energy + pep(p, q.energy, day));
  p.done[q.done] = (p.done[q.done] ?? 0) + 1;
  if (q.warm) p.cold = Math.max(0, (p.cold ?? 0) - q.warm);
  return PENCERE.verdi[(p.done.pencere = (p.done.pencere ?? 0) + 1) % PENCERE.verdi.length];
}
