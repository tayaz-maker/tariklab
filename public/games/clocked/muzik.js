'use strict';

/* İki ayrı ses yolu. Müzik için tek saat, perdeye göre değişen katmanlar.
   Her çalgı kendi ses zarfıyla susar. Geçişte ölçü başa dönmez. */
const ONERI_SES = {
  muzik: 55, efekt: 80, // Yağmurun içinden ödemeyi duyur.
  vurus: .245, onden: .19, gecis: .34, // Ağır yürüyüş. Kısa planlama ufku.
  gece: 1140, sabah: 390, tehlike: 6, kritik: 1
};
const Miks = (() => {
  const a=ONERI_SES, key='clocked-ses-1';
  let secenek={muzik:a.muzik,efekt:a.efekt};
  try {
    const once=JSON.parse(localStorage.getItem(key));
    for(const id of ['muzik','efekt']) if(Number.isFinite(once?.[id])) secenek[id]=clamp(once[id],0,100);
    if(!SADE && once?.acik===false) {
      Ses.acik=false;
      for(const b of document.querySelectorAll('.sesB')) b.textContent='Ses: kapalı';
    }
  } catch {}
  const katlar=['mahalle','gece','tehlike','kapisma','ebediye','kule',...Object.keys(ONERI_PARTISYON.cikis)];
  const hat={};
  let muzik,efekt,onceki='',aktif=true;
  function hatirla() {
    try { localStorage.setItem(key,JSON.stringify({...secenek,acik:Ses.acik})); } catch {}
  }
  function ayarKur() {
    if(SADE) return;
    $('sesAyar').hidden=false;
    for (const ad of ['muzik','efekt']) {
      const kaydir=$(ad+'Ses');
      kaydir.value=secenek[ad];
      $(ad+'Yuzde').textContent='%'+secenek[ad];
      kaydir.oninput=()=>{
        secenek[ad]=+kaydir.value;
        $(ad+'Yuzde').textContent='%'+kaydir.value;
        hatirla();
        const g=ad==='muzik'?muzik:efekt;
        if(g) g.gain.setTargetAtTime(secenek[ad]/100,Ses.ac.currentTime,.018);
      };
      if(ad==='efekt') kaydir.onchange=()=>Ses.sec();
    }
  }
  function kur(s) {
    const c=s.ac;
    function kanal(hedef,seviye) {
      const g=c.createGain(); g.gain.value=seviye; g.connect(hedef); return g;
    }
    s.filt.disconnect(); s.muzG.disconnect();
    efekt=kanal(s.ana,secenek.efekt/100);
    s.filt.connect(efekt); s.efekt=efekt;
    muzik=kanal(s.ana,secenek.muzik/100);
    for (const id of katlar) hat[id]=kanal(muzik,0);
    onceki=''; aktif=true;
  }
  function durum() {
    if(!G || mod==='baslik') return 'mahalle';
    if (G.t<a.kritik) return 'kritik';
    if (Duel.acik) return 'kapisma';
    if (G.t<a.tehlike || Cubuk.acik) return 'tehlike';
    if (G.kule) return G.kule.secim || 'kule';
    if (G.ebediye) return 'ebediye';
    return G.dk>=a.gece || G.dk<a.sabah ? 'gece' : 'mahalle';
  }
  function katman(id,z) {
    if(id===onceki) return;
    onceki=id;
    // Bir saatin altında yalnız kalp, tik ve nakit hareketleri önde kalır.
    for(const ad of katlar) {
      const g=hat[ad].gain;
      const deger=ad===id?1:id==='gece' && ad==='mahalle'?.24:0;
      g.setTargetAtTime(deger,z,id==='sus'?.042:id==='kritik'?.115:a.gecis);
    }
  }
  // La hicaz dizisi, aynı basın üzerinde ayrı gece karşılığı.
  const hicaz=[0,1,4,5,7,8,10,12];
  const yuruyus=[0,null,0,1,2,null,1,null,0,null,4,null,3,2,null,1,
                 0,null,0,null,3,null,2,1,0,null,4,null,1,null,null,null];
  const ust=[7,6,4,5,4,3,2,1,2,4,3,2,1,0,1,2];
  const cam=[[0,7,14],[4,9,16],[2,7,11],[-3,4,12]];
  function cal(i,z) {
    const j=i%16, olcu=Math.floor(i/16);
    function nota(id,hz,sure,ses,tur='sine',kay=0) {
      Ses.ton(hz,sure,ses,tur,kay,z,hat[id]);
    }
    const frekans=(taban,perde)=>taban*2**(perde/12);
    Partisyon.cal(onceki,i,nota,frekans);
    const k=yuruyus[i%32], d=ust[(i>>1)%16];
    if(k!==null) {
      const f=frekans(55,hicaz[k]+(olcu%4===3?5:0));
      nota('mahalle',f,.43,.23,'triangle');
      nota('mahalle',2*f,.39,.073);
      nota('mahalle',4*f,.24,.031,'triangle');
    }
    if(j%8===0) nota('mahalle',78,.2,.17,'sine',-39);
    if(j===6 || j===14) nota('mahalle',260,.062,.049,'triangle',-116);
    if((olcu%4===2 && j%2===0) || j===2 || j===12) nota('mahalle',frekans(220,hicaz[d]),.74,.049,'triangle',-2);
    if(j%4===0) nota('gece',frekans(110,j===12?1:0),1.9,.126);
    if(j%4===2) {
      const f=frekans(220,hicaz[d]);
      nota('gece',f,1.3,.069); nota('gece',f*2.005,.63,.022);
    }
    if(j%2===0 || j===11) nota('tehlike',j%4===0?58:62,.32,.17,'triangle',-10);
    if(j===3 || j===6 || j===13) nota('tehlike',frekans(165,j%3),.38,.065,'triangle');
    if(j%4===0) nota('tehlike',j===12?466:440,.11,.033,'triangle',-5);
    if(j%4===0 || j===7 || j===13) nota('kapisma',115,.17,.23,'sine',-76);
    if(j%4===2) nota('kapisma',310,.12,.08,'triangle',-180);
    if(j%2===1) nota('kapisma',j%4===3?932:622,.059,.044,'triangle',-80);
    if(k!==null || j===15) nota('kapisma',frekans(82.4,hicaz[k||0]),.18,.12,'triangle');
    const akor=cam[olcu%cam.length];
    if(j===0 || j===6 || j===10) {
      const f=frekans(220,akor[j===0?0:j===6?1:2]);
      nota('ebediye',f,2.6,.081); nota('ebediye',f*2.01,1.7,.035);
      nota('ebediye',f*3.99,.52,.013);
    }
    if(j===0) nota('ebediye',frekans(110,akor[0]),3.8,.1);
  }
  function oyna(acik) {
    if(!Ses.ac || !muzik) return;
    const t=Ses.ac.currentTime;
    aktif=acik&&Ses.acik;
    katman(aktif?durum():'sus',t);
    if(!aktif) {Ses.muzT=t+.05; return;}
    if(Ses.muzT<t) Ses.muzT=t+.035;
    while(Ses.muzT<t+a.onden) {
      cal(Ses.muzI++,Ses.muzT-t);
      Ses.muzT+=a.vurus;
    }
  }
  return {hatirla,kur,ayarKur,oyna,durum,cal,katman};
})();

