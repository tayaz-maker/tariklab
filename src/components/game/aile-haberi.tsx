import { Portre } from "@/components/game/cizim/portre";
import { Kart } from "@/components/game/deste";
import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { useSahne } from "@/components/game/sahne/baglam";
import { canAct } from "@/game/clock";
import { useGame } from "@/game/store";
import type { Player } from "@/game/types";

/** News of a child, and the three answers to it. Stands in the life screen and among the messages. */
export function AileHaberi({ player }: { player: Player }) {
  const { d } = useDil();
  const { boya } = useSahne();
  const resolveFamily = useGame((s) => s.resolveFamily);
  const blocked = !canAct(player);
  if (!player.pendingFamily) return null;
  return (
    <Kart
      id="aile-haberi"
      tur="genis"
      ayak={
        <>
          <Dugme
            className="is-hamle"
            disabled={blocked || (!player.married && player.cash < 18000)}
            onClick={() => resolveFamily("evlen")}
          >
            {d("Karısıyla evlen", "Marry the mother", "Poślub matkę dziecka")}
          </Dugme>
          <Dugme tur="cizgi" disabled={blocked} onClick={() => resolveFamily("ustlen")}>
            {d("Gizle, masrafı üstlen", "Hide it, cover the costs", "Ukryj sprawę, pokryj koszty")}
          </Dugme>
          <Dugme tur="cizgi" disabled={blocked} onClick={() => resolveFamily("reddet")}>
            {d("Yoktun, duymadın", "You weren't there, you heard nothing", "Zaprzecz wszystkiemu")}
          </Dugme>
        </>
      }
    >
      <div className="cete-kisi">
        <span className="cete-foto yuz">
          <Portre kim={player.pendingFamily.partnerId} renk={boya.hex} />
        </span>
        <div>
          <h3>{d("Çocuk haberi", "News of a child", "Wiadomość o dziecku")}</h3>
          <p className="kucuk">
            {d(
              `${player.pendingFamily.name} kapıda. Mahalle kulağı ince. Karar senin — racon ve itibar buna göre döner.`,
              `${player.pendingFamily.name} is at the door. The neighbourhood has sharp ears. It's your call — racon and reputation will follow.`,
              `${player.pendingFamily.name} stoi w drzwiach. W dzielnicy szybko rozchodzą się plotki. Decyzja należy do ciebie — wpłynie na racon i reputację.`,
            )}
          </p>
        </div>
      </div>
    </Kart>
  );
}
