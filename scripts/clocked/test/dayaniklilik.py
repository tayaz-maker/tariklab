"""Gerçek zamanlı dayanıklılık sınaması. python3 test/dayaniklilik.py [saniye]

Tek sekmede iki gün çalışır, üçüncü sabah yeni hayat açar ve yineler.
Her sabah bakkal çıkışında duraklatıp kayıttan devam eder. P ile bir uygulama
açar ve sokağa döner. Çizim, ses, oyun hızı ve rastgele sayılar değişmez.
Ölçümler JSON satırlarıdır.
"""
import argparse
import asyncio
import json
import time
from pathlib import Path
from statistics import median

from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer

URL = (Path(__file__).resolve().parents[1] / 'oyun/index.html').as_uri()
SAYACLAR = ('JSHeapUsedSize', 'JSHeapTotalSize', 'Nodes', 'Documents', 'JSEventListeners')
UYGULAMALAR = ('mesaj','rehber','evakit','hesap','isler','gun','kupon','haber','atlas','conk','liste','kol')

# Ölçüm penceresi bir dakika. Örnekleyici yalnız kendi sayaçlarına yazar.
# Tuşlar ve düğmeler Python tarafında Playwright ile kullanılır.
GOZLEM = r"""() => {
  const kareler=[],maliyet=[];
  let once,adres,gezi=null; // İkinci gün işten sonra Rakkas'a gidilir, çay içilir, dönülür.
  // Bir rAF içinde sıfır, bir veya birkaç adım ve tek çizim olabilir.
  // GPU bekleme aralığını değil, JS'deki adım + çizim süresini tut.
  const asilAdim=adim,asilCiz=ciz;
  let toplam=0;
  adim=function(dt){
    const t=performance.now();
    asilAdim(dt);
    toplam+=performance.now()-t;
  };
  ciz=function(){
    const t=performance.now();
    asilCiz();
    maliyet.push(toplam+(performance.now()-t));
    toplam=0;
  };
  function izle(t){
    if(once!==undefined) kareler.push(t-once);
    once=t;
    requestAnimationFrame(izle);
  }
  requestAnimationFrame(izle);
  function olc(){
    const n=kareler.length;
    const ms=kareler.reduce((a,b)=>a+b,0);
    const js=maliyet.reduce((a,b)=>a+b,0);
    maliyet.sort((a,b)=>a-b);
    kareler.sort((a,b)=>a-b);
    const yuzde=p=>+(kareler[Math.ceil(n*p/100)-1]||0).toFixed(2);
    const sonuc={kare:n,fps:ms?+(1000*n/ms).toFixed(2):0,cizim:maliyet.length,
      js_ms:+(js/Math.max(maliyet.length,1)).toFixed(3),
      js_p95_ms:+(maliyet[Math.ceil(maliyet.length*.95)-1]||0).toFixed(3),
      p50_ms:yuzde(50),p95_ms:yuzde(95),p99_ms:yuzde(99),en_uzun_ms:yuzde(100),
      gec_50ms:kareler.filter(x=>x>50).length};
    kareler.length=0;
    maliyet.length=0;
    return sonuc;
  }
  function yuru(k){
    let dx=k.x-oy.x,dy=k.y-oy.y;
    if(oy.y>MAP.b1-2&&oy.y<MAP.t2+4){
      // Alt sokağın kapıları geçidin bitişinden yalnız iki piksel ötede.
      // Sokağa tamamen çıkmadan yaklaşma payı yüzünden durma.
      dx=0;
      dy+=Math.sign(dy)*8;
    }
    else if(sokakY(oy.y)!==sokakY(k.y)){
      const gecit=GECIT.map(([a,b])=>(a+b)/2);
      const yol=x=>Math.abs(x-oy.x)+Math.abs(x-k.x);
      dx=gecit.sort((a,b)=>yol(a)-yol(b))[0]-oy.x;
      if(Math.abs(dx)>7) dy=0;
    }
    const tut=[];
    if(Math.abs(dx)>7) tut.push(dx<0?'KeyA':'KeyD');
    if(Math.abs(dy)>7) tut.push(dy<0?'KeyW':'KeyS');
    if(Math.hypot(dx,dy)>32) tut.push('ShiftLeft');
    return {tut};
  }
  function sec(){
    const uygun=s=>!s.kapali&&(!s.h||s.h<G.t);
    const bul=id=>Panel.sc.find(s=>s.id===id&&uygun(s));
    let s;
    if(Panel.kim===KIM.nuri&&!G.yedi) s=bul('y')||bul('v');
    if(Panel.kim===KIM.amir) s=bul('kir')||bul('mesai')||bul('yevmiye')||bul('y');
    if(Panel.kim===KIM.elif) s=bul('u')||bul('yat')||bul('y');
    if(Panel.kim?.ad==='Dakkabüs şoförü') s=Panel.sc.find(s=>/^[do]/.test(s.id)&&uygun(s));
    if(Panel.kim?.ad==='Çay ocağı'&&!gezi.cay) {s=bul('cay');if(s) gezi.cay=true;}
    s=s||bul('x')||Panel.sc.find(uygun);
    if(!s) throw Error('Seçenek kalmadı '+Panel.metin);
    return {bas:'Digit'+(1+Panel.sc.indexOf(s)),secim:s.id||'devam'};
  }
  function karar(yuklendi){
    if($('kayitOnay').open) return {tik:'kayitDegistir'};
    if(mod==='son') return $('sonAlt').hidden?{}:{tik:'yeni'};
    if(mod==='baslik') return {tik:'basla'};
    if(!G||G.bitti||mod!=='oyun') return {};
    if(durak) return {tik:'surdur'};
    if(Panel.acik&&Panel.coz) return sec();
    if(!G.akar||!serbest()||iris.r<1||iris.h!==1) return {};
    if(G.is){
      const liste=G.is.elde;
      const uzak=a=>Math.hypot(oy.x-KAPI[a].x,oy.y-KAPI[a].y);
      if(!liste.includes(adres)) adres=liste.slice().sort((a,b)=>uzak(a)-uzak(b))[0];
      return yuru(KAPI[adres]||KAPI.depo);
    }
    adres=null;
    if(G.gun>=3) return {menu:'yeni'};
    if(G.yedi&&G.gun!==yuklendi) return {menu:'kayit'};
    if(gezi?.g!==G) gezi={g:G,cay:false};
    const git=G.semt||G.gun===2&&G.yedi&&G.calisti&&!gezi.cay&&G.dk<1200;
    const k=git?(!G.semt?Semt.durakAkrep:!gezi.cay?Semt.yer('rakkas','ocak'):Semt.yer('rakkas','durak')):
      !G.yedi?KAPI.bakkal:!G.calisti?KAPI.depo:KAPI.ev;
    if(gezi.cay&&!G.semt&&!gezi.say) {gezi.say=true;window.k6gezi=(window.k6gezi||0)+1;}
    if(yakin?.x===k.x&&yakin.y===k.y) return {bas:'KeyE'};
    return yuru(k);
  }
  function oku(gun){
    if(elle||SADE||Kurtar.durdu||document.hidden) throw Error('Canlı oyun döngüsü yok');
    return {...karar(gun),gun:G?.gun,paket:G?.ist.paket,gezi:window.k6gezi||0,semtte:G?.semt||null,
      is:G?.is?.vardiya||G?.is?.tur,dk:Math.floor(G?.dk||0)};
  }
  window.k6={oku,olc};
}"""


