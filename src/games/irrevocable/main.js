import {UI} from './arayuz.js';
import {defteriAc,damga,isaret} from './kitaplik.js';
// Oyunun yüzü: ekranlar, telefon, sürüş, geçişler, kayıt.
import * as S from './sim.js';import * as Y from './yasam.js';import * as D from './data.js';
import {yapDunya} from './world.js';import {yapRadyo} from './radyo.js';import {KANAL} from './kanal.js';import {MOLA2} from './ek-mola.js';import {SONLAR} from './ek-son.js';import {yapAtlas} from './atlas.js';import {simge} from './simge.js';import {PORTRE} from './portre.js';
const $=i=>document.getElementById(i),es=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
import {rehberKur,IPUCU} from './rehber.js';import {T,M,sayi,para,bedel,dilSec,ilkDil,siteDili,siteDiliDegisince,dilKodu,HAZIR} from './dil.js';
const az=matchMedia('(prefers-reduced-motion:reduce)').matches,dokun=matchMedia('(hover:none)').matches;
const mobil=()=>innerWidth<=640;let s=null,W,rad,mod='baslik',yuva=1,atlas,sr=null,kapatici=null,odak=null;
const dil=t=>T(t).replace(/\{([^|{}]*)\|([^{}]*)\}/g,(_,a,b)=>(s?.ayar.kufur?a:b));
const bin=n=>sayi(Math.round(n)),yu=v=>Math.round(v);
const gun=n=>T('{n}. gün',{n}),kgYazi=n=>sayi(n,Number.isInteger(n)?0:1);
const fiyatAralik=j=>Array.isArray(j.para)?para(j.para[0])+'–'+para(j.para[1]):para(j.para);
const kucuk=t=>T(t).toLocaleLowerCase(document.documentElement.lang);
const adlar={tr:()=>T('Türkçe'),en:()=>T('English'),pl:()=>T('Polski')};
function etiketler(){
 $('c').setAttribute('aria-label',T('Oyun sahnesi'));$('calan').setAttribute('aria-label',T('Radyoyu aç'));$('saat').setAttribute('aria-label',T('Akıllı saat: nabız ve sağlık'));
 $('baslik').querySelector('.rota').innerHTML=`<i></i>${T('İSTANBUL')}<span></span>${T('USHUAIA')}<i></i>`;
 rehber.dilYenile();calan()
}
// ---------- kayıt ----------
const oku=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},koy=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return 1}catch{return 0}};
const rehber=rehberKur(oku,koy,S);
{const r=oku('irv.radyo')||{};rad=yapRadyo({acik:r.acik??true,no:Math.min(KANAL.length-1,r.no??1),ses:r.ses??.8})}const radKoy=()=>koy('irv.radyo',{acik:rad.acik,no:rad.no,ses:rad.ses});rad.degis(()=>{radKoy();calan();radyo();if(rTaze)uygulama('radyo')});
let rTaze=0,uyarildi=false,izin=oku('irv.izin'),foto=[],sonYuva=oku('irv.son');
const yuvalar=[1,2,3],bellek={},album={},yukle=n=>bellek[n]?JSON.parse(bellek[n]):oku('irv.'+n);
const sonDolu=()=>yuvalar.includes(sonYuva)&&yukle(sonYuva)?sonYuva:yuvalar.find(yukle);
const uyar=()=>{if(uyarildi)return;uyarildi=true;const el=document.createElement('button');el.className='kut d kayit-uyari';el.setAttribute('role','alert');el.textContent=T('Kayıt yazılamadı. Ayarlar’dan kayıt kodunu kopyala.');el.onclick=()=>el.remove();document.body.append(el)};
const sil=k=>{try{localStorage.removeItem(k);return true}catch{uyar();return false}};
const yaz=(k,v)=>koy(k,v)||uyar();
const fotoOku=n=>album[n]??oku('irv.foto.'+n)??[];
function fotoYaz(){album[yuva]=foto;yaz('irv.foto.'+yuva,foto)}
function tasi(){
 const eski=oku('irv.foto'),n=sonDolu()||1;
 if(!Array.isArray(eski))return;
 const k='irv.foto.'+n;
 if(oku(k)!=null)return;
 if(koy(k,eski))sil('irv.foto');
 else {album[n]=eski;uyar()}
}
function sakla(n,k){bellek[n]=JSON.stringify(k);return yaz('irv.'+n,k)}
function kaydet(){
 if(!s||mod==='baslik')return;
 const basarili=sakla(yuva,s);sonYuva=yuva;if(basarili)yaz('irv.son',yuva);return basarili
}
function yuvaAc(yeniMi){
 const ad=T(yeniMi?'Yeni yol':'Devam et');
 ac(`<div class="tam yuva"><section class="kut" role="dialog" aria-label="${ad}"><h2>${ad}</h2>${yuvalar.map(n=>{
  const k=yukle(n);
  return `<div class="yuva-satir"><button class="d kut" data-sec="${n}" ${!k&&!yeniMi?'disabled':''}><b>${T('{n}. yuva',{n})}</b><small>${k?es(T(UI.ad_yer_n_gun,{ad:k.ad,yer:M(D.STOPS[k.durak].ad),n:k.gun+1})):T('Boş')}</small></button>${k?`<button class="d kut kir" data-sil="${n}" aria-label="${T('{n}. yuvayı sil',{n})}">${T('Sil')}</button>`:''}</div>`
 }).join('')}<button class="d kut" data-geri>${T('Geri')}</button></section></div>`);
 $('kat').firstChild.onclick=e=>{
  const d=e.target.closest('button:not(:disabled)')?.dataset;if(!d)return;
  if('geri' in d)return kapat();
  const n=Number(d.sil||d.sec),k=yukle(n);
  if(d.sil||k&&yeniMi)return dogrula(n,!!d.sil,yeniMi);
  yuva=n;if(yeniMi)return yeniForm();if(k)devam(k)
 }
}
function dogrula(n,silinecek,yeniMi){
 const soru=T(silinecek?'{n}. yuvadaki yolculuk ve fotoğraflar silinsin mi?':'Yeni yolculuk başlayınca {n}. yuvadaki kayıt ve fotoğraflar silinecek. Emin misin?',{n});
 ac(`<div class="tam yuva"><section class="kut" role="alertdialog" aria-label="${soru}"><h2>${es(yukle(n).ad)}</h2><p>${soru}</p><button class="d kut" data-onay="0">${T('Vazgeç')}</button><button class="d kut kir" data-onay="1">${T(silinecek?'Evet, sil':'Üzerine yaz')}</button></section></div>`);
 $('kat').firstChild.onclick=e=>{
  const a=e.target.closest('button')?.dataset.onay;if(!a)return;
  if(a==='0')return yuvaAc(yeniMi);
  if(!silinecek){yuva=n;return yeniForm()}
  if(!sil('irv.'+n))return;
  delete bellek[n];delete album[n];sil('irv.foto.'+n);
  sonYuva=sonDolu();if(sonYuva)yaz('irv.son',sonYuva);else sil('irv.son');
  baslikKur();yuvaAc(yeniMi)
 }
}
function ilkSecim(){
 const b=$('basd');b.innerHTML=`<section class="kut ilk"><h2>${T('Dil')}</h2><div>${HAZIR.map(d=>`<button class="d kut${d===dilKodu()?' sec':''}" data-dil="${d}">${adlar[d]()}</button>`).join('')}</div><p>${T('Alkol, madde, kumar, suç ve cinselliğe gönderme var. Açık sahne yok.')}</p><button class="d kut" id="yetiskin">${T('18 yaşındayım, hepsi açık')}</button><button id="by" class="d kut yes">${T('Karanlık taraf kapalı oyna')}</button></section>`;
 b.firstChild.onclick=async e=>{
  const el=e.target.closest('button');if(!el)return;
  if(el.dataset.dil){await dilSec(el.dataset.dil);return baslikKur()}
  izin=el.id==='yetiskin';yaz('irv.dil',dilKodu());yaz('irv.izin',izin);baslikKur()
 }
}
// ---------- resimler: ayrı dosya, sırası gelince iner. Gelmezse oyun resimsiz sürer. ----------
const RES={},ru=k=>`r/${k}.webp`,on_=k=>{if(k&&!RES[k]){(RES[k]=new Image()).src=ru(k)}return RES[k]};
const rs=k=>`<img class="an" src="${ru(k)}" width="240" height="160" alt="">`;
document.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.remove()},true);
const KOP={nobetci:'karabas',merakli:'findik',sakin:'duman'};
const EVR={cevirme:'a-cevirme',polis:'a-cevirme',firtina:'a-firtina',yildiz:'a-yildiz',gitar:'a-muzik',kitap:'a-kutup',aurora:'d-fairbanks',ariza_lastik:'a-lastik',ariza_motor:'a-ariza',cam:'a-ariza'};
const anRes=e=>e.p?null:e.an?e.an:e.id==='manzara'?'d-'+S.durak(s).id:EVR[e.id]||null;let sonAn=null;
const AGIR={nezaret:UI.Nezarethane,hastane:UI.Hastane};const agir=()=>{const a=sonAn;sonAn=null;if(!a)return;kartAc({baslik:AGIR[a],metin:s.gunluk[0]?.t||'',an:'a-'+a,sec:[[UI.Devam,'',()=>perde(()=>{kampKur();hud()},`<b>${gun(s.gun+1)}</b>${S.tarihYazi(s)}`)]]})};
const kartTop=()=>{s.kart??=D.STOPS.slice(0,s.durak+1).map(x=>x.id)};
// ---------- piksel perde ----------
const BY=[0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
let perdeIs=0,perdeAcik=0;async function perde(is,yazi='',bekle=0){perdeAcik=1;const no=++perdeIs;const c=$('perde'),x=c.getContext('2d'),w=c.width=Math.ceil(innerWidth/9),h=c.height=Math.ceil(innerHeight/9);c.style.display='block';const im=x.createImageData(w,h),d=im.data;for(let i=0;i<d.length;i+=4){d[i]=13;d[i+1]=15;d[i+2]=24}
 const boya=(f,yon)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const e=(BY[(j&7)*8+(i&7)]/64)*.45+(yon?1-i/w:i/w)*.55;d[(j*w+i)*4+3]=e<f?255:0}x.putImageData(im,0,0)};
 const an=(a,b,sure,yon)=>new Promise(r=>{const t0=performance.now();const k=()=>{if(no!==perdeIs)return r();const t=az?1:Math.min(1,(performance.now()-t0)/sure);boya(a+(b-a)*t,yon);t<1?requestAnimationFrame(k):r()};k()});
 await an(0,1.01,300,0);if(no!==perdeIs)return;if(yazi){$('perdeyazi').innerHTML=yazi;$('perdeyazi').classList.add('ac')}is?.();await new Promise(r=>setTimeout(r,yazi?Math.max(bekle,850):50));if(no!==perdeIs)return;$('perdeyazi').classList.remove('ac');await an(1.01,0,340,1);if(no===perdeIs){c.style.display='none';perdeAcik=0;if(mek&&!odak)setTimeout(()=>mek&&!odak&&!perdeAcik&&mekan(false),900)}}
const uc=(t,k='')=>{const u=$('ucan');while(u.children.length>4)u.firstChild.remove();const d=document.createElement('div');d.className=k;d.textContent=dil(t);u.append(d);setTimeout(()=>d.remove(),2600)};
// ---------- eylem sarmalı: öncesini ve sonrasını karşılaştırır ----------
const IZ=[['para','$',5],['moral',UI.Moral,2],['din',UI.Dinclik,3],['saglik','Sağlık',2],['yemek',UI.ogun,1],['yakit',UI.L_yakit,3],['su',UI.L_su,8],['takipci',UI.takipci,20]];
// Geçiş sürerken kazanılan damganın görünme süresi perdenin ardından başlasın.
function damgaBildir(t,k,ms=0){
 const goster=()=>{
  if(s!==k)return;
  if(perdeAcik)return setTimeout(goster,120);
  uc(M('★ {ad}',{ad:M(t)}),'b')
 };
 setTimeout(goster,ms)
}
function yap(fn,o={}){const a={};IZ.forEach(([k])=>a[k]=s[k]);const g=s.gun,sl=s.slot;s.bildir=[];const nz=s.istat.nezaret||0,hs=s.istat.hastane||0;const r=fn();Y.yakalandi(s);S.hayalBak(s);sonAn=(s.istat.nezaret||0)>nz?'nezaret':(s.istat.hastane||0)>hs?'hastane':null;const n=[];IZ.forEach(([k,ad,e])=>{const d=s[k]-a[k];if(Math.abs(d)>=e)n.push([d,M('{sign}{v} {birim}',{sign:d>0?'+':'−',v:k==='para'?bedel(Math.abs(d)):bin(Math.abs(d)),birim:k==='para'?'':M(ad)})])});n.sort((x,y)=>Math.abs(y[0])-Math.abs(x[0]));
 const bas=typeof r==='string'?r:'';if(bas.startsWith('@perde:')){perde(null,rs('a-perde')+es(dil(bas.slice(7))),2900)}else if((Array.isArray(r)||bas&&!bas.startsWith('@'))&&!o.sus)uc(r,'');if(!o.sus)n.slice(0,3).forEach(([d,t],i)=>setTimeout(()=>uc(t,d>0?'a':'e'),180+i*130));(s.bildir||[]).forEach((t,i)=>damgaBildir(t,s,400+i*200));s.bildir=[];
 if(s.gun!==g||s.slot!==sl)zaman(s.gun!==g);kaydet();hud();return r}
