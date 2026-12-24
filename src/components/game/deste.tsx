import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MutableRefObject,
  type ReactNode,
} from "react";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Simge, type SimgeAdi } from "./simge";

export interface DesteBasligi {
  id: string;
  ad: ReactNode;
  /** What stands before the name; the word is only written out where there is room, and always read out. */
  ust?: { soz: string; no: string };
  yuz?: ReactNode;
}

/** The card a pile was left at, for as long as the page is open. */
const kalinan = new Map<string, string>();

/** The piles on the screen now. */
const acik = new Map<string, (kart: string) => void>();
/** Opens a pile at this card: now if it lies on the screen, or when it is opened next. */
export function kartaGit(ad: string, kart: string) {
  const git = acik.get(ad);
  if (git) git(kart);
  else kalinan.set(ad, kart);
}

const az = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const kartlari = (s: HTMLElement | null) => [...(s?.querySelectorAll<HTMLElement>("[data-kart]") ?? [])];
/** Where the strip has to stand for this poster to be the first one in sight. */
const solu = (s: HTMLElement, k: HTMLElement) =>
  k.offsetLeft -
  (parseFloat(getComputedStyle(s).scrollPaddingLeft) || 0) -
  (parseFloat(getComputedStyle(k).scrollMarginLeft) || 0);
function enYakini(s: HTMLElement) {
  let iyi: HTMLElement | null = null;
  let fark = Infinity;
  for (const k of kartlari(s)) {
    const f = Math.abs(solu(s, k) - s.scrollLeft);
    if (f < fark) {
      fark = f;
      iyi = k;
    }
  }
  return iyi;
}

/**
 * Posters on the shutter, side by side. One finger, a wheel, two arrows or the tab key move along them;
 * the words above jump from pile to pile. Says which poster is in front so the city can look at its place.
 */
