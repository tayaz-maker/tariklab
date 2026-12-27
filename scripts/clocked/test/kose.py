"""Köşe durumları: tahsilat, vurgun, kapışma, hafta notları, kayıt."""
import asyncio, json
import pathlib
KOK = pathlib.Path(__file__).resolve().parent.parent
from playwright.async_api import async_playwright
KUR = """async(js)=>{elle=true;Ses.basla=()=>{};window.__tohum(5);HATA=1.3;POL={duel:.9,cb:[1,0],sira:[],temel:temel({}),mod:null};void oyunuAc();await ad(3);POL.sira=POL.temel;await cevap();G.yardimBitti=true;for(const k of halk)k.sus=999;return await (new (Object.getPrototypeOf(async function(){}).constructor)(js))()}"""
T = {
 'tahsilat sonrası kalk': "G.gun=5;G.dk=1000;G.t=31;oy.x=KAPI.ev.x;oy.y=132;let gor=null;POL.sira=[(i,a)=>i.includes('kalk')?(gor=Panel.metin,'kalk'):undefined,(i,a)=>gor?'x':a('u')?'u':undefined,...POL.temel];await ad(30);bas('e');await ad(3);await cevap();return [gor,G.gun,+G.t.toFixed(1),sahne,serbest()]",
 'vurgun bekleme': "G.dk=1330;G.t=80;oy.x=KAPI.depo9.x;oy.y=KAPI.depo9.y;const m=[];POL.sira=[(i,a)=>{m.push(Panel.metin.slice(0,40));return a('g')?'g':undefined},...POL.temel];await ad(30);bas('e');await ad(3);await cevap();const g1=G.gun,v=G.vurgunGun;G.dk=1330;if(G.gun===g1){G.gun+=1;G.vurgun=false;}await ad(30);bas('e');await ad(3);await cevap();return [v,m]",
 'kapışma masa payı': "G.t=40;const t0=G.t;void isYap(async()=>{await Duel.oyna('recep',12,.5)});await ad(3);await cevap();return [+Duel.net.toFixed(2),+Duel.pay.toFixed(2),Duel.isabet]",
 'vadeci kapışmada pay yok': "G.t=40;void isYap(async()=>{await Duel.oyna('vadeci',12,.5)});await ad(3);await cevap();return [+Duel.net.toFixed(2),+Duel.pay.toFixed(2)]",
 '7. gün erken bekleme uyarısı': "G.gun=7;G.dk=1000;G.t=5;G.kiraTamam=true;oy.x=KAPI.ev.x;oy.y=132;const m=[];POL.sira=[(i,a)=>{m.push((Panel.sc[0].m.textContent||'')+' | '+Panel.metin.slice(0,60));return i.includes('h')?'h':a('u')&&m.length<2?'u':'x'}];await ad(30);bas('e');await ad(3);await cevap();return m",
 'hafta notu A': "G.gun=7;G.dk=1436;G.t=40;G.taksit=true;G.baba=72;G.kiraTamam=true;void isYap(()=>final());await ad(3);await cevap();for(let i=0;i<1500&&$('sonAlt').hidden;i++)await ad();return $('kagit').innerText.split('\\n').slice(-6)",
 'hafta notu C': "G.gun=7;G.dk=1436;G.t=12;G.taksit=true;G.baba=72;G.kiraTamam=true;void isYap(()=>final());await ad(3);await cevap();for(let i=0;i<1500&&$('sonAlt').hidden;i++)await ad();return $('kagit').innerText.split('\\n').slice(-6)",
 'hafta notu mahalleli': "G.gun=7;G.dk=1436;G.t=12;G.itibar=6;G.taksit=true;G.baba=72;G.kiraTamam=true;void isYap(()=>final());await ad(3);await cevap();for(let i=0;i<1500&&$('sonAlt').hidden;i++)await ad();return $('kagit').innerText.split('\\n').slice(-6)",
 'dükkânda E ye basıp durmak': "G.gun=5;G.dk=700;G.t=60;oy.x=KAPI.saatci.x;oy.y=132;await ad(30);bas('e');for(let i=0;i<900;i++){await ad();if(i%20===0)bas('e');}return [G.taksit,G.borclar.length,+G.t.toFixed(1),sahne]",
 'klavye odağı seçimi belirler': "G.dk=700;oy.x=KAPI.bakkal.x;oy.y=132;await ad(30);bas('e');for(let i=0;i<200&&!Panel.coz;i++)await ad();Panel.n=1e6;Panel.ciz();Panel.sc[2].b.focus();return [Panel.i,Panel.sc[Panel.i].t]",
 'eski kayıtla açılış': "const k=JSON.parse(localStorage.getItem(KEY));delete k.vurgunGun;k.gun=3;localStorage.setItem(KEY,JSON.stringify(k));void oyunuAc(kayitOku());await ad(60);G.dk=1330;G.t=80;oy.x=KAPI.depo9.x;oy.y=KAPI.depo9.y;await ad(30);bas('e');for(let i=0;i<200&&!Panel.coz;i++)await ad();return [G.gun,Panel.metin.slice(0,30)]",
}
TOHUM = open(KOK / 'test/denge.py').read().split('TOHUM = """')[1].split('"""')[0]
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch()
        for ad, js in T.items():
            pg = await (await br.new_context(viewport={'width': 1280, 'height': 720})).new_page(); er = []
            pg.on('pageerror', lambda e: er.append(str(e))); await pg.add_init_script(TOHUM)
            await pg.goto((KOK / 'oyun/index.html').as_uri()); await pg.wait_for_function("typeof oyunuAc==='function'"); await pg.add_script_tag(path=str(KOK / 'test/denge_bot.js'))
            try: r = await asyncio.wait_for(pg.evaluate(KUR, js), 40)
            except Exception as e: r = 'HATA ' + repr(e)[:300]
            print(ad, '→', json.dumps(r, ensure_ascii=False), er[:2], flush=True); await pg.context.close()
        await br.close()
asyncio.run(main())
