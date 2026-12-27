"""Dört hafta, altı mektup ve iki cevap. Kullanım: python3 test/komsu-yolu.py
Tek tohumla üç ayrı hayat oynar. İlkinde mektup yok, sonraki iki turda
her olayın iki kolu da denenir. G'ye, saate veya oyuncunun konumuna yazmaz.
"""
import argparse
import asyncio
import runpy
from pathlib import Path

from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer

AY = runpy.run_path(str(Path(__file__).with_name('ay.py')))

OYNA = r"""async ([s,tohum,rota])=>{
  elle=true;
  Ses.basla=()=>{};
  __tohum(tohum);
  HATA=s.hata;
  POL={duel:s.duelAcc,cb:s.cb,temel:[
    (ids,a)=>ids.includes('sokak')?(a('kahvede')?'kahvede':'sokak'):undefined,
    ...temel(s)
  ]};
  POL.sira=POL.temel;
  const komsular=['nuri','kadir','vadeci','hatice','recep','muhtar'];
  const yanitlar=Object.fromEntries(komsular.map(k=>[k,[]]));
  const anilar={};
  const secimler=[],ucretler=[];
  function dogrula(ok,ne){
    if(!ok) throw Error(rota+' | '+G.gun+'. gün '+saatYaz(G.dk)+' | '+ne+' | '+
      (G.neden?.[0]||Panel.metin||'')+' | '+fmt(G.t));
  }

  // Toplam kazanç bilek kapışmasını da içeriyor. İşe başlamadan ve bordro
  // geldiğinde okunan kazanç arasındaki fark yalnız kurye ücretini verir.
  let giris;
  const bordro=new MutationObserver(()=>{
    if(!Panel.acik||Panel.kim!==KIM.amir) return;
    if(Panel.sc.some(x=>x.id==='mesai')) giris={kaz:G.ist.kaz,paket:G.ist.paket};
    else if(giris&&/^\d+\/\d+ paket/.test(Panel.metin)){
      ucretler.push({gun:G.gun,kaz:G.ist.kaz-giris.kaz,paket:G.ist.paket-giris.paket});
      giris=null;
    }
  });
  bordro.observe($('pSec'),{childList:true});
  async function panel(){
    for(let i=0;i<360&&!Panel.coz&&!G.bitti;i++) await ad();
    dogrula(Panel.acik&&Panel.coz,'Beklenen panel açılmadı');
    Panel.n=1e6;
    Panel.ciz();
  }
  async function sec(id){
    const dugme=id===undefined?Panel.sc[0]:Panel.sc.find(x=>x.id===id);
    dogrula(dugme&&!dugme.kapali&&!dugme.b.disabled,'Kapalı seçim '+id);
    dugme.b.click();
    await ad(2);
  }
  async function posta(hafta){
    const k=KAPI.mektup;
    dogrula(k,'Mektup durağı yok');
    await git(k.x,k.y);
    for(const kisi of komsular){
      await ad(3);
      dogrula(serbest()&&yakin?.x===k.x&&yakin?.y===k.y,'Kutunun yanına varamadı');
      bas('e');
      await panel();
      const menu=Panel.sc;
      for(const ad of [...komsular,'x']){
        const b=menu.find(x=>x.id===ad);
        dogrula(b,'Menü eksik '+ad);
        if(ad!=='x'&&yanitlar[ad].length===hafta)
          dogrula(b.kapali||b.b.disabled,'Aynı haftada ikinci kez oynanabiliyor '+ad);
      }
      await sec(kisi);
      await panel();
      dogrula(Panel.sc.length===2&&['evet','hayir'].every(id=>Panel.sc.some(x=>x.id===id)),
        'İki yanıt bulunamadı '+kisi);
      const soru=Panel.metin;
      if(hafta>1) dogrula(soru.includes(anilar[kisi]),'Önceki yanıt unutuldu '+kisi);
      const once={t:G.t,dk:G.yasanan,paket:G.ist.paket};
      await sec(rota);
      await panel();
      dogrula(Panel.sc.length===1&&Panel.metin&&soru!==Panel.metin,'Yanıt yok '+kisi);
      const soz=Panel.metin;
      anilar[kisi]=soz;
      await sec();
      for(let i=0;i<360&&!serbest()&&!G.bitti;i++) await ad();
      dogrula(serbest()&&G.akar,'Sokağa dönmedi '+kisi);
      await ad(30);

      // Konuşma esnasındaki doğal saat akışını çıkar. Tam -4 ve +6 da geçerli.
      const etki=G.t-once.t+(G.yasanan-once.dk)/60;
      dogrula(etki>=-4-1e-8&&etki<=6+1e-8,'Kararın saat etkisi sınırı aştı '+kisi+' '+etki);
      dogrula(G.ist.paket===once.paket,'Konuşma teslimat sayısını değiştirdi');
      yanitlar[kisi].push(rota);
      const kayit=JSON.parse(localStorage.getItem(KEY));
      for(const d of [G,kayit]) for(const ad of komsular)
        dogrula(JSON.stringify(d?.hikaye?.[ad]??[])===JSON.stringify(yanitlar[ad]),
          'Yanıt günlüğü değişti '+ad);
      secimler.push({kisi,hafta,soru,soz,etki:+etki.toFixed(6)||0});
    }
  }

  $('basla').click();
  await ad(3); await cevap(); await ad(30);
  for(let g=1;g<=22;g++){
    dogrula(!SADE&&!G.bitti&&G.gun===g&&G.akar&&serbest(),'Beklenen sabah '+g);
    if(rota!=='kontrol'&&[1,8,15,22].includes(g)) await posta(haftaNo());
    await gun(s);
    dur();
    dogrula(!G.neden&&!G.ebediye,'Rota erken bitti');
    if(G.dokum){
      for(let i=0;i<2400&&(mod!=='son'||$('sonAlt').hidden);i++) await ad();
      dogrula(!G.neden&&mod==='son'&&!$('haftaya').hidden,'Hafta tamamlanmadı');
      adimSay=0;
      $('haftaya').click(); await ad(3); await cevap();
    }
  }
  bordro.disconnect();
  dogrula(ucretler.length&&ucretler.reduce((n,b)=>n+b.paket,0)===G.ist.paket,'Eksik bordro');
  if(rota!=='kontrol') dogrula(secimler.length===24&&komsular.every(k=>G.hikaye[k].length===4),
    'Altı hikâye tamamlanmadı');
  return {secimler,gun:G.gun,kol:G.t,paket:G.ist.paket,
          ucret:ucretler.reduce((n,b)=>n+b.kaz,0),vardiya:ucretler.length};
}"""


