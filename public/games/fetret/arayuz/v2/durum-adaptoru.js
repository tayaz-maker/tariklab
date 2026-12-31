// FETRET arayüz v2: durum bağdaştırıcısı.
//
// Arayüz v2'de oyun durumunu (durum) ve oyun verisini (veri) okuyan, motoru çağıran TEK dosya budur. Kabuğun
// öbür dosyaları durum ve veri nesnelerine dokunmaz; yalnız buradan dönen düz görünüm nesnelerini kullanır.
// Motor saftır ve olay yaymaz: bağdaştırıcı durumu tutar, her değişiklikte önbelleği siler ve abonelere bildirir.
//
// İki motorla çalışır. Bugünkü motor mevsim mevsim ilerler (turuBitir). Motor yığını (fetret/motor-hedef)
// gün saati (gunuIlerlet, motor/cekirdek/*) ve sözlük (arayuz/dil.js) getirir. Yığına özgü modüller yalnız
// motor `gunuIlerlet` verdiğinde yüklenir; yoksa ilgili alan null döner ve kabuk o öğeyi gizler.
//
// Bu dosyada oyun kuralı ve tarih metni yoktur. Metinler motordan ve veriden gelir; yoksa alan null döner.
// Sözleşme: docs/fetret/gorsel/ARAYUZ-V2.md §3.

import * as MOTOR from "../../motor/index.js";
import { gunIscisiKur, gunuHesapla } from "../gun-zinciri.js";
import { etkiParcalari } from "../parcalar.js";
import { iletiCevir as hamIletiCevir, m, mVar } from "./metin.js";

/** Saat tercihleri eski arayüzle aynı anahtarda durur (gün dışında: gün oyun kaydındadır). */
const SAAT_ANAHTARI = "tariklab.fetret.saat";
/** Gün işçisinden (gun-zinciri.js) beklenen gün bu kadar (ms) gecikirse o gün ana iş parçacığında işlenir. */
const ISCI_SABRI = 600;
/** Kayıtlı hız ayarı yoksa saat bu kademede açılır. */
export const VARSAYILAN_HIZ = 2;

/**
 * Motorun yazısız gönderdiği karar seçenekleri (tutsak ve ahit kararları): yazıları kabukta "secenek." önekiyle
 * metin.js'de. Kart seçeneklerinin yazısı kart verisinden gelir. Liste testte iki motorun kaynağıyla karşılaştırılır.
 */
export const METINSIZ_SECENEKLER = Object.freeze(["oldur", "hapset", "saliver", "kabul", "ret"]);
/** Oyun sonu durumu → son görselinin türü (varlik/son/son.<şehzade>.<tür>.webp). */
export const SON_SAHNESI = Object.freeze({ zafer: "taht", olum: "yas", fetret: "fetret", yenilgi: "fetret" });
/**
 * Oyun sonu durumları (motor/kardes.js): kabukta "son." önekiyle. Liste testte iki motorun kaynağıyla karşılaştırılır.
 * "yenilgi" (meşruiyet çöküşü) yalnız saray dili motorunda (PR #394) vardır.
 */
export const SONUC_DURUMLARI = Object.freeze(["zafer", "olum", "fetret", "yenilgi"]);
/** Bitiş ekranının özet cümleleri (`v2.son.ozet.<ad>`): oyun sonu durumları ve ana hedefle gelen zafer. */
/** Kendi portresi olan kaynaklı varisler ve kurgu varisin çocuk şehzade portresi (varlik/portre). */
export const VARIS_PORTRELERI = Object.freeze(["orhan", "murad"]);
export const VARIS_PORTRESI = "tip.sehzade_cocuk.1";
export const SON_OZETLERI = Object.freeze([...SONUC_DURUMLARI, "hedef"]);
/** Bitiş ekranının sayıları (`v2.son.sayi.<ad>`), gösterim sırasıyla. */
export const SON_SAYILARI = Object.freeze(["muharebe", "kusatma", "saf", "tertip", "isyan", "kan", "sozTutulan", "sozBozulan", "hedef"]);
/** Bitiş ekranında bir kardeşin oyun sonundaki hâli (`v2.son.kardes.<ad>`). */
export const SON_KARDES_HALLERI = Object.freeze(["oldu", "olduren", "hukumdar", "tutsak", "surgun", "rehine"]);
/** Bitiş ekranında tarihten sapma satırları (`v2.son.fark.<ad>`). */
export const SON_FARKLARI = Object.freeze(["hayatta", "olu", "olayBaska", "olayYok"]);
/** Bitiş ekranında en çok bu kadar sapma satırı yazılır (gerisi sayıyla özetlenir). */
export const SON_FARK_SAYISI = 6;
/** Savaş raporunun muharebe türleri (motor/savas.js raporYaz) ve arazi adları: `v2.savas.tip.*`, `v2.savas.araziAd.*`. */
export const SAVAS_TIPLERI = Object.freeze(["meydan", "garnizon", "yerel", "yardim", "huruc", "hucum"]);
export const SAVAS_ARAZILERI = Object.freeze(["ova", "kiyi", "dag"]);
/** Yazısız seçenek: bilinmeyen bir kimlik ham "secenek.x" anahtarı yerine kimliğin kendisiyle gösterilir. */
const metinsiz = (id) => (METINSIZ_SECENEKLER.includes(id) ? null : String(id));
/** Kart kaynağı kurgu ise bu anahtar ilk sıradadır (yığında motordan gelir). */
const KURGU_YEDEK = "KURGU";

/**
 * Başlangıç akışının senaryoları. Motor senaryo veriyorsa (veri.senaryo ve veri.senaryoSirasi, PR #393) adı, açıklaması,
 * akışları, varsayılan akışı ve zorluk seçicisi oradan gelir; arayüz yalnız imalı cümleyi ekler (senaryo.json). Motorda
 * senaryo yoksa bu yedek kullanılır: Tarihî → "tarihi" akışı, Alternatif → "alternatif" akışı (ARAYUZ-V2.md §10).
 * `zorlukSecilir`: oyuncu zorluğu kendisi seçer mi.
 */
const SENARYO_YEDEK = Object.freeze({
  tarihi: { mod: "tarihi", akislar: ["tarihi"], zorlukSecilir: false, motordan: false },
  alternatif: { mod: "alternatif", akislar: ["alternatif"], zorlukSecilir: true, motordan: false },
});
/** Alternatif tarihte seçilen zorluk → motor zorluğu (veri.zorluk: gelir çarpanları, rakip tavrı). "Çok zor"un karşılığı yok. */
const ZORLUK_MOTORU = Object.freeze({ kolay: "celebi", orta: "sehzade", zor: "padisah" });
/**
 * Tarihî senaryoda motor zorluğu olağandır (orta → "sehzade"; motor senaryosunda zorluk seçici kapalıysa motor da bunu
 * zorlar). Şehzade kartındaki zorluk rozeti bilgidir: ölçülen zafer oranından gelir, motora gitmez.
 */
const TARIHI_SEVIYE = "orta";

const KOK = new URL("../../", import.meta.url);

/** Tarayıcıda veri dosyalarını oyunun kökünden okur. Node testleri kendi okuyucusunu verir. */
async function agOkuyucu(yol) {
  const yanit = await fetch(new URL(yol, KOK));
  if (!yanit.ok) throw new Error(`${yol}: ${yanit.status}`);
  return yanit.json();
}

/** Yığına özgü modüller: yalnız motor gün saatini destekliyorsa yüklenir (eski motorda 404 üretmesin). */
export async function cekirdekYukle(motor = MOTOR) {
  if (typeof motor.gunuIlerlet !== "function") return null;
  const [gun, kopru, saat, dil] = await Promise.all([
    import("../../motor/cekirdek/gun.js"),
    import("../../motor/cekirdek/mevsim-koprusu.js"),
    import("../../motor/cekirdek/saat.js"),
    import("../dil.js"),
  ]);
  return { gun, kopru, saat, dil };
}

/**
 * Veriyi yükler ve bağdaştırıcıyı kurar.
 * `oku(yol)`: oyun köküne göre yol (ör. "veri/kartlar.json") alır, JSON döndürür.
 */
export async function yukle({ oku = agOkuyucu, motor = MOTOR, sorgu = "", depo = null, isciAc = tarayiciIscisi(sorgu), ertele = null } = {}) {
  const [tarih, oyun, kartlar, senaryo, cekirdek, gorselKaynak] = await Promise.all([
    oku("veri/tarih_verisi.json"),
    oku("veri/oyun_verisi.json"),
    oku("veri/kartlar.json"),
    oku("arayuz/v2/senaryo.json"),
    cekirdekYukle(motor),
    // Çevrilmiş görsellerin listesi: kartın adını verdiği olay görseli henüz çizilmemişse tema görseline düşülür (404 yok).
    oku("varlik/gorsel-kaynak.json").catch(() => null),
  ]);
  if (cekirdek?.dil?.dilYukle) await cekirdek.dil.dilYukle((ad) => oku(`dil/${ad}`), { sorgu, depo });
  // İçerik çevirisi (kartlar, adlar, sözler): Türkçe dışındaki dilde `veri/ceviri/<dil>.json` varsa metin alanları
  // verinin üstüne yazılır; dosya ya da kayıt yoksa Türkçe kalır.
  const etkin = cekirdek?.dil?.etkinDil?.() ?? "tr";
  // Harita yazıları için: illerin Türkçe kısa adı (çeviriden önce) ve çeviri dosyasının harita adları sözlüğü.
  const haritaAdlari = { adlar: null, ilAsil: Object.fromEntries((oyun?.bolgeler ?? []).map((b) => [b.id, b.kisa])) };
  if (etkin !== "tr") {
    const cv = await oku(`veri/ceviri/${etkin}.json`).catch(() => null);
    if (cv) icerikCevirisiUygula({ oyun, tarih, kartlar }, cv);
    haritaAdlari.adlar = cv?.harita?.adlar ?? null;
  }
  const ham = { tarih, oyun, kartlar };
  const veri = motor.veriHazirla(ham);
  // Çevrilmiş görseller (kök klasöre göre ad, uzantısız, yalnız büyük boy): yalnız bunlar istenir, gelmeyen dosya 404 vermez.
  const cevrilmis = (kok) => (gorselKaynak?.dosyalar ? new Set(Object.keys(gorselKaynak.dosyalar).filter((d) => d.startsWith(`${kok}/`) && !d.includes("~")).map((d) => d.slice(kok.length + 1, -5))) : null);
  // Gün işçisi de aynı veriyi (çevirisi bindirilmiş hâliyle) kullanır: iki yerde hesaplanan gün aynı çıkar.
  const isci = cekirdek && isciAc ? gunIscisiKur(ham, isciAc) : null;
  return adaptorKur({ veri, motor, cekirdek, depo, senaryo, olayGorselleri: cevrilmis("olay"), sonGorselleri: cevrilmis("son"), haritaAdlari, isci, ertele, oku });
}

/** Tarayıcıda gün işçisini açan işlev; Worker yoksa (Node sınamaları, eski tarayıcı) ya da `?isci=0` ile null. */
function tarayiciIscisi(sorgu) {
  if (typeof Worker !== "function" || typeof document === "undefined" || new URLSearchParams(sorgu).get("isci") === "0") return null;
  return () => new Worker(new URL("../gun-isci.js", import.meta.url), { type: "module", name: "fetret-gun" });
}

/**
 * İçerik çevirisini veriye bindirir (yerinde değiştirir). Çeviri dosyası verinin biçimini izler, yalnız şu farkla:
 * kimlikli nesnelerden oluşan dizi (`[{ id, ... }]`) çeviride kimliğe göre nesnedir (`{ "<id>": { ... } }`).
 * Yalnız METİN yazılır: hedefte dizgi olan yere çeviride dizgi varsa konur; sayılar, kimlikler, etkiler, koşullar ve
 * hedefte olmayan alanlar asla değişmez. Böylece çeviri oyunun kuralına dokunamaz. Dönen: yazılan metin sayısı.
 * Çeviri dosyasının kendi açıklama alanları (`_` ile başlayan) atlanır.
 */
export function icerikCevirisiUygula(hedef, ceviri) {
  let sayi = 0;
  const bindir = (h, c) => {
    if (!h || typeof h !== "object" || !c || typeof c !== "object") return;
    if (Array.isArray(h)) {
      const kimlikli = h.length && h.every((x) => x && typeof x === "object" && typeof x.id === "string");
      if (kimlikli && !Array.isArray(c)) {
        for (const x of h) if (Object.hasOwn(c, x.id)) bindir(x, c[x.id]);
        return;
      }
      if (Array.isArray(c))
        c.forEach((cx, i) => {
          if (i >= h.length) return;
          if (typeof h[i] === "string" && typeof cx === "string" && cx.trim()) {
            h[i] = cx;
            sayi++;
          } else bindir(h[i], cx);
        });
      return;
    }
    for (const [k, cv] of Object.entries(c)) {
      if (k.startsWith("_") || !Object.hasOwn(h, k)) continue;
      if (typeof h[k] === "string") {
        if (typeof cv === "string" && cv.trim()) {
          h[k] = cv;
          sayi++;
        }
      } else bindir(h[k], cv);
    }
  };
  bindir(hedef, ceviri);
  return sayi;
}

const yuvarla = (n) => (Number.isFinite(n) ? Math.round(n * 10) / 10 : null);

