"""Yirmi bir ölüm, son yirmi hayat ve bağımsız kayıt. python3 test/miras.py

Özel bir Chromium profilinde oynar. G, konum ve depoya elle değer yazmaz.
Oyuncu her hayatta erzak alır, çalışmadan öğleni geçirir ve evde uyur.
"""
import asyncio
from pathlib import Path
from runpy import run_path

from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer


ORTAK = run_path(str(Path(__file__).with_name('perde1-dikkatli.py')))
BOT = str(ORTAK['KOK'] / 'test/denge_bot.js')

HAZIRLA = """sade => {
  elle=true;
  Ses.basla=()=>{};
  __tohum(73);
  window.bak=(ok,mesaj)=>{
    if (!ok) throw Error([mesaj,G?.ad,G?.gun,G?.dk,Panel.metin].join(' | '));
  };
  bak(SADE===sade, 'Yanlış oyun kipi.');
  window.bekleKosul=async kosul=>{
    for (let i=0; i<3000 && !kosul(); ++i) await ad();
    bak(kosul(),'Sahne tamamlanmadı.');
  };
  window.yanit=async (kim,id=null)=>{
    await bekleKosul(()=>!!Panel.coz);
    bak(Panel.kim===KIM[kim],'Beklenen konuşmacı '+kim);
    Panel.n=1e6; ciz();
    const s=id===null && Panel.sc.length===1 ? Panel.sc[0] : Panel.sc.find(s=>s.id===id);
    bak(s && !s.kapali,'Seçenek yok '+id);
    const metin=$('pMetin').textContent;
    s.b.click();
    await null;
    return metin;
  };
  window.kapi=async yer=>{
    const {x,y}=KAPI[yer];
    await git(x,y);
    await ad(2);
    bak(serbest() && yakin?.x===x && yakin.y===y,'Kapıya varılamadı '+yer);
    bas('e');
  };
}"""

OYNA = """async ([isim,onceki,bagis,yasat]) => {
  for (let i=0;i<3;++i) await yanit('elif');
  await bekleKosul(serbest);
  const k=kayitOku();
  bak(G.ad===isim && k.ad===isim && G.gun===1 && G.dk===360 && G.t===24 &&
      k.t===G.t && G.baba===96 && !G.yedi && !G.calisti && !G.itibar && !G.aranma &&
      !G.borclar.length && !G.veresiye && !G.ist.kaz && !G.ist.paket && !G.ist.verilen &&
      G.fiyat===1+DENGE.INF_P && !G.icecek && !G.erzak,'Yeni hayata hesap taşındı.');
  tus.r=true;
  await ad(18);
  dur(); ciz();
  if (onceki) {
    bak(Miras.iz()===onceki,'Yanlış mahalle izi.');
    bak($('balonlar').textContent.includes(onceki),'Hatice önceki hayatı anmadı.');
    // Önceki adın harflerini duvarın gerçekten çizilmiş pikselleriyle karşılaştır.
    const adBuyuk=onceki.toLocaleUpperCase('tr'), gen=ptextW(adBuyuk);
    const c=mk(gen,8).getContext('2d');
    ptext(c,adBuyuk,0,2,'#fff');
    const ornek=c.getImageData(0,0,gen,8).data;
    const x=KAPI.ev.x-15-Math.round(cam.x), y=KAPI.ev.y-50-Math.round(cam.y);
    const duvar=L.getImageData(x,y,gen,8).data;
    const ayni=(a,b)=>duvar[a]===duvar[b] && duvar[a+1]===duvar[b+1] && duvar[a+2]===duvar[b+2];
    for (let i=0; i<duvar.length; i+=4)
      bak(ayni(i,0)===!ornek[i+3],'Duvardaki adın pikselleri eksik '+onceki);
  }
  await kapi('bakkal');
  const metin=await yanit('nuri','y');
  if (onceki) bak(metin.includes(onceki),'Nuri önceki adı anmadı · '+metin);
  await yanit('nuri','x');
  await bekleKosul(serbest);
  bak(G.yedi && G.ist.har.Yemek===enf(DENGE.FOOD),'Erzak alınamadı.');
  if (yasat) {
    await ad(60);
    bak(kayitOku()?.yedi,'Devam eden hayat kaydedilmedi.');
    return;
  }
  if (bagis) {
    await kapi('muhtar');
    await yanit('muhtar','s');
    await yanit('muhtar','x');
    await bekleKosul(serbest);
    bak(G.itibar===1,'Bağış yapılmadı.');
  }
  await ad(Math.ceil((780-G.dk)*60));
  bak(!G.calisti && !G.borclar.length && G.dk>=780,'Çalışmadan öğlen geçmedi.');
  await kapi('ev');
  await yanit('elif','u');
  await yanit('elif','y');
  await bekleKosul(()=>G.bitti && mod==='son' && !$('sonAlt').hidden);
  ciz();
  bak(G.t===0 && G.neden && !G.akar && !localStorage.getItem(KEY) && !kayitOku(),
      'Ölümden sonra saat veya kayıt kaldı.');
  if (bagis) bak(G.ist.imece>0,'İmece sınanamadı.');
  const fis=$('kagit');
  const satir=Object.fromEntries([...fis.querySelectorAll('.satir')].map(e=>
    [e.querySelector('span').textContent,e.querySelector('b').textContent]));
  const unvan=satir['Mahalle unvanı'], elif=satir["Elif'e kalan"];
  bak(satir['Hesap sahibi']===isim && unvan && elif==='96 sa borç' &&
      fis.querySelector('.s-n')?.textContent===G.neden[0],'Ölüm dekontu hatalı.');
  const hayat={ad:isim,gun:G.gun,unvan,elif,son:fis.querySelector('.s-n').textContent};
  $('anaMenu').click();
  return hayat;
}"""

