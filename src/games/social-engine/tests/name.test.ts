import test from "node:test";
import assert from "node:assert/strict";
import { LONGEST, calledBy, isName, signs, tidyName } from "../core/name.ts";
import { count, tl, tlShort } from "../core/money.ts";
import { ablative, accusative, atTime, dative, genitive, locative, toTime } from "../core/suffix.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";

test("one letter is a name, and so are forty; what is longer is cut at a sign and not in the middle of one", () => {
  for (const t of ["J", "Jo", "Đặng Thị Ngọc Hân", "王秀英", "نور الهدى", "🦊 Fox", "7", "Seán O'Brien-Ó Súilleabháin"]) {
    assert.ok(isName(t), t);
    assert.equal(tidyName(t), t.normalize("NFC"));
  }
  for (const t of ["", "   ", "\n\t", "---", "…", "\u200b\u202e"]) assert.ok(!isName(t), JSON.stringify(t));
  assert.equal(tidyName("  Sam   Lee \n"), "Sam Lee");
  assert.equal(tidyName("A\u202eli"), "Ali", "nothing that turns the text round");
  const long = "Aleksandra Wiśniewska-Kowalczyk Öztürkeşoğulları";
  assert.equal(signs(tidyName(long)).length, LONGEST);
  const family = "👩🏽‍💻".repeat(50);
  assert.equal(signs(tidyName(family)).length, LONGEST);
  assert.equal(tidyName(family), "👩🏽‍💻".repeat(LONGEST), "a sign is never cut in half");
});

test("sentences made round any name can still be read, and the life goes on and is kept", () => {
  for (const name of ["J", "🦊", "王秀英", "Aleksandra Wiśniewska-Kowalczyk Öztürkeş", "O'Brien", "<b>Ali</b>"]) {
    for (const f of [accusative, dative, genitive]) assert.ok(!/undefined|null/.test(f(name)) && f(name).startsWith(name), f(name));
    const w = createWorld(12, name);
    stepMany(w, 20 * 60 * 3);
    assert.equal(decodeSave(encodeSave(w)).player.name, name);
    assert.ok(!w.feed.some((q) => /undefined|NaN|null/.test(q.text)));
  }
});

test("a sum is written so that it fits: kuruş while they matter, words when there are too many figures", () => {
  assert.equal(tlShort(0), "₺0");
  assert.equal(tlShort(1.5), "₺1,50");
  assert.equal(tlShort(9999999.99), tl(9999999.99));
  assert.equal(tlShort(12345678.9), "₺12.345.678");
  assert.equal(tlShort(9876543210.99), "₺9,87 milyar");
  assert.equal(tlShort(-1234567890), "−₺1,23 milyar");
  assert.equal(tlShort(4.2e12), "₺4,20 trilyon");
  for (const v of [0, 999, 1e6, 1e9 - 1, 1e9, 1e12 - 1, 1e15]) assert.ok(tlShort(v).length <= 17, tlShort(v));
  assert.equal(count(0), "0");
  assert.equal(count(1284), "1.284");
  assert.equal(count(12345.6), "12.346");
});

test("an ending follows how a name is said, whatever it is written with", () => {
  const all = (t: string): string[] => [dative(t), genitive(t), accusative(t), locative(t), ablative(t)].map((q) => q.slice(t.length + 1));
  assert.deepEqual(all("Ada"), ["ya", "nın", "yı", "da", "dan"]);
  assert.deepEqual(all("Tarık"), ["a", "ın", "ı", "ta", "tan"]);
  assert.deepEqual(all("Songül"), ["e", "ün", "ü", "de", "den"]);
  assert.deepEqual(all("Kâmil Halûk"), ["a", "un", "u", "ta", "tan"], "a hat on a letter does not change what it is");
  assert.deepEqual(all("J"), ["ye", "nin", "yi", "de", "den"], "a letter by itself is read out");
  assert.deepEqual(all("Emily"), ["ye", "nin", "yi", "de", "den"]);
  assert.deepEqual(all("Can 7"), ["ye", "nin", "yi", "de", "den"], "yedi");
  assert.deepEqual(all("Can 40"), ["a", "ın", "ı", "ta", "tan"], "kırk");
  assert.deepEqual(all("🦊"), ["e", "in", "i", "de", "den"]);
  assert.deepEqual(all("🦊 Fox"), all("Fox 🦊"), "a picture beside a name is not said aloud");
  assert.equal(toTime("18:30"), "18:30'a");
  assert.equal(toTime("12:00"), "12:00'ye");
  assert.equal(atTime("19:40"), "19:40'ta");
});

test("nobody is called by forty letters to their face", () => {
  for (const [name, said] of [["Ada", "Ada"], ["J", "J"], ["Tarık Halil", "Tarık Halil"], ["Aleksandra Wiśniewska-Kowalczyk Öztürkeş", "Aleksandra"], ["Muhammed Emirhan Kocabaşoğulları", "Muhammed Emirhan"], ["🦊 Fox", "🦊 Fox"], ["王秀英", "王秀英"], ["Muvaffakiyetsizleştiriveremeyebilecekler", "Muvaffakiyetsizleştiriveremeyebilecekler"]] as const) assert.equal(calledBy(name), said);
});
