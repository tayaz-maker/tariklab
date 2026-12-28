// e-Vatandaş, the public service on the telephone: a made-up one, under the same name and with the same papers as in the sister games
// (e-Citizen, e-Obywatel; public/games/tc-sim/ekran/evatandas.js). Every paper is read from the life as it stands, so there is nothing here to
// save, and opening the page changes nothing. What can be applied for is what the counters of Daramcık already grant, by their own rules.
import type { World } from "../../core/types.ts";
import { dateOf, dateText, minuteOf } from "../../core/time.ts";
import { tl } from "../../core/money.ts";
import { SERVICES, homeName } from "../../world/district.ts";
import { postOf } from "../../world/work/jobs.ts";
import { DOCS, LEVELS } from "../../world/work/schools.ts";
import { PENSION, ageOf, askDole, pensionAge, retire } from "../work/career.ts";
import { AID, officeOpen, selviliAct } from "../street/selvili.ts";
import { choices, office, serviceWord } from "../work/service.ts";
import { cezaSatir } from "../street/trafik.ts";
import { nameOf } from "../street/wheels.ts";
import { heatingSeason, usesStove } from "../time/winter.ts";
import { pasaportYeri } from "../play/yol.ts";
import { kalisSatiri, yurdu } from "../street/sinir.ts";
import { ikametAl, ikametler } from "../street/gurbet.ts";
import { evSemti, ulkesi } from "../yer.ts";
import { GURBET } from "../../world/street/gurbet.ts";

/** What the service is called: that of the state whose citizen one is. */
export const hizmetAdi = (w: World): string => (yurdu(w) === "pl" ? "e-Obywatel" : "e-Vatandaş");

/** `git` is the press that leads to whatever deals with it (ui/phone.ts); `kotu` is what one should look into. */
export type Belge = { id: string; pic: string; ad: string; alt: string; son: string; git: string; kotu?: boolean };
export type Basvuru = { id: string; ad: string; alt: string; off?: string };

const door = (id: string): string => {
  const s = SERVICES.find((q) => q.id === id)!;
  return `yol:${s.x}:${s.y}`;
};

export function belgeler(w: World): Belge[] {
  const p = w.player,
    c = p.career,
    f = p.fin,
    a = p.service,
    m = minuteOf(w),
    kids = p.love.kids.length,
    own = p.cars.filter((q) => q.how === "own"),
    fines = cezaSatir(w).length,
    late = p.bills?.due.filter((q) => q.late).length ?? 0,
    behind = !!(f.loan?.missed || f.card?.miss),
    bad = !!f.icra || behind || late > 0 || fines > 0,
    records = p.law.sabika,
    docs = p.school.docs.filter((d) => d !== "lise").map((d) => DOCS[d]).filter(Boolean),
    level = LEVELS[p.school.level],
    y = p.yol,
    pas = y?.pas ?? 0,
    kalis = kalisSatiri(w);
  return [
    { id: "nufus", pic: "kisi", ad: "Nüfus kaydı", alt: `${ageOf(w)} yaşında${kids ? `, ${kids} çocuk` : ""}`, son: p.love.stage === 4 ? "evli" : "bekâr", git: "app:aile" },
    { id: "calisma", pic: "is", ad: "Çalışma dökümü", alt: c.pension ? "Emekli" : c.job && !c.job.off ? `${postOf(c.job.post).rungs[c.job.rung].title} · ${postOf(c.job.post).name}` : p.shop ? "Kendi dükkânın" : "Kayıtlı işin yok", son: `${Math.floor(c.days)} gün`, git: "kapi:kadro" },
    { id: "diploma", pic: "defter", ad: "Mezuniyet belgesi", alt: `${level[0].toLocaleUpperCase("tr")}${level.slice(1)}${docs.length ? ` · ${docs.join(", ")}` : ""}`, son: "", git: "app:okul" },
    { id: "adres", pic: "anahtar", ad: "Adres ve tapu", alt: `${homeName(p.home)} · ${p.home.kind === "mulk" ? "kendi evin" : "kiracı"}`, son: p.props.length ? `${p.props.length} tapu` : "tapu yok", git: "app:mulk" },
    {
      id: "pasaport", pic: "bavul", ad: "Pasaport", kotu: pas > 0 && pas <= m,
      alt: y?.bas?.k === "pasaport" ? "Basılıyor, kapına gelecek" : pas > m ? `${dateText(pas, false)} ${dateOf(pas).y} gününe kadar${(y?.vize ?? 0) > m ? `, vizen ${dateText(y!.vize, false)}` : ""}` : pas ? "Süresi doldu" : yurdu(w) === "pl" ? "Yok, Varşova’daki dairenin yan binasından alınır" : `Yok, ${pasaportYeri(m) === "karakol" ? "karakoldan" : "muhtarlıktaki nüfus gişesinden"} alınır`,
      son: "", git: yurdu(w) === "pl" ? "app:harita" : door(pasaportYeri(m)),
    },
    ...(kalis ? [{ id: "kalis", pic: "takvim", ad: "Kalış süresi", kotu: kalis.kotu, alt: kalis.ad, son: kalis.son, git: "app:ajanda" }] : []),
    { id: "arac", pic: "arac", ad: "Araç tescili", alt: own.length ? own.map((q) => nameOf(q)).join(", ") : "Üstüne kayıtlı araç yok", son: "", git: "app:arac" },
    {
      id: "borc", pic: "atm", ad: "Borç ve icra", kotu: bad,
      alt: f.icra ? `Açık icra dosyan var · ${tl(f.icra.debt)}` : behind || late ? "Gecikmiş ödemen var" : fines ? "Ödenmemiş trafik cezan var" : "Açık dosya yok",
      son: "", git: !f.icra && !behind && !late && fines ? "app:arac" : late && !f.icra && !behind ? "banka:fatura" : "app:banka",
    },
    { id: "sicil", pic: "polis", ad: "Adli sicil", kotu: records > 0, alt: records ? "İşveren bunu görür" : "Kaydın temiz", son: records ? `${records} kayıt` : "", git: door("karakol") },
    ...(p.bio.sex === "e" && a.st !== "muaf"
      ? [{ id: "askerlik", pic: "takvim", ad: "Askerlik durumu", kotu: a.st === "kacak" || a.st === "cagri", alt: a.st === "kacak" ? "Yoklama kaçağı" : a.st === "" ? "Henüz çağrılmadın" : serviceWord(w), son: "", git: "app:okul" }]
      : []),
  ].map((q) => ({ ...q, alt: q.alt.charAt(0).toLocaleUpperCase("tr") + q.alt.slice(1), kotu: q.kotu && m > 0 }));
}

