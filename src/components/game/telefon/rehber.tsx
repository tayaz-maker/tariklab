import { useState, type CSSProperties } from "react";
import { Cizim } from "@/components/game/cizim/esya";
import { Portre } from "@/components/game/cizim/portre";
import { Dolgu, Kart } from "@/components/game/deste";
import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { RivalVoice } from "@/components/game/rival-voice";
import { useSahne } from "@/components/game/sahne/baglam";
import {
  ADIM,
  BAGLANTILAR,
  baglantiKayit,
  basamak,
  gorevEngeli,
  soz,
  ulasilir,
  type Yol,
} from "@/game/baglantilar";
import { canAct } from "@/game/clock";
import { CREW, LIFE_KID_MAX, NEIGHBORHOODS, PARTNERS, ihanetSeviye } from "@/game/data";
import { semtAcik } from "@/game/ulke";
import { freeCrew } from "@/game/formulas";
import { useGame } from "@/game/store";
import type { Player } from "@/game/types";
import { PL_CREW, PL_CREW_NAMES, PL_PARTNERS, PL_RIVAL_TITLES } from "@/game/cete-pl";
import { Bolumler } from "./parcalar";

const PARTNER_EN: Record<string, { title: string; desc: string }> = {
  p1: { title: "Lounge DJ", desc: "Headphones round her neck, Galata at night. She keeps it short." },
  p2: { title: "Trainee lawyer", desc: "Levent office, the smell of files. She turns racon into courtroom language." },
  p3: { title: "Car showroom sales", desc: "The showroom, not the classifieds. She sells the Range, you look at it." },
  p4: { title: "Till / nightclub", desc: "She keeps the accounts. When she sits at your table, the district hears." },
};

type Bolum = "gonul" | "ekip" | "rakip" | "tanidik" | "aile";

/** Everybody the boss can ring: his heart, his men, his rivals, the registry office. */
export default function Rehber({ player }: { player: Player }) {
  const { d } = useDil();
  const [bolum, setBolum] = useState<Bolum>("gonul");
  return (
    <>
      <Bolumler
        secili={bolum}
        sec={setBolum}
        bolumler={[
          { id: "gonul", ad: d("İlişkiler", "Relationships", "Relacje") },
          { id: "ekip", ad: d("Çete", "Crew", "Ekipa") },
          { id: "rakip", ad: d("Rakipler", "Rivals", "Rywale") },
          { id: "tanidik", ad: d("Tanıdıklar", "People", "Znajomi") },
          { id: "aile", ad: d("Nikâh", "Wedding", "Ślub") },
        ]}
      />
      {bolum === "gonul" ? <Gonul player={player} /> : null}
      {bolum === "ekip" ? <Ekip player={player} /> : null}
      {bolum === "rakip" ? <Rakipler player={player} /> : null}
      {bolum === "tanidik" ? <Tanidiklar player={player} /> : null}
      {bolum === "aile" ? <Aile player={player} /> : null}
    </>
  );
}

function Gonul({ player }: { player: Player }) {
  const { d, pl, en, para } = useDil();
  const { boya } = useSahne();
  const relate = useGame((s) => s.relate);
  const blocked = !canAct(player);
  return (
    <>
      <p className="cete-tel-soz">
        {d(
          "Laf, hediye, randevu. Gönül 25 olunca ilişki başlat. Sevgiliyle gece geçir; nikâh kartın üstünden. Pavyon ve Amhane soğutur.",
          "Talk, gifts, dates. At 25 you can start a relationship. Spend nights together; the wedding is on her card. The nightclub and Amhane cool things down.",
          "Rozmawiaj, dawaj prezenty i umawiaj się na randki. Przy sympatii 25 możesz rozpocząć związek. Spędzaj noce z partnerką; ślub weźmiesz na jej karcie. Wizyty w lokalu i w Amhane ochładzają relację.",
        )}
      </p>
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
    </>
  );
}

