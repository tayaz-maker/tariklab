/* ADDICTED — canlılık katmanı: portreler, yaşayan şehir, ses, vinyet, fısıltılar, uçan sayılar */
(function () {
  'use strict';
  const L = {};
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ---------- Portreler (SVG, ifadeler bağ/şüpheye göre) ---------- */
  const KAR = {
    partner: { ten: '#e8b796', sac: '#3b2419', stil: 'orta', fon: '#f07acb' },
    aile: { ten: '#e9c3a6', sac: '#a3a1ad', stil: 'topuz', fon: '#ffb547' },
    kaan: { ten: '#d39b78', sac: '#1d1511', stil: 'daginik', fon: '#ff8a5b' },
    is: { ten: '#f1cab0', sac: '#6e3c22', stil: 'kare', fon: '#7ad3f0' },
    emre: { ten: '#e3b08c', sac: '#2a1b12', stil: 'daginik', fon: '#a678ff' },
    sponsor: { ten: '#d8a98a', sac: '#cfcfd6', stil: 'kare', fon: '#6fe0a0' },
    satici: { ten: '#c9926e', sac: '#0f0b09', stil: 'orta', fon: '#ff5d7a' },
    ece: { ten: '#efc3a4', sac: '#9c2a44', stil: 'orta', fon: '#ffa94d' },
    nuri: { ten: '#d39b78', sac: '#c9c4cc', stil: 'kare', fon: '#ffe2a0' },
    sen: { ten: '#e3b08c', sac: '#2a1b12', stil: 'daginik', fon: '#c9b0ff' },
  };
  const SAC = {
    orta: 'M10 25 C9 8 41 8 40 25 L41 36 C37 31 37 19 25 16 C14 18 13 30 9 36 Z',
    topuz: 'M11 23 C11 9 39 9 39 23 C33 15 17 15 11 23 Z M25 2.5 a5 5 0 1 0 0.01 0',
    daginik: 'M10 23 L11 12 L16 15 L18 7 L23 13 L27 5 L30 13 L35 8 L36 15 L41 12 L40 24 C34 16 16 16 10 23 Z',
    kare: 'M9 27 C8 9 42 9 41 27 L41 33 L35 33 C36 22 33 17 25 16 C17 17 14 22 15 33 L9 33 Z',
  };
  let pid = 0;
  L.portre = function (id, c, px) {
    px = px || 40;
    // piksel portre (dünyadaki karakterin kendisinden)
    if (KAR[id] && window.WORLD && window.WORLD.portre) {
      try { const u = window.WORLD.portre(id, c, '#2a2140', KAR[id].fon); if (u) { const q = 24 * Math.max(1, Math.round(px / 24)); return `<img class="pt pxp" src="${u}" width="${q}" height="${q}" alt="" style="--r:${KAR[id].fon}">`; } } catch (e) { /* SVG'ye düş */ }
    }
    if (!KAR[id]) {
      return `<svg class="pt" width="${px}" height="${px}" viewBox="0 0 50 50"><circle cx="25" cy="25" r="25" fill="#2a2140"/><circle cx="25" cy="21" r="8" fill="#4a4060"/><path d="M11 46 C11 34 39 34 39 46" fill="#4a4060"/><text x="25" y="25" text-anchor="middle" font-size="11" fill="#cfc6ea" font-weight="700">?</text></svg>`;
    }
    const k = KAR[id];
    const bag = c ? c.bag : 50, sup = c && !c.biliyor ? c.suphe : 0;
    const curve = ((bag - 50) / 50) * 4.2;
    const br = (sup / 100) * 4.5;
    const goz = sup > 60 ? 1.0 : 1.35;
    const cl = 'pc' + ++pid;
    return `<svg class="pt" width="${px}" height="${px}" viewBox="0 0 50 50" aria-hidden="true"><defs><clipPath id="${cl}"><circle cx="25" cy="25" r="25"/></clipPath></defs>
      <g clip-path="url(#${cl})"><rect width="50" height="50" fill="#1e1638"/><circle cx="25" cy="25" r="25" fill="${k.fon}" opacity=".16"/>
      <path d="M10 52 C10 42 17 38 25 38 C33 38 40 42 40 52 Z" fill="${k.fon}" opacity=".85"/>
      <rect x="21.5" y="33" width="7" height="7" fill="${k.ten}"/>
      <ellipse cx="25" cy="25" rx="11" ry="12.8" fill="${k.ten}"/>
      <path d="${SAC[k.stil]}" fill="${k.sac}"/>
      <ellipse cx="20.6" cy="25" rx="1.35" ry="${goz}" fill="#1a1020"/><ellipse cx="29.4" cy="25" rx="1.35" ry="${goz}" fill="#1a1020"/>
      <path d="M17.6 ${21.4 - br * 0.3} L22.6 ${21.4 + br}" stroke="${k.sac}" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M27.4 ${21.4 + br} L32.4 ${21.4 - br * 0.3}" stroke="${k.sac}" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M21 31.5 Q25 ${31.5 + curve} 29 31.5" stroke="#8a3d45" stroke-width="1.25" fill="none" stroke-linecap="round"/>
      ${bag > 70 ? '<circle cx="18" cy="29" r="1.6" fill="#ff8aa0" opacity=".35"/><circle cx="32" cy="29" r="1.6" fill="#ff8aa0" opacity=".35"/>' : ''}
      </g></svg>`;
  };

  /* ---------- Yaşayan şehir (canvas, SVG'nin altında) ---------- */
  const SEHIR = { cv: null, cx: null, geo: null, durum: null, yuruyen: [], bina: [], yagmur: [], oyuncu: null, anim: null, raf: 0, son: 0 };
  function bezier(a, c, b, t) { const u = 1 - t; return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y }; }
  function yol(a, b) { return { a, b, c: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 6 } }; }
  L.sehirKur = function (cv, geo) {
    const yeni = !SEHIR.geo || SEHIR.geo.W !== geo.W || SEHIR.cv !== cv;
    SEHIR.cv = cv; SEHIR.cx = cv.getContext('2d');
    if (!yeni) { SEHIR.geo = geo; if (!SEHIR.anim) SEHIR.oyuncu = { ...(geo.pos[geo.konum] || geo.pos.ev) }; return; }
    SEHIR.geo = geo; SEHIR.anim = null;
    // binalar
    SEHIR.bina = [];
    for (let i = 0; i < 70; i++) {
      const w = rand(3, 9), h = rand(3, 8), x = rand(0, geo.W - w), y = rand(0, 90 - h);
      const yak = Object.values(geo.pos).some((p) => Math.hypot(p.x - (x + w / 2), p.y - (y + h / 2)) < 10);
      if (yak) continue;
      const pen = [];
      for (let j = 0; j < Math.floor(w * h / 6); j++) pen.push({ x: x + rand(0.6, w - 1), y: y + rand(0.6, h - 1), f: Math.random(), hz: rand(0.02, 0.2) });
      SEHIR.bina.push({ x, y, w, h, pen });
    }
    // yürüyenler ve arabalar
    SEHIR.yuruyen = [];
    for (let i = 0; i < 30; i++) {
      const araba = i < 7;
      SEHIR.yuruyen.push({ l: Math.floor(Math.random() * geo.links.length), t: Math.random(), v: araba ? rand(0.05, 0.09) : rand(0.012, 0.03), yon: Math.random() < 0.5 ? 1 : -1, araba, renk: araba ? (Math.random() < 0.5 ? '#ffd7a8' : '#ff6b7f') : ['#c9b0ff', '#a678ff', '#7ad3f0', '#f07acb'][i % 4] });
    }
    SEHIR.yagmur = [];
    for (let i = 0; i < 140; i++) SEHIR.yagmur.push({ x: rand(0, geo.W + 20), y: rand(-10, 90), v: rand(55, 85) });
    SEHIR.oyuncu = { ...(geo.pos[geo.konum] || geo.pos.ev) };
    if (!SEHIR.raf) SEHIR.raf = requestAnimationFrame(kare);
  };
  L.sehirDurum = function (d) { SEHIR.durum = d; };
  L.yuru = function (hedef, bitti) {
    const g = SEHIR.geo;
    if (!g || !SEHIR.oyuncu || document.hidden) return bitti();
    const b = g.pos[hedef];
    const a = { ...SEHIR.oyuncu };
    if (Math.hypot(a.x - b.x, a.y - b.y) < 1) return bitti();
    const y = yol(a, b);
    SEHIR.anim = { y, t0: performance.now(), sure: 650, bitti };
  };
  function kare(now) {
    SEHIR.raf = requestAnimationFrame(kare);
    const { cv, cx, geo } = SEHIR;
    if (!cv || !cv.isConnected || document.hidden) return;
    const dt = Math.min(0.05, (now - (SEHIR.son || now)) / 1000); SEHIR.son = now;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = cv.clientWidth, ch = cv.clientHeight;
    if (!cw || !ch) return;
    if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); }
    const k = Math.min(cw / geo.W, ch / 90), ox = (cw - geo.W * k) / 2, oy = (ch - 90 * k) / 2;
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
    cx.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
    const d = SEHIR.durum || { faz: 'gun', hava: 'acik', istek: 30 };
    const gece = d.faz === 'gece' || d.faz === 'olay' || d.faz === 'son' || d.faz === 'aksam';
    const tsec = now / 1000;
    // binalar ve pencereler
    for (const b of SEHIR.bina) {
      cx.fillStyle = 'rgba(40,28,80,.35)'; cx.fillRect(b.x, b.y, b.w, b.h);
      for (const p of b.pen) {
        const isik = gece ? 0.55 : d.faz === 'sabah' ? 0.15 : 0.08;
        const f = (Math.sin(tsec * p.hz * 6 + p.f * 30) + 1) / 2;
        if (p.f < isik + 0.25 * f) { cx.fillStyle = p.f < 0.3 ? 'rgba(255,214,150,.55)' : 'rgba(201,176,255,.45)'; cx.fillRect(p.x, p.y, 0.55, 0.45); }
      }
    }
    // riskli bölgenin çağrısı (istekle güçlenir)
    const rp = geo.pos.riskli;
    if (rp) {
      const puls = 0.5 + 0.5 * Math.sin(tsec * (1.5 + d.istek / 30));
      const a = Math.max(0, (d.istek - 25) / 140) * (0.6 + 0.4 * puls);
      const gr = cx.createRadialGradient(rp.x, rp.y, 2, rp.x, rp.y, 18 + d.istek / 8);
      gr.addColorStop(0, `rgba(255,140,60,${a})`); gr.addColorStop(1, 'rgba(255,140,60,0)');
      cx.fillStyle = gr; cx.beginPath(); cx.arc(rp.x, rp.y, 30, 0, 7); cx.fill();
    }
    // yürüyenler
    const kalabalik = gece ? 0.45 : d.faz === 'sabah' ? 0.8 : 1;
    SEHIR.yuruyen.forEach((w, i) => {
      if (i / SEHIR.yuruyen.length > kalabalik) return;
      w.t += w.v * w.yon * dt;
      if (w.t > 1 || w.t < 0) { w.l = Math.floor(Math.random() * geo.links.length); w.t = w.yon > 0 ? 0 : 1; }
      const [ai, bi] = geo.links[w.l]; const y = yol(geo.pos[ai], geo.pos[bi]);
      const p = bezier(y.a, y.c, y.b, w.t);
      cx.fillStyle = w.renk;
      if (w.araba) { cx.globalAlpha = 0.9; cx.beginPath(); cx.arc(p.x, p.y, 0.55, 0, 7); cx.fill(); cx.globalAlpha = 0.25; cx.beginPath(); cx.arc(p.x, p.y, 1.8, 0, 7); cx.fill(); }
      else { cx.globalAlpha = 0.75; cx.beginPath(); cx.arc(p.x, p.y, 0.32, 0, 7); cx.fill(); }
      cx.globalAlpha = 1;
    });
    // oyuncu
    if (SEHIR.anim) {
      const an = SEHIR.anim; const t = Math.min(1, (now - an.t0) / an.sure); const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      SEHIR.oyuncu = bezier(an.y.a, an.y.c, an.y.b, e);
      if (t >= 1) { const cb = an.bitti; SEHIR.anim = null; cb(); }
    }
    const o = SEHIR.oyuncu;
    if (o) {
      const pul = 1 + 0.15 * Math.sin(tsec * 4);
      const g2 = cx.createRadialGradient(o.x, o.y, 0, o.x, o.y, 4 * pul);
      g2.addColorStop(0, 'rgba(255,255,255,.9)'); g2.addColorStop(0.3, 'rgba(201,176,255,.6)'); g2.addColorStop(1, 'rgba(166,120,255,0)');
      cx.fillStyle = g2; cx.beginPath(); cx.arc(o.x, o.y, 4.5 * pul, 0, 7); cx.fill();
      cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(o.x, o.y, 0.9, 0, 7); cx.fill();
    }
    // hava
    if (d.hava === 'yagmur') {
      cx.strokeStyle = 'rgba(180,200,255,.35)'; cx.lineWidth = 0.15; cx.beginPath();
      for (const r of SEHIR.yagmur) { r.y += r.v * dt; r.x -= r.v * 0.25 * dt; if (r.y > 92) { r.y = -4; r.x = rand(0, geo.W + 20); } cx.moveTo(r.x, r.y); cx.lineTo(r.x - 0.6, r.y + 2.4); }
      cx.stroke();
    } else if (d.hava === 'sis') {
      for (let i = 0; i < 3; i++) {
        const x = ((tsec * (3 + i) + i * 50) % (geo.W + 80)) - 40;
        const gr = cx.createRadialGradient(x, 30 + i * 20, 2, x, 30 + i * 20, 40);
        gr.addColorStop(0, 'rgba(200,190,230,.12)'); gr.addColorStop(1, 'rgba(200,190,230,0)');
        cx.fillStyle = gr; cx.fillRect(x - 40, 0, 80, 90);
      }
    }
  }
  document.addEventListener('visibilitychange', () => { SEHIR.son = 0; });

  /* ---------- Ses: şimdilik kapalı (kullanıcı isteği) ---------- */
  const bos = () => {};
  /* ---------- Titreşim (sesin yerine hafif dokunsal geri bildirim) ----------
     Seviye: 0 kapalı · 1 hafif · 2 güçlü. Android'de tarayıcının titreşim arayüzü; iPhone'da (iOS 18+) deneysel "switch" dokunuşu;
     hiçbiri yoksa önemli anlarda çok hafif ekran sarsıntısı. */
  /*TIT-BASLA*/
  // build.py doldurur: site için live-sessiz.js, çevrimdışı sürüm için docs/addicted/cevrimdisi/live-titresim.js
  /*TIT-BITIS*/
  L.ses = { acik: () => false, degistir: bos, baslat: bos, tik: () => L.titres('tik'), ping: () => L.titres('mesaj'), iyi: () => L.titres('iyi'), kotu: () => L.titres('kotu'), fisilti: bos, istek: bos };

  /* ---------- Vinyet (istek), fısıltılar, uçan sayılar ---------- */
  L.vinyet = function (istek) {
    const el = document.getElementById('vig'); if (!el) return;
    el.style.setProperty('--vo', Math.max(0, (istek - 58) / 70).toFixed(3)); // istek yükselmeden sahne kararmaz
    el.style.setProperty('--vb', (Math.max(0.55, 1.3 - istek / 110)).toFixed(2) + 's');
    el.classList.toggle('beat', istek >= 62);
  };
  L.fisilti = function (metin, alan) {
    if (!alan) return;
    const el = document.createElement('div');
    el.className = 'whisper';
    el.textContent = metin;
    el.style.left = rand(6, 58) + '%';
    el.style.top = rand(10, 70) + '%';
    el.style.setProperty('--rot', rand(-4, 4).toFixed(1) + 'deg');
    alan.appendChild(el);
    setTimeout(() => el.remove(), 5200);
    L.ses.fisilti();
  };
  L.ucan = function (hedef, metin, iyi) {
    if (!hedef) return;
    const r = hedef.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = 'floater ' + (iyi ? 'up' : 'dn');
    el.textContent = metin;
    // sayının üstüne binmesin: sağdaki kutuların altına, soldakilerin sağına
    if (window.innerWidth < 700 && hedef.closest('#mstrip')) { const hb = hedef.closest('.hud').getBoundingClientRect().bottom; el.style.left = r.left + 4 + 'px'; el.style.top = hb + 2 + 'px'; }
    else if (r.left > window.innerWidth / 2) { el.style.left = Math.max(4, r.right - 56) + 'px'; el.style.top = r.bottom + 2 + 'px'; }
    else { el.style.left = Math.min(window.innerWidth - 60, r.right + 12) + 'px'; el.style.top = r.top - 2 + 'px'; }
    document.body.appendChild(el);
    hedef.classList.remove('flash'); void hedef.offsetWidth; hedef.classList.add('flash');
    setTimeout(() => el.remove(), 1500);
  };

  window.LIVE = L;
})();