def yaz(**veri):
    print(json.dumps(veri,ensure_ascii=False),flush=True)


async def bellek(cdp):
    veri=await cdp.send('Performance.getMetrics')
    return {s['name']:int(s['value']) for s in veri['metrics'] if s['name'] in SAYACLAR}


async def olcum(pg,cdp,baslangic,durum,say):
    sure=round(time.monotonic()-baslangic,2)
    ham=await bellek(cdp)
    kare=await pg.evaluate('k6.olc()')
    await cdp.send('HeapProfiler.collectGarbage')
    canli=await bellek(cdp)
    yaz(sn=sure,ham=ham,temizlik_sonrasi=canli,**kare,**say,
        gun=durum.get('gun'),dk=durum.get('dk'),is_turu=durum.get('is'))
    return dict(sn=sure,**kare,**canli)


def egilim(ornekler):
    # Tek GC'nin anlık farkını sızıntı sanmamak için ilk beş dakika ısınma.
    # Sonraki on dakikanın ortancası ile son on dakikayı karşılaştır.
    if len(ornekler)<25:
        yaz(egilim='Kısa koşuda bellek eğilimi ölçülmedi.')
        return
    ilk=ornekler[5:15]
    son=ornekler[-10:]
    for alan in (*SAYACLAR,'fps','p95_ms','js_ms','js_p95_ms'):
        a=median(r[alan] for r in ilk)
        b=median(r[alan] for r in son)
        # Tam farkı da göster. Tek başına pozitif fark sızıntı kanıtı değildir.
        artis={'medyan_artmadi':b<=a} if alan in SAYACLAR else {}
        yaz(egilim=alan,ilk_ortanca=a,son_ortanca=b,fark=round(b-a,3),
            yuzde=round((b/a-1)*100,2) if a else None,**artis)


