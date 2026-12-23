// The atlas of Çete Savaşları against the game itself: every place has a spot and a way, the coloured quarters add
// up to the share in the save, and everything the game can show has a drawing. Run with `npm test`.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ANLAR, ESYALAR, esyaSvg, MEKANLAR } from "../components/game/cizim/esya-cizim.ts";
import { KISILER } from "../components/game/cizim/kisiler.ts";
import { portreSvg } from "../components/game/cizim/portre-cizim.ts";
import { coz, icinde, kutusu, paylas, sehirKutusu, SEMT_SIRA, uzunluk } from "../components/game/sehir/ortak.ts";
import { ISARET, MAHALLE_ADI, SULAR, YERLER } from "../components/game/sehir/yerler.ts";
import { ALL_ITEMS, ALL_MISSIONS, CREW, ESTATES, HOOD_IDS } from "./data.ts";
import { SEHIR } from "./sehir-veri.ts";

const area = (p: ArrayLike<number>) => {
  let a = 0;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) a += (p[j]! + p[i]!) * (p[j + 1]! - p[i + 1]!);
  return Math.abs(a / 2);
};
const far = (a: ArrayLike<number>, b: ArrayLike<number>) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!);

test("the map knows exactly the districts of the game, and every home lies in its own", () => {
  assert.deepEqual([...SEMT_SIRA].sort(), [...HOOD_IDS].sort());
  assert.deepEqual([...HOOD_IDS], [...SEMT_SIRA], "shares are handed over in this order");
  for (const id of SEMT_SIRA) {
    const [x, z] = SEHIR.yer[id];
    for (const other of SEMT_SIRA) assert.equal(icinde(coz(SEHIR.semt[other]), x, z), other === id, `${id} in ${other}`);
  }
});

test("every job has a place and a way from every home district", () => {
  const ways = SEHIR.guzergah as Record<string, readonly number[]>;
  const spots = SEHIR.yer as Record<string, readonly [number, number]>;
  for (const job of ALL_MISSIONS) {
    assert.ok(spots[job.id], `no place for ${job.id}`);
    for (const home of HOOD_IDS) {
      const way = ways[`${home}>${job.id}`];
      assert.ok(way, `no way ${home}>${job.id}`);
      const p = coz(way);
      assert.ok(far(p, spots[home]!) < 0.2, `${home}>${job.id} does not start at home`);
      assert.ok(far(p.subarray(p.length - 2), spots[job.id]!) < 0.2, `${home}>${job.id} does not end at the job`);
      const s = uzunluk(p);
      assert.ok(s[s.length - 1]! > 0 && s[s.length - 1]! < 900, `${home}>${job.id} is ${s[s.length - 1]} long`);
    }
  }
  for (const e of ESTATES) if (!["r204", "r105", "r101"].includes(e.id)) assert.ok(spots[e.id], `no place for ${e.id}`);
});

test("quarters fill their district, start at home and add up to the share in the save", () => {
  for (const id of SEMT_SIRA) {
    const district = coz(SEHIR.semt[id]);
    const whole = area(district);
    const quarters = SEHIR.mahalle[id].map(([name, share, rings, spot]) => ({ name, share: share as number, ring: coz((rings as readonly (readonly number[])[])[0]!), spot: spot as readonly [number, number] }));
    const shares = quarters.map((q) => q.share);
    assert.ok(Math.abs(shares.reduce((a, b) => a + b, 0) - 1) < 0.002, `${id}: shares add up to 1`);
    assert.equal(new Set(quarters.map((q) => q.name)).size, quarters.length);
    let sum = 0;
    for (const q of quarters) {
      sum += area(q.ring);
      assert.ok(Math.abs(area(q.ring) / whole - q.share) < 0.012, `${id}/${q.name}: drawn ${area(q.ring) / whole}, said ${q.share}`);
      assert.ok(icinde(q.ring, ...q.spot), `${id}/${q.name}: the name stands outside its quarter`);
    }
    assert.ok(Math.abs(sum / whole - 1) < 0.03, `${id}: quarters cover ${sum / whole}`);
    const [x, z] = SEHIR.yer[id];
    assert.ok(icinde(quarters[0]!.ring, x, z), `${id}: the first quarter is not the home`);
    for (let k = 0; k <= 100; k++) {
      const { dolu, cekisen } = paylas(shares, k / 100);
      const held = shares.slice(0, dolu).reduce((a, b) => a + b, 0);
      const next = cekisen ? shares[dolu]! : 0;
      assert.ok(held <= k / 100 + 0.02 && held + next >= k / 100 - 0.02, `${id} at ${k}%: ${held} held, ${next} fought over`);
      if (k === 0) assert.deepEqual({ dolu, cekisen }, { dolu: 0, cekisen: false });
      if (k === 100) assert.deepEqual({ dolu, cekisen }, { dolu: shares.length, cekisen: false });
    }
  }
});

