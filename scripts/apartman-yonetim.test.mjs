// The Apartman year: rules, votes, three languages and every screen as markup.
import assert from "node:assert/strict";
import test from "node:test";

let lang = "tr";
globalThis.window = globalThis;
window.tlabI18n = { getLang: () => lang, localize: (tr, en) => en || tr, phrase: (value) => value };

const kok = new URL("../public/games/apartman/", import.meta.url);
const al = (ad) => import(new URL(ad, kok));
const M = await al("motor.js");
const E = await al("ekran.js");
const { BINALAR, blokAdlari, gazeteAdi, tabelaTemizle, tamAd } = await al("isimler.js");
const { KAT, KISILER, NEDEN } = await al("kisiler.js");
const { cozumler, FIYAT_KAT, KOD, SABLON, SOZLESME, TUR } = await al("cozumler.js");
const { HIKAYE_IZI, ISKELE_HAFTA, IZ_AD, cepheYeni, izDegerleri, izListesi, KARAR_IZI, YUVA } = await al("izler.js");
const { SAHNELER } = await al("tur.js");
const { MEVSIM_OLAY } = await al("mevsim.js");
const { SOHBET, SORULAR } = await al("grup.js");
const { HEDEFLER, karneYaz } = await al("karne.js");
const { CAY_SOHBETI } = await al("cay.js");
const { biliniyor, sezgi } = await al("oy.js");
const { MANSET, mansetMetni } = await al("gazete.js");
const { takvim, YIL_HAFTA } = await al("takvim.js");
const { EN_ZINCIR } = await al("zincir-en.js");
const { residentFlats } = await al("map3d.js");
const taban = await import(new URL("../next-wave.js", kok));
const { CHAINS } = await import(new URL("../next-wave/apartman-chains.js", kok));

const act = (s, is) => M.applyAction("apartman", s, is);
const kopya = (x) => JSON.parse(JSON.stringify(x));
const yeni = (ek = {}) => M.kur(M.create("apartman"), { tohum: 2026, bina: "Otuzbirler", ...ek });
const zarci = (x) => () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
const sinirsiz = (s) => { s.residents.forEach((r) => { r.trust = 92; }); s.finance.cash = 60000; };

/** A player who does a little of everything, so a run touches every system. */
function hafta(s, z) {
  const birini = (dizi) => dizi[Math.floor(z() * dizi.length)];
  const ev = s.activeEvent;
  if (ev && z() < 0.9) act(s, `event-choice:${ev.chainId}:${ev.nodeId}:${birini(ev.choices).id}`);
  if (s.apt.grupSoru && z() < 0.6) act(s, `grup:${s.apt.grupSoru.id}:${birini(SORULAR.find((q) => q.id === s.apt.grupSoru.id).c).id}`);
  if (!s.apt.hedef.length && s.apt.hedefAday.length > 1) act(s, `hedef:${s.apt.hedefAday[0].id},${s.apt.hedefAday[1].id}`);
  for (let n = 0; n < 5; n += 1) {
    const acik = M.acikMeseleler(s);
    const q = z();
    if (q < 0.3 && acik.length) act(s, `prepare:${birini(acik).id}`);
    else if (q < 0.75) act(s, `kapi:${birini(s.residents).id}:${birini(["cay", "cay", "oy", "soz", "borc"])}`);
    else {
      act(s, "tur:basla");
      for (const id of s.apt.tur?.ses || []) { act(s, `tur:bak:${id}`); act(s, `tur:sec:${id}:${birini(SAHNELER.find((x) => x.id === id).sec).id}`); }
      act(s, "tur:bitir");
    }
  }
  const acik = M.acikMeseleler(s).sort((a, b) => b.severity - a.severity);
  if (acik[0] && z() < 0.95) {
    act(s, `focus:${acik[0].id}`);
    act(s, "toplanti");
    act(s, `ikna:${birini(["rakam", "hatir", "soz", "sert", "dinle"])}:${birini(s.residents).id}`);
    const gecen = M.cozumler(acik[0]).filter((c) => c.id !== "wait" && M.yeter(s, c.id, acik[0]));
    act(s, `proposal:${z() < 0.06 ? "raise-dues" : (gecen.find((c) => M.oylama(s, c.id, acik[0]).kabul) || gecen[0] || { id: "wait" }).id}`);
  }
}
const sayilar = (x, yer = "s") => {
  if (typeof x === "number") assert.ok(Number.isFinite(x), `${yer} is ${x}`);
  else if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) sayilar(v, `${yer}.${k}`);
};

