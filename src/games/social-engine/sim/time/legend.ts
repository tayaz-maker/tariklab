// What a life in Daramcık came to, in a handful of lines: who somebody was called, what is told of them, who would stand
// beside them for a photograph. Made from what the world remembers and nothing else, so that a life begun long before
// this was written has a card as well, and the same life always has the same one. ui/share.ts frames it.
import { nedenAd } from "../body/fate.ts";
import { okunan } from "../family/vefa.ts";
import { allHere } from "../../core/late.ts";
import type { World } from "../../core/types.ts";
import { DAY, dateText, dayOf, minuteOf, START_MIN } from "../../core/time.ts";
import { count, tl } from "../../core/money.ts";
import { ablative } from "../../core/suffix.ts";
import { ageOf, rungOf } from "../work/career.ts";
import { netWorth } from "../money/finance.ts";
import { ahbap } from "./goals.ts";
import { enIyiAd } from "../yer.ts";
import { mine } from "../crime/crew.ts";
import { TURFS } from "../../world/crime/turf.ts";

/** How each story ended, as the neighbours tell it afterwards. */
export const SAID: Record<string, Record<string, string>> = {
  nuri: { cirak: "Nuri amcanın kepengini haftada üç sabah o kaldırdı.", terazi: "Nuri amca pirinç terazisini ona bıraktı.", kurtuldu: "Çarşı Bakkalı'nın kapanmasına izin vermedi.", kapandi: "Nuri amcanın bakkalını kurtaramadı." },
  kaan: { nalbur: "Kaan'a temiz bir iş, bir de perşembe buldu.", temiz: "Kaan'ı bırakmadı; Kaan bıraktı.", hastane: "Bir gece Kaan'ı hastaneye yetiştirdi.", oldu: "Kaan'a karanfil bıraktı.", kopuk: "Kaan bir daha aramadı." },
  cemo: { uzak: "Cemo'yla yolunu vaktinde ayırdı.", iceride: "Cemo'nun işinden sıyrıldı; Cemo sıyrılamadı.", adami: "Cemo'nun adamı oldu; kapıyı iki kere kilitledi.", dovdu: "Cemo'ya hayır dedi; kaşında bir iz kaldı.", yendi: "Cemo bir daha onun sokağına girmedi.", vefa: "Cemo'nun yükünü taşıdı, kimseye söylemedi." },
  hasan: { otuz: "Otuz günü bir anahtarlığa sığdırdı.", dost: "Hasan abinin rehberinde adı: “(gece de)”." },
  deniz: { kitap: "Bir çizgi romanın son sayfasında oturuyor.", yakın: "Üst kattaki Deniz'le çok akşam eskitti.", gitti: "Deniz gitti; saksıları kimse sulamadı." },
  sedat: { varis: "Sedat Reis'in tespihi onun cebinde.", sert: "Sedat Reis'in masasında dik durdu.", ders: "Sedat Reis'ten bir ders, çok çay aldı.", kovdu: "Sedat Reis'in masasından bir kez kalktı." },
  emre: { anne: "Emre'nin gitarını annesine dinletti.", rihtim: "Bir şarkıda adı geçmiyor ama o biliyor.", gizli: "Emre'nin sırrını kepenk inene kadar tuttu.", pavyon: "Emre'yi sahneye çıkardı; hangi sahne, sonra düşündü." },
  songul: { acildi: "Songül'ün yeri onun sayesinde açıldı.", ortak: "Songül'ün yerinde bir köşesi oldu.", zor: "Songül'ün bazı sabahlar tek müşterisiydi.", kavanoz: "Songül'ün kavanozuna o da para attı." },
  cansu: { kitap: "Bir kedi kitabı bastırdı; Tekir kapakta.", sergi: "On dört kedinin on üçünü sattırdı.", turuncu: "Tekir'i turuncu bastılar; engel olamadı." },
  feride: { mektup: "Cumaları Feride teyzeye mektup okudu.", torun: "Cihan'ın yolunu Feride teyzeye düşürdü.", radyo: "Feride teyzenin radyosunu yeniden çaldırdı.", yeni: "Yeni radyo aldı; Feride teyze cızırtıyı aradı.", sessiz: "Feride teyzenin rafında dört köşe bir iz kaldı." },
  yildiz: { ozgur: "Yıldız Hanım artık kendi türküsünü söylüyor.", rihtim: "Yıldız Hanım'ı gündüze çıkardı.", devirdi: "Necmi'nin masasını devirdi; masa hâlâ üç ayaklı.", ortak: "Necmi'nin masasında adı yazılı bir bardağı oldu.", sustu: "Yıldız Hanım'ın sesi neden çatallanır, bilirdi." },
};
/** Endings that somebody might rather have had otherwise: told, but after the others. */
const SORRY = new Set(["kapandi", "kopuk", "gitti", "kovdu", "dovdu", "sessiz", "sustu", "zor", "yeni", "ders"]);

