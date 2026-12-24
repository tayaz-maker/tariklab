/** Player acceptance: every state change is made through the actual browser UI. */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import { chromium } from 'playwright';
import { createStaticGameServer } from './static-game-server.mjs';
import { boardworldDestinations, chooseBoardworldDistrict, clickBoardworldControl, openBoardworldTab, revealBoardworldControl, saveBoardworldNow, selectBoardworldLanguage, openBoardworldDistrictList, openBoardworldSearch, boardworldPageIsOpen } from './boardworld-browser-navigation.mjs';
import { brokenBoardworldWords, coveredBoardworldControls, measureBoardworldScreen } from './boardworld-browser-quality.mjs';
import { DISTRICTS, LOCATIONS } from '../public/games/tc-sim-boardworld/expansion-geography.mjs';

let server, browser, base;
before(async () => {
  server = createStaticGameServer(process.env.BOARDWORLD_ASSETS || 'public');
  await new Promise((resolve, reject) => server.listen(0, '127.0.0.1', resolve).once('error', reject));
  base = `http://127.0.0.1:${server.address().port}/games/tc-sim-boardworld/`;
  browser = await chromium.launch({headless:true, executablePath:process.env.BOARDWORLD_CHROME || process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined});
});
after(async () => { await browser?.close(); await new Promise(resolve => server?.close(resolve)); });
const inspect = page => page.evaluate(() => window.boardworldInspect());
async function setup({ district='ankara:mamak', path='ordinary', language='tr', width=1280 }={}) {
  const context = await browser.newContext({viewport:{width,height:844}}), page = await context.newPage(), errors=[];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base, {waitUntil:'networkidle'});
  if (language !== 'tr') {
    await page.locator('[data-game-language]').selectOption(language);
    await page.waitForFunction(lang => document.documentElement.lang === lang, language);
  }
  const city = DISTRICTS.find(d=>d.id===district).cityId;
  await page.locator('[name=startCity]').selectOption(city);
  await page.locator('[name=startingDistrict]').selectOption(district);
  await page.locator(`[name=lifePath][value="${path}"]`).check();
  await page.locator('[data-testid=create-game]').click();
  await page.locator('.world-map').waitFor({timeout:30000});
  return {context,page,errors};
}
async function actionResult(page, button) {
  await page.evaluate(() => { window.__journeyCompletion = new Promise(resolve => window.addEventListener('boardworld:action-complete', event => resolve(event.detail), {once:true})); });
  await button.click();
  return page.evaluate(() => window.__journeyCompletion);
}
async function action(page,id) {
  const before = await inspect(page);
  // On the page as it stands, or one tap away in a closed fold.
  if(!await page.locator(`[data-action="${id}"]:visible`).count()) await revealBoardworldControl(page.locator(`[data-action="${id}"]`));
  const button=page.locator(`[data-action="${id}"]:visible`).first();
  assert.ok(await button.count(), `Action ${id} must be available in the player interface`);
  assert.ok(await button.isEnabled(), `Action ${id} must be enabled`);
  const result=await actionResult(page,button);
  assert.ok(result?.ok && result.saved,`${id}: completed and saved`);
  assert.ok((await inspect(page)).revision>before.revision,`${id}: state advanced`);
  return inspect(page);
}
async function saveAndReload(page) {
  const before=await inspect(page);
  await page.evaluate(() => { window.__journeySave = new Promise(resolve => {
    const notice=document.querySelector('#notice');
    const observer=new MutationObserver(() => { observer.disconnect(); resolve(); });
    observer.observe(notice,{childList:true,characterData:true,subtree:true});
  }); });
  await saveBoardworldNow(page);
  await page.evaluate(() => window.__journeySave);
  await page.reload({waitUntil:'networkidle'});
  await page.locator('.primary-nav').waitFor();
  const after=await inspect(page);
  assert.equal(after.revision,before.revision,'reload restores saved revision');
  assert.deepEqual(after.expansion.districts.place,before.expansion.districts.place,'reload restores exact place');
  return after;
}