MIRAS = """beklenen => {
  const m=Miras.oku(), d=Miras.damgalar;
  const adlar=new Set(d.map(([id])=>id));
  bak(d.length===24 && adlar.size===24 && d.every(([id,ad,sebep,kosul])=>
    id && ad && sebep && typeof kosul==='function'), 'Damga tanımları eksik.');
  bak(m.damga.includes('yemek') && m.damga.includes('olum') && m.damga.every(id=>adlar.has(id)) &&
      new Set(m.damga).size===m.damga.length,'Damga eksik veya yinelenmiş.');
  bak(m.hayatlar.length===beklenen.length,'Hayat sayısı '+m.hayatlar.length);
  for (let i=0;i<beklenen.length;++i) {
    const kayit=m.hayatlar[i], fis=beklenen[i];
    bak(kayit.olum && Object.keys(fis).every(k=>kayit[k]===fis[k]),
        'Dekont ve miras farklı '+JSON.stringify([kayit,fis]));
  }
  bak(Miras.anahtar!==KEY && localStorage.getItem(Miras.anahtar) && !localStorage.getItem(KEY),
      'Miras bağımsız bir kayıtta değil.');
  return m.damga;
}"""


async def ac(pg, sade=False):
    await pg.goto(ORTAK['URL'] + ('?sade=1' if sade else ''))
    await pg.add_script_tag(path=BOT)
    await pg.evaluate(HAZIRLA, sade)


async def hayat(pg, isim, onceki=None, bagis=False, yasat=False):
    await pg.fill('#isim', isim)
    await pg.click('#basla')
    return await asyncio.wait_for(pg.evaluate(OYNA, [isim, onceki, bagis, yasat]), 40)


