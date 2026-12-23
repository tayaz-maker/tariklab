import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Portre } from "@/components/game/cizim/portre";
import { Deste, Dolgu, Grup, Kart } from "@/components/game/deste";
import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { RivalVoice } from "@/components/game/rival-voice";
import { Haritaya, useSahne } from "@/components/game/sahne/baglam";
import { patronRenkleri } from "@/components/game/sahne/renk";
import { sahne } from "@/components/game/sahne/sahne";
import { Igne } from "@/components/game/sahne/sehir-katmani";
import { Simge } from "@/components/game/simge";
import { canAct } from "@/game/clock";
import {
  CREW,
  ESNAF_COST, ESNAF_STAMINA, IHBAR_STAMINA,
  crewWageHourly, ihanetSeviye,
  HOOD_IDS,
  NEIGHBORHOODS,
  PVP_STAMINA_COST,
  TURF_STAMINA,
  turfHourlyOf,
  turfHaraçHourly,
} from "@/game/data";
import { useGame } from "@/game/store";
import { freeCrew, rivalPressure, turfDefense } from "@/game/formulas";
import type { NeighborhoodId, Player } from "@/game/types";
import { PL_CREW, PL_CREW_NAMES, PL_RIVAL_TITLES } from "@/game/cete-pl";

const KIRMIZI = [1, 0.16, 0.14] as const;
const onda = (r: readonly number[]) =>
  `rgb(${r.map((v) => Math.round(v * 255)).join(" ")})`;

/** Small marks around the sign of a district, in a fan below it. */
const yelpaze = (i: number, n: number): [number, number] => {
  const a = Math.PI * (0.14 + (0.72 * (i + 0.5)) / n);
  return [Math.cos(a) * -15, 5 + Math.sin(a) * 10];
};

