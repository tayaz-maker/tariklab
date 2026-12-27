'use strict';

if (!SADE) {
  SEMT_YER.zemberek = {
    w:1000, durak:{x:47,y:200}, yol:-1,
    blok:[[52,308],[358,642],[692,948]], gecit:[[8,52],[308,358],[642,692],[948,992]],
    renk:{gok:['#100d2b','#1d1b40','#2d2a50','#62435a','#a05650','#e78041'],
      duvar:['#305662','#4a4564','#4b5266','#4d5263','#3d465b','#4e3d57'],
      kaldirim:['#626278','#585c6d','#34384e'], yol:['#353549','#343643','#3b3a54','#3c3e50'],
      zemin:'#252539', cizgi:'#ba9068', golge:'#121028', avlu:'#192738'},
    ust:[
      [12,228,82,108,'montaj','MONTAJ HATTI','g'],
      [248,152,92,54,'tamirhane','TAMİR','a'],
      [408,102,76,50,null,'TORNA','c'],
      [518,204,88,136,'hurda','HURDA','a'],
      [732,144,79,72,null,'DÖKÜM','r'],
      [882,105,93,51,null,'PRES','g']],
    alt:[
      [60,80,null,'BOYA','m'],[144,156,'lokal','LOKAL','a',['#cf5544','#ffca69','#379285']],
      [366,150,'revir','REVİR','c',['#ddd8ef','#aeb8ca','#608697']],[520,114,null,'BAKIM','g'],
      [700,132,null,'KAZAN','r'],[836,104,'bekci','BEKÇİ','a']],
    lamba:{col:'#88ffb6',ust:[78,226,408,584,730,916],alt:[118,326,552,668,800,934]},
    harf:{montaj:['M','#88ffb6','Montaj hattı'], tamirhane:['T','#ffb23e','Tamirhane'], hurda:['H','#ff876c','Hurdalık'],
      lokal:['L','#ffcf78','İşçi lokali'], revir:['R','#91efff','Revir'], bekci:['B','#e1ccff','Bekçi kulübesi']},
    olay:[[204,163],[333,253],[458,172],[668,250],[791,162],[266,343],[606,335],[903,350]],
    is:{yer:'montaj', hedef:'Suna’nın bandında bugün yer var', rehber:'Hatbaşı Suna üst sırada, montaj hattında.'},
    yemek:'lokal', susle:'sanayi'
  };
  Object.assign(SEMT_SPR, {
    suna:{ten:'#dea677',sac:'#a8b4c5',ust:'#29796c',alt:'#205653',mercek:1,uzun:1},
    vehbi:{ten:'#c79569',sac:'#aba09a',ust:'#f8c36e',alt:'#875534',yelek:'#bf8229',biyik:1},
    gonca:{ten:'#ce8a5a',sac:'#171321',ust:'#cc3e49',yelek:'#243460',alt:'#312953'},
    hurda:{ten:'#ab704a',sac:'#272138',ust:'#873957',alt:'#22254a',sapka:'#c95819',sakal:1},
    revir:{ten:'#e7b998',sac:'#b75836',ust:'#eee7eb',alt:'#87b6bd',mercek:1},
    bekci:{ten:'#d09061',sac:'#432536',ust:'#4f6579',alt:'#26303e',sapka:'#273950',biyik:1}
  });

  SEMT_SUS.sanayi = (o,{t,p,sri}) => {
    const ink = '#111127', steel = '#778294', glow = '#76ffa2', rust = '#be5e3b';
    // The roof teeth face the same way along the whole assembly line.
    for (const [x,w,h] of t.ust) {
      const y = 124 - h;
      for (let j = 0; j < w; j++) {
        const z = (j % 37) >> 1;
        p(x+j,y-z-3,1,z+3,ink);
        if (z > 4 && j % 37 < 34) p(x+j,y-z,1,z-3, j%8 ? '#396977' : '#1e3547');
        p(x+j,y-z-3,1,1,steel);
      }
      for (let i = 2; i < w-5; i += 7) p(x+i,y,2,h-60,'rgba(5,7,31,.28)');
      // Open roller doors, welding bays and riveted fluorescent fascias.
      for (const b of [x+12,x+w-48]) {
        p(b-2,96,40,28,ink); p(b,98,36,25,'#21233d');
        for (let j=0; j<4; j++) p(b,99+j*2,36,1,steel);
        p(b+3,115,30,7,'#513344'); p(b+3,115,30,1,rust);
      }
      for (const b of [x+3,x+w-9]) {
        p(b,79,6,45,ink);
        for (let j=0; j<38; j++) p(b+1,84+j,4,1,j%9 < 4 ? '#ffae28' : '#363147');
      }
      p(x+7,85,w-14,9,ink);
      for (let j=x+13; j+29<x+w-7; j+=36) {
        p(j,87,29,5,'#206851'); p(j+1,88,27,3,glow); p(j+1,88,27,1,'#e9fff2');
      }
      o.isiklar.push({x:x+(w>>1),y:93,r:74,col:glow,a:.57});
    }
    for (const win of o.pencereler) win.col = glow;
    for (const x of [58,188,548,748,846]) {
      const y = sri(4,15);
      p(x-2,y,19,44-y,ink); p(x,y+1,14,43-y,'#5c3643');
      for (let j=y+2; j<41; j+=9) {
        p(x,j,14,4,rust); p(x,j,3,4,'#ff9065'); p(x+10,j,4,4,'#803e3b');
      }
      p(x-3,y-1,20,3,ink); p(x-3,y-1,20,1,steel);
      p(x+5,y-3,3,2,NEON.r); o.buharlar.push({x:x+7,y});
    }
    // Steam pipes flank the cross streets. Keep the walkable lanes clear.
    for (const [a,b] of t.blok) {
      for (const y of [212,223]) {
        p(a+4,y,b-a-8,9,ink); p(a+6,y+1,b-a-12,6,'#604054'); p(a+6,y+2,b-a-12,2,rust);
        for (let j=a+13; j<b-8; j+=32) {
          p(j,y-1,6,10,ink); p(j+1,y,4,8,steel); p(j+1,y+1,4,2,'#bfbdc9');
        }
      }
      for (const x of [a+26,b-38]) {
        p(x,204,7,18,ink); p(x-2,204,11,3,steel);
        o.buharlar.push({x:x+3,y:204});
      }
      for (let x=a; x<b-8; x+=11) for (let j=0; j<5; j++) p(x+j,199+j,5,1,'#cca244');
    }
    // Cutting wheels throw sparks in short arcs. No random draws in the render loop.
    const bays = [41,210,370,491,547,761,958];
    for (const x of bays) {
      p(x-6,106,12,9,ink); p(x-4,107,8,7,steel); p(x-1,109,3,3,ink);
      o.isiklar.push({x,y:114,r:28,col:'#ff8734',a:.72});
    }
    o.hareket = (c,time) => {
      for (const x of bays) {
        const phase = (time*.73+x*.07)%1;
        if (phase > .74) continue;
        c.fillStyle='#fffbd6'; c.fillRect(x-2,113,5,2);
        for (let i=0; i<16; i++) {
          const u = (phase*3+i*.13)%1;
          const dx = ((i*19)%47-23)*u, dy = 26*u*u-(12+i%5*5)*u;
          c.fillStyle = u < .22 ? '#fff6b7' : u < .6 ? '#ffc342' : '#ff722d';
          c.fillRect(x+Math.round(dx),114+Math.round(dy),1+(i&1),1);
        }
      }
    };
  };
}
