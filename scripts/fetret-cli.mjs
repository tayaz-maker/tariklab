#!/usr/bin/env node
// FETRET terminal oyunu. Çekirdek motoru arayüzsüz, baştan sona oynatır.
//   node scripts/fetret-cli.mjs --sehzade mehmed            (elle oyna)
//   node scripts/fetret-cli.mjs --sehzade musa --bot        (bot baştan sona oynar)
// Seçenekler: --mod tarihi|alternatif  --zorluk celebi|sehzade|padisah  --tohum <metin>
//             --kayit <dosya> (varsa yükler, her mevsim sonunda kaydeder)  --sessiz (olağan işleri gizler)
import { createInterface } from "node:readline";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { M, veri, SEHZADELER, MODLAR } from "./fetret-veri.mjs";

const arg = (ad, varsayilan = null) => {
  const i = process.argv.indexOf(`--${ad}`);
  return i < 0 ? varsayilan : (process.argv[i + 1] ?? true);
};
const bayrak = (ad) => process.argv.includes(`--${ad}`);

const sehzade = arg("sehzade", "mehmed");
const mod = arg("mod", "tarihi");
const zorluk = arg("zorluk", "sehzade");
const tohum = arg("tohum", "fetret");
const kayitDosyasi = arg("kayit");
if (!SEHZADELER.includes(sehzade) || !MODLAR.includes(mod) || !veri.zorluk[zorluk]) {
  console.error(
    `Kullanım: --sehzade ${SEHZADELER.join("|")} --mod ${MODLAR.join("|")} --zorluk ${Object.keys(veri.zorluk).join("|")} [--tohum x] [--bot] [--kayit dosya] [--sessiz]`,
  );
  process.exit(2);
}

const ETIKET = { tarihte_olan: "[tarihte olan]", alternatif: "[alternatif]" };
const OLAGAN = new Set([
  "vergi",
  "asker",
  "ucretli",
  "lutuf",
  "elci",
  "imar",
  "divan",
  "atama",
  "siyaset",
  "tedbir",
  "intikal",
]);
let yazilan = 0;

function gunluguDok(durum) {
  for (; yazilan < durum.gunluk.length; yazilan++) {
    const g = durum.gunluk[yazilan];
    if (g.gizli && g.kim !== durum.oyuncu) continue; // rakiplerin gizli tertipleri oyuncuya görünmez
    if (bayrak("sessiz") && OLAGAN.has(g.tip) && g.kim !== durum.oyuncu) continue;
    const ek = [ETIKET[g.etiket], g.celiski ? "[kaynaklar çelişiyor]" : null]
      .filter(Boolean)
      .join(" ");
    console.log(`  ${g.zaman.padEnd(14)} ${g.metin}${ek ? " " + ek : ""}`);
  }
}

function durumuYaz(durum) {
  const o = M.ozet(durum, veri);
  console.log(
    `\n=== Tur ${o.turNo}/${o.turSayisi} · ${o.zaman} · divan eylemi: ${o.ep}/${o.epToplam} · ordu hamlesi: ${o.orduHakki ? "var" : "yapıldı"} ===`,
  );
  for (const [id, s] of Object.entries(o.sehzadeler)) {
    const ben = id === o.oyuncu ? "►" : " ";
    if (!s.hayatta) {
      console.log(`${ben} ${s.ad.padEnd(14)} öldü`);
      continue;
    }
    const yer =
      s.durum === "hukumdar"
        ? `ordu ${veri.bolge[s.konum]?.ad ?? "-"}; iller: ${s.iller.map((b) => veri.bolge[b].ad).join(", ") || "yok"}`
        : s.durum === "surgun"
          ? `${s.emanet ? "rehine" : "sürgün"}: ${veri.aktor[s.saray].ad}`
          : `tutsak: ${veri.sehzade[s.tutan].ad} elinde`;
    const m = s.mesruiyet;
    console.log(
      `${ben} ${s.ad.padEnd(14)} asker ${String(s.asker).padStart(3)}/${String(s.orduTavani).padStart(2)} · akçe ${String(s.akce).padStart(3)} (${s.gelir >= s.gider ? "+" : ""}${(s.gelir - s.gider).toFixed(1)}) · ` +
        `hanedan ${Math.round(m.hanedan)} ulema ${Math.round(m.ulema)} gazi ${Math.round(m.gazi)} halk ${Math.round(m.halk)} · kan ${s.kan} · ${yer}`,
    );
  }
  for (const k of o.kusatmalar)
    console.log(
      `  kuşatma: ${veri.bolge[k.bolge].ad} (${veri.sehzade[k.kim].ad}; ilerleme ${k.ilerleme}/${k.gereken})`,
    );
  for (const t of o.tertipler)
    console.log(`  tertibin: ${t.metin} (%${Math.round(t.guc)}${t.hazir ? ", hazır" : ""})`);
}

