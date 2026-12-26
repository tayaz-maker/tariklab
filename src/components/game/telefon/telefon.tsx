import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useDil } from "@/components/game/dil";
import { kindLabel, LogFeed, LogPara, logYazisi, SIRADAN } from "@/components/game/log-feed";
import { sahne } from "@/components/game/sahne/sahne";
import { Simge } from "@/components/game/simge";
import { formatClock } from "@/game/clock";
import { CONTRACT_MAP } from "@/game/data";
import { useGame } from "@/game/store";
import type { NeighborhoodId, Player } from "@/game/types";
import { useOkunmamis } from "./mesaj-durumu";
import { UYGULAMALAR, type TelefonEkrani, type UygulamaId } from "./uygulamalar";

const Mesajlar = lazy(() => import("./mesajlar"));
const Rehber = lazy(() => import("./rehber"));
const Harita = lazy(() => import("./harita"));
const Banka = lazy(() => import("./banka"));
const Borsa = lazy(() => import("./borsa"));
const Tezgah = lazy(() => import("./dukkan").then((m) => ({ default: m.Tezgah })));
const Oto = lazy(() => import("./dukkan").then((m) => ({ default: m.Oto })));
const Emlak = lazy(() => import("./emlak"));
const Bahis = lazy(() => import("./bahis"));
const Vatandas = lazy(() => import("./vatandas"));

/** How long a line stands at the top of the screen. */
const BILDIRIM = 5200;

/**
 * The boss's telephone: everything that is settled with a call or a thumb. It lies over the city and the cards
 * on a small screen and beside them on a wide one; what it does goes through the same rules as before.
 */
export default function Telefon({
  player,
  ekran,
  ac,
  kapat,
  ise,
  semte,
  klinige,
}: {
  player: Player;
  ekran: TelefonEkrani;
  ac: (e: TelefonEkrani) => void;
  kapat: () => void;
  ise: (id: string) => void;
  semte: (id: NeighborhoodId) => void;
  klinige: () => void;
}) {
  const { d, t } = useDil();
  const kutu = useRef<HTMLElement>(null);
  const uygulama = UYGULAMALAR.find((u) => u.id === ekran);
  const ad = uygulama ? d(...uygulama.ad) : d("Telefon", "Phone", "Telefon");
  const [gun, saat] = formatClock(player).replace(/^GÜN/, t("cete.hud.day", "GÜN")).split(" — ");

  // the free part of the city is smaller now; the camera goes back to where it was when the telephone is put away
  useEffect(() => {
    const once = sahne.bakis;
    window.dispatchEvent(new Event("cete-alan"));
    return () => {
      sahne.bak(once);
      window.setTimeout(() => window.dispatchEvent(new Event("cete-alan")), 0);
    };
  }, []);

  useEffect(() => {
    kutu.current?.focus({ preventScroll: true });
  }, [ekran]);

  const geri = useRef(() => {});
  geri.current = () => (ekran === "ana" ? kapat() : ac("ana"));
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      // a window or the details over it close first, by their own press
      if (e.key !== "Escape" || e.defaultPrevented || document.querySelector('[role="dialog"], .cete-detay, .cete-kol-sayfa')) return;
      geri.current();
    };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, []);

  return (
    <aside className="cete-tel" ref={kutu} tabIndex={-1} aria-label={d("Telefon", "Phone", "Telefon")} data-ekran={ekran}>
      <div className="cete-tel-durum">
        <span>
          {saat} <small>{gun}</small>
        </span>
        <i aria-hidden="true" />
      </div>
      <div className="cete-tel-bas">
        {uygulama ? (
          <button type="button" onClick={() => ac("ana")} aria-label={d("Ana ekran", "Home screen", "Ekran główny")}>
            <Simge ad="geri" />
          </button>
        ) : null}
        <h2>{ad}</h2>
        <button type="button" onClick={kapat} aria-label={d("Telefonu kapat", "Put the phone away", "Odłóż telefon")}>
          <Simge ad="kapat" />
        </button>
      </div>
      <Bildirim sus={ekran === "defter"} />
      <div className="cete-tel-ekran cete-kaydir" key={ekran}>
        <Suspense fallback={null}>
          {ekran === "ana" ? <AnaEkran player={player} ac={ac} /> : null}
          {ekran === "mesaj" ? <Mesajlar player={player} ise={ise} klinige={klinige} /> : null}
          {ekran === "rehber" ? <Rehber player={player} /> : null}
          {ekran === "harita" ? <Harita player={player} semte={semte} /> : null}
          {ekran === "banka" ? <Banka player={player} /> : null}
          {ekran === "borsa" ? <Borsa player={player} /> : null}
          {ekran === "tezgah" ? <Tezgah player={player} /> : null}
          {ekran === "oto" ? <Oto player={player} /> : null}
          {ekran === "emlak" ? <Emlak player={player} /> : null}
          {ekran === "bahis" ? <Bahis player={player} /> : null}
          {ekran === "vatandas" ? <Vatandas player={player} ac={ac} /> : null}
          {ekran === "defter" ? <Defter /> : null}
        </Suspense>
      </div>
    </aside>
  );
}

