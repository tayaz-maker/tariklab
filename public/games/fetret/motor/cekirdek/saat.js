/**
 * Zaman Çarkı: oyun saatinin durumu ve ilerleme mantığı (motor sürüm 3 çekirdeği).
 *
 * İki oynama biçimi aynı gün tabanlı motoru kullanır:
 *   - "akan": saat seçilen hızda akar; oyuncu duraklatır, hızlandırır, yavaşlatır.
 *   - "tur":  saat kendiliğinden akmaz; oyuncu "ayı bitir", "mevsimi bitir" gibi adımlar atar.
 *
 * Bu dosya arayüzü, zamanlayıcıyı ve rastgeleliği bilmez. Çağıran taraf geçen gerçek süreyi
 * (`dtMs`) ve bir günü işleyen işlevi verir; işlev o gün saati durdurması gereken nedenleri döndürür.
 * Sonuç yalnızca işlenen günlere bağlıdır: kare hızı ya da seçilen hız oyunun gidişini değiştirmez.
 */
import { SON_GUN, aySonu, gunRitmi, mevsimSonu } from "./gun.js";

export const BICIMLER = Object.freeze(["akan", "tur"]);

/** Hız kademesi -> bir oyun günü için gereken gerçek süre (ms). 0 kullanılmaz. */
export const HIZ_MS = Object.freeze([0, 2000, 1000, 500, 200, 50]);
export const EN_YUKSEK_HIZ = HIZ_MS.length - 1;
/** Adım atılırken (ör. "mevsimi bitir") kullanılan hız. */
export const ADIM_HIZI = EN_YUKSEK_HIZ;
/** Tek karede işlenebilecek en çok gün: en yüksek hızda bile arayüz donmaz. */
export const KARE_GUN_SINIRI = 8;
/** Tek karede sayılacak en uzun gerçek süre: sekme arka plandan dönünce saat fırlamaz. */
export const KARE_SURE_SINIRI_MS = 1000;
/** Tehlike yakınken izin verilen en yüksek hız. */
export const TEHLIKE_HIZ_SINIRI = 2;

export const ADIMLAR = Object.freeze(["gun", "hafta", "ay", "mevsim", "olay"]);

/**
 * Saati durdurabilen nedenler. `zorunlu` olanlar kapatılamaz.
 * `olay` adımı (sonraki olaya kadar) yalnızca `olay: true` nedenlerde biter.
 */
export const DURMA_NEDENLERI = Object.freeze({
  karar_olayi: { zorunlu: true, varsayilan: true, olay: true },
  muharebe: { zorunlu: true, varsayilan: true, olay: true },
  oyun_sonu: { zorunlu: true, varsayilan: true, olay: true },
  mevsim_ozeti: { zorunlu: false, varsayilan: true, olay: false },
  kusatma_sonucu: { zorunlu: false, varsayilan: true, olay: true },
  dusman_sinirda: { zorunlu: false, varsayilan: true, olay: true },
  kisi_olayi: { zorunlu: false, varsayilan: true, olay: true },
  entrika_aciga_cikti: { zorunlu: false, varsayilan: true, olay: true },
  hedef_sonucu: { zorunlu: false, varsayilan: true, olay: true },
  hazine_ekside: { zorunlu: false, varsayilan: true, olay: true },
  tarih_haberi: { zorunlu: false, varsayilan: false, olay: true },
});

/** Motorun kendi ürettiği, ayarla kapatılamayan durma nedenleri. */
const IC_NEDENLER = Object.freeze(["adim_bitti", "oyuncu"]);

function varsayilanDurmalar() {
  const d = {};
  for (const [ad, n] of Object.entries(DURMA_NEDENLERI)) d[ad] = n.varsayilan;
  return d;
}

function tamSayi(deger, alt, ust, yedek) {
  return Number.isInteger(deger) && deger >= alt && deger <= ust ? deger : yedek;
}

/** Yeni saat. Oyun her zaman duraklamış açılır. */
export function saatOlustur({
  gun = 0,
  bicim = "akan",
  hiz = 1,
  durmalar,
  tehlikeYavaslatma = true,
} = {}) {
  return {
    gun: tamSayi(gun, 0, SON_GUN, 0),
    bicim: BICIMLER.includes(bicim) ? bicim : "akan",
    hiz: tamSayi(hiz, 1, EN_YUKSEK_HIZ, 1),
    calisiyor: false,
    birikimMs: 0,
    /** Atılmakta olan adım: { tur, hedefGun } ya da null. */
    adim: null,
    /** Saat duruyorsa son durma nedeni (yoksa null). */
    durmaNedeni: null,
    /** Çağıran taraf her kare günceller: oyuncunun ordusu düşmana yakın mı, payitaht kuşatmada mı. */
    tehlike: false,
    tehlikeYavaslatma: tehlikeYavaslatma !== false,
    durmalar: { ...varsayilanDurmalar(), ...temizDurmalar(durmalar) },
  };
}

