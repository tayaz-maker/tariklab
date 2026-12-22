import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
from playwright.sync_api import sync_playwright
url=(KOK/'dist'/'index.html').as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1440,'height':900}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("try{localStorage.setItem('addicted_18','1')}catch(e){}"); pg.goto(url); pg.wait_for_timeout(300); pg.click('[data-a=yeni]'); pg.click('#ov.on [data-m=eroin]'); pg.wait_for_timeout(200)
    pg.click('#ov.on [data-a=gunbasla]'); pg.wait_for_timeout(300)
    while pg.locator('#ov.on').count(): pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(150)
    # Ev'e gir, Deniz ile konuş (diyalog)
    pg.evaluate("WORLD.isinlan('ev')"); pg.wait_for_timeout(150); pg.keyboard.press('e'); pg.wait_for_timeout(200)
    pg.locator('#bina.on [data-e=partner]').click(); pg.wait_for_timeout(500); pg.screenshot(path='test/30_vn_deniz.png')
    while pg.locator('#ov.on').count(): pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(150)
    pg.evaluate("WORLD.isinlan('ev')"); pg.wait_for_timeout(100); pg.click('#go'); pg.wait_for_timeout(800)
    if pg.locator('#ov.on [data-a=evet]').count(): pg.click('#ov.on [data-a=evet]')
    pg.wait_for_timeout(1500); pg.screenshot(path='test/31_vn_aksam.png')
    print('errs', errs or 'none'); b.close()