test('all 31 districts support fresh starts, housing, work, transport and reload', {timeout:360000}, async () => {
  assert.equal(DISTRICTS.length,31);
  for (const district of DISTRICTS) {
    const {context,page,errors}=await setup({district:district.id});
    try {
      const initial=await inspect(page);
      assert.equal(initial.time,480,district.id);
      assert.equal(initial.expansion.districts.place?.districtId ?? initial.location,district.id,district.id);
      const home=initial.expansion.economy.home;
      assert.ok(home,`${district.id}: housing`);
      assert.ok(initial.expansion.economy.properties[home]?.lease?.rent>0,`${district.id}: valid lease`);
      assert.equal(initial.expansion.lifePath.active,'ordinary');
      assert.ok((await page.locator('.world-map').innerText()).includes(district.name),district.id);
      assert.ok(await page.locator('.world-inspector li').count(),`${district.id}: visible venues`);
      await saveAndReload(page);
      await openBoardworldTab(page,'board');
      const venue=LOCATIONS.find(v=>v.districtId===district.id && v.kind==='work');
      assert.ok(venue,`${district.id}: work venue`);
      const gold=['kadikoy','besiktas','sisli'].includes(district.id);
      await action(page,`${gold?'visit':'district:visit'}:${venue.id}`);
      await action(page,'district:apply');
      const beforeShift=await inspect(page);
      await action(page,'district:shift');
      assert.ok((await inspect(page)).bank>beforeShift.bank,`${district.id}: wages`);
      const destination=DISTRICTS.find(d=>d.cityId===district.cityId && d.id!==district.id);
      await chooseBoardworldDistrict(page,destination.id);
      const travel=page.locator('.world-inspector [data-action]:visible:enabled').first();
      assert.ok(await travel.count(),`${district.id}: transport to ${destination.id}`);
      const travelId=await travel.getAttribute('data-action');
      const beforeTravel=await inspect(page);
      await action(page,travelId);
      const arrived=await inspect(page);
      assert.equal(arrived.expansion.districts.place?.districtId ?? arrived.location,destination.id,district.id);
      assert.ok(arrived.time>beforeTravel.time,`${district.id}: travel time`);
      assert.ok(arrived.cash+arrived.bank<beforeTravel.cash+beforeTravel.bank,`${district.id}: travel fare`);
      await saveAndReload(page);
      assert.deepEqual(errors,[],district.id);
    } finally {await context.close();}
  }
});

test('world map exposes all districts at desktop and mobile in TR, EN and PL', {timeout:120000}, async () => {
  const objectives=new Map();
  for (const language of ['tr','en','pl']) for (const width of [1280,390]) {
    const {context,page,errors}=await setup({language,width});
    try {
      assert.equal(await page.locator('html').getAttribute('lang'),language);
      assert.ok(await page.locator('.world-map').evaluate(map => map.getBoundingClientRect().top + scrollY < innerHeight), `${language}/${width}: map starts in first viewport`);
      const objective=await page.locator('[data-life-path-objective]').innerText();
      assert.ok(objective.trim(),`${language}: objective visible`);
      objectives.set(language,objective);
      await openBoardworldDistrictList(page);
      for (const city of ['istanbul','ankara','izmir']) {
        const expected=DISTRICTS.filter(d=>d.cityId===city);
        await clickBoardworldControl(page.locator('.world-cities button').filter({hasText:{istanbul:'İstanbul',ankara:'Ankara',izmir:'İzmir'}[city]}));
        const nodes=page.locator('.world-node');
        await revealBoardworldControl(nodes);
        assert.equal(await nodes.count(),expected.length,`${language}/${width}/${city}`);
        for (const d of expected) assert.ok(await nodes.filter({hasText:d.name}).isVisible(), `${language}/${city}/${d.name}`);
      }
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`${language}/${width} overflow`);
      assert.deepEqual(errors,[]);
    } finally {await context.close();}
  }
  assert.equal(new Set(objectives.values()).size,3,'first objective is localized in each language');
});

