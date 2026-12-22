import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
from playwright.sync_api import sync_playwright
url=(KOK/'dist'/'index.html').as_uri(); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    m=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True)
    m.on('pageerror',lambda e:errs.append(str(e)))
    m.add_init_script("try{localStorage.setItem('addicted_18','1')}catch(e){}"); m.goto(url); m.wait_for_timeout(300); m.click('[data-a=yeni]'); m.click('#ov.on [data-m=kokain]'); m.wait_for_timeout(300)
    m.locator('#ov.on [data-h=birikim]').click(); m.wait_for_timeout(200); m.click('#ov.on .primary'); m.wait_for_timeout(400)
    m.evaluate("WORLD.isinlan('ev')"); m.wait_for_timeout(100); m.click('#go'); m.wait_for_timeout(500)
    for i in range(30):
        if not m.locator('#ov.on').count(): break
        for sel in ['#ov.on [data-x=atla]','#ov.on [data-c=d]','#ov.on #skip','#ov.on [data-a=gunbasla]','#ov.on button']:
            if m.locator(sel).count(): m.locator(sel).first.click(); m.wait_for_timeout(150); break
    m.reload(); m.wait_for_timeout(400)
    print('intro', m.locator('#ov.on button').all_inner_texts())
    m.locator('#ov.on button').first.click(); m.wait_for_timeout(400)
    while m.locator('#ov.on').count():
        m.locator('#ov.on button').first.click(); m.wait_for_timeout(150)
    m.locator('.hb[data-a=drawer]').tap(); m.wait_for_timeout(400); m.screenshot(path='test/50_drawer2.png', full_page=False)
    m.locator('#drawer .x').tap(); m.locator('#phonebtn').tap(); m.wait_for_timeout(400); print('scroll', m.evaluate('[scrollY, document.documentElement.scrollTop, document.body.scrollTop, document.getElementById("game").scrollTop, document.getElementById("game").getBoundingClientRect().top]')); m.screenshot(path='test/51_tel2.png')
    print('ERR', errs or 'none'); b.close()
