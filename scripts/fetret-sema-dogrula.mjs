// FETRET Aşama 0: docs/fetret/data altındaki tarih verisinin şema ve tutarlılık doğrulayıcısı.
// Oyunu etkilemez; yalnızca belge verisini (kaynaklar, kronoloji, karakterler) denetler.
// Kullanım: node scripts/fetret-sema-dogrula.mjs   (hata varsa çıkış kodu 1)
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const VERI_KLASORU = resolve(dirname(fileURLToPath(import.meta.url)), "../docs/fetret/data");

export const GUVEN = ["A", "B", "C", "K"];
export const TTK_DURUM = ["tam_metin", "ikincil_atif", "dogrulanamadi"];
export const KAYNAK_TUR = [
  "ttk_kitap",
  "ttk_makale",
  "ttk_kaynak_yayini",
  "ansiklopedi",
  "monografi",
  "makale",
  "tez",
  "birincil",
];
export const KAYNAK_ERISIM = ["tam_metin", "kismi", "kunye", "ikincil", "yok"];
export const KESINLIK = ["gun", "ay", "mevsim", "yil", "aralik"];
export const KATEGORI = ["savas", "antlasma", "olum", "siyaset", "hanedan", "dis", "kurum"];
export const KAPSAM = ["oyun_oncesi", "oyun", "epilog"];
export const GRUP = [
  "hanedan",
  "devlet_adami",
  "komutan",
  "uc_beyi",
  "ulema_edip",
  "anadolu_beyi",
  "dis_hukumdar",
  "elci",
  "yerel_rakip",
];
export const OLUM_TIP = ["dogal", "savas", "idam", "bogdurma", "suikast", "esaret", "belirsiz"];
export const ISTATISTIK = ["diplomasi", "idare", "askerlik", "entrika", "ilim"];
export const DILLER = ["tr", "en", "pl"];
export const EN_AZ_KISI = 60;

const TEK_TARIH = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/;
const AY_GUNU = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** "1402", "1402-07", "1402-07-28" ya da "1403-03..1403-05" → { bas, son } (yyyymmdd sayıları) ya da null. */
export function tarihCoz(deger) {
  if (typeof deger !== "string") return null;
  const parcalar = deger.split("..");
  if (parcalar.length > 2) return null;
  const uclar = parcalar.map((p) => {
    const m = TEK_TARIH.exec(p);
    if (!m) return null;
    const yil = Number(m[1]);
    const ay = m[2] ? Number(m[2]) : null;
    const gun = m[3] ? Number(m[3]) : null;
    if (ay !== null && (ay < 1 || ay > 12)) return null;
    if (gun !== null && (gun < 1 || gun > AY_GUNU[ay - 1])) return null;
    const sonAy = ay ?? 12;
    return {
      bas: yil * 10000 + (ay ?? 1) * 100 + (gun ?? 1),
      son: yil * 10000 + sonAy * 100 + (gun ?? AY_GUNU[sonAy - 1]),
    };
  });
  if (uclar.includes(null)) return null;
  const bas = uclar[0].bas;
  const son = uclar[uclar.length - 1].son;
  return bas <= son ? { bas, son } : null;
}

const dolu = (s) => typeof s === "string" && s.trim().length > 0;
const dizi = (d) => Array.isArray(d);

function ucDil(nesne, ad, hata) {
  for (const dil of DILLER) if (!dolu(nesne?.[dil])) hata(`${ad}.${dil} boş`);
}

/** Kaynak atıfı listesini denetler; kullanılan kaynak kimliklerini döndürür. */
function atiflariDenetle(liste, ad, kaynaklar, hata) {
  const kimlikler = [];
  if (!dizi(liste)) {
    hata(`${ad} dizi olmalı`);
    return kimlikler;
  }
  for (const [i, a] of liste.entries()) {
    if (!dolu(a?.kaynak)) hata(`${ad}[${i}].kaynak boş`);
    else if (!kaynaklar[a.kaynak]) hata(`${ad}[${i}]: bilinmeyen kaynak ${a.kaynak}`);
    else kimlikler.push(a.kaynak);
    if (a?.yer !== undefined && !dolu(a.yer))
      hata(`${ad}[${i}].yer boş bırakılamaz (yoksa alanı yazma)`);
    if (a?.aktaran !== undefined && !kaynaklar[a.aktaran])
      hata(`${ad}[${i}]: bilinmeyen aktaran kaynak ${a.aktaran}`);
  }
  return kimlikler;
}

