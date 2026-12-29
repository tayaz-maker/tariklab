// What a quarter has to have before anybody may be sent there. It says everything that is wrong at once, so that whoever is writing one can go down
// the list: `node --experimental-strip-types --no-warnings src/games/social-engine/tests/semt-kurallari.ts <file> [district]`.
import { existsSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Semt } from "../world/areas/semt.ts";
import { FIRST, H, HERE, SERVICES, SPOTS, W, VENUES, isGround, isOpen, lay, roomAt, tileAt } from "../world/district.ts";
import { SEMTLER, ekle, kayitOf } from "../world/areas/index.ts";
import { FAITHS, PEOPLE } from "../world/people.ts";
import type { OzelMulk } from "../world/areas/mulk.ts";
import { HARFLER, ICKILI, TURLER, uygunMu, uygunluk } from "../world/areas/mekan.ts";
import { ilceOf } from "../world/turkiye.ts";
import { istasyonVar } from "../world/ulasim.ts";
import { MB } from "../world/metrobus.ts";
import { T, type Taslak, mapOf } from "../world/plan.ts";
import { createWorld } from "../sim/create.ts";
import { gec } from "../sim/gecis.ts";
import { findPath } from "../sim/path.ts";
import { YER } from "../sim/people/yerel.ts";
import { seritEngeli } from "../sim/street/akis.ts";
import { serviceView } from "../sim/services.ts";
import { CH, CW, paintRoom, signSpot } from "../render/buildings.ts";
import { TONES } from "../render/ground.ts";
import { write, wordWidth } from "../render/font.ts";
import { CLEAR, Pix, hex } from "../render/pix.ts";
import { resim, strokes } from "../render/resim.ts";
import { isThing } from "../render/things.ts";

/** At least so many of each. */
export const EN_AZ = { bina: 12, mekan: 4, komsu: 18, is: 3, kedi: 2, ev: 4, soz: 12, kapi: 1, bank: 4, lamba: 10 } as const;
/** What a real place has to have on top of that (docs/social-engine/SEMT_REHBERI.md, 4). The one for the tests is no place. */
export const GERCEK = { bina: 22, mekan: 6, komsu: 28, bosluk: 0.08, yapi: 5, resim: 8, taninan: 6, kaynak: 5, is: 3, hikaye: 3, soylenti: 10, sohbet: 6 } as const;
/** Istanbul is the largest of the three and the most is asked of it (the owner, 27 December 2026: "istanbul en detaylısı"). Karagümrük is a small
 *  quarter (his word as well). */
