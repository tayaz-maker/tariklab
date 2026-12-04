// FETRET hedef motoru: ilerleme ölçümü, etkin hedef seçimi ve rakibin hedefine verdiği küçük öncelik.
import assert from "node:assert/strict";
import test from "node:test";
import { M, ham, veri } from "./fetret-veri.mjs";
import { hazirOyun } from "./fetret-test-yardimci.mjs";
import { hedefDegeri } from "../public/games/fetret/motor/rakip.js";
import {
  hedefIli,
  hedefleriDenetle,
  hedefSuresiGecti,
} from "../public/games/fetret/motor/hedef.js";
import { metindenGune } from "../public/games/fetret/motor/cekirdek/gun.js";
import { veriDenetle } from "../public/games/fetret/motor/veri.js";
import { doluMakamSayisi } from "../public/games/fetret/motor/durum.js";

const oyun = (sehzade, mod = "tarihi") =>
  hazirOyun({ sehzade, mod, zorluk: "sehzade", tohum: "hedef" });

test("hedef ilerlemesi: 0..1 arasındadır, tamamlanan 1'dir, koşul tutmadıkça 1 görünmez", () => {
  for (const p of veri.sehzadeSirasi) {
    const d = oyun(p);
    for (const x of M.hedefDurumu(d, veri, p)) {
      assert.ok(x.ilerleme >= 0 && x.ilerleme <= 1, `${x.id}: ${x.ilerleme}`);
      const h = veri.hedef[x.id];
      if (x.durum !== "tamam")
        assert.equal(x.ilerleme === 1, M.kosulSaglar?.(d, veri, p, h.kosul) ?? x.ilerleme === 1);
    }
  }
  // Süleyman'ın "üç makam dolu" hedefi: dolu makam sayısı / 3.
  const d = oyun("suleyman");
  const s1 = veri.hedef.s1;
  const dolu = doluMakamSayisi(d, veri, "suleyman");
  if (dolu < s1.kosul.makamDolu) {
    assert.equal(
      M.hedefIlerlemesi(d, veri, "suleyman", s1),
      Math.round((100 * dolu) / s1.kosul.makamDolu) / 100,
    );
  }
  d.sehzadeler.suleyman.hedefler.s1 = true;
  assert.equal(M.hedefDurumu(d, veri, "suleyman").find((x) => x.id === "s1").ilerleme, 1);
});

test("etkin hedef: her şehzadenin tam bir etkin hedefi vardır; kilitli, tamamlanmış ve süresi geçmiş hedef seçilmez", () => {
  for (const p of veri.sehzadeSirasi) {
    const d = oyun(p);
    const liste = M.hedefDurumu(d, veri, p);
    const etkinler = liste.filter((x) => x.etkin);
    assert.equal(etkinler.length, 1, p);
    assert.equal(etkinler[0].durum, "acik");
    const e = M.etkinHedef(d, veri, p);
    assert.equal(e.id, etkinler[0].id);
    // Etkin hedef tamamlanınca başka bir hedefe geçilir.
    d.sehzadeler[p].hedefler[e.id] = true;
    assert.notEqual(M.etkinHedef(d, veri, p)?.id, e.id);
    // Süresi geçmiş hedef seçilmez.
    const d2 = oyun(p);
    d2.tur = 999;
    const e2 = M.etkinHedef(d2, veri, p);
    if (e2) assert.ok(!veri.hedef[e2.id].kosul.tur);
  }
  const d = oyun("suleyman");
  d.sehzadeler.musa.hayatta = false;
  assert.equal(M.etkinHedef(d, veri, "musa"), null);
});

test("etkin hedef: tarihî önyargı Sıkı'da tarihte olan hedefi öne alır, Serbest'te almaz", () => {
  for (const p of veri.sehzadeSirasi) {
    const siki = M.etkinHedef(oyun(p, "tarihi"), veri, p);
    const serbest = M.etkinHedef(oyun(p, "alternatif"), veri, p);
    const h = veri.hedef[siki.id];
    const oran = h.etiket === "tarihte_olan" ? 2 : 1;
    const ayni = M.hedefDurumu(oyun(p, "alternatif"), veri, p).find((x) => x.id === siki.id);
    assert.ok(ayni);
    // Aynı hedefin Sıkı puanı, Serbest puanının `1 + ağırlık` katıdır (yuvarlama payıyla).
    if (serbest.id === siki.id) assert.ok(Math.abs(siki.puan - serbest.puan * oran) < 0.02, p);
    else assert.ok(serbest.puan * 2 >= siki.puan - 0.02);
  }
});

