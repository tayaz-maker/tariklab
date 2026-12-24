/** Cards of money and property. They lie in the telephone (telefon/); the marks on the map are hung there too. */
import { useState } from "react";
import { Cizim } from "@/components/game/cizim/esya";
import { Kart } from "@/components/game/deste";
import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { useSahne } from "@/components/game/sahne/baglam";
import type { Yer } from "@/components/game/sahne/sahne";
import { ASSETS, MARKET_START, estateIncomeHourly, estateLevel, estatePaybackHours, holdingOf, upgradeCost } from "@/game/data";
import { useGame } from "@/game/store";
import type { Estate, InvestId, Player } from "@/game/types";
import { PL_ASSETS, PL_ESTATES } from "@/game/cete-pl";

/** Two of them stand in the player's own street; the island is beyond the map. */
export const adres = (id: string, player: Player): Yer | null =>
  id === "r204" ? null : id === "r105" || id === "r101" ? player.neighborhood : (id as Yer);
export const YANINDA: Record<string, [number, number]> = { r105: [-7, 5], r101: [8, 4], kose: [0, -8] };

export function KasaKarti({ player }: { player: Player }) {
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
      <div className="cete-dugmeler uclu">
        {[1000, 10000].map((n) => (
          <Dugme key={n} tur="cizgi" className="is-kucuk" onClick={() => setBankAmt(String(n))}>
            {para(n)}
          </Dugme>
        ))}
        <Dugme tur="cizgi" className="is-kucuk" disabled={player.cash < 1} onClick={() => setBankAmt(String(player.cash))}>
          {d("Cebin tamamı", "All you carry", "Cała gotówka")}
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

export function AssetCard({ id, player }: { id: InvestId; player: Player }) {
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

export function EstateCard({ e, player }: { e: Estate; player: Player }) {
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
