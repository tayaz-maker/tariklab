import assert from "node:assert/strict";
import test from "node:test";
import { AMHANE_UCRET, bulasOku, bulasTik, geceGecir, HASTALIK, ILAC_UCRET, sikayet, tahlil, TAHLIL_UCRET } from "./amhane.ts";
import { hydratePlayer } from "./data.ts";
import { englishLog } from "./cete-en-log.ts";
import { polishLog } from "./cete-pl-log.ts";
import { validateSaveSlice } from "./save-validation.ts";
import { useGame } from "./store.ts";
import type { BulasId, Player } from "./types.ts";

const man = (o: Partial<Player> = {}) => hydratePlayer({ name: "QA", neighborhood: "eyup", cash: 100000, health: 80, stamina: 10, itibar: 50, gun: 10, saat: 22, eventCooldown: 9999, ...o });
const dice = (seed: number) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
/** Lets n days go by, ten minutes at a time; gives back what was written. */
const live = (p: Player, days: number, zar = dice(5)) => {
  const said: string[] = [];
  for (let i = 0; i < days * 144; i++) {
    p.dakika += 10;
    if (p.dakika === 60) {
      p.dakika = 0;
      p.saat += 1;
    }
    const day = p.saat === 24;
    if (day) {
      p.saat = 0;
      p.gun += 1;
    }
    said.push(...bulasTik(p, day, zar));
  }
  return said;
};
const ill = (k: BulasId, o: Partial<Player> = {}, shows = 3) => man({ ...o, bulas: { k, at: (9 * 24 + 22) * 60, belirti: shows ? (9 * 24 + 22 + shows * 24) * 60 : 0, soylendi: false, es: false, ilac: 0 } });

test("protection stops most of it, and it is used up", () => {
  const share = (kondom: number) => {
    let n = 0;
    for (let i = 1; i <= 4000; i++) if (geceGecir(man({ kondom }), dice(i * 7919)).player.bulas) n++;
    return n / 4000;
  };
  const open = share(0), safe = share(1);
  assert.ok(open > 0.09 && open < 0.15, `${open}`);
  assert.ok(safe < 0.03, `${safe}`);
  assert.equal(geceGecir(man({ kondom: 2 }), dice(1)).player.kondom, 1);
});

test("every illness shows, is found, treated and gone; left alone it wears one down, but does not kill", () => {
  for (const k of Object.keys(HASTALIK) as BulasId[]) {
    const p = ill(k);
    assert.deepEqual(live(p, 2), []);
    assert.deepEqual(live(p, 2), [HASTALIK[k].belirti]);
    assert.ok(sikayet(p));
    const worn = structuredClone(p);
    live(worn, 60);
    assert.ok(worn.health < p.health && worn.health >= 40);
    const r = tahlil(p)!;
    assert.equal(r.para, -(TAHLIL_UCRET + ILAC_UCRET));
    assert.match(r.text, new RegExp(HASTALIK[k].ad));
    assert.equal(tahlil(r.player), null, "one course at a time");
    assert.equal(live(r.player, HASTALIK[k].ilac + 1).length, 1);
    assert.equal(r.player.bulas, null);
  }
});

test("the silent ones are found by the test only, and not on the first day", () => {
  const p = ill("klamidya", {}, 0);
  assert.match(tahlil(structuredClone(p))!.text, /erken/);
  assert.deepEqual(live(p, 30), []);
  assert.match(tahlil(p)!.text, /Klamidya/);
  assert.match(tahlil(man())!.text, /temiz\./);
});

test("whoever shares the bed can catch it, once", () => {
  const p = ill("klamidya", { girlfriend: "p1", relations: { p1: 80 } }, 0);
  const said = live(p, 80);
  assert.equal(said.length, 1);
  assert.match(said[0], /tahlil kâğıdı/);
  assert.equal(p.relations.p1, 54);
  assert.equal(live(ill("klamidya", {}, 0), 80).length, 0);
});

test("in the game: the house, the pharmacy, the doctor", () => {
  const act = (player: Player, id: "amhane" | "korunma" | "tahlil") => {
    useGame.setState({ player, logs: [] });
    useGame.getState().live(id);
    return { p: useGame.getState().player!, log: useGame.getState().logs[0]?.text ?? "" };
  };
  const a = act(man({ kondom: 1, relations: { p1: 60 }, girlfriend: "p1" }), "amhane");
  assert.equal(a.p.cash, 100000 - AMHANE_UCRET);
  assert.equal(a.p.kondom, 0);
  assert.ok(a.p.stamina > 10 && a.p.relations.p1 === 52);
  assert.doesNotMatch(a.log, /Korunmadın/);
  assert.match(act(man(), "amhane").log, /Korunmadın/);
  const sick = act({ ...ill("frengi"), gun: 20 }, "amhane");
  assert.equal(sick.p.cash, 100000, "turned away, nothing paid");
  assert.equal(act(man(), "korunma").p.kondom, 3);
  assert.equal(act(man({ kondom: 9 }), "korunma").log, "");
  assert.equal(act(man({ cash: 10 }), "tahlil").log, "");
});

test("an older save opens clean, a broken one too", () => {
  const { kondom, bulas, ...old } = man();
  assert.equal(kondom + Number(Boolean(bulas)), 0);
  const opened = hydratePlayer(old);
  assert.equal(opened.kondom, 0);
  assert.equal(opened.bulas, null);
  for (const wrong of [5, {}, { k: "toString" }, { k: 3 }]) assert.equal(bulasOku(wrong), null);
  validateSaveSlice(JSON.parse(JSON.stringify({ player: ill("ucuk") })));
  validateSaveSlice(JSON.parse(JSON.stringify({ player: old })));
});

test("everything it writes is there in English and Polish", () => {
  const said = [
    ...Object.values(HASTALIK).flatMap((h) => [h.belirti, `İlaç bitti: ${h.ad} geçti. Doktor "bir daha görmeyeyim" dedi, gülmeden.`]),
    ...(Object.keys(HASTALIK) as BulasId[]).flatMap((k) => [tahlil({ ...ill(k), gun: 20 })!.text, tahlil({ ...ill(k), gun: 20, cash: TAHLIL_UCRET })!.text]),
    tahlil(man())!.text, tahlil(ill("frengi"))!.text, ...live(ill("klamidya", { girlfriend: "p1" }, 0), 80),
    "Amhane. Kapı sessiz açıldı, sessiz kapandı.", "Amhane. Kapı sessiz açıldı, sessiz kapandı. Korunmadın. Cansu kokudan anladı, bir şey demedi.",
    "Amhane'nin kapısındaki kadın yürüyüşüne baktı: \"Önce doktor, sonra biz.\" Paranı almadı.",
    "Amhane basıldı. Kadınlara avukatı sen yolladın; mahalle bunu bir yere yazdı. −3.500 ₺ · +5 itibar",
    "Şoför Kenan Amhane dönüşü yürüyemez oldu. İlacını aldın, tayfaya ağzınızı kapalı tutun dedin. −1.200 ₺ · +1 itibar",
  ];
  for (const text of said) for (const [lang, say] of [["en", englishLog], ["pl", polishLog]] as const) {
    const out = say(text);
    assert.notEqual(out, text, `${lang}: ${text}`);
    assert.doesNotMatch(out, lang === "en" ? /[ğşıİçö]/ : /[ğşıİ]/, out);
  }
});
