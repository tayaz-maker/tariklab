/**
 * While the car is still on its way the top of the screen keeps what it said before the job. The game itself
 * has already decided and saved; this only holds the picture back for the blink the drive takes.
 */
import { useSyncExternalStore } from "react";
import { useGame } from "@/game/store";
import type { LogEntry, Player } from "@/game/types";

interface Eski {
  player: Player;
  sonLog: string | undefined;
}

let eski: Eski | null = null;
/** The ledger may keep quiet a moment longer: first the sum over the city, then the story. */
let eskiDefter: Eski | null = null;
let kapat = 0;
let defterAc = 0;
const dinleyen = new Set<() => void>();
const haber = () => dinleyen.forEach((f) => f());

export function perdeKapat(player: Player, logs: readonly LogEntry[], enCok: number) {
  window.clearTimeout(kapat);
  window.clearTimeout(defterAc);
  eski = eskiDefter = { player, sonLog: logs[0]?.id };
  // whatever happens to the picture, the truth is never late by more than this
  kapat = window.setTimeout(() => perdeAc(), enCok);
  haber();
}

export function perdeAc(defterSonra = 0) {
  window.clearTimeout(kapat);
  if (!eski) return;
  eski = null;
  window.clearTimeout(defterAc);
  const ac = () => {
    eskiDefter = null;
    haber();
  };
  if (defterSonra) defterAc = window.setTimeout(ac, defterSonra);
  else eskiDefter = null;
  haber();
}

const usePerde = (oku: () => Eski | null) =>
  useSyncExternalStore(
    (f) => {
      dinleyen.add(f);
      return () => dinleyen.delete(f);
    },
    oku,
    () => null,
  );

/** The player as the top bar should show them right now. */
export function useGorunen(player: Player): Player {
  const e = usePerde(() => eski);
  return e && e.player.name === player.name ? { ...player, cash: e.player.cash, xp: e.player.xp, level: e.player.level, energy: e.player.energy, health: e.player.health, isi: e.player.isi, stamina: e.player.stamina } : player;
}

/** The ledger without the line that is still being driven to. */
export function useGorunenDefter(): LogEntry[] {
  const logs = useGame((s) => s.logs);
  const e = usePerde(() => eskiDefter);
  if (!e) return logs;
  // a new file has no line yet: everything written since is still on its way
  const i = e.sonLog === undefined ? logs.length : logs.findIndex((l) => l.id === e.sonLog);
  return i > 0 ? logs.slice(i) : logs;
}
