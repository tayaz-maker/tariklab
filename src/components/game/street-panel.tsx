import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Cizim } from "@/components/game/cizim/esya";
import { Portre } from "@/components/game/cizim/portre";
import { Deste, Dolgu, Grup, Kart } from "@/components/game/deste";
import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { KoseCard } from "@/components/game/kose-card";
import { Haritaya, useSahne } from "@/components/game/sahne/baglam";
import { patronRenkleri } from "@/components/game/sahne/renk";
import { sahne } from "@/components/game/sahne/sahne";
import { Igne } from "@/components/game/sahne/sehir-katmani";
import { canAct } from "@/game/clock";
import {
  ESNAF_COST, ESNAF_STAMINA, IHBAR_STAMINA,
  crewWageHourly,
  HOOD_IDS,
  NEIGHBORHOODS,
  PVP_STAMINA_COST,
  TURF_STAMINA,
  turfHourlyOf,
  turfHaraçHourly,
} from "@/game/data";
import { useGame } from "@/game/store";
import { rivalPressure, turfDefense } from "@/game/formulas";
import type { CityId, NeighborhoodId, Player } from "@/game/types";
import { acilisKidemi, acilisSirasi, sehirAcik, sehirOf, semtAcik, SEHIRLER, siradakiSehir } from "@/game/ulke";
import { Simge } from "@/components/game/simge";
import { PL_RIVAL_TITLES } from "@/game/cete-pl";

const KIRMIZI = [1, 0.16, 0.14] as const;
const onda = (r: readonly number[]) =>
  `rgb(${r.map((v) => Math.round(v * 255)).join(" ")})`;

/** Small marks around the sign of a district, in a fan below it. */
const yelpaze = (i: number, n: number): [number, number] => {
  const a = Math.PI * (0.14 + (0.72 * (i + 0.5)) / n);
  return [Math.cos(a) * -15, 5 + Math.sin(a) * 10];
};

/** The quarter the street was left at, for as long as the page is open. */
const sonSehir: { semt: NeighborhoodId | null } = { semt: null };

