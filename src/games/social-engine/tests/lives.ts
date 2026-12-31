// Ways to live in Daramcık, each played by the machine for months through the doors a person would use: walking up to
// people, choosing what they offer, standing at counters, answering the telephone. Nothing here edits the world. It is how
// the balance is measured: does an honest month pay the rent, does any path run away from the others, does crime cost.
//
//   node --experimental-strip-types src/games/social-engine/tests/lives.ts <path|all> [days=180] [first seed=1] [seeds=4]
//
// Prints one line of JSON a life; scripts/social-engine/balance.mjs runs many and draws the table.
import type { Item, Npc, Player, World } from "../core/types.ts";
import { DAY, TPM, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { r2 } from "../core/money.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { driveTo, steerTo } from "../sim/time/autopilot.ts";
import { findPath } from "../sim/path.ts";
import { BUCKET, LANDLORD, findTarget, homeId, interact, talkChoose, talkEnd, talkStart, wantsRunner } from "../sim/player.ts";
import { serviceAct } from "../sim/services.ts";
import { netWorth } from "../sim/money/finance.ts";
import { COAL_DAY, heatingSeason, usesStove } from "../sim/time/winter.ts";
import { answer, canDo, gigStop, open as openMsg, renewPlan, rentByPhone, takeGig } from "../sim/phone.ts";
import { CLOTH, PORTER, askFor, clothWhy, doorOf, goSee, kept, lookThrough, mend, mendCost, putUp, roomFor, scrap, spreadCloth, worth } from "../sim/money/trade.ts";
import { GOODS } from "../world/money/goods.ts";
import { LICENCE, callTow, enrol, exam, fillPrice, insure, repairPrice, rideOf, worthOf } from "../sim/street/wheels.ts";
import { fightAct, fightClose, fightMoves } from "../sim/crime/fight.ts";
import { LAWYER_FEE, WARY, witnesses } from "../sim/crime/crime.ts";
import { ABLE, canLead, mine, putKasa, room, setHow, setJob, takeKasa, wages } from "../sim/crime/crew.ts";
import { TURFS } from "../world/crime/turf.ts";
import { handValue, racesOf, RACE_TIMES } from "../sim/play/gamble.ts";
import { BIO } from "../world/lines.ts";
import { SERVICES, SPOTS, VENUES, buildingById, homeSpots, isHome, isOpenAt } from "../world/map.ts";
import { visible } from "../sim/people/npc.ts";
import { FURN, unpackAll } from "../sim/family/house.ts";
import { aletVar, calisWhy, hobiOf, hobiPress, kac, sokakHali, sokakWhy } from "../sim/play/hobi.ts";
import { subeYeri } from "../sim/work/subeyeri.ts";
import { subeEngeli, subeOf } from "../sim/work/sube.ts";
import { advertise, buyFix, freeRoom, placeFor, setUpCost, shelfRoom, shopWhy } from "../sim/work/shop.ts";
import { postOf } from "../world/work/jobs.ts";
import { FIX } from "../world/work/shops.ts";
import { schoolOf } from "../world/work/schools.ts";
import { cannot, enrol as enrolAt } from "../sim/work/school.ts";
import { apply, bestWay, entryRung, lacks, momentAct, momentView, nextCall, vacancies, vacant, workDo, workStop } from "../sim/work/career.ts";
import { handWash } from "../sim/body/wear.ts";
import { ITEMS, ORIGINS } from "../world/people.ts";
import { learnPerk, perkBlock } from "../sim/rpg.ts";
import { beginPass, passMinute, passTo, resumePass } from "../sim/time/pass.ts";

export type Path = "durust" | "ticaret" | "suc" | "kumar" | "karisik" | "duzen" | "kariyer" | "diploma" | "esnaf" | "bagimli" | "birakan" | "muzik" | "calgici" | "aksam";
export const PATHS: Path[] = ["durust", "ticaret", "suc", "kumar", "karisik"];
/** Beside the five that are balanced against each other: a life in which nothing is done but to let time go by, three with a post, a school or a
 *  shop, two with a post by day and a bottle in the evening: one goes on with it, one puts it down after two months; and three with a saz: one plays
 *  whenever the street will listen and does odd jobs between, one lives by nothing else once the first tune holds, one lets the working day go by
 *  as "duzen" does and plays in the evenings. */
export const EXTRA: Path[] = ["duzen", "kariyer", "diploma", "esnaf", "bagimli", "birakan", "muzik", "calgici", "aksam"];

export type Result = {
  path: Path;
  seed: number;
  origin: string;
  days: number;
  /** How the life ended, if it did. */
  over: string | null;
  /** What everything the player owns is worth, every thirty days. */
  worth: number[];
  /** The same on the first morning and at the end of each of the first eight weeks: where quick and slow money part. */
  weeks: number[];
  /** The first rent: paid at all before the second fell due, and paid within two days. */
  first: boolean;
  onTime: boolean;
  /** Rents paid, and what is still owed at the end. */
  rents: number;
  owed: number;
  /** Days spent in a cell, arrests, convictions. */
  inside: number;
  arrests: number;
  sabika: number;
  moral: number;
  health: number;
  itibar: number;
  /** The day on which a first rung was climbed in some post; 0: none was. */
  rose: number;
  earned: Record<string, number>;
  spent: Record<string, number>;
};

/** What a player who knows what they want would choose in the creator. */
const TRAITS: Record<Path, [string[], Record<string, number>]> = {
  durust: [["sabirli", "tutumlu"], { beden: 1, karizma: 1, zihin: 1 }],
  ticaret: [["dilbaz", "tutumlu"], { zihin: 1, karizma: 2 }],
  suc: [["kurnaz", "mahalleli"], { sokak: 1, maske: 2 }],
  kumar: [["dilbaz", "yatkin"], { zihin: 2, irade: 1 }],
  karisik: [["kurnaz", "tutumlu"], { maske: 1, sokak: 1, beden: 1 }],
  duzen: [["sabirli", "tutumlu"], { beden: 1, karizma: 1, zihin: 1 }],
  kariyer: [["sabirli", "tutumlu"], { karizma: 1, zihin: 2 }],
  diploma: [["sabirli", "tutumlu"], { karizma: 1, zihin: 2 }],
  esnaf: [["dilbaz", "tutumlu"], { karizma: 2, zihin: 1 }],
  bagimli: [["sabirli", "tutumlu"], { karizma: 1, zihin: 2 }],
  birakan: [["sabirli", "tutumlu"], { karizma: 1, zihin: 2 }],
  muzik: [["sabirli", "tutumlu"], { beden: 1, karizma: 1, maske: 1 }],
  calgici: [["sabirli", "tutumlu"], { beden: 1, karizma: 1, maske: 1 }],
  aksam: [["sabirli", "tutumlu"], { beden: 1, karizma: 1, maske: 1 }],
};
/** Which steps of the skill tree each path takes first. */
const WANTS: Record<Path, string[]> = {
  durust: ["nefes", "hesap", "pazarlik", "akil", "tatlidil", "inat"],
  ticaret: ["hesap", "pazarlik", "akil", "tatlidil", "guven", "nefes"],
  suc: ["pokeryuzu", "kulak", "inkar", "elcabuk", "raconcu", "golge", "nefes"],
  kumar: ["inat", "temiz", "hesap", "nefes"],
  karisik: ["nefes", "pokeryuzu", "kulak", "hesap", "inkar", "akil"],
  kariyer: ["akil", "nefes", "pazarlik", "tatlidil", "hesap", "inat"],
  diploma: ["akil", "nefes", "pazarlik", "tatlidil", "hesap", "inat"],
  bagimli: ["akil", "nefes", "pazarlik", "tatlidil", "hesap", "inat"],
  birakan: ["akil", "nefes", "pazarlik", "tatlidil", "hesap", "inat"],
  esnaf: ["nefes", "hesap", "pazarlik", "akil", "tatlidil", "inat"],
  duzen: ["nefes", "hesap", "pazarlik", "akil", "tatlidil", "inat"],
  muzik: ["nefes", "hesap", "pazarlik", "akil", "tatlidil", "inat"],
  calgici: ["nefes", "hesap", "pazarlik", "akil", "tatlidil", "inat"],
  aksam: ["nefes", "hesap", "pazarlik", "akil", "tatlidil", "inat"],
};

export class Life {
  w: World;
  p: Player;
  path: Path;
  end: number;
  res: Result;
  start: number;
  /** Hours the bot keeps: a burglar sleeps in the morning. */
  bed: [number, number] = [hm(22, 30), hm(6)];
  private rentsBefore = 0;

  constructor(path: Path, seed: number, days: number) {
    const origin = ORIGINS[seed % ORIGINS.length].id,
      [traits, spend] = TRAITS[path];
    this.w = createWorld(seed, "Deniz", undefined, true, { sex: "k", origin, age: 22 + (seed % 17), traits, spend });
    this.p = this.w.player;
    this.path = path;
    this.start = minuteOf(this.w);
    this.end = this.start + days * DAY;
    this.res = { path, seed, origin, days, over: null, worth: [], weeks: [this.worth()], first: false, onTime: false, rents: 0, owed: 0, inside: 0, arrests: 0, sabika: 0, moral: 0, health: 0, itibar: 0, rose: 0, earned: {}, spent: {} };
  }

  // ---- the clock and the books ------------------------------------------------------------------------------------
  get m(): number {
    return minuteOf(this.w);
  }
  get tod(): number {
    return todOf(this.m);
  }
  /** Everything of value: money, holdings, vehicles, what stands in the shop. */
  worth(): number {
    return r2(netWorth(this.w) + this.p.cars.filter((c) => c.how === "own").reduce((s, c) => s + worthOf(c), 0) - this.p.rent.owed);
  }
  tick(): void {
    for (let i = 0; i < TPM; i++) step(this.w);
    this.minute();
  }
  minute(): void {
    const { p, res } = this,
      gone = this.m - this.start;
    if (p.held === "cezaevi" || p.held === "tutuklu" || p.held === "nezaret") res.inside += 1 / DAY;
    if (!res.rose && p.done.terfi) res.rose = Math.ceil(gone / DAY);
    if (gone > 0 && gone % (30 * DAY) === 0 && res.worth.length < gone / (30 * DAY)) res.worth.push(this.worth());
    if (gone % (7 * DAY) === 0 && res.weeks.length < Math.min(9, gone / (7 * DAY) + 1)) res.weeks.push(this.worth());
    const paid = p.done.rent ?? 0;
    if (paid > this.rentsBefore) {
      this.rentsBefore = paid;
      if (paid === 1) {
        // the first falls due at eight in the evening on the first of May
        const due = 13 * DAY + hm(20);
        res.first = this.m < due + 31 * DAY;
        res.onTime = this.m <= due + 2 * DAY;
      }
    }
    if (this.w.kaza) this.book("araç", () => serviceAct(this.w, "kaza", "tutanak", 0));
    if (this.w.fight) this.fight();
    // a word about one's own life is answered there and then, the way anybody with a head would
    if (this.p.career.at?.k === "can") this.book("sağlık", () => momentAct(this.w, bestWay(this.w)));
  }
  /** Do something that changes the purse, and file the difference under a heading. */
  book(k: string, fn: () => unknown): number {
    const { p, res } = this,
      before = p.money + p.fin.bank;
    fn();
    const d = r2(p.money + p.fin.bank - before),
      into = d > 0 ? res.earned : res.spent;
    if (d) into[k] = r2((into[k] ?? 0) + Math.abs(d));
    return d;
  }
  get cash(): number {
    return this.p.money;
  }
  get done(): boolean {
    return !!this.w.over || this.m >= this.end;
  }
  get away(): boolean {
    return !!this.p.sleepUntil || this.done || !!this.w.fight;
  }

  // ---- getting about ----------------------------------------------------------------------------------------------
  /** Walk to a point, giving up after a while. */
  goTo(x: number, y: number, limit = 90, run = false): boolean {
    const { w, p } = this,
      stop = this.m + limit;
    let last = this.m;
    if (p.seat) interact(w);
    while (this.m < stop && !this.away) {
      if (steerTo(w, x, y, run)) return true;
      step(w);
      if (this.m !== last) {
        last = this.m;
        this.minute();
      }
    }
    p.mx = p.my = 0;
    return false;
  }
  /** Get within a step or two of a point by whatever is quickest: the player's own wheels if they are near and it is far. */
  travel(x: number, y: number, limit = 90): boolean {
    const { w, p } = this,
      far = Math.hypot(x - p.x, y - p.y),
      c = p.cars.filter((q) => !q.towed && q.fuel > 0.06 && q.cond > 12).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (!rideOf(w) && c && Math.hypot(c.x - p.x, c.y - p.y) * 2 + 8 < far) this.mountUp(c.x, c.y);
    if (rideOf(w)) {
      const stop = this.m + limit;
      let last = this.m;
      while (this.m < stop && !this.away && rideOf(w)) {
        if (driveTo(w, x, y)) break;
        step(w);
        if (this.m !== last) {
          last = this.m;
          this.minute();
          if (w.convo) this.police();
        }
      }
      p.mx = p.my = 0;
      if (Math.hypot(x - p.x, y - p.y) < 2.2) return true;
      this.getOff();
    }
    return this.goTo(x, y, limit, far > 14);
  }
  private mountUp(x: number, y: number): void {
    if (!this.goTo(x, y + 0.9, 30, true) && !this.goTo(x + 0.9, y, 20, true)) return;
    const t = findTarget(this.w);
    if (t?.kind === "wheels") interact(this.w);
  }
  getOff(): void {
    for (let i = 0; i < 40 && rideOf(this.w) && !this.away; i++) {
      this.p.mx = this.p.my = 0;
      step(this.w);
      if (findTarget(this.w)?.kind === "off") interact(this.w);
    }
  }
  /** Stopped on the road: papers in order or pay what is asked. */
  police(): void {
    const o = this.w.convo?.opts ?? [],
      pick = o.find((q) => q.id === "yol:evrak") ?? o.find((q) => q.id === "yol:ode") ?? o.find((q) => q.id.startsWith("yol:"));
    if (pick) this.book("trafik", () => talkChoose(this.w, pick.id));
    else talkEnd(this.w);
  }
  npc(id: string): Npc {
    return this.w.npcs.find((n) => n.id === id)!;
  }
  atCounter = (n: Npc): boolean => n.act.type === "work" && !n.hidden && n.pi >= n.path.length;
  near(list: Npc[]): Npc | undefined {
    const { p } = this;
    return list.sort((a, b) => (a.x - p.x) ** 2 + (a.y - p.y) ** 2 - ((b.x - p.x) ** 2 + (b.y - p.y) ** 2))[0];
  }
  /** Catch up with someone out of doors and open a conversation. */
  reach(n: Npc, limit = 45): boolean {
    const { w, p } = this,
      stop = this.m + limit;
    let last = this.m;
    if (rideOf(w)) {
      this.travel(n.x, n.y, limit);
      this.getOff();
    } else if (Math.hypot(n.x - p.x, n.y - p.y) > 24) this.travel(n.x, n.y, limit);
    this.getOff();
    if (p.seat) interact(w);
    while (this.m < stop && !this.away) {
      if (n.hidden) return false;
      if ((n.x - p.x) ** 2 + (n.y - p.y) ** 2 < 1.6 && talkStart(w, n.id)) return true;
      steerTo(w, n.x, n.y, true);
      step(w);
      if (this.m !== last) {
        last = this.m;
        this.minute();
      }
    }
    p.mx = p.my = 0;
    return false;
  }
  has(id: string): boolean {
    return !!this.w.convo?.opts.some((o) => o.id === id);
  }

  // ---- what every life needs ----------------------------------------------------------------------------------------
  eat(): void {
    const { w, p } = this;
    // a pot on the stove, if there is something to put in it and home is near
    if ((p.inv.erzak ?? 0) > 0) {
      const s = SPOTS[homeSpots(homeId(w)).cook];
      if (Math.hypot(s.x - p.x, s.y - p.y) < 46) {
        for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0.8, 0.8], [-0.8, 0.8], [0, 0.6]]) {
          if (!findPath(p.x, p.y, s.x + dx, s.y + dy).length) continue;
          this.travel(s.x + dx, s.y + dy, 60);
          this.getOff();
          break;
        }
        if (findTarget(w)?.kind === "cook" || this.goTo(s.x, s.y + 0.6, 10)) {
          if (findTarget(w)?.kind === "cook") {
            interact(w);
            while (p.held === "yemek" && !this.done) this.tick();
            return;
          }
        }
      }
    }
    const sells = w.npcs.filter((n) => this.atCounter(n) && n.job?.sells?.some((s) => ITEMS[s].hunger <= -20)),
      n = this.near(sells);
    if (!n || !this.reach(n)) {
      talkEnd(w);
      return this.tick();
    }
    // a week's groceries, when this counter has them and there is money to spare
    if (this.has("erzak") && (p.inv.erzak ?? 0) < 6 && p.money > 90) this.book("yemek", () => talkChoose(w, "erzak"));
    // the most filling for the lira, of what this counter has
    const opts = w.convo!.opts.filter((o) => o.id.startsWith("buy:") && ITEMS[o.id.slice(4)].hunger <= -20);
    opts.sort((a, b) => ITEMS[a.id.slice(4)].hunger / ITEMS[a.id.slice(4)].price - ITEMS[b.id.slice(4)].hunger / ITEMS[b.id.slice(4)].price);
    if (opts[0]) this.book("yemek", () => talkChoose(w, opts[0].id));
    if (p.done.restDay !== dayOf(this.m)) talkChoose(w, "small");
    if (p.hunger > 45 && opts[0]) this.book("yemek", () => talkChoose(w, opts[0].id));
    talkEnd(w);
  }
  sleep(): void {
    const { w, p } = this;
    this.getOff();
    const bed = SPOTS[homeSpots(homeId(w)).bed];
    if (Math.hypot(bed.x - p.x, bed.y - p.y) > 20) {
      const door = VENUES.find((v) => v.id === homeId(w))!.door!.out;
      this.travel(door[0] + 0.5, door[1] + 0.5, 120);
      this.getOff();
    }
    for (const [dx, dy] of [[0.6, 1.0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1]]) {
      if (!findPath(p.x, p.y, bed.x + dx, bed.y + dy).length) continue;
      this.goTo(bed.x + dx, bed.y + dy, 120);
      if (findTarget(w)?.kind === "bed") break;
    }
    if (findTarget(w)?.kind !== "bed" || !interact(w)) return this.tick();
    while (p.sleepUntil && !this.done) this.tick();
  }
  rent(): boolean {
    const { w, p } = this;
    if (!p.rent.owed || p.money + p.fin.bank < p.home.rent) return false;
    const before = p.rent.owed;
    this.book("kira", () => rentByPhone(w));
    if (p.rent.owed < before) return true;
    if (this.tod < hm(9) || this.tod >= hm(21)) return false;
    if (this.reach(this.npc(LANDLORD), 90) && this.has("rent")) this.book("kira", () => talkChoose(w, "rent"));
    talkEnd(w);
    return true;
  }
  coal(): void {
    const { w, p } = this;
    if (!usesStove(p) || !heatingSeason(this.m + 3 * DAY) || (p.coal ?? 0) >= COAL_DAY * 4) return;
    if (this.tod < hm(8) || this.tod >= hm(20)) return;
    const order = p.money >= 215 + 60 ? "komur:250" : p.money >= 46 + 20 ? "komur:50" : "";
    if (order) this.book("kömür", () => serviceAct(w, "hayat", order, 0));
  }
  /** Chilled through: into the tea house for something hot. */
  warmUp(): void {
    const { w } = this,
      n = w.npcs.find((q) => this.atCounter(q) && q.job?.spot?.startsWith("w.cay"));
    if (!n || !this.reach(n, 40)) {
      talkEnd(w);
      return this.tick();
    }
    const hot = ["buy:salep", "buy:cay"].find((id) => this.has(id));
    if (hot) this.book("sıcak", () => talkChoose(w, hot));
    talkEnd(w);
    for (let i = 0; i < 15 && !this.away; i++) this.tick();
  }
  /** A telephone bill, a vehicle's papers, a point to spend: what is seen to in passing. */
  chores(): void {
    const { w, p } = this;
    if (p.phone.plan <= this.m && p.money + p.fin.bank > 120) this.book("telefon", () => renewPlan(w));
    for (const c of p.cars) if (c.how === "own" && c.tax < this.m && p.money > 200) this.book("araç", () => insure(w, c.id));
    if (p.rpg.points) for (const id of WANTS[this.path]) if (!perkBlock(p, id)) learnPerk(w, id);
    if (p.law.trial && !p.law.lawyer) serviceAct(w, "avukat", "baro", 0);
  }
  private seen = -1;
  private stuck = 0;
  /** Where every hour begins. If the last one took no time at all, let a few minutes go by: nobody stands still for ever. */
  begin(): void {
    if (this.m === this.seen) {
      this.stuck++;
      for (let i = 0; i < Math.min(30, 1 + this.stuck); i++) this.tick();
    } else this.stuck = 0;
    this.seen = this.m;
  }
  /** What cannot wait: true if it took the bot's time. */
  needs(): boolean {
    this.begin();
    const { w, p } = this;
    if (p.sleepUntil) {
      this.tick();
      return true;
    }
    if (w.fight) {
      this.fight();
      return true;
    }
    if (w.convo) {
      if (w.convo.opts.some((o) => o.id.startsWith("yol:"))) this.police();
      else talkEnd(w);
    }
    this.chores();
    this.coal();
    const [b0, b1] = this.bed,
      t = this.tod,
      late = b0 > b1 ? t >= b0 || t < b1 : t >= b0 && t < b1;
    if (late || p.energy < 12) this.sleep();
    else if ((p.cold ?? 0) >= 60 && p.money >= 1.5) this.warmUp();
    else if (p.hunger >= 55 && p.money >= 1.25) this.eat();
    else if (!this.rent()) return false;
    return true;
  }

  // ---- honest work --------------------------------------------------------------------------------------------------
  errand(): boolean {
    const { w, p } = this,
      e = p.errand;
    if (e) {
      if (this.reach(this.npc(e.to), 60) && this.has("give")) this.book("emanet", () => talkChoose(w, "give"));
      talkEnd(w);
      return true;
    }
    if (!wantsRunner(w)) return false;
    const asked = new Set<string>();
    for (let k = 0; k < 3; k++) {
      const n = this.near(w.npcs.filter((q) => this.atCounter(q) && !asked.has(q.id) && q.job?.kind === "vendor" && (wantsRunner(w, q) || !q.job.sells)));
      if (!n) return false;
      asked.add(n.id);
      if (!this.reach(n, 30)) {
        talkEnd(w);
        continue;
      }
      if (this.has("shovel")) {
        this.book("kar", () => talkChoose(w, "shovel"));
        while (p.sleepUntil && !this.done) this.tick();
        return true;
      }
      if (this.has("job")) talkChoose(w, "job");
      if (this.has("numara")) talkChoose(w, "numara");
      talkEnd(w);
      if (p.errand) return true;
    }
    return false;
  }
  fish(): void {
    const { w, p } = this;
    if (p.fish >= BUCKET || (p.fish && this.tod >= hm(18))) {
      const kaptan = w.npcs.find((n) => this.atCounter(n) && n.job?.spot?.includes("balik"));
      if (!kaptan) return this.tick();
      if (this.reach(kaptan, 40) && this.has("sell")) this.book("balık", () => talkChoose(w, "sell"));
      talkEnd(w);
      return;
    }
    const spot = Object.values(SPOTS).find((s) => s.t === "fish" && !w.spots[s.id] && s.x < 46);
    if (!spot) return this.tick();
    this.getOff();
    this.goTo(spot.x, spot.y, 60);
    if (findTarget(w)?.kind !== "fish" || !interact(w)) return this.tick();
    const stop = this.m + 60;
    while (p.seat && p.fish < BUCKET && this.m < stop && p.hunger < 60 && !this.done && !this.offer()) this.tick();
    if (p.seat) interact(w);
  }
  /** The best job on the board that can be done from here, by what it pays for the time it takes. */
  offer(): number | null {
    const { w, p } = this;
    if (p.phone.gig) return null;
    let best: number | null = null,
      top = 0.16;
    for (const g of p.phone.offers) {
      if (g.until < this.m || canDo(w, g) || (g.kind === "gece" && this.path === "durust")) continue;
      const wheels = p.cars.some((c) => !c.towed && c.fuel > 0.15),
        way = Math.hypot(g.stops[0].x - p.x, g.stops[0].y - p.y) + g.stops.slice(1).reduce((s, q, i) => s + Math.hypot(q.x - g.stops[i].x, q.y - g.stops[i].y), 0),
        time = g.kind === "vardiya" ? g.mins + 20 : way / (wheels ? 5 : 3) + 6;
      if (g.kind === "vardiya" && (g.start! - this.m > 5 * 60 || p.energy < 45)) continue;
      const rate = g.pay / time;
      if (rate > top) {
        top = rate;
        best = g.id;
      }
    }
    return best;
  }
  gig(): boolean {
    const { w, p } = this;
    if (!p.phone.gig) {
      const id = this.offer();
      if (id === null) return false;
      takeGig(w, id);
      if (!p.phone.gig) return false;
    }
    const g = p.phone.gig;
    if (g.kind === "vardiya" && g.start! - this.m > 40) return false; // there is time for something else first
    const s = gigStop(w)!;
    this.travel(s.x, s.y, 80);
    if (g.kind === "vardiya") {
      this.getOff();
      this.goTo(s.x, s.y, 20);
      while (p.phone.gig === g && this.m < g.start! - 24 && !this.away) this.tick();
    }
    if (this.away) return true;
    if (Math.hypot(s.x - p.x, s.y - p.y) >= 2.1 && !rideOf(w)) this.goTo(s.x, s.y, 20);
    const kind = g.kind === "vardiya" ? "vardiya" : g.kind === "paket" ? "paket" : g.kind;
    this.book(kind, () => {
      for (let i = 0; i < 30 && findTarget(w)?.kind !== "job"; i++) {
        p.mx = p.my = 0;
        step(w);
      }
      if (findTarget(w)?.kind === "job") interact(w);
      if (g.kind === "vardiya") while (p.held === "vardiya" && !this.done) this.tick();
    });
    if (p.phone.gig === g && gigStop(w) && gigStop(w)!.name === s.name && this.m > g.due - 2) this.tick();
    return true;
  }
  /** Tuesday: a morning at the market, four hours, paid at noon. */
  market(): boolean {
    const { w, p } = this;
    if (dowOf(this.m) !== 1 || this.tod < hm(7, 30) || this.tod >= hm(9, 40) || p.done.marketDay === dayOf(this.m) || p.energy < 35) return false;
    const n = this.near(w.npcs.filter((q) => this.atCounter(q) && (q.job?.spot ?? "").startsWith("w.pazar")));
    if (!n || !this.reach(n, 60)) {
      talkEnd(w);
      return false;
    }
    if ((p.inv.erzak ?? 0) < 8 && this.has("erzak") && p.money > 60) this.book("yemek", () => talkChoose(w, "erzak"));
    if (this.has("pazarIs")) {
      this.book("pazar", () => talkChoose(w, "pazarIs"));
      while (p.sleepUntil && !this.done) this.tick();
    }
    talkEnd(w);
    return true;
  }
  /** A scooter pays for itself with the longer jobs; it needs filling, mending and its papers. */
  wheels(k = "scooter", keep = 1500): boolean {
    const { w, p } = this,
      own = p.cars.find((c) => c.how === "own"),
      price = { scooter: 3200, motor: 7400, araba: 16500, panelvan: 26500 }[k]!;
    if (!own && p.licence.st !== 3) {
      // papers first: the course, three days, the examination
      if (p.licence.st === 0 && p.money + p.fin.bank > price * 0.6 + LICENCE.course + 400) this.book("ehliyet", () => enrol(w));
      else if (p.licence.st === 2 && p.money + p.fin.bank > 300) this.book("ehliyet", () => exam(w));
      return false;
    }
    if (!own) {
      if (p.money + p.fin.bank < price + keep || this.tod < hm(9) || this.tod >= hm(19) || p.phone.gig) return false;
      if (!this.goTo(117.5, 10.2, 140, true)) return true;
      this.book("araç", () => serviceAct(w, "galeri", `al:${k}`, 0));
      return true;
    }
    if (!own.lock && this.tod >= hm(9) && this.tod < hm(19) && p.money > 300 && Math.hypot(own.x - 114.5, own.y - 11) < 6) this.book("araç", () => serviceAct(w, "galeri", "kilit", 0));
    if (own.towed) {
      if (p.money < 200) return false;
      if (this.goTo(55.5, 20.2, 140, true)) this.book("araç", () => serviceAct(w, "karakol", "cekilen", 0));
      return true;
    }
    // out of petrol half way: the tow truck takes it to the lot with enough in the tank to reach the pump
    const far = Math.hypot(own.x - 66.7, own.y - 9.6) > 5;
    if (own.fuel < 0.05 && far && p.money > 100 && !p.phone.gig) this.book("araç", () => callTow(w, own.id));
    // both stops are made at the kerb: the rails run down the middle of the street
    if (own.fuel < 0.22 && p.money > fillPrice(own) + 5 && this.tod >= hm(6) && this.tod < hm(23) && !p.phone.gig) {
      this.travel(66.7, 9.6, 90);
      if (Math.hypot(own.x - 66.7, own.y - 9.6) > 5) return false;
      this.book("araç", () => serviceAct(w, "benzin", "doldur", 0));
      return true;
    }
    if (own.cond < 45 && p.money > repairPrice(own) + 100 && this.tod >= hm(9) && this.tod < hm(19) && !p.phone.gig && !own.sale) {
      this.travel(115.5, 12, 120);
      if (Math.hypot(own.x - 115.5, own.y - 12) > 5) return false;
      this.getOff();
      this.goTo(117.5, 10.2, 20);
      this.book("araç", () => serviceAct(w, "galeri", "tamir", 0));
      return true;
    }
    return false;
  }
  honestHour(): void {
    if (this.gig() || this.market() || this.errand()) return;
    this.fish();
  }

  // ---- a fight, when one comes ----------------------------------------------------------------------------------------
  fight(): void {
    const { w } = this;
    for (let i = 0; i < 80 && w.fight && !w.fight.done; i++) {
      const o = fightMoves(w),
        p = this.p;
      // against a blade: a good fighter in good health stands up to it, anybody else hands over what is in the pocket
      if (o.includes("ver") && (p.stats.saglik < 70 || p.rpg.attr.beden < 5)) fightAct(w, "ver");
      else fightAct(w, p.stats.saglik < 45 && o.includes("kac") ? "kac" : o.includes("vur") ? "vur" : o[0]);
    }
    if (w.fight) fightClose(w);
  }

  finish(): Result {
    const { p, w, res } = this;
    res.over = w.over;
    res.rents = p.done.rent ?? 0;
    res.owed = p.rent.owed;
    res.arrests = p.law.arrests;
    res.sabika = p.law.sabika;
    res.moral = Math.round(p.stats.moral);
    res.health = Math.round(p.stats.saglik);
    res.itibar = Math.round(p.stats.itibar);
    res.inside = Math.round(res.inside * 10) / 10;
    while (res.worth.length < res.days / 30) res.worth.push(this.worth());
    return res;
  }
}