/** The one sentence at the top. */
export function ozet(w: World): string {
  const n = belgeler(w).filter((q) => q.kotu).length;
  return n ? `Bakman gereken ${n} kayıt var.` : "Kuyruk yok, sıra no yok. Kayıtların temiz.";
}

/** What this life may ask for today. The state's hours are the counter's: the page is open at night, whoever reads it is not. */
export function basvurular(w: World): Basvuru[] {
  const p = w.player,
    c = p.career,
    m = minuteOf(w),
    purse = p.money + p.fin.bank,
    shut = officeOpen(m) ? undefined : "hafta içi 09:00–17:00",
    // what a state gives its poor it gives its own, and in its own country
    vatandas = ulkesi(evSemti(w)) === "tr" && (yurdu(w) === "tr" || p.ucus?.cifte === "tr"),
    out: Basvuru[] = [];
  if (!c.dole && (c.f.issiz ?? 0) > m) out.push({ id: "odenek", ad: "İşsizlik ödeneği", alt: "Yatan sigorta günlerinden" });
  if (!c.pension && c.days >= PENSION.days && ageOf(w) >= pensionAge(p)) out.push({ id: "emekli", ad: "Emeklilik", alt: "Günün de yaşın da doldu" });
  for (const [id, label, why] of choices(w)) if ((id === "okul" || id === "mazeret") && !why) out.push({ id: `asker:${id}`, ad: "Askerlik tecili", alt: label });
  if (vatandas && purse < AID.poor) out.push({ id: "yardim", ad: "Nakit yardım", alt: `Ayda bir, ${tl(AID.cash)}`, off: shut });
  out.push(...ikametler(w));
  if (vatandas && heatingSeason(m) && usesStove(p) && purse < AID.poorCoal) out.push({ id: "komur", ad: "Kömür yardımı", alt: `Kışta bir, ${AID.coal} kg`, off: shut });
  return out;
}
/** Send one of them in. What comes of it is decided where it always was. */
export function basvur(w: World, id: string): string {
  const q = basvurular(w).find((x) => x.id === id);
  if (!q) return "Şu an böyle bir hakkın yok.";
  if (q.off) return `Memur mesaide değil: ${q.off}.`;
  if (id === "odenek") return askDole(w);
  if (id === "emekli") return retire(w);
  if (id.startsWith("ikamet:")) return ikametAl(w, id);
  if (id.startsWith("asker:")) return office(w, id.slice(6));
  return selviliAct(w, "muhtar", id);
}
