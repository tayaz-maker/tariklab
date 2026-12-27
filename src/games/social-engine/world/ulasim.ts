// The rails of the three cities: only lines that exist, with their stations in order and the day each stretch was opened. A place of the game that lies by a
// station says so in the list of places (world/areas/index.ts: `istasyon`), and from then on the trains between two such places run by themselves; a line that
// was not there yet in 2017 begins on its day. A line is written as far as it touches the game's districts. Two stations of one name that are not one
// station carry a mark after an @, which is never shown. Suburban trains (Marmaray, İZBAN) are not here: the owner asked for metros and trams.
// Sources: en.wikipedia.org/wiki/List_of_Istanbul_Metro_stations, /M4_(Istanbul_Metro), /T1_(Istanbul_Tram), /Istanbul_Tram, /T5_(Istanbul_Tram),
// /Izmir_Metro, /Tram_İzmir; turkeytravelplanner.com (Ankara, stations); urbanrail.net/as/tr/ankara (dates); trthaber.com 5 January 2017 (Keçiören).
import { DAY, EPOCH } from "../core/time.ts";

export type Hat = { ad: string; tur: "metro" | "tramvay"; il: string; renk: string; kisim: { acik?: [y: number, mo: number, d: number]; duraklar: string }[] };
/** A stretch without a date had been open before the game begins. The last station of one stretch is the first of the next. */
export const HATLAR: Hat[] = [
  { ad: "M1A", tur: "metro", il: "istanbul", renk: "#e0203a", kisim: [{ duraklar: "Yenikapı|Aksaray|Emniyet–Fatih|Topkapı–Ulubatlı|Bayrampaşa–Maltepe|Sağmalcılar|Kocatepe|Otogar|Terazidere|Davutpaşa–YTÜ|Merter|Zeytinburnu|Bakırköy–İncirli|Bahçelievler|Ataköy–Şirinevler|Yenibosna" }] },
  { ad: "M2", tur: "metro", il: "istanbul", renk: "#2f9a4a", kisim: [{ duraklar: "Yenikapı|Vezneciler|Haliç|Şişhane|Taksim|Osmanbey|Şişli–Mecidiyeköy|Gayrettepe|Levent|4. Levent|Sanayi Mahallesi|İTÜ–Ayazağa|Atatürk Oto Sanayi|Darüşşafaka|Hacıosman" }] },
  { ad: "M4", tur: "metro", il: "istanbul", renk: "#e0407f", kisim: [{ duraklar: "Kadıköy|Ayrılık Çeşmesi|Acıbadem|Ünalan|Göztepe|Yenisahra|Kozyatağı|Bostancı|Küçükyalı|Maltepe|Huzurevi|Gülsuyu|Esenkent|Hastane–Adliye|Soğanlık|Kartal|Yakacık|Pendik|Tavşantepe" }] },
  { ad: "M5", tur: "metro", il: "istanbul", renk: "#7a3a9a", kisim: [{ acik: [2017, 12, 15], duraklar: "Üsküdar|Fıstıkağacı|Bağlarbaşı|Altunizade|Kısıklı|Bulgurlu|Ümraniye|Çarşı|Yamanevler" }, { acik: [2018, 10, 21], duraklar: "Yamanevler|Çakmak|Ihlamurkuyu|Altınşehir|İmam Hatip Lisesi|Dudullu|Necip Fazıl|Çekmeköy" }] },
  { ad: "M6", tur: "metro", il: "istanbul", renk: "#a87a4a", kisim: [{ duraklar: "Levent|Nispetiye|Etiler|Boğaziçi Üniversitesi" }] },
  { ad: "M7", tur: "metro", il: "istanbul", renk: "#e88ab0", kisim: [{ acik: [2020, 10, 28], duraklar: "Şişli–Mecidiyeköy|Çağlayan|Kağıthane|Nurtepe|Alibeyköy|Çırçır|Veysel Karani–Akşemsettin|Yeşilpınar" }, { acik: [2023, 1, 2], duraklar: "Yıldız|Fulya|Şişli–Mecidiyeköy" }] },
  { ad: "M8", tur: "metro", il: "istanbul", renk: "#3a6ac0", kisim: [{ acik: [2023, 1, 6], duraklar: "Bostancı@sahil|Emin Ali Paşa|Ayşekadın|Kozyatağı|Küçükbakkalköy|İçerenköy|Kayışdağı|Mevlana|İMES|MODOKO–KEYAP|Dudullu|Huzur|Parseller" }] },
  { ad: "T1", tur: "tramvay", il: "istanbul", renk: "#1f5ab0", kisim: [{ duraklar: "Kabataş|Fındıklı|Tophane|Karaköy|Eminönü|Sirkeci|Gülhane|Sultanahmet|Çemberlitaş|Beyazıt–Kapalıçarşı|Laleli–Üniversite|Aksaray|Yusufpaşa|Haseki|Fındıkzade|Çapa–Şehremini|Pazartekke|Topkapı|Cevizlibağ|Merkez Efendi|Akşemsettin|Mithatpaşa|Zeytinburnu" }] },
  { ad: "T4", tur: "tramvay", il: "istanbul", renk: "#f08a2a", kisim: [{ duraklar: "Topkapı|Fetihkapı|Vatan|Edirnekapı|Şehitlik|Demirkapı|Topçular|Rami" }] },
  { ad: "T5", tur: "tramvay", il: "istanbul", renk: "#8a6ac8", kisim: [{ acik: [2021, 1, 1], duraklar: "Cibali|Fener|Balat|Ayvansaray|Feshane|Eyüpsultan Teleferik|Eyüpsultan Devlet Hastanesi|Silahtarağa Mahallesi|Sakarya Mahallesi|Alibeyköy Merkez|Alibeyköy|Alibeyköy Cep Otogarı" }, { acik: [2023, 8, 30], duraklar: "Eminönü|Küçükpazar|Cibali" }] },
  { ad: "Ankaray", tur: "metro", il: "ankara", renk: "#2f8a5a", kisim: [{ duraklar: "AŞTİ|Emek|Bahçelievler|Beşevler|Tandoğan|Maltepe|Demirtepe|Kızılay|Kolej|Kurtuluş|Dikimevi" }] },
  { ad: "M1", tur: "metro", il: "ankara", renk: "#d8283a", kisim: [{ duraklar: "Kızılay|Sıhhiye|Ulus|Atatürk Kültür Merkezi|Akköprü|İvedik|Yenimahalle|Demetevler|Hastane|Macunköy|Ostim|Batıkent" }] },
  { ad: "M2", tur: "metro", il: "ankara", renk: "#e8b020", kisim: [{ duraklar: "Kızılay|Necatibey|Milli Kütüphane|Söğütözü|MTA|ODTÜ|Bilkent|Tarım Bakanlığı–Danıştay|Beytepe|Ümitköy|Çayyolu|Koru" }] },
  { ad: "M3", tur: "metro", il: "ankara", renk: "#2f6ac8", kisim: [{ duraklar: "Batıkent|Batı Merkez|Mesa|Botanik|İstanbul Yolu|Eryaman 1-2|Eryaman 5|Devlet Mahallesi|Harikalar Diyarı|Fatih|GOP|OSB–Törekent" }] },
  { ad: "M4", tur: "metro", il: "ankara", renk: "#8a4aa8", kisim: [{ duraklar: "Atatürk Kültür Merkezi|ASKİ|Dışkapı|Meteoroloji|Belediye|Mecidiye|Kuyubaşı|Dutluk|Şehitler" }, { acik: [2023, 4, 12], duraklar: "Kızılay|Adliye|Gar|Atatürk Kültür Merkezi" }] },
  { ad: "M1", tur: "metro", il: "izmir", renk: "#d8283a", kisim: [{ duraklar: "Fahrettin Altay|Poligon|Göztepe|Hatay|İzmirspor|Üçyol|Konak|Çankaya|Basmane|Hilal|Halkapınar|Stadyum|Sanayi|Bölge|Bornova|Ege Üniversitesi|Evka 3" }, { acik: [2024, 2, 24], duraklar: "Balçova|Fahrettin Altay" }] },
  { ad: "T1", tur: "tramvay", il: "izmir", renk: "#2f9a8a", kisim: [{ acik: [2017, 4, 11], duraklar: "Alaybey|Karşıyaka İskele|Nikâh Sarayı|Yunuslar|Bostanlı İskele|Çarşı|Vilayet Evi|Selçuk Yaşar|Atakent|Bilim Müzesi|Spor Salonu|Mavişehir" }] },
  { ad: "T2", tur: "tramvay", il: "izmir", renk: "#e0407f", kisim: [{ acik: [2018, 3, 24], duraklar: "Halkapınar|Alsancak Gar|Atatürk Spor Salonu|Hocazade Camii|Kültürpark–Atatürk Lisesi|Gazi Bulvarı|Konak İskele|Karataş|Karantina|Köprü|Sadıkbey|Göztepe@sahil|Güzelyalı|Sanat Merkezi|Üçkuyular|Fahrettin Altay" }] },
];
/** The name on the wall. */
export const durakAdi = (s: string): string => s.replace(/@.*/, "");
/** From one station to the next; from one line to another. In minutes. A whole ride on the M4, eighteen stretches, takes 38½ (railwaygazette.com, 2016). */
export const ARA = 2.1;
export const AKTARMA = 6;