function AnaEkran({ player, ac }: { player: Player; ac: (e: UygulamaId) => void }) {
  const { d, lang, para, t } = useDil();
  const okunmamis = useOkunmamis(player);
  const logs = useGame((s) => s.logs);
  const contract = player.contractId ? CONTRACT_MAP[player.contractId] : null;
  return (
    <>
      <div className="cete-tel-kutular">
        <button type="button" onClick={() => ac("banka")}>
          <small>{d("Kasada", "In the bank", "W kasie")}</small>
          <b className="para">{para(player.bank)}</b>
        </button>
        <button type="button" onClick={() => ac("mesaj")}>
          <small>{contract ? t("cete.jobs.contract", "Sözleşme") : d("Mesajlar", "Messages", "Wiadomości")}</small>
          <b lang={contract ? "tr" : undefined}>{contract ? contract.npc : d("Yeni yok", "Nothing new", "Nic nowego")}</b>
        </button>
      </div>
      <div className="cete-tel-izgara" role="group" aria-label={d("Uygulamalar", "Apps", "Aplikacje")}>
        {UYGULAMALAR.map((u) => (
          <button key={u.id} type="button" onClick={() => ac(u.id)} data-uygulama={u.id}>
            <span className="tus" aria-hidden="true">
              <Simge ad={u.simge} />
              {u.id === "mesaj" && okunmamis ? <i className="cete-tel-sayi">{okunmamis}</i> : null}
            </span>
            {d(...u.ad)}
          </button>
        ))}
      </div>
      {logs.length ? (
        <section className="cete-tel-son">
          <h3>{d("Son olaylar", "Latest events", "Ostatnie wydarzenia")}</h3>
          <ul>
            {logs.slice(0, 3).map((l) => (
              <li key={l.id}>
                {logYazisi(l, lang)} <LogPara l={l} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

function Defter() {
  const logs = useGame((s) => s.logs);
  return (
    <div className="cete-defter">
      <LogFeed logs={logs} />
    </div>
  );
}

/** What a press on this telephone led to, said where the thumb is. */
function Bildirim({ sus }: { sus: boolean }) {
  const { lang } = useDil();
  const son = useGame((s) => s.logs.find((l) => !SIRADAN.test(l.text)));
  const ilk = useRef(son?.id);
  const [taze, setTaze] = useState(false);
  useEffect(() => {
    if (son?.id === ilk.current) return;
    ilk.current = son?.id;
    setTaze(true);
    const z = window.setTimeout(() => setTaze(false), BILDIRIM);
    return () => window.clearTimeout(z);
  }, [son?.id]);
  return (
    <div className="cete-tel-bildirim" aria-live="polite">
      {taze && son && !sus ? (
        <p className="cete-haber-yazi" key={son.id} onClick={() => setTaze(false)}>
          <b>{kindLabel(son.kind, lang)} · </b>
          {logYazisi(son, lang)} <LogPara l={son} />
        </p>
      ) : null}
    </div>
  );
}
