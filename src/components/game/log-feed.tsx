import { memo } from "react";
import { useLang, type Lang } from "@/lib/i18n";
import { englishLog } from "@/game/cete-en-log";
import { polishLog } from "@/game/cete-pl-log";
import { formatStamp } from "@/game/clock";
import { useGame } from "@/game/store";
import type { LogEntry } from "@/game/types";
import { yerel } from "@/game/ulke";
import { formatCeteMoney, formatPolishLogMoney } from "@/game/cete-format";

/** Rivals lean on the districts every few minutes; that belongs in the ledger, not over the screen each time. */
export const SIRADAN = / baskı kurdu\./;

/** One line of the ledger in the reader's language. */
export const logYazisi = (l: LogEntry, lang: Lang) =>
  yerel(lang === "pl" ? formatPolishLogMoney(polishLog(l.text)) : lang === "en" ? englishLog(l.text) : l.text, useGame.getState().player?.neighborhood);

export function LogPara({ l }: { l: LogEntry }) {
  const { lang } = useLang();
  if (typeof l.moneyDelta !== "number" || l.moneyDelta === 0) return null;
  return (
    <span className={l.moneyDelta > 0 ? "arti" : "eksi"}>
      {l.moneyDelta > 0 ? "+" : ""}
      {formatCeteMoney(l.moneyDelta, lang)}
    </span>
  );
}

export const LogFeed = memo(function LogFeed({ logs }: { logs: LogEntry[] }) {
  const { lang } = useLang();
  const rows = logs.slice(0, 24);
  if (!rows.length) {
    return (
      <p className="bos">
        {lang === "pl"
          ? "Na ulicy panuje cisza. Pierwsze zlecenie otworzy dziennik."
          : lang === "en"
            ? "The street is quiet so far. The first job opens the ledger."
            : "Sokak henüz sessiz. İlk icraat defteri açar."}
      </p>
    );
  }
  return (
    <ol>
      {rows.map((l, i) => (
        <li key={l.id} aria-live={i === 0 ? "polite" : undefined}>
          <p className="an">
            {kindLabel(l.kind, lang)} · {formatStamp(l.at)}
          </p>
          <p className="yazi">{logYazisi(l, lang)}</p>
          <LogPara l={l} />
        </li>
      ))}
    </ol>
  );
});

export function kindLabel(k: LogEntry["kind"], lang: Lang) {
  if (lang === "en")
    return (
      {
        job: "Job", pvp: "Racon", shop: "Shop", estate: "Property", jail: "Police", clinic: "Clinic", bounty: "List",
        crew: "Crew", bank: "Bank", turf: "District", contract: "Contract", life: "Life", invest: "Investment",
      } as Partial<Record<LogEntry["kind"], string>>
    )[k] ?? "Street";
  if (lang === "pl") return ({ job: "Zlecenie", pvp: "Racon", shop: "Sklep", estate: "Nieruchomości", jail: "Policja", clinic: "Klinika", bounty: "Lista", crew: "Ekipa", bank: "Kasa", turf: "Dzielnica", contract: "Kontrakt", life: "Życie", invest: "Inwestycje", system: "Ulica" } as Partial<Record<LogEntry["kind"], string>>)[k] ?? "Ulica";
  switch (k) {
    case "job":
      return "İcraat";
    case "pvp":
      return "Racon";
    case "shop":
      return "Tezgâh";
    case "estate":
      return "Emlak";
    case "jail":
      return "Emniyet";
    case "clinic":
      return "Klinik";
    case "bounty":
      return "Liste";
    case "crew":
      return "Çete";
    case "bank":
      return "Kasa";
    case "turf":
      return "Semt";
    case "contract":
      return "Sözleşme";
    case "life":
      return "Hayat";
    case "invest":
      return "Yatırım";
    default:
      return "Sokak";
  }
}
