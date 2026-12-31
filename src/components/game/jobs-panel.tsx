import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Portre } from "@/components/game/cizim/portre";
import { Deste, Dolgu, Grup, Kart, type DesteBasligi } from "@/components/game/deste";
import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { Haritaya, useSahne } from "@/components/game/sahne/baglam";
import { perdeAc, perdeKapat } from "@/components/game/sahne/perde";
import { sahne, type Yer } from "@/components/game/sahne/sahne";
import { Igne } from "@/components/game/sahne/sehir-katmani";
import { Simge } from "@/components/game/simge";
import { canAct } from "@/game/clock";
import { CONTRACT_MAP, ITEM_MAP, JOB_TIERS, jobEnergyCost } from "@/game/data";
import { jobSuccessChance, missionCrewBlock, missionCrewNeed } from "@/game/formulas";
import { buildOutcomeMoment, createMomentGate, type OutcomeMoment } from "@/game/outcome-moment";
import { useGame } from "@/game/store";
import { yerel } from "@/game/ulke";
import type { Player, Risk } from "@/game/types";
import { PL_CONTRACTS, PL_ITEMS, PL_JOBS, PL_JOB_TIERS } from "@/game/cete-pl";
import { OutcomeMomentCard } from "./outcome-moment";

/** Ink on paper, light on the map. */
/** How hot a job is: its light, and how many of the five lamps burn. */
const RISK: Record<Risk, { isik: string; duzey: number }> = {
  Düşük: { isik: "#7ff0a0", duzey: 1 },
  Orta: { isik: "#ffe08a", duzey: 2 },
  Yüksek: { isik: "#ffb062", duzey: 3 },
  "Çok Yüksek": { isik: "#ff7d6b", duzey: 4 },
  Kritik: { isik: "#ff6a9c", duzey: 5 },
};
const YOL_SURESI = 780;

interface Sonuc {
  is: string;
  n: number;
  iyi: boolean;
  para: number;
  xp: number;
  can: number;
  nezaret: boolean;
  yan: ReturnType<typeof sahne.bosYan>;
}

