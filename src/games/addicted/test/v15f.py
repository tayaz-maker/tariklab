"""v15.5 telefonun gerçekten gören alanı.
Safari ve Chrome'un çubukları ile portal başlığı düşünce 390x844'lük telefonda oyuna 390x630 dolayı, yatayda 844x300 kalır. Oyun burada da eksiksiz olmalı:
karar düğmeleri görünür, altta devamı olan pencere belli olur, parmak her yerden kaydırır, kutular birbirini ve tabelayı örtmez, yazı bölünmez, aynada yüz kesilmez.
Bir de sayfa yenilenince eski seviye bildirimi yeniden çıkmaz."""
import base64, io, json, sys
import numpy as np
from PIL import Image
from ortak import *
from playwright.sync_api import sync_playwright

errs, hata = [], []
DIK, YATAY = [(393, 626), (360, 607), (375, 515)], [(844, 300), (667, 292)]


def bak(ad, kosul, ek=''):
    print(('tamam ' if kosul else 'HATA  ') + ad + (f' ({ek})' if ek != '' else ''), flush=True)
    if not kosul:
        hata.append(ad)


def oku(ad, **k):
    s = json.loads(open(f'araclar/cikti/{ad}.json').read())
    s.update(ad='Deneme', bildirim=[])
    s.update(k)
    return s


CUMA = oku('cuma')
DORT = oku('agir', para=60000, madde='kokain', bag={'alkol': 70, 'kokain': 90, 'xanax': 60}, yanStok={'xanax': 2, 'esrar': 1})
SINAV = oku('cuma', sinav={'n': 14}, seri=13)
UC = [dict(CUMA['gorevler'][0], id=i, durum='aktif', gun=CUMA['gun'] + 2) for i in ('anne_dogum', 'deniz_sergi', 'emre_sunum')]


def ac(b, veri, w, h):
    pg = sayfa(b, errs, mobil=True, w=w, h=h)
    kayitla_ac(pg, json.dumps(veri))
    return pg


def resim(pg):
    return np.asarray(Image.open(io.BytesIO(pg.screenshot())).convert('RGB')).astype(int)


# pencerenin içindeki öğelerin pencereye göre yeri
PEN = """() => { const m = document.querySelector('#ov.on .modal'), b = m.getBoundingClientRect(), g = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.top - b.top), Math.round(r.bottom - b.top)]; };
  return { yuk: Math.round(b.height), karar: g(m.querySelector('.choices.karar')), cevap: g(m.querySelector('.reps')), soz: g(m.querySelector('.chat') && m.querySelector('.chat').lastElementChild), secici: g(m.querySelector('.msec')), devam: m.classList.contains('dahasi') }; }"""
ici = lambda k, yuk: bool(k) and k[0] >= 0 and k[1] <= yuk


def aksam(b, motor):
    kotu, n = [], 0
    for (w, h), ad, veri in ((DIK[0], 'cuma', CUMA), (DIK[1], 'dört madde', DORT), (DIK[2], 'sınav', SINAV), (DIK[1], 'sınav', SINAV), (DIK[2], 'dört madde', DORT), (YATAY[0], 'dört madde', DORT)):
        pg = ac(b, veri, w, h)
        pg.wait_for_timeout(300)
        kapat(pg)
        aksama_gec(pg, 900)
        a = pg.evaluate(PEN)
        pg.click('#ov.on [data-x=atla]')
        pg.wait_for_timeout(250)
        k = pg.evaluate(PEN)
        n += 1
        if a['soz'][0] < 0 or not (ici(a['cevap'], a['yuk']) or a['devam']):
            kotu.append((w, h, ad, 'cevap', a))
        if not ici(k['karar'], k['yuk']):
            kotu.append((w, h, ad, 'karar', k))
        if ad == 'dört madde':  # madde seçince seçici ekranda kalır
            pg.click('#ov.on [data-x=ne]')
            pg.wait_for_timeout(200)
            pg.locator('#ov.on [data-mm]').nth(1).click()
            pg.wait_for_timeout(250)
            q = pg.evaluate(PEN)
            if not q['secici'] or q['secici'][1] > q['yuk']:
                kotu.append((w, h, 'seçici', q))
        pg.close()
    bak(f'{motor}: akşam Ses\'in sözü ve karar düğmelerinin hepsi görünür', not kotu, kotu[:2] or f'{n} akşam')


