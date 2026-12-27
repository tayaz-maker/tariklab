"""Semt motoru ve Rakkas Çarşısı: yol, kayıt, sokağın geri gelişi, bütün konuşma seçenekleri, tezgâhın ücreti.
python3 test/semt.py"""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
import yas  # noqa: F401
KOK = Path(__file__).resolve().parents[1]
URL = (KOK / 'oyun/index.html').as_uri()
KUR = """()=>{elle=true;Ses.basla=()=>{};
 window.ilerle=async s=>{for(let i=0;i<s*60;i++){adim(1/60);if(i%2==0)await new Promise(r=>++window.nefes%150?queueMicrotask(r):setTimeout(r));}ciz();};window.nefes=0;
 window.gecSoz=async(n=40)=>{for(let i=0;i<n&&(Panel.acik||G.mesgul);i++){if(Panel.acik){Panel.n=1e6;ciz();const q=Panel.sc.map((s,j)=>[s,j]).filter(([s])=>!s.kapali);Panel.sec(q.at(-1)[1]);}await ilerle(.3);}};
 window.sec=async id=>{Panel.n=1e6;ciz();const i=Panel.sc.findIndex(s=>s.id===id);if(i<0)throw Error('seçenek yok: '+id+' / '+Panel.sc.map(s=>s.id));Panel.sec(i);await ilerle(.4);};
 window.hayat=async(gun=3,dk=480)=>{oyunuAc(null);for(let i=0;i<60&&(!G.akar||G.mesgul);i++){await ilerle(.5);if(Panel.acik){Panel.n=1e6;ciz();Panel.sec(Panel.sc.length-1);}}
   G.ders=99;G.gun=gun;G.dk=dk;G.t=G.gost=400;G.yedi=true;await ilerle(.2);};
 window.duraga=async()=>{const d=G.semt?Semt.yer(G.semt,'durak'):Semt.durakAkrep;Object.assign(oy,{x:d.x,y:d.y-6});kamera(1);await ilerle(.1);};
 window.git=async(ad,yaya)=>{await duraga();if(yakin?.id!=='durak')throw Error('durak yok');isYap(yakin.fn);await ilerle(.3);await sec((yaya?'y':'o')+(ad||''));await ilerle(7);};
 window.iz=()=>{let h=0;const s=JSON.stringify([MAP,BLOK,GECIT,KAPI,pencereler.map(p=>[p.x,p.y,p.col]),tabelalar.map(t=>[t.s,t.x,t.y]),isiklar,buharlar,direkler,noktalar.map(n=>[n.ad,n.x,n.y])]);for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h+':'+s.length;};}"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); hata = []; cx = await b.new_context(viewport={'width': 1280, 'height': 720})

        async def sayfa(ek=''):
            pg = await cx.new_page(); pg.on('pageerror', lambda e: hata.append(str(e) + (e.stack or '')[:500]))
            await pg.goto(URL + ek)
            for _ in range(12):  # Kapanan sekmenin kilidi WebKit'te hemen kalkmaz; oyuncu gibi yenile.
                await pg.wait_for_timeout(300)
                if ek or await pg.evaluate('Kayit.izin()'): break
                await pg.wait_for_timeout(700); await pg.goto(URL)
            await pg.evaluate(KUR); return pg
        pg = await sayfa('?sade=1')
        assert await pg.evaluate("Semt===undefined&&Tezgah===undefined"), 'Eski sürümde semt var'
        await pg.close(); pg = await sayfa()

        # 1. Durak ikinci gün açılır, sokak ayrıntısıyla geri gelir.
        assert await pg.evaluate("async()=>{await hayat(1);await duraga();return yakin?.id!=='durak'&&!G.semtler}"), 'Durak ilk gün açık'
        r = await pg.evaluate("""async()=>{G.gun=3;await ilerle(.2);const a=iz(),h=halk,m=halk.length,t0=G.dk,k0=G.t;await git('rakkas');
          const r={semt:G.semt,en:MAP.w,dk:G.dk-t0,bilet:k0-G.t-(G.dk-t0)/60-enf(ONERI_SEMT.bilet),kapi:noktalar.length,farkli:iz()!==a};
          await git(null,true);return {...r,don:G.semt,ayni:iz()===a,halk:halk.length===m&&halk.every(k=>h.includes(k)),mesgul:G.mesgul,sahne,x:oy.x,cv:dunya.cv.width}}""")
        assert r['semt'] == 'rakkas' and r['en'] == 960 and 12 <= r['dk'] < 21 and abs(r['bilet']) < 1e-6 and r['kapi'] >= 7 and r['farkli'], r
        assert r['don'] is None and r['ayni'] and r['halk'] and not r['mesgul'] and r['sahne'] is None and r['cv'] == 1040, r

        # 2. Son seferden sonra yalnız yaya. Kepenk saatleri.
        assert await pg.evaluate("async()=>{G.dk=1390;await duraga();isYap(yakin.fn);await ilerle(.3);const k=Panel.sc.map(s=>!!s.kapali);await sec('x');await ilerle(.3);return k[0]&&!k[1]&&!G.mesgul}"), 'Son seferden sonra otobüs var'

        # 3. Kayıt semtte açılır, Akrep'te yardım bekleyen kaybolmaz.
        r = await pg.evaluate("""async()=>{await hayat(4,700);halk.push(new Kisi({ad:'Deneme',x:300,y:160,durum:'muhtac',saat:3,sus:99}));halk.at(-1).olay=YARDIM_OLAY[0];G.yardimBitti=true;
          await git('rakkas');Object.assign(oy,{x:500,y:330});await ilerle(.2);kaydet();const k=JSON.parse(localStorage.getItem(KEY));return [k.semt,k.sokak.length,k.semtler.gorulen.includes('rakkas')]}""")
        assert r == ['rakkas', 1, True], r
        await pg.close(); pg = await sayfa()
        r = await pg.evaluate("""async()=>{const k=kayitOku();if(!k)return Kayit.okumaHatasi;oyunuAc(k);await ilerle(.5);const r=[G.semt,Math.round(oy.x),MAP.w,G.mesgul,Semt.halk().filter(k=>k.durum==='muhtac').length];
          await git(null);return [...r,G.semt,halk.filter(k=>k.durum==='muhtac').length,MAP.w]}""")
        assert r == ['rakkas', 500, 960, False, 1, None, 1, 1040], r

        # 4. Sabahı semtte eden Akrep'te uykusuz uyanır. Nezaret de geri getirir.
        r = await pg.evaluate("""async()=>{await hayat(3,1200);await git('rakkas');G.dk=1799.5;await ilerle(1);await gecSoz();await ilerle(8);return [G.gun,G.semt,MAP.w,G.yorgun,noktalar.some(n=>n.ad==='Bakkal Nuri'),G.mesgul]}""")
        assert r == [4, None, 1040, True, True, False], r
        r = await pg.evaluate("""async()=>{await hayat(3,900);await git('rakkas');const g=nezaret();for(let i=0;i<60&&(G.mesgul||Panel.acik||sahne||G.gun<4||G.durum);i++){if(Panel.acik){Panel.n=1e6;ciz();Panel.sec(0);}await ilerle(.5);}return [G.gun,G.semt,MAP.w,sahne]}""")
        assert r == [4, None, 1040, None], r

        # 5. Yolda, semtte ölüm. Yeni hayat kendi sokağında başlar.
        r = await pg.evaluate("""async()=>{await hayat(3,900);G.t=.3;await git('rakkas');const a=[G.bitti,G.neden?.[0]];await ilerle(4);
          await hayat(3,900);await git('rakkas');G.t=.01;await ilerle(2);const c=G.bitti;await hayat(3,900);return [...a,c,MAP.w,G.semt??null,halk.length>=18,Olum.acik]}""")
        assert r[0] and 'Yolda' in r[1] and r[2:] == [True, 1040, None, True, False], r

        # 6. Bütün konuşmalar ve sokak olayları, her seçeneğiyle bir kere.
        top = [0, []]
        for sira in range(4):
          await pg.close(); pg = await sayfa()  # WebKit eşzamanlı uzun döngüde belleği geri almıyor; her bölüm temiz sayfada.
          r = await pg.evaluate("""async sira=>{let n=0;const d=ICERIK.rakkas,kotu=[];
          for(const [liste,kim] of [[...d.kisiler.map(k=>[k.adimlar,k]),[d.olaylar,null]][sira]]) for(const o of liste) for(const s of o.secenekler){
            await hayat(kim?o.gun:5,kim?600:o.saat[0]+1);await git('rakkas');G.dk=kim?600:o.saat[0]+1;const st=Semt.durum();
            if(kim){const y=d.yerler.find(y=>y.kim===kim.id);st.adim[kim.id]=kim.adimlar.indexOf(o);st.guven[kim.id]=o.guven;if(o.iz)st.iz.push(o.iz);if(s.etki.esya?.[0]==='-')st.esya.push(s.etki.esya.slice(1));
              isYap(noktalar.find(q=>q.id===y.id).fn);}
            else {Object.assign(st.bugun,{id:o.id,bitti:false});isYap(noktalar.find(q=>q.id==='olay').fn);}
            await ilerle(.3);const once=[G.t,G.itibar,G.aranma,kim?st.guven[kim.id]:0,G.dk];Panel.n=1e6;ciz();
            const beklenen=Sert.cevir(o.soz);if(Panel.metin!==beklenen)kotu.push('soz '+o.id+': '+Panel.metin);await sec(s.id);
            const e=s.etki,h=e.saat?(e.saat[0]==='+'?1:-1)*ONERI_SEMT.saat[e.saat.slice(1)]:0,fark=G.t+(G.dk-once[4])/60-once[0];
            if(Math.abs(fark-h)>.02)kotu.push('saat '+o.id+'/'+s.id+' '+fark+' '+h);
            if((e.aranma||0)!==+(G.aranma-once[2]).toFixed(6))kotu.push('aranma '+o.id);
            if(kim&&clamp(once[3]+(e.guven||0),-3,8)!==(st.guven[kim.id]||0))kotu.push('güven '+o.id);
            if(e.iz&&!st.iz.includes(e.iz))kotu.push('iz '+o.id);
            await gecSoz();if(G.mesgul||Panel.acik)kotu.push('kapanmadı '+o.id);n++;}
          return [n,kotu]}""", sira)
          top[0] += r[0]; top[1] += r[1]
        assert top[0] == 58 and not top[1], top
        # Aynı kişi aynı gün ikinci kez hikâye anlatmaz; olay bir kere olur.
        r = await pg.evaluate("""async()=>{await hayat(5,600);await git('rakkas');const f=noktalar.find(n=>n.id==='kumasci').fn;isYap(f);await ilerle(.3);const a=Panel.metin;await gecSoz();isYap(f);await ilerle(.3);const b=Panel.metin,ids=Panel.sc.map(s=>s.id);await gecSoz();return [a!==b,ids.includes('is')]}""")
        assert r == [True, True], r

        # 7. Dükkânların öteki işleri.
        r = await pg.evaluate("""async()=>{const c=[],bas=async(yer,id)=>{isYap(noktalar.find(n=>n.id===yer).fn);await ilerle(.3);for(let i=0;i<4&&!Panel.sc.some(s=>s.id===id);i++){Panel.n=1e6;ciz();Panel.sec(0);await ilerle(.4);}await sec(id);const m=Panel.metin;await gecSoz();return m;};
          await hayat(5,900);await git('rakkas');G.yedi=false;G.aranma=2;c.push(await bas('lokanta','ye'),G.yedi&&G.icecek);c.push(await bas('tarti','temiz'),Math.abs(G.aranma-1)<1e-9);c.push(await bas('tarti','kefe'));
          const y=G.conk?.bulunan.length||0;c.push(await bas('sahaf','sutun'),await bas('sahaf','yaprak'),G.conk.bulunan.length-y);c.push(await bas('ocak','cay'));const s=Semt.durum();s.esya=['cark','kumas','kutu'];s.kutu=1;const t=G.t;
          c.push(await bas('emanetci','cark'),await bas('emanetci','kutu'),await bas('kumasci','kumas'),s.esya.length);
          G.calisti=true;G.ek=false;G.dk=1000;const q=G.t,d=G.dk;isYap(noktalar.find(n=>n.id==='lokanta').fn);await ilerle(.3);while(!Panel.sc.some(s=>s.id==='bulasik')){Panel.sec(0);await ilerle(.4);}await sec('bulasik');
          for(let i=0;i<900&&!Panel.acik;i++){if(Cubuk.acik&&!Cubuk.son&&Math.abs(Cubuk.p-Cubuk.m)<.04)Cubuk.vur();await ilerle(1/30);}const kaz=G.t-q+(G.dk-d)/60;await gecSoz();c.push(+kaz.toFixed(1),G.dk-d>=120&&G.dk-d<128,G.yorgunYarin);return c}""")
        assert r[1] and r[3] and r[7] == 1 and r[12] == 0 and 5 < r[13] < 6.2 and r[14] and r[15], r

        # 8. Tezgâh: depodaki ortalama koşuyla aynı ücret. Usta en çok dörtte bir fazla, sakar daha az kazanır.
        r = {}
        for oyuncu, pay in {'usta': .97, 'orta': .74, 'sakar': .45, 'acgozlu': 1.3}.items():
          await pg.close(); pg = await sayfa()
          r |= await pg.evaluate("""async([ad,k])=>{const cikti={};{let tp=0,dk=0;for(let i=0;i<12;i++){await hayat(3,500);await git('rakkas');G.dk=500;const t=Semt.durum().tezgah;t.kez=1;
            Semt.durum().konusma.riza=3;const h=G.t,d=G.dk;isYap(noktalar.find(n=>n.id==='kumasci').fn);await ilerle(.3);await sec('is');for(let j=0;j<6000&&Tezgah.acik;j++){const m=Tezgah.durumu.m;tus.e=!m.sonuc&&m.t>=.7&&m.fiyat<m.sinir*k-.004;await ilerle(1/60);}tus.e=false;await ilerle(.3);
            tp+=G.t-h+(G.dk-d)/60;dk+=G.dk-d;await gecSoz();}cikti[ad]=[+(tp/12).toFixed(2),Math.round(dk/12)];}return cikti}""", [oyuncu, pay])
        print('Tezgâh ücreti (saat, dakika):', r)
        assert 30.5 < r['orta'][0] < 32.5 and r['usta'][0] < 31.5 * 1.25 and r['acgozlu'][0] < r['sakar'][0] < r['orta'][0] and all(600 <= v[1] <= 603 for v in r.values()), r
        # Tek dokunuşla da oynanır, yarıda bırakıp yenileyen o günü kaybeder.
        r = await pg.evaluate("""async()=>{await hayat(3,500);await git('rakkas');G.dk=500;Semt.durum().konusma.riza=3;Semt.durum().tezgah.kez=1;isYap(noktalar.find(n=>n.id==='kumasci').fn);await ilerle(.3);await sec('is');await ilerle(.8);
          tus.e=true;bas('e');await ilerle(.05);tus.e=false;await ilerle(.4);const m=Tezgah.durumu.m,a=[m.mandal,m.fiyat>.1];bas('e');return [...a,m.sonuc]}""")
        assert r == [True, True, 'satti'], r
        await pg.close(); pg = await sayfa()
        r = await pg.evaluate("async()=>{oyunuAc(kayitOku());await ilerle(.5);return [G.semt,G.calisti,!!G.semtler.tezgah.acik,G.mesgul]}")
        assert r == ['rakkas', True, False, False], r

        # 9. Bozuk alanlar kaydı reddettirir, eski kayıtta semt hiç yoktur.
        r = await pg.evaluate("""()=>{const k=JSON.parse(localStorage.getItem(KEY)),dene=f=>{const x=structuredClone(k);f(x);localStorage.setItem(KEY,JSON.stringify(x));return !!Kayit.oku();};
          return [dene(x=>{}),dene(x=>{x.semt='ay'}),dene(x=>{x.semtler.guven={sidika:99}}),dene(x=>{x.semtler.iz=[3]}),dene(x=>{delete x.semt;delete x.semtler})]}""")
        assert r == [True, False, False, False, True], r

        # 10. Atlas ve hız.
        r = await pg.evaluate("""async()=>{await hayat(3,600);const t=performance.now();semtDunyasi('rakkas');const s=performance.now()-t;Dakka.ac('atlas');$('telIcerik').querySelector('[data-git=bolge_rakkas]').click();const n=document.querySelectorAll('.atlasHarita button').length,y=$('telIcerik').innerText;Dakka.kapat();return [s,n,y.includes('Dakkabüs')]}""")
        assert r[0] < 400 and r[1] == 7 and r[2], r
        assert not hata, hata[:3]
        await b.close(); print('Semt: yol, kayıt, 58 seçenek, dükkânlar, tezgâh, Atlas tamam.')


asyncio.run(main())