// ---- the five -------------------------------------------------------------------------------------------------------------
/** Errands, shifts, parcels, the market on Tuesdays, a rod by the quay; a scooter once there is money for one. */
export function durust(l: Life): void {
  while (!l.done) if (!l.needs() && !l.wheels()) l.honestHour();
}

/** Closed shops whose doors a crowbar opens after midnight. */
const SHUT = (t: number): { id: string; x: number; y: number }[] => VENUES.filter((b) => !isHome(b.id) && !isOpenAt(b.id, t) && ["bakkal", "lokanta", "cay"].includes(b.id)).map((b) => ({ id: b.id, x: b.door!.out[0] + 0.5, y: b.door!.out[1] + 0.5 }));

export class Shady extends Life {
  /** How much attention is too much for one more job: a job that goes wrong adds fourteen to eighteen, and at twenty-five they come. */
  bold = 7;
  lastJob = -99;

  crowbar(): boolean {
    const { w, p } = this;
    if (p.inv.levye || p.money < 75 || !(this.tod >= hm(21) || this.tod < hm(3, 30))) return false;
    if (!this.goTo(15.5, 7.4, 120, true)) return true;
    this.book("alet", () => serviceAct(w, "silah", "buy:levye", 0));
    return true;
  }
  /** A till after midnight, when nobody is near and the file is thin. */
  burgle(): boolean {
    const { w, p } = this;
    if (!p.inv.levye || this.tod >= hm(5) || this.tod < 5 || p.law.heat > this.bold || p.law.trial || this.lastJob === dayOf(this.m)) return false;
    const guard = (x: number, y: number): number => Math.min(99, ...w.npcs.filter((n) => (n.job?.route === "patrol" || n.job?.route === "devriye") && !n.hidden).map((n) => Math.hypot(n.x - x, n.y - y)));
    const to = SHUT(this.tod).filter((q) => this.m - (p.law.shops?.[q.id] ?? -1e9) > WARY * DAY).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (!to) return false;
    if (Math.hypot(to.x - p.x, to.y - p.y) > 1.2 && !this.goTo(to.x, to.y, 90, true)) return true;
    // wait in the dark for the watchman to go by
    for (let i = 0; i < 150 && !this.away && this.tod < hm(5) && (guard(p.x, p.y) < 13 || witnesses(w, null) > 0); i++) this.tick();
    if (this.away || guard(p.x, p.y) < 10) return true;
    this.lastJob = dayOf(this.m);
    this.book("soygun", () => serviceAct(w, "suc", "soygun", 0));
    return true;
  }
  /** A hand in a pocket where there is a crowd to melt into. */
  pick(): boolean {
    const { w, p } = this;
    if (p.law.heat > this.bold - 1 || p.law.trial) return false;
    const out = w.npcs.filter((n) => !n.hidden && n.job?.route !== "patrol" && n.job?.route !== "devriye" && (n.rel.player ?? 0) < 30 && n.act.type !== "sleep"),
      crowd = (n: Npc): number => out.filter((q) => q !== n && Math.hypot(q.x - n.x, q.y - n.y) < 5).length,
      t = out.filter((n) => crowd(n) >= 3 && crowd(n) <= 7).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (!t) return false;
    const stop = this.m + 30;
    let last = this.m;
    while (this.m < stop && !this.away && !t.hidden && Math.hypot(t.x - p.x, t.y - p.y) > 1.3) {
      steerTo(w, t.x, t.y, true);
      step(w);
      if (this.m !== last) {
        last = this.m;
        this.tick();
      }
    }
    p.mx = p.my = 0;
    if (this.away || t.hidden) return true;
    this.book("cüzdan", () => serviceAct(w, "suc", "yankesici", 0));
    for (let i = 0; i < 12 && !this.away; i++) this.tick();
    return true;
  }
  /** The weekly envelopes, and a new door when the name is big enough. */
  racket(): boolean {
    const { w, p } = this,
      due = Object.keys(p.law.rackets).filter((id) => p.law.rackets[id] <= this.m && this.atCounter(this.npc(id))),
      power = p.law.racon + p.stats.guc * 0.4 + p.stats.nufuz * 0.3;
    const go = (n: Npc, act: string, k: string): boolean => {
      if (!this.travel(n.x, n.y + 0.8, 60) && Math.hypot(n.x - p.x, n.y - p.y) > 1.6) return false;
      this.getOff();
      this.goTo(n.x, n.y, 10);
      if (Math.hypot(n.x - p.x, n.y - p.y) < 1.7) this.book(k, () => serviceAct(w, "suc", act, 0));
      return true;
    };
    if (due.length && p.law.heat < 24) return go(this.npc(due[0]), "topla", "haraç");
    if (power - 18 > 52 && p.law.heat <= this.bold && !p.law.trial && Object.keys(p.law.rackets).length < 6 && this.p.done.racketDay !== dayOf(this.m)) {
      const n = this.near(w.npcs.filter((q) => this.atCounter(q) && !!q.job && q.job.kind !== "route" && !p.law.rackets[q.id]));
      if (!n) return false;
      this.p.done.racketDay = dayOf(this.m);
      return go(n, "harac", "haraç");
    }
    return false;
  }
  /** People of one's own: made friends of first, then asked; a corner taken, somebody standing at it, the envelopes on Saturday. */
  crew(how: "koru" | "harac"): boolean {
    const { w, p } = this,
      c = p.crew,
      t = this.tod;
    if (!canLead(p) || p.law.trial) return false;
    const own = mine(w);
    for (const q of own) if ((c.how[q] ?? "koru") !== how) setHow(w, q, how);
    // whoever has nothing to do: one at each corner, then one for the envelopes, then a second at each corner
    const at = (q: string, job: string): number => c.hands.filter((h) => h.job === job && h.turf === q).length;
    for (const h of c.hands) {
      if (h.out > this.m || h.job !== "bos") continue;
      const bare = own.find((q) => !at(q, "nobet")),
        free = TURFS.find((q) => !w.turf[q.id].who && !at(q.id, "nobet")),
        till = own.find((q) => !at(q, "topla"));
      if (bare) setJob(w, h.id, "nobet", bare);
      else if (free) setJob(w, h.id, "nobet", free.id);
      else if (till) setJob(w, h.id, "topla", till);
      else if (own.length) setJob(w, h.id, "nobet", own.sort((a, b) => at(a, "nobet") - at(b, "nobet"))[0]);
    }
    const due = wages(p);
    if (c.kasa > due * 1.3 + 60 && c.hands.length) this.book("tayfa", () => takeKasa(w));
    // once a day each: the pay in the box, a corner, a friend
    if (dowOf(this.m) === 4 && t >= hm(12) && t < hm(18) && c.kasa < due && p.money > due + 30) this.book("tayfa", () => putKasa(w, Math.ceil(due - c.kasa)));
    if ((t >= hm(18) || t < hm(2)) && p.done.cornerDay !== dayOf(this.m - hm(4)) && c.hands.length) {
      const q = TURFS.find((x) => !w.turf[x.id].who);
      if (q) {
        p.done.cornerDay = dayOf(this.m - hm(4));
        if (this.goTo(q.corner[0], q.corner[1], 120, true)) serviceAct(w, "kose", "al", 0);
        return true;
      }
    }
    if (t >= hm(12) && t < hm(20) && dowOf(this.m) === 5) {
      const q = TURFS.find((x) => w.turf[x.id].who === "sen" && !at(x.id, "topla") && (c.f[`zarf:${x.id}`] ?? -9) < dayOf(this.m));
      if (q) {
        if (this.goTo(q.corner[0], q.corner[1], 120, true)) this.book("tayfa", () => serviceAct(w, "kose", "zarf", 0));
        return true;
      }
    }
    if (c.hands.length < room(p) && t >= hm(12) && t < hm(21) && (p.done.asked ?? -1) !== dayOf(this.m) * 10 + 2) {
      const n = w.npcs.filter((q) => ABLE[q.id] && !c.hands.some((h) => h.id === q.id) && !q.hidden && q.act.type !== "sleep" && p.met[q.id]?.small !== dayOf(this.m) && !c.f[`ihanet:${q.id}`] && this.m >= (c.f[`sor:${q.id}`] ?? 0) && (q.rel.player ?? 0) > -20).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0))[0];
      if (!n) return false;
      p.done.asked = Math.floor((p.done.asked ?? 0) / 10) === dayOf(this.m) ? p.done.asked! + 1 : dayOf(this.m) * 10 + 1;
      if (this.reach(n, 60)) {
        talkChoose(w, "small");
        if (this.has("treat") && p.money > 20) this.book("ikram", () => talkChoose(w, "treat"));
        if (this.has("about")) talkChoose(w, "about");
        if (this.has("tayfa:sor")) talkChoose(w, "tayfa:sor");
      }
      talkEnd(w);
      return true;
    }
    return false;
  }
  lawyer(): void {
    const { w, p } = this;
    if (p.law.trial && p.law.lawyer < 2 && p.money >= LAWYER_FEE + 200) this.book("avukat", () => serviceAct(w, "avukat", "tut", 0));
  }
  /** Home, door shut, until the street has forgotten a little. */
  lieLow(): void {
    const { w, p } = this;
    if (homeId(w) && Math.hypot(p.x - 10.5, p.y - 5.5) > 4) this.goTo(10.5, 5.5, 90, true);
    for (let i = 0; i < 45 && !this.away && p.hunger < 60; i++) this.tick();
  }
}
/** Pockets by day, tills by night, envelopes by the week; home when the street has heard too much. */
export function suc(l: Shady): void {
  l.bed = [hm(6), hm(12)];
  while (!l.done) {
    l.lawyer();
    if (l.needs()) continue;
    if (l.crew("harac") || l.racket() || l.crowbar() || l.burgle()) continue;
    if (l.tod >= hm(12) && l.tod < hm(21) && l.pick()) continue;
    if (l.p.law.heat < 20 && l.gig()) continue;
    l.lieLow();
  }
}

