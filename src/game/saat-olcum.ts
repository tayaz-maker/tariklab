import { HEAT_MAX } from "./data.ts";
import { energyMax, staminaMax } from "./formulas.ts";
import type { Player } from "./types.ts";

/**
 * What the watch on the boss's wrist reads off him. Everything follows from what the save already says (health,
 * rounds, racon, police attention, drink and smoke) and nothing here is ever written back: the watch measures,
 * it changes no rule.
 */
export type Hal = "sakin" | "hizli" | "yuksek" | "kritik";

export interface Olcum {
  /** Beats a minute. */
  nabiz: number;
  hal: Hal;
  buyuk: number;
  kucuk: number;
  /** Oxygen, stress and tiredness, in per cent. */
  oksijen: number;
  stres: number;
  yorgunluk: number;
  alkol: number;
  duman: number;
}

const arasi = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function olc(p: Player): Olcum {
  const can = arasi(p.health, 0, 100) / 100;
  const enerji = arasi(p.energy / Math.max(1, energyMax(p.level, p.neighborhood)), 0, 1);
  const nefes = arasi(p.stamina / Math.max(1, staminaMax(p.level)), 0, 1);
  const isi = arasi(p.isi / HEAT_MAX, 0, 1);
  const alkol = arasi((p.buzz ?? 0) * 10, 0, 100);
  const duman = arasi((p.high ?? 0) * 10, 0, 100);
  const yorgunluk = Math.round((1 - (enerji * 0.6 + nefes * 0.4)) * 100);
  const icerde = p.durum === "nezaret" ? 1 : 0;
  const yatakta = p.durum === "klinik" ? 1 : 0;
  const stres = Math.round(arasi(isi * 62 + (1 - can) * 30 + icerde * 25 - yatakta * 10 - duman * 0.12, 0, 100));
  // a heart never beats twice the same: a small sway that follows the clock of the game
  const an = p.gun * 144 + p.saat * 6 + Math.floor(p.dakika / 10);
  const sallanti = Math.round(Math.sin(an * 1.7) * 2);
  const nabiz = Math.round(
    arasi(64 + (1 - can) * 52 + isi * 34 + yorgunluk * 0.12 + alkol * 0.1 + duman * 0.14 + icerde * 8 - yatakta * 8 + sallanti, 48, 188),
  );
  return {
    nabiz,
    hal: nabiz >= 125 || p.health < 20 ? "kritik" : nabiz >= 105 || p.health < 35 ? "yuksek" : nabiz >= 85 ? "hizli" : "sakin",
    buyuk: Math.round(arasi(112 + (nabiz - 64) * 0.5 + stres * 0.12, 90, 200)),
    kucuk: Math.round(arasi(72 + (nabiz - 64) * 0.22 + stres * 0.08, 55, 125)),
    oksijen: Math.round(arasi(99 - (1 - can) * 9 - duman * 0.03, 82, 99)),
    stres,
    yorgunluk,
    alkol,
    duman,
  };
}
