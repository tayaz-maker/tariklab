from ortak import *
from playwright.sync_api import sync_playwright
errs = []
with sync_playwright() as p:
    b = tarayici(p)
    m = sayfa(b, errs, mobil=True)
    yeni_oyun(m, 'kokain', 'birikim')
    aksama_gec(m); kapat(m)
    gun = m.locator('#day').inner_text()
    m.reload(); m.wait_for_timeout(600)
    m.click('[data-a=devam]'); m.wait_for_timeout(400); kapat(m)
    assert m.locator('#day').inner_text() == gun, 'kayıt aynı günden devam etmedi'
    m.locator('.hb[data-a=drawer]').tap(); m.wait_for_timeout(400); m.screenshot(path='test/50_drawer2.png')
    m.locator('#drawer .x').tap(); m.locator('#phonebtn').tap(); m.wait_for_timeout(400); m.screenshot(path='test/51_tel2.png')
    kayma = m.evaluate('[scrollY, document.documentElement.scrollTop, document.body.scrollTop, document.getElementById("game").scrollTop]')
    assert not any(kayma), f'sayfa kaydı: {kayma}'
    bitir(b, errs)
