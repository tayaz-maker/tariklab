'use strict';

// Tek kaynak, yazıcının az önce bastığı satırlar. Kayıt alanına bakma.
if (!SADE) (() => {
  const alt = $('sonAlt');
  alt.classList.add('fisAracli');
  alt.insertAdjacentHTML('beforeend', `
    <button type="button" class="dugme" id="resimKaydet">Resim olarak kaydet</button>
    <button type="button" class="dugme" id="metinKopyala" aria-live="polite">Metni kopyala</button>`);
  document.body.insertAdjacentHTML('beforeend', `
    <dialog id="fisPencere" aria-labelledby="fisBaslik" aria-describedby="fisBilgi">
      <header><h2 id="fisBaslik"></h2><button type="button" id="fisKapat" autofocus>Kapat</button></header>
      <p id="fisBilgi"></p>
      <div id="fisRulo" tabindex="0"><img id="fisResim" alt="Dekontun PNG önizlemesi"></div>
      <textarea id="fisMetin" aria-label="Dekont metni" readonly></textarea>
    </dialog>`);

  const pencere = $('fisPencere'), metin = $('fisMetin'), resim = $('fisResim');
  const kopyala = $('metinKopyala');
  let geri;
  function oku() {
    return [...$('kagit').children].map(e => ({
      tur:e.classList[0], renk:e.lastElementChild?.className || e.classList[1],
      ad:e.firstElementChild?.textContent ?? e.textContent,
      deger:e.lastElementChild?.textContent ?? ''
    }));
  }
  function onizle(gorsel, bilgi) {
    $('fisBaslik').textContent = gorsel ? 'Dekont resmi' : 'Dekont metni';
    $('fisBilgi').textContent = bilgi;
    $('fisRulo').hidden = !gorsel;
    metin.hidden = gorsel;
    pencere.showModal();
    $('fisRulo').scrollTop = 0;
    if (!gorsel) { metin.focus(); metin.select(); metin.scrollTop = 0; }
  }
  $('fisKapat').onclick = () => pencere.close();
  pencere.onclose = () => { resim.removeAttribute('src'); metin.value = ''; };
  pencere.addEventListener('keydown', e => e.stopPropagation());

  kopyala.onclick = async () => {
    const son = $('kagit').lastChild;
    const yazi = oku().map(s => s.tur==='satir' ? s.ad+'  '+s.deger : s.ad).join('\n');
    try {
      await navigator.clipboard.writeText(yazi);
      kopyala.textContent = 'Kopyalandı';
      clearTimeout(geri);
      geri = setTimeout(() => { kopyala.textContent = 'Metni kopyala'; }, 1800);
    } catch {
      if ($('son').hidden || son!==$('kagit').lastChild || pencere.open) return;
      metin.value = yazi;
      onizle(false, 'Pano kapalı. Seçili metni elle kopyalayabilirsin.');
    }
  };

  // Uzun adlar ve boşluksuz sözcükler de kendi sütununda kalsın.
  function bol(c, yazi, en) {
    const satirlar = [];
    let satir = '';
    for (const kelime of yazi.split(/\s+/)) {
      const yeni = satir ? satir+' '+kelime : kelime;
      if (c.measureText(yeni).width <= en) { satir = yeni; continue; }
      if (satir) satirlar.push(satir);
      satir = '';
      for (const harf of kelime) {
        if (satir && c.measureText(satir+harf).width > en) {
          satirlar.push(satir); satir = '';
        }
        satir += harf;
      }
    }
    satirlar.push(satir);
    return satirlar;
  }

  function png(satirlar) {
    const tuv = document.createElement('canvas'), c = tuv.getContext('2d');
    const en = 1080, sol = 94, ic = en-2*sol, sag = en-sol;
    const murekkep = '#221832', yesil = '#046438', kirmizi = '#a21b36';
    const renkler = {iyi:yesil,kotu:kirmizi,vA:yesil,vB:'#88460a',vC:kirmizi};
    const cizimler = [];
    let y = 174;
    for (const s of satirlar) {
      if (s.tur==='cizgi') { cizimler.push({y:y+19}); y += 44; continue; }
      const cift = s.tur==='satir';
      const boy = {'s-h':80,'s-k':46,'s-m':57,'s-v':64}[s.tur] || 51;
      const font = boy+'px '+(['s-h','s-v'].includes(s.tur) ? 'Jersey, VT' : 'VT')+', monospace';
      const renk = {'s-k':'#5a5168','s-n':kirmizi,'s-m':'#4a275b'}[s.tur] || murekkep;
      if (s.tur==='s-m' || s.tur==='s-n') y += 16;
      c.font = font;
      const a = cift ? Math.min(ic*.51, Math.ceil(c.measureText(s.ad).width)) : ic;
      const ad = bol(c,s.ad,a), deger = cift ? bol(c,s.deger,ic-a-32) : [];
      const adim = boy + 4;
      for (let i=0; i<Math.max(ad.length,deger.length); i++,y+=adim) {
        cizimler.push({y:y+Math.round(adim/2),font,ad:ad[i],deger:deger[i],cift,renk,
          vurgu:renkler[s.renk] || (cift ? murekkep : renk)});
      }
      if (cift) y += 4;
    }
    tuv.width = en;
    tuv.height = Math.max(1440, y+132);
    zemin(c, en, tuv.height);
    c.textBaseline = 'middle';
    for (const r of cizimler) {
      if (!r.font) {
        c.fillStyle = '#8e807a';
        for (let x=sol; x<sag-16; x+=28) c.fillRect(x,r.y,18,4);
        continue;
      }
      c.font = r.font;
      c.fillStyle = r.cift ? r.renk : r.vurgu;
      c.textAlign = r.cift ? 'left' : 'center';
      if (r.ad) c.fillText(r.ad,r.cift ? sol : en/2,r.y);
      if (r.deger) {
        c.fillStyle = r.vurgu;
        c.textAlign = 'right';
        c.fillText(r.deger,sag,r.y);
      }
    }
    return tuv.toDataURL('image/png');
  }

  function zemin(c, en, boy) {
    const kutu = (renk,x,y,w,h) => { c.fillStyle = renk; c.fillRect(x,y,w,h); };
    const gece = '#100c28', cam = '#33effc', pembe = '#ff3689';
    kutu(gece,0,0,en,boy);
    for (let y=0; y<boy; y+=12) kutu('#1e163d',0,y,en,4);
    for (let y=32; y<boy-32; y+=112) {
      kutu(cam,20,y,8,49);
      kutu(pembe,en-28,y,8,49);
    }
    // Yazıcının ağzı, tırtıklı alt kenar ve lifler. Oyun zarını kullanma.
    kutu('#3b2862',38,96,en-76,65);
    kutu('#04031a',46,114,en-92,29);
    const kagit = '#f1ead5';
    kutu(kagit,60,128,en-120,boy-204);
    for (let x=60; x<en-60; x+=40) {
      for (let i=0; i<4; i++) kutu(kagit,x+i*5,boy-76+i*5,40-i*10,5);
    }
    kutu('#e0d5be',60,128,en-120,14);
    for (let y=144; y<boy-78; y+=8) kutu('#65472509',60,y,en-120,2);
    let lif = 5;
    const doku = () => (lif = (Math.imul(lif,1664525)+1013904223)>>>0)/4294967296;
    for (let i=0; i<boy*4; i++) {
      kutu(i%2 ? '#85653b13' : '#ffffff36',60+(doku()*(en-128)|0),146+(doku()*(boy-226)|0),6,2);
    }
    const saat = ['..#######..','.##.....##.','##...#...##','#....#....#','#....#....#','#....PPP..#','#.........#','#.........#','##.......##','.##.....##.','..#######..'];
    saat.forEach((s,y) => [...s].forEach((v,x) => {
      if (v!=='.') kutu(v==='P' ? pembe : cam,en/2-44+8*x,14+8*y,8,8);
    }));
    kutu(cam,74,54,en/2-148,7);
    kutu(pembe,en/2+74,54,en/2-148,7);
  }

  $('resimKaydet').onclick = () => {
    const veri = png(oku());
    resim.src = veri;
    const cerceve = window.self!==window.top;
    const islem = navigator.maxTouchPoints ? 'resme basılı tut.' : 'resme sağ tıkla.';
    onizle(true, (cerceve ? 'Kaydetmek için ' : 'İndirme başlamazsa ')+islem);
    // Kısıtlı çerçevede dosya indirme istenmez. Görsel cihazdan ayrılmaz.
    if (!cerceve) {
      const bag = document.createElement('a');
      bag.download = 'clocked-dekont.png';
      bag.href = veri;
      bag.click();
    }
  };
})();
