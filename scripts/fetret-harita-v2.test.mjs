// FETRET harita sürüm 2 (veri/harita-v2.json) testleri: oyunun bağlı olduğu alanlar eski haritayla aynı, il ve saray
// komşuluğu geometriden yeniden hesaplanınca oyun verisiyle birebir, boğaz ve deniz yolu uçları doğru bölgelere değiyor,
// şehir noktaları kendi ilinin içinde, boyut bütçesi tutuyor. Komşuluk denetiminin bozulmayı yakaladığı da bozma
// (mutasyon) testleriyle kanıtlanır. Geometri scripts/fetret-harita-v2-uret.py ile üretilir.
// Dayanak: docs/fetret/BRIEF.md §11.4 (harita verisi sıkıştırılmış < 300 KB); veri/oyun_verisi.json (komsuluk, saraylar).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const KOK = fileURLToPath(new URL("..", import.meta.url));
const VERI = join(KOK, "public/games/fetret/veri");
const oku = (ad) => JSON.parse(readFileSync(join(VERI, ad), "utf8"));
const ESKI = oku("harita.json");
const YENI = oku("harita-v2.json");
const OYUN = oku("oyun_verisi.json");

/**
 * Sürüm 2 yolunu halkalara çözer. Biçim: "M x y l dx dy dx dy ... z" (göreli, bir ondalık). Koordinatlar onda birlik
 * tamsayıya çevrilerek toplanır; böylece iki bölgenin ortak sınırı iki yolda da aynı köşelere çözülür.
 */
export function yolCoz(yol) {
  const halkalar = [];
  let halka = null;
  let komut = null;
  let x = 0;
  let y = 0;
  const parca = yol.match(/[MmLlZz]|-?\d+(?:\.\d+)?/g) || [];
  for (let i = 0; i < parca.length; ) {
    const t = parca[i];
    if (/^[MmLlZz]$/.test(t)) {
      if (t === "z" || t === "Z") {
        if (!halka) throw new Error("z komutu açık halka olmadan");
        halkalar.push(halka);
        halka = null;
        komut = null;
      } else {
        if (t === "M" || t === "m") {
          if (halka) throw new Error("halka z ile kapanmadan yeni M başladı");
          halka = [];
        } else if (!halka) throw new Error(`${t} komutu M olmadan`);
        komut = t;
      }
      i++;
      continue;
    }
    if (!komut) throw new Error("komutsuz sayı");
    if (parca[i + 1] === undefined || /^[MmLlZz]$/.test(parca[i + 1])) throw new Error("eksik koordinat");
    const a = Math.round(Number(t) * 10);
    const b = Math.round(Number(parca[i + 1]) * 10);
    i += 2;
    if (komut === "M" || komut === "L") [x, y] = [a, b];
    else [x, y] = [x + a, y + b];
    if (komut === "M") komut = "L";
    if (komut === "m") komut = "l";
    halka.push([x, y]);
  }
  if (halka) throw new Error("yol z ile kapanmıyor");
  return halkalar;
}

/** Bölgeler (kimlik → yol) arasında ortak sınır uzunlukları (harita birimi). Anahtar: "a~b", kimlikler sıralı. */
export function ortakSinirlar(bolgeler) {
  const kenarlar = new Map();
  for (const [kimlik, yol] of Object.entries(bolgeler)) {
    for (const halka of yolCoz(yol)) {
      for (let i = 0; i < halka.length; i++) {
        const p = halka[i];
        const q = halka[(i + 1) % halka.length];
        if (p[0] === q[0] && p[1] === q[1]) continue;
        const anahtar = p[0] < q[0] || (p[0] === q[0] && p[1] < q[1]) ? `${p}|${q}` : `${q}|${p}`;
        let k = kenarlar.get(anahtar);
        if (!k) kenarlar.set(anahtar, (k = { sahipler: new Set(), boy: Math.hypot(p[0] - q[0], p[1] - q[1]) / 10 }));
        k.sahipler.add(kimlik);
      }
    }
  }
  const ciftler = new Map();
  for (const { sahipler, boy } of kenarlar.values()) {
    const s = [...sahipler].sort();
    for (let i = 0; i < s.length; i++)
      for (let j = i + 1; j < s.length; j++) ciftler.set(`${s[i]}~${s[j]}`, (ciftler.get(`${s[i]}~${s[j]}`) || 0) + boy);
  }
  return ciftler;
}

