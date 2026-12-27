'use strict';

// Oyun ekranındaki yardımcılar: küçük harita ve tuş şeridi. Yalnız okur, hiçbir sayıya dokunmaz.
const ONERI_EKRAN = {gen:260, yuk:60};
const Ekran = (() => {
  if (SADE) return;
  const a = ONERI_EKRAN;
  // [harf, renk, haritadaki ad]. Kapılar KAPI ve EB_YER içindeki yerlerinden okunur.
  const isaret = {
    ev:['E','#c6a4ff','Ev'], bakkal:['B','#ffc25a','Bakkal'], saatci:['S','#6dff7a','Saatçi'], kahve:['K','#ff7ac0','Kahvehane'],
    depo:['D','#5ad7ff','Kargo deposu'], muhtar:['M','#ff9d7a','Muhtar'], kopru:['Ü','#7ef0ff','Mühlet Köprüsü'], depo9:['9','#ff6a6a','Depo 9'],
    gece:['G','#ff5e9b','Gece kapısı'], mektup:['P','#e9d8a6','Posta kutusu'],
    banka:['B','#ffc25a','Vakit Bankası'], kafe:['K','#ff7ac0','Kafe Sonsuz'], muzayede:['Z','#c6a4ff','Müzayede'], teras:['Ç','#7ef0ff','Çatı'],
    matbaa:['İ','#6dff7a','İnce Baskı'], ruhsat:['S','#ff9d7a','Sicil Dairesi'], turnike:['N','#e9d8a6','Kule nöbeti'], durak:['O','#ff8a9a','Dakkabüs durağı']
  };
  const eylem = {
    'Bakkal Nuri':'Bakkala gir', 'Saatçi Kadir':'Saatçiye gir', 'Kahvehane':'Kahveye gir', 'Kargo deposu':'Depoya gir',
    'Muhtar Şükrü':'Muhtara gir', 'Mühlet Köprüsü':'Köprü gişesi', 'Hatice Teyze':'Hatice Teyze’yle konuş',
    'Depo 9, arka kapı':'Depo 9’u yokla', 'Posta kutusu':'Postaya bak'
  };
  const ad = n => eylem[n.ad] || n.ad;
  // Tuşun üstünde yazdığı gibi: Shift Türkçe büyütülünce SHİFT oluyor.
  const tusAdi = k => { const s = Ayar.ad(Ayar.deger.tuslar[k]); return /Shift/.test(s) ? 'SHIFT' : s.toLocaleUpperCase('tr'); };
  const kx = x => Math.round(4 + x * (a.gen - 8) / MAP.w);
  // Kapı harfleri okunsun diye sokaklar ince, binaların bandı kalın çizilir.
  const ky = y => Math.round(G.ebediye ? 18 + clamp((y - 144) / 92, 0, 1) * 24 :
    y <= MAP.b1 ? 18 + clamp((y - MAP.t1) / (MAP.b1 - MAP.t1), 0, 1) * 11 : y <= MAP.t2 ? 29 + (y - MAP.b1) / (MAP.t2 - MAP.b1) * 16 : 45 + clamp((y - MAP.t2) / (MAP.b2 - MAP.t2), 0, 1) * 11);

  $('hud').insertAdjacentHTML('beforeend', `
    <button type="button" id="mini" hidden aria-label="Haritayı aç"><canvas width="${a.gen}" height="${a.yuk}" aria-hidden="true"></canvas><span id="miniAd"></span></button>
    <button type="button" id="kolAc" hidden aria-label="Kol saatini aç"><span></span></button>
    <div id="serit" hidden></div>`);
  const kutu = $('mini'), tuval = kutu.firstElementChild, c = tuval.getContext('2d'), serit = $('serit');
  const zemin = document.createElement('canvas');
  let zeminAdi = '', sonCizim = -1, sonSerit = '', sonOlcum = -1, sonEk = 0;
  const sayfaAc = (b, s) => { b.blur(); if (mod === 'oyun' && !durak && !Tanit.acik && !Panel.acik) Dakka.ac(s); };
  kutu.onclick = () => sayfaAc(kutu, 'atlas');
  $('kolAc').onclick = () => sayfaAc($('kolAc'), 'kol');

  function zeminCiz(eb) {
    zemin.width = a.gen; zemin.height = a.yuk;
    const g = zemin.getContext('2d'), p = (x, y, w, h, r) => { g.fillStyle = r; g.fillRect(x, y, w, h); };
    p(0, 0, a.gen, a.yuk, eb ? '#123049' : '#120c2e');
    if (eb) { p(0, 17, a.gen, 27, '#3d6f86'); p(0, 17, a.gen, 1, '#bfe9dc'); p(0, 43, a.gen, 1, '#bfe9dc'); return; }
    for (const [l, r] of BLOK) {
      p(kx(l), 2, kx(r) - kx(l), 15, '#3a2f63'); p(kx(l), 30, kx(r) - kx(l), 14, '#3a2f63');
      for (let x = kx(l) + 4; x < kx(r) - 3; x += 7) p(x, 36, 3, 3, x % 3 ? '#5b4b8f' : '#ffbf67');
    }
    for (const y of [17, 44]) { p(0, y, a.gen, 13, '#6a6192'); p(0, y + 3, a.gen, 7, '#8b82b4'); }
    for (const [l, r] of GECIT) p(kx(l), 28, kx(r) - kx(l), 18, '#8b82b4');
  }
  function hedefler() {
    if (G.is) {
      const s = G.is.elde.map(k => [KAPI[k], '#19e3ff']);
      if (G.is.elde.length < 3 && G.is.kalan.length) s.push([KAPI.depo, '#ffb000']);
      return s;
    }
    const y = hedef().yer;
    return y ? [[y, '#ffb000']] : [];
  }
  function yerAdi(k) {
    if (k.durum) return k.ad;
    if (G.semt) { const l = Semt.isaret(G.semt), id = Object.keys(l).find(i => { const y = Semt.yer(G.semt, i); return y.x === k.x && y.y === k.y; }); return id ? l[id][2] : k.ad || 'Kalabalık'; }
    const yerler = G.ebediye ? EB_YER : KAPI;
    const id = Object.keys(isaret).find(i => yerler[i] && yerler[i].x === k.x && yerler[i].y === k.y);
    return id ? isaret[id][2] : k.ad || '';
  }
  function ciz() {
    const eb = !!G.ebediye, isim = eb ? 'eb' : G.semt || 'ak';
    if (isim !== zeminAdi) { zeminAdi = isim; zeminCiz(eb); }
    c.drawImage(zemin, 0, 0);
    const yan = azHareket || T % .9 < .58, p = (x, y, w, h, r) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
    const semt = G.semt, yerler = eb ? EB_YER : semt ? {...Semt.dunyasi(semt).yer, durak:Semt.yer(semt, 'durak')} : Semt.durakVar() ? {...KAPI, durak:Semt.durakAkrep} : KAPI, isaretler = semt ? Semt.isaret(semt) : isaret;
    const h = hedefler(), hedefMi = k => h.find(n => n[0].x === k.x && n[0].y === k.y);
    for (const [id, [harf, renk]] of Object.entries(isaretler)) {
      const k = yerler[id];
      if (!k || id === 'gece' && G.gun < ONERI_ARKA.acilis || id === 'mektup') continue;
      const x = clamp(kx(k.x), 8, a.gen - 9), y = eb ? k.y < 180 ? 1 : 44 : k.y < 200 ? 1 : 29, hd = hedefMi(k);
      p(x - 8, y - 1, 17, 17, hd && yan ? hd[1] : '#0a0718'); p(x - 7, y, 15, 15, hd && yan ? '#fff8da' : renk); ptext(c, harf, x + 1 - (ptextW(harf, 2) >> 1), y + 3, '#140d2c', 2);
    }
    for (const [k, renk] of h) if (yan && !Object.keys(isaretler).some(i => yerler[i] === k && i !== 'mektup')) { const x = clamp(kx(k.x), 6, a.gen - 7), y = k.y < 200 ? 9 : 37; p(x - 5, y - 5, 11, 11, '#0a0718'); p(x - 4, y - 4, 9, 9, renk); }
    for (const k of halk) if (k.durum === 'muhtac' || k.sp === 'vadeci') { const x = kx(k.x), y = ky(k.y); p(x - 3, y - 3, 7, 7, '#0a0718'); p(x - 2, y - 2, 5, 5, k.sp === 'vadeci' ? '#ff2e88' : '#ff5a5a'); }
    const x = clamp(kx(oy.x), 5, a.gen - 6), y = clamp(ky(oy.y), 5, a.yuk - 6);
    p(x - 5, y - 5, 11, 11, '#0a0718'); p(x - 4, y - 4, 9, 9, '#ffffff'); p(x - 2, y - 2, 5, 5, '#1fae0c');
    const k = h.length ? h.reduce((e, n) => Math.hypot(n[0].x - oy.x, n[0].y - oy.y) < Math.hypot(e[0].x - oy.x, e[0].y - oy.y) ? n : e)[0] : null;
    const s = k ? '▸ ' + (G.is && k !== KAPI.depo ? 'Teslim: ' + (Object.keys(KAPI).find(i => KAPI[i] === k) === 'otel' ? 'Otel' : 'No. ' + Object.keys(KAPI).find(i => KAPI[i] === k).slice(2)) : G.is ? 'Depo: paket al' : yerAdi(k)) : 'Harita';
    if ($('miniAd').textContent !== s) $('miniAd').textContent = s;
  }

  // Tuşlar duruma göre değişir. O an basılabilecek olan parlar.
  function tuslar() {
    const ad2 = tusAdi, yon = ['u', 'l', 'd', 'r'].map(ad2).join('');
    if (Duel.acik) return [[ad2('e'), 'Kare ortaya gelince bas', 1]];
    if (Cubuk.acik) return [[ad2('e'), 'Çizgi yeşildeyken bas', 1]];
    if (Meslek.acik) return [[ad2('e'), Meslek.simdi.ipucu, 1]];
    if (sahne && !Panel.acik) return [];
    const s = [[yon, 'Yürü'], [ad2('kos'), Ayar.deger.kos ? 'Yavaşla' : 'Koş', G.is ? 1 : 0]];
    if (G.is) return [...s, ['ESC', 'Durdur', 0, 'dur']];
    s.push([ad2('e'), yakin ? ad(yakin) : 'Kapıya, kişiye yaklaş', yakin ? 1 : 0]);
    if (kurban) s.push([ad2('q'), 'Cebini yokla', 1]);
    s.push(['P', 'Telefon', 0, 'ana']);
    if (Dakka.kolTusu()) s.push(['K', 'Saat', 0, 'kol']);
    s.push(['M', 'Harita', 0, 'atlas']);
    return s;
  }
  const yazi2 = (e, s) => { if (e.textContent !== s) e.textContent = s; };
  function panelTuslari() {
    const e = $('pTus'), acik = Panel.acik && Panel.bitti && !document.body.classList.contains('dokunmatik') && Panel.sc.length > 0;
    if (e.hidden === acik) e.hidden = !acik;
    if (!acik) return;
    const t = Ayar.deger.tuslar, s = Panel.sc.length > 1 ? `${Ayar.ad(t.u)} ve ${Ayar.ad(t.d)} seçer · ${Ayar.ad(t.e)} onaylar · 1-${Math.min(9, Panel.sc.length)} doğrudan` : `${Ayar.ad(t.e)} devam eder`;
    if (e.textContent !== s) e.textContent = s;
  }
  function guncelle() {
    const dok = document.body.classList.contains('dokunmatik'), serbestce = !durak && !G.kule && !Duel.acik && !Cubuk.acik && !Meslek.acik && !Panel.acik && (sahne === null || !!G.is);
    const hAcik = serbestce && !!Ayar.deger.harita;
    if (kutu.hidden === hAcik) kutu.hidden = !hAcik;
    document.body.classList.toggle('miniAcik', hAcik);
    document.body.classList.toggle('tezgahta', Meslek.acik || sahne === 'yol');
    document.body.classList.toggle('yolculuk', sahne === 'yol');
    document.body.classList.toggle('yetiskinMekani', !!(G.semt && Panel.acik && Panel.kim?.ad?.endsWith('(18+)')));
    if (hAcik && (T - sonCizim > .1 || T < sonCizim)) { sonCizim = T; ciz(); }
    const sAcik = !dok && !durak && !Panel.acik && Ayar.deger.serit;
    const liste = sAcik ? tuslar() : [], imza = JSON.stringify(liste);
    if (serit.hidden === liste.length > 0) serit.hidden = !liste.length;
    document.body.classList.toggle('seritAcik', liste.length > 0);
    if (imza !== sonSerit) {
      sonSerit = imza;
      serit.replaceChildren(...liste.map(([k, s, on, is]) => {
        const e = document.createElement(is ? 'button' : 'span'), b = document.createElement('kbd');
        if (is) { e.type = 'button'; e.onclick = () => { if (is !== 'dur') return sayfaAc(e, is); e.blur(); duraklat(); }; }
        b.textContent = k; e.append(b, ' ' + s); if (on) e.className = 'on';
        return e;
      }));
      document.body.style.setProperty('--seritY', serit.offsetHeight + 'px'); // Dar pencerede iki sıra olur.
    }
    const kAcik = !durak && !Panel.acik && !Duel.acik && !Cubuk.acik && !Olum.acik;
    if ($('kolAc').hidden === kAcik) $('kolAc').hidden = !kAcik;
    yazi2($('kolAc').firstElementChild, !dok && Dakka.kolTusu() ? 'K · Ömrün' : 'Ömrün');
    // Dokunmatikte E düğmesi ne yapacağını kendisi söyler.
    const s = dok && Meslek.acik ? Meslek.simdi.dugme : dok && serbest() && !G.is && yakin ? ad(yakin) : 'E';
    if ($('bE').textContent !== s) { $('bE').textContent = s; $('bE').classList.toggle('sozlu', s !== 'E'); }
    // E genişleyince telefon düğmesi yana çekilir.
    if (dok && T !== sonOlcum) { sonOlcum = T; const w = $('bE').offsetWidth, ek = w ? Math.max(0, w - (innerWidth <= 600 && kurban ? 58 : 74)) : 0; if (ek !== sonEk) { sonEk = ek; document.body.style.setProperty('--eEk', ek + 'px'); } }
    if ($('bE').disabled) $('bE').disabled = false;
    panelTuslari();
  }
  // Telefonda ilk dokunuş (yaş kapısı ya da Başla) yeter: oyuncu klavye tuşlarını hiç görmez.
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') document.body.classList.add('dokunmatik'); }, true);
  $('durB').querySelector('.uz').innerHTML = '<kbd>Esc</kbd> Duraklat';
  $('pSec').insertAdjacentHTML('afterend', '<p id="pTus" hidden></p>');
  return {guncelle, ad, tusAdi};
})();
