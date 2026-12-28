// SGH in Warsaw: a file sent from the telephone and answered in two or three weeks, a desk at the foot of the pyramid where one is enrolled and pays for a term,
// the Polish class, the clubs and the grass (sim/work/bogazici.ts), and what the council in Ankara makes of the degree afterwards. Lessons and examinations
// are those of every other school (sim/work/school.ts). Whoever has finished the lycée is taken: that is the owner's word.
import type { World } from "../../core/types.ts";
import { DAY, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, pick2, rint2 } from "../../core/rng.ts";
import { tl } from "../../core/money.ts";
import { zlotyde } from "../../core/para.ts";
import { schoolOf } from "../../world/work/schools.ts";
import { DENKLIK, KARDES, SGH_KAMPUS, SGH_SOZ, donemBasi } from "../../world/work/sgh.ts";
import { kayitOf } from "../../world/areas/index.ts";
import { hold } from "../body/vice.ts";
import { fromPurse } from "../money/estate.ts";
import type { Group, View } from "../money/finance.ts";
import { izinOf } from "../oturum.ts";
import { hasNumber, text } from "../phone.ts";
import { kursta } from "../street/lehce.ts";
import { yurdu } from "../street/sinir.ts";
import { bump } from "../stats.ts";
import { cimGrup, kampusAct, kulupGrup } from "./bogazici.ts";
import { donemTl, enrol, kaydiAc } from "./school.ts";

export const SGH = "sgh.management";
/** Until when a term may be paid for after it has begun, and how long a letter of admission is good for. */
const SON = 14, MEKTUP = 420, DOSYA_ZL = 85, DENKLIK_TL = 600;
const okul = schoolOf(SGH);
export const sghde = (w: World): boolean => w.player.school.at?.id === SGH;
/** Whether there is such a school to go to: its quarter is on the map, or one has begun with it. */
export const sghVar = (w: World): boolean => !!kayitOf(okul.semt!) || sghde(w) || !!w.player.school.f.sgh;
const kagit = (w: World, k: string): number => w.player.ucus?.kagit?.[k] ?? 0;
const yaz = (w: World, k: string, m: number): void => void ((((w.player.ucus ??= {}).kagit ??= {})[k] = m));
const off = (t: string | false): { off?: string } => (t ? { off: t } : {});
const para = (w: World): number => w.player.money + w.player.fin.bank;
const dosyaTl = (w: World): number => Math.max(1, Math.round(DOSYA_ZL / zlotyde(minuteOf(w))));
const buyuk = (t: string): string => `${t.replace(/^./, (c) => c.toLocaleUpperCase("tr"))}.`;

// ---- from here to there -------------------------------------------------------------------------------------------------------------------------
/** Why one cannot apply just now, or "". */
export function basvurOff(w: World): string {
  const q = w.player.school, m = minuteOf(w);
  return q.level >= 3 ? "diploman var" : q.level < 1 ? "lise diploması ister" : q.f.sghBas ? "cevap yolda" : kagit(w, "kabul") > m ? "kabul edildin" : para(w) < dosyaTl(w) ? "yetmiyor" : "";
}
/** Where one is on the way, for the telephone: what is done, and what is next. */
export function yolda(w: World): [string, string][] {
  const m = minuteOf(w), u = w.player.ucus, kabul = kagit(w, "kabul") > m, izin = u?.izin?.ulke === "pl" && u.izin.bit > m;
  return [
    ["Kabul yazısı", kabul ? "elinde" : w.player.school.f.sghBas ? "yolda" : "başvurunca, iki üç hafta"],
    ...(yurdu(w) === "pl" ? [] : [["Uzun kalış vizesi", izin ? izinOf(u!.izin!.id)?.ad ?? "var" : u?.basvuru?.ulke === "pl" ? "inceleniyor" : kabul ? "sıra bunda: Rüzgâr Turizm" : "kabulden sonra"] as [string, string]]),
    ["Kayıt", kabul ? `okulun kapısında, dönem ${dateText(donemBasi(m), false)}` : "Mokotów’da, okulun kapısında"],
  ];
}
/** Pressed on the telephone or at the desk. */
export function sghPress(w: World, a: string): string {
  const p = w.player, q = p.school, m = minuteOf(w);
  if (a === "basvur") {
    const why = basvurOff(w);
    if (why || !fromPurse(w, dosyaTl(w), "okul")) return buyuk(why || "yetmiyor");
    q.f.sghBas = m + rint2(w, 14, 22) * DAY;
    return SGH_SOZ.basvur;
  }
  if (a === "harc") {
    const borc = harcBorcu(w);
    if (!borc) return "Borcun yok.";
    if (!fromPurse(w, borc, "okul")) return `${tl(borc)} lazım.`;
    q.at!.harc = q.at!.term + 1;
    if (q.at!.frozen) {
      kaydiAc(w, m);
      return SGH_SOZ.acildi;
    }
    return SGH_SOZ.harc.replace("{t}", tl(borc));
  }
  if (a === "denk") {
    const d = denklik(w);
    if (!d || d.off) return d?.off ? buyuk(d.off) : "";
    if (q.f.denkEksik) {
      delete q.f.denkEksik;
      q.f.denkBas = m + rint2(w, 25, 45) * DAY;
      return DENKLIK.tamam;
    }
    if (!fromPurse(w, DENKLIK_TL, "okul")) return "Yetmiyor.";
    q.f.denkBas = m + rint2(w, 70, 150) * DAY;
    return DENKLIK.yolla;
  }
  return "";
}
/** What is owed for the term one is in, or is about to be in. */
export function harcBorcu(w: World): number {
  const a = w.player.school.at;
  return a?.id === SGH && (a.harc ?? 0) <= a.term ? donemTl(w, okul) : 0;
}
/** The degree in Turkey: nothing to do, a file to send, something missing, an answer on its way. */
export function denklik(w: World): { alt: string; label: string; off?: string } | null {
  const f = w.player.school.f, m = minuteOf(w);
  if (!f.yabanci || f.denk) return null;
  if (f.denkBas) return { alt: `Dosyan incelemede, ${Math.max(1, Math.ceil((f.denkBas - m) / DAY / 30))} aya kadar`, label: "Dosya gönder", off: "bekleniyor" };
  return f.denkEksik ? { alt: `Eksik: ${DENKLIK.eksikler[f.denkEksik - 1]}`, label: "Eksiği tamamla" } : { alt: DENKLIK.not, label: `Dosya gönder · ${tl(DENKLIK_TL)}`, ...off(para(w) < DENKLIK_TL && "yetmiyor") };
}

