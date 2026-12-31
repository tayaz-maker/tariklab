"""v15 sahneleri: açılış ekranı ve film, düello, olay mekânları, sonlar, sonuç kartı, hava, hata dayanıklılığı."""
import json, sys
from ortak import *
from playwright.sync_api import sync_playwright

errs, hata = [], []


def bak(ad, kosul):
    print(('tamam ' if kosul else 'HATA  ') + ad, flush=True)
    if not kosul:
        hata.append(ad)


def overlay_handlers(pg):
    session = pg.context.new_cdp_session(pg)
    try:
        return session.send('Runtime.evaluate', {
            'expression': "(getEventListeners(document.querySelector('#ov')).pointerdown || []).length",
            'includeCommandLineAPI': True,
        })['result']['value']
    finally:
        session.detach()


def gune_gec(pg):
    for _ in range(12):
        if not pg.locator('#ov.on').count():
            return
        d = pg.locator('#ov.on [data-a=gunbasla]')
        (d if d.count() else pg.locator('#ov.on button:not([disabled])')).first.click()
        pg.wait_for_timeout(200)


def dueloya(pg):
    gune_gec(pg)
    aksama_gec(pg, 500)
    if pg.locator('#ov.on [data-x=atla]').count():
        pg.click('#ov.on [data-x=atla]')
    pg.click('#ov.on [data-c=d]')
    pg.wait_for_timeout(300)


def ustte(pg, secici):
    """Düğmenin ortasına dokunulsa gerçekten o düğmeye mi gelir? (ekran dışı, kırpılmış ya da örtülü değil)"""
    return pg.evaluate("""s => [...document.querySelectorAll('#ov.on ' + s)].map((b) => { const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && (e === b || b.contains(e)); })""", secici)


D = "() => { const D = ADX_SAHNE.veri({}).D; return D && { t: D.t, x: D.o.x, y: D.o.y, v: D.vurus, n: D.toplam, bitti: D.bitti, sakin: D.sakin, m: ADX_DUELLO.carpan(D) }; }"
kayma = open('araclar/cikti/kayma.json').read()

