const A=require('../src/engine.js');
// akilliAyik benzeri oyuncu: sınav gecelerinde kayma oranı (dalga becerisi m)
const ok=(s,id)=>{const e=A.EYLEMLER.find(x=>x.id===id); return e&&A.eylemler(s,e.yer).some(x=>x.id===id);}; const ilk=(s,...ids)=>ids.find(id=>ok(s,id));
function eylem(s){ if(s.bugun.length===0&&s.yoksunluk>=0.6&&ok(s,'amatem'))return 'amatem'; if(!s.bugun.some(x=>x==='calis')&&ok(s,'calis'))return 'calis'; if(ok(s,'yemek')&&s.para>150)return 'yemek'; if(s.istek>=50&&ok(s,'dalga'))return 'dalga'; if(s.istek>=40&&ok(s,'grup'))return 'grup'; if(ok(s,'partner'))return 'partner'; return ilk(s,'yuruyus','dalga','dinlen','aileara');}
for(const m of [0.8,1.0,1.2]){ let gecti=0,kaldi=0,N=300,temiz=0,ist=0,say=0;
 for(let i=0;i<N;i++){const s=A.yeniOyun(9000+i,'alkol'); let g=0;
  while(!s.bitti&&g++<60){ while(s.bekleyen.length)A.olayCoz(s,0); if(s.bitti)break; A.gunBasla(s); let d=0; while(s.enerji>0&&d++<10){const id=eylem(s); if(!id||!A.eylemYap(s,id,m))break; for(const mm of s.gelen) if(mm.cevap==null){const op=A.mesajSecenek(s,mm); A.mesajCevapla(s,mm.no,Math.max(0,op.findIndex(x=>!x.kapali)));}}
   A.aksamBasla(s); const sv=s.sinav&&s.sinav.aktif; if(sv){ist+=s.istek;say++;} const k0=s.kayma; A.aksam(s,'d',m); if(sv){ if(s.kayma>k0)kaldi++; else gecti++; } A.gece(s); while(s.bekleyen.length&&!s.bitti)A.olayCoz(s,0); if(s.bitti)break; A.yeniGun(s);} if(s.bitti.id==='temiz')temiz++; }
 console.log(`m=${m}: sınav ${say} (koşu başı ${(say/N).toFixed(1)}), ort istek ${(ist/say).toFixed(0)}, geçti ${gecti} kaldı ${kaldi} (%${(100*kaldi/(say||1)).toFixed(0)}), temiz son %${(100*temiz/N).toFixed(0)}`); }