function temizDurmalar(durmalar) {
  const d = {};
  if (!durmalar || typeof durmalar !== "object") return d;
  for (const [ad, deger] of Object.entries(durmalar)) {
    const tanim = DURMA_NEDENLERI[ad];
    if (!tanim) continue;
    d[ad] = tanim.zorunlu ? true : deger === true;
  }
  return d;
}

export function oyunBitti(saat) {
  return saat.gun >= SON_GUN;
}

/** Şu an geçerli hız kademesi (0 = duruyor). Tehlike sınırı ve adım hızı hesaba katılır. */
export function gecerliHiz(saat) {
  if (!saat.calisiyor) return 0;
  if (saat.adim) return ADIM_HIZI;
  if (saat.tehlike && saat.tehlikeYavaslatma) return Math.min(saat.hiz, TEHLIKE_HIZ_SINIRI);
  return saat.hiz;
}

function durdur(saat, neden) {
  saat.calisiyor = false;
  saat.adim = null;
  saat.birikimMs = 0;
  saat.durmaNedeni = neden;
}

/**
 * Çağıran taraf saati bir nedenle durdurur (ör. karar penceresi açıldı). Neden, tanımlı bir durma
 * nedeni ya da "oyuncu" olmalıdır; saat zaten duruyorsa yalnız neden güncellenir.
 */
export function nedenleDurdur(saat, neden) {
  durdur(saat, DURMA_NEDENLERI[neden] ? neden : "oyuncu");
  return saat;
}

/** Oyuncu duraklatır. */
export function duraklat(saat) {
  if (saat.calisiyor) durdur(saat, "oyuncu");
  return saat;
}

/**
 * Oyuncu saati sürdürür. Yalnızca "akan" biçimde anlamlıdır; "tur" biçiminde saat adımla ilerler.
 * Başarılıysa true döner.
 */
export function surdur(saat) {
  if (saat.bicim !== "akan" || oyunBitti(saat)) return false;
  saat.calisiyor = true;
  saat.adim = null;
  saat.durmaNedeni = null;
  return true;
}

/** Duraklat / sürdür düğmesi. "tur" biçiminde süren bir adımı keser, yeni akış başlatmaz. */
export function duraklatDegistir(saat) {
  if (saat.calisiyor) {
    duraklat(saat);
    return false;
  }
  return surdur(saat);
}

export function hizAyarla(saat, hiz) {
  saat.hiz = tamSayi(hiz, 1, EN_YUKSEK_HIZ, saat.hiz);
  return saat.hiz;
}

export function hizDegistir(saat, fark) {
  return hizAyarla(saat, Math.max(1, Math.min(EN_YUKSEK_HIZ, saat.hiz + fark)));
}

/** Oynama biçimini değiştirir. "tur" biçimine geçiş akan saati durdurur. */
export function bicimAyarla(saat, bicim) {
  if (!BICIMLER.includes(bicim) || bicim === saat.bicim) return saat.bicim;
  saat.bicim = bicim;
  if (bicim === "tur" && saat.calisiyor && !saat.adim) durdur(saat, "oyuncu");
  return saat.bicim;
}

/** Bir durma nedenini açar ya da kapatır. Zorunlu nedenler kapatılamaz. */
export function durmaAyarla(saat, ad, acik) {
  const tanim = DURMA_NEDENLERI[ad];
  if (!tanim) return false;
  saat.durmalar[ad] = tanim.zorunlu ? true : acik === true;
  return saat.durmalar[ad];
}

/**
 * Adımın varacağı gün (o gün dahil işlenir). "ay" ve "mevsim" adımları yeni dönemin ilk gününe
 * varır: kapanış o gün işlendiği için oyuncu özeti görerek durur.
 */
export function adimHedefi(gun, tur) {
  let hedef;
  if (tur === "gun") hedef = gun + 1;
  else if (tur === "hafta") hedef = gun + 7;
  else if (tur === "ay") hedef = aySonu(gun) + 1;
  else if (tur === "mevsim") hedef = mevsimSonu(gun) + 1;
  else hedef = SON_GUN;
  return Math.min(hedef, SON_GUN);
}

/**
 * Adım başlatır: "gun", "hafta", "ay" (ay sonuna kadar), "mevsim" (mevsim sonuna kadar),
 * "olay" (sonraki olaya kadar). İki biçimde de çalışır. Başarılıysa true döner.
 */
export function adimBaslat(saat, tur) {
  if (!ADIMLAR.includes(tur) || oyunBitti(saat)) return false;
  saat.adim = { tur, hedefGun: adimHedefi(saat.gun, tur) };
  saat.calisiyor = true;
  saat.birikimMs = 0;
  saat.durmaNedeni = null;
  return true;
}

function durduranNeden(saat, nedenler) {
  if (!Array.isArray(nedenler)) return null;
  for (const ad of nedenler) {
    if (IC_NEDENLER.includes(ad)) continue;
    const tanim = DURMA_NEDENLERI[ad];
    if (!tanim || !saat.durmalar[ad]) continue;
    // "Sonraki olaya kadar" adımı, olay sayılmayan nedenlerde (mevsim özeti) durmaz.
    if (saat.adim?.tur === "olay" && !tanim.olay) continue;
    return ad;
  }
  return null;
}

