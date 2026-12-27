'use strict';
/* CLOCKED — motor: saat, girdi, kamera, sokak halkı, çizim döngüsü */
const $ = i => document.getElementById(i);
const hareketTercihi = matchMedia('(prefers-reduced-motion:reduce)');
let azHareket = hareketTercihi.matches;

/* ---------- görseller (yoksa oyun yer tutucuyla çalışır) ---------- */
const IMG = {};
/* Önce kapak iner. Kalanlar arkadan üçer üçer, oyuncunun karşılaşacağı sırayla gelir. Bir sahne sırasından önce gerekirse öne alınır. */
const Yukle = {
  sira: [], inen: 0, serbest: false,
  once: [
    'kapak','p_elif','ic_ev','p_nuri','ic_bakkal','p_amir','ic_depo','p_kadir','ic_saatci',
    'p_oyuncu','p_elif_endiseli','p_kahveci','ic_kahvehane','p_muhtar','ic_muhtar','p_hatice','olum',
    'p_recep','masa_kapisma','p_kadir_gulen','p_elif_gulen','p_oyuncu_bitkin','p_nuri_kizgin',
    'p_zabita','ic_depo9','ic_nezaret','olay_kesinti','olay_pazar','olay_grev','olay_dugun',
    'olay_denetim','olay_sel','olay_ziyaret','olay_cenaze','olay_sahte','p_vadeci','p_vadeci_ofkeli',
    'p_hatice_corba','ev_dogumgunu','p_elif_saatli','hafta_dokumu','kopru','p_gorevli',
    'ebediye_genel','p_duru','ic_banka','p_mudire','ic_kafe','p_patron','ic_muzayede',
    'ic_matbaa','p_sami','p_sami_gulen','ic_ruhsat','p_feride','p_feride_kusku',
    'ic_turnike','p_bekir','p_bekir_saskin','kule_giris','kule_arsiv','kule_kurul','kule_kadran',
    'son_dagit','son_baskan','son_kac'
  ],
  ekle(ad) { if (IMG[ad]) return; IMG[ad] = new Image(); this.sira.push(ad); if (ad === 'kapak') this.iste(ad); else this.devam(); },
  iste(ad) {
    const im = IMG[ad]; if (!im || im.istendi) return; im.istendi = true; this.sira = this.sira.filter(a => a !== ad); this.inen++;
    const bitti = () => { this.inen--; this.serbest = true; this.devam(); };
    im.onload = () => { im.hazir = true; bitti(); }; im.onerror = () => { im.yok = true; bitti(); }; im.src = 'assets/' + ad + '.webp';
  },
  devam() { while (this.kayitBitti && this.serbest && this.inen < 3 && this.sira.length) this.iste(this.once.find(a => this.sira.includes(a)) || this.sira[0]); },
};
for (const n of ['kapak', 'hafta_dokumu', 'olum', 'kopru', 'ic_bakkal', 'ic_saatci', 'ic_ev', 'ic_kahvehane', 'p_oyuncu', 'p_elif', 'p_nuri', 'p_kadir', 'p_muhtar', 'p_vadeci', 'p_hatice']) Yukle.ekle(n);

/* ---------- ekran ---------- */
const hi = $('hi'), H2 = hi.getContext('2d');
let VW = 320, VH = 180, S = 4, dpr = 1, lo = mk(320, 180), L = lo.getContext('2d'), lm = mk(320, 180), M = lm.getContext('2d'), hu = mk(320, 180), U = hu.getContext('2d');
function boyutla() {
  dpr = window.devicePixelRatio || 1; const W = innerWidth * dpr, H = innerHeight * dpr;
  S = Math.max(1, Math.floor(H > W * 1.3 ? W / 200 : Math.min(W / 300, H / 178))); VW = Math.ceil(W / S); VH = Math.min(Math.ceil(H / S), 250);
  if (!SADE && H > W * 1.3 && innerWidth < 600) {
    // Dokunmatik tuşlara ve bildirime yer bırak, kalan alanda sokağı göster.
    VH = clamp(Math.round((innerHeight - clamp(innerHeight * .32, 182, 266)) * dpr / S), 250, 382);
    VH = Math.min(VH,Math.ceil(H/S));
  }
  for (const c of [lo, lm, hu]) { c.width = VW; c.height = VH; } hi.width = VW * S; hi.height = VH * S; H2.imageSmoothingEnabled = true;
  hi.style.width = VW * S / dpr + 'px'; hi.style.height = VH * S / dpr + 'px';
  const st = document.documentElement.style, k = S / dpr; st.setProperty('--k', k + 'px'); st.setProperty('--alt', Math.min(innerHeight, VH * k) + 'px');
  document.body.classList.toggle('uzun', innerHeight - VH * k > 60); document.body.classList.toggle('ferah', innerHeight - VH * k > 237); document.body.classList.toggle('dar', innerWidth < 760); document.body.classList.toggle('alcak', innerHeight < 520);
}
addEventListener('resize', boyutla);

/* ---------- durum ---------- */
let G = null, T = 0, mod = 'baslik', durak = false, sahne = null, iris = { r: 1, h: 1 }, zamanlar = [], parca = [], sarsinti = 0, flas = null;
const cam = { x: 0, y: 0 }, oy = { x: 78, y: 134, yon: 0, kare: 0, f: 0, nefes: 100, sersem: 0, kos: false };
const yeniOyun = ad => ({
  ad, gun: 1, dk: 360, t: DENGE.START, gost: DENGE.START, hiz: 1, akar: false, mesgul: false, bitti: false, yasanan: 0,
  fiyat: 1 + DENGE.INF_P, zipla: 0, baba: DENGE.FATHER_DEBT, taksit: false, borclar: [], veresiye: 0, itibar: 0, aranma: 0, kiraKacan: 0, kiraTamam: false,
  yedi: false, ac: 0, yorgun: false, calisti: false, ek: false, cep: 0, vurgun: false, kapisma: 0, sandik: false, bagis: false, icecek: false, tanisma: {}, imece: 0,
  yardimSaat: 1090, yardimBitti: false, vadeciSokak: false, rekor: 0, is: null, sonOdeme: null, gunBas: DENGE.START, gunKaz: 0, gunGid: 0,
  ist: { kaz: 0, har: {}, calinan: 0, kumarNet: 0, kumarEl: 0, faiz: 0, verilen: 0, kazK: 0, kayK: 0, paket: 0, olen: 0 },
});
const saatYaz = d => { d = Math.floor(d) % 1440; return String(d / 60 | 0).padStart(2, '0') + ':' + String(d % 60).padStart(2, '0'); };
const fmt = h => { const n = h < 0, m = Math.round(Math.abs(h) * 60), s = m / 60 | 0, k = m % 60; return (n ? '−' : '') + (s ? s + ' sa' + (k ? ' ' + k + ' dk' : '') : k + ' dk'); };
const enf = b => b * G.fiyat;
const sabahCizgisi = () => (1800 - G.dk) / 60 + (DENGE.RES - 8);
const bekle = s => new Promise(r => zamanlar.push({ s, r }));

