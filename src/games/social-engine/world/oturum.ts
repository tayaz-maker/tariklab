// Whose papers let whom stay in a country, and what each of them asks for, as the law stood in 2017 and where it has changed since. Only facts are here; what
// they come to for one life is worked out in sim/oturum.ts. Sums are in the money of the country, or in the currency the law itself names. Where each row
// comes from is in docs/social-engine/KURESEL.md; `teyit` marks a figure that has to be looked up once more before anybody is asked to pay it.
import type { UlkeId } from "./ulke.ts";

/** What somebody can show at the counter. Days and years are whole ones, sums in the currency of the row. */
export type Hal = {
  /** Which country's passport. */
  yurttas: UlkeId[];
  /** A school there has taken them; they are enrolled now; a contract of work; a flat of their own there. */
  kabul?: boolean; kayitli?: boolean; isi?: boolean; evi?: boolean;
  /** Years of marriage with a citizen of that country, and still under one roof. */
  evli?: number;
  /** Unbroken years there in all, on a permit given for that marriage, and on a permanent one; those spent as a student count by half where the law says so. */
  yil?: number; esIzni?: number; surekli?: number; ogrenciYili?: number;
  /** A certificate of the language, B1 or better; a steady income; an insurance; no trouble with the law. */
  dil?: boolean; gelir?: boolean; sigorta?: boolean; temiz?: boolean;
  /** A firm of one's own: its yearly income over the average yearly wage of the region, and how many citizens it has employed for a year. */
  sirketGeliri?: number; calisan?: number;
  /** Dollars put into the country. */
  mulkUsd?: number; sermayeUsd?: number; mevduatUsd?: number;
};
export type Sart = "kabul" | "kayitli" | "isi" | "evi" | "dil" | "gelir" | "sigorta" | "temiz" | "sirket" | "yatirim" | `evli:${number}` | `yil:${number}` | `esIzni:${number}` | `surekli:${number}`;
export type Izin = {
  id: string; ulke: UlkeId; tur: "vize" | "gecici" | "surekli" | "yurttas"; ad: string;
  /** Days it holds; nought: for good. The first of its kind may be shorter. */
  gun: number; ilkGun?: number;
  harc: [tutar: number, para: "PLN" | "EUR" | "TRY"];
  sart: Sart[];
  /** Whether one may work on it. */
  calisir: boolean;
  not: string;
  teyit?: true;
};
export const IZINLER: Izin[] = [
  { id: "pl.vize", ulke: "pl", tur: "vize", ad: "Ulusal vize (D)", gun: 365, harc: [80, "EUR"], sart: ["kabul", "sigorta", "gelir"], calisir: true, not: "Konsolosluktan alınır, en çok bir yıl. Öğrenciyse çalışmasına da izin verir." },
  { id: "pl.ogrenci", ulke: "pl", tur: "gecici", ad: "Öğrenci oturumu", gun: 1095, ilkGun: 456, harc: [340, "PLN"], sart: ["kayitli", "sigorta", "gelir"], calisir: true, not: "İlki on beş ay, sonrakiler en çok üç yıl. Dersten kalan, memura anlatır." },
  { id: "pl.is", ulke: "pl", tur: "gecici", ad: "Çalışma ve oturum", gun: 1095, harc: [440, "PLN"], sart: ["isi", "sigorta"], calisir: true, not: "Tek kâğıtta iki izin. İş biterse kâğıt da biter.", teyit: true },
  { id: "pl.sirket", ulke: "pl", tur: "gecici", ad: "İş kurana oturum", gun: 1095, harc: [340, "PLN"], sart: ["sirket", "sigorta"], calisir: true, not: "Şirket bölgenin yıllık ortalama maaşı kadar kazanacak ya da iki kişiyi bir yıl çalıştıracak." },
  { id: "pl.es", ulke: "pl", tur: "gecici", ad: "Eş oturumu", gun: 1095, harc: [340, "PLN"], sart: ["evli:0"], calisir: true, not: "Memur diş fırçalarını da sorar. İkisi de orada olsun." },
  { id: "pl.surekli.es", ulke: "pl", tur: "surekli", ad: "Sürekli oturum (evlilik)", gun: 0, harc: [640, "PLN"], sart: ["evli:3", "esIzni:2"], calisir: true, not: "Üç yıl evlilik, son iki yılı eş oturumuyla ve ara vermeden.", teyit: true },
  { id: "pl.ab", ulke: "pl", tur: "surekli", ad: "AB uzun dönem oturumu", gun: 0, harc: [640, "PLN"], sart: ["yil:5", "gelir", "sigorta"], calisir: true, not: "Beş yıl. Öğrencilik yarım sayılır, vapur beklemek hiç sayılmaz.", teyit: true },
  { id: "pl.yurttas.es", ulke: "pl", tur: "yurttas", ad: "Polonya vatandaşlığı (evlilik)", gun: 0, harc: [219, "PLN"], sart: ["evli:3", "surekli:2", "dil", "temiz"], calisir: true, not: "Üç yıl evlilik, iki yıl sürekli oturum, B1 Lehçe." },
  { id: "pl.yurttas", ulke: "pl", tur: "yurttas", ad: "Polonya vatandaşlığı", gun: 0, harc: [219, "PLN"], sart: ["surekli:3", "gelir", "evi", "dil", "temiz"], calisir: true, not: "Üç yıl sürekli oturum, düzenli gelir, oturduğun evin kâğıdı, B1 Lehçe. Parayla alınmaz." },
  { id: "tr.kisa", ulke: "tr", tur: "gecici", ad: "Kısa dönem ikamet", gun: 730, harc: [0, "TRY"], sart: ["evi", "sigorta", "gelir"], calisir: false, not: "Evi olana, en çok ikişer yıl. Çalışma izni ayrıdır.", teyit: true },
  { id: "tr.ogrenci", ulke: "tr", tur: "gecici", ad: "Öğrenci ikameti", gun: 365, harc: [0, "TRY"], sart: ["kayitli", "sigorta"], calisir: false, not: "Okul sürdükçe uzar. Randevu, öğrencilikten uzun sürebilir.", teyit: true },
  { id: "tr.is", ulke: "tr", tur: "gecici", ad: "Çalışma izni", gun: 365, harc: [0, "TRY"], sart: ["isi"], calisir: true, not: "İşveren başvurur; ikamet yerine de geçer.", teyit: true },
  { id: "tr.aile", ulke: "tr", tur: "gecici", ad: "Aile ikameti", gun: 1095, harc: [0, "TRY"], sart: ["evli:0", "sigorta"], calisir: false, not: "Eşi Türk olana, en çok üçer yıl.", teyit: true },
  { id: "tr.uzun", ulke: "tr", tur: "surekli", ad: "Uzun dönem ikamet", gun: 0, harc: [0, "TRY"], sart: ["yil:8", "gelir", "sigorta", "temiz"], calisir: true, not: "Sekiz yıl kesintisiz ikamet.", teyit: true },
  { id: "tr.yurttas.es", ulke: "tr", tur: "yurttas", ad: "Türk vatandaşlığı (evlilik)", gun: 0, harc: [0, "TRY"], sart: ["evli:3", "temiz"], calisir: true, not: "Üç yıl evli ve aynı evde. Komisyon ikisine ayrı ayrı aynı soruyu sorar.", teyit: true },
  { id: "tr.yurttas", ulke: "tr", tur: "yurttas", ad: "Türk vatandaşlığı", gun: 0, harc: [0, "TRY"], sart: ["yil:5", "gelir", "dil", "temiz"], calisir: true, not: "Beş yıl kesintisiz ikamet, geçim, Türkçe.", teyit: true },
  { id: "tr.yurttas.yatirim", ulke: "tr", tur: "yurttas", ad: "Türk vatandaşlığı (yatırım)", gun: 0, harc: [0, "TRY"], sart: ["yatirim", "temiz"], calisir: true, not: "12 Ocak 2017’den beri. Ev üç yıl satılmaz." },
];
/** What an investment has to come to for a Turkish passport, by the day it is made (years, months, days as one number): the regulation of 12 January 2017,
 *  the cut of 19 September 2018, and the flats' rise of 13 June 2022. */
export const YATIRIM: { gunden: number; mulk: number; sermaye: number; mevduat: number; is: number; teyit?: true }[] = [
  { gunden: 20170112, mulk: 1_000_000, sermaye: 2_000_000, mevduat: 3_000_000, is: 100 },
  { gunden: 20180919, mulk: 250_000, sermaye: 500_000, mevduat: 500_000, is: 50 },
  { gunden: 20220613, mulk: 400_000, sermaye: 500_000, mevduat: 500_000, is: 50, teyit: true },
];
/** What stands in the way, as the officer says it. */
export const EKSIK: Record<string, string> = {
  kabul: "bir okuldan kabul yazısı", kayitli: "öğrenci belgesi", isi: "iş sözleşmesi", evi: "oturduğun evin tapusu ya da sözleşmesi", dil: "B1 dil belgesi", gelir: "düzenli gelir", sigorta: "sağlık sigortası",
  temiz: "temiz sicil", sirket: "yeterince kazanan ya da iki kişi çalıştıran bir şirket", yatirim: "yatırım belgesi", evli: "yıl evlilik", yil: "yıl kesintisiz oturum", esIzni: "yıl eş oturumu", surekli: "yıl sürekli oturum",
};
