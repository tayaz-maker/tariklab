import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Hud } from "@/components/game/hud";
import { JobsPanel } from "@/components/game/jobs-panel";
import { kindLabel, LogFeed, LogPara, logYazisi, SIRADAN } from "@/components/game/log-feed";
import { SahneBaglami } from "@/components/game/sahne/baglam";
import { vakit } from "@/components/game/sahne/gok";
import { DAR_EKRAN, GENIS, useMedya } from "@/components/game/sahne/medya";
import { useGorunenDefter } from "@/components/game/sahne/perde";
import { patronRenkleri, sayiRenk, useBoya } from "@/components/game/sahne/renk";
import { sahne } from "@/components/game/sahne/sahne";
import { SahneAlani } from "@/components/game/sahne/sehir-katmani";
import { SeasonModal } from "@/components/game/season-modal";
import { Simge, type SimgeAdi } from "@/components/game/simge";
import { kartaGit } from "@/components/game/deste";
import { useOkunmamis } from "@/components/game/telefon/mesaj-durumu";
import type { TelefonEkrani } from "@/components/game/telefon/uygulamalar";
import { TELEFON_ADIMI, TutorialTips, useTutorialStep } from "@/components/game/tutorial-tips";
import { HOOD_IDS } from "@/game/data";
import { acilisKidemi, sehirOf, semtAcik } from "@/game/ulke";
import { useSaveSync } from "@/game/save-sync";
import { useGame } from "@/game/store";
import { useGameClock } from "@/game/use-game-clock";
import type { LogEntry, NeighborhoodId, TabId } from "@/game/types";
import { askPushOnce, pingStreetIfHidden } from "@/lib/notify";
import { useLang } from "@/lib/i18n";

const MePanel = lazy(() =>
  import("@/components/game/me-panel").then((m) => ({ default: m.MePanel })),
);
const Telefon = lazy(() => import("@/components/game/telefon/telefon"));
const StreetPanel = lazy(() =>
  import("@/components/game/street-panel").then((m) => ({
    default: m.StreetPanel,
  })),
);
const LifePanel = lazy(() =>
  import("@/components/game/life-panel").then((m) => ({ default: m.LifePanel })),
);
const ClinicPanel = lazy(() =>
  import("@/components/game/clinic-panel").then((m) => ({
    default: m.ClinicPanel,
  })),
);

/** Whole words in every language: with the telephone six of them share the width of a phone. */
export const TABS: { id: TabId; label: string; en: string; pl: string; icon: SimgeAdi }[] = [
  { id: "ben", label: "Ben", en: "Me", pl: "Ja", icon: "ben" },
  { id: "icraat", label: "İcraat", en: "Jobs", pl: "Zlecenia", icon: "icraat" },
  { id: "sokak", label: "Sokak", en: "Street", pl: "Ulica", icon: "sokak" },
  { id: "hayat", label: "Hayat", en: "Life", pl: "Życie", icon: "hayat" },
  { id: "klinik", label: "Klinik", en: "Clinic", pl: "Klinika", icon: "klinik" },
];

const TAB_IDS = TABS.map((t) => t.id);

function catchupTutorial(p: { tutorialStep?: number; jobsDone?: number; inventory: string[]; kose?: number; turf?: Record<string, number>; bank?: number }) {
  let step = p.tutorialStep ?? 0;
  if (step < 0 || step >= 4) return step;
  if (step <= 0 && (p.jobsDone ?? 0) > 0) step = 1;
  if (step <= 1 && p.inventory.some((id) => id !== "w101")) step = 2;
  if (
    step <= 2 &&
    ((p.kose ?? 0) > 0 || Object.values(p.turf ?? {}).some((v) => v > 0))
  )
    step = 3;
  if (step <= 3 && (p.bank ?? 0) > 0) step = 4;
  return step;
}

