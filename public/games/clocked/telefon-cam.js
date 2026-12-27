'use strict';

// Dakkafon'un sabit piksel resimleri bir kere çizilir. Oyunun rastgele
// sayılarını, saatini ve çizim döngüsünü kullanmazlar.
const TelefonCam = (() => {
  if (SADE) return;

  function tuval(w,h) {
    const c=document.createElement('canvas');
    c.width=w;
    c.height=h;
    c.setAttribute('aria-hidden','true');
    const ctx=c.getContext('2d');
    function boya(x,y,gen,yuk,renk) {
      ctx.fillStyle=renk;
      ctx.fillRect(x,y,gen,yuk);
    }
    function ciz(x,y,u,v,renk) {
      const n=Math.max(Math.abs(u-x),Math.abs(v-y));
      for(let i=0;i<=n;i++) {
        boya(Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n),1,1,renk);
      }
    }
    return {c,boya,ciz};
  }

  const gece='#100e30',beyaz='#fff9da',sari='#ffca49',mor='#684994';
  function simge(id) {
    const {c,boya:p,ciz:l}=tuval(24,24);
    function kutu(x,y,w,h,renk) {
      p(x+1,y,w-2,h,renk);
      p(x,y+1,w,h-2,renk);
    }
    switch(id) {
      case 'mesaj':
        kutu(1,5,22,16,'#a45147');
        p(2,5,20,14,sari);
        p(2,5,20,3,beyaz);
        for(let i=0;i<8;i++) p(2+i,7+i,20-2*i,2,'#ffe8a3');
        for(const x of [2,21]) {
          l(x,7,11,14,'#bc5650');
          l(x,18,7+(x===2?1:8),13,'#e88924');
        }
        kutu(16,2,7,7,'#f92b63');
        p(18,3,3,1,'#ff99a9');
        break;
      case 'rehber':
        kutu(4,2,16,20,'#127375');
        p(5,2,14,18,'#46e7ac');
        p(20,5,2,4,sari); p(20,11,2,4,'#ed5985');
        for(let y=5;y<=17;y+=4) p(2,y,5,2,beyaz);
        kutu(9,5,4,6,gece);
        l(10,10,14,15,gece); l(11,10,14,14,gece);
        kutu(13,13,5,4,gece);
        break;
      case 'evakit':
        p(10,1,2,6,'#ffe1b9'); p(12,1,6,3,'#ff4c73');
        for(let i=0;i<5;i++) p(10-i*2,5+i,4+i*4,1,'#ffc17d');
        p(1,10,22,2,beyaz);
        for(let x=3;x<22;x+=5) {p(x,12,3,6,'#e47d6b');p(x,12,2,6,beyaz);}
        p(2,18,20,2,'#ffc17d');p(1,20,22,2,'#cb4d61');
        break;
      case 'hesap':
        kutu(3,1,18,22,'#2e6eae');
        kutu(3,1,18,20,'#67deff');
        p(5,3,14,6,gece);
        for(let x=8;x<=16;x+=4) p(x,5,2,2,'#53efb5');
        for(let y=11;y<=17;y+=3) {
          for(let x=5;x<=14;x+=4) p(x,y,3,2,'#25448c');
        }
        p(17,11,2,8,'#db375d');
        break;
      case 'isler':
        for(let i=0;i<10;i++) {
          p(2+i,6-Math.floor(i/2),1,5,'#ffce6b');
          p(12+i,2+Math.floor(i/2),1,5,'#ffab4d');
          p(2+i,7+Math.floor(i/2),1,12,'#e58134');
          p(12+i,11-Math.floor(i/2),1,12,'#ad4950');
        }
        l(3,6,11,10,'#ffe3a5'); l(12,10,21,6,sari);
        for(let i=0;i<3;i++) l(7+i,5,16+i,9,beyaz);
        p(16,9,3,5,beyaz);p(4,12,5,4,'#fff3ca');p(5,13,2,1,'#7c4345');
        break;
      case 'gun':
        kutu(4,4,16,16,'#ac2d76');kutu(2,6,20,12,'#f15388');
        kutu(6,2,12,20,'#ff74a0');kutu(4,6,16,12,'#ff74a0');
        kutu(7,5,10,14,beyaz);kutu(5,7,14,10,beyaz);
        p(11,6,2,7,gece);p(12,11,5,2,gece);p(11,11,2,2,'#e32e68');
        p(2,3,3,2,sari);p(19,3,3,2,sari);
        break;
      case 'kupon':
        kutu(1,5,22,15,'#9a4270');p(2,5,20,13,'#ff5a71');
        p(3,6,18,1,'#ffbb8a');
        for(let y=6;y<18;y+=3) p(16,y,1,2,gece);
        p(5,8,3,3,beyaz);p(11,14,3,3,beyaz);
        l(6,15,12,9,beyaz);l(7,15,13,9,beyaz);
        p(1,10,2,3,gece);p(21,10,2,3,gece);
        break;
      case 'haber':
        kutu(1,6,22,15,'#927bbe');
        p(1,6,3,13,'#c1b0da');p(5,3,17,17,'#fff6e2');
        p(7,5,13,2,'#283160');p(7,9,6,6,'#d45477');
        p(7,13,6,2,'#8a3b6c');p(10,10,2,2,sari);
        for(let y=9;y<16;y+=2) p(14,y,6,1,mor);
        p(7,17,13,1,mor);
        break;
      case 'atlas':
        for(let x=0;x<21;x++) {
          const z=x<7?6-Math.floor(x/2):x<14?3+Math.floor((x-7)/2):6-Math.floor((x-14)/2);
          p(2+x,z,1,15,x<7?'#42ddca':x<14?'#259cbd':'#91ef99');
        }
        l(2,11,9,14,beyaz);l(9,14,20,8,beyaz);l(16,9,19,18,'#3a9ee5');
        kutu(7,1,10,9,'#fa4369');
        for(let i=0;i<5;i++) p(7+i,9+i,10-2*i,1,'#fa4369');
        kutu(10,3,4,4,beyaz);
        break;
      case 'conk':
        kutu(3,2,18,21,'#663e78');p(5,17,16,4,'#ffce8e');
        p(6,18,14,1,beyaz);p(4,1,16,16,'#ae72ef');
        p(5,1,2,16,'#7641ab');p(9,4,9,1,'#eea8ea');p(9,12,9,1,'#eea8ea');
        p(12,6,3,5,sari);p(11,7,5,3,sari);p(15,17,3,6,'#e43d70');
        break;
      case 'liste': // Buruşuk kâğıt, üç satır, biri çizilmiş.
        kutu(4,2,16,21,'#a9764f');p(4,1,15,20,'#ffe9bd');p(16,1,3,3,'#d9ab78');
        for(let y=6;y<=16;y+=5) {p(6,y-1,3,3,'#c2466f');p(7,y,1,1,'#ffe9bd');p(11,y,6,1,'#5b3c54');}
        l(5,6,17,6,'#e43d70');l(5,7,17,7,'#e43d70');
        l(20,9,14,20,gece);l(21,10,15,21,sari);p(14,20,1,1,beyaz);
        break;
      case 'kol': // Yanan yeşil rakamlı bilek.
        p(0,8,24,10,'#8f4f3c');p(0,8,24,8,'#dc9a72');p(0,8,24,2,'#f6c69a');
        kutu(3,6,18,13,'#0c3b33');kutu(4,7,16,11,'#0a1c2c');
        l(5,13,8,13,'#5dffa0');l(8,13,10,9,'#5dffa0');l(10,9,13,16,'#5dffa0');l(13,16,14,12,'#5dffa0');l(14,12,18,12,'#5dffa0');
        p(20,3,2,2,'#ff5c7f');p(18,3,1,1,'#ff5c7f');p(19,2,1,1,'#ff5c7f');p(21,2,2,1,'#ff5c7f');p(20,5,1,1,'#ff5c7f');
        break;
    }
    return c;
  }

  // Alçak çatılar. Ekranın geri kalanında okunaklılık için düz renk kalır.
  function mahalle() {
    const {c,boya:p}=tuval(216,66);
    c.id='telUfuk';
    for(let x=0;x<216;x+=12) {
      const y=22+Math.floor(x*11%37/2);
      p(x,y,12,66-y,'#3c295e');
      for(let i=0;i<3;i++) p(x+1+i*4,y+3,2,2,'#815481');
    }
    for(let x=0;x<216;x+=18) {
      const y=29+x*3%25;
      p(x,y,18,66-y,'#161839');p(x+2,y-4,4,4,'#161839');
      p(x,y,18,1,'#694777');
      if(x%36===0) {p(x+12,y-13,1,13,'#181433');p(x+8,y-10,9,1,'#181433');}
      for(let i=0;i<3;i++) for(let j=0;j<4;j++) {
        const r=(x+i*3+j*7)%11;
        p(x+2+i*5,y+3+j*6,3,3,r===1?'#ff9661':r===4?'#69a9bf':'#352856');
      }
    }
    return c;
  }
  function catlak() {
    const {c,ciz:l}=tuval(68,74);
    c.id='telCatlak';
    const yollar=[
      [[67,18],[51,22],[43,29],[37,30],[29,40],[14,43],[0,53]],
      [[56,0],[49,10],[51,22],[54,29],[53,35],[61,44],[64,56],[59,73]],
      [[67,42],[62,42],[54,31],[43,29],[39,23],[27,20],[21,14]],
      [[43,29],[44,37],[37,44],[35,54],[29,60]],
      [[58,20],[53,27],[46,27],[42,23],[38,26]],
      [[51,22],[45,21],[43,19],[33,15]],
    ];
    for(const yol of yollar) for(let i=1;i<yol.length;i++) l(...yol[i-1],...yol[i],'#c6eaff');
    return c;
  }
  document.addEventListener('DOMContentLoaded',()=>{
    const d=$('defterPencere');
    if(d?.classList.contains('dakkafon')) d.append(mahalle(),catlak());
  });
  return {simge};
})();
