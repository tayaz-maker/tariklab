"""Gelişim: beceri, kıdem, çanta, ev, üç taraf, rehin, hediye, kanıt ve kayıt. python3 test/gelisim.py"""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
import yas  # noqa: F401
KOK = Path(__file__).resolve().parents[1]
URL = (KOK / 'oyun/index.html').as_uri()
KUR = (KOK / 'test/semt.py').read_text().split('KUR = """')[1].split('"""')[0]
EK = """()=>{window.sus=()=>{void Semt.durum();for(const d of Object.values(ICERIK))for(const k of d.kisiler)Semt.durum().konusma[k.id]=G.gun};
 window.yap=async(yer,id)=>{sus();await kapi(yer);const t=G.t,d=G.dk;await sec(id);const m=Panel.metin;await gecSoz();return [+(G.t-t+(G.dk-d)/60).toFixed(3),m]};
 window.secenek=async yer=>{sus();await kapi(yer);const l=Object.fromEntries(Panel.sc.map(s=>[s.id,s.kapali||'']));await gecSoz();return l};
 window.kur=()=>{Gelisim.xp('kol',0);return G.gelisim};
 window.bak=(ok,ne)=>{if(!ok)throw Error('beklenmedi: '+ne)};}"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); hata = []; cx = await b.new_context(viewport={'width': 1280, 'height': 720})

        async def sayfa(ek=''):
            pg = await cx.new_page(); pg.on('pageerror', lambda e: hata.append(str(e) + (e.stack or '')[:500]))
            await pg.goto(URL + ek)
            for _ in range(12):
                await pg.wait_for_timeout(300)
                if ek or await pg.evaluate('Kayit.izin()'): break
                await pg.wait_for_timeout(700); await pg.goto(URL)
            await pg.evaluate(KUR)
            if not ek: await pg.evaluate(EK)
            return pg
        pg = await sayfa('?sade=1')
        assert await pg.evaluate("Gelisim===undefined"), 'Eski sürümde gelişim var'
        await pg.close(); pg = await sayfa()

        # 1. Beceri: eşikler, bildirim, dört etki. Hiç semte gitmeyenin sayıları aynı kalır.
        r = await pg.evaluate("""async()=>{await hayat(9,470);const a=ONERI_GELISIM,c=[];
          bak(Gelisim.el(1)===1&&Gelisim.carpan(.76)===.76&&Gelisim.bedel(3)===3&&Gelisim.yol('yaya',40)===40&&Gelisim.tahsil()===DENGE.COLLECT_FORCE&&Gelisim.bilet()===enf(ONERI_SEMT.bilet)&&kopruUcreti()===DENGE.BRIDGE*G.fiyat**P1.kopruEnflasyon,'başlangıç');
          for(const [xp,b] of [[1,0],[2,1],[5,2],[9,3],[14,4],[20,5],[99,5]]){kur().xp={kol:xp,el:xp,dil:xp,ayak:xp};bak(['kol','el','dil','ayak'].every(k=>Gelisim.basamak(k)===b),'eşik '+xp)}
          bak(Math.abs(Gelisim.el(1)-(1-5*a.el))<1e-9&&Math.abs(Gelisim.carpan(.76)-(1-.24*(1-5*a.kol)))<1e-9&&Math.abs(Gelisim.bedel(3)-2.1)<1e-9&&Gelisim.yol('yaya',40)===24&&Gelisim.yol('otobus',12)===12,'etkiler');
          G.gelisim.xp={kol:0,el:0,dil:0,ayak:1};$('bildirim').textContent='';Gelisim.xp('ayak');bak($('bildirim').textContent.includes('Ayak 1. basamak')&&$('bildirim').textContent.includes('sonra Hüner'),'bildirim');Gelisim.xp('dil',2);bak(($('bildirim').textContent.match(/sonra Hüner/g)||[]).length===1,'yer bir kere söylenir');
          for(const [g,s] of [[2,'Rakkas Çarşısı'],[4,'Zemberek Sanayi'],[6,'Kum Saati Sahili'],[8,'Yelkovan Meydanı']]){G.gun=g;bak(Semt.ilan().includes(s),'sabah kartı '+g)}G.gun=5;bak(Semt.ilan()==='','boş gün');G.gun=9;
          // Yaya yol kısalır, günde en çok iki yürüyüş yazılır, otobüs yazılmaz.
          G.gelisim.xp.ayak=5;const d=G.dk;await git('rakkas',true);c.push(Math.round(G.dk-d));bak(G.gelisim.xp.ayak===6,'yürüyüş');await git(null,true);await git('rakkas',true);bak(G.gelisim.xp.ayak===7,'günde iki');
          await git(null);bak(G.gelisim.xp.ayak===7,'otobüs');return c}""")
        assert 37 <= r[0] <= 45, r  # 40 dk × 0,92 + durak konuşması

        # 2. Konuşma bedeli Dil ile iner, hikâye adımı Dil yazar.
        r = await pg.evaluate("""async()=>{await hayat(3,600);await git('rakkas');Gelisim.xp('dil',9);
          await kapi('emanetci');const h=Panel.sc.find(q=>q.id==='zorla').h,t=G.t,d=G.dk,x=G.gelisim.xp.dil;await sec('zorla');const f=+(G.t-t+(G.dk-d)/60).toFixed(3);await gecSoz();
          return [h,f,G.gelisim.xp.dil-x]}""")
        assert abs(r[0] - .75 * .82) < 1e-9 and abs(r[1] + .75 * .82) < .01 and r[2] == 1, r

        # 3. Kıdem: 4, 9, 15. gün; prim; usta başka işe çırak başlar; terfi sözü.
        r = await pg.evaluate("""async()=>{await hayat(9,470);void Semt.durum();const s=Semt.durum(),a=ONERI_GELISIM,c=[];
          for(const [kez,k] of [[3,0],[4,1],[8,1],[9,2],[15,3],[30,3]]){s.hat={kez,puan:0};bak(Gelisim.kidem('hat')===k,'kıdem '+kez)}
          bak(Gelisim.kidem('hal')===1&&Gelisim.kidem('tezgah')===1,'usta eli');s.hat={kez:2,puan:0};bak(Gelisim.kidem('hal')===0,'yeni');
          for(const kez of [4,9,15,16]){s.hal={kez,puan:0};const ks=[],t=G.t,soz=Gelisim.vardiya('hal',ks);c.push([+(G.t-t).toFixed(2),ks.join(),soz])}
          return [c,G.gelisim.xp.kol,ICERIK.kumsaati.meslek.terfi]}""")
        c, kol, terfi = r
        assert [x[0] for x in c] == [.25, .5, 1, 1] and 'çırak' in c[0][1] and 'usta' in c[2][1] and 'çıraksın' in c[0][2] and c[1][2] == terfi[0] and c[2][2] == terfi[1] and c[3][2] is None and kol == 8, r

        # 4. Dört işin vardiyası primi ve beceriyi gerçekten yazar (Hat, 9. gün).
        r = await pg.evaluate("""async()=>{await hayat(9,470);await git('zemberek');G.dk=480;const s=Semt.durum();sus();s.hat={kez:8,puan:0};await kapi('montaj');await sec('is');const is=Meslek.simdi;
          for(let j=0;j<9000&&is.acik;j++){const m=is.durumu.m;if(!m.sonuc&&!m.catlak&&m.t>=m.hedef)bas('e');adim(1/60);if(j%40===0)await Promise.resolve()}await ilerle(.3);
          const m=Panel.metin;await gecSoz();return [m,s.hat.kez,G.gelisim.xp.el]}""")
        assert 'kalfa primi' in r[0] and r[1] == 9 and r[2] == 2 and await pg.evaluate("ICERIK.zemberek.meslek.terfi[0]") in r[0], r

        # 5. Çanta altı göz. Ev eşyası: al, taşı, rehin bırak, geri al, eve kur. Evsizken etkisi yok.
        r = await pg.evaluate("""async()=>{await hayat(9,470);await git('zemberek');const s=Semt.durum(),a=ONERI_GELISIM,c={};
          c.soba=(await yap('hurda','g_soba'))[0];c.kilit=(await yap('tamirhane','g_kilit'))[0];bak(s.esya.join()==='soba,kilit','çanta '+s.esya);
          bak((await secenek('hurda')).g_soba==='çantanda','ikinci soba');
          s.esya.push('cark','kumas','toz','kutu');bak(!Gelisim.tak('radyo')&&s.esya.length===6,'yedinci göz');s.esya=s.esya.filter(x=>!['toz','kutu'].includes(x));
          await git('rakkas');const t=G.t;c.rehin=(await yap('emanetci','g_rehin'))[0];bak(G.gelisim.rehin.id==='soba'&&!s.esya.includes('soba')&&G.gelisim.rehin.gun===G.gun+a.vade,'rehin');
          bak(!('g_rehin' in await secenek('emanetci')),'iki rehin');c.geri=(await yap('emanetci','g_geri'))[0];bak(s.esya.includes('soba')&&!G.gelisim.rehin,'geri');
          c.hediye=(await yap('emanetci','g_hediye'))[1];bak(s.guven.sidika===1&&!('g_hediye' in await secenek('emanetci'))&&s.esya.length===3,'hediye');
          await git(null);G.dk=1290;Object.assign(oy,{x:KAPI.ev.x,y:KAPI.ev.y+6});await ilerle(.2);isYap(yakin.fn);await ilerle(1);
          bak(G.gelisim.ev.soba===9&&G.gelisim.ev.kilit===9&&s.esya.join()==='kumas','kurulum '+s.esya);
          bak(Gelisim.evde('soba')&&Gelisim.tahsil()===DENGE.COLLECT_FORCE-a.kilit,'evde');G.evsiz=true;bak(!Gelisim.evde('soba'),'evsiz');G.evsiz=false;
          c.f=G.fiyat;await gecSoz();return c}""")
        f = r['f']
        assert abs(r['soba'] + 5 * f) < .02 and abs(r['kilit'] + 4 * f) < .02 and abs(r['rehin'] - 3 * f) < .02 and abs(r['geri'] + 3.75 * f) < .02, r

        # 6. Soba haftada bir yorgun sabahı siler, şilte kısa uykuyu yormaz, radyo sabah kartına yazar, rehin vadesi dolar.
        r = await pg.evaluate("""async()=>{await hayat(9,1300);void Semt.durum();const g=kur();g.ev={soba:9,radyo:9};g.rehin={id:'kilit',m:3,gun:9};
          const c=[];G.yorgun=true;Gelisim.sabah();c.push(G.yorgun);G.yorgun=true;Gelisim.sabah();c.push(G.yorgun,Gelisim.ilan().startsWith('Radyo · '),g.rehin);
          G.gun=10;Gelisim.sabah();c.push(G.gelisim.rehin);
          // Gerçek gece: 01.30'da yatan şilteyle dinç kalkar.
          g.ev.yatak=9;G.dk=1560;G.t=200;Object.assign(oy,{x:KAPI.ev.x,y:KAPI.ev.y+6});await ilerle(.2);isYap(yakin.fn);await ilerle(1);await sec('u');
          for(let i=0;i<80&&(G.gun<11||!G.akar||G.mesgul);i++){if(Panel.acik){Panel.n=1e6;ciz();Panel.sec(Panel.sc.findIndex(s=>s.id==='yat')>=0?Panel.sc.findIndex(s=>s.id==='yat'):0)}await ilerle(.5)}
          c.push(G.gun,G.yorgun,$('gunOlay').textContent.includes('Radyo'));return c}""")
        assert r[:6] == [False, True, True, {'id': 'kilit', 'm': 3, 'gun': 9}, None, 11] and r[6] is False and r[7], r

        # 7. Üç taraf: yalnız biri; ayrılan silinir ve itibar kaybeder; faydalar; son hafta kapısı bir kere.
        r = await pg.evaluate("""async()=>{await hayat(12,470);kur();await git('rakkas');const s=Semt.durum(),a=ONERI_GELISIM,c={};G.itibar=3;
          const y0=(await secenek('lokanta')),f0=Panel;c.oda=(await yap('kumasci','g_oda'))[0];bak(Gelisim.uye('oda')&&Gelisim.satis(1)===a.oda&&Gelisim.sofra(.4)===0,'oda');
          bak((await secenek('kumasci')).g_kapi.includes('24'),'kapı erken');
          s.esya.push('cark');c.cark=(await yap('emanetci','cark'))[0];
          await git('zemberek');c.sendika=(await yap('lokal','uye'))[0];bak(Gelisim.uye('sendika')&&G.gelisim.taraf.eski.join()==='oda'&&G.itibar===3&&Gelisim.perf(.3)===a.taban&&Gelisim.perf(1.2)===1.2,'sendika '+G.itibar);
          await git('yelkovan');const ar=G.aranma=2;c.idare=(await yap('idare','g_idare'))[0];bak(Gelisim.uye('idare')&&G.aranma===1&&Gelisim.bilet()===0&&!s.iz.includes('z_sendika')&&G.itibar===2,'idare');
          const t=G.t,d=G.dk;await git('zemberek');c.paso=+(G.t-t+(G.dk-d)/60).toFixed(3);
          bak((await secenek('lokal')).uye==='defterden silindin','geri yazılma');await git('yelkovan');
          G.gun=24;G.gelisim.taraf.gun=21;bak((await secenek('idare')).g_kapi.includes('doldurmadı'),'bekleme');G.gelisim.taraf.gun=19;
          const k=kopruUcreti();await yap('idare','g_kapi');bak(Math.abs(kopruUcreti()-k*a.harc)<1e-9&&!('g_kapi' in await secenek('idare')),'harç');
          G.gelisim.taraf={uye:'oda',gun:10,eski:[],kapi:null};await git('rakkas');c.fon=(await yap('kumasci','g_kapi'))[0];bak(!('g_kapi' in await secenek('kumasci')),'fon bir kere');c.f=G.fiyat;return c}""")
        f = r['f']
        assert abs(r['oda'] + 2 * f) < .03 and abs(r['cark'] - .75 * 1.25) < .02 and abs(r['idare'] + 2 * f) < .03 and abs(r['paso']) < .01 and abs(r['fon'] - 8) < .02, r

        # 8. Kanıt: toz gazeteye ya da karakola gider, ikisine birden gitmez.
        r = await pg.evaluate("""async()=>{await hayat(12,600);await git('yelkovan');const s=Semt.durum();s.esya.push('toz');G.itibar=1;G.aranma=0;s.guven.cemile=2;
          const a=(await yap('gazete','g_toz'))[0];bak(G.itibar===3&&G.aranma===1&&!s.esya.includes('toz')&&!('g_ihbar' in await secenek('karakol')),'haber');
          s.esya.push('toz');const b=(await yap('karakol','g_ihbar'))[0];bak(s.guven.cemile===0&&s.iz.includes('toz_ihbar'),'ihbar');return [a,b]}""")
        assert abs(r[0]) < .02 and abs(r[1] - 3) < .02, r

        # 9. Kayıt: gelişim taşınır, bozuk alan reddedilir, alanı olmayan eski kayıt açılır. Dekont ve telefon yazar.
        r = await pg.evaluate("""async()=>{await hayat(12,600);await git('rakkas');Gelisim.xp('el',9);G.gelisim.ev.soba=5;G.gelisim.taraf={uye:'oda',gun:6,eski:['idare'],kapi:null};Semt.durum().tezgah={kez:9,puan:70};
          Dakka.ac('isler');document.querySelector('[data-git=huner]').click();const el=[...document.querySelectorAll('#huner .beceri')].find(b=>b.textContent.includes('El'));el.click();bak(el.classList.contains('secili')&&$('hunerNot').textContent.includes('El 3/5')&&document.querySelectorAll('#huner .goz').length===10,'hüner sayfası');[...document.querySelectorAll('#huner .ev button')][0].click();bak($('hunerNot').textContent.includes('Evde kurulu'),'ev kutusu');const tel=$('telIcerik').innerText;Dakka.kapat();const s=[['a','b'],['son','x']];Gelisim.fis(s);kaydet();
          const k=JSON.parse(localStorage.getItem(KEY)),dene=f=>{const x=structuredClone(k);f(x);localStorage.setItem(KEY,JSON.stringify(x));return !!Kayit.oku();};
          const c=[dene(x=>{}),dene(x=>{x.gelisim.xp.el=-1}),dene(x=>{x.gelisim.ev.masa=3}),dene(x=>{x.gelisim.taraf.uye='parti'}),dene(x=>{x.gelisim.rehin={id:'soba'}}),dene(x=>{delete x.gelisim})];
          localStorage.setItem(KEY,JSON.stringify(k));return [c,tel,s[1]]}""")
        assert r[0] == [True, False, False, False, False, True] and all(x in r[1] for x in ('Beceriler', 'Kıdem', 'kalfa', 'Çanta', 'Soba', 'Esnaf Odası')) and r[2][0] == 'Hüner' and 'Esnaf Odası' in r[2][1], r
        await pg.close(); pg = await sayfa()
        r = await pg.evaluate("async()=>{oyunuAc(kayitOku());await ilerle(.5);return [G.semt,G.gelisim.xp.el,Gelisim.evde('soba'),Gelisim.uye('oda'),Gelisim.kidem('tezgah')]}")
        assert r == ['rakkas', 9, True, True, 2], r
        # 10. Yan sonlar: taraf kapısı ustalığın önündedir; hiçbiri yoksa ay eskisi gibi biter. Dekontta adı yazar.
        r = await pg.evaluate("""async()=>{const c=[];for(const [kapi,kez] of [[null,0],[null,15],['oda',15],['sendika',0],['idare',0]]){await hayat(30,1300);kur();void Semt.durum();Semt.durum().hat={kez,puan:70};Semt.durum().gorulen=['zemberek'];
            G.gelisim.taraf={uye:kapi,gun:10,eski:[],kapi};G.taksit=true;G.kiraTamam=true;G.t=400;const sozler=[];const g=ayKapat();void g;for(let i=0;i<120&&mod!=='son';i++){if(Panel.acik){Panel.n=1e6;ciz();sozler.push(Panel.metin);Panel.sec(0);}await ilerle(.4);}
            const s=[['a','b'],['son','x']];Gelisim.fis(s);c.push([Gelisim.yanSon(),sozler.length,(s[1][1]||'').match(/“(.+)”/)?.[1]||null,mod]);}return c}""")
        assert [x[0] for x in r] == [None, 'usta', 'oda', 'sendika', 'idare'] and all(x[1] == r[0][1] + 2 for x in r[1:]) and all(x[3] == 'son' for x in r) and r[0][2] is None and r[2][2] == 'Çarşının adamı', r
        assert not hata, hata[:3]
        await b.close(); print('Gelişim: beceri, kıdem, çanta, ev, üç taraf, rehin, hediye, kanıt, Hüner sayfası, yan sonlar ve kayıt tamam.')


asyncio.run(main())
