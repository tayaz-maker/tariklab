import { useRef, useState, type CSSProperties } from "react";
import { Cizim } from "@/components/game/cizim/esya";
import { Deste, Grup, Kart } from "@/components/game/deste";
import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { Haritaya, useSahne } from "@/components/game/sahne/baglam";
import { sahne, type Yer } from "@/components/game/sahne/sahne";
import { Igne } from "@/components/game/sahne/sehir-katmani";
import {
  ASSETS,
  ESTATES,
  ESTATE_MAP,
  KOSE_TIERS,
  MARKET_START,
  TICK_MINUTES,
  estateIncomeHourly,
  estateLevel,
  estatePaybackHours,
  holdingOf,
  koseDaysLeft,
  koseUpgradeCost,
  koseWeekly,
  portfolioTRY,
  turfHaraçHourly,
  upgradeCost,
} from "@/game/data";
import { useGame } from "@/game/store";
import type { Estate, InvestId, Player } from "@/game/types";
import { PL_ASSETS, PL_CORNERS, PL_ESTATES } from "@/game/cete-pl";

/** Two of them stand in the player's own street; the island is beyond the map. */
const adres = (id: string, player: Player): Yer | null =>
  id === "r204" ? null : id === "r105" || id === "r101" ? player.neighborhood : (id as Yer);
const YANINDA: Record<string, [number, number]> = { r105: [-7, 5], r101: [8, 4], kose: [0, -8] };