// Kısa efektler. Ödeme ve kazanç ters yönde hareket eder.
const Tini = {
  para(gel) {
    for (let i=0;i<6;i++) {
      const j=gel?i:5-i;
      Ses.ton(460+j*142,.097,.112,'triangle',gel?24:-24,i*.044);
      Ses.ton(230+j*71,.101,.05,'sine',0,i*.044);
    }
  },
  kalp() {
    Ses.ton(84,.215,.245,'sine',-36);
    Ses.ton(78,.208,.178,'sine',-33,.176);
    Ses.ton(167,.095,.075,'triangle',-27);
  },
  duz() {
    Miks.oyna(false);
    Ses.ton(816,3.24,.107,'sine',0,.065,Ses.efekt);
  },
  siren() {
    for(let i=0;i<3;i++) {
      Ses.ton(565,.25,.081,'triangle',210,i*.46);
      Ses.ton(775,.25,.063,'triangle',-210,i*.46+.205);
    }
  },
  carp() {
    Ses.hisir(.21,.32,350);
    Ses.ton(159,.28,.205,'triangle',-106);
    Ses.ton(83,.22,.168,'sine',-35,.015);
  },
  tramvay() {
    for(const g of [0,.26]) {
      Ses.ton(735,.97,.032,'sine',-3,g);
      Ses.ton(1110,.62,.021,'sine',0,g);
    }
    Ses.hisir(1.5,.042,390,.2);
  }
};