const SAAT=[8.6,13.2,18.55,22.2];
function zaman(){if(mod!=='kamp')return;let h=SAAT[s.slot];while(h<W.D.saat-.4)h+=24;W.D.hedefSaat=h;hava()}
function hava(){const d=W.D,k=S.konum(s),t=S.tarih(s);d.hava=s.hava;d.bulutK=.25+((s.gun*37)%10)/22;d.enlem=k.lat;d.yazgece=k.lat>58&&t.a>=4&&t.a<=6?.95:0;d.aurora=k.lat>55&&(t.a>=7||t.a<=3)?1:0;d.akuYok=s.aku<=0;d.tenha=Math.abs(k.lat)>50||!S.durak(s).sehir}
const kar=()=>{const t=S.sicaklik(s)+(s.slot===3?6:s.slot===0?3:s.slot===1?-3:0);return Math.max(0,Math.min(1,(3-t)/9))};
const biy=()=>{const h=S.hedef(s);return(s.km>S.legKm(s)/2&&h?h:S.durak(s)).biyom};
function kampKur(){mod='kamp';const hd=S.hedef(s);if(hd)on_('d-'+hd.id);mek=false;W.mekan(false);W.D.cik=Math.min(10,1+Math.floor(s.durak/6));const y=S.yolda(s),d=S.durak(s);W.misafirKoy(null);W.kur({b0:biy(),mesafe:0,varis:!y,sehir:!y&&!!d.sehir,canli:true,anitAd:d.anit||d.id,isim:d.ad,kar:kar(),tohumN:s.durak*3+(y?Math.floor(s.km/300)+1:0)});W.kampa(0);W.D.kam='yan';W.D.oyun=0;W.D.poz='';W.D.saat=SAAT[s.slot];W.D.hedefSaat=SAAT[s.slot];W.D.orbit=0;hava();W.esya(s.esya);W.D.yak=1;ofs()}
// ---------- HUD ----------
const seviye=(v,ters)=>{v=ters?100-v:v;return v<18?'#e2483a':v<40?'#f2a13a':'#4fc08d'};
function hud(){if(!s)return;const v=S.van(s),y=S.yolda(s),d=S.durak(s),h=S.hedef(s),t=S.sicaklik(s);$('ust').classList.toggle('gizli',mod==='baslik'||mod==='galeri');
 $('tabela').innerHTML=`<b>${y&&h?es(dil(h.ad))+' '+bin(S.kalan(s))+' km':es(dil(d.ad))}</b><span>${S.tarihYazi(s)}, ${kucuk(D.SLOTS[s.slot])} · ${t}°${S.havaBilgi(s)||s.hava!=='acik'?' '+kucuk(S.HAVA[s.hava]):''}</span>`;
 const L=[['tuvalet',UI.Tuvalet,s.tuvalet/v.tank*100,`${yu(s.tuvalet)}/${v.tank} L`,1],['su',UI.Su,s.su/v.su*100,`${yu(s.su)}/${v.su} L`],['yakit',UI.Yakit,s.yakit/v.yakitDepo*100,`${yu(s.yakit)}/${v.yakitDepo} L`],['aku',UI.Aku,s.aku/S.akuMax(s)*100,(s.aku/S.akuMax(s)).toLocaleString(document.documentElement.lang,{style:'percent'})],['yemek',UI.Yemek,Math.min(100,(s.yemek+s.taze)/14*100),T('{n} öğün',{n:s.yemek+s.taze})],['dinc',UI.Dinclik,s.din,yu(s.din)],['moral',UI.Moral,s.moral,yu(s.moral)]];
 $('bar').innerHTML=s.van?L.map(([i,ad,p,dg,te])=>{const r=seviye(p,te);return`<div class="st${(te?p>84:p<14)?' kritik':''}">${simge(i,'#fbf3e0',r,'#e2483a',2)}<span class="ad">${T(ad)}</span><span class="dg">${dg}</span><div class="cb" style="--r:${r}"><i style="width:${Math.max(2,Math.min(100,p))}%"></i></div></div>`}).join(''):'';$('bar').classList.toggle('gizli',!s.van);
 $('para').innerHTML=simge('para','#f2bd2e','#f2bd2e','#f2bd2e',2)+bin(s.para);
 $('saat').innerHTML=`<b>♥ ${Y.nabiz(s)}</b><canvas width="64" height="26"></canvas><span>${T('Sağlık {n}',{n:yu(s.saglik)})}${s.isi>14?` · <span style="color:#58b7d8">${T('Aranma')} ${'▮'.repeat(Math.min(5,Math.ceil(s.isi/20)))}</span>`:''}</span>`.replace('♥',simge('moral','#ff6b5c','#ffb0a6','#fff',2).replace('class="sm"','class="sm" style="display:inline-block;vertical-align:-1px"'));
 altCiz();noktalar()}
let ekg=0;function ekgCiz(){const c=$('saat').querySelector('canvas');if(!c||!s||mobil())return;const x=c.getContext('2d');ekg+=Y.nabiz(s)/60*.115;x.fillStyle='#10131f';x.fillRect(0,0,64,26);x.fillStyle='#ff6b5c';for(let i=0;i<64;i+=2){const f=((i/64*2.1+ekg*2)%1+1)%1;const y=f>.42&&f<.47?20:f>=.47&&f<.53?3:f>=.53&&f<.58?22:f>.7&&f<.78?11:14;x.fillRect(i,y,2,2)}}
function altCiz(){const a=$('alt');if(mod==='kamp'&&!odak&&!mek){a.classList.remove('gizli');const g=S.gecis(s),h=S.hedef(s),en=S.surulemez(s),km=S.kalan(s);a.innerHTML=`<div id="oneri" class="kut">${simge('uyari','#20180a','#e2483a','#20180a',2)}<span>${es(dil(S.oneri(s)))}</span></div><div id="tempo" role="group" aria-label="${T('Tempo')}">${[['sakin','Sakin'],['normal',UI.Normal],['acele',UI.Acele]].map(([k,a])=>`<button class="d kut${k===(s.tempo||'normal')?' sec':''}" data-tp="${k}" aria-pressed="${k===(s.tempo||'normal')}">${T(a)}</button>`).join('')}</div><div id="dock"><button class="d kut" data-a="eylem">${simge('eylem','#fbf3e0','#f2bd2e','#f2bd2e',2)}${T('Eylem')}</button><button class="d kut" data-a="telefon">${simge('telefon','#fbf3e0','#0d0f18','#f2bd2e',2)}${T('Telefon')}</button><button class="d kut yes" data-a="yola" ${h?'':'disabled'}><span>${h?(g&&!S.yolda(s)?T(g.ad):T('Yola çık')):T('Yol bitti')}<small>${h?(en&&!g?es(dil(en)):g&&!S.yolda(s)?es(dil(h.ad)):`${es(dil(h.ad))}, ${bin(km)} km`) :T('Buradasın')}</small></span></button></div>`}
 else if(mod==='surus')a.classList.remove('gizli');else a.classList.add('gizli')}
$('alt').onclick=e=>{const tp=e.target.closest('[data-tp]');if(tp){s.tempo=tempo=tp.dataset.tp;kaydet();altCiz();return uc({sakin:UI.Sakin_az_yakar_az_yorar_yavas,normal:UI.Normal_dengeli,acele:UI.Acele_hizli_yakit_ve_parca_yer}[tempo])}const b=e.target.closest('[data-a]');if(!b||b.disabled)return;rad.ac();const k=b.dataset.a;if(k==='eylem')eylemAc();if(k==='telefon')telefon();if(k==='yola')yolaCik()};$('saat').onclick=()=>{if(mod==='kamp'&&!odak)uygulama('ben')};
// ---------- sahnedeki noktalar ----------
const NK=[['tuvalet',UI.Tuvalet,['bosalt']],['yatak',UI.Yatak,['uyu','dinlen']],['konsol',UI.Konsol,['konsol'],()=>S.var_(s,'konsol')],['masa',UI.Masa,['@is','net','isp'],()=>1],['ocak','Ocak',['pisir']],['musluk',UI.Musluk,['dus','su']],['keyif','Keyif seti',['keyif'],()=>s.ayar.karanlik&&S.var_(s,'keyif')],['direksiyon','Direksiyon','yola'],['kopek','',['sev'],()=>!!s.kopek],['ates',UI.Ates,'ates'],['mangal',UI.Mangal,['pisir'],()=>S.var_(s,'mangal')],['jen','Jeneratör',['jen'],()=>S.var_(s,'jenerator')]];
function noktalar(){const n=$('noktalar');const g=mod==='kamp'&&!odak&&!mek;n.classList.toggle('gizli',!g);if(!g){n.innerHTML='';return}const l=NK.filter(x=>!x[3]||x[3]());if(n.dataset.k!==l.map(x=>x[0]).join()||!n.children.length){n.dataset.k=l.map(x=>x[0]).join();n.innerHTML=l.map(x=>`<button class="nokta" data-n="${x[0]}" aria-label="${es(x[1]?T(x[1]):s.kopek?.ad||'')}"><span>${es(x[1]?T(x[1]):s.kopek?.ad||'')}</span></button>`).join('')}}
function noktaYer(){
 if(mod!=='kamp'||odak)return;
 for(const b of $('noktalar').children){
  const v=W.nokta(b.dataset.n),p=v&&W.ekran(v,innerWidth,innerHeight);
  if(!p||p.x<16||p.x>innerWidth-16||p.y<90||p.y>innerHeight-110){b.style.display='none';continue}
  // 44 px dokunma alanı ve kenardaki uzun etiketler ekranın içinde kalsın.
  const x=Math.max(22,Math.min(innerWidth-22,Math.round(p.x)));
  b.style.display='';
  b.style.transform=`translate(${x}px,${Math.round(p.y)}px)`;
  const etiket=b.firstElementChild;
  etiket.style.left=x<106?'0':'';
  etiket.style.right=x>innerWidth-106?'0':''
 }
}
$('noktalar').onclick=e=>{const b=e.target.closest('.nokta');if(!b)return;rad.ac();const x=NK.find(q=>q[0]===b.dataset.n);if(x[2]==='yola')return yolaCik();if(x[2]==='ates')return kartAc({baslik:UI.Ates_basi,metin:s.kopek?M('{ad} ayağının dibinde. Çıtırtıdan başka gündem yok.',{ad:s.kopek.ad}):UI.Citirtidan_baska_gundem_yok,resim:null,sec:[[UI.Otur_atese_bak,S.eylemler(s).dinlen.engel,()=>eylem('dinlen')],['Yıldızları izle',Y.etkinlikler(s).find(q=>q.id==='yildiz')?.engel??UI.Burada_gokyuzu_kapali,()=>etkin('yildiz')],['Kalk','',()=>{}]]});
 const E=S.eylemler(s);const sec=x[2].flatMap(k=>k==='@is'?S.isler(s).filter(j=>j.ister||j.id==='foto').map(j=>[M('{ad}: {fiyat}',{ad:M(j.ad),fiyat:fiyatAralik(j)}),j.engel,()=>yap(()=>S.calis(s,j.id))]):[[E[k].ad,E[k].engel,()=>eylem(k),E[k].is]]);kartAc({baslik:x[1]||M('{ad}',{ad:s.kopek.ad}),metin:noktaMetin(x[0]),sec:[...sec,['Kapat','',()=>{}]],kopek:x[0]==='kopek'})};
const noktaMetin=k=>({tuvalet:()=>{const v=S.van(s),p=s.tuvalet/v.tank;return M('{n} / {max} litre. {durum}',{n:yu(s.tuvalet),max:v.tank,durum:p>.8?M(UI.Bok_yoluna_gitmeden_Cok_gec_olmadan_):p>.45?M(UI.Yariyi_gecti_Aklinda_olsun):M(UI.Kutsal_bar_huzurlu)})},yatak:()=>s.din<30?UI.Yatak_seni_cagiriyor_Acikca:UI.Carsaf_duz_pencere_manzarali,konsol:()=>UI.Televizyon_karsisinda_dag_dagin_kars,masa:()=>s.aku<500?UI.Ekran_karardi_aku_zayif:UI.Manzarali_ofis_Toplanti_yok,ocak:()=>M(UI.Dolapta_k_ogun_konserve_t_ogun_taze_,{k:s.yemek,t:s.taze}),musluk:()=>M('{n} litre temiz su. Gri su {g} / {m} litre.',{n:yu(s.su),g:yu(s.gri),m:S.griMax(s)}),keyif:()=>UI.Kural_basit_anahtar_kancaya_sonra_se,kopek:()=>M('{huy}. Bağ {n}/100. {bilgi}',{huy:M(s.kopek.huy),n:yu(s.kopek.bag),bilgi:s.kopek.ac>30?M(UI.Ac_belli_ediyor):s.kopek.bec>2?M(UI.Bekle_gel_ve_nobet_biliyor):M(UI.Ogrenecek_daha_cok_seyi_var)}),mangal:()=>UI.Duman_her_zaman_sana_dogru_gelir,jen:()=>UI.Bir_dugme_bir_gurultu_dolan_bir_aku}[k]?.()||'');
function eylem(k){const e=S.eylemler(s)[k];if(e.engel)return uc(e.engel,'e');if(k==='uyu')return geceSec();if(k==='kopek')return kopekSec();if(k==='pisir'){W.D.poz='pisir';setTimeout(()=>W.D.poz='',7000)}if(k==='konsol'){W.D.oyun=1;setTimeout(()=>W.D.oyun=0,9000)}
 const r=yap(e.yap);W.esya(s.esya);if(k==='gez')perde(null,`${S.yolda(s)?'':rs('d-'+S.durak(s).id)}<b>${es(dil(S.durak(s).ad))}</b>${es(dil(r))}`,2200);sonraOlay(k==='gez'?.45:0,k==='gez'&&!S.yolda(s)?'durak':'kamp')}
