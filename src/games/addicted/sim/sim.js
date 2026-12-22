// Denge simülasyonu: farklı oyuncu stratejileri × N koşu
const A = require('../src/engine.js');
let bs = 1;
const br = () => { bs = (bs * 1664525 + 1013904223) >>> 0; return bs / 4294967296; };
const beceri = (lo, hi) => () => lo + br() * (hi - lo);

function oyna(bot, tohum, mult, madde) {
  const s = A.yeniOyun(tohum, madde || process.env.MADDE || 'alkol');
  let guard = 0;
  while (!s.bitti && guard++ < 200) {
    // sabah olayları
    while (s.bekleyen.length) A.olayCoz(s, bot.olay(s, A.siradakiOlay(s)));
    if (s.bitti) break;
    A.gunBasla(s); cevapla(bot, s);
    while (s.enerji > 0) {
      const id = bot.eylem(s);
      if (!id) break;
      const e = A.EYLEMLER.find((x) => x.id === id);
      if (!A.eylemYap(s, id, e.mini ? mult() : 0.8)) break;
      cevapla(bot, s);
    }
    A.aksamBasla(s);
    const ak = bot.aksam(s);
    if (typeof ak === 'object') A.aksam(s, ak.secim, mult(), ak); else A.aksam(s, ak, mult());
    A.gece(s);
    while (s.bekleyen.length && !s.bitti) A.olayCoz(s, bot.olay(s, A.siradakiOlay(s)));
    if (s.bitti) break;
    A.yeniGun(s);
  }
  return s;
}
function cevapla(bot, s) {
  for (const m of s.gelen) if (m.cevap == null) {
    const op = A.mesajSecenek(s, m);
    let i = bot.mesaj ? bot.mesaj(s, m, op) : 0;
    if (i < 0 || !op[i] || op[i].kapali) i = op.findIndex((x) => !x.kapali);
    A.mesajCevapla(s, m.no, i);
  }
}
const ok = (s, id) => A.eylemler(s, A.EYLEMLER.find((e) => e.id === id).yer).some((e) => e.id === id);
const ilk = (s, ...ids) => ids.find((id) => ok(s, id));

