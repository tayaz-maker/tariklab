// Her madde için oyun oynat, üretilen tüm metinleri topla, maddeye uymayan kelimeleri ara
const A = require('../src/engine.js');
const SUPHE = {
  bahis: /içt|içki|sarhoş|kafan iyi|kafayı bul|doz|damar|nefes(in)? yavaş|torbacı|mal\b|madde|tolerans|yoksunluk|kriz|ayıl|şişe|kusm|gözbebe|burun|sigara sar|ot\b|esrar|hap|tablet/i,
  porno: /içt|içki|sarhoş|kafan iyi|kafayı bul|doz\b|damar|nefes(in)? yavaş|torbacı|mal\b|madde|ayıl|şişe|kusm|gözbebe|burun|sigara sar|ot\b|esrar|hap|tablet|kullandı|kullanır|kupon|bahis|poşet|\bayık/i,
  ekstazi: /şişe|rakı|tekel|meyhane|iğne|eroin/i, ketamin: /şişe|rakı|tekel|iğne/i, xanax: /şişe|tekel|iğne|torba/i, lirika: /şişe|tekel|iğne/i,
};
const out = {};
for (const md of Object.keys(SUPHE)) {
  const bul = new Map();
  for (let t = 1; t <= 25; t++) {
    let bs = t * 31 + 7; const r = () => { bs = (bs * 1664525 + 1013904223) >>> 0; return bs / 4294967296; };
    const s = A.yeniOyun(t, md); const metin = [];
    const topla = (x) => { if (typeof x === 'string') metin.push(x); };
    let g = 0;
    while (!s.bitti && g++ < 80) {
      while (s.bekleyen.length) { const o = A.siradakiOlay(s); topla(o.metin); o.sec.forEach((c) => { topla(c.ad); topla(c.ac); }); topla(A.olayCoz(s, Math.floor(r() * o.sec.length))); }
      if (s.bitti) break;
      s.sabahNot.forEach(topla); topla(s.sesSabah);
      A.gunBasla(s);
      for (const y of ['ev', 'is', 'sosyal', 'destek', 'park', 'riskli', 'bakkal', 'tel']) A.eylemler(s, y).forEach((e) => { topla(e.ad); topla(e.ac); });
      let k = 0; while (s.enerji > 0 && k++ < 12) { const y = ['ev', 'is', 'sosyal', 'destek', 'park', 'riskli', 'bakkal'][Math.floor(r() * 7)]; const L = A.eylemler(s, y); if (L.length) topla(A.eylemYap(s, L[Math.floor(r() * L.length)].id, 0.9)); }
      for (const m of s.gelen) { topla(m.metin); if (m.cevap == null) { const op = A.mesajSecenek(s, m); op.forEach((o) => topla(o.ad)); topla(A.mesajCevapla(s, m.no, op.findIndex((x) => !x.kapali))); } }
      A.aksamBasla(s);
      try { const ss = A.sesSecenek(s, 1); ss && ss.forEach((o) => topla(o.ad)); } catch (e) {}
      topla(s.ses && s.ses[s.bugunBahane] && s.ses[s.bugunBahane].metin);
      const sonuc = A.aksam(s, ['d', 'k', 'u'][Math.floor(r() * 3)], 0.9); if (sonuc && sonuc.satirlar) sonuc.satirlar.forEach(topla);
      A.gece(s);
      while (s.bekleyen.length && !s.bitti) { const o = A.siradakiOlay(s); topla(o.metin); o.sec.forEach((c) => { topla(c.ad); topla(c.ac); }); topla(A.olayCoz(s, Math.floor(r() * o.sec.length))); }
      if (s.bitti) break; A.yeniGun(s);
    }
    s.log.forEach((l) => topla(l.t));
    if (s.bitti) { topla(s.bitti.ad); topla(s.bitti.metin); (s.bitti.satirlar || []).forEach(topla); }
    for (const x of metin) { const c = A.coz ? x : x; if (SUPHE[md].test(x)) bul.set(x.slice(0, 170), (bul.get(x.slice(0, 170)) || 0) + 1); }
  }
  out[md] = [...bul.entries()].sort((a, b) => b[1] - a[1]);
}
for (const [md, L] of Object.entries(out)) { console.log('\n=====', md, L.length); L.slice(0, 60).forEach(([x, n]) => console.log(n, '|', x)); }
