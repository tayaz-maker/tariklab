"""Ayarları ve mini oyunların hızını Chromium'da sına. python3 test/ayar.py

Titreşim çağrıları gerçek donanım yerine sayaca gider. Üç oyunun da
kapıları, bahisleri, çubukları ve ölüm dekontları gerçek akıştan gelir.
"""
import asyncio
from pathlib import Path
from runpy import run_path

from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer


ORTAK = run_path(str(Path(__file__).with_name('perde1-dikkatli.py')))
TUSLAR = dict(u='KeyI', d='KeyK', l='KeyJ', r='KeyL', kos='KeyR', e='KeyF', q='KeyC')
SECENEKLER = ['sol', 'sarsma', 'parlama', 'titresim', 'kos', 'yavas']
TITRESIM = """(() => {
  window.titresimler=[];
  Object.defineProperty(navigator,'vibrate',{value:n=>{titresimler.push(n);return true;}});
})();"""
DESTEK_YOK = """(() => {
  Object.defineProperty(document,'fullscreenEnabled',{value:false});
})();"""

HAZIRLA = """() => {
  elle=true;
  window.bak=Yol.izle;
  window.kadar=async kosul=>{
    for (let i=0;i<3600 && !kosul() && !G.bitti;i++) await ad();
    bak(kosul(),'Beklenen sahne açılmadı.');
  };
  window.yanit=async (kim,id=null)=>{
    await kadar(()=>!!Panel.coz);
    bak(Panel.kim===KIM[kim],'Konuşmacı '+kim+' olmalı.');
    Panel.n=1e6; ciz();
    const s=id===null && Panel.sc.length===1 ? Panel.sc[0] : Panel.sc.find(s=>s.id===id);
    bak(s && !s.kapali,'Seçenek yok '+id);
    s.b.click();
    await null;
  };
  window.kapiya=async yer=>{
    const {x,y}=KAPI[yer];
    await git(x,y);
    await ad(2); ciz();
    bak(serbest() && yakin?.x===x && yakin.y===y,'Kapıya varılamadı '+yer);
  };
  window.olc=async (oyun,hiz)=>{
    const t=oyun.t, dk=G.dk, kol=G.t;
    await ad(60);
    const fark=oyun.t-t;
    bak(Math.abs(fark-hiz)<1e-6,'Beklenen hız '+hiz+', ölçülen '+fark);
    bak(Math.abs(G.dk-dk-1)<1e-6 && Math.abs(kol-G.t-1/60)<1e-6,
        'Mini oyun saatin hızını değiştirdi.');
    return fark;
  };
}"""

KAPISMA = """async hiz=>{
  await yanit('kahveci','b');
  await yanit('recep',12);
  await kadar(()=>Duel.acik && iris.r>=.999);
  const sonuc=await olc(Duel,hiz);
  // Vuruşları kaçır. Bu hayat ilk gün biter.
  await yanit('kahveci','x');
  await kadar(serbest);
  bak(G.ist.kayK===1,'Kapışma tamamlanmadı.');
  for (let i=0;i<2400 && !kurban;i++) {
    const yakinlik=k=>Math.hypot(k.x-oy.x,k.y-oy.y);
    const yaya=halk.filter(k=>k.durum==='yuru' && !k.soyuldu)
       .sort((a,b)=>yakinlik(a)-yakinlik(b))[0];
    yonel(yaya.x,yaya.y); await ad();
  }
  dur();
  bak(kurban && serbest(),'Sokakta kimse bulunamadı.');
  return sonuc;
}"""

CUBUK = """async hiz=>{
  bak(Cubuk.acik,'Çubuk açılmadı.');
  const sonuc=await olc(Cubuk,hiz);
  bas('q');
  await kadar(()=>serbest() || Panel.coz);
  if (Panel.coz) await yanit('zabita');
  await kadar(serbest);
  bak(G.cep===1 && G.aranma>0,'Cep denemesi tamamlanmadı.');
  bak(!!G.yavasKullandi===(hiz<1),'Kolaylık kaydı yanlış.');
  return sonuc;
}"""

DEKONT = """async yavas=>{
  await ad(Math.ceil(G.t*3600)+1);
  await Yol.dokum();
  const notlar=$('kagit').innerText.match(/Yavaş çubuk/g)||[];
  bak(G.neden && !G.t && notlar.length===(yavas ? 1 : 0),'Dekontta Yavaş çubuk notu yanlış.');
}"""