export function EstatePanel({ player }: { player: Player }) {
  const { d, pl, para, phrase } = useDil();
  const { boya } = useSahne();
  const market = useGame((s) => s.market) ?? MARKET_START;
  const [odak, setOdak] = useState("");
  const komut = useRef<((kart: string) => void) | null>(null);
  const owned = ESTATES.filter((e) => player.properties.includes(e.id));
  const hourly =
    owned.reduce((a, e) => a + estateIncomeHourly(player, e), 0) +
    turfHaraçHourly(player);
  const port = portfolioTRY(player, market);
  const isyeri = ESTATES.filter((e) => e.kind !== "konut");
  const konut = ESTATES.filter((e) => e.kind === "konut");

  return (
    <>
      <Deste
        ad="emlak"
        basliklar={[
          { id: "kasa", ad: d("Kasa", "Bank", "Kasa") },
          { id: "yatirim", ad: d("Yatırım", "Investment", "Inwestycje") },
          { id: "kose", ad: d("Torbacı köşesi", "Dealer's corner", "Punkt dilerski") },
          { id: "is", ad: d("İş yeri", "Business", "Lokale") },
          { id: "konut", ad: d("Konut", "Home", "Mieszkania") },
        ]}
        komut={komut}
        onOdak={(kart, g) => {
          setOdak(kart);
          const yer = ESTATE_MAP[kart] ? adres(kart, player) : g === "kose" ? player.neighborhood : null;
          sahne.bak(yer ? { yer, yakin: 90 } : "sehir");
        }}
      >
        <Grup id="kasa" ad={d("Kasa", "Bank", "Kasa")} gizli={false}>
          <KasaKarti player={player} />
        </Grup>

        <Grup id="yatirim" ad={d("Yatırım", "Investment", "Inwestycje")} gizli={false}>
          <Kart id="kapak-yatirim" kapak>
            <h2>{d("Yatırım", "Investment", "Inwestycje")}</h2>
            <p>
              {d(
                "Altın, dolar, USDT. Fiyat saatle yürür. Portföy",
                "Gold, dollar, USDT. Price moves hourly. Portfolio",
                "Złoto, dolar, USDT. Ceny zmieniają się co godzinę. Portfel:",
              )}{" "}
              <b>{para(port)}</b>
              {d(" — gasp edilmez.", " — cannot be robbed.", " — nie można go zrabować.")}
            </p>
          </Kart>
          {ASSETS.map((a) => (
            <AssetCard key={a.id} id={a.id} player={player} />
          ))}
        </Grup>

        <Grup id="kose" ad={d("Torbacı köşesi", "Dealer's corner", "Punkt dilerski")} gizli={false}>
          <KoseCard player={player} />
        </Grup>

        <Grup id="is" ad={d("İş yeri", "Business", "Lokale")} gizli={false}>
          <Kart id="kapak-is" kapak style={{ "--en": "13rem" } as CSSProperties}>
            <h2>{d("İş yeri", "Business", "Lokale")}</h2>
            <p>
              {d(
                `Mekanı alınca her ${TICK_MINUTES} dakikada kira işler — boş oturmak basmaz. İş ~90 saat amorti.${hourly > 0 ? ` Şu an ${para(hourly)} / saat (haraç dahil).` : ""}`,
                `Once you own the place, rent lands every ${TICK_MINUTES} minutes — sitting empty pays nothing. Business pays back in ~90 hours.${hourly > 0 ? ` Currently ${para(hourly)} / hour (haraç included).` : ""}`,
                `Po zakupie lokalu czynsz wpływa co ${TICK_MINUTES} minut. Bez lokalu nie ma dochodu. Zwrot z biznesu trwa około 90 godzin.${hourly > 0 ? ` Obecnie ${para(hourly)} / godz. (z haraczem).` : ""}`,
              )}
            </p>
          </Kart>
          {isyeri.map((e) => (
            <EstateCard key={e.id} e={e} player={player} />
          ))}
        </Grup>

        <Grup id="konut" ad={d("Konut", "Home", "Mieszkania")} gizli={false}>
          <Kart id="kapak-konut" kapak style={{ "--en": "13rem" } as CSSProperties}>
            <h2>{d("Konut", "Home", "Mieszkania")}</h2>
            <p>
              {d(
                "Ev, yalı, ada. Kira ince (~500 saat amorti), itibar basar. Villadan yalı, yalıdan ada pahalı.",
                "House, waterfront villa, island. Rent is thin (~500 hour payback) but boosts reputation. Villa < waterfront < island in cost.",
                "Dom, willa nad wodą, wyspa. Czynsz jest niski (zwrot po około 500 godzinach), ale rośnie reputacja. Willa nad wodą kosztuje więcej niż dom, a wyspa więcej niż willa.",
              )}
            </p>
          </Kart>
          {konut.map((e) => (
            <EstateCard key={e.id} e={e} player={player} />
          ))}
        </Grup>
      </Deste>

      <Haritaya>
        {ESTATES.map((e) => {
          const yer = adres(e.id, player);
          if (!yer) return null;
          const [dx, dz] = YANINDA[e.id] ?? [0, 0];
          const mine = player.properties.includes(e.id);
          return (
            <Igne key={e.id} id={`mekan:${e.id}`} yer={yer} dx={dx} dz={dz} one={odak === e.id}>
              <button
                type="button"
                className="cete-bina"
                data-benim={mine}
                aria-pressed={odak === e.id}
                aria-label={pl ? PL_ESTATES[e.id]?.name ?? e.name : phrase(e.name)}
                onClick={() => komut.current?.(e.id)}
              >
                <Cizim tur="mekan" id={e.id} renk={boya.hex} />
              </button>
            </Igne>
          );
        })}
        {player.kose ? (
          <Igne id="mekan:kose" yer={player.neighborhood} dx={YANINDA.kose![0]} dz={YANINDA.kose![1]} one={odak === "kose"}>
            <button
              type="button"
              className="cete-bina"
              data-benim
              aria-pressed={odak === "kose"}
              aria-label={d("Torbacı köşesi", "Dealer's corner", "Punkt dilerski")}
              onClick={() => komut.current?.("kose")}
            >
              <Cizim tur="an" id="kose" renk={boya.hex} />
            </button>
          </Igne>
        ) : null}
      </Haritaya>
    </>
  );
}

