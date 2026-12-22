// FETRET tuval haritası (sürüm 2, Faz 1) veri testleri: pişirilmiş dosyalar (scripts/fetret-harita-pisir.mjs) eksiksiz,
// harita verisiyle (veri/harita-v3.json) aynı kaynaktan ve boyut bütçesinde; yazı ölçüleri haritadaki her harfi
// karşılıyor; sancak yolları, işaret atlası ve kara süsleri yerinde. Tarayıcıdaki davranış (seçim, ipucu, yakınlık,
// süs çakışması) scripts/fetret-harita-tuval-browser.mjs dosyasındadır.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const KOK = fileURLToPath(new URL("..", import.meta.url));
const OYUN_KOK = join(KOK, "public/games/fetret");
const ham = (yol) => readFileSync(join(OYUN_KOK, yol));
const oku = (ad) => JSON.parse(ham(`veri/${ad}`).toString("utf8"));
const V3 = oku("harita-v3.json");
const HT = oku("harita-tuval.json");
const OYUN = oku("oyun_verisi.json");
const T = HT.tuval;
const KAYNAK = ham("arayuz/harita-tuval.js").toString("utf8");
const SEHZADELER = OYUN.sehzadeler.map((s) => s.id);

/** WebP başlığından genişlik ve yükseklik (VP8, VP8L, VP8X); scripts/fetret-gorsel.test.mjs ile aynı. */
function webpBoyutu(veri) {
  assert.equal(veri.toString("ascii", 0, 4), "RIFF", "RIFF değil");
  assert.equal(veri.toString("ascii", 8, 12), "WEBP", "WEBP değil");
  const tur = veri.toString("ascii", 12, 16);
  if (tur === "VP8 ") return [veri.readUInt16LE(26) & 0x3fff, veri.readUInt16LE(28) & 0x3fff];
  if (tur === "VP8L") {
    const b = veri.readUInt32LE(21);
    return [(b & 0x3fff) + 1, ((b >> 14) & 0x3fff) + 1];
  }
  if (tur === "VP8X") return [veri.readUIntLE(24, 3) + 1, veri.readUIntLE(27, 3) + 1];
  throw new Error(`bilinmeyen WebP parçası: ${tur}`);
}

/** Yol yazısının (M mutlak, L mutlak, l göreli) köşeleri: alt yollar ayrı diziler. */
function yolNoktalari(d) {
  const yollar = [];
  let [x, y, komut, bekleyen, yol] = [0, 0, "", null, null];
  const re = /([MLlZz])|(-?\d*\.?\d+)/g;
  for (let m = re.exec(d); m; m = re.exec(d)) {
    if (m[1]) {
      komut = m[1];
      bekleyen = null;
      continue;
    }
    if (bekleyen === null) {
      bekleyen = +m[2];
      continue;
    }
    if (komut === "l") [x, y] = [x + bekleyen, y + +m[2]];
    else [x, y] = [bekleyen, +m[2]];
    if (komut === "M") {
      yol = [];
      yollar.push(yol);
      komut = "L";
    }
    yol.push([x, y]);
    bekleyen = null;
  }
  return yollar;
}
/** Doğru parçasının kutuya uzaklığı (kesişiyorsa 0). */
function parcaKutuUzakligi([ax, ay], [bx, by], [x0, y0, x1, y1]) {
  let enAz = Infinity;
  const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 0.5));
  for (let i = 0; i <= n; i++) {
    const [px, py] = [ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n];
    const [dx, dy] = [Math.max(x0 - px, 0, px - x1), Math.max(y0 - py, 0, py - y1)];
    enAz = Math.min(enAz, Math.hypot(dx, dy));
  }
  return enAz;
}
const kesisir = (a, b, pay = 0) => a[0] < b[2] + pay && b[0] < a[2] + pay && a[1] < b[3] + pay && b[1] < a[3] + pay;
const karaKutusu = (d) => [d.x, d.y, d.x + d.w, d.y + d.h];

