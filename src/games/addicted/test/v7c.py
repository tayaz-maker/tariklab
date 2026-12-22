from ortak import *
from playwright.sync_api import sync_playwright
errs = []
with sync_playwright() as p:
    b = tarayici(p)
    m = sayfa(b, errs, mobil=True)
    yeni_oyun(m, 'eroin', 'kaan')
    m.locator('.hb[data-a=drawer]').tap(); m.wait_for_timeout(400); m.screenshot(path='test/48_drawer_mobil.png')
    m.locator('#drawer .x').tap(); m.wait_for_timeout(300)
    m.locator('#phonebtn').tap(); m.wait_for_timeout(400); m.screenshot(path='test/49_tel_mobil.png')
    assert m.locator('#tel.on').count(), 'telefon açılmadı'
    bitir(b, errs)
