/** The sheet of İstanbul: where the places of the game are and what is written there. Travels with the map itself. */
import type { NeighborhoodId } from "@/game/types";
import { SEHIR } from "@/game/sehir-veri";
import { coz, kutusu, sehirKutusu, SEMT_SIRA, type HamYazi, type Kutu, type Sayfa } from "./ortak";
import { MAHALLE_ADI, SULAR, YERLER, type Uclu } from "./yerler";

/** The places of the game: a quarter, a job, a building. */
export type Yer = keyof typeof SEHIR.yer | NeighborhoodId;

const SEMT_ADI: Record<(typeof SEMT_SIRA)[number], { ad: Uclu; x: number; z: number }> = {
  eyup: { ad: ["Eyüp", "Eyüp", "Eyüp"], x: 385.5, z: 377 },
  tarlabasi: { ad: ["Tarlabaşı", "Tarlabaşı", "Tarlabaşı"], x: 420.5, z: 418.5 },
  kadikoy: { ad: ["Kadıköy", "Kadıköy", "Kadıköy"], x: 507, z: 494 },
  sultangazi: { ad: ["Sultangazi", "Sultangazi", "Sultangazi"], x: 331, z: 325 },
};
const ayni = (s: string): Uclu => [s, s, s];
const yollar = SEHIR.guzergah as Record<string, readonly number[]>;
const kutular = new Map<string, Kutu | null>();

export const ISTANBUL: Sayfa = {
  ad: "istanbul",
  veri: SEHIR,
  semtler: SEMT_SIRA,
  yer: (id) => (SEHIR.yer as Record<string, readonly [number, number]>)[id],
  yolu: (ad) => (yollar[ad] ? coz(yollar[ad]) : null),
  /** A district to its borders, with a little of the neighbours around it. */
  semtKutusu(id) {
    const k = kutusu(coz((SEHIR.semt as Record<string, readonly number[]>)[id]!));
    return { x0: k.x0 - 5, x1: k.x1 + 5, z0: k.z0 - 5, z1: k.z1 + 5 };
  },
  /** The box around the way from a home district to a job, never closer than a neighbourhood. */
  yolKutusu(yol) {
    let k = kutular.get(yol);
    if (k !== undefined) return k;
    k = null;
    const ham = yollar[yol];
    if (ham) {
      k = kutusu(coz(ham));
      const en = Math.max(0, 46 - (k.x1 - k.x0)) / 2 + 6;
      const boy = Math.max(0, 40 - (k.z1 - k.z0)) / 2 + 6;
      k = { x0: k.x0 - en, x1: k.x1 + en, z0: k.z0 - boy, z1: k.z1 + boy };
    }
    kutular.set(yol, k);
    return k;
  },
  hepsi: sehirKutusu,
  yazilar: (): HamYazi[] => [
    ...SEMT_SIRA.map((id, i): HamYazi => ({ id: `oyun:${id}`, tur: "oyun", sira: 0, k: i + 1, ...SEMT_ADI[id] })),
    ...YERLER.map((y): HamYazi => ({ id: `yer:${y.id}`, tur: "yer", ad: y.ad, x: y.x, z: y.z, isaret: y.isaret, yakin: y.sira === 1 ? 2.3 : 3.4, sira: y.sira === 1 ? 1 : 4 })),
    ...SEHIR.ilce.map(([ad, , parcalar, [x, z, aci, boy, kat]]): HamYazi => ({ id: `ilce:${ad}`, tur: "ilce", ad: ayni(ad), x, z, aci, boy, kat, sira: 2, parcalar })),
    ...SEMT_SIRA.flatMap((id) =>
      SEHIR.mahalle[id].map(([ad, pay, , [x, z]]): HamYazi => ({ id: `mahalle:${id}:${ad}`, tur: "mahalle", ad: MAHALLE_ADI[ad] ?? ayni(ad), x, z, yakin: 2.7, sira: 3 - (pay as number) })),
    ),
    ...SULAR.map((q, i): HamYazi => ({ id: `su:${i}`, tur: q.tur, ad: q.ad, x: q.x, z: q.z, aci: q.aci, yakin: q.yakin, sira: q.tur === "deniz" ? 5 : 6 })),
  ],
};