async def oyna(br,tohum,rota):
    pg=await br.new_page(viewport={'width':640,'height':360},reduced_motion='reduce')
    hatalar=[]
    pg.on('pageerror',lambda e:hatalar.append(str(e)))
    try:
        await pg.add_init_script(AY['TOHUM']+';window.requestAnimationFrame=()=>0')
        await pg.goto(AY['URL'])
        await pg.add_script_tag(content=AY['KOD'])
        sonuc=await asyncio.wait_for(
            pg.evaluate(OYNA,[AY['ROBOT']['karma-usta'],tohum,rota]),timeout=150)
    finally:
        await pg.context.close()
    if hatalar:
        raise AssertionError('\n'.join(hatalar))
    return sonuc


async def ana():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--tohum',type=int,default=1)
    tohum=parser.parse_args().tohum
    print(f'karma-usta · tohum {tohum} · 22 gün ve 4 haftanın mektupları',flush=True)
    turlar={}
    async with async_playwright() as pw:
        br=await pw.chromium.launch()
        try:
            for rota in ['kontrol','evet','hayir']:
                t=turlar[rota]=await oyna(br,tohum,rota)
                k=turlar['kontrol']
                print(f"{rota} · {t['vardiya']} vardiya · {t['paket']} paket "
                      f"({t['paket']-k['paket']:+d}) · ücret {t['ucret']:.3f} sa "
                      f"({t['ucret']-k['ucret']:+.3f}) · {t['gun']}. sabah {t['kol']:.2f} sa",flush=True)
        finally:
            await br.close()

    for a,b in zip(turlar['evet']['secimler'],turlar['hayir']['secimler'],strict=True):
        ad=f"{a['hafta']}. hafta · {a['kisi']}"
        if a['kisi']!=b['kisi'] or a['hafta']!=b['hafta'] or a['soz']==b['soz']:
            raise AssertionError('Yanıtlar ayrışmadı '+ad)
        print(f"{ad} · evet {a['etki']:+g} sa · hayır {b['etki']:+g} sa")
    print('GEÇTİ 24/24 adım, 48/48 yanıt, 36/36 hatıra · tek karar −4 ile +6 saat arasında')


if __name__=='__main__':
    asyncio.run(ana())