async def telefon(pg,say):
    # Yükleme perdesi açıkken P kasıtlı olarak işlemiyor.
    await pg.wait_for_function("serbest() && !durak && iris.h===1 && iris.r>=.99 && G.akar")
    uygulama=UYGULAMALAR[say['telefon']%len(UYGULAMALAR)]
    await pg.keyboard.press('KeyP')
    await pg.locator('#defterPencere[open][data-sayfa="ana"]').wait_for()
    bas=await pg.evaluate('[G.dk,G.t,G.yasanan]')
    await pg.locator(f'#telMenu [data-uygulama="{uygulama}"]').click()
    await pg.locator(f'#defterPencere[open][data-sayfa="{uygulama}"]').wait_for()
    await pg.locator('#telGeri').click()
    await pg.locator('#defterPencere[open][data-sayfa="ana"]').wait_for()
    if bas!=await pg.evaluate('[G.dk,G.t,G.yasanan]'):
        raise AssertionError(('Uygulama okunurken saat aktı',uygulama))
    await pg.locator('#defterKapat').click()
    if not await pg.evaluate('!durak && !Dakka.acik && serbest()'):
        raise AssertionError(('Dakkafon kapanmadı',uygulama))
    say['telefon']+=1


async def oyna(pg,cdp,sure):
    hatalar=[]
    pg.on('pageerror',lambda e:hatalar.append(str(e)))
    pg.on('crash',lambda p:hatalar.append('Sekme çöktü'))
    await pg.goto(URL)
    await pg.locator('#basla').wait_for()
    await pg.locator('#isim').fill('Gececi')
    await cdp.send('Performance.enable')
    await pg.evaluate(GOZLEM)
    yaz(sure_sn=sure,baslangic=await bellek(cdp),tarayici=pg.context.browser.version,
        ekran=pg.viewport_size)
    say=dict(hayat=0,yukleme=0,secim=0,mesai=0,paket=0,uyku=0,telefon=0,semt=0)
    ornekler=[]
    basili=set()
    gun=paket=0
    baslangic=ilerleme=time.monotonic()
    son_imza=None
    sinir=baslangic+sure
    siradaki=min(sinir,baslangic+60)
    while True:
        if hatalar:
            raise AssertionError(hatalar)
        d=await pg.evaluate('gun=>k6.oku(gun)',gun)
        if d.get('paket') is not None:
            say['paket']+=max(0,d['paket']-paket)
            paket=d['paket']
        say['semt']=d.get('gezi',0)
        simdi=time.monotonic()
        if simdi>=siradaki:
            ornekler.append(await olcum(pg,cdp,baslangic,d,say))
            if siradaki==sinir:
                break
            siradaki=min(sinir,siradaki+60)
        imza=(say['hayat'],say['yukleme'],d.get('gun'),d.get('is'),paket,d.get('semtte'))
        if imza!=son_imza:
            ilerleme=simdi
            son_imza=imza
        if simdi-ilerleme>150:
            raise AssertionError(('150 saniyedir ilerleme yok',d))
        tut=set(d.get('tut',[]))
        for tus in sorted(basili-tut):
            await pg.keyboard.up(tus)
        for tus in sorted(tut-basili):
            await pg.keyboard.down(tus)
        basili=tut
        if 'bas' in d:
            await pg.keyboard.press(d['bas'])
            if 'secim' in d:
                say['secim']+=1
                if d['secim']=='mesai':
                    say['mesai']+=1
                if d['secim']=='u':
                    say['uyku']+=1
        elif 'menu' in d:
            await pg.keyboard.press('Escape')
            await pg.locator('#birak').click()
            if d['menu']=='kayit':
                gun=d['gun']
                await pg.locator('#devam').click()
                if not await pg.evaluate('gun=>G.gun===gun&&G.yedi',gun):
                    raise AssertionError('Yemek veya gün kayıttan dönmedi')
                say['yukleme']+=1
                await telefon(pg,say)
        elif 'tik' in d:
            await pg.locator('#'+d['tik']).click()
            if d['tik'] in ('basla','kayitDegistir','yeni') and await pg.evaluate("mod==='oyun'"):
                gun=paket=0
                say['hayat']+=1
        await asyncio.sleep(.05)
    for tus in basili:
        await pg.keyboard.up(tus)
    egilim(ornekler)
    if hatalar or not sum(r['cizim'] for r in ornekler):
        raise AssertionError(hatalar or 'Hiç kare çizilmedi')
    if sure>=600 and (say['hayat']<2 or not all(say.values())):
        raise AssertionError(('Oynanış döngüsü tamamlanmadı',say))
    yaz(sonuc='Tamamlandı',ornek=len(ornekler),sn=ornekler[-1]['sn'],**say)


async def ana():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('saniye',type=int,nargs='?',default=7200)
    sure=parser.parse_args().saniye
    if sure<1:
        parser.error('Süre en az bir saniye olmalı')
    async with async_playwright() as pw:
        br=await pw.chromium.launch(timeout=30000)
        try:
            pg=await br.new_page(viewport={'width':960,'height':540})
            await oyna(pg,await pg.context.new_cdp_session(pg),sure)
        finally:
            await br.close()


if __name__=='__main__':
    asyncio.run(ana())
