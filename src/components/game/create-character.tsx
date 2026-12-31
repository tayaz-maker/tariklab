import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Disclaimer } from "@/components/game/disclaimer";
import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { SaveSlotsPanel } from "@/components/game/save-slots-panel";
import { BOYALAR, boyaSec, patronRenkleri, sayiRenk, useBoya } from "@/components/game/sahne/renk";
import { sahne } from "@/components/game/sahne/sahne";
import { SahneAlani } from "@/components/game/sahne/sehir-katmani";
import { Simge } from "@/components/game/simge";
import { UstSerit } from "@/components/game/ust-serit";
import { HOOD_IDS, NEIGHBORHOODS } from "@/game/data";
import { acilisSirasi, ILK_KILIT, SEHIRLER, sehirOf } from "@/game/ulke";
import { useGame } from "@/game/store";
import type { NeighborhoodId } from "@/game/types";
import { unlockUi } from "@/lib/utils";
import { PL_HOODS } from "@/game/cete-pl";

export function CreateCharacter() {
  const [name, setName] = useState("");
  const [hood, setHood] = useState<NeighborhoodId>("eyup");
  const activeSlot = useGame((s) => s.activeSlot) || 1;
  const { d, lang, t, phrase, pl } = useDil();
  const boya = useBoya(activeSlot);

  useEffect(() => {
    unlockUi();
  }, []);

  // the chosen district lights up in the chosen colour before anything is signed
  const sira = HOOD_IDS.indexOf(hood);
  useEffect(() => {
    sahne.durum({
      kilit: [],
      kontrol: HOOD_IDS.map((id) => (id === hood ? 1 : 0)),
      benim: sayiRenk(boya.hex),
      patron: patronRenkleri(boya),
      secili: sira + 1,
    });
  }, [hood, sira, boya]);
  useEffect(() => {
    sahne.ev(hood);
    // İstanbul is looked at quarter by quarter, any other city as a whole
    const c = sehirOf(hood);
    sahne.bak(c.id === "istanbul" ? { semt: hood } : { il: c.id });
    return () => sahne.durum({ secili: 0 });
  }, [hood]);
  const sehir = sehirOf(hood);
  const serit = useRef<HTMLDivElement>(null);
  // a city chosen on the map comes into sight in the row as well
  useEffect(() => {
    const kap = serit.current;
    const b = kap?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (kap && b) kap.scrollTo({ left: b.offsetLeft - (kap.clientWidth - b.offsetWidth) / 2, behavior: "auto" });
  }, [sehir]);
  // a district pressed on the map is chosen, just like in the list
  useEffect(() => sahne.dokun(setHood), []);

  const semtler = useMemo(
    () =>
      NEIGHBORHOODS.filter((n) => sehir.semtler.includes(n.id)).map((n) => ({
        id: n.id,
        ad: n.name,
        blurb: pl ? PL_HOODS[n.id]?.blurb ?? phrase(n.blurb) : phrase(n.blurb),
        perk: pl ? PL_HOODS[n.id]?.perk ?? phrase(n.perk) : phrase(n.perk),
      })),
    [pl, phrase, sehir],
  );
  const secilen = semtler.find((n) => n.id === hood)!;
  const komsu = acilisSirasi(hood).slice(1, 3).map((c) => c.name).join(", ");

  return (
    <main className="cete-kurulus">
      <UstSerit>
        <SaveSlotsPanel />
      </UstSerit>
      <SahneAlani
        basPayi={92}
      >
        <div className="cete-baslik">
          <p>{t("cete.openFile", "Dosya aç")}</p>
          <h1>{t("cete.createTitle", "İsmin, semtin, raconun")}</h1>
        </div>
        {name.trim() ? (
          <p className="cete-imza" aria-hidden="true" lang="tr">
            {name.trim()}
          </p>
        ) : null}
      </SahneAlani>
      <div className="cete-kapi-alt">
        <form
          className="cete-form"
          onSubmit={(e) => {
            e.preventDefault();
            useGame.getState().createPlayer(name, hood);
          }}
        >
          <div className="ikili">
            <label htmlFor="cete-player-name">
              <span className="etiket">{t("cete.name", "Ad")}</span>
              <input
                id="cete-player-name"
                className="ad-girdi"
                value={name}
                maxLength={24}
                placeholder={pl ? "Np. Halil" : "Örn. Halil"}
                autoComplete="off"
                enterKeyHint="done"
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <div>
              <span className="etiket" id="cete-renk-adi">
                {d("Rengin", "Your colour", "Twój kolor")}
              </span>
              <div className="cete-boyalar" role="radiogroup" aria-labelledby="cete-renk-adi">
                {BOYALAR.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    role="radio"
                    aria-checked={b.id === boya.id}
                    aria-label={b.ad[lang]}
                    title={b.ad[lang]}
                    style={{ "--b": b.hex } as CSSProperties}
                    onClick={() => boyaSec(activeSlot, b.id)}
                  />
                ))}
              </div>
            </div>
          </div>
          <div>
            <span className="etiket">{d("Şehir", "City", "Miasto")}</span>
            <div className="cete-sehirler" ref={serit}>
              <button type="button" className="harita" onClick={() => sahne.bak("ulke")}>
                <Simge ad="harita" /> {d("Türkiye", "Türkiye", "Turcja")}
              </button>
              {SEHIRLER.map((c) => (
                <button key={c.id} type="button" lang="tr" aria-pressed={c === sehir} onClick={() => c !== sehir && setHood(c.semtler[0]!)}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="etiket">{t("cete.hood", "Semt")}</span>
            <div className="cete-semtler" style={{ "--kac": semtler.length } as CSSProperties}>
              {semtler.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className="cete-semt-sec"
                  aria-pressed={hood === n.id}
                  onClick={() => setHood(n.id)}
                >
                  <span className="tabela" lang="tr">
                    {n.ad}
                  </span>
                  <span className="yazi">{n.blurb}</span>
                  <span className="fayda">{n.perk}</span>
                </button>
              ))}
            </div>
          </div>
          <p className="cete-semt-bilgi" aria-live="polite">
            {secilen.blurb}
            <b>{secilen.perk}</b>
          </p>
          <div className="son">
            <Dugme type="submit">{t("cete.street", "Sokağa in")}</Dugme>
            <div>
              <p className="ince">
                {d(
                  `${ILK_KILIT}. kıdemden itibaren her kıdemde bir şehir açılır, en yakından başlayarak: ${komsu}…`,
                  `From level ${ILK_KILIT} on every level opens a city, the nearest first: ${komsu}…`,
                  `Od poziomu ${ILK_KILIT} każdy poziom otwiera jedno miasto, najpierw najbliższe: ${komsu}…`,
                )}{" "}
                {t("cete.createBody", "Hesap gerekmez. Slot {n} bu cihazda tutulur. Cebin boş iner.", { n: activeSlot })}
              </p>
              <Disclaimer />
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}
