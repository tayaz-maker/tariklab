"""v16 telefon ve akıllı saat: menüden taşınan işler telefonda gerçekten çalışır, saat gerçek durumu gösterir, oyun ekranı boşalmıştır.
Her adım oyuncunun yaptığı gibi düğmelere dokunarak denenir; masaüstünde ve telefonda. `v16.py webkit` aynısını Safari'nin motorunda yapar."""
import json, sys
from ortak import *
from playwright.sync_api import sync_playwright

errs, hata = [], []


def bak(ad, kosul, ek=''):
    print(('tamam ' if kosul else 'HATA  ') + ad + (f' ({ek})' if ek != '' else ''), flush=True)
    if not kosul:
        hata.append(ad)


def kayit(uret, js='', madde='alkol', gecmis='plaza'):
    return uret.evaluate("""([js, md, gc]) => { const s = ADX.yeniOyun(7, md, 'deniz', { ad: 'Deneme', gecmis: gc, huylar: ['okur', 'kaygili'] }); s.bekleyen = []; s.gun = 3; s.hava = 'acik';
      new Function('s', 'A', js)(s, ADX); if (s.faz === 'sabah') ADX.gunBasla(s); if (!js.includes('gelen')) s.gelen = []; return JSON.stringify(s); }""", [js, madde, gecmis])


S = lambda pg: json.loads(pg.evaluate("localStorage.getItem('addicted_kayit_v3')"))
bildirim = lambda pg: pg.locator('#toast').inner_text()
ACIK = "() => [...document.querySelectorAll('#tel.on, #saatb.on, #bina.on, #ov.on')].map((e) => e.id)"

