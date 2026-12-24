import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Disclaimer } from "@/components/game/disclaimer";
import { HelpPanel } from "@/components/game/help-panel";
import { ResetConfirm } from "@/components/game/reset-confirm";
import { SaveSlotsPanel } from "@/components/game/save-slots-panel";
import { Portre } from "@/components/game/cizim/portre";
import { Simge, type SimgeAdi } from "@/components/game/simge";
import { useSahne } from "@/components/game/sahne/baglam";
import { GENIS, KISA, useMedya } from "@/components/game/sahne/medya";
import { useGorunen } from "@/components/game/sahne/perde";
import { LanguageToggle } from "@/components/portal/language-toggle";
import { formatClock, formatTicksAsMinutes } from "@/game/clock";
import { formatCeteMoney } from "@/game/cete-format";
import { PL_ITEMS } from "@/game/cete-pl";
import {
  ALL_MISSIONS,
  HEAT_MAX,
  HOSPITAL_THRESHOLD,
  ITEM_MAP,
  MARKET_START,
  PARTNER_MAP,
  SEASON_DAYS,
  jobEnergyCost,
  portfolioTRY,
} from "@/game/data";
import { energyMax, lakap, staminaMax, xpToNext } from "@/game/formulas";
import { useGame } from "@/game/store";
import type { Player } from "@/game/types";
import { useDil } from "@/components/game/dil";
import { useLang } from "@/lib/i18n";

const HOOD: Record<Player["neighborhood"], string> = {
  eyup: "Eyüp",
  tarlabasi: "Tarlabaşı",
  kadikoy: "Kadıköy",
  sultangazi: "Sultangazi",
};
const EN_AZ_MERMI = Math.min(...ALL_MISSIONS.map((m) => m.energyCost));

/** A warning that folds away has been read by then. */
const SIREN = 8000;

