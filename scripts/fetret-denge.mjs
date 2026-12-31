// FETRET bot denge ölçümü: her şehzadeyi oyuncu koltuğunda, kurallarla oynayan botla baştan sona oynatır.
// Kullanım: node scripts/fetret-denge.mjs [--oyun 1000] [--zorluk sehzade] [--sehzade musa] [--tohum denge] [--cikti rapor.json]
//          node scripts/fetret-denge.mjs --gozlemci [--oyun 1200]   (Gözlemci kipi: dört şehzadeyi de yapay zekâ oynatır)
// Oyunlar Tarihi Akış kiplerine (Sıkı, Esnek, Serbest) eşit bölünür: her (şehzade, kip) çifti için --oyun/kip sayısı oyun. Aynı tohum aynı sonucu verir.
// --tam-adet distributes the exact total across flows, keeping the legacy
// sampling plan by default. --kayit-dizini DIR --ornek N saves the first
// N full results per flow and prince for byte comparisons across revisions.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { M, veri } from "./fetret-veri.mjs";

const arg = (ad, varsayilan) => {
  const i = process.argv.indexOf(`--${ad}`);
  return i > 0 ? process.argv[i + 1] : varsayilan;
};
const oyunSayisi = Number(arg("oyun", "1000"));
const zorluk = arg("zorluk", "sehzade");
const tohum = arg("tohum", "denge");
const yalniz = arg("sehzade", null);
// --senaryo tarihi | alternatif: o senaryonun başlangıcı ve izinli kipleriyle ölçer (verilmezse eski düzen: üç kip).
const senaryo = arg("senaryo", null);
const kipler = senaryo ? veri.senaryo[senaryo].akislar : M.MODLAR;
const sehzadeler = veri.sehzadeSirasi.filter((p) => !yalniz || p === yalniz);

const yuzde = (n, t) => (t ? Math.round((1000 * n) / t) / 10 : 0);
const medyan = (liste) => (liste.length ? [...liste].sort((a, b) => a - b)[liste.length >> 1] : null);

export function olc({ sehzade, mod, adet, zorluk: z = "sehzade", tohum: t = "denge", senaryo = null, veri: v = veri, oyunSonu }) {
  const r = { sehzade, mod, oyun: 0, zafer: 0, olum: 0, fetret: 0, yenilgi: 0, hedefZaferi: 0, bitis: [], olumYili: {}, katil: {}, olumSebebi: {}, topraksizOlum: 0, enCokIl: [], sonIl: [], hayattaKalan: [], zaferMevsimi: [] };
  for (let i = 0; i < adet; i++) {
    const d = M.botOyunu(v, { sehzade, mod, zorluk: z, tohum: `${t}-${i}`, senaryo });
    oyunSonu?.(d, i);
    const s = d.sehzadeler[sehzade];
    r.oyun += 1;
    r[d.sonuc.durum] += 1;
    if (d.sonuc.alt === "hedef") r.hedefZaferi += 1;
    r.bitis.push(d.sonuc.tur);
    const yillar = d.gunluk.filter((g) => g.tip === "yil_sonu");
    r.enCokIl.push(Math.max(0, ...yillar.map((g) => g.veri.tablo[sehzade]?.il ?? 0)));
    r.sonIl.push(Object.values(d.bolgeler).filter((b) => b.sahip === sehzade).length);
    r.hayattaKalan.push(veri.sehzadeSirasi.filter((q) => d.sehzadeler[q].durum !== "olu").length);
    if (d.sonuc.durum === "zafer") r.zaferMevsimi.push(d.sonuc.tur);
    if (d.sonuc.durum === "olum") {
      const o = s.olum ?? {};
      const yil = 1402 + Math.ceil((Math.min(d.sonuc.tur, veri.sabit.turSayisi - 1) + 1) / 4);
      r.olumYili[yil] = (r.olumYili[yil] ?? 0) + 1;
      r.katil[o.fail ?? "bilinmiyor"] = (r.katil[o.fail ?? "bilinmiyor"] ?? 0) + 1;
      r.olumSebebi[o.sebep ?? "bilinmiyor"] = (r.olumSebebi[o.sebep ?? "bilinmiyor"] ?? 0) + 1;
      if (r.sonIl.at(-1) === 0) r.topraksizOlum += 1;
    }
  }
  return r;
}

export function ozetle(r) {
  return {
    sehzade: r.sehzade,
    mod: r.mod,
    oyun: r.oyun,
    zafer: yuzde(r.zafer, r.oyun),
    olum: yuzde(r.olum, r.oyun),
    fetret: yuzde(r.fetret, r.oyun),
    yenilgi: yuzde(r.yenilgi, r.oyun),
    hedefZaferi: yuzde(r.hedefZaferi, r.oyun),
    medyanBitis: medyan(r.bitis),
    medyanZafer: medyan(r.zaferMevsimi),
    medyanEnCokIl: medyan(r.enCokIl),
    ortHayatta: Math.round((10 * r.hayattaKalan.reduce((a, b) => a + b, 0)) / r.oyun) / 10,
    olumYili: r.olumYili,
    katil: r.katil,
    olumSebebi: r.olumSebebi,
  };
}

