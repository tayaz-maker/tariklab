import type { CSSProperties } from "react";
import { Cizim } from "@/components/game/cizim/esya";
import { Deste, Grup, Kart } from "@/components/game/deste";
import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { useSahne } from "@/components/game/sahne/baglam";
import { sahne } from "@/components/game/sahne/sahne";
import { ARMOR, LUXURY, SELL_RATE, VEHICLES, WEAPONS } from "@/game/data";
import { useGame } from "@/game/store";
import type { ItemKind, Player, ShopItem } from "@/game/types";
import { PL_ITEMS } from "@/game/cete-pl";

const RAFLAR: { id: ItemKind; ad: [string, string, string]; items: ShopItem[] }[] = [
  { id: "weapon", ad: ["Silah", "Weapon", "Broń"], items: WEAPONS },
  { id: "armor", ad: ["Üst baş", "Armor", "Pancerz"], items: ARMOR },
  { id: "vehicle", ad: ["Araç", "Vehicle", "Pojazdy"], items: VEHICLES },
  { id: "luxury", ad: ["Lüks", "Luxury", "Luksus"], items: LUXURY },
];

export function ShopPanel({ player }: { player: Player }) {
  const { d } = useDil();
  return (
    <Deste
      ad="tezgah"
      ilk={WEAPONS[0]?.id}
      basliklar={RAFLAR.map((r) => ({ id: r.id, ad: d(...r.ad) }))}
      onOdak={() => sahne.bak({ semt: player.neighborhood })}
    >
      {RAFLAR.map((r, i) => (
        <Grup key={r.id} id={r.id} ad={d(...r.ad)}>
          {i === 0 ? (
            <Kart id="kapak-tezgah" kapak style={{ "--en": "9rem" } as CSSProperties}>
              <p>
                {d(
                  "Güncel sokak. Al, kuşan, sıkışınca yüzde 55'ine elden çıkar.",
                  "Current street prices. Buy, equip, or sell at 55% when cash is tight.",
                  "Aktualne ceny uliczne. Kupuj i zakładaj sprzęt, a gdy zabraknie gotówki, sprzedaj go za 55% ceny.",
                )}
              </p>
            </Kart>
          ) : null}
          {r.items.map((item) => (
            <Esya key={item.id} item={item} player={player} />
          ))}
        </Grup>
      ))}
    </Deste>
  );
}

function Esya({ item, player }: { item: ShopItem; player: Player }) {
  const { d, pl, phrase, para } = useDil();
  const { boya } = useSahne();
  const buyItem = useGame((s) => s.buyItem);
  const sellItem = useGame((s) => s.sellItem);
  const equipItem = useGame((s) => s.equipItem);
  const owned = player.inventory.includes(item.id);
  const isOn = [player.equippedWeapon, player.equippedArmor, player.equippedVehicle].includes(item.id);
  const canEquip = item.kind !== "luxury";
  const refund = Math.round(item.price * SELL_RATE);
  return (
    <Kart
      id={item.id}
      ayak={
        owned ? (
          <>
            {canEquip ? (
              <Dugme
                tur={isOn ? "cizgi" : "boya"}
                secili={isOn}
                disabled={isOn}
                onClick={() => equipItem(item.id)}
              >
                {isOn ? d("Kuşanıldı", "Equipped", "Założone") : d("Kuşan", "Equip", "Załóż")}
              </Dugme>
            ) : null}
            {item.price > 0 ? (
              <Dugme tur="cizgi" onClick={() => sellItem(item.id)}>
                {d("Sat", "Sell", "Sprzedaj")} · {para(refund)}
              </Dugme>
            ) : null}
          </>
        ) : (
          <Dugme disabled={player.cash < item.price} onClick={() => buyItem(item.id)}>
            {d("Al", "Buy", "Kup")}
          </Dugme>
        )
      }
    >
      <span className="cete-foto esya">
        <Cizim tur="esya" id={item.id} renk={owned ? boya.hex : "#c3cad6"} />
      </span>
      <h3>{pl ? PL_ITEMS[item.id]?.name ?? phrase(item.name) : phrase(item.name)}</h3>
      <div className="cete-bas-satir">
        <span className="fiyat">
          {item.price === 0 ? d("Emanet", "Given", "Pożyczone") : para(item.price)}
        </span>
        {owned && !canEquip ? (
          <span className="cete-damgali" style={{ "--ton": "#82e5a8" } as CSSProperties}>
            {d("senin", "yours", "twoje")}
          </span>
        ) : null}
      </div>
      <p className="kucuk">{pl ? PL_ITEMS[item.id]?.desc ?? phrase(item.desc) : phrase(item.desc)}</p>
      <p className="kucuk">
        <b>
          {item.kind === "luxury"
            ? `${d("İtibar", "Reputation", "Reputacja")} +${item.itibarBonus ?? 0}`
            : `${d("Saldırı", "Attack", "Atak")} +${item.attackBonus} · ${d("savunma", "defense", "obrona")} +${item.defenseBonus}`}
        </b>
      </p>
    </Kart>
  );
}
