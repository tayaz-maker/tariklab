'use strict';
/* CLOCKED — akış: konuşmalar, dükkânlar, mesai, kapışma, gün döngüsü, dekont */
const oySh = karakter(SP.oyuncu);
const KIM = {
  ben: { ad: 'Sen', p: 'p_oyuncu' }, elif: { ad: 'Elif', p: 'p_elif' }, nuri: { ad: 'Bakkal Nuri', p: 'p_nuri' }, kadir: { ad: 'Saatçi Kadir', p: 'p_kadir' }, muhtar: { ad: 'Muhtar Şükrü', p: 'p_muhtar' }, vadeci: { ad: 'Vadeci', p: 'p_vadeci' }, hatice: { ad: 'Hatice Teyze', p: 'p_hatice' },
  amir: { ad: 'Depo Amiri', sh: karakter(SP.amir) }, kahveci: { ad: 'Kahveci', sh: karakter(SP.kahveci) }, recep: { ad: 'Bilekçi Recep', sh: karakter(SP.recep) }, gorevli: { ad: 'Köprü Görevlisi', sh: karakter({ ten: '#c98d62', sac: '#1d1822', ust: '#24508a', alt: '#1f2a4a', sapka: '#19407a' }) }, zabita: { ad: 'Vakit Zabıtası', sh: karakter({ ten: '#d9a37c', sac: '#1d1822', ust: '#8a2030', alt: '#1f1a2e', sapka: '#5a1420' }) },
};
sahneleriYukle();
Yukle.kayitBitti = true; Yukle.devam();
const veresiyeLimiti = () => !SADE && Mahir.kapali('nuri') ? 0 : DENGE.VERESIYE_PER_REP * itb() + (!SADE && itb() >= P1.defter ? P1.ekLimit : 0);
function yuz(sh) { const c = mk(14, 14); c.getContext('2d').drawImage(sh, 3, 0, 14, 14, 0, 0, 14, 14); return c; }

/* ---------- konuşma paneli ---------- */
const Panel = {
  acik: false, i: 0, sc: [], metin: '', n: 0, bitti: true, coz: null,
  ac(kim, metin, sc, ruh) {
    if(!SADE) { [kim,metin]=Mantik.panel(kim,metin,sc); metin=Sert.cevir(metin); }
    const k = typeof kim === 'string' ? KIM[kim] : kim; this.acik = true; this.metin = metin; this.n = 0; this.bitti = false; this.sc = sc; const on = sc.findIndex(s => s.sec && !s.kapali); this.i = on >= 0 ? on : Math.max(0, sc.findIndex(s => !s.kapali)); this.yt = 0;
    $('pAd').textContent = k.ad; const f = $('pYuz'), im = portreSec(k, ruh); if (this.kim !== k || this.portre !== im) {
      this.kim = k; this.portre = im; f.textContent = ''; if (im && !im.yok) { const g = new Image(); g.src = im.src; g.alt = ''; f.append(g); } else { const c = yuz(k.sh || karakter(SP[Object.keys(KIM).find(q => KIM[q] === k)] || SP.oyuncu)); f.append(c); }
      f.classList.remove('gir'); void f.offsetWidth; f.classList.add('gir');
    }
    $('pMetin').textContent = ''; const l = $('pSec'); l.textContent = ''; l.classList.remove('hazir');
    if (!SADE) Rehber.karsilas(kim,sc);
    sc.forEach((s, i) => { const b = document.createElement('button'); b.type = 'button'; if (!SADE && s.id === 'x' && sc.length > 5) b.className = 'cikis'; const a = document.createElement('span'); a.textContent = s.t; const m = document.createElement('small'); b.append(a, m); if (s.kapali) { b.disabled = true; m.textContent = s.kapali; } s.m = m; s.b = b; b.onclick = () => { this.sec(i); }; b[SADE ? 'onmouseenter' : 'onmousemove'] = b.onfocus = () => { if (!s.kapali) { this.i = i; this.isaret(); } }; l.append(b); });
    this.isaret(); $('panel').hidden = false; return new Promise(r => { this.coz = r; });
  },
  isaret() { this.sc.forEach((s, i) => s.b.classList.toggle('sec', i === this.i)); },
  gez(d) { const n = this.sc.length; for (let k = 0; k < n; k++) { this.i = (this.i + d + n) % n; if (!this.sc[this.i].kapali) break; } Ses.gez(); this.isaret(); this.sc[this.i].b.scrollIntoView({ block: 'nearest' }); },
  onay() { if (!this.bitti) { this.n = 1e6; return; } this.sec(this.i); },
  sec(i) { const s = this.sc[i]; if (!s || s.kapali || !this.coz || durak || G.bitti) return; if (s.h && s.h >= G.t) return;
    if (!SADE && s.bahis && G.t<=s.bahis+.5) {
      s.kapali='bu bahse ömrün kalmadı'; s.b.disabled=true; s.m.textContent=s.kapali;
      this.gez(1); return;
    }
    if (!SADE) Rehber.secim(this.kim,this.sc,s);
    Ses.sec(); const r = this.coz; this.coz = null; r(s.id ?? i); },
  kapat() { this.acik = false; this.coz = null; this.kim = null; $('panel').hidden = true; },
  ciz() {
    if (!this.acik) return;
    if (!this.bitti) { const o = this.n | 0; this.n += durak ? 0 : 1.15; if ((this.n | 0) > o) { $('pMetin').textContent = this.metin.slice(0, this.n | 0); if ((this.n | 0) % 3 === 0) Ses.yaz(); } if (this.n >= this.metin.length) { $('pMetin').textContent = this.metin; this.bitti = true; $('pSec').classList.add('hazir'); } }
    if (!SADE) for (const s of this.sc) if (!s.kapali && s.bahis && G.t<=s.bahis+.5) {
      s.kapali='bu bahse ömrün kalmadı'; s.b.disabled=true; s.m.textContent=s.kapali;
      if (s===this.sc[this.i]) this.gez(1);
    }
    const cz = sabahCizgisi(); for (const s of this.sc) if (!s.kapali) { let y = s.alt || ''; if (s.h) { const k = G.t - s.h, kr = k < (G.dk > 960 || s.h >= 6 ? cz : 1); y = (s.alt ? s.alt + ' · ' : '') + '−' + fmt(s.h) + ', ' + (k > 0 ? 'kalan ' + fmt(k) + (kr ? ' !' : '') : 'yetmiyor'); s.b.classList.toggle('kirmizi', kr); s.b.classList.toggle('yetmez', k <= 0); } if (s.m.textContent !== y) s.m.textContent = y; }
  },
};
const sor = (kim, metin, sc, ruh) => Panel.ac(kim, metin, sc || [{ t: 'Devam', id: 'd' }], ruh);
async function de2(kim, metin, t = 'Devam') { await sor(kim, metin, [{ t }]); }

async function sahneyeGir(n) { Yukle.iste(n); Ses.kapi(); iris.h = 0; await bekle(.36); sahne = n; $('balonlar').hidden = true; iris.h = 1; await bekle(.2); }
async function sahnedenCik() { Panel.kapat(); Ses.kapi(); iris.h = 0; await bekle(.36); sahne = null; $('balonlar').hidden = false; iris.h = 1; await bekle(.2); }

/* ---------- zamanlama çubuğu ---------- */
const Cubuk = {
  acik: false, async oyna(baslik, hiz) { this.b = baslik; this.hz = hiz; this.p = 0; this.t = 0; this.son = null; this.acik = true; this.m = rnd(.38, .72); const r = await new Promise(r => { this.coz = r; }); await bekle(.45); this.acik = false; return r; },
  vur() { if (this.son || this.t < .25) return; const u = Math.abs(this.p - this.m); this.son = u < .05 ? 'tam' : u < .15 ? 'iyi' : 'kotu'; Ses.vur(this.son !== 'kotu'); if (this.son === 'kotu') sarsinti = 4; this.coz(this.son); },
  adim(dt) { if (!this.acik || this.son) return; this.t += SADE ? dt : Ayar.zaman(dt); const u = this.t * this.hz % 2; this.p = u < 1 ? u : 2 - u; if (this.t > 7) { this.son = 'kotu'; this.coz('kotu'); } },
  ciz(c) {
    if (!this.acik) return; const w = Math.min(170, VW - 40), x = (VW - w) >> 1, y = (VH * .36) | 0; c.fillStyle = 'rgba(8,5,22,.88)'; c.fillRect(x - 8, y - 16, w + 16, 40); c.fillStyle = NEON.m; c.fillRect(x - 8, y - 16, w + 16, 1); c.fillRect(x - 8, y + 23, w + 16, 1);
    ptext(c, this.b, (VW - ptextW(this.b)) >> 1, y - 9, '#e8e4ff'); c.fillStyle = '#5a1430'; c.fillRect(x, y, w, 10); const M = x + this.m * w; c.fillStyle = '#1f7a3a'; c.fillRect(M - w * .15 | 0, y, w * .3 | 0, 10); c.fillStyle = NEON.g; c.fillRect(M - w * .05 | 0, y, w * .1 | 0, 10);
    const X = x + this.p * w | 0; c.fillStyle = '#fff'; c.fillRect(X - 1, y - 3, 3, 16); const s = this.son ? { tam: 'TAM İSABET', iyi: 'FENA DEĞİL', kotu: 'ELİN TİTREDİ' }[this.son] : (SADE?'E':Ayar.etiket('e'))+' - ŞİMDİ'; ptext(c, s, (VW - ptextW(s)) >> 1, y + 15, this.son === 'kotu' ? NEON.r : NEON.g);
  },
};
const CARPAN = { tam: EK.BAR_PERFECT, iyi: 1, kotu: EK.BAR_MISS };
const yakalanma = (p, k) => clamp(p * (1 + DENGE.HEAT_MULT * G.aranma) * k, .03, .95);