test("neighbouring districts never share a tone, and every name lies on its own ground", () => {
  const all = SEHIR.ilce.map(([name, tone, parts, [x, z]]) => ({ name, tone, x, z, rings: (parts as readonly (readonly (readonly number[])[])[]).map((p) => coz(p[0]!)) }));
  for (const d of all) assert.ok(d.rings.some((r) => icinde(r, d.x, d.z)), `${d.name}: the name lies elsewhere`);
  // two districts touch where many of their corners nearly meet
  for (const a of all)
    for (const b of all) {
      if (a.name >= b.name || a.tone !== b.tone) continue;
      let touch = 0;
      for (const p of a.rings)
        for (const q of b.rings) {
          const k = kutusu(q);
          for (let i = 0; i < p.length; i += 2) {
            if (p[i]! < k.x0 - 1 || p[i]! > k.x1 + 1 || p[i + 1]! < k.z0 - 1 || p[i + 1]! > k.z1 + 1) continue;
            for (let j = 0; j < q.length; j += 2)
              if (Math.hypot(p[i]! - q[j]!, p[i + 1]! - q[j + 1]!) < 0.6) {
                touch++;
                break;
              }
          }
        }
      assert.ok(touch < 3, `${a.name} and ${b.name} touch in the same tone`);
    }
});

test("signs and names are complete in three languages and lie on the sheet", () => {
  assert.equal(new Set(YERLER.map((y) => y.id)).size, YERLER.length);
  for (const y of YERLER) {
    assert.ok(ISARET[y.isaret], `${y.id}: no sign`);
    assert.ok(y.x > 60 && y.x < 880 && y.z > 60 && y.z < 736, `${y.id} lies off the sheet`);
  }
  for (const words of [...YERLER.map((y) => y.ad), ...SULAR.map((w) => w.ad), ...Object.values(MAHALLE_ADI)]) {
    assert.equal(words.length, 3);
    for (const w of words) assert.ok(w.trim().length > 1);
  }
  const quarters = new Set<string>(SEMT_SIRA.flatMap((id) => SEHIR.mahalle[id].map(([name]) => name as string)));
  for (const name of Object.keys(MAHALLE_ADI)) assert.ok(quarters.has(name), `${name} is no quarter`);
});

test("the view of the whole city holds all four homes on every shape of screen", () => {
  for (const [w, h] of [[390, 330], [320, 96], [360, 330], [768, 500], [1100, 350], [2300, 400]] as const) {
    const k = sehirKutusu(w, h);
    for (const id of SEMT_SIRA) {
      const [x, z] = SEHIR.yer[id];
      assert.ok(x > k.x0 && x < k.x1 && z > k.z0 && z < k.z1, `${id} at ${w}x${h}`);
    }
  }
});

test("everything the game can show has a drawing", () => {
  for (const i of ALL_ITEMS) assert.ok(ESYALAR[i.id], `no drawing for ${i.id} ${i.name}`);
  for (const e of ESTATES) assert.ok(MEKANLAR[e.id], `no drawing for ${e.id} ${e.name}`);
  for (const c of CREW) assert.ok(KISILER[c.id] ?? KISILER[c.name], `no face for ${c.id}`);
  for (const [kind, all] of [["esya", ESYALAR], ["mekan", MEKANLAR], ["an", ANLAR]] as const)
    for (const id of Object.keys(all)) assert.match(esyaSvg(kind, id, "#19e0c8"), /<(path|g|rect|circle|ellipse)\b/, `${kind}/${id}`);
  for (const [name, who] of Object.entries(KISILER)) assert.match(portreSvg(who, "#19e0c8"), /<(path|g|rect|circle|ellipse)\b/, name);
});

test("the chosen colour is decoration: it never enters the save", () => {
  const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
  assert.match(read("../components/game/sahne/renk.ts"), /const ANAHTAR = "cete-renk:";/);
  for (const f of ["./store.ts", "./save-validation.ts", "./types.ts", "./save-sync.ts", "./save-server.ts"]) assert.doesNotMatch(read(f), /cete-renk|boya/i, f);
});
