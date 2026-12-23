import { useEffect, useState } from "react";
import { Dugme } from "@/components/game/dugme";
import { SahneAlani } from "@/components/game/sahne/sehir-katmani";
import { sahne } from "@/components/game/sahne/sahne";
import { UstSerit } from "@/components/game/ust-serit";
import { track } from "@/lib/analytics";
import { useLang } from "@/lib/i18n";

const KEY = "cete-age-ok";

export function ageOk() {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(KEY) === "1";
}

export function AgeGate({ children }: { children: React.ReactNode }) {
  const [ok, setOk] = useState(() => ageOk());
  const { t } = useLang();
  useEffect(() => {
    if (!ok) sahne.bak("sehir", 0);
  }, [ok]);
  if (ok) return <>{children}</>;
  return (
    <main className="cete-kapi">
      <UstSerit />
      <SahneAlani basPayi={104}>
        <p className="cete-isim" aria-hidden="true">
          Çete<b>Savaşları</b>
        </p>
      </SahneAlani>
      <div className="cete-kapi-alt">
        <div className="cete-yafta">
          <h1>{t("cete.ageTitle", "18+ onay")}</h1>
          <p>
            {t(
              "cete.ageBody",
              "Kurgusal yeraltı simülasyonu. Gerçek kumar, uyuşturucu veya şiddet teşviki değil. 18 yaşından küçüksen çık.",
            )}
          </p>
          <Dugme
            onClick={() => {
              window.localStorage.setItem(KEY, "1");
              track("yas_onay");
              setOk(true);
            }}
          >
            {t("cete.ageBtn", "18 yaşından büyüğüm")}
          </Dugme>
        </div>
      </div>
    </main>
  );
}
