"""Amhane ekranda: arka sokakta düğmesi, içeri girince parası, dönüş sahnesi, Deniz'in tahlili, ev ve destek listesi; masaüstü, telefon, yatay."""
import json, sys
from ortak import *
from playwright.sync_api import sync_playwright

errs, hata = [], []


def bak(ad, kosul, ek=''):
    print(('tamam ' if kosul else 'HATA  ') + ad + (f' ({ek})' if ek != '' else ''), flush=True)
    if not kosul:
        hata.append(ad)


S = lambda pg: json.loads(pg.evaluate("localStorage.getItem('addicted_kayit_v3')"))
TASMA = "() => document.documentElement.scrollWidth - innerWidth"

with sync_playwright() as p:
    b = p.webkit.launch() if 'webkit' in sys.argv else tarayici(p)
    uret = sayfa(b, errs)
    uret.goto(URL)
    uret.wait_for_timeout(500)

    def ac(js, **k):
        r = uret.evaluate("""js => { const s = ADX.yeniOyun(7, 'alkol', 'deniz', { ad: 'Deneme', gecmis: 'plaza', huylar: ['okur', 'kaygili'] }); s.bekleyen = []; s.gun = 3; s.hava = 'acik';
          ADX.gunBasla(s); s.gelen = []; s.saat = 14; s.para = 5000; new Function('s', 'A', js)(s, ADX); return JSON.stringify(s); }""", js)
        pg = sayfa(b, errs, **k)
        kayitla_ac(pg, r)
        return pg

    for ad, ek in (('masaüstü', dict(w=1440, h=900)), ('telefon', dict(mobil=True, w=390, h=632)), ('yatay', dict(mobil=True, w=844, h=300))):
        pg = ac('s.canta.kondom = 1', **ek)
        kapat(pg)
        pg.wait_for_timeout(300)
        once = S(pg)
        git(pg, 'riskli', 500)
        pg.keyboard.press('e')
        pg.wait_for_selector('#bina.on')
        pg.wait_for_timeout(400)
        d = pg.locator('#bina [data-e=amhane]')
        bak(f'{ad}: arka sokakta Amhane düğmesi', d.count() == 1)
        d.scroll_into_view_if_needed()
        pg.screenshot(path=f'ekran/amhane-{ad}.png')
        bak(f'{ad}: taşma yok', pg.evaluate(TASMA) <= 0)
        d.click()
        pg.wait_for_timeout(900)
        s = S(pg)
        bak(f'{ad}: gidildi, para ve prezervatif gitti', s.get('amhaneSay') == 1 and s['para'] < once['para'] and not s['canta'].get('kondom'), once['para'] - s['para'])
        pg.close()
        for olay, js, dugme in (('amhane_donus', "", 2), ('deniz_tahlil', 's.denizBulas = 1; s.amhaneSay = 1', 2)):
            pg = ac(js + f"; s.faz = 'olay'; s.bekleyen = [{{ olay: '{olay}' }}]", **ek)
            pg.wait_for_selector('#ov.on')
            pg.wait_for_timeout(3200)
            n = pg.locator('#ov.on [data-i], #ov.on .ch').count()
            pg.screenshot(path=f'ekran/{olay}-{ad}.png')
            bak(f'{ad}: {olay} sahnesi ve {dugme} seçenek', n >= dugme, n)
            pg.close()
    b.close()
print('hata:', hata or 'none', '| js:', errs or 'none')
print('none' if not hata and not errs else 'KALDI')
sys.exit(1 if hata or errs else 0)