export function Hud({
  player: gercek,
  defter,
}: {
  player: Player;
  /** The ledger's button, where the city is too low to hold it. */
  defter?: ReactNode;
}) {
  const { lang, t, phrase } = useDil();
  const formatTRY = (value: number) => formatCeteMoney(value, lang);
  const pl = lang === "pl";
  const en = lang === "en";
  const itemName = (id: string) =>
    pl ? PL_ITEMS[id]?.name ?? ITEM_MAP[id]?.name : phrase(ITEM_MAP[id]?.name ?? "");
  const player = useGorunen(gercek);
  const { boya } = useSahne();
  const genis = useMedya(GENIS);
  const kisa = useMedya(KISA);
  const [uyariAcik, setUyariAcik] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);
  const kutu = useRef<HTMLDivElement>(null);
  const dugme = useRef<HTMLButtonElement>(null);
  const market = useGame((s) => s.market) ?? MARKET_START;
  const eMax = energyMax(player.level, player.neighborhood);
  const sMax = staminaMax(player.level);
  const locked = gercek.durum !== "serbest" || gercek.health < HOSPITAL_THRESHOLD;
  const dayInSeason = Math.min(
    SEASON_DAYS,
    Math.max(1, player.gun - (player.seasonGun || 1) + 1),
  );
  const yatirim = portfolioTRY(player, market);
  const clock = formatClock(player).replace(/^GÜN/, t("cete.hud.day", "GÜN"));
  const nakit = formatTRY(player.cash);
  const loadout =
    [
      player.equippedWeapon ? itemName(player.equippedWeapon) : null,
      player.equippedArmor ? itemName(player.equippedArmor) : null,
      player.equippedVehicle ? itemName(player.equippedVehicle) : null,
      player.crew.length ? (pl ? `Ekipa: ${player.crew.length}` : en ? `Crew: ${player.crew.length}` : `${player.crew.length} adam`) : null,
      player.married ? player.spouse : null,
      !player.married && player.girlfriend ? PARTNER_MAP[player.girlfriend]?.name : null,
      player.kids ? (pl ? `Dzieci: ${player.kids}` : en ? `Children: ${player.kids}` : `${player.kids} çocuk`) : null,
      player.horse ? player.horse.name : null,
    ]
      .filter(Boolean)
      .join(" · ") || t("cete.hud.emptyLoadout", "Üstün boş, elinde şişe bile yok.");

  // what trickles in with every ten minutes is no news: the figure moves, no chip flies up
  const an = player.gun * 1440 + player.saat * 60 + player.dakika;
  const son = useRef({ an, cash: player.cash, rutin: false });
  if (son.current.an !== an || son.current.cash !== player.cash) {
    const gecen = an - son.current.an;
    son.current = { an, cash: player.cash, rutin: gecen > 0 && gecen <= 10 };
  }

  useEffect(() => {
    if (!detailOpen) return;
    const kapat = (e: KeyboardEvent) => {
      // a window over the panel closes first, by its own press
      if (e.key !== "Escape" || e.defaultPrevented || document.querySelector('[role="dialog"]')) return;
      setDetailOpen(false);
      dugme.current?.focus();
    };
    const disari = (e: PointerEvent) => {
      const h = e.target as Element;
      if (kutu.current?.contains(h) || dugme.current?.contains(h) || h.closest('[role="dialog"], .fixed')) return;
      setDetailOpen(false);
    };
    document.addEventListener("keydown", kapat);
    document.addEventListener("pointerdown", disari);
    return () => {
      document.removeEventListener("keydown", kapat);
      document.removeEventListener("pointerdown", disari);
    };
  }, [detailOpen]);

  const uyari = locked
    ? pl
      ? gercek.durum === "nezaret"
        ? `Jesteś w areszcie. Pozostało ${gercek.durumTick * 10} min — przewiń czas lub wręcz łapówkę.`
        : gercek.durum === "klinik"
          ? `Jesteś w klinice. Pozostało ${gercek.durumTick * 10} min. Nie możesz pracować, dopóki lekarz cię nie wypuści.`
          : "Zdrowie poniżej 20. Potrzebujesz kliniki."
      : en
        ? gercek.durum === "nezaret"
          ? `You are in custody. ${gercek.durumTick * 10} min left — pass the time or pay the bribe.`
          : gercek.durum === "klinik"
            ? `You are in the clinic. ${gercek.durumTick * 10} min left. No work until the doctor lets you go.`
            : "Health is below 20. You are all but in a coma — it has to be the clinic."
      : gercek.durum === "nezaret"
        ? `Nezarethanedesin. ${formatTicksAsMinutes(gercek.durumTick)} kaldı — saati geçir veya rüşvet ver.`
        : gercek.durum === "klinik"
          ? `Kliniktesin. ${formatTicksAsMinutes(gercek.durumTick)}. Doktor bırakana kadar iş yok.`
          : "Can 20'nin altında. Komadasın sayılır — klinik şart."
    : player.isi >= 55
      ? pl
        ? "Presja policji jest wysoka. Patrole i rywale przeczesują dzielnicę. Gotówka poza kasą jest zagrożona."
        : en
        ? "Heat is high. Patrols and rivals comb the district. Cash you have not banked is at risk."
        : "Emniyet yüksek. Devriye ve rakip semti tarar. Kasaya yatırmadıysan cebin açık."
      : null;

  // on a short phone the warning about the police folds into a siren once it has been read
  const katlanir = kisa && !locked;
  const uyariVar = Boolean(uyari);
  useEffect(() => {
    if (!uyariVar) return setUyariAcik(true);
    if (!katlanir || !uyariAcik) return;
    const z = window.setTimeout(() => setUyariAcik(false), SIREN);
    return () => window.clearTimeout(z);
  }, [uyariVar, katlanir, uyariAcik]);

  return (
    <header
      className="hud-header cete-hud"
      // Read-only hooks for the shared liveliness layer (public/games/shared/canlilik).
      data-cl-day={player.gun}
      data-cl-hour={player.saat}
      data-cl-hood={player.neighborhood}
      data-cl-rutin={son.current.rutin}
    >
      <div className="cete-hud-sira">
        <Link to="/" className="cete-geri" aria-label={t("portal.back", "← Oyunlar")}>
          <Simge ad="geri" />
          <span>{t("portal.back", "← Oyunlar").replace(/^←\s*/, "")}</span>
        </Link>
        <div className="yuz">
          <Portre kim="" renk={boya.hex} />
        </div>
        <div className="cete-kimlik">
          <p className={`ad${player.name.length > 15 ? " uzun" : ""}`}>{player.name}</p>
          <p className="unvan">{t(`cete.rank.${lakap(player.level)}`, lakap(player.level))}</p>
          <p className="ust">{loadout}</p>
        </div>
        <p data-cl="cash" className={`cete-nakit${nakit.length > 9 ? " uzun" : ""}`}>
          {nakit}
        </p>
        <button
          ref={dugme}
          type="button"
          className="cete-detay-dugme"
          aria-expanded={detailOpen}
          onClick={() => setDetailOpen((v) => !v)}
        >
          <Simge ad={detailOpen ? "kapat" : "detay"} />
          {t("cete.hud.details", "Detay")}
        </button>
        {genis ? (
          <div className="yan">
            <SaveSlotsPanel />
            <LanguageToggle className="cete-dil" />
          </div>
        ) : null}
        <div data-cl="bars" className="cete-gosterge">
          <Gosterge simge="enerji" ton="#f0d9b0" ad={t("cete.hud.energy", "Enerji")} deger={player.energy} max={eMax} />
          <Gosterge simge="racon" ton={boya.hex} ad={t("cete.hud.stamina", "Racon")} deger={player.stamina} max={sMax} />
          <Gosterge
            simge="can"
            ton="#ff7a66"
            ad={t("cete.hud.health", "Can")}
            deger={player.health}
            max={100}
            tehlike={player.health < 35}
          />
          <Gosterge
            simge="emniyet"
            ton={player.isi >= 45 ? "#ff5a52" : "#8db7ff"}
            ad={t("cete.hud.heat", "Emniyet")}
            deger={player.isi}
            max={HEAT_MAX}
            tehlike={player.isi >= 45}
          />
        </div>
      </div>
      {/* over the city, so that a warning never pushes the posters away under a finger */}
      <div className="cete-hud-alt">
        {!uyari ? null : !katlanir ? (
          <p className="cete-uyari" data-kilit={locked}>
            {uyari}
          </p>
        ) : uyariAcik ? (
          <button type="button" className="cete-uyari" aria-expanded onClick={() => setUyariAcik(false)}>
            {uyari}
          </button>
        ) : null}
        <div className="cete-hud-dizi">
          {defter}
          {uyari && katlanir && !uyariAcik ? (
            <button
              type="button"
              className="cete-yuvarlak cete-siren"
              aria-expanded={false}
              aria-label={uyari}
              onClick={() => setUyariAcik(true)}
            >
              <Simge ad="emniyet" />
            </button>
          ) : null}
          <Zaman
            saat={clock}
            // out of breath and nothing holds you: the clock is the way on
            cagir={gercek.durum !== "serbest" || gercek.energy < jobEnergyCost(gercek, EN_AZ_MERMI)}
          />
        </div>
      </div>

      {detailOpen ? (
        <div ref={kutu} className="cete-detay cete-kaydir">
          <p>{loadout}</p>
          <dl>
            <Satir k={t("cete.hud.district", "Semt")} v={HOOD[player.neighborhood]} />
            <Satir
              k={t("cete.hud.rank", "Kıdem")}
              v={`${player.level} · ${player.xp}/${xpToNext(player.level)} XP`}
            />
            <Satir
              k={t("cete.hud.season", "Sezon")}
              v={`${dayInSeason}/${SEASON_DAYS} · ${Math.round(player.seasonScore)} ${t("cete.hud.score", "skor")}`}
            />
            <Satir k={t("cete.hud.time", "Saat")} v={clock} />
            <Satir k={t("cete.hud.bank", "Kasa")} v={formatTRY(player.bank)} />
            <Satir k={t("cete.hud.investments", "Yatırım")} v={formatTRY(yatirim)} />
            <Satir k={t("cete.hud.reputation", "İtibar")} v={`${Math.round(player.itibar)}`} />
            <Satir k={t("cete.hud.bribe", "Rüşvet")} v={formatTRY(player.rusvet)} />
          </dl>
          <div className="dugmeler">
            {genis ? null : <SaveSlotsPanel />}
            <HelpPanel />
            <ResetConfirm />
            {genis ? null : <LanguageToggle className="cete-dil" />}
          </div>
          <Disclaimer />
          <p className="cete-not">
            {pl ? "Dane mapy" : en ? "Map data" : "Harita verisi"}:{" "}
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
              © OpenStreetMap
            </a>
          </p>
        </div>
      ) : null}
    </header>
  );
}

