"""Kayıt güvenliği ve eski kayıtlar. Kullanım: python3 test/kayit.py
İsteğe bağlı --ekran DİZİN ile yeni ekranları beş boyda kaydeder.
Yalnızca Chromium'un test için açtığı geçici profilin deposuna yazar.
"""
import argparse
import asyncio
from pathlib import Path

from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer


KOK = Path(__file__).resolve().parent.parent
URL = (KOK / 'oyun/index.html').as_uri()
TOHUM = (KOK / 'test/denge.py').read_text().split('TOHUM = """')[1].split('"""')[0]
BOYLAR = [(320,568), (390,844), (844,390), (720,800), (1280,800)]
TASMALAR = []

KUR = """() => {
  elle=true;
  Ses.basla=()=>{};
  __tohum(52);
  window.dogrula=(ok,ne)=>{if(!ok) throw Error(ne);};
  window.ham=()=>localStorage.getItem(KEY);
  window.okunan=()=>JSON.parse(ham());
  window.adetGizli=0;
  document.addEventListener('visibilitychange',()=>{if(document.hidden) adetGizli++;});
  window.ilerle=async sn=>{
    for(let i=0;i<Math.ceil(60*sn);++i) {
      adim(1/60);
      await null; await null; await null;
    }
    ciz();
  };
  window.sec=async id=>{
    for(let n=0;n<150&&!Panel.coz;n++) await ilerle(.02);
    dogrula(Panel.coz,'Seçim paneli açılmadı '+id);
    Panel.n=1e6; Panel.ciz();
    const s=id ? Panel.sc.find(s=>s.id===id) : Panel.sc[Panel.i];
    dogrula(s&&!s.kapali,'Beklenen düğme yok '+id);
    s.b.click();
    await ilerle(.05);
  };
  dogrula(!SADE&&KEY==='clocked-kayit-1','Kayıt anahtarı veya oyun kipi');
  ciz();
}"""

# v3'te sürüm alanı yok. Eski sabah kaydında eksik ve iç içe alanları da dene.
ORNEK = """tur=>{
  const k={ad:'Işıl Güneş',gun:9,t:43.25,dk:414,yasanan:8*1440+54,
    ist:{paket:11},tohum:192,elifSaat:31,
    ajanda:{gun:9,buyuk:'kesinti',kucuk:'kedi',vardiya:'acele'}};
  if(tur==='v4') {
    Object.assign(k,{surum:4,borclar:[{m:40,gun:11,ana:24}],hikaye:{nuri:['evet']},
      konum:{x:78,y:134},kiraKacan:1,kiraBorc:29.5});
    k.ajanda.bitti={kedi:'mama'};
  }
  if(tur==='hafta') Object.assign(k,{gun:7,bitti:true,dokum:true});
  if(tur==='bilet') {
    Object.assign(k,{gun:29,bitti:true,bilet:true,ebediye:{gun:7,yol:'izin'}});
    return localStorage.setItem(KEY+'-kule',JSON.stringify(k));
  }
  localStorage.setItem(KEY,tur==='bozuk'?'{':JSON.stringify(k));
}"""

# Yenileme öncesi ve sonrasında aynı sayılar ve aynı iş listesi beklenir.
DURUM = """() => {
  const {x,y,nefes}=oy;
  return JSON.parse(JSON.stringify({x,y,nefes,gun:G.gun,t:G.t,dk:G.dk,yasanan:G.yasanan,
    hiz:G.hiz,is:G.is,ist:G.ist,borclar:G.borclar,itibar:G.itibar,baba:G.baba,
    ajanda:G.ajanda,tohum:G.tohum,elifSaat:G.elifSaat,elifPlan:G.elifPlan,calisti:G.calisti}));
}"""


def kontrol(ok, ne):
    if not ok:
        raise AssertionError(ne)


