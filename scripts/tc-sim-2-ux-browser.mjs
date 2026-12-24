import {MENU_PRIMARY,MENU_REST,NAVIGATION_ITEMS} from '../public/games/tc-sim/js/navigation.js';
import {assertMenuScreen} from './tc-sim-menu-contract.mjs';
import {navigateTc} from './tc-sim-browser-navigation.mjs';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {chromium} from 'playwright';
import {createStaticGameServer} from './static-game-server.mjs';
import {createNewGame} from '../public/games/tc-sim/js/state.js';
const directory=process.argv[2]||'public', label=process.argv[3]||'source';
const out=resolve(process.env.RUNNER_TEMP||'../evidence','tc-sim-2-ux',label);mkdirSync(out,{recursive:true});
const server=createStaticGameServer(directory);await new Promise((r,j)=>{server.once('error',j);server.listen(0,'127.0.0.1',r)});
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--no-sandbox']});
const rows=[];
try {for(const language of ['tr','en','pl']) for(const width of [320,390,1280,1440]) {
 const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'}), page=await context.newPage(), errors=[];
 page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await context.addInitScript(({state,language})=>{if(!localStorage.getItem('seeded')){localStorage.setItem('tariklab::tc-sim:1',JSON.stringify(state));localStorage.setItem('tariklab::tc-sim:active','1');localStorage.setItem('tariklab.language',language);localStorage.setItem('seeded','1')}},{state:createNewGame({seed:37}),language});
 const start=Date.now();await page.goto(`${origin}/games/tc-sim/index.html`);await page.locator('#continue-game').click();await page.locator('.life-status').waitFor();
 const ready=Date.now()-start;const saved=await page.evaluate(()=>localStorage.getItem('tariklab::tc-sim:1'));
 assert.equal(await page.locator('.life-status dd').count(),7);
 const toggle=page.locator('.side-nav .nav-more');
 if(width===1440){
  await page.setViewportSize({width:390,height:900});
  await page.waitForFunction(()=>document.querySelector('.side-nav .nav-more').getAttribute('aria-expanded')==='false');
  await toggle.click();assert.equal(await toggle.getAttribute('aria-expanded'),'true');
  await toggle.press('Escape');assert.equal(await toggle.getAttribute('aria-expanded'),'false');
  await page.setViewportSize({width,height:900});
  await toggle.click();assert.equal(await toggle.getAttribute('aria-expanded'),'true');
  await page.setViewportSize({width:390,height:900});
  await page.waitForFunction(()=>document.querySelector('.side-nav .nav-more').getAttribute('aria-expanded')==='false');
  await page.setViewportSize({width,height:900});
 }
 // The menu is one drawer on every width: it lies over the game, never squeezes it,
 // closes from the keyboard and hands the focus back to its button.
 {const inert=()=>page.locator('.workspace').evaluate(node=>node.inert),before=await page.locator('.workspace').boundingBox();
  assert.equal(await toggle.getAttribute('aria-expanded'),'false');assert.equal(await inert(),false);
  await toggle.click();assert.equal(await toggle.getAttribute('aria-expanded'),'true');assert.equal(await inert(),true);
  assert.deepEqual(await page.locator('.workspace').boundingBox(),before);
  await page.keyboard.press('Escape');assert.equal(await toggle.getAttribute('aria-expanded'),'false');assert.equal(await inert(),false);
  assert.equal(await toggle.evaluate(node=>node===document.activeElement),true);
  await toggle.click();}
 // The menu lists its own screens; what the telephone holds appears there only when it is searched for.
 assert.equal(await page.locator('.nav-secondary [data-view]:visible').count(),MENU_PRIMARY.length+MENU_REST.length);
 await page.locator('.life-nav-search input').fill(language==='pl'?'Banki':language==='en'?'Banks':'Bankalar');
 assert.equal(await page.locator('.nav-secondary [data-view]:visible').count(),1);
 await page.locator('.life-nav-search input').fill('');
 await navigateTc(page,'settings');
 await page.locator('[data-remember-screen]').check();
 await page.locator('.nav-more').click();
 await page.locator('.life-nav-search input').fill(language==='pl'?'Banki':language==='en'?'Banks':'Bankalar');
 await page.locator('.side-nav [data-view="banks"]').click();await page.locator('.workspace-head h1').waitFor();
 assert.equal(await page.evaluate(()=>document.activeElement===document.querySelector('.workspace-head h1')),true);
 await page.reload();await page.locator('#continue-game').click();await page.locator('.side-nav [data-view="banks"].is-active').waitFor({state:'attached'});
 await navigateTc(page,'settings');
 await page.locator('[data-remember-screen]').uncheck();
 // All original screens plus the five separated presentation routes share one contract.
 for(const {view} of NAVIGATION_ITEMS){await navigateTc(page,view);await assertMenuScreen(page,view,language);}
 await navigateTc(page,'dashboard');
 const metrics=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,bytes:performance.getEntriesByType('resource').reduce((s,r)=>s+r.transferSize,0),requests:performance.getEntriesByType('resource').length}));
 // A reserved classic scrollbar can make scrollWidth smaller than clientWidth.
 assert.ok(metrics.overflow<=0,'no content extends beyond the viewport');assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>localStorage.getItem('tariklab::tc-sim:1')),saved,'UI never rewrites game saves');
 if(language==='tr')await page.screenshot({path:`${out}/${width}.png`,fullPage:true});
 rows.push({language,width,ready,...metrics,status:'PASS'});await context.close();
 }} finally {await browser.close();server.close()}
writeFileSync(`${out}/results.json`,JSON.stringify(rows,null,2));console.log(JSON.stringify({status:'PASS',cases:rows.length,rows}));