// Olay, açık bir ekranın üstüne yazmaz: ekran boşalınca gelir, yer değiştiyse vazgeçer.
let sira=0;
function birazdan(e,ms,sonra){
 if(!e)return;
 const no=++sira,g=s.durak,k=s;
 const dene=()=>{
  if(no!==sira||mod!=='kamp'||s!==k||s.durak!==g)return;
  if(odak||perdeAcik||mek)return setTimeout(dene,500);
  // Beklerken oyuncu içerik ayarını değiştirmiş olabilir.
  const kart=typeof e==='function'?e(s):e;
  if(kart&&S.uygun(s,kart.id))olay(kart,sonra)
 };
 setTimeout(dene,ms)
}
function sonraOlay(p,yer){if(mod!=='kamp')return;if(!S.yolda(s)){const b=S.insanBul(s);if(b&&p)return birazdan(b,900)}if(p&&Math.random()<p){birazdan(S.olayBul(s,yer),900)}}
// ---------- odaklar: panel ve kart ----------
function ac(html,o={}){kapat();$('kat').innerHTML=html;odak=o.ad||'panel';kapatici=o.kapat;ofs();altCiz();noktalar();const f=$('kat').querySelector('[data-odak]')||$('kat').querySelector('button:not(:disabled)');if(!dokun)f?.focus({preventScroll:true})}
let mek=false;function mekan(b){if(mek===b)return;mek=b;perde(()=>{W.mekan(b);ofs();altCiz();noktalar()})}
function kapat(){rTaze=0;if(!odak)return;setTimeout(()=>{if(mek&&!odak&&!perdeAcik)mekan(false)},700);$('kat').innerHTML='';odak=null;const k=kapatici;kapatici=null;ofs();altCiz();noktalar();k?.()}
function ofs(){let x=0,y=0;const p=$('panel')||$('olay')||$('galeri');if(p){const r=p.getBoundingClientRect();if(p.id==='panel'&&!mobil())x=(r.width+14)/2-6;else y=Math.min(innerHeight*.3,(innerHeight-r.top)*.46)}else if(mod==='surus')y=mobil()?30:10;else if(mod==='kamp')y=mobil()?24:30;else if(mod==='baslik'){x=mobil()?0:-innerWidth*.2;y=mobil()?innerHeight*.14:innerHeight*.24}if(!W)return;W.D.ofs=[x,y];W.D.yak=$('panel')&&!mobil()?1.16:1;document.body.classList.toggle('acik',!!$('panel'))}
let tur=null;function panel(bas,sek,gov,o={}){const ic=$('ic')?.scrollTop||0,ay=tur===bas+(sek?.a||'');ac(`<section id="panel" class="kut" data-tur="${bas===T('Telefon')?'tel':bas===T('Dükkân')?'duk':''}" role="dialog" aria-label="${es(bas)}"><header>${o.geri?`<button class="d kut" data-k="geri" aria-label="${T('Geri')}">◂</button>`.replace('◂','&lt;'):''}<b>${es(bas)}</b><button class="d kut" data-k="kapat" aria-label="${T('Kapat')}">${simge('kapat','#fbf3e0','#fff','#fff',2)}</button></header>${sek?`<div id="sekme">${sek.l.map(([k,ad])=>`<button class="d kut${k===sek.a?' sec':''}" data-s="${k}">${T(ad)}</button>`).join('')}</div>`:''}<div id="ic">${gov}</div></section>`);if(ay)$('ic').scrollTop=ic;tur=bas+(sek?.a||'');
 $('panel').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;rad.ac();const d=b.dataset;if(d.k==='kapat'){return kapat()}if(d.k==='geri'){return telefon()}if(d.s){return sek.git(d.s)}o.tik?.(d,b)}}
const SI={ipucu:'mesaj',yakit:'yakit',su:'su',bosalt:'tuvalet',tamir:'alet',gez:'harita',kopek:'kopekev',dinlen:'yatak',uyu:'yatak',pisir:'yemek',konsol:'kumar',keyif:'gonul',isp:'kitap',dus:'dus',sev:'pati',jen:'aku',net:'sosyal',balik:'balik',sorf:'dalga',dalis:'dalga',kano:'dalga',zirve:'dag',parasut:'dag',atv:'hizli',kaplica:'dus',gozlem:'kamera',yildiz:'yildiz',plaj:'dalga',spor:'yumruk',basket:'top',bilardo:'top',muzik:'nota',kutup:'kitap',dovus:'yumruk',kamp:'karavan',hasat:'yemek',usta:'alet',foto:'kamera',uzaktan:'sosyal',yz:'yildiz',klinik:'saglik',destek:'gonul',yurut:'canta',hortum:'yakit',paket:'canta',icki:'amhane',dans:'nota',flort:'gonul',eslik:'yatak',masa:'kumar',teklif:'uyari',pay:'kamera',konserve:'yemek',taze:'yemek',mama:'pati',hijyen:'dus',korunma:'gonul',yakitbidon:'yakit',lastik:'top',kayis:'alet',pompa:'su',conta:'tuvalet',laptop:'sosyal',internet:'radyo',jenerator:'aku',panel:'yildiz',tablet:'telefon',saat:'moral',survival:'canta',ilkyardim:'saglik',mangal:'yemek',kislik:'canta',keyif2:'gonul',k1:'para',o1:'para',o2:'para',dukkan:'dukkan',ses:'ses',tit:'telefon',kuf:'mesaj',kar:'amhane',kod:'defter'};
const sim=(k,e,px=3)=>{const i=SI[k.split(':').pop()];return i?`<span class="ik">${simge(i,e?'#7d86a3':'#fbf3e0',e?'#4b5573':'#f2bd2e',e?'#4b5573':'#e2483a',px)}</span>`:''};
const satir=(id,ad,is,sag='',engel='',ek='')=>`<button class="d kut is${SI[id.split(':').pop()]?' si':''}" data-i="${id}" ${engel?'disabled':''} ${ek}>${sim(id,engel)}<b>${es(ad)}</b><small${id==='ses'&&rad.acik?' data-cevirme':''}>${es(engel||is||'')}</small>${sag?`<em>${sag}</em>`:''}</button>`;
// ---------- EYLEM PANELİ ----------
let esek='karavan';function eylemAc(a=esek){const y=S.yolda(s),sehir=!y&&S.durak(s).sehir;if(a==='gece'&&(!sehir||!s.ayar.karanlik))a='karavan';esek=a;if(a==='gece'&&s.slot>=2)mekan(true);const E=S.eylemler(s),e=k=>satir('e:'+k,dil(E[k].ad),dil(E[k].is),'',dil(E[k].engel));const l=[['karavan',UI.Karavan],['kasaba',y?UI.Cevre:UI.Kasaba]];if(sehir&&s.ayar.karanlik)l.push(['gece',UI.Amhane]);let g='';
 if(a==='karavan')g=`<h3>${T('Bakım')}</h3><div class="liste">${e('bosalt')}${e('su')}${e('pisir')}${e('dus')}</div><h3>${T('Dinlen')}</h3><div class="liste">${e('uyu')}${e('dinlen')}${S.var_(s,'konsol')?e('konsol'):''}${s.ayar.karanlik&&S.var_(s,'keyif')?e('keyif'):''}${s.kopek?e('sev'):''}</div><h3>${T('Elektrik ve öğrenme')}</h3><div class="liste">${S.var_(s,'internet')?e('net'):''}${S.var_(s,'jenerator')?e('jen'):''}${e('isp')}</div>`;
 if(a==='kasaba'){const j=S.isler(s),et=Y.etkinlikler(s);et.forEach(x=>x.engel||on_('a-'+x.id));const sg=Y.sagliklar(s),so=Y.sokaklar(s);g=`${y?'':`<h3>${T('İkmal')}</h3><div class="liste">${e('yakit')}${e('su')}${e('bosalt')}${e('tamir')}<button class="d kut is si" data-i="u:dukkan">${sim('dukkan')}<b>${T(UI.Dukkana_gir)}</b><small>${T('Yemek, yedek parça, cihaz')}</small></button></div>`}<h3>${T('Yapılacaklar')}</h3><div class="liste">${e('gez')}${!s.kopek&&sehir?e('kopek'):''}${et.map(x=>satir('t:'+x.id,dil(x.ad),dil(x.is),x.para?para(x.para):'',dil(x.engel))).join('')}</div><h3>${T('İş')}</h3><div class="liste">${j.map(x=>satir('j:'+x.id,dil(x.ad),dil(x.is),fiyatAralik(x),dil(x.engel))).join('')}</div>${y?'':`<h3>${T('Sağlık')}</h3><div class="liste">${sg.map(x=>satir('h:'+x.id,dil(x.ad),dil(x.is),'',dil(x.engel))).join('')}</div>`}${!y&&s.ayar.karanlik?`<h3>${T('Karanlık işler')}</h3><div class="liste">${so.map(x=>satir('k:'+x.id,dil(x.ad),dil(x.is),'',dil(x.engel))).join('')}</div>`:''}`}
 if(a==='gece')g=`${rs('a-bar')}<div class="kart"><p>${s.slot<2?T('Kapı kapalı, neon sönük. Akşamı bekle.'):T('Neon cızırdıyor, bas göğsüne vuruyor. Adını soran yok.')}</p></div><div class="liste">${Y.amhane(s).map(x=>satir('a:'+x.id,dil(x.ad),dil(x.is),'',dil(x.engel))).join('')}</div>`;
 panel(y?T('Yol kenarı'):T(S.durak(s).ad),{l,a,git:eylemAc},g,{tik:d=>{if(!d.i)return;const[t,k]=d.i.split(':');if(t==='e'){const say=['net','su','bosalt','yakit','tamir','isp'].includes(k);if(!say)kapat();eylem(k);if(say&&odak)eylemAc()}if(t==='u')uygulama('dukkan');if(t==='j'){kapat();yap(()=>S.calis(s,k));sonraOlay(.25,'durak')}if(t==='t'){kapat();etkin(k)}if(t==='h'){kapat();if(k==='destek'){let r;perde(()=>{r=yap(()=>Y.saglikYap(s,k),{sus:1});$('perdeyazi').innerHTML=`${rs('a-destek')}<b>${T('Destek merkezi')}</b>${es(dil(r))}`},`${rs('a-destek')}<b>${T('Destek merkezi')}</b>`,3200)}else yap(()=>Y.saglikYap(s,k))}if(t==='k'){kapat();yap(()=>Y.sokakYap(s,k));agir()}if(t==='a')amh(k)}})}
