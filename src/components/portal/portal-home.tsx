import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { GAME_CATEGORIES, GAMES, type CatalogGame, type GameCategory } from "@/lib/games";
import { catalogEntry, useLang } from "@/lib/i18n";
import { bookPhoto, bookSpine } from "./books";
import { LanguageToggle } from "./language-toggle";
import { Life } from "./life";
import { LIGHTS_OUT, openBook, warmBook } from "./opening";
import "./portal.css";

const LAST_KEY = "tariklab.portal.son";
const PLACE_KEY = "tariklab.portal.yer";
/** So long a hand rests on a spine before the book comes out: whoever only passes by moves nothing. */
const HAND = 45;
/** As wide as portal.css draws the photograph (--book). */
const PHOTO_SIZES = "(orientation: portrait) min(57vw, 44svh), min(25vw, 45svh)";
const photoSet = (slug: string) => `${bookPhoto(slug, 480)} 480w, ${bookPhoto(slug, 740)} 740w`;

/** Resolves when the cover can be drawn at once; a slow line does not hold the book back for long. */
function cover(slug: string) {
  const photo = new Image();
  photo.sizes = PHOTO_SIZES;
  photo.srcset = photoSet(slug);
  return Promise.race([photo.decode().catch(() => {}), new Promise<void>((done) => window.setTimeout(done, 700))]);
}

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

/** Remembers the place on the shelf and lets the book open over both pages; the page changes when the lights are out. */
function useEnter() {
  const navigate = useNavigate();
  const { lang } = useLang();
  return (game: CatalogGame, photo?: HTMLImageElement | null) => {
    const href = game.href ?? "/";
    write("localStorage", LAST_KEY, game.slug);
    write("sessionStorage", PLACE_KEY, String(Math.round(window.scrollY)));
    const dark = openBook({ slug: game.slug, title: catalogEntry(lang, game.slug, game).title, href }, photo);
    window.setTimeout(() => void navigate({ to: href }), dark ? LIGHTS_OUT : 0);
  };
}

type LinkProps = { game: CatalogGame; label: string; open: boolean; pick: (slug: string) => void; children: ReactNode };

/** With a mouse a book comes off the shelf under the hand and one press opens it; with a finger the first touch takes it out. */
function GameLink({ game, label, open, pick, children }: LinkProps) {
  const enter = useEnter();
  const ready = useRef(true);
  const soon = useRef(0);
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (event.detail > 0 && !ready.current) return;
    enter(game, event.currentTarget.querySelector<HTMLImageElement>(".book-photo > img"));
  };
  const shared = {
    "aria-label": label,
    className: "book-link",
    draggable: false,
    onClick,
    onPointerDown: (event: PointerEvent) => {
      ready.current = open || event.pointerType === "mouse";
      if (event.pointerType !== "mouse") warmBook(game.slug);
    },
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      warmBook(game.slug);
      soon.current = window.setTimeout(() => pick(game.slug), HAND);
    },
    onPointerLeave: () => window.clearTimeout(soon.current),
    onFocus: () => {
      warmBook(game.slug);
      pick(game.slug);
    },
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

/** One binding: its spine among the others, or its cover when it is taken out. Then the foil catches the light and the picture lives. */
function BookOnShelf({ game, index, open, after, near, drawn, last, pick }: { game: CatalogGame; index: number; open: boolean; after: boolean; near: boolean; drawn: boolean; last: boolean; pick: (slug: string) => void }) {
  const { lang, t } = useLang();
  const { title, subtitle } = catalogEntry(lang, game.slug, game);
  return (
    <li className="book" data-slug={game.slug} data-open={open || undefined} data-after={after || undefined} style={{ "--place": index } as CSSProperties}>
      <GameLink game={game} open={open} pick={pick} label={t("portal.openGame", `${game.title} oyununu aç`, { title })}>
        <span className="book-body">
          <img className="book-spine" src={bookSpine(game.slug)} alt="" width={167} height={1100} draggable={false} decoding="async" />
          <span className="book-photo" data-near={near || undefined} style={{ "--photo": `url(${bookPhoto(game.slug, 480)})`, "--photo-large": `url(${bookPhoto(game.slug, 740)})` } as CSSProperties}>
            {drawn ? (
              <img
                src={bookPhoto(game.slug, 480)}
                srcSet={photoSet(game.slug)}
                sizes={PHOTO_SIZES}
                alt=""
                width={480}
                height={706}
                draggable={false}
                fetchPriority={open ? "high" : "low"}
                decoding="sync"
              />
            ) : null}
            <Life slug={game.slug} />
            <span className="book-glint" />
            {last ? <span className="book-ribbon" /> : null}
          </span>
        </span>
        <div className="book-say">
          <h3 className="book-name">{title}</h3>
          <p className="book-line">{subtitle}</p>
          <span className="book-go">
            {t("home.play", "Oyna")}
            {last ? <em> · {t("home.last", "Son oynadığın")}</em> : null}
          </span>
        </div>
      </GameLink>
    </li>
  );
}

