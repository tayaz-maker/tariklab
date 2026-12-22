from ortak import *
from playwright.sync_api import sync_playwright
errs = []
with sync_playwright() as p:
    b = tarayici(p)
    pg = sayfa(b, errs)
    yeni_oyun(pg, 'kokain', 'terfi')
    for gun in range(3):  # görev çıksın diye birkaç gün geçir
        git(pg, 'is'); pg.keyboard.press('e'); pg.wait_for_timeout(250)
        if pg.locator('#bina.on [data-e=calis]').count(): pg.click('#bina.on [data-e=calis]'); pg.wait_for_timeout(250)
        kapat(pg); aksama_gec(pg); kapat(pg)
    git(pg, 'sosyal', 9000); pg.screenshot(path='test/40_dunya.png')
    pg.keyboard.press('m'); pg.wait_for_timeout(500); pg.screenshot(path='test/41_harita.png')
    pg.click('#ov.on [data-git=destek]'); pg.wait_for_timeout(5000); pg.screenshot(path='test/42_git.png')
    m = sayfa(b, errs, mobil=True)
    yeni_oyun(m, 'esrar', 'sahne'); m.wait_for_timeout(600); m.screenshot(path='test/43_mobil.png')
    git(m, 'ev'); m.locator('#mobe').tap(); m.wait_for_timeout(400); m.screenshot(path='test/44_mobil_bina.png')
    assert m.locator('#bina.on').count(), 'mobilde bina açılmadı'
    bitir(b, errs)
