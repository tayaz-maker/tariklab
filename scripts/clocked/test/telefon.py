"""Dakkafon'u gerçek seçimlerle sına. Çalıştırma: python3 test/telefon.py

Mahallede iki ayrı hayatta aynı kredi ve iş işlemlerini karşılaştırır.
Sonra köprüden Ebediye'ye, oradan Saat Kulesi'ne gider.
"""
import asyncio
from pathlib import Path
from runpy import run_path

from playwright.async_api import async_playwright


YOLLAR = run_path(str(Path(__file__).with_name('yollar.py')))
URL = YOLLAR['AY']['URL']
UYGULAMALAR = 'mesaj rehber evakit hesap isler gun kupon haber atlas conk liste kol'.split()
PENCERE = '#defterPencere.dakkafon'

KUR = """async () => {
  // İki giriş yolunda da hesaplamayı oyuna bırak, yalnızca işlevin adını say.
  window.ortak=[];
  if(!SADE) for(const id of ['krediAl','borcOde','taksitOde','depo']) {
    const yap=window[id];
    window[id]=function(...a){ortak.push(id);return yap.apply(this,a);};
  }
  await Yol.baslat(1);
  window.bak=Yol.izle;
  window.durum=()=>({dk:G.dk,t:G.t,yasanan:G.yasanan,elifSaat:G.elifSaat});
  // ad() duraklatılan oyunu atlar. Telefon açıkken de gerçek motoru çağır.
  window.ilerle=async n=>{
    for(let i=0;i<n;i++) {
      adim(1/60);
      await null; await null; await null;
    }
    ciz();
  };
  window.ulas=async kosul=>{
    for(let i=0;i<1200 && !kosul();i++) await ad();
    bak(kosul(),'Beklenen sahneye geçilemedi');
  };
  window.yanit=async (kim,id=null)=>{
    await ulas(()=>!!Panel.coz);
    bak(Panel.kim===KIM[kim],'Beklenen kişi '+kim);
    Panel.n=1e6; ciz();
    const s=id===null && Panel.sc.length===1 ? Panel.sc[0] : Panel.sc.find(b=>b.id===id);
    bak(s && !s.kapali,'Seçilemedi '+id);
    s.b.click();await null;
  };
  window.gitVeAc=async id=>{
    const {x,y}=KAPI[id];
    await git(x,y); await ad(2); ciz();
    bak(serbest() && yakin?.x===x && yakin.y===y,'Kapıya varılamadı '+id);
    bas('e');
    await ulas(()=>!!Panel.coz);
  };
  window.hesap=()=>JSON.parse(JSON.stringify({borclar:G.borclar,baba:G.baba,taksit:G.taksit,
    faiz:G.ist.faiz,ana:G.ist.har['Tefeci'],odeme:G.ist.har['Baba borcu']}));
  ciz();
}"""

DUKKAN = """async ()=>{
  await gitVeAc('saatci');
  const sonuclar=[];
  for (const id of ['b','k','b','t']) {
    const once=G.t+G.yasanan/60;
    await yanit('kadir',id);
    await ulas(()=>!!Panel.coz);
    sonuclar.push({hesap:hesap(),net:G.t+G.yasanan/60-once});
  }
  await yanit('kadir','x');
  await ulas(serbest);
  await gitVeAc('depo');
  return sonuclar;
}"""

YEVMIYE = """async ()=>{
  await ulas(()=>!!Panel.coz);
  bak(Panel.kim===KIM.amir,'Amir paneli açılmadı');
  const secimler=Panel.sc.map(s=>[s.id,s.t,!!s.kapali]);
  const kaz=G.ist.kaz;
  await yanit('amir','yevmiye');
  await ulas(()=>!!G.is);
  const {tur,n,sn,dk,carpan}=G.is;
  bak(tur==='yevmiye' && n===3,'Yanlış iş');
  await mesaiOyna();
  await yanit('amir');
  await ulas(serbest);
  const paket=G.ist.paket;
  const beklenen=DENGE.GIG_PAY*(.4+.6*paket/n)*carpan;
  bak(G.calisti && Math.abs(G.ist.kaz-kaz-beklenen)<1e-6,'Yevmiye hesabı yanlış');
  return {secimler,tur,n,sn,dk,carpan};
}"""

