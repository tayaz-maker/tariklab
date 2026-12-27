"""Ekran haritası, tuş şeridi, kol saati ve telefon kısayolları, akış hızı, tur. python3 test/ekran.py"""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
KOK = Path(__file__).resolve().parents[1]
URL = (KOK / 'oyun/index.html').as_uri()


async def basla(pg, tur=False):
    await pg.goto(URL)
    await pg.wait_for_function("typeof Tanit==='object'")
    if not tur:
        await pg.evaluate("localStorage.setItem('clocked-tanit','1')")
    await pg.locator('#yasEvet').click()
    await pg.locator('#basla').click()
    for _ in range(80):
        if await pg.evaluate("serbest() && iris.r>.98"):
            break
        await pg.evaluate("Panel.acik&&$('pSec').querySelector('button')?.click()")
        await pg.wait_for_timeout(200)
    assert await pg.evaluate('serbest()'), 'Sokağa çıkılamadı'


async def hiz(pg, js='G.dk'):
    a, t = await pg.evaluate(f'[{js},performance.now()]')
    await pg.wait_for_timeout(1500)
    b, u = await pg.evaluate(f'[{js},performance.now()]')
    return (b - a) / (u - t) * 1000


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); hata = []
        # Klavye
        cx = await b.new_context(viewport={'width': 1280, 'height': 676}); pg = await cx.new_page()
        pg.on('pageerror', lambda e: hata.append(str(e)))
        await basla(pg, True)
        await pg.wait_for_function('Tanit.acik')
        dk = await pg.evaluate('G.dk'); await pg.keyboard.press('KeyP'); await pg.wait_for_timeout(300)
        assert dk == await pg.evaluate('G.dk') and not await pg.evaluate("$('defterPencere').open"), 'Tur saati ya da tuşları tutmadı'
        for _ in range(6): await pg.keyboard.press('KeyE')
        assert not await pg.evaluate('Tanit.acik'), 'Tur klavyeyle bitmedi'
        serit = await pg.locator('#serit').inner_text()
        for s in ('WASD', 'SHIFT', 'P', 'Telefon', 'K', 'Saat', 'M', 'Harita'): assert s in serit, s
        for tus, sayfa in (('KeyP', 'ana'), ('KeyK', 'kol'), ('KeyM', 'atlas')):
            await pg.keyboard.press(tus)
            assert await pg.evaluate("$('defterPencere').open && $('defterPencere').dataset.sayfa") == sayfa, tus
            await pg.keyboard.press(tus)
            assert not await pg.evaluate("$('defterPencere').open"), tus + ' kapatmadı'
        for sec, sayfa in (('#mini', 'atlas'), ('#kolAc', 'kol'), ('#serit button:has-text("Telefon")', 'ana')):
            await pg.locator(sec).click()
            assert await pg.evaluate("$('defterPencere').dataset.sayfa") == sayfa, sec
            await pg.keyboard.press('Escape')
        # Harita yeri izler, yalnız okur
        kare = "$('mini').firstElementChild.toDataURL()"
        ilk = await pg.evaluate(kare); await pg.evaluate("oy.x=700"); await pg.wait_for_timeout(300)
        assert ilk != await pg.evaluate(kare), 'Harita yerinde sayıyor'
        # Akış: normalde saniyede yaklaşık .82 dakika, okurken onun üçte biri, hızlıda 1
        n = await hiz(pg); assert .74 < n < .9, n
        await pg.evaluate("Ayar.yaz('tempo','hizli')"); h = await hiz(pg); assert .92 < h < 1.08, h
        await pg.evaluate("Ayar.yaz('tempo','normal');oy.x=KAPI.bakkal.x;oy.y=KAPI.bakkal.y+4"); await pg.wait_for_timeout(200)
        assert 'Bakkala gir' in await pg.locator('#istem').inner_text() and await pg.locator('#serit .on').count() == 1
        await pg.keyboard.press('KeyE'); await pg.wait_for_function('Panel.acik && Panel.bitti', timeout=9000)
        assert 'onaylar' in await pg.locator('#pTus').inner_text()
        o = await hiz(pg); assert .22 < o < .36, o
        # Tercihler kalır, K başka işe atanırsa kısayol geri çekilir
        await pg.evaluate("Ayar.yaz('harita',false);Ayar.yaz('serit',false);Ayar.yaz('tempo','sakin');Ayar.ata('q','KeyK')")
        await pg.reload(); await pg.wait_for_function("typeof Tanit==='object'")
        assert await pg.evaluate("[Ayar.deger.harita,Ayar.deger.serit,Ayar.deger.tempo,Dakka.kolTusu()].join()") == 'false,false,sakin,false'
        await pg.locator('#devam').click(); await pg.wait_for_function('serbest()')
        assert await pg.locator('#mini').is_hidden() and await pg.locator('#serit').is_hidden() and not await pg.evaluate('Tanit.acik')
        await cx.close()
        # Dokunmatik: E ne yapacağını söyler, hiçbir düğme ötekinin üstüne binmez
        for w, hh in ((390, 587), (320, 523), (750, 295), (844, 345), (768, 979)):
            cx = await b.new_context(viewport={'width': w, 'height': hh}, has_touch=True, is_mobile=True); pg = await cx.new_page()
            pg.on('pageerror', lambda e: hata.append(str(e)))
            await basla(pg); await pg.evaluate("document.body.classList.add('dokunmatik');G.telefon??={};oy.x=KAPI.kopru.x;oy.y=KAPI.kopru.y+4"); await pg.wait_for_timeout(400)
            for q in (False, True):
                if q: await pg.evaluate("halk.push(Object.assign(new Kisi(),{x:oy.x+6,y:oy.y+4,durum:'yuru',bek:99}))"); await pg.wait_for_timeout(250)
                bilgi = await pg.evaluate("""()=>{const s=['#mini','#telefonAc','#bQ','#bK','#bE','#durB','#kolAc'].map(x=>[x,document.querySelector(x)]).filter(([,e])=>e&&!e.hidden&&e.getBoundingClientRect().width).map(([x,e])=>[x,e.getBoundingClientRect()]),o=[];
                    for(const [x,r] of s){if(r.left<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)o.push(x+' dışarıda');for(const [y,u] of s)if(x<y&&!(r.right<=u.left+1||u.right<=r.left+1||r.bottom<=u.top+1||u.bottom<=r.top+1))o.push(x+' / '+y)}return [o,$('bE').textContent]}""")
                assert not bilgi[0], (w, hh, q, bilgi[0]); assert bilgi[1] == 'Köprü gişesi', bilgi
            # Send real taps and a key press on the mobile layouts, one input per round.
            semt = {390: 'zemberek', 320: 'kumsaati', 750: 'yelkovan', 844: 'zemberek', 768: 'yelkovan'}[w]
            await pg.evaluate("""s=>{
                elle=true;G.gun=9;G.dk=480;G.t=70;G.yedi=true;Semt.gir(s);
                const m=Meslek.liste.find(m=>m.semt===s);
                Semt.durum()[m.id]={kez:1,puan:0};isYap(m.mesai);ciz();
            }""", semt)
            for i in range(3):
                assert await pg.evaluate('Meslek.acik && !Meslek.simdi.durumu.m.sonuc'), (w, hh, semt, i)
                if i == 0:
                    await pg.locator('#bE').tap(timeout=3000)
                elif i == 1:
                    await pg.touchscreen.tap(w//2, hh//2)
                else:
                    await pg.keyboard.press('KeyE')
                assert await pg.evaluate('!!Meslek.simdi.durumu.m.sonuc'), (w, hh, semt, i)
                await pg.evaluate('for(let j=0;j<80;j++)adim(1/60);ciz()')
            await cx.close()
        # Yedi günlük ilk oyun bunların hiçbirini görmez
        pg = await b.new_page(); await pg.goto(URL + '?sade=1'); await pg.wait_for_timeout(300)
        assert await pg.evaluate("typeof Ekran==='undefined'||Ekran===undefined") and not await pg.locator('#mini,#serit,#tanit').count()
        assert not hata, hata
        await b.close()
    # Elle sınıf vermeden: yaş kapısına dokunan telefonda dokunma düğmeleri hazırdır.
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width': 390, 'height': 700}, has_touch=True, is_mobile=True)).new_page()
        await pg.goto(URL); await pg.evaluate("localStorage.setItem('clocked-tanit','1')"); await pg.locator('#yasEvet').tap(); await pg.locator('#basla').tap()
        for _ in range(80):
            if await pg.evaluate('serbest() && iris.r>.98'): break
            await pg.evaluate("Panel.acik&&$('pSec').querySelector('button')?.click()"); await pg.wait_for_timeout(200)
        await pg.wait_for_timeout(300)
        assert await pg.locator('#bE').is_visible() and not await pg.locator('#serit').is_visible(), 'Telefonda klavye tuşları göründü'
        await b.close()
    print(f'GEÇTİ · harita, şerit, P/K/M, tur, akış {n:.2f} / okurken {o:.2f} / hızlı {h:.2f} dk/sn, beş dokunmatik ekran')

asyncio.run(main())
