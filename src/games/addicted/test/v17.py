"""On ikinci bağımlılık (porno): seçim, telefondaki üç iş, akşam düğmeleri, düello, ekran etkisi. Açık sahne yoktur, söz de resim de."""
import json, re, sys
from ortak import *
from playwright.sync_api import sync_playwright

G, Y = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (390, 844)
RESIM = sys.argv[3] if len(sys.argv) > 3 else None
errs = []


def bak(ad, ok, ek=''):
    print(('ok  ' if ok else 'KALDI ') + ad, ek if not ok else '')
    if not ok:
        errs.append(ad)


def cek(pg, ad):
    if RESIM:
        pg.screenshot(path=f'{RESIM}/v17-{G}-{ad}.png')


durum = lambda pg: pg.evaluate("() => JSON.parse(localStorage.getItem('addicted_kayit_v3'))")
with sync_playwright() as p:
    b = tarayici(p)
    pg = sayfa(b, errs, G < 1000, G, Y)
    yeni_oyun(pg, 'porno')
    s = durum(pg)
    bak('oyun porno bağımlılığıyla kurulur', s['madde'] == 'porno', s['madde'])

    telefon(pg, 'akis')
    T = pg.locator('#phone').inner_text()
    bak('akışta öğle kaçamağı ve üyelik var', 'ekrana kaç' in T and 'üyelik al' in T, T[:300])
    cek(pg, 'akis')
    pg.click('#phone [data-e=uyelik]')
    pg.wait_for_timeout(500)
    s1 = durum(pg)
    bak('üyelik üç gecelik yer açar ve para alır', s1['stok'] == s['stok'] + 3 and s1['para'] < s['para'], (s['stok'], s1['stok']))
    telefon(pg, 'banka')
    bak('ekstrede yalnız "Dijital hizmet" yazar', 'Dijital hizmet' in pg.locator('#phone').inner_text() and 'orno' not in pg.locator('#phone').inner_text())
    cek(pg, 'banka')
    telefon(pg, 'rehber')
    bak('borç yokken rehberde torbacı yok', 'Cemo' not in pg.locator('#phone').inner_text())
    telefon(pg, 'saglik')
    k = pg.locator('#phone [data-e=filtre]')
    bak('sağlıkta ekran kilidi var', k.count() == 1, pg.locator('#phone').inner_text()[:300])
    cek(pg, 'saglik')
    telefon_kapat(pg)

    # akşam: iki yol kendi adıyla
    aksama_gec(pg)
    for _ in range(12):
        d = pg.locator('#ov.on [data-x=atla], #ov.on [data-x=ileri]')
        if pg.locator('#ov.on [data-c=u]').count() or not d.count():
            break
        d.first.click()
        pg.wait_for_timeout(250)
    T = pg.locator('#ov.on').inner_text()
    bak('akşam düğmeleri: Kısa tut ve Sabaha kadar', re.search('Kısa tut', T, re.I) and re.search('Sabaha kadar', T, re.I) and 'üyelikten' in T, T[:500])
    bak('akşam ekranı yana taşmaz', pg.evaluate("() => document.documentElement.scrollWidth <= innerWidth"))
    cek(pg, 'aksam')
    pg.click('#ov.on [data-c=d]')
    pg.wait_for_timeout(2600)
    cek(pg, 'duello')
    pg.close()

    # ağır gece: tırmanış birikir, ekran etkisi çizilir
    pg = sayfa(b, errs, G < 1000, G, Y)
    yeni_oyun(pg, 'porno')
    aksama_gec(pg)
    for _ in range(12):
        if pg.locator('#ov.on [data-c=u]').count():
            break
        d = pg.locator('#ov.on [data-x=atla], #ov.on [data-x=ileri]')
        if not d.count():
            break
        d.first.click()
        pg.wait_for_timeout(250)
    pg.click('#ov.on [data-c=u]')
    pg.wait_for_timeout(1900)
    cek(pg, 'etki')
    pg.wait_for_timeout(1500)
    s = durum(pg)
    bak('uzun gece tırmanışı başlatır', s.get('tirman') == 1, s.get('tirman'))
    bak('ekran etkisi ve kadro yüzü çizilir', pg.evaluate("() => ADX_SAHNE.ETKI.porno && ADX_SAHNE.yuz('porno', 34).width === 34"))
    pg.close()

    # kayıt yazılamıyorsa söylenir, okununca kapanır, düzelince haber verilir
    pg = sayfa(b, errs, G < 1000, G, Y)
    pg.add_init_script("const y0 = Storage.prototype.setItem; window.DOLU = false; Storage.prototype.setItem = function (k, v) { if (window.DOLU && k === 'addicted_kayit_v3') throw new DOMException('dolu', 'QuotaExceededError'); return y0.call(this, k, v); }")
    yeni_oyun(pg, 'alkol')
    kutu = pg.locator('#kayityok')
    bak('kayıt çalışırken uyarı yok', not kutu.is_visible())
    pg.evaluate("() => { window.DOLU = true }")
    telefon(pg, 'akis')
    pg.click('#phone [data-e=sosyalm]')
    pg.wait_for_timeout(400)
    bak('kayıt yazılamayınca uyarı çıkar', kutu.is_visible() and 'kaydedilemiyor' in kutu.inner_text())
    bak('uyarı ekrana sığar', pg.evaluate("() => { const r = document.querySelector('#kayityok').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.height < innerHeight / 3 }"))
    cek(pg, 'kayit')
    kutu.locator('button').click()
    bak('Tamam denince aynı gün bir daha çıkmaz', not kutu.is_visible())
    pg.evaluate("() => { window.DOLU = false }")
    telefon(pg, 'saglik')
    pg.click('#phone [data-e=mhrs]')
    pg.wait_for_timeout(400)
    bak('kayıt düzelince yazılır', durum(pg)['randevu'] > 0 and not kutu.is_visible())
    bitir(b, errs)
