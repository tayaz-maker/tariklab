import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
from playwright.sync_api import sync_playwright
url=(KOK/'dist'/'index.html').as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1440,'height':900})
    pg.add_init_script("try{localStorage.setItem('addicted_18','1')}catch(e){}"); pg.goto(url); pg.wait_for_timeout(300)
    pg.click('[data-a=yeni]'); pg.click('#ov.on [data-k=sokak]'); pg.wait_for_timeout(150); pg.click('#ov.on [data-m=kokain]'); pg.locator('#ov.on [data-h]').first.click(); pg.wait_for_timeout(200); pg.locator('#ov.on [data-hi]').first.click(); pg.locator('#ov.on [data-hk]').first.click(); pg.locator('#ov.on [data-x=basla]').click(); pg.wait_for_timeout(200)
    while pg.locator('#ov.on').count(): pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(150)
    pg.evaluate("WORLD.isinlan('sosyal'); WORLD.guncelle({saat:19})"); pg.wait_for_timeout(800)
    fps = lambda: pg.evaluate("new Promise(r=>{let n=0;const s=performance.now();function f(){n++; if(performance.now()-s<2000) requestAnimationFrame(f); else r(n/2);} requestAnimationFrame(f);})")
    print('hepsi', fps())
    for k in ['gren','ton','isik','karakter']:
        pg.evaluate(f"WORLD.Q.{k}=false"); print('-',k, fps()); pg.evaluate(f"WORLD.Q.{k}=true")
    pg.evaluate("Object.keys(WORLD.Q).forEach(k=>WORLD.Q[k]=false)"); print('hicbiri', fps())
    b.close()
