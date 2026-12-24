"""v15.1 haritanın okunurluğu: tabelalar panellerin altında kalmaz, gündüz aydınlıktır, konuşulan kişiler üst üste binmez,
kavşakta araçlar çakışmaz, harita yazıları Türkçe büyük harfle ve kesilmeden çıkar."""
import json
from ortak import *
from playwright.sync_api import sync_playwright

errs, hata = [], []


def bak(ad, kosul, ek=''):
    print(('tamam ' if kosul else 'HATA  ') + ad + (f' {ek}' if ek != '' else ''), flush=True)
    if not kosul:
        hata.append(ad)


PANEL = """() => [...document.querySelectorAll('#saat,#stats,#mini,#gorevler .gh,#gorevler .rehber,#gorevler .gtog,.hud-br,#prompt .pr,.mob-e.on,.joy')]
  .map((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 2 && r.height > 2 && c.visibility !== 'hidden' ? [r.x, r.y, r.width, r.height] : null; }).filter(Boolean)"""


def ortulu(k, panel):
    """Kutunun yüzde kaçı panellerin altında?"""
    x, y, w, h = k
    alan = sum(max(0, min(x + w, px + pw) - max(x, px)) * max(0, min(y + h, py + ph) - max(y, py)) for px, py, pw, ph in panel)
    return alan / (w * h)


def parlaklik(pg):
    return pg.evaluate("""() => { const c = document.getElementById('world'), t = document.createElement('canvas'); t.width = 96; t.height = 54; const g = t.getContext('2d'); g.drawImage(c, 0, 0, 96, 54);
      const d = g.getImageData(24, 8, 48, 38).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; return s / (d.length / 4); }""")


