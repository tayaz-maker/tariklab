"""Yaş kapısı, siteye dönüş, Nasıl oynanır ve ses, titreşim kuralı. python3 test/kapi.py

Oyunu TarikLab'daki yoluyla (/games/clocked/) küçük bir sunucudan, hem tek başına hem site çerçevesinde açar.
"""
import asyncio, http.server, re, threading
from pathlib import Path
from playwright.async_api import async_playwright

KOK = Path(__file__).resolve().parents[1]
KABUK = ('<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>body{margin:0;height:100dvh;display:flex;flex-direction:column}'
         'div{height:44px;flex:none}iframe{flex:1;border:0;min-height:0}</style><div>site</div><iframe src="/games/clocked/index.html" allow="fullscreen; gamepad"></iframe>')


class Sunucu(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path in ('/', '/oyna/clocked'):
            govde = (KABUK if self.path != '/' else '<!doctype html><title>Raf</title>').encode()
            self.send_response(200); self.send_header('content-type', 'text/html; charset=utf-8'); self.end_headers(); self.wfile.write(govde)
        else:
            super().do_GET()

    def translate_path(self, yol):
        return str(KOK / 'oyun' / yol.split('?')[0].removeprefix('/games/clocked/'))

    def log_message(self, *_):
        pass


def kaynak():
    metin = {p.name: p.read_text(encoding='utf8') for p in (KOK / 'oyun').iterdir() if p.suffix in ('.js', '.html', '.css')}
    for ad, m in metin.items():
        assert not re.search(r'new\s+Audio\s*\(|<audio|<video|speechSynthesis|\bautoplay\b|data:audio', m), ad
        assert ad == 'ses.js' or not re.search(r'AudioContext|createOscillator\s*\(', m), ad + ' ses motoruna dokunuyor'
        assert ad in ('ayar.js', 'ayar-panel.js') or 'vibrat' not in m, ad + ' titreşime dokunuyor'
    assert metin['ses.js'].count('new A()') == 1
    # Titreşim kapalı gelir ve tek yerden, ayara bakarak çalışır.
    assert metin['ayar.js'].count('navigator.vibrate(') == 1 and 'titresim:false' in metin['ayar.js']
    assert 'navigator.vibrate(' not in metin['ayar-panel.js']


async def main():
    kaynak()
    sv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Sunucu)
    threading.Thread(target=sv.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{sv.server_address[1]}'
    async with async_playwright() as p:
        b = await p.chromium.launch()
        hata = []
        for w, h in ((390, 632), (320, 568), (750, 340), (1280, 720)):
            cx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 800)
            pg = await cx.new_page()
            pg.on('pageerror', lambda e: hata.append(str(e)))
            await pg.goto(url + '/oyna/clocked')
            f = next(x for x in pg.frames if 'games/clocked' in x.url)
            await f.locator('#yasEvet').wait_for()
            assert not await f.locator('#eveDon').is_visible(), 'Çerçevede iki dönüş yolu'
            # Kapı kapalıyken arkadaki hiçbir düğmeye fareyle ya da klavyeyle varılmaz, ses başlamaz.
            for _ in range(8):
                await pg.keyboard.press('Tab')
                o = await f.evaluate("(e=>!e||e===document.body||e.closest('#yasKapisi')||e.contains($('yasKapisi'))?'':e.id||e.tagName)(document.activeElement)")
                assert not o, 'Klavye kapının arkasına geçti: ' + o
            await pg.keyboard.press('Escape')
            assert await f.evaluate("mod==='baslik' && !!$('yasKapisi') && !Ses.ac"), 'Kapı kendiliğinden açıldı ya da ses başladı'
            sig = "()=>[...document.querySelectorAll('button,a,input')].filter(x=>{const r=x.getBoundingClientRect();return r.width&&!x.closest('[inert]')&&(r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight+1||r.top<-1||x.scrollWidth>x.clientWidth+1||r.height<37)}).map(x=>x.id+' '+x.getBoundingClientRect().bottom+'/'+innerHeight)"
            assert not (t := await f.evaluate(sig)), ('kapı', w, t)
            await f.locator('#yasEvet').click()
            assert not await f.locator('#yasKapisi').count() and not (t := await f.evaluate(sig)), ('kapak', w, t)
            assert await f.evaluate("!Ses.ac"), 'Ses oyuna başlamadan açıldı'
            await f.locator('#nasilAna').click()
            r = await f.evaluate("({b:[...document.querySelectorAll('#nasil h3')].map(x=>x.textContent),m:$('nasilSayfa').textContent,t:$('nasilSayfa').scrollWidth-$('nasilSayfa').clientWidth,s:[fmt(DENGE.INSTALL),fmt(DENGE.LOAN_BACK),fmt(DENGE.BRIDGE),fmt(ONERI_KARDES.odunc),P1.gun+' gün',ONERI_DAIRE.ilk+'. gün']})")
            assert len(r['b']) == 8 and r['t'] <= 0 and all(x in r['m'] for x in r['s']) and not re.search('undefined|NaN|null', r['m']), r
            await pg.keyboard.press('Escape')
            assert not await f.evaluate("$('nasil').open")
            await pg.reload()
            f = next(x for x in pg.frames if 'games/clocked' in x.url)
            await f.locator('#basla').wait_for()
            assert not await f.locator('#yasKapisi').count(), 'Yaş ikinci kez soruldu'
            await cx.close()
        # "Doldurmadım" bütün sayfayı siteye döndürür, onay yazılmaz.
        cx = await b.new_context(); pg = await cx.new_page()
        await pg.goto(url + '/oyna/clocked')
        await next(x for x in pg.frames if 'games/clocked' in x.url).locator('#yasHayir').click()
        await pg.wait_for_url(url + '/')
        assert await pg.evaluate("localStorage.getItem('clocked-yas')") is None
        # Tek başına açılan sayfada dönüş yolu görünür. Eski ayarlar olduğu gibi okunur.
        await pg.evaluate("localStorage.setItem('clocked-ayarlar', JSON.stringify({boy:2,titresim:true,sert:false}))")
        pg.on('pageerror', lambda e: hata.append(str(e)))
        await pg.goto(url + '/games/clocked/index.html')
        await pg.locator('#yasEvet').click()
        assert await pg.locator('#eveDon').is_visible() and await pg.evaluate("Ayar.deger.boy===2 && Ayar.deger.sert===false && Ayar.deger.titresim===true")
        # Duraklatmadan açılan yardım oyunu yürütmez.
        await pg.click('#basla'); await pg.wait_for_function("mod==='oyun'")
        assert await pg.evaluate("!!Ses.ac"), 'Ses başlamadı'
        await pg.evaluate('duraklat(true)')
        await pg.locator('#nasilDurak').click()
        t = await pg.evaluate('G.t'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        assert await pg.evaluate("durak && !$('nasil').open") and t == await pg.evaluate('G.t'), 'Yardım kapanınca oyun yürüdü'
        # Sesi kapatan bir daha sormadan sessiz kalır: ses hiç kurulmaz, açınca o an başlar.
        await pg.locator('#durak .sesB').click()
        await pg.reload(); await pg.wait_for_timeout(300)
        assert 'kapalı' in await pg.locator('.sesB').first.text_content()
        await pg.click('#basla')
        if await pg.locator('#sekme button').count(): await pg.evaluate("document.querySelector('#sekme[open] button')?.click()")
        await pg.wait_for_function("mod==='oyun'")
        assert await pg.evaluate("!Ses.ac"), 'Kapalı ses yine kuruldu'
        await pg.evaluate("sesDugme()")
        assert await pg.evaluate("!!Ses.ac && Ses.acik && JSON.parse(localStorage['clocked-ses-1']).acik"), 'Ses geri açılmadı'
        assert not hata, hata
        await b.close()
    sv.shutdown()
    print('GEÇTİ · yaş kapısı, dönüş yolu, Nasıl oynanır, ses ve titreşim kuralı, dört ekran')


if __name__ == '__main__':
    asyncio.run(main())