/** Somebody who lives off Elden: looks, haggles, mends, sells; works by the hour when there is nothing to look at. */
export class Dealer extends Life {
  /** What may be spent on things: the rent comes first, and the nearer it is the more of it is kept back. */
  spare(): number {
    const { p } = this,
      days = (p.rent.due - this.m) / DAY,
      keep = p.rent.owed + p.home.rent * clamp01(1.15 - days / 20) + 40;
    return p.money + p.fin.bank - keep;
  }
  letters(): void {
    const { w, p } = this;
    for (const q of [...p.phone.msgs]) {
      if (q.kind !== "elden" || !openMsg(w, q)) continue;
      const i = p.elden.items.find((x) => String(x.id) === q.ref);
      if (!i) continue;
      const fair = worth(i.k, i.cond, false);
      answer(w, q.id, i.flaw && i.known && q.opts!.some((o) => o.id === "dogru") ? "dogru" : q.n! < fair * 0.9 && q.opts!.some((o) => o.id === "son") ? "son" : q.n! >= Math.min(fair * 0.72, i.paid * 1.1) ? "ok" : "yok");
    }
    for (const i of p.elden.items) if (!i.ask && !i.deal && (i.fixed || p.elden.f[`el:${i.id}`] !== undefined)) putUp(w, i.id, 1);
    // what nobody wants goes cheaper after a week, and to the scrap man after three
    for (const i of p.elden.items) if (i.ask && !i.deal) {
      if (this.m - i.since > 21 * DAY) this.book("elden", () => scrap(w, i.id));
      else if (this.m - i.since > 7 * DAY && i.ask > askFor(i, 0.85)) putUp(w, i.id, 0.85);
    }
  }
  /** To wherever somebody is: up to them in the street, or to their bell. */
  find(id: string): boolean {
    const { w, p } = this,
      n = this.npc(id);
    if (n.hidden === null) return this.reach(n, 60);
    if (n.hidden !== n.home || n.act.type === "sleep" || this.tod < hm(8, 30) || this.tod >= hm(21, 45)) return false;
    const d = doorOf(n);
    if (!this.travel(d.x, d.y + 0.2, 90)) return false;
    this.getOff();
    this.goTo(d.x, d.y + 0.2, 10);
    return findTarget(w)?.kind === "zil" && interact(w) && p.met[id] !== undefined;
  }
  deliver(): boolean {
    const { w, p } = this;
    for (const i of p.elden.items) {
      if (!i.deal || GOODS[i.k].big) continue;
      const n = this.npc(i.deal.who);
      if (n.hidden !== null && (n.hidden !== n.home || n.act.type === "sleep" || this.tod < hm(8, 30) || this.tod >= hm(21, 45))) continue;
      if (this.find(n.id) && this.has(`elden:ver:${i.id}`)) this.book("elden", () => talkChoose(w, `elden:ver:${i.id}`));
      talkEnd(w);
      return true;
    }
    return false;
  }
  look(): boolean {
    const { w, p } = this,
      e = p.elden;
    lookThrough(w);
    const chance = (a: (typeof e.ads)[number]): number => {
      const n = this.npc(a.who),
        there = n.hidden === null || (n.hidden === n.home && n.act.type !== "sleep");
      if (!there || a.ask > this.spare() || kept(e) + (GOODS[a.k].big ? 2 : 1) > roomFor(w)) return 0;
      const after = worth(a.k, Math.min(95, a.told - 12 + 18), false) * 0.95 - mendCost({ k: a.k } as Item) - (GOODS[a.k].big ? PORTER : 0);
      return after - a.ask * 0.93;
    };
    const a = [...e.ads].filter((q) => !p.done[`gecti:${q.id}`]).sort((x, y) => chance(y) - chance(x))[0];
    if (!a || chance(a) < 9 || this.tod < hm(8, 30) || this.tod >= hm(21)) return false;
    p.done[`gecti:${a.id}`] = 1;
    if (e.go !== a.id) goSee(w, a.id);
    if (!this.find(a.who)) {
      talkEnd(w);
      return true;
    }
    if (this.has(`elden:gel:${a.id}`)) talkChoose(w, `elden:gel:${a.id}`);
    if (this.has(`elden:bak:${a.id}`)) talkChoose(w, `elden:bak:${a.id}`);
    if (this.has(`elden:paz:${a.id}`)) talkChoose(w, `elden:paz:${a.id}`);
    const cond = a.bak === 2 ? a.cond : a.told - 12,
      after = worth(a.k, Math.min(95, cond + 18), false) * 0.95 - mendCost({ k: a.k } as Item) - (GOODS[a.k].big ? PORTER : 0);
    if (after - a.ask >= 7 && !a.hot) this.book("mal", () => talkChoose(w, `elden:al:${a.id}`));
    e.go = 0;
    talkEnd(w);
    return true;
  }
  bench(): boolean {
    const { w, p } = this,
      i = p.elden.items.find((q) => !q.fixed && !q.deal && p.elden.f[`el:${q.id}`] !== dayOf(this.m) && p.money >= mendCost(q) + 5);
    if (!i || p.energy < 25) return false;
    const b = VENUES.find((v) => v.id === homeId(w))!;
    this.getOff();
    if (!this.travel(b.door!.in[0] + 0.5, b.door!.in[1] + 0.5, 90)) return false;
    this.getOff();
    this.book("malzeme", () => mend(w, i.id));
    while (p.held === "tamir" && !this.done) this.tick();
    return true;
  }
  cloth(): boolean {
    const { w, p } = this;
    if (dowOf(this.m) !== 1 || this.tod < hm(8) || this.tod > hm(12) || p.elden.f.ortu === dayOf(this.m) || p.elden.items.filter((i) => !GOODS[i.k].big && !i.deal).length < 3 || p.energy < 40) return false;
    if (!this.travel(CLOTH.x, CLOTH.y, 120)) return true;
    this.getOff();
    if (clothWhy(w)) {
      this.goTo(CLOTH.x, CLOTH.y, 20);
      if (clothWhy(w)) return false;
    }
    this.book("elden", () => {
      spreadCloth(w);
      while (p.held === "ortu" && !this.done) this.tick();
    });
    return true;
  }
}
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
export function ticaret(l: Dealer): void {
  while (!l.done) {
    l.letters();
    if (l.needs()) continue;
    if (l.deliver() || l.cloth() || l.look() || l.bench()) continue;
    if (!l.wheels("scooter", 2600)) l.honestHour();
  }
}

