import { createFileRoute, Link } from "@tanstack/react-router";
import { GAMES } from "@/lib/games";
import { useLang } from "@/lib/i18n";
import { canonical, shareGame } from "@/lib/share";

const GAME = GAMES.find((game) => game.slug === "social-engine")!;

export const Route = createFileRoute("/oyna/social-engine")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "SOCIAL ENGINE" },
      { name: "description", content: "DARAMCIK’ta çalış, komşularını tanı ve kararlarının sonuçlarını yaşa." },
      ...shareGame(GAME),
    ],
    links: [canonical("/oyna/social-engine")],
  }),
  component: SocialEngineRoute,
});

function SocialEngineRoute() {
  const { t } = useLang();
  return (
    <main className="flex h-dvh min-h-0 flex-col bg-bg">
      {/* a finger needs 44 pixels for the way back, and the strip keeps clear of the notch */}
      <header
        className="flex min-h-8 shrink-0 items-center justify-between border-b border-border text-xs text-muted [@media(pointer:coarse)]:min-h-11"
        style={{
          paddingTop: "env(safe-area-inset-top, 0px)",
          paddingLeft: "max(0.75rem, env(safe-area-inset-left, 0px))",
          paddingRight: "max(0.75rem, env(safe-area-inset-right, 0px))",
        }}
      >
        <Link
          to="/"
          aria-label={t("portal.back", "← Oyunlar")}
          className="inline-flex min-h-8 items-center pr-4 [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11"
        >
          ← TarikLab
        </Link>
        <span>SOCIAL ENGINE · DARAMCIK</span>
      </header>
      <iframe
        className="min-h-0 flex-1 border-0"
        title="SOCIAL ENGINE"
        src="/games/social-engine/index.html"
        allow="fullscreen"
      />
    </main>
  );
}
