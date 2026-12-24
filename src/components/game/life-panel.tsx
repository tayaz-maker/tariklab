import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PL_LIFE_ACTS } from "@/game/cete-pl";
import { Cizim } from "@/components/game/cizim/esya";
import { AileHaberi } from "@/components/game/aile-haberi";
import { Deste, Grup, Kart } from "@/components/game/deste";
import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { Haritaya, useSahne } from "@/components/game/sahne/baglam";
import { sahne, type Yer } from "@/components/game/sahne/sahne";
import { Igne } from "@/components/game/sahne/sehir-katmani";
import { AMHANE_UCRET, HASTALIK, KORUNMA_MAX, KORUNMA_UCRET, sikayet, TAHLIL_UCRET } from "@/game/amhane";
import { canAct } from "@/game/clock";
import { PARTNER_MAP } from "@/game/data";
import { energyMax, staminaMax } from "@/game/formulas";
import { useGame } from "@/game/store";
import type { LifeId, Player } from "@/game/types";

const ACTS: {
  id: LifeId;
  title: string;
  desc: string;
  en: { title: string; desc: string };
  cost: string;
  /** store.live() içindeki asgari nakit — buton boşuna aktif görünmesin. */
  minCash: number;
}[] = [
  {
    id: "bira",
    title: "Bira çek",
    desc: "Köşe tezgâhı, soğuk şişe. Can ve racon açılır, emniyet biraz düşer.",
    en: { title: "Have a beer", desc: "Corner stall, cold bottle. Health and racon recover, heat drops a little." },
    cost: "180 ₺",
    minCash: 180,
  },
  {
    id: "raki",
    title: "Rakı masası",
    desc: "Beyaz, soğuk. Kan yerine gelir, dil açılır.",
    en: { title: "Rakı table", desc: "White and cold. The blood returns, the tongue loosens." },
    cost: "850 ₺",
    minCash: 850,
  },
  {
    id: "esrar",
    title: "Duman",
    desc: "Arka oda. Can ve mermi dolar, emniyet düşer.",
    en: { title: "Smoke", desc: "Back room. Health and energy fill up, heat drops." },
    cost: "1.100 ₺",
    minCash: 1100,
  },
  {
    id: "pavyon",
    title: "Pavyon gecesi",
    desc: "Sahne ışığı, konsomatris, hesap. Adın döner. Sevgili duyarsa soğur.",
    en: { title: "Night at the club", desc: "Stage lights, hostesses, the bill. Your name gets around. If your girlfriend hears, she cools off." },
    cost: "4.200 ₺",
    minCash: 4200,
  },
  {
    id: "amhane",
    title: "Amhane'ye git",
    desc: "Tabelası yarım yanan ev. Racon ve can açılır. Korunmadan giden hastalık kapabilir; sevgili kokudan anlar.",
    en: { title: "Go to Amhane", desc: "The house with half its sign lit. Racon and health recover. Without protection you can catch something; your girlfriend smells it." },
    cost: "2.800 ₺",
    minCash: AMHANE_UCRET,
  },
  {
    id: "korunma",
    title: "Eczane kutusu",
    desc: "Üçlü prezervatif. Cebinde durdukça Amhane'de kendiliğinden kullanılır.",
    en: { title: "A box from the pharmacy", desc: "Three condoms. As long as they are in your pocket, they are used at Amhane by themselves." },
    cost: "60 ₺",
    minCash: KORUNMA_UCRET,
  },
  {
    id: "tahlil",
    title: "Tahlil ve ilaç",
    desc: "Mafya doktoru sessizce bakar. Çoğu hastalık belirti vermez. Tahlil 1.500 ₺, ilaç gerekirse 2.400 ₺ daha.",
    en: { title: "Test and pills", desc: "The mob doctor looks quietly. Most of these never show. The test is ₺1,500, pills another ₺2,400 if needed." },
    cost: "1.500 ₺",
    minCash: TAHLIL_UCRET,
  },
  {
    id: "okey",
    title: "Okey / kâğıt",
    desc: "Çift 7 ya da taş gelmez. Bahis kıdemine göre.",
    en: { title: "Okey / cards", desc: "A pair of sevens or no luck at all. The stake follows your rank." },
    cost: "bahis",
    minCash: 400,
  },
];
const KIRMIZI = [1, 0.16, 0.14] as const;

