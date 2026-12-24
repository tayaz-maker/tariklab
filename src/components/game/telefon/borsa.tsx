import { AssetCard } from "@/components/game/estate-card";
import { useDil } from "@/components/game/dil";
import { ASSETS, MARKET_START, portfolioTRY } from "@/game/data";
import { useGame } from "@/game/store";
import type { Player } from "@/game/types";

export default function Borsa({ player }: { player: Player }) {
  const { d, para } = useDil();
  const market = useGame((s) => s.market) ?? MARKET_START;
  return (
    <>
      <p className="cete-tel-soz">
        {d(
          "Altın, dolar, USDT. Fiyat saatle yürür. Portföy",
          "Gold, dollar, USDT. Price moves hourly. Portfolio",
          "Złoto, dolar, USDT. Ceny zmieniają się co godzinę. Portfel:",
        )}{" "}
        <b>{para(portfolioTRY(player, market))}</b>
        {d(" — gasp edilmez.", " — cannot be robbed.", " — nie można go zrabować.")}
      </p>
      {ASSETS.map((a) => (
        <AssetCard key={a.id} id={a.id} player={player} />
      ))}
    </>
  );
}