test("pişirme güncel: döşemeler şimdiki harita verisinden; oyunun okuduğu alanlar SVG haritayla aynı", () => {
  assert.equal(T.pisirme.harita, createHash("sha256").update(ham("veri/harita-v3.json")).digest("hex"), "harita-v3.json değişmiş: node scripts/fetret-harita-pisir.mjs yeniden çalıştırılmalı");
  for (const alan of ["gorunum", "iller", "ulkeler", "adalar", "denizler", "bogazlar", "bogazEtiketleri", "sinirlar", "denizYollari", "yerler", "tarihiYollar", "tarihNotlari"])
    assert.deepEqual(HT[alan], V3[alan], `${alan}: SVG harita verisiyle aynı olmalı`);
  for (const alan of ["sus", "bantlar", "bantUzaklik", "bolgeYazilari", "sehirResimleri", "limanlar", "gucler", "gucKomsu", "ilMoment"]) assert.deepEqual(HT.sanat[alan], V3.sanat[alan], `sanat.${alan}`);
  // Statik vektör sanat döşemelerdedir: veri dosyasında durmaz (kıyı, su çizgileri, nehir… yaklaşık 390 KB).
  for (const alan of ["zemin", "kiyi", "suCizgileri", "dalgalar", "rumbalar", "noktalar", "bogazlar", "goller", "golIc", "nehirler", "akarsular"]) assert.equal(HT.sanat[alan], undefined, `sanat.${alan} veri dosyasına girmemeli`);
  assert.deepEqual(OYUN.bolgeler.map((b) => b.id).sort(), Object.keys(HT.iller).sort(), "oyunun her ili haritada");
});

test("ülke adları: oyun metniyle aynı yazım; komşu ülkelerin adları birbirine binmeyecek kadar ayrı", () => {
  // Oyun metni "Dulkadır" yazar (oyun_verisi, kartlar): haritada "Dulkadir" kalmamalı.
  assert.equal(HT.ulkeler.dulkadir.ad, "Dulkadır");
  assert.equal(HT.sanat.gucler.dulkadir.kisa, "Dulkadır");
  assert.match(OYUN.aktorler.find((a) => a.id === "dulkadir").ad, /^Dulkadır/);
  // Yazı ekranda sabit boydadır: en uzak görünümde bir ülke adı yaklaşık 150 harita birimi yer tutar. İki ülkenin yazı
  // noktası aynı satırda bu kadar yakınsa adlar üst üste gelir ("Dulkadır" ile "Doğu beylikleri" böyleydi).
  const noktalar = Object.entries(HT.ulkeler).flatMap(([id, u]) => (u.etiketler ?? [{ nokta: u.etiket }]).map((e) => ({ id, nokta: e.nokta })));
  for (const a of noktalar)
    for (const b of noktalar) {
      if (a.id >= b.id) continue;
      const [dx, dy] = [Math.abs(a.nokta[0] - b.nokta[0]), Math.abs(a.nokta[1] - b.nokta[1])];
      assert.ok(dx >= 90 || dy >= 20, `${a.id} ile ${b.id} adları aynı satırda ve yakın (${dx.toFixed(0)} x ${dy.toFixed(0)})`);
    }
  // Yazı noktası haritanın görünen alanındadır (kenardan taşan ad okunmaz).
  const [gx, gy, gw, gh] = HT.gorunum;
  for (const { id, nokta } of noktalar) assert.ok(nokta[0] > gx + 20 && nokta[0] < gx + gw - 20 && nokta[1] > gy + 20 && nokta[1] < gy + gh - 20, `${id} adının noktası görünen alanda (${nokta})`);
});