/* para = ömür */
function ver(h, tur, x, y) { // harca
  h = Math.max(0, h); G.t -= h; G.ist.har[tur] = (G.ist.har[tur] || 0) + h; G.gunGid += h; if (h >= 2) G.sonOdeme = { tur, dk: G.yasanan };
  if (h > .01) { Ses.ode(); akis(false, x, y, h); kolYazi(-h); }
  if (!SADE && G.t<=0 && !G.bitti) sifir();
  else if(!SADE) Uyari.guncelle();
}
function al(h, x, y, say = true) { if (!SADE && G.neden) return; G.t += h; if(!SADE) Uyari.guncelle(); if (say) { G.ist.kaz += h; G.gunKaz += h; } Ses.al(); akis(true, x, y, h); kolYazi(h); }
function akis(gel, x = VW * .62, y = VH * .5, h = 5) {
  const n = clamp(8 + h, 10, 34) | 0, kx = 58, ky = VH - 20;
  for (let i = 0; i < n; i++) parca.push({ tip: 'rakam', s: String(ri(0, 9)), x0: gel ? x : kx + ri(-20, 24), y0: gel ? y : ky, x1: gel ? kx + ri(-20, 24) : x, y1: gel ? ky : y, k: -i * .035, v: 1.5, e: ri(-34, -10), col: gel ? NEON.g : NEON.a });
}
function kolYazi(h) { const e = document.createElement('b'); e.className = h < 0 ? 'eksi' : 'arti'; e.textContent = (h > 0 ? '+' : '') + fmt(h); $('kolyazi').append(e); setTimeout(() => e.remove(), 1500); }
function bildir(s, tur = '') { const e = document.createElement('p'); e.className = tur; e.textContent = s; $('bildirim').append(e); while ($('bildirim').children.length > 3) $('bildirim').firstChild.remove(); setTimeout(() => e.remove(), SADE ? 4600 : Tempo.bildirim(s)); }

/* ---------- girdi ---------- */
const tus = {}; const dokun = { x: 0, y: 0, id: null };
const TUS = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ShiftLeft: 'kos', ShiftRight: 'kos', KeyE: 'e', Space: 'e', Enter: 'e', KeyQ: 'q' };
addEventListener('keydown', e => {
  if (!SADE && durak && e.code!=='Escape' && e.code!=='KeyM') return;
  if (e.target.type === 'range' && !['Escape','KeyM'].includes(e.code)) return;
  if (e.target.tagName === 'INPUT' && e.target.type !== 'range') { if (e.key === 'Enter') { e.preventDefault(); $('basla').click(); } return; }
  if (e.code === 'Escape') { duraklat(); return; } if (e.code === 'KeyM') { if(SADE) sesDugme(); return; }
  if (/^Digit[1-9]$/.test(e.code) && Panel.acik) { Panel.sec(+e.code[5] - 1, true); return; }
  const k = TUS[e.code]; if (!k) return; if (mod !== 'oyun' && document.activeElement?.tagName === 'BUTTON') return;
  e.preventDefault(); if (!e.repeat) bas(k); tus[k] = true;
});
addEventListener('keyup', e => { const k = TUS[e.code]; if (k) tus[k] = false; });
addEventListener('blur', () => { for (const k in tus) tus[k] = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden && mod === 'oyun' && !durak && !G?.bitti) duraklat(true); });
function bas(k) {
  if (durak || mod !== 'oyun') return;
  if (Cubuk.acik && (k === 'e' || k === 'q')) return Cubuk.vur();
  if (Duel.acik && k === 'e') return Duel.vur();
  if (!SADE && Meslek.acik) { if (k === 'e') Meslek.bas(); return; }
  if (Panel.acik) { if (k === 'u' || k === 'd') Panel.gez(k === 'u' ? -1 : 1); else if (k === 'e') Panel.onay(); return; }
  if (!serbest()) return;
  if (k === 'e' && yakin) isYap(yakin.fn); else if (k === 'q' && kurban) isYap(() => cepYokla(kurban));
}
addEventListener('pointerdown', e => { if (e.target !== hi && e.target !== document.body) return; if (e.pointerType === 'mouse') { if (Duel.acik) Duel.vur(); else if (Cubuk.acik) Cubuk.vur(); return; } document.body.classList.add('dokunmatik'); dokun.id = e.pointerId; dokun.sx = e.clientX; dokun.sy = e.clientY; dokun.x = dokun.y = 0;  if (Duel.acik) Duel.vur(); else if (Cubuk.acik) Cubuk.vur(); });
addEventListener('pointermove', e => { if (e.pointerId === dokun.id) { dokun.x = clamp((e.clientX - dokun.sx) / 46, -1, 1); dokun.y = clamp((e.clientY - dokun.sy) / 46, -1, 1); } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === dokun.id) { dokun.id = null; dokun.x = dokun.y = 0; } });
for (const [id, k] of [['bE', 'e'], ['bQ', 'q'], ['bK', 'kos']]) { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); bas(k); tus[k] = true; }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => { tus[k] = false; }); }
const serbest = () => mod === 'oyun' && G && !G.bitti && !G.mesgul && !sahne && !Panel.acik;
async function isYap(fn) {
  if (!serbest()) return;
  const g=G;
  if(!SADE && (fn===Arka.goster || fn.karsi)) return fn();
  const kaydaGec=!SADE && Atlas.ziyareteBasla(fn);
  g.mesgul=true;
  Panel.tur=0;
  try { await fn(); }
  catch (hata) { if (!SADE) Kurtar.dur(); throw hata; }
  finally {
    if (G===g) {
      if(kaydaGec) kaydaGec();
      g.mesgul=false;
      if (Panel.acik && !sahne && !g.bitti) Panel.kapat();
    }
  }
  if (!SADE && G===g) Kayit.dene(true);
}