/* ---------- Bilek Kapışması ---------- */
const Duel = {
  acik: false,
  async oyna(kim, bahis, zor) {
    if (!SADE) Kayit.risk(kim,bahis);
    this.kim = kim; this.k = KIM[kim]; this.bahis = bahis; this.N = 16; this.net = 0; this.t = -1.6; this.egim = 0; this.eg = 0; this.nota = []; let z = .5; const ara = lerp(.92, .6, zor);
    for (let i = 0; i < this.N; i++) { this.nota.push({ t: z, d: 0 }); z += ara * (1 - i * .012) * (zor > .45 && i % 5 === 3 ? .58 : 1); } this.sonT = z + .5; this.yol = lerp(95, 128, zor); this.pc = 0.115; this.yazi = null; this.isabet = 0;
    Panel.kapat(); iris.h = 0; await bekle(.36); this.acik = true; iris.h = 1; const net = await new Promise(r => { this.coz = r; }); await bekle(1.5); iris.h = 0; await bekle(.36); this.acik = false; iris.h = 1; net > 0 ? G.ist.kazK++ : G.ist.kayK++; if (!SADE && kim==='recep') kaydet(); return net;
  },
  say(iyi) {
    const m = this.bahis / this.N; if (iyi) { G.t += m; this.net += m; this.isabet++; } else { G.t -= m; this.net -= m; if (!SADE && G.t<=0) return sifir(); } this.egim = clamp(this.net / this.bahis * 1.3, -1, 1); this.yazi = { s: iyi ? pick(['TUTTUN', 'BASTIR', 'ASLAN']) : pick(['KAÇTI', 'BİLEK GİTTİ', 'AY']), k: 1, iyi }; sarsinti = Math.max(sarsinti, iyi ? 1.5 : 4); Ses.vur(iyi);
    for (let i = 0; i < 6; i++) parca.push({ tip: 'rakam', s: String(ri(0, 9)), x0: VW / 2 + (iyi ? 50 : -50), y0: VH * .46, x1: VW / 2 + (iyi ? -70 : 70), y1: VH * .5, k: -i * .04, v: 2.2, e: -16, col: iyi ? NEON.g : NEON.r });
  },
  vur() { if (!this.acik || this.t < 0 || this.bit) return; const n = this.nota.find(n => !n.d && Math.abs(n.t - this.t) < this.pc * 1.9); if (!n) { if (this.nota.some(n => !n.d)) { const s = this.nota.find(n => !n.d); if (s.t - this.t < .5) { s.d = 2; this.say(false); } } return; } n.d = Math.abs(n.t - this.t) < this.pc ? 1 : 2; this.say(n.d === 1); },
  adim(dt) {
    if (!this.acik) { this.bit = false; return; } this.eg = lerp(this.eg, this.egim, .1); if (this.yazi && (this.yazi.k -= dt * 1.8) <= 0) this.yazi = null; if (this.bit || iris.r < .8) return; this.t += SADE ? dt : Ayar.zaman(dt);
    for (const n of this.nota) if (!n.d && this.t > n.t + this.pc) { n.d = 2; this.say(false); }
    if (this.t > this.sonT) { this.bit = true; this.pay = this.net > 0 && this.kim === 'recep' ? this.net * EK.DUEL_CUT : 0; G.t -= this.pay; this.net -= this.pay; if (this.net > 0) { Ses.al(); G.ist.kaz += this.net; G.gunKaz += this.net; } else { G.ist.har['Bilek kapışması'] = (G.ist.har['Bilek kapışması'] || 0) - this.net; G.gunGid -= this.net; if (this.net < -2) G.sonOdeme = { tur: 'Bilek kapışması', dk: G.yasanan }; } this.coz(this.net); }
  },
  ciz() {
    const c = L, cx = VW / 2 | 0, cy = VH * .5 | 0, my = cy + 34;
    if (IMG.masa_kapisma?.hazir) resimCiz('masa_kapisma', .58);
    else {
    c.globalCompositeOperation = 'source-over'; c.fillStyle = '#0d0822'; c.fillRect(0, 0, VW, VH);
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + T * .15; c.fillStyle = i % 2 ? '#160c36' : '#120a2c'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 400, cy + Math.sin(a) * 400); c.lineTo(cx + Math.cos(a + .24) * 400, cy + Math.sin(a + .24) * 400); c.fill(); }
    c.fillStyle = '#3a1f3a'; c.fillRect(0, my, VW, VH - my); c.fillStyle = '#5a3050'; c.fillRect(0, my, VW, 2); for (let i = 0; i < 9; i++) { c.fillStyle = '#331b35'; c.fillRect(0, my + 6 + i * 9, VW, 1); }
    }
    c.globalCompositeOperation = 'lighter'; isikCiz(c, cx - 70, cy, 80, NEON.c, .25); isikCiz(c, cx + 70, cy, 80, NEON.m, .3); c.globalCompositeOperation = 'source-over';
    const tit = Math.sin(T * 38) * (azHareket || (!SADE && Ayar.deger.sarsma) || this.bit ? 0 : .9), hx = cx + this.eg * 34 + tit, hy = cy - 16 + Math.abs(this.eg) * 22;
    const ben = SP.oyuncu, o = SP[this.kim] || SP.vadeci, kolu = (ex, sp, buyuk) => {
      const yon = ex < cx ? 1 : -1, n = 90, ey = my + 4; c.fillStyle = 'rgba(8,5,20,.5)'; c.fillRect(ex - 24 * buyuk | 0, my + 5, 48 * buyuk | 0, 5);
      for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(ex, hx - yon * 4, k), y = Math.round(lerp(ey, hy, k)), kas = Math.sin(clamp(k * 1.5, 0, 1) * 3.14) * 5 * (1 + .12 * Math.sin(T * 9)), w = Math.round((lerp(27, 15, k) + (k > .3 ? kas : 2)) * buyuk), X = Math.round(x - w / 2), kol = k < .3, s = kol ? sp.ust : sp.ten, u = kol && k > .26 ? shade(s, .25) : s; c.fillStyle = '#0a0718'; c.fillRect(X - 1, y - 1, w + 2, 3); c.fillStyle = u; c.fillRect(X, y - 1, w, 3); c.fillStyle = shade(s, yon > 0 ? .18 : -.28); c.fillRect(X, y - 1, 3, 3); c.fillStyle = shade(s, yon > 0 ? -.28 : .18); c.fillRect(X + w - 4, y - 1, 4, 3); }
      const mx = lerp(ex, hx - yon * 3, .56) | 0, m = lerp(my - 4, hy, .56) | 0, col = yon > 0 ? (G.t < 1 ? NEON.r : G.t < 6 ? NEON.a : NEON.g) : NEON.r; c.fillStyle = '#0c1a14'; c.fillRect(mx - 12, m - 5, 25, 11); const s = yon > 0 ? saatDizi(G.gost).slice(2, 6) : String(ri(1000, 9999)); ptext(c, s.slice(0, 2) + ':' + s.slice(2), mx - 9, m - 2, col); c.globalCompositeOperation = 'lighter'; isikCiz(c, mx, m, 18, col, .5); c.globalCompositeOperation = 'source-over';
    };
    kolu(cx + 58, o, this.kim === 'vadeci' ? 1.4 : 1.2); kolu(cx - 58, ben, 1.05);
    /* kenetlenen eller */
    const X = Math.round(hx), Y = Math.round(hy); c.fillStyle = '#0a0718'; c.fillRect(X - 12, Y - 11, 24, 20); c.fillStyle = ben.ten; c.fillRect(X - 11, Y - 10, 12, 18); c.fillStyle = o.ten; c.fillRect(X, Y - 10, 11, 18); for (let i = 0; i < 4; i++) { c.fillStyle = shade(o.ten, .12); c.fillRect(X - 7, Y - 9 + i * 4, 9, 3); c.fillStyle = shade(ben.ten, .08); c.fillRect(X + 3, Y - 7 + i * 4, 6, 3); } c.fillStyle = shade(ben.ten, .15); c.fillRect(X - 8, Y - 13, 6, 5);
    /* ritim çubuğu */
    const ry = Math.min(VH - 56, my + 20), hv = this.yol; c.fillStyle = '#0a0718'; c.fillRect(0, ry - 8, VW, 17); c.fillStyle = '#241a48'; c.fillRect(0, ry - 1, VW, 2);
    const yn = this.nota.some(n => !n.d && Math.abs(n.t - this.t) < this.pc); c.fillStyle = yn ? NEON.g : '#e8e4ff'; c.fillRect(cx - 9, ry - 9, 18, 2); c.fillRect(cx - 9, ry + 8, 18, 2); c.fillRect(cx - 9, ry - 9, 2, 19); c.fillRect(cx + 7, ry - 9, 2, 19);
    for (const n of this.nota) { const x = cx + (n.t - this.t) * hv | 0; if (x < -8 || x > VW + 8 || n.d === 1) continue; c.fillStyle = n.d === 2 ? '#5a2030' : NEON.m; c.fillRect(x - 4, ry - 5, 8, 11); if (!n.d) { c.fillStyle = '#ffd0e4'; c.fillRect(x - 3, ry - 4, 3, 3); } }
    const os = (s, y, col, k = 1) => ptext(c, s, (VW - ptextW(s, k)) >> 1, y, col, k); const ys = this.k.ad.toLocaleUpperCase('tr'); os('SEN  -  ' + ys, 14, '#c9b8ff'); os((this.net >= 0 ? '+' : '-') + (Math.abs(this.net)).toFixed(1).replace('.', ':').replace(/:(\d)/, (m, d) => ':' + String(Math.round(+d * 6)).padStart(2, '0')) + ' SAAT', 25, this.net >= 0 ? NEON.g : NEON.r, 2);
    if (this.t < 0 && !this.bit) os('TAM ORTADAYKEN '+(SADE?'E':Ayar.etiket('e')), cy + 20, NEON.a); if (this.yazi) { os(this.yazi.s, cy + 18 - (1 - this.yazi.k) * 8 | 0, this.yazi.iyi ? NEON.g : NEON.r, 2); } if (this.bit) os(this.net > 0 ? 'BİLEK SENİN' : 'BİLEK ONUN', cy + 18, this.net > 0 ? NEON.g : NEON.r, 2);
  },
};

