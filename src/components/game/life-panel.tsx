import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { PL_LIFE_ACTS, PL_PARTNERS } from "@/game/cete-pl";
import { Cizim } from "@/components/game/cizim/esya";
import { Portre } from "@/components/game/cizim/portre";
import { Deste, Dolgu, Grup, Kart } from "@/components/game/deste";
import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { Haritaya, useSahne } from "@/components/game/sahne/baglam";
import { sahne, type Yer } from "@/components/game/sahne/sahne";
import { Igne } from "@/components/game/sahne/sehir-katmani";
import { canAct } from "@/game/clock";
import {
  HORSE_PRICE,
  HORSE_TRAIN,
  LIFE_KID_MAX,
  PARTNER_MAP,
  PARTNERS,
  RACE_FIELD,
} from "@/game/data";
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
    id: "okey",
    title: "Okey / kâğıt",
    desc: "Çift 7 ya da taş gelmez. Bahis kıdemine göre.",
    en: { title: "Okey / cards", desc: "A pair of sevens or no luck at all. The stake follows your rank." },
    cost: "bahis",
    minCash: 400,
  },
];
const PARTNER_EN: Record<string, { title: string; desc: string }> = {
  p1: { title: "Lounge DJ", desc: "Headphones round her neck, Galata at night. She keeps it short." },
  p2: { title: "Trainee lawyer", desc: "Levent office, the smell of files. She turns racon into courtroom language." },
  p3: { title: "Car showroom sales", desc: "The showroom, not the classifieds. She sells the Range, you look at it." },
  p4: { title: "Till / nightclub", desc: "She keeps the accounts. When she sits at your table, the district hears." },
};

const CHIPS = [250, 1000, 5000, 20000];
const FIS = ["#0f6a45", "#1c4fa8", "#9c2219", "#2a2d35"];
const YER: Record<string, { yer: Yer; yakin: number }> = {
  pavyon: { yer: "pavyon", yakin: 110 },
  kumar: { yer: "r104", yakin: 130 },
  at: { yer: "veliefendi", yakin: 140 },
};
const KIRMIZI = [1, 0.16, 0.14] as const;