/** Etki metnindeki işaretten yön: "+5" ya da "+%5" artış, "−5" azalış; işaret yoksa yön yok (ör. "Bizans ile ahit"). */
export function yonBul(metin) {
  if (/(^|[\s(:])\+\s?%?\d/.test(metin)) return "artis";
  if (/(^|[\s(:])[−-]\s?%?\d/.test(metin)) return "azalis";
  return "yok";
}

let haritaModulu = null;

/**
 * Harita modülünü bir kez yükler: varsayılan tuval haritası (harita-tuval.js, sürüm 2); sorguda harita=v3 ise SVG
 * harita (harita-v3.js, dönüş yolu), harita=v2 ise eski harita (harita-v2.js). Harita bir görünüm modülüdür ama
 * motorun yapılarını okur; v2 kabuğu onu yalnız buradan alır (kabuk dosyaları arayuz/v2 dışından içe almaz).
 */
export function haritaModuluYukle(sorgu = globalThis.location?.search ?? "") {
  const secim = new URLSearchParams(sorgu).get("harita");
  haritaModulu ??= secim === "v2" ? import("../harita-v2.js") : secim === "v3" ? import("../harita-v3.js") : import("../harita-tuval.js");
  return haritaModulu;
}

/** Danışman eşikleri: hazinede bu kadar akçe birikmiş ve harcanacak iş varsa "boşta bekliyor" denir. */
export const DANISMAN = Object.freeze({ akce: 40 });
/** Rakip yaptığında sıradan sayılan haber türleri (siradanHaber). Fetih, kuşatma, savaş, ahit ve ölüm burada yoktur. */
export const SIRADAN_HABERLER = new Set(["lutuf", "saf_degisimi", "divan", "asker", "intikal", "elci", "vergi", "imar", "siyaset", "atama", "ucretli", "ucretli_bitti", "kol", "hedef", "yipranma", "taraftar", "cagri", "tedbir", "etken_bitti", "ittifak", "siginma", "rehine", "rehine_dondu", "harac", "harac_kesildi", "talep_acildi", "talep_karsilandi", "talep_dustu"]);
/** İl kartında emir verilememesinin nedenleri (ilEngeli); metinleri `harita.engel.<neden>`. */
export const IL_ENGELLERI = Object.freeze(["karar", "tutsak", "rehine", "kusatma", "baskasi", "yolda", "kapali", "asker", "yurudu", "surgun", "kale", "bogaz", "uzak"]);
/** Öneri listesinin boyu ve seferin önerilmesi için en az güç oranı (il kartındaki "üstünsün" eşiği). */
export const ONERI = Object.freeze({ enCok: 3, seferOrani: 1.15, hedefOrani: 0.9 });

/**
 * Karşılaştırılan kalemler (karar sonucu, mevsim özeti, Taht yolu penceresi), gösterim sırasıyla. İlk üçü sayım, son dördü
 * 0-100 destektir. Adları `kalem.ad.<id>`, ne işe yaradıkları `kalem.ne.<id>`.
 */
export const KALEMLER = Object.freeze(["il", "akce", "asker", "hanedan", "ulema", "gazi", "halk"]);
/** Saatin kendiliğinden durduğu ama ekranda karar ya da pencere açmayan nedenler; metinleri `durdu.<neden>`. */
export const DURUS_NEDENLERI = Object.freeze(["dusman_sinirda", "kusatma_sonucu", "hazine_ekside", "mevsim_ozeti"]);
/** Mevsim özetinde en çok bu kadar haber yazılır. */
export const OZET_HABERI = 4;

/** Meşruiyet bu kadar (puan) değişince sarayda bir yüz tepki verir; altı sessiz geçer (mevsimlik küçük akış). */
export const MESRUIYET_TEPKISI = 1;
/** Sütunun yüzü: önce makam sahibi, yoksa bu türlerden en sadık adam. */
export const MESRUIYET_YUZU = Object.freeze({
  hanedan: { makam: "vezir", turler: ["vezir"] },
  ulema: { makam: "kazasker", turler: ["ulema"] },
  gazi: { makam: "beylerbeyi", turler: ["ucbeyi", "bey"] },
  halk: { makam: null, turler: ["tuccar", "bey"] },
});

/**
 * Bağdaştırıcıyı kurar. `veri` motorun veriHazirla çıktısıdır; `cekirdek` cekirdekYukle çıktısı ya da null. `isci`:
 * sıradaki günleri önden hesaplayan gün işçisi (gun-zinciri.js) ya da null. `ertele(is)`: işi tarayıcının boş anına
 * bırakır (otomatik kayıt); verilmezse iş hemen yapılır.
 * Dönen nesnenin bütün okuma işlevleri düz nesne döndürür; yazma işlevleri {tamam, hata?, ...} döndürür.
 */
export function adaptorKur({ veri, motor = MOTOR, cekirdek = null, depo = null, senaryo = null, olayGorselleri = null, sonGorselleri = null, haritaAdlari = null, isci = null, ertele = null, oku = async () => null }) {
  const C = cekirdek;
  let durum = null;
  let saat = null;
  let kararSakli = false;
  let nesil = 0;
  let onbellek = {};
  const aboneler = new Set();
  let anlatiHizmeti = null;

  // ---------------------------------------------------------------- iç yardımcılar
  /** Koltuğu devralan varis (motor/kardes.js): `{ ad, adM?, baba, tur, olum }`; yoksa null. */
  const varisi = (id) => durum?.sehzadeler?.[id]?.varis ?? null;
  const varisAdi = (v) => (v.adM ? hamIletiCevir(v.adM, v.ad) : v.ad);
  const ad = (id) => (id == null ? null : varisi(id) ? varisAdi(varisi(id)) : (veri.sehzade[id]?.ad ?? veri.aktor?.[id]?.ad ?? veri.bolge?.[id]?.kisa ?? id));
  /** İleti kaydında babanın adını varisin adıyla değiştirir (günlük kayıtlarını motor zaten böyle yazar). */
  const adDegistir = (k, eski, yeni) => {
    if (!k?.p) return k;
    let p = null;
    for (const [a, v] of Object.entries(k.p)) {
      const y = v === eski ? yeni : v && typeof v === "object" && typeof v.k === "string" ? adDegistir(v, eski, yeni) : v;
      if (y !== v) (p ??= { ...k.p })[a] = y;
    }
    return p ? { ...k, p } : k;
  };
  /** Motorun bugünü anlatan iletileri (hata, öngörü, gerekçe): koltuk varise geçtiyse onun adıyla kurulur. */
  const iletiCevir = (k, yedek, bicimler) => {
    let y = k;
    for (const q of veri.sehzadeSirasi ?? []) {
      const v = varisi(q);
      if (v) y = adDegistir(y, v.baba, v.adM ?? v.ad);
    }
    // Ad değiştiyse motorun Türkçe yedeği eski adı taşır: yedek olarak kullanılmaz.
    return y === k ? hamIletiCevir(k, yedek, bicimler) : hamIletiCevir(y, "", bicimler) || yedek;
  };
  const ilAdi = (id) => (id == null ? null : (veri.bolge?.[id]?.kisa ?? veri.bolge?.[id]?.ad ?? id));
  const gorunenler = (liste, oyuncu) => liste.filter((g) => !g.gizli || g.kim === oyuncu);

  /** Sözlükte anahtar varsa çevirisi, yoksa verilen Türkçe yedek. */
  function ceviri(anahtar, yedek, degiskenler) {
    const t = C?.dil?.t;
    if (typeof t !== "function") return yedek;
    const s = t(anahtar, degiskenler);
    return s && s !== anahtar ? s : yedek;
  }

  function satirlar(etki) {
    if (!etki) return [];
    return etkiParcalari(veri, etki).map((p) => ({ metin: p.metin, ton: p.ton, yon: yonBul(p.metin), alan: p.alan ?? null }));
  }

  // Otomatik kayıt (sürüm 2): oyuncunun her kararından, her işinden ve her mevsim sonundan sonra ayrı bir anahtara
  // yazılır; açılış ekranı "kaldığın yerden sürdür" der. Motorun üç yuvasına dokunmaz, onun kayıt metnini ve
  // doğrulamasını kullanır. Oyun bitince silinir. Gün gün yazılmaz (hızlı saatte her gün kayıt, kareyi uzatır).
  const OTOMATIK = `${motor.KAYIT_ANAHTARI ?? "tariklab.fetret"}.otomatik`;
  const OTOMATIK_SEBEP = new Set(["karar", "eylem", "mevsim"]);
  // Yeni oyun açılınca eski oyunun otomatik kaydı bir kez "önceki oyun" anahtarına taşınır: yeni oyunun ilk kaydı onu
  // sessizce silmesin (tek otomatik yuva vardı; başka şehzadeyle denemeye başlayan oyuncu eski oyununu yitiriyordu).
  const ONCEKI = `${OTOMATIK}.onceki`;
  function oncekineTasi() {
    if (!depo) return;
    try {
      const metin = depo.getItem(OTOMATIK);
      const bilgi = depo.getItem(`${OTOMATIK}.bilgi`);
      if (!metin || !bilgi) return;
      depo.setItem(ONCEKI, metin);
      depo.setItem(`${ONCEKI}.bilgi`, bilgi);
      depo.removeItem(OTOMATIK);
      depo.removeItem(`${OTOMATIK}.bilgi`);
    } catch {
      /* depo dolu ya da kapalı: önceki kayıt taşınamaz, yeni oyun yine açılır */
    }
  }
  function kayitBilgisi(anahtar) {
    if (!depo) return null;
    try {
      const ham = depo.getItem(`${anahtar}.bilgi`);
      if (!ham || !depo.getItem(anahtar)) return null;
      const b = JSON.parse(ham);
      return veri.sehzade[b?.oyuncu] ? { zaman: zamanYaz(b.etiket ?? null), sehzade: b.oyuncu, sehzadeAd: ad(b.oyuncu) } : null;
    } catch {
      return null;
    }
  }
  const MEVSIM_BASI = "tariklab.fetret.v2.mevsimBasi";
  let mevsimBasi = null;
  // Bu oyunun otomatik kaydı başladı mı? Karar verilmeden kayıt yazılmaz (açılış ekranı boş bir "sürdür" göstermesin,
  // eski oyunun kaydı "önceki"ye boşuna taşınmasın): sekme gizlenince yazılan kayıt da bu kurala uyar.
  let otoBasladi = false;
  function otomatikKaydet() {
    if (!depo || !durum || typeof motor.kayitMetni !== "function") return;
    try {
      if (durum.sonuc) {
        depo.removeItem(OTOMATIK);
        depo.removeItem(`${OTOMATIK}.bilgi`);
        return;
      }
      depo.setItem(OTOMATIK, motor.kayitMetni(durum));
      depo.setItem(`${OTOMATIK}.bilgi`, JSON.stringify({ etiket: ozet().zaman, oyuncu: durum.oyuncu }));
      depo.setItem(MEVSIM_BASI, JSON.stringify(mevsimBasi));
      otoBasladi = true;
    } catch {
      /* depo dolu ya da kapalı: otomatik kayıt atlanır, oyun sürer */
    }
  }

  // Kayıt metni oyun uzadıkça yarım MB'ye yaklaşır: oyuncunun tıkladığı ya da saatin aktığı kareye bindirilmez, tarayıcı
  // boşken yazılır (`ertele`). Kaydı okuyan ya da oyunu değiştiren her iş önce bekleyen kaydı yazar (bekleyeniYaz).
  let kayitBekliyor = false;
  function kaydiPlanla() {
    if (!ertele) return otomatikKaydet();
    if (kayitBekliyor) return;
    kayitBekliyor = true;
    ertele(bekleyeniYaz);
  }
  function bekleyeniYaz() {
    if (!kayitBekliyor) return;
    kayitBekliyor = false;
    otomatikKaydet();
  }

  function bildir(sebep, ek = {}) {
    if (OTOMATIK_SEBEP.has(sebep)) kaydiPlanla();
    for (const fn of [...aboneler]) {
      try {
        fn({ sebep, ...ek });
      } catch (hata) {
        // Bir abonenin hatası öbürlerini durdurmaz; konsola düşer.
        queueMicrotask(() => {
          throw hata;
        });
      }
    }
  }

  function durumuDegistir(yeni, sebep, ek) {
    durum = yeni;
    onbellek = {};
    if (saat) saat.gun = durum.gun;
    bildir(sebep, ek);
  }

  function oyunVar() {
    return durum !== null;
  }

  /** Oyun açılınca, tarayıcı boşken gün işçisi açılır: oyuncu saati başlatana dek motoru ve veriyi yüklemiş olur. */
  function isciyiHazirla() {
    if (isci && ertele) ertele(() => isci.hazirla());
  }

  /** Kayıttan okunan durumu oyuna koyar (yuva ya da otomatik kayıt). */
  function yukleneniAc(yeni) {
    bekleyeniYaz(); // kapanan oyunun son hâli
    kararSakli = false;
    otoBasladi = true;
    durum = yeni;
    mevsimBasiKur({ yukleme: true });
    durumuDegistir(yeni, "yukle", {});
    saatKur();
    bildir("saat", {});
    isciyiHazirla();
    return { tamam: true };
  }

  const ozet = () => (onbellek.ozet ??= motor.ozet(durum, veri));

  /** Saati durduran engel: oyun sonu, bekleyen karar; yoksa false. */
  function engel() {
    if (!durum) return "oyuncu";
    if (durum.sonuc) return "oyun_sonu";
    if (durum.bekleyen.length) return "karar_olayi";
    return false;
  }

  /**
   * Meşruiyet sütununun oyuncunun sarayındaki yüzü: önce o işin makam sahibi, yoksa o zümreden en sadık adam.
   * Hanedan: vezir; ulema: kazasker; gaziler: beylerbeyi ya da uç beyi; halk: tüccar ya da bey. Zümresinden kimse yoksa
   * vezir, o da yoksa saraydaki en sadık adam; sarayda kimse yoksa null.
   */
  function mesruiyetYuzu(d, alan) {
    const y = MESRUIYET_YUZU[alan];
    if (!y) return null;
    const p = d.oyuncu;
    const makamli = y.makam && typeof motor.makamSahibi === "function" ? motor.makamSahibi(d, p, y.makam) : null;
    const saray = veri.aktorSirasi
      .filter((id) => veri.aktor[id].tur !== "disguc" && d.aktorler[id]?.hayatta && d.aktorler[id].taraf === p)
      .sort((a, b) => (d.aktorler[b].sadakat?.[p] ?? 0) - (d.aktorler[a].sadakat?.[p] ?? 0));
    // Zümresinden kimse yoksa söz vezire, o da yoksa saraydaki en sadık adama düşer (haberi biri getirmelidir).
    const vezir = typeof motor.makamSahibi === "function" ? motor.makamSahibi(d, p, "vezir") : null;
    const aday = makamli ?? saray.find((id) => y.turler.includes(veri.aktor[id].tur)) ?? vezir ?? saray[0];
    return aday ? { id: aday, ad: veri.aktor[aday].ad } : null;
  }

  /**
   * İki durum arasında oyuncunun meşruiyetindeki belirgin değişimler (en az MESRUIYET_TEPKISI puan): her biri bir yüzle
   * (mesruiyetYuzu) ve son nedeniyle. Arayüz bildirimi o kişinin ağzından gösterir; portresi kızarır ya da aydınlanır.
   */
  function mesruiyetTepkileri(eski, yeni) {
    if (!eski || !yeni || eski.oyuncu !== yeni.oyuncu) return [];
    const p = yeni.oyuncu;
    const liste = [];
    for (const alan of motor.MESRUIYET ?? Object.keys(yeni.sehzadeler[p].mesruiyet)) {
      const n = Math.round(((yeni.sehzadeler[p].mesruiyet[alan] ?? 0) - (eski.sehzadeler[p].mesruiyet[alan] ?? 0)) * 10) / 10;
      if (Math.abs(n) < MESRUIYET_TEPKISI) continue;
      const son = (yeni.sehzadeler[p].degisim ?? []).findLast((x) => x.m === alan && Math.sign(x.n) === Math.sign(n));
      liste.push({ alan, alanAd: ceviri(`mesruiyet.${alan}`, motor.MESRUIYET_ADI?.[alan] ?? alan), n, neden: son ? iletiCevir(son.nm, son.neden) : null, yuz: mesruiyetYuzu(yeni, alan) });
    }
    return liste;
  }

  // ---------------------------------------------------------------- ilerleme: neyin ne kadar değiştiği
  /** Oyuncunun başlangıç paketi (senaryo verisinden): ilerleme hep oyunun ilk gününe göre ölçülür. */
  const baslangicPaketi = () => veri.senaryo?.[durum.senaryo]?.sehzadeler?.[durum.oyuncu]?.baslangic ?? veri.sehzade[durum.oyuncu]?.baslangic ?? {};
  const illeri = (d, q) => veri.bolgeSirasi.filter((id) => d.bolgeler[id]?.sahip === q);
  /** Karşılaştırılan kalemlerin (KALEMLER) o durumdaki değerleri; üst çubuğun yazdığı tam sayılarla aynı (motor.ozet). */
  function olcum(d) {
    const s = d.sehzadeler[d.oyuncu];
    const o = { il: illeri(d, d.oyuncu).length, akce: Math.floor(s.akce), asker: Math.round(s.asker) };
    for (const id of KALEMLER.slice(3)) o[id] = Math.round(s.mesruiyet[id] ?? 0);
    return o;
  }
  const tavri = (n) => (typeof motor.hizipTavri === "function" ? motor.hizipTavri(n) : n >= 60 ? "sadik" : n < 35 ? "huzursuz" : "kararsiz");
  const tavirAdi = (tavir) => ceviri(`motor.hizip.tavir.${tavir}`, motor.TAVIR_ADI?.[tavir] ?? tavir);
  /** İki ölçümün farkı: her kalemin öncesi, sonrası, farkı; destekte ayrıca tavır (sadık, kararsız, huzursuz) değiştiyse adı. */
  const kiyasla = (once, sonra) =>
    KALEMLER.map((id, i) => {
      const destek = i >= 3;
      const [t0, t1] = destek ? [tavri(once[id]), tavri(sonra[id])] : [null, null];
      return { id, ad: m(`kalem.ad.${id}`), destek, once: once[id], sonra: sonra[id], fark: sonra[id] - once[id], tavir: t1, tavirAd: destek ? tavirAdi(t1) : null, tavirDegisti: t0 !== t1 };
    });

  /**
   * İki durum arasında oyuncunun gözüne sokulması gerekenler: aldığı ve yitirdiği iller, ölen kardeşler, koltuğun
   * varise geçmesi, tamamlanan hedefler. Kabuk bunlara geçiş sahnesi ve harita şeridi gösterir.
   */
  function onemliDegisimler(once, sonra) {
    const o = { fetih: [], kayip: [], olum: [], hedef: [], varis: null };
    if (!once || !sonra || once.oyuncu !== sonra.oyuncu) return o;
    const p = sonra.oyuncu;
    for (const id of veri.bolgeSirasi) {
      const [e, y] = [once.bolgeler[id]?.sahip ?? null, sonra.bolgeler[id]?.sahip ?? null];
      if (e === y) continue;
      if (y === p) o.fetih.push({ il: id, ilAd: ilAdi(id), eskiAd: ad(e) });
      else if (e === p) o.kayip.push({ il: id, ilAd: ilAdi(id), yeniAd: ad(y), asi: Boolean(sonra.bolgeler[id]?.asi) });
    }
    for (const q of veri.sehzadeSirasi) {
      const [e, y] = [once.sehzadeler[q], sonra.sehzadeler[q]];
      if (q !== p && e.hayatta && !y.hayatta) o.olum.push({ id: q, ad: ad(q), failAd: ad(y.olum?.fail ?? null), benden: y.olum?.fail === p, kalan: veri.sehzadeSirasi.filter((x) => x !== p && sonra.sehzadeler[x].hayatta).length });
    }
    const varis = sonra.sehzadeler[p].varis;
    if (varis && varis.uye !== once.sehzadeler[p].varis?.uye) o.varis = { id: p, ad: varisAdi(varis), babaAd: varis.baba ?? null };
    const eskiHedef = new Set(Object.keys(once.sehzadeler[p].hedefler ?? {}));
    for (const id of Object.keys(sonra.sehzadeler[p].hedefler ?? {})) if (!eskiHedef.has(id) && veri.hedef?.[id]) o.hedef.push({ id, ad: veri.hedef[id].ad, odulSatirlari: satirlar(veri.hedef[id].odul) });
    return o;
  }

  // Mevsimin başındaki hâl (mevsimBasi): mevsim kapanınca özet buna göre yazılır. Oyun kaydına girmez; otomatik kayıtla
  // birlikte ayrı anahtara yazılır (sayfa mevsimin ortasında kapanıp açılırsa özet yine tam olsun). Eşi yoksa özet
  // kaldığı yerden sayar.
  const mevsimKimligi = () => `${durum.tohum}|${durum.oyuncu}|${durum.tur}`;
  const kardesIlleri = (d) => Object.fromEntries(veri.sehzadeSirasi.filter((q) => q !== d.oyuncu).map((q) => [q, illeri(d, q).length]));
  function mevsimBasiKur({ yukleme = false } = {}) {
    if (!durum) return;
    if (yukleme) {
      try {
        const k = JSON.parse(depo?.getItem(MEVSIM_BASI) ?? "null");
        if (k?.kimlik === mevsimKimligi() && KALEMLER.every((id) => Number.isFinite(k.olcum?.[id])) && k.iller) return void (mevsimBasi = k);
      } catch {
        /* kayıt bozuk: bugünden sayılır */
      }
    }
    mevsimBasi = { kimlik: mevsimKimligi(), olcum: olcum(durum), iller: kardesIlleri(durum) };
  }
  /** Kapanan mevsimin özeti; ardından yeni mevsimin başı yazılır. */
  function mevsimiKapat() {
    const basi = mevsimBasi;
    const biten = durum.tur - 1;
    const p = durum.oyuncu;
    const haberler = gorunenler(durum.gunluk, p)
      .filter((g) => g.t === biten && (g.kim === p || g.hedef === p || g.veri?.eski === p || ["kardes_kani", "varis", "aile_olum", "dunya"].includes(g.tip)) && !["kart", "hedef"].includes(g.tip))
      .map(haberGorunumu)
      .filter((g) => !g.siradan)
      .slice(-OZET_HABERI)
      .map((g) => g.metin);
    const simdi = kardesIlleri(durum);
    const ozetNesnesi = {
      bitenAd: turZamani(biten),
      yeniAd: turZamani(durum.tur),
      mevsim: C ? (C.gun.gunBilgisi(durum.gun).mevsim ?? null) : null,
      kalemler: kiyasla(basi?.olcum ?? olcum(durum), olcum(durum)),
      kardesler: veri.sehzadeSirasi.filter((q) => q !== p).map((q) => ({ id: q, ad: ad(q), hayatta: Boolean(durum.sehzadeler[q].hayatta), il: simdi[q], fark: simdi[q] - (basi?.iller?.[q] ?? simdi[q]) })),
      haberler,
    };
    mevsimBasiKur();
    return ozetNesnesi;
  }

  /** Motoru çağıran ortak yazma yolu: hata varsa durum değişmez. */
  function yaz(sebep, cagri) {
    if (!durum) return { tamam: false, hata: m("hata.baslamadi") };
    const onceki = durum.gunluk.length;
    const r = cagri(durum);
    if (!r?.sonuc?.tamam) return { ...(r?.sonuc ?? {}), tamam: false, hata: r?.sonuc?.hata ? iletiCevir(r.sonuc.hataM, r.sonuc.hata) : m("hata.olmadi") };
    const yeniHaberler = gorunenler(r.durum.gunluk.slice(onceki), r.durum.oyuncu).map(haberGorunumu);
    const once = durum;
    const tepkiler = mesruiyetTepkileri(once, r.durum);
    const kalemler = kiyasla(olcum(once), olcum(r.durum));
    const onemli = onemliDegisimler(once, r.durum);
    const kapandi = r.durum.tur !== once.tur && !r.durum.sonuc;
    durum = r.durum;
    const mevsimOzeti = kapandi ? mevsimiKapat() : null;
    durumuDegistir(r.durum, sebep, { yeniHaberler, tepkiler, onemli, kalemler, mevsimOzeti });
    if (saat && C) {
      if (durum.sonuc) C.saat.nedenleDurdur(saat, "oyun_sonu");
      else if (durum.bekleyen.length) C.saat.nedenleDurdur(saat, "karar_olayi");
    }
    return { ...r.sonuc, tamam: true, yeniHaberler, tepkiler, kalemler, onemli };
  }

  // Takvim adları: motor Türkçe ad verir ("Güz 1402", "1 Eylül 1402"); arayüz kimliğe çevirip sözlükten yazar
  // (v2.mevsim.<id>, v2.ay.<1-12>, v2.tarih.*). Tanınmayan biçim olduğu gibi kalır.
  const MEVSIM_KIMLIGI = Object.fromEntries(Object.entries(C?.gun?.MEVSIM_ADLARI ?? {}).map(([id, a]) => [a, id]));
  /** Mevsim sırasından takvim adı ("Güz 1402" → sözlükten). Oyunun son mevsimini aşmaz. */
  const turZamani = (tur) => (Number.isInteger(tur) && typeof motor.turAdi === "function" ? zamanYaz(motor.turAdi(Math.max(0, Math.min(tur, (veri.sabit?.turSayisi ?? 44) - 1)))) : null);

  /**
   * Bitiş ekranının dökümü: özet (kim, ne zaman, elinde ne kaldı), oyunun sayıları, her kardeşin bu oyundaki ve
   * tarihteki sonu, tarihten sapmalar. Hepsi motorun kaydından okunur; cümleleri panel sözlükten kurar.
   */
  function sonDokumu(s, sonDurum) {
    const p = durum.oyuncu;
    const ben = durum.sehzadeler[p];
    const iller = (q) => (typeof motor.bolgeleri === "function" ? motor.bolgeleri(durum, q).length : Object.values(durum.bolgeler).filter((b) => b.sahip === q).length);
    const hedefler = typeof motor.hedefDurumu === "function" ? motor.hedefDurumu(durum, veri, p) : [];
    const ist = durum.istatistik ?? {};
    const sayi = { muharebe: ist.muharebe, kusatma: ist.kusatma, saf: ist.saf, tertip: ist.tertip, isyan: ist.isyan, kan: ben.kan, sozTutulan: durum.sozKaydi?.tutulan, sozBozulan: durum.sozKaydi?.bozulan, hedef: hedefler.filter((x) => x.durum === "tamam").length };
    const tarihiOlum = (q) => {
      const olay = veri.olay?.[motor.TARIHI_OLAY?.[q]];
      return olay ? { zaman: turZamani(olay.tur), failAd: ad(motor.TARIHI_FAIL?.[q] ?? null) } : null;
    };
    const ts = typeof motor.tarihiSonuc === "function" ? motor.tarihiSonuc(durum, veri) : null;
    const kardesler = veri.sehzadeSirasi.map((q) => {
      const x = durum.sehzadeler[q];
      const hal = !x.hayatta ? (x.olum?.fail ? "olduren" : "oldu") : x.durum === "tutsak" ? "tutsak" : x.durum === "surgun" ? (x.emanet ? "rehine" : "surgun") : "hukumdar";
      return {
        id: q,
        ad: ad(q),
        oyuncu: q === p,
        hayatta: Boolean(x.hayatta),
        hal,
        zaman: x.olum ? turZamani(x.olum.tur) : null,
        failAd: ad(x.olum?.fail ?? null),
        tutanAd: ad(x.tutan ?? null),
        sarayAd: ad(x.saray ?? null),
        il: iller(q),
        asker: Math.round(x.asker ?? 0),
        tarihteOlum: tarihiOlum(q),
        tarihteKazandi: ts?.tarihiKazanan === q,
        // Koltuğu oğlu devraldıysa: babanın adı ve sonu (ad yukarıda artık varisin adıdır).
        varis: x.varis ? { babaAd: x.varis.baba, zaman: turZamani(x.varis.olum?.tur ?? x.varis.tur), failAd: ad(x.varis.olum?.fail ?? null) } : null,
      };
    });
    const donem = typeof motor.donemSonu === "function" ? motor.donemSonu(durum, veri) : null;
    const farklar = donem?.sapmalar ?? [];
    const an = turZamani(durum.tur);
    const dil = C?.dil?.etkinDil?.() ?? "tr";
    const satirlar = farklar
      .filter((f) => f.tur === "hayat" || f.tur === "olay")
      .map((f) =>
        f.tur === "hayat"
          ? { tur: f.tarihte ? "hayatta" : "olu", ad: ad(f.sehzade), zaman: an }
          : { tur: Number.isInteger(f.oyunda) ? "olayBaska" : "olayYok", ad: veri.olay?.[f.olay]?.ad ?? f.olay, tarihte: turZamani(f.tarihte), oyunda: Number.isInteger(f.oyunda) ? turZamani(f.oyunda) : null },
      );
    return {
      ozetTuru: sonDurum === "zafer" && s.alt === "hedef" ? "hedef" : sonDurum,
      ozet: { ad: ad(p), zaman: turZamani(s.tur), mevsim: Number.isInteger(s.tur) ? s.tur + 1 : null, il: iller(p), asker: Math.round(ben.asker ?? 0), akce: Math.round(ben.akce ?? 0), mesruiyet: typeof motor.mesruiyetOrtalamasi === "function" ? Math.round(motor.mesruiyetOrtalamasi(durum, p)) : null, failAd: ad(ben.olum?.fail ?? null) },
      sayilar: SON_SAYILARI.filter((id) => Number.isFinite(sayi[id])).map((id) => ({ id, n: sayi[id], ...(id === "hedef" ? { toplam: hedefler.length } : {}) })),
      kardesler,
      tarih: {
        kazananAd: ad(ts?.tarihiKazanan ?? null),
        ayni: Boolean(ts?.ayni),
        uygunluk: donem?.uygunluk ?? null,
        farklar: satirlar.slice(0, SON_FARK_SAYISI),
        kalan: Math.max(0, satirlar.length - SON_FARK_SAYISI),
        toprak: farklar.filter((f) => f.tur === "toprak").length,
        // 1413'ten sonra gerçekte olanlar: oyunun sonucuna göre değişmez, tarihin devamıdır.
        epilog: (donem?.epilog ?? []).map((e) => ({ id: e.id, baslik: e.baslik?.[dil] ?? e.baslik?.tr ?? "", tarih: ceviri(`motor.donem.kesinlik.${e.kesinlik}`, String(e.tarih ?? "").replace("..", " – "), { tarih: String(e.tarih ?? "").replace("..", " – ") }), ozet: String(e.ozet ?? "").replace(/(\d)\.(\d{3})(?!\d)/g, "$1\u00a0$2") })),
      },
    };
  }

  function zamanYaz(z) {
    const e = typeof z === "string" ? /^(\S+) (\d{3,4})$/.exec(z) : null;
    const id = e ? MEVSIM_KIMLIGI[e[1]] : null;
    return id ? m("tarih.mevsimYil", { mevsim: m(`mevsim.${id}`), yil: e[2] }) : (z ?? null);
  }
  const gunAdiYaz = (b) => m("tarih.gun", { gun: b.gun, ay: m(`ay.${b.ay}`), yil: b.yil });

  /**
   * İş düğmesinin yazısı. Türkçede motorun kendi cümlesi kalır (eylemMetni; çekim ekleri motorda). Öbür dillerde
   * `v2.is.*` kalıplarından kurulur: adlar içerik çevirisinden (veri), sayılar motordan gelir.
   */
  function eylemMetni(e, motorMetni) {
    if ((C?.dil?.etkinDil?.() ?? "tr") === "tr") return motorMetni;
    const il = (id) => veri.bolge?.[id]?.kisa ?? veri.bolge?.[id]?.ad ?? id;
    const kisiAd = (id) => veri.aktor?.[id]?.ad ?? veri.sehzade?.[id]?.ad ?? id;
    const tertip = (t) => {
      if (!t) return "";
      const kim = kisiAd(t.hedef);
      const alan = t.alan ? ceviri(`mesruiyet.${t.alan}`, t.alan) : "";
      const ne = { casusluk: "casusluk", hizip: "hizip", suikast: "suikast", ayartma: "ayartma", isyan: "isyan", iftira: "iftira" }[t.tur] ?? "kacirma";
      return m(`tertip.${ne}`, { kim, alan, aktor: kisiAd(t.aktor), il: il(t.bolge) });
    };
    const tertipBul = (id) => durum?.tertipler?.find((x) => x.id === id) ?? null;
    switch (e.tip) {
      case "intikal":
        return m("is.intikal", { il: il(e.hedef) });
      case "sefer":
        return durum?.bolgeler?.[e.hedef]?.sahip === durum?.oyuncu ? m("is.seferYar", { il: il(e.hedef) }) : m("is.sefer", { il: il(e.hedef) });
      case "hucum":
        return m("is.hucum", { il: il(typeof motor.kusatmasi === "function" ? motor.kusatmasi(durum, durum.oyuncu) : null) });
      case "akin":
        return m("is.akin", { kim: kisiAd(e.hedef) });
      case "vergi":
        return e.agir ? m("is.vergiAgir") : m("is.vergi");
      case "ucretli":
        return m("is.ucretli", { n: motor.UCRETLI?.boluk ?? "" });
      case "cagri": {
        const n = typeof motor.cagriBeyleri === "function" ? motor.cagriBeyleri(durum, veri, durum.oyuncu).length * (motor.CAGRI?.boluk ?? 0) : 0;
        return m("is.cagri", { n, adet: n });
      }
      case "lutuf":
        return m("is.lutuf", { kim: kisiAd(e.aktor) });
      case "elci": {
        const uye = e.uye && typeof motor.uyeTanimi === "function" ? (motor.uyeTanimi(durum, veri, e.uye)?.ad ?? "") : "";
        const n = e.tur === "haracIste" && typeof motor.haracTutari === "function" ? motor.haracTutari(veri, e.guc) : "";
        const tur = ["hediye", "ittifak", "evlilik", "haracIste", "haracBirak", "rehineVer", "rehineGeriAl"].includes(e.tur) ? e.tur : null;
        return tur ? m(`is.elci.${tur}`, { kim: kisiAd(e.guc), uye, n }) : motorMetni;
      }
      case "ahit":
        return e.tur === "ittifak" ? m("is.ahit.ittifak", { kim: kisiAd(e.kardes) }) : m("is.ahit.saldirmazlik", { kim: kisiAd(e.kardes) });
      case "imar":
        return ["vakif", "han", "kale"].includes(e.eser) ? m(`is.imar.${e.eser}`, { il: il(e.bolge) }) : motorMetni;
      case "ilan":
        return e.tabi ? m("is.ilanTabi") : m("is.ilan");
      case "tertip":
        return m("is.tertip", { ne: tertip(e) });
      case "tertipUygula":
        return m("is.tertipUygula", { ne: tertip(tertipBul(e.id)) });
      case "tertipBirak":
        return m("is.tertipBirak", { ne: tertip(tertipBul(e.id)) });
      case "tedbir":
        return m("is.tedbir");
      case "iade":
        return m("is.iade", { kim: kisiAd(e.hedef) });
      case "infaz":
        return m("is.infaz", { kim: kisiAd(e.hedef) });
      case "saliver":
        return m("is.saliver", { kim: kisiAd(e.hedef) });
      case "siginma":
        return m("is.siginma", { kim: kisiAd(e.saray) });
      case "ata":
        return e.aktor ? m("is.ata", { makam: veri.makam?.[e.makam]?.ad ?? e.makam, kim: kisiAd(e.aktor) }) : m("is.bosalt", { makam: veri.makam?.[e.makam]?.ad ?? e.makam });
      case "siyaset":
        return m(e.ac ? "is.siyasetAc" : "is.siyasetKaldir", { ad: veri.siyaset?.[e.id]?.ad ?? e.id });
      case "durus":
        return m("is.durus", { ad: ceviri(`v2.ad.durus.${e.deger}`, e.deger) });
      case "kolAyir":
        return m("is.kolAyir", { il: il(e.hedef), n: motor.KOL?.birim ?? 0 });
      case "kolTopla":
        return m("is.kolTopla", { il: il(e.hedef), n: motor.kolAskeri?.(durum.sehzadeler[durum.oyuncu], e.hedef) ?? 0 });
      default:
        return ceviri(`karar.${e.tip}`, motorMetni);
    }
  }

  /** Döküm kalemi (motorun `{ ad, m }`u) etkin dilde; `m` yoksa motorun Türkçe adı kalır. */
  const kalemCevir = (k) => (k && typeof k === "object" ? { ...k, ad: iletiCevir(k.m, k.ad) } : k);
  const dokumCevir = (d) => (d && Array.isArray(d.kalemler) ? { ...d, kalemler: d.kalemler.map(kalemCevir) } : d);

  function haberGorunumu(g) {
    return { zaman: zamanYaz(g.zaman ?? null), gun: g.g ?? null, tip: g.tip ?? null, metin: hamIletiCevir(g.m, g.metin ?? "", { zaman: zamanYaz }), etiket: g.etiket ?? null, kim: g.kim ?? null, il: g.veri?.bolge ?? g.veri?.rapor?.bolge ?? null, rapor: raporKimligi(g), siradan: siradanHaber(g) };
  }

  /**
   * Rakibin oyuncuya dokunmayan gündelik işi mi (ihsan, elçi, asker yazma, imar…)? Böyle haber balon olmaz, Günlük'ün
   * "Önemli" süzgecinde görünmez; "Hepsi"nde durur. Oyuncunun işi, oyuncuya yönelen iş ve oyuncunun ilindeki iş hep önemlidir.
   */
  function siradanHaber(g) {
    const p = durum.oyuncu;
    if (!SIRADAN_HABERLER.has(g.tip) || !p) return false;
    if (g.kim === p || g.hedef === p || g.veri?.eski === p || g.veri?.yeni === p) return false;
    const il = g.veri?.bolge ?? null;
    return !(il && durum.bolgeler[il]?.sahip === p);
  }

  /** Savaş raporu taşıyan günlük kaydının kimliği: gün, il ve saldıran (aynı gün aynı ile iki sefer olmaz). */
  const raporKimligi = (g) => (g?.veri?.rapor ? `${g.g ?? g.t}:${g.veri.rapor.bolge}:${g.kim}` : null);

  /** Savaş raporu görünümü (motorun günlük kaydındaki `veri.rapor`): adlar ve döküm etkin dilde. */
  function raporGorunumu(g) {
    const r = g.veri.rapor;
    const p = durum.oyuncu;
    const yerelAd = r.savunan.yerel && veri.aktor?.[r.savunan.yerel] ? ad(r.savunan.yerel) : m("savas.yerel");
    const taraf = (t, galip, adi) => ({
      id: t.kim ?? null,
      ad: adi,
      ben: t.kim === p,
      galip,
      komutanAd: t.komutan ? ad(t.komutan) : null,
      once: t.once ?? null,
      sonra: t.sonra ?? null,
      guc: t.guc,
      kalemler: (t.kalemler ?? []).map(kalemCevir),
    });
    const zarYuzde = Math.round((r.zar - 1) * 100);
    const benSaldiran = r.saldiran.kim === p;
    const notlar = [];
    if (r.karsilama) notlar.push(m("savas.not.karsilama", { kim: ad(r.savunan.kim) }));
    for (const x of r.ihanetler ?? []) notlar.push(m("savas.not.ihanet", { aktor: ad(x.aktor), kime: ad(x.yeni) }));
    if (r.esir) notlar.push(m("savas.not.esir", { kim: ad(r.esir) }));
    if (g.tip === "kusatma") notlar.push(m("savas.not.kusatma", { il: ilAdi(r.bolge) }));
    return {
      id: raporKimligi(g),
      zaman: zamanYaz(g.zaman ?? null),
      tip: r.tip,
      tipAd: SAVAS_TIPLERI.includes(r.tip) ? m(`savas.tip.${r.tip}`) : r.tip,
      ilAd: ilAdi(r.bolge),
      araziAd: SAVAS_ARAZILERI.includes(r.arazi) ? m(`savas.araziAd.${r.arazi}`) : null,
      kis: Boolean(r.kis),
      kale: r.kale ?? null,
      kazandi: r.kazandi,
      benKazandim: benSaldiran ? r.kazandi : !r.kazandi,
      oran: r.oran,
      zarYuzde,
      zarKimden: zarYuzde === 0 ? null : zarYuzde > 0 ? "saldiran" : "savunan",
      saldiran: taraf(r.saldiran, r.kazandi, ad(r.saldiran.kim)),
      savunan: taraf(r.savunan, !r.kazandi, r.savunan.kim ? (r.savunan.once === null ? m("savas.garnizon", { kim: ad(r.savunan.kim) }) : ad(r.savunan.kim)) : yerelAd),
      metin: hamIletiCevir(g.m, g.metin ?? "", { zaman: zamanYaz }),
      notlar,
    };
  }

  // ---------------------------------------------------------------- saat (yalnız motor yığınında)
  /** Kayıtlı saat ayarı; yoksa, bozuksa ya da düz nesne değilse (ör. "5", "true", []) boş nesne. */
  function saatAyariOku() {
    try {
      const v = JSON.parse(depo?.getItem(SAAT_ANAHTARI) ?? "null");
      return v && typeof v === "object" && !Array.isArray(v) ? v : {};
    } catch {
      return {};
    }
  }

  function saatAyariYaz() {
    if (!saat || !C) return;
    try {
      const { gun: _gun, bicim: _bicim, ...ayar } = C.saat.saatKaydet(saat);
      // Kayıt anahtarı eski arayüzle ortak; v2'nin biçim seçimi yok, eski arayüzün seçtiği biçim olduğu gibi kalır.
      const onceki = saatAyariOku();
      if ("bicim" in onceki) ayar.bicim = onceki.bicim;
      depo?.setItem(SAAT_ANAHTARI, JSON.stringify(ayar));
    } catch {
      /* depo dolu ya da kapalı: ayar yalnız bu oturumda geçerli */
    }
  }

  function saatKur() {
    if (!C) {
      saat = null;
      return;
    }
    // v2 yalnız akan saati sürer: eski arayüzde "tur" biçimi seçilmişse Oynat ölü kalırdı.
    // Kayıtlı hız yoksa 2 (günde 1 sn): 1. kademe (günde 2 sn) bir mevsimi üç dakikaya yayıyor, oyun durgun görünüyordu.
    saat = C.saat.saatYukle({ hiz: VARSAYILAN_HIZ, ...saatAyariOku(), bicim: "akan", gun: durum.gun });
    const e = engel();
    if (e) C.saat.nedenleDurdur(saat, e);
  }

  /**
   * Hesaplanmış günü duruma koyar, aboneleri haberdar eder; saati durduracak nedenleri döndürür. `g` ya burada
   * (gunIsle) ya da gün işçisinde hesaplanmıştır (gun-zinciri.js): { durum, nedenler, mevsimBitti, hazir? }.
   */
  function gunuUygula(g) {
    const once = durum;
    const yeniHaberler = gorunenler(g.durum.gunluk.slice(once.gunluk.length), g.durum.oyuncu).map(haberGorunumu);
    const ritim = C.gun.gunRitmi(g.durum.gun);
    const kusatmaVar = Object.keys(g.durum.kusatmalar ?? {}).length > 0;
    // Olağan günde abonelere haber verilmez: ay başında, haber gelince ve kuşatmada haftada bir verilir.
    const tepkiler = mesruiyetTepkileri(once, g.durum);
    const ciz = g.mevsimBitti || yeniHaberler.length || tepkiler.length || g.nedenler.length || ritim.ayBasi || (g.durum.gun % 7 === 0 && kusatmaVar);
    durum = g.durum;
    // İşçi görünümün ağır sorgularını da hazırlar: bugünün özeti, yapılabilecek işler, tehditler.
    onbellek = g.hazir ? { ozet: g.hazir.ozet, eylemMetni: g.hazir.eylemler, hamTehdit: g.hazir.tehditler } : {};
    saat.gun = durum.gun;
    const mevsimOzeti = durum.tur !== once.tur && !durum.sonuc ? mevsimiKapat() : null;
    if (ciz) bildir(g.mevsimBitti ? "mevsim" : "gun", { nedenler: g.nedenler, yeniHaberler, tepkiler, onemli: onemliDegisimler(once, durum), kalemler: kiyasla(olcum(once), olcum(durum)), mevsimOzeti });
    return g.nedenler;
  }

  /** Saatin bir günü: motor bir gün ilerler, durduracak nedenler döner (eski arayüzdeki gunuIsle). */
  function gunIsle() {
    const g = gunuHesapla(motor, C.kopru, durum, veri);
    if (g) return gunuUygula(g);
    saat.gun = durum.gun;
    return [durum.sonuc ? "oyun_sonu" : "karar_olayi"];
  }

  /**
   * Akan saatin karesi, gün işçisiyle: günü gelen hazır sonuç duruma konur, karede en çok bir gün işlenir. Sonuç henüz
   * gelmediyse saat günün sonunda bekler (harita ve düğmeler akmaya sürer); ISCI_SABRI kadar gelmezse gün burada işlenir.
   */
  let isciBekleme = 0;
  function ondenKare(dtMs) {
    if (!isci.esle(durum)) return C.saat.ilerlet(saat, dtMs, gunIsle, { enCokGun: 1 });
    const gunMs = C.saat.HIZ_MS[C.saat.gecerliHiz(saat)];
    const gecen = Number.isFinite(dtMs) && dtMs > 0 ? Math.min(dtMs, C.saat.KARE_SURE_SINIRI_MS) : 0;
    if (saat.birikimMs + gecen >= gunMs && !isci.hazirMi(durum)) {
      isciBekleme += gecen;
      if (isciBekleme < ISCI_SABRI) {
        saat.birikimMs = Math.max(saat.birikimMs, gunMs - 1);
        return { islenenGun: 0, durdu: false, neden: null };
      }
      isciBekleme = 0;
      isci.gecikti();
      return C.saat.ilerlet(saat, dtMs, gunIsle, { enCokGun: 1 });
    }
    isciBekleme = 0;
    return C.saat.ilerlet(saat, dtMs, () => gunuUygula(isci.al()), { enCokGun: 1 });
  }

  // ---------------------------------------------------------------- tarih
  function tarihBilgisi() {
    const o = ozet();
    const bitti = Boolean(durum.sonuc);
    const kalanMevsim = bitti ? 0 : Math.max(0, o.turSayisi - o.tur);
    const temel = { turNo: o.turNo, turSayisi: o.turSayisi, zaman: zamanYaz(o.zaman), yil: o.yil, mevsimAd: MEVSIM_KIMLIGI[o.mevsim] ? m(`mevsim.${MEVSIM_KIMLIGI[o.mevsim]}`) : o.mevsim, bitti };
    if (!C) return { ...temel, gunluk: false, gun: null, gunAd: null, mevsim: null, sonGun: null, kalanGun: null, kalanMevsim };
    const b = C.gun.gunBilgisi(durum.gun);
    // Oyun turSayisi'ncı mevsimin ilk gününde biter; gunBilgisi().kalanGun ise takvim sonuna sayar.
    const sonGun = C.kopru.turBasiGunu(veri.sabit.turSayisi) - 1;
    return {
      ...temel,
      gunluk: true,
      gun: durum.gun,
      gunAd: gunAdiYaz(b),
      ay: b.ay,
      ayGunu: b.gun,
      mevsim: b.mevsim,
      mevsimAd: b.mevsim ? m(`mevsim.${b.mevsim}`) : temel.mevsimAd,
      sonGun,
      kalanGun: bitti ? 0 : Math.max(0, sonGun - durum.gun),
      kalanMevsim,
    };
  }

  // ---------------------------------------------------------------- kart, esir, ahit
  function kartGorunumu(b) {
    const k = veri.kart[b.kart];
    const acik = new Set(b.secenekler ?? []);
    const kurguAnahtari = motor.KURGU_KAYNAK ?? KURGU_YEDEK;
    const secenek = (x) => ({
      id: x.id,
      metin: x.metin,
      etiket: x.etiket ?? null,
      etkiSatirlari: satirlar(x.etki),
      zar: x.zar
        ? {
            olasilik: x.zar.olasilik,
            metin: x.zar.metin ?? null,
            etkiSatirlari: satirlar(x.zar.etki),
            yoksaMetin: x.zar.yoksaMetin ?? null,
            yoksaSatirlari: satirlar(x.zar.yoksa),
          }
        : null,
    });
    return {
      tip: "kart",
      id: k.id,
      baslik: k.baslik,
      metin: k.metin,
      tema: k.tema ?? null,
      // Kartın kendi görseli yalnız çevrilmiş görseller listesinde varsa (liste okunamadıysa hiç kullanılmaz; tema görseli kalır).
      gorsel: k.gorsel && olayGorselleri?.has(k.gorsel) ? k.gorsel : null,
      etiket: k.etiket ?? null,
      celiski: Boolean(k.celiski),
      kaynakNotu: k.kaynakNotu ?? null,
      kurgu: (k.kaynak ?? [])[0] === kurguAnahtari,
      kaynaklar: (k.kaynak ?? []).map((a) => ({ anahtar: a, kunye: veri.kaynak?.[a]?.kunye ?? null, url: veri.kaynak?.[a]?.url ?? null, kurgu: veri.kaynak?.[a]?.tur === "kurgu" })),
      zaman: zamanYaz(ozet().zaman),
      secenekler: k.secenekler.filter((x) => acik.has(x.id)).map(secenek),
      // Motor, koşulu tutmayan seçeneğin nedenini vermez; kabuk yalnız "kapalı" der.
      kapaliSecenekler: k.secenekler.filter((x) => !acik.has(x.id)).map((x) => ({ id: x.id, metin: x.metin })),
    };
  }

  function esirGorunumu(b) {
    const ongoru = typeof motor.esirOngorusu === "function" ? motor.esirOngorusu(durum, veri, durum.oyuncu, b.esir) : null;
    const etkisi = (o) => (o ? { mesruiyet: o.mesruiyet, asker: o.ganimetAsker, akce: o.ganimetAkce } : null);
    return {
      tip: "esir",
      esir: b.esir,
      esirAd: ad(b.esir),
      fetva: ongoru ? { var: Boolean(ongoru.fetva), esik: ongoru.fetvaEsigi ?? null } : null,
      secenekler: (b.secenekler ?? []).map((id) => ({ id, metin: metinsiz(id), etiket: ongoru?.[id]?.etiket ?? null, etkiSatirlari: satirlar(etkisi(ongoru?.[id])), zar: null })),
      kapaliSecenekler: [],
    };
  }

  function ahitGorunumu(b) {
    const olay = b.olay ? (veri.olay?.[b.olay] ?? null) : null;
    return {
      tip: "ahit",
      kimden: b.kimden,
      kimdenAd: ad(b.kimden),
      tur: b.tur,
      turAd: b.tur ? ceviri(`v2.ad.ahit.${b.tur}`, motor.AHIT_ADI?.[b.tur] ?? null) : null,
      sure: motor.AHIT_SURESI ?? null,
      kin: durum.sehzadeler[b.kimden]?.kin?.[durum.oyuncu] ?? null,
      etiket: b.etiket ?? null,
      olay: olay ? { id: b.olay, ad: olay.ad ?? null, ozet: olay.ozet ?? null, not: olay.not ?? null } : null,
      // Ahdin koşulları motor sabitlerinden; satırları olay penceresi kurar (eski arayüzdeki rozetlerin karşılığı).
      kosullar: {
        yil: Number.isFinite(motor.AHIT_SURESI) ? motor.AHIT_SURESI / 4 : null,
        bozma: motor.AHIT_BOZMA ? { hanedan: motor.AHIT_BOZMA.hanedan ?? null, ulema: motor.AHIT_BOZMA.ulema ?? null } : null,
        retKini: motor.AHIT_RET_KINI ?? null,
      },
      // Olaya bağlı ahitte (Kırşehir) eski arayüz gibi: kabul tarihte olan, ret alternatif.
      secenekler: (b.secenekler ?? []).map((id) => ({ id, metin: metinsiz(id), etiket: b.olay ? ({ kabul: "tarihte_olan", ret: "alternatif" }[id] ?? null) : null, etkiSatirlari: [], zar: null })),
      kapaliSecenekler: [],
    };
  }

  // ---------------------------------------------------------------- senaryo (başlangıç akışı)
  const S = senaryo ?? {};
  /** Akış adı: sözlükteki `v2.akis.<id>`, yoksa motorun adı, o da yoksa kimlik. */
  const akisAdi = (id) => (mVar(`akis.${id}`) ? m(`akis.${id}`) : (motor.AKIS?.[id]?.ad ?? id));
  /** Senaryo yedek metni (`v2.senaryo.ad|ima|aciklama.<id>`); yoksa null. */
  const SENARYO_ALANLARI = { ad: (id) => m(`senaryo.ad.${id}`), ima: (id) => m(`senaryo.ima.${id}`), aciklama: (id) => m(`senaryo.aciklama.${id}`) };
  const senaryoMetni = (id, alan) => (mVar(`senaryo.${alan}.${id}`) ? SENARYO_ALANLARI[alan](id) : null);
  /** Zorluk rozeti adı (`v2.zorluk.<id>`); yoksa kimlik. */
  const zorlukAdi = (id) => (mVar(`zorluk.${id}`) ? m(`zorluk.${id}`) : id);
  const seviyeler = Array.isArray(S.zorluklar) ? S.zorluklar.filter((z) => z && typeof z.id === "string") : [];
  const doluMetin = (x) => (typeof x === "string" && x.trim() ? x.trim() : null);
  const modVar = (mod) => (motor.MODLAR ?? ["tarihi"]).includes(mod);
  /** Senaryolar: motordan (veri.senaryo) ya da yedekten; motorun tanımadığı akışlar düşer, akışı kalmayan senaryo düşer. */
  const SENARYOLAR = Object.fromEntries(
    (veri.senaryo && Array.isArray(veri.senaryoSirasi)
      ? veri.senaryoSirasi
          .filter((id) => veri.senaryo[id])
          .map((id) => {
            const x = veri.senaryo[id];
            const akislar = (x.akislar ?? []).filter(modVar);
            return [id, { mod: akislar.includes(x.varsayilanAkis) ? x.varsayilanAkis : akislar[0], akislar, zorlukSecilir: Boolean(x.zorlukSecici), motordan: true }];
          })
      : Object.entries(SENARYO_YEDEK).map(([id, x]) => [id, { ...x, akislar: x.akislar.filter(modVar) }])
    ).filter(([, x]) => x.mod && modVar(x.mod)),
  );

  /** Arayüz seçimini motor ayarına çevirir. Senaryosuz ayar (URL, testler) olduğu gibi geçer. */
  function motorAyari(ayar) {
    if (!ayar?.senaryo) return ayar;
    const sen = SENARYOLAR[ayar.senaryo];
    if (!sen) throw new Error(m("hata.senaryo", { id: ayar.senaryo }));
    const mod = sen.akislar.includes(ayar.akis) ? ayar.akis : sen.mod;
    const seviye = sen.zorlukSecilir ? ayar.seviye : TARIHI_SEVIYE;
    const zorluk = ZORLUK_MOTORU[seviye];
    if (!zorluk) throw new Error(m("hata.zorluk", { id: seviye }));
    return { sehzade: ayar.sehzade, mod, zorluk, tohum: ayar.tohum, ...(sen.motordan ? { senaryo: ayar.senaryo } : {}) };
  }

  /** Motorun ham eylem listesi (intikal ve seferin hedef iliyle); bir durum için bir kez hesaplanır. */
  const hamEylemler = () => (onbellek.hamEylem ??= onbellek.eylemMetni ? JSON.parse(onbellek.eylemMetni) : motor.eylemler(durum, veri));

  /** Divan kartının bekleme süresi: yığında karar verisinden (gün), bugünkü motorda yalnız salma (mevsim). */
  function bekleme(tip) {
    const gun = veri.karar?.[tip]?.beklemeGun;
    if (Number.isFinite(gun) && gun > 0) return { n: gun, birim: "gun" };
    if (tip === "vergi" && Number.isFinite(motor.SALMA_ARASI) && motor.SALMA_ARASI > 0) return { n: motor.SALMA_ARASI, birim: "mevsim" };
    return null;
  }

  /** Bir şehzadenin başlangıç paketinin özeti (açılış ekranı): iller, merkez, sığındığı saray, asker, akçe. */
  const baslangicOzeti = (b) => ({
    bolgeler: [...(b.bolgeler ?? [])],
    ilSayisi: (b.bolgeler ?? []).length,
    iller: (b.bolgeler ?? []).map(ilAdi),
    konum: b.konum ?? null,
    konumAd: b.konum ? (veri.bolge?.[b.konum]?.ad ?? b.konum) : null,
    saray: b.saray ?? null,
    sarayAd: b.saray ? ad(b.saray) : null,
    emanet: Boolean(b.emanet),
    asker: b.asker ?? null,
    akce: b.akce ?? null,
    mesruiyet: b.mesruiyet ?? null,
  });
  let secimHaritasi = null;

  // ---------------------------------------------------------------- dışa açılan yüz
  const A = {
    /** Motor yığınının gün saati ve sözlüğü yüklü mü. */
    yigin: Boolean(C),

    abone(fn) {
      aboneler.add(fn);
      return () => aboneler.delete(fn);
    },

    oyunVar,

    /** Yalnız testler ve window.__fetretV2 içindir; kabuk kullanmaz. */
    hamDurum: () => durum,
    hamVeri: () => veri,
    /** Harita yazılarının çevirisi: `{ adlar, ilAsil }` (harita-tuval.js haritaKur); Türkçede `adlar` null. */
    haritaAdlari: () => haritaAdlari,
    hamSaat: () => saat,

    /** Anlatıcı gibi durumu kendisi üreten parçalar için yazma yolu. */
    durumYaz(yeni) {
      durumuDegistir(yeni, "anlati", {});
    },

    // ------------------------------------------------ şehzade seçimi ve yeni oyun
    /** Açılış ekranının küçük başlangıç haritası (il sınırları); istenince bir kez okunur, okunamazsa null. */
    secimHaritasi: () => (secimHaritasi ??= oku("veri/harita-secim.json").catch(() => null)),

    sehzadeler() {
      return veri.sehzadeSirasi.map((id) => {
        const z = veri.sehzade[id];
        const b = z.baslangic ?? {};
        return {
          id,
          ad: z.ad,
          renk: z.renk ?? null,
          // Kartın kısa tanıtımı: motorun saray dilindeki tanıtımı (PR #394); yoksa eski tanıtım.
          tanitim: z.sarayTanitimi ?? z.tanitim ?? null,
          beceri: z.beceri ?? null,
          ozellikler: (z.ozellikler ?? []).map((o) => ({ id: o, ad: veri.ozellik?.[o]?.ad ?? o, aciklama: veri.ozellik?.[o]?.aciklama ?? null })),
          baslangic: baslangicOzeti(b),
        };
      });
    },

    akisSecenekleri() {
      const liste = (motor.MODLAR ?? ["tarihi"]).map((id) => ({
        id,
        ad: akisAdi(id),
        aciklama: motor.AKIS ? ceviri(`motor.akis.${id}`, null) : null,
      }));
      // Yeni oyun ekranının varsayılanı yığında "esnek", eski motorda "tarihi".
      const varsayilan = liste.some((m) => m.id === "esnek") ? "esnek" : liste[0].id;
      return { liste, varsayilan };
    },

    zorlukSecenekleri() {
      const liste = Object.entries(veri.zorluk ?? {}).map(([id, z]) => ({
        id,
        ad: z.ad,
        // Zorluk gelir çarpanı değildir: kardeşlerin oyuncuya ilk kaç mevsim yürümediği ve aradıkları üstünlüktür.
        ilkTur: z.oyuncuyaIlkTur ?? 0,
        oyuncuyaEsik: z.oyuncuyaEsik ?? 0,
        aciklama: ceviri(`motor.zorluk.${id}`, null, { n: z.oyuncuyaIlkTur ?? 0, adet: z.oyuncuyaIlkTur ?? 0 }),
      }));
      return { liste, varsayilan: liste.some((z) => z.id === "sehzade") ? "sehzade" : liste[0]?.id };
    },

    /**
     * Başlangıç akışı: senaryolar (akışlarıyla), seçilebilir zorluklar (motor çarpanlarıyla) ve şehzade başına tarih
     * özeti, saray dilinde tanıtım ve senaryo başına zorluk rozeti ve kısa özet. Rozet motorun ölçümünden gelir
     * (veri.senaryo[s].sehzadeler[p].rozet, zafer oranı olcum.zafer[p]); yoksa rozet çizilmez. Boş metin null kalır,
     * kabuk onu hiç çizmez (yer tutucu yok).
     */
    senaryolar() {
      const motorZorluk = Object.fromEntries(A.zorlukSecenekleri().liste.map((z) => [z.id, z]));
      const liste = Object.entries(SENARYOLAR)
        .filter(([id, x]) => x.motordan || S.senaryolar?.[id] || senaryoMetni(id, "ad"))
        .map(([id, x]) => {
          const ms = x.motordan ? veri.senaryo[id] : null;
          return {
            id,
            ad: doluMetin(ms?.ad) ?? senaryoMetni(id, "ad") ?? id,
            ima: senaryoMetni(id, "ima"),
            aciklama: doluMetin(ms?.aciklama) ?? senaryoMetni(id, "aciklama"),
            zorlukSecilir: x.zorlukSecilir,
            akislar: x.akislar.map((a) => ({ id: a, ad: akisAdi(a), aciklama: motor.AKIS ? ceviri(`motor.akis.${a}`, null) : null })),
            varsayilanAkis: x.mod,
          };
        });
      const zorluklar = seviyeler
        .filter((z) => motorZorluk[ZORLUK_MOTORU[z.id]])
        .map((z) => {
          const { id: _motorId, ad: _motorAd, ...carpanlar } = motorZorluk[ZORLUK_MOTORU[z.id]];
          return { id: z.id, ad: zorlukAdi(z.id), ...carpanlar };
        });
      const rozetSirasi = Array.isArray(motor.ROZETLER) ? motor.ROZETLER : seviyeler.map((z) => z.id);
      const sehzade = {};
      for (const p of veri.sehzadeSirasi) {
        const senaryo = {};
        for (const { id } of liste) {
          const ms = SENARYOLAR[id].motordan ? veri.senaryo[id] : null;
          const x = ms?.sehzadeler?.[p] ?? {};
          const i = rozetSirasi.indexOf(x.rozet);
          const seviye = seviyeler.find((z) => z.id === x.rozet);
          const oran = ms?.olcum?.zafer?.[p];
          senaryo[id] = {
            zorluk: i < 0 ? null : { id: x.rozet, ad: seviye ? zorlukAdi(seviye.id) : x.rozet, sira: i + 1, enCok: rozetSirasi.length, oran: Number.isFinite(oran) ? oran : null, oyun: ms?.olcum?.oyun ?? null },
            ozet: doluMetin(x.ozet),
            // Senaryonun kendi başlangıcı: Alternatif tarihte dört şehzadenin ili, askeri ve akçesi tarihtekinden başkadır.
            baslangic: baslangicOzeti(x.baslangic ?? veri.sehzade[p]?.baslangic ?? {}),
          };
        }
        sehzade[p] = { tarihOzeti: doluMetin(veri.sehzade[p]?.tarihOzeti), senaryo };
      }
      return {
        liste,
        zorluklar,
        varsayilanZorluk: zorluklar.some((z) => z.id === TARIHI_SEVIYE) ? TARIHI_SEVIYE : (zorluklar[0]?.id ?? null),
        sehzade,
      };
    },

    /** Önceki ayardan (seçim ekranı ya da URL) senaryo, akış ve zorluk seçimi; karşılığı yoksa null. */
    senaryoSecimi(ayar) {
      if (!ayar) return { senaryo: null, akis: null, seviye: null };
      const senaryo = SENARYOLAR[ayar.senaryo] ? ayar.senaryo : (Object.keys(SENARYOLAR).find((id) => SENARYOLAR[id].akislar.includes(ayar.akis ?? ayar.mod)) ?? null);
      const akis = senaryo && SENARYOLAR[senaryo].akislar.includes(ayar.akis ?? ayar.mod) ? (ayar.akis ?? ayar.mod) : null;
      const seviye = ZORLUK_MOTORU[ayar.seviye] ? ayar.seviye : (Object.keys(ZORLUK_MOTORU).find((id) => ZORLUK_MOTORU[id] === ayar.zorluk) ?? null);
      return { senaryo, akis, seviye };
    },

    rastgeleTohum() {
      return Array.from({ length: 10 }, () => Math.floor(Math.random() * 36).toString(36)).join("");
    },

    /** ?sehzade=…&mod=…&zorluk=…&tohum=… doğrudan oyuna girer (eski arayüzdeki gibi). */
    urlBaslangici(sorgu) {
      const q = new URLSearchParams(sorgu);
      const sehzade = q.get("sehzade");
      if (!sehzade || !veri.sehzade[sehzade]) return null;
      const modlar = motor.MODLAR ?? ["tarihi"];
      return { sehzade, mod: q.get("mod") ?? (modlar.includes("tarihi") ? "tarihi" : modlar[0]), zorluk: q.get("zorluk") ?? "sehzade", tohum: q.get("tohum") ?? A.rastgeleTohum() };
    },

    /**
     * Yeni oyun. Ayar ya seçim ekranından `{senaryo, seviye, sehzade, tohum}` (senaryo → mod, seviye → zorluk; Tarihî
     * senaryoda zorluk olağandır) ya da motorun kendi biçimi `{sehzade, mod, zorluk, tohum}` (URL başlangıcı) olur.
     */
    yeniOyun(ayar) {
      let yeni;
      try {
        yeni = motor.yeniOyun(veri, motorAyari(ayar));
      } catch (hata) {
        return { tamam: false, hata: hata.message };
      }
      bekleyeniYaz();
      oncekineTasi();
      nesil += 1;
      kararSakli = false;
      otoBasladi = false;
      durum = yeni;
      onbellek = {};
      mevsimBasiKur();
      saatKur();
      bildir("oyun", { nesil });
      isciyiHazirla();
      return { tamam: true };
    },

    // ------------------------------------------------ üst çubuk
    ustCubuk() {
      if (!durum) return null;
      const o = ozet();
      const p = durum.oyuncu;
      const s = o.sehzadeler[p];
      const tehdit = A.tehditler();
      return {
        sehzade: {
          id: p,
          ad: ad(p),
          // Koltuğu oğlu devraldıysa babanın adı (üst çubuk "… oğlu" diye gösterir).
          babaAd: varisi(p)?.baba ?? null,
          // Varisin portresi: kaynaklı oğulların kendi resmi, kurgu oğul için çocuk şehzade tipi.
          portre: varisi(p) ? (VARIS_PORTRELERI.includes(varisi(p).uye) ? `kisi.${varisi(p).uye}` : VARIS_PORTRESI) : null,
          renk: s.renk ?? null,
          hayatta: s.hayatta,
          durum: s.durum,
          konum: s.konum ?? null,
          konumAd: ilAdi(s.konum),
          saray: s.saray ?? null,
          sarayAd: ad(s.saray),
          tutan: s.tutan ?? null,
          tutanAd: ad(s.tutan),
          emanet: Boolean(s.emanet),
          unvan: null, // veride yok
          ilSayisi: (s.iller ?? []).length,
        },
        tarih: tarihBilgisi(),
        hazine: { akce: s.akce, gelir: yuvarla(s.gelir), gider: yuvarla(s.gider), net: yuvarla(s.gelir - s.gider) },
        ordu: { asker: s.asker, orduTavani: s.orduTavani ?? null, ucretli: s.ucretli ?? 0, ucretliBitis: s.ucretliBitis ?? null, bezginlik: s.bezginlik ?? 0 },
        divan: { ep: o.ep, epToplam: o.epToplam, divan: o.divan ?? null, divanArtisi: o.divanArtisi ?? null, orduHakki: Boolean(o.orduHakki) },
        mesruiyet: (motor.MESRUIYET ?? Object.keys(s.mesruiyet)).map((id) => ({ id, ad: ceviri(`mesruiyet.${id}`, motor.MESRUIYET_ADI?.[id] ?? id), deger: s.mesruiyet[id] })),
        tehdit: { sayi: tehdit.filter((t) => t.duzey !== "dusuk").length, yuksek: tehdit.some((t) => t.duzey === "yuksek"), liste: tehdit },
        bekleyen: durum.bekleyen.length,
        kararSakli: kararSakli && durum.bekleyen.length > 0,
        sonuc: durum.sonuc ?? null,
        mod: o.mod,
        modAd: akisAdi(o.mod),
        zorluk: o.zorluk,
        zorlukAd: veri.zorluk?.[o.zorluk]?.ad ?? o.zorluk,
        // Kılavuzdaki Erzak ve Prestij motor durumunda yok: null döner, kabuk gizler.
        erzak: null,
        prestij: null,
      };
    },

    hazineDokumu() {
      if (!durum) return null;
      return { gelir: dokumCevir(motor.gelirDokumu(durum, veri, durum.oyuncu)), gider: dokumCevir(motor.giderDokumu(durum, veri, durum.oyuncu)) };
    },

    /** Meşruiyetin son değişimleri (yalnız yığında); yoksa null. */
    mesruiyetDokumu(id) {
      if (!durum) return null;
      const d = ozet().mesruiyetDokumu;
      return d ? (d[id] ?? []).map((x) => ({ neden: iletiCevir(x.nm, x.neden), n: x.n, zaman: zamanYaz(x.zaman ?? null) })) : null;
    },

    tehditler() {
      if (!durum) return [];
      return (onbellek.tehdit ??= (onbellek.hamTehdit ?? motor.tehditler(durum, veri)).map((t) => ({ tur: t.tur, kim: t.kim, kimAd: ad(t.kim), bolge: t.bolge, bolgeAd: ilAdi(t.bolge), duzey: t.duzey, oran: t.oran ?? null })));
    },

    // ------------------------------------------------ harita
    /**
     * Haritanın girdisi. Harita modülü (harita-tuval.js) motorun yapılarını kendisi okur: ona ham durum ve veri verilir.
     * hedefler: ordunun yürüyebileceği iller (il → "intikal" | "sefer"); tehdit: tehdit altındaki iller (düşük olmayan);
     * acilisIli: dar ekranda açılış görünümünün ortalanacağı il; acilisIlleri: oyuncunun illeri (açılışta hepsi görünür);
     * sehzadeler: lejant için ad, renk ve hayatta mı.
     */
    haritaGirdisi() {
      if (!durum) return null;
      const hedefler = {};
      for (const e of hamEylemler()) if ((e.tip === "intikal" || e.tip === "sefer") && e.hedef) hedefler[e.hedef] = e.tip;
      const tehdit = {};
      for (const t of A.tehditler()) if (t.bolge && t.duzey !== "dusuk") tehdit[t.bolge] = t.duzey;
      // Dar ekranda açılış görünümünün ortası: oyuncunun ordusu, yoksa ilk ili, yoksa sığındığı sarayın komşusu ya da yurdu.
      const ben = durum.sehzadeler[durum.oyuncu];
      const acilisIli = ben ? (ben.konum ?? motor.bolgeleri?.(durum, durum.oyuncu)?.[0] ?? veri.saray?.[ben.saray]?.komsu?.[0] ?? veri.sehzade[durum.oyuncu]?.yurt?.[0] ?? null) : null;
      const sehzadeler = veri.sehzadeSirasi.map((q) => ({ id: q, ad: ad(q), renk: veri.sehzade[q].renk ?? null, hayatta: Boolean(durum.sehzadeler[q]?.hayatta) }));
      // Açılış görünümü oyuncunun ülkesini (bütün illerini) ekrana sığdırır; ülkesi yoksa yalnız açılış ili kullanılır.
      const acilisIlleri = veri.bolgeSirasi.filter((id) => durum.bolgeler[id]?.sahip === durum.oyuncu);
      return { durum, veri, hedefler, tehdit, acilisIli, acilisIlleri, sehzadeler, baslangicIlleri: A.baslangicIlleri() };
    },

    /**
     * Haritadan ordu emri: oyuncunun ordusuna bu il için verebileceği emirler (sefer, yürüyüş). Her kalem:
     * { tip, ham, gun, oran, kusatma, ahitBozar }. Bekleyen karar varken ya da emir yoksa boş liste.
     */
    ilEmirleri(id) {
      if (!durum || durum.sonuc || durum.bekleyen.length) return [];
      const o = A.orduBilgisi();
      return A.eylemListesi()
        // Hücumun hedefi yoktur: ordunun kuşattığı kaledir.
        .filter((e) => (["sefer", "intikal", "kolAyir", "kolTopla"].includes(e.tip) && e.ham.hedef === id) || (e.tip === "hucum" && durum.kusatmalar?.[id]?.kim === durum.oyuncu))
        .map((e) => {
          if (e.tip === "hucum" || e.tip === "kolAyir" || e.tip === "kolTopla") return { tip: e.tip, ham: e.ham, metin: e.metin, gun: null, oran: null, kusatma: false, ahitBozar: null, yipranma: 0 };
          const t = e.tip === "sefer" ? o?.tahmin(id) : null;
          // Yarım emir: bölünmüş (küçük) ile sefer ya da yarım konaklık yürüyüş; aynı mevsimde bir emir daha verilebilir.
          const yarim = typeof motor.orduEmriPayi === "function" && motor.orduEmriPayi(durum, veri, durum.oyuncu, e.tip, id) < 1;
          return { tip: e.tip, ham: e.ham, yarim, gun: o?.gun(e.tip, id) ?? null, oran: t?.oran ?? null, kusatma: Boolean(t?.kusatma), ahitBozar: e.tip === "sefer" ? (o?.ahitBozar(id) ?? null) : null, yipranma: o?.yipranma(e.tip, id) ?? 0 };
        });
    },

    /** Oyuncunun ordusunun durduğu il (haritada ordu seçimi için) ya da null. */
    orduIli() {
      const s = durum?.sehzadeler[durum.oyuncu];
      return s?.hayatta && s.asker > 0 ? (s.konum ?? null) : null;
    },

    /** Haritada bir ilin ipucu: sahibi, sayıları, beyi, içindeki ordular, kuşatan. */
    ilBilgisi(id) {
      const b = durum?.bolgeler[id];
      const t = veri.bolge[id];
      if (!b || !t) return null;
      const p = durum.oyuncu;
      const bey = veri.beyBolgesi?.[id];
      const beyD = bey ? durum.aktorler[bey] : null;
      const kusatma = durum.kusatmalar?.[id];
      return {
        id,
        ad: t.ad,
        kisa: t.kisa ?? t.ad,
        sahipAd: b.asi ? null : ad(b.sahip),
        asiAd: b.asi ? iletiCevir({ k: `ad.asi.${b.asi.iddiaci ?? "ahali"}` }, b.asi.ad ?? null) || null : null,
        asi: Boolean(b.asi),
        gelir: t.gelir,
        insan: t.insan,
        kale: b.kale,
        // Bölünmüş (küçük) il: ordu için yarım konak.
        kucuk: (t.konak ?? 1) < 1,
        // Bu il (bölünmüş bir ilin merkezi) düşerse direnmeden teslim olacak sursuz çevre iller.
        teslim: typeof motor.teslimOlacaklar === "function" ? motor.teslimOlacaklar(durum, veri, id).map((x) => ilAdi(x)) : [],
        // Kalenin ardındaki kasaba: surlu merkezi aynı elde durdukça karadan sefer açılmaz (ordu kaleye yürür).
        himaye: typeof motor.kaleArdinda === "function" ? ilAdi(motor.kaleArdinda(durum, veri, id)) : null,
        huzursuzluk: b.huzursuzluk ? yuvarla(b.huzursuzluk) : 0,
        yikim: b.yikim ? yuvarla(b.yikim) : 0,
        bey: beyD?.hayatta && p ? { ad: ad(bey), sadakat: Math.round(beyD.sadakat[p]) } : null,
        ordular: veri.sehzadeSirasi.filter((q) => durum.sehzadeler[q].hayatta && durum.sehzadeler[q].konum === id).map((q) => ({ ad: ad(q), asker: Math.round(durum.sehzadeler[q].asker) })),
        kusatanAd: kusatma ? ad(kusatma.kim) : null,
        kusatmaYuzde: kusatma && typeof motor.kusatmaSuresi === "function" ? Math.min(100, Math.round((kusatma.ilerleme / motor.kusatmaSuresi(b.kale)) * 100)) : null,
        kol: b.sahip && durum.sehzadeler[b.sahip] ? (durum.sehzadeler[b.sahip].kollar?.[id] ?? 0) : 0,
        // Dış güçler: bu ile akın ya da fetih tehdidi (oyuncunun iliyse) ve komşunun oyuncudan aldığı il.
        komsuTehdidi: A.tehditler()
          .filter((x) => x.tur === "disguc" && x.bolge === id)
          .map((x) => ({ ad: x.kimAd, fetih: x.duzey !== "dusuk" })),
        benimdi: Boolean(p && veri.aktor?.[b.sahip] && typeof motor.ilinEskiSahibi === "function" && motor.ilinEskiSahibi(durum, id) === p),
      };
    },

    /** Haritada bir sarayın (komşu devlet, beylik) ipucu. Aktör değilse null. */
    ulkeBilgisi(id) {
      const a = veri.aktor?.[id];
      const k = durum?.aktorler[id];
      if (!a || !k) return null;
      const p = durum.oyuncu;
      return {
        id,
        ad: a.ad,
        tarafAd: k.taraf ? ad(k.taraf) : null,
        sadakat: p ? Math.round(k.sadakat[p]) : null,
        ahit: Boolean(p && durum.ittifak?.[p]?.[id]),
        // Kırgın komşu: sınırındaki illerine akın edebilir (ahit, evlilik, haraç ya da bağlılık bunu önler).
        kirgin: Boolean(p && a.tur === "disguc" && k.hayatta && k.taraf !== p && !durum.ittifak?.[p]?.[id] && !durum.evlilik?.[p]?.[id] && durum.harac?.[p]?.[id] === undefined && k.sadakat[p] < (motor.DIS_GUC?.kirgin ?? 30) && (veri.sinir?.[id] ?? []).some((il) => durum.bolgeler[il]?.sahip === p)),
        iller: veri.bolgeSirasi.filter((il) => durum.bolgeler[il].sahip === id).map(ilAdi),
        konuklar: veri.sehzadeSirasi.filter((q) => durum.sehzadeler[q].hayatta && durum.sehzadeler[q].saray === id).map(ad),
      };
    },

    // ------------------------------------------------ karar penceresi
    bekleyenKarar() {
      if (!durum?.bekleyen.length) return null;
      const b = durum.bekleyen[0];
      const ortak = { kuyruk: durum.bekleyen.length, sakli: kararSakli };
      if (b.tip === "kart" && veri.kart[b.kart]) return { ...ortak, ...kartGorunumu(b) };
      if (b.tip === "esir") return { ...ortak, ...esirGorunumu(b) };
      if (b.tip === "ahit") return { ...ortak, ...ahitGorunumu(b) };
      return { ...ortak, tip: b.tip, secenekler: (b.secenekler ?? []).map((id) => ({ id, metin: metinsiz(id), etiket: null, etkiSatirlari: [], zar: null })), kapaliSecenekler: [] };
    },

    kararVer(secim) {
      const r = yaz("karar", (d) => motor.kararVer(d, veri, secim));
      if (r.tamam) kararSakli = false;
      return r;
    },

    /** "Önce haritaya bak": karar penceresi kapanır, karar bekler; saat yine akmaz. */
    kararSakla() {
      if (!durum?.bekleyen.length) return;
      kararSakli = true;
      bildir("karar", {});
    },

    kararGoster() {
      kararSakli = false;
      bildir("karar", {});
    },

    // ------------------------------------------------ zaman
    saatDurumu() {
      if (!durum) return null;
      const e = engel();
      if (!saat || !C) return { gunluk: false, calisiyor: false, hiz: null, enYuksekHiz: null, gecerliHiz: 0, durmaNedeni: null, engel: e, ilerlemeBirimi: "mevsim" };
      return {
        gunluk: true,
        calisiyor: saat.calisiyor,
        hiz: saat.hiz,
        enYuksekHiz: C.saat.EN_YUKSEK_HIZ,
        gecerliHiz: C.saat.gecerliHiz(saat),
        tehlike: saat.tehlike,
        durmaNedeni: saat.durmaNedeni,
        engel: e,
        ilerlemeBirimi: "gun",
      };
    },

    /**
     * Haritanın canlı katmanı için zaman: işlenen gün ve o günün geçen payı (saat akıyorsa yürüyen ordu iki gün
     * arasında da kayar). Eski motorda gün tamsayıdır, akmaz.
     */
    zamanAkisi() {
      if (!durum) return null;
      if (!saat || !C) return { gun: durum.gun ?? 0, akiyor: false, gunMs: 0 };
      const gunMs = C.saat.HIZ_MS[C.saat.gecerliHiz(saat)] || 0;
      const pay = saat.calisiyor && gunMs ? Math.min(0.999, Math.max(0, saat.birikimMs / gunMs)) : 0;
      return { gun: durum.gun + pay, akiyor: saat.calisiyor, gunMs };
    },

    /** Oynat / duraklat. Eski motorda saat yoktur: false döner. */
    oynatDuraklat() {
      if (!saat || !C) return false;
      if (!saat.calisiyor && engel()) {
        C.saat.nedenleDurdur(saat, engel());
        bildir("saat", {});
        return false;
      }
      C.saat.duraklatDegistir(saat);
      if (saat.calisiyor) isci?.esle(durum); // ilk gün dolana dek işçi önden başlasın
      saatAyariYaz();
      bildir("saat", {});
      return saat.calisiyor;
    },

    hizAyarla(hiz) {
      if (!saat || !C) return null;
      const h = C.saat.hizAyarla(saat, hiz);
      saatAyariYaz();
      bildir("saat", {});
      return h;
    },

    /**
     * Her karede çağrılır (yalnız yığında). `pencereAcik` kabuktan gelir: açık pencere saati durdurur. `onden`: günler
     * gün işçisinden hazır alınır (kabuğun kare döngüsü); verilmezse gün burada, çağrı içinde işlenir.
     */
    saatKare(dtMs, { pencereAcik = false, onden = false } = {}) {
      if (!saat || !C || !saat.calisiyor) return null;
      const e = engel() || (pencereAcik ? "oyuncu" : false);
      if (e) {
        C.saat.nedenleDurdur(saat, e);
        bildir("saat", {});
        return { islenenGun: 0, durdu: true, neden: e };
      }
      saat.tehlike = A.tehditler().some((t) => t.duzey === "yuksek");
      const r = onden && isci?.calisiyor() ? ondenKare(dtMs) : C.saat.ilerlet(saat, dtMs, gunIsle);
      if (r.durdu) {
        // Saat her durduğunda (karar, savaş, dikkat duruşu) geçen günler otomatik kayda yazılır: sayfa sonra
        // beklenmedik biçimde kapansa da oyuncu en çok son duruşa döner.
        kaydiPlanla();
        bildir("saat", { neden: r.neden });
      }
      return r;
    },

    /** "İlerle": yığında bir gün, eski motorda bir mevsim. */
    ilerle() {
      if (!durum) return { tamam: false, hata: m("hata.baslamadi") };
      const e = engel();
      if (e) return { tamam: false, hata: e === "oyun_sonu" ? m("hata.bitti") : m("hata.karar"), engel: e };
      if (!saat || !C) return { ...A.mevsimiBitir(), birim: "mevsim" };
      const r = C.saat.adimAt(saat, "gun", gunIsle);
      bildir("saat", { neden: r.neden });
      return { tamam: true, birim: "gun", ...r };
    },

    mevsimiBitir() {
      return yaz("mevsim", (d) => motor.turuBitir(d, veri));
    },

    // ------------------------------------------------ sekmeler ve paneller
    sekmeSayaclari() {
      if (!durum) return {};
      const hazir = (ozet().tertipler ?? []).filter((t) => t.hazir).length;
      return { divan: A.danisman().length || null, entrika: hazir || null };
    },

    /**
     * Danışman uyarıları (yalnız oyuncunun zaten bildiği şeyler): iline yürüyen kardeş ordusu, dolduğu için artık
     * birikmeyen Divan Gücü, boşta bekleyen akçe. Dönen: [{ tur: "yuruyus" | "divan" | "akce", ... }].
     */
    danisman() {
      if (!durum || durum.sonuc) return [];
      return (onbellek.danisman ??= (() => {
        const p = durum.oyuncu;
        const s = durum.sehzadeler[p];
        const liste = [];
        if (!s.hayatta) return liste;
        // Sürgün: dönüş yolunun hangi adımında olduğunu söyler (asker topla → ev sahibinin gönlü → sınırdan sefer).
        // Sürgün oyuncu Divan'da yalnız "Taraftar topla" ile "Saray değiştir"i görüyor, nasıl döneceğini bilmiyordu.
        if (s.durum === "surgun" && !s.emanet && veri.saray?.[s.saray]) {
          const gereken = motor.EN_AZ_SEFER_ASKERI ?? 6;
          const baglilik = Math.round(durum.aktorler[s.saray]?.sadakat?.[p] ?? 0);
          const hedefler = typeof motor.seferHedefleri === "function" ? motor.seferHedefleri(durum, veri, p).map((x) => ilAdi(x.bolge)) : [];
          const sinir = (veri.saray[s.saray].komsu ?? []).length > 0;
          const adim = s.asker < gereken ? "asker" : !sinir ? "sinirsiz" : baglilik < 40 ? "gonul" : hedefler.length ? "kapi" : "kapali";
          liste.push({ tur: "surgun", adim, sarayAd: veri.aktor[s.saray]?.ad ?? s.saray, asker: Math.round(s.asker), gereken, baglilik, iller: hedefler.slice(0, 4).join(", ") });
        }
        for (const q of veri.sehzadeSirasi) {
          const y = durum.sehzadeler[q].yuruyus;
          if (q === p || !durum.sehzadeler[q].hayatta || !y || y.tip !== "sefer" || durum.bolgeler[y.hedef]?.sahip !== p) continue;
          liste.push({ tur: "yuruyus", kim: q, kimAd: ad(q), bolge: y.hedef, bolgeAd: ilAdi(y.hedef), gun: Math.max(0, y.varis - durum.gun) });
        }
        const o = ozet();
        const isler = durum.bekleyen.length ? [] : A.eylemListesi();
        if (o.epToplam > 0 && o.ep >= o.epToplam && isler.some((e) => e.divanGucu > 0)) liste.push({ tur: "divan", n: o.ep });
        if (s.akce >= DANISMAN.akce && isler.some((e) => e.akce > 0 && e.akce <= s.akce)) liste.push({ tur: "akce", n: Math.floor(s.akce) });
        return liste;
      })());
    },

    eylemler() {
      if (!durum) return [];
      // akce: hazineden gidecek bedel (motorun eylemBedeli; bedelsizse null). bekleme: aynı karar yeniden ne zaman verilir.
      const akce = (e) => {
        const n = typeof motor.eylemBedeli === "function" ? motor.eylemBedeli(durum, veri, durum.oyuncu, e) : null;
        return Number.isFinite(n) && n > 0 ? yuvarla(n) : null;
      };
      return (onbellek.eylemler ??= hamEylemler().map((e) => ({ tip: e.tip, ad: e.ad ?? e.tip, kararAd: veri.karar?.[e.tip]?.ad ?? null, soz: veri.karar?.[e.tip]?.soz ?? null, sinif: e.sinif ?? null, divanGucu: e.divanGucu ?? null, metin: e.metin ?? null, akce: akce(e), bekleme: bekleme(e.tip) })));
    },

    hedefler() {
      if (!durum || typeof motor.hedefDurumu !== "function") return [];
      return (onbellek.hedefler ??= motor.hedefDurumu(durum, veri, durum.oyuncu).map((h) => ({
        id: h.id,
        ad: h.ad,
        aciklama: h.aciklama ?? null,
        etiket: h.etiket ?? null,
        durum: h.durum,
        ilerleme: h.ilerleme ?? null,
        etkin: Boolean(h.etkin),
        suresiGecti: Boolean(h.suresiGecti),
        // Hedefin adıyla istediği, henüz elde olmayan iller (haritada göstermek için).
        iller: h.durum === "tamam" ? [] : (veri.hedef?.[h.id]?.kosul?.sahip ?? []).filter((b) => durum.bolgeler[b]?.sahip !== durum.oyuncu),
        odulSatirlari: satirlar(h.odul),
      })));
    },

    /**
     * Oyunun iki zafer yolu ve iki yenilgisi, bugünkü hâliyle (kural motordadır: kardes.js sonucKontrol, oyunsonu.js):
     * - `kardesler`: tek kardeş kalınca oyun biter; hâlâ yaşayanlar listelenir.
     * - `ana`: şehzadenin ana hedefi; `satirlar` koşulun her kalemini bugünkü sayısıyla verir. Koşul `gereken` mevsim
     *   üst üste tutunca zafer olur.
     * - `cokus`: meşruiyet ortalaması `esik`in altında `sinir` mevsim kalırsa yenilgi.
     */
    zaferYolu() {
      if (!durum || typeof motor.anaHedefDurumu !== "function") return null;
      const p = durum.oyuncu;
      const s = durum.sehzadeler[p];
      if (!s) return null;
      const a = motor.anaHedefDurumu(durum, veri, p);
      const kosul = veri.sehzade[p].anaHedef.kosul;
      const benim = motor.bolgeleri(durum, p);
      const kalemler = [];
      for (const b of kosul.sahip ?? []) kalemler.push({ tur: "il", ad: ilAdi(b), tamam: benim.includes(b) });
      if (kosul.sahipSayisi?.enAz) kalemler.push({ tur: "sayi", n: benim.length, gereken: kosul.sahipSayisi.enAz, tamam: benim.length >= kosul.sahipSayisi.enAz });
      const mes = Object.entries(kosul.mesruiyetEnAz ?? {});
      if (mes.length) {
        const tutan = mes.filter(([k, n]) => s.mesruiyet[k] >= n).length;
        kalemler.push({ tur: "mesruiyet", n: tutan, gereken: mes.length, esik: Math.max(...mes.map(([, n]) => n)), tamam: tutan === mes.length });
      }
      const t = tarihBilgisi();
      return {
        // Alternatif tarihte Mustafa diye çıkan biri il tutuyorsa son kardeş gitse de taht davası sürer.
        iddiaci: Boolean(motor.iddiaciSuruyor?.(durum)),
        kardesler: veri.sehzadeSirasi.filter((q) => q !== p).map((q) => ({ id: q, ad: ad(q), hayatta: durum.sehzadeler[q].hayatta })),
        ana: { ad: a.ad, ilerleme: a.ilerleme, mevsim: a.mevsim, gereken: a.gerekenMevsim, satirlar: kalemler },
        cokus: { ...a.cokus, ortalama: Math.round(Object.values(s.mesruiyet).reduce((x, n) => x + n, 0) / Object.keys(s.mesruiyet).length) },
        kalanGun: t?.kalanGun ?? null,
      };
    },

    /**
     * Taht yolu şeridi: ana hedefin sayılan koşulu (il), oyunun başındaki il sayısı ve ne kadar yaklaşıldığı. `tutan`:
     * koşul tutuyorsa üst üste geçen mevsim. Dönen: { il, gereken, bas, fark, oran, tutan, tutanGereken, kardes, kardesToplam }.
     */
    yol() {
      if (!durum || typeof motor.anaHedefDurumu !== "function") return null;
      return (onbellek.yol ??= (() => {
        const p = durum.oyuncu;
        const a = motor.anaHedefDurumu(durum, veri, p);
        const kosul = veri.sehzade[p].anaHedef.kosul;
        const il = illeri(durum, p).length;
        const bas = (baslangicPaketi().bolgeler ?? []).length;
        const gereken = kosul.sahipSayisi?.enAz ?? kosul.sahip?.length ?? 1;
        const kardes = veri.sehzadeSirasi.filter((q) => q !== p);
        return { il, gereken, bas, fark: il - bas, oran: Math.min(1, il / gereken), tutan: a.mevsim, tutanGereken: a.gerekenMevsim, kardes: kardes.filter((q) => durum.sehzadeler[q].hayatta).length, kardesToplam: kardes.length };
      })());
    },

    /** Oyunun ilk gününden bugüne: kalemlerin başı, bugünü, farkı. */
    bastanBeri() {
      if (!durum) return [];
      const b = baslangicPaketi();
      const bas = { il: (b.bolgeler ?? []).length, akce: b.akce ?? 0, asker: b.asker ?? 0 };
      for (const id of KALEMLER.slice(3)) bas[id] = Math.round(b.mesruiyet?.[id] ?? 50);
      return kiyasla(bas, olcum(durum));
    },

    /** Oyunun başında oyuncunun olan iller (haritanın Fetihler kipi için). */
    baslangicIlleri: () => (durum ? [...(baslangicPaketi().bolgeler ?? [])] : []),

    /**
     * Bir desteğin (Hanedan, Ulema, Gaziler, Halk) bugünkü karşılığı, motorun kendi hesabından: tavrı, açık isteği ve
     * `etki`: gazilerde savaş gücüne katkısı (yüzde), halkta toplanan verginin payı (yüzde), hanedan ve ulemada saraydaki
     * adamların sadakatine ortalama katkısı (puan). `fetva`: ulemada fetvanın verildiği eşik.
     */
    destek(id) {
      if (!durum) return null;
      const p = durum.oyuncu;
      const s = durum.sehzadeler[p];
      const deger = Math.round(s.mesruiyet[id]);
      const tavir = tavri(s.mesruiyet[id]);
      const h_ = A.hizipler().find((x) => x.id === id) ?? null;
      let etki = null;
      if (id === "gazi") {
        // Muharebe gücü çarpanının (motor/savas.js: 0,8 + gazi/250 + halk/500 - bezginlik) gazilerden gelen payı: 50 iken sıfır.
        const oteki = 0.8 + s.mesruiyet.halk / 500 - (s.bezginlik ?? 0) * 0.01;
        etki = Math.round(((oteki + s.mesruiyet.gazi / 250) / (oteki + 0.2) - 1) * 100);
      }
      else if (id === "halk") {
        const k = motor.gelirDokumu(durum, veri, p)?.kalemler.find((x) => x.m?.k === "d.ekonomi.halkinHosnutlugu");
        etki = Math.round((k?.carpan ?? 0.55 + s.mesruiyet.halk / 200) * 100);
      } else if (typeof motor.sadakatDokumu === "function") {
        const l = veri.aktorSirasi
          .filter((a) => veri.aktor[a].tur !== "disguc" && durum.aktorler[a]?.hayatta && durum.aktorler[a].taraf === p)
          .map((a) => motor.sadakatDokumu(durum, veri, a, p).kalemler.find((x) => x.m?.k === "d.sadakat.mesruiyet" && x.m?.p?.alan?.k === `ad.mesruiyet.${id}`)?.deger ?? 0);
        etki = l.length ? yuvarla(l.reduce((t, n) => t + n, 0) / l.length) : null;
      }
      const fetva = id === "ulema" && typeof motor.fetvaEsigi === "function" ? motor.fetvaEsigi(durum, veri, p) : null;
      return { id, deger, tavir, tavirAd: tavirAdi(tavir), etki, fetva, talep: h_?.talep ?? null, kalanGun: h_?.kalan ?? null, odul: motor.HIZIP?.odul ?? 0, ceza: motor.HIZIP?.ceza ?? 0 };
    },

    /** Saat kendiliğinden durduysa ve ekranda bunu söyleyen bir pencere yoksa nedeni (DURUS_NEDENLERI); yoksa null. */
    durusNedeni() {
      const n = saat && !saat.calisiyor && !engel() ? saat.durmaNedeni : null;
      return DURUS_NEDENLERI.includes(n) ? n : null;
    },

    /** Mevsim sonunda saat durup özet açılsın mı (saat ayarı; Ayarlar penceresinden değişir). */
    mevsimOzetiAcik: () => !saat || saat.durmalar.mevsim_ozeti !== false,
    mevsimOzetiAyarla(acik) {
      if (!saat) return;
      saat.durmalar.mevsim_ozeti = Boolean(acik);
      saatAyariYaz();
    },

    /**
     * "Şimdi ne yapabilirsin": bugün verilebilecek işlerden en çok üçü, önem sırasıyla. Oyuncunun zaten gördüğü
     * sayılardan seçilir (motorun sefer tahmini, boş makam, hazine); yeni kural ya da gizli bilgi yoktur. Yer kaldıysa
     * sonuncusu zamanı akıtmaktır. Dönen: [{ tur, ... , eylem?, il?, sekme? }].
     */
    oneriler() {
      if (!durum || durum.sonuc || durum.bekleyen.length) return [];
      return (onbellek.oneriler ??= (() => {
        const p = durum.oyuncu;
        const s = durum.sehzadeler[p];
        const l = [];
        if (!s?.hayatta) return l;
        const isler = A.eylemListesi();
        const tek = (tip) => isler.find((e) => e.tip === tip) ?? null;
        const o = A.orduBilgisi();
        if (s.durum === "tutsak") {
          const k = tek("kacis");
          if (k) l.push({ tur: "kacis", eylem: k });
        }
        const benim = Object.entries(durum.kusatmalar ?? {}).find(([, k]) => k.kim === p)?.[0] ?? null;
        if (benim) l.push({ tur: "kusatma", il: benim, ilAd: ilAdi(benim), yuzde: A.ilBilgisi(benim).kusatmaYuzde ?? 0 });
        const taraftar = tek("taraftar");
        if (taraftar) l.push({ tur: "taraftar", eylem: taraftar });
        // Sefer: önce kuşatılan kendi ili, sonra açık bir hedefin istediği il, sonra en rahat alınacak il (kimseyi düşman
        // etmeyen önce, sonra geliri çok olan). Kendi kuşatması sürerken başka sefer önerilmez: ordu kalkınca kuşatma da kalkar.
        const hedefler = A.hedefler().filter((h) => h.durum === "acik" && !h.suresiGecti).sort((a, b) => Number(b.etkin) - Number(a.etkin));
        const isteyen = (il) => hedefler.find((h) => h.iller.includes(il)) ?? null;
        const seferler = isler
          .filter((e) => e.tip === "sefer" && !o.ahitBozar(e.ham.hedef))
          .map((e) => ({ il: e.ham.hedef, ilAd: ilAdi(e.ham.hedef), t: o.tahmin(e.ham.hedef), sahip: durum.bolgeler[e.ham.hedef].sahip, gelir: veri.bolge[e.ham.hedef].gelir, benim: durum.bolgeler[e.ham.hedef].sahip === p }))
          .filter((x) => x.t);
        const secilen =
          seferler.find((x) => x.benim && x.t.oran >= ONERI.hedefOrani) ??
          seferler.filter((x) => !benim && isteyen(x.il) && x.t.oran >= ONERI.hedefOrani).sort((a, b) => b.t.oran - a.t.oran)[0] ??
          seferler.filter((x) => !benim && x.t.oran >= ONERI.seferOrani).sort((a, b) => Number(Boolean(durum.sehzadeler[a.sahip])) - Number(Boolean(durum.sehzadeler[b.sahip])) || b.gelir - a.gelir || b.t.oran - a.t.oran)[0] ??
          null;
        if (secilen) l.push({ tur: secilen.benim ? "kurtar" : "sefer", il: secilen.il, ilAd: secilen.ilAd, oran: secilen.t.oran, kusatma: secilen.t.kusatma, gun: o.gun("sefer", secilen.il), sahipAd: durum.sehzadeler[secilen.sahip] ? ad(secilen.sahip) : null, hedefAd: isteyen(secilen.il)?.ad ?? null });
        const asker = tek("asker");
        if (asker && o.askerKotasi) l.push({ tur: "asker", eylem: asker, n: o.askerKotasi });
        const bos = A.makamlar().filter((mk) => !mk.sahip && isler.some((e) => e.tip === "ata" && e.ham.makam === mk.id && e.ham.aktor));
        if (bos.length) l.push({ tur: "makam", ad: bos[0].ad, n: bos.length, sekme: "saray" });
        const vergi = tek("vergi");
        if (vergi && s.akce < 8) l.push({ tur: "vergi", eylem: vergi });
        const u = A.ustCubuk().divan;
        const divan = tek("divan");
        if (divan && u.ep >= u.epToplam && s.mesruiyet.halk < 60) l.push({ tur: "divan", eylem: divan });
        const sonuc = l.slice(0, ONERI.enCok);
        if (sonuc.length < ONERI.enCok) {
          const y = s.yuruyus ? { ilAd: ilAdi(s.yuruyus.hedef), gun: Math.max(0, s.yuruyus.varis - durum.gun) } : null;
          sonuc.push(y ? { tur: "bekleYuruyus", ...y } : { tur: "bekle" });
        }
        return sonuc;
      })());
    },

    /** Oyuncunun bir ilinde bugün verilebilecek imar işleri (il kartı için). */
    ilIsleri(id) {
      if (!durum || durum.sonuc || durum.bekleyen.length) return [];
      return A.eylemListesi().filter((e) => e.tip === "imar" && e.ham.bolge === id);
    },

    /**
     * Bir ile neden ordu emri verilemiyor (il kartı için): IL_ENGELLERI'ndeki nedenlerden biri ya da null (emir verilebiliyor,
     * il oyuncunun ya da oyun bitti). Sıra motorun koşullarını izler (eylemler.js, savas.js seferHedefleri). `ad`: yolda,
     * kapali ve kale'de ilin, baskasi'nda kuşatanın adı; `n`: asker'de en az bölük.
     */
    ilEngeli(id) {
      if (!durum || durum.sonuc || !durum.bolgeler[id]) return null;
      const s = durum.sehzadeler[durum.oyuncu];
      if (!s?.hayatta) return null;
      if (durum.bekleyen.length) return { neden: "karar" };
      if (A.ilEmirleri(id).some((e) => e.tip === "sefer" || e.tip === "intikal") || durum.bolgeler[id].sahip === durum.oyuncu) return null;
      if (s.durum === "tutsak") return { neden: "tutsak" };
      if (s.emanet) return { neden: "rehine" };
      const kusatma = durum.kusatmalar?.[id];
      if (kusatma) return kusatma.kim === durum.oyuncu ? { neden: "kusatma" } : { neden: "baskasi", ad: ad(kusatma.kim) };
      if (s.yuruyus) return { neden: "yolda", ad: ilAdi(s.yuruyus.hedef) };
      const ice = typeof motor.icerde === "function" ? motor.icerde(durum, durum.oyuncu) : null;
      if (ice) return { neden: "kapali", ad: ilAdi(ice) };
      const enAz = motor.EN_AZ_SEFER_ASKERI ?? 0;
      if (s.asker < enAz) return { neden: "asker", n: enAz };
      if (!A.ustCubuk().divan.orduHakki) return { neden: "yurudu" };
      if (s.durum === "surgun") return { neden: "surgun" };
      const kale = typeof motor.kaleArdinda === "function" ? motor.kaleArdinda(durum, veri, id) : null;
      if (kale) return { neden: "kale", ad: ilAdi(kale) };
      // Ordunun yanı başında ama arada boğaz var ve geçiş kapalı.
      return { neden: (veri.komsu?.[s.konum] ?? []).some((k) => k.id === id && k.bogaz) ? "bogaz" : "uzak" };
    },

    /** Görünür günlük, yeniden eskiye. */
    gunluk({ sinir = 80 } = {}) {
      if (!durum) return [];
      // Aynı mevsimde art arda aynı cümle (rakibin aynı işi iki kez yapması) tek satırda "(2 kez)" diye birleşir;
      // iki satır çift kayıt gibi okunuyordu.
      const liste = [];
      for (const g of gorunenler(durum.gunluk, durum.oyuncu).slice(-sinir).reverse().map(haberGorunumu)) {
        const son = liste.at(-1);
        if (son && son.metin === g.metin && son.zaman === g.zaman) son.kez = (son.kez ?? 1) + 1;
        else liste.push(g);
      }
      for (const g of liste) if (g.kez) g.metin = `${g.metin} ${m("haber.kez", { n: g.kez })}`;
      return liste;
    },

    /** Savaş raporu: kimliği verilen (ya da en son) çarpışmanın dökümü; yoksa null. */
    savasRaporu(id = null) {
      if (!durum) return null;
      const g = durum.gunluk.findLast((x) => x.veri?.rapor && (id === null || raporKimligi(x) === id));
      return g ? raporGorunumu(g) : null;
    },

    oyunSonu() {
      if (!durum?.sonuc) return null;
      const s = durum.sonuc;
      // Bilinmeyen durum adı gösterilmez (ekranda ham "son.x" anahtarı çıkardı).
      const sonDurum = SONUC_DURUMLARI.includes(s.durum) ? s.durum : null;
      // Son görseli (varlik/son/son.<şehzade>.<tür>): zaferde kazananın tahtı, ölümde oyuncunun yası; süre dolunca ve
      // meşruiyet çökünce oyuncunun boş kalan divanı (fetret). Çevrilmemişse yok (pencere portre ya da süs bandına düşer).
      const sahne = sonDurum && SON_SAHNESI[sonDurum];
      const kim = sonDurum === "zafer" ? s.kazanan : durum.oyuncu;
      const gorsel = sahne && kim ? `son.${kim}.${sahne}` : null;
      return { durum: sonDurum, tur: s.tur ?? null, kazanan: s.kazanan ?? null, kazananAd: ad(s.kazanan), alt: s.alt ?? null, gorsel: gorsel && sonGorselleri?.has(gorsel) ? gorsel : null, ...sonDokumu(s, sonDurum) };
    },

    // ------------------------------------------------ eylemler (sürüm 2: kararlar panelden verilir)
    /**
     * Oyuncunun o an yapabileceği bütün işler, motorun verdiği hâliyle ve gösterim için gerekenlerle.
     * `ham` motorun eylem nesnesidir; `oyna(ham)` ile geri verilir. Liste bir durum için bir kez kurulur.
     */
    eylemListesi() {
      if (!durum) return [];
      return (onbellek.eylemListesi ??= hamEylemler()
        .filter((e) => e.tip !== "bekle")
        .map((e) => {
          const n = typeof motor.eylemBedeli === "function" ? motor.eylemBedeli(durum, veri, durum.oyuncu, e) : null;
          return { ham: e, tip: e.tip, sinif: e.sinif ?? null, ad: ceviri(`karar.${e.tip}`, e.ad ?? e.tip), metin: eylemMetni(e, e.metin ?? e.ad ?? e.tip), divanGucu: e.divanGucu ?? 0, akce: Number.isFinite(n) && n > 0 ? yuvarla(n) : null };
        }));
    },

    /**
     * Rehine (emanet) oyuncunun tek büyük işi: gizlice taraftar toplamak. Rehine değilse null.
     * `eylem`: verilebilecek iş (yoksa null); `yapildi`: bu mevsim toplandı; `karar`: önce bekleyen karar verilmeli.
     */
    rehine() {
      if (!durum || durum.sonuc) return null;
      const s = durum.sehzadeler[durum.oyuncu];
      if (!s.hayatta || !s.emanet) return null;
      return {
        sarayAd: ad(s.saray),
        eylem: A.eylemListesi().find((e) => e.tip === "taraftar") ?? null,
        yapildi: Boolean(durum.turKaydi?.[durum.oyuncu]?.taraftar),
        karar: durum.bekleyen.length > 0,
        boluk: motor.REHINE_TARAFTARI ?? null,
        asker: Math.round(s.asker),
      };
    },

    /** Meşruiyet sütununun saraydaki yüzü ({ id, ad }) ya da null (kabuk tepki balonunda, sınamalar doğrudan kullanır). */
    mesruiyetYuzu(alan) {
      return durum ? mesruiyetYuzu(durum, alan) : null;
    },

    /** Bir eylemi uygular (motor.oyna). Dönen: { tamam, hata?, yeniHaberler, tepkiler }. */
    oyna(ham) {
      return yaz("eylem", (d) => motor.oyna(d, veri, ham));
    },

    /** Kararın sözü ve bekleme süresi (kart başlığı için); yoksa null alanlar. */
    kararBilgisi(tip) {
      const k = veri.karar?.[tip];
      return { ad: ceviri(`karar.${tip}`, k?.ad ?? tip), soz: k?.soz ?? null, sinif: k?.sinif ?? null, divanGucu: k?.divanGucu ?? 0, bekleme: bekleme(tip), kalanGun: durum && typeof motor.beklemeKalan === "function" ? motor.beklemeKalan(durum, veri, durum.oyuncu, { tip }) : 0 };
    },

    // ------------------------------------------------ paneller (sürüm 2)
    /** Bütün iller: sahibi, sayıları, eserleri; oyuncunun illeri başta. */
    iller() {
      if (!durum) return [];
      const p = durum.oyuncu;
      return (onbellek.iller ??= veri.bolgeSirasi
        .map((id) => {
          const b = durum.bolgeler[id];
          const t = veri.bolge[id];
          const temel = A.ilBilgisi(id);
          return { ...temel, kisa: t.kisa ?? t.ad, yaka: t.yaka ?? null, arazi: t.arazi ?? null, payitaht: Boolean(t.payitaht), sahip: b.asi ? null : b.sahip, benim: !b.asi && b.sahip === p, sehzadeIli: !b.asi && veri.sehzadeSirasi.includes(b.sahip), vakif: b.eser?.vakif ?? 0, han: b.eser?.han ?? 0, ordum: durum.sehzadeler[p].konum === id };
        })
        .sort((a, b) => Number(b.benim) - Number(a.benim)));
    },

    /** Saray ve taşra kişileri (dış güçler hariç): tür, taraf, oyuncuya sadakat, makam, beceriler. */
    kisiler() {
      if (!durum) return [];
      return (onbellek.kisiler ??= veri.aktorSirasi
        .filter((id) => veri.aktor[id].tur !== "disguc")
        .map((id) => A.kisi(id))
        .filter(Boolean));
    },

    /** Dış güçler (komşu devletler ve beylikler). */
    disGucler() {
      if (!durum) return [];
      return (onbellek.disGucler ??= veri.aktorSirasi.filter((id) => veri.aktor[id].tur === "disguc").map((id) => A.kisi(id)).filter(Boolean));
    },

    /** Tek kişi ya da güç: kişi penceresi ve listeler aynı görünümü kullanır. */
    kisi(id) {
      const t = veri.aktor?.[id];
      const k = durum?.aktorler?.[id];
      if (!t || !k) return null;
      const p = durum.oyuncu;
      const makam = k.makam ? (veri.makam?.[k.makam]?.ad ?? k.makam) : null;
      const bolge = Object.entries(veri.beyBolgesi ?? {}).find(([, a]) => a === id)?.[0] ?? null;
      return {
        id,
        ad: t.ad,
        tur: t.tur,
        turAd: ceviri(`v2.ad.aktorTur.${t.tur}`, motor.AKTOR_TUR_ADI?.[t.tur] ?? t.tur),
        hayatta: Boolean(k.hayatta),
        taraf: k.taraf ?? null,
        tarafAd: k.taraf ? ad(k.taraf) : null,
        benden: k.taraf === p,
        sadakat: Math.round(k.sadakat?.[p] ?? 0),
        makam,
        makamBende: Boolean(k.makam) && k.taraf === p,
        beceri: t.beceri ? Object.entries(t.beceri).map(([b, n]) => ({ id: b, ad: ceviri(`v2.ad.beceri.${b}`, motor.BECERI_ADI?.[b] ?? b), n })) : [],
        ozellikler: (t.ozellikler ?? []).map((o) => ({ id: o, ad: veri.ozellik?.[o]?.ad ?? o, aciklama: veri.ozellik?.[o]?.aciklama ?? null })),
        profil: t.profil ? { cikar: t.profil.cikar ?? null, korku: t.profil.korku ?? null, hirs: t.profil.hirs ?? null } : null,
        guc: t.guc ?? 0,
        bolgeAd: ilAdi(bolge),
        ahit: Boolean(durum.ittifak?.[p]?.[id]),
        konuklar: t.tur === "disguc" ? veri.sehzadeSirasi.filter((q) => durum.sehzadeler[q].hayatta && durum.sehzadeler[q].saray === id).map(ad) : [],
        hristiyan: Boolean(t.hristiyan),
      };
    },

    /**
     * Kişiye söz (motor/soz.js): verilebilecek sözler, verilemiyorsa nedeni, ona açık duran söz ve sözün ağırlığı.
     * Ölü ya da tanınmayan kişi için null.
     */
    sozBilgisi(id) {
      if (!durum || durum.sonuc || typeof motor.sozSecenekleri !== "function" || !veri.aktor?.[id] || !durum.aktorler?.[id]?.hayatta) return null;
      const engel = motor.sozEngeliIletisi(durum, veri, id);
      const acik = motor.acikSozler(durum).find((x) => x.kime === id) ?? null;
      const tarif = (x) => iletiCevir(motor.sozIletisi(veri, x).m, motor.sozMetni(veri, x));
      return {
        engel: engel ? iletiCevir(engel.m, engel.metin) : null,
        guven: Math.round(motor.sozGuveni(durum) * 100),
        secenekler: engel
          ? []
          : motor.sozSecenekleri(durum, veri, id).map((x) => ({
              ham: { tur: x.tur, hedef: x.hedef, deger: x.deger },
              tur: x.tur,
              deger: x.deger,
              hedefAd: x.tur === "makam" ? (veri.makam?.[x.hedef]?.ad ?? x.hedef) : x.tur === "sefer" ? ad(x.hedef) : null,
              vade: x.vade,
              puan: x.puan,
            })),
        acik: acik ? { id: acik.id, tur: acik.tur, metin: tarif(acik), kalan: Math.max(0, acik.vade - durum.tur), deger: acik.deger ?? null, odenir: acik.tur === "akce" && durum.sehzadeler[durum.oyuncu].akce >= acik.deger } : null,
      };
    },

    /** Kişiye söz verir (1 Divan Gücü). `ham`: sozBilgisi().secenekler[].ham. */
    sozVer(id, ham) {
      return yaz("eylem", (d) => motor.sozVer(d, veri, id, ham));
    },

    /** Açık akçe sözünü yerine getirir (akçe hazineden çıkar). */
    sozTut(sozId) {
      return yaz("eylem", (d) => motor.sozTut(d, veri, sozId));
    },

    /** Kişinin oyuncuya sadakatinin dökümü (kalemler ve toplam). */
    sadakatDokumu(id) {
      if (!durum || typeof motor.sadakatDokumu !== "function" || !veri.aktor?.[id]) return null;
      const d = motor.sadakatDokumu(durum, veri, id, durum.oyuncu);
      return d ? { toplam: yuvarla(d.toplam), kalemler: (d.kalemler ?? []).map((x) => ({ ad: iletiCevir(x.m, x.ad), deger: x.deger !== undefined ? yuvarla(x.deger) : undefined, carpan: x.carpan })) } : null;
    },

    /** Divan makamları: kimde, ne işe yarar. */
    makamlar() {
      if (!durum) return [];
      const s = durum.sehzadeler[durum.oyuncu];
      return veri.makamSirasi.map((id) => ({ id, ad: veri.makam[id].ad, etki: veri.makam[id].etki ?? null, sahip: s.makamlar?.[id] ?? null, sahipAd: ad(s.makamlar?.[id] ?? null) }));
    },

    /** Dört zümre (hizip): hoşnutluk, tavır, açık talep. */
    hizipler() {
      if (!durum) return [];
      return (ozet().hizipler ?? []).map((x) => ({ id: x.id, ad: x.ad, memnuniyet: Math.round(x.memnuniyet), tavir: x.tavir, tavirAd: ceviri(`motor.hizip.tavir.${x.tavir}`, motor.TAVIR_ADI?.[x.tavir] ?? x.tavir), talep: x.talep ? (x.talep.metin ?? x.talep.ad ?? null) : null, kalan: x.talep ? Math.max(0, x.talep.kalan ?? 0) : null, uyeler: (x.uyeler ?? []).map(ad) }));
    },

    /** Kardeşler: öbür şehzadelerin görünen hâli, oyuncuyla ahdi ve kini. */
    kardesler() {
      if (!durum) return [];
      const o = ozet();
      const p = durum.oyuncu;
      return veri.sehzadeSirasi
        .filter((q) => q !== p)
        .map((q) => {
          const s = o.sehzadeler[q];
          const ahit = typeof motor.ahitBul === "function" ? motor.ahitBul(durum, p, q) : null;
          const ort = Object.values(s.mesruiyet);
          return {
            id: q,
            ad: s.ad,
            hayatta: s.hayatta,
            durum: s.durum,
            konumAd: ilAdi(s.konum),
            sarayAd: ad(s.saray),
            tutanAd: ad(s.tutan),
            emanet: Boolean(s.emanet),
            ilSayisi: (s.iller ?? []).length,
            asker: s.asker,
            gucPayi: s.gucPayi,
            mesruiyet: Math.round(ort.reduce((a, b) => a + b, 0) / Math.max(1, ort.length)),
            ilan: Boolean(s.ilan),
            kin: Math.round(durum.sehzadeler[q].kin?.[p] ?? 0),
            ahit: ahit ? { tur: ahit.tur, turAd: ceviri(`v2.ad.ahit.${ahit.tur}`, motor.AHIT_ADI?.[ahit.tur] ?? ahit.tur), bitis: ahit.bitis ?? null, sallantida: typeof motor.ahitCikariBitti === "function" && motor.ahitCikariBitti(durum, veri, q, p) } : null,
            // Bir ittifak ötekini dışlar (motor/ahit.js AHIT_KURALI): ikinci ittifakın neden önerilemediği.
            ittifakEngeli: (() => {
              if (typeof motor.ittifakOrtagi !== "function" || !s.hayatta || ahit?.tur === "ittifak") return null;
              const benim = motor.ittifakOrtagi(durum, p, q);
              if (benim) return { kimin: "sen", kimAd: ad(benim) };
              const onun = motor.ittifakOrtagi(durum, q, p);
              return onun ? { kimin: "o", kimAd: ad(onun) } : null;
            })(),
            olum: s.olum ? (s.olum.metin ?? s.olum.neden ?? null) : null,
          };
        });
    },

    /**
     * Kardeş şeridi (haritanın kenarı): her kardeş için il, asker, kin, ahit (kalan mevsimle) ve sıradaki niyet.
     * Niyet motorun zarsız tahminidir (motor/ongoru.js kardesNiyeti): `tur` + hedef ilin adı; `sana` hedef oyuncunun iliyse.
     */
    kardesSeridi() {
      if (!durum) return [];
      return (onbellek.serit ??= A.kardesler().map((k) => {
        const n = typeof motor.kardesNiyeti === "function" ? motor.kardesNiyeti(durum, veri, k.id) : null;
        return {
          id: k.id,
          ad: k.ad,
          renk: veri.sehzade[k.id].renk ?? null,
          hayatta: k.hayatta,
          konumAd: k.hayatta && durum.sehzadeler[k.id].konum ? k.konumAd : null,
          ilSayisi: k.ilSayisi,
          asker: Math.round(k.asker ?? 0),
          kin: k.kin,
          ahit: k.ahit ? { turAd: k.ahit.turAd, kalan: Number.isInteger(k.ahit.bitis) ? Math.max(1, k.ahit.bitis - durum.tur) : null, sallantida: Boolean(k.ahit.sallantida) } : null,
          niyet: n ? { tur: n.tur, hedefAd: n.hedef ? ilAdi(n.hedef) : null, gun: n.gun ?? null, sana: Boolean(n.sana) } : null,
        };
      }));
    },

    /** Hane: oğullar, kardeşler, evlilikler, rehineler (motorun veraset özeti, adlarıyla). */
    hane() {
      if (!durum) return null;
      const a = ozet().aile ?? {};
      const uye = (id) => {
        const t = typeof motor.uyeTanimi === "function" ? motor.uyeTanimi(durum, veri, id) : null;
        return { id, ad: t?.ad ?? ad(id) ?? id, bag: t?.bag ? ceviri(`v2.ad.bag.${t.bag}`, motor.BAG_ADI?.[t.bag] ?? t.bag) : null, not: t?.not ?? null };
      };
      return {
        yasSirasi: a.yasSirasi ?? null,
        buyukler: (a.buyukler ?? []).map(ad),
        ogullar: (a.ogullar ?? []).map((x) => (typeof x === "string" ? uye(x) : { id: x.id, ad: x.ad ?? x.id, bag: null, not: null })),
        uyeler: (a.uyeler ?? []).filter((x) => !(a.ogullar ?? []).some((o) => (o.id ?? o) === (x.id ?? x))).map((x) => (typeof x === "string" ? uye(x) : { id: x.id, ad: x.ad ?? x.id, bag: x.bag ? ceviri(`v2.ad.bag.${x.bag}`, motor.BAG_ADI?.[x.bag] ?? x.bag) : null, not: x.not ?? null, rehine: x.rehine ? ad(x.rehine) : null })),
        evlilikler: (a.evlilikler ?? []).map((x) => ({ kimle: ad(x.guc ?? x.kimle ?? null), es: x.es ?? x.ad ?? null })),
      };
    },

    /**
     * Atlas: tarihî akışın durakları (kaynağın söylediği kadarıyla hangi il kimde) ve oyuncunun oyununun
     * bugünkü sahipliği. Yorum katmaz; veri tarih_verisi.json'dan gelir.
     */
    atlas() {
      if (!durum) return null;
      const bugun = {};
      for (const il of veri.bolgeSirasi) {
        const b = durum.bolgeler[il];
        if (b.sahip && durum.sehzadeler[b.sahip] && !b.asi) bugun[il] = b.sahip;
      }
      return {
        levhalar: (veri.akis ?? []).map((a) => ({
          id: `${a.tarih.yil}_${a.tarih.ay}`,
          kisa: `${m(`ay.${a.tarih.ay}`)} ${a.tarih.yil}`,
          zaman: `${m(`ay.${a.tarih.ay}`)} ${a.tarih.yil}`,
          gecti: a.tur <= durum.tur,
          sahip: { ...a.sahip },
          hayatta: (a.hayatta ?? []).map((q) => veri.sehzade[q]?.ad ?? q),
          kaynaklar: (a.kaynak ?? []).map((k) => ({ anahtar: k, kunye: veri.kaynak?.[k]?.kunye ?? null })),
        })),
        bugun: { zaman: tarihBilgisi().zaman ?? "", sahip: bugun },
        sehzadeler: veri.sehzadeSirasi.map((q) => ({ id: q, ad: ad(q) })),
      };
    },

    /**
     * Soy ağacı: Bayezid, çocukları (yaş sırasıyla dört şehzade ve haneye bağlı öteki kardeşler), şehzadelerin
     * evlilik bağları ve çocukları. Yalnız oyunda kaydı olan kişiler; doğum yılı yoktur (kaynaklarda da yok).
     */
    soyAgaci() {
      if (!durum) return null;
      const p = durum.oyuncu;
      // Yaşlar: şehzadelerin doğum yılı kaynaklarda kesin değil (aralık); oyunda doğan çocukların yılı kesin.
      const yil = typeof motor.turBilgisi === "function" ? motor.turBilgisi(Math.min(durum.tur, (veri.sabit?.turSayisi ?? 44) - 1)).yil : null;
      const uye = (id) => {
        const k = durum.aile[id];
        const t = typeof motor.uyeTanimi === "function" ? motor.uyeTanimi(durum, veri, id) : null;
        return { id, ad: t?.ad ?? id, bag: t?.bag ?? null, erkek: t?.erkek !== false, hayatta: Boolean(k.hayatta), rehineAd: k.rehine ? ad(k.rehine) : null, taht: Boolean(k.taht), kurgu: Boolean(t?.kurgu), haneAd: ad(k.hane), dogum: Number.isInteger(k.dogum) ? k.dogum : null, yas: Number.isInteger(k.dogum) && yil ? Math.max(0, yil - k.dogum) : null };
      };
      const uyeler = Object.keys(durum.aile ?? {}).map(uye);
      const haneden = (q, baglar) => uyeler.filter((u) => durum.aile[u.id].hane === q && baglar.includes(u.bag));
      const sira = (motor.YAS_SIRASI ?? veri.sehzadeSirasi).filter((q) => durum.sehzadeler[q]);
      return {
        ata: { id: "bayezid_i", hayatta: !durum.bayraklar?.bayezidOldu },
        sehzadeler: sira.map((q) => {
          const s = durum.sehzadeler[q];
          return {
            id: q,
            ad: ad(q),
            oyuncu: q === p,
            hayatta: Boolean(s.hayatta),
            durum: !s.hayatta ? "olu" : s.emanet ? "emanet" : s.durum,
            yerAd: s.durum === "hukumdar" ? ilAdi(s.konum) : s.durum === "tutsak" ? ad(s.tutan) : s.saray ? ad(s.saray) : null,
            ilan: Boolean(s.ilan),
            varis: Boolean(s.varis),
            esler: Object.keys(durum.evlilik?.[q] ?? {}).map((g) => ad(g)),
            yas: yil && typeof motor.sehzadeYasi === "function" ? motor.sehzadeYasi(veri, q, yil) : null,
            cocuklar: haneden(q, ["ogul", "kiz"]),
          };
        }),
        kardesler: uyeler.filter((u) => u.bag === "kardes" || u.bag === "kizkardes"),
      };
    },

    /** Ordu: sayı, tavan, duruş, yoldaki emir, kuşatmalar, sefer tahminleri. */
    orduBilgisi() {
      if (!durum) return null;
      const p = durum.oyuncu;
      const s = durum.sehzadeler[p];
      const o = ozet();
      const tahmin = (hedef) => {
        if (typeof motor.seferTahmini !== "function") return null;
        const t = motor.seferTahmini(durum, veri, p, hedef);
        return t ? { oran: Math.round(t.oran * 100) / 100, kusatma: Boolean(t.kusatmaGerekir), saldiri: yuvarla(t.saldiri), savunma: yuvarla(t.savunma), kalemler: t.kalemler ? { saldiri: (t.kalemler.saldiri ?? []).map(kalemCevir), savunma: (t.kalemler.savunma ?? []).map(kalemCevir) } : null } : null;
      };
      const gun = (tip, hedef) => (typeof motor.yuruyusSuresi === "function" ? motor.yuruyusSuresi(durum, veri, p, tip, hedef) : null);
      // Bu sefer kardeşle edilmiş ahdi bozar mı? (motor/savas.js seferYap → kardesSeferi → ahdiCigne ile aynı koşul)
      const ahitBozar = (hedef) => {
        if (typeof motor.ahitBul !== "function" || typeof motor.seferHedefleri !== "function") return null;
        const h = motor.seferHedefleri(durum, veri, p).find((x) => x.bolge === hedef);
        const sahip = durum.bolgeler[hedef]?.sahip ?? null;
        if (!h || h.tur === "yardim" || h.tur === "huruc" || !sahip || sahip === p || !durum.sehzadeler[sahip] || !motor.ahitBul(durum, p, sahip)) return null;
        return { kardesAd: ad(sahip), hanedan: motor.AHIT_BOZMA?.hanedan ?? null, ulema: motor.AHIT_BOZMA?.ulema ?? null };
      };
      // Sefer öngörüsü (motor/ongoru.js): kim düşman olur, il alınınca kim cevap verebilir.
      const ongoru = (hedef) => {
        if (typeof motor.seferOngorusu !== "function") return null;
        const g = motor.seferOngorusu(durum, veri, p, hedef);
        return g ? { sahipAd: g.sahip ? ad(g.sahip) : null, kin: g.kin, hedefAlir: g.hedefAlir, zatenHedef: g.zatenHedef, cevap: g.cevap.map((x) => ({ id: x.kim, ad: ad(x.kim), oran: x.oran })) } : null;
      };
      // Yolda eriyecek bölük (kış seferi, boğaz geçişi): emir bugün verilirse.
      const yipranma = (tip, hedef) => (typeof motor.yuruyusYipranmasi === "function" && s.konum ? motor.yuruyusYipranmasi(durum, veri, p, { tip, nereden: s.konum, hedef }) : 0);
      const kollar = Object.entries(s.kollar ?? {}).map(([il, n]) => ({ il, ilAd: ilAdi(il), asker: n }));
      return {
        ongoru,
        yipranma,
        kollar,
        asker: o.sehzadeler[p].asker,
        tavan: o.sehzadeler[p].orduTavani,
        ucretli: o.sehzadeler[p].ucretli,
        bezginlik: yuvarla(s.bezginlik ?? 0),
        konumAd: ilAdi(s.konum),
        hukumdar: s.durum === "hukumdar",
        durus: s.durus ?? null,
        duruslar: (motor.DURUSLAR ?? []).map((id) => ({ id, ad: ceviri(`v2.ad.durus.${id}`, (motor.DURUS_ADI?.[id] ?? id).split(" (")[0]), aciklama: ceviri(`v2.ad.durusAciklama.${id}`, motor.DURUS_ADI?.[id] ?? id) })),
        orduHakki: Boolean(o.orduHakki),
        yuruyus: s.yuruyus ? { hedefAd: ilAdi(s.yuruyus.hedef), tip: s.yuruyus.tip, kalanGun: Math.max(0, s.yuruyus.varis - durum.gun) } : null,
        kusatmalar: (o.kusatmalar ?? []).map((k) => ({ bolgeAd: ilAdi(k.bolge), kimAd: ad(k.kim), benim: k.kim === p, yuzde: Math.min(100, Math.round((k.ilerleme / Math.max(1, k.gereken)) * 100)) })),
        tahmin,
        gun,
        ahitBozar,
        askerKotasi: typeof motor.askerKotasi === "function" ? motor.askerKotasi(durum, veri, p) : null,
      };
    },

    /** Gizli işler: kurulan tertipler ve casus raporları. */
    entrika() {
      if (!durum) return null;
      const o = ozet();
      return {
        // İzlenen komplo: hedef, elebaşı (subaşın), suç ortakları, mevsimlik ilerleme, ifşa riski ve tutma olasılığı
        // motorun kendi hesaplarıdır (motor/tertip.js); oyuncu yalnız kendi tertiplerini görür.
        tertipler: (o.tertipler ?? []).map((t) => {
          const p = durum.oyuncu;
          const guc = Math.min(100, Math.round(t.guc ?? 0));
          const hiz = typeof motor.tertipHizi === "function" ? Math.round(motor.tertipHizi(durum, veri, t).toplam) : null;
          const subasi = typeof motor.makamSahibi === "function" ? motor.makamSahibi(durum, p, "subasi") : null;
          const yuzde = (f) => (typeof motor[f] === "function" ? Math.round(motor[f](durum, veri, t) * 100) : null);
          return {
            id: t.id,
            tur: t.tur,
            metin: iletiCevir(t.m, t.metin),
            guc,
            hazir: Boolean(t.hazir),
            hedefId: t.hedef,
            hedefAd: ad(t.hedef),
            elebasi: subasi ? { id: subasi, ad: ad(subasi) } : null,
            ortaklar: typeof motor.sucOrtaklari === "function" ? motor.sucOrtaklari(durum, veri, p, t.hedef).map((id) => ({ id, ad: ad(id) })) : [],
            hiz,
            kalanMevsim: t.hazir || !hiz ? 0 : Math.ceil((100 - (t.guc ?? 0)) / hiz),
            ifsa: yuzde("kesifOlasiligi"),
            basari: yuzde("tertipBasariOlasiligi"),
            kendiliginden: Boolean(veri.tertipTuru?.[t.tur]?.kendiliginden),
          };
        }),
        raporlar: (o.casusRaporu ?? []).map((r) => (typeof r === "string" ? { metin: r } : { metin: r.metin ?? r.ad ?? "", kim: ad(r.kim ?? r.hedef ?? null) })),
        tedbir: Boolean(durum.sehzadeler[durum.oyuncu].tedbir),
      };
    },

    /** Defter: yürürlükteki etkenler, siyasetler, verilen sözler. */
    defter() {
      if (!durum) return null;
      const o = ozet();
      const s = durum.sehzadeler[durum.oyuncu];
      const sozler = typeof motor.sozDefteri === "function" ? motor.sozDefteri(durum, veri) : null;
      return {
        etkenler: (o.etkenler ?? []).map((e) => ({ ad: e.ad, aciklama: e.aciklama ?? null, kalan: e.kalan })),
        siyasetler: veri.siyasetSirasi.map((id) => ({ id, ad: veri.siyaset[id].ad, aciklama: veri.siyaset[id].aciklama ?? null, acik: s.siyasetler.includes(id) })),
        enCokSiyaset: veri.sabit?.enCokSiyaset ?? null,
        sozler: sozler ? { guven: sozler.guven, tutulan: sozler.tutulan, bozulan: sozler.bozulan, aciklar: (sozler.aciklar ?? []).map((x) => ({ kimeAd: x.kimeAd ?? ad(x.kime), metin: iletiCevir(x.m, typeof motor.sozMetni === "function" ? motor.sozMetni(veri, x) : ""), kalan: x.kalan ?? null })) } : null,
      };
    },

    /** Vakayiname (motorun şablonla yazdığı yıl yıl özet); yoksa null. */
    vakayiname() {
      if (!durum || typeof motor.vakayiname !== "function") return null;
      const v = motor.vakayiname(durum, veri);
      return v ? { baslik: v.baslik, altBaslik: v.altBaslik ?? null, bolumler: (v.bolumler ?? []).map((b) => ({ yil: b.yil ?? null, baslik: b.baslik ?? String(b.yil ?? ""), metin: b.metin ?? "", kaynak: b.kaynak ?? "sablon" })), kapanis: v.kapanis ? { baslik: v.kapanis.baslik ?? null, metin: v.kapanis.metin ?? "" } : null } : null;
    },

    // ------------------------------------------------ anlatıcı (isteğe bağlı; sunucu kapalıysa hazır metin kalır)
    /**
     * Vakayinamenin bir yılını anlatıcıdan ister. Anlatı hizmeti (arayuz/anlati.js) ilk istekte yüklenir; sunucu kapalı,
     * erişilemez ya da hak bitmişse `{ kaynak: "sablon", neden }` döner ve motorun hazır metni yerinde kalır.
     */
    async anlatiYil(yil) {
      if (!durum || typeof motor.yilIstegi !== "function") return { kaynak: "sablon", neden: "yok" };
      try {
        if (!anlatiHizmeti) {
          const { anlatiKur } = await import("../anlati.js");
          anlatiHizmeti = anlatiKur({
            M: motor,
            veriAl: () => veri,
            durumAl: () => durum,
            durumYaz: (yeni) => {
              durum = yeni;
              onbellek = {};
            },
            nesilAl: () => nesil,
            ayarlar: { anlati: true },
            dil: C?.dil?.etkinDil?.() ?? "tr",
          });
        }
        await anlatiHizmeti.yokla();
        if (!anlatiHizmeti.kullanilabilir()) return { kaynak: "sablon", neden: anlatiHizmeti.nedenMetni(anlatiHizmeti.engel()) || m("vak.kapali") };
        const benimNesil = nesil;
        const r = await anlatiHizmeti.iste(motor.yilIstegi(durum, veri, yil));
        if (r.kaynak === "yz" && nesil === benimNesil && durum) durumuDegistir(motor.anlatiYaz(durum, `yil-${yil}`, r.deger, "yz"), "anlati", {});
        return { kaynak: r.kaynak, neden: r.neden ? anlatiHizmeti.nedenMetni(r.neden) : null };
      } catch {
        return { kaynak: "sablon", neden: m("vak.ulasilamadi") };
      }
    },


    // ------------------------------------------------ kayıt (tarayıcı deposu)
    kayitVar: Boolean(depo) && typeof motor.yuvayaKaydet === "function",

    kayitlar() {
      if (!depo || typeof motor.yuvaBilgileri !== "function") return [];
      return motor.yuvaBilgileri(depo).map((y) => ({ yuva: y.yuva, dolu: Boolean(y.bilgi), zaman: zamanYaz(y.bilgi?.etiket ?? null), sehzade: y.bilgi?.oyuncu ?? null, sehzadeAd: ad(y.bilgi?.oyuncu ?? null), bitti: Boolean(y.bilgi?.bitti) }));
    },

    kaydet(n) {
      if (!durum || !depo) return { tamam: false, hata: m("kayit.yapilamiyor") };
      return motor.yuvayaKaydet(depo, n, durum, ozet().zaman);
    },

    kayitYukle(n) {
      if (!depo) return { tamam: false, hata: m("kayit.okunamiyor") };
      const r = motor.yuvadanYukle(depo, n, veri);
      if (!r.tamam) return r;
      return yukleneniAc(r.durum);
    },

    /** Otomatik kaydın özeti (açılış ekranı için): { zaman, sehzade, sehzadeAd } ya da null. */
    otomatikKayit() {
      bekleyeniYaz();
      return kayitBilgisi(OTOMATIK);
    },

    /** Yeni oyun açılmadan önceki oyunun otomatik kaydı (açılış ekranı "Önceki oyun"): özet ya da null. */
    oncekiKayit() {
      bekleyeniYaz();
      return kayitBilgisi(ONCEKI);
    },

    /** Sekme gizlenir ya da sayfa kapanırken: bu oyunun otomatik kaydı başladıysa son hâli yazılır (yoksa dokunulmaz). */
    gizlenirkenKaydet() {
      if (kayitBekliyor) bekleyeniYaz();
      else if (otoBasladi) otomatikKaydet();
    },

    /** Otomatik kaydı hemen yazar (dil değişiminden önce); kayıt durduysa true. */
    otomatikKaydetSimdi() {
      kayitBekliyor = false;
      otomatikKaydet();
      try {
        return Boolean(depo?.getItem(OTOMATIK));
      } catch {
        return false;
      }
    },

    otomatikYukle(onceki = false) {
      if (!depo || typeof motor.kayittanYukle !== "function") return { tamam: false, hata: m("kayit.okunamiyor") };
      bekleyeniYaz();
      try {
        const metin = depo.getItem(onceki ? ONCEKI : OTOMATIK);
        if (!metin) return { tamam: false, hata: m("kayit.otomatikYok") };
        const yuklenen = motor.kayittanYukle(metin, veri);
        if (onceki) {
          // Önceki oyuna dönülünce iki kayıt yer değiştirir: şimdiki oyunun otomatik kaydı "önceki" olur, silinmez.
          const [simdiMetin, simdiBilgi, oncekiBilgi] = [depo.getItem(OTOMATIK), depo.getItem(`${OTOMATIK}.bilgi`), depo.getItem(`${ONCEKI}.bilgi`)];
          depo.setItem(OTOMATIK, metin);
          if (oncekiBilgi) depo.setItem(`${OTOMATIK}.bilgi`, oncekiBilgi);
          if (simdiMetin && simdiBilgi) {
            depo.setItem(ONCEKI, simdiMetin);
            depo.setItem(`${ONCEKI}.bilgi`, simdiBilgi);
          } else {
            depo.removeItem(ONCEKI);
            depo.removeItem(`${ONCEKI}.bilgi`);
          }
        }
        return yukleneniAc(yuklenen);
      } catch (e) {
        return { tamam: false, hata: e?.message ?? m("kayit.okunamadi") };
      }
    },

    /** Süren oyunun kaydı, başka cihaza taşımak için: { metin, sehzade, yil } ya da null (oyun yok ya da bitti). */
    disaAktar() {
      if (!durum || durum.sonuc || typeof motor.kayitMetni !== "function") return null;
      return { metin: motor.kayitMetni(durum), sehzade: durum.oyuncu, yil: String(ozet().zaman).match(/\d{4}/)?.[0] ?? "oyun" };
    },

    /**
     * Başka cihazdan gelen kaydı açar. Bu cihazda süren oyun silinmez: son hâliyle "Önceki oyun" olur. Gelen oyun hemen
     * otomatik kayda yazılır. Bozuk ya da başka sürümün kaydı reddedilir, süren oyuna dokunulmaz.
     */
    iceAktar(metin) {
      let gelen;
      try {
        gelen = motor.kayittanYukle(metin, veri);
      } catch (e) {
        return { tamam: false, hata: m(/sürüm/.test(e?.message ?? "") ? "tasi.hataSurum" : "tasi.hataKod") };
      }
      A.gizlenirkenKaydet();
      oncekineTasi();
      const r = yukleneniAc(gelen);
      otomatikKaydet();
      return r;
    },

    kayitSil(n) {
      if (!depo) return { tamam: false };
      return motor.yuvayiSil(depo, n);
    },


    // ------------------------------------------------ dil
    dil() {
      return { etkin: C?.dil?.etkinDil?.() ?? "tr", sozluk: Boolean(C?.dil) };
    },

    /** Etki nesnesini satırlara çevirir (hedef ödülleri, önizleme). */
    etkiSatirlari: satirlar,
  };
  return A;
}