/** Geometriden çıkan komşuluğu oyun verisiyle karşılaştırır; fark yoksa boş listeler döner. */
export function komsulukFarki(harita, oyun) {
  const bolgeler = {};
  for (const [k, v] of Object.entries(harita.iller)) bolgeler[k] = v.yol;
  for (const [k, v] of Object.entries(harita.ulkeler)) bolgeler[`ulke:${k}`] = v.yol;
  const ortak = ortakSinirlar(bolgeler);
  const iller = new Set(Object.keys(harita.iller));
  const geo = [...ortak.keys()].filter((c) => c.split("~").every((x) => iller.has(x)));
  const bek = oyun.komsuluk.map((c) => [...c].sort().join("~"));
  const fark = { fazla: geo.filter((c) => !bek.includes(c)).sort(), eksik: bek.filter((c) => !geo.includes(c)).sort(), saray: [] };
  for (const [saray, s] of Object.entries(oyun.saraylar)) {
    const anahtar = `ulke:${saray}`;
    const geoK = [...ortak.keys()]
      .map((c) => c.split("~"))
      .filter((c) => c.includes(anahtar))
      .map((c) => c.find((x) => x !== anahtar))
      .filter((x) => iller.has(x))
      .sort();
    const bekK = (s.komsu || []).filter((x) => !(s.denizle || []).includes(x)).sort();
    if (JSON.stringify(geoK) !== JSON.stringify(bekK)) fark.saray.push(`${saray}: harita ${geoK.join(",") || "-"}, oyun ${bekK.join(",") || "-"}`);
  }
  return fark;
}

// Yalnız bunlar geometridir ve yenilenebilir; eski dosyadaki öteki her alan sürüm 2'de aynen durmalıdır.
const GEOMETRI = [/^(iller|ulkeler)\.[^.]+\.yol$/, /^(adalar|nehirler)\.\d+\.yol$/, /^(bogazlar|denizYollari)\.\d+\.cizgi$/];

/** Eski haritanın geometri dışındaki her yaprağını yenisinde arar; farklı ya da eksik olan yolları döndürür. */
export function alanFarki(eski, yeni, yol = "") {
  if (GEOMETRI.some((r) => r.test(yol))) return [];
  if (eski === null || typeof eski !== "object") return Object.is(eski, yeni) ? [] : [yol];
  if (yeni === null || typeof yeni !== "object" || Array.isArray(eski) !== Array.isArray(yeni)) return [yol];
  if (Array.isArray(eski) && eski.length !== yeni.length) return [`${yol} (uzunluk ${eski.length} → ${yeni.length})`];
  return Object.keys(eski).flatMap((k) => alanFarki(eski[k], yeni[k], yol ? `${yol}.${k}` : k));
}

const kopya = (x) => JSON.parse(JSON.stringify(x));

/** Nokta çokgenin (çift-tek kuralı) içinde mi; koordinatlar harita biriminde. */
function icinde([px, py], halkalar) {
  let ic = false;
  for (const h of halkalar) {
    for (let i = 0, j = h.length - 1; i < h.length; j = i++) {
      const [xi, yi] = [h[i][0] / 10, h[i][1] / 10];
      const [xj, yj] = [h[j][0] / 10, h[j][1] / 10];
      if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) ic = !ic;
    }
  }
  return ic;
}