function calm() {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

/** Five books side by side; one of them is always out and shows its cover. */
function Shelf({ id, title, games, last }: { id: string; title: string; games: CatalogGame[]; last: string | null }) {
  const { t } = useLang();
  const [open, setOpen] = useState(games[0].slug);
  const [near, setNear] = useState(false);
  // The covers that wait inside are fetched when the page has settled.
  const [all, setAll] = useState(false);
  const wanted = useRef(open);
  const take = (slug: string) => {
    if (slug === wanted.current) return;
    wanted.current = slug;
    void cover(slug).then(() => {
      if (wanted.current === slug) setOpen(slug);
    });
  };
  useEffect(() => {
    let timer = 0;
    const settle = () => (timer = window.setTimeout(() => setAll(true), 400));
    if (document.readyState === "complete") settle();
    else window.addEventListener("load", settle, { once: true });
    return () => {
      window.removeEventListener("load", settle);
      window.clearTimeout(timer);
    };
  }, []);
  const ref = useRef<HTMLUListElement>(null);
  // The book one played last lies ready.
  useLayoutEffect(() => {
    if (!last || !games.some((game) => game.slug === last)) return;
    wanted.current = last;
    setOpen(last);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when it becomes known
  }, [last]);
  // Without a mouse the book that is out lives by itself, as long as its shelf is on the screen.
  useEffect(() => {
    if (!ref.current || calm() || window.matchMedia("(hover: hover)").matches || !("IntersectionObserver" in window)) return;
    const watcher = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { threshold: 0.6 });
    watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, []);
  // A finger that slides along the shelf takes out one book after the other.
  const slide = (event: PointerEvent) => {
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    const slug = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>(".book")?.dataset.slug;
    if (slug && games.some((game) => game.slug === slug)) take(slug);
  };
  const place = games.findIndex((game) => game.slug === open);
  return (
    <section className="case" aria-labelledby={`shelf-${id}`}>
      <h2 className="plate" id={`shelf-${id}`}>
        <span>{title}</span> <small>{t("home.count", `${games.length} oyun`, { n: String(games.length) })}</small>
      </h2>
      <ul ref={ref} className="shelf" style={{ "--books": games.length } as CSSProperties} onPointerMove={slide}>
        {games.map((game, index) => (
          <BookOnShelf key={game.slug} game={game} index={index} open={index === place} after={index > place} near={near && index === place} drawn={all || index === place} last={game.slug === last} pick={take} />
        ))}
      </ul>
    </section>
  );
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
  useReturn();
  const active = GAMES.filter((g) => g.status === "live");
  const soon = GAMES.filter((g) => g.status === "soon");
  const shelves = GAME_CATEGORIES.map(({ id, slugs }) => ({
    id,
    games: slugs.flatMap((slug) => active.filter((game) => game.slug === slug)),
  })).filter(({ games }) => games.length > 0);
  // A game that has no shelf yet stands at the end of the last one instead of missing.
  const placed = new Set(shelves.flatMap(({ games }) => games));
  shelves.at(-1)?.games.push(...active.filter((game) => !placed.has(game)));
  const shelfTitle = (id: GameCategory) =>
    t(
      `portal.category.${id}`,
      {
        strategy: "Strateji & Yönetim",
        life: "Hayat & Mahalle",
        dossier: "Dosya & Soruşturma",
        tabletop: "Kart & Masa",
      }[id],
    );
  // Only the browser knows which game was played last; the server leaves the ribbon out.
  const [last, setLast] = useState<string | null>(null);
  useLayoutEffect(() => setLast(read("localStorage", LAST_KEY)), []);
  return (
    <div className="home" lang={lang}>
      <header className="home-bar">
        <a className="home-logo" href="#top" aria-label="TarikLab">
          <img src="/brand/app-mark.svg" alt="" width={48} height={48} className="portal-mark" />
          <span className="portal-wordmark">TARIKLAB</span>
        </a>
        <LanguageToggle className="home-lang" />
      </header>
      <main id="active-games">
        <h1 className="home-say">{t("home.title", "TarikLab oyunları")}</h1>
        <div className="cabinet" style={{ "--shelves": shelves.length } as CSSProperties}>
          {shelves.map(({ id, games }) => (
            <Shelf key={id} id={id} title={shelfTitle(id)} games={games} last={last} />
          ))}
        </div>
        {soon.length > 0 && (
          <p className="home-soon">
            <b>{t("portal.soon", "Yakında")}</b> {soon.map((game) => catalogEntry(lang, game.slug, game).title).join(", ")}
          </p>
        )}
      </main>
      <footer className="home-foot">
        <p className="foot-lab">TarikLab · {t("portal.lab", "Oyun Laboratuvarı")}</p>
        <p>
          {t(
            "footer.terms",
            "Bu sitedeki oyunlar, metinler ve görseller yazılı izin alınmadan kopyalanamaz, çoğaltılamaz, dağıtılamaz ve yayımlanamaz. Üçüncü taraf bileşenler kendi lisanslarına tabidir.",
          )}
        </p>
        <p className="foot-rights">{t("footer.rights", "© 2026 TarikLab. Tüm hakları saklıdır.")}</p>
        <a href="/credits.html">{t("portal.sources", "Kaynaklar")}</a>
      </footer>
    </div>
  );
}
