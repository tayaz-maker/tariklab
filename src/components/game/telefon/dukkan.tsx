import { useState } from "react";
import { Esya } from "@/components/game/esya-card";
import { useDil } from "@/components/game/dil";
import { ARMOR, LUXURY, VEHICLES, WEAPONS } from "@/game/data";
import type { Player, ShopItem } from "@/game/types";
import { Bolumler } from "./parcalar";

type Raf = "weapon" | "armor" | "luxury";
const RAFLAR: readonly { id: Raf; ad: [string, string, string]; items: ShopItem[] }[] = [
  { id: "weapon", ad: ["Silah", "Weapon", "Broń"], items: WEAPONS },
  { id: "armor", ad: ["Üst baş", "Armor", "Pancerz"], items: ARMOR },
  { id: "luxury", ad: ["Lüks", "Luxury", "Luksus"], items: LUXURY },
];

function Soz() {
  const { d } = useDil();
  return (
    <p className="cete-tel-soz">
      {d(
        "Güncel sokak. Al, kuşan, sıkışınca yüzde 55'ine elden çıkar.",
        "Current street prices. Buy, equip, or sell at 55% when cash is tight.",
        "Aktualne ceny uliczne. Kupuj i zakładaj sprzęt, a gdy zabraknie gotówki, sprzedaj go za 55% ceny.",
      )}
    </p>
  );
}

export function Tezgah({ player }: { player: Player }) {
  const { d } = useDil();
  const [raf, setRaf] = useState<Raf>("weapon");
  return (
    <>
      <Bolumler secili={raf} sec={setRaf} bolumler={RAFLAR.map((r) => ({ id: r.id, ad: d(...r.ad) }))} />
      <Soz />
      {RAFLAR.find((r) => r.id === raf)!.items.map((item) => (
        <Esya key={item.id} item={item} player={player} />
      ))}
    </>
  );
}

export function Oto({ player }: { player: Player }) {
  return (
    <>
      <Soz />
      {VEHICLES.map((item) => (
        <Esya key={item.id} item={item} player={player} />
      ))}
    </>
  );
}
