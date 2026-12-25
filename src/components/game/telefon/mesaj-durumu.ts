/** What waits to be read on the telephone. Nothing here is saved: the messages follow from the state of the game. */
import { useEffect, useSyncExternalStore } from "react";
import { useGame } from "@/game/store";
import type { Player, Rival } from "@/game/types";

export interface Mesaj {
  id: string;
  tur: "sozlesme" | "aile" | "durum" | "intikam" | "baglanti";
  rakip?: Rival;
}

export function mesajlari(player: Player, rivals: readonly Rival[]): Mesaj[] {
  return [
    ...(player.durum !== "serbest" ? [{ id: `durum:${player.durum}`, tur: "durum" as const }] : []),
    ...(player.pendingFamily ? [{ id: `aile:${player.pendingFamily.partnerId}`, tur: "aile" as const }] : []),
    ...(player.contractId ? [{ id: `sozlesme:${player.contractId}`, tur: "sozlesme" as const }] : []),
    ...(player.baglantiArayan
      ? [{ id: `baglanti:${player.baglantiArayan}:${player.baglantiGun ?? 0}`, tur: "baglanti" as const }]
      : []),
    ...rivals
      .filter((r) => r.alive && r.revengeTicks > 0)
      .map((r) => ({ id: `intikam:${r.id}`, tur: "intikam" as const, rakip: r })),
  ];
}

let okunan: ReadonlySet<string> = new Set();
const dinleyen = new Set<() => void>();
/** These have been read, and only these. */
export function okundu(ids: readonly string[]) {
  if (ids.length === okunan.size && ids.every((i) => okunan.has(i))) return;
  okunan = new Set(ids);
  dinleyen.forEach((f) => f());
}

export function useOkunmamis(player: Player | null): number {
  const rivals = useGame((s) => s.rivals);
  const o = useSyncExternalStore(
    (f) => {
      dinleyen.add(f);
      return () => dinleyen.delete(f);
    },
    () => okunan,
    () => okunan,
  );
  const ids = player ? mesajlari(player, rivals).map((m) => m.id) : [];
  // what has gone is forgotten here too: when it comes again, it is news
  const kalan = ids.filter((id) => o.has(id));
  const degisti = kalan.length !== o.size;
  const soz = kalan.join();
  useEffect(() => {
    if (degisti) okundu(soz ? soz.split(",") : []);
  }, [degisti, soz]);
  return ids.length - kalan.length;
}
