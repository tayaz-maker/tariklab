"""Yoklama, ertesi sabah ödemesi ve yenileme. python3 test/idare.py

İlk günden itibaren oynar. Kayıt veya G üzerinde elle düzeltme yapmaz.
Ödeme anında yalnızca İdare çağrısının saat farkını ölçer.
"""
import asyncio
from pathlib import Path
from runpy import run_path

from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer


TEL = run_path(str(Path(__file__).with_name('telefon.py')))
bak, kapat, uygula, islem = (TEL[k] for k in ['bak', 'kapat', 'uygula', 'islem'])
PLAN = "{duel:12,ek:'hep',kira:'kacin'}"

SABAH = """()=>{
  const sabah=Idare.sabah;
  window.odemelerim=[];
  Idare.sabah=()=>{
    const once=G.t;
    sabah();
    odemelerim.push({saat:G.t-once,gun:G.gun,eb:G.ebediye?.gun});
  };
}"""

YENILE = """()=>{
  elle=true;
  Ses.basla=()=>{};
  __tohum(13);
  HATA=.3;
  POL={duel:1,cb:[1,0],temel:temel("""+PLAN+""")};
  POL.temel.unshift((ids,acik)=>ids.includes('depoda')?
    (acik('kahvede')?'kahvede':'sokak'):undefined);
  POL.sira=POL.temel;
  window.bak=Yol.izle;
  window.durum=()=>({dk:G.dk,t:G.t,yasanan:G.yasanan,elifSaat:G.elifSaat});
  window.ilerle=async n=>{for(let i=0;i<n;i++){adim(1/60);await null;}ciz();};
}"""

GUNE = """async hedef=>{
  while(!G.bitti && G.gun<hedef) await Yol.takvim("""+PLAN+""");
  await ad(32); ciz();
  bak(serbest() && G.gun===hedef,'Beklenen gün '+hedef);
}"""


async def yenile(pg):
    hesap = '()=>[durum(),G.ist.har.Kupon,G.ist.kaz,G.idare||{dosyalar:{},kuponlar:[]},G.borclar]'
    once = await pg.evaluate(hesap)
    await pg.reload()
    await pg.add_script_tag(content=TEL['YOLLAR']['KOD'])
    await pg.evaluate(YENILE)
    await pg.evaluate(SABAH)
    await pg.tap('#devam')
    bak(await pg.evaluate(hesap) == once, 'Yükleme para, vade, kupon veya tutanağı değiştirdi.')
    bak(not await pg.evaluate('odemelerim'), 'Aynı sabah iki kere işlendi.')
    await pg.evaluate('ilerle(36)')


async def sec(pg, id, dk, net=0):
    once = await pg.evaluate('durum()')
    etiket = dict(await pg.evaluate(TEL['ETIKET']))
    bak(etiket.get(id) == dk, f'İşlem süresi · {id} {etiket}')
    await islem(pg, id).tap()
    sonra = await pg.evaluate('durum()')
    TEL['fark'](once, sonra, dk, net)
    bak(await pg.evaluate('kayitOku()?.t===G.t'), 'Saat kayda geçmedi · '+id)
    return sonra['elifSaat']-once['elifSaat']


async def yoklama(pg, eb=False):
    kat = 2 if eb else 1
    bolge = 'ebediye' if eb else 'akrep'
    await uygula(pg,'evakit')
    await sec(pg,'yoklama_sira',3*kat)
    await sec(pg,'yoklama_kimlik' if eb else 'yoklama_ortak',(2 if eb else 4)*kat)
    await sec(pg,'yoklama_bilek',2*kat)
    if eb:
        await sec(pg,'yoklama_evrak',8,-.5)
        await sec(pg,'yoklama_pul',6,0)
    else:
        bak('Muhtarın mor şeridi' in await pg.inner_text('#telIcerik'),
            'Muhtarın mektubu evrak yerine geçmedi.')
        await sec(pg,'yoklama_karbon',1)
        fark = await sec(pg,'yoklama_pul',3,-.5)
        bak(abs(fark-(1-3/60))<1e-6, 'İade Elif’e gitmedi.')
    k = await pg.evaluate('id=>G.idare.dosyalar[id]', bolge)
    bak(k['bitti'] and k['no'] and len(k['kalem'])==5, 'Yoklama tutanağı eksik.')
    bak(not await islem(pg,'yoklama_pul').count(), 'Pulu ikinci kez satıyor.')
    await kapat(pg)
    print('GEÇTİ · yoklama',bolge,k['kimlik'],k['evrak'],flush=True)


