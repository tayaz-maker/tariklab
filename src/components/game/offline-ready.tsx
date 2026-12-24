import { useEffect, useState } from "react";
import { registerOfflineWorker } from "@/lib/offline-worker";
import { useLang } from "@/lib/i18n";
import { Dugme } from "@/components/game/dugme";

const DISMISS_KEY = "cete-install-dismissed";

function isIos() {
  if (typeof navigator === "undefined") return false;
  return /iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && Boolean((navigator as { standalone?: boolean }).standalone))
  );
}

export function OfflineReady() {
  const { t } = useLang();
  const [ready, setReady] = useState(false);
  const [offline, setOffline] = useState(
    typeof navigator !== "undefined" ? !navigator.onLine : false,
  );
  const [installEvent, setInstallEvent] = useState<{
    prompt: () => Promise<void>;
  } | null>(null);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  useEffect(() => {
    void registerOfflineWorker()
      ?.then((reg) => {
        setReady(Boolean(reg.active || reg.waiting || reg.installing));
        void prefetchGameChunks();
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (localStorage.getItem(DISMISS_KEY)) return;
    if (isStandalone()) return;
    const onPrompt = (e: Event) => {
      e.preventDefault();
      const ev = e as Event & { prompt: () => Promise<void> };
      setInstallEvent(ev);
      setHint(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    if (isIos()) setHint(true);
    const t = window.setTimeout(() => {
      if (!localStorage.getItem(DISMISS_KEY) && !isStandalone()) setHint(true);
    }, 4000);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.clearTimeout(t);
    };
  }, []);

  if (offline) {
    return (
      <p className="cete-cevrimdisi">
        {t("cete.offline.badge", "Çevrimdışı · kayıt yerelde")}
      </p>
    );
  }

  if (!hint || isStandalone()) {
    return ready ? <p className="sr-only">{t("cete.offline.ready", "Çevrimdışı kopya hazır.")}</p> : null;
  }

  return (
    <div className="cete-kur">
      <p>
        <b>{t("cete.offline.installTitle", "Ana ekrana ekle")}</b>
      </p>
      <p>
        {isIos()
          ? t("cete.offline.iosHint", "Paylaş → Ana Ekrana Ekle. Sonra netsiz açılır.")
          : t("cete.offline.installHint", "Kur, bir kez online aç, sonra uçak modunda oyna.")}
      </p>
      <div className="cete-dugmeler">
        {installEvent ? (
          <Dugme
            onClick={() => {
              void installEvent.prompt();
              setHint(false);
            }}
          >
            {t("cete.offline.install", "Kur")}
          </Dugme>
        ) : null}
        <Dugme
          tur="cizgi"
          onClick={() => {
            localStorage.setItem(DISMISS_KEY, "1");
            setHint(false);
          }}
        >
          {t("cete.offline.dismiss", "Tamam")}
        </Dugme>
      </div>
    </div>
  );
}

function prefetchGameChunks() {
  void Promise.allSettled([
    import("@/components/game/game-shell"),
    import("@/components/game/me-panel"),
    import("@/components/game/telefon/telefon"),
    import("@/components/game/telefon/mesajlar"),
    import("@/components/game/telefon/rehber"),
    import("@/components/game/telefon/harita"),
    import("@/components/game/telefon/banka"),
    import("@/components/game/telefon/borsa"),
    import("@/components/game/telefon/dukkan"),
    import("@/components/game/telefon/emlak"),
    import("@/components/game/telefon/bahis"),
    import("@/components/game/street-panel"),
    import("@/components/game/life-panel"),
    import("@/components/game/clinic-panel"),
    import("@/components/game/jobs-panel"),
  ]);
}
