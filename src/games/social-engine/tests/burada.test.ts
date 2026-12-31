// A barber in Konak is not Berber Cemil: the pages every quarter shares bear the name of the house they are in and of whoever works there.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createWorld } from "../sim/create.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { buradaAd, buradaKim, buradaSoz, ekli } from "../sim/street/burada.ts";
import { gec } from "../sim/gecis.ts";
import { hm } from "../core/time.ts";
import { BUILDINGS, FIRST, SERVICES, SPOTS, isHere, venueAt } from "../world/district.ts";
import { ulkeOf } from "../world/ulke.ts";
import { isGiysisi, yabanciUsta } from "../render/isgiysi.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { shopTrade } from "../render/shopfit.ts";
import { SEMTLER, semtiGetir } from "../world/areas/index.ts";
import { TEZGAHTA } from "../world/street/burada.ts";
import type { View } from "../sim/money/finance.ts";
import type { World } from "../core/types.ts";

const YABANCI = /Cemil|Derman|Köşe Han|Sibel|Dişçi Orhan|Selvili|Gülsüm|Değirmen|Sevda|Sedat|Mürüvvet|Daramcık Halk|Necdet|Hasan Abi|Remzi|Arif Usta|Nurettin|Agop|Münir|Nubar|Avcı Kemal|Nevzat|Zarafet|Sahaf Pasajı/;
const hepsi = (v: View): string => [v.title, v.sub, v.closed ?? "", ...v.groups.flatMap((g) => [g.title, g.note ?? "", ...g.actions.flatMap((a) => [a.label, a.off ?? ""])])].join("\n");
const ogle = (w: World): void => {
  while (w.tick % (1440 * 20) !== hm(12) * 20) w.tick++;
};
/** At the counter, washed, fed and with money. */
function onunde(w: World, id: string): boolean {
  const s = SERVICES.find((q) => q.id === id && isHere(q));
  if (!s) return false;
  Object.assign(w.player, { x: s.x, y: s.y, held: null, sleepUntil: 0, money: 900, hunger: 10, energy: 90 });
  return true;
}
const COCUK = Object.keys(TEZGAHTA).filter((id) => !TEZGAHTA[id].sozler.length);

test("in every quarter the shared counters bear that quarter's names, and nobody of Daramcık answers behind them", async () => {
  let pages = 0, keepers = 0;
  for (const s of SEMTLER.filter((q) => q.getir)) {
    await semtiGetir(s.id);
    const w = createWorld(5);
    gec(w, s.id, 0);
    ogle(w);
    const names: string[] = [];
    for (const id of Object.keys(TEZGAHTA)) {
      if (!COCUK.includes(id) && !onunde(w, id)) continue;
      if (COCUK.includes(id) && !onunde(w, "pasaj")) continue;
      const v = serviceView(w, id), all = hepsi(v);
      assert.doesNotMatch(all, YABANCI, `${s.id} ${id}: ${YABANCI.exec(all)?.[0]} · ${all.slice(0, 200)}`);
      assert.doesNotMatch(all, /\{kim\}|undefined/);
      assert.ok(v.title.length > 2 && /^\p{Lu}|^ATM/u.test(v.title), `${s.id} ${id}: ${v.title}`);
      if (!COCUK.includes(id)) {
        names.push(v.title);
        keepers += Number(!!buradaKim(w, id));
      }
      pages++;
    }
    assert.equal(new Set(names).size, names.length, `${s.id}: ${names.join(", ")}`);
  }
  assert.ok(pages > 200 && keepers > 140, `${pages} pages, ${keepers} keepers`);
});

