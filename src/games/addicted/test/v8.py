from ortak import *
from playwright.sync_api import sync_playwright
errs = []
with sync_playwright() as p:
    b = tarayici(p)
    pg = sayfa(b, errs)
    pg.goto(URL); pg.wait_for_timeout(2500); pg.screenshot(path='test/60_intro.png')
    yeni_oyun(pg, 'kokain')
    for ad, yer, durum in [
        ('61_ofis', 'is', {}), ('62_ev', 'ev', {'saat': 17, 'hs': True}), ('63_meyhane_aksam', 'sosyal', {'saat': 19}),
        ('64_sokak_gece', 'riskli', {'faz': 'gece', 'istek': 80}), ('65_park', 'park', {'faz': 'gun', 'saat': 10, 'istek': 30, 'hava': 'acik'}),
        ('66_yagmur', 'destek', {'saat': 18, 'hava': 'yagmur'})]:
        git(pg, yer); pg.evaluate("d => WORLD.guncelle(d)", durum); pg.wait_for_timeout(2300); pg.screenshot(path=f'test/{ad}.png')
    fps = pg.evaluate("new Promise(r=>{let n=0;const s=performance.now();function f(){n++; if(performance.now()-s<2000) requestAnimationFrame(f); else r(n/2);} requestAnimationFrame(f);})")
    print('fps', fps)
    bitir(b, errs)
