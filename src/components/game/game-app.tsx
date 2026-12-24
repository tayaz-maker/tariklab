import { Component, type ReactNode, lazy, Suspense, useEffect } from "react";
import { CreateCharacter } from "@/components/game/create-character";
import { Dugme } from "@/components/game/dugme";
import { OfflineReady } from "@/components/game/offline-ready";
import { useGame } from "@/game/store";
import { track } from "@/lib/analytics";
import { translate, readLang } from "@/lib/i18n";
import "@/components/game/cete.css";

const GameShell = lazy(() =>
  import("@/components/game/game-shell").then((m) => ({ default: m.GameShell })),
);

class GameCrashGate extends Component<
  { children: ReactNode },
  { crashed: boolean }
> {
  state = { crashed: false };

  static getDerivedStateFromError() {
    return { crashed: true };
  }

  componentDidCatch(error: Error) {
    console.error(error);
    track("crash", { message: error.message });
    const w = window as unknown as { __ceteOnError?: (e: Error) => void };
    w.__ceteOnError?.(error);
  }

  render() {
    if (this.state.crashed) {
      const lang = readLang();
      return (
        <main className="cete-sezon">
          <div className="cete-yafta">
            <h1>{translate(lang, "cete.locked", "Oyun kilitlendi")}</h1>
            <p>{translate(lang, "cete.lockedBody", "Kayıt duruyor. Sayfayı yenilemeden devam et.")}</p>
            <Dugme onClick={() => this.setState({ crashed: false })}>
              {translate(lang, "common.continue", "Devam")}
            </Dugme>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

export function GameApp() {
  const player = useGame((s) => s.player);
  useEffect(() => {
    void import("@/components/game/game-shell");
  }, []);
  return (
    <>
      <OfflineReady />
      {!player ? (
        <CreateCharacter />
      ) : (
        <GameCrashGate>
          <Suspense fallback={<div style={{ minHeight: "100dvh" }} />}>
            <GameShell />
          </Suspense>
        </GameCrashGate>
      )}
    </>
  );
}