/* ---------- sokak halkı ---------- */
let halk = [], motorlar = [], kedi = null, kagit = [], balon = [], yakin = null, kurban = null, donma = 0;
const sokakY = y => y < 250 ? 1 : 2;
class Kisi {
  constructor(o = {}) {
    const k = R() < .5; Object.assign(this, { k, ad: pick(k ? ISIMLER_K : ISIMLER_E), sh: null, x: rnd(40, 1000), y: R() < .55 ? rnd(132, 202) : rnd(308, 374), yon: 0, f: R() * 4, saat: R() < .3 ? rnd(1, 6) : rnd(8, 60), hedef: [], bek: 0, sus: rnd(2, 20), soyuldu: false, durum: 'yuru' }, o);
    if (!this.sh) { this.spec = o.sp ? SP[o.sp] : rastgeleKisi(this.k); this.sh = karakter(this.spec); } if (o.sp) this.sp = o.sp;
  }
  hedefle(x, y) {
    this.hedef = []; if (sokakY(y) !== sokakY(this.y)) { const g = GECIT.map(([a, b]) => (a + b) / 2).sort((a, b) => Math.abs(a - this.x) + Math.abs(a - x) - Math.abs(b - this.x) - Math.abs(b - x))[0] + rnd(-8, 8); this.hedef.push([g, this.y < 250 ? 200 : 308], [g, this.y < 250 ? 308 : 200]); }
    this.hedef.push([x, y]);
  }
  adim(dt) {
    if (this.durum === 'olu') { this.sure -= dt; if (this.sure < 1 && R() < .3) parca.push({ tip: 'dunya', x: this.x + rnd(-8, 8), y: this.y - rnd(0, 6), vy: -14, s: String(ri(0, 9)), k: 0, v: 1, col: NEON.g }); return this.sure > 0; }
    if (donma > 0 && this.durum !== 'muhtac') return true;
    if(!SADE && this.durum==='muhtac') Arka.kurtar(this);
    this.saat -= dt * G.hiz / 60; if (this.durum === 'yuru' && this.saat < .3) this.saat = rnd(8, 40);
    if (this.durum === 'dur') { this.f = 0; return true; }
    if (this.bek > 0) { this.bek -= dt; this.f = 0; return true; }
    if (!this.hedef.length) { if (this.durum === 'vadeci' || this.durum === 'muhtac') { this.f = 0; return true; } const y = R() < .55 ? rnd(132, 202) : rnd(308, 374); this.hedefle(rnd(30, MAP.w - 30), y); if (R() < .5) this.bek = rnd(.6, 4); return true; }
    const [hx, hy] = this.hedef[0], dx = hx - this.x, dy = hy - this.y, u = Math.hypot(dx, dy); if (u < 3) { this.hedef.shift(); return true; }
    const kos = this.durum === 'vadeci' ? false : this.saat < 5, v = this.durum === 'vadeci' ? 74 : this.durum === 'muhtac' ? 30 : kos ? 84 : lerp(30, 44, clamp((40 - this.saat) / 40, 0, 1));
    this.x += dx / u * v * dt; this.y += dy / u * v * dt; this.kos = kos; this.f += dt * (kos ? 11 : 6);
    this.yon = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1; return true;
  }
}
function halkKur() { halk = []; for (let i = 0; i < 17; i++) halk.push(new Kisi()); motorlar = []; kedi = { x: 300, y: 200, hx: 300, hy: 200, bek: 2, f: 0, yon: 1 }; balon = []; $('balonlar').textContent = ''; kagit = []; for (let i = 0; i < 5; i++) kagit.push({ x: rnd(0, 1040), y: rnd(130, 370), a: R() * 9 }); }
function de(kim, s, sn = 3) { if(!SADE && G) s=Sert.cevir(Mantik.balon(kim,s)); if (!s || balon.length > 3) return; const e = document.createElement('div'); e.textContent = s; $('balonlar').append(e); balon.push({ kim, e, s: sn }); }
function yigil(k) { k.durum = 'olu'; k.sure = 5; donma = 1.6; G.ist.olen++; Ses.ton(960, 1.2, .06, 'sine'); }

const kosuyorMu = () => ((!SADE && Ayar.deger.kos) ? !tus.kos : tus.kos || (SADE || !G.ebediye) && Math.hypot(dokun.x, dokun.y) > .95) && oy.nefes > 0 && !oy.yoruldu;
function oyuncuAdim(dt) {
  if (oy.sersem > 0) { oy.sersem -= dt; return; }
  let vx = (tus.r ? 1 : 0) - (tus.l ? 1 : 0) + dokun.x, vy = (tus.d ? 1 : 0) - (tus.u ? 1 : 0) + dokun.y;
  if (!SADE && G.yol) [vx,vy]=Atlas.yon(vx,vy);
  const u = Math.hypot(vx, vy);
  const kos = u > .2 && (SADE || !G.yol) && kosuyorMu(); oy.kos = kos;
  oy.nefes = clamp(oy.nefes + dt * (kos ? (G.icecek ? -11 : -22) * (SADE ? 1 : Vardiya.nefes(G.is)) : u > .2 ? 15 : 26), 0, 100); if (oy.nefes <= 0) oy.yoruldu = true; if (oy.nefes > 30) oy.yoruldu = false;
  if (u < .2) { oy.f = 0; return; }
  vx /= Math.max(1, u); vy /= Math.max(1, u); const v = (kos ? 104 : 64) * dt * (selVar() && !G.semt && oy.y > 300 ? O.selHizi : 1);
  if (yuruyebilir(oy.x + vx * v, oy.y)) oy.x += vx * v; if (yuruyebilir(oy.x, oy.y + vy * v)) oy.y += vy * v;
  oy.yon = Math.abs(vx) >= Math.abs(vy) ? (vx > 0 ? 2 : 3) : vy > 0 ? 0 : 1; oy.f += dt * (kos ? 12 : 8);
}
function kamera(k) { cam.x = clamp(lerp(cam.x, oy.x - VW / 2 + (oy.kos ? (oy.yon === 2 ? 24 : oy.yon === 3 ? -24 : 0) : 0), k), 0, MAP.w - VW); cam.y = clamp(lerp(cam.y, oy.y - VH * .52, k), 0, MAP.h - VH); }
function sokakAdim(dt) {
  if (!SADE && G.ebediye) return Ebediye.adim(dt);
  if (!SADE && G.semt) return Semt.adim(dt);
  if (!SADE) { Canlilik.adim(dt); Semt.akrepAdim(dt); }
  kamera(1 - Math.exp(-dt * 6));
  donma = Math.max(0, donma - dt);
  if (serbest() || G.is) { if (!G.mesgul) oyuncuAdim(SADE ? dt : Tempo.yuru(dt)); } else oy.f = 0;
  halk = halk.filter(k => k.adim(dt));
  /* motorlar */
  if (motorlar.length < 3 && R() < dt * .28) { const s = pick([[152, 1], [178, -1], [328, 1], [352, -1]]); motorlar.push({ x: s[1] > 0 ? -30 : 1070, y: s[0], d: s[1], v: rnd(120, 165), k: false }); }
  motorlar = motorlar.filter(m => {
    m.x += m.d * m.v * dt; const dx = (oy.x - m.x) * m.d;
    if (!sahne && !m.k && dx > 0 && dx < 90 && Math.abs(oy.y - m.y) < 12) { m.k = true; Ses.korna(); }
    if (!sahne && !G.mesgul && Math.abs(oy.x - m.x) < 11 && Math.abs(oy.y - m.y) < 6 && oy.sersem <= 0 && !m.carpti) { m.carpti = true; if (!SADE && G.is) Vardiya.carp(G.is); oy.sersem = .9; sarsinti = 5; Ses.carp(); de(oy, sozSec(MOTOR_LAF), 1.8); }
    return m.x > -60 && m.x < 1100;
  });
  /* kedi */
  kedi.bek -= dt; if (kedi.bek < 0) { const dx = kedi.hx - kedi.x, dy = kedi.hy - kedi.y, u = Math.hypot(dx, dy); if (u < 2) { kedi.bek = rnd(2, 7); kedi.hx = clamp(kedi.x + rnd(-120, 120), 20, 1000); kedi.hy = rnd(134, 200); kedi.f = 0; } else { kedi.x += dx / u * 46 * dt; kedi.y += dy / u * 46 * dt; kedi.f += dt * 10; kedi.yon = dx > 0 ? 1 : -1; } }
  for (const k of kagit) { k.a += dt; k.x += (18 + 14 * Math.sin(k.a * 1.7)) * dt; k.y += Math.sin(k.a * 2.3) * 9 * dt; if (k.x > 1050) { k.x = -10; k.y = rnd(130, 370); } }
  /* laf atma */
  for (const k of halk) { if (!SADE && k.ani) komsuSelami(k); k.sus -= dt; if (k.sus < 0 && k.durum === 'yuru' && !sahne && Math.abs(k.x - oy.x) < 110 && Math.abs(k.y - oy.y) < 70) { k.sus = rnd(16, 45); de(k, sozSec(k.kos ? LAF_KOSAN : LAF), 3.4); } }
  if (!SADE) mahalleAdim();
  olaylar(dt);
  /* yakındaki kapı ve cep */
  yakin = null; kurban = null;
  if (serbest() && !G.is) {
    let en = 26; for (const n of noktalar) { if (n.var && !n.var()) continue; const x = n.kisi ? n.kisi.x : n.x, y = n.kisi ? n.kisi.y : n.y, u = Math.hypot(oy.x - x, (oy.y - y) * 1.2); if (u < en) { en = u; yakin = n; } }
    if (G.cep < EK.PICK_PER_DAY) { en = 20; for (const k of halk) if (k.durum === 'yuru' && !k.soyuldu) { const u = Math.hypot(oy.x - k.x, oy.y - k.y); if (u < en) { en = u; kurban = k; } } }
  }
}

