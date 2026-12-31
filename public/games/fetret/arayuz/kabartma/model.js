// FETRET kabartma haritası: oyunun durumundan sahne modeli (sahne.js `durum` girdisi). Hesap harita-tuval.js'in düz harita
// için kurduğu modellerden çıkar (sınır türleri, ekler, işaretler): iki harita aynı şeyi söyler, yalnız çizimleri ayrıdır.
import { sehirKur } from "./sehir.js";
import { carpismaKur, orduMaket, yuruyenOrdular } from "./ordu.js";
import { gelisleriIzle } from "./fetih.js";
import { DUZEY, MAKET_BAS } from "./sahne.js";

/** Başkentleri kiliseyle çizilen güçler. */
const KILISELI = new Set(["bizans", "sirbistan", "eflak", "bogdan", "macaristan", "bosna", "arnavutluk", "atina", "mora", "trabzon", "venedik", "ceneviz", "rodos"]);
/** Maketlerin boyu (harita birimi): yarıçapları yaklaşık budur. */
const BOY = { payitaht: 8.6, sehir: 6.8, kasaba: 5.2, istanbul: 10.5, baskent: 6.5, otag: 6.6 };
const KIZIL = [168, 48, 38];

/** Yılın gününden kar payı (0-1). Gün 0 = 1 Eylül; yıl 360 gün. Kar kasım ortasında yükseklere düşer, mayısta çekilir. */
export function karPayi(gun) {
  const g = ((gun % 360) + 360) % 360;
  const yumusak = (a, b) => {
    const t = Math.min(1, Math.max(0, (g - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  // Haftada bir adım: her gün yeniden çizmeye değmez.
  return Math.round(yumusak(50, 112) * (1 - yumusak(172, 252)) * 24) / 24;
}

const taban = (c) => [c[0] / 255, c[1] / 255, c[2] / 255];
const sayilas = (s) => {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
};

/**
 * B: { H, veri, G, adCevir, renk(güç), zemin(güç), ilRengi(durum, mod, il) (ısı kiplerinin rampası), merkez(il), ciz (işaret
 * çizerleri), ilAdi(il) → { ad, sehir } }.
 * Dönen işlev: ({ durum, mod, seciliIl, vurgu, sinirlar, altin, ekler, isaretler, ordular, ahitler, konuklar, istanbul, kasaba(il), dar }) → model.
 */
export function modelKur(B) {
  const { H, veri, G, ciz } = B;
  const carpismaOku = carpismaKur();
  const gelisler = gelisleriIzle();
  const adaSahibi = H.adalar.map((a) => a.sahip ?? null);

  return function model({ durum, mod, vurgu, sinirlar, altin, ekler, isaretler, ordular, ahitler, konuklar, istanbul, kasaba, dar }) {
    const siyasi = mod === "siyasi";
    const kale = mod === "kale";
    const v = siyasi ? vurgu : null;
    const soluk = (guc) => Boolean(v) && guc !== v;
    const alfa = (guc) => (v && guc && guc !== v ? 0.4 : 1);

    // ---- boya
    const boyalar = {};
    const duz = (guc, g) => {
      const c = B.zemin(guc);
      return { r: [c[0], c[1], c[2]], g: soluk(guc) ? g * 0.3 : g };
    };
    for (const id of Object.keys(H.ulkeler)) if (mod !== "arazi") boyalar[id] = duz(id, siyasi ? 0.9 : 0.4);
    adaSahibi.forEach((s, i) => s && mod !== "arazi" && (boyalar[`ada:${i}`] = duz(s, siyasi ? 0.9 : 0.4)));
    const sahip = {};
    for (const id of veri.bolgeSirasi) {
      const b = durum.bolgeler[id];
      sahip[id] = b.asi ? null : (b.sahip ?? null);
      if (mod === "arazi") continue;
      if (!siyasi) {
        const c = B.ilRengi(durum, mod, id);
        boyalar[id] = { r: [c[0], c[1], c[2]], g: 0.94 };
        continue;
      }
      const kontrol = G.kontrolEden(durum, id);
      if (b.sahip && kontrol && kontrol !== b.sahip) boyalar[id] = { ...duz(b.sahip, 1), desen: 1, r2: (kontrol === "asi" ? KIZIL : B.zemin(kontrol)).slice(0, 3) };
      else if (b.asi) boyalar[id] = { r: [0, 0, 0], g: 1, desen: 2, r2: KIZIL };
      else if (b.sahip) boyalar[id] = duz(b.sahip, 1);
    }

    // ---- sınırlar
    const altinYan = new Map(altin.map((i) => [i >> 1, i & 1 ? -1 : 1]));
    const sinir = sinirlar.map((s, i) => ({ tur: s.tur, yaklasik: s.yaklasik, altin: altinYan.get(i) ?? 0 }));

    // ---- yazılar
    // Şehzadenin oturduğu şehir (sancağının dikildiği yer): adı payitaht gibi her yakınlıkta öncelik alır.
    const sancakli = new Set(isaretler.filter((i) => i.tur === "sancak" && i.lod <= 2 && i.il).map((i) => i.il));
    const ilYazi = {};
    for (const id of veri.bolgeSirasi) {
      const { ad, sehir, belirsiz } = B.ilAdi(id);
      const [x, y] = B.merkez(id);
      const payitaht = Boolean(veri.bolge[id].payitaht);
      const kucuk = kasaba(id);
      ilYazi[id] = { ad, sehir, belirsiz, ek: ekler[id] ?? "", x, y, payitaht, konak: sancakli.has(id), kasaba: kucuk, maket: payitaht ? BOY.payitaht : kucuk ? BOY.kasaba : BOY.sehir };
    }

    // ---- işaretler
    const l = [];
    const ekle = (i, tur, anahtar, o = {}) => l.push({ tur, anahtar: `${anahtar}|${kale ? 1 : 0}`, x: i.x, y: i.y, kutu: i.kutu, bas: 0, son: 99, oncelik: 0, kat: 0, ciz: (c) => ciz[tur](c, i, { kale }), ...o });
    for (const i of isaretler) {
      if (i.lod > 2) continue;
      const bas = Math.max(DUZEY[i.lod ?? 0], dar && i.darLod ? DUZEY[i.darLod] : 0);
      if (i.tur === "sehir") {
        const rozet = kale && i.il;
        const kutu = rozet ? [-10, -10, 10, 10] : i.kutu;
        // Bütün haritanın küçük ekrana sığdığı görünümde yalnız payitahtların noktası kalır.
        const enUzak = i.vinyet === "sehir" ? Math.max(bas, 0.6) : bas;
        ekle({ ...i, kutu }, "sehir", `sehir|${i.il ?? i.baskent ?? "istanbul"}|${i.vinyet}|${i.r}|${rozet ? i.kale : 0}|${i.atlasHazir}`, {
          bas: enUzak,
          kutu,
          maketsiz: !rozet,
          sec: i.il ? { il: i.il } : i.istanbul ? { ulke: "bizans" } : i.baskent ? { ulke: i.baskent } : null,
        });
      } else if (i.tur === "yer") ekle(i, "yer", `yer|${i.x}`, { bas });
      else if (i.tur === "sancak" || i.tur === "madalyon") {
        // Sancak ve madalyon uzakta şehrin yanında, maketler görününce şehrin üstünde durur.
        const boy = i.guc === "bizans" ? BOY.istanbul : veri.sehzade[i.guc] ? (veri.bolge[i.il]?.payitaht ? BOY.payitaht : kasaba(i.il) ? BOY.kasaba : BOY.sehir) : BOY.baskent;
        const a = `${i.tur}|${i.guc}|${i.yari}|${i.hazir ? 1 : 0}`;
        ekle(i, i.tur, a, { bas, oncelik: 3, kat: 1, alfa: alfa(i.guc) * (kale ? 0.35 : 1), maketsiz: true });
        const ust = { ...i, yari: i.tur === "sancak" ? -1 : 0 };
        ust.kutu = i.tur === "sancak" ? [0, -29.5, 18, 0.5] : [-26, -29, -1, -4];
        ekle(ust, i.tur, `${a}|ust`, { bas: Math.max(bas, MAKET_BAS), oncelik: 3, kat: 1, alfa: alfa(i.guc), maketli: true, yan: [i.tur === "sancak" ? 0.1 : -0.1, 0, boy], z: 1.02 });
      }
    }
    const maketler = [];
    const ekleyici = (liste) => (tur, x, y, boy, guc, o = {}) => liste.push({ tur, x, y, boy, don: 0, renk: taban(guc ? B.renk(guc) : [190, 180, 160]), evre: (sayilas(`${tur}${x}`) % 100) / 100, ...o });
    const maket = ekleyici(maketler);
    const kusatmalar = new Map(ordular.filter((o) => o.tur === "kusatma").map((o) => [o.il, o]));
    // The flat map can keep the same marker signature after construction.
    // Refresh just these instances in that case, leaving type and label caches intact.
    const ayrinti = (d) => {
      const ekler = [];
      const ek = ekleyici(ekler);
      for (const id of veri.bolgeSirasi) sehirKur(ek, id, d.bolgeler[id], ilYazi[id], kusatmalar.get(id));
      carpismaOku(d, ilYazi, ek);
      return { ekler, yuruyen: yuruyenOrdular(d, veri, H), gun: d.gun ?? 0, tohum: d.tohum, oyuncu: d.oyuncu };
    };
    // Şehzade başkentinin üstünde sancağı durur; öteki şehirlerin yanında sahibinin bayrağı dalgalanır.
    for (const id of veri.bolgeSirasi) {
      const b = durum.bolgeler[id];
      const { x, y, payitaht, kasaba: kucuk, maket: boy } = ilYazi[id];
      maket(payitaht ? "payitaht" : kucuk ? "kasaba" : "sehir", x, y, boy, b.sahip, { don: payitaht ? 0 : ((sayilas(id) % 7) - 3) * 0.12, leke: payitaht ? 1.75 : 1.6 });
      if (b.sahip && !b.asi && !sancakli.has(id)) maket("bayrak", x, y, boy * 0.95, b.sahip, { yan: [0.95, -0.5, boy] });
      if (Math.round(b.kale) >= 3) maket("kale", x, y, boy * (Math.round(b.kale) >= 4 ? 0.92 : 0.76), b.sahip, { yan: [-1.45, -0.75, boy], yapi: `${id}|kale|${Math.round(b.kale)}` });
    }
    if (istanbul) maket("istanbul", istanbul.x, istanbul.y, BOY.istanbul, "bizans", { leke: 1.7 });
    for (const [id, g] of Object.entries(G.GUC)) {
      if (!g.baskent || id === "bizans" || veri.sehzade[id]) continue;
      const [x, y] = g.baskent.nokta;
      if (g.baskent.yeni) maket(KILISELI.has(id) ? "kilise" : "sehir", x, y, BOY.baskent, id, { leke: 1.6 });
    }

    // ---- ordular, kuşatmalar, muhafız kolları, ahitler
    const sira = {};
    for (const o of ordular) {
      const boy = o.il ? (ilYazi[o.il]?.maket ?? BOY.sehir) : BOY.baskent;
      if (o.tur === "kusatma") {
        ekle(o, "kusatma", `kusatma|${o.il}|${Math.round(o.oran * 100)}`, { kat: 2, sec: { il: o.il } });
        maket("mancinik", o.x, o.y, boy * 0.85, o.kim, { yan: [-1.8, 1.35, boy], don: -0.45 });
        maket("mancinik", o.x, o.y, boy * 0.85, o.kim, { yan: [1.75, 0.95, boy], don: 3.6 });
        continue;
      }
      if (o.tur === "kol") {
        ekle(o, "kol", `kol|${o.il}|${o.p}|${o.asker}`, { kat: 2, sec: { il: o.il }, bas: dar ? DUZEY[1] : 0.7 });
        continue;
      }
      if (o.yolda) continue;
      const n = (sira[o.il ?? o.saray] = (sira[o.il ?? o.saray] ?? -1) + 1);
      const a = `ordu|${o.p}|${o.asker}|${o.oyuncu ? 1 : 0}|${o.surgun ? 1 : 0}`;
      const sec = o.il ? { il: o.il } : { ulke: o.saray };
      ekle(o, "ordu", `${a}|${o.dx}`, { kat: 3, sec, maketsiz: true });
      // Yakında ordunun ordugâhı şehrin doğusunda kurulur, kalkanı ordugâhın üstünde durur.
      const yan = [1.95 + (n % 3) * 1.55, -0.15 + Math.floor(n / 3) * 1.4, boy];
      ekle({ ...o, dx: 0 }, "ordu", `${a}|ust`, { kat: 3, sec, maketli: true, yan, z: 1.0, kutu: [-13, -35, 13, 2] });
      maket(orduMaket("otag", durum.sehzadeler[o.p]?.asker ?? o.asker), o.x, o.y, BOY.otag * (o.surgun ? 0.8 : 1), o.p, { yan, leke: 1.7 });
    }
    for (const o of ahitler) ekle(o, "ahit", `ahit|${o.q}|${o.kalan}|${o.ittifak ? 1 : 0}`, { kat: 2, bas: 0 });

    // Uzakta adı sığmayan komşunun küçük arması.
    const armalar = Object.entries(H.ulkeler)
      .filter(([id, u]) => u.tur === "saray" && id !== "bizans") // Bizans'ı İstanbul'un adı söyler
      .map(([id, u]) => {
        const i = { guc: id, x: u.etiket[0], y: u.etiket[1], kutu: [-9, -9, 9, 9] };
        return { anahtar: `arma|${id}`, guc: id, x: i.x, y: i.y, kutu: i.kutu, alfa: alfa(id), ciz: (c) => ciz.rozet(c, i, {}) };
      });

    return {
      mod,
      vurgu: v,
      kar: karPayi(durum.gun ?? (durum.tur ?? 0) * 90),
      sahip,
      fetih: gelisler(durum, sahip, ilYazi),
      boyalar,
      sinirlar: sinir,
      cerceveler: [],
      konuklar,
      ilYazi,
      istanbul: istanbul ? { ad: istanbul.ad, x: istanbul.x, y: istanbul.y, maket: BOY.istanbul } : null,
      isaretler: l,
      armalar,
      maketler,
      ayrinti,
      ilk: ayrinti(durum),
    };
  };
}
