from ortak import *
from playwright.sync_api import sync_playwright
errs = []
with sync_playwright() as p:
    b = tarayici(p)
    m = sayfa(b, errs, mobil=True)
    madde_sec(m, 'alkol'); m.screenshot(path='test/45_hedef_mobil.png')
    karakter(m); kapat(m)
    telefon(m, 'harita'); m.locator('#phone [data-a=harita]').tap(); m.wait_for_timeout(500); m.screenshot(path='test/46_harita_mobil.png')
    m.locator('#ov.on [data-x=kapat]').first.click(); m.wait_for_timeout(200)
    m.keyboard.press('Tab'); m.wait_for_timeout(400); m.screenshot(path='test/47_drawer_mobil.png')
    assert m.locator('#tel.on[data-app=ben]').count(), 'Tab telefonda Karakter\'i açmadı'
    bitir(b, errs)
