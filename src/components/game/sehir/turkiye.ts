/** The sheet of Türkiye: twelve provinces of the game among all the others. Loaded when somebody looks beyond İstanbul. */
import type { CityId, NeighborhoodId } from "@/game/types";
import { ULKE } from "@/game/ulke-veri";
import { SEHIRLER, sehirOf, ULKE_SEMTLERI } from "@/game/ulke";
import { coz, kutusu, SEMT_SIRA, type HamYazi, type Kutu, type Sayfa } from "./ortak";
import type { Uclu } from "./yerler";

const ayni = (s: string): Uclu => [s, s, s];
export const ULKE_SIRA: readonly NeighborhoodId[] = [...SEMT_SIRA, ...ULKE_SEMTLERI.map((s) => s.id)];
const yerler = ULKE.yer as unknown as Record<string, readonly [number, number]>;
const sehirler = ULKE.sehir as unknown as Record<CityId, readonly number[]>;
/** From here on the quarters are named instead of the city. */
const SEMT_YAKIN = 1.25;

const DENIZLER: readonly { ad: Uclu; x: number; z: number; aci: number; yakin: number }[] = [
  { ad: ["Karadeniz", "Black Sea", "Morze Czarne"], x: 470, z: 218, aci: 0, yakin: 0 },
  { ad: ["Akdeniz", "Mediterranean", "Morze Śródziemne"], x: 330, z: 592, aci: 0, yakin: 0 },
  { ad: ["Ege", "Aegean", "Morze Egejskie"], x: 112, z: 420, aci: -72, yakin: 0.8 },
  { ad: ["Marmara", "Marmara", "Marmara"], x: 195, z: 312, aci: -8, yakin: 2 },
  { ad: ["Van Gölü", "Lake Van", "Jezioro Wan"], x: 779, z: 431, aci: -30, yakin: 2 },
  { ad: ["Tuz Gölü", "Lake Tuz", "Jezioro Tuz"], x: 398, z: 421, aci: 60, yakin: 2.6 },
];

/** A province with what lies around it. */
export function ilKutusu(id: CityId, pay = 0.05): Kutu {
  const [, , x0, z0, x1, z1] = sehirler[id] as readonly [number, number, number, number, number, number];
  const p = Math.max(6, Math.max(x1 - x0, z1 - z0) * pay);
  return { x0: x0 - p, x1: x1 + p, z0: z0 - p, z1: z1 + p };
}

/** Out on a bend: the roads between two villages are not on this sheet. */
function kavis(a: readonly [number, number], b: readonly [number, number], ad: string) {
  let h = 7;
  for (const c of ad) h = (h * 31 + c.charCodeAt(0)) % 997;
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const yan = (h % 2 ? 1 : -1) * (0.1 + (h % 17) / 100);
  const [mx, my] = [(a[0] + b[0]) / 2 - dy * yan, (a[1] + b[1]) / 2 + dx * yan];
  const p = new Float32Array(26);
  for (let i = 0; i < 13; i++) {
    const t = i / 12;
    p[i * 2] = (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * mx + t * t * b[0];
    p[i * 2 + 1] = (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * my + t * t * b[1];
  }
  return p;
}

export const TURKIYE: Sayfa = {
  ad: "turkiye",
  veri: ULKE as unknown as Sayfa["veri"],
  semtler: ULKE_SIRA,
  yer: (id) => yerler[id],
  yolu(ad) {
    const [ev, is] = ad.split(">") as [NeighborhoodId, string];
    const [a, b] = [yerler[ev], yerler[`${sehirOf(ev).id}:${is}`]];
    return a && b ? kavis(a, b, ad) : null;
  },
  semtKutusu(id) {
    const k = kutusu(coz((ULKE.semt as Record<string, readonly number[]>)[id]!));
    const p = Math.max(5, Math.max(k.x1 - k.x0, k.z1 - k.z0) * 0.3);
    return { x0: k.x0 - p, x1: k.x1 + p, z0: k.z0 - p, z1: k.z1 + p };
  },
  yolKutusu: (ad) => ilKutusu(sehirOf(ad.split(">")[0] as NeighborhoodId).id),
  hepsi: () => ({ x0: 88, x1: 856, z0: 232, z1: 576 }),
  yazilar(): HamYazi[] {
    return [
      ...SEHIRLER.map((c): HamYazi => {
        const [x, z] = sehirler[c.id] as unknown as readonly [number, number];
        return { id: `sehir:${c.id}`, tur: "sehir", sira: 0, ad: ayni(c.name), x, z, uzak: SEMT_YAKIN, semtler: c.semtler.map((s) => ULKE_SIRA.indexOf(s) + 1) };
      }),
      ...ULKE_SIRA.map((id, i): HamYazi => {
        const [x, z] = yerler[id]!;
        return { id: `oyun:${id}`, tur: "oyun", sira: 0, k: i + 1, ad: ayni(SEMTLER[id]!), x, z, yakin: SEMT_YAKIN };
      }),
      ...ULKE.ilce.map(([ad, , parcalar, [x, z, aci, boy, kat]]): HamYazi => ({ id: `ilce:${ad}`, tur: "ilce", ad: ayni(ad), x, z, aci, boy, kat, sira: 2, yakin: 0.95, parcalar })),
      ...ULKE_SIRA.flatMap((id) =>
        ((ULKE.mahalle as unknown as Sayfa["veri"]["mahalle"])[id] ?? []).map(([ad, pay, , [x, z]]): HamYazi => ({ id: `mahalle:${id}:${ad}`, tur: "mahalle", ad: ayni(ad), x: x!, z: z!, yakin: 3.6, sira: 3 - pay })),
      ),
      ...DENIZLER.map((q, i): HamYazi => ({ id: `su:${i}`, tur: "deniz", ad: q.ad, x: q.x, z: q.z, aci: q.aci, yakin: q.yakin, sira: 5 })),
    ];
  },
};
const SEMTLER: Record<string, string> = {
  eyup: "Eyüp",
  tarlabasi: "Tarlabaşı",
  kadikoy: "Kadıköy",
  sultangazi: "Sultangazi",
  ...Object.fromEntries(ULKE_SEMTLERI.map((s) => [s.id, s.name])),
};
