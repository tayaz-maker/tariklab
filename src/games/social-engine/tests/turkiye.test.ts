// What three lives in Beşiktaş, Çankaya and Karşıyaka brought to light (Astra's second audit, #590): each of them once, so that it does not come back.
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, START_MIN, TPM, clockText, dowOf, hm, minuteOf } from "../core/time.ts";
import { createWorld, DEFAULT_LOOK } from "../sim/create.ts";
import { step, stepMany } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { evSemti } from "../sim/yer.ts";
import { openingStart } from "../sim/time/opening.ts";
import { passWhy } from "../sim/time/pass.ts";
import { GOALS, goalMet } from "../sim/time/goals.ts";
import { leadOf } from "../sim/time/guide.ts";
import { cikis, noktalar } from "../sim/street/isaret.ts";
import { bosTezgah, seslen } from "../sim/street/tezgah.ts";
import { daramciktan } from "../sim/people/yerel.ts";
import { workStop } from "../sim/work/career.ts";
import { mekanView } from "../sim/play/mekan.ts";
import { SEMTLER, kapilarOf, semtOf, semtiGetir } from "../world/areas/index.ts";
import { HERE, SPOTS } from "../world/map.ts";

for (const s of SEMTLER) if (s.getir && ["besiktas", "cankaya", "karsiyaka", "balcova", "balat", "gaziosmanpasa", "karagumruk", "eyupsultan", "adalar", "golbasi", "sisli", "umraniye"].includes(s.id)) await semtiGetir(s.id);
type W = ReturnType<typeof createWorld>;
const saatte = (w: W, m: number): W => ((w.tick = (m - START_MIN) * TPM), Object.assign(w.player, { held: null, sleepUntil: 0, energy: 90, hunger: 10 }), w);
/** Left Daramcık on the first morning, with the landlady still on her way to the door, and has taken rooms elsewhere. */
function tasinan(semt: string): W {
  const w = createWorld(11, "Ada", DEFAULT_LOOK, true, { origin: "tasra", age: 28 }), p = w.player;
  openingStart(w);
  assert.ok(p.opening?.at, "a first morning has begun");
  w.convo = null;
  p.money = 9000;
  saatte(w, hm(11));
  gec(w, semt);
  assert.match(serviceAct(w, "emlak", `tasin:1:${semt}`, 0), /senin/);
  return w;
}

test("the first day is over for whoever has moved away on it, and time can be let go by", () => {
  for (const semt of ["cankaya", "karsiyaka"]) {
    const w = tasinan(semt);
    gec(w, semt);
    saatte(w, 2 * DAY + hm(10));
    for (let i = 0; i < 3 * TPM; i++) step(w);
    assert.equal(w.player.opening!.at, "", semt);
    w.player.home.semt = semt;
    assert.equal(passWhy(w), null, semt);
    assert.ok(!/Rıza|Nuri|Şükran/.test(leadOf(w)?.text ?? ""), leadOf(w)?.text);
  }
  // whoever only looks around on that morning finds it waiting at home
  const w = createWorld(11, "Ada", DEFAULT_LOOK, true, { origin: "tasra", age: 28 });
  openingStart(w);
  w.convo = null;
  saatte(w, hm(9));
  gec(w, "besiktas");
  stepMany(w, 5 * TPM);
  assert.ok(w.player.opening!.at);
});

test("what is paid at the signing stands on the button", () => {
  const w = createWorld(3), p = w.player;
  p.money = 9000;
  saatte(w, 3 * DAY + hm(11));
  gec(w, "besiktas");
  p.done["semt:besiktas"] = 1;
  const a = serviceView(w, "emlak").groups.flatMap((g) => g.actions).find((q) => q.id === "tasin:1:besiktas")!,
    yazan = Number(/peşin ₺([\d.]+(?:,\d+)?)/.exec(a.label)![1].replaceAll(".", "").replace(",", ".")), once = p.money + p.fin.bank;
  serviceAct(w, "emlak", a.id, 0);
  assert.ok(Math.abs(once - p.money - p.fin.bank - yazan) < 1, `${a.label}: ${once - p.money - p.fin.bank}`);
});

