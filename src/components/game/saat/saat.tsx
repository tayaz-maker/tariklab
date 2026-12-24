import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { Simge } from "@/components/game/simge";
import { useGorunen } from "@/components/game/sahne/perde";
import { formatClock } from "@/game/clock";
import { olc, type Hal, type Olcum } from "@/game/saat-olcum";
import type { Player } from "@/game/types";

/** The last readings, for as long as the page is open. */
const EN_COK = 36;
let gecmis: { kim: string; an: number; dizi: number[] } = { kim: "", an: -1, dizi: [] };
function yaz(p: Player, nabiz: number) {
  const an = p.gun * 1440 + p.saat * 60 + p.dakika;
  if (gecmis.kim !== p.name || an < gecmis.an) gecmis = { kim: p.name, an, dizi: [nabiz] };
  else if (an > gecmis.an) gecmis = { kim: p.name, an, dizi: [...gecmis.dizi, nabiz].slice(-EN_COK) };
  return gecmis.dizi;
}

const TON: Record<Hal, string> = { sakin: "#82e5a8", hizli: "#ffe08a", yuksek: "#ffb062", kritik: "#ff6a5c" };

/**
 * The watch on the boss's wrist: a small dial beside the clock of the game with his pulse on it, and behind it a
 * page with what the watch reads off him.
 */
export function Saat({ player: gercek, klinige }: { player: Player; klinige: () => void }) {
  const { d } = useDil();
  const player = useGorunen(gercek);
  const o = olc(player);
  const dizi = yaz(player, o.nabiz);
  const [acik, setAcik] = useState(false);
  const kutu = useRef<HTMLDivElement>(null);
  const dugme = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!acik) return;
    const kapat = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || document.querySelector('[role="dialog"]')) return;
      setAcik(false);
      dugme.current?.focus();
    };
    const disari = (e: PointerEvent) => {
      const h = e.target as Element;
      if (!kutu.current?.contains(h) && !dugme.current?.contains(h)) setAcik(false);
    };
    document.addEventListener("keydown", kapat);
    document.addEventListener("pointerdown", disari);
    return () => {
      document.removeEventListener("keydown", kapat);
      document.removeEventListener("pointerdown", disari);
    };
  }, [acik]);

  return (
    <>
      <button
        ref={dugme}
        type="button"
        className="cete-kol"
        style={{ "--ton": TON[o.hal], "--atis": `${(60 / o.nabiz).toFixed(2)}s`, "--dolu": (o.nabiz - 40) / 150 } as CSSProperties}
        data-hal={o.hal}
        aria-expanded={acik}
        aria-label={`${d("Akıllı saat", "Smartwatch", "Inteligentny zegarek")}: ${d("nabız", "pulse", "puls")} ${o.nabiz}`}
        onClick={() => setAcik((v) => !v)}
      >
        <Simge ad="can" />
        <b>{o.nabiz}</b>
      </button>
      {acik ? (
        <div ref={kutu} className="cete-kol-sayfa cete-kaydir" style={{ "--ton": TON[o.hal], "--atis": `${(60 / o.nabiz).toFixed(2)}s` } as CSSProperties}>
          <Kadran player={player} o={o} dizi={dizi} />
          <Olculer o={o} />
          <Uyari
            player={gercek}
            o={o}
            git={() => {
              setAcik(false);
              klinige();
            }}
          />
        </div>
      ) : null}
    </>
  );
}

/** The dial: twelve strokes, the hour, the heart and the line of the last hours. */
function Kadran({ player, o, dizi }: { player: Player; o: Olcum; dizi: readonly number[] }) {
  const { d, t } = useDil();
  const [gun, saat] = formatClock(player).replace(/^GÜN/, t("cete.hud.day", "GÜN")).split(" — ");
  const hal = {
    sakin: d("Sakin", "Calm", "Spokojny"),
    hizli: d("Hızlı", "Fast", "Szybki"),
    yuksek: d("Yüksek", "High", "Wysoki"),
    kritik: d("Kritik", "Critical", "Krytyczny"),
  }[o.hal];
  const alt = Math.min(...dizi, 60) - 4;
  const ust = Math.max(...dizi, 90) + 4;
  const nokta = (v: number, i: number) => `${((i / Math.max(1, dizi.length - 1)) * 100).toFixed(1)} ${(26 - ((v - alt) / (ust - alt)) * 24).toFixed(1)}`;
  return (
    <div className="cete-kol-bas">
      <div className="cete-kadran">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={i % 3 ? "M60 6v5" : "M60 5v9"} transform={`rotate(${i * 30} 60 60)`} />
          ))}
          {/* the hour hand runs around the rim as a point of light */}
          <circle className="saat" cx="60" cy="9" r="3.2" transform={`rotate(${((player.saat % 12) + player.dakika / 60) * 30} 60 60)`} />
        </svg>
        <p>
          <small>{gun}</small>
          <span className="an">{saat}</span>
          <span className="atis">
            <Simge ad="can" />
            {o.nabiz}
          </span>
        </p>
      </div>
      <div className="cete-kol-nabiz">
        <h2>{d("Nabız", "Pulse", "Puls")}</h2>
        <p className="deger">
          {o.nabiz} <small>{d("atım/dk", "bpm", "ud./min")}</small>
        </p>
        <p className="hal">{hal}</p>
        <svg viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true">
          <path d={dizi.length > 1 ? `M${dizi.map(nokta).join("L")}` : "M0 14H100"} />
        </svg>
        <p className="kucuk">{d("Son ölçümler", "Latest readings", "Ostatnie pomiary")}</p>
      </div>
    </div>
  );
}

