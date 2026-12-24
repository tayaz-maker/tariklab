"""v15.4 telefon hissi ve dayanıklılık.
Koddan ve öykünmeyle doğrulanabilen yarı: dokunma parlaması, basılma tepkisi, takılı kalan hover, kaydırma zinciri, sayfa büyütme, görünen yükseklik, giriş boyu.
Zor veri: uzun, tek harfli, boşluksuz ve emojili ad; sıfır, eksi ve dev para; boş ve dolu çanta; boş telefon ve yüzlerce mesaj; en uzun son başlığı ve kartı. Bir de saatlerce trafik.
Gerçek telefonda bakılacaklar docs/addicted/README.md içinde listeli: bu dosya onları doğruladığını söylemez."""
import base64, io, json, re, sys
import numpy as np
from PIL import Image
from ortak import *
from playwright.sync_api import sync_playwright

errs, hata = [], []


def bak(ad, kosul, ek=''):
    print(('tamam ' if kosul else 'HATA  ') + ad + (f' ({ek})' if ek != '' else ''), flush=True)
    if not kosul:
        hata.append(ad)


CUMA, BITTI = json.loads(open('araclar/cikti/cuma.json').read()), json.loads(open('araclar/cikti/bitti.json').read())
MESAJ = 'Maaşlar yattı mı diye soracaktım da, hani geçen hafta konuşmuştuk ya, senin o iş ne oldu, hallettin mi? Bir ara ara beni, uzun uzun konuşalım; annenler de seni soruyor, bilgin olsun.'
ESYA = ['simit', 'cikolata', 'nane', 'enerji', 'kitap', 'defter', 'satranc', 'kulaklik', 'ayakkabi']


