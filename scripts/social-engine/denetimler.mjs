// Every check the browser job runs, in the order one machine would take them, and how long each took there. bot.mjs plays them; SE_PART=2/5 plays the
// third fifth, so that five machines share what took one of them more than an hour. scripts/social-engine-parts.test.mjs sees to it that the parts
// together are this whole list, that nothing on it was lost, and that a new check cannot be written and forgotten.
import { phoneChecks } from "./phone.mjs";
import { eyesOnly } from "./eyes.mjs";
import { momentChecks } from "./moments.mjs";
import { roadChecks } from "./road.mjs";
import { flatChecks } from "./flat.mjs";
import { careerChecks } from "./career.mjs";
import { schoolChecks } from "./school.mjs";
import { estateChecks } from "./estate.mjs";
import { familyChecks } from "./family.mjs";
import { kidChecks } from "./kids.mjs";
import { yearChecks } from "./years.mjs";
import { duesChecks } from "./dues.mjs";
import { billChecks } from "./bills.mjs";
import { dayChecks } from "./days.mjs";
import { chaseChecks } from "./chase.mjs";
import { caperChecks } from "./caper.mjs";
import { wardChecks } from "./ward.mjs";
import { nizamChecks } from "./nizam.mjs";
import { habitChecks } from "./habit.mjs";
import { fateChecks } from "./fate.mjs";
import { taniChecks } from "./tani.mjs";
import { fameChecks } from "./fame.mjs";
import { damaChecks } from "./dama.mjs";
import { quarterChecks } from "./quarter.mjs";
import { binaChecks } from "./bina.mjs";
import { kartChecks } from "./kart.mjs";
import { kopekChecks } from "./kopek.mjs";
import { meclisChecks } from "./meclis.mjs";
import { sokakChecks } from "./sokak.mjs";
import { halChecks } from "./hal.mjs";
import { aksamChecks } from "./aksam.mjs";
import { disChecks } from "./dis.mjs";
import { yolChecks } from "./yol.mjs";
import { donemChecks } from "./donem.mjs";
import { cakisChecks, edebChecks } from "./edebiyat.mjs";
import { vefaChecks } from "./vefa.mjs";
import { zanaatChecks } from "./zanaat.mjs";
import { heirChecks } from "./heir.mjs";
import { shopChecks } from "./shop.mjs";
import { crewChecks } from "./crew.mjs";
import { eldenChecks } from "./elden.mjs";
import { shareChecks } from "./share.mjs";
import { slowChecks } from "./slow.mjs";
import { saveChecks } from "./saves.mjs";
import { timeChecks } from "./time.mjs";
import { interruptionChecks } from "./interruptions.mjs";
import { vatandasChecks } from "./evatandas.mjs";
import { semtlerChecks } from "./semtler.mjs";
import { tasinmaChecks } from "./tasinma.mjs";
import { kayipChecks } from "./kayip.mjs";
import { uzakChecks } from "./uzak.mjs";
import { karakolChecks } from "./karakol.mjs";
import { subeChecks } from "./sube.mjs";
import { worstMust } from "./worst.mjs";
import { dokunmaChecks, eskiGorunumChecks, eskiKayitChecks, hikayeChecks, masaustuChecks, oturumChecks } from "./oturum.mjs";

/** id, how many seconds it takes on one of GitHub's machines (measured; bot.mjs prints them after every run), what plays it. The seconds only share the
 *  work out evenly: a wrong one makes a part late, never leaves a check out. */
