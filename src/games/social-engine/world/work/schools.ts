// Where one can learn something, as rows of data. A school has terms; a term asks for so many steps (a lesson sat through is
// one, a sitting at home with the books about half) and ends in an examination. Fees are those of TC SIM in the lira of 2017.
import type { Attr } from "../../core/types.ts";
import { hm } from "../../core/time.ts";

export type School = {
  id: string; name: string;
  /** Under its name on the list: what one is told at the desk. */
  card: string;
  /** Where the lessons are, and where the examination is. */
  place: string; x: number; y: number; ferry?: true;
  /** Lessons: from, to, and the days of the week (Monday is 1). None: only books, and the examination. */
  from: number; to: number; days: number;
  terms: number;
  /** Days in a term, days between two, and the steps a term asks for. */
  span: number; gap: number; per: number;
  /** To enrol, and every month. */
  fee: number; month: number;
  /** How far one has to have got before: 1 a school-leaving certificate, 2 two years of college, 3 a degree. */
  needs: number;
  /** What is held on leaving. */
  level?: 1 | 2 | 3; doc?: string;
  attr: Attr;
  /** Learnt at work: only somebody in one of these posts, and every working day is a step. */
  trade?: string[];
};
const DESK = { place: "daramcik/sahaf", x: 16.5, y: 9.6 },
  ACROSS = { place: "karsi/kampus", x: 25.5, y: 28.5, ferry: true as const };
const [MO, TU, WE, TH, FR, SA] = [1, 2, 4, 8, 16, 32];

export const SCHOOLS: School[] = [
  { id: "lise", name: "Açık Lise", card: "Yaş sorulmaz. Kitap evde, sınav karşı yakada.", ...ACROSS, from: hm(10), to: hm(12), days: 0, terms: 3, span: 110, gap: 14, per: 22, fee: 25, month: 0, needs: 0, level: 1, doc: "lise", attr: "zihin" },
  { id: "meslek", name: "Meslek Kursu", card: "Kaynak, tesisat, pano. Tahtadan çok masa başı.", ...DESK, from: hm(19), to: hm(21), days: MO + WE + FR, terms: 1, span: 91, gap: 0, per: 28, fee: 187, month: 109, needs: 0, doc: "teknik", attr: "beden" },
  { id: "saglik", name: "Sağlık Destek Kursu", card: "Eczane ve hasta bakımı. Beyaz önlük kendinden, kan görmeye alışmak sizden.", ...DESK, from: hm(19), to: hm(21), days: TU + TH + SA, terms: 1, span: 122, gap: 0, per: 38, fee: 343, month: 172, needs: 0, doc: "saglik", attr: "zihin" },
  { id: "muhasebe", name: "Muhasebe Programı", card: "Üç ay. Sonunda rakamlar sizden korkar.", ...DESK, from: hm(19), to: hm(21), days: MO + WE + FR, terms: 1, span: 91, gap: 0, per: 28, fee: 281, month: 117, needs: 0, doc: "ticaret", attr: "zihin" },
  { id: "usta", name: "Çıraklık ve Ustalık", card: "Ders tezgâhta. Bir yıl sonra belgesi duvarda.", ...DESK, from: hm(10), to: hm(12), days: 0, terms: 1, span: 365, gap: 0, per: 230, fee: 94, month: 31, needs: 0, doc: "usta", attr: "beden", trade: ["firin", "nalbur"] },
  { id: "kamu", name: "Kamu Sınavına Hazırlık", card: "Dört ay soru çözülür. Beşinci ayda herkes aynı kapıda bekler.", ...DESK, from: hm(19), to: hm(21, 30), days: TU + TH + SA, terms: 1, span: 122, gap: 0, per: 40, fee: 312, month: 140, needs: 1, doc: "kamu", attr: "irade" },
  { id: "onlisans", name: "Meslek Yüksekokulu", card: "İki yıl, karşı yakada. Büro ve yönetim.", ...ACROSS, from: hm(9), to: hm(13), days: MO + WE + TH, terms: 4, span: 112, gap: 60, per: 36, fee: 281, month: 140, needs: 1, level: 2, doc: "ticaret", attr: "zihin" },
  { id: "uni", name: "Üniversite, gündüz", card: "Dört yıl, karşı yakada. İşletme. Kantini iyi derler.", ...ACROSS, from: hm(9), to: hm(14), days: MO + TU + WE + TH, terms: 8, span: 112, gap: 60, per: 48, fee: 468, month: 234, needs: 1, level: 3, doc: "ticaret", attr: "zihin" },
  { id: "uni2", name: "Üniversite, ikinci öğretim", card: "Aynı sıralar, akşam. Harcı daha yüksek, sınıfı daha yorgun.", ...ACROSS, from: hm(18, 30), to: hm(21, 30), days: MO + TU + WE + TH, terms: 8, span: 112, gap: 60, per: 48, fee: 702, month: 351, needs: 1, level: 3, doc: "ticaret", attr: "zihin" },
  { id: "aof", name: "Açık Öğretim", card: "Çalışırken okunur. Diploma gelir, kantin arkadaşı gelmez.", ...ACROSS, from: hm(10), to: hm(12), days: 0, terms: 8, span: 150, gap: 14, per: 30, fee: 125, month: 62, needs: 1, level: 3, doc: "ticaret", attr: "zihin" },
];
export const schoolOf = (id: string): School => SCHOOLS.find((q) => q.id === id)!;
export const LEVELS = ["okul bitirmemiş", "lise mezunu", "ön lisans mezunu", "üniversite mezunu"];
/** What each paper is called on a wall. */
export const DOCS: Record<string, string> = { lise: "Lise diploması", teknik: "Meslek kursu belgesi", saglik: "Sağlık kursu belgesi", ticaret: "Muhasebe ve işletme belgesi", usta: "Ustalık belgesi", kamu: "Kamu sınavı sonucu" };
/** How far those who come to Daramcık have got, by where they come from; and what the one who left university has behind them. */
export const CAME_WITH: Record<string, { level: number; docs?: string[]; left?: Record<string, number> }> = {
  tasra: { level: 0 }, esnaf: { level: 0 }, asker: { level: 1, docs: ["lise"] }, gurbetci: { level: 1, docs: ["lise"] },
  ogrenci: { level: 1, docs: ["lise"], left: { uni: 6 } }, memur: { level: 2, docs: ["lise", "kamu"] },
};
