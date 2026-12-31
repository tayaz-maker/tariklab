/**
 * Mevsim eşlemesi: oyun günü (gun.js) ile oyunun mevsim sırası arasındaki bağ ve bir günün saati
 * durdurabilecek sonuçları.
 *
 * Motor gün gün işler (motor/tur.js: gunIsleIc); kuralların bir kısmı hâlâ mevsim kapanışındadır.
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

/** Çarpışma sayılan günlük kayıtları: sefer (meydan, garnizon, yardım), kuşatma kurma, hücum, karşılama. */
const MUHAREBE_KAYITLARI = new Set(["sefer", "kusatma", "hucum", "karsilama"]);

/** Oyuncunun durumundan, mevsim kapanışında karşılaştırılacak küçük bir özet çıkarır. */
export function mevsimIzi(durum, bas = 0) {
  const p = durum.oyuncu;
  const benim = (bolge) => durum.bolgeler[bolge]?.sahip === p;
  const kusatmalar = Object.entries(durum.kusatmalar ?? {});
  const gunluk = durum.gunluk ?? [];
  // Two snapshots can start at the same journal offset when the caller
  // only compares their counts. The default still covers the full history.
  let muharebe = 0, yuruyen = 0, ulufe = 0;
  for (let i = bas; i < gunluk.length; i++) {
    const g = gunluk[i];
    if (g.tip === "yuruyus" && g.hedef === p) yuruyen++;
    else if (g.tip === "ulufe" && g.kim === p) ulufe++;
    else if ((g.kim === p || g.hedef === p) && MUHAREBE_KAYITLARI.has(g.tip)) muharebe++;
  }
  return {
    tur: durum.tur,
    // Oyuncunun taraf olduğu çarpışmalar ve üstüne yürüyen ordular (günlükteki sayıları).
    muharebe,
    yuruyen,
    akce: durum.sehzadeler[p]?.akce ?? 0,
    // Oyuncunun ödeyemediği ulufe sayısı (motor hazineyi sıfırda tutar; eksiye düştüğü günlükten anlaşılır).
    ulufe,
    // Topraklarımdaki kuşatmalar ve benim yürüttüğüm kuşatmalar.
    banaKarsi: kusatmalar.filter(([b]) => benim(b)).map(([b]) => b),
    benim: kusatmalar.filter(([, k]) => k.kim === p).map(([b]) => b),
    bekleyen: durum.bekleyen?.length ?? 0,
    bitti: Boolean(durum.sonuc),
  };
}

/**
 * Bir günün (ya da bir mevsimin) saati durdurabilecek sonuçları, öncelik sırasıyla.
 * `once` ve `sonra` `mevsimIzi` çıktılarıdır. Hiçbir şey olmadıysa boş liste döner.
 */
export function gunNedenleri(once, sonra) {
  const n = [];
  if (sonra.bitti) n.push("oyun_sonu");
  if (sonra.bekleyen > 0) n.push("karar_olayi");
  if (sonra.muharebe > once.muharebe) n.push("muharebe");
  if (sonra.banaKarsi.some((b) => !once.banaKarsi.includes(b)) || sonra.yuruyen > once.yuruyen)
    n.push("dusman_sinirda");
  const biten = (eski, yeni) => eski.some((b) => !yeni.includes(b));
  if (biten(once.benim, sonra.benim) || biten(once.banaKarsi, sonra.banaKarsi))
    n.push("kusatma_sonucu");
  if ((once.akce >= 0 && sonra.akce < 0) || sonra.ulufe > once.ulufe) n.push("hazine_ekside");
  if (sonra.tur !== once.tur) n.push("mevsim_ozeti");
  return n;
}
