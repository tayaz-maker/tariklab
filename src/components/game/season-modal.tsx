import { useEffect, useRef } from "react";
import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { useGame } from "@/game/store";

export function SeasonModal() {
  const { d, para } = useDil();
  const player = useGame((s) => s.player);
  const ack = useGame((s) => s.ackSeason);
  const c = player?.pendingSeasonCeremony;
  const dugme = useRef<HTMLButtonElement>(null);
  const var_ = Boolean(c);
  useEffect(() => {
    if (var_) dugme.current?.focus({ preventScroll: true });
  }, [var_]);
  if (!c) return null;
  return (
    <div className="cete-sezon" role="dialog" aria-modal="true" aria-labelledby="cete-sezon-adi">
      <div className="cete-yafta">
        <p>{d("Sezon", "Season", "Sezon")}</p>
        <h1 id="cete-sezon-adi">{d("Sezon kapandı", "The season is over", "Sezon zakończony")}</h1>
        <p className="buyuk">{c.score}</p>
        <p>
          {d(
            `Skor ${c.score}. Unvan: ${c.title}.`,
            `Score ${c.score}. Title: ${c.title === "İstanbul'un babası" ? "Father of Istanbul" : c.title === "Sezon bitti" ? "Season over" : c.title}.`,
            `Wynik ${c.score}. Tytuł: ${c.title === "İstanbul'un babası" ? "Ojciec Stambułu" : c.title === "Sezon bitti" ? "Koniec sezonu" : c.title}.`,
          )}
        </p>
        <p>
          <b>Bonus {para(c.bonus)}</b>
        </p>
        <Dugme ref={dugme} onClick={ack}>
          {d("Yeni sezon", "New season", "Nowy sezon")}
        </Dugme>
      </div>
    </div>
  );
}