export class Gambler extends Shady {
  table(): boolean {
    const { w, p } = this,
      day = dayOf(this.m - hm(6));
    if (p.money < 80 || !(this.tod >= hm(21) || this.tod < hm(2)) || this.p.done.tableDay === day) return false;
    if (!this.goTo(15.5, 7.4, 120, true)) return true;
    this.p.done.tableDay = day;
    // a third of what is in the pocket goes to the table; up by half or down to nothing, and out
    const bring = p.money / 3,
      floor = p.money - bring,
      goal = p.money + bring * 0.8;
    this.book("masa", () => {
      for (let i = 0; i < 60 && p.money > floor && p.money < goal && !this.away; i++) {
        const v = Math.max(10, Math.round(bring / 8));
        if (p.money < v) break;
        serviceAct(w, "kumar", "bj:deal", v);
        while (p.bj) {
          const me = handValue(p.bj.me),
            d = Math.min(10, p.bj.dealer[0]);
          const hard = me >= 17 || (me >= 13 && d >= 2 && d <= 6) || (me === 12 && d >= 4 && d <= 6);
          serviceAct(w, "kumar", hard ? "bj:stand" : (me === 11 || me === 10) && d >= 2 && d <= 9 && p.bj.me.length === 2 && p.money >= p.bj.stake ? "bj:double" : "bj:hit", 0);
        }
        this.tick();
        this.tick();
      }
    });
    return true;
  }
  horses(): boolean {
    const { w, p } = this;
    if (p.done.toteDay === dayOf(this.m) || this.tod < hm(11, 30) || this.tod >= hm(16) || p.money < 60) return false;
    if (!this.goTo(17.5, 9.9, 90, true)) return true;
    p.done.toteDay = dayOf(this.m);
    const card = racesOf(dayOf(this.m));
    this.book("ganyan", () => {
      RACE_TIMES.forEach((t, i) => {
        if (t <= this.tod || i % 2) return;
        const h = card[i].horses.reduce((b, q, k) => (q.p > card[i].horses[b].p ? k : b), 0);
        serviceAct(w, "ganyan", `at:${i}:${h}`, 10);
      });
    });
    return true;
  }
}
/** Works by day like anybody, and takes a third of it to the back room at night; a ticket on the horses at noon. */
export function kumar(l: Gambler): void {
  l.bed = [hm(1), hm(8)];
  while (!l.done) if (!l.needs() && !l.horses() && !l.table()) l.honestHour();
}
/** Honest by day; now and then, when the street has forgotten, a till after midnight. */
export function karisik(l: Shady): void {
  l.bold = 5;
  while (!l.done) {
    l.lawyer();
    const night = l.p.inv.levye && l.p.law.heat <= l.bold && !l.p.law.trial && ["bakkal", "lokanta", "cay"].some((q) => l.m - (l.p.law.shops?.[q] ?? -1e9) > WARY * DAY);
    l.bed = night ? [hm(3), hm(8)] : [hm(22, 30), hm(6)];
    if (l.needs()) continue;
    if (l.crowbar() || (l.tod < hm(5) && l.burgle())) continue;
    if (l.tod < hm(6) || l.tod >= hm(22, 30)) {
      l.tick();
      continue;
    }
    if (!l.wheels()) l.honestHour();
  }
}

