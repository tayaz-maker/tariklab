import { useEffect } from "react";
import { AileHaberi } from "@/components/game/aile-haberi";
import { Portre } from "@/components/game/cizim/portre";
import { Kart } from "@/components/game/deste";
import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { BAGLANTI_MAP, type BaglantiId } from "@/game/baglantilar";
import { PL_CONTRACTS, PL_JOBS } from "@/game/cete-pl";
import { yerel } from "@/game/ulke";
import { ALL_MISSIONS, CONTRACT_MAP } from "@/game/data";
import { useGame } from "@/game/store";
import type { Player } from "@/game/types";
import { mesajlari, okundu } from "./mesaj-durumu";

export default function Mesajlar({
  player,
  ise,
  klinige,
}: {
  player: Player;
  /** Opens the job a message is about. */
  ise: (id: string) => void;
  klinige: () => void;
}) {
  const { d, t, pl, en, para, phrase, dakika } = useDil();
  const dil = pl ? 2 : en ? 1 : 0;
  const rivals = useGame((s) => s.rivals);
  const liste = mesajlari(player, rivals);
  const ids = liste.map((m) => m.id).join();
  useEffect(() => okundu(ids ? ids.split(",") : []), [ids]);
  const contract = player.contractId ? CONTRACT_MAP[player.contractId] : null;

  if (!liste.length)
    return (
      <p className="cete-tel-soz">
        {d("Yeni mesaj yok. Sokak susuyor.", "No new messages. The street is quiet.", "Brak nowych wiadomości. Ulica milczy.")}
      </p>
    );
  return (
    <>
      {liste.map((m) => {
        if (m.tur === "aile") return <AileHaberi key={m.id} player={player} />;
        if (m.tur === "baglanti") {
          const k = BAGLANTI_MAP[player.baglantiArayan as BaglantiId];
          if (!k) return null;
          return (
            <Kart key={m.id} id={`mesaj-tanidik-${k.id}`} tur="kisi">
              <div className="cete-kisi">
                <span className="cete-foto yuz">
                  <Portre kim={k.ad} renk="#e8c98a" />
                </span>
                <div>
                  <h3 lang="tr">{k.ad}</h3>
                  <p className="kucuk soluk">{k.rol[dil]}</p>
                </div>
              </div>
              <p className="cete-tel-balon">{k.ara[dil]}</p>
              <p className="kucuk soluk">
                {d("Rehber › Tanıdıklar", "Contacts › People", "Kontakty › Znajomi")} · {k.yer[dil]} ·{" "}
                {String(k.saat[0]).padStart(2, "0")}:00–{String(k.saat[1]).padStart(2, "0")}:00
              </p>
            </Kart>
          );
        }
        if (m.tur === "durum")
          return (
            <Kart
              key={m.id}
              id="mesaj-durum"
              tur="kisi"
              ayak={
                <Dugme tur="cizgi" onClick={klinige}>
                  {d("Klinik sekmesine git", "Go to the clinic tab", "Przejdź do zakładki Klinika")}
                </Dugme>
              }
            >
              <div className="cete-kisi">
                <span className="cete-foto yuz">
                  <Portre kim={player.durum === "nezaret" ? "amir" : "doktor"} renk="#5b86ff" />
                </span>
                <div>
                  <h3>
                    {player.durum === "nezaret"
                      ? d("Nezarethane", "Holding cell", "Areszt")
                      : d("Gizli klinik", "Underground clinic", "Podziemna klinika")}
                  </h3>
                  <p className="kucuk">
                    {d("Kalan süre", "Time left", "Pozostało")}: <b>{dakika(player.durumTick)}</b>
                  </p>
                </div>
              </div>
            </Kart>
          );
        if (m.tur === "sozlesme" && contract) {
          const is = ALL_MISSIONS.find((x) => x.id === contract.missionId);
          return (
            <Kart
              key={m.id}
              id="mesaj-sozlesme"
              tur="kisi"
              ayak={
                <Dugme onClick={() => ise(contract.missionId)}>
                  {yerel(pl ? PL_JOBS[contract.missionId]?.name ?? phrase(is?.name ?? "") : phrase(is?.name ?? ""), player.neighborhood)}
                </Dugme>
              }
            >
              <div className="cete-kisi">
                <span className="cete-foto yuz">
                  <Portre kim={contract.npc} renk="#f0d9b0" />
                </span>
                <div>
                  <h3 lang="tr">{contract.npc}</h3>
                  <p className="kucuk soluk">{t("cete.jobs.contract", "Sözleşme")}</p>
                </div>
              </div>
              <p className="cete-tel-balon">{yerel(pl ? PL_CONTRACTS[contract.id] ?? phrase(contract.text) : phrase(contract.text), player.neighborhood)}</p>
              <p className="kucuk soluk">
                {t("cete.jobs.bonusDeadline", "İcraatı bitir, +{bonus} bonus. Yarın biter.", { bonus: para(contract.bonus) })}
              </p>
            </Kart>
          );
        }
        if (m.rakip)
          return (
            <Kart key={m.id} id={`mesaj-${m.rakip.id}`} tur="kisi">
              <div className="cete-kisi">
                <span className="cete-foto yuz">
                  <Portre kim={m.rakip.name} renk="#ff7565" />
                </span>
                <div>
                  <h3 lang="tr">{m.rakip.name}</h3>
                  <p className="cete-tel-balon">
                    {d("Hesap kapanmadı. Bekle beni.", "We are not even. Wait for me.", "Nie jesteśmy kwita. Czekaj na mnie.")}
                  </p>
                  <p className="kucuk">
                    {d("İntikam", "Revenge in", "Zemsta za")} {dakika(m.rakip.revengeTicks)}
                  </p>
                </div>
              </div>
            </Kart>
          );
        return null;
      })}
    </>
  );
}