test("the aims speak of the landlord one has, and lead a full bucket to whoever buys it", () => {
  const w = createWorld(3), p = w.player, kira = GOALS.find((g) => g.id === "rent")!, balik = GOALS.find((g) => g.id === "fish")!;
  assert.match(kira.text(w), /Şükran Hanım'a/);
  gec(w, "cankaya");
  p.home.semt = "cankaya";
  assert.equal(evSemti(w), "cankaya");
  assert.ok(!/Şükran/.test(kira.text(w)), kira.text(w));
  assert.ok(goalMet(w, GOALS.find((g) => g.id === "tram")!), "nobody is sent for a tram in a town that has none");
  p.fish = 4;
  assert.match(balik.text(w), /Daramcık'ta/);
});

test("İstanbul's T4 and T5 are trams on every sign", () => {
  const w = createWorld(3);
  for (const id of ["balat", "gaziosmanpasa", "karagumruk", "eyupsultan"]) {
    gec(w, id);
    const q = noktalar(w).find((n) => /· T\d/.test(n.ad))!;
    assert.equal(q.tur, "tramvay", id);
    assert.ok(cikis(q), `${id}: it still leads out of the quarter`);
  }
});

test("one gets off the tram where the board says", () => {
  const w = createWorld(3), p = w.player;
  gec(w, "balcova");
  saatte(w, 3 * DAY + hm(11));
  w.yolda = { to: "karsiyaka", how: "metro", at: minuteOf(w) + 5, kapi: Math.max(0, kapilarOf("karsiyaka").findIndex((k) => k.tur === "durak")), nerden: "balcova", ray: { hat: "T1", renk: "#fff", d: ["Karşıyaka", "Karşıyaka İskele"] } };
  p.held = "yolda";
  p.sleepUntil = minuteOf(w) + 5;
  for (let i = 0; i < 9 * TPM; i++) step(w);
  assert.equal(w.place, "karsiyaka");
  const durak = HERE.hat!.duraklar.find(([, ad]) => ad === "Karşıyaka İskele")!;
  assert.ok(Math.abs(p.x - durak[0]) < 2, `${p.x} ${durak[0]}`);
});

test("from an island one is at work with the first boat, not before it", () => {
  const w = createWorld(3), p = w.player, post = "bes.forma";
  const is = semtOf("besiktas")!.isler?.[0]?.id;
  assert.ok(is, post);
  p.done["semt:besiktas"] = p.done["semt:adalar"] = 1;
  p.career.job = { post: is, rung: 0, since: 0, days: 5, hours: 0, note: 50, tried: 1, warned: 0, raise: 0, away: 0, day: -1, in: 0, worked: 0, seen: 0, last: 0 } as never;
  gec(w, "adalar");
  let gun = 3;
  while (dowOf(gun * DAY) !== 1) gun++;
  for (let u = hm(6); u < hm(10); u += 5) {
    saatte(w, gun * DAY + u);
    const s = workStop(w);
    if (s) assert.ok(s.m >= gun * DAY + 450, `${clockText(s.m)}`);
  }
});

test("a lit shop with an empty counter answers", () => {
  const w = createWorld(3), p = w.player;
  gec(w, "golbasi");
  saatte(w, 4 * DAY + hm(9));
  const s = SPOTS["w.bakkal"], n = w.npcs.find((q) => q.id === "gol.ayla")!;
  Object.assign(p, { x: s.x, y: s.y + 2 });
  Object.assign(n, { hidden: n.home, act: { type: "rest", until: minuteOf(w) + 60 } });
  assert.equal(bosTezgah(w)?.n.id, "gol.ayla");
  assert.match(seslen(w), /Ayla Abla/);
  assert.ok(n.act.until <= minuteOf(w) + 2);
  Object.assign(n, { hidden: null, x: s.x, y: s.y, act: { type: "work", until: minuteOf(w) + 60, spot: "w.bakkal" } });
  assert.equal(bosTezgah(w), null);
});

test("a market of cloth, toys or rings sells no groceries", () => {
  for (const [semt, id, var_] of [["gaziosmanpasa", "gop.tezgah", false], ["eyupsultan", "eyp.kutu", false], ["sisli", "sis.pazar", false], ["umraniye", "umr.tezgah", false]] as const) {
    const w = createWorld(3);
    gec(w, semt);
    saatte(w, 4 * DAY + hm(12));
    assert.equal(mekanView(w, id).groups.some((g) => g.actions.some((a) => /file$/.test(a.id))), var_, id);
  }
});

test("a gull is a gull, and the house called Martı stands in Daramcık", () => {
  assert.ok(daramciktan("Martı'ya yeni mi çıktın, yoksa ben mi geç fark ettim?", "golbasi"));
  assert.ok(daramciktan("Martı'ya yeni mi çıktın, yoksa ben mi geç fark ettim?", "karsiyaka"));
});