/** Holds down a post, and does in the evening and at the weekend what an honest day is made of. */
export class Clerk extends Life {
  /** Money for the pocket out of the bank, where a wage goes. */
  draw(): boolean {
    const { w, p } = this;
    if (p.money >= 40 || p.fin.bank < 80) return false;
    const s = SERVICES.filter((q) => q.id === "atm").sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (!this.travel(s.x, s.y, 90)) return true;
    this.getOff();
    if (this.goTo(s.x, s.y, 15)) serviceAct(w, "atm", "cek", Math.min(p.fin.bank, 220));
    return true;
  }
  wash(): boolean {
    const { w, p } = this,
      s = SPOTS[`${homeId(w)}.dolap`];
    if (p.closet.kir < 40 || p.energy < 30 || !s || Math.hypot(s.x - p.x, s.y - p.y) > 12) return false;
    this.getOff();
    this.goTo(s.x, s.y + 0.6, 40);
    handWash(w);
    return true;
  }
  /** What has come up is answered the way that suits best. */
  answer(): boolean {
    if (!this.p.career.at) return false;
    this.book(this.p.career.at.k === "aile" ? "aile" : "maaş", () => momentAct(this.w, bestWay(this.w)));
    this.tick();
    return true;
  }
  seek(): boolean {
    const { w, p } = this,
      c = p.career;
    if (c.job || c.seek || p.done.seekDay === dayOf(this.m)) return false;
    p.done.seekDay = dayOf(this.m);
    const q = vacancies(w).filter((x) => !lacks(w, x) && (this.path !== "diploma" || (x.to > x.from && x.to <= hm(18, 30)))).sort((a, b) => b.rungs[entryRung(w, b)].pay - a.rungs[entryRung(w, a)].pay)[0];
    if (q) apply(w, q.id);
    return false;
  }
  /** Whether work or an interview begins within so many minutes. */
  soon(mins: number): boolean {
    const q = nextCall(this.w);
    return !!q && q.m - this.m < mins;
  }
  /** To the door in good time, and in. */
  report(): boolean {
    const { w, p } = this,
      c = p.career,
      post = nextCall(w),
      at = post?.m ?? 0;
    if (!post || at - this.m > 85) return false;
    this.travel(post.x, post.y, 80);
    this.getOff();
    this.goTo(post.x, post.y, 20);
    while (!this.away && this.m < at - 12) this.tick();
    if (this.away || !workStop(w)) return this.tick(), true;
    this.book("maaş", () => workDo(w));
    if (!p.held && !c.at) for (let i = 0; i < 5; i++) this.tick(); // turned back at the door: the next boat, a breath
    while ((p.held === "mesai" || p.held === "dukkan" || p.held === "ders" || p.held === "sinav" || c.at) && !this.done) if (!this.answer()) this.tick();
    return true;
  }
  /** Evenings at the accountants' course, as soon as there is something put by; nothing that takes the evenings meanwhile. */
  learn(): void {
    const { w, p } = this;
    // the paper is on the wall: to the office that asks for it
    if (p.school.docs.includes("ticaret") && !p.career.seek && p.career.job?.post !== "buro" && p.done.okulDay !== dayOf(this.m)) {
      const office = postOf("buro");
      p.done.okulDay = dayOf(this.m);
      if (vacant(w, office) && !lacks(w, office)) apply(w, "buro");
      return;
    }
    if (p.school.at || p.done.okulDay === dayOf(this.m) || this.m - this.start < 20 * DAY) return;
    p.done.okulDay = dayOf(this.m);
    if (!cannot(w, schoolOf("muhasebe")) && p.money + p.fin.bank > 1700) this.book("okul", () => enrolAt(w, "muhasebe"));
  }
}
/** The clerk's life with a bottle waiting at home. "bagimli" goes on with it; "birakan" says after two months that it is over, and takes the hand
 *  that is held out: the doctor's, the ring of chairs on a Thursday, the voice at the other end of the line. */
