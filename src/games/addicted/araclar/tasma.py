import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
from playwright.sync_api import sync_playwright
import sys; sys.path.insert(0, str(KOK/'test')); from ortak import UYGULAMALAR, telefon, telefon_kapat
import json
url=(KOK/'dist'/'index.html').as_uri()
VP=[(320,568),(360,640),(375,667),(390,844),(412,915),(540,720),(768,1024),(1024,768),(1280,720),(1440,900),(1920,1080),(844,390)]
JS="""() => { const w=innerWidth; const bad=[]; for(const el of document.querySelectorAll('#ov.on .modal *, #bina.on *, .hud *, #toast.on')){ const r=el.getBoundingClientRect(); if(r.width<1||r.height<1) continue; if(r.right>w+1.5||r.left<-1.5){ const cs=getComputedStyle(el); if(cs.position==='fixed'&&cs.pointerEvents==='none') continue; bad.push((el.className||el.tagName)+':'+Math.round(r.left)+'-'+Math.round(r.right)); } } return {sw:document.documentElement.scrollWidth,w,bad:bad.slice(0,5)}; }"""
out=[]; errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
    for (W,H) in VP:
        mob=W<700
        pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=2 if mob else 1,is_mobile=mob,has_touch=mob)
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto(url); pg.wait_for_timeout(700)
        def chk(ad):
            r=pg.evaluate(JS)
            if r['sw']>r['w']+1 or r['bad']: out.append((W,H,ad,r))
        chk('18'); pg.click('[data-x=evet]'); pg.wait_for_timeout(300); chk('menu')
        pg.click('[data-a=nasil]'); pg.wait_for_timeout(300); pg.locator('details.yg summary').first.click(); chk('yardim'); pg.locator('#ov.on .primary').click(); pg.wait_for_timeout(300)
        pg.click('[data-a=album]'); pg.wait_for_timeout(400); chk('album'); pg.click('[data-x=geri]'); pg.wait_for_timeout(200)
        pg.click('[data-a=sonsuz]'); pg.wait_for_timeout(400); chk('sonsuz'); pg.click('#skip'); pg.wait_for_timeout(300); chk('sonsuz_sonuc'); pg.click('[data-x=geri]'); pg.wait_for_timeout(200)
        pg.click('[data-a=yeni]'); pg.wait_for_timeout(300); pg.click('[data-m=buz]'); pg.wait_for_timeout(300); chk('kadro')
        for ad in ('hedef','gecmis','huy'): pg.click('#ov.on [data-x=sec]'); pg.wait_for_timeout(300); chk(ad)
        pg.click('[data-hi=sosyal]'); pg.click('[data-hk=borclu]'); pg.wait_for_timeout(200); chk('huy2')
        for _ in range(4): pg.click('#ov.on [data-x=geri]'); pg.wait_for_timeout(200)
        pg.click('[data-a=hizli]'); pg.wait_for_timeout(500); chk('film'); pg.click('#ov.on [data-x=atla]'); pg.wait_for_timeout(3300); chk('sabah')
        pg.click('#ov.on [data-a=gunbasla]'); pg.wait_for_timeout(500)
        while pg.locator('#ov.on').count(): pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(250)
        pg.wait_for_timeout(1200); chk('dunya')
        for yer in ['ev','sosyal','destek','bakkal','is']:
            pg.evaluate(f"WORLD.isinlan('{yer}')"); pg.wait_for_timeout(300); pg.keyboard.press('e'); pg.wait_for_timeout(500); chk('bina_'+yer)
            if yer=='ev':
                a=pg.locator('#bina.on .act', has_text='Dinlen')
                if a.count(): a.first.click(); pg.wait_for_timeout(500); chk('sonuc_serit')
            if pg.locator('#bina.on [data-x=kapat]').count(): pg.click('#bina.on [data-x=kapat]'); pg.wait_for_timeout(200)
        telefon(pg); chk('tel')
        for u in UYGULAMALAR: telefon(pg, u); chk('tel_'+u)
        telefon_kapat(pg)
        for u in ('nabiz','beden','nefes'):
            if u=='nabiz': pg.click('#saat'); pg.wait_for_timeout(300)
            pg.click(f'#saatb [data-sy={u}]'); pg.wait_for_timeout(150); chk('saat_'+u)
        pg.click('#saatb .x'); pg.wait_for_timeout(250)
        pg.keyboard.press('c'); pg.wait_for_timeout(400); chk('karakter')
        if pg.locator('#ov.on [data-x=kapat]').count(): pg.click('#ov.on [data-x=kapat]')
        pg.keyboard.press('m'); pg.wait_for_timeout(400); chk('harita'); pg.keyboard.press('m'); pg.wait_for_timeout(200)
        while pg.locator('#ov.on').count(): pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(250)
        pg.evaluate("WORLD.isinlan('ev')"); pg.wait_for_timeout(200); pg.evaluate("document.getElementById('go').click()"); pg.wait_for_timeout(500)
        if pg.locator('#ov.on [data-a=evet]').count(): pg.click('#ov.on [data-a=evet]')
        pg.wait_for_timeout(1200); chk('aksam')
        for i in range(2):
            if pg.locator('#ov.on [data-s]').count(): pg.locator('#ov.on [data-s]').first.click(); pg.wait_for_timeout(700)
        chk('aksam_karar')
        # karar düğmeleri görünür ve Ses figürü üstlerinde değil mi?
        r=pg.evaluate("""() => { const f=document.querySelector('.ses-fig'); const fr=f&&getComputedStyle(f).display!=='none'?f.getBoundingClientRect():null; const out=[]; for(const b of document.querySelectorAll('#ov.on [data-c]')){ const r=b.getBoundingClientRect(); if(fr && !(r.right<fr.left||r.left>fr.right||r.bottom<fr.top||r.top>fr.bottom)) out.push('ses figürü düğmeyi kapatıyor'); } return out; }""")
        if r: out.append((W,H,'ses',r))
        pg.click('#ov.on [data-c=d]'); pg.wait_for_timeout(400); chk('dalga'); pg.click('#ov.on #skip'); pg.wait_for_timeout(500); chk('dalga_sonuc')
        for i in range(8):
            if not pg.locator('#ov.on').count() or pg.locator('#ov.on [data-a=gunbasla]').count(): break
            chk('gece'+str(i)); pg.locator('#ov.on button').first.click(); pg.wait_for_timeout(450)
        chk('sabah2'); pg.close()
    b.close()
print('sorunlu:', len(out)); [print(o) for o in out[:25]]; print('hata:', errs[:5] or 'yok')