export function Deste({
  ad,
  basliklar,
  ilk,
  onOdak,
  komut,
  children,
}: {
  ad: string;
  basliklar: readonly DesteBasligi[];
  /** The card to open with when the visitor has not been here yet. */
  ilk?: string;
  onOdak?: (kart: string, grup: string) => void;
  komut?: MutableRefObject<((kart: string) => void) | null>;
  children: ReactNode;
}) {
  const { lang } = useLang();
  const serit = useRef<HTMLDivElement>(null);
  const klasor = useRef<HTMLDivElement>(null);
  const odak = useRef("");
  const hedef = useRef<{ kart: HTMLElement; son: number } | null>(null);
  const haber = useRef(onOdak);
  haber.current = onOdak;
  const bekle = useRef(0);
  const acilis = useRef(ilk);
  const [aktif, setAktif] = useState(basliklar[0]?.id ?? "");
  const [uc, setUc] = useState({ bas: true, son: false });

  const one = useCallback(
    (k: HTMLElement | null | undefined, hemen = false) => {
      const id = k?.dataset.kart;
      if (!k || !id || id === odak.current) return;
      serit.current?.querySelector("[data-odak]")?.removeAttribute("data-odak");
      k.dataset.odak = "";
      odak.current = id;
      kalinan.set(ad, id);
      const grup = k.closest<HTMLElement>("[data-grup]")?.dataset.grup ?? "";
      setAktif(grup);
      // the camera waits until the finger has made up its mind
      window.clearTimeout(bekle.current);
      bekle.current = window.setTimeout(() => haber.current?.(id, grup), hemen ? 0 : 130);
    },
    [ad],
  );

  const git = useCallback(
    (k: HTMLElement | null | undefined, ani = false) => {
      const s = serit.current;
      if (!s || !k) return;
      hedef.current = { kart: k, son: performance.now() + 700 };
      s.scrollTo({ left: Math.max(0, solu(s, k)), behavior: ani || az() ? "instant" : "smooth" });
      one(k, ani);
    },
    [one],
  );

  const adim = useCallback(
    (kac: number) => {
      const s = serit.current!;
      const hepsi = kartlari(s);
      const h = hedef.current && hedef.current.son > performance.now() ? hedef.current.kart : enYakini(s);
      const i = hepsi.indexOf(h!);
      const son = s.scrollWidth - s.clientWidth;
      let j = Math.max(0, Math.min(hepsi.length - 1, i + kac));
      // several posters fit on a wide screen: do not count the ones that are already at the end
      while (kac > 0 && j > i + 1 && solu(s, hepsi[j - 1]!) >= son) j--;
      git(hepsi[j]);
    },
    [git],
  );

  // the pile opens where it was left
  useLayoutEffect(() => {
    const hepsi = kartlari(serit.current);
    odak.current = "";
    const bul = (id?: string) => hepsi.find((x) => x.dataset.kart === id);
    const dar = (serit.current?.clientWidth ?? 0) < DAR;
    const k = bul(kalinan.get(ad)) ?? bul(acilis.current) ?? (dar ? hepsi.find((x) => x.matches(ISLI)) : null) ?? hepsi[0];
    git(k, true);
    // what stands before it stays in sight where there is room for both
    const s = serit.current;
    if (s && k && k.offsetLeft + k.offsetWidth < s.clientWidth) s.scrollLeft = 0;
    return () => window.clearTimeout(bekle.current);
  }, [ad, git]);

  // the console is only as tall as the pile in front needs; the rest is the city's. Where several piles lie
  // side by side it makes room for all of them, as long as the city keeps its half
  const boyla = useCallback(() => {
    const s = serit.current;
    const g = s?.querySelector<HTMLElement>(`[data-grup="${CSS.escape(aktif)}"]`);
    if (!s || !g) return;
    let boy = 0;
    let hepsi = 0;
    for (const k of kartlari(s)) {
      const [govde, ayak] = k.children as unknown as HTMLElement[];
      const son = govde?.lastElementChild as HTMLElement | null;
      if (!govde || !son) continue;
      const dip = parseFloat(getComputedStyle(govde).paddingBottom) || 0;
      const bu = son.offsetTop + son.offsetHeight + dip + (ayak?.offsetHeight ?? 0);
      hepsi = Math.max(hepsi, bu);
      if (g.contains(k)) boy = Math.max(boy, bu);
    }
    if (s.clientWidth > 760) boy = Math.max(boy, Math.min(hepsi, window.innerHeight * 0.44));
    if (boy) s.style.setProperty("--boy", `${Math.ceil(boy)}px`);
  }, [aktif]);
  useLayoutEffect(boyla);

  useEffect(() => {
    const kart = (id: string) => git(kartlari(serit.current).find((k) => k.dataset.kart === id));
    acik.set(ad, kart);
    if (komut) komut.current = kart;
    return () => {
      acik.delete(ad);
      if (komut) komut.current = null;
    };
  }, [ad, komut, git]);

  useEffect(() => {
    const s = serit.current!;
    let kare = 0;
    let fare = false;
    // a card that has more to read says so at its lower edge
    const suruyor = (g: HTMLElement) => g.scrollHeight - g.clientHeight - g.scrollTop > 6;
    const devam = (l: HTMLElement[]) => {
      // all are measured first and marked after: a mark between two measures lays the page out again
      const evet = l.map(suruyor);
      l.forEach((g, i) => g.toggleAttribute("data-devam", evet[i]));
    };
    const okundu = (e: Event) => {
      const g = e.target as HTMLElement;
      if (g !== s && g.classList.contains("cete-govde")) devam([g]);
    };
    const uclar = () => {
      const bas = s.scrollLeft < 8;
      const son = s.scrollLeft > s.scrollWidth - s.clientWidth - 8;
      setUc((u) => (u.bas === bas && u.son === son ? u : { bas, son }));
    };
    const kaydi = () => {
      if (kare) return;
      kare = requestAnimationFrame(() => {
        kare = 0;
        uclar();
        if (hedef.current && hedef.current.son > performance.now()) return;
        hedef.current = null;
        if (!fare) one(enYakini(s));
      });
    };
    let top = 0;
    let an = 0;
    let adimAn = 0;
    const teker = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      const k = (e.target as Element).closest<HTMLElement>(".cete-govde");
      if (k && k.scrollHeight > k.clientHeight + 2) {
        const dip = k.scrollTop + k.clientHeight >= k.scrollHeight - 2;
        if (e.deltaY > 0 ? !dip : k.scrollTop > 0) return;
      }
      e.preventDefault();
      if (e.timeStamp - an > 240) top = 0;
      an = e.timeStamp;
      top += e.deltaMode === 1 ? e.deltaY * 34 : e.deltaY;
      if (Math.abs(top) < 42 || e.timeStamp - adimAn < 95) return;
      adimAn = e.timeStamp;
      adim(Math.sign(top));
      top = 0;
    };
    const ustu = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      fare = true;
      one((e.target as Element).closest<HTMLElement>("[data-kart]"));
    };
    const cikti = () => void (fare = false);
    const odakta = (e: FocusEvent) => one((e.target as Element).closest<HTMLElement>("[data-kart]"));
    s.addEventListener("scroll", kaydi, { passive: true });
    s.addEventListener("scroll", okundu, { passive: true, capture: true });
    s.addEventListener("wheel", teker, { passive: false });
    s.addEventListener("pointerover", ustu);
    s.addEventListener("pointerleave", cikti);
    s.addEventListener("focusin", odakta);
    let en = s.clientWidth;
    const g = new ResizeObserver(() => {
      uclar();
      devam([...s.querySelectorAll<HTMLElement>(".cete-govde")]);
      if (s.clientWidth === en) return;
      en = s.clientWidth;
      boyla();
    });
    g.observe(s);
    return () => {
      cancelAnimationFrame(kare);
      g.disconnect();
      s.removeEventListener("scroll", kaydi);
      s.removeEventListener("wheel", teker);
      s.removeEventListener("pointerover", ustu);
      s.removeEventListener("pointerleave", cikti);
      s.removeEventListener("focusin", odakta);
    };
  }, [one, adim, boyla]);

  // the word of the open pile stays in sight
  const acildi = useRef(false);
  const ortala = useCallback((ani: boolean) => {
    const kap = klasor.current;
    const b = kap?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!kap || !b) return;
    const x = b.offsetLeft - (kap.clientWidth - b.offsetWidth) / 2;
    kap.scrollTo({ left: Math.max(0, x), behavior: ani || az() ? "instant" : "smooth" });
  }, []);
  // a pile that leaves (a contract that is closed) moves the other words along
  const sira = basliklar.map((b) => b.id).join();
  useEffect(() => {
    // the first look is no journey
    ortala(!acildi.current);
    const z = window.setTimeout(() => (acildi.current = true), 400);
    return () => window.clearTimeout(z);
  }, [aktif, sira, ortala]);
  // words measured in a borrowed typeface are measured again in their own
  useEffect(() => {
    const yazi = document.fonts;
    if (!yazi) return;
    const yeniden = () => {
      boyla();
      ortala(true);
    };
    yazi.addEventListener("loadingdone", yeniden);
    return () => yazi.removeEventListener("loadingdone", yeniden);
  }, [boyla, ortala]);

  const sec = (b: DesteBasligi) => {
    const s = serit.current;
    const g = s?.querySelector<HTMLElement>(`[data-grup="${b.id}"]`);
    // where only one card fits, the one with something to do comes first; the page of words stands before it
    git(g?.querySelector<HTMLElement>(s && s.clientWidth < DAR ? ISLI : "[data-kart]") ?? g?.querySelector<HTMLElement>("[data-kart]"));
  };
  const cok = () => Math.max(1, Math.floor((serit.current!.clientWidth - 90) / 320));

  return (
    <div className="cete-deste">
      <div className="cete-levha">
        <div className="cete-klasor" ref={klasor}>
          {basliklar.map((b) => (
            <button key={b.id} type="button" aria-pressed={aktif === b.id} onClick={() => sec(b)}>
              {b.yuz}
              <span>
                {b.ust ? (
                  <small>
                    <span className="soz">{b.ust.soz} </span>
                    {b.ust.no}{" "}
                  </small>
                ) : null}
                {b.ad}
              </span>
            </button>
          ))}
        </div>
        <div className="cete-oklar">
          <button
            type="button"
            className="cete-yuvarlak"
            disabled={uc.bas}
            onClick={() => adim(-cok())}
            aria-label={lang === "pl" ? "Poprzednie" : lang === "en" ? "Previous" : "Öncekiler"}
          >
            <Simge ad="geri" />
          </button>
          <button
            type="button"
            className="cete-yuvarlak"
            disabled={uc.son}
            onClick={() => adim(cok())}
            aria-label={lang === "pl" ? "Następne" : lang === "en" ? "Next" : "Sonrakiler"}
          >
            <Simge ad="ileri" />
          </button>
        </div>
      </div>
      <div className="cete-serit cete-in" ref={serit} key={ad}>
        {children}
      </div>
    </div>
  );
}

