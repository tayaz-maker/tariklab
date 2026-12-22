import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK); (KOK/'araclar'/'cikti').mkdir(exist_ok=True)
from playwright.sync_api import sync_playwright
import json
url=(KOK/'dist'/'index.html').as_uri(); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    pg.on('pageerror',lambda e:errs.append(str(e)))
    data=open('araclar/cikti/cuma.json').read()
    pg.add_init_script("try{localStorage.setItem('addicted_18','1');localStorage.setItem('addicted_film','1');localStorage.setItem('addicted_kayit_v3',%s)}catch(e){}" % json.dumps(data))
    pg.goto(url); pg.wait_for_timeout(900); pg.click('[data-a=devam]'); pg.wait_for_timeout(700)
    pg.click('#ov.on [data-a=gunbasla]'); pg.wait_for_timeout(600)
    while pg.locator('#ov.on').count(): pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(300)
    pg.evaluate("WORLD.isinlan('park')"); pg.wait_for_timeout(300); pg.keyboard.press('e'); pg.wait_for_timeout(600)
    a=pg.locator('#bina.on .act').first; a.click(); pg.wait_for_timeout(500)
    if pg.locator('#ov.on #skip').count(): pg.click('#ov.on #skip'); pg.wait_for_timeout(300)
    while pg.locator('#ov.on').count(): pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(200)
    pg.wait_for_timeout(250); pg.screenshot(path='araclar/cikti/c1_floater.png')
    if pg.locator('#bina.on [data-x=kapat]').count(): pg.click('#bina.on [data-x=kapat]')
    pg.evaluate("WORLD.isinlan('ev')"); pg.wait_for_timeout(300); pg.evaluate("document.getElementById('go').click()"); pg.wait_for_timeout(500)
    if pg.locator('#ov.on [data-a=evet]').count(): pg.click('#ov.on [data-a=evet]')
    pg.wait_for_timeout(1800); pg.screenshot(path='araclar/cikti/c2_cuma.png')
    pg.locator('#ov.on [data-s]').first.click(); pg.wait_for_timeout(1200); pg.screenshot(path='araclar/cikti/c3_cuma2.png')
    print('ERR',errs[:5] or 'none'); b.close()
