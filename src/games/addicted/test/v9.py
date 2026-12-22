import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
from playwright.sync_api import sync_playwright
url=(KOK/'dist'/'index.html').as_uri(); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1440,'height':900})
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.add_init_script("try{localStorage.setItem('addicted_18','1')}catch(e){}"); pg.goto(url); pg.wait_for_timeout(1500)
    pg.click('[data-a=yeni]'); pg.wait_for_timeout(300); pg.screenshot(path='test/90_madde.png')
    pg.click('#ov.on [data-k=sokak]'); pg.wait_for_timeout(150); pg.click('#ov.on [data-m=kokain]'); pg.locator('#ov.on [data-h]').first.click(); pg.wait_for_timeout(200); pg.locator('#ov.on [data-hi]').first.click(); pg.locator('#ov.on [data-hk]').first.click(); pg.locator('#ov.on [data-x=basla]').click(); pg.wait_for_timeout(200)
    while pg.locator('#ov.on').count(): pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(150)
    pg.evaluate("WORLD.isinlan('ev')"); pg.wait_for_timeout(1800); pg.screenshot(path='test/91_oyun.png')
    pg.keyboard.press('e'); pg.wait_for_timeout(500); pg.screenshot(path='test/92_bina.png')
    pg.click('#bina.on [data-x=kapat]'); pg.wait_for_timeout(200)
    pg.keyboard.press('m'); pg.wait_for_timeout(800); pg.screenshot(path='test/93_harita.png')
    pg.mouse.click(*[pg.evaluate("(()=>{const r=document.getElementById('bigmap').getBoundingClientRect(); return [r.left+r.width*0.5, r.top+r.height*0.73]})()")][0]); pg.wait_for_timeout(3000); pg.screenshot(path='test/94_yuruyus.png')
    pg.keyboard.press('Tab'); pg.wait_for_timeout(500); pg.screenshot(path='test/95_drawer.png')
    print('ERR', errs[:6] or 'none'); b.close()
