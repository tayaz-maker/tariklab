"""Tarayıcı testlerinin ortak adımları: aç, yeni oyun kur, ekranları kapat, günü bitir."""
import functools, http.server, json, os, pathlib, threading
KOK = pathlib.Path(__file__).resolve().parents[1]
os.chdir(KOK)


class Sunucu(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/favicon.ico':
            self.send_response(204)
            self.end_headers()
        else:
            super().do_GET()

    def log_message(self, *a):
        pass


def sun():
    """dist klasörünü yayındaki gibi http üzerinden sunar. file:// sayfası yenilenince Chrome kaydı ara sıra
    kaybediyor (60 denemede 9), http'de kaybetmiyor. Çevrimdışı dosyayı play, v8c, v9 ve v10 file:// ile açar."""
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Sunucu, directory=str(KOK / 'dist')))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{s.server_port}/index.html'


URL = sun()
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
    pg.add_init_script("try{localStorage.setItem('addicted_18','1');localStorage.setItem('addicted_film','1')}catch(e){}")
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


def sec(pg, kare):
    """Seçim ekranı: kareye dokunmak gösterir, Devam onaylar. Zaten seçili kareye dokunmak da onaylar, o yüzden atlanır."""
    d = pg.locator('#ov.on ' + kare).first
    if d.get_attribute('aria-pressed') != 'true':
        d.click()
        pg.wait_for_timeout(80)
    pg.click('#ov.on [data-x=sec]')
    pg.wait_for_timeout(200)


def madde_sec(pg, madde):
    pg.goto(URL)
    pg.wait_for_timeout(400)
    pg.click('[data-a=yeni]')
    sec(pg, f'[data-m={madde}]')


def karakter(pg, hedef=None, gecmis='plaza', iyi='okur', kotu='kaygili'):
    sec(pg, f'[data-h={hedef}]' if hedef else '[data-h]')
    sec(pg, f'[data-g={gecmis}]')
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


UYGULAMALAR = ('mesaj', 'rehber', 'harita', 'arac', 'banka', 'siparis', 'ilan', 'bahis', 'is', 'saglik', 'gorev', 'akis', 'gunluk', 'ses', 'ben', 'vatandas', 'ayar')


def telefon(pg, app=None, bekle=250):
    """Oyuncunun yaptığı gibi: telefonu düğmesinden açar, ana ekrana döner, uygulamaya dokunur."""
    if not pg.locator('#tel.on').count():
        pg.click('#phonebtn')
        pg.wait_for_timeout(300)
    while pg.locator('#tel').get_attribute('data-app') != 'ana':
        pg.click('#tel [data-ts=geri]')
        pg.wait_for_timeout(60)
    if app:
        pg.click('#tel .tana .tdisli' if app == 'ayar' else f'#tel .tapp[data-ts={app}]')  # ayarların yeri köşedeki dişlidir
        pg.wait_for_timeout(bekle)


def telefon_kapat(pg):
    if pg.locator('#tel.on').count():
        pg.click('#tel .tel-bas .x')
        pg.wait_for_timeout(300)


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