test("döşemeler: üç düzey eksiksiz, 512 px WebP, bütçede; fazladan dosya yok", () => {
  const { boy, klasor, seviyeler } = T.doseme;
  assert.equal(boy, 512);
  assert.equal(seviyeler.length, 3);
  const [sx, sy, sw, sh] = T.sayfa;
  // Sayfa (çerçeve ve masa payıyla) görünümü kapsar; her düzey sayfayı örter.
  const [gx, gy, gw, gh] = HT.gorunum;
  assert.ok(sx <= gx && sy <= gy && sx + sw >= gx + gw && sy + sh >= gy + gh, "sayfa görünümü kapsamalı");
  let toplam = 0;
  let oncekiOlc = 0;
  seviyeler.forEach((sv, L) => {
    assert.ok(sv.olc > oncekiOlc, "düzeyler artan ölçekte");
    oncekiOlc = sv.olc;
    assert.ok((sv.sutun * boy) / sv.olc >= sw && (sv.satir * boy) / sv.olc >= sh, `düzey ${L}: sayfayı örtmeli`);
    assert.ok(((sv.sutun - 1) * boy) / sv.olc < sw && ((sv.satir - 1) * boy) / sv.olc < sh, `düzey ${L}: boş sıra olmamalı`);
    const beklenen = [];
    for (let j = 0; j < sv.satir; j++) for (let i = 0; i < sv.sutun; i++) beklenen.push(`${i}-${j}.webp`);
    assert.deepEqual(readdirSync(join(OYUN_KOK, klasor, String(L))).sort(), beklenen.sort(), `düzey ${L}: dosya listesi`);
    for (const dosya of beklenen) {
      const veri = ham(`${klasor}/${L}/${dosya}`);
      assert.deepEqual(webpBoyutu(veri), [boy, boy], `${L}/${dosya}: boyut`);
      assert.ok(veri.length <= 60_000, `${L}/${dosya}: ${veri.length} bayt (en çok 60 KB)`);
      toplam += veri.length;
    }
  });
  assert.deepEqual(readdirSync(join(OYUN_KOK, klasor)).sort(), ["0", "1", "2"]);
  // Telefonda açılışta yalnız görünen döşemeler iner (düzey 0'ın tamamı 0,25 MB'ın altında); bütün takım 3 MB'ı aşmaz.
  const duzey0 = readdirSync(join(OYUN_KOK, klasor, "0")).reduce((t, d) => t + statSync(join(OYUN_KOK, klasor, "0", d)).size, 0);
  assert.ok(duzey0 <= 250_000, `düzey 0 toplamı ${duzey0} bayt`);
  assert.ok(toplam <= 3_000_000, `döşeme toplamı ${toplam} bayt`);
});

test("önizleme, işaret atlası ve parşömen: dosyalar var, WebP, bütçede; atlas parçaları resmin içinde", () => {
  const onizleme = ham(T.onizleme);
  const [ow, oh] = webpBoyutu(onizleme);
  // Önizleme bütün sayfanın yarı ölçekli resmidir (0,5 piksel / harita birimi; harita-tuval.js ONIZLEME_OLC).
  assert.deepEqual([ow, oh], [T.sayfa[2] / 2, T.sayfa[3] / 2]);
  assert.ok(onizleme.length <= 60_000, `önizleme ${onizleme.length} bayt`);
  assert.match(KAYNAK, /const ONIZLEME_OLC = 0\.5;/);

  const atlas = ham(T.atlas.dosya);
  const [aw, ah] = webpBoyutu(atlas);
  assert.ok(atlas.length <= 30_000, `atlas ${atlas.length} bayt`);
  assert.deepEqual(Object.keys(T.atlas.ogeler).sort(), ["kale-1", "kale-2", "kale-3", "kale-4", "v-istanbul", "v-payitaht", "v-sehir"]);
  const kutular = Object.values(T.atlas.ogeler);
  for (const [x, y, w, h] of kutular) assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= aw && y + h <= ah, `atlas parçası resmin dışında: ${[x, y, w, h]}`);
  for (const a of kutular) for (const b of kutular) if (a !== b) assert.ok(!kesisir([a[0], a[1], a[0] + a[2], a[1] + a[3]], [b[0], b[1], b[0] + b[2], b[1] + b[3]]), "atlas parçaları üst üste");

  for (const dosya of [T.zemin.dosya, T.zemin.kucuk]) assert.ok(existsSync(join(OYUN_KOK, dosya)), dosya);
  assert.ok(statSync(join(OYUN_KOK, T.zemin.kucuk)).size < statSync(join(OYUN_KOK, T.zemin.dosya)).size, "küçük parşömen daha hafif");
  assert.match(T.masa, /^#[0-9a-f]{6}$/);
});

