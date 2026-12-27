// Only the passenger’s choices and the fare. The street and the journey label belong to the game.
import type { World } from "../core/types.ts";
import { tl } from "../core/money.ts";
import { clockText } from "../core/time.ts";
import { answerDriver } from "../sim/street/misafir.ts";
import { MBSOZ } from "../world/street/metrobus.ts";
import { MB_AD, type MbVerb, mbSec, mbSecenek } from "../sim/street/metrobus.ts";
import { UC_AD, type UcVerb, ucNerede, ucSec, ucSecenek } from "../sim/street/ucus.ts";
import { HAVALAR } from "../world/havalimani.ts";
import { type BusTicket, yolcuSec } from "../sim/street/otobus.ts";
import { burasi } from "../sim/yer.ts";
import { kapilarOf, semtAdi } from "../world/areas/index.ts";

type Dolmus = NonNullable<BusTicket["dolmus"]>;
const aboard = (d: Dolmus, m: number) => Math.min(8, d.ilk + Math.max(0, m - d.basla));

const style = `
#otobus{position:absolute;left:var(--sal);right:var(--sar);bottom:calc(68px + var(--sab));margin:auto;width:min(444px,100% - 12px - var(--sal) - var(--sar));pointer-events:none;text-align:center;font:600 14px/1.25 var(--sans)}
#otobus:has(~#panel:not([hidden])),#otobus:has(~#title:not([hidden])),body.in-photo #otobus{display:none}
#otobus header,#otobus p{width:fit-content;max-width:100%;margin:auto;background:#110a24ec;padding:3px 8px}
#otobus header,#otobus footer{display:flex;justify-content:center;align-items:center;gap:2px 8px}
#otobus header{flex-wrap:wrap}
#otobus strong{color:var(--gold)}
#otobus time{font:800 13px var(--num)}
#otobus small{font-size:13px;color:var(--cyan)}
#otobus footer{gap:4px;margin-top:4px}
#otobus button{pointer-events:auto;transition:none;transform:none;padding:0 6px;font-size:14px;min-width:64px}
#otobus button::before{content:attr(data-no) " · "}
body[data-touch] #otobus button::before{display:none}
@media(max-height:360px){
  #otobus{bottom:calc(56px + var(--sab));width:min(492px,100% - 12px - var(--sal) - var(--sar));line-height:16px}
  #otobus header,#otobus p{padding-block:1px}
  #otobus footer{margin-top:2px}
}
`;

const titles = { ...MB_AD, sor: "Sen nereye?", sagol: "Sağ ol", dur: "Sağda dur, lütfen.", bas: "Kartı bas", otur: "Otur", ver: "Yer ver", ayakta: "Ayakta kal", in: "İn", uzat: "Parayı uzat", musait: "Müsait bir yerde!" };
type Verb = keyof typeof titles | UcVerb;

function choices(bus: BusTicket, remaining: number): Verb[] {
  const d = bus.dolmus, list: Verb[] = [];
  if (!remaining) return list;
  if (d) {
    if (d.dur !== undefined) return list;
    if (d.el === undefined) list.push("uzat");
    else if (bus.basti && remaining <= 4) list.push("musait");
    return list;
  }
  if (bus.inecek) return list;
  if (!bus.basti) list.push("bas");
  else if (!bus.kalabalik && bus.yer === "koltuk") list.push("ver", "ayakta");
  else if (!bus.kalabalik && bus.yer === "ayakta") list.push("otur");
  if (remaining <= 3) list.push("in");
  return list;
}

function dolmusLine(d: Dolmus, m: number, remaining: number): string {
  if (d.dur !== undefined) return "“Tamam, ileride sağda bırakayım.”";
  if (d.el === undefined) return "“Bir kişilik, öne uzatır mısınız?”";
  if (m - d.el < 3) return ["Yanındaki parayı aldı.", "Parayı öndeki yolcuya verdi.", "Öndeki yolcu parayı şoföre uzatıyor."][m - d.el];
  return remaining <= 4 ? "Para şoföre ulaştı. İneceksen şimdi seslen." : "Para şoföre ulaştı. “Eyvallah!”";
}