ETIKET = r"""() => {
  const liste=[];
  for (const b of document.querySelectorAll('button.telIslem[data-islem]')) {
    if (!b.getClientRects().length) continue;
    const dk=Number(b.dataset.dk), yazi=b.innerText.toLocaleLowerCase('tr');
    const eslesme=[...yazi.matchAll(/(\d+(?:[.,]\d+)?)\s*(?:dk|dakika)/g)];
    bak(b.dataset.dk && Number.isFinite(dk) && dk>=0 &&
        eslesme.some(m=>Number(m[1].replace(',','.'))===dk),
        'Düğmedeki dakika yanlış '+b.dataset.islem+' · '+dk+' · '+yazi);
    liste.push([b.dataset.islem,dk]);
  }
  return liste;
}"""


def bak(ok, ne):
    if not ok:
        raise RuntimeError(ne)


async def basla(pg, sade=False):
    await pg.goto(URL + ('?sade=1' if sade else ''))
    await pg.add_script_tag(content=YOLLAR['KOD'])
    await pg.evaluate(KUR)
    await pg.locator('#hi').tap()
    await pg.evaluate('ilerle(12)')


async def beklet(pg, adim=120):
    once = await pg.evaluate('durum()')
    await pg.evaluate('n=>ilerle(n)', adim)
    sonra = await pg.evaluate('durum()')
    bak(sonra == once, f'Telefonda gezerken zaman aktı · {once} → {sonra}')


async def ac(pg, dokun=False):
    if dokun:
        await pg.tap('#telefonAc')
    else:
        await pg.keyboard.press('KeyP')
        if not await pg.is_visible(PENCERE):
            neden = await pg.evaluate("""()=>({mod,durak,hedef:document.activeElement.id,
              oyun:G.durum,izin:Kayit.izin(),hareket:G.akar,mesgul:G.mesgul,
              sahne:!!sahne,panel:Panel.acik,iris,gun:G.gun})""")
            raise RuntimeError(f'P ile açılamadı · {neden}')
    await pg.locator(PENCERE).wait_for(state='visible')
    await beklet(pg)


async def kapat(pg):
    if await pg.is_visible(PENCERE):
        await pg.tap('#defterKapat')
        await pg.locator(PENCERE).wait_for(state='hidden')


async def uygula(pg, ad):
    if not await pg.is_visible(PENCERE):
        await ac(pg)
    if not await pg.is_visible('#telMenu'):
        await pg.tap('#telAna')
    await pg.tap(f'#telMenu > button[data-uygulama="{ad}"]')
    await pg.locator('#telMenu').wait_for(state='hidden')
    await beklet(pg)
    return dict(await pg.evaluate(ETIKET))


async def gez(pg):
    await ac(pg, dokun=True)
    adlar = await pg.locator('#telMenu > button[data-uygulama]').evaluate_all(
        'liste=>liste.map(b=>b.dataset.uygulama)')
    bak(adlar == UYGULAMALAR, f'Uygulama sırası yanlış {adlar}')
    bak('İlan' in await pg.inner_text('#telIcerik'), 'Mahalle ilanı görünmedi.')
    konum = await pg.locator(PENCERE).bounding_box()
    boy = pg.viewport_size['height']
    bak(konum and konum['y'] >= boy*.44 and boy-20 <= konum['y']+konum['height'] <= boy,
        f'Dik telefonda yerleşim {konum}')
    for i, ad in enumerate(UYGULAMALAR):
        await uygula(pg, ad)
        bak(await pg.get_attribute(PENCERE, 'data-sayfa') == ad, f'Açılmadı · {ad}')
        if ad == 'hesap':
            await pg.locator('#defterHesap').wait_for(state='visible')
            bak('Baba borcu' in await pg.inner_text('#defterHesap'), 'Defterde baba borcu yok.')
        await pg.tap('#telGeri' if i % 2 == 0 else '#telAna')
        await pg.locator('#telMenu').wait_for(state='visible')
    await kapat(pg)
    bak(not await pg.evaluate('durak'), 'Telefonu kapatınca oyun durdu.')
    await pg.tap('#durB')
    await pg.tap('#defterAc')
    await pg.locator('#defterHesap').wait_for(state='visible')
    for id in ['defterKisiler','defterKurallar','defterIzler','defterHesap']:
        b = pg.locator(f'button[aria-controls="{id}"]')
        await b.tap()
        bak(await b.get_attribute('aria-current') == 'location', f'Defter bölümü · {id}')
        await beklet(pg)
    await kapat(pg)
    bak(await pg.evaluate('durak'), 'Defter kapanınca duraklatma bozuldu.')
    await pg.tap('#surdur')
    print('GEÇTİ · 12 uygulama, gezinme, Defter, duraklama, işlem etiketleri', flush=True)


