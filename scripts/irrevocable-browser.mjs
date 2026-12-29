// Oyunu gerçek tarayıcıda açar, rastgele oynar, hataları yakalar. Kullanım: node scripts/irrevocable-browser.mjs [saniye] [durak sırası]
import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import {chromium} from 'playwright';
async function checkRoadsideDisposal(page) {
  await page.evaluate(() => {
    const world = OY.W;
    const spawn = distance => {
      world.hayvanKoy('mesa', distance);
      const mesh = world.S.children.at(-1);
      let disposed = 0;
      mesh.geometry.addEventListener('dispose', () => disposed++);
      return { mesh, disposals: () => disposed };
    };
    const check = (animal, phase) => {
      if (animal.mesh.parent || animal.disposals() !== 1) {
        throw new Error(`Roadside animal must be detached and disposed exactly once on ${phase}`);
      }
    };
    const first = spawn(5);
    let materials = 0;
    const onDispose = () => materials++;
    first.mesh.material.addEventListener('dispose', onDispose);
    try {
      const next = spawn(-61);
      check(first, 'replacement');
      world.tik(0);
      check(next, 'passing');
      if (world.hayvanUzak() !== null) throw new Error('Passed animal still tracked');
      const last = spawn(5);
      world.kur({ b0: 'mesa' });
      check(last, 'world reset');
      if (world.hayvanUzak() !== null) throw new Error('Animal carried into the next drive');
      if (materials) throw new Error('Shared animal material was disposed');
    } finally {
      first.mesh.material.removeEventListener('dispose', onDispose);
    }
  });
}
const kok=fileURLToPath(new URL('../public/games/irrevocable/',import.meta.url)),OUT=process.env.OUT||'/tmp/irrevocable',TIP={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp'};const sn=+(process.argv[2]||120),bas=+(process.argv[3]||4);
const sv=http.createServer((q,r)=>{const f=path.join(kok,decodeURI(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));if(!f.startsWith(kok)||!fs.existsSync(f))return r.writeHead(404).end();r.writeHead(200,{'content-type':TIP[f.split('.').pop()]||'text/plain'});fs.createReadStream(f).pipe(r)}).listen(0);const url=`http://localhost:${sv.address().port}/`;
const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let top=0;
for(const [ad,w,h,m]of[['masaüstü',1280,720,false],['telefon',390,844,true]]){const c=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m}),p=await c.newPage(),H=[];p.on('pageerror',e=>H.push(e.message));p.on('requestfailed',r=>H.push('inmedi '+r.url()));await p.addInitScript('globalThis.TEST=1');await p.goto(url);await p.waitForFunction('globalThis.OY',null,{timeout:90000});
 await checkRoadsideDisposal(p);
 await p.evaluate(d=>{const s=OY.S.newGame({ad:'Tarık',mod:'gercek',seed:7,gecmis:'medya',bavul:['laptop']});s.durak=1;OY.S.vanAl(s,'marti');OY.S.kopekAl(s,1,'Fındık');Object.assign(s,{durak:d,gun:20+d*4,yakit:80,su:90,yemek:20,para:9000});OY.devam(s)},bas);await p.waitForTimeout(3500);await p.screenshot({path:path.join(OUT,`ekran-${ad}.png`)});
 await p.evaluate(()=>{const R=a=>a[Math.floor(Math.random()*a.length)];let son='',ayni=0;globalThis.H=[];setInterval(()=>{const s=OY.s,o=OY.odak;const k=[OY.mod,o,s.gun,s.slot,s.durak,Math.round(s.km),document.getElementById('kat').textContent.length,OY.W.D.x|0].join();if(k===son){if(++ayni===90)H.push('TAKILDI '+k)}else ayni=0;son=k;
  if(OY.mod==='surus'&&OY.sr&&!o){const r=OY.sr;if(r.bekle||r.molaOk&&!r.molaBit)return;if(r.mola&&Math.random()<.4)return document.getElementById('molab').click();if(r.hy===1&&Math.random()<.4)document.querySelector('[data-t=fren]')?.click();else if(r.hy!==1&&r.hy!==2&&!r.bit&&OY.W.D.x<r.M-90&&Math.random()<.5)OY.W.D.x=Math.min(r.M-75,OY.W.D.x+60);return}
  if(o){const l=[...document.querySelectorAll('#kat button:not(:disabled)')].filter(b=>!['cik','kar','yuk'].includes(b.dataset.i));if((o==='panel'||o==='kitaplik')&&Math.random()<.35)return OY.kapat();if(l.length)R(l).click();return}if(OY.mod!=='kamp')return;const z=Math.random();if(z<.3)OY.eylemAc(R(['karavan','kasaba','gece']));else if(z<.4)OY.uygulama(R(['dukkan','karavan','mesaj','defter','ben']));else if(s.slot===3||s.din<25){OY.eylemAc('karavan');document.querySelector('[data-i="e:uyu"]:not(:disabled),[data-i="e:dinlen"]:not(:disabled)')?.click()}else{if(s.yakit<60&&!s.km&&s.para>50){OY.eylemAc('kasaba');document.querySelector('[data-i="e:yakit"]:not(:disabled)')?.click();OY.kapat()}document.querySelector('[data-a=yola]')?.click()}},130)});
 await p.waitForTimeout(sn*1000);const q=await p.evaluate(()=>({durak:OY.s.durak,gun:OY.s.gun,hata:H,tasma:document.documentElement.scrollWidth>innerWidth}));const hepsi=[...H,...q.hata];console.log(ad,q.durak,'. durak',q.gun,'. gün',hepsi.length?'HATA '+hepsi.slice(0,4).join(' | '):'hatasız',q.tasma?'YATAY TAŞMA':'');top+=hepsi.length+(q.tasma?1:0);
 // simge yapıların toplu çekimi
 if(!m&&process.argv[4]==='anit'){fs.mkdirSync(path.join(OUT,'anit'),{recursive:true});const ids=await p.evaluate(()=>OY.D.STOPS.map(s=>s.id));await p.reload();await p.waitForFunction('globalThis.OY');for(let i=1;i<ids.length;i++){await p.evaluate(i=>{const s=OY.S.newGame({ad:'T',mod:'gercek',seed:7,gecmis:'medya',bavul:[]});s.durak=1;OY.S.vanAl(s,'marti');s.durak=i;s.gun=20;s.slot=1;OY.devam(s)},i);await p.waitForTimeout(2600);await p.screenshot({path:path.join(OUT,'anit',`${String(i).padStart(2,'0')}-${ids[i]}.png`)})}}
 await c.close()}await b.close();sv.close();process.exit(top?1:0);
