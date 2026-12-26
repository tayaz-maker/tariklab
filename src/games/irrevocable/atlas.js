import {T} from './dil.js';
// Atlas: gerçek kıyılar, gerçek koordinatlar, piksel görünüm.
import {LAND,BORDERS} from './geo.js';import {STOPS,VIA} from './data.js';import {konum,LEGS} from './sim.js';
const my=l=>Math.log(Math.tan(Math.PI/4+l*Math.PI/360))*180/Math.PI;
const yol=STOPS.map((s,i)=>{if(!i)return[];const a=STOPS[i-1];return[[a.lat,a.lon],...(VIA[s.id]||[]),[s.lat,s.lon]].map(p=>[p[1],my(p[0])])});
const hazir=l=>l.map(r=>{const o=new Float32Array(r.length);let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<r.length;i+=2){o[i]=r[i];o[i+1]=my(Math.max(-80,Math.min(82,r[i+1])));a=Math.min(a,o[i]);b=Math.max(b,o[i]);c=Math.min(c,o[i+1]);d=Math.max(d,o[i+1])}return{o,a,b,c,d}});
const GL={cam:['.#.','###','.#.','###','.o.'],agac:['.##.','####','####','.oo.'],dag:['..+..','.+##.','.###.','#####'],kaktus:['.#.','#.#'.replace('.','#'),'##.','.#.'],mesa:['.###.','.###.','#####'],palm:['#.#','.#.','#o#','.o.','.o.'],ot:['#.#','#.#']},GR={cam:['#2f6b45','#6a4b35'],agac:['#4f8a3c','#6a4b35'],dag:['#8a7f78','#fff','#f4f7fa'],kaktus:['#4c8a4a'],mesa:['#b9603a'],palm:['#3f8f45','#8a6a45'],ot:['#b08a3a']};
const BG={orman:'agac',sekoya:'cam',tayga:'cam',dag:'dag',and:'dag',patagonya:'dag',tundra:'dag',balmumu:'palm',tropik:'palm',kiyitropik:'palm',col:'kaktus',mesa:'mesa',kiyicol:'kaktus',bozkir:'ot',pampa:'ot',kolonyal:'agac',kiyi:'agac',kiyisoguk:'cam',metropol:'agac',tuz:'ot'};
export function yapAtlas(cv,sec){const et_=document.createElement('div');cv.after(et_);const x=cv.getContext('2d',{willReadFrequently:true}),K=hazir(LAND),S=hazir(BORDERS);let cx=-95,cy=my(38),z=4,W=1,H=1,s=null,P=3,bek=0;
 const X=l=>Math.round((l-cx)*z+W/2),Y=m=>Math.round((cy-m)*z+H/2);
 const cizgi=(p,renk,kal,kesik)=>{x.fillStyle=renk;let q=0;for(let i=1;i<p.length;i++){let x0=X(p[i-1][0]),y0=Y(p[i-1][1]);const x1=X(p[i][0]),y1=Y(p[i][1]);const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy,n=0;if(dx-dy>6000)continue;while(n++<6000){if(!kesik||(q++%6)<3)x.fillRect(x0,y0,kal,kal);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}}};
 // Panel çizim karesinden önce kapanabilir. Gizliyse ilk geçerli ölçüde konumlan.
 let bekleyen=null;
 function alan(){
  const r=cv.isConnected&&cv.parentElement?.getBoundingClientRect();
  return r?.width>0&&r.height>0?r:null
 }
 function konumla(r,uzak){
  const k=konum(s),h=STOPS[s.durak+1]||k;
  P=r.width<560?2:3;W=r.width/P;H=r.height/P;
  if(uzak){cx=-93;cy=my(14);z=Math.min(W/125,H/185)}
  else{const m=my(k.lat),n=my(h.lat);cx=(k.lon+h.lon)/2;cy=(m+n)/2;z=Math.max(2,Math.min(13,Math.min(W*.5/Math.max(2,Math.abs(k.lon-h.lon)),H*.5/Math.max(2,Math.abs(m-n)))))}
  bekleyen=null
 }
 function ciz(){
  bek=0;
  const r=alan();if(!s||!r)return;
  if(bekleyen!==null)konumla(r,bekleyen);
  P=r.width<560?2:3;const w=Math.ceil(r.width/P),h=Math.ceil(r.height/P);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  cv.style.width=w*P+'px';cv.style.height=h*P+'px';W=w;H=h;
  x.fillStyle='#1f5a78';x.fillRect(0,0,W,H);x.fillStyle='#266b8a';for(let j=0;j<H;j+=6)for(let i=(j/6%2)*7;i<W;i+=14)x.fillRect(i,j,3,1);
  const gor=k=>k.b>cx-W/2/z&&k.a<cx+W/2/z&&k.d>cy-H/2/z&&k.c<cy+H/2/z;
  for(const[of,renk]of[[2,'#123f58'],[0,'#e2cf98']]){x.fillStyle=renk;x.beginPath();for(const k of K){if(!gor(k))continue;for(let i=0;i<k.o.length;i+=2)i?x.lineTo(X(k.o[i])+.01,Y(k.o[i+1])+of):x.moveTo(X(k.o[i]),Y(k.o[i+1])+of);x.closePath()}x.fill()}
  for(const k of S)if(gor(k)){const p=[];for(let i=0;i<k.o.length;i+=2)p.push([k.o[i],k.o[i+1]]);cizgi(p,'#c0a468',1)}
  // enleme göre iklim tonu ve palete sabitleme
  const d=x.getImageData(0,0,W,H),b=d.data;for(let j=0;j<H;j++){const m=cy-(j-H/2)/z,la=Math.atan(Math.sinh(m*Math.PI/180))*180/Math.PI,al=Math.abs(la);for(let i=0;i<W;i++){const q=(j*W+i)*4;if(b[q]>150){const kr=((i&1)^(j&1))*.5+((i>>1&1)^(j>>1&1))*.25;const sinir=b[q]<205;let c=sinir?[186,160,102]:[226,207,152];if(!sinir){if(al>58+kr*8)c=[232,234,226];else if(al>47+kr*8)c=[171,186,122];else if(al<20+kr*6)c=[143,178,98]}b[q]=c[0];b[q+1]=c[1];b[q+2]=c[2]}else{const g=b[q]<26&&b[q+2]<100;const c=g?[18,63,88]:b[q]>34&&b[q]<44&&b[q+2]>130?[38,107,138]:b[q]>60?[18,63,88]:[31,90,120];b[q]=c[0];b[q+1]=c[1];b[q+2]=c[2]}}}x.putImageData(d,0,0);
  // gördüğün yerler canlanır: ağaç, dağ, kaktüs
  {const ad=z>14?1.1:z>7?1.9:z>3.6?3.4:6;const hs=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5;return v-Math.floor(v)};const y0=Math.floor((cy-H/2/z)/ad),y1=Math.ceil((cy+H/2/z)/ad),x0=Math.floor((cx-W/2/z)/ad),x1=Math.ceil((cx+W/2/z)/ad);for(let j=y1;j>=y0;j--)for(let i=x0;i<=x1;i++){const lo=(i+hs(i,j)*.7)*ad,m=(j+hs(j,i)*.7)*ad,px=X(lo),py=Y(m);if(px<2||py<2||px>W-6||py>H-6)continue;const q=(py*W+px)*4,q2=(Math.min(H-1,py+4)*W+Math.min(W-1,px+4))*4;if(b[q]<130||b[q2]<130)continue;let e=99,t='';for(let k=1;k<STOPS.length&&k<=s.durak+2;k++){const S_=STOPS[k],u=Math.hypot(S_.lon-lo,my(S_.lat)-m);if(u<e){e=u;t=S_.biyom}}if(e>11||hs(i+5,j)>1.25-e/12)continue;const g=BG[t],R=GL[g],c=GR[g];R.forEach((s_,r)=>{for(let k=0;k<s_.length;k++){const ch=s_[k];if(ch==='.')continue;x.fillStyle=ch==='#'?c[0]:ch==='o'?c[1]:c[2];x.fillRect(px+k,py+r,1,1)}})}}
  for(let i=2;i<STOPS.length;i++){const gecti=i<=s.durak,su=STOPS[i].feribot||STOPS[i].gemi;if(gecti){cizgi(yol[i],'#7a1f1a',3,su);cizgi(yol[i],'#e2483a',2,su)}else cizgi(yol[i],'#8a6a4a',1,1)}cizgi(yol[1],'#e2483a',1,1);
  const k=konum(s),h_=s.durak+1;if(s.km>0&&STOPS[h_])cizgi([[STOPS[s.durak].lon,my(STOPS[s.durak].lat)],[k.lon,my(k.lat)]],'#e2483a',2);
  let ht='';const dolu=[],et=(i,zor)=>{const p=STOPS[i],ad=i<=h_+1?T(p.ad):'?',a=X(p.lon)*P,c=Y(my(p.lat))*P,w=ad.length*9.5+16;if(a<-20||c<4||a>W*P+20||c>H*P-4)return;let L=a+13;if(L+w>W*P-6)L=a-13-w;const R=[L,c-14,L+w,c+14];if(!zor&&dolu.some(d=>d[0]<R[2]&&d[2]>R[0]&&d[1]<R[3]&&d[3]>R[1]))return;dolu.push(R);ht+=`<div class="et${i===h_?' g':i===s.durak?' b':''}" style="left:${L}px;top:${c}px">${ad}</div>`};
  STOPS.forEach((p,i)=>{const a=X(p.lon),c=Y(my(p.lat)),g=i<=s.durak;x.fillStyle='#20262b';x.fillRect(a-2,c-2,5,5);x.fillStyle=g?'#e2483a':i===h_?'#f2bd2e':'#fff';x.fillRect(a-1,c-1,3,3)});
  if(STOPS[h_])et(h_,1);et(s.durak,1);if(z>5)STOPS.forEach((_,i)=>i&&i!==h_&&i!==s.durak&&et(i));et_.innerHTML=ht;
  const a=X(k.lon),c=Y(my(k.lat)),f=Math.floor(performance.now()/400)%2;x.fillStyle='#20262b';x.fillRect(a-7,c-13-f,14,9);x.fillStyle='#fbf3e0';x.fillRect(a-6,c-12-f,9,4);x.fillStyle='#e2483a';x.fillRect(a-6,c-8-f,12,2);x.fillStyle='#8fd0e0';x.fillRect(a+3,c-11-f,2,3);x.fillStyle='#20262b';x.fillRect(a-4,c-6-f,3,3);x.fillRect(a+2,c-6-f,3,3)}
 const iste=()=>{if(!bek)bek=requestAnimationFrame(ciz)};const yak=(k,px=W/2,py=H/2)=>{const lx=cx+(px-W/2)/z,ly=cy-(py-H/2)/z;z=Math.max(1.1,Math.min(60,z*k));cx=lx-(px-W/2)/z;cy=ly+(py-H/2)/z;iste()};
 const pt=new Map();let boy=0,oy=0;cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);oy=0});cv.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY];if(pt.size===1){cx-=(n[0]-o[0])/P/z;cy+=(n[1]-o[1])/P/z;oy+=Math.abs(n[0]-o[0])+Math.abs(n[1]-o[1]);iste()}pt.set(e.pointerId,n);if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(boy)yak(d/boy);boy=d;oy=99}});const up=e=>{if(pt.delete(e.pointerId))boy=0;if(e.type==='pointerup'&&oy<6){const r=cv.getBoundingClientRect(),a=(e.clientX-r.left)/P,c=(e.clientY-r.top)/P;let b=-1,m=14;STOPS.forEach((p,i)=>{const d=Math.hypot(X(p.lon)-a,Y(my(p.lat))-c);if(d<m){m=d;b=i}});if(b>=0)sec(b)}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect();yak(e.deltaY<0?1.18:1/1.18,(e.clientX-r.left)/P,(e.clientY-r.top)/P)},{passive:false});
 return{ciz:iste,yak,git(S_,uzak=false){
  s=S_;const r=alan();
  if(r)konumla(r,uzak);else bekleyen=uzak;
  iste()
 }}}
