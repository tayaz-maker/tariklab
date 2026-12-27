"""Takvim, tek Chromium sekmesi. Çalıştırma: python3 test/takvim.py

Günler ayrı başlangıç kayıtlarıdır. Kurye gerçek 1/60 adımlarıyla oynar.
Fal sınamasında bağımsız tohumların açtığı yarınki kartlar karşılaştırılır.
"""
import asyncio
from pathlib import Path

from playwright.async_api import async_playwright


KOK = Path(__file__).resolve().parents[1]
URL = (KOK / 'oyun/index.html').as_uri()
TOHUM = (KOK / 'test/denge.py').read_text().split('TOHUM = """')[1].split('"""')[0]

KUR = """()=>{
  elle=true; Ses.basla=()=>{}; HATA=0; __tohum(1);
  window.bak=(ok,ney)=>{if(!ok) throw Error(ney+' · '+G.gun+'. gün · '+G.dk+' dk');};
  window.esit=(x,y,ney)=>bak(Math.abs(x-y)<1e-6,ney+' · '+x+' / '+y);
  window.hazirla=async(gun,ek={})=>{
    Dakka.kapat();
    await oyunuAc({...yeniOyun('Sevgi'),gun,t:90,gost:90,yedi:true,
      yasanan:1440*(gun-1),tohum:6581,...ek});
    await ad(45);
    ciz();
  };
  window.tikla=id=>{
    const b=document.querySelector('[data-islem="'+id+'"]');
    bak(b && !b.disabled,id+' yok veya kapalı');
    b.click();
  };
  window.secim=id=>Panel.sc.find(s=>s.id===id);
  window.yanitla=async id=>{
    const s=id?secim(id):Panel.sc[0];
    bak(Panel.coz && s && !s.kapali,'Panel '+id);
    s.b.click();
    await ad(4);
  };
}"""

KURYE = """async()=>{
  const a=ONERI_TAKVIM;
  await hazirla(1);
  bak(!Takvim.falMenu().length,'Fal erken');
  await git(KAPI.depo.x,KAPI.depo.y);
  bas('e'); await ad(4); await yanitla('mesai');
  const n=G.is.n, crp=G.is.carpan;
  await mesaiOyna(); await ad(4);
  const pk=G.ist.paket, d=G.takvim;
  const pf=clamp(DENGE.PERF_MIN+EK.PERF_PAKET*pk,DENGE.PERF_MIN,DENGE.PERF_MAX);
  const ucret=(DENGE.WAGE_BASE+DENGE.WAGE_BONUS*pf)*crp;
  esit(G.ist.kaz,ucret,'Puan maaşa karıştı');
  bak(d.sikayet && d.puan<d.ham && !Takvim.ekNotu(),'Zil şikâyeti');
  await yanitla();
  Dakka.ac('isler');
  bak($('telIcerik').textContent.includes('Zile basmayın'),'Şikâyet görünmüyor');
  const dk=G.dk, t=G.t;
  tikla('puan_itiraz');
  esit(G.dk-dk,a.itiraz,'İtiraz süresi');
  esit((t-G.t)*60,a.itiraz,'İtiraz bedeli');
  bak(d.puan===d.ham && Takvim.ekNotu() && !document.querySelector('[data-islem="puan_itiraz"]'),
    'İtiraz tekrarlanıyor veya uygulanmadı');
  Dakka.kapat(); await ad(3);
  await git(KAPI.depo.x,KAPI.depo.y); bas('e'); await ad(4);
  bak(secim('ek')?.alt.includes('puan primi'),'Ek işte puan bilgisi');
  await yanitla('ek');
  const is=G.is;
  await mesaiOyna(); await ad(4);
  const ek=DENGE.EXTRA_PAY*(.4+.6*is.bitti/is.n)*is.carpan;
  esit(G.ist.kaz-ucret,ek+a.prim/60,'Ek iş primi');
  bak(kayitOku().takvim.prim===a.prim,'Prim kayıtta yok');
  await yanitla();
  return pk+'/'+n+' paket · tam ücret '+fmt(ucret)+' · yalnız ek işte +'+a.prim+' dk';
}"""