async def oyna_kupon(pg, kazan, eb=False):
    fiyat = 2 if eb else 1
    await uygula(pg,'kupon')
    # Kazanan ve kaybeden iki ayrı kolu aynı koşuda dene.
    damga = await pg.evaluate("""()=>{
      const a=ONERI_IDARE,n=G.gun+(G.ebediye?.gun||1)-1;
      return Math.floor((Math.imul(G.tohum^n,a.carpan)>>>0)/a.aralik*a.muhurler.length);
    }""")
    secim = damga if kazan else (damga+1)%4
    await sec(pg,'kupon_'+str(secim),2*fiyat,-fiyat)
    bilet = await pg.evaluate('G.idare.kuponlar.at(-1)')
    bak(bilet['damga']==damga and bilet['kasa']==fiyat and bilet['bedel']==fiyat
        and 'odendi' not in bilet, 'Bilet kaydı veya kasa payı yanlış.')
    bak(not await pg.locator('[data-islem^="kupon_"]').count(), 'Bir günde ikinci bilet.')
    await yenile(pg)
    await uygula(pg,'kupon')
    bak(not await pg.locator('[data-islem^="kupon_"]').count(), 'Yükleyince ikinci bilet açıldı.')
    await kapat(pg)


async def odeme(pg, tutar):
    sonuc = await pg.evaluate('G.idare.kuponlar.at(-1)')
    olcum = await pg.evaluate('odemelerim.at(-1)')
    bak(sonuc.get('odendi')==sonuc['gun']+1 and sonuc['odul']==tutar and
        abs(olcum['saat']-tutar)<1e-6, f'Sabah ödemesi yanlış · {sonuc} {olcum}')
    await uygula(pg,'haber')
    bak('Çıkan mühür' in await pg.inner_text('#telIcerik'), 'Haberlerde sonuç yok.')
    await yenile(pg)
    print('GEÇTİ · sabah ödemesi',tutar,'saat, iki yüklemede tek ücret ve tek sonuç',flush=True)


async def dene(pg):
    await TEL['basla'](pg)
    await pg.evaluate("""async()=>{
      await kapiIs('mektup',[(i,a)=>a('muhtar')?'muhtar':a('evet')?'evet':undefined],G.gun);
      bak(G.hikaye.muhtar[0]==='evet','Mektup açılmadı');
    }""")
    await pg.evaluate(GUNE,8)
    bak('yoklama_sira' not in await uygula(pg,'evakit'), 'Yoklama erken açıldı.')
    await kapat(pg)
    await pg.evaluate(GUNE,9)
    bak('kupon_0' not in await uygula(pg,'kupon'), 'Kupon erken açıldı.')
    await yoklama(pg)
    await pg.evaluate(GUNE,12)
    await oyna_kupon(pg,True)
    await pg.evaluate(GUNE,13)
    await odeme(pg,3)
    await pg.evaluate("async()=>{await Yol.kopruye('evet',true);ciz();}")
    await yoklama(pg,eb=True)
    await oyna_kupon(pg,False,eb=True)
    await pg.evaluate("async()=>{await Yol.ebediye('izin');ciz();}")
    await pg.evaluate("""()=>{
      const b=G.idare.kuponlar.at(-1);
      bak(b.odendi===b.gun+1 && b.odul===0 && odemelerim.find(i=>i.eb===2)?.saat===0,
        'Ebediye’de kaybeden biletten ikinci kez kesinti yapıldı.');
      const s=[];
      Mahalle.fis(s);
      const oku=ad=>s.find(i=>i[0]===ad)?.[1];
      bak(oku('Kupon neti')===fmt(0) && oku('Kasa payı')===fmt(3) &&
          oku('İkramiye')===fmt(3) && G.ist.har.Kupon===3,'Dekontta kupon hesabı yanlış');
      const metinler=['dagit','baskan','kac'].map(Idare.soz);
      bak(new Set(metinler).size===3 && metinler.every(Boolean),'Üç son ayrışmadı');
      bak($('kagit').innerText.includes('Kasa payı'),'Dekonta kupon hesabı basılmadı.');
    }""")


async def main():
    hatalar = []
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        try:
            pg = await br.new_page(viewport={'width':390,'height':844}, has_touch=True,
                                   is_mobile=True, device_scale_factor=3)
            pg.set_default_timeout(8000)
            pg.on('pageerror', lambda e: hatalar.append(str(e)))
            await pg.add_init_script(TEL['YOLLAR']['AY']['TOHUM'])
            await dene(pg)
            bak(not hatalar,str(hatalar[:3]))
        except Exception as hata:
            print('HATA',hata,hatalar[:3],flush=True)
            raise
        finally:
            await br.close()
    print('GEÇTİ · Yoklama ve Kupon, iki kıyı, yükleme, kasa ve üç son')


if __name__ == '__main__':
    asyncio.run(main())
