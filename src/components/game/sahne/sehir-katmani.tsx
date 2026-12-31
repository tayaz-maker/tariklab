import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useLang } from "@/lib/i18n";
import { Simge } from "../simge";
import { sahne, type Yer } from "./sahne";

const AZ = "(prefers-reduced-motion: reduce)";

/** The map itself: lives on the page as long as the game does, whichever screen is open. */
export function SehirKatmani() {
  const tuval = useRef<HTMLCanvasElement>(null);
  const yazi = useRef<HTMLCanvasElement>(null);
  const { lang } = useLang();
  const [gorundu, setGorundu] = useState(false);

  useEffect(() => sahne.dil(lang === "en" ? 1 : lang === "pl" ? 2 : 0), [lang]);

  useEffect(() => {
    const c = tuval.current;
    const y = yazi.current;
    if (!c || !y) return;
    let iptal = false;
    let sok = () => {};
    const kur = async () => {
      const [{ ISTANBUL }, { Adlar }, { Atlas }] = await Promise.all([
        import("../sehir/adres"),
        import("../sehir/adlar"),
        import("../sehir/atlas"),
      ]);
      if (iptal) return;
      const az = window.matchMedia(AZ);
      const harita = new Atlas(c, ISTANBUL);
      const adlar = new Adlar(y, ISTANBUL);
      const boy = () => {
        adlar.boyut(window.innerWidth, window.innerHeight);
        harita.boyut(window.innerWidth, window.innerHeight);
      };
      const sakinlik = () => {
        harita.sakin = adlar.sakin = az.matches;
      };
      sakinlik();
      boy();
      sahne.tak(harita, ISTANBUL, adlar, () => import("../sehir/turkiye").then((m) => ({ sayfa: m.TURKIYE, ilKutusu: m.ilKutusu })));
      harita.basla();
      window.addEventListener("resize", boy);
      az.addEventListener("change", sakinlik);
      sok = () => {
        window.removeEventListener("resize", boy);
        az.removeEventListener("change", sakinlik);
        sahne.sok(harita);
        harita.yikil();
      };
      await harita.ilk;
      if (!iptal) setGorundu(true);
    };
    // let the first screen paint before the map is drawn
    const bekle = window.setTimeout(() => void kur().catch(() => undefined), 30);
    return () => {
      iptal = true;
      window.clearTimeout(bekle);
      sok();
    };
  }, []);

  return (
    <div className="cete-sehir" data-gorundu={gorundu} aria-hidden="true">
      <canvas ref={tuval} />
      {/* the names lie on a sheet of their own: they stay the same size while the map below comes closer */}
      <canvas ref={yazi} className="cete-yazi" />
    </div>
  );
}

/** A mark on the map that follows its place. */
export function Igne({
  id,
  yer,
  dx = 0,
  dz = 0,
  children,
  one,
}: {
  id: string;
  yer: Yer;
  dx?: number;
  dz?: number;
  /** Stands before the other marks. */
  one?: boolean;
  children: ReactNode;
}) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const e = el.current!;
    sahne.igne(id, e, yer, dx, dz);
    return () => sahne.igneSil(id, e);
  }, [id, yer, dx, dz]);
  return (
    <div ref={el} className="cete-igne" style={one ? { zIndex: 2 } : undefined}>
      {children}
    </div>
  );
}

const PARMAK = 6;

/**
 * The free part of the screen. Tells the map how much of it is free, and lets the visitor drag, pinch and
 * wheel the city. Marks are drawn under it but take their own presses.
 */