export function LifePanel({ player }: { player: Player }) {
  const { d, pl, en, para } = useDil();
  const { boya, renk } = useSahne();
  const live = useGame((s) => s.live);
  const gamble = useGame((s) => s.gamble);
  const betRace = useGame((s) => s.betRace);
  const buyHorse = useGame((s) => s.buyHorse);
  const trainHorse = useGame((s) => s.trainHorse);
  const raceHorse = useGame((s) => s.raceHorse);
  const relate = useGame((s) => s.relate);
  const resolveFamily = useGame((s) => s.resolveFamily);
  const blocked = !canAct(player);
  const eMax = energyMax(player.level, player.neighborhood);
  const sMax = staminaMax(player.level);
  const [stake, setStake] = useState(1000);
  const [grup, setGrup] = useState("hayat");
  const [sonuc, setSonuc] = useState<{
    n: number;
    yer: Yer;
    para: number;
    yan: ReturnType<typeof sahne.bosYan>;
  } | null>(null);
  const sil = useRef(0);
  useEffect(() => () => window.clearTimeout(sil.current), []);
  const chip = Math.min(stake, player.cash);
  // store: bahis 100'ün altındaysa hiçbir masa oynamaz.
  const noBet = blocked || chip < 100 || player.cash < chip;
  const gf = player.girlfriend ? PARTNER_MAP[player.girlfriend] : null;
  const divorceFee = 6000 + player.kids * 4000;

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

  const fisler = (
    <div className="cete-fis">
      {CHIPS.map((n, i) => (
        <button
          key={n}
          type="button"
          aria-pressed={stake === n}
          style={{ "--fis": FIS[i] } as CSSProperties}
          onClick={() => setStake(n)}
        >
          {para(n)}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <Deste
        ad="hayat"
        basliklar={[
          { id: "hayat", ad: d("Hayat", "Life", "Życie") },
          { id: "kumar", ad: d("Kumarhane", "Casino", "Kasyno") },
          { id: "at", ad: "Veliefendi" },
          { id: "iliski", ad: d("İlişkiler", "Relationships", "Relacje") },
          { id: "aile", ad: d("Nikâh", "Wedding", "Ślub") },
        ]}
        ilk={player.pendingFamily ? "aile-haberi" : "bira"}
        onOdak={(kart, g) => {
          setGrup(g);
          sahne.bak(YER[kart] ?? YER[g] ?? { yer: player.neighborhood, yakin: 96 });
        }}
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
              {d("Mermi", "Energy", "Energia")} {player.energy}/{eMax} · racon {player.stamina}/{sMax} ·{" "}
              {d("bahis", "stake", "stawka")} {para(chip)}
            </p>
          </Kart>
          {player.pendingFamily ? (
            <Kart
              id="aile-haberi"
              tur="genis"
              ayak={
                <>
                  <Dugme
                    className="is-hamle"
                    disabled={blocked || (!player.married && player.cash < 18000)}
                    onClick={() => resolveFamily("evlen")}
                  >
                    {d("Karısıyla evlen", "Marry the mother", "Poślub matkę dziecka")}
                  </Dugme>
                  <Dugme tur="cizgi" disabled={blocked} onClick={() => resolveFamily("ustlen")}>
                    {d("Gizle, masrafı üstlen", "Hide it, cover the costs", "Ukryj sprawę, pokryj koszty")}
                  </Dugme>
                  <Dugme tur="cizgi" disabled={blocked} onClick={() => resolveFamily("reddet")}>
                    {d("Yoktun, duymadın", "You weren't there, you heard nothing", "Zaprzecz wszystkiemu")}
                  </Dugme>
                </>
              }
            >
              <div className="cete-kisi">
                <span className="cete-foto yuz">
                  <Portre kim={player.pendingFamily.partnerId} renk={boya.hex} />
                </span>
                <div>
                  <h3>{d("Çocuk haberi", "News of a child", "Wiadomość o dziecku")}</h3>
                  <p className="kucuk">
                    {d(
                      `${player.pendingFamily.name} kapıda. Mahalle kulağı ince. Karar senin — racon ve itibar buna göre döner.`,
                      `${player.pendingFamily.name} is at the door. The neighbourhood has sharp ears. It's your call — racon and reputation will follow.`,
                      `${player.pendingFamily.name} stoi w drzwiach. W dzielnicy szybko rozchodzą się plotki. Decyzja należy do ciebie — wpłynie na racon i reputację.`,
                    )}
                  </p>
                </div>
              </div>
            </Kart>
          ) : null}
          {ACTS.map((a) => (
            <Kart
              key={a.id}
              id={a.id}
              tur="dar"
              ayak={
                <Dugme
                  disabled={blocked || player.cash < a.minCash}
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
              </p>
            </Kart>
          ))}
        </Grup>

        <Grup id="kumar" ad={d("Kumarhane", "Casino", "Kasyno")} gizli={false}>
          <Kart id="kapak-kumar" kapak yapisik>
            <h2>{d("Kumarhane", "Casino", "Kasyno")}</h2>
            <p className="kucuk">
              {d(
                "Rulet, blackjack, slot, kazı kazan. Masa evi biraz yer.",
                "Roulette, blackjack, slots, scratch cards. The house keeps a small edge.",
                "Ruletka, blackjack, automaty i zdrapki. Kasyno ma niewielką przewagę.",
              )}
            </p>
            {fisler}
          </Kart>
          <CasinoCard
            id="slot"
            title="Slot"
            desc={d(
              "Üç makara. Üç 7 on iki kat.",
              "Three reels. Three sevens pay twelve times the stake.",
              "Trzy bębny. Trzy siódemki dają dwunastokrotność stawki.",
            )}
          >
            <Dugme disabled={noBet} onClick={() => oyna("r104", () => gamble("slot", chip))}>
              {d("Oyna", "Play", "Graj")}
            </Dugme>
          </CasinoCard>
          <CasinoCard
            id="kazi"
            title={d("Kazı kazan", "Scratch card", "Zdrapka")}
            desc={d("Çizgi ya altın ya boş.", "Under the foil it's gold or nothing.", "Pod warstwą jest złoto albo nic.")}
          >
            <Dugme disabled={noBet} onClick={() => oyna("r104", () => gamble("kazi", chip))}>
              {d("Oyna", "Play", "Graj")}
            </Dugme>
          </CasinoCard>
          <CasinoCard
            id="blackjack"
            title="Blackjack"
            desc={d(
              "Bir el, krupiye. 21'e yakın olan alır.",
              "One hand against the dealer. Closest to 21 takes it.",
              "Jedno rozdanie z krupierem. Wygrywa wynik bliższy 21.",
            )}
          >
            <Dugme disabled={noBet} onClick={() => oyna("r104", () => gamble("blackjack", chip))}>
              {d("Oyna", "Play", "Graj")}
            </Dugme>
          </CasinoCard>
          <CasinoCard
            id="rulet"
            title={d("Rulet", "Roulette", "Ruletka")}
            desc={d(
              "Kırmızı / siyah iki kat. Tek sayı otuz beş.",
              "Red or black pays double. A single number pays thirty-five.",
              "Czerwone lub czarne płaci dwa razy stawkę. Jeden numer — trzydzieści pięć razy.",
            )}
          >
            <Dugme
              tur="tehlike"
              disabled={noBet}
              onClick={() => oyna("r104", () => gamble("rulet", chip, "kirmizi"))}
            >
              {d("Kırmızı", "Red", "Czerwone")}
            </Dugme>
            <Dugme
              tur="tehlike"
              className="is-siyah"
              disabled={noBet}
              onClick={() => oyna("r104", () => gamble("rulet", chip, "siyah"))}
            >
              {d("Siyah", "Black", "Czarne")}
            </Dugme>
            <Dugme tur="cizgi" disabled={noBet} onClick={() => oyna("r104", () => gamble("rulet", chip, "sayi"))}>
              {d("Tek sayı", "Single number", "Jeden numer")}
            </Dugme>
          </CasinoCard>
        </Grup>

        <Grup id="at" ad="Veliefendi" gizli={false}>
          <Kart id="kapak-at" kapak yapisik>
            <h2 className="uzun">Veliefendi</h2>
            <p className="kucuk">
              {d(
                "Bahis ya da kendi atın. Form düşer, çalıştırırsın.",
                "Bet, or run your own horse. When its form drops, you train it.",
                "Obstawiaj wyścigi lub kup własnego konia. Gdy jego forma spadnie, możesz go trenować.",
              )}
            </p>
            {fisler}
          </Kart>
          {RACE_FIELD.map((h, i) => (
            <Kart
              key={h.name}
              id={`at-${i}`}
              tur="dar"
              ayak={
                <Dugme disabled={noBet} onClick={() => oyna("veliefendi", () => betRace(i, chip))}>
                  {d("Bahis", "Bet", "Obstaw")}
                </Dugme>
              }
            >
              <span className="cete-foto esya">
                <Cizim tur="an" id="at" renk={["#f0d9b0", "#8db7ff", "#ff7a66", "#86dd9f"][i]!} />
              </span>
              <h3 lang="tr">{h.name}</h3>
              <span className="fiyat">
                {pl
                  ? h.odds.toLocaleString("pl-PL", { minimumFractionDigits: 1, maximumFractionDigits: 1 })
                  : h.odds.toFixed(1)}
                x
              </span>
            </Kart>
          ))}
          <Kart
            id="kendi-at"
            tur="mekan"
            ayak={
              player.horse ? (
                <>
                  <Dugme
                    className="is-hamle"
                    disabled={blocked || player.cash < HORSE_TRAIN || player.energy < 5}
                    onClick={trainHorse}
                  >
                    {d("Çalıştır", "Train", "Trenuj")} · {para(HORSE_TRAIN)}
                  </Dugme>
                  <Dugme
                    tur="cizgi"
                    disabled={blocked || player.energy < 6}
                    onClick={() => oyna("veliefendi", raceHorse)}
                  >
                    {d("Yarıştır", "Race", "Wystaw w wyścigu")}
                  </Dugme>
                </>
              ) : (
                <Dugme disabled={blocked || player.cash < HORSE_PRICE} onClick={buyHorse}>
                  {d("At al", "Buy a horse", "Kup konia")} · {para(HORSE_PRICE)}
                </Dugme>
              )
            }
          >
            <span className="cete-foto esya">
              <Cizim tur="an" id="at" renk={boya.hex} />
            </span>
            <h3>{d("At sahipliği", "Your own horse", "Własny koń")}</h3>
            {player.horse ? (
              <>
                <p>
                  <b lang="tr">{player.horse.name}</b> · {d("hız", "speed", "prędkość")}{" "}
                  {Math.round(player.horse.speed)} · {d("form", "form", "forma")} {Math.round(player.horse.form)}
                </p>
                <Dolgu oran={player.horse.form / 100} />
              </>
            ) : (
              <p className="kucuk">
                {d(
                  "Bir at al, çalıştır, kupa koş.",
                  "Buy a horse, train it, run for the cup.",
                  "Kup konia, trenuj go i walcz o puchar.",
                )}
              </p>
            )}
          </Kart>
        </Grup>

        <Grup id="iliski" ad={d("İlişkiler", "Relationships", "Relacje")} gizli={false}>
          <Kart id="kapak-iliski" kapak style={{ "--en": "12.5rem" } as CSSProperties}>
            <h2>{d("İlişkiler", "Relationships", "Relacje")}</h2>
            <p>
              {d(
                "Laf, hediye, randevu. Gönül 25 olunca ilişki başlat. Sevgiliyle gece geçir; nikâh kartın üstünden. Pavyon soğutur.",
                "Talk, gifts, dates. At 25 you can start a relationship. Spend nights together; the wedding is on her card. The nightclub cools things down.",
                "Rozmawiaj, dawaj prezenty i umawiaj się na randki. Przy sympatii 25 możesz rozpocząć związek. Spędzaj noce z partnerką; ślub weźmiesz na jej karcie. Wizyty w lokalu ochładzają relację.",
              )}
            </p>
          </Kart>
          {PARTNERS.map((p) => {
            const aff = Math.round(player.relations?.[p.id] ?? 0);
            const isGf = player.girlfriend === p.id;
            const yazi = pl ? PL_PARTNERS[p.id] : en ? PARTNER_EN[p.id] : undefined;
            return (
              <Kart
                key={p.id}
                id={p.id}
                tur="genis"
                ayak={
                  <>
                    <Dugme
                      className="is-hamle"
                      disabled={blocked || player.married || player.cash < 400 || player.stamina < 3}
                      onClick={() => relate(p.id, "flort")}
                    >
                      {d("Laf at", "Chat her up", "Zagadaj")}
                    </Dugme>
                    <Dugme
                      tur="cizgi"
                      disabled={blocked || player.cash < p.gift}
                      onClick={() => relate(p.id, "hediye")}
                    >
                      {d("Hediye", "Gift", "Prezent")} · {para(p.gift)}
                    </Dugme>
                    <Dugme
                      tur="cizgi"
                      disabled={blocked || player.cash < p.date || player.stamina < 4}
                      onClick={() => relate(p.id, "randevu")}
                    >
                      {d("Randevu", "Date", "Randka")}
                    </Dugme>
                    {!player.married && !player.girlfriend && aff >= 25 ? (
                      <Dugme className="is-hamle" disabled={blocked} onClick={() => relate(p.id, "baslat")}>
                        {d("İlişki başlat", "Start a relationship", "Rozpocznij związek")}
                      </Dugme>
                    ) : null}
                    {isGf ? (
                      <>
                        <Dugme
                          className="is-hamle"
                          disabled={blocked || player.stamina < 4}
                          onClick={() => relate(p.id, "gece")}
                        >
                          {d("Gece geçir", "Spend the night", "Spędź noc")}
                        </Dugme>
                        {!player.married ? (
                          <Dugme
                            className="is-hamle"
                            disabled={blocked || player.cash < 18000 || player.itibar < 12}
                            onClick={() => relate(p.id, "evlen")}
                          >
                            {d("Evlen", "Marry", "Weź ślub")}
                          </Dugme>
                        ) : null}
                        <Dugme tur="cizgi" disabled={blocked} onClick={() => relate(p.id, "bitir")}>
                          {d("Bitir", "End it", "Zakończ związek")}
                        </Dugme>
                      </>
                    ) : null}
                  </>
                }
              >
                <div className="cete-kisi">
                  <span className="cete-foto yuz">
                    <Portre kim={p.id} renk={isGf ? boya.hex : "#ffb7a0"} />
                  </span>
                  <div>
                    <h3 lang="tr">
                      {p.name}
                      {isGf ? <small> {d("sevgili", "girlfriend", "partnerka")}</small> : null}
                    </h3>
                    <p className="kucuk">
                      <b>{yazi?.title ?? p.title}.</b> {yazi?.desc ?? p.desc}
                    </p>
                    <p>
                      <b>{aff}/100</b>
                    </p>
                    <Dolgu oran={aff / 100} className="semt" />
                  </div>
                </div>
              </Kart>
            );
          })}
        </Grup>

        <Grup id="aile" ad={d("Nikâh", "Wedding", "Ślub")} gizli={false}>
          <Kart
            id="nikah"
            tur="mekan"
            ayak={
              <>
                <Dugme
                  className="is-hamle"
                  disabled={blocked || player.married || player.cash < 18000 || player.itibar < 12}
                  onClick={() => live("evlen")}
                >
                  {d("Evlen", "Marry", "Weź ślub")} · {para(18000)}
                </Dugme>
                <Dugme
                  tur="cizgi"
                  disabled={blocked || !player.married || player.cash < divorceFee}
                  onClick={() => live("bosan")}
                >
                  {d("Boşan", "Divorce", "Rozwiedź się")}
                </Dugme>
              </>
            }
          >
            <span className="cete-foto esya">
              <Cizim tur="an" id="nikah" renk={boya.hex} />
            </span>
            <h2>{d("Nikâh", "Wedding", "Ślub")}</h2>
            <p className="kucuk">
              {d(
                "Sevgilin varsa onunla. Yoksa mahalle ayarlar. Evlenince emlak şişer.",
                "With your girlfriend if you have one. If not, the neighbourhood arranges it. Marriage swells property income.",
                "Poślub partnerkę albo pozwól dzielnicy znaleźć ci żonę. Małżeństwo zwiększa dochód z nieruchomości.",
              )}
            </p>
          </Kart>
          <Kart
            id="cocuk"
            tur="mekan"
            ayak={
              <Dugme
                disabled={blocked || !player.married || player.kids >= LIFE_KID_MAX || player.cash < 8000}
                onClick={() => live("cocuk")}
              >
                {d("Çocuk yap", "Have a child", "Miej dziecko")} · {para(8000)}
              </Dugme>
            }
          >
            <span className="cete-foto esya">
              <Cizim tur="an" id="cocuk" renk={boya.hex} />
            </span>
            <h3>{d("Çocuk", "Children", "Dzieci")}</h3>
            <p className="kucuk">
              {d(
                `En fazla ${LIFE_KID_MAX}. Saatlik harcama artar. İtibar basar.`,
                `${LIFE_KID_MAX} at most. Hourly costs rise. Reputation grows.`,
                `Maksymalnie ${LIFE_KID_MAX}. Rosną wydatki godzinowe i reputacja.`,
              )}
            </p>
          </Kart>
        </Grup>
      </Deste>

      <Haritaya>
        {(
          [
            ["pavyon", "pavyon", grup === "hayat"],
            ["rulet", "r104", grup === "kumar"],
            ["at", "veliefendi", grup === "at"],
          ] as const
        ).map(([an, yer, acik]) =>
          acik ? (
            <Igne key={an} id={`hayat:${an}`} yer={yer}>
              <span className="cete-bina" data-benim="true">
                <Cizim tur="an" id={an} renk={boya.hex} />
              </span>
            </Igne>
          ) : null,
        )}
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

function CasinoCard({
  id,
  title,
  desc,
  children,
}: {
  id: string;
  title: string;
  desc: string;
  children: ReactNode;
}) {
  const { boya } = useSahne();
  return (
    <Kart id={id} tur="dar" ayak={children}>
      <span className="cete-foto esya">
        <Cizim tur="an" id={id} renk={boya.hex} />
      </span>
      <h3>{title}</h3>
      <p className="kucuk">{desc}</p>
    </Kart>
  );
}
