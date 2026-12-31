// What is within reach, and what happens when the player uses it.
import type { Cat, World } from "../core/types.ts";
import { inWindow, DAY, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import { bump, unwind } from "./stats.ts";
import { workDo, workStop } from "./work/career.ts";
import { shopTarget, tend } from "./work/shop.ts";
import { wired } from "./body/vice.ts";
import { DEEDS } from "../world/money/lease.ts";
import { cook } from "./street/selvili.ts";
import { SERVICES, SPOTS, isOpen, canCross, roomAt, homeSpots, venueAt } from "../world/district.ts";
import { moving, visible } from "./people/npc.ts";
import { gigDo, gigStop } from "./phone.ts";
import { dismount, mount, nameOf, rideOf, wheelsNear } from "./street/wheels.ts";
import { thingNear, doThing, atHome } from "./family/house.ts";
import { doorTrade, ringBell } from "./money/trade.ts";
import { TURFS, rivalDef } from "../world/crime/turf.ts";
import { kimin, koseBurada } from "./crime/yerkose.ts";
import { soulOf, speakTo } from "./family/household.ts";
import { doWhy, isKid, near as nearSwings } from "./family/child.ts";
import { canDuck, duck, duckOdds } from "./crime/chase.ts";
import { atDoor, garageAct } from "./street/garage.ts";
import { copeBak, olayaBak, vardir } from "./play/dis.ts";
import { olayNear } from "./people/olay.ts";
import { copNear } from "./work/ufak.ts";
import { allHere } from "../core/late.ts";
import { sozAt } from "./people/ses.ts";
import { begin, lookAround, lookNow, readyNow } from "./crime/caper.ts";
import { sitDown, tableNow } from "./crime/nizam.ts";
import { cumaDur, cumaNow } from "./crime/ad.ts";
import { gorusNow, haneNear } from "./crime/gorus.ts";
import { listen, overheard } from "./people/secret.ts";
import { binTaksi, kareliAl, kareliNear, taksiNear } from "./street/dama.ts";
import { stroked } from "./people/pet.ts";
import { dogLabel, dogTouch } from "./people/kopek.ts";
import { yapiNear, yapiUse } from "./street/meclis.ts";
import { clueOf, digUp, nearClue, shore, shoreOpen } from "./play/shelf.ts";
import { sayStreet, streetWave } from "./people/wave.ts";
import { inSeason } from "./play/sea.ts";
import { load, loadNow } from "./crime/shade.ts";
import { homeId } from "./movement.ts";
import { wayTo } from "./path.ts";
import { BUCKET } from "./upkeep.ts";
import { talkStart } from "./people/talk.ts";
import { burasi, disarida } from "./yer.ts";
import { kapilarOf, seferVar } from "../world/areas/index.ts";
import { gunDo, gunNear } from "./semtgunu.ts";
import { bosTezgah, seslen } from "./street/tezgah.ts";
import { tezgahNear } from "./street/meslek.ts";

export type Target = { kind: "npc" | "zil" | "cat" | "seat" | "bed" | "stand" | "fish" | "svc" | "cook" | "job" | "wheels" | "steal" | "off" | "use" | "dolap" | "aile"; id: string; label: string; x: number; y: number };

const MEANT = -1e6;
const SEATS = new Set(["bench", "teaOut", "teaIn", "aga", "lok", "home", "kulup"]);

/** What is in reach, and of that what the player is there for. With `kast` something is meant already (it was written on the button when the finger came down, or
 *  the walk was to it): that comes first, a step further away too. */
export function findTarget(w: World, kast?: (t: Target) => boolean): Target | null {
  const p = w.player;
  if (p.sleepUntil || w.convo) return null;
  if (p.seat) return { kind: "stand", id: p.seat, label: SPOTS[p.seat].t === "fish" ? `Oltayı topla · kovada ${p.fish} balık` : "Kalk", x: p.x, y: p.y };
  const room = roomAt(Math.floor(p.x), Math.floor(p.y)),
    // doors, corners, posts and errands of Daramcık are where they are; in another quarter nothing of them is underfoot
    own = !disarida(w),
    stop = own ? gigStop(w) : null,
    work = workStop(w),
    at = stop ? Math.hypot(stop.x - p.x, stop.y - p.y) : 99,
    on = rideOf(w);
  // nobody of them is looking just now
  if (w.chase && canDuck(w)) return { kind: "use", id: "dal", label: `Ara sokağa dal · 🎲 %${Math.round(duckOdds(w) * 100)}`, x: p.x, y: p.y };
  // at the wheel there are two things to do: the job, without getting off, and getting off
  if (on) {
    if (p.golge?.depo?.kiyi && !disarida(w) && Math.abs(on.v) < 2.4) {
      const q = loadNow(w);
      if (q) return { kind: "use", id: "yukle", label: q.label, x: p.x, y: p.y };
    }
    if (p.garaj && !disarida(w) && atDoor(w, on) && Math.abs(on.v) < 3) return { kind: "use", id: "garaj", label: `Garaja sok · ${nameOf(on)}`, x: p.x, y: p.y };
    if (stop && at < 2.1 && Math.abs(on.v) < 2.4 && w.player.phone.gig!.kind !== "vardiya") return { kind: "job", id: "is", label: `${stop.label} · ${stop.name}`, x: stop.x, y: stop.y };
    return Math.abs(on.v) < 1.6 ? { kind: "off", id: String(on.id), label: `İn · ${nameOf(on)}`, x: p.x, y: p.y } : null;
  }
  let best: Target | null = null,
    bestD = 99;
  const offer = (t: Target, d: number, reach: number) => {
    if (kast?.(t) && d <= reach + 0.8) d = MEANT;
    if (d <= reach && d < bestD) {
      best = t;
      bestD = d;
    }
  };
  const bell = room === 0 && own ? doorTrade(w) : null;
  if (bell) offer({ kind: "zil", ...bell }, Math.hypot(bell.x - p.x, bell.y - p.y) - 1.2, 0.2);
  // (whoever is expected at this hour is expected: a counter that shares the door does not come before it)
  if (work && room === roomAt(Math.floor(work.x), Math.floor(work.y))) offer({ kind: "job", id: "kariyer", label: `${work.label} · ${work.name}`, x: work.x, y: work.y }, Math.hypot(work.x - p.x, work.y - p.y) - 1.5, 0.3);
  if (stop && room === 0) offer({ kind: "job", id: "is", label: `${stop.label} · ${stop.name}`, x: stop.x, y: stop.y }, at - 1, 0.7);
  const wh = room === 0 ? wheelsNear(w, 1.15) : null;
  if (wh) {
    const mine = wh.how !== "other",
      d = Math.hypot(wh.x - p.x, wh.y - p.y);
    offer({ kind: mine ? "wheels" : "steal", id: String(wh.id), label: mine ? `Bin · ${nameOf(wh)}` : `${nameOf(wh)} · başkasının`, x: wh.x, y: wh.y }, mine ? d - 0.5 : d + 0.7, 2);
  }
  for (const n of w.npcs) {
    if (!visible(n) || roomAt(Math.floor(n.x), Math.floor(n.y)) !== room) continue;
    const d = Math.sqrt((n.x - p.x) ** 2 + (n.y - p.y) ** 2);
    // someone walking past can be hailed from a little further away
    // and a guest across the room comes before the furniture between
    const guest = p.house.guest?.who === n.id,
      // whoever the parcel in one's hand is for comes before the cat at their feet
      waits = p.errand?.to === n.id;
    offer({ kind: "npc", id: n.id, label: `${n.title} ile konuş`, x: n.x, y: n.y }, d - (guest ? 1.4 : waits ? 1.1 : 0.25), moving(n) ? 2.0 : 1.45);
  }
  // whoever shares the flat, if this is the flat
  if (p.house.folk?.length && atHome(w)) for (const q of p.house.folk) {
    const who = soulOf(w, q.id);
    if (who && isKid(q.id)) {
      if (!q.out) offer({ kind: "svc", id: `cocuk:${q.id.slice(5)}`, label: q.pose === "uyku" && q.pi >= q.path.length ? `${who.name} · uyuyor` : `${who.name} ile ilgilen`, x: q.x, y: q.y }, Math.hypot(q.x - p.x, q.y - p.y) - 0.4, 1.35);
    } else if (who && !q.out) offer({ kind: "aile", id: q.id, label: q.pose === "uyku" && q.pi >= q.path.length ? `${who.name} · uyuyor` : `${who.name} ile konuş`, x: q.x, y: q.y }, Math.hypot(q.x - p.x, q.y - p.y) - 0.35, 1.3);
  }
  // a child playing in the street; one held by the hand is spoken to when nothing else is near, and at the swings
  if (room === 0) {
    for (const q of p.house.sokak ?? []) offer({ kind: "svc", id: `cocuk:${q.id.slice(5)}`, label: `${soulOf(w, q.id)?.name ?? "Çocuk"} ile ilgilen`, x: q.x, y: q.y }, Math.hypot(q.x - p.x, q.y - p.y) - 0.3, 1.7);
    const by = p.house.yan && soulOf(w, p.house.yan.id),
      swing = p.house.yan && nearSwings(w) && !doWhy(w, Number(p.house.yan.id.slice(5)), "salincak");
    // At the swings, a passer-by (distance minus 0.25) cannot take the button from the child.
    if (p.house.yan && by) offer({ kind: "svc", id: `cocuk:${p.house.yan.id.slice(5)}`, label: swing ? `Salıncak · ${by.name}` : `${by.name} yanında`, x: p.house.yan.x, y: p.house.yan.y }, swing ? -0.35 : 1.15, 1.4);
  }
  for (const c of w.cats) {
    const d = Math.sqrt((c.x - p.x) ** 2 + (c.y - p.y) ** 2);
    offer({ kind: "cat", id: c.id, label: `${c.name} · kediyi sev`, x: c.x, y: c.y }, d, 1.15);
  }
  // something goes on in the street; there is a cart in one's hand and a lid before one
  const olay = w.olay && room === 0 && allHere() ? olayNear(w) : null,
    cop = p.sok?.cek && own && room === 0 && allHere() ? copNear(w) : null;
  if (olay) offer({ kind: "use", id: "olay", ...olay }, -0.4, 9);
  const gun = own || room !== 0 ? null : gunNear(w);
  if (gun) offer({ kind: "use", id: "gun", ...gun }, -0.35, 9);
  if (cop) offer({ kind: "use", id: `cop:${cop.i}`, label: cop.label, x: cop.x, y: cop.y }, -0.3, 9);
  const yapi = w.yapi && own && room === 0 && allHere() ? yapiNear(w) : null;
  if (yapi) offer({ kind: "use", ...yapi }, Math.hypot(yapi.x - p.x, yapi.y - p.y), 1.4);
  if (w.dogs && allHere()) for (const c of w.dogs) {
    const says = dogLabel(w, c);
    if (says) offer({ kind: "use", id: `kopek:${c.id}`, label: says, x: c.x, y: c.y }, Math.hypot(c.x - p.x, c.y - p.y), 1.25);
  }
  for (const id in SPOTS) {
    const s = SPOTS[id];
    const d = Math.sqrt((s.x - p.x) ** 2 + (s.y - p.y) ** 2);
    if (s.t === "bed") {
      // of an evening one's own bed comes before whoever is standing beside it
      if (id === homeSpots(homeId(w)).bed && d < 1.7) offer({ kind: "bed", id, label: bedLabel(todOf(minuteOf(w))), x: s.x, y: s.y }, d - (p.house.folk?.length && inWindow(todOf(minuteOf(w)), hm(21, 30), hm(6)) ? 1.1 : 0), 1.7);
    } else if (s.t === "cook") {
      if (id === homeSpots(homeId(w)).cook && !(p.inv.erzak ?? 0) && p.mutfak?.dolap.length) offer({ kind: "svc", id: "mutfak", label: "Dolaba bak", x: s.x, y: s.y }, d, 1.3);
      else if (id === homeSpots(homeId(w)).cook && !(p.inv.erzak ?? 0) && allHere()) offer({ kind: "svc", id: "mutfak", label: "Dolap boş · erzak nereden?", x: s.x, y: s.y }, d + 0.1, 1.2);
      else if (id === homeSpots(homeId(w)).cook && (p.inv.erzak ?? 0) > 0) offer({ kind: "cook", id, label: `Ocakta yemek pişir · ${p.inv.erzak} öğünlük erzak`, x: s.x, y: s.y }, d, 1.3);
    }
    else if (s.t === "dolap") {
      if (id === `${homeId(w)}.dolap`) offer({ kind: "dolap", id, label: "Dolabı aç · üstünü değiştir", x: s.x, y: s.y }, d + 0.1, 0.75);
    } else if (SEATS.has(s.t) && !w.spots[id]) offer({ kind: "seat", id, label: "Otur", x: s.x, y: s.y }, d + 0.1, 1.2);
    else if (s.t === "fish" && !w.spots[id]) offer({ kind: "fish", id, label: p.fish >= BUCKET ? "Kova dolu · önce balıkları sat" : "Olta at", x: s.x, y: s.y }, d + 0.25, 1.1);
  }
  const tezgah = room !== 0 && !own && allHere() ? tezgahNear(w) : null;
  if (tezgah) offer({ kind: "svc", id: tezgah.id, label: tezgah.label, x: tezgah.x, y: tezgah.y }, tezgah.d - 0.3, 1.5);
  const shop = own ? shopTarget(w) : null;
  if (shop) offer(shop.t, shop.d, 1);
  // the paper on the wall beside a door: read by whoever stands before it, and by nobody walking past
  if (room === 0 && own) for (const id in DEEDS) {
    const q = DEEDS[id],
      d = Math.hypot(q.x - p.x, q.y - p.y);
    offer({ kind: "svc", id: `mulk:${id}`, label: `Satılık, kiralık · ${q.name}`, x: q.x, y: q.y }, d + 0.35, 1.15);
  }
  // where somebody waits for one of one's own
  const hane = own && room === 0 && p.crew.hands.length && allHere() ? haneNear(w) : null;
  if (hane) offer({ kind: "svc", ...hane }, Math.hypot(hane.x - p.x, hane.y - p.y) - 0.2, 1.2);
  const thing = own ? thingNear(w) : null;
  if (thing) offer({ kind: "use", id: String(thing.i.id), label: thing.label, x: thing.i.x + 0.5, y: thing.i.y + 0.5 }, thing.d, 0.75);
  if (room === 0 && own) for (const t of TURFS) {
    const held = w.turf[t.id].who;
    offer({ kind: "svc", id: "kose", label: `${t.name} köşesi · ${held === "sen" ? "senin" : held ? rivalDef(held).name : "sahipsiz"}`, x: t.corner[0], y: t.corner[1] }, Math.hypot(t.corner[0] - p.x, t.corner[1] - p.y) + 0.15, 1.15);
  }
  if (p.golge?.depo?.kiyi && own && allHere()) {
    const q = loadNow(w);
    if (q) offer({ kind: "use", id: "yukle", label: q.label, x: p.x, y: p.y }, -1, 9);
  }
  if (p.un && room === 0 && w.chats.length && allHere()) {
    const q = overheard(w);
    if (q) offer({ kind: "use", id: "kulak", label: `Kulak ver · ${q.a.title} ile ${q.b.title}`, x: (q.a.x + q.b.x) / 2, y: (q.a.y + q.b.y) / 2 }, 0.9, 9);
  }
  if (room === 0 && (own || w.taksi) && allHere()) {
    const cab = w.taksi ? taksiNear(w) : null,
      moped = own ? kareliNear(w) : null;
    if (cab) offer({ kind: "use", id: "taksi", label: cab.label, x: cab.x, y: cab.y }, cab.d - 1.2, 1.3);
    if (moped) offer({ kind: "use", id: `kareli:${moped.id}`, label: moped.label, x: moped.x, y: moped.y }, moped.d - 0.4, 1);
  }
  if (p.mah && own && room === 0 && allHere()) {
    // a line in a margin has led here; the sea has left something; or there is somebody to clap for
    if (nearClue(w)) offer({ kind: "use", id: "not", label: `Buraya bak · ${clueOf(w)!.yer}`, x: p.x, y: p.y }, 0.3, 9);
    else if (shoreOpen(w)) offer({ kind: "use", id: "kiyi", label: "Kıyıda ara · yağmurdan sonra", x: p.x, y: p.y }, 1.05, 9);
    const q = streetWave(w);
    if (q) offer({ kind: "use", id: "sokak", label: q.label, x: q.x, y: q.y }, 1.1, 9);
  }
  if (p.nizam?.masa && own && allHere()) {
    const q = tableNow(w);
    if (q) offer({ kind: "use", id: "masa", label: q.label, x: p.x, y: p.y }, -1, 9);
  }
  if (p.nizam?.cuma && own && allHere()) {
    const q = cumaNow(w);
    if (q) offer({ kind: "use", id: "cuma", label: q.label, x: p.x, y: p.y }, -1, 9);
  }
  if (p.isler?.plan && own && allHere()) {
    // before the place that has been talked about at the table
    const s = readyNow(w),
      f = lookNow(w);
    if (s) offer({ kind: "use", id: "isbasi", label: "İçeri gir", x: p.x, y: p.y }, -1, 9);
    else if (f) offer({ kind: "use", id: "kesif", label: "Etrafa bak", x: p.x, y: p.y }, -1, 9);
  }
  // the corner of a quarter that has one
  const kose = !own && room === 0 && allHere() ? koseBurada(w) : undefined;
  if (kose) offer({ kind: "svc", id: "yerkose", label: `${kose.yer} · ${kimin(w) === "sen" ? "senin" : kose.tayfa}`, x: kose.at[0], y: kose.at[1] }, Math.hypot(kose.at[0] - p.x, kose.at[1] - p.y) - (Math.hypot(kose.at[0] - p.x, kose.at[1] - p.y) < 0.8 ? 1 : -0.1), 1.5);
  // behind the seventh machine: between the shelf and the table
  const ic = !own ? venueAt(p.x, p.y) : null;
  if (ic?.gizli) offer({ kind: "svc", id: "kayip", label: "Yayın masası, pikap, kayıp rafı", x: ic.x0 + 1.5, y: ic.y0 + 1.6 }, Math.hypot(ic.x0 + 1.5 - p.x, ic.y0 + 1.6 - p.y) - 0.3, 1.5);
  for (const s of SERVICES) {
    if ((s.id === "bulusma" || s.id === "luna" || s.id === "kar" || s.id === "deste") && !(allHere() && vardir(s.id, minuteOf(w)))) continue; // one night a month, two weeks of a summer, while it lies, before it is light
    if (s.id === "gorus" && !(allHere() && (gorusNow(w) || w.player.crew.cam))) continue; // of a Sunday, while one of one's own is inside
    if (s.id === "kapi" && !(allHere() && seferVar(burasi(w), s.x, s.y))) continue; // once there is somewhere to go
    if (s.id === "deniz" && !(allHere() && inSeason(minuteOf(w)))) continue; // a quarter of the year
    const d = Math.sqrt((s.x - p.x) ** 2 + (s.y - p.y) ** 2);
    // standing right at a counter or a stop means that's what the player is there for: someone
    // walking past doesn't steal the prompt (a tram stop is on a busy pavement)
    offer({ kind: "svc", id: s.id, label: s.label, x: s.x, y: s.y }, d < 0.45 ? d - 1 : d + 0.2, 1.2);
  }
  // nothing at all to do in a lit shop: its counter is empty, and one can call out
  if (!best && room !== 0 && allHere()) {
    const q = bosTezgah(w);
    if (q) offer({ kind: "use", id: "tezgah", label: `Seslen · ${q.n.title}`, x: q.x, y: q.y }, 0.5, 9);
  }
  return best;
}

const isNight = (tod: number): boolean => tod >= hm(20) || tod < hm(5);
const bedLabel = (tod: number): string => (isNight(tod) ? "Uyu · sabaha kadar" : "Uzan · kısa bir şekerleme");

export function interact(w: World, t = findTarget(w)): boolean {
  const p = w.player,
    m = minuteOf(w);
  if (!t) {
    // nobody quite in reach: call out to the nearest neighbour who is still within earshot
    if (p.sleepUntil || w.convo || p.seat) return false;
    const room = roomAt(Math.floor(p.x), Math.floor(p.y));
    let best: string | null = null,
      bestD = 2.6 * 2.6;
    for (const n of w.npcs) {
      const d = (n.x - p.x) ** 2 + (n.y - p.y) ** 2;
      if (visible(n) && d < bestD && roomAt(Math.floor(n.x), Math.floor(n.y)) === room) {
        best = n.id;
        bestD = d;
      }
    }
    return best ? talkStart(w, best) : false;
  }
  if (t.kind === "svc" || t.kind === "steal" || t.kind === "dolap") return false; // a counter: the interface opens its panel, the world does not change
  if (t.kind === "job") {
    const said = t.id === "kariyer" ? workDo(w) : t.id === "dukkan" ? tend(w) : gigDo(w);
    if (said) w.toast = { text: said, tick: w.tick };
    return true;
  }
  if (t.kind === "wheels") {
    const said = mount(w, Number(t.id));
    if (said) w.toast = { text: said, tick: w.tick };
    return p.on !== null;
  }
  if (t.kind === "off") return dismount(w);
  if (t.kind === "use") {
    if (t.id === "olay") {
      olayaBak(w);
      return true;
    }
    const said = t.id === "gun" ? gunDo(w) : t.id.startsWith("cop:") ? copeBak(w, Number(t.id.slice(4))) : t.id.startsWith("kopek:") ? dogTouch(w, t.id.slice(6)) : t.id === "otomat" || t.id === "bostan" ? yapiUse(w, t.id) : t.id === "dal" ? duck(w) : t.id === "garaj" ? garageAct(w, "garaj", "sok") : t.id === "kesif" ? lookAround(w) : t.id === "kulak" ? listen(w) : t.id === "not" ? digUp(w) : t.id === "kiyi" ? shore(w) : t.id === "sokak" ? sayStreet(w) : t.id === "taksi" ? binTaksi(w) : t.id.startsWith("kareli:") ? kareliAl(w, Number(t.id.slice(7))) : t.id === "isbasi" ? begin(w) : t.id === "yukle" ? load(w) : t.id === "masa" ? sitDown(w) : t.id === "cuma" ? cumaDur(w) : t.id === "tezgah" ? seslen(w) : doThing(w, Number(t.id));
    if (said) w.toast = { text: said, tick: w.tick };
    return p.held !== null;
  }
  if (t.kind === "cook") {
    w.toast = { text: cook(w), tick: w.tick };
    return true;
  }
  if (t.kind === "npc") return talkStart(w, t.id);
  if (t.kind === "aile") {
    const said = speakTo(w, t.id);
    if (said) w.toast = { text: said, tick: w.tick };
    return true;
  }
  if (t.kind === "zil") {
    const said = ringBell(w, t.id);
    if (said) w.toast = { text: said, tick: w.tick };
    return !!w.convo;
  }
  if (t.kind === "cat") return pet(w, w.cats.find((c) => c.id === t.id)!);
  if (t.kind === "stand") {
    const s = SPOTS[p.seat!];
    delete w.spots[p.seat!];
    p.seat = null;
    if (!s.sit) return true; // an angler is already standing on the quay
    // A bench can close the only way out of a courtyard. Stand on the side that leads back to the street.
    const gate = s.t === "bench" ? kapilarOf(burasi(w))[0] : undefined;
    for (const [dx, dy] of [[s.fx, s.fy], [0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const x = s.cx + dx,
        y = s.cy + dy;
      if (isOpen(x, y) && canCross(s.cx, s.cy, x, y)) {
        if (gate && (x !== Math.floor(gate.x) || y !== Math.floor(gate.y)) && !wayTo(x, y, gate.x, gate.y).length) continue;
        p.x = x + 0.5;
        p.y = y + 0.5;
        break;
      }
    }
    return true;
  }
  if (t.kind === "bed") {
    if (wired(p)) {
      w.toast = { text: "Gözüne uyku girmiyor; kalbin küt küt atıyor.", tick: w.tick };
      return false;
    }
    const tod = todOf(m);
    p.sleepUntil = isNight(tod) ? (tod >= hm(20) ? dayOf(m) + 1 : dayOf(m)) * DAY + p.routine.wake : m + 90;
    p.mx = p.my = 0;
    return true;
  }
  if (t.kind === "fish" && p.fish >= BUCKET) {
    w.toast = { text: w.place ? "Kova dolu. Balıkları bir balıkçı tezgâhına sat." : "Kova dolu. Balıkları Kaptan'ın tezgâhına sat.", tick: w.tick };
    return false;
  }
  if (t.kind === "fish") p.done.cast = 1;
  const s = SPOTS[t.id];
  w.spots[t.id] = "player";
  p.seat = t.id;
  if (t.kind === "seat") unwind(p, dayOf(m));
  p.x = s.x;
  p.y = s.y;
  p.fx = s.fx;
  p.fy = s.fy;
  p.mx = p.my = 0;
  return true;
}

/** What stroking cats does for the spirits in a day. */
const PURRS = 5;
function pet(w: World, c: Cat): boolean {
  const p = w.player,
    day = dayOf(minuteOf(w)),
    had = p.done.purrDay === day ? (p.done.purrs ?? 0) : 0,
    asleep = c.act === "purr" && c.until > minuteOf(w); // already as happy as a cat can be
  unwind(p, day);
  c.act = "purr";
  c.until = minuteOf(w) + 4;
  c.path = [];
  c.pi = 0;
  p.pets++;
  p.done.pet = 1;
  if (!asleep && had < PURRS) {
    bump(p, "moral", 1);
    p.done.purrDay = day;
    p.done.purrs = had + 1;
  }
  if (allHere()) stroked(w, c);
  w.toast = { text: sozAt(w, minuteOf(w), undefined, ["{n} mırlıyor."], "MIR").replace("{n}", c.name), tick: w.tick };
  return true;
}