def serit(b, motor):
    """Sabit düğme ile pencerenin alt kenarı arasında kayan yazıdan iz görünmez."""
    kotu, n = [], 0
    for w, h in (DIK[0], YATAY[0]):
        pg = ac(b, CUMA, w, h)
        pg.wait_for_timeout(1300)
        for y in range(0, 300, 19):
            o = pg.evaluate("(y) => { const m = document.querySelector('#ov.on .modal'), d = m.querySelector(':scope > .primary'); m.scrollTop = y; const r = d.getBoundingClientRect(), k = m.getBoundingClientRect(); return [r.left, r.right, r.bottom, k.bottom - 8, m.scrollHeight - m.clientHeight - m.scrollTop]; }", y)
            if o[4] < 30:
                break
            pg.wait_for_timeout(30)
            q = resim(pg)[int(o[2] * 2) + 6:int(o[3] * 2) - 1, int(o[0] * 2) + 4:int(o[1] * 2) - 4]
            n += 1
            if np.abs(q - np.median(q, axis=(0, 1))).max() > 14:
                kotu.append((w, h, y, int(np.abs(q - np.median(q, axis=(0, 1))).max())))
        pg.close()
    bak(f'{motor}: "Güne başla"nın altından yazı sızmaz', n > 18 and not kotu, kotu[:3] or f'{n} konum')


def ok(b, motor):
    """Altta devamı olan pencere okla belli olur, en alta inince ok gider; sabit düğmeli pencerede ok yoktur."""
    pg = ac(b, CUMA, 360, 607)
    pg.wait_for_timeout(500)
    S = "() => document.querySelector('#ov.on .modal').classList.contains('dahasi')"
    sabah = pg.evaluate(S)
    kapat(pg)
    pg.keyboard.press('c')
    pg.wait_for_timeout(400)
    ust = pg.evaluate(S)
    r = pg.evaluate("() => { const m = document.querySelector('#ov.on .modal'), s = getComputedStyle(m, '::after'); return [s.content, s.pointerEvents, s.position]; }")
    pg.evaluate("() => { const m = document.querySelector('#ov.on .modal'); m.scrollTop = m.scrollHeight; }")
    pg.wait_for_timeout(200)
    alt = pg.evaluate(S)
    pg.click('#ov.on [data-kt=yet]')  # daha uzun sekmeye geçince ok geri gelir
    pg.wait_for_timeout(200)
    sekme = pg.evaluate("() => { const m = document.querySelector('#ov.on .modal'); return [m.classList.contains('dahasi'), m.scrollHeight - m.clientHeight - m.scrollTop > 16]; }")
    pg.close()
    bak(f'{motor}: devamı olan pencerede ok var, sonunda yok', [sabah, ust, alt] == [False, True, False] and sekme[0] == sekme[1] and '▾' in r[0] and r[1] == 'none' and 'sticky' in r[2], (sabah, ust, alt, sekme, r))


def dar(b, motor):
    """Dar ekranda bölünen ya da kenara yapışan küçük yazı kalmaz."""
    kotu = []
    for w, h in ((360, 607), (375, 515)):
        pg = sayfa(b, errs, mobil=True, w=w, h=h)
        madde_sec(pg, 'kokain')
        sec(pg, '[data-h]')
        for s in pg.evaluate("() => [...document.querySelectorAll('#ov.on .kd b')].filter((e) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size > e.textContent.trim().split(/\\s+/).length; }).map((e) => e.textContent)"):
            kotu.append((w, 'bölünen ad', s))
        pg.close()
        pg = ac(b, oku('cuma', sesSabah='Kimse bir şey fark etmedi. Aferin. Yarın da böyle olur.'), w, h)
        pg.wait_for_timeout(400)
        o = pg.evaluate("() => { const e = document.querySelector('#ov.on .big-ses'), r = document.createRange(); r.selectNodeContents(e); return [e.getBoundingClientRect().bottom - r.getBoundingClientRect().bottom, new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size]; }")
        if o[0] < 9 or o[1] < 2:
            kotu.append((w, 'söz kenara yapışık', o))
        kapat(pg)
        pg.keyboard.press('c')
        pg.wait_for_timeout(250)
        if pg.evaluate("() => [...document.querySelectorAll('#ov.on .hz')].some((e) => e.getClientRects().length !== 1)"):
            kotu.append((w, 'huy etiketi bölünüyor'))
        kapat(pg)
        git(pg, 'bakkal', 200)
        pg.keyboard.press('e')
        pg.wait_for_timeout(400)
        if pg.evaluate("() => { const e = document.querySelector('#bina.on .ben'), r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().height > 26; }"):
            kotu.append((w, 'enerji iki satır'))
        bina_kapat(pg)
        aksama_gec(pg, 500)
        pg.click('#ov.on [data-x=atla]')
        pg.click('#ov.on [data-c=k]')
        pg.wait_for_timeout(200)
        pg.click('#ov.on .primary')
        pg.wait_for_timeout(200)
        d = pg.evaluate("() => [...document.querySelectorAll('#ov.on .deltas div')].map((e) => { const b = e.lastElementChild.getBoundingClientRect(), s = e.firstElementChild.getBoundingClientRect(); return b.left - s.right; })")
        if not d or min(d) < 4:
            kotu.append((w, 'ad ile sayı bitişik', d and min(d)))
        pg.close()
    bak(f'{motor}: dar ekranda küçük yazılar bölünmez, bitişmez', not kotu, kotu[:3] or '')