test("what is said over the counter is said by whoever keeps it", async () => {
  await semtiGetir("konak");
  const w = createWorld(5);
  gec(w, "konak", 0);
  ogle(w);
  onunde(w, "berber");
  assert.equal(buradaAd(w, "berber"), "Keser Saç");
  assert.equal(buradaKim(w, "berber"), "Tunahan");
  assert.match(serviceView(w, "berber").sub, /Tunahan .*09:00–19:30\.$/);
  const said = [0, 1, 2, 3, 4].map((h) => {
    w.player.sleepUntil = 0;
    w.player.held = null;
    return `${serviceAct(w, "berber", `boya:${h}`, 0)} ${w.player.house.laf ?? ""}`;
  });
  for (const t of said) assert.doesNotMatch(t, YABANCI);
  onunde(w, "saglik");
  w.player.held = null;
  w.player.sleepUntil = 0;
  const v = serviceView(w, "saglik");
  assert.equal(v.title, "Salkım Polikliniği");
  assert.deepEqual(v.groups.map((g) => g.title).filter((t) => /kat|Giriş|oda/.test(t)), ["Giriş · doktor", "İkinci kat · diş hekimi", "Görüşme odası · Nilgün Hanım ekranda"]);
  assert.doesNotMatch(`${serviceAct(w, "saglik", "muayene", 0)} ${w.player.house.laf ?? ""}`, YABANCI);
});

test("Daramcık's own pages stay as they are", () => {
  const w = createWorld(5);
  assert.equal(w.place ?? FIRST, FIRST);
  ogle(w);
  assert.equal(serviceView(w, "berber").title, "Berber Cemil");
  assert.equal(serviceView(w, "eczane").title, "Derman Eczanesi");
  assert.equal(serviceView(w, "saglik").title, "Köşe Han");
  assert.equal(buradaSoz(w, "berber", "Cemil'in makası"), "Cemil'in makası");
});

test("a name takes its ending the way it is spoken", () => {
  for (const [ad, ek, olur] of [
    ["Tunahan", "in", "Tunahan'ın"], ["Boni", "in", "Boni'nin"], ["Vahap Usta", "in", "Vahap Usta'nın"], ["Nüket", "in", "Nüket'in"], ["Turgut", "e", "Turgut'a"], ["Oya", "e", "Oya'ya"], ["Şamil", "i", "Şamil'i"], ["Gül", "de", "Gül'de"],
    ["Boşluk", "den", "Boşluk'tan"], ["Muhsin Usta", "le", "Muhsin Usta'yla"], ["doktor", "in", "doktorun"], ["terzi", "e", "terziye"], ["Zonguldak", "da", "Zonguldak'ta"], ["sağlık ocağı", "a", "sağlık ocağına"], ["sağlık ocağı", "ın", "sağlık ocağının"], ["diş hekimi", "den", "diş hekiminden"], ["Pullu Pasaj", "nın", "Pullu Pasaj'ın"],
  ]) assert.equal(ekli(ad, ek), olur);
});

test("whoever stands behind a counter is dressed for it, and walks home in their own clothes", async () => {
  let n = 0;
  for (const id of ["kadikoy", "ulus", "mokotow"]) {
    await semtiGetir(id);
    const w = createWorld(5);
    gec(w, id, 0);
    for (const q of w.npcs.filter((k) => k.area === id && k.job?.spot && SPOTS[k.job.spot] && venueAt(SPOTS[k.job.spot].x, SPOTS[k.job.spot].y))) {
      const s = SPOTS[q.job!.spot!], own = structuredClone(q.look);
      Object.assign(q, { x: s.x, y: s.y, act: { type: "work", until: 1e9, spot: s.id } });
      const at = isGiysisi(q), is = shopTrade(venueAt(s.x, s.y)!.id);
      assert.equal(at.extra & 16, 0, `${q.id} holds a bag at the counter`);
      if (is === "bakkal" || is === "firin" || is === "lokanta") assert.ok(at.extra & 8, `${q.id}: no apron`);
      if (is === "tamir") assert.equal(at.top, 1, `${q.id}: not in blue`);
      assert.deepEqual([at.skin, at.hair, at.style, at.bottom, at.build], [own.skin, own.hair, own.style, own.bottom, own.build]);
      assert.deepEqual(q.look, own, "what they are written down in is not touched");
      q.act = { type: "idle", until: 0 };
      assert.equal(isGiysisi(q), q.look);
      n++;
    }
  }
  assert.ok(n > 15, `${n} at their counters`);
});

