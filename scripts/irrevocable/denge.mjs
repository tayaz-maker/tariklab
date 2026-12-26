import * as S from '../../src/games/irrevocable/sim.js';import * as Y from '../../src/games/irrevocable/yasam.js';import {ITEMS,VANS,STOPS} from '../../src/games/irrevocable/data.js';
function play(seed,mod,style){const r=()=>S.rnd(R),R={rng:seed*7+1};const s=S.newGame({seed,mod,bavul:['laptop','tablet','ilkyardim','kislik'].slice(0,style?4:2)});s.durak=1;
 const vi=mod==='hayal'?Math.floor(r()*3):Math.floor(r()*2);const h=S.vanAl(s,VANS[vi].id);if(h)throw h;let steps=0,minP=1e9,stuck=0,neg=0;
 const act=k=>{const a=S.eylemler(s)[k];if(!a.engel)a.yap()};const ev=e=>{if(!e)return;const o=e.c.map((c,i)=>i).filter(i=>!S.sartYok(s,e.c[i]));if(!o.length)throw new Error('çıkışsız '+e.id);S.secimYap(s,e,o[Math.floor(r()*o.length)])};
 while(!s.son&&steps++<4000){minP=Math.min(minP,s.para);if(s.para<0)neg++;
  for(const k of['yakit','su','yemek','taze','aku','moral','din','para','tuvalet'])if(!Number.isFinite(s[k]))throw new Error('NaN '+k);
  if(style===0){ // rastgele
   const e=S.eylemler(s),ks=Object.keys(e).filter(k=>!e[k].engel&&!['uyu','kopek','yakit'].includes(k));if(r()<.35&&ks.length)e[ks[Math.floor(r()*ks.length)]].yap();if(r()<.3){const j=S.isler(s).filter(j=>!j.engel);if(j.length)S.calis(s,j[0].id)}if(r()<.3){const k=Object.keys(ITEMS);S.satinAl(s,k[Math.floor(r()*k.length)])}}
  for(const k of['saglik','isi','borc','takipci','gri'])if(!Number.isFinite(s[k]))throw new Error('NaN '+k);
  if(r()<(style?.12:.4)){const L=Y.etkinlikler(s).filter(e=>!e.engel);if(L.length)Y.etkinlik(s,L[Math.floor(r()*L.length)].id,r())}
  if(!style&&r()<.35&&s.durak&&!S.yolda(s)&&S.durak(s).sehir){const L=Y.amhane(s).filter(e=>!e.engel&&e.id!=='teklif'&&e.id!=='masa');if(L.length)Y.amhaneYap(s,L[Math.floor(r()*L.length)].id);if(r()<.35){const K=Object.keys(Y.MADDE);Y.kullan(s,K[Math.floor(r()*K.length)])}const q=Y.sokaklar(s).filter(e=>!e.engel);if(q.length&&r()<.4)Y.sokakYap(s,q[Math.floor(r()*q.length)].id);if(r()<.4){const m=Y.masaAc(s,10);while(!m.bit&&Y.el21(m.o)<17)Y.masaCek(s,m);Y.masaBit(s,m)}if(r()<.1)Y.kredi(s,1000)}
  for(const h of Y.sagliklar(s))if(!h.engel&&(style||r()<.4)&&(h.id==='destek'?Y.bagSev(s)>30:s.saglik<40))Y.saglikYap(s,h.id);
  if(!Y.paylasEngel(s)&&r()<.5)Y.paylas(s);
  if(!S.yolda(s)){ev(S.insanBul(s));act('yakit');if(style||r()<.5){act('su');act('bosalt')}while(s.yemek+s.taze<9&&!S.satinAl(s,'konserve'));if(style){if(Math.min(...Object.values(s.parca))<50)act('tamir');if(!s.kopek)S.kopekAl(s,seed%3);if(s.kopek&&s.mama<6)S.satinAl(s,'mama');if(!s.gorulen['g_'+s.durak]&&s.slot<2)act('gez');if(s.para<4000&&s.slot<2){const j=S.isler(s).filter(j=>!j.engel);if(j.length)S.calis(s,j[Math.floor(r()*j.length)].id)}}
   if(S.gecis(s)){S.gecisYap(s,'ucak');continue}}
  if(style)act('pisir');
  if(s.slot===3||s.din<25||(s.slot===2&&style)){if(s.slot<2){act('dinlen');if(s.slot<2&&s.din<9)S.ilerle(s)}else{const y=S.geceYerleri(s).filter(y=>y.ucret<=Math.max(0,s.para));const u=S.uyu(s,y[Math.floor(r()*y.length)].id);ev(u.ev);if(r()<.4)ev(S.olayBul(s,'kamp'))}continue}
  const en=S.surulemez(s);if(en){stuck++;if(/Depo/.test(en)){if(S.yolda(s))ev(S.arizaSec(s,'yakit'));else if(s.para<6){const j=S.isler(s).filter(j=>!j.engel);if(j.length)S.calis(s,j[0].id);else S.ilerle(s)}else act('yakit')}else if(/Motor/.test(en)){ev(S.arizaSec(s,'motor'))}else S.ilerle(s);continue}
  const p=S.surusPlan(s,['sakin','normal','acele'][style?1:Math.floor(r()*3)]);const o=S.surusBitir(s,p,{carpti:p.tehlike&&r()<.4,foto:p.foto&&r()<.5});
  for(const a of o.olan)ev(S.arizaSec(s,a));if(!o.vardi&&!o.olan.length&&r()<.3)ev(S.olayBul(s,'yol'));if(!o.vardi&&Y.cevirme(s)){ev(Y.cevirmeOlay(s));Y.yakalandi(s)}if(o.vardi&&r()<.3)ev(S.olayBul(s,'durak'))}
 if(!s.son&&globalThis.DBG-->0)console.log(JSON.stringify({d:s.durak,km:s.km,slot:s.slot,p:s.para,y:s.yakit,su:s.su,ye:s.yemek,din:s.din,mor:s.moral,parca:s.parca,sur:S.surulemez(s),stuck,gun:s.gun,l:s.gunluk.slice(0,4).map(x=>x.t)}));
 return{ok:s.son,gun:s.gun,para:s.para,minP,neg,ar:s.istat.ariza,tas:s.istat.tasma||0,moral:s.moral,km:s.toplamKm,is:s.istat.is,ay:S.tarihYazi(s),sag:s.saglik,bagi:Y.bagSev(s),zirve:s.zirve,tak:s.takipci,hast:s.istat.hastane||0,nez:s.istat.nezaret||0,kum:s.istat.kumar||0,borc:s.borc,ins:Object.keys(s.insan).length,steps}}
globalThis.DBG=3;const q=(a,p)=>a.sort((x,y)=>x-y)[Math.floor((a.length-1)*p)];
for(const [m,st]of[['gercek',0],['gercek',1],['hayal',0],['hayal',1]]){const o=[];for(let i=0;i<150;i++)o.push(play(i+1,m,st));const f=k=>[.05,.5,.95].map(p=>Math.round(q(o.map(x=>x[k]),p))).join(' / ');console.log(m,st?'dikkatli':'rastgele','biten',o.filter(x=>x.ok).length+'/150','gün',f('gun'),'para',f('para'),'minP',f('minP'),'arıza',f('ar'),'taşma',f('tas'),'iş',f('is'),'km',f('km'),'moral',f('moral'),'\n   sağlık',f('sag'),'bağ',f('zirve'),'takipçi',f('tak'),'hastane',f('hast'),'nezaret',f('nez'),'kumar',f('kum'),'insan',f('ins'),'borç',f('borc'),o[3].ay)}
console.log('LEGS',S.LEGS.join(','));
