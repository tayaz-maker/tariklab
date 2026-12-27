'use strict';

if (!SADE) {
  SEMT_YER.yelkovan = {
    w:1024, kapali:false, durak:{x:94, y:200}, yol:-2,
    blok:[[56,308],[370,654],[716,968]], gecit:[[8,56],[308,370],[654,716],[968,1016]],
    renk:{
      gok:['#110d31','#20144b','#321757','#4b256b','#603168','#873566'],
      duvar:['#58648b','#5a5088','#655384','#535478','#4d4374','#3f5f80'],
      kaldirim:['#8481a3','#817d9a','#645e81'], yol:['#443f66','#4a4469','#403b61','#433e61'],
      zemin:'#383456', cizgi:'#afa3c4', golge:'#161437', avlu:'#2c244d'
    },
    ust:[
      [8,52,95,26,null,null,null,null],
      [64,236,109,118,'idare','VAKİT İDARESİ','a',null],
      [312,78,76,39,null,'VEZNE','p',['#dfb8a0','#ffe797','#a48bcd']],
      [399,226,99,113,'hastane','HASTANE','c',null],
      [634,96,83,48,null,'ECZANE','g',['#89ddce','#b4b0ed','#e7d9ec']],
      [742,230,110,115,'karakol','KARAKOL','r',null],
      [978,38,86,19,null,null,null,null]
    ],
    alt:[
      [374,140,'gazete','GAZETE','a',['#f6e8ca','#cd9e75','#d3c7ec','#9885be']],
      [516,134,'arzuhalci','ARZUHALCİ','c',['#849bc3','#e8dabc','#7086b1']],
      [720,74,null,'TERAS','p',['#8e477c','#f7935f','#674c91']],
      [798,166,'kulup','KULÜP 18+','m',['#7e438f','#be418e','#7243ce','#cd8bf0']]
    ],
    lamba:{col:'#a5b5ff', ust:[36,287,392,622,747,955], alt:[70,304,380,648,724,956]},
    harf:{
      idare:['İ','#ffcf7a','Vakit İdaresi'], hastane:['H','#57f5e6','Hastane'], karakol:['K','#ff757c','Karakol'],
      gazete:['M','#f3dda2','Meydan Gazetesi'], arzuhalci:['A','#7bc5fc','Arzuhalci'], kulup:['G','#ff8bc4','Gece kulübü']
    },
    olay:[[251,160],[411,170],[665,168],[910,159],[339,248],[204,338],[579,348],[767,342]],
    is:{yer:'idare', hedef:'Vakit İdaresi’nde dilekçeler birikti', rehber:'Kâtiplik için Vakit İdaresi’ne uğra.'},
    yemek:'hastane', susle:'meydan'
  };

  Object.assign(SEMT_SPR, {
    lutfi:{ten:'#d29876', sac:'#241c32', ust:'#333552', alt:'#242238', kravat:'#ac72ed', mercek:1},
    jale:{ten:'#e1ad88', sac:'#211932', ust:'#cb8d3a', alt:'#373454', uzun:1, canta:'#59324a'},
    munir:{ten:'#c99269', sac:'#ece0da', ust:'#cfb8e7', alt:'#44325e', yelek:'#50426c', biyik:1},
    hastane:{ten:'#9d634c', sac:'#241621', ust:'#dcf0f6', alt:'#4a8a94', uzun:1},
    karakol:{ten:'#ddab84', sac:'#34202e', ust:'#83305b', alt:'#251832', sapka:'#5f284b'},
    kulup:{ten:'#b27e58', sac:'#c169a1', ust:'#412969', alt:'#22192d', kravat:'#ff9b40'}
  });

  SEMT_SUS.meydan = (o, {p, t}) => {
    const siyah = '#100d28', tas = '#a69dbe';
    // Three arcades replace the shop awnings. Keep the actual doors and sign anchors.
    for (const id of ['idare','hastane','karakol']) {
      const {x} = o.yer[id], neon = t.harf[id][1];
      for (let i = 0; i < 13; i++) {
        p(x-108+i*8, 56-i, 216-i*16, 1, i % 3 ? '#69668c' : tas);
      }
      p(x-109,57,218,4,siyah); p(x-109,58,218,1,neon);
      p(x-106,61,212,29,'#564e7c'); p(x-106,81,212,8,'#716a91');
      p(x-106,86,212,38,'#211c40'); p(x-106,87,212,1,neon);
      for (const i of [-96,-68,-37,37,68,96]) {
        p(x+i-8,88,16,35,siyah); p(x+i-6,90,11,31,tas);
        p(x+i-6,90,2,30,'#ded5e1'); p(x+i+1,90,2,30,'#7c7198');
        for (const y of [88,118]) {
          p(x+i-8,y,16,5,'#81799c'); p(x+i-8,y,16,1,'#dbcfcd');
        }
        p(x+i-2,70,4,7,siyah); p(x+i-1,71,2,5,neon);
      }
      // A recessed gate with two brass handles and a fanlight.
      p(x-24,91,48,33,siyah);
      for (const i of [-1,1]) {
        const l = i < 0 ? x-18 : x+1;
        p(l,94,17,30,'#634865'); p(l,95,16,1,neon);
        for (let j=2;j<15;j+=5) p(l+j,98,3,11,'#231a42');
        p(l+2,111,13,10,'#382847'); p(x+i*4,109,2,7,NEON.a);
      }
      for (let i=0;i<3;i++) {
        p(x-23-4*i,121+i*2,46+8*i,2,'#554c75');
        p(x-23-4*i,121+i*2,46+8*i,1,'#c0b5d6');
      }
      o.isiklar.push({x,y:105,r:55,col:neon,a:.42});
    }
    o.pencereler = o.pencereler.filter(q => q.y < 31 || !['idare','karakol','hastane'].some(id => Math.abs(q.x+5-o.yer[id].x)<115));

    // The central display faces the bus stop. The hourglass and clock share the city's time.
    p(56,212,252,88,siyah); p(60,210,244,86,'#66587d'); p(61,210,242,2,tas);
    p(64,215,236,77,siyah); p(67,218,230,71,NEON.c); p(68,219,228,69,'#13265a');
    for (let y=220;y<288;y+=3) p(68,y,228,1,'#131943');
    for (let i=0;i<22;i++) {
      const d = 23-i;
      for (const y of [231+i,274-i]) {
        p(99-d,y,2*d+1,1,'#154474');
        p(98-d,y,2,1,'#b4f8ff'); p(99+d,y,2,1,NEON.c);
      }
      if (i<8) p(99-i,274-i,2*i+1,1,'#ffbc5c');
      if (i>=7) p(100-d,231+i,2*d-1,1,'#ffbc5c');
    }
    for (const y of [226,275]) { p(74,y,51,5,'#a34056'); p(74,y,51,2,'#ffd474'); }
    const cv = o.cv.getContext('2d');
    ptext(cv,'YELKOVAN',138,228,'#c0fbff',2); ptext(cv,'MEYDANI',216,228,'#ff94bb',2);
    p(135,242,153,1,NEON.c); ptext(cv,'RESMİ VAKİT',148,277,'#8ecbf4');
    for (const x of [82,190,280]) o.isiklar.push({x,y:271,r:68,col:NEON.c,a:.4});

    // Newspaper stacks, the writer's desk, and violet velvet ropes outside the club.
    for (let x=385;x<490;x+=23) {
      const y = 214+x%11;
      for (let j=y;j<232;j+=3) { p(x,j,20,2,'#d6cede'); p(x+1,j,4,2,'#655979'); }
      p(x+10,y,2,233-y,'#a47953');
    }
    p(540,224,88,6,'#855265'); p(546,230,5,5,siyah); p(616,230,5,5,siyah);
    p(562,207,16,13,'#e6dec9'); p(555,217,30,7,siyah); p(559,219,22,2,tas);
    for (let i=0;i<7;i++) {
      const x=737+35*i;
      p(x,217,3,18,'#ab608c'); p(x-1,214,5,4,'#ffb75d');
      if (i<6) for (let j=0;j<35;j++) p(x+j,219+Math.round(6*Math.sin(Math.PI*j/35)),1,2,NEON.m);
    }
    o.hareket = (c,an) => {
      const saat = saatYaz(G.dk);
      ptext(c,saat,176,251,'#fff8d6',3);
      for (let i=0;i<4;i++) {
        c.fillStyle = '#ffcf76';
        c.fillRect(99,253+((an*12+i*4)%14|0),1,2);
        c.fillStyle = '#ff70ab'; c.fillRect(251+i*9,282-i*2,6,1+i*2);
      }
      c.fillStyle='rgba(109,233,255,.14)'; c.fillRect(68,219+(an*14%66|0),228,2);
    };
  };
}
