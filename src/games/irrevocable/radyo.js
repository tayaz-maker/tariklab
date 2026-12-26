// Radyo: oyundaki tek ses. Çalgılar, parçalar ve düzenlemeler koddan üretilir; dosya yok, alıntı ezgi yok.
import {KANAL} from './kanal.js';
const SR=32000,TAU=Math.PI*2;
const zar=t=>()=>{t=t+0x6D2B79F5|0;let r=Math.imul(t^t>>>15,1|t);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296};
const hz=n=>440*2**((n-69)/12);
// ---------- çalgılar ----------
const ayarla=(a,h=.17)=>{const m=Math.min(a.length,SR*.3|0);let e=0,p=0;for(let i=0;i<m;i++)e+=a[i]*a[i];for(let i=0;i<a.length;i++)p=Math.max(p,Math.abs(a[i]));const k=Math.min(h/Math.sqrt(e/m+1e-9),.95/(p+1e-9));const s=Math.min(a.length,SR*.03|0);for(let i=0;i<a.length;i++)a[i]*=k;for(let i=0;i<s;i++)a[a.length-1-i]*=i/s;return a};
// tel: Karplus-Strong. t60 sönme, par parlaklık, yer mızrabın telde yeri
const tel=(f,sn,t60,par,yer=.18,seed=7)=>{const r=zar(seed+(f|0)),a=new Float32Array(SR*sn|0),L=SR/f-.5,N=Math.floor(L-.3),fr=L-N,c=(1-fr)/(1+fr),b=new Float32Array(N);let l=0;for(let i=0;i<N;i++){l+=(r()*2-1-l)*(.12+par*.88);b[i]=l}const d=Math.max(1,yer*N|0),b2=b.map((v,i)=>v-.85*b[(i+N-d)%N]);b.set(b2);const ro=10**(-3/(f*t60));let i=0,o=0,xa=0,ya=0;for(let k=0;k<a.length;k++){const x=b[i];const y=ro*(x*(.5+par*.12)+o*(.5-par*.12));o=x;const z=c*y+xa-c*ya;xa=y;ya=z;b[i]=z;a[k]=x;if(++i===N)i=0}return a};
const masa=h=>{const t=new Float32Array(2049);for(let i=0;i<2049;i++){let s=0;h.forEach((g,k)=>s+=g*Math.sin(TAU*(k+1)*i/2048));t[i]=s}return t};
const dalga=(T,f,sn,zarf,{ak=[0],vib=0,vh=5.2,T2,kar}={})=>{const a=new Float32Array(SR*sn|0);for(const q of ak){let p=q*.013%1*2048+Math.abs(q)*37;const w=f*2**(q/1200)*2048/SR;for(let i=0;i<a.length;i++){const t=i/SR;p+=w*(1+vib*Math.min(1,Math.max(0,t-.25)*3)*Math.sin(TAU*vh*t));while(p>=2048)p-=2048;const j=p|0,u=p-j;let v=T[j]+(T[j+1]-T[j])*u;if(T2){const m=kar(t);v=v*m+(T2[j]+(T2[j+1]-T2[j])*u)*(1-m)}a[i]+=v*zarf(t)}}return a};
const testere=(n,p=1)=>Array.from({length:n},(_,k)=>1/(k+1)**p),HR=f=>Math.max(3,Math.min(24,SR*.42/f|0));
const doyur=(a,k,lp=.35)=>{let l=0,m=0;for(let i=0;i<a.length;i++){const v=Math.tanh(a[i]*k);l+=(v-l)*lp;m+=(l-m)*lp;a[i]=m}return a};
const topla=(...l)=>{const a=l[0][0].slice();l[0][1]!==1&&a.forEach((v,i)=>a[i]=v*l[0][1]);for(const[b,g,d=0]of l.slice(1))for(let i=0;i<b.length&&i+d<a.length;i++)a[i+d]+=b[i]*g;return a};
export const CALGI={
 gitar:f=>tel(f,2.6,2.8,.62,.16),nylon:f=>tel(f,2,1.7,.26,.3),
 baglama:f=>topla([tel(f,1.5,1.05,.85,.09),1],[tel(f*1.0025,1.5,1,.8,.1,31),.8,70],[tel(f*2.001,1.2,.7,.9,.12,57),.35,140]),
 fuzz:f=>doyur(topla([tel(f,2.8,5,.5,.2),1],[tel(f*1.003,2.8,5,.5,.23,91),.7]),7,.32),
 bas:f=>topla([tel(f,1.8,1.6,.16,.25),1],[dalga(masa([1,.55,.28,.1]),f,1.8,t=>Math.min(1,t*200)*Math.exp(-t*2.2)),.5]),
 fbas:f=>doyur(tel(f,1.7,2.4,.35,.2),5,.12),
 sbas:f=>dalga(masa(testere(HR(f))),f,1.2,t=>Math.min(1,t*300)*Math.exp(-t*2),{ak:[-5,5],T2:masa(testere(3,1.4)),kar:t=>Math.exp(-t*9)}),
 rhodes:f=>{const a=new Float32Array(SR*2.6|0);for(let i=0;i<a.length;i++){const t=i/SR,w=TAU*f*t;a[i]=Math.min(1,t*400)*Math.exp(-t*1.5)*(Math.sin(w+1.15*Math.exp(-t*3.2)*Math.sin(w))+.1*Math.exp(-t*14)*Math.sin(w*7.01))}return a},
 org:f=>dalga(masa([1,.7,.35,.18,0,.1,0,.08]),f,4.2,t=>Math.min(1,t*90)*(1+.12*Math.sin(TAU*5.6*t)),{vib:.003,vh:5.6}),
 pad:f=>dalga(masa(testere(Math.min(9,HR(f)),1.5)),f,7,t=>Math.min(1,t/1.3)*Math.min(1,(7-t)/2.4),{ak:[-7,7]}),
 lead:f=>dalga(masa(Array.from({length:HR(f)},(_,k)=>k%2?.12/(k+1):1/(k+1)**1.25)),f,2.6,t=>Math.min(1,t*70)*Math.exp(-t*.7),{ak:[-4,5],vib:.006}),
 arp:f=>dalga(masa(testere(HR(f),1.1)),f,.5,t=>Math.min(1,t*300)*Math.exp(-t*8),{T2:masa([1,.3,.1]),kar:t=>Math.exp(-t*14)}),
 flut:f=>{const a=dalga(masa([1,.22,.09,.03]),f,2.8,t=>Math.min(1,t*14)*(1-.12*Math.min(1,t)),{vib:.007,vh:4.8}),r=zar(5);let l=0,m=0;for(let i=0;i<a.length;i++){l+=(r()*2-1-l)*.3;m+=(l-m)*.08;a[i]+=(l-m)*.16*(Math.exp(-i/SR*18)+.22)}return a},
 trompet:f=>dalga(masa([1,.8,.55,.35,.2,.1].slice(0,HR(f))),f,2.4,t=>Math.min(1,t*22)*(1-.25*Math.min(1,t)),{vib:.006,vh:5,T2:masa([1,.4,.12]),kar:t=>.25+.5*Math.exp(-t*3)}),
 can:f=>{const a=new Float32Array(SR*3.4|0);for(let i=0;i<a.length;i++){const t=i/SR;a[i]=Math.min(1,t*500)*(Math.exp(-t*1.6)*Math.sin(TAU*f*t+.8*Math.exp(-t*3)*Math.sin(TAU*f*3.51*t))+.2*Math.exp(-t*3)*Math.sin(TAU*f*2.004*t))}return a},
};
const vur=(sn,fn,h=.2,seed=3)=>{const a=new Float32Array(SR*sn|0),r=zar(seed),N=()=>r()*2-1,S={l:0,m:0};for(let i=0;i<a.length;i++)a[i]=fn(i/SR,N,S);let p=0;for(const v of a)p=Math.max(p,Math.abs(v));for(let i=0;i<a.length;i++)a[i]*=h*4/p*Math.min(1,(a.length-i)/60);return a};
const tk=(f0,f1,k)=>t=>Math.sin(TAU*(f1*t+(f0-f1)*(1-Math.exp(-t*k))/k)),yg=(S,n,k)=>{S.l+=(n-S.l)*k;return n-S.l},bg=(S,n,a,b)=>{S.l+=(n-S.l)*a;S.m+=(S.l-S.m)*b;return S.l-S.m};
export const DAVUL={
 bum:()=>vur(.32,(t,N)=>tk(135,46,28)(t)*Math.exp(-t*11)+N()*.12*Math.exp(-t*180),.24),
 yumbum:()=>vur(.34,t=>tk(95,48,22)(t)*Math.exp(-t*10),.21),
 trampet:()=>vur(.24,(t,N,S)=>yg(S,N(),.35)*Math.exp(-t*19)+.6*Math.sin(TAU*188*t)*Math.exp(-t*26),.16),
 kapi:()=>vur(.42,(t,N,S)=>yg(S,N(),.25)*(t<.21?.85*Math.exp(-t*2.5):.85*Math.exp(-.52-(t-.21)*42))+.7*Math.sin(TAU*172*t)*Math.exp(-t*16),.16),
 kenar:()=>vur(.09,(t,N)=>(Math.sin(TAU*1720*t)+.6*Math.sin(TAU*910*t)+N()*.2)*Math.exp(-t*75),.1),
 firca:()=>vur(.26,(t,N,S)=>bg(S,N(),.6,.12)*Math.min(1,t*30)*Math.exp(-t*13),.09),
 zil:()=>vur(.07,(t,N,S)=>yg(S,yg({l:S.m},N(),.5),.7)*Math.exp(-t*75),.07),azil:()=>vur(.34,(t,N,S)=>yg(S,N(),.75)*Math.exp(-t*11),.07),
 marakas:()=>vur(.1,(t,N,S)=>yg(S,N(),.6)*Math.min(1,t*45)*Math.exp(-t*42),.06),
 alkis:()=>vur(.26,(t,N,S)=>bg(S,N(),.5,.1)*(t<.03?(t*100%1<.6?1:.2):Math.exp(-(t-.03)*20)),.13),
 cok:()=>vur(1.7,(t,N,S)=>yg(S,N(),.55)*Math.exp(-t*3.1),.09),
 davul:()=>vur(.5,(t,N,S)=>tk(120,66,20)(t)*Math.exp(-t*8)+bg(S,N(),.2,.05)*.7*Math.exp(-t*45),.24),
 dum:()=>vur(.28,(t,N)=>tk(150,92,30)(t)*Math.exp(-t*14)+N()*.07*Math.exp(-t*120),.19),
 tek:()=>vur(.11,(t,N,S)=>(yg(S,N(),.4)*.7+Math.sin(TAU*840*t)*.8)*Math.exp(-t*52),.12),
 konga:()=>vur(.26,(t,N)=>tk(250,214,40)(t)*Math.exp(-t*16)+N()*.12*Math.exp(-t*160),.14),kongat:()=>vur(.2,(t,N)=>tk(390,338,40)(t)*Math.exp(-t*21)+N()*.15*Math.exp(-t*160),.12),
 tahta:()=>vur(.07,t=>Math.sin(TAU*2380*t)*Math.exp(-t*85),.08),
};
// ---------- uyum bilgisi ----------
const NO={C:0,D:2,E:4,F:5,G:7,A:9,B:11},TIP={'':[0,4,7],m:[0,3,7],7:[0,4,7,10],m7:[0,3,7,10],M7:[0,4,7,11],9:[0,4,7,10,14],m9:[0,3,7,10,14],M9:[0,4,7,11,14],13:[0,4,10,14,21],m7b5:[0,3,6,10],5:[0,7],sus:[0,5,7],add9:[0,4,7,14],6:[0,4,7,9],m6:[0,3,7,9]};
export const akor=a=>{const m=a.match(/^([A-G])([#b]?)(.*)$/),k=(NO[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12)%12,t=TIP[m[3]];if(!t)throw Error('akor '+a);return{k,s:t.map(x=>(k+x)%12),a}};
const OLC={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],dor:[0,2,3,5,7,9,10],mix:[0,2,4,5,7,9,10],kurdi:[0,1,3,5,7,8,10],hicaz:[0,1,4,5,7,8,10],pent:[0,3,5,7,10],mpent:[0,2,4,7,9],blues:[0,3,5,6,7,10]};
const yakin=(pc,m)=>{m=Math.round(m);let e=1e9,b=m;for(let n=m-14;n<=m+14;n++)if(pc.includes((n%12+12)%12)&&Math.abs(n-m)<e){e=Math.abs(n-m);b=n}return b};
const adimla=(pc,n,d)=>{let k=Math.abs(d),y=Math.sign(d);while(k){n+=y;if(pc.includes((n%12+12)%12))k--}return n};
const seslen=(c,lo,kok)=>{const s=[...new Set(c.s)].filter(p=>kok||c.s.length<4||p!==c.k);return s.map(p=>lo+((p-lo)%12+12)%12).sort((a,b)=>a-b)};
// ezgi: iki kısa fikir kurar, tekrar eder, çeşitler ve bir karara bağlar
export function ezgi(r,ak,{ton,olcek,lo,hi,hucre,bar,sik=1}){const pc=OLC[olcek].map(x=>(x+ton)%12),ev=[],sec=l=>l[r()*l.length|0];
 const yap=()=>{const h=sec(hucre);let d=0,k=[];h.forEach((_,i)=>{k.push(d);const j=r();d+=(j<.42?1:j<.78?-1:j<.88?2:j<.96?-2:0);d=Math.max(-3,Math.min(4,d))});return{h,k}};
 const A=yap(),B=yap(),C=yap(),orta=(lo+hi)/2;let son=yakin(ak[0].s,orta);
 ak.forEach((c,b)=>{const i=b%8,q=[A,B,A,null,A,B,C,null][i],yay=[0,1,1,0,2,4,2,0][i];let cap=yakin(c.s,Math.max(lo+3,Math.min(hi-3,(son+orta)/2+yay*.8)));
  const H=q||{h:i===7?[0]:sec(hucre).slice(0,2),k:[0,i===7?0:-1]};
  H.h.forEach((st,j)=>{const g=st%8===0||j===H.h.length-1;let n=H.k[j]?adimla(pc,yakin(pc,cap),H.k[j]):cap;if(g)n=yakin(c.s,n);else if(!c.s.includes(n%12))for(const y of[1,-1])if(c.s.includes((n+y+12)%12)&&!pc.includes((n+y+12)%12)){n+=y;break}
   while(n>hi)n-=12;while(n<lo)n+=12;if(i===7&&j===H.h.length-1&&c.s.includes(ton))n=yakin([ton],n);if(!q||r()<sik)ev.push({t:b*bar+st,n,v:(g?.95:.75)+r()*.12});son=n})});
 ev.forEach((e,i)=>{const s=ev[i+1]?.t??ak.length*bar;e.d=Math.min(s-e.t,bar*.9);const c=ak[Math.floor(e.t/bar)].s,p=x=>(x%12+12)%12;if(e.d>=3&&!c.includes(p(e.n))){if(c.includes(p(e.n-1)))e.n--;else if(c.includes(p(e.n+1)))e.n++}});return ev}
// ---------- düzenlemeler ----------
export function besteler(k,p){const r=zar(p.tohum*7919+13),bar=p.bar||16,sn=60/p.bpm/4,E=[],A=p.A.split(' ').map(akor),B=(p.B||p.A).split(' ').map(akor),ton=akor(p.ton).k,sal=p.sal||0,sb=p.sb||1;
 const z=t=>{const b=Math.floor(t),m=sb===1?b%2===1:b%4===2;return(t+(m?sal*sb:0))*sn};
 const ek=(t,c,n,v=1,d=0,o=0)=>E.push([Math.max(0,z(t)+o+(r()-.5)*.008),c,n,v*(.92+r()*.16),d*sn]);
 let T=0,no=0;const uz=(l,n)=>Array.from({length:n},(_,i)=>l[i%l.length]);const temel={ton,olcek:p.olcek,bar};
 const bolum=(l,o)=>{l.forEach((c,b)=>GR[k](ek,T+b*bar,c,l[(b+1)%l.length],b,o,r,p,bar));if(o.ez)ezgi(zar(p.tohum*31+(o.ezs??1)),l,{...temel,...o.ez}).forEach(e=>{const c=o.cal||'rhodes';ek(T+e.t,c,e.n,e.v*(o.gv||1),e.d*1.02);if(o.cift)ek(T+e.t,o.cift,e.n+(o.cifto??12),e.v*.5,e.d)});T+=l.length*bar;no++};
 PL[k]({bolum,uz,A,B,p,r,ek,son:()=>T,bar});E.sort((a,b)=>a[0]-b[0]);return{E,uzun:z(T)+1.2}}
const bv=(c,lo)=>lo+((c.k-lo)%12+12)%12;
const GR={
 gece(ek,t,c,s,b,o,r){const v=seslen(c,52);if(o.ak!==0){const des=[[0,10],[0,6],[3,10],[0,7,14]][(b+(o.des||0))%4];des.forEach((q,i)=>v.forEach((n,j)=>ek(t+q,'rhodes',n,i?.34:.42,7,j*.012)))}
  if(o.bas!==0){const n=bv(c,33);ek(t,'bas',n,.95,6);ek(t+(b%2?10:8),'bas',b%2?n+7>45?n-5:n+7:n,.7,3);ek(t+14,'bas',yakin([s.k],n)+(r()<.5?1:-1),.55,2)}
  if(o.dv){ek(t,'bum',0,.8);if(b%2)ek(t+7,'bum',0,.5);ek(t+10,'bum',0,.62);ek(t+4,o.dv>1?'trampet':'kenar',0,.62);ek(t+12,o.dv>1?'trampet':'kenar',0,.66);for(let i=0;i<16;i+=2)ek(t+i,'zil',0,i%4?.5:.3);if(r()<.4)ek(t+15,'zil',0,.25);if(o.dv>1)ek(t+6,'firca',0,.3);if(b%8===7)ek(t+14,'trampet',0,.3)}},
 yol(ek,t,c,s,b,o,r,p){const v=seslen(c,p.lo||48,1),k=bv(c,40);
  if(o.git!==0){if(p.tip==='shf'){for(let i=0;i<16;i+=4){const u=(i===8||i===12)?9:7;ek(t+i,'gitar',k,.7,2);ek(t+i,'gitar',k+u,.6,2);ek(t+i+2,'gitar',k,.45,1.6);ek(t+i+2,'gitar',k+u,.4,1.6)}}
   else{const d=[k,v[1],v[2]??v[0]+12,v[1],k+7,v[1]+0,v[2]??v[0]+12,v[1]];d.forEach((n,i)=>ek(t+i*2,'gitar',n,i%4===0?.75:.5,5));if(o.vur)[0,6,10,12].forEach((q,i)=>v.concat(v[0]+12).forEach((n,j)=>ek(t+q,'gitar',n,.3,3,j*.011)))}}
  if(o.bas!==0){const n=bv(c,28);if(p.tip==='shf')[0,4,7,9].forEach((u,i)=>ek(t+i*4,'bas',n+[0,4,7,9][(b%2?3-i:i)],.85,3.6));else{ek(t,'bas',n,.95,5);ek(t+6,'bas',n,.6,2);ek(t+8,'bas',n+7,.75,4);ek(t+14,'bas',yakin([s.k],n+2)-1,.5,1.8)}}
  if(o.org)v.forEach(n=>ek(t,'org',n+12,.13,15));
  if(o.dv){ek(t,'bum',0,.95);ek(t+8,'bum',0,.8);if(b%2)ek(t+10,'bum',0,.55);ek(t+4,'trampet',0,.8);ek(t+12,'trampet',0,.85);for(let i=0;i<16;i+=2)ek(t+i,'zil',0,i%4?.35:.6);if(b%8===7){[12,13,14,15].forEach((q,i)=>ek(t+q,'trampet',0,.35+i*.12))}if(b%8===0&&o.zil)ek(t,'cok',0,.6)}},
 latin(ek,t,c,s,b,o,r,p){const v=seslen(c,52,c.s.length<4);
  if(p.tip==='bossa'){(b%2?[0,6,10,14]:[0,3,6,10,13]).forEach((q,i)=>v.forEach((n,j)=>ek(t+q,'nylon',n,i%2?.36:.46,2.6,j*.006)));const n=bv(c,33);ek(t,'bas',n,.9,5);ek(t+6,'bas',n+7>47?n-5:n+7,.6,2);ek(t+8,'bas',n+7>47?n-5:n+7,.8,5);ek(t+14,'bas',yakin([s.k],n),.55,2);if(o.dv){for(let i=0;i<16;i+=2)ek(t+i,'marakas',0,i%4?.8:.5);(b%2?[4,8]:[0,6,12]).forEach(q=>ek(t+q,'kenar',0,.5));ek(t,'yumbum',0,.6);ek(t+8,'yumbum',0,.55)}}
  else if(p.tip==='kumbiya'){[2,6,10,14].forEach(q=>v.forEach((n,j)=>ek(t+q,'nylon',n,.45,1.4,j*.005)));const n=bv(c,33);ek(t,'bas',n,.95,3.5);ek(t+8,'bas',n+7>47?n-5:n+7,.75,2.4);ek(t+12,'bas',n+7>47?n-5:n+7,.8,2.4);if(o.dv){[0,8].forEach(q=>{ek(t+q,'marakas',0,.8);ek(t+q+4,'marakas',0,.9);ek(t+q+6,'marakas',0,.6)});[2,6,10,14].forEach(q=>ek(t+q,'kongat',0,.6));[7,15].forEach(q=>ek(t+q,'konga',0,.75));ek(t,'yumbum',0,.75);ek(t+8,'yumbum',0,.7);if(b%2)ek(t+12,'tahta',0,.5)}}
  else{const w=[c.k,...c.s.slice(1)].map(x=>50+((x-50)%12+12)%12).sort((a,b)=>a-b);[0,2,4,6,8,10,12,14].forEach((q,i)=>ek(t+q,'nylon',i?w[[0,1,2,1,2,1,2,1][i]%w.length]+(i===4?12:0):bv(c,40),i?.5:.7,4));const n=bv(c,33);ek(t,'bas',n,.9,6);ek(t+8,'bas',n+7>47?n-5:n+7,.7,3);ek(t+12,'bas',n,.6,3);if(o.dv){for(let i=0;i<16;i+=2)ek(t+i,'marakas',0,i%8===2||i%4===0?.7:.4);[0,3,6].forEach(q=>ek(t+q,'tahta',0,.35));ek(t+6,'konga',0,.5);ek(t+14,'konga',0,.6);ek(t+12,'kongat',0,.5)}}},
 anadolu(ek,t,c,s,b,o,r,p,bar){const n=bv(c,33),k9=bar===18,v=seslen(c,55,1);
  if(o.bas!==0)(k9?[0,4,8,12,16]:p.tip==='halay'?[0,3,6,8,11,14]:[0,6,8,14]).forEach((q,i,l)=>ek(t+q,'fbas',i===l.length-1?yakin([s.k],n)+(r()<.5?0:0):(i%3===2?n+7>45?n-5:n+7:n),i?.6:.8,(l[i+1]??bar)-q-.6));
  if(o.org)(k9?[2,6,10,14]:[4,12]).forEach(q=>v.forEach(m=>ek(t+q,'org',m,.17,1.7)));
  if(o.tar)for(let i=0;i<bar;i+=2)ek(t+i,'baglama',i%4?v[0]:v[0]-12+(i%8?7:0),i%4?.26:.38,1.8);
  if(o.dv){if(k9){[0,8].forEach(q=>ek(t+q,'davul',0,.85));[4,12,16].forEach((q,i)=>ek(t+q,'dum',0,.5+i*.05));[2,6,10,14,17].forEach(q=>ek(t+q,'tek',0,.65));if(o.dv>1){[4,12].forEach(q=>ek(t+q,'trampet',0,.5))}}
   else{ek(t,'davul',0,.9);ek(t+(p.tip==='halay'?6:10),'davul',0,.65);[4,12].forEach(q=>ek(t+q,o.dv>1?'trampet':'dum',0,.7));[2,3,6,8,11,14].forEach((q,i)=>ek(t+q,'tek',0,i%2?.35:.6));for(let i=0;i<16;i+=4)ek(t+i+2,'zil',0,.6)}if(b%8===7)[bar-4,bar-3,bar-2,bar-1].forEach((q,i)=>ek(t+q,'davul',0,.4+i*.12));if(b%8===0&&o.zil)ek(t,'cok',0,.5)}},
 neon(ek,t,c,s,b,o,r){const v=seslen(c,55,1),n=bv(c,29);if(o.pad!==0)v.forEach(m=>ek(t,'pad',m,.3,16.5));
  if(o.bas)for(let i=0;i<16;i+=2)ek(t+i,'sbas',n+(i%8===6?12:0),i%4?.62:.8,1.7);
  if(o.arp){const w=[...v,v[0]+12,v[1]+12];for(let i=0;i<16;i++)ek(t+i,'arp',w[[0,1,2,3,4,3,2,1][(i+(b%2?4:0))%8]%w.length],i%4?.26:.38,1.4)}
  if(o.dv){for(let i=0;i<16;i+=4)ek(t+i,'bum',0,.95);if(o.dv>1){[4,12].forEach(q=>ek(t+q,'kapi',0,.85))}for(let i=2;i<16;i+=4)ek(t+i,'azil',0,.45);if(o.dv>1)for(let i=0;i<16;i++)ek(t+i,'zil',0,i%2?.22:.38);if(b%8===7)[10,11,13,14,15].forEach((q,i)=>ek(t+q,'davul',0,.4+i*.1));if(b%8===0&&o.zil)ek(t,'cok',0,.7)}},
 kuzey(ek,t,c,s,b,o,r){const v=seslen(c,50,1);v.forEach((m,j)=>ek(t+j*.7,'pad',m,.42,20));ek(t,'pad',bv(c,38),.5,20);if(o.can){const w=seslen(c,72,1);const q=[0,3,5,6,10,11,14].filter(()=>r()<.5);q.forEach(i=>ek(t+i,'can',w[r()*w.length|0]+(r()<.2?12:0),.2+r()*.14,8))}if(o.git)[0,4,6,10].forEach((q,i)=>ek(t+q,'nylon',[bv(c,45),v[1],v[2]??v[0]+12,v[1]][i],.34,8));if(o.bum)ek(t,'yumbum',0,.3)},
};
const HC={gece:[[2,4,7,10],[0,3,6],[4,6,8,11,12],[2,3,6,10,14],[6,8,10]],yol:[[0,2,4,6,8],[2,4,6,10,12],[0,4,6,8,12],[4,6,8,10,12,14]],latin:[[0,3,6,8,10],[2,4,6,8,12],[0,2,3,6,10],[4,6,7,10,12]],anadolu:[[0,2,4,6,8,10,12],[0,3,4,6,8,12],[0,2,3,4,8,10,11,12],[0,4,6,8,10,14]],ana9:[[0,2,4,6,8,10,12,14],[0,4,6,8,12,14,16],[0,2,4,8,10,12]],neon:[[0,3,6,8],[0,6,8,11,14],[0,4,8,10,12],[0,3,6,10,12]],kuzey:[[0,6,12],[4,8],[0,10]]};
const PL={
 gece({bolum,uz,A,B,p}){const e={lo:67,hi:84,hucre:HC.gece,sik:.92},c=p.solo||'rhodes';bolum(uz(A,4),{dv:0,bas:0});bolum(uz(A,8),{dv:1,ez:e,cal:c,gv:.72});bolum(uz(B,8),{dv:2,ez:e,ezs:2,cal:c==='rhodes'?'trompet':'rhodes',gv:.6,des:1});bolum(uz(A,8),{dv:2,ez:{...e,lo:62,hi:79},ezs:1,cal:c,gv:.72,des:2});bolum(uz(A,4),{dv:1});bolum(uz(A,2),{dv:0})},
 yol({bolum,uz,A,B,p}){const n=p.tip==='shf'?12:8,e={lo:60,hi:79,hucre:HC.yol,olcek:p.sol||p.olcek},c=p.solo||'gitar';bolum(uz(A,4),{dv:0,bas:0});bolum(uz(A,n),{dv:1,ez:e,cal:c,gv:.62,zil:1});bolum(uz(B,8),{dv:1,org:1,vur:1,ez:{...e,lo:64,hi:83},ezs:2,cal:c==='fuzz'?'gitar':'fuzz',gv:.4});bolum(uz(A,n),{dv:1,org:1,ez:e,ezs:3,cal:c,gv:.6,zil:1,vur:1});bolum(uz(A,4),{dv:0})},
 latin({bolum,uz,A,B,p}){const e={lo:64,hi:81,hucre:HC.latin},c=p.solo||'flut';bolum(uz(A,4),{dv:0});bolum(uz(A,8),{dv:1,ez:e,cal:c,gv:.6});bolum(uz(B,8),{dv:1,ez:e,ezs:2,cal:c==='flut'?'nylon':'flut',gv:.7,cift:c==='flut'?'nylon':0,cifto:-12});bolum(uz(A,8),{dv:1,ez:e,cal:c,gv:.62});bolum(uz(A,4),{dv:1})},
 anadolu({bolum,uz,A,B,p}){const e={lo:62,hi:79,hucre:p.bar===18?HC.ana9:HC.anadolu};bolum(uz(A,4),{dv:0,bas:0,tar:1});bolum(uz(A,8),{dv:1,ez:e,cal:'baglama',gv:.75,zil:1});bolum(uz(B,8),{dv:2,org:1,ez:e,ezs:2,cal:'fuzz',gv:.42,zil:1});bolum(uz(A,8),{dv:2,org:1,ez:e,cal:'baglama',cift:'fuzz',cifto:0,gv:.7});bolum(uz(B,4),{dv:2,org:1,ez:{...e,hi:84},ezs:4,cal:'baglama',gv:.7});bolum(uz(A,2),{dv:0,tar:1})},
 neon({bolum,uz,A,B}){const e={lo:67,hi:84,hucre:HC.neon};bolum(uz(A,4),{arp:1});bolum(uz(A,4),{arp:1,bas:1,dv:1});bolum(uz(A,8),{bas:1,dv:2,ez:e,cal:'lead',gv:.5,zil:1});bolum(uz(B,8),{bas:1,dv:2,arp:1,ez:e,ezs:2,cal:'lead',gv:.46,zil:1});bolum(uz(A,8),{bas:1,dv:2,arp:1,ez:e,cal:'lead',cift:'can',gv:.5,zil:1});bolum(uz(A,4),{arp:1})},
 kuzey({bolum,uz,A,B,p}){const e={lo:67,hi:84,hucre:HC.kuzey,sik:.8},c=p.solo||'can';bolum(uz(A,2),{});bolum(uz(A,8),{can:1,git:p.git});bolum(uz(B,8),{git:1,bum:1,ez:e,cal:c,gv:.4});bolum(uz(A,4),{can:1})},
};
// çalgı başına: ses, yer, yankı, gecikme
const KAR={rhodes:[.95,-.12,.2,.1],bas:[.5,0,0,0],trompet:[.6,.25,.32,.2],gitar:[.85,.28,.13,0],fuzz:[.62,-.3,.2,.16],org:[1.1,-.25,.2,0],nylon:[1.05,.2,.18,0],flut:[.72,-.2,.36,.16],baglama:[1.05,.16,.2,.1],fbas:[.4,0,.03,0],pad:[.4,0,.35,0],sbas:[.3,0,0,0],arp:[.75,-.3,.24,.3],lead:[.62,.1,.32,.3],can:[.95,.25,.5,.35],bum:[.42,0,.02,0],yumbum:[.4,0,.02,0],davul:[.46,0,.06,0],dum:[.6,-.1,.06,0],trampet:[.68,.05,.14,0],kapi:[.75,0,.12,0],zil:[1.7,.25,.05,0],azil:[1.4,.25,.08,0],marakas:[1.8,-.35,.05,0],tek:[.85,.2,.1,0],kenar:[1.1,.1,.16,0],firca:[1.2,.1,.1,0],cok:[1,0,.2,0],konga:[.8,-.15,.1,0],kongat:[.85,-.25,.1,0],tahta:[1,.3,.2,0]};
export function kurKanal(C,cikis){const K={},giris=C.createGain();giris.connect(cikis);
 const y=C.createConvolver(),L=C.sampleRate*1.35|0,b=C.createBuffer(2,L,C.sampleRate);for(let q=0;q<2;q++){const d=b.getChannelData(q),r=zar(q+4);let l=0;for(let i=0;i<L;i++){const t=i/L;l+=((r()*2-1)-l)*(.75-.6*t);d[i]=l*Math.exp(-t*6.2)*Math.min(1,i/180)}}y.buffer=b;y.connect(giris);
 const g=C.createDelay(1.2),f=C.createGain(),lp=C.createBiquadFilter();f.gain.value=.36;lp.type='lowpass';lp.frequency.value=2600;g.connect(lp).connect(f).connect(g);lp.connect(giris);
 const kol=a=>{if(K[a])return K[a];const[v,p,ya,ge]=KAR[a]||[.8,0,.08,0],n=C.createGain();n.gain.value=v;const s=C.createStereoPanner?C.createStereoPanner():null;if(s){s.pan.value=p;n.connect(s);s.connect(giris)}else n.connect(giris);for(const[h,o]of[[y,ya],[g,ge]])if(o){const q=C.createGain();q.gain.value=o;n.connect(q).connect(h)}return K[a]=n};
 return{giris,tempo:b=>{g.delayTime.value=Math.min(1.1,60/b*.75)},
 cal(e,t0,B){const[t,c,n,v,d]=e,dv=DAVUL[c],k=dv?c:c+(Math.round(n/3)*3),buf=B(k);if(!buf)return;const s=C.createBufferSource(),q=C.createGain(),z=t0+t;s.buffer=buf;s.connect(q).connect(kol(c));s.start(z);if(!dv)s.playbackRate.value=2**((n-Math.round(n/3)*3)/12);q.gain.setValueAtTime(v,z);if(!dv){const x=z+Math.max(.06,d);q.gain.setValueAtTime(v,x);q.gain.setTargetAtTime(0,x,c==='pad'?.5:.07);s.stop(x+(c==='pad'?2.5:.5))}}}}
// son kat: tizi biraz aç, sesi topla, patlamayı önle
export const sonKat=C=>{const r=C.createBiquadFilter();r.type='highshelf';r.frequency.value=2200;r.gain.value=4;const g=C.createGain();g.gain.value=1.5;const s=C.createDynamicsCompressor();s.threshold.value=-15;s.ratio.value=4;s.attack.value=.005;s.release.value=.16;const c=C.createWaveShaper(),q=new Float32Array(1025);for(let i=0;i<1025;i++){const x=(i/512-1)*1.6,a=Math.abs(x);q[i]=Math.sign(x)*(a<.62?a:.62+.34*Math.tanh((a-.62)/.34))}c.curve=q;const p=C.createGain();p.gain.value=1/1.6;r.connect(g).connect(s).connect(p).connect(c);const o=c.connect.bind(c);r.connect=o;return r};
export const gerek=E=>[...new Set(E.map(e=>DAVUL[e[1]]?e[1]:e[1]+Math.round(e[2]/3)*3))];
export const uret=k=>{if(DAVUL[k])return DAVUL[k]();const m=k.match(/^([a-z]+)(-?\d+)$/);return ayarla(CALGI[m[1]](hz(+m[2])))};
export {SR};
// ---------- alıcı ----------
export function yapRadyo({acik=true,no=0,ses=.8}={}){let C=null,ana,suz,kan=null,P=null,sira={},z=null,ortam='yol',dinle=()=>{};const TA={};const hedef={yol:[13000,1],kamp:[6500,.8],amhane:[15000,1.05]};
 const buf=k=>TA[k]||null,ekle=k=>{if(TA[k])return;const a=uret(k),b=C.createBuffer(1,a.length,SR);b.copyToChannel(a,0);TA[k]=b};
 const cizirti=()=>{const n=C.createBuffer(1,SR*.45,SR),d=n.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l+=((Math.random()*2-1)-l)*.5;d[i]=l*.16*Math.sin(Math.PI*i/d.length)*(.6+.4*Math.sin(i*.004+Math.sin(i*.0011)*4))}const s=C.createBufferSource();s.buffer=n;s.connect(ana);s.start()};
 const birak=()=>{if(kan){const k=kan;k.giris.gain.setTargetAtTime(0,C.currentTime,.06);setTimeout(()=>k.giris.disconnect(),500);kan=null}P=null};
 const hazirla=()=>{const ch=KANAL[no];if(!ch?.parca)return null;sira[no]=(sira[no]??(Math.random()*ch.parca.length|0));const p=ch.parca[sira[no]%ch.parca.length],{E,uzun}=besteler(ch.tur,p);return{p,E,uzun,i:0,t0:0,gerek:gerek(E).filter(k=>!TA[k]),ilk:new Set(gerek(E.filter(e=>e[0]<9))),ch}};
 const basla=()=>{birak();if(!C||!acik||!KANAL[no]?.parca){dinle();return}kan=kurKanal(C,ana);kan.giris.gain.value=KANAL[no].ses||1;P=hazirla();kan.tempo(P.p.bpm);dinle()};
 // sık çalışır: önce çalgıları birer birer hazırlar, sonra yarım saniye ilerisini dizer
 const nabiz=()=>{if(!C||!P||C.state!=='running')return;if(P.gerek.length){const s=performance.now(),b=P.t0?1:7;do{const k=P.gerek.shift();ekle(k)}while(P.gerek.length&&performance.now()-s<b);if(!P.t0&&P.gerek.some(k=>P.ilk.has(k))){setTimeout(nabiz,18);return}}
  const n=C.currentTime;if(!P.t0){P.t0=n+.12;P.ara=0;dinle()}if(n>P.t0+P.uzun){sira[no]++;const o=P;P=hazirla();P.bek=1;kan.tempo(P.p.bpm);P.onceki=o.p;dinle();return}
  while(P.i<P.E.length&&P.t0+P.E[P.i][0]<n+.55){const e=P.E[P.i++];if(P.t0+e[0]>n-.05)kan.cal(e,Math.max(P.t0,n-e[0]+.01),buf)}};
 const A={get acik(){return acik&&!!KANAL[no]?.parca},get no(){return no},get ses(){return ses},degis(f){dinle=f},
  bilgi:()=>P?{ad:P.p.ad,kim:P.p.kim,caliyor:!!P.t0,sure:P.t0?C.currentTime-P.t0:0,uzun:P.uzun}:null,
  ac(){if(C){if(C.state!=='running'&&!document.hidden)C.resume?.();return}try{C=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'})}catch{return}ana=C.createGain();ana.gain.value=ses*ses;suz=C.createBiquadFilter();suz.type='lowpass';suz.frequency.value=hedef[ortam][0];const h=C.createBiquadFilter();h.type='highpass';h.frequency.value=55;ana.connect(h).connect(suz);suz.connect(sonKat(C)).connect(C.destination);z=setInterval(nabiz,70);basla()},
  kanal(i){if(i===no&&P)return;no=(i+KANAL.length)%KANAL.length;if(C){if(acik)cizirti();basla()}else dinle()},
  atla(){if(!P)return;sira[no]++;basla()},
  ackapa(b){acik=b;if(C)basla();else dinle()},
  sesAyar(v){ses=Math.max(0,Math.min(1,v));if(C)ana.gain.setTargetAtTime(ses*ses*hedef[ortam][1],C.currentTime,.05)},
  yer(o){if(o===ortam)return;ortam=o;if(C){suz.frequency.setTargetAtTime(hedef[o][0],C.currentTime,.3);ana.gain.setTargetAtTime(ses*ses*hedef[o][1],C.currentTime,.3)}},
  uyu(b){if(C)b?C.suspend():C.resume()},get C(){return C}};return A}