test('a phone shows one calm screen: few controls, readable text and no page scroll', {timeout:180000}, async () => {
  for (const [language,width,height] of [['tr',390,664],['en',390,664],['pl',320,568]]) {
    const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true}), page=await context.newPage(), errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.addInitScript(lang=>localStorage.setItem('tariklab.language',lang),language);
    const check=async name=>{
      const screen=await measureBoardworldScreen(page), at=`${language}/${width}/${name}`;
      assert.deepEqual(screen.small,[],`${at}: no text below 12px`);
      assert.deepEqual(screen.pale,[],`${at}: text stands out from what is behind it`);
      assert.ok(screen.screens<=1.01,`${at}: the page itself does not scroll (${screen.screens.toFixed(2)} screens)`);
      assert.ok(screen.overflow<=0,`${at}: nothing sticks out sideways`);
      return screen;
    };
    try {
      await page.goto(base,{waitUntil:'networkidle'});
      const start=await check('start');
      assert.ok(start.controls<=20,`${language}: the start screen offers ${start.controls} controls`);
      await page.locator('[data-testid=create-game]').click();
      await page.locator('.world-map').waitFor({timeout:30000});
      const city=await check('city');
      // This page once met a phone with 94 things to press. Everything else is one tap away.
      assert.ok(city.controls<=24,`${language}: the city screen offers ${city.controls} controls`);
      for (const tab of await boardworldDestinations(page)) { await openBoardworldTab(page,tab); await check(tab); }
      assert.deepEqual(errors,[]);
    } finally {await context.close();}
  }
});

test('the phone shows all its apps without scrolling and every page of an area without a hidden tab', {timeout:120000}, async () => {
  for (const [width,height] of [[320,536],[360,608],[390,632],[844,390],[1280,720]]) {
    const {context,page,errors}=await setup({district:'kadikoy',width});
    try {
      await page.setViewportSize({width,height});
      for (const language of ['tr','en','pl']) {
        await selectBoardworldLanguage(page,language);
        await page.waitForFunction(lang=>document.documentElement.lang===lang,language);
        const at=`${language}/${width}×${height}`;
        for (const area of ['dashboard','work']) {
          await openBoardworldTab(page,area);
          assert.ok(await page.locator('.section-nav').evaluate(nav=>nav.scrollWidth<=nav.clientWidth+1),`${at}: every page of ${area} is in sight`);
        }
        await openBoardworldTab(page,'phone');
        const home=await page.evaluate(()=>{
          const body=document.querySelector('.sheet-body');
          return {apps:document.querySelectorAll('.phone-app').length,room:body.scrollHeight-body.clientHeight,
            wide:[...document.querySelectorAll('.phone-app > span')].filter(el=>el.scrollWidth>el.clientWidth+1||el.getClientRects().length>1).map(el=>el.textContent)};
        });
        assert.equal(home.apps,16,`${at}: fifteen apps and the settings`);
        assert.deepEqual(home.wide,[],`${at}: no name of an app is cut`);
        // A quiet day: from the usual phone on, all sixteen lie on one screen.
        if (width>=390) assert.ok(home.room<=1,`${at}: ${home.room} px of the home screen are hidden`);
      }
      assert.deepEqual(errors,[]);
    } finally {await context.close();}
  }
});

test('the watch opens from the strip of needs on every page and shows its whole dial at once', {timeout:120000}, async () => {
  for (const [width,height] of [[320,536],[390,632],[844,390],[1280,720]]) {
    const {context,page,errors}=await setup({district:'kadikoy',width});
    try {
      await page.setViewportSize({width,height});
      for (const from of ['board','life','bag','shop']) {
        await openBoardworldTab(page,from);
        await page.locator('.topbar .needs').click();
        assert.equal(await boardworldPageIsOpen(page,'watch'),true,`${width}×${height}: opens from ${from}`);
      }
      const seen=await page.evaluate(()=>{
        const box=el=>el.getBoundingClientRect(), dial=box(document.querySelector('.watch-dial')), screen=box(document.querySelector('.watch-screen')), tray=box(document.querySelector('.tray'));
        return {whole:dial.top>=screen.top-1&&dial.bottom<=Math.min(screen.bottom,tray.top)+1, pulse:document.querySelector('.watch-pulse b').textContent, strip:document.querySelector('.hud-watch b').textContent};
      });
      assert.ok(seen.whole,`${width}×${height}: the dial is whole`);
      assert.equal(seen.pulse,seen.strip,'one pulse, on the strip and on the wrist');
      const before=await inspect(page);
      await page.locator('.watch-link').scrollIntoViewIfNeeded();
      await page.locator('.watch-link').click();
      assert.equal(await boardworldPageIsOpen(page,'life'),true,'the watch leads home');
      assert.deepEqual(await inspect(page),before,'looking costs nothing');
      assert.deepEqual(errors,[]);
    } finally {await context.close();}
  }
});