/** What the bars at the top do not say already. */
function Olculer({ o }: { o: Olcum }) {
  const { d, yuzde } = useDil();
  const satir: [ad: string, deger: string, oran: number, ton: string][] = [
    [d("Tansiyon", "Blood pressure", "Ciśnienie"), `${o.buyuk}/${o.kucuk}`, (o.buyuk - 80) / 120, "#ffb062"],
    [d("Oksijen", "Oxygen", "Tlen"), yuzde(o.oksijen), (o.oksijen - 70) / 30, "#8db7ff"],
    [d("Stres", "Stress", "Stres"), yuzde(o.stres), o.stres / 100, "#ff8fb4"],
    [d("Yorgunluk", "Tiredness", "Zmęczenie"), yuzde(o.yorgunluk), o.yorgunluk / 100, "#d8d9db"],
    [d("Alkol", "Alcohol", "Alkohol"), yuzde(o.alkol), o.alkol / 100, "#ffc46f"],
    [d("Duman", "Smoke", "Dym"), yuzde(o.duman), o.duman / 100, "#a8d8a0"],
  ];
  return (
    <ul className="cete-kol-olculer">
      {satir.map(([ad, deger, oran, ton]) => (
        <li key={ad} style={{ "--ton": ton } as CSSProperties}>
          <span>{ad}</span>
          <b>{deger}</b>
          <i aria-hidden="true">
            <i style={{ transform: `scaleX(${Math.max(0, Math.min(1, oran))})` }} />
          </i>
        </li>
      ))}
    </ul>
  );
}

/** One sentence of advice: what the watch would say first. */
function Uyari({ player, o, git }: { player: Player; o: Olcum; git: () => void }) {
  const { d, dakika } = useDil();
  const [soz, klinik] =
    player.durum === "klinik"
      ? [d(`Tedavi sürüyor. Kalan: ${dakika(player.durumTick)}.`, `Treatment is under way. Left: ${dakika(player.durumTick)}.`, `Leczenie trwa. Pozostało: ${dakika(player.durumTick)}.`), false]
      : player.health < 35
        ? [d("Can düşük. Klinik seni bekliyor.", "Health is low. The clinic is waiting for you.", "Mało zdrowia. Klinika na ciebie czeka."), true]
        : player.isi >= 45
          ? [d("Emniyet peşinde, kalp ondan hızlı. Biraz ortadan kaybol.", "The police are after you and your heart knows it. Lie low for a while.", "Policja depcze ci po piętach i serce to czuje. Przyczaj się na chwilę."), false]
          : o.alkol >= 40 || o.duman >= 40
            ? [d("Kafan güzel. Saat ilerledikçe açılırsın.", "You are not sober. It wears off as the hours pass.", "Nie jesteś trzeźwy. Z czasem przejdzie."), false]
            : o.yorgunluk >= 60
              ? [d("Yorgunsun. Saat geçtikçe toparlanırsın.", "You are tired. You recover as the hours pass.", "Jesteś zmęczony. Z czasem odzyskasz siły."), false]
              : [d("Değerlerin yerinde.", "Your readings are fine.", "Wyniki są w normie."), false];
  return (
    <div className="cete-kol-uyari">
      <p>{soz}</p>
      {klinik ? (
        <Dugme tur="cizgi" onClick={git}>
          {d("Klinik", "Clinic", "Klinika")}
        </Dugme>
      ) : null}
    </div>
  );
}