# Yalnızca bu çizim sınamasında flaş ve sarsıntı üret. G ve adımlar değişmez.
GORUNTU = """kapali=>{
  const ilk=[flas,sarsinti,H2.drawImage], kaymalar=[];
  try {
    flas={c:'rgba(255,0,255,A)',a:1,v:1};
    sarsinti=8;
    H2.drawImage=function(resim,x,y,...kalan) {
      if (resim===lo) kaymalar.push(x!==0 || y!==0);
      return ilk[2].call(this,resim,x,y,...kalan);
    };
    for (let i=0;i<4;i++) ciz();
    const [r,g,b]=U.getImageData(1,1,1,1).data;
    bak((r===255 && g===0 && b===255)===!kapali,'Flaş davranışı yanlış.');
    bak(kaymalar.length===4 && kaymalar.some(Boolean)===!kapali,'Sarsıntı davranışı yanlış.');
  } finally {
    [flas,sarsinti,H2.drawImage]=ilk;
    ciz();
  }
}"""


def bak(ok, mesaj):
    if not ok:
        raise RuntimeError(mesaj)


async def ac(pg, sade=False):
    await pg.goto(ORTAK['URL'] + ('?sade=1' if sade else ''))
    for dosya in ('denge_bot.js', 'rota.js'):
        await pg.add_script_tag(path=str(ORTAK['KOK'] / 'test' / dosya))
    await pg.evaluate(HAZIRLA)


async def pencere(pg, durak=False):
    if durak:
        await pg.keyboard.press('Escape')
    await pg.click('#ayarlarAc' if durak else '#ayarlarAna')
    await pg.locator('#ayarlar').wait_for(state='visible')


async def ana_ayarlar(pg):
    await pencere(pg)
    ilk = await pg.evaluate('Ayar.deger')
    bak(ilk['boy'] == 1 and not any(ilk[k] for k in SECENEKLER), 'Başlangıç ayarları farklı.')
    if await pg.evaluate('document.fullscreenEnabled && !!document.documentElement.requestFullscreen'):
        await pg.click('#ayar-tam')
        await pg.wait_for_function('!!document.fullscreenElement')
        await pg.wait_for_function('Ayar.deger.tam')
        await pg.click('#ayar-tam')
        await pg.wait_for_function('!document.fullscreenElement')
        await pg.wait_for_function('!Ayar.deger.tam')
        print('GEÇTİ · Chromium tam ekran girişi ve çıkışı', flush=True)
    else:
        bak(not await pg.is_visible('#ayar-tam'), 'Desteksiz tam ekran düğmesi görünür.')
    boylar = []
    for boy in ('1', '2', '3'):
        await pg.select_option('#ayar-boy', boy)
        bak(await pg.evaluate('document.body.dataset.boy') == boy, 'Yazı kademesi uygulanmadı.')
        boylar.append(await pg.evaluate("parseFloat(getComputedStyle($('pMetin')).fontSize)"))
    bak(boylar[0] < boylar[1] < boylar[2], f'Yazı büyümedi {boylar}')
    for ad in SECENEKLER:
        await pg.check('#ayar-' + ad)
    bak(await pg.evaluate('titresimler.includes(18)'), 'Titreşim önizlemesi yok.')
    await pg.click('#tus-u')
    await pg.keyboard.press('Escape')
    bak(await pg.is_visible('#ayarlar') and await pg.evaluate('Ayar.deger.tuslar') == ilk['tuslar'],
        'Tuş atamasından vazgeçilemedi.')
    await pg.click('#tus-u')
    await pg.keyboard.press('KeyS')
    bak(await pg.evaluate("Ayar.deger.tuslar.u==='KeyS' && Ayar.deger.tuslar.d==='KeyW'"),
        'Çakışan tuşlar yer değiştirmedi.')
    for ad, kod in TUSLAR.items():
        await pg.click('#tus-' + ad)
        await pg.keyboard.press(kod)
    await pg.keyboard.press('Escape')
    bak(not await pg.is_visible('#ayarlar'), 'Escape ayarları kapatmadı.')
    await ac(pg)
    deger = await pg.evaluate('Ayar.deger')
    bak(deger['boy'] == 3 and deger['tuslar'] == TUSLAR and all(deger[k] for k in SECENEKLER),
        f'Yüklenmeyen ayar {deger}')
    bak(await pg.evaluate("document.body.matches('.solEl.sarsmaYok.parlamaYok[data-boy=\"3\"]')"),
        'Kayıtlı görünüm uygulanmadı.')
    print(f'GEÇTİ · ana ekran, yazı boyları {boylar}, ayar ve tuş kaydı', flush=True)
    return ilk