/** Noktanın çokgen sınırına uzaklığı (içerideyse 0). */
function uzaklik(p, halkalar) {
  if (icinde(p, halkalar)) return 0;
  let en = Infinity;
  for (const h of halkalar) {
    for (let i = 0; i < h.length; i++) {
      const [ax, ay] = [h[i][0] / 10, h[i][1] / 10];
      const [bx, by] = [h[(i + 1) % h.length][0] / 10, h[(i + 1) % h.length][1] / 10];
      const l2 = (bx - ax) ** 2 + (by - ay) ** 2;
      const t = l2 ? Math.max(0, Math.min(1, ((p[0] - ax) * (bx - ax) + (p[1] - ay) * (by - ay)) / l2)) : 0;
      en = Math.min(en, Math.hypot(p[0] - (ax + t * (bx - ax)), p[1] - (ay + t * (by - ay))));
    }
  }
  return en;
}

test("kimlikler: il ve ülke kimlikleri ve sırası eski haritayla aynı", () => {
  assert.deepEqual(Object.keys(YENI.iller), Object.keys(ESKI.iller));
  assert.deepEqual(Object.keys(YENI.ulkeler), Object.keys(ESKI.ulkeler));
  for (const g of ["adalar", "denizler", "nehirler", "bogazlar", "denizYollari"])
    assert.deepEqual(
      YENI[g].map((x) => x.ad),
      ESKI[g].map((x) => x.ad),
      g,
    );
});

test("alanlar: eski haritanın geometri dışındaki her alanı (ad, tür, etiket, şehir, boğaz uçları...) aynen duruyor", () => {
  assert.deepEqual(alanFarki(ESKI, YENI), []);
});

test("alanlar: denetim bir değişikliği yakalar (bozma testi)", () => {
  const b1 = kopya(YENI);
  b1.iller.edirne.etiket = [b1.iller.edirne.etiket[0] + 1, b1.iller.edirne.etiket[1]];
  assert.deepEqual(alanFarki(ESKI, b1), ["iller.edirne.etiket.0"]);
  const b2 = kopya(YENI);
  b2.bogazlar[0].uclar = ["gelibolu", "bursa"];
  assert.deepEqual(alanFarki(ESKI, b2), ["bogazlar.0.uclar.1"]);
  const b3 = kopya(YENI);
  delete b3.ulkeler.bizans.sehir;
  assert.ok(alanFarki(ESKI, b3).length > 0);
});

test("yollar: her il, ülke ve ada yolu çözülür; halkalar en az üç köşeli ve çerçevenin içinde", () => {
  const [gx, gy, gw, gh] = YENI.gorunum;
  const hepsi = [
    ...Object.entries(YENI.iller).map(([k, v]) => [`il ${k}`, v.yol]),
    ...Object.entries(YENI.ulkeler).map(([k, v]) => [`ülke ${k}`, v.yol]),
    ...YENI.adalar.map((a) => [`ada ${a.ad}`, a.yol]),
  ];
  for (const [ad, yol] of hepsi) {
    const halkalar = yolCoz(yol);
    assert.ok(halkalar.length > 0, `${ad}: boş`);
    for (const h of halkalar) {
      assert.ok(h.length >= 3, `${ad}: ${h.length} köşeli halka`);
      for (const [x, y] of h) assert.ok(x >= (gx - 40) * 10 && x <= (gx + gw + 40) * 10 && y >= (gy - 40) * 10 && y <= (gy + gh + 40) * 10, `${ad}: çerçeve dışı ${x / 10},${y / 10}`);
    }
  }
});

test("komşuluk: il-il ve saray-il komşuluğu geometriden yeniden hesaplanınca oyun verisiyle birebir", () => {
  assert.deepEqual(komsulukFarki(YENI, OYUN), { fazla: [], eksik: [], saray: [] });
});

