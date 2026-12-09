// FETRET kart çevirisi (veri/ceviri/en|pl.json > kartlar.kartlar): çevrilen her kart iki dilde de tam olmalı.
// Tam: başlık, anlatı, kaynak notu ("Tarihte" notu), her seçeneğin adı, kaynakta varsa sonucu ve zar metinleri.
// Yer tutucular ({ad} biçimi) kaynakla aynı kalır. Çeviri parça parça yayınlanır: KART_CEVIRISI_TAM true olunca
// 391 kartın hepsi istenir; o zamana dek çevrilen kartların tamlığı ve iki dilin aynı kartları taşıması denetlenir.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const KOK = join(dirname(fileURLToPath(import.meta.url)), "../public/games/fetret/veri");
const oku = (f) => JSON.parse(readFileSync(join(KOK, f), "utf8"));
const KART_CEVIRISI_TAM = false;
const DILLER = ["en", "pl"];
const YER_TUTUCU = /\{[a-zA-Z_]+\}/g;
const tutucular = (s) => (s.match(YER_TUTUCU) ?? []).sort().join(",");

const kartlar = oku("kartlar.json").kartlar;
const kaynak = Object.fromEntries(kartlar.map((k) => [k.id, k]));
const ceviri = Object.fromEntries(DILLER.map((d) => [d, oku(`ceviri/${d}.json`).kartlar?.kartlar ?? {}]));

/** Kaynak kartın çevrilmesi gereken metinleri: [yol, Türkçe] çiftleri. */
function metinler(k) {
  const liste = [["baslik", k.baslik], ["metin", k.metin], ["kaynakNotu", k.kaynakNotu]];
  for (const s of k.secenekler) {
    liste.push([`secenekler.${s.id}.metin`, s.metin]);
    if (s.sonuc) liste.push([`secenekler.${s.id}.sonuc`, s.sonuc]);
    if (s.zar?.metin) liste.push([`secenekler.${s.id}.zar.metin`, s.zar.metin]);
    if (s.zar?.yoksaMetin) liste.push([`secenekler.${s.id}.zar.yoksaMetin`, s.zar.yoksaMetin]);
  }
  return liste;
}
const al = (o, yol) => yol.split(".").reduce((x, a) => (x == null ? x : x[a]), o);

test("kart çevirisi: iki dil aynı kartları taşır; bilinmeyen kart yok", () => {
  for (const d of DILLER) for (const id of Object.keys(ceviri[d])) assert.ok(kaynak[id], `${d}: ${id} kartlar.json'da yok`);
  assert.deepEqual(Object.keys(ceviri.en).sort(), Object.keys(ceviri.pl).sort(), "en ve pl aynı kartları çevirmeli");
  if (KART_CEVIRISI_TAM) assert.equal(Object.keys(ceviri.en).length, kartlar.length, "bütün kartlar çevrilmeli");
});

test("kart çevirisi: çevrilen her kart tam; yer tutucular aynı; Türkçe kopya yok", () => {
  for (const d of DILLER) {
    for (const [id, c] of Object.entries(ceviri[d])) {
      for (const [yol, tr] of metinler(kaynak[id])) {
        const v = al(c, yol);
        assert.equal(typeof v, "string", `${d}: ${id}.${yol} eksik`);
        assert.ok(v.trim().length, `${d}: ${id}.${yol} boş`);
        assert.equal(tutucular(v), tutucular(tr), `${d}: ${id}.${yol} yer tutucuları uyuşmuyor`);
        // Başlık bir özel ad olabilir ("Timurtaş Paşa"); öbür metinler Türkçe kopya kalamaz.
        if (yol !== "baslik" && tr.length > 12) assert.notEqual(v, tr, `${d}: ${id}.${yol} Türkçe bırakılmış`);
      }
      if (kaynak[id].metin.includes("Şehzadem")) assert.match(c.metin, d === "en" ? /my Prince/ : /mój Książę/, `${d}: ${id} anlatısı şehzadeye seslenmeli`);
    }
  }
});

test("kart çevirisi: kurgu kartın notu çeviride de kurgu olduğunu söyler", () => {
  for (const d of DILLER) {
    for (const [id, c] of Object.entries(ceviri[d])) {
      if ((kaynak[id].kaynak ?? [])[0] !== "KURGU") continue;
      assert.match(c.kaynakNotu, d === "en" ? /fiction/i : /fikcj|fikcy/i, `${d}: ${id} notu kurguyu söylemeli`);
    }
  }
});