function amh(k){if(k==='masa')return masa();if(k==='teklif')return teklif();yap(()=>Y.amhaneYap(s,k));if(odak)eylemAc('gece')}
function teklif(){const l=Object.entries(Y.MADDE).filter(([k])=>k!=='alkol');kartAc({baslik:'Masaya gelen teklif',metin:M('Karşındaki gülümsüyor. Sesini alçaltmasına gerek yok, müzik yeterince yüksek. Durumun: {durum}.',{durum:M(Y.rutbe(s))}),sec:[...l.map(([k,m])=>[M(UI.ad_fiyat,{ad:M(m.ad),fiyat:bedel(m.fiyat)}),s.para<m.fiyat?'Paran yetmiyor':'',()=>{const r=yap(()=>Y.kullan(s,k));if(/tavanda/.test(r))perde(kampKur,rs('a-hastane')+`<b>${T('Beyaz bir tavan')}</b>${T('Üç gün geçmiş. Biri seni bulmuş.')}`,2600)},m.agir?UI.Bugun_direksiyon_yok_Yarin_bedeli_va:m.surer?UI.Hafif_baslar_uzun_surer:UI.Bugun_direksiyon_yok]),[UI.Bana_gelmez,'',()=>yap(()=>{Y.kazan(s,'irade',.45);return UI.Kalktin_Disarida_hava_temizdi_Sen_de})]]})}
// ---------- TELEFON ----------
const UYG=[['atlas','Atlas','harita'],['dukkan','Dükkân','dukkan'],['karavan',UI.Karavan,'karavan'],['mesaj','Kişiler','mesaj'],['sosyal','Sosyal','sosyal'],['defter',UI.Defter,'defter'],['radyo','Radyo','radyo'],['banka','Banka','banka'],['kumar',UI.Kumar,'kumar'],['ben',UI.Ben,'ben'],['ayar','Ayarlar','ayar']];
function telefon(){panel(T('Telefon'),null,`<div class="uyg">${UYG.filter(u=>s.ayar.karanlik||u[0]!=='kumar').map(([k,ad,i])=>`<button class="d kut" data-u="${k}">${simge(i,'#fbf3e0','#58b7d8','#e2483a',5)}${T(ad)}</button>`).join('')}</div><p class="soluk" style="margin-top:20px">${S.havaBilgi(s)?T('Yarın: {hava}.',{hava:kucuk(S.HAVA[s.havaYarin])}):rad.acik?T('Radyo söyledi, yarın: {hava}.',{hava:kucuk(S.HAVA[s.havaYarin])}):T('Çekmiyor. Hava durumu için radyoyu aç ya da uydu internet al.')}</p>`,{tik:d=>d.u&&uygulama(d.u)})}
let alt={dukkan:'sarf'};const olc=(ad,p,t,ters)=>`<div class="olc"><span>${T(ad)}</span><div class="cb" style="--r:${seviye(p,ters)}"><i style="width:${Math.max(1,Math.min(100,p))}%"></i></div><span>${t}</span></div>`;
function uygulama(k,a){if(k==='atlas'){kapat();return atlasAc()}if(k==='kumar')return masa();const G={geri:1};
 if(k==='dukkan'){a=alt.dukkan=a||alt.dukkan;const kg=S.agirlik(s),mx=S.yukMax(s);return panel(T('Dükkân'),{l:[['sarf',UI.Sarf],['parca',UI.Yedek],['cihaz',UI.Cihaz],['rahat',UI.Kamp]],a,git:x=>uygulama('dukkan',x)},`${olc(UI.Yuk,kg/mx*100,`${kg}/${mx} kg`,1)}${S.yolda(s)?`<div class="kart">${T(UI.Yolda_dukkan_yok_Kasabaya_varinca_ac)}</div>`:''}<div class="liste">${Object.entries(D.ITEMS).filter(([i,x])=>x.tur===a&&S.uygun(s,i)&&(!x.k||s.ayar.karanlik)&&(!x.kopek||s.kopek)).map(([i,x])=>{const n=i==='konserve'?s.yemek:i==='taze'?s.taze:i==='mama'?s.mama:s.esya[i]||0,f=S.fiyat(s,x.fiyat);const tek=(x.tur==='cihaz'||x.tur==='rahat')&&n>0;return`<div class="kart" style="margin:0;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 13px;align-items:center">${sim(i,0,4)}<div><b>${T(x.ad)}</b>${n?` <span style="color:var(--sari)">${['konserve','taze'].includes(i)?T('{n} öğün',{n}):i==='mama'?T('{n} gün',{n}):'×'+n}</span>`:''}<div class="soluk">${es(dil(x.is))}. ${kgYazi(x.kg)} kg</div></div><div style="display:grid;gap:8px"><button class="d kut sar" data-al="${i}" ${S.yolda(s)||s.para<f||tek?'disabled':''}>${tek?T('Var'):para(f)}</button>${n&&x.tur!=='sarf'&&!S.yolda(s)?`<button class="d kut" data-sat="${i}">${T('Sat')}</button>`:''}</div></div>`}).join('')}</div>`,{...G,tik:d=>{if(d.al){const h=yap(()=>S.satinAl(s,d.al),{sus:1});if(h)uc(h,'e');else uc(M('{ad} alındı',{ad:M(D.ITEMS[d.al].ad)}),'a')}if(d.sat)yap(()=>S.sat(s,d.sat));W.esya(s.esya);uygulama('dukkan')}})}
 if(k==='karavan'){const v=S.van(s),P={motor:'Motor',lastik:'Lastikler',pompa:'Su pompası',vana:'Tuvalet vanası',aku:UI.Aku_sagligi,jen:'Jeneratör'};return panel(v.ad,null,`<h3>${T('Tanklar')}</h3>${olc(UI.Tuvalet,s.tuvalet/v.tank*100,`${yu(s.tuvalet)}/${v.tank} L`,1)}${olc(UI.Gri_su,s.gri/S.griMax(s)*100,`${yu(s.gri)}/${S.griMax(s)} L`,1)}${olc(UI.Temiz_su,s.su/v.su*100,`${yu(s.su)}/${v.su} L`)}${olc(UI.Yakit,s.yakit/v.yakitDepo*100,`${yu(s.yakit)}/${v.yakitDepo} L`)}${olc(UI.Aku,s.aku/S.akuMax(s)*100,`${bin(s.aku)} Wh`)}${olc(UI.Yuk,S.agirlik(s)/S.yukMax(s)*100,`${S.agirlik(s)}/${S.yukMax(s)} kg`,1)}<div class="kart"><p style="margin:0!important">${T('Menzil {km} km. 100 kilometrede {litre} litre.',{km:bin(S.menzil(s)),litre:sayi(S.tuketim(s),1)})} ${T(v.not)}</p></div><h3>${T('Parçalar')}</h3>${Object.keys(P).filter(q=>q!=='jen'||S.var_(s,'jenerator')).map(q=>olc(P[q],s.parca[q],dil(S.parcaDurum(s.parca[q])))).join('')}<h3>${T('Karavandakiler')}</h3>${Object.entries(s.esya).filter(([i,n])=>n>0&&S.uygun(s,i)).map(([i,n])=>`<div class="olc" style="grid-template-columns:minmax(0,1fr) auto"><span>${T(D.ITEMS[i].ad)}${n>1?' ×'+n:''}</span><span class="soluk">${kgYazi(D.ITEMS[i].kg)} kg</span></div>`).join('')||`<p class="soluk">${T('Bomboş. Yankı yapıyor.')}</p>`}`,G)}
 if(k==='mesaj'){const l=Object.entries(s.insan);return panel(T('Kişiler'),null,l.length?l.sort((a,b)=>b[1].dost-a[1].dost).map(([p,q])=>`<div class="kart kisi"><img src="${portre(p)}" alt=""><div><b>${T(D.PEOPLE[p].ad)}</b> <span style="color:#ff8a7a">${'♥'.repeat(0)}</span>${`<span style="display:inline-flex;gap:3px;vertical-align:-1px">${simge('gonul','#e2483a','#e2483a','#e2483a',2).repeat(Math.min(5,q.dost))}</span>`}<div class="soluk">${T(D.PEOPLE[p].kim)}</div><div class="soluk">${es(T('Son görülen: {yer}',{yer:M(D.STOPS[q.son].ad)}))}</div></div></div>`).join(''):`<div class="kart">${T('Henüz kimse yok. Yol uzun, insanlar çok.')}</div>`,G)}
 if(k==='sosyal'){const en=Y.paylasEngel(s);return panel(T('Sosyal'),null,`<div class="kart"><b style="font-size:33px;color:var(--sari)">${T('{n} takipçi',{n:s.takipci})}</b><p class="soluk">${T(UI.ui900_takipciden_sonra_her_sabah_cebin)}</p></div><div class="liste">${satir('pay',T('Bugünü paylaş'),T('Fotoğraf, iki cümle, köpek'),'',dil(en))}</div>${s.akis.map(x=>`<div class="kart" style="margin-top:12px"><b>${es(s.ad)}</b> <span class="soluk">${es(dil(D.STOPS[x.d].ad))}, ${gun(x.g+1)}</span><p>${es(dil(x.t))}</p><p class="soluk">${simge('gonul','#e2483a','#e2483a','#e2483a',2).replace('class="sm"','class="sm" style="display:inline-block;vertical-align:-2px"')} ${bin(x.b)}</p>${x.y.map(q=>`<p class="soluk">${es(dil(q))}</p>`).join('')}</div>`).join('')}`,{...G,tik:d=>{if(d.i==='pay'){yap(()=>Y.paylas(s));uygulama('sosyal')}}})}
 if(k==='banka'){return panel(T('Banka'),null,`<div class="kart"><b style="font-size:33px;color:var(--sari)">${para(s.para)}</b><p class="soluk">${T('Toplam harcanan {toplam}. İşten kazanılan {is}.',{toplam:para(s.istat.harcanan),is:para(s.istat.is)})}</p></div>${s.borc>0?`<div class="kart"><b>${T('Kredi borcu {borc}',{borc:para(s.borc)})}</b><p class="soluk">${T('Her gün binde 3,5 büyür.')}</p></div>`:''}<div class="liste">${satir('k1',T('{tutar} kredi çek',{tutar:para(1000)}),T('Limit {tutar}',{tutar:para(Y.limit(s))}),'',s.borc+1000>Y.limit(s)?T('Limitin doldu'):'')}${satir('o1',T('{tutar} öde',{tutar:para(500)}),T('Borçtan düş'),'',s.borc<1?T('Borcun yok'):s.para<1?T('Paran yok'):'')}${satir('o2',T('Hepsini kapat'),T('Hafifle'),'',s.borc<1?T('Borcun yok'):s.para<s.borc?'Paran yetmiyor':'')}</div>`,{...G,tik:d=>{if(d.i){yap(()=>Y.kredi(s,d.i==='k1'?1000:d.i==='o1'?-500:-s.borc-1));uygulama('banka')}}})}
 if(k==='ben'){const b=Object.entries(s.bag).filter(([,v])=>v>3);return panel(s.ad,null,`<div class="kart kisi"><img src="${PORTRE.tarik}" alt=""><div><b>${es(s.ad)}</b><div class="soluk">${gun(s.gun+1)}, ${es(dil(S.durak(s).ad))}</div><div class="soluk">${T('{n} kartpostal',{n:s.kart?.length||0})}, ${T('{n} tanıdık',{n:Object.keys(s.insan).length})}</div></div></div>${s.kopek?`<div class="kart kisi"><img src="${kopekPortre()}" alt=""><div><b>${es(s.kopek.ad)}</b><div class="soluk">${es(dil(s.kopek.huy))}</div><div class="soluk">${T('Bağ {n}/100',{n:yu(s.kopek.bag)})}</div></div></div>`:''}${olc('Sağlık',s.saglik,yu(s.saglik))}${olc(UI.Dinclik,s.din,yu(s.din))}${olc(UI.Moral,s.moral,yu(s.moral))}${olc(UI.Insan,s.sosyal,yu(s.sosyal))}<h3>${T('Nitelikler')}</h3>${Object.entries(Y.NIT).map(([q,ad])=>olc(ad,s.nit[q]*10,sayi(s.nit[q],1))).join('')}${olc(UI.Ispanyolca,s.isp*10,`${S.isp(s)}/10`)}${s.ayar.karanlik?`<h3>${T('Alışkanlıklar')}</h3><div class="kart"><b>${dil(Y.rutbe(s))}</b><p class="soluk">${b.length?T('Destek merkezi her şehirde var ve ücretsiz.'):T('Böyle kalmak da bir karar.')}</p></div>${b.map(([q,v])=>olc(q==='kumar'?UI.Kumar:Y.MADDE[q].ad,v,yu(v),1)).join('')}`:''}<h3>${T('Yolun özeti')}</h3><p>${T(UI.km_km_gun_gece,{km:bin(s.toplamKm),gun:T('{n} gün',{n:s.gun+1}),gece:T(UI.n_gece,{n:s.istat.gece})})} ${T('{n} fotoğraf',{n:s.istat.foto})}, ${T('{n} arıza',{n:s.istat.ariza})}, ${T('{n} tuvalet faciası',{n:s.istat.tasma||0})}.</p>`,G)}
 if(k==='defter')return kitaplik(s,a,telefon)
 if(k==='radyo'){const b=rad.bilgi(),c=KANAL[rad.no];const v_=panel(T('Radyo'),null,`<div class="kart cl" style="--r:${c.renk}"><span class="soluk"${rad.acik?' data-cevirme':''}>${rad.acik?`${c.ad}, ${c.fr}`:T('Kapalı')}</span><b${rad.acik&&b?' data-cevirme':''}>${rad.acik&&b?es(b.ad):T('Sessizlik')}</b><span${rad.acik&&b?' data-cevirme':''}>${rad.acik&&b?es(b.kim):T('Yolun kendi sesi')}</span><div class="sira"><button class="d kut" data-r="ac">${rad.acik?T('Kapat'):T('Aç')}</button><button class="d kut" data-r="atla" ${rad.acik?'':'disabled'}>${T('Sıradaki')}</button><button class="d kut" data-r="-" aria-label="${T('Sesi kıs')}">−</button><span class="sv">${Math.round(rad.ses*10)}</span><button class="d kut" data-r="+" aria-label="${T('Sesi aç')}">+</button></div></div><h3>${T('Kanallar')}</h3><div class="liste">${KANAL.map((q,i)=>q.parca?`<button class="d kut is${rad.acik&&i===rad.no?' sec':''}" data-cevirme data-kn="${i}"><b>${q.ad}</b><small${rad.acik&&i===rad.no?' style="color:#20180a"':''}>${q.kim}</small><em>${q.fr}</em></button>`:'').join('')}</div>${haber()[0]?`<h3>${T('Haber')}</h3><div class="kart"><p style="margin:0!important">${haber()[0]}</p></div>`:''}`,{...G,tik:d=>{rad.ac();if(d.kn!=null){if(!rad.acik){rad.kanal(+d.kn);rad.ackapa(true)}else rad.kanal(+d.kn)}if(d.r==='ac'){if(!rad.acik&&!KANAL[rad.no].parca)rad.kanal(1);rad.ackapa(!rad.acik)}if(d.r==='atla')rad.atla();if(d.r==='-'||d.r==='+'){rad.sesAyar(rad.ses+(d.r==='+'?.1:-.1));radKoy();uygulama('radyo')}}});rTaze=1;return v_}
 if(k==='kunye')return panel(T('Künye'),null,`<div class="kart"><h3>Irrevocable · ${T('Sürüm {no}',{no:'3.2'})}</h3><p>${T('Kartlar, portreler ve kapak görselleri yapay zekâ ile üretildi.')}</p>
 <p><a href="./THREE-LICENSE.txt" target="_blank" rel="noopener" data-cevirme>three.js · MIT</a></p><p><a href="./JERSEY-OFL.txt" target="_blank" rel="noopener" data-cevirme>Jersey 20 · SIL OFL 1.1</a></p></div>
 <button class="d kut" data-i="ayar">${T('Ayarlara dön')}</button>`,{tik:d=>{if(d.i==='ayar')uygulama('ayar')}});
 if(k==='ayar')return panel(T('Ayarlar'),null,`<div class="liste">${satir('ses',T(rad.acik?'Radyo: açık':'Radyo: kapalı'),rad.acik?es(calanYazi()):T('Oyundaki tek ses radyodur'))}${satir('kuf',T(s.ayar.kufur?'Küfür: açık':'Küfür: kapalı'),T('İnsanlar gerçek hayattaki gibi konuşur'))}
${satir('graf',goruntu==='tam'?T('Görüntü: Tam'):goruntu==='hafif'?T('Görüntü: Hafif'):T('Görüntü: Otomatik'),T(W.D.hafif?'Gölge yok, seyrek bitki, 30 kare':'Tam ayrıntı'))}
${satir('ipucu',T('İpuçlarını tekrar göster'),T('Yolda altı kısa not'))}
${satir('kar',T(s.ayar.karanlik?'Karanlık taraf: açık':'Karanlık taraf: kapalı'),T('Amhane, madde, kumar ve sokak işleri'))}${HAZIR.length>1?HAZIR.map(d=>satir('dil'+d,adlar[d](),'',d===dilKodu()?'✓':'')).join(''):''}${satir('kunye',T('Künye'),T('Sürüm ve lisanslar'))}</div>
 <h3>${T('Nasıl oynanır')}</h3><div class="kart"><p>${T('Amaç, karavanla New York’tan Ushuaia’ya varmak. Yakıtı, suyu, tuvaleti, uykunu ve moralini gözet. Yolda çalış, insanlarla tanış, defterindeki 12 hayalin peşine düş.')}</p>${IPUCU.map(q=>`<p>${es(T(q))}</p>`).join('')}</div>
 <h3>${T('Tuşlar')}</h3>
 <dl class="tuslar">${[[T('Boşluk'),T('Fren')],['F',T('Fotoğraf çek')],['C',T('Kamera değiştir')],['R',T('Radyo kanalı değiştir')],['H',T('Hızlı sürüş')],['M',T('Sürüşte mola, kampta Atlas')],['E',T('Eylem')],['T',T('Telefon')],['K',T('Kitaplık')],['Y',T('Yola çık')],[T('Esc'),T('Paneli kapat')]].map(([t,k])=>`<dt>${t}</dt><dd>${k}</dd>`).join('')}</dl>
 <h3>${T('Kayıt')}</h3><p class="soluk">${T('Her adımda kendiliğinden {n}. yuvaya kaydedilir. Kayıt bu tarayıcıda durur.',{n:yuva})}</p><div class="liste">${[1,2,3].map(n=>{const q=n===yuva?s:yukle(n);return satir('y'+n,T(n===yuva?'{n}. yuvaya geç (şu an)':'{n}. yuvaya geç',{n}),q?T(UI.ad_yer_n_gun,{ad:q.ad,yer:M(D.STOPS[q.durak].ad),n:q.gun+1}):T('Boş: buradan kopya açar'),'',n===yuva?T('Zaten buradasın'):'')}).join('')}${satir('kod',T('Kayıt kodunu kopyala'),T('Başka cihaza taşımak için'))}</div><h3>${T('Kod ile yükle')}</h3><textarea id="kodyaz" placeholder="${T('Kodu buraya yapıştır')}"></textarea><button class="d kut" data-i="yuk" style="width:100%;text-align:center;margin:12px 0">${T('Kodu yükle')}</button><button class="d kut kir" data-i="cik" style="width:100%;text-align:center">${T('Ana ekrana dön')}</button>`,{...G,tik:d=>{const i=d.i;if(!i)return;if(i==='ses'){rad.ac();if(!rad.acik&&!KANAL[rad.no].parca)rad.kanal(1);rad.ackapa(!rad.acik)}
 if(i==='kunye')return uygulama('kunye');
 if(i==='graf'){goruntu=goruntu==='oto'?'hafif':goruntu==='hafif'?'tam':'oto';if(goruntu==='tam')W.D.ince=360;koy('irv.graf',goruntu);goruntuKur()}
 if(i==='ipucu'){rehber.sifirla();kapat();return}
 if(/^dil/.test(i)){
  const yeni=i.slice(3);
  if(yeni===dilKodu())return;
  return dilDegis(yeni)
 }
 if(i==='kuf')s.ayar.kufur=!s.ayar.kufur;if(i==='kar'){
 if(!s.ayar.karanlik&&izin!==true){return sor(M('18 yaşındayım, hepsi açık'),()=>{izin=true;yaz('irv.izin',izin);s.ayar.karanlik=true;hud()})}
 s.ayar.karanlik=!s.ayar.karanlik;if(!s.ayar.karanlik)s.ayar.kufur=false;hud()
 }if(i==='kod'){const kod=btoa(unescape(encodeURIComponent(JSON.stringify(s))));$('kodyaz').value=kod;$('kodyaz').select();return kopyala(kod)};if(i==='yuk'){try{const q=JSON.parse(decodeURIComponent(escape(atob($('kodyaz').value.trim()))));if(q.v!==1||!q.gunluk||!D.STOPS[q.durak])throw 0;return sor(M('Bu yuvadaki kaydı kodla değiştirmek istiyor musun?'),()=>{s=q;hazirla();kaydet();devam(s);return 1})}catch{return uc(UI.Bu_kod_okunmadi,'e')}}if(i==='cik'){kaydet();location.reload();return}if(/^y\d/.test(i)){kaydet();const n=+i[1],q=yukle(n);yuva=n;if(q){s=q;hazirla()}else{foto=foto.slice();fotoYaz()}kaydet();return devam(s)}kaydet();uygulama('ayar')}})}