// ---- the signs over the door -----------------------------------------------------

test("the owner's signs hang exactly as written, next to the old one", () => {
  assert.deepEqual(BINALAR, ["Daramcık", "Otuzbirler", "Döllük", "Yaraklı", "Dalıyarak", "Domalan", "Yarakaltı", "Götaltı"]);
  for (const bina of BINALAR) {
    const s = yeni({ bina });
    assert.equal(s.apt.bina, bina);
    assert.ok(tamAd(bina).every((x) => x.includes(bina)));
    assert.ok(gazeteAdi(bina).every((x) => x.includes(bina)));
    for (const n of [2, 4, 10]) {
      const blok = blokAdlari(bina, n);
      assert.equal(blok.length, n);
      assert.equal(blok[0], bina, "the player's own building is block A");
      assert.equal(new Set(blok).size, n, "no two blocks share a sign");
    }
    assert.ok(blokAdlari(bina, 4).every((x) => BINALAR.includes(x)), "small estates only use the listed names");
  }
});

test("a custom sign is cleaned and never empty", () => {
  assert.equal(tabelaTemizle("  <b>Şen   Yuva</b> "), "bŞen Yuvab");
  assert.equal(tabelaTemizle("<<<>>>"), BINALAR[0]);
  assert.equal(tabelaTemizle("Ç".repeat(80)).length, 16);
  const s = yeni({ bina: "<img src=x onerror=1>" });
  // The only pictures on these screens are the neighbours' own portraits.
  assert.doesNotMatch((E.kunye(s) + E.grup(s)).replace(/<img src="\.\/gorsel\/yuz\/[bk]\/r\d+-[0-3]\.webp" alt="" width="120" height="134" decoding="\w+" draggable="false">/g, ""), /<img/);
});

// ---- rules -----------------------------------------------------------------------------

test("a building is new every time and the same for the same seed", () => {
  const kos = (tohum) => { const s = yeni({ tohum, blok: 4 }); const z = zarci(7); for (let i = 0; i < 12; i += 1) { hafta(s, z); act(s, "advance"); } return JSON.stringify(s); };
  assert.equal(kos(11), kos(11));
  assert.notEqual(kos(11), kos(12));
  assert.notDeepEqual(yeni({ tohum: 1 }).building.parts, yeni({ tohum: 2 }).building.parts);
});

test("the forecast on screen is the vote that follows", () => {
  let bakilan = 0;
  for (const tohum of [3, 14, 159]) {
    const s = yeni({ tohum });
    const z = zarci(tohum);
    for (let i = 0; i < 20 && !s.runSummary; i += 1) {
      for (const issue of M.acikMeseleler(s)) {
        for (const c of M.cozumler(issue)) {
          if (!M.yeter(s, c.id, issue)) continue;
          const once = M.oylama(s, c.id, issue);
          const d = kopya(s);
          act(d, `focus:${issue.id}`);
          act(d, `proposal:${c.id}`);
          assert.equal(d.lastMeeting.week, s.week);
          assert.deepEqual([d.lastMeeting.yes, d.lastMeeting.no, d.lastMeeting.accepted, d.lastMeeting.bedel], [once.evet, once.hayir, once.kabul, once.bedel]);
          assert.equal(once.kabul, once.evet > once.hayir, "a tie is a no");
          bakilan += 1;
        }
      }
      hafta(s, z);
      act(s, "advance");
    }
  }
  assert.ok(bakilan > 400, `only ${bakilan} votes compared`);
});

test("lowering the dues answers the matter in front of the meeting, or is a budget motion", () => {
  const kurgu = () => {
    const s = yeni();
    sinirsiz(s);
    s.issues.push({ id: "site-karsilastirma", type: "aidat", system: null, title: "Yandaki site aidatı daha düşük", status: "acik", severity: 2, parties: ["r4"], acildi: 1 });
    return s;
  };
  const a = kurgu();
  act(a, "focus:site-karsilastirma");
  const aidat = a.finance.dues;
  act(a, "proposal:lower-dues");
  assert.ok(a.lastMeeting.accepted);
  assert.equal(a.lastMeeting.issue, "site-karsilastirma");
  assert.equal(a.issues.find((i) => i.id === "site-karsilastirma").status, "kapali");
  assert.equal(a.finance.dues, aidat - 250);
  const b = kurgu();
  act(b, "focus:site-karsilastirma");
  act(b, "focus:");
  act(b, "proposal:lower-dues");
  assert.equal(b.lastMeeting.issue, null);
  assert.equal(b.lastMeeting.type, "aidat-krizi");
  assert.equal(b.issues.find((i) => i.id === "site-karsilastirma").status, "acik");
});

