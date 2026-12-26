// Ezgi–akor uyumu: uzun ya da vurgulu notalar akorla yarım ses çarpışıyor mu?
import {besteler,akor} from '../../src/games/irrevocable/radyo.js';import {KANAL} from '../../src/games/irrevocable/kanal.js';
const EZ=['trompet','flut','lead','baglama','fuzz'];for(const c of KANAL)if(c.parca)for(const p of c.parca){const {E}=besteler(c.tur,p);const s=60/p.bpm/4;let uz=0,car=0,atla=0,on=null,n=0,yuk=0;
 for(const e of E){if(!EZ.includes(e[1])||e[3]<.36)continue;n++;const es=E.filter(q=>q!==e&&['rhodes','org','nylon','gitar','pad','sbas','bas','fbas'].includes(q[1])&&q[1]!==e[1]&&q[0]<e[0]+.06&&q[0]+Math.max(q[4],.2)>e[0]+.05);if(e[4]>s*2.5){uz++;if(es.some(q=>{const d=((e[2]-q[2])%12+12)%12;return d===1&&q[1]!=='bas'}))car++}if(on!=null){const a=Math.abs(e[2]-on);if(a>7&&a!==12)atla++}on=e[2];yuk=Math.max(yuk,e[2])}
 console.log(p.ad.padEnd(22),'ezgi',n,'uzun',uz,'sürtünen',car,'büyük atlama',atla,'en tiz',yuk)}
