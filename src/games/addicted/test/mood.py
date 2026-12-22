from ortak import *
from playwright.sync_api import sync_playwright
errs = []
with sync_playwright() as p:
    b = tarayici(p)
    pg = sayfa(b, errs)
    yeni_oyun(pg, 'alkol')
    st = pg.evaluate("k => JSON.parse(localStorage.getItem(k))", KAYIT)
    st.update(istek=86, hava='yagmur', faz='gun', gun=9)
    kayitla_ac(pg, json.dumps(st)); kapat(pg)
    git(pg, 'ev', 9000); pg.screenshot(path='test/10_yagmur_istek.png')
    assert pg.evaluate("k => JSON.parse(localStorage.getItem(k)).gun", KAYIT) == 9, 'kayıt okunmadı'
    bitir(b, errs)