// Tarayıcı kutusu (confirm) çerçeve içinde açılmayabilir; soru oyunun kendi kartında sorulur.
function sor(m,evet){const don=()=>uygulama('ayar');kapat();kartAc({baslik:M('Ayarlar'),metin:m,sec:[[M('Vazgeç'),'',()=>setTimeout(don,60)],[M('Tamam'),'',()=>{if(!evet()){kaydet();setTimeout(don,60)}}]]})}
// Aynı defter kayıtlı oyundan, ana menüden ve telefondan açılabilir.
function kitaplik(k,sekme='kart',geri){
 const ana=mod==='baslik',onizle=!k
 const okur=k||S.newGame()
 const once=document.activeElement
 const arka=['baslik','ust','alt','noktalar','sahne'].map($)
 const don=()=>{arka.forEach(el=>el.inert=false);if(once?.isConnected)once.focus({preventScroll:true})}
 defteriAc({s:okur,foto:onizle?[]:ana?fotoOku(sonDolu()):foto,ac,kapat,geri,es,sekme,kopyala,onizle,don,
  baslat:W?()=>yuvaAc(true):null,bildirim:uc,
  dil:t=>T(t).replace(/\{([^|{}]*)\|([^{}]*)\}/g,(_,a,b)=>okur.ayar.kufur?a:b),
  kaydet:()=>{if(ana){sakla(sonDolu(),k)}else kaydet()}
 })
 arka.forEach(el=>el.inert=true)
}
async function kopyala(t){try{await navigator.clipboard.writeText(t);uc(UI.Kopyalandi,'a')}catch{uc('Tarayıcı kopyalamaya izin vermedi','e')}}
// ---------- OLAY KARTI ----------
const portre=p=>PORTRE[p],kopekPortre=(k=s.kopek)=>PORTRE[KOP[k.id]];
function kartAc(o){const r=(o.an&&ru(o.an))||o.resim||(o.kopek&&s.kopek?kopekPortre():null);ac(`<section id="olay" class="kut${r?'':' yalin'}${o.an?' genis':''}" role="dialog" aria-label="${es(dil(o.baslik))}">${r?`<img src="${r}" alt="">`:''}<div><h2>${es(dil(o.baslik))}</h2><p></p></div><div class="sec_">${o.sec.map(([t,en,,is],i)=>`<button class="d kut" data-c="${i}" ${en?'disabled':''}>${es(dil(t))}${en||is?`<small ${en?'':'style="color:var(--soluk)"'}>${es(dil(en||is))}</small>`:''}</button>`).join('')}</div></section>`,{ad:'olay'});
 const p=$('olay').querySelector('p'),t=dil(o.metin);let i=0;const yz=()=>{if(!p.isConnected)return;i+=2;p.textContent=t.slice(0,i);if(i<t.length)setTimeout(yz,16);};if(az)p.textContent=t;else{p.style.minHeight='';p.textContent=t;const h=p.offsetHeight;p.style.minHeight=h+'px';p.textContent='';yz()}ofs();
 $('olay').onclick=e=>{const b=e.target.closest('[data-c]');if(!b){i=1e6;p.textContent=t;return}if(b.disabled)return;rad.ac();kapat();o.sec[+b.dataset.c][2]()}}
function olay(e,sonra){if(e.p&&mod==='kamp'&&e.p!=='cem'&&e.p!=='ada'&&e.id!=='nils4'||e.id==='ada4')W.misafirKoy(D.PEOPLE[e.p].gor);const kopekli=/kopek|kiskanc/.test(e.id);
 kartAc({baslik:e.p?M('{ad}: {baslik}',{ad:D.PEOPLE[e.p].ad,baslik:M(e.baslik)}):e.baslik,metin:e.metin,resim:e.p?portre(e.p):null,an:anRes(e),kopek:kopekli,sec:e.c.map((c,i)=>[c.t,S.sartYok(s,c),()=>{const g=s.gun;let r;yap(()=>{r=S.secimYap(s,e,i);W.esya(s.esya)},{sus:0});kartAc({baslik:e.baslik,metin:r.r,resim:e.p?portre(e.p):null,an:sonAn?'a-'+sonAn:anRes(e),kopek:kopekli,sec:[[UI.Devam,'',()=>{sonAn=null;hud();if(s.gun-g>1&&mod==='kamp'){perde(()=>{kampKur();hud()},`<b>${gun(s.gun+1)}</b>${S.tarihYazi(s)}`);}sonra?.()}]]})}])})}
// ---------- GECE ----------
function geceSec(){const l=S.geceYerleri(s);kartAc({baslik:UI.Geceyi_nerede_gecireceksin,metin:s.havaYarin==='firtina'&&S.havaBilgi(s)?UI.Hava_uygulamasi_kirmizi_gece_firtina:s.isi>30?UI.Mavi_isiklar_aklinda_Goze_batmayan_b:UI.Yer_secmek_yari_uykudur_Diger_yarisi,sec:[...l.map(y=>[y.ucret?M(UI.ad_fiyat,{ad:M(y.ad),fiyat:bedel(y.ucret)}):M('{ad}, bedava',{ad:M(y.ad)}),y.ucret>s.para&&y.ucret>0?'Paran yetmiyor':'',()=>gece(y.id),M('{acik}. Risk %{n}',{acik:M(y.is),n:y.risk})]),[UI.Daha_yatma,'',()=>{}]]})}
function gece(id){let r;const g=s.gun;const oz={n:s.istat.nezaret||0,h:s.istat.hastane||0};s.bildir=[];r=S.uyu(s,id);if(r.hata)return uc(r.hata,'e');Y.yakalandi(s);const ag=(s.istat.nezaret||0)>oz.n?'nezaret':(s.istat.hastane||0)>oz.h?'hastane':0;kaydet();perde(()=>{kampKur();hud()},`${ag?rs('a-'+ag):''}<b>${gun(s.gun+1)}</b>${S.tarihYazi(s)}, ${es(S.yolda(s)?T('{yer} yolu',{yer:M(S.hedef(s).ad)}):T(S.durak(s).ad))}<br><span style="color:var(--soluk)">${es(dil(s.gunluk.find(x=>x.g>=g)?.t||''))}</span>`,1700).then(()=>{uc(M('Dinçlik {n}',{n:yu(s.din)}),'a');if(s.ayar.karanlik&&s.yok>.35)uc(UI.Yoksunluk_bugun_zor_gececek,'e');(s.bildir||[]).forEach(t=>damgaBildir(t,s));if(r.ev)olay(r.ev);else if(Math.random()<.45){const e=S.olayBul(s,'kamp');if(e)olay(e)}else sonraOlay(1,'kamp')})}
// ---------- KÖPEK ----------
function kopekSec(){kartAc({baslik:M('Barınak'),an:'a-barinak',metin:M('Üç çift göz. Biri seni çoktan seçti, kararı sana bırakıyormuş gibi yapıyor.'),sec:[...D.DOGS.map((d,i)=>[M('{ad}: {huy}',{ad:d.ad,huy:M(d.huy)}),'',()=>kopekAd(i),d.is]),[M('Bugün değil'),'',()=>{}]]})}
function kopekAd(i){const d=D.DOGS[i];ac(`<section id="olay" class="kut"><img src="${kopekPortre({...d})}" alt=""><div><h2>${T('Adı ne olsun?')}</h2><input id="kad" maxlength="14" value="${es(d.ad)}" aria-label="${T('Köpeğin adı')}"></div><div class="sec_"><button class="d kut yes">${T('Tamam, gidelim')}</button></div></section>`,{ad:'olay'});$('olay').querySelector('button').onclick=()=>{const a=$('kad').value.trim()||d.ad;kapat();yap(()=>{S.kopekAl(s,i,a);return M('{ad} ön koltuğu seçti.',{ad:a})});W.kopekKoy(s.kopek);hud()}}
// ---------- MİNİ OYUN: zamanlama ----------
function etkin(id){const e=Y.etkinlikler(s).find(x=>x.id===id);if(!e||e.engel)return uc(e?.engel||M('Burada olmaz'),'e');const bit=p=>{let r;perde(()=>{r=yap(()=>Y.etkinlik(s,id,p),{sus:1});kapat()},'').then(()=>{uc(r);hud();sonraOlay(.2,'kamp')})};if(!e.mini){let r;perde(()=>{r=yap(()=>Y.etkinlik(s,id),{sus:1});$('perdeyazi').innerHTML=`${rs('a-'+id)}<b>${es(dil(e.ad))}</b>${es(dil(r))}`},`${rs('a-'+id)}<b>${es(dil(e.ad))}</b>`,2700).then(()=>{hud();sonraOlay(.2,'kamp')});return}mini(e,bit)}
function mini(e,bit){ac(`<div id="mini" class="tam"><div class="kut"><h2>${es(dil(e.ad))}</h2><div id="mt">${T('Sarı bölgede bas. Üç deneme.')}</div><canvas width="240" height="160"></canvas><button class="d kut yes" style="width:100%;text-align:center;font-size:26px;font-weight:700;min-height:60px" data-odak>${T('Şimdi!')}</button></div></div>`,{ad:'mini'});const c=$('mini').querySelector('canvas'),x=c.getContext('2d'),b=$('mini').querySelector('button');let n=0,top=0,t0=performance.now(),yer=.3+Math.random()*.45,gen=.2,hiz=1.15,dur=0,son=-1,bitti=0;const im=on_('a-'+e.id);
 const konm=t=>{const u=(t*hiz)%2;return u<1?u:2-u};const ciz=()=>{if(!c.isConnected)return;const t=(performance.now()-t0)/1000,p=dur?son:konm(t);x.fillStyle='#20304a';x.fillRect(0,0,240,160);
   // sahne nefes alır, isabette sarsılır
   const k=dur&&!az?3:0;if(im.complete&&im.naturalWidth)x.drawImage(im,-6+Math.round(az?0:Math.sin(t*1.7)*3+Math.sin(t*61)*k),-4+Math.round(az?0:Math.sin(t*2.3)*2+Math.cos(t*53)*k),252,168);
   x.save();x.translate(30,87);
  x.fillStyle='#0d0f18';x.fillRect(8,54,164,13);x.fillStyle='#39425e';x.fillRect(10,56,160,9);x.fillStyle='#f2bd2e';x.fillRect(10+Math.round((yer-gen/2)*160),56,Math.round(gen*160),9);x.fillStyle='#8fe08a';x.fillRect(10+Math.round((yer-gen/7)*160),56,Math.max(3,Math.round(gen/3.5*160)),9);x.fillStyle='#fbf3e0';x.fillRect(9+Math.round(p*160),52,3,17);x.restore();requestAnimationFrame(ciz)};ciz();
 b.onclick=()=>{if(dur||bitti)return;const p=konm((performance.now()-t0)/1000),d=Math.abs(p-yer);son=p;const q=d<gen/7?1:d<gen/2?.72:Math.max(0,.4-d);top+=q;n++;dur=q>.5?1:-1;$('mt').textContent=q===1?T('Tam isabet!'):q>.5?T('Güzel.'):T('Kaçtı.');setTimeout(()=>{if(!c.isConnected)return;if(n>=3){bitti=1;return bit(top/3)}dur=0;yer=.2+Math.random()*.6;gen*=.82;hiz*=1.22;t0=performance.now();$('mt').textContent=T('{an}. {n} deneme kaldı.',{an:dil(e.mini),n:3-n})},620)}}
