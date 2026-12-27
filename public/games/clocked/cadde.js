'use strict';

/* Camın iki yanı ayrı çizilir. Yağmur uzak şehrin önünde, galerinin
   arkasında kalır. Mermer, vitray, bitkiler ve yansımalar sabittir. */
const EbediyeCiz = (() => {
  let bogaz, galeri, yayalar, sonAn;
  const lacivert = '#101d3d', petrol = '#145071', su = '#70fff4';
  const mermer = '#e8f5f7', golgeli = '#9bbaca', altin = '#ffd491';

  function kur() {
    const W = MAP.w, H = MAP.h;
    bogaz = mk(W, H);
    galeri = mk(W, H);
    let c = bogaz.getContext('2d');
    function p(x,y,w,h,renk) {
      c.fillStyle = renk;
      c.fillRect(Math.round(x), Math.round(y), w, h);
    }
    // Sabit desen. Haritanın kurulması oyundaki kuraları etkilemez.
    const desen = (x,y) => (Math.imul(x+703,5767) ^ Math.imul(y+19,10831)) >>> 0;
    function oval(x,y,w,h,renk) {
      for (let i=-h; i<=h; i++) {
        const a = Math.round(w*Math.sqrt(1-i*i/(h*h)));
        p(x-a,y+i,a*2+1,1,renk);
      }
    }
    function levha(x,y,yazi,renk,k=1) {
      const a = ptextW(yazi,k), sol=x-(a>>1);
      p(sol-7,y-5,a+14,k*5+10,lacivert);
      p(sol-6,y-5,a+12,1,renk);
      p(sol-6,y+5*k+4,a+12,1,renk);
      ptext(c,yazi,sol,y,renk,k);
    }

    // Karşı kıyı. Sahil ışıklarının altındaki su yalnızca camdan görünür.
    for (let y=0; y<132; y+=4) p(0,y,W,4,shade('#29335f',y/218));
    oval(331,46,17,17,'#c8e9fb');
    oval(334,43,16,16,'#757eb3');
    for (let x=0; x<W; x+=6) {
      const h=desen(x,41)%35+5;
      p(x,99-h,7,h,'#434e85');
      p(x,99-h,1,h,'#69759b');
    }
    for (const x of [35,338,638,950]) {
      const gece = '#192f58';
      for (const a of [-30,-22,22,30]) {
        p(x+a-1,55,3,42,gece);
        p(x+a,42,1,13,gece);
        p(x+a-2,60,5,2,gece);
        p(x+a-2,67,5,1,altin);
      }
      oval(x,83,18,15,gece);
      p(x,61,1,8,gece);
      p(x-1,63,3,1,altin);
      p(x-18,82,37,16,gece);
      for (let i=-14; i<=14; i+=4) p(x+i,80,1,3,altin);
    }
    p(0,100,W,32,'#28537d');
    for (let x=0;x<W;x+=4) {
      const d=desen(x,3), h=d%11+4;
      p(x,100-h,5,h,'#142847');
      for (let i=2;i<h;i+=4) p(x+1,99-i,2,1,d%7<3?altin:'#739aca');
      for(let i=0;i<6;i++) p(x+(desen(i,x)%5),102+i*3,2,1,i%2?'#418aa8':'#46719b');
    }

    c = galeri.getContext('2d');
    // Tam boy camlar, yatay pirinç korkuluk ve saçak.
    p(0,0,W,22,lacivert);
    for (let x=0;x<W;x+=44) {
      p(x,22,3,106,'#416984'); p(x,22,1,106,mermer);
      for(let i=0;i<64;i++) p(x+37-(i>>1),38+i,3,1,'#c7ffff16');
    }
    p(0,22,W,2,su);
    p(0,32,W,2,golgeli);
    p(0,110,W,2,altin);
    p(0,124,W,4,petrol);

    // Mermer döşeme ve kıyıdaki uzun yansıma havuzu.
    p(0,127,W,H-127,'#a8c7d1');
    for (let y=127;y<255;y+=13) {
      for(let x=-16+(y%2)*16;x<W;x+=32) {
        const d=desen(x,y);
        p(x,y,31,12,['#d3e7e8','#daebec','#dfedef','#d7ebf0'][d%4]);
        p(x,y,31,1,'#effaff');
        if ((d>>3)&1) {
          for (let i=0;i<4;i++) p(x+6+i*3,y+5-i,3,1,'#bdd8e47a');
        }
      }
    }
    for (const y of [151,236]) {
      p(0,y,W,4,'#3a6a80'); p(0,y+1,W,1,su); p(0,y+5,W,1,'#b69163');
      for(let x=8;x<W;x+=32) {
        for(let i=-3;i<=3;i++) p(x-3+Math.abs(i),y+2+i,7-2*Math.abs(i),1,petrol);
        p(x-1,y+1,3,3,altin);
      }
    }
    p(0,255,W,H-255,'#11466a');
    for(let y=256; y<H; y+=2) {
      const renk = y<282?'#1e8294':y<304?'#1f6483':'#185674';
      for(let x=0; x<W; x+=16) {
        const d=desen(x,y);
        p(x,y,16,2,renk); p(x+d%9,y,4+(d>>4)%5,1,'#6ffff931');
      }
    }
    for(const y of [253,313]) {
      p(0,y,W,6,mermer); p(0,y+5,W,2,petrol); p(0,y+7,W,1,su);
      for(let x=0;x<W;x+=22) p(x,y,1,5,golgeli);
    }
    p(0,321,W,H-321,lacivert);
    for(let x=0;x<W;x+=20) p(x,321,3,H-321,'#1e3853');

    // Küre biçimli, budanmış ağaçlar. Yapraklar iki yandan farklı ışık alır.
    function agac(x,y) {
      oval(x+3,y,13,3,'#28618a55');
      p(x-7,y-10,15,10,petrol); p(x-6,y-9,9,8,mermer); p(x-8,y-11,17,2,altin);
      p(x-1,y-26,3,15,'#423747'); p(x-1,y-26,1,15,'#bc9266');
      oval(x,y-28,11,13,'#0d3b4f');
      oval(x-1,y-30,10,11,'#156865');
      oval(x-4,y-33,6,7,'#38a285');
      for(let i=0;i<75;i++) {
        const u=desen(i,x)%21-10,v=desen(x,i)%23-11;
        if (u*u+v*v<104) p(x+u,y-29+v,2,1,u+v<-5?'#90f8c0':v>2?'#11495c':'#31957b');
      }
      p(x-4,y-3,9,1,su);
    }

    // Kademe kademe yükselen cepheler. Bankanın saati, kafenin tentesi,
    // müzayedenin sergi vitrinleri uzaktan da birbirinden ayrılır.
    function bina(id,baslik) {
      const x=EB_YER[id].x, kafe=id==='kafe', salon=id==='muzayede';
      const renk=kafe?'#ffdfb5':salon?'#f5d3ff':su;
      const cam=kafe?'#663a4d':salon?'#382e63':'#104468';
      const y=kafe?42:salon?31:17;
      p(x-97,y,194,127-y,lacivert);
      p(x-93,y+4,186,119-y,mermer);
      for(let v=y+11;v<119;v+=9) p(x-93,v,186,1,'#c1d5df');
      p(x-100,y,200,5,golgeli); p(x-100,y,200,2,mermer);
      p(x-96,y+6,192,2,petrol);
      p(x-96,y+7,192,1,renk);
      for(const d of [-1,1]) {
        const sol=x+(d<0?-82:26);
        p(sol,51,56,69,lacivert);
        for(let i=0;i<3;i++) {
          const b=sol+3+i*18;
          p(b,54,14,62,cam); p(b,55,1,58,renk);
          for (let a=0;a<11;a++) p(b+11-a,59+a*2,2,2,'#e0ffff37');
          p(b,77,14,2,golgeli);
          if(kafe) {
            p(b+7,79,1,14,lacivert);
            oval(b+7,95,4,2,altin); p(b+5,97,5,1,mermer);
            p(b+2,108,11,2,'#e3956d'); p(b+7,110,1,6,altin);
          } else if(salon) {
            p(b+2,109,11,7,'#b68bb7'); p(b+1,108,13,2,altin);
            oval(b+7,102,3,4,'#ffc298'); p(b+6,99,3,2,mermer);
            p(b+5,96,5,1,altin);
          } else {
            for(let a=0;a<5;a++) p(b+3,88+5*a,8,1,'#65caca');
          }
        }
        for(const a of [21,88]) {
          const u=x+d*a;
          p(u-5,48,10,75,golgeli); p(u-4,49,6,73,mermer);
          p(u,52,1,65,'#bad4dc'); p(u-3,50,1,69,'#ffffff');
          p(u-6,117,12,5,mermer); p(u-6,119,12,1,altin);
          p(u-6,47,12,3,mermer);
        }
        p(sol-4,121,64,4,petrol); p(sol-4,123,64,1,renk);
      }
      // Camlı giriş
      p(x-17,91,34,35,lacivert);
      for(const b of [x-14,x+1]) {
        p(b,95,13,30,cam); p(b+1,96,1,28,renk);
        p(b+6,108,2,8,altin);
        for(let a=0;a<10;a++) p(b+10-a,96+a,2,1,'#def5ff45');
      }
      for(let i=0;i<3;i++) {
        p(x-24-i*2,125+i*3,49+i*4,3,golgeli);
        p(x-24-i*2,125+i*3,49+i*4,2,mermer);
      }
      if (kafe) {
        for(let a=-90;a<90;a+=10) {
          const ton=a%20?'#14696f':'#aff3df';
          p(x+a,60,10,13,ton); oval(x+a+5,72,5,3,ton);
        }
      } else if(salon) {
        for(let a=-3;a<=3;a++) {
          const k=17-Math.abs(a)*3;
          p(x+a*8-3,31-k,6,k,lacivert);
          p(x+a*8-1,32-k,2,k-1,altin);
        }
        p(x-12,134,25,18,'#80385a');
        p(x-11,134,1,18,altin); p(x+11,134,1,18,altin);
      } else {
        for(let i=0;i<5;i++) oval(x,50,23-i*2,23-i*2,[petrol,mermer,altin,lacivert,'#163353'][i]);
        for(let i=0;i<12;i++) p(x+14*Math.sin(i*Math.PI/6),50+14*Math.cos(i*Math.PI/6),1,1,altin);
        p(x,40,1,11,mermer);
        for(let a=0;a<9;a++) p(x+a,50+(a>>1),1,1,su);
        p(x-1,49,3,3,altin);
      }
      levha(x,81,baslik,renk,2);
      p(x-16,126,33,1,renk);
      for(const a of [-79,79]) agac(x+a,133);
    }
    bina('banka','VAKİT BANKASI');
    bina('kafe','KAFE SONSUZ');
    bina('muzayede','MÜZAYEDE');
    for(const a of [31,335,636,1014]) {
      agac(a-14,128); agac(a+14,128);
      p(a,77,2,49,petrol); p(a,80,1,45,mermer);
      oval(a+1,76,4,5,'#ffffd1');
      isikCiz(c,a,76,23,altin,.34);
    }

    // Yüksek tavanın zeminde bıraktığı soluk, kırık ayna görüntüsü.
    for (let i=0;i<48;i++) {
      c.globalAlpha=(1-i/48)*.21;
      c.drawImage(galeri,0,123-i, W,1,0,135+i,W,1);
    }
    c.globalAlpha=1;
    const tx=EB_YER.teras.x;
    p(tx-39,114,78,84,petrol);
    for(let i=0;i<14;i++) {
      const w=22+i, y=114+i*6;
      p(tx-w,y,w*2,6,golgeli); p(tx-w,y,w*2,4,mermer);
      for(const d of [-1,1]) {
        p(tx+d*w-2,y,4,6,altin); p(tx+d*w-1,y,2,6,su);
      }
    }
    levha(tx,100,'ÇATI',su,2);
    for(let i=0;i<7;i++) for(const d of [-1,1]) p(tx+d*i,198+i,2,4,petrol);
    for (const x of [42,335,635,896,1012]) agac(x,286);

    yayalar = [
      [147,174,78,{...SP.kadir, ust:'#425077', alt:'#29365e', kravat:altin}],
      [358,216,96,{...SP.elif, ten:'#b7755a', ust:'#e5fafa', alt:'#3b7292', etek:1}],
      [513,162,71,{...SP.muhtar, sapka:'#efeacc', ust:'#937f76', alt:'#d9e6ec'}],
      [739,222,112,{...SP.elif, sac:'#b7815e', ust:'#175065', alt:'#20455c', etek:1}],
      [905,173,40,{...SP.kadir, ust:'#efe6e5', alt:'#4a5a76', kravat:'#762858'}]
    ].map(([x,y,r,s],i)=>({x,y,r,sh:karakter(s),faz:i*1.8})).sort((a,b)=>a.y-b.y);
    sonAn=T;
  }

  return function EbediyeCiz(c,cx,cy) {
    if (!galeri) kur();
    const dt = Math.min(.1,T-sonAn);
    sonAn=T;
    c.save();
    c.globalCompositeOperation='source-over';
    c.globalAlpha=1;
    c.translate(-cx,-cy);
    c.drawImage(bogaz,0,0);
    if(cy<124 && !azHareket) yagmur(c,cx,0,VW,118,95,.42);
    c.drawImage(galeri,0,0);

    if (cy+VH>233) {
      // İnce fıskiyeler, iki yöne açılan halkalar.
      for (let x=80;x<1040;x+=98) {
        if (x<cx-22 || x>cx+VW+22) continue;
        const t=azHareket?0:T;
        const boy=28+Math.round(Math.sin(t*1.8+x)*5);
        c.fillStyle='#64e2eb';
        c.fillRect(x-1,276-boy,3,boy);
        c.fillStyle='#e1ffff'; c.fillRect(x,275-boy,1,boy);
        for(let i=0;i<15;i++) {
          const a=(t*.86+i/15)%1;
          for (const d of [-1,1]) c.fillRect(x+d*Math.round(a*12),276-boy+Math.round(a*a*boy),1,2);
        }
        for(const d of [-1,1]) {
          const r=(t*12+x)%16|0;
          c.fillRect(x+d*r-3,279+(r>>2),7,1);
        }
      }
    }
    if (!SADE && EB_YER.turnike) Gecitler(c,cx,cy);
    Edebi.ciz(c,cx,cy);
    let oyuncuCizildi=false;
    for(const y of yayalar) {
      const x=Math.round(y.x+Math.sin(y.faz)*y.r);
      const dx=oy.x-x,dy=oy.y-y.y;
      const bak=(oy.kos || G.ebediye.dikkat>20) && Math.hypot(dx,dy)<165;
      if (!bak) y.faz+=dt*14/y.r;
      if (x<cx-15 || x>cx+VW+15) continue;
      if (!oyuncuCizildi && oy.y<y.y) { oyuncuCiz(c); oyuncuCizildi=true; }
      const yon=bak ? Math.abs(dx)>Math.abs(dy) ? (dx>0?2:3) : (dy>0?0:1) : Math.cos(y.faz)>0?2:3;
      golge(c,x,y.y);
      kisiCiz(c,y.sh,x,y.y,yon,bak?0:Math.floor(T*3)%4);
      if (bak) {
        c.fillStyle=lacivert; c.fillRect(x-4,y.y-36,9,9);
        ptext(c,'!',x-1,y.y-34,altin);
      }
    }
    if (!oyuncuCizildi) oyuncuCiz(c);
    c.restore();
    isaretler(c,cx,cy);
  };
})();
