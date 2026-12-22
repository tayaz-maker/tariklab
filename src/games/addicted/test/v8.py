import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
import sys
from playwright.sync_api import sync_playwright
url=(KOK/'dist'/'index.html').as_uri(); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1440,'height':900})
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.add_init_script("try{localStorage.setItem('addicted_18','1')}catch(e){}"); pg.goto(url); pg.wait_for_timeout(2500); pg.screenshot(path='test/60_intro.png')
    pg.click('[data-a=yeni]'); pg.click('#ov.on [data-m=kokain]'); pg.locator('#ov.on [data-h]').first.click(); pg.wait_for_timeout(200); pg.locator('#ov.on [data-hi]').first.click(); pg.locator('#ov.on [data-hk]').first.click(); pg.locator('#ov.on [data-x=basla]').click(); pg.wait_for_timeout(200)
    while pg.locator('#ov.on').count(): pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(150)
    pg.evaluate("WORLD.isinlan('is')"); pg.wait_for_timeout(2500); pg.screenshot(path='test/61_ofis.png')
    pg.evaluate("WORLD.isinlan('ev')"); pg.evaluate("WORLD.guncelle({saat:17, hs:true})"); pg.wait_for_timeout(2000); pg.screenshot(path='test/62_ev.png')
    pg.evaluate("WORLD.isinlan('sosyal')"); pg.evaluate("WORLD.guncelle({saat:19})"); pg.wait_for_timeout(2500); pg.screenshot(path='test/63_meyhane_aksam.png')
    pg.evaluate("WORLD.isinlan('riskli')"); pg.evaluate("WORLD.guncelle({faz:'gece', istek:80})"); pg.wait_for_timeout(2500); pg.screenshot(path='test/64_sokak_gece.png')
    pg.evaluate("WORLD.isinlan('park')"); pg.evaluate("WORLD.guncelle({faz:'gun', saat:10, istek:30, hava:'acik'})"); pg.wait_for_timeout(2500); pg.screenshot(path='test/65_park.png')
    pg.evaluate("WORLD.isinlan('destek')"); pg.evaluate("WORLD.guncelle({saat:18, hava:'yagmur'})"); pg.wait_for_timeout(2500); pg.screenshot(path='test/66_yagmur.png')
    fps = pg.evaluate("new Promise(r=>{let n=0;const s=performance.now();function f(){n++; if(performance.now()-s<2000) requestAnimationFrame(f); else r(n/2);} requestAnimationFrame(f);})")
    print('fps', fps)
    print('ERR', errs[:10] or 'none'); b.close()