function KasaKarti({ player }: { player: Player }) {
  const { d, para } = useDil();
  const { boya } = useSahne();
  const bankMove = useGame((s) => s.bankMove);
  const writeSenet = useGame((s) => s.writeSenet);
  const rivals = useGame((s) => s.rivals);
  const [bankAmt, setBankAmt] = useState("2000");
  const bankNum = Math.round(Number(bankAmt));
  const bankBad = !Number.isFinite(bankNum) || bankNum <= 0;
  const senet = player.senet;
  return (
    <Kart id="kasa" tur="genis">
      <div className="cete-kisi">
        <span className="cete-foto esya kare">
          <Cizim tur="an" id="kasa" renk={boya.hex} />
        </span>
        <div>
          <h2>{d("Kasa", "Bank", "Kasa")}</h2>
          <p>
            <span className="fiyat">{para(player.bank)}</span> {d("içeride.", "inside.", "w kasie.")}
          </p>
        </div>
      </div>
      <p className="aciklama">
        {d(
          "Cebindeki nakit gasp edilir. Kasa faizler — küçük para da birikir, sokak göremez.",
          "Cash on hand can be robbed. The bank earns interest — small money adds up and the street can't touch it.",
          "Gotówkę przy sobie można stracić podczas napadu. Pieniądze w kasie są bezpieczne i przynoszą odsetki.",
        )}
      </p>
      <div className="cete-satir">
        <input
          className="cete-girdi"
          aria-label={d("Yatırılacak veya çekilecek tutar", "Amount to deposit or withdraw", "Kwota wpłaty lub wypłaty")}
          type="number"
          inputMode="numeric"
          min={100}
          step={100}
          value={bankAmt}
          onChange={(e) => setBankAmt(e.target.value)}
        />
        <Dugme onClick={() => bankMove(bankNum, "in")} disabled={bankBad || player.cash < bankNum}>
          {d("Yatır", "Deposit", "Wpłać")}
        </Dugme>
        <Dugme tur="cizgi" onClick={() => bankMove(bankNum, "out")} disabled={bankBad || player.bank < bankNum}>
          {d("Çek", "Withdraw", "Wypłać")}
        </Dugme>
      </div>
      {senet ? (
        <p className="uyari">
          {d("Senet", "Note", "Weksel")}:{" "}
          {senet.kind === "borc" ? d("borç", "debt", "dług") : d("alacak", "credit", "należność")} ·{" "}
          <span lang="tr">{senet.name}</span> · {para(senet.amount)} · {d("gün", "day", "dzień")} {senet.dueGun}
        </p>
      ) : (
        <div className="cete-dugmeler">
          <Dugme tur="cizgi" onClick={() => writeSenet("borc")}>
            {d("Tefeciden çek", "Borrow from the loan shark", "Pożycz od lichwiarza")}
          </Dugme>
          <Dugme
            tur="cizgi"
            onClick={() => writeSenet("alacak", rivals[0]?.id)}
            disabled={player.cash < 1500}
          >
            {d(
              `${rivals[0]?.name ?? "Rakibe"} senet yaz`,
              `Write a note to ${rivals[0]?.name ?? "a rival"}`,
              `Wystaw weksel: ${rivals[0]?.name ?? "rywal"}`,
            )}
          </Dugme>
        </div>
      )}
    </Kart>
  );
}

