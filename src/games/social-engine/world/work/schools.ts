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
  /** The quarter its door is in, if that is not Daramcık; which house that is, where the map of it says so; and where that is, in a sentence. */
  semt?: string; bina?: string; nerede?: string;
  /** Euros for a term, paid at its door before the term begins (sim/work/sgh.ts). */
  donem?: number;
  /** Not everybody is let in (sim/work/school.ts: kabul). */
  kabul?: true;
  /** The department, for a list of them. What is only heard there comes later (world/work/bogazici.ts). */
  bolum?: string;
  /** Learnt at work: only somebody in one of these posts, and every working day is a step. */
  trade?: string[];
};
const DESK = { place: "daramcik/sahaf", x: 16.5, y: 9.6 },
  ACROSS = { place: "karsi/kampus", x: 25.5, y: 28.5, ferry: true as const };
const [MO, TU, WE, TH, FR, SA] = [1, 2, 4, 8, 16, 32];

// Boğaziçi Üniversitesi: eight of its departments, four years each (bogazici.edu.tr/tr/campuses). No fees, as at any state university by day; a hard door.
// The faculties of letters and of the economy are taught on the South Campus, the sciences and engineering on the North one, as the map of Sarıyer has them.
const KAMPUSTE = "Hisarüstü’nde kampüste", GUNEY = { place: "sariyer/guney", x: 89.5, y: 20.5, nerede: KAMPUSTE }, KUZEY = { place: "sariyer/kuzey", x: 42.5, y: 9.5, nerede: KAMPUSTE },
  LISANS = { semt: "sariyer", kabul: true as const, terms: 8, span: 112, gap: 60, per: 46, fee: 0, month: 0, needs: 1, level: 3 as const };
export const BOGAZICI: School[] = [
  { id: "bgz.isletme", bolum: "İşletme", name: "Boğaziçi · İşletme", card: "Dört yılda bir şirketi batırmayı da kurtarmayı da öğretirler. Sırası karışabilir.", ...GUNEY, ...LISANS, from: hm(10), to: hm(14), days: MO + TU + WE + TH, doc: "ticaret", attr: "karizma" },
  { id: "bgz.ekonomi", bolum: "Ekonomi", name: "Boğaziçi · Ekonomi", card: "İki eğri, bir kesişme. Hayat kesişmeyen kısmı.", ...GUNEY, ...LISANS, from: hm(10), to: hm(14), days: MO + TU + TH + FR, doc: "ticaret", attr: "zihin" },
  { id: "bgz.bilgisayar", bolum: "Bilgisayar Mühendisliği", name: "Boğaziçi · Bilgisayar Mühendisliği", card: "Uyku isteğe bağlı ders. Kontenjanı hep boş.", ...KUZEY, ...LISANS, per: 50, from: hm(11), to: hm(16), days: MO + TU + WE + TH, doc: "teknik", attr: "zihin" },
  { id: "bgz.fizik", bolum: "Fizik", name: "Boğaziçi · Fizik", card: "Evren açıklanır. Not ortalaması açıklanamaz.", ...KUZEY, ...LISANS, from: hm(9), to: hm(13), days: MO + WE + TH + FR, attr: "irade" },
  { id: "bgz.psikoloji", bolum: "Psikoloji", name: "Boğaziçi · Psikoloji", card: "“Bu sana ne hissettirdi?” Dört yıl boyunca.", ...KUZEY, ...LISANS, from: hm(10), to: hm(14), days: TU + WE + TH + FR, attr: "karizma" },
  { id: "bgz.tarih", bolum: "Tarih", name: "Boğaziçi · Tarih", card: "Geçmiş geçmez. Geçme notu altmış.", ...GUNEY, ...LISANS, from: hm(13), to: hm(17), days: MO + TU + WE + TH, attr: "zihin" },
  { id: "bgz.edebiyat", bolum: "Türk Dili ve Edebiyatı", name: "Boğaziçi · Türk Dili ve Edebiyatı", card: "Şair burada ne demek istemiş? Sınavda çıkar.", ...GUNEY, ...LISANS, from: hm(13), to: hm(17), days: TU + WE + TH + FR, attr: "karizma" },
  { id: "bgz.ceviri", bolum: "Çeviribilim", name: "Boğaziçi · Çeviribilim", card: "Her iki dilde de “aslında öyle demek istemedim” demeyi öğretir.", ...GUNEY, ...LISANS, from: hm(10), to: hm(14), days: MO + WE + TH + FR, attr: "maske" },
];
/** SGH in Warsaw: three years, in English, two terms a year from October and from the end of February (sgh.waw.pl; docs/social-engine/KURESEL.md). */
export const SGH: School = {
  id: "sgh.management", bolum: "Management", name: "SGH · Management", card: "Altı dönem, yirmi ülke, bir piramit. Sonunda sunum açılmasa da konuşabiliyorsun.",
  place: "mokotow/sgh", semt: "mokotow", bina: "mok.sgh", nerede: "Varşova’da, SGH’de", x: -999, y: -999, kabul: true, terms: 6, span: 112, gap: 60, per: 44, fee: 0, month: 0, donem: 2000, needs: 1, level: 3, doc: "ticaret", attr: "zihin",
  from: hm(9, 50), to: hm(13, 20), days: MO + TU + WE + TH,
};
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
export const schoolOf = (id: string): School => (id === SGH.id ? SGH : (id.startsWith("bgz.") ? BOGAZICI : SCHOOLS).find((q) => q.id === id)!);
/** What somebody who has not been to the lycée in Galatasaray has to have in their head to be let in there. */
export const PUAN = 8;
export const LEVELS = ["okul bitirmemiş", "lise mezunu", "ön lisans mezunu", "üniversite mezunu"];
/** What each paper is called on a wall. */
export const DOCS: Record<string, string> = { lise: "Lise diploması", teknik: "Meslek kursu belgesi", saglik: "Sağlık kursu belgesi", ticaret: "Muhasebe ve işletme belgesi", usta: "Ustalık belgesi", kamu: "Kamu sınavı sonucu" };
/** How far those who come to Daramcık have got, by where they come from; and what the one who left university has behind them. */
export const CAME_WITH: Record<string, { level: number; docs?: string[]; left?: Record<string, number> }> = {
  tasra: { level: 0 }, esnaf: { level: 0 }, asker: { level: 1, docs: ["lise"] }, gurbetci: { level: 1, docs: ["lise"] },
  gsl: { level: 1, docs: ["lise"] },
  ogrenci: { level: 1, docs: ["lise"], left: { uni: 6 } }, memur: { level: 2, docs: ["lise", "kamu"] },
};