export function StreetPanel({ player }: { player: Player }) {
  const { d, lang, phrase, pl, para, yuzde, dakika: minutes } = useDil();
  const { boya, renk } = useSahne();
  const rivals = useGame((s) => s.rivals);
  const attackRival = useGame((s) => s.attackRival);
  const putBounty = useGame((s) => s.putBounty);
  const huntBounty = useGame((s) => s.huntBounty);
  const hireCrew = useGame((s) => s.hireCrew);
  const fireCrew = useGame((s) => s.fireCrew);
  const sitEsnafBar = useGame((s) => s.sitEsnafBar);
  const snitchHood = useGame((s) => s.snitchHood);
  const pressTurf = useGame((s) => s.pressTurf);
  const [bountyId, setBountyId] = useState<string | null>(null);
  const [amount, setAmount] = useState("5000");
  const [odak, setOdak] = useState("");
  const [grup, setGrup] = useState("semt");
  const komut = useRef<((kart: string) => void) | null>(null);
  const blocked = !canAct(player) || player.stamina < PVP_STAMINA_COST;
  const turfBlocked = !canAct(player) || player.stamina < TURF_STAMINA;
  const totalHarac = turfHaraçHourly(player);
  const bountyAmt = Math.round(Number(amount));
  const bountyBad =
    !Number.isFinite(bountyAmt) ||
    bountyAmt < 500 ||
    player.cash < bountyAmt;
  const patron = patronRenkleri(boya).map(onda);

  useEffect(() => () => sahne.durum({ secili: 0 }), []);
  // a district pressed on the map opens its card
  useEffect(() => {
    const h = sahne.istenen;
    sahne.istenen = null;
    if (h) komut.current?.(h);
    return sahne.dokun((x) => komut.current?.(x));
  }, []);

  const semteBak = (h: NeighborhoodId | null) => {
    sahne.durum({ secili: h ? HOOD_IDS.indexOf(h) + 1 : 0 });
    sahne.bak(h ? { semt: h } : "sehir");
  };

  /** Does it, then lets the city answer: whose colour runs through the district. */
  const hamle = (hood: NeighborhoodId, yap: () => void, kimBasi?: string) => {
    const a = useGame.getState().player;
    yap();
    const b = useGame.getState().player;
    if (!a || !b || a === b) return;
    const iyi = kimBasi
      ? b.cash >= a.cash && b.durum === "serbest"
      : (b.turf[hood] ?? 0) >= (a.turf[hood] ?? 0);
    sahne.dalga(hood, iyi ? 62 : 44, iyi ? renk : KIRMIZI);
  };

  const odakRakip = rivals.find((r) => r.id === odak);
  const racon = d("racon", "racon", "racon");
  const itibarRiski = ihanetSeviye(player);

  return (
    <>
      <Deste
        ad="sokak"
        ilk={player.neighborhood}
        basliklar={[
          { id: "semt", ad: d("Semt hâkimiyeti", "District control", "Kontrola dzielnic") },
          { id: "cete", ad: d("Çete", "Crew", "Ekipa") },
          { id: "sokak", ad: d("Sokak", "Street", "Ulica") },
        ]}
        komut={komut}
        onOdak={(kart, g) => {
          setOdak(kart);
          setGrup(g);
          const r = rivals.find((x) => x.id === kart);
          semteBak(g === "semt" && !kart.startsWith("kapak") ? (kart as NeighborhoodId) : (r?.hood ?? null));
        }}
      >
        <Grup id="semt" ad={d("Semt hâkimiyeti", "District control", "Kontrola dzielnic")} gizli={false}>
          <Kart id="kapak-semt" kapak style={{ "--en": "13.5rem" } as CSSProperties}>
            <h2>{d("Semt hâkimiyeti", "District control", "Kontrola dzielnic")}</h2>
            <p>
              {d(
                "Hızlı genişleme ile sakin yerel destek arasında karar ver. Rakipler kontrolünü aşındırır; serbest ekip ve zırh baskıyı azaltır. Semt geliri",
                "Choose fast expansion or quieter local support. Rivals contest control; free crew and armour reduce pressure. District income",
                "Wybierz szybkie rozszerzanie wpływów albo spokojniejsze wsparcie miejscowych. Rywale osłabiają kontrolę; wolna ekipa i pancerz zmniejszają presję. Dochód z dzielnic",
              )}{" "}
              <b>{para(totalHarac)}</b>
              {d("/saat.", "/hour.", "/godz.")}
            </p>
            <p>
              <span className="soluk">{d("Ekip gideri / saat", "Crew wages / hour", "Płace ekipy / godz.")}</span>{" "}
              <b>{para(crewWageHourly(player))}</b>
            </p>
            <p>
              <span className="soluk">{d("Baskı azaltma", "Pressure reduction", "Zmniejszenie presji")}</span>{" "}
              <b>{yuzde(Math.round(turfDefense(player) * 100))}</b>
            </p>
            <details>
              <summary>
                {d("Semt dengesi nasıl işler?", "How district control works", "Jak działa kontrola dzielnic")}
              </summary>
              <p className="kucuk">
                {d(
                  "Ana semtin iş başarısını ve saldırını, her semt gelirini etkiler. Yabancı semtler rakip baskısı dışında her adımda 0,05 puan aşınır. Emniyet 45 ve 70 eşiğinde semt gelirini keser; her 10 oyun dakikasında 0,5 azalır.",
                  "Home control improves job success and attack; every district earns income. Away control loses 0.05 points each tick, before rival pressure. Police attention cuts district income at 45 and 70; it cools by 0.5 each ten-minute game step.",
                  "Kontrola własnej dzielnicy zwiększa skuteczność zleceń i atak; każda dzielnica przynosi dochód. Kontrola obcych dzielnic spada o 0,05 punktu na krok, niezależnie od presji rywali. Presja policji zmniejsza dochód przy progach 45 i 70; spada o 0,5 co 10 minut czasu gry.",
                )}
              </p>
            </details>
          </Kart>
          {NEIGHBORHOODS.map((n) => {
            const pct = Math.floor((player.turf[n.id] ?? 0) * 10) / 10;
            const hour = turfHourlyOf(player, n.id);
            const home = player.neighborhood === n.id;
            const local = rivals.filter((r) => r.hood === n.id && r.alive && r.hospitalTicks === 0);
            const pressure = 1 - local.reduce((chance, r) => chance * (1 - rivalPressure(player, r)), 1);
            return (
              <Kart key={n.id} id={n.id} tur="semt">
                <div className="cete-sokak-adi">
                  <h3 lang="tr">{n.name}</h3>
                  {home ? <span className="ev">{d("ev", "home", "własna")}</span> : null}
                  <span className="yuzde">{yuzde(pct.toLocaleString(d("tr-TR", "en-GB", "pl-PL")))}</span>
                </div>
                <Dolgu oran={pct / 100} className="semt" />
                <p>
                  <b>{para(hour)}</b>
                  {d("/saat · net semt geliri", "/hour · net district income", "/godz. · dochód netto z dzielnicy")}
                </p>
                <div className="cete-hamle">
                  <Dugme
                    className="is-hamle"
                    disabled={turfBlocked || pct >= 100}
                    onClick={() => hamle(n.id, () => pressTurf(n.id))}
                  >
                    {d(
                      `Köşeyi bas · ${TURF_STAMINA} racon · nakit haraç`,
                      `Press the corner · ${TURF_STAMINA} racon · instant cash`,
                      `Przejmij róg · ${TURF_STAMINA} racon · gotówka od razu`,
                    )}
                  </Dugme>
                  <p className="kucuk soluk">
                    {d(
                      "Racon harcar; emniyet +3. Nakit, kazanılan kontrolle orantılıdır.",
                      "Costs racon; attention +3. Cash scales with control gained.",
                      "Kosztuje racon; presja policji +3. Gotówka zależy od zdobytej kontroli.",
                    )}
                  </p>
                  <Dugme
                    tur="cizgi"
                    disabled={!canAct(player) || player.stamina < ESNAF_STAMINA || player.cash < ESNAF_COST}
                    onClick={() => hamle(n.id, () => sitEsnafBar(n.id))}
                  >
                    {d("Esnafla otur", "Visit local traders", "Spotkaj się z kupcami")} · {para(ESNAF_COST)} · {ESNAF_STAMINA}{" "}
                    {racon}
                  </Dugme>
                  <p className="kucuk soluk">
                    {d(
                      `Kontrol +${home ? "7–11" : "4–8"}, itibar +1, can +3; emniyet artmaz.`,
                      `Control +${home ? "7–11" : "4–8"}, reputation +1, health +3; no attention increase.`,
                      `Kontrola +${home ? "7–11" : "4–8"}, reputacja +1, zdrowie +3; presja policji nie rośnie.`,
                    )}
                  </p>
                  <Dugme
                    tur="cizgi"
                    disabled={!canAct(player) || player.stamina < IHBAR_STAMINA || !local.length}
                    onClick={() => hamle(n.id, () => snitchHood(n.id))}
                  >
                    {d("Rakibi ihbar et", "Inform on a rival", "Donieś na rywala")} · {IHBAR_STAMINA} {racon}
                  </Dugme>
                  <p className="kucuk soluk">
                    {d(
                      "Bir yerel rakip devreden çıkar. Kontrol +4, emniyet +10, itibar −2; intikam riski doğar.",
                      "One local rival is sidelined. Control +4, attention +10, reputation −2; revenge follows.",
                      "Jeden miejscowy rywal zostaje wyłączony z gry. Kontrola +4, presja policji +10, reputacja −2; grozi zemsta.",
                    )}
                  </p>
                </div>
                <p className="kucuk">
                  <b>
                    {d("Aktif rakip", "Active rivals", "Aktywni rywale")}: {local.length} ·{" "}
                    {d("baskı / 10 dk", "pressure / 10 min", "presja / 10 min")}: {yuzde(Math.round(pressure * 100))}
                  </b>{" "}
                  <span lang="tr">{local.map((r) => r.name).join(" · ")}</span>
                  {local.length ? null : d("Aktif rakip yok", "No active rival", "Brak aktywnych rywali")}
                </p>
                <p className="kucuk soluk">
                  {d(
                    `Gelir bonusu: %50 / %75 / %100 kontrol. ${home ? "Ana semt: kontrol iş başarısını ve saldırıyı artırır." : "İş/saldırı bonusu yalnız ana semtte."}`,
                    `Income bonus at 50 / 75 / 100%. ${home ? "Home: job success and attack improve with control." : "Job and attack bonuses apply only at home."}`,
                    `Premia do dochodu przy kontroli 50 / 75 / 100%. ${home ? "Własna dzielnica: kontrola zwiększa skuteczność zleceń i atak." : "Premie do zleceń i ataku dotyczą tylko własnej dzielnicy."}`,
                  )}
                </p>
              </Kart>
            );
          })}
        </Grup>

        <Grup id="cete" ad={d("Çete", "Crew", "Ekipa")} gizli={false}>
          <Kart id="kapak-cete" kapak style={{ "--en": "13rem" } as CSSProperties}>
            <h2>{d("Çete", "Crew", "Ekipa")}</h2>
            <p>
              {d(
                "Uzmanlar zor işleri açar. Görevdeki üye ayrılamaz; gözcü veya tetikçiyi işe göndermek semt savunmasını da azaltır.",
                "Specialists unlock harder jobs. Busy crew cannot be dismissed; assigning lookouts or gunmen also weakens district defence.",
                "Specjaliści odblokowują trudniejsze zlecenia. Zajętej osoby nie można zwolnić; wysłanie czujki lub strzelca osłabia obronę dzielnicy.",
              )}
            </p>
            <p>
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
          </Kart>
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
        </Grup>

        <Grup id="sokak" ad={d("Sokak", "Street", "Ulica")} gizli={false}>
          <Kart id="kapak-sokak" kapak>
            <h2>{d("Sokak", "Street", "Ulica")}</h2>
            <p>
              {d(
                "Racon kes. Kazanırsan cebini boşalt — kasa durur. Zenginse sorgu odasına çek.",
                "Take him down. If you win, empty his pockets — the cash box stays put. If he's rich, put him on the list.",
                "Pokonaj rywala. Jeśli wygrasz, opróżnisz mu kieszenie; pieniądze w kasie zostaną na miejscu. Bogatego rywala możesz wpisać na listę.",
              )}
            </p>
          </Kart>
          {rivals.map((r) => {
            const down = r.hospitalTicks > 0;
            const hood = NEIGHBORHOODS.find((n) => n.id === r.hood)?.name ?? "";
            return (
              <Kart
                key={r.id}
                id={r.id}
                tur="kisi"
                ayak={
                  <>
                    <Dugme
                      disabled={blocked || down}
                      onClick={() => hamle(r.hood, () => attackRival(r.id), r.id)}
                    >
                      {d("Racon kes", "Take him down", "Załatw rywala")}
                    </Dugme>
                    {r.bounty > 0 ? (
                      <Dugme
                        tur="tehlike"
                        disabled={blocked || down}
                        onClick={() => hamle(r.hood, () => huntBounty(r.id), r.id)}
                      >
                        {d("Topuktan vur", "Collect the bounty", "Odbierz nagrodę")}
                      </Dugme>
                    ) : null}
                    <Dugme
                      tur="cizgi"
                      aria-expanded={bountyId === r.id}
                      onClick={() => setBountyId(bountyId === r.id ? null : r.id)}
                    >
                      {d("Listeye yaz", "Put on the list", "Wpisz na listę")}
                    </Dugme>
                  </>
                }
              >
                <div className="cete-kisi">
                  <span className="cete-foto yuz" data-yok={down}>
                    <Portre kim={r.name} renk={patron[HOOD_IDS.indexOf(r.hood)]!} />
                  </span>
                  <div>
                    <h3 lang="tr">{r.name}</h3>
                    <p className="soluk">
                      {pl ? PL_RIVAL_TITLES[r.title] ?? r.title : phrase(r.title)} · {d("kıdem", "level", "poziom")} {r.level}
                    </p>
                    <p>
                      <span lang="tr">{hood}</span> · {d("Saldırı", "Attack", "Atak")} {r.attack}
                    </p>
                    <p>
                      <b>{para(r.cash)}</b> · {d("can", "health", "zdrowie")} {Math.max(0, r.health)}
                      {down ? ` · ${minutes(r.hospitalTicks)}` : ""}
                    </p>
                  </div>
                </div>
                {r.bounty > 0 || down || r.revengeTicks > 0 ? (
                  <div className="cete-olcu">
                    {r.bounty > 0 ? (
                      <span className="cete-damgali" style={{ "--ton": "#ff7565" } as CSSProperties}>
                        {d("Ödül", "Bounty", "Nagroda")} {para(r.bounty)}
                      </span>
                    ) : null}
                    {down ? (
                      <span className="cete-damgali" style={{ "--ton": "#ffc46f" } as CSSProperties}>
                        {d("Klinik", "Clinic", "Klinika")}
                      </span>
                    ) : null}
                    {r.revengeTicks > 0 ? (
                      <span className="az">
                        {d("İntikam", "Revenge in", "Zemsta za")} {minutes(r.revengeTicks)}
                      </span>
                    ) : null}
                  </div>
                ) : null}
                {bountyId === r.id ? (
                  <div className="cete-satir">
                    <input
                      className="cete-girdi"
                      aria-label={d("Ödül tutarı", "Bounty amount", "Kwota nagrody")}
                      type="number"
                      inputMode="numeric"
                      min={500}
                      step={500}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                    <Dugme
                      tur="tehlike"
                      disabled={bountyBad}
                      onClick={() => {
                        putBounty(r.id, bountyAmt);
                        setBountyId(null);
                      }}
                    >
                      {d("Koy", "Set", "Ustal")}
                    </Dugme>
                  </div>
                ) : null}
                <RivalVoice rival={r} player={player} lang={lang} hoodName={hood} />
              </Kart>
            );
          })}
        </Grup>
      </Deste>

      <Haritaya>
        {grup === "sokak"
          ? HOOD_IDS.filter((h) => h === odakRakip?.hood).flatMap((h) => {
              const k = HOOD_IDS.indexOf(h);
              const orada = rivals.filter((r) => r.hood === h && r.alive);
              return orada.map((r, i) => {
                const [dx, dz] = yelpaze(i, orada.length);
                return (
                  <Igne key={r.id} id={`rakip:${r.id}`} yer={h} dx={dx} dz={dz} one={odak === r.id}>
                    <button
                      type="button"
                      className="cete-bas"
                      data-yok={r.hospitalTicks > 0}
                      style={{ "--ton": patron[k] } as CSSProperties}
                      aria-pressed={odak === r.id}
                      aria-label={r.name}
                      onClick={() => komut.current?.(r.id)}
                    >
                      <i>
                        <Portre kim={r.name} renk={patron[k]!} />
                      </i>
                    </button>
                  </Igne>
                );
              });
            })
          : null}
        {grup === "cete" && player.crew.length ? (
          <Igne id="ekip" yer={player.neighborhood} dx={9} dz={6}>
            <span className="cete-ekip">
              <Simge ad="adam" /> {freeCrew(player).length}/{player.crew.length}
            </span>
          </Igne>
        ) : null}
      </Haritaya>
    </>
  );
}