/* ---------- mesai ---------- */
const ADRES = ['no2', 'no3', 'no4', 'no5', 'no6', 'no7', 'no8', 'no10', 'no12', 'otel'];
function isBasla(tur) {
  const [dk, sn, n] = tur === 'mesai' ? [EK.SHIFT_MIN, EK.SHIFT_SEC, EK.SHIFT_PAKET] : tur === 'yevmiye' ? [EK.GIG_MIN, EK.GIG_SEC, 3] : [EK.EXTRA_MIN, EK.EXTRA_SEC, 3];
  const a = ADRES.slice().sort(() => R() - .5); while (a.length < n) a.push(pick(ADRES)); G.is = { tur, kalan: a.slice(0, n), elde: [], n, bitti: 0, son: sn, sn, dk }; G.hiz = dk / sn; oy.x = KAPI.depo.x; oy.y = KAPI.depo.y + 6; oy.nefes = 100; oy.yoruldu = false; bildir(!SADE && document.body.classList.contains('dokunmatik') ? 'Turuncuda al, mavide teslim et. KOŞ düğmesini basılı tut.' : 'Turuncu okta paket al, mavi okta teslim et. Koş: Shift');
  if (!SADE) Vardiya.basla(G.is);
  return new Promise(r => { G.is.coz = r; });
}
function isAdim(dt) {
  const s = G.is; s.son -= dt; const yn = k => Math.hypot(oy.x - k.x, (oy.y - k.y)) < 17;
  if (!SADE) Vardiya.adim(s, dt);
  if (yn(KAPI.depo) && s.elde.length < 3 && s.kalan.length) { while (s.elde.length < 3 && s.kalan.length) s.elde.push(s.kalan.shift()); Ses.paket(); }
  for (const a of s.elde.slice()) if (yn(KAPI[a])) { if (!SADE) Vardiya.teslim(s, a); s.elde.splice(s.elde.indexOf(a), 1); s.bitti++; G.ist.paket++; Ses.paket(); for (let i = 0; i < 7; i++) parca.push({ tip: 'dunya', x: KAPI[a].x + rnd(-12, 12), y: KAPI[a].y - rnd(6, 24), vy: -22, s: '+', k: 0, v: 1.3, col: NEON.g }); if (R() < .5) de({ x: KAPI[a].x, y: KAPI[a].y }, sozSec(TESLIM_LAF), 2); }
  if (s.son <= 0 || s.bitti >= s.n) { const kal = Math.max(0, s.son) * G.hiz / 60; if (SADE) { G.dk += kal * 60; G.yasanan += kal * 60; G.t -= kal; }
    else { sureGec(kal * 60); if (G.t <= 0) sifir(); }
    G.hiz = 1; const c = s.coz; G.is = null; if (G.t > 0) c(s); }
}
const itb = () => Math.min(G.itibar, DENGE.REP_CAP);
const isCarpan = () => (1 - DENGE.HUNGER_PEN * Math.min(2, G.yedi ? 0 : G.ac + 1)) * (1 - DENGE.TIRED_PEN * (G.yorgun ? 1 : 0)) * (1 + DENGE.REP_WAGE * itb());
async function depo() {
  if (acikOlay('grev') && !G.calisti && G.dk <= 1200) await olayBul('grev').akis();
  const arka = !SADE && G.ajanda?.bitti.grev === 'arka';
  const d = G.dk, acik = d >= 360 && d < 1440, gec = d > 540; if (!acik) return de2('amir', 'Depo gece yarısından sonra kapalı. Sabah gel. Rüyanda koşarsan sayılmaz.', 'Peki');
  const u = []; if (!G.yedi) u.push('karnın aç'); if (G.yorgun) u.push('yorgunsun');
  const c = await sor('amir', !G.tanisma.amir ? 'Babanın yerine sen mi geldin? İyi. O da geç kalırdı. Paketi al, kapıya bırak, nefesini kendine sakla.' : G.calisti ? 'Yine mi sen? Gündüz yetmedi demek. Kimseye yetmiyor.' : u.length ? `Halin ne senin? Belli ki ${u.join(', ')}. Maaştan düşer, vicdandan değil.` : sozSec(AMIR_LAF), [
    { t: 'Tam mesai (10 saat)', id: 'mesai', alt: (gec ? 'geç kaldın: taban −%20' : 'ortalama 31 saat kazanç') + (SADE ? '' : bordro()), kapali: G.calisti ? 'bugün çalıştın' : !SADE && Takvim.bayram() ? 'Bayram. Yevmiye açık.' : arka ? 'arka kapıda yevmiye var' : d > 720 ? 'öğlen oldu, geçti' : 0 },
    { t: 'Yevmiye (4 saat)', id: 'yevmiye', alt: !SADE && Takvim.bayram() ? 'bayram yevmiyesi, yaklaşık ' + Math.round(DENGE.GIG_PAY * Takvim.yevmiyeCarpani()) + ' saat' : 'yaklaşık 10 saat kazanç', kapali: G.calisti ? 'bugün çalıştın' : d > 1200 ? 'geç oldu' : 0 },
    { t: 'Akşam ek işi (2 saat)', id: 'ek', alt: 'yaklaşık 5,5 saat, yarın yorgun kalkarsın'+(SADE?'':Takvim.ekNotu()), kapali: G.ek ? 'yaptın' : !G.calisti ? 'önce gündüz işi' : d < 960 ? '16:00\'dan sonra' : 0 }, { t: 'Vazgeç', id: 'x' }]);
  G.tanisma.amir = 1; Panel.kapat(); if (c === 'x') return;
  if (c !== 'yevmiye' && c === 'mesai' && G.t < 10.5) { const e = await sor('amir', `Kolunda ${fmt(G.t)} var, mesai on saat. Ortasında ölürsen paketi kim taşıyacak?`, [{ t: 'Yevmiyeye yazıl', id: 'y' }, { t: 'Yine de çalışacağım', id: 'e', alt: 'mesai bitmeden saatin biter' }, { t: 'Vazgeç', id: 'x' }]); Panel.kapat(); if (e === 'x') return; if (e === 'y') return isYurut('yevmiye', gec); }
  return isYurut(c, gec);
}
async function isYurut(c, gec, kalan) {
  const g = G, crp = kalan?.carpan ?? isCarpan(); G.mesgul = false; if (c === 'ek') G.ek = true; else { G.calisti = true; G.yediIs = true; }
  const sonuc = kalan ? new Promise(r=>{kalan.coz=r;}) : isBasla(c);
  if (!SADE && !kalan) { Object.assign(G.is,{gec,carpan:crp}); Kayit.dene(true); }
  const s = await sonuc; G.mesgul = true; const pf = clamp(DENGE.PERF_MIN + EK.PERF_PAKET * s.bitti, DENGE.PERF_MIN, DENGE.PERF_MAX);
  const para = (c === 'mesai' ? DENGE.WAGE_BASE * (gec ? 1 - EK.LATE_PEN : 1) + DENGE.WAGE_BONUS * pf : (c === 'yevmiye' ? DENGE.GIG_PAY * (SADE ? 1 : Takvim.yevmiyeCarpani()) : DENGE.EXTRA_PAY) * (.4 + .6 * s.bitti / s.n)) * crp;
  if (c === 'ek') G.yorgunYarin = true; al(para, VW / 2, VH * .4); const ks = [];
  // Tam mesainin brütüne o gün ödenen Kurul zammı da girer.
  if (!SADE && c === 'mesai') {
    const once=G.ist.kaz;
    Takvim.bordro(c,s,ks);
    kesintiYap(para+(G.ist.kaz-once),ks);
  }
  if (!SADE && c === 'yevmiye' && G.ajanda.bitti.grev === 'arka') { al(O.arkaPrim); ks.push('ayrıca bir saat kapı payı'); } if (crp < 1) ks.push('açlık ya da yorgunluk kesildi'); if (gec && c === 'mesai') ks.push('geç kaldığın kesildi'); if (G.itibar) ks.push('mahalle torpili eklendi');
  if (!SADE) { if (c !== 'mesai') Takvim.bordro(c,s,ks); kaydet(); }
  await de2('amir', `${s.bitti}/${s.n} paket. ${s.bitti >= s.n ? 'Hepsi mi? Hedefi yükselteceğim, sağ ol.' : s.bitti > s.n * .55 ? 'Fena değil. İyi de değil.' : 'Bunu kaplumbağa da yapardı. Onların ömrü uzun ama.'} Al: ${fmt(para)}.${ks.length ? ' (' + ks.join(', ') + '.)' : ''}`, 'Eyvallah'); Panel.kapat(); if (G === g) G.mesgul = false;
}

