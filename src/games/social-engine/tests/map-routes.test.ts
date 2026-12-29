// Check the map's first instruction against the gate it opens, including the return leg at a street with more than one exit.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, START_MIN, TPM, hm, minuteOf } from "../core/time.ts";
import { createWorld, DEFAULT_LOOK } from "../sim/create.ts";
import { gec, kapiAct, kapiAt, kapiView, seferler, tramKapilari, yoldaMinute } from "../sim/gecis.ts";
import { emptyYol } from "../sim/play/yol.ts";
import { tarifler, tarifSoz } from "../sim/street/isaret.ts";
import { type Uc, ucSec } from "../sim/street/ucus.ts";
import { burasi } from "../sim/yer.ts";
import { semtYolu } from "../ui/street/semtler.ts";
import { SEMTLER, kapilarOf, semtiGetir } from "../world/areas/index.ts";
import { FIRST, SERVICES, isOpen } from "../world/district.ts";
import { HATLAR, alanOf } from "../world/havalimani.ts";
import { ilceOf } from "../world/turkiye.ts";

await Promise.all(SEMTLER.map((q) => semtiGetir(q.id)));

function at(id: string, hour = 10): World {
  const w = createWorld(42, "Ada", DEFAULT_LOOK, true, { origin: "esnaf", age: 30, sex: "k" });
  w.tick = (2 * DAY + hm(hour) - START_MIN) * TPM;
  Object.assign(w.player, { money: 5000, energy: 90, sleepUntil: 0, held: null });
  gec(w, id);
  return w;
}
const stand = (w: World, k: { x: number; y: number }): void => { Object.assign(w.player, { x: k.x, y: k.y }); };
function arrive(w: World, to: string): void {
  assert.equal(w.yolda?.to, to);
  // A destination loaded on demand had no gate number to give at departure.
  w.yolda!.kapi = 0;
  for (let i = 0; i < 1500 && w.yolda; i++) {
    w.tick += TPM;
    yoldaMinute(w, minuteOf(w));
  }
  assert.equal(w.yolda, null);
  assert.equal(burasi(w), to);
  assert.ok(isOpen(Math.floor(w.player.x), Math.floor(w.player.y)), to);
  Object.assign(w.player, { held: null, sleepUntil: 0 });
}

test("all ordered pairs have a valid first leg and reach their destination without a transfer loop", () => {
  const next = new Map<string, string>();
  for (const s of SEMTLER) {
    const w = at(s.id), tabs = tarifler(w);
    for (const t of SEMTLER) if (t !== s) {
      const key = s.id + ":" + t.id, tab = tabs.find((q) => q.il === ilceOf(t.ilce)!.il);
      assert.ok(tab, key);
      const route = tab.semtler.find((r) => r.to === t.id);
      if (route) {
        const first = route.once ?? t.id, q = route.yol[0];
        assert.equal(route.sayfa, "kapi:" + first, key);
        stand(w, q);
        const gate = kapiAt(w)!;
        assert.equal(gate.ad, q.ad, key);
        assert.ok(seferler(w, gate).some((r) => r.to === first && !r.off && r.dk === q.dk), key);
        assert.ok(tarifSoz(route).includes(q.ile), key);
        next.set(key, first);
      } else {
        const via = tab.aktarma ?? tab.il;
        assert.ok(tabs.find((d) => d.il === via)?.ucak, key);
        const board = semtYolu(w, "ucak:" + via)!;
        stand(w, board);
        const seats = kapiView(w, board.sayfa.slice(5)).groups.flatMap((g) => g.actions).filter((a) => a.id.startsWith("uc:"));
        assert.ok(seats.length && seats.every((a) => a.id.startsWith("uc:" + via + ":")), key);
        const flight = HATLAR.flatMap(({ a, b }) => [[a, b], [b, a]]).find(([a, b]) => alanOf(a).il === ilceOf(s.ilce)!.il && alanOf(b).il === via)!;
        next.set(key, alanOf(flight[1]).semt[0]);
      }
    }
  }
  for (const s of SEMTLER) for (const t of SEMTLER) {
    const visited = new Set<string>();
    for (let id = s.id; id !== t.id; id = next.get(id + ":" + t.id)!) {
      assert.ok(id && !visited.has(id), s.id + " → " + t.id);
      visited.add(id);
    }
  }
});

test("the map does not send anyone to a closed gate when a usable alternative exists", () => {
  for (const s of SEMTLER) for (const h of [1, 22]) {
    const w = at(s.id, h);
    const open = [...kapilarOf(s.id), ...tramKapilari(w)].flatMap((k) => seferler(w, k).filter((v) => !v.off).map((v) => ({ k, to: v.to })));
    for (const t of tarifler(w).flatMap((c) => c.semtler)) {
      const l = open.filter((s) => s.to === (t.once ?? t.to));
      const q = t.yol[0];
      if (l.length) assert.ok(l.some(({ k }) => k.x === q.x && k.y === q.y), s.id + " → " + t.to);
      else assert.ok(q.off && tarifSoz(t).includes(q.off), s.id + " → " + t.to);
    }
  }
});