test('the longest name and the largest numbers break no page', {timeout:120000}, async () => {
  for (const [language,width,height] of [['pl',320,536],['tr',390,632],['en',1280,720]]) {
    const context=await browser.newContext({viewport:{width,height}}), page=await context.newPage(), errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.addInitScript(lang=>localStorage.setItem('tariklab.language',lang),language);
    try {
      await page.goto(base,{waitUntil:'networkidle'});
      const save=await page.evaluate(async()=>{
        const engine=await import('/games/tc-sim-boardworld/engine.mjs'), store=await import('/games/tc-sim-boardworld/persistence.mjs');
        await engine.loadExpansionRuntime();
        const life=engine.createGame({name:'Abdurrahmangazioğullarından Ç.',scenario:'newcomer',seed:49,expansion:true,startingDistrict:'kadikoy',lifePath:'ordinary'});
        life.cash=987654321; life.bank=998654321; Object.assign(life.player,{health:100,energy:100,hunger:100,stress:100});
        return store.exportGame(life);
      });
      await page.setInputFiles('#import-file',{name:'rich.json',mimeType:'application/json',buffer:Buffer.from(save)});
      await page.locator('.primary-nav').waitFor();
      assert.deepEqual(await coveredBoardworldControls(page),[],`${language}/${width}: the strip on top holds`);
      for (const tab of await boardworldDestinations(page)) {
        if (tab==='board') continue;
        await openBoardworldTab(page,tab);
        const out=await page.evaluate(()=>{
          const body=document.querySelector('.sheet-body'), edge=body.getBoundingClientRect().right+1;
          body.querySelectorAll('details').forEach(fold=>{fold.open=true;});
          // Faces, places and the drawn network scroll in frames of their own.
          return [...body.querySelectorAll('*')].filter(el=>el.checkVisibility()&&!el.closest('.contact-list, .venues, .network-map, .sr-only')&&el.getBoundingClientRect().right>edge).map(el=>el.className||el.tagName).slice(0,4);
        });
        assert.deepEqual(out,[],`${language}/${width}/${tab}: nothing is cut at the side`);
      }
      assert.deepEqual(errors,[]);
    } finally {await context.close();}
  }
});

test('every move the engine offers lies on a page of the game, none only in the search', {timeout:180000}, async () => {
  for (const district of ['kadikoy','ankara:mamak']) {
    const {context,page,errors}=await setup({district});
    try {
      while (await page.locator('.event-choices [data-action]:enabled').count())
        await actionResult(page,page.locator('.event-choices [data-action]:enabled').first());
      const seen=new Set(), collect=async()=>{
        for (const id of await page.evaluate(()=>[...document.querySelectorAll('[data-action],[data-now-action],[data-preview],[data-policy-field] option')].map(el=>el.dataset.action||el.dataset.nowAction||el.dataset.preview||el.value))) seen.add(id);
      };
      for (const tab of await boardworldDestinations(page)) {
        if (tab==='search') continue;
        await openBoardworldTab(page,tab); await collect();
        if (tab==='people') for (const contact of await page.locator('.contact').evaluateAll(list=>list.map(el=>el.dataset.npc))) { await page.locator(`.contact[data-npc="${contact}"]`).click(); await collect(); }
        if (tab==='projects') for (const type of await page.locator('#project-form [name=type] option').evaluateAll(list=>list.map(el=>el.value))) {
          await page.locator('#project-form [name=type]').selectOption(type);
          for (const value of await page.locator('#project-form [name=action] option').evaluateAll(list=>list.map(el=>el.value))) seen.add(value);
          await collect();
        }
      }
      const offered=await page.evaluate(async()=>{
        const engine=await import('/games/tc-sim-boardworld/engine.mjs');
        return engine.getActions(window.boardworldInspect()).map(a=>a.id);
      });
      assert.ok(offered.length>100);
      // Two are not the player's: the wait the routine makes for itself, and the old regional shift, which
      // stays closed for good since shifts belong to a contract.
      assert.deepEqual(offered.filter(id=>!seen.has(id) && !['wait:routine','world:shift'].includes(id)),[],`${district}: moves without a page`);
      assert.deepEqual(errors,[]);
    } finally {await context.close();}
  }
});

