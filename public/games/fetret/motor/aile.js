import { gunlugeYaz, mesruiyetEkle } from "./durum.js";
import { ileti } from "./ileti.js";
import { olayZari } from "./olay.js";

/**
 * AİLE: hanedan üyeleri, evlilik bağı, rehine ve veraset sırası.
 *
 * Tarihî dayanak (docs/fetret/data): üyeler `karakterler.json` kayıtlarından gelir (Kasım, Fatma, Orhan, Murad).
 * Rehine: `kr.rehineler` (Süleyman, Kasım ile Fatma'yı Bizans'a rehin bıraktı). Evlilik: `kr.mehmed_dulkadir_nisani`,
 * `kr.musa_eflaka_gecer` (Mircea kızını verdi). Yaş sırası: Süleyman, İsa, Mehmed, Musa (Uzunçarşılı).
 * Doğum yılları, annelerin adları kaynaklarda yoktur; oyunda da yoktur. Adı kaynaklarda geçmeyen çocuklar yalnız
 * rastgele (KURGU) olaylarla doğar ve kayıtlarında `kurgu: true` taşır.
 * Rehinenin sadakat ve meşruiyet sayıları oyun dengesidir; tarih iddiası değildir.
 */
export const AILE = {
  rehineSadakat: 10, // rehineyi elinde tutan komşunun bağlılık kalemi
  rehineHafiza: 8, // rehine verilince komşunun hatırı
  rehineHanedan: -2, // hanedan üyesini rehin vermenin bedeli
  ahitIndirimi: 10, // rehinesi olan komşuyla ahit eşiği bu kadar düşer
  geriEsik: 60, // komşunun bağlılığı bu değerdeyse rehineyi geri verir
  geriHafiza: -6,
  akinHanedan: -4, // erkek rehinesini tutan komşuya akın: komşu onu taht adayı diye öne sürmekle tehdit eder
  olumOlasiligi: 0.4, // hekimsiz bırakılan hasta çocuğun ölme olasılığı (kurgu olay)
};

/** Yaş sırası (büyükten küçüğe): veraset ve "ağabey" kalemi bunu okur. */
export const YAS_SIRASI = ["suleyman", "isa", "mehmed", "musa"];

export const BAG_ADI = { kardes: "kardeşi", kizkardes: "kız kardeşi", ogul: "oğlu", kiz: "kızı" };

/** Komşunun hatırı (sadakat.js ile aynı sınırlar). */
function hatirEkle(durum, gucId, p, n) {
  const k = durum.aktorler[gucId];
  if (k?.hayatta) k.hafiza[p] = Math.max(-60, Math.min(45, k.hafiza[p] + n));
}

/** Yeni oyunda aile kaydını kurar: `baslangic` işaretli üyeler hanelerinde başlar. */
export function aileBaslat(veri) {
  const aile = {};
  for (const id of veri.aileSirasi) {
    const u = veri.aile[id];
    if (u.baslangic) aile[id] = { hane: u.hane, hayatta: true, rehine: null };
  }
  return aile;
}

/** Üyenin tanımı: kaynaklı üyeler veriden, kurgu çocuklar kayıttan okunur. */
export function uyeTanimi(durum, veri, id) {
  const k = durum.aile[id];
  if (!k) return null;
  return veri.aile[id] ?? { id, ad: k.ad, bag: k.bag, erkek: k.erkek, hane: k.hane, kurgu: true };
}

/** Hanenin hayattaki üyeleri (rehinedekiler dahil). */
export function haneUyeleri(durum, p) {
  return Object.keys(durum.aile).filter(
    // Koltuğa geçen varis (kardes.js `varisGecisi`) artık hane üyesi değil, hanenin başıdır.
    (id) => durum.aile[id].hane === p && durum.aile[id].hayatta && !durum.aile[id].taht,
  );
}

/** Şehzadenin o komşudaki rehineleri. */
export function rehineleri(durum, p, gucId) {
  return haneUyeleri(durum, p).filter((id) => durum.aile[id].rehine === gucId);
}