test("yazı ölçüleri: haritadaki her harfin genişliği pişirilmiş; çıkış, iniş ve orta çizgi ölçüleri var", () => {
  for (const tur of ["harita", "govde600", "govde700"]) {
    const y = T.yazi[tur];
    for (const alan of ["cik", "in", "x", "buyuk"]) assert.ok(y[alan] > 0 && y[alan] < 1.5, `${tur}.${alan}: ${y[alan]}`);
    for (const [harf, g] of Object.entries(y.g)) assert.ok(g > 0.1 && g < 1.4, `${tur} "${harf}": ${g}`);
  }
  // dominant-baseline: middle karşılığı (taban çizgisi kayması); x yüksekliğinin yarısına yakın.
  assert.ok(Math.abs(T.yazi.harita.orta - T.yazi.harita.x / 2) < 0.12, `orta ${T.yazi.harita.orta}, x/2 ${T.yazi.harita.x / 2}`);
  const g = T.yazi.harita.g;
  const metinler = [
    ...OYUN.bolgeler.map((b) => b.kisa),
    ...Object.values(HT.iller).flatMap((il) => [il.sehir?.ad, il.merkez?.ad]),
    ...Object.values(HT.ulkeler).flatMap((u) => [u.ad, u.gorunenAd, u.sehir?.ad, ...(u.etiketler ?? []).map((e) => e.ad)]).map((ad) => ad?.toLocaleUpperCase("tr")),
    ...Object.values(HT.ulkeler).map((u) => u.sehir?.ad),
    ...Object.values(HT.sanat.gucler).flatMap((guc) => [guc.ad, guc.kisa, guc.baskent?.ad, guc.ad?.toLocaleUpperCase("tr"), guc.kisa?.toLocaleUpperCase("tr")]),
    ...OYUN.sehzadeler.flatMap((s) => [s.ad, s.ad.toLocaleUpperCase("tr")]),
    ...HT.adalar.map((a) => a.ad),
    ...HT.denizler.map((d) => d.ad),
    ...HT.bogazEtiketleri.map((b) => b.ad),
    ...HT.sanat.limanlar.map((l) => l.ad),
    ...HT.yerler.map((y) => y.ad),
    ...HT.tarihiYollar.map((y) => String(y.yil)),
    "0123456789 ?",
  ].filter(Boolean);
  const eksik = new Set();
  for (const metin of metinler) for (const harf of metin) if (!(harf in g)) eksik.add(harf);
  assert.deepEqual([...eksik], [], "genişliği pişirilmemiş harf");
  // Sayı rozetleri (ordu, kuşatma) gövde yazısıyla yazılır.
  for (const harf of "0123456789 ") assert.ok(harf in T.yazi.govde600.g && harf in T.yazi.govde700.g, `gövde yazısında "${harf}"`);
});

test("sancaklar: her gücün sancağı tek yol olarak pişirilmiş; çift-tek dolgu kuralı korunmuş", () => {
  const simgeler = readdirSync(join(OYUN_KOK, "varlik/simge")).filter((d) => /^sancak\..+\.svg$/.test(d));
  assert.deepEqual(Object.keys(T.sancak).sort(), simgeler.map((d) => d.slice(7, -4)).sort());
  for (const [ad, s] of Object.entries(T.sancak)) {
    assert.equal(s.kutu.length, 4, ad);
    assert.ok(s.kutu[2] > 0 && s.kutu[3] > 0, `${ad}: kutu`);
    assert.match(s.d, /^M[-\d. ]/, `${ad}: yol M ile başlamalı`);
    const metin = readFileSync(join(OYUN_KOK, "varlik/simge", `sancak.${ad}.svg`), "utf8");
    assert.equal(Boolean(s.cift), /fill-rule="evenodd"/.test(metin), `${ad}: dolgu kuralı`);
  }
  for (const [id, guc] of Object.entries(HT.sanat.gucler)) if (guc.sancak) assert.ok(T.sancak[guc.sancak], `${id}: sancak ${guc.sancak}`);
  for (const p of SEHZADELER) assert.ok(T.sancak[HT.sanat.gucler[p]?.sancak], `${p}: şehzade sancağı`);
  // Hükümdar madalyonları: dosya var.
  for (const [id, guc] of Object.entries(HT.sanat.gucler)) if (guc.madalyon) assert.ok(existsSync(join(OYUN_KOK, guc.madalyon)), `${id}: ${guc.madalyon}`);
});