function sonucuYaz(durum) {
  const s = durum.sonuc;
  console.log(
    `\n### SONUÇ: ${{ zafer: "ZAFER", olum: "ÖLÜM", fetret: "FETRET SÜRÜYOR" }[s.durum]} (${M.turAdi(Math.min(s.tur, M.TUR_SAYISI - 1))}) ###`,
  );
  const sapma = M.tarihtenSapma(durum, veri);
  if (sapma.length) {
    console.log("Tarihten sapmalar:");
    for (const x of sapma) console.log(`  - ${x.metin}`);
  }
  console.log(
    `İstatistik: ${durum.istatistik.muharebe} muharebe, ${durum.istatistik.kusatma} kuşatma, ${durum.istatistik.saf} saf değişimi, ${durum.istatistik.tertip} tertip, ${durum.istatistik.isyan} isyan; ${durum.gorulenKartlar.length} olay kartı.`,
  );
}

function kararMetni(durum, b) {
  if (b.tip === "esir")
    return {
      baslik: `${veri.sehzade[b.esir].ad} elinde. Ne yapacaksın?`,
      secenekler: b.secenekler.map((id) => ({
        id,
        metin: {
          oldur: "Boğdurt (kardeş kanı)",
          hapset: "Kalede göz hapsine al",
          saliver: "Ant içirip salıver",
        }[id],
      })),
    };
  if (b.tip === "ahit") {
    return {
      baslik:
        `${veri.sehzade[b.kimden].ad} sana ${M.AHIT_ADI[b.tur].toLocaleLowerCase("tr")} öneriyor.` +
        (b.olay ? ` (${veri.olay[b.olay].ad})` : ""),
      secenekler: b.secenekler.map((id) => ({
        id,
        metin: id === "kabul" ? "Kabul et" : "Geri çevir",
      })),
    };
  }
  const kart = veri.kart[b.kart];
  const ek = [ETIKET[kart.etiket], kart.celiski ? "[kaynaklar çelişiyor]" : null]
    .filter(Boolean)
    .join(" ");
  return {
    baslik: `OLAY: ${kart.baslik} ${ek}\n  ${kart.metin}\n  Kaynak: ${kart.kaynak.join(", ")}${kart.kaynakNotu ? " — " + kart.kaynakNotu : ""}`,
    secenekler: b.secenekler.map((id) => {
      const sec = kart.secenekler.find((x) => x.id === id);
      return { id, metin: `${sec.metin} ${ETIKET[sec.etiket]}` };
    }),
  };
}

function kaydet(durum) {
  if (kayitDosyasi) writeFileSync(kayitDosyasi, M.kayitMetni(durum));
}

let durum;
if (kayitDosyasi && existsSync(kayitDosyasi)) {
  durum = M.kayittanYukle(readFileSync(kayitDosyasi, "utf8"), veri);
  console.log(`Kayıt yüklendi: ${kayitDosyasi}`);
} else {
  durum = M.yeniOyun(veri, { sehzade, mod, zorluk, tohum });
}
console.log(
  `FETRET · ${veri.sehzade[durum.oyuncu].ad} · ${durum.mod === "tarihi" ? "tarihî mod" : "alternatif mod"} · ${veri.zorluk[durum.zorluk].ad} · tohum "${durum.tohum}"`,
);

if (bayrak("bot")) {
  while (!durum.sonuc) {
    durum = M.botAdimi(durum, veri);
    gunluguDok(durum);
    kaydet(durum);
  }
  durumuYaz(durum);
  sonucuYaz(durum);
} else {
  await elleOyna();
}

