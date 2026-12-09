/**
 * ÇEVİRİ ÇEKİRDEĞİ. Üç dil eşittir: Türkçe kaynak metindir, İngilizce ve Lehçe aynı anahtarları taşır.
 * Sözlükler düz JSON'dur (`dil/tr.json`, `dil/en.json`, `dil/pl.json`): anahtar → metin ya da çoğul biçimleri.
 *
 *   "etki.akce": "{n} akçe"
 *   "sure.yil": { "one": "{n} year", "other": "{n} years" }      // çoğul: Intl.PluralRules kategorileri
 *
 * Yer tutucular süslü parantezle yazılır. Çoğul biçim `adet` değişkenine göre seçilir. Eksik anahtar önce
 * Türkçeye, o da yoksa anahtarın kendisine düşer ve `eksikler` listesine yazılır (testler bunu boş ister).
 * Bu modül saf işlevlerden oluşur: tarayıcıya, dosyaya ya da saate dokunmaz.
 */

export const DILLER = Object.freeze(["tr", "en", "pl"]);
export const KAYNAK_DIL = "tr";
/** Dil kodunun sayı ve çoğul kuralları için yerel ayarı. */
export const YEREL = Object.freeze({ tr: "tr-TR", en: "en-GB", pl: "pl-PL" });
const COGUL_KATEGORILERI = ["zero", "one", "two", "few", "many", "other"];

export function dilGecerli(dil) {
  return DILLER.includes(dil);
}

/**
 * Metindeki yer tutucuların adları (sıralı, yinelenmesiz). Türkçe kalıptaki hâl eki (`{kim__in}`, motor/ileti.js)
 * adın parçası sayılmaz: `{kim__in}` ile `{kim}` aynı yer tutucudur.
 */
export function yerTutucular(metin) {
  return [
    ...new Set(
      [...String(metin).matchAll(/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g)].map((m) => m[1].replace(/__[a-z]+$/, "")),
    ),
  ].sort();
}

function doldur(metin, degiskenler) {
  return metin.replace(/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g, (tam, ad) =>
    degiskenler[ad] === undefined ? tam : String(degiskenler[ad]),
  );
}

/** Sözlük kaydından (metin ya da çoğul nesnesi) `adet`e uyan biçimi seçer. */
function bicimSec(kayit, dil, adet) {
  if (typeof kayit === "string") return kayit;
  if (!kayit || typeof kayit !== "object") return null;
  const kategori = new Intl.PluralRules(YEREL[dil] ?? YEREL[KAYNAK_DIL]).select(
    Number.isFinite(adet) ? Math.abs(adet) : 0,
  );
  return kayit[kategori] ?? kayit.other ?? null;
}

/**
 * Çevirici kurar. `sozlukler`: { tr: {...}, en: {...}, pl: {...} }. Dönen nesne:
 * - `t(anahtar, degiskenler)`: çevrilmiş metin;
 * - `var(anahtar)`: anahtar etkin dilde ya da kaynak dilde var mı;
 * - `sayi(n)`, `isaretli(n)`: dilin kurallarıyla sayı (eksi işareti tipografik "−");
 * - `eksikler`: etkin dilde bulunamayan anahtarlar (Set).
 */
export function ceviriciOlustur(sozlukler, dil = KAYNAK_DIL) {
  const etkin = dilGecerli(dil) && sozlukler?.[dil] ? dil : KAYNAK_DIL;
  const ana = sozlukler?.[etkin] ?? {};
  const kaynak = sozlukler?.[KAYNAK_DIL] ?? {};
  const eksikler = new Set();
  const bicim = new Intl.NumberFormat(YEREL[etkin], { maximumFractionDigits: 2 });
  const sayi = (n) =>
    Number.isFinite(n) ? bicim.format(Math.round(n * 100) / 100).replace("-", "−") : "–";
  const t = (anahtar, degiskenler = {}) => {
    let metin = bicimSec(ana[anahtar], etkin, degiskenler.adet);
    if (metin === null || metin === undefined) {
      eksikler.add(anahtar);
      metin = bicimSec(kaynak[anahtar], KAYNAK_DIL, degiskenler.adet);
    }
    return metin === null || metin === undefined ? anahtar : doldur(metin, degiskenler);
  };
  return {
    dil: etkin,
    t,
    var: (anahtar) => ana[anahtar] !== undefined || kaynak[anahtar] !== undefined,
    sayi,
    isaretli: (n) => (n > 0 ? "+" : "") + sayi(n),
    eksikler,
  };
}

