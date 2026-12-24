import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { GAME_CATEGORIES, GAMES, type CatalogGame, type GameCategory } from "@/lib/games";
import { catalogEntry, useLang } from "@/lib/i18n";
import { bookPhoto } from "./books";
import { LanguageToggle } from "./language-toggle";
import { Life } from "./life";
import { LIGHTS_OUT, openBook, warmBook } from "./opening";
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

function GameLink({ game, label, className, children }: { game: CatalogGame; label: string; className: string; children: ReactNode }) {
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
    onPointerEnter: () => warmBook(game.slug),
    onFocus: () => warmBook(game.slug),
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

/** One binding on the shelf. Under a hand its foil catches the light and its picture comes to life. */
function BookOnShelf({ game, eager, last }: { game: CatalogGame; eager: boolean; last: boolean }) {
  const { lang, t } = useLang();
  const { title, subtitle } = catalogEntry(lang, game.slug, game);
  return (
    <li className="book">
      <GameLink game={game} className="book-link" label={t("portal.openGame", `${game.title} oyununu aç`, { title })}>
        <span className="book-photo" style={{ "--photo": `url(${bookPhoto(game.slug, 480)})`, "--photo-large": `url(${bookPhoto(game.slug, 960)})` } as CSSProperties}>
          <img
            src={bookPhoto(game.slug, 480)}
            srcSet={`${bookPhoto(game.slug, 480)} 480w, ${bookPhoto(game.slug, 960)} 960w`}
            sizes="(max-width: 760px) 62vw, (max-width: 1100px) 30vw, 268px"
            alt=""
            width={480}
            height={706}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
          />
          <Life slug={game.slug} />
          <span className="book-glint" />
          {last ? <span className="book-ribbon" /> : null}
        </span>
        <h3 className="book-name">{title}</h3>
        <p className="book-line">{subtitle}</p>
        {last ? <p className="book-last">{t("home.last", "Son oynadığın")}</p> : null}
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

/** Without a mouse the book in the middle of the screen is the one under the lamp. */
function useLamp() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const room = ref.current;
    if (!room || calm() || window.matchMedia("(hover: hover)").matches || !("IntersectionObserver" in window)) return;
    const watcher = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.target.toggleAttribute("data-near", entry.isIntersecting)),
      { rootMargin: "-38% -46% -38% -46%" },
    );
    room.querySelectorAll(".book-photo").forEach((book) => watcher.observe(book));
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
  const room = useLamp();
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
        <nav className="home-nav">
          <a href="#active-games">{t("portal.games", "Oyunlar")}</a>
          <a href="/credits.html">{t("portal.sources", "Kaynaklar")}</a>
        </nav>
        <LanguageToggle className="home-lang" />
      </header>
      <main ref={room} id="active-games">
        <h1 className="home-say">{t("home.title", "TarikLab oyunları")}</h1>
        {shelves.map(({ id, games }, row) => (
          <section key={id} className="case" aria-labelledby={`shelf-${id}`}>
            <h2 className="plate" id={`shelf-${id}`}>
              <span>{shelfTitle(id)}</span> <small>{t("home.count", `${games.length} oyun`, { n: String(games.length) })}</small>
            </h2>
            <ul className="shelf" style={{ "--books": games.length } as CSSProperties}>
              {games.map((game, index) => (
                <BookOnShelf key={game.slug} game={game} eager={row === 0 && index < 2} last={game.slug === last} />
              ))}
            </ul>
          </section>
        ))}
        {soon.length > 0 && (
          <p className="home-soon">
            <b>{t("portal.soon", "Yakında")}</b> {soon.map((game) => catalogEntry(lang, game.slug, game).title).join(", ")}
          </p>
        )}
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
