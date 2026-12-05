// FETRET arayüzü, harita sürüm 3: el çizimi tarih atlası (parşömen, suluboya deniz, mürekkep kıyı, kabartma).
// Yalnız ?harita=v3 ile açılır: index.html'deki küçük betik bir import map kurar ve "./harita.js" isteğini bu dosyaya
// yönlendirir. Dışa açılan arayüz harita.js ile aynıdır (HARITA_MODLARI, karistir, haritaKur); uygulama.js değişmez.
// Veri veri/harita-v3.json'dan gelir (üretici: scripts/fetret-harita-v3-uret.py). İl kimlikleri, il çokgenleri, komşuluk
// ve sınır parçaları sürüm 2 ile birebir aynıdır; yalnız görünüm değişir.
// Statik katmanlar önceden üretilir: parşömen + suluboya deniz + dağ gölgesi tek raster (döşeme yok); kıyı mürekkebi,
// su çizgileri, dalga, rumba, sığlık noktaları, nehir, göl, dağ ve orman vektör yol (el titremesi yola gömülü, canlı
// SVG süzgeci yok). Dinamik katmanlar ayrı: siyasi boya (multiply), sınır, şehir, yazı, ordu, seçim.
// Katmanlar alttan üste: sayfa (raster) → deniz çizimi → kabartma → su → kıyı → siyasi boya → desen → sınır → yol →
// şehir → yazı → süs → ordu → seçim. Boya kabartma ve kıyının ÜSTÜNDE çarpılır: önce oyma, sonra elle boyama.
// Boya, desen ve sınır tek çarpım grubudur (.h3-carpim).
// Kaydırma ve yakınlaştırma hareket boyunca yalnız CSS dönüşümüyle yapılır (çizim yinelenmez); hareket bitince
// viewBox bir kez güncellenir, yazılar o ölçeğe göre yeniden boyutlanır ve çakışan yazılar gizlenir.
import { s, bosalt, sayi, doldur } from "./parcalar.js";
import { ilGeliri } from "../motor/durum.js";
import * as savas from "../motor/savas.js";
import { vinyetSembolleri, pusulaCiz, gemiCiz, kartusCiz, cerceveCiz } from "./harita-v3-sus.js";

const KOK = new URL("../", import.meta.url);
const adres = (yol) => new URL(yol, KOK).href;

async function getir(yol, tur) {
  const yanit = await fetch(adres(yol));
  if (!yanit.ok) throw new Error(`${yol}: ${yanit.status}`);
  return tur === "json" ? yanit.json() : yanit.text();
}

// Biçem sayfayı açan betikte (index.html) erkenden eklenir; yoksa burada eklenir. Ölçüm biçemle yapılsın diye beklenir.
function stilYukle() {
  let l = document.querySelector("link[data-harita-v3]");
  if (l?.dataset.hazir) return Promise.resolve();
  if (!l) {
    l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = adres("arayuz/harita-v3.css");
    l.dataset.haritaV3 = "";
    document.head.append(l);
  }
  return new Promise((tamam) => {
    l.addEventListener("load", tamam, { once: true });
    l.addEventListener("error", tamam, { once: true });
  });
}

const SEHZADE_SANCAKLARI = ["suleyman", "mehmed", "musa", "isa"];
const [HARITA, IKON_KUMESI, ...SANCAK_METNI] = await Promise.all([
  getir("veri/harita-v3.json", "json"),
  getir("varlik/ikon/ikonlar.svg"),
  ...SEHZADE_SANCAKLARI.map((p) => getir(`varlik/simge/sancak.${p}.svg`)),
  stilYukle(),
]);

