// The first morning in Warsaw (world/time/acilis.ts), told by the same few steps as Daramcık's (sim/time/opening.ts), which asks here whenever the life it is
// about was born in Poland: a knock at the door, something to carry, a plate and a word of advice.
import type { ConvoOpt, Npc, World } from "../../core/types.ts";
import { DAY, dayOf, minuteOf } from "../../core/time.ts";
import { tl } from "../../core/money.ts";
import { dative } from "../../core/suffix.ts";
import { ACILIS, ACILIS_SOZ as S, type Acilis } from "../../world/time/acilis.ts";
import { buildingById, homeOfTier } from "../../world/district.ts";
import { yurdu } from "../street/sinir.ts";
import { evSemti } from "../yer.ts";
import { bump, unwind } from "../stats.ts";
import { train } from "../rpg.ts";
import { checkLabel, roll, type Check } from "../people/story.ts";
import { release, till } from "../people/npc.ts";

const SURE: Check = { attr: "karizma", diff: 3 };
/** The morning of whoever this is about; nothing for a life begun in Daramcık. */
const ofBu = (w: World): Acilis | undefined => (yurdu(w) === "pl" ? ACILIS[evSemti(w)] : undefined);
export const plAcilis = (w: World): boolean => !!w.player.opening?.f.pl && !!ofBu(w);
const kisi = (w: World, id: string): Npc | undefined => w.npcs.find((n) => n.id === id);
const opt = (id: string, label: string): ConvoOpt => ({ id: `acilis:${id}`, label });
const son = (w: World, text: string): boolean => {
  Object.assign(w.convo!, { text, opts: [{ id: "bye", label: "Görüşürüz." }], turns: w.convo!.turns + 1 });
  return true;
};
export function plBasla(w: World): boolean {
  const a = ofBu(w), m = minuteOf(w), n = a && kisi(w, a.kapi);
  if (!a || !n) return false;
  const d = buildingById(homeOfTier(w.player.home.tier)).door!.out;
  w.player.opening = { at: "kapi", since: m, f: { pl: 1 } };
  release(w, n);
  Object.assign(n, { hidden: null, x: d[0] + 0.5, y: d[1] + 1.5, path: [], pi: 0, goal: null, fx: 0, fy: -1, act: till("idle", m + 240) });
  return true;
}
/** Who the morning is waiting for. */
export function plKim(w: World): { id: string; text: string } | null {
  const o = w.player.opening, a = ofBu(w), e = w.player.errand;
  if (!o?.at || !a) return null;
  if (o.at === "kapi") return { id: a.kapi, text: S.kapi };
  const b = kisi(w, a.bar);
  return { id: a.bar, text: e?.to === a.bar && b ? S.gotur.replace("{ne}", a.ne).replace("{kime}", dative(b.title)).replace(/^./, (c) => c.toLocaleUpperCase("tr")) : S.ugra };
}
export function plKonus(w: World, n: Npc): void {
  const o = w.player.opening, a = ofBu(w), c = w.convo, p = w.player;
  if (!o?.at || !a || !c) return;
  if (o.at === "kapi" && n.id === a.kapi) {
    c.text = a.selam.replace("{kira}", tl(p.home.rent)).replace("{para}", tl(p.money));
    c.opts = [opt("tutar", S.alirim), opt("sure", `${S.sure}  ${checkLabel(p, SURE)}`), opt("ters", S.ters)];
  } else if (o.at === "cay" && n.id === a.bar) {
    if (p.errand?.to === a.bar) {
      c.text = a.bekler;
      c.opts = [{ id: "give", label: S.verdi }];
    } else tabak(w, a);
  }
}
function tabak(w: World, a: Acilis): void {
  const p = w.player, c = w.convo!;
  p.done.ate = (p.done.ate ?? 0) + 1;
  p.hunger = Math.max(0, p.hunger - 40);
  bump(p, "moral", 3);
  unwind(p, dayOf(minuteOf(w)));
  c.text = a.tabak;
  c.opts = [opt("sagol", S.sagol), opt("kim", S.kim)];
}
/** What was carried has been handed over. */
export function plVerdi(w: World): void {
  const o = w.player.opening, a = ofBu(w);
  if (o?.at === "cay" && a && w.convo?.npc === a.bar) tabak(w, a);
}
export function plSec(w: World, pick: string): boolean {
  const p = w.player, o = p.opening!, a = ofBu(w), m = minuteOf(w), n = a && kisi(w, o.at === "kapi" ? a.kapi : a.bar);
  if (!a || !n || !w.convo) return false;
  const yakin = (v: number): void => void (n.rel.player = Math.max(-100, Math.min(100, (n.rel.player ?? 0) + v)));
  if (o.at === "kapi") {
    const ver = (pay: number): void => void (p.errand = { from: a.kapi, to: a.bar, what: a.ne, pay, due: m + 8 * 60 });
    Object.assign(o, { at: "cay", since: m });
    if (n.act.type === "idle") n.act.until = m + 1;
    if (pick === "tutar") {
      ver(15);
      yakin(5);
      return son(w, a.al);
    }
    if (pick === "sure") {
      const ok = roll(w, SURE);
      if (ok) p.rent.due += 7 * DAY;
      ver(10);
      return son(w, `🎲 Karizma: ${ok ? "tuttu" : "tutmadı"}. ${a.sure[ok ? 0 : 1]}`);
    }
    yakin(-7);
    bump(p, "itibar", -1);
    return son(w, a.ters);
  }
  o.at = "";
  if (pick === "kim") {
    train(w, "sokak", 2);
    return son(w, a.kim);
  }
  yakin(4);
  train(w, "karizma", 2);
  return son(w, a.sagol);
}
