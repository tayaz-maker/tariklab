// FETRET kabartma haritası: oyunun durumundan çizim listeleri. Boyalar, sınır türleri, ülke adları, yer adları ve
// işaretler (tabela), şehir ve ordu maketleri burada kurulur; çizimi kabartma.js yapar. Kurallar düz haritayla aynıdır:
// renk sahibi söyler, altın çizgi oyuncunun toprağıdır, ad başkasının toprağına yazılmaz.
import { carpismaAdimi } from "./ordu.js";
import { gorunenKutu } from "./kamera.js";
import { gucAdYerleri } from "./ad-yerlestir.js";
import { yerlestir } from "./tabela-yerlestir.js";

const HUCRE = 3; // ad arama ızgarası (harita birimi)
const AD_YAZI = '700 {b} "Cormorant Garamond", "Spectral", Georgia, serif';
const DENIZ_YAZI = '{b} "Fetret Harita", "Spectral", Georgia, serif';
const KREM = [1, 0.965, 0.878];
const KOYU = [0.075, 0.045, 0.03];
/** Ülke adı ekranda bu boydan (em, piksel) küçükse yazılmaz; yerine gücün küçük arması durur. */
const AD_EN_AZ = 8;
const DILIM_MS = 9; // işçisiz ad aramasının dilimi: oyun akarken kare atlanmasın
const AD_DILIMI_MS = 5; // ad dokularının dilimi (ad başına 2-10 ms)
const RESIM_DILIMI_MS = 4; // karede yeni yazı ve işaret resmine ayrılan süre: gerisi sonraki karelerde belirir
/** Ad işçisi bu kadar sürede yanıt vermezse adlar ana iş parçacığında aranır. */
const AD_ISCISI_SABRI_MS = 4000;
/** Şehir ve ordu maketleri bu ölçekten (piksel / birim) sonra görünür; altında nokta ve kalkan yeter. */
export const MAKET_BAS = 1.42;
/** Yer adı ve işaretlerin düzeyleri; düz haritanın yakınlık düzeyleriyle aynı eşikler. */
export const DUZEY = [0, 0.9, 1.9];
/** Boğaz adları ağızlarında, denizin üstünde durur: boğaz boyunca yazılınca şehirlerin altında kalıyorlar. */
const BOGAZ_AGZI = { "İstanbul Boğazı": "M619 416.5L651 419.5", "Çanakkale Boğazı": "M395 534L428 537" };
const SEHIR_BAS = 1.3; // ilin merkez şehrinin adı bu ölçekten sonra yazılır

/**
 * KB: kabartmaKur çıktısı. B: denetleyicinin yardımcıları (harita-tuval.js): { H, veri, G, adCevir, buyuk, yolOlcer,
 * merkez(il), darEkran(), uyandir() }.
 */
