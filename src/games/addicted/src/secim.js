/* ADDICTED — başlangıç: bağımlılık kadrosu, karakter kılıkları. Seçim ekranlarının sahnesi; metinler ui.js'te. */
(function () {
  'use strict';
  const PX = window.ADX_PIX, SH = window.ADX_SAHNE;
  if (!SH) return;
  const { SAHNE, boya, parla, kis, doku, SesFig } = SH, R = PX.R;

  // aynı Ses, her bağımlılıkta başka yüz ve başka duruş
  const YUZ = {
    alkol: { poz: 'uzan', gul: 1, agiz: 0.12, hiz: 0.7 }, xanax: { poz: 'dur', kirp: 0.5, hiz: 0.4 }, lirika: { poz: 'cagir', kirp: 0.25, gul: 1, hiz: 0.6 },
    esrar: { poz: 'omuz', kirp: 0.56, gul: 1, hiz: 0.45 }, bonzai: { poz: 'yuksel', kizgin: 1, agiz: 0.7, titre: 1.2 }, kokain: { poz: 'kucak', kizgin: 0.7, gul: 1, agiz: 0.28, titre: 0.4, hiz: 1.5 },
    eroin: { poz: 'tut', kirp: 0.64, hiz: 0.35 }, buz: { poz: 'kucak', kizgin: 1, agiz: 0.42, titre: 0.9, hiz: 1.8 }, ekstazi: { poz: 'yuksel', gul: 1, agiz: 0.45, hiz: 1.4 },
    ketamin: { poz: 'fisilda', kirp: 0.3, hiz: 0.5 }, bahis: { poz: 'cagir', gul: 1, kizgin: 0.4, agiz: 0.2 },
    porno: { poz: 'fisilda', kirp: 0.42, gul: 1, hiz: 0.55 },
  };
  const SIRA = Object.keys(YUZ);
  // kadro karesi: yakın plan yüz
  SH.yuz = (id, N) => doku(['yuz', id, N].join('|'), N, N, (q) => {
    const y = YUZ[id] || YUZ.alkol, hex = SH.aura(id), P = boya(q), f = SesFig(100, 124);
    P.gec(0, 0, N, N, PX.gol(hex, 0.74), '#0a0518'); parla(q, N / 2, N * 0.5, N * 0.75, hex, 0.5);
    const c = f.ciz({ t: 2 + SIRA.indexOf(id) * 1.7, renk: SH.sesRenk(id), olcek: N / 27, poz: 'dur', agiz: y.agiz, gul: y.gul, kirp: y.kirp, kizgin: y.kizgin });
    q.drawImage(c, Math.round(N / 2 - f.bas.x), Math.round(N * 0.58 - f.bas.y));
  });
  // geçmiş kartı: o hayatın kılığıyla sen
  SH.kilikResim = (gecmis, w, h) => doku(['kilik', gecmis, w, h].join('|'), w, h, (q) => { const P = boya(q); P.gec(0, 0, w, h, '#2a1c50', '#120a26'); parla(q, w / 2, h * 0.4, w * 0.7, '#a678ff', 0.3); P.r(0, h - 5, w, 5, '#1b1236'); P.r(0, h - 5, w, 1, '#4a3a7a'); SH.kisi(q, window.WORLD.kilik(gecmis), w / 2, h - 3, 'on0', false, 1); });

  let fig = null; const dev = () => fig || (fig = SesFig(200, 214));
  const YIL = Array.from({ length: 60 }, (_, i) => [R(i * 3 + 5), R(i * 7 + 2), R(i)]);
  SAHNE.kadro = {
    ciz(g, P, v, t, dt, d) {
      const { w, h, cx } = v, b = v.alt, id = d.madde, hex = SH.aura(id), y = YUZ[id] || YUZ.alkol, hy = Math.max(44, b - 7), u = kis((performance.now() - (d.secT || 0)) / 460, 0, 1);
      P.gec(0, 0, w, hy, '#07040f', PX.kar('#2a1648', hex, 0.2)); P.dither(0, hy - 26, w, 26, PX.kar('#4a2468', hex, 0.35), 0.3);
      for (const [a, c, f] of YIL) if (Math.sin(t * (0.5 + f) + f * 40) > -0.4) P.p(a * w, c * hy * 0.8, f > 0.8 ? '#fff6da' : '#7a70b0');
      if (SH.siluet) SH.siluet(P, w, hy, '#0e0820', PX.kar('#6a5a7a', hex, 0.4));
      P.gec(0, hy, w, h - hy, PX.kar('#140c2a', hex, 0.14), '#07040f');
      const F = dev(), sek = 1 - Math.pow(1 - u, 3) + Math.sin(u * Math.PI) * 0.06, s = kis((b - 14) / 101, 0.46, 1.6) * (0.86 + 0.14 * sek), T = t * (y.hiz || 1);
      parla(g, cx, b - 62 * s, 104 * s, hex, 0.4 + 0.05 * Math.sin(t)); parla(g, cx, hy, w * 0.6, hex, 0.2, 22);
      const c = F.ciz({ t: T, renk: SH.sesRenk(id), olcek: s, poz: y.poz, agiz: (y.agiz || 0.05) * (0.8 + 0.2 * Math.sin(T * 3)), gul: y.gul, kizgin: y.kizgin, titre: SH.azHareket() ? 0 : y.titre, kirp: Math.max(y.kirp || 0, (T * 0.29) % 2.7 < 0.09 ? 1 : 0), bak: [Math.sin(T * 0.4) * 0.6, 0.7], egil: Math.sin(T * 0.5) * 3 });
      g.drawImage(c, Math.round(cx - F.w / 2), Math.round(b + 3 - F.h));
      if (!SH.azHareket() && SH.ETKI[id]) SH.ETKI[id](g, w, h, t + 1, 0.5);
      const k = Math.min(b > 120 ? 3 : 2, SH.sigdir(d.yazi || '', v.gen - 8)), yy = b - 16 - 10 * k; g.globalAlpha = kis(u * 2, 0, 1); SH.buyuk(g, d.yazi || '', cx, yy, k, '#fff6e6', '#12061f'); g.globalAlpha = 1;
      for (let i = 0; i < 5; i++) P.kutu(cx - 23 + i * 9, b - 12, 8, 5, i < (d.zor || 0) ? hex : '#241640', '#080412');
    },
  };
})();
