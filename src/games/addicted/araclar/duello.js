// Düello dengesi: üç beceri düzeyinde bot, bütün bahaneler ve maddeler.  node araclar/duello.js [tekrar]
const path = require('path');
global.window = {};
require(path.join(__dirname, '..', 'src', 'duello.js'));
const A = require(path.join(__dirname, '..', 'src', 'engine.js'));
const DL = window.ADX_DUELLO, { AW, AH, OR } = DL;
const TEKRAR = +process.argv[2] || 40, DT = 1 / 60;

// insan benzeri bot: gecikmeli görür, birkaç adım ileri bakar, elini hafif şaşırır
const BECERI = { acemi: { gec: 0.3, ileri: 0.3, sas: 0.42, ac: 0.25 }, orta: { gec: 0.19, ileri: 0.48, sas: 0.2, ac: 0.6 }, usta: { gec: 0.11, ileri: 0.7, sas: 0.07, ac: 1 } };
const YON = [[0, 0]]; for (let i = 0; i < 12; i++) YON.push([Math.cos((i / 12) * Math.PI * 2), Math.sin((i / 12) * Math.PI * 2)]);
function tehlike(D, x, y, t) {
  let c = 0;
  for (const q of D.M) {
    let d = 99; if (D.sis && Math.hypot((q.w ? q.x + q.w / 2 : q.x) - D.o.x, q.y - D.o.y) > D.sis + (q.w || 0) / 2) continue;
    if (q.tip === 'soz') { const X = q.x + q.vx * t, Y = q.y + q.vy * t, nx = Math.max(X, Math.min(x, X + q.w)), ny = Math.max(Y, Math.min(y, Y + q.h)); d = Math.hypot(x - nx, y - ny) - OR; if (D.karanlik && Math.hypot(D.o.x - Math.max(q.x, Math.min(D.o.x, q.x + q.w)), D.o.y - q.y - 3) > 26) d = 99; }
    else if (q.tip === 'tane') { let X = q.x + q.vx * t, Y = q.y + q.vy * t + (q.yer ? 0.5 * q.yer * t * t : 0); if (q.sek && Y > AH - q.r) Y = 2 * (AH - q.r) - Y; d = Math.hypot(x - X, y - Y) - q.r - OR; }
    else if (q.tip === 'hediye') d = Math.hypot(x - q.x, y - q.y - q.vy * t) - 12;
    else if (q.tip === 'balon') d = Math.hypot(x - q.x, y - q.y) - 9;
    else if (q.tip === 'nisan') d = q.t < q.bekle + 0.3 ? Math.hypot(x - q.x, y - q.y) - q.r - OR : 99;
    else if (q.tip === 'catlak') { const dx = x - q.x, dy = y - q.y; d = Math.abs(dx * Math.sin(q.a) - dy * Math.cos(q.a)) - 3.5; }
    else if (q.tip === 'halka') { const r = q.r + q.dr * t, L = Math.hypot(x - q.x, y - q.y), a = Math.abs(((Math.atan2(y - q.y, x - q.x) - q.aci - q.don * t + Math.PI * 7) % (Math.PI * 2)) - Math.PI); d = a < q.bos ? 99 : Math.abs(L - r) - 3; const gx = q.x + Math.cos(q.aci) * r, gy = q.y + Math.sin(q.aci) * r; if (L < r) c += Math.hypot(x - gx, y - gy) * 0.02 * (r < 40 ? 2.2 : 1); }
    else if (q.tip === 'duvar') { const X = q.x + q.vx * t; d = Math.abs(y - q.g) < q.bos - 3 ? 99 : Math.abs(x - X) - 5; if ((q.vx > 0 ? x > X : x < X) && Math.abs(x - X) < 60) c += Math.abs(y - q.g) * 0.03; }
    if (d < 1) c += 9 - d * 2; else if (d < 7) c += (7 - d) * 0.5;
  }
  if (D.iz) for (const q of D.iz) { const yas = D.t + t - q.t; if (yas > 0.95 && yas < 2.7) { const d = Math.hypot(x - q.x, y - q.y) - 4; if (d < 1) c += 8; else if (d < 5) c += (5 - d) * 0.4; } }
  if (D.kapak) { const u = Math.abs(y - D.kapak.c) - (D.kapak.a - 4); if (u > 0) c += 3 + u * 2; }
  return c;
}
function oyna(o, B, zr) {
  const D = DL.kur(o); let yon = [0, 0], son = 0, adimS = 0;
  while (!D.bitti && adimS++ < 60 * 400) {
    son -= DT;
    if (son <= 0) {
      son = B.gec; let en = 1e9;
      for (const [a, b] of YON) {
        let c = (zr() - 0.5) * B.sas * 8;
        for (let t = 0.08; t <= B.ileri; t += 0.13) { const x = Math.max(3, Math.min(AW - 3, D.o.x + a * 70 * t)), y = Math.max(3, Math.min(AH - 3, D.o.y + b * 70 * t)); c += tehlike(D, x, y, t) * (1 - t * 0.6); }
        const x = D.o.x + a * 16, y = D.o.y + b * 16; let nf = 0; for (const q of D.N) nf = Math.max(nf, 1 - Math.hypot(q.x - x, q.y - y) / 90); c -= nf * 5 * B.ac;
        c += (Math.abs(x - AW / 2) / AW + Math.abs(y - AH / 2) / AH) * 0.8; if (a || b) c += 0.15;
        if (c < en) { en = c; yon = [a, b]; }
      }
    }
    DL.adim(D, DT, { x: yon[0], y: yon[1] }); D.olay.length = 0;
  }
  return D;
}
const zar = (a) => () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; };
function olc(o, B) { let m = 0, v = 0, n = 0, c = 0; for (let i = 0; i < TEKRAR; i++) { const D = oyna({ ...o, tohum: 1000 + i * 77 }, B, zar(i * 31 + 7)); m += DL.carpan(D); v += D.vurus; n += D.toplam; c += D.cevap; } return { m: m / TEKRAR, v: v / TEKRAR, n: n / TEKRAR, c: c / TEKRAR }; }
const f = (x) => x.toFixed(2);
let sorun = 0; const TOP = { acemi: [], orta: [], usta: [] };
console.log('bahane'.padEnd(11), 'istek', Object.keys(BECERI).map((k) => k.padEnd(24)).join(''));
for (const b of A.BAHANELER) for (const zor of [40, 80]) {
  const L = Object.entries(BECERI).map(([k, B]) => { const r = olc({ bahane: b.id, soz: b.soz, zor, madde: 'alkol' }, B); TOP[k].push(r.m); return r; });
  console.log(b.id.padEnd(11), String(zor).padEnd(5), L.map((r) => `x${f(r.m)} v${f(r.v)} n${f(r.n)} c${f(r.c)}`.padEnd(24)).join(''));
  if (L[1].m < 1.05 || L[1].m > 1.37 || L[0].m < 0.84) { sorun++; console.log('   ! orta bot hedef dışı'); }
}
console.log('--- sınav geceleri');
for (const n of [7, 14, 21]) { const S = A.SINAV[n], L = Object.values(BECERI).map((B) => olc({ bahane: S.bahane, soz: S.soz, zor: 85, sinav: n, madde: 'alkol' }, B)); console.log(String(n).padEnd(17), L.map((r) => `x${f(r.m)} v${f(r.v)} n${f(r.n)} c${f(r.c)}`.padEnd(24)).join('')); if (L[1].m < 0.85) { sorun++; console.log('   ! sınav çok sert'); } }
console.log('--- maddeler (sadece, istek 60)');
for (const md of Object.keys(DL.TANE)) { const L = Object.values(BECERI).map((B) => olc({ bahane: 'sadece', soz: 'Sadece bu akşam', zor: 60, madde: md }, B)); console.log(md.padEnd(17), L.map((r) => `x${f(r.m)} v${f(r.v)}`.padEnd(24)).join('')); }
console.log('--- hazırlık farkı (orta bot, bahane karışık, istek 80)');
for (const [ad, ek] of [['hazırlıksız', {}], ['HALT dördü', { halt: { ac: 1, ofke: 1, yalniz: 1, yorgun: 1 } }], ['sponsor', { dost: { sponsor: 1 } }], ['partner', { dost: { partner: 1 } }], ['grup', { dost: { grup: 1 } }], ['hepsi', { dost: { sponsor: 1, partner: 1, grup: 1 }, cevapVar: 1 }], ['sakin mod', { sakin: 1 }], ['nitelikler 1', { nit: { beden: 1, zihin: 1, irade: 1 } }], ['nitelikler 8', { nit: { beden: 8, zihin: 8, irade: 8 } }]]) { let m = 0, v = 0; const L = A.BAHANELER; for (const b of L) { const r = olc({ bahane: b.id, soz: b.soz, zor: 80, madde: 'alkol', ...ek }, BECERI.orta); m += r.m / L.length; v += r.v / L.length; } console.log(ad.padEnd(17), `x${f(m)} v${f(v)}`); }
const D0 = DL.kur({ bahane: 'sadece', zor: 60, madde: 'alkol', tohum: 5 }); while (!D0.bitti) DL.adim(D0, DT, {}); console.log('hiç kıpırdamayan:', 'x' + DL.carpan(D0), 'vuruş', D0.vurus);
{ const T = Object.values(BECERI).map((B) => { let t = 0, w = 0; for (let i = 0; i < 12; i++) { const D = oyna({ soz: 'Sadece bu akşam', bahane: 'sadece', madde: 'alkol', zor: 30, sonsuz: A.BAHANELER.map((b) => ({ id: b.id, soz: b.soz })), tohum: 900 + i * 31 }, B, zar(i * 17 + 3)); t += D.t / 12; w += (D.faz + 1) / 12; } return `${t.toFixed(0)} sn ${w.toFixed(1)} dalga`; }); console.log('sonsuz gece', T.join(' · ')); }
const ort = (L) => L.reduce((a, b) => a + b, 0) / L.length; console.log('ortalama', Object.entries(TOP).map(([k, L]) => `${k} x${f(ort(L))}`).join(' · ')); console.log('sorun', sorun); process.exitCode = sorun ? 1 : 0;