/** A stage narrower than this shows one card at a time. */
const DAR = 620;
const ISLI = "[data-kart]:not(.cete-kapak)";
/** What a page of words is about, engraved into its corner. */
const FILIGRAN: Record<string, SimgeAdi> = {
  "kapak-semt": "sokak",
  "kapak-sokak": "racon",
  "kapak-hayat": "hayat",
};

/** One pile. Its name is read out; the eye sees it on the sign above. */
export function Grup({ id, ad, gizli = true, children }: { id: string; ad: string; gizli?: boolean; children: ReactNode }) {
  return (
    <section className="cete-grup" data-grup={id} aria-label={ad}>
      {gizli ? <h2 className="cete-gizli">{ad}</h2> : null}
      {children}
    </section>
  );
}

export function Kart({
  id,
  tur,
  kapak,
  ayak,
  className,
  style,
  children,
  ...rest
}: {
  id: string;
  tur?: "is" | "semt" | "genis" | "kisi" | "mekan" | "dar";
  /** Painted on the shutter instead of printed on paper. */
  kapak?: boolean;
  /** What to do here: stays at the foot of the poster however much is written above it. */
  ayak?: ReactNode;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
} & Record<`data-${string}`, string | boolean | number | undefined>) {
  return (
    <article
      className={cn("cete-kart", kapak && "cete-kapak", className)}
      data-kart={id}
      data-tur={tur}
      style={style}
      {...rest}
    >
      <div className="cete-govde">{children}</div>
      {FILIGRAN[id] ? <Simge ad={FILIGRAN[id]} className="cete-filigran" /> : null}
      {ayak ? <div className="cete-dugmeler">{ayak}</div> : null}
    </article>
  );
}

/** A bar that fills. */
export const Dolgu = ({ oran, className }: { oran: number; className?: string }) => (
  <div className={cn("cete-dolgu", className)} aria-hidden="true">
    <i style={{ transform: `scaleX(${Math.max(0, Math.min(1, oran))})` }} />
  </div>
);
