/* ADDICTED — telefon ve akıllı saatin çizimleri: uygulama simgeleri, duvar kâğıdı, nabız çizgisi, taksi geçişi. Hepsi kodla çizilir. */
(function () {
  'use strict';
  const PX = window.ADX_PIX;
  const RENK = { W: '#f6f0ff', K: '#140d26', V: '#b894ff', P: '#f07acb', Y: '#ffd36a', G: '#6fe0a0', R: '#ff5d7a', C: '#7ad3f0', O: '#ffa94d', B: '#8a5a3a', D: '#8a7ab8', T: '#2f8f6a' };
  // 12×12 nokta; harf = renk, nokta = boş
  const SIMGE = {
    mesaj: ['............', '.WWWWWWWWWW.', 'WWWWWWWWWWWW', 'WWKKWKKWKKWW', 'WWKKWKKWKKWW', 'WWWWWWWWWWWW', 'WWWWWWWWWWWW', '.WWWWWWWWWW.', '..WWW.......', '..WW........', '..W.........', '............'],
    rehber: ['............', '.WWWWWWWWW..', '.WWWWWWWWWR.', '.WWWKKKWWWR.', '.WWWKKKWWWY.', '.WWWKKKWWWY.', '.WWWWKWWWWG.', '.WWKKKKKWWG.', '.WWKKKKKWWC.', '.WWWWWWWWWC.', '.WWWWWWWWW..', '............'],
    harita: ['....RRRR....', '...RRRRRR...', '...RRWWRR...', '...RRWWRR...', '...RRRRRR...', '....RRRR....', 'YYYYYRRYYYYY', 'YCCYYRRYYGGY', 'YCCCYYYYGGGY', 'YYCCCYYYYGGY', 'YYYCCCYYYYYY', 'YYYYYYYYYYYY'],
    arac: ['............', '.....KK.....', '...YYYYYY...', '..YCCYYCCY..', '..YCCYYCCY..', '.YYYYYYYYYY.', 'YYYYYYYYYYYY', 'YWWYKKKKYWWY', 'YYYYYYYYYYYY', '.KKK....KKK.', '.KKK....KKK.', '............'],
    banka: ['.....WW.....', '...WWWWWW...', '.WWWWWWWWWW.', '............', '..WW.WW.WW..', '..WW.WW.WW..', '..WW.WW.WW..', '..WW.WW.WW..', '............', '.WWWWWWWWWW.', 'WWWWWWWWWWWW', '............'],
    siparis: ['....WWWW....', '...W....W...', '...W....W...', '.WWWWWWWWWW.', '.WWWWWWWWWW.', '.WWPWWWWPWW.', '.WWPWWWWPWW.', '.WWWPPPPWWW.', '.WWWWWWWWWW.', '.WWWWWWWWWW.', '.WWWWWWWWWW.', '............'],
    ilan: ['......WWWWW.', '.....WWWWWW.', '....WWWWKWW.', '...WWWWWWWW.', '..WWOWWWWWW.', '.WWWWOWWWW..', 'WWOWWWWWW...', '.WWOWWWW....', '..WWWWW.....', '...WWW......', '....W.......', '............'],
    bahis: ['....WWWW....', '..WWWKKWWW..', '.WWWKKKKWWW.', '.WWWKKKKWWW.', 'WKWWWKKWWWKW', 'WKKWWWWWWKKW', 'WKKWWWWWWKKW', 'WKWWWWWWWWKW', '.WWWKWWKWWW.', '..WKKWWKKW..', '....WWWW....', '............'],
    is: ['............', '.OOOOOOOOOO.', '.OOOOYYOOOO.', '.OOOOYYOOOO.', '.BBBBYYBBBB.', '.OOOOYYOOOO.', '.OOOOOOOOOO.', '.OWWWWOOOOO.', '.OWWWWOOOOO.', '.OOOOOOOOOO.', '.BBBBBBBBBB.', '............'],
    saglik: ['............', '..WWW..WWW..', '.WWWWWWWWWW.', 'WWWWRWWWWWWW', 'WWWWRWWWWWWW', 'RRRRRRWRRRRR', 'WWWWWRRWWWWW', '.WWWWRWWWWW.', '..WWWWWWWW..', '...WWWWWW...', '....WWWW....', '.....WW.....'],
    gorev: ['....KKKK....', '.WWWKKKKWWW.', '.WWWWWWWWWW.', '.WGGWKKKKWW.', '.WGGWWWWWWW.', '.WWWWWWWWWW.', '.WGGWKKKKWW.', '.WGGWWWWWWW.', '.WWWWWWWWWW.', '.WDDWKKKWWW.', '.WDDWWWWWWW.', '.WWWWWWWWWW.'],
    akis: ['............', 'WWWWWWWWWW..', 'WKKKKKKKWWW.', 'WWWWWWWWWDW.', 'WCCCWKKKWDW.', 'WCCCWWWWWDW.', 'WCCCWKKKWDW.', 'WWWWWWWWWDW.', 'WKKKKKKKWDW.', 'WWWWWWWWWWW.', '............', '............'],
    gunluk: ['..K..K..K...', '.YYYYYYYYYY.', '.YYYYYYYYYY.', '.WWWWWWWWWW.', '.WDDDDDDDWW.', '.WWWWWWWWWW.', '.WDDDDDWWWW.', '.WWWWWWWWWW.', '.WDDDDDDDDW.', '.WWWWWWWWWW.', '.WWWWWWWWWW.', '............'],
    ses: ['....VVVV....', '..VVVVVVVV..', '.VVVVVVVVVV.', '.VVWWVVWWVV.', '.VVWKVVWKVV.', '.VVWWVVWWVV.', '.VVVVVVVVVV.', '.VVVKKKKVVV.', '.VVVVVVVVVV.', '.VVVVVVVVVV.', '.VV.VVVV.VV.', '.V...VV...V.'],
    vatandas: ['............', '.WWWWWWWW...', '.WDDDDDWWW..', '.WWWWWWWWWW.', '.WDDDDDDDWW.', '.WWWWWWWWWW.', '.WDDDDDWWWW.', '.WWWWWWRRWW.', '.WDDDWRRRRW.', '.WWWWWRRRRW.', '.WWWWWWRRWW.', '............'],
    ayar: ['.....WW.....', '..W.WWWW.W..', '.WWWWWWWWWW.', '..WWWWWWWW..', '.WWWWDDWWWW.', 'WWWWD..DWWWW', 'WWWWD..DWWWW', '.WWWWDDWWWW.', '..WWWWWWWW..', '.WWWWWWWWWW.', '..W.WWWW.W..', '.....WW.....'],
    telefon: ['..KKKKKKKK..', '..KCCCCCCK..', '..KCWWCCCK..', '..KCCCCCCK..', '..KCPPYYCK..', '..KCPPYYCK..', '..KCCCCCCK..', '..KCGGVVCK..', '..KCGGVVCK..', '..KCCCCCCK..', '..KKKWWKKK..', '..KKKKKKKK..'],
  };
  const onb = {};
  function simge(id) {
    if (onb[id]) return onb[id];
    const L = SIMGE[id]; if (!L) return '';
    const c = document.createElement('canvas'); c.width = c.height = 12; const g = c.getContext('2d');
    L.forEach((s, y) => { for (let x = 0; x < 12; x++) if (RENK[s[x]]) { g.fillStyle = RENK[s[x]]; g.fillRect(x, y, 1, 1); } });
    return (onb[id] = c.toDataURL());
  }
  // Duvar kâğıdı: gece, ay, pencereler. Bir kez çizilir
  let duvarUrl = '';
  function duvar() {
    if (duvarUrl) return duvarUrl;
    const W = 90, H = 150, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    ['#120a2c', '#1a0f3a', '#251549', '#341b58', '#472263', '#5c2a69'].forEach((r, i) => { g.fillStyle = r; g.fillRect(0, i * 17, W, 17); if (i) { for (let x = i % 2; x < W; x += 2) g.fillRect(x, i * 17 - 1, 1, 1); } });
    g.fillStyle = '#5c2a69'; g.fillRect(0, 102, W, H);
    g.fillStyle = '#ffe9c8'; for (const [x, y] of [[26, 6], [23, 31], [70, 24], [54, 40], [81, 44], [13, 52], [35, 58], [64, 7]]) g.fillRect(x, y, 1, 1);
    g.fillStyle = '#ffe2b0'; g.fillRect(9, 9, 8, 12); g.fillRect(7, 11, 12, 8); g.fillStyle = '#f2c98e'; g.fillRect(10, 12, 3, 3); g.fillRect(14, 16, 2, 2);
    let t = 7; const r = () => (t = (t * 137 + 41) % 251) / 251;
    for (const [taban, renk, isik] of [[84, '#2c1748', '#432565'], [100, '#1b0f33', '#4a3357']]) for (let x = -3; x < W;) { const w = 9 + Math.floor(r() * 10), h = taban + Math.floor(r() * 24); g.fillStyle = renk; g.fillRect(x, h, w, H); g.fillStyle = isik; for (let y = h + 4; y < H - 4; y += 6) for (let q = x + 2; q < x + w - 2; q += 4) if (r() < 0.3) g.fillRect(q, y, 2, 2); x += w + (r() < 0.3 ? 1 : 0); }
    return (duvarUrl = c.toDataURL());
  }
  /* ---------- nabız çizgisi ---------- */
  const tepe = (p, m, g, h) => h * Math.exp(-((p - m) * (p - m)) / (2 * g * g));
  const vurus = (p) => tepe(p, 0.16, 0.025, 0.14) + tepe(p, 0.27, 0.01, -0.16) + tepe(p, 0.3, 0.012, 1) + tepe(p, 0.335, 0.012, -0.3) + tepe(p, 0.52, 0.045, 0.26);
  // Aynı çizgi hem HUD'daki küçük saatte hem büyük saatte akar: ekg(tuval) → ilerlet(saniye, nabız, düzensiz)
  function ekg(cv, renk) {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, B = new Float32Array(W); let faz = 0, kes = 0, sure = 1, son = false, n = 0;
    const o = { vurdu: false, ilerlet(dt, bpm, duzensiz) {
      o.vurdu = false; kes += Math.min(0.2, dt) * 30;
      while (kes >= 1) { kes--; const ad = (bpm / 60 / 30) / sure; let en = 0; for (let q = 1; q <= 5; q++) { const v = vurus(faz + (ad * q) / 5); if (Math.abs(v) > Math.abs(en)) en = v; } faz += ad; if (!son && faz > 0.3) { son = true; o.vurdu = true; } if (faz >= 1) { faz -= 1; son = false; n++; sure = duzensiz ? [0.7, 1.35, 0.95, 1.1, 0.75][n % 5] : 1; } B.copyWithin(0, 1); B[W - 1] = en; }
      const y0 = Math.round(H * 0.7), k = H * 0.62; g.clearRect(0, 0, W, H); let py = null;
      for (let x = 0; x < W; x++) { const y = Math.max(0, Math.min(H - 1, Math.round(y0 - B[x] * k))); g.globalAlpha = 0.25 + 0.75 * (x / W); g.fillStyle = renk || '#ff6b86'; if (py == null || Math.abs(y - py) < 2) g.fillRect(x, y, 1, 1); else g.fillRect(x, Math.min(y, py), 1, Math.abs(y - py) + 1); py = y; }
      g.globalAlpha = 1; g.fillStyle = '#fff'; g.fillRect(W - 1, py, 1, 1);
    } };
    for (let i = 0; i < W; i += 5) o.ilerlet(1 / 6, 78, false); // açılınca çizgi boş başlamasın
    return o;
  }
  /* ---------- taksi: ekran kararır, taksi geçer, kapıda inersin ---------- */
  function taksiGecis(sakin, varinca) {
    const el = document.createElement('div'); el.className = 'gecis'; el.innerHTML = '<canvas width="160" height="40"></canvas>'; document.body.appendChild(el);
    const cv = el.firstChild, g = cv.getContext('2d'), sp = PX.aracSprite('taksi', '#f0c419', 'sag'), t0 = performance.now(), sure = sakin ? 420 : 1250; let indi = false;
    const kare = (now) => {
      const u = (now - t0) / sure; if (u > 0.55 && !indi) { indi = true; varinca(); } if (u >= 1) { el.remove(); return; }
      g.clearRect(0, 0, 160, 40); g.fillStyle = '#2b2440'; g.fillRect(0, 26, 160, 1); g.fillStyle = '#ffd36a'; for (let x = 0; x < 200; x += 16) g.fillRect(((x - now * 0.12) % 176 + 176) % 176 - 10, 32, 8, 1);
      if (!sakin) g.drawImage(sp, Math.round(-30 + u * 200), 28 - sp.height + (Math.floor(now / 90) % 2)); else g.drawImage(sp, 66, 28 - sp.height);
      requestAnimationFrame(kare);
    };
    requestAnimationFrame(kare); setTimeout(() => { if (!indi) { indi = true; varinca(); } el.remove(); }, sure + 500); // sekme arkadaysa da varılır
  }
  window.ADX_TEL = { simge, duvar, ekg, taksiGecis, SIMGE };
})();
