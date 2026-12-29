import test from "node:test";
import assert from "node:assert/strict";
import { DAY, minuteOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { spend } from "../sim/money/purse.ts";
import { rentByPhone } from "../sim/phone.ts";
import { tell } from "../sim/time/diary.ts";
import { beginPass, endPass, passMinute, resumePass } from "../sim/time/pass.ts";

const life = (money: number, bank = 0, owed = 0) => {
  const w = createWorld(43411, "Sarp"),
    p = w.player;
  p.money = money;
  p.fin.bank = bank;
  p.rent.owed = owed;
  p.home.rent = 1100;
  return { w, p, pass: beginPass(w, minuteOf(w) + DAY) };
};

test("a pause accounts for decisions in both directions, without counting transfers or forgetting unpaid rent", () => {
  const { w, p, pass } = life(655.5, 0, 1100);
  p.fin.bank += 1676;
  resumePass(w, pass);
  assert.equal(spend(p, 613), 613);
  resumePass(w, pass);
  assert.equal(spend(p, 714), 714);
  resumePass(w, pass);
  p.money += 149;
  p.fin.bank -= 149;
  resumePass(w, pass);
  endPass(w);
  assert.equal(Object.values(pass.purse).reduce((s, v) => s + v, 0), 349);
  const story = tell(w, pass).join(" ");
  assert.match(story, /₺1\.676 geldi, ₺1\.327 çıktı/);
  assert.match(story, /Net artış ₺349/);
  assert.match(story, /Cep ₺804,50, banka ₺200, toplam ₺1\.004,50/);
  assert.match(story, /Kira borcun ₺1\.100/);
});

test("a decision at the very last stop appears once, even if time never resumes", () => {
  const { w, p, pass } = life(12, 1200, 1100);
  assert.match(rentByPhone(w), /gönderildi/);
  const before = JSON.stringify([w, pass]),
    first = tell(w, pass).join(" ");
  assert.equal(JSON.stringify([w, pass]), before, "opening the result is read-only");
  assert.match(first, /₺0 geldi, ₺1\.100 çıktı/);
  assert.match(first, /Net azalış ₺1\.100/);
  assert.match(first, /₺1\.100 kiraya/);
  assert.doesNotMatch(first, /Kira borcun ₺1\.100/);
  resumePass(w, pass);
  assert.equal(tell(w, pass).join(" "), first);
  passMinute(w, pass);
  endPass(w);
  assert.equal(p.fin.bank, 100);
  assert.match(tell(w, pass).join(" "), /₺0 geldi, ₺1\.100 çıktı/);
});

test("even small movements are shown down to the kuruş with the actual net balance", () => {
  const { w, p, pass } = life(10);
  p.money += 0.75;
  resumePass(w, pass);
  assert.equal(spend(p, 1.25), 1.25);
  endPass(w);
  const story = tell(w, pass).join(" ");
  assert.match(story, /₺0,75 geldi, ₺1,25 çıktı/);
  assert.match(story, /Net azalış ₺0,50/);
  assert.match(story, /toplam ₺9,50/);
});

test("loss of purchasing power is separate from spending and no warning is crowded out by the story", () => {
  const { w, p, pass } = life(150, 9000, 2200);
  // The monthly revaluation, as reported by prices.ts, followed by a decision.
  p.fin.bank -= 121.25;
  pass.purse.erime = -121.25;
  pass.seen = p.money + p.fin.bank;
  assert.equal(spend(p, 12), 12);
  resumePass(w, pass);
  p.rpg.level += 6;
  p.done.kept = 4;
  p.stats.moral += 15;
  w.npcs[0].rel.player = 40;
  w.npcs[1].rel.player = -40;
  endPass(w);
  const lines = tell(w, pass),
    story = lines.join(" ");
  assert.match(story, /₺0 geldi, ₺12 çıktı/);
  assert.match(story, /₺121,25 eridi/);
  assert.match(story, /Net azalış ₺133,25/);
  assert.match(story, /Kira borcun ₺2\.200/);
  assert.ok(lines.length <= 8 && lines.every((line) => line.length < 260));
});

test("long balances wrap between sentences and preserve the result and debt", () => {
  const { w, p, pass } = life(2_750_000_000_000.5, 1_100_000_000_000.25, 1100);
  p.fin.bank += 2_000_000_000_000.75;
  resumePass(w, pass);
  p.money -= 1_250_000_000_000.25;
  endPass(w);
  const lines = tell(w, pass);
  assert.ok(lines.length <= 8 && lines.every((line) => line.length < 260 && line.endsWith(".")));
  assert.match(lines.join(" "), /toplam ₺4\.600\.000\.000\.001,25/);
  assert.match(lines.join(" "), /Kira borcun ₺1\.100/);
});