test("kara süsleri (PARTİ 16): veride kalır, döşemeye pişmez; sınırdan, nehirden, şehirden ve öteki süslerden uzak", () => {
  // Dağ ve orman damgaları döşemededir; veri dosyasında yalnız çalışma anında çizilen kara süsleri kalır.
  assert.deepEqual(Object.keys(HT.sanat.damgalar), ["kara"]);
  const kara = HT.sanat.damgalar.kara;
  assert.deepEqual(kara, V3.sanat.damgalar.kara);
  assert.deepEqual(Object.keys(HT.sanat.susResimleri.damga).sort(), kara.map((d) => d.r).sort(), "yalnız kara süslerinin resim kaydı kalmalı");
  const pisirme = readFileSync(join(KOK, "scripts/fetret-harita-pisir.mjs"), "utf8");
  assert.match(pisirme, /\.h3-damga-sus/, "pişirme betiği kara süslerini döşemeden çıkarmalı");
  const [gx, gy, gw, gh] = HT.gorunum;
  const sinirlar = HT.sinirlar.flatMap((s) => yolNoktalari(s.yol).map((yol) => ({ ad: `${s.a}-${s.b}`, yol })));
  const nehirler = V3.sanat.nehirler.flatMap((n) => yolNoktalari(n.serit).map((yol) => ({ ad: n.ad, yol })));
  const sehirler = [
    ...Object.entries(HT.iller).flatMap(([id, il]) => [il.sehir, il.merkez].filter(Boolean).map((s) => ({ ad: id, nokta: s.nokta }))),
    ...Object.entries(HT.ulkeler).flatMap(([id, u]) => (u.sehir ? [{ ad: id, nokta: u.sehir.nokta }] : [])),
    ...Object.entries(HT.sanat.gucler).flatMap(([id, guc]) => (guc.baskent ? [{ ad: id, nokta: guc.baskent.nokta }] : [])),
    ...HT.yerler.map((y) => ({ ad: y.ad, nokta: y.nokta })),
  ];
  for (const d of kara) {
    const kutu = karaKutusu(d);
    const dosya = HT.sanat.susResimleri.damga[d.r].dosya;
    assert.ok(existsSync(join(OYUN_KOK, dosya)), dosya);
    assert.ok(Math.abs(d.h / d.w - HT.sanat.susResimleri.damga[d.r].oran) < 0.02, `${d.ad}: en boy oranı`);
    assert.ok(d.ad && typeof d.ayna === "boolean", JSON.stringify(d));
    assert.ok(kutu[0] >= gx + 6 && kutu[1] >= gy + 6 && kutu[2] <= gx + gw - 6 && kutu[3] <= gy + gh - 6, `${d.ad}: çerçevenin içinde`);
    // Sınır çizgisi süsün en az 2 birim uzağından geçer (üretici 2,5 birim pay bırakır).
    for (const s of sinirlar) for (let i = 1; i < s.yol.length; i++) assert.ok(parcaKutuUzakligi(s.yol[i - 1], s.yol[i], kutu) >= 2, `${d.ad}: ${s.ad} sınırına değiyor`);
    // Nehir şeridinin hiçbir köşesi süsün kutusuna girmez.
    for (const n of nehirler) for (const [x, y] of n.yol) assert.ok(!(x > kutu[0] && x < kutu[2] && y > kutu[1] && y < kutu[3]), `${d.ad}: ${n.ad} nehrinin üstünde`);
    // Şehir, başkent ve yer noktaları süsün içine ya da 4 birim yakınına düşmez.
    for (const s of sehirler) assert.ok(!kesisir(kutu, [s.nokta[0], s.nokta[1], s.nokta[0], s.nokta[1]], 4), `${d.ad}: ${s.ad} şehrinin üstünde`);
    // Pişmiş süslerle (gemi, deniz hayvanı, rüzgâr gülü, kartuş) çakışmaz.
    for (const e of T.engeller) assert.ok(!kesisir(kutu, e), `${d.ad}: pişmiş süsle çakışıyor`);
  }
});

test("sade zemin: döşemeye süs pişmez (gemi, deniz hayvanı, rüzgâr gülü, kartuş, rumba, ağaç); engel kutusu kalmaz", () => {
  const pisir = readFileSync(join(KOK, "scripts/fetret-harita-pisir.mjs"), "utf8");
  assert.deepEqual(T.engeller, [], "zeminde süs yok: yazının kaçacağı kutu da yok");
  for (const sinif of [".h3-kat-sus", ".h3-kat-deniz", ".h3-damga-orman", ".h3-tarihi-yol"]) assert.ok(pisir.includes(sinif), `${sinif} pişirmede çıkarılmalı`);
  // Sayfanın dışı (masa) ile haritanın kabı aynı renktir: kenarda iki ton görünmez.
  const css = ham("arayuz/harita-tuval.css").toString("utf8");
  assert.match(css, new RegExp(`\\.harita-tuval \\{[^}]*background: ${T.masa};`));
});

