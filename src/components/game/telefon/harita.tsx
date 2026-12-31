import { useEffect, useMemo, useRef, useState } from "react";
import { Dolgu } from "@/components/game/deste";
import { useDil } from "@/components/game/dil";
import { useSahne } from "@/components/game/sahne/baglam";
import { patronRenkleri } from "@/components/game/sahne/renk";
import { ISTANBUL } from "@/components/game/sehir/adres";
import { BASIK, Cizer, type Gorus } from "@/components/game/sehir/harita-cizim";
import { coz, icinde, type Sayfa } from "@/components/game/sehir/ortak";
import { Simge } from "@/components/game/simge";
import { HOOD_IDS, hoodName, turfHourlyOf } from "@/game/data";
import { useGame } from "@/game/store";
import type { NeighborhoodId, Player } from "@/game/types";
import { acilisKidemi, acilisSirasi, istanbulda, sehirAcik, semtAcik } from "@/game/ulke";

const cizerler = new Map<string, Cizer>();
const BOY = 232;

/** The country in the palm of the hand: who holds what, and the way to every quarter that is open. */
export default function Harita({ player, semte }: { player: Player; semte: (id: NeighborhoodId) => void }) {
  const { d, para, yuzde } = useDil();
  const { boya, renk } = useSahne();
  const rivals = useGame((s) => s.rivals);
  const kap = useRef<HTMLDivElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const [en, setEn] = useState(0);
  const [ulke, setUlke] = useState(() => !istanbulda(player.neighborhood));
  const [turkiye, setTurkiye] = useState<Sayfa | null>(null);
  const sayfa = ulke ? turkiye : ISTANBUL;
  const paylar = HOOD_IDS.map((id) => Math.floor(player.turf[id] ?? 0)).join();
  const kilit = HOOD_IDS.map((id) => (semtAcik(player, id) ? 0 : 1)).join();

  useEffect(() => {
    if (!ulke || turkiye) return;
    let kapandi = false;
    void import("@/components/game/sehir/turkiye").then(
      (m) => kapandi || setTurkiye(m.TURKIYE),
      () => kapandi || setUlke(false),
    );
    return () => void (kapandi = true);
  }, [ulke, turkiye]);

  const gorus = useMemo<Gorus | null>(() => {
    if (!en || !sayfa) return null;
    const k = sayfa.hepsi(en, BOY);
    const s = Math.min(en / (k.x1 - k.x0), BOY / ((k.z1 - k.z0) * BASIK));
    return { kam: { x: (k.x0 + k.x1) / 2, z: (k.z0 + k.z1) / 2, s }, w: en, h: BOY, dpr: Math.min(2, window.devicePixelRatio || 1), cx: en / 2, cy: BOY / 2, alt: BOY };
  }, [en, sayfa]);

  useEffect(() => {
    const e = kap.current!;
    const g = new ResizeObserver(() => setEn(Math.round(e.clientWidth)));
    g.observe(e);
    return () => g.disconnect();
  }, []);

  useEffect(() => {
    const c = tuval.current;
    if (!c || !gorus || !sayfa) return;
    // the app slides in first, then the map is drawn
    const z = window.setTimeout(() => {
      c.width = Math.round(gorus.w * gorus.dpr);
      c.height = Math.round(gorus.h * gorus.dpr);
      const ctx = c.getContext("2d");
      if (!ctx) return;
      let cizer = cizerler.get(sayfa.ad);
      if (!cizer) cizerler.set(sayfa.ad, (cizer = new Cizer(sayfa.veri)));
      cizer.ciz(ctx, {
        d: { kontrol: paylar.split(",").map((v) => Number(v) / 100), benim: renk, patron: patronRenkleri(boya), secili: 0, kilit: kilit.split(",").map(Number) },
        gorus,
      });
      c.dataset.hazir = "";
    }, 40);
    return () => window.clearTimeout(z);
  }, [gorus, sayfa, paylar, kilit, renk, boya]);

  const bas = (o: React.PointerEvent) => {
    if (!gorus || !sayfa) return;
    const r = tuval.current!.getBoundingClientRect();
    const x = (o.clientX - r.left - gorus.cx) / gorus.kam.s + gorus.kam.x;
    const z = (o.clientY - r.top - gorus.cy) / (gorus.kam.s * BASIK) + gorus.kam.z;
    const id = sayfa.semtler.find((q) => icinde(coz(sayfa.veri.semt[q]!), x, z));
    if (id && semtAcik(player, id)) semte(id);
  };

  return (
    <>
      <div className="cete-tel-sayfa" role="group" aria-label={d("Harita", "Map", "Mapa")}>
        <button type="button" aria-pressed={!ulke} onClick={() => setUlke(false)}>
          {d("İstanbul", "Istanbul", "Stambuł")}
        </button>
        <button type="button" aria-pressed={ulke} onClick={() => setUlke(true)}>
          {d("Türkiye", "Türkiye", "Turcja")}
        </button>
      </div>
      <div className="cete-tel-harita" ref={kap} style={{ height: BOY }}>
        <canvas ref={tuval} onPointerUp={bas} aria-hidden="true" />
        {gorus && sayfa?.ad === "istanbul"
          ? sayfa.semtler.map((id) => {
              const [x, z] = sayfa.yer(id)!;
              return (
                <span
                  key={id}
                  style={{ left: gorus.cx + (x - gorus.kam.x) * gorus.kam.s, top: gorus.cy + (z - gorus.kam.z) * gorus.kam.s * BASIK }}
                  lang="tr"
                  aria-hidden="true"
                >
                  {hoodName(id)}
                </span>
              );
            })
          : null}
      </div>
      <p className="cete-not">{ulke ? "Natural Earth · GeoNames" : "© OpenStreetMap"}</p>
      {acilisSirasi(player.neighborhood)
        .filter((c) => ulke || c.id === "istanbul")
        .map((c) =>
          sehirAcik(player, c.id) ? (
            <section key={c.id} className="cete-tel-il">
              <h3 lang="tr">{c.name}</h3>
              <ul className="cete-tel-semtler">
                {c.semtler.map((id) => {
                  const pay = Math.floor(player.turf[id] ?? 0);
                  return (
                    <li key={id}>
                      <button type="button" onClick={() => semte(id)}>
                        <span className="ad" lang="tr">
                          {hoodName(id)}
                        </span>
                        <b>{yuzde(pay)}</b>
                        <Dolgu oran={pay / 100} className="semt" />
                        <small>
                          {para(turfHourlyOf(player, id))}
                          {d("/saat", "/hour", "/godz.")} · {d("Aktif rakip", "Active rivals", "Aktywni rywale")}:{" "}
                          {rivals.filter((r) => r.hood === id && r.alive && r.hospitalTicks === 0).length}
                        </small>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : (
            <p key={c.id} className="cete-tel-kapali">
              <Simge ad="kilit" />
              <span lang="tr">{c.name}</span>
              <small>
                {d(
                  `${acilisKidemi(player.neighborhood, c.id)}. kıdemde açılır`,
                  `opens at level ${acilisKidemi(player.neighborhood, c.id)}`,
                  `od poziomu ${acilisKidemi(player.neighborhood, c.id)}`,
                )}
              </small>
            </p>
          ),
        )}
    </>
  );
}
