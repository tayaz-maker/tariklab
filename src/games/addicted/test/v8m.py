from ortak import *
from playwright.sync_api import sync_playwright
errs = []
with sync_playwright() as p:
    b = tarayici(p)
    m = sayfa(b, errs, mobil=True)
    m.goto(URL); m.wait_for_timeout(2500); m.screenshot(path='test/70_intro_m.png')
    yeni_oyun(m, 'eroin')
    git(m, 'sosyal', 2500); m.screenshot(path='test/71_m_meyhane.png')
    git(m, 'riskli'); m.evaluate("WORLD.guncelle({saat:18})"); m.wait_for_timeout(2300); m.screenshot(path='test/72_m_sokak.png')
    bitir(b, errs)
