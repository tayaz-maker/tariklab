import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { GAME_CATEGORIES, GAMES, type CatalogGame, type GameCategory } from "@/lib/games";
import { catalogEntry, useLang } from "@/lib/i18n";
import { DOORS, LEAVES, doorPhoto, doorStyle, leafStyle } from "./doors";
import { HALL_DOORS } from "./hall";
import { LanguageToggle } from "./language-toggle";
import { LIGHTS_OUT, openDoor, warmDoor } from "./opening";
import "./portal.css";

const LAST_KEY = "tariklab.portal.son";
const PLACE_KEY = "tariklab.portal.yer";

const read = (storage: "localStorage" | "sessionStorage", key: string) => {
  try {
    return window[storage].getItem(key);
  } catch {
    return null;
  }
};
const write = (storage: "localStorage" | "sessionStorage", key: string, value: string) => {
  try {
    window[storage].setItem(key, value);
  } catch {
    /* private mode: nothing is remembered */
  }
};

/** Remembers the shelf and lets the door of the game open over both pages; the page changes when the lights are out. */
function useEnter() {
  const navigate = useNavigate();
  const { lang } = useLang();
  return (game: CatalogGame, photo?: HTMLImageElement | null) => {
    const href = game.href ?? "/";
    write("localStorage", LAST_KEY, game.slug);
    write("sessionStorage", PLACE_KEY, String(Math.round(window.scrollY)));
    const dark = openDoor({ slug: game.slug, title: catalogEntry(lang, game.slug, game).title, href }, photo);
    window.setTimeout(() => void navigate({ to: href }), dark ? LIGHTS_OUT : 0);
  };
}

/** One place for the game's route, shared by the doors and the "right now" line. */
function GameLink({
  game,
  label,
  className,
  children,
}: {
  game: CatalogGame;
  label: string;
  className: string;
  children: ReactNode;
}) {
  const enter = useEnter();
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    enter(game, event.currentTarget.querySelector("img"));
  };
  const shared = {
    "aria-label": label,
    className,
    onClick,
    onPointerEnter: () => warmDoor(game.slug),
    onFocus: () => warmDoor(game.slug),
  };
  if (game.slug === "social-engine")
    return (
      <Link to="/oyna/social-engine" {...shared}>
        {children}
      </Link>
    );
  if (game.slug === "cete-savaslari")
    return (
      <Link to="/cete-savaslari" {...shared}>
        {children}
      </Link>
    );
  return (
    <Link to="/oyna/$slug" params={{ slug: game.href?.startsWith("/oyna/") ? game.href.slice("/oyna/".length) : game.slug }} {...shared}>
      {children}
    </Link>
  );
}

/** A photographed door. Under a hand it stands ajar, and the light of the game falls through the crack. */
function DoorPicture({ slug }: { slug: string }) {
  const door = DOORS[slug];
  const image = useRef<HTMLImageElement>(null);
  // The leaves are cut from the photograph, so they wait for it; that way only the doors in sight are fetched.
  const [there, setThere] = useState(false);
  useEffect(() => setThere(Boolean(image.current?.complete)), []);
  if (!door) return <span className="door-photo" />;
  const photo = doorPhoto(slug, 640);
  return (
    <span className="door-photo" data-kind={door.kind} style={doorStyle(door) as CSSProperties}>
      <span className="door-square">
        <img ref={image} src={photo} alt="" width={640} height={640} loading="lazy" decoding="async" onLoad={() => setThere(true)} />
        {there ? (
          <span className="door-gap">
            <span className="door-light" />
            {LEAVES[door.kind].map(([x, width]) => (
              <span key={x} className="door-leaf" style={leafStyle(door, photo, x, width)} />
            ))}
            {door.kind === "eye" ? (
              <span className="door-iris" style={leafStyle(door, photo, 0, 1)}>
                <span className="door-pupil" />
              </span>
            ) : null}
          </span>
        ) : null}
      </span>
    </span>
  );
}

function GameDoor({ game, index, off }: { game: CatalogGame; index: number; off: boolean }) {
  const { lang, t } = useLang();
  const { title, subtitle } = catalogEntry(lang, game.slug, game);
  return (
    <li className="door-card" data-off={off || undefined} style={{ "--i": index } as CSSProperties}>
      <GameLink game={game} className="door-link" label={t("portal.openGame", `${game.title} oyununu aç`, { title })}>
        <DoorPicture slug={game.slug} />
        <h3 className="door-title">{title}</h3>
        <p className="door-text">{subtitle}</p>
      </GameLink>
    </li>
  );
}