/**
 * Sözlüklerin tutarlılığını denetler; sorun listesini döndürür (boşsa temiz). Kurallar:
 * her dil aynı anahtarları taşır; değer boş olamaz; yer tutucular kaynak dille aynıdır; çoğul nesnesi o dilin
 * bütün çoğul kategorilerini taşır (İngilizce one/other, Lehçe one/few/many/other, Türkçe other).
 */
export function sozlukSorunlari(sozlukler) {
  const s = [];
  const kaynak = sozlukler?.[KAYNAK_DIL];
  if (!kaynak || typeof kaynak !== "object") return [`${KAYNAK_DIL}: sözlük yok`];
  const kaynakAnahtarlari = Object.keys(kaynak);
  for (const dil of DILLER) {
    const sozluk = sozlukler[dil];
    if (!sozluk || typeof sozluk !== "object") {
      s.push(`${dil}: sözlük yok`);
      continue;
    }
    for (const anahtar of kaynakAnahtarlari)
      if (sozluk[anahtar] === undefined) s.push(`${dil}: eksik anahtar ${anahtar}`);
    for (const anahtar of Object.keys(sozluk))
      if (kaynak[anahtar] === undefined) s.push(`${dil}: kaynak dilde olmayan anahtar ${anahtar}`);
    // Kaynak dilde (Türkçe) ad sayıya göre çekilmez: tek biçim (other) yeter. Öbür diller bütün kategorilerini taşır.
    const gerekli =
      dil === KAYNAK_DIL
        ? ["other"]
        : new Intl.PluralRules(YEREL[dil]).resolvedOptions().pluralCategories;
    for (const [anahtar, deger] of Object.entries(sozluk)) {
      if (!/^[a-zA-Z0-9_]+(\.[a-zA-Z0-9_]+)*$/.test(anahtar))
        s.push(`${dil}: anahtar biçimi hatalı ${anahtar}`);
      const bicimler =
        typeof deger === "string"
          ? [deger]
          : deger && typeof deger === "object" && !Array.isArray(deger)
            ? Object.values(deger)
            : null;
      if (
        !bicimler ||
        !bicimler.length ||
        bicimler.some((b) => typeof b !== "string" || !b.trim())
      ) {
        s.push(`${dil}: ${anahtar} boş ya da metin değil`);
        continue;
      }
      if (typeof deger === "object") {
        for (const k of Object.keys(deger))
          if (!COGUL_KATEGORILERI.includes(k))
            s.push(`${dil}: ${anahtar} bilinmeyen çoğul kategorisi ${k}`);
        for (const k of gerekli)
          if (deger[k] === undefined) s.push(`${dil}: ${anahtar} çoğul biçimi eksik (${k})`);
      }
      const kaynakDeger = kaynak[anahtar];
      if (kaynakDeger === undefined) continue;
      const beklenen = yerTutucular(
        typeof kaynakDeger === "string" ? kaynakDeger : Object.values(kaynakDeger).join(" "),
      );
      for (const b of bicimler) {
        const bulunan = yerTutucular(b);
        // Çoğul biçimlerinde sayı yazılmayabilir ("bir yıl"); bunun dışında yer tutucular birebir aynı olmalıdır.
        const fazla = bulunan.filter((x) => !beklenen.includes(x));
        const eksik = beklenen.filter(
          (x) => !bulunan.includes(x) && !(typeof deger === "object" && x === "n"),
        );
        if (fazla.length || eksik.length)
          s.push(
            `${dil}: ${anahtar} yer tutucuları kaynakla uyuşmuyor (${[...fazla.map((x) => "+" + x), ...eksik.map((x) => "-" + x)].join(", ")})`,
          );
      }
    }
  }
  return s;
}
