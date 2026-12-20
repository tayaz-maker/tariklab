// FETRET arayüzü, harita sürüm 3: el çizimi tarih atlası (parşömen, suluboya deniz, mürekkep kıyı, kabartma).
// Sürüm 1'den beri varsayılan harita: yeni arayüzde (arayuz/v2) bağdaştırıcı bu dosyayı doğrudan yükler; eski arayüzde
// (?v2=0) ?harita=v3 ile index.html'deki küçük betik bir import map kurar ve "./harita.js" isteğini bu dosyaya
// yönlendirir. Dışa açılan arayüz harita.js ile aynıdır (HARITA_MODLARI, karistir, haritaKur); uygulama.js değişmez.
// Veri veri/harita-v3.json'dan gelir (üretici: scripts/fetret-harita-v3-uret.py). İl kimlikleri, il çokgenleri, komşuluk
// ve sınır parçaları sürüm 2 ile birebir aynıdır; yalnız görünüm değişir.
// Statik katmanlar önceden üretilir: parşömen + suluboya deniz + dağ gölgesi tek raster (döşeme yok); kıyı mürekkebi,
// su çizgileri, dalga, rumba, sığlık noktaları, nehir, göl, dağ ve orman vektör yol (el titremesi yola gömülü, canlı
// SVG süzgeci yok). Dinamik katmanlar ayrı: siyasi boya (multiply), sınır, şehir, yazı, ordu, seçim.
// Katmanlar alttan üste: sayfa (raster) → deniz çizimi → kabartma → su → kıyı → siyasi boya → desen → sınır → altın
// hanedan çizgisi → yol → şehir → yazı → süs → ordu → seçim. Boya kabartma ve kıyının ÜSTÜNDE çarpılır: önce oyma, sonra
// elle boyama. Boya, desen ve sınır tek çarpım grubudur (.h3-carpim).
// Ortaçağ biçimi (M5): portolan ve minyatür geleneğinden esinli; Grok süs çizimleri (PR #389, renk-alfa) ilk boyamadan
// sonra yüklenir. Sahiplik (M6): her güç ayrı pigment rengi ve ikinci kanal olarak desen (sanat.gucler); sahip ile
// fiilî kontrol ayrıysa iki renkli şerit; hak iddiası kesikli sınır; "Güçler" listesi ve il kartı.
// Kaydırma ve yakınlaştırma hareket boyunca yalnız CSS dönüşümüyle yapılır (çizim yinelenmez); hareket bitince
// viewBox bir kez güncellenir, yazılar o ölçeğe göre yeniden boyutlanır ve çakışan yazılar gizlenir.
import { t } from "./dil.js";
import { s, bosalt, sayi, doldur } from "./parcalar.js";
import { ilGeliri } from "../motor/durum.js";
import * as motor from "../motor/index.js";
import * as savas from "../motor/savas.js";
import { vinyetSembolleri, pusulaCiz, gemiCiz, kartusCiz, cerceveCiz } from "./harita-v3-sus.js";
import { sembolleriAl, gucYardimcilari, gucOrnegi, el as hEl, yikama, koyuTon, YIKAMA } from "./harita-v3-guc.js";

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
const [HARITA, IKON_KUMESI, ...SANCAK_METNI] = await Promise.all([getir("veri/harita-v3.json", "json"), getir("varlik/ikon/ikonlar.svg"), ...SEHZADE_SANCAKLARI.map((p) => getir(`varlik/simge/sancak.${p}.svg`)), stilYukle()]);