// ---------- 21 ----------
function masa(){if(!s.ayar.karanlik)return;let m=null;const kg=k=>`<div class="kg${k.r%2?' k':''}"><span>${{1:'A',11:'J',12:'Q',13:'K'}[k.d]||k.d}</span>${simge('gonul',k.r%2?'#c22f25':'#20180a',k.r%2?'#c22f25':'#20180a','',k.r>1?2:3)}</div>`;const ciz=()=>{kapatici=null;ac(`<div id="mini" class="tam"><div class="kut"><h2>21</h2>${m?'':rs('a-kumar')}<div>${m?'':T('Yirmi biri geçme, kasayı geç.')} <b style="color:var(--sari)">${es(T('Cebinde {para}',{para:bedel(s.para)}))}</b></div>${m?`<div>${m.bit?T('Kasa: {n}',{n:Y.el21(m.k)}):T('Kasa')}</div><div class="eller">${m.k.map((k,i)=>i&&!m.bit?'<div class="kg t"></div>':kg(k)).join('')}</div><div>${T('Sen: {n}',{n:Y.el21(m.o)})}</div><div class="eller">${m.o.map(kg).join('')}</div>`:''}${m?.bit?`<p style="font-size:24px;color:${m.g>1?'#8fe08a':m.g===1?'#fbf3e0':'#ff8a7a'}">${es(dil(m.y))}</p>`:''}<div style="display:flex;gap:11px;flex-wrap:wrap;justify-content:center">${m&&!m.bit?`<button class="d kut yes" data-m="cek" data-odak>${T('Kart çek')}</button><button class="d kut" data-m="dur">${T('Dur')}</button>`:[10,25,100].map(n=>`<button class="d kut sar" data-b="${n}" ${s.para<n?'disabled':''}>${T('{para} koy',{para:bedel(n)})}</button>`).join('')+`<button class="d kut" data-m="cik">${T('Kalk')}</button>`}</div>${(s.bag.kumar||0)>40?`<p class="soluk" style="margin:14px 0 0">${T('Kaç eldir oturuyorsun? Saymıyorsan cevap bu.')}</p>`:''}</div></div>`,{ad:'mini'});$('mini').onclick=e=>{const q=e.target.closest('button');if(!q||q.disabled)return;rad.ac();const d=q.dataset;if(d.b){m=Y.masaAc(s,+d.b);}if(d.m==='cek'){Y.masaCek(s,m);}if(d.m==='dur')Y.masaBit(s,m);if(m?.bit)kaydet();hud();if(d.m==='cik')return kapat();ciz()}};ciz()}
// ---------- ATLAS ----------
function atlasAc(){ac(`<div id="atlas" class="tam"><header><b>${T('Atlas')}</b><button class="d kut" data-z="1" aria-label="${T('Yakınlaş')}">+</button><button class="d kut" data-z="-1" aria-label="${T('Uzaklaş')}">−</button><button class="d kut" data-z="0">${T('Bütün yol')}</button><button class="d kut" data-z="k" aria-label="${T('Kapat')}">${simge('kapat','#fbf3e0','#fff','#fff',2)}</button></header><div class="cv"><canvas></canvas></div><footer id="abil"></footer></div>`,{ad:'atlas'});const cv=$('atlas').querySelector('canvas');const bil=i=>{const d=D.STOPS[i],gecti=i<=s.durak;$('abil').innerHTML=`<b style="font-size:24px;color:var(--sari)">${es(dil(d.ad))}</b>, ${es(T(d.ulke))}. ${gecti||i===s.durak+1?es(dil(S.durakMetni(s,d))):T('Henüz görmedin.')}<div class="soluk">${d.sehir?T('Şehir: iş, tamirhane, klinik ve tuvalet boşaltma istasyonu var.'):T('Küçük yer: yakıt ve su var, boşaltma istasyonu yok.')}${d.karli?' '+T('Kışın geçidi karlı.'):''}</div>`};atlas=yapAtlas(cv,bil);atlas.git(s);bil(Math.min(s.durak+1,D.STOPS.length-1));let uz=0;$('atlas').querySelector('header').onclick=e=>{const b=e.target.closest('[data-z]');if(!b)return;const z=b.dataset.z;if(z==='k')return kapat();if(z==='0'){uz=!uz;b.textContent=uz?T('Konumum'):T('Bütün yol');atlas.git(s,uz)}else atlas.yak(z==='1'?1.6:1/1.6)};const iv=setInterval(()=>cv.isConnected?atlas.ciz():clearInterval(iv),420)}
// ---------- YOLA ÇIKIŞ VE SÜRÜŞ ----------
const HIZ={sakin:19,normal:24,acele:30};var tempo='normal';
function yolaCik(){if(odak)kapat();const g=S.gecis(s);if(g&&!S.yolda(s))return gecisSec(g);const en=S.surulemez(s);if(en){uc(en,'e');if(/Depo/.test(en)&&S.yolda(s))olay(S.arizaSec(s,'yakit'));if(/Motor/.test(en))olay(S.arizaSec(s,'motor'));return}
 const mz=S.menzil(s,s.tempo||'normal');const l=[];if(s.tuvalet>S.van(s).tank*.85)l.push(M('Tuvalet dolu.'));if(mz<S.kalan(s))l.push(M('Menzil {menzil} km, yol {yol} km.',{menzil:mz,yol:S.kalan(s)}));if(s.slot===3)l.push(M('Gece sürüşü yorar, hayvan çok.'));if(s.yemek+s.taze<2)l.push(M('Yemek yok.'));if(l.length)return kartAc({baslik:M('Emin misin?'),metin:l.reduce((a,b)=>M('{ilk} {son}',{ilk:a,son:b})),sec:[[M('Yine de çık'),'',()=>basla()],[M('Hazırlanayım'),'',()=>{}]]});basla()}
function gecisSec(g){kartAc({baslik:g.ad,an:'a-'+g.tip,metin:M('{yol} Bilet {ucret}.{borc}',{yol:dil(g.metin),ucret:bedel(g.ucret),borc:s.para<g.ucret?' '+T(UI.Paran_yetmezse_kalani_borc_yazilir):''}),sec:g.tip==='gemi'?[[M('Ada ada tekneyle geç'),'',()=>gecisGit('ada'),M('{para} daha. Hamak, tuz, hikâye',{para:bedel(220)})],[M('Uçakla geç, karavanı bekle'),'',()=>gecisGit('ucak'),M('{para} daha. Dinlenirsin',{para:bedel(110)})],[M('Limanda çalışarak bekle'),'',()=>gecisGit('is'),M('{para} kazan, belin gider',{para:bedel(260)})],[M('Henüz değil'),'',()=>{}]]:[[M('Bilet al'),'',()=>gecisGit()],[M('Henüz değil'),'',()=>{}]]})}
function gecisGit(y){let r;const tip=S.gecis(s)?.tip;s.bildir=[];r=S.gecisYap(s,y);if(s.para<0){s.borc+=-s.para;s.para=0}kaydet();perde(()=>{kampKur();hud()},`${rs('a-'+tip)}<b>${es(dil(S.durak(s).ad))}</b>${es(dil(r))}`,3200).then(()=>{(s.bildir||[]).forEach(t=>damgaBildir(t,s));varisOlay()})}
function basla(){mek=false;W.mekan(false);if(odak)kapat();tempo=s.tempo||'normal';const h=S.hedef(s),p=S.surusPlan(s,tempo);const bas=!S.yolda(s),d=S.durak(s),L=S.legKm(s);const yari=s.km<L/2&&s.km+p.km>L/2,b0=biy(),b1=(s.km+p.km>L/2?h:d).biyom;const M=Math.max(230,HIZ[tempo]*17*(p.km/S.AYAR.km[tempo]));
 sr={p,M,bas:s.km,h0:[7.4,12,16.9,21.2][s.slot],h1:[11.8,16.4,20.6,28.5][s.slot],teh:p.tehlike?.3+Math.random()*.38:9,hy:0,fren:0,carpti:0,foto:0,rt:0,rs:0,hizli:0,bit:0,basS:s.slot};perde(()=>{mod='surus';W.misafirKoy(null);W.kur({b0,b1:p.varis||yari?b1:b0,gecis:yari?Math.min(.75,Math.max(.25,(L/2-s.km)/p.km)):.5,mesafe:M,kar:kar(),tohumN:s.durak*3+(bas?0:Math.floor(s.km/300)+1),varis:p.varis,yakitLazim:p.bitti,canli:p.varis,sehir:!!h.sehir,anitAd:h.anit||h.id,isim:h.ad,basAnit:bas?d.anit||d.id:undefined,basIsim:bas?d.ad:undefined});W.yola();W.D.x=0;W.D.z=bas||1?W.D.kampZ:2.1;W.D.yan=.0;W.D.hiz=0;W.D.hedefHiz=HIZ[tempo];W.D.saat=W.D.hedefSaat=sr.h0;W.D.kam=koyKam;hava();hud();surusUI();ofs()},`<b>${bas?es(T('{ad} geride',{ad:T(d.ad)})):T('Yol devam')}</b>${es(T('{ad} yönü',{ad:T(h.ad)}))}`,900)}
let koyKam='yan';const KAM=['yan','arka','surucu'],KAD={yan:M('Yandan'),arka:M('Arkadan'),surucu:M('Direksiyon')};
function surusUI(){const a=$('alt');a.classList.remove('gizli');a.innerHTML=`<div id="surus"><button class="d kut yes gizli" id="molab" data-t="mola"></button><div id="radyo" style="justify-self:center"></div><div id="cizgi">${simge('karavan','#fbf3e0','#58b7d8','#e2483a',3)}</div><div class="sira"><button class="d kut kir" data-t="fren">${simge('fren','#fbf3e0','#fbf3e0','#fff',2)}${T('Fren')}</button><button class="d kut" data-t="foto" aria-label="${T('Fotoğraf çek')}">${simge('kamera','#fbf3e0','#0d0f18','#f2bd2e',2)}<span class="yz">${T('Fotoğraf')}</span></button><button class="d kut" data-t="kam" aria-label="${T('Kamera')}">${dil(KAD[koyKam])}</button><button class="d kut" data-t="rad" aria-label="${T('Radyo')}">${simge('radyo','#fbf3e0','#0d0f18','#f2bd2e',2)}<span class="yz">${T('Radyo')}</span></button><button class="d kut" data-t="hiz">${simge('hizli','#fbf3e0','#fff','#fff',2)}<span class="yz">${T('Hızlı geç')}</span></button></div></div>`;radyo();a.querySelector('#surus').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;rad.ac();surusTus(b.dataset.t,b)}}
// Sunucu: havayı, yolu ve seni konuşur. Uydu internet yoksa hava haberini radyodan alırsın.
function haber(){
 if(!s?.van)return[];
 const h=S.hedef(s),l=[],y=s.havaYarin;
 l.push(y==='firtina'?T('“Yarın fırtına var. Açık arazide kalan bizi aramasın, hat çekmiyor.”'):y==='kar'?T('“Yarın kar geliyor. Zinciri olan taksın, olmayan dua etsin.”'):y==='yagmur'?T('“Yarın yağmur. Çatısı akıtan karavanlara sabır diliyoruz.”'):y==='bulut'?T('“Yarın hava bulutlu. Bahaneniz kalmadı.”'):T('“Yarın hava açık. Bahaneniz kalmadı.”'));
 if(h)l.push(T('“{ad} yönünde yol açık. Bizim bildiğimiz kadarıyla, ki pek bilmeyiz.”',{ad:M(h.ad)}));
 if(s.slot===3)l.push(T('“Gece sürenler: yolda gözleri parlayan her şey geyik değildir. Yine de fren.”'));
 if(s.borc>0)l.push(T('“Bir banka dinleyicimizi arıyor. Kim olduğunu o biliyor.”'));
 if(s.tuvalet>S.van(s).tank*.8)l.push(T('“Bölgede ağır bir koku ihbarı var. Karavancılar, tankınıza bakın.”'));
 if(s.kopek)l.push(T('“Ön koltuğun sahibi {ad}, sana da selam. Asıl dinleyicimiz sensin.”',{ad:s.kopek.ad}));
 if(s.takipci>5000)l.push(T('“Şu karavancı yine buralarda diyorlar. Selam sana ünlü.”'));
 return l
}
const calanYazi=()=>{const b=rad.bilgi(),c=KANAL[rad.no];return!rad.acik?T('Radyo kapalı'):b?`${b.ad}, ${b.kim}`:c.ad};
function radyo(){
 const r=$('radyo');if(!r||!sr)return;
 const c=KANAL[rad.no],b=rad.bilgi(),l=c.dj||[],q=haber(),n=sr.rs||0;
 let y;
 if(!rad.acik||!b)y=es(T(KANAL.at(-1).dj[0]));
 else if(n%3===0)y=`<span data-cevirme>${simge('nota','#fbf3e0','#fbf3e0','#fbf3e0',1).replace('class="sm"','class="sm" style="display:inline-block;vertical-align:-2px"')} ${es(b.ad)}, ${es(b.kim)}</span>`;
 else y=es(n%3===1&&q.length?q[(sr.hb??0)%q.length]:T(l[(n+s.gun)%l.length]));
 r.innerHTML=`<b style="color:${c.renk}"${rad.acik&&c.parca?' data-cevirme':''}>${rad.acik&&c.parca?es(c.ad):T('Radyo')}</b> ${y}`
}
function calan(){const c=$('calan');if(!c)return;c.classList.toggle('kapali',!rad.acik);c.style.setProperty('--r',KANAL[rad.no].renk);c.innerHTML=`${simge('radyo','#fbf3e0','#0d0f18',KANAL[rad.no].renk,2)}<span${rad.acik?' data-cevirme':''}>${es(calanYazi())}</span>${rad.acik?'<i></i><i></i><i></i>':''}`}
function kanalDegis(d=1){rad.ac();let n=rad.no;if(!rad.acik){if(KANAL[n].parca)rad.ackapa(true);else rad.kanal(1)}else rad.kanal((n+d+KANAL.length)%KANAL.length);if(!rad.acik&&KANAL[rad.no].parca)rad.ackapa(true);if(sr){sr.rs=0;sr.rt=0}radyo();const c=KANAL[rad.no];uc(rad.acik?M(UI.kanal_frekans,{kanal:c.ad,frekans:sayi(+c.fr,1)}):M('Radyo kapalı'),'b')}
function surusTus(k,b){if(!sr||sr.bit||sr.bekle)return;if(k==='mola')return molaVer();if(k==='fren'&&sr.molaOk&&!sr.molaBit)return;if(k==='fren'){sr.fren=1;if(sr.hy!==1)W.D.hedefHiz=6;clearTimeout(sr.ft);sr.ft=setTimeout(()=>{if(sr&&!sr.bit&&!sr.hy)W.D.hedefHiz=HIZ[tempo]},900)}if(k==='foto')fotoCek();if(k==='kam'){koyKam=KAM[(KAM.indexOf(koyKam)+1)%3];W.D.kam=koyKam;const q=document.querySelector('[data-t=kam]');if(q)q.textContent=dil(KAD[koyKam]);}if(k==='rad')kanalDegis();if(k==='hiz'){sr.hizli=!sr.hizli;document.querySelector('[data-t=hiz]')?.classList.toggle('sec',!!sr.hizli)}}
function fotoCek(){const f=$('flas');f.classList.remove('p');void f.offsetWidth;f.classList.add('p');const h=S.hedef(s);const yk=mod==='surus'&&W.molalar().find(m=>Math.abs(m.x-W.D.x)<26);const yer=S.yolda(s)||mod==='surus'?M('{ad} yolu',{ad:M(h?.ad||'')}):M(S.durak(s).ad),gun=s.gun+1;
 const t=yk?M(UI.mola_yer_gun_gun,{mola:M((D.MOLA[yk.ad]||MOLA2[yk.ad][0]).ad),yer,gun}):M(UI.yer_gun_gun,{yer,gun});
 foto.unshift({u:W.foto(),t});foto.length=Math.min(24,foto.length);fotoYaz();if(sr)sr.foto=1;uc(M('Kare deftere eklendi'),'a')}
