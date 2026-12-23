import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Simge } from "@/components/game/simge";
import { LanguageToggle } from "@/components/portal/language-toggle";
import { useLang } from "@/lib/i18n";

/** The strip over the screens before the game: the way back and the languages. */
export function UstSerit({ children }: { children?: ReactNode }) {
  const { t } = useLang();
  return (
    <div className="cete-ust">
      <Link to="/" className="cete-geri">
        <Simge ad="geri" />
        <span>{t("portal.back", "← Oyunlar").replace(/^←\s*/, "")}</span>
      </Link>
      <div className="cete-ust-sag">
        {children}
        <LanguageToggle className="cete-dil" />
      </div>
    </div>
  );
}