async def kare(pg, dizin, ad, secici):
    if not dizin:
        return
    for w,h in BOYLAR:
        await pg.set_viewport_size({'width':w,'height':h})
        await pg.evaluate("""async ()=> {
          document.body.classList.toggle('dokunmatik',innerWidth<900);
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          await document.fonts.ready; boyutla(); ciz();
          for(const a of document.getAnimations()) if(a.effect.getComputedTiming().iterations!==Infinity) a.finish();
        }""")
        await pg.screenshot(path=dizin/f'{w}x{h}-{ad}.png',animations='disabled')
        sorun=await pg.evaluate("""s=>{
          const kutu=document.querySelector(s);
          const hatalar=[];
          for(const e of [kutu,...kutu.querySelectorAll('button,p')]) {
            const r=e.getBoundingClientRect();
            if(!r.width||!r.height) continue;
            if(e.matches('button')&&!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
              hatalar.push([e.id||e.textContent,'Başka öğenin altında kaldı']);
            if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1||
              e.scrollWidth>e.clientWidth+1)
                hatalar.push([e.id||e.tagName,r.left,r.top,r.right,r.bottom,e.scrollWidth,e.clientWidth]);
          }
          return hatalar;
        }""",secici)
        if sorun:
            TASMALAR.append(f'{ad} {w}×{h} {sorun}')
            print('Taşma',TASMALAR[-1],flush=True)


async def ac(pg, yenile=False):
    if yenile:
        await pg.reload()
    else:
        await pg.goto(URL)
    await pg.wait_for_function("typeof oyunuAc==='function' && IMG.kapak.hazir")
    await pg.evaluate(KUR)


async def yenile(pg):
    once=await pg.evaluate(DURUM)
    await ac(pg,True)
    await pg.locator('#devam').click()
    sonra=await pg.evaluate(DURUM)
    fark=[a for a in once if once[a]!=sonra.get(a)]
    kontrol(not fark,'Yeniden yüklemede değişen alanlar '+', '.join(fark))
    await pg.evaluate("()=>{ciz();dogrula(G.akar&&!durak&&!G.bitti,'Yüklenen saat durdu')}")