/** Her tarihi kayıtta ortak olan alanlar: güven, TTK durumu, kaynaklar, farklı anlatımlar, not. */
function tarihiKayitDenetle(k, kaynaklar, hata) {
  if (!GUVEN.includes(k.guven)) hata(`guven A/B/C/K olmalı (${k.guven})`);
  if (k.guven === "K") hata("tarih verisinde K (kurgu) kaydı olamaz");

  const ttkKimlik = [];
  if (!k.ttk || !TTK_DURUM.includes(k.ttk.durum)) {
    hata(`ttk.durum şunlardan biri olmalı: ${TTK_DURUM.join(", ")}`);
  } else {
    ttkKimlik.push(...atiflariDenetle(k.ttk.atiflar ?? [], "ttk.atiflar", kaynaklar, hata));
    for (const kimlik of ttkKimlik)
      if (!kaynaklar[kimlik].tur.startsWith("ttk_"))
        hata(`ttk.atiflar: ${kimlik} bir TTK kaynağı değil`);
    if (k.ttk.durum === "dogrulanamadi") {
      if (ttkKimlik.length > 0) hata("ttk.durum dogrulanamadi iken TTK atfı yazılamaz");
    } else if (ttkKimlik.length === 0) {
      hata(`ttk.durum ${k.ttk.durum} iken en az bir TTK atfı gerekir`);
    }
    for (const [i, a] of (k.ttk.atiflar ?? []).entries()) {
      if (
        k.ttk.durum === "ikincil_atif" &&
        !dolu(a.aktaran) &&
        kaynaklar[a.kaynak]?.erisim !== "tam_metin"
      )
        hata(`ttk.atiflar[${i}]: ikincil atıfta 'aktaran' zorunlu`);
      if (
        k.ttk.durum === "tam_metin" &&
        !dolu(a.aktaran) &&
        kaynaklar[a.kaynak]?.erisim !== "tam_metin"
      )
        hata(`ttk.atiflar[${i}]: ${a.kaynak} tam metin okunmamış; durum tam_metin olamaz`);
    }
  }

  const digerKimlik = atiflariDenetle(k.kaynaklar ?? [], "kaynaklar", kaynaklar, hata);
  const hepsi = new Set([...ttkKimlik, ...digerKimlik]);
  if (hepsi.size === 0) hata("hiç kaynak yok");
  if (k.guven === "A" && hepsi.size < 2) hata("A güveni en az iki ayrı kaynak ister");
  if ((k.guven === "B" || k.guven === "C" || k.ttk?.durum === "dogrulanamadi") && !dolu(k.not))
    hata("B/C güvenli ya da TTK'da doğrulanamayan kayıtta 'not' zorunlu");

  if (k.farkliAnlatimlar !== undefined) {
    if (!dizi(k.farkliAnlatimlar) || k.farkliAnlatimlar.length < 2) {
      hata("farkliAnlatimlar en az iki anlatım içermeli");
    } else {
      for (const [i, f] of k.farkliAnlatimlar.entries()) {
        if (!dolu(f.anlatim)) hata(`farkliAnlatimlar[${i}].anlatim boş`);
        if (!dizi(f.kaynaklar) || f.kaynaklar.length === 0)
          hata(`farkliAnlatimlar[${i}]: kaynak yok`);
        for (const kimlik of f.kaynaklar ?? [])
          if (!kaynaklar[kimlik]) hata(`farkliAnlatimlar[${i}]: bilinmeyen kaynak ${kimlik}`);
      }
      if (k.guven === "A") hata("farklı anlatımı olan kayıt A güveni taşıyamaz (B olmalı)");
      if (!dolu(k.varsayilan))
        hata("farkliAnlatimlar varsa 'varsayilan' (oyunun esas aldığı anlatım) zorunlu");
    }
  }
}

