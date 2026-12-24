"""v15.3 paylaşım kartı: durağan resim ve hareketli kart (GIF). İki motorda da: üretim, ilerleme, iptal, paylaşma, indirme, arka plan işçisi kapalıyken ve üretim bozukken ne olduğu.
Üretilen dosya da okunur: boyut, tek palet, tam sayı büyütme, yazılar her karede okunur, kutular sırayla yanar, döngünün ek yeri görünmez."""
import base64, io, json, sys
import numpy as np
from PIL import Image, ImageSequence
from ortak import *
from playwright.sync_api import sync_playwright

errs, hata, ag = [], [], []


def bak(ad, kosul, ek=''):
    print(('tamam ' if kosul else 'HATA  ') + ad + (f' ({ek})' if ek != '' else ''), flush=True)
    if not kosul:
        hata.append(ad)


# __agir: işçinin her adımı bu kadar ms uzar. İptal ancak iş gerçekten sürerken denenirse bir şey söyler; yoksa GIF, düğmeye varmadan bitebiliyor
# sayaçlar: işçi ve adres (blob) açılıp kapanışı, en uzun donma, paylaşım çağrıları
ISLE = """(() => {
  window.__s = { isci: 0, bitis: 0, blob: 0, birak: 0, donma: 0, pay: [], indir: 0 }; const W = window.Worker, a = URL.createObjectURL.bind(URL), r = URL.revokeObjectURL.bind(URL);
  window.Worker = function (u) { __s.isci++; const w = new W(window.__agir ? a(new Blob([`const p = self.postMessage.bind(self); self.postMessage = (...x) => { const s = Date.now(); while (Date.now() - s < ${window.__agir}); p(...x); }; importScripts('${u}');`], { type: 'text/javascript' })) : u), t = w.terminate.bind(w); w.terminate = () => { __s.bitis++; t(); }; return w; };
  URL.createObjectURL = (b) => { __s.blob++; return a(b); }; URL.revokeObjectURL = (u) => { __s.birak++; r(u); };
  let son = 0; const f = (t) => { if (son && window.__olc) __s.donma = Math.max(__s.donma, t - son); son = t; requestAnimationFrame(f); }; requestAnimationFrame(f);
  window.__ilerle = []; new MutationObserver(() => { const b = document.querySelector('.gifb'); if (b) { const v = +b.getAttribute('aria-valuenow'), L = window.__ilerle; if (L[L.length - 1] !== v) L.push(v); } }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-valuenow'] });
})()"""
PAYLAS = """(() => { navigator.canShare = (x) => !!(x && x.files && x.files.length); navigator.share = (x) => { __s.pay.push([x.files[0].name, x.files[0].type, x.files[0].size, x.text]); const h = window.__payHata; return h ? Promise.reject(Object.assign(new Error(h), { name: h })) : Promise.resolve(); }; })()"""
bitti = open('araclar/cikti/bitti.json').read()


def kart(b, ek='', paylasim=True, w=390, h=844):
    pg = sayfa(b, errs, w=w, h=h)
    pg.on('request', lambda r: ag.append(r.url) if not r.url.startswith(('blob:', 'data:', URL.rsplit('/', 1)[0])) else None)
    pg.add_init_script(ISLE + ';' + (PAYLAS if paylasim else 'navigator.canShare=undefined;navigator.share=undefined') + ';' + ek)
    kayitla_ac(pg, bitti)
    pg.click('[data-a=kart]')
    pg.wait_for_selector('.kartw img')
    return pg


def uret(pg, sure=60000):
    pg.click('[data-x=gif]')
    pg.wait_for_selector('[data-x=gindir]', timeout=sure)


def bayt(pg):
    return base64.b64decode(pg.evaluate("""async () => { const b = await (await fetch(document.querySelector('[data-x=gindir]').href)).arrayBuffer(), B = new Uint8Array(b); let s = ''; for (let i = 0; i < B.length; i += 32768) s += String.fromCharCode.apply(null, B.subarray(i, i + 32768)); return btoa(s); }"""))