/**
 * Takvimi bir gün ilerletir ve varılan günü işler: o günün ritmini çağıran tarafa verir.
 * Böylece saat bir olayda durduğunda görünen tarih olayın tarihidir.
 * `gunIsle(gun, ritim)` o gün saati durdurması gereken nedenlerin adlarını döndürür (ya da hiçbir şey).
 * Dönen değer: saati durduran neden ya da null. Oyunun ilk günü (0) işlenmez: açılış durumudur.
 */
function birGun(saat, gunIsle) {
  const islenen = saat.gun + 1;
  saat.gun = islenen;
  const nedenler = gunIsle ? gunIsle(islenen, gunRitmi(islenen)) : null;
  if (oyunBitti(saat)) return "oyun_sonu";
  const neden = durduranNeden(saat, nedenler);
  if (neden) return neden;
  if (saat.adim && islenen >= saat.adim.hedefGun) return "adim_bitti";
  return null;
}

/**
 * Gerçek zamanı ilerletir. Arayüz her karede çağırır. `enCokGun`: bu karede işlenebilecek en çok gün (arayüz günleri
 * önden hazırlatıyorsa kare başına bir gün ister).
 * Dönen değer: { islenenGun, durdu, neden }.
 */
export function ilerlet(saat, dtMs, gunIsle, { enCokGun = KARE_GUN_SINIRI } = {}) {
  const sonuc = { islenenGun: 0, durdu: false, neden: null };
  if (!saat.calisiyor) return sonuc;
  if (oyunBitti(saat)) {
    durdur(saat, "oyun_sonu");
    return { islenenGun: 0, durdu: true, neden: "oyun_sonu" };
  }
  const gecen = Number.isFinite(dtMs) && dtMs > 0 ? Math.min(dtMs, KARE_SURE_SINIRI_MS) : 0;
  saat.birikimMs += gecen;
  while (saat.calisiyor && sonuc.islenenGun < enCokGun) {
    const gunMs = HIZ_MS[gecerliHiz(saat)];
    if (saat.birikimMs < gunMs) break;
    saat.birikimMs -= gunMs;
    sonuc.islenenGun += 1;
    const neden = birGun(saat, gunIsle);
    if (neden) {
      durdur(saat, neden);
      sonuc.durdu = true;
      sonuc.neden = neden;
    }
  }
  // Kare sınırına takılan birikim taşınmaz: saat geride kalınca sonradan fırlamasın.
  if (saat.calisiyor) saat.birikimMs = Math.min(saat.birikimMs, HIZ_MS[gecerliHiz(saat)]);
  return sonuc;
}

/**
 * Gerçek zamandan bağımsız, eşzamanlı ilerleme: saat durana kadar günleri işler.
 * Testler, yapay zekâ benzetimi ve "tur" biçimindeki anında adım için kullanılır.
 * `enCokGun` güvenlik sınırıdır.
 */
export function duranaKadarIsle(saat, gunIsle, enCokGun = SON_GUN + 1) {
  const sonuc = { islenenGun: 0, durdu: false, neden: null };
  while (saat.calisiyor && sonuc.islenenGun < enCokGun) {
    if (oyunBitti(saat)) {
      durdur(saat, "oyun_sonu");
      sonuc.durdu = true;
      sonuc.neden = "oyun_sonu";
      break;
    }
    sonuc.islenenGun += 1;
    const neden = birGun(saat, gunIsle);
    if (neden) {
      durdur(saat, neden);
      sonuc.durdu = true;
      sonuc.neden = neden;
    }
  }
  return sonuc;
}

/** Adımı başlatıp anında bitirir. "tur" biçiminin temel hareketi. */
export function adimAt(saat, tur, gunIsle) {
  if (!adimBaslat(saat, tur)) return { islenenGun: 0, durdu: false, neden: null };
  return duranaKadarIsle(saat, gunIsle);
}

/**
 * Kayda yazılacak kısım. Saat her zaman duraklamış kaydedilir; süren adım ve birikim saklanmaz.
 * Böylece yüklenen oyun, kaydedildiği günün başında ve oyuncunun elinde açılır.
 */
export function saatKaydet(saat) {
  return {
    gun: saat.gun,
    bicim: saat.bicim,
    hiz: saat.hiz,
    tehlikeYavaslatma: saat.tehlikeYavaslatma,
    durmalar: { ...saat.durmalar },
  };
}

/** Kayıttan saat kurar. Bozuk ya da eksik alanlar varsayılanla doldurulur. */
export function saatYukle(kayit) {
  const k = kayit && typeof kayit === "object" ? kayit : {};
  return saatOlustur({
    gun: k.gun,
    bicim: k.bicim,
    hiz: k.hiz,
    durmalar: k.durmalar,
    tehlikeYavaslatma: k.tehlikeYavaslatma,
  });
}