test("the night window stands clear of every door, and has its picture on the street", async () => {
  for (const s of SEMTLER.filter((q) => q.getir)) {
    await semtiGetir(s.id);
    const w = createWorld(5);
    gec(w, s.id, 0);
    const b = SERVICES.find((q) => q.id === "bufe" && isHere(q))!, sag = ulkeOf(s.ilce) === "pl" ? 6.3 : 2.9;
    assert.ok(b, `${s.id}: nowhere to eat at night`);
    for (const h of BUILDINGS) for (const d of [h.door?.out, h.res]) {
      const dx = (d?.[0] ?? -99) + 0.5 - b.x;
      if (d && Math.abs(d[1] + 0.5 - b.y) < 2.5) assert.ok(dx <= -2.9 || dx >= sag, `${s.id}: the window hides the door of ${h.id}`);
    }
    for (const q of SERVICES) if (q !== b && isHere(q) && Math.abs(q.y - b.y) < 2.5) assert.ok(q.x - b.x <= -2.9 || q.x - b.x >= sag, `${s.id}: it stands on ${q.label}`);
  }
});

test("a barber with a room stands in it by day: one goes in, and there is no second counter at the door", async () => {
  let odali = 0, ustali = 0;
  // (one life that goes to all of them: the barber of the last quarter does not stand in for the barber of this one)
  const w = createWorld(5);
  for (const s of SEMTLER.filter((q) => q.getir)) {
    await semtiGetir(s.id);
    gec(w, s.id, 0);
    for (const is of ["berber", "saglik", "eczane", "terzi"]) {
      const q = SPOTS[`w.${is}`], b = q && venueAt(q.x, q.y), hizmet = SERVICES.filter((v) => v.id === is && isHere(v));
      if (!b) continue;
      assert.equal(hizmet.length, 1, `${s.id} ${is}: ${hizmet.map((v) => v.label).join(", ")}`);
      assert.equal(venueAt(hizmet[0].x, hizmet[0].y)?.id, b.id, `${s.id} ${is}: the counter is outside`);
      const biri = w.npcs.find((n) => n.area === s.id && n.job?.spot === q.id), usta = yabanciUsta(w, b, hm(12));
      assert.ok(biri ? !usta : usta, `${s.id} ${is}: ${biri ? "two behind one counter" : "nobody there"}`);
      if (usta) {
        assert.deepEqual([usta.x, usta.y], [q.x, q.y]);
        assert.ok(Object.values(usta.look).every((v) => Number.isInteger(v) && v! >= 0), `${s.id} ${is}: ${JSON.stringify(usta.look)}`);
        assert.equal(yabanciUsta(w, b, hm(3)), null, "and nobody by night");
        assert.equal(yabanciUsta(w, b, hm(13))!.look, usta.look);
        ustali++;
      }
      odali++;
    }
  }
  assert.ok(odali >= 38 && ustali <= 8, `${odali} rooms, ${ustali} of them kept by somebody from elsewhere`);
});

test("a life saved before the barber had a room finds him in it, and whoever has other work keeps it", async () => {
  await semtiGetir("konak");
  const w = createWorld(5);
  gec(w, "konak", 0);
  const usta = w.npcs.find((n) => n.id === "kon.tunahan")!, rest = w.npcs.find((n) => n.area === "konak" && n.job?.kind === "vendor" && n !== usta)!;
  assert.equal(usta.job!.spot, "w.berber");
  usta.job = { kind: "hidden", label: "berber", door: [18, 8], place: "kon.berber", start: hm(9), end: hm(20), days: 63 };
  rest.job = { ...rest.job!, label: "tezgâhtar", spot: "w.dk" };
  const q = decodeSave(encodeSave(w))!;
  assert.equal(q.npcs.find((n) => n.id === usta.id)!.job!.spot, "w.berber");
  assert.equal(q.npcs.find((n) => n.id === rest.id)!.job!.spot, "w.dk");
  const once = encodeSave(q);
  assert.equal(encodeSave(decodeSave(once)!), once);
});