def fark(once, sonra, dakika, saat=0):
    gecen = sonra['dk'] - once['dk']
    omur = sonra['yasanan'] - once['yasanan']
    net = sonra['t'] - once['t'] + dakika/60
    bak(abs(gecen-dakika) < 1e-6 and abs(omur-dakika) < 1e-6 and abs(net-saat) < 1e-6,
        f'Beklenen {dakika} dk, net {saat} sa · gerçekleşen {gecen}, {omur}, {net}')


def islem(pg, ad):
    return pg.locator(f'button.telIslem[data-islem="{ad}"]')


async def arama(pg, kisi, dk):
    liste = await uygula(pg, 'rehber')
    bak(liste.get(kisi) == dk, f'Arama ücreti yanlış · {kisi} {liste}')
    if kisi == 'elif':
        once = await pg.evaluate('durum()')
        await islem(pg, kisi).tap()
        await pg.evaluate('ilerle(30)')
        await kapat(pg)
        fark(once, await pg.evaluate('durum()'), .5)
        bak(await pg.evaluate('!G.mesajlar.aramalar.elif'), 'Yarım çağrı tamamlandı.')
        bak(await pg.evaluate('kayitOku()?.t===G.t'), 'Yarım çağrının ücreti kayda geçmedi.')
        await uygula(pg, 'rehber')
    once = await pg.evaluate('durum()')
    await islem(pg, kisi).tap()
    fark(once, await pg.evaluate('durum()'), 0)
    if await pg.is_enabled('#telGeri'):
        await pg.tap('#telGeri')
    for i in range(1, 2*dk+1):
        await pg.evaluate('ilerle(30)')
        fark(once, await pg.evaluate('durum()'), i/2)
    bak(await pg.evaluate('id=>!!G.mesajlar.aramalar[id]', kisi), 'Arama tamamlanmadı.')
    await beklet(pg)
    bak(await pg.is_enabled('#telGeri'), 'Görüşme sırasında önceki ekran kayboldu.')
    await pg.tap('#telGeri')
    await pg.locator('#telMenu').wait_for(state='visible')
    await kapat(pg)
    print(f'GEÇTİ · {kisi} araması {dk} dk · 30 karede yarım dakika', flush=True)


async def karsilastir(pg, dukkan, mesai):
    await uygula(pg, 'hesap')
    for id, sonuc in zip(['kredi', 'kapat', 'kredi', 'taksit'], dukkan):
        etiketler = dict(await pg.evaluate(ETIKET))
        bak(etiketler.get(id) == 1, 'Hesap işlem etiketi yanlış · ' + id)
        once = await pg.evaluate('durum()')
        await islem(pg, id).tap()
        fark(once, await pg.evaluate('durum()'), etiketler[id], sonuc['net'])
        bak(await pg.evaluate('hesap()') == sonuc['hesap'], 'Dükkândan farklı sonuç · ' + id)
        bak(await pg.evaluate("""()=>{const k=kayitOku();
          return k?.t===G.t && k.dk===G.dk && k.taksit===G.taksit && k.baba===G.baba &&
            JSON.stringify(k.borclar)===JSON.stringify(G.borclar);}"""), 'Eksik kayıt · ' + id)
        await beklet(pg)
    etiketler = await uygula(pg, 'isler')
    bak(etiketler.get('depo') == 2, 'İşlem süresi yanlış · depo')
    once = await pg.evaluate('durum()')
    await islem(pg, 'depo').tap()
    fark(once, await pg.evaluate('durum()'), etiketler['depo'])
    bak(not await pg.is_visible(PENCERE), 'Mesai panelinde telefon açık kaldı.')
    bak(await pg.evaluate(YEVMIYE) == mesai, 'İş seçenekleri veya ödeme katsayısı farklı.')
    await ortak_islevler(pg)
    print('GEÇTİ · kredi, kapatma, taksit ve yevmiye aynı işlevler ve hesapla çalıştı', flush=True)


async def ortak_islevler(pg):
    adlar = await pg.evaluate('ortak')
    bak(adlar == ['krediAl','borcOde','krediAl','taksitOde','depo'], f'İşlev sırası {adlar}')


