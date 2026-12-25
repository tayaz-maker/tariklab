// Social Engine'in mahalle verisini (sakinler, tezgâh ürünleri, konuşma satırları) Daramcık
// paketine taşır. Kaynak src/games/social-engine/world/{people,lines}.ts'dir; çıktı
// src/games/daramcik-pack/daramcik-lines.mjs olur ve daramcik-pack-sync ile oyunlara kopyalanır.
//   node scripts/daramcik-lines-build.mjs          yeniden üretir
//   node scripts/daramcik-lines-build.mjs --check  çıktı kaynakla uyumsuzsa hata verir
import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(new URL("..", import.meta.url).pathname);
export const OUTPUT = "src/games/daramcik-pack/daramcik-lines.mjs";

async function load(file) {
  const result = await build({ entryPoints: [resolve(root, file)], bundle: true, format: "esm", write: false, platform: "neutral", logLevel: "silent" });
  const code = result.outputFiles[0].text;
  return import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);
}

export async function renderLines() {
  const people = await load("src/games/social-engine/world/people.ts");
  const lines = await load("src/games/social-engine/world/lines.ts");
  // Üç oyun aynı hayatın üç biçimi (sahibinin kuralı, 25 Aralık 2026): komşular ve sözleri aynıdır. Yalnız Social Engine'in
  // RPG hikâye kadrosu ve o hikâyelere ait satırlar pakete girmez; edebiyat komşuları öbür 43 komşu gibi girer.
  const cast = new Set([...(people.STORY_CAST ?? []), ...(lines.STORY_REMARKS ?? [])]);
  // İşi olmayan ama ne olduğu belli olanlar (people.ts: NE) kendini onunla tanıtır.
  const ne = people.NE ?? {};
  const own = (v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([k]) => !cast.has(k))) : v);
  const roster = people.PEOPLE.filter((p) => !cast.has(p.id)).map((p) => ({
    id: p.id,
    name: p.name,
    title: p.title,
    age: p.age,
    job: p.job ? { label: p.job.label, kind: p.job.kind, spot: p.job.spot ?? null, start: p.job.start, end: p.job.end, days: p.job.days, sells: p.job.sells ?? [] } : ne[p.id] ? { label: ne[p.id], kind: "free", spot: null, start: 0, end: 0, days: 0, sells: [] } : null,
    // halı sahanın müdavimleri maç olunca gelip oynar
    ...(p.hobbies.includes("halisaha") ? { pitch: true } : {}),
  }));
  const keep = ["BIO", "FIRST_MEET", "SMALL", "LORE", "NEWS_LEAD", "NO_MORE", "BUY_OK", "BUY_POOR", "INTRO", "INTRO_FREE", "PARCEL", "JOB_OFFER", "JOB_NONE", "JOB_BUSY", "JOB_TIRED", "GIVE_OK", "FISH_SOLD", "TREAT_OK", "TREAT_AGAIN", "OWN", "SEASON_TALK", "REMARK"];
  const data = Object.fromEntries(keep.filter((k) => lines[k] !== undefined).map((k) => [k, own(lines[k])]));
  const fold = (t) => t.replace(/[çğıöşüâÇĞİÖŞÜÂ]/g, (c) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", Ç: "C", Ğ: "G", İ: "I", Ö: "O", Ş: "S", Ü: "U", Â: "A" })[c]);
  // İngilizce ve Lehçe metinde sakin adları Türkçeye özgü harfler olmadan yazılır.
  const names = roster.map((r) => r.title).filter((t) => fold(t) !== t).map((t) => [t, fold(t), fold(t)]);
  return `// Bu dosya scripts/daramcik-lines-build.mjs ile Social Engine'den üretilir; elle düzenlenmez.
// Kaynak: src/games/social-engine/world/people.ts ve world/lines.ts. Herkes yetişkin ve kurgusaldır.
export const RESIDENTS = ${JSON.stringify(roster)};
export const ITEMS = ${JSON.stringify(own(people.ITEMS))};
export const LINES = ${JSON.stringify(data)};
export const NAME_ROWS = ${JSON.stringify(names)};
`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const next = await renderLines();
  const current = await readFile(resolve(root, OUTPUT), "utf8").catch(() => null);
  if (process.argv.includes("--check")) {
    if (current !== next) {
      console.error(`${OUTPUT} Social Engine verisiyle uyumsuz; node scripts/daramcik-lines-build.mjs çalıştır.`);
      process.exit(1);
    }
    console.log("Daramcık satırları güncel.");
  } else {
    await writeFile(resolve(root, OUTPUT), next);
    console.log(`${OUTPUT} yazıldı (${next.length} bayt).`);
  }
}
