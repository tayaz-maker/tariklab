"""v15.2 gerçekçilik ve tutarlılık ekranda: tutarlar gerçek ölçekte, destek hatları ilk bakışta görünür, nöbet uyarısı kararın yanında,
giden, ölen ya da temizlenen kişiye göre harita ve konuşmalar değişir, telefon ve Durum sekmeleri tek satırda."""
import json
import re
from ortak import *
from playwright.sync_api import sync_playwright

errs, hata = [], []


def bak(ad, kosul, ek=''):
    print(('tamam ' if kosul else 'HATA  ') + ad + (f' {ek}' if ek != '' else ''), flush=True)
    if not kosul:
        hata.append(ad)


def kayit(pg, js, madde='alkol', gecmis='plaza'):
    """Motorun kendi kurallarıyla kurulmuş, gündüz fazında bir kayıt."""
    return pg.evaluate("""([js, md, gc]) => { const s = ADX.yeniOyun(7, md, 'deniz', { ad: 'Deneme', gecmis: gc, huylar: ['okur', 'kaygili'] }); s.bekleyen = [];
      new Function('s', 'A', js)(s, ADX); if (s.faz === 'sabah') ADX.gunBasla(s); s.gelen = []; return JSON.stringify(s); }""", [js, madde, gecmis])


def tek_satir(pg, sec):
    return pg.evaluate("q => { const L = [...document.querySelectorAll(q)].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0); return L.length > 1 && Math.max(...L.map((r) => r.top)) - Math.min(...L.map((r) => r.top)) < 3 && Math.max(...L.map((r) => r.right)) <= innerWidth; }", sec)