function mount(w: World, trip: NonNullable<World["yolda"]>) {
  const root = document.createElement("section"), panel = document.getElementById("panel")!;
  root.id = "otobus";
  if (trip.bus?.mb || trip.bus?.uc) root.className = "mb";
  const { bus, misafir } = trip, d = bus?.dolmus;
  root.setAttribute("aria-label", misafir ? "Komşunun arabası" : bus?.mb ? "Metrobüs" : bus?.uc ? "Uçak yolculuğu" : d ? "Dolmuş" : "Otobüs");
  root.innerHTML = `<style>${style}</style><header><strong></strong><time></time><small></small></header>
    <p role="status"></p><footer hidden></footer>`;
  panel.before(root);
  const stop = kapilarOf(burasi(w)).find((k) => k.tur === "durak")?.ad ?? "Durak",
    header = root.querySelector("header")!, time = root.querySelector("time")!, fareLine = root.querySelector("small")!,
    note = root.querySelector("p")!, footer = root.querySelector("footer")!,
    actions: Verb[] = bus?.uc ? (Object.keys(UC_AD) as UcVerb[]) : bus?.mb ? (Object.keys(MB_AD) as MbVerb[]) : misafir ? misafir.ickili ? ["dur"] : ["sor", "sagol"] : d ? ["uzat", "musait"] : ["bas", "otur", "ver", "ayakta", "in"],
    buttons = actions.map((verb) => {
      const el = document.createElement("button");
      el.type = "button";
      el.textContent = verb in titles ? titles[verb as keyof typeof titles] : UC_AD[verb as UcVerb];
      el.dataset.yolcu = verb;
      el.onclick = () => {
        if (verb === "sor" || verb === "sagol" || verb === "dur") answerDriver(w, verb);
        else if (bus?.uc) ucSec(w, verb as UcVerb);
        else if (bus?.mb) mbSec(w, verb as MbVerb);
        else yolcuSec(w, verb as Parameters<typeof yolcuSec>[1]);
      };
      footer.append(el);
      return el;
    });
  root.querySelector("strong")!.textContent = semtAdi(trip.to);
  let active: HTMLButtonElement[] = [], last = "";
  const key = (e: KeyboardEvent) => {
    if (!active.length || !panel.hidden || w.convo || !root.getClientRects().length) return;
    const i = active.findIndex((b) => b === document.activeElement);
    if (e.key === "Tab") active[(Math.max(i, e.shiftKey ? 0 : -1) + (e.shiftKey ? -1 : 1) + active.length) % active.length].focus();
    else if (i >= 0 && (e.key === "Enter" || e.key === " ")) active[i].click();
    else if (!e.repeat && active[Number(e.key) - 1]) active[Number(e.key) - 1].click();
    else return;
    e.stopPropagation();
    e.preventDefault();
  };
  document.addEventListener("keydown", key, true);
  return {
    trip,
    close() {
      document.removeEventListener("keydown", key, true);
      root.remove();
    },
    update(m: number) {
      const remaining = Math.max(0, trip.at - m);
      if (misafir) {
        const state = m + (misafir.cevap ?? "");
        if (state === last) return;
        last = state;
        time.textContent = clockText(m);
        fareLine.textContent = misafir.ad;
        note.textContent = misafir.cevap ?? misafir.soz;
        active = misafir.cevap ? [] : buttons;
        footer.hidden = !active.length;
        active.forEach((el, i) => {
          el.dataset.no = String(i + 1);
          el.className = "btn" + (!i ? " primary" : "");
        });
        return;
      }
      if (!bus) return;
      const uc = bus.uc, mb = bus.mb;
      if (uc) {
        const l = ucSecenek(w, bus, m).slice(0, 4), state = `${m}/${l}/${uc.soz}/${uc.adim}`;
        if (last === state) return;
        last = state;
        time.textContent = clockText(m);
        root.querySelector("strong")!.textContent = `${uc.no} · ${HAVALAR[uc.hava].ad}`;
        fareLine.textContent = uc.geri ? "Eve dönüyorsun" : [ucNerede(uc), ["yol", "salon", "guvenlik", "pasaport", "kapi"].includes(uc.adim) ? `kalkış ${clockText(uc.kalkis + (uc.adim === "kapi" && uc.yap.includes("rotar") ? (uc.rotar ?? 0) : 0))}` : uc.adim === "ucus" ? `${Math.max(1, uc.bit - m)} dk` : ""].filter(Boolean).join(" · ");
        note.textContent = uc.soz;
        active = l.map((v) => buttons[actions.indexOf(v)]);
        for (const el of buttons) el.hidden = !active.includes(el);
        footer.hidden = !active.length;
        active.forEach((el, i) => {
          footer.append(el);
          el.dataset.no = String(i + 1);
          el.className = "btn" + (!i ? " primary" : "");
        });
        return;
      }
      if (mb) {
        // what one can do is asked of the rules; at most four at once, the most pressing first
        const l = mbSecenek(w, bus, m).slice(0, 4), state = `${m}/${l}/${mb.soz}/${mb.sen}`;
        if (last === state) return;
        last = state;
        const wait = bus.kalkis - m, kalan = Math.max(0, mb.in - m);
        time.textContent = `${clockText(m)} · ${wait > 0 ? `${wait} dk sonra` : kalan ? `${Math.ceil(kalan / 2)} durak` : "indin"}`;
        fareLine.textContent = `${bus.bilet ? tl(bus.bilet) : "Ücretsiz"} · ${wait > 0 ? ["Boş geliyor", "Orta kalabalık", "Tıklım tıklım"][mb.dolu] : ({ peron: "", kapi: "Kapı dibi", orta: "Ayakta", verdi: "Ayakta", koltuk: "Koltukta" })[mb.yer]}`;
        note.textContent = wait > 0 && mb.sen !== undefined ? `${["Önde", "Ortada", "Arkada"][mb.sen]} bekliyorsun. ${MBSOZ.peron[mb.no % MBSOZ.peron.length]}` : mb.soz;
        active = l.map((v) => buttons[actions.indexOf(v)]);
        for (const el of buttons) el.hidden = !active.includes(el);
        footer.hidden = !active.length;
        active.forEach((el, i) => {
          footer.append(el);
          el.dataset.no = String(i + 1);
          el.className = "btn" + (el.dataset.yolcu === "yanas" || el.dataset.yolcu === "bak" ? " primary" : "");
        });
        return;
      }
      const wait = bus.kalkis - m,
        state = `${m}/${bus.basti}/${bus.yer}/${bus.inecek}/${d?.el}/${d?.dur}`;
      if (last === state) return;
      last = state;
      header.hidden = !d && wait > 0;
      if (wait > 0) {
        if (d) {
          const count = aboard(d, m);
          time.textContent = clockText(m);
          fareLine.textContent = `Dolmuş · ${count}/8 yolcu`;
          note.textContent = count === 7 ? "“Son bir kişi!”" : `${8 - count} kişi daha binince kalkacak.`;
        } else note.textContent = `${stop} · ${wait > 2 ? `Otobüs ${wait - 2} dk sonra burada.` : `Kapı açık. ${wait} dk sonra kalkıyor.`}`;
        return;
      }
      time.textContent = `${clockText(m)} · ${remaining} dk`;
      const fare = bus.bilet ? tl(bus.bilet) : "Ücretsiz";
      fareLine.textContent = d ? `Dolmuş · 8/8 yolcu · ${fare}` : [fare, bus.basti ? "Kart okundu" : "Biletin hazır", bus.kalabalik ? "Kalabalık" : "Sakin"].join(" · ");
      note.textContent = d ? dolmusLine(d, m, remaining)
        : bus.inecek ? "Düğmeye bastın. Arka kapıya doğru geçiyorsun."
        : remaining <= 3 ? "Son durak yaklaştı. İnecek var mı?"
        : !bus.basti ? `Kartını okut. ${bus.bilet ? "Ücret zaten ödendi." : "Bu sefer ücretsiz."}`
        : bus.kalabalik ? "Ayaktasın. “Arkaya doğru biraz ilerleyelim!”"
        : bus.yer === "verdi" ? `${bus.kisi} oturdu. “Sağ ol, çok yorulmuştum.”`
        : bus.yer === "koltuk" ? `Cam kenarında oturuyorsun. ${bus.kisi} ayakta.`
        : "Ayaktasın. Cam kenarında boş bir yer var.";
      const available = choices(bus, remaining);
      active = buttons.filter((el, i) => {
        el.hidden = !available.includes(actions[i]);
        return !el.hidden;
      });
      footer.hidden = !active.length;
      active.forEach((el, i) => {
        el.dataset.no = String(i + 1);
        el.className = "btn" + (el.dataset.yolcu === "in" || el.dataset.yolcu === "musait" || (!i && remaining > 3) ? " primary" : "");
      });
    },
  };
}

let controls: ReturnType<typeof mount> | undefined;
export function yolculuk(w: World, m: number): void {
  const trip = w.player.held === "yolda" ? w.yolda : null;
  if (controls && controls.trip !== trip) {
    controls.close();
    controls = undefined;
  }
  if (trip?.bus || trip?.misafir) (controls ??= mount(w, trip)).update(m);
}
