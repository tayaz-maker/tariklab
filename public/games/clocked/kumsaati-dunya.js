'use strict';

if (!SADE) {
  SEMT_YER.kumsaati = {
    w:1000, yol:2, kapali:false, durak:{x:42,y:200},
    blok:[[62,290],[354,634],[700,942]], gecit:[[8,62],[290,354],[634,700],[942,992]],
    renk:{
      gok:['#261c4b','#443e72','#6f6591','#817797','#897499','#c49c89'],
      duvar:['#436779','#585080','#3e777c','#674969','#445b82','#575375'],
      kaldirim:['#678295','#607689','#404662'], yol:['#46576f','#425568','#3b4b64','#525972'],
      zemin:'#2a3552', cizgi:'#91c3c6', golge:'#111334', avlu:'#192642'
    },
    ust:[
      [104,140,73,68,'balikhali','BALIK HALİ','a',['#9aece2','#56b3c8','#da7a72','#c6def0']],
      [420,132,64,66,'kayikhane','KAYIKHANE','c',['#45759a','#eb9756','#ce585e']],
      [816,90,64,45,'fener','FENER','m',['#992d5e','#ecd4ae','#c7776a']]
    ],
    alt:[
      [88,130,'bahce','ÇAY BAHÇESİ','g',['#8dc989','#d4773a','#f7c68b']],
      [438,112,'buzhane','BUZHANE','c',['#86caff','#bbf8f8','#4277c7']],
      [764,112,'vapur','VAPUR','a',['#ffc370','#9081d3','#f9bfbd']]
    ],
    lamba:{col:'#76f3de',ust:[80,258,399,580,783,922],alt:[64,250,416,576,752,902]},
    harf:{balikhali:['H','#ffbf67','Balık hali'],kayikhane:['K','#5ce9ef','Kayıkhane'],fener:['F','#f986cc','Fener'],
      bahce:['Ç','#a2e78a','Çay bahçesi'],buzhane:['B','#a7cfff','Buzhane'],vapur:['V','#ffca97','Vapur gişesi']},
    olay:[[155,168],[320,248],[486,165],[669,241],[810,168],[257,343],[558,343],[874,344]],
    is:{yer:'balikhali',hedef:'İsmet’in sandıkları halde bekliyor',rehber:'Günlük iş balık halinde. İsmet’e uğra.'},
    yemek:'kayikhane', susle:'rihtim'
  };
  Object.assign(SEMT_SPR, {
    ismet:{ten:'#c78a64',sac:'#392530',ust:'#edac34',alt:'#274269',sakal:1,kapson:1,sapka:'#ffbe38'},
    nuray:{ten:'#a76d52',sac:'#d0ccd7',ust:'#51c1bb',alt:'#2c355f',uzun:1},
    fikri:{ten:'#d19c7c',sac:'#e0ddeb',ust:'#284271',alt:'#1f2641',sapka:'#dc4146',biyik:1},
    bahce:{ten:'#ddac78',sac:'#38202a',ust:'#cfb582',alt:'#443657',yelek:'#8b384f'},
    buzhane:{ten:'#c5835d',sac:'#14182b',ust:'#6399ce',alt:'#354286',kapson:1},
    vapur:{ten:'#e3ae81',sac:'#e8c68d',ust:'#588793',alt:'#272f61',sapka:'#1a3062',kravat:'#dc4969'}
  });

  SEMT_SUS.rihtim = (o,{t,w,p,sri}) => {
    const ink = '#101632', cream = '#fff5c6', foam = '#8df5ff', red = '#e54a5b';
    const water = (x,y,b,h) => {
      p(x,y,b,h,'#163465');
      for (let i = 0; i < b*h/38; i++) {
        const a = sri(x,x+b-2);
        p(a,sri(y,y+h-1),Math.min(sri(2,19),x+b-a),1,['#265487','#186885','#626197','#367fa4','#2398a2'][i%5]);
      }
      for (let i = x+16; i < x+b-12; i += 51) {
        const color = sri(0,1) ? '#ffbc70' : foam;
        for (let j = 2; j < h-4; j += 3) p(i+sri(-6,1),y+j,sri(2,9),1,color);
        o.isiklar.push({x:i,y:y+h/2,r:42,col:color,a:.28});
      }
    };
    const boat = (x,y,col) => {
      p(x+26,y-24,1,24,ink); p(x+27,y-23,8,4,red); p(x+21,y-11,22,12,ink);
      p(x+23,y-10,18,9,'#e7bc89'); p(x+18,y-12,27,2,col);
      for (let i = 24; i < 40; i += 6) p(x+i,y-8,4,4,cream);
      for (let i = 0; i < 6; i++) p(x+i*2,y+i*2,64-i*4,2,[ink,cream,col,col,ink,'#459dab'][i]);
      p(x+25,y-25,3,2,NEON.a);
    };
    // A low horizon in the gaps between the sheds, with fishing boats at the rail.
    for (const [a,b] of [[0,104],[244,420],[552,816],[906,w]]) {
      for (let x = a; x < b-13; x += 14) {
        const h = sri(7,31);
        p(x,66-h,14,h,'#433f70');
        for (let j = 5; j < h; j += 6) p(x+sri(1,8),66-j,3,2,j%3 ? '#d39ba8' : '#7fa9d3');
      }
      water(a,66,b-a,55);
      boat(a+14,91,'#ce4949');
      if (b-a > 160) boat(b-74,75,'#32c2b6');
      p(a,110,b-a,2,'#ba9379'); p(a,121,b-a,3,ink);
      for (let x = a+5; x < b-6; x += 27) {
        p(x,106,6,17,ink); p(x,107,2,13,'#975d51'); p(x-1,106,8,2,'#e7bb8a');
      }
    }
    // The central canals leave the four bridges and all shop doors clear.
    for (const [a,b] of t.blok) {
      water(a+2,211,b-a-4,24); p(a,234,b-a,3,ink);
      const [x,width] = t.alt.find(([q]) => q>a && q<b);
      for (const [u,v] of [[a,x],[x+width,b]]) {
        water(u,237,v-u,63);
        if (v-u>66) boat(u+3,263,'#e28e45');
        for (let j = u+3; j < v-6; j += 21) {
          p(j,281,5,18,ink); p(j-1,280,7,3,'#af8071'); p(j,287,5,2,cream);
        }
        p(u,297,v-u,3,'#b38a77');
      }
    }
    // Open crates under the fish sign. The fish and floats stay above the walkable path.
    for (let i = -14; i <= 14; i++) {
      const y = Math.round(6*Math.sqrt(1-i*i/196));
      p(172+i,43-y,1,2*y+1,'#216783');
      for (const j of [-1,1]) p(172+i,43+j*y,1,1,foam);
    }
    for (let i = 0; i < 7; i++) p(158-i,43-i,1,2*i+1,foam);
    p(179,41,2,2,cream);
    o.isiklar.push({x:172,y:43,r:42,col:foam,a:.7});
    for (const x of [108,130,193,215,424,518]) {
      for (let i = 0; i < (x%2 ? 2 : 1); i++) {
        const y = 115-9*i;
        p(x,y,21,9,ink); p(x+1,y+1,19,7,'#854038'); p(x+1,y+4,19,2,'#efa369');
        for (let j = 0; j < 3; j++) {
          p(x+2+j*6,y-1-j%2,5,2,foam); p(x+3+j*6,y-1-j%2,1,1,ink);
        }
      }
    }
    for (const x of [51,297,597,799,938]) {
      p(x-7,102,14,14,red); p(x-4,99,8,20,red);
      p(x-4,105,8,8,ink); p(x-1,99,2,6,cream); p(x-1,113,2,6,cream);
      p(x-7,108,3,2,cream); p(x+4,108,3,2,cream);
    }
    // Striped light tower over the keeper's house.
    for (let i = 0; i < 40; i++) {
      const d = 9+(i>>3);
      p(861-d,18+i,d*2,1,i%18<9 ? '#ffe1bd' : red); p(861+d-5,18+i,5,1,'#592845');
    }
    p(843,16,36,3,ink); p(848,4,26,12,ink); p(851,6,20,9,NEON.a);
    for (let i = 0; i < 3; i++) p(849+i*8,6,2,10,ink);
    p(845,2,32,3,red); p(853,0,16,2,red);
    o.isiklar.push({x:861,y:10,r:80,col:'#ffda8b',a:1});
    o.buharlar.push({x:120,y:246},{x:545,y:244});
    o.hareket = (c,time) => {
      const q = (x,y,b,h,col) => { c.fillStyle=col; c.fillRect(Math.round(x),Math.round(y),b,h); };
      // Small wave crests under the quay and rows of shifting mist.
      q(0,380,w,50,'#152754'); q(0,380,w,3,'#ad8271');
      for (let i = 0; i < 128; i++) {
        const x = i*47%w+4*Math.sin(time*2+i);
        q(x,384+i*13%46,4+i%22,1,['#34728e','#293c74','#4a538a','#51acc1'][i%4]);
      }
      for (let i = 0; i < 35; i++) {
        const x = (i*37+time*(6+i%4))%(w+140)-140, y = [48,62,88,161,224,334,357][i%7]+i%11;
        q(x,y,124,5,'rgba(140,221,255,.11)'); q(x+19,y-4,76,12,'rgba(185,227,255,.10)');
      }
      for (let i = 0; i < 6; i++) {
        const x = (75+i*158+time*12)%w, y = 22+12*Math.sin(i+time*.7), dy = Math.round(Math.sin(time*4+i)*2);
        q(x,y,5,2,cream); q(x+4,y,2,1,'#ffa545');
        for (const side of [-1,1]) q(x+1+side*4,y-1+dy,4,1,cream);
      }
    };
  };
}
