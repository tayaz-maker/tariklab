import {M,T,bedel,dilKodu} from './dil.js';
// IRREVOCABLE simülasyonu. Ekrandan bağımsızdır; Node içinde de çalışır (bot testleri).
import {yasamKur,sabah,kazan,kullan,bagSev,paketTeslim} from './yasam.js';
import {HAYAL} from './ek-hayal.js';
export {HAYAL};
import {MOLA2} from './ek-mola.js';
import {GEZ} from './ek-gez.js';import {OLAY2} from './ek-olay.js';
const OLAY=[...EVENTS,...OLAY2];
import {STOPS,KM,LATIN,VANS,ITEMS,DOGS,PEOPLE,BEATS,karsilasma,EVENTS,JOBS,ES,MOLA} from './data.js';

// İspanyolca özgün kalır, tırnak içindeki anlam dile göre çevrilir.
export const ANLAM=ES.map(([,anlam])=>'“'+anlam+'”');
export const ISLEM_METNI={varis:'{ad}, {ulke}. {metin}',litre:'{n} L, {tutar}',istasyon:'Boşaltma istasyonu, {tutar}',bakim:'Tam bakım, {tutar}'};
export const AYAR={ // denge sayıları tek yerde
 akuMax:4000,buzdolabi:40,internet:75,konsol:250,laptop:60,saatDilim:6,panel:400,surusSarj:900,
 km:{sakin:290,normal:370,acele:450},din:{sakin:13,normal:17,acele:24},yakitCarpan:{sakin:.92,normal:1,acele:1.22},asinma:{sakin:.75,normal:1,acele:1.6},
 suDilim:4.5,tuvaletDilim:.85,benzin:1.05,yemekMax:40,cekici:150,
};
const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
const rad=Math.PI/180;
export const hav=(a,b)=>{const d1=(b.lat-a.lat)*rad,d2=(b.lon-a.lon)*rad;const h=Math.sin(d1/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(d2/2)**2;return 12742*Math.asin(Math.sqrt(h))};
export const LEGS=STOPS.map((s,i)=>i<2?0:s.feribot||s.gemi?0:(KM[s.id]||Math.round(hav(STOPS[i-1],s)*1.28/10)*10));

export function rnd(s){s.rng=(s.rng+0x6D2B79F5)|0;let t=Math.imul(s.rng^s.rng>>>15,1|s.rng);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const pick=(s,a)=>a[Math.floor(rnd(s)*a.length)];

// Kayda gömülü eski işaretler ve sonuçlar da kapalı modda içerik açmasın.
const yetiskin=new Set(['polis','hirsiz','tiklama','dikiz','dolandir','istek','temiz','jensikayet','cuzdan','sarhos','cevirme','keyif','korunma','sabah','ikincibardak','sira','ceza']);
export const uygun=(s,id)=>s?.ayar?.karanlik!==false||!yetiskin.has(id);
export const molalar=(s,ad)=>[MOLA[ad],...(MOLA2[ad]||[])].filter(m=>m&&(!m.k||s.ayar.karanlik));
export const OAXACA='Mole, kakao, agave tarlaları. Yemek burada din değil ama yakın.';
export const durakMetni=(s,d)=>d.id==='oaxaca'&&s?.ayar?.karanlik===false?OAXACA:d.metin;

export function newGame({ad='Tarık',mod='gercek',seed=Date.now(),bavul=[],gecmis='medya',karanlik=true}={}){
 const s={v:1,no:(seed|0).toString(36),rng:seed|0,ad,mod,para:mod==='hayal'?250000:45000,gun:0,slot:0,durak:0,km:0,toplamKm:0,van:null,
  yakit:0,su:0,tuvalet:0,aku:0,yemek:0,taze:0,mama:0,din:85,moral:70,sosyal:50,isp:0,
  parca:{motor:100,lastik:100,pompa:100,vana:100,aku:100,jen:100},esya:{},kopek:null,insan:{},hayal:[],olaySay:{},bayrak:{},gorulen:{},gunluk:[],notlar:[],olay:null,
  internet:true,keyifGun:-1,yemekGun:-9,egzGun:-9,ispGun:-9,yatti:0,istat:{gez:0,foto:0,is:0,ariza:0,gece:0,harcanan:0,insan:0},hava:'acik',havaYarin:'acik',son:false};
 yasamKur(s,gecmis);s.ayar.karanlik=s.ayar.kufur=karanlik;
 for(const b of bavul)if(uygun(s,b))s.esya[b]=1;
 yaz(s,M('Bugün 28 oldun. Kendine tek yön bilet aldın.'));
 return s;
}
export const tarih=s=>{const d=new Date(Date.UTC(2027,3,18+s.gun));return{g:d.getUTCDate(),a:d.getUTCMonth(),y:d.getUTCFullYear()}};
const takvim={};
export const tarihYazi=s=>{
 const k=dilKodu(),f=takvim[k]??=new Intl.DateTimeFormat(k==='xx'?'tr':k,{dateStyle:'long',timeZone:'UTC'});
 const tarih=f.format(Date.UTC(2027,3,18+s.gun));
 return k==='xx'?T('{tarih}',{tarih}):tarih;
};
export const van=s=>VANS.find(v=>v.id===s.van)||VANS[1];
export const durak=s=>STOPS[s.durak];
export const hedef=s=>STOPS[s.durak+1]||null;
export const legKm=s=>LEGS[s.durak+1]||0;
export const kalan=s=>Math.max(0,legKm(s)-s.km);
export const yolda=s=>s.km>0;
export const latin=s=>LATIN.has(durak(s).ulke);
export const isp=s=>Math.min(10,Math.floor(s.isp));
export const kopekAktif=s=>!!s.kopek;
export const var_=(s,i)=>(s.esya[i]||0)>0&&uygun(s,i);
export function konum(s){const a=durak(s),b=hedef(s);if(!b||!s.km)return a;const t=s.km/legKm(s);return{lat:a.lat+(b.lat-a.lat)*t,lon:a.lon+(b.lon-a.lon)*t,yuksek:(a.yuksek||0)*(1-t)+(b.yuksek||0)*t}}
export function sicaklik(s){const k=konum(s),t=tarih(s),y=(t.a+t.g/30-6.7)/12*2*Math.PI;const mev=Math.cos(y)*(k.lat>=0?1:-1),al=Math.abs(k.lat);
 return Math.round(28-Math.max(0,al-12)*.42+mev*al*.24-(k.yuksek||0)*.0042-(s.slot===3?6:s.slot===0?3:0)+(s.slot===1?3:0))}
export function agirlik(s){let k=0;for(const i in s.esya)k+=(ITEMS[i]?.kg||0)*s.esya[i];return Math.round(k+s.yemek*.45+s.taze*.5+s.mama*.5+(s.kopek?18:0))}
export const yukMax=s=>van(s).yuk;
export const asiri=s=>Math.max(0,agirlik(s)/yukMax(s)-1);
export const tuketim=(s,t='normal')=>van(s).tuketim*(1+asiri(s)*.6+agirlik(s)/yukMax(s)*.12)*AYAR.yakitCarpan[t]*(1+(konum(s).yuksek||0)/16000);
export const menzil=(s,t='normal')=>Math.floor(s.yakit/tuketim(s,t)*100);
// İki kayıt aynı yolculuk mu? Yeni kayıtlar numarasından tanınır; numarasız eski kayıtlar günlüklerindeki ortak satırdan.
export function ayniYol(a,b){
 if(!a||!b)return false;
 if(a.no&&b.no)return a.no===b.no;
 if(a.ad!==b.ad||a.mod!==b.mod)return false;
 const iz=e=>[e.g,e.s,e.d,JSON.stringify(e.t)].join(),I=new Set(a.gunluk.filter(e=>e.g>0).map(iz));
 return I.size&&b.gun>0?b.gunluk.some(e=>e.g>0&&I.has(iz(e))):!a.gun&&!b.gun;
}
export function yaz(s,t,neden){s.gunluk.unshift({g:s.gun,s:s.slot,d:s.durak,t:M(t),n:neden?M(neden):undefined});if(s.gunluk.length>160)s.gunluk.length=160}
export const parcaDurum=v=>v>65?M('sağlam'):v>35?M('yıpranmış'):v>12?M('kötü'):M('arızalı');

export const akuMax=s=>AYAR.akuMax*(.6+.4*s.parca.aku/100);export const griMax=s=>Math.round(van(s).su*.8);
function ode(s,m){s.para-=m;if(m>0)s.istat.harcanan+=m}
export const fiyat=(s,p)=>Math.round(p*(latin(s)?1.12-isp(s)*.03:1)*(1.03-(s.nit?.karizma||3)*.01));

export function uygula(s,e={}){ // olay etkileri
 for(const k in e){const v=e[k];
  if(k==='para')v<0?ode(s,-v):s.para+=v;
  else if(k==='moral'||k==='din'||k==='sosyal')s[k]=clamp(s[k]+v);
  else if(k==='su')s.su=clamp(s.su+v,0,van(s).su);
  else if(k==='yakit')s.yakit=clamp(s.yakit+v,0,van(s).yakitDepo);
  else if(k==='aku')s.aku=clamp(s.aku+v,0,akuMax(s));
  else if(k==='yemek'){if(v>0)s.yemek=Math.min(AYAR.yemekMax,s.yemek+v);else{let n=-v;const a=Math.min(n,s.yemek);s.yemek-=a;s.taze=Math.max(0,s.taze-(n-a))}}
  else if(k==='isp')s.isp=Math.min(10,s.isp+v*.5);
  else if(k==='bag'&&s.kopek)s.kopek.bag=clamp(s.kopek.bag+v);
  else if(k in s.parca)s.parca[k]=clamp(s.parca[k]+v);
  else if(k==='bayrak')s.bayrak[v]=s.gun||1;
  else if(k==='sag')s.saglik=clamp(s.saglik+v);else if(k==='isiD')s.isi=clamp(s.isi+v);else if(k==='takip')s.takipci=Math.max(0,s.takipci+v);else if(k==='borcD')s.borc=Math.max(0,s.borc+v);else if(k==='cok')s.cokus+=v;else if(k==='bagD'){for(const q in s.bag)if(s.bag[q]>20)s.bag[q]=clamp(s.bag[q]*v)}else if(k in s.nit)kazan(s,k,v);
  else if(k==='dilim')for(let i=0;i<v;i++)ilerle(s);
  else if(k==='esya')for(const i in v)s.esya[i]=Math.max(0,(s.esya[i]||0)+v[i]);
 }}
export function sartYok(s,c){const r=c.s;
 if(c.e?.para<0&&s.para<-c.e.para&&c.e.para<-10)return M('{tutar} gerek',{tutar:bedel(-c.e.para)});
 if(!r)return '';
 if(r.kopek&&!s.kopek)return M('Köpeğin yok');
 if(r.esya&&!var_(s,r.esya))return M('{esya} gerek',{esya:M(ITEMS[r.esya].ad)});
 if(r.isp&&isp(s)<r.isp)return M('İspanyolca {n} gerek',{n:r.isp});
 if(r.yemek&&s.yemek+s.taze<r.yemek)return M('Yemek gerek');
 if(r.su&&s.su<r.su)return M('{n} L su gerek',{n:r.su});return ''}

// Kayıtta yalnızca kimlik var. Bildirimdeki adlar arayüzde çevrilir.
export function hayalBak(s){
 const damga=s.hayal??=[],yeni=[];
 if(damga.length===HAYAL.length)return yeni;
 if(s.borc>0||s.para<0)delete s.istat.borcsuz;
 else if(s.istat.is>0)s.istat.borcsuz??=s.gun;
 for(const h of HAYAL)if(!damga.includes(h.id)&&h.oldu(s)){
  damga.push(h.id);yeni.push(h.ad);s.moral=clamp(s.moral+8);
 }
 if(yeni.length)(s.bildir??=[]).push(...yeni.map(ad=>M(ad)));
 return yeni;
}

// ---- hava ----
function havaSec(s){const b=(STOPS[s.durak+(s.km>legKm(s)/2?1:0)]||durak(s)).biyom,t=sicaklik(s),r=rnd(s);
 const islak={tropik:.42,balmumu:.4,orman:.3,sekoya:.34,kiyisoguk:.38,kiyitropik:.28,tayga:.28,dag:.3,and:.25,patagonya:.32,tundra:.26,kolonyal:.22,metropol:.22,kiyi:.2,bozkir:.2,pampa:.18}[b]??.05;
 if(r<islak*.2)return 'firtina';if(r<islak)return t<1?'kar':'yagmur';if(r<islak+.22)return 'bulut';return 'acik'}
export const HAVA={acik:'Açık',bulut:'Bulutlu',yagmur:'Yağmurlu',kar:'Karlı',firtina:'Fırtına'};
export const havaBilgi=s=>s.internet&&var_(s,'internet')&&s.aku>0;

// ---- zaman: her dilim geçişinde ihtiyaçlar ----
export function ilerle(s,{surus=false,uyku=false,sebeke=false}={}){
 const A=AYAR;if(s.van){
  const gunes=[.8,2.3,.9,0][s.slot]*(s.hava==='acik'?1:s.hava==='bulut'?.55:.25)*clamp(1.15-Math.abs(konum(s).lat-mevsimEnlem(s))/90,.25,1.1);
  s.aku+=A.panel*(var_(s,'panel')?1.5:1)*gunes;
  s.aku-=A.buzdolabi*A.saatDilim;
  if(s.internet&&var_(s,'internet'))s.aku-=A.internet*A.saatDilim;
  if(surus)s.aku+=A.surusSarj;if(sebeke)s.aku=akuMax(s);
  const once=s._aku0??1;s.aku=clamp(s.aku,0,akuMax(s));
  if(s.aku<=0&&once>0){s.bayrak.akubitti=s.gun||1;yaz(s,M('Akü bitti. Buzdolabı sustu, internet gitti.'));if(s.taze>0){yaz(s,M('{n} öğün taze gıda bozuldu.',{n:s.taze}),M('Akü bitti'));s.taze=0;s.moral=clamp(s.moral-4)}}
  s._aku0=s.aku;
  s.su=Math.max(0,s.su-A.suDilim*(uyku?.5:1)*(van(s).tuvalet==='kompost'?.8:1)*(s.parca.pompa<12?.4:1));
  s.tuvalet+=A.tuvaletDilim*(van(s).tuvalet==='tank'?2.6:1.1)*(uyku?.6:1);
  if(s.tuvalet>=van(s).tank){const h=var_(s,'hijyen');if(h)s.esya.hijyen--;s.tuvalet=van(s).tank*.55;s.moral=clamp(s.moral-(h?12:24));s.parca.vana=clamp(s.parca.vana-15);s.istat.tasma=(s.istat.tasma||0)+1;yaz(s,h?M('Tuvalet taştı. Hijyen seti olmasa bu cümle daha uzun olurdu.'):M('Tuvalet taştı. Bu olaydan bir daha söz edilmeyecek.'),M('Tank dolmuştu'))}
  {const sg=A.suDilim*(uyku?.4:.8);s.gri+=sg;if(s.gri>griMax(s)){s.gri=griMax(s);s.moral=clamp(s.moral-2);if(!s.bayrak.gridolu){s.bayrak.gridolu=1;yaz(s,M('Gri su tankı doldu. Lavabo geri konuşmaya başladı.'))}}}
  if(s.aku<300)s.parca.aku=clamp(s.parca.aku-1.6);
  if(s.su<=0){s.moral=clamp(s.moral-7);s.din=clamp(s.din-7)}
 }
 if(s.slot!==3||!uyku){if(s.taze>0)s.taze--;else if(s.yemek>0)s.yemek--;else{s.din=clamp(s.din-9);s.moral=clamp(s.moral-7)}}
 if(s.kopek){if(s.slot===0){if(s.mama>0){s.mama--;s.kopek.ac=0}else{if(s.taze+s.yemek>0){s.taze>0?s.taze--:s.yemek--}else{s.kopek.bag=clamp(s.kopek.bag-6);s.kopek.ac=clamp((s.kopek.ac||0)+35)}}}}
 s.sosyal=clamp(s.sosyal-(s.kopek?(s.kopek.id==='sakin'?.7:1.1):1.7));
 if(s.sosyal<20)s.moral=clamp(s.moral-1.5);
 const t=sicaklik(s);if(t<-4&&!var_(s,'kislik'))s.moral=clamp(s.moral-3);
 s.slot++;if(s.slot>3){s.slot=0;s.gun++;s._lat=konum(s).lat;sabah(s);s.hava=s.havaYarin;s.havaYarin=havaSec(s);if(latin(s))s.isp=Math.min(10,s.isp+.04);if(tarih(s).a===3&&tarih(s).g===18)s.bayrak.dogum=s.gun}
 if(s.moral<=0){s.moral=34;s.sosyal=clamp(s.sosyal+25);s.din=70;s.gun+=2;s.slot=0;yaz(s,M('Dibe vurdun. İki gün perdeyi açmadın. Üçüncü sabah biri camı tıklattı: “Kahve?”'),M('Moral bitmişti'))}
 if(s.din<=0){s.din=30;s.moral=clamp(s.moral-8);yaz(s,M('Ayakta uyuyakaldın. Ayakta bırakmadılar.'),M('Dinçlik bitmişti'))}
 hayalBak(s);
}
const mevsimEnlem=s=>{const t=tarih(s);return 23*Math.cos((t.a+t.g/30-5.7)/12*2*Math.PI)};

// ---- karavan ----
export function vanAl(s,id){const v=VANS.find(x=>x.id===id);if(s.para<v.fiyat)return M('Paran yetmiyor');ode(s,v.fiyat);s.van=id;s.yakit=v.yakitDepo*.35;s.su=v.su*.5;s.aku=3200;s._aku0=3200;s.yemek=3;s.tuvalet=0;
 yaz(s,M('Yeni karavanın: {ad}. Anahtarı ilk çevirişte çalıştı. İkincisinde de.',{ad:v.ad}));return ''}


// ---- sürüş ----
export const SURUS_ENGEL={van:'Önce karavan al',keyif:'Keyif seti günü: bugün direksiyon yok',son:'Yol burada bitiyor',depo:'Depo boş',din:'Gözlerin kapanıyor, önce uyu',motor:'Motor çalışmıyor, tamir ettir'};
export function surulemez(s){if(!s.van)return SURUS_ENGEL.van;if(s.ayar.karanlik&&s.keyifGun===s.gun)return SURUS_ENGEL.keyif;if(!hedef(s))return SURUS_ENGEL.son;if(s.yakit<=0.5)return SURUS_ENGEL.depo;if(s.din<8)return SURUS_ENGEL.din;if(s.parca.motor<8)return SURUS_ENGEL.motor;return ''}
export const gecitKarli=s=>!!hedef(s)?.karli?.includes(tarih(s).a);
// Bir dilimlik sürüşü planlar. Ekran bunu canlandırır, sonra surusBitir çağrılır.
export function surusPlan(s,tempo='normal'){const hv=(s.hava==='firtina'?.7:s.hava==='kar'?.8:1)*(gecitKarli(s)?.6:1);let km=Math.min(kalan(s),Math.round(AYAR.km[tempo]*hv));const mz=menzil(s,tempo);let bitti=false;if(km>mz){km=Math.max(5,mz);bitti=true}
 return{tempo,km,bitti,varis:km>=kalan(s)&&!bitti,tehlike:rnd(s)<(tempo==='acele'?.75:tempo==='normal'?.5:.35)+(s.slot===3?.2:0),foto:rnd(s)<.6}}
export function surusBitir(s,p,o={}){ // o: {carpti, fren, foto}
 const v=van(s),A=AYAR;const olan=[];
 s.yakit=Math.max(0,s.yakit-p.km*tuketim(s,p.tempo)/100);s.km+=p.km;s.toplamKm+=p.km;
 const w=p.km/1000*A.asinma[p.tempo]*(1+asiri(s)*2)/v.saglam*(s.hava==='firtina'||gecitKarli(s)?1.4:1);
 s.parca.motor=clamp(s.parca.motor-w*4.6);s.parca.lastik=clamp(s.parca.lastik-w*6.2);s.parca.pompa=clamp(s.parca.pompa-w*2.4);s.parca.vana=clamp(s.parca.vana-w*2.6);
 s.din=clamp(s.din-A.din[p.tempo]-(s.slot===3?14:0));
 if(o.carpti){s.parca.motor=clamp(s.parca.motor-7);s.parca.lastik=clamp(s.parca.lastik-9);s.moral=clamp(s.moral-5);yaz(s,M('Son anda direksiyonu kırdın. Hayvan iyi, tampon değil.'))}
 if(o.fren){s.moral=clamp(s.moral+3)}
 if(o.foto)fotoOdul(s);
 if(s.kopek)s.kopek.bag=clamp(s.kopek.bag+.6);
 s.moral=clamp(s.moral+(p.tempo==='sakin'?2:0));
 const gece=s.slot===3;ilerle(s,{surus:true});
 if(p.bitti){s.moral=clamp(s.moral-6);olan.push('yakit')}
 // arıza
 for(const k of ['lastik','motor','pompa','vana']){const c=s.parca[k];if(c<38&&rnd(s)<(38-c)/38*.55+.05){olan.push(k);s.istat.ariza++;break}}
 let vardi=false;if(s.km>=legKm(s)-.5){vardi=true;varis(s)}
 return{vardi,olan,gece}}
export function fotoOdul(s){if(s.fotoGun===s.gun*4+s.slot)return;s.fotoGun=s.gun*4+s.slot;s.istat.foto++;s.moral=clamp(s.moral+3)}
function varis(s){s.durak++;s.km=0;s.gorulen['v_'+s.durak]=s.gun||1;s.isi=Math.max(0,s.isi-14);const d=durak(s);yaz(s,M(ISLEM_METNI.varis,{ad:M(d.ad),ulke:M(d.ulke),metin:M(durakMetni(s,d))}));const pk=paketTeslim(s);if(pk)s.bildir=[...(s.bildir||[]),M('Paket: {tutar}',{tutar:bedel(pk)})];if(s.kopek&&['losangeles','bigsur','sanfrancisco'].includes(d.id))s.bayrak.pasifik=1;
 hayalBak(s);if(d.id==='ushuaia')s.son=true}
export const ARIZA={lastik:['Lastik patladı','lastik','Bir “paf” sesi, sonra karavanın sağa doğru saygıyla eğilmesi.'],motor:['Motor hararet yaptı','kayis','Kaputtan buhar çıkıyor. Çay değil.'],pompa:['Su pompası sustu','pompa','Musluğu açtın. Musluk omuz silkti.'],vana:['Tuvalet vanası sıkıştı','conta','En korktuğun cümle gerçek oldu: tuvalet çalışmıyor.'],yakit:['Yakıt bitti','yakitbidon','İbre sıfırda. İbre bir süredir sıfırdaydı.']};
export function arizaSec(s,k){const[ad,es,metin]=ARIZA[k];const c=[];
 if(k==='yakit'){c.push({t:M('Yedek bidonu dök'),s:{esya:es},r:M('Bidonu taşıdığına ilk kez sevindin. 20 litre.'),e:{esya:{yakitbidon:-1},yakit:20,moral:4}},{t:M('Yol yardımı çağır'),r:M('İki saat bekledin. Gelen adamın termosu vardı, senin yoktu. 25 litre.'),e:{para:-150,yakit:25,dilim:1}},{t:M('El salla, yardım iste'),r:M('Yarım gün geçti. Biri durdu, 12 litre verdi, para almadı.'),e:{yakit:12,sosyal:10,moral:-3,dilim:2}});}
 else c.push({t:M('{esya} ile onar',{esya:M(ITEMS[es].ad)}),s:{esya:es},r:M('Yedeğin vardı. Kırk dakika, iki sıyrık, sıfır çekici.'),e:{esya:{[es]:-1},[k]:70,moral:6,din:-6}},{t:M('Çekici çağır'),r:M('Çekici geldi, usta baktı, fatura kesildi. Klasik üçlü.'),e:{para:-AYAR.cekici-(k==='motor'?120:k==='lastik'?70:20),[k]:62,dilim:1,moral:-4}},{t:M('Bantla, idare et'),r:M('Bant tuttu. Bant her zaman tutar, ta ki tutmayana kadar.'),e:{[k]:16,din:-8}});
 return{id:'ariza_'+k,baslik:ad,metin,c}}

// ---- olay seçimi ----
// Eski kayıt, yalnızca son günü tutar. O güne kadar mümkün olan en yüksek
// sayıyı kabul et. Böylece eski kayıt da altıncı olayı görmez.
const tekrar=(s,id)=>s.olaySay?.[id]??(s.gorulen[id]>=0?Math.min(5,1+Math.floor(s.gorulen[id]/38)):0);
const beklemede=(s,e)=>tekrar(s,e.id)>=5||s.gorulen[e.id]>=0&&(e.tek||s.gun-s.gorulen[e.id]<38);
function goster(s,e){(s.olaySay??={})[e.id]=tekrar(s,e.id)+1;s.gorulen[e.id]=s.gun;return e}
export function olayBul(s,yer,ek={}){
 if(s.bayrak.dogum===s.gun&&s.gun>30&&yer==='kamp'&&!s.gorulen['dg'+s.gun]){const d=EVENTS.find(e=>e.id==='dogumgunu');if(!beklemede(s,d)){s.gorulen['dg'+s.gun]=1;return goster(s,d)}}
 const bi=(STOPS[s.durak+(s.km>legKm(s)/2?1:0)]||durak(s)).biyom,di=yolda(s)?'':durak(s).id;const l=OLAY.filter(e=>e.yer===yer&&e.w>0&&uygun(s,e.id)&&!beklemede(s,e)&&(!e.biyom||e.biyom.includes(bi))&&(!e.durak||e.durak.includes(di))&&(!e.doga||ek.doga)&&(!e.k||e.k(s)));if(!l.length)return null;
 let t=l.reduce((a,e)=>a+e.w,0)*rnd(s);for(const e of l)if((t-=e.w)<=0)return goster(s,e);return goster(s,l[0])}
export function insanBul(s){if(yolda(s))return null;const id=durak(s).id;for(const b of BEATS)if(b.at===id&&!s.gorulen[b.id]){const e=karsilasma(s,b);if(e)return e}return null}
export function olayGetir(id){if(id.startsWith('ariza_'))return null;return BEATS.find(b=>b.id===id)||OLAY.find(e=>e.id===id)}
export function secimYap(s,ev,i){const c=ev.c[i];c.son?.(s);const kotu=c.p!=null&&rnd(s)>c.p;let e={...(kotu?c.e2:c.e)};const r=kotu?c.r2:c.r;const bay=e.bayrak;
 if(ev.p){s.gorulen[ev.id]=s.gun||1;const q=s.insan[ev.p]||(s.insan[ev.p]={dost:0,ilk:s.durak});q.dost+=e.dost||0;q.son=s.durak;s.istat.insan++}
 delete e.dost;uygula(s,e);if(bay==='camur')camur(s);
 if(i===0){
  if(ev.id==='ariza_motor'||ev.id==='ses')s.bayrak.kaput=1;
  if(ev.id==='gitar')s.istat.sarki=(s.istat.sarki||0)+1;
 }
 hayalBak(s);yaz(s,M('{baslik}: {sonuc}',{baslik:M(ev.baslik),sonuc:M(r)}));return{r,e}}
function camur(s){const h=havaBilgi(s);const sk=var_(s,'survival');s.din=clamp(s.din-(sk?5:14));s.moral=clamp(s.moral-(sk?2:7));if(!sk)ode(s,120);yaz(s,sk?M('Çamura saplandın. Survival kitteki kürek işe yaradı.'):M('Çamura saplandın. Traktörlü bir komşu {tutar} karşılığında çekti.',{tutar:bedel(120)}),h?M('Uyarı gelmişti, sen kaldın'):s.bayrak.akubitti&&s.gun-s.bayrak.akubitti<4?M('Akü bitti, internet gitti, uyarıyı görmedin'):M('İnternet kapalıydı, uyarıyı görmedin'))}

// ---- gece ----
export function geceYerleri(s){const y=yolda(s),d=durak(s),l=[];
 if(!y)l.push({id:'kamp',ad:M('Kamp alanı'),ucret:fiyat(s,32),risk:2,is:M('Su, boşaltma, elektrik ve duş dahil')});
 else l.push({id:'tesis',ad:M('Dinlenme tesisi'),ucret:12,risk:5,is:M('Aydınlık, gürültülü, tuvaleti var')});
 l.push({id:'arazi',ad:M('Açık arazi'),ucret:0,risk:9,is:M('Sessiz, yıldızlı, hizmet yok'),doga:1});
 if(!y&&d.sehir)l.push({id:'sokak',ad:M('Şehir sokağı'),ucret:0,risk:20,is:M('Bedava ama uykun hafif olsun')});
 const dost=Object.keys(s.insan).find(p=>s.insan[p].dost>0&&s.insan[p].son===s.durak&&p!=='cem');
 if(!y&&dost)l.push({id:'dost',ad:M('Misafirlik: {ad}',{ad:PEOPLE[dost].ad}),ucret:0,risk:1,is:M('Tanıdık yüz, sıcak çorba')});
 const kop=s.kopek?(s.kopek.id==='nobetci'?.4:.65)-Math.min(.15,s.kopek.bag/700):1;
 for(const x of l)x.risk=Math.max(1,Math.round(x.risk*kop*(1.15-s.nit.sokak*.05)));return l}
export function uyu(s,yerId){const y=geceYerleri(s).find(x=>x.id===yerId)||geceYerleri(s)[0];
 if(y.ucret>0&&y.ucret>s.para)return{hata:M('Paran yetmiyor')};ode(s,y.ucret);
 const doga=y.id==='arazi';let ev=null;
 if(doga&&(s.hava==='firtina'||s.havaYarin==='firtina')){
  const f=EVENTS.find(e=>e.id==='firtina');
  // Eski kayıtta yalnızca fırtınadan sonraki sabahın çamur işareti var.
  if(s.gorulen.firtina==null&&s.bayrak.camur>0)s.gorulen.firtina=s.bayrak.camur-1;
  if(!beklemede(s,f))ev=goster(s,f)
 }
 if(!ev&&rnd(s)*100<y.risk)ev=olayBul(s,'gece',{doga});
 if(doga&&durak(s).id==='fairbanks'&&!yolda(s)&&s.hava==='acik'&&s.slot>=2)s.bayrak.kuzey=1;
 while(s.slot!==0)ilerle(s,{uyku:true,sebeke:y.id==='kamp'});
 const kon={kamp:62,tesis:46,arazi:54,sokak:40,dost:66}[y.id]+(var_(s,'saat')?7:0);
 s.din=clamp(s.din+kon);s.moral=clamp(s.moral+(y.id==='sokak'?-2:y.id==='dost'?7:3));s.istat.gece++;
 if(y.id==='kamp'){s.su=van(s).su;s.tuvalet=0;s.gri=0;s.bayrak.gridolu=0;s.sosyal=clamp(s.sosyal+4)}if(y.id==='tesis'){if(van(s).tuvalet==='kaset')s.tuvalet=0;s.su=Math.max(s.su,van(s).su*.6)}
 if(y.id==='dost'){s.sosyal=clamp(s.sosyal+12);s.istat.konuk=(s.istat.konuk||0)+1}
 hayalBak(s);
 yaz(s,{kamp:M('Kamp alanında uyudun. Duş on dakikaydı, on ikiye çıkardın.'),tesis:M('Dinlenme tesisinde uyudun. Kamyonlar ninni sayılırsa.'),arazi:M('Açık arazide uyudun. Sessizlik kulağını çınlattı.'),sokak:M('Sokakta uyudun. Çöp kamyonu alarm yerine geçti.'),dost:M('Dost yanında uyudun. Çorba iki kâseydi.')}[y.id]);
 return{ev,yer:y}}

// ---- kamptaki ve kasabadaki eylemler: {ad, not, engel, yap} ----
const E=(id,ad,is,engel,yap)=>({id,ad,is,engel,yap});
export function eylemler(s){const v=van(s),y=yolda(s),d=durak(s),A=AYAR,g=s.slot===3;const F=x=>fiyat(s,x);
 const lt=Math.max(0,v.yakitDepo-s.yakit),bf=F(A.benzin*100)/100;const fulT=Math.ceil(lt*bf);
 const pm=k=>Math.round(F((100-s.parca[k])*(k==='motor'?4.2:k==='lastik'?3.1:1.4))),tm=Object.keys(s.parca).filter(k=>k!=='jen'||var_(s,'jenerator')).reduce((a,k)=>a+pm(k),0);
 const l={
 yakit:E('yakit',M('Depoyu doldur'),M(ISLEM_METNI.litre,{n:Math.round(lt),tutar:bedel(fulT)}),y?M('Burada istasyon yok'):lt<1?M('Depo zaten dolu'):s.para<bf*5?M('Paran yetmiyor'):'',()=>{const m=Math.min(lt,Math.max(0,s.para)/bf);s.yakit+=m;ode(s,Math.ceil(m*bf));return M('{n} litre aldın.',{n:Math.round(m)})}),
 su:E('su',M('Temiz su doldur'),y?M('Dere suyu, süzerek'):M('{tutar}',{tutar:bedel(4)}),s.su>v.su-2?M('Su deposu dolu'):!y&&s.para<4?M('Paran yetmiyor'):'',()=>{if(y){s.su=Math.min(v.su,s.su+v.su*.35);s.din=clamp(s.din-6);return M('Dereden taşıdın, süzdün. Kolların uzadı.')}ode(s,4);s.su=v.su;return M('Depo doldu. Medeniyet bir hortumun ucunda.')}),
 bosalt:E('bosalt',M('Tuvaleti boşalt'),{kaset:M('Kaseti elle boşalt'),tank:y?M('İstasyon gerek'):M(ISLEM_METNI.istasyon,{tutar:bedel(9)}),kompost:M('Kovayı değiştir, her yerde olur')}[v.tuvalet],s.tuvalet<1.5?M('Tank zaten boş'):v.tuvalet==='tank'&&(y||!d.sehir)?M('Boşaltma istasyonu şehirlerde. Kamp alanında gecelersen de boşalır'):v.tuvalet==='kaset'&&y?M('Kaset ancak kasabada boşaltılır'):s.parca.vana<12?M('Vana sıkışık, önce onar'):'',()=>{if(v.tuvalet==='tank')ode(s,Math.min(9,Math.max(0,s.para)));s.tuvalet=0;s.gri=0;s.bayrak.gridolu=0;s.moral=clamp(s.moral+4);return pick(s,[M('Kutsal görev tamamlandı.'),M('Kimse bunu kartpostala yazmıyor ama özgürlük biraz da bu.'),M('Eldiven, nefes tut, çevir, bitti. Kahramansın.')])}),
 tamir:E('tamir',M('Tamirhane'),M(ISLEM_METNI.bakim,{tutar:bedel(tm)}),y?M('Tamirhane yok'):tm<15?M('Karavan gayet iyi'):s.para<tm?M('{tutar} gerek',{tutar:bedel(tm)}):'',()=>{ode(s,tm);for(const k in s.parca)s.parca[k]=100;return M('Usta elini sildi, “şimdi oldu” dedi. Şimdi oldu.')}),
 gez:E('gez',M('Etrafı gez'),M('Bir dilim sürer'),g?M('Gece vakti, sabahı bekle'):s.din<12?M('Çok yorgunsun'):'',()=>gez(s)),
 kopek:E('kopek',M('Köpek sahiplen'),M('Barınakta üç aday var'),s.kopek?M('Köpeğin var'):y||!d.sehir?M('Barınak şehirlerde'):'',()=>'@kopek'),
 dinlen:E('dinlen',M('Şekerleme yap'),M('Bir dilim, dinçlik artar'),g?M('Gece uyunur, şekerleme değil'):s.din>92?M('Zaten dinçsin'):'',()=>{ilerle(s);s.din=clamp(s.din+24);return M('Bir saat diye yattın. Bir saat sürmedi.')}),
 uyu:E('uyu',M('Geceyi geçir'),M('Yatacak yer seç'),s.slot<2?M('Daha erken'):'',()=>'@uyu'),
 pisir:E('pisir',var_(s,'mangal')&&s.taze>1?M('Mangal yak'):M('Yemek pişir'),M('2 öğün, moral verir'),s.yemekGun===s.gun?M('Bugün pişirdin'):s.taze+s.yemek<2?M('Malzeme yok'):s.su<2?M('Su yok'):'',()=>{const m=var_(s,'mangal')&&s.taze>1,t=s.taze>1;s.yemekGun=s.gun;if(t)s.taze-=2;else{let n=2;const a=Math.min(n,s.taze);s.taze-=a;s.yemek-=n-a}s.su=Math.max(0,s.su-2);s.moral=clamp(s.moral+(m?13:t?9:4));s.din=clamp(s.din+7);if(s.kopek)s.kopek.bag=clamp(s.kopek.bag+2);hayalBak(s);return m?M('Mangal, gün batımı, duman hep sana doğru. Kural bu.'):t?M('Taze soğan kokusu karavanı ev yaptı.'):M('Konserveyi tencereye koyunca yemek oluyor. Neredeyse.')}),
 konsol:E('konsol',M('Oyun oyna'),M('Akşamlık, 1000 Wh'),!var_(s,'konsol')?M('Konsolun yok'):s.aku<1000?M('Akü yetmez'):s.oyunGun===s.gun?M('Bugün yeter'):'',()=>{s.oyunGun=s.gun;s.aku-=1000;s.moral=clamp(s.moral+11);s.din=clamp(s.din-6);return M('Dağ başında penaltı kaçırdın. Bağırışın vadide yankılandı.')}),
 keyif:E('keyif',M('Keyif seti'),M('Moral artar, bugün direksiyon yok'),!var_(s,'keyif')?M('Setin yok'):s.keyifGun===s.gun?M('Bugün yeter'):y&&!s.kampta?'':'' ,()=>{kullan(s,'esrar',1);return M('Yıldızlar biraz yaklaştı. Anahtarlar bugün kancada kalıyor.')}),
 dus:E('dus',M('Duş al'),M('14 L su, insan yerine dönersin'),s.dusGun===s.gun?M('Bugün aldın'):s.su<14?M('Su yetmez'):s.parca.pompa<12?M('Pompa bozuk'):'',()=>{s.dusGun=s.gun;s.su-=14;s.moral=clamp(s.moral+6);s.din=clamp(s.din+6);s.sosyal=clamp(s.sosyal+2);return M('Su gitti, insan geri geldi.')}),
 isp:E('isp',M('İspanyolca çalış'),M('Seviye {n}/10',{n:isp(s)}),isp(s)>=10?M('Artık rüyanı İspanyolca görüyorsun'):s.ispGun===s.gun?M('Bugün çalıştın'):'',()=>{s.ispGun=s.gun;s.isp=Math.min(10,s.isp+(var_(s,'tablet')?.6:.4));s.din=clamp(s.din-3);hayalBak(s);const i=Math.floor(rnd(s)*ES.length),e=ES[i];return M('“{soz}”: {anlam}. Üç kere tekrar ettin.',{soz:e[0],anlam:M(ANLAM[i])})}),
 sev:E('sev',M('Köpekle oyna'),s.kopek?M('Bağ {n}/100',{n:Math.round(s.kopek.bag)}):'',!s.kopek?M('Köpeğin yok'):s.sevGun===s.gun?M('O da yoruldu'):'',()=>{s.sevGun=s.gun;s.kopek.bag=clamp(s.kopek.bag+6);s.moral=clamp(s.moral+6);s.sosyal=clamp(s.sosyal+4);const b=s.kopek.bag,n=b>70?3:b>45?2:b>25?1:0;if(n>s.kopek.bec){s.kopek.bec=n;const w=['',M('“Bekle”'),M('“Gel”'),M('“Nöbet”')][n];yaz(s,M('{ad} {komut} komutunu öğrendi.',{ad:s.kopek.ad,komut:w}));return M('{ad} {komut} komutunu öğrendi!',{ad:s.kopek.ad,komut:w})}return M('{ad} sopayı getirdi. Sopa artık ağaç boyutunda.',{ad:s.kopek.ad})}),
 jen:E('jen',M('Jeneratörü çalıştır'),M('4 L yakıt, 1600 Wh'),!var_(s,'jenerator')?M('Jeneratörün yok'):s.parca.jen<12?M('Jeneratör bozuk, tamirhaneye'):s.yakit<5?M('Yakıt az'):s.aku>akuMax(s)-300?M('Akü dolu'):'',()=>{s.yakit-=4;s.jenGun=s.gun;s.parca.jen=clamp(s.parca.jen-6);s.aku=clamp(s.aku+1600,0,akuMax(s));s.moral=clamp(s.moral-2);return M('Gürledi. Kuşlar yorum yapmadı, gitti.')}),
 net:E('net',s.internet?M('İnterneti kapat'):M('İnterneti aç'),M('Saatte 75 Wh'),!var_(s,'internet')?M('Uydu internetin yok'):'',()=>{s.internet=!s.internet;return s.internet?M('Bağlandın. 214 bildirim.'):M('Kapattın. Dünya dönmeye devam ediyor.')}),
 };if(!s.ayar.karanlik)delete l.keyif;return l}
function gez(s){const d=durak(s);s.din=clamp(s.din-9);const ilk=!s.gorulen['g_'+s.durak];if(!yolda(s)&&ilk){s.gorulen['g_'+s.durak]=1;s.istat.gez=s.istat.gez==null?Object.keys(s.gorulen).filter(k=>k.startsWith('g_')).length:s.istat.gez+1}ilerle(s);s.moral=clamp(s.moral+(ilk?12:5));s.sosyal=clamp(s.sosyal+(d.sehir?10:3));if(latin(s))s.isp=Math.min(10,s.isp+.2);
 if(s.kopek?.id==='merakli'&&rnd(s)<.4){const p=10+Math.floor(rnd(s)*45);s.para+=p;return M('{ad} bir cüzdan buldu. Sahibi {tutar} ödül verdi.',{ad:s.kopek.ad,tutar:bedel(p)})}
 if(GEZ[d.id]&&!yolda(s))return pick(s,GEZ[d.id]);return ilk?pick(s,[M('{ad} yürüyerek daha büyük.',{ad:M(d.ad)}),M('Haritayı katladın, ayağın götürdü.'),M('Bir banka oturdun, bir saat kimse bir şey istemedi.')]):M('Aynı sokak, başka ışık.')}
export function isler(s){const y=yolda(s),d=durak(s);return JOBS.map(j=>({...j,engel:s.slot===3?M('Gece vakti, sabahı bekle'):s.din<j.din+5?M('Çok yorgunsun'):j.ister?(!var_(s,'laptop')?M('Bilgisayar gerek'):!var_(s,'internet')||!s.internet?M('Uydu internet açık olmalı'):s.aku<500?M('Akü yetmez'):''):y?M('Yolda iş yok'):j.sehir&&!d.sehir?M('Şehirlerde bulunur'):''}))}
export function calis(s,id){const j=isler(s).find(x=>x.id===id);if(j.engel)return j.engel;let p=Array.isArray(j.para)?Math.round(j.para[0]+(j.para[1]-j.para[0])*rnd(s)**1.6):j.para;if(!j.ister&&latin(s))p=Math.round(p*(.8+isp(s)*.03));if(j.ister)s.aku-=AYAR.laptop*AYAR.saatDilim;
 if(j.id==='yz')p=Math.round(p*(.75+s.nit.zihin*.08));if(s.ayar.karanlik&&bagSev(s)>45&&s.nit.maske<5&&rnd(s)<.3){ilerle(s);const r=M('{is}: “Bugün eve git,” dediler. Yüzün her şeyi anlatmış.',{is:M(j.ad)});s.moral=clamp(s.moral-6);yaz(s,r);return r}if(j.id==='yz'||j.id==='uzaktan')kazan(s,'zihin',.3);else kazan(s,j.id==='foto'?'zihin':'beden',.22);
 s.din=clamp(s.din-j.din*(1.15-s.nit.beden*.04));s.moral=clamp(s.moral+j.moral);s.sosyal=clamp(s.sosyal+j.sosyal);if(j.motor)s.parca.motor=clamp(s.parca.motor+j.motor);if(j.yemek)s.yemek+=j.yemek;s.para+=p;s.istat.is+=p;ilerle(s);const r=M('{is}: {tutar} kazandın.',{is:M(j.ad),tutar:bedel(p)});yaz(s,r);return r}
export function satinAl(s,id,n=1){const it=ITEMS[id],f=fiyat(s,it.fiyat)*n;if(yolda(s))return M('Yolda dükkân yok');if(it.kopek&&!s.kopek)return M('Köpeğin yok');if(!uygun(s,id)||it.k&&!s.ayar.karanlik)return M('Kapalı');if(s.para<f)return M('Paran yetmiyor');
 if(id==='konserve'){if(s.yemek+3>AYAR.yemekMax)return M('Dolap doldu');s.yemek+=3}else if(id==='taze'){if(s.taze>=12)return M('Buzdolabı doldu');if(s.aku<=0)return M('Akü boş, buzdolabı çalışmıyor');s.taze+=4}else if(id==='mama'){if(s.mama>=30)return M('Mama dolabı doldu');s.mama+=6}
 else{if((it.tur==='cihaz'||it.tur==='rahat')&&var_(s,id))return M('Zaten var');if((s.esya[id]||0)>=3)return M('Üç tane yeter');s.esya[id]=(s.esya[id]||0)+1}
 ode(s,f);return ''}
export function sat(s,id){const it=ITEMS[id];if(!var_(s,id)||yolda(s))return;s.esya[id]--;s.para+=Math.round(it.fiyat*.45)}
export function kopekAl(s,i,ad){const d=DOGS[i];ode(s,Math.min(60,Math.max(0,s.para)));s.kopek={id:d.id,ad:ad||d.ad,huy:d.huy,renk:d.renk,bag:20,bec:0};s.mama+=3;s.moral=clamp(s.moral+15);s.sosyal=clamp(s.sosyal+15);yaz(s,M('{ad} karavana atladı, ön koltuğu seçti. Artık onun.',{ad:s.kopek.ad}))}

// ---- feribot ve gemi ----
export function gecis(s){const h=hedef(s);if(!h)return null;
 if(h.feribot)return{tip:'feribot',ad:M('Feribota bin'),ucret:s.mod==='hayal'?1650:950,gun:3,metin:M('Haines’ten Bellingham’a, fiyortların arasından üç gün. Karavan ambarda, sen güvertede.')};
 if(h.gemi)return{tip:'gemi',ad:M('Karavanı gemiye yükle'),ucret:s.mod==='hayal'?2400:1300,gun:5,metin:M('Panama ile Kolombiya arasında yol yok: Darién. Karavan konteynere, sen sırt çantana. Beş gün.')};return null}
export function gecisYap(s,yol){const g=gecis(s);ode(s,g.ucret);// borca girebilir
 const t=g.tip==='gemi'?{ada:[M('Ada ada tekneyle geçtin. Beş gün tuz, hamak ve hindistancevizi.'),{para:-220,moral:16,sosyal:18,din:10}],ucak:[M('Uçakla kırk dakika. Dört gün Cartagena surlarında karavanını bekledin.'),{para:-110,moral:5,din:18}],is:[M('Limanda beş gün yük taşıdın. Karavan geldi, cebin doldu, belin gitti.'),{para:260,din:-25,sosyal:12,moral:-2}]}[yol]||['',{}]:[M('Üç gün buzullar, balinalar, uyku tulumu. Kimse acele etmedi.'),{moral:14,din:20,sosyal:12}];
 s.gun+=g.gun;s.slot=0;uygula(s,t[1]);s.yemek=Math.max(s.yemek,2);s.aku=Math.max(1200,s.aku-900);s._aku0=s.aku;s.tuvalet=Math.min(s.tuvalet,van(s).tank*.5);yaz(s,t[0]);varis(s);return t[0]}

// ---- yol gösterici: şu an en önemli tek şey ----
export function oneri(s){if(!s.van)return '';const v=van(s),y=yolda(s),h=hedef(s),mz=menzil(s);
 if(s.tuvalet>v.tank*.82)return v.tuvalet==='kompost'?M('Tuvalet dolmak üzere. Hemen boşalt.'):y?M('Tuvalet dolmak üzere. İlk durakta boşalt.'):M('Tuvalet dolmak üzere. Kasabada boşalt.');
 if(s.din<22)return s.slot<2?M('Çok yorgunsun. Şekerleme yap.'):M('Çok yorgunsun. Geceyi geçir.');
 if(s.taze+s.yemek<2)return y?M('Yemek bitiyor. Kasabaya varınca al.'):M('Yemek bitiyor. Dükkândan konserve al.');
 if(s.saglik<35)return M('Sağlığın kötü. Şehirde kliniğe git, birkaç gün yavaşla.');
 if(s.ayar.karanlik&&bagSev(s)>60)return M('Kontrol sende değil. Destek merkezi şehirlerde ve ücretsiz.');
 if(s.gri>=griMax(s)-1)return y?M('Gri su tankı dolu. Kampta boşalır.'):M('Gri su tankı dolu. Tuvaletle birlikte boşalt.');
 if(s.su<v.su*.12)return y?M('Su bitiyor. Dereden doldur.'):M('Su bitiyor. Kasabada doldur.');
 if(!y&&h&&legKm(s)&&mz<legKm(s)*1.08&&s.yakit<v.yakitDepo*.92)return M('{ad} {km} km, menzilin {menzil} km. Depoyu doldur.',{ad:M(h.ad),km:legKm(s),menzil:mz});
 if(y&&mz<kalan(s))return M('Menzil {menzil} km, kalan yol {km} km. Sakin sür.',{menzil:mz,km:kalan(s)});
 if(s.aku<500)return M('Akü zayıf. İnterneti kapat, sür ya da kamp alanında şarj et.');
 for(const[k,a]of[['motor',M('Motor')],['lastik',M('Lastikler')],['pompa',M('Su pompası')],['vana',M('Tuvalet vanası')]])if(s.parca[k]<38)return M(y?'{parca}: {durum}. Dikkatli sür.':'{parca}: {durum}. Tamirhaneye uğra.',{parca:a,durum:parcaDurum(s.parca[k])});
 if(havaBilgi(s)&&s.havaYarin==='firtina')return M('Uyarı: yarın fırtına var. Açık arazide kalma.');
 if(!y&&gecitKarli(s))return M('{ad} yolunda geçit karlı. Yavaş gidersin, lastiklere bak.',{ad:M(h.ad)});
 if(s.moral<25)return M('Moral düşük. Gez, pişir, biriyle konuş.');
 if(s.sosyal<18)return M('Günlerdir kimseyle konuşmadın. Bir şehirde dur.');
 if(asiri(s)>0)return M('Karavan {n} kg fazla yüklü. Yakıt ve parça yer.',{n:agirlik(s)-yukMax(s)});
 if(s.slot===3)return M('Gece oldu. Uyumak için yer seç.');
 if(!s.kopek&&!y&&durak(s).sehir&&s.durak<20)return M('Barınakta sana bakan biri var. (Kasaba)');
 if(!y&&!s.gorulen['g_'+s.durak])return M('{ad} gezilmedi. Bir dilimin varsa değer.',{ad:M(durak(s).ad)});
 return h?(gecis(s)?gecis(s).ad:M('Sıradaki: {ad}.',{ad:M(h.ad)})):M('Yolun sonundasın.')}