const SHOP: Record<string, [string, string]> = {
  tezgah: ["Seyyar satıcı", "Kendi tezgâhını açtı; zabıtayı uzaktan tanırdı."], bufe: ["Büfeci", "Bir büfesi oldu; tost sırası köşeyi döndü."], bakkal: ["Bakkal", "Bakkal oldu; veresiye defterini kendi tuttu."],
  kafe: ["Kafeci", "Kafe açtı; internet şifresini kimseye söylemedi."], sirket: ["Patron", "Şirket kurdu; ne sattığını kendi de tam bilmedi."],
  lokanta: ["Aşçı", "Lokanta açtı; akşama kalan tencereyi kapıdakilere dağıttı."], kirtasiye: ["Kırtasiyeci", "Kırtasiye açtı; her eylülde bir yaş gençleşti."],
  tamir: ["Tamirci", "Tamirci oldu; attıkları her şey ona geri geldi, o da onardı."], internet: ["Kafe abi", "İnternet kafe açtı; kimin ödevi kimin maçı, hepsini bildi."], ders: ["Hoca", "Ders verdi; sokakta hocam deyince dönüp bakardı."],
};
const DRIVES: Record<string, string> = { scooter: "Altında bir scooter, önünde yokuş.", motor: "Motorunun sesini üç sokak öteden tanırlardı.", araba: "Araba sahibi oldu; park yeri sahibi olamadı.", panelvan: "Bütün mahalle onun panelvanıyla taşındı." };

/** Small numbers are said, not written. */
const TIMES = ["Hiç", "Bir", "İki", "Üç", "Dört", "Beş", "Altı", "Yedi", "Sekiz", "Dokuz", "On"];
/** What the photograph is taken before: the streets a life was mostly lived in. */
export type Place = "sokak" | "rihtim" | "karakol" | "pasaj" | "selvili" | "meydan";
export type Legend = {
  name: string;
  /** What the street called them. */
  title: string;
  /** The first and the last day of it so far, and how many there have been. */
  from: string;
  to: string;
  days: number;
  /** The day of the world it began on: nought, or the one a parent's keys were taken over on. */
  first: number;
  over: boolean;
  lines: string[];
  /** Four figures that say the rest. */
  facts: { icon: string; value: string; label: string }[];
  /** Who would stand beside them, nearest first. */
  mates: string[];
  place: Place;
};

