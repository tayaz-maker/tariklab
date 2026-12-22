import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
from playwright.sync_api import sync_playwright
from ortak import sec
url=(KOK/'dist'/'index.html').as_uri(); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1440,'height':900})
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto(url); pg.wait_for_timeout(1200); pg.screenshot(path='test/e0_18.png')
    pg.click('#ov.on [data-x=evet]'); pg.wait_for_timeout(400)
    pg.click('[data-a=yeni]'); sec(pg, '[data-m=kokain]'); sec(pg, '[data-h]'); pg.wait_for_timeout(200)
    pg.fill('#kad','Deneme'); sec(pg, '[data-g=muzisyen]'); pg.click('#ov.on [data-hi=okur]'); pg.click('#ov.on [data-hk=kaygili]'); pg.click('#ov.on [data-x=basla]'); pg.wait_for_timeout(300)
    for i in range(40):
        if not pg.locator('#ov.on').count(): break
        bt=pg.locator('#ov.on [data-a=gunbasla]'); (bt if bt.count() else pg.locator('#ov.on button').first).click(); pg.wait_for_timeout(150)
    pg.wait_for_timeout(500)
    pg.keyboard.press('c'); pg.wait_for_timeout(400); pg.screenshot(path='test/e1_karakter.png')
    pg.click('#ov.on [data-kt=yet]'); pg.wait_for_timeout(200); pg.screenshot(path='test/e2_yetenek.png')
    if pg.locator('#ov.on [data-yt]').count(): pg.locator('#ov.on [data-yt]').first.click(); pg.wait_for_timeout(400)
    pg.click('#ov.on [data-kt=canta]'); pg.wait_for_timeout(200); pg.screenshot(path='test/e3_canta.png')
    pg.click('#ov.on [data-x=kapat]'); pg.wait_for_timeout(200)
    pg.evaluate("WORLD.isinlan('bakkal')"); pg.wait_for_timeout(800); pg.keyboard.press('e'); pg.wait_for_timeout(500)
    pg.click('#bina.on [data-x=raf]'); pg.wait_for_timeout(300); pg.screenshot(path='test/e4_raf.png')
    pg.locator('#ov.on [data-buy=cikolata]').click(); pg.wait_for_timeout(300); pg.locator('#ov.on [data-buy=defter]').click(); pg.wait_for_timeout(300)
    pg.click('#ov.on [data-x=kapat]'); pg.wait_for_timeout(200)
    if pg.locator('#bina.on [data-x=kapat]').count(): pg.click('#bina.on [data-x=kapat]')
    pg.click('#phonebtn'); pg.wait_for_timeout(300); pg.click('[data-ts=siparis]'); pg.wait_for_timeout(300); pg.screenshot(path='test/e5_siparis.png'); pg.click('#phonebtn')
    pg.evaluate("WORLD.isinlan('sosyal')"); pg.wait_for_timeout(900); pg.keyboard.press('e'); pg.wait_for_timeout(500); pg.screenshot(path='test/e6_meyhane.png')
    if pg.locator('#bina.on [data-x=kapat]').count(): pg.click('#bina.on [data-x=kapat]')
    pg.evaluate("WORLD.isinlan('park')"); pg.wait_for_timeout(1500); pg.screenshot(path='test/e7_park.png')
    print('ERR', errs[:6] or 'none'); b.close()
