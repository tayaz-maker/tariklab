"""Arayüz taraması: her genişlikte her ekran durumunu açar, taşan/kırpılan/üst üste binen öğeleri ölçer, görüntü alır."""
import asyncio, json, sys
import pathlib
KOK = pathlib.Path(__file__).resolve().parent.parent
(KOK / 'test/ui').mkdir(exist_ok=True)
from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer
import os
BOY = [(320, 568, 2), (390, 844, 3), (844, 390, 3), (750, 295, 2), (320, 523, 2), (720, 800, 1), (768, 1024, 2), (1280, 800, 1), (1920, 1080, 1)]
if os.environ.get('HIZLI'): BOY = [(320, 568, 2), (390, 844, 3), (1280, 800, 1)]
OLC = """()=>{const vw=innerWidth,vh=innerHeight,out=[],kutu={};
const sec='#mini,#serit,#telefonAc,#sol,#sag,#istem,#bildirim p,#panel,#pYuz,#pAd,#pMetin,#pSec button,#perde.ac h2,#perde.ac p,#dok button,#durB,.dugme,input,#kagit,#sonAlt,h1,#logoSaat,#baslik>p,#hedef,#cizgi,#durak h2,#durak p,#kolyazi b';
for(const e of document.querySelectorAll(sec)){const cs=getComputedStyle(e);let g=e,gor=true;while(g&&g!==document.body){const c=getComputedStyle(g);if(g.hidden||c.display==='none'||c.visibility==='hidden'){gor=false;break}g=g.parentElement}if(!gor)continue;
 const r=e.getBoundingClientRect();if(r.width<1||r.height<1)continue;const ad=(e.id?'#'+e.id:e.tagName.toLowerCase()+(e.className?'.'+String(e.className).split(' ')[0]:''))+(e.id?'':':'+(e.textContent||e.placeholder||'').trim().slice(0,22));
 const p=[];if(r.left<-1||r.right>vw+1)p.push('yatay taşma '+Math.round(Math.max(-r.left,r.right-vw))+'px');if(r.top<-1||r.bottom>vh+1){let sc=e.parentElement,kay=false;while(sc&&sc!==document.body){const o=getComputedStyle(sc).overflowY;if((o==='auto'||o==='scroll')&&sc.scrollHeight>sc.clientHeight){kay=true;break}sc=sc.parentElement}p.push((kay?'kaydırmayla erişilir, ':'')+'dikey taşma '+Math.round(Math.max(-r.top,r.bottom-vh))+'px')}
 if(e.scrollWidth>e.clientWidth+2&&cs.overflowX!=='visible')p.push('metin kırpılıyor');if(e.tagName==='BUTTON'&&e.scrollHeight>e.clientHeight+2)p.push('yazı düğmeden taşıyor '+(e.scrollHeight-e.clientHeight)+'px');const fs=parseFloat(cs.fontSize);if(fs<13&&e.id!=='telefonAc')p.push('yazı '+fs+'px');
 if((e.tagName==='BUTTON'||e.tagName==='INPUT')&&(r.height<40||r.width<40))p.push('dokunma hedefi '+Math.round(r.width)+'x'+Math.round(r.height));
 kutu[ad]=r;if(p.length)out.push(ad+': '+p.join(', '))}
const cift=[['#sol','#sag'],['#mini','#dok button'],['#mini','#telefonAc'],['#mini','#bildirim p'],['#mini','#serit'],['#serit','#istem'],['#mini','#sol'],['#istem','#dok button:E'],['#istem','#dok button:KOŞ'],['#panel','#sol'],['#panel','#sag'],['#pYuz','#sag'],['#pYuz','#sol'],['#bildirim p','#sag'],['#sonAlt','#kagit'],['#istem','#panel']];
const kes=(a,b)=>!(a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1);
for(const[a,b]of cift){const A=Object.keys(kutu).filter(k=>k.startsWith(a.split(':')[0])&&(!a.includes(':')||k.includes(a.split(':')[1]))),B=Object.keys(kutu).filter(k=>k.startsWith(b.split(':')[0])&&(!b.includes(':')||k.includes(b.split(':')[1])));for(const x of A)for(const y of B)if(x!==y&&kes(kutu[x],kutu[y]))out.push('ÜST ÜSTE: '+x+' / '+y)}
return out}"""
DURUM = [
 ('hafta-dokumu', "await gec();G.ad='Abdülmüttalip Kahraman';G.gun=7;G.dk=1436;G.t=31;G.itibar=4;G.kiraKacan=1;G.kiraTamam=true;G.ist.paket=44;void isYap(()=>final());for(let i=0;i<8;i++){await panelSec('d')};await ilerle(24)"),
 ('baslik', None),
 ('ilk-konusma', "void oyunuAc();await ilerle(1.2);Panel.n=1e6"),
 ('sokak-aksam', "await gec();G.dk=1150;G.t=20.4;G.gun=5;oy.x=KAPI.kahve.x;oy.y=KAPI.kahve.y+4;bildir('Vadeci sokağa indi. Koşmuyor, çünkü acelesi yok.','kotu');bildir('İtibar 3. Mahalle seni konuşuyor.','iyi');G.itibar=3;G.aranma=2.2;G.yorgun=true;G.borclar=[{gun:6,m:40,ana:24}];ver(2,'Yemek');await ilerle(.6)"),
 ('saatci-panel', "await gec();G.dk=1150;G.t=30;G.borclar=[{gun:6,m:40,ana:24}];oy.x=KAPI.saatci.x;oy.y=132;void isYap(saatci);await ilerle(1.2);Panel.n=1e6"),
 ('vadeci-panel', "await gec();G.gun=5;G.dk=1300;G.t=30;void isYap(()=>vadeci());await ilerle(.4);Panel.n=1e6"),
 ('depo-panel', "await gec();G.dk=460;oy.x=KAPI.depo.x;oy.y=132;void isYap(depo);await ilerle(.4);Panel.n=1e6"),
 ('mesai', "await gec();G.dk=460;oy.x=KAPI.depo.x;oy.y=132;void isYap(depo);await ilerle(.4);await panelSec('mesai');await ilerle(3)"),
 ('yeni-gun', "await gec();G.t=40;G.dk=1330;G.zipla=1;void isYap(gece);await ilerle(7.2)"),
 ('kapisma', "await gec();void isYap(()=>Duel.oyna('recep',6,.5));await ilerle(3)"),
 ('cubuk', "await gec();const k=new Kisi({x:oy.x+8,y:oy.y});halk.push(k);void isYap(()=>cepYokla(k));await ilerle(1)"),
 ('durak', "await gec();duraklat(true)"),
 ('dekont', "await gec();G.ad='Abdülmüttalip Kahraman';G.itibar=5;G.ist.verilen=14;G.ist.calinan=44;G.ist.kumarEl=6;G.ist.kumarNet=-16;G.ist.faiz=16;G.ist.kazK=2;G.ist.kayK=1;G.ist.paket=40;G.ist.imece=15;G.kiraKacan=1;G.imece=1;ver(14,'Kira');G.t=.004;await ilerle(24)"),
]
CARSI = "await gec();G.gun=4;G.dk=%d;G.t=60;G.yedi=true;void Semt.durum();Semt.gir('rakkas');for(const k of halk)k.sus=999;await ilerle(.4);"
DURUM += [
 ('semt-durak', "await gec();G.gun=4;G.dk=700;G.t=60;isYap(noktalar.find(n=>n.id==='durak').fn);await ilerle(.4);Panel.n=1e6;Panel.ciz()"),
 ('semt-yol', "await gec();G.gun=4;G.dk=700;G.t=60;void isYap(()=>Semt.git('rakkas','otobus'));await ilerle(3)"),
 ('semt-sokak', CARSI % 1150 + "Object.assign(oy,{x:480,y:132});kamera(1);bildir('Rakkas Çarşısı · Burada saat sallanır. Fiyat da öyle.');G.itibar=3;G.aranma=2.2;await ilerle(.5)"),
 ('semt-hikaye', CARSI % 700 + "isYap(noktalar.find(n=>n.id==='emanetci').fn);await ilerle(.4);Panel.n=1e6;Panel.ciz()"),
 ('semt-lokanta', CARSI % 1000 + "Semt.durum().konusma.cemile=4;G.yedi=false;G.calisti=true;isYap(noktalar.find(n=>n.id==='lokanta').fn);await ilerle(.4);Panel.n=1e6;Panel.ciz()"),
 ('semt-tezgah', CARSI % 500 + "Semt.durum().tezgah.kez=1;void isYap(()=>Tezgah.mesai());await ilerle(1.2);tus.e=true;await ilerle(.6)"),
 ('semt-atlas', CARSI % 700 + "Semt.durum().adim={sidika:1,riza:1};Dakka.ac('atlas')"),
]