function kaynaklariDenetle(dosya, hatalar) {
  const kaynaklar = dosya?.kaynaklar;
  if (!kaynaklar || typeof kaynaklar !== "object") {
    hatalar.push("kaynaklar.json: 'kaynaklar' nesnesi yok");
    return {};
  }
  for (const [kimlik, k] of Object.entries(kaynaklar)) {
    const hata = (m) => hatalar.push(`kaynak ${kimlik}: ${m}`);
    if (!/^[A-Z0-9][A-Z0-9-]*$/.test(kimlik)) hata("kimlik BÜYÜK-HARF-TIRE biçiminde olmalı");
    if (!KAYNAK_TUR.includes(k.tur)) hata(`bilinmeyen tür ${k.tur}`);
    if (!KAYNAK_ERISIM.includes(k.erisim)) hata(`bilinmeyen erişim ${k.erisim}`);
    if (!dolu(k.kunye)) hata("künye boş");
    if (k.url !== undefined && !/^https:\/\//.test(k.url)) hata("url https ile başlamalı");
    if (k.erisim === "tam_metin" && !dolu(k.url) && !dolu(k.nusha))
      hata("tam metin okunan kaynağın url'si ya da nusha açıklaması olmalı");
    if (kimlik.startsWith("TTK-") !== k.tur.startsWith("ttk_"))
      hata("TTK- öneki ile ttk_ türü birlikte kullanılmalı");
    if (!dolu(k.not)) hata("not boş (ne kadarının okunduğu yazılmalı)");
  }
  return kaynaklar;
}

function karakterleriDenetle(dosya, kaynaklar, hatalar) {
  const kisiler = dosya?.kisiler;
  const harita = new Map();
  if (!dizi(kisiler)) {
    hatalar.push("karakterler.json: 'kisiler' dizisi yok");
    return harita;
  }
  for (const k of kisiler) {
    if (harita.has(k.id)) hatalar.push(`kişi ${k.id}: kimlik yinelenmiş`);
    harita.set(k.id, k);
  }
  if (kisiler.length < EN_AZ_KISI)
    hatalar.push(`karakterler.json: en az ${EN_AZ_KISI} kişi gerekli (${kisiler.length})`);
  const oynanabilir = kisiler.filter((k) => k.oynanabilir === true).map((k) => k.id);
  if (oynanabilir.length !== 4)
    hatalar.push(`karakterler.json: tam 4 oynanabilir şehzade olmalı (${oynanabilir.length})`);

  for (const k of kisiler) {
    const hata = (m) => hatalar.push(`kişi ${k.id}: ${m}`);
    if (!/^kisi\.[a-z0-9_]+$/.test(k.id ?? "")) hata("kimlik kisi.snake_case biçiminde olmalı");
    ucDil(k.adlar, "adlar", hata);
    if (!GRUP.includes(k.grup)) hata(`bilinmeyen grup ${k.grup}`);
    if (!dolu(k.rol?.tr)) hata("rol.tr boş");
    if (typeof k.oynanabilir !== "boolean") hata("oynanabilir true/false olmalı");

    let dogum = null;
    let olum = null;
    for (const [alan, deger] of [
      ["dogum", k.dogum],
      ["olum", k.olum],
    ]) {
      if (!deger || typeof deger !== "object") {
        hata(`${alan} nesnesi yok (bilinmiyorsa tarih: null yaz)`);
        continue;
      }
      if (deger.tarih !== null) {
        const t = tarihCoz(deger.tarih);
        if (!t) hata(`${alan}.tarih çözülemedi: ${deger.tarih}`);
        else if (alan === "dogum") dogum = t;
        else olum = t;
        if (!["A", "B", "C"].includes(deger.guven)) hata(`${alan}.guven A/B/C olmalı`);
      }
    }
    if (k.olum && k.olum.tarih !== null && !OLUM_TIP.includes(k.olum.tip))
      hata(`olum.tip bilinmiyor: ${k.olum.tip}`);
    if (dogum && olum && olum.son < dogum.bas) hata("ölüm doğumdan önce");

    for (const alan of ["baba", "anne"]) {
      if (k[alan] === undefined) continue;
      const ebeveyn = harita.get(k[alan]);
      if (!ebeveyn) {
        hata(`${alan}: bilinmeyen kişi ${k[alan]}`);
        continue;
      }
      if (!(ebeveyn.cocuklar ?? []).includes(k.id))
        hata(`${alan} ${k[alan]} kaydında bu kişi çocuk olarak yok`);
      const ebeveynDogum = ebeveyn.dogum?.tarih ? tarihCoz(ebeveyn.dogum.tarih) : null;
      if (
        dogum &&
        ebeveynDogum &&
        Math.floor(dogum.son / 10000) - Math.floor(ebeveynDogum.bas / 10000) < 12
      )
        hata(`${alan} ${k[alan]} ile yaş farkı 12 yıldan az`);
    }
    for (const cocuk of k.cocuklar ?? []) {
      const c = harita.get(cocuk);
      if (!c) hata(`cocuklar: bilinmeyen kişi ${cocuk}`);
      else if (c.baba !== k.id && c.anne !== k.id)
        hata(`çocuk ${cocuk} kaydında bu kişi anne/baba değil`);
    }
    for (const es of k.esler ?? []) {
      const e = harita.get(es);
      if (!e) hata(`esler: bilinmeyen kişi ${es}`);
      else if (!(e.esler ?? []).includes(k.id)) hata(`eş ${es} kaydında karşılık yok`);
    }
    if (k.taraf !== undefined) {
      if (!dizi(k.taraf)) hata("taraf dizi olmalı");
      for (const [i, t] of (k.taraf ?? []).entries()) {
        if (!dolu(t.kime)) hata(`taraf[${i}].kime boş`);
        else if (t.kime.startsWith("kisi.") && !harita.has(t.kime))
          hata(`taraf[${i}]: bilinmeyen kişi ${t.kime}`);
        for (const uc of ["baslangic", "bitis"])
          if (t[uc] !== undefined && !tarihCoz(t[uc])) hata(`taraf[${i}].${uc} çözülemedi`);
      }
    }
    if (k.oynanabilir && !k.oyun)
      hata("oynanabilir şehzadede 'oyun' bloğu (istatistik, özellik, gerekçe) zorunlu");
    if (k.oyun !== undefined) {
      for (const s of ISTATISTIK) {
        const v = k.oyun.istatistik?.[s];
        if (!Number.isInteger(v) || v < 0 || v > 10)
          hata(`oyun.istatistik.${s} 0-10 arası tam sayı olmalı`);
      }
      if (!dizi(k.oyun.ozellikler) || k.oyun.ozellikler.length === 0) hata("oyun.ozellikler boş");
      if (!dolu(k.oyun.gerekce))
        hata("oyun.gerekce boş (sayılar oyun soyutlamasıdır; dayanağı yazılmalı)");
    }
    tarihiKayitDenetle(k, kaynaklar, hata);
  }
  return harita;
}

function kronolojiyiDenetle(dosya, kaynaklar, kisiler, hatalar) {
  const kayitlar = dosya?.kayitlar;
  if (!dizi(kayitlar)) {
    hatalar.push("kronoloji.json: 'kayitlar' dizisi yok");
    return;
  }
  const gorulen = new Set();
  let onceki = 0;
  for (const k of kayitlar) {
    const hata = (m) => hatalar.push(`kronoloji ${k.id}: ${m}`);
    if (!/^kr\.[a-z0-9_]+$/.test(k.id ?? "")) hata("kimlik kr.snake_case biçiminde olmalı");
    if (gorulen.has(k.id)) hata("kimlik yinelenmiş");
    gorulen.add(k.id);
    ucDil(k.baslik, "baslik", hata);
    if (!dolu(k.ozet?.tr)) hata("ozet.tr boş");
    if (!KATEGORI.includes(k.kategori)) hata(`bilinmeyen kategori ${k.kategori}`);
    if (!KAPSAM.includes(k.kapsam)) hata(`bilinmeyen kapsam ${k.kapsam}`);
    if (!KESINLIK.includes(k.tarih?.kesinlik))
      hata(`tarih.kesinlik bilinmiyor: ${k.tarih?.kesinlik}`);
    const t = tarihCoz(k.tarih?.deger);
    if (!t) {
      hata(`tarih.deger çözülemedi: ${k.tarih?.deger}`);
    } else {
      if (t.bas < onceki) hata("kayıtlar tarih sırasında değil");
      onceki = t.bas;
      const oyunda = t.son >= 14020728 && t.bas <= 14131231;
      if (k.kapsam === "oyun" && !oyunda)
        hata("kapsam 'oyun' ama tarih 1402-07-28..1413-12-31 dışında");
      if (k.kapsam === "oyun_oncesi" && t.bas > 14020728)
        hata("kapsam 'oyun_oncesi' ama tarih Ankara Savaşı'ndan sonra");
      if (k.kapsam === "epilog" && t.son < 14130705)
        hata("kapsam 'epilog' ama tarih Çamurlu'dan önce");
      if (k.tarih.kesinlik === "gun" && !/^\d{4}-\d{2}-\d{2}$/.test(k.tarih.deger))
        hata("kesinlik 'gun' ise tarih tam gün olmalı");
      for (const kimlik of k.kisiler ?? []) {
        const kisi = kisiler.get(kimlik);
        if (!kisi) {
          hata(`kisiler: bilinmeyen kişi ${kimlik}`);
          continue;
        }
        const dogum = kisi.dogum?.tarih ? tarihCoz(kisi.dogum.tarih) : null;
        const olum = kisi.olum?.tarih ? tarihCoz(kisi.olum.tarih) : null;
        if (dogum && t.son < dogum.bas) hata(`${kimlik} bu olayda doğmamış`);
        if (olum && t.bas > olum.son)
          hata(`${kimlik} bu olaydan önce ölmüş (anılıyorsa 'anilanlar' alanına yaz)`);
      }
    }
    for (const kimlik of k.anilanlar ?? [])
      if (!kisiler.has(kimlik)) hata(`anilanlar: bilinmeyen kişi ${kimlik}`);
    tarihiKayitDenetle(k, kaynaklar, hata);
  }
}

/** Üç veri dosyasını birlikte denetler; hata metinlerinin listesini döndürür (boşsa veri geçerli). */
export function dogrula({ kaynaklar, karakterler, kronoloji }) {
  const hatalar = [];
  const kaynakTablosu = kaynaklariDenetle(kaynaklar, hatalar);
  const kisiler = karakterleriDenetle(karakterler, kaynakTablosu, hatalar);
  kronolojiyiDenetle(kronoloji, kaynakTablosu, kisiler, hatalar);

  const kullanilan = new Set();
  const topla = (k) => {
    for (const a of [...(k.ttk?.atiflar ?? []), ...(k.kaynaklar ?? [])]) {
      kullanilan.add(a.kaynak);
      if (a.aktaran) kullanilan.add(a.aktaran);
    }
    for (const f of k.farkliAnlatimlar ?? [])
      for (const kimlik of f.kaynaklar ?? []) kullanilan.add(kimlik);
  };
  for (const k of karakterler?.kisiler ?? []) topla(k);
  for (const k of kronoloji?.kayitlar ?? []) topla(k);
  for (const kimlik of Object.keys(kaynakTablosu))
    if (!kullanilan.has(kimlik) && kaynakTablosu[kimlik].kullanim !== "kunye_dogrulama")
      hatalar.push(`kaynak ${kimlik}: hiçbir kayıtta kullanılmıyor`);
  return hatalar;
}

export function veriyiOku(klasor = VERI_KLASORU) {
  const oku = (ad) => JSON.parse(readFileSync(resolve(klasor, ad), "utf8"));
  return {
    kaynaklar: oku("kaynaklar.json"),
    karakterler: oku("karakterler.json"),
    kronoloji: oku("kronoloji.json"),
  };
}

/** Özet sayılar: belgelerde ve PR açıklamasında kullanılır. */
export function ozet({ kaynaklar, karakterler, kronoloji }) {
  const say = (liste, secici) =>
    liste.reduce((t, k) => ({ ...t, [secici(k)]: (t[secici(k)] ?? 0) + 1 }), {});
  return {
    kaynak: Object.keys(kaynaklar.kaynaklar).length,
    ttkKaynak: Object.keys(kaynaklar.kaynaklar).filter((k) => k.startsWith("TTK-")).length,
    kisi: karakterler.kisiler.length,
    kisiGuven: say(karakterler.kisiler, (k) => k.guven),
    kisiTtk: say(karakterler.kisiler, (k) => k.ttk.durum),
    olay: kronoloji.kayitlar.length,
    olayGuven: say(kronoloji.kayitlar, (k) => k.guven),
    olayTtk: say(kronoloji.kayitlar, (k) => k.ttk.durum),
    ihtilaf:
      kronoloji.kayitlar.filter((k) => k.farkliAnlatimlar).length +
      karakterler.kisiler.filter((k) => k.farkliAnlatimlar).length,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const veri = veriyiOku();
  const hatalar = dogrula(veri);
  if (hatalar.length > 0) {
    console.error(`FETRET veri doğrulaması: ${hatalar.length} hata`);
    for (const h of hatalar) console.error(` - ${h}`);
    process.exit(1);
  }
  console.log("FETRET veri doğrulaması temiz.");
  console.log(JSON.stringify(ozet(veri), null, 2));
}
