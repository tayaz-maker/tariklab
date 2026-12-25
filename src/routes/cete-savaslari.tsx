import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useLayoutEffect } from "react";
import { AgeGate } from "@/components/game/age-gate";
import { GameApp } from "@/components/game/game-app";
import { useBoya } from "@/components/game/sahne/renk";
import { SehirKatmani } from "@/components/game/sahne/sehir-katmani";
import { useGame } from "@/game/store";
import { TASINAN, telefonEkrani, type TelefonEkrani } from "@/components/game/telefon/uygulamalar";
import type { TabId } from "@/game/types";
import { GAMES } from "@/lib/games";
import { canonical, shareGame } from "@/lib/share";

const GAME = GAMES.find((game) => game.slug === "cete-savaslari")!;

const TABS: TabId[] = ["ben", "icraat", "sokak", "hayat", "klinik"];

export const Route = createFileRoute("/cete-savaslari")({
  ssr: false,
  validateSearch: (raw: Record<string, unknown>): { sekme?: TabId; tel?: TelefonEkrani } => {
    const v = typeof raw.sekme === "string" ? raw.sekme : "";
    const tel = telefonEkrani(raw.tel) ?? TASINAN[v];
    // named even when empty: what is left out here would come back from the address as it was typed
    return { sekme: (TABS as string[]).includes(v) ? (v as TabId) : undefined, tel };
  },
  head: () => ({
    meta: [{ title: "Çete Savaşları · TarikLab" }, { name: "description", content: GAME.subtitle }, ...shareGame(GAME)],
    links: [canonical("/cete-savaslari")],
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

/** The game's own look, for the page and for the windows that open over it, only while the page is open. */
function useCeteLook() {
  const slot = useGame((state) => state.activeSlot) || 1;
  const { hex } = useBoya(slot);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add("cete-gece");
    return () => {
      root.classList.remove("cete-gece");
      root.style.removeProperty("--benim");
    };
  }, []);
  useLayoutEffect(() => {
    document.documentElement.style.setProperty("--benim", hex);
  }, [hex]);
}

function CetePage() {
  useCanlilik();
  useCeteLook();
  return (
    <div className="cete-dunya">
      <SehirKatmani />
      <AgeGate>
        <GameApp />
      </AgeGate>
    </div>
  );
}
