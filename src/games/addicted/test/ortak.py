"""Tarayıcı testlerinin ortak adımları: aç, yeni oyun kur, ekranları kapat, günü bitir."""
import json, os, pathlib
KOK = pathlib.Path(__file__).resolve().parents[1]
os.chdir(KOK)
URL = (KOK / 'dist' / 'index.html').as_uri()
KAYIT = 'addicted_kayit_v3'
SURE = 8000  # bir düğme bu kadar ms içinde bulunmazsa test beklemez, hata verir


def tarayici(p):
    return p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])


def sayfa(b, errs, mobil=False, w=None, h=None):
    if mobil:
        pg = b.new_page(viewport={'width': w or 390, 'height': h or 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    else:
        pg = b.new_page(viewport={'width': w or 1440, 'height': h or 900})
    pg.set_default_timeout(SURE)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.add_init_script("try{localStorage.setItem('addicted_18','1')}catch(e){}")
    return pg


def kapat(pg, adim=80, bekle=130):
    """Açık pencereleri sırayla geçer; takılırsa sonsuza kadar dönmek yerine hata verir."""
    for _ in range(adim):
        if not pg.locator('#ov.on').count():
            return
        for sel in ('[data-x=atla]', '[data-c=d]', '#skip', '[data-a=gunbasla]', '[data-x=kapat]', 'button'):
            d = pg.locator('#ov.on ' + sel)
            if d.count():
                d.first.click()
                break
        pg.wait_for_timeout(bekle)
    raise SystemExit('ERR takıldı: ' + pg.locator('#ov.on').inner_text()[:160])


def madde_sec(pg, madde):
    pg.goto(URL)
    pg.wait_for_timeout(400)
    pg.click('[data-a=yeni]')
    kat = pg.evaluate("m => window.ADX.IC.MADDELER[m].kat || 'sokak'", madde)
    pg.click(f'#ov.on [data-k={kat}]')
    pg.wait_for_timeout(150)
    pg.click(f'#ov.on [data-m={madde}]')
    pg.wait_for_timeout(250)


def karakter(pg, hedef=None, gecmis='plaza', iyi='okur', kotu='kaygili'):
    (pg.locator(f'#ov.on [data-h={hedef}]') if hedef else pg.locator('#ov.on [data-h]').first).click()
    pg.wait_for_timeout(200)
    pg.click(f'#ov.on [data-g={gecmis}]')
    pg.click(f'#ov.on [data-hi={iyi}]')
    pg.click(f'#ov.on [data-hk={kotu}]')
    pg.click('#ov.on [data-x=basla]')
    pg.wait_for_timeout(300)


def yeni_oyun(pg, madde='alkol', hedef=None, **k):
    madde_sec(pg, madde)
    karakter(pg, hedef, **k)
    kapat(pg)


def git(pg, yer, bekle=200):
    pg.evaluate("y => WORLD.isinlan(y)", yer)
    pg.wait_for_timeout(bekle)


def bina_kapat(pg):
    d = pg.locator('#bina.on [data-x=kapat]')
    if d.count():
        d.click()
        pg.wait_for_timeout(150)


def aksama_gec(pg, bekle=700):
    bina_kapat(pg)
    git(pg, 'ev')
    pg.click('#go')
    pg.wait_for_timeout(400)
    if pg.locator('#ov.on [data-a=evet]').count():
        pg.click('#ov.on [data-a=evet]')
    pg.wait_for_timeout(bekle)


def kayitla_ac(pg, veri):
    """Hazır bir kaydı yükleyip oyunu sürdürür (veri: JSON metni).
    Kayıt sayfa açılırken yazılır: yazıp hemen yenileyince Chrome son yazılanı bazen kaybediyor."""
    pg.add_init_script("(() => { try { if (sessionStorage.getItem('kayitli')) return; sessionStorage.setItem('kayitli', '1'); localStorage.setItem(%s, %s); } catch (e) { /* yok */ } })()" % (json.dumps(KAYIT), json.dumps(veri)))
    pg.goto(URL)
    pg.wait_for_timeout(700)
    pg.click('[data-a=devam]')
    pg.wait_for_timeout(600)


def bitir(b, errs):
    b.close()
    print('ERR', errs[:8] or 'none')
    raise SystemExit(1 if errs else 0)