/* ---------- dükkânlar ---------- */
async function bakkal() {
  if (!SADE && Mahir.acik()) await Mahir.yuzles('bakkal');
  await sahneyeGir('ic_bakkal'); let s = G.tanisma.nuri ? sozSec(NURI_LAF) : '"Başın sağ olsun evlat. Baban iyi adamdı. Defterde adı hâlâ duruyor, ben çizemedim."'; if (!SADE && !G.tanisma.nuri && Miras.iz()) s=Miras.iz()+' adına bir satır açık kalmış. Seninkini altına yazayım.';
  G.tanisma.nuri = 1; if (G.ziplaBugun) { s = '"Etiketler sabah bir zıpladı, hâlâ yere inmedi. Merkez kokuyu almış."'; Ses.etiket(); }
  for (; ;) {
    const y = enf(DENGE.FOOD), lim = veresiyeLimiti(), bos = lim - G.veresiye;
    const c = await sor('nuri', s, [
      { t: 'Erzak: ekmek, çorbalık', id: 'y', h: y, alt: 'sen ve Elif, bir gün', kapali: G.yedi ? 'bugünlük aldın' : 0 },
      { t: 'Veresiye yazdır', id: 'v', alt: 'defterde yer: ' + fmt(Math.max(0, bos)), kapali: G.yedi ? 'bugünlük aldın' : bos < y ? (!SADE && Mahir.kapali('nuri') ? 'defter sana kapalı' : G.itibar ? 'defter dolu' : 'önce mahalle seni tanısın') : 0 },
      { t: 'Enerji içeceği', id: 'i', h: EK.DRINK * G.fiyat, alt: 'bugün nefesin iki kat dayanır', kapali: G.icecek ? 'içtin, kalbin duyuyor' : 0 },
      ...(G.veresiye > 0 ? [{ t: 'Defteri kapat', id: 'k', h: G.veresiye }] : []), { t: 'Çık', id: 'x', sec: Panel.tur > 0 }]); Panel.tur++;
    if (c === 'x') break;
    if (c === 'y') { ver(y, 'Yemek'); G.yedi = true; s = '"Afiyet olsun. Ekmek dünkü, fiyat bugünkü."'; }
    if (c === 'v') { G.veresiye += y; if(!SADE) Mantik.hatirla('nuri','borc'); G.yedi = true; s = `"Yazdım: ${fmt(y)}. Defterde toplam ${fmt(G.veresiye)}. Yazıyorum ama içim yazmıyor."`; Ses.yazici(); }
    if (c === 'i') { ver(EK.DRINK * G.fiyat, 'Ufak tefek'); G.icecek = true; s = '"Bunu içen dün duvara koştu. Duvar özür diledi."'; }
    if (c === 'k') { ver(G.veresiye, 'Yemek'); G.veresiye = 0; if(!SADE) Mantik.hatirla('nuri','odedi'); s = '"Çizdim. Elim titredi, alışık değilim."'; }
  } await sahnedenCik();
}
function taksitOde(tk) {
  if(!SADE) Mantik.hatirla('kadir','odedi');
  ver(tk,'Baba borcu'); G.baba-=tk; G.taksit=true; if(G.vadeciSokak) vadeciGit();
}
function krediAl() {
  if(!SADE) Mantik.hatirla('kadir','borc');
  al(DENGE.LOAN,undefined,undefined,false);
  G.borclar.push({gun:G.gun+DENGE.LOAN_DAYS,m:DENGE.LOAN_BACK,ana:DENGE.LOAN});
}
async function saatci() {
  await sahneyeGir('ic_saatci'); let ruh, s = G.tanisma.kadir ? sozSec(KADIR_LAF) : `"Hoş geldiniz. Babanızın bana ${fmt(G.baba)} borcu vardı. Kendisi vefat etti, borç gayet sağlıklı. Her cuma 24 saat."`; G.tanisma.kadir = 1;
  for (; ;) {
    const tk = Math.min(DENGE.INSTALL, G.baba), b = G.borclar.slice().sort((a, b) => a.gun - b.gun)[0];
    const c = await sor('kadir', s, [
      { t: 'Baba borcu taksiti', id: 't', h: tk, alt: 'kalan borç ' + fmt(G.baba), kapali: G.taksit ? 'bu hafta ödendi' : G.baba <= 0 ? 'bitti' : 0 },
      { t: 'Ömür kredisi çek: +24 saat', id: 'b', alt: `${DENGE.LOAN_DAYS} gün sonra ${DENGE.LOAN_BACK} saat ödersin`, kapali: G.borclar.length >= DENGE.LOAN_MAX ? 'iki borcun var' : 0 },
      ...(b ? [{ t: 'Krediyi kapat', id: 'k', h: b.m, alt: `vade: ${GUNLER[(b.gun - 1) % 7].toLocaleLowerCase('tr')} akşamı` }] : []), { t: 'Çık', id: 'x', sec: Panel.tur > 0 }], ruh); Panel.tur++; ruh = null;
    if (c === 'x') break;
    if (c === 't') { taksitOde(tk); s = '"Babanız sizinle gurur duyardı. Ya da kıskanırdı."'; }
    if (c === 'b') { ruh = 'gulen'; krediAl(); s = '"İmza yok, sözleşme yok. Bileğinizi biliyorum, yeter."'; }
    if (c === 'k') { borcOde(b); s = '"Zamanında ödediniz. Ne tatsız."'; }
  } await sahnedenCik();
}
function borcOde(b) { if(!SADE) Mantik.hatirla('kadir','odedi'); ver(b.m, 'Tefeci'); G.ist.faiz += Math.max(0, b.m - b.ana); G.borclar.splice(G.borclar.indexOf(b), 1); }
async function kahve() {
  await sahneyeGir('ic_kahvehane'); let s = G.tanisma.kahve ? sozSec(KAHVE_GIRIS) : '"Hoş geldin. Burada zaman geçmez, el değiştirir."'; G.tanisma.kahve = 1;
  for (; ;) {
    const c = await sor('kahveci', s, [{ t: 'Yazı tura: 8 saatlik el', id: 'k', h: DENGE.BET, alt: 'kazanırsan 8 saat kâr' }, { t: 'Bilek kapışması: Bilekçi Recep', id: 'b', alt: masaYazisi(), kapali: recepSiniri() }, { t: 'Çay', id: 'c', h: 4 / 60 * G.fiyat }, ...(!SADE?Takvim.falMenu():[]), { t: 'Çık', id: 'x', sec: Panel.tur > 0 }]); Panel.tur++;
    if (c === 'x') break;
    if(!SADE && ['fal','kursun'].includes(c)) {s=Takvim.fal(c);continue;}
    if (c === 'c') { ver(4 / 60 * G.fiyat, 'Ufak tefek'); s = '"' + sozSec(KAHVE_CAY) + '"'; }
    if (c === 'k') { ver(DENGE.BET, 'Kumar'); G.ist.kumarEl++; if (!SADE) Kayit.risk('kumar'); Panel.kapat(); await paraAt(); if (R() < DENGE.BET_P) { al(DENGE.BET * 2, undefined, undefined, false); G.ist.har.Kumar -= DENGE.BET; G.ist.kumarNet += DENGE.BET; G.gunGid -= DENGE.BET; G.gunKaz += DENGE.BET; s = sozSec(KAHVECI_KAZ); } else { G.ist.kumarNet -= DENGE.BET; Ses.vur(false); sarsinti = 3; s = sozSec(KAHVECI_KAY); } if (!SADE) kaydet(); }
    if (c === 'b') {
      const b = await sor('recep', !SADE && G.gun>=10 && !G.recepDili ? (G.recepDili=true,Dil.sec('Ulan, bilek benim. Üçte birini şu boktan masa alacak.','Şu masaya bak. Kolu yok, yine üçte birini alacak.')) : '"Bilek bilek üstüne. Kaç saatine? Bahis büyüdükçe hızlanırım. Kazanırsan üçte biri masanın, âdettendir."', [...EK.DUEL_BETS.map(b => ({ t: b + ' saat', id: b, bahis:b, kapali: G.t <= b + .5 ? 'o kadar ömrün yok' : 0, alt: b === 2 ? 'yavaş' : b === 6 ? 'orta' : 'hızlı' })), { t: 'Vazgeç', id: 0 }]);
      if (b) { G.kapisma++; if (!SADE) G.recepSayi = (G.recepSayi || 0) + 1; const n = await Duel.oyna('recep', b, { 2: .15, 6: .5, 12: .85 }[b] + Math.min(EK.DUEL_RAMP_MAX, G.ist.kazK * EK.DUEL_RAMP)); s = n > 0 ? `"Recep yenildi. Masa payı ${fmt(Duel.pay)} bana, yas Recep'e."` : '"Bilek gitti, ama elin duruyor. Olumlu bakıyorum."'; } else s = '"Akıllı çocuk. Sıkıcı ama akıllı."';
    }
  } await sahnedenCik();
}
async function paraAt() { const e = $('para'); e.hidden = false; for (let i = 0; i < 5; i++) { Ses.ton(1500 + i * 60, .04, .05); await bekle(.18); } e.hidden = true; }
async function muhtar() {
  let s = !SADE && G.gun>=10 && !G.muhtarDili ? (G.muhtarDili=true,Dil.sec('Bok yemişler, resmî yazısı da geldi. Mühür bende, kâğıt onlarda.','Yanılmışlar. Mühür bende, kâğıt onlarda.')) : G.tanisma.muhtar ? sozSec(MUHTAR_LAF) : 'Hoş geldin evladım. Ben bu mahallenin hafızasıyım. Hafıza ücretli.'; G.tanisma.muhtar = 1;
  for (; ;) {
    const c = await sor('muhtar', s, [{ t: 'Bilgi satın al', id: 'b', h: EK.TIP }, { t: 'Vakit sandığına bağış', id: 's', h: DENGE.HELP_GIVE, alt: '+1 itibar', kapali: G.sandik ? 'bugün verdin' : 0 }, { t: 'Büyük bağış', id: 'B', h: EK.BIG_GIVE, alt: `+${EK.BIG_REP} itibar, yarın fiyatlar +%5`, kapali: G.bagis ? 'bugün verdin' : 0 }, { t: 'Çık', id: 'x', sec: Panel.tur > 0 }]); Panel.tur++;
    if (c === 'x') break;
    if (c === 'b') { ver(EK.TIP, 'Ufak tefek'); G.ipucu = ((G.ipucu ?? -1) + 1) % IPUCU.length; s = IPUCU[G.ipucu]; }
    if (c === 's') { ver(DENGE.HELP_GIVE, 'Yardım'); G.sandik = true; yardimEt(DENGE.HELP_GIVE, 1); s = 'Sandığa girdi. Kapağı da ses çıkardı, demek ki boşmuş.'; }
    if (c === 'B') { ver(EK.BIG_GIVE, 'Yardım'); G.bagis = true; G.zipla = 1; yardimEt(EK.BIG_GIVE, EK.BIG_REP); s = 'Allah razı olsun. Merkez razı olmaz ama. Yarın etiketlere hazırlan.'; }
  } Panel.kapat();
}
function yardimEt(h, i) { if(!SADE) Daire.hatir('muhtar'); G.ist.verilen += h; G.itibar = Math.min(DENGE.REP_CAP, G.itibar + i); bildir(`İtibar ${G.itibar}. Mahalle seni konuşuyor.`, 'iyi'); }
async function kopru() {
  if (!SADE) return muhlet();
  await sahneyeGir('kopru'); const c = G.t >= DENGE.BRIDGE; await de2('gorevli', c ? '"120 saat mi? ...Vay. Yalnız köprü bakımda. 1973\'ten beri. Yakında açılacak, 1. perde bitsin."' : `"Mühlet Köprüsü. Geçiş 120 saat. Sizde ${fmt(G.t)} görüyorum. Manzaraya bakmak şimdilik ücretsiz."`, c ? 'Peki' : 'Baktım, yeter'); await sahnedenCik();
}
async function depo9() {
  if (G.dk < 1320) return de2('ben', 'Depo 9. Arka kapı kilitli. Ondan sonra bekçi çay molasına çıkarmış. Öyle derler. Ben sormadım.', 'Sonra').then(() => Panel.kapat());
  if (G.vurgun) return de2('ben', 'Bu gece bir kez denedim. İkincisi cesaret değil, istatistik.', 'Git').then(() => Panel.kapat());
  if (G.gun - (G.vurgunGun ?? -9) <= EK.HEIST_COOLDOWN) return de2('ben', 'Kapıya yeni bekçi koymuşlar, çayını da eşikte içiyor. Son işten sonra buradan üç gece ekmek çıkmaz.', 'Uzaklaş').then(() => Panel.kapat());
  const c = await sor('ben', 'Kapı aralık. İçeride bir kasa dolusu saat var, hepsi başkasının ömrü. Yakalanırsam 14 saat ceza, üstüne öğlene kadar nezaret: bir günden fazlası yanar. Kolumda iki gün yoksa bu vurgun değil, veda.', [{ t: 'İçeri gir', id: 'g', alt: `${SADE ? 'kazanç 40-80 saat' : kasaBilgi()} · yakalanma yaklaşık %${Math.round(yakalanma(nobet(), 1) * 100)}, elin titrerse fazlası` + (G.t < EK.HEIST_SAFE ? ` · kolunda ${EK.HEIST_SAFE} saat yok: yakalanırsan toparlanamazsın` : '') }, { t: 'Vazgeç', id: 'x' }]); Panel.kapat(); if (c === 'x') return;
  G.vurgun = true; G.vurgunGun = G.gun; if (!SADE) Kayit.risk('vurgun'); let k = 0; for (const a of ['KAPI KİLİDİ', 'ALARM TELİ', 'SAAT KASASI']) k += CARPAN[await Cubuk.oyna(a, 1.1 + .15 * G.aranma + k * .12)] / 3;
  if (R() < yakalanma(nobet(), k)) { G.aranma += DENGE.HEAT_HEIST_CAUGHT; Ses.siren(); flas = { c: 'rgba(255,30,60,A)', a: .7, v: .8 }; await de2('zabita', '"Dur! Vakit Zabıtası! Elindeki saatleri yere, kendininkini bana uzat."', 'Uzat'); Panel.kapat(); ver(Math.min(G.t - .5, DENGE.HEIST_FINE), 'Ceza'); await nezaret(); }
  else { const h = rnd(...DENGE.HEIST_GAIN) * ganimetCarpani(); if (!SADE) G.vurgunAdet++; G.aranma += DENGE.HEAT_HEIST; G.zipla = 1; G.ist.calinan += h; al(h); if (!SADE) kaydet(); await de2('ben', `${fmt(h)}. Kolum ısındı. Bunlar kimindi, düşünmeyeceğim. Yarın etiketler düşünür zaten.`, 'Uzaklaş'); Panel.kapat(); }
}
async function cepYokla(k) {
  k.durum = 'dur'; G.cep++; k.soyuldu = true; if (!SADE) Kayit.risk('cep',0,k); const c = CARPAN[await Cubuk.oyna('CEBİNİ YOKLA', 1.25 + .2 * G.aranma)];
  if (R() < yakalanma(DENGE.PICK_CATCH, karanliktaCep() ? c * O.karanlik : c)) { G.aranma += DENGE.HEAT_CAUGHT; Ses.siren(); flas = { c: 'rgba(255,30,60,A)', a: .6, v: .9 }; de(k, 'Hırsız var! Hem de amatör!', 3); await bekle(.7); await de2('zabita', '"Bilek kontrolü. Altı saat ceza. Makbuz ister misin? O da yarım saat."', 'Öde'); Panel.kapat(); ver(Math.min(G.t - .5, DENGE.PICK_FINE), 'Ceza'); }
  else { const h = rnd(...DENGE.PICK_GAIN); G.aranma += DENGE.HEAT_PICK; G.ist.calinan += h; al(h); bildir(`${fmt(h)} çaldın. Hissetmedi bile. Henüz.`); }
  if (!SADE) aniyiYaz(k, 'caldi');
  k.durum = 'yuru'; k.saat = Math.min(k.saat, 4); if (!SADE) kaydet();
}

