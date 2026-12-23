import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { EXTRA_PHRASE } from "../lib/i18n-phrases.ts";
import { englishLog } from "./cete-en-log.ts";
import { polishLog } from "./cete-pl-log.ts";
import { ALL_ITEMS, ALL_MISSIONS, CONTRACTS, CREW, ESTATES, JOB_FLAVOR } from "./data.ts";

const TURKISH = /[ğĞışİŞ]/;
/** Names of people, places and brands stay Turkish. */
const names = /Sarıyer|Eyüp|Tarlabaşı|Kadıköy|Karaköy|Eminönü|Ambarlı|Boğaz|Sarı Recep|rakı|Kör Cevat|Deli Tarık|Tombalacı Rıza|haraç|Haraç|Gülşah|Aslı/g;

test("the English ledger keeps every figure and leaves the stored line alone", () => {
  assert.equal(englishLog("Kasaya 12.345 ₺ indi. Sokak bunu gasp etmez."), "₺12.345 went into the bank. The street cannot rob it there.");
  assert.equal(englishLog("Yeni gün. 17. gün sokakta."), "New day. Day 17 on the street.");
  assert.equal(englishLog("Kırık Efes Şişesi alındı."), "Bought: Broken Efes bottle.");
  assert.equal(englishLog("Deli Tarık Kadıköy bölgesinde baskı kurdu. Kontrol −1,4 puan. Serbest gözcü, tetikçi ve zırh baskıyı azaltır."), "Kadıköy: Deli Tarık put on pressure. Control −1.4 points. A free lookout, a gunman and armour ease the pressure.");
  assert.match(englishLog("Slot BAR AT BAR. Tuttu. +500 ₺"), /BAR HORSE BAR\. It hit\. \+₺500/);
  assert.match(englishLog("İhanet. İtibar düşükken Gözcü Selim defteri emniyete sızdırdı, 1.200 ₺ ile kayboldu."), /Lookout Selim.*₺1\.200/);
  assert.equal(englishLog("Bilinmeyen eski satır 5 ₺"), "Bilinmeyen eski satır 5 ₺");
});

test("every story, contract, purchase and person has English words", () => {
  for (const m of ALL_MISSIONS)
    for (const result of ["win", "lose"] as const)
      for (const flavor of JOB_FLAVOR[m.id]![result])
        for (const tail of result === "win" ? [" +12.345 ₺. Naci Bey bonus 900 ₺. Emniyet 17.", " +5 ₺. Emniyet 3."] : [" −7 can.", " Yerde kaldın.", " Polis yakaladı. Bir saat nezarethane. Zarfı Klinik'ten uzatabilirsin."]) {
          const line = `${m.name} — ${flavor}${tail}`;
          const out = englishLog(line);
          assert.notEqual(out, line);
          assert.doesNotMatch(out.replace(names, ""), TURKISH, out);
          if (tail.includes("12.345")) assert.ok(out.includes("₺12.345") && out.includes("₺900") && out.includes("Heat 17"), out);
        }
  for (const c of CONTRACTS) assert.doesNotMatch(englishLog(`Naci Bey aradı: ${c.text}`.replace("Naci Bey", c.npc)).replace(c.npc, "").replace(names, ""), TURKISH);
  for (const x of [...ALL_ITEMS, ...ESTATES]) assert.ok(EXTRA_PHRASE[x.name], x.name);
  for (const c of CREW) for (const s of [c.name, c.role, c.perk]) assert.ok(EXTRA_PHRASE[s], s);
});

test("whatever the Polish ledger can say, the English one can say too", () => {
  // one sample for every pattern of the Polish file, made from the pattern itself
  const source = readFileSync(new URL("./cete-pl-log.ts", import.meta.url), "utf8");
  const patterns = [...source.matchAll(/^ \[\/\^(.+?)\$\/, /gm)].map((m) => m[1]!);
  assert.ok(patterns.length >= 80);
  for (const p of patterns) {
    const sample = p
      .replace(/\(\?: ?\(\.\+\) \(haber aldı, bitti\|duydu\)\\\.\)\?/, " Cansu duydu.")
      .replace(/\( Hayalet Canik tutukluk yaptı\\\.\)\?/, "")
      .replace(/\( Sabah haber: [^)]+\)\?/, "")
      .replace(/\(\.\*\)/, "")
      .replace(/\(\\d\+\(\?:\[\.,\]\\d\+\)\?\)/g, "2")
      .replace(/\(\[\+−\]\.\+ ₺\)/g, "+500 ₺")
      .replace(/\(([^().|\\]+)\|[^()]*\)/g, "$1")
      .replace(/\(\\d\+\)/g, "7")
      .replace(/\(\\S\+\)/g, "BAR")
      .replace(/\(\.\+\)/g, "12")
      .replace(/\\(.)/g, "$1");
    assert.notEqual(polishLog(sample), sample, `sample is wrong: ${sample}`);
    const out = englishLog(sample);
    assert.notEqual(out, sample, sample);
    assert.doesNotMatch(out.replace(names, ""), TURKISH, out);
  }
});