// Mola: yaklaşan yapının yanında kenara çekme düğmesi çıkar
function molaBak(d){const m=sr.molaOk||sr.hy===1||sr.dur||sr.bit?null:W.molalar().find(m=>m.x-d.x<120&&S.molalar(s,m.ad).length&&m.x-d.x>d.hiz*d.hiz/8.4+7);if(m===sr.mola)return;sr.mola=m;const b=$('molab');if(!b)return;b.classList.toggle('gizli',!m);if(m){b.innerHTML=`${simge('eylem','#fbf3e0','#f2bd2e','#f2bd2e',2)}${es(T('Mola: {ad}',{ad:M((D.MOLA[m.ad]||MOLA2[m.ad][0]).ad)}))}`;}}
function molaVer(){const m=sr?.mola;if(!m)return;sr.molaOk=m;sr.mola=null;sr.hizli=0;document.querySelector('[data-t=hiz]')?.classList.remove('sec');$('molab').classList.add('gizli');W.D.mola=1;clearTimeout(sr.ft)}
function molaTik(d,dt){const kl=sr.molaOk.x-1-d.x,v=Math.sqrt(Math.max(0,8.4*kl))+.3;d.hedefHiz=Math.min(HIZ[tempo],v);if(v<d.hiz)d.hiz=Math.max(v,d.hiz-dt*9);if(kl>1&&d.hiz>.5)return;d.hedefHiz=0;d.hiz=0;sr.bekle=1;const q=sr,m0=D.MOLA[q.molaOk.ad],mv=S.molalar(s,q.molaOk.ad),m={ad:m0?.ad||mv[0].ad,...mv[(s.gun*7+s.durak*3)%mv.length]};const devam_=()=>{if(sr!==q)return;q.bekle=0;q.molaBit=1;W.D.mola=0;W.D.hedefHiz=HIZ[tempo];if(s.yakit>0&&q.yk<s.yakit)q.p.bitti=false};q.yk=s.yakit;olay({id:'mola',baslik:m.ad,metin:m.metin,c:[...m.c.map(c=>({...c,t:c.e.para?M(UI.ad_fiyat,{ad:M(c.t),fiyat:(c.e.para>0?'+':'')+para(Math.abs(c.e.para))}):c.t})),{t:M('Bir şey istemez, devam'),r:M('Beş dakika bacak açtın. O da bir şey.'),e:{din:1}}]},devam_)}
const hayvanAdi=ad=>({bizon:M('Bizon'),'çakal':M('Çakal'),geyik:M('Geyik'),mus:M('Sığın'),'ren geyiği':M('Ren geyiği'),inek:M('İnek'),'eşek':M('Eşek'),lama:M('Lama'),guanako:M('Guanako'),'köpek':M('Köpek')})[ad];
function surusTik(dt){if(sr.bekle)return;if(sr.molaOk&&!sr.molaBit)molaTik(W.D,dt);if(sr.bekle)return;const d=W.D,k=Math.min(1,d.x/sr.M);d.saat=d.hedefSaat=sr.h0+(sr.h1-sr.h0)*k;const c=$('cizgi')?.firstElementChild;if(c)c.style.left=k*100+'%';if(!sr.molaOk)molaBak(d);sr.rt+=dt;if(sr.rt>7){sr.rt=0;sr.rs++;if(sr.rs%3===1)sr.hb=(sr.hb??-1)+1;radyo()}if(!sr.ht||sr.t2++%14===0){sr.ht=1;sr.t2??=0;const y=S.legKm(s)-sr.bas-sr.p.km*k;$('tabela').firstChild.textContent=T('{ad} {n} km',{ad:M(S.hedef(s).ad),n:Math.max(0,y)})}
 if(!sr.hy&&k>sr.teh&&!sr.bit&&(!sr.molaOk||sr.molaBit)){sr.teh=9;sr.hy=1;sr.hizli=0;document.querySelector('[data-t=hiz]')?.classList.remove('sec');sr.ad=W.hayvanKoy(biy(),d.hiz*2.5+12);sr.fren=0;$('uyari').innerHTML=`${simge('uyari','#20180a','#e2483a','#20180a',4)}<span>${es(T('{ad}! Frene bas',{ad:hayvanAdi(sr.ad)}))}</span>`;$('uyari').classList.remove('gizli')}
 if(sr.hy===1){const u=W.hayvanUzak();if(sr.fren)d.hedefHiz=Math.max(0,Math.min(HIZ[tempo],(u-9)*.62));if(sr.fren&&d.hiz<9&&u<17||u<8){sr.hy=2;W.hayvanKac();$('uyari').classList.add('gizli');if(d.hiz>=9){sr.carpti=1;W.sars();uc(M('Son anda kırdın! Lastik ve motor yıprandı'),'e')}else{uc(M('{ad} sana baktı, geçti. İyi fren',{ad:hayvanAdi(sr.ad)}),'a');sr.iyi=1}setTimeout(()=>{if(sr){sr.hy=3;if(!sr.bit)d.hedefHiz=HIZ[tempo]}},sr.carpti?300:1700)}}
 const kl=sr.M-d.x;if(kl<70&&!sr.dur&&sr.hy!==1){sr.dur=1}if(sr.dur&&!sr.bit){const dur=Math.sqrt(Math.max(0,2*4.2*kl))+.35;if(sr.hy!==1)d.hedefHiz=Math.min(HIZ[tempo],dur);if(dur<d.hiz)d.hiz=Math.max(dur,d.hiz-dt*9);if(kl<46)d.sag=1;if(kl<1.1){sr.bit=1;bitir()}}}
function bitir(){const p=sr.p,q=sr;$('uyari').classList.add('gizli');let o;const a={y:s.yakit,d:s.din};s.bildir=[];o=S.surusBitir(s,p,{carpti:q.carpti,fren:q.iyi,foto:q.foto});Y.yakalandi(s);sr=null;W.D.sag=0;mod='kamp';W.kampa(q.M);W.D.hedefHiz=0;W.D.saat=q.h1;zaman();W.D.hava=s.hava;hud();ofs();kaydet();uc(M('{km} km. −{litre} L yakıt',{km:p.km,litre:yu(a.y-s.yakit)}),'');(s.bildir||[]).forEach((t,i)=>damgaBildir(t,s,300+i*200));
 if(o.olan.length)return setTimeout(()=>olay(S.arizaSec(s,o.olan[0]),()=>o.vardi&&varisOlay()),700);if(o.vardi)return varisOlay();if(s.ayar.karanlik&&Y.cevirme(s))return birazdan(Y.cevirmeOlay,600,()=>perde(()=>{kampKur();hud()}));if(Math.random()<.55){const e=S.olayBul(s,'yol');if(e)return birazdan(e,700)}}
function varisOlay(){const d=S.durak(s);kartTop();const ilk=!s.kart.includes(d.id);if(ilk){s.kart.push(d.id);kaydet()}
 if(s.son&&!s.bayrak.sonGoruldu){s.bayrak.sonGoruldu=1;kaydet();const sonKisi=S.insanBul(s);return setTimeout(()=>sonKisi?olay(sonKisi,final):final(),1600)}
 const surdur=ms=>{const b=S.insanBul(s);if(b)return birazdan(b,ms);if(Math.random()<.3)birazdan(S.olayBul(s,'durak'),ms)};
 if(!ilk){tabelaVur(d);return surdur(1500)}on_('d-'+d.id);setTimeout(()=>{if(mod!=='kamp'||odak)return;kpost(d,()=>surdur(700),1)},900)}
function kpost(d,sonra,yeni_){const n=D.STOPS.indexOf(d)+1;ac(`<div id="kpost" class="tam" role="dialog" aria-label="${es(T('{ad} kartpostalı',{ad:M(d.ad)}))}"><figure><img src="${ru('d-'+d.id)}" width="240" height="160" alt=""><figcaption><b>${es(dil(d.ad))}</b><span class="pul">${damga(n)}<small>${n}/${D.STOPS.length}</small></span><i>${es(dil(d.ulke))}</i><p>${es(dil(S.durakMetni(s,d)))}</p></figcaption></figure><button class="d kut yes">${yeni_?T('Deftere koy'):T('Geri')}</button></div>`,{ad:'kart'});$('kpost').onclick=()=>{kapat();sonra?.()}}
function tabelaVur(d){uc(M(UI.ad_ulke,{ad:M(d.ad),ulke:M(d.ulke)}),'b');setTimeout(()=>uc(S.durakMetni(s,d)),350)}
// ---------- FİNAL ----------

function final(){const i=Object.entries(s.insan).filter(([,q])=>q.dost>1).map(([p])=>D.PEOPLE[p].ad);const L=[
 T('12 hayalin {n} tanesi gerçekleşti.',{n:s.hayal?.length||0}),
 T(UI.km_kilometre_gun_gece,{km:bin(s.toplamKm),gun:T('{n} gün',{n:s.gun+1}),gece:T(UI.n_gece,{n:s.istat.gece})}),
 s.kopek?T('{ad} denize baktı, sonra sana. İkisini de yeterli buldu.',{ad:s.kopek.ad}):T('Yanında kimse yok. Bu cümle artık eskisi gibi ağır değil.'),
 i.length?T('Yolda {n} kişi seni gerçekten tanıdı: {liste}.',{n:i.length,liste:i.join(', ')}):T('Kimseyi pek tanımadın. Yol seni tanıdı, o da sayılır.'),
 s.ayar.karanlik&&s.zirve>45?(Y.bagSev(s)<30?T('Bir ara dibe değdin. Buraya kendi ayaklarınla geldin.'):T('Bavulda hâlâ ağır bir şey var. Onu da bir gün bırakırsın.')):'',
 s.istat.tasma?T('Tuvalet {n} kere taştı. Bunu kimse bilmeyecek.',{n:s.istat.tasma}):T('Tuvalet bir kere bile taşmadı. Asıl efsane bu.'),
 s.ayar.karanlik&&s.istat.nezaret?T('{n} nezarethane, sıfır pişmanlık. Belki bir.',{n:s.istat.nezaret}):'',
 s.para>100000?T('Para bitmedi. Merak bitmedi, o daha önemli.'):T('Cebinde {tutar} var. Buraya parayla gelinmiyor zaten.',{tutar:para(s.para)}),
 T('Dönüş gişesi kapalı. Zaten sormadın.')
 ].filter(Boolean);const sn=SONLAR.find(x=>S.uygun(s,x.id)&&x.kosul(s));if(sn)L.unshift(dil(sn.metin));ac(`<div id="son" class="tam"><div class="kut">${rs(sn?.an||'a-final')}<div class="bilet-damga" style="top:auto;bottom:22px">${damga(61)}</div><h1>${es(sn?dil(sn.baslik):T('Yolun sonu'))}</h1>${L.map(x=>`<p style="font-size:23px;margin:0 0 10px">${es(x)}</p>`).join('')}${foto.length?`<div class="foto" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));margin:16px 0">${foto.slice(0,4).map(f=>`<figure><img src="${f.u}" alt=""><figcaption>${es(dil(f.t))}</figcaption></figure>`).join('')}</div>`:''}<button class="d kut yes" style="font-size:24px;font-weight:700">${T('Burada yaşamaya başla')}</button></div></div>`,{ad:'son'});$('son').querySelector('button').onclick=()=>{kapat();uc(UI.Irrevocable_Geri_alinamaz,'b')}}
