const A = require('../src/engine.js');
let bs=7; const r=()=>{bs=(bs*1664525+1013904223)>>>0;return bs/4294967296;};
const top={}, tekrarRun={}; let N=0, olaySay=0;
for (const md of ['alkol','esrar','kokain','bahis']) for (let t=0;t<30;t++){
  const s=A.yeniOyun(100+t, md); N++; const say={};
  let g=0;
  while(!s.bitti && g++<40){
    while(s.bekleyen.length){const o=A.siradakiOlay(s); say[o.id]=(say[o.id]||0)+1; olaySay++; A.olayCoz(s, Math.floor(r()*o.sec.length));}
    if(s.bitti)break;
    A.gunBasla(s);
    let d=0; while(s.enerji>0&&d++<10){const y=['ev','is','sosyal','destek','park'][Math.floor(r()*5)]; const L=A.eylemler(s,y); if(!L.length)continue; A.eylemYap(s,L[Math.floor(r()*L.length)].id,1);
      for(const m of s.gelen) if(m.cevap==null){const op=A.mesajSecenek(s,m); let i=op.findIndex(x=>!x.kapali); A.mesajCevapla(s,m.no,Math.max(0,i));}}
    A.aksamBasla(s); A.aksam(s, r()<0.6?'d':'k', 1); A.gece(s);
    while(s.bekleyen.length&&!s.bitti){const o=A.siradakiOlay(s); say[o.id]=(say[o.id]||0)+1; olaySay++; A.olayCoz(s, Math.floor(r()*o.sec.length));}
    if(s.bitti)break; A.yeniGun(s);
  }
  for(const [k,v] of Object.entries(say)){ top[k]=(top[k]||0)+v; if(v>=3) tekrarRun[k]=(tekrarRun[k]||0)+1; }
}
console.log('koşu',N,'koşu başı olay',(olaySay/N).toFixed(1));
console.log('en sık:',Object.entries(top).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([k,v])=>k+':'+(v/N).toFixed(1)).join(' '));
console.log('bir koşuda 3+ kez çıkan:',Object.entries(tekrarRun).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+':'+v).join(' '));