export class Hooked extends Clerk {
  get over(): boolean {
    return this.path === "birakan" && this.m - this.start >= 60 * DAY;
  }
  override answer(): boolean {
    const { w, p } = this,
      at = p.career.at;
    if (at?.k !== "huy") return super.answer();
    const kind = at.id.split(":")[0],
      v = momentView(w)!,
      way = kind === "aksam" ? (this.over ? "b" : v.ways[0].id) : kind === "ses" ? (this.over ? bestWay(w) : "v") : kind === "karar" ? "doktor" : kind === "poli" ? "0" : kind === "halka" ? "1" : bestWay(w);
    this.book("alışkanlık", () => momentAct(w, v.ways.some((q) => q.id === way) ? way : bestWay(w)));
    this.tick();
    return true;
  }
  /** Down to the arcade for a bottle, and three glasses of it at home; once the evening asks by itself, it is left to the evening. */
  drink(): boolean {
    const { w, p } = this;
    if (this.over) {
      if (p.huy?.k.alkol && !p.huy.k.alkol.birak && !p.career.at) serviceAct(w, "huy", "birak:alkol", 0);
      return false;
    }
    if (p.done.icDay === dayOf(this.m) || (p.body.dep.alkol ?? 0) >= 25 || this.tod < hm(18, 30) || this.tod >= hm(22, 20) || p.held) return false;
    if (!p.inv.raki) {
      const hall = SERVICES.find((q) => q.id === "pasaj")!;
      if (p.money < 70 || this.tod >= hm(21, 20) || !this.travel(hall.x, hall.y, 70)) return false;
      this.getOff();
      if (this.goTo(hall.x, hall.y, 15)) this.book("alışkanlık", () => serviceAct(w, "tekel", "buy:raki", 0));
      if (!p.inv.raki) p.done.icDay = dayOf(this.m);
      return true;
    }
    p.done.icDay = dayOf(this.m);
    for (let i = 0; i < 3 && p.inv.raki && !p.held; i++) serviceAct(w, "canta", "use:raki", 0);
    return true;
  }
}
export function kariyer(l: Clerk): void {
  while (!l.done) {
    const j = l.p.career.job,
      from = j ? postOf(j.post).from : hm(9);
    l.bed = from >= hm(19) ? [hm(3, 20), hm(10)] : from < hm(7) ? [hm(21, 15), Math.max(hm(4, 30), from - 80)] : [hm(22, 30), hm(6)];
    // the bell first: whoever is chilled or hungry warms up and eats at work
    if (l.answer() || (l.soon(60) && l.p.energy >= 14 && !l.p.sleepUntil && !l.w.fight && !l.w.convo && l.report()) || l.needs()) continue;
    if (l.path === "diploma") l.learn();
    l.seek();
    if (l.report() || l.draw() || l.wash() || (l instanceof Hooked && l.drink())) continue;
    // nothing is begun that may not be over when the bell goes
    if (l.soon(170)) l.tick();
    else if (!l.wheels("scooter", 2600)) l.honestHour();
  }
}

