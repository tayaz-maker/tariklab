// FETRET: araştırma verisini (docs/fetret/data) oyunun tarih verisine aktarır.
//
// Oyun, olay kartlarının "Tarihte" notunu, güven etiketini ve "kaynaklar farklı anlatıyor" işaretini
// `veri/tarih_verisi.json > kronoloji` dizininden okur. Bu dizin elle yazılmaz; bu betik üretir:
//
//   node scripts/fetret-sema-kronoloji.mjs            dizinleri ve TTK kaynak künyelerini yeniden yazar
//   node scripts/fetret-sema-kronoloji.mjs --denetle  dosya güncel değilse 1 ile çıkar (yazmaz)
//
// Aynı betik kişi dizinini de üretir (`karakterler`: docs/fetret/data/karakterler.json + portre_esleme.json).
// Epilog kayıtları (kapsam: epilog) ayrı bir listedir (`epilog`); onlara dokunulmaz.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const kok = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const oku = (yol) => JSON.parse(readFileSync(resolve(kok, yol), "utf8"));
const HEDEF = "public/games/fetret/veri/tarih_verisi.json";
const TUR = {
  monografi: "monografi",
  makale: "makale",
  ansiklopedi: "ansiklopedi",
  kronik: "kronik",
};

/** Araştırma kayıtlarından oyun dizinini kurar (saf işlev; test de kullanır). */
export function kronolojiDizini(kayitlar) {
  return kayitlar
    .filter((r) => r.kapsam !== "epilog")
    .map((r) => ({
      id: r.id,
      tarih: r.tarih.deger,
      kesinlik: r.tarih.kesinlik,
      kapsam: r.kapsam,
      baslik: r.baslik,
      ozet: r.ozet.tr,
      guven: r.guven,
      ttk: r.ttk.durum,
      atif: r.ttk.atiflar.map((a) => ({ kaynak: a.kaynak, yer: a.yer })),
      farkliAnlatim: (r.farkliAnlatimlar ?? []).length,
    }));
}

/**
 * Araştırmadaki kişilerden (docs/fetret/data/karakterler.json) oyunun kişi dizinini kurar.
 * `oyun`: kişinin oyundaki mevcut kimliği (şehzade, aktör, hane üyesi ya da eski kişi kaydı); yoksa null.
 * `portre`: docs/fetret/data/portre_esleme.json'daki kimlik (kendi portresi ya da temsilî tip portresi).
 */
export function karakterDizini(kisiler, esleme) {
  const portre = Object.fromEntries(esleme.map((e) => [e.kisi, e]));
  return kisiler.map((k) => {
    const e = portre[k.id];
    if (!e) throw new Error(`portre eşlemesi yok: ${k.id}`);
    return {
      id: k.id,
      ad: k.adlar,
      grup: k.grup,
      rol: k.rol.tr,
      dogum: k.dogum?.tarih ?? null,
      olum: k.olum?.tarih
        ? { tarih: k.olum.tarih, tip: k.olum.tip ?? "belirsiz", yer: k.olum.yer ?? null }
        : null,
      guven: k.guven,
      ttk: k.ttk.durum,
      atif: k.ttk.atiflar.map((a) => ({ kaynak: a.kaynak, yer: a.yer })),
      oyun: k.mevcutOyunKimligi ?? null,
      portre: e.portre,
      ...(e.yedek ? { portreYedek: e.yedek } : {}),
      ...(e.yasli ? { portreYasli: e.yasli } : {}),
    };
  });
}

/** Dizinde atıf yapılan TTK kaynaklarının künyeleri (oyunun kaynak listesine eklenir). */
export function ttkKunyeleri(dizin, kaynaklar) {
  const cikti = {};
  for (const anahtar of [...new Set(dizin.flatMap((k) => k.atif.map((a) => a.kaynak)))].sort()) {
    const k = kaynaklar[anahtar];
    if (!k) throw new Error(`kaynak tanımı yok: ${anahtar}`);
    cikti[anahtar] = {
      kunye: k.kunye,
      ...(k.url ? { url: k.url } : {}),
      tur: TUR[k.tur] ?? "monografi",
    };
  }
  return cikti;
}

export function guncelTarihVerisi() {
  const ham = readFileSync(resolve(kok, HEDEF), "utf8");
  const tarih = JSON.parse(ham);
  const dizin = kronolojiDizini(oku("docs/fetret/data/kronoloji.json").kayitlar);
  const karakterler = karakterDizini(
    oku("docs/fetret/data/karakterler.json").kisiler,
    oku("docs/fetret/data/portre_esleme.json").esleme,
  );
  const kunyeler = ttkKunyeleri(
    [...dizin, ...karakterler],
    oku("docs/fetret/data/kaynaklar.json").kaynaklar,
  );
  const yeni = {
    ...tarih,
    kaynaklar: { ...tarih.kaynaklar, ...kunyeler },
    kronoloji: dizin,
    karakterler,
  };
  return {
    ham,
    yeni: JSON.stringify(yeni, null, 2) + (ham.endsWith("\n") ? "\n" : ""),
    dizin,
    karakterler,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { ham, yeni, dizin, karakterler } = guncelTarihVerisi();
  if (process.argv.includes("--denetle")) {
    if (ham !== yeni) {
      console.error(
        "tarih_verisi.json güncel değil: node scripts/fetret-sema-kronoloji.mjs çalıştırın.",
      );
      process.exit(1);
    }
    console.log(`Kronoloji dizini güncel: ${dizin.length} kayıt, ${karakterler.length} kişi.`);
  } else {
    writeFileSync(resolve(kok, HEDEF), yeni);
    console.log(`Kronoloji dizini yazıldı: ${dizin.length} kayıt, ${karakterler.length} kişi.`);
  }
}