test("komşuluk: denetim bozulmayı yakalar (bozma testleri)", () => {
  // 1) Bir ili uzağa taşı: komşulukları kaybolur.
  const b1 = kopya(YENI);
  b1.iller.edirne.yol = "M10 10l5 0 0 5 -5 0z";
  const f1 = komsulukFarki(b1, OYUN);
  assert.ok(f1.eksik.includes("edirne~gelibolu") && f1.eksik.includes("edirne~filibe"), JSON.stringify(f1));
  assert.ok(f1.saray.some((s) => s.startsWith("bizans")), "Bizans'ın Edirne komşuluğu da kaybolmalı");
  // 2) Gelibolu'ya Karesi'nin çokgenini ekle: boğazın karşısıyla sahte kara komşuluğu doğar.
  const b2 = kopya(YENI);
  b2.iller.gelibolu.yol += b2.iller.karesi.yol;
  const f2 = komsulukFarki(b2, OYUN);
  assert.ok(f2.fazla.includes("bursa~gelibolu"), JSON.stringify(f2));
  // 3) Oyun verisinden bir komşuluk sil: haritada fazla kalır.
  const o3 = kopya(OYUN);
  o3.komsuluk = o3.komsuluk.filter(([a, b]) => !(a === "edirne" && b === "gelibolu"));
  assert.deepEqual(komsulukFarki(YENI, o3).fazla, ["edirne~gelibolu"]);
});

test("komşuluk: boğaz kıyıları (Gelibolu-Karesi, Edirne-Kocaeli) arasında kara teması yok", () => {
  const ortak = ortakSinirlar(Object.fromEntries(Object.entries(YENI.iller).map(([k, v]) => [k, v.yol])));
  for (const b of OYUN.bogazlar) assert.equal(ortak.get([...b.uclar].sort().join("~")) || 0, 0, `${b.ad} karadan geçilebiliyor`);
});

test("boğaz ve deniz yolları: her çizginin iki ucu kendi bölgelerine değer", () => {
  const bolge = (k) => yolCoz((YENI.iller[k] || YENI.ulkeler[k]).yol);
  for (const g of ["bogazlar", "denizYollari"]) {
    for (const x of YENI[g]) {
      const [p, q] = [x.cizgi[0], x.cizgi[x.cizgi.length - 1]];
      const [a, b] = x.uclar.map(bolge);
      const duz = Math.max(uzaklik(p, a), uzaklik(q, b));
      const ters = Math.max(uzaklik(p, b), uzaklik(q, a));
      assert.ok(Math.min(duz, ters) <= 3, `${x.ad}: uçlar bölgelerine ${Math.min(duz, ters).toFixed(1)} birim uzak`);
    }
  }
  assert.deepEqual(
    YENI.bogazlar.map((b) => [b.ad, [...b.uclar].sort()]),
    OYUN.bogazlar.map((b) => [b.ad, [...b.uclar].sort()]),
  );
});

test("şehirler: her il şehri kendi ilinin, İstanbul Bizans'ın içinde", () => {
  for (const [k, il] of Object.entries(YENI.iller)) assert.ok(icinde(il.sehir.nokta, yolCoz(il.yol)), `${k}: ${il.sehir.ad} ilin dışında`);
  for (const [k, u] of Object.entries(YENI.ulkeler)) if (u.sehir) assert.ok(icinde(u.sehir.nokta, yolCoz(u.yol)), `${k}: ${u.sehir.ad} dışında`);
});

test("sınır parçaları: her parça iki gerçek bölge arasında ve ortak sınırla aynı çiftleri kapsar", () => {
  const bolgeler = new Set([...Object.keys(YENI.iller), ...Object.keys(YENI.ulkeler)]);
  for (const s of YENI.sinirlar) {
    assert.ok(bolgeler.has(s.a) && bolgeler.has(s.b) && s.a !== s.b, `${s.a}-${s.b}`);
    assert.ok(s.boy >= 2 && typeof s.yol === "string" && s.yol.startsWith("M"), `${s.a}-${s.b}`);
  }
  const ortak = ortakSinirlar(Object.fromEntries([...Object.entries(YENI.iller), ...Object.entries(YENI.ulkeler)].map(([k, v]) => [k, v.yol])));
  const geo = [...ortak.keys()].sort();
  const cizilen = [...new Set(YENI.sinirlar.map((s) => [s.a, s.b].sort().join("~")))].sort();
  assert.deepEqual(cizilen, geo);
});

test("boyut: sıkıştırılmış harita verisi < 300 KB (BRIEF §11.4)", () => {
  const ham = readFileSync(join(VERI, "harita-v2.json"));
  assert.ok(gzipSync(ham, { level: 9 }).length < 300_000, `${gzipSync(ham).length} bayt`);
});