test('the start page leaves a window for the map on every phone and cuts no word and no line', {timeout:120000}, async () => {
  // Phone windows as they really are: browser bars and the strip of the portal page taken off.
  for (const [width,height] of [[320,536],[360,608],[375,635],[390,632],[412,700],[430,707],[390,812]]) {
    const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'}), page=await context.newPage(), errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.addInitScript(()=>localStorage.setItem('tariklab.boardworld.table',JSON.stringify({map:'flat'})));
    try {
      await page.goto(base,{waitUntil:'networkidle'});
      await page.locator('[data-testid=create-game]').waitFor();
      for (const language of ['tr','en','pl']) {
        await page.locator('.start-foot .language-field select').selectOption(language);
        await page.waitForFunction(lang=>document.documentElement.lang===lang,language);
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
        const seen=await page.evaluate(()=>{
          const box=(el)=>el.getBoundingClientRect(), panel=document.querySelector('.creation'), text=document.querySelector('#start-summary');
          return {lives:[...document.querySelectorAll('[name=lifePath]')].map(life=>{
            panel.scrollTop=0; life.click();
            const moved=panel.scrollTop; panel.scrollTop=0;
            const go=box(document.querySelector('.start-go')), line=parseFloat(getComputedStyle(text).lineHeight), told=text.textContent.trim(), room=go.top-box(text).top;
            return {told,line,room,top:Math.round(box(panel).top),gap:box(panel).top-box(document.querySelector('.start-lead')).bottom,
              tiles:go.top-Math.max(...[...document.querySelectorAll('.path-tile')].map(el=>box(el).bottom)),
              button:innerHeight-box(document.querySelector('.start-button')).bottom,
              rest:Math.max(0,text.scrollHeight-room),moved};
          })};
        });
        const at=`${language}/${width}×${height}`;
        assert.deepEqual(await brokenBoardworldWords(page,'.path-tile strong'),[],`${at}: no word of a tile is broken`);
        assert.equal(new Set(seen.lives.map(l=>l.top)).size,1,`${at}: the form does not jump between two lives`);
        assert.equal(new Set(seen.lives.map(l=>l.told)).size,6,`${at}: every life has its own description`);
        for (const life of seen.lives) {
          assert.ok(life.gap>=71,`${at}: ${Math.round(life.gap)} px of map stay free`);
          assert.ok(life.button>=0,`${at}: the start button is on the screen`);
          if (height>=600) assert.ok(life.tiles>=0,`${at}: all six lives can be seen at once`);
          if (life.rest<=1) assert.ok(life.moved<=1,`${at}: a description that is in view scrolls nothing (${Math.round(life.moved)} px)`);
          if (height>=700) assert.ok(life.rest<=1,`${at}: the whole description can be read (${Math.round(life.rest)} px hidden)`);
          else if (life.room>0) assert.ok(Math.abs(life.room/life.line-Math.round(life.room/life.line))<0.12,`${at}: the edge falls between two lines`);
        }
      }
      assert.equal(await page.locator('.plaka.is-here.is-on').count(),1,`${width}×${height}: the chosen district is named on the map`);
      assert.deepEqual(errors,[]);
    } finally {await context.close();}
  }
});

test('no button of the table lies under another part of the screen, upright or sideways', {timeout:120000}, async () => {
  const {context,page,errors}=await setup({district:'istanbul:kartal'});
  try {
    // The tallest goal line: its move is locked and the line says why.
    for (const id of ['district:visit:istanbul:kartal:work','district:apply','district:shift']) await action(page,id);
    assert.equal(await page.locator('.is-strip .action-card.unavailable .action-reason').count(),1);
    for (const language of ['tr','en','pl']) {
      await page.setViewportSize({width:1280,height:844});
      await selectBoardworldLanguage(page,language);
      await page.waitForFunction(lang=>document.documentElement.lang===lang,language);
      for (const [width,height] of [[320,536],[375,521],[390,632],[320,568],[360,640],[360,740],[430,739],[412,785],[390,844],[768,1024],[800,272],[844,308],[667,375],[844,390],[1280,720]]) {
        await page.setViewportSize({width,height});
        const at=`${language}/${width}×${height}`, toggle=page.locator('.card-toggle');
        assert.deepEqual(await coveredBoardworldControls(page),[],`${at}: card closed`);
        assert.deepEqual(await brokenBoardworldWords(page,'.now-action strong, .advance strong'),[],`${at}: no word of a tile is broken`);
        if (!await toggle.isVisible()) continue;
        await toggle.click();
        assert.deepEqual(await coveredBoardworldControls(page),[],`${at}: card open`);
        await page.locator('.card-toggle').click();
      }
    }
    // The phone goes back one step at a time: with its own buttons, or with Escape.
    await page.setViewportSize({width:390,height:844});
    for (const back of [()=>page.locator('.phone-back, .is-phone .sheet-close').first().click(),()=>page.keyboard.press('Escape')]) {
      await openBoardworldTab(page,'shop');
      assert.equal(await boardworldPageIsOpen(page,'shop'),true);
      await back();
      assert.equal(await boardworldPageIsOpen(page,'phone'),true,'an app goes back to the home screen');
      await back();
      assert.equal(await boardworldPageIsOpen(page,'board'),true,'the home screen goes back to the map');
    }
    assert.deepEqual(errors,[]);
  } finally {await context.close();}
});

