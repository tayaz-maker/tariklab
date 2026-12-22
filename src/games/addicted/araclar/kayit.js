// Belirli anlarda kayıt üretir: sınav sabahı, yüksek istekli akşam, son günü
const A=require('../src/engine.js'); const fs=require('fs');
const path=require('path'); const CK=path.join(__dirname,'cikti'); fs.mkdirSync(CK,{recursive:true});
const ok=(s,id)=>{const e=A.EYLEMLER.find(x=>x.id===id); return e&&A.eylemler(s,e.yer).some(x=>x.id===id);}; const ilk=(s,...ids)=>ids.find(id=>ok(s,id));
function eylem(s){ if(s.bugun.length===0&&s.yoksunluk>=0.6&&ok(s,'amatem'))return 'amatem'; if(!s.bugun.some(x=>x==='calis')&&ok(s,'calis'))return 'calis'; if(ok(s,'yemek')&&s.para>150)return 'yemek'; if(s.istek>=50&&ok(s,'dalga'))return 'dalga'; if(s.istek>=40&&ok(s,'grup'))return 'grup'; if(ok(s,'partner'))return 'partner'; return ilk(s,'yuruyus','dalga','dinlen','aileara');}
function gunOyna(s,ak){ while(s.bekleyen.length)A.olayCoz(s,0); if(s.bitti)return; A.gunBasla(s); let d=0; while(s.enerji>0&&d++<10){const id=eylem(s); if(!id||!A.eylemYap(s,id,1.2))break; for(const mm of s.gelen) if(mm.cevap==null){const op=A.mesajSecenek(s,mm); A.mesajCevapla(s,mm.no,Math.max(0,op.findIndex(x=>!x.kapali)));}}
  A.aksamBasla(s); A.aksam(s,ak,1.3); A.gece(s); while(s.bekleyen.length&&!s.bitti)A.olayCoz(s,0); if(!s.bitti)A.yeniGun(s); }
// 1) sınav sabahı
for(let t=1;t<40;t++){ const s=A.yeniOyun(t,'alkol','deniz',{ad:'Deneme',gecmis:'plaza',huylar:['okur','kaygili']}); let g=0; while(!s.bitti&&g++<12&&!s.sinav) gunOyna(s,'d'); if(s.sinav&&s.faz==='sabah'&&!s.bekleyen.length){ fs.writeFileSync(path.join(CK,'sinav.json'),JSON.stringify(s)); console.log('sinav sabahı: tohum',t,'gün',s.gun,'seri',s.seri); break; } }
// 2) yüksek istekli akşam (kayma için)
{ const s=A.yeniOyun(3,'alkol','deniz',{ad:'Deneme',gecmis:'plaza',huylar:['okur','durtusel']}); gunOyna(s,'d'); while(s.bekleyen.length)A.olayCoz(s,0); s.istek=96; fs.writeFileSync(path.join(CK,'kayma.json'),JSON.stringify(s)); console.log('kayma kaydı: gün',s.gun,'faz',s.faz); }
// 3) 30. günün gecesi öncesi
{ const s=A.yeniOyun(5,'alkol','deniz',{ad:'Deneme',gecmis:'plaza',huylar:['okur','kaygili']}); let g=0; while(!s.bitti&&s.gun<30&&g++<40) gunOyna(s,'d'); fs.writeFileSync(path.join(CK,'son.json'),JSON.stringify(s)); console.log('son kaydı: gün',s.gun,'faz',s.faz,'seri',s.seri, 'sinavlar',JSON.stringify(s.sinavlar)); }
// 4) ağır kullanıcı 12. gün (tavan görünür)
{ const s=A.yeniOyun(8,'alkol','terfi',{ad:'Deneme',gecmis:'plaza',huylar:['okur','kaygili']}); let g=0; while(!s.bitti&&s.gun<12&&g++<40) gunOyna(s,'u'); fs.writeFileSync(path.join(CK,'agir.json'),JSON.stringify(s)); console.log('ağır: gün',s.gun,'sağlık',s.saglik,'tavan',A.saglikTavan(s)); }
{ // 5) temiz serili bir Cuma akşamı, bütün cevaplar öğrenilmiş
function eylem(s){ if(!s.bugun.some(x=>x==='calis')&&ok(s,'calis'))return 'calis'; if(ok(s,'yemek')&&s.para>150)return 'yemek'; if(ok(s,'grup'))return 'grup'; if(ok(s,'terapi')&&s.para>600)return 'terapi'; if(ok(s,'partner'))return 'partner'; return ilk(s,'yuruyus','dalga','dinlen','aileara');}
function gunOyna(s,ak){ while(s.bekleyen.length)A.olayCoz(s,0); if(s.bitti)return; A.gunBasla(s); let d=0; while(s.enerji>0&&d++<10){const id=eylem(s); if(!id||!A.eylemYap(s,id,1.2))break;} A.aksamBasla(s); A.aksam(s,ak,1.3); A.gece(s); while(s.bekleyen.length&&!s.bitti)A.olayCoz(s,0); if(!s.bitti)A.yeniGun(s); }
for(let t=1;t<60;t++){ const s=A.yeniOyun(t,'alkol','deniz',{ad:'Deneme',gecmis:'plaza',huylar:['okur','kaygili']}); let g=0; while(!s.bitti&&g++<20){ if(A.dow(s)===4&&s.seri>=3&&!s.sinav&&s.faz==='sabah'&&!s.bekleyen.length&&Object.values(s.ses).filter(x=>x.cevap).length>=4) break; gunOyna(s,'d'); }
  if(!s.bitti&&A.dow(s)===4&&s.seri>=3&&!s.sinav){ for(const k of Object.keys(s.ses)) s.ses[k].cevap=true; fs.writeFileSync(path.join(CK,'cuma.json'),JSON.stringify(s)); console.log('cuma: tohum',t,'gün',s.gun,'seri',s.seri); break; } }
}
// 6) bitmiş bir hayat (son ekranı ve sonuç kartı için)
{ const s=JSON.parse(fs.readFileSync(path.join(CK,'son.json'),'utf8')); let g=0; while(!s.bitti&&g++<3) gunOyna(s,'d'); if(s.bitti){ fs.writeFileSync(path.join(CK,'bitti.json'),JSON.stringify(s)); console.log('bitti:',s.bitti.id); } }
