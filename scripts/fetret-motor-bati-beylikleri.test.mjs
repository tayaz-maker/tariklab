// FETRET: Saruhan ile Menteşe ayrı güçlerdir (veri, harita, eski kayıt).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { M, veri } from "./fetret-veri.mjs";
import { degismezler, hazirOyun } from "./fetret-test-yardimci.mjs";
import { durumSorunlari, kaydiGuncelle } from "../public/games/fetret/motor/kayit.js";

const oku = (ad) => JSON.parse(readFileSync(new URL(`../public/games/fetret/veri/${ad}`, import.meta.url), "utf8"));
const ESKI = "saruhan_mentese";

test("batı beylikleri: Saruhan ve Menteşe iki ayrı saraydır; toplam güçleri eski birleşik güç kadardır", () => {
  assert.equal(veri.aktor[ESKI], undefined);
  const { saruhan, mentese } = veri.aktor;
  assert.ok(saruhan && mentese);
  assert.equal(saruhan.tur, "disguc");
  assert.equal(mentese.tur, "disguc");
  assert.equal(saruhan.guc + mentese.guc, 5);
  assert.deepEqual(saruhan.taban, mentese.taban);
  // İkisi de aynı tarih kaydına dayanır (İsa'nın birleştiği batı beylikleri).
  assert.equal(saruhan.tarihRef, ESKI);
  assert.equal(mentese.tarihRef, ESKI);
  // Saruhan Karesi'ye ve Bergama'ya komşudur; Menteşe hiçbir Osmanlı iline komşu değildir, aralarında Aydın durur.
  assert.deepEqual(veri.saray.saruhan.komsu, ["karesi", "bergama"]);
  assert.deepEqual(veri.saray.mentese.komsu, []);
  for (const [id, s] of Object.entries(veri.saray)) for (const g of s.gecis) assert.ok(veri.saray[g], `${id}: geçiş ${g}`);
  const d = hazirOyun({ sehzade: "isa", mod: "tarihi", tohum: "bati" });
  assert.ok(d.aktorler.saruhan.hayatta && d.aktorler.mentese.hayatta);
  assert.deepEqual(durumSorunlari(d, veri), []);
});

test("batı beylikleri: kartlar eski birleşik gücü anmaz; Hızır Şah kartı Saruhan'ı, Menteşe yolu Menteşe'yi gösterir", () => {
  const kartlar = oku("kartlar.json");
  assert.equal(JSON.stringify(kartlar).includes(ESKI), false);
  assert.deepEqual(veri.kart.c_dis_manisa_hizirsah.kosul.ittifakYok, ["saruhan"]);
  const yol = veri.kart.a_u_karaman_mi_amasya_mi.secenekler.find((s) => s.id === "mentese");
  assert.equal(yol.etki.saray, "mentese");
  assert.deepEqual(veri.kart.bati_beyleri.secenekler[0].etki.ittifak, ["aydin", "saruhan", "mentese"]);
});

test("batı beylikleri: haritada iki ayrı ülke, iki ayrı renk ve başkent; komşu güçlerin deseni ayrışır", () => {
  for (const ad of ["harita.json", "harita-v2.json", "harita-v3.json", "harita-tuval.json"]) {
    const h = oku(ad);
    assert.equal(JSON.stringify(h).includes(ESKI), false, ad);
    assert.equal(h.ulkeler.saruhan.ad, "Saruhan", ad);
    assert.equal(h.ulkeler.mentese.ad, "Menteşe", ad);
    assert.equal(h.ulkeler.saruhan.etiketler, undefined, ad);
    // Saruhan kuzeyde, Menteşe güneyde: adları kendi topraklarının üstünde.
    assert.ok(h.ulkeler.saruhan.etiket[1] < 660 && h.ulkeler.mentese.etiket[1] > 660, ad);
  }
  const { sanat, sinirlar } = oku("harita-tuval.json");
  const { saruhan, mentese } = sanat.gucler;
  assert.notEqual(saruhan.renk, mentese.renk);
  assert.equal(saruhan.sancak, "saruhan");
  assert.equal(mentese.sancak, "mentese");
  assert.equal(saruhan.baskent.ad, "Manisa");
  assert.equal(mentese.baskent.ad, "Milas");
  assert.equal(sanat.bolgeYazilari.saruhan.length, 1);
  assert.equal(sanat.bolgeYazilari.mentese.length, 1);
  for (const [a, b] of sanat.gucKomsu) assert.notEqual(sanat.gucler[a].desen, sanat.gucler[b].desen, `${a}-${b} deseni`);
  assert.equal(sanat.gucKomsu.some(([a, b]) => a === "mentese" && b === "saruhan"), false, "aralarında Aydın var");
  const komsu = (id) => sinirlar.filter((s) => s.a === id || s.b === id).map((s) => (s.a === id ? s.b : s.a)).sort();
  assert.deepEqual(komsu("saruhan"), ["aydin", "bergama", "germiyan", "karesi"]);
  assert.deepEqual(komsu("mentese"), ["aydin", "germiyan", "hamid_teke"]);
});

test("batı beylikleri: eski kayıttaki birleşik güç ikiye bölünür, oyun sürer", () => {
  const dosya = JSON.parse(readFileSync(new URL("./fetret-eski-kayit.json", import.meta.url), "utf8"));
  const ham = JSON.parse(JSON.parse(dosya.kayit).yuk);
  assert.ok(ham.aktorler[ESKI], "sınama kaydı gerçekten eski biçimde olmalı");
  const d = M.kayittanYukle(dosya.kayit, veri);
  assert.equal(JSON.stringify(d).includes(ESKI), false);
  const sira = Object.keys(d.aktorler);
  assert.equal(sira.indexOf("mentese"), sira.indexOf("saruhan") + 1, "baştan oynanan oyundaki sıra");
  assert.deepEqual(sira, Object.keys(hazirOyun({ sehzade: d.oyuncu, mod: "tarihi", tohum: "sira" }).aktorler));
  assert.deepEqual(d.aktorler.saruhan, d.aktorler.mentese);
  assert.deepEqual(d.aktorler.saruhan.sadakat, ham.aktorler[ESKI].sadakat);
  assert.deepEqual(durumSorunlari(d, veri), []);
  assert.deepEqual(degismezler(d), []);
  // Tek bir gücü gösteren değer Saruhan'a bağlanır; güce göre tutulan kayıt ikisine de geçer.
  const k = { sehzadeler: { isa: { saray: ESKI } }, aktorler: { aydin: { x: 1 }, [ESKI]: { hafiza: { isa: 3 } }, dulkadir: {} }, ittifak: { isa: { [ESKI]: 4 } }, gunluk: [{ hedef: ESKI, veri: { liste: ["aydin", ESKI] } }] };
  kaydiGuncelle(k);
  assert.equal(k.sehzadeler.isa.saray, "saruhan");
  assert.deepEqual(Object.keys(k.aktorler), ["aydin", "saruhan", "mentese", "dulkadir"]);
  assert.deepEqual(k.ittifak.isa, { saruhan: 4, mentese: 4 });
  assert.deepEqual(k.gunluk[0], { hedef: "saruhan", veri: { liste: ["aydin", "saruhan"] } });
  k.aktorler.saruhan.hafiza.isa = 9;
  assert.equal(k.aktorler.mentese.hafiza.isa, 3, "iki kayıt birbirinden bağımsızdır");
});
