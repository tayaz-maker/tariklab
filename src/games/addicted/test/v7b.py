import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
from playwright.sync_api import sync_playwright
url=(KOK/'dist'/'index.html').as_uri(); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    m=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True)
    m.on('pageerror',lambda e:errs.append(str(e)))
    m.add_init_script("try{localStorage.setItem('addicted_18','1')}catch(e){}"); m.goto(url); m.wait_for_timeout(300); m.click('[data-a=yeni]'); m.click('#ov.on [data-m=alkol]'); m.wait_for_timeout(300)
    m.screenshot(path='test/45_hedef_mobil.png')
    m.locator('#ov.on [data-h]').first.click(); m.wait_for_timeout(200); m.locator('#ov.on [data-hi]').first.click(); m.locator('#ov.on [data-hk]').first.click(); m.locator('#ov.on [data-x=basla]').click(); m.wait_for_timeout(200); m.click('#ov.on .primary'); m.wait_for_timeout(400)
    m.locator('#mini').tap(); m.wait_for_timeout(500); m.screenshot(path='test/46_harita_mobil.png')
    m.locator('#ov.on button.primary').last.click(); m.wait_for_timeout(200)
    m.evaluate("document.querySelector('[data-a=drawer], #drawerbtn, .hb-drawer')?.click()")
    m.keyboard.press('Tab'); m.wait_for_timeout(400); m.screenshot(path='test/47_drawer_mobil.png')
    print('ERR', errs or 'none'); b.close()
