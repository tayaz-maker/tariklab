import type { Bulas, BulasId, Player } from "./types.ts";

/**
 * Amhane, and what one can bring home from it. The same illnesses as in the other games of the site, by the clock of this one: it
 * shows after days or not at all, a test finds it, a course of pills ends it, whoever shares the bed can catch it. Everybody there
 * is grown up and there by choice; what happens behind the door is not told.
 */
export const AMHANE_UCRET = 2800;
export const KORUNMA_UCRET = 60;
export const KORUNMA_MAX = 9;
export const TAHLIL_UCRET = 1500;
export const ILAC_UCRET = 2400;

const GUN = 24 * 60;
/** weight: how often it is this one; gun: first and last day on which it shows; sessiz: share that never shows; ilac: days of pills. */
export const HASTALIK: Record<BulasId, { ad: string; weight: number; gun: [number, number]; sessiz: number; ilac: number; belirti: string }> = {
  klamidya: { ad: "Klamidya", weight: 0.4, gun: [7, 14], sessiz: 0.65, ilac: 7, belirti: "Tuvalette hafif bir yanma. Üşüttüm dedin, kendin de inanmadın." },
  belsoguklugu: { ad: "Belsoğukluğu", weight: 0.25, gun: [2, 7], sessiz: 0.1, ilac: 4, belirti: "Sabah yürüyüşün değişti. Tayfa fark etti, kimse bir şey demedi." },
  ucuk: { ad: "Uçuk", weight: 0.22, gun: [3, 10], sessiz: 0.2, ilac: 6, belirti: "Kasığında sızı, küçük kabarcıklar. Pantolon bile düşman." },
  frengi: { ad: "Frengi", weight: 0.13, gun: [10, 24], sessiz: 0.15, ilac: 8, belirti: "Ağrımayan bir yara. Ağrımadığı için bir hafta baktın, geçer dedin." },
};
/** Chance one evening leaves something behind. */
export const RISK = { acik: 0.12, korunmus: 0.015 };

const an = (p: Player) => ((p.gun - 1) * 24 + p.saat) * 60 + p.dakika;
/** It shows, and nothing is being done about it. */
export const sikayet = (p: Player) => Boolean(p.bulas && !p.bulas.ilac && p.bulas.belirti && an(p) >= p.bulas.belirti);
export const bulastirir = (p: Player) => Boolean(p.bulas && !p.bulas.ilac);

/** One evening: spends one protection if there is any; may leave an illness. */
export function geceGecir(p: Player, zar: () => number): { player: Player; korundu: boolean } {
  const korundu = p.kondom > 0;
  const player = korundu ? { ...p, kondom: p.kondom - 1 } : { ...p };
  if (zar() < (korundu ? RISK.korunmus : RISK.acik) && !player.bulas) {
    let r = zar();
    const ids = Object.keys(HASTALIK) as BulasId[];
    const k = ids.find((id) => (r -= HASTALIK[id].weight) < 0) ?? "klamidya";
    const { gun, sessiz } = HASTALIK[k];
    player.bulas = { k, at: an(p), belirti: zar() < sessiz ? 0 : an(p) + Math.round((gun[0] + zar() * (gun[1] - gun[0])) * GUN), soylendi: false, es: false, ilac: 0 };
  }
  return { player, korundu };
}

/** The doctor behind the clinic: a test, and pills if there is something. In the first two days there is nothing to be seen yet. */
export function tahlil(p: Player): { player: Player; para: number; text: string } | null {
  if (p.cash < TAHLIL_UCRET || p.bulas?.ilac) return null;
  const temiz = { ...p, cash: p.cash - TAHLIL_UCRET };
  if (!p.bulas) return { player: temiz, para: -TAHLIL_UCRET, text: "Mafya doktoru tahlile baktı: temiz. \"Şansına güvenme, kutuya güven.\"" };
  if (an(p) - p.bulas.at < 2 * GUN) return { player: temiz, para: -TAHLIL_UCRET, text: "Mafya doktoru tahlile baktı: temiz, ama erken. \"Birkaç gün sonra bir daha gel.\"" };
  const h = HASTALIK[p.bulas.k], ucret = TAHLIL_UCRET + ILAC_UCRET;
  if (p.cash < ucret) return { player: temiz, para: -TAHLIL_UCRET, text: `Tahlil: ${h.ad}. İlaca paran yetmedi. Doktor reçeteyi yine de cebine koydu.` };
  return { player: { ...p, cash: p.cash - ucret, bulas: { ...p.bulas, soylendi: true, ilac: an(p) + h.ilac * GUN } }, para: -ucret, text: `Tahlil: ${h.ad}. İlaca başladın, ${h.ilac} gün. "O zamana kadar kimseye dokunma," dedi doktor.` };
}

/** Ten minutes of the clock. Returns what is to be written in the book. */
export function bulasTik(p: Player, yeniGun: boolean, zar: () => number): string[] {
  const b = p.bulas;
  if (!b) return [];
  const h = HASTALIK[b.k], simdi = an(p), yaz: string[] = [];
  if (b.ilac && simdi >= b.ilac) {
    p.bulas = null;
    return [`İlaç bitti: ${h.ad} geçti. Doktor "bir daha görmeyeyim" dedi, gülmeden.`];
  }
  if (sikayet(p)) {
    if (!b.soylendi) {
      p.bulas = { ...b, soylendi: true };
      yaz.push(h.belirti);
    }
    // left alone it takes strength every six hours, but never the last of it
    if (p.dakika === 0 && p.saat % 6 === 0) {
      p.stamina = Math.max(0, p.stamina - 1);
      p.health = Math.max(Math.min(p.health, 40), p.health - 2);
    }
  }
  if (yeniGun && bulastirir(p) && !b.es && (p.girlfriend || p.married) && zar() < 0.12) {
    p.bulas = { ...(p.bulas as Bulas), es: true };
    if (p.girlfriend) p.relations = { ...p.relations, [p.girlfriend]: Math.max(0, (p.relations[p.girlfriend] ?? 0) - 26) };
    p.itibar = Math.max(0, p.itibar - 3);
    yaz.push("Telefonda ağlıyordu: tahlil kâğıdı onun da elinde. Nereden geldiğini sormadı, bildiğini söyledi. −3 itibar.");
  }
  return yaz;
}

/** An older save has none of this; a broken one is treated like none. */
export function bulasOku(raw: unknown): Bulas | null {
  if (!raw || typeof raw !== "object") return null;
  const b = raw as Partial<Bulas>;
  if (typeof b.k !== "string" || !Object.hasOwn(HASTALIK, b.k)) return null;
  const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0);
  return { k: b.k, at: n(b.at), belirti: n(b.belirti), soylendi: b.soylendi === true, es: b.es === true, ilac: n(b.ilac) };
}
