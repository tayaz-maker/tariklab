import { useState, type CSSProperties } from "react";
import { Cizim } from "@/components/game/cizim/esya";
import { Portre } from "@/components/game/cizim/portre";
import { Deste, Grup, Kart, type DesteBasligi } from "@/components/game/deste";
import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { ResetLink } from "@/components/game/reset-confirm";
import { Haritaya, useSahne } from "@/components/game/sahne/baglam";
import { sahne } from "@/components/game/sahne/sahne";
import { Igne } from "@/components/game/sahne/sehir-katmani";
import { HEALTH_MAX, HOSPITAL_THRESHOLD, JAIL_TICKS } from "@/game/data";
import { useGame } from "@/game/store";
import type { Player } from "@/game/types";

export function ClinicPanel({ player }: { player: Player }) {
  const { d, para, dakika: minutes } = useDil();
  const { boya } = useSahne();
  const treatClinic = useGame((s) => s.treatClinic);
  const depositBribe = useGame((s) => s.depositBribe);
  const skipHour = useGame((s) => s.skipHour);
  const payBribe = useGame((s) => s.payBribe);
  const [kart, setKart] = useState("");
  const [deposit, setDeposit] = useState("2000");
  const fee = Math.round(player.cash * 0.15);
  const depositAmt = Math.floor(Number(deposit));
  const depositBad =
    !Number.isFinite(depositAmt) ||
    depositAmt <= 0 ||
    player.cash < depositAmt;
  // payBribe: önce rüşvet kasasından, kalanı nakitten.
  const bribeCost = 3000 * player.level + 2000;
  const bribeFromCash = Math.max(
    0,
    bribeCost - Math.min(player.rusvet, bribeCost),
  );
  const iceride = player.durum === "nezaret";

  const basliklar: DesteBasligi[] = [
    ...(iceride ? [{ id: "nezaret", ad: d("Nezarethane", "Holding cell", "Areszt") }] : []),
    { id: "klinik", ad: d("Gizli klinik", "Underground clinic", "Podziemna klinika") },
    { id: "rusvet", ad: d("Rüşvet kasası", "Bribe fund", "Fundusz łapówek") },
  ];

  return (
    <>
      <Deste
        // the cell opens the pile when the door shuts, and leaves it when the door opens
        key={iceride ? "icerde" : "disarda"}
        ad={iceride ? "nezaret" : "klinik"}
        basliklar={basliklar}
        onOdak={(k) => {
          setKart(k);
          sahne.bak({ yer: k === "nezaret" ? "nezaret" : "klinik", yakin: 90 });
        }}
      >
        {iceride ? (
          <Grup id="nezaret" ad={d("Nezarethane", "Holding cell", "Areszt")} gizli={false}>
            <Kart
              id="nezaret"
              tur="genis"
              ayak={
                <>
                  <Dugme onClick={skipHour}>{d("1 saat geçir", "Pass 1 hour", "Przewiń godzinę")}</Dugme>
                  <Dugme tur="tehlike" onClick={payBribe} disabled={player.cash < bribeFromCash}>
                    {d("Rüşvet dene", "Try a bribe", "Spróbuj wręczyć łapówkę")}
                  </Dugme>
                </>
              }
            >
              <div className="cete-kisi">
                <span className="cete-foto yuz">
                  <Portre kim="amir" renk="#5b86ff" />
                </span>
                <div>
                  <h2>{d("Nezarethane", "Holding cell", "Areszt")}</h2>
                  <p className="odul">{minutes(player.durumTick)}</p>
                </div>
              </div>
              <p className="aciklama">
                {d(
                  "Saat ilerlesin, ya da zarfı uzat. Duvar izlemenin alemi yok.",
                  "Let the clock run, or try a bribe. Staring at the wall gets you nowhere.",
                  "Poczekaj albo spróbuj wręczyć łapówkę. Wpatrywanie się w ścianę nic nie da.",
                )}
              </p>
            </Kart>
          </Grup>
        ) : null}
        <Grup id="klinik" ad={d("Gizli klinik", "Underground clinic", "Podziemna klinika")} gizli={false}>
          <Kart
            id="klinik"
            tur="genis"
            ayak={
              <Dugme
                disabled={
                  player.durum !== "serbest" ||
                  player.health >= HEALTH_MAX ||
                  (fee > 0 && player.cash < fee)
                }
                onClick={treatClinic}
              >
                {d("Klinikte yat", "Check into the clinic", "Połóż się w klinice")}
                <span className="bedel">
                  · {para(fee)} · {d("40 dk", "40 min", "40 min")}
                </span>
              </Dugme>
            }
          >
            <div className="cete-kisi">
              <span className="cete-foto yuz">
                <Portre kim="doktor" renk={boya.hex} />
              </span>
              <div>
                <h2>{d("Gizli klinik", "Underground clinic", "Podziemna klinika")}</h2>
                <p>
                  <b>
                    {d("Can", "Health", "Zdrowie")} {Math.round(player.health)}/{HEALTH_MAX}
                  </b>
                </p>
                {player.durum === "klinik" ? (
                  <p className="uyari">
                    {d("Müdahale", "Treatment", "Leczenie")}: {minutes(player.durumTick)}
                    {d(" — saati geçir.", " — pass the time.", " — przewiń czas.")}
                  </p>
                ) : null}
              </div>
            </div>
            <p className="aciklama">
              {d(
                `Devlet acili yok. Canın ${HOSPITAL_THRESHOLD}'nin altına düşerse işe gidemezsin. Sıfırlanırsa doktor nakitinin yüzde 15'ini keser ve bir saat yatırırsın.`,
                `No state ER. If your health drops below ${HOSPITAL_THRESHOLD} you can't work. If it hits zero the doctor takes 15% of your cash and you're out for an hour.`,
                `Nie ma tu państwowego SOR-u. Gdy zdrowie spadnie poniżej ${HOSPITAL_THRESHOLD}, nie możesz pracować. Jeśli spadnie do zera, lekarz zabierze 15% twojej gotówki i spędzisz godzinę w klinice.`,
              )}
            </p>
          </Kart>
        </Grup>
        <Grup id="rusvet" ad={d("Rüşvet kasası", "Bribe fund", "Fundusz łapówek")} gizli={false}>
          <Kart id="rusvet" tur="genis">
            <div className="cete-kisi">
              <span className="cete-foto esya kare">
                <Cizim tur="an" id="zarf" renk={boya.hex} />
              </span>
              <div>
                <h2>{d("Rüşvet kasası", "Bribe fund", "Fundusz łapówek")}</h2>
                <span className="fiyat">{para(player.rusvet)}</span>
              </div>
            </div>
            <p className="aciklama">
              {d(
                `Baskında önce burası yanar. Kasa: ${para(player.rusvet)}. Yakalanınca yetmezse nakitinden tamamlanır; yetmezse ${minutes(JAIL_TICKS)} nezarethane.`,
                `Burns first in a raid. Fund: ${para(player.rusvet)}. If caught and it's not enough, cash covers the rest; still short, ${minutes(JAIL_TICKS)} in a holding cell.`,
                `Podczas nalotu środki z funduszu przepadają jako pierwsze. Fundusz: ${para(player.rusvet)}. Jeśli po zatrzymaniu zabraknie pieniędzy, reszta zostanie pobrana z gotówki; jeśli nadal będzie za mało, trafisz do aresztu na ${minutes(JAIL_TICKS)}.`,
              )}
            </p>
            <div className="cete-satir">
              <input
                className="cete-girdi"
                aria-label={d("Rüşvet kasasına ayrılacak tutar", "Bribe fund amount", "Kwota funduszu łapówek")}
                type="number"
                inputMode="numeric"
                min={100}
                step={100}
                value={deposit}
                onChange={(e) => setDeposit(e.target.value)}
              />
              <Dugme onClick={() => depositBribe(depositAmt)} disabled={depositBad}>
                {d("Ayır", "Set aside", "Odłóż")}
              </Dugme>
            </div>
          </Kart>
          <Kart id="kapak-yak" kapak style={{ "--en": "11rem" } as CSSProperties}>
            <ResetLink />
          </Kart>
        </Grup>
      </Deste>
      <Haritaya>
        {iceride ? (
          <Igne id="mekan:nezaret" yer="nezaret" one>
            <span className="cete-bas" style={{ "--ton": "#5b86ff" } as CSSProperties} aria-hidden="true">
              <i>
                <Portre kim="amir" renk="#5b86ff" />
              </i>
            </span>
          </Igne>
        ) : null}
        {iceride && kart === "nezaret" ? null : (
          <Igne id="mekan:klinik" yer="klinik" one>
            <span className="cete-bina" data-benim="true">
              <Cizim tur="an" id="klinik" renk={boya.hex} />
            </span>
          </Igne>
        )}
      </Haritaya>
    </>
  );
}
