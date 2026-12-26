import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {chromium} from 'playwright';
import {createStaticGameServer} from './static-game-server.mjs';
import {loadGame} from './racon-harness.mjs';
import {PHONE,walker} from './racon-nav.mjs';
const source=process.argv.includes('--source');
const out=`${process.env.RUNNER_TEMP||'/workspace'}/screenshots/racon-quality/${source?'source':'build'}`;
mkdirSync(out,{recursive:true});
const server=createStaticGameServer(source?'public':'.output/public');
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--no-sandbox']});
const results=[],errors=[];
const h=loadGame();h.ev('blank("Kalite");enterPlay();S.stage="agabey";S.kasa=50000;cashNormalize(S);S.streets[0].yatirim=2;S.flags.avukatTutuldu=true;S.inbox.unshift({id:"quality-paper",kind:"chain",chainId:"hasan-kuzen",nodeId:"hk-1",week:S.week,title:"Hasanın kuzeni",body:"Aile meselesi. Kararın mahallede karşılık bulacak.",choices:[{id:"zarf",label:"Zarfı kuzenine ver"},{id:"bekle",label:"Bekle"}]});writeSave();');
const fixture=JSON.parse(h.localStorage.getItem('tariklab::racon:1'));
async function layout(page,label){
 const m=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,stage:document.querySelector('#stage').scrollWidth,available:document.querySelector('#stage').clientWidth,phone:document.querySelector('.tel-ic')?.scrollWidth||0,phoneRoom:document.querySelector('.tel-ic')?.clientWidth||0}));
 assert.ok(m.scroll<=m.width+1,`${label}: document ${JSON.stringify(m)}`);assert.ok(m.stage<=m.available+1,`${label}: stage ${JSON.stringify(m)}`);assert.ok(m.phone<=m.phoneRoom+1,`${label}: phone ${JSON.stringify(m)}`);results.push({label,...m});
}
// Every visible control must be the thing under the finger at its own place: nothing may lie on top of it.
async function reachable(page,label){
 const covered=await page.evaluate(async()=>{
  const out=[];
  for(const e of document.querySelectorAll('.top button,.nav button,#stage :is(button,a[href],summary,input),#telefon button')){
   const style=getComputedStyle(e);let r=e.getBoundingClientRect();
   if(!e.isConnected||r.width<2||r.height<2||style.visibility==='hidden'||e.closest('[hidden],[inert],.plan,.gizli-yazi'))continue;
   if(e.closest('#stage,.tel-ic')){e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});await new Promise(requestAnimationFrame);r=e.getBoundingClientRect();}
   if(e.closest('.nav')&&r.bottom>innerHeight)continue;
   const hits=[.25,.5,.75].filter(k=>{const top=document.elementFromPoint(r.left+r.width*k,r.top+r.height/2);return top&&(top===e||e.contains(top));}).length;
   if(hits<2){const top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);out.push(`${e.textContent.trim().slice(0,30)||e.getAttribute('aria-label')} < ${top?.tagName}.${top?.getAttribute('class')}`);}
  }
  return out;
 });
 assert.deepEqual(covered,[],`${label}: covered controls`);
}
/** No part of the header may stand on its neighbour. */
async function header(page,label){
 const crowded=await page.evaluate(()=>{const range=document.createRange();const parts=[...document.querySelectorAll('.top .ust-dugme,.top .brand,.top .meta>*,.top .side-toggle,#save-status,.top .btn')].map(e=>{if(e.matches('.brand,#save-status')){range.selectNodeContents(e);return [e,range.getBoundingClientRect()];}return [e,e.getBoundingClientRect()];}).filter(([,r])=>r.width>1&&r.height>1).sort((a,b)=>a[1].left-b[1].left);const out=[];for(let i=0;i+1<parts.length;i++){const [a,p]=parts[i],[b,q]=parts[i+1];if(!a.contains(b)&&!b.contains(a)&&p.right>q.left+1)out.push(`${a.textContent.trim()} / ${b.textContent.trim()}`);}return out;});
 assert.deepEqual(crowded,[],`${label}: header parts overlap`);
}
// A text may wrap between its words, never inside one: more lines than words means a column was squeezed.
async function unbroken(page,label){
 const broken=await page.evaluate(()=>{
  const range=document.createRange(),out=[];
  for(const e of document.querySelectorAll('#stage *,#telefon *')){
   if(e.closest('svg,.gizli-yazi,.plan'))continue;
   for(const n of e.childNodes)if(n.nodeType===3&&n.nodeValue.trim()){
    range.selectNodeContents(n);
    const lines=new Set([...range.getClientRects()].filter(r=>r.width>0).map(r=>Math.round(r.top))).size;
    if(lines>n.nodeValue.trim().split(/\s+/).length)out.push(`${n.nodeValue.trim().slice(0,30)}: ${lines} lines`);
   }
  }
  return out;
 });
 assert.deepEqual(broken,[],`${label}: squeezed text`);
}
try {
 for(const width of [320,360,390,430,1440]){
  const context=await browser.newContext({viewport:{width,height:width<500?844:960},isMobile:width<500,hasTouch:width<500});
  await context.addInitScript(f=>{if(!localStorage.getItem('quality-seeded')){localStorage.setItem('tariklab::racon:1',JSON.stringify(f));localStorage.setItem('tariklab::racon:active','1');localStorage.setItem('quality-seeded','1');}},fixture);
  const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));page.setDefaultTimeout(12000);
  await page.goto(origin+'/games/racon/index.html');await page.screenshot({path:`${out}/menu-${width}.png`});await page.locator('#menu-home [data-act="yardim-ac"]').click();await page.locator('[data-act="yardim-kapat"]').click();assert.equal(await page.locator('#yardim').isVisible(),false);await page.locator('#btn-devam').click();
  // Compact navigation exposes its remaining destinations through the existing toggle, and eight of them through the phone.
  const nav=walker(page);
  for(const id of ['olaylar','takvim','adamlar','harita','isler','pazar','emlak','hayat','emniyet','husumet','kasa','siralama','rehber','arac','kumar','vatandas']){
   await nav(id);await layout(page,`${width}:${id}`);if(width===390||width===1440)await reachable(page,`${width}:${id}`);
   if(['adamlar','harita','kasa'].includes(id))await page.screenshot({path:`${out}/${id}-${width}.png`});
   if(id==='kasa')assert.match(await page.locator('.cash-outlook').innerText(),/Yatırım geliri ₺1.200/);
  }
  if(width===390){
   await nav('olaylar');
   // On a phone the news line and the speech bubbles share one strip under the header: nobody talks over the news.
   const voices=await page.evaluate(()=>{document.querySelectorAll('.cl-pulse,.cl-band').forEach(e=>e.remove());const root=document.querySelector('.cl-root');const put=c=>{const e=document.createElement('div');e.className=c;root.append(e);return e;};const bubble=put('cl-bubble'),seen=()=>getComputedStyle(bubble).visibility;const alone=seen();const news=put('cl-pulse at-top-right');const withNews=seen();news.remove();const week=put('cl-band');const withWeek=seen();week.remove();bubble.remove();return [alone,withNews,withWeek];});
   assert.deepEqual(voices,['visible','hidden','hidden'],'one voice at a time');
  }
  if(width===390||width===1440){
   // The phone does business: a buy moves the till in the header too, the way back is one press, Escape puts it away.
   const till=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('tariklab::racon:1')).kasa),before=await till();
   await nav('pazar');await page.locator('#telefon [data-act="buy"]:not([disabled])').first().click();assert.ok(await till()<before);
   assert.equal(await page.evaluate(()=>document.querySelector('#stage').inert),width===390,'on a phone the page behind waits, on a monitor it does not');
   await page.locator('#telefon [data-act="tel-ana"]').click();assert.equal(await page.locator('.tel-uyg').count(),8);await page.screenshot({path:`${out}/phone-${width}.png`});
   await page.keyboard.press('Escape');assert.equal(await page.locator('#telefon').isVisible(),false);assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'telefon','focus returns to the button that opened it');
  }
  const purse=await page.evaluate(()=>JSON.parse(localStorage.getItem('tariklab::racon:1')).kasa);
  await nav('olaylar');await page.locator('[data-act="inbox"][data-id="quality-paper"]').click();
  const choice=page.locator('[data-act="chain-choice"][data-cid="zarf"]');assert.match(await choice.innerText(),/2.500/);
  const box=await choice.boundingBox();assert.ok(box.height>=44&&box.width>=44);
  await page.screenshot({path:`${out}/choice-${width}.png`});await choice.click();
  let saved=JSON.parse(await page.evaluate(()=>localStorage.getItem('tariklab::racon:1')));assert.equal(saved.kasa,purse-2500);assert.equal(saved.flags.chainFlags.kuzenZarf,1);
  await page.reload();await page.locator('#btn-devam').click();saved=JSON.parse(await page.evaluate(()=>localStorage.getItem('tariklab::racon:1')));assert.equal(saved.kasa,purse-2500);
  await context.close();
 }
 // The worst day on a small phone: empty till, both errands used, nobody free. Every button carries its reason.
 for(const width of [320,390]){
  const worst=structuredClone(fixture);h.localStorage.setItem('worst',JSON.stringify(worst));
  h.ev('S=parseSave(localStorage.getItem("worst"));S.kasa=0;cashNormalize(S);S.flags.personalDay=today();S.flags.personalUsed=2;S.flags.kahveHafta=S.week;S.flags.aramaHafta=S.week;S.jobs=[{id:"full",kind:"tahsilat",streetId:S.streetHome,prepLeft:0,assigned:S.men.map(function(m){return m.id;}),tags:[],phase:"idle",tickIndex:0}];S.men.forEach(function(m){m.durum="yarali";m.iyilesme=5;});writeSave();');
  const seed=h.localStorage.getItem('tariklab::racon:1');
  const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});
  await context.addInitScript(f=>{localStorage.setItem('tariklab::racon:1',f);localStorage.setItem('tariklab::racon:active','1');},seed);
  const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));page.setDefaultTimeout(12000);
  await page.goto(origin+'/games/racon/index.html');await page.locator('#btn-devam').click();const walk=walker(page);
  for(const id of ['olaylar','takvim','adamlar','harita','isler','pazar','emlak','hayat','emniyet','husumet','kasa','siralama','rehber','arac','kumar','vatandas']){
   await walk(id);
   await layout(page,`${width}:worst:${id}`);await unbroken(page,`${width}:worst:${id}`);
  }
  await context.close();
 }
 // The fullest header: a hundred weeks in, a file at 100 percent, six and eight figures in the till, and a running job.
 for(const kasa of [999999,87654321]){
  h.localStorage.setItem('rich',JSON.stringify(fixture));
  h.ev(`S=parseSave(localStorage.getItem("rich"));S.week=108;S.day=3;S.kasa=${kasa};S.cleanKasa=${kasa};S.dirtyKasa=0;cashNormalize(S);S.dosya=100;S.men.forEach(function(m){m.durum="hazir";m.lastWorkDay=0;});S.jobs=[{id:"go",kind:"tahsilat",streetId:S.streetHome,prepLeft:0,assigned:[S.men[0].id],tags:[],phase:"idle",tickIndex:0}];writeSave();`);
  const seed=h.localStorage.getItem('tariklab::racon:1');
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await context.addInitScript(f=>{localStorage.setItem('tariklab::racon:1',f);localStorage.setItem('tariklab::racon:active','1');},seed);
  const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));page.setDefaultTimeout(12000);
  await page.goto(origin+'/games/racon/index.html');await page.locator('#btn-devam').click();
  const widths=[320,360,375,384,390,412,430,480,540,600];
  for(const width of widths){await page.setViewportSize({width,height:844});await header(page,`${width}:rich`);}
  await page.setViewportSize({width:390,height:844});await page.locator('.navbtn[data-id="isler"]').click();await page.locator('[data-act="sahne"]').first().click();
  assert.equal(await page.locator('#btn-ilerlet').isDisabled(),true);
  for(const width of widths){await page.setViewportSize({width,height:844});await header(page,`${width}:running job`);}
  await context.close();
 }
 // Between phone and desktop: tablets and narrow windows. Nothing in the header may stand on its neighbour.
 {
  const context=await browser.newContext({viewport:{width:1180,height:800}});
  await context.addInitScript(f=>{localStorage.setItem('tariklab::racon:1',JSON.stringify(f));localStorage.setItem('tariklab::racon:active','1');},fixture);
  const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));page.setDefaultTimeout(12000);
  await page.goto(origin+'/games/racon/index.html');await page.locator('#btn-devam').click();
  for(const width of [600,768,900,901,960,1024,1100,1180,1280]){
   await page.setViewportSize({width,height:800});await layout(page,`${width}:tablet`);
   await header(page,`${width}:tablet`);
  }
  await page.setViewportSize({width:820,height:1180});await page.locator('.navbtn[data-id="adamlar"]').click();await layout(page,'820:adamlar');await page.screenshot({path:`${out}/adamlar-820.png`});
  await context.close();
 }
 assert.deepEqual(errors,[]);writeFileSync(`${out}/results.json`,JSON.stringify({results,errors},null,2));console.log(JSON.stringify({viewports:5,screenChecks:results.length,errors}));
}finally{await browser.close();await new Promise(r=>server.close(r));}
