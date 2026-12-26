import {T,M} from './dil.js';
// Tarayıcıya ait bir tercih. Oyun kaydına veya kayıt koduna yazılmaz.
const anahtar='irv.rehber.1';
const notlar={
 depo:M('Eylem, sonra Kasaba. Depoyu doldur. İlk yokuşta ben itmem.'),
 su:M('Eylem içinden Karavan’a bak. Temiz suyu doldur, tuvaleti taşmadan boşalt.'),
 uyku:M('Eylem içinden Karavan’ı aç. Akşam olduysa geceyi geçir. Gündüz biraz kestir.'),
 mola:M('Mola tabelası çıkınca dokun. Karavan kendi durur. Her sürüşte bir kez.'),
 fren:M('Hayvan uyarısında hemen Fren’e bas. Ben buradan pedala yetişemiyorum.'),
 radyo:M('Yoldayken radyo düğmesi kanal değiştirir. Ses ayarı telefondaki Radyo’da.')
};

export const IPUCU=Object.values(notlar);

export function rehberKur(oku,koy,S){
 let durum=oku(anahtar)||{},aktif='',bitis=0,bekle=0,son=0,sure=0;
 const kart=document.createElement('aside');
 kart.id='rehber';
 kart.setAttribute('role','status');
 kart.innerHTML='<span><strong></strong> <span></span></span><button type="button">×</button>';
 const yazi=kart.querySelector('span span'),dugme=kart.querySelector('button'),adi=kart.querySelector('strong');
 kart.hidden=true;
 const stil=document.createElement('style');
 stil.textContent=`
 #rehber:not([hidden]){position:fixed;z-index:11;display:flex;align-items:center;gap:7px;
  right:max(10px,env(safe-area-inset-right));width:min(366px,100vw - 20px);
  background:#fff1ca;color:#38231b;box-shadow:0 0 0 2px #342318,0 4px #966742;
  font-size:18px;line-height:1.1;padding:6px 7px 7px 11px;pointer-events:none;border-left:5px solid #a13721}
 #rehber strong{color:#864029;margin-right:4px}
 #rehber button{flex:0 0 44px;height:44px;border:0;background:#174f43;color:#fff5d4;
  pointer-events:auto;font-size:28px;line-height:1;box-shadow:0 2px #291b12}
 #rehber button:focus-visible{outline:3px solid #95311d}
 body:has(#kat:not(:empty)) #rehber:not([hidden]){display:none}
 @media(max-width:640px),(max-height:480px){#rehber:not([hidden]){font-size:16px;padding-block:4px}}
 `;
 document.head.append(stil);
 document.body.append(kart);
 function gizle(ara=0){kart.hidden=true;aktif='';bekle=performance.now()+ara}
 const dilYenile=()=>dugme.setAttribute('aria-label',T('İpucunu kapat'));
 dugme.onclick=()=>gizle(3500);
 function sifirla(){
  durum={tekrar:true};sure=son=0;koy(anahtar,durum);gizle()
 }
 function guncelle(s,mod,sr,kapali){
  const t=performance.now();
  if(!s?.van||kapali||!(mod==='kamp'||mod==='surus')||s.son){
   if(aktif)gizle();son=0;return
  }
  if(son&&t-son<125)return;
  if(son)sure+=Math.min(500,t-son);
  son=t;
  if(sure>600000||(!durum.tekrar&&s.gun>10)){if(aktif)gizle();return}
  const yol=mod==='surus',v=S.van(s);
  const acil=yol&&sr?.hy===1;
  // Tehlike anında mevcut uyarı ve fren düğmesi daima boşta kalsın.
  if(acil||sr?.bekle&&yol){if(aktif)gizle();return}
  const aday=yol?[
   ['mola',!!sr?.mola],['fren',sr&&sr.hy===0&&!sr.bit&&!sr.molaOk],['radyo',!!sr&&!sr.bit]
  ]:[
   ['uyku',s.slot>=2||s.din<35],
   ['depo',!S.yolda(s)&&!S.gecis(s)&&(s.yakit<v.yakitDepo*.5||S.menzil(s)<S.kalan(s))],
   ['su',s.su<v.su*.65||s.tuvalet>v.tank*.55]
  ];
  const id=aday.find(([ad,uygun])=>uygun&&!durum[ad])?.[0];
  if(aktif){
   if(t>=bitis){gizle(2500);return}
   if(!aday.some(([ad,uygun])=>ad===aktif&&uygun)||id==='mola')gizle()
  }
  if(!aktif){
   if(!id||(t<bekle&&id!=='mola'))return;
   adi.textContent=s.kopek?.ad||v.ad;yazi.textContent=T(notlar[id]);kart.hidden=false;aktif=id;bitis=t+8500;
   durum[id]=true;koy(anahtar,durum)
  }
  const ust=document.getElementById('ust'),alt=document.getElementById('alt');
  const taban=innerWidth>700?Math.max(...['bar','sag'].map(k=>document.getElementById(k).getBoundingClientRect().bottom)):ust.getBoundingClientRect().bottom;
  kart.style.top=Math.round(taban+9)+'px';
  if(kart.getBoundingClientRect().bottom>alt.getBoundingClientRect().top-6)gizle()
 }
 return {sifirla,guncelle,dilYenile}
}