/* Vadeci müşterisini sabaha çıkaracak kadarını bırakır: 22:00'de 14 saat, erken saatte daha fazlası */
// Uzun oyunda zorla tahsilat yarınki mesaiyi bırakır. Evsizin yatak parası da kalır.
const tahsilCizgisi = () => sabahCizgisi() + (SADE ? 0 : P1.birakir + (G.evsiz ? P1.kahve : 0));
// Sabır bitince ne yürüyüş payı kalır ne yatak parası. Geriye prototipteki sert pay kalır.
const sabirli = n => { const kesinti = P1.sabir * (n || 0), sert = DENGE.RES - DENGE.COLLECT_LEAVE; return kesinti >= sert ? sabahCizgisi() - sert : tahsilCizgisi() - kesinti; };
// Kendi kredisini her erteleyişinde de aynı sabır azalır. Elif’in kredisi sayılmaz.
const krediBirakir = () => SADE ? sabahCizgisi() : sabirli(G.devir);
// Gücü yettiği hâlde ödemeyen her seferinde Vadeci’nin sabrından yer. Sonunda eski sert pay kalır.
const vadeciBirakir = () => SADE ? sabahCizgisi() - (DENGE.RES - DENGE.COLLECT_LEAVE) : sabirli(G.kacis);
/* ---------- ev, gece, ziyaretler ---------- */
async function ev() {
  if (!SADE && Mahir.acik()) await Mahir.yuzles();
  if (G.bitti) return;
  if (!SADE && G.evsiz) return kapiOnu();
  if (!SADE) Gelisim.eve();
  await sahneyeGir('ic_ev'); let ruh, s = !G.tanisma.elif ? 'Erken kalktın. Bakkala uğra, sonra depoya git. Saat 9\'u geçerse maaştan keserler.' : elifSozu(); G.tanisma.elif = 1;
  for (; ;) {
    const son = sonGece(), kalanS = ((son ? 1440 : 1800) - G.dk) / 60, az = G.t < kalanS;
    const c = await sor('elif', s, [{ t: son ? 'Gece yarısını bekle' : 'Yat uyu (sabah 06:00\'ya kadar)', id: 'u', alt: (son ? `gece yarısına ${fmt(kalanS)}` : `${fmt(kalanS)} uyursun`) + (az ? (son ? ' · GECE YARISINA ÇIKAMAZSIN' : ' · SABAHA ÇIKAMAZSIN') : ''), kapali: G.dk < 780 && G.dk >= 360 ? 'daha yeni kalktın' : 0 }, { t: 'Elif\'e takıl', id: 'e' }, { t: 'Dışarı çık', id: 'x' }, ...elifSecenekleri(), ...(!SADE && Katlar.acik() ? [Katlar.secenek()] : [])], ruh); ruh = null;
    if (c === 'x') break; if (c === 'e') { ruh = 'gulen'; s = elifSozu(true); continue; }
    if (c === 'aktar' || c === 'yevmiyeElif' || c === 'odunc') { s = elifKarari(c); continue; }
    if (c === 'kat') { s = await Katlar.gez(); if (G.bitti || G.t <= 0) return; continue; }
    if (az) { const e = await sor('elif', son ? `Kolunda ${fmt(G.t)} var, gece yarısına ${fmt(kalanS)}. ${G.gun === 7 ? 'Doğum günüme yetişemiyorsun, haberin olsun.' : 'Geceyi çıkaramazsın.'}` : `Kolunda ${fmt(G.t)} var. Bununla yatarsan sabah seni ben kaldırırım. Yani kaldıramam.`, [{ t: 'Haklısın, bir çare bulayım', id: 'h' }, { t: son ? 'Yine de bekle' : 'Yine de yat', id: 'y' }]); if (e === 'h') { s = 'Kadir\'e gitme de... gideceksin değil mi?'; continue; } }
    if (await gece() === false) { s = 'Kadir açık, kahve açık, depo gece yarısına kadar açık. Seçenek bol, hepsi kötü.'; continue; } return;
  } await sahnedenCik();
}
async function odemeler(nerede) {
  if(!SADE) await Daire.tahsil();
  for (const b of G.borclar.slice()) if (G.gun >= b.gun) {
    const pay = krediBirakir();
    if (G.t > b.m + pay) { await de2('vadeci', `Kredi. ${b.m | 0} saat. Vadesi bu akşam.`, 'Öde'); borcOde(b); }
    else { const a = clamp(G.t - pay, 0, b.m); if (!SADE && b.sahibi !== 'elif') G.devir = (G.devir || 0) + 1; await de2('vadeci', `Kredi. Sende yok. ${a > .1 ? fmt(a) + ' alıyorum, k' : 'K'}alanı bir buçuk katıyla ${DENGE.LOAN_DAYS} gün sonra.${G.devir > 1 ? ' Sabrım da faizli. Bir dahakine yatak paranı düşünmem.' : ''}`, 'Tamam'); if (a > .1) ver(a, 'Tefeci'); const y = (b.m - a) * DENGE.LOAN_ROLL; G.borclar.splice(G.borclar.indexOf(b), 1, { ...b, gun: G.gun + DENGE.LOAN_DAYS, m: y, ana: b.ana - a > 0 ? b.ana - a : 0 }); }
  }
  if (cumaGunu() && !G.taksit && G.baba > 0) await vadeci(nerede);
  if (pazarGunu()) { if (G.veresiye > 0) { if (G.t > G.veresiye + sabahCizgisi()) { await de2('nuri', `"Pazar, defter kapanıyor. ${fmt(G.veresiye)}. Kapıya kadar geldim, ayakkabı çıkarmayayım."`, 'Öde'); ver(G.veresiye, 'Yemek'); G.veresiye = 0; } else { await de2('nuri', '"Defteri kapatamadın ha. Ben unutmam. Mahalle de unutmasın diye söyledim bir iki kişiye."', 'Utan'); G.itibar = Math.max(0, G.itibar - 3); } } if (!G.kiraTamam && !G.evsiz) await kira(true); }
}
async function vadeci() {
  let ruh, s = 'Cuma. Taksit. 24 saat.';
  for (; ;) {
    const tk = Math.min(DENGE.INSTALL, G.baba), c = await sor('vadeci', s, [{ t: 'Taksiti öde', id: 'o', h: tk }, { t: '"Haftaya veririm."', id: 'h' }, { t: 'Bilek kapış (12 saat, bahsi o seçti)', id: 'k', bahis:12, alt: 'yenersen bu hafta bir şey alamaz', kapali: G.t <= 12.5 ? 'o kadar ömrün yok' : 0 }, { t: '"Al, ne varsa."', id: 'z', sec: !SADE && G.t - tk < sabahCizgisi(), alt: 'en çok 12 saat alır, kalan borç ×1,25' }], ruh);
    if (c === 'h') { ruh = 'ofkeli'; s = G.t >= 168 ? 'Haftan varmış. O zaman şimdi ver.' : `Haftaya mı? Kolunda ${fmt(G.t)} var. Senin haftan yok.`; continue; }
    if (c === 'o') { ver(tk, 'Baba borcu'); G.baba -= tk; await de2('vadeci', 'Güzel. Haftaya görüşürüz. Haftaya kalırsan.', 'Git artık'); }
    if (c === 'z') { const takip = SADE ? '' : takipEt(); const a = clamp(G.t - vadeciBirakir(), 0, SADE?DENGE.COLLECT_FORCE:Math.min(G.baba,Gelisim.tahsil())); if (a > .05) ver(a, 'Baba borcu'); G.baba = (G.baba - a) * (1 + DENGE.MISS_INTEREST); await de2('vadeci', takip + (a > .05 ? `${fmt(a)} aldım. Gerisini almıyorum. Ölü müşteri taksit ödemez. Kalan borç ${fmt(G.baba)}.` : `Almaya değmez. Ölü müşteri taksit ödemez. Kalan borç ${fmt(G.baba)}.`), 'Kolunu ovuştur'); }
    if (c === 'k') { const n = await Duel.oyna('vadeci', 12, .95); if (n < 0) G.baba = Math.max(0, G.baba + n); G.baba *= 1 + DENGE.MISS_INTEREST; if (!SADE) {G.taksit=true; kaydet();} await de2('vadeci', n > 0 ? `...Bilek varmış. Kadir Bey duymasın. Borç yine de büyür: ${fmt(G.baba)}.` : `Zayıf. ${fmt(-n)} borçtan düştü, faiz bindi. Kalan ${fmt(G.baba)}.`, 'Nefes al'); }
    G.taksit = true; Panel.kapat(); return;
  }
}
async function kira(kapida) {
  const k = enf(DENGE.RENT), c = await sor('hatice', kapida ? `Pazar oldu evladım. Kira ${fmt(k)}. Çorba da getirdim, içerken konuşuruz.` : `Kiraya mı geldin? ${fmt(k)} bu hafta. Fiyatı ben koymuyorum, sabah ben de okuyorum.`, [{ t: 'Kirayı öde', id: 'o', h: k }, { t: kapida ? '"Bir hafta idare et Hatice Teyze."' : 'Akşama kalsın', id: 'x', sec: !SADE && G.t - k < sabahCizgisi(), alt: kapida ? 'iki hafta üst üste olursa sokaktasınız' : '' }], kapida ? 'corba' : null);
  if (!SADE && (c === 'o' || kapida)) kiraSonucu(c === 'o',k);
  if (c === 'o') { ver(k, 'Kira'); G.kiraTamam = true; await de2('hatice', 'Allah saatini uzun etsin. Çorbayı bitirin, tencere lazım.', 'Sağ ol'); }
  else if (kapida) { G.kiraKacan++; G.kiraTamam = true; await de2('hatice', G.evsiz ? 'Anahtarı alayım evladım. Kilidi de değiştirdim. Çorbayı sahanlığa bırakırım.' : 'Ederim. Bir hafta ederim. İkincide beni de idare edecek biri lazım. Çorbayı için, soğumasın.', 'Mahcup ol'); } Panel.kapat();
}
async function gece() {
  if (!SADE && G.gun >= P1.gun) return ayKapat();
  if (pazarGunu()) return final(); const once = G.t; await odemeler('ev'); Panel.kapat();
  /* tahsilat çizginin altına düşürdüyse oyuncu uyumadan önce çare arayabilsin */
  if (G.t < once - .05 && G.t < sabahCizgisi()) { const c = await sor('elif', `Gittiler. Kolunda ${fmt(G.t)} kaldı, sabah çizgisi ${fmt(sabahCizgisi())}. Bu hâlde yatarsan yarın mesaiye yetmez.`, [{ t: 'Kalk, bir çare bul', id: 'kalk' }, ...(!SADE && Kardes.verir() ? [Kardes.secenek()] : []), { t: 'Yine de yat', id: 'yat' }]); if (c === 'odunc') await de2('elif', Kardes.iste()); Panel.kapat(); if (c === 'kalk') return false; }
  const uyku = (1800 - G.dk) / 60; gunSonu(true); G.durum = 'uyku'; G.hiz = Math.max(1, (1800 - G.dk) / 5); while (G.dk < 1800) await bekle(.05); G.hiz = 1; G.durum = null; if (uyku < 5 && !(!SADE && Gelisim.evde('yatak'))) G.yorgunYarin = true; await yeniGun();
}
async function uykusuzSabah() { if (!SADE && G.gun >= P1.gun) return ayKapat(); if (pazarGunu()) return final(); if (!sahne) await odemeler('sokak'); Panel.kapat(); G.yorgunYarin = true; gunSonu(true); await bekle(1.6); await yeniGun(); }
async function nezaret() {
  Panel.kapat(); await sahneyeGir('nezaret'); if (!SADE && G.semt) Semt.birak({x:940,y:150}); if (cumaGunu() && !G.taksit && G.baba > 0) { const a = clamp(G.t - vadeciBirakir(), 0, SADE?DENGE.COLLECT_FORCE:Math.min(G.baba,DENGE.COLLECT_FORCE)); if (a > .05) ver(a, 'Baba borcu'); G.baba = (G.baba - a) * 1.25; G.taksit = true; bildir('Vadeci nezarete de geldi. Ziyaretçi sayıldı.', 'kotu'); }
  if (!SADE && G.gun >= P1.gun) return ayKapat();
  if (pazarGunu()) return final(true);
  await de2('zabita', '"Öğlene kadar misafirimizsin. Saatin içeride de akıyor, o bizden değil."', 'Otur'); Panel.kapat(); G.durum = 'nezaret'; const hedefD = Math.max(1800, G.dk); G.hiz = Math.max(60, (hedefD - G.dk) / 3); while (G.dk < 1800) await bekle(.05); G.yorgunYarin = false; await yeniGun(true); if (!SADE) return nezarettenCik(); G.durum = 'nezaret'; G.hiz = (720 - G.dk) / 2.6; while (G.dk < 720) await bekle(.05); G.hiz = 1; G.durum = null; oy.x = 940; oy.y = 150; await sahnedenCik(); bildir('Öğlen oldu, serbestsin. Bugün yalnızca yevmiye çıkar.', 'kotu');
}
function gunSonu() { $('gunOlay').textContent = ''; $('perdeUst').textContent = `${G.gun}. GÜN BİTTİ`; $('perdeAlt').textContent = `Bugün giren ${fmt(G.gunKaz)}, çıkan ${fmt(G.gunGid)}. Uyurken de akıyor.`; $('perdeHaber').textContent = ''; perde(true); }
function perde(v) { $('perde').classList.toggle('ac', v); }
/* Sabah kartı yazısı kadar durur. E ya da dokunuş kapatır. Metni gün boyu Haberler'de kalır.
   Robotlar kareyi elle ilerletir ve kartı okumaz; onlarda süre sabittir ki bir cümle eklemek ölçümü kaydırmasın. */
