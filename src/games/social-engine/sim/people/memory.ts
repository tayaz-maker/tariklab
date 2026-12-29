// What a neighbour remembers of the player. Not a number but a thing that happened: it was on such a day, it weighed so
// much, and it comes up again in a greeting, at a counter, and when a favour is asked.
import type { Mem, Npc, World } from "../../core/types.ts";
import { DAY, dayOf, minuteOf } from "../../core/time.ts";
import { hash } from "../../core/rng.ts";
import { EDEBIYAT } from "../../world/people.ts";

const KEEP = 7;
/** The twelve of world/people/edebiyat.ts keep five. */
const kept = (n: Npc): number => (EDEBIYAT.includes(n.id) && !n.gen ? 5 : KEEP);
/** Put something in somebody's memory. The same kind of thing again weighs a little more, and is as if it were new. */
export function remember(w: World, n: Npc, k: string, v: number): void {
  const m = minuteOf(w),
    list = (n.mem ??= []),
    old = list.find((q) => q.k === k);
  if (old) {
    old.m = m;
    old.v = Math.max(-10, Math.min(10, Math.sign(v) * Math.max(Math.abs(v), Math.abs(old.v) + 1)));
  } else list.push({ k, m, v });
  if (list.length > kept(n)) list.splice(list.indexOf([...list].sort((a, b) => Math.abs(a.v) - Math.abs(b.v) || a.m - b.m)[0]), 1);
}
export const rememberId = (w: World, id: string, k: string, v: number): void => {
  const n = w.npcs.find((q) => q.id === id);
  if (n) remember(w, n, k, v);
};
/** How long a thing is kept: small ones fade in a month, a great one is never quite forgotten. */
const alive = (q: Mem, m: number): boolean => m - q.m < (18 + Math.abs(q.v) * 14) * DAY;
/** What weighs most with them just now. */
export function recall(n: Npc, m: number): Mem | null {
  return (n.mem ?? []).filter((q) => alive(q, m)).sort((a, b) => Math.abs(b.v) - Math.abs(a.v) || b.m - a.m)[0] ?? null;
}
/** Everything taken together, −10 to 10: a grudge or a debt of thanks. */
export const heart = (n: Npc, m: number): number => Math.max(-10, Math.min(10, (n.mem ?? []).filter((q) => alive(q, m)).reduce((s, q) => s + q.v, 0)));