export const HARITA_MODLARI = [
  { id: "siyasi", ad: "Siyasi", aciklama: "İller sahibinin rengiyle boyanır; şehzadelerin ayrıca deseni vardır." },
  { id: "sadakat", ad: "Sadakat", aciklama: "İlin beyi sana ne kadar bağlı? Kızıl soğuk, çini mavisi sadık." },
  { id: "gelir", ad: "Gelir", aciklama: "İlin vergi geliri; yıkım geliri düşürür." },
  { id: "kale", ad: "Kale", aciklama: "Sur düzeyi, huzursuzluk ve kuşatmalar." },
  { id: "arazi", ad: "Arazi", aciklama: "İlin arazisi: ova, kıyı ya da dağlık. Dağlık ilde savunan üstündür." },
];

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** İki rengi karıştırır (t: 0 ilk renk, 1 ikinci renk). harita.js ile aynı. */
export function karistir(a, b, t) {
  const [x, y] = [rgb(a), rgb(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

/** Rampa: duraklar [[değer, "--jeton"], ...] artan sırada; sonuç CSS color-mix ifadesidir. */
function rampa(deger, duraklar) {
  if (!Number.isFinite(deger) || deger <= duraklar[0][0]) return `var(${duraklar[0][1]})`;
  for (let i = 1; i < duraklar.length; i++) {
    const [b, jb] = duraklar[i];
    if (deger <= b) {
      const [a, ja] = duraklar[i - 1];
      const t = Math.round(((deger - a) / (b - a)) * 100);
      return `color-mix(in srgb, var(${jb}) ${t}%, var(${ja}))`;
    }
  }
  return `var(${duraklar.at(-1)[1]})`;
}

const RAMPA_SADAKAT = [[0, "--rampa-sadakat-0"], [25, "--rampa-sadakat-25"], [50, "--rampa-sadakat-50"], [75, "--rampa-sadakat-75"], [100, "--rampa-sadakat-100"]];
const RAMPA_GELIR = [[1, "--rampa-gelir-0"], [4, "--rampa-gelir-33"], [7, "--rampa-gelir-66"], [10, "--rampa-gelir-100"]];
const RAMPA_KALE = [[0, "--rampa-kale-0"], [1.5, "--rampa-kale-33"], [3, "--rampa-kale-66"], [4, "--rampa-kale-100"]];
const ARAZI = { ova: "--arazi-ova", kiyi: "--h3-arazi-kiyi", dag: "--arazi-dag" };

/** Haritadaki ülkenin ve oyundaki dış gücün boya jetonu (tarih iddiası değil, yalnız renk seçimi). */
const DIS_JETON = {
  bizans: "--dis-bizans",
  sirbistan: "--dis-sirp",
  eflak: "--dis-eflak",
  germiyan: "--dis-germiyan",
  candar: "--dis-candar",
  karaman: "--dis-karaman",
  aydin: "--dis-bati-beylikleri",
  saruhan_mentese: "--dis-bati-beylikleri",
  hamid_teke: "--dis-bati-beylikleri",
  dulkadir: "--dis-dulkadir",
  macaristan: "--dis-macar",
  memluk: "--dis-memluk",
  trabzon: "--dis-trabzon",
  venedik: "--dis-venedik",
  ceneviz: "--dis-ceneviz",
  rodos: "--h3-dis-rodos",
};
// Atlas boyası: il içi açık bir yıkama (parşömenle çarpılır), sınır boyunca iki adımda koyulaşan bant (BANT_ORAN).
const disBoya = (id, oran = 40) => `color-mix(in srgb, var(${DIS_JETON[id] ?? "--dis-cevre"}) ${oran}%, #fff)`;
const sehzadeBoya = (p, renk, oran = 36) => `color-mix(in srgb, var(--sehzade-${p}, ${renk}) ${oran}%, #fff)`;
const BANT_ORAN = [78, 54]; // dar (sınıra yapışık) ve geniş şeridin renk oranı; il içi yıkamadan (36) koyu, dar şerit genişin üstüne biner

// Ekranda yazı ve işaret büyüklüğü sabit kalsın diye ölçek (ekran pikseli / harita birimi) eşikleri.
const LOD_ESIK = [0.9, 1.9]; // altı: uzak (0); arası: orta (1); üstü: yakın (2)
const CIFT_DOKUNMA_MS = 320; // iki dokunuş arası en çok bu kadar sürerse çift dokunmadır

function sembolleriAl(metin, onEk, secilecek = null) {
  const belge = new DOMParser().parseFromString(metin, "image/svg+xml");
  const kok = belge.documentElement;
  const sonuc = [];
  if (kok.localName !== "svg") return sonuc;
  const semboller = [...kok.querySelectorAll("symbol")];
  if (semboller.length) {
    for (const sem of semboller) {
      if (secilecek && !secilecek.has(sem.id)) continue;
      const yeni = document.importNode(sem, true);
      yeni.id = `${onEk}${sem.id}`;
      sonuc.push(yeni);
    }
    return sonuc;
  }
  const sem = s("symbol", { id: onEk, viewBox: kok.getAttribute("viewBox") ?? "0 0 64 64" });
  for (const a of ["fill", "fill-rule"]) if (kok.hasAttribute(a)) sem.setAttribute(a, kok.getAttribute(a));
  for (const c of kok.childNodes) if (c.nodeType === 1) sem.append(document.importNode(c, true));
  sonuc.push(sem);
  return sonuc;
}

const HARITA_IKONLARI = new Set(["sehir-1", "sehir-2", "sehir-3", "payitaht", "kale-1", "kale-2", "kale-3", "kale-4"].map((x) => `ikon-${x}`));

/**
 * Haritayı kurar. Dönen nesne: guncelle(durum, { mod, seciliIl, hedefler, tehdit }), yakinlas(carpan), sifirla(), odakla(il).
 * olaylar: { ilSec(id), ulkeSec(id), ilIpucu(id) -> Node, ulkeIpucu(id) -> Node }
 */
/**
 * Haritanın köşesindeki "Sınırlar yaklaşıktır" notu açılır bir lejanttır: yaklaşık sınır, belirsiz (?) ve tarihî geçiş
 * işaretleri ile tarih denetiminin notları (kaynak ve güven derecesiyle). Notlar veriden gelir; burada metin yazılmaz.
 */
function notKur(H) {
  const el = (ad, ozellik, ...cocuk) => {
    const e = Object.assign(document.createElement(ad), ozellik);
    e.append(...cocuk.filter((c) => c != null));
    return e;
  };
  const ornek = (sinif) => {
    const svg = s("svg", { class: `h3-lejant-ornek ${sinif}`, viewBox: "0 0 28 8", width: 28, height: 8, "aria-hidden": "true" });
    if (sinif === "h3-lejant-belirsiz") svg.append(s("text", { x: 14, y: 7, "text-anchor": "middle" }, "?"));
    else if (sinif === "h3-lejant-bos") svg.append(s("rect", { x: 1, y: 0.5, width: 26, height: 7 }));
    else svg.append(s("path", { d: "M1 4H27" }), sinif === "h3-lejant-devlet" ? s("path", { d: "M1 4H27", class: "h3-lejant-ara" }) : null);
    return svg;
  };
  const satir = (sinif, metin) => el("li", {}, ornek(sinif), el("span", { textContent: metin }));
  const notlar = H.tarihNotlari ?? [];
  return el(
    "details",
    { className: "h3-not" },
    el("summary", { textContent: "Sınırlar yaklaşıktır" }),
    el(
      "div",
      { className: "h3-not-govde" },
      el(
        "ul",
        { className: "h3-lejant" },
        satir("h3-lejant-devlet", "Devlet sınırı: çift çizgi; boya sınır boyunca koyulaşır"),
        satir("h3-lejant-ic", "İç sınır: aynı sahibin illeri arasında"),
        satir("h3-lejant-iddia", "İddia sınırı: isyanda ya da sahipsiz ilin sınırı"),
        satir("h3-lejant-bos", "Sahipsiz il: boyanmamış parşömen"),
        satir("h3-lejant-yaklasik", "Yaklaşık sınır: kaynak kesin çizgi vermiyor"),
        satir("h3-lejant-belirsiz", "Belirsiz: kayıt yok ya da doğrulanamadı"),
        satir("h3-lejant-yol", "Tarihî geçiş: güzergâh yaklaşık"),
      ),
      notlar.length
        ? el(
            "dl",
            { className: "h3-tarih-notlari" },
            ...notlar.flatMap((n) => [
              el("dt", { textContent: n.konu }),
              el("dd", { textContent: n.metin }, n.kaynak || n.guven ? el("small", { textContent: [n.kaynak, n.guven && `güven ${n.guven}`].filter(Boolean).join("; ") }) : null),
            ]),
          )
        : null,
    ),
  );
}

export function haritaKur(kap, { harita: yedek, veri, olaylar }) {
  const H = HARITA ?? yedek;
  const [gx, gy, gw, gh] = H.gorunum;
  const kok = s("svg", {
    class: "harita harita-v3",
    viewBox: `${gx} ${gy} ${gw} ${gh}`,
    role: "group",
    "aria-label": "Rumeli ve Anadolu haritası. Ok tuşlarıyla kaydır, artı ve eksiyle yakınlaştır.",
    tabindex: "0",
    preserveAspectRatio: "xMidYMid meet",
    "data-lod": "0",
  });

  // --- Tanımlar: dokular, desenler, simgeler ---
  const tanim = s("defs", {});
  tanim.append(
    s("pattern", { id: "h3-asi", width: 7, height: 7, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, s("rect", { width: 7, height: 7, class: "h3-asi-zemin" }), s("rect", { width: 2.6, height: 7, class: "h3-asi-cizgi" })),
    s("clipPath", { id: "h3-cerceve" }, s("rect", { x: gx, y: gy, width: gw, height: gh })),
  );
  // Şehzade desenleri: renk + desen (renk körlüğü için). tasarim/desen.js ile aynı dört tür.
  const DESEN = { suleyman: "yatay", mehmed: "capraz", musa: "nokta", isa: "dikey" };
  for (const [p, tur] of Object.entries(DESEN)) {
    const pat = s("pattern", { id: `h3-desen-${p}`, width: 6, height: 6, patternUnits: "userSpaceOnUse", class: `h3-desen h3-desen-${p}` });
    if (tur === "capraz") pat.setAttribute("patternTransform", "rotate(45)");
    if (tur === "nokta") pat.append(s("circle", { cx: 3, cy: 3, r: 1.05 }));
    else pat.append(s("path", { d: tur === "yatay" ? "M0 3H6" : "M3 0V6" }));
    tanim.append(pat);
  }
  tanim.append(...sembolleriAl(IKON_KUMESI, "h3-", HARITA_IKONLARI), ...vinyetSembolleri());
  SEHZADE_SANCAKLARI.forEach((p, i) => tanim.append(...sembolleriAl(SANCAK_METNI[i], `h3-sancak-${p}`)));
  kok.append(tanim);

  const govde = s("g", { class: "h3-govde", "clip-path": "url(#h3-cerceve)" });
  const kat = {};
  // Boya, desen ve sınır tek bir çarpım (multiply) grubundadır: üçü ayrı ayrı çarpılsa üç karışım katmanı olurdu
  // (mobilde her yeniden boyamada pahalı). Grup içinde normal üst üste biner, sonra bütünü parşömenle çarpılır.
  const carpim = s("g", { class: "h3-carpim" });
  for (const ad of ["deniz", "dag", "su", "kiyi", "boya", "desen", "sinir", "yol", "sehir", "yazi", "sus", "ordu", "secim"]) {
    kat[ad] = s("g", { class: `h3-kat h3-kat-${ad}` });
    if (ad === "boya" || ad === "desen" || ad === "sinir") {
      if (!carpim.parentNode) govde.append(carpim);
      carpim.append(kat[ad]);
    } else govde.append(kat[ad]);
  }
  // --- Sayfa: parşömen + suluboya deniz + dağ gölgesi (tek raster); çerçevenin dışı sayfanın kenar boşluğudur ---
  const A = H.sanat;
  const z = A.zemin;
  const zeminDosya = innerWidth * (devicePixelRatio || 1) < 900 ? z.kucuk : z.dosya;
  kok.append(
    s("g", { class: "h3-sayfa" }, s("rect", { x: z.x, y: z.y, width: z.w, height: z.h, class: "h3-sayfa-alt" }), s("image", { href: adres(zeminDosya), x: z.x, y: z.y, width: z.w, height: z.h, preserveAspectRatio: "none" })),
    govde,
  );

  // --- Deniz çizimi (bütün denizlerde aynı kural): rumbalar, kıyıdan sönen su çizgileri, sığlık noktaları, dalgalar ---
  kat.deniz.append(
    s("path", { d: A.rumbalar.yarim, class: "h3-rumba h3-rumba-yarim" }),
    s("path", { d: A.rumbalar.ana, class: "h3-rumba h3-rumba-ana" }),
    ...A.suCizgileri.map((d, i) => s("path", { d, class: `h3-su-cizgisi h3-su-cizgisi-${i + 1}` })),
    s("path", { d: A.noktalar, class: "h3-siglik" }),
    s("path", { d: A.dalgalar, class: "h3-dalga" }),
  );
  // --- Kabartma: elle yerleştirilmiş dağ kümeleri (örtme önceden kırpılmış) ve orman ağaçları ---
  kat.dag.append(
    s("path", { d: A.ormanlar.boya, class: "h3-orman-boya" }),
    s("path", { d: A.daglar.tarama, class: "h3-dag-tarama" }),
    s("path", { d: A.daglar.hat, class: "h3-dag-hat" }),
    s("path", { d: A.ormanlar.govde, class: "h3-orman-govde" }),
    s("path", { d: A.ormanlar.hat, class: "h3-orman-hat" }),
  );
  // --- Göller ve nehirler: ana nehir kaynağından ağzına incelen şerit; ortadaki çizgi uzakta da görünür kalsın ---
  kat.su.append(s("path", { d: A.goller, class: "h3-gol" }), s("path", { d: A.golIc, class: "h3-gol-ic" }), s("path", { d: A.akarsular, class: "h3-akarsu" }));
  for (const n of A.nehirler) kat.su.append(s("path", { d: n.serit, class: `h3-nehir h3-nehir-${n.boy}` }, s("title", {}, n.ad)), s("path", { d: n.orta, class: `h3-nehir-orta h3-nehir-orta-${n.boy}` }));
  // --- Kıyı: kalınlığı değişen mürekkep şeridi; boğazlar küçük ölçekte de açık kalır (mürekkebin üstünde su şeridi) ---
  kat.kiyi.append(s("path", { d: A.kiyi, class: "h3-kiyi" }));
  for (const b of A.bogazlar) {
    const stil = `--h3-kanal:${b.genislik}px;--h3-bogaz-su:${b.renk}`;
    kat.kiyi.append(s("path", { d: b.yol, class: "h3-bogaz-kenar", style: stil }), s("path", { d: b.yol, class: "h3-bogaz-su", style: stil }));
  }

  // Dokunmatikte tek dokunuşla seçim kısa bir süre bekler: ikinci dokunuş gelirse çift dokunma yakınlaştırır ve seçim
  // iptal olur (yoksa ilk dokunuş ülke penceresini açar, ikinci dokunuş pencereye düşer). Fare ve klavye anında seçer.
  let sonIsaretci = "mouse";
  let tekDokunma = 0;
  const dokununcaSec = (secim) => () => {
    clearTimeout(tekDokunma);
    if (sonIsaretci === "touch") tekDokunma = setTimeout(secim, CIFT_DOKUNMA_MS);
    else secim();
  };

  // --- Ülkeler (komşu devletler ve beylikler) ---
  const ulkeEl = {};
  for (const [id, u] of Object.entries(H.ulkeler)) {
    const saray = u.tur === "saray";
    const el = s("path", { d: u.yol, class: saray ? "h3-ulke h3-ulke-saray" : "h3-ulke h3-ulke-cevre", "data-ulke": id });
    el.style.fill = disBoya(id, saray ? 40 : 26);
    if (saray) {
      el.setAttribute("tabindex", "0");
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", u.gorunenAd ?? u.ad);
      el.__ipucu = () => olaylar.ulkeIpucu(id);
      el.classList.add("ipuclu");
      el.addEventListener("click", dokununcaSec(() => olaylar.ulkeSec(id)));
      el.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), olaylar.ulkeSec(id)));
    }
    ulkeEl[id] = el;
    kat.boya.append(el);
  }
  for (const a of H.adalar) {
    const el = s("path", { d: a.yol, class: "h3-ada", "data-ada": a.ad }, s("title", {}, a.belirsiz ? `${a.ad} (belirsiz)` : a.ad));
    if (a.sahip) el.style.fill = disBoya(a.sahip, 26);
    kat.boya.append(el);
  }

  // --- Sınırlar: her komşu çift için ortak kenar; türü (devlet / iç / iddia) her güncellemede seçilir ---
  // Renk bandı (üreticide hazır ofset çizgileri): her yan için dar ve geniş şerit; çizgi kalınlığı 2 × uzaklık, yani
  // şerit sınırdan başlar. Bant boya katmanında, illerin üstünde çarpılır; rengi ve görünürlüğü guncelle() verir.
  const bantKat = s("g", { class: "h3-bantlar" });
  const [bantDar, bantGenis] = A.bantUzaklik;
  const bantYolu = (d, i) => (d ? s("path", { d, class: i ? "h3-bant h3-bant-genis" : "h3-bant h3-bant-dar", style: `stroke-width:${2 * (i ? bantGenis : bantDar)}px` }) : null);
  const sinirEl = H.sinirlar.map((b, i) => {
    const g = s("g", { class: b.yaklasik ? "h3-sinir h3-sinir-yaklasik" : "h3-sinir", "data-a": b.a, "data-b": b.b }, s("path", { d: b.yol, class: "h3-sinir-alt" }), s("path", { d: b.yol, class: "h3-sinir-ust" }));
    kat.sinir.append(g);
    const bant = (A.bantlar[i] ?? [[], []]).map((yan) => {
      const ogeler = yan.map(bantYolu).filter(Boolean);
      const yg = s("g", { class: "h3-bant-yan" }, ...ogeler.reverse());
      bantKat.append(yg);
      return yg;
    });
    return { ...b, g, bant };
  });

  // --- Boğaz geçişleri ve deniz yolları ---
  const cizgi = (noktalar) => "M" + noktalar.map((p) => p.join(" ")).join("L");
  for (const y of H.denizYollari) kat.yol.append(s("path", { d: cizgi(y.cizgi), class: y.cizgi.length > 2 ? "h3-deniz-yolu" : "h3-gecit" }, s("title", {}, y.not ? `${y.ad}: ${y.not}` : y.ad)));
  for (const b of H.bogazlar) kat.yol.append(s("path", { d: cizgi(b.cizgi), class: "h3-gecit h3-bogaz", "data-bogaz": b.ad }, s("title", {}, b.ad)));
  // Tarihî geçişler (veri/harita-v3-tarih.json'daki notlar): güzergâh yaklaşık; yalnız uçlar ve duraklar kaynakta.
  if (H.tarihiYollar?.length) {
    tanim.append(s("marker", { id: "h3-ok", viewBox: "0 0 8 8", refX: 6, refY: 4, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse", markerUnits: "userSpaceOnUse" }, s("path", { d: "M0 0L8 4L0 8z", class: "h3-tarihi-ok" })));
    for (const y of H.tarihiYollar) kat.yol.append(s("path", { d: cizgi(y.cizgi), class: "h3-tarihi-yol", "data-yil": y.yil, ...(y.ok ? { "marker-end": "url(#h3-ok)" } : {}) }, s("title", {}, `${y.ad} (güzergâh yaklaşık)`)));
  }

  // --- İşaretler: ekranda sabit boyda kalır (ölçeğe ters ölçeklenir) ---
  const isaretler = []; // { el, x, y, kutu, lod? }
  // Şehir işareti atlas vinyetidir (önem sırasıyla İstanbul > payitaht > il merkezi); altında kâğıt halesi. Kale
  // kipinde yerine yuvarlak rozet ve sur simgesi gelir (bilgi taşır). Kutu, çakışma hesabı içindir.
  const isaret = (sinif, vinyet, x, y, boy = 20) => {
    const r = boy * 0.62;
    const g = s(
      "g",
      { class: `h3-isaret ${sinif}`, "data-vinyet": vinyet },
      s("ellipse", { rx: boy * 0.5, ry: boy * 0.36, cy: boy * 0.06, class: "h3-vinyet-hale" }),
      s("circle", { r: 9.5, class: "h3-isaret-zemin" }),
      s("use", { href: `#h3-v-${vinyet}`, x: -boy / 2, y: -boy / 2, width: boy, height: boy }),
    );
    g.lastChild.__boy = boy;
    isaretler.push({ el: g, x, y, kutu: [-r, -r * 0.8, r, r * 0.7] });
    return g;
  };

  // --- Etiketler: öncelik sırası çakışmada kimin kalacağını belirler (küçük sayı önce yerleşir) ---
  const etiketler = []; // { el, oncelik, lod, adaylar? }
  // nokta: yazının ait olduğu yer (şehir, kasaba, ada). Yazı çakışmadan uzağa kayarsa oraya ince bir kılavuz çizilir.
  const yazi = (sinif, x, y, metin, { oncelik, lod = 0, veri: dv = {}, nokta = null } = {}) => {
    const el = s("text", { x, y, class: `h3-etiket ${sinif}`, ...dv }, metin);
    etiketler.push({ el, oncelik, lod, x, y, nokta });
    kat.yazi.append(el);
    return el;
  };
  // Kaydı olmayan ya da belirsiz ad: yanına soru işareti (lejantta açıklanır).
  const belirsizIsaret = (el) => {
    el.append(s("tspan", { class: "h3-belirsiz", dx: "0.15em" }, "?"));
    el.setAttribute("data-belirsiz", "");
  };
  const yolluYazi = (sinif, yolId, d, metin, { oncelik, lod = 0 } = {}) => {
    tanim.append(s("path", { id: yolId, d }));
    const el = s("text", { class: `h3-etiket ${sinif}` }, s("textPath", { href: `#${yolId}`, startOffset: "50%", "text-anchor": "middle" }, metin));
    etiketler.push({ el, oncelik, lod, sabit: true });
    kat.yazi.append(el);
    return el;
  };

  const kilavuzKat = s("g", { class: "h3-kilavuzlar" });
  kat.yazi.append(kilavuzKat);
  H.denizler.forEach((d, i) => yolluYazi("h3-yazi-deniz", `h3-deniz-yolu-${i}`, d.yol, d.ad, { oncelik: 1, lod: d.ad === "Marmara" ? 1 : 0 }));
  H.bogazEtiketleri.forEach((b, i) => yolluYazi("h3-yazi-bogaz", `h3-bogaz-yolu-${i}`, b.yol, b.ad, { oncelik: 7, lod: 2 }));
  // Bölge (ülke) adları: büyük harf, aralıklı, üreticideki hafif yay boyunca (sanat.bolgeYazilari). Yay, yazının
  // en uzak görünümdeki boyundan uzundur; yazı ortada durur. Çakışmada eğri yazı da aday yerlere kayar (transform).
  for (const [id, u] of Object.entries(H.ulkeler)) {
    const saray = u.tur === "saray";
    (u.etiketler ?? [{ ad: u.gorunenAd ?? u.ad, nokta: u.etiket }]).forEach((e, i) => {
      const sinif = saray ? "h3-yazi-ulke h3-yazi-saray" : "h3-yazi-ulke";
      const yay = A.bolgeYazilari?.[id]?.[i];
      let el;
      if (yay) {
        const yolId = `h3-bolge-yolu-${id}-${i}`;
        tanim.append(s("path", { id: yolId, d: yay }));
        el = s("text", { class: `h3-etiket ${sinif} h3-yazi-egri`, "data-ulke-yazi": id }, s("textPath", { href: `#${yolId}`, startOffset: "50%", "text-anchor": "middle" }, e.ad));
        etiketler.push({ el, oncelik: saray ? 3 : 4, lod: 0, x: e.nokta[0], y: e.nokta[1], egri: true });
        kat.yazi.append(el);
        if (e.belirsiz) belirsizIsaret(el.firstChild);
      } else {
        el = yazi(sinif, e.nokta[0], e.nokta[1], e.ad, { oncelik: saray ? 3 : 4, veri: { "data-ulke-yazi": id } });
        if (e.belirsiz) belirsizIsaret(el);
      }
    });
  }
  for (const a of H.adalar) {
    if (!a.etiket) continue;
    const el = yazi("h3-yazi-ada", a.etiket[0], a.etiket[1] + 12, a.ad, { oncelik: 6, lod: 1, nokta: a.etiket });
    if (a.belirsiz) belirsizIsaret(el);
  }

  // İstanbul: Bizans'ın şehri. Simgeye basmak Bizans'ı seçer.
  const ist = H.ulkeler.bizans?.sehir;
  if (ist) {
    const el = isaret("h3-sehir h3-istanbul ipuclu", "istanbul", ist.nokta[0], ist.nokta[1], 44);
    el.setAttribute("data-sehir", "istanbul");
    el.append(s("title", {}, `${ist.ad} (Bizans)`));
    el.__ipucu = () => olaylar.ulkeIpucu("bizans");
    el.addEventListener("click", dokununcaSec(() => olaylar.ulkeSec("bizans")));
    kat.sehir.append(el);
    yazi("h3-yazi-sehir h3-yazi-istanbul", ist.etiket[0], ist.etiket[1] - 4, ist.ad, { oncelik: 2.5, veri: { "data-yazi": "istanbul" }, nokta: ist.nokta });
  }

  // --- İller ---
  // İl merkezi: tarih denetimi başka bir şehir gösterdiyse (Sivas ilinde Tokat) şehir işareti ve ordular oradadır.
  const merkezNoktasi = (id) => (H.iller[id].merkez ?? H.iller[id].sehir).nokta;
  const ilEl = {};
  const ilDesen = {};
  const ilEk = {};
  const sehirEl = {};
  for (const id of veri.bolgeSirasi) {
    const il = H.iller[id];
    const tanimIl = veri.bolge[id];
    const el = s("path", { d: il.yol, class: "h3-il", "data-il": id, tabindex: "0", role: "button", "aria-label": tanimIl.ad });
    el.__ipucu = () => olaylar.ilIpucu(id);
    el.classList.add("ipuclu");
    el.addEventListener("click", dokununcaSec(() => olaylar.ilSec(id)));
    el.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), olaylar.ilSec(id)));
    el.addEventListener("focus", () => gorunurYap(id));
    ilEl[id] = el;
    kat.boya.append(el);
    ilDesen[id] = s("path", { d: il.yol, class: "h3-il-desen" });
    kat.desen.append(ilDesen[id]);
    const merkez = il.merkez ?? il.sehir;
    sehirEl[id] = isaret("h3-sehir", tanimIl.payitaht ? "payitaht" : "sehir", merkez.nokta[0], merkez.nokta[1], tanimIl.payitaht ? 28 : 22);
    kat.sehir.append(sehirEl[id]);
    const ad = yazi("h3-yazi-il", il.etiket[0], il.etiket[1], tanimIl.kisa, { oncelik: 2, veri: { "data-il-yazi": id } });
    ilEk[id] = s("tspan", { x: il.etiket[0], dy: "1.15em", class: "h3-yazi-il-ek" });
    if (il.belirsiz) belirsizIsaret(ad);
    ad.append(ilEk[id]);
    if (merkez.ad && merkez.ad !== tanimIl.kisa) yazi("h3-yazi-sehir", merkez.nokta[0], merkez.nokta[1] + 16, merkez.ad, { oncelik: 5, lod: 1, nokta: merkez.nokta });
  }
  kat.boya.append(bantKat);

  // --- Yer adları (tarih denetimi): küçük nokta ve ad; uzakta gizli ---
  for (const y of H.yerler ?? []) {
    const g = s("g", { class: "h3-isaret h3-yer", "data-yer": y.ad }, s("circle", { r: 3.2, class: "h3-yer-nokta" }), s("title", {}, y.not ? `${y.ad}: ${y.not}` : y.ad));
    isaretler.push({ el: g, x: y.nokta[0], y: y.nokta[1], kutu: [-4, -4, 4, 4], lod: y.lod ?? 1 });
    kat.sehir.append(g);
    yazi("h3-yazi-sehir h3-yazi-yer", y.nokta[0], y.nokta[1] + 11, y.ad, { oncelik: 6.5, lod: y.lod ?? 1, nokta: y.nokta });
  }
  for (const y of H.tarihiYollar ?? []) {
    const [a, b] = [y.cizgi[0], y.cizgi[y.cizgi.length - 1]];
    const orta = y.cizgi.length > 2 ? y.cizgi[1] : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    yazi("h3-yazi-yol", orta[0], orta[1] - 9, y.yil, { oncelik: 6, lod: y.ok ? 0 : 1 });
  }

  // --- Süsler (harita-v3-sus.js): kadırga ve yelkenliler, rüzgâr gülleri, kartuş, ölçek; yerleri üreticideki
  // sanat.sus alanları (dalga, nokta ve rumba bu alanlara girmez). Kartuş yakında (LOD 2) söner: haritayla büyür.
  const SUS = A.sus;
  for (const gemi of SUS.gemiler ?? []) kat.sus.append(gemiCiz(gemi));
  // Ölçek kartuşun içindedir: eşit aralıklı izdüşümde 41° enlemde 1 birim ≈ 1,47 km (yatay) — 100 km ≈ 68 birim.
  kat.sus.append(pusulaCiz(SUS.pusula), pusulaCiz(SUS.pusula2, { yalin: true }), kartusCiz(SUS.kartus, "Rumeli ve Anadolu", "Fetret Devri · 1402–1413", H.izdusum?.kmBirim ?? 1.47));
  // Grok'un süs çizimleri (PARTİ 12) gelince: sanat.susResmi = { dosya, x, y, w, h } çarpılarak bindirilir.
  if (A.susResmi) kat.sus.append(s("image", { href: adres(A.susResmi.dosya), x: A.susResmi.x, y: A.susResmi.y, width: A.susResmi.w, height: A.susResmi.h, class: "h3-sus-resmi", preserveAspectRatio: "none" }));
  // Çift çerçeve, derece cetveli ve köşe süsleri: gövdenin kırpmasının dışında, en üstte.
  kok.append(cerceveCiz([gx, gy, gw, gh], H.izdusum));

  const not = notKur(H);
  doldur(kap, kok, not);

  // --- Görünüm: kayıtlı viewBox (g) ve hareket sırasındaki CSS dönüşümü ---
  let g = { x: gx, y: gy, w: gw, h: gh };
  let hedef = null; // hareket sürerken varılacak viewBox
  const enKucuk = gw / 6;
  const sinirla = (v) => {
    const w = Math.max(enKucuk, Math.min(gw, v.w));
    const h = (w * gh) / gw;
    return { x: Math.max(gx, Math.min(gx + gw - w, v.x)), y: Math.max(gy, Math.min(gy + gh - h, v.y)), w, h };
  };
  // Kabın ölçüsü kullanılır: hareket sırasında svg'nin kendi kutusu CSS dönüşümüyle değişir.
  const yerlesim = (v = g) => {
    const r = kap.getBoundingClientRect();
    const olc = Math.min(r.width / v.w, r.height / v.h) || 1;
    return { r, olc, bx: (r.width - v.w * olc) / 2, by: (r.height - v.h * olc) / 2 };
  };
  const noktaya = (olay, v = g) => {
    const { r, olc, bx, by } = yerlesim(v);
    return { x: v.x + (olay.clientX - r.left - bx) / olc, y: v.y + (olay.clientY - r.top - by) / olc };
  };

  let kare = 0;
  const onizle = () => {
    kare = 0;
    if (!hedef) return;
    const { olc, bx, by } = yerlesim(g);
    const k = g.w / hedef.w;
    const tx = bx * (1 - k) + k * olc * (g.x - hedef.x);
    const ty = by * (1 - k) + k * olc * (g.y - hedef.y);
    kok.classList.add("h3-hareket");
    kok.style.transform = `translate(${tx}px, ${ty}px) scale(${k})`;
  };
  const hareket = (v) => {
    hedef = sinirla(v);
    if (!kare) kare = requestAnimationFrame(onizle);
  };
  let islemeZamani = 0;
  const isle = () => {
    clearTimeout(islemeZamani);
    if (kare) {
      cancelAnimationFrame(kare);
      kare = 0;
    }
    if (hedef) g = hedef;
    hedef = null;
    kok.style.transform = "";
    kok.classList.remove("h3-hareket");
    kok.setAttribute("viewBox", `${g.x} ${g.y} ${g.w} ${g.h}`);
    olcekIste();
  };
  const yakinlas = (carpan, merkez, hemen = true) => {
    const v = hedef ?? g;
    const m = merkez ?? { x: v.x + v.w / 2, y: v.y + v.h / 2 };
    const w = Math.max(enKucuk, Math.min(gw, v.w / carpan));
    const oran = w / v.w;
    hareket({ x: m.x - (m.x - v.x) * oran, y: m.y - (m.y - v.y) * oran, w, h: (w * gh) / gw });
    if (hemen) isle();
  };
  const ortala = (x, y) => {
    const v = hedef ?? g;
    hareket({ ...v, x: x - v.w / 2, y: y - v.h / 2 });
    isle();
  };
  function gorunurYap(id) {
    const [x, y] = H.iller[id].etiket;
    if (x < g.x || x > g.x + g.w || y < g.y || y > g.y + g.h) ortala(x, y);
  }

  kok.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      yakinlas(e.deltaY < 0 ? 1.2 : 1 / 1.2, noktaya(e, hedef ?? g), false);
      clearTimeout(islemeZamani);
      islemeZamani = setTimeout(isle, 140);
    },
    { passive: false },
  );
  kok.addEventListener("keydown", (e) => {
    if (e.target !== kok) return;
    const adim = (hedef ?? g).w * 0.12;
    const v = { ...(hedef ?? g) };
    if (e.key === "ArrowLeft") v.x -= adim;
    else if (e.key === "ArrowRight") v.x += adim;
    else if (e.key === "ArrowUp") v.y -= adim;
    else if (e.key === "ArrowDown") v.y += adim;
    else if (e.key === "+" || e.key === "=") return e.preventDefault(), yakinlas(1.4);
    else if (e.key === "-" || e.key === "_") return e.preventDefault(), yakinlas(1 / 1.4);
    else if (e.key === "0") return e.preventDefault(), sifirla();
    else return;
    e.preventDefault();
    hareket(v);
    isle();
  });

  const parmak = new Map();
  let surukleme = null;
  let cimdik = null;
  let sonDokunma = null;
  kok.addEventListener("pointerdown", (e) => {
    sonIsaretci = e.pointerType;
    if (hedef && !parmak.size) isle();
    parmak.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (parmak.size === 1) surukleme = { x: e.clientX, y: e.clientY, v: { ...g }, yol: 0 };
    if (parmak.size === 2) {
      const [a, b] = [...parmak.values()];
      cimdik = { mesafe: Math.hypot(a.x - b.x, a.y - b.y), v: { ...(hedef ?? g) }, merkez: noktaya({ clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 }) };
      surukleme = null;
    }
  });
  kok.addEventListener("pointermove", (e) => {
    if (!parmak.has(e.pointerId)) return;
    parmak.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (cimdik && parmak.size === 2) {
      const [a, b] = [...parmak.values()];
      const mesafe = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
      const w = Math.max(enKucuk, Math.min(gw, (cimdik.v.w * cimdik.mesafe) / mesafe));
      const oran = w / cimdik.v.w;
      const m = cimdik.merkez;
      hareket({ x: m.x - (m.x - cimdik.v.x) * oran, y: m.y - (m.y - cimdik.v.y) * oran, w, h: (w * gh) / gw });
      return;
    }
    if (!surukleme) return;
    const dx = e.clientX - surukleme.x;
    const dy = e.clientY - surukleme.y;
    surukleme.yol = Math.max(surukleme.yol, Math.hypot(dx, dy));
    if (surukleme.yol < 6) return;
    kok.classList.add("suruklenir");
    const { olc } = yerlesim(surukleme.v);
    hareket({ ...surukleme.v, x: surukleme.v.x - dx / olc, y: surukleme.v.y - dy / olc });
  });
  const birak = (e) => {
    if (!parmak.has(e.pointerId)) return;
    parmak.delete(e.pointerId);
    if (parmak.size < 2) cimdik = null;
    if (parmak.size) return;
    const surukledi = surukleme && surukleme.yol >= 6;
    // Sürüklemenin sonunda tıklama sayılmasın.
    if (surukledi) kok.addEventListener("click", (t) => t.stopPropagation(), { capture: true, once: true });
    // Çift dokunma: yakınlaştır.
    if (e.type === "pointerup" && e.pointerType !== "mouse" && !surukledi) {
      const simdi = performance.now();
      if (sonDokunma && simdi - sonDokunma.t < CIFT_DOKUNMA_MS && Math.hypot(e.clientX - sonDokunma.x, e.clientY - sonDokunma.y) < 30) {
        sonDokunma = null;
        surukleme = null;
        // İlk dokunuşun bekleyen seçimi ve bu dokunuşun tıklaması iptal: çift dokunma yalnız yakınlaştırır.
        clearTimeout(tekDokunma);
        kok.addEventListener("click", (t) => t.stopPropagation(), { capture: true, once: true });
        return yakinlas(2, noktaya(e));
      }
      sonDokunma = { t: simdi, x: e.clientX, y: e.clientY };
    }
    surukleme = null;
    kok.classList.remove("suruklenir");
    if (hedef) isle();
  };
  kok.addEventListener("pointerup", birak);
  kok.addEventListener("pointercancel", birak);
  kok.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && birak(e));
  kok.addEventListener("dblclick", (e) => {
    e.preventDefault();
    if (sonIsaretci !== "mouse") return; // dokunmatikte çift dokunma pointerup'ta işlendi
    yakinlas(2, noktaya(e));
  });
  new ResizeObserver(() => olcekIste()).observe(kap);

  // --- Ölçek: yazılar ve işaretler ekranda sabit boyda; ayrıntı düzeyi; çakışma ---
  let olcek = 0;
  // Aynı karede gelen istekler (görünüm, boyut, yazı tipi, durum güncellemesi) tek yerleşime iner; boyamadan önce çalışır.
  let olcekKare = 0;
  function olcekIste() {
    if (!olcekKare)
      olcekKare = requestAnimationFrame(() => {
        olcekKare = 0;
        olcekUygula();
      });
  }
  function olcekUygula() {
    const { olc } = yerlesim(g);
    if (!olc || !Number.isFinite(olc)) return;
    olcek = olc;
    kok.style.setProperty("--h3-olcek", String(olc));
    const lod = olc < LOD_ESIK[0] ? 0 : olc < LOD_ESIK[1] ? 1 : 2;
    kok.dataset.lod = String(lod);
    const k = 1 / Math.max(0.35, Math.min(olc, 3));
    for (const i of isaretler) {
      i.el.setAttribute("transform", `translate(${i.x} ${i.y}) scale(${k})`);
      if (i.lod) i.el.classList.toggle("h3-gizli", i.lod > lod);
    }
    for (const o of orduIsaretleri) o.el.setAttribute("transform", `translate(${o.x} ${o.y}) scale(${k})`);
    cakismaCoz();
  }

  const ADAYLAR = [[0, 0], [0, -14], [0, 14], [-34, 0], [34, 0], [0, -26], [0, 26], [-34, -14], [34, -14], [-34, 14], [34, 14], [-52, 0], [52, 0], [0, -38], [0, 38]];
  function yaziyiTasi(e, dx, dy) {
    if (e.egri) {
      if (dx || dy) e.el.setAttribute("transform", `translate(${dx} ${dy})`);
      else e.el.removeAttribute("transform");
      return;
    }
    e.el.setAttribute("x", String(e.x + dx));
    e.el.setAttribute("y", String(e.y + dy));
    for (const t of e.el.querySelectorAll("tspan[x]")) t.setAttribute("x", String(e.x + dx));
  }

  /** Çakışma: yazılar öncelik sırasıyla yerleşir; önce yerleşen yazıya ya da işarete değen yazı gizlenir.
   *  Yazma ve ölçme iç içe geçmez: görünecek yazılar yerine döner, hepsi bir düzen hesabıyla ölçülür, aday yerler
   *  ölçülen kutunun kaydırılmasıyla hesaplanır ve sonuç en sonda yazılır. */
  function cakismaCoz() {
    const lod = Number(kok.dataset.lod);
    const pay = 2 / (olcek || 1);
    const k = 1 / Math.max(0.35, Math.min(olcek, 3));
    const sirali = [...etiketler].sort((a, b) => a.oncelik - b.oncelik);
    for (const e of sirali) {
      const gorunur = e.lod <= lod;
      e.el.classList.toggle("h3-gizli", !gorunur);
      if (gorunur && e.kayik) {
        yaziyiTasi(e, 0, 0);
        e.kayik = false;
      }
    }

    const engeller = [];
    const kutu = (b, dx = 0, dy = 0) => ({ x: b.x + dx - pay, y: b.y + dy - pay, x2: b.x + b.width + dx + pay, y2: b.y + b.height + dy + pay });
    const carpar = (a) => engeller.some((b) => a.x < b.x2 && a.x2 > b.x && a.y < b.y2 && a.y2 > b.y);
    // İşaretler (şehir, ordu) yazılardan önce yerleşir; yazı onların üstüne binmez.
    for (const i of [...isaretler, ...orduIsaretleri]) {
      if (i.lod > lod) continue;
      const [a, b, c, d] = i.kutu;
      engeller.push({ x: i.x + a * k, y: i.y + b * k, x2: i.x + c * k, y2: i.y + d * k });
    }
    // Süsler (kartuş, pusula, ölçek) ve haritanın üstünde duran kutular (kip düğmeleri, yakınlık düğmeleri, lejant,
    // sınır notu) da engeldir: yazı onların altında kalmasın. Kutular ekran pikselinden harita birimine çevrilir.
    for (const el of kat.sus.querySelectorAll(".h3-kartus-grup, .h3-pusula, .h3-gemi")) {
      if (el.classList.contains("h3-kartus-grup") && lod === 2) continue; // yakında kartuş gizlidir
      const b = el.getBBox();
      const m = el.transform.baseVal.consolidate()?.matrix;
      if (!m) engeller.push(kutu(b));
      else {
        const k1 = new DOMPoint(b.x, b.y).matrixTransform(m);
        const k2 = new DOMPoint(b.x + b.width, b.y + b.height).matrixTransform(m);
        engeller.push(kutu({ x: Math.min(k1.x, k2.x), y: Math.min(k1.y, k2.y), width: Math.abs(k2.x - k1.x), height: Math.abs(k2.y - k1.y) }));
      }
    }
    const ctm = kok.getScreenCTM();
    if (ctm) {
      const ters = ctm.inverse();
      for (const el of [not, ...(kap.parentElement?.querySelectorAll(".harita-modlari, .harita-yakinlik, .lejant") ?? [])]) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const a = new DOMPoint(r.left, r.top).matrixTransform(ters);
        const b = new DOMPoint(r.right, r.bottom).matrixTransform(ters);
        engeller.push({ x: Math.min(a.x, b.x) - pay, y: Math.min(a.y, b.y) - pay, x2: Math.max(a.x, b.x) + pay, y2: Math.max(a.y, b.y) + pay });
      }
    }
    const gorunenler = sirali.filter((e) => e.lod <= lod).map((e) => ({ e, b: e.el.getBBox() }));

    // Yerleşim adayları (ekran pikseli): kendi yeri, sonra yukarı, aşağı, sola, sağa (yalnız düz yazılar).
    for (const y of gorunenler) {
      y.yer = null;
      for (const [ax, ay] of y.e.sabit ? [[0, 0]] : ADAYLAR) {
        const a = kutu(y.b, ax * k, ay * k);
        if (!carpar(a)) {
          y.yer = [ax * k, ay * k];
          y.kutu = a;
          engeller.push(a);
          break;
        }
      }
    }

    bosalt(kilavuzKat);
    for (const { e, yer, kutu: kk } of gorunenler) {
      if (!yer) e.el.classList.add("h3-gizli");
      else if (yer[0] || yer[1]) {
        yaziyiTasi(e, yer[0], yer[1]);
        e.kayik = true;
        // Uzağa kayan yer adına kılavuz: yerin noktasından yazının kutusunun en yakın noktasına.
        if (e.nokta && Math.hypot(yer[0], yer[1]) >= 30 * k) {
          const [nx, ny] = e.nokta;
          const hx = Math.max(kk.x + pay, Math.min(kk.x2 - pay, nx));
          const hy = Math.max(kk.y + pay, Math.min(kk.y2 - pay, ny));
          const uz = Math.hypot(hx - nx, hy - ny);
          if (uz > 8 * k) {
            const bx = nx + ((hx - nx) / uz) * 5 * k;
            const by = ny + ((hy - ny) / uz) * 5 * k;
            kilavuzKat.append(s("line", { x1: bx, y1: by, x2: hx, y2: hy, class: "h3-kilavuz" }));
          }
        }
      }
    }
    kok.dataset.cakisma = "0";
  }

  // --- Boyama ---
  const ilRengi = (durum, id, mod) => {
    const b = durum.bolgeler[id];
    if (mod === "sadakat") {
      const bey = veri.beyBolgesi[id];
      if (!bey || !durum.aktorler[bey]?.hayatta) return "var(--rampa-sadakat-50)";
      return rampa(durum.aktorler[bey].sadakat[durum.oyuncu], RAMPA_SADAKAT);
    }
    if (mod === "gelir") return rampa(ilGeliri(durum, veri, id), RAMPA_GELIR);
    if (mod === "kale") return rampa(b.kale, RAMPA_KALE);
    if (mod === "arazi") return `var(${ARAZI[veri.bolge[id].arazi] ?? "--arazi-ova"})`;
    if (b.asi) return "url(#h3-asi)";
    if (!b.sahip) return "none"; // sahipsiz il boyasız parşömendir; sınırı kesiklidir
    if (veri.sehzade[b.sahip]) return sehzadeBoya(b.sahip, veri.sehzade[b.sahip].renk);
    return disBoya(b.sahip);
  };
  /** Bandın rengi: sahibi olan (isyanda olmayan) il ya da ülke; yoksa bant yok. */
  const bantRengi = (durum, id, oran) => {
    if (!H.iller[id]) return disBoya(id, oran);
    const b = durum.bolgeler[id];
    if (b.asi || !b.sahip) return null;
    return veri.sehzade[b.sahip] ? sehzadeBoya(b.sahip, veri.sehzade[b.sahip].renk, oran) : disBoya(b.sahip, oran);
  };
  const sahibi = (durum, id) => {
    if (H.iller[id]) {
      const b = durum.bolgeler[id];
      if (b.asi) return `asi:${id}`;
      return b.sahip ?? `bos:${id}`;
    }
    return id; // ülke kendi kendinin sahibi
  };
  const iddiali = (durum, id) => Boolean(H.iller[id] && (durum.bolgeler[id].asi || !durum.bolgeler[id].sahip));

  const orduIsaretleri = [];
  const kusatmaSuresi = typeof savas.kusatmaSuresi === "function" ? savas.kusatmaSuresi : (kale) => Math.max(1, kale - 1);

  /** Aynı noktadaki ordular yan yana dizilir (üst üste binmez); dizi şehrin üstünde ortalanır. */
  function orduDizisi(liste, x, y, kurucu) {
    const ARALIK = 30;
    liste.forEach((p, i) => {
      const dx = (i - (liste.length - 1) / 2) * ARALIK;
      const el = kurucu(p, i);
      const kayit = { el, x, y, kutu: [dx - 13, -35, dx + 13, 2] };
      el.firstChild?.setAttribute?.("transform", `translate(${dx} -22)`);
      orduIsaretleri.push(kayit);
      kat.ordu.append(el);
    });
  }
  function orduRozeti(p, asker, { surgun = false } = {}) {
    const renk = veri.sehzade[p]?.renk ?? "#555555";
    const ic = s(
      "g",
      { class: surgun ? "h3-ordu-ic h3-ordu-surgun" : "h3-ordu-ic", style: `--h3-ordu:var(--sehzade-${p}, ${renk})` },
      s("path", { d: "M-12 -12 H12 V6 L0 12 L-12 6 Z", class: "h3-ordu-kalkan" }),
      SEHZADE_SANCAKLARI.includes(p) ? s("use", { href: `#h3-sancak-${p}`, x: -8, y: -10, width: 16, height: 16, class: "h3-ordu-sancak" }) : null,
    );
    if (asker !== null && asker !== undefined) ic.append(s("rect", { x: -11, y: 12, width: 22, height: 11, rx: 2, class: "h3-ordu-kutu" }), s("text", { x: 0, y: 20.6, class: "h3-ordu-yazi" }, sayi(asker)));
    return s("g", { class: "h3-ordu" }, ic);
  }

  function guncelle(durum, { mod = "siyasi", seciliIl = null, hedefler = {}, tehdit = {} } = {}) {
    kok.setAttribute("data-mod", mod);
    for (const id of veri.bolgeSirasi) {
      const b = durum.bolgeler[id];
      const el = ilEl[id];
      el.style.fill = ilRengi(durum, id, mod);
      el.classList.toggle("secili", id === seciliIl);
      el.classList.toggle("benim", b.sahip === durum.oyuncu);
      el.classList.toggle("hedef-sefer", hedefler[id] === "sefer");
      el.classList.toggle("hedef-intikal", hedefler[id] === "intikal");
      el.classList.toggle("kusatmada", Boolean(durum.kusatmalar[id]));
      el.classList.toggle("tehdit-altinda", Boolean(tehdit?.[id]));
      const desenli = mod === "siyasi" && !b.asi && b.sahip && veri.sehzade[b.sahip] && b.sahip in DESEN;
      ilDesen[id].style.fill = desenli ? `url(#h3-desen-${b.sahip})` : "none";
      ilDesen[id].style.color = desenli ? `var(--sehzade-${b.sahip}, ${veri.sehzade[b.sahip].renk})` : "";
      // Kale kipinde şehir işareti sur düzeyini gösterir.
      const use = sehirEl[id].querySelector("use");
      const ub = mod === "kale" ? 15 : use.__boy;
      use.setAttribute("href", mod === "kale" ? `#h3-ikon-kale-${Math.max(1, Math.min(4, Math.round(b.kale) || 1))}` : `#h3-v-${sehirEl[id].dataset.vinyet}`);
      for (const [ad, v] of [["x", -ub / 2], ["y", -ub / 2], ["width", ub], ["height", ub]]) use.setAttribute(ad, String(v));
      let ek = "";
      if (mod === "gelir") ek = `${sayi(ilGeliri(durum, veri, id))} akçe${b.yikim ? ` · yıkım ${sayi(b.yikim)}` : ""}`;
      else if (mod === "kale") ek = `sur ${b.kale}${b.huzursuzluk >= 3 ? ` · huzursuz ${sayi(b.huzursuzluk)}` : ""}`;
      else if (mod === "sadakat") {
        const bey = veri.beyBolgesi[id];
        ek = bey && durum.aktorler[bey]?.hayatta ? `${veri.aktor[bey].ad.split(" ")[0]} ${Math.round(durum.aktorler[bey].sadakat[durum.oyuncu])}` : "";
      } else if (mod === "arazi") ek = { ova: "ova", kiyi: "kıyı", dag: "dağlık" }[veri.bolge[id].arazi] ?? "";
      else if (b.asi) ek = b.asi.ad;
      else if (b.sahip && !veri.sehzade[b.sahip]) ek = veri.aktor[b.sahip]?.ad.split(" ")[0] ?? "";
      ilEk[id].textContent = ek;
    }
    // Sınır türü: iki yanın sahibi aynıysa iç sınır; biri isyanda ya da sahipsizse iddia (kesikli); değilse devlet sınırı.
    for (const b of sinirEl) {
      const sa = sahibi(durum, b.a);
      const sb = sahibi(durum, b.b);
      const tur = iddiali(durum, b.a) || iddiali(durum, b.b) ? "iddia" : sa === sb ? "ic" : "devlet";
      b.g.setAttribute("data-tur", tur);
      b.g.classList.toggle("h3-sinir-benim", tur === "devlet" && (sa === durum.oyuncu || sb === durum.oyuncu));
      [b.a, b.b].forEach((id, k) => {
        const yan = b.bant[k];
        const boyali = tur !== "ic" && bantRengi(durum, id, 0) !== null;
        yan.style.display = boyali ? "" : "none";
        if (boyali) for (const el of yan.children) el.style.stroke = bantRengi(durum, id, BANT_ORAN[el.classList.contains("h3-bant-genis") ? 1 : 0]);
      });
    }
    bosalt(kat.secim);
    if (seciliIl) kat.secim.append(s("path", { d: H.iller[seciliIl].yol, class: "h3-secim-dis" }), s("path", { d: H.iller[seciliIl].yol, class: "h3-secim-ic" }));

    // Ordular, kuşatmalar, yürüyüşler, sürgünler.
    bosalt(kat.ordu);
    orduIsaretleri.length = 0;
    const ildeki = {};
    for (const p of veri.sehzadeSirasi) {
      const x = durum.sehzadeler[p];
      if (x.hayatta && x.durum === "hukumdar" && x.konum) (ildeki[x.konum] ??= []).push(p);
    }
    for (const [il, liste] of Object.entries(ildeki)) {
      const [x, y] = merkezNoktasi(il);
      orduDizisi(liste, x, y, (p) => {
        const asker = Math.round(durum.sehzadeler[p].asker);
        const el = orduRozeti(p, asker);
        el.classList.toggle("h3-ordu-oyuncu", p === durum.oyuncu);
        el.setAttribute("data-ordu", p);
        el.append(s("title", {}, `${veri.sehzade[p].ad}: ${asker} bölük`));
        return el;
      });
    }
    for (const p of veri.sehzadeSirasi) {
      const y = durum.sehzadeler[p].yuruyus;
      if (!y || !y.nereden || !H.iller[y.nereden] || !H.iller[y.hedef]) continue;
      if (p !== durum.oyuncu && durum.bolgeler[y.hedef].sahip !== durum.oyuncu) continue;
      const [x1, y1] = merkezNoktasi(y.nereden);
      const [x2, y2] = merkezNoktasi(y.hedef);
      const boy = Math.hypot(x2 - x1, y2 - y1) || 1;
      const ux = x2 - ((x2 - x1) / boy) * 16;
      const uy = y2 - ((y2 - y1) / boy) * 16;
      const aci = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
      kat.yol.querySelectorAll(`[data-yuruyus="${p}"]`).forEach((el) => el.remove());
      kat.yol.append(
        s(
          "g",
          { class: ["h3-yuruyus", p === durum.oyuncu ? "h3-yuruyus-benim" : "h3-yuruyus-dusman", y.tip === "sefer" ? "h3-yuruyus-sefer" : ""].join(" "), style: `color:var(--sehzade-${p}, ${veri.sehzade[p].renk})`, "data-yuruyus": p },
          s("line", { class: "h3-yuruyus-kilif", x1, y1, x2: ux, y2: uy }),
          s("line", { class: "h3-yuruyus-cizgi", x1, y1, x2: ux, y2: uy }),
          s("path", { d: "M0 0 L-9 -5 L-9 5 Z", transform: `translate(${ux} ${uy}) rotate(${aci})` }),
          s("title", {}, `${veri.sehzade[p].ad} ordusu ${veri.bolge[y.hedef].kisa} ${y.tip === "sefer" ? "üzerine yürüyor" : "iline gidiyor"}: ${Math.max(0, y.varis - durum.gun)} gün kaldı`),
        ),
      );
    }
    for (const el of kat.yol.querySelectorAll("[data-yuruyus]")) {
      const p = el.getAttribute("data-yuruyus");
      if (!durum.sehzadeler[p]?.yuruyus) el.remove();
    }
    for (const [il, k] of Object.entries(durum.kusatmalar)) {
      const [x, y] = merkezNoktasi(il);
      const gereken = kusatmaSuresi(durum.bolgeler[il].kale);
      const el = s(
        "g",
        { class: "h3-kusatma" },
        s("circle", { r: 13, class: "h3-kusatma-halka" }),
        s("circle", { r: 13, class: "h3-kusatma-ilerleme", "stroke-dasharray": `${Math.min(1, k.ilerleme / gereken) * 81.7} 81.7`, transform: "rotate(-90)" }),
        s("title", {}, `Kuşatma: ${veri.sehzade[k.kim]?.ad ?? k.kim}`),
      );
      orduIsaretleri.push({ el, x, y, kutu: [-15, -15, 15, 15] });
      kat.ordu.prepend(el);
    }
    const saraydaki = {};
    for (const p of veri.sehzadeSirasi) {
      const x = durum.sehzadeler[p];
      if (x.hayatta && x.durum === "surgun" && x.saray) (saraydaki[x.saray] ??= []).push(p);
    }
    for (const [saray, liste] of Object.entries(saraydaki)) {
      const u = H.ulkeler[saray];
      if (!u) continue;
      orduDizisi(liste, u.etiket[0], u.etiket[1] + 30, (p) => {
        const el = orduRozeti(p, null, { surgun: true });
        el.setAttribute("data-surgun", p);
        el.append(s("title", {}, `${veri.sehzade[p].ad}: ${durum.sehzadeler[p].emanet ? "rehine" : "sürgün"} (${veri.aktor[saray]?.ad ?? u.ad})`));
        return el;
      });
    }
    for (const id of Object.keys(ulkeEl)) ulkeEl[id].classList.toggle("ulke-konuk", Boolean(saraydaki[id]));
    olcekIste();
  }

  function sifirla() {
    hedef = { x: gx, y: gy, w: gw, h: gh };
    isle();
  }

  olcekIste();
  // Yazı tipleri sonradan yüklenirse yazıların boyu değişir: yerleşim ve çakışma yeniden hesaplanır.
  document.fonts?.ready.then(olcekIste);
  document.fonts?.addEventListener?.("loadingdone", olcekIste);
  return {
    guncelle,
    yakinlas: (c) => yakinlas(c),
    sifirla,
    odakla: (il) => {
      const [x, y] = H.iller[il].etiket;
      if (g.w >= gw) return;
      ortala(x, y);
    },
  };
}
