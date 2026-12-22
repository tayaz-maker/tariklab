// Hikâye adımları kaç oyunda bir çıkıyor?
const A = require('../src/engine.js');
const say = {};
for (let t = 1; t <= 30; t++) {
  const s = A.yeniOyun(t, 'alkol', null, { gecmis: 'plaza', huylar: ['okur', 'kaygili'] });
  let g = 0;
  while (!s.bitti && g++ < 40) {
    while (s.bekleyen.length) { const o = A.siradakiOlay(s); say[o.id] = (say[o.id] || 0) + 1; A.olayCoz(s, 0); }
    if (s.bitti) break; A.gunBasla(s);
    for (const id of ['grup', 'sponsor', 'gonullu', 'calis', 'yuruyus']) { const e = A.EYLEMLER.find((x) => x.id === id); if (s.enerji > 0 && A.eylemler(s, e.yer).some((x) => x.id === id)) A.eylemYap(s, id, 1); }
    A.aksamBasla(s); A.aksam(s, 'd', 1); A.gece(s);
    while (s.bekleyen.length && !s.bitti) { const o = A.siradakiOlay(s); say[o.id] = (say[o.id] || 0) + 1; A.olayCoz(s, 0); }
    if (s.bitti) break; A.yeniGun(s);
  }
  say['son_' + (s.bitti && s.bitti.id)] = (say['son_' + (s.bitti && s.bitti.id)] || 0) + 1; say.sev = (say.sev || 0) + s.sev / 30;
}
console.log(['adim1', 'adim1b', 'adim4', 'adim9', 'kaan_ev', 'deniz_sergi', 'deniz_gece', 'deniz_ev', 'nuri_market'].map((k) => k + ':' + (say[k] || 0)).join(' '), Object.entries(say).filter(([k]) => k.startsWith('son_')), 'ort sev', say.sev.toFixed(1));