test("rakip güdümü: etkin hedefin gösterdiği il rakip için HEDEF.ilPrimi kadar değerlidir; oyuncu botu etkilenmez", () => {
  let denendi = 0;
  for (const p of veri.sehzadeSirasi) {
    const oyuncu = veri.sehzadeSirasi.find((q) => q !== p);
    const d = hazirOyun({ sehzade: oyuncu, mod: "tarihi", zorluk: "sehzade", tohum: "hedef" });
    // İl gösteren bir hedefi etkin kıl: şehzadenin öteki hedeflerini tamamlanmış say.
    const ilHedefi = veri.hedefSirasi
      .map((id) => veri.hedef[id])
      .find((h) => h.sehzade === p && (h.kosul.sahip || h.kosul.sahipSayisi?.yaka) && !h.kosul.tur);
    if (!ilHedefi) continue;
    for (const id of veri.hedefSirasi)
      if (veri.hedef[id].sehzade === p && id !== ilHedefi.id) d.sehzadeler[p].hedefler[id] = true;
    const e = M.etkinHedef(d, veri, p);
    if (e?.id !== ilHedefi.id) continue;
    const hedefte = veri.bolgeSirasi.filter(
      (b) => hedefIli(veri, e, b) && d.bolgeler[b].sahip !== p && d.bolgeler[b].sahip !== oyuncu,
    );
    if (!hedefte.length) continue;
    const b = hedefte[0];
    const eski = M.HEDEF.ilPrimi;
    const bot = { oyuncuBotu: true };
    const primli = hedefDegeri(d, veri, p, b, {});
    const botPrimli = hedefDegeri(d, veri, p, b, bot);
    M.HEDEF.ilPrimi = 0;
    const primsiz = hedefDegeri(d, veri, p, b, {});
    const botPrimsiz = hedefDegeri(d, veri, p, b, bot);
    M.HEDEF.ilPrimi = eski;
    assert.ok(Math.abs(primli - primsiz - eski) < 1e-9, `${p} ${b}`);
    assert.equal(botPrimli, botPrimsiz);
    denendi += 1;
  }
  assert.ok(denendi >= 1, "en az bir şehzadenin etkin hedefi il göstermeli");
});

test("hedef ağacı: her şehzadede 12 düğüm (5 tarihî yol, 4 sağlamlaştırma, 3 alt tarih); kaynak ya da KURGU", () => {
  for (const p of veri.sehzadeSirasi) {
    const liste = veri.hedefSirasi.map((id) => veri.hedef[id]).filter((h) => h.sehzade === p);
    const say = (dal) => liste.filter((h) => h.dal === dal).length;
    assert.deepEqual([liste.length, say("tarihi"), say("saglam"), say("alt")], [12, 5, 4, 3], p);
    for (const h of liste) {
      assert.ok(
        h.kaynak.length > 0 && Object.keys(h.odul).length > 0 && h.aciklama.length > 10,
        h.id,
      );
      if (h.dal === "tarihi") {
        assert.equal(h.etiket, "tarihte_olan", h.id);
        assert.ok(
          h.tarihRef.every((r) => veri.kronoloji[r]),
          h.id,
        );
        assert.ok(
          h.kaynak.some((k) => k.startsWith("TTK-")),
          `${h.id}: TTK kaynağı`,
        );
      }
      if (h.dal === "alt") assert.equal(h.etiket, "alternatif", h.id);
      if (h.kaynak.includes("KURGU")) assert.ok(!h.tarihRef && h.etiket === "alternatif", h.id);
      if (h.sapma) assert.ok(veri.kronoloji[h.sapma], h.id);
      // Ön koşul döngüsü yoktur: zincir kendine dönmez.
      const gorulen = new Set();
      const yuru = (id) => {
        assert.ok(!gorulen.has(id), `${h.id}: ön koşul döngüsü`);
        gorulen.add(id);
        (veri.hedef[id].onkosul ?? []).forEach(yuru);
        gorulen.delete(id);
      };
      yuru(h.id);
    }
  }
  const bozuk = structuredClone(ham);
  bozuk.oyun.hedefler.find((h) => h.id === "m9").dal = "yok";
  bozuk.oyun.hedefler.find((h) => h.id === "s12").tarihRef = ["kr.suleyman_olumu"];
  const sorunlar = veriDenetle(bozuk);
  assert.ok(sorunlar.some((x) => x.includes("hedef m9") && x.includes("dal")));
  assert.ok(sorunlar.some((x) => x.includes("hedef s12") && x.includes("kurgu")));
});

test("hedef süresi: son günü geçen hedef tamamlanmaz, etkin seçilmez ve 'süresi doldu' diye bildirilir", () => {
  const d = oyun("mehmed");
  const m9 = veri.hedef.m9;
  d.sehzadeler.mehmed.zaferler.isa = 1;
  d.gun = metindenGune("1405-12-31");
  assert.equal(hedefSuresiGecti(d, m9), false);
  assert.equal(M.hedefIlerlemesi(d, veri, "mehmed", m9), 1);
  d.gun = metindenGune("1406-01-01");
  assert.equal(hedefSuresiGecti(d, m9), true);
  const kayit = M.hedefDurumu(d, veri, "mehmed").find((x) => x.id === "m9");
  assert.deepEqual(
    [kayit.suresiGecti, kayit.etkin, kayit.sure, kayit.dal],
    [true, false, "1405-12-31", "tarihi"],
  );
  hedefleriDenetle(d, veri);
  assert.ok(!d.sehzadeler.mehmed.hedefler.m9, "süresi geçen hedef tamamlandı");
  // Süresi içinde tutan hedef tamamlanır ve ödülünü verir.
  const d2 = oyun("mehmed");
  d2.sehzadeler.mehmed.zaferler.isa = 1;
  const once = d2.sehzadeler.mehmed.mesruiyet.gazi;
  hedefleriDenetle(d2, veri);
  assert.ok(d2.sehzadeler.mehmed.hedefler.m9);
  assert.ok(d2.sehzadeler.mehmed.mesruiyet.gazi > once);
  // Tarih aralığı koşulu olan alt tarih hedefi (Süleyman 1411'i atlatır): aralıktan önce tutmaz, içinde tutar.
  const d3 = oyun("suleyman");
  assert.ok(M.hedefIlerlemesi(d3, veri, "suleyman", veri.hedef.s12) < 1);
  d3.gun = metindenGune("1411-03-01");
  assert.equal(M.hedefIlerlemesi(d3, veri, "suleyman", veri.hedef.s12), 1);
});
