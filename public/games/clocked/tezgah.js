'use strict';

/* Tezgâh: Rakkas Çarşısı'nın günlük işi. Tuşu basılı tutunca fiyat yükselir. Her müşterinin
   gizli bir sınırı var; yüzü sınırdan önce değişir. Bırakınca satış olur, geçersen gider.
   Ücret, açlık, gecikme ve borç kesintisi depodaki tam mesaiyle aynı deftere yazılır. */
const ONERI_TEZGAH = {
  musteri:8, dk:75, // Sekiz müşteri, on saat.
  // Sınırın bu payı yakalanırsa depodaki ortalama koşuyla (altı paket) aynı ücret çıkar.
  orta:.72, tam:.95, kilit:.18, sure:7, bekle:.7,
  tur:{ // [ipucu, sınır alt-üst, dolma hızı, yüzünün değiştiği pay]
    acele:['SAATİNE BAKIP DURUYOR', .45,.68, .42, .74], turist:['ETİKETE HİÇ BAKMADI', .78,1, .36, .86],
    pinti:['CEBİNİ ELİYLE TUTUYOR', .36,.56, .30, .72], gelin:['KUMAŞI ELİNDEN BIRAKMIYOR', .74,.96, .34, .84],
    esnaf:['ASTARINI ÇEVİRİP BAKTI', .55,.72, .40, .88], dalgin:['AKLI BAŞKA YERDE', .60,.92, .30, .80],
    blof:['DUDAK BÜKÜYOR', .70,.95, .38, .60], memur:['FİYATI DEFTERE YAZIYOR', .50,.78, .33, .80]
  }
};
const Tezgah = SADE ? undefined : Meslek.ekle((() => {
  const a = ONERI_TEZGAH, turler = Object.keys(a.tur);
  let o = null, parmak = false;
  const basili = () => !!tus.e || parmak;
  const puan = m => m.sonuc === 'kacti' ? 0 : m.fiyat / m.sinir;
  const oran = l => l.reduce((n, m) => n + puan(m), 0) / a.musteri;
  // Sekiz müşterinin ortalama payı depodaki performansa çevrilir. Orta oyuncu 1, usta en çok 1,5.
  const performans = s => clamp(s <= a.orta ? lerp(DENGE.PERF_MIN, 1, s / a.orta) : lerp(1, DENGE.PERF_MAX, (s - a.orta) / (a.tam - a.orta)), DENGE.PERF_MIN, DENGE.PERF_MAX);
  function musteri(i) {
    const id = o.sira[i % o.sira.length], [ipucu, x, y, hiz, isaret] = a.tur[id];
    let kim; do kim = Semt.kisi(ri(0, 23)); while (id === 'gelin' && !kim.k && R() < .9);
    return {id, ipucu, sinir:rnd(x, y), hiz, isaret, fiyat:0, basladi:false, mandal:false, tutma:0, t:0, sonuc:null, sh:kim.sh};
  }
  function yeni() { o.m = musteri(o.liste.length); o.liste.push(o.m); }
  function bitir(sonuc) {
    const m = o.m; if (m.sonuc) return;
    m.sonuc = sonuc; m.bek = 1.35; m.mandal = false;
    const p = puan(m), s = {kacti:'KAÇTI', ucuz:'UCUZA GİTTİ', iyi:'SATTIN', tam:'TAM YERİNDE'};
    m.yazi = s[sonuc === 'kacti' ? 'kacti' : p < .6 ? 'ucuz' : p < .9 ? 'iyi' : 'tam']; Ses.vur(p >= .6); if (!p) sarsinti = 2;
    o.hedef = o.bas + a.dk * o.liste.length; G.hiz = Math.max(1, (o.hedef - G.dk) / 1.2); // Pazarlıkta geçen süre de on saatin içinde.
  }
  function adimAt(dt) {
    if (!o) return;
    const m = o.m, z = Gelisim.el(Ayar.zaman(dt));
    if (m.sonuc) {
      if (G.dk >= o.hedef) G.hiz = 1;
      if ((m.bek -= dt) > 0 || G.dk < o.hedef) return;
      G.hiz = 1; if (o.liste.length >= a.musteri) { const c = o.coz, l = o.liste; o = null; return c(l); }
      return yeni();
    }
    m.t += z; if (m.t < a.bekle) return;
    if (basili() || m.mandal) {
      m.basladi = true; m.tutma += basili() ? dt : 0; const once = m.fiyat; m.fiyat = Math.min(1.15, m.fiyat + z * m.hiz);
      if ((once * 14 | 0) !== (m.fiyat * 14 | 0)) Ses.ton(260 + m.fiyat * 520, .04, .035);
      if (m.fiyat > m.sinir) bitir('kacti');
    } else if (m.basladi) m.tutma < a.kilit && !m.birakti ? (m.mandal = m.birakti = true) : bitir('satti');
    else if (m.t > a.sure) bitir('kacti');
  }
  // Kısa dokunuş fiyatı kendi kendine yükseltir, ikinci basış durdurur. Uzun süre basamayan da oynar.
  function bas() { if (o && !o.m.sonuc && o.m.mandal) { o.m.mandal = false; o.m.tutma = 1; bitir('satti'); } }
  function ciz(c) {
    if (!o) return;
    const m = o.m, w = Math.min(228, VW - 16), h = 104, x = (VW - w) >> 1, y = Math.max(30, VH * .2 | 0), p = (X, Y, W, H, r) => { c.fillStyle = r; c.fillRect(x + X | 0, y + Y | 0, W | 0, H | 0); };
    const gergin = !m.sonuc && m.fiyat > m.sinir * m.isaret, k = gergin ? clamp((m.fiyat / m.sinir - m.isaret) / (1 - m.isaret), 0, 1) : 0, tit = azHareket ? 0 : Math.round(Math.sin(T * 40) * k * 1.6);
    p(-2, -2, w + 4, h + 4, '#0a0718'); p(0, 0, w, h, '#1b1226'); p(0, 0, w, 2, NEON.a); p(0, h - 2, w, 2, NEON.a);
    p(6, 18, 54, 62, '#2f1f38'); p(6, 18, 54, 62, gergin ? `rgba(255,60,70,${.15 + k * .35})` : 'rgba(0,0,0,0)');
    c.save(); c.beginPath(); c.rect(x + 6, y + 18, 54, 62); c.clip(); c.imageSmoothingEnabled = false; const git = m.sonuc === 'kacti' ? (1.35 - m.bek) * 60 : 0; c.drawImage(m.sh, 0, 0, CW, 19, x + 3 + tit + git, y + 22, 60, 57); c.restore();
    p(4, 78, 58, 8, '#8a6446'); p(4, 78, 58, 2, '#c09068');
    if (gergin) { ptext(c, '!', x + 50, y + 22, NEON.r, 2); }
    const yaz = (s, X, Y, r, b = 1) => ptext(c, s, x + X | 0, y + Y | 0, r, b);
    yaz('MÜŞTERİ ' + o.liste.length + '/' + a.musteri, 6, 7, '#c9b8ff'); const kasa = o.liste.filter(q => q.sonuc && q.sonuc !== 'kacti').length; yaz('SATIŞ ' + kasa, w - 6 - ptextW('SATIŞ ' + kasa), 7, NEON.g);
    const l = ['']; for (const s of m.ipucu.split(' ')) ptextW(l[l.length - 1] + ' ' + s) > w - 74 ? l.push(s) : l[l.length - 1] = (l[l.length - 1] + ' ' + s).trim(); l.forEach((s, i) => yaz(s, 68, 20 + i * 8, '#ffe0b0'));
    const f = Math.round(m.fiyat * 120) + ' DK'; yaz(f, 68, 42, m.sonuc === 'kacti' ? NEON.r : m.sonuc ? NEON.g : '#fff8da', 3);
    const bw = w - 74; p(67, 64, bw + 2, 10, '#0a0718'); p(68, 65, bw, 8, '#3a2a44'); p(68, 65, bw * Math.min(1, m.fiyat), 8, gergin ? NEON.r : NEON.a); for (let i = 1; i < 10; i++) p(68 + bw * i / 10, 65, 1, 8, 'rgba(10,7,24,.5)');
    if (m.sonuc) p(67 + bw * Math.min(1, m.sinir), 62, 2, 14, '#fff');
    const alt = m.sonuc ? m.yazi : m.mandal ? 'BASINCA DURUR' : m.basladi ? 'BIRAKINCA SATAR' : m.t < a.bekle ? 'BAKIYOR' : (dok() ? 'E' : Ayar.etiket('e')).toLocaleUpperCase('tr') + ' BASILI TUT';
    ptext(c, alt, (VW - ptextW(alt)) >> 1, y + 91, m.sonuc === 'kacti' ? NEON.r : m.sonuc ? NEON.g : '#e8e4ff');
  }
  const dok = () => document.body.classList.contains('dokunmatik');
  addEventListener('pointerdown', e => { if (o && !durak && (e.target === hi || e.target === document.body)) { parmak = true; bas(); } });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { parmak = false; });

  const anlat = () => 'Müşteriye bak, sonra tuşa basılı tut. Fiyat yürür. Yüzü kızarınca bırak. Bir nefes geç kalırsan kapı çalar, o çıkarken.';
  async function mesai() {
    const g = G, t = Semt.durum().tezgah, gec = G.dk > 540, crp = Gelisim.carpan(isCarpan());
    if (!t.kez) { Panel.tur++; await de2('riza', anlat(), 'Anladım'); }
    Panel.kapat(); if (G !== g || G.bitti) return;
    // Tezgâhı yarıda bırakıp sayfayı yenileyen o günün işini kaybeder.
    G.calisti = true; G.yediIs = true; t.acik = G.gun; kaydet();
    const sira = turler.slice().sort(() => R() - .5);
    const l = await new Promise(coz => { o = {coz, sira, liste:[], hedef:0, bas:G.dk}; yeni(); });
    if (G !== g || G.bitti) return;
    delete t.acik; t.kez++; const s = oran(l), n = l.filter(m => m.sonuc !== 'kacti').length; t.puan = Math.round(s * 100);
    const para = (DENGE.WAGE_BASE * (gec ? 1 - EK.LATE_PEN : 1) + DENGE.WAGE_BONUS * Gelisim.perf(performans(s))) * crp, ks = [];
    al(para, VW / 2, VH * .4); const once = G.ist.kaz; Takvim.zamOde(ks); const terfi = Gelisim.vardiya('tezgah', ks); kesintiYap(para + G.ist.kaz - once, ks);
    if (crp < 1) ks.push('açlık ya da yorgunluk kesildi'); if (gec) ks.push('geç kaldığın kesildi');
    kaydet(); const m = ICERIK.rakkas.meslek, soz = terfi || (s >= a.orta ? m.iyi : m.kotu)[t.kez % 3];
    await de2('riza', `${n}/${a.musteri} satış. ${soz} Al: ${fmt(para)}.${ks.length ? ' (' + ks.join(', ') + '.)' : ''}`, 'Eyvallah'); Panel.kapat();
  }
  // Akşam bulaşığı: üç durulama. Depodaki ek işle aynı saat, aynı ücret, aynı yorgunluk.
  async function bulasik() {
    const g = G, crp = Gelisim.carpan(isCarpan()), bas2 = G.dk; Panel.kapat(); G.ek = true; kaydet(); let n = 0;
    for (let i = 0; i < 3; i++) {
      const r = await Cubuk.oyna(['TENCERE', 'TEPSİ', 'ÜÇ YÜZ KAŞIK'][i], 1.05 + i * .2); if (G !== g || G.bitti) return; n += r === 'tam' ? 1 : r === 'iyi' ? .8 : .3;
      const h = bas2 + Semt_ek * (i + 1) / 3; G.hiz = Math.max(1, (h - G.dk) / .9); while (G === g && !G.bitti && G.dk < h) await bekle(.05); if (G !== g || G.bitti) return; G.hiz = 1;
    }
    G.yorgunYarin = true; Gelisim.xp('el'); const para = DENGE.EXTRA_PAY * (.4 + .6 * n / 3) * crp, ks = []; al(para, VW / 2, VH * .4); kaydet();
    return (n > 2.3 ? 'Kaşıkta kendimi gördüm. Yaşlanmışım.' : n > 1.4 ? 'Kaşıkların yarısı parlıyor. Öbür yarısı da niyetli.' : 'Bunları sen yıkamadın, üzdün.') + ` Al: ${fmt(para)}.${ks.length ? ' (' + ks.join(', ') + '.)' : ''}`;
  }
  const Semt_ek = ONERI_SEMT.bulasik;
  function kapat() { o = null; parmak = false; }
  function yuklendi() { const t = G.semtler?.tezgah; if (t?.acik) { const b = t.acik === G.gun; delete t.acik; if (b) bildir('Tezgâhı yarıda bıraktın. Rıza bugünü yazmadı.', 'kotu'); } }
  return {ipucu:'Basılı tut, yüzü kızarınca bırak', dugme:'Basılı tut', olum:'Tezgâhın arkasında', hedef:() => 'Tezgâhtasın · müşteri ' + o.liste.length + '/' + a.musteri,
    get acik() { return !!o; }, get durumu() { return o; }, adim:adimAt, bas, ciz, mesai, bulasik, anlat, kapat, yuklendi, performans};
})());
