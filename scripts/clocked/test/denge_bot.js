'use strict';
/* CLOCKED denge robotları: gerçek tuşlar ve gerçek panellerle oynar, durumu elle değiştirmez.
   Aynı tohum aynı haftayı verir (Math.random tohumlu, ses kapalı, sabit 1/60 adım). */
const uyku = () => new Promise(r => setTimeout(r, 0));
let IZ = [], sayac = 0, adimSay = 0, LIM = 700000, HATA = 1.3, POL = {}, tekrar = {}, panelSay = 0, cbHedef = 'iyi';
async function ad(n = 1) { for (let i = 0; i < n; i++) { if (!durak) adim(1 / 60); await null; await null; await null; } adimSay += n; if (adimSay > LIM) throw Error('adım sınırı'); if ((sayac += n) > 5000) { sayac = 0; await uyku(); } }
function yonel(x, y) {
  let hx = x, hy = y; const a = sokakY(oy.y), b = sokakY(y);
  if (a !== b || (oy.y > 206 && oy.y < 304)) { const g = GECIT.map(([p, q]) => [(p + q) / 2, p, q]).sort((m, n) => Math.abs(m[0] - oy.x) + Math.abs(m[0] - x) - Math.abs(n[0] - oy.x) - Math.abs(n[0] - x))[0]; if (oy.x > g[1] + 8 && oy.x < g[2] - 8) { hx = oy.x; hy = y; } else { hx = g[0]; hy = oy.y; } }
  const dx = hx - oy.x, dy = hy - oy.y; tus.l = dx < -3; tus.r = dx > 3; tus.u = dy < -2; tus.d = dy > 2; return Math.hypot(x - oy.x, y - oy.y);
}
const dur = () => { for (const k in tus) tus[k] = false; };
async function mesaiOyna() { let g = 0; while (G && G.is && !G.bitti) { const s = G.is; const h = s.elde.slice().sort((a, b) => Math.hypot(KAPI[a].x - oy.x, 2 * (KAPI[a].y - oy.y)) - Math.hypot(KAPI[b].x - oy.x, 2 * (KAPI[b].y - oy.y)))[0] || 'depo'; if (R() < HATA / 60) g = 40; if (g > 0) { g--; dur(); } else { yonel(KAPI[h].x, KAPI[h].y); tus.kos = oy.nefes > (oy.kos ? 2 : 45); } await ad(); } dur(); }
const mesgulMu = () => Panel.acik || G.mesgul || Duel.acik || Cubuk.acik;
async function git(x, y, sn = 90) { for (let i = 0; i < sn * 60 && !G.bitti; i++) { if (mesgulMu()) { dur(); await cevap(); if (G.is) { await mesaiOyna(); await ad(3); await cevap(); } } const u = yonel(x, y); tus.kos = oy.nefes > (oy.kos ? 2 : 60); if (u < 6) break; await ad(); } dur(); }
async function cevap() { let n = 0; while (G && !G.bitti && mesgulMu() && !G.is) { await tek(); if (n++ > 60000) throw Error('takıldı: ' + (Panel.metin || '').slice(0, 60) + ' | sahne ' + sahne + ' | durum ' + G.durum); } }
async function tek() {
  if (Duel.acik) { const x = Duel.nota.find(n => !n.d); if (x && Duel.t >= x.t - .01 && !x.kac) { if (R() < POL.duel) Duel.vur(); else x.kac = 1; } return ad(); }
  if (Cubuk.acik) {
    if (Cubuk.t < .03) { const r = R(); cbHedef = r < POL.cb[0] ? 'tam' : r < POL.cb[0] + POL.cb[1] ? 'iyi' : 'kotu'; }
    const u = Math.abs(Cubuk.p - Cubuk.m); if (!Cubuk.son && Cubuk.t > .3 && (cbHedef === 'tam' ? u < .04 : cbHedef === 'iyi' ? u > .07 && u < .14 : u > .2)) Cubuk.vur(); return ad();
  }
  if (!Panel.coz) return ad();
  Panel.n = 1e6; Panel.ciz(); panelSay++;
  const ids = Panel.sc.map((s, i) => s.id ?? i), acik = i => { const s = Panel.sc[ids.indexOf(i)]; return !!s && !s.kapali && !(s.h && s.h >= G.t); };
  let c; const anahtar = i => Panel.kim.ad + '/' + i;
  if (POL.mod === 'tembel') { const v = ids[Panel.i]; c = acik(v) && (tekrar[anahtar(v)] || 0) < 3 ? v : ids.find(i => acik(i) && (tekrar[anahtar(i)] || 0) < 3) ?? ids.find(acik); } // tembel: E'ye basar, yani vurgulu seçeneği alır
  else if (POL.mod === 'rastgele') { const a = ids.filter(acik); c = panelSay > 14 && acik('x') ? 'x' : a[R() * a.length | 0]; }
  else { for (const f of [...(POL.once || []), ...POL.sira]) { const r = f(ids, acik); if (r !== undefined && acik(r)) { c = r; break; } } if (c === undefined) c = acik('x') ? 'x' : ids.find(acik); }
  tekrar[anahtar(c)] = (tekrar[anahtar(c)] || 0) + 1; Panel.sec(ids.indexOf(c)); await ad(2);
}
/* kapıya git, E'ye bas, panelleri yanıtla */
async function kapiIs(k, sira, g) {
  POL.kapat?.(); // Uzun oyunda rastgele basan robot telefonu açık unutursa zaman durur.
  if (G.bitti || (g && G.gun !== g)) return; await git(KAPI[k].x, KAPI[k].y); if (G.bitti || (g && G.gun !== g)) return;
  for (let i = 0; i < 90 && !(yakin && yakin.x === KAPI[k].x); i++) await ad(); if (!yakin || yakin.x !== KAPI[k].x) return;
  POL.sira = [...sira, ...POL.temel]; panelSay = 0; bas('e'); await ad(3); await cevap(); if (G.is) { await mesaiOyna(); await ad(3); await cevap(); }
}
async function bekleDk(dk, g) { while (!G.bitti && G.gun === g && G.dk < dk) { if (mesgulMu()) await cevap(); await ad(30); } }
async function cepYap(n, g) {
  const mes = k => Math.abs(k.x - oy.x) + Math.abs(k.y - oy.y) + (sokakY(k.y) !== sokakY(oy.y) ? 400 : 0);
  for (let j = 0; j < n && !G.bitti && G.gun === g && G.cep < EK.PICK_PER_DAY; j++) {
    let i = 0; for (; i < 3600 && !G.bitti; i++) { if (mesgulMu()) { dur(); await cevap(); } if (kurban) { dur(); bas('q'); await ad(3); await cevap(); break; } const k = halk.filter(k => k.durum === 'yuru' && !k.soyuldu).sort((a, b) => mes(a) - mes(b))[0]; if (!k) break; yonel(k.x, k.y); tus.kos = oy.nefes > 50; await ad(); } dur(); if (i >= 3600) break;
  }
}
async function komsuyaBak(s, g) {
  await bekleDk(Math.min(1240, G.yardimSaat + 4), g); const m = halk.find(k => k.durum === 'muhtac'); if (!m || G.bitti) return;
  POL.sira = [(i, a) => i.includes('v') ? (s.komsu && G.t - 2 > sabahCizgisi() - 4 ? 'v' : 'x') : undefined, ...POL.temel];
  for (let i = 0; i < 2400 && m.durum === 'muhtac' && !G.bitti; i++) { if (mesgulMu()) { dur(); await cevap(); continue; } if (yakin && yakin.kisi === m) { dur(); bas('e'); await ad(3); await cevap(); break; } yonel(m.x, m.y); await ad(); } dur();
}
/* her panelde geçerli temel kurallar: Vadeci, kira, uyku */
function temel(s) {
  return [
    (i, a) => i.includes('z') ? (s.taksit === 'kapis' && a('k') ? 'k' : s.taksit !== 'kacin' && a('o') && G.t - 24 > sabahCizgisi() + .5 ? 'o' : 'z') : undefined,
    (i, a) => i.includes('o') && i.includes('x') && i.length === 2 ? (s.kira !== 'kacin' && a('o') && G.t - enf(DENGE.RENT) > ((SADE ? G.gun === 7 : G.gun === ONERI_PERDE1.gun) ? (1440 - G.dk) / 60 + 1 : sabahCizgisi()) ? 'o' : 'x') : undefined,
    (i, a) => i.includes('h') && i.includes('y') ? 'y' : undefined,
  ];
}
async function gun(s) {
  const g = G.gun, ayni = () => !G.bitti && G.gun === g; let kumar = 0, kredi = 0, duel = 0;
  if (s.yemek !== false) await kapiIs('bakkal', [(i, a) => a('y') && G.t > 13 ? 'y' : a('v') ? 'v' : undefined, (i, a) => s.icecek && a('i') ? 'i' : undefined], g);
  if (s.sabahKredi && s.sabahKredi.includes(g)) await kapiIs('saatci', [(i, a) => a('b') && !kredi++ ? 'b' : undefined], g);
  await kapiIs('depo', [(i, a) => a('mesai') && G.t > 11 ? 'mesai' : a('yevmiye') ? 'yevmiye' : a('y') ? 'y' : undefined], g); if (!ayni()) return;
  if (s.cep) await cepYap(s.cep, g);
  if (s.kumar && G.t > 8 + sabahCizgisi()) await kapiIs('kahve', [(i, a) => a('k') && kumar++ < s.kumar && G.t > 9 + sabahCizgisi() ? 'k' : undefined], g);
  if (s.duel && G.t > s.duel + 16) await kapiIs('kahve', [(i, a) => a('b') && !duel++ ? 'b' : undefined, (i, a) => a(s.duel) ? s.duel : undefined], g);
  if (s.sandik && G.t - 2 > sabahCizgisi()) await kapiIs('muhtar', [(i, a) => a('s') ? 's' : undefined], g);
  if (s.bagis && s.bagis.includes(g) && G.t > 13) await kapiIs('muhtar', [(i, a) => a('B') ? 'B' : undefined], g);
  if (g === 5 && !G.taksit && s.taksit !== 'kacin' && s.taksit !== 'kapis' && G.t - 24 > sabahCizgisi() + .5) await kapiIs('saatci', [(i, a) => a('t') ? 't' : undefined], g);
  if (!ayni()) return; if (s.komsu !== undefined) await komsuyaBak(s, g); if (!ayni()) return;
  if (s.ek && G.t < sabahCizgisi() + (s.ek === 'hep' ? 99 : 2)) { await bekleDk(962, g); await kapiIs('depo', [(i, a) => a('ek') ? 'ek' : undefined], g); }
  if (s.kredi && ayni() && (s.kredi === 'acil' ? G.t < sabahCizgisi() : s.kredi.includes(g))) await kapiIs('saatci', [(i, a) => a('b') && !kredi++ ? 'b' : undefined], g);
  if (s.vurgun && g >= s.vurgun && ayni() && G.t > (s.vurgunEsik ?? 30)) { await bekleDk(1324, g); await kapiIs('depo9', [(i, a) => a('g') ? 'g' : undefined], g); }
  IZ.push(`${g}: ${saatYaz(G.dk)} kol ${G.t.toFixed(1)} çizgi ${sabahCizgisi().toFixed(1)}${G.calisti ? '' : ' İŞSİZ'}${G.yedi ? '' : ' AÇ'}`);
  let n = 0; while (ayni() && n++ < 30) {
    await bekleDk(1022, g); let cik = false; const borcAl = () => s.kredi === 'acil' && G.borclar.length < DENGE.LOAN_MAX;
    if (borcAl() && G.t < sabahCizgisi()) await kapiIs('saatci', [(i, a) => a('b') && !kredi++ ? 'b' : undefined], g); kredi = 0;
    await kapiIs('ev', [(i, a) => i.includes('kalk') ? (borcAl() ? (cik = true, 'kalk') : 'yat') : undefined, (i, a) => cik ? 'x' : a('u') ? 'u' : undefined], g);
  }
}
async function tembelGun() {
  const g = G.gun; let n = 0;
  while (!G.bitti && G.gun === g && n++ < 60) { if (mesgulMu()) { await cevap(); if (G.is) { await mesaiOyna(); await ad(3); await cevap(); } continue; } const h = hedef(), k = h.yer && Object.keys(KAPI).find(k => KAPI[k] === h.yer); tekrar = {}; await kapiIs(k || 'ev', []); if (!k) await ad(240); }
}
async function rastgeleGun() {
  const g = G.gun; let n = 0; const ks = Object.keys(KAPI).filter(k => noktalar.some(n => n.x === KAPI[k].x));
  while (!G.bitti && G.gun === g && n++ < 80) { if (G.dk > 1320 && R() < .6) { await kapiIs('ev', []); continue; } if (R() < .15) { await cepYap(1, g); continue; } await kapiIs(ks[R() * ks.length | 0], []); for (const k of ['l', 'r', 'u', 'd', 'kos']) tus[k] = R() < .3; await ad(R() * 500 | 0); dur(); if (R() < .3) bas(R() < .5 ? 'e' : 'q'); }
}
function ozet(g, h) {
  const kredi = g.borclar.reduce((a, b) => a + b.m, 0), kiraB = g.kiraKacan * DENGE.RENT * g.fiyat, net = g.t - kredi - g.veresiye - kiraB - Math.max(0, g.baba - 72);
  return { sag: !g.neden && g.bitti && g.gun >= 7, gun: g.gun, saat: +(g.dk / 60).toFixed(1), neden: g.neden ? g.neden[0] : null, t: +g.t.toFixed(1), net: +net.toFixed(1), zirve: +g.rekor.toFixed(1), baba: +g.baba.toFixed(1), kira: g.kiraKacan, taksit: g.baba <= 72.01, itb: g.itibar, kaz: +g.ist.kaz.toFixed(0), cal: +g.ist.calinan.toFixed(0), kumar: g.ist.kumarNet, duel: [g.ist.kazK, g.ist.kayK], paket: g.ist.paket, imece: +(g.ist.imece || 0).toFixed(0), harf: !g.neden && typeof haftaNotu === 'function' ? haftaNotu().harf : null, adim: adimSay, hata: h, iz: IZ };
}
async function hafta(s, tohum) {
  window.__tohum(tohum); adimSay = 0; IZ = []; elle = true; Ses.basla = () => { }; HATA = s.hata ?? 1.3; tekrar = {};
  POL = { duel: s.duelAcc ?? .7, cb: s.cb || [.25, .6], sira: [], temel: temel(s), mod: s.mod };
  void oyunuAc(); await ad(3); POL.sira = POL.temel; await cevap(); let h = null;
  try { while (!G.bitti) { if (s.mod === 'tembel') await tembelGun(); else if (s.mod === 'rastgele') await rastgeleGun(); else await gun(s); } } catch (e) { h = String(e.message || e); }
  const g = G; dur(); try { for (let i = 0; i < 400 && mod !== 'son'; i++) await ad(); } catch (e) { h = h || String(e.message || e); }
  return ozet(g, h);
}
