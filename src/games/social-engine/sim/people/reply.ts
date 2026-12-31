// Apply a chosen answer and rebuild the list of things one can still say.
import { BIOLAR, SOYLENTILER } from "../../world/areas/index.ts";
import { dative } from "../../core/suffix.ts";
import type { World } from "../../core/types.ts";
import { rnd, pick } from "../../core/rng.ts";
import { DAY, dayOf, minuteOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { bump, inch, unwind } from "../stats.ts";
import { storyChoose } from "./story.ts";
import { openingAfter, openingChoose } from "../time/opening.ts";
import { charm, trainTalk } from "../rpg.ts";
import { earn } from "../money/finance.ts";
import { apply, postAt } from "../work/career.ts";
import { buyGroceries, helpAtMarket } from "../street/selvili.ts";
import { loveAct } from "../family/life.ts";
import { ITEMS } from "../../world/people.ts";
import * as L from "../../world/lines.ts";
import { say } from "./npc.ts";
import { oddDone, takeNumber } from "../phone.ts";
import { roadChoose } from "../street/wheels.ts";
import { askidan } from "../street/karin.ts";
import { guestChoose } from "../family/house.ts";
import { crewTalk } from "../crime/crew.ts";
import { aimTalk } from "./aims.ts";
import { gossipTalk, hear } from "./gossip.ts";
import { eldenOptions, eldenTalk } from "../money/trade.ts";
import { allHere } from "../../core/late.ts";
import { soz } from "./ses.ts";
import { copTalk, witnessTalk } from "../crime/witness.ts";
import { besideTalk } from "../crime/nizam.ts";
import { habitTell } from "../body/habit.ts";
import { araTalk } from "../crime/ad.ts";
import { secretSay } from "./secret.ts";
import { duyguSay } from "../body/duygu.ts";
import { evSay } from "../family/ev.ts";
import { hobiSay } from "../play/hobi.ts";
import { zanSay } from "../play/zanaat.ts";
import { kayipSor } from "../play/kayip.ts";
import { geziSay } from "../play/gezi.ts";
import { edebHaber, edebSatis, edebSay } from "./edebiyat.ts";
import { buyMama } from "./kopek.ts";
import { tkmBasla } from "../play/kart.ts";
import { wave } from "./wave.ts";
import { icti } from "../body/saat.ts";
import { pep } from "../upkeep.ts";
import { offerJob, wantsRunner, shovel, FISH_PRICE, priceFor, tillOf } from "../work/errands.ts";
import { options, fill, veda, smallTalk } from "./talk.ts";

/** Choose an option in a conversation; what came of it trains the attribute it used. */
export function talkChoose(w: World, optId: string): boolean {
  const p = w.player,
    trace = (): string => JSON.stringify([p.money, p.done, p.met, p.errand, p.rent.owed]),
    before = trace(),
    ok = choose(w, optId);
  // only what came of something teaches: a refused treat or an empty purse does not
  if (ok && trace() !== before) trainTalk(w, optId);
  return ok;
}
function choose(w: World, optId: string): boolean {
  const c = w.convo;
  // what is said without a word stands beside what can be said, not among it
  if (!c || !(optId.startsWith("hal:") ? w.player.mah && c.opts.length > 2 : c.opts.some((o) => o.id === optId))) return false;
  if (optId.startsWith("acilis:")) return openingChoose(w, optId);
  if (optId.startsWith("yol:")) return roadChoose(w, optId);
  if (optId.startsWith("elden:")) {
    const o = w.npcs.find((x) => x.id === c.npc)!;
    c.text = eldenTalk(w, o, optId.slice(6));
    c.turns++;
    // over the thing itself, or on the doorstep, that is all the talk is about
    c.opts = c.ad || c.door ? [...eldenOptions(w, o), { id: "bye", label: c.ad ? "Düşüneyim." : "Görüşürüz." }] : options(w, o, false);
    return true;
  }
  if (optId.startsWith("tanik:")) {
    const o = w.npcs.find((x) => x.id === c.npc)!,
      said = (["kur", "zarf", "mesafe"].includes(optId.slice(6)) || optId.startsWith("tanik:bilgi") ? copTalk : witnessTalk)(w, o, optId.slice(6));
    if (!w.convo) {
      w.toast = { text: said, tick: w.tick };
      return true;
    }
    c.text = said;
    c.turns++;
    c.opts = options(w, o, false);
    return true;
  }
  if (optId.startsWith("hal:")) {
    c.text = wave(w, w.npcs.find((x) => x.id === c.npc)!, optId.slice(4));
    c.turns++;
    return true;
  }
  if (optId.startsWith("sir:")) {
    c.text = secretSay(w, w.npcs.find((x) => x.id === c.npc)!, optId);
    c.turns++;
    c.opts = [{ id: "bye", label: optId.startsWith("sir:iz") ? "(Yürü)" : "Kalsın aramızda." }];
    return true;
  }
  if (optId === "kayip") {
    const o = w.npcs.find((x) => x.id === c.npc)!;
    c.text = kayipSor(w, o);
    c.turns++;
    c.opts = options(w, o, false);
    return true;
  }
  if (/^(?:duy|ev|hob|zan):/.test(optId)) {
    const o = w.npcs.find((x) => x.id === c.npc)!,
      said = optId.startsWith("duy:") ? duyguSay(w, o, optId) : optId.startsWith("ev:") ? evSay(w, o, optId) : optId.startsWith("zan:") ? zanSay(w, o, optId) : hobiSay(w, o, optId);
    if (!w.convo) return true; // a board has been turned round: it is looked at on a page of its own
    c.text = said;
    c.turns++;
    c.opts = options(w, o, false);
    return true;
  }
  if (optId.startsWith("gez:")) {
    // what is on this week is chosen from in the middle of the talk
    const o = w.npcs.find((x) => x.id === c.npc)!,
      said = geziSay(w, o, optId);
    if (said.text) c.text = said.text;
    c.turns++;
    c.opts = said.opts ?? options(w, o, false);
    return true;
  }
  if (optId.startsWith("edeb:")) {
    const o = w.npcs.find((x) => x.id === c.npc)!,
      said = edebSay(w, o, optId);
    if (!w.convo) return true; // it goes on, on a page of its own (sim/play/dis.ts)
    c.text = said || c.text;
    c.turns++;
    c.opts = options(w, o, false);
    return true;
  }
  if (optId === "huy:soyle") {
    c.text = habitTell(w, w.npcs.find((x) => x.id === c.npc)!);
    c.turns++;
    c.opts = [{ id: "bye", label: "Sağ ol." }];
    return true;
  }
  if (optId === "ara:gir") {
    const o = w.npcs.find((x) => x.id === c.npc)!;
    c.text = araTalk(w, o);
    c.turns++;
    c.opts = options(w, o, false);
    return true;
  }
  if (optId.startsWith("yan:")) {
    const o = w.npcs.find((x) => x.id === c.npc)!;
    c.text = besideTalk(w, o, optId.slice(4));
    c.turns++;
    c.opts = [{ id: "bye", label: w.player.nizam?.yan ? "Gidelim." : "Görüşürüz." }];
    return true;
  }
  if (optId.startsWith("tayfa:") || optId.startsWith("dert:") || optId.startsWith("laf:")) {
    const o = w.npcs.find((x) => x.id === c.npc)!,
      cut = optId.indexOf(":") + 1,
      said = (optId.startsWith("tayfa:") ? crewTalk : optId.startsWith("dert:") ? aimTalk : gossipTalk)(w, o, optId.slice(cut));
    if (!w.convo) return true; // it came to blows
    c.text = said;
    c.turns++;
    c.opts = options(w, o, false);
    return true;
  }
  if (optId.startsWith("misafir:")) {
    const ok = guestChoose(w, optId.slice(8));
    if (ok && w.convo) w.convo.opts = options(w, w.npcs.find((x) => x.id === c.npc)!, false);
    return ok;
  }
  if (optId !== "bye" && storyChoose(w, optId)) return true;
  const n = w.npcs.find((x) => x.id === c.npc)!,
    p = w.player,
    m = minuteOf(w),
    day = dayOf(m),
    met = p.met[c.npc];
  // someone at ease with people is warmed to faster
  const rel = (v: number) => (n.rel.player = Math.min(100, (n.rel.player ?? 0) + v * (1 + p.stats.sosyallik / 200) * charm(p)));
  if (optId === "bye") {
    w.toast = { text: `${n.title}: ${fill(soz(w, rnd(w), (n.rel.player ?? 0) <= -5 && allHere() ? [] : L.BYE, veda(w, n, m), n), w, n)}`, tick: w.tick };
    w.convo = null;
    return true;
  }
  let text = "";
  // talk for its own sake (not business), a glass of tea, a treat: that is a breather
  if (optId === "small" || optId === "news" || optId === "about" || optId === "treat" || optId.startsWith("love:") || (optId.startsWith("buy:") && ITEMS[optId.slice(4)]?.done === "tea")) unwind(p, day);
  const answered = (): void => void (c.asked = [...(c.asked ?? []), optId]);
  // custom is a kindness, a few times a day; a friend is not bought by the glass
  const custom = (): void => {
    const had = n.custom ?? 0;
    n.custom = Math.floor(had / 100) === day ? had + 1 : day * 100 + 1;
    if (n.custom % 100 <= 5) rel(1);
  };
  if (optId === "small") {
    // people warm to whoever asks after them, not to being asked the same thing all morning
    text = smallTalk(w, n, m);
    if (met.small !== day) {
      rel(3);
      bump(p, "sosyallik", 0.4);
      bump(p, "moral", 0.3);
    } else if (met.again !== day) {
      rel(0.5);
      met.again = day;
    }
    met.small = day;
    answered();
  } else if (optId === "news") {
    const item = [...w.feed].reverse().find((f) => m - f.m < 240 && f.m > met.news && !f.text.includes(n.title) && (!n.area || f.text.includes(p.name))),
      heard = hear(w, n);
    if (heard) text = soz(w, rnd(w), L.NEWS_LEAD, "NEWS_LEAD", n) + (allHere() ? edebHaber(w, n, heard) : heard);
    else if (item) {
      text = soz(w, rnd(w), L.NEWS_LEAD, "NEWS_LEAD", n) + item.text;
      met.news = item.m;
    } else {
      text = pick(w, SOYLENTILER[n.area ?? ""] ?? L.LORE);
      answered(); // nothing new to tell
    }
    if (heard || item || met.lore !== day) rel(1);
    if (!heard && !item) met.lore = day;
  } else if (optId === "kadro") {
    const post = postAt(w, n.id);
    text = post ? `"${post.card}" ${apply(w, post.id)}` : `"Doldu" dedi ${n.title}.`;
  } else if (optId === "numara") {
    text = takeNumber(w, n);
    rel(1);
  } else if (optId === "about") {
    const need = [0, 8, 20][met.facts],
      bio = L.BIO[n.id] ?? BIOLAR[n.id];
    if (bio && met.facts < 3 && (n.rel.player ?? 0) >= need) {
      text = bio[met.facts++];
      rel(2);
    } else {
      text = soz(w, rnd(w), L.NO_MORE, "NO_MORE", n);
      answered();
    }
  } else if (optId.startsWith("love:")) {
    text = loveAct(w, n, optId);
  } else if (optId === "job") {
    text = offerJob(w, n, m);
    if (!p.errand && !wantsRunner(w, n)) answered(); // nothing more to be had here this week
  } else if (optId === "pazarIs") {
    const said = helpAtMarket(w, n);
    if (p.held === "pazar") {
      w.toast = { text: said, tick: w.tick };
      return true;
    }
    text = said;
  } else if (optId === "erzak") {
    text = buyGroceries(w, n);
    custom();
  } else if (optId === "tkm") {
    tkmBasla(w, n.id);
    return true;
  } else if (optId === "mama") {
    text = buyMama(w);
    custom();
  } else if (optId === "shovel") {
    const said = shovel(w, n, m);
    if (p.held === "kurek") {
      w.toast = { text: said, tick: w.tick };
      return true;
    }
    text = said;
  } else if (optId === "give" && !p.errand) {
    text = `"Ben de onu bekliyordum" dedi ${n.title}, "ama vakti geçti. Başkasıyla geldi."`; // it ran out while the two were talking
  } else if (optId === "give") {
    const e = p.errand!,
      from = w.npcs.find((x) => x.id === e.from)!;
    p.money = r2(p.money + earn(w, e.pay));
    p.errand = null;
    oddDone(w);
    p.done.errand = (p.done.errand ?? 0) + 1;
    inch(p, "itibar", 1.5, 55);
    bump(p, "guc", 0.2);
    inch(p, "taninirlik", 0.3, 60);
    rel(5);
    from.rel.player = Math.min(100, (from.rel.player ?? 0) + 3);
    text = soz(w, rnd(w), L.GIVE_OK, "GIVE_OK", n).replace("{from}", from.title);
    say(w, m, `${p.name}, ${from.title} adına ${dative(n.title)} ${e.what} ulaştırdı.`);
  } else if (optId === "sell") {
    const pay = p.fish * FISH_PRICE;
    p.money = r2(p.money + earn(w, pay));
    p.done.fishSold = (p.done.fishSold ?? 0) + p.fish;
    p.fish = 0;
    rel(2);
    text = soz(w, rnd(w), L.FISH_SOLD, "FISH_SOLD", n).replace("{pay}", tl(pay));
  } else if (optId === "treat") {
    const price = ITEMS.cay.price;
    if (met.treat === day) text = soz(w, rnd(w), L.TREAT_AGAIN, "TREAT_AGAIN", n);
    else if (p.money < price) text = soz(w, rnd(w), L.BUY_POOR, "BUY_POOR", n);
    else {
      p.money -= price;
      w.tills.cay = (w.tills.cay ?? 0) + price;
      met.treat = day;
      p.done.treat = (p.done.treat ?? 0) + 1;
      bump(p, "sosyallik", 1);
      inch(p, "itibar", 0.5, 60);
      bump(p, "moral", 0.5);
      rel(6);
      text = soz(w, rnd(w), L.TREAT_OK, "TREAT_OK", n);
    }
  } else if (optId === "rent") {
    const month = Math.min(p.rent.owed, p.home.rent || p.rent.owed);
    if (p.money < month) text = soz(w, rnd(w), L.RENT_POOR, "RENT_POOR", n);
    else {
      // paid within two days of the 1st counts as paid on time
      bump(p, "itibar", m - p.rent.since <= 2 * DAY ? 2 : 0.5);
      p.money = r2(p.money - month);
      p.rent.owed = r2(p.rent.owed - month);
      p.rent.since = m;
      p.done.rent = (p.done.rent ?? 0) + 1;
      n.money += month;
      rel(4);
      text = soz(w, rnd(w), L.RENT_PAID, "RENT_PAID", n);
    }
  } else if (optId === "askida") {
    text = askidan(w);
    custom();
  } else if (optId.startsWith("buy:")) {
    const item = { ...ITEMS[optId.slice(4)], price: priceFor(n, optId.slice(4), p, w) };
    if (p.money < item.price) text = soz(w, rnd(w), L.BUY_POOR, "BUY_POOR", n);
    else {
      p.money -= item.price;
      p.hunger = Math.max(0, p.hunger + item.hunger);
      const woke = pep(p, item.energy, day);
      p.energy = Math.min(100, p.energy + woke);
      p.done[item.done] = (p.done[item.done] ?? 0) + 1;
      w.tills[tillOf(n)] = (w.tills[tillOf(n)] ?? 0) + item.price;
      if (allHere()) icti(w, optId.slice(4));
      text = soz(w, rnd(w), L.BUY_OK, "BUY_OK", n);
      if (item.done === "tea" && !woke) text += " Ama bugün içtiğin çay seni ayıltmıyor artık; uykunun yerini tutmaz.";
      // something hot takes the chill off
      if (item.warm && (p.cold ?? 0) > 0) {
        const was = p.cold!;
        p.cold = Math.max(0, was - item.warm);
        if (was >= 20) text += " Sıcacık; içine bir ateş düştü.";
      }
      if (allHere()) text += edebSatis(w, n, optId.slice(4));
      custom();
    }
  }
  c.text = fill(text, w, n);
  c.turns++;
  c.opts = options(w, n, false);
  openingAfter(w, optId);
  return true;
}