export const HARITA_MODLARI = [
  { id: "siyasi", ad: "Siyasi", aciklama: "İller sahibinin rengiyle boyanır; her gücün ayrıca deseni vardır." },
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
  return (
    "#" +
    x
      .map((v, i) =>
        Math.round(v + (y[i] - v) * t)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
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

const RAMPA_SADAKAT = [
  [0, "--rampa-sadakat-0"],
  [25, "--rampa-sadakat-25"],
  [50, "--rampa-sadakat-50"],
  [75, "--rampa-sadakat-75"],
  [100, "--rampa-sadakat-100"],
];
const RAMPA_GELIR = [
  [1, "--rampa-gelir-0"],
  [4, "--rampa-gelir-33"],
  [7, "--rampa-gelir-66"],
  [10, "--rampa-gelir-100"],
];
const RAMPA_KALE = [
  [0, "--rampa-kale-0"],
  [1.5, "--rampa-kale-33"],
  [3, "--rampa-kale-66"],
  [4, "--rampa-kale-100"],
];
const ARAZI = { ova: "--arazi-ova", kiyi: "--h3-arazi-kiyi", dag: "--arazi-dag" };

// Ekranda yazı ve işaret büyüklüğü sabit kalsın diye ölçek (ekran pikseli / harita birimi) eşikleri.
const BANT_ORAN = [90, 68]; // dar (sınıra yapışık) ve geniş şeridin renk oranı; il içi yıkamadan koyu
const LOD_ESIK = [0.9, 1.9]; // altı: uzak (0); arası: orta (1); üstü: yakın (2)
const CIFT_DOKUNMA_MS = 320; // iki dokunuş arası en çok bu kadar sürerse çift dokunmadır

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
    else if (sinif === "h3-lejant-serit")
      svg.append(s("rect", { x: 1, y: 0.5, width: 26, height: 7, class: "h3-lejant-serit-a" }), s("path", { d: "M4 7.5L9 0.5H12L7 7.5ZM13 7.5L18 0.5H21L16 7.5ZM22 7.5L27 0.5V4.7L25 7.5Z", class: "h3-lejant-serit-b" }));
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
        satir("h3-lejant-devlet", "Devlet sınırı: kalın koyu çizgi; boya sınır boyunca koyulaşır"),
        satir("h3-lejant-ic", "İç sınır: aynı sahibin illeri arasında, ince"),
        satir("h3-lejant-altin", "Altın çizgi: Osmanlı hanedanının toprakları (dört şehzade)"),
        satir("h3-lejant-serit", "Şeritli il: sahibi başka, fiilen elinde tutan başka"),
        satir("h3-lejant-iddia", "Kesikli sınır: hak iddia edilen, isyanda ya da sahipsiz il"),
        satir("h3-lejant-bos", "Sahipsiz il: boyanmamış parşömen"),
        satir("h3-lejant-yaklasik", "Yaklaşık sınır: kaynak kesin çizgi vermiyor"),
        satir("h3-lejant-belirsiz", "Belirsiz: kayıt yok ya da doğrulanamadı"),
        satir("h3-lejant-yol", "Tarihî geçiş: güzergâh yaklaşık"),
      ),
      notlar.length
        ? el(
            "dl",
            { className: "h3-tarih-notlari" },
            ...notlar.flatMap((n) => [el("dt", { textContent: n.konu }), el("dd", { textContent: n.metin }, n.kaynak || n.guven ? el("small", { textContent: [n.kaynak, n.guven && `güven ${n.guven}`].filter(Boolean).join("; ") }) : null)]),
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
  // Güçler: renk + desen (renk körlüğü için ikinci kanal); desenler ilk kullanımda <defs>'e eklenir.
  const G = gucYardimcilari(H, veri, tanim, motor.ilDurumu);
  const { renkOf } = G;
  tanim.append(...sembolleriAl(IKON_KUMESI, "h3-", HARITA_IKONLARI), ...vinyetSembolleri());
  SEHZADE_SANCAKLARI.forEach((p, i) => tanim.append(...sembolleriAl(SANCAK_METNI[i], `h3-sancak-${p}`)));
  kok.append(tanim);

  const govde = s("g", { class: "h3-govde", "clip-path": "url(#h3-cerceve)" });
  const kat = {};
  // Boya, desen ve sınır tek bir çarpım (multiply) grubundadır: üçü ayrı ayrı çarpılsa üç karışım katmanı olurdu
  // (mobilde her yeniden boyamada pahalı). Grup içinde normal üst üste biner, sonra bütünü parşömenle çarpılır.
  const carpim = s("g", { class: "h3-carpim" });
  for (const ad of ["deniz", "dag", "su", "kiyi", "boya", "desen", "sinir", "altin", "yol", "sehir", "yazi", "sus", "ordu", "secim"]) {
    kat[ad] = s("g", { class: `h3-kat h3-kat-${ad}` });
    if (ad === "boya" || ad === "desen" || ad === "sinir") {
      if (!carpim.parentNode) govde.append(carpim);
      carpim.append(kat[ad]);
    } else govde.append(kat[ad]);
  }
  // --- Sayfa: parşömen + suluboya deniz + dağ gölgesi (tek raster); çerçevenin dışı sayfanın kenar boşluğudur ---
  const A = H.sanat;
  const z = A.zemin;
  const kucukEkran = innerWidth * (devicePixelRatio || 1) < 900;
  const zeminDosya = kucukEkran ? z.kucuk : z.dosya;
  // Grok süs çizimleri (sanat.susResimleri, varlik/harita/sus) ilk boyamadan sonra yüklenir: önce href data-gec'te durur.
  const R = A.susResimleri ?? {};
  const resimSec = (k) => adres(kucukEkran && k.kucuk ? k.kucuk : k.dosya);
  const ertele = (kok_) => {
    for (const im of kok_.querySelectorAll("image[href]")) {
      im.dataset.gec = im.getAttribute("href");
      im.removeAttribute("href");
    }
    return kok_;
  };
  kok.append(
    s("g", { class: "h3-sayfa" }, s("rect", { x: z.x, y: z.y, width: z.w, height: z.h, class: "h3-sayfa-alt" }), s("image", { href: adres(zeminDosya), x: z.x, y: z.y, width: z.w, height: z.h, preserveAspectRatio: "none" })),
    govde,
  );

  // --- Deniz çizimi (bütün denizlerde aynı kural): rumbalar, kıyıdan sönen su çizgileri, sığlık noktaları, dalgalar ---
  // Rumbalar portolan usulü üç renk: ana rüzgâr mürekkep, yarım rüzgâr yeşil, çeyrek rüzgâr kızıl (seyrek).
  kat.deniz.append(
    A.rumbalar.ceyrek ? s("path", { d: A.rumbalar.ceyrek, class: "h3-rumba h3-rumba-ceyrek" }) : "",
    s("path", { d: A.rumbalar.yarim, class: "h3-rumba h3-rumba-yarim" }),
    s("path", { d: A.rumbalar.ana, class: "h3-rumba h3-rumba-ana" }),
    ...A.suCizgileri.map((d, i) => s("path", { d, class: `h3-su-cizgisi h3-su-cizgisi-${i + 1}` })),
    s("path", { d: A.noktalar, class: "h3-siglik" }),
    s("path", { d: A.dalgalar, class: "h3-dalga" }),
  );
  // --- Kabartma: Grok dağ ve ağaç kümeleri (damga; sıradağ ve tarihî orman yerlerinde), kara süsleri (kervan, ordugâh,
  // han, köy; PARTİ 13 ve 16; az ve dağınık, yerleri üreticide; h3-damga-sus: tuval haritasında döşemeye pişmez, yazıya
  // ve işarete değmeyeceği yakınlıkta ayrıca çizilir). Arkadaki önce çizilir. ---
  const karaSusleri = new Set(A.damgalar?.kara ?? []);
  const damgalar = [...(A.damgalar?.dag ?? []), ...(A.damgalar?.orman ?? []), ...karaSusleri].sort((a, b) => a.y + a.h - (b.y + b.h));
  for (const d of damgalar) {
    const r = R.damga?.[d.r];
    if (!r) continue;
    const im = s("image", { href: adres(r.dosya), x: d.x, y: d.y, width: d.w, height: d.h, preserveAspectRatio: "none", class: `h3-damga h3-damga-${d.r.split("-")[0]}${karaSusleri.has(d) ? " h3-damga-sus" : ""}` });
    if (d.ayna) im.setAttribute("transform", `matrix(-1 0 0 1 ${2 * d.x + d.w} 0)`);
    kat.dag.append(im);
  }
  ertele(kat.dag);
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
    const el = s("path", { d: u.yol, class: saray ? "h3-ulke h3-ulke-saray" : "h3-ulke h3-ulke-cevre", "data-ulke": id, "data-guc": id });
    el.style.fill = yikama(renkOf(id), saray ? YIKAMA.saray : YIKAMA.cevre);
    const desen = G.gucDeseni(id);
    if (desen) kat.desen.append(s("path", { d: u.yol, class: "h3-il-desen h3-ulke-desen", "data-guc": id, style: `fill:${desen}` }));
    if (saray) {
      el.setAttribute("tabindex", "0");
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", u.gorunenAd ?? u.ad);
      el.__ipucu = () => olaylar.ulkeIpucu(id);
      el.classList.add("ipuclu");
      el.addEventListener(
        "click",
        dokununcaSec(() => olaylar.ulkeSec(id)),
      );
      el.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), olaylar.ulkeSec(id)));
    }
    ulkeEl[id] = el;
    kat.boya.append(el);
  }
  for (const a of H.adalar) {
    const el = s("path", { d: a.yol, class: "h3-ada", "data-ada": a.ad }, s("title", {}, a.belirsiz ? `${a.ad} (belirsiz)` : a.ad));
    if (a.sahip) {
      el.style.fill = yikama(renkOf(a.sahip), YIKAMA.ada);
      el.dataset.guc = a.sahip;
      const desen = G.gucDeseni(a.sahip);
      if (desen) kat.desen.append(s("path", { d: a.yol, class: "h3-il-desen h3-ulke-desen", "data-guc": a.sahip, style: `fill:${desen}` }));
    }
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
    // Osmanlı hanedan toprakları: şehzade yanında, sınırdan geniş şerit uzaklığında ince altın çizgi (dört şehzade ayrı
    // renk, ortak altın çizgi). Yalnız şehzade ile şehzade olmayan arasındaki sınırda görünür.
    const altin = (A.bantlar[i] ?? [[], []]).map((yan) => {
      if (!yan[1]) return null;
      const al = s("path", { d: yan[1], class: "h3-altin" });
      kat.altin.append(al);
      return al;
    });
    return { ...b, g, bant, altin };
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
  const isaretler = []; // { el, x, y, kutu, lod?, enAz?, enCokLod?, darEkran?, bos? }
  // Dar ekran (telefon): uygulama.js'deki dar ekran açılışıyla aynı eşik.
  const darEkran = () => innerWidth < 900;
  /** İşaret görünürlüğü: en az ayrıntı düzeyi (lod), en az ölçek (enAz), en çok ayrıntı düzeyi (enCokLod), yalnız dar
   *  ekranda (darEkran) ve içeriği yoksa (bos). */
  const isaretGizli = (i, lod, olc) =>
    i.lod > lod || Boolean(i.enAz && olc < i.enAz) || (i.enCokLod !== undefined && lod > i.enCokLod) || Boolean(i.darEkran && !darEkran()) || Boolean(i.bos);
  // Şehir işareti atlas vinyetidir (önem sırasıyla İstanbul > payitaht > il merkezi); altında kâğıt halesi. Kale
  // kipinde yerine yuvarlak rozet ve sur simgesi gelir (bilgi taşır). Kutu, çakışma hesabı içindir.
  // resim: Grok şehir çizimi (büyük şehirler; kale kipinde yine sur rozeti görünür). bayrak: sahibin renginde flama.
  const isaret = (sinif, vinyet, x, y, boy = 20, { resim = null, bayrak = false } = {}) => {
    const r = boy * 0.62;
    const vin = s("use", { href: `#h3-v-${vinyet}`, x: -boy / 2, y: -boy / 2, width: boy, height: boy });
    vin.__boy = boy;
    const g = s("g", { class: `h3-isaret ${sinif}`, "data-vinyet": vinyet }, s("ellipse", { rx: boy * 0.5, ry: boy * 0.36, cy: boy * 0.06, class: "h3-vinyet-hale" }), s("circle", { r: 9.5, class: "h3-isaret-zemin" }), vin);
    let kutu = [-r, -r * 0.8, r, r * 0.7];
    let ust = -boy * 0.4;
    let yari = r;
    if (resim) {
      const w = boy * 1.9;
      const h = w * resim.oran;
      g.dataset.resim = "";
      const hale = g.firstChild;
      for (const [a, v] of [
        ["rx", w * 0.46],
        ["ry", h * 0.4],
        ["cy", -h * 0.28],
      ])
        hale.setAttribute(a, String(v));
      g.append(s("image", { href: adres(resim.dosya), x: -w / 2, y: -h * 0.78, width: w, height: h, class: "h3-sehir-resmi", preserveAspectRatio: "none" }));
      // Kale kipinde çizimin yerine sur rozeti (yarıçap 9,5) gelir: kutu ikisini de kapsar.
      kutu = [Math.min(-w * 0.48, -9.5), -h * 0.8, Math.max(w * 0.48, 9.5), Math.max(h * 0.22, 9.5)];
      ust = -h * 0.62;
      yari = w * 0.42;
    }
    if (bayrak) {
      const f = s("path", { d: `M0 ${ust - 10.5}L8 ${ust - 8}L0 ${ust - 5.6}Z`, class: "h3-sehir-bayrak" });
      g.append(s("path", { d: `M0 ${ust}V${ust - 11}`, class: "h3-sehir-direk" }), f);
      g.__bayrak = f;
      kutu = [kutu[0], Math.min(kutu[1], ust - 11), Math.max(kutu[2], 8), kutu[3]];
    }
    isaretler.push({ el: g, x, y, kutu, yari });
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
      // Güç adı kendi renginin koyu tonunda (hale üstünde en kötü durumda 4,6:1).
      el.style.fill = koyuTon(renkOf(id), 50);
      el.dataset.guc = id;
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
    const el = isaret("h3-sehir h3-istanbul ipuclu", "istanbul", ist.nokta[0], ist.nokta[1], 44, { bayrak: true });
    el.__bayrak.style.fill = renkOf("bizans");
    el.setAttribute("data-sehir", "istanbul");
    el.append(s("title", {}, `${ist.ad} (Bizans)`));
    el.__ipucu = () => olaylar.ulkeIpucu("bizans");
    el.addEventListener(
      "click",
      dokununcaSec(() => olaylar.ulkeSec("bizans")),
    );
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
    el.addEventListener(
      "click",
      dokununcaSec(() => olaylar.ilSec(id)),
    );
    el.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), olaylar.ilSec(id)));
    el.addEventListener("focus", () => gorunurYap(id));
    ilEl[id] = el;
    kat.boya.append(el);
    ilDesen[id] = s("path", { d: il.yol, class: "h3-il-desen" });
    kat.desen.append(ilDesen[id]);
    const merkez = il.merkez ?? il.sehir;
    const resim = R.sehir?.[A.sehirResimleri?.[id]] ?? null;
    sehirEl[id] = isaret("h3-sehir", tanimIl.payitaht ? "payitaht" : "sehir", merkez.nokta[0], merkez.nokta[1], resim ? (resim.boy ?? 26) : tanimIl.payitaht ? 28 : 22, { resim, bayrak: true });
    kat.sehir.append(sehirEl[id]);
    const ad = yazi("h3-yazi-il", il.etiket[0], il.etiket[1], tanimIl.kisa, { oncelik: 2, veri: { "data-il-yazi": id } });
    ilEk[id] = s("tspan", { x: il.etiket[0], dy: "1.15em", class: "h3-yazi-il-ek" });
    if (il.belirsiz) belirsizIsaret(ad);
    ad.append(ilEk[id]);
    if (merkez.ad && merkez.ad !== tanimIl.kisa) yazi("h3-yazi-sehir", merkez.nokta[0], merkez.nokta[1] + 16, merkez.ad, { oncelik: 5, lod: 1, nokta: merkez.nokta });
  }
  kat.boya.append(bantKat);

  // --- Başkentler: güç renginde sancak (sancak işaretiyle) ve hükümdar madalyonu (PARTİ 13 tahttaki hükümdar minyatürü:
  // sarıklı ya da taçlı).
  // Sancak şehrin sağında, madalyon solunda; madalyon uzakta (LOD 0) gizli. Şehzade başkenti oyunda değişir (guncelle).
  const sancakCiz = (id) => {
    const sancak = G.GUC[id]?.sancak;
    const renk = renkOf(id);
    return s(
      "g",
      { class: "h3-isaret h3-baskent", "data-guc": id },
      s("path", { d: "M0 0V-27", class: "h3-baskent-direk" }),
      s("path", { d: "M0.6 -27H17L13.2 -21.6L17 -16.2H0.6Z", class: "h3-baskent-bayrak", style: `fill:${renk};stroke:${koyuTon(renk, 55)}` }),
      sancak ? s("use", { href: `#h3-sancak-${sancak}`, x: 2.2, y: -26.2, width: 9.6, height: 9.6, class: "h3-baskent-sancak" }) : null,
      s("circle", { r: 1.5, cy: -28, class: "h3-baskent-tepe" }),
    );
  };
  const madalyonCiz = (id) =>
    G.GUC[id]?.madalyon ? s("g", { class: "h3-isaret h3-madalyon", "data-guc": id }, s("circle", { r: 12, class: "h3-madalyon-halka" }), s("image", { href: adres(G.GUC[id].madalyon), x: -10.5, y: -10.5, width: 21, height: 21 })) : null;
  const baskentKaydi = {};
  /** Sancağı şehir işaretinin sağına, madalyonu soluna koyar (yari: şehir işaretinin yarı genişliği). */
  const baskentKonumla = (k, yari) => {
    k.sancak.kutu = [yari + 1, -29.5, yari + 18, 0.5];
    for (const c of k.sancak.el.children) if (c.localName !== "title") c.setAttribute("transform", `translate(${yari + 1} 0)`);
    if (!k.madalyon) return;
    const md = k.madalyon.el;
    k.madalyon.kutu = [-yari - 26, -29, -yari - 1, -4];
    md.firstChild.setAttribute("cx", String(-yari - 13.5));
    md.firstChild.setAttribute("cy", "-16.5");
    md.lastChild.setAttribute("x", String(-yari - 24));
    md.lastChild.setAttribute("y", "-27");
  };
  const baskentKur = (id, x, y, yari) => {
    const sn = sancakCiz(id);
    const kayit = { el: sn, x, y, kutu: null, lod: 0 };
    isaretler.push(kayit);
    kat.sehir.append(sn);
    const md = madalyonCiz(id);
    let mk = null;
    if (md) {
      mk = { el: md, x, y, kutu: null, lod: 1 };
      isaretler.push(mk);
      kat.sehir.append(md);
    }
    baskentKaydi[id] = { sancak: kayit, madalyon: mk };
    baskentKonumla(baskentKaydi[id], yari);
    return baskentKaydi[id];
  };
  // Haritadaki öteki güçlerin başkentleri (sabit). Yeni şehirse küçük vinyet ve adı da eklenir (uzakta gizli).
  for (const [id, g] of Object.entries(G.GUC)) {
    const b = g.baskent;
    if (!b) continue;
    const [x, y] = b.nokta;
    let yari = 4;
    if (id === "bizans") yari = 27;
    else if (b.yeni) {
      const resim = b.resim ? R.sehir?.[b.resim] : null;
      const v = isaret("h3-sehir h3-sehir-baskent", "sehir", x, y, resim ? 24 : 17, { resim });
      if (resim) v.querySelector("image").setAttribute("transform", "scale(-1 1)");
      v.append(s("title", {}, b.not ? `${b.ad}: ${g.ad} başkenti (${b.not})` : `${b.ad}: ${g.ad} başkenti`));
      kat.sehir.append(v);
      isaretler.at(-1).enAz = 0.4;
      yari = isaretler.at(-1).yari;
      yazi("h3-yazi-sehir h3-yazi-baskent", x, y + 14, b.ad, { oncelik: 5.8, lod: 1, nokta: [x, y] });
    }
    baskentKur(id, x, y, yari);
    // Komşu güçlerin sancağı telefonda bütün harita sığdırılınca (çok küçük ölçek) gizlenir: yer adlarına yer kalsın.
    baskentKaydi[id].sancak.enAz = 0.4;
    baskentKaydi[id].sancak.el.append(s("title", {}, `${g.ad}: başkent ${b.ad}${b.not ? ` (${b.not})` : ""}`));
  }
  // Şehzade başkentleri: oyun sırasında yeri değişir; başta gizli.
  for (const p of veri.sehzadeSirasi) {
    const k = baskentKur(p, 0, 0, 14);
    k.sancak.lod = 99;
    if (k.madalyon) k.madalyon.lod = 99;
  }

  // --- Liman adları (portolan usulü): kıyıya dik yazılır, iç kesime doğru; önemli limanlar kızıl mürekkep. Açı ±50°
  // ile sınırlıdır (okunurluk önce). Uzakta gizli; çakışan liman adı gizlenir (sabit yer, kaydırılmaz).
  for (const l of A.limanlar ?? []) {
    const [x, y] = l.nokta;
    const el = s("text", { x, y, class: `h3-etiket h3-yazi-liman${l.onem ? " h3-liman-onemli" : ""}`, transform: `rotate(${l.aci} ${x} ${y})`, style: `text-anchor:${l.son ? "end" : "start"}`, "data-liman": l.ad }, l.ad);
    etiketler.push({ el, oncelik: l.onem ? 5.6 : 6.8, lod: l.onem ? 1 : 2, x, y, aci: l.aci, sabit: true });
    kat.yazi.append(el);
  }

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
  // Deniz süsü: Grok deniz yılanı (PARTİ 13) ve deniz canavarı (PARTİ 14, hayvan.resim ile seçilir), açık denizde;
  // kâğıdı saydam, deniz boyası altından görünür.
  for (const v of R.hayvan ? (SUS.hayvanlar ?? []) : []) {
    const x = v.x - v.w / 2;
    kat.sus.append(s("image", { href: adres((R.hayvanlar?.[v.resim] ?? R.hayvan).dosya), x, y: v.y - v.h / 2, width: v.w, height: v.h, preserveAspectRatio: "none", class: "h3-deniz-hayvani", ...(v.yon < 0 ? { transform: `matrix(-1 0 0 1 ${2 * x + v.w} 0)` } : {}) }));
  }
  // Gemiler: Grok çizimleri (yelkenli PARTİ 12; kadırga ve ikinci yelkenli PARTİ 16, gemi.resim ile seçilir). Çizimi
  // olmayan gemi kodla çizilir (yedek).
  for (const gemi of SUS.gemiler ?? []) {
    const cizim = R.gemi?.[gemi.resim ?? gemi.tur] ?? (gemi.tur === "yelkenli" ? R.yelkenli : null);
    if (cizim) {
      const w = gemi.boy * (gemi.tur === "kadirga" ? 1.5 : 1.25);
      const h = w * cizim.oran;
      const x = gemi.x - w / 2;
      kat.sus.append(
        s(
          "g",
          { class: `h3-gemi h3-gemi-resim` },
          s("image", { href: adres(cizim.dosya), x, y: gemi.y + gemi.boy * 0.32 - h, width: w, height: h, preserveAspectRatio: "none", ...(gemi.yon < 0 ? { transform: `matrix(-1 0 0 1 ${2 * x + w} 0)` } : {}) }),
        ),
      );
    } else kat.sus.append(gemiCiz(gemi));
  }
  // Rüzgâr gülleri: Grok gülü (kuzeyde tek zambak); yoksa kodla çizilen gül.
  const gul = (p) => {
    const P = R.pusula;
    const w = p.r / P.yaricap;
    const h = w * P.oran;
    return s("g", { class: "h3-pusula h3-pusula-resim" }, s("image", { href: resimSec(P), x: p.x - P.merkez[0] * w, y: p.y - P.merkez[1] * h, width: w, height: h, preserveAspectRatio: "none" }));
  };
  kat.sus.append(R.pusula ? gul(SUS.pusula) : pusulaCiz(SUS.pusula), R.pusula ? gul(SUS.pusula2) : pusulaCiz(SUS.pusula2, { yalin: true }));
  // Kartuş: Grok kartuşu (içi opak kâğıt); başlık, dönem ve noktalı mil ölçeği içinde.
  const K = SUS.kartus;
  const kartusResmi = R.kartus ? { dosya: resimSec(R.kartus), w: K.w, h: K.w * R.kartus.oran, dx: 0, dy: (K.h - K.w * R.kartus.oran) / 2 } : null;
  kat.sus.append(kartusCiz(K, t("harita.kartus.baslik"), t("harita.kartus.alt"), H.izdusum?.kmBirim ?? 1.47, { resim: kartusResmi, adres: (x) => x }));
  ertele(kat.sus);
  ertele(kat.sehir);
  // Tezhipli çift çerçeve ve köşe süsleri (derece cetveli yok: çağ dışı): gövdenin kırpmasının dışında, en üstte.
  // Şerit: Grok tezhip şeridi (PARTİ 13); yoksa kodla yaldız çizgi ve baklava nakış.
  const serit = R.serit ? { dosya: resimSec(R.serit), oran: R.serit.oran } : null;
  kok.append(ertele(cerceveCiz([gx, gy, gw, gh], { koseResmi: R.kose ? { dosya: R.kose.dosya, boy: R.kose.boy } : null, serit, adres })));

  const not = notKur(H);
  // Güçler listesi ve il kartı: sol altta, uygulamanın eski lejantının yerinde (v3'te o gizlenir).
  const gucListe = hEl("ul", { className: "h3-guc-liste" });
  const gucler = hEl("details", { className: "h3-gucler", open: innerWidth >= 700 }, hEl("summary", { textContent: "Güçler" }), gucListe);
  const ilKarti = hEl("div", { className: "h3-il-kart", hidden: true, role: "status" });
  // Isı kiplerinde Güçler listesinin yerinde kipin açıklaması durur (uygulamanın eski lejantı v3'te gizli).
  const kipNotu = hEl("p", { className: "h3-kip-notu", hidden: true });
  const solAlt = hEl("div", { className: "h3-sol-alt" }, ilKarti, gucler, kipNotu);
  doldur(kap, kok, not, solAlt);
  // Grok süs çizimleri ilk boyamadan sonra yüklenir.
  requestAnimationFrame(() =>
    setTimeout(() => {
      for (const im of kok.querySelectorAll("image[data-gec]")) im.setAttribute("href", im.dataset.gec);
    }, 0),
  );
  // Öteki güçlerin sancak işaretleri (şehzadelerinki baştan yüklü) de sonra gelir; gelene kadar bayrak düz renktir.
  const yukluSancak = new Set(SEHZADE_SANCAKLARI);
  const istenenSancak = [
    ...new Set(
      Object.values(G.GUC)
        .map((g) => g.sancak)
        .filter((x) => x && !yukluSancak.has(x)),
    ),
  ];
  setTimeout(() => {
    for (const ad of istenenSancak)
      getir(`varlik/simge/sancak.${ad}.svg`)
        .then((metin) => tanim.append(...sembolleriAl(metin, `h3-sancak-${ad}`)))
        .catch(() => {});
  }, 0);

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
    else if (e.key === "+" || e.key === "=") return (e.preventDefault(), yakinlas(1.4));
    else if (e.key === "-" || e.key === "_") return (e.preventDefault(), yakinlas(1 / 1.4));
    else if (e.key === "0") return (e.preventDefault(), sifirla());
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
      // Kuvvet değeri her zaman mantıksal olmalı: undefined verilirse toggle sınıfı tersine çevirir (her ölçekte yanıp söner).
      if (i.lod || i.enAz || i.enCokLod !== undefined || i.darEkran) i.el.classList.toggle("h3-gizli", isaretGizli(i, lod, olc));
    }
    for (const o of orduIsaretleri) o.el.setAttribute("transform", `translate(${o.x} ${o.y}) scale(${k})`);
    payitahtSeritleriniOlc();
    cakismaCoz();
  }

  const ADAYLAR = [
    [0, 0],
    [0, -14],
    [0, 14],
    [-34, 0],
    [34, 0],
    [0, -26],
    [0, 26],
    [-34, -14],
    [34, -14],
    [-34, 14],
    [34, 14],
    [-52, 0],
    [52, 0],
    [0, -38],
    [0, 38],
  ];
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
    const sirali = [...etiketler, ...gucYazilari].sort((a, b) => a.oncelik - b.oncelik);
    const gucSirasi = sirali.filter((e) => e.guc && e.lod <= lod);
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
    // Döndürülmüş yazı (güç adı, liman adı) döndürülmüş kutusuyla sınanır (ayırma ekseni); öteki kutular eksene dik.
    const obbAl = (a) => a.obb ?? { cx: (a.x + a.x2) / 2, cy: (a.y + a.y2) / 2, hw: (a.x2 - a.x) / 2, hh: (a.y2 - a.y) / 2, c: 1, s: 0 };
    const yaricap = (o, ux, uy) => o.hw * Math.abs(o.c * ux + o.s * uy) + o.hh * Math.abs(-o.s * ux + o.c * uy);
    const ayrik = (A, B) => {
      for (const [ux, uy] of [
        [A.c, A.s],
        [-A.s, A.c],
        [B.c, B.s],
        [-B.s, B.c],
      ])
        if (Math.abs((B.cx - A.cx) * ux + (B.cy - A.cy) * uy) >= yaricap(A, ux, uy) + yaricap(B, ux, uy)) return true;
      return false;
    };
    const carpar = (a) => engeller.some((b) => a.x < b.x2 && a.x2 > b.x && a.y < b.y2 && a.y2 > b.y && (!(a.obb || b.obb) || !ayrik(obbAl(a), obbAl(b))));
    // İşaretler (şehir, ordu) yazılardan önce yerleşir; yazı onların üstüne binmez.
    for (const i of [...isaretler, ...orduIsaretleri]) {
      if (isaretGizli(i, lod, olcek)) continue;
      const [a, b, c, d] = i.kutu;
      engeller.push({ x: i.x + a * k, y: i.y + b * k, x2: i.x + c * k, y2: i.y + d * k });
    }
    // Süsler (kartuş, pusula, ölçek, gemi, deniz yılanı) ve haritanın üstünde duran kutular (kip düğmeleri, yakınlık düğmeleri, lejant,
    // sınır notu) da engeldir: yazı onların altında kalmasın. Kutular ekran pikselinden harita birimine çevrilir.
    for (const el of kat.sus.querySelectorAll(".h3-kartus-grup, .h3-pusula, .h3-gemi, .h3-deniz-hayvani")) {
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
      for (const el of [not, ilKarti, gucler, kipNotu, ...(kap.parentElement?.querySelectorAll(".harita-modlari, .harita-yakinlik") ?? [])]) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const a = new DOMPoint(r.left, r.top).matrixTransform(ters);
        const b = new DOMPoint(r.right, r.bottom).matrixTransform(ters);
        engeller.push({ x: Math.min(a.x, b.x) - pay, y: Math.min(a.y, b.y) - pay, x2: Math.max(a.x, b.x) + pay, y2: Math.max(a.y, b.y) + pay });
      }
    }
    // Döndürülmüş yazı (liman adı): getBBox öğenin kendi dönüşümünü saymaz; köşeler döndürülüp sarmalayan kutu alınır.
    const donukKutu = (e, b) => {
      const r = (e.aci * Math.PI) / 180;
      const [c, sn] = [Math.cos(r), Math.sin(r)];
      const xs = [];
      const ys = [];
      for (const [px, py] of [
        [b.x, b.y],
        [b.x + b.width, b.y],
        [b.x, b.y + b.height],
        [b.x + b.width, b.y + b.height],
      ]) {
        xs.push(e.x + (px - e.x) * c - (py - e.y) * sn);
        ys.push(e.y + (px - e.x) * sn + (py - e.y) * c);
      }
      return { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
    };
    const gorunenler = sirali
      .filter((e) => e.lod <= lod && !e.guc)
      .map((e) => {
        const b = e.el.getBBox();
        if (!e.aci) return { e, b };
        const r = (e.aci * Math.PI) / 180;
        const [c, sn] = [Math.cos(r), Math.sin(r)];
        const [mx, my] = [b.x + b.width / 2 - e.x, b.y + b.height / 2 - e.y];
        return { e, b: donukKutu(e, b), obb: { cx: e.x + mx * c - my * sn, cy: e.y + mx * sn + my * c, hw: b.width / 2 + pay, hh: b.height / 2 + pay, c, s: sn } };
      });
    // Güç adı (şehzade toprağı): boyu ölçekle değişir; kutu hesapla bulunur (ölçüm yok), aday yerler sırayla denenir.
    const gucYerlestir = (e) => {
      for (const ad of e.adaylar(olcek || 1)) {
        const a = ad.kutu;
        if (!carpar(a)) {
          engeller.push(a);
          ad.uygula();
          return true;
        }
      }
      return false;
    };

    // Yerleşim adayları (ekran pikseli): kendi yeri, sonra yukarı, aşağı, sola, sağa (yalnız düz yazılar).
    for (const y of gorunenler) {
      while (gucSirasi.length && gucSirasi[0].oncelik <= y.e.oncelik) {
        const e = gucSirasi.shift();
        e.el.classList.toggle("h3-gizli", !gucYerlestir(e));
      }
      y.yer = null;
      for (const [ax, ay] of y.e.sabit ? [[0, 0]] : ADAYLAR) {
        const a = kutu(y.b, ax * k, ay * k);
        if (y.obb) a.obb = y.obb; // döndürülmüş yazı sabittir (aday yalnız kendi yeri)
        if (!carpar(a)) {
          y.yer = [ax * k, ay * k];
          y.kutu = a;
          engeller.push(a);
          break;
        }
      }
    }

    for (const e of gucSirasi) e.el.classList.toggle("h3-gizli", !gucYerlestir(e));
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
    // Sığmayan güç adının illeri sahip ekini geri alır; yazılar bir kez daha yerleşir (ek il adının boyunu değiştirir).
    if (ekleriDoldur()) cakismaCoz();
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
    // Sahip ile fiilî kontrol ayrıysa iki renkli şerit (geniş şerit sahibin, dar şerit kontrol edenin).
    const k = G.kontrolEden(durum, id);
    if (b.sahip && k && k !== b.sahip) return G.seritDeseni(b.sahip, k);
    if (b.asi) return "url(#h3-asi)";
    if (!b.sahip) return "none"; // sahipsiz il boyasız parşömendir; sınırı kesiklidir
    return yikama(renkOf(b.sahip), YIKAMA.il);
  };
  /** Bandın rengi: sahibi olan (isyanda olmayan) il ya da ülke; yoksa bant yok. */
  const bantRengi = (durum, id, oran) => {
    if (!H.iller[id]) return yikama(renkOf(id), oran);
    const b = durum.bolgeler[id];
    if (b.asi || !b.sahip) return null;
    return yikama(renkOf(b.sahip), oran);
  };
  const bantSahibi = (durum, id) => (H.iller[id] ? (durum.bolgeler[id].sahip ?? "") : id);
  /** Osmanlı hanedan toprağı: sahibi şehzade olan il (isyanda da hanedanındır). */
  const hanedan = (durum, id) => Boolean(H.iller[id] && veri.sehzade[durum.bolgeler[id].sahip]);
  const sahibi = (durum, id) => {
    if (H.iller[id]) {
      const b = durum.bolgeler[id];
      if (b.asi) return `asi:${id}`;
      return b.sahip ?? `bos:${id}`;
    }
    return id; // ülke kendi kendinin sahibi
  };
  const iddiali = (durum, id) => Boolean(H.iller[id] && (durum.bolgeler[id].asi || !durum.bolgeler[id].sahip || G.iddiaEdenler(durum, id).length));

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

  // --- Şehzade başkentleri: sancak ve madalyon şehzadenin başkentine taşınır; ölmüş ya da ilsiz şehzadede gizli ---
  const sehirKaydi = (id) => isaretler.find((i) => i.el === sehirEl[id]);
  function baskentleriYerlestir(durum) {
    const gelir = (id) => ilGeliri(durum, veri, id);
    for (const p of veri.sehzadeSirasi) {
      const k = baskentKaydi[p];
      const il = durum.sehzadeler[p]?.hayatta ? G.sehzadeBaskenti(durum, p, gelir) : null;
      const yer = il && H.iller[il] ? merkezNoktasi(il) : null;
      if (yer) baskentKonumla(k, sehirKaydi(il)?.yari ?? 14);
      for (const [kayit, lod] of [
        [k.sancak, 0],
        [k.madalyon, 1],
      ]) {
        if (!kayit) continue;
        kayit.lod = yer ? lod : 99;
        if (yer) [kayit.x, kayit.y] = yer;
        kayit.el.classList.toggle("h3-gizli", !yer || lod > Number(kok.dataset.lod));
        kayit.el.querySelector("title")?.remove();
        if (yer) kayit.el.append(s("title", {}, `${veri.sehzade[p].ad}: başkent ${veri.bolge[il].kisa}`));
      }
    }
  }

  // --- Dar ekranda payitaht şeridi: telefonda uzak görünümde (LOD 0) kalabalık Trakya'da payitaht il adı (Edirne,
  // Bursa) sığmıyor. Yerine payitahtın sahibi gücün kısa adı (SÜLEYMAN, İSA) şehir işaretinin altında küçük bir şerit
  // olarak yazılır; yakınlaşınca (LOD ≥ 1) şerit söner, il adı döner. Geniş ekranda şerit yok. Sahipsiz ya da isyandaki
  // payitahtta da şerit yok, il adı kalır. Şerit işarettir: yazılardan önce yerleşir, yazı onun üstüne binmez.
  const SERIT_YUKSEKLIK = 12;
  const payitahtSeritleri = Object.keys(H.iller)
    .filter((id) => veri.bolge[id]?.payitaht)
    .map((id) => {
      const [x, y] = merkezNoktasi(id);
      const ust = (sehirKaydi(id)?.kutu[3] ?? 12) + 2;
      const zemin = s("rect", { x: -20, y: ust, width: 40, height: SERIT_YUKSEKLIK, rx: 2, class: "h3-payitaht-serit-zemin" });
      const yazi = s("text", { x: 0, y: ust + 8.8, class: "h3-payitaht-serit-yazi" });
      const el = s("g", { class: "h3-isaret h3-payitaht-serit h3-gizli", "data-payitaht-serit": id }, zemin, yazi);
      const kayit = { el, x, y, kutu: [-20, ust, 20, ust + SERIT_YUKSEKLIK], lod: 0, enCokLod: 0, darEkran: true, bos: true };
      isaretler.push(kayit);
      kat.sehir.append(el);
      return { id, kayit, zemin, yazi, ust, ad: etiketler.find((e) => e.el.getAttribute("data-il-yazi") === id) ?? null, olculen: false };
    });
  /** Şeridin yazısı payitahtın sahibidir (isyanda ya da sahipsizse şerit yok); kenar çizgisi sahibin rengi. */
  function payitahtSeritleriniYaz(durum) {
    for (const p of payitahtSeritleri) {
      const b = durum.bolgeler[p.id];
      const sahip = b && !b.asi ? b.sahip : null;
      p.kayit.bos = !sahip;
      p.kayit.el.querySelector("title")?.remove();
      if (!sahip) continue;
      const ad = G.kisaAd(sahip).toLocaleUpperCase("tr");
      if (p.yazi.textContent !== ad) {
        p.yazi.textContent = ad;
        p.olculen = false;
        seritBoyu(p, ad.length * 6.4);
      }
      p.zemin.style.stroke = renkOf(sahip);
      p.kayit.el.append(s("title", {}, `${G.gucAdi(sahip)}: payitaht ${veri.bolge[p.id].kisa}`));
    }
  }
  function seritBoyu(p, yaziBoyu) {
    const w = Math.ceil(yaziBoyu) + 8;
    p.zemin.setAttribute("x", String(-w / 2));
    p.zemin.setAttribute("width", String(w));
    p.kayit.kutu = [-w / 2, p.ust, w / 2, p.ust + SERIT_YUKSEKLIK];
  }
  /** Görünür şerit bir kez gerçek yazı boyuyla ölçülür; payitaht il adı, şerit göründükçe yalnız yakında (LOD ≥ 1) çıkar. */
  function payitahtSeritleriniOlc() {
    for (const p of payitahtSeritleri) {
      const gorunur = !p.kayit.el.classList.contains("h3-gizli");
      if (gorunur && !p.olculen) {
        const boy = p.yazi.getComputedTextLength();
        if (boy > 0) {
          seritBoyu(p, boy);
          p.olculen = true;
        }
      }
      if (p.ad) p.ad.lod = !p.kayit.bos && darEkran() ? 1 : 0;
    }
  }

  // --- Güç adları (şehzade toprağı): büyük harf, aralıklı, toprağın asal ekseni boyunca; koyu tonda. Yeri ve boyu
  // çakışma çözümünde seçilir (gucYazilari). Doğal genişlik bir kez ölçülür (yazı tipi yüklenince yeniden).
  const gucYazilari = [];
  const gucYaziHavuzu = [];
  const olcumYazisi = s("text", { class: "h3-guc-yazi h3-olcum", x: 0, y: 0, style: "font-size:100px", "aria-hidden": "true" });
  kat.yazi.append(olcumYazisi);
  let olcumOnbellek = new Map();
  document.fonts?.addEventListener?.("loadingdone", () => (olcumOnbellek = new Map()));
  const olc = (metin) => {
    if (!olcumOnbellek.has(metin)) {
      olcumYazisi.textContent = metin;
      const b = olcumYazisi.getBBox();
      olcumOnbellek.set(metin, { w: b.width / 100, ust: b.y / 100, h: b.height / 100 });
    }
    return olcumOnbellek.get(metin);
  };
  // İç nokta önbelleği: toprağın il listesi -> ("x,y" -> içinde mi). Sahiplik değiştikçe yeni topraklar eklenir; şişmesin diye
  // 64 toprağı geçince boşaltılır.
  const icOnbellek = new Map();
  const icOnbellegi = (iller) => {
    const anahtar = [...iller].sort().join(",");
    if (!icOnbellek.has(anahtar)) {
      if (icOnbellek.size >= 64) icOnbellek.clear();
      icOnbellek.set(anahtar, new Map());
    }
    return icOnbellek.get(anahtar);
  };
  /** Aday yerler, beğeniye göre sıralı: büyük boy önce; gerilmiş (toprağa yayılan) yazı önce; toprağın ekseni
   *  boyunca önce, sonra yatay; aday merkezler (bolgeAdlari) ve eksene dik iki kayma. İlk çakışmayan kullanılır.
   *  Üreteçtir: adaylar sırayla ve gerektikçe üretilir, ilk uygun aday bulununca kalanlar hiç denenmez. */
  function* gucAdaylari(el, ad, b, olcekE) {
    const m = olc(ad);
    // Yazı toprağın içinde kalır: ortası ve iki ucunun yakını (boyun %30'u) toprağın bir ilinde olmalı. Sonuç toprağın
    // illerine göre saklanır (aynı toprak, aynı nokta: aynı yanıt); her yeniden çizimde yeniden sorulmaz.
    const ic = icOnbellegi(b.iller);
    const icinde = (x, y) => {
      const anahtar = `${x},${y}`;
      let v = ic.get(anahtar);
      if (v === undefined) ic.set(anahtar, (v = b.iller.some((id) => ilEl[id].isPointInFill({ x, y }))));
      return v;
    };
    const temel = Math.max(13, Math.min(22, b.kisa * olcekE * 0.3));
    for (const fe of [...new Set([temel, Math.max(12, temel * 0.8), 12])]) {
      const fs = fe / olcekE;
      const dogal = m.w * fs;
      const yuk = m.h * fs;
      for (const L of [...new Set([Math.max(dogal, Math.min(b.uzun * 0.8, dogal * 1.6)), dogal])])
        for (const derece of [...new Set([b.aci, 0])]) {
          const aci = (derece * Math.PI) / 180;
          const [c, sn] = [Math.cos(aci), Math.sin(aci)];
          // Döndürülmüş kutu; eğik yazıda 4 px pay (eğik harflerin kutusu yazının kutusundan taşar), düzde 2 px.
          const pay = (derece ? 4 : 2) / olcekE;
          const hw = L / 2 + pay;
          const hh = yuk / 2 + pay;
          const ex = Math.abs(hw * c) + Math.abs(hh * sn);
          const ey = Math.abs(hw * sn) + Math.abs(hh * c);
          const kayma = Math.min(b.kisa * 0.22, 40 / olcekE);
          const boyuna = b.uzun * 0.12;
          for (const [px, py] of b.noktalar)
            for (const [e, d] of [[0, 0], [0, -kayma], [0, kayma], [-boyuna, 0], [boyuna, 0]]) {
              const [cx, cy] = [px + c * e - sn * d, py + sn * e + c * d];
              if (!icinde(cx, cy) || !icinde(cx + c * L * 0.3, cy + sn * L * 0.3) || !icinde(cx - c * L * 0.3, cy - sn * L * 0.3)) continue;
              yield {
                kutu: { x: cx - ex, y: cy - ey, x2: cx + ex, y2: cy + ey, obb: { cx, cy, hw, hh, c, s: sn } },
                uygula: () => {
                  el.setAttribute("x", String(cx));
                  el.setAttribute("y", String(cy - (m.ust * fs + yuk / 2)));
                  el.setAttribute("textLength", String(L));
                  el.style.fontSize = `${fs}px`;
                  if (derece) el.setAttribute("transform", `rotate(${derece} ${cx} ${cy})`);
                  else el.removeAttribute("transform");
                },
              };
            }
        }
    }
  }
  // Güç adı alan illerin bekleyen sahip eki: [il, kısa ad]. Güç adı sığmazsa bu iller eklerini geri alır.
  const sahipEki = [];
  function ekleriDoldur() {
    const sigmayan = new Set(gucYazilari.filter((e) => e.el.classList.contains("h3-gizli")).flatMap((e) => e.iller));
    let degisti = false;
    for (const [id, ek] of sahipEki)
      if (sigmayan.has(id) && !ilEk[id].textContent) {
        ilEk[id].textContent = ek;
        degisti = true;
      }
    return degisti;
  }
  function gucAdlariniKur(bolgeler) {
    gucYazilari.length = 0;
    bolgeler.forEach((b, i) => {
      let el = gucYaziHavuzu[i];
      if (!el) {
        el = s("text", { class: "h3-etiket h3-guc-yazi", lengthAdjust: "spacing", "aria-hidden": "true" });
        gucYaziHavuzu.push(el);
        kat.yazi.insertBefore(el, kilavuzKat);
      }
      const ad = G.kisaAd(b.p).toLocaleUpperCase("tr");
      if (el.textContent !== ad) el.textContent = ad;
      el.dataset.guc = b.p;
      el.style.fill = koyuTon(renkOf(b.p), 50);
      gucYazilari.push({ el, oncelik: 2.6, lod: 0, guc: true, iller: b.iller, adaylar: (o) => gucAdaylari(el, ad, b, o) });
    });
    for (const el of gucYaziHavuzu.slice(bolgeler.length)) el.classList.add("h3-gizli");
  }

  // --- Güçler listesi: renk örneği (yıkama + desen + sancak), ad, il sayısı. Dokununca güç vurgulanır. ---
  let vurgu = null;
  const listeDugmeleri = {};
  const sarayGucleri = Object.entries(H.ulkeler)
    .filter(([, u]) => u.tur === "saray")
    .map(([id]) => id);
  const otekiGucler = Object.keys(G.GUC).filter((id) => !veri.sehzade[id] && !sarayGucleri.includes(id) && G.GUC[id].renk);
  const sayiYazilari = {};
  const listeSatiri = (id) => {
    const sayiEl = hEl("span", { className: "h3-guc-sayi" });
    sayiYazilari[id] = sayiEl;
    const d = hEl("button", { type: "button", className: "h3-guc-dugme" }, gucOrnegi(G, id), hEl("span", { className: "h3-guc-ad", textContent: G.gucAdi(id) }), sayiEl);
    d.dataset.guc = id;
    d.setAttribute("aria-pressed", "false");
    d.addEventListener("click", () => vurgula(id));
    listeDugmeleri[id] = d;
    return hEl("li", {}, d);
  };
  gucListe.append(
    hEl("li", { className: "h3-guc-grup", textContent: "Şehzadeler" }),
    ...veri.sehzadeSirasi.map(listeSatiri),
    hEl("li", { className: "h3-guc-grup", textContent: "Beylikler ve devletler" }),
    ...sarayGucleri.map(listeSatiri),
    hEl("li", {}, hEl("details", { className: "h3-guc-oteki" }, hEl("summary", { textContent: `Öteki komşular (${otekiGucler.length})` }), hEl("ul", { className: "h3-guc-liste" }, ...otekiGucler.map(listeSatiri)))),
  );
  function listeyiGuncelle(durum) {
    const sayi_ = {};
    for (const id of veri.bolgeSirasi) {
      const p = durum.bolgeler[id].sahip;
      if (p) sayi_[p] = (sayi_[p] ?? 0) + 1;
    }
    for (const [id, el] of Object.entries(sayiYazilari)) {
      const x = durum.sehzadeler[id];
      el.textContent = x && !x.hayatta ? "öldü" : sayi_[id] ? `${sayi_[id]} il` : x ? "ilsiz" : "";
    }
  }
  function vurgula(id) {
    vurgu = vurgu === id ? null : id;
    vurguyuUygula();
  }
  function vurguyuUygula() {
    kok.toggleAttribute("data-vurgu", Boolean(vurgu));
    for (const el of kok.querySelectorAll("[data-guc]")) el.classList.toggle("h3-soluk", Boolean(vurgu) && el.dataset.guc !== vurgu);
    for (const [id, d] of Object.entries(listeDugmeleri)) d.setAttribute("aria-pressed", String(id === vurgu));
  }

  // --- İl kartı: seçili ilin adı (payitahtsa işaretli), sahibi, fiilen kontrol edeni, kuşatanı, hak iddia edenler ve
  // sarayı orada olan şehzade (motorun il durumundan; yoksa eski kurallar) ---
  function ilKartiniGuncelle(durum, id) {
    if (!id || !H.iller[id]) {
      ilKarti.hidden = true;
      return;
    }
    const b = durum.bolgeler[id];
    const d = G.ilDurumu(id);
    const k = G.kontrolEden(durum, id);
    const kus = G.kusatan(durum, id);
    const iddia = G.iddiaEdenler(durum, id);
    const saray = G.sarayi(id);
    const adi = (x) => (x === "asi" ? (b.asi?.ad ?? d?.kontrol.kim ?? "İsyancılar") : x ? G.gucAdi(x) : "Yok");
    const satir = (et, guc, metin) => hEl("div", { className: "h3-il-kart-satir" }, hEl("dt", { textContent: et }), hEl("dd", {}, guc && guc !== "asi" ? gucOrnegi(G, guc) : null, hEl("span", { textContent: metin })));
    ilKarti.replaceChildren(
      hEl("strong", { className: "h3-il-kart-ad", textContent: d?.payitaht ? `${veri.bolge[id].ad} · payitaht` : veri.bolge[id].ad }),
      hEl(
        "dl",
        {},
        satir("Sahip", b.sahip, b.sahip ? (d?.hukumdar ?? G.gucAdi(b.sahip)) : "Sahipsiz"),
        satir("Kontrol eden", k, adi(k)),
        kus ? satir("Kuşatan", kus, G.gucAdi(kus)) : null,
        satir("Hak iddia eden", null, iddia.length ? iddia.join(", ") : "Yok"),
        saray.length ? satir("Sarayı burada", saray.length === 1 ? saray[0] : null, saray.map(G.gucAdi).join(", ")) : null,
      ),
    );
    ilKarti.hidden = false;
  }

  function guncelle(durum, { mod = "siyasi", seciliIl = null, hedefler = {}, tehdit = {} } = {}) {
    kok.setAttribute("data-mod", mod);
    G.ilDurumuYenile(durum);
    // Güç adı alan topraklar (aynı şehzadenin en az üç bitişik ili): bu illerde sahibin adı il adının altına ayrıca
    // yazılmaz. Küçük toprakta (iki il) güç adı sığmaz; sahibin adı il adının altındadır. Güç adı bir yerleşimde
    // sığmazsa yine il adlarının altına döner (cakismaCoz sonu, ekleriDoldur).
    const bolgeler = mod === "siyasi" ? G.bolgeAdlari(durum).filter((b) => b.iller.length >= 3) : [];
    const adliIl = new Set(bolgeler.flatMap((b) => b.iller));
    sahipEki.length = 0;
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
      const kontrol = G.kontrolEden(durum, id);
      const tekElde = b.sahip && (!kontrol || kontrol === b.sahip);
      ilDesen[id].style.fill = mod === "siyasi" && tekElde && !b.asi ? (G.gucDeseni(b.sahip) ?? "none") : "none";
      el.dataset.guc = ilDesen[id].dataset.guc = b.sahip ?? "";
      // Şehir flaması sahibin renginde; sahipsiz ilde flama yok.
      sehirEl[id].classList.toggle("h3-bayraksiz", !b.sahip);
      if (b.sahip) {
        sehirEl[id].__bayrak.style.fill = renkOf(b.sahip);
        sehirEl[id].__bayrak.style.stroke = koyuTon(renkOf(b.sahip), 50);
      }
      // Kale kipinde şehir işareti sur düzeyini gösterir.
      const use = sehirEl[id].querySelector("use");
      const ub = mod === "kale" ? 15 : use.__boy;
      use.setAttribute("href", mod === "kale" ? `#h3-ikon-kale-${Math.max(1, Math.min(4, Math.round(b.kale) || 1))}` : `#h3-v-${sehirEl[id].dataset.vinyet}`);
      for (const [ad, v] of [
        ["x", -ub / 2],
        ["y", -ub / 2],
        ["width", ub],
        ["height", ub],
      ])
        use.setAttribute(ad, String(v));
      let ek = "";
      if (mod === "gelir") ek = `${sayi(ilGeliri(durum, veri, id))} akçe${b.yikim ? ` · yıkım ${sayi(b.yikim)}` : ""}`;
      else if (mod === "kale") ek = `sur ${b.kale}${b.huzursuzluk >= 3 ? ` · huzursuz ${sayi(b.huzursuzluk)}` : ""}`;
      else if (mod === "sadakat") {
        const bey = veri.beyBolgesi[id];
        ek = bey && durum.aktorler[bey]?.hayatta ? `${veri.aktor[bey].ad.split(" ")[0]} ${Math.round(durum.aktorler[bey].sadakat[durum.oyuncu])}` : "";
      } else if (mod === "arazi") ek = { ova: "ova", kiyi: "kıyı", dag: "dağlık" }[veri.bolge[id].arazi] ?? "";
      else if (b.asi) ek = b.asi.ad;
      else if (b.sahip && kontrol && kontrol !== b.sahip) ek = `${G.kisaAd(b.sahip)} · ${G.kisaAd(kontrol)} elinde`;
      else if (b.sahip && !adliIl.has(id)) ek = G.kisaAd(b.sahip);
      else if (b.sahip) sahipEki.push([id, G.kisaAd(b.sahip)]);
      ilEk[id].textContent = ek;
      // Siyasi kipte sahibin adı onun renginin koyu tonunda (küçük yazıda AA için %45).
      ilEk[id].style.fill = mod === "siyasi" && b.sahip && !b.asi ? koyuTon(renkOf(b.sahip), 45) : "";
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
        yan.dataset.guc = bantSahibi(durum, id);
        if (boyali) for (const el of yan.children) el.style.stroke = bantRengi(durum, id, BANT_ORAN[el.classList.contains("h3-bant-genis") ? 1 : 0]);
        // Altın hanedan çizgisi: hanedan toprağı ile yabancı toprak arasında, hanedan yanında (yalnız siyasi kip).
        const al = b.altin[k];
        if (al) al.style.display = mod === "siyasi" && tur !== "ic" && hanedan(durum, id) && !hanedan(durum, k ? b.a : b.b) ? "" : "none";
      });
    }
    bosalt(kat.secim);
    if (seciliIl) kat.secim.append(s("path", { d: H.iller[seciliIl].yol, class: "h3-secim-dis" }), s("path", { d: H.iller[seciliIl].yol, class: "h3-secim-ic" }));
    baskentleriYerlestir(durum);
    payitahtSeritleriniYaz(durum);
    gucAdlariniKur(bolgeler);
    listeyiGuncelle(durum);
    ilKartiniGuncelle(durum, seciliIl);
    gucler.hidden = mod !== "siyasi";
    kipNotu.hidden = mod === "siyasi";
    kipNotu.textContent = HARITA_MODLARI.find((m) => m.id === mod)?.aciklama ?? "";
    vurguyuUygula();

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
    /**
     * Dar ekranda açılış görünümü: 1,5 kat yakın, iki payitahtın (Edirne, Bursa) ve oyuncunun ilinin ortasına. Üçünün
     * sancağı ve ordusu birlikte görünür ("Edirne kimin, Bursa kimin" ilk bakışta), oyuncu kendi yöresini de görür.
     */
    darEkranAcilisi: (il) => {
      const noktalar = [...Object.keys(H.iller).filter((id) => veri.bolge[id]?.payitaht), il].filter((id) => H.iller[id]).map((id) => H.iller[id].etiket);
      const xs = noktalar.map((p) => p[0]);
      const ys = noktalar.map((p) => p[1]);
      yakinlas(1.5);
      ortala((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2);
    },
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