with sync_playwright() as p:
    b = tarayici(p)
    uret = sayfa(b, errs)
    uret.goto(URL)
    uret.wait_for_timeout(500)

    # --- giriş: destek hatları kaydırmadan görünür
    for w, h, m in ((1210, 603, False), (390, 760, True)):
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=m, is_mobile=m)
        pg = c.new_page()
        pg.set_default_timeout(SURE)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(URL)
        pg.wait_for_timeout(900)
        t = pg.locator('#ov.on').inner_text()
        bak(f'{w}x{h}: 18+ kapısında 112, 115 ve 191 var', all(x in t for x in ('112', '115 YEDAM', 'ALO 191')))
        pg.click('[data-x=evet]')
        pg.wait_for_timeout(900)
        if pg.locator('#ov.on.film').count():
            pg.locator('#ov.on [data-x=atla]').click()
            pg.wait_for_timeout(600)
        g = pg.evaluate("() => { const e = document.querySelector('#ov.on .uyar'), m = document.querySelector('#ov.on .modal').getBoundingClientRect(), r = e.getBoundingClientRect(); return [r.bottom <= Math.min(innerHeight, m.bottom) + 1, e.innerText]; }")
        bak(f'{w}x{h}: açılış ekranında destek satırı kaydırmadan görünüyor', g[0] and 'ALO 191' in g[1] and '115 YEDAM' in g[1])
        c.close()

    # --- para gerçek ölçekte
    for w, h, m in ((1210, 603, False), (360, 640, True)):
        pg = sayfa(b, errs, mobil=m, w=w, h=h)
        kayitla_ac(pg, kayit(uret, 's.hakedis = 205;'))
        bak(f'{w}x{h}: başlangıç parası 12.000₺', '12.000₺' in pg.locator('#stats').inner_text(), pg.locator('#stats').inner_text().split('\n')[0])
        pg.click('[data-a=phone]')
        pg.wait_for_timeout(300)
        bak(f'{w}x{h}: telefon sekmeleri tek satırda', tek_satir(pg, '#tel .tsek button'))
        pg.click('#tel [data-ts=banka]')
        pg.wait_for_timeout(200)
        t = pg.locator('#tel').inner_text()
        bak(f'{w}x{h}: banka ve kredi gerçek ölçekte', '12.000₺' in t and '30.000₺' in t)
        pg.keyboard.press('Escape')
        pg.wait_for_timeout(200)
        pg.click('[data-a=drawer]')
        pg.wait_for_timeout(500)
        bak(f'{w}x{h}: Durum sekmeleri tek satırda', tek_satir(pg, '#tabs button') and pg.evaluate("() => { const x = document.querySelector('.dr-ust .x, .dr-ust [data-x]'), s = [...document.querySelectorAll('#tabs button')].pop().getBoundingClientRect(); return !x || s.right <= x.getBoundingClientRect().left + 1; }"))
        pg.click('#tabs [data-t=bag]')
        pg.wait_for_timeout(200)
        t = pg.locator('#maddeler').inner_text()
        bak(f'{w}x{h}: yoksunluğun olağan seyri yazıyor', 'yoksunluğu' in t and 'nöbet' in t)
        pg.close()

    # --- nöbet uyarısı: ağır alkolde kararın yanında, AMATEM'den sonra yok
    for ad, js, var in (('ağır içici', 's.bag.alkol = 85; s.tolerans = 80;', True), ('AMATEM sonrası', 's.bag.alkol = 85; s.tolerans = 80; s.detoks = 4;', False), ('hafif içici', '', False)):
        pg = sayfa(b, errs)
        kayitla_ac(pg, kayit(uret, js + ' s.enerji = 0; A.gunBasla(s); A.aksamBasla(s); s.sesTur = 2;'))
        pg.wait_for_timeout(1200)
        d = pg.locator('#ov.on .diren')
        bak(f'nöbet uyarısı, {ad}: {"var" if var else "yok"}', d.count() == 1 and ('nöbet' in d.inner_text()) == var)
        pg.close()

    # --- dizüstü ve yatay telefon: karar düğmeleri ve bina işleri kaydırmadan görünür
    for w, h, m in ((1210, 603, False), (1280, 720, False), (1440, 789, False), (844, 390, True), (932, 430, True)):
        pg = sayfa(b, errs, mobil=m, w=w, h=h)
        kayitla_ac(pg, kayit(uret, 's.bag.alkol = 85; s.tolerans = 80; s.enerji = 0; A.gunBasla(s); A.aksamBasla(s); s.sesTur = 2;'))
        pg.wait_for_timeout(1500)
        n = pg.evaluate("() => { const m = document.querySelector('#ov.on .modal').getBoundingClientRect(); const L = [...document.querySelectorAll('#ov.on .karar .ch')].map((e) => e.getBoundingClientRect()); return [L.length, L.filter((r) => r.bottom > m.bottom + 1 || r.bottom > innerHeight || r.top < m.top).length]; }")
        bak(f'{w}x{h}: üç karar düğmesi de kesilmeden görünüyor', n == [3, 0], n)
        pg.close()
        pg = sayfa(b, errs, mobil=m, w=w, h=h)
        kayitla_ac(pg, kayit(uret, ''))
        kapat(pg)
        git(pg, 'ev', 300)
        pg.keyboard.press('e')
        pg.wait_for_timeout(600)
        n = pg.evaluate("() => { const m = document.querySelector('#bina.on').getBoundingClientRect(); return [...document.querySelectorAll('#bina.on .act')].map((e) => e.getBoundingClientRect()).filter((r) => r.bottom <= Math.min(m.bottom, innerHeight) && r.top >= m.top).length; }")
        en_az = 2 if m else 3
        bak(f'{w}x{h}: evde en az {en_az} iş ilk bakışta görünüyor', n >= en_az, n)
        if m:
            pg.evaluate("() => { const e = document.querySelector('#bina'); e.scrollTop = 0; document.querySelector('#bina .icsag').scrollTop = 0; }")
            pg.click('#bina [data-x=kapat]')
            pg.wait_for_timeout(200)
            pg.click('[data-a=harita]')
            pg.wait_for_timeout(700)
            r = pg.evaluate("() => { const r = document.querySelector('#bigmap').getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom), Math.round(r.width), innerHeight]; }")
            bak(f'{w}x{h}: harita tek ekrana sığıyor', r[0] >= 0 and r[1] <= r[3] and r[2] >= 380, r)
        pg.close()

    # --- hayattan çıkan kişi haritadan da çıkar
    def istem(js, yer):
        q = sayfa(b, errs, w=1210, h=603)
        kayitla_ac(q, kayit(uret, js))
        kapat(q)
        git(q, yer, 500)
        t = q.locator('#prompt').inner_text()
        L = q.evaluate("() => WORLD.harita().npcler.map((n) => n.id)")
        q.close()
        return t, L

    t, L = istem("s.gun = 6; A.ayrildi(s, 'partner');", 'ev')
    bak('Deniz gidince evin adında Deniz yok', 'Karamcık' in t and 'Deniz' not in t and 'partner' not in L, t.replace('\n', ' / '))
    t, L = istem("s.gun = 2; A.ayrildi(s, 'kaan');", 'sosyal')
    bak('Kaan ölünce masası boş', 'masası boş' in t and 'kaan' not in L, t.replace('\n', ' / '))
    t, L = istem("s.gun = 2; s.madde = 'esrar'; A.cemoGider(s);", 'riskli')
    bak('Cemo gidince köşede Sami var', 'Cemo' not in t, t.replace('\n', ' / '))

    # --- hafta sonu ve iş durumu: poliklinik kapanır, ofiste çalışmamış kişiye "eski iş yerin" denmez
    def panel(js, yer, gecmis='plaza'):
        q = sayfa(b, errs, w=1210, h=603)
        kayitla_ac(q, kayit(uret, js, 'alkol', gecmis))
        kapat(q)
        git(q, yer, 500)
        t = q.locator('#prompt').inner_text()
        q.keyboard.press('e')
        q.wait_for_timeout(500)
        t += ' ## ' + q.locator('#bina.on').inner_text()
        q.close()
        return t

    t = panel('s.gun = 6;', 'destek')
    bak('cumartesi AMATEM ve aile hekimi kapalı, gruplar açık', 'hekimine git' not in t and "AMATEM'e başvur" not in t and 'Grup toplantısı' in t and 'kapalı' in t)
    t = panel('s.gun = 3;', 'destek')
    bak('çarşamba AMATEM ve aile hekimi açık', 'hekimine git' in t and "AMATEM'e başvur" in t and 'kapalı' not in t)
    t = panel('s.gun = 7;', 'is')
    bak('pazar günü ofis kapalı', 'Hafta sonu: ofis kapalı' in t and 'Fazla mesai' not in t)
    t = panel('', 'is', 'kurye')
    bak('kuryeye "eski iş yerin" denmiyor', 'iş panosu' in t and 'Eski iş' not in t, t.split(' ## ')[0].replace('\n', ' / '))
    t = panel("A.ayrildi(s, 'is');", 'is')
    bak('işten çıkana eski iş yeri deniyor', 'Eski iş yerin' in t)

    # --- gün adları bugüne göre söylenir
    r = uret.evaluate("""() => { const A = ADX, L = []; for (let g = 1; g <= 14; g++) { const s = A.yeniOyun(g, 'ekstazi'); s.bekleyen = []; s.gun = g; A.gunBasla(s); const e = A.EYLEMLER.find((x) => x.id === 'mhrs'); L.push([g, s.randevu === undefined ? '' : '', e.f(s), (s.randevu - 1) % 7, A.coz(s, 'Akşam? {kaanTeklif}'), A.coz(s, '{Cum} açılış')]); } return L; }""")
    bak('aile hekimi randevusu hep hafta içine', all(x[3] < 5 for x in r), sorted({x[3] for x in r}))
    bak('davetlerde iki gün adı yok', not any(re.search('cumartesi|bu akşam|bu gece', x[4]) for x in r))
    bak('cuma günü "cuma" denmiyor', all(('Bu akşam' in x[5]) == ((x[0] - 1) % 7 == 4) for x in r))
    # --- afişi çıkan sergi o cuma açılır
    r = uret.evaluate("""() => { const A = ADX; let n = 0; for (let t = 1; t <= 12; t++) { const s = A.yeniOyun(t * 7, 'alkol'); s.bekleyen = []; s.gun = 12; s.mesajSon.p_story = 9; s.kisiler.partner.bag = 60; A.gunBasla(s); A.aksamBasla(s); A.aksam(s, 'd', 1); A.gece(s); if (s.bekleyen.some((x) => x.olay === 'deniz_sergi')) n++; } return n; }""")
    bak('afişi çıkan sergi o cuma açılıyor', r == 12, r)

    # --- temizlenen Kaan mal teklif etmez
    pg = uret
    d = pg.evaluate("() => { const s = ADX.yeniOyun(7, 'alkol'); s.kaanAyik = true; return [0, 4].map((n) => { s.seri = n; return JSON.stringify(ADX.diyalogAgaci(s, 'kaan')); }); }")
    bak('temiz Kaan mal teklif etmiyor', all('Var tabii' not in x and 'Bu akşam' not in x for x in d))

    # --- gece verilen söz ertesi akşama kalır
    r = pg.evaluate("""() => { const s = ADX.yeniOyun(11, 'esrar'); s.bekleyen = []; ADX.gunBasla(s); ADX.aksamBasla(s); ADX.aksam(s, 'k', 1); ADX.gece(s); s.bekleyen = [{ olay: 'kaan_davet' }];
      ADX.siradakiOlay(s); ADX.olayCoz(s, 0); s.bekleyen = []; ADX.yeniGun(s); s.bekleyen = []; const not = s.sabahNot.join(' '); ADX.gunBasla(s); ADX.aksamBasla(s); return [not, ADX.aksamMaddeleri(s).some((x) => x.kaynak === 'kaan')]; }""")
    bak('Kaan\'a verilen söz ertesi akşam geçerli', 'sözün var' in r[0] and r[1])
    # --- olayda kullanılan gece takvimde temiz görünmez
    r = pg.evaluate("""() => { const s = ADX.yeniOyun(11, 'alkol'); for (let i = 0; i < 4; i++) { s.bekleyen = []; ADX.gunBasla(s); ADX.aksamBasla(s); s.istek = 5; ADX.aksam(s, 'd', 1.4); ADX.gece(s); if (i < 3) { s.bekleyen = []; ADX.yeniGun(s); } }
      const once = s.geceler.join(''); s.kisiler.partner.bag = 60; s.bekleyen = [{ olay: 'deniz_sergi' }]; ADX.siradakiOlay(s); ADX.olayCoz(s, 1); const son = s.geceler.join(''); s.bekleyen = []; ADX.yeniGun(s); return [once, son, s.seri, s.yoksunluk, s.kayma]; }""")
    bak('olayda kayan gece takvimde temiz görünmüyor', r[0] == 'dddd' and r[1] == 'dddk' and r[2] == 0 and r[3] == 0 and r[4] == 1, r)
    b.close()
print('ERR', (errs[:6] + hata) or 'none')
raise SystemExit(1 if errs or hata else 0)
