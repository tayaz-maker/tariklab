import pathlib, os; KOK=pathlib.Path(__file__).resolve().parents[1]; os.chdir(KOK)
import sys, random
from playwright.sync_api import sync_playwright
from ortak import sec, telefon, telefon_kapat
url = (KOK/'dist'/'index.html').as_uri()
errs = []
strategy = sys.argv[1] if len(sys.argv) > 1 else 'mix'
shots = '--shots' in sys.argv
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'), args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': 1440, 'height': 900})
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
    pg.add_init_script("try{localStorage.setItem('addicted_18','1');localStorage.setItem('addicted_film','1')}catch(e){}"); pg.goto(url)
    pg.wait_for_timeout(300)
    if shots: pg.screenshot(path='test/01_intro.png')
    pg.click('[data-a=yeni]')
    madde = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else 'esrar'
    if shots: pg.wait_for_timeout(300); pg.screenshot(path='test/11_madde.png')
    sec(pg, f'[data-m={madde}]')
    rnd = random.Random(3)
    steps = 0; days = set(); ends = None
    while steps < 900:
        steps += 1
        ov = pg.locator('#ov.on .modal')
        if ov.count():
            txt = ov.inner_text()
            for kare in ('data-h', 'data-g'):
                L = pg.locator(f'#ov.on .kd[{kare}]')
                if L.count(): sec(pg, f"[{kare}={L.nth(rnd.randrange(L.count())).get_attribute(kare)}]"); break
            else: kare = None
            if kare: continue
            if pg.locator('#ov.on [data-hi]').count():
                pg.locator('#ov.on [data-hi]').nth(rnd.randrange(5)).click(); pg.locator('#ov.on [data-hk]').nth(rnd.randrange(5)).click()
                if shots: pg.screenshot(path='test/13_karakter.png')
                pg.locator('#ov.on [data-x=basla]').click(); continue
            if shots and pg.locator('#ov.on .zar').count() and 'zar' not in days: pg.wait_for_timeout(300); pg.screenshot(path='test/14_zar.png'); days.add('zar')
            # bazen karakter ekranını aç
            if pg.locator('#ov.on .kar').count(): pg.locator('#ov.on [data-x=kapat]').click(); continue
            if pg.locator('#ov.on .end h1').count() and pg.locator('#ov.on [data-a=yeni]').count() and 'YEN' in txt.upper() and 'HAYAT' in txt.upper():
                ends = pg.locator('#ov.on .end h1').inner_text(); break
            # mini-game skip
            if pg.locator('#ov.on #skip').count():
                if 'd1' not in days and pg.locator('#ov.duel').count():
                    # ilk düelloyu kısa süre gerçekten oyna
                    for tus in ('ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'): pg.keyboard.down(tus); pg.wait_for_timeout(260); pg.keyboard.up(tus)
                    if shots: pg.screenshot(path='test/04_duello.png')
                    days.add('d1')
                pg.click('#ov.on #skip'); continue
            if pg.locator('#ov.on [data-s]').count():
                if shots and 'konus' not in days: pg.wait_for_timeout(1200); pg.screenshot(path='test/12_aksam_konus.png'); days.add('konus')
                o = pg.locator('#ov.on [data-s]'); o.nth(rnd.randrange(o.count())).click(); continue
            if pg.locator('#ov.on .chat').count() and pg.locator('#ov.on .rep[data-i]').count():
                if shots and 'dlg' not in days: pg.screenshot(path='test/13_diyalog.png'); days.add('dlg')
                o = pg.locator('#ov.on .rep[data-i]'); o.nth(rnd.randrange(o.count())).click(); continue
            if pg.locator('#ov.on [data-c]').count():
                dk = pg.locator('#day').inner_text()
                if dk not in days and pg.locator('#ov.on [data-x=ne]').count():
                    days.add(dk)
                    if rnd.random() < 0.35:
                        if not pg.locator('#ov.on [data-mk]').count(): pg.click('#ov.on [data-x=ne]'); pg.wait_for_timeout(100)
                        mk = pg.locator('#ov.on [data-mk]'); mk.nth(1 + rnd.randrange(mk.count() - 1)).click(); pg.wait_for_timeout(150)
                        if shots and 'mix' not in days: pg.screenshot(path='test/15_karisim.png'); days.add('mix')
                        continue
                if shots and 'aks2' not in days: pg.screenshot(path='test/14_aksam_karar.png'); days.add('aks2')
                if shots and 'aks' not in days: pg.wait_for_timeout(1500); pg.screenshot(path='test/03_aksam.png'); days.add('aks')
                c = {'diren':'d','maske':'k','mix':rnd.choice('ddk')}[strategy]
                pg.click(f'#ov.on [data-c={c}]'); continue
            btns = pg.locator('#ov.on button:not([disabled])')
            if pg.locator('#ov.on [data-i]').count():
                opts = pg.locator('#ov.on [data-i]:not([disabled])')
                if shots and 'olay' not in days: pg.screenshot(path='test/06_olay.png'); days.add('olay')
                opts.nth(rnd.randrange(opts.count())).click(); continue
            if shots and 'Günün dökümü' in txt and 'gece' not in days: pg.screenshot(path='test/05_gece.png'); days.add('gece')
            if pg.locator('#ov.on [data-a=sabahkul]').count():
                if shots and 'sabahkul' not in days: pg.screenshot(path='test/16_sabah.png'); days.add('sabahkul')
                pg.click('#ov.on [data-a=sabahkul]' if rnd.random() < 0.3 else '#ov.on [data-a=gunbasla]'); continue
            btns.first.click(); continue
        # day phase (oyun dünyası)
        if pg.evaluate("document.querySelector('#phonebadge').textContent.trim()").isdigit() and rnd.random() < 0.6:
            telefon(pg, 'mesaj'); reps = pg.locator('#phone .rep:not([disabled])')
            if reps.count(): reps.nth(rnd.randrange(reps.count())).click(); pg.wait_for_timeout(60)
            telefon_kapat(pg); continue
        if rnd.random() < 0.12:  # telefondan bir iş: ara, sat, havale, kupon, kurye, yaz
            telefon(pg, rnd.choice(['rehber', 'banka', 'ilan', 'bahis', 'is', 'saglik', 'akis', 'siparis'])); q = pg.locator('#phone .act:not([disabled]), #phone .go2:not([disabled])')
            if q.count(): q.nth(rnd.randrange(q.count())).click(); pg.wait_for_timeout(120)
            telefon_kapat(pg); continue
        if pg.locator('#bina.on .act').count() and pg.evaluate("document.querySelector('#bina .ben').textContent").split('/')[0].strip()[-1] != '0':
            acts = pg.locator('#bina.on .act'); acts.nth(rnd.randrange(acts.count())).click(); pg.wait_for_timeout(150); continue
        en = pg.evaluate("document.querySelectorAll('#saat .pips i.on').length")
        if en > 0 and rnd.random() < 0.85:
            if pg.locator('#bina.on').count(): pg.click('#bina.on [data-x=kapat]')
            yer = rnd.choice(['ev','is','sosyal','destek','park','riskli'])
            pg.evaluate(f"WORLD.isinlan('{yer}')"); pg.wait_for_timeout(120); pg.keyboard.press('e'); pg.wait_for_timeout(120)
            if shots and 'map' not in days and pg.locator('#bina.on').count(): pg.screenshot(path='test/02_gun.png'); days.add('map')
            if not pg.locator('#bina.on').count():
                pg.evaluate("WORLD.isinlan('ev')"); pg.wait_for_timeout(100); pg.click('#go'); pg.wait_for_timeout(600)
            continue
        if pg.locator('#bina.on').count(): pg.click('#bina.on [data-x=kapat]')
        pg.evaluate("WORLD.isinlan('ev')"); pg.wait_for_timeout(100); pg.click('#go'); pg.wait_for_timeout(700)
    if shots: pg.screenshot(path='test/07_son.png')
    st = pg.evaluate("JSON.parse(localStorage.getItem('addicted_kayit_v3')||'null')")
    print('madde', madde, 'strategy', strategy, 'steps', steps, 'END:', ends, 'gun', st and st['gun'], 'rutbe', st and st['rutbe'])
    # reload persistence check
    pg.reload(); pg.wait_for_timeout(300)
    print('reload intro buttons:', pg.locator('#ov.on button').all_inner_texts())
    # mobile
    if shots:
        m = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        m.add_init_script("try{localStorage.setItem('addicted_18','1');localStorage.setItem('addicted_film','1')}catch(e){}"); m.goto(url); m.wait_for_timeout(300); m.click('[data-a=yeni]'); m.wait_for_timeout(200); sec(m, '[data-m=kokain]')
        sec(m, '[data-h]'); sec(m, '[data-g]'); m.locator('#ov.on [data-hi]').first.click(); m.locator('#ov.on [data-hk]').first.click(); m.locator('#ov.on [data-x=basla]').click(); m.wait_for_timeout(200); m.click('#ov.on .primary'); m.wait_for_timeout(200)
        m.wait_for_timeout(300)
        m.screenshot(path='test/08_mobil.png', full_page=True)
    print('ERRORS:', errs[:20] if errs else 'none')
    b.close()