// ---- the desk --------------------------------------------------------------------------------------------------------------------------------------
const acik = (m: number): boolean => dowOf(m) < 5 && todOf(m) >= hm(10) && todOf(m) < hm(15);
export function sghView(w: World): View {
  const p = w.player, q = p.school, a = sghde(w) ? q.at! : null, m = minuteOf(w), borc = harcBorcu(w), kabul = kagit(w, "kabul") > m, ilk = donemTl(w, okul), bas = donemBasi(m), okur = !!a || !!q.f.sgh,
    lines: [string, string][] = a
      ? [["Dönemin", `${a.term + 1} / ${okul.terms}${a.frozen ? ", donuk" : m < a.since ? `, ${dateText(a.since, false)} başlıyor` : ""}`], ["Harç", borc ? `${tl(borc)} bekliyor` : ilk ? "yattı" : "yok"], ...(a.marks.length ? [["Notların", a.marks.slice(-4).join(", ")] as [string, string]] : [])]
      : [["Bölüm", "Management, İngilizce, altı dönem"], ["Dönemi", ilk ? `${okul.donem!.toLocaleString("tr")} avro · ${tl(ilk)}` : "vatandaşa harçsız"], ["Kaydın", q.f.sgh ? "mezunsun" : kabul ? `yok, dönem ${dateText(bas, false)}` : "yok"]],
    ofis: Group = { title: SGH_SOZ.ofis.baslik, note: acik(m) ? SGH_SOZ.ofis.not[dowOf(m) === 1 ? 0 : 1] : SGH_SOZ.ofis.kapali, actions: [] };
  if (acik(m)) {
    if (a && borc) ofis.actions.push({ id: "harc", label: `Dönem harcını yatır · ${tl(borc)}`, ...off(para(w) < borc && "yetmiyor") });
    if (!a && kabul) ofis.actions.push({ id: "kaydol", label: ilk ? `Kaydol · ${tl(ilk)}` : "Kaydol", ...off(q.at ? "önce öteki okuldan kaydını sil" : para(w) < ilk && "yetmiyor") });
    if (!a && !kabul && !q.f.sgh) ofis.actions.push({ id: "basvur", label: `Başvur · ${tl(dosyaTl(w))}`, ...off(basvurOff(w)) });
  }
  const kurs: Group[] = a && p.ucus?.yurt !== "pl" ? [{ title: "Lehçe kursu", note: "Yabancı öğrenciye bedava. Sınıf küçük, tahta büyük.", actions: [{ id: "kurs", label: "Kursa gir · bir saat", ...off(a.frozen ? "kaydın donuk" : p.done["sgh:kurs"] === dayOf(m) ? "bugün girdin" : todOf(m) < hm(9) || todOf(m) >= hm(19) ? "dokuzla yedi arası" : p.energy < 12 ? "yorgunsun" : "") }] }] : [];
  return { title: "SGH", sub: SGH_SOZ.sub[Math.floor(hash(w.seed, dayOf(m), 981) * SGH_SOZ.sub.length)], lines, groups: [ofis, ...kurs, ...cimGrup(w, SGH_KAMPUS), ...(okur ? kulupGrup(w, SGH_KAMPUS, okur) : [])] };
}
export function sghAct(w: World, id: string): string {
  const p = w.player, m = minuteOf(w), a = sghView(w).groups.flatMap((g) => g.actions).find((x) => x.id === id);
  if (!a || a.off) return a?.off ? buyuk(a.off) : "";
  if (id === "basvur" || id === "harc") return sghPress(w, id);
  if (id === "kaydol") {
    const said = enrol(w, SGH), at = p.school.at;
    if (at?.id !== SGH) return said;
    yaz(w, "kayitli", at.exam + 120 * DAY);
    // the one of those nearby whom the school has put at one's side
    const kardes = at.pals[0];
    if (kardes && KARDES[kardes]) {
      if (!hasNumber(w, kardes)) p.phone.who.push(kardes);
      p.met[kardes] ??= { n: 1, day: dayOf(m), facts: 0, small: -1, news: -1 };
      text(w, kardes, KARDES[kardes], { kind: "bilgi" });
    }
    return `${said} ${SGH_SOZ.kayit}`;
  }
  if (id === "kurs") {
    p.done["sgh:kurs"] = dayOf(m);
    p.energy = Math.max(4, p.energy - 7);
    bump(p, "moral", 1.5);
    hold(w, "ders", 60);
    kursta(w, 6);
    return pick2(w, SGH_SOZ.kurs);
  }
  return kampusAct(w, id, SGH_KAMPUS);
}

