import { useDil } from "@/components/game/dil";
import { Dugme } from "@/components/game/dugme";
import { ESTATES, hoodName, ITEM_MAP } from "@/game/data";
import { PL_ESTATES, PL_ITEMS } from "@/game/cete-pl";
import { IFADE_ARA, IFADE_DUSER, IFADE_ISI, ifadeBekle, ifadeOlur } from "@/game/evatandas";
import { useGame } from "@/game/store";
import type { Player } from "@/game/types";
import type { UygulamaId } from "./uygulamalar";

/** The papers of the boss, each read from the save and leading to the app that deals with it, and one application. */
export default function Vatandas({ player, ac }: { player: Player; ac: (e: UygulamaId) => void }) {
  const { d, pl, para, phrase } = useDil();
  const ifade = useGame((s) => s.ifade);
  const mekan = ESTATES.filter((e) => player.properties.includes(e.id));
  const ev = mekan.filter((e) => e.kind === "konut").at(-1);
  const arac = player.inventory.map((id) => ITEM_MAP[id]).filter((i) => i?.kind === "vehicle");
  const borc = player.senet?.kind === "borc" ? player.senet : null;
  const isi = Math.round(player.isi);
  const bekle = ifadeBekle(player);
  const belgeler: { id: string; git: UygulamaId; ad: string; son: string; kotu?: boolean }[] = [
    { id: "nufus", git: "rehber", ad: d("Nüfus kaydı", "Civil record", "Akta stanu cywilnego"), son: player.married ? d("evli", "married", "w małżeństwie") : d("bekâr", "single", "stan wolny") },
    { id: "adres", git: "harita", ad: d("Adres", "Address", "Adres"), son: ev ? `${hoodName(player.neighborhood)}, ${pl ? PL_ESTATES[ev.id]?.name ?? ev.name : phrase(ev.name)}` : hoodName(player.neighborhood) },
    { id: "tapu", git: "emlak", ad: d("Tapu", "Deeds", "Akty własności"), son: mekan.length ? d(`${mekan.length} tapu`, mekan.length === 1 ? "1 deed" : `${mekan.length} deeds`, `Akty: ${mekan.length}`) : d("tapu yok", "no deeds", "brak aktów") },
    { id: "arac", git: "oto", ad: d("Araç tescili", "Vehicle registration", "Rejestracja pojazdu"), son: arac.length ? `${pl ? PL_ITEMS[arac[0].id]?.name ?? arac[0].name : phrase(arac[0].name)}${arac.length > 1 ? ` +${arac.length - 1}` : ""}` : d("Üstüne kayıtlı araç yok", "No vehicle in your name", "Brak pojazdu na ciebie") },
    { id: "borc", git: "banka", ad: d("Borç ve icra", "Debts and enforcement", "Długi i egzekucja"), son: borc ? para(borc.amount) : d("Açık dosya yok", "No open file", "Brak otwartych spraw"), kotu: Boolean(borc) },
    { id: "karakol", git: "harita", ad: d("Karakol kaydı", "Police record", "Wpis policyjny"), son: player.durum === "nezaret" ? d("Nezarettesin", "You are in a cell", "Jesteś w areszcie") : `${d("Emniyet", "Heat", "Presja policji")} ${isi}/100`, kotu: player.durum === "nezaret" || isi >= 55 },
  ];
  const kotu = belgeler.filter((b) => b.kotu).length;
  return (
    <>
      <p className="cete-tel-soz">
        {kotu
          ? d(`Bakman gereken ${kotu} kayıt var.`, kotu === 1 ? "One entry needs your attention." : `${kotu} entries need your attention.`, `Wpisy wymagające uwagi: ${kotu}.`)
          : isi >= IFADE_ISI
            ? d("Kuyruk yok, sıra no yok. Acil bir kaydın da yok.", "No queue, no ticket, and nothing urgent on record.", "Bez kolejki i numerka. Nic pilnego w aktach.")
            : d("Kuyruk yok, sıra no yok. Kayıtların temiz.", "No queue, no ticket. Your records are in order.", "Bez kolejki i numerka. Wszystko w porządku.")}
      </p>
      <ul className="cete-belgeler" aria-label={d("Belgelerin", "Your papers", "Twoje dokumenty")}>
        {belgeler.map((b) => (
          <li key={b.id}>
            <button type="button" data-belge={b.id} data-kotu={b.kotu || undefined} onClick={() => ac(b.git)}>
              <span>{b.ad}</span>
              <b>{b.son}</b>
            </button>
          </li>
        ))}
      </ul>
      <section className="cete-belge-basvuru">
        <h3>{d("Başvuru", "Application", "Wniosek")}</h3>
        <p>
          {d(
            `Karakola çağrılmadan gidip ifade verirsin: Emniyet ${IFADE_DUSER} düşer. ${IFADE_ARA} günde bir, gösterge ${IFADE_ISI} ve üstündeyken.`,
            `You go to the station and make a statement before they send for you: heat drops by ${IFADE_DUSER}. Once in ${IFADE_ARA} days, while heat is ${IFADE_ISI} or more.`,
            `Składasz zeznanie, zanim cię wezwą: presja policji spada o ${IFADE_DUSER}. Raz na ${IFADE_ARA} dni, gdy wynosi co najmniej ${IFADE_ISI}.`,
          )}
        </p>
        <Dugme disabled={!ifadeOlur(player)} onClick={ifade} data-ifade>
          {bekle
            ? d(`${bekle} gün sonra`, bekle === 1 ? "in 1 day" : `in ${bekle} days`, `za ${bekle} dni`)
            : d("İfade ver", "Make a statement", "Złóż zeznanie")}
        </Dugme>
      </section>
    </>
  );
}
