import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Cizim } from "@/components/game/cizim/esya";
import { Dolgu, Kart } from "@/components/game/deste";
import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { Haritaya, useSahne } from "@/components/game/sahne/baglam";
import { sahne, type Yer } from "@/components/game/sahne/sahne";
import { Igne } from "@/components/game/sahne/sehir-katmani";
import { canAct } from "@/game/clock";
import { HORSE_PRICE, HORSE_TRAIN, RACE_FIELD } from "@/game/data";
import { useGame } from "@/game/store";
import type { Player } from "@/game/types";
import { Bolumler, uzaktanBak } from "./parcalar";

const CHIPS = [250, 1000, 5000, 20000];
const FIS = ["#0f6a45", "#1c4fa8", "#9c2219", "#2a2d35"];
const KIRMIZI = [1, 0.16, 0.14] as const;

/** The tables of the casino and the track, with one row of chips for both. */
export default function Bahis({ player }: { player: Player }) {
  const { d, pl, para } = useDil();
  const { boya, renk } = useSahne();
  const gamble = useGame((s) => s.gamble);
  const betRace = useGame((s) => s.betRace);
  const buyHorse = useGame((s) => s.buyHorse);
  const trainHorse = useGame((s) => s.trainHorse);
  const raceHorse = useGame((s) => s.raceHorse);
  const [bolum, setBolum] = useState<"kumar" | "at">("kumar");
  const [stake, setStake] = useState(1000);
  const [sonuc, setSonuc] = useState<{ n: number; para: number } | null>(null);
  const sil = useRef(0);
  useEffect(() => () => window.clearTimeout(sil.current), []);
  useEffect(() => uzaktanBak(bolum === "kumar" ? { yer: "r104", yakin: 130 } : { yer: "veliefendi", yakin: 140 }), [bolum]);
  const blocked = !canAct(player);
  const chip = Math.min(stake, player.cash);
  // store: bahis 100'ün altındaysa hiçbir masa oynamaz.
  const noBet = blocked || chip < 100 || player.cash < chip;

  /** Plays, then says beside the chips what the table or the track gave. */
  const oyna = (yer: Yer, yap: () => void) => {
    const once = useGame.getState().player?.cash ?? 0;
    yap();
    const fark = (useGame.getState().player?.cash ?? 0) - once;
    if (!fark) return;
    setSonuc({ n: performance.now(), para: fark });
    sahne.dalga(yer, 24, fark > 0 ? renk : KIRMIZI);
    window.clearTimeout(sil.current);
    sil.current = window.setTimeout(() => setSonuc(null), 4000);
  };

  return (
    <>
      <Bolumler
        secili={bolum}
        sec={setBolum}
        bolumler={[
          { id: "kumar", ad: d("Kumarhane", "Casino", "Kasyno") },
          { id: "at", ad: "Veliefendi" },
        ]}
      />
      <div className="cete-tel-masa">
        <p>
          <span className="soluk">{d("Bahis", "Stake", "Stawka")}</span> <b>{para(chip)}</b>
          {sonuc ? (
            <span className="sonuc" data-iyi={sonuc.para > 0} key={sonuc.n}>
              {sonuc.para > 0 ? "+" : ""}
              {para(sonuc.para)}
            </span>
          ) : null}
        </p>
        <div className="cete-fis">
          {CHIPS.map((n, i) => (
            <button
              key={n}
              type="button"
              aria-pressed={stake === n}
              style={{ "--fis": FIS[i] } as CSSProperties}
              onClick={() => setStake(n)}
            >
              {para(n)}
            </button>
          ))}
        </div>
      </div>
      {bolum === "kumar" ? (
        <>
          <p className="cete-tel-soz">
            {d(
              "Rulet, blackjack, slot, kazı kazan. Masa evi biraz yer.",
              "Roulette, blackjack, slots, scratch cards. The house keeps a small edge.",
              "Ruletka, blackjack, automaty i zdrapki. Kasyno ma niewielką przewagę.",
            )}
          </p>
          <CasinoCard
            id="slot"
            title="Slot"
            desc={d(
              "Üç makara. Üç 7 on iki kat.",
              "Three reels. Three sevens pay twelve times the stake.",
              "Trzy bębny. Trzy siódemki dają dwunastokrotność stawki.",
            )}
          >
            <Dugme disabled={noBet} onClick={() => oyna("r104", () => gamble("slot", chip))}>
              {d("Oyna", "Play", "Graj")}
            </Dugme>
          </CasinoCard>
          <CasinoCard
            id="kazi"
            title={d("Kazı kazan", "Scratch card", "Zdrapka")}
            desc={d("Çizgi ya altın ya boş.", "Under the foil it's gold or nothing.", "Pod warstwą jest złoto albo nic.")}
          >
            <Dugme disabled={noBet} onClick={() => oyna("r104", () => gamble("kazi", chip))}>
              {d("Oyna", "Play", "Graj")}
            </Dugme>
          </CasinoCard>
          <CasinoCard
            id="blackjack"
            title="Blackjack"
            desc={d(
              "Bir el, krupiye. 21'e yakın olan alır.",
              "One hand against the dealer. Closest to 21 takes it.",
              "Jedno rozdanie z krupierem. Wygrywa wynik bliższy 21.",
            )}
          >
            <Dugme disabled={noBet} onClick={() => oyna("r104", () => gamble("blackjack", chip))}>
              {d("Oyna", "Play", "Graj")}
            </Dugme>
          </CasinoCard>
          <CasinoCard
            id="rulet"
            title={d("Rulet", "Roulette", "Ruletka")}
            desc={d(
              "Kırmızı / siyah iki kat. Tek sayı otuz beş.",
              "Red or black pays double. A single number pays thirty-five.",
              "Czerwone lub czarne płaci dwa razy stawkę. Jeden numer — trzydzieści pięć razy.",
            )}
          >
            <Dugme
              tur="tehlike"
              disabled={noBet}
              onClick={() => oyna("r104", () => gamble("rulet", chip, "kirmizi"))}
            >
              {d("Kırmızı", "Red", "Czerwone")}
            </Dugme>
            <Dugme
              tur="tehlike"
              className="is-siyah"
              disabled={noBet}
              onClick={() => oyna("r104", () => gamble("rulet", chip, "siyah"))}
            >
              {d("Siyah", "Black", "Czarne")}
            </Dugme>
            <Dugme tur="cizgi" disabled={noBet} onClick={() => oyna("r104", () => gamble("rulet", chip, "sayi"))}>
              {d("Tek sayı", "Single number", "Jeden numer")}
            </Dugme>
          </CasinoCard>
        </>
      ) : (
        <>
          <p className="cete-tel-soz">
            {d(
              "Bahis ya da kendi atın. Form düşer, çalıştırırsın.",
              "Bet, or run your own horse. When its form drops, you train it.",
              "Obstawiaj wyścigi lub kup własnego konia. Gdy jego forma spadnie, możesz go trenować.",
            )}
          </p>
          {RACE_FIELD.map((h, i) => (
            <Kart
              key={h.name}
              id={`at-${i}`}
              tur="dar"
              ayak={
                <Dugme disabled={noBet} onClick={() => oyna("veliefendi", () => betRace(i, chip))}>
                  {d("Bahis", "Bet", "Obstaw")}
                </Dugme>
              }
            >
              <span className="cete-foto esya">
                <Cizim tur="an" id="at" renk={["#f0d9b0", "#8db7ff", "#ff7a66", "#86dd9f"][i]!} />
              </span>
              <h3 lang="tr">{h.name}</h3>
              <span className="fiyat">
                {pl
                  ? h.odds.toLocaleString("pl-PL", { minimumFractionDigits: 1, maximumFractionDigits: 1 })
                  : h.odds.toFixed(1)}
                x
              </span>
            </Kart>
          ))}
          <Kart
            id="kendi-at"
            tur="mekan"
            ayak={
              player.horse ? (
                <>
                  <Dugme
                    className="is-hamle"
                    disabled={blocked || player.cash < HORSE_TRAIN || player.energy < 5}
                    onClick={trainHorse}
                  >
                    {d("Çalıştır", "Train", "Trenuj")} · {para(HORSE_TRAIN)}
                  </Dugme>
                  <Dugme
                    tur="cizgi"
                    disabled={blocked || player.energy < 6}
                    onClick={() => oyna("veliefendi", raceHorse)}
                  >
                    {d("Yarıştır", "Race", "Wystaw w wyścigu")}
                  </Dugme>
                </>
              ) : (
                <Dugme disabled={blocked || player.cash < HORSE_PRICE} onClick={buyHorse}>
                  {d("At al", "Buy a horse", "Kup konia")} · {para(HORSE_PRICE)}
                </Dugme>
              )
            }
          >
            <span className="cete-foto esya">
              <Cizim tur="an" id="at" renk={boya.hex} />
            </span>
            <h3>{d("At sahipliği", "Your own horse", "Własny koń")}</h3>
            {player.horse ? (
              <>
                <p>
                  <b lang="tr">{player.horse.name}</b> · {d("hız", "speed", "prędkość")}{" "}
                  {Math.round(player.horse.speed)} · {d("form", "form", "forma")} {Math.round(player.horse.form)}
                </p>
                <Dolgu oran={player.horse.form / 100} />
              </>
            ) : (
              <p className="kucuk">
                {d(
                  "Bir at al, çalıştır, kupa koş.",
                  "Buy a horse, train it, run for the cup.",
                  "Kup konia, trenuj go i walcz o puchar.",
                )}
              </p>
            )}
          </Kart>
        </>
      )}
      <Haritaya>
        <Igne id="tel:bahis" yer={bolum === "kumar" ? "r104" : "veliefendi"} one>
          <span className="cete-bina" data-tel data-benim="true">
            <Cizim tur="an" id={bolum === "kumar" ? "rulet" : "at"} renk={boya.hex} />
          </span>
        </Igne>
      </Haritaya>
    </>
  );
}

function CasinoCard({
  id,
  title,
  desc,
  children,
}: {
  id: string;
  title: string;
  desc: string;
  children: ReactNode;
}) {
  const { boya } = useSahne();
  return (
    <Kart id={id} tur="dar" ayak={children}>
      <span className="cete-foto esya">
        <Cizim tur="an" id={id} renk={boya.hex} />
      </span>
      <h3>{title}</h3>
      <p className="kucuk">{desc}</p>
    </Kart>
  );
}
