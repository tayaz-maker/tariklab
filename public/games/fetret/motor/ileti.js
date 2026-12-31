/**
 * MOTOR İLETİLERİ. Motorun oyuncuya giden cümleleri (günlük ve haber satırları, meşruiyet dökümünün nedenleri,
 * eylem sonuçları ve hataları) koda gömülü değildir: sözlükte `ileti.<anahtar>` kaydı olarak durur
 * (`dil/tr.json`, `en.json`, `pl.json`). Motor her cümleyi iki biçimde bırakır:
 *
 *   metin: Türkçe cümle (kaynak dil; testler, kayıt ve anlatı istemi bunu okur),
 *   m:     { k, p } — sözlük anahtarı ve değerleri; arayüz cümleyi etkin dilde bundan yeniden kurar.
 *
 * Değerler (p) dilden bağımsızdır: sayılar ve verideki adlar (arayüzde veri zaten etkin dildedir). Motorun kendi
 * Türkçe sözcüğü değer olarak taşınmaz; iç içe cümle gerekiyorsa o da bir anahtardır.
 * Türkçe kalıp, özel adın hâl ekini yer tutucuya yazar: `{kim__in}` (Mehmed'in), `{kim__i}`, `{kim__e}`, `{kim__da}`
 * (Bursa da), `{makam__k}` (küçük harf). Öbür diller aynı değeri ekisiz `{kim}` olarak kullanır; sözlük denetimi ikisini aynı yer tutucu sayar.
 * Türkçe kalıplar motorda `ileti-sozluk.js`te durur: o dosya `dil/tr.json`dan üretilir
 * (`node scripts/fetret-ileti-uret.mjs`), elle yazılmaz; test ikisinin aynı olduğunu denetler.
 */
import { ILETI_SOZLUK } from "./ileti-sozluk.js";
import { daBaglaci, eHali, iHali, inHali } from "./dil.js";

export const ILETI_ONEK = "ileti.";

const EKLER = {
  i: iHali,
  e: eHali,
  in: inHali,
  da: (ad) => `${ad} ${daBaglaci(ad)}`,
  // Küçük harf (Türkçe kurala göre): cümle içindeki makam adı gibi.
  k: (ad) => ad.toLocaleLowerCase("tr"),
};

/** Kalıbı doldurur. `{ad}` değeri yazar; `{ad__ek}` (yalnız Türkçe) değere hâl ekini getirir. */
export function iletiDoldur(kalip, p = {}) {
  const metin = String(kalip);
  if (!metin.includes("{")) return metin;
  return metin.replace(/\{([a-zA-Z_][a-zA-Z0-9]*)(?:__([a-z]+))?\}/g, (tam, ad, ek) => {
    const deger = p[ad];
    if (deger === undefined || deger === null) return tam;
    if (!ek) return String(deger);
    const ekle = EKLER[ek];
    if (!ekle) throw new Error(`Bilinmeyen hâl eki: {${ad}__${ek}}`);
    return ekle(String(deger));
  });
}

/** Sözlük kaydından (metin ya da çoğul nesnesi) Türkçe biçimi seçer: Türkçede ad sayıya göre çekilmez. */
function turkceKalip(kayit) {
  return typeof kayit === "string" ? kayit : kayit?.other;
}

/** İletinin Türkçe metni. Anahtar sözlükte yoksa hata verir (sessiz eksik olmasın). */
export function iletiMetni(k, p = {}) {
  const kalip = turkceKalip(ILETI_SOZLUK[k]);
  if (typeof kalip !== "string") throw new Error(`Sözlükte ileti yok: ${ILETI_ONEK}${k}`);
  return iletiDoldur(kalip, p);
}

/** Kayıtlı iletiyi (`{ k, p }`) yeniden Türkçe metne kurar; iç içe iletiler de açılır. */
export function iletiAc(m) {
  const p = {};
  for (const [ad, v] of Object.entries(m.p ?? {})) p[ad] = v && typeof v === "object" && typeof v.k === "string" ? iletiAc(v) : v;
  return iletiMetni(m.k, p);
}

/**
 * İleti kurar: `{ metin, m }`. Değersiz iletide `m` yalnız anahtarı taşır. Değerler düz JSON olmalıdır
 * (sayı ya da metin); oyun durumu her an düz JSON kalır.
 */
export function ileti(k, p = null) {
  if (!p) return { metin: iletiMetni(k), m: { k } };
  // Değer başka bir ileti olabilir (`ileti(...)` sonucu): Türkçe metni kalıba girer, kaydına `{ k, p }` yazılır.
  const turkce = {};
  const kayit = {};
  let dolu = false;
  for (const [ad, v] of Object.entries(p)) {
    if (v === undefined || v === null) continue;
    dolu = true;
    const icIleti = v && typeof v === "object" && typeof v.metin === "string" && v.m;
    turkce[ad] = icIleti ? v.metin : v;
    kayit[ad] = icIleti ? v.m : v;
  }
  const metin = iletiMetni(k, turkce);
  return { metin, m: dolu ? { k, p: kayit } : { k } };
}

/** İletiyi `{ tamam: false, hata, hataM }` biçiminde döndürür (eylem reddi). */
export function red(k, p = null) {
  const { metin, m } = ileti(k, p);
  return { tamam: false, hata: metin, hataM: m };
}

/** Döküm kalemi için: iletinin Türkçe metni `ad` alanına, kaydı `m` alanına yazılır (`{ ad, m }`). */
export function kalemAdi(yazi) {
  return { ad: yazi.metin, m: yazi.m };
}

/** Sözlükteki bütün ileti anahtarları (motorun kullandığı her anahtar burada olmalı). */
export const iletiAnahtarlari = () => Object.keys(ILETI_SOZLUK);

/**
 * Arayüzün çevirisi için değişkenler: değerlerin kendisi, Türkçe için de hâl ekli biçimleri (`kim__in`…) ve çoğul
 * seçimi için `adet` (verilmemişse `n`).
 */
export function iletiDegiskenleri(p = {}, turkce = false) {
  const d = { ...p };
  if (d.adet === undefined && typeof d.n === "number") d.adet = d.n;
  if (turkce)
    for (const [ad, deger] of Object.entries(p))
      if (typeof deger === "string") for (const [ek, ekle] of Object.entries(EKLER)) d[`${ad}__${ek}`] = ekle(deger);
  return d;
}
