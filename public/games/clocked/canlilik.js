'use strict';

/* Saatler yalnız vitrini etkiler. Gece kapıda hâlâ biri vardır. */
const ONERI_CANLILIK = {
  // Vitrinlerin açılış ve kapanış dakikaları. Kapanış ertesi güne taşabilir.
  vitrin: { bakkal:[345,1320], saatci:[450,1260], kahve:[420,1500],
    depo:[360,1440], berber:[510,1140], otel:[360,1740] },
  kepenk: 12,               // Her iki oyun dakikasında bir kademe.
  sabah: 360, aksam: 1140,  // Kuşlar hava kararmadan çekilir.
  urkme: 27, kosu: 43,      // Koşan kuryeden daha uzakta havalanırlar.
  ucus: 2.1, mesafe: 106,   // Karşı kaldırım yerine aynı kaldırımda ilerle.
  ilkCan: 16, canAra: 72,   // Çan oyun saati hızlandırıldığında sıklaşmamalı.
  sonSefer: 1380
};

const Canlilik = (() => {
  const a = ONERI_CANLILIK;
  let oyun, gun, can, sure, kuslar, vitrinler;
  const geceMoru = '#120c2c';
  // Dükkanın camlı kısımları. Ortadaki 19 piksel kapıya ayrılır.
  const cephe = [
    ['bakkal',143,227,208,124,'#ffbf5c'],
    ['saatci',337,419,356,124,'#72ffb5'],
    ['kahve',535,633,610,124,'#ff977c'],
    ['depo',741,863,802,124,'#5fe9ff'],
    ['berber',143,227,185,300,'#c09aff'],
    ['otel',809,897,853,300,'#ff70b7']
  ];

  function yenile() {
    if (oyun === G && gun === G.gun) return;
    oyun = G; gun = G.gun; can = a.ilkCan; sure = 0;
    kuslar = [[123,134],[134,136],[391,199],[402,202],[667,133],
      [892,197],[904,200],[102,314],[432,372],[631,310],[642,313],[936,373]]
      .map(([x,y],i) => ({x,y, yon:i%2 ? -1 : 1, bas:x, uc:0, irtifa:0, faz:i*2.7}));
    if (!vitrinler) {
      vitrinler = [];
      for (const [ad,sol,sag,kapi,y,renk] of cephe) {
        const [ac,kapa] = a.vitrin[ad];
        for (const [x,son] of [[sol,kapi-9],[kapi+10,sag]]) {
          vitrinler.push({ad,x,y:y-27,w:son-x,renk,ac,kapa});
        }
      }
    }
  }
  function adim(dt) {
    if (SADE || !G || G.ebediye || !G.akar || G.bitti) return;
    yenile();
    sure += dt;
    can -= dt;
    if (can <= 0) {
      can = a.canAra;
      if (G.dk < a.sonSefer && !kesildi() && G.t > 6 && !G.mesgul && !sahne) Ses.tramvay?.();
    }
    if (azHareket || G.dk < a.sabah || G.dk >= a.aksam) return;
    const esik = oy.kos ? a.kosu : a.urkme;
    for (const k of kuslar) {
      if (!k.uc) {
        const dx = k.x-oy.x, dy = k.y-oy.y;
        if (Math.abs(dx)>esik || dx*dx+dy*dy>esik*esik) continue;
        k.bas = k.x;
        k.yon = dx < 0 ? -1 : 1;
        if (k.x + k.yon*a.mesafe < 14 || k.x + k.yon*a.mesafe > MAP.w-14) k.yon *= -1;
      }
      k.uc = Math.min(1,k.uc+dt/a.ucus);
      k.x = k.bas + k.yon*a.mesafe*k.uc;
      k.irtifa = Math.sin(k.uc*Math.PI)*(29+4*Math.sin(k.faz));
      if (k.uc >= 1) k.uc = k.irtifa = 0;
    }
  }

  function dik(c,x,y,w,h,renk) {
    c.fillStyle=renk; c.fillRect(x,y,w,h);
  }
  function vitrin(c,v,karanlik) {
    const {ad,x,y,w,ac,kapa,renk} = v;
    const kademe = clamp(Math.min(G.dk-ac,kapa-G.dk)/a.kepenk,0,1);
    const kepenk = azHareket ? (kademe>.5 ? 0 : 23) : Math.round((1-kademe)*23);
    const yanik = !karanlik && kademe>0;
    if (ad==='depo' || ad==='berber') {
      dik(c,x,y,w,23,ad==='depo'?'#183551':'#433059');
      if (ad==='depo') {
        // Banttaki ikişer koli ve paket bandı.
        const ofset = azHareket ? 0 : (sure*6|0)%14;
        for (let i=ofset;i+11<w;i+=14) {
          dik(c,x+i,y+11,11,8,'#ba7347'); dik(c,x+i+4,y+11,2,8,'#ffc877');
          dik(c,x+i,y+10,11,1,'#ffdc96');
        }
        dik(c,x,y+19,w,3,'#0c122a');
      } else {
        dik(c,x+5,y+4,w-10,12,'#827aaa');
        dik(c,x+6,y+5,w-12,10,'#425179');
        dik(c,x+10,y+13,10,7,'#ad506e'); dik(c,x+9,y+19,12,2,geceMoru);
      }
    }
    if (yanik) {
      // Floresan, cam çıtası, vitrine vuran iki ince diyagonal.
      const ogle = G.dk>590 && G.dk<980;
      dik(c,x,y,w,1,geceMoru);
      dik(c,x+2,y+1,w-4,1,ogle ? renk : '#fff5d2');
      dik(c,x,y+2,w,1,renk);
      if (w>24) {
        const merkez=x+(w>>1);
        const u = azHareket ? 0 : Math.sin(sure*.55+x);
        const sx = merkez + Math.round((w/2-9)*u);
        if (ad!=='depo' && (u>-.74 || azHareket)) {
          dik(c,sx-2,y+6,5,5,'#24152f');
          dik(c,sx-1,y+11,3,2,'#24152f');
          dik(c,sx-4,y+12,9,9,'#24152f');
          dik(c,sx-3,y+6,4,1,renk);
        }
        for (let j=0;j<8;j++) dik(c,x+10-j,y+4+j*2,2,2,'#cff9ff47');
        dik(c,merkez,y+3,2,20,'#1b133d');
      }
      dik(c,x,y+21,w,2,geceMoru);
    } else if (karanlik) dik(c,x,y,w,23,'#0c0a26c2');

    if (kepenk) {
      dik(c,x,y,w,kepenk,'#3a3659');
      for (let j=0;j+2<kepenk;j+=3) {
        dik(c,x+1,y+j,w-2,1,'#8b82a3');
        dik(c,x+1,y+j+1,w-2,1,'#655e81');
      }
      dik(c,x,y+kepenk-1,w,2,geceMoru);
      if (kepenk>3 && w>12) dik(c,x+(w>>1)-3,y+kepenk-2,6,1,'#b6aec2');
    }
  }

  // Kuşu gidiş yönüne çevir. Kanat ucu açık gri martıda daima koyu kalır.
  function kus(c,x,y,yon,faz,marti,ucuyor,karanlik) {
    const acik = karanlik ? '#817ea0' : marti ? '#fff5df' : '#c6c3ed';
    const koyu = marti ? '#9898ba' : '#595477';
    const kanat = ucuyor ? Math.round(Math.sin(faz)*4) : 0;
    const gaga = !ucuyor && Math.sin(faz)>.65 ? 3 : 0;
    const p = (dx,dy,w,h,renk) => dik(c,yon>0 ? x+dx : x-dx-w,y+dy,w,h,renk);
    if (!ucuyor) {
      p(-2,-1,1,2,'#ff967b'); p(1,-1,1,2,'#ff967b');
    } else {
      p(0,-3,3,2,koyu); p(2,-3-kanat,3,2,koyu); p(5,-3-kanat,2,1,geceMoru);
    }
    p(-6,-4,5,2,geceMoru); p(-4,-5,8,4,geceMoru);
    p(-4,-4,7,2,acik); p(-3,-4,4,2,koyu);
    p(1,-6+gaga,4,3,marti ? acik : '#605574');
    p(3,-6+gaga,1,1,geceMoru);
    p(5,-5+gaga,marti ? 3 : 1,1,'#ffb752');
    if (!marti) p(1,-4+gaga,2,1,'#52c7bc');
    if (ucuyor) {
      for (let i=0;i<4;i++) {
        const h=Math.round(kanat*i/3);
        p(-2*i-1,-5-h,3,2,i===3 ? geceMoru : acik);
      }
    }
  }

  // Dünya koordinatları. Yayalardan ve ışık haritasından önce.
  function arka(c,cx,cy) {
    if (SADE || !G || G.ebediye) return;
    yenile();
    const karanlik = kesildi();
    for (const v of vitrinler) {
      if (v.x+v.w>=cx && v.x<cx+VW && v.y+25>cy && v.y<cy+VH) vitrin(c,v,karanlik);
    }
    if (G.dk<a.sabah || G.dk>=a.aksam) return;
    for (const k of kuslar) {
      const x=Math.round(k.x);
      if (x<cx-9 || x>cx+VW+9 || k.y<cy || k.y>cy+VH+8 || (k.y>300 && selVar())) continue;
      dik(c,x-4,k.y,8,2,'#18142e7d');
      if (!k.uc) kus(c,x,k.y,k.yon,azHareket ? 0 : sure*5+k.faz,false,false,karanlik);
    }
  }

  // Ekran koordinatları. Havalanan kuşlar ve lambaların yumuşak halesi.
  function on(c,cx,cy) {
    if (SADE || !G || G.ebediye) return;
    yenile();
    const karanlik = kesildi();
    if (!karanlik) {
      const isikGucu = .08+.22*gecelik(G.dk);
      c.save();
      c.globalCompositeOperation='lighter';
      for (const v of vitrinler) {
        if (G.dk<v.ac || G.dk>=v.kapa || v.w<15) continue;
        const x = v.x+(v.w>>1)-cx, y=v.y+2-cy;
        if (x<-24 || x>VW+24 || y<-24 || y>VH+24) continue;
        isikCiz(c,x,y,24,v.renk,isikGucu);
      }
      c.restore();
    }
    if (azHareket || G.dk<a.sabah || G.dk>=a.aksam) return;
    for (const k of kuslar) if (k.uc && !(k.y>300 && selVar())) {
      kus(c,Math.round(k.x)-cx,Math.round(k.y-k.irtifa)-cy,k.yon,sure*20+k.faz,false,true,karanlik);
    }
    // Boğaz'dan gelen martılar sabah batıya, akşam doğuya süzülür.
    const yon = G.dk<720 ? -1 : 1;
    for (let i=0;i<3;i++) {
      const yol = (sure*37+34*i+MAP.w-210)%(MAP.w+280);
      const x = Math.round(yon>0 ? yol : MAP.w-yol)-cx;
      if (x<-12 || x>VW+12) continue;
      const y = 44+i*7+Math.round(Math.sin(sure*.84+i)*9)-cy;
      const faz = sure%6<2 ? sure*8+i : 1.1;
      kus(c,x,y,yon,faz,true,true,karanlik);
    }
  }
  return {adim,arka,on};
})();
