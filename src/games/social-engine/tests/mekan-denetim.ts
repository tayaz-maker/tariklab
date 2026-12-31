// What every door of every quarter is for, and where one eats there: read off the maps and the people themselves, so that nobody has to walk round 47 places
// to know it. karin.test.ts holds it to the rules; run by itself it writes the table of docs/social-engine/YEMEK_VE_MEKANLAR.md:
// `node --experimental-strip-types --no-warnings src/games/social-engine/tests/mekan-denetim.ts --yaz`.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { YURU, hm } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { gec } from "../sim/gecis.ts";
import { dukkanOf, isleri, meslekOf } from "../sim/street/meslek.ts";
import { yemekler, type Yemek } from "../sim/street/karin.ts";
import { groceryPrice } from "../sim/street/selvili.ts";
import { findPath } from "../sim/path.ts";
import type { Npc, World } from "../core/types.ts";
import { SEMTLER, semtOf, semtiGetir } from "../world/areas/index.ts";
import { BUILDINGS, FIRST, SERVICES, STROLL, SPOTS, isHere } from "../world/district.ts";
import { DUKKAN } from "../world/street/meslek.ts";
import { ITEMS } from "../world/people.ts";
import { ROOMS } from "../world/work/shops.ts";

/** What one can do behind a door: eat, buy groceries, buy, be served, live, work, look around; "" is a room that is good for nothing. */
export type Kapi = { id: string; ad: string; is: string; ne: string; yemek: boolean };
export type Rapor = { id: string; ad: string; w: World; kapilar: Kapi[]; yemek: Yemek[]; bakkal: string; /** Minutes on foot from the worst place of the two streets to the nearest warm plate by day, to the grocer, and to the window by night. */ uzak: { sicak: number; bakkal: number; gece: number } };

export const YERLER = SEMTLER.filter((s) => s.getir || s.id === FIRST).map((s) => s.id);
/** On foot, in minutes of the game. */
const dakika = (ax: number, ay: number, bx: number, by: number): number => {
  if (Math.floor(ax) === Math.floor(bx) && Math.floor(ay) === Math.floor(by)) return 0;
  const yol = findPath(ax, ay, bx, by);
  return yol.length ? yol.length / 2 / YURU : Infinity;
};
/** At its counter on a weekday at noon: the hours are asked of the timetable, not of whoever has just gone for a tea. */
const vardiya = (n: Npc, saat: number): boolean => {
  const { start, end } = n.job!;
  return ((n.job!.days >> 1) & 1) === 1 && (start < end ? saat >= start && saat < end : saat >= start || saat < end);
};
const SVC: Record<string, string> = { berber: "saç, sakal", terzi: "ölçü, temizleme", eczane: "ilaç", saglik: "muayene", sube: "kendi şuben", karakol: "ifade, ihbar", ibadet: "ibadet", atm: "para", emlak: "ev", giyim: "giysi", mobilya: "eşya", pasaj: "kitap, çanta", bufe: "gece yemeği" };

