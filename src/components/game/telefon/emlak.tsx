import { useEffect, useState } from "react";
import { Cizim } from "@/components/game/cizim/esya";
import { useDil } from "@/components/game/dil";
import { EstateCard, YANINDA, adres } from "@/components/game/estate-card";
import { Haritaya, useSahne } from "@/components/game/sahne/baglam";
import { Igne } from "@/components/game/sahne/sehir-katmani";
import { ESTATES, TICK_MINUTES, estateIncomeHourly, turfHaraçHourly } from "@/game/data";
import type { Player } from "@/game/types";
import { PL_ESTATES } from "@/game/cete-pl";
import { Bolumler, uzaktanBak } from "./parcalar";

/** Places for sale. Where the city can be seen beside the telephone every one of them stands on it. */
export default function Emlak({ player }: { player: Player }) {
  const { d, pl, para, phrase } = useDil();
  const { boya } = useSahne();
  const [bolum, setBolum] = useState<"is" | "konut">("is");
  const [odak, setOdak] = useState("");
  const liste = ESTATES.filter((e) => (e.kind === "konut") === (bolum === "konut"));
  const hourly =
    ESTATES.filter((e) => player.properties.includes(e.id)).reduce((a, e) => a + estateIncomeHourly(player, e), 0) +
    turfHaraçHourly(player);

  useEffect(() => {
    const yer = odak ? adres(odak, player) : null;
    uzaktanBak(yer ? { yer, yakin: 90 } : "sehir");
    // only another place moves the camera, not every tick of the clock
  }, [odak, player.neighborhood]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Bolumler
        secili={bolum}
        sec={(b) => {
          setBolum(b);
          setOdak("");
        }}
        bolumler={[
          { id: "is", ad: d("İş yeri", "Business", "Lokale") },
          { id: "konut", ad: d("Konut", "Home", "Mieszkania") },
        ]}
      />
      <p className="cete-tel-soz">
        {bolum === "is"
          ? d(
              `Mekanı alınca her ${TICK_MINUTES} dakikada kira işler — boş oturmak basmaz. İş ~90 saat amorti.${hourly > 0 ? ` Şu an ${para(hourly)} / saat (haraç dahil).` : ""}`,
              `Once you own the place, rent lands every ${TICK_MINUTES} minutes — sitting empty pays nothing. Business pays back in ~90 hours.${hourly > 0 ? ` Currently ${para(hourly)} / hour (haraç included).` : ""}`,
              `Po zakupie lokalu czynsz wpływa co ${TICK_MINUTES} minut. Bez lokalu nie ma dochodu. Zwrot z biznesu trwa około 90 godzin.${hourly > 0 ? ` Obecnie ${para(hourly)} / godz. (z haraczem).` : ""}`,
            )
          : d(
              "Ev, yalı, ada. Kira ince (~500 saat amorti), itibar basar. Villadan yalı, yalıdan ada pahalı.",
              "House, waterfront villa, island. Rent is thin (~500 hour payback) but boosts reputation. Villa < waterfront < island in cost.",
              "Dom, willa nad wodą, wyspa. Czynsz jest niski (zwrot po około 500 godzinach), ale rośnie reputacja. Willa nad wodą kosztuje więcej niż dom, a wyspa więcej niż willa.",
            )}
      </p>
      {liste.map((e) => (
        <div key={e.id} data-emlak={e.id} onPointerDown={() => setOdak(e.id)} onFocus={() => setOdak(e.id)}>
          <EstateCard e={e} player={player} />
        </div>
      ))}

      <Haritaya>
        {ESTATES.map((e) => {
          const yer = adres(e.id, player);
          if (!yer) return null;
          const [dx, dz] = YANINDA[e.id] ?? [0, 0];
          return (
            <Igne key={e.id} id={`mekan:${e.id}`} yer={yer} dx={dx} dz={dz} one={odak === e.id}>
              <button
                type="button"
                className="cete-bina"
                data-tel
                data-benim={player.properties.includes(e.id)}
                aria-pressed={odak === e.id}
                aria-label={pl ? PL_ESTATES[e.id]?.name ?? e.name : phrase(e.name)}
                onClick={() => {
                  setBolum(e.kind === "konut" ? "konut" : "is");
                  setOdak(e.id);
                  window.setTimeout(() => document.querySelector(`[data-emlak="${e.id}"]`)?.scrollIntoView({ block: "nearest" }), 0);
                }}
              >
                <Cizim tur="mekan" id={e.id} renk={boya.hex} />
              </button>
            </Igne>
          );
        })}
      </Haritaya>
    </>
  );
}
