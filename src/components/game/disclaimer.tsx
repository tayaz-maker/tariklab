import { useLang } from "@/lib/i18n";

export function Disclaimer() {
  const { lang } = useLang();
  return (
    <p className="cete-not">
      {lang === "pl"
        ? "Fikcja. Gra nie zachęca do hazardu, narkotyków ani przemocy w prawdziwym życiu. 18+."
        : lang === "en"
          ? "Fiction. The game does not encourage real gambling, drugs or violence. 18+."
          : "Kurgusal içerik. Gerçek kumar, uyuşturucu veya şiddet teşviki değil. 18+."}
    </p>
  );
}