const BOTLAR = {
  naifDiren: { aksam: () => 'd', eylem: (s) => ilk(s, 'calis', 'dinlen', 'yuruyus'), olay: () => 0 },
  naifKullan: { aksam: () => 'u', eylem: (s) => ilk(s, 'calis', 'mesai', 'dinlen', 'yuruyus'), olay: () => 1 },
  kontrollu: { aksam: () => 'k', eylem: (s) => ilk(s, 'calis', 'yuruyus', 'dinlen'), olay: () => 1 },
  akilliAyik: {
    aksam: () => 'd',
    eylem(s) {
      const n = s.bugun.length;
      if (s.bugun.length === 0 && s.yoksunluk >= 0.6 && ok(s, 'amatem')) return 'amatem';
      if (!s.bugun.some((x) => x === 'calis' || x === 'isara') && ok(s, 'calis')) return 'calis';
      if (ok(s, 'yemek') && s.para > 150) return 'yemek';
      if (s.istek >= 50 && ok(s, 'dalga')) return 'dalga';
      if (s.istek >= 50 && ok(s, 'terapi') && s.para > 900 && !s.bugun.includes('terapi')) return 'terapi';
      if (s.istek >= 40 && ok(s, 'grup')) return 'grup';
      if (s.saglik < 50 && ok(s, 'dinlen')) return 'dinlen';
      if (ok(s, 'partner')) return 'partner';
      if (s.para < 600 && ok(s, 'mesai')) return 'mesai';
      return ilk(s, 'yuruyus', 'dalga', 'dinlen', 'aileara');
    },
    mesaj: (s, m, op) => op.findIndex((x) => /Evde|akşam anlatırım|Zor ama|😂|Gelirim|Yok anne|Görünürüm|olmaz|Silsene|İyileş|Yetişir|Uyuyakaldım|Teşekkür|Engelle|Geleceğim|yokum|Sağ ol|kaydım|Helal|Yürüyüşe/.test(x.ad)),
    olay(s, o) { const i = o.sec.findIndex((x) => /Dürüst|anlat|Gerçeği|İçeri al, anlat|Durumu|Gel$|Doktora|Bu sefer|Kaldığın|Özür|Deniz'e göster|yürüyüşe|Yanına|Pazarlık|Gülümse/.test(x.ad) && !x.kapali); return i < 0 ? 0 : i; },
  },
  akilliMaske: {
    aksam: (s) => (s.istek >= 82 ? 'u' : s.istek >= 58 ? 'k' : 'd'),
    eylem(s) {
      const is = s.kisiler.is, p = s.kisiler.partner;
      if (ok(s, 'calis')) return 'calis';
      if (s.istek > 72 && ok(s, 'dalga')) return 'dalga';
      if (ok(s, 'yemek') && s.para >= 40) return 'yemek';
      if (ok(s, 'izsil') && (p.suphe > 20 || s.kisiler.aile.suphe > 30)) return 'izsil';
      if (ok(s, 'toparla') && (is.suphe > 25 || s.perf < 68)) return 'toparla';
      if (s.stok === 0 && ok(s, 'stok') && s.para > 900) return 'stok';
      if (s.saglik < 55 && ok(s, 'dinlen')) return 'dinlen';
      if (ok(s, 'mesai') && s.saglik > 45) return 'mesai';
      if (p.bag < 55 && ok(s, 'partner')) return 'partner';
      if (s.istek > 55 && ok(s, 'dalga')) return 'dalga';
      return ilk(s, 'dinlen', 'aileara', 'yuruyus', 'partner');
    },
    mesaj: (s, m, op) => op.findIndex((x) => /Evde|Toplantıdaydım|😂|Gelirim|Yok anne|Görünürüm|olmaz|Silsene|İyileş|Yetişir|Doktordaydım|Teşekkür|Ne kadar|Geleceğim/.test(x.ad)),
    olay(s, o) { const i = o.sec.findIndex((x) => /Yalan|rol yap|Ailevi|Yeni bir yalan|emanet|Bu sefer|Doktora|Kabul|Bir şey sat|Özür|Kaldığın|Pazarlık|Gülümse/.test(x.ad) && !x.kapali); return i < 0 ? 0 : i; },
  },
  ikame: {
    aksam: (s) => (s.istek >= 45 ? { secim: 'k', madde: s.madde === 'alkol' ? 'alkol' : 'alkol' } : 'd'),
    eylem(s) { if (ok(s, 'calis')) return 'calis'; if (s.istek > 55 && ok(s, 'dalga')) return 'dalga'; return ilk(s, 'grup', 'partner', 'dinlen', 'yuruyus', 'aileara'); },
    olay: () => 0,
  },
  karistirici: {
    aksam: (s) => ({ secim: s.istek >= 70 ? 'u' : 'k', madde: s.madde, karisim: s.madde === 'alkol' ? 'esrar' : 'alkol' }),
    eylem: (s) => ilk(s, 'calis', 'izsil', 'mesai', 'dinlen', 'yuruyus'),
    olay: () => 0,
  },
  rastgele: {
    mesaj: (s, m, op) => Math.floor(br() * op.length),
    aksam: () => ['d', 'k', 'u'][Math.floor(br() * 3)],
    eylem(s) { const y = A.YERLER[Math.floor(br() * 6)].id; const l = A.eylemler(s, y); return l.length ? l[Math.floor(br() * l.length)].id : null; },
    olay: (s, o) => { const l = o.sec.map((x, i) => (x.kapali ? -1 : i)).filter((i) => i >= 0); return l[Math.floor(br() * l.length)]; },
  },
};

const N = +process.argv[2] || 300;
const sadece = process.argv[3];
for (const [ad, bot] of Object.entries(BOTLAR)) {
  if (sadece && ad !== sadece) continue;
  for (const [bad, m] of [['orta', beceri(0.7, 1.25)], ['iyi', beceri(0.95, 1.35)]]) {
    const sonlar = {}, rut = {}; let gun = 0, para = 0, sag = 0, kay = 0, ist = 0;
    for (let i = 0; i < N; i++) {
      const s = oyna(bot, 1000 + i, m);
      sonlar[s.bitti.id] = (sonlar[s.bitti.id] || 0) + 1;
      rut[s.rutbe] = (rut[s.rutbe] || 0) + 1;
      gun += s.bitti.gun; para += s.para; sag += s.saglik; kay += s.kayma; ist += s.istek;
    }
    const pct = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}:${Math.round((100 * v) / N)}%`).join(' ');
    console.log(`${ad.padEnd(12)} ${bad.padEnd(4)} | gün ${(gun / N).toFixed(1)} para ${Math.round(para / N)} sağlık ${Math.round(sag / N)} istek ${Math.round(ist / N)} kayma ${(kay / N).toFixed(1)}\n   SON: ${pct(sonlar)}\n   RÜTBE: ${pct(rut)}`);
  }
}
if (process.env.TRACE) { const s = A.yeniOyun(7); const bot = BOTLAR[process.env.TRACE]; const m = beceri(0.7, 1.25);
  const orig = A.aksam; let line = [];
  // basit iz: her akşam istek
  const s2 = (function () { const st = A.yeniOyun(7); let g = 0; while (!st.bitti && g++ < 60) { while (st.bekleyen.length) A.olayCoz(st, bot.olay(st, A.siradakiOlay(st))); if (st.bitti) break; A.gunBasla(st); const sab = st.istek; while (st.enerji > 0) { const id = bot.eylem(st); if (!id || !A.eylemYap(st, id, m())) break; } const b = A.aksamBasla(st); const pre = st.istek; A.aksam(st, bot.aksam(st), m()); line.push(`${st.gun}:${sab}>${pre}(${st.bugun.join(',')})`); A.gece(st); while (st.bekleyen.length && !st.bitti) A.olayCoz(st, bot.olay(st, A.siradakiOlay(st))); if (st.bitti) break; A.yeniGun(st); } return st; })();
  console.log(line.join('\n')); }

if (process.env.MATRIS) {
  const N2 = +process.env.MATRIS;
  const botlar = (process.env.BOTLAR || 'naifDiren,naifKullan,kontrollu,akilliAyik,akilliMaske').split(',');
  console.log('madde'.padEnd(8), botlar.map((b) => b.padEnd(34)).join(''));
  for (const md of Object.keys(A.IC.MADDELER)) {
    let row = md.padEnd(8);
    for (const bn of botlar) {
      const m = beceri(0.75, 1.3); const so = {}; let gun = 0;
      for (let i = 0; i < N2; i++) { const s = oyna(BOTLAR[bn], 5000 + i, m, md); so[s.bitti.id] = (so[s.bitti.id] || 0) + 1; gun += s.bitti.gun; }
      const top = Object.entries(so).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k}${Math.round(100 * v / N2)}`).join(' ');
      row += (`g${(gun / N2).toFixed(0)} ` + top).padEnd(34);
    }
    console.log(row);
  }
}
