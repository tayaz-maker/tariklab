// The metrobus: forty-four stations on one road of its own, down the middle of the ring road, day and night (December 2026). It is there only for the
// quarters that really lie beside it, and stops at each under the name that stands on its platform.
// Stations and where one changes: cnnturk.com/turkiye/metrobus-duraklari-istanbul-metrobus-butun-duraklarin-listesi-ve-sirasi-metrobus-nereden-geciyor
// Fifty kilometres in 85 minutes, 34G through the night: gazetebirlik.com/gundem/metrobus-duraklari-birlestirilecek-mi-aciklama-geldi/1129039
// The fare by the number of stations, the longest taken first and the rest given back at the way out:
// yenicaggazetesi.com/istanbulda-metro-ve-tramvaylarda-ucret-sistemi-degisiyor-herkes-farkli-odeyecek-1074252h.htm
export const MB_HAT = ("Beylikdüzü Sondurak|Beykent|Cumhuriyet Mahallesi|Beylikdüzü Belediye|Beylikdüzü|Güzelyurt|Haramidere|Haramidere Sanayi|Saadetdere Mahallesi|Mustafa Kemal Paşa|" +
  "Cihangir–Üniversite Mahallesi|Avcılar Merkez|Şükrübey|İBB Sosyal Tesisleri|Küçükçekmece|Cennet Mahallesi|Florya|Beşyol|Sefaköy|Yenibosna|Şirinevler|Bahçelievler|İncirli|" +
  "Zeytinburnu|Merter|Cevizlibağ|Topkapı|Bayrampaşa–Maltepe|Edirnekapı|Ayvansaray–Eyüpsultan|Halıcıoğlu|Okmeydanı|Darülaceze–Perpa|Okmeydanı Hastane|Çağlayan|Mecidiyeköy|" +
  "Zincirlikuyu|15 Temmuz Şehitler Köprüsü|Burhaniye|Altunizade|Acıbadem|Uzunçayır|Fikirtepe|Söğütlüçeşme").split("|");
/** Minutes from one station to the next: 85 for the 43 stretches of it. */
export const MB_ARA = 2;
/** Between these two it is over the water. */
const KOPRU = MB_HAT.indexOf("15 Temmuz Şehitler Köprüsü");
/** Which quarter has which station, and the minutes on foot from the middle of it. All of them are in Istanbul; nobody else has such a road. */
export const MB: Record<string, { durak: string; yuru: number }> = {
  kadikoy: { durak: "Söğütlüçeşme", yuru: 13 },
  karagumruk: { durak: "Edirnekapı", yuru: 7 },
  balat: { durak: "Ayvansaray–Eyüpsultan", yuru: 10 },
  // the second wave
  mecidiyekoy: { durak: "Mecidiyeköy", yuru: 2 },
  eyupsultan: { durak: "Ayvansaray–Eyüpsultan", yuru: 14 },
  bakirkoy: { durak: "İncirli", yuru: 12 },
};
export type MbYolu = {
  /** The stations from the first to the last, both of them counted; how many one is carried on. */
  d: string[]; n: number;
  /** On foot, before and after. */
  yuru: [number, number];
  /** At which stretch of it one is over the water, if at all. */
  kopru?: number;
  /** It starts here, and stands empty with its doors open. */
  ilk: boolean;
  /** What is written on the front of it: where the line ends that way. */
  yon: string;
};
export function mbYolu(from: string, to: string): MbYolu | null {
  const a = MB[from], b = MB[to];
  if (!a || !b || a.durak === b.durak) return null;
  const i = MB_HAT.indexOf(a.durak), j = MB_HAT.indexOf(b.durak), dogu = j > i, d = dogu ? MB_HAT.slice(i, j + 1) : MB_HAT.slice(j, i + 1).reverse(),
    k = d.indexOf(MB_HAT[KOPRU]);
  return { d, n: d.length - 1, yuru: [a.yuru, b.yuru], ...(k > 0 ? { kopru: dogu ? k - 1 : k } : {}), ilk: i === 0 || i === MB_HAT.length - 1, yon: dogu ? "Söğütlüçeşme" : "Beylikdüzü" };
}
/** The steps of the tariff: up to so many stations, that much of an ordinary fare (46,20 in 2026). */
const TARIFE: [number, number][] = [[1, 33.08], [2, 39.57], [3, 46.2], [9, 52.81], [15, 58], [21, 60.69], [27, 62.67], [33, 64.03], [43, 68.59]];
export const mbTarife = (n: number): number => (TARIFE.find(([k]) => n <= k) ?? TARIFE.at(-1)!)[1] / 46.2;