async function kartBekle() {
  const e = $('perdeGec'), s = clamp(2.5 + $('gunOlay').textContent.length / 30, 3.6, 9); let gec = false;
  const f = o => { if (o.type === 'pointerdown' || TUS[o.code] === 'e') gec = true; };
  e.hidden = false; e.textContent = document.body.classList.contains('dokunmatik') ? 'Dokun, geç' : 'E · geç';
  addEventListener('keydown', f, true); addEventListener('pointerdown', f, true);
  for (let t = 0; t < s && !(gec && t >= .6); t += .1) await bekle(.1);
  removeEventListener('keydown', f, true); removeEventListener('pointerdown', f, true); e.hidden = true;
}
async function yeniGun(hapis) {
  if (!SADE && G.ajanda?.sahte) sahteSaat.aksam();
  if (!SADE && G.semt) Semt.birak({x:KAPI.ev.x,y:KAPI.ev.y+6});
  G.gun++; G.dk = Math.max(360, G.dk - 1440); G.ac = G.yedi ? 0 : G.ac + 1; G.fiyat *= 1 + DENGE.INF_P; G.ziplaBugun = !!G.zipla; if (G.zipla) G.fiyat *= 1 + DENGE.INF_JUMP; G.zipla = 0; G.yorgun = !!G.yorgunYarin; G.yorgunYarin = false; G.aranma = Math.max(0, G.aranma - DENGE.HEAT_DECAY);
  Object.assign(G, { yedi: false, calisti: false, ek: false, cep: 0, vurgun: false, kapisma: 0, sandik: false, bagis: false, icecek: false, yardimSaat: rnd(1100, 1220), yardimBitti: false, gunBas: G.t, gunKaz: 0, gunGid: 0 }); halk = halk.filter(k => k.durum === 'yuru' || k.sp === 'hatice'); halk.forEach(k => { k.soyuldu = false; }); while (halk.length < 17) halk.push(new Kisi());
  if (!SADE) {
    G.hiz=1; G.sabahHapis=!!hapis;
    perdeSabahi(); if(hapis) Arka.hapis(); gunuAc(); Mahalle.sabah(); Dakka.guncelle();
    Gelisim.sabah();
    $('gunOlay').textContent = [ajandaMetni(),sokakNotu(),Semt.ilan(),Mahalle.ilan(),Gelisim.ilan()].filter(Boolean).join('\n');
    if (ONERI_ELIF.izGunleri.includes(G.gun)) { perde(false); await hatira(); }
  }
  if (!SADE && !hapis) Object.assign(oy,{x:KAPI.ev.x,y:KAPI.ev.y+5,yon:0});
  kaydet(); G.akar = false; $('perdeUst').textContent = `${G.gun}. GÜN, ${GUNLER[haftaGunu() - 1]}`; $('perdeAlt').textContent = `Fiyatlar %${(G.fiyat * 100 - 100).toFixed(0)} yukarıda` + (G.ziplaBugun ? ' (bu gece +%5 zıpladı)' : '') + (cumaGunu() ? '. Bu akşam taksit günü.' : G.gun === 7 ? '. Bu akşam kira günü ve Elif\'in doğum günü.' : pazarGunu() && !G.evsiz ? '. Akşam kira günü.' : '.'); $('perdeHaber').textContent = HABER[G.gun - 1]; perde(true); Ses.can(); if (G.ziplaBugun) Ses.etiket();
  if (!hapis) { oy.x = KAPI.ev.x; oy.y = KAPI.ev.y + 5; oy.yon = 0; } if (!SADE) G.kart = $('gunOlay').textContent; await (SADE || elle ? bekle(3.6) : kartBekle()); perde(false); G.akar = true; if (!hapis && sahne) await sahnedenCik(); if (G.yorgun) bildir('Yorgun kalktın. Bugün maaş −%12.', 'kotu');
}
async function final(hapis) {
  if (!SADE && G.gun > 7) return haftaKapat(hapis);
  G.sonHapis = !!hapis;
  if (!sahne) await sahneyeGir('ic_ev'); if (!hapis || !SADE) await odemeler('ev'); Panel.kapat(); if (G.dk < 1440) { G.hiz = Math.max(1, (1440 - G.dk) / 4); while (G.dk < 1440) await bekle(.05); G.hiz = 1; }
  if (!SADE && !hapis) sahne = 'ev_dogumgunu';
  if (hapis) await de2('elif', 'Ziyaret saati on dakikaymış, gardiyan beşini kendine yazdı. Doğum günümü nezarette kutlayan ilk kişi olmayacağım herhalde.'); else await de2('elif', 'Gece yarısı oldu. Pasta almadın değil mi? İyi. Parasını yaşarız.');
  await de2('elif', 'Kolum karıncalanıyor... Bak. Bak, yanıyor.'); flas = { c: 'rgba(57,255,20,A)', a: .9, v: .5 }; Ses.can(); for (let i = 0; i < 26; i++) parca.push({ tip: 'rakam', s: String(ri(0, 9)), x0: VW / 2, y0: VH * .5, x1: VW / 2 + rnd(-120, 120), y1: VH * .5 + rnd(-80, 60), k: -i * .02, v: .9, e: -20, col: NEON.g });
  await de2('elif', '01:00:00:00. Tam bir gün. Herkese aynısını veriyorlar, sonra kimse aynı kalmıyor.'); await de2('elif', G.baba > 0 ? `Babamın borcu da ${fmt(G.baba)}. Artık ikimizin. Çok romantik.` : 'Babamın borcu bitti. Şimdi kendimizinkine başlayabiliriz.'); const c = await sor('elif', 'Yarın ben de iniyorum depoya. İtiraz etme, zaman kaybı.', [{ t: '"Yavaş koş, zengin sansınlar."', id: 1 }, { t: 'Bir şey deme, koluna bak', id: 2 }]);
  Panel.kapat(); if (c === 2) await bekle(1); if (!SADE) return dokumeGec(); G.akar = false; G.bitti = true; kayitSil(); iris.h = 0; await bekle(.6); dekont(true);
}

/* ---------- sokak olayları ---------- */
const vadeciGit = () => { halk = halk.filter(k => k.sp !== 'vadeci'); G.vadeciSokak = false; };
function olaylar(dt) {
  if (sahne) return; const m = halk.find(k => k.durum === 'muhtac');
  if (!G.yardimBitti && !m && G.dk >= G.yardimSaat && !G.is && serbest()) { G.yardimBitti = true; const st = sokakY(oy.y), k = new Kisi({ x: clamp(oy.x + (oy.x > 520 ? -1 : 1) * 130, 30, 1010), y: st === 1 ? 160 : 340, durum: 'muhtac', saat: .75, sus: 99 }); k.olay = YARDIM_OLAY[(G.gun - 1) % YARDIM_OLAY.length]; halk.push(k); de(k, 'Bi\' dakka! Gerçekten bi\' dakka!', 4); Ses.ton(800, .3, .1, 'square', -300); bildir(`${k.ad} batıyor. Kırmızı oku takip et.`, 'kotu'); }
  if (m) { const u = Math.hypot(m.x - oy.x, m.y - oy.y); if (sokakY(m.y) === sokakY(oy.y) && u > 24) m.hedef = [[oy.x, oy.y]]; else if (u <= 24) m.hedef = []; if (m.saat <= 0 && !G.mesgul) { yigil(m); bildir(`${m.ad} olduğu yere yığıldı. Herkes bir an durdu, sonra herkesin işi vardı.`, 'kotu'); } }
  if (cumaGunu() && !G.taksit && G.baba > 0 && G.dk >= 1200 && !G.vadeciSokak) { G.vadeciSokak = true; halk.push(new Kisi({ sp: 'vadeci', ad: 'Vadeci', x: 980, y: 160, durum: 'vadeci', saat: 999, sus: 999 })); bildir('Vadeci sokağa indi. Koşmuyor, çünkü acelesi yok.', 'kotu'); Ses.ton(110, 1, .2, 'sawtooth', -40); }
  const v = G.vadeciSokak && halk.find(k => k.sp === 'vadeci'); if (v) { if (G.taksit) return vadeciGit(); v.rt = (v.rt || 0) - dt; if (v.rt < 0) { v.rt = .7; v.hedefle(oy.x, oy.y); } if (Math.hypot(v.x - oy.x, v.y - oy.y) < 15 && serbest() && !G.is) isYap(async () => { sarsinti = 4; await vadeci(); vadeciGit(); }); }
}
async function yardim(k) {
  const c = await sor({ ad: k.ad, sh: k.sh }, k.olay[0], [{ t: 'Kolunu uzat', id: 'v', h: DENGE.HELP_GIVE, alt: '+1 itibar' }, { t: '"Bende de yok abi."', id: 'x' }]); Panel.kapat();
  if (c === 'v') { ver(DENGE.HELP_GIVE, 'Yardım', k.x - cam.x, k.y - cam.y - 12); k.saat = 2.5; yardimEt(DENGE.HELP_GIVE, 1); if (!SADE) aniyiYaz(k, 'verdi'); await bekle(.5); k.durum = 'yuru'; de(k, k.olay[1], 4); } else de(k, 'Yok tabii... kimde var ki...', 2.5);
}
const noktalar = [];
function noktaKur() {
  noktalar.length = 0; const n = (k, ad, fn, var_) => noktalar.push({ ...KAPI[k], ad, fn, var: var_ });
  n('ev', 'Eve gir', ev); n('bakkal', 'Bakkal Nuri', bakkal); n('saatci', 'Saatçi Kadir', saatci); n('kahve', 'Kahvehane', kahve); n('depo', 'Kargo deposu', depo); n('muhtar', 'Muhtar Şükrü', async () => { await muhtar(); }); n('kopru', 'Mühlet Köprüsü', kopru); n('depo9', 'Depo 9, arka kapı', SADE ? depo9 : async () => {
    const g = G;
    g.depoIcinde = g.dk >= 1320 && !g.vurgun && g.gun - (g.vurgunGun ?? -9) > EK.HEIST_COOLDOWN;
    try { await depo9(); } finally { g.depoIcinde = false; }
  });
  noktalar.push({ x: KAPI.ev.x + 34, y: KAPI.ev.y + 4, ad: 'Hatice Teyze', fn: async () => { if (donusVar()) return anahtar(); if (pazarGunu() && !G.kiraTamam && G.dk > 900) return kira(false); await de2('hatice', pazarGunu() && G.kiraTamam ? 'Kiran tamam evladım. Haftaya yine pazar, ne yapalım.' : sozSec(HATICE_LAF), 'Peki teyze'); Panel.kapat(); }, var: () => G.dk > 420 && G.dk < 1290 });
  for (let i = 0; i < 1; i++) noktalar.push({ get kisi() { return halk.find(k => k.durum === 'muhtac') || { x: -999, y: -999 }; }, get ad() { return (this.kisi.ad || '') + ' yardım istiyor'; }, fn: () => yardim(halk.find(k => k.durum === 'muhtac')), var: () => halk.some(k => k.durum === 'muhtac') });
  if (!SADE) Semt.akrepNokta();
}

/* ---------- sıfır: imece ya da ölüm ---------- */
function sifir() {
  const hf = Math.ceil(G.gun / 7); if (SADE && G.itibar > 0 && G.imece !== hf) { G.imece = hf; const h = itb() * DENGE.IMECE_PER_REP; G.t = h; G.ist.imece = (G.ist.imece || 0) + h; flas = { c: 'rgba(57,255,20,A)', a: .8, v: .5 }; Ses.can(); for (let i = 0; i < 6; i++) akis(true, rnd(20, VW - 20), rnd(10, VH * .5), h); bildir(`İMECE! Mahalle kolunu uzattı: ${fmt(h)}. Bu hafta bir daha olmaz.`, 'iyi'); return; }
  G.t = 0; G.gost = 0; ol();
}
function olumNedeni() {
  if (!SADE && Semt.yolda) return ['Yolda, iki durak arasında saati doldu', 'Son durak orasıymış.']; if (!SADE && Meslek.acik) return [Meslek.simdi.olum + ' yığıldı', 'Yevmiyesi yarım, işi tamam.'];
  const o = G.sonOdeme, y = o && G.yasanan - o.dk < 720; if (Duel.acik) return ['Bilek kapışmasında bileği bırakamadı', 'Bileği güçlüydü. Saati değil.'];
  if (G.durum === 'nezaret') return ['Nezarette saati doldu', 'Cezasını çekti. Fazlasıyla.']; if (G.is) return [G.is.tur === 'mesai' ? 'Mesaide, elinde paketle yığıldı' : 'Yevmiyenin ortasında yığıldı', 'Paket sağlam. Kurye iade.'];
  const n = { Kira: 'Kirayı ödedikten sonra sabaha çıkamadı', Kumar: 'Kumar masasından borçlu bile kalkamadı', 'Baba borcu': 'Babasının borcunu ödedi, kendi ömrü yetmedi', Tefeci: 'Krediyi kapattı, saati de kapandı', Ceza: 'Cezayı peşin ödedi', Yardım: 'Son saatini başkasına verdi', Yemek: 'Tok öldü', 'Bilek kapışması': 'Kaybettiği bileğin ardından fazla dayanamadı' };
  const e = { Kira: 'Evi vardı.', Kumar: 'Bir el daha oynasaydı.', 'Baba borcu': 'Aile yadigârı borçla gitti.', Tefeci: 'Kadir Bey çiçek gönderdi. Faturasıyla.', Ceza: 'Suçu fakirlikti, cezası da.', Yardım: 'Verdi. Hesaplamadı.', Yemek: 'Ekmek tazeydi.', 'Bilek kapışması': 'Bir bilek boyu yaşadı.' };
  if (y && n[o.tur]) return [n[o.tur], e[o.tur]]; if (G.durum === 'uyku') return ['Uykusunda saati doldu', 'Erken yattı. Çok erken.']; if (sahne) return ['Pazarlık ederken saati doldu', 'Son sözü "biraz inmez mi" oldu.']; return ['Sokakta yürürken saati doldu', 'Yavaş yürüdü, zengin sandılar.'];
}
const Olum = { acik: false, t: 0, ciz(c) { if (!this.acik) return; const t = this.t, k = clamp((t - .9) / 1.5, 0, 1); c.fillStyle = `rgba(${Math.round(20 * (1 - k))},${Math.round(90 * (1 - k))},${Math.round(20 * (1 - k))},${.25 + k * .75})`; c.fillRect(0, 0, VW, VH); const s = '00:00:00:00', w = ptextW(s, 3), y = VH / 2 - 8 | 0; if (t < 2.5) { const a = t < .8 ? Array.from(s, ch => ch === ':' ? ch : R() < t / .8 ? '0' : String(ri(0, 9))).join('') : s; ptext(c, a, (VW - w) >> 1, y, t < .8 ? NEON.g : rgba(NEON.r, 1 - k), 3); } if (t > 1) { c.fillStyle = rgba(NEON.g, clamp(3.6 - t, 0, 1)); c.fillRect(0, y + 26, Math.min(VW, (t - 1) * VW), 1); } } };
async function ol() {
  if (G.bitti) return; const nd = olumNedeni(); G.neden = SADE ? nd : Rehber.olum(nd); G.bitti = true; G.akar = false; zamanlar = []; kayitSil(); if (!SADE) {Miras.denetle(true); Duel.acik=false;} Panel.kapat(); Cubuk.acik = false; perde(false); $('para').hidden = true; iris.r = iris.h = 1; balon.forEach(b => b.e.remove()); balon = []; $('bildirim').textContent = ''; Ses.duz(); Ses.bogukluk(true); sarsinti = 6; Olum.acik = true; Olum.t = 0; while (Olum.t < 3.8) { await bekle(.03); Olum.t += .03; } dekont(false);
}