TAKVIM = """async()=>{
  const a=ONERI_TAKVIM;
  await hazirla(a.zamGunu);
  const fiyat=G.fiyat, dk=G.dk, t=G.t, paket={bitti:10,n:10}, ks=[];
  bak(Takvim.ilan().includes('Kurul'),'Zam haberi');
  Takvim.bordro('yevmiye',paket,ks);
  esit(G.t,t,'Yevmiye değişti');
  Takvim.bordro('mesai',paket,ks); Takvim.bordro('mesai',paket,ks);
  esit(G.t-t,DENGE.WAGE_BASE*a.zam,'Zam bir kez ödenmeli');
  esit(G.fiyat,fiyat,'Erken etiket');
  G.gun++; Takvim.sabah(); Takvim.sabah();
  esit(G.fiyat/fiyat,1+a.etiket,'Ertesi sabah etiketi');
  bak(a.etiket>a.zam && Takvim.ilan().includes('Etikete'),'Etiket zammı geçmedi');
  await hazirla(a.bayram-1,{dk:a.aksam-2});
  sureGec(4);
  bak($('bildirim').textContent.includes('Yarın bayram'),'Akşam uyarısı');
  await hazirla(a.bayram,{hikaye:{recep:['evet','evet','hayir']}});
  bak(Takvim.bayram() && Takvim.ilan().includes('Bayram'),'Bayram günü');
  void isYap(depo); await ad(3);
  bak(secim('mesai')?.kapali?.includes('Bayram') && !secim('yevmiye').kapali,'Depo kuralı');
  await yanitla('yevmiye'); await mesaiOyna(); await ad(3); await yanitla();
  sureGec(970-G.dk); void isYap(depo); await ad(3);
  bak(!secim('ek').kapali,'Bayramda ek iş kapalı');
  await yanitla('x');
  Dakka.ac('mesaj');
  const bas=G.t;
  tikla('harclik'); tikla('baris_recep');
  esit((bas-G.t)*60,a.cevap+a.harclik+a.baris,'Bayram süresi ve harçlık');
  bak(!document.querySelector('[data-islem="harclik"],[data-islem="baris_recep"]'),'Çift bayram');
  Dakka.degis('atlas'); document.querySelector('[data-git="ag"]').click();
  bak(document.querySelector('[data-bag="barış"]') && Baglar.duydu('kahveci','baris_recep'),'Kişi ağı güncellenmedi');
  Dakka.kapat(); await ad(3);
  const k=kayitOku();
  bak(k.takvim.baris.recep_kahveci && k.takvim.harclik===a.harclik,'Kayıtta bayram');
  const sonlar=['dagit','baskan','kac'].map(Takvim.soz), s=[];
  Takvim.fis(s);
  bak(sonlar.every(Boolean) && new Set(sonlar).size===3 && s.some(x=>x[0]==='Bayram'),'Üç son veya dekont');
  await hazirla(a.bayram+1);
  bak(!Takvim.bayram(),'Bayram uzadı');
  return 'Zam, ertesi gün etiket, bayram, harçlık, barış, kayıt, üç son';
}"""

FAL = """async()=>{
  const a=ONERI_TAKVIM;
  await hazirla(a.ilk-1);
  bak(!Takvim.falMenu().length,'İlk hafta fal');
  await hazirla(a.ilk);
  void isYap(kahve); await ad(60);
  const h=G.ist.har['Kurşun döktür']||0;
  await yanitla('kursun');
  esit(G.ist.har['Kurşun döktür']-h,a.kursun.dk/60,'Kurşun ücreti');
  bak(secim('fal').kapali && secim('kursun').kapali,'Aynı gün ikinci fal');
  await yanitla('x'); await ad(55);
  Dakka.ac('haber');
  const dk=G.dk;
  tikla('fal_elif');
  esit(G.dk-dk,a.dene,'Elif’e haber süresi');
  Dakka.kapat(); await ad(3);
  bak(kayitOku().takvim.fallar[0].denedi,'Fala inanma kararı kayıtlı değil');
  const sonuc=[];
  for(const tur of ['fal','kursun']) {
    let isabet=0;
    for(let i=1;i<=100;i++) {
      G={...yeniOyun('Fincan'),gun:10,buHafta:[],buAy:[],elifSaat:30,tohum:i*811};
      const tohum=G.tohum;
      Takvim.fal(tur);
      const f=G.takvim.fallar[0];
      bak(tohum===G.tohum && !G.buAy.length && !G.buHafta.length,'Fal olay sırasını değiştirdi');
      G.gun++;
      ajandaKur();
      const dogru=[G.ajanda.buyuk,G.ajanda.kucuk].includes(f.olay);
      f.denedi=true;
      Takvim.sabah(); Takvim.sabah();
      esit(G.elifSaat,30+(dogru?1:-1)*a.pay/60,'Elif’in saati yanlış veya iki kez değişti');
      if(dogru) isabet++;
    }
    bak(isabet>50 && isabet<100,tur+' · '+isabet);
    sonuc.push(tur+' '+isabet+'/100');
  }
  await hazirla(23,{ebediye:{gun:2,is:true,dikkat:0,kasa:0}});
  const t=G.t;
  Takvim.fal('fal');
  esit((t-G.t)*60,a.ozel.fal,'Ebediye tarifesi');
  bak(a.ozel.fal>a.fal.dk && G.takvim.fallar[0].yer,'Özel fal yok');
  Dakka.ac('mesaj'); tikla('harclik_yok'); Dakka.kapat();
  bak(G.takvim.cocuk==='kutladi' && !G.takvim.harclik,'Harçlık vermeme');
  G.ebediye.gun=ONERI_EBEDIYE.gun;
  bak(!Takvim.falMenu().length,'Son gün yarın satılıyor');
  return sonuc.join(' · ')+' · Elif’in saati ve Ebediye';
}"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        hatalar = []
        pg.on('pageerror', lambda hata: hatalar.append(str(hata)))
        await pg.add_init_script(TOHUM)
        await pg.add_init_script('window.requestAnimationFrame=()=>0')
        await pg.goto(URL)
        await pg.add_script_tag(path=str(KOK / 'test/denge_bot.js'))
        await pg.evaluate(KUR)
        for bolum in (KURYE, TAKVIM, FAL):
            print('GEÇTİ ·', await pg.evaluate(bolum), flush=True)
        if hatalar:
            raise RuntimeError(hatalar)
        await b.close()


if __name__ == '__main__':
    asyncio.run(main())
