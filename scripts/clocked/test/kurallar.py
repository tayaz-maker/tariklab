"""Dokuz kuralın ilk bildirimi, kayıt ve Defter. python3 test/kurallar.py

Pazar günü yeterli köprü parasıyla başlar. Yalnızca konumu hazırlayarak
gerçek kapıları, konuşmaları, doğum gününü ve karşı kıyıyı oynar.
"""
import asyncio
from pathlib import Path
from runpy import run_path

from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer


GEZGIN = run_path(str(Path(__file__).with_name('ebediye-gezgini.py')))
ORTAK = GEZGIN['ORTAK']

HAZIRLA = r"""once => {
  elle = true;
  Ses.basla = () => {};
  __tohum(52);
  const iletiler = [], paneller = [], asil = bildir;
  bildir = (metin, tur) => {
    iletiler.push(metin);
    asil(metin, tur);
  };
  const izler = {
    taksit:/taksit/i, kredi:/24 sa.*3 gün.*40 sa/, kira:/kira/i, kapisma:/vuruş/i,
    itibar:/itibar/i, aranma:/aranma/i, kopru:/bilet/i, elif:/Elif/, kosma:/zabıta/i
  };
  const bilinen = new Set(Object.keys(once));
  window.bak = (ok, mesaj) => {
    if (!ok) throw Error([mesaj, G?.gun, Panel.metin, sahne].join(' | '));
  };
  window.dersler = (...yeni) => {
    for (const ad of yeni) bilinen.add(ad);
    const kurallar = G.ogrenilen;
    bak(kurallar && Object.keys(kurallar).length === bilinen.size,
        'Beklenmeyen kural listesi '+Object.keys(kurallar || {}));
    for (const ad of bilinen) {
      const metin = kurallar[ad];
      bak(izler[ad].test(metin), 'Eksik ya da yanlış kural '+ad+' · '+metin);
      if (ad in once) bak(metin === once[ad], 'Kayıttaki kural değişti '+ad);
      const bildirim = iletiler.filter(s => s === metin).length;
      const panel = paneller.filter(s => s === metin).length;
      bak(bildirim+panel === (ad in once ? 0 : 1),
          ad+' · bildirim '+bildirim+', panel '+panel);
    }
    bak(new Set(Object.values(kurallar)).size === bilinen.size, 'Aynı anlatım iki kurala yazıldı.');
    return kurallar;
  };
  window.ulasti = async kosul => {
    for (let i=0; i<2400 && !kosul(); ++i) await ad();
    bak(!G.neden && kosul(), 'Sahne tamamlanamadı.');
  };
  window.kapi = async yerAdi => {
    bak(serbest(), 'Kapıdan önce oyun meşgul.');
    const yer = yerAdi === 'hatice' ? noktalar.find(n => n.ad==='Hatice Teyze') :
      (G.ebediye ? EB_YER : KAPI)[yerAdi];
    oy.x=yer.x; oy.y=yer.y;
    await ad(2);
    bak(yakin?.x===yer.x && yakin.y===yer.y, 'Kapı bulunamadı '+yerAdi);
    bas('e');
  };
  window.dugme = async (kim, id=null) => {
    await ulasti(() => !!Panel.coz);
    bak(Panel.kim === KIM[kim], 'Konuşan kişi yanlış, beklenen '+kim);
    Panel.n=1e6; ciz();
    for (const p of document.querySelectorAll('#pSec p.ilkKural')) {
      bak(p.getClientRects().length, 'Kural gizli '+p.textContent);
      paneller.push(p.textContent);
    }
    const s = id===null && Panel.sc.length===1 ? Panel.sc[0] : Panel.sc.find(s=>s.id===id);
    bak(s && !s.kapali, 'Seçim yok '+kim+' / '+id);
    s.b.click();
    await null;
  };
}"""

MAHALLE = """async ilk => {
  if (ilk) await oyunuAc({...yeniOyun('Kurye'),gun:7,dk:1050,t:210,gost:210,
                          tohum:481,yedi:true,yardimBitti:true});
  await ad(4);
  dersler();
  await kapi('saatci');
  await dugme('kadir','x');
  dersler('taksit','kredi');
  await ulasti(serbest);
  await kapi('hatice');
  await dugme('hatice','x');
  dersler('kira');
  await ulasti(serbest);
  await kapi('kahve');
  await ulasti(()=>!!Panel.coz);
  dersler();
  await dugme('kahveci','b');
  await dugme('recep',0);
  dersler('kapisma');
  await dugme('kahveci','b');
  await dugme('recep',0);
  await dugme('kahveci','x');
  await ulasti(serbest);
  dersler();
  await kapi('muhtar');
  if (ilk) await dugme('muhtar','s');
  await dugme('muhtar','x');
  await ulasti(serbest);
  bak(G.itibar===1, 'Bağış işe yaramadı.');
  dersler('itibar');
  // Çubukla yapılan gerçek deneme, sonucundan bağımsız olarak aranmayı artırır.
  const kisi = halk.find(k=>k.durum==='yuru' && !k.soyuldu);
  oy.x=kisi.x; oy.y=kisi.y;
  await ad(2);
  const eski=G.aranma;
  bas('q');
  bak(Cubuk.acik, 'Yankesicilik başlamadı.');
  dersler();
  await ad(24); bas('q');
  await ulasti(()=>serbest() || Panel.coz);
  if (Panel.coz) await dugme('zabita');
  await ulasti(serbest);
  await ad(4);
  bak(G.aranma>eski, 'Aranma artmadı.');
  dersler('aranma');
  await kapi('kopru');
  await dugme('gorevli','x');
  await ulasti(serbest);
  await ad(30); ciz();
  return dersler('kopru');
}"""