/** Şehzade evli mi? (Bir komşu hanesiyle evlilik bağı var mı.) */
export function evli(durum, p) {
  return Object.keys(durum.evlilik[p] ?? {}).length > 0;
}

/** Üyeyi haneye ekler (tarih tetiğiyle gelen doğum ya da kurgu olay). Zaten varsa dokunmaz. */
export function uyeEkle(durum, veri, p, id) {
  if (id === "@cocuk") {
    const n = Object.keys(durum.aile).filter((x) => x.startsWith(`cocuk_${p}_`)).length + 1;
    const erkek = olayZari(durum) < 0.5;
    const yeni = `cocuk_${p}_${n}`;
    durum.aile[yeni] = {
      hane: p,
      hayatta: true,
      rehine: null,
      kurgu: true,
      ad: erkek ? "Küçük şehzade" : "Küçük sultan",
      bag: erkek ? "ogul" : "kiz",
      erkek,
    };
    return yeni;
  }
  if (!veri.aile[id] || durum.aile[id]) return null;
  durum.aile[id] = { hane: p, hayatta: true, rehine: null };
  return id;
}

/** Bu komşuya rehine verilebilecek üyeler: hanede, hayatta, başka yerde rehin değil. */
export function rehineAdaylari(durum, veri, p, gucId) {
  const s = durum.sehzadeler[p];
  const a = veri.aktor[gucId];
  if (
    !s.hayatta ||
    s.durum !== "hukumdar" ||
    !a ||
    a.tur !== "disguc" ||
    !durum.aktorler[gucId].hayatta
  )
    return [];
  return haneUyeleri(durum, p).filter((id) => durum.aile[id].rehine === null);
}

/** Rehine verir: komşunun hatırı artar, hanedan gücenir. */
export function rehineVer(durum, veri, p, gucId, id, { sessiz = false } = {}) {
  const k = durum.aile[id];
  if (!k || !k.hayatta || k.hane !== p || k.rehine !== null) return false;
  k.rehine = gucId;
  if (!sessiz) {
    mesruiyetEkle(durum, p, "hanedan", AILE.rehineHanedan, ileti("n.rehineVerdi"));
    hatirEkle(durum, gucId, p, AILE.rehineHafiza);
  }
  gunlugeYaz(durum, {
    tip: "rehine",
    kim: p,
    hedef: gucId,
    veri: { uye: id },
    ...ileti("g.rehine.verdi", { kim: veri.sehzade[p].ad, bag: ileti(`ad.bag.${uyeTanimi(durum, veri, id).bag}`), uye: uyeTanimi(durum, veri, id).ad, guc: veri.aktor[gucId].ad }),
  });
  return true;
}

/** Komşu rehineyi geri verir mi? Bağlılığı yeterliyse evet. */
export function rehineGeriVerir(durum, p, id) {
  const k = durum.aile[id];
  return Boolean(
    k?.hayatta &&
    k.rehine &&
    durum.aktorler[k.rehine].hayatta &&
    durum.aktorler[k.rehine].sadakat[p] >= AILE.geriEsik,
  );
}

export function rehineGeriAl(durum, veri, p, id) {
  const k = durum.aile[id];
  if (!rehineGeriVerir(durum, p, id) || k.hane !== p) return false;
  const guc = k.rehine;
  k.rehine = null;
  hatirEkle(durum, guc, p, AILE.geriHafiza);
  gunlugeYaz(durum, {
    tip: "rehine_dondu",
    kim: p,
    hedef: guc,
    veri: { uye: id },
    ...ileti("g.rehine.dondu", { uye: uyeTanimi(durum, veri, id).ad, guc: veri.aktor[guc].ad }),
  });
  return true;
}

/**
 * Rehinesini tutan komşuya akın: erkek rehine varsa komşu onu taht adayı diye öne sürmekle tehdit eder (Hanedan iner).
 * Dayanak: Bizans'ın elindeki şehzadeleri taht adayı olarak kullanması (`kr.orhan_meselesi`); sayılar oyun dengesidir.
 */