test("a week holds three evenings and one meeting, whatever is clicked", () => {
  const s = yeni();
  for (let i = 0; i < 9; i += 1) act(s, `kapi:r${i}:cay`);
  assert.equal(s.apt.aksam, 0);
  assert.equal(s.apt.istat.cay, 3);
  act(s, "tur:basla");
  assert.equal(s.apt.tur, null, "no evening left for the round");
  act(s, "prepare:i1");
  assert.deepEqual(s.flags.prepared || [], []);
  act(s, "focus:i5");
  act(s, "proposal:cheap-patch");
  const ilk = kopya(s.lastMeeting);
  act(s, "proposal:durable-maintenance");
  assert.deepEqual(s.lastMeeting, ilk);
  act(s, "advance");
  assert.equal(s.apt.aksam, 3);
  assert.equal(yeni({ neden: "emekli" }).apt.aksamMax, 4);
});

test("a file makes the job cheaper and wins over the number people", () => {
  const s = yeni();
  const m = M.acikMeseleler(s).find((i) => i.id === "i5");
  const once = M.fiyat(s, "durable-maintenance", m);
  const evet = M.oylama(s, "durable-maintenance", m).evet;
  act(s, "prepare:i5");
  const sonra = M.fiyat(s, "durable-maintenance", m);
  assert.ok(sonra < once * 0.88 && sonra > once * 0.82, `${once} → ${sonra}`);
  assert.ok(M.oylama(s, "durable-maintenance", m).evet >= evet);
});

test("only an accepted decision spends money or closes a matter", () => {
  const s = yeni();
  s.residents.forEach((r) => { r.trust = 5; });
  const kasa = s.finance.cash;
  const bina = kopya(s.building);
  act(s, "focus:i5");
  act(s, "proposal:durable-maintenance");
  assert.equal(s.lastMeeting.accepted, false);
  assert.equal(s.finance.cash, kasa);
  assert.deepEqual(s.building, bina);
  assert.equal(s.issues.find((i) => i.id === "i5").status, "acik");
  const t = yeni();
  sinirsiz(t);
  act(t, "focus:i5");
  const bedel = M.fiyat(t, "durable-maintenance", M.odakMesele(t));
  act(t, "proposal:durable-maintenance");
  assert.equal(t.lastMeeting.accepted, true);
  assert.equal(t.finance.cash, 60000 - bedel);
  assert.equal(t.issues.find((i) => i.id === "i5").status, "kapali");
});

test("a promise is remembered both ways", () => {
  const s = yeni();
  const kim = s.residents.find((r) => M.sozVerilir(s, r.id) && KISILER[r.id].soz.tur === "sistem").id;
  act(s, `kapi:${kim}:soz`);
  const x = s.apt.sozler[0];
  assert.equal(x.kim, kim);
  assert.equal(M.sozDurum(s, x), null);
  const tutan = kopya(s);
  M.parca(tutan, x.sistem).condition = 95;
  act(tutan, "advance");
  assert.equal(tutan.apt.istat.sozTuttu, 1);
  assert.equal(tutan.apt.sozler.length, 0);
  const bozan = kopya(s);
  for (let i = 0; i < 30 && bozan.apt.sozler.length && !bozan.runSummary; i += 1) { M.parca(bozan, x.sistem).condition = 40; act(bozan, "advance"); }
  assert.equal(bozan.apt.istat.sozBozdu, 1);
});

test("a rival with five signatures forces an extraordinary vote", () => {
  const s = yeni();
  s.week = 20;
  s.politics.electionDue = 24;
  s.residents.forEach((r) => { r.trust = 30; });
  s.apt.rakip = { kim: "r4", imza: s.residents.filter((r) => r.id !== "r4" && r.owner).slice(0, 5).map((r) => r.id), basladi: 14 };
  act(s, "advance");
  assert.ok(s.apt.olaganustu > s.week - 1, "the assembly is called");
  for (let i = 0; i < 4 && !s.runSummary; i += 1) act(s, "advance");
  assert.equal(s.runSummary?.neden, "devrildi");
  assert.equal(s.runSummary.result, "Yönetim değişti");
  assert.ok(s.apt.yilSon, "losing the chair still earns a report card");
});