export const DENETIMLER = [
  // three desktop widths
  ["masaustu", 60, masaustuChecks],
  // one long session with real keys
  ["oturum", 60, oturumChecks],
  // a phone without a keyboard
  ["dokunma", 60, dokunmaChecks],
  ["slow", 60, slowChecks],
  ["phone", 60, phoneChecks],
  ["firstDay", 60, eyesOnly],
  ["moments", 60, momentChecks],
  ["road", 60, roadChecks],
  // a flat made into a home, and the clothes one goes about in
  ["flat", 60, flatChecks],
  // people of one's own, corners to hold, and what is being said
  ["crew", 60, crewChecks],
  // the second-hand trade, from the advertisement to the money
  ["elden", 60, eldenChecks],
  // a wage: the interview, a day in every post, whatever comes up, and the way out
  ["career", 60, careerChecks],
  // the classroom and the barracks (school.mjs)
  ["school", 60, schoolChecks],
  ["shop", 60, shopChecks],
  ["estate", 60, estateChecks],
  // one's own people: the telephone of a Sunday, days under one roof, and a wedding (family.mjs)
  ["family", 60, familyChecks],
  // children: the bed, a flat full of them, the swings, two houses and a suitcase in the hall (kids.mjs)
  ["kids", 60, kidChecks],
  // the body over the years, the three floors of Köşe Han, and a year at a time (years.mjs)
  ["years", 60, yearChecks],
  // the neighbours' own years, the end of a long life and whoever has the keys after it (heir.mjs)
  ["heir", 60, heirChecks],
  // what a lira is worth: the paper in January, a rent when its year is up, and every page in the dearest of the years (dues.mjs)
  ["dues", 60, duesChecks],
  ["bills", 60, billChecks],
  ["days", 60, dayChecks],
  // somebody in uniform behind one; the workshop, three doors on the hill, a night on the quay (chase.mjs)
  ["chase", 60, chaseChecks],
  // a job from the kitchen table to the bag on the shoulder, a till in daylight, whoever saw it (caper.mjs)
  ["caper", 60, caperChecks],
  // the days inside, a biscuit tin, two who lend, and crates on a Thursday night (ward.mjs)
  ["ward", 60, wardChecks],
  // how a life may end, what is on the wrist, twelve names on the ground and a closed envelope (fate.mjs)
  ["fate", 60, fateChecks],
  // a scarf, the boxes over the doors and the ways out of a file; a door behind which somebody waits (tani.mjs)
  ["tani", 60, taniChecks],
  // a name and what comes with it: whoever knocks, four chairs, a table, and somebody who comes along (nizam.mjs)
  ["nizam", 60, nizamChecks],
  // what has a hold on one: thirteen evenings, a voice, a desk, a ward, a ring of chairs (habit.mjs)
  ["habit", 60, habitChecks],
  // who looks, what one knows, a match, the paper, and what comes back after months (fame.mjs)
  ["fame", 60, fameChecks],
  // a yellow car and a moped by the minute (dama.mjs)
  ["dama", 60, damaChecks],
  // a cat, six rooms, a seal, a shelf, an evening at home, three chairs on a pavement (quarter.mjs)
  ["quarter", 60, quarterChecks],
  // a word across the pavement and everybody running (sokak.mjs); three dogs and one that comes home (kopek.mjs)
  ["sokak", 60, sokakChecks],
  ["kopek", 60, kopekChecks],
  // Saturdays, a council and what it builds, a pavement (meclis.mjs); a building and a jar (bina.mjs); a card, a parcel, a game (kart.mjs)
  ["meclis", 60, meclisChecks],
  ["bina", 60, binaChecks],
  ["kart", 60, kartChecks],
  // what is felt, wanted and feared; a stove, a plug, a saz, an easel, four pots, six evenings; three small games with a finger and with keys (hal.mjs)
  ["hal", 60, halChecks],
  // a body and an evening: a cellar, a ring, ink, a poster, a library, a gift, a floor; four more small games (aksam.mjs)
  ["aksam", 60, aksamChecks],
  // a cellar, a hoop, a cup, a road, the water, the fair, the snow; seven more of the small games (dis.mjs)
  ["dis", 60, disChecks],
  // what happens by itself, small work, fourteen places to go to and a passport (yol.mjs)
  ["yol", 60, yolChecks],
  ["donem", 60, donemChecks],
  ["vefa", 60, vefaChecks],
  ["zanaat", 60, zanaatChecks],
  ["edeb", 60, edebChecks],
  ["cakis", 60, cakisChecks],
  // days set once and let go by, stopped, answered, and lived by hand again
  ["time", 60, timeChecks],
  // a life on a card and on a film, and a moment of the street: handed over
  ["share", 60, shareChecks],
  // the worst a browser can do to a life, and the worst a life can hold: too much of everything, nothing, one of each
  ["saves", 60, saveChecks],
  ["vatandas", 60, vatandasChecks],
  ["semtler", 60, semtlerChecks],
  ["tasinma", 60, tasinmaChecks],
  ["kayip", 60, kayipChecks],
  ["uzak", 60, uzakChecks],
  ["karakol", 60, karakolChecks],
  ["sube", 60, subeChecks],
  ["interruptions", 60, interruptionChecks],
  ["worst", 60, worstMust],
  // who once chose the old 3D view
  ["eskiGorunum", 60, eskiGorunumChecks],
  // stories, dice, a fight
  ["hikaye", 60, hikayeChecks],
  // a life from before the character update
  ["eskiKayit", 60, eskiKayitChecks],
];

/** What is played by hand before a release (tour.mjs) and not on every pull request: journeys, vehicles and the 371 places, looked at when they change.
 *  "semtChecks" and "worstChecks" are the insides of "semtler" and "worst". Anything else that ends in "Checks" has to stand on the list above. */
export const YALNIZ_TUR = [
  "acikhavaChecks", "akisChecks", "aracChecks", "yaziChecks", "bakimChecks", "bisikletChecks",
  "bogaziciChecks", "durakChecks", "frenChecks", "gecitChecks", "havalimaniChecks", "kazaChecks",
  "mekanChecks", "metrobusChecks", "misafirChecks", "ozelChecks", "taksiyolChecks", "yolcuChecks",
  "semtChecks", "worstChecks",
];

/** The list in so many parts of about the same length: the longest first, each to whoever has the least to do. The same list always falls the same way. */
export function bol(parcalar, liste = DENETIMLER) {
  if (!Number.isSafeInteger(parcalar) || parcalar < 1) throw new RangeError("a number of parts");
  const out = Array.from({ length: parcalar }, () => ({ sn: 0, ids: [] }));
  for (const [id, sn] of [...liste].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))) {
    const to = out.reduce((a, b) => (b.sn < a.sn ? b : a));
    to.ids.push(id);
    to.sn += sn;
  }
  return out;
}
/** Which of them this machine plays, in the order of the list: SE_PART=<part from nought>/<parts>, all of them without it. */
export function payim(part = process.env.SE_PART) {
  if (!part) return DENETIMLER;
  const [i, n] = part.split("/").map(Number);
  if (!(Number.isSafeInteger(i) && i >= 0 && i < n)) throw new RangeError(`SE_PART=${part}: the first of five is 0/5`);
  const mine = new Set(bol(n)[i].ids);
  return DENETIMLER.filter(([id]) => mine.has(id));
}
