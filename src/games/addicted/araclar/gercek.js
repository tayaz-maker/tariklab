// Gerçekçilik denetimi: yoksunluk takvimi, para ölçeği, destek hatları, tedarik/doz izi. "sorun 0" beklenir.
// Dayanaklar: DSÖ kapalı kurum arınma kılavuzu (2009), esrar yoksunluğu derlemesi (Addiction, 2022), net asgari ücret 2026: 28.075,50 TL.
const fs = require('fs'), path = require('path');
const A = require('../src/engine.js'), M = A.IC.MADDELER;
const sorun = []; const bak = (ok, t) => { if (!ok) sorun.push(t); };
const kaynak = Object.fromEntries(['engine', 'icerik', 'argo', 'ui'].map((f) => [f, fs.readFileSync(path.join(__dirname, '../src', f + '.js'), 'utf8')]));
kaynak.html = fs.readFileSync(path.join(__dirname, '../src/index.html'), 'utf8');

// 1) yoksunluk: her maddenin kendi takvimi; zirve günü ve süresi bilinen aralıkta
const ARALIK = { alkol: [1, 3, 5, 7], esrar: [2, 6, 7, 21], bonzai: [1, 3, 5, 10], kokain: [1, 3, 5, 10], eroin: [2, 3, 5, 10], buz: [1, 3, 7, 14], ekstazi: [2, 4, 5, 10], ketamin: [1, 3, 5, 14], xanax: [1, 14, 8, 28], lirika: [1, 4, 5, 10], bahis: [1, 4, 5, 21], porno: [1, 3, 5, 14] };
for (const [id, m] of Object.entries(M)) {
  const y = m.yoks, g = m.dil.ysg, r = ARALIK[id];
  bak(r, `${id}: aralık tanımlı değil`); if (!r) continue;
  bak(Array.isArray(y) && y.length === g.length, `${id}: şiddet ve belirti sayısı farklı`);
  bak(Math.abs(y.reduce((a, b) => a + b, 0) - 3.2) < 0.05, `${id}: toplam yük dengeden saptı`);
  const zirve = y.indexOf(Math.max(...y)) + 1;
  bak(zirve >= r[0] && zirve <= r[1], `${id}: zirve ${zirve}. gün, beklenen ${r[0]}–${r[1]}`);
  bak(y.length >= r[2] && y.length <= r[3], `${id}: ${y.length} gün sürüyor, beklenen ${r[2]}–${r[3]}`);
  bak(m.seyir && m.seyir.length > 40, `${id}: seyir metni yok`);
}
for (const id of ['alkol', 'xanax', 'lirika']) bak(/[Bb]irden kesmek nöbet/.test(M[id].seyir), `${id}: nöbet uyarısı yok`);

// 2) nöbet uyarısı olaydan önce gelir
{ const s = A.yeniOyun(3, 'alkol'); s.bag.alkol = 80; s.tolerans = 80; bak(A.nobetRiski(s) === 'alkol', 'alkolde nöbet riski görünmüyor'); s.detoks = 5; bak(!A.nobetRiski(s), 'AMATEM riski kaldırmıyor'); }

// 3) para ölçeği: ekranda 2026 fiyatları
const tl = (n) => +A.TL(n).replace(/[^\d−]/g, '').replace('−', '-');
bak(A.TL(1200) === '12.000₺' && A.TL(-150) === '−1.500₺' && A.TL(0) === '0₺', 'TL biçimi bozuk');
const FIYAT = { simit: [20, 50], cikolata: [40, 120], nane: [20, 80], enerji: [50, 150], cicek: [300, 1500], baklava: [700, 2500], defter: [60, 300], kulaklik: [1500, 6000], ayakkabi: [3000, 9000], kitap: [150, 700], satranc: [200, 900], kondom: [25, 80] };
for (const [id, u] of Object.entries(A.URUN)) { if (!u.yer) continue; /* satılmayan hatıra eşyası */ const r = FIYAT[id]; bak(r, `${id}: fiyat aralığı tanımlı değil`); if (r) bak(tl(u.fiyat) >= r[0] && tl(u.fiyat) <= r[1], `${id}: ${A.TL(u.fiyat)} aralık dışı`); }
{ const s = A.yeniOyun(5, 'alkol'); let ay = 0; for (let g = 0; g < 22; g++) ay += 205 * (0.55 + s.perf / 155); bak(tl(ay) > 28075 && tl(ay) < 90000, `aylık maaş ${A.TL(ay)} gerçek dışı`); bak(tl(s.kira * 4.3) > 15000 && tl(s.kira * 4.3) < 48000, `aylık kira payı ${A.TL(s.kira * 4.3)} gerçek dışı`); }
// elle yazılmış tutarlar da ekran ölçeğinde olmalı: 100₺ altı ya da binden küçük tekil tutar kalmasın
const SERBEST = ['49,90₺', '500₺'];
for (const f of ['engine', 'icerik', 'argo', 'ui']) for (const m of kaynak[f].matchAll(/(\d[\d.,]*)₺/g)) if (!SERBEST.includes(m[0])) { const v = +m[1].replace(/\./g, '').replace(',', '.'); bak(v >= 200 && v % 10 === 0, `${f}: elle yazılmış ${m[0]}`); }

// 4) destek hatları her giriş noktasında
for (const [ad, t] of [['alt bilgi', kaynak.html], ['arayüz', kaynak.ui], ['ölüm sonu', A.SON_METIN.olum.metin.join(' ')]]) for (const h of ['112', '115 YEDAM', 'ALO 191']) bak(t.includes(h), `${ad}: ${h} yok`);
bak(/TCK 192\/4/.test(kaynak.ui), 'tedaviye başvurana ceza verilmediği bilgisi yok');

// 5) tedarik ve doz izi; riskli yerde çocuk
for (const f of ['engine', 'icerik', 'argo']) {
  for (const re of [/Telegram(?! grubu kapandı| ya da WhatsApp)/i, /\bdark ?web\b/i, /\d+\s?(mg|gr|gram|ml)\b/i, /(yarım|bir|iki|üç|birkaç) (tablet|kapsül|hap)\b/i, /(yarım|bir|iki|üç|birkaç) \[\[(hap|kapsül)\]\]/i, /[Mm]ahalledeki (çocu|genç)/, /on (altı|yedi) yaşında/]) { const m = kaynak[f].match(re); bak(!m, `${f}: "${m && m[0]}"`); }
}
sorun.forEach((x) => console.log('- ' + x));
console.log(`gerçekçilik: ${Object.keys(M).length} madde, ${Object.keys(A.URUN).length} ürün · sorun ${sorun.length}`);
process.exit(sorun.length ? 1 : 0);
