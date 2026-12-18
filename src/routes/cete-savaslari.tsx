import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { AgeGate } from "@/components/game/age-gate";
import { GameApp } from "@/components/game/game-app";
import { LanguageToggle } from "@/components/portal/language-toggle";
import type { TabId } from "@/game/types";
import { useLang } from "@/lib/i18n";

const TABS: TabId[] = ["ben", "icraat", "tezgah", "emlak", "sokak", "hayat", "klinik"];

export const Route = createFileRoute("/cete-savaslari")({
  ssr: false,
  validateSearch: (raw: Record<string, unknown>) => {
    const v = typeof raw.sekme === "string" ? raw.sekme : "";
    if ((TABS as string[]).includes(v)) return { sekme: v as TabId };
    return {};
  },
  head: () => ({
    meta: [{ title: "Çete Savaşları | TLab" }],
  }),
  component: CetePage,
});

type Canlilik = { stop?: () => void; resume?: () => void };

/**
 * The shared liveliness layer (public/games/shared/canlilik): decoration only,
 * so it loads after the game is up and idle (never competing with the game's
 * first load or shifting its real-time clock), once, and stops on leave.
 */
function useCanlilik() {
  useEffect(() => {
    const scope = window as unknown as {
      TarikCanlilik?: Canlilik;
      requestIdleCallback?: (fn: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idle = 0;
    const load = () => {
      if (scope.TarikCanlilik) {
        scope.TarikCanlilik.resume?.();
        return;
      }
      if (document.querySelector("script[data-canlilik-motor]")) return;
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "/games/shared/canlilik/canlilik.css";
      css.dataset.canlilikMotor = "";
      const motor = document.createElement("script");
      motor.src = "/games/shared/canlilik/motor.js";
      motor.async = false;
      motor.dataset.canlilikMotor = "";
      const profile = document.createElement("script");
      profile.src = "/games/shared/canlilik/cete-savaslari.js";
      profile.async = false;
      document.head.append(css, motor, profile);
    };
    const timer = window.setTimeout(() => {
      if (scope.requestIdleCallback) idle = scope.requestIdleCallback(load, { timeout: 2000 });
      else load();
    }, 2500);
    return () => {
      window.clearTimeout(timer);
      if (idle) scope.cancelIdleCallback?.(idle);
      scope.TarikCanlilik?.stop?.();
    };
  }, []);
}

function CetePage() {
  const { t } = useLang();
  useCanlilik();
  return (
    <div className="min-h-dvh bg-bg">
      <div className="relative flex min-h-11 flex-wrap items-center justify-between border-b border-border px-4">
        <Link to="/" className="relative z-10 inline-flex h-11 items-center text-sm text-muted hover:text-fg">
          {t("portal.back", "← Oyunlar")}
        </Link>
        <p className="pointer-events-none order-3 w-full pb-2 text-center font-display text-sm text-fg sm:absolute sm:inset-0 sm:order-none sm:flex sm:items-center sm:justify-center sm:pb-0">
          Çete Savaşları
        </p>
        <LanguageToggle />
      </div>
      <AgeGate>
        <GameApp />
      </AgeGate>
    </div>
  );
}
