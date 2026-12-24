import { useLang } from "@/lib/i18n";
import { useGame } from "@/game/store";

const STEPS = [
  "İlk iş: İcraat’ten pavyon çıkışı veya tombala.",
  "Silah al: Telefon’da Tezgâh’ı aç, eline düzgün bir şey geçir.",
  "Köşe / semt: Sokak’ta köşe bas veya semt sık.",
  "Kasaya yatır: Telefon / Banka — nakit sokakta yanar.",
];

/** These two are done on the telephone. */
export const TELEFON_ADIMI: readonly (number | null)[] = [1, 3];

/** Which of the four first steps the player is at; null once they know the street. */
export function useTutorialStep(): number | null {
  const step = useGame((s) => s.player?.tutorialStep ?? 0);
  return step < 0 || step >= 4 ? null : step;
}

export function TutorialTips({ step }: { step: number }) {
  const { t } = useLang();
  const skip = useGame((s) => s.skipTutorial);
  return (
    <p className="cete-haber-yazi cete-ipucu">
      <b>{step + 1}/4 · </b>
      {t(`cete.tutorial.step${step + 1}`, STEPS[step])}
      <button type="button" className="atla" onClick={skip}>
        {t("cete.tutorial.skip", "Atla")}
      </button>
    </p>
  );
}