export function SahneAlani({
  igneler,
  basPayi = 0,
  children,
}: {
  igneler?: ReactNode;
  /** Pixels taken by a heading: above the city on a phone, beside it on a wide screen. */
  basPayi?: number;
  children?: ReactNode;
}) {
  const alan = useRef<HTMLDivElement>(null);
  const { lang } = useLang();
  const d = (tr: string, en: string, pl: string) => (lang === "pl" ? pl : lang === "en" ? en : tr);
  const gezildi = useSyncExternalStore(
    sahne.dinle,
    () => sahne.gezildi,
    () => false,
  );

  const sayfa = useSyncExternalStore(
    sahne.dinle,
    () => sahne.sayfa,
    () => "istanbul" as const,
  );

  useEffect(() => {
    const e = alan.current!;
    const olc = () => {
      const r = e.getBoundingClientRect();
      // the clock hangs at the top, the news and the ledger at the foot
      const bol = r.height > 230;
      const yanda = basPayi > 0 && r.width > 900;
      const asili = document.querySelector(".cete-hud-alt")?.getBoundingClientRect();
      // the first steps of a new player stay up for long: what he is to look at stands clear of them
      const ipucu = document.querySelector(".cete-ipucu")?.getBoundingClientRect();
      // a telephone beside the city takes its part of it
      const tel = document.querySelector(".cete-tel")?.getBoundingClientRect();
      const telde = tel && tel.left > r.left + 160 && tel.left < r.right ? r.right - tel.left : 0;
      const ustte = !!ipucu && ipucu.top < r.top + r.height / 2;
      const ip = !ipucu || r.height < 150 ? 0 : ustte ? ipucu.bottom - r.top : r.bottom - ipucu.top;
      const bas = basPayi || Math.max(asili ? asili.bottom - r.top : 0, ustte ? ip : 0);
      // the credit of the map stands on top of a band along the foot
      e.style.setProperty("--ipucu", `${ipucu ? Math.round(ipucu.height) : 0}px`);
      sahne.pay({
        ust: Math.round(r.top + (yanda ? 24 : bol ? bas + 10 : r.height > 150 ? bas + 2 : Math.min(bas * 0.6, r.height * 0.3))),
        sol: Math.round(r.left) + (yanda ? 520 : bol ? 30 : 16),
        sag: Math.round(window.innerWidth - r.right + telde) + (bol ? 30 : 50),
        alt: Math.round(window.innerHeight - r.bottom) + Math.max(bol ? 30 : 8, ustte || !ip ? 0 : ip + (bol ? 40 : 30)),
        // in the game the shutter below is solid
        ortuk: document.querySelector(".cete-tezgah") ? Math.max(0, Math.round(window.innerHeight - r.bottom)) : 0,
      });
    };
    olc();
    const g = new ResizeObserver(olc);
    g.observe(e);
    const asili = document.querySelector(".cete-hud-alt");
    if (asili) g.observe(asili);
    window.addEventListener("resize", olc);
    window.addEventListener("cete-alan", olc);
    let sira = 0;
    const degisti = new MutationObserver(() => {
      cancelAnimationFrame(sira);
      sira = requestAnimationFrame(olc);
    });
    const ustu = e.querySelector(".cete-ustu");
    if (ustu) degisti.observe(ustu, { childList: true, subtree: true });

    const parmak = new Map<number, { x: number; y: number }>();
    let basla = { x: 0, y: 0 };
    let suruyor = false;
    const in_ = (o: PointerEvent) => {
      if (o.button) return;
      if (!parmak.size) {
        basla = { x: o.clientX, y: o.clientY };
        suruyor = false;
      }
      parmak.set(o.pointerId, { x: o.clientX, y: o.clientY });
    };
    const git = (o: PointerEvent) => {
      const once = parmak.get(o.pointerId);
      if (!once) {
        if (o.pointerType === "mouse") e.style.cursor = sahne.altinda(o.clientX, o.clientY) ? "pointer" : "";
        return;
      }
      if (!suruyor && parmak.size < 2) {
        if (Math.hypot(o.clientX - basla.x, o.clientY - basla.y) < PARMAK) return;
        suruyor = true;
        e.setPointerCapture?.(o.pointerId);
      }
      const digeri = [...parmak].find(([k]) => k !== o.pointerId)?.[1];
      const pay = parmak.size;
      let olcek = 1;
      if (digeri) {
        const a = Math.hypot(once.x - digeri.x, once.y - digeri.y);
        const b = Math.hypot(o.clientX - digeri.x, o.clientY - digeri.y);
        if (a > 12) olcek = b / a;
        suruyor = true;
      }
      const ox = digeri ? (o.clientX + digeri.x) / 2 : undefined;
      const oy = digeri ? (o.clientY + digeri.y) / 2 : undefined;
      sahne.suz((o.clientX - once.x) / pay, (o.clientY - once.y) / pay, olcek, ox, oy);
      parmak.set(o.pointerId, { x: o.clientX, y: o.clientY });
    };
    const kalk = (o: PointerEvent) => {
      // a press that did not move the map is meant for the district under it
      if (o.type === "pointerup" && parmak.has(o.pointerId) && parmak.size === 1 && !suruyor && !(o.target as Element).closest("button, a"))
        sahne.bas(o.clientX, o.clientY);
      parmak.delete(o.pointerId);
    };
    const teker = (o: WheelEvent) => {
      if ((o.target as Element | null)?.closest(".cete-kaydir")) return;
      o.preventDefault();
      sahne.suz(0, 0, Math.exp(-Math.max(-60, Math.min(60, o.deltaY)) * 0.004), o.clientX, o.clientY);
    };
    e.addEventListener("pointerdown", in_);
    e.addEventListener("pointermove", git);
    e.addEventListener("pointerup", kalk);
    e.addEventListener("pointercancel", kalk);
    e.addEventListener("wheel", teker, { passive: false });
    return () => {
      g.disconnect();
      degisti.disconnect();
      cancelAnimationFrame(sira);
      window.removeEventListener("resize", olc);
      window.removeEventListener("cete-alan", olc);
      e.removeEventListener("pointerdown", in_);
      e.removeEventListener("pointermove", git);
      e.removeEventListener("pointerup", kalk);
      e.removeEventListener("pointercancel", kalk);
      e.removeEventListener("wheel", teker);
    };
  }, [basPayi]);

  return (
    <div ref={alan} className="cete-alan">
      <div className="cete-igneler">{igneler}</div>
      <div className="cete-ustu">
        {children}
        <div className="cete-yaklas">
          <button type="button" onClick={() => sahne.yakinlas(1.5)} aria-label={d("Yakınlaştır", "Zoom in", "Przybliż")}>
            <Simge ad="arti" />
          </button>
          <button type="button" onClick={() => sahne.yakinlas(1 / 1.5)} aria-label={d("Uzaklaştır", "Zoom out", "Oddal")}>
            <Simge ad="eksi" />
          </button>
        </div>
        {gezildi ? (
          <button
            type="button"
            className="cete-orta-dugme cete-yuvarlak"
            onClick={sahne.don}
            aria-label={d("Haritayı ortala", "Centre the map", "Wyśrodkuj mapę")}
          >
            <Simge ad="orta" />
          </button>
        ) : null}
        <a
          className="cete-osm"
          href={sayfa === "istanbul" ? "https://www.openstreetmap.org/copyright" : "https://www.naturalearthdata.com"}
          target="_blank"
          rel="noreferrer"
        >
          {sayfa === "istanbul" ? "© OpenStreetMap" : "Natural Earth · GeoNames"}
        </a>
      </div>
    </div>
  );
}