export async function denetle(id: string): Promise<Rapor> {
  await semtiGetir(id);
  const w = createWorld(3), kayit = SEMTLER.find((s) => s.id === id)!;
  if (id !== FIRST) gec(w, id, 0);
  const s = semtOf(id), semt = w.place ?? "", halk = w.npcs.filter((n) => (n.area ?? "") === semt && n.job), kapilar: Kapi[] = [];
  for (const b of BUILDINGS) {
    if (!b.venue || !b.door) continue;
    const ic = (x: number, y: number): boolean => x >= b.x0 && x < b.x1 && y >= b.y0 && y < b.y1,
      spots = Object.values(SPOTS).filter((q) => ic(q.x, q.y)),
      kim = halk.filter((n) => n.job!.spot && SPOTS[n.job!.spot] && ic(SPOTS[n.job!.spot].x, SPOTS[n.job!.spot].y)),
      mal = [...new Set(kim.flatMap((n) => n.job!.sells ?? []))], erzak = kim.some((n) => groceryPrice(n)),
      svc = [...new Set(SERVICES.filter((q) => isHere(q) && (ic(q.x, q.y) || (q.x >= b.x0 && q.x < b.x1 && Math.abs(q.y - b.door!.out[1] - 0.5) < 1.6))).map((q) => q.id))],
      mekan = (s?.mekanlar ?? []).filter((q) => q.yer === b.id), meslek = meslekOf(b.id), sahip = kim.some((n) => dukkanOf(n) === b.id),
      yemek = mal.some((i) => ITEMS[i].done === "ate") || mekan.some((q) => q.isler.some((e) => /(?:^| )t(?:1[4-9]|[2-9]\d)/.test(e.etki)));
    const ne = [
      ...(mal.length ? [mal.map((i) => ITEMS[i].label.toLocaleLowerCase("tr")).join(", ")] : []), ...(erzak ? ["haftalık erzak"] : []),
      ...(meslek && sahip ? [isleri(b.id).map((e) => e.ad.toLocaleLowerCase("tr")).join("; ")] : []),
      ...svc.filter((q) => SVC[q]).map((q) => SVC[q]), ...mekan.map((q) => q.isler.slice(0, 3).map((e) => e.ad.toLocaleLowerCase("tr")).join("; ")),
      ...(s?.mulk?.yer === b.id ? ["semtin özel mülkü"] : []), ...(b.gizli ? ["gizli yayın: bilmeyene çamaşırhane"] : []),
      ...(s?.isler ?? []).filter((q) => q.name === b.name).map(() => "burada işe girilir"),
    ];
    const ev = spots.some((q) => q.t === "bed"), kiralik = ROOMS.some((q) => q.id === b.id) || !!s?.plan.shopRooms?.[b.id];
    const is = mal.some((i) => ITEMS[i].done === "ate") || erzak ? "yemek" : meslek && sahip ? "dükkân" : svc.some((q) => SVC[q] && q !== "atm" && q !== "bufe") ? "hizmet" : mekan.length || s?.mulk?.yer === b.id || b.gizli ? "keyif" : ev ? "ev" : kiralik ? "kiralık" : kim.length && id === FIRST ? "dükkân" : "";
    kapilar.push({ id: b.id, ad: b.name, is, ne: ne.join(" · ") || (ev ? "yatak, ocak, dolap" : kiralik ? "boş dükkân: kiralar, kendi işini kurarsın" : kim.map((n) => n.job!.label).join(", ")), yemek });
  }
  // the worst place to stand: anywhere along the two streets
  const yemek = yemekler(w), yol = STROLL, enUzak = (l: [number, number][]): number => Math.max(...yol.map(([x, y]) => Math.min(...l.map(([a, b]) => dakika(x, y, a, b))))),
    ogle = halk.filter((n) => n.job!.spot && SPOTS[n.job!.spot] && vardiya(n, hm(13)) && n.job!.sells?.some((i) => ITEMS[i].done === "ate" && ITEMS[i].warm && ITEMS[i].hunger <= -30)),
    onunde = (n: Npc): [number, number] => {
      const q = SPOTS[n.job!.spot!], c = SPOTS[n.job!.spot!.replace(/^w\./, "c.").replace(/\d$/, "")];
      return c ? [c.x, c.y] : [q.x, q.y + 1];
    },
    bakkal = halk.filter((n) => groceryPrice(n) && n.job!.spot!.startsWith("w.bakkal")), pencere = SERVICES.find((q) => q.id === "bufe" && isHere(q))!;
  return {
    id, ad: kayit.ad, w, kapilar, yemek, bakkal: yemek.find((q) => q.id === "t:bakkal")?.saat ?? "",
    uzak: { sicak: enUzak(ogle.map(onunde)), bakkal: enUzak(bakkal.map(onunde)), gece: enUzak([[pencere.x, pencere.y]]) },
  };
}

const dk = (v: number): string => `${Math.round(v)} dk`;
export async function tablo(): Promise<string> {
  const l: Rapor[] = [];
  for (const id of YERLER) l.push(await denetle(id));
  const kapi = l.flatMap((q) => q.kapilar), say = (t: string): number => kapi.filter((k) => k.is === t).length;
  return `# Nerede yenir, hangi kapı ne işe yarar

Bu dosyayı elle değiştirme. Haritalardan ve komşuların işlerinden okunur:
\`node --experimental-strip-types --no-warnings src/games/social-engine/tests/mekan-denetim.ts --yaz\`.
\`tests/karin.test.ts\` aynı denetimi kural olarak tutar: işe yaramayan kapı, yemeksiz semt, uzak bakkal yazılamaz.

**Özet.** ${l.length} yer, girilen ${kapi.length} kapı: ${say("yemek")} yemek ve erzak, ${say("dükkân")} dükkân, ${say("hizmet")} hizmet, ${say("keyif")} keyif, ${say("ev")} ev, ${say("kiralık")} kiralık dükkân.
İşlevsiz kapı: **${say("")}**. Bu denetimin başında (31 Aralık 2026) 85 dükkânda müşteri yalnız konuşabiliyordu, bir oda bomboştu.

**Kural.** Her semtte en az bir sıcak yemek yeri, her gün açık bir bakkal, sabaha kadar açık bir pencere. İki caddenin en uzak ucundan yürüyerek kaç dakika tuttuğu tabloda.
Parası olmayan pencerede askıdan ekmek alır (Varşova'da ortak buzdolabı), günde bir kere.

| Yer | Sıcak yemek (öğlen) | Bakkal | Gece penceresi | Nerede yenir |
|---|---|---|---|---|
${l.map((q) => `| ${q.ad} | en çok ${dk(q.uzak.sicak)} | ${q.bakkal}, en çok ${dk(q.uzak.bakkal)} | 24 saat, en çok ${dk(q.uzak.gece)} | ${[...q.yemek].sort((a, b) => a.id.localeCompare(b.id)).map((y) => `${y.ad} (${y.saat})`).join("; ")} |`).join("\n")}

## Kapı kapı

${l.map((q) => `### ${q.ad}\n\n| Kapı | Ne | Orada ne yapılır | Yemek |\n|---|---|---|---|\n${q.kapilar.map((k) => `| ${k.ad} | ${k.is || "**işlevsiz**"} | ${k.ne} | ${k.yemek ? "var" : ""} |`).join("\n")}`).join("\n\n")}
`;
}
export const BELGE = fileURLToPath(new URL("../../../../docs/social-engine/YEMEK_VE_MEKANLAR.md", import.meta.url));
if (process.argv.includes("--yaz")) writeFileSync(BELGE, await tablo());
export { DUKKAN };
