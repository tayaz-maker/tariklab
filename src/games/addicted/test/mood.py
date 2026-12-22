import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
from playwright.sync_api import sync_playwright
url=(KOK/'dist'/'index.html').as_uri()
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1440,'height':900})
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("try{localStorage.setItem('addicted_18','1')}catch(e){}"); pg.goto(url); pg.click('[data-a=yeni]'); pg.click('#ov.on .primary'); pg.wait_for_timeout(300)
    st=pg.evaluate("JSON.parse(localStorage.getItem('addicted_kayit_v2'))")
    st['istek']=86; st['hava']='yagmur'; st['faz']='gun'; st['gun']=9
    pg.evaluate("s=>localStorage.setItem('addicted_kayit_v2',JSON.stringify(s))", st)
    pg.reload(); pg.click('[data-a=devam]'); pg.wait_for_timeout(9500)
    pg.screenshot(path='test/10_yagmur_istek.png')
    print('errors', errs or 'none')
    b.close()