// Yol karşılaştırması URL ile değil dosya yoluyla yapılır: klasör adında boşluk varken URL kodlanır ve eşleşmezdi.
/**
 * Gözlemci kipi ölçümü: her kipte `adet` oyun; koltuk dört şehzade arasında döner (koltuk etkisi ortalanır).
 * Dönen: kip başına kazanan dağılımı (yüzde) ve kimsenin kazanmadığı oyunların payı.
 */
export function gozlemciOlc({ mod, adet, tohum: t = "gozlemci", senaryo = null }) {
  const r = { mod, oyun: 0, fetret: 0, kazanan: Object.fromEntries(veri.sehzadeSirasi.map((p) => [p, 0])), bitis: [] };
  for (let i = 0; i < adet; i++) {
    const d = M.gozlemciOyunu(veri, { sehzade: veri.sehzadeSirasi[i % veri.sehzadeSirasi.length], mod, tohum: `${t}-${i}`, senaryo });
    r.oyun += 1;
    if (d.sonuc.kazanan) r.kazanan[d.sonuc.kazanan] += 1;
    else r.fetret += 1;
    r.bitis.push(d.sonuc.tur);
  }
  return { mod, oyun: r.oyun, fetret: yuzde(r.fetret, r.oyun), kazanan: Object.fromEntries(Object.entries(r.kazanan).map(([p, n]) => [p, yuzde(n, r.oyun)])), medyanBitis: medyan(r.bitis) };
}

const calisan = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (calisan && process.argv.includes("--gozlemci")) {
  const satirlar = kipler.map((mod) => gozlemciOlc({ mod, adet: Math.ceil(oyunSayisi / kipler.length), tohum, senaryo }));
  console.log(`FETRET gözlemci ölçümü · tohum ${tohum} · ${satirlar.reduce((a, x) => a + x.oyun, 0)} oyun`);
  for (const x of satirlar) console.log(`${M.AKIS[x.mod].ad.padEnd(8)} ${x.oyun} oyun: ${veri.sehzadeSirasi.map((p) => `${p} %${x.kazanan[p]}`).join(" · ")} · fetret %${x.fetret} · medyan bitiş ${x.medyanBitis}`);
  if (arg("cikti", null)) writeFileSync(arg("cikti"), JSON.stringify({ tohum, gozlemci: satirlar }, null, 2));
} else if (calisan) {
  const bas = Date.now();
  const tamAdet = process.argv.includes("--tam-adet");
  const dizin = arg("kayit-dizini", null);
  const ornek = Number(arg("ornek", "1"));
  if (dizin) mkdirSync(dizin, { recursive: true });
  const olcumler = [];
  for (const sehzade of sehzadeler) for (const [j, mod] of kipler.entries()) {
    const adet = tamAdet
      ? Math.floor(oyunSayisi / kipler.length) + Number(j < oyunSayisi % kipler.length)
      : Math.ceil(oyunSayisi / kipler.length);
    if (!adet) continue;
    const oyunSonu = dizin ? (d, i) => {
      if (i < ornek) writeFileSync(resolve(dizin, `${sehzade}-${mod}-${i}.json`), JSON.stringify(d));
    } : null;
    olcumler.push(olc({ sehzade, mod, adet, zorluk, tohum, senaryo, oyunSonu }));
  }
  const satirlar = olcumler.map(ozetle);
  const toplam = {};
  for (const p of sehzadeler) {
    const satir = olcumler.filter((x) => x.sehzade === p);
    const say = (alan) => satir.reduce((a, x) => a + x[alan], 0);
    const n = say("oyun");
    toplam[p] = { oyun: n, zafer: yuzde(say("zafer"), n), olum: yuzde(say("olum"), n), fetret: yuzde(say("fetret"), n) };
  }
  console.log(`FETRET denge ölçümü · zorluk ${zorluk} · tohum ${tohum} · ${satirlar.reduce((a, x) => a + x.oyun, 0)} oyun · ${Math.round((Date.now() - bas) / 1000)} sn`);
  console.log("şehzade/kip          oyun  zafer%  ölüm%  fetret%  medyan bitiş  medyan en çok il  ort. hayatta");
  for (const x of satirlar) console.log(`${`${x.sehzade}/${x.mod}`.padEnd(20)} ${String(x.oyun).padStart(4)}  ${String(x.zafer).padStart(6)}  ${String(x.olum).padStart(5)}  ${String(x.fetret).padStart(7)}  ${String(x.medyanBitis).padStart(12)}  ${String(x.medyanEnCokIl).padStart(16)}  ${String(x.ortHayatta).padStart(12)}`);
  for (const [p, t] of Object.entries(toplam)) console.log(`${p.padEnd(10)} toplam ${t.oyun}: zafer %${t.zafer} · ölüm %${t.olum} · fetret %${t.fetret}`);
  for (const x of satirlar) console.log(`${x.sehzade}/${x.mod} ana hedefle zafer %${x.hedefZaferi} · meşruiyet çöküşü %${x.yenilgi}`);
  for (const x of satirlar) console.log(`${x.sehzade}/${x.mod} ölüm yılı ${JSON.stringify(x.olumYili)} · eliyle ${JSON.stringify(x.katil)} · ${JSON.stringify(x.olumSebebi)}`);
  if (arg("cikti", null)) writeFileSync(arg("cikti"), JSON.stringify({ zorluk, tohum, satirlar, toplam }, null, 2));
}