/** Puts money by until it is enough for a shop, and then stands in it. Which shop goes by the seed, so that the path is the
 *  middle of them all; each goes where it belongs. */
export class Keeper extends Clerk {
  want: [kind: string, room: string];
  constructor(path: Path, seed: number, days: number) {
    super(path, seed, days);
    const all: [string, string][] = [["bakkal", "selvi"], ["kafe", "cinar"], ["bufe", "kosk"], ["lokanta", "cinar"], ["kirtasiye", "selvi"], ["tamir", "selvi"], ["internet", "cinar"]];
    this.want = all[seed % all.length];
  }
  /** A keeper who has made the trip can take a second lease. The ordinary Daramcık route never leaves town. */
  branch(manager: string): boolean {
    const { w } = this, place = w.place, desk = place && subeYeri(place);
    if (!place || !desk || !this.p.shop || subeOf(w, place) || this.tod < hm(8) || this.tod >= hm(20)) return false;
    this.getOff();
    if (!this.goTo(desk.x, desk.y) || subeEngeli(w, place, `ac:${manager}`)) return false;
    this.book("şube", () => serviceAct(w, `sube:${manager}`, `ac:${manager}:evet`, 0));
    return !!subeOf(w, place);
  }
  /** To the empty room with the money, by day. */
  settle(): boolean {
    const { w, p } = this,
      [kind, at] = this.want,
      cost = setUpCost(w, at, kind).reduce((v, [, n]) => v + n, 0);
    if (p.shop || p.money + p.fin.bank < cost + 350 || p.rent.owed || this.tod < hm(9) || this.tod > hm(18) || shopWhy(w, at, kind)) return false;
    const d = buildingById(at).door!.out;
    this.travel(d[0] + 0.5, d[1] + 1.5, 90);
    this.getOff();
    if (this.goTo(d[0] + 0.5, d[1] + 0.6, 30)) this.book("dükkân", () => serviceAct(w, `yer:${at}`, `ac:${kind}`, 0));
    this.tick();
    return true;
  }
  /** Once a week, over the book: a shelf where goods were short of one, a sign when it can be paid for, word put about. */
  manage(): void {
    const { w, p } = this,
      s = p.shop;
    if (!s || this.m < s.ready + 6 * DAY || (p.done.defterDay ?? -9) > dayOf(this.m) - 7) return;
    p.done.defterDay = dayOf(this.m);
    const spare = s.till + p.fin.bank - 900,
      miss = s.log.slice(-6).reduce((v, d) => v + Object.values(d.miss).reduce((a, b) => a + b, 0), 0),
      room = shelfRoom(s),
      // people turned away at the door for want of a chair: one more, as long as there is a place for it
      more = { kafe: "masa", lokanta: "masa", internet: "ekran" }[s.kind],
      full = s.log.slice(-6).reduce((v, d) => v + d.lost, 0) / 6;
    if (more && full > 3 && spare > FIX[more].price + 400 && placeFor(s, more)) buyFix(w, more);
    else if (spare > 250 && miss > 14 && room.raf && placeFor(s, "raf")) buyFix(w, "raf");
    else if (spare > 1100 && miss > 14 && room.soguk && freeRoom(s, true) < 12 && placeFor(s, "dolap")) buyFix(w, "dolap");
    else if (spare > 900 && !s.up.tabela) buyFix(w, "tabela");
    else if (spare > 200 && s.ad < 62) advertise(w, "ilan");
    advertise(w, "grup");
  }
}
export function esnaf(l: Keeper): void {
  while (!l.done) {
    const s = l.p.shop;
    l.bed = s && s.open[0] < hm(9) ? [hm(22), Math.max(hm(5), s.open[0] - 110)] : [hm(22, 45), hm(6, 30)];
    if (l.answer() || (s && l.soon(60) && l.p.energy >= 14 && !l.p.sleepUntil && !l.w.fight && !l.w.convo && l.report()) || l.needs()) continue;
    l.manage();
    if (l.settle() || (s && l.report()) || l.draw() || l.wash()) continue;
    if (s && l.soon(170)) l.tick();
    else l.honestHour();
  }
}

