from ortak import *
from playwright.sync_api import sync_playwright
errs = []
with sync_playwright() as p:
    b = tarayici(p)
    m = sayfa(b, errs, mobil=True)
    m.goto(URL); m.wait_for_timeout(1800); m.screenshot(path='test/96_m_intro.png')
    yeni_oyun(m, 'esrar')
    git(m, 'sosyal', 1800); m.screenshot(path='test/97_m_oyun.png')
    telefon(m, 'harita'); m.locator('#phone [data-a=harita]').tap(); m.wait_for_timeout(700); m.screenshot(path='test/98_m_harita.png')
    m.locator('#ov.on [data-x=kapat]').first.tap(); m.wait_for_timeout(200)
    m.locator('#mobe').tap(); m.wait_for_timeout(500); m.screenshot(path='test/99_m_bina.png')
    assert m.locator('#bina.on').count(), 'mobilde bina açılmadı'
    bitir(b, errs)
