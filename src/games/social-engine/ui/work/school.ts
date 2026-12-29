// "Okul" on the telephone: where one is enrolled and how it goes, what the army's office wants, what hangs on the wall, and
// the schools there are. What any of it means is decided in sim/work/school.ts and sim/work/service.ts.
import type { World } from "../../core/types.ts";
import { clockText } from "../../core/time.ts";
import { tl } from "../../core/money.ts";
import { BOGAZICI, DOCS, LEVELS, SCHOOLS, SGH, schoolOf, type School } from "../../world/work/schools.ts";
import { KAMPUS } from "../../world/work/bogazici.ts";
import { semtAdi, semtiGetir, tamAdi } from "../../world/areas/index.ts";
import { FIRST } from "../../world/district.ts";
import { tarifler } from "../../sim/street/isaret.ts";
import { SEMT } from "../../sim/work/bogazici.ts";
import { postOf } from "../../world/work/jobs.ts";
import { basvurOff, denklik, harcBorcu, sghPress, sghVar, sghde, yolda } from "../../sim/work/sgh.ts";
import { DENKLIK, SGH_SOZ } from "../../world/work/sgh.ts";
import { BURS, cannot, donemTl, ekranda, enrol, how, leaveSchool, nextClass, okulNerede, okulYolu, readAtHome, schoolDoor } from "../../sim/work/school.ts";
import { choices, office, serviceWord } from "../../sim/work/service.ts";
import { whenWord } from "../../sim/time/agenda.ts";
import { sender } from "../../sim/phone.ts";
import { esc } from "../esc.ts";
import { burasi, evSemti, ulkesi } from "../../sim/yer.ts";

type Act = (id: string, label: string, off?: string, cls?: string) => string;
const DAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const cap = (s: string): string => s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);
const length = (s: School): string => (s.terms > 1 ? (s.terms * (s.span + s.gap) >= 330 ? `${Math.round((s.terms * (s.span + s.gap)) / 340)} yıl` : `${s.terms} dönem`) : s.span >= 360 ? "1 yıl" : `${Math.round(s.span / 30)} ay`);
const when = (s: School): string => (s.trade ? "ders işte" : s.days ? `${DAYS.filter((_, i) => s.days & (1 << i)).join(" ")} ${clockText(s.from)}–${clockText(s.to)}` : "dersi yok, evde okunur");
/** Whether its hours are those of the post one has. */
const meets = (w: World, s: School): boolean => {
  const j = w.player.career.job;
  if (!j || !s.days) return false;
  const p = postOf(j.post),
    to = p.to < p.from ? 1440 : p.to;
  return !!(p.days & s.days) && s.from < to + (p.ferry || s.ferry ? 30 : 0) && s.to > p.from;
};
/** The university on the hill: one card, its departments under it. */
function boun(w: World, act: Act): string {
  const q = w.player.school;
  if (q.level < 1 || q.level >= 3 || q.at?.id.startsWith("bgz.")) return "";
  const why = cannot(w, BOGAZICI[0]);
  return `<h4>Boğaziçi Üniversitesi</h4><div class="ph-job"><b>Hisarüstü, dört yıl</b><small>${esc(w.player.bio.origin === "gsl" ? KAMPUS.hak : KAMPUS.kapali)}</small>${BOGAZICI.map((s) => `<q>${esc(s.card)}</q><small>${esc(when(s))}${meets(w, s) ? " · mesainle çakışıyor" : ""}</small>${act(`okul:${s.id}`, s.bolum!, why)}`).join("")}</div>`;
}
/** The school in Warsaw: what it is, and how far one has got on the way there. */
function varsova(w: World, act: Act, rows: (r: [string, string][]) => string): string {
  if (!sghVar(w) || sghde(w) || w.player.school.level >= 3) return "";
  const why = basvurOff(w), basladi = why === "cevap yolda" || why === "kabul edildin";
  return `<h4>${esc(SGH_SOZ.ad)}</h4><div class="ph-job${basladi ? " on" : ""}"><b>Management, üç yıl</b><small>${esc(`Lise mezununa kapı açık · ${donemTl(w, SGH) ? `dönemi ${tl(donemTl(w, SGH))}` : "vatandaşa harçsız"}`)}</small><small>${esc(when(SGH))}</small><q>${esc(SGH_SOZ.tanit)}</q>${basladi ? "" : act("sgh:basvur", "Başvur", why, "go")}</div>${basladi ? rows(yolda(w)) : ""}`;
}
/** What is asked about once more before it is done. */
let asking = "";

