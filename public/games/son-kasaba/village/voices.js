// What you overhear in the village. Every word belongs to a building and most of them to
// a state of affairs: the school that is closed, the road that is gone, the signed paper.
import { seasonOf, isWet } from "./light.js";
import { LIT_VOICES } from "../komsular.js";

/** [where, Turkish, English, Polish, when]; a line without "when" may be heard any time. */
export const VOICES = [
  ["cafe", "Çay benden, dedikodu senden.", "Tea's on me, gossip's on you.", "Herbata ode mnie, plotki od ciebie."],
  ["cafe", "Maç bitsin, köyü kurtarırız.", "Let the match end, then we'll save the village.", "Niech się skończy mecz, potem uratujemy wieś."],
  ["cafe", "Pazar günü düğün var, herkes davetli!", "Wedding on Sunday, everyone's invited!", "W niedzielę wesele, wszyscy zaproszeni!", (c) => c.people > 600 && c.season !== "winter"],
  ["cafe", "Dördüncü bulunmadı, okey yine yarım.", "Still no fourth player for okey.", "Znowu brakuje czwartego do okey.", (c) => c.people < 760],
  ["cafe", "Oğlum İstanbul'a gitti, dönmez artık.", "My son went to Istanbul. He won't be back.", "Syn wyjechał do Stambułu. Już nie wróci.", (c) => c.trend < 0],
  ["cafe", "Erikler açtı, arılar mesaiye başladı.", "The plum trees are out and the bees are on shift.", "Śliwy kwitną, pszczoły już w pracy.", (c) => c.season === "spring"],
  ["bus", "Şehre tek gidiş kaça?", "How much is a one-way to the city?", "Ile kosztuje bilet w jedną stronę?", (c) => c.trend < 0],
  ["bus", "İnen var! Hem de bavullu!", "Somebody's getting off! With a suitcase!", "Ktoś wysiada! I to z walizką!", (c) => c.trend > 0],
  ["bus", "Köpekler minibüsü köy çıkışına kadar kovaladı.", "The dogs chased the minibus out of the village.", "Psy goniły busa aż za wieś."],
  ["bus", "Yollar buz, ayağını denk al!", "The roads are ice, watch your step!", "Drogi oblodzone, patrz pod nogi!", (c) => c.season === "winter"],
  ["fuel", "Muhtar, bu yol ne zaman yapılacak?", "Headman, when will this road be fixed?", "Sołtysie, kiedy naprawicie tę drogę?", (c) => c.m.road < 50],
  ["fuel", "Tanker gelmedi, deponun dibi göründü.", "The tanker never came; the tank is almost dry.", "Cysterna nie dojechała, w zbiorniku widać dno.", (c) => c.m.supply < 45],
  ["fuel", "“Doldur” dedi, beş litrelik bidon uzattı.", "“Fill it up,” he said, and handed me a five-litre can.", "„Do pełna”, powiedział i podał kanister na pięć litrów."],
  ["market", "Domatese bakmak bedava, almak başka.", "Looking at the tomatoes is free. Buying is another matter.", "Popatrzeć na pomidory można za darmo. Kupić to co innego.", (c) => c.m.prices > 105],
  ["market", "Veresiye defteri doldu, ikinci cilde geçtik.", "The credit book is full. We're on volume two.", "Zeszyt długów pełny. Zaczynamy drugi tom."],
  ["market", "Köpek bile kime havlayacağını şaşırdı.", "Even the dog doesn't know who to bark at.", "Nawet pies nie wie, na kogo szczekać.", (c) => c.people < 520],
  ["pharmacy", "İlaç yine yarın gelecekmiş.", "The medicine is coming tomorrow. Again.", "Leki mają być jutro. Znowu.", (c) => c.m.supply < 55],
  ["pharmacy", "Tansiyonun normal, köyünki yüksek.", "Your blood pressure is fine. The village's is high.", "Ciśnienie w normie. To wieś ma za wysokie.", (c) => c.m.trust < 45],
  ["clinic", "Numaram 43, doktor bir tane.", "I'm number 43. There is one doctor.", "Mam numer 43. Lekarz jest jeden.", (c) => c.open("clinic") && c.m.health < 55],
  ["clinic", "Bu ay iki doğum var, şekerler hazır.", "Two births this month; the sweets are ready.", "W tym miesiącu dwa porody, cukierki gotowe.", (c) => c.trend > 0 && c.people > 900],
  ["clinic", "Otoparkı bile ücretli, nefes almaya korkuyorum.", "Even the car park costs money. I'm afraid to breathe.", "Nawet parking płatny. Strach oddychać.", (c) => c.signed("hospital")],
  ["school", "Zil çalmayınca sabah olmuyor.", "Without the school bell it never feels like morning.", "Bez szkolnego dzwonka nie ma poranka.", (c) => !c.open("school")],
  ["school", "Top yine dereye kaçtı!", "The ball's in the stream again!", "Piłka znowu w strumieniu!", (c) => c.open("school") && c.season !== "winter"],
  ["school", "Okul açık, çatısı da açık.", "The school is open. So is its roof.", "Szkoła otwarta. Dach też.", (c) => c.open("school") && c.state("school") < 45],
  ["hall", "Dilekçe verdim, çay verdiler.", "I handed in a petition. They handed me a tea.", "Złożyłem podanie. Dostałem herbatę."],
  ["hall", "Kasa boş, çay parası bile hesapta.", "The purse is empty; even tea money is counted.", "Kasa pusta, liczy się każda herbata.", (c) => c.budget < 40000],
  ["hall", "Ekipler bu ay dolu, sıra bekleyeceğiz.", "The crews are booked up this month. We'll wait our turn.", "Ekipy mają komplet. Poczekamy.", (c) => c.full],
  ["hall", "Bankadan mektup geldi, kimse açmıyor.", "A letter came from the bank. Nobody wants to open it.", "Przyszedł list z banku. Nikt nie chce go otworzyć.", (c) => c.debt > 80000],
  ["farms", "Traktörün lastiği yine patladı.", "The tractor has a flat again.", "Traktor znowu złapał gumę."],
  ["farms", "Keçi yine muhtarın bahçesinde.", "The goat is in the headman's garden again.", "Koza znowu w ogrodzie sołtysa.", (c) => c.season !== "winter"],
  ["farms", "Harman zamanı, eller iş başına!", "Harvest time, everybody to work!", "Żniwa, wszyscy do roboty!", (c) => c.season === "summer"],
  ["farms", "Bu yağmur ekine iyi gelir.", "This rain will do the crops good.", "Ten deszcz dobrze zrobi zbożu.", (c) => c.wet],
  ["farms", "Dere cılız akıyor, tarla susuz.", "The stream is thin and the field is thirsty.", "Strumień ledwo płynie, pole schnie.", (c) => c.m.water < 45],
  ["farms", "Odunlar istiflendi, kış gelsin bakalım.", "The firewood is stacked. Let winter come.", "Drewno ułożone. Niech przyjdzie zima.", (c) => c.season === "autumn"],
  ["farms", "Güneşi de kiraya verdik.", "We've rented out the sun as well.", "Wynajęliśmy nawet słońce.", (c) => c.signed("solar")],
  ["farms", "Kendi tarlamda yevmiyeli oldum.", "I'm a day labourer on my own land.", "Zostałem najemnikiem na własnym polu.", (c) => c.signed("agriculture")],
  ["farms", "Dağın yarısı gitti, “manzara açıldı” diyorlar.", "Half the mountain is gone. They call it a better view.", "Pół góry zniknęło. Mówią, że widok lepszy.", (c) => c.signed("mine")],
  ["workshop", "Kaynak tuttu, on yıl daha gider.", "The weld held. Good for another ten years.", "Spaw trzyma. Pójdzie jeszcze dziesięć lat."],
  ["workshop", "Bu sene beşik siparişi var, şükür.", "Orders for cradles this year, thank goodness.", "W tym roku zamawiają kołyski, nareszcie.", (c) => c.people > 980],
  ["workshop", "“Satılık” tabelası yetiştiremiyorum.", "I can't make “For sale” signs fast enough.", "Nie nadążam z tablicami „Sprzedam”.", (c) => c.trend < 0 && c.people < 820],
  ["workshop", "Tır park etti, güneş battı sandık.", "A lorry parked and we thought the sun had set.", "Zaparkował tir, a my myśleliśmy, że to zachód słońca.", (c) => c.signed("logistics")],
  ["factory", "Bacada leylek var, içeride kimse yok.", "A stork on the chimney, nobody inside.", "Na kominie bocian, w środku nikogo.", (c) => !c.open("factory") && c.storks],
  ["factory", "Baca kaç yıldır tütmüyor, saymayı bıraktık.", "We've stopped counting the years that chimney has been cold.", "Przestaliśmy liczyć, od ilu lat ten komin nie dymi.", (c) => !c.open("factory")],
  ["factory", "Vardiya düdüğü çaldı, kahve boşaldı.", "The shift whistle blew and the coffeehouse emptied.", "Zawyła syrena i kawiarnia opustoszała.", (c) => c.open("factory")],
  ["factory", "Ortağın payı bacadan uzun.", "The partner's share is longer than the chimney.", "Udział wspólnika jest dłuższy niż komin.", (c) => c.signed("factory")],
  ["hotel", "Otelde tek misafir var, o da müfettiş.", "The hotel has one guest, and he's an inspector.", "W hotelu jeden gość, i to inspektor.", (c) => c.open("hotel") && c.m.tourism < 40],
  ["hotel", "Oda kalmadı, çatıyı sordular.", "No rooms left. They asked about the roof.", "Nie ma wolnych pokoi. Pytali o dach.", (c) => c.open("hotel") && c.m.tourism >= 58],
  ["hotel", "Havuz doldu, çeşme kurudu.", "The pool is full. The fountain is dry.", "Basen pełny, studnia sucha.", (c) => c.signed("hotel")],
  ["heritage", "Benden yaşlı ama benden dik duruyor.", "Older than me, and standing straighter.", "Starszy ode mnie, a stoi prościej."],
  // the six literary neighbours: heard only once they have come, and according to what was decided
  ...LIT_VOICES,
];
/** Storks come in March and leave at the end of August. */
export const storksHere = (month) => ["spring", "summer"].includes(seasonOf(month));