test('World intent actions synchronize clean v7 tabs and preserve stale-write protection', {timeout:60000}, async () => {
  const {context,page,errors}=await setup({width:390});
  async function search(tab, query, location) {
    const form=tab.locator('#intent-form');
    await form.locator('[name=query]').fill(query);
    await (await revealBoardworldControl(form.locator('[name=location]'))).selectOption(location);
    await form.locator('button[type=submit]').click();
  }
  try {
    const watching=await context.newPage(), stale=await context.newPage();
    for (const tab of [watching, stale]) tab.on('pageerror', error => errors.push(error.message));
    await stale.addInitScript(() => Reflect.deleteProperty(globalThis, 'BroadcastChannel'));
    await Promise.all([watching.goto(base), stale.goto(base)]);
    await Promise.all([watching, stale].map(tab =>
      tab.waitForFunction(() => window.boardworldInspect?.()?.version === 7),
    ));

    await openBoardworldSearch(page);
    assert.equal(await page.locator('#intent-form [name=location] option').count(), DISTRICTS.length + 1);
    await search(page,'bekle','izmir:konak');
    assert.ok(await page.locator('.intent-results .empty-state').isVisible(), 'waiting only matches the current district');
    await search(page,'olmayaneylem123','ankara:mamak');
    assert.ok(await page.locator('.intent-results [data-action]:enabled').count(), 'a missing query offers real alternatives');
    await search(page,'bekle','ankara:mamak');
    const start=await inspect(page);
    const saved=await actionResult(page,page.locator('.intent-results [data-action="wait:15"]'));
    assert.ok(saved.saved);
    await watching.waitForFunction(time => window.boardworldInspect?.()?.time === time, start.time + 15);
    assert.deepEqual((await inspect(watching)).expansion.districts.place, start.expansion.districts.place);

    assert.equal((await inspect(stale)).time,start.time);
    await openBoardworldSearch(stale);
    await search(stale,'bekle','ankara:mamak');
    const rejected=await actionResult(stale,stale.locator('.intent-results [data-action="wait:60"]'));
    assert.deepEqual([rejected.saved,rejected.conflict],[false,true]);
    await watching.reload();
    await watching.waitForFunction(() => window.boardworldInspect?.()?.version === 7);
    assert.equal((await inspect(watching)).time,start.time+15,'the verified save survives the stale action');
    assert.deepEqual(errors,[]);
  } finally {await context.close();}
});

