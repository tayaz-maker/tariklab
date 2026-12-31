import assert from "node:assert/strict";
import test from "node:test";
import { olaylariIsle, olayOlasiligi, olayTavani, olayZari } from "../public/games/fetret/motor/olay.js";

test("daily lottery keeps the same random stream for empty, sparse and capped pools", () => {
  const sira = ["a", "b", "c", "d"];
  const kart = Object.fromEntries(sira.map((id, i) => [id, { id, mtth: [30, 130, 721, 3000][i] }]));
  const veri = { sehzadeSirasi: ["p"], kart, olaySirasi: sira };
  for (const gun of [1, 130]) for (const aday of [[], ["d"], ["b", "d"], sira]) {
    const d = { gun, bekleyen: [], sehzadeler: { p: { hayatta: true } }, oyuncu: "p", olayGunleri: {}, olayZar: 91 };
    const eski = structuredClone(d);
    const mtth = aday.map((id) => kart[id].mtth);
    for (let i = 0; i < 4096; i++) {
      let hedef;
      if (aday.length && olayZari(eski) < olayOlasiligi(mtth, olayTavani(eski, "p"))) {
        let pay = olayZari(eski) * mtth.reduce((s, m) => s + 1 / m, 0);
        hedef = aday.find((id) => (pay -= 1 / kart[id].mtth) < 0) ?? aday.at(-1);
      }
      const cikan = olaylariIsle(d, veri, { uygunMu: (_, k) => aday.includes(k.id), sun() {} });
      assert.equal(d.olayZar, eski.olayZar);
      assert.equal(cikan[0]?.kart, hedef);
      d.olayGunleri = {};
    }
  }
});
