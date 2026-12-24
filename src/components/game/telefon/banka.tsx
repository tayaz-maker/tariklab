import { KasaKarti } from "@/components/game/estate-card";
import { useDil } from "@/components/game/dil";
import { MARKET_START, portfolioTRY } from "@/game/data";
import { useGame } from "@/game/store";
import type { Player } from "@/game/types";

export default function Banka({ player }: { player: Player }) {
  const { d, para } = useDil();
  const market = useGame((s) => s.market) ?? MARKET_START;
  return (
    <>
      <ul className="cete-cizelge cete-tel-ozet">
        {[
          [d("Cepte", "On you", "Przy sobie"), para(player.cash)],
          [d("Kasada", "In the bank", "W kasie"), para(player.bank)],
          [d("Yatırım", "Investment", "Inwestycje"), para(portfolioTRY(player, market))],
          [d("Rüşvet", "Bribe fund", "Łapówki"), para(player.rusvet)],
        ].map(([k, v]) => (
          <li key={k}>
            <span className="k">{k}</span>
            <span className="v">{v}</span>
          </li>
        ))}
      </ul>
      <KasaKarti player={player} />
    </>
  );
}
