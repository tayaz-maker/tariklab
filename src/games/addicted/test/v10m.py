import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
from playwright.sync_api import sync_playwright
url=(KOK/'dist'/'index.html').as_uri(); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
    m=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    m.on('pageerror',lambda e:errs.append(str(e)))
    m.add_init_script("try{localStorage.setItem('addicted_18','1')}catch(e){}"); m.goto(url); m.wait_for_timeout(1200)
    m.click('[data-a=yeni]'); m.click('#ov.on [data-k=recete]'); m.wait_for_timeout(200); m.screenshot(path='test/c0_m_kat.png')
    m.click('#ov.on [data-m=lirika]'); m.locator('#ov.on [data-h]').first.click(); m.wait_for_timeout(200); m.locator('#ov.on [data-hi]').first.click(); m.locator('#ov.on [data-hk]').first.click(); m.locator('#ov.on [data-x=basla]').click(); m.wait_for_timeout(200)
    for i in range(30):
        if m.locator('#ov.on [data-ny]').count(): m.screenshot(path='test/c1_m_niyet.png'); break
        if not m.locator('#ov.on').count(): break
        m.locator('#ov.on button').first.click(); m.wait_for_timeout(150)
    while m.locator('#ov.on').count():
        bt=m.locator('#ov.on [data-a=gunbasla]'); (bt if bt.count() else m.locator('#ov.on button').first).click(); m.wait_for_timeout(150)
    m.click('#phonebtn'); m.wait_for_timeout(400); m.click('[data-ts=banka]'); m.wait_for_timeout(250); m.screenshot(path='test/c2_m_banka.png')
    m.click('[data-ts=akis]'); m.wait_for_timeout(250); m.screenshot(path='test/c3_m_akis.png')
    print('ERR', errs or 'none'); b.close()