/** The day set once, for as much work as fits into it. */
function kur(p: Player): void {
  Object.assign(p.routine, { work: { k: "cikar", from: hm(8), to: hm(18), days: 127 }, food: "ucuz", sport: { k: "yok", days: 0 }, free: "ev", invite: "git", pays: true, quiet: ["selam", "mesaj", "para", "saglik"] });
}
/** Days go by by themselves until then; whatever stops them is waved on. */
function gecsin(l: Life, to: number): void {
  const { w, p } = l,
    pass = beginPass(w, Math.min(l.end, to));
  while (minuteOf(w) < pass.to && !w.over) {
    const stops = passMinute(w, pass);
    l.minute();
    if (!stops.length) continue;
    for (const s of stops) {
      const q = p.phone.msgs.find((x) => x.id === s.msg);
      if (q?.kind === "borc") answer(w, q.id, "yok");
    }
    if (p.rpg.points) for (const k of WANTS.duzen) if (!perkBlock(p, k)) learnPerk(w, k);
    resumePass(w, pass);
  }
}
/** Sets the day once and lets the months go by. */
export function duzen(l: Life): void {
  kur(l.p);
  while (!l.done) gecsin(l, passTo(l.w, "ay"));
}
/** The same working day, but the evenings are one's own: a saz, and wherever people stand. */
export function aksam(l: Calan): void {
  kur(l.p);
  while (!l.done) {
    gecsin(l, dayOf(l.m) * DAY + (l.tod < hm(18, 5) ? 0 : DAY) + hm(18, 5));
    while (!l.done && l.tod >= hm(18) && l.tod < hm(22, 30)) if (!l.needs() && !l.get() && !l.play() && !l.practise()) for (let i = 0; i < 10 && !l.away; i++) l.tick();
  }
}

/** Buys a saz with the first money to spare, learns behind a closed door, then plays where people stand. */
export class Calan extends Life {
  /** How well the little game in the street goes under this hand (ui/play/el.ts); nothing: as it comes. */
  el: number | null = null;
  /** The instrument, from the shop's page to its place in the room. */
  get(): boolean {
    const { w, p } = this;
    if (aletVar(p, "muzik")) return false;
    if (p.house.box.includes("saz")) {
      const d = VENUES.find((v) => v.id === homeId(w))!.door!.in;
      if (this.travel(d[0] + 0.5, d[1] + 0.5, 120)) {
        this.getOff();
        unpackAll(w);
      }
      return true;
    }
    if (!p.house.orders.some((o) => o.k === "saz") && p.money + p.fin.bank > FURN.saz.price + 160) this.book("saz", () => hobiPress(w, "getir:saz"));
    return false;
  }
  /** Two hours a day at most: the third teaches next to nothing. */
  practise(): boolean {
    const { w, p } = this,
      h = hobiOf(w);
    if (!aletVar(p, "muzik") || kac(p, "muzik") >= 5 || p.energy < 40 || (h.f["g:muzik"] === dayOf(this.m) && (h.f["n:muzik"] ?? 0) >= (kac(p, "muzik") ? 1 : 2))) return false;
    if (this.tod < hm(8) || this.tod >= hm(22)) return false;
    const d = VENUES.find((v) => v.id === homeId(w))!.door!.in;
    if (!this.travel(d[0] + 0.5, d[1] + 0.5, 90)) return false;
    this.getOff();
    if (!this.goTo(d[0] + 0.5, d[1] + 0.5, 20) || calisWhy(w, "muzik")) return false;
    hobiPress(w, "elle:muzik");
    while (p.held === "hobi" && !this.done) this.tick();
    return true;
  }
  /** To where most people stand, and the box open on the ground. */
  play(): boolean {
    const { w, p } = this,
      quick = sokakWhy(w);
    if (/sazın|önce evde|dinleyen|ıslanır|dinlensin|yorgun/.test(quick)) return false;
    const out = w.npcs.filter((n) => visible(n) && Math.hypot(n.x - p.x, n.y - p.y) < 60),
      crowd = (n: Npc): number => out.filter((q) => Math.hypot(q.x - n.x, q.y - n.y) < 7).length * sokakHali(w, n.x, n.y).taze,
      to = out.map((n) => ({ n, v: crowd(n) - Math.hypot(n.x - p.x, n.y - p.y) / 30 })).sort((a, b) => b.v - a.v)[0];
    if (!to || to.v < 2 || !this.travel(to.n.x, to.n.y, 60)) return false;
    this.getOff();
    if (sokakWhy(w)) return false;
    this.book("sokakta müzik", () => hobiPress(w, `elle:sokak${this.el === null ? "" : `:${this.el}`}`));
    while (p.held === "hobi" && !this.done) this.tick();
    return true;
  }
}
export function muzik(l: Calan): void {
  while (!l.done) {
    if (l.needs()) continue;
    if (l.p.phone.gig || !(l.get() || l.play() || l.practise())) {
      const only = l.path === "calgici" && kac(l.p, "muzik") >= 1;
      // between two sets: where people are, not behind a door
      if (only) {
        l.goTo(20.5, 16.5, 30);
        for (let i = 0; i < 10 && !l.away; i++) l.tick();
      }
      else if (!l.wheels()) l.honestHour();
    }
  }
}

export function live(path: Path, seed: number, days: number): { l: Life; res: Result } {
  const l = path === "ticaret" ? new Dealer(path, seed, days) : path === "suc" || path === "karisik" ? new Shady(path, seed, days) : path === "kumar" ? new Gambler(path, seed, days) : path === "esnaf" ? new Keeper(path, seed, days) : path === "muzik" || path === "calgici" || path === "aksam" ? new Calan(path, seed, days) : path === "bagimli" || path === "birakan" ? new Hooked(path, seed, days) : path === "kariyer" || path === "diploma" ? new Clerk(path, seed, days) : new Life(path, seed, days);
  if (path === "durust") durust(l);
  else if (path === "ticaret") ticaret(l as Dealer);
  else if (path === "suc") suc(l as Shady);
  else if (path === "kumar") kumar(l as Gambler);
  else if (path === "duzen") duzen(l);
  else if (path === "kariyer" || path === "diploma" || path === "bagimli" || path === "birakan") kariyer(l as Clerk);
  else if (path === "esnaf") esnaf(l as Keeper);
  else if (path === "aksam") aksam(l as Calan);
  else if (path === "muzik" || path === "calgici") muzik(l as Calan);
  else karisik(l as Shady);
  return { l, res: l.finish() };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const which = process.argv[2] ?? "all",
    days = Number(process.argv[3] ?? 180),
    from = Number(process.argv[4] ?? 1),
    many = Number(process.argv[5] ?? 4);
  void BIO;
  for (let s = from; s < from + many; s++)
    for (const path of which === "all" ? [...PATHS, ...EXTRA] : (which.split(",") as Path[])) {
      const t0 = Date.now(),
        { res } = live(path, s, days);
      console.log(JSON.stringify({ ...res, sec: Math.round((Date.now() - t0) / 100) / 10 }));
    }
}