def yerel_palet(d):
    """GIF bloklarını yürür: (genel palet boyu, kendi paleti olan kare sayısı, kare sayısı)"""
    i, yer, n = 13, 0, 0
    genel = 2 << (d[10] & 7) if d[10] & 128 else 0
    i += genel * 3
    while d[i] != 0x3B:
        if d[i] == 0x21:
            i += 2
        else:
            n += 1
            f = d[i + 9]
            yer += f >> 7
            i += 10 + (3 * (2 << (f & 7)) if f & 128 else 0) + 1
        while d[i]:
            i += d[i] + 1
        i += 1
    return genel, yer, n


def incele(ad, d, png, kat=5, dalga=30):
    im = Image.open(io.BytesIO(d))
    A = [np.asarray(f.convert('RGB')).astype(np.int16) for f in ImageSequence.Iterator(im)]
    sure = {f.info.get('duration') for f in ImageSequence.Iterator(im)}
    P = np.asarray(Image.open(io.BytesIO(png)).convert('RGB')).astype(np.int16)[::5, ::5]
    K = [a[::kat, ::kat] for a in A]
    bak(f'{ad}: {216 * kat}x{270 * kat}, 40 kare, 3,2 saniye, sonsuz döngü', im.size == (216 * kat, 270 * kat) and len(A) == 40 and sure == {80} and im.info.get('loop') == 0, f'{im.size} {len(A)} {sure} {im.info.get("loop")}')
    bak(f'{ad}: 3 MB altında', len(d) < 3e6, f'{len(d) / 1e6:.2f} MB')
    g, y, n = yerel_palet(d)
    bak(f'{ad}: tek ve sabit palet', g == 256 and y == 0 and n == 40, f'{g} {y} {n}')
    bak(f'{ad}: her nokta tam {kat}x{kat}, bulanıklık yok', all(np.array_equal(np.repeat(np.repeat(k, kat, 0), kat, 1), a) for k, a in zip(K, A)))
    alt = np.abs(K[0][118:] - P[118:]).mean()
    bak(f'{ad}: ilk kare dinlenik, yazılar resimdekiyle aynı', alt < 1.2, f'{alt:.2f}')
    # yazılar: resimdeki parlak noktalar her karede zeminden aynı güçte ayrılır
    L = lambda a: a @ np.array([0.3, 0.59, 0.11])
    en = 9
    for y0, y1 in ((122, 146), (149, 160), (211, 222), (258, 269)):
        p = L(P[y0:y1])
        m = p > (p.max() + np.median(p)) / 2
        z = [L(k[y0:y1]) for k in K]
        f0 = z[0][m].mean() - z[0][~m].mean()
        en = min(en, min((k[m].mean() - k[~m].mean()) / f0 for k in z))
    bak(f'{ad}: başlık, alt satır, etiketler ve adres her karede okunur', en > 0.85, f'en düşük karşıtlık %{en * 100:.0f}')
    # sayılar en çok 5 nokta oynar, biçimi bozulmaz
    kotu, oynadi = 0, 0
    for i in range(4):
        x0, x1 = 108 - 78 + i * 52 - 25, 108 - 78 + i * 52 + 25
        t = L(P[190:210, x0:x1])
        s = t > 90
        for k in K:
            uy = [(np.logical_and(s, (L(k[190 + dy:210 + dy, x0:x1]) > 90)).sum() / max(1, s.sum()), dy) for dy in range(-5, 3)]
            u, dy = max(uy, key=lambda q: (q[0], -abs(q[1])))
            kotu += u < 0.97
            oynadi |= dy != 0
    bak(f'{ad}: sayılar her karede okunur ve yerine oturur', kotu == 0 and bool(oynadi), kotu)
    # kutular sırayla parlar
    kx = [(int(108 - 15 * 6.6 + (i % 15) * 13.2 + 1) + 5, 162 + i // 15 * 13 + 5) for i in range(30)]
    isik = [int(np.argmax([L(k)[y - 1:y + 2, x - 1:x + 2].mean() for k in K])) for x, y in kx][:dalga]
    parla = all(L(K[q])[y, x] > L(P)[y, x] + 12 for q, (x, y) in zip(isik, kx))
    bak(f'{ad}: gecelerin kutuları sırayla yanar', parla and all(a <= b for a, b in zip(isik, isik[1:])) and isik[-1] > isik[0], isik[:3] + isik[-2:])
    fark = [float(np.abs(K[(i + 1) % 40] - K[i]).mean()) for i in range(40)]
    bak(f'{ad}: tablo canlı, döngünün ek yeri görünmez', fark[-1] <= max(fark[:-1]) and all(f > 0 for f in fark), f'ek {fark[-1]:.2f}, en büyük {max(fark[:-1]):.2f}')
    logo = [L(k[228:250, 50:98]).mean() for k in K]
    bak(f'{ad}: logo hafif titrer, hiç sönmez', 0.6 < min(logo) / max(logo) < 0.97, f'{min(logo) / max(logo):.2f}')


def png_al(pg):
    return base64.b64decode(pg.evaluate("document.querySelector('[data-x=indir]').href").split(',')[1])


def dene(ad, b, yavas=None):
    # 1) üretim ve paylaşma
    pg = kart(b)
    s0 = pg.evaluate("({ ...__s, kayit: localStorage.getItem('%s') })" % KAYIT)
    bak(f'{ad}: basılmadan hiçbir şey üretilmez', s0['isci'] == 0 and s0['blob'] == 0 and pg.locator('[data-x=gif]').inner_text().lower().startswith('gif olarak'), pg.locator('[data-x=gif]').inner_text())
    png = png_al(pg)
    bak(f'{ad}: resim yerinde ve 1080x1350', Image.open(io.BytesIO(png)).size == (1080, 1350) and pg.locator('[data-x=indir]').get_attribute('download') == 'addicted-sonuc.png')
    if yavas:
        yavas(pg, 4)
    pg.evaluate("window.__olc = true")
    uret(pg)
    pg.evaluate("window.__olc = false")
    if yavas:
        yavas(pg, 1)
    s1, L = pg.evaluate("__s"), pg.evaluate("__ilerle")
    bak(f'{ad}: ilerleme görünür ve hep artar', len(L) >= 8 and L == sorted(L) and L[-1] >= 85, f'{len(L)} adım, son %{L[-1]}')
    bak(f'{ad}: üretirken ekran donmaz' + (' (4 kat yavaş işlemci)' if yavas else ''), s1['donma'] < 600, f"en uzun ara {s1['donma']:.0f} ms")
    bak(f'{ad}: işçi işini bitirince kapanır', s1['isci'] == 1 and s1['bitis'] >= 1)
    d = bayt(pg)
    bak(f'{ad}: dosya adı ve boyutu yazılı', pg.locator('[data-x=gindir]').get_attribute('download') == 'addicted-sonuc.gif' and 'MB' in pg.locator('.gifk').inner_text(), pg.locator('.gifk .kipucu').inner_text())
    bak(f'{ad}: önizleme hareketli karta geçer', pg.evaluate("(async () => { const i = document.querySelector('.kartw img'); await i.decode().catch(() => {}); return i.src === document.querySelector('[data-x=gindir]').href && i.naturalWidth === 1080; })()"))
    incele(ad, d, png)
    bak(f'{ad}: kayıt değişmez', pg.evaluate("localStorage.getItem('%s')" % KAYIT) == s0['kayit'])
    pg.click('[data-x=gpaylas]')
    p = pg.evaluate("__s.pay")
    bak(f'{ad}: GIF dosya olarak paylaşılır', len(p) == 1 and p[0][:3] == ['addicted-sonuc.gif', 'image/gif', len(d)] and 'tariklab.com/oyna/addicted' in p[0][3], p)
    pg.click('[data-x=paylas]')
    p = pg.evaluate("__s.pay")
    bak(f'{ad}: resim de eskisi gibi paylaşılır', len(p) == 2 and p[1][:3] == ['addicted-sonuc.png', 'image/png', len(png)], p[1][:3] if len(p) > 1 else p)
    # vazgeçilen paylaşım indirme başlatmaz, bozulan başlatır
    pg.evaluate("document.querySelector('[data-x=gindir]').addEventListener('click', (e) => { e.preventDefault(); __s.indir++; })")
    for h, n in (('AbortError', 0), ('NotAllowedError', 1)):
        pg.evaluate("h => { window.__payHata = h; }", h)
        pg.click('[data-x=gpaylas]')
        pg.wait_for_timeout(150)
        bak(f'{ad}: paylaşım {h} verince ' + ('indirme başlamaz' if n == 0 else 'indirmeye düşer'), pg.evaluate("__s.indir") == n)
    pg.click('[data-x=geri]')
    pg.wait_for_timeout(300)
    bak(f'{ad}: Geri sonuç ekranına döner, adresler bırakılır', pg.locator('[data-a=kart]').count() == 1 and pg.evaluate("__s.blob === __s.birak"), pg.evaluate("[__s.blob, __s.birak]"))
    pg.close()

    # 2) yarıda bırakma: düğmeyle ve pencereden çıkarak
    pg = kart(b)
    if yavas:
        yavas(pg, 6)
    pg.evaluate("window.__agir = 150")
    # ilki kodlama sürerken (işçi çalışıyor), ikincisi daha kareler çizilirken
    for nasil, esik in (('vazgec', 30), ('geri', 5)):
        pg.click('[data-x=gif]')
        pg.wait_for_function("e => +(document.querySelector('.gifb') || { getAttribute: () => 0 }).getAttribute('aria-valuenow') >= e", arg=esik)
        orta = pg.evaluate("+document.querySelector('.gifb').getAttribute('aria-valuenow')")
        pg.click(f'[data-x={nasil}]')
        pg.wait_for_timeout(1500)
        s = pg.evaluate("__s")
        temiz = s['isci'] == s['bitis'] == (1 if nasil == 'vazgec' else s['isci']) and pg.locator('[data-x=gindir]').count() == 0
        bak(f'{ad}: %{orta} iken ' + ('Vazgeç işi bırakır, düğme geri gelir' if nasil == 'vazgec' else 'Geri de işi bırakır'), temiz and pg.locator('[data-x=gif]' if nasil == 'vazgec' else '[data-a=kart]').count() == 1, f"işçi {s['isci']}/{s['bitis']}")
        if nasil == 'vazgec':
            bak(f'{ad}: resim yerinde kalır', pg.evaluate("document.querySelector('.kartw img').src.startsWith('data:image/png')"))
    if yavas:
        yavas(pg, 1)
    pg.evaluate("window.__agir = 0")
    pg.click('[data-a=kart]')
    uret(pg)
    bak(f'{ad}: bırakıldıktan sonra yeniden üretilir', bayt(pg)[:6] == b'GIF89a')
    pg.close()

    # 3) dosya paylaşımı yoksa indirme
    pg = kart(b, paylasim=False)
    uret(pg)
    bak(f'{ad}: paylaşım yoksa yalnız indirme çıkar', pg.locator('[data-x=gpaylas]').count() == 0 and 'İndirip gönderebilirsin' in pg.locator('.gifk').inner_text())
    d = bayt(pg)
    with pg.expect_download() as x:
        pg.click('[data-x=gindir]')
    bak(f'{ad}: GIF iner', x.value.suggested_filename == 'addicted-sonuc.gif' and pathlib.Path(x.value.path()).read_bytes() == d, x.value.suggested_filename)
    pg.close()

    # 4) arka plan işçisi açılamazsa sayfada, küçük adımlarla
    for yol, ek in (('işçi yasaksa', "window.Worker = function () { throw new Error('yasak'); };"), ('işçi bozuksa', "{ const W = Worker; window.Worker = function () { const w = new W('data:text/javascript,throw 1'); return w; }; }")):
        pg = kart(b, ek)
        pg.evaluate("window.__olc = true")
        uret(pg)
        s = pg.evaluate("__s")
        g = Image.open(io.BytesIO(bayt(pg)))
        bak(f'{ad}: {yol} GIF yine üretilir, ekran donmaz', g.n_frames == 40 and g.size == (864, 1080) and s['donma'] < 600, f"{g.size}, en uzun ara {s['donma']:.0f} ms")
        pg.close()

    # 5) üretim tamamen bozuksa resim durur
    pg = kart(b, "Object.defineProperty(window, 'ADX_GIFENC', { get: () => () => { throw new Error('bozuk'); }, set() {} });")
    pg.click('[data-x=gif]')
    pg.wait_for_selector('.gifk [role=status]')
    bak(f'{ad}: üretilemezse söyler, resme düşer', 'üretilemedi' in pg.locator('.gifk').inner_text() and pg.evaluate("document.querySelector('.kartw img').src.startsWith('data:image/png')"), pg.locator('.gifk').inner_text().replace('\n', ' | '))
    pg.click('[data-x=paylas]')
    bak(f'{ad}: resim yine paylaşılır', pg.evaluate("__s.pay.length") == 1)
    pg.close()

    # 6) Sonsuz gece kartı
    pg = sayfa(b, errs, w=390, h=844)
    pg.add_init_script(ISLE + ';' + PAYLAS)
    pg.goto(URL)
    pg.wait_for_timeout(500)
    pg.click('[data-a=sonsuz]')
    pg.wait_for_timeout(400)
    pg.keyboard.press('ArrowLeft')
    pg.wait_for_timeout(2500)
    pg.evaluate("() => { const d = ADX_SAHNE.veri({}), D = d.D; for (let n = 1; n <= 8; n++) d.olayFn({ ad: 'faz', n }, D); D.faz = 8; D.t = 83.4; D.toplam = 19; D.cevap = 6; D.skor = 1909; D.can = 4; }")
    pg.click('#skip')
    pg.wait_for_selector('[data-x=kart]')
    ilk = pg.locator('.modal').inner_text()
    skor = pg.locator('.modal .res').inner_text()
    pg.click('[data-x=kart]')
    pg.wait_for_selector('.kartw img')
    png = png_al(pg)
    uret(pg)
    bak(f'{ad}: Sonsuz gece rekoru da aynı pencereyi kullanır', pg.locator('[data-x=gindir]').get_attribute('download') == 'addicted-sonsuz-gece.gif' and skor in pg.locator('.kartw img').get_attribute('alt'), pg.locator('.kartw img').get_attribute('alt'))
    incele(f'{ad}, Sonsuz gece', bayt(pg), png, dalga=9)
    pg.click('[data-x=geri]')
    pg.wait_for_selector('[data-x=yine]')
    bak(f'{ad}: karttan sonuç penceresine dönülür', pg.locator('.modal').inner_text() == ilk)
    pg.click('[data-x=geri]')
    pg.wait_for_selector('[data-a=sonsuz]')
    bak(f'{ad}: oradan menüye', 'rekor' in pg.locator('[data-a=sonsuz]').inner_text().lower())
    pg.close()


with sync_playwright() as p:
    b = tarayici(p)
    cdp = {}

    def yavaslat(pg, kat):
        c = cdp.setdefault(pg, None) or pg.context.new_cdp_session(pg)
        cdp[pg] = c
        c.send('Emulation.setCPUThrottlingRate', {'rate': kat})

    dene('Chrome', b, yavaslat)
    b.close()
    try:
        b = p.webkit.launch()
    except Exception as x:  # motor kurulu değilse söyle, gizleme
        b = None
        print('BİLGİ  Safari motoru (WebKit) burada kurulu değil, o yarısı atlandı:', str(x).split('\n')[0][:120])
    if b:
        dene('Safari motoru', b)
        b.close()

bak('hiçbir adımda dışarıya istek çıkmaz', not ag, ag[:3])
print('errors:', sorted(set(errs)) or 'none')
print('kalan:', hata or 'yok')
sys.exit(1 if errs or hata else 0)