export function JobsPanel({ player, telefonda }: { player: Player; telefonda?: boolean }) {
  const { t, phrase, pl, para, yuzde } = useDil();
  const { renk } = useSahne();
  const doJob = useGame((s) => s.doJob);
  const skipHour = useGame((s) => s.skipHour);
  const [moment, setMoment] = useState<OutcomeMoment | null>(null);
  const [gate] = useState(createMomentGate);
  const closeMoment = useCallback(() => setMoment(null), []);
  // taking out the telephone puts the receipt away, or it would lie on the telephone
  useEffect(() => {
    if (telefonda) setMoment(null);
  }, [telefonda]);
  const [odak, setOdak] = useState("");
  const [grup, setGrup] = useState("k1");
  const [sonuc, setSonuc] = useState<Sonuc | null>(null);
  const komut = useRef<((kart: string) => void) | null>(null);
  const onde = useRef("");
  const donus = useRef(0);
  const ev = player.neighborhood;

  const bak = (id: string, sure = 900) => {
    sahne.bak({ yol: `${ev}>${id}` }, sure);
    sahne.goster(`${ev}>${id}`, renk);
  };
  useEffect(() => {
    if (onde.current) sahne.goster(`${ev}>${onde.current}`, renk);
  }, [renk, ev]);
  useEffect(
    () => () => {
      window.clearTimeout(donus.current);
      sahne.goster(null, [1, 1, 1]);
    },
    [],
  );

  const completeJob = (id: string, xp: number) => {
    const before = useGame.getState();
    doJob(id);
    const after = useGame.getState();
    const outcome = buildOutcomeMoment(before, after, id);
    if (gate(outcome, performance.now())) setMoment(outcome);
    const a = before.player;
    const b = after.player;
    if (!a || !b || a === b) return;

    // the game has decided; now the city shows the way there
    const iyi = b.jobsDone > a.jobsDone;
    const vardi = () => {
      // on a narrow stage the news would lie over the sum: it waits until that has been read
      perdeAc(window.innerWidth < 1180 ? 1500 : 0);
      setSonuc({
        is: id,
        n: performance.now(),
        iyi,
        para: b.cash - a.cash,
        xp: iyi ? xp : 0,
        can: iyi ? 0 : Math.round(b.health - a.health),
        nezaret: b.durum === "nezaret",
        yan: sahne.bosYan(id as Yer),
      });
      sahne.dalga(id as Yer, iyi ? 26 : 34, iyi ? renk : [1, 0.16, 0.14]);
      window.clearTimeout(donus.current);
      donus.current = window.setTimeout(() => {
        setSonuc(null);
        if (onde.current === id) sahne.goster(`${ev}>${id}`, renk);
      }, 2300);
    };
    window.clearTimeout(donus.current);
    setSonuc(null);
    if (sahne.sur(`${ev}>${id}`, renk, YOL_SURESI, vardi)) perdeKapat(a, before.logs, YOL_SURESI + 350);
    else vardi();
  };

  const blocked = !canAct(player);
  const contract = player.contractId ? CONTRACT_MAP[player.contractId] : null;
  const isAdi = (id: string, ad: string) => yerel(pl ? PL_JOBS[id]?.name ?? phrase(ad) : phrase(ad), ev);
  const esyaAdi = (id: string) =>
    pl ? PL_ITEMS[id]?.name ?? phrase(ITEM_MAP[id]?.name ?? id) : phrase(ITEM_MAP[id]?.name ?? id);

  const basliklar: DesteBasligi[] = [
    ...(contract
      ? [
          {
            id: "sozlesme",
            ad: t("cete.jobs.contract", "Sözleşme"),
            yuz: <Portre kim={contract.npc} renk="#f0d9b0" />,
          },
        ]
      : []),
    ...JOB_TIERS.map((tier) => ({
      id: `k${tier.tier}`,
      ust: { soz: t("cete.jobs.tier", "Kademe"), no: String(tier.tier) },
      ad: pl ? PL_JOB_TIERS[tier.tier] ?? phrase(tier.title) : phrase(tier.title),
    })),
  ];

  const isler = JOB_TIERS.flatMap((tier) =>
    tier.missions.map((m) => {
      const missing = (m.requiredItems ?? []).filter((id) => !player.inventory.includes(id));
      const cost = jobEnergyCost(player, m.energyCost);
      const crewNote = missionCrewBlock(player, m.risk);
      return {
        m,
        kademe: tier.tier,
        missing,
        cost,
        noEnergy: player.energy < cost,
        crewNeed: missionCrewNeed(m.risk),
        crewNote,
        kapali: missing.length > 0 || Boolean(crewNote),
        marked: contract?.missionId === m.id,
      };
    }),
  );

  return (
    <>
      <Deste
        ad="icraat"
        basliklar={basliklar}
        ilk={isler.find((x) => x.marked && !x.kapali)?.m.id ?? "j101"}
        komut={komut}
        onOdak={(kart, g) => {
          // the man with the contract stands where his job is
          const is = kart === "sozlesme" ? (contract?.missionId ?? "") : kart;
          onde.current = is;
          setOdak(is);
          if (g !== "sozlesme") setGrup(g);
          if (is) bak(is);
        }}
      >
        {contract ? (
          <Grup id="sozlesme" ad={t("cete.jobs.contract", "Sözleşme")}>
            <Kart
              id="sozlesme"
              tur="kisi"
              ayak={
                <Dugme tur="cizgi" onClick={() => komut.current?.(contract.missionId)}>
                  {isAdi(contract.missionId, isler.find((x) => x.marked)?.m.name ?? "")}
                </Dugme>
              }
            >
              <div className="cete-kisi">
                <span className="cete-foto yuz">
                  <Portre kim={contract.npc} renk="#f0d9b0" />
                </span>
                <div>
                  <h3 lang="tr">{contract.npc}</h3>
                  <p className="soluk">{t("cete.jobs.contract", "Sözleşme")}</p>
                </div>
              </div>
              <p className="aciklama">
                {yerel(pl ? PL_CONTRACTS[contract.id] ?? phrase(contract.text) : phrase(contract.text), ev)}
              </p>
              <p className="soluk">
                {t("cete.jobs.bonusDeadline", "İcraatı bitir, +{bonus} bonus. Yarın biter.", {
                  bonus: para(contract.bonus),
                })}
              </p>
            </Kart>
          </Grup>
        ) : null}
        {JOB_TIERS.map((tier) => (
          <Grup
            key={tier.tier}
            id={`k${tier.tier}`}
            ad={pl ? PL_JOB_TIERS[tier.tier] ?? phrase(tier.title) : phrase(tier.title)}
          >
            {isler
              .filter((x) => x.kademe === tier.tier)
              .map(({ m, missing, cost, noEnergy, crewNeed, crewNote, kapali, marked }, i) => {
                const chance = Math.round(jobSuccessChance(player, m.risk, m.id) * 100);
                return (
                  <Kart
                    key={m.id}
                    id={m.id}
                    tur="is"
                    ayak={
                      <>
                        <Dugme
                          disabled={blocked || noEnergy || kapali}
                          onClick={() => completeJob(m.id, m.xpGain)}
                        >
                          {t("cete.jobs.take", "İcraata çık")}
                        </Dugme>
                        {noEnergy && !kapali && !blocked ? (
                          <Dugme tur="cizgi" onClick={skipHour}>
                            {t("cete.hud.passHour", "1 saat geçir")}
                          </Dugme>
                        ) : null}
                      </>
                    }
                  >
                    <div className="cete-bas-satir">
                      <h3>{isAdi(m.id, m.name)}</h3>
                      <div className="cete-damgalar">
                        <span
                          className="cete-damgali"
                          data-duzey={RISK[m.risk].duzey}
                          style={{ "--ton": RISK[m.risk].isik, "--duzey": RISK[m.risk].duzey } as CSSProperties}
                        >
                          {t(`cete.risk.${m.risk}`, m.risk)}
                        </span>
                        {marked ? (
                          <span className="cete-damgali is-levha" style={{ "--ton": "#f0d9b0" } as CSSProperties}>
                            {t("cete.jobs.contract", "Sözleşme")}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <p className="aciklama">{yerel(pl ? PL_JOBS[m.id]?.desc ?? phrase(m.desc) : phrase(m.desc), ev)}</p>
                    {tier.tier === 1 && i === 0 && player.jobsDone < 3 ? (
                      <p className="cete-ilave">
                        {t("cete.jobs.starterHelp", "Çaylak defteri: önce pavyon çıkışı, sonra tombala. Mermi yetmezse saati geçir.")}
                      </p>
                    ) : null}
                    <p className="odul">
                      {para(m.rewardCashMin)}–{para(m.rewardCashMax)}
                    </p>
                    <div className="cete-olcu">
                      <span className={noEnergy ? "az" : undefined}>
                        <Simge ad="enerji" />
                        {t("cete.jobs.energy", "Mermi")} {cost}
                      </span>
                      <span>+{m.xpGain} XP</span>
                      <span>
                        {t("cete.jobs.chance", "Şans")} {yuzde(chance)}
                      </span>
                      {crewNeed ? (
                        <span className={crewNote ? "az" : undefined}>
                          <Simge ad="adam" />
                          {pl ? `Ekipa: ${crewNeed}` : `${crewNeed} ${t("cete.jobs.crew", "adam")}`}
                        </span>
                      ) : null}
                    </div>
                    <Dolgu oran={chance / 100} />
                    {missing.length > 0 ? (
                      <p className="uyari">
                        {t("cete.jobs.required", "Gerekli:")} {missing.map(esyaAdi).join(", ")}
                      </p>
                    ) : null}
                    {crewNote ? (
                      <p className="uyari">
                        {t("cete.jobs.crewUnavailable", crewNote, { count: crewNeed })}
                      </p>
                    ) : null}
                  </Kart>
                );
              })}
          </Grup>
        ))}
      </Deste>

      <Haritaya>
        {isler
          .filter((x) => `k${x.kademe}` === grup || x.marked)
          .map(({ m, kapali, marked }) => (
            <Igne key={m.id} id={`is:${m.id}`} yer={m.id as Yer} one={odak === m.id}>
              {marked && contract ? (
                <button
                  type="button"
                  className="cete-bas"
                  style={{ "--ton": "#f0d9b0" } as CSSProperties}
                  aria-pressed={odak === m.id}
                  aria-label={isAdi(m.id, m.name)}
                  onClick={() => komut.current?.(m.id)}
                >
                  <i>
                    <Portre kim={contract.npc} renk="#f0d9b0" />
                  </i>
                </button>
              ) : (
                <button
                  type="button"
                  className="cete-nokta"
                  data-kapali={kapali}
                  style={{ "--ton": RISK[m.risk].isik } as CSSProperties}
                  aria-pressed={odak === m.id}
                  aria-label={isAdi(m.id, m.name)}
                  onClick={() => komut.current?.(m.id)}
                >
                  <i>{odak === m.id ? <Simge ad="icraat" /> : kapali ? <Simge ad="kilit" /> : null}</i>
                </button>
              )}
            </Igne>
          ))}
        {sonuc ? (
          <Igne key={sonuc.n} id="sonuc" yer={sonuc.is as Yer} one>
            <p
              className="cete-sonuc"
              data-iyi={sonuc.iyi}
              data-yan={sonuc.yan}
              aria-hidden="true"
            >
              {sonuc.para ? `${sonuc.para > 0 ? "+" : ""}${para(sonuc.para)}` : null}
              {sonuc.xp ? <small>+{sonuc.xp} XP</small> : null}
              {sonuc.can < 0 ? (
                <small>
                  <Simge ad="can" /> {sonuc.can}
                </small>
              ) : null}
              {sonuc.nezaret ? <Simge ad="emniyet" /> : null}
              {!sonuc.iyi && !sonuc.para && !sonuc.nezaret && sonuc.can >= 0 ? <Simge ad="kapat" /> : null}
            </p>
          </Igne>
        ) : null}
      </Haritaya>
      <OutcomeMomentCard moment={moment} onClose={closeMoment} />
    </>
  );
}
