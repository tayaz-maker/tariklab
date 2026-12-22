import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
import sys
from playwright.sync_api import sync_playwright
url=(KOK/'dist'/'index.html').as_uri()
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1440,'height':900})
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.add_init_script("try{localStorage.setItem('addicted_18','1')}catch(e){}"); pg.goto(url); pg.wait_for_timeout(400)
    pg.click('[data-a=yeni]'); pg.click('#ov.on [data-m=esrar]'); pg.wait_for_timeout(300)
    pg.click('#ov.on [data-a=gunbasla]'); pg.wait_for_timeout(400)
    while pg.locator('#ov.on').count():
        pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(200)
    pg.wait_for_timeout(600); pg.screenshot(path='test/20_dunya.png')
    # yürü: sağa ve aşağı
    pg.keyboard.down('d'); pg.wait_for_timeout(900); pg.keyboard.up('d')
    pg.keyboard.down('s'); pg.wait_for_timeout(500); pg.keyboard.up('s')
    pg.wait_for_timeout(300); pg.screenshot(path='test/21_yuru.png')
    # ofise tıkla-yürü: ofis kapısının ekran konumu
    pos = pg.evaluate("(()=>{const p=WORLD.ekranKonum(23.5*32,10.5*32);return p})()")
    pg.mouse.click(pos['x'], pos['y']); pg.wait_for_timeout(4000)
    pg.screenshot(path='test/22_ofis.png')
    print('bina on:', pg.locator('#bina.on').count())
    # gece görünümü: telefonu aç
    pg.click('#phonebtn'); pg.wait_for_timeout(400); pg.screenshot(path='test/23_tel.png'); pg.click('#phonebtn')
    pg.keyboard.press('Tab'); pg.wait_for_timeout(400); pg.screenshot(path='test/24_durum.png'); pg.keyboard.press('Tab')
    print('ERR', errs[:10] or 'none')
    m=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    m.add_init_script("try{localStorage.setItem('addicted_18','1')}catch(e){}"); m.goto(url); m.wait_for_timeout(300); m.click('[data-a=yeni]'); m.click('#ov.on [data-m=alkol]'); m.wait_for_timeout(200)
    m.click('#ov.on [data-a=gunbasla]'); m.wait_for_timeout(300)
    while m.locator('#ov.on').count():
        m.locator('#ov.on button').first.click(); m.wait_for_timeout(200)
    m.wait_for_timeout(500); m.screenshot(path='test/25_mobil.png')
    b.close()
