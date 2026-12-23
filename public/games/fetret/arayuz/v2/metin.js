// FETRET arayüz v2: kabuğun metin köprüsü. Metinlerin kendisi burada DEĞİL, oyunun tek sözlük sisteminde durur:
// `dil/tr.json`, `en.json`, `pl.json` (çekirdek: motor/cekirdek/ceviri.js, katman: arayuz/dil.js). Kabuğun anahtarları
// sözlükte `v2.` önekiyle yazılır; `m("secim.baslik")` sözlükteki `v2.secim.baslik` kaydını verir. Eksik anahtar
// Türkçeye, o da yoksa anahtarın kendisine düşer (eksik göze batsın). Sözlükler bağdaştırıcı yüklenirken
// (durum-adaptoru.js > yukle) bir kez yüklenir; kabuk ekranları ondan sonra kurulur.
// Terimler 05-ui-kilavuzu §1.2'deki tek adları izler (Divan Gücü, Akçe/Hazine, Oyun türü, Oyun kodu…).

import { YEREL, dilSayi, etkinDil, t } from "../dil.js";

export { DIL_ANAHTARI, PORTAL_DIL_ANAHTARI, iletiCevir } from "../dil.js";

export const ONEK = "v2.";

/**
 * Biçimlenmiş sayıyı ("1.234", "1,5", "−3", "12 345") etkin dilin kuralıyla sayıya çevirir; çevrilemezse undefined.
 * Çoğul biçimi seçmek içindir (Lehçede 2-4 ile 5+ ayrı biçimdir).
 */
function sayiyaCevir(n) {
  if (typeof n === "number") return Number.isFinite(n) ? n : undefined;
  if (typeof n !== "string") return undefined;
  let s = n.replace(/[\s\u00a0\u202f]/g, "").replace("−", "-");
  s = etkinDil() === "en" ? s.replace(/,/g, "") : s.replace(/\./g, "").replace(",", ".");
  const x = Number(s.replace(/[^\d.+-]/g, ""));
  return /\d/.test(s) && Number.isFinite(x) ? x : undefined;
}

/**
 * Kabuk metni: `{ad}` yer tutucuları doldurulur. Çoğul biçim `adet`e göre seçilir; `adet` verilmezse `n`den çıkarılır
 * (sayı ya da biçimlenmiş sayı). Anahtar yoksa anahtarın kendisi döner.
 */
export function m(anahtar, degiskenler = {}) {
  const tam = ONEK + anahtar;
  const d = degiskenler.adet === undefined && degiskenler.n !== undefined ? { ...degiskenler, adet: sayiyaCevir(degiskenler.n) } : degiskenler;
  const s = t(tam, d);
  return s === tam ? anahtar : s;
}

/** Anahtar etkin dilde ya da Türkçede var mı. */
export function mVar(anahtar) {
  const tam = ONEK + anahtar;
  return t(tam) !== tam;
}

/**
 * Divan paneli karar kartı (dil rehberi, Blok A): `{ ad, ima, etki }` ya da kimlik sözlükte yoksa null (kart motorun
 * adını gösterir). Anahtarlar `v2.eylem.ad.<tip>`, `v2.eylem.ima.<tip>`, `v2.eylem.etki.<tip>`. `ad` saray dilinde kısa karar adıdır, `ima` saray dilinde
 * tek imalı cümle, `etki` SADE etki satırı; sayılar motordaki sabitlerdir (motor/eylemler.js, savas.js, kardes.js,
 * ahit.js, tertip.js, ekonomi.js): motorda sabit değişirse satır da değişmeli. Metinler tarih iddiası değildir.
 */
export function eylemKarti(tip) {
  if (!mVar(`eylem.ad.${tip}`)) return null;
  return { ad: m(`eylem.ad.${tip}`), ima: m(`eylem.ima.${tip}`), etki: m(`eylem.etki.${tip}`) };
}

/** Etkin dil kodu ("tr", "en", "pl") ve sayı biçimi için yerel ayarı ("tr-TR"…). */
export const dil = () => etkinDil();
export const yerel = () => YEREL[etkinDil()] ?? YEREL.tr;
/** Etkin dile göre büyük/küçük harf (Türkçede i/İ, ı/I ayrımı). */
export const kucukHarf = (s) => String(s ?? "").toLocaleLowerCase(yerel());
export const buyukHarf = (s) => String(s ?? "").toLocaleUpperCase(yerel());
/** Sözlüğün sayı biçimi (tipografik eksi). */
export const msayi = (n) => dilSayi(n);

/** Şehzadenin unvansız kısa adı ("Çelebi Mehmed" → "Mehmed"): `harita.unvanlar` sözlükte "|" ile ayrılmış unvanlardır. */
export const kisaAd = (ad) =>
  m("harita.unvanlar")
    .split("|")
    .reduce((s, u) => (u ? s.replace(u, "") : s), ad)
    .replace(/\s+/g, " ")
    .trim();
