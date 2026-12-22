// Eski sürümün kaydı yeni motorda sürüyor mu? Yayından önce çalıştır.
//   mkdir -p $ESKI && for f in engine icerik argo; do git show origin/main:src/games/addicted/src/$f.js > $ESKI/$f.js; done
//   node src/games/addicted/araclar/eskikayit.js $ESKI
const path=require('path');
const E=require(process.argv[2]?path.resolve(process.argv[2],'engine.js'):'../src/engine.js'); const A=require('../src/engine.js');
let hata=0, n=0;
for(const md of Object.keys(E.IC.MADDELER)) for(let t=1;t<=6;t++){
  let bs=t*31+md.length; const r=()=>{bs=(bs*1664525+1013904223)>>>0;return bs/4294967296;};
  const s0=E.yeniOyun(t*77,md,'deniz',{ad:'T',gecmis:['plaza','kurye','mezun','muzisyen','mahalle'][t%5],huylar:['sakin','kaygili']});
  const gunHedef=2+t*3; let g=0;
  const oyna=(M,s,limit)=>{ let g=0; while(!s.bitti&&g++<limit){ while(s.bekleyen.length)M.olayCoz(s,Math.floor(r()*M.siradakiOlay(s).sec.length)); if(s.bitti)break; M.gunBasla(s); let d=0; while(s.enerji>0&&d++<12){const y=['ev','is','sosyal','destek','park','bakkal'][Math.floor(r()*6)]; const L=M.eylemler(s,y); if(!L.length)continue; M.eylemYap(s,L[Math.floor(r()*L.length)].id,1); for(const m of s.gelen) if(m.cevap==null){const op=M.mesajSecenek(s,m); M.mesajCevapla(s,m.no,Math.max(0,op.findIndex(x=>!x.kapali)));}} if(s.bitti)break; M.aksamBasla(s); if(M.sesSecenek&&s.faz==='aksam'){ for(const tur of [1,2]){const op=M.sesSecenek(s,tur); M.sesKonus(s,tur,op[Math.floor(r()*op.length)].id);} } M.aksam(s,['d','d','k','u'][Math.floor(r()*4)],1); M.gece(s); while(s.bekleyen.length&&!s.bitti)M.olayCoz(s,0); if(s.bitti)break; M.yeniGun(s);} };
  oyna(E,s0,gunHedef);
  // farklı fazlarda kaydet
  if(!s0.bitti && t%2){ while(s0.bekleyen.length)E.olayCoz(s0,0); if(!s0.bitti){E.gunBasla(s0); if(t%3===0){E.aksamBasla(s0);} } }
  const s=A.rpgHazirla(JSON.parse(JSON.stringify(s0))); n++;
  try{ if(s.faz==='gun'){ A.aksamBasla(s); } if(s.faz==='aksam'){ const op=A.sesSecenek(s,1); A.sesKonus(s,1,op[0].id); A.aksam(s,'d',1); A.gece(s); while(s.bekleyen.length&&!s.bitti)A.olayCoz(s,0); if(!s.bitti)A.yeniGun(s);} A.saglikTavan(s); oyna(A,s,40); if(!s.bitti) throw new Error('bitmedi'); }
  catch(e){ hata++; if(hata<5) console.log('HATA',md,t,'gün',s.gun,'faz',s.faz,e.stack.split('\n').slice(0,3).join(' | ')); }
}
console.log('eski kayıt', n, 'hata', hata);
process.exit(hata?1:0);