async def pencere(pg, hayatlar, damgalar):
    await pg.click('#mirasAc')
    await pg.locator('#mirasPencere').wait_for(state='visible')
    await pg.click('#hayatlarAc')
    satirlar = await pg.locator('#mirasHayatlar > li').all_inner_texts()
    if len(satirlar) != len(hayatlar):
        raise RuntimeError('Miras ekranında hayat sayısı yanlış.')
    for satir, fis in zip(satirlar, hayatlar):
        if f"{fis['gun']}. gün" not in satir or not all(fis[k] in satir for k in ('ad', 'unvan', 'elif', 'son')):
            raise RuntimeError(f'Miras ekranında eksik hayat satırı · {satir}')
    await pg.click('#damgalarAc')
    if await pg.locator('#mirasDamgalar > li[data-id]').count() != 24:
        raise RuntimeError('Miras ekranında 24 damga yok.')
    acik = await pg.locator('#mirasDamgalar > li.kazanildi').evaluate_all(
        'liste => liste.map(e=>e.dataset.id)')
    if sorted(acik) != sorted(damgalar):
        raise RuntimeError('Ekrandaki damgalar kayda uymuyor.')
    await pg.click('#mirasKapat')


async def temizle(pg):
    once = await pg.evaluate('() => [localStorage.getItem(KEY),localStorage.getItem(Miras.anahtar)]')
    if not all(once):
        raise RuntimeError('Silme öncesinde iki ayrı kayıt gerekli.')
    await pg.click('#mirasAc')
    await pg.click('#mirasSil')
    await pg.locator('#mirasOnay').wait_for(state='visible')
    await pg.click('#mirasVazgec')
    if once != await pg.evaluate('() => [localStorage.getItem(KEY),localStorage.getItem(Miras.anahtar)]'):
        raise RuntimeError('Vazgeçince kayıt değişti.')
    await pg.click('#mirasSil')
    await pg.click('#mirasSilOnay')
    await pg.evaluate("""kayit => {
      const m=Miras.oku();
      bak($('mirasPencere').open && !m.hayatlar.length && !m.damga.length && !Miras.iz() &&
          !localStorage.getItem(Miras.anahtar),'Miras tamamen silinmedi.');
      bak(kayit===localStorage.getItem(KEY),'Oyun kaydı da silindi.');
    }""", once[0])
    await pg.click('#mirasKapat')
    await ac(pg)
    await pg.click('#devam')
    await pg.evaluate("""async () => {
      await ad(60);
      bak(serbest() && G.ad==='Sonraki Kurye' && G.yedi && G.t>0 && !Miras.iz() &&
          !Miras.oku().damga.length,'Miras silindikten sonra oyun sürdürülemedi.');
    }""")


async def dene(pg):
    await ac(pg)
    hayatlar = []
    for no in range(1, 22):
        iz = hayatlar[0]['ad'] if hayatlar else None
        fis = await hayat(pg, f'Kurye {no:02}', iz, bagis=no == 21)
        hayatlar = [fis, *hayatlar[:19]]
        damgalar = await pg.evaluate(MIRAS, hayatlar)
        if no in (1, 20, 21):
            print(f'GEÇTİ · {no} ölüm · {len(hayatlar)} hayat · son isim {fis["ad"]}', flush=True)
    await ac(pg)
    await pg.evaluate(MIRAS, hayatlar)
    await pencere(pg, hayatlar, damgalar)
    anahtar, eski = await pg.evaluate('[Miras.anahtar,localStorage.getItem(Miras.anahtar)]')
    await ac(pg, sade=True)
    if await pg.is_visible('#mirasAc') or await pg.evaluate('!!Miras.iz()'):
        raise RuntimeError('Sade kipte Miras açılabiliyor.')
    await hayat(pg, 'Sade Kurye')
    if eski != await pg.evaluate('k => localStorage.getItem(k)', anahtar):
        raise RuntimeError('Sade kipte Miras değişti.')
    await ac(pg)
    await hayat(pg, 'Sonraki Kurye', hayatlar[0]['ad'], yasat=True)
    await ac(pg)
    await temizle(pg)


async def main():
    hatalar = []
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        try:
            pg = await ORTAK['yeni_sayfa'](br, hatalar)
            pg.set_default_timeout(6000)
            await dene(pg)
        finally:
            await br.close()
    if hatalar:
        raise RuntimeError('\n'.join(hatalar))
    print('GEÇTİ · son 20 dekont, 24 damga tanımı, mahalle izi, sade kip ve bağımsız silme')


if __name__ == '__main__':
    asyncio.run(main())