with sync_playwright() as p:
    b = p.webkit.launch() if 'webkit' in sys.argv else tarayici(p)  # Safari'nin motoruyla da
    uret = sayfa(b, errs)
    uret.goto(URL)
    uret.wait_for_timeout(500)

    def ac(js='', madde='alkol', gecmis='plaza', **k):
        pg = sayfa(b, errs, **(k or dict(w=1440, h=900)))
        kayitla_ac(pg, kayit(uret, js, madde, gecmis))
        kapat(pg)
        pg.wait_for_timeout(300)
        return pg

    for ad, ek in (('masaüstü', dict(w=1440, h=900)), ('telefon', dict(mobil=True, w=390, h=632)), ('yatay', dict(mobil=True, w=844, h=300))):
        # --- ekran boşaldı: altta iki düğme, küçük harita ve eski çekmece yok
        pg = ac(**ek)
        o = pg.evaluate("""() => { const k = [...document.querySelectorAll('#saat, #stats, #mini, #gorevler > *, .hud-br button')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 2); return [document.querySelectorAll('.hud-br button').length, !!document.querySelector('#drawer, #hudl'), document.querySelector('#mini').offsetWidth, Math.round(k.reduce((a, r) => a + r.width * r.height, 0) / innerWidth / innerHeight * 1000) / 10]; }""")
        bak(f'{ad}: altta iki düğme, küçük harita ve çekmece yok', o[:3] == [2, False, 0] and o[3] < {'masaüstü': 5, 'telefon': 24, 'yatay': 24}[ad], f'ekranın %{o[3]}\'i dolu')
        # --- harita: listeden git, haritaya dokun
        telefon(pg, 'harita')
        bak(f'{ad}: telefondaki harita çiziliyor', pg.evaluate("() => { const c = document.querySelector('#telmap'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 404) s.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); return s.size; }") > 40)
        pg.click('#phone [data-git=park]')
        pg.wait_for_function("document.querySelector('#bina.on .bh b') && document.querySelector('#bina.on .bh b').textContent === 'Park'", timeout=30000)
        bak(f'{ad}: haritadan GİT parka yürütüyor, telefon kapanıyor', pg.evaluate(ACIK) == ['bina'])
        bina_kapat(pg)
        telefon(pg, 'harita')
        k = pg.locator('#telmap').bounding_box()
        pg.mouse.click(k['x'] + k['width'] * 96 / 768, k['y'] + k['height'] * 84 / 480)
        pg.wait_for_function("document.querySelector('#bina.on .bh b') && document.querySelector('#bina.on .bh b').textContent === 'Ev'", timeout=30000)
        bak(f'{ad}: haritada eve dokununca eve gidiyor', True)
        adim = S(pg)
        bina_kapat(pg)

        # --- e-Vatandaş: belgeler kaydın kendisi, girişi yok, randevu gerçekten alınır; ayarlar köşedeki dişlide
        telefon(pg, 'vatandas')
        e = pg.evaluate("() => { const t = document.querySelector('#phone'); return [t.innerText, t.querySelectorAll('input, form').length, t.scrollWidth <= t.clientWidth + 1]; }")
        bak(f'{ad}: e-Vatandaş açılıyor, giriş ve taşma yok', all(k in e[0] for k in ('Çalışma dökümü', 'Plaza, 7. kat', 'Kaydın temiz', 'Kuyruk yok')) and e[1] == 0 and e[2] and 'Devlet' not in e[0], e[1:])
        r0 = S(pg).get('randevu') or 0
        pg.click('#phone [data-e=mhrs]')
        pg.wait_for_timeout(300)
        bak(f'{ad}: e-Vatandaş randevusu kayda geçiyor', (S(pg).get('randevu') or 0) > r0)
        if pg.locator('#ov.on').count():
            kapat(pg)
        telefon(pg, 'ayar')
        d = pg.evaluate("() => { const s = document.querySelector('#telic section[data-app=ayar]'); return s.classList.contains('on') && s.innerText.includes('ALO 191'); }")
        bak(f'{ad}: ayarlar köşedeki dişliden açılıyor', d)
        telefon_kapat(pg)

        # --- taksi: kapıdan kapıya, tetikleyen yerlerin önünden geçmez
        s0 = S(pg)
        telefon(pg, 'arac')
        pg.click('#phone [data-taksi=riskli]')
        pg.wait_for_function("document.querySelector('#bina.on .bh b') && document.querySelector('#bina.on .bh b').textContent === 'Arka Sokak'", timeout=9000)
        s1 = S(pg)
        pg.wait_for_timeout(900)
        bak(f'{ad}: taksi parayı alıp kapıda indiriyor, meyhanenin önünden geçilmiyor', s0['para'] - s1['para'] == 22 and not pg.locator('.gecis').count() and 'sosyal' not in (S(pg).get('bolgeGun') or {}), (s0['para'], s1['para'], S(pg).get('bolgeGun')))
        bina_kapat(pg)

        # --- elden sat: seçilen eşya gider, önce sorar
        telefon(pg, 'ilan')
        pg.click('#phone [data-sor=laptop]')
        ara = S(pg)['esyalar']
        pg.click('#phone [data-sor=""]')
        pg.click('#phone [data-sor=gitar]')
        s0 = S(pg)
        pg.click('#phone [data-sat=gitar]')
        pg.wait_for_timeout(200)
        s1 = S(pg)
        bak(f'{ad}: satıştan önce soruyor, yalnız seçilen eşya satılıyor', 'laptop' in ara and s1['esyalar'] == [x for x in s0['esyalar'] if x != 'gitar'] and s1['para'] - s0['para'] == 700 and s0['enerji'] - s1['enerji'] == 1 and not pg.locator('#phone [data-sor]:not([disabled])').count(), s1['esyalar'])

        # --- alışveriş ve çanta
        telefon(pg, 'siparis')
        pg.click('#phone [data-buy=kulaklik]')
        pg.wait_for_timeout(150)
        bak(f'{ad}: telefondan alışveriş çantaya giriyor', S(pg)['canta'].get('kulaklik') == 1)

        # --- banka: hareketler gerçek hareketler
        telefon(pg, 'banka')
        t = pg.locator('#phone').inner_text()
        H = S(pg)['hareket']
        bak(f'{ad}: bankada son hareketler doğru', all(x in t for x in ('Taksi', 'Kulaklık', '+7.000₺', '−220₺')) and sum(h['v'] for h in H) == S(pg)['para'] - 1200, sum(h['v'] for h in H))
        n0 = S(pg)['enerji']
        pg.click('#phone .act[data-e=kilitD]')
        pg.wait_for_timeout(200)
        bak(f'{ad}: kartı emanet etmek telefonu kapatmıyor, enerji almıyor', pg.evaluate(ACIK) == ['tel'] and S(pg)['paraKilit'] > 0 and S(pg)['enerji'] == n0 and 'emanette' in pg.locator('#phone').inner_text())

        # --- rehber: yaz (günde bir), ara, yanına git
        telefon(pg, 'rehber')
        pg.click('#phone [data-kisi=partner]')
        b0 = S(pg)['kisiler']['partner']['bag']
        pg.click('#phone [data-yaz2=sev]')
        pg.wait_for_timeout(200)
        s1 = S(pg)
        t = pg.locator('#phone').inner_text()
        bak(f'{ad}: Deniz\'e yazılıyor, cevap geliyor, günde bir', s1['gelen'][-1]['giden'] and 'Seni düşünüyordum' in t and 'Bugün yazdın' in t and s1['kisiler']['partner']['bag'] > b0 and not pg.locator('#phone [data-yaz2]').count())
        pg.click('#tel [data-ts=geri]')
        pg.click('#phone [data-kisi=aile]')
        e0 = S(pg)['enerji']
        pg.click('#phone .act[data-e=aileara]')
        for _ in range(8):
            if not pg.locator('#ov.on').count():
                break
            pg.locator('#ov.on .rep, #ov.on .primary').first.click()
            pg.wait_for_timeout(150)
        s1 = S(pg)
        bak(f'{ad}: annen telefondan aranıyor', 'aileara' in s1['bugun'] and e0 - s1['enerji'] == 1 and pg.evaluate(ACIK) == [], s1['bugun'])

        # --- saat: gösterdiği sayı motorun sayısı, nefes sonuna kadar yapılınca sayılıyor
        pg.wait_for_timeout(200)
        bak(f'{ad}: saatte istek, sağlık, enerji yazıyor', all(str(round(s1[k])) in pg.locator('#mstrip').inner_text() for k in ('istek', 'saglik', 'mood', 'enerji')))
        pg.wait_for_timeout(6500)
        bek = pg.evaluate("() => ADX.saglikVeri(JSON.parse(localStorage.getItem('addicted_kayit_v3'))).nabiz")
        v = int(pg.locator('#nabiz').inner_text())
        bak(f'{ad}: saatteki nabız hesaplanan nabız', abs(v - bek) <= 4, (v, bek))
        pg.click('#saat')
        pg.wait_for_timeout(250)
        pg.click('#saatb [data-sy=nefes]')
        i0 = S(pg)['istek']
        pg.click('#saatb [data-nef]')
        pg.wait_for_timeout(1500)
        pg.click('#saatb .x')
        pg.wait_for_timeout(300)
        yarim = 'saatnefes' in S(pg)['bugun']
        pg.click('#saat')
        pg.wait_for_timeout(250)
        pg.click('#saatb [data-nef]')
        pg.wait_for_function("JSON.parse(localStorage.getItem('addicted_kayit_v3')).bugun.includes('saatnefes')", timeout=32000)
        bak(f'{ad}: yarım nefes sayılmıyor, üç nefes isteği düşürüyor', not yarim and S(pg)['istek'] < i0 and pg.locator('#saatb [data-nef]').is_disabled(), (i0, S(pg)['istek']))
        pg.click('#saatb .x')
        pg.wait_for_timeout(300)
        pg.close()

    # --- bina listeleri kısaldı, taşınan işin yeri yazıyor, odadaki eşya hâlâ çalışıyor
    pg = ac()
    git(pg, 'ev')
    pg.keyboard.press('e')
    pg.wait_for_timeout(400)
    L = pg.evaluate("() => [...document.querySelectorAll('#bina.on .act')].map((e) => e.dataset.e)")
    t = pg.locator('#bina .telk').inner_text()
    bak('evin listesinde satış ve telefon görüşmesi yok, telefonda olduğu yazıyor', 'sat' not in L and 'aileara' not in L and 'partner' in L and 'Telefonda' in t and 'Annenle konuş' in t, t)
    pg.click('#bina .telk')
    pg.wait_for_timeout(300)
    bak('oradan telefon açılıyor', pg.evaluate("document.querySelector('#tel.on').dataset.app") in ('ilan', 'rehber'))
    pg.close()
    pg = ac("s.gelen = []; s.gun = 7; s.gorevler = [{ id: 'pazar_yemek', bas: 5, gun: 7, durum: 'aktif', veri: {} }];")
    git(pg, 'ev')
    pg.keyboard.press('e')
    pg.wait_for_timeout(400)
    bak('sofra günü annene uğramak evin listesinde duruyor', pg.locator('#bina.on .act[data-e=aileara]').count() == 1)
    pg.close()

    # --- borç havalesi
    pg = ac("s.borc.kaan = 600; s.borcGun.kaan = 1;")
    telefon(pg, 'banka')
    e0 = S(pg)['enerji']
    pg.click('#phone .act[data-e=kaanode]')
    pg.wait_for_timeout(200)
    bak('Kaan\'ın borcu telefondan ödeniyor, enerji gitmiyor', S(pg)['borc']['kaan'] == 0 and S(pg)['para'] == 600 and S(pg)['enerji'] == e0)
    pg.close()

    # --- bahis: kupon ve kalıcı engel
    for md in ('alkol', 'bahis'):
        pg = ac(madde=md)
        telefon(pg, 'bahis')
        pg.click('#phone .act[data-e=kupon]')
        pg.wait_for_timeout(200)
        s1 = S(pg)
        bak(f'{md}: kupon yapılıyor, hesap ve bağ değişiyor', 'kupon' in s1['bugun'] and s1.get('bahisNet') and (s1['bag'].get('bahis') or 0) > 0, s1.get('bahisNet'))
        pg.evaluate("() => { const s = JSON.parse(localStorage.getItem('addicted_kayit_v3')); s.bag.bahis = Math.max(20, s.bag.bahis); sessionStorage.setItem('k', JSON.stringify(s)); }")
        pg.add_init_script("try { const k = sessionStorage.getItem('k'); if (k) { localStorage.setItem('addicted_kayit_v3', k); sessionStorage.removeItem('k'); } } catch (e) {}")
        pg.reload()
        pg.wait_for_timeout(700)
        pg.click('[data-a=devam]')
        pg.wait_for_timeout(500)
        telefon(pg, 'bahis')
        pg.click('#phone .act[data-e=engel]')
        pg.wait_for_timeout(200)
        s1 = S(pg)
        bak(f'{md}: kendini engelleyince uygulama kapanıyor', s1['bahisEngel'] and 'Engelli' in pg.locator('#phone').inner_text() and not pg.locator('#phone .act').count())
        pg.close()

    # --- skuter: hız, adım, yağmur
    def yuru(pg):
        git(pg, 'ev', 300)
        return pg.evaluate("() => new Promise((r) => { const t = performance.now(), g = WORLD.gidilen; WORLD.git('park', () => r([performance.now() - t, WORLD.gidilen - g])); })")
    pg = ac()
    a = yuru(pg)
    pg.wait_for_timeout(1200)
    bina_kapat(pg)
    ad1 = pg.evaluate("() => { document.querySelector('#saat').click(); document.querySelector('#saatb [data-sy=beden]').click(); return document.querySelectorAll('#saatic .sden b')[1].textContent; }")
    pg.click('#saatb .x')
    telefon(pg, 'arac')
    pg.click('#phone [data-skuter]')
    pg.wait_for_timeout(200)
    telefon_kapat(pg)
    c = yuru(pg)
    bak('skuter daha hızlı, yürürken adım sayılıyor, skuterde sayılmıyor', c[0] < a[0] * 0.8 and a[1] > 5 and c[1] == 0 and int(ad1.replace('.', '')) > 50, (round(a[0]), round(c[0]), ad1))
    pg.reload()
    pg.wait_for_timeout(700)
    pg.click('[data-a=devam]')
    pg.wait_for_timeout(500)
    telefon(pg, 'arac')
    bak('skuter sayfa yenilenince de akşama kadar senin', 'Bugün senin' in pg.locator('#phone').inner_text())
    pg.close()
    pg = ac("s.hava = 'yagmur';")
    telefon(pg, 'arac')
    bak('yağmurda skuter kiralanmıyor, taksi var', pg.locator('#phone [data-skuter]').is_disabled() and pg.locator('#phone [data-taksi=ev]').is_enabled())
    pg.close()
    r = uret.evaluate("""() => { const f = (sk) => { const s = ADX.yeniOyun(7, 'alkol', 'deniz', {}); s.bekleyen = []; ADX.gunBasla(s); s.hava = 'acik'; s.para = 900; if (sk) ADX.skuterKirala(s); return ADX.bolgeGecis(s, 'sosyal'); }; return [f(0), f(1)]; }""")
    bak('skuterle geçince meyhane isteği yarısı kadar artırıyor', r[1]['istek'] == -(-r[0]['istek'] // 2) and 'skuter' in r[1]['metin'], [x['istek'] for x in r])

    # --- saat bedeni izliyor: istek, yoksunluk, uyarıcı nabzı yükseltir; teşhissiz kalp sorunu haber verilir, adı konmaz
    r = uret.evaluate("""() => { const f = (js) => { const s = ADX.yeniOyun(7, 'kokain', 'deniz', {}); s.bekleyen = []; ADX.gunBasla(s); s.istek = 20; s.yoksunluk = 0; s.dunMaddeler = []; s.dunKullandi = false; new Function('s', js)(s); return ADX.saglikVeri(s); };
      return { sakin: f(''), istek: f('s.istek = 95'), yok: f('s.yoksunluk = 1'), uyarici: f("s.dunMaddeler = ['kokain']; s.dunKullandi = true"), nefes: f("s.bugun = ['saatnefes']"), kalp: f('s.durumlar.kalp = { gun: 1, bilinen: false }'), titreme: f("s.madde = 'alkol'; s.bag.alkol = 90; s.tolerans = 85; s.yoksunluk = 1; s.dunMaddeler = []") }; }""")
    bak('nabız istek, yoksunluk ve uyarıcıyla yükseliyor, nefesle iniyor', r['istek']['nabiz'] > r['sakin']['nabiz'] + 12 and r['yok']['nabiz'] > r['sakin']['nabiz'] and r['uyarici']['nabiz'] > r['sakin']['nabiz'] and r['nefes']['nabiz'] < r['sakin']['nabiz'], {k: v['nabiz'] for k, v in r.items()})
    bak('uyarıcı ve yoksunluk uykuyu kısaltıyor', r['uyarici']['uyku'] < r['sakin']['uyku'] and r['yok']['uyku'] < r['sakin']['uyku'])
    u = ' '.join(x['t'] for x in r['kalp']['uyari'])
    bak('düzensiz ritimde hekime yolluyor, teşhis koymuyor', r['kalp']['ritim'] == 'düzensiz' and 'hekim' in u and 'teşhis koymaz' in u and 'bozukluğu' not in u, u)
    bak('titreme görünce AMATEM ve 112 yazıyor', any('AMATEM' in x['t'] and '112' in x['t'] for x in r['titreme']['uyari']))

    # --- mesaj rozeti, gelen mesajın üstüne açılma, cevap
    pg = ac("while (!s.gelen.length || s.gelen[0].kim !== 'partner') { s.gelen = []; s.mesajBugun = []; s.mesajSon = {}; A.mesajUret(s, 1); }")
    r0 = pg.locator('#phonebadge').inner_text()
    pg.click('#phonebtn')
    pg.wait_for_timeout(300)
    app = pg.evaluate("document.querySelector('#tel').dataset.app")
    while pg.locator('#phone .rep').count():
        pg.locator('#phone .rep').first.click()
        pg.wait_for_timeout(200)
    bak('cevap bekleyen mesaj varken telefon mesajlarda açılıyor, cevaplanınca rozet gidiyor', r0 in '12' and app == 'mesaj' and not pg.locator('#phonebadge.on').count() and all(m['cevap'] for m in S(pg)['gelen']))

    # --- klavye, kapanma, kapalıyken odak
    for tus, kim in (('p', 'tel'), ('k', 'saatb'), ('Tab', 'tel')):
        telefon_kapat(pg)
        pg.keyboard.press('Escape')
        pg.keyboard.press(tus)
        pg.wait_for_timeout(300)
        a = pg.evaluate(ACIK)
        pg.keyboard.press('Escape')
        pg.wait_for_timeout(350)
        bak(f'klavye: {tus} açıyor, Esc kapatıyor', a == [kim] and pg.evaluate(ACIK) == [], a)
    pg.keyboard.press('p')
    pg.keyboard.press('k')
    pg.wait_for_timeout(300)
    bak('telefon ve saat aynı anda açık durmuyor', pg.evaluate(ACIK) == ['saatb'])
    x0 = pg.evaluate("WORLD.harita().oyuncu.x")
    pg.keyboard.down('d')
    pg.wait_for_timeout(300)
    pg.keyboard.up('d')
    kilit = pg.evaluate("WORLD.harita().oyuncu.x") == x0
    pg.mouse.click(700, 760)
    pg.wait_for_timeout(350)
    bak('açıkken yürünmüyor, dışına dokununca kapanıyor', kilit and pg.evaluate(ACIK) == [])
    bak('kapalı telefonun düğmelerine klavyeyle ulaşılmıyor', pg.evaluate("() => ['#tel', '#saatb'].every((q) => getComputedStyle(document.querySelector(q)).visibility === 'hidden')"))
    pg.close()

    # --- ayar: küçük harita geri açılabiliyor ve hatırlanıyor; karakter ekranı telefondan
    pg = ac('s.puan = 1;')
    bak('yetenek puanı telefonda rozetle belli', pg.locator('#phonebadge.yet').count() == 1)
    telefon(pg, 'ayar')
    pg.click('#tel [data-a=mini]')
    telefon(pg, 'ben')
    pg.click('#phone [data-kar=yet]')
    pg.wait_for_timeout(250)
    bak('Karakter uygulaması yetenekleri açıyor', pg.locator('#ov.on [data-kt=yet].on').count() == 1 and pg.evaluate(ACIK) == ['ov'])
    kapat(pg)
    pg.reload()
    pg.wait_for_timeout(700)
    pg.click('[data-a=devam]')
    pg.wait_for_timeout(500)
    bak('küçük harita ayarı hatırlanıyor', pg.locator('#mini').is_visible())
    pg.close()

    # --- yeni alanları olmayan eski kayıt: bütün uygulamalar ve saat açılıyor
    eski = json.loads(kayit(uret, 's.gelen = [];'))
    for k in ('hareket', 'yazdi', 'skuter', 'adim', 'satSec'):
        eski.pop(k, None)
    pg = sayfa(b, errs, mobil=True, w=390, h=632)
    kayitla_ac(pg, json.dumps(eski))
    kapat(pg)
    for u in UYGULAMALAR:
        telefon(pg, u, 60)
    telefon_kapat(pg)
    pg.click('#saat')
    pg.wait_for_timeout(300)
    bak('eski kayıtta bütün uygulamalar ve saat açılıyor', pg.locator('#saatb.on #nabizb').count() == 1 and not errs, errs[:2] or '')
    pg.close()
    b.close()
print('ERR', (errs[:5] + hata) or 'none')
sys.exit(1 if errs or hata else 0)