/** The first leg of a longer journey is a map direction, never a spot where one can sit the exam. */
function directions(w: World, s: School, when: number, act: Act): { place: string; stop?: string; button: string } {
  const remote = ekranda(when), door = schoolDoor(w, s, when), to = remote ? evSemti(w) : (s.semt ?? FIRST),
    where = remote ? "evde ekranda" : s.ferry ? "iskeleden vapurla" : okulNerede(s);
  if (door) {
    const trip = !remote && okulYolu(s);
    return {
      place: trip && trip.tur ? `${semtAdi(to)} · ${where} · yol ${trip.dk} dk` : where,
      button: act(`yol:${door.x}:${door.y}`, remote ? "Eve git" : trip && trip.tur ? "Durağa git" : s.ferry ? "İskeleye git" : "Okula git"),
    };
  }
  const route = tarifler(w).flatMap((city) => city.semtler).find((q) => q.to === to), stop = route?.yol[0];
  return {
    place: `${tamAdi(to)} · ${where}`,
    stop: stop ? `${stop.ad}${route?.once ? ` · önce ${semtAdi(route.once)}` : ""}` : "Harita › Rota",
    button: stop ? act(`yol:${stop.x}:${stop.y}`, stop.tur === "otogar" ? "Otogara git" : stop.tur === "iskele" ? "İskeleye git" : "Durağa git") : act("app:harita", "Haritayı aç"),
  };
}