/* ---------- Hesap Kapanış Dekontu ---------- */
function unvan(son) {
  const i = G.ist, h = i.har; if (i.verilen >= 12) return 'Akrep Sokağı’nın Can Simidi'; if (i.calinan >= 40) return 'Gece Vardiyası Şefi'; if (i.calinan > 0 && i.verilen > 0) return 'Vicdanlı Yankesici'; if (i.calinan > 0) return 'Uzun Parmak'; if (i.kumarEl >= 4) return 'Kahvehanenin Demirbaşı'; if (G.borclar.length || i.faiz) return 'Kadir Bey\'in Gözbebeği'; if (G.veresiye > 0) return 'Veresiye Şampiyonu'; if (i.verilen >= 4) return 'Mahallenin Eli Açığı'; if (i.kazK >= 2) return 'Bileği Bükülmeyen'; if (!SADE && G.aySonu) return i.paket>=48?'Ayın Kuryesi':'Ayı Çıkaran'; if (i.paket >= 48) return 'Ayın Kuryesi (ay bitmeden)'; if (!son && G.gun <= 1) return 'Sabahçı Misafir'; return son ? 'Ay Sonunu Göremeyen, Haftayı Gören' : 'Mesai Şehidi';
}
/* Hafta notu: kaçan ödeme ve çekilen kredi kolda görünür ama kâğıtta düşülür; pazartesiyi çıkaracak saat de aranır */
function haftaNotu() {
  const kredi = G.borclar.reduce((a, x) => a + x.m, 0), kiraB = SADE ? G.kiraKacan * enf(DENGE.RENT) : G.kiraBorc, gecikme = Math.max(0, G.baba - Math.max(0, DENGE.FATHER_DEBT - DENGE.INSTALL * haftaNo())), yuk = kredi + G.veresiye + kiraB + gecikme;
  const esik = sabahCizgisi() + (G.sonHapis ? 10 : 0), imece = itb() * DENGE.IMECE_PER_REP; // yeni haftada imece hakkı yenilenir; nezaretteki öğlene kadar çalışamaz
  const kime = [G.sonHapis ? 'Vakit Zabıtası' : '', gecikme > .05 ? 'Vadeci' : '', kiraB > .05 ? 'Hatice Teyze' : '', kredi > .05 ? 'Kadir Bey' : '', G.veresiye > .05 ? 'Bakkal Nuri' : ''].filter(Boolean);
  const yeter = G.t >= esik, imeceyle = !yeter && G.t + imece >= esik;
  return { net: G.t - yuk, yuk, esik, kime, imece, imeceyle, harf: yeter ? (kime.length ? 'B' : 'A') : imeceyle ? 'B' : 'C' };
}
let dekontNo = 0;
async function dekont(son) {
  const benim = ++dekontNo; mod = 'son'; Olum.acik = false; sahne = null; Ses.bogukluk(false); $('hud').hidden = true; const i = G.ist, b = Object.entries(i.har).filter(e => e[1] > .05).sort((a, b) => b[1] - a[1]), top = b.reduce((a, e) => a + e[1], 0), y = G.yasanan, kalan = G.baba + (SADE ? 0 : G.kiraBorc) + G.veresiye + G.borclar.reduce((a, x) => a + x.m, 0);
  const s = [['h', son ? 'HAFTA DÖKÜMÜ' : 'HESAP KAPANIŞ DEKONTU'], ['k', 'Merkez Vakit İdaresi · Akrep Sokağı Şubesi'], ['-'], ['Hesap sahibi', G.ad], ['Yaşanan süre', `${y / 1440 | 0} gün ${(y / 60 | 0) % 24} sa ${y % 60 | 0} dk`]];
  const hn = son && haftaNotu(); if (son) s.push(['Kolunda kalan', fmt(G.t), 'iyi'], ['Kaçan ödeme ve kredi', hn.yuk > .05 ? fmt(hn.yuk) : 'yok', hn.yuk > .05 ? 'kotu' : 'iyi'], ['Net durum', fmt(hn.net), hn.net >= hn.esik ? 'iyi' : 'kotu'], ['Elif\'in saati', '24 sa, akmaya başladı']); else s.push(['Kapanış', `${G.gun}. gün, ${saatYaz(G.dk)}`], ['n', G.neden[0]]);
  s.push(['-'], ['Kazanılan', fmt(i.kaz), 'iyi'], ['Harcanan', fmt(top)], ['Yaşarken akan', fmt(y / 60)]); if (b[0]) s.push(['En büyük gider', `${b[0][0]}, ${fmt(b[0][1])}`]); if (i.paket) s.push(['Taşınan paket', String(i.paket)]); if (i.calinan) s.push(['Çalınan', fmt(i.calinan), 'kotu']); if (i.kumarEl) s.push(['Kumar', `${i.kumarEl} el, ${i.kumarNet >= 0 ? '+' : ''}${fmt(i.kumarNet)}`]); if (i.faiz) s.push(['Tefeciye faiz', fmt(i.faiz), 'kotu']); if (i.kazK + i.kayK) s.push(['Bilek kapışması', `${i.kazK} galibiyet, ${i.kayK} mağlubiyet`]);
  s.push(['Başkasına verilen', fmt(i.verilen), i.verilen ? 'iyi' : ''], ['İtibar', String(G.itibar)]); if (i.imece) s.push(['İmeceden gelen', fmt(i.imece), 'iyi']); if (G.kiraKacan) s.push(['Ödenmeyen kira', G.kiraKacan + ' hafta', 'kotu']); s.push(['-'], [son ? 'Kalan borç' : 'Elif\'e kalan', kalan > .05 ? fmt(kalan) + ' borç' : 'borç yok, bir tencere', kalan > .05 ? 'kotu' : 'iyi'], ['Mahalle unvanı', unvan(son)], ['-']); if (son) s.push(['v' + hn.harf, { A: 'HAFTA NOTU: TEMİZ', B: hn.imeceyle ? 'HAFTA NOTU: MAHALLELİ' : 'HAFTA NOTU: KAÇAK', C: 'HAFTA NOTU: İPTE' }[hn.harf]], ['k', { A: 'Ödemeler tamam, pazartesi mesaisine de yetişirsin.', B: hn.imeceyle ? `Kolun pazartesiye yetmiyor ama mahalle yetişir: imece ${fmt(hn.imece)}.` + (hn.kime.length ? ` Kapıda ${hn.kime.join(', ')} bekliyor.` : '') : `Pazartesiyi çıkarırsın ama kapıda ${hn.kime.join(', ')} bekliyor.`, C: `Pazartesi mesaisi bitmeden saatin biter: ${fmt(hn.esik - G.t)} eksik.` }[hn.harf]]); s.push(['m', son ? { A: '"Bir hafta yaşadı. Zam bekliyor."', B: hn.imeceyle ? '"Bir hafta yaşadı. Mahalle sağ olsun."' : '"Bir hafta yaşadı. Kapıyı açmıyor."', C: '"Bir hafta yaşadı. Sekizinci günü soran olmadı."' }[hn.harf] : `"${G.neden[1]}"`]);
  if (!SADE) {fisSonu(s, son); Mektup.fis(s); Mesajlar.fis(s); Mahalle.fis(s); Gelisim.fis(s);}
  if(!SADE && G.yavasKullandi) s.push(['k','Yavaş çubuk kullanıldı.']);
  const k = $('kagit'); k.textContent = ''; k.scrollTop=0; $('son').hidden = false; $('sonAlt').hidden = true; $('sonSiradaki').hidden = !SADE || !son; $('son').scrollTop = 0; await bekle(.4);
  for (const r of s) { if (benim !== dekontNo) return; const e = document.createElement('div'); if (r[0] === '-') e.className = 'cizgi'; else if (r[0][0] === 'v') { e.className = 's-v ' + r[0]; e.textContent = r[1]; } else if ('hkmn'.includes(r[0]) && r[0].length === 1) { e.className = 's-' + r[0]; e.textContent = r[1]; } else { const a = document.createElement('span'), d = document.createElement('b'); a.textContent = r[0]; d.textContent = r[1]; if (r[2]) d.className = r[2]; e.className = 'satir'; e.append(a, d); } k.append(e); k.scrollTop=k.scrollHeight; Ses.yazici(); $('son').scrollTop = 1e5; await bekle(.24); } $('sonAlt').hidden = false; k.scrollTop=k.scrollHeight; $('son').scrollTop = 1e5; (!$('kuleye').hidden ? $('kuleye') : $('haftaya').hidden ? $('yeni') : $('haftaya')).focus({ preventScroll: true });
}