// ---- the day -----------------------------------------------------------------------------------------------------------------------------------------
/** Letters, a term's fee, a frozen place. Every ten minutes (sim/street/ucus.ts). */
export function sghMinute(w: World, m: number): void {
  const q = w.player.school, f = q.f, a = q.at?.id === SGH ? q.at : null, g = dayOf(m);
  if (todOf(m) !== hm(10)) return;
  if (f.sghBas && m >= f.sghBas) {
    delete f.sghBas;
    yaz(w, "kabul", m + MEKTUP * DAY);
    bump(w.player, "moral", 12);
    text(w, "okul", SGH_SOZ.kabul.replace("{t}", dateText(donemBasi(m), false)));
  } else if (!a && !f.sgh && kagit(w, "kabul") && dayOf(kagit(w, "kabul")) === g) text(w, "okul", SGH_SOZ.gec);
  if (f.denkBas && m >= f.denkBas) {
    delete f.denkBas;
    // one file in two comes back once
    if (!f.denkSordu && hash(w.seed, g, 982) < 0.5) {
      f.denkSordu = 1;
      f.denkEksik = 1 + Math.floor(hash(w.seed, g, 983) * DENKLIK.eksikler.length);
      text(w, "okul", DENKLIK.eksik.replace("{x}", DENKLIK.eksikler[f.denkEksik - 1]));
    } else {
      f.denk = 1;
      bump(w.player, "moral", 9);
      text(w, "okul", DENKLIK.cikti);
    }
  }
  if (!a) {
    if (kagit(w, "kayitli") > m && !f.sgh) yaz(w, "kayitli", m); // a place given up is no reason to stay
    return;
  }
  yaz(w, "kayitli", a.frozen ? m : a.exam + 120 * DAY);
  const borc = harcBorcu(w), bas = dayOf(a.since);
  if (!borc || a.frozen) return;
  if (g === bas - 10 || (g > bas - 10 && f.sghHarc !== a.term + 1 && g <= bas + SON)) {
    f.sghHarc = a.term + 1;
    text(w, "okul", SGH_SOZ.harcGeldi.replace("{n}", String(a.term + 1)).replace("{t}", tl(borc)).replace("{g}", dateText((bas + SON) * DAY, false)));
  } else if (g > bas + SON) {
    a.frozen = m;
    text(w, "okul", SGH_SOZ.dondu);
  }
}
/** For the diary (sim/time/agenda.ts): the last day for a term's fee. */
export function sghDates(w: World): { m: number; title: string; note: string }[] {
  const a = w.player.school.at, b = harcBorcu(w);
  return a && b && !a.frozen ? [{ m: (dayOf(a.since) + SON) * DAY + hm(15), title: "SGH dönem harcı", note: `${tl(b)} · okulun kapısı ya da telefondaki Okul sayfası` }] : [];
}
