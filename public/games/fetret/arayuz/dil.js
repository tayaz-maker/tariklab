import { DILLER, KAYNAK_DIL, YEREL, ceviriciOlustur, dilGecerli } from "../motor/cekirdek/ceviri.js";
import { ILETI_ONEK, iletiDegiskenleri } from "../motor/ileti.js";

export { DILLER, KAYNAK_DIL, YEREL, dilGecerli };

/**
 * Arayüzün dil katmanı. Sözlükler (`dil/tr.json`, `en.json`, `pl.json`) açılışta bir kez yüklenir; etkin dil
 * adres satırındaki `?dil=` değerinden, yoksa kayıtlı tercihten, o da yoksa Türkçeden gelir.
 * Yeni arayüzün (arayuz/v2) bütün metinleri bu sözlüklerdedir (`v2.` önekli anahtarlar); dil seçici açılış ekranında ve
 * Menü > Ayarlar'dadır. `?dil=` adres değeri kayıtlı tercihin önüne geçer ama tercihi değiştirmez; seçiciyle seçilen
 * dil `tariklab.fetret.dil` anahtarına yazılır. Oyun içeriğinin çevirisi (kartlar, adlar) ayrı dosyalardadır
 * (`veri/ceviri/<dil>.json`, durum-adaptoru.js > icerikCevirisiUygula).
 */
export const DIL_ANAHTARI = "tariklab.fetret.dil";
/** Sitenin (portal) dil tercihi: src/lib/i18n.ts LANG_KEY. Oyun bunu okur, yazmaz. */
export const PORTAL_DIL_ANAHTARI = "tariklab.language";
const ANAHTAR = DIL_ANAHTARI;
let sozlukler = { [KAYNAK_DIL]: {} };
let cevirici = ceviriciOlustur(sozlukler, KAYNAK_DIL);

/** Sözlükleri yükler ve etkin dili seçer. `oku(ad)` bir sözlük dosyasını JSON olarak döndürür. */
export async function dilYukle(oku, { sorgu = "", depo = null } = {}) {
  const istenen = new URLSearchParams(sorgu).get("dil");
  let kayitli = null;
  let portal = null;
  try {
    kayitli = depo?.getItem(ANAHTAR) ?? null;
    portal = depo?.getItem(PORTAL_DIL_ANAHTARI) ?? null;
  } catch {
    kayitli = null;
  }
  // Oyunda dil hiç seçilmediyse sitenin (TarikLab üst çubuğu) dili geçerlidir.
  const secilen = dilGecerli(istenen) ? istenen : dilGecerli(kayitli) ? kayitli : dilGecerli(portal) ? portal : KAYNAK_DIL;
  // Yalnız kaynak dil (eksik anahtarın yedeği) ve seçilen dil indirilir: dil değişince sayfa yeniden yüklenir
  // (kabuk.js diliDegistir), öbür sözlükler boşuna iniyordu (Türkçe oyunda ~65 KB).
  const gereken = [...new Set([KAYNAK_DIL, secilen])];
  const yuklenen = await Promise.all(gereken.map((d) => oku(`${d}.json`)));
  sozlukler = Object.fromEntries(gereken.map((d, i) => [d, yuklenen[i]]));
  dilSec(secilen);
  return cevirici.dil;
}

/** Sözlükleri doğrudan verir (testler ve önizleme sayfaları için). */
export function dilKur(yeniSozlukler, dil = KAYNAK_DIL) {
  sozlukler = yeniSozlukler;
  dilSec(dil);
}

export function dilSec(dil, depo = null) {
  cevirici = ceviriciOlustur(sozlukler, dil);
  try {
    depo?.setItem(ANAHTAR, cevirici.dil);
  } catch {
    // Depo kapalıysa tercih yalnız bu oturumda geçerlidir.
  }
  return cevirici.dil;
}

export const etkinDil = () => cevirici.dil;
/** Çeviri: `t("etki.akce", { n: "+5" })`. */
export const t = (anahtar, degiskenler) => cevirici.t(anahtar, degiskenler);
export const dilSayi = (n) => cevirici.sayi(n);
export const dilIsaretli = (n) => cevirici.isaretli(n);
export const eksikCeviriler = () => [...cevirici.eksikler];

/**
 * Motor iletisi (motor/ileti.js): `{ k, p }` kaydını etkin dilde kurar. Kayıt yoksa (eski kayıt dosyası) ya da
 * anahtar sözlükte bulunmazsa motorun Türkçe metni (`yedek`) kalır.
 */
export function iletiCevir(ileti, yedek = "", bicimler = {}) {
  if (!ileti || typeof ileti !== "object" || typeof ileti.k !== "string") return yedek ?? "";
  const tam = ILETI_ONEK + ileti.k;
  // İç içe ileti önce kendi diline kurulur; `bicimler` adı geçen değeri biçimler (ör. zaman: "Güz 1402" → dilde).
  const p = {};
  for (const [ad, v] of Object.entries(ileti.p ?? {})) {
    if (v && typeof v === "object" && typeof v.k === "string") {
      p[ad] = iletiCevir(v, "", bicimler);
      if (!p[ad]) return yedek ?? "";
    } else p[ad] = bicimler[ad] ? bicimler[ad](v) : v;
  }
  const s = cevirici.t(tam, iletiDegiskenleri(p, cevirici.dil === "tr"));
  return s === tam || /\{[a-zA-Z_][a-zA-Z0-9_]*\}/.test(s) ? (yedek ?? "") : s;
}
