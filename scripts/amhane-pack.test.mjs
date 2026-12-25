/** Amhane and what one can catch there: the shared pack behind TC SIM and Boardworld. */
import assert from "node:assert/strict";
import test from "node:test";
import * as P from "../src/games/daramcik-pack/daramcik-pack.mjs";
import { DARAMCIK_LOCALE, DARAMCIK_MESSAGES } from "../src/games/daramcik-pack/daramcik-locale.mjs";
import { createLocalizer } from "../src/games/daramcik-pack/daramcik-i18n.mjs";
import * as NEIGHBOURHOOD from "../src/games/daramcik-pack/daramcik-lines.mjs";
import { chooseIntimacy } from "../public/games/tc-sim/js/intimacy.js";
import { getRelationship } from "../public/games/tc-sim/js/social.js";
import { createNewGame } from "../public/games/tc-sim/js/state.js";

const DAY = P.DAY;
/** Always the same numbers; `dice` answers in turn, then the generator goes on. */
function host({ seed = 7, dice = [], age = 30, lover = "", hour = 22 } = {}) {
  const st = { cash: 1e6, stress: 30, health: 80, now: 122 * DAY + hour * 60, told: [] };
  const h = {
    timeless: false, now: () => st.now, tod: () => st.now % DAY, dow: () => Math.floor(st.now / DAY) % 7, date: () => ({ y: 2027, mo: 6, d: 10 }),
    rand: () => (dice.length ? dice.shift() : (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296),
    px: (b) => Math.round(b * 15), fmt: (n) => `${Math.round(n).toLocaleString("tr-TR")} TL`,
    cash: () => st.cash, pay: (n) => ((st.cash -= n), true), gain: (n) => (st.cash += n),
    mood: (d) => (st.stress = Math.min(100, Math.max(0, st.stress - d))), health: (d) => (st.health = Math.min(100, Math.max(0, st.health + d))), energy: () => {}, appetite: () => {},
    healthValue: () => st.health, energyValue: () => 80, age: () => age, hold: () => {}, die: () => {}, news: () => {}, crowd: () => 2, patrol: () => false,
    outdoors: () => false, atHome: () => true, stove: () => false, snowy: () => false, investments: true, lines: NEIGHBOURHOOD, playerName: () => "Deniz",
    lover: () => lover, loverHears: (told) => st.told.push(told),
  };
  return { h, st };
}
const days = (pk, { h, st }, n) => {
  const from = st.now;
  st.now += n * DAY;
  return P.elapse(pk, h, from, st.now);
};
const noon = (w) => (w.st.now = Math.floor(w.st.now / DAY) * DAY + 12 * 60 + (w.h.dow() === 6 ? DAY : 0));
const catchIt = (k, more = {}) => ({ k, at: 122 * DAY, show: 125 * DAY, seen: false, known: false, med: 0, calm: false, ...more });

test("Amhane is the second of three doors, as in SOCIAL ENGINE: dearer and safer than the back of the pavyon, adults only, never without a condom", () => {
  const { pavyon, amhane, otel } = P.NIGHTS;
  assert.deepEqual(Object.keys(P.NIGHTS), ["pavyon", "amhane", "otel"]);
  assert.equal(amhane.label, "Amhane");
  // the numbers of sim/night.ts in SOCIAL ENGINE, where the house stands in the place of the flat
  assert.deepEqual([amhane.price, amhane.moral, amhane.rob, amhane.raid, amhane.ill], [400, 12, 0.03, 0.02, 0.05]);
  assert.deepEqual([pavyon.price, pavyon.ill, otel.price, otel.ill], [150, 0.09, 1200, 0.02]);
  assert.match(amhane.text, /kondomsuz olmaz/);
  for (const risk of ["rob", "raid", "ill"]) assert.ok(amhane[risk] < pavyon[risk], risk);
  assert.ok(pavyon.price < amhane.price && amhane.price < otel.price);
  const child = host({ age: 17 });
  assert.match(P.packAct(P.createPack(), child.h, "gece:amhane"), /on sekiz/);
  assert.ok(!P.packMenu(P.createPack(), child.h).some((s) => s.id === "gece"));
  assert.equal(P.packAct(P.createPack(), host().h, "gece:daire"), "Öyle bir yer yok.");
  const pk = P.createPack(), grown = host();
  const once = grown.st.cash;
  assert.match(P.packAct(pk, grown.h, "gece:amhane"), /Geceyi orada geçirdin|Kapı kırıldı/);
  // nobody goes in without one: the door sells a single one, and it is used that night
  assert.ok(once - grown.st.cash >= grown.h.px(400) + grown.h.px(3), `paid ${once - grown.st.cash}`);
  assert.equal(pk.inv.kondom, undefined);
  const own = P.createPack(), second = host();
  own.inv.kondom = 3;
  const before = second.st.cash;
  P.packAct(own, second.h, "gece:amhane");
  assert.equal(own.inv.kondom, 2, "whoever brings one uses their own");
  assert.ok(before - second.st.cash < second.h.px(400) + second.h.px(3) || before - second.st.cash > second.h.px(403), "nothing is sold at the door then, whatever else the night costs");
  const poor = host();
  poor.st.cash = poor.h.px(401);
  assert.match(P.packAct(P.createPack(), poor.h, "gece:amhane"), /cebinde/);
});

test("a condom stops most of it, and the house is safer than the corridor", () => {
  const caught = (door, condom) => {
    let n = 0;
    for (let i = 0; i < 4000; i++) {
      const pk = P.createPack(), w = host({ seed: i * 7919 + 13 });
      if (condom) pk.inv.kondom = 1;
      P.packAct(pk, w.h, `gece:${door}`);
      if (pk.body.sti) n++;
    }
    return n / 4000;
  };
  const corridor = caught("pavyon"), house = caught("amhane");
  assert.ok(corridor > 0.06 && corridor < 0.11, `pavyon ${corridor}`);
  // the house lets nobody in without one, so it is far safer than the corridor without
  assert.ok(house > 0.004 && house < 0.03 && house < corridor / 3, `amhane ${house}`);
  assert.ok(caught("pavyon", true) < corridor / 3);
});

test("it shows after days, is examined, treated and gone", () => {
  for (const k of ["belsoguklugu", "klamidya", "frengi"]) {
    const pk = P.createPack(), w = host();
    pk.body.sti = catchIt(k);
    assert.deepEqual(days(pk, w, 1), [], "nothing on the first day");
    assert.ok(days(pk, w, 3).includes(P.STI[k].sign), k);
    assert.match(P.bodyLine(pk, w.h), /muayene olman gerek/);
    w.st.now += 14 * 60; noon(w);
    assert.match(P.packAct(pk, w.h, "gece:amhane"), /kimse yok/);
    assert.match(P.packAct(pk, w.h, "cure"), new RegExp(`Muayenede belli oldu: ${P.STI[k].label}`));
    assert.equal(P.contagious(pk), true);
    assert.match(P.packAct(pk, w.h, "cure"), /İlaca başladın/);
    assert.equal(P.contagious(pk), false);
    assert.ok(P.validatePack(JSON.parse(JSON.stringify(pk))));
    assert.ok(days(pk, w, P.STI[k].heal + 1).some((n) => n.includes(`${P.STI[k].label} geçti`)));
    assert.equal(pk.body.sti, null);
  }
});

test("some of it never shows: only the test finds it, and it wears one down", () => {
  const pk = P.createPack(), w = host();
  pk.body.sti = catchIt("klamidya", { show: 0 });
  assert.deepEqual(days(pk, w, 50), []);
  const before = w.st.health;
  days(pk, w, 40);
  assert.ok(w.st.health < before, "two months later it costs health");
  noon(w);
  assert.match(P.packAct(pk, w.h, "tahlil"), /Sonuç yarın/);
  assert.match(P.packAct(pk, w.h, "tahlil"), /laboratuvarda/);
  assert.ok(days(pk, w, 2).some((n) => /Tahlil sonucun çıktı: Klamidya/.test(n)));
  const clean = P.createPack(), other = host();
  noon(other);
  P.packAct(clean, other.h, "tahlil");
  assert.ok(days(clean, other, 2).some((n) => /temiz çıktı/.test(n)));
});

test("herpes calms down and comes back", () => {
  const pk = P.createPack(), w = host();
  pk.body.sti = catchIt("ucuk", { seen: true, known: true });
  noon(w);
  P.packAct(pk, w.h, "cure");
  assert.ok(days(pk, w, 11).some((n) => /Uçuk yatıştı/.test(n)));
  assert.ok(pk.body.sti.calm && !P.contagious(pk));
  assert.match(P.packAct(pk, (noon(w), w.h), "cure"), /şikâyetin yok/);
  assert.ok(days(pk, w, 130).includes(P.STI.ucuk.sign));
  assert.equal(P.contagious(pk), true);
});

test("one can tell the other, once", () => {
  const pk = P.createPack(), w = host({ lover: "Elif" });
  pk.body.sti = catchIt("frengi", { known: true });
  noon(w);
  const counter = () => P.packMenu(pk, w.h).find((s) => s.id === "eczane").actions.map((a) => a.id);
  assert.ok(counter().includes("soyle"));
  assert.match(P.packAct(pk, w.h, "soyle"), /Elif önce sustu/);
  assert.deepEqual(w.st.told, [true]);
  assert.ok(!counter().includes("soyle"));
});

test("a life saved before today opens and plays on", () => {
  const pk = P.createPack(), w = host();
  delete pk.body.sti;
  delete pk.body.stiTest;
  assert.ok(P.validatePack(pk));
  days(pk, w, 3);
  noon(w);
  assert.ok(P.packMenu(pk, w.h).length > 5);
  P.packAct(pk, w.h, "tahlil");
  assert.ok(P.validatePack(pk));
  for (const wrong of [{ k: "toString" }, { k: "frengi", at: "x" }, 5]) assert.equal(P.validatePack({ ...P.createPack(), body: { ...P.createPack().body, sti: wrong } }), false);
});

test("every new sentence is there in English and Polish", () => {
  const tr = createLocalizer([...DARAMCIK_LOCALE, ...DARAMCIK_MESSAGES]);
  const pk = P.createPack(), w = host({ lover: "Elif" }), said = [];
  for (const k of Object.keys(P.STI)) said.push(P.STI[k].sign, `${P.STI[k].label} geçti; kontrol tahlilin temiz.`, `Tahlil sonucun çıktı: ${P.STI[k].label}. Tedavisi var; eczaneye uğra.`, `Muayenede belli oldu: ${P.STI[k].label}. Utanacak bir şey yok, ilacı var.`, `Tedavi (${P.STI[k].label}) · 1.350 TL`);
  said.push("İlaca başladın. 7 gün aksatma; o zamana kadar kimseyle yatma.", "Elif önce sustu, sonra teşekkür etti. O da tahlil yaptıracak.", "Tahlil sonucun temiz çıktı. İçin rahatladı.", "Uçuk yatıştı. Bu virüs vücutta kalır; yorulunca geri gelebilir.", "Kan verdin, kimse soru sormadı. Sonuç yarın çıkar.", "Kapıdaki hemşire seni geri çevirdi: önce tedavi, sonra Amhane.");
  pk.body.sti = catchIt("ucuk", { known: true, seen: true });
  for (const hour of [12, 22]) for (const s of P.packMenu(pk, host({ lover: "Elif", hour }).h).filter((x) => ["eczane", "gece"].includes(x.id))) said.push(s.sub, ...(s.note ? [s.note] : []), ...s.actions.flatMap((a) => [a.label, ...(a.note ? [a.note] : []), ...(a.off ? [a.off] : [])]));
  for (const text of said) for (const lang of ["en", "pl"]) {
    const out = tr(text, lang);
    assert.doesNotMatch(out, /[ğşıİ]|hastalı|eczane|Tahlil|Muayene|tedavi/, `${lang}: ${text} → ${out}`);
  }
});

test("in TC SIM a partner catches it from silence, not from honesty", () => {
  const start = () => {
    const state = createNewGame({ seed: 77 });
    state.events.active = null;
    state.social.currentPartnerNpcId = "elif";
    Object.assign(state.people.find((person) => person.id === "elif").social, { romanceStatus: "partner", trust: 80, tension: 0 });
    state.flags.daramcik = P.createPack();
    state.flags.daramcik.body.sti = catchIt("klamidya", { show: 0 });
    return state;
  };
  let hurt = 0;
  for (let i = 0; i < 40; i++) {
    const state = start();
    state.meta.rngState = 1 + i * 7919;
    const trust = getRelationship(state, "elif").trust;
    const result = chooseIntimacy(state, "without_condom");
    assert.equal(result.ok, true, result.reason);
    if (/hastalığı senden kaptı/.test(result.message)) {
      hurt++;
      assert.ok(getRelationship(state, "elif").trust < trust - 10);
      assert.equal(state.flags.daramcik.body.sti.known, true);
    }
  }
  assert.ok(hurt > 20 && hurt < 40, `${hurt} of 40`);
  const honest = start();
  honest.flags.daramcik.done.stiTold = 1;
  assert.doesNotMatch(chooseIntimacy(honest, "without_condom").message, /senden kaptı/);
});

test("whoever is turned away at the door loses no time; whoever goes in does", async () => {
  // nothing is touched when the money is short, and asking for work counts even when there is none
  const poor = host();
  poor.st.cash = 20;
  const pk = P.createPack(), before = JSON.stringify([pk, poor.st]);
  for (const id of ["gece:amhane", "gece:otel", "buy:eroin", "rulet:kirmizi:0"]) {
    const out = P.packTry(pk, poor.h, id);
    assert.equal(out.refused, true, `${id}: ${out.message}`);
    assert.ok(out.message);
  }
  assert.equal(JSON.stringify([pk, poor.st]), before);
  const sick = P.createPack(), rich = host();
  sick.body.sti = catchIt("frengi", { seen: true });
  assert.deepEqual(P.packTry(sick, rich.h, "gece:amhane"), { message: "Kapıdaki hemşire seni geri çevirdi: önce tedavi, sonra Amhane.", refused: true });
  assert.equal(P.packTry(P.createPack(), rich.h, "gece:amhane").refused, false);
  for (let i = 0; i < 60; i++) for (const r of ["emre", "kadir", "riza"]) {
    const w = host({ seed: i * 7919 + 3, hour: 11 });
    assert.equal(P.packTry(P.createPack(), w.h, `is:${r}`).refused, false);
  }
  // Boardworld: the clock stands still, the purse too
  const B = await import("../public/games/tc-sim-boardworld/engine.mjs");
  let s = B.createGame({ seed: 5 });
  for (let i = 0; i < 60 && s.time % DAY < 21 * 60; i++) {
    s = B.resolveAction(s, "wait:60").state;
    s.pendingEvents = [];
  }
  const cash = s.cash;
  s.cash = 100;
  const no = B.resolveAction(s, "daramcik:gece:amhane");
  assert.equal(no.ok, false);
  assert.match(no.message, /Amhane .*cebinde/);
  assert.equal(no.state, s);
  s.cash = Math.max(cash, 1e5);
  const yes = B.resolveAction(s, "daramcik:gece:amhane");
  assert.equal(yes.ok, true);
  assert.ok(yes.state.time >= s.time + 100 && yes.state.cash < s.cash && !("_refused" in yes.state));
  // TC SIM: neither the hours of the week nor its one errand
  const { daramcikAct } = await import("../public/games/tc-sim/js/daramcik-tc.js");
  const t = createNewGame({ seed: 77 });
  t.events.active = null;
  t.finances.balance = 5;
  const used = t.weekly.used, picked = [...t.weekly.selectedIds];
  const out = daramcikAct(t, "gece:amhane");
  assert.equal(out.ok, false);
  assert.match(out.reason, /Amhane .*cebinde/);
  assert.deepEqual([t.weekly.used, t.weekly.selectedIds, t.flags.daramcik.done.wkMin], [used, picked, 0]);
});

test("ten substances as in SOCIAL ENGINE: the same names, prices and risks, plain words, and all of it in three languages", () => {
  assert.deepEqual(P.DRUGS, ["esrar", "bonzai", "amfetamin", "buz", "kokain", "ekstazi", "ketamin", "eroin", "sakin", "kapsul"]);
  // sim/vice.ts of SOCIAL ENGINE: label, price, uses, minutes, what it leaves behind, how soon it is missed, how often it kills
  const engine = { esrar: ["Esrar", 60, 3, 180, 1.5, 3 * DAY, undefined], bonzai: ["Bonzai", 20, 2, 90, 6, 360, 0.022], amfetamin: ["Amfetamin", 35, 1, 360, 5, DAY, 0.008], buz: ["Metamfetamin", 110, 2, 720, 9, 720, 0.014], kokain: ["Kokain", 350, 4, 45, 6, DAY, 0.012],
    ekstazi: ["Ekstazi", 40, 1, 240, 3, 1800, 0.01], ketamin: ["Ketamin", 90, 2, 60, 4.5, DAY, 0.01], eroin: ["Eroin", 80, 2, 240, 14, 600, 0.03], sakin: ["Yeşil reçeteli sakinleştirici", 45, 3, 360, 5, DAY, 0.006], kapsul: ["Ağrı kapsülü", 30, 3, 300, 4, DAY, 0.004] };
  for (const [id, row] of Object.entries(engine)) {
    const s = P.STUFF[id];
    assert.deepEqual([s.label, s.price, s.uses, s.mins, s.dep, s.onset, s.od], row, id);
    assert.equal(s.verb, "Kullan", `${id}: no way of taking it is named`);
    assert.ok(s.illegal && s.shop === "torbaci", id);
    assert.ok(!/\d|gram|çizgi|sarım|hap\b/i.test(s.label), `${id}: no quantity in the name`);
  }
  const tr = createLocalizer([...DARAMCIK_LOCALE, ...DARAMCIK_MESSAGES]);
  const said = new Set();
  for (const id of ["bonzai", "buz", "ekstazi", "ketamin", "sakin", "kapsul"]) {
    let wrong = 0, dead = 0;
    for (let i = 0; i < 1500; i++) {
      const pk = P.createPack(), w = host({ seed: i * 104729 + 7 });
      pk.inv[id] = 1;
      const before = w.st.cash;
      const out = P.consume(pk, w.h, id);
      if (/Göğsün sıkıştı/.test(out)) { dead++; continue; }
      said.add(out);
      assert.equal(pk.inv[id], undefined);
      assert.ok(pk.body.dep[id] > 0 && pk.body.high[id] === P.STUFF[id].mins, id);
      if (w.st.cash < before) { assert.equal(id, "ketamin"); wrong++; } else if (!/^(Dünya|Üç saat|Evi|Yüz plan|Herkesi|Müzik|Elin|Tavan|Kaygı|Yumuşak|Ayakların|Hafifledin)/.test(out)) wrong++;
      assert.match(P.bodyLine(pk, w.h), /emin değilsin|kapanmıyor|seviyorsun|elin uzakta|sisin içindesin|yere basmıyor/);
    }
    const share = wrong / 1500, want = { bonzai: 0.3, buz: 0.16, ekstazi: 0.12, ketamin: 0.18 }[id] ?? 0;
    assert.ok(Math.abs(share - want) < 0.05, `${id}: goes wrong ${share}, SOCIAL ENGINE says ${want}`);
    assert.ok(dead / 1500 < P.STUFF[id].od * 2 + 0.01, `${id}: ${dead} overdoses`);
    // it wears off and takes something with it; going without is felt and named
    const pk = P.createPack(), w = host();
    pk.inv[id] = 2;
    w.h.rand = () => 0.99;
    const first = P.consume(pk, w.h, id), second = P.consume(pk, w.h, id);
    assert.notEqual(first, second, `${id}: never the same twice running`);
    said.add(first).add(second);
    const stress = w.st.stress;
    days(pk, w, 1);
    assert.equal(pk.body.high[id], undefined);
    assert.ok(w.st.stress > stress, `${id}: the day after is worse`);
    pk.body.dep[id] = 40;
    w.st.now += 3 * DAY;
    assert.match(P.bodyLine(pk, w.h), /krizi/);
    assert.ok(P.validatePack(JSON.parse(JSON.stringify(pk))), id);
  }
  assert.ok(said.size >= 14, `${said.size} different sentences`);
  for (const text of [...said, ...P.DRUGS.map((k) => P.STUFF[k].label), ...P.DRUGS.map((k) => `${P.STUFF[k].label}: kullan`), "amfetamin krizi", "sakinleştirici krizi", "ağrı kapsülü krizi", "metamfetamin krizi", "Düşerken kaybolan para"])
    for (const lang of ["en", "pl"]) { const out = tr(text, lang); assert.ok(out && out !== text || /^(Bonzai|Ecstasy)/.test(out), `${lang}: ${text}`); assert.ok(!/[ğışİ]/.test(out), `${lang}: ${out}`); }
});