test("siyasi renkler: şehzadeler canlı, komşular soluk; komşu iki soluk ton birbirinden ve şehzadelerden ayrışır", () => {
  // sakinTon modülün içindedir (modül açılışta veri getirdiği için Node'da içe alınamaz): işlev kaynaktan alınır.
  const govde = /export function sakinTon\(\[r, g, b\]\) (\{[\s\S]*?\n\})/.exec(KAYNAK)?.[1];
  assert.ok(govde, "sakinTon bulunamadı");
  const sakinTon = new Function("[r, g, b]", govde.slice(1, -1));
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const doygunluk = ([r, g, b]) => (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
  const jeton = ham("tasarim/jetonlar.css").toString("utf8");
  const oran = Number(/const SEHZADE_ORAN = (\d+);/.exec(KAYNAK)[1]) / 100;
  const sehzade = ["sangar", "cini", "zumrut", "safran"].map((ad) => rgb(new RegExp(`--renk-${ad}: (#[0-9a-f]{6});`).exec(jeton)[1]).map((x) => 255 + (x - 255) * oran));
  const komsu = Object.entries(HT.sanat.gucler).filter(([, guc]) => guc.renk).map(([id, guc]) => [id, sakinTon(rgb(guc.renk)).slice(0, 3)]);
  const enSoluk = Math.min(...sehzade.map(doygunluk));
  for (const [id, renk] of komsu) assert.ok(doygunluk(renk) < enSoluk * 0.9, `${id}: şehzade renkleri kadar canlı (${doygunluk(renk).toFixed(2)} / ${enSoluk.toFixed(2)})`);
  const uzaklik = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
  for (const [id, renk] of komsu) for (const z of sehzade) assert.ok(uzaklik(renk, z) > 45, `${id}: bir şehzadenin rengine yakın`);
  const ton = Object.fromEntries(komsu);
  for (const cift of HT.sanat.gucKomsu) {
    const [a, b] = Array.isArray(cift) ? cift : String(cift).split("-");
    if (HT.ulkeler[a] && HT.ulkeler[b]) assert.ok(uzaklik(ton[a], ton[b]) >= 12, `${a} ile ${b}: komşu tonlar ayrışmıyor (${uzaklik(ton[a], ton[b]).toFixed(1)})`);
  }
});

test("boyut ve kaynak: veri dosyası sıkıştırılmış 100 KB'ın altında; modül ölçüm yapmaz, arayüzü SVG haritayla aynı", () => {
  const veri = ham("veri/harita-tuval.json");
  assert.ok(gzipSync(veri).length <= 100_000, `harita-tuval.json gzip ${gzipSync(veri).length} bayt`);
  assert.ok(veri.length < ham("veri/harita-v3.json").length / 2, "statik sanat çıkınca veri dosyası SVG verisinin yarısından küçük");
  assert.equal(HT.surum, 4);
  for (const ad of ["HARITA_MODLARI", "renkCoz", "karistir", "yolKutusu", "yolOlcer", "yaziGenisligi", "haritaKur"]) assert.match(KAYNAK, new RegExp(`export (const|function) ${ad}\\b`), `${ad} dışa açık olmalı`);
  // Çalışma anında yazı ölçülmez, düzen yalnız olcuOku içinde okunur.
  assert.doesNotMatch(KAYNAK, /\.getBBox\(|\.measureText\(|getExtentOfChar|getComputedTextLength/);
  // Bağdaştırıcı: varsayılan tuval haritası; ?harita=v3 SVG haritaya, ?harita=v2 eski haritaya döner.
  const adaptor = ham("arayuz/v2/durum-adaptoru.js").toString("utf8");
  assert.match(adaptor, /secim === "v2" \? import\("\.\.\/harita-v2\.js"\) : secim === "v3" \? import\("\.\.\/harita-v3\.js"\) : import\("\.\.\/harita-tuval\.js"\)/);
  // Kip listesi SVG haritayla aynı (düğmeler ve testler ortak).
  const kipler = (kaynak) => [...kaynak.matchAll(/\{ id: "(\w+)", ad: "/g)].map((m) => m[1]);
  assert.deepEqual(kipler(KAYNAK), kipler(ham("arayuz/harita-v3.js").toString("utf8")));
  assert.deepEqual(kipler(KAYNAK), ["siyasi", "sadakat", "gelir", "kale", "arazi"]);
});