with sync_playwright() as p:
    b = tarayici(p)
    for w, h, m in ((1210, 603, False), (1440, 900, False), (1920, 1000, False), (1024, 640, False), (390, 760, True), (844, 390, True)):
        pg = sayfa(b, errs, mobil=m, w=w, h=h)
        yeni_oyun(pg)
        kotu = []
        for yer in ('ev', 'is', 'sosyal', 'destek', 'bakkal'):
            git(pg, yer, 100)
            bina_kapat(pg)
            pg.wait_for_timeout(900)
            t = pg.evaluate("y => WORLD.tabelaEkran(y)", yer)
            panel = pg.evaluate(PANEL)
            icinde = t['x'] >= -2 and t['y'] >= -2 and t['x'] + t['w'] <= w + 2 and t['y'] + t['h'] <= h + 2
            o = ortulu((t['x'], t['y'], t['w'], t['h']), panel)
            k = pg.evaluate("() => WORLD.oyuncuEkran()")
            if not icinde or o > 0.12 or ortulu((k['x'] - 12, k['y'] - 12, 24, 40), panel) > 0.05:
                kotu.append((yer, round(o, 2), icinde))
        bak(f'{w}x{h}: tabela ve oyuncu panellerin altında kalmıyor', not kotu, kotu or '')
        pg.close()

    # --- gündüz her havada aydınlık, gece karanlık
    pg = sayfa(b, errs, w=1210, h=603)
    yeni_oyun(pg)
    pg.evaluate("() => { WORLD.asil = WORLD.guncelle; WORLD.guncelle = () => {}; }")
    for yer in ('ev', 'sosyal'):
        git(pg, yer, 600)
        isik = {}
        for hv in ('acik', 'bulut', 'sis', 'yagmur', 'kar'):
            pg.evaluate("h => WORLD.asil({ faz: 'gun', saat: 8, hava: h, istek: 50 })", hv)
            pg.wait_for_timeout(260)
            isik[hv] = round(parlaklik(pg))
        pg.evaluate("() => WORLD.asil({ faz: 'aksam', saat: 21, hava: 'acik' })")
        pg.wait_for_timeout(260)
        gece = round(parlaklik(pg))
        bak(f'sabah sekizde {yer} önü her havada aydınlık', min(isik.values()) >= 88, isik)
        bak(f'gece {yer} önü karanlık', gece < min(isik.values()) * 0.75, gece)
    pg.evaluate("() => WORLD.asil({ faz: 'gun', saat: 13, hava: 'acik', istek: 50 })")

    # --- kavşak: farklı yönden gelen iki araç aynı anda ortada değil
    cakisma = ezilen = 0
    for _ in range(140):
        pg.wait_for_timeout(200)
        T = pg.evaluate("() => WORLD.trafik()")
        for y in pg.evaluate("() => WORLD.yayalar()"):
            ezilen += any(abs(y['x'] - a['x']) < a['w'] / 2 - 5 and abs(y['y'] - a['y']) < (8 if a['yatay'] else a['h'] / 2 - 6) for a in T)
        for i, a in enumerate(T):
            for c in T[i + 1:]:
                if a['yatay'] != c['yatay'] and abs(a['x'] - c['x']) < (a['w'] + c['w']) / 2 - 8 and abs(a['y'] - c['y']) < (a['h'] + c['h']) / 2 - 10:
                    cakisma += 1
    bak('kavşakta araçlar üst üste binmiyor', cakisma == 0, cakisma)
    bak('yayalar araçların içinden geçmiyor', ezilen == 0, ezilen)
    bak('trafik kilitlenmiyor', pg.evaluate("() => new Promise((r) => { const a = WORLD.trafik().map((q) => q.x + q.y); setTimeout(() => { const c = WORLD.trafik().map((q) => q.x + q.y); r(a.length !== c.length || c.filter((v, i) => Math.abs(v - a[i]) > 6).length >= 2); }, 6000); })"))

    # --- yakınlık: tekerlek, sınırlar ve kayıt
    pg.mouse.move(600, 300)
    for _ in range(3):
        pg.mouse.wheel(0, -100)
        pg.wait_for_timeout(170)
    yakin = pg.evaluate("() => WORLD.zum")
    for _ in range(12):
        pg.mouse.wheel(0, 100)
        pg.wait_for_timeout(160)
    bak('tekerlek yakınlaştırıyor, uzaklaşmanın sınırı var', yakin == 3 and pg.evaluate("() => WORLD.zum") == -2, (yakin, pg.evaluate("() => WORLD.zum")))
    pg.reload()
    pg.wait_for_timeout(700)
    bak('yakınlık ayarı kayıtlı', pg.evaluate("() => WORLD.zum") == -2)
    pg.evaluate("() => WORLD.yaklas(0)")
    pg.close()

    # --- konuşulan kişiler kapıyı kapatmaz ve üst üste binmez (hafta içi 9, 13, 17; hafta sonu)
    pg = sayfa(b, errs, w=1210, h=603)
    yeni_oyun(pg)
    pg.wait_for_timeout(300)
    sorun = pg.evaluate("""() => { const H = WORLD.harita(), T = H.T, L = H.npcler, kotu = [];
      for (let i = 0; i < L.length; i++) { for (const k of H.kapilar) if (k.yer !== 'park' && k.yer !== 'riskli' && Math.hypot(k.x - L[i].x, k.y - L[i].y) < T * 1.2) kotu.push([L[i].ad, k.yer]); for (let j = i + 1; j < L.length; j++) if (Math.abs(L[i].x - L[j].x) < T * 1.2 && Math.abs(L[i].y - L[j].y) < T) kotu.push([L[i].ad, L[j].ad]); } return kotu; }""")
    bak('kişiler kapı önünü kapatmıyor, üst üste binmiyor', not sorun, sorun or '')
    bak('apartmanın adı Karamcık', 'Karamcık Apartmanı' in pg.locator('#prompt').inner_text(), pg.locator('#prompt').inner_text().replace('\n', ' / '))
    kaynak = pg.content()
    bak('eski apartman adı hiçbir yerde yok', 'GÜNEŞ APT' not in kaynak and 'Güneş Apart' not in kaynak and 'KARAMCIK APT.' in kaynak)
    telefon(pg, 'harita')
    pg.click('#phone [data-a=harita]')
    pg.wait_for_timeout(400)
    bak('haritada kapatma düğmesi ilk bakışta görünüyor', pg.evaluate("() => { const r = document.querySelector('#ov.on .hx').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth; }"))
    pg.click('#ov.on .hx')
    pg.wait_for_timeout(200)
    bak('harita kapanıyor', not pg.locator('#ov.on').count())
    for ac, kapa in [('m', 'Escape'), ('m', 'm'), ('c', 'Escape')]:
        pg.keyboard.press(ac)
        pg.wait_for_timeout(250)
        acik = pg.locator('#ov.on').count()
        pg.keyboard.press(kapa)
        pg.wait_for_timeout(250)
        bak(f'klavye: {ac} açıyor, {kapa} kapatıyor', acik and not pg.locator('#ov.on').count())
    pg.close()

    # --- konuşma balonu oyuncunun üstüne binmez (en dar ekran dahil)
    for w, h, m in [(360, 640, True), (390, 760, True), (1210, 603, False)]:
        pg = sayfa(b, errs, mobil=m, w=w, h=h)
        yeni_oyun(pg)
        pg.wait_for_timeout(300)
        kotu = pg.evaluate("""async () => { const kotu = [], P = WORLD.harita().oyuncu;
          for (const [dx, dy] of [[-130, 0], [-70, 20], [-30, 50], [0, 60], [30, 50], [70, 20], [130, 0], [60, 90], [-60, 90]]) {
            WORLD.balon({ x: P.x + dx, y: P.y + dy }, 'Lan bu çocuk yine mi uçmuş, şu haline bak.', 5000); await new Promise((r) => setTimeout(r, 120));
            const o = WORLD.govde[0], k = WORLD.balonKutu().pop(); if (k && k.x < o.x + o.w - 2 && k.x + k.w > o.x + 2 && k.y < o.y + o.h - 2 && k.y + k.h > o.y + 2) kotu.push([dx, dy, k, o]);
          } return kotu; }""")
        bak(f'{w}x{h}: konuşma balonu oyuncuyu örtmüyor', not kotu, kotu[:2] or '')
        pg.close()
    b.close()
print('ERR', (errs[:6] + hata) or 'none')
raise SystemExit(1 if errs or hata else 0)
