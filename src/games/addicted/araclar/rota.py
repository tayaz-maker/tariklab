import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
from playwright.sync_api import sync_playwright
url=(KOK/'dist'/'index.html').as_uri(); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1440,'height':900}); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("try{localStorage.setItem('addicted_18','1');localStorage.setItem('addicted_film','1')}catch(e){}"); pg.goto(url); pg.wait_for_timeout(800)
    pg.click('[data-a=hizli]'); pg.wait_for_timeout(600); pg.click('#ov.on [data-a=gunbasla]'); pg.wait_for_timeout(500)
    while pg.locator('#ov.on').count(): pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(250)
    pg.evaluate("window.__b=[]; const o=WORLD.cb.bolge; WORLD.cb.bolge=(y)=>{window.__b.push(y); o(y);}")
    for hedef in ['is','destek','park','ev','sosyal','ev','riskli','ev']:
        pg.evaluate(f"WORLD.git('{hedef}', ()=>{{window.__v='{hedef}'}})");
        for i in range(60):
            pg.wait_for_timeout(500)
            if pg.evaluate("window.__v")==hedef: break
        if pg.locator('#bina.on [data-x=kapat]').count(): pg.click('#bina.on [data-x=kapat]')
        print(hedef, '→ geçilen bölgeler:', pg.evaluate("window.__b.splice(0)"), '| istek', pg.evaluate("document.querySelector('[data-k=istek] b').innerText"))
    pg.screenshot(path='test/rota.png')
    print('ERR', errs[:3] or 'none'); b.close()
