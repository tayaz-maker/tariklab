import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
from playwright.sync_api import sync_playwright
from ortak import sec
import sys
url=(KOK/'dist'/'index.html').as_uri(); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1440,'height':900})
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.add_init_script("try{localStorage.setItem('addicted_18','1');localStorage.setItem('addicted_film','1')}catch(e){}"); pg.goto(url); pg.wait_for_timeout(1500)
    pg.click('[data-a=yeni]'); pg.wait_for_timeout(300); pg.screenshot(path='test/a0_kat_yasal.png')
    pg.click('#ov.on [data-m=kokain]'); pg.wait_for_timeout(250); pg.screenshot(path='test/a1_kadro_kokain.png')
    pg.click('#ov.on [data-m=xanax]'); pg.wait_for_timeout(250); pg.screenshot(path='test/a2_kadro_xanax.png')
    sec(pg, '[data-m=bahis]'); pg.wait_for_timeout(200); pg.screenshot(path='test/a3_hedef.png')
    sec(pg, '[data-h=borcsuz]'); pg.wait_for_timeout(300); sec(pg, '[data-g]'); pg.click('#ov.on [data-hi=tutumlu]'); pg.click('#ov.on [data-hk=kaygili]'); pg.click('#ov.on [data-x=basla]'); pg.wait_for_timeout(300)
    # intro / sabah ekranına kadar ilerle; niyet kartı görünürse seç
    for i in range(30):
        if pg.locator('#ov.on [data-ny]').count():
            pg.screenshot(path='test/a4_sabah_niyet.png'); pg.locator('#ov.on [data-ny]').first.click(); pg.wait_for_timeout(300); pg.screenshot(path='test/a5_niyet_secildi.png'); break
        if not pg.locator('#ov.on').count(): break
        pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(150)
    while pg.locator('#ov.on').count():
        bt = pg.locator('#ov.on [data-a=gunbasla]')
        (bt if bt.count() else pg.locator('#ov.on button').first).click(); pg.wait_for_timeout(150)
    pg.wait_for_timeout(600)
    # telefon sekmeleri
    pg.click('#phonebtn'); pg.wait_for_timeout(400); pg.screenshot(path='test/a6_tel_mesaj.png')
    for t in ['banka','is','akis']:
        pg.click(f'[data-ts={t}]'); pg.wait_for_timeout(250); pg.screenshot(path=f'test/a7_tel_{t}.png')
    pg.click('[data-ts=banka]'); pg.wait_for_timeout(200)
    if pg.locator('#phone .act[data-e=bakiye]').count(): pg.click('#phone .act[data-e=bakiye]'); pg.wait_for_timeout(400)
    pg.click('#phonebtn'); pg.wait_for_timeout(300)
    # bakkala yürü
    pg.evaluate("WORLD.isinlan('bakkal')"); pg.wait_for_timeout(1500); pg.screenshot(path='test/a8_bakkal_dis.png')
    pg.keyboard.press('e'); pg.wait_for_timeout(600); pg.screenshot(path='test/a9_bakkal_panel.png')
    if pg.locator('#bina.on .act[data-e=iddaa]').count(): pg.click('#bina.on .act[data-e=iddaa]'); pg.wait_for_timeout(600); pg.screenshot(path='test/b0_iddaa.png')
    if pg.locator('#bina.on [data-x=kapat]').count(): pg.click('#bina.on [data-x=kapat]'); pg.wait_for_timeout(200)
    pg.keyboard.press('m'); pg.wait_for_timeout(900); pg.screenshot(path='test/b1_harita.png')
    pg.locator('#ov.on .alist').evaluate("e=>e.scrollTop=9999"); pg.wait_for_timeout(200); pg.screenshot(path='test/b2_atlas.png')
    pg.locator('#ov.on [data-x=kapat]').click(); pg.wait_for_timeout(200)
    # gece görünümü
    pg.evaluate("WORLD.guncelle({saat:22}); WORLD.isinlan('bakkal')"); pg.wait_for_timeout(1800); pg.screenshot(path='test/b3_bakkal_gece.png')
    pg.evaluate("WORLD.guncelle({saat:9})")
    # akşam ekranı (bahis etiketleri)
    pg.evaluate("WORLD.isinlan('ev')"); pg.wait_for_timeout(800); pg.keyboard.press('e'); pg.wait_for_timeout(400)
    if pg.locator('#bina.on [data-x=bitir]').count():
        pg.click('#bina.on [data-x=bitir]'); pg.wait_for_timeout(300)
        if pg.locator('#ov.on .primary').count() and pg.locator('#ov.on h2').inner_text().startswith('Akşama'): pg.locator('#ov.on .primary').click(); pg.wait_for_timeout(400)
        for i in range(6):
            if pg.locator('#ov.on [data-x=atla]').count(): pg.click('#ov.on [data-x=atla]'); pg.wait_for_timeout(300); break
            if pg.locator('#ov.on .rep').count(): pg.locator('#ov.on .rep').first.click(); pg.wait_for_timeout(400)
        pg.screenshot(path='test/b4_aksam_bahis.png')
    print('ERR', errs[:6] or 'none'); b.close()
