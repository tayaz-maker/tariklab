import { DILLER, KAYNAK_DIL, ceviriciOlustur, dilGecerli } from "../motor/cekirdek/ceviri.js";

/**
 * Arayüzün dil katmanı. Sözlükler (`dil/tr.json`, `en.json`, `pl.json`) açılışta bir kez yüklenir; etkin dil
 * adres satırındaki `?dil=` değerinden, yoksa kayıtlı tercihten, o da yoksa Türkçeden gelir.
 * Arayüzün tamamı henüz sözlüğe taşınmadı: dil seçici, metinlerin hepsi taşınınca açılacak. O güne dek
 * `?dil=en` ve `?dil=pl` yalnız sözlüğe taşınmış parçaları (etki ve etken ipuçları, süreler) çevirir.
 */
const ANAHTAR = "tariklab.fetret.dil";
let sozlukler = { [KAYNAK_DIL]: {} };
let cevirici = ceviriciOlustur(sozlukler, KAYNAK_DIL);

/** Sözlükleri yükler ve etkin dili seçer. `oku(ad)` bir sözlük dosyasını JSON olarak döndürür. */
export async function dilYukle(oku, { sorgu = "", depo = null } = {}) {
  const yuklenen = await Promise.all(DILLER.map((d) => oku(`${d}.json`)));
  sozlukler = Object.fromEntries(DILLER.map((d, i) => [d, yuklenen[i]]));
  const istenen = new URLSearchParams(sorgu).get("dil");
  let kayitli = null;
  try {
    kayitli = depo?.getItem(ANAHTAR) ?? null;
  } catch {
    kayitli = null;
  }
  dilSec(dilGecerli(istenen) ? istenen : dilGecerli(kayitli) ? kayitli : KAYNAK_DIL);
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
