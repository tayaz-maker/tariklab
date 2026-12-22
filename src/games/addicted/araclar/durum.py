import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK); (KOK/'araclar'/'cikti').mkdir(exist_ok=True)
from playwright.sync_api import sync_playwright
import sys, json
url=(KOK/'dist'/'index.html').as_uri(); errs=[]
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (1440,900)
pre='k' if W>=600 else 'km'
def ac(b, kayit):
    mob=W<600
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=2 if mob else 1,is_mobile=mob,has_touch=mob)
    pg.on('pageerror',lambda e:errs.append(str(e)))
    data=open(f'araclar/cikti/{kayit}.json').read()
    pg.add_init_script("try{localStorage.setItem('addicted_18','1');localStorage.setItem('addicted_film','1');localStorage.setItem('addicted_kayit_v3',%s)}catch(e){}" % json.dumps(data))
    pg.goto(url); pg.wait_for_timeout(900); pg.click('[data-a=devam]'); pg.wait_for_timeout(700)
    return pg
def bitir(pg):
    pg.evaluate("WORLD.isinlan('ev')"); pg.wait_for_timeout(200); pg.evaluate("document.getElementById('go').click()"); pg.wait_for_timeout(500)
    if pg.locator('#ov.on [data-a=evet]').count(): pg.click('#ov.on [data-a=evet]')
    pg.wait_for_timeout(1500)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
    # sınav
    pg=ac(b,'sinav'); pg.screenshot(path=f'araclar/cikti/{pre}1_sinav_sabah.png')
    pg.click('#ov.on [data-a=gunbasla]'); pg.wait_for_timeout(600)
    while pg.locator('#ov.on').count(): pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(300)
    bitir(pg); pg.screenshot(path=f'araclar/cikti/{pre}2_sinav_aksam.png')
    for i in range(2):
        if pg.locator('#ov.on [data-s]').count(): pg.locator('#ov.on [data-s]').first.click(); pg.wait_for_timeout(900)
    pg.screenshot(path=f'araclar/cikti/{pre}3_sinav_karar.png')
    pg.click('#ov.on [data-c=d]'); pg.wait_for_timeout(500)
    # dalgayı oyna: basılı tut/bırak döngüsü yerine atla
    pg.click('#ov.on #skip'); pg.wait_for_timeout(600)
    while pg.locator('#ov.on').count() and not pg.locator('#ov.on .notes').count(): pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(300)
    pg.screenshot(path=f'araclar/cikti/{pre}4_sinav_sonuc.png'); pg.close()
    # kayma
    pg=ac(b,'kayma')
    pg.click('#ov.on [data-a=gunbasla]'); pg.wait_for_timeout(600)
    while pg.locator('#ov.on').count(): pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(300)
    bitir(pg)
    if pg.locator('#ov.on [data-x=atla]').count(): pg.click('#ov.on [data-x=atla]'); pg.wait_for_timeout(300)
    pg.click('#ov.on [data-c=d]'); pg.wait_for_timeout(400); pg.click('#ov.on #skip'); pg.wait_for_timeout(600)
    while pg.locator('#ov.on').count() and not pg.locator('#ov.on .notes').count(): pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(300)
    pg.screenshot(path=f'araclar/cikti/{pre}5_kayma.png'); print('kayma metni:', pg.locator('#ov.on h2').inner_text()); pg.close()
    # ağır kullanıcı HUD
    pg=ac(b,'agir'); pg.click('#ov.on [data-a=gunbasla]'); pg.wait_for_timeout(600)
    while pg.locator('#ov.on').count(): pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(300)
    pg.wait_for_timeout(500); pg.screenshot(path=f'araclar/cikti/{pre}6_agir.png'); pg.close()
    # son
    pg=ac(b,'son'); pg.click('#ov.on [data-a=gunbasla]'); pg.wait_for_timeout(600)
    while pg.locator('#ov.on').count(): pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(300)
    bitir(pg)
    if pg.locator('#ov.on [data-x=atla]').count(): pg.click('#ov.on [data-x=atla]'); pg.wait_for_timeout(300)
    pg.click('#ov.on [data-c=d]'); pg.wait_for_timeout(400); pg.click('#ov.on #skip'); pg.wait_for_timeout(600)
    for i in range(12):
        if pg.locator('#ov.on .end h1').count(): break
        if pg.locator('#ov.on').count(): pg.locator('#ov.on button').first.click()
        pg.wait_for_timeout(500)
    pg.wait_for_timeout(800); pg.screenshot(path=f'araclar/cikti/{pre}7_son.png')
    pg.evaluate("document.querySelector('#ov .modal').scrollTop=99999"); pg.wait_for_timeout(300); pg.screenshot(path=f'araclar/cikti/{pre}8_son_alt.png'); pg.close()
    # yardım
    pg=b.new_page(viewport={'width':W,'height':H}); pg.add_init_script("try{localStorage.setItem('addicted_18','1');localStorage.setItem('addicted_film','1')}catch(e){}"); pg.goto(url); pg.wait_for_timeout(800); pg.click('[data-a=nasil]'); pg.wait_for_timeout(500); pg.screenshot(path=f'araclar/cikti/{pre}9_yardim.png')
    pg.locator('details.yg summary').first.click(); pg.wait_for_timeout(300); pg.screenshot(path=f'araclar/cikti/{pre}9b_yardim.png')
    print('ERR',errs[:5] or 'none'); b.close()