async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(); rapor = {}
        for (w, h, d) in BOY:
            for ad, js in (DURUM if not os.environ.get('HIZLI') else [d for d in DURUM if d[0] in ('sokak-aksam','saatci-panel','hafta-dokumu','baslik')]):
                pg = await (await br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=d, has_touch=w < 900)).new_page(); er = []
                pg.on('pageerror', lambda e: er.append(str(e)))
                await pg.goto((KOK / 'oyun/index.html').as_uri()); await pg.wait_for_function("typeof oyunuAc==='function'"); await pg.wait_for_timeout(350)
                await pg.evaluate("""()=>{elle=true;Ses.basla=()=>{};if(%s)document.body.classList.add('dokunmatik');window.ilerle=async s=>{for(let i=0;i<s*60;i++){adim(1/60);if(i%%2==0)await new Promise(r=>queueMicrotask(r));}for(let i=0;i<9;i++)ciz();};
                window.panelSec=async id=>{for(let i=0;i<400&&!Panel.coz;i++)await ilerle(.05);Panel.n=1e6;Panel.ciz();Panel.sec(Math.max(0,Panel.sc.findIndex(s=>s.id===id)));await ilerle(.05)};
                window.gec=async()=>{void oyunuAc();await ilerle(1);for(let i=0;i<3;i++)await panelSec('d');await ilerle(1.5);$('bildirim').textContent='';G.yardimBitti=true;for(const k of halk)k.sus=999;kamera(1)}}""" % ('true' if w < 900 else 'false'))
                if js: await pg.evaluate("async()=>{%s;for(let i=0;i<6;i++)ciz()}" % js)
                await pg.wait_for_timeout(300); await pg.evaluate("Promise.all(document.getAnimations().filter(a=>a.effect.getComputedTiming().iterations!==Infinity&&a.playState!=='finished').map(a=>a.finished.catch(()=>0)))"); await pg.evaluate("for(let i=0;i<4;i++)ciz()"); r = await pg.evaluate(OLC)
                if er: r.append('JS HATASI: ' + er[0][:120])
                rapor[f'{w}x{h} {ad}'] = r; await pg.screenshot(path=str(KOK / f'test/ui/{w}x{h}-{ad}.png')); await pg.context.close()
        await br.close()
        n = 0
        for k, v in rapor.items():
            v = [x for x in v if 'kaydırmayla erişilir' not in x or 'pSec' not in x]
            if v: n += len(v); print(k); [print('   ', x) for x in v]
        open(KOK / 'test/ui/rapor.json','w').write(json.dumps(rapor,ensure_ascii=False,indent=1)); print('TOPLAM BULGU', n, '/', len(rapor), 'ekran')
asyncio.run(main())
