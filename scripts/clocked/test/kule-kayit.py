"""Sahte mühürle geçiş ve her Kule kaydından dönüş. python3 test/kule-kayit.py

Köprüden sonra oyunu tuşlar ve panel düğmeleriyle oynar. Test kayıt yazmaz.
Kayıt anını tam karşılaştırmak için denge robotunun sabit adımlarını kullanır.
"""
import asyncio
from pathlib import Path
import runpy

from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer


KULE = runpy.run_path(str(Path(__file__).with_name('kule.py')))
GEZGIN, ORTAK = KULE['GEZGIN'], KULE['ORTAK']
ROTA, SON, BASLIK, BELGELER = next(r for r in KULE['ROTALAR'] if r[0] == 'sahte')
KATLAR = ['kule_giris', 'kule_arsiv', 'kule_kurul', 'kule_kadran']

PANEL = """async () => {
  for (let i=0; i<1500 && !Panel.coz; i++) await ad();
  if (!Panel.coz || G.neden || G.bitti || mod !== 'oyun') throw Error('Beklenen panel açılmadı.');
  Panel.n = 1e6;
  ciz();
  return [sahne, Panel.kim.ad, Panel.metin, Panel.sc.map(s => [s.id, s.t, !!s.kapali])];
}"""

DURUM = """() => {
  const k = kayitOku();
  if (!k || !!k.bilet !== !G.kule || !!localStorage.getItem(KEY) !== !!G.kule ||
      !!localStorage.getItem(KEY+'-kule') !== !G.kule) throw Error('Kayıt veya geçiş bileti yanlış.');
  const alanlar = ['gun','dk','t','yasanan','elifSaat','elifPlan','baba','borclar',
                   'veresiye','kiraBorc','itibar','ist','ebediye','kule'];
  const oku = g => Object.fromEntries(alanlar.map(a => [a, g[a] ?? null]));
  return [oku(G), oku(k)];
}"""

DEKONT = """async () => {
  for (let i=0; i<2400 && (mod!=='son' || $('sonAlt').hidden); i++) await ad();
  if (mod!=='son' || $('sonAlt').hidden || !G.bitti || G.akar || G.neden ||
      $('kuleye').hidden !== !!G.kule) throw Error('Kapanış tamamlanmadı.');
  const satir = Object.fromEntries([...$('kagit').querySelectorAll('.satir')].map(r =>
    [r.querySelector('span').textContent, r.querySelector('b').textContent]));
  const gider = Object.values(G.ist.har).filter(n => n > .05).reduce((a,b) => a+b,0);
  const beklenen = {'Kolunda kalan':fmt(G.t), "Elif'in saati":fmt(G.elifSaat),
    'Kazanılan':fmt(G.ist.kaz), 'Harcanan':fmt(gider), 'Yaşarken akan':fmt(G.yasanan/60),
    'İtibar':String(G.itibar), 'Babanın saati':G.kule ? 'sende' : 'kulede'};
  if (!G.kule) Object.assign(beklenen, {'Hesapta kalan':'0 dk', 'İşleyen faiz':'1 sa 30 dk',
                                       'Kimlik kontrolü':'1'});
  for (const [k,v] of Object.entries(beklenen)) {
    if (satir[k] !== v) throw Error(k+' · '+satir[k]+' yerine '+v+' bekleniyor.');
  }
  return $('kagit').innerText;
}"""


def karsilastir(once, sonra, yer):
    for ad, deger in once.items():
        if deger != sonra[ad]:
            raise RuntimeError(f'{yer} · {ad} değişti · {deger} → {sonra[ad]}')


async def sec(pg, kimlik=None):
    await pg.evaluate(PANEL)
    await pg.evaluate("""id => {
      const s = id === null && Panel.sc.length===1 ? Panel.sc[0] : Panel.sc.find(x => x.id===id);
      if (!s || s.kapali) throw Error(Panel.metin+' · Seçilemiyor '+id);
      s.b.click();
      if (Panel.coz) throw Error('Düğme çalışmadı · '+s.t);
    }""", kimlik)