async def karsi_kiyi(pg):
    await basla(pg)
    await asyncio.wait_for(pg.evaluate("async()=>{await Yol.kopruye('evet',true); ciz();}"), 180)
    await ac(pg)
    baslik = await pg.inner_text('#telIcerik')
    bak('İlan' not in baslik and 'teşekkür' in baslik, 'Ebediye hattı yanlış · '+baslik)
    await arama(pg, 'duru', 4)
    await pg.evaluate("async()=>{await Yol.ebediye('izin'); ciz();}")
    await pg.tap('#kuleye')
    await pg.evaluate("async()=>{await ulas(()=>G.kule?.kat===0 && Panel.coz); ciz();}")
    await ac(pg)
    bak('Şebeke yok' in await pg.inner_text('#defterTarih'), 'Kulede hat açık.')
    await pg.locator('#defterHesap').wait_for(state='visible')
    bak(not await pg.evaluate(ETIKET), 'Çevrimdışı Defter işlem yapabiliyor.')
    for id in ['mesaj', 'rehber', 'isler', 'haber']:
        bak(not await uygula(pg, id), f'Kulede bağlantı açık · {id}')
        bak('Şebeke yok' in await pg.inner_text('#telIcerik'), f'Hat uyarısı yok · {id}')
    await pg.keyboard.press('KeyP')
    await pg.locator(PENCERE).wait_for(state='hidden')
    bak(await pg.evaluate('!durak && G.kule.kat===0 && !!Panel.coz'), 'Kule belgesi kapandı.')
    print('GEÇTİ · Ebediye özel hattı, reklamsız menü ve Kulede çevrimdışı Defter', flush=True)


async def son_arama(pg):
    await basla(pg)
    await pg.evaluate("""async()=>{
      await gitVeAc('bakkal');
      await yanit('nuri','y');
      await yanit('nuri','x');
      await ulas(serbest);
      await ad(Math.floor((G.t-1/60)*3600)); ciz();
      bak(G.t>0 && G.t<2/60 && !G.itibar,'Son dakikaya gelinemedi');
    }""")
    await uygula(pg, 'rehber')
    once = await pg.evaluate('durum()')
    await islem(pg, 'elif').tap()
    await beklet(pg)
    bak(await pg.evaluate('durum()') == once and 'sonun' in await pg.inner_text('#telSonuc'),
        'Yetmeyen dakika için ikinci onay istenmedi.')
    await islem(pg, 'elif').tap()
    await pg.evaluate('ilerle(120)')
    await pg.evaluate('()=>Yol.dokum()')
    bak(not await pg.is_visible(PENCERE) and
        await pg.evaluate('G.bitti && G.t===0 && !kayitOku() && !G.mesajlar.aramalar.elif'),
        'Saat bitince telefon açık kaldı, görüşme tamamlandı veya kayıt silinmedi.')
    print('GEÇTİ · son aramada onay, kalıcı ölüm, dekont ve kayıt silme', flush=True)


async def oyna(pg):
    await basla(pg)
    dukkan = await pg.evaluate(DUKKAN)
    mesai = await pg.evaluate(YEVMIYE)
    await ortak_islevler(pg)
    await basla(pg)
    await gez(pg)
    await arama(pg, 'elif', 2)
    await karsilastir(pg, dukkan, mesai)
    await karsi_kiyi(pg)
    await son_arama(pg)
    await basla(pg, sade=True)
    await pg.keyboard.press('KeyP')
    bak(not await pg.is_visible('#telefonAc') and not await pg.is_visible(PENCERE),
        'Sade kipte Dakkafon açıldı.')
    once = await pg.evaluate('durum()')
    await pg.evaluate('ilerle(60)')
    fark(once, await pg.evaluate('durum()'), 1)


async def main():
    hatalar = []
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        try:
            pg = await br.new_page(viewport={'width':390,'height':844}, has_touch=True,
                                   is_mobile=True, device_scale_factor=3)
            pg.set_default_timeout(7000)
            pg.on('pageerror', lambda e: hatalar.append(str(e)))
            await pg.add_init_script(YOLLAR['AY']['TOHUM'])
            await oyna(pg)
        except Exception as hata:
            print('HATA', hata, hatalar[:3], flush=True)
            raise
        finally:
            await br.close()
    if hatalar:
        raise RuntimeError('\n'.join(hatalar))
    print('GEÇTİ · Dakkafon, dik telefon 390 × 844, üç perde ve sade kip')


if __name__ == '__main__':
    asyncio.run(main())