/** Elle oyun: kararlar ve eylemler numarayla verilir. */
async function elleOyna() {
  // Girdi satır satır kuyruğa alınır: klavyeden de, dosyadan ya da borudan da (betikli oyun, testler) aynı çalışır.
  // Girdi biterse bekleyen soru "çık" sayılır; oyun kaydedilip düzgünce kapanır.
  const terminal = Boolean(process.stdin.isTTY);
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal });
  const satirlar = [];
  let bekleyenSoru = null;
  let girdiBitti = false;
  rl.on("line", (satir) => {
    if (!bekleyenSoru) return void satirlar.push(satir.trim());
    const coz = bekleyenSoru;
    bekleyenSoru = null;
    coz(satir.trim());
  });
  rl.on("close", () => {
    girdiBitti = true;
    bekleyenSoru?.("ç");
    bekleyenSoru = null;
  });
  const sor = (soru) => {
    process.stdout.write(soru);
    if (satirlar.length) {
      const yanit = satirlar.shift();
      if (!terminal) console.log(yanit);
      return Promise.resolve(yanit);
    }
    if (girdiBitti) {
      console.log("");
      return Promise.resolve("ç");
    }
    return new Promise((coz) => {
      bekleyenSoru = (yanit) => {
        if (!terminal) console.log(yanit);
        coz(yanit);
      };
    });
  };
  gunluguDok(durum);
  dongu: while (!durum.sonuc) {
    while (durum.bekleyen.length && !durum.sonuc) {
      const k = kararMetni(durum, durum.bekleyen[0]);
      console.log(`\n${k.baslik}`);
      k.secenekler.forEach((s, i) => console.log(`  ${i + 1}) ${s.metin}`));
      const yanit = await sor("Kararın (numara, ç: çık): ");
      if (yanit === "ç") break dongu;
      const sec = k.secenekler[Number(yanit) - 1];
      if (!sec) continue;
      const r = M.kararVer(durum, veri, sec.id);
      if (!r.sonuc.tamam) console.log(`  ! ${r.sonuc.hata}`);
      durum = r.durum;
      gunluguDok(durum);
    }
    if (durum.sonuc) break;
    durumuYaz(durum);
    const liste = M.eylemler(durum, veri);
    const gruplar = {
      ordu: "ORDU (mevsimde bir hamle)",
      divan: "DİVAN (eylem puanı harcar)",
      serbest: "BEDELSİZ",
    };
    let no = 0;
    const sirali = [];
    for (const [sinif, baslik] of Object.entries(gruplar)) {
      const grup = liste.filter((e) => e.sinif === sinif && e.tip !== "bekle");
      if (!grup.length) continue;
      console.log(`  ${baslik}`);
      for (const e of grup) {
        sirali.push(e);
        console.log(`   ${String(++no).padStart(3)}) ${e.metin}`);
      }
    }
    const yanit = await sor("Eylem (numara, b: mevsimi bitir, k: kaydet, ç: çık): ");
    if (yanit === "ç") break;
    if (yanit === "k") {
      kaydet(durum);
      console.log(
        kayitDosyasi
          ? `  Kaydedildi: ${kayitDosyasi}`
          : "  Kayıt dosyası verilmedi (--kayit dosya).",
      );
      continue;
    }
    if (yanit === "b") {
      const r = M.turuBitir(durum, veri);
      if (!r.sonuc.tamam) console.log(`  ! ${r.sonuc.hata}`);
      durum = r.durum;
      gunluguDok(durum);
      kaydet(durum);
      continue;
    }
    const eylem = sirali[Number(yanit) - 1];
    if (!eylem) continue;
    const r = M.oyna(durum, veri, eylem);
    if (!r.sonuc.tamam) console.log(`  ! ${r.sonuc.hata}`);
    durum = r.durum;
    gunluguDok(durum);
  }
  rl.close();
  kaydet(durum);
  if (durum.sonuc) {
    durumuYaz(durum);
    sonucuYaz(durum);
  } else {
    console.log("Oyun yarıda bırakıldı.");
  }
}