/* ---------- saat ---------- */
function sureGec(d) {
  const once = G.dk;
  if (!SADE) sonDakika(d);
  G.dk += d;
  G.yasanan += d;
  G.t -= d / 60;
  if (SADE) return;
  Uyari.guncelle();
  elifAdim(d,once);
  Takvim.aksam(once);
  if (G.ajanda?.buyuk === 'pazar' && once < O.artik && G.dk >= O.artik) {
    halk = halk.filter(k=>!k.pazar);
    bildir('Tezgâhlar kalktı. Nuri kasaları ayırdı.');
  }
}
function saatAdim(dt) {
  let d = dt * G.hiz;
  if (!SADE && G.ebediye && G.durum==='uyku') d=Math.min(d,Math.max(0,ONERI_EBEDIYE.ertesi-G.dk));
  if (!SADE) d = Tempo.saat(d);
  sureGec(d);
  G.rekor = Math.max(G.rekor, G.t);
  const fark = G.gost - G.t; G.gost = Math.abs(fark) < .02 ? G.t : G.t + fark * Math.exp(-dt * 5);
  if (G.t <= 0) sifir();
  if (!SADE && G.ajanda?.sahte && G.dk >= O.sonme && !G.bitti) sahteSaat.aksam();
}
let kalpT = 0, tikT = 0;
function gerilimSesi(dt) {
  const az = G.t < 1; Ses.bogukluk(az || G.bitti); kalpT -= dt; tikT -= dt;
  if (az && kalpT < 0) { Ses.kalp(); kalpT = lerp(.45, .95, clamp(G.t, 0, 1)); if (!azHareket) sarsinti = Math.max(sarsinti, 1.4); }
  if (G.t < 6 && tikT < 0) { Ses.tik(); tikT = 1; }
}

/* ---------- döngü ---------- */
let son = 0, bir = 0;
function adim(dt) {
  if (durak) {if(!SADE) Dakka.arama(dt);return;} if (!SADE && mod === 'oyun' && Tanit.acik) return; T += dt;
  for (const z of zamanlar.slice()) { z.s -= dt; if (z.s <= 0) { zamanlar.splice(zamanlar.indexOf(z), 1); z.r(); } }
  iris.r += clamp(iris.h - iris.r, -dt * 3.2, dt * 3.2); sarsinti = Math.max(0, sarsinti - dt * 9); if (flas) { flas.a -= dt * flas.v; if (flas.a <= 0) flas = null; }
  parca = parca.filter(p => { p.k += dt * p.v; if (p.tip === 'dunya') p.y += p.vy * dt; return p.k < 1; });
  balon = balon.filter(b => { b.s -= dt; if (b.s <= 0 || b.kim.durum === 'olu') { b.e.remove(); return false; } return true; });
  if (mod === 'oyun' && G && !G.bitti) {
    if (G.akar) { saatAdim(dt); if (G.bitti) return; gerilimSesi(dt); }
    if (sahne === null || G.is) sokakAdim(dt); if (G.is) isAdim(dt); Duel.adim(dt); Cubuk.adim(dt); if (!SADE) Meslek.adim(dt);
    if (!SADE && !G.bitti) { Rehber.adim(); Dakka.guncelle(); Kayit.dene(); }
    if (G.dk >= 1800 && serbest() && !G.is) isYap(!SADE && G.ebediye ? Ebediye.gece : !SADE && G.semt ? Semt.sabahaKaldin : uykusuzSabah);
  }
}
function kare(z) {
  if(!SADE && Kurtar.durdu) return;
  const dt = Math.min(.1, (z - son) / 1000 || 0); son = z; if (!elle) { bir += SADE || mod !== 'oyun' ? dt : Tempo.kare(dt); let n = 0; while (bir >= 1 / 60 && n++ < 7) { adim(1 / 60); bir -= 1 / 60; } if (n >= 7) bir = 0; ciz(); }
  requestAnimationFrame(kare);
}
let elle = false; // testler kareyi elle ilerletir