with sync_playwright() as p:
    b = tarayici(p)

    # --- açılış ekranı ve film
    pg = sayfa(b, errs)
    pg.goto(URL)
    pg.wait_for_timeout(700)
    bak('giriş sahnesi açık', pg.evaluate("ADX_SAHNE.acikMi('giris') && document.body.classList.contains('sahneli')"))
    bak('başlık ekran okuyucuda var', pg.locator('.end h1').inner_text().strip().upper().startswith('ADD'))
    pg.click('[data-a=film]')
    pg.wait_for_timeout(300)
    n = 0
    while pg.locator('#ov.on [data-x=ileri]').count() and n < 9:
        pg.click('[data-x=ileri]')
        pg.wait_for_timeout(120)
        n += 1
    bak('film beş planda bitip menüye döner', n == 5 and pg.locator('[data-a=yeni]').count() == 1)
    pg.close()
    pg = b.new_page(viewport={'width': 390, 'height': 844})
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script("try{localStorage.setItem('addicted_18','1')}catch(e){}")
    pg.goto(URL)
    pg.wait_for_timeout(500)
    pg.click('[data-a=hizli]')
    pg.wait_for_timeout(400)
    bak('ilk oyunda film kendiliğinden açılır', pg.evaluate("ADX_SAHNE.acikMi('film')"))
    pg.click('[data-x=atla]')
    pg.wait_for_timeout(300)
    bak('Geç sabaha götürür', pg.locator('[data-a=gunbasla]').count() == 1)
    bak('the delayed morning listens for a backdrop tap', overlay_handlers(pg) == 1)
    pg.click('[data-a=gunbasla]')
    pg.wait_for_timeout(400)
    gune_gec(pg)
    pg.wait_for_timeout(300)
    bak('starting the day releases the backdrop listener', overlay_handlers(pg) == 0)
    bak('gün başlayınca sahne kapanır', not pg.evaluate("document.body.classList.contains('sahneli') || !!WORLD.durdu"))
    pg.close()

    # --- düello: klavye, isabet, bitiş
    pg = sayfa(b, errs)
    kayitla_ac(pg, kayma)
    dueloya(pg)
    bak('düello sahnesi açık', pg.evaluate("ADX_SAHNE.acikMi('duello')"))
    d0 = pg.evaluate(D)
    pg.wait_for_timeout(700)
    bak('dokunmadan başlamaz', pg.evaluate(D)['t'] == 0)
    pg.keyboard.press('Space')
    pg.wait_for_timeout(500)
    bak('boşluk başlatır, atlamaz', pg.locator('#skip').count() == 1 and pg.evaluate(D)['t'] > 0)
    pg.keyboard.down('ArrowLeft')
    pg.wait_for_timeout(500)
    pg.keyboard.up('ArrowLeft')
    bak('sol ok sola götürür', pg.evaluate(D)['x'] < d0['x'] - 12)
    pg.keyboard.down('d')
    pg.wait_for_timeout(700)
    pg.keyboard.up('d')
    bak('D sağa götürür', pg.evaluate(D)['x'] > d0['x'] - 10)
    pg.wait_for_selector('#ov.on .res', timeout=30000)
    son = pg.evaluate(D)
    m = float(pg.locator('#ov.on .res').inner_text().replace('x', ''))
    bak(f'düello biter, çarpan aralıkta ({m})', 0.6 <= m <= 1.4 and son['bitti'] and abs(son['m'] - m) < 0.011)
    pg.click('#ov.on .primary')
    pg.wait_for_timeout(300)
    bak('gecenin sonucu odada', pg.evaluate("ADX_SAHNE.acikMi('aksam')"))
    pg.close()

    # --- düello: dokunma, sakin mod, atlama
    pg = sayfa(b, errs, mobil=True)
    kayitla_ac(pg, kayma)
    dueloya(pg)
    pg.click('#sakin')
    bak('sakin mod açılır ve saklanır', pg.evaluate(D)['sakin'] and pg.evaluate("localStorage.getItem('addicted_sakin')") == '1')
    pg.evaluate("""() => { const o = document.querySelector('#ov'), e = (t, x, y, h) => (h || o).dispatchEvent(new PointerEvent(t, { pointerId: 3, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true }));
      e('pointerdown', 200, 420); let i = 0; const k = setInterval(() => { i++; e('pointermove', 200 + i * 6, 420, window); if (i > 14) clearInterval(k); }, 25); }""")
    pg.wait_for_timeout(900)
    bak('parmak sağa kayınca ışık sağa gider', pg.evaluate(D)['x'] > 78)
    pg.click('#skip')
    pg.wait_for_timeout(200)
    bak('atlama x0.80', '0.80' in pg.locator('#ov.on .res').inner_text())
    pg.close()

    # --- sonsuz gece ve son albümü
    pg = sayfa(b, errs)
    pg.goto(URL)
    pg.wait_for_timeout(400)
    pg.click('[data-a=sonsuz]')
    pg.wait_for_timeout(300)
    pg.keyboard.press('Space')
    pg.wait_for_timeout(400)
    pg.evaluate("() => { const D = ADX_SAHNE.veri({}).D; D.t = 30; D.can = 1; }")
    pg.wait_for_selector('#ov.on [data-x=yine]', timeout=40000)
    r = pg.evaluate("JSON.parse(localStorage.getItem('addicted_rekor') || '{}')")
    bak(f'sonsuz gece biter ve rekor yazar ({r})', r.get('skor', 0) > 300 and r.get('dalga', 0) >= 4)
    pg.click('[data-x=geri]')
    pg.wait_for_timeout(200)
    bak('menüde rekor görünür', str(r.get('skor')) in pg.locator('[data-a=sonsuz]').inner_text())
    # açılırken yazılır: yazıp hemen yenileyince Chrome son yazılanı bazen kaybediyor (ortak.py: kayitla_ac)
    pg.add_init_script("try { localStorage.setItem('addicted_basarim', JSON.stringify({ acik: [], maddeler: [], sonlar: ['temiz', 'olum'] })); } catch (e) { /* yok */ }")
    pg.reload()
    pg.wait_for_timeout(400)
    pg.click('[data-a=album]')
    pg.wait_for_timeout(500)
    bak('albümde yaşanan sonlar açık, diğerleri kapalı', pg.locator('.gk:not(.kapali)').count() == 2 and pg.locator('.gk.kapali').count() == 10)
    pg.click('[data-g=temiz]')
    pg.wait_for_timeout(300)
    bak('tablo tam ekran açılır', pg.evaluate("ADX_SAHNE.acikMi('son')"))
    pg.click('#ov.on .primary')
    pg.wait_for_timeout(200)
    pg.click('[data-x=bsr]')
    pg.wait_for_timeout(200)
    bak('albümden başarımlara gidilir', pg.locator('.bs').count() == 22)
    pg.click('[data-x=kapat]')
    pg.wait_for_timeout(200)
    pg.click('[data-x=geri]')
    pg.wait_for_timeout(200)
    bak('albümden menüye dönülür', pg.locator('[data-a=yeni]').count() == 1)
    pg.close()

    # --- seçim ekranları: kadro, hedef, geçmiş, huy
    pg = sayfa(b, errs, mobil=True)
    pg.goto(URL)
    pg.wait_for_timeout(500)
    pg.click('[data-a=yeni]')
    pg.wait_for_timeout(500)
    bak('kadroda on iki yüz ve sahnesi', pg.locator('.kd[data-m] canvas').count() == 12 and pg.evaluate("ADX_SAHNE.acikMi('kadro')"))
    pg.click('[data-m=eroin]')
    pg.wait_for_timeout(200)
    bak('kareye dokunmak yalnız gösterir', pg.evaluate("ADX_SAHNE.veri({}).madde") == 'eroin' and pg.locator('.kd[data-m]').count() == 12 and 'Eroin' in pg.locator('#kdet').inner_text())
    bak('Devam ekranda', ustte(pg, '[data-x=sec]') == [True])
    pg.click('[data-m=eroin]')
    pg.wait_for_timeout(400)
    bak('seçili kareye dokunmak onaylar', pg.locator('.kd[data-h]').count() == 7)
    for h in [d.get_attribute('data-h') for d in pg.locator('.kd[data-h]').all()]:
        if pg.locator(f'[data-h={h}]').get_attribute('aria-pressed') != 'true':
            pg.click(f'[data-h={h}]')
        pg.wait_for_timeout(250)
    bak('her hedefin sahnesi açık kalır', pg.evaluate("ADX_SAHNE.acikMi()"))
    sec(pg, '[data-h=sahne]')
    pg.click('[data-g=kurye]')
    pg.wait_for_timeout(200)
    bak('geçmiş kılığı değiştirir', pg.evaluate("WORLD.kiyafet('sen').ceket") == '#2f7f86')
    pg.click('#ov.on [data-x=sec]')
    pg.wait_for_timeout(300)
    bak('iki huy seçilmeden başlamaz', pg.locator('[data-x=basla]').is_disabled() and ustte(pg, '[data-x=basla]') == [True])
    pg.click('[data-hi=okur]')
    pg.click('[data-hk=borclu]')
    pg.click('[data-x=basla]')
    pg.wait_for_timeout(500)
    gune_gec(pg)
    bak('oyunda aynı kılık sürer', pg.evaluate("WORLD.kiyafet('sen').ceket") == '#2f7f86')
    bak('sağlık düşünce yüz solar, düzelince geçer', pg.evaluate("(() => { WORLD.gorunus('kurye', 15); const a = { ...WORLD.kiyafet('sen') }; WORLD.gorunus('kurye', 80); const c = WORLD.kiyafet('sen'); return a.yorgun && a.kambur && a.ten !== c.ten && !c.yorgun; })()"))
    pg.close()

    # --- karar ekranı: üç seçenek de kaydırmadan görünür
    for ad, k in (('telefon', dict(mobil=True)), ('1280x720', dict(w=1280, h=720))):
        pg = sayfa(b, errs, **k)
        kayitla_ac(pg, kayma)
        gune_gec(pg)
        aksama_gec(pg, 500)
        for _ in range(2):
            if pg.locator('#ov.on [data-s]').count():
                pg.locator('#ov.on [data-s]').first.click()
                pg.wait_for_timeout(300)
        pg.wait_for_timeout(300)
        r = ustte(pg, '[data-c]')
        bak(f'karar düğmeleri görünür ({ad}) {r}', r == [True, True, True])
        pg.close()

    # --- bütün mekânlar, sonlar ve gece etkileri hatasız çizilir
    pg = sayfa(b, errs)
    kayitla_ac(pg, kayma)
    r = pg.evaluate("""() => { const S = ADX_SAHNE, H = [], ort = { hava: 'acik', istek: 80, madde: 'alkol', eski: 'xanax', renk: [200, 120, 200], geceler: ['d', 'u'], gun: 9, cevaplar: ['HAYIR.'] };
      const de = (ad, v, b, h) => { for (const t of [0.4, 5]) try { S.resim(ad, b, h, { ...ort, ...v }, t); } catch (e) { H.push(ad + ' ' + JSON.stringify(v) + ': ' + e.message); } };
      for (const [b, h] of [[130, 150], [360, 130], [130, 281]]) { for (const y of Object.keys(S.YER)) for (const saat of [9, 23]) for (const hava of ['acik', 'yagmur', 'kar', 'sis']) de('yer', { yer: y, saat, hava, kisi: 'partner' }, b, h);
        for (const id of Object.keys(S.SON)) de('son', { id, yazi: 'DENEME', alt: 'ALT', maddeler: ['alkol', 'buz'] }, b, h);
        for (const md of Object.keys(S.ETKI)) de('aksam', { sonuc: 'u', icilen: md, madde: md }, b, h); for (const n of [7, 14, 21]) de('aksam', { sinav: n }, b, h); }
      return [H, Object.keys(S.YER).length, Object.keys(S.SON).length, Object.keys(S.ETKI).length]; }""")
    bak(f'{r[1]} mekân, {r[2]} son, {r[3]} etki çizilir {r[0][:3]}', not r[0] and r[2] == 12 and r[3] == 12)

    # --- mahalle: her saat ve hava
    gune_gec(pg)
    for d in [dict(saat=9, hava='kar'), dict(saat=14, hava='yagmur', istek=95), dict(saat=22, faz='gece', hava='sis', istek=100), dict(saat=17, hava='bulut', istek=70)]:
        pg.evaluate("d => WORLD.guncelle(Object.assign({ faz: 'gun' }, d))", d)
        pg.wait_for_timeout(500)
    bak('mahalle dört havada döner', True)

    # --- bildirim sahnenin üstünü kapatmaz
    pg.close()
    pg = sayfa(b, errs)
    kayitla_ac(pg, kayma)
    gune_gec(pg)
    aksama_gec(pg, 700)
    bak('sahnede bildirim görünmez', pg.evaluate("ADX_SAHNE.acikMi() && !document.querySelector('#toast').classList.contains('on')"))
    pg.close()

    # --- sahne çizimi bozulsa bile oyun sürer
    ayri = []
    pg = sayfa(b, ayri)
    kayitla_ac(pg, kayma)
    pg.evaluate("() => { ADX_SAHNE.SAHNE.aksam.ciz = () => { throw new Error('deneme'); }; }")
    gune_gec(pg)
    aksama_gec(pg, 700)
    bak('bozuk sahnede pencere çalışır', pg.locator('#ov.on [data-x=atla]').count() == 1 and any('deneme' in x for x in ayri))
    pg.click('#ov.on [data-x=atla]')
    bak('karar ekranı gelir', pg.locator('#ov.on [data-c=d]').count() == 1)
    pg.close()

    # --- hareket azaltma tercihi
    cx = b.new_context(reduced_motion='reduce', viewport={'width': 390, 'height': 844})
    pg = cx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script("try{localStorage.setItem('addicted_18','1')}catch(e){}")
    pg.goto(URL)
    pg.wait_for_timeout(400)
    pg.click('[data-a=hizli]')
    pg.wait_for_timeout(300)
    bak('reduced motion does not install a delay listener', overlay_handlers(pg) == 0)
    bak('hareket azaltmada film yok, pencere beklemez', pg.locator('[data-a=gunbasla]').count() == 1 and not pg.evaluate("document.querySelector('#ov').classList.contains('gecik')"))
    cx.close()

    # --- son ekranı, sonuç kartı, bitmiş kayda dönüş
    pg = sayfa(b, errs)
    s = json.loads(open('araclar/cikti/bitti.json').read())
    kayitla_ac(pg, json.dumps(s))
    bak('bitmiş hayat menüden açılır', pg.evaluate("ADX_SAHNE.acikMi('son')"))
    pg.click('[data-a=kart]')
    pg.wait_for_timeout(500)
    bak('replacing the ending releases the backdrop listener', overlay_handlers(pg) == 0)
    bak('sonuç kartı çizilir', pg.evaluate("() => { const i = document.querySelector('.kartw img'); return i.naturalWidth === 1080 && i.naturalHeight === 1350 && i.src.length > 9000; }"))
    pg.click('[data-x=geri]')
    pg.wait_for_timeout(300)
    pg.click('[data-a=yeni]')
    pg.wait_for_timeout(300)
    bak('yeni hayat madde seçimine gider', pg.locator('.kd[data-m]').count() == 12)
    pg.close()
    b.close()

print('errors:', sorted(set(errs)) or 'none')
print('kalan:', hata or 'yok')
sys.exit(1 if errs or hata else 0)