# sabit kutular birbirine biner mi, tabelanın yüzde kaçı örtülü
KUTU = """() => { const Q = { gun: '.hud-tl', para: '#stats', harita: '#mini', hedef: '#gorevler', gir: '#mobe', alt: '.hud-br', cubuk: '#joy' }, K = [];
  for (const k in Q) { const e = document.querySelector(Q[k]), L = k === 'hedef' || k === 'para' ? [...e.children] : k === 'alt' ? [...e.querySelectorAll('button')] : [e]; for (const q of L) { const s = getComputedStyle(q), r = q.getBoundingClientRect(); if (s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity && r.width > 4 && r.height > 4) K.push([k, r.left, r.top, r.right, r.bottom]); } }
  const out = []; K.forEach((a, i) => { if (a[1] < -1 || a[2] < -1 || a[3] > innerWidth + 1 || a[4] > innerHeight + 1) out.push(a[0] + ' ekran dışı'); K.slice(i + 1).forEach((c) => { if (a[0] !== c[0] && Math.min(a[3], c[3]) - Math.max(a[1], c[1]) > 3 && Math.min(a[4], c[4]) - Math.max(a[2], c[2]) > 3) out.push(a[0] + ' × ' + c[0]); }); });
  const t = WORLD.tabelaEkran('ev'); let o = 0; for (const a of K) o += Math.max(0, Math.min(t.x + t.w, a[3]) - Math.max(t.x, a[1])) * Math.max(0, Math.min(t.y + t.h, a[4]) - Math.max(t.y, a[2]));
  return { ust: out, tabela: Math.round(100 * o / t.w / t.h), gir: K.some((a) => a[0] === 'gir') }; }"""


def mahalle(b, motor):
    kotu = []
    for ad in ('ilk gün', 'üç görev'):
        if ad == 'ilk gün':
            pg = sayfa(b, errs, mobil=True)
            yeni_oyun(pg, 'kokain')
        else:
            pg = ac(b, dict(CUMA, gorevler=UC), 390, 844)
            pg.wait_for_timeout(300)
            kapat(pg)
        git(pg, 'ev', 150)
        bina_kapat(pg)
        for w, h in DIK + YATAY + [(932, 350), (932, 430), (844, 390), (412, 752), (390, 844)]:
            pg.set_viewport_size({'width': w, 'height': h})
            pg.wait_for_timeout(1300)  # kamera yeni yerine süzülür
            o = pg.evaluate(KUTU)
            if o['ust'] or o['tabela'] > 5 or not o['gir']:
                kotu.append((w, h, ad, o))
        if ad == 'üç görev':  # açılan görev listesi de hiçbir düğmenin altına girmez, hedef satırı görünür
            for w, h in YATAY + [(844, 390), (393, 626)]:
                pg.set_viewport_size({'width': w, 'height': h})
                pg.wait_for_timeout(200)
                pg.click('[data-x=gtog]')
                pg.wait_for_timeout(200)
                o = pg.evaluate(KUTU)
                if any(k in x for x in o['ust'] for k in ('gir', 'alt', 'cubuk', 'dışı')) or not pg.locator('#gorevler .gh').is_visible() or pg.locator('#gorevler .gt:visible').count() != 3:
                    kotu.append((w, h, 'açık liste', o))
                pg.click('[data-x=gtog]')
        pg.close()
    bak(f'{motor}: kutular birbirinin üstüne binmez, "Karamcık Apt." tabelası açıkta', not kotu, kotu[:3] or '')


def ayna(b):
    """Aynanın üst kenarına saç değmez: baş kesilmemiş demektir. Yansıma her boyda ortada bir yüz gösterir."""
    pg = sayfa(b, errs, w=900, h=700)
    pg.goto(URL)
    pg.wait_for_timeout(500)
    kotu = []
    for w, a in [(131, x) for x in range(70, 112, 3)] + [(188, 87), (195, 140), (240, 170)]:
        q = pg.evaluate("([W, A]) => { const c = ADX_SAHNE.resim('yer', W, A, { yer: 'ayna', iyi: 1, saat: 12, hava: 'acik', madde: 'alkol' }, 6); return c.toDataURL().split(',')[1]; }", [w, a])
        im = np.asarray(Image.open(io.BytesIO(base64.b64decode(q))).convert('RGB')).astype(int).sum(2)
        cx, taban = round(w / 2), a - 9
        mh = min(94, taban - 26)
        ust = taban - 20 - mh
        kenar = im[ust, cx - 14:cx + 14]
        icinde = im[ust:ust + mh, cx - 14:cx + 14]
        if kenar.min() < 330 or (icinde < 260).mean() < 0.06:
            kotu.append((w, a, int(kenar.min()), round(float((icinde < 260).mean()), 2)))
    pg.close()
    bak('aynada baş hiçbir ekran boyunda kesilmez', not kotu, kotu[:3] or '17 boy')


