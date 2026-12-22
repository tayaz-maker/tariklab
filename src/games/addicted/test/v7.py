import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
from playwright.sync_api import sync_playwright
url=(KOK/'dist'/'index.html').as_uri()
errs=[]
def gir(pg, madde, hedef):
    pg.add_init_script("try{localStorage.setItem('addicted_18','1')}catch(e){}"); pg.goto(url); pg.wait_for_timeout(300); pg.click('[data-a=yeni]'); pg.click(f'#ov.on [data-k=' + (pg.evaluate(f"window.ADX.IC.MADDELER['{madde}'].kat") or 'sokak') + ']'); pg.wait_for_timeout(150); pg.click(f'#ov.on [data-m={madde}]'); pg.wait_for_timeout(150)
    pg.click(f'#ov.on [data-h={hedef}]'); pg.wait_for_timeout(200)
    while pg.locator('#ov.on').count():
        b = pg.locator('#ov.on [data-a=gunbasla]')
        (b if b.count() else pg.locator('#ov.on button').first).click(); pg.wait_for_timeout(150)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1440,'height':900})
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    gir(pg,'kokain','terfi')
    # görev olsun diye birkaç gün geçir
    for d in range(3):
        pg.evaluate("WORLD.isinlan('is')"); pg.wait_for_timeout(120); pg.keyboard.press('e'); pg.wait_for_timeout(150)
        if pg.locator('#bina.on [data-e=calis]').count(): pg.click('#bina.on [data-e=calis]'); pg.wait_for_timeout(150)
        while pg.locator('#ov.on').count():
            sk = pg.locator('#ov.on #skip')
            if sk.count(): sk.click(); pg.wait_for_timeout(100); continue
            pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(120)
        if pg.locator('#bina.on').count(): pg.click('#bina.on [data-x=kapat]')
        pg.evaluate("WORLD.isinlan('ev')"); pg.wait_for_timeout(100); pg.click('#go'); pg.wait_for_timeout(500)
        for i in range(40):
            if not pg.locator('#ov.on').count(): break
            if pg.locator('#ov.on [data-x=atla]').count(): pg.click('#ov.on [data-x=atla]'); continue
            if pg.locator('#ov.on [data-c=d]').count(): pg.click('#ov.on [data-c=d]'); pg.wait_for_timeout(100); continue
            sk = pg.locator('#ov.on #skip')
            if sk.count(): sk.click(); pg.wait_for_timeout(100); continue
            g2 = pg.locator('#ov.on [data-a=gunbasla]')
            (g2 if g2.count() else pg.locator('#ov.on button').first).click(); pg.wait_for_timeout(120)
    pg.evaluate("WORLD.isinlan('sosyal')"); pg.wait_for_timeout(9000)
    pg.screenshot(path='test/40_dunya.png')
    pg.keyboard.press('m'); pg.wait_for_timeout(500); pg.screenshot(path='test/41_harita.png')
    pg.click('#ov.on [data-git=destek]'); pg.wait_for_timeout(5000); pg.screenshot(path='test/42_git.png')
    print('bina', pg.locator('#bina.on').count())
    m=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True)
    m.on('pageerror',lambda e:errs.append(str(e)))
    gir(m,'esrar','sahne'); m.wait_for_timeout(600); m.screenshot(path='test/43_mobil.png')
    m.evaluate("WORLD.isinlan('ev')"); m.wait_for_timeout(200); m.locator('#mobe').tap(); m.wait_for_timeout(300); m.screenshot(path='test/44_mobil_bina.png')
    print('ERR', errs[:8] or 'none'); b.close()