/* ---------- arayüz ---------- */
function hedef() {
  if (!SADE && G?.kule) return {s:''};
  if (!SADE && G?.semt) return Semt.hedef();
  if (!SADE && G?.ebediye) return Ebediye.hedef();
  if (!G) return { s: '' }; const m = halk.find(k => k.durum === 'muhtac');
  if (G.is) return { s: `Paket ${G.is.bitti}/${G.is.n} · Mesai bitimine ${Math.ceil(G.is.son)} sn` + (SADE ? '' : Vardiya.hedef(G.is)) }; if (m) return { s: `${m.ad} batıyor: 2 saat verir misin?` };
  if (!SADE) {const ders=Rehber.hedefi(); if(ders) return ders;}
  if (!G.yedi && G.dk < 1080 && !G.calisti) return { s: 'Bakkaldan erzak al', yer: KAPI.bakkal }; if (!G.calisti && G.dk < 720) return { s: 'Depoya git, mesaiye başla (09:00\'dan önce)', yer: KAPI.depo }; if (!G.calisti && G.dk < 1200) return { s: 'Depoda yevmiye al', yer: KAPI.depo }; if (!G.yedi && G.dk < 1500) return { s: 'Bakkaldan erzak al', yer: KAPI.bakkal };
  if (cumaGunu() && !G.taksit && G.baba > 0) return { s: 'Cuma: taksiti Kadir\'e öde, yoksa Vadeci gelir', yer: KAPI.saatci }; if (pazarGunu() && !G.kiraTamam) return { s: 'Pazar: kira günü. Eve git.', yer: KAPI.ev };
  if (!SADE && kopruPayi()>kopruUcreti() && !G.ebediye) return {s:(Daire.uygun()?'Mühlet Köprüsü açık':'Önce e-Vakit’ten sıra al')+' · '+fmt(kopruUcreti()),yer:KAPI.kopru};
  if (!SADE) { const hedef = olayHedef(); if (hedef) return hedef; }
  if (G.evsiz) return {s:'Gece için kapı önünde Elif’le buluş.',yer:KAPI.ev};
  if (G.t < sabahCizgisi()) return { s: 'Sabah çizgisinin altındasın. Ek iş, kredi ya da başka bir yol bul.' }; if (!SADE) { const semt = Semt.akrepHedef(); if (semt) return semt; } return { s: 'Akşam senin. Hazır olunca eve gidip yat.', yer: KAPI.ev };
}
const yazi = (i, s) => { const e = $(i); if (e.textContent !== s) e.textContent = s; };
function arayuz() {
  const oyunda = mod === 'oyun' && G && !G.bitti, bc = document.body.classList; $('hud').hidden = !oyunda; bc.toggle('oyunda', !!oyunda && !durak); bc.toggle('panelde', Panel.acik); Panel.ciz(); if (!oyunda) return;
  if (Panel.acik && innerWidth <= 600) { yazi('kolKisa', 'Ömür  ' + saatDizi(G.gost).match(/../g).join(':')); $('kolKisa').classList.toggle('kotu', G.t < 6); }
  yazi('gunYazi', `${G.gun}. gün ${GUNLER[haftaGunu() - 1].toLocaleLowerCase('tr')}`); yazi('saatYazi', saatYaz(G.dk)); yazi('hedef', Duel.acik ? '' : hedef().s);
  const cz = sabahCizgisi(), ak = G.dk > 1020 && !G.is; $('cizgi').hidden = !ak || G.durum; if (ak) { yazi('cizgi', G.t >= cz ? `Sabah çizgisi ${fmt(cz)}: üstündesin` : `Sabah çizgisi ${fmt(cz)}: ${fmt(cz - G.t)} eksik`); $('cizgi').className = G.t >= cz ? 'iyi' : 'kotu'; }
  const dar = document.body.classList.contains('dar');
  yazi('bTaksit', G.taksit ? (dar ? 'Taksit tamam' : 'Cuma taksiti: tamam') : `${cumaGunu() ? 'BU AKŞAM' : 'Cuma'}${dar ? '' : ' taksit'}: ${fmt(Math.min(DENGE.INSTALL, G.baba))}`); $('bTaksit').className = G.taksit ? 'iyi' : cumaGunu() ? 'kotu' : ''; yazi('bKira', G.kiraTamam ? (dar ? 'Kira tamam' : 'Pazar kirası: tamam') : `${pazarGunu() ? 'BU AKŞAM' : 'Pazar'}${dar ? '' : ' kira'}: ${fmt(enf(DENGE.RENT))}`); $('bKira').className = G.kiraTamam ? 'iyi' : pazarGunu() ? 'kotu' : '';
  const bs = G.borclar.slice().sort((a, b) => a.gun - b.gun)[0]; yazi('bKredi', bs ? `Kredi: ${fmt(bs.m)}, ${bs.gun > haftaNo()*7 ? 'haftaya' : GUNLER[haftaGunu(bs.gun) - 1].toLocaleLowerCase('tr')}` : ''); yazi('bDurum', [G.itibar ? 'İtibar ' + G.itibar : '', G.aranma > .3 ? 'Aranma ' + Math.min(5, Math.ceil(G.aranma)) + '/5' : '', G.yorgun ? 'Yorgun' : '', !G.yedi && G.ac ? 'Aç' : ''].filter(Boolean).join(' · '));
  if (!SADE) {ayBilgisi(); Rehber.goster(); Dakka.dugme(); Ekran.guncelle(); Tanit.dene();}
  const p = $('istem'), s = serbest() && !G.is && (yakin || kurban); p.hidden = !s; if (s) { const t = [yakin ? (SADE?'E':Ayar.etiket('e'))+'  ' + (SADE ? yakin.ad : Ekran.ad(yakin)) : '', kurban ? (SADE?'Q':Ayar.etiket('q'))+'  Cebini yokla' : ''].filter(Boolean).join('     '); if (p.textContent !== t) p.textContent = t; } $('bQ').hidden = !kurban;
  $('balonlar').hidden = !!(Duel.acik || icGorunum() || !SADE && Meslek.acik);
  const k = S / dpr; for (const b of balon) { const x = (b.kim.x - Math.round(cam.x)) * k, y = (b.kim.y - 32 - Math.round(cam.y)) * k; b.e.style.transform = SADE ? `translate(${x}px,${y}px) translate(-50%,-100%)` :
      `translate(clamp(6px, ${x}px - 50%, 100vw - 100% - 6px), max(var(--sozUst, 4px), ${y}px - 100%))`; b.e.style.opacity = x < 20 || x > VW * k - 20 || y < 40 ? 0 : 1; }
}

/* ---------- kayıt, başlık, duraklatma ---------- */
const KEY = 'clocked-kayit-1';
function kaydet() { if (!SADE) return Kayit.al(); try { const { borclar, ist } = G; localStorage.setItem(KEY, JSON.stringify({ ...G, is: null, mesgul: false, durum: null, depoIcinde:false, borclar, ist })); } catch (e) { /* kayıt yoksa oyun sürer */ } }
function kayitSil() { if (!SADE) return Kayit.sil(); try { localStorage.removeItem(KEY); } catch (e) { } } function kayitOku() { if (!SADE) return Kayit.oku(); try { const k = JSON.parse(localStorage.getItem(KEY)); return k && k.gun <= (SADE ? 7 : P1.gun) && k.t > 0 && !k.neden && (!SADE || !k.dokum && !k.ebediye) ? k : null; } catch (e) { return null; } }
function duraklat(zorla) { if (mod !== 'oyun' || !G || G.bitti) return; durak = zorla === true ? true : !durak; $('durak').hidden = !durak; if (durak) $('surdur').focus(); Ses.yagmur(durak ? 0 : 1); }
function sesDugme() { Ses.sus(Ses.acik); if (!SADE) { Miks.hatirla(); if (Ses.acik && G) Ses.basla(); } for (const b of document.querySelectorAll('.sesB')) b.textContent = Ses.acik ? 'Ses: açık' : 'Ses: kapalı'; }
function sifirla() { if (!SADE) {if (typeof Semt !== 'undefined') Semt.sifirla(); document.body.classList.remove('kulede'); $('panel').classList.remove('belge');} zamanlar = []; parca = []; sahne = null; durak = false; Panel.kapat(); Olum.acik = false; Duel.acik = false; Cubuk.acik = false; perde(false); iris.r = 0; iris.h = 1; dekontNo++; $('balonlar').hidden = false; $('bildirim').textContent = ''; for (const i of ['baslik', 'son', 'durak', 'para']) $(i).hidden = true; }
async function oyunuAc(k) {
  if (!SADE && !Kayit.izin()) return;
  Ses.basla(); Ses.yagmur(1); sifirla(); const semt = k?.semt; if (semt) k.semt = null; G = k || yeniOyun(($('isim').value || '').trim().slice(0, 18) || 'İsimsiz Kurye'); dunyaKur(); noktaKur(); halkKur(); halk.push(new Kisi({ sp: 'hatice', ad: 'Hatice Teyze', x: KAPI.ev.x + 34, y: KAPI.ev.y + 1, durum: 'dur', saat: 99, sus: 999 })); Object.assign(oy, { x: KAPI.ev.x, y: KAPI.ev.y + 6, yon: 0, nefes: 100, sersem: 0 }); kamera(1); mod = 'oyun'; G.mesgul = true; const g = G;
  if (!SADE) {
    perdeHazirla(); Rehber.hazirla();
    if (G.bilet) {Kayit.yukle(k); delete G.bilet; G.mesgul=false; return dekont(true);}
    if (G.kule) return Kule.gir(k);
    if (G.ebediye) { Ebediye.kur(); Edebi.sabah(); Kayit.yukle(k); G.mesgul=false; return; }
    if (G.dokum) { Kayit.yukle(k); G.mesgul = false; return dekont(true); }
    gunuAc(); elifSabah(); if(!k) Mahalle.sabah(); else Edebi.sabah(); Kayit.yukle(k);
    if (semt && Semt.var(semt)) Semt.gir(semt, k.konum); Meslek.yuklendi();
    if (G.risk) return Kayit.borcluDon();
    if (G.sabahHapis) { sahne='nezaret'; G.akar=true; await nezarettenCik(); G.mesgul=false; return; }
    if (k && G.gun > 1) bildir(ajandaMetni());
  }
  if (!k) { sahne = 'ic_ev'; await bekle(.5); await de2('elif', `Uyan ${G.ad}. Babamın cenazesi bitti, ama borcu dimdik ayakta. Doksan altı saat.`); await de2('elif', 'Kolunda yirmi dört saat var. Mesai on saat yer, otuz bir verir. Hesabı yaptım: ölmüyoruz ama buna yaşamak da denmez.'); await de2('elif', 'Cumaya Kadir\'in taksiti, pazara kira. Pazar gecesi de ben 18 oluyorum, benim de saatim açılıyor. O güne kadar ölme, ayıp olur.', 'Söz veremem'); G.tanisma.elif = 1; await sahnedenCik(); if (!SADE) Miras.selam(); if (SADE) bildir('Yürü: WASD ya da oklar. Koş: Shift. Konuş: E'); bildir(!SADE && document.body.classList.contains('dokunmatik') ? 'Okurken saat ağırlaşır ama durmaz. II durdurur.' : SADE ? 'Saat konuşurken de akar. Yalnızca Esc durdurur.' : 'Okurken saat ağırlaşır ama durmaz. Yalnızca Esc durdurur.'); }
  else bildir(`Hoş geldin ${G.ad}. ${G.gun}. gündesin.`); g.akar = true; g.mesgul = false; if (!k) kaydet();
}
function baslikAc() { sifirla(); G = null; mod = 'baslik'; $('baslik').hidden = false; const k = kayitOku(); $('devam').hidden = !k; if (!SADE) Kayit.baslik(k); if (k) $('devam').textContent = `Devam et: ${k.ad}, ${k.ebediye ? "Ebediye " + k.ebediye.gun : k.gun}. gün`; }
$('basla').onclick = () => oyunuAc(); $('devam').onclick = () => { const k = kayitOku(); k ? oyunuAc(k) : baslikAc(); }; $('yeni').onclick = () => oyunuAc(null); $('anaMenu').onclick = baslikAc; $('surdur').onclick = () => duraklat(); $('birak').onclick = baslikAc; $('durB').onclick = () => duraklat(true); for (const b of document.querySelectorAll('.sesB')) b.onclick = sesDugme;
setInterval(() => { Ses.muzik(G && G.t < 6, !durak && !document.hidden && mod !== 'son' && !(G?.bitti)); if (Ses.ac && G && !durak) Ses.yagmur(!SADE && G.ebediye ? .04 : yagmurVar() ? (sahne ? .4 : 1) : .15); }, 60);
/* logodaki sayaç */
let lg = 86399; setInterval(() => { if (mod === 'baslik') { lg = (lg - 1 + 86400) % 86400; $('logoSaat').textContent = '00:' + new Date(lg * 1e3).toISOString().slice(11, 19); } }, 1000);
Miks.ayarKur(); perdeKur(); boyutla(); Rehber.kur(); Kayit.kur(); baslikAc(); window.claude?.hot?.snapshot?.(() => ({ ad: $('isim').value })); { const a = d => { if (d?.ad) $('isim').value = d.ad; }; window.claude?.hot?.ready ? window.claude.hot.ready(a) : a(window.claude?.hot?.data); }
requestAnimationFrame(kare);