/** Turkish source lines for the "right now" line; EN/PL live in i18n.ts. */
const NOW_LINES: Record<string, string> = {
  apartman: "Apartmanda toplantı gecesi; asansör yine ses yapıyor",
  "son-kasaba": "Dalıyarak'ta muhtarlık defteri açıldı",
  racon: "Avlu semtinde kahve demlendi, masalar doldu",
  hanedanian: "Yazhisar'da kurultay ateşi yakıldı",
  "tc-sim": "Kadıköy'de vapur kalkıyor; yeni hafta başladı",
  "tc-sim-boardworld": "Oyun Mahallesi'nde dükkânlar kepenk açıyor",
  fetret: "Amasya'da divan toplandı; Bursa'dan haber var",
  "social-engine": "Daramcık'ta simitçi tezgâhını kurdu",
  "cete-savaslari": "Eyüp'te neonlar yandı, gece başlıyor",
};

function calm() {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function RightNow({ games, minute }: { games: CatalogGame[]; minute: number | null }) {
  const { t } = useLang();
  const lines = games.filter((game) => NOW_LINES[game.slug]);
  const [step, setStep] = useState(0);
  const [out, setOut] = useState(false);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (lines.length < 2 || held || calm()) return;
    let swap = 0;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setOut(true);
      swap = window.setTimeout(() => {
        setStep((i) => i + 1);
        setOut(false);
      }, 420);
    }, 5600);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(swap);
    };
  }, [lines.length, held]);
  const game = lines[((minute ?? 0) + step) % Math.max(1, lines.length)];
  if (!game) return null;
  const text = t(`portal.now.${game.slug}`, NOW_LINES[game.slug]);
  return (
    <p
      className="portal-now"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <span className="portal-now-dot" aria-hidden="true" />
      <span className="portal-now-kicker">{t("portal.now", "Şu an")}</span>
      <GameLink game={game} label={text} className={`portal-now-text ${out || minute === null ? "is-out" : ""}`}>
        {text}
      </GameLink>
    </p>
  );
}

/** Where a door stands in the wide and in the tall photograph; portal.css picks the one that is shown. */
function hallSpot(photo: "wide" | "tall", box: { left: string; top: string; width: string; height: string }) {
  return Object.fromEntries(Object.entries(box).map(([side, value]) => [`--${photo}-${side}`, value]));
}

/** The hall leans a little towards the hand, and its lamps are never quite still. */
function useHall() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const hall = ref.current;
    if (!hall || calm() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const move = (event: PointerEvent) => {
      x = event.clientX / window.innerWidth - 0.5;
      y = event.clientY / window.innerHeight - 0.5;
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        hall.style.setProperty("--lean-x", x.toFixed(3));
        hall.style.setProperty("--lean-y", y.toFixed(3));
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);
  return ref;
}

/** Without a mouse the doors in the middle of the screen stand ajar while one scrolls past. */
function useDoorsInPassing() {
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = ref.current;
    if (!list || calm() || window.matchMedia("(hover: hover)").matches || !("IntersectionObserver" in window)) return;
    const watcher = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.target.toggleAttribute("data-near", entry.isIntersecting)),
      { rootMargin: "-42% 0px -42% 0px" },
    );
    list.querySelectorAll(".door-photo").forEach((door) => watcher.observe(door));
    return () => watcher.disconnect();
  }, []);
  return ref;
}

/** Back from a game one stands where one left. */
function useReturn() {
  useEffect(() => {
    const place = Number(read("sessionStorage", PLACE_KEY));
    if (place > 0) window.scrollTo(0, place);
    try {
      window.sessionStorage.removeItem(PLACE_KEY);
    } catch {
      /* nothing was remembered */
    }
  }, []);
}

