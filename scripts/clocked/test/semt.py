"""Semt motoru ve dört semt: yol, kayıt, sokağın geri gelişi, bütün konuşma seçenekleri, meslek ücretleri.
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
 window.kapi=async id=>{const n=noktalar.find(n=>n.id===id);isYap(n.fn);await ilerle(.7);if(!Panel.acik)throw Error('kapı açılmadı '+id);};
 window.sec=async id=>{Panel.n=1e6;ciz();const i=Panel.sc.findIndex(s=>s.id===id);if(i<0||Panel.sc[i].kapali)throw Error('seçenek yok: '+id+' / '+Panel.sc.map(s=>s.id));Panel.sec(i);await ilerle(.4);};
 window.hayat=async(gun=3,dk=480)=>{oyunuAc(null);for(let i=0;i<60&&(!G.akar||G.mesgul);i++){await ilerle(.5);if(Panel.acik){Panel.n=1e6;ciz();Panel.sec(Panel.sc.length-1);}}
   G.ders=99;G.gun=gun;G.dk=dk;G.t=G.gost=400;G.yedi=true;await ilerle(.2);};
 window.duraga=async()=>{const d=G.semt?Semt.yer(G.semt,'durak'):Semt.durakAkrep;Object.assign(oy,{x:d.x,y:d.y-6});kamera(1);await ilerle(.1);};
 window.git=async(ad,yaya)=>{await duraga();if(yakin?.id!=='durak')throw Error('durak yok');isYap(yakin.fn);await ilerle(.3);if(Panel.sc.some(s=>s.id==='d_'+(ad||'')))await sec('d_'+(ad||''));await sec((yaya?'y':'o')+(ad||''));await ilerle(7);};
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
        assert await pg.evaluate("[Semt,Tezgah,Hat,Hal,Katip].every(x=>x===undefined)"), 'Eski sürümde semt var'
        await pg.close(); pg = await sayfa()


        semtler = [
            ('rakkas', 2, 1, 960, 'kumasci', 'riza', 'tezgah'),
            ('zemberek', 4, -1, 1000, 'montaj', 'suna', 'hat'),
            ('kumsaati', 6, 2, 1000, 'balikhali', 'ismet', 'hal'),
            ('yelkovan', 8, -2, 1024, 'idare', 'lutfi', 'katip'),
        ]
        # No extra pictures at startup. After Rakkas the old home target must remain unchanged.
        assert await pg.evaluate("ICERIK_RESIM.every(id=>!IMG[id]?.istendi)")
        assert await pg.evaluate("""async()=>{await hayat(9);const s=Semt.durum();s.tanitim=['rakkas'];
          return !Semt.akrepHedef() && !G.semt && Meslek.liste.length===4}""")
        for semt, ilk, durak, en, yer, kisi, is_id in semtler:
            gun = max(3, ilk)
            print(semt, flush=True)
            # 1. Check each opening day, route, ticket and the exact restoration of Akrep.
            assert await pg.evaluate("""async([id,ilk,yol])=>{
              await hayat(ilk-1);await duraga();
              const once=!Semt.acik(id)&&!Semt.liste().includes(id)&&(ilk!==2||yakin?.id!=='durak'&&!G.semtler);
              G.gun=ilk;await ilerle(.2);return once&&Semt.acik(id)&&SEMT_YER[id].yol===yol
            }""", [semt, ilk, durak])
            r = await pg.evaluate("""async([id,gun])=>{G.gun=gun;await ilerle(.2);
              const a=iz(),h=halk,m=halk.length,t0=G.dk,k0=G.t;await git(id);
              const r={semt:G.semt,en:MAP.w,dk:G.dk-t0,bilet:k0-G.t-(G.dk-t0)/60-enf(ONERI_SEMT.bilet),kapi:noktalar.length,farkli:iz()!==a};
              await IMG['semt_'+id].decode();const t1=G.dk;
              await git(null,true);return {...r,don:G.semt,ayni:iz()===a,halk:halk.length===m&&halk.every(k=>h.includes(k)),mesgul:G.mesgul,sahne,x:oy.x,cv:dunya.cv.width,
                yaya:G.dk-t1,gordu:Semt.durum().tanitim.includes(id)&&IMG['semt_'+id].hazir}}""", [semt, gun])
            dk = abs(durak)*12
            assert r['semt'] == semt and r['en'] == en and dk <= r['dk'] < dk+9 and abs(r['bilet']) < 1e-6 and r['kapi'] >= 7 and r['farkli'], r
            assert r['don'] is None and r['ayni'] and r['halk'] and not r['mesgul'] and r['sahne'] is None and r['cv'] == 1040, r
            assert abs(durak)*40 <= r['yaya'] < abs(durak)*40+9 and r['gordu'], r

            # 2. Every bus stops after 23:00. A closed shop offers no services.
            assert await pg.evaluate("""async id=>{G.dk=1390;await duraga();isYap(yakin.fn);await ilerle(.3);
              if(Panel.sc.some(s=>s.id==='d_'+id))await sec('d_'+id);const sc=Panel.sc, k=i=>sc.find(s=>s.id===i);await sec('x');await ilerle(.3);
              return k('o'+id).kapali&&!k('y'+id).kapali&&sc.every(s=>s.id[0]!=='o'||s.kapali)&&!G.mesgul}""", semt)
            assert await pg.evaluate("""async([id,yer])=>{await hayat(9);await git(id);
              G.dk=Semt.veri().yerler.find(y=>y.id===yer).acik[1];await kapi(yer);
              const ok=Panel.metin.includes('Kepenk inik')&&!Panel.sc.some(s=>s.id==='is');await gecSoz();return ok}""",[semt,yer])

            # 3. Resume in place, preserving a call for help back home and the same street event.
            r = await pg.evaluate("""async([semt,gun])=>{await hayat(Math.max(4,gun),700);halk.push(new Kisi({ad:'Deneme',x:300,y:160,durum:'muhtac',saat:3,sus:99}));halk.at(-1).olay=YARDIM_OLAY[0];G.yardimBitti=true;
              await git(semt);Object.assign(oy,{x:500,y:330});await ilerle(.2);kaydet();const k=JSON.parse(localStorage.getItem(KEY));return [k.semt,k.sokak.length,k.semtler.gorulen.includes(semt),k.semtler.bugun]}""",[semt,gun])
            assert r[:3] == [semt, 1, True], r
            olay = r[3]
            await pg.close(); pg = await sayfa()
            r = await pg.evaluate("""async()=>{const k=kayitOku();if(!k)return Kayit.okumaHatasi;oyunuAc(k);await ilerle(.5);const r=[G.semt,Math.round(oy.x),MAP.w,G.mesgul,Semt.halk().filter(k=>k.durum==='muhtac').length,Semt.durum().bugun];
              await git(null);return [...r,G.semt,halk.filter(k=>k.durum==='muhtac').length,MAP.w]}""")
            assert r == [semt, 500, en, False, 1, olay, None, 1, 1040], r

            # 4. Sabahı semtte eden Akrep'te uykusuz uyanır. Nezaret de geri getirir.
            r = await pg.evaluate("""async([semt,gun])=>{await hayat(gun,1200);await git(semt);G.dk=1799.5;await ilerle(1);await gecSoz();await ilerle(8);return [G.gun,G.semt,MAP.w,G.yorgun,noktalar.some(n=>n.ad==='Bakkal Nuri'),G.mesgul]}""", [semt,gun])
            assert r == [gun+1, None, 1040, True, True, False], r
            r = await pg.evaluate("""async([semt,gun])=>{await hayat(gun,900);await git(semt);const g=nezaret();for(let i=0;i<60&&(G.mesgul||Panel.acik||sahne||G.gun<=gun||G.durum);i++){if(Panel.acik){Panel.n=1e6;ciz();Panel.sec(0);}await ilerle(.5);}return [G.gun,G.semt,MAP.w,sahne]}""", [semt,gun])
            assert r == [gun+1, None, 1040, None], r

            # 5. Yolda, semtte ölüm. Yeni hayat kendi sokağında başlar.
            r = await pg.evaluate("""async([semt,gun])=>{await hayat(gun,900);G.t=.3;await git(semt);const a=[G.bitti,G.neden?.[0]];await ilerle(4);
              await hayat(gun,900);await git(semt);G.t=.01;await ilerle(2);const c=G.bitti;await hayat(gun,900);return [...a,c,MAP.w,G.semt??null,halk.length>=18,Olum.acik]}""", [semt,gun])
            assert r[0] and 'Yolda' in r[1] and r[2:] == [True, 1040, None, True, False], r

            # 6. Bütün konuşmalar ve sokak olayları, her seçeneğiyle bir kere.
            top = [0, []]
            for sira in range(4):
              await pg.close(); pg = await sayfa()  # WebKit eşzamanlı uzun döngüde belleği geri almıyor; her bölüm temiz sayfada.
              r = await pg.evaluate("""async([sira,semt,gun])=>{let n=0;const d=ICERIK[semt],kotu=[];
              for(const [liste,kim] of [[...d.kisiler.map(k=>[k.adimlar,k]),[d.olaylar,null]][sira]]) for(const o of liste) for(const s of o.secenekler){
                await hayat(kim?o.gun:Math.max(5,gun),kim?600:o.saat[0]+1);await git(semt);G.dk=kim?600:o.saat[0]+1;const st=Semt.durum();
                if(kim){const y=d.yerler.find(y=>y.kim===kim.id);st.adim[kim.id]=kim.adimlar.indexOf(o);st.guven[kim.id]=o.guven;if(o.iz)st.iz.push(o.iz);if(s.etki.esya?.[0]==='-')st.esya.push(s.etki.esya.slice(1));
                  Yukle.iste('p_'+kim.id);Yukle.iste(KIM[kim.id].yuz.tepki);await IMG['p_'+kim.id].decode();await IMG[KIM[kim.id].yuz.tepki].decode();
                  isYap(noktalar.find(q=>q.id===y.id).fn);}
                else {Object.assign(st.bugun,{id:o.id,bitti:false});isYap(noktalar.find(q=>q.id==='olay').fn);}
                await ilerle(.7);
                if(o.secenekler.every(t=>t.etki.saat?.startsWith('-')) && s===o.secenekler[0]){
                  const h=G.t;G.t=.15;await sec('vazgec');await gecSoz();G.t=h;
                  if(kim ? st.konusma[kim.id]===G.gun : st.bugun.bitti)kotu.push('vazgeç '+o.id);
                  if(kim)await kapi(d.yerler.find(y=>y.kim===kim.id).id);else await kapi('olay');
                }
                const once=[G.t,G.itibar,G.aranma,kim?st.guven[kim.id]:0,G.dk];Panel.n=1e6;ciz();
                const beklenen=Sert.cevir(o.soz);if(Panel.metin!==beklenen)kotu.push('soz '+o.id+': '+Panel.metin);if(kim&&Panel.portre!==IMG['p_'+kim.id])kotu.push('portre '+kim.id);
                await sec(s.id);
                if(kim&&kim.adimlar.indexOf(o)+1===({riza:3,vehbi:2,nuray:1,lutfi:4}[kim.id]||5)&&Panel.portre!==IMG[KIM[kim.id].yuz.tepki])kotu.push('ifade '+kim.id);
                const e=s.etki,h=e.saat?(e.saat[0]==='+'?1:-1)*ONERI_SEMT.saat[e.saat.slice(1)]:0,fark=G.t+(G.dk-once[4])/60-once[0];
                if(Math.abs(fark-h)>.02)kotu.push('saat '+o.id+'/'+s.id+' '+fark+' '+h);
                if((e.aranma||0)!==+(G.aranma-once[2]).toFixed(6))kotu.push('aranma '+o.id);
                if(kim&&clamp(once[3]+(e.guven||0),-3,8)!==(st.guven[kim.id]||0))kotu.push('güven '+o.id);
                if(G.itibar!==clamp(once[1]+(e.itibar||0),0,DENGE.REP_CAP))kotu.push('itibar '+o.id);
                if(e.esya&&st.esya.includes(e.esya.slice(1))!==(e.esya[0]==='+'))kotu.push('eşya '+o.id);
                if(e.iz&&!st.iz.includes(e.iz))kotu.push('iz '+o.id);
                await gecSoz();if(G.mesgul||Panel.acik)kotu.push('kapanmadı '+o.id);n++;}
              return [n,kotu]}""", [sira,semt,gun])
              top[0] += r[0]; top[1] += r[1]
            assert top[0] == 58 and not top[1], top
            # Aynı kişi aynı gün ikinci kez hikâye anlatmaz; olay bir kere olur.
            r = await pg.evaluate("""async([semt,gun,yer])=>{await hayat(Math.max(gun,5),600);await git(semt);
              await kapi(yer);const a=Panel.metin;await gecSoz();await kapi(yer);const b=Panel.metin,ids=Panel.sc.map(s=>s.id);await gecSoz();
              const st=Semt.durum(),o=Semt.veri().olaylar.find(q=>q.id===st.bugun.id);G.dk=o.saat[0]+1;
              await kapi('olay');await sec(o.secenekler[0].id);await gecSoz();const fini=st.bugun.bitti;
              await git(null);await git(semt);
              const same=st.bugun.bitti&&st.bugun.id===o.id&&!noktalar.find(n=>n.id==='olay').var();
              await git(semt==='rakkas'?'zemberek':'rakkas');
              return [a!==b,ids.includes('is'),fini,same&&!st.bugun.id,st.olay.includes(o.id)]}""", [semt,gun,yer])
            assert r == [True]*5, r

            if semt == 'rakkas':
                # 7. Dükkânların öteki işleri.
                r = await pg.evaluate("""async()=>{const c=[],bas=async(yer,id)=>{await kapi(yer);for(let i=0;i<4&&!Panel.sc.some(s=>s.id===id);i++){Panel.n=1e6;ciz();Panel.sec(0);await ilerle(.4);}await sec(id);const m=Panel.metin;await gecSoz();return m;};
                  await hayat(5,900);await git('rakkas');G.yedi=false;G.aranma=2;c.push(await bas('lokanta','ye'),G.yedi&&G.icecek);c.push(await bas('tarti','temiz'),Math.abs(G.aranma-1)<1e-9);c.push(await bas('tarti','kefe'));
                  const y=G.conk?.bulunan.length||0;c.push(await bas('sahaf','sutun'),await bas('sahaf','yaprak'),G.conk.bulunan.length-y);c.push(await bas('ocak','cay'));const s=Semt.durum();s.esya=['cark','kumas','kutu'];s.kutu=1;const t=G.t;
                  c.push(await bas('emanetci','cark'),await bas('emanetci','kutu'),await bas('kumasci','kumas'),s.esya.length);
                  G.calisti=true;G.ek=false;G.dk=1000;const q=G.t,d=G.dk;await kapi('lokanta');while(!Panel.sc.some(s=>s.id==='bulasik')){Panel.sec(0);await ilerle(.4);}await sec('bulasik');
                  for(let i=0;i<900&&!Panel.acik;i++){if(Cubuk.acik&&!Cubuk.son&&Math.abs(Cubuk.p-Cubuk.m)<.04)Cubuk.vur();await ilerle(1/30);}const kaz=G.t-q+(G.dk-d)/60;await gecSoz();c.push(+kaz.toFixed(1),G.dk-d>=120&&G.dk-d<128,G.yorgunYarin);return c}""")
                assert r[1] and r[3] and r[7] == 1 and r[12] == 0 and 5 < r[13] < 6.2 and r[14] and r[15], r


            # 8. Same twelve shifts per profile and job, including the original counter policies.
            ucret = {}
            for oyuncu, pay in {'usta': .97, 'orta': .74, 'sakar': .45, 'acgozlu': 1.3}.items():
                await pg.close(); pg = await sayfa()
                ucret[oyuncu] = await pg.evaluate("""async([semt,gun,yer,kim,id,ad,k])=>{
                  let tp=0,dk=0;
                  const o=['usta','orta','sakar','acgozlu'].indexOf(ad);
                  for(let i=0;i<12;i++){
                    await hayat(gun,500);await git(semt);G.dk=500;
                    const s=Semt.durum();s[id]={kez:1,puan:0};s.konusma[kim]=gun;
                    const h=G.t,d=G.dk;await kapi(yer);await sec('is');
                    const is=Meslek.simdi;if(!is||!G.calisti)throw Error('mesai başlamadı '+id);
                    const baslangic=is.durumu.bas;
                    for(let j=0;j<6000&&is.acik;j++){
                      const m=is.durumu.m;
                      if(id==='tezgah')tus.e=!m.sonuc&&m.t>=.7&&m.fiyat<m.sinir*k-.004;
                      else if(!m.sonuc){
                        const vur=id==='hat' ? o===3 ? m.t>=.6 : !m.catlak&&m.t>=m.hedef+[0,.20,.34][o]
                          : id==='hal' ? m.t>=.3&&Math.abs(m.x-m.hedef)<=m.pay*[.09,.40,.72,1.4][o]
                          : m.t>=(o===3?.2:m.ilk+[.2,.68,3.45][o])*m.sure;
                        if(vur)bas('e');
                      }
                      adim(1/60);if(j%30===0)ciz();await Promise.resolve();
                    }
                    if(id!=='tezgah'&&Math.abs(G.dk-baslangic-600)>1e-5)throw Error('vardiya süresi '+(G.dk-baslangic));
                    tus.e=false;await ilerle(.3);
                    if(is.acik||!Panel.acik||s[id].kez!==2||s[id].acik||!Semt.isSarti())throw Error('eksik mesai '+id);
                    const sure=G.dk-d,kazanc=G.t-h+sure/60;
                    if(sure<600||sure>603||kazanc>31.5*1.25)throw Error([id,ad,sure,kazanc]);
                    tp+=kazanc;dk+=sure;await gecSoz();
                  }
                  return [+(tp/12).toFixed(2),Math.round(dk/12)]}""", [semt,gun,yer,kisi,is_id,oyuncu,pay])
            r = ucret
            print(is_id, 'ücreti (saat, dakika)', r, flush=True)
            assert 30.5 < r['orta'][0] < 32.5 and r['usta'][0] < 31.5 * 1.25 and r['acgozlu'][0] < r['sakar'][0] < r['orta'][0] and all(600 <= v[1] <= 603 for v in r.values()), r

            # Touch the actual button and canvas. Load from disk while the shift is running.
            r = await pg.evaluate("""async([semt,gun,yer,kim,id])=>{await hayat(gun,500);await git(semt);G.dk=500;
              Semt.durum().konusma[kim]=gun;Semt.durum()[id]={kez:1,puan:0};await kapi(yer);await sec('is');
              if(id==='tezgah'){
                await ilerle(.8);tus.e=true;bas('e');await ilerle(.05);tus.e=false;await ilerle(.4);
                const m=Tezgah.durumu.m,a=[m.mandal,m.fiyat>.1];bas('e');return [...a,m.sonuc];
              }
              document.body.classList.add('dokunmatik');
              const tap=e=>{e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch'}));e.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerType:'touch'}))};
              const a=Meslek.simdi.durumu.m;tap($('bE'));await ilerle(1.3);const b=Meslek.simdi.durumu.m;tap(hi);
              return [!!a.sonuc,a!==b,!!b.sonuc]}""", [semt,gun,yer,kisi,is_id])
            assert r == [True, True, 'satti' if is_id=='tezgah' else True], r
            await pg.close(); pg = await sayfa()
            r = await pg.evaluate("""async id=>{oyunuAc(kayitOku());await ilerle(.5);
              return [G.semt,G.calisti,!!G.semtler[id].acik,G.mesgul,Meslek.acik,
                Object.values(SEMT_YER).every(d=>!!Semt.hizmet[d.is.yer].sc().find(s=>s.id==='is').kapali)]}""", is_id)
            assert r == [semt, True, False, False, False, True], r

            # 9. Old saves without district data still open, malformed ledgers do not.
            r = await pg.evaluate("""([id,kim])=>{const k=JSON.parse(localStorage.getItem(KEY)),dene=f=>{const x=structuredClone(k);f(x);localStorage.setItem(KEY,JSON.stringify(x));return !!Kayit.oku();};
              return [dene(x=>{}),dene(x=>{x.semt='ay'}),dene(x=>{x.semtler.guven={[kim]:99}}),dene(x=>{x.semtler.iz=[3]}),
                dene(x=>{x.semtler[id].puan=101}),dene(x=>{delete x.semt;delete x.semtler})]}""", [is_id,kisi])
            assert r == [True, False, False, False, False, True], r

            # 10. Measure the first entry including sprites and draw, then check the Atlas separately.
            await pg.close(); pg = await sayfa()
            giris = await pg.evaluate("""async([semt,gun])=>{await hayat(gun,600);const t=performance.now();
              Semt.gir(semt);ciz();const ms=performance.now()-t;Semt.birak();return ms}""", [semt,gun])
            assert giris < 400, (semt, giris)
            print(semt, 'ilk giriş (ms)', round(giris,1), flush=True)
            r = await pg.evaluate("""async([semt,gun])=>{await hayat(gun,600);const t=performance.now();semtDunyasi(semt);const s=performance.now()-t;
              Dakka.ac('atlas');$('telIcerik').querySelector('[data-git=bolge_'+semt+']').click();const n=document.querySelectorAll('.atlasHarita button').length,y=$('telIcerik').innerText;
              Dakka.kapat();return [s,n,y.includes('Dakkabüs')]}""", [semt,gun])
            assert r[0] < 400 and r[1] == 7 and r[2], r
            print(semt, 'harita (ms)', round(r[0],1), flush=True)

        # Service prices, outcomes and repeat locks through the actual shop panels.
        r = await pg.evaluate("""async()=>{
          const check=(ok,msg)=>{if(!ok)throw Error(G.semt+' / '+msg);};
          const start=async id=>{
            await hayat(9,900);await git(id);check(G.semt===id,'arrival');
            Object.assign(G,{yedi:false,icecek:false,itibar:2});
            for(const k of Semt.veri().kisiler)Semt.durum().konusma[k.id]=G.gun;
          };
          const item=id=>Panel.sc.find(s=>s.id===id);
          const use=async(yer,id,price,reward=0)=>{
            const n=noktalar.find(p=>p.id===yer);Object.assign(oy,{x:n.x,y:n.y});await ilerle(.1);
            check(yakin?.id===yer,yer+' door');isYap(yakin.fn);await ilerle(.8);
            check(Panel.acik&&item(id)&&!item(id).kapali,yer+' '+id+' not available');
            if(yer==='kulup')check(!$('kardes').getClientRects().length,'adult venue HUD');
            check(Math.abs((item(id).h||0)-price)<1e-7,yer+' price');
            const h=G.t,d=G.dk;await sec(id);
            if(id==='olta'||yer==='buzhane'){
              check(Cubuk.acik,yer+' timing bar');
              for(let j=0;j<480&&Cubuk.acik;j++){
                if(!Cubuk.son&&Math.abs(Cubuk.p-Cubuk.m)<.04)Cubuk.vur();
                await ilerle(1/60);
              }
              check(Cubuk.son==='tam'&&!Cubuk.acik,yer+' timing');await ilerle(.1);
            }
            check(Panel.acik&&item('x')&&Panel.metin,yer+' reply');
            const net=G.t-h+(G.dk-d)/60;
            check(Math.abs(net+price-reward)<1e-6,yer+' balance '+net);
            if(id==='tazmin')check(!item(id),'second claim');
            else if(id!=='yol')check(item(id)?.kapali&&item(id).b.disabled,yer+' repeat');
            const answer=Panel.metin;await gecSoz();check(serbest(),yer+' exit');return answer;
          };
          await start('zemberek');G.yorgun=true;
          await use('tamirhane','bisiklet',enf(ONERI_HAT.bisiklet));
          check(Semt.durum().iz.includes('z_bisiklet'),'bike');
          await use('hurda','ayikla',enf(ONERI_SEMT.saat.cokaz));
          check(Semt.bir('hurda')&&Semt.durum().esya.filter(x=>x==='cark').length===1,'gear');
          await use('lokal','uye',enf(ONERI_HAT.aidat));
          check(Semt.durum().iz.includes('z_sendika')&&G.itibar===3,'union');
          await use('lokal','ye',enf(DENGE.FOOD-ONERI_HAT.fark));check(G.yedi,'member meal');
          await use('revir','dinlen',enf(ONERI_HAT.revir));check(!G.yorgun&&Semt.bir('revir'),'rest');
          await use('bekci','yol',0);check(G.yol==='durak','route');
          for(let i=0;i<100&&G.yol;i++)await ilerle(.25);
          check(!G.yol&&yakin?.id==='durak','walk to stop');
          isYap(yakin.fn);await ilerle(.3);await sec('d_');const d=G.dk,h=G.t;
          await sec('b');await ilerle(7);
          check(!G.semt&&G.dk-d>=20&&G.dk-d<28&&Math.abs(G.t-h+(G.dk-d)/60)<1e-6,'bike trip');

          await start('kumsaati');
          const b=Semt.durum().bugun,e=Semt.veri().olaylar.find(q=>q.id===b.id);
          const hint=await use('fener','durbun',enf(ONERI_HAL.durbun));
          check(e.saat.every(x=>hint.includes(saatYaz(x)))&&hint.includes(b.y>300?'Alt yol':b.y>207?'Tahta geçit':'Üst yol'),'location');
          await use('kayikhane','olta',enf(ONERI_HAL.olta));check(G.yedi,'catch');
          await use('bahce','sedir',enf(ONERI_HAL.cay));check(G.icecek&&oy.nefes===100,'tea');
          await use('buzhane','buz',0,ONERI_SEMT.saat.az);
          await use('vapur','aski',enf(ONERI_HAL.bilet));check(G.itibar===3,'ticket');

          await start('yelkovan');G.aranma=2;
          await use('hastane','ye',enf(DENGE.FOOD));check(G.yedi,'canteen');
          await use('hastane','sigorta',enf(ONERI_KATIP.prim));check(Semt.bir('sigorta'),'insurance');
          await use('gazete','ilan',enf(ONERI_KATIP.ilan));check(G.itibar===3,'advertisement');
          await use('arzuhalci','itiraz',enf(ONERI_KATIP.itiraz));check(G.aranma===1,'appeal');
          await use('karakol','ihbar',0,ONERI_KATIP.ihbar);check(G.itibar===2,'reward');
          G.dk=1200;await use('kulup','buz',enf(EK.DRINK));check(G.icecek,'drink');
          G.gun++;G.dk=500;G.yorgun=true;
          await use('hastane','tazmin',0);check(Semt.bir('tazmin')&&!G.yorgun,'claim');
          return true;
        }""")
        assert r, 'Semt hizmetleri'

        assert not hata, hata[:3]
        await b.close(); print('Dört semt, yol, kayıt, 232 seçenek, dükkânlar, dört meslek ve Atlas tamam.')


asyncio.run(main())
