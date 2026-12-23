import { Link } from "@tanstack/react-router";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { GAME_CATEGORIES, GAMES, type CatalogGame, type GameCategory } from "@/lib/games";
import { catalogEntry, useLang } from "@/lib/i18n";
import { GameIcon } from "./game-icons";
import { LanguageToggle } from "./language-toggle";

/** One place for the game's route, shared by the cards and the "right now" line. */
function GameLink({
  game,
  label,
  title,
  className,
  style,
  children,
}: {
  game: CatalogGame;
  label: string;
  title?: string;
  className: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  if (game.slug === "social-engine")
    return (
      <Link
        to="/oyna/social-engine"
        aria-label={label}
        title={title}
        className={className}
        style={style}
      >
        {children}
      </Link>
    );
  if (game.slug === "cete-savaslari")
    return (
      <Link
        to="/cete-savaslari"
        aria-label={label}
        title={title}
        className={className}
        style={style}
      >
        {children}
      </Link>
    );
  if (game.href?.startsWith("/games/"))
    return (
      <a href={game.href} aria-label={label} title={title} className={className} style={style}>
        {children}
      </a>
    );
  return (
    <Link
      to="/oyna/$slug"
      params={{
        slug: game.href?.startsWith("/oyna/") ? game.href.slice("/oyna/".length) : game.slug,
      }}
      aria-label={label}
      title={title}
      className={className}
      style={style}
    >
      {children}
    </Link>
  );
}

function GameCard({
  game,
  featured = false,
  index = 0,
}: {
  game: CatalogGame;
  featured?: boolean;
  index?: number;
}) {
  const { lang, t } = useLang();
  const localized = catalogEntry(lang, game.slug, game);
  const title = localized.title;
  const subtitle = localized.subtitle;
  const content = (
    <>
      <GameIcon name={game.icon} />
      <div className="min-w-0 flex-1">
        <h3 className="text-base font-semibold leading-snug sm:text-lg">{title}</h3>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </div>
      <span
        className="self-center text-xl text-subtle transition-transform group-hover:translate-x-1"
        aria-hidden="true"
      >
        →
      </span>
    </>
  );
  const style = { "--i": index } as CSSProperties;
  const classes = `portal-card group relative flex h-full overflow-hidden min-h-28 items-start gap-3 rounded-lg border border-border bg-surface/90 p-4 text-left wrap-anywhere shadow-sm backdrop-blur-sm transition-colors hover:border-danger/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger sm:min-h-32 sm:gap-4 sm:p-5 ${featured ? "border-danger/50 bg-elevated/95" : ""}`;
  const label = t("portal.openGame", `${game.title} oyununu aç`, { title });
  if (!game.href)
    return (
      <article
        aria-disabled="true"
        className={`${classes} cursor-default opacity-60 hover:border-border`}
        style={style}
      >
        {content}
        <span className="text-[0.65rem] uppercase tracking-[0.2em] text-subtle">
          {t("portal.soon", "Yakında")}
        </span>
      </article>
    );
  return (
    <GameLink game={game} label={label} className={classes} style={style}>
      {content}
    </GameLink>
  );
}

/** Turkish source lines for the header's "right now" line; EN/PL live in i18n.ts. */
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

/** The painted cover comes alive (public/brand/manzara.js); the still cover stays underneath. */
function useLivingLand() {
  useEffect(() => {
    const w = window as typeof window & { TarikManzara?: { mount(): void; unmount(): void } };
    let gone = false;
    const mount = () => {
      if (!gone) w.TarikManzara?.mount();
    };
    if (w.TarikManzara) mount();
    else {
      const id = "tariklab-manzara";
      let script = document.getElementById(id) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement("script");
        script.id = id;
        script.src = "/brand/manzara.js";
        script.async = true;
        document.head.appendChild(script);
      }
      script.addEventListener("load", mount, { once: true });
    }
    return () => {
      gone = true;
      w.TarikManzara?.unmount();
    };
  }, []);
}

function RightNow({ games }: { games: CatalogGame[] }) {
  const { t } = useLang();
  const lines = games.filter((game) => NOW_LINES[game.slug]);
  const [index, setIndex] = useState(
    () => Math.floor(Date.now() / 60000) % Math.max(1, lines.length),
  );
  const [out, setOut] = useState(false);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (lines.length < 2 || held || calm()) return;
    let swap = 0;
    const timer = window.setInterval(() => {
      setOut(true);
      swap = window.setTimeout(() => {
        setIndex((i) => (i + 1) % lines.length);
        setOut(false);
      }, 420);
    }, 5600);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(swap);
    };
  }, [lines.length, held]);
  const game = lines[index % Math.max(1, lines.length)];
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
      <GameLink
        game={game}
        label={text}
        title={text}
        className={`portal-now-text ${out ? "is-out" : ""}`}
      >
        {text}
      </GameLink>
    </p>
  );
}