const when = (m: number, now: number): string => {
  const d = dayOf(now) - dayOf(m);
  return d <= 0 ? "bugün" : d === 1 ? "dün" : d < 7 ? "geçen gün" : d < 14 ? "geçen hafta" : d < 45 ? "geçen ay" : d < 330 ? "aylar önce" : "o zaman";
};
/** How it is said. `{when}` is how long ago. */
const SAY: Record<string, string[]> = {
  yardim: ["{when} elimden tuttun; unutmadım.", "{when} yaptığın iyiliği evde anlattım, herkes seni sordu.", "Bak {when} sen olmasan ne yapardım bilmiyorum."],
  borc: ["{when} verdiğin para tam zamanında yetişti.", "{when} borç istedim, soru sormadın. O sormayışını unutmam."],
  dilek: ["{when} benim için ettiğin lafı biliyorum. Hâlâ işe yarıyor.", "Hayatımda bir şey değişti; içinde senin de parmağın var."],
  misafir: ["{when} evinde içtiğim çayın tadı damağımda.", "{when} ne güzel ağırladın. Sıra bizde aslında."],
  tuttu: ["{when} o adamlar kapımdan senin yüzünden gitti. Senin sayende yani."],
  affetti: ["Beni affettin ya… Kimse böyle yapmaz. Yapmazdı."],
  aradigi: ["{when} bana getirdiğin şey var ya, her gün bakıyorum ona.", "Aradığımı sen buldun. Kaç dükkân gezmiştim ben onun için."],
  buldu: ["{when} benim olanı bana getirdin. Bunu kimse yapmaz; ben de yapmazdım belki."],
  kazik: ["{when} bana sattığın şey bozuktu. Biliyordun, bilmiyordun; bozuktu.", "Senden bir daha bir şey alırsam iki olsun."],
  sirt: ["Bana güvendin. Boşa çıkarmam."],
  baristirdi: ["{when} aramızı yaptın. Kaç yıllık yük kalktı sırtımdan."],
  caldi: ["{when} elin cebimdeydi. Şimdi de selam mı veriyorsun?", "Dur, cüzdanımı ön cebime alayım. {when} olanları unutmadım."],
  dovdu: ["{when} yüzüme vurdun. Hava değişince hâlâ sızlıyor.", "Yaklaşma. {when} yeterince yaklaştın."],
  gasp: ["{when} bana silah gösterdin. Ne istiyorsun?"],
  harac: ["{when} gelip para istedin. Buyur, dükkân senin zaten."],
  ekti: ["{when} seni bekledim. Çay soğudu, ben de.", "Bu sefer gelecek misin, yoksa yine {when} gibi mi?"],
  dedikodu: ["{when} arkamdan ne dediğini duydum. Yüzüme de söylesene."],
  carpti: ["{when} az kalsın beni eziyordun. Şu sokakta yavaş git."],
  odemedi: ["{when} aldığın parayı hâlâ bekliyorum. Beklemek de bir iş oldu."],
  dugun: ["{when} düğününde halayın sonundaydım. Dizim hâlâ hatırlıyor.", "Düğününün pilavını unutmadım. Evliliği sormuyorum, pilavı diyorum."],
  yalan: ["{when} bana doğru söylemedin. Ben de sana söylemiş olayım.", "Senden bir şey duyunca önce bir başkasına soruyorum artık."],
  hayir: ["{when} hayır dedin. Hayır da bir cevap; duyunca oturmak gerekiyor."],
  cagrilmadi: ["{when} düğün yapmışsın. Fotoğraflardan öğrendim, güzel çıkmışsın.", "Davetiyem postada kaybolmuştur. Bizim postada çok şey kaybolur."],
};
/** The same in half a line, for the player's own book. */
const SHORT: Record<string, string> = {
  yardim: "yardımını unutmadı", borc: "verdiğin borcu unutmadı", dilek: "sana minnettar", misafir: "evinde ağırlandı", tuttu: "kapısını sen tuttun", affetti: "affedildi", sirt: "ona güvendin", baristirdi: "barışmasını sana borçlu", aradigi: "aradığını sen buldun", buldu: "çalınanı geri getirdin", kazik: "sattığın bozuk çıktı",
  caldi: "cebindeki elini unutmadı", dovdu: "yumruğunu unutmadı", gasp: "senden korkuyor", harac: "senden para istenmesini unutmadı", ekti: "seni boşuna bekledi", dedikodu: "arkasından konuştuğunu biliyor", carpti: "ona çarptığını unutmadı", odemedi: "parasını bekliyor",
  dugun: "düğününde oynadı", cagrilmadi: "düğününe çağrılmadı",
  yalan: "ona yalan söylediğini biliyor", hayir: "hayır deyişini unutmadı",
};
export const memoryShort = (n: Npc, m: number): { text: string; good: boolean } | null => {
  const q = recall(n, m);
  return q && SHORT[q.k] ? { text: SHORT[q.k], good: q.v > 0 } : null;
};
export const KINDS = Object.keys(SAY);
/** A word about it, now and then: at most once in three days from any one neighbour. */
export function memoryLine(w: World, n: Npc): string | null {
  const m = minuteOf(w),
    q = recall(n, m);
  if (!q || Math.abs(q.v) < 3 || !SAY[q.k] || dayOf(m) === dayOf(q.m) || dayOf(m) % 3 !== n.id.length % 3) return null;
  const list = SAY[q.k],
    line = list[Math.floor(hash(dayOf(m), n.id.length, q.v + 20) * list.length)].replace("{when}", when(q.m, m));
  return line.replace(/^./, (c) => c.toLocaleUpperCase("tr"));
}

/** The five steps on which one stands with one of the twelve (world/people/edebiyat.ts), twenty apart. */
const KAT = ["yabancı", "tanıdık", "dost", "sırdaş", "yoldaş"];
/** Where the player stands with somebody, in a word; `n`: with whom, where that makes a difference. */
export const bondWord = (v: number, n?: Npc): string => (n && EDEBIYAT.includes(n.id) && !n.gen && v > -8 ? KAT[Math.min(4, Math.max(0, Math.floor(v / 20)))] : plainWord(v));
const plainWord = (v: number): string => (v >= 40 ? "dost" : v >= 20 ? "ahbap" : v >= 8 ? "tanıdık" : v > -8 ? "yeni tanıştınız" : v > -30 ? "aranız soğuk" : "küs");

/** The relationship on a contact card. The diary still compares friendship scores over time. */
export function relationship(w: World, n?: Npc): string {
  const { who, stage } = w.player.love;
  if (n && who === n.id && stage >= 2) return stage === 4 ? "eşin" : stage === 3 ? "nişanlın" : "sevgilin";
  return bondWord(n?.rel.player ?? 0, n);
}
