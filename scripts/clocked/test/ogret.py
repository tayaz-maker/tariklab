"""İlk gün, Defter ve ölüm dekontu. Kullanım: python3 test/ogret.py
--ekran DİZİN eklenirse beş pencere boyunda görüntü alır.
Oyun durumuna yazmaz. Denge robotunun 1/60 adımı, kapıları ve panelleriyle oynar.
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

KUR = """()=>{
  elle=true;
  Ses.basla=()=>{};
  __tohum(1);
  HATA=.3;
  window.strateji={duel:12,ek:'hep',kredi:'acil'};
  POL={duel:.9,cb:[.7,.3],temel:[(ids,a)=>a('kir')?'kir':undefined,...temel(strateji)]};
  POL.sira=POL.temel;
  window.dogrula=(ok,s)=>{
    if(!ok) throw Error(s+' | '+G?.gun+'. gün, ders '+G?.ders+' | '+$('hedef').textContent);
  };
  window.yaziKaydi=[];
  const izle=new MutationObserver(kayitlar=>{
    for(const k of kayitlar) for(const n of k.addedNodes)
      if(k.target===$('bildirim')||n.matches?.('p.ilkKural')) yaziKaydi.push(n.textContent);
  });
  for(const id of ['bildirim','pSec']) izle.observe($(id),{childList:true});
  window.kapi=async (yer,id)=>{
    let secildi=false;
    await kapiIs(yer,[(ids,a)=>!secildi&&a(id)?(secildi=true,id):undefined],G.gun);
    await ad(36); ciz();
    dogrula(secildi,yer+' kapısında seçim yok '+id+' '+JSON.stringify(
      [saatYaz(G.dk),G.neden,oy.x,oy.y,KAPI[yer],yakin?.ad,Panel.metin,Panel.sc.map(a=>a.id)]));
  };
  window.olcu=()=>[G.gun,G.dk,G.t,G.yasanan,G.elifSaat,T].join('/');
}"""


async def ac(br, hatalar):
    pg=await br.new_page(viewport={'width':1280,'height':800})
    pg.on('pageerror',lambda e:hatalar.append(str(e)))
    pg.set_default_timeout(9000)
    await pg.add_init_script(TOHUM)
    await pg.goto(URL)
    await pg.wait_for_function("typeof oyunuAc==='function' && IMG.kapak.hazir")
    await pg.add_script_tag(path=str(KOK/'test/denge_bot.js'))
    await pg.evaluate(KUR)
    await pg.click('#basla')
    await pg.evaluate("""async ()=>{
      await ad(3); await cevap(); await ad(36); ciz();
      dogrula(serbest()&&G.akar&&G.ders===0&&!SADE,'Rehber başlamadı');
    }""")
    return pg


async def kare(pg,dizin,ad,seciciler,hatalar):
    if not dizin:
        return
    for w,h in BOYLAR:
        await pg.set_viewport_size({'width':w,'height':h})
        sonuc=await pg.evaluate("""async seciciler=>{
          document.body.classList.toggle('dokunmatik',innerWidth<900);
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          await document.fonts.ready; boyutla(); kamera(1); ciz();
          if($('defterPencere').open)
            document.querySelector('#defterPencere [aria-current="location"]').click();
          for(const a of document.getAnimations()) if(a.effect.getComputedTiming().iterations!==Infinity) a.finish();
          const sorun=[],alan=[];
          for(const id of seciciler.split(' ')) {
            const e=$(id), r=e.getBoundingClientRect();
            if(!r.width||!r.height||r.left< -1||r.top< -1||r.right>innerWidth+1||
               r.bottom>innerHeight+1||e.scrollWidth>e.clientWidth+1) sorun.push(id);
            for(const [ad,a] of alan)
              if(Math.min(r.right,a.right)-Math.max(r.left,a.left)>1 &&
                 Math.min(r.bottom,a.bottom)-Math.max(r.top,a.top)>1) sorun.push(ad+' / '+id);
            alan.push([id,r]);
          }
          return sorun;
        }""",seciciler)
        if sonuc:
            hatalar.append(f'{ad} {w}×{h} taşma veya çakışma {sonuc}')
        await pg.screenshot(path=dizin/f'{w}x{h}-{ad}.png',animations='disabled')


async def ders(pg,dizin,n,hatalar):
    await pg.evaluate("""n=>{
      ciz();
      const h=hedef(), k=['bakkal','bakkal','depo','ev','ev'][n],
        soz=['yürü','erzak','vardiya','oku','eve'][n];
      dogrula(G.ders===n&&h.yer===KAPI[k]&&$('hedef').textContent===h.s&&
        h.s.toLocaleLowerCase('tr').includes(soz),'Hedef veya ok yanlış '+n);
      dogrula(!$('biliyorum').hidden&&$('saatOku').hidden===(n!==3),'Ders düğmesi yanlış');
      if(n===3) dogrula($('saatOku').textContent.includes(fmt(G.t)),'Kalan ömür yanlış');
    }""",n)
    alan='hedef biliyorum durB'+(' saatOku' if n==3 else '')
    await kare(pg,dizin,f'ders{n}',alan,hatalar)


async def defter(pg,dizin,hatalar,gun):
    await pg.click('#durB')
    once=await pg.evaluate('olcu()')
    await pg.click('#defterAc')
    await pg.locator('#defterPencere').wait_for(state='visible')
    await pg.evaluate("""gun=>{
      dogrula(durak&&$('defterPencere').open,'Defter açılmadı');
      const s=$('defterPencere').textContent;
      for(const kelime of [fmt(G.baba),fmt(sabahCizgisi()),...G.tanidik,
                            ...Object.values(G.ogrenilen),...Object.values(G.izler)])
        dogrula(s.includes(kelime),'Defterde eksik bilgi '+kelime);
      if(gun===1){
        const b=G.borclar[0];
        dogrula(s.includes(fmt(b.m))&&s.includes(b.gun+'. gün'),'Kredinin vadesi veya miktarı yok');
      } else dogrula(G.izler[9]&&G.elifSaat>0,'İlk tanık yok');
      for(let i=0;i<360;i++) adim(1/60);
    }""",gun)
    for bolum in ['defterHesap','defterKisiler','defterKurallar','defterIzler']:
        await pg.click(f'button[aria-controls="{bolum}"]')
        await pg.evaluate("""id=>{
          const r=$(id).getBoundingClientRect(),p=$('defterSayfa').getBoundingClientRect();
          dogrula(r.top>=p.top-1&&r.top<p.bottom,'Bölüme ulaşılamıyor '+id);
        }""",bolum)
        await kare(pg,dizin,bolum+str(gun),'defterPencere',hatalar)
    await pg.keyboard.press('Escape')
    await pg.locator('#defterPencere').wait_for(state='hidden')
    await pg.evaluate("""once=>{
      for(let i=0;i<120;i++) adim(1/60);
      dogrula(olcu()===once&&durak&&!$('durak').hidden,'Defterde veya Esc ile zaman akıyor');
    }""",once)
    await pg.click('#surdur')
    await pg.evaluate("""async once=>{
      await ad(18);ciz();
      dogrula(!durak&&olcu()!==once&&G.akar,'Sürdür saati açmadı');
    }""",once)
    print(f'GEÇTİ Defter · {gun}. gün · hesap, kurallar, kişiler ve duran saat',flush=True)


async def ilk_gun(pg,dizin,hatalar):
    await ders(pg,dizin,0,hatalar)
    await pg.keyboard.down('ArrowRight')
    await pg.evaluate('ad(24)')
    await pg.keyboard.up('ArrowRight')
    await ders(pg,dizin,1,hatalar)
    await pg.evaluate("kapi('bakkal','y')")
    await ders(pg,dizin,2,hatalar)
    await pg.evaluate("kapi('depo','mesai')")
    await pg.evaluate("dogrula(G.yedi&&G.calisti&&G.ist.paket>0&&!G.is,'Erzak veya teslimat eksik')")
    await ders(pg,dizin,3,hatalar)
    await pg.click('#saatOku')
    await ders(pg,dizin,4,hatalar)
    await pg.evaluate("""async ()=>{
      // Süresi dolan mesai bir ara sokakta bitebilir. Önce düz yukarı çık.
      if(oy.y>206&&oy.y<304){
        tus.u=true;
        for(let i=0;i<150&&oy.y>194;i++) await ad();
        dur();
      }
      await kapi('ev','x');
      dogrula(G.ders===5&&$('biliyorum').hidden&&$('saatOku').hidden,'Rehber bitmedi');
      await git(KAPI.saatci.x,KAPI.saatci.y); await ad(4); bas('e'); await ad(82);
      Panel.n=1e6; ciz();
      dogrula(Panel.kim===KIM.kadir&&$('pSec').querySelectorAll('.ilkKural').length===2,
              'Kadir iki kuralı açıklamadı');
    }""")
    await kare(pg,dizin,'kadir','panel',hatalar)
    await pg.evaluate("""async ()=>{
      Panel.sc.find(s=>s.id==='b').b.click();
      await ad(3); await cevap(); await ad(36); await kapi('saatci','x');
      for(const k of ['elif','nuri','amir','kadir'])
        dogrula(G.tanidik.filter(ad=>ad===KIM[k].ad).length===1,'Kişi eksik veya tekrarlı '+k);
      for(const k of ['kredi','taksit'])
        dogrula(G.ogrenilen[k]&&yaziKaydi.filter(s=>s===G.ogrenilen[k]).length===1,
                'İlk karşılaşma bildirimi eksik veya tekrarlı '+k);
      dogrula(G.borclar.length===1,'Kredi alınamadı');
    }""")
    print('GEÇTİ rehber · 5 hedef, 5 yön, yemek, mesai, saat, ev ve tekrarsız kurallar',flush=True)
    await defter(pg,dizin,hatalar,1)


async def atla_ve_ol(pg,dizin,hatalar):
    await pg.click('#biliyorum')
    await pg.evaluate("""async ()=>{
      await ad(3); ciz();
      dogrula(G.ders===5&&$('biliyorum').hidden&&$('saatOku').hidden,'Biliyorum geçmedi');
      await kapi('bakkal','y'); await bekleDk(785,1);
      await kapi('ev','u');
      for(let i=0;i<1800&&(!$('sonAlt').offsetWidth||!G.bitti);i++) await ad();
      ciz();
      dogrula(mod==='son'&&G.t===0&&G.neden&&!localStorage.getItem(KEY),'Ölüm kalıcı değil');
      const s=G.neden[0];
      dogrula(G.sonCikis?.includes('Elif')&&/uyku/i.test(s)&&s.includes(G.sonCikis)&&
              $('kagit').textContent.includes(s)&&/^[^.!?]+[.]$/.test(s),'Neden veya son çıkış yanlış '+s);
      $('kagit').scrollTop=0;
    }""")
    await kare(pg,dizin,'sonCikis','kagit yeni',hatalar)
    print('GEÇTİ Biliyorum, geç ·',await pg.evaluate('G.neden[0]'),flush=True)


async def tanik(pg,dizin,hatalar):
    await pg.click('#biliyorum')
    await pg.evaluate("""async ()=>{
      for(let g=1;g<9;g++){
        dogrula(G.gun===g&&!G.bitti,'Tanık yolunda gün atlandı');
        await gun(strateji); dur();
        if(g===7){
          for(let i=0;i<2000&&(mod!=='son'||$('sonAlt').hidden);i++) await ad();
          dogrula(!$('haftaya').hidden&&!G.neden,'İkinci hafta açılamadı');
          $('haftaya').click(); await ad(3); await cevap();
        }
      }
      await ad(30); ciz();
      dogrula(G.gun===9&&!G.bitti&&serbest(),'Dokuzuncu sabah gelmedi');
    }""")
    await defter(pg,dizin,hatalar,9)


async def ana():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--ekran',type=Path)
    dizin=parser.parse_args().ekran
    if dizin:
        dizin.mkdir(parents=True,exist_ok=True)
    hatalar=[]
    async with async_playwright() as pw:
        br=await pw.chromium.launch()
        try:
            for islem in [atla_ve_ol,ilk_gun,tanik]:
                pg=await ac(br,hatalar)
                try:
                    await asyncio.wait_for(islem(pg,dizin,hatalar),timeout=120)
                finally:
                    await pg.context.close()
        finally:
            await br.close()
    if hatalar:
        raise AssertionError('\n'.join(hatalar))
    print('GEÇTİ öğretim · 0 tarayıcı hatası')


if __name__=='__main__':
    asyncio.run(ana())