def bildirim(b, motor):
    """Seviye bildirimi bir kez çıkar; sayfa yenilenince geri gelmez."""
    veri = json.loads(json.dumps(CUMA))
    veri['nit']['zihin'].update(lv=6, xp=30)
    veri['nit']['irade'].update(xp=0)  # aynı eylem iradeye de deneyim verir; yalnız biri seviye atlasın
    pg = sayfa(b, errs, mobil=True, w=393, h=626)
    pg.add_init_script("window.__b = []; addEventListener('DOMContentLoaded', () => { let son = ''; setInterval(() => { const e = document.getElementById('toast'), v = e && e.classList.contains('on') ? e.innerText : ''; if (v !== son) { son = v; if (v.includes('seviye')) __b.push(v); } }, 40); })")
    kayitla_ac(pg, json.dumps(veri))
    pg.wait_for_timeout(400)
    kapat(pg)
    git(pg, 'ev', 200)
    pg.keyboard.press('e')
    pg.wait_for_timeout(400)
    pg.locator('#bina.on .act', has_text='Kitap oku').click()
    pg.wait_for_timeout(5200)
    ilk = pg.evaluate('__b')
    pg.reload()
    pg.wait_for_timeout(700)
    pg.click('[data-a=devam]')
    pg.wait_for_timeout(600)
    kapat(pg)
    pg.wait_for_timeout(5600)
    son = pg.evaluate('__b')
    pg.close()
    bak(f'{motor}: seviye bildirimi bir kez çıkar, yenileyince tekrarlanmaz', len(ilk) == 1 and 'Zihin 7' in ilk[0] and son == [], (ilk, son))


def parmak(b):
    """Parmak pencerenin neresinde olursa olsun kaydırır (konuşma balonunun üstünde de)."""
    pg = ac(b, CUMA, 393, 560)
    pg.wait_for_timeout(300)
    kapat(pg)
    aksama_gec(pg, 1300)
    cdp = pg.context.new_cdp_session(pg)
    dokun = lambda tip, x=0, y=0: cdp.send('Input.dispatchTouchEvent', {'type': tip, 'touchPoints': [] if tip == 'touchEnd' else [{'x': x, 'y': y}]})
    o = {}
    for q in ('.reps', '#chat', '.halt'):
        pg.evaluate("document.querySelector('#ov.on .modal').scrollTop = 40")
        pg.wait_for_timeout(80)
        x, y = pg.evaluate("q => { const r = document.querySelector('#ov.on ' + q).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }", q)
        dokun('touchStart', x, y)
        for i in range(1, 11):
            pg.wait_for_timeout(16)
            dokun('touchMove', x, y - 6 * i)
        dokun('touchEnd')
        pg.wait_for_timeout(350)
        o[q] = round(pg.evaluate("document.querySelector('#ov.on .modal').scrollTop")) - 40
    sayfa_yerinde = pg.evaluate('scrollY') == 0
    pg.close()
    bak('parmak konuşma balonunun üstündeyken de pencere kayar', min(o.values()) > 20 and sayfa_yerinde, o)


with sync_playwright() as p:
    b = tarayici(p)
    aksam(b, 'Chrome')
    serit(b, 'Chrome')
    ok(b, 'Chrome')
    dar(b, 'Chrome')
    mahalle(b, 'Chrome')
    ayna(b)
    bildirim(b, 'Chrome')
    parmak(b)
    # masaüstünde ok ve kendiliğinden kaydırma yok
    pg = sayfa(b, errs, w=1210, h=603)
    kayitla_ac(pg, json.dumps(CUMA))
    pg.wait_for_timeout(400)
    kapat(pg)
    pg.keyboard.press('c')
    pg.wait_for_timeout(300)
    bak('fareli ekranda pencereler değişmedi', not pg.locator('.dahasi').count())
    b.close()
    b = p.webkit.launch()
    aksam(b, 'Safari motoru')
    serit(b, 'Safari motoru')
    ok(b, 'Safari motoru')
    dar(b, 'Safari motoru')
    mahalle(b, 'Safari motoru')
    b.close()
print('hatalar:', errs[:5] or 'none')
print('BAŞARISIZ: ' + ' | '.join(hata) if hata else 'bütün kontroller geçti')
sys.exit(1 if hata or errs else 0)
