// FETRET tasarım sistemi: boyalı simge takımı (PARTİ 15, ham7; son altı simge PARTİ 20, ham12). Oyun kuralı yoktur;
// yalnız gösterim vardır.
// Simgeler tek dosyadadır (varlik/arayuz/ikonlar.webp; 7 sütun, 96 px kare, saydam zemin) ve arka plan konumu ile
// seçilir. Krem kâğıt üstünde doğrudan durur; koyu zeminde `madalyon` ile krem bir yuvarlağın içine alınır.
// Sıra, scripts/fetret-arayuz-donustur.mjs içindeki IKONLAR ile aynıdır (test karşılaştırır).
// Küçük boyda (simgenin kendisi 26 px'in altında) ikinci dosya kullanılır (varlik/arayuz/ikonlar@kucuk.webp; aynı sıra,
// 64 px kare): ince kalem çizgileri altı kat küçülünce silikleştiği için orada her simge kutusuna yayılmış, çizgileri
// kalınlaştırılmış ve koyulaştırılmıştır (scripts/fetret-simge-kucuk.py).

export const BOYALI_SUTUN = 7;
export const BOYALI_IKONLAR = Object.freeze([
  "hazine", "ordu", "meshruiyet", "halk", "divan_gucu", "hanedan", "din",
  "diplomasi", "casus", "kale", "payitaht", "arazi", "ticaret", "vergi",
  "kusatma", "isyan", "ittifak", "sadakat", "esir", "evlilik", "dogum",
  "olum", "hastalik", "hekim", "kitlik", "ilim", "sair", "harita",
  "okcu", "ayar", "zaman", "ilkbahar", "yaz", "sonbahar", "kis",
  "gemi", "entrika", "miras", "piyade", "suvari", "ulak",
]);

/** Simgenin kendisi (madalyonda iç boy) bu boyun (rem) altındaysa küçük boy takım kullanılır: 1,6 rem = 25,6 px. */
export const BOYALI_KUCUK_ESIK = 1.6;
/** Madalyonda simge yuvarlağın bu oranında durur (temel.css `--pikon-ic` ile aynı). */
export const BOYALI_MADALYON_ORAN = 0.78;

/**
 * Boyalı simge. `etiket` verilirse anlam taşır (role="img"); verilmezse süs sayılır.
 * `madalyon`: koyu zemin için krem yuvarlak ve yaldız halka. Boy CSS'ten gelir (--pikon-boy), `boy` rem olarak ezer.
 * `kucuk`: küçük boy takım. Verilmezse `boy`dan anlaşılır; boyu CSS'ten gelen yerde (üst çubuk) çağıran söyler.
 * Takımda olmayan ad için null döner (çağıran çizgi simgeye düşer).
 */
export function boyaliIkon(ad, { etiket = "", madalyon = false, sinif = "", boy = null, kucuk = null } = {}) {
  const i = BOYALI_IKONLAR.indexOf(ad);
  if (i < 0) return null;
  const el = document.createElement("span");
  const kucukMu = kucuk ?? (boy !== null && boy * (madalyon ? BOYALI_MADALYON_ORAN : 1) < BOYALI_KUCUK_ESIK);
  el.className = ["pikon", madalyon ? "pikon-madalyon" : "", kucukMu ? "pikon-kucuk" : "", sinif].filter(Boolean).join(" ");
  el.style.setProperty("--sx", String(i % BOYALI_SUTUN));
  el.style.setProperty("--sy", String(Math.floor(i / BOYALI_SUTUN)));
  if (boy) el.style.setProperty("--pikon-boy", `${boy}rem`);
  el.dataset.pikon = ad;
  if (etiket) {
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", etiket);
  } else el.setAttribute("aria-hidden", "true");
  return el;
}
