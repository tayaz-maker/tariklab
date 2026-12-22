from ortak import *
from playwright.sync_api import sync_playwright
errs = []
with sync_playwright() as p:
    b = tarayici(p)
    pg = sayfa(b, errs)
    yeni_oyun(pg, 'eroin')
    git(pg, 'ev'); pg.keyboard.press('e'); pg.wait_for_timeout(300)  # eve gir, Deniz ile konuş
    pg.locator('#bina.on [data-e=partner]').first.click(); pg.wait_for_timeout(500); pg.screenshot(path='test/30_vn_deniz.png')
    assert pg.locator('#ov.on').count(), 'konuşma açılmadı'
    kapat(pg); aksama_gec(pg, 1500); pg.screenshot(path='test/31_vn_aksam.png')
    assert pg.locator('#ov.on [data-s]').count(), 'akşam Ses konuşması açılmadı'
    bitir(b, errs)
