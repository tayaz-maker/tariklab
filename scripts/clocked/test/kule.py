"""Köprüden üç farklı Kule sonuna. Kullanım: python3 test/kule.py

Her rota ayrı bir tarayıcı bağlamında oynanır. Hazır gişe senaryosu dışında
oyun durumuna yazılmaz. Her sabah gerçek kayıt sayfa yenilenerek açılır.
"""
import asyncio
from pathlib import Path
import runpy

from playwright.async_api import async_playwright


GEZGIN = runpy.run_path(str(Path(__file__).with_name('ebediye-gezgini.py')))
ORTAK = GEZGIN['ORTAK']
ROTALAR = [
    ('izin', 'dagit', 'DAĞIT', ['makbuz', 'zil', 'liste']),
    ('sahte', 'baskan', 'BAŞINA GEÇ', ['zil', 'liste', 'makbuz']),
    ('nobet', 'kac', 'KAÇ', ['liste', 'makbuz', 'zil']),
]

KULE = r"""async ([rota, son, adSon, belgeler]) => {
  const kararlar = [], soz = 'Babanı kimse öldürmedi. Yuvarladılar.';
  let duydu = false;
  function bak(ok, hata) {
    if (!ok) throw Error([rota,son,hata,Panel.metin,kararlar.join(' → ')].join(' | '));
  }
  bak(!SADE && G.ebediye?.yol === rota, 'Yanlış giriş yolu.');
  const tamam = () => G.bitti && mod === 'son' && !$('sonAlt').hidden && G.kule?.son;
  for (let i = 0; i < 60 * 120 && !tamam(); ++i) {
    await ad();
    bak(!G.neden, 'Karardan önce saat bitti.');
    if (!Panel.coz) continue;
    Panel.ciz();
    if (!Panel.bitti) continue;
    if (Panel.metin.includes(soz)) {
      bak(G.kule.belgeler.length === belgeler.length, 'Belgeler tamamlanmadan sır açıklandı.');
      duydu = true;
    }
    const acik = Panel.sc.filter(s => !s.kapali && !(s.h >= G.t));
    const sira = [...belgeler.filter(id => !kararlar.includes(id)), 'kurul','kadran',son,'onay'];
    const secim = acik.length === 1 ? acik[0] :
      sira.map(id => acik.find(s => s.id === id)).find(Boolean);
    bak(secim, 'Beklenmeyen seçimler — ' + acik.map(s => s.id).join(', '));
    if (secim.id != null) kararlar.push(secim.id);
    secim.b.click();
    bak(!Panel.coz, 'Düğme çalışmadı — ' + secim.t);
  }
  bak(tamam() && !G.akar && !G.neden && G.kule.son === son, 'Son dekont tamamlanmadı.');
  bak(duydu, 'Babanın saatine ne olduğu söylenmedi.');
  bak(G.kule.belgeler.length === belgeler.length &&
      belgeler.every(id => G.kule.belgeler.includes(id) && kararlar.filter(k => k === id).length === 1),
      'Arşiv belgesi eksik veya iki kez alındı.');
  const beklenen = ['kurul','kadran',son,'onay'];
  bak(kararlar.filter(id => beklenen.includes(id)).join() === beklenen.join(),
      'Kurul, kadran, karar veya onay atlandı.');
  const kagit = $('kagit'), metin = kagit.innerText.trim();
  const baslik = kagit.querySelector('.s-h')?.innerText || '';
  bak(baslik.includes(adSon), 'Son adı yok — ' + baslik);
  const kucuk = metin.toLocaleLowerCase('tr');
  for (const ad of ['elif','borç','itibar'])
    bak(kucuk.includes(ad), 'Dekontta eksik — ' + ad);
  bak(!/undefined|NaN|\bnull\b/.test(metin) && kagit.querySelector('.s-m'),
      'Dekontun son satırı veya bir alanı eksik.');
  for (const satir of kagit.querySelectorAll('.satir')) {
    bak(satir.querySelector('span')?.textContent.trim() && satir.querySelector('b')?.textContent.trim(),
        'Dekontta boş satır.');
  }
  bak($('haftaya').hidden && $('kuleye').hidden && !localStorage.getItem(KEY) && !kayitOku(),
      'Biten oyuna devam edilebiliyor.');
  return {metin, baslik, kararlar};
}"""


async def gez(tarayici, rota, son, ad, belgeler):
    hatalar = []
    pg = await ORTAK['yeni_sayfa'](tarayici, hatalar)
    try:
        await pg.goto(ORTAK['URL'])
        for gun in range(8):
            if gun:
                await pg.reload()
            await pg.add_script_tag(path=GEZGIN['BOT'])
            await asyncio.wait_for(pg.evaluate(GEZGIN['OYNA'], [gun, rota]), 60)
        await pg.locator('#kuleye').click(timeout=5000)
        sonuc = await asyncio.wait_for(pg.evaluate(KULE, [rota, son, ad, belgeler]), 60)
        await pg.reload()
        if not await pg.evaluate("() => !localStorage.getItem(KEY) && !kayitOku() && $('devam').hidden"):
            raise RuntimeError(f'{rota} — Sayfa yenilendiğinde kayıt geri geldi.')
    finally:
        await pg.context.close()
    if hatalar:
        raise RuntimeError('\n'.join(hatalar))
    print(f"{rota} · 7/7 sabah kaydı · {' → '.join(sonuc['kararlar'])}")
    print(sonuc['metin'], end='\n\n', flush=True)
    return sonuc


async def main():
    async with async_playwright() as p:
        tarayici = await p.chromium.launch()
        try:
            sonlar = [await gez(tarayici, *rota) for rota in ROTALAR]
        finally:
            await tarayici.close()
    for alan in ('baslik', 'metin'):
        if len({s[alan] for s in sonlar}) != len(ROTALAR):
            raise RuntimeError('Sonların dekontları farklı değil.')
    print('GEÇTİ · 3 giriş, 21 sabah, 3 ayrı karar ve dekont, 0 tarayıcı hatası')


if __name__ == '__main__':
    asyncio.run(main())