export function PortalHome() {
  const { t } = useLang();
  useLivingLand();
  const active = GAMES.filter((g) => g.status === "live");
  const soon = GAMES.filter((g) => g.status === "soon");
  // Cards rise in reading order, shelf after shelf.
  const shelfStart = {} as Record<GameCategory, number>;
  GAME_CATEGORIES.reduce((n, category) => {
    shelfStart[category.id] = n;
    return n + category.slugs.filter((slug) => active.some((game) => game.slug === slug)).length;
  }, 0);
  const categoryTitle = (id: GameCategory) =>
    t(
      `portal.category.${id}`,
      {
        strategy: "Strateji & Güç",
        life: "Hayat & Yönetim",
        dossier: "Dosya & Soruşturma",
        tabletop: "Kart & Masa",
      }[id],
    );
  return (
    <>
      <div className="menu-land" aria-hidden="true" />
      <main className="relative z-[2] mx-auto min-h-dvh w-full max-w-6xl px-3 py-5 sm:px-8 sm:py-12">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4 sm:mb-12 sm:pb-6">
          <div>
            <p className="flex items-center gap-3 text-3xl font-semibold tracking-tight sm:gap-4 sm:text-5xl">
              <img
                src="/brand/app-mark.svg"
                alt=""
                aria-hidden="true"
                width={48}
                height={48}
                className="portal-mark size-9 shrink-0 sm:size-12"
              />
              <span className="portal-wordmark">TARIKLAB</span>
            </p>
            <p className="mt-2 text-[0.65rem] font-medium tracking-[0.35em] text-muted uppercase">
              {t("portal.lab", "Oyun Laboratuvarı")}
            </p>
            <RightNow games={active} />
          </div>
          <LanguageToggle />
        </header>
        <section aria-labelledby="active-games">
          <div className="mb-5 flex items-end justify-between gap-3">
            <h1
              id="active-games"
              className="text-sm font-medium uppercase tracking-[0.25em] text-muted"
            >
              {t("portal.games", "Oyunlar")}
            </h1>
            <span className="text-xs text-subtle">
              {t("portal.playableCount", `${active.length} oynanabilir`, { n: active.length })}
            </span>
          </div>
          <div className="space-y-10 sm:space-y-12">
            {GAME_CATEGORIES.map((category) => {
              const games = category.slugs
                .map((slug) => active.find((game) => game.slug === slug))
                .filter((game): game is CatalogGame => Boolean(game));
              // Keep new catalogue entries visible until their category is assigned.
              if (category.id === "strategy")
                games.push(
                  ...active.filter(
                    (game) => !GAME_CATEGORIES.some((c) => c.slugs.includes(game.slug)),
                  ),
                );
              if (games.length === 0) return null;
              return (
                <section key={category.id} aria-labelledby={`category-${category.id}`}>
                  <h2
                    id={`category-${category.id}`}
                    className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-muted sm:mb-4"
                  >
                    {categoryTitle(category.id)}
                  </h2>
                  <div className="grid auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {games.map((game, index) => (
                      <GameCard
                        key={game.slug}
                        game={game}
                        index={shelfStart[category.id] + index}
                        featured={category.id === "strategy" && index === 0}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </section>
        {soon.length > 0 && (
          <section aria-labelledby="coming-soon" className="mt-14">
            <h2
              id="coming-soon"
              className="mb-5 text-sm font-medium uppercase tracking-[0.25em] text-muted"
            >
              {t("portal.soon", "Yakında")}
            </h2>
            <div className="grid auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {soon.map((game, index) => (
                <GameCard key={game.slug} game={game} index={active.length + index} />
              ))}
            </div>
          </section>
        )}
        <footer className="mt-14 text-center text-xs text-subtle">
          <p>{t("footer.rights", "© 2026 TarikLab. Tüm hakları saklıdır.")}</p>
          <a
            href="/credits.html"
            className="inline-flex min-h-11 items-center hover:text-fg focus-visible:outline-2 focus-visible:outline-danger"
          >
            {t("portal.sources", "Kaynaklar")}
          </a>
        </footer>
      </main>
    </>
  );
}
