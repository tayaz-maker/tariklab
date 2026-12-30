// The telephone: where the neighbourhood reaches the player wherever they are. Numbers are given by people who know the
// player well enough; whoever has the player's writes, asks, invites, borrows and warns. Work comes over it, money goes
// over it, and a promise made on it has to be kept: somebody will really be sitting there at seven. Nothing here is a
// network: every message is written by the neighbourhood's own rules.
import { burasi, evSemti, orali, semtiOf, ulkesi, uzaktasin } from "./yer.ts";
import { zl } from "../core/para.ts";
import { KURUM_PL } from "../world/family/pl.ts";
import { semtAdi, semtte } from "../world/areas/index.ts";
import type { BillKind, ConvoOpt, Gig, Meet, Msg, Npc, Phone, Player, Stop, World } from "../core/types.ts";
import { raiseRent, sueForRent } from "./money/estate.ts";
import { sayYes } from "./family/party.ts";
import { answerOrder } from "./work/orders.ts";
import { remember } from "./people/memory.ts";
import { rumour } from "./people/gossip.ts";
import { eldenAnswer } from "./money/trade.ts";
import { crewAnswer } from "./crime/crew.ts";
import { DAY, TPM, clockText, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { r2, tl } from "../core/money.ts";
import { hash, pick2, rint2, rnd2 } from "../core/rng.ts";
import { BUILDINGS, FIRST, SPOTS, areaName, buildingById, homeOfTier } from "../world/district.ts";
import { PEOPLE } from "../world/people.ts";
import { isWinter } from "../core/season.ts";
import { evdeKal, kapaliMi } from "../core/genelge.ts";
import { bump, inch, unwind } from "./stats.ts";
import { earn } from "./money/finance.ts";
import { hold } from "./body/vice.ts";
import { train, wageRate } from "./rpg.ts";
import { apply, engaged } from "./work/career.ts";
import { groupStudy } from "./work/school.ts";
import { office } from "./work/service.ts";
import { callOver, isRaining, moving, say, visible, visitHome } from "./people/npc.ts";
import { VISIT_AT, atHome, welcome } from "./family/house.ts";
import { LANDLORD, evSahibi, talkStart } from "./player.ts";
import { ablative, yerden, atTime, dative, genitive } from "../core/suffix.ts";
import { dueScene } from "./people/story.ts";
import { record } from "./crime/crime.ts";
import { exam, nameOf, rideOf } from "./street/wheels.ts";
import { askWhen, nameTime, promise, slots, stoodUp, whenWord, wordBroken, wordKept, wordOf } from "./time/agenda.ts";
import { able, spend } from "./money/purse.ts";
import { owedFor, payBill } from "./money/bills.ts";
import { payCard, takeCard } from "./money/card.ts";
import { stopBes } from "./money/nest.ts";
import { showpiece } from "./street/garage.ts";
import { lineAnswer } from "./crime/witness.ts";
import { gazeteBirak } from "./play/dis.ts";
import { desteGec } from "./work/ufak.ts";
import { sharkAnswer, taxAnswer } from "./crime/shade.ts";
import { tableAnswer } from "./crime/nizam.ts";
import { RIDE } from "../world/street/garage.ts";
import { allHere } from "../core/late.ts";
import { YAZAN } from "../world/people/ses.ts";
import { soz, sozAt } from "./people/ses.ts";
import { cayYeri, oranin } from "./people/yerel.ts";
import { saatAnswer } from "./body/saat.ts";
import { yerSoz } from "./people/edebiyat.ts";

export const PLAN = { price: 25, days: 30 };
/** Who writes besides the neighbours. */
export const OFFICES: Record<string, { name: string; pic: string }> = {
  gsm: { name: "Daram Cell", pic: "telefon" }, banka: { name: "Daramcık Bankası", pic: "atm" }, is: { name: "İş Kapısı", pic: "is" }, galeri: { name: "Yokuş Oto Galeri", pic: "arac" },
  kiralik: { name: "Rasim · Kiralık Scooter", pic: "arac" }, karakol: { name: "Polis Merkezi", pic: "polis" }, trafik: { name: "Trafik Cezaları", pic: "polis" }, usta: { name: "Selami Usta · Kaporta", pic: "arac" }, garaj: { name: "Han Garajları", pic: "kilit" }, munir: { name: "Emanetçi Münir", pic: "saat" }, sabri: { name: "Faizci Sabri", pic: "para" }, sandik: { name: "Köprü altı", pic: "kilit" }, keten: { name: "Keten Necmi", pic: "tayfa" }, bulut: { name: "Bulut Ferdi", pic: "tayfa" }, kurs: { name: "Selvili Sürücü Kursu", pic: "arac" }, alici: { name: "0532 ··· 41 17", pic: "kisi" },
  gazete: { name: "Daramcık Postası", pic: "haber" }, havayolu: { name: "Havayolu", pic: "arac" }, konsolos: { name: "Konsolosluk", pic: "defter" }, kulup: { name: "Kaybolanlar Kulübü", pic: "defter" }, dergi: { name: "Kenar Dergisi", pic: "defter" }, okul: { name: "Öğrenci İşleri", pic: "defter" }, not: { name: "Kendine not", pic: "defter" }, balkon: { name: "Balkon", pic: "cicek" }, saglik: { name: "Köşe Han", pic: "saglik" }, sube: { name: "Askerlik Şubesi", pic: "haber" },
  gizli: { name: "Gizli numara", pic: "gece" }, cekilis: { name: "TEBRiKLER!!!", pic: "para" }, muhtar: { name: "Selvili Muhtarlığı", pic: "haber" }, mobilya: { name: "Tepe Mobilya", pic: "koltuk" }, nakliye: { name: "Satılmış Usta (nakliye)", pic: "koltuk" }, isyeri: { name: "İş yeri", pic: "is" },
  mudur: { name: "Mülk müdürün", pic: "anahtar" }, mulk: { name: "Mülkünden haber", pic: "anahtar" }, oranin: { name: "Oranın ustası", pic: "is" }, toptan: { name: "Toptancı", pic: "haber" }, sgk: { name: "Sosyal Güvenlik", pic: "haber" }, saadet: { name: "Müşavir Saadet", pic: "defter" }, nevzat: { name: "Emlakçı Nevzat", pic: "hayat" }, kiraci: { name: "Kiracın", pic: "anahtar" }, memleket: { name: "Memleket", pic: "aile" },
  saat: { name: "Kolundaki saat", pic: "kolsaati" }, selim: { name: "Av. Selim Bey", pic: "defter" }, anne: { name: "Bir anne", pic: "aile" }, kosehan: { name: "Köşe Han Sağlık", pic: "saglik" }, elektrik: { name: "Daram Elektrik", pic: "enerji" }, suidare: { name: "Daram Su", pic: "yagmur" }, net: { name: "Daram Net", pic: "bulut" }, uyelik: { name: "Üyeliklerin", pic: "film" }, birikim: { name: "Bireysel Emeklilik", pic: "yildiz" },
  aile: { name: "Aile", pic: "aile" }, eczane: { name: "Derman Eczanesi", pic: "saglik" }, arac: { name: "Kareli Moped", pic: "arac" }, acente: { name: "Rüzgâr Turizm", pic: "bavul" }, papatya: { name: "Papatya · Çiçekçi", pic: "cicek" },
};
const KEEP = 60;

export const emptyPhone = (start = 0): Phone => ({ plan: start + PLAN.days * DAY, who: [LANDLORD], msgs: [], next: 1, rang: {}, seen: {}, call: null, offers: [], gig: null, stars: [], meets: [], ious: [], told: {}, f: {} });

const who = (w: World, id: string): Npc | undefined => w.npcs.find((n) => n.id === id);
/** Whoever a message is from, as the telephone shows them. */
/** An office by its name: whoever was born in Poland and lives there has others to deal with. */
export const kurumPl = (w: World): boolean => w.player.ucus?.yurt === "pl" && ulkesi(evSemti(w)) === "pl";
export const sender = (w: World, id: string): string => (kurumPl(w) ? KURUM_PL[id] : undefined) ?? OFFICES[id]?.name ?? who(w, id)?.title ?? PEOPLE.find((p) => p.id === id)?.title ?? "Bilinmeyen";
function like(w: World, id: string, v: number): void {
  const n = who(w, id);
  if (n) n.rel.player = Math.max(-100, Math.min(100, (n.rel.player ?? 0) + v));
}
export const planOn = (w: World): boolean => w.player.phone.plan > minuteOf(w);

/** A message arrives. Returns its number. */
export function text(w: World, from: string, words: string, more: Partial<Msg> = {}): number {
  const ph = w.player.phone,
    id = ph.next++;
  ph.msgs.push({ id, from, m: minuteOf(w), text: words, kind: "bilgi", ...more });
  while (ph.msgs.length > KEEP) ph.msgs.splice(Math.max(0, ph.msgs.findIndex((q) => q.read)), 1);
  return id;
}
export const unread = (w: World): number => w.player.phone.msgs.filter((q) => !q.read).length;
/** Whether an answer is still wanted. */
export const open = (w: World, q: Msg): boolean => !!q.opts && !q.mine && (q.until ?? 1e12) > minuteOf(w);

// ---- numbers -------------------------------------------------------------------------------------------------
export const NUMBER_AT = 8;
export const hasNumber = (w: World, id: string): boolean => w.player.phone.who.includes(id);
/** Offered in a conversation once the two are on nodding terms. */
export const numberOption = (w: World, n: Npc): ConvoOpt[] => (!hasNumber(w, n.id) && (n.rel.player ?? 0) >= NUMBER_AT ? [{ id: "numara", label: "Numaranı alayım mı?" }] : []);
export function takeNumber(w: World, n: Npc): string {
  if (!hasNumber(w, n.id)) w.player.phone.who.push(n.id);
  w.player.done.number = (w.player.done.number ?? 0) + 1;
  return n.age >= 62 ? "Gözlüğünü taktı, telefonu kol boyu uzağa tuttu. \"Yaz evladım: sıfır, beş, otuz iki… Sen beni çaldır, ben seni bulurum.\"" : n.age <= 28 ? "\"Çaldır, kaydedeyim. Adını ne yazayım, 'Yeni Komşu' mu?\"" : sozAt(w, minuteOf(w), n, ["\"Yaz: sıfır beş yüz…\" Sen yazdın, o çaldırdı. Artık telefonunda."], "NUMARA");
}

// ---- how people write ------------------------------------------------------------------------------------------------
export const voice = (n: Npc): "genc" | "orta" | "yasli" => (n.age <= 32 ? "genc" : n.age >= 58 ? "yasli" : "orta");
const HELLO: Record<string, [string, [string, string, number][]][]> = {
  genc: [
    ["naber", [["iyidir senden naber", "iyilik işte, takılıyoruz. bi ara görüşelim", 2], ["meşgulüm", "ok 👍", 0]]],
    ["bugün çarşıda seni gördüm, selam vermedin 🙄", [["Dalmışım, kusura bakma", "şaka şaka. ama bi çay borcun var", 3], ["Görmedim ki", "gördün gördün", 0]]],
    ["ya sence kedi sahibini mi seçer sahibi kediyi mi", [["Kedi seçer", "DOĞRU CEVAP. seni seviyorum be", 3], ["Bu saatte bunu mu düşünüyorsun", "başka ne düşüncem", 1]]],
  ],
  orta: [
    ["Selam, nasılsın? Epeydir laflayamadık.", [["İyiyim, sen nasılsın?", "Koşturuyoruz işte. Uğra bir ara.", 2], ["Yoğunum bu ara", "Kolay gelsin o zaman.", 0]]],
    ["Bizim sokakta su kesik mi, yoksa bana mı kastları var?", [["Bizde de kesik", "Hah, yalnız değilmişim. Sağ ol.", 2], ["Bizde akıyor", "Kastları varmış.", 1]]],
    ["Bugün pazardan bir domates aldım, eski domates gibi. Söyleyecek kimse bulamadım, sana yazdım.", [["Yarısını bana sakla", "Geç kaldın, tuzladım yedim bile.", 3], ["Afiyet olsun", "Sağ olasın.", 1]]],
  ],
  yasli: [
    ["EVLADIM BU HARFLER NİYE BÖYLE BÜYÜK ÇIKIYOR", [["Sol alttaki oka basın", "Oldu galiba. Allah razı olsun", 4], ["Böyle de okunuyor", "İYİ O ZAMAN KALSIN", 2]]],
    ["Hayırlı günler. Yanlışlıkla aradıysam kusura bakma, cebimde kendi kendine arıyor bu alet", [["Olur öyle, hâlini de sormuş oldun", "Sormuş olayım o zaman. Nasılsın?", 3], ["Aramadınız ki", "Aramamış mıyım? Neyse, iyi günler", 1]]],
    ["Yavrum dolmanın dibi tuttu ama üstü iyi. Gelirsen üstünden veririm", [["Dibini de yerim", "Sen insan evladısın", 4], ["Bugün gelemem", "Komşuya veririm, o seçmez", 0]]],
  ],
};
const FRIDAY = ["🌹 HAYIRLI CUMALAR 🌹 Dualarınız kabul olsun. BU MESAJI ON KİŞİYE GÖNDER", "🕊️ Cumanız mübarek olsun evladım 🕊️ (resimli mesaj açılamadı)", "Hayırlı cumalar. Torunum yazdı, ben söyledim"];
const INVITE: Record<string, string[]> = {
  genc: ["saat {t} gibi çay bahçesindeyim gelsene, sıkıldım", "{a} çay? sen ısmarlıyosun ama"],
  orta: ["{t} gibi çay ocağında olacağım. Gelirsen iki laf ederiz.", "Bugün {a} bir çay içelim mi? Anlatacaklarım var."],
  yasli: ["Evladım {a} çay ocağındayım. Yalnız içilmiyor bu meret. Gelirsen sevinirim", "Saat {t} çay. Geç kalma soğuyor"],
};
/** The same for another day. */
const INVITE_DAY: Record<string, string[]> = {
  genc: ["{w} çay bahçesi? şimdiden söylüyorum bahane yok", "{w} boş musun, bi oturalım"],
  orta: ["{W} çay ocağında olacağım. Gelirsen uzun uzun konuşuruz.", "{W} bir çay içelim mi? Şimdiden söyleyeyim dedim."],
  yasli: ["Evladım {w} çay içelim mi, takvime yazacağım", "{W} vaktin var mı yavrum? Bir çayımı iç"],
};
const MISSED: Record<string, string[]> = {
  genc: ["yarım saat ağaç oldum. sağ ol ya 🙃", "bi daha senle plan yapanın"],
  orta: ["Yarım saat bekledim. Bir haber verseydin bari.", "Gelmedin. Olur öyle… de, olmasa iyiydi."],
  yasli: ["Bekledim gelmedin. Başına bir iş gelmedi inşallah", "Çayın soğudu evladım. Ben de kalktım"],
};
const LATE: Record<string, string[]> = {
  genc: ["geç kaldım yoldayım, sakın gitme 🙏", "az kaldı az, yürüyorum"],
  orta: ["Biraz geciktim, yoldayım. Geliyorum.", "Yoldayım. On dakikaya oradayım, inşallah."],
  yasli: ["Evladım yoldayım, dizler ağır. Bekle beni", "Geciktim yavrum, geliyorum. Çay demlensin"],
};
const HERE: string[] = ["Geldin ya! Vallahi gelmezsin sanmıştım.", "Tam saatinde. Bu devirde söz tutan az.", "Otur otur, çayını söyledim bile."];
const say1 = (w: World, n: Npc, bank: Record<string, string[]>, key: string): string => soz(w, rnd2(w), bank[voice(n)], `${key}.${voice(n)}`, n);
/** Everything somebody of that age may write out of the blue. The first few keep their places: a message in an older save says which one it was. */
const yazar = (y: string): (typeof HELLO)[string] => [...HELLO[y], ...(allHere() ? YAZAN[y as "genc"] : [])];

// ---- answering ----------------------------------------------------------------------------------------------------------
/** Answer a message. Returns what came of it, in a line. */
/** What is answered to the bank and not to somebody: that goes without a plan. */
const APP = new Set(["paket", "fatura", "kart", "karthazir", "bes", "saat"]);
export function answer(w: World, id: number, optId: string): string {
  const p = w.player,
    ph = p.phone,
    q = ph.msgs.find((x) => x.id === id),
    m = minuteOf(w);
  if (!q || !open(w, q)) return "Bu mesajın süresi geçmiş.";
  const o = q.opts!.find((x) => x.id === optId);
  if (!o) return "";
  if (!planOn(w) && !APP.has(q.kind)) return "Paketin bitmiş; mesaj gitmedi. Bankam'dan yenileyebilirsin.";
  q.read = true;
  const n = who(w, q.from),
    close = (words = o.label): void => void (q.mine = words);
  if (q.kind === "selam") {
    close();
    const got = yazar(q.ref!.split(":")[0])[Number(q.ref!.split(":")[1])][1][Number(optId)];
    like(w, q.from, got[2]);
    if (got[2] > 0) bump(p, "sosyallik", 0.2);
    text(w, q.from, got[1], { read: true });
    return "";
  }
  if (q.kind === "masa") {
    close();
    return tableAnswer(w, q, optId);
  }
  if (q.kind === "hat" || q.kind === "faizci" || q.kind === "vergi") {
    close();
    return q.kind === "hat" ? lineAnswer(w, q, optId) : q.kind === "vergi" ? taxAnswer(w, optId) : sharkAnswer(w, optId);
  }
  if (q.kind === "saat") {
    close();
    return saatAnswer(w, optId);
  }
  if (q.kind === "cuma") {
    close();
    like(w, q.from, optId === "gul" ? 3 : 0);
    return "";
  }
  if (q.kind === "yaris") {
    close();
    const said = optId === "tarz" ? sayYes(w) : "";
    if (said) text(w, q.from, said, { read: true });
    return "";
  }
  if (q.kind === "davet") {
    close();
    if (optId === "gel") {
      const home = !!q.ref?.includes("ev");
      if (n) promise(w, n, q.n!, home, Number(/\d+/.exec(q.ref ?? "")?.[0] ?? 0));
      like(w, q.from, 1);
      text(w, q.from, home && !(n && voice(n) === "genc") ? "Güzel. Kapıyı açık bırak." : soz(w, rnd2(w), [n && voice(n) === "genc" ? "süper, görüşürüz" : "Güzel. Orada görüşürüz."], n && voice(n) !== "orta" ? `OLUR.${voice(n)}` : "OLUR", n), { read: true });
      return `Sözleştiniz: ${whenWord(w, q.n!)}, ${home ? "senin evin" : oranin(w, "çay ocağı")}.`;
    }
    if (optId === "karsi" && n) {
      askWhen(w, n, q.n!, q.ref);
      return `${n.title} sana ne zaman uyacağını sordu.`;
    }
    text(w, q.from, n && voice(n) === "genc" ? "tm başka zaman" : "Peki, başka sefere.", { read: true });
    return "";
  }
  if (q.kind === "zaman") {
    close();
    return n && optId.startsWith("t:") ? nameTime(w, n, Number(optId.slice(2)), q.ref) : "";
  }
  if (q.kind === "borc") {
    if (optId === "ver") {
      if (!payAny(p, q.n!)) return `Hesabında ${tl(q.n!)} yok.`;
      close();
      ph.ious.push({ who: q.from, v: q.n!, due: m + rint2(w, 7, 14) * DAY });
      if (n) n.money += q.n!;
      like(w, q.from, 7);
      if (n) {
        remember(w, n, "borc", 5);
        rumour(w, "iyilik", "sen", `${dative(n.title)} para lazım olmuş; ${p.name} soru sormadan yollamış.`, 3, [n.id]);
      }
      bump(p, "itibar", 0.5);
      text(w, q.from, n && voice(n) === "genc" ? "kralsın 🙏 haftaya sende" : "Çok sağ ol. Unutmam bunu.", { read: true });
      return `${tl(q.n!)} gönderildi.`;
    }
    close();
    like(w, q.from, -1);
    return "";
  }
  if (q.kind === "kira" && optId === "ode") {
    const said = rentByPhone(w);
    if (!p.rent.owed) close("EFT yaptım, sağlıcakla.");
    return said;
  }
  if (q.kind === "paket" && optId === "yenile") {
    const said = renewPlan(w);
    if (planOn(w)) close("Paket yenilendi");
    return said;
  }
  if (q.kind === "sinav") {
    close("Sınava girdim");
    p.done.exam = (p.done.exam ?? 0) + 1;
    return exam(w);
  }
  if (q.kind === "alici") {
    const c = p.cars.find((x) => String(x.id) === q.ref);
    close();
    if (optId !== "sat") return "";
    if (!c || p.on === c.id || c.how !== "own") {
      text(w, q.from, "Araç yerinde değilmiş abi, boşuna geldim.", { read: true });
      return "Satacak araç ortada yok.";
    }
    p.cars = p.cars.filter((x) => x !== c);
    p.money = r2(p.money + q.n!);
    p.done.soldCar = (p.done.soldCar ?? 0) + 1;
    text(w, q.from, "Hayırlı olsun ikimize de. Torpidoda bir gözlük çıktı, sende kalsın mı?", { read: true });
    return `${nameOf(c)} el değiştirdi: ${tl(q.n!)} nakit.`;
  }
  if (q.kind === "tuzak") {
    close();
    if (optId === "sil") {
      train(w, "zihin", 1);
      return "";
    }
    // whoever has read a little sees the hook in the worm
    if (rnd2(w) < 0.25 + p.rpg.attr.zihin * 0.09) {
      train(w, "zihin", 4);
      return "Sayfa kart numaranı sordu, adresi \"daramck-banka.ru\". Kapattın. Ucuz atlattın.";
    }
    const lost = Math.min(150, Math.round(able(p) * 0.08));
    payAny(p, lost);
    bump(p, "moral", -4);
    text(w, "banka", `Hesabınızdan ${tl(lost)} çekilmiştir: "ODUL MERKEZI LTD". İşlem size ait değilse geçmiş olsun.`);
    return "Tebrikler, kazandığın tek şey bir ders oldu.";
  }
  if (q.kind === "ozlem") {
    close();
    if (optId === "soz" && n) {
      askWhen(w, n, m + 60);
      like(w, q.from, 2);
      return "Ne zaman uyacağını sordu.";
    }
    like(w, q.from, -5);
    bump(p, "moral", -2);
    return "Görüldü yazdı, cevap yazmadı.";
  }
  if (q.kind === "celp") {
    close();
    return office(w, optId);
  }
  if (q.kind === "calisma") {
    close();
    return groupStudy(w, q.from, optId === "gel");
  }
  if (q.kind === "siparis") {
    close();
    return answerOrder(w, q.ref!, optId);
  }
  if (q.kind === "fatura") {
    const said = payBill(w, q.ref as BillKind);
    if (!owedFor(w, q.ref as BillKind)) close("Ödendi");
    else q.read = true;
    return said;
  }
  if (q.kind === "kart") {
    const said = payCard(w, optId === "borc" ? "borc" : "asgari");
    if (!(p.fin.card?.min ?? 0)) close();
    return said;
  }
  if (q.kind === "karthazir") {
    close();
    return optId === "al" ? takeCard(w) : "";
  }
  if (q.kind === "bes") {
    close();
    return optId === "cik" ? stopBes(w) : "";
  }
  if (q.kind === "kirazam") {
    close();
    return optId === "tespit" ? sueForRent(w, q.ref!) : raiseRent(w, q.ref!, Number(optId));
  }
  if (q.kind === "isteklif") {
    close();
    if (optId !== "ver") return "";
    like(w, q.from, 1);
    return apply(w, q.ref!, q.from);
  }
  if (q.kind === "gece") {
    close();
    if (optId !== "al") return "";
    const g = ph.offers.find((x) => x.id === q.n);
    return g ? takeGig(w, g.id) : "İş gitmiş.";
  }
  if (q.kind === "elden") {
    close();
    return eldenAnswer(w, q, optId);
  }
  if (q.kind === "tayfa") {
    const said = crewAnswer(w, q, optId);
    // what could not be paid for stays open
    if (!/paran yok/.test(said)) close();
    return said;
  }
  close();
  return "";
}
const payAny = (p: Player, v: number, what = ""): boolean => spend(p, v, what) !== null;

// ---- the bank in one's pocket ------------------------------------------------------------------------------------------------
/** An EFT always pays one instalment. The amount to deposit and the amount still to earn are different. */
export function rentPlan(p: Player): { month: number; deposit: number; missing: number } {
  const month = Math.min(p.rent.owed, p.home.rent || p.rent.owed),
    deposit = Math.max(0, r2(month - p.fin.bank));
  return { month, deposit, missing: Math.max(0, r2(deposit - p.money)) };
}

function rentReminder(p: Player, day: number): string {
  const { month, deposit, missing } = rentPlan(p),
    line = ["Kira gecikti", "Kirayı unutma", "Kira hâlâ açık", "Kira yatmadı"][Math.floor(day / 3) % 4],
    bill = `${line}, borcun ${tl(p.rent.owed)}.`;
  if (p.fin.bank >= month) return `${bill} Bankam › Kirayı gönder ile ${tl(month)} yolla.`;
  if (p.money >= month) return `${bill} Elden ${tl(month)} de olur.`;
  if (missing) return `${bill} EFT için ${tl(missing)} eksik. Tamamlayınca ATM'den yatır.`;
  return `${bill} ATM'den ${tl(deposit)} yatır, Bankam'dan gönder.`;
}

export function rentByPhone(w: World): string {
  const p = w.player,
    owed = p.rent.owed;
  if (!owed) return "Kira borcun yok.";
  const { month, deposit, missing } = rentPlan(p);
  if (p.fin.bank < month) {
    if (missing && p.money >= month) return `Hesabın ekside. Ev sahibine elden ${tl(month)} ödeyebilirsin.`;
    const before = missing ? `EFT için ${tl(missing)} eksik. Tamamlayınca ` : "";
    return `${before}ATM'den ${tl(deposit)} yatırıp dene.`;
  }
  bump(p, "itibar", minuteOf(w) - p.rent.since <= 2 * DAY ? 2 : 0.5);
  p.fin.bank = r2(p.fin.bank - month);
  p.rent.owed = r2(p.rent.owed - month);
  p.rent.since = minuteOf(w);
  p.done.rent = (p.done.rent ?? 0) + 1;
  const n = who(w, evSahibi(w));
  if (n) n.money += month;
  like(w, evSahibi(w), 3);
  train(w, "irade", 5);
  text(w, evSahibi(w), "Kira hesabıma geçmiş evladım. Eline sağlık. Bu bankacılık işini torunum kurdu, ben bakamıyorum", { read: false, kind: "hos" });
  return `Kira gönderildi: ${tl(month)}.`;
}
export function renewPlan(w: World): string {
  const p = w.player;
  if (!payAny(p, PLAN.price, "telefon")) return `Paket ${tl(PLAN.price)}; hesabında ve cebinde o kadar yok.`;
  p.phone.plan = Math.max(p.phone.plan, minuteOf(w)) + PLAN.days * DAY;
  return `Paket ${dateText(p.phone.plan)} gününe kadar uzadı.`;
}
/** Settle what is owed to somebody, all of it. */
export function repay(w: World, id: string): string {
  const p = w.player,
    i = p.phone.ious.findIndex((x) => x.who === id && x.v < 0);
  if (i < 0) return "Ona borcun yok.";
  const v = -p.phone.ious[i].v;
  if (!payAny(p, v)) return `${tl(v)} gerekiyor.`;
  const late = minuteOf(w) > p.phone.ious[i].due;
  p.phone.ious.splice(i, 1);
  like(w, id, late ? 2 : 7);
  bump(p, "itibar", late ? 0.3 : 1.5);
  train(w, "irade", 4);
  text(w, id, late ? "Geldi para. Geç olsun temiz olsun." : "Aldım, sağ ol. Sözünün eriymişsin.", { read: false, kind: "hos" });
  return `${sender(w, id)} hesabına ${tl(v)} geçti.`;
}

// ---- ringing somebody -----------------------------------------------------------------------------------------------------------
/** What they are doing, as far as somebody on the telephone could tell. */
export function presence(w: World, id: string): string {
  const n = who(w, id);
  if (!n) return "numara kullanılmıyor";
  const a = n.act.type;
  if (a === "sleep") return "uyuyor";
  if (semtiOf(n) !== burasi(w)) return `${semtte(semtiOf(n))}`;
  if (n.hidden === "away") return "karşıda";
  if (a === "work" || a === "patrol" || a === "sweep" || a === "busk") return "işte";
  if (a === "nobet") return (allHere() && yerSoz(w, n)) || "köşede";
  if (a === "homeMeal" || a === "eat") return "yemekte";
  if (n.hidden && n.hidden !== "tramvay") return "evde";
  return "dışarıda";
}
function callOpts(w: World, n: Npc): ConvoOpt[] {
  const p = w.player,
    ph = p.phone,
    day = dayOf(minuteOf(w)),
    r = n.rel.player ?? 0,
    owe = ph.ious.find((x) => x.who === n.id && x.v < 0),
    out: ConvoOpt[] = [];
  if (ph.rang[`${n.id}:hal`] !== day) out.push({ id: "hal", label: "Nasılsın, ne var ne yok?" });
  out.push({ id: "nerede", label: "Neredesin?" });
  if (!ph.meets.some((x) => x.who === n.id)) {
    out.push({ id: "bulus", label: "Bir çay içelim mi?" }, { id: "gun", label: "Bir gün buluşalım; ne zaman uyar?" });
    if (r >= VISIT_AT && !ph.meets.some((x) => x.home)) out.push({ id: "misafir", label: "Bana gelsene." });
  }
  if (n.job?.kind === "vendor" && !ph.gig) out.push({ id: "is", label: "Yapılacak bir iş var mı?" });
  if (owe) out.push({ id: "ode", label: `Borcumu göndereyim · ${tl(-owe.v)}` });
  else if (r >= 30) out.push({ id: "borc", label: "Biraz borç versen?" });
  if (dueScene(w, n)) out.push({ id: "gel", label: "Konuşalım; yanına geliyorum." });
  out.push({ id: "kapat", label: "Kapat" });
  return out;
}
/** Ring somebody. The call stays open until it is hung up. */
export function ring(w: World, id: string): string {
  const p = w.player,
    ph = p.phone,
    n = who(w, id),
    m = minuteOf(w);
  if (!planOn(w)) return "Paketin bitmiş. \"Aradığınız kişiye ulaşamazsınız\" bile diyemiyor.";
  // the afternoon on which everybody rang everybody (sim/time/donem.ts)
  if ((p.donem?.f.hat ?? 0) > m) return "Hat yok. Bütün şehir aynı anda \"iyi misin\" diyor; kimse duyamıyor.";
  if (!n) return "Aradığınız numara kullanılmamaktadır.";
  if (n.act.type === "sleep") {
    like(w, id, -2);
    return `${n.title} uzun uzun açmadı. Sonunda bir homurtu: "Saat kaç?"`;
  }
  const busy = n.hidden === "away" ? 0.45 : presence(w, id) === "işte" ? 0.2 : 0.06;
  if (hash(m, id.length * 31 + id.charCodeAt(0), 7) < busy) return `${n.title} açmadı. Meşgul herhâlde.`;
  const hi = voice(n) === "genc" ? ["efendim kanka", "söyle", "naber ya"] : voice(n) === "yasli" ? ["Alo? ALO? Sesin geliyor evladım, söyle", "Buyur yavrum", "Alo, kimsin? Ha, sen misin!"] : ["Efendim?", "Alo, buyur", "Selam, hayrola?"];
  ph.call = { who: id, text: hi[Math.floor(hash(m, 3, id.length) * hi.length)], opts: callOpts(w, n), n: 0 };
  p.done.call = (p.done.call ?? 0) + 1;
  return "";
}
export function hangUp(w: World): void {
  w.player.phone.call = null;
}
export function callChoose(w: World, opt: string): string {
  const p = w.player,
    ph = p.phone,
    c = ph.call,
    m = minuteOf(w),
    tod = todOf(m),
    day = dayOf(m);
  if (!c || !c.opts.some((o) => o.id === opt)) return "";
  const n = who(w, c.who);
  if (!n || opt === "kapat") {
    hangUp(w);
    return "";
  }
  const y = voice(n);
  let words = "";
  if (opt === "gun") {
    // a day of the week, not the next half hour
    if ((n.rel.player ?? 0) < 12) words = "Bakarız, ararım ben seni.";
    else {
      c.text = y === "genc" ? "olur ya, sen gün söyle" : y === "yasli" ? "Ne iyi edersin evladım. Hangi gün?" : "Olur tabii. Sana hangi gün uyar?";
      c.n++;
      c.opts = [...slots(w, null, Math.max(m + 120, (day + 1) * DAY + hm(9)) - DAY, 4).map((at) => ({ id: `t:${at}`, label: whenWord(w, at).replace(/^./, (q) => q.toLocaleUpperCase("tr")) })), { id: "kapat", label: "Sonra konuşuruz" }];
      return "";
    }
  } else if (opt.startsWith("t:")) {
    const at = Number(opt.slice(2)),
      said = nameTime(w, n, at);
    words = said ? `Tamam, ${whenWord(w, at)}. ${y === "genc" ? "yazdım" : "Beklerim."}` : "O gün olmuyor galiba. Yazdım sana, bir bak.";
  } else if (opt === "hal") {
    ph.rang[`${n.id}:hal`] = day;
    like(w, n.id, 2);
    bump(p, "sosyallik", 0.3);
    unwind(p, day);
    words = { genc: "aynı ya, koşturmaca. aradığın iyi oldu, bugün kimseyle doğru düzgün konuşmadım", orta: "Ne olsun, yuvarlanıp gidiyoruz. Sesini duymak iyi geldi.", yasli: "Şükür, ağrılar sızılar… Sen arayınca unuttum onları da." }[y];
  } else if (opt === "nerede") {
    ph.seen[n.id] = m + 60;
    words = semtiOf(n) !== burasi(w) ? `${semtAdi(semtiOf(n))}, her zamanki yer. Asıl sen neredesin?` : n.hidden === "away" ? "Karşıdayım, akşam vapuruyla dönerim." : n.hidden && n.hidden !== "tramvay" ? buildingById(n.hidden) ? `${buildingById(n.hidden)!.name}. İçerideyim, gel istersen.` : "Evdeyim." : `${areaName(n.x, n.y)} taraflarındayım.${y === "genc" ? " konum attım" : ""}`;
  } else if (opt === "bulus" || opt === "misafir") {
    const at = Math.ceil((m + 45) / 30) * 30,
      t = todOf(at);
    if (t < hm(8) || t >= hm(22)) words = "Bu saatte mi? Yarın ara, bakarız.";
    else if (evdeKal(at)) words = "O saatte sokak yasak. Pencereden el sallarım, sen de salla.";
    else if (opt === "misafir" && kapaliMi(at)) words = "Genelge var ya, ev gezmesi olmaz. Kapına bir tabak bırakırım.";
    else if ((n.rel.player ?? 0) < 12) words = "Bugün zor. Başka zaman inşallah.";
    else if (n.job && n.job.kind !== "commute" && t >= n.job.start && t < n.job.end && n.job.kind !== "route") words = `İşteyim o saatte. ${clockText(dayOf(m) * DAY + n.job.end)} sonrası olur.`;
    else if (semtiOf(n) !== burasi(w)) words = semtiOf(n) === FIRST ? "Sen dönünce içeriz. Orada da çay vardır herhalde; bizimki kadar değildir." : "Oraya bugün gelemem; yolun düşerse buradayım.";
    else if (n.hidden === "away" || (n.flu ?? 0) > m || (n.hurt ?? 0) > m) words = "Bugün gelemem; halim yok dışarı çıkmaya.";
    else {
      const home = homeOfTier(p.home.tier),
        s = SPOTS[`${home}.misafir`];
      if (opt === "misafir") {
        ph.meets.push({ who: n.id, m: at, place: "Evin", x: s.x, y: s.y, st: "soz", home: true });
        words = `${atTime(clockText(at))} oradayım. ${y === "genc" ? "çay var di mi" : y === "yasli" ? "Eli boş gelmem, börek var." : "Bir şey lazım mı gelirken?"}`;
      } else {
        const shut = kapaliMi(at);
        ph.meets.push({ who: n.id, m: at, ...cayYeri(w), ...(shut && !w.place ? { place: "Karabatak'ın önü" } : {}), st: "soz" });
        words = shut ? `Ocak kapalı. ${atTime(clockText(at))} önünde, iki adım arayla. ${y === "genc" ? "termos bende" : "Termosu ben getiririm."}` : oranin(w, `Olur. ${atTime(clockText(at))} çay ocağında. ${y === "genc" ? "geç kalma" : "Beklerim."}`);
      }
    }
  } else if (opt === "is") {
    const g = ph.offers.length < 4 && tod >= hm(8) && tod < hm(19) ? makeGig(w, m, "paket", n.id) : null;
    if (g) {
      ph.offers.push(g);
      words = `Var aslında: ${g.what}. İş Kapısı'na yazdım, oradan al.`;
    } else words = "Şimdilik yok. Olursa ilk seni ararım.";
  } else if (opt === "borc") {
    // a word that is kept is worth something here too
    const v = Math.min(400, Math.floor((Math.min(n.money * 0.5, 40 + (n.rel.player ?? 0) * 4) * (1 + wordOf(p) * 0.4)) / 10) * 10);
    if (ph.ious.some((x) => x.v < 0)) words = "Birine daha borcun varmış diye duydum. Önce onu kapat.";
    else if (v < 30) words = "Olsa dükkân senin. Ben de sıkışığım bu ara.";
    else {
      n.money -= v;
      p.fin.bank = r2(p.fin.bank + v);
      ph.ious.push({ who: n.id, v: -v, due: m + 14 * DAY });
      like(w, n.id, -2);
      words = `${tl(v)} atıyorum hesabına. İki haftaya kapatırsın.`;
    }
  } else if (opt === "ode") words = repay(w, n.id).startsWith("₺") ? "Yetmiyor galiba. Neyse, acelesi yok." : "Aldım. Sözünün eriymişsin.";
  else if (opt === "gel") {
    // they wait where they are, if they are somewhere to be found
    ph.seen[n.id] = m + 90;
    if (n.hidden === null && !moving(n)) n.act.until = Math.max(n.act.until, m + 45);
    words = n.hidden === null ? `Gel, buradayım: ${areaName(n.x, n.y)}.` : "Birazdan çıkarım, dışarıda yakalarsın.";
  }
  c.text = words;
  c.n++;
  c.opts = callOpts(w, n);
  return "";
}

// ---- meeting ---------------------------------------------------------------------------------------------------------------------------
/** How long somebody waits at a table, or in the player's flat, before they get up and go. */
const PATIENCE = 35;
/** Minutes the way takes them on foot: whoever is at the other end of the district does not set out a quarter of an hour before. */
export const wayOf = (n: Npc, t: Meet): number => Math.ceil((Math.abs(n.x - t.x) + Math.abs(n.y - t.y)) / (n.speed * TPM));
function meetMinute(w: World, m: number): void {
  const ph = w.player.phone;
  for (const t of [...ph.meets]) {
    const n = who(w, t.who);
    if (!n) {
      ph.meets = ph.meets.filter((x) => x !== t);
      continue;
    }
    if (t.st === "soz" && m >= t.m - Math.max(14, wayOf(n, t) + 4)) {
      const indoors = isRaining(w, m) || isWinter(m) || todOf(m) >= hm(21, 30);
      // they set out in time; whoever cannot come says so
      if (n.hidden === "away" || (n.flu ?? 0) > m || (n.hurt ?? 0) > m || !(t.home ? visitHome(w, n, homeOfTier(w.player.home.tier), 75) : callOver(w, n, indoors ? "teaIn" : "teaOut", "tea", 60) || callOver(w, n, indoors ? "teaOut" : "teaIn", "tea", 60))) {
        if (m < t.m) continue;
        text(w, t.who, "Çıkamıyorum bugün, kusura bakma. Telafi ederiz.");
        ph.meets = ph.meets.filter((x) => x !== t);
        continue;
      }
      const s = n.goal?.spot ?? n.act.spot;
      if (s && SPOTS[s]) [t.x, t.y] = [SPOTS[s].x, SPOTS[s].y];
      t.st = "yolda";
    }
    if (t.st === "yolda") {
      const what = t.home ? "visit" : "tea";
      if (!moving(n) && n.act.type === what) {
        t.st = "bekliyor";
        t.at = m;
        n.act.until = Math.max(n.act.until, Math.max(t.m, m) + PATIENCE + 1);
      } else if (m >= t.m + 100 || (!moving(n) && !n.tram && n.goal?.type !== what)) {
        // something came between: it is they who did not come, and they say so
        ph.meets = ph.meets.filter((x) => x !== t);
        text(w, t.who, "Yetişemedim, kusura bakma. Telafi ederiz.");
        continue;
      } else if (!t.late && m >= t.m + 6) {
        t.late = true;
        text(w, t.who, say1(w, n, LATE, "LATE"), { kind: "hos" });
      }
    }
    // whoever comes to the flat and finds somebody in speaks first
    if (t.home && t.st === "bekliyor" && atHome(w) && !w.convo && !w.fight && !w.player.sleepUntil && !w.player.held && talkStart(w, n.id, true)) return;
    // the player is waited for from the moment they sit down, not while they are still on their own way
    if (t.st === "bekliyor" && m >= Math.max(t.m, t.at ?? t.m) + PATIENCE) {
      ph.meets = ph.meets.filter((x) => x !== t);
      like(w, t.who, -7);
      remember(w, n, "ekti", -4);
      bump(w.player, "itibar", -0.6);
      w.player.done.missed = (w.player.done.missed ?? 0) + 1;
      text(w, t.who, say1(w, n, MISSED, "MISSED"));
      wordBroken(w, n, true);
    }
  }
}
/** Somebody the player had agreed to meet has just been spoken to: the promise is kept. */
export function meetTalk(w: World, n: Npc): void {
  const p = w.player,
    ph = p.phone,
    t = ph.meets.find((x) => x.who === n.id && x.st !== "soz");
  if (!t || !w.convo) return;
  ph.meets = ph.meets.filter((x) => x !== t);
  like(w, n.id, 7);
  bump(p, "moral", 3);
  bump(p, "sosyallik", 0.8);
  inch(p, "itibar", 0.5, 60);
  unwind(p, dayOf(minuteOf(w)));
  train(w, "karizma", 4);
  p.done.kept = (p.done.kept ?? 0) + 1;
  wordKept(w);
  if (t.home) {
    w.convo.text = welcome(w, n);
    return;
  }
  w.convo.text = `"${soz(w, rnd2(w), HERE, "HERE", n)}" ${n.title} karşısındaki tabureyi ayağıyla itti.`;
}

// ---- work ----------------------------------------------------------------------------------------------------------------------------------
const PICKUP: [string, string, number, number][] = [
  ["eczane", "Derman Eczanesi", 8.5, 11.5], ["sahaf", "Sahaf Pasajı", 17.5, 10.2], ["lokanta", "Rıhtım Lokantası", 34.5, 9.6], ["bakkal", "Çarşı Bakkalı", 24.5, 9.6], ["firin", "Has Fırın", 87.5, 9.6], ["nalbur", "Değirmen Nalburiye", 70.5, 9.6], ["kahve", "Değirmen Kıraathanesi", 59.5, 10.2],
];
const LOADS: Record<string, string> = { eczane: "ilaç poşeti", sahaf: "ciltli kitaplar", lokanta: "sıcak yemek", bakkal: "bakkal siparişi", firin: "poğaça tepsisi", nalbur: "boya ve fırça", kahve: "okey takımı" };
const doorsOf = (): Stop[] => BUILDINGS.filter((b) => b.res && b.id !== "karakol").map((b) => ({ x: b.res![0] + 0.5, y: b.res![1] + 0.5, name: b.name }));
const gap = (a: Stop, b: Stop): number => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const mark = (p: Phone): number => (p.stars.length ? p.stars.reduce((s, v) => s + v, 0) / p.stars.length : 3.5);
export const starsOf = (w: World): number => mark(w.player.phone);
const half = (v: number): number => Math.round(v * 2) / 2;

const SHIFTS: { id: string; from: string; what: string; x: number; y: number; start: number; mins: number; pay: number; attr: "karizma" | "beden" | "zihin"; need: number; days?: number }[] = [
  { id: "garson1", from: "zeki", what: "Rıhtım Lokantası'nda öğle garsonluğu", x: 34.5, y: 9.6, start: hm(12), mins: 180, pay: 27, attr: "karizma", need: 0 },
  { id: "garson2", from: "zeki", what: "Rıhtım Lokantası'nda akşam garsonluğu", x: 34.5, y: 9.6, start: hm(18, 30), mins: 200, pay: 32, attr: "karizma", need: 0 },
  { id: "hal", from: "bayram", what: "Pazar yerinde kasa indirme", x: 92.5, y: 17.5, start: hm(6, 30), mins: 120, pay: 24, attr: "beden", need: 3, days: 2 },
  { id: "sayim", from: "hasan", what: "Nalburda sayım", x: 70.5, y: 9.6, start: hm(18), mins: 150, pay: 26, attr: "zihin", need: 4 },
  { id: "kulhan", from: "gulsum", what: "Çifte Hamam'da külhan nöbeti", x: 90.5, y: 9.6, start: hm(20), mins: 180, pay: 30, attr: "beden", need: 4 },
  { id: "firin", from: "kadir", what: "Has Fırın'da gece hamuru", x: 87.5, y: 9.6, start: hm(4), mins: 150, pay: 28, attr: "beden", need: 3 },
];

/** The street has only so much to be carried. The first four odd jobs of a day pay in full; whoever goes on asking is
 *  offered less, and in winter there is less of everything. */
const odd = (p: World["player"], day: number): number => (p.phone.f.oddDay === day ? p.phone.f.odd : 0);
export function oddDone(w: World, n = 1): void {
  const f = w.player.phone.f,
    day = dayOf(minuteOf(w));
  f.odd = odd(w.player, day) + n;
  f.oddDay = day;
}
export const glut = (w: World): number => ([1, 1, 1, 1, 0.8, 0.65][odd(w.player, dayOf(minuteOf(w)))] ?? 0.5) * (isWinter(minuteOf(w)) ? 0.88 : 1);
/** Put a job together. `kind` "paket" is within a walk, "kurye" wants wheels, "tasima" a car, "vardiya" is hours at one place, "gece" is not to be asked about. */
export function makeGig(w: World, m: number, kind: string, from = ""): Gig | null {
  const p = w.player,
    ph = p.phone,
    tod = todOf(m),
    rate = glut(w) * wageRate(p) * (0.82 + mark(ph) * 0.07) * (p.stats.itibar >= 40 ? 1.08 : 1),
    base = { id: ph.next++, at: 0, due: 0, need: "" as Gig["need"], until: m + rint2(w, 50, 110) };
  if (kind === "paket" || kind === "kurye") {
    const own = PICKUP.filter(([id]) => (who(w, from)?.home === id || !from) && !(id === "firin" && tod >= hm(13))),
      a = pick2(w, own.length ? own : PICKUP),
      s0: Stop = { x: a[2], y: a[3], name: a[1] },
      doors = doorsOf().filter((d) => gap(d, s0) > 8);
    const stops = [s0];
    for (let i = kind === "paket" ? 1 : rint2(w, 2, 3); i > 0; i--) {
      const last = stops[stops.length - 1],
        fit = doors.filter((d) => !stops.some((q) => gap(q, d) < 6) && (kind === "paket" ? gap(d, last) <= 48 : gap(d, last) >= 18));
      if (!fit.length) break;
      stops.push(pick2(w, fit));
    }
    if (stops.length < 2) return null;
    const far = stops.slice(1).reduce((s, q, i) => s + gap(q, stops[i]), 0);
    return kind === "paket"
      ? { ...base, kind, from: from || "is", what: `${LOADS[a[0]]} · ${a[1]} → ${stops[1].name}`, pay: half((4.5 + far * 0.12 + rint2(w, 0, 3)) * rate), stops, mins: Math.round(far / 2.1 + 34) }
      : { ...base, kind, from: "is", what: `${stops.length - 1} teslimat · ${LOADS[a[0]]}`, pay: half((7 + far * 0.075 + (stops.length - 1) * 2) * rate), need: "teker", stops, mins: Math.round(far / 4 + 24) };
  }
  if (kind === "tasima") {
    const doors = doorsOf().filter((d) => d.y < 10),
      a = pick2(w, doors),
      b = pick2(w, doors.filter((d) => gap(d, a) > 25));
    return { ...base, kind, from: "is", what: `${pick2(w, ["iki koltuk, bir yatak", "buzdolabı ve çamaşır makinesi", "öğrenci evi: on iki koli, bir gitar", "bir piyano. Evet, piyano"])} · ${a.name} → ${b.name}`, pay: half((38 + gap(a, b) * 0.16) * rate), need: "araba", stops: [a, b], mins: 150 };
  }
  if (kind === "vardiya") {
    const s = pick2(w, SHIFTS.filter((q) => p.rpg.attr[q.attr] >= q.need && (!q.days || q.days & (1 << dowOf(m + 720)))));
    if (!s) return null;
    let start = dayOf(m) * DAY + s.start;
    if (start < m + 40) start += DAY;
    if (start - m > 18 * 60) return null;
    return { ...base, kind, from: s.from, what: s.what, pay: half(s.pay * rate), stops: [{ x: s.x, y: s.y, name: s.what.split("'")[0] }], mins: s.mins, start, until: Math.min(start - 20, m + 240) };
  }
  if (kind === "gece") return { ...base, kind, from: "gizli", what: "bir paket. İçini sorma", pay: rint2(w, 14, 24) * 10, stops: [{ x: 15.5, y: 8.4, name: "Keten Sokak" }, { x: 117.5, y: 10.2, name: "Yokuş Han" }], mins: 130, until: m + 60 };
  return null;
}
/** Whether what the player has on hand is enough for a job. */
export function canDo(w: World, g: Gig): string | null {
  const p = w.player;
  if (p.phone.gig) return "elinde bir iş var";
  if (uzaktasin(w)) return "iş Daramcık'ta, sen değilsin";
  const other = g.kind === "vardiya" ? engaged(w, g.start!, g.start! + g.mins) : "";
  if (other) return `o saatte ${other}`;
  const cars = p.cars.filter((c) => !c.towed);
  if (g.need === "teker" && !cars.length) return "scooter, motor ya da araba gerek";
  if (g.need === "araba" && !cars.some((c) => c.k === "araba" || c.k === "panelvan")) return "araba ya da panelvan gerek";
  return null;
}
export function takeGig(w: World, id: number): string {
  const p = w.player,
    ph = p.phone,
    g = ph.offers.find((x) => x.id === id),
    m = minuteOf(w);
  if (!g || g.until < m) return "Bu iş kapılmış.";
  const why = canDo(w, g);
  if (why) return `Olmadı: ${why}.`;
  ph.offers = ph.offers.filter((x) => x !== g);
  g.due = g.kind === "vardiya" ? g.start! + 15 : m + g.mins;
  ph.gig = g;
  return g.kind === "vardiya" ? `Yazıldın: ${atTime(clockText(g.start!))} ${g.stops[0].name}. On beş dakikadan fazla gecikme.` : `İş sende. Önce ${g.stops[0].name}; ${g.mins} dakikan var.`;
}
export function quitGig(w: World): string {
  const ph = w.player.phone,
    g = ph.gig;
  if (!g) return "Elinde iş yok.";
  ph.gig = null;
  star(ph, 1);
  bump(w.player, "itibar", -1);
  if (who(w, g.from)) like(w, g.from, -4);
  return "İşi bıraktın. Müşteri \"peki\" yazdı; o \"peki\" iyi bir peki değildi.";
}
function star(ph: Phone, v: number): void {
  ph.stars.push(v);
  if (ph.stars.length > 12) ph.stars.shift();
}
/** Where the present job wants the player, if it does so now. */
export function gigStop(w: World): { x: number; y: number; name: string; label: string } | null {
  const g = w.player.phone.gig;
  if (!g) return null;
  const s = g.stops[g.at],
    label = g.kind === "vardiya" ? "Vardiyaya başla" : g.kind === "gazete" ? "Gazeteyi bırak" : g.at === 0 ? (g.kind === "tasima" ? "Eşyaları yükle" : "Paketi al") : g.kind === "tasima" ? "Eşyaları indir" : "Teslim et";
  return { ...s, label };
}
/** At the stop: take it up, or hand it over. */
export function gigDo(w: World): string {
  const p = w.player,
    ph = p.phone,
    g = ph.gig,
    m = minuteOf(w);
  if (!g) return "";
  const s = g.stops[g.at];
  if (Math.hypot(p.x - s.x, p.y - s.y) > 2.2) return `${s.name} burası değil.`;
  if (g.kind === "gazete") return gazeteBirak(w);
  if (g.kind === "vardiya") {
    if (m < g.start! - 25) return `Erken geldin; ${atTime(clockText(g.start!))} başlıyor.`;
    if (p.energy < 18) return "Ayakta zor duruyorsun; bu hâlde seni almazlar. Bir yerde soluklan.";
    hold(w, "vardiya", g.mins);
    return `${s.name}: önlüğü taktın.`;
  }
  if (g.kind === "tasima") {
    const car = p.cars.find((c) => (c.k === "araba" || c.k === "panelvan") && Math.hypot(c.x - s.x, c.y - s.y) < 9);
    if (!car) return "Arabayı kapıya yanaştır; bunlar sırtta gitmez.";
    if (p.energy < 14) return "Kolların kalkmıyor. Biraz soluklan.";
    p.energy = Math.max(0, p.energy - 12);
    train(w, "beden", 5);
  }
  if (g.need === "teker" && g.at > 0 && !p.cars.length) return "Teslimat tekerlekle sözleşilmişti.";
  g.at++;
  if (g.at < g.stops.length) return g.at === 1 ? `Aldın: ${g.what.split(" · ")[g.kind === "kurye" ? 1 : 0]}. Sırada ${g.stops[g.at].name}.` : `Teslim. Sırada ${g.stops[g.at].name}.`;
  return finish(w, g, m);
}
function finish(w: World, g: Gig, m: number): string {
  const p = w.player,
    ph = p.phone,
    left = g.due - m,
    v = g.kind === "vardiya" ? 5 : left > g.mins * 0.35 ? 5 : left > g.mins * 0.12 ? 4 : 3,
    tip = v === 5 && g.kind !== "gece" ? half(g.pay * 0.12) : 0;
  ph.gig = null;
  const got = earn(w, g.pay + tip);
  p.money = r2(p.money + got);
  p.done.gig = (p.done.gig ?? 0) + 1;
  if (g.kind === "gece") {
    p.law.racon = Math.min(100, p.law.racon + 2.5);
    p.law.heat = Math.min(100, p.law.heat + 3);
    bump(p, "maneviyat", -1);
    train(w, "sokak", 8);
    return `Kapı aralandı, el uzandı, para düştü: ${tl(got)}. Kimse "sağ ol" demedi.`;
  }
  oddDone(w, g.kind === "vardiya" ? 2 : 1); // on wheels one gets round more of them
  star(ph, v);
  inch(p, "itibar", 0.6, 60);
  inch(p, "taninirlik", 0.2, 60);
  train(w, g.kind === "kurye" ? "zihin" : "beden", 4);
  if (who(w, g.from)) like(w, g.from, 3);
  return `${"★".repeat(v)} ${tl(got)}${tip ? ` (${tl(tip)} bahşiş)` : ""}. ${sozAt(w, minuteOf(w), undefined, [v === 5 ? "Müşteri kapıda gülümsedi." : v === 4 ? "Zamanında." : "Ucu ucuna; müşteri saatine baktı."], v === 5 ? "YILDIZ5" : v === 4 ? "YILDIZ4" : "YILDIZ3")}`;
}
/** A shift is over: called when the hours have run out. */
export function shiftOver(w: World): string {
  const p = w.player,
    g = p.phone.gig,
    s = SHIFTS.find((q) => g?.what === q.what);
  if (!g) return "Vardiya bitti.";
  p.energy = Math.max(4, p.energy - 26 - (s?.attr === "beden" ? 8 : 0));
  if (/Lokanta|Fırın/.test(g.what)) p.hunger = Math.max(0, p.hunger - 45); // whoever works there eats there
  else p.hunger = Math.min(100, p.hunger + 12);
  if (s) train(w, s.attr, 9);
  return `Vardiya bitti. ${finish(w, g, minuteOf(w))}`;
}
/** What is being carried would interest a policeman: once a job, he looks up. */
function carrying(w: World): void {
  const p = w.player,
    g = p.phone.gig;
  if (!g || g.kind !== "gece" || g.at !== 1 || p.phone.f.looked === g.id || w.convo) return;
  const cop = w.npcs.find((n) => (n.job?.route === "devriye" || n.job?.route === "patrol") && visible(n) && Math.hypot(n.x - p.x, n.y - p.y) < 3.4);
  if (!cop) return;
  p.phone.f.looked = g.id;
  const ok = rnd2(w) < 0.3 + p.rpg.attr.maske * 0.08 + (rideOf(w) ? 0.1 : 0);
  train(w, "maske", ok ? 6 : 3);
  if (ok) {
    w.toast = { text: `🎲 Maske tuttu. ${cop.title} paketi değil, ayakkabılarını süzdü.`, tick: w.tick };
    return;
  }
  p.phone.gig = null;
  record(w, "kacak", 0.75, 18);
  w.toast = { text: `🎲 Maske tutmadı. ${cop.title} paketi açtırdı: bandrolsüz sigara, kutu kutu. Mala el kondu, adın tutanağa geçti.`, tick: w.tick };
}

// ---- once a minute -----------------------------------------------------------------------------------------------------------------------------
/** Friends whose numbers are in the telephone, awake and with nothing against the player. */
const pals = (w: World, least: number): Npc[] => w.npcs.filter((n) => hasNumber(w, n.id) && n.id !== LANDLORD && (n.rel.player ?? 0) >= least && n.act.type !== "sleep");

export function phoneMinute(w: World, m: number): void {
  const p = w.player,
    ph = p.phone,
    tod = todOf(m),
    day = dayOf(m);
  if (ph.call && (w.convo || w.fight || p.sleepUntil)) hangUp(w);
  meetMinute(w, m);
  // ---- a job under way ----
  const g = ph.gig;
  if (g?.kind === "gazete" && m > g.due && !p.held && !p.career.at) w.toast = { text: desteGec(w), tick: w.tick };
  else if (g && m > g.due && !p.held) {
    ph.gig = null;
    star(ph, 1);
    bump(p, "itibar", -1.5);
    if (who(w, g.from)) like(w, g.from, -6);
    text(w, OFFICES[g.from] ? g.from : who(w, g.from) ? g.from : "is", g.kind === "vardiya" ? "Gelmedin, yerine başkasını aldık." : g.kind === "gece" ? "Geç kaldın. Bir daha arama." : "Süre doldu, sipariş iptal. Puanına işlendi.");
  }
  carrying(w);
  if (p.held === "cezaevi" || p.held === "tutuklu" || p.held === "nezaret" || p.held === "hastane" || p.held === "asker" || p.held === "memleket" || p.held === "uzak") return;
  // ---- dates in the calendar ----
  if (m === ph.plan) text(w, "gsm", `Paketiniz bitti. ${tl(PLAN.price)} ile 30 gün konuş, yaz, mahalleden kopma.`, { kind: "paket", opts: [{ id: "yenile", label: `Yenile · ${tl(PLAN.price)}` }], until: m + 20 * DAY });
  if (tod === hm(18, 30) && p.home.rent && p.rent.due - m > DAY && p.rent.due - m <= DAY + 120) text(w, evSahibi(w), `Evladım yarın kira günü, hatırlatayım dedim. ${tl(p.home.rent)}. Elden de olur EFT de olur`);
  if (tod === hm(11) && p.rent.owed && m - p.rent.since > DAY && (day + 1) % 3 === 0) text(w, evSahibi(w), rentReminder(p, day), { kind: "kira", opts: [{ id: "ode", label: "EFT yap" }], until: m + 3 * DAY });
  if (tod === hm(10, 5) && p.fin.loan && p.fin.loan.nextDue - m > DAY && p.fin.loan.nextDue - m <= 2 * DAY) text(w, "banka", `Kredi taksitiniz ${tl(p.fin.loan.instalment)}, vadesi ${dateText(p.fin.loan.nextDue)}. Hesabınızda ${tl(p.fin.bank)} görünüyor.`);
  debts(w, m);
  if (!planOn(w)) return;
  // ---- work ----
  ph.offers = ph.offers.filter((x) => x.until > m);
  const buralarda = ulkesi(burasi(w)) === "tr"; // whoever is abroad is not asked to carry a parcel up a street of Daramcık
  if (buralarda && tod >= hm(8) && tod < hm(21, 30) && ph.offers.length < 4 && rnd2(w) < (odd(p, day) > 4 ? 0.005 : 0.0125)) offer(w, m);
  if (buralarda && tod === hm(22, 10) && p.law.racon >= 6 && !ph.gig && rnd2(w) < 0.16 + p.law.racon / 400) {
    const n = makeGig(w, m, "gece")!;
    ph.offers.push(n);
    text(w, "gizli", `Bir paket var. ${yerden(n.stops[0].name)} ${dative(n.stops[1].name)}. ${tl(n.pay)}. Soru yok.`, { kind: "gece", n: n.id, opts: [{ id: "al", label: "Tamam" }, { id: "yok", label: "Yanlış numara" }], until: m + 60 });
  }
  // ---- people ----
  if (tod >= hm(9, 30) && tod < hm(21) && tod % 10 === 0) chatter(w, m);
  if (dowOf(m) === 4 && tod === hm(11, 30)) for (const n of pals(w, 8).filter((x) => x.age >= 58).slice(0, 2)) text(w, n.id, pick2(w, FRIDAY), { kind: "cuma", opts: [{ id: "gul", label: "Size de 🌹" }, { id: "gor", label: "(görüldü)" }], until: m + 600 });
  // a story whose hour has come
  if (tod >= hm(10) && tod < hm(22) && tod % 20 === 5)
    for (const n of w.npcs) {
      const s = hasNumber(w, n.id) ? dueScene(w, n) : null;
      if (!s || ph.told[n.id] === s.id) continue;
      ph.told[n.id] = s.id;
      text(w, n.id, voice(n) === "genc" ? "müsait olunca bi uğra, konuşmamız lazım" : voice(n) === "yasli" ? "Evladım uğrarsan bir diyeceğim var. Telefonda olmaz" : "Müsait olunca bir uğra. Yüz yüze konuşalım.", { kind: "hikaye" });
      break;
    }
  if (tod === hm(15, 40) && rnd2(w) < 0.07) text(w, "cekilis", kurumPl(w) ? "SAYIN ABONEMiZ 1000 ZL HEDiYE CEKi KAZANDINIZ!!! 2 SAAT iCiNDE TIKLAYIN: bit.ly/wisla-nagroda" : "SAYIN ABONEMiZ 1000 TL HEDiYE CEKi KAZANDINIZ!!! 2 SAAT iCiNDE TIKLAYIN: bit.ly/daram-odul", { kind: "tuzak", opts: [{ id: "tikla", label: "Tıkla" }, { id: "sil", label: "Sil" }], until: m + 600 });
}
/** A new job on the board, of a kind the player could do or might like to. */
function offer(w: World, m: number): void {
  const p = w.player,
    wheels = p.cars.some((c) => !c.towed),
    van = p.cars.some((c) => !c.towed && !(c.k === "scooter" || c.k === "motor")),
    r = rnd2(w),
    kind = r < (wheels ? 0.2 : 0.46) ? "paket" : r < 0.66 ? "kurye" : r < 0.78 && van ? "tasima" : "vardiya",
    g = makeGig(w, m, kind);
  if (!g || p.phone.offers.some((x) => x.what === g.what)) return;
  p.phone.offers.push(g);
  p.phone.f.offered = m;
}
/** Now and then somebody writes. Closer friends write more, and nobody writes all day. */
function chatter(w: World, m: number): void {
  const p = w.player,
    ph = p.phone,
    list = pals(w, 6).filter((n) => (ph.rang[`${n.id}:yaz`] ?? -9) < dayOf(m) - 1 && !ph.meets.some((t) => t.who === n.id));
  if (!list.length || ph.msgs.filter((q) => q.opts && !q.mine && (q.until ?? 0) > m).length >= 3) return;
  if (rnd2(w) > 0.012 + Math.min(12, list.length) * 0.0022 + (allHere() && showpiece(p) ? 0.005 : 0)) return;
  const n = pick2(w, list),
    r = n.rel.player ?? 0,
    roll = rnd2(w),
    y = voice(n);
  ph.rang[`${n.id}:yaz`] = dayOf(m);
  if (p.law.heat >= 25 && r >= 22 && roll < 0.5) {
    const cop = w.npcs.find((q) => q.job?.route === "devriye" && visible(q));
    text(w, n.id, y === "genc" ? `kanka seni soruyolar. ${cop ? `${cop.title} şu an ${areaName(cop.x, cop.y)} tarafında` : "ortalıkta görünme"}` : `Haberin olsun, karakoldan seni sormuşlar.${cop ? ` ${cop.title} ${areaName(cop.x, cop.y)} civarında dolaşıyor.` : ""} Dikkat et.`);
    if (cop) ph.seen[cop.id] = m + 45;
    return;
  }
  if (r >= 12 && roll < 0.55 && !stoodUp(n, m) && (ph.f.invited ?? -9) < dayOf(m) - 1) {
    // for later today, or for a day of the week: whoever works all day thinks of an evening ahead
    const j = n.job,
      soon = Math.ceil((m + 70 + rint2(w, 0, 90)) / 30) * 30,
      t = todOf(soon),
      today = dayOf(soon) === dayOf(m) && t >= hm(10) && t <= hm(21, 30) && !(j && j.kind !== "commute" && t >= j.start - 30 && t < j.end) && !(j?.kind === "commute" && t < j.end + 40 && dowOf(m) < 5),
      at = today && rnd2(w) < 0.7 ? soon : (slots(w, n, (dayOf(m) + 1) * DAY + hm(9), 3)[rint2(w, 0, 2)] ?? (today ? soon : 0));
    if (at) {
      ph.f.invited = dayOf(m); // two invitations in a day would be one too many
      const day = dayOf(at) > dayOf(m),
        when_ = whenWord(w, at),
        words = !day && y === "genc" && allHere() && showpiece(p) && rnd2(w) < 0.6 ? pick2(w, RIDE).replace("{a}", atTime(clockText(at))) : day ? say1(w, n, INVITE_DAY, "INVITE_DAY").replace("{w}", when_).replace("{W}", when_.replace(/^./, (c) => c.toLocaleUpperCase("tr"))) : say1(w, n, INVITE, "INVITE").replace("{t}", clockText(at)).replace("{a}", atTime(clockText(at)));
      return void text(w, n.id, words, { kind: "davet", n: at, opts: [{ id: "gel", label: "Gelirim" }, { id: "karsi", label: "Başka zaman olsa?" }, { id: "yok", label: day ? "Bu hafta olmaz" : "Bugün olmaz" }], until: at - (day ? 120 : 20) });
    }
  }
  if (r >= 20 && roll >= 0.55 && roll < 0.7 && !ph.ious.some((x) => x.who === n.id) && p.money + p.fin.bank > 200 && (ph.f.asked ?? -9) < dayOf(m) - 4) {
    // so many of their own money, wherever one happens to read it
    const kendi = pick2(w, [40, 60, 80, 100, 150]), v = ulkesi(semtiOf(n)) === "pl" ? r2(zl(kendi, m)) : kendi, yaz = orali(w, semtiOf(n), v);
    ph.f.asked = dayOf(m);
    return void text(w, n.id, y === "genc" ? `kanka çok sıkıştım, ${yaz} atabilir misin? haftaya kesin` : y === "yasli" ? `Evladım söylemeye utanıyorum, maaş gecikti. ${yaz} versen haftaya elden veririm` : `Söylemesi ayıp, bir ${yaz} lazım. Haftaya elim bollaşır, öderim.`, { kind: "borc", n: v, opts: [{ id: "ver", label: `Gönder · ${yaz}` }, { id: "yok", label: "Ben de sıkışığım" }], until: m + 480 });
  }
  const bank = yazar(y),
    said = soz(w, rnd2(w), bank.map((q) => q[0]), [], n),
    i = bank.findIndex((q) => q[0] === said);
  text(w, n.id, bank[i][0], { kind: "selam", ref: `${y}:${i}`, opts: bank[i][1].map((o, k) => ({ id: String(k), label: o[0] })), until: m + 600 });
}
/** Loans falling due, either way. */
function debts(w: World, m: number): void {
  const p = w.player,
    ph = p.phone;
  if (todOf(m) !== hm(12, 15)) return;
  for (const x of [...ph.ious]) {
    if (m < x.due) continue;
    const n = who(w, x.who);
    if (!n) {
      ph.ious = ph.ious.filter((q) => q !== x);
      continue;
    }
    if (x.v > 0) {
      // most pay when they said they would; some need a second week; a few never do
      const late = m - x.due > 5 * DAY,
        good = 0.62 + (n.rel.player ?? 0) / 260;
      if (rnd2(w) < (late ? 0.35 : good)) {
        ph.ious = ph.ious.filter((q) => q !== x);
        p.fin.bank = r2(p.fin.bank + x.v);
        n.money = Math.max(0, n.money - x.v);
        text(w, n.id, voice(n) === "genc" ? "attım hesabına, sağ ol ya 🙏" : "Borcumu gönderdim. Allah razı olsun.", { kind: "hos" });
      } else if (late && m - x.due > 16 * DAY) {
        ph.ious = ph.ious.filter((q) => q !== x);
        like(w, n.id, -4);
        text(w, n.id, "O para işi… Unutsak mı biz onu?");
      } else if (!late) {
        x.due = m + 5 * DAY;
        text(w, n.id, voice(n) === "genc" ? "kanka bi hafta daha idare et nolur" : "Bir hafta daha müsaade etsen? Maaş gecikti.");
      }
    } else if (m - x.due < DAY) text(w, n.id, `Şu ${tl(-x.v)} vardı ya… Hatırlatayım dedim.`);
    else if (m - x.due > 4 * DAY && !ph.f[`gec:${n.id}`]) {
      ph.f[`gec:${n.id}`] = 1;
      like(w, n.id, -18);
      bump(p, "itibar", -2.5);
      say(w, m, `${n.title}, ${dative(p.name)} verdiği borcu geri alamamış; sorana anlatıyor.`);
      remember(w, n, "odemedi", -6);
      rumour(w, "borclu", "sen", `${p.name}, ${genitive(n.title)} parasını vermiyormuş.`, -5, [n.id]);
    }
  }
}

/** What the telephone wants the player to do, and where: for the goal card and the marks. */
export function phoneLead(w: World): { id: string; chapter: string; text: string; at: [number, number]; npc?: string } | null {
  const ph = w.player.phone,
    m = minuteOf(w),
    s = gigStop(w),
    g = ph.gig;
  if (g && s) {
    if (g.kind === "vardiya" && g.start! - m > 90) return null;
    return { id: "gig", chapter: g.kind === "vardiya" ? `Vardiya · ${clockText(g.start!)}` : `${tl(g.pay)} · ${Math.max(0, g.due - m)} dk`, text: `${s.label}: ${s.name}`, at: [s.x, s.y] };
  }
  const t = ph.meets.find((x) => x.m - m < 60);
  if (!t) return null;
  const n = who(w, t.who);
  if (t.home) return { id: "bulusma", chapter: `Misafir · ${clockText(t.m)}`, text: `Evde ol: ${n?.title ?? "biri"} ${t.st === "bekliyor" ? "geldi, seni bekliyor" : "geliyor"}`, at: [t.x, t.y] };
  return { id: "bulusma", chapter: `Söz · ${clockText(t.m)}`, text: `${n ? genitive(n.title) : "Birinin"} yanına git: ${t.place}`, at: [t.x, t.y], ...(n && t.st !== "soz" ? { npc: n.id } : {}) };
}

/** Every phone belongs to a life that has one: older lives are handed theirs. */
export function fitPhone(w: World): void {
  const p = w.player,
    m = minuteOf(w);
  if (p.phone) return;
  p.phone = emptyPhone(m);
  // whoever was already a friend gave their number long ago
  for (const n of w.npcs) if ((n.rel.player ?? 0) >= 20 && !p.phone.who.includes(n.id)) p.phone.who.push(n.id);
}