async def tuslar(pg):
    x = await pg.evaluate('oy.x')
    await pg.keyboard.down('KeyD')
    await pg.evaluate('ad(12)')
    await pg.keyboard.up('KeyD')
    bak(await pg.evaluate('oy.x') == x, 'Eski tuş hâlâ etkin.')
    await pg.keyboard.down('KeyL')
    await pg.evaluate('ad(12)')
    await pg.keyboard.up('KeyL')
    bak(await pg.evaluate('oy.kos && oy.nefes<100 && !tus.kos') and await pg.evaluate('oy.x') > x,
        'Yeni yön tuşu veya sürekli koşma çalışmadı.')
    await pg.keyboard.down('KeyR')
    await pg.keyboard.down('KeyL')
    await pg.evaluate('ad(8)')
    await pg.keyboard.up('KeyL')
    await pg.keyboard.up('KeyR')
    bak(not await pg.evaluate('oy.kos'), 'Sürekli koşmada yürüme tuşu çalışmadı.')
    await pg.touchscreen.tap(160, 260)
    await pg.evaluate('async()=>{await ad(3); ciz();}')
    kutu = await pg.locator('#bK').bounding_box()
    konum = await pg.evaluate("""() => {
      const s=getComputedStyle($('dok'));
      return [document.body.className,s.display,s.left,s.right,s.width];
    }""")
    bak(kutu and kutu['x'] < 195, f'Sol el düzeni hatalı {konum} · {kutu}')
    await pg.tap('#bK')
    bak(await pg.evaluate('titresimler.at(-1)===18'), 'Dokunuşta titreşim çağrısı yok.')


async def oyna(pg, kip, ilk=None):
    yavas = kip == 'yavaş'
    hiz = .7 if yavas else 1
    await pg.evaluate("() => Yol.baslat(61)")
    await pg.evaluate(GORUNTU, yavas)
    if yavas:
        await tuslar(pg)
    await pg.evaluate("""async ()=>{
      await kapiya('bakkal'); bas('e');
      await yanit('nuri','y'); await yanit('nuri','x');
      await kadar(serbest);
      await kapiya('kahve');
    }""")
    await pg.keyboard.press('KeyF' if yavas else 'KeyE')
    kapisma = await pg.evaluate(KAPISMA, hiz)
    await pg.keyboard.press('KeyC' if yavas else 'KeyQ')
    cubuk = await pg.evaluate(CUBUK, hiz)
    if yavas:
        bak(await pg.evaluate('titresimler.length>0'), 'Titreşim çağrısı yok.')
        saat = await pg.evaluate('G.t')
        await pencere(pg, True)
        await pg.select_option('#ayar-boy', '1')
        for ad in SECENEKLER:
            await pg.uncheck('#ayar-' + ad)
        await pg.click('#tusSifirla')
        await pg.click('#ayarKapat')
        bak(await pg.evaluate('durak && !G.bitti') and saat == await pg.evaluate('G.t'),
            'Ayarlar kapanınca duraklatma bozuldu.')
        await pg.click('#surdur')
        bak(await pg.evaluate('Ayar.deger') == ilk, 'Tuş veya ayar sıfırlanmadı.')
    else:
        bak(not await pg.evaluate('titresimler.length'), 'Kapalı titreşim çalıştı.')
    await pg.evaluate(DEKONT, yavas)
    print(f'GEÇTİ · {kip} · kapışma {kapisma:.2f}, çubuk {cubuk:.2f}, dekont', flush=True)


async def main():
    hatalar = []
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        try:
            pg = await br.new_page(viewport={'width':390,'height':844}, is_mobile=True,
                                   has_touch=True, device_scale_factor=3)
            pg.on('pageerror', lambda e: hatalar.append(str(e)))
            pg.set_default_timeout(6000)
            await pg.add_init_script(ORTAK['TOHUM'] + ';' + TITRESIM)
            await ac(pg)
            ilk = await ana_ayarlar(pg)
            await oyna(pg, 'yavaş', ilk)
            await pg.add_init_script(DESTEK_YOK)
            await ac(pg)
            bak(await pg.evaluate('Ayar.deger') == ilk, 'Duraklatma menüsündeki ayarlar kayboldu.')
            await pencere(pg)
            bak(not await pg.is_visible('#ayar-tam'), 'Desteksiz tam ekran düğmesi açık.')
            await pg.click('#ayarKapat')
            await oyna(pg, 'normal')
            await ac(pg, sade=True)
            bak(not await pg.is_visible('#ayarlarAna'), 'Sade kipte ayarlar görünüyor.')
            await oyna(pg, 'sade')
        except Exception as hata:
            print('HATA', hata, flush=True)
            raise
        finally:
            await pg.context.close()
            await br.close()
    if hatalar:
        raise RuntimeError('\n'.join(hatalar))
    print('GEÇTİ · ayarlar, duraklatma, telefon ve 3 dekont · titreşim taklit edildi')


if __name__ == '__main__':
    asyncio.run(main())
