'use strict';

// Kulede vuruşların sonuncusunu muhasebe yutar. Ebediye camlarının
// arkasında aynı makine duyulur, her sekiz adımda bir.
const ONERI_PARTISYON = {
  mil: .075, tokmak: .123, cam: .036, son: .082,
  koyu: [0, -1, -5, -6], // Dört ölçüde bir dönen çark.
  cikis: {dagit:[0,4,7,13], baskan:[0,-1,-6,-5], kac:[0,7,9,14]}
};
const Partisyon = {
  cal(id, i, nota, hz) {
    const a=ONERI_PARTISYON, j=i%16, d=(i>>4)%4;
    if (id==='ebediye' && j%8===3) {
      nota(id,hz(110,a.koyu[d]),.96,a.mil,'triangle',-4);
      nota(id,1468,.16,a.cam*.55);
    }
    if(id==='kule') {
      if(j===0 || j===7) {
        const f=hz(110,a.koyu[d]);
        nota(id,f,3.7,a.tokmak);
        nota(id,f*2.71,1.8,a.cam,'triangle',-1);
        nota(id,f*4.03,2.1,a.cam);
      }
      if(j%2===1 && j!==15) nota(id,j%4===1?325:234,.097,a.mil,'triangle',-130);
      if(j===12) nota(id,hz(55,a.koyu[d]+7),.86,a.tokmak,'triangle');
    }
    const yol=a.cikis[id];
    if(yol && j%4===0) {
      const f=hz(165,yol[j/4]+(d===3?-5:0));
      nota(id,f,2.79,a.son);
      nota(id,f*2.006,1.9,a.cam);
      if(j===0) nota(id,f/2,3.6,a.mil,'triangle');
    }
  }
};