export function StreetPanel({ player }: { player: Player }) {
  const { d, phrase, pl, para, yuzde, dakika: minutes } = useDil();
  const { boya, renk } = useSahne();
  const rivals = useGame((s) => s.rivals);
  const attackRival = useGame((s) => s.attackRival);
  const putBounty = useGame((s) => s.putBounty);
  const huntBounty = useGame((s) => s.huntBounty);
  const sitEsnafBar = useGame((s) => s.sitEsnafBar);
  const snitchHood = useGame((s) => s.snitchHood);
  const pressTurf = useGame((s) => s.pressTurf);
  const [bountyId, setBountyId] = useState<string | null>(null);
  const [amount, setAmount] = useState("5000");
  const [odak, setOdak] = useState("");
  const [grup, setGrup] = useState("semt");
  // one city lies on the shutter at a time; the page is left with the one it was opened with last
  const [sehirNo, setSehirNo] = useState<CityId>(() => {
    const h = sahne.istenen ?? sonSehir.semt;
    const c = sehirOf(h && semtAcik(player, h) ? h : player.neighborhood);
    return c.id;
  });
  const sehir = SEHIRLER.find((c) => c.id === sehirNo)!;
  const gidilecek = useRef("");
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
    const ac = (x: NeighborhoodId) => {
      const p = useGame.getState().player;
      if (!p) return;
      // a closed city says on the page of the country when it opens
      if (!semtAcik(p, x)) return void komut.current?.("ulke");
      gidilecek.current = x;
      sonSehir.semt = x;
      setSehirNo(sehirOf(x).id);
      komut.current?.(x);
    };
    if (h) ac(h);
    return sahne.dokun(ac);
  }, []);
  // the cards of another city are there after this has been drawn
  useEffect(() => {
    if (gidilecek.current) komut.current?.(gidilecek.current);
    gidilecek.current = "";
  }, [sehirNo]);
  const sehreGit = (id: CityId) => {
    const ilk = SEHIRLER.find((c) => c.id === id)!.semtler;
    const semt = ilk.includes(player.neighborhood) ? player.neighborhood : ilk[0]!;
    sonSehir.semt = semt;
    if (id === sehirNo) return void komut.current?.(semt);
    gidilecek.current = semt;
    setSehirNo(id);
  };
  const semtler = NEIGHBORHOODS.filter((n) => sehir.semtler.includes(n.id));
  const buradakiler = rivals.filter((r) => sehir.semtler.includes(r.hood));
  const siradaki = siradakiSehir(player);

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

  return (
    <>
      <Deste
        ad="sokak"
        ilk={sonSehir.semt && sehir.semtler.includes(sonSehir.semt) ? sonSehir.semt : sehir.semtler.includes(player.neighborhood) ? player.neighborhood : sehir.semtler[0]}
        basliklar={[
          { id: "ulke", ad: d("Türkiye", "Türkiye", "Turcja") },
          { id: "semt", ad: <span lang="tr">{sehir.name}</span> },
          { id: "kose", ad: d("Torbacı köşesi", "Dealer's corner", "Punkt dilerski") },
          { id: "sokak", ad: d("Sokak", "Street", "Ulica") },
        ]}
        komut={komut}
        onOdak={(kart, g) => {
          setOdak(kart);
          setGrup(g);
          if (g === "kose") {
            sahne.durum({ secili: 0 });
            sahne.bak({ yer: player.neighborhood, yakin: 90 });
            return;
          }
          if (g === "ulke") {
            sahne.durum({ secili: 0 });
            sahne.bak("ulke");
            return;
          }
          const r = rivals.find((x) => x.id === kart);
          if (kart.startsWith("kapak")) {
            sahne.durum({ secili: 0 });
            sahne.bak({ il: sehir.id });
            return;
          }
          semteBak(g === "semt" ? (kart as NeighborhoodId) : (r?.hood ?? null));
        }}
      >
        <Grup id="ulke" ad={d("Türkiye", "Türkiye", "Turcja")} gizli={false}>
          <Kart id="ulke" tur="genis">
            <div className="cete-sokak-adi">
              <h2>{d("Türkiye çete savaşları", "The gang wars of Türkiye", "Wojny gangów w Turcji")}</h2>
            </div>
            <p className="kucuk">
              {siradaki
                ? d(
                    `Sıradaki şehir ${siradaki.name}: ${acilisKidemi(player.neighborhood, siradaki.id)}. kıdemde açılır. Sen ${player.level}. kıdemdesin.`,
                    `Next city: ${siradaki.name}, at level ${acilisKidemi(player.neighborhood, siradaki.id)}. You are level ${player.level}.`,
                    `Następne miasto: ${siradaki.name}, na poziomie ${acilisKidemi(player.neighborhood, siradaki.id)}. Masz poziom ${player.level}.`,
                  )
                : d("On iki şehrin yolu da açık.", "The roads to all twelve cities are open.", "Drogi do wszystkich dwunastu miast są otwarte.")}
            </p>
            <ul className="cete-ulke">
              {acilisSirasi(player.neighborhood).map((c) => {
                const acik = sehirAcik(player, c.id);
                const bende = c.semtler.filter((h) => (player.turf[h] ?? 0) > 50).length;
                const kidem = acilisKidemi(player.neighborhood, c.id);
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      aria-pressed={acik && c.id === sehirNo}
                      aria-label={acik ? undefined : `${c.name}, ${d("açılacağı kıdem:", "opens at level", "od poziomu")} ${kidem}`}
                      disabled={!acik}
                      onClick={() => sehreGit(c.id)}
                    >
                      <span lang="tr">{c.name}</span>
                      {acik ? (
                        <b>
                          {bende}/{c.semtler.length}
                        </b>
                      ) : (
                        <small>
                          <Simge ad="kilit" />
                          {kidem}
                        </small>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </Kart>
        </Grup>

        <Grup id="semt" ad={d("Semt hâkimiyeti", "District control", "Kontrola dzielnic")} gizli={false}>
          <Kart id="kapak-semt" kapak style={{ "--en": "13.5rem" } as CSSProperties}>
            <h2>
              <span lang="tr">{sehir.name}</span>: {d("semt hâkimiyeti", "district control", "kontrola dzielnic")}
            </h2>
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
          {semtler.map((n) => {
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

        <Grup id="kose" ad={d("Torbacı köşesi", "Dealer's corner", "Punkt dilerski")} gizli={false}>
          <KoseCard player={player} />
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
          {buradakiler.map((r) => {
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
        {grup === "kose" ? (
          <Igne id="mekan:kose" yer={player.neighborhood} dz={-8} one>
            <span className="cete-bina" data-benim={player.kose > 0}>
              <Cizim tur="an" id="kose" renk={boya.hex} />
            </span>
          </Igne>
        ) : null}
      </Haritaya>
    </>
  );
}
