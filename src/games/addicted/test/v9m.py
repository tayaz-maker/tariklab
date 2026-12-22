import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
from playwright.sync_api import sync_playwright
url=(KOK/'dist'/'index.html').as_uri(); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    m=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True)
    m.on('pageerror',lambda e:errs.append(str(e)))
    m.add_init_script("try{localStorage.setItem('addicted_18','1')}catch(e){}"); m.goto(url); m.wait_for_timeout(1800); m.screenshot(path='test/96_m_intro.png')
    m.click('[data-a=yeni]'); m.click('#ov.on [data-k=sokak]'); m.wait_for_timeout(150); m.click('#ov.on [data-m=esrar]'); m.locator('#ov.on [data-h]').first.click(); m.wait_for_timeout(200); m.locator('#ov.on [data-hi]').first.click(); m.locator('#ov.on [data-hk]').first.click(); m.locator('#ov.on [data-x=basla]').click(); m.wait_for_timeout(200)
    while m.locator('#ov.on').count(): m.locator('#ov.on button').first.click(); m.wait_for_timeout(150)
    m.evaluate("WORLD.isinlan('sosyal')"); m.wait_for_timeout(1800); m.screenshot(path='test/97_m_oyun.png')
    m.locator('#mini').tap(); m.wait_for_timeout(700); m.screenshot(path='test/98_m_harita.png')
    m.locator('#ov.on [data-x=kapat]').tap(); m.wait_for_timeout(200)
    m.locator('#mobe').tap(); m.wait_for_timeout(500); m.screenshot(path='test/99_m_bina.png')
    print('ERR', errs[:6] or 'none'); b.close()
