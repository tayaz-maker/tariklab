// Gerilim eğrisi: gün gün akşam isteği, kayma olasılığı, sağlık; farklı oyuncu tipleri
const A = require('../src/engine.js');
let bs=11; const r=()=>{bs=(bs*1664525+1013904223)>>>0;return bs/4294967296;};
const ok=(s,id)=>{const e=A.EYLEMLER.find(x=>x.id===id); return e && A.eylemler(s,e.yer).some(x=>x.id===id);};
const ilk=(s,...ids)=>ids.find(id=>ok(s,id));
const BOT={
 insan:{ // makul ama mükemmel olmayan oyuncu
  eylem(s){ if(!s.bugun.includes('calis')&&ok(s,'calis')&&r()<0.9) return 'calis'; if(ok(s,'yemek')&&r()<0.6) return 'yemek';
    const hv=['partner','yuruyus','dalga','grup','dinlen','gitar','aileara','kaan','bar','kosu','oku'].filter(x=>ok(s,x)); return hv[Math.floor(r()*hv.length)]; },
  aksam:(s)=> s.istek>=75?'k':'d', olay:(s,o)=>{const l=o.sec.map((x,i)=>x.kapali?-1:i).filter(i=>i>=0); return l[Math.floor(r()*l.length)];} },
 ayik:{ eylem(s){ if(!s.bugun.includes('calis')&&ok(s,'calis')) return 'calis'; if(ok(s,'yemek')&&s.para>150) return 'yemek'; if(s.istek>=50&&ok(s,'dalga')) return 'dalga'; if(s.istek>=40&&ok(s,'grup')) return 'grup'; if(ok(s,'partner')) return 'partner'; return ilk(s,'yuruyus','dalga','dinlen','aileara'); },
  aksam:()=>'d', olay:(s,o)=>0 },
 agir:{ eylem:(s)=>ilk(s,'calis','yemek','dinlen','yuruyus'), aksam:()=>'u', olay:()=>0 },
 agirBakimli:{ eylem(s){ if(ok(s,'calis')&&!s.bugun.includes('calis')) return 'calis'; if(ok(s,'yemek')) return 'yemek'; if(ok(s,'dinlen')) return 'dinlen'; return ilk(s,'yuruyus','hekim'); }, aksam:()=>'u', olay:()=>0 },
};
function kos(bot,md,N){
  const gun=[]; let bitis=0; const son={};
  for(let i=0;i<N;i++){ const s=A.yeniOyun(3000+i,md); let g=0;
    while(!s.bitti&&g++<60){ while(s.bekleyen.length) A.olayCoz(s,bot.olay(s,A.siradakiOlay(s))); if(s.bitti)break; A.gunBasla(s);
      let d=0; while(s.enerji>0&&d++<12){const id=bot.eylem(s); if(!id||!A.eylemYap(s,id,1))break; for(const m of s.gelen) if(m.cevap==null){const op=A.mesajSecenek(s,m); A.mesajCevapla(s,m.no,Math.max(0,op.findIndex(x=>!x.kapali)));}}
      A.aksamBasla(s); const G=gun[s.gun]=gun[s.gun]||{n:0,ist:0,sag:0,kay:0,yuk:0,mood:0,e:0}; G.n++; G.ist+=s.istek; G.sag+=s.saglik; G.mood+=s.mood; G.e+=s.enerjiMax; if(s.istek>=60)G.yuk++;
      const k0=s.kayma; A.aksam(s,bot.aksam(s),1); if(s.kayma>k0)G.kay++; A.gece(s);
      while(s.bekleyen.length&&!s.bitti) A.olayCoz(s,bot.olay(s,A.siradakiOlay(s))); if(s.bitti)break; A.yeniGun(s); }
    bitis+=s.bitti.gun; son[s.bitti.id]=(son[s.bitti.id]||0)+1; }
  return {gun,bitis:bitis/N,son};
}
const md=process.argv[2]||'alkol', N=+process.argv[3]||200;
for(const [ad,bot] of Object.entries(BOT)){ const R=kos(bot,md,N);
  console.log(`\n== ${ad} (${md}) bitiş gün ${R.bitis.toFixed(1)} son ${JSON.stringify(R.son)}`);
  const row=(f)=>R.gun.map((G,i)=>G?String(Math.round(f(G))).padStart(3):'').join('');
  console.log('gun  '+R.gun.map((G,i)=>G?String(i).padStart(3):'').join(''));
  console.log('istek'+row(G=>G.ist/G.n)); console.log('>=60%'+row(G=>100*G.yuk/G.n)); console.log('kay% '+row(G=>100*G.kay/G.n)); console.log('sagl '+row(G=>G.sag/G.n)); console.log('mood '+row(G=>G.mood/G.n)); console.log('enrj '+row(G=>10*G.e/G.n)); }
