import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
from playwright.sync_api import sync_playwright
from ortak import sec
url=(KOK/'dist'/'index.html').as_uri(); errs=[]
def ilerle(pg):
    for i in range(40):
        if not pg.locator('#ov.on').count(): break
        bt=pg.locator('#ov.on [data-a=gunbasla]'); (bt if bt.count() else pg.locator('#ov.on button').first).click(); pg.wait_for_timeout(150)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1440,'height':900})
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.add_init_script("try{localStorage.setItem('addicted_18','1');localStorage.setItem('addicted_film','1')}catch(e){}"); pg.goto(url); pg.wait_for_timeout(1200)
    pg.click('[data-a=yeni]'); sec(pg, '[data-m=ekstazi]'); sec(pg, '[data-h]'); pg.wait_for_timeout(200); sec(pg, '[data-g]'); pg.locator('#ov.on [data-hi]').first.click(); pg.locator('#ov.on [data-hk]').first.click(); pg.locator('#ov.on [data-x=basla]').click(); pg.wait_for_timeout(200)
    ilerle(pg); pg.wait_for_timeout(500)
    pg.click('#phonebtn'); pg.wait_for_timeout(400); pg.screenshot(path='test/d0_portre_tel.png'); pg.click('#phonebtn')
    pg.keyboard.press('Tab'); pg.wait_for_timeout(400); pg.screenshot(path='test/d1_kisiler.png'); pg.keyboard.press('Tab'); pg.wait_for_timeout(300)
    # Nuri amcaya dokun
    pg.evaluate("WORLD.isinlan('destek')"); pg.wait_for_timeout(800)
    pg.evaluate("WORLD.isinlan('ev')"); pg.wait_for_timeout(600)
    pg.evaluate("WORLD.isinlan('bakkal')"); pg.wait_for_timeout(1200); pg.screenshot(path='test/d2_tabela.png')
    # akşama geç
    pg.evaluate("WORLD.isinlan('ev')"); pg.wait_for_timeout(600); pg.keyboard.press('e'); pg.wait_for_timeout(400)
    pg.click('#bina.on [data-x=bitir]'); pg.wait_for_timeout(300)
    if pg.locator('#ov.on .primary').count(): pg.locator('#ov.on .primary').first.click(); pg.wait_for_timeout(500)
    pg.screenshot(path='test/d3_ses.png')
    m=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    m.on('pageerror',lambda e:errs.append(str(e)))
    m.add_init_script("try{localStorage.setItem('addicted_18','1');localStorage.setItem('addicted_film','1')}catch(e){}"); m.goto(url); m.wait_for_timeout(1000); m.click('[data-a=yeni]'); sec(m, '[data-m=alkol]'); sec(m, '[data-h]'); m.wait_for_timeout(200); sec(m, '[data-g]'); m.locator('#ov.on [data-hi]').first.click(); m.locator('#ov.on [data-hk]').first.click(); m.locator('#ov.on [data-x=basla]').click(); m.wait_for_timeout(200)
    ilerle(m); m.wait_for_timeout(800); m.screenshot(path='test/d4_mobil.png')
    print('ERR', errs[:6] or 'none'); b.close()