export function GameShell() {
  const player = useGame((s) => s.player);
  const activeSlot = useGame((s) => s.activeSlot);
  const logs = useGame((s) => s.logs);
  const claimDaily = useGame((s) => s.claimDaily);
  const search = useSearch({ from: "/cete-savaslari" });
  const navigate = useNavigate({ from: "/cete-savaslari" });
  const initial =
    search.sekme && TAB_IDS.includes(search.sekme) ? search.sekme : "icraat";
  const [tab, setTab] = useState<TabId>(initial);
  const { lang } = useLang();
  const genis = useMedya(GENIS);
  const dar = useMedya(DAR_EKRAN);
  const tel = search.tel;
  const okunmamis = useOkunmamis(player);
  const adim = useTutorialStep();
  const [igneler, setIgneler] = useState<HTMLElement | null>(null);
  const boya = useBoya(activeSlot || 1);
  const baglam = useMemo(() => ({ boya, renk: sayiRenk(boya.hex), igneler }), [boya, igneler]);

  useGameClock(Boolean(player));
  useSaveSync(false);

  useEffect(() => {
    const p = useGame.getState().player;
    if (p) {
      const step = catchupTutorial(p);
      if (step !== (p.tutorialStep ?? 0)) {
        useGame.setState({ player: { ...p, tutorialStep: step } });
      }
    }
    claimDaily();
  }, [claimDaily]);

  useEffect(() => {
    if (search.sekme && TAB_IDS.includes(search.sekme) && search.sekme !== tab) {
      setTab(search.sekme);
    }
  }, [search.sekme, tab]);

  useEffect(() => {
    if (!player) return;
    if (player.durum === "nezaret" || player.durum === "klinik") {
      void askPushOnce();
    }
  }, [player?.durum]);

  useEffect(() => {
    const last = logs[0];
    if (last?.kind === "invest" && /köşe/i.test(last.text) && /dağıttı|baskın|devriye/i.test(last.text)) {
      void askPushOnce();
    }
  }, [logs[0]?.id]);

  useEffect(() => {
    let hourTimer: ReturnType<typeof setTimeout> | null = null;
    const onVis = () => {
      if (hourTimer) clearTimeout(hourTimer);
      hourTimer = null;
      if (document.visibilityState === "hidden") {
        hourTimer = setTimeout(() => pingStreetIfHidden(), 60 * 60 * 1000);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      if (hourTimer) clearTimeout(hourTimer);
    };
  }, []);

  useEffect(() => {
    void Promise.allSettled([
      import("@/components/game/me-panel"),
      import("@/components/game/telefon/telefon"),
      import("@/components/game/street-panel"),
      import("@/components/game/life-panel"),
      import("@/components/game/clinic-panel"),
    ]);
  }, []);

  // a file burnt with the telephone in the hand: the next life does not start with it open
  const yeni = Boolean(player && !player.jobsDone && !(player.tutorialStep ?? 0) && player.gun <= 1);
  const acilis = useRef(yeni && Boolean(tel));
  useEffect(() => {
    if (acilis.current) void navigate({ search: (prev) => ({ ...prev, tel: undefined }), replace: true });
    acilis.current = false;
  }, [navigate]);

  // --- the city shows what the save says
  const turf = player?.turf;
  const kontrol = HOOD_IDS.map((id) => (turf?.[id] ?? 0) / 100).join();
  useEffect(() => {
    sahne.durum({ kontrol: kontrol.split(",").map(Number) });
  }, [kontrol]);
  // what is closed stays grey on the map of the country until its level comes
  const kilit = player ? HOOD_IDS.map((id) => (semtAcik(player, id) ? 0 : acilisKidemi(player.neighborhood, sehirOf(id).id))).join() : "";
  useEffect(() => {
    sahne.durum({ kilit: kilit ? kilit.split(",").map(Number) : [] });
  }, [kilit]);
  const evi = player?.neighborhood;
  useEffect(() => {
    if (evi) sahne.ev(evi);
  }, [evi]);
  useEffect(() => {
    sahne.durum({ benim: sayiRenk(boya.hex), patron: patronRenkleri(boya) });
  }, [boya]);
  const { saat = 0, dakika = 0 } = player ?? {};

  function goTab(id: TabId) {
    if (id === tab && !tel) return;
    setTab(id);
    void navigate({
      search: (prev) => ({ ...prev, sekme: id, tel: undefined }),
      replace: true,
    });
  }
  function telefon(ekran: TelefonEkrani | undefined) {
    void navigate({ search: (prev) => ({ ...prev, tel: ekran }), replace: true });
    // put away, it leaves the keyboard where it was taken from
    if (!ekran)
      requestAnimationFrame(() =>
        [...document.querySelectorAll<HTMLElement>(".cete-tel-dugme")].find((b) => b.offsetParent)?.focus({ preventScroll: true }),
      );
  }

  // the map is alive on every screen: a district pressed anywhere opens its card in the street
  const sokaga = useRef(goTab);
  sokaga.current = goTab;
  useEffect(
    () =>
      sahne.dokun((h) => {
        sahne.istenen = h;
        sokaga.current("sokak");
      }),
    [],
  );

  if (!player) return null;

  const sekmeler = TABS.map((s) => (
    <button
      key={s.id}
      type="button"
      className="cete-sekme"
      aria-current={tab === s.id && !(tel && dar) ? "page" : undefined}
      onClick={() => goTab(s.id)}
    >
      <Simge ad={s.icon} />
      {lang === "pl" ? s.pl : lang === "en" ? s.en : s.label}
    </button>
  ));
  const telefonAdi = lang === "en" ? "Phone" : "Telefon";
  sekmeler.push(
    <button
      key="telefon"
      type="button"
      className="cete-sekme cete-tel-dugme"
      aria-expanded={Boolean(tel)}
      data-cagir={!tel && TELEFON_ADIMI.includes(adim)}
      onClick={() => telefon(tel ? undefined : "ana")}
    >
      <Simge ad="telefon" />
      <span>{telefonAdi}</span>
      {okunmamis && !tel ? (
        <i className="cete-tel-sayi" aria-hidden="true">
          {okunmamis}
        </i>
      ) : null}
    </button>,
  );

  /*
    overflow-x MUST stay `clip`, not `hidden`. Per the CSS overflow spec, when
    one axis is `visible` and the other is not, the `visible` one computes to
    `auto` — so `overflow-x: hidden` silently turned this shell into a scroll
    container in BOTH axes. The shell is exactly one screen tall and nothing on
    it scrolls downwards: the posters move sideways, the city stays.
  */
  return (
    <SahneBaglami.Provider value={baglam}>
      <div
        className="game-shell cete-kabuk overflow-x-clip"
        data-sekme={tab}
        data-tel={tel}
        data-vakit={vakit(saat * 60 + dakika)}
      >
        <Hud player={player} klinige={() => goTab("klinik")} />

        <aside className="cete-ray">
          <nav aria-label={lang === "pl" ? "Zakładki" : lang === "en" ? "Sections" : "Sekmeler"}>{sekmeler}</nav>
        </aside>

        <SahneAlani igneler={<div ref={setIgneler} />}>
          <Haberler genis={genis} sus={Boolean(tel)} />
        </SahneAlani>

        <main tabIndex={-1} className="cete-tezgah" inert={Boolean(tel) && dar}>
          <Suspense fallback={<div className="cete-deste" style={{ height: "20rem" }} />}>
            {tab === "ben" ? <MePanel player={player} /> : null}
            {tab === "icraat" ? <JobsPanel key={activeSlot} player={player} telefonda={Boolean(tel)} /> : null}
            {tab === "sokak" ? <StreetPanel player={player} /> : null}
            {tab === "hayat" ? <LifePanel player={player} /> : null}
            {tab === "klinik" ? <ClinicPanel player={player} /> : null}
          </Suspense>
        </main>

        {genis ? (
          <aside className="cete-yan-defter cete-defter cete-kaydir">
            <div className="cete-defter-bas">
              <h2 className="cete-damga">{lang === "pl" ? "Dziennik" : lang === "en" ? "Ledger" : "Defter"}</h2>
            </div>
            <div className="liste">
              <LogFeed logs={logs} />
            </div>
          </aside>
        ) : null}
        {tel ? (
          <Suspense fallback={null}>
            <Telefon
              player={player}
              ekran={tel}
              ac={telefon}
              kapat={() => telefon(undefined)}
              ise={(id) => {
                kartaGit("icraat", id);
                goTab("icraat");
              }}
              semte={(id: NeighborhoodId) => {
                sahne.sec(id);
                goTab("sokak");
              }}
              klinige={() => goTab("klinik")}
            />
          </Suspense>
        ) : null}

        <nav
          className="cete-altbar fixed inset-x-0 bottom-0 z-30"
          aria-label={lang === "pl" ? "Zakładki" : lang === "en" ? "Sections" : "Sekmeler"}
        >
          <div>{sekmeler}</div>
        </nav>
        <SeasonModal />
      </div>
    </SahneBaglami.Provider>
  );
}

const TAZE = 7000;
/** Talk of the town. It does not take the place of the first steps. */
const KULIS: readonly LogEntry["kind"][] = ["system", "bounty", "invest"];

/** The last thing that happened, over the city, unless the telephone says it; the first steps speak when the street is quiet. */
function Haberler({ genis, sus }: { genis: boolean; sus: boolean }) {
  const { lang } = useLang();
  const logs = useGorunenDefter();
  const step = useTutorialStep();
  const son = logs.find((l) => !SIRADAN.test(l.text) && !(step !== null && KULIS.includes(l.kind)));
  const [taze, setTaze] = useState(false);
  const ilk = useRef(son?.id);
  useEffect(() => {
    if (son?.id === ilk.current) return;
    ilk.current = son?.id;
    setTaze(true);
    const z = window.setTimeout(() => setTaze(false), TAZE);
    return () => window.clearTimeout(z);
  }, [son?.id]);

  const ipucu = step !== null && !taze;
  return (
    <div className="cete-haber" aria-live={genis ? undefined : "polite"}>
      {ipucu ? (
        <TutorialTips step={step} />
      ) : son && taze && !sus ? (
        <p className="cete-haber-yazi" key={son.id}>
          <b>{kindLabel(son.kind, lang)} · </b>
          {logYazisi(son, lang)} <LogPara l={son} />
        </p>
      ) : null}
    </div>
  );
}