export function PortalHome() {
  const { lang, t } = useLang();
  const enter = useEnter();
  const hall = useHall();
  const doors = useDoorsInPassing();
  const [shelf, setShelf] = useState<GameCategory | null>(null);
  useReturn();
  const active = GAMES.filter((g) => g.status === "live");
  const soon = GAMES.filter((g) => g.status === "soon");
  const shelves = GAME_CATEGORIES.map(({ id, slugs }) => ({
    id,
    games: slugs.flatMap((slug) => active.filter((game) => game.slug === slug)),
  })).filter(({ games }) => games.length > 0);
  // A game that has no shelf yet stands at the end instead of missing.
  const games = [...new Set([...shelves.flatMap((one) => one.games), ...active])];
  const shelfTitle = (id: GameCategory) =>
    t(
      `portal.category.${id}`,
      {
        strategy: "Strateji & Güç",
        life: "Hayat & Yönetim",
        dossier: "Dosya & Soruşturma",
        tabletop: "Kart & Masa",
      }[id],
    );
  // Only the browser knows which game was played last and what time it is; the server leaves these places empty.
  const [here, setHere] = useState<{ last: string | null; now: number } | null>(null);
  useLayoutEffect(() => setHere({ last: read("localStorage", LAST_KEY), now: Date.now() }), []);
  const lastGame = active.find((game) => game.slug === here?.last);
  const first = lastGame ?? active[Math.floor((here?.now ?? 0) / 86400000) % active.length];
  const any = () => {
    const others = active.filter((game) => game !== lastGame);
    enter(others[Math.floor(Math.random() * others.length)]);
  };
  return (
    <div className="home" lang={lang}>
      <header className="home-bar">
        <a className="home-logo" href="#top" aria-label="TarikLab">
          <img src="/brand/app-mark.svg" alt="" width={48} height={48} className="portal-mark" />
          <span className="portal-wordmark">TARIKLAB</span>
        </a>
        <nav className="home-nav">
          <a href="#active-games">{t("portal.games", "Oyunlar")}</a>
          <a href="/credits.html">{t("portal.sources", "Kaynaklar")}</a>
        </nav>
        <LanguageToggle className="home-lang" />
      </header>
      <main>
        <section className="hall" ref={hall}>
          <div className="hall-plane">
            <picture>
              <source media="(max-aspect-ratio: 4/5)" srcSet="/brand/salon-dik.webp" width={1080} height={1920} />
              <img src="/brand/salon-genis.webp" alt="" width={2240} height={1260} fetchPriority="high" className="hall-photo" />
            </picture>
            <div className="hall-doors" aria-hidden="true">
              {HALL_DOORS.map(({ slug, box, shape, tall }) => {
                const game = active.find((one) => one.slug === slug);
                if (!game) return null;
                return (
                  <button
                    key={slug}
                    type="button"
                    tabIndex={-1}
                    data-far={tall ? undefined : ""}
                    style={{ ...hallSpot("wide", box), ...(tall && hallSpot("tall", tall)), "--door-light": DOORS[slug].light, "--door-shape": shape } as CSSProperties}
                    onPointerEnter={() => warmDoor(slug)}
                    onClick={() => enter(game)}
                  >
                    <span>{catalogEntry(lang, slug, game).title}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="hall-shade" aria-hidden="true" />
          <div className="hall-dust" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
          <div className="hall-words">
            <h1>{t("home.title", "Ne oynasam?")}</h1>
            <p>{t("home.lead", "On oyun, hepsi tarayıcıda. Üyelik gerekmez, kayıtların bu cihazda durur.")}</p>
            <div className="hall-acts" data-wait={!here || undefined}>
              <button type="button" className="hall-go" onPointerEnter={() => warmDoor(first.slug)} onClick={() => enter(first)}>
                <small>{lastGame ? t("home.continue", "Devam et") : t("home.today", "Günün oyunu")}</small>
                {catalogEntry(lang, first.slug, first).title}
              </button>
              <button type="button" className="hall-any" onClick={any}>
                {t("home.any", "Rastgele bir kapı aç")}
              </button>
            </div>
            <RightNow games={active} minute={here && Math.floor(here.now / 60000)} />
          </div>
        </section>
        <section className="shelf" aria-labelledby="active-games">
          <div className="shelf-head">
            <h2 id="active-games">{t("portal.games", "Oyunlar")}</h2>
            <div className="shelf-tabs" role="group" aria-label={t("portal.games", "Oyunlar")}>
              <button type="button" aria-pressed={shelf === null} onClick={() => setShelf(null)}>
                {t("home.all", "Hepsi")} <small>{games.length}</small>
              </button>
              {shelves.map(({ id, games: some }) => (
                <button key={id} type="button" aria-pressed={shelf === id} onClick={() => setShelf(shelf === id ? null : id)}>
                  {shelfTitle(id)} <small>{some.length}</small>
                </button>
              ))}
            </div>
          </div>
          <ul className="doors" ref={doors}>
            {games.map((game, index) => (
              <GameDoor
                key={game.slug}
                game={game}
                index={index}
                off={shelf !== null && !shelves.some((one) => one.id === shelf && one.games.includes(game))}
              />
            ))}
          </ul>
          {soon.length > 0 && (
            <p className="shelf-soon">
              <b>{t("portal.soon", "Yakında")}</b> {soon.map((game) => catalogEntry(lang, game.slug, game).title).join(", ")}
            </p>
          )}
        </section>
      </main>
      <footer className="home-foot">
        <p>
          {t("portal.lab", "Oyun Laboratuvarı")} · {t("footer.rights", "© 2026 TarikLab. Tüm hakları saklıdır.")}
        </p>
        <a href="/credits.html">{t("portal.sources", "Kaynaklar")}</a>
      </footer>
    </div>
  );
}
