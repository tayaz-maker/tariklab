import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
from playwright.sync_api import sync_playwright
from ortak import sec
url=(KOK/'dist'/'index.html').as_uri(); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1280,'height':800})
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("try{localStorage.setItem('addicted_18','1');localStorage.setItem('addicted_film','1')}catch(e){}"); pg.goto(url); pg.wait_for_timeout(300)
    pg.click('[data-a=yeni]'); sec(pg, '[data-m=alkol]'); sec(pg, '[data-h]'); pg.wait_for_timeout(200); sec(pg, '[data-g]'); pg.locator('#ov.on [data-hi]').first.click(); pg.locator('#ov.on [data-hk]').first.click(); pg.locator('#ov.on [data-x=basla]').click(); pg.wait_for_timeout(200)
    while pg.locator('#ov.on').count(): pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(150)
    pg.evaluate("""WORLD.npcAyarla([{id:'partner',x:4,y:11,ad:'Deniz',rol:'sevgilin',bag:58},{id:'kaan',x:8,y:11,ad:'Kaan',rol:'eski kafa arkadaşı',bag:65,not:true},{id:'sponsor',x:2,y:11,ad:'Hasan abi',rol:'sponsorun',bag:45},{id:'emre',x:10,y:10,ad:'Emre',rol:'iş arkadaşı',bag:50},{id:'is',x:9,y:12,ad:'Selin Hanım',rol:'müdürün',bag:50},{id:'satici',x:1,y:12,ad:'Cemo',rol:'torbacı'}]); WORLD.isinlan('ev'); WORLD.guncelle({saat:11,istek:70})""")
    pg.wait_for_timeout(2600); pg.screenshot(path='test/74_kadro.png')
    print('ERR', errs[:5] or 'none'); b.close()