test("a lost confidence vote leaves two weeks to recover", () => {
  const s = yeni();
  s.week = 12;
  s.residents.forEach((r) => { r.trust = 24; });
  s.building.parts.forEach((p) => { p.condition = 60; });
  act(s, "advance");
  assert.equal(s.apt.secimler.at(-1).kabul, false);
  assert.ok(s.apt.tekrar > s.week - 1);
  assert.equal(s.runSummary ?? null, null);
  const donen = kopya(s);
  for (let i = 0; i < 3; i += 1) { donen.residents.forEach((r) => { r.trust = 88; }); act(donen, "advance"); }
  assert.equal(donen.runSummary ?? null, null, "winning them back keeps the job");
  for (let i = 0; i < 3 && !s.runSummary; i += 1) { s.residents.forEach((r) => { r.trust = 20; }); act(s, "advance"); }
  assert.equal(s.runSummary?.neden, "secim");
});

test("emergency powers need a real fault, cost a fifth more and rest three weeks", () => {
  const s = yeni();
  const m = s.issues.find((i) => i.id === "i5");
  m.severity = 1;
  assert.equal(M.acilOlur(s, m), false);
  m.severity = 4;
  assert.equal(M.acilOlur(s, m), true);
  const kasa = s.finance.cash;
  const bedel = M.fiyat(s, "durable-maintenance", m);
  act(s, "acil:i5");
  assert.equal(m.status, "kapali");
  assert.ok(Math.abs(kasa - s.finance.cash - bedel * 1.2) <= 5);
  const b = s.issues.find((i) => i.system && i.status === "acik");
  if (b) { b.severity = 5; assert.equal(M.acilOlur(s, b), false); }
});

test("a whole year holds together in two, four and ten blocks", () => {
  const sonlar = new Set();
  let karne = 0;
  for (const blok of [2, 4, 10]) {
    for (const tohum of [5, 77, 901, 4242]) {
      const s = yeni({ tohum, blok, neden: ["kura", "kavga", "emekli"][tohum % 3] });
      const z = zarci(tohum * 7 + blok);
      for (let i = 0; i < 100 && !s.runSummary; i += 1) {
        hafta(s, z);
        act(s, "advance");
        assert.equal(s.apt.rapor.hafta, s.week - 1);
        assert.ok(MANSET[s.apt.rapor.manset.id] || s.apt.rapor.manset.id.startsWith("zincir:"), s.apt.rapor.manset.id);
        for (const l of ["tr", "en", "pl"]) { lang = l; for (const x of mansetMetni(s.apt.kapaklar.at(-1), E.ad)) { const t = Array.isArray(x) ? x : [x]; for (const y of t) assert.doesNotMatch(String(y), /\{\w+\}|undefined/); } }
        lang = "tr";
        act(s, "rapor:kapat");
        if (s.apt.yilSon && !s.apt.yilSon.goruldu) { karne += 1; act(s, "yil:devam"); }
      }
      sayilar(s);
      assert.ok(JSON.stringify(s).length < 160000, "the save stays small");
      assert.deepEqual(M.normalize("apartman", kopya(s)), kopya(s), "reading a save changes nothing");
      assert.ok(s.issues.length < 40 && s.apt.kapaklar.length <= 50);
      sonlar.add(s.runSummary?.neden || "sürüyor");
    }
  }
  assert.ok(karne >= 6, `${karne} report cards`);
  assert.ok(sonlar.size >= 2, [...sonlar].join());
});

test("saves written by the earlier rules open, continue and can end", () => {
  const eski = taban.create("apartman");
  for (let i = 0; i < 9; i += 1) { taban.applyAction("apartman", eski, "proposal:cheap-patch"); taban.applyAction("apartman", eski, "advance"); }
  assert.equal(eski.apt, undefined);
  const s = M.normalize("apartman", kopya(eski));
  assert.equal(s.week, eski.week);
  assert.equal(s.finance.cash, eski.finance.cash);
  assert.deepEqual(s.building.parts, eski.building.parts);
  assert.equal(s.apt.bina, "Daramcık", "old saves keep the building they were played in");
  assert.deepEqual(M.normalize("apartman", kopya(s)), s);
  for (let i = 0; i < 70 && !s.runSummary; i += 1) act(s, "advance");
  assert.ok(s.runSummary, "an idle manager is replaced in the end");
  assert.equal(M.normalize("apartman", {}), null, "a broken save is refused, not guessed at");
});