// ---------- YENİ OYUN ----------
function yeniForm(){let m='gercek',ge='medya',bv=new Set(['laptop','ilkyardim']);const L=15;const kg=()=>[...bv].reduce((a,k)=>a+D.ITEMS[k].kg,0);const ciz=()=>{const ad=$('fad')?.value??'Tarık',sc=$('form')?.scrollTop||0;ac(`<div id="form" class="tam"><div class="kut"><div class="bilet-damga">${damga(1)}</div><h2>${T('Tek yön bilet')}</h2><p style="margin:0 0 14px">${T('İstanbul, 18 Nisan 2027. Dönüş kutusunu boş bıraktın, site iki kere sordu.')}</p><h3>${T('Adın')}</h3><div class="yolcu"><img src="${PORTRE.tarik}" alt=""><input id="fad" maxlength="16" value="${es(ad)}" aria-label="${T('Adın')}"></div><h3>${T('Dün ne yapıyordun?')}</h3><div class="iki">${Y.GECMIS.map(g=>`<button class="d kut${g.id===ge?' sec':''}" data-g="${g.id}"><b>${T(g.ad)}</b><small>${T(g.is)}</small></button>`).join('')}</div><h3>${T('Para')}</h3><div class="iki"><button class="d kut${m==='gercek'?' sec':''}" data-m="gercek"><b>${T('Gerçek: {tutar}',{tutar:para(45000)})}</b><small>${T('Karavan dahil. Çalışman gerekecek')}</small></button><button class="d kut${m==='hayal'?' sec':''}" data-m="hayal"><b>${T('Hayal: {tutar}',{tutar:para(250000)})}</b><small>${T('Para dert değil. Diğer dertler duruyor')}</small></button></div><h3>${T('Bavul: {kg} / {max} kg',{kg:kgYazi(Math.round(kg()*10)/10),max:L})}</h3><div class="iki">${D.BAVUL.filter(([i])=>S.uygun({ayar:{karanlik:izin}},i)).map(([k,ad])=>{const v=bv.has(k),d=!v&&kg()+D.ITEMS[k].kg>L;return`<button class="d kut${v?' sec':''}" data-b="${k}" ${d?'disabled':''}><b>${T(ad)}</b><small>${kgYazi(D.ITEMS[k].kg)} kg${d?T(', sığmaz'):''}</small></button>`}).join('')}</div><button class="d kut yes" data-son="1" style="width:100%;text-align:center;font-size:26px;font-weight:700;min-height:58px">${T('Bileti kes')}</button></div></div>`,{ad:'form'});$('form').scrollTop=sc;$('form').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;rad.ac();const d=b.dataset;if(d.g)ge=d.g;if(d.m)m=d.m;if(d.b)bv.has(d.b)?bv.delete(d.b):bv.add(d.b);if(d.son){const ad=$('fad').value.trim()||'Tarık';kapatici=null;kapat();return yeni({ad,mod:m,gecmis:ge,bavul:[...bv]})}ciz()}};ciz()}
function yeni(o){s=S.newGame({...o,karanlik:izin===true});s.durak=1;kartTop();on_('d-istanbul');S.yaz(s,M('New York. İlan panosu karavan dolu.'));foto=[];mod='galeri';album[yuva]=foto;if(kaydet())fotoYaz();$('baslik').classList.add('gizli');perde(()=>{mod='galeri';galeri(1)},rs('d-istanbul')+`<b>${T('İstanbul › New York')}</b>${T('Koltuk 34K. Pencere kenarı. Tek yön.')}`,3000)}
function galeri(i){const v=D.VANS[i];W.karavan(v);W.esya({laptop:1,konsol:1,internet:1,panel:1});if(!W.gal){W.gal=1;W.kopekKoy(null);W.kur({b0:'metropol',mesafe:0,varis:true,anitAd:'siluet',isim:'New York',tohumN:3});W.kampa(0);W.D.saat=W.D.hedefSaat=17.4}W.D.kam='vitrin';W.D.mod='vitrin';W.D.ates=false;ac(`<section id="galeri" class="kut"><div><b style="font-size:32px;color:var(--sari)">${v.ad}, ${para(v.fiyat)}</b> <span class="soluk">${T('Cebinde {tutar}',{tutar:para(s.para)})}</span><p style="margin:4px 0 2px">${T(v.slogan)} ${T(v.not)}</p><span class="soluk">${T(UI.depo_L_depo_100_kilometrede_yakit_L_,{depo:v.yakitDepo,yakit:kgYazi(v.tuketim),su:v.su,yuk:v.yuk})}</span></div><div class="sira"><button class="d kut" data-g="-1" aria-label="${T('Önceki')}">&lt;</button><button class="d kut yes" style="flex:4;font-weight:700;font-size:23px" data-g="al" data-odak ${s.para<v.fiyat?'disabled':''}>${s.para<v.fiyat?T('Paran yetmiyor'):T('Bunu alıyorum')}</button><button class="d kut" data-g="1" aria-label="${T('Sonraki')}">&gt;</button></div></section>`,{ad:'galeri'});$('galeri').onclick=e=>{const b=e.target.closest('[data-g]');if(!b||b.disabled)return;rad.ac();if(b.dataset.g!=='al')return galeri((i+ +b.dataset.g+3)%3);S.vanAl(s,v.id);W.gal=0;perde(()=>{kapat();mod='kamp';W.D.ates=true;karavanKur();kampKur();kaydet();hud();kaydet()},`<b>${T('{ad} artık senin',{ad:v.ad})}</b>${T('1. gün, New York')}`,1700).then(()=>kartAc({baslik:UI.Anahtar_sende,metin:UI.Sari_serit_her_zaman_en_onemli_isi_s,sec:[[UI.Depoyu_doldurmaya,'',()=>eylemAc('kasaba')],[UI.Biraz_bakinayim,'',()=>{}]]}))}}
function karavanKur(){W.karavan(S.van(s));W.kopekKoy(s.kopek);W.esya(s.esya);W.D.ates=true}
// ---------- BAŞLIK ----------
// Site çerçevesinde geri dönüş üst çubukta durur; oyun kendi adresinden açılınca menüde de olsun.
const SITEDE=(()=>{try{return parent===window&&location.pathname.startsWith('/games/')}catch{return false}})();
function baslikKur(){etiketler();if(W){W.karavan(D.VANS[1]);W.kopekKoy(D.DOGS[1]);W.esya({internet:1,panel:1,lastik:1});W.kur({b0:'mesa',b1:'col',gecis:.6,mesafe:99999,tohumN:4});W.yola();Object.assign(W.D,{x:0,z:2.1,hiz:20,hedefHiz:20,saat:18.45,hedefSaat:18.45,kam:'yan',ofs:[mobil()?0:-innerWidth*.19,mobil()?innerHeight*.14:innerHeight*.2]});}
 const son=sonDolu(),k=son&&yukle(son)
 if(W)$('yukleniyor').textContent=T('Bir karavan, bir köpek, altmış bir durak. Dönüş yok.')
 if(W&&typeof izin!=='boolean')return ilkSecim();
 $('basd').innerHTML=`
 ${W&&k?`<button id="bd" class="ana-btn secili-btn">${isaret('sag')}<span>${T('Devam et')}<small>${es(T(UI.ad_yer_n_gun,{ad:k.ad,yer:M(D.STOPS[k.durak].ad),n:k.gun+1}))}</small></span></button>`:''}
 ${W?`<button id="by" class="ana-btn ${k?'':'secili-btn'}">${isaret('sag')}${T('Yeni yol')}</button>`:''}
 <button id="bk" class="ana-btn">${simge('defter','#fbd880','#8a5a36','#fff1ce',3)}${T('Kitaplık')}</button>
 ${SITEDE?`<a class="ana-btn" href="/" target="_top">${isaret('sag')}${T('Oyunlara dön')}</a>`:''}
 ${W?`<button id="canli" aria-pressed="false">${simge('karavan','#f6e2b9','#58b7d8','#e2483a',2)}<span></span></button>`:''}`
 if(W&&k)$('bd').onclick=()=>{rad.ac();yuvaAc(false)}
 if(W)$('by').onclick=()=>{rad.ac();yuvaAc(true)}
 $('bk').onclick=()=>kitaplik(k)
 if(W){const g=b=>{$('baslik').classList.toggle('canli',b);$('canli').setAttribute('aria-pressed',b);$('canli').lastElementChild.textContent=b?T('Çizime dön'):T('Canlı yol');koy('irv.canli',b);ofs();if(b)W.ciz()};$('canli').onclick=()=>g(!$('baslik').classList.contains('canli'));g(oku('irv.canli')===true)}
}
function hazirla(){s.hayal??=[];s.ayar??={karanlik:false,kufur:false};if(izin===false)s.ayar.karanlik=s.ayar.kufur=false;foto=fotoOku(yuva)}
function devam(k){
 if(sr){clearTimeout(sr.ft);sr=null;mod='gecis';$('uyari').classList.add('gizli');$('alt').classList.add('gizli')}
 if(odak){kapatici=null;kapat()}s=k;hazirla();kartTop();$('baslik').classList.add('gizli');perde(()=>{if(!s.van){mod='galeri';return galeri(1)}karavanKur();kampKur();hud()},`<b>${es(dil(S.durak(s).ad))}</b>${gun(s.gun+1)}, ${S.tarihYazi(s)}`,1100)}
// ---------- DÖNGÜ ----------
let goruntu=oku('irv.graf')||'oto',koptu=false,yavas=0,otoHafif=false;
function goruntuKur(){yavas=0;W.hafif(goruntu==='hafif'||goruntu==='oto'&&otoHafif);boyut()}
$('c').addEventListener('webglcontextlost',e=>{
 e.preventDefault();if(koptu)return;koptu=true;kaydet();
 const el=document.createElement('div');el.className='tam yuva kopuk';
 el.innerHTML=`<button class="d kut yes">${T('Görüntü koptu, yeniden aç')}</button>`;
 document.body.append(el);el.firstChild.onclick=()=>location.reload();el.firstChild.focus()
});
let on=0,ort=16,kare=0,gd=1,gecik=0;function dongu(t){if(koptu)return;requestAnimationFrame(dongu);if(document.hidden||odak==='kitaplik'||odak==='son'||(mod==='baslik'&&!$('baslik').classList.contains('canli'))){on=t;return}const hedefMs=W.D.hafif?1000/30:mod==='kamp'&&odak!=='galeri'?31:15;if(t-on<hedefMs-1.5)return;const ham=t-on;
 if(goruntu==='oto'&&!otoHafif){
  yavas=ham>40?yavas+Math.min(ham,500):Math.max(0,yavas-100);
  if(yavas>=4000){otoHafif=true;goruntuKur();uc(UI.Goruntu_yavasladi_Hafif_moda_gecildi,'b')}
 }
 let dt=Math.min(.06,ham/1000);on=t;const b=performance.now();
 rehber.guncelle(s,mod,sr,odak||perdeAcik||mek);
 const adim=sr?.hizli?3:1;for(let i=0;i<adim;i++){W.tik(dt);if(mod==='surus'&&sr&&!sr.bit)surusTik(dt)}
 kare++;W.R.shadowMap.autoUpdate=false;if(kare%gd===0)W.R.shadowMap.needsUpdate=true;if(odak!=='atlas')W.ciz();noktaYer();if(kare%3===0&&mod!=='baslik')ekgCiz();if(kare%8===0)rad.yer(mek?'amhane':mod==='kamp'?'kamp':'yol');
 ort+=((performance.now()-b)-ort)*.05;if(kare%90===0){gd=ort>20?4:ort>11?2:1;gecik=ham>45?gecik+1:Math.max(0,gecik-1);if(goruntu!=='tam'&&gecik>4&&(W.D.ince||360)>270){W.D.ince=(W.D.ince||360)-90;boyut();gecik=0}}}
function boyut(){if(!W)return;W.boyut(innerWidth,innerHeight);ofs();if(odak==='atlas')atlas?.ciz()}
addEventListener('resize',boyut);$('calan').onclick=()=>{rad.ac();if(mod==='kamp'&&(!odak||odak==='panel'))uygulama('radyo')};for(const q of['pointerdown','keydown'])addEventListener(q,()=>rad.ac(),{once:true});calan();addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='Escape'){if(['panel','atlas','kitaplik'].includes(odak))kapat();if(odak==='kart')$('kpost').click();return}if(mod==='surus'&&!odak){const k={' ':'fren',f:'foto',c:'kam',r:'rad',h:'hiz',m:'mola'}[e.key.toLowerCase()];if(k){e.preventDefault();surusTus(k)}}else if(mod==='kamp'&&!odak){const k=e.key.toLowerCase();if(k==='e')eylemAc();if(k==='k')kitaplik(s);if(k==='t')telefon();if(k==='m')atlasAc();if(k==='y')yolaCik();if(k==='r')kanalDegis()}});
// kampta sürükleyerek etrafa bakma
{let p=null;const c=$('c');c.addEventListener('pointerdown',e=>{p=e.clientX;rad.ac()});addEventListener('pointermove',e=>{if(p==null||mod==='surus')return;W.D.orbit=Math.max(-1,Math.min(1,W.D.orbit-(e.clientX-p)/innerWidth*2.2));p=e.clientX});addEventListener('pointerup',()=>p=null)}
document.addEventListener('visibilitychange',()=>{rad.uyu(document.hidden);if(document.hidden)kaydet();on=performance.now()});
// Sitenin dili en son oyunda seçilenden sonra değiştiyse site, değişmediyse oyundaki seçim geçerlidir.
const acilisDili=()=>{const d=siteDili();return d&&d!==oku('irv.site')?(koy('irv.site',d),koy('irv.dil',d),d):ilkDil(oku('irv.dil'))};
async function dilDegis(k){
 const d=await dilSec(k);yaz('irv.dil',d);if(s&&mod!=='baslik')kaydet();etiketler();
 if(mod==='baslik'){if(!odak)baslikKur()}
 else if(mod==='kamp'){const e=odak;if(e&&e!=='panel')return;kapat();karavanKur();kampKur();hud();if(e)uygulama('ayar')}
 else hud()
}
siteDiliDegisince(d=>{koy('irv.site',d);koy('irv.dil',d);dilDegis(d)});
async function bas(veri){await dilSec(globalThis.TEST&&new URLSearchParams(location.search).get('dil')||acilisDili());$('yukleniyor').textContent=T('Karavan ısınıyor…');try{await Promise.all(['400 20px "Jersey 20"','700 60px "Jersey 20"'].map(f=>document.fonts.load(f,'Aığşłż')))}catch{}
 const dus=Math.min(screen.width,screen.height)<520||(navigator.hardwareConcurrency||8)<=4;try{W=yapDunya($('c'),{dusuk:dus,azHareket:az})}catch(e){$('yukleniyor').textContent=T('Tarayıcın 3B çizimi açamadı. Donanım hızlandırmayı açıp sayfayı yenile.');baslikKur();return}tasi();goruntuKur();baslikKur();W.tik(.016);
 // Statik açılışta görünmeyen 3B sahneyi önceden derleme. İlk çizimde three.js hazırlar.
 requestAnimationFrame(dongu);if(globalThis.TEST)Object.assign(globalThis,{OY:{get s(){return s},set s(v){s=v},W,S,Y,D,olay,kampKur,karavanKur,hud,uygulama,eylemAc,telefon,atlasAc,basla,yolaCik,kapat,masa,rad,kanalDegis,etkin,final,kpost,varisOlay,gecisSec,kopekSec,agir,get sr(){return sr},molaVer,get mod(){return mod},get odak(){return odak},devam,yeni,ort:()=>ort}});
 if(veri?.s?.van){yuva=veri.y||1;devam(veri.s)}}
const sicak=window.claude?.hot;sicak?.snapshot?.(()=>s&&mod!=='baslik'?{s,y:yuva}:{});sicak?.ready?sicak.ready(bas):bas(sicak?.data);
