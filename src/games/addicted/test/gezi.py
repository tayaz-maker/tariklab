from ortak import *
from playwright.sync_api import sync_playwright
errs = []
with sync_playwright() as p:
    b = tarayici(p)
    pg = sayfa(b, errs)
    yeni_oyun(pg, 'esrar'); pg.wait_for_timeout(600); pg.screenshot(path='test/20_dunya.png')
    k0 = pg.evaluate("(() => { const a = WORLD.oyuncuEkran(), o = WORLD.ekranKonum(0, 0); return [Math.round(a.x - o.x), Math.round(a.y - o.y)]; })()")
    for tus, ms in (('d', 900), ('s', 500)):  # klavyeyle yürü
        pg.keyboard.down(tus); pg.wait_for_timeout(ms); pg.keyboard.up(tus)
    k1 = pg.evaluate("(() => { const a = WORLD.oyuncuEkran(), o = WORLD.ekranKonum(0, 0); return [Math.round(a.x - o.x), Math.round(a.y - o.y)]; })()")
    assert k0 != k1, 'klavyeyle yürünmedi'
    pg.wait_for_timeout(300); pg.screenshot(path='test/21_yuru.png')
    pg.evaluate("WORLD.git('is', () => { window.__vardi = 1; })")  # ofise kendisi yürüsün
    pg.wait_for_function("window.__vardi === 1", timeout=30000); pg.wait_for_timeout(300); pg.screenshot(path='test/22_ofis.png')
    bina_kapat(pg)
    pg.click('#phonebtn'); pg.wait_for_timeout(400); pg.screenshot(path='test/23_tel.png'); pg.click('#phonebtn'); pg.wait_for_timeout(200)
    pg.keyboard.press('Tab'); pg.wait_for_timeout(400); pg.screenshot(path='test/24_durum.png'); pg.keyboard.press('Tab')
    m = sayfa(b, errs, mobil=True)
    yeni_oyun(m, 'alkol'); m.wait_for_timeout(500); m.screenshot(path='test/25_mobil.png')
    bitir(b, errs)
