import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK); (KOK/'araclar'/'cikti').mkdir(exist_ok=True)
from playwright.sync_api import sync_playwright
import sys; sys.path.insert(0, str(KOK/'test')); from ortak import UYGULAMALAR, telefon, telefon_kapat
import sys
url=(KOK/'dist'/'index.html').as_uri(); errs=[]
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (390,844)
pre=sys.argv[3] if len(sys.argv)>3 else 'm'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
    mob=W<600
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=2 if mob else 1,is_mobile=mob,has_touch=mob)
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(url); pg.wait_for_timeout(1000)
    n=[0]
    def shot(name):
        n[0]+=1; pg.screenshot(path=f'araclar/cikti/{pre}{n[0]:02d}_{name}.png')
    shot('18'); pg.click('[data-x=evet]'); pg.wait_for_timeout(400); shot('menu')
    pg.click('[data-a=yeni]'); pg.wait_for_timeout(300); shot('madde'); pg.click('#ov.on [data-m=kokain]'); pg.wait_for_timeout(300); shot('madde2'); pg.click('#ov.on [data-x=sec]'); pg.wait_for_timeout(300); shot('hedef')
    pg.click('#ov.on [data-x=sec]'); pg.wait_for_timeout(300); shot('gecmis')
    pg.click('#ov.on [data-g=kurye]'); pg.wait_for_timeout(200); shot('gecmis2'); pg.click('#ov.on [data-x=sec]'); pg.wait_for_timeout(300); shot('karakter'); pg.click('#ov.on [data-hi=okur]'); pg.click('#ov.on [data-hk=kaygili]'); pg.wait_for_timeout(200); shot('karakter2'); pg.click('#ov.on [data-x=basla]'); pg.wait_for_timeout(500)
    shot('sabah');
    while pg.locator('#ov.on').count():
        bt=pg.locator('#ov.on [data-a=gunbasla]'); (bt if bt.count() else pg.locator('#ov.on button').first).click(); pg.wait_for_timeout(300)
    pg.wait_for_timeout(800); shot('dunya')
    # işe git
    pg.evaluate("WORLD.isinlan('is')"); pg.wait_for_timeout(500); shot('is_dis'); pg.keyboard.press('e'); pg.wait_for_timeout(700); shot('is_panel')
    a=pg.locator('#bina.on .act').first; a.click(); pg.wait_for_timeout(700); shot('mini')
    if pg.locator('#ov.on #skip').count(): pg.click('#ov.on #skip'); pg.wait_for_timeout(600)
    while pg.locator('#ov.on').count():
        pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(300)
    pg.wait_for_timeout(500); shot('sonuc')
    if pg.locator('#bina.on [data-x=kapat]').count(): pg.click('#bina.on [data-x=kapat]')
    # telefon
    pg.wait_for_timeout(300); pg.keyboard.press('p'); pg.wait_for_timeout(500); shot('tel')
    for u in UYGULAMALAR: telefon(pg, u); shot('tel_'+u)
    telefon_kapat(pg)
    pg.click('#saat'); pg.wait_for_timeout(400); shot('saat'); pg.click('#saatb [data-sy=beden]'); pg.wait_for_timeout(200); shot('saat_beden'); pg.click('#saatb .x'); pg.wait_for_timeout(300)
    pg.keyboard.press('c'); pg.wait_for_timeout(500); shot('kar');
    if pg.locator('#ov.on [data-x=kapat]').count(): pg.click('#ov.on [data-x=kapat]')
    pg.keyboard.press('m'); pg.wait_for_timeout(600); shot('harita'); pg.keyboard.press('m'); pg.wait_for_timeout(300)
    # günü bitir
    pg.evaluate("WORLD.isinlan('ev')"); pg.wait_for_timeout(300); pg.evaluate("document.getElementById('go').click()"); pg.wait_for_timeout(600)
    if pg.locator('#ov.on [data-a=evet]').count(): pg.click('#ov.on [data-a=evet]')
    pg.wait_for_timeout(1800); shot('aksam1')
    for i in range(6):
        if pg.locator('#ov.on [data-s]').count():
            pg.locator('#ov.on [data-s]').first.click(); pg.wait_for_timeout(1300); shot(f'aksam_s{i}')
        else: break
    shot('aksam_karar')
    if pg.locator('#ov.on [data-c=d]').count(): pg.click('#ov.on [data-c=d]'); pg.wait_for_timeout(800); shot('dalga')
    if pg.locator('#ov.on #skip').count(): pg.click('#ov.on #skip'); pg.wait_for_timeout(800)
    shot('aksam_sonuc')
    for i in range(6):
        if not pg.locator('#ov.on').count(): break
        pg.wait_for_timeout(300); shot(f'gece{i}')
        bt=pg.locator('#ov.on [data-a=gunbasla]')
        if bt.count(): break
        pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(500)
    print('ERR',errs[:5] or 'none'); b.close()