export function legendOf(w: World): Legend {
  const p = w.player,
    d = p.done,
    n = (k: string): number => d[k] ?? 0,
    m = minuteOf(w),
    // whoever took over from a parent is counted from the morning they did (sim/family/heir.ts)
    first = d.miras ?? 0,
    from = first ? w.nesil?.at(-1) : undefined,
    days = dayOf(m) + 1 - first,
    times = (k: number): string => (k < TIMES.length ? TIMES[k] : String(k)),
    worth = netWorth(w),
    met = Object.keys(p.met).length,
    friends = ahbap(w),
    turfs = mine(w),
    near = w.npcs.filter((q) => (q.rel.player ?? 0) >= 15 && p.met[q.id]).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0) || (a.id < b.id ? -1 : 1)),
    foe = [...w.npcs].sort((a, b) => (a.rel.player ?? 0) - (b.rel.player ?? 0))[0],
    spouse = p.love.stage === 4 ? w.npcs.find((q) => q.id === p.love.who) : undefined,
    ends = Object.entries(p.story).filter(([id, t]) => t.end && SAID[id]?.[t.end]),
    car = [...p.cars].reverse().find((c) => c.how === "own");

  // ---- what the street called them: the strongest claim wins ----
  const names: [number, string][] = [[1, "Daramcıklı"]],
    call = (when: boolean, k: number, t: string): void => {
      if (when) names.push([k, t]);
    };
  call(days <= 2, 95, from ? "Kapının yeni sahibi" : "Yeni komşu");
  call(turfs.length === TURFS.length, 100, "Daramcık'ın sahibi");
  call(turfs.length > 0, 80 + turfs.length, `${TURFS.find((t) => t.id === turfs[0])?.of ?? ""} reisi`);
  call(enIyiAd(w).itibar >= 75 && enIyiAd(w).tanin >= 55, 78, "Mahallenin büyüğü");
  call((p.un?.top ?? 0) >= 8000, 74, "Vapurda tanınan");
  call((p.un?.top ?? 0) >= 1500, 52, "Balkon'un komşusu");
  call(p.law.served >= 60, 70, "Ranzanın eski sakini");
  call(worth >= 100000, 68, "Cüzdanı kalın komşu");
  call(p.elden.n >= 28, 66, "Antikacı");
  const trade = p.shop?.kind ?? p.biz?.kind ?? "";
  call(!!trade, trade === "tezgah" ? 46 : (p.shop?.ad ?? 0) >= 70 ? 70 : 64, SHOP[trade]?.[0] ?? "Esnaf");
  call(n("gambleNet") <= -3000, 62, "Masaların sevgilisi");
  call(ends.length >= 5, 60, "Mahallenin dert ortağı");
  call(!!p.nizam?.ad, 58, `“${p.nizam?.ad?.s}”`); // and sometimes a word it had for them already (sim/crime/ad.ts)
  call(!!spouse, 55, p.home.kind === "kira" ? "Evli, mutlu, kirada" : "Evli, mutlu, ev sahibi");
  call(p.law.sabika > 0, 52, "Karakolun eski tanıdığı");
  call(p.elden.n >= 12, 50, "Eskici");
  call(p.career.pension > 0, 63, "Emekli");
  call(!!p.career.job && n("maas") >= 3, 47 + (p.career.job?.rung ?? 0) * 9, p.career.job ? rungOf(p.career).title : "");
  call(n("gig") >= 60, 49, "Yokuşların kuryesi");
  call(n("errand") >= 60, 48, "Mahallenin emanetçisi");
  call(n("fishSold") >= 120, 44, "Rıhtımın oltası");
  call(p.pets >= 30, 43, "Kedilerin resmî dostu");
  call(met >= 45, 42, "Herkesin komşusu");
  call(n("evicted") > 0 || p.rent.owed > p.home.rent, 41, "Kirası geciken");

  // ---- what is told of them: the best few, then put in the order a life goes in ----
  const told: { k: number; at: number; text: string }[] = [],
    tell = (when: boolean, k: number, at: number, text: string): void => {
      if (when) told.push({ k, at, text });
    };
  tell(met >= 50, 6, 1, "Mahallede tanımadığı kalmadı.");
  tell(met >= 15 && met < 50, 4, 1, `${met} komşu onu adıyla bildi.`);
  tell(met <= 3 && days > 3, 7, 1, "Kimseye selam vermedi; kediler hariç.");
  tell(!!near[0] && !spouse, 6, 2, `En yakını ${near[0]?.title} oldu.`);
  tell((foe?.rel.player ?? 0) <= -60, 4, 8, `${foe?.title} onu hâlâ affetmedi.`);
  for (const [id, t] of ends) tell(true, SORRY.has(t.end) ? 5 : 8, 5, SAID[id][t.end]);
  tell(!!spouse, 9, 6, `${spouse?.title} ile evlendi${p.love.kids.length ? `; çocuklarına ${p.love.kids[0].name} dediler` : ""}.`);
  tell(!spouse && p.love.exes.length > 0, 5, 6, "Bir kere evlendi, bir kere boşandı.");
  tell(turfs.length > 0, 9, 7, turfs.length === TURFS.length ? "Dört bölgenin dördü de ondan sorulurdu." : `${TURFS.filter((t) => turfs.includes(t.id)).map((t) => t.name).join(" ve ")} ondan sorulurdu.`);
  tell(n("raidWon") >= 2, 6, 7, `Köşesini ${times(n("raidWon")).toLocaleLowerCase("tr")} kere dövüşerek tuttu.`);
  tell(p.law.served >= 1, 7, 8, `${times(p.law.arrests)} kere alındı, ${Math.round(p.law.served)} gün yattı.`);
  tell(p.law.arrests > 0 && p.law.served < 1, 4, 8, `${times(p.law.arrests)} kere alındı, hiç yatmadı.`);
  tell(n("errand") >= 10, n("errand") >= 60 ? 7 : 5, 3, `${count(n("errand"))} emanet taşıdı, sahibini hep buldu.`);
  tell(n("gig") >= 10, n("gig") >= 60 ? 7 : 5, 3, `${count(n("gig"))} iş bitirdi; yokuşları o saydı.`);
  tell(n("maas") >= 2, n("maas") >= 12 ? 8 : 6, 3, `${count(n("maas"))} maaş aldı${n("terfi") ? `, ${times(n("terfi")).toLocaleLowerCase("tr")} kere terfi etti` : ""}; ayın beşini hep bildi.`);
  tell(n("fishSold") >= 20, 4, 3, `${count(n("fishSold"))} balık tuttu. Balıklar başka anlatıyor.`);
  tell(p.elden.n >= 5, p.elden.n >= 28 ? 7 : 6, 4, `${count(p.elden.n)} eşyaya ikinci bir ev buldu.`);
  tell(!!trade, 7, 4, SHOP[trade]?.[1] ?? "Kendi işini kurdu.");
  tell(n("marketWork") >= 5, 4, 3, `${times(n("marketWork"))} salı pazarda bağırdı.`);
  tell(!!car, 5, 4, DRIVES[car?.k ?? ""] ?? "Bir aracı vardı.");
  tell(p.home.kind === "mulk", 8, 6, "Kendi evini aldı; ilk gece uyuyamadı.");
  tell(n("rent") >= 3 && !n("evicted") && !p.rent.owed, 4, 4, `Kirasını ${n("rent")} ay ödedi, Şükran Hanım'ı bekletmedi.`);
  tell(n("evicted") > 0, 6, 4, "Şükran Hanım kapıya kadar geçirdi; anahtarı geri aldı.");
  tell(n("wish") >= 2, 6, 5, `${times(n("wish"))} komşunun derdine derman oldu.`);
  tell(n("guest") >= 3, 4, 5, `${times(n("guest"))} akşam evinde misafir ağırladı.`);
  tell(n("gambleNet") <= -800, 6, 7, `Masada ${tl(Math.round(-n("gambleNet")))} bıraktı.`);
  tell(n("gambleNet") >= 1500, 6, 7, `Masadan ${tl(Math.round(n("gambleNet")))} kaldırdı; bir daha oturmalıydı, oturmadı.`);
  tell(p.pets >= 10, 5, 2, `${count(p.pets)} kere kedi sevdi. Kediler saymadı.`);
  tell(n("cooked") >= 15, 3, 4, `${n("cooked")} kere ocağının başında durdu.`);
  tell(worth < -500, 6, 9, "Geride borç ve iyi hikâyeler bıraktı.");
  tell(!!w.over && !!p.omur?.oldu && p.omur.oldu.k !== "yas" && allHere(), 13, 9.5, `${ageOf(w)} yaşında, ${allHere() ? nedenAd(p.omur?.oldu?.k ?? "").toLocaleLowerCase("tr") : ""}.`);
  tell(!!w.over, 12, 10, ageOf(w) >= 74 ? "Uzun yaşadı; penceresinin ışığı en son sönenlerdendi." : "Erken gitti; penceresinin ışığı kaldı.");
  tell(n("yuva") > 0, 10, 6, n("evlat") ? "Bir çocuk bir taşla geldi; taş da çocuk da kaldı." : "Bir çocuğa bir oda açtı; kapısını biraz aralık bıraktı.");
  tell(n("bakim") > 0, 8, 6, "Kendisini büyüteni büyüttü; ikincisi daha kısa sürdü, daha uzun geldi.");
  tell(n("kefil") > 0, 6, 5, "Bir kere başkasının altına imza attı; ikisi de batmadı.");
  tell(!!w.over && allHere() && !!okunan(w), 11, 9.8, allHere() ? okunan(w) : "");
  tell(days <= 3 && !from, 3, 0, "Bir bavulla geldi. Bavul hâlâ kapının yanında.");
  tell(!from, 1, 0, "Bir sabah vapurdan indi, dönüş bileti almadı.");
  if (from) tell(true, 7, 0, `Anahtarı ${ablative(from.name)} aldı; kapı aynı kapıydı.`);
  const best = told.sort((a, b) => b.k - a.k || a.at - b.at || (a.text < b.text ? -1 : 1)).slice(0, 4).sort((a, b) => a.at - b.at);

  // ---- the figures ----
  const facts = [
    { icon: "para", value: tl(Math.round(Math.abs(worth))), label: worth < 0 ? "borç" : "servet" },
    { icon: "insan", value: count(friends), label: "ahbap" },
    p.law.served >= 1 ? { icon: "kilit", value: count(p.law.served), label: "gün içeride" } : { icon: "yildiz", value: String(Math.round(enIyiAd(w).itibar)), label: "itibar" },
    ends.length ? { icon: "kitap", value: String(ends.length), label: "hikâye" } : { icon: "is", value: count(n("errand") + n("gig")), label: "iş" },
  ];
  const place: Place = p.home.tier === 4 ? "selvili" : p.law.arrests > 0 ? "karakol" : p.elden.n >= 12 ? "pasaj" : n("fishSold") >= 60 ? "rihtim" : p.stats.itibar >= 60 ? "meydan" : "sokak";
  return {
    name: p.name, title: names.sort((a, b) => b[0] - a[0])[0][1], from: dateText(first * DAY + START_MIN), first, to: dateText(m), days, over: !!w.over, lines: best.map((q) => q.text), facts,
    mates: [...(spouse ? [spouse.id] : []), ...near.map((q) => q.id).filter((id) => id !== spouse?.id)].slice(0, 6), place,
  };
}
