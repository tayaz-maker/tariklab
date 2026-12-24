import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Cizim } from "@/components/game/cizim/esya";
import { Portre } from "@/components/game/cizim/portre";
import { Deste, Dolgu, Grup, Kart } from "@/components/game/deste";
import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { useSahne } from "@/components/game/sahne/baglam";
import { sahne } from "@/components/game/sahne/sahne";
import { useLang } from "@/lib/i18n";
import {
  CREW_MAP,
  ESTATE_MAP,
  HOOD_IDS,
  ITEM_MAP,
  KOSE_TIERS,
  MARKET_START,
  PARTNER_MAP,
  SEASON_DAYS,
  hoodName,
  ihanetSeviye,
  koseDaysLeft,
  ledger,
  tefeciKrediNotu,
  toplamOrtalik,
} from "@/game/data";
import { energyMax, lakap, staminaMax, xpToNext } from "@/game/formulas";
import {
  fetchLeaderboard,
  type BoardRow,
} from "@/game/leaderboard-server";
import { ACHIEVEMENTS } from "@/game/meta";
import { useGame } from "@/game/store";
import type { NeighborhoodId, Player } from "@/game/types";
import { track } from "@/lib/analytics";
import { PL_CORNERS, PL_CREW_NAMES, PL_ESTATES, PL_ITEMS } from "@/game/cete-pl";

const plAchievements: Record<string, string> = { ilk_milyon: "Pierwszy milion", is_100: "100 zleceń", semt_hepsi: "Cztery dzielnice", sezon_baba: "Ojciec Stambułu", seri_7: "Seria 7 dni" };

const enAchievements: Record<string, string> = { ilk_milyon: "First million", is_100: "100 jobs", semt_hepsi: "Four districts", sezon_baba: "Father of Istanbul", seri_7: "7-day streak" };

const HOOD: Record<NeighborhoodId, string> = {
  eyup: "Eyüp",
  tarlabasi: "Tarlabaşı",
  kadikoy: "Kadıköy",
  sultangazi: "Sultangazi",
};

const LOCAL_BOARD: BoardRow[] = [
  { name: "Piranha Orhan", score: 420, hood: "eyup" },
  { name: "Haydar Usta", score: 310, hood: "kadikoy" },
  { name: "Cemile Ablası", score: 240, hood: "tarlabasi" },
  { name: "Sultan Gazi", score: 180, hood: "sultangazi" },
  { name: "Kambur Rıza", score: 90, hood: "eyup" },
];

let boardCache: BoardRow[] | null = null;
let boardInflight: Promise<BoardRow[]> | null = null;

function loadBoard() {
  if (boardCache) return Promise.resolve(boardCache);
  if (boardInflight) return boardInflight;
  boardInflight = fetchLeaderboard()
    .then((rows) => {
      boardCache = rows.length ? rows : LOCAL_BOARD;
      return boardCache;
    })
    .catch(() => {
      boardCache = LOCAL_BOARD;
      return boardCache;
    })
    .finally(() => {
      boardInflight = null;
    });
  return boardInflight;
}