test("walking uses the matching end of the street on arrival and on the return journey", () => {
  for (const [a, b, left, right] of [
    ["bebek", "ortakoy", "Arnavutköy", "Kuruçeşme"], ["besiktas", "ortakoy", "Çırağan", "Çırağan"],
    ["eminonu", "sultanahmet", "Gülhane", "Sirkeci"], ["eminonu", "balat", "Unkapanı", "Fener"],
    ["eminonu", "karagumruk", "Unkapanı", "Fatih"], ["balat", "karagumruk", "Ayvansaray", "Tekfur"],
    ["balat", "sultanahmet", "Fener", "Sirkeci"], ["karagumruk", "sultanahmet", "Fatih", "Çemberlitaş"],
  ]) {
    const w = at(a);
    for (const [from, to, start, end] of [[a, b, left, right], [b, a, right, left]]) {
      const starts = kapilarOf(from).filter((k) => k.tur === "yaya" && seferler(w, k).some((q) => q.to === to));
      assert.equal(starts.length, 1);
      assert.ok(starts[0].ad.startsWith(start));
      stand(w, starts[0]);
      kapiAct(w, "git:" + to + ":yaya");
      arrive(w, to);
      assert.ok(kapiAt(w)?.ad.startsWith(end), from + " → " + to);
    }
  }
});

test("tram and funicular signs name the vehicle, and Etimesgut never boards a train at the other entrance", () => {
  for (const id of ["eminonu", "balat", "karagumruk", "eyupsultan", "gaziosmanpasa", "galata", "bebek", "etimesgut"]) {
    const w = at(id);
    for (const k of kapilarOf(id)) {
      stand(w, k);
      if (id === "etimesgut") {
        const trains = seferler(w, k).filter((q) => q.ray);
        assert.ok(trains.some((v) => v.to === "sincan"));
        for (const v of trains) assert.equal(v.ray!.duraklar[0], k.tur === "metro" ? "Eryaman 1-2" : "Etimesgut");
      } else if (k.tur === "metro") {
        const label = SERVICES.find((q) => q.id === "kapi" && q.x === k.x && q.y === k.y)!.label;
        assert.match(label, /· T\d/.test(k.ad) ? /^Tramvay/ : /^Füniküler/);
        const buttons = kapiView(w).groups.flatMap((q) => q.actions);
        for (const v of seferler(w, k)) {
          const b = buttons.find((q) => q.id === "git:" + v.to + ":" + v.tur)!;
          assert.ok(v.ray!.hatlar.every((h) => b.label.includes(h.ad)), b.label);
        }
      }
    }
  }
  const w = at("sincan");
  stand(w, kapilarOf("sincan")[0]);
  kapiAct(w, "git:etimesgut:metro");
  assert.equal(w.yolda?.ray?.d.at(-1), "Etimesgut");
  arrive(w, "etimesgut");
  assert.equal(kapiAt(w)?.ad, "İstasyon Caddesi");
  kapiAct(w, "git:sincan:metro");
  assert.equal(w.yolda?.ray?.hat, "Başkentray");
  arrive(w, "sincan");
});

test("every flight in both directions goes through the selected airport, border and city stop", () => {
  for (const h of HATLAR) for (const [a, b] of [[h.a, h.b], [h.b, h.a]]) {
    const w = at(alanOf(a).semt[0], 6), p = w.player, to = alanOf(b);
    const gate = semtYolu(w, "ucak:" + to.il)!;
    stand(w, gate);
    const border = alanOf(a).ulke !== to.ulke;
    if (border && to.ulke === "pl") p.ucus = { cifte: "pl" };
    const q = kapiView(w, gate.sayfa.slice(5)).groups.flatMap((g) => g.actions)
      .find((v) => !v.off && v.id.startsWith("uc:" + to.il + ":" + a + ":") && v.label.includes(alanOf(a).kod + "–" + to.kod))!;
    kapiAct(w, q.id);
    assert.equal(w.yolda?.bus?.uc?.b, b);
    const scenes = new Set<string>();
    for (let i = 0; i < 1500 && w.yolda; i++) {
      const u: Uc = w.yolda.bus!.uc!;
      scenes.add(u.adim);
      if (u.adim === "giris" && !u.gise?.damga) {
        assert.deepEqual(u.gise?.sira, ["pas"], "no visa to either country of citizenship");
        ucSec(w, "pas");
        assert.equal(u.gise?.damga, "gecti");
      }
      w.tick += TPM;
      yoldaMinute(w, minuteOf(w));
    }
    assert.equal(w.yolda, null);
    assert.equal(scenes.has("pasaport"), border);
    assert.equal(scenes.has("giris"), border);
    assert.ok(to.semt.includes(burasi(w)));
    assert.ok(["durak", "metro"].includes(kapiAt(w)!.tur));
    assert.equal(p.ucus?.girdi, undefined);
  }
});

test("a ticket is still checked on the day of travel and refused boarding does not consume it", () => {
  const w = at(FIRST), p = w.player;
  stand(w, semtYolu(w, "ucak:varsova")!);
  p.yol = { ...emptyYol(), pas: 400 * DAY, vize: 30 * DAY };
  kapiAct(w, "ub:varsova:3");
  const b = p.ucus!.bilet!;
  assert.ok(b);
  assert.match(kapiAct(w, "uc:bilet"), /sonra/);
  w.tick = (b.kalkis - 200 - START_MIN) * TPM;
  p.yol.pas = 0;
  assert.equal(kapiView(w, "ucak:varsova").groups[0].actions[0].off, "pasaportun yok");
  assert.match(kapiAct(w, "uc:bilet"), /pasaportun yok/);
  p.yol.pas = 400 * DAY;
  p.yol.vize = 0;
  assert.match(kapiAct(w, "uc:bilet"), /vizen yok/);
  gec(w, "konak");
  stand(w, semtYolu(w, "ucak:istanbul")!);
  assert.match(kapiAct(w, "uc:bilet"), /İstanbul kalkışlı/);
  assert.equal(p.ucus?.bilet, b);
  assert.ok(!w.yolda);
});
