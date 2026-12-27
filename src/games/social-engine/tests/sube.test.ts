// One shop, two independent tills. The branch trades with people in its own quarter, whichever clock the player is watching.
import test from "node:test";
import assert from "node:assert/strict";
import { gunNo } from "../core/genelge.ts";
import { r2 } from "../core/money.ts";
import { DAY, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { paperMinute, stepMany } from "../sim/engine.ts";
import { makeKid } from "../sim/family/child.ts";
import { estateOf, inherit, shareOf } from "../sim/family/heir.ts";
import { gec } from "../sim/gecis.ts";
import { netWorth } from "../sim/money/finance.ts";
import { tut } from "../sim/money/mudur.ts";
import { fade } from "../sim/money/prices.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct } from "../sim/services.ts";
import { beginPass, passMinute } from "../sim/time/pass.ts";
import { atShop, callShop, handOver, keepsShopAt, nextOpening, openShop, setPrice, shopCall, shopMinute, shopTarget, shopWorth, wishes } from "../sim/work/shop.ts";
import { subeAct, subeEngeli, subeHesap, subeMinute, subeOf } from "../sim/work/sube.ts";
import { subeYeri } from "../sim/work/subeyeri.ts";
import { yerles } from "../sim/yer.ts";
import { semtiGetir } from "../world/areas/index.ts";
import { FIRST } from "../world/district.ts";
import { MUDURLER } from "../world/money/mudur.ts";
import { SHOPS } from "../world/work/shops.ts";

const K = "kadikoy", CLOSE = hm(23, 55);
await semtiGetir(K);
function at(w: World, m: number): void {
  w.tick += TPM * (m - minuteOf(w));
  assert.equal(minuteOf(w), m);
}
function counter(w: World): void {
  const { x, y } = subeYeri(K)!;
  Object.assign(w.player, { x, y });
}
function main(kind = "bakkal", seed = 4): World {
  const w = createWorld(seed);
  yerles(w);
  w.player.fin.bank = 50000;
  w.player.rpg.attr.zihin = 7;
  at(w, hm(11));
  assert.match(openShop(w, "selvi", kind), /Hayırlı/);
  at(w, DAY + hm(11));
  return w;
}
function branch(kind = "bakkal", manager = "nezih", seed = 4): World {
  const w = main(kind, seed);
  gec(w, K);
  counter(w);
  assert.match(subeAct(w, K, `ac:${manager}:evet`), /anahtarı aldı/);
  return w;
}
const book = (w: World) => subeOf(w, K)!;
function close(w: World, day = 2): void {
  at(w, day * DAY + CLOSE);
  subeMinute(w, minuteOf(w));
}
const localCash = (w: World): number => r2(w.npcs.reduce((sum, n) => sum + (n.area === K ? n.money : 0), 0));

test("the counter is local, an old shop has no extra field, and a trip cannot steal the main shop's customers", () => {
  const w = main(), p = w.player, s = p.shop!, n = w.npcs[0], before = wishes(w, s, n);
  assert.equal("subeler" in decodeSave(encodeSave(w)).player.shop!, false);
  assert.match(subeAct(w, K, "ac:nezih:evet"), /tezgâh/);
  assert.ok(nextOpening(w));
  assert.ok(shopCall(w));
  gec(w, K);
  assert.match(subeAct(w, K, "ac:nezih:evet"), /tezgâh/);
  counter(w);
  at(w, DAY + hm(14));
  const keep = structuredClone(s);
  assert.equal(nextOpening(w), null);
  assert.equal(shopCall(w), null);
  assert.equal(keepsShopAt(w, minuteOf(w)), false);
  assert.equal(atShop(w), false);
  assert.equal(shopTarget(w), null);
  assert.equal(callShop(w, w.npcs.find((q) => q.area === K)!, minuteOf(w)), false);
  assert.deepEqual(s, keep);
  assert.match(subeAct(w, FIRST, "ac:nezih:evet"), /şube yeri/);
  assert.match(subeAct(w, K, "ac:bogus:evet"), /müdür/);
  assert.equal(subeHesap(w, K, "nezih").ready, 3 * DAY + hm(7));
  gec(w, FIRST);
  assert.equal(wishes(w, s, n), before);
  p.shop = null;
  assert.match(subeAct(w, K, "yatir"), /önce/);
  subeMinute(w, CLOSE);
  assert.equal(subeOf(w, K), undefined);
});

test("the quote is not a purchase and a changed place, time, manager or balance cancels confirmation", () => {
  const w = main(), p = w.player, s = p.shop!;
  gec(w, K);
  counter(w);
  const bank = p.fin.bank, q = subeHesap(w, K, "nezih");
  assert.deepEqual([q.kurulum, q.sermaye, q.toplam, q.kira, q.maas, q.sabit], [4510, 1345.97, 5855.97, 1020, 1700, 4037.9]);
  assert.match(subeAct(w, K, "ac:nezih"), /mısın/);
  assert.equal(serviceAct(w, "sube:sermin", "ac:nezih:evet", 0), "");
  assert.equal(p.fin.bank, bank);
  p.x += 3;
  assert.match(subeAct(w, K, "ac:nezih:evet"), /tezgâh/);
  counter(w);
  at(w, DAY + hm(20));
  assert.match(subeAct(w, K, "ac:nezih:evet"), /08:00/);
  at(w, DAY + hm(11));
  p.done["mudur:yok:nezih"] = 1;
  assert.match(subeAct(w, K, "ac:nezih:evet"), /telefonu/);
  delete p.done["mudur:yok:nezih"];
  p.fin.bank = -100;
  p.money = q.toplam;
  assert.match(subeAct(w, K, "ac:nezih:evet"), /gerek/);
  assert.equal(s.subeler, undefined);
  p.money += 100;
  assert.match(serviceAct(w, "sube:nezih", "ac:nezih:evet", 0), /anahtarı aldı/);
  assert.deepEqual([p.money, p.fin.bank, book(w).kasa], [100, -100, 1345.97]);
  assert.match(subeAct(w, K, "ac:sermin:evet"), /bir şuben/);
  assert.equal(p.shop!.subeler?.length, 1);
  assert.match(subeAct(w, K, "yatir"), /gerek/);
  assert.deepEqual([p.money, p.fin.bank, book(w).kasa], [100, -100, 1345.97]);
  assert.match(subeAct(w, K, "denetle"), /açılsın/);
  close(w, 1);
  assert.deepEqual([book(w).last, book(w).kasa], [-1, 1345.97]);
  const a = main("ders");
  gec(a, K);
  counter(a);
  assert.match(subeEngeli(a, K, "ac:cuneyt"), /dersi sen/);
});

test("one closing on either map or the narrated clock, even across a save; the first buyer and the money are local", () => {
  const w = branch(), b = book(w), p = w.player,
    cash = localCash(w), purse = p.fin.bank, stock = structuredClone(p.shop!.stock), name = p.stats.itibar;
  at(w, 2 * DAY + CLOSE - 1);
  const remote = decodeSave(encodeSave(w)), paper = structuredClone(remote);
  stepMany(w, TPM);
  assert.ok(b.ciro > 0 && b.gider > 0 && b.musteri > 0 && b.ilk);
  assert.equal(b.ciro, r2(cash - localCash(w)));
  assert.equal(b.kasa, r2(1345.97 + b.ciro - b.gider));
  assert.equal(p.fin.bank, purse);
  assert.deepEqual(p.shop!.stock, stock);
  assert.equal(p.stats.itibar, name + 2);
  assert.equal(w.npcs.find((n) => n.id === b.ilk)!.rel.player, 2);
  const loaded = decodeSave(encodeSave(w));
  subeMinute(loaded, minuteOf(loaded));
  assert.deepEqual(book(loaded), b);
  assert.equal(localCash(loaded), localCash(w));
  at(paper, 2 * DAY + CLOSE);
  paperMinute(paper, minuteOf(paper));
  assert.deepEqual(book(paper), b);
  gec(remote, FIRST);
  const home = remote.player.stats.itibar;
  stepMany(remote, TPM);
  assert.deepEqual(book(remote), b);
  assert.equal(remote.player.stats.itibar, home);
  assert.equal(remote.areas![K].ad![0], name + 2);
  assert.equal(localCash(remote), localCash(w));
});

test("a dated stock decision, higher prices and the curfew affect the actual counter", () => {
  const w = branch(), empty = structuredClone(w), dear = structuredClone(w), shut = structuredClone(w);
  empty.player.shop!.auto = false;
  empty.player.shop!.pots.ekmek = 0;
  for (const q of SHOPS.find((t) => t.id === "bakkal")!.wares) setPrice(dear, q.id, 4);
  shut.player.shop!.days = 1;
  for (const x of [w, empty, dear, shut]) close(x);
  assert.ok(book(empty).yok > 0 && book(empty).ciro < book(w).ciro);
  assert.ok(book(dear).musteri < book(w).musteri);
  assert.deepEqual([book(shut).ciro, book(shut).gider], [0, r2(4037.9 / 30)]);
  const net = branch("internet"), lockdown = gunNo("2021-05-03");
  at(net, lockdown * DAY + hm(10));
  assert.match(subeAct(net, K, "denetle"), /sokağa çıkma yasağı var/);
  close(net, lockdown);
  assert.equal(book(net).ciro, 0);
  assert.ok(book(net).gider > 0);
});

test("a narrated midnight restores one wage to local customers and never repeats after reloading", () => {
  const w = branch(), other = w.npcs.find((n) => !n.area)!, purse = other.money;
  for (const n of w.npcs) if (n.area === K) n.money = 0;
  at(w, 2 * DAY);
  subeMinute(w, minuteOf(w));
  assert.equal(localCash(w), 0);
  subeMinute(w, minuteOf(w), true);
  assert.ok(w.npcs.filter((n) => n.area === K).every((n) => n.money >= 45 && n.money <= 75));
  assert.equal(other.money, purse);
  const saved = decodeSave(encodeSave(w));
  subeMinute(saved, minuteOf(saved), true);
  assert.equal(localCash(saved), localCash(w));
});

test("once short, one message stops either clock; deposits and withdrawals cannot double a lira or earn sales in arrears", () => {
  for (const year of [false, true]) {
    const w = branch(), b = book(w), p = w.player;
    gec(w, FIRST);
    p.shop!.days = 1;
    p.routine.quiet = ["mesaj", "is", "para"];
    b.kasa = 1;
    at(w, 2 * DAY + CLOSE - (year ? 5 : 1));
    const pass = beginPass(w, minuteOf(w) + 2 * DAY, year);
    if (pass.paper) pass.paper.from = minuteOf(w);
    const stops = passMinute(w, pass);
    assert.ok(stops.some((q) => q.k === "borc" && q.go?.app === "dukkan" && q.go.arg === "sube"));
    assert.equal(b.kasa, r2(1 - 4037.9 / 30));
    const stopped = structuredClone(b);
    close(w, 3);
    assert.deepEqual(b, stopped);
    assert.equal(p.phone.msgs.filter((q) => q.ref === "sube:kadikoy").length, 1);
    assert.match(subeAct(w, K, "denetle"), /tezgâh/);
    assert.match(subeAct(w, K, "devret:evet"), /tezgâh/);
    const sum = r2(p.fin.bank + b.kasa);
    assert.match(subeAct(w, K, "yatir"), /Yarın/);
    assert.equal(b.kasa, 672.98);
    assert.equal(b.ready, 4 * DAY + hm(7));
    close(w, 3);
    assert.equal(b.kasa, 672.98);
    assert.match(subeAct(w, K, "cek"), /beş günlük/);
    subeAct(w, K, "yatir");
    assert.match(subeAct(w, K, "cek"), /hesabına/);
    assert.equal(b.kasa, 672.98);
    assert.equal(r2(p.fin.bank + b.kasa), sum);
  }
});

test("managers cannot hold both jobs; a real discrepancy returns once and counting takes time and energy", () => {
  const w = main(), p = w.player;
  p.props.push({ id: "daire1", kind: "daire", label: "Ev", base: 100000, paid: 100000, let: false, cond: 80 });
  tut(w, "sermin");
  gec(w, K);
  counter(w);
  assert.match(subeAct(w, K, "ac:sermin:evet"), /başka işine/);
  assert.match(subeAct(w, K, "ac:cuneyt:evet"), /anahtarı aldı/);
  assert.match(tut(w, "cuneyt"), /şubede/);
  const b = book(w);
  for (let d = 2; d < 20 && !b.eksik; d++) close(w, d);
  assert.ok(b.eksik > 0);
  const m = (b.last + 1) * DAY + hm(9), energy = p.energy, before = r2(b.kasa + b.eksik);
  at(w, m);
  assert.match(subeAct(w, K, "denetle"), /kasaya döndü/);
  assert.deepEqual([p.held, p.sleepUntil, p.energy], ["denetim", m + 10, energy - 2]);
  assert.deepEqual([b.eksik, b.kasa, b.denetim], [0, before, dayOf(m)]);
  const back = decodeSave(encodeSave(w));
  stepMany(back, 10 * TPM);
  assert.equal(back.player.held, null);
  assert.match(subeAct(back, K, "denetle"), /zaten saydın/);
  assert.equal(book(back).kasa, before);
});

test("each trade uses the same prices and real customers for a month; management can earn its keep, neglect can lose money", () => {
  for (const t of SHOPS.filter((t) => !t.own)) {
    const results: number[] = [];
    for (const x of MUDURLER) for (const check of [true, false]) {
      const w = branch(t.id, x.id), b = book(w), first = b.kasa;
      for (let i = 0; i < 30; i++) {
        const d = 2 + i;
        at(w, d * DAY);
        subeMinute(w, minuteOf(w), true);
        if (check && i % 7 === 0) {
          at(w, d * DAY + hm(9));
          subeAct(w, K, "denetle");
          assert.equal(b.denetim, d);
          stepMany(w, 10 * TPM);
        }
        const cash = localCash(w), till = b.kasa;
        close(w, d);
        assert.equal(r2(cash - localCash(w)), b.ciro);
        assert.equal(r2(till + b.ciro - b.gider), b.kasa);
        assert.ok(b.gider > 0 && b.ciro >= 0 && Number.isInteger(b.yok) && Number.isInteger(b.musteri));
        assert.ok(w.npcs.every((n) => n.money >= 0));
        if (x.id === "nezih") assert.equal(b.eksik, 0);
      }
      results.push(b.kasa - first);
    }
    const visited = results.filter((_, i) => !(i % 2)), unattended = results.filter((_, i) => i % 2);
    assert.ok(visited.some((v) => v > 0) && visited.every((v, i) => v > unattended[i] && v < 3000), `${t.id}: ${results}`);
    if (t.id === "bakkal") assert.ok(unattended.every((v) => v < 0));
  }
});

test("transferring the branch or the whole shop pays once, never the main shop's goodwill twice", () => {
  const w = main(), p = w.player, s = p.shop!;
  s.ad = 100;
  s.log = Array.from({ length: 26 }, (_, d) => ({ d, sales: 600, cost: 100, n: 45, lost: 0, sold: {}, miss: {} }));
  const start = netWorth(w), value = shopWorth(w);
  gec(w, K);
  counter(w);
  subeAct(w, K, "ac:nezih:evet");
  const quote = subeHesap(w, K, "nezih"), bank = p.fin.bank;
  assert.equal(quote.devir, r2(book(w).kasa + 1195));
  assert.equal(shopWorth(w), r2(value + quote.devir));
  assert.equal(netWorth(w), r2(start - quote.toplam + quote.devir));
  const whole = structuredClone(w);
  assert.match(subeAct(w, K, "devret"), /misin/);
  assert.equal(p.fin.bank, bank);
  assert.match(subeAct(w, K, "devret:evet"), /devrettin/);
  assert.equal(p.fin.bank, r2(bank + quote.devir));
  assert.match(subeAct(w, K, "devret:evet"), /şuben yok/);
  assert.equal(p.fin.bank, r2(bank + quote.devir));
  assert.equal(p.shop, s);
  assert.equal("subeler" in s, false);
  assert.equal(shopWorth(w), value);
  gec(w, FIRST);
  handOver(w);
  yerles(whole);
  gec(whole, FIRST);
  handOver(whole);
  assert.equal(whole.player.shop, null);
  assert.equal(whole.player.fin.bank, p.fin.bank);
  assert.equal(whole.player.fin.bank, r2(bank + value + quote.devir));
});

test("bankruptcy liquidates both counters, applies proceeds to debt, and prevents a second payout", () => {
  for (const debt of [0, 10000]) {
    const w = branch(), p = w.player, b = book(w), s = p.shop!;
    gec(w, FIRST);
    p.money = p.fin.bank = s.till = 0;
    s.owe = debt;
    const atMidnight = (s.last + 61) * DAY;
    at(w, atMidnight);
    shopMinute(w, atMidnight);
    assert.equal(p.shop, null);
    assert.equal(p.done.batti, 1);
    if (debt) assert.equal(p.fin.icra!.debt, r2(debt - 2390 * 0.3 * 2 - b.kasa));
    else assert.equal(p.fin.bank, r2(b.kasa + 2390 * 0.3));
    const snap = structuredClone(p.fin);
    assert.match(subeAct(w, K, "cek"), /önce/);
    subeMinute(w, minuteOf(w) + CLOSE);
    assert.deepEqual(p.fin, snap);
  }
});

test("inflation scales monetary entries alone; an heir gets the business or its price, never both", () => {
  const w = branch(), p = w.player, b = book(w);
  close(w);
  b.eksik = 12.34;
  const old = structuredClone(b);
  fade(w, 0.8);
  for (const k of ["ciro", "gider", "kasa", "eksik"] as const) old[k] = r2(old[k] * 0.8);
  assert.deepEqual(b, old);
  gec(w, FIRST);
  p.love.kids = [makeKid(w, minuteOf(w) - 22 * 365 * DAY, "nuri", "Ege")];
  const estate = estateOf(w), sell = shareOf(w, "satilsin"), keep = shareOf(w, "kalsin");
  assert.equal(estate.goods.find((g) => g.id === "dukkan")?.v, shopWorth(w));
  assert.ok(keep.take.includes("dukkan") && !sell.take.includes("dukkan"));
  assert.equal(r2(sell.cash - keep.cash), shopWorth(w));
  const sold = structuredClone(w);
  inherit(sold, 0, "satilsin");
  assert.equal(sold.player.shop, null);
  inherit(w, 0, "kalsin");
  assert.deepEqual(book(w), { ...old, ready: minuteOf(w) });
  assert.notEqual(book(w), b);
  assert.deepEqual(book(decodeSave(encodeSave(w))), book(w));
});
