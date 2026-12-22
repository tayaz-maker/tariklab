// Bir oyunu gün gün yazar. Örnek: node araclar/iz.js calis,yemek,grup d
const A = require('../src/engine.js');
const ok=(s,id)=>{const e=A.EYLEMLER.find(x=>x.id===id); return e && A.eylemler(s,e.yer).some(x=>x.id===id);};
const ilk=(s,...ids)=>ids.find(id=>ok(s,id));
const plan=(process.argv[2]||'calis,yemek,grup,dinlen').split(','), ak=process.argv[3]||'u';
const s=A.yeniOyun(7,'alkol'); let g=0;
while(!s.bitti&&g++<40){ while(s.bekleyen.length){const o=A.siradakiOlay(s); A.olayCoz(s,0);} if(s.bitti)break;
  const s0=s.saglik; A.gunBasla(s); const L=[];
  let d=0; while(s.enerji>0&&d++<10){const id=ilk(s,...plan.filter(x=>!s.bugun.includes(x))); if(!id)break; const b=s.saglik; A.eylemYap(s,id,1); L.push(id+(s.saglik-b?('('+(s.saglik-b)+')'):''));}
  const s1=s.saglik; A.aksamBasla(s); A.aksam(s,ak,1); const s2=s.saglik; A.gece(s); const s3=s.saglik;
  console.log(`g${s.gun} sabah ${s0} gün ${s1-s0} akşam ${s2-s1} gece ${s3-s2} => ${s3} | istek ${s.istek} tol ${Math.round(s.tolerans)} mood ${s.mood} en ${s.enerjiMax} | ${L.join(' ')} | ${Object.keys(s.durumlar).join(',')}`);
  while(s.bekleyen.length&&!s.bitti){A.olayCoz(s,0);} if(s.bitti)break; const b=s.saglik; A.yeniGun(s); if(s.saglik-b) console.log('   sabah etkisi', s.saglik-b, (s.sabahNot||[]).join(' / ').slice(0,160)); }
console.log('SON', s.bitti&&s.bitti.id, s.bitti&&s.bitti.gun);