export const ISTANBUL = { bina: 28, mekan: 7, komsu: 42, bosluk: 0.06, yapi: 8, resim: 14, taninan: 9, kaynak: 8, is: 4, hikaye: 6, soylenti: 14, sohbet: 8 } as const;
const cita = (ilce: string, id: string): Record<keyof typeof ISTANBUL, number> => (ilceOf(ilce)?.il === "istanbul" && id !== "karagumruk" ? ISTANBUL : GERCEK);
/** What a quarter's file may take from elsewhere, and what never stands in one. */
const ICERI = /^(\.\.\/)+(core\/time|world\/(kisi|oda|areas\/semt|areas\/halk|areas\/hikaye|areas\/ortak\.yapilar|areas\/istanbul\/metrobus\.yapilar|areas\/mekan|areas\/mulk|plan)|kisi|oda|plan|semt|halk|hikaye|mekan|mulk|ortak\.yapilar|metrobus\.yapilar|evler\.yapilar)\.ts$|^\.\/[a-z-]+(\.yapilar|\.mekanlar|\.mulk|\.halk|\.hikayeler)?\.ts$/,
  DISARI = /\b(document|window|fetch|localStorage|Math\.random|Date\.now|new Date|Image|Audio|eval)\b|url\(|data:|\.(png|jpe?g|webp|gif|svg|mp3|ogg|wav|ttf|woff2?)\b/;
function gercekYer(s: Semt, file: string | undefined, no: (ok: unknown, text: string) => void, GERCEK: Record<keyof typeof ISTANBUL, number>, ada = false): void {
  const q = s.plan,
    r = q.look.resimler ?? {},
    big = Object.keys(r).filter((k) => Math.max(r[k].w, r[k].h) >= 90 && (Object.values(q.look.houses).some((h) => h.anit === k) || q.look.decor.some((d) => d.k === k) || q.props.some((p) => p[0] === k)));
  no(q.buildings.length >= GERCEK.bina, `gerçek yer: ${q.buildings.length} bina, en az ${GERCEK.bina}`);
  no(q.buildings.filter((b) => b.venue).length >= GERCEK.mekan, `gerçek yer: ${q.buildings.filter((b) => b.venue).length} girilen mekân, en az ${GERCEK.mekan}`);
  no(s.kisiler.length >= GERCEK.komsu, `gerçek yer: ${s.kisiler.length} komşu, en az ${GERCEK.komsu}`);
  // the whole width is lived in: both streets run from edge to edge (they go on past them), and hardly any bare ground lies between the houses
  const m = mapOf(q),
    seen = (x: number, y: number): boolean =>
      q.buildings.some((b) => x >= b.x0 && x < b.x1 && y >= b.y0 && y < b.y1) ||
      q.look.decor.some((d) => r[d.k] && x >= d.x - 0.5 && x <= d.x + r[d.k].w / CW + 0.5 && y <= d.y && y >= d.y - r[d.k].h / CH);
  let bare = 0;
  for (let y = 3; y < 24; y++) for (let x = 2; x < W - 2; x++) if (m.tiles[y * W + x] === T.SOLID && !seen(x, y)) bare++;
  no(bare / (21 * (W - 4)) <= GERCEK.bosluk, `gerçek yer: haritanın %${Math.round((bare / (21 * (W - 4))) * 100)}'i boş toprak, en çok %${GERCEK.bosluk * 100}; bina, park, avlu, meydan koy`);
  for (const y of [10, 22]) for (const x of [2, W - 3]) no(m.tiles[y * W + x] !== T.SOLID, `gerçek yer: ${y}. satırdaki cadde haritanın ${x < 9 ? "sol" : "sağ"} ucuna kadar gitmiyor`);
  no(big.length >= GERCEK.yapi, `gerçek yer: ${big.length} büyük yapı çizilmiş (eni ya da boyu 90 piksel ve üstü), en az ${GERCEK.yapi}`);
  no(Object.keys(r).length >= GERCEK.resim, `gerçek yer: ${Object.keys(r).length} kendi resmi var, en az ${GERCEK.resim}`);
  no((s.isler ?? []).length >= GERCEK.is, `isler: en az ${GERCEK.is}`);
  no((s.hikayeler ?? []).length >= GERCEK.hikaye, `hikayeler: en az ${GERCEK.hikaye}`);
  no((s.soylenti ?? []).length >= GERCEK.soylenti, `soylenti: en az ${GERCEK.soylenti}`);
  no((s.sohbet ?? []).length >= GERCEK.sohbet, `sohbet: en az ${GERCEK.sohbet}`);
  no((q.trafik ?? []).length >= 2, "trafik: yerin kendi arabalarının gidip geleceği en az iki şerit (Taslak.trafik)");
  no(ada || (q.park?.arabalar ?? []).length >= 3 && (q.park?.motorlar ?? []).length >= 2, "park: dışarıdan gelenlerin bırakacağı en az üç araba, iki motor yeri (Taslak.park)");
  no(q.homes.length === 5, "homes: gerçek yerde beş boy ev olur (bodrum, 1+1, 2+1, 3+1, arka sokakta 2+1); oyuncu bunlara taşınır");
  no(s.evSahibi, "evSahibi: kirayı kim alacak");
  no(s.gunu, "gunu: yılda bir günü yok");
  for (const n of s.kisiler) no(s.own[n.id] && s.bio[n.id], `${n.id}: ${s.own[n.id] ? "bio" : "own"} yok; gerçek yerde herkesin sözü ve hikâyesi olur`);
  // one can read the street signs, and a glass dome is for an arcade, a han or a bath
  for (const d of q.look.decor) if (d.k === "levha") {
    const ad = `levha "${(q.look.levhalar?.[d.a ?? 0] ?? []).join(" ")}" (${d.x},${d.y})`, onunde = (y: number, uzak: number): boolean => y > d.y && y < d.y + uzak,
      t = q.props.find((p) => (p[0] === "tree" && onunde(p[2] + 1, 3.4) && Math.abs(p[1] + 0.5 - d.x) < 2.4) || (["cesme", "cicekci", "cart", "stall"].includes(p[0]) && onunde(p[2] + 1, 3) && Math.abs(p[1] + 1 - d.x) < 2.4)),
      r = q.look.decor.find((o) => {
        const g = q.look.resimler?.[o.k];
        if (!g || !onunde(o.y + (g.oy + g.h) / 15, 9)) return false;
        const x0 = o.x + g.ox / 20;
        return Math.min(d.x + 1.5, x0 + g.w / 20) - Math.max(d.x - 1.5, x0) > 0.7 && o.y + g.oy / 15 < d.y - 1;
      }),
      b = q.buildings.find((h) => {
        const sign = q.look.houses[h.id]?.sign?.[0];
        return sign && d.y > h.y1 && d.y < h.y1 + 1.2 && Math.abs(d.x - (h.x0 + h.x1) / 2) < 1.3 + sign.length * 0.15;
      });
    no(!t, `${ad} arkada kalıyor, önünde ${t?.[0] === "tree" ? "ağaç" : t?.[0]} var (${t?.[1]},${t?.[2]}); birini kaydır`);
    no(!r, `${ad} arkada kalıyor, önünde "${r?.k}" çizimi var; birini kaydır`);
    no(!b, `${ad} "${b?.name}" tabelasının önünde duruyor; yana kaydır`);
    const ip = (q.look.flags ?? []).find(([x, y, l, tur]) => tur !== "isik" && Math.abs(y - d.y) < 1.6 && d.x + 1.5 > x && d.x - 1.5 < x + l);
    no(!ip, `${ad} asılı ${ip?.[3] === "fener" ? "fenerlerin" : "bayrakların"} arkasında (${ip?.slice(0, 3)}); birini kaydır`);
    const yari = (Math.max(...(q.look.levhalar?.[d.a ?? 0] ?? [""]).map((t) => wordWidth(t))) / 2 + 3) / 20; // (half a plate, in cells)
    no(!q.lamps.some(([x, y]) => onunde(y, 2.2) && Math.abs(x - d.x) < yari), `${ad} bir lambanın arkasında; birini kaydır`);
    // whoever gets off is not behind a street's name
    const inen = s.kapilar.find((k) => d.y > k.y && d.y < k.y + 2.6 && Math.abs(k.x - d.x) < yari + 0.4);
    no(!inen, `${ad} inilen yerin önünde (${inen?.ad} ${inen?.x},${inen?.y}); yana kaydır`);
  }
  // what is written on a drawing is not painted over by what comes after it
  for (const [k, g] of Object.entries(r)) {
    const son = strokes(g, "ciz");
    for (const c of g.ciz) if (c[0] === "levha" || c[0] === "harf") {
      const yaz = new Pix(g.w, g.h), ink = hex(c[0] === "levha" ? c[5] : c[4]);
      write(yaz, c[0] === "levha" ? c[1] - ((wordWidth(c[3]) + 8) >> 1) + 4 : c[1], c[0] === "levha" ? c[2] + 1 : c[2], c[3], ink);
      const harf: number[][] = [[]];
      for (let x = 0; x < g.w; x++) {
        const col: number[] = [];
        for (let y = 0; y < g.h; y++) if (yaz.at(x, y) !== CLEAR) col.push(y * g.w + x);
        if (col.length) harf.at(-1)!.push(...col);
        else if (harf.at(-1)!.length) harf.push([]);
      }
      no(harf.every((l) => l.filter((i) => son.d[i] === ink).length >= l.length * 0.65), `resimler.${k}: "${c[3]}" yazısının üstüne başka bir şey çizilmiş; yazıyı sona al ya da kaydır`);
    }
  }
  // the sign at a tram stop stands two cells to the east of it, and not before the name of a shop
  for (const [x, ad] of q.hat?.duraklar ?? []) {
    const b = q.buildings.find((h) => {
      const st = q.look.houses[h.id], at = h.y1 <= 10 && st?.sign ? signSpot(h, st) : null;
      return at && x + 2.7 > at.x / CW && x + 1.6 < (at.x + at.w) / CW;
    });
    no(!b, `hat: "${ad}" durağının tabelası "${b?.name}" tabelasını örtüyor; durağı yana kaydır`);
  }
  // a pattern laid in the middle of a square needs the whole square
  if (q.look.mozaik) {
    const [x, y, r] = q.look.mozaik;
    const yer = (cx: number, cy: number): string => (q.buildings.some((b) => cx >= b.x0 && cx < b.x1 && cy >= b.y0 && cy < b.y1) ? "bina" : (q.ground.filter(([x0, y0, x1, y1]) => cx >= x0 && cx < x1 && cy >= y0 && cy < y1).at(-1)?.[4] ?? "")), orta = yer(x, y);
    let dis = 0, hep = 0;
    for (let a = 0; a < 6.28; a += 0.2) for (const k of [0.6, 0.95]) {
      hep++;
      if (yer(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k) !== orta) dis++;
    }
    no(dis / hep <= 0.12, `look.mozaik meydana sığmıyor (yüzde ${Math.round((100 * dis) / hep)}'i dışarıda); küçült ya da kaldır`);
  }
  no(Object.values(q.look.houses).filter((h) => h.arch).length <= 1, "look.houses: camlı kubbe (arch) en çok bir binada olur, o da han, pasaj ya da hamamsa");
  no(q.services.some((v) => v.id === "ibadet"), "services: yerin gerçek ibadethanesi ve kapısında ibadet hizmeti olmalı");
  const left = /Sabri Kocataş|Nermin Bulut|Refik Soylu|Kestane Apartmanı|Durak Çay Ocağı|Kayıt Dairesi|Saat Meydanı|İğde Parkı|Memur Caddesi/;
  for (const t of [...s.kisiler.map((n) => n.name), ...q.buildings.map((b) => b.name), ...q.names.map((n) => n[4] ?? "")]) no(!left.test(t), `"${t}" örnekten kalmış`);
  if (!file) return;
  const text = readFileSync(file, "utf8"),
    head = (k: string): string[] => [...text.matchAll(new RegExp(`^// ${k}: (.+)$`, "gmu"))].map((m) => m[1].trim());
  no(head("Yön").length === 1 && head("Yön")[0].length > 20, 'dosyanın başında "// Yön: …" satırı yok (yukarısı, aşağısı, solu, sağı neresi)');
  no((head("Sıra")[0] ?? "").split(">").length >= 5, 'dosyanın başında "// Sıra: a > b > c > d > e" yok (gelen, hangi sırayla yürür)');
  no((head("Tanınan")[0] ?? "").split(",").length >= GERCEK.taninan, `dosyanın başında "// Tanınan: …" en az ${GERCEK.taninan} yer saymalı`);
  no(new Set(head("Kaynak").filter((t) => /^(?!https?:)[\w-]+(\.[\w-]+)+\/\S+$/.test(t))).size >= GERCEK.kaynak, `dosyanın başında en az ${GERCEK.kaynak} ayrı "// Kaynak: tr.wikipedia.org/wiki/…" satırı olmalı (başına protokol yazılmaz; oyun ağdan bir şey almaz, testi de böyle bakar)`);
  for (const f of [file, file.replace(/\.ts$/, ".yapilar.ts"), file.replace(/\.ts$/, ".mekanlar.ts"), file.replace(/\.ts$/, ".mulk.ts"), file.replace(/\.ts$/, ".halk.ts"), file.replace(/\.ts$/, ".hikayeler.ts")]) {
    if (!existsSync(f)) continue;
    const code = readFileSync(f, "utf8"),
      bare = code.replace(/^\s*\/\/.*$/gm, "");
    for (const m of code.matchAll(/^import .* from "([^"]+)";$/gm)) no(ICERI.test(m[1]), `${basename(f)}: "${m[1]}" alınamaz; yalnız kisi, oda, plan, semt, mekan, ortak.yapilar, core/time ve kendi dosyaları`);
    no(!DISARI.test(bare), `${basename(f)}: biçimin dışında bir şey var: ${DISARI.exec(bare)?.[0]}`);
    no(readFileSync(f).length <= EN_COK, `${basename(f)} ${EN_COK / 1000} KB'yi geçiyor`);
  }
}
/** Whether one stands before the drawing a venue is known by: three cells at most from the edge of it, as it is seen, or from the ground under it if it hangs. (It used to be four from the corner it hangs
 *  by, which let a small stall be further off than it should and forbade a landing of nine cells to begin where its pier does.) What is not drawn here is measured from where it stands. */
function yakin(plan: Pick<Taslak, "look">, q: { x: number; y: number; yer: string }): boolean {
  return !!plan.look?.decor.some((d) => {
    if (d.k !== q.yer) return false;
    const r = plan.look!.resimler?.[d.k], x0 = d.x + (r?.ox ?? 0) / CW, y0 = d.y + (r?.oy ?? 0) / CH;
    return r ? Math.hypot(Math.max(x0 - q.x, 0, q.x - x0 - r.w / CW), Math.max(y0 - q.y, 0, q.y - Math.max(d.y, y0 + r.h / CH))) <= 3 : Math.hypot(d.x - q.x, d.y - q.y) <= 4;
  });
}
/** The largest a quarter's file may be, as it is written; what is fetched is a third of it. */
export const EN_COK = 240_000;

/** Which file a quarter of the list is in. */
export function dosyaOf(id: string): string | undefined {
  const at = new URL("../world/areas/", import.meta.url),
    m = new RegExp(`id: "${id}"[^\\n]*(?:\\n[^\\n]*)?import\\("\\./([^"]+)"\\)`).exec(readFileSync(new URL("index.ts", at), "utf8"));
  return m ? fileURLToPath(new URL(m[1], at)) : undefined;
}
/** Everything that is wrong with it. The quarter is taken in under its name while it is looked at, and Daramcık is laid out again afterwards. */
/** What one can do there over and above its shops, and whether it belongs there at all (world/areas/mekan.ts). */
function mekanlar(s: Semt, id: string, ilce: string, no: (ok: unknown, text: string) => void): void {
  const l = s.mekanlar ?? [], ids = new Set(s.kisiler.map((n) => n.id)),
    etki = (fx: string): boolean => fx.split(" ").every((q) => { const m = /^([a-z]+)(-?\d+(?:\.\d+)?)$/.exec(q); return !!m && (HARFLER as readonly string[]).includes(m[1]); }),
    yazi = (l: string[] | undefined, min: number): boolean => !!l && l.length >= min && new Set(l).size === l.length && l.every((t) => t.length >= 20 && t.length <= 150 && !/undefined|\{(?!ad\})/.test(t)),
    saatli = (q: [number, number]): boolean => q.every((t) => t >= 0 && t <= 1440) && q[0] !== q[1];
  const enAz = cita(ilce, id) === ISTANBUL ? 8 : 5;
  no(l.length >= enAz, `mekanlar: ${l.length} tane, en az ${enAz} (areas/mekan.ts: bu ilçeye yakışanlar ${uygunluk(ilce, id)?.olur.join(", ")})`);
  no((s.yolda ?? []).length >= 4 && s.yolda!.every((q) => q.length === 2 && q.every((t) => t.length > 2 && t.length <= 44)), "yolda: oraya giden otobüste, dolmuşta, trende duyulan en az dört ikili söz, her biri en çok 44 harf");
  if (!l.length) return;
  no(new Set(l.map((q) => q.tur)).size === l.length, "mekanlar: her biri başka türden olmalı");
  no(l.filter((q) => uygunluk(ilce, id)?.olur.includes(q.tur)).length >= 4, `mekanlar: en az dördü bu ilçenin kendi listesinden olmalı (${uygunluk(ilce, id)?.olur.join(", ")})`);
  no(l.some((q) => q.saat[1] < q.saat[0] || q.saat[1] >= 21 * 60), "mekanlar: akşam dokuzdan sonra açık en az biri olmalı");
  no(l.flatMap((q) => q.isler).filter((e) => e.biri).length >= 2, "mekanlar: en az iki iş bir komşuyla yapılmalı (biri)");
  no(l.flatMap((q) => q.isler).filter((e) => e.zar).length >= 2, "mekanlar: en az iki işte zar olmalı");
  for (const q of l) {
    const ad = `mekân "${q.ad}"`, uygun = uygunMu(ilce, q.tur, id), pour = ICKILI.includes(q.tur);
    no(q.id.startsWith(s.on) && TURLER[q.tur], `${ad}: kimliği "${s.on}" ile başlamalı, türü listede olmalı`);
    no(!uygun, `${ad}: ${uygun}`);
    no(saatli(q.saat) && (q.gunler ?? 127) > 0 && (q.gunler ?? 127) < 128, `${ad}: saati ya da günleri bozuk`);
    no(yazi(q.karsila, 2), `${ad}: karsila en az iki söz, her biri 20 ile 150 harf arasında`);
    no(!q.dedikodu || (yazi(q.dedikodu, 2) && q.dedikodu.every((t) => t.includes("{ad}"))), `${ad}: dedikodu en az iki söz, hepsinde {ad}`);
    const bina = s.plan.buildings.find((b) => b.id === q.yer), cizim = yakin(s.plan, q);
    no(bina ? q.x > bina.x0 && q.x < bina.x1 && Math.abs(q.y - bina.y1 - 0.5) < 0.2 : cizim && !!s.plan.look.resimler?.[q.yer], `${ad}: yer ("${q.yer}") ya kapısı güneyinde duran bir bina ya da kenarı üç karodan yakın kendi çizimin olmalı`);
    no(!s.plan.services.some((v) => Math.hypot(v.x - q.x, v.y - q.y) < 1.4) && !l.some((o) => o !== q && Math.hypot(o.x - q.x, o.y - q.y) < 1.4), `${ad}: kapısı bir tezgâha ya da başka bir mekâna 1,4 karodan yakın`);
    no(q.isler.length >= 2 && q.isler.length <= 6 && new Set(q.isler.map((e) => e.id)).size === q.isler.length, `${ad}: iki ile altı arasında iş, kimlikleri ayrı`);
    no((q.tur === "pavyon") === !!q.kadro, `${ad}: kadro yalnız ve her zaman pavyonda yazılır`);
    if (q.kadro) no(q.kadro.assolist && q.kadro.garson && q.kadro.kapi && q.kadro.parcalar.length >= 4, `${ad}: kadro assolist, garson, kapı ve en az dört uydurma parça`);
    for (const e of q.isler) {
      const is = `${ad} · "${e.ad}"`;
      no(/^[a-z]+$/.test(e.id) && e.ad.length >= 3 && e.ad.length <= 34, `${is}: kimliği küçük harf, düğmesi en çok 34 harf`);
      no(e.dk >= 5 && e.dk <= 240 && (e.tl ?? 0) >= 0 && (e.tl ?? 0) <= 400 && (e.enerji ?? 0) >= 0 && (e.enerji ?? 0) <= 40, `${is}: 5–240 dakika, en çok ₺400, enerji 0–40`);
      no(yazi(e.olur, 2) && etki(e.etki), `${is}: olur en az iki söz, etkisi harf ve sayı olmalı ("m6 e-4")`);
      no(!e.zar === !e.olmaz && !e.zar === !e.olmazEtki, `${is}: zar varsa olmaz ve olmazEtki de yazılır`);
      if (e.zar) no(e.zar[1] >= 1 && e.zar[1] <= 10 && yazi(e.olmaz, 1) && etki(e.olmazEtki ?? ""), `${is}: zar 1–10, olmaz en az bir söz`);
      no(!e.biri || ids.has(e.biri), `${is}: "${e.biri}" komşulardan biri değil`);
      no(pour || !/(^| )a\d/.test(`${e.etki} ${e.olmazEtki ?? ""}`), `${is}: içki yalnız içkili yerde içilir`);
      no(!e.saat || saatli(e.saat), `${is}: saati bozuk`);
    }
  }
}
/** What is wrong with the one property of a quarter that is no flat (world/areas/mulk.ts); Daramcık's is held to the same. */
export function mulkHatalari(q: OzelMulk, on: string, kim: Set<string>, plan: Pick<Semt["plan"], "buildings" | "services" | "look"> & Partial<Pick<Semt["plan"], "props">>, kapilar: { x: number; y: number }[]): string[] {
  const out: string[] = [], ad = `mülk "${q.ad}"`, no = (ok: unknown, text: string): void => void (ok || out.push(`${ad}: ${text}`)),
    soz = (l: string[] | undefined, min: number, what: string): void => {
      no(l && l.length >= min && new Set(l).size === l.length, `${what}: en az ${min} ayrı söz`);
      for (const t of l ?? []) no(t.length >= 20 && t.length <= 150 && !/undefined|"|\{/.test(t), `${what}: 20–150 harf, kıvrık tırnak: "${t}"`);
    },
    etki = (fx: string | undefined): boolean => !!fx && fx.split(" ").every((t) => { const m = /^([a-z]+)(-?\d+(?:\.\d+)?)$/.exec(t); return !!m && m[1] !== "p" && m[1] !== "a" && (HARFLER as readonly string[]).includes(m[1]); });
  no(q.id === `${on}mulk` || q.id === `${on}kosk`, `kimliği "${on}mulk" olmalı`);
  no(q.ad.length >= 6 && q.ad.length <= 40 && q.kisa.length >= 4 && q.kisa.length <= 22, "adı 6–40, kısası 4–22 harf");
  const bina = plan.buildings.find((b) => b.id === q.yer), cizim = yakin(plan, q);
  no(bina ? q.x > bina.x0 && q.x < bina.x1 && Math.abs(q.y - bina.y1 - 0.5) < 0.2 : cizim, `yer ("${q.yer}") ya kapısı güneyinde duran bir bina ya da kenarı üç karodan yakın bir çizim olmalı`);
  for (const v of [...plan.services, ...kapilar]) no(Math.hypot(v.x - q.x, v.y - q.y) >= 1.4, `kapısı başka bir kapıya 1,4 karodan yakın (${v.x}, ${v.y})`);
  const onu = plan.props?.find((p) => Math.floor(q.x) === p[1] && Math.floor(q.y) === p[2]);
  no(!onu, `kapısının önünde ${onu?.[0]} duruyor (${onu?.[1]}, ${onu?.[2]}); birini kaydır`);
  // what it costs, and what it brings: between a tenth and a sixth of it in a year, before its troubles
  const hepsi = q.fiyat + q.tamir.reduce((v, t) => v + t.tl, 0), oran = (q.gelir * 0.8 * 0.86 * 52) / hepsi;
  no(q.fiyat >= 60000 && q.fiyat <= 2500000 && q.tamir.length === 3 && q.tamir.every((t) => t.tl >= q.fiyat * 0.03 && t.tl <= q.fiyat * 0.25 && t.gun >= 3 && t.gun <= 30), "fiyat 60 bin–2,5 milyon; üç iş, her biri fiyatın yüzde 3–25'i, 3–30 gün");
  no(oran >= 0.09 && oran <= 0.165, `yılda koyduğunun yüzde ${(oran * 100).toFixed(1)}'ini getiriyor; 9 ile 16,5 arasında olmalı`);
  no(!q.aylar || (q.aylar.length === 12 && q.aylar.every((v) => v >= 0.2 && v <= 2) && Math.abs(q.aylar.reduce((a, b) => a + b, 0) / 12 - 1) <= 0.1), "aylar: on iki sayı, 0,2–2 arası, ortalaması 1");
  no(kim.has(q.bakan), `bakan "${q.bakan}" semtin komşusu değil`);
  soz(q.satilik, 3, "satilik");
  soz(q.hafta, 3, "hafta");
  for (const t of q.tamir) {
    no(t.ad.length >= 6 && t.ad.length <= 40, `"${t.ad}" 6–40 harf`);
    soz([t.oldu], 1, t.ad);
  }
  no(q.dertler.length >= 3 && new Set(q.dertler.map((d) => d.id)).size === q.dertler.length, "en az üç ayrı dert");
  for (const k of ["yaz", "kis"]) no(q.dertler.filter((d) => !d.mevsim || d.mevsim === k).length >= 2, `${k} için en az iki dert`);
  for (const d of q.dertler) {
    no(/^[a-z]+$/.test(d.id) && d.care.length >= 6 && d.care.length <= 40 && d.tl >= 200 && d.tl <= 2500, `dert "${d.id}": çaresi 6–40 harf, ₺200–2500`);
    soz([d.soz], 1, d.id);
    soz([d.oldu], 1, d.id);
    soz([d.boyle], 1, d.id);
  }
  no(q.isler.length >= 3 && q.isler.length <= 5 && new Set(q.isler.map((e) => e.id)).size === q.isler.length, "üç ile beş arasında iş, kimlikleri ayrı");
  no(!q.isler[0].mevsim && !q.isler[0].zar && !q.isler[0].tl, "ilk iş her mevsim, zarsız ve parasız yapılır");
  no(q.isler.some((e) => e.zar), "en az bir işte zar olmalı");
  for (const e of q.isler) {
    no(/^[a-z]+$/.test(e.id) && e.ad.length >= 3 && e.ad.length <= 34 && e.dk >= 5 && e.dk <= 90 && (e.tl ?? 0) <= 100 && (e.enerji ?? 0) <= 20, `iş "${e.ad}": düğmesi en çok 34 harf, 5–90 dakika`);
    soz(e.olur, 2, e.ad);
    no(etki(e.etki) && !e.zar === !e.olmaz && !e.zar === !e.olmazEtki && (!e.olmazEtki || etki(e.olmazEtki)), `iş "${e.ad}": etkisi harf ve sayı (para ve içki yok); zar varsa olmaz ve olmazEtki de yazılır`);
    if (e.olmaz) soz(e.olmaz, 1, e.ad);
    no(!e.biri || kim.has(e.biri), `iş "${e.ad}": "${e.biri}" komşulardan biri değil`);
  }
  no(q.veda.includes("{tl}") && q.veda.length >= 40 && q.veda.length <= 170, "veda: 40–170 harf, içinde {tl}");
  return out;
}
export function semtHatalari(id: string, ilce: string, s: Semt, file?: string): string[] {
  const out: string[] = [],
    no = (ok: unknown, text: string): void => void (ok || out.push(text)),
    q = s.plan,
    mine = (k: string, what: string): void => no(k.startsWith(s.on), `${what} "${k}" adı "${s.on}" ile başlamalı`),
    two = (l: string[], what: string): void => l.forEach((k, i) => no(l.indexOf(k) === i, `${what} "${k}" iki kez yazılmış`));
  no(/^[a-z]{2,4}\.$/.test(s.on), `ön ek "${s.on}" iki ile dört küçük harf ve bir nokta olmalı`);
  no(ilceOf(ilce), `"${ilce}" diye bir ilçe yok (world/turkiye.ts)`);
  if (file) no(readFileSync(file).length <= EN_COK, `dosya ${EN_COK / 1000} KB'yi geçiyor`);

  // ---- how much there is ----
  const venues = q.buildings.filter((b) => b.venue),
    jobs = new Set(s.kisiler.flatMap((n) => (n.job ? [n.job.label] : [])));
  no(q.buildings.length >= EN_AZ.bina, `${q.buildings.length} bina var, en az ${EN_AZ.bina}`);
  if (s.kose) {
    const [x, y] = s.kose.at;
    no(x > 2 && x < W - 2 && y > 9 && y < 27 && s.kose.kuvvet >= 3 && s.kose.kuvvet <= 9 && /^#[0-9a-f]{6}$/.test(s.kose.renk), "kose: yeri haritada, kuvveti 3–9, rengi #rrggbb olmalı");
    no(s.kose.look.length === 2 && s.kose.soz.selam.length >= 3 && s.kose.soz.dost.length >= 3, "kose: iki kişi, en az üç selam ve üç dost sözü");
    no(!s.kisiler.some((n) => n.title === s.kose!.reis), "kose: reis semtin komşusu olamaz");
  }
  no(venues.length >= EN_AZ.mekan, `${venues.length} girilen mekân var, en az ${EN_AZ.mekan}`);
  no(s.kisiler.length >= EN_AZ.komsu, `${s.kisiler.length} komşu var, en az ${EN_AZ.komsu}`);
  no(jobs.size >= EN_AZ.is, `${jobs.size} ayrı iş var, en az ${EN_AZ.is}`);
  no(s.kediler.length >= EN_AZ.kedi && (q.naps ?? []).length >= s.kediler.length, "kedi az ya da kediden az uyku yeri var");
  no(s.kapilar.length >= EN_AZ.kapi, "çıkış kapısı yok");
  no((q.benches ?? []).length >= EN_AZ.bank, `en az ${EN_AZ.bank} bank`);
  no(q.lamps.length >= EN_AZ.lamba, `en az ${EN_AZ.lamba} lamba`);
  no(q.homes.length >= EN_AZ.ev, `homes en az ${EN_AZ.ev} büyüklükte ev saymalı`);
  if (s.evSahibi) no(s.kisiler.some((n) => n.id === s.evSahibi), `evSahibi: ${s.evSahibi} diye bir komşu yok`);
  const station = q.services.filter((v) => v.id === "karakol"), office = q.buildings.find((b) => b.id === s.on + "karakol");
  if (s.karakol || station.length || office) {
    no(station.length === 1 && office && station[0].x === (office.x0 + office.x1) / 2 && station[0].y === office.y1 + 0.5, "karakol: polis merkezinin sokağa bakan kapısında bir karakol hizmeti olmalı");
    no(office && q.look.houses[office.id]?.sign?.[0], "karakol: polis merkezinin tabelası olmalı");
  }
  no(Object.values(s.imza).every((t) => t.trim().length > 3), "imzanın bir satırı boş");
  if (q.hat) no(q.hat.duraklar.length >= 3 && q.hat.duraklar.every(([x], i, l) => x > 2 && x < W - 2 && (!i || x - l[i - 1][0] >= 8)) && q.hat.soz.length > 10, "hat: tramvayın en az üç durağı, aralarında en az sekiz karo ve bir cümlesi olmalı");
  no(q.names.length > 1, "names: her sokağın ve meydanın bir adı olmalı");

  for (const t of s.bilir ?? []) no(YER.includes(t) && t !== "Daramcık", `bilir: "${t}" sim/people/yerel.ts içindeki YER listesinde yok`);
  if (s.ibadet || q.services.some((v) => v.id === "ibadet")) no(s.ibadet && q.services.some((v) => v.id === "ibadet") && Object.keys(s.ibadet).every((k) => FAITHS.some(([f]) => f === k)), "ibadet: hem kapıda \"ibadet\" hizmeti hem de inançlara göre yer adı olmalı");

  if (s.on !== "orn.") {
    gercekYer(s, file, no, cita(ilce, id), !!ilceOf(ilce)?.ada);
    mekanlar(s, id, ilce, no);
    no(s.mulk, "mulk: her semtin bir özel mülkü olur (areas/mulk.ts)");
    if (s.mulk) mulkHatalari(s.mulk, s.on, new Set(s.kisiler.map((n) => n.id)), s.plan, [...(s.mekanlar ?? []), ...s.kapilar]).forEach((t) => out.push(t));
  }
  const kayit = kayitOf(id);
  if (kayit && kayit.id !== "bakilan" && s.on !== "orn.") {
    no(!!kayit.otogar === s.kapilar.some((k) => k.tur === "otogar"), `otogar: listede "otogar: true" yazan yerin otogar kapısı olur, yazmayanın olmaz`);
    no(!!MB[id] === s.kapilar.some((k) => k.tur === "metrobus"), `metrobus: yalnız gerçek hattın yanındaki semtlerin kapısı olur (world/metrobus.ts: MB); ${MB[id] ? `bu semtin durağı "${MB[id].durak}", kapısı eksik` : "bu semt listede yok"}`);
    no(!s.kapilar.some((k) => k.tur === "metro") || kayit.istasyon, "metro: kapısı olan yer, listede (world/areas/index.ts) durağının adını da yazar: istasyon");
    no(!kayit.istasyon || istasyonVar(ilceOf(ilce)!.il, kayit.istasyon), `istasyon: "${kayit.istasyon}" world/ulasim.ts içinde bu şehrin hiçbir hattında yok`);
    no(!s.kapilar.some((k) => k.tur === "iskele") || ilceOf(ilce)?.kiyi, "iskele: bu ilçe world/turkiye.ts içinde deniz kıyısında değil");
  }

  // ---- names that nobody else has ----
  two([...q.buildings.map((b) => b.id), ...s.kisiler.map((n) => n.id), ...s.kediler.map((c) => c[0])], "kimlik");
  for (const b of q.buildings) mine(b.id, "bina");
  for (const n of s.kisiler) mine(n.id, "komşu");
  for (const c of s.kediler) mine(c[0], "kedi");
  const known = new Set(PEOPLE.map((n) => n.name));
  for (const n of s.kisiler) no(!known.has(n.name), `${n.name} adında biri Daramcık'ta oturuyor`);
  two(s.kisiler.map((n) => n.name), "isim");
  two(s.kisiler.map((n) => n.title), "hitap");

  // ---- the houses ----
  for (const b of q.buildings) {
    no(b.x0 >= 0 && b.y0 >= 0 && b.x1 <= W && b.y1 <= H && b.x1 - b.x0 >= 3 && b.y1 - b.y0 >= 3, `${b.id} haritaya sığmıyor ya da çok küçük`);
    for (const o of q.buildings) if (o !== b && o.id > b.id) no(b.x1 <= o.x0 || o.x1 <= b.x0 || b.y1 <= o.y0 || o.y1 <= b.y0, `${b.id} ile ${o.id} üst üste`);
    no(q.look.houses[b.id], `${b.id} için look.houses yok`);
    const sign = q.look.houses[b.id] && signSpot(b, q.look.houses[b.id]);
    no(!sign || (sign.x >= b.x0 * CW && sign.x + sign.w <= b.x1 * CW && sign.y >= b.y0 * CH && sign.y + sign.h <= b.y1 * CH), `${b.id}: tabela binaya sığmıyor, yazıyı kısalt`);
    if (b.venue) {
      if (b.gizli) {
        // a house that nobody is told of: it has no hours, and the quarter says what is in it (Semt.kulup)
        no(s.kulup?.ev === b.id && !q.hours?.[b.id] && b.ic, `${b.id}: gizli bir yerin kulup'u ve içeriden adı olur, hours'u olmaz`);
        no(b.door && q.look.floors[b.id], `${b.id}: kapısı ya da zemini yok`);
        continue;
      }
      const [from, to] = q.hours?.[b.id] ?? [0, 1440];
      no(from >= 0 && to <= 1440 && to - from >= 240, `hours: ${b.id} ${from}–${to}; gece yarısından sayılan dakika olmalı ve en az dört saat açık kalmalı`);
      no(q.hours?.[b.id] || q.homes.includes(b.id), `${b.id} girilen bir yer ama hours içinde saati yok (ev değilse yazılır)`);
      no(b.door, `${b.id} girilen bir yer ama kapısı yok`);
      no(q.look.floors[b.id], `${b.id} için look.floors yok`);
    }
  }
  for (const k of ["cay", "bakkal", "lokanta"]) if (q.hours?.[k]) no(q.hours[k][1] - q.hours[k][0] >= 240, `hours: ${k} ${q.hours[k].join("–")}`);
  for (const k of Object.keys(q.look.houses)) no(q.buildings.some((b) => b.id === k), `look.houses: ${k} diye bir bina yok`);
  for (const k of Object.keys(q.look.tones ?? {})) no(TONES.has(k), `look.tones: "${k}" diye bir renk yok`);
  for (const [k, x, y] of q.props) no((isThing(k) || !!q.look.resimler?.[k]) && x >= 0 && x < W && y >= 0 && y < H, `"${k}" (${x},${y}) çizilemiyor ya da haritanın dışında`);
  // a landmark may stand across the water, off the map: it is seen from there
  for (const { k, x, y } of q.look.decor) no((isThing(k) || !!q.look.resimler?.[k]) && x >= -16 && x < W + 4 && y >= 0 && y < H + 8, `"${k}" (${x},${y}) çizilemiyor ya da haritanın dışında`);
  for (const [k, h] of Object.entries(q.look.houses)) no(!h.anit || q.look.resimler?.[h.anit], `${k}: "${h.anit}" diye bir resim yok`);
  for (const [k, r] of Object.entries(q.look.resimler ?? {})) {
    no(r.w > 4 && r.h > 4 && r.w <= 280 && r.h <= 200, `resim "${k}": eni 5 ile 280, boyu 5 ile 200 piksel arasında olmalı`);
    try {
      const { g } = resim(r);
      no([...g.d].some((c) => c), `resim "${k}": boş`);
    } catch (err) {
      out.push(`resim "${k}" çizilemiyor: ${(err as Error).message}`);
    }
    for (const c of [...r.ciz, ...(r.gece ?? [])]) if (c[0] === "r" || c[0] === "blok" || c[0] === "tugla") no(c[1] >= 1 && c[2] >= 1 && c[1] + c[3] <= r.w - 1 && c[2] + c[4] <= r.h - 1, `resim "${k}": [${c.slice(0, 5).join(", ")}] kenara taşıyor (çevresine bir piksel pay bırak)`);
  }
  // ---- what is earned and told there ----
  const kisi = new Set(s.kisiler.map((n) => n.id));
  for (const q of s.isler ?? []) {
    mine(q.id, "iş");
    for (const who of [q.boss, q.mate]) no(typeof who !== "string" || kisi.has(who), `iş ${q.id}: "${who as string}" diye bir komşu yok`);
    no(q.rungs.length >= 1 && q.rungs.every((r, i) => r.pay >= 1404 && (i === 0) === (r.weeks === 0)), `iş ${q.id}: ilk basamak deneyim istemez, hiçbiri asgari ücretin (₺1.404) altında olmaz`);
    no(q.days > 0 && q.days < 128 && !q.ferry, `iş ${q.id}: günler`);
    no(q.anlar.length >= 4, `iş ${q.id}: işte başa gelen en az dört an, ${q.anlar.length} var`);
    two(q.anlar.map((a) => a.id), `iş ${q.id} anı`);
    for (const a of q.anlar) {
      no(a.text.length < 260 && a.ways.length >= 2 && a.ways.length <= 3, `iş ${q.id}, ${a.id}: metin uzun ya da iki-üç yol yok`);
      for (const [label, zar, iyi, ne, kotu, neKotu] of a.ways) no(label && iyi && /^([nbampei]-?\d+( |$))+$/.test(ne) && (!zar || (kotu && /^([nbampei]-?\d+( |$))+$/.test(neKotu ?? ""))), `iş ${q.id}, ${a.id}: "${label}" yolu eksik ya da etkisi yanlış yazılmış`);
    }
  }
  for (const h of s.hikayeler ?? []) {
    no(kisi.has(h.kim), `hikâye "${h.ad}": "${h.kim}" diye bir komşu yok`);
    const ids = h.sahneler.map((q) => q.id),
      ways = h.sahneler.flatMap((q) => q.yollar),
      kept = new Set(ways.flatMap((y) => [y.etki?.iz, y.olmazEtki?.iz])),
      ends = new Set(ways.flatMap((y) => [y.son, y.sonOlmaz]));
    two(ids, `hikâye "${h.ad}" sahnesi`);
    for (const q of h.sahneler) {
      mine(q.id, "sahne");
      no(q.anlat.length < 460 && q.ac.length < 80, `sahne ${q.id}: metin çok uzun`);
      no(q.yollar.length >= 2 && q.yollar.length <= 4 && q.yollar.some((y) => !y.varsa || q.yollar.some((o) => o.varsa === (y.varsa![0] === "!" ? y.varsa!.slice(1) : `!${y.varsa}`))), `sahne ${q.id}: iki ile dört yol, en az biri koşulsuz olmalı`);
      no(!q.saat && !q.bag || q.bekle, `sahne ${q.id}: saati ya da yakınlığı var, bekle yazısı yok`);
      two(q.yollar.map((y) => y.id), `sahne ${q.id} yolu`);
      for (const k of [...Object.keys(q.ek ?? {}), ...q.yollar.flatMap((y) => (y.varsa ? [y.varsa] : []))]) no(kept.has(k.replace("!", "")), `sahne ${q.id}: "${k}" izini hiçbir yol bırakmıyor`);
      for (const y of q.yollar) {
        no(!!y.sonra !== !!y.son && (!y.sonra || ids.includes(y.sonra)) && (!y.son || h.sonlar[y.son]) && (!y.sonOlmaz || h.sonlar[y.sonOlmaz]), `sahne ${q.id}, ${y.id}: ya sonraki sahne ya son; ikisi de var olmalı`);
        no(!y.zar || y.olmaz, `sahne ${q.id}, ${y.id}: zar tutmazsa ne olduğu yazılmamış`);
      }
    }
    for (const k of Object.keys(h.sonlar)) no(ends.has(k), `hikâye "${h.ad}": "${k}" sonuna varan yol yok`);
    no(ids.slice(1).every((k) => ways.some((y) => y.sonra === k)), `hikâye "${h.ad}": varılmayan sahne var`);
    no(Object.keys(h.sonlar).length >= 2, `hikâye "${h.ad}": en az iki son`);
  }
  two((s.hikayeler ?? []).map((h) => h.kim), "hikâye anlatan");
  if (s.soylenti) no(s.soylenti.length >= 8 && s.soylenti.every((t) => t.length > 20 && t.length < 130), "soylenti: en az sekiz söz, her biri 20 ile 130 harf arasında");
  if (s.sohbet) no(s.sohbet.length >= 6 && s.sohbet.every((l) => l.length >= 4 && l.every((t) => t.length > 2 && t.length <= 44)), "sohbet: en az altı konu, her birinde en az dört kısa söz (en çok 44 harf)");
  for (const t of [...(s.soylenti ?? []), ...(s.sohbet ?? []).flat()]) no(!/undefined|\{/.test(t), `söz bozuk: "${t}"`);
  if (s.gunu) no(s.gunu.ay >= 1 && s.gunu.ay <= 12 && s.gunu.gun >= 1 && s.gunu.gun <= 28 && s.gunu.from < s.gunu.to && s.gunu.to - s.gunu.from >= 45 && s.gunu.r >= 3, "gunu: gün 1–28 arası, en az 45 dakika sürer, en az 3 karoluk yer ister");
  if (out.length) return out;

  // ---- on the ground: everything can be walked to from the first gate ----
  try {
    ekle(id, s);
    lay(id);
    const [gx, gy] = [s.kapilar[0].x, s.kapilar[0].y],
      reach = (x: number, y: number, what: string): void => no(Math.hypot(x - gx, y - gy) < 1 || findPath(gx, gy, x, y).length > 0, `${what} (${x},${y}) kapıdan yürünerek ulaşılmıyor`),
      clear = (x: number, y: number, what: string): void => no(isOpen(Math.floor(x), Math.floor(y)), `${what} (${x},${y}) boş bir hücrede değil`);
    for (const k of s.kapilar) {
      clear(k.x, k.y, k.ad);
      reach(k.x, k.y, k.ad);
      no(k.tur !== "iskele" || q.sea, `${k.ad}: deniz olmayan yerde iskele olmaz`);
    }
    for (const b of q.buildings) {
      if (b.door) {
        const [ox, oy] = b.door.out,
          [ix, iy] = b.door.in;
        no(Math.abs(ox - ix) + Math.abs(oy - iy) === 1 && roomAt(ox, oy) === 0 && VENUES[roomAt(ix, iy) - 1]?.id === b.id, `${b.id}: kapının içi binada, dışı sokakta ve yan yana olmalı`);
        reach(ix + 0.5, iy + 0.5, `${b.id} kapısının içi`);
      }
      if (b.res) {
        clear(b.res[0] + 0.5, b.res[1] + 0.5, `${b.id} sokak kapısı`);
        reach(b.res[0] + 0.5, b.res[1] + 0.5, `${b.id} sokak kapısı`);
      }
    }
    for (const k in SPOTS) {
      const v = SPOTS[k];
      no(isGround(v.cx, v.cy), `yer "${k}" (${v.x},${v.y}) zeminde değil`);
      if (v.t !== "bed") reach(v.x, v.y, `yer "${k}"`);
    }
    for (const [x, y] of q.stroll) reach(x + 0.5, y + 0.5, "stroll");
    for (const k in q.routes ?? {}) for (const [x, y] of q.routes![k]) reach(x + 0.5, y + 0.5, `yol "${k}"`);
    for (const [x, y] of q.naps ?? []) clear(x, y, "kedi uykusu");
    const duran = [...(q.park?.arabalar ?? []).map(([x, y, a, sur]) => ({ k: "araba", x, y: sur ?? y, a })), ...(q.park?.motorlar ?? []).map(([x, y, a]) => ({ k: "motor", x, y, a })), ...(q.look.araclar ?? [])];
    no((q.trafik ?? []).length <= 3, "trafik: en çok üç şerit");
    // the bus comes along the street of its stop from three dozen cells away, and goes on as far
    const durak = s.kapilar.find((k) => k.tur === "durak");
    for (const l of q.trafik ?? []) {
      no(!durak || durak.y < 17 !== l[2] < 17 || l[0] + l[1] + 2 < durak.x - 34 || l[0] - 2 > durak.x + 34, `trafik [${l}]: otobüsün yolunda; öbür caddeye al ya da duraktan 36 karo uzağa koy`);
      const at = seritEngeli(l, duran);
      no(l[1] >= 7 && !at, `trafik [${l}]: ${at ? `araba (${at}) noktasında bir şeye çarpıyor; şeridi kısalt ya da kaydır` : "en az 7 karo olmalı"}`);
    }
    for (const [k, l] of Object.entries(q.park ?? {})) for (const [x, y, a] of l) {
      const r = k === "arabalar" ? [-1, -0.4, 0.4, 1] : [0];
      no(r.every((t) => isGround(x + Math.cos(a) * t, y + Math.sin(a) * t) && !roomAt(Math.floor(x + Math.cos(a) * t), Math.floor(y + Math.sin(a) * t))), `park.${k} (${x},${y}): altı dolu ya da bir binanın içi`);
      no(q.lamps.every(([u, v]) => Math.hypot(u - x, v - y) > (k === "arabalar" ? 1.3 : 0.7)), `park.${k} (${x},${y}): lambaya dayanıyor`);
    }
    for (const [x, y] of q.lamps) no(tileAt(Math.floor(x), Math.floor(y)) !== T.SEA, `lamba (${x},${y}) denizde`);
    const subeler = q.services.filter((v) => v.id === "sube"), ilan = kayitOf(id)?.sube;
    if (subeler.length || ilan) {
      no(subeler.length === 1, "Şube için bir tezgâh gerekir.");
      for (const v of subeler) {
        const room = roomAt(Math.floor(v.x), Math.floor(v.y)), han = VENUES[room - 1], spot = SPOTS["w.sube"];
        no(!!han?.door && !!spot && roomAt(Math.floor(spot.x), Math.floor(spot.y)) === room, "Şube tezgâhı ile müdür aynı dükkânda olmalı.");
        no(!ilan || han?.name === ilan, "Şubenin telefondaki adresi bina adıyla aynı olmalı.");
      }
    }
    for (const v of q.services) reach(v.x, v.y, `tezgâh "${v.id}"`);
    for (const v of s.isler ?? []) reach(v.x, v.y, `iş "${v.id}" kapısı`);
    if (s.gunu) reach(s.gunu.x, s.gunu.y, "gunu yeri");

    for (const b of q.buildings) if (b.venue && b.door) no(paintRoom(b).d.some((c) => c > 0), `${b.id}: odası çizilemiyor`);

    // ---- everybody has a bed and a place to be ----
    for (const n of s.kisiler) {
      const home = q.buildings.find((b) => b.id === n.home),
        j = n.job;
      no(home?.res, `${n.id}: evi "${n.home}" yok ya da sokak kapısı (res) yazılmamış`);
      no(n.age >= 18, `${n.id}: komşular yetişkin olur`);
      no(j?.kind !== "commute", `${n.id}: vapurla işe gitmek Daramcık'ta var; buradan çıkan kapalı bir işe yaz (hiddenJob, kapı: durak)`);
      if (j?.kind === "vendor" || j?.kind === "busk") no(j.spot && Object.hasOwn(SPOTS, j.spot), `${n.id}: iş yeri "${j.spot}" diye bir yer yok`);
      if (j?.kind === "hidden") {
        no(j.door, `${n.id}: kapalı işin kapısı yok`);
        if (j.door) reach(j.door[0] + 0.5, j.door[1] + 0.5, `${n.id} iş kapısı`);
      }
      if (j?.kind === "route") no(q.routes?.[j.route!], `${n.id}: "${j.route}" yolu yok`);
      if (j?.kind === "waiter") for (let i = 0; i < 5; i++) no(Object.hasOwn(SPOTS, `w.garson${i}`), `garson için w.garson${i} yok`);
    }
    const need: [string, string[]][] = [["cay", ["w.cay"]], ["bakkal", ["w.bakkal", "c.bakkal"]], ["lokanta", ["w.lokanta", "c.lokanta"]]];
    for (const [k, l] of need) if (q.hours?.[k]) for (const v of l) no(Object.hasOwn(SPOTS, v), `hours "${k}" diyor ama "${v}" yeri yok`);
    no(q.hours?.cay && Object.values(SPOTS).filter((v) => v.t === "teaIn" || v.t === "teaOut").length >= 4, "çay içilecek en az dört yer ve hours.cay");
    no(q.hours?.lokanta && Object.values(SPOTS).filter((v) => v.t === "lok").length >= 4, "yemek yenecek en az dört yer ve hours.lokanta");
    for (const h of new Set(q.homes)) for (const v of ["bed", "seat", "cook", "dolap", "misafir"]) no(Object.hasOwn(SPOTS, `${h}.${v}`), `ev ${h}: "${h}.${v}" yeri yok`);

    // ---- what they say ----
    const said = Object.keys(s.own).length;
    no(said >= Math.min(EN_AZ.soz, s.kisiler.length) || s.on === "orn.", `${said} komşunun kendi sözü var, en az ${EN_AZ.soz}`);
    for (const k of s.bekar ?? []) no((s.kisiler.find((n) => n.id === k)?.age ?? 0) >= 21, `bekar: ${k} yok ya da yirmi birinden küçük`);
    for (const k of [...Object.keys(s.own), ...Object.keys(s.bio), ...s.kadinlar]) no(s.kisiler.some((n) => n.id === k), `söz ya da kadinlar: ${k} diye biri yok`);
    for (const [k, l] of [...Object.entries(s.own), ...Object.entries(s.bio)]) for (const t of l) no(t.length > 12 && t.length < 130 && !/\s$|^\s/.test(t), `${k}: söz çok kısa, çok uzun ya da boşluklu: "${t}"`);

    // ---- its counters open ----
    const w = createWorld(3);
    gec(w, id);
    for (const v of q.services) {
      const page = serviceView(w, v.id);
      no(page?.title && page.groups, `tezgâh "${v.id}" açılmıyor`);
    }
    no(SERVICES.some((v) => v.id === "kapi" && v.x > 0), "çıkış kapısı tezgâhlarda görünmüyor");
    no(HERE.id === id, "semt serilemedi");
  } catch (err) {
    out.push(`hata: ${String((err as Error).stack).split("\n").slice(0, 3).join(" ")}`);
  }
  lay(FIRST);
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file, ilce = "kadikoy"] = process.argv.slice(2),
    { semt } = (await import(pathToFileURL(file).href)) as { semt: Semt };
  SEMTLER.push({ id: "bakilan", ad: "Bakılan", ilce });
  const bad = semtHatalari("bakilan", ilce, semt, file);
  console.log(bad.length ? bad.map((t) => `- ${t}`).join("\n") : `Tamam: ${semt.plan.buildings.length} bina, ${semt.kisiler.length} komşu, ${Object.keys(semt.own).length} kişinin kendi sözü${semt.isler ? `, ${semt.isler.length} iş` : ""}${semt.hikayeler ? `, ${semt.hikayeler.length} hikâye` : ""}.`);
  process.exit(bad.length ? 1 : 0);
}