/* ---------- ışık ve hava ---------- */
const ORTAM = [[0, 84, 74, 148], [5, 88, 78, 152], [7, 136, 112, 158], [10, 190, 176, 206], [15, 196, 176, 200], [17.5, 178, 112, 138], [19.5, 112, 84, 156], [24, 84, 74, 148]];
function ortam(dk) { const h = (dk / 60) % 24; for (let i = 1; i < ORTAM.length; i++) if (h <= ORTAM[i][0]) { const a = ORTAM[i - 1], b = ORTAM[i], k = (h - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(j => Math.round(lerp(a[j], b[j], k))); } return ORTAM[0].slice(1); }
const gecelik = dk => 1 - clamp((ortam(dk)[1] - 78) / 98, 0, 1);
const yagmurVar = () => !G || !(!SADE && G.semt && Semt.kapali()) && ( (!SADE && G.is?.vardiya === 'yagmur') || selVar() || [1, 3, 4, 6, 7].includes(haftaGunu()) || G.dk > 1200);
const damla = Array.from({ length: 150 }, () => ({ x: R(), y: R(), v: rnd(.9, 1.5) }));
function yagmur(c, x0, y0, w, h, n, a = .4) {
  c.fillStyle = `rgba(170,190,255,${a})`;
  for (let i = 0; i < n; i++) { const d = damla[i], y = (d.y + T * d.v * 1.6) % 1, x = (d.x + y * .12 + Math.floor(d.y + T * d.v * 1.6) * .37) % 1; const X = x0 + x * w | 0, Y = y0 + y * h | 0; c.fillRect(X, Y, 1, 4); c.fillRect(X - 1 + 1, Y + 4, 1, 1); }
}
const titre = t => { if (kesildi()) return .025; if (azHareket) return .88; if (t.bozuk) { const n = Math.sin(T * 13 + t.f) + Math.sin(T * 31 + t.f * 2); if (n > 1.35 || (T + t.f) % 9 < .35) return .15; } return .88 + .12 * Math.sin(T * 7 + t.f); };

function sokakCiz() {
  const c = L, W = dunyaKur(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  const cx = Math.round(cam.x), cy = Math.round(cam.y), gece = gecelik(G.dk), gor = (x, y, r = 30) => x > cx - r && x < cx + VW + r && y > cy - r && y < cy + VH + r;
  if (!SADE && G.ebediye) return EbediyeCiz(c,cx,cy);
  c.fillStyle = '#0b0f2a'; c.fillRect(0, 0, VW, VH); c.drawImage(W.cv, -cx, -cy); c.save(); c.translate(-cx, -cy);
  if (!SADE) { if (!G.semt) { Canlilik.arka(c,cx,cy); olayDekoru(c); } Semt.arka(c); }
  for (const s of W.su) if (gor(s.x, s.y)) { c.fillStyle = 'rgba(160,170,255,.35)'; const k = (T * 1.4 + s.x) % 3; if (k < 1 && yagmurVar()) { const r = k * 6; c.fillRect(s.x + s.w / 2 - r, s.y, 2, 1); c.fillRect(s.x + s.w / 2 + r, s.y, 2, 1); c.fillRect(s.x + s.w / 2, s.y - r / 3 | 0, 2, 1); } c.fillRect(s.x + 3 + Math.sin(T + s.x) * 2 | 0, s.y - 1, 6, 1); }
  /* buhar */
  for (const b of buharlar) if (gor(b.x, b.y, 40)) for (let i = 0; i < 5; i++) { const k = (T * .35 + i / 5 + b.x * .01) % 1; c.fillStyle = `rgba(190,180,225,${(1 - k) * .3})`; const r = 2 + k * 5 | 0; c.fillRect(b.x - r / 2 + Math.sin(k * 6 + i) * 4 | 0, b.y - k * 26 | 0, r, r - 1); }
  /* kişiler, direkler, motorlar: ayak hizasına göre sırala */
  const sira = [];
  for (const k of halk) if (gor(k.x, k.y)) sira.push([k.y, () => kisiler(c, k)]);
  sira.push([oy.y, () => oyuncuCiz(c)]);
  for (const d of direkler) if (gor(d.x, d.y, 60)) sira.push([d.y, () => { c.fillStyle = '#17122e'; c.fillRect(d.x - 1, d.y - 40, 3, 40); c.fillRect(d.x - 2, d.y - 3, 5, 4); c.fillRect(d.x, d.y - 41, 9, 2); c.fillStyle = '#4a4168'; c.fillRect(d.x - 1, d.y - 40, 1, 38); c.fillStyle = gece > .25 ? '#ffe6f4' : '#8a84a0'; c.fillRect(d.x + 5, d.y - 39, 5, 2); }]);
  for (const m of motorlar) if (gor(m.x, m.y, 40)) sira.push([m.y, () => motorCiz(c, m)]);
  if (gor(kedi.x, kedi.y)) sira.push([kedi.y, () => { const x = kedi.x | 0, y = kedi.y | 0, d = kedi.yon, f = kedi.f | 0; c.fillStyle = '#d98a3a'; c.fillRect(x - 4, y - 5, 8, 3); c.fillRect(x + (d > 0 ? 3 : -6), y - 8, 4, 4); c.fillRect(x + (d > 0 ? 3 : -6), y - 9, 1, 1); c.fillRect(x + (d > 0 ? 6 : -3), y - 9, 1, 1); c.fillRect(x - 3 + f % 2, y - 2, 1, 2); c.fillRect(x + 2 - f % 2, y - 2, 1, 2); c.fillRect(x + (d > 0 ? -5 : 4), y - 8 + (Math.sin(T * 4) > 0 ? 1 : 0), 1, 4); c.fillStyle = '#39ff14'; c.fillRect(x + (d > 0 ? 5 : -5), y - 7, 1, 1); }]);
  sira.sort((a, b) => a[0] - b[0]).forEach(s => s[1]());
  for (const k of kagit) if (gor(k.x, k.y)) { c.fillStyle = '#c9c3d6'; Math.sin(k.a * 5) > 0 ? c.fillRect(k.x | 0, k.y | 0, 4, 3) : c.fillRect(k.x | 0, k.y + 1 | 0, 4, 1); }
  c.restore();
  /* ışık haritası: önce karanlık, üstüne lambalar */
  const karanlik = kesildi();
  const [r, g, b] = karanlik ? [43,34,74] : ortam(G.dk); M.globalCompositeOperation = 'source-over'; M.fillStyle = `rgb(${r},${g},${b})`; M.fillRect(0, 0, VW, VH); M.globalCompositeOperation = 'lighter';
  const guc = karanlik ? 1 : .25 + gece * .75; if (!karanlik) for (const i of isiklar) if (gor(i.x, i.y, i.r)) isikCiz(M, i.x - cx, i.y - cy, i.r, i.lamba ? shade(i.col, .25) : i.col, i.a * 1.9 * guc * (!azHareket && i.lamba && i.x === 330 ? .7 + .3 * Math.sign(Math.sin(T * 9) + .7) : 1));
  isikCiz(M, oy.x - cx, oy.y - cy - 8, 44, '#b0a4f0', .7 * guc);
  for (const m of motorlar) if (gor(m.x, m.y, 60)) isikCiz(M, m.x + m.d * 34 - cx, m.y - cy - 2, 34, '#fff2c8', .9 * guc);
  c.globalCompositeOperation = 'multiply'; c.drawImage(lm, 0, 0); c.globalCompositeOperation = 'lighter'; c.save(); c.translate(-cx, -cy);
  /* ıslak zemin yansıması */
  for (const t of tabelalar) if (gor(t.x, t.tb, 90)) { const a = titre(t) * (.05 + gece * .3); c.fillStyle = t.col; for (let j = 0; j < 46; j += 2) { const s = Math.sin(j * .7 + T * 2.2 + t.f) * 3; c.globalAlpha = a * (1 - j / 48) * (j < 14 ? .45 : .8); const w = t.w * (.75 - j / 110) * (.7 + .3 * Math.sin(j * 1.9 + T * 1.3)); c.fillRect(Math.round(t.x + t.w / 2 - w / 2 + s), t.tb + 3 + j, Math.round(w), 1); } } c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
  /* pencereler */
  for (const w of pencereler) if (gor(w.x, w.y)) { if (R() < .0004 && !azHareket) w.on = !w.on; const on = !karanlik && w.on && gece > .25; if (on) { c.fillStyle = w.col; c.fillRect(w.x, w.y, 10, 13); c.fillStyle = 'rgba(30,20,60,.45)'; c.fillRect(w.x, w.y, 3, 13); c.fillStyle = 'rgba(20,12,40,.8)'; const g = Math.sin(T * .3 + w.f); if (g > .5) { const X = w.x + 3 + (g - .5) * 8 | 0; c.fillRect(X, w.y + 5, 4, 8); c.fillRect(X + 1, w.y + 3, 2, 2); } } c.fillStyle = 'rgba(24,18,46,.9)'; c.fillRect(w.x + 5, w.y, 1, 13); c.fillRect(w.x, w.y + 6, 10, 1); }
  /* tabelalar */
  for (const t of tabelalar) if (gor(t.x, t.y, 90)) { const a = titre(t), h = 5 * t.k; c.fillStyle = '#120c28'; c.fillRect(t.x - 4, t.y - 4 - (t.k > 1 ? 3 : 1), t.w + 8, h + (t.k > 1 ? 12 : 8)); c.globalAlpha = a; c.fillStyle = t.col; c.fillRect(t.x - 4, t.y - 4 - (t.k > 1 ? 3 : 1), t.w + 8, 1); c.fillRect(t.x - 4, t.y + h + (t.k > 1 ? 4 : 2), t.w + 8, 1); ptext(c, t.s, t.x, t.y, a > .5 ? shade(t.col, .45) : t.col, t.k); c.globalAlpha = 1; }
  c.restore(); c.globalCompositeOperation = 'lighter';
  for (const t of tabelalar) if (gor(t.x, t.y, 90)) isikCiz(c, t.x + t.w / 2 - cx, t.y + 4 - cy, 34 + t.k * 8, t.col, titre(t) * (.08 + gece * .3));
  for (const w of pencereler) if (!karanlik && w.on && gece > .25 && gor(w.x, w.y)) isikCiz(c, w.x + 5 - cx, w.y + 7 - cy, 13, w.col, .3 * gece);
  for (const k of halk) if (k.durum !== 'olu' && gor(k.x, k.y)) isikCiz(c, k.x - cx, k.y - 10 - cy, 5, k.saat < 5 ? NEON.r : NEON.g, .22);
  isikCiz(c, oy.x - cx, oy.y - 10 - cy, 7, G.t < 1 ? NEON.r : G.t < 6 ? NEON.a : NEON.g, .32);
  c.globalCompositeOperation = 'source-over';
  if (yagmurVar()) yagmur(c, 0, 0, VW, VH, 120, .3);
  if (!SADE) Semt.on(c,cx,cy);
  if (!SADE && !G.semt) { Canlilik.on(c,cx,cy); mahalleCiz(c,cx,cy); Arka.ciz(c,cx,cy); Edebi.ciz(c,cx,cy); Mahir.ciz(c,cx,cy); olayCiz(c,cx,cy); Vardiya.ciz(c,cx,cy); }
  isaretler(c, cx, cy);
  for (const p of parca) if (p.tip === 'dunya') { c.globalAlpha = 1 - Math.max(0, p.k); ptext(c, p.s, p.x - cx | 0, p.y - cy | 0, p.col); c.globalAlpha = 1; }
}
function golge(c, x, y) { c.fillStyle = 'rgba(8,5,20,.45)'; c.fillRect(Math.round(x) - 6, Math.round(y) - 2, 12, 3); c.fillRect(Math.round(x) - 4, Math.round(y) - 3, 8, 5); }
function kisiler(c, k) {
  if (k.durum === 'olu') { golge(c, k.x, k.y); const d = clamp((5 - k.sure) * 4, 0, 1); c.save(); c.globalAlpha = clamp(k.sure, 0, 1); c.translate(Math.round(k.x), Math.round(k.y)); c.rotate(-Math.PI / 2 * d); c.drawImage(k.sh, 0, 0, CW, CH, -10, -26 + d * 12, CW, CH); c.restore(); return; }
  golge(c, k.x, k.y); kisiCiz(c, k.sh, k.x, k.y, k.yon, k.durum === 'dur' ? 0 : (k.f | 0) % 4 + (k.kos ? 4 : 0));
  if (k.durum === 'muhtac') { const m = Math.max(0, k.saat * 60), s = String(m | 0).padStart(2, '0') + ':' + String((m % 1) * 60 | 0).padStart(2, '0'), w = ptextW(s), x = Math.round(k.x - w / 2), y = Math.round(k.y - 38); c.fillStyle = '#1a0510'; c.fillRect(x - 3, y - 3, w + 6, 11); c.fillStyle = NEON.r; c.fillRect(x - 3, y - 3, w + 6, 1); ptext(c, s, x, y, azHareket || Math.sin(T * 12) > 0 ? '#ffd0d0' : NEON.r); }
  if (k === kurban) { c.fillStyle = NEON.m; const y = Math.round(k.y - 34 + Math.sin(T * 6)); c.fillRect(Math.round(k.x) - 2, y, 5, 1); c.fillRect(Math.round(k.x) - 1, y + 1, 3, 1); c.fillRect(Math.round(k.x), y + 2, 1, 1); }
}
function oyuncuCiz(c) {
  golge(c, oy.x, oy.y);
  if (oy.sersem > 0) { c.save(); c.translate(Math.round(oy.x), Math.round(oy.y)); c.rotate(-Math.PI / 2); c.drawImage(oySh, 0, 0, CW, CH, -10, -14, CW, CH); c.restore(); ptext(c, '!', oy.x, oy.y - 24 | 0, NEON.r, 2); return; }
  kisiCiz(c, oySh, oy.x, oy.y, oy.yon, (oy.f | 0) % 4 + (oy.kos ? 4 : 0));
  if (G.is) for (let i = 0; i < G.is.elde.length; i++) { const x = Math.round(oy.x) - 5, y = Math.round(oy.y) - 34 - i * 7; c.fillStyle = '#0a0718'; c.fillRect(x - 1, y - 1, 12, 8); c.fillStyle = '#c98a4a'; c.fillRect(x, y, 10, 6); c.fillStyle = NEON.c; c.fillRect(x + 4, y, 2, 6); }
}
function motorCiz(c, m) {
  const x = Math.round(m.x), y = Math.round(m.y), d = m.d, p = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(d > 0 ? x + a : x - a - w, y + b, w, h); }; const t = Math.round(T * 20) % 2;
  golge(c, x - 5, y); golge(c, x + 5, y);
  p(-11, -6, 6, 6, '#120d24'); p(6, -6, 6, 6, '#120d24'); p(-9, -4 + t, 2, 2, '#8a84a0'); p(8, -4 - t + 1, 2, 2, '#8a84a0');
  p(-10, -10, 18, 4, '#b03a48'); p(5, -14, 3, 8, '#b03a48'); p(4, -15, 5, 1, '#d8d4e8'); p(-13, -19, 9, 9, NEON.a); p(-12, -18, 7, 2, '#fff0c0');
  p(-3, -18, 6, 9, '#2f4a7a'); p(1, -15, 5, 2, '#2f4a7a'); p(-3, -25, 7, 7, '#e8e4ff'); p(1, -23, 3, 3, '#19325a'); p(9, -11, 2, 2, '#fff8d0');
}
function isaretler(c, cx, cy) {
  const h = []; if (G.is) { if (G.is.elde.length) for (const k of G.is.elde) h.push([KAPI[k], NEON.c]); if (G.is.elde.length < 3 && G.is.kalan.length) h.push([KAPI.depo, NEON.a]); } else { const o = hedef(); if (o.yer) h.push([o.yer, NEON.a]); const m = halk.find(k => k.durum === 'muhtac'); if (m) h.push([m, NEON.r]); }
  for (const [k, col] of h) {
    const x = k.x - cx, y = k.y - 40 - cy + Math.sin(T * 5) * 2;
    c.fillStyle = col;
    if (x > 6 && x < VW - 6 && y > 4 && y < VH - 8) { const X = Math.round(x), Y = Math.round(y - (k.durum ? 10 : 0)); for (let i = 0; i < 4; i++) c.fillRect(X - 3 + i, Y + i, 7 - i * 2, 1); c.fillRect(X - 1, Y - 4, 3, 4); }
    else { const X = clamp(x, 8, VW - 9) | 0, Y = clamp(k.y - 14 - cy, 34, VH - 50) | 0, d = x < 6 ? -1 : x > VW - 6 ? 1 : 0; if (d) for (let i = 0; i < 5; i++) c.fillRect(X + (d > 0 ? 0 : 4) + i * d - 2, Y - 4 + i, 2, 9 - i * 2); else { const Y2 = y <= 4 ? 34 : VH - 10; for (let i = 0; i < 4; i++) c.fillRect(X - 3 + i, y <= 4 ? Y2 - i : Y2 + i, 7 - i * 2, 1); } }
  }
}

/* ---------- iç mekânlar: Grok görseli + canlı efektler ---------- */
const IC = {
  ic_bakkal: { cam: [[.09,.16,.21,.68],[.26,.14,.42,.47],[.43,.18,.52,.35]], isik: [[.665,.13,36,NEON.a],[.52,.22,20,NEON.m],[.42,.42,20,NEON.c]], buhar: [.715,.54] },
  ic_ev: { cam: [[.434,.07,.513,.486],[.536,.08,.696,.49],[.72,.08,.82,.488]], isik: [[.285,.14,28,NEON.a],[.44,.25,26,NEON.m],[.77,.20,24,NEON.c]], buhar: [.50,.54] },
  ic_kahvehane: { cam: [[.092,.24,.244,.63],[.286,.15,.386,.59]], isik: [[.51,.15,30,NEON.a],[.565,.29,16,NEON.a],[.685,.32,20,NEON.c],[.77,.59,16,NEON.a],[.935,.34,22,NEON.g]], duman: [.50,.50] },
  ic_saatci: { cam: [[.055,.13,.24,.60],[.263,.05,.39,.47]], isik: [[.47,.47,42,NEON.g]] },
  kapak: { cam: [[0,0,1,1]], isik: [[.20,.25,42,NEON.m],[.47,.44,22,NEON.c],[.885,.32,28,NEON.m],[.285,.77,20,NEON.g],[.745,.30,32,NEON.a],[.375,.46,14,NEON.a],[.95,.55,24,NEON.g]] },
  kopru: { cam: [[0,0,1,1]], isik: [[.47,.20,40,NEON.m],[.70,.55,40,NEON.c],[.435,.43,16,NEON.c],[.955,.44,16,NEON.c],[.30,.18,20,NEON.a],[.195,.71,20,NEON.a]], alev: .195 },
  olum: { cam: [[0,0,1,1]], isik: [[.415,.13,34,NEON.a],[.15,.20,30,NEON.m],[.60,.81,26,NEON.g]] },
  hafta_dokumu: { cam: [[0,0,1,1]], isik: [[.45,.65,30,NEON.c],[.66,.65,26,NEON.c]] },
};
function resimCiz(n, k = 1) {
  Yukle.iste(n);
  const W = hi.width, H = hi.height, i = IMG[n], z = azHareket ? 1.02 : 1.05 + .02 * Math.sin(T * .16), w = Math.max(W, H * 16 / 9) * z, h = w * 9 / 16, x = (W - w) * (n === 'kapak' ? (W < H ? .12 : .24) : .5) + (azHareket ? 0 : Math.sin(T * .11) * W * .012), y = (H - h) / 2;
  if (i?.hazir) H2.drawImage(i, x, y, w, h); else { const g = H2.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b1248'); g.addColorStop(1, '#0b0f2a'); H2.fillStyle = g; H2.fillRect(0, 0, W, H); }
  if (k < 1) { H2.fillStyle = `rgba(6,4,18,${1 - k})`; H2.fillRect(0, 0, W, H); }
  const m = IC[n], X = u => (x + u * w) / S, Y = v => (y + v * h) / S, c = L; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, VW, VH); if (!m) return;
  for (const [a, b, d, e] of m.cam) yagmur(c, X(a), Y(b), X(d) - X(a), Y(e) - Y(b) - 6, Math.min(150, (d - a) * (e - b) * 170 + 16 | 0), .32 * k);
  if (m.buhar) for (let q = 0; q < 6; q++) { const u = (T * .4 + q / 6) % 1; c.fillStyle = `rgba(220,215,245,${(1 - u) * .3})`; c.fillRect(X(m.buhar[0]) + Math.sin(u * 7 + q) * 2 | 0, Y(m.buhar[1]) - u * 16 | 0, 2, 2); }
  if (m.duman) for (let q = 0; q < 12; q++) { const u = (T * .12 + q / 12) % 1; c.fillStyle = `rgba(190,170,220,${(1 - u) * .16})`; const r = 4 + u * 12 | 0; c.fillRect(X(m.duman[0]) + Math.sin(u * 5 + q) * 12 | 0, Y(m.duman[1]) - u * 54 | 0, r, r >> 1); }
  H2.globalCompositeOperation = 'lighter'; H2.imageSmoothingEnabled = false;
  for (const [u, v, r, col] of m.isik) { const a = azHareket ? .26*k : u === m.alev ? k*(.54 + .19*Math.sin(T*28) + .16*Math.sin(T*47+Math.sin(T*17))) : (.3 + .1 * Math.sin(T * 9 + u * 40) + (Math.sin(T * 2.3 + v * 30) > .97 ? -.25 : 0)) * k; H2.globalAlpha = clamp(a, 0, 1); H2.drawImage(isik(r, col), (X(u) - r) * S, (Y(v) - r) * S, r * 2 * S, r * 2 * S); }
  H2.globalAlpha = 1; H2.globalCompositeOperation = 'source-over'; H2.imageSmoothingEnabled = true;
}

/* ---------- kol saati ---------- */
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
function basamak(c, ch, x, y, col) { c.fillStyle = col; const s = SEG[ch]; if (!s) return; if (s.includes('a')) c.fillRect(x + 1, y, 3, 1); if (s.includes('g')) c.fillRect(x + 1, y + 4, 3, 1); if (s.includes('d')) c.fillRect(x + 1, y + 8, 3, 1); if (s.includes('f')) c.fillRect(x, y + 1, 1, 3); if (s.includes('b')) c.fillRect(x + 4, y + 1, 1, 3); if (s.includes('e')) c.fillRect(x, y + 5, 1, 3); if (s.includes('c')) c.fillRect(x + 4, y + 5, 1, 3); }
const yuva = Array.from({ length: 8 }, () => ({ c: '0', o: '0', a: 0 }));
const saatDizi = h => { const s = Math.max(0, Math.floor(h * 3600)); return [s / 86400 | 0, (s / 3600 | 0) % 24, (s / 60 | 0) % 60, s % 60].map(v => String(Math.min(99, v)).padStart(2, '0')).join(''); };
function kolCiz(c) {
  const y = VH - 40 + (azHareket ? 0 : Math.sin(T * 1.6) * .8) + (G.t < 1 && !G.bitti && !azHareket ? Math.sin(T * 40) * .8 : 0) | 0, col = G.t < 1 ? NEON.r : G.t < 6 ? NEON.a : NEON.g, p = (a, b, w, h, k) => { c.fillStyle = k; c.fillRect(a, y + b, w, h); };
  const sk = SP.oyuncu.ten, kr = '#0a0718';
  p(0, 3, 116, 34, kr); p(116, 6, 8, 26, kr); p(124, 9, 5, 20, kr);
  p(0, 5, 24, 30, SP.oyuncu.ust); p(0, 5, 24, 3, '#5644a0'); p(0, 30, 24, 5, '#2a2158'); p(20, 4, 6, 32, '#2f2668'); p(20, 4, 2, 32, '#5a48a8');
  p(26, 6, 78, 28, sk); p(26, 6, 78, 2, '#ecc09a'); p(26, 28, 78, 6, '#b07a58'); p(104, 5, 12, 28, sk); p(104, 5, 12, 2, '#ecc09a'); p(104, 28, 12, 5, '#b07a58');
  for (let i = 0; i < 4; i++) p(116, 7 + i * 6, 9 - (i === 3 ? 3 : i === 0 ? 1 : 0), 5, i > 1 ? '#c08a66' : sk); p(106, 1, 9, 5, sk); p(106, 0, 9, 1, kr);
  p(30, 9, 70, 19, '#0c1a14'); p(29, 10, 72, 17, '#0c1a14'); p(31, 10, 68, 1, rgba(col, .35)); p(31, 26, 68, 1, rgba(col, .2));
  const s = saatDizi(G.gost); let x = 33;
  c.save(); c.beginPath(); c.rect(31, y + 11, 68, 11); c.clip();
  for (let i = 0; i < 8; i++) { const v = yuva[i]; if (v.c !== s[i]) { v.o = v.c; v.c = s[i]; v.a = 1; } v.a = azHareket ? 0 : Math.max(0, v.a - .14); basamak(c, '8', x, y + 12, rgba(col, .1)); if (v.a > 0) basamak(c, v.o, x, y + 12 + Math.round((1 - v.a) * 11), rgba(col, .5)); basamak(c, v.c, x, y + 12 - Math.round(v.a * 11), col); x += 7; if (i % 2 && i < 7) { if (azHareket || T % 1 < .6) { c.fillStyle = col; c.fillRect(x, y + 14, 1, 2); c.fillRect(x, y + 18, 1, 2); } x += 3; } }
  c.restore(); ['GÜN', 'SAAT', 'DK', 'SN'].forEach((t, i) => { const w = ptextW(t); if (t !== 'SAAT') ptext(c, t, 39 - (w >> 1) + i * 17, y + 22, rgba(col, .55)); else ptext(c, 'SA', 53, y + 22, rgba(col, .55)); });
  c.globalCompositeOperation = 'lighter'; isikCiz(c, 65, y + 18, 44, col, .28 + (G.t < 1 && !azHareket ? .2 * Math.sin(T * 9) : 0)); c.globalCompositeOperation = 'source-over';
  /* nefes çizgisi */
  if (!sahne && !Duel.acik && oy.nefes < 99) { p(30, -3, 72, 4, kr); p(31, -2, 70 * oy.nefes / 100 | 0, 2, oy.yoruldu ? NEON.r : NEON.c); }
}
function ciz() {
  const W = hi.width, H = hi.height; let kay = null; H2.setTransform(1, 0, 0, 1, 0, 0); H2.globalAlpha = 1;
  U.clearRect(0, 0, VW, VH);
  if (mod === 'baslik') resimCiz('kapak');
  else if (mod === 'son') resimCiz(G.neden ? 'olum' : !SADE && G.ebediye ? Kule.fon() : 'hafta_dokumu', .8);
  else {
    const oda = icGorunum();
    if (Duel.acik) Duel.ciz(); else if (oda === 'yol') { Semt.yolCiz(); H2.imageSmoothingEnabled = false; } else if (oda) resimCiz(oda); else { sokakCiz(); H2.imageSmoothingEnabled = false; }
    const sabit = azHareket || (!SADE && Ayar.deger.sarsma);
    const sx = sabit ? 0 : Math.round((R() - .5) * sarsinti) * S, sy = sabit ? 0 : Math.round((R() - .5) * sarsinti) * S; kay = [sx, sy];
  }
  H2.imageSmoothingEnabled = false; H2.drawImage(lo, kay ? kay[0] : 0, kay ? kay[1] : 0, W, H);
  if (mod === 'oyun' && G) {
    /* iris geçişi */
    if (iris.r < .999) { const e = iris.r * iris.r * Math.hypot(VW, VH) * .55, ox = VW / 2, oyy = VH / 2; U.fillStyle = '#05030f'; for (let y = 0; y < VH; y++) { const d = y - oyy, q = Math.abs(d) < e ? Math.sqrt(e * e - d * d) | 0 : 0; if (!q) U.fillRect(0, y, VW, 1); else { U.fillRect(0, y, ox - q, 1); U.fillRect(ox + q, y, VW - ox - q, 1); } } }
    if (G.t < 1 && !G.bitti) { const a = (azHareket ? .5 : .5 + .25 * Math.sin(T * 7)) * (1 - G.t); for (let i = 0; i < 6; i++) { U.fillStyle = `rgba(60,0,10,${a * (1 - i / 6) * .6})`; const k = i * 7; U.fillRect(0, k, VW, 7); U.fillRect(0, VH - k - 7, VW, 7); U.fillRect(k, 0, 7, VH); U.fillRect(VW - k - 7, 0, 7, VH); } }
    Cubuk.ciz(U); if (!SADE) Meslek.ciz(U); if (!Olum.acik) kolCiz(U);
    for (const p of parca) if (!azHareket && p.tip === 'rakam' && p.k > 0) { const k = p.k * p.k * (3 - 2 * p.k), x = lerp(p.x0, p.x1, k), y = lerp(p.y0, p.y1, k) + Math.sin(k * Math.PI) * p.e; ptext(U, p.s, x | 0, y | 0, p.col); U.fillStyle = rgba(p.col, .3); U.fillRect((x | 0) - 1, (y | 0) - 1, 5, 7); }
    if (flas && !azHareket) { U.fillStyle = flas.c.replace('A', clamp(flas.a, 0, 1)); U.fillRect(0, 0, VW, VH); }
    Olum.ciz(U); H2.drawImage(hu, 0, 0, W, H);
  }
  H2.imageSmoothingEnabled = true; arayuz();
}