test('six ambitions lead to real actions and can be changed through the UI', {timeout:180000}, async () => {
  for (const path of ['ordinary','businessperson','gangster','professional','social-climber','freeform']) {
    const {context,page}=await setup({path});
    try {
      const initial=await inspect(page);
      assert.equal(initial.expansion.lifePath.active,path);
      const guide=page.locator('[data-life-path]');
      assert.equal(await guide.getAttribute('data-life-path'),path);
      assert.ok((await guide.locator('[data-life-path-objective]').innerText()).trim(), `${path}: first objective`);
      if(path==='freeform') {
        await action(page,'district:visit:ankara:mamak:work');
      } else {
        for(let i=0;i<25 && !(await inspect(page)).expansion.lifePath.completed[path];i++) {
          // The goal's move lies on the rack with the goal's own flag; while it is locked,
          // the strip shows it with the reason and what to do meanwhile.
          const next=page.locator('.now-action:has(.goal-mark), [data-life-path] [data-action]:visible:enabled').first();
          assert.ok(await next.count(),`${path}: actionable next step`);
          const before=await inspect(page), result=await actionResult(page,next);
          assert.ok(result?.ok && result.saved,`${path}: completed and saved`);
          assert.ok((await inspect(page)).revision>before.revision,`${path}: state advanced`);
        }
        assert.ok((await inspect(page)).expansion.lifePath.completed[path],`${path}: first objective completed by UI actions`);
      }
      await openBoardworldTab(page,'goals');
      const before=await inspect(page), next=path==='professional'?'ordinary':'professional';
      await page.locator('[data-life-path] details > summary').click();
      await action(page,`life-path:choose:${next}`);
      const updated=await inspect(page);
      assert.equal(updated.expansion.lifePath.active,next);
      assert.equal(updated.expansion.lifePath.origin,path);
      assert.equal(updated.time,before.time);
      assert.deepEqual(updated.expansion.economy,before.expansion.economy);
      assert.deepEqual((await saveAndReload(page)).expansion.lifePath,updated.expansion.lifePath);
    } finally {await context.close();}
  }
});

test('a player can find work, inspect housing, travel and socialize', {timeout:60000}, async () => {
  const {context,page}=await setup();
  try {
    await openBoardworldTab(page,'expansion-finance');
    const initial=await inspect(page);
    assert.ok(initial.expansion.economy.home);
    assert.ok((await page.locator('main').innerText()).includes('Mamak'), 'local housing visible');
    await openBoardworldTab(page,'board');
    await action(page,'district:visit:ankara:mamak:work');
    await action(page,'district:apply');
    const before=await inspect(page);
    await action(page,'district:shift');
    const after=await inspect(page);
    assert.ok(after.bank>before.bank,'shift pays wages');
    await action(page,'district:visit:ankara:mamak:social');
    await openBoardworldTab(page,'life');
    while ((await inspect(page)).time % 1440 < 1080) await action(page,'wait:15');
    await openBoardworldTab(page,'board');
    const meet=page.locator('[data-action^="district:meet:"]:visible:enabled').first();
    assert.ok(await meet.count(), 'a local contact is available to meet');
    const contactAction=await meet.getAttribute('data-action');
    const beforeContact=await inspect(page);
    await action(page,contactAction);
    assert.ok((await inspect(page)).time>beforeContact.time, 'meeting is a real interaction');
    await chooseBoardworldDistrict(page,'ankara:altindag');
    await action(page,'district:travel:ankara:altindag');
    assert.equal((await inspect(page)).expansion.districts.place.districtId,'ankara:altindag');
    await saveAndReload(page);
  } finally {await context.close();}
});

test('a freeform player keeps earned progress while changing ambitions twice', {timeout:60000}, async () => {
  const {context,page,errors}=await setup({path:'freeform'});
  try {
    await action(page,'district:visit:ankara:mamak:work');
    await action(page,'district:apply');
    await action(page,'district:shift');
    const earned=await inspect(page);
    assert.ok(earned.expansion.districts.job?.shifts > 0);
    await openBoardworldTab(page,'goals');
    for (const path of ['businessperson','professional']) {
      await page.locator('[data-life-path] details > summary').click();
      await action(page,`life-path:choose:${path}`);
    }
    const changed=await inspect(page);
    assert.equal(changed.expansion.lifePath.active,'professional');
    assert.equal(changed.expansion.lifePath.origin,'freeform');
    assert.equal(changed.bank,earned.bank);
    assert.equal(changed.time,earned.time);
    assert.deepEqual(changed.expansion.districts.job,earned.expansion.districts.job);
    assert.deepEqual(changed.expansion.economy,earned.expansion.economy);
    assert.deepEqual((await saveAndReload(page)).expansion.lifePath,changed.expansion.lifePath);
    assert.deepEqual(errors,[]);
  } finally {await context.close();}
});