export function sahneKur(KB, B) {
  const { H, veri, G } = B;
  const [gx, gy, gw, gh] = H.gorunum;
  const iller = veri.bolgeSirasi;
  const ulkeler = Object.keys(H.ulkeler);

  // ---------------------------------------------------------------- ad arama ızgarası: hücre → bölge
  const [iw, ih] = [Math.ceil(gw / HUCRE), Math.ceil(gh / HUCRE)];
  const bolgeler = [null, ...iller, ...ulkeler];
  const bolgeNo = Object.fromEntries(bolgeler.map((id, i) => [id, i]));
  const izgara = (() => {
    const t = document.createElement("canvas");
    [t.width, t.height] = [iw, ih];
    const c = t.getContext("2d", { willReadFrequently: true });
    c.scale(1 / HUCRE, 1 / HUCRE);
    c.translate(-gx, -gy);
    const saglama = (n) => (n * 73 + 41) % 251;
    bolgeler.forEach((id, n) => {
      if (!n) return;
      c.fillStyle = `rgb(${n},${saglama(n)},0)`;
      c.fill(new Path2D((H.iller[id] ?? H.ulkeler[id]).yol));
    });
    const p = c.getImageData(0, 0, iw, ih).data;
    const a = new Uint8Array(iw * ih);
    for (let i = 0; i < a.length; i++) {
      const n = p[i * 4];
      if (n && n < bolgeler.length && p[i * 4 + 3] === 255 && p[i * 4 + 1] === saglama(n)) a[i] = n;
    }
    // Kenarda iki rengi karışan hücre komşusunun etiketini alır.
    for (let tur = 0; tur < 2; tur++)
      for (let i = 0; i < a.length; i++)
        if (!a[i] && p[i * 4 + 3] > 120) {
          const x = i % iw;
          a[i] = (x && a[i - 1]) || (x < iw - 1 && a[i + 1]) || a[i - iw] || a[i + iw] || 0;
        }
    return a;
  })();

  // ---------------------------------------------------------------- deniz ve boğaz adları (değişmez)
  const suAdi = (ad, yol, boy, ek, { alfa = 0.8, enAz = 10, enCok = [120, 220] } = {}) => {
    const o = B.yolOlcer(yol);
    const metin = B.adCevir(ad);
    const oran = KB.adOrani(metin, DENIZ_YAZI) + ek * ([...metin].length - 1);
    const L = Math.min(o.uzunluk * 1.3, oran * boy);
    const noktalar = Array.from({ length: 21 }, (_, i) => o.konum(o.uzunluk / 2 - L / 2 + (L * i) / 20).slice(0, 2));
    return { metin, yazi: DENIZ_YAZI, boy, ek, noktalar, renk: [0.79, 0.9, 0.92, alfa], hale: [0.03, 0.12, 0.18, 0.4], enAz, enCok, tur: "deniz", id: ad, gor: adGoru(`deniz|${ad}`) };
  };
  const suAdlari = () => [
    ...H.denizler.map((d) => (d.ad === "Marmara" ? suAdi(d.ad, d.yol, 11, 0.1, { enAz: 9 }) : suAdi(d.ad, d.yol, { Karadeniz: 34, Akdeniz: 27, "Ege Denizi": 21, Adriyatik: 17 }[d.ad] ?? 18, 0.34))),
    ...H.bogazEtiketleri.map((b) => suAdi(b.ad, BOGAZ_AGZI[b.ad] ?? b.yol, 4.3, 0.04, { alfa: 0.95, enAz: 9.5 })),
  ];

  // ---------------------------------------------------------------- ülke ve şehzade adları
  // Her gücün adı kendi topraklarının ızgarasında ayrı aranır ve saklanır: bir il el değiştirince yalnız iki güç yeniden
  // hesaplanır. Arama ad işçisinde yapılır (ad-isci.js); işçi yoksa burada, dilim dilim (güç başına bir adım).
  const adOnbellek = new Map(); // "güç|metin|bölgeler" → [{ boy, ek, noktalar }]
  let adlar = [];
  let sular = null;
  let adIstegi = 0;
  let adSozu = null; // süren ad hesabı
  let adImzasi = null; // son hesabın girdisi
  const nefes = () => new Promise((tamam) => setTimeout(tamam, 0));
  const alan = { izgara, iw, ih, gx, gy, hucre: HUCRE };
  /** Aramanın düz veri girdisi (adYeri ve gucAdYerleri): işçiye olduğu gibi gider. */
  function adGirdisi(guc, metin, bolgeleri, secenek) {
    const harf = [...metin].length;
    return { ...secenek, dahil: bolgeleri.map((id) => bolgeNo[id]), harf, oran: KB.adOrani(metin, AD_YAZI) + 0.07 * (harf - 1), enCok: veri.sehzade[guc] ? 86 : 52 };
  }
  let isci = null; // { ara(istekler) → Promise<yerler[]>, kapat() }; false: işçi yok ya da bozuldu
  function isciyiAc() {
    if (isci !== null) return isci;
    isci = false;
    if (typeof Worker !== "function") return isci;
    try {
      const w = new Worker(new URL("./ad-isci.js", import.meta.url), { type: "module", name: "fetret-ad" });
      const bekleyen = new Map(); // istek no → { tamam, hata }
      let no = 0;
      const boz = () => {
        isci = false;
        w.terminate();
        for (const b of bekleyen.values()) b.hata(new Error("ad işçisi"));
        bekleyen.clear();
      };
      w.onmessage = ({ data }) => {
        bekleyen.get(data.no)?.tamam(data.yerler);
        bekleyen.delete(data.no);
      };
      w.onerror = (e) => {
        e.preventDefault?.();
        boz();
      };
      w.postMessage({ alan });
      isci = {
        ara: (istekler) =>
          new Promise((tamam, hata) => {
            const n = ++no;
            const sure = setTimeout(boz, AD_ISCISI_SABRI_MS);
            const bitir = (is) => (x) => {
              clearTimeout(sure);
              is(x);
            };
            bekleyen.set(n, { tamam: bitir(tamam), hata: bitir(hata) });
            w.postMessage({ no: n, istekler });
          }),
        kapat: boz,
      };
    } catch {
      /* işçi açılamadı: adlar burada aranır */
    }
    return isci;
  }
  /** sahip: { il: güç|null }. Bilinen adlar hemen, yenileri aranınca gelir. */
  async function adlariKur(sahip, { alfa, vurgu }) {
    const istek = ++adIstegi;
    const isler = [];
    for (const p of veri.sehzadeSirasi) {
      const benim = iller.filter((id) => sahip[id] === p);
      // Payitahtın adı ve ordusu uzaktan da okunur: şehzadenin adı üstlerine binmesin (kutular uzak görünümün ölçüsünde).
      const kacin = benim
        .filter((id) => veri.bolge[id].payitaht)
        .map((id) => {
          const [x, y] = B.merkez(id);
          return [x - 36, y - 44, x + 36, y + 32];
        });
      if (benim.length) isler.push([p, B.buyuk(G.kisaAd(p)), benim, { kacin }]);
    }
    for (const g of ulkeler) {
      const u = H.ulkeler[g];
      const ad = (x) => B.buyuk(B.adCevir(x).replace(/oğulları$/u, ""));
      // Toprağı iki adla anılan beylik (Hamid ve Teke): her ad kendi yarısına yazılır.
      if (u.etiketler?.length > 1) for (const e of u.etiketler) isler.push([g, ad(e.ad), [g], { yer: e.nokta, oteki: u.etiketler.filter((o) => o !== e).map((o) => o.nokta) }]);
      else isler.push([g, ad(u.gorunenAd ?? u.ad), [g], g === "bizans" && u.sehir ? { oyuk: [...u.sehir.nokta, 17], enAz: 4 } : {}]);
    }
    /** Adları haritaya koyar. Dokusu olmayan adlar önce dilim dilim çizilir (açılışta hepsi birden ekranı dondurmasın). */
    const koy = async () => {
      const yeni = isler.flatMap(([g, metin, b]) =>
        (adOnbellek.get(`${g}|${metin}|${b}`) ?? []).map((y, i) => {
          const prens = Boolean(veri.sehzade[g]);
          return {
            ...y,
            metin,
            yazi: AD_YAZI,
            renk: [...KREM, prens ? 0.97 : 0.86],
            hale: [...KOYU, prens ? 0.62 : 0.5],
            alfa: (vurgu && vurgu !== g ? 0.35 : 1) * alfa,
            enAz: AD_EN_AZ - 0.8,
            enCok: prens ? [56, 112] : [42, 86],
            tur: prens ? "guc" : "ulke",
            id: g,
            gor: adGoru(`${g}|${metin}|${i}`),
          };
        }),
      );
      sular ??= suAdlari();
      const yazilacak = [...sular, ...yeni];
      let t0 = performance.now();
      for (const a of yazilacak) {
        if (KB.adVar(a)) continue;
        if (performance.now() - t0 > AD_DILIMI_MS) {
          await nefes();
          if (istek !== adIstegi) return;
          t0 = performance.now();
        }
        KB.adHazirla(a);
      }
      adlar = yeni;
      KB.adlar(yazilacak);
      yerlesim = null;
      B.uyandir();
    };
    const eksik = isler.filter(([g, metin, b]) => !adOnbellek.has(`${g}|${metin}|${b}`));
    if (adOnbellek.size > 160) for (const k of [...adOnbellek.keys()].slice(0, 80)) adOnbellek.delete(k);
    const yaz = ([g, metin, b], yerler) => adOnbellek.set(`${g}|${metin}|${b}`, yerler);
    const girdi = ([g, metin, b, secenek]) => adGirdisi(g, metin, b, secenek);
    // Arama işçide sürerken bilinen adlar yazılır.
    const arayan = eksik.length ? isciyiAc() : false;
    const arama = arayan ? arayan.ara(eksik.map(girdi)).catch(() => null) : null;
    await koy();
    if (!eksik.length) return;
    const yerler = await arama;
    if (yerler) eksik.forEach((x, i) => yaz(x, yerler[i]));
    if (istek !== adIstegi) return;
    if (yerler) return koy();
    let t0 = performance.now();
    for (const x of eksik) {
      if (performance.now() - t0 > DILIM_MS) {
        await nefes();
        if (istek !== adIstegi) return;
        t0 = performance.now();
      }
      yaz(x, gucAdYerleri(alan, girdi(x)));
    }
    await koy();
  }

  // ---------------------------------------------------------------- tabela resimleri
  const golge = (c, metin, x, y, { hale = "rgba(20,12,8,0.92)", renk = "#fff8e8", kalin = 3 } = {}) => {
    c.lineJoin = "round";
    c.lineWidth = kalin + 2;
    c.strokeStyle = "rgba(20,12,8,0.3)";
    c.strokeText(metin, x, y);
    c.lineWidth = kalin;
    c.strokeStyle = hale;
    c.strokeText(metin, x, y);
    c.fillStyle = renk;
    c.fillText(metin, x, y);
  };
  const olcC = document.createElement("canvas").getContext("2d");
  let olcOnbellek = new Map();
  const genislik = (metin, yazi) => {
    const a = `${yazi}|${metin}`;
    let w = olcOnbellek.get(a);
    if (w === undefined) {
      olcC.font = yazi;
      w = olcC.measureText(metin).width;
      olcOnbellek.set(a, w);
    }
    return w;
  };
  const SEHIR = (b) => `600 ${b}px "Spectral", Georgia, serif`;
  const EK = (b) => `italic 400 ${b}px "Spectral", Georgia, serif`;
  /** Satırlardan yazı tabelası: [[metin, yazı tipi, boy, renk]]. Ortalanmış; kutu yazıya sıkı oturur. */
  function yaziTabelasi(anahtar, satirlar, belirsiz = false) {
    const PAY = 4;
    const w = Math.ceil(Math.max(...satirlar.map(([m, y]) => genislik(m, y))) + 2 * PAY);
    let yk = PAY - 1;
    const taban = satirlar.map(([, , b]) => {
      yk += b * 0.86;
      const t = yk;
      yk += b * 0.26;
      return t;
    });
    return {
      anahtar: `yazi|${anahtar}|${satirlar.map((s) => s.join("~")).join("^")}|${belirsiz ? 1 : 0}`,
      w,
      h: Math.ceil(yk + PAY - 1),
      ciz: (c) => {
        c.textAlign = "center";
        c.textBaseline = "alphabetic";
        satirlar.forEach(([m, y, b, r], i) => {
          c.font = y;
          golge(c, m, w / 2, taban[i], { renk: r });
          // Belirsiz ad (tarih denetimi): altına noktalı çizgi.
          if (!belirsiz || i) return;
          c.lineCap = "round";
          c.lineWidth = 1.2;
          c.setLineDash([0.01, 3]);
          c.strokeStyle = r;
          c.beginPath();
          c.moveTo(PAY + 1, taban[i] + b * 0.2);
          c.lineTo(w - PAY - 1, taban[i] + b * 0.2);
          c.stroke();
          c.setLineDash([]);
        });
      },
    };
  }
  /** İşaret tabelası. kutu: işaretin çizildiği yer [x0, y0, x1, y1] (noktaya göre, piksel). */
  function isaretTabelasi(anahtar, [x0, y0, x1, y1], ciz) {
    const PAY = 2;
    return {
      anahtar: `isaret|${anahtar}`,
      w: Math.ceil(x1 - x0 + 2 * PAY),
      h: Math.ceil(y1 - y0 + 2 * PAY),
      ox: x0 - PAY,
      oy: y0 - PAY,
      ciz: (c) => {
        c.translate(-x0 + PAY, -y0 + PAY);
        ciz(c);
      },
    };
  }

  // ---------------------------------------------------------------- kayıtlar
  // { anahtar, tur, x, y, w, h, ciz, ox, oy, oncelik, bas, son (ölçek aralığı), yari, maket (birim), z, sabit, alfa, sec }
  let kayitlar = [];
  let hazirlanan = 0; // boş zaman işinin sırası (onHazirla)
  let sabitler = null;
  /** Değişmeyen yer adları: adalar, komşu başkentler, limanlar, küçük yerler. */
  function sabitleriKur() {
    const l = [];
    const ekle = (tur, metin, [x, y], bas, oncelik, { boy = 11.5, renk = "#f3ead2", yari = 3, belirsiz = false, maket = 0 } = {}) =>
      l.push({ tur, metin, x, y, bas, son: 99, oncelik, yari, maket, ...yaziTabelasi(`${tur}|${x}`, [[metin, SEHIR(boy), boy, renk]], belirsiz) });
    const baskentAdlari = new Set(Object.values(G.GUC).map((g) => g.baskent?.yeni && g.baskent.ad));
    for (const a of H.adalar) if (a.etiket && !baskentAdlari.has(a.ad)) ekle("ada", B.adCevir(a.ad), a.etiket, 1.15, 6, { belirsiz: Boolean(a.belirsiz) });
    for (const [id, g] of Object.entries(G.GUC)) if (id !== "bizans" && g.baskent?.yeni) ekle("baskent", B.adCevir(g.baskent.ad), g.baskent.nokta, 1.05, 4.5, { boy: 12, yari: 5, maket: 6.5 });
    // Adı zaten yazılan yer (il, merkez şehir, ada) liman ya da yer diye bir daha yazılmaz.
    // Aynı adı taşıyan uzak yerler ayrıdır (Teselya'daki Yenişehir ile Bursa'nın Yenişehir'i).
    const yazili = [...iller.flatMap((id) => [H.iller[id].sehir?.ad, H.iller[id].merkez?.ad, veri.bolge[id].kisa].map((ad) => [ad, B.merkez(id)])), ...H.adalar.map((a) => [a.ad, a.etiket])];
    const yeni = (x) => x.ad !== "İstanbul" && !yazili.some(([ad, n]) => ad === x.ad && n && Math.hypot(n[0] - x.nokta[0], n[1] - x.nokta[1]) < 40);
    for (const p of (H.sanat.limanlar ?? []).filter(yeni)) ekle("liman", B.adCevir(p.ad), p.nokta, p.onem ? 2.1 : 2.7, p.onem ? 6.5 : 7.5, { boy: 11, renk: "#d5ebef" });
    for (const y of (H.yerler ?? []).filter(yeni)) ekle("yer", B.adCevir(y.ad), y.nokta, DUZEY[2], 7, { boy: 11 });
    return l;
  }

  // Only the full marker update calls durum(). Keep track of the lightweight
  // updates too. G belongs to this map and is restored when relief is detached.
  const ilYenile = G.ilDurumuYenile;
  let bekleyen = null;
  function ilGuncelle(d) {
    ilYenile(d);
    bekleyen = d;
  }
  G.ilDurumuYenile = ilGuncelle;
  let ayrintiOku, son, temel, yuruyen;
  let maketTemel = [];
  const yukselen = new Map();
  let savaslar = [];
  function ayrintilariKur(a) {
    const t = performance.now();
    const devam = son && a.tohum === son.tohum && a.oyuncu === son.oyuncu && a.gun >= son.gun && a.gun - son.gun <= 30;
    if (!devam || !KB.ayar.gecis) {
      yukselen.clear();
      savaslar = [];
    }
    maketTemel = temel.slice();
    yuruyen = a.yuruyen;
    KB.mevsimVer(a.gun);
    for (const m of a.ekler) {
      if (!m.carpisma) maketTemel.push(m);
      else if (devam && KB.ayar.gecis) savaslar.push({ m, bas: t });
    }
    const yapilar = new Set();
    for (const { yapi } of maketTemel) {
      if (!yapi) continue;
      yapilar.add(yapi);
      if (devam && KB.ayar.gecis && !son.yapilar.has(yapi)) yukselen.set(yapi, t);
    }
    son = { yapilar, gun: a.gun, tohum: a.tohum, oyuncu: a.oyuncu };
    maketImzasi = "";
  }
  let maketImzasi = "";
  let gezenler = [];
  let sonKar = -1;
  /**
   * Durumu uygular. m: { mod, vurgu, kar, sahip: { il: güç|null }, boyalar, sinirlar, cerceveler, ilYazi: { il: { ad, ek,
   * sehir, payitaht, konak, kasaba, x, y, maket, belirsiz } }, istanbul: { ad, x, y, maket }, isaretler: [{ tur, anahtar, x, y, kutu, ciz, oncelik,
   * bas, son, z, alfa, kat, sec }], maketler: [{ tur, x, y, boy, don, renk }] }
   */
  function durum(m) {
    KB.siyasi({ mod: m.mod, fetih: m.fetih, boyalar: m.boyalar, sinirlar: m.sinirlar, cerceveler: m.cerceveler, konuklar: m.konuklar, dogal: m.mod === "arazi" ? 1 : 0 });
    if (m.kar !== sonKar) KB.karVer((sonKar = m.kar));
    // Adların yeri yalnız topraklar, kip ya da vurgu değişince aranır (ordular her gün değişir, adlar değişmez).
    const alfa = m.mod === "siyasi" ? 1 : 0.62;
    const imza = [iller.map((id) => m.sahip[id] ?? "").join(), alfa, m.vurgu ?? ""].join("|");
    if (imza !== adImzasi) {
      adImzasi = imza;
      adSozu = adlariKur(m.sahip, { alfa, vurgu: m.vurgu });
    }
    sabitler ??= sabitleriKur();
    kayitlar = [];
    for (const i of m.isaretler) kayitlar.push({ ...i, ...isaretTabelasi(i.anahtar, i.kutu, i.ciz), sabit: true });
    const dar = B.darEkran();
    for (const [id, y] of Object.entries(m.ilYazi)) {
      const boy = y.payitaht ? 15 : y.kasaba ? 12.5 : 13.5;
      const ust = [y.ad, SEHIR(boy), boy, y.payitaht ? "#ffe7b0" : "#fff8e8"];
      const bas = y.payitaht ? 0 : y.kasaba ? 1.0 : dar ? DUZEY[1] : 0.7;
      const kayit = (satirlar, a, b) =>
        kayitlar.push({
          tur: "il",
          id,
          metin: y.ad,
          ek: y.ek ?? "",
          x: y.x,
          y: y.y,
          bas: a,
          son: b,
          oncelik: y.payitaht ? 1 : y.konak ? 1.2 : y.kasaba ? 3.4 : 2.4,
          konak: y.konak && !y.payitaht,
          yari: y.payitaht ? 8 : 5.5,
          maket: y.maket,
          sec: { il: id },
          ...yaziTabelasi(id, satirlar, y.belirsiz),
        });
      if (y.ek) kayit([ust, [y.ek, SEHIR(11), 11, "#f1dfb4"]], bas, 99);
      else if (y.sehir) {
        // Merkez şehrin ayrı adı ancak yakında yazılır (uzakta iki satır kalabalık eder).
        kayit([ust], bas, SEHIR_BAS);
        kayit([ust, [y.sehir, EK(11.5), 11.5, "#e9ddc0"]], SEHIR_BAS, 99);
      } else kayit([ust], bas, 99);
    }
    if (m.istanbul)
      kayitlar.push({
        tur: "istanbul",
        metin: m.istanbul.ad,
        x: m.istanbul.x,
        y: m.istanbul.y,
        bas: 0,
        son: 99,
        oncelik: 1.1,
        yari: 8,
        maket: m.istanbul.maket,
        sec: { ulke: "bizans" },
        ...yaziTabelasi("istanbul", [[m.istanbul.ad, SEHIR(14.5), 14.5, "#f0dcff"]]),
      });
    // Adı sığmayan ya da çok küçük kalan ülkenin yerine küçük arması (uzak görünüm).
    for (const r of m.armalar) kayitlar.push({ ...r, ...isaretTabelasi(r.anahtar, r.kutu, r.ciz), tur: "arma", sabit: true, oncelik: 5, bas: 0, son: DUZEY[1], arma: r.guc });
    kayitlar.push(...sabitler);
    hazirlanan = 0;
    bekleyen = null;
    temel = m.maketler;
    ayrintiOku = m.ayrinti;
    ayrintilariKur(m.ilk);
    yerlesim = null;
    KB.kirlet();
  }

  // ---------------------------------------------------------------- maketler
  /** Maketin ölçeği (birim): uzakta büyütülür, çok yakında küçülür; ekrandaki yarıçapı boyunun 2,75-5,4 katı piksel arasında kalır. */
  const maketOlcegi = (boy, olc) => {
    const px = boy * olc;
    // Boy sırası korunur (payitaht kasabadan büyük kalsın): alt ve üst sınır maketin boyuyla orantılıdır.
    return Math.min(Math.max(px, boy * 2.75), boy * 5.4) / olc;
  };
  function maketleriGuncelle(k, t) {
    const { olc } = k;
    const yakin = olc >= DUZEY[2] && KB.ayar.maket;
    if (!yakin || !KB.ayar.gecis) {
      yukselen.clear();
      savaslar = [];
    }
    if (olc < MAKET_BAS * 0.95 || !KB.ayar.maket) {
      if (maketImzasi !== "yok") KB.maketler([]);
      maketImzasi = "yok";
      return false;
    }
    for (const [id, bas] of yukselen) if (t - bas >= 820) yukselen.delete(id);
    if (savaslar.length) savaslar = savaslar.filter((a) => t - a.bas < 1050);
    // Cull outside the frustum with extra room for the tallest building, shadows,
    // camera tilt and a whole pan cell. Reuse instance buffers within each cell.
    const imza = [yakin, Math.round(Math.log2(olc) * 14), Math.floor(k.cx / 32), Math.floor(k.cy / 32), k.W, k.Y, ...gezenler.map((g) => `${g.x.toFixed(2)},${g.y.toFixed(2)}`)].join("|");
    if (maketImzasi === imza) return false;
    const [x0, y0, x1, y1] = gorunenKutu(k, 100);
    const liste = [];
    let surer = false;
    function ekle(m) {
      if (m.yakin && !yakin) return;
      if (m.x < x0 - 80 || m.x > x1 + 80 || m.y < y0 - 80 || m.y > y1 + 80) return;
      const olcek = maketOlcegi(m.boy, olc);
      const u = m.yan ? maketOlcegi(m.yan[2], olc) : 0;
      const bas = yukselen.get(m.yapi);
      const pay = bas == null ? 1 : Math.max(0, (t - bas) / 820);
      surer ||= pay < 1 || Boolean(m.carpisma);
      liste.push({ ...m, olcek, x: m.x + (m.yan ? m.yan[0] * u : 0), y: m.y + (m.yan ? m.yan[1] * u : 0), yukselme: pay * pay * (3 - 2 * pay) });
    }
    for (const m of maketTemel) ekle(m);
    gezenler.forEach((m, i) => ekle({ ...m, tur: yuruyen[i] ?? m.tur }));
    for (const a of savaslar) ekle(carpismaAdimi(a.m, Math.max(0, (t - a.bas) / 1050)));
    maketImzasi = surer ? "" : imza;
    KB.maketler(liste);
    return surer;
  }
  /** Kaydın harita noktası: yanındaki maketin üstünde duran kalkan maketle birlikte kayar. */
  const kayitYeri = (k, olc) => {
    if (!k.yan) return [k.x, k.y, k.z ?? 0];
    const u = maketOlcegi(k.yan[2], olc);
    return [k.x + k.yan[0] * u, k.y + k.yan[1] * u, (k.z ?? 0) * u];
  };

  // ---------------------------------------------------------------- tabelalar: yerleşim ve belirme
  const gorunurluk = new Map(); // anahtar → { alfa, aday, k }
  let sonT = 0;
  let yerlesim = null;
  let yerlesimZamani = 0;
  let yerlesimImzasi = "";
  /** Adın görünürlüğü: çoğu bir arayüz kutusunun (kip çubuğu, araçlar, açık liste) altındaysa silinir. */
  const adGorleri = new Map(); // "güç|metin|parça" → { alfa, hedef, yeni }
  const adGoru = (anahtar) => {
    let g = adGorleri.get(anahtar);
    if (!g) adGorleri.set(anahtar, (g = { alfa: 1, hedef: 1, yeni: true }));
    return g;
  };
  /** Birkaç harfi çubuğun altında kalan ad ("CARİSTAN") okunmaz, yalnız kalabalık eder. Şehzadenin adı zor bırakılır. */
  function ortulenAdlar(kutular) {
    for (const a of [...(sular ?? []), ...adlar]) {
      let altta = 0;
      for (const [x, y] of a.noktalar) {
        const [sx, sy, o] = KB.ekran(x, y);
        const r = a.boy * 0.3 * o;
        if (kutular.some((k) => sx > k[0] && sx < k[2] && sy + r > k[1] && sy - r < k[3])) altta++;
      }
      a.gor.hedef = altta / a.noktalar.length > (a.tur === "guc" ? 0.5 : 0.12) ? 0 : 1;
      // Yeni ad doğrudan yerini alır; yalnız sonradan değişen solar.
      if (a.gor.yeni) [a.gor.alfa, a.gor.yeni] = [a.gor.hedef, false];
    }
  }
  /** Ülke adlarının ekrandaki kutuları (harf dizisi boyunca küçük kareler): şehir adları üstlerine binmesin. */
  function adKutulari(olc) {
    const l = [];
    for (const a of adlar) {
      if (!a.gor.hedef) continue;
      // Okunmayacak kadar küçük ya da yaklaştıkça solmuş ad şehir adlarını itmez.
      const solma = (a.boy * olc - a.enCok[0]) / (a.enCok[1] - a.enCok[0]);
      if (a.boy * olc < AD_EN_AZ || solma > 0.45) continue;
      const r = a.boy * 0.36;
      for (const [x, y] of a.noktalar) {
        const [sx, sy, o] = KB.ekran(x, y);
        l.push([sx - r * o, sy - r * o, sx + r * o, sy + r * o]);
      }
    }
    return l;
  }
  function tabelalariGuncelle(t, hareketli, kutular, { W, Y, imza }) {
    const olc = KB.kamera().olc;
    const maketVar = KB.ayar.maket && olc >= MAKET_BAS;
    const yaziliUlke = new Set(adlar.filter((a) => a.boy * olc >= AD_EN_AZ).map((a) => a.id));
    // Yerleşim: hareket sırasında 80 ms'de bir; durunca görünüm değiştiyse bir kez.
    if (!yerlesim || (hareketli ? t - yerlesimZamani > 80 : yerlesimImzasi !== imza)) {
      [yerlesimZamani, yerlesimImzasi] = [t, hareketli ? "" : imza];
      ortulenAdlar(kutular);
      const adaylar = [];
      for (const k of kayitlar) {
        if (olc < k.bas || olc >= k.son) continue;
        if (k.arma && yaziliUlke.has(k.arma)) continue;
        if (k.maketsiz && maketVar) continue;
        if (k.maketli && !maketVar) continue;
        const [x, y, z] = kayitYeri(k, olc);
        const [sx, sy] = KB.ekran(x, y, null, z);
        if (sx < -120 || sy < -80 || sx > W + 120 || sy > Y + 80) continue;
        // Maketli şehirde yazı maketin önüne (güneyine) iner.
        const r = maketVar && k.maket ? Math.max(k.yari, maketOlcegi(k.maket, olc) * olc * 0.8) : k.yari;
        // Şehzadenin oturduğu şehir önceliklidir ama şehzadenin adını bozmaz: ad solana dek yer yoksa bekler.
        adaylar.push({ k, sx, sy, r, binmez: k.konak });
      }
      yerlesim = yerlestir(adaylar, {
        W,
        Y,
        engeller: kutular,
        adKutulari: adKutulari(olc),
        // Hareket sürerken ad yerini korur; durunca en uygun yerine süzülür.
        onceki: hareketli ? (a) => gorunurluk.get(a)?.aday ?? null : undefined,
        yukari: maketVar ? 1.5 : 1,
      });
    }
    // Belirme ve kaybolma 150 ms'de tamamlanır.
    const gecen = Math.min(0.1, Math.max(0, (t - sonT) / 1000));
    const adim = KB.ayar.gecis ? gecen / 0.15 : 1;
    const suzul = 1 - Math.exp(-gecen / 0.055);
    sonT = t;
    let surer = false;
    for (const g of adGorleri.values()) {
      if (g.alfa === g.hedef) continue;
      g.alfa = g.hedef ? Math.min(1, g.alfa + adim) : Math.max(0, g.alfa - adim);
      surer = true;
    }
    const canli = new Set();
    for (const y of yerlesim) {
      canli.add(y.k.anahtar);
      let g = gorunurluk.get(y.k.anahtar);
      if (!g) gorunurluk.set(y.k.anahtar, (g = { alfa: 0, dx: y.dx, dy: y.dy }));
      const uz = Math.hypot(y.dx - g.dx, y.dy - g.dy);
      if (!KB.ayar.gecis || uz < 0.6 || g.alfa <= 0) [g.dx, g.dy] = [y.dx, y.dy];
      else {
        g.dx += (y.dx - g.dx) * suzul;
        g.dy += (y.dy - g.dy) * suzul;
        surer = true;
      }
      Object.assign(g, { aday: y.aday, k: y.k });
    }
    const l = [];
    for (const [a, g] of gorunurluk) {
      const hedef = canli.has(a) ? 1 : 0;
      if (g.alfa !== hedef) {
        g.alfa = hedef ? Math.min(1, g.alfa + adim) : Math.max(0, g.alfa - adim);
        surer = true;
      }
      if (!hedef && g.alfa <= 0) {
        gorunurluk.delete(a);
        continue;
      }
      l.push(g);
    }
    // Kuzeydeki (uzaktaki) önce çizilir; kalkanlar yazıların üstünde.
    l.sort((p, q) => (p.k.kat ?? 0) - (q.k.kat ?? 0) || p.k.y - q.k.y);
    // Yeni yazıların resimleri karelere bölünür: resmi henüz çizilmeyen yazı bir iki kare sonra belirmeye başlar.
    const tabelalar = [];
    const t0 = performance.now();
    let cizilen = 0;
    for (const g of l) {
      let resim = KB.resimBul(g.k.anahtar);
      if (!resim) {
        if (cizilen && performance.now() - t0 > RESIM_DILIMI_MS) {
          g.alfa = 0;
          surer = true;
          continue;
        }
        resim = KB.resimYeri(g.k.anahtar, g.k.w, g.k.h, g.k.ciz);
        cizilen++;
      }
      const [x, y, z] = kayitYeri(g.k, olc);
      tabelalar.push({ x, y, z, dx: g.dx, dy: g.dy, alfa: g.alfa * (g.k.alfa ?? 1), resim });
    }
    KB.tabelalar(tabelalar);
    return surer;
  }

  return {
    durum,
    /**
     * Boş zaman işi: sonraki yakınlıkların yazı ve işaret resimleri `ms` boyunca hazırlanır ki yakınlaştırırken kare
     * atlanmasın. Resim belleğinin bir payı oyun sürerken değişen kalkanlara kalır. Dönen: iş kaldı mı?
     */
    onHazirla(ms) {
      const t0 = performance.now();
      for (; hazirlanan < kayitlar.length; hazirlanan++) {
        const k = kayitlar[hazirlanan];
        if (KB.resimVar(k.anahtar)) continue;
        if (KB.resimDolu() > 0.7) return false;
        if (performance.now() - t0 > ms) return true;
        KB.resimYeri(k.anahtar, k.w, k.h, k.ciz);
      }
      return false;
    },
    /** Harita kalkıyor: ad işçisi kapanır. */
    birak() {
      if (G.ilDurumuYenile === ilGuncelle) G.ilDurumuYenile = ilYenile;
      bekleyen = null;
      adIstegi++;
      if (isci) isci.kapat();
      isci = false;
    },
    /** Ülke adlarının hesabı bitince çözülür (açılış, adlar hazırken belirsin). */
    adlarHazir: () => adSozu,
    /** Yalnız çerçeveler değişti (seçim, farenin altı). */
    cerceveler: (l) => KB.cerceveler(l),
    /** Yoldaki ordular: maketleri her karede yer değiştirir. [{ tur, x, y, boy, don, renk }] */
    gezenler(l) {
      if (!l.length && !gezenler.length) return;
      gezenler = l;
      KB.kirlet();
    },
    /** Bir kare: maketler ve tabelalar yerleşir, harita çizilir. Dönen: { surer }. */
    kare(v, t, { durgun, kutular, W, Y }) {
      const k = KB.kameraOf(v);
      KB.kameraVer(k);
      if (bekleyen && ayrintiOku) {
        ayrintilariKur(ayrintiOku(bekleyen));
        bekleyen = null;
      }
      const hareket = maketleriGuncelle(k, t);
      const s1 = tabelalariGuncelle(t, !durgun, kutular, { W, Y, imza: `${v.x}|${v.y}|${v.w}|${W}|${Y}|${KB.ayar.maket}|${KB.ayar.egim}` });
      const s2 = KB.ciz(v, t, { durgun });
      return { surer: hareket || s1 || s2.surer };
    },
    /** Kutular (haritanın üstündeki düğmeler) ya da ayar değişti: yazılar yeniden yerleşir. */
    yenile() {
      yerlesim = null;
      maketImzasi = "";
      KB.kirlet();
    },
    /** Yazı tipi sonradan indi: ölçüler ve resimler yenilenir. */
    yaziTipiGeldi() {
      olcOnbellek = new Map();
      adOnbellek.clear();
      adImzasi = null;
      sular = sabitler = null;
      KB.resimleriBosalt();
    },
    /** Ekrandaki tabelanın seçtiği yer: { il } ya da { ulke }; boşluksa null. Üstteki tabela kazanır. */
    isabet(sx, sy) {
      let en = null;
      for (const y of yerlesim ?? []) {
        if (!y.k.sec) continue;
        const [x0, y0, z] = kayitYeri(y.k, KB.kamera().olc);
        const [px, py] = KB.ekran(x0, y0, null, z);
        if (sx < px + y.dx || sx > px + y.dx + y.k.w || sy < py + y.dy || sy > py + y.dy + y.k.h) continue;
        if (!en || (y.k.kat ?? 0) >= (en.k.kat ?? 0)) en = y;
      }
      return en?.k.sec ?? null;
    },
    /** Testler için: ekranda ne var? */
    dokum: () => ({
      adlar: adlar.map((a) => ({ tur: a.tur, id: a.id, metin: a.metin, boy: a.boy, noktalar: a.noktalar, gor: a.gor.alfa, ekran: a.noktalar.map(([x, y]) => KB.ekran(x, y).slice(0, 2)) })),
      tabelalar: [...gorunurluk.values()].map((g) => {
        const [x, y, z] = kayitYeri(g.k, KB.kamera().olc);
        const [sx, sy] = KB.ekran(x, y, null, z);
        return { tur: g.k.tur, id: g.k.id ?? null, metin: g.k.metin ?? null, ek: g.k.ek ?? "", alfa: g.alfa, sabit: Boolean(g.k.sabit), kutu: [sx + g.dx, sy + g.dy, sx + g.dx + g.k.w, sy + g.dy + g.k.h] };
      }),
      sular: (sular ?? []).map((a) => a.metin),
      maketler: maketTemel.length + gezenler.length,
    }),
  };
}