async def yenile(pg, kat=None, belgeler=None):
    bilet = kat is None
    yer = 'Ebediye' if bilet else KATLAR[kat]
    if belgeler:
        yer += ' · ' + ', '.join(belgeler)
    ekran = DEKONT if bilet else PANEL
    ilk = await pg.evaluate(ekran)
    once, kayit = await pg.evaluate(DURUM)
    karsilastir(once, kayit, yer + ' · yazma')
    if not bilet:
        k = once['kule']
        if ilk[0] != KATLAR[kat] or k['kat'] != kat or k['belgeler'] != (belgeler or []):
            raise RuntimeError(f'{yer} · Kat veya belge sırası yanlış · {k}')

    await pg.reload()
    await pg.add_script_tag(path=GEZGIN['BOT'])
    await pg.evaluate('() => {elle=true; Ses.basla=()=>{}; __tohum(44);}')
    ac, kapali = ('#kuleDon', '#devam') if bilet else ('#devam', '#kuleDon')
    if await pg.locator(kapali).is_visible():
        raise RuntimeError(f'{yer} · {kapali} açık kaldı.')
    await pg.locator(ac).click(timeout=5000)
    son = await pg.evaluate(ekran)
    sonra, kayit = await pg.evaluate(DURUM)
    karsilastir(once, sonra, yer + ' · yükleme')
    karsilastir(once, kayit, yer + ' · dönüşteki kayıt')
    if ilk != son:
        raise RuntimeError(f'{yer} · Ekran değişti · {ilk} → {son}')
    print(f"{yer} · {ac} · dakika {once['dk']:.4f} · kolda {once['t']:.6f} sa", flush=True)
    return once


async def gez(pg):
    await pg.goto(ORTAK['URL'])
    for gun in range(8):
        if gun:
            await pg.reload()
        await pg.add_script_tag(path=GEZGIN['BOT'])
        await asyncio.wait_for(pg.evaluate(GEZGIN['OYNA'], [gun, ROTA]), 60)

    await yenile(pg)
    await pg.locator('#kuleye').click(timeout=5000)
    giris = await yenile(pg, 0)
    await sec(pg)
    arsiv = await yenile(pg, 1)
    if not 5 <= arsiv['dk'] - giris['dk'] < 6:
        raise RuntimeError('Sahte mühür kontrolü beş dakika sürmedi.')
    for i, belge in enumerate(BELGELER, 1):
        await sec(pg, belge)
        # Bir oyun dakikası oku. Önceki kaydın saatiyle dönüş gözden kaçmasın.
        await pg.evaluate('() => ad(60)')
        await sec(pg)
        yeni = await yenile(pg, 1, BELGELER[:i])
        if abs(yeni['dk'] - arsiv['dk'] - 1) > 1e-6 or abs(arsiv['t'] - yeni['t'] - 1/60) > 1e-6:
            raise RuntimeError(f'{belge} okunurken bir dakika geçmedi.')
        arsiv = yeni
    await sec(pg)
    await sec(pg, 'kurul')
    await yenile(pg, 2, BELGELER)
    for _ in range(3):
        await sec(pg)
    await sec(pg, 'kadran')
    await yenile(pg, 3, BELGELER)
    await sec(pg, SON)
    await sec(pg, 'onay')
    for _ in range(3):
        await sec(pg)
    metin = await pg.evaluate(DEKONT)
    if BASLIK not in metin or await pg.evaluate('G.kule.son') != SON:
        raise RuntimeError('Kule sonu yanlış.')
    temiz = '() => !kayitOku() && !localStorage.getItem(KEY) && !localStorage.getItem(KEY+"-kule")'
    if not await pg.evaluate(temiz):
        raise RuntimeError('Son dekonttan sonra kayıt kaldı.')
    await pg.reload()
    if not await pg.evaluate(temiz) or await pg.locator('#devam:visible,#kuleDon:visible').count():
        raise RuntimeError('Biten oyun tekrar açılabiliyor.')


async def main():
    hatalar = []
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        try:
            pg = await ORTAK['yeni_sayfa'](br, hatalar)
            await gez(pg)
        finally:
            await br.close()
    if hatalar:
        raise RuntimeError('\n'.join(hatalar))
    print('GEÇTİ · Ebediye dekontu, 4 kat, 3 belge, son dekont ve temiz kayıt')


if __name__ == '__main__':
    asyncio.run(main())