function AssetCard({ id, player }: { id: InvestId; player: Player }) {
  const { d, pl, para, phrase } = useDil();
  const tradeInvest = useGame((s) => s.tradeInvest);
  const market = useGame((s) => s.market) ?? MARKET_START;
  const def = ASSETS.find((a) => a.id === id)!;
  const price = market[id];
  const have = holdingOf(player, id);
  const worth = have * price;
  return (
    <Kart id={id} tur="mekan">
      <div className="cete-kisi">
        <span className="cete-foto esya kare">
          <Cizim tur="an" id={id} renk="#f0d9b0" />
        </span>
        <div>
          <h3>{pl ? PL_ASSETS[id]?.name ?? def.name : phrase(def.name)}</h3>
          <span className="fiyat">{para(price)}</span>
        </div>
      </div>
      <p className="kucuk">{pl ? PL_ASSETS[id]?.hint ?? def.hint : phrase(def.hint)}</p>
      <p className="kucuk">
        <b>
          {d("Elde", "Holding", "Posiadasz")} {have.toLocaleString(pl ? "pl-PL" : "tr-TR")} {def.unit} · {para(worth)}
        </b>
      </p>
      <div className="cete-dugmeler uclu">
        {def.lots.map((n) => (
          <Dugme
            key={`a${n}`}
            className="is-kucuk"
            disabled={player.cash < Math.round(n * price)}
            onClick={() => tradeInvest(id, "al", n)}
          >
            {d("Al", "Buy", "Kup")} {n}
            {def.unit}
          </Dugme>
        ))}
      </div>
      <div className="cete-dugmeler uclu">
        {def.lots.map((n) => (
          <Dugme
            key={`s${n}`}
            tur="cizgi"
            className="is-kucuk"
            disabled={have < n}
            onClick={() => tradeInvest(id, "sat", n)}
          >
            {d("Sat", "Sell", "Sprzedaj")} {n}
            {def.unit}
          </Dugme>
        ))}
      </div>
    </Kart>
  );
}

function KoseCard({ player }: { player: Player }) {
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
          "Kirli işletme. Gelir haftalık işler, nakit gelir. Gasp edilmez ama baskında haftalık yanar. Tarlabaşı'nda +20%.",
          "A dirty business. Income lands weekly, in cash. Can't be robbed but burns down weekly during a raid. +20% in Tarlabaşı.",
          "Brudny interes. Dochód przychodzi co tydzień w gotówce. Nie można go zrabować, ale podczas nalotu tygodniowy przychód przepada. W Tarlabaşı +20%.",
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

function EstateCard({ e, player }: { e: Estate; player: Player }) {
  const { d, pl, para, phrase } = useDil();
  const { boya } = useSahne();
  const buyEstate = useGame((s) => s.buyEstate);
  const upgradeEstate = useGame((s) => s.upgradeEstate);
  const mine = player.properties.includes(e.id);
  const lvl = estateLevel(player, e.id);
  const up = mine && lvl < 2 ? upgradeCost(e, lvl) : 0;
  return (
    <Kart
      id={e.id}
      tur="mekan"
      ayak={
        <>
          <Dugme
            tur={mine ? "cizgi" : "boya"}
            secili={mine}
            disabled={mine || player.cash < e.cost}
            onClick={() => buyEstate(e.id)}
          >
            {mine ? d("Senin", "Yours", "Twoje") : d("Satın al", "Buy", "Kup")}
          </Dugme>
          {mine && lvl < 2 ? (
            <Dugme tur="cizgi" disabled={player.cash < up} onClick={() => upgradeEstate(e.id)}>
              {d("Büyüt", "Upgrade", "Rozbuduj")} · {para(up)}
            </Dugme>
          ) : null}
        </>
      }
    >
      <span className="cete-foto mekan">
        <Cizim tur="mekan" id={e.id} renk={boya.hex} />
      </span>
      <h3>
        {pl ? PL_ESTATES[e.id]?.name ?? e.name : phrase(e.name)}
        {mine && lvl > 0 ? (
          <small>
            {" "}
            {d("kademe", "tier", "poziom")} {lvl}
          </small>
        ) : null}
      </h3>
      <span className="fiyat">{para(e.cost)}</span>
      <p className="kucuk">{pl ? PL_ESTATES[e.id]?.desc ?? e.desc : phrase(e.desc)}</p>
      <p className="kucuk">
        <b>
          {d("Saatlik", "Hourly", "Na godzinę")} {para(estateIncomeHourly(player, e))} ·{" "}
          {d("amorti ~", "payback ~", "zwrot po ok. ")}
          {estatePaybackHours(e)} {d("saat", "hours", "godz.")}
          {e.prestige ? ` · ${d("itibar", "reputation", "reputacja")} +${e.prestige}` : ""}
        </b>
      </p>
    </Kart>
  );
}