test('life guidance avoids duplicate local job controls while keeping unavailable reasons', {timeout:60000}, async () => {
  const {context,page,errors}=await setup({district:'istanbul:kartal'});
  try {
    await action(page,'district:visit:istanbul:kartal:work');
    assert.equal(await page.locator('[data-action="district:apply"]:visible').count(),1);
    await action(page,'district:apply');
    assert.equal(await page.locator('[data-action="district:shift"]:visible').count(),1);
    await action(page,'district:shift');
    const card=page.locator('[data-life-path] [data-action="district:shift"]').locator('xpath=ancestor::article[1]');
    assert.ok(await card.locator('.action-reason').innerText());
    assert.ok(await card.locator('[data-preview="district:shift"]').count());
    const evidence=resolve(process.env.RUNNER_TEMP || 'work','screenshots');
    mkdirSync(evidence,{recursive:true});
    await page.screenshot({path:resolve(evidence,'boardworld-compact-actions.png')});
    assert.deepEqual(errors,[]);
  } finally {await context.close();}
});

test('regional work guidance safely advances to the next shift through visible controls', {timeout:60000}, async () => {
  const {context,page,errors}=await setup({district:'istanbul:kartal'});
  try {
    await action(page,'district:visit:istanbul:kartal:work');
    await action(page,'district:apply');
    await action(page,'district:shift');
    const before=await inspect(page);
    // The big button moves time to the next event, here the next shift; the goal line does not repeat it.
    for (const [language,label] of [['en','Advance\\s+to the next event'],['pl','Dalej\\s+do ważnej chwili'],['tr','İlerle\\s+sıradaki ana']]) {
      await selectBoardworldLanguage(page,language);
      await page.waitForFunction(lang=>document.documentElement.lang===lang,language);
      const control=page.locator('.advance[data-now-action="calendar:next"]:visible');
      assert.equal(await control.count(),1,'context offers safe advance');
      assert.match(await control.innerText(),new RegExp(label));
      assert.equal(await page.locator('[data-life-path] [data-action="calendar:next"]:visible').count(),0,'and offers it once');
    }
    const advanced=await actionResult(page,page.locator('.advance'));
    assert.ok(advanced?.ok && advanced.saved,'calendar:next: completed and saved');
    const after=await inspect(page);
    assert.equal(after.time,1440+360,'advance stops at the next workplace opening');
    assert.ok(after.player.hunger<before.player.hunger && after.player.energy<before.player.energy);
    assert.equal(after.bank,before.bank,'waiting pays no wages');
    assert.ok(await page.locator('[data-action="district:shift"]:visible:enabled').count(),'next shift is available');
    assert.match(await page.locator('#notice').innerText(),/vardiya penceresi/);
    await saveAndReload(page);
    const evidence=resolve(process.env.RUNNER_TEMP || 'work','screenshots');
    mkdirSync(evidence,{recursive:true});
    await page.screenshot({path:resolve(evidence,'boardworld-next-shift.png')});
    assert.deepEqual(errors,[]);
  } finally {await context.close();}
});

test('local opportunities remain visible while detailed indicators expand in three languages', {timeout:60000}, async () => {
  const {context,page,errors}=await setup({district:'istanbul:kartal',width:390});
  try {
    for (const [language,summary,opportunities] of [['tr','Semt göstergeleri','İş olanakları'],['en','District indicators','Job openings'],['pl','Wskaźniki dzielnicy','Oferty pracy']]) {
      await selectBoardworldLanguage(page,language);
      await page.waitForFunction(lang=>document.documentElement.lang===lang,language);
      const details=page.locator('details').filter({has:page.locator(':scope > summary').filter({hasText:summary})}).first();
      await revealBoardworldControl(details.locator(':scope > summary'));
      assert.ok(await details.count(),`${language}: indicators`);
      assert.equal(await details.getAttribute('open'),null,`${language}: starts compact`);
      assert.ok((await page.locator('main').innerText()).includes(opportunities),`${language}: nearby work stays visible`);
      await details.locator(':scope > summary').click();
      assert.ok((await details.innerText()).length>summary.length,`${language}: details available`);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${language}: mobile width`);
      await details.locator(':scope > summary').click();
    }
    const evidence=resolve(process.env.RUNNER_TEMP || 'work','screenshots'); mkdirSync(evidence,{recursive:true});
    await page.screenshot({path:resolve(evidence,'boardworld-local-conditions.png')});
    assert.deepEqual(errors,[]);
  } finally {await context.close();}
});
