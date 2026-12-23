import { useLang } from "@/lib/i18n";
import { useState } from "react";
import { Dugme } from "@/components/game/dugme";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useGame } from "@/game/store";
import { unlockUi } from "@/lib/utils";

export function ResetConfirm({
  className,
  label = "Dosyayı yak",
}: {
  className?: string;
  label?: string;
}) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Dugme tur="cizgi" className={className} onClick={() => setOpen(true)}>
        {label === "Dosyayı yak" ? t("cete.reset.title", "Dosyayı yak") : label}
      </Dugme>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="cete-pencere">
          <DialogHeader>
            <DialogTitle>{t("cete.reset.title", "Dosyayı yak")}</DialogTitle>
            <DialogDescription>
              {t("cete.reset.body", "Kayıt, kasa, semt, çete, ev — hepsi gider. Bu mahalle seni unutur. Emin misin?")}
            </DialogDescription>
          </DialogHeader>
          <div className="cete-dugmeler son">
            <Dugme tur="cizgi" onClick={() => setOpen(false)}>
              {t("common.cancel", "Vazgeç")}
            </Dugme>
            <Dugme
              tur="tehlike"
              onClick={() => {
                setOpen(false);
                unlockUi();
                window.setTimeout(() => {
                  unlockUi();
                  useGame.getState().resetGame();
                }, 0);
              }}
            >
              {t("common.delete", "Yak")}
            </Dugme>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function ResetLink({ className }: { className?: string }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Dugme tur="cizgi" className={className} onClick={() => setOpen(true)}>
        {t("cete.reset.restart", "Dosyayı yak, baştan başla")}
      </Dugme>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="cete-pencere">
          <DialogHeader>
            <DialogTitle>{t("cete.reset.title", "Dosyayı yak")}</DialogTitle>
            <DialogDescription>
              {t("cete.reset.shortBody", "Kayıt silinir. Geri dönüş yok.")}
            </DialogDescription>
          </DialogHeader>
          <div className="cete-dugmeler son">
            <Dugme tur="cizgi" onClick={() => setOpen(false)}>
              {t("common.cancel", "Vazgeç")}
            </Dugme>
            <Dugme
              tur="tehlike"
              onClick={() => {
                setOpen(false);
                unlockUi();
                window.setTimeout(() => {
                  unlockUi();
                  useGame.getState().resetGame();
                }, 0);
              }}
            >
              {t("common.delete", "Yak")}
            </Dugme>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
