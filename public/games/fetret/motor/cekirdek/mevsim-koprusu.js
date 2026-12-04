/**
 * Mevsim köprüsü: gün esaslı saat (saat.js) ile bugünkü mevsimlik oyun motoru arasındaki bağ.
 *
 * Oyunun kuralları şimdilik mevsim mevsim işler (motor/tur.js). Köprü, saatin gösterdiği günü oyunun
 * mevsimine eşler ve saat yeni mevsimin ilk gününe vardığında mevsimi kapatır. Böylece oyuncu zamanı
 * ister akıtır ister adım adım ilerletir; kurallar ve kayıtlar değişmez.
 *
 * Mevsim sırası oyunun takvimine göredir: 0 = Güz 1402 (1 Eylül 1402'de başlar), 43 = Yaz 1413.
 * Bu dosya saftır: oyun durumunu okur, değiştirmez.
 */
import { gundenTarihe, tarihtenGune } from "./gun.js";

const MEVSIM_AYLARI = [9, 12, 3, 6];
const ILK_YIL = 1402;

/** Mevsimin ilk günü (oyun günü). `tur` oyun bitince mevsim sayısına eşit olabilir: sonraki 1 Eylül. */
export function turBasiGunu(tur) {
  if (!Number.isInteger(tur) || tur < 0) throw new RangeError(`Geçersiz mevsim sırası: ${tur}`);
  const ay = MEVSIM_AYLARI[tur % 4];
  // Güz ve kışın ilk günü (Eylül, Aralık) o yılın içindedir; ilkbahar ve yaz ertesi yıla düşer.
  const yil = ILK_YIL + Math.floor(tur / 4) + (ay <= 6 ? 1 : 0);
  return tarihtenGune(yil, ay, 1);
}

/** Mevsimin son günü. */
export function turSonGunu(tur) {
  return turBasiGunu(tur + 1) - 1;
}

/** Günün düştüğü mevsim sırası. Oyunun açılışından (1 Eylül 1402) önceki günler -1 verir. */
export function gundenTura(gun) {
  const t = gundenTarihe(gun);
  // Mevsim yılı Eylül'de başlar.
  const yil = t.ay >= 9 ? t.yil : t.yil - 1;
  const ceyrek = t.ay >= 9 && t.ay <= 11 ? 0 : t.ay === 12 || t.ay <= 2 ? 1 : t.ay <= 5 ? 2 : 3;
  const tur = 4 * (yil - ILK_YIL) + ceyrek;
  return tur < 0 ? -1 : tur;
}

/** Saatin, oyun durumuyla tutarlı olması gereken gün aralığı. */
export function turGunAraligi(tur) {
  return { ilk: turBasiGunu(tur), son: turSonGunu(tur) };
}

/**
 * Kaydedilmiş gün bu mevsimin içindeyse onu, değilse mevsimin ilk gününü verir.
 * Yüklenen oyunda saat, oyunun mevsimiyle çelişen bir günde açılmaz.
 */
export function saatGunu(tur, kayitliGun) {
  const { ilk, son } = turGunAraligi(tur);
  return Number.isInteger(kayitliGun) && kayitliGun >= ilk && kayitliGun <= son ? kayitliGun : ilk;
}

/** Oyuncunun durumundan, mevsim kapanışında karşılaştırılacak küçük bir özet çıkarır. */
export function mevsimIzi(durum) {
  const p = durum.oyuncu;
  const benim = (bolge) => durum.bolgeler[bolge]?.sahip === p;
  const kusatmalar = Object.entries(durum.kusatmalar ?? {});
  return {
    tur: durum.tur,
    akce: durum.sehzadeler[p]?.akce ?? 0,
    // Topraklarımdaki kuşatmalar ve benim yürüttüğüm kuşatmalar.
    banaKarsi: kusatmalar.filter(([b]) => benim(b)).map(([b]) => b),
    benim: kusatmalar.filter(([, k]) => k.kim === p).map(([b]) => b),
    bekleyen: durum.bekleyen?.length ?? 0,
    bitti: Boolean(durum.sonuc),
  };
}

/**
 * Mevsim kapanışının saati durdurabilecek nedenleri, öncelik sırasıyla.
 * `once` ve `sonra` `mevsimIzi` çıktılarıdır.
 */
export function mevsimNedenleri(once, sonra) {
  const n = [];
  if (sonra.bitti) n.push("oyun_sonu");
  if (sonra.bekleyen > 0) n.push("karar_olayi");
  if (sonra.banaKarsi.some((b) => !once.banaKarsi.includes(b))) n.push("dusman_sinirda");
  const biten = (eski, yeni) => eski.some((b) => !yeni.includes(b));
  if (biten(once.benim, sonra.benim) || biten(once.banaKarsi, sonra.banaKarsi))
    n.push("kusatma_sonucu");
  if (once.akce >= 0 && sonra.akce < 0) n.push("hazine_ekside");
  n.push("mevsim_ozeti");
  return n;
}

/**
 * Saat için `gunIsle` üretir.
 * @param {{
 *   durumAl: () => object,                 // güncel oyun durumu
 *   mevsimiKapat: () => boolean,           // mevsimi kapatır (durumu günceller); kapatamazsa false
 *   kapaninca?: (nedenler: string[]) => void,
 *   kararBekler?: (durum: object) => boolean, // varsayılan: bekleyen karar varsa mevsim kapanmaz
 * }} baglam
 */
export function kopruGunIsle({
  durumAl,
  mevsimiKapat,
  kapaninca,
  kararBekler = (durum) => durum.bekleyen.length > 0,
}) {
  return function gunIsle(gun) {
    const hedef = gundenTura(gun);
    let nedenler = null;
    let guvenlik = 0;
    while (guvenlik++ < 4) {
      const durum = durumAl();
      if (durum.sonuc) return ["oyun_sonu"];
      if (durum.tur >= hedef) break;
      // Karar beklerken mevsim kapanamaz: saat durur, karar verilince kaldığı yerden sürer.
      if (kararBekler(durum)) return ["karar_olayi"];
      const once = mevsimIzi(durum);
      if (!mevsimiKapat()) return ["karar_olayi"];
      nedenler = mevsimNedenleri(once, mevsimIzi(durumAl()));
      kapaninca?.(nedenler);
      if (nedenler[0] === "oyun_sonu" || nedenler[0] === "karar_olayi") break;
    }
    return nedenler;
  };
}
