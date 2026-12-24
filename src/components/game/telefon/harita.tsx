import { useEffect, useMemo, useRef, useState } from "react";
import { Dolgu } from "@/components/game/deste";
import { useDil } from "@/components/game/dil";
import { useSahne } from "@/components/game/sahne/baglam";
import { patronRenkleri } from "@/components/game/sahne/renk";
import { BASIK, Cizer, type Gorus } from "@/components/game/sehir/harita-cizim";
import { coz, icinde, sehirKutusu, SEMT_SIRA } from "@/components/game/sehir/ortak";
import { NEIGHBORHOODS, turfHourlyOf } from "@/game/data";
import { SEHIR } from "@/game/sehir-veri";
import { useGame } from "@/game/store";
import type { NeighborhoodId, Player } from "@/game/types";

let cizer: Cizer | null = null;
const BOY = 232;

/** The city in the palm of the hand: who holds what, and the way to every district. */
export default function Harita({ player, semte }: { player: Player; semte: (id: NeighborhoodId) => void }) {
  const { d, para, yuzde } = useDil();
  const { boya, renk } = useSahne();
  const rivals = useGame((s) => s.rivals);
  const kap = useRef<HTMLDivElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const [en, setEn] = useState(0);
  const paylar = SEMT_SIRA.map((id) => Math.floor(player.turf[id] ?? 0)).join();

  const gorus = useMemo<Gorus | null>(() => {
    if (!en) return null;
    const k = sehirKutusu(en, BOY);
    const s = Math.min(en / (k.x1 - k.x0), BOY / ((k.z1 - k.z0) * BASIK));
    return { kam: { x: (k.x0 + k.x1) / 2, z: (k.z0 + k.z1) / 2, s }, w: en, h: BOY, dpr: Math.min(2, window.devicePixelRatio || 1), cx: en / 2, cy: BOY / 2, alt: BOY };
  }, [en]);

  useEffect(() => {
    const e = kap.current!;
    const g = new ResizeObserver(() => setEn(Math.round(e.clientWidth)));
    g.observe(e);
    return () => g.disconnect();
  }, []);

  useEffect(() => {
    const c = tuval.current;
    if (!c || !gorus) return;
    // the app slides in first, then the map is drawn
    const z = window.setTimeout(() => {
      c.width = Math.round(gorus.w * gorus.dpr);
      c.height = Math.round(gorus.h * gorus.dpr);
      const ctx = c.getContext("2d");
      if (!ctx) return;
      cizer ??= new Cizer(SEHIR);
      cizer.ciz(ctx, {
        d: { kontrol: paylar.split(",").map((v) => Number(v) / 100), benim: renk, patron: patronRenkleri(boya), secili: 0 },
        gorus,
      });
      c.dataset.hazir = "";
    }, 40);
    return () => window.clearTimeout(z);
  }, [gorus, paylar, renk, boya]);

  const ekranda = (id: NeighborhoodId) => {
    const [x, z] = SEHIR.yer[id];
    return gorus ? { left: gorus.cx + (x - gorus.kam.x) * gorus.kam.s, top: gorus.cy + (z - gorus.kam.z) * gorus.kam.s * BASIK } : { left: 0, top: 0 };
  };
  const bas = (o: React.PointerEvent) => {
    if (!gorus) return;
    const r = tuval.current!.getBoundingClientRect();
    const x = (o.clientX - r.left - gorus.cx) / gorus.kam.s + gorus.kam.x;
    const z = (o.clientY - r.top - gorus.cy) / (gorus.kam.s * BASIK) + gorus.kam.z;
    const id = SEMT_SIRA.find((q) => icinde(coz(SEHIR.semt[q]), x, z));
    if (id) semte(id);
  };

  return (
    <>
      <div className="cete-tel-harita" ref={kap} style={{ height: BOY }}>
        <canvas ref={tuval} onPointerUp={bas} aria-hidden="true" />
        {gorus
          ? NEIGHBORHOODS.map((n) => (
              <span key={n.id} style={ekranda(n.id)} lang="tr" aria-hidden="true">
                {n.name}
              </span>
            ))
          : null}
      </div>
      <p className="cete-not">© OpenStreetMap</p>
      <ul className="cete-tel-semtler">
        {NEIGHBORHOODS.map((n) => {
          const pay = Math.floor(player.turf[n.id] ?? 0);
          return (
            <li key={n.id}>
              <button type="button" onClick={() => semte(n.id)}>
                <span className="ad" lang="tr">
                  {n.name}
                </span>
                <b>{yuzde(pay)}</b>
                <Dolgu oran={pay / 100} className="semt" />
                <small>
                  {para(turfHourlyOf(player, n.id))}
                  {d("/saat", "/hour", "/godz.")} · {d("Aktif rakip", "Active rivals", "Aktywni rywale")}:{" "}
                  {rivals.filter((r) => r.hood === n.id && r.alive && r.hospitalTicks === 0).length}
                </small>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