DOGUM_GUNU = """async () => {
  await kapi('ev');
  await dugme('elif','u');
  await dugme('hatice','o');
  await dugme('hatice');
  for (let i=0; i<4; ++i) await dugme('elif');
  await dugme('elif',1);
  await ulasti(()=>mod==='son' && !$('sonAlt').hidden);
  bak(G.gun===7 && G.dokum && !$('haftaya').hidden, 'Pazar kapanmadı.');
  dersler();
  $('haftaya').click();
  await ulasti(serbest);
  await ad(60);
  bak(G.gun===8 && G.elifSaat>0, 'Elif’in saati başlamadı.');
  dersler('elif');
  await kapi('ev');
  await dugme('elif','x');
  await ulasti(serbest);
  await ad(30); ciz();
  return dersler();
}"""

KIYI = """async () => {
  await kapi('kopru');
  bak(!Panel.sc.find(x=>x.id==='gec')?.b || Panel.sc.find(x=>x.id==='gec').kapali,'Randevusuz geçildi.');
  await dugme('gorevli','x'); await ulasti(serbest);
  G.gun=11; G.randevu={gun:11,yol:'Yedek liste'};
  await kapi('kopru');
  await dugme('gorevli','gec');
  await dugme('elif');
  dersler();
  await dugme('ben');
  await dugme('duru');
  dersler('kosma');
  await dugme('duru');
  await ulasti(serbest);
  await ad(30); ciz();
  bak(G.ebediye?.gun===1, 'Ebediye açılmadı.');
  return dersler();
}"""


async def ac(pg, kurallar=None):
    if kurallar is None:
        await pg.goto(ORTAK['URL'])
    else:
        if await pg.evaluate('kayitOku()?.ogrenilen') != kurallar:
            raise RuntimeError('Son görüşmeden sonra kurallar kaydedilmedi.')
        await pg.reload()
    await pg.add_script_tag(path=GEZGIN['BOT'])
    await pg.evaluate(HAZIRLA, kurallar or {})
    if kurallar is not None:
        await pg.locator('#devam').click(timeout=5000)
        await pg.evaluate('async () => {await ad(60); ciz(); dersler();}')


async def defter(pg, kurallar):
    await pg.keyboard.press('Escape')
    await pg.locator('#defterAc').click(timeout=5000)
    await pg.locator('#defterPencere').wait_for(state='visible', timeout=5000)
    await pg.locator('button[aria-controls="defterKurallar"]').click(timeout=5000)
    bolum = pg.locator('#defterKurallar')
    await bolum.wait_for(state='visible', timeout=5000)
    satirlar = await bolum.locator('li').all_inner_texts()
    if sorted(satirlar) != sorted(kurallar.values()):
        raise RuntimeError('Defterde farklı, eksik veya yinelenen kural · ' + str(satirlar))
    await pg.locator('#defterKapat').click(timeout=5000)
    await pg.locator('#surdur').click(timeout=5000)
    await pg.evaluate('() => dersler()')


async def oyna(pg):
    await ac(pg)
    ilk = await pg.evaluate(MAHALLE, True)
    await ac(pg, ilk)
    await defter(pg, ilk)
    await pg.evaluate(MAHALLE, False)
    print('GEÇTİ · 7 kural, ilk karşılaşma ve yükleme sonrası ikinci görüşme', flush=True)
    sekiz = await pg.evaluate(DOGUM_GUNU)
    await ac(pg, sekiz)
    await defter(pg, sekiz)
    print('GEÇTİ · doğum günü, Elif’in saati, 8. gün kaydı', flush=True)
    dokuz = await pg.evaluate(KIYI)
    await ac(pg, dokuz)
    await pg.evaluate("""async () => {
      await kapi('teras');
      await dugme('duru');
      await ulasti(serbest);
      await ad(30); ciz(); dersler();
    }""")
    print('GEÇTİ · köprü, Duru, Ebediye kaydı ve çatı', flush=True)
    await defter(pg, dokuz)


async def main():
    hatalar = []
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        try:
            pg = await ORTAK['yeni_sayfa'](br, hatalar)
            await oyna(pg)
        finally:
            await br.close()
    if hatalar:
        raise RuntimeError('\n'.join(hatalar))
    print('GEÇTİ · 9 ayrı kural, birer kez anlatım, üç yükleme, Defter’de 7, 8 ve 9 kural')


if __name__ == '__main__':
    asyncio.run(main())
