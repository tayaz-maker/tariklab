import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK); (KOK/'araclar'/'cikti').mkdir(exist_ok=True)
from playwright.sync_api import sync_playwright
url=(KOK/'dist'/'index.html').as_uri(); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1440,'height':900})
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("try{localStorage.setItem('addicted_18','1');localStorage.setItem('addicted_film','1')}catch(e){}"); pg.goto(url); pg.wait_for_timeout(900)
    pg.screenshot(path='araclar/cikti/h1_menu.png')
    pg.click('[data-a=hizli]'); pg.wait_for_timeout(700)
    pg.click('#ov.on [data-a=gunbasla]'); pg.wait_for_timeout(600)
    while pg.locator('#ov.on').count(): pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(300)
    pg.wait_for_timeout(1500); pg.screenshot(path='araclar/cikti/h2_dunya.png')
    # rehber adımına tıkla: yürüsün
    pg.locator('.rehber .rs').first.click(); pg.wait_for_timeout(3500); pg.screenshot(path='araclar/cikti/h3_ev.png')
    a=pg.locator('#bina.on .act', has_text='yemek ye')
    if a.count(): a.first.click(); pg.wait_for_timeout(800)
    pg.screenshot(path='araclar/cikti/h4_yemek.png')
    if pg.locator('#bina.on [data-x=kapat]').count(): pg.click('#bina.on [data-x=kapat]')
    pg.evaluate("document.getElementById('go').click()"); pg.wait_for_timeout(500)
    if pg.locator('#ov.on [data-a=evet]').count(): pg.click('#ov.on [data-a=evet]')
    pg.wait_for_timeout(1800); pg.screenshot(path='araclar/cikti/h5_aksam.png')
    pg.locator('#ov.on [data-s]').nth(1).click(); pg.wait_for_timeout(1200); pg.screenshot(path='araclar/cikti/h6_aksam2.png')
    print('ERR',errs[:5] or 'none'); b.close()