export function LifePanel({ player }: { player: Player }) {
  const { d, pl, en, para } = useDil();
  const { boya, renk } = useSahne();
  const live = useGame((s) => s.live);
  const blocked = !canAct(player);
  const eMax = energyMax(player.level, player.neighborhood);
  const sMax = staminaMax(player.level);
  const [sonuc, setSonuc] = useState<{
    n: number;
    yer: Yer;
    para: number;
    yan: ReturnType<typeof sahne.bosYan>;
  } | null>(null);
  const sil = useRef(0);
  useEffect(() => () => window.clearTimeout(sil.current), []);
  const gf = player.girlfriend ? PARTNER_MAP[player.girlfriend] : null;

  /** Plays, then shows on the map what the table or the track gave. */
  const oyna = (yer: Yer, yap: () => void) => {
    const once = useGame.getState().player?.cash ?? 0;
    yap();
    const fark = (useGame.getState().player?.cash ?? 0) - once;
    if (!fark) return;
    setSonuc({ n: performance.now(), yer, para: fark, yan: sahne.bosYan(yer) });
    sahne.dalga(yer, 24, fark > 0 ? renk : KIRMIZI);
    window.clearTimeout(sil.current);
    sil.current = window.setTimeout(() => setSonuc(null), 2000);
  };

  return (
    <>
      <Deste
        ad="hayat"
        basliklar={[
          { id: "hayat", ad: d("Hayat", "Life", "Życie") },
        ]}
        ilk={player.pendingFamily ? "aile-haberi" : "bira"}
        onOdak={(kart) =>
          sahne.bak(kart === "pavyon" ? { yer: "pavyon", yakin: 110 } : { yer: player.neighborhood, yakin: 96 })
        }
      >
        <Grup id="hayat" ad={d("Hayat", "Life", "Życie")} gizli={false}>
          <Kart id="kapak-hayat" kapak style={{ "--en": "13rem" } as CSSProperties}>
            <h2>{d("Hayat", "Life", "Życie")}</h2>
            <p>
              {d(
                "İç, oyna, evlen, kumar, at, gönül. Sokak sadece iş değil.",
                "Drink, play, marry, gamble, race horses, fall in love. The street is not only work.",
                "Pij, graj, zakładaj rodzinę, obstawiaj wyścigi i buduj relacje. Ulica to nie tylko praca.",
              )}
              {player.buzz > 0 ? ` ${d("Sarhoşluk", "Drunk", "Upojenie")} ${player.buzz}.` : ""}
              {player.high > 0 ? ` ${d("Duman", "High", "Odurzenie")} ${player.high}.` : ""}
            </p>
            <p>
              {player.married
                ? d(
                    `${player.spouse} ile evlisin${player.kids ? ` · ${player.kids} çocuk` : ""}. Mekan +%5.`,
                    `Married to ${player.spouse}${player.kids ? ` · ${player.kids} children` : ""}. Property income +5%.`,
                    `Małżeństwo: ${player.spouse}${player.kids ? ` · dzieci: ${player.kids}` : ""}. Dochód z lokali +5%.`,
                  )
                : gf
                  ? d(
                      `Sevgili: ${gf.name}. Nikâh 18.000 ₺.`,
                      `Girlfriend: ${gf.name}. A wedding costs ₺18,000.`,
                      `Partnerka: ${gf.name}. Ślub kosztuje 18 000 ₺.`,
                    )
                  : d("Bekârsın.", "You are single.", "Nie masz partnerki.")}
            </p>
            <p className="kucuk">
              {d("Mermi", "Energy", "Energia")} {player.energy}/{eMax} · racon {player.stamina}/{sMax}
            </p>
          </Kart>
          <AileHaberi player={player} />
          {ACTS.map((a) => (
            <Kart
              key={a.id}
              id={a.id}
              tur="dar"
              ayak={
                <Dugme
                  disabled={blocked || player.cash < a.minCash || (a.id === "korunma" && player.kondom >= KORUNMA_MAX) || (a.id === "tahlil" && Boolean(player.bulas?.ilac))}
                  onClick={() => (a.id === "okey" ? oyna(player.neighborhood, () => live(a.id)) : live(a.id))}
                >
                  {d("Yap", "Do it", "Wykonaj")}
                </Dugme>
              }
            >
              <span className="cete-foto esya">
                <Cizim tur="an" id={a.id} renk={boya.hex} />
              </span>
              <h3>{pl ? PL_LIFE_ACTS[a.id]?.title ?? a.title : en ? a.en.title : a.title}</h3>
              <p className="kucuk">{pl ? PL_LIFE_ACTS[a.id]?.desc ?? a.desc : en ? a.en.desc : a.desc}</p>
              <p>
                <b>
                  {a.id === "okey" ? d("bahis", "stake", "stawka") : pl || en ? para(a.minCash) : a.cost}
                </b>
                {a.id === "korunma" ? <span className="kucuk"> · {d("cebinde", "in your pocket", "w kieszeni")} {player.kondom}</span> : null}
                {a.id === "tahlil" && player.bulas?.ilac ? (
                  <span className="kucuk"> · {d(`${HASTALIK[player.bulas.k].ad}: ilaç sürüyor`, "on pills", "w trakcie leczenia")}</span>
                ) : a.id === "tahlil" && sikayet(player) ? (
                  <span className="kucuk"> · {d("şikâyetin var", "something is wrong", "coś ci dolega")}</span>
                ) : null}
              </p>
            </Kart>
          ))}
        </Grup>

      </Deste>

      <Haritaya>
        <Igne id="hayat:pavyon" yer="pavyon">
          <span className="cete-bina" data-benim="true">
            <Cizim tur="an" id="pavyon" renk={boya.hex} />
          </span>
        </Igne>
        {sonuc ? (
          <Igne key={sonuc.n} id="hayat:sonuc" yer={sonuc.yer} one>
            <p
              className="cete-sonuc"
              data-iyi={sonuc.para > 0}
              data-yan={sonuc.yan}
              aria-hidden="true"
            >
              {sonuc.para > 0 ? "+" : ""}
              {para(sonuc.para)}
            </p>
          </Igne>
        ) : null}
      </Haritaya>
    </>
  );
}
