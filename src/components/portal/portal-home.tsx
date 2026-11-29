import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { FEATURED_SLUG, GAME_CATEGORIES, GAMES, type CatalogGame, type GameCategory } from "@/lib/games";
import { catalogEntry, useLang } from "@/lib/i18n";
import { GameIcon } from "./game-icons";
import { LanguageToggle } from "./language-toggle";

const META_TEXT: Record<string, { en: string; pl: string }> = {
  "Şehir & suç": { en: "City & crime", pl: "Miasto i przestępczość" },
  "Yeraltı simülasyonu": { en: "Underworld sim", pl: "Symulacja półświatka" },
  "Hanedan stratejisi": { en: "Dynasty strategy", pl: "Strategia dynastyczna" },
  "Mahalle yönetimi": { en: "Neighbourhood management", pl: "Zarządzanie dzielnicą" },
  "Hayat · klasik": { en: "Life · classic", pl: "Życie · klasyka" },
  "Hayat · açık dünya": { en: "Life · open world", pl: "Życie · otwarty świat" },
  "Bina yönetimi": { en: "Building management", pl: "Zarządzanie budynkiem" },
  "Köy yönetimi": { en: "Village management", pl: "Zarządzanie wsią" },
  "Prototip": { en: "Prototype", pl: "Prototyp" },
  "Uzun kampanya": { en: "Long campaign", pl: "Długa kampania" },
  "Sezonluk": { en: "Seasons", pl: "Sezony" },
  "Haftalık tempo": { en: "Week by week", pl: "Tydzień po tygodniu" },
  "Saat saat": { en: "Hour by hour", pl: "Godzina po godzinie" },
  "Kısa seanslar": { en: "Short sessions", pl: "Krótkie sesje" },
  "Mevsimlik": { en: "Season by season", pl: "Pora po porze" },
  "Geliştiriliyor": { en: "In development", pl: "W rozwoju" },
  "Yeni harita": { en: "New map", pl: "Nowa mapa" },
};
function useMetaText() {
  const { lang } = useLang();
  return (text: string) => (lang === "en" || lang === "pl" ? META_TEXT[text]?.[lang] ?? text : text);
}

/** Procedural cover: accent wash, grid and the game's glyph. No external art. */
function Cover({ game, large = false }: { game: CatalogGame; large?: boolean }) {
  const accent = game.meta?.accent ?? "#6b5f55";
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden rounded-md border border-white/5 ${large ? "h-full min-h-48 sm:min-h-64" : "h-24 sm:h-28"}`}
      style={{
        background: `radial-gradient(120% 90% at 85% 15%, ${accent}cc 0%, ${accent}55 38%, transparent 70%), linear-gradient(160deg, #1a1512 0%, #0c0a09 100%)`,
      }}
    >
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)",
          backgroundSize: large ? "36px 36px" : "22px 22px",
        }}
      />
      <div
        className={`absolute text-fg/85 ${large ? "right-6 bottom-4 [&_svg]:h-40 [&_svg]:w-40 sm:[&_svg]:h-56 sm:[&_svg]:w-56" : "right-3 bottom-1 [&_svg]:h-20 [&_svg]:w-20"}`}
        style={{ filter: `drop-shadow(0 0 18px ${accent})` }}
      >
        <GameIcon name={game.icon} />
      </div>
    </div>
  );
}

function GameLink({ game, label, className, children }: { game: CatalogGame; label: string; className: string; children: ReactNode }) {
  if (game.slug === "social-engine")
    return <Link to="/oyna/social-engine" aria-label={label} className={className}>{children}</Link>;
  if (game.slug === "cete-savaslari")
    return <Link to="/cete-savaslari" aria-label={label} className={className}>{children}</Link>;
  if (game.href?.startsWith("/games/"))
    return <a href={game.href} aria-label={label} className={className}>{children}</a>;
  return (
    <Link
      to="/oyna/$slug"
      params={{ slug: game.href?.startsWith("/oyna/") ? game.href.slice("/oyna/".length) : game.slug }}
      aria-label={label}
      className={className}
    >
      {children}
    </Link>
  );
}