export function schoolPage(w: World, head: (title: string, sub: string) => string, act: Act, rows: (r: [string, string][]) => string): string {
  const p = w.player,
    q = p.school,
    a = q.at,
    word = serviceWord(w) + (p.service.st === "sevk" && burasi(w) !== FIRST ? ` · ${tamAdi(FIRST)}` : ""),
    ask = choices(w),
    dk = denklik(w),
    card = (s: School): string => `<div class="ph-job"><b>${esc(s.name)}</b><small>${esc(`${length(s)} · ${when(s)}${s.ferry ? " · karşı yakada" : ""}`)}</small><small>${tl(s.fee)} kayıt${s.month ? `, ayda ${tl(s.month)}` : ""}${meets(w, s) ? " · mesainle çakışıyor" : ""}</small><q>${esc(s.card)}</q>${act(`okul:${s.id}`, "Kaydol", cannot(w, s), "go")}</div>`;
  let mine = "";
  const burada = ulkesi(burasi(w)) === "tr"; // from Warsaw it is the school over there that comes first
  if (a) {
    const s = schoolOf(a.id),
      next = nextClass(w),
      route = directions(w, s, next || a.exam, act),
      share = Math.min(100, Math.round((a.steps / s.per) * 100));
    mine = `<div class="ph-job on"><b>${esc(s.name)}${s.terms > 1 ? ` · ${a.term + 1}. dönem / ${s.terms}` : ""}</b><small>${esc(how(w))}</small>
      <span class="note-bar" role="img" aria-label="Sınava hazırlık yüzde ${share}"><i style="width:${share}%"></i></span><small>Sınava hazırlık %${share}${a.marks.length ? ` · notların ${a.marks.slice(-4).join(", ")}` : ""}</small></div>
      ${rows([
        ...(a.frozen ? [["Kayıt", `donuk · ${tl(s.donem ? harcBorcu(w) : s.month)} harç bekliyor`] as [string, string]] : [["Sıradaki ders", next ? whenWord(w, next) : s.trade ? "her mesai" : s.days ? "dersler bitti" : "kitap evde"] as [string, string]]),
        [a.again ? "Bütünleme" : "Sınav", cap(whenWord(w, a.exam))],
        ["Yer", route.place],
        ...(route.stop ? [["Çıkış", route.stop] as [string, string]] : []),
        ["Harç", s.donem ? `${harcBorcu(w) ? `${tl(harcBorcu(w))} bekliyor` : "bu dönem yattı"}${a.burs ? ` · bursun ayda ${tl(BURS)}` : ""}` : a.burs ? `burslusun · ayda ${tl(BURS)}` : s.month ? `ayın onunda ${tl(s.month)}` : "yok"],
        ...(a.pals.length ? [["Yan sıradakiler", a.pals.map((id) => sender(w, id)).join(", ")] as [string, string]] : []),
      ])}
      ${s.donem && harcBorcu(w) ? act("sgh:harc", "Dönem harcını yatır", "", "go") : ""}${s.trade ? "" : act("oku", "Evde ders çalış · bir buçuk saat")}<div class="ph-two">${route.button}${act(asking === "sil" ? "okulsil:evet" : "okulsil:sor", asking === "sil" ? "Eminim, sil" : "Kaydımı sil", "", asking === "sil" ? "hang" : "")}</div>`;
  }
  return `${head("Okul", LEVELS[q.level])}<div class="ph-body">
    ${word && word !== "yapıldı" ? `<div class="ph-job ${ask.length ? "on" : ""}"><b>Askerlik</b><small>${esc(cap(word))}</small>${ask.map(([id, label, off]) => act(`sube:${id}`, label, off, id === "sevk" ? "" : "go")).join("")}</div>` : ""}
    ${mine}
    ${q.docs.length || word === "yapıldı" ? `<h4>Duvarında</h4>${rows([...q.docs.map((d): [string, string] => [DOCS[d], "asılı"]), ...(q.level === 3 ? [[q.f.bgz ? `Boğaziçi, ${BOGAZICI[q.f.bgz - 1].bolum}` : q.f.sgh ? "SGH, Management" : "Üniversite diploması", "çerçeveli"] as [string, string]] : q.level === 2 ? [["Ön lisans diploması", "çerçeveli"] as [string, string]] : []), ...(word === "yapıldı" ? [["Terhis belgesi", "çekmecede"] as [string, string]] : [])])}` : ""}
    ${dk ? `<div class="ph-job on"><b>${esc(DENKLIK.baslik)}</b><small>${esc(dk.alt)}</small>${act("sgh:denk", dk.label, dk.off, "go")}</div>` : ""}
    ${burada ? boun(w, act) : ""}
    ${varsova(w, act, rows)}
    <h4>${burada ? (a ? "Öteki okullar" : "Okullar") : "İstanbul’daki okullar"}</h4>${burada ? "" : boun(w, act)}
    ${SCHOOLS.filter((s) => s.id !== a?.id).map((s) => [s, cannot(w, s)] as const).sort((x, y) => Number(!!x[1]) - Number(!!y[1])).map(([s]) => card(s)).join("")}</div>`;
}
/** A press on it; what is said about it, or null if it was none of ours. */
export function schoolPress(w: World, verb: string, a: string): string | null {
  const was = asking;
  asking = "";
  if (verb === "okul") {
    if (a.startsWith("bgz.")) void semtiGetir(SEMT); // those who sit nearby come with the quarter
    return enrol(w, a);
  }
  if (verb === "sgh") return sghPress(w, a);
  if (verb === "oku") return readAtHome(w);
  if (verb === "sube") return office(w, a);
  if (verb === "okulsil") {
    if (a === "evet" && was === "sil") return leaveSchool(w);
    asking = "sil";
    return "Harcın geri gelmez. Bir kez daha bas.";
  }
  return null;
}