function Ekip({ player }: { player: Player }) {
  const { d, lang, pl, para, phrase, dakika: minutes } = useDil();
  const { boya } = useSahne();
  const hireCrew = useGame((s) => s.hireCrew);
  const fireCrew = useGame((s) => s.fireCrew);
  const itibarRiski = ihanetSeviye(player);
  return (
    <>
      <p className="cete-tel-soz">
        {d(
          "Uzmanlar zor işleri açar. Görevdeki üye ayrılamaz; gözcü veya tetikçiyi işe göndermek semt savunmasını da azaltır.",
          "Specialists unlock harder jobs. Busy crew cannot be dismissed; assigning lookouts or gunmen also weakens district defence.",
          "Specjaliści odblokowują trudniejsze zlecenia. Zajętej osoby nie można zwolnić; wysłanie czujki lub strzelca osłabia obronę dzielnicy.",
        )}
      </p>
      <p className="cete-tel-soz">
        <b>
          {d("Serbest", "Available", "Dostępni")}: {freeCrew(player).length}/{player.crew.length} ·{" "}
          {d("İhanet riski (itibar)", "Betrayal risk (reputation)", "Ryzyko zdrady (reputacja)")}:{" "}
          {d(
            itibarRiski,
            { yok: "none", düşük: "low", orta: "medium", yüksek: "high" }[itibarRiski],
            { yok: "brak", düşük: "niskie", orta: "średnie", yüksek: "wysokie" }[itibarRiski],
          )}
        </b>
      </p>
      {CREW.map((c) => {
        const mine = player.crew.includes(c.id);
        const busy = (player.crewBusy[c.id] ?? 0) > 0;
        return (
          <Kart
            key={c.id}
            id={c.id}
            tur="kisi"
            ayak={
              mine ? (
                <Dugme tur="cizgi" disabled={busy} onClick={() => fireCrew(c.id)}>
                  {busy
                    ? `${d("Görevde", "On assignment", "Na zleceniu")} · ${minutes(player.crewBusy[c.id] ?? 0)}`
                    : d("Defterden sil", "Cut loose", "Zwolnij")}
                </Dugme>
              ) : (
                <Dugme
                  disabled={player.cash < c.hire || player.itibar < c.itibar}
                  onClick={() => hireCrew(c.id)}
                >
                  {d("Al", "Hire", "Zwerbuj")}
                </Dugme>
              )
            }
          >
            <div className="cete-kisi">
              <span className="cete-foto yuz">
                <Portre kim={c.id} renk={mine ? boya.hex : "#c3cad6"} />
              </span>
              <div>
                <h3 lang={lang === "tr" ? "tr" : undefined}>{pl ? PL_CREW_NAMES[c.id] ?? c.name : phrase(c.name)}</h3>
                <p className="soluk">{pl ? PL_CREW[c.id]?.role ?? phrase(c.role) : phrase(c.role)}</p>
                {mine ? (
                  <span className="cete-damgali" style={{ "--ton": "#82e5a8" } as CSSProperties}>
                    {d("Çete", "Crew", "Ekipa")}
                  </span>
                ) : null}
              </div>
            </div>
            <p className="aciklama">{pl ? PL_CREW[c.id]?.perk ?? phrase(c.perk) : phrase(c.perk)}</p>
            <div className="cete-olcu">
              <span className={!mine && player.cash < c.hire ? "az" : undefined}>
                {d("Giriş", "Hire", "Werbunek")} {para(c.hire)}
              </span>
              <span>
                {d("saat", "hour", "godz.")} {para(c.wage)}
              </span>
              <span className={!mine && player.itibar < c.itibar ? "az" : undefined}>
                {d("itibar", "reputation", "reputacja")} {c.itibar}
              </span>
            </div>
          </Kart>
        );
      })}
    </>
  );
}

function Rakipler({ player }: { player: Player }) {
  const { d, lang, pl, phrase, dakika: minutes } = useDil();
  const rivals = useGame((s) => s.rivals);
  return (
    <>
      {rivals
        .filter((r) => r.alive && semtAcik(player, r.hood))
        .map((r) => {
          const hood = NEIGHBORHOODS.find((n) => n.id === r.hood)?.name ?? "";
          return (
            <Kart key={r.id} id={`ara-${r.id}`} tur="kisi">
              <div className="cete-kisi">
                <span className="cete-foto yuz" data-yok={r.hospitalTicks > 0}>
                  <Portre kim={r.name} renk="#c3cad6" />
                </span>
                <div>
                  <h3 lang="tr">{r.name}</h3>
                  <p className="kucuk soluk">
                    {pl ? PL_RIVAL_TITLES[r.title] ?? r.title : phrase(r.title)} · <span lang="tr">{hood}</span>
                  </p>
                  {r.hospitalTicks > 0 ? (
                    <p className="kucuk">
                      {d("Klinik", "Clinic", "Klinika")} · {minutes(r.hospitalTicks)}
                    </p>
                  ) : null}
                </div>
              </div>
              <RivalVoice rival={r} player={player} lang={lang} hoodName={hood} />
            </Kart>
          );
        })}
    </>
  );
}