async def gizle(pg):
    # Başsız Chromium odağı korur. Yalnız gizlenme olayını taklit et.
    # Yenileme ve ikinci sekme aşağıda gerçek sayfalarla denenir.
    adet=await pg.evaluate('adetGizli')
    await pg.evaluate("""()=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    durum=await pg.evaluate('[adetGizli,document.hidden,durak]')
    kontrol(durum[0]>adet and not durum[1] and durum[2],'Sekme gizlemesi '+str(durum))
    await pg.locator('#surdur').click()


async def onay(pg, dizin, tur):
    baslik=tur=='baslik'
    dugme='#basla' if baslik else '#yeni'
    if baslik:
        await pg.fill('#isim','Aysel')
    else:
        await pg.click('#devam')
        await pg.evaluate('ilerle(16)')
    eski=await pg.evaluate('ham()')
    await pg.click(dugme)
    await pg.locator('#kayitOnay').wait_for(state='visible')
    soru=await pg.inner_text('#kayitAciklama')
    gun='9' if baslik else '7'
    kontrol('Işıl Güneş' in soru and gun in soru and 'gün' in soru,'Kayıt sahibi ve günü eksik '+soru)
    kontrol(await pg.evaluate("document.activeElement===$('kayitVazgec')"),'Varsayılan düğme Vazgeç değil')
    await kare(pg,dizin,'onay-'+tur,'#kayitOnay')
    await pg.keyboard.press('Enter')
    await pg.locator('#kayitOnay').wait_for(state='hidden')
    kontrol(await pg.is_visible(dugme) and eski==await pg.evaluate('ham()'),'Vazgeçince kayıt veya ekran değişti')
    await pg.click(dugme)
    await pg.click('#kayitDegistir')
    await pg.evaluate("""async baslik=>{
      for(let i=0;i<3;i++) await sec();
      await ilerle(1.2);
      const k=okunan();
      dogrula(serbest()&&k?.gun===1&&k.ad===G.ad&&k.surum===5&&!k.dokum,'Yeni hayat kaydedilmedi');
      if(baslik) dogrula(k.ad==='Aysel','Yeni isim okunmadı');
    }""",baslik)
    print('GEÇTİ',dugme,'· kayıt sahibinin adı ve gün, Vazgeç, yeni hayat')


async def vardiya(pg, dizin):
    await pg.click('#devam')
    await pg.evaluate("""async ()=>{
      dogrula(G.gun===9&&G.t===43.25&&G.ad==='Işıl Güneş'&&G.ist.paket===11,'Eski sayılar değişti');
      dogrula(Array.isArray(G.borclar)&&!G.borclar.length&&G.ist.kaz===0&&G.ist.har&&
        G.ajanda.bitti&&G.tanisma,'Eksik v3 alanları doldurulmadı');
      const eski=ham();
      tus.d=true; await ilerle(.45); tus.d=false; await ilerle(4);
      dogrula(ham()===eski,'Saat dolmadan yazıldı');
      await ilerle(2);
      const k=okunan();
      dogrula(k.surum===5&&k.gun===9&&k.dk>=420&&k.dk<420.1&&
        k.konum.x===oy.x&&k.konum.y===oy.y,'Saat başı yanlış konum veya zaman');
    }""")
    once=await pg.evaluate('ham()')
    await pg.evaluate("""async ()=>{
      void isYap(olayBul('kedi').akis);
      await sec('mama');
      await ilerle(61);
      dogrula(Panel.acik&&G.ajanda.bitti.kedi==='mama','Olay sonuç paneli yok');
    }""")
    await gizle(pg)
    kontrol(once==await pg.evaluate('ham()'),'Paneldeyken kayıt değişti')
    await pg.evaluate("""async ()=>{
      await sec();
      void isYap(olayBul('kesinti').akis);
      await sec('yak'); await sec();
      await ilerle(1);
      tus.r=true; await ilerle(.75); tus.r=false;
    }""")
    await gizle(pg)
    await pg.evaluate("""()=>{
      const k=okunan();
      dogrula(k.t===G.t&&k.dk===G.dk&&k.konum.x===oy.x&&k.konum.y===oy.y&&
        k.ajanda.bitti.kedi==='mama'&&k.ajanda.bitti.kesinti==='yak','Gizlenirken güncel olaylar ve konum yazılmadı');
    }""")
    await yenile(pg)
    print('GEÇTİ v3 · saat başı, panelde koruma, gizlenme, konum ve iki olay')
    beklenen=await pg.evaluate("""async ()=>{
      dogrula(!acikOlay('kesinti')&&!olayHedef(),'Bitmiş olay yeniden açıldı');
      const pf=Math.min(DENGE.PERF_MAX,DENGE.PERF_MIN+EK.SHIFT_PAKET*EK.PERF_PAKET);
      const kaz=G.ist.kaz+(DENGE.WAGE_BASE+DENGE.WAGE_BONUS*pf)*isCarpan();
      const paket=G.ist.paket+EK.SHIFT_PAKET;
      dogrula(G.dk<540,'İş geç başladı');
      void isYap(depo); await sec('mesai');
      Object.assign(oy,KAPI[G.is.elde[1]]);
      await ilerle(8);
      dogrula(G.is.bitti===1&&G.is.elde.length===2&&G.is.acil&&G.dk>540,'Ara teslimat olmadı');
      return {kaz,paket};
    }""")
    await gizle(pg)
    await pg.evaluate("""()=>{
      const k=okunan();
      dogrula(k.is?.bitti===1&&k.is.son===G.is.son&&k.is.sayac===G.is.sayac&&
        k.is.vardiya==='acele'&&k.ist.paket===G.ist.paket,'Tur ortası kayıt eksik');
    }""")
    await yenile(pg)
    await pg.evaluate("""async ({kaz,paket})=>{
      dogrula(typeof G.is.coz==='function','Kurye işi geri bağlanmadı');
      for(let i=0;i<2*EK.SHIFT_PAKET&&G.is;i++){
        Object.assign(oy,KAPI[G.is.elde[0]||'depo']);
        await ilerle(1/60);
      }
      dogrula(!G.is&&Panel.acik&&G.ist.paket===paket&&Math.abs(G.ist.kaz-kaz)<1e-8,
        'Tur bitmedi veya ücret yanlış');
      const k=okunan();
      dogrula(!k.is&&k.ist.kaz===G.ist.kaz&&k.calisti,'Bordro kayda geçmedi');
    }""",beklenen)
    # Ücreti gösteren satır açıkken yenile. Bitmiş işi tekrar ödememeli.
    await yenile(pg)
    await pg.evaluate("""async ({kaz,paket})=>{
      await ilerle(1);
      dogrula(!G.is&&serbest()&&G.calisti&&G.ist.paket===paket&&Math.abs(G.ist.kaz-kaz)<1e-8,
        'İkinci ödeme yapıldı');
      duraklat(true);
    }""",beklenen)
    await kare(pg,dizin,'durak','#durak')
    print('GEÇTİ mesai · paketler, süre, acele sayacı ve tek ödeme')


async def aktar(pg, dizin):
    # v4'te telefon, Atlas ve mahalle sayaçları yoktu. Açılışta ham
    # kaydı yazmadan dönüştür, sonraki normal kayıtta v5'e geçir.
    await pg.evaluate("""()=>{
      const ham4=ham(), k=kayitOku();
      dogrula(okunan().surum===4 && k.surum===5 && ham()===ham4,'v4 okunurken ham veri değişti');
      dogrula(k.gun===9 && k.dk===414 && k.t===43.25 && k.elifSaat===31 &&
        k.borclar[0].m===40 && k.borclar[0].gun===11 && k.hikaye.nuri[0]==='evet' &&
        k.ajanda.bitti.kedi==='mama','v4 borcu, saati veya kararı değişti');
      dogrula(k.uyari===null && k.yol===null && k.atlas && k.edebiyat &&
        k.telefon && k.mesajlar.posta && k.mesajlar.aramalar && k.baglar.haber &&
        k.baglar.suskun.length===0 && k.daire.hatir===0 && k.daire.sira===0 &&
        k.idare.dosyalar && !k.idare.kuponlar.length && k.gunDefteri && k.dil.soz &&
        k.takvim.prim===0 && !k.takvim.fallar.length && !k.geceDefteri.satir.length &&
        !k.arkaDefter.iyilik.length && !k.conk.bulunan.length,'Eksik v4 alanları');
    }""")
    await pg.click('#devam')
    await pg.evaluate("""async ()=>{
      await ilerle(1);
      dogrula(serbest() && G.edebiyat.gurkan?.omur>0 && !acikOlay('kedi'),'v4 devamı');
      for(const id of ['atlas','mesaj','rehber','evakit','edebiyat','gun','conk']) {
        Dakka.ac(id);
        dogrula(Dakka.acik && Dakka.sayfa===id && $('telIcerik').childElementCount,'Açılamayan ekran '+id);
        Dakka.kapat();
      }
      kaydet();
      dogrula(okunan()?.surum===5 && okunan().borclar[0].m===40,'Yeni sürüme yazılmadı');
    }""")
    await yenile(pg)
    await pg.evaluate("""()=>{
      const k=okunan();
      Object.assign(k,{surum:4,gun:29,ebediye:{gun:7,yol:'izin'},
        kule:{kat:1,belgeler:['makbuz']}});
      delete k.ajanda;
      localStorage.setItem(KEY,JSON.stringify(k));
      const a=kayitOku();
      dogrula(a.surum===5 && a.kule.kat===1 && a.kule.belgeler[0]==='makbuz' &&
        a.ebediye.yol==='izin' && a.ebediye.kasa===0,'v4 Kule arşivi');
      delete k.kule;delete k.ebediye;
      Object.assign(k,{surum:5,yol:'bakkal',uyari:{seviye:2,gun:k.gun,an:k.yasanan,t:.5},
        t:.5,gost:.5,daire:{hatir:1,senet:{m:13,gun:30}}});
      localStorage.setItem(KEY,JSON.stringify(k));
      const b=kayitOku();
      dogrula(b.yol==='bakkal' && b.uyari.seviye===2 && b.daire.hatir===1 &&
        b.daire.senet.m===13 && b.daire.odedi===0,'v5 iç içe alanlar');
    }""")
    print('GEÇTİ v4 → v5 · eski borçlar, ajanda, yedi uygulama, Kule, yol ve uyarı')


async def bozuk(pg, dizin):
    await pg.locator('#kayitUyari').wait_for(state='visible')
    kontrol(not await pg.is_visible('#devam') and await pg.evaluate("ham()==='{'"),'Bozuk kayıt silindi veya yüklenebilir')
    kontrol('kayıt' in (await pg.inner_text('#kayitUyari')).lower(),'Uyarıda kayıt açıklaması yok')
    await kare(pg,dizin,'bozuk','#kayitUyari')
    n=await pg.evaluate("""()=>{
      const yanlis=[
        {surum:6},{surum:'4'},{yol:'olmayan kapı'},{yol:[]},{atlas:{ev:7}},
        {edebiyat:{gurkan:{omur:15,an:0,ani:'x'}}},{edebiyat:{yabanci:{omur:15,an:0}}},
        {uyari:{seviye:3,gun:1,an:0,t:1}},{uyari:'kırmızı'},
        {kule:{kat:1,belgeler:['zil','zil']},ebediye:{gun:7,yol:'izin'}},
        {daire:{hatir:'yok'}},{daire:{senet:{gun:14,m:'13'}}},
        {randevu:[]},{mesajlar:{posta:[]}},{baglar:{haber:{a:{sira:[]}}}},
        {telefon:false},{dil:{is:{nuri:[null]}}},{idare:{kuponlar:[null]}},
        {takvim:{fallar:[{}]}},{gunDefteri:{akrep:{zarflar:'boş'}}},
        {geceDefteri:{satir:[null]}},{arkaDefter:{iyilik:{}}},{conk:{secili:3}},
        {sokak:[null]},{konum:{x:10,y:'y'}},{ajanda:{bitti:[]}},
        {is:{tur:'mesai',son:10,elde:['bozuk'],kalan:[]}},
        {ist:{har:{yemek:'iki'}}},{borclar:[{gun:2,m:'40'}]}
      ];
      for(const ek of yanlis) {
        const kayit=JSON.stringify({...yeniOyun('Hale'),surum:5,...ek});
        localStorage.setItem(KEY,kayit);
        baslikAc();
        dogrula(!kayitOku() && !$('kayitUyari').hidden && $('devam').hidden &&
          ham()===kayit,'Bozuk kayıt reddedilmedi veya silindi '+JSON.stringify(ek));
      }
      return yanlis.length;
    }""")
    print('GEÇTİ bozuk kayıt · ham JSON ve',n,'yapısal hata, uyarı ve veriyi koruma')


async def bilet(pg, dizin):
    kontrol(not await pg.is_visible('#devam') and await pg.is_visible('#kuleDon'),'Kule bileti başlıkta yok')
    await kare(pg,dizin,'bilet','#kuleDon')
    await pg.click('#kuleDon')
    await pg.evaluate('ilerle(16)')
    await pg.click('#kuleye')
    await pg.evaluate("""async ()=>{
      await ilerle(1.2);
      dogrula(Panel.acik&&G.kule?.kat===0&&okunan()?.kule?.kat===0&&
        !localStorage.getItem(KEY+'-kule'),'Kule geçişi veya biletin kapanışı eksik');
    }""")
    print('GEÇTİ geçiş kaydı · Ebediye dekontu ve Kule kapısı')


async def sekme(pg, dizin):
    await pg.click('#devam')
    await pg.evaluate('ilerle(1)')
    eski=await pg.evaluate('ham()')
    ikinci=await pg.context.new_page()
    await ac(ikinci)
    await ikinci.locator('#sekmeUyari').wait_for(state='visible')
    await kare(ikinci,dizin,'sekme','#sekmeUyari')
    await ikinci.evaluate("""()=>{
      dogrula(!Sekme.izin(),'İkinci sekme yazabiliyor');
      G=yeniOyun('Diğer sekme');
      kaydet();
      dogrula(okunan()?.ad==='Işıl Güneş','Kayıt ezildi');
      kayitSil();
    }""")
    kontrol(eski==await pg.evaluate('ham()'),'Diğer sekme kaydı değiştirdi')
    print('GEÇTİ iki sekme · uyarı, yazma ve silme koruması')


async def dene(br, dizin, tur, islem):
    ctx=await br.new_context(viewport={'width':1280,'height':800})
    ctx.set_default_timeout(7000)
    hatalar=[]
    ctx.on('page',lambda pg:pg.on('pageerror',lambda e:hatalar.append(str(e))))
    try:
        await ctx.add_init_script(TOHUM)
        pg=await ctx.new_page()
        await ac(pg)
        await pg.evaluate(ORNEK,tur)
        await ac(pg,True)
        if islem is onay:
            await onay(pg,dizin,tur)
        else:
            await islem(pg,dizin)
    finally:
        await ctx.close()
    kontrol(not hatalar,'Tarayıcı hatası '+str(hatalar))


async def ana():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--ekran',type=Path)
    dizin=p.parse_args().ekran
    if dizin:
        dizin.mkdir(exist_ok=True,parents=True)
    async with async_playwright() as pw:
        br=await pw.chromium.launch()
        try:
            for tur,islem in [('v3',vardiya),('v4',aktar),('baslik',onay),('hafta',onay),('bozuk',bozuk),
                              ('sekme',sekme),('bilet',bilet)]:
                await dene(br,dizin,tur,islem)
        finally:
            await br.close()
    kontrol(not TASMALAR,'Taşmalar '+str(TASMALAR))
    print('GEÇTİ kayıt · 0 tarayıcı hatası')


if __name__=='__main__':
    asyncio.run(ana())
