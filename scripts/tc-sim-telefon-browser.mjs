// A week lived on the telephone: every kind of business is done inside the device, on a wide screen and in the hand.
// node scripts/tc-sim-telefon-browser.mjs [public|.output/public] [folder for pictures]
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {chromium} from 'playwright';
import {createStaticGameServer} from './static-game-server.mjs';
import {createNewGame} from '../public/games/tc-sim/js/state.js';
import {buyDurable} from '../public/games/tc-sim/js/wealth.js';
import {navigateTc,openTcFolds} from './tc-sim-browser-navigation.mjs';
const out=resolve(process.argv[3]||'../../outputs/tc-telefon');mkdirSync(out,{recursive:true});
const server=createStaticGameServer(process.argv[2]||'public');await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--no-sandbox']});
const life=era=>{const s=createNewGame({seed:41,eraId:era,name:'Telefon QA'});s.events.active=null;s.events.queue=[];if(s.world.scenario)s.world.scenario.pendingEvent=null;s.finances.balance=300000;assert.ok(buyDurable(s,'bed').ok);s.weekly={used:0,selectedIds:[]};s.time.absoluteWeek=30;return s;};
try{for(const [era,kind] of [[undefined,'akilli'],['1999-04-18','tus'],['1980s','ev']])for(const [width,height] of [[1440,900],[1000,700],[390,632],[844,390]]){
 const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.setDefaultTimeout(10000);
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await context.addInitScript(state=>{if(localStorage.getItem('seeded'))return;localStorage.setItem('seeded','1');localStorage.setItem('tariklab::tc-sim:1',JSON.stringify(state));localStorage.setItem('tariklab::tc-sim:active','1');},life(era));
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('tariklab::tc-sim:1'))),wide=width>=1000;
 // Stories may answer an action, and one may follow another.
 const stories=async()=>{for(let i=0;i<12&&(await read()).events.active;i++){await page.locator('.event-choice:enabled').first().click();await page.waitForTimeout(60);}await page.locator('.event-backdrop').waitFor({state:'detached'});};
 // On wide screens every app stays inside the body of the device and only its own page scrolls.
 const inside=async label=>{const g=await page.evaluate(()=>{const b=document.querySelector('.tel-govde').getBoundingClientRect(),w=document.querySelector('.workspace').getBoundingClientRect();return {in:w.left>=b.left&&w.right<=b.right&&w.top>=b.top&&w.bottom<=b.bottom+1,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,wide:[...document.querySelectorAll('.tel-govde .workspace :is(button,input,select,.panel)')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&!e.closest('.sekmeler,.market-shelves')&&(r.right>w.right+1||r.left<w.left-1);}).length};});assert.ok(g.in&&g.overflow<=0&&!g.wide,`${kind}/${width}/${label} ${JSON.stringify(g)}`);};
 await page.goto(`${origin}/games/tc-sim/index.html`);await page.locator('#continue-game').click();
 assert.ok(await page.locator('.igne').count()<=1,'one sign in the room');assert.equal(await page.locator('.ev-notlar').count(),0);
 await navigateTc(page,'telefon');assert.equal(await page.locator(`.tel.t-${kind}`).count(),1);assert.equal(await page.locator('.tel-tus').isVisible(),wide);await inside('home');
 await page.screenshot({path:`${out}/${kind}-${width}.png`});
 // shop: the purchase is made and the reader stays where he was
 await navigateTc(page,'market');let before=await read();const coffee=page.locator('[data-wealth-value="coffee"]');await coffee.scrollIntoViewIfNeeded();
 const place=()=>page.evaluate(()=>{const r=document.querySelector('.tel-govde .tc-page-regions');return [r.scrollTop,document.scrollingElement.scrollTop];}),at=await place();
 await coffee.click();let after=await read();assert.ok(after.finances.balance<before.finances.balance);assert.deepEqual(await place(),at,'scroll kept');await inside('market');
 // sell what stands in the room
 await navigateTc(page,'esya');await page.locator('[data-wealth-action="sell-durable"][data-wealth-value="bed"]').click();before=after;after=await read();
 assert.equal(after.wealth.durables.length,0);assert.ok(after.finances.balance>before.finances.balance);await inside('esya');
 // bank: an account and its folds
 await navigateTc(page,'banks');await page.locator('form.bank-open button').click();assert.equal((await read()).finances.banking.accounts.length,1);await openTcFolds(page);assert.ok(await page.locator('[data-credit="small"]').isVisible());await inside('banks');
 // car, map, home, bets
 await navigateTc(page,'emlak');await page.locator('[data-wealth-action="vehicle-finance"][data-wealth-value="used"]').click();assert.equal((await read()).wealth.vehicle.tier,'used');await inside('emlak');
 await navigateTc(page,'city');await page.locator('[data-location-city="izmir"]').click();await page.locator('.region-map-label').last().click();await inside('city');
 await navigateTc(page,'home');await openTcFolds(page);await inside('home app');
 await navigateTc(page,'kumar');before=await read();await page.locator('[data-wealth-value="betting"]').click();after=await read();assert.equal(after.flags.gamblingWeeks,(before.flags.gamblingWeeks||0)+1);await inside('kumar');
 // a call from the speed dial opens the person inside the device; Escape routes and tabs stay out of the page behind
 await navigateTc(page,'telefon');await page.locator('.tel-hizli button').first().click();await page.locator('.person-detail.is-open').waitFor();
 const sheet=await page.evaluate(()=>{const s=document.querySelector('.person-detail.is-open').getBoundingClientRect(),b=document.querySelector('.tel-govde').getBoundingClientRect();return {left:s.left-b.left,right:b.right-s.right,h:s.height};});if(wide)assert.ok(sheet.left>=0&&sheet.right>=0&&sheet.h>200,JSON.stringify(sheet));
 const act=page.locator('.person-detail [data-social-action]:enabled').first();if(await act.count()){const used=(await read()).weekly.used;await act.click();const next=await read();assert.ok(next.weekly.used>used||next.events.active);await stories();}
 if(await page.locator('#kisi-kapat').isVisible())await page.locator('#kisi-kapat').click();
 if(wide){await page.locator('.tel-tus button').click();await page.locator('.workspace[data-screen="telefon"]').waitFor();await page.locator('.tel-tus button').click();await page.locator('.workspace[data-screen="dashboard"]').waitFor();}
 else {await page.locator('.geri').click();await page.locator('.workspace[data-screen="telefon"]').waitFor();}
 // the watch: from the corner of the room to its page, through its faces, a rest started from the wrist, the body map
 await navigateTc(page,'dashboard');const corner=await page.locator('.beden').boundingBox();assert.ok(corner.height>=44);assert.ok(corner.x>=0&&corner.y+corner.height<=height+1,JSON.stringify(corner));
 await page.locator('.beden').click();await page.locator('.workspace[data-screen="saat"]').waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
 await page.screenshot({path:`${out}/saat-${kind}-${width}.png`});
 if(kind==='akilli'){for(const face of ['nabiz','uyku','hareket','oksijen','halka']){await page.locator('button.saat-dugme').click();await page.locator(`.s-kadran.f-${face}`).waitFor();}
  await page.locator('.s-satir[data-saat-yuz="uyku"]').click();await page.locator('.s-kadran.f-uyku').waitFor();}
 else assert.equal(await page.locator('[data-saat-yuz]').count(),0);
 {const used=(await read()).weekly.used,rest=page.locator('.saat-sag [data-decision="rest"]');if(await rest.count()){await rest.click();const next=await read();assert.equal(next.weekly.used,used+1);await stories();}}
 await navigateTc(page,'body');await page.locator('.tc-body-map').waitFor();
 assert.deepEqual(errors,[]);console.log(`${kind} ${width}x${height} PASS`);await context.close();
}}finally{await browser.close();server.close();}