const iki = (n: number) => String(n).padStart(2, "0");
const YOLLAR: readonly Yol[] = ["a", "b", "red"];

/** The six literary acquaintances: where and when they can be found, what they say, and the job each one has. */
function Tanidiklar({ player }: { player: Player }) {
  const { d, lang, para } = useDil();
  const i = lang === "pl" ? 2 : lang === "en" ? 1 : 0;
  const konus = useGame((s) => s.baglantiKonus);
  const gorev = useGame((s) => s.baglantiGorev);
  const blocked = !canAct(player);
  return (
    <>
      <p className="cete-tel-soz">
        {d(
          "Şehrin kıyısında köşesinde altı kişi. Her birinin yeri ve saati belli. Günün ilk konuşması yakınlığı artırır; 20 olunca bir iş açılır: iki yol, bir ret. Her yol birini sevindirir, birini kırar.",
          "Six people on the edges of the city. Each has a place and hours. The first talk of a day brings you closer; at 20 a job opens: two ways and a refusal. Every way pleases one of them and hurts another.",
          "Sześć osób na obrzeżach miasta. Każda ma swoje miejsce i godziny. Pierwsza rozmowa dnia zbliża was; przy 20 pojawia się sprawa: dwa wyjścia i odmowa. Każde wyjście kogoś cieszy, a kogoś rani.",
        )}
      </p>
      {BAGLANTILAR.map((k) => {
        const r = baglantiKayit(player, k.id);
        const burada = ulasilir(k, player.saat);
        const arayan = player.baglantiArayan === k.id;
        const kapanan = r.q === "a" || r.q === "b" || r.q === "red" ? k.gorev[r.q] : null;
        return (
          <Kart
            key={k.id}
            id={`tanidik-${k.id}`}
            tur="kisi"
            ayak={
              <>
                <Dugme className="is-hamle" disabled={blocked || !burada} onClick={() => konus(k.id)}>
                  {r.n === 0 ? d("Tanış", "Meet", "Poznaj") : d("Konuş", "Talk", "Porozmawiaj")}
                </Dugme>
                {r.q === "acik"
                  ? YOLLAR.map((yol) => {
                      const t = k.gorev[yol];
                      return (
                        <Dugme
                          key={yol}
                          tur="cizgi"
                          disabled={blocked || gorevEngeli(player, k.id, yol) !== null}
                          onClick={() => gorev(k.id, yol)}
                        >
                          {t.ad[i]}
                          {t.bedel ? ` · ${para(t.bedel)}` : ""}
                          {t.takat ? ` · ${d("racon", "stamina", "wytrzymałość")} ${t.takat}` : ""}
                        </Dugme>
                      );
                    })
                  : null}
              </>
            }
          >
            <div className="cete-kisi">
              <span className="cete-foto yuz" data-yok={!burada}>
                <Portre kim={k.ad} renk="#e8c98a" />
              </span>
              <div>
                <h3 lang="tr">{k.ad}</h3>
                <p className="kucuk soluk">{k.rol[i]}</p>
                <p className="kucuk">
                  {k.yer[i]} · {iki(k.saat[0])}:00–{iki(k.saat[1])}:00
                </p>
              </div>
            </div>
            <div className="cete-olcu">
              <span>{ADIM[basamak(r.g)][i]}</span>
              <span>
                {d("yakınlık", "closeness", "bliskość")} {Math.round(r.g)}
              </span>
              <span className={burada ? undefined : "az"}>
                {burada ? d("şimdi burada", "here now", "jest teraz") : d("şimdi yok", "not here now", "teraz nie ma")}
              </span>
            </div>
            {r.soz || arayan ? <p className="cete-tel-balon">{(r.soz ? soz(k, r.soz) : k.ara)[i]}</p> : null}
            {r.q === "acik" ? (
              <>
                <h4>{k.gorev.ad[i]}</h4>
                <p className="aciklama">{k.gorev.soz[i]}</p>
              </>
            ) : null}
            {kapanan ? (
              <p className="kucuk soluk">
                {k.gorev.ad[i]}: {kapanan.ad[i]}
              </p>
            ) : null}
          </Kart>
        );
      })}
    </>
  );
}

function Aile({ player }: { player: Player }) {
  const { d, para } = useDil();
  const { boya } = useSahne();
  const live = useGame((s) => s.live);
  const blocked = !canAct(player);
  const divorceFee = 6000 + player.kids * 4000;
  return (
    <>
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
    </>
  );
}
