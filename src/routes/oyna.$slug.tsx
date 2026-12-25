import { archivedGameSlugs } from "../../scripts/legacy-game-inventory.mjs";
import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { LanguageToggle } from "@/components/portal/language-toggle";
import { GAMES, canonicalPlaySlug, isHtml5Slug } from "@/lib/games";
import { catalogEntry, useLang } from "@/lib/i18n";
import { canonical, shareGame } from "@/lib/share";

const ARCHIVE_COPY = {
  tr: { text: "Arşiv sürümü. Mevcut kayıtlarınla oynamaya devam edebilirsin.", link: "Oyunlara dön" },
  en: { text: "Archived version. You can keep playing with your existing progress.", link: "Back to games" },
  pl: { text: "Wersja archiwalna. Możesz kontynuować grę z dotychczasowymi zapisami.", link: "Powrót do gier" },
};

const BY_SLUG = new Map(GAMES.map((g) => [g.slug, g]));

export const Route = createFileRoute("/oyna/$slug")({
  ssr: false,
  beforeLoad: ({ params }) => {
    const canonical = canonicalPlaySlug(params.slug);
    if (canonical === "jitem-derin-ag") throw redirect({ to: "/", replace: true });
    if (archivedGameSlugs.includes(canonical)) throw redirect({ to: "/", replace: true });
    if (!isHtml5Slug(canonical) || !BY_SLUG.has(canonical)) {
      throw notFound();
    }
  },
  head: ({ params }) => {
    const g = BY_SLUG.get(canonicalPlaySlug(params.slug));
    return {
      meta: [
        { title: `${g?.title ?? "Oyun"} · TarikLab` },
        ...(g?.status === "archived" ? [{ name: "robots", content: "noindex, follow" }] : []),
        ...(g ? [{ name: "description", content: g.subtitle }, ...shareGame(g)] : []),
      ],
      links: g?.href ? [canonical(g.href)] : [],
    };
  },
  component: Html5Play,
});

function Html5Play() {
  const { slug } = Route.useParams();
  const canonical = canonicalPlaySlug(slug);
  const g = BY_SLUG.get(canonical);
  const { lang, t } = useLang();
  const isTcSim = canonical === "tc-sim";
  const title = g ? catalogEntry(lang, g.slug, g).title : "Oyun";
  const gameSrc = `/games/${canonical}/index.html`;

  return (
    <div className="flex h-dvh min-h-0 flex-col bg-bg">
      {!isTcSim && (
      <div className="relative z-50 flex h-8 shrink-0 items-center justify-between gap-2 border-b border-border bg-bg px-2.5 sm:px-3 [@media(pointer:coarse)]:h-11">
        <Link
          to="/"
          aria-label={t("portal.back", "Oyunlara dön")}
          className="relative z-10 inline-flex h-8 items-center gap-1 text-xs font-medium text-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-danger [@media(pointer:coarse)]:h-11 [@media(pointer:coarse)]:min-w-11"
        >
          <span aria-hidden="true">←</span>
          <span className="hidden sm:inline">{t("portal.back", "Oyunlar")}</span>
        </Link>
        <p className="pointer-events-none absolute inset-0 hidden items-center justify-center px-32 text-center font-display text-xs tracking-wide text-fg sm:flex">
          {title}
        </p>
        <LanguageToggle className="[&_button]:py-0.5" />
      </div>
      )}
      {g?.status === "archived" ? (
        <aside data-game-archive={canonical} aria-label={title} className="shrink-0 border-b border-border bg-surface px-3 py-2 text-xs text-muted">
          <p>{ARCHIVE_COPY[lang].text}</p>
          {canonical === "ihtilal" ? <Link to="/" className="mt-1 inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-danger">
            {ARCHIVE_COPY[lang].link}
          </Link> : null}
        </aside>
      ) : null}
      <iframe
        key={canonical}
        title={title}
        src={gameSrc}
        className="block min-h-0 w-full flex-1 border-0 bg-bg"
        allow="fullscreen; gamepad"
      />
    </div>
  );
}