function Gosterge({
  simge,
  ton,
  ad,
  deger,
  max,
  tehlike,
}: {
  simge: SimgeAdi;
  ton: string;
  ad: string;
  deger: number;
  max: number;
  tehlike?: boolean;
}) {
  const oran = max <= 0 ? 0 : Math.max(0, Math.min(1, deger / max));
  return (
    <div style={{ "--ton": ton } as React.CSSProperties} data-tehlike={tehlike}>
      <Simge ad={simge} />
      <span className="ad">{ad}</span>
      <span className="deger">
        {Math.round(deger)}/{max}
      </span>
      <div className="cubuk" aria-hidden="true">
        <i style={{ transform: `scaleX(${oran})` }} />
      </div>
    </div>
  );
}

function Zaman({ saat, cagir }: { saat: string; cagir: boolean }) {
  const { t } = useLang();
  const hiz = useGame((s) => s.hiz);
  const toggleHiz = useGame((s) => s.toggleHiz);
  const skipHour = useGame((s) => s.skipHour);
  const [gun, an] = saat.split(" — ");
  return (
    <div className="cete-zaman">
      <p className="cete-saat">
        <small>{gun}</small>
        {an}
      </p>
      <button type="button" onClick={toggleHiz}>
        <span className="soz">{t("cete.hud.speed", "Hız")}</span> ×{hiz}
      </button>
      <button type="button" onClick={skipHour} data-cagir={cagir}>
        {t("cete.hud.passHour", "1 saat geçir")}
      </button>
    </div>
  );
}

const Satir = ({ k, v }: { k: string; v: string }) => (
  <div>
    <dt>{k}</dt>
    <dd>{v}</dd>
  </div>
);
