'use strict';

// İki açık galeri havuz kıyısında, turnikeler çatı merdiveninin başında.
// Eşikler doğrudan kapı konumuna oturur. Hareket alanı ve kuraya dokunulmaz.
const ONERI_GECIT = {
  yan: 71,          // Galerinin yarı genişliği. İki yanda su görünür.
  gecis: 21,        // Ortada iki kişinin yan yana geçeceği açıklık.
  baski: 2.8,       // Bir yaprağın iki silindir arasından geçişi, saniye.
  tarama: 3.6,      // Kontrol kapısındaki ışığın bir gidiş dönüşü.
};

const Gecitler = (() => {
  const a = ONERI_GECIT;
  const gece = '#101d3d', golge = '#224668', petrol = '#145071', su = '#70fff4';
  const tas = '#e8f5f7', ak = '#fbfff6', gumus = '#9bbaca', altin = '#ffd491';
  const bronz = '#a06c54', mercan = '#ff866c', murekkep = '#442b54';
  let kat;

  // Girişler bir kez çizilir. Üstlerinde yalnız kâğıt ve ışık hareket eder.
  function kur() {
    kat = mk(MAP.w, MAP.h);
    const c = kat.getContext('2d');
    function p(x,y,w,h,renk) {
      c.fillStyle = renk;
      c.fillRect(x,y,w,h);
    }
    function yuvarlak(x,y,r,renk) {
      for (let i=-r; i<=r; i++) {
        const u = Math.round(Math.sqrt(r*r-i*i));
        p(x-u,y+i,2*u+1,1,renk);
      }
    }
    function levha(x,y,s,renk,k=2) {
      const w = ptextW(s,k), b = x-(w>>1);
      p(b-8,y-7,w+16,5*k+11,gece);
      p(b-7,y-6,w+14,1,renk);
      p(b-7,y+5*k+2,w+14,1,renk);
      ptext(c,s,b,y,renk,k);
    }
    function sutun(x,y,h,renk) {
      p(x-5,y,11,h,gece);
      p(x-4,y,9,h,gumus);
      p(x-4,y,6,h,tas);
      p(x-3,y,1,h,ak);
      p(x,y+5,2,h-10,renk);
      for (const v of [y,y+h-6]) {
        p(x-7,v,15,6,golge);
        p(x-6,v,13,4,tas);
        p(x-6,v+2,13,1,altin);
        p(x-3,v+4,7,1,renk);
      }
    }
    function esik(x,y,renk) {
      // Pirinç kakma ve ışıklı köşeler, oyuncunun ayaklarını çevreler.
      for (let i=-8; i<=8; i++) {
        const w = 21-Math.abs(i)*2;
        p(x-w,y+i,w*2+1,1,golge);
        p(x-w+2,y+i,w*2-3,1,Math.abs(i)===7 ? altin : gece);
        p(x-w,y+i,2,1,renk);
        p(x+w-1,y+i,2,1,renk);
      }
      for (let i=-4; i<=4; i++) {
        const w = 8-2*Math.abs(i);
        p(x-w,y+i,w*2+1,1,renk);
      }
      for (const d of [-1,1]) isikCiz(c,x+d*17,y,12,renk,.4);
    }
    function matbaa(x,y) {
      // İki renkli baskı makinesi, kâğıt bobini ve pirinç volan.
      p(x-16,y-14,33,30,murekkep);
      p(x-11,y-11,20,20,ak);
      for (const v of [-10,-3,5]) {
        p(x-15,y+v,27,5,gece);
        p(x-14,y+v+1,25,2,v===-3?mercan:gumus);
        p(x-13,y+v+1,22,1,v===-3?altin:tas);
      }
      for (const [r,renk] of [[7,gece],[6,altin],[5,bronz],[4,murekkep]]) {
        yuvarlak(x+10,y+4,r,renk);
      }
      p(x+10,y-1,1,10,altin);
      p(x+5,y+4,11,1,altin);
      yuvarlak(x+10,y+4,2,ak);
      p(x-15,y+10,17,4,altin);
      for (let i=0; i<4; i++) p(x-14+i*4,y+10,2,3,i%2?mercan:petrol);
    }
    function dosyalar(x,y) {
      // Sırtları mühürlü ciltler, numaratörlü dört çekmece.
      p(x-17,y-14,35,30,'#153b54');
      for (let i=0; i<7; i++) {
        const u = x-15+i*4, h = 8+(i*5)%6;
        p(u,y-h,3,h,[su,'#b0bacd',altin,'#58bcbd'][i%4]);
        p(u,y-5,3,1,petrol);
        p(u+1,y-3,1,1,ak);
      }
      for (const u of [x-16,x]) for (const v of [y+2,y+9]) {
        p(u,v,15,6,'#3d7586');
        p(u+1,v,13,1,'#5499a2');
        p(u+5,v+2,5,3,gece);
        p(u+6,v+2,3,2,altin);
      }
      p(x-17,y,35,1,altin);
    }
    function ciltPresi(x,y) {
      // Vida, deri kapak ve yan yana dikilmiş formalar.
      p(x-17,y-14,35,30,murekkep);
      for (const u of [-13,12]) {
        p(x+u,y-7,3,20,bronz);
        p(x+u,y-7,1,20,altin);
      }
      p(x-14,y-10,30,3,altin);
      p(x-1,y-14,4,17,gumus);
      for (let i=-14; i<=0; i+=3) p(x-1,y+i,3,1,gece);
      p(x-7,y-14,15,2,altin);
      p(x-10,y+1,21,12,mercan);
      p(x-7,y+4,18,7,ak);
      for (let i=0;i<3;i++) p(x-6,y+5+i*2,15,1,'#ceb69c');
      for (let i=0;i<4;i++) p(x-9,y+3+i*3,1,1,ak);
      p(x-16,y+13,33,3,bronz);
    }
    function muhur(x,y) {
      // Daire mührü ve üst üste izin kâğıtları.
      p(x-17,y-14,35,30,'#153b54');
      for (let i=0;i<3;i++) {
        p(x-14+i*2,y+12-i*3,23,3,gumus);
        p(x-14+i*2,y+12-i*3,23,2,ak);
      }
      p(x+11,y+8,5,6,mercan);
      p(x+12,y+8,3,2,altin);
      yuvarlak(x,y-9,5,bronz);
      yuvarlak(x-1,y-10,4,altin);
      p(x-2,y-6,5,8,altin);
      p(x-7,y,15,4,bronz);
      p(x-6,y,13,1,altin);
      p(x-8,y+4,17,1,mercan);
    }
    function galeri(yer,baski) {
      const {x,y} = yer, w = a.yan, renk = baski ? altin : su;
      // Ortası açık kemer. Arkadaki iki vitrini ışıklı bir saçak birleştirir.
      p(x-w-3,y-49,2*w+7,55,'#29618434');
      for (const d of [-1,1]) {
        const u = x+d*45;
        p(u-23,y-46,47,48,gece);
        p(u-20,y-44,41,42,baski ? '#763c55' : '#1d6978');
        p(u-19,y-43,39,1,renk);
        const tezgah = baski ? (d<0 ? matbaa : ciltPresi) : (d<0 ? dosyalar : muhur);
        tezgah(u,y-24);
        for (let i=0; i<18; i++) {
          p(u+11-i,y-43+2*i,3,2,'#d9ffff1d');
          p(u+16-i,y-43+2*i,1,2,'#d9ffff21');
        }
        p(u-23,y-6,47,5,tas);
        p(u-23,y-4,47,1,altin);
        p(u-23,y-1,47,3,petrol);
        for (const v of [w-4,a.gecis+2]) sutun(x+d*v,y-46,50,renk);
        // Mermer kapının ışıklı iç pervazı.
        p(x+d*15-1,y-39,3,35,petrol);
        p(x+d*15,y-39,1,35,renk);
        for (let i=0; i<9; i++) {
          const b = x+d*(i+8);
          p(b,y-45+(i>>1),1,2,golge);
          p(b,y-44+(i>>1),1,1,renk);
        }
        isikCiz(c,u,y-38,22,renk,.19);
      }
      esik(x,y,renk);
      p(x-w,y-66,2*w+1,21,gece);
      p(x-w-2,y-68,2*w+5,4,tas);
      p(x-w,y-65,2*w+1,1,renk);
      p(x-w,y-46,2*w+1,2,petrol);
      p(x-w+1,y-46,2*w-1,1,renk);
      for (const d of [-1,1]) {
        const u = x+d*(w-8);
        for (let j=-4; j<=4; j++) {
          const r = 4-Math.abs(j);
          p(u-r,y-55+j,r*2+1,1,renk);
        }
        isikCiz(c,u,y-55,15,renk,.5);
      }
      levha(x,y-59,yer.ad.toLocaleUpperCase('tr'),renk);
      // Yansıma havuzundaki kırık ışık.
      for (let i=0; i<23; i++) {
        const u = x+(i*37)%119-60;
        p(u,y+42+(13*i)%45,3+i%9,1,baski?'#ffce964c':'#98ffff61');
      }
    }

    function kontrol(yer) {
      const {x,y} = yer, renk = '#ffe1a9';
      const w = 52;
      // Geri çekilmiş cam, çift geçit ve kulenin daralan bakır katları.
      p(x-w,y-99,2*w+1,80,gece);
      p(x-w+3,y-96,2*w-5,75,tas);
      p(x-w+8,y-92,2*w-15,70,'#16375b');
      for (let i=-4; i<=4; i++) {
        const u=x+i*8, h=48-Math.abs(i)*7;
        p(u-3,y-62-h,7,h,gece);
        p(u-2,y-61-h,4,h-2,bronz);
        p(u-2,y-61-h,1,h-2,altin);
        for (let j=2; j<h-4; j+=5) p(u,y-62-j,2,2,su);
      }
      p(x,y-120,1,14,altin);
      yuvarlak(x,y-119,2,ak);
      isikCiz(c,x,y-119,15,altin,.5);
      for (const d of [-1,1]) {
        sutun(x+d*(w-5),y-95,77,altin);
        const u = x+d*29;
        p(u-10,y-41,21,26,gece);
        for (let i=-2; i<=2; i++) p(u+i*4,y-39,2,23,gumus);
        p(u-5,y-31,11,26,gece);
        p(u-4,y-30,9,23,gumus);
        p(u-3,y-29,5,21,tas);
        p(u-3,y-28,7,6,gece);
        p(u-2,y-27,5,2,su);
        p(u-4,y-12,9,1,altin);
        isikCiz(c,u,y-25,12,su,.5);
        p(x+d*15-1,y-39,3,31,gece);
        p(x+d*15,y-39,1,29,altin);
      }
      // Sağ üstte saatler var. Levha, kulenin solundan sarkar.
      const b = x-65, [ust,alt] = yer.ad.toLocaleUpperCase('tr').split(' ');
      p(b-31,y-79,56,4,gece);
      p(b-30,y-78,55,1,altin);
      for (const u of [-19,19]) p(b+u,y-75,2,9,bronz);
      p(b-29,y-68,59,44,gece);
      levha(b,y-60,ust,renk);
      levha(b,y-40,alt,renk);
      // Kırmızı nöbet ibresi.
      p(x-29,y-61,67,19,gece);
      for (let i=-4;i<=4;i++) {
        const h = Math.abs(i)%2 ? 3 : 6;
        p(x+i*6,y-58,2,h,su);
      }
      for (let i=0;i<=12;i++) p(x+i,y-46-i,2,2,mercan);
      yuvarlak(x,y-46,3,altin);
      esik(x,y,renk);
      // Çatıya giden merdiven, nöbet kapısından ayrı seçilsin.
      levha(EB_YER.teras.x+7,EB_YER.teras.y-57,'ÇATI',su);
    }

    galeri(EB_YER.matbaa,true);
    galeri(EB_YER.ruhsat,false);
    kontrol(EB_YER.turnike);
  }
  return function ciz(c,cx,cy) {
    if (!kat) kur();
    c.drawImage(kat,cx,cy,VW,VH,cx,cy,VW,VH);
    if (azHareket) return;
    const m=EB_YER.matbaa, n=EB_YER.turnike;
    if (Math.abs(m.x-cx-VW/2)<VW/2+a.yan) {
      const x=m.x-45, y=m.y-24;
      c.fillStyle=ak;
      c.fillRect(x-10,y+1,11,4);
      c.fillStyle=murekkep;
      c.fillRect(x-9,y+1+Math.floor(T/a.baski%1*4),8,1);
    }
    if (n.x+34>=cx && n.x-34<cx+VW) {
      const y=n.y-28+Math.round(6*Math.cos(T*Math.PI*2/a.tarama));
      c.fillStyle=su;
      c.fillRect(n.x-13,y,27,1);
      isikCiz(c,n.x,y,13,su,.25);
    }
  };
})();
