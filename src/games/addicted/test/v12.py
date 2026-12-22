import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
from playwright.sync_api import sync_playwright
from ortak import sec
import sys
url=(KOK/'dist'/'index.html').as_uri(); errs=[]
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (1440,900)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
    mob=W<600
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=2 if mob else 1,is_mobile=mob,has_touch=mob)
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.add_init_script("try{localStorage.setItem('addicted_18','1');localStorage.setItem('addicted_film','1')}catch(e){}"); pg.goto(url); pg.wait_for_timeout(1000)
    pg.click('[data-a=yeni]'); sec(pg, '[data-m=alkol]'); sec(pg, '[data-h]'); pg.wait_for_timeout(200)
    sec(pg, '[data-g=muzisyen]'); pg.click('#ov.on [data-hi=okur]'); pg.click('#ov.on [data-hk=kaygili]'); pg.click('#ov.on [data-x=basla]'); pg.wait_for_timeout(300)
    for i in range(40):
        if not pg.locator('#ov.on').count(): break
        bt=pg.locator('#ov.on [data-a=gunbasla]'); (bt if bt.count() else pg.locator('#ov.on button').first).click(); pg.wait_for_timeout(150)
    sfx='m' if mob else ''
    for yer in ['ev','sosyal','destek','bakkal']:
        pg.evaluate(f"WORLD.isinlan('{yer}')"); pg.wait_for_timeout(500); pg.keyboard.press('e'); pg.wait_for_timeout(700)
        cv=pg.locator('#bina.on .icv')
        if cv.count():
            bb=cv.bounding_box(); pg.mouse.move(bb['x']+bb['width']*0.2, bb['y']+bb['height']*0.6); pg.wait_for_timeout(300)
        pg.screenshot(path=f'test/f_{yer}{sfx}.png')
        if pg.locator('#bina.on [data-x=kapat]').count(): pg.click('#bina.on [data-x=kapat]'); pg.wait_for_timeout(200)
    # bir noktaya tıkla: evde yatak
    pg.evaluate("WORLD.isinlan('ev')"); pg.wait_for_timeout(400); pg.keyboard.press('e'); pg.wait_for_timeout(500)
    bb=pg.locator('#bina.on .icv').bounding_box(); pg.mouse.click(bb['x']+bb['width']*0.15, bb['y']+bb['height']*0.6); pg.wait_for_timeout(800)
    pg.screenshot(path=f'test/f_tik{sfx}.png')
    print('ERR', errs[:6] or 'none'); b.close()
