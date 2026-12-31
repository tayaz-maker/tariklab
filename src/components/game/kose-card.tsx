import { Cizim } from "@/components/game/cizim/esya";
import { Kart } from "@/components/game/deste";
import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { useSahne } from "@/components/game/sahne/baglam";
import { KOSE_TIERS, koseDaysLeft, koseUpgradeCost, koseWeekly } from "@/game/data";
import { useGame } from "@/game/store";
import type { Player } from "@/game/types";
import { PL_CORNERS } from "@/game/cete-pl";

/** The dealer's corner: a thing of the street. */
export function KoseCard({ player }: { player: Player }) {
  const { d, pl, para, phrase } = useDil();
  const { boya } = useSahne();
  const fundKose = useGame((s) => s.fundKose);
  const t = player.kose ? KOSE_TIERS[player.kose - 1] : null;
  const next = player.kose < 3 ? KOSE_TIERS[player.kose] : null;
  const cost = koseUpgradeCost(player);
  const week = koseWeekly(player);
  return (
    <Kart
      id="kose"
      tur="genis"
      ayak={
        next ? (
          <Dugme disabled={player.cash < cost} onClick={fundKose}>
            {player.kose ? d("Büyüt", "Expand", "Rozbuduj") : d("Köşe aç", "Open corner", "Otwórz punkt")} ·{" "}
            {para(cost)}
          </Dugme>
        ) : null
      }
    >
      <span className="cete-foto mekan alcak">
        <Cizim tur="an" id="kose" renk={player.kose ? boya.hex : "#c3cad6"} />
      </span>
      <h2>{d("Torbacı köşesi", "Dealer's corner", "Punkt dilerski")}</h2>
      <p className="kucuk">
        {d(
          "Kirli işletme. Gelir haftalık işler, nakit gelir. Gasp edilmez ama baskında haftalık yanar. Yokuşlu, dar sokaklı semtlerde +20%.",
          "A dirty business. Income lands weekly, in cash. Can't be robbed but burns down weekly during a raid. +20% in the steep, narrow districts.",
          "Brudny interes. Dochód przychodzi co tydzień w gotówce. Nie można go zrabować, ale podczas nalotu tygodniowy przychód przepada. W stromych, ciasnych dzielnicach +20%.",
        )}
      </p>
      <p>
        <b>
          {t
            ? `${pl ? PL_CORNERS[t.lvl]?.name ?? t.name : phrase(t.name)} · ${d("haftalık", "weekly", "tygodniowo")} ${para(week)} · ${koseDaysLeft(player)} ${d("gün kaldı", "days left", "dni do wypłaty")}`
            : d("Köşe boş. Para gömünce döner.", "Corner is empty. Fund it to open it.", "Punkt jest pusty. Zainwestuj, aby go otworzyć.")}
        </b>
      </p>
      <p className="kucuk">
        {next
          ? pl ? PL_CORNERS[next.lvl]?.desc ?? next.desc : phrase(next.desc)
          : d("Semt hattı sende.", "You own the whole turf line.", "Kontrolujesz całą sieć w rejonie.")}
      </p>
    </Kart>
  );
}