function around(s) {
  const at = (id) => s.buildings.find((b) => b.id === id);
  return {
    m: s.metrics,
    people: s.cohorts.reduce((sum, c) => sum + c.count, 0),
    trend: s.report?.migration ?? 0,
    season: seasonOf(s.month),
    wet: isWet(s.month),
    storks: storksHere(s.month),
    budget: s.budget,
    debt: s.debt,
    full: (s.capacityUsed || 0) >= (s.capacityMax || 10),
    open: (id) => at(id).open,
    state: (id) => at(id).condition,
    signed: (id) => s.investors.some((o) => o.id === id && o.status === "accepted"),
    /** What was answered in a story: true or the way taken, "declined", or nothing yet. */
    arc: (id) => s.flags?.townArcs?.[id],
  };
}
/** What one literary neighbour's own story makes people say this month: [Turkish, English, Polish], or nothing yet. */
export function wordOf(s, who) {
  const c = around(s),
    mine = (id) => id === `lit-${who}` || id.startsWith(`lit-${who}-`),
    fits = LIT_VOICES.filter((v) => v[4]({ ...c, arc: (id) => (mine(id) ? c.arc(id) : undefined) }));
  return fits.length ? fits[s.month % fits.length].slice(1, 4) : null;
}
/** The next word: { index, at, row }. "heard" keeps the last ones from coming back too soon. */
export function nextVoice(s, { heard = [], busy = [], random = Math.random } = {}) {
  const c = around(s),
    fits = VOICES.flatMap(([at, , , , when], index) => (!busy.includes(at) && (!when || when(c)) ? [{ index, at, weight: when ? 3 : 1 }] : [])),
    fresh = fits.filter((v) => !heard.includes(v.index)),
    pool = fresh.length ? fresh : fits;
  let roll = random() * pool.reduce((sum, v) => sum + v.weight, 0);
  for (const v of pool) if ((roll -= v.weight) <= 0) return { index: v.index, at: v.at, row: VOICES[v.index].slice(1, 4) };
  return null;
}