export function MePanel({ player }: { player: Player }) {
  const { d, pl, t, para, phrase } = useDil();
  const { boya } = useSahne();
  const itemName = (id: string) => pl ? PL_ITEMS[id]?.name ?? ITEM_MAP[id]?.name : phrase(ITEM_MAP[id]?.name ?? "");
  const market = useGame((s) => s.market) ?? MARKET_START;
  const logs = useGame((s) => s.logs);
  const savedAt = useGame((s) => s.savedAt);
  const L = ledger(player, market);
  const eMax = energyMax(player.level, player.neighborhood);
  const sMax = staminaMax(player.level);
  const dayInSeason = Math.min(
    SEASON_DAYS,
    Math.max(1, player.gun - (player.seasonGun || 1) + 1),
  );
  const ustunde = [player.equippedWeapon, player.equippedArmor, player.equippedVehicle];
  const loadout = ustunde.map((id) => (id ? itemName(id) : null)).filter(Boolean) as string[];
  const luxury = player.inventory
    .map((id) => ITEM_MAP[id])
    .filter((i) => i?.kind === "luxury")
    .map((i) => itemName(i.id) ?? i.name);
  const bag = player.inventory
    .map((id) => itemName(id))
    .filter(Boolean) as string[];
  const rels = Object.entries(player.relations ?? {})
    .filter(([, v]) => v > 0)
    .map(([id, v]) => `${PARTNER_MAP[id]?.name ?? id} ${Math.round(v)}`);
  const have = new Set(player.achievements ?? []);
  const [board, setBoard] = useState<BoardRow[]>(LOCAL_BOARD);
  const spark = useMemo(() => sparkFromLogs(logs, player.cash), [logs, player.cash]);

  useEffect(() => {
    let live = true;
    void loadBoard().then((rows) => {
      if (!live) return;
      setBoard(rows);
    });
    track("liderlik_goruldu");
    return () => {
      live = false;
    };
  }, []);

  const rows = useMemo(() => {
    const mine: BoardRow = {
      name: player.name,
      score: Math.round(player.seasonScore),
      hood: player.neighborhood,
    };
    const list = board.some((r) => r.name === player.name)
      ? board.map((r) => (r.name === player.name ? mine : r))
      : [...board, mine];
    return [...list].sort((a, b) => b.score - a.score).slice(0, 20);
  }, [board, player.name, player.seasonScore, player.neighborhood]);

  const rank = rows.findIndex((r) => r.name === player.name) + 1;
  const invite =
    typeof window !== "undefined"
      ? `${window.location.origin}/cete-savaslari?ref=${encodeURIComponent(player.name)}`
      : "";
  const yok = d("yok", "none", "brak");
  const bos = d("boş", "empty", "brak");
  const dk = d("dk", "min", "min");

  const adlar = {
    ben: d("Ben", "Me", "Ja"),
    sira: d("Sıra", "Rank", "Ranking"),
    maddi: d("Maddi", "Wealth", "Majątek"),
    gelir: d("Gelir / gider", "Income / costs", "Dochody i wydatki"),
    manevi: d("Manevi", "Standing", "Stan postaci"),
    sahip: d("Sahiplik", "Belongings", "Posiadane"),
    basari: d("Başarımlar", "Achievements", "Osiągnięcia"),
    davet: d("Davet", "Invite", "Zaproś"),
  };

  return (
    <Deste
      ad="ben"
      basliklar={Object.entries(adlar).map(([id, ad]) => ({ id, ad }))}
      onOdak={() => sahne.bak("sehir")}
    >
      <Grup id="ben" ad={adlar.ben}>
        <Kart id="ben" tur="genis">
          <div className="cete-kisi">
            <span className="cete-foto yuz">
              <Portre kim="" renk={boya.hex} />
            </span>
            <div>
              <h3 lang="tr">{player.name}</h3>
              <p>
                <b>{t(`cete.rank.${lakap(player.level)}`, lakap(player.level))}</b> · {HOOD[player.neighborhood]}
              </p>
              <p className="kucuk">
                {d("Kıdem", "Level", "Poziom")} {player.level} · {player.xp}/{xpToNext(player.level)} XP
              </p>
              <Dolgu oran={player.xp / xpToNext(player.level)} className="semt" />
              <p className="kucuk">
                {d("sezon", "season", "sezon")} {dayInSeason}/{SEASON_DAYS} · {Math.round(player.seasonScore)}{" "}
                {d("skor", "score", "wynik")}
              </p>
            </div>
          </div>
          <ul className="cete-ustunde">
            {ustunde.map((id, i) => (
              <li key={i} className="cete-foto">
                {id ? <Cizim tur="esya" id={id} renk={boya.hex} /> : null}
              </li>
            ))}
          </ul>
          <p>{loadout.join(" · ") || d("Üst boş", "Nothing equipped", "Brak wyposażenia")}</p>
          <p className="kucuk">
            {d("Durum", "Status", "Stan")}:{" "}
            {player.durum === "serbest"
              ? d("serbest", "free", "na wolności")
              : player.durum === "nezaret"
                ? `${d("nezaret", "holding cell", "areszt")} (${player.durumTick * 10} ${dk})`
                : `${d("klinik", "clinic", "klinika")} (${player.durumTick * 10} ${dk})`}{" "}
            · {d("Günlük seri", "Daily streak", "Dzienna seria")} {player.streak || 0}
            {player.streak >= 7
              ? d(" · 7 günlük başarım açık", " · 7-day achievement unlocked", " · osiągnięcie za 7 dni odblokowane")
              : ""}{" "}
            · {d("son kayıt", "last saved", "ostatni zapis")}{" "}
            {savedAt
              ? new Date(savedAt).toLocaleTimeString("tr-TR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : d("yok", "never", "nigdy")}
          </p>
        </Kart>
      </Grup>

      <Grup id="sira" ad={adlar.sira} gizli={false}>
        <Kart id="sira" tur="genis">
          <h2>{adlar.sira}</h2>
          <p className="kucuk">
            {d(
              "Sezon skoru. Birinci unvanı: İstanbul'un babası.",
              "Season score. First place's title: father of Istanbul.",
              "Wynik sezonu. Tytuł za pierwsze miejsce: ojciec Stambułu.",
            )}
            {rank ? ` ${d("Sen:", "You:", "Ty:")} ${rank}.` : ""}
          </p>
          <ol className="cete-siralama">
            {rows.slice(0, 10).map((r, i) => (
              <li key={`${r.name}-${i}`} className={r.name === player.name ? "ben" : undefined}>
                <span>
                  {i + 1}. <span lang="tr">{r.name}</span>
                  {i === 0 ? d(" · İstanbul'un babası", " · father of Istanbul", " · ojciec Stambułu") : ""}
                </span>
                <b>{Math.round(r.score)}</b>
              </li>
            ))}
          </ol>
          <Sparkline points={spark} />
        </Kart>
      </Grup>

      <Grup id="maddi" ad={adlar.maddi} gizli={false}>
        <Kart id="maddi" tur="genis">
          <h2>{adlar.maddi}</h2>
          <ul className="cete-cizelge">
            <Cell k="Nakit" v={para(L.nakit)} />
            <Cell k="Kasa" v={para(L.kasa)} />
            <Cell k="Rüşvet" v={para(L.rusvet)} />
            <Cell k="Altın" v={`${player.altin.toLocaleString(pl ? "pl-PL" : "tr-TR")} g`} />
            <Cell k="Dolar" v={`$${player.usd.toLocaleString(pl ? "pl-PL" : "tr-TR")}`} />
            <Cell k="USDT" v={`${player.usdt.toLocaleString(pl ? "pl-PL" : "tr-TR")} ₮`} />
            <Cell k="Portföy" v={para(L.port)} />
            <Cell k="Emlak değeri" v={para(L.emlakDeger)} />
            <Cell k="Köşe" v={para(L.koseDeger)} />
            <Cell k="Toplam varlık" v={para(L.varlik)} accent />
          </ul>
        </Kart>
      </Grup>

      <Grup id="gelir" ad={adlar.gelir} gizli={false}>
        <Kart id="gelir" tur="genis">
          <h2>{adlar.gelir}</h2>
          <ul className="cete-cizelge">
            <Cell k="Emlak / saat" v={para(L.emlakSaat)} />
            <Cell k="Haraç / saat" v={para(L.haracSaat)} />
            <Cell k="Çete maaşı / saat" v={`−${para(L.ceteSaat)}`} />
            <Cell k="Çocuk / saat" v={`−${para(L.cocukSaat)}`} />
            <Cell k="Net / saat" v={para(L.netSaat)} accent />
            <Cell
              k="Köşe / hafta"
              v={
                player.kose
                  ? `${para(L.koseHafta)} · ${koseDaysLeft(player)} ${d("gün", "days", "dni")}`
                  : yok
              }
            />
            <Cell k="Net / hafta" v={para(L.netHafta)} accent />
          </ul>
          {player.kose ? (
            <p className="kucuk">
              {pl ? PL_CORNERS[player.kose]?.name ?? KOSE_TIERS[player.kose - 1].name : phrase(KOSE_TIERS[player.kose - 1].name)}
              {player.neighborhood === "tarlabasi" ? " · Tarlabaşı +20%" : ""}
            </p>
          ) : null}
        </Kart>
      </Grup>

      <Grup id="manevi" ad={adlar.manevi} gizli={false}>
        <Kart id="manevi" tur="genis">
          <h2>{adlar.manevi}</h2>
          <ul className="cete-cizelge">
            <Cell k="İtibar" v={`${Math.round(player.itibar)}`} />
            <Cell k="Emniyet" v={`${Math.round(player.isi)} / 100`} />
            <Cell k="Sağlık izi" v={player.saglikIzi > 0 ? `${player.saglikIzi * 10} ${dk}` : yok} />
            <Cell k="Tefeci notu" v={`${tefeciKrediNotu(player)}`} />
            <Cell k="Ortalıklık" v={`${toplamOrtalik(player)}`} />
            <Cell
              k="İhanet"
              v={d(
                ihanetSeviye(player),
                { yok: "none", düşük: "low", orta: "medium", yüksek: "high" }[ihanetSeviye(player)],
                { yok: "brak", düşük: "niskie", orta: "średnie", yüksek: "wysokie" }[ihanetSeviye(player)],
              )}
            />
            <Cell k="Can" v={`${Math.round(player.health)} / 100`} />
            <Cell k="Mermi" v={`${Math.round(player.energy)} / ${eMax}`} />
            <Cell k="Racon" v={`${Math.round(player.stamina)} / ${sMax}`} />
            <Cell
              k="Aile"
              v={
                player.married
                  ? d(
                      `${player.spouse ?? "evli"} · ${player.kids} çocuk`,
                      `${player.spouse ?? "married"} · ${player.kids} children`,
                      `${player.spouse ?? "małżeństwo"} · dzieci: ${player.kids}`,
                    )
                  : player.girlfriend
                    ? PARTNER_MAP[player.girlfriend]?.name ?? d("sevgili", "girlfriend", "partnerka")
                    : d("yalnız", "alone", "samotnie")
              }
            />
          </ul>
          {rels.length ? (
            <p className="kucuk">
              {d("İlişki", "Relationships", "Relacje")}: {rels.join(" · ")}
            </p>
          ) : null}
          {player.horse ? (
            <p className="kucuk">
              {d("At", "Horse", "Koń")}: {player.horse.name} · {d("hız", "speed", "prędkość")}{" "}
              {Math.round(player.horse.speed)} · {d("form", "form", "forma")} {Math.round(player.horse.form)}
            </p>
          ) : null}
        </Kart>
      </Grup>

      <Grup id="sahip" ad={adlar.sahip} gizli={false}>
        <Kart id="sahip" tur="genis">
          <h2>{adlar.sahip}</h2>
          <Kalem ad={d("Üst", "Equipped", "Wyposażenie")}>{loadout.length ? loadout.join(" · ") : bos}</Kalem>
          <Kalem ad={d("Çanta", "Bag", "Torba")}>{bag.length ? bag.join(" · ") : bos}</Kalem>
          {luxury.length ? <Kalem ad={d("Lüks", "Luxury", "Luksus")}>{luxury.join(" · ")}</Kalem> : null}
          <Kalem ad={d("İş / konut", "Business / home", "Lokale / mieszkania")}>
            {player.properties.length
              ? player.properties
                  .map((id) => pl ? PL_ESTATES[id]?.name ?? ESTATE_MAP[id]?.name : phrase(ESTATE_MAP[id]?.name ?? ""))
                  .filter(Boolean)
                  .join(" · ")
              : yok}
          </Kalem>
          <Kalem ad={d("Çete", "Crew", "Ekipa")}>
            {player.crew.length
              ? player.crew.map((id) => pl ? PL_CREW_NAMES[id] ?? CREW_MAP[id]?.name : phrase(CREW_MAP[id]?.name ?? "")).join(" · ")
              : d("yalnız çalışıyorsun", "you work alone", "pracujesz samotnie")}
          </Kalem>
          <Kalem ad={d("Semt", "Districts", "Dzielnice")}>
            {HOOD_IDS.map(
              (id) => `${hoodName(id)} ${Math.round(player.turf[id] ?? 0)}%`,
            ).join(" · ")}
          </Kalem>
          {player.senet ? (
            <p className="uyari">
              {d("Senet", "Note", "Weksel")}{" "}
              {player.senet.kind === "borc" ? d("borç", "debt", "dług") : d("alacak", "credit", "należność")} ·{" "}
              {player.senet.name} · {para(player.senet.amount)} · {d("gün", "day", "dzień")} {player.senet.dueGun}
            </p>
          ) : null}
        </Kart>
      </Grup>

      <Grup id="basari" ad={adlar.basari} gizli={false}>
        <Kart
          id="basari"
          tur="kisi"
          ayak={
            have.size && typeof navigator !== "undefined" && "share" in navigator ? (
              <Dugme
                tur="cizgi"
                onClick={() => {
                  void navigator.share?.({
                    title: "Çete Savaşları",
                    text: `${player.name} · ${[...have].length} ${d("başarım", "achievements", "osiągnięć")} · ${d("skor", "score", "wynik")} ${Math.round(player.seasonScore)}`,
                    url: invite || window.location.href,
                  });
                }}
              >
                {d("Paylaş", "Share", "Udostępnij")}
              </Dugme>
            ) : null
          }
        >
          <h2>{adlar.basari}</h2>
          <ul className="cete-basarilar">
            {ACHIEVEMENTS.map((a) => {
              const ad = d(a.label, enAchievements[a.id] ?? a.label, plAchievements[a.id] ?? a.label);
              return (
                <li key={a.id} data-var={have.has(a.id)}>
                  {have.has(a.id) ? ad : `${ad} · ${d("kilitli", "locked", "zablokowane")}`}
                </li>
              );
            })}
          </ul>
        </Kart>
      </Grup>

      <Grup id="davet" ad={adlar.davet} gizli={false}>
        <Kart id="davet" tur="kisi">
          <h2>{adlar.davet}</h2>
          <p>
            {d(
              "Kodun lakabın. İlk işten sonra ikinize 5.000 ₺, bir kez.",
              "Your name is your code. After the first job, both of you get ₺5,000, once.",
              "Twoje imię jest kodem. Po pierwszym zleceniu oboje dostaniecie po 5 000 ₺, jednorazowo.",
            )}
          </p>
          <p className="cete-adres">{invite}</p>
        </Kart>
      </Grup>
    </Deste>
  );
}

const Kalem = ({ ad, children }: { ad: string; children: ReactNode }) => (
  <p className="kucuk">
    <b>{ad}:</b> {children}
  </p>
);

function Sparkline({ points }: { points: number[] }) {
  if (points.length < 2) return null;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const d = points
    .map((v, i) => {
      const x = (i / (points.length - 1)) * 120;
      const y = 28 - ((v - min) / span) * 24;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg
      className="cete-egri"
      viewBox="0 0 120 32"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function sparkFromLogs(
  logs: { moneyDelta?: number }[],
  cash: number,
): number[] {
  const deltas = logs
    .filter((l) => typeof l.moneyDelta === "number" && l.moneyDelta)
    .slice(0, 16)
    .map((l) => l.moneyDelta as number)
    .reverse();
  if (!deltas.length) return [cash];
  let v = cash - deltas.reduce((a, b) => a + b, 0);
  const out = [v];
  for (const d of deltas) {
    v += d;
    out.push(v);
  }
  return out;
}

const INGILIZCE: Record<string, string> = { "Nakit": "Cash", "Kasa": "Bank", "Rüşvet": "Bribe fund", "Altın": "Gold", "Dolar": "Dollar", "Portföy": "Portfolio", "Emlak değeri": "Property value", "Köşe": "Corner", "Toplam varlık": "Total worth", "Emlak / saat": "Property / hour", "Haraç / saat": "Haraç / hour", "Çete maaşı / saat": "Crew wages / hour", "Çocuk / saat": "Children / hour", "Net / saat": "Net / hour", "Köşe / hafta": "Corner / week", "Net / hafta": "Net / week", "İtibar": "Reputation", "Emniyet": "Heat", "Sağlık izi": "Lasting injury", "Tefeci notu": "Loan shark's score", "Ortalıklık": "Exposure", "İhanet": "Betrayal", "Can": "Health", "Mermi": "Energy", "Aile": "Family" };
const LEHCE: Record<string, string> = { "Nakit":"Gotówka", "Kasa":"Kasa", "Rüşvet":"Łapówki", "Altın":"Złoto", "Dolar":"Dolar", "Portföy":"Portfel", "Emlak değeri":"Wartość nieruchomości", "Köşe":"Punkt", "Toplam varlık":"Majątek razem", "Emlak / saat":"Nieruchomości / godz.", "Haraç / saat":"Haracz / godz.", "Çete maaşı / saat":"Płace ekipy / godz.", "Çocuk / saat":"Dzieci / godz.", "Net / saat":"Netto / godz.", "Köşe / hafta":"Punkt / tydzień", "Net / hafta":"Netto / tydzień", "İtibar":"Reputacja", "Emniyet":"Presja policji", "Sağlık izi":"Ślad urazu", "Tefeci notu":"Ocena lichwiarza", "Ortalıklık":"Widoczność", "İhanet":"Ryzyko zdrady", "Can":"Zdrowie", "Mermi":"Energia", "Aile":"Rodzina" };

function Cell({
  k,
  v,
  accent,
}: {
  k: string;
  v: string;
  accent?: boolean;
}) {
  const { lang } = useLang();
  return (
    <li className={accent ? "toplam" : undefined}>
      <span className="k">{(lang === "pl" ? LEHCE[k] : lang === "en" ? INGILIZCE[k] : k) ?? k}</span>
      <span className="v">{v}</span>
    </li>
  );
}