function Tags({ game }: { game: CatalogGame }) {
  const m = useMetaText();
  if (!game.meta) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-1.5 text-[0.68rem] uppercase tracking-[0.12em] text-subtle">
      <span className="rounded-sm border border-border px-1.5 py-0.5">{m(game.meta.genre)}</span>
      <span className="rounded-sm border border-border px-1.5 py-0.5">{m(game.meta.pace)}</span>
    </div>
  );
}

function GameCard({ game }: { game: CatalogGame }) {
  const { lang, t } = useLang();
  const m = useMetaText();
  const localized = catalogEntry(lang, game.slug, game);
  const label = t("portal.openGame", `${game.title} oyununu aç`, { title: localized.title });
  const content = (
    <>
      <div className="relative">
        <Cover game={game} />
        {game.meta?.badge && (
          <span className="absolute top-2 left-2 rounded-sm bg-fg px-1.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-bg">
            {m(game.meta.badge)}
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col px-1 pt-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold leading-snug sm:text-lg">{localized.title}</h3>
          <span className="text-lg text-subtle transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
        </div>
        <p className="mt-1 text-sm text-muted">{localized.subtitle}</p>
        <Tags game={game} />
      </div>
    </>
  );
  const classes =
    "tl-card group flex h-full flex-col rounded-lg border border-border bg-surface/80 p-2.5 pb-4 text-left wrap-anywhere transition-colors hover:border-danger/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger";
  if (!game.href)
    return (
      <article aria-disabled="true" className={`${classes} cursor-default opacity-60 hover:border-border`}>
        {content}
        <span className="px-1 text-[0.65rem] uppercase tracking-[0.2em] text-subtle">{t("portal.soon", "Yakında")}</span>
      </article>
    );
  return (
    <div className="tl-card-wrap h-full" style={{ ["--accent" as string]: game.meta?.accent ?? "#c45c4a" }}>
      <GameLink game={game} label={label} className={classes}>{content}</GameLink>
    </div>
  );
}

function FeaturedGame({ game }: { game: CatalogGame }) {
  const { lang, t } = useLang();
  const m = useMetaText();
  const localized = catalogEntry(lang, game.slug, game);
  const label = t("portal.openGame", `${game.title} oyununu aç`, { title: localized.title });
  return (
    <GameLink
      game={game}
      label={label}
      className="tl-featured group grid overflow-hidden rounded-xl border border-border bg-elevated/90 p-3 backdrop-blur transition-colors hover:border-danger/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger sm:grid-cols-[1fr_1.1fr] sm:p-4"
    >
      <div className="flex flex-col justify-center gap-3 p-3 sm:p-6">
        <span className="text-[0.65rem] font-medium uppercase tracking-[0.3em] text-danger">
          {t("portal.featured", "Öne çıkan")}{game.meta?.badge ? ` · ${m(game.meta.badge)}` : ""}
        </span>
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{localized.title}</h2>
        <p className="max-w-md text-base text-muted">{localized.subtitle}</p>
        <Tags game={game} />
        <span className="mt-2 inline-flex w-fit items-center gap-2 rounded-md bg-fg px-4 py-2.5 text-sm font-semibold text-bg transition-transform group-hover:translate-x-1">
          {t("portal.play", "Oyna")} <span aria-hidden="true">→</span>
        </span>
      </div>
      <Cover game={game} large />
    </GameLink>
  );
}

/** Abstract night skyline: domes, minarets, a tower and a bridge. Generic shapes. */
function Skyline() {
  return (
    <svg className="tl-skyline" viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M0 220V168h40v-18h22v18h30v-40l6-14 6 14v40h26v-26a34 34 0 0 1 68 0v26h18v-62l5-30 5 30v62h40v-22h30v-30h44v52h26v-36a46 46 0 0 1 92 0v36h18v-86l6-36 6 36v86h22v-40h40v40h34v-118l10-22 10 22v118h30v-28h36v-22h28v50h40v-34a30 30 0 0 1 60 0v34h22v-60h48v60h26v-44l5-26 5 26v44h40v-30h56v30h20v-16h70l120-46 120 46h40v-22h36v22h26v-36h44v36h40v52z"
      />
      <path className="tl-bridge" fill="none" stroke="currentColor" strokeWidth="2" d="M1060 168q120-60 240 0M1090 150v18M1270 150v18" />
    </svg>
  );
}

function Hero({ count }: { count: number }) {
  const { t } = useLang();
  const ticker = [
    t("portal.playableCount", `${count} oynanabilir`, { n: count }),
    "TR · EN · PL",
    t("portal.tickerFree", "Ücretsiz"),
    t("portal.tickerSave", "Kayıt tarayıcında"),
    t("portal.tickerNew", "Yeni: Boardworld gerçek ilçe haritası"),
  ];
  const line = ticker.map((x) => `${x}  ✦  `).join("");
  return (
    <section className="tl-hero" aria-label="TarikLab">
      <div className="tl-aurora" aria-hidden="true"><i /><i /><i /></div>
      <div className="tl-grain" aria-hidden="true" />
      <Skyline />
      <div className="relative mx-auto flex w-full max-w-7xl flex-col px-4 pt-5 pb-36 sm:px-8 sm:pt-8 sm:pb-56">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-2 text-sm font-semibold tracking-[0.2em]">
            <img src="/brand/app-mark.svg" alt="" aria-hidden="true" width={32} height={32} className="size-8" />
            TARIKLAB
          </span>
          <LanguageToggle />
        </div>
        <p className="tl-rise mt-14 text-[0.7rem] font-medium tracking-[0.45em] text-muted uppercase sm:mt-24">
          {t("portal.lab", "Oyun Laboratuvarı")}
        </p>
        <h1 className="tl-wordmark tl-rise">TARIKLAB</h1>
        <p className="tl-rise mt-4 max-w-xl text-base text-muted sm:text-lg" style={{ animationDelay: "120ms" }}>
          {t("portal.tagline", "İstanbul sokaklarından hanedan haritalarına: kararlarının bedelini ödediğin tek oyunculu simülasyonlar.")}
        </p>
      </div>
      <div className="tl-ticker" aria-hidden="true"><div><span>{line}</span><span>{line}</span></div></div>
    </section>
  );
}

export function PortalHome() {
  const { t } = useLang();
  const active = GAMES.filter((g) => g.status === "live");
  const soon = GAMES.filter((g) => g.status === "soon");
  const featured = active.find((g) => g.slug === FEATURED_SLUG);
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
    <Hero count={active.length} />
    <main className="mx-auto w-full max-w-7xl px-3 pb-10 sm:px-8">
      {featured && (
        <section aria-label={t("portal.featured", "Öne çıkan")} className="relative z-10 mt-8 mb-12 sm:mt-12 sm:mb-16">
          <FeaturedGame game={featured} />
        </section>
      )}
      <section aria-labelledby="active-games">
        <div className="mb-5 flex items-end justify-between gap-3">
          <h2
            id="active-games"
            className="text-sm font-medium uppercase tracking-[0.25em] text-muted"
          >
            {t("portal.games", "Oyunlar")}
          </h2>
          <span className="text-xs text-subtle">
            {t("portal.playableCount", `${active.length} oynanabilir`, { n: active.length })}
          </span>
        </div>
        <div className="space-y-10 sm:space-y-12">
          {GAME_CATEGORIES.map((category) => {
            const games = category.slugs
              // The featured game already has the hero slot; list it once.
              .filter((slug) => slug !== featured?.slug)
              .map((slug) => active.find((game) => game.slug === slug))
              .filter((game): game is CatalogGame => Boolean(game));
            // Keep new catalogue entries visible until their category is assigned.
            if(category.id === "strategy") games.push(...active.filter(game => !GAME_CATEGORIES.some(c=>c.slugs.includes(game.slug))));
            if (games.length === 0) return null;
            return (
              <section key={category.id} aria-labelledby={`category-${category.id}`}>
                <h2
                  id={`category-${category.id}`}
                  className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-muted sm:mb-4"
                >
                  {categoryTitle(category.id)}
                </h2>
                <div className="grid auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {games.map((game) => (
                    <GameCard key={game.slug} game={game} />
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
            {soon.map((game) => (
              <GameCard key={game.slug} game={game} />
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