test("unknown or stale commands leave the save alone", () => {
  const s = yeni();
  const once = JSON.stringify(s);
  for (const is of ["", "yok", "kapi:r99:cay", "kapi:r1:uc", "focus:yok", "prepare:yok", "tur:bak:yok", "ikna:yok:r1", "ikna:rakam:r99", "proposal:yok", "acil:yok", "grup:yok:a", "event-choice:a:b:c", "hedef:yok,yok"]) act(s, is);
  assert.equal(JSON.stringify(s).replace(/"focusIssue":null,?/, ""), once.replace(/"focusIssue":null,?/, ""));
});

// ---- content -------------------------------------------------------------------------------

test("every new line exists in Turkish, English and Polish", async () => {
  const gorulen = new Set();
  let sayi = 0;
  const kod = /^[a-z0-9-]{1,14}$/;
  const bak = (t, yer) => {
    sayi += 1;
    assert.ok(t.every((x) => x.trim()), `${yer}: empty`);
    const yer3 = t.map((x) => (x.match(/\{\w+\}/g) || []).sort().join());
    assert.ok(yer3[0] === yer3[1] && yer3[1] === yer3[2], `${yer}: placeholders ${yer3}`);
    if (t[0].length > 14) assert.ok(t[0] !== t[1] && t[1] !== t[2], `${yer}: untranslated ${t[0]}`);
    assert.doesNotMatch(t[1], /ğ|İ|(?<![’'\p{L}])(ve|bir|için|değil)(?![’'\p{L}])/u, `${yer}: Turkish in English`);
    assert.doesNotMatch(t[2], /ğ|İ|(?<![’'\p{L}])(ve|bir|için|değil|the|and)(?![’'\p{L}])/u, `${yer}: other language in Polish`);
  };
  const gez = (x, yer) => {
    if (!x || typeof x !== "object" || gorulen.has(x)) return;
    gorulen.add(x);
    if (Array.isArray(x) && x.every((y) => typeof y === "string")) {
      if (x.length === 3 && !x.some((y) => /^r\d+$/.test(y)) && x.some((y) => /[^a-z0-9-]/.test(y))) return bak(x, yer);
      if (x.length === 4 && kod.test(x[0]) && x.some((y) => / /.test(y))) return bak(x.slice(1), yer);
      assert.ok(!x.some((y) => / /.test(y)), `${yer}: ${x.length} languages`);
    }
    for (const [k, v] of Object.entries(x)) gez(v, `${yer}.${k}`);
  };
  for (const ad of ["kisiler", "cay", "cozumler", "tur", "mevsim", "grup", "gazete", "karne", "takvim", "isimler", "izler", "ekran"]) {
    for (const [k, v] of Object.entries(await al(`${ad}.js`))) gez(v, `${ad}.${k}`);
  }
  assert.ok(sayi > 1300, `${sayi} lines`);
});

test("the ninety-five doorstep stories are mirrored in English, choice by choice", () => {
  let dugum = 0;
  for (const c of CHAINS) {
    for (const n of c.stages) {
      dugum += 1;
      const e = EN_ZINCIR[n.id];
      assert.ok(e?.title && e.body, n.id);
      for (const x of n.choices) assert.ok(e.c?.[x.id], `${n.id}.${x.id}`);
      if (n.lateBody) assert.ok(e.lateBody || e.body);
    }
  }
  assert.equal(dugum, Object.keys(EN_ZINCIR).length);
});

test("answers, sounds, threads and homework point at things that exist", () => {
  for (const [id, x] of Object.entries(M.KATALOG)) {
    const c = M.cozumler({ id, ...x });
    assert.ok(c.length >= 3, `${id}: ${c.length} answers`);
    assert.ok(c.every((y) => TUR[y.id]), id);
    assert.ok((x.parties || []).every((p) => KISILER[p]), id);
  }
  for (const x of SAHNELER) { assert.ok(E.YER_AD[x.yer], x.id); assert.ok(x.sec.length >= 2, x.id); }
  for (const list of [SAHNELER, MEVSIM_OLAY, SOHBET, SORULAR, HEDEFLER]) assert.equal(new Set(list.map((x) => x.id)).size, list.length);
  for (const x of SOHBET) for (const [kim] of x.m) assert.ok(KISILER[kim], `${x.id}: ${kim}`);
  for (const v of Object.values(NEDEN)) assert.ok(v.length >= 1);
});

