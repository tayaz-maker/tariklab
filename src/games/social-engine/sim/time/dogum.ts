// Born in Poland (world/family/pl.ts). Such a life is made like any other and then put down in Warsaw before it wakes: a room in a shared flat behind a yard of
// Śródmieście, or a bed in the hostel of the school that has taken it. It is a citizen there and a guest in Turkey; no barracks ask for it, its people are
// Polish, its money is złoty, and nobody in Daramcık has ever heard of it. It comes after the first screen; the quarter has to have arrived (semtiGetir).
import type { World } from "../../core/types.ts";
import { DAY, minuteOf } from "../../core/time.ts";
import { zlotyde } from "../../core/para.ts";
import { KOKLER, kokOf } from "../../world/family/pl.ts";
import { SPOTS, homeOfTier, homeSpots, roomAt } from "../../world/district.ts";
import { YURT } from "../../world/money/varsova.ts";
import { KELIMELER } from "../../world/street/lehce.ts";
import { gec } from "../gecis.ts";
import { canStandAt } from "../movement.ts";
import { makeFamily } from "../family/family.ts";
import { plKira } from "../money/varsova.ts";
import { emptyPhone } from "../phone.ts";
import { emptyYol } from "../play/yol.ts";
import { enrol } from "../work/school.ts";
import { SGH } from "../work/sgh.ts";
import { evSahibi } from "../upkeep.ts";
import { yerles } from "../yer.ts";

/** Where each of them wakes on the first morning. */
export const dogumSemti = (kok: string | undefined): string => (kokOf(kok)?.sgh ? YURT.semt : "srodmiescie");
/** Which past chance gives: any but the one that has to be chosen. */
export const plKader = (r: number): string => ((l) => l[Math.floor(r * l.length)].id)(KOKLER.filter((q) => !q.sgh));
/** The free cell of the room nearest to the bed from where neither it nor any other piece of furniture is within reach. */
function kalkti(bed: { x: number; y: number }): [number, number] {
  const room = roomAt(Math.floor(bed.x), Math.floor(bed.y)),
    near = Object.values(SPOTS).filter((q) => Math.hypot(q.x - bed.x, q.y - bed.y) < 12);
  let best: [number, number] = [bed.x, bed.y], bestD = 99;
  for (let j = -6; j <= 6; j++) for (let i = -8; i <= 8; i++) {
    const x = Math.floor(bed.x) + i + 0.5, y = Math.floor(bed.y) + j + 0.5, d = Math.hypot(x - bed.x, y - bed.y);
    if (d < 1.75 || d >= bestD || roomAt(Math.floor(x), Math.floor(y)) !== room || !canStandAt(x, y)) continue;
    if (near.some((q) => Math.hypot(q.x - x, q.y - y) < 1.2)) continue;
    best = [x, y];
    bestD = d;
  }
  return best;
}

export function polonyaliDogdu(w: World, kok: string): void {
  const p = w.player, k = kokOf(kok) ?? KOKLER[0], semt = dogumSemti(k.id), m = minuteOf(w);
  p.ucus = { yurt: "pl" };
  p.bio.kok = k.id;
  if (p.bio.sex === "e") Object.assign(p.service, { st: "muaf", due: 0 });
  p.school.level = Math.max(1, p.school.level);
  if (!p.school.docs.includes("lise")) p.school.docs.push("lise");
  p.family = makeFamily(w);
  if (k.dil) p.dil = { k: "3".repeat(Math.min(k.dil, KELIMELER.length)), g: -1 };
  p.yol = { ...emptyYol() };
  p.house.items = [];
  gec(w, semt);
  p.done[`semt:${semt}`] = 1;
  if (k.sgh) {
    p.ucus.kagit = { kabul: m + 400 * DAY };
    enrol(w, SGH);
  }
  p.home = { kind: "kira", tier: 0, rent: plKira(w, 0, semt), prop: null, since: 0, semt };
  yerles(w); // from here on the home on the map is this one
  p.phone = { ...emptyPhone(m), who: [evSahibi(w)] };
  p.money = Math.round((k.money * (p.rpg.traits.includes("comert") ? 0.7 : 1)) / zlotyde(m));
  p.fin.bank = 0;
  // up and dressed, a few steps from the bed: the first button of a life must not put one back into it
  const s = SPOTS[homeSpots(homeOfTier(0)).bed];
  if (s) {
    const [x, y] = kalkti(s);
    Object.assign(p, { x, y, fx: 0, fy: 1, mx: 0, my: 0, seat: null });
  }
  p.done = { [`semt:${semt}`]: 1 };
  w.feed = [{ m, text: `18 Nisan 2017, Salı. Varşova'da ilk sabahın; ${k.sgh ? "yurttaki odandasın" : "avlunun dibindeki odandasın"}.` }];
}