export function rehineyeDusmanlik(durum, veri, p, gucId) {
  const erkek = rehineleri(durum, p, gucId).find((id) => uyeTanimi(durum, veri, id).erkek);
  if (!erkek) return false;
  mesruiyetEkle(durum, p, "hanedan", AILE.akinHanedan, ileti("n.rehineTehdit"));
  gunlugeYaz(durum, {
    tip: "rehine_tehdit",
    kim: p,
    hedef: gucId,
    veri: { uye: erkek },
    ...ileti("g.rehine.tehdit", { guc: veri.aktor[gucId].ad, uye: uyeTanimi(durum, veri, erkek).ad }),
  });
  return true;
}

/** Üye ölür (kurgu olay ya da hanenin sonu). */
export function uyeOl(durum, veri, id) {
  const k = durum.aile[id];
  if (!k?.hayatta) return false;
  const tanim = uyeTanimi(durum, veri, id);
  k.hayatta = false;
  k.rehine = null;
  gunlugeYaz(durum, {
    tip: "aile_olum",
    kim: k.hane,
    veri: { uye: id },
    gizli: k.hane !== durum.oyuncu,
    ...ileti("g.aile.olum", { hane: veri.sehzade[k.hane].ad, uye: tanim.ad }),
  });
  return true;
}

/**
 * Şehzade ölünce hanesi dağılır. Rehinedekiler oldukları yerde kalır. Hanedeki oğullar, hayattaysa Bizans'a sığınır
 * (Süleyman'ın oğlu Orhan'ın Bizans elinde taht adayı olması gibi); ötekiler mirasçının hanesine geçer.
 * Haneyi devralan yoksa üyeler sahipsiz kalır (kayıtta hanesi ölen şehzade olarak durur).
 */
export function haneDagit(durum, veri, kurban, devralan) {
  for (const id of haneUyeleri(durum, kurban)) {
    const k = durum.aile[id];
    if (k.rehine) continue;
    const tanim = uyeTanimi(durum, veri, id);
    if (tanim.bag === "ogul" && durum.aktorler.bizans?.hayatta) {
      k.rehine = "bizans";
      gunlugeYaz(durum, {
        tip: "aile_siginma",
        kim: kurban,
        hedef: "bizans",
        veri: { uye: id },
        ...ileti("g.aile.siginma", { uye: tanim.ad, guc: veri.aktor.bizans.ad }),
      });
    } else if (devralan && durum.sehzadeler[devralan]?.hayatta) {
      k.hane = devralan;
    }
  }
}

/**
 * Veraset görünümü: şehzade ölürse kimin ne hakkı olur. Kural oyundaki ölüm kuralının dökümüdür:
 * topraklar onu yenen ya da en güçlü kardeşe kalır; oğulları taht adayı olur ama 1413'e dek yetişkin değildir.
 */
export function verasetDurumu(durum, veri, p) {
  const kardesler = YAS_SIRASI.filter((q) => q !== p && durum.sehzadeler[q].hayatta);
  const uyeler = haneUyeleri(durum, p).map((id) => {
    const t = uyeTanimi(durum, veri, id);
    return {
      id,
      ad: t.ad,
      bag: t.bag,
      erkek: Boolean(t.erkek),
      kurgu: Boolean(t.kurgu),
      rehine: durum.aile[id].rehine,
      tarihRef: t.tarihRef ?? null,
    };
  });
  return {
    yasSirasi: YAS_SIRASI.indexOf(p) + 1,
    buyukler: YAS_SIRASI.slice(0, YAS_SIRASI.indexOf(p)).filter((q) => durum.sehzadeler[q].hayatta),
    kardesler,
    ogullar: uyeler.filter((u) => u.bag === "ogul"),
    uyeler,
    evlilikler: Object.keys(durum.evlilik[p] ?? {}),
  };
}