test("doorbells and the 3D facade agree on who lives on which floor", () => {
  const ev = residentFlats(yeni().residents);
  const kat = Object.fromEntries((Array.isArray(ev) ? ev : Object.values(ev)).filter((f) => f.id || f.residentId).map((f) => [f.residentId || f.id, f.floor]));
  for (const [id, f] of Object.entries(kat)) if (KAT[id] != null) assert.equal(f, KAT[id], id);
  assert.ok(Object.keys(kat).length >= 14);
});

// ---- screens ---------------------------------------------------------------------------------

test("every screen draws in every language without holes", () => {
  const uis = () => ({ ekran: null, taslak: null, koltuk: null, butce: false, hepsi: true, hedef: [], turSon: null });
  const temiz = (html, yer) => {
    assert.doesNotMatch(html, /undefined|NaN|\[object|>null<|\{[a-z]\}/, `${lang} ${yer}: ${(html.match(/.{40}(undefined|NaN|\[object|>null<|\{[a-z]\}).{30}/) || [""])[0]}`);
  };
  for (const [tohum, blok, bina] of [[21, 2, "Dalıyarak"], [5, 4, "Yaraklı"], [77, 10, "ÇĞİÖŞÜ ÇĞİÖŞÜ Ğİ"]]) {
    const s = yeni({ tohum, blok, bina, ad: "Ş".repeat(18) });
    const z = zarci(tohum);
    for (let i = 0; i < 52 && !s.runSummary; i += 1) {
      if (i % 5 === 0 || s.activeEvent?.chainId === "mevsim") {
        for (lang of ["tr", "en", "pl"]) {
          const ui = uis();
          const acik = M.acikMeseleler(s);
          temiz(E.kunye(s), "header");
          temiz(E.masa(s, ui, acik, acik), "board");
          temiz(E.kapilar(s), "doors");
          temiz(E.defter(s), "ledger");
          temiz(E.grup(s), "chat");
          for (const id of ["r0", "r4", "r14", "r15"]) temiz(E.kapiEkrani(s, id, ui, null), `door ${id}`);
          temiz(E.toplantiEkrani(s, { ...ui, koltuk: "r4" }), "meeting");
          temiz(E.toplantiEkrani(s, { ...ui, butce: true }), "budget");
        }
        lang = "tr";
      }
      hafta(s, z);
      for (lang of ["tr", "en", "pl"]) temiz(E.toplantiEkrani(s, uis()), "result");
      lang = "tr";
      act(s, "advance");
      for (lang of ["tr", "en", "pl"]) temiz(E.raporEkrani(s), "newspaper");
      lang = "tr";
      act(s, "rapor:kapat");
      if (s.apt.yilSon && !s.apt.yilSon.goruldu) {
        for (lang of ["tr", "en", "pl"]) temiz(E.karneEkrani(s), "report card");
        lang = "tr";
        act(s, "yil:devam");
      }
    }
  }
});

test("marks: what an accepted answer puts up stays on the estate", () => {
  assert.equal(YUVA.length, 16);
  for (const [k, iz] of Object.entries(KARAR_IZI)) {
    const [sablon, tur] = k.split(":");
    assert.ok(SABLON[sablon] && cozumler({ id: sablon }).some((c) => c.id === tur), k);
    assert.ok(YUVA.includes(iz) && IZ_AD[iz], iz);
  }
  for (const [k, iz] of Object.entries(HIKAYE_IZI)) {
    const [adim, secim] = k.split(":");
    const x = CHAINS.flatMap((c) => c.stages).find((n) => n.id === adim)?.choices || MEVSIM_OLAY.find((o) => o.id === adim)?.sec;
    assert.ok(x?.some((c) => c.id === secim), k);
    assert.ok(YUVA.includes(iz) && IZ_AD[iz], iz);
  }
  const kur = (id, guven) => {
    const s = yeni();
    sinirsiz(s);
    s.residents.forEach((r) => { r.trust = guven; });
    s.issues.push({ id, type: "ortak", system: null, title: id, status: "acik", severity: 3, parties: [], acildi: 1 });
    act(s, `focus:${id}`);
    return s;
  };
  const a = kur("hayvan", 97);
  act(a, "proposal:spend");
  assert.ok(a.lastMeeting.accepted);
  assert.deepEqual(a.apt.iz, { kedievi: 1 });
  assert.equal(a.lastMeeting.etki.iz, "kedievi");
  assert.equal(izDegerleri(a)[YUVA.indexOf("kedievi")], 1);
  const b = kur("hayvan", 5);
  act(b, "proposal:spend");
  assert.equal(b.lastMeeting.accepted, false);
  assert.deepEqual(b.apt.iz, {});
  // The scaffold comes down; what is left is a clean front.
  const c = kur("dis-cephe", 97);
  act(c, "proposal:durable-maintenance");
  assert.ok(c.lastMeeting.accepted);
  assert.equal(izDegerleri(c)[0], 1);
  assert.equal(cepheYeni(c), false);
  c.week += ISKELE_HAFTA;
  assert.equal(izDegerleri(c)[0], 0);
  assert.equal(cepheYeni(c), true);
  assert.equal(izListesi(c)[0].ad[1], "A renewed façade");
  // Older saves have no marks and still draw.
  const d = kopya(yeni());
  delete d.apt.iz;
  assert.deepEqual(M.normalize("apartman", d).apt.iz, {});
  for (let w = 1; w < 60; w += 1) assert.ok(izDegerleri({ ...c, week: w }).every((x) => Number.isFinite(x) && x >= 0 && x <= 1));
});

test("the older stories open in their own time, the redevelopment ones included", () => {
  const sandik = ["su-kolon-3", "su-kolon-4", "gurultu-4-3", "gurultu-4-4", "aidat-leyla-3", "aidat-liste-3", "guven-3", "kamera-3"];
  const soguk = ["yakit-1", "yakit-2", "yakit-4"];
  const gorulen = new Set();
  for (let k = 0; k < 24; k += 1) {
    const s = yeni({ tohum: 900 + k * 37 });
    const z = zarci(k + 3);
    for (let i = 0; i < 44 && !s.runSummary; i += 1) {
      const e = s.activeEvent;
      if (e && e.chainId !== "mevsim") {
        gorulen.add(e.nodeId);
        if (sandik.includes(e.nodeId)) assert.ok(M.secimHaftasi(s) - s.week <= 4, `${e.nodeId} in week ${s.week}`);
        if (soguk.includes(e.nodeId)) assert.ok(takvim(s.week).ay <= 5, `${e.nodeId} in week ${s.week}`);
      }
      s.residents.forEach((r) => { r.trust = Math.max(r.trust, 58); });
      s.finance.cash = Math.max(s.finance.cash, 9000);
      hafta(s, z);
      act(s, "advance");
      act(s, "rapor:kapat");
    }
  }
  // Until this version the estate's label hid the phase these two chains wait for.
  assert.ok(gorulen.has("donusum-1") && gorulen.has("muteahhit-1"), [...gorulen].join(" "));
  assert.ok(gorulen.size > 60, String(gorulen.size));
});

test("the calendar starts in October and turns over after forty-eight weeks", () => {
  assert.equal(takvim(1).yil, 1);
  assert.equal(takvim(YIL_HAFTA).yil, 1);
  assert.equal(takvim(YIL_HAFTA + 1).yil, 2);
  assert.equal(takvim(YIL_HAFTA + 1).ay, takvim(1).ay);
});

test("tea is told in chapters: six each, in order, never the same one twice", () => {
  const s = yeni();
  assert.deepEqual(Object.keys(CAY_SOHBETI).sort(), s.residents.map((r) => r.id).sort());
  for (const [id, liste] of Object.entries(CAY_SOHBETI)) {
    assert.equal(liste.length, 6, id);
    for (const satir of liste) assert.ok(satir.length === 3 && satir.every((x) => typeof x === "string" && x.length > 12 && x.length < 230), `${id}: ${satir[0]}`);
  }
  const sinir = yeni({ tohum: 77 });
  const duyulan = [];
  for (let n = 0; n < 8; n += 1) {
    sinir.week = 1 + n * 2;
    sinir.apt.aksam = 3;
    act(sinir, "kapi:r7:cay");
    duyulan.push(sinir.apt.sonKapi.b);
    sinir.apt.aksam = 3;
    act(sinir, "kapi:r7:cay"); // a second glass the same week is one too many and tells nothing
    assert.equal(sinir.apt.sonKapi.is, "cay-");
  }
  assert.deepEqual(duyulan, [0, 1, 2, 3, 4, 5, undefined, undefined]);
  // A save from before the stories simply starts at the first one.
  const eski = kopya(yeni());
  delete eski.apt.sohbet;
  act(eski, "kapi:r0:cay");
  assert.equal(eski.apt.sonKapi.b, 0);
});

test("the guess on the ballot bar knows when people are tired of an answer", () => {
  const s = yeni();
  sinirsiz(s);
  s.residents.forEach((r) => { r.trust = 60; });
  const issue = M.acikMeseleler(s)[0];
  const tur = cozumler(issue)[0].id;
  const tahmin = () => s.residents.filter((r) => !biliniyor(s, r, issue)).reduce((n, r) => n + sezgi(s, r, tur, issue), 0);
  const once = tahmin();
  s.flags.proposalCounts = { [tur]: 7 };
  assert.ok(tahmin() < once - 4, `${once} -> ${tahmin()}`);
  assert.ok(E.toplantiEkrani(s, { ekran: "toplanti", koltuk: null, taslak: tur, butce: false }).includes('class="uyar"'));
});

test("small talk is not repeated within a year and a story gets a fresh headline first", () => {
  const s = yeni({ tohum: 4242 });
  const z = zarci(5);
  const laf = new Set(SOHBET.filter((x) => !x.w && !x.sart && !x.ozel).map((x) => x.id));
  const gorulen = [];
  const basliklar = {};
  for (let i = 0; i < 46 && !s.runSummary; i += 1) {
    s.residents.forEach((r) => { r.trust = Math.max(r.trust, 62); });
    s.finance.cash = Math.max(s.finance.cash, 9000);
    hafta(s, z);
    act(s, "advance");
    gorulen.push(...s.apt.grup.filter((x) => x.w === s.week && laf.has(x.id)).map((x) => x.id));
    const m = s.apt.rapor.manset;
    (basliklar[m.id] ||= []).push(m.v);
  }
  assert.ok(gorulen.length > 20);
  assert.equal(new Set(gorulen).size, gorulen.length, "the same small talk twice in a year");
  for (const [id, liste] of Object.entries(basliklar)) assert.equal(new Set(liste.slice(0, MANSET[id].length)).size, Math.min(liste.length, MANSET[id].length), id);
});

test("a second year is marked on its own work", () => {
  const s = yeni();
  Object.assign(s.apt.istat, { cay: 40, tur: 20, toplanti: 45, kabul: 44 });
  s.week = 49;
  s.apt.yilSon = { goruldu: false };
  act(s, "yil:devam");
  s.apt.istat.cay += 7;
  s.week = 97;
  const k = karneYaz(s, true);
  assert.deepEqual([k.istat.cay, k.istat.tur, k.hafta], [7, 0, 48]);
});

test("money: the figures are those of 2026 and agree with each other", () => {
  const s = yeni();
  const tl = (n) => n * 10;
  // İstanbul's average dues were ₺6,629 a month; a cabin with eight stops costs ₺3,500 + VAT a month to look after.
  const aylik = tl(M.pay(s)) * 4;
  assert.ok(aylik > 5500 && aylik < 8000, `dues of ${aylik}`);
  assert.ok(Math.abs(tl(SOZLESME.asansor.hafta) * 4 - 4200) < 200);
  // Forty-eight weeks bring the thirty per cent a year brought (CPI, November 2026: 30.08 %).
  const once = M.endeks(s);
  s.week = 48;
  assert.ok(Math.abs(M.endeks(s) / once - 1.3) < 0.001);
  s.week = 1;
  const fiyat = (id, tur) => tl(M.fiyat(s, tur, { id, severity: 2 }));
  assert.ok(fiyat("cati-gunes", "durable-maintenance") >= 90000 && fiyat("cati-gunes", "durable-maintenance") <= 130000, "three kilowatts of panels");
  assert.equal(fiyat("guvenlik-kapi", "cheap-patch"), 0, "one turn of a screwdriver is free");
  assert.ok(fiyat("cati-akar", "cheap-patch") < 3000, "a tarp and two stones");
  // Doing it properly always costs more than patching it, and every listed answer exists.
  for (const [id, kat] of Object.entries(FIYAT_KAT)) {
    const var_ = cozumler({ id }).map((c) => c.id);
    for (const kod of Object.keys(kat)) assert.ok(var_.includes(KOD[kod]), `${id}: ${kod}`);
    if (var_.includes("cheap-patch") && var_.includes("durable-maintenance")) assert.ok(fiyat(id, "durable-maintenance") > fiyat(id, "cheap-patch"), id);
  }
  // A household owes the same in every estate: what it is asked to pay, week after week.
  for (const blok of [2, 4, 10]) {
    const b = M.kur(M.create("apartman"), { tohum: 5, blok });
    assert.ok(Math.abs(tl(M.daire(b, M.pay(b))) * 4 - aylik) <= 80, `${blok} blocks`);
  }
});