def durum(ad, para, dolu, mesaj):
    s = json.loads(json.dumps(CUMA))
    s.update(ad=ad, para=para, hakedis=abs(para) // 3 or 1700, canta={i: 99 for i in ESYA} if dolu else {}, mesajNo=mesaj, puan=24 if dolu else 0, sev=19)
    s['borc'] = {'kaan': abs(para) // 7 or 500, 'satici': abs(para) // 9 or 850, 'nuri': 321}
    b = s['gelen'][0]
    s['gelen'] = [dict(b, no=i + 1, mid=f'z{i}', metin=(MESAJ, 'Ok', 'Geldinmi')[i % 3]) for i in range(mesaj)]
    return s


# ekran dışına çıkan, kutusunda kesilen ya da bozuk yazı
KUSUR = r"""(kok) => { const W = innerWidth, out = [], ad = (e) => e.tagName.toLowerCase() + '.' + String(e.className).slice(0, 20) + ' "' + (e.innerText || '').trim().slice(0, 30) + '"';
  for (const e of document.querySelectorAll(kok)) { const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (r.width < 1 || r.height < 1 || c.visibility === 'hidden' || c.opacity === '0' || e.closest('h2.akh, #toast')) continue;
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) continue; const g = document.createRange(); g.selectNodeContents(e); const q = g.getBoundingClientRect();
    if (c.textOverflow === 'ellipsis' && c.overflowX === 'hidden') { if (r.right > W + 1.5 || r.left < -1.5) out.push(['ekran dışı', ad(e)]); continue; } // üç noktayla kısalan satırda kutu ekranda kalmalı
    if (q.right > W + 1.5 || q.left < -1.5) out.push(['ekran dışı', ad(e)]);
    for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if ((s.overflowX === 'hidden' || s.overflowX === 'clip') && s.textOverflow !== 'ellipsis') { const b = p.getBoundingClientRect(); if (q.right > b.right + 1.5 || q.left < b.left - 1.5) { out.push(['kesik', ad(e)]); break; } } }
    if (/undefined|NaN|\[object|\uFFFD|&lt;|&amp;|&quot;/.test(e.innerText || '')) out.push(['bozuk yazı', ad(e)]); }
  for (const m of document.querySelectorAll('#ov.on .modal, #bina.on, #tel.on .tel-ic, #saatb.on .saatic')) if (m.scrollWidth > m.clientWidth + 1) out.push(['pencere yana kayıyor', m.className, m.scrollWidth - m.clientWidth]);
  return out.slice(0, 6); }"""
KOK = '#ov.on .modal *, #bina.on *, .hud *, #tel.on *, #saatb.on *'
BIN = "() => { const r = (q) => document.querySelector(q).getBoundingClientRect(), a = r('.hud-tl'), b = r('.hs[data-k=para]'); return Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)); }"


def basilir(pg, cdp, kok):
    """Dokunulan her şeyin basılı hâli farklı mı? (tarayıcıya :active zorlanır, hesaplanan görünüm karşılaştırılır)"""
    k = cdp.send('DOM.getDocument', {'depth': 0})['root']['nodeId']
    kotu, n = [], 0
    for d in cdp.send('DOM.querySelectorAll', {'nodeId': k, 'selector': kok})['nodeIds']:
        o = cdp.send('DOM.resolveNode', {'nodeId': d})['object']['objectId']
        oku = lambda: json.loads(cdp.send('Runtime.callFunctionOn', {'objectId': o, 'returnByValue': True, 'functionDeclaration': "function () { const c = getComputedStyle(this), r = this.getBoundingClientRect(); return JSON.stringify({ g: r.width > 1 && r.height > 1 && !this.disabled, s: [c.filter, c.translate], p: c.webkitTapHighlightColor, ad: this.tagName + '.' + this.className + ' ' + (this.innerText || '').slice(0, 20) }); }"})['result']['value'])
        a = oku()
        if not a['g']:
            continue
        n += 1
        cdp.send('CSS.forcePseudoState', {'nodeId': d, 'forcedPseudoClasses': ['active']})
        b = oku()
        cdp.send('CSS.forcePseudoState', {'nodeId': d, 'forcedPseudoClasses': []})
        if a['s'] == b['s'] or a['p'] not in ('rgba(0, 0, 0, 0)', 'transparent'):
            kotu.append(a['ad'])
    return n, kotu


DOKUN = '#ov.on button, #ov.on a, #ov.on summary, #ov.on .ksw, #bina.on button, #tel.on button, #tel.on a, #saatb.on button, .hud button, .hud a, #mini'

with sync_playwright() as p:
    b = tarayici(p)

    # ---------- 1) telefon hissi ----------
    pg = sayfa(b, errs, mobil=True)
    cdp = pg.context.new_cdp_session(pg)
    kayitla_ac(pg, json.dumps(durum('Deneme', 153, False, 12)))
    for x in ('DOM', 'CSS', 'Runtime'):
        cdp.send(x + '.enable')
    m = pg.evaluate("document.querySelector('meta[name=viewport]').content")
    bak('sayfa büyütülebilir', 'user-scalable' not in m and 'maximum-scale' not in m, m)
    ciplak = pg.evaluate("""() => { const L = []; const gez = (R, m) => { for (const r of R) { if (r.selectorText && r.selectorText.includes(':hover') && !m.some((x) => /hover:\\s*hover/.test(x) && /pointer:\\s*fine/.test(x))) L.push(r.selectorText); if (r.cssRules && !r.selectorText) gez(r.cssRules, r.media ? m.concat(r.media.mediaText) : m); } }; for (const s of document.styleSheets) gez(s.cssRules, []); return L; }""")
    bak('hover kuralları yalnız fareli ekranda', not ciplak, ciplak[:4] or '')
    n, kotu = basilir(pg, cdp, DOKUN)
    kapat(pg)
    toplam, kt = n, list(kotu)
    for ad in (None, *UYGULAMALAR, 'saat', 'bina'):
        if ad == 'saat':
            telefon_kapat(pg)
            pg.click('#saat')
            pg.wait_for_timeout(300)
        elif ad == 'bina':
            pg.click('#saatb .x')
            pg.wait_for_timeout(250)
            pg.evaluate("WORLD.isinlan('bakkal')")
            pg.wait_for_timeout(300)
            pg.keyboard.press('e')
            pg.wait_for_timeout(400)
        else:
            telefon(pg, ad)
        n, kotu = basilir(pg, cdp, DOKUN)
        toplam += n
        kt += kotu
    bak('her düğmenin basılma tepkisi var, gri parlama yok', toplam > 150 and not kt, f'{toplam} düğme' + (f', eksik {kt[:4]}' if kt else ''))

    # dokunulan düğme basılı görünümde takılı kalmaz
    pg.evaluate("WORLD.isinlan('bakkal')")
    gor = "() => { const e = document.querySelector('#bina.on .act:not(:disabled)'), c = getComputedStyle(e); return [c.transform, c.translate, c.filter, c.borderImageSource.length].join('|'); }"
    bina_kapat(pg)
    pg.keyboard.press('e')
    pg.wait_for_timeout(400)
    once = pg.evaluate(gor)
    pg.evaluate("document.querySelectorAll('#bina.on .act').forEach((x) => { x.onclick = null; })")
    r = pg.locator('#bina.on .act:not(:disabled)').first.bounding_box()
    pg.touchscreen.tap(r['x'] + 20, r['y'] + 12)
    pg.wait_for_timeout(200)
    bak('dokunulan düğme basılı kalmaz', pg.locator('#bina.on').count() == 0 or pg.evaluate(gor) == once)

    # pencere kayarken arkadaki sayfa ne kayar ne yenilenir
    bina_kapat(pg)
    pg.keyboard.press('c')
    pg.wait_for_timeout(400)
    k = pg.evaluate("""() => { const f = (e) => getComputedStyle(e).overscrollBehaviorY, L = [...document.querySelectorAll('*')].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.clientHeight > 40); return { kok: [f(document.documentElement), f(document.body)], ic: L.filter((e) => { for (let q = e; q && q !== document.body; q = q.parentElement) if (/contain|none/.test(f(q))) return false; return true; }).map((e) => e.className || e.tagName) }; }""")
    bak('kaydırma zinciri kapalı', k['kok'] == ['none', 'none'] and not k['ic'], k)
    r = pg.locator('#ov.on .modal').bounding_box()
    orta = (r['x'] + r['width'] / 2, r['y'] + r['height'] / 2)
    for _ in range(4):
        cdp.send('Input.synthesizeScrollGesture', {'x': orta[0], 'y': orta[1], 'yDistance': -500, 'speed': 2400})
    alt = pg.evaluate("[document.querySelector('#ov.on .modal').scrollTop, scrollY, visualViewport.offsetTop]")
    bak('pencere sonuna kadar kayar, sayfa yerinde durur', alt[0] > 100 and alt[1] == 0 and alt[2] == 0, alt)
    kapat(pg)

    # iki parmakla büyütme: haritada da çalışır (büyütüp sıkışılmaz), yürüme emri sayılmaz
    pg.evaluate("WORLD.isinlan('park')")
    pg.wait_for_timeout(300)
    cdp.send('Input.synthesizePinchGesture', {'x': 200, 'y': 330, 'scaleFactor': 2, 'relativeSpeed': 900})
    b1 = pg.evaluate("visualViewport.scale")
    cdp.send('Input.synthesizePinchGesture', {'x': 90, 'y': 150, 'scaleFactor': 0.3, 'relativeSpeed': 900})  # büyütülmüşken görünen alan küçüktür
    b2 = pg.evaluate("visualViewport.scale")
    bak('haritada iki parmakla büyütülür ve geri küçülür', b1 > 1.5 and b2 < 1.05, f'{b1:.2f} → {b2:.2f}')
    pg.close()

    # giriş kutuları ve görünen yükseklik
    pg = sayfa(b, errs, mobil=True)
    madde_sec(pg, 'alkol')
    sec(pg, '[data-h]')
    g = pg.evaluate("[...document.querySelectorAll('input:not([type=checkbox]), textarea, select')].map((e) => parseFloat(getComputedStyle(e).fontSize))")
    bak('yazı kutuları en az 16 piksel', g and min(g) >= 16, g)
    css = open('src/style.css', encoding='utf-8').read()
    eksik = [x for x in re.findall(r'[^{}]*\{[^{}]*100vh[^{}]*\}', css) if x.count('100vh') != x.count('100dvh')]
    bak('tam yükseklik her yerde görünen yüksekliğe uyar (dvh)', not eksik, eksik[:2] or css.count('100dvh'))
    pg.close()

    # çentik ve alt çizgi: boşluk bildiren ekranda hiçbir düğme ve yazı onların altında kalmaz
    ICERDE = """(I) => { const W = innerWidth, H = innerHeight, out = [];
      for (const e of document.querySelectorAll('#ov.on button, #ov.on a, #ov.on h2:not(.akh), #bina.on button, #bina.on b, #tel.on button, #tel.on a, #saatb.on button, .hud button, #mini, .hud-tl b, .hs b, .joy, .mob-e.on')) { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > H) continue;
        let gor = true; for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(p).overflowY)) { const b = p.getBoundingClientRect(); if (r.bottom > b.bottom + 2 || r.top < b.top - 2) { gor = false; break; } }
        if (gor && (r.top < I.top - 1 || r.bottom > H - I.bottom + 1 || r.left < I.left - 1 || r.right > W - I.right + 1)) out.push(String(e.className || e.id).slice(0, 14) + ' ' + (e.innerText || '').trim().slice(0, 14)); }
      return out.slice(0, 4); }"""
    for w, h, I in ((393, 852, dict(top=59, bottom=34, left=0, right=0)), (852, 393, dict(top=0, bottom=21, left=59, right=59))):
        pg = sayfa(b, errs, mobil=True, w=w, h=h)
        c = pg.context.new_cdp_session(pg)
        c.send('Emulation.setSafeAreaInsetsOverride', {'insets': {**I, **{k + 'Max': v for k, v in I.items()}}})
        kayitla_ac(pg, json.dumps(durum('Deneme', 153, False, 12)))
        K = {'sabah': pg.evaluate(ICERDE, I)}
        kapat(pg)
        K['ana ekran'] = pg.evaluate(ICERDE, I)
        for ad, tus in (('telefon', 'p'), ('saat', 'k'), ('karakter', 'c'), ('harita', 'm')):
            pg.keyboard.press(tus)
            pg.wait_for_timeout(350)
            K[ad] = pg.evaluate(ICERDE, I)
            pg.keyboard.press(tus)
            pg.wait_for_timeout(200)
            kapat(pg)
        pg.evaluate("WORLD.isinlan('ev')")
        pg.wait_for_timeout(200)
        pg.keyboard.press('e')
        pg.wait_for_timeout(400)
        K['ev'] = pg.evaluate(ICERDE, I)
        aksama_gec(pg, 900)
        K['akşam'] = pg.evaluate(ICERDE, I)
        K = {k: v for k, v in K.items() if v}
        bak(f'çentikli ekran taklidi {w}x{h}: hiçbir düğme çentiğin ya da alt çizginin altında değil', not K, K or '')
        pg.close()

    # alt çubuk: kenara yapışmaz, "Günü bitir" tek satır
    for w in (360, 375, 390, 412):
        pg = sayfa(b, errs, mobil=True, w=w, h=800)
        kayitla_ac(pg, json.dumps(durum('Deneme', 153, True, 2)))
        kapat(pg)
        r = pg.evaluate("() => { const q = document.createRange(), g = document.querySelector('#go'), k = document.querySelector('#phonebtn').getBoundingClientRect(); q.selectNodeContents(g); return [Math.round(k.left), new Set([...q.getClientRects()].map((x) => Math.round(x.top / 8))).size, Math.round(innerWidth - g.getBoundingClientRect().right)]; }")
        bak(f'alt çubuk {w}: kenarda boşluk var, "Günü bitir" tek satır', r[0] >= 8 and r[1] == 1 and r[2] >= 6, r)
        pg.close()

    # ---------- 2) zor veri ----------
    ZOR = [('boşluksuz uzun ad, dev borç, dolu çanta, 300 mesaj', ('Kahramanmaraşlıoğl', -1234567, True, 300)), ('tek harf, sıfır para, boş çanta, boş telefon', ('A', 0, False, 0)),
           ('emojili ad, tek mesaj', ('🔥🦁🇹🇷👨\u200d👩\u200d👧', 1, False, 1)), ('özel işaretli ad, milyar', ('Ali<b>&"Can\'', 100000000, True, 40)), ('sağdan sola ad', ('محمد عبد الله', 45000, True, 5))]
    for i, (ad, v) in enumerate(ZOR):
        for w, h in ((320, 568), (390, 844), (844, 390)) if i < 2 else ((360, 640),):
            pg = sayfa(b, errs, mobil=True, w=w, h=h)
            kayitla_ac(pg, json.dumps(durum(*v)))
            kapat(pg)
            K = [('ana ekran', pg.evaluate(KUSUR, KOK))]
            bindi = pg.evaluate(BIN)
            pg.keyboard.press('c')
            pg.wait_for_timeout(250)
            isim = pg.locator('#ov.on h2').first.inner_text()
            for t in ('nit', 'yet', 'canta'):
                pg.click(f'#ov.on [data-kt={t}]')
                K.append(('karakter ' + t, pg.evaluate(KUSUR, KOK)))
            kapat(pg)
            telefon(pg)
            K.append(('telefon ana ekran', pg.evaluate(KUSUR, KOK)))
            for t in UYGULAMALAR:
                telefon(pg, t, 80)
                K.append(('telefon ' + t, pg.evaluate(KUSUR, KOK)))
                if t == 'rehber':
                    for k in ('partner', 'satici') if v[1] else ('aile',):
                        pg.click(f'#tel [data-kisi={k}]')
                        K.append(('kişi ' + k, pg.evaluate(KUSUR, KOK)))
                        pg.click('#tel [data-ts=geri]')
            telefon_kapat(pg)
            pg.click('#saat')
            for t in ('nabiz', 'beden', 'nefes'):
                pg.click(f'#saatb [data-sy={t}]')
                pg.wait_for_timeout(80)
                K.append(('saat ' + t, pg.evaluate(KUSUR, KOK)))
            pg.click('#saatb .x')
            K = [x for x in K if x[1]]
            bak(f'{ad}: {w}x{h} taşma, kesilme, bozuk yazı yok', not K and bindi == 0 and isim == v[0], K[:2] or (bindi, isim) if K or bindi or isim != v[0] else '')
            pg.close()

    pg = sayfa(b, errs, w=800, h=600)
    pg.goto(URL)
    r = pg.evaluate("() => ['Ü', 'U'].map((m) => { const c = document.createElement('canvas'); c.width = c.height = 12; const g = c.getContext('2d'); ADX_PIX.yaz(g, m, 2, 4, '#fff', true); return [...g.getImageData(0, 0, 12, 12).data].filter((v, i) => i % 4 === 3 && v).length; })")
    bak('küçük piksel yazısında Ü noktalı', r[0] != r[1], r)
    pg.close()

    # en uzun son başlığı, üç haneli sayılar, uzun ad; kart ve GIF
    s = json.loads(json.dumps(BITTI))
    e = s['bitti']
    s.update(ad='Kahramanmaraşlıoğl', madde='xanax', geceler=list('dkudkudddkkuuddkdkuddkdkuddkdd'))
    e.update(id='coklu', baslik='Çoklu Bağımlılık', alt='Xanax · Birden fazla madde', madde='xanax', karisim=123, degisimler=['Alkol → Bonzai', 'Bonzai → Kokain', 'Kokain → Metamfetamin'], maddeler=[dict(ad=a, bag=99) for a in ('Alkol', 'Esrar', 'Bonzai', 'Kokain', 'Eroin', 'Metamfetamin', 'Ekstazi', 'Ketamin', 'Xanax', 'Lirika', 'Bahis')])
    e['epilog'][-1][1] = 'Kahramanmaraşlıoğl, seviye 19. En güçlü yanın İrade (10).'
    e['sayilar'].update(diren=30, kullanim=128, kayma=100, yalan=999)
    for w, h in ((320, 568), (844, 390)):
        pg = sayfa(b, errs, mobil=True, w=w, h=h)
        kayitla_ac(pg, json.dumps(s))
        pg.mouse.click(5, 5)
        pg.wait_for_timeout(700)
        K = pg.evaluate(KUSUR, KOK)
        pg.click('[data-a=kart]')
        pg.wait_for_selector('.kartw img')
        K += pg.evaluate(KUSUR, KOK)
        bak(f'en uzun son başlığı {w}x{h}: ekran ve kart penceresi sağlam', not K, K or '')
        if w == 320:
            im = np.asarray(Image.open(io.BytesIO(base64.b64decode(pg.evaluate("document.querySelector('[data-x=indir]').href").split(',')[1]))).convert('L'))[::5, ::5]
            kenar = int(max(im[y0:y1, x0:x1].max() for y0, y1 in ((121, 160), (188, 224)) for x0, x1 in ((0, 3), (213, 216))))
            bak('en uzun başlık ve üç haneli sayılar kartın kenarına değmez', kenar < 40, kenar)
            pg.click('[data-x=gif]')
            pg.wait_for_selector('[data-x=gindir]', timeout=60000)
            boy = pg.evaluate("fetch(document.querySelector('[data-x=gindir]').href).then((r) => r.blob()).then((b) => b.size)")
            bak('aynı kartın GIF\'i 3 MB altında', boy < 3e6, f'{boy / 1e6:.2f} MB')
        pg.close()

    # ---------- 3) saatlerce trafik: araçlar ve yayalar çakışmaz, kimse sonsuza dek beklemez ----------
    pg = sayfa(b, errs, w=1210, h=603)
    yeni_oyun(pg)
    r = pg.evaluate("""() => { WORLD.durdu = true; let cak = 0, ez = 0, enk = 0, gecis = 0;
      for (const [faz, saat] of [['gun', 8], ['gun', 13], ['aksam', 21]]) for (const dt of [1 / 60, 0.05]) { WORLD.guncelle({ faz, saat, hava: 'acik', istek: 50 }); const son = {}, dur = {}; let i = 0;
        WORLD.sar(20 * 60, dt, () => { if (++i % Math.round(0.2 / dt)) return; const T = WORLD.trafik();
          for (const y of WORLD.yayalar()) if (T.some((a) => Math.abs(y.x - a.x) < a.w / 2 - 5 && Math.abs(y.y - a.y) < (a.yatay ? 8 : a.h / 2 - 6))) ez++;
          T.forEach((a, k) => { for (const c of T.slice(k + 1)) if (a.yatay !== c.yatay && Math.abs(a.x - c.x) < (a.w + c.w) / 2 - 8 && Math.abs(a.y - c.y) < (a.h + c.h) / 2 - 10) cak++; const o = son[a.id]; if (o) { const h = Math.hypot(a.x - o[0], a.y - o[1]); if (h > 200) gecis++; dur[a.id] = h < 0.4 ? (dur[a.id] || 0) + 0.2 : 0; enk = Math.max(enk, dur[a.id]); } son[a.id] = [a.x, a.y]; }); }); }
      WORLD.durdu = false; return { cak, ez, enk: Math.round(enk), gecis }; }""")
    bak('iki saatlik trafikte araçlar üst üste binmez', r['cak'] == 0, r)
    bak('iki saatlik trafikte araç yayaya değmez', r['ez'] == 0)
    bak('trafik akar, kimse sonsuza dek beklemez', r['enk'] < 40 and r['gecis'] > 2000, f"en uzun bekleme {r['enk']} sn, {r['gecis']} geçiş")
    pg.close()
    b.close()

print('errors:', sorted(set(errs)) or 'none')
print('kalan:', hata or 'yok')
sys.exit(1 if errs or hata else 0)
