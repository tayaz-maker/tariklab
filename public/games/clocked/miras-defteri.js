'use strict';

// Defter yalnızca kapanan hayatları gösterir. Oyun kaydına erişmez.
(() => {
  if (SADE) return;
  $('baslik').querySelector('.form').insertAdjacentHTML('afterend', `
    <div id="anaAraclar">
      <button type="button" class="dugme iki" id="mirasAc" aria-haspopup="dialog">Miras Defteri</button>
    </div>`);
  document.body.insertAdjacentHTML('beforeend', `
    <dialog id="mirasPencere" aria-labelledby="mirasAd">
      <header>
        <h2 id="mirasAd">Miras Defteri</h2>
        <button type="button" id="mirasKapat" autofocus>Kapat</button>
      </header>
      <div role="tablist" aria-label="Defter bölümleri">
        <button type="button" role="tab" id="hayatlarAc" aria-controls="mirasHayatlar">Hayatlar <span></span></button>
        <button type="button" role="tab" id="damgalarAc" aria-controls="mirasDamgalar">Damgalar <span></span></button>
      </div>
      <div id="mirasSayfa" tabindex="0">
        <ol id="mirasHayatlar" aria-labelledby="hayatlarAc"></ol>
        <div id="mirasBos" hidden><h3>Henüz hesap kapanmadı.</h3><p>İlk dekontun buraya düşer.</p></div>
        <ul id="mirasDamgalar" aria-labelledby="damgalarAc" hidden></ul>
      </div>
      <footer>
        <span id="mirasBilgi" role="status"></span>
        <button type="button" id="mirasSil" aria-haspopup="dialog">Defteri sil</button>
      </footer>
    </dialog>
    <dialog id="mirasOnay" class="kayitPenceresi" aria-labelledby="mirasSoru" aria-describedby="mirasMetin">
      <h2 id="mirasSoru">Defter silinsin mi?</h2>
      <p id="mirasMetin">Geçmiş hayatlar ve damgalar silinir. Geri dönüş yok. Devam eden oyunun kaydı korunur.</p>
      <div>
        <button type="button" class="dugme iki" id="mirasVazgec" autofocus>Vazgeç</button>
        <button type="button" class="dugme" id="mirasSilOnay">Defteri sil</button>
      </div>
    </dialog>`);

  const pencere=$('mirasPencere'), onay=$('mirasOnay');
  const hayatlar=$('mirasHayatlar'), damgalar=$('mirasDamgalar');
  const sekmeler=[$('hayatlarAc'),$('damgalarAc')];
  function ekle(yer,tur,metin,sinif='') {
    const e=document.createElement(tur);
    e.className=sinif;
    e.textContent=metin;
    yer.append(e);
    return e;
  }

  // Her desen, mührün ortasındaki sekiz piksel genişliğinde bir oyma.
  const desen={
    defter:[0x7e,0xd3,0xd1,0xdf,0xd1,0xdf,0xc3,0x7e],
    saat:[0x3c,0x7e,0xcb,0x89,0x8d,0xc3,0x7e,0x3c],
    kilit:[0x3c,0x66,0x66,0xff,0xe7,0xe7,0xff,0x7e],
    yemek:[0x24,0x48,0x24,0x00,0xff,0x7e,0x3c,0x7e],
    paket:[0x7e,0x99,0x99,0xff,0x81,0xb1,0x81,0x7e],
    ek:[0x1c,0x38,0x70,0x70,0x71,0x7f,0x3e,0x1c],
    taksit:[0x3c,0x7e,0x3c,0x18,0x18,0x3c,0x18,0x3c],
    kira:[0x18,0x3c,0x7e,0xff,0x42,0x5a,0x5a,0x7e],
    yardim:[0x00,0x66,0xff,0xff,0xff,0x7e,0x3c,0x18],
    bilek:[0x0a,0x1f,0x5f,0x5f,0x70,0x3e,0x1e,0x1e],
    kumar:[0x3c,0x42,0x9d,0x99,0x99,0xb9,0x42,0x3c],
    kredi:[0x7e,0x42,0x5a,0x42,0x5a,0x42,0x5a,0x24],
    cep:[0x00,0xff,0x81,0xbd,0xa5,0x81,0x42,0x3c],
    vurgun:[0xff,0x81,0xb9,0xaf,0xb9,0x81,0xff,0x42],
    tahliye:[0x7c,0x44,0x44,0x54,0x44,0x44,0x7c,0xfe],
    posta:[0x00,0xff,0xc3,0xa5,0x99,0x81,0xff,0x00],
    tanik:[0x00,0x18,0x5a,0x42,0x18,0x5a,0x5a,0x00],
    ay:[0x24,0xff,0x81,0xff,0x81,0xb5,0x81,0xff],
    gecis:[0x42,0x42,0x66,0x5a,0x42,0xff,0x42,0x42],
    izin:[0x00,0x02,0x06,0x8c,0xd8,0x70,0x20,0x00],
    sahte:[0x18,0x3c,0x18,0x18,0x7e,0xff,0x00,0xff],
    nobet:[0x28,0x50,0x00,0xfe,0x85,0xfe,0x78,0xff],
    belge:[0x78,0x4c,0x46,0x7e,0x42,0x5a,0x42,0x7e],
    dagit:[0x18,0x18,0x7e,0x5a,0x5a,0x18,0x3c,0x18],
    baskan:[0x18,0x99,0xbd,0xff,0x7e,0x7e,0x00,0x7e],
    kac:[0x00,0x08,0x0c,0xfe,0xfe,0x0c,0x08,0x00],
    olum:[0xff,0x42,0x24,0x18,0x18,0x24,0x5a,0xff]
  };
  function damga(id,alindi=true) {
    const resim=mk(24,24), c=resim.getContext('2d');
    resim.setAttribute('aria-hidden','true');
    const boya=(x,y,w,h,renk)=>{ c.fillStyle=renk; c.fillRect(x,y,w,h); };
    const [is,kenar,golge,yuz,parilti]=alindi ?
      ['#40172b','#ffdb76','#b46837','#ffefb0','#ffffdd'] :
      ['#13102a','#716596','#352d58','#a297bc','#a297bc'];
    for (let y=1;y<23;y++) {
      const x=Math.max(1,Math.abs(y-11.5)-5.5);
      boya(x,y,24-x*2,1,y<12?kenar:golge);
      if (y>2 && y<21) boya(x+2,y,20-x*2,1,is);
    }
    for (const x of [4,18]) boya(x,11,2,2,kenar);
    boya(9,1,6,1,parilti);
    boya(8,19,8,1,golge);
    const satir=desen[id]||desen.saat;
    satir.forEach((deger,y)=>{
      for(let x=0;x<8;x++) if(deger & (128>>x)) boya(x+8,y+8,1,1,y<3?parilti:yuz);
    });
    return resim;
  }
  $('mirasAc').prepend(damga('defter'));
  $('mirasBos').prepend(damga('saat'));

  function doldur() {
    const bilgi=Miras.oku();
    const alinan=new Set(bilgi.damga);
    hayatlar.replaceChildren();
    for (const h of bilgi.hayatlar) {
      const satir=ekle(hayatlar,'li','',h.olum?'mirasOlum':'mirasSon');
      const bas=ekle(satir,'div','');
      ekle(bas,'h3',h.ad);
      ekle(bas,'span',h.gun+'. gün');
      ekle(satir,'b',h.unvan);
      ekle(satir,'p',h.son);
      ekle(satir,'p','Elif’e kalan · '+h.elif,'mirasElif');
    }
    damgalar.replaceChildren();
    for (const [id,ad,gerekce] of Miras.damgalar) {
      const varMi=alinan.has(id);
      const satir=ekle(damgalar,'li','',varMi?'kazanildi':'');
      satir.dataset.id=id;
      satir.append(damga(varMi?id:'kilit',varMi));
      const bilgi=ekle(satir,'div','');
      ekle(bilgi,'h3',ad);
      ekle(bilgi,'p',gerekce);
      satir.setAttribute('aria-label',ad+' · '+(varMi?'Kazanıldı':'Kilitli'));
    }
    sekmeler[0].querySelector('span').textContent=bilgi.hayatlar.length;
    sekmeler[1].querySelector('span').textContent=alinan.size+'/'+Miras.damgalar.length;
    $('mirasSil').disabled=!bilgi.hayatlar.length && !alinan.size;
  }
  function goster(dugme) {
    for (const b of sekmeler) {
      const secili=b===dugme;
      $(b.getAttribute('aria-controls')).hidden=!secili;
      b.setAttribute('aria-selected',String(secili));
      b.tabIndex=secili?0:-1;
    }
    $('mirasSayfa').scrollTop=0;
    $('mirasBos').hidden=hayatlar.hidden || !!hayatlar.childElementCount;
    $('mirasBilgi').textContent=damgalar.hidden?'Son '+ONERI_MIRAS.sinir+' hayat saklanır.':'Altın damgalar senin.';
  }
  for (const b of sekmeler) {
    b.onclick=()=>goster(b);
    b.onkeydown=e=>{
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault();
      const yeni=e.key==='Home'?sekmeler[0]:e.key==='End'?sekmeler[1]:sekmeler.find(d=>d!==b);
      goster(yeni);
      yeni.focus();
    };
  }
  $('mirasAc').onclick=()=>{
    doldur();
    goster(sekmeler[0]);
    pencere.showModal();
  };
  $('mirasKapat').onclick=()=>pencere.close();
  $('mirasSil').onclick=()=>{
    onay.showModal();
    $('mirasVazgec').focus();
  };
  $('mirasVazgec').onclick=()=>onay.close();
  $('mirasSilOnay').onclick=()=>{
    if (!onay.open || !pencere.open) return;
    onay.close();
    Miras.sil();
    doldur();
    goster(sekmeler[0]);
    $('mirasBilgi').textContent=$('mirasSil').disabled?'Defter silindi.':'Defter silinemedi.';
    $('mirasKapat').focus();
  };
  addEventListener('keydown',e=>{
    if (!pencere.open || $('sekmeUyari')?.open) return;
    if (e.key==='Escape') {
      e.preventDefault();
      if (!e.repeat) (onay.open?onay:pencere).close();
    }
    if (e.repeat && (e.key==='Enter'||e.code==='Space')) e.preventDefault();
    // Yön tuşları sekmelerin kendi klavye gezinmesine ulaşsın.
    if (sekmeler.includes(e.target) && ['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.stopImmediatePropagation();
  },true);
})();