/** The game's own number of a day of the calendar. */
const dayNumber = (y: number, mo: number, d: number): number => Math.round((Date.UTC(y, mo - 1, d) - Date.UTC(EPOCH.y, EPOCH.mo - 1, EPOCH.d)) / (DAY * 60000));
type Kenar = { to: string; hat: Hat; gun: number };
const AG: Record<string, Map<string, Kenar[]>> = {};
function ag(il: string): Map<string, Kenar[]> {
  if (AG[il]) return AG[il];
  const g = (AG[il] = new Map<string, Kenar[]>());
  for (const hat of HATLAR) if (hat.il === il) for (const k of hat.kisim) {
    const d = k.duraklar.split("|"), gun = k.acik ? dayNumber(...k.acik) : -1e9;
    for (let i = 1; i < d.length; i++) for (const [a, b] of [[d[i - 1], d[i]], [d[i], d[i - 1]]]) g.set(a, [...(g.get(a) ?? []), { to: b, hat, gun }]);
  }
  return g;
}
export const istasyonVar = (il: string, ad: string): boolean => ag(il).has(ad);
export type RayYolu = { dk: number; bin: number; hatlar: Hat[]; duraklar: string[]; /** The day from which the whole of it can be ridden. */ gun: number };
/** The quickest way by rail between two stations of a city as things stand on a day, changing trains where lines meet; `null` where the rails do not reach. */
export function rayla(il: string, a: string, b: string, gun: number): RayYolu | null {
  if (a === b || !istasyonVar(il, a) || !istasyonVar(il, b)) return null;
  // a state is a station and the line one is on, so that a change costs what it costs
  const best = new Map<string, { dk: number; at: string; hat: Hat | null; from: string | null; gun: number }>([[`${a}|`, { dk: 0, at: a, hat: null, from: null, gun: -1e9 }]]),
    done = new Set<string>();
  for (;;) {
    let key = "", v = Infinity;
    for (const [k, q] of best) if (!done.has(k) && q.dk < v) [key, v] = [k, q.dk];
    if (!key) return null;
    done.add(key);
    const q = best.get(key)!;
    if (q.at === b) {
      const duraklar: string[] = [], hatlar: Hat[] = [];
      for (let k: string | null = key; k; k = best.get(k)!.from) { const s: { at: string; hat: Hat | null } = best.get(k)!; duraklar.unshift(s.at); if (s.hat && hatlar[0] !== s.hat) hatlar.unshift(s.hat); }
      return { dk: q.dk, bin: hatlar.length, hatlar, duraklar, gun: q.gun };
    }
    for (const e of ag(il).get(q.at) ?? []) {
      if (e.gun > gun) continue;
      const k = `${e.to}|${HATLAR.indexOf(e.hat)}`, dk = q.dk + ARA + (q.hat && q.hat !== e.hat ? AKTARMA : 0);
      if (dk < (best.get(k)?.dk ?? Infinity)) best.set(k, { dk, at: e.to, hat: e.hat, from: key, gun: Math.max(q.gun, e.gun) });
    }
  }
}
/** The day on which two stations are first joined, or null if they never are: every stretch that has ever been opened, in the order of the days. */
export function ilkGun(il: string, a: string, b: string): number | null {
  const gunler = [...new Set(HATLAR.filter((h) => h.il === il).flatMap((h) => h.kisim.map((k) => (k.acik ? dayNumber(...k.acik) : -1e9))))].sort((x, y) => x - y);
  for (const g of gunler) if (rayla(il, a, b, g)) return g;
  return null;
}
