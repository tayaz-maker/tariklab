"""Bir tam oyunda yazılan her kaydı ayrı sayfa yüklemesinde açar.

Kayıtları gerçek Storage.setItem çağrılarından, yazıldıkları biçimde alır.
Test her yeniden açılışta aynı anlık görüntüyü program başlamadan geri koyar.
İkinci bir oyun adımı atmadan sayıları ve tamamlanan işlemleri denetler.
"""
import asyncio
from collections import Counter
import json
from pathlib import Path
from runpy import run_path
from playwright.async_api import async_playwright

YOL=run_path(str(Path(__file__).with_name('yollar.py')))
KUR="""(() => {
    if(!window.name) return;
    const [anahtar,deger]=JSON.parse(window.name);
    window.name='';
    localStorage.removeItem('clocked-kayit-1');
    localStorage.removeItem('clocked-kayit-1-kule');
    localStorage.setItem(anahtar,deger);
})()"""

TOPLA="""async ()=>{
  const liste=[], yaz=Storage.prototype.setItem;
  Storage.prototype.setItem=function(anahtar,deger){
    yaz.call(this,anahtar,deger);
    if(anahtar===KEY || anahtar===KEY+'-kule') liste.push([anahtar,deger]);
  };
  await Yol.baslat(1);
  await Yol.kopruye('evet');
  await Yol.ebediye('izin');
  await Yol.kule('izin');
  return liste;
}"""

AC="""async ()=>{
    elle=true; Ses.basla=()=>{};
    const k=kayitOku();
    if(!k || !Kayit.izin()) throw Error('Kayda erişilemedi');
    $(k.bilet?'kuleDon':'devam').click();
    await null; await null; await null;
    if(!G) throw Error('Devam başlamadı');
    const fark=[];
    function bak(ad,x,y){
      if(JSON.stringify(x)!==JSON.stringify(y)) fark.push([ad,x,y]);
    }
    // Borçlar, olaylar ve vardiya dâhil bütün kalıcı sayaçları karşılaştır.
    for(const ad in k){
      if(['mesgul','bilet','risk','konum','sokak','durum','akar','gost'].includes(ad)) continue;
      bak(ad,k[ad],G[ad]);
    }
    if(k.konum) for(const ad of ['x','y','nefes','yon','sersem']) bak('oy.'+ad,k.konum[ad],oy[ad]);
    if(k.risk) {
      if(G.risk) throw Error('Risk beklemede kaldı.');
      const sonuc=kayitOku();
      if(!sonuc || sonuc.risk || sonuc.t!==k.t) throw Error('Bahis ikinci kez düştü.');
    }
    if(Kurtar.durdu) throw Error('Beklenmeyen hata');
    return fark;
}"""

def sinif(k):
    if k.get('risk'):return k['risk']
    if k.get('kule'):return 'Kule'
    if k.get('bilet'):return 'geçiş'
    if k.get('ebediye'):return 'Ebediye'
    if k.get('dokum'):return 'hafta'
    if k.get('is'):return k['is']['tur']
    return 'mahalle'

async def ana():
    async with async_playwright() as p:
        br=await p.chromium.launch()
        try:
            pg=await br.new_page()
            pg.set_default_timeout(90000)
            sorun=[]
            pg.on('pageerror',lambda e:sorun.append(str(e)))
            await pg.add_init_script(YOL['AY']['TOHUM']+';window.requestAnimationFrame=()=>0;'+KUR)
            await YOL['hazirla'](pg)
            kayit=await pg.evaluate(TOPLA)
            sayi=Counter()
            ayrilan=[]
            print(len(kayit),'gerçek kayıt',flush=True)
            for i,(anahtar,x) in enumerate(kayit,1):
                k=json.loads(x)
                tur=sinif(k)
                await pg.evaluate('v=>window.name=JSON.stringify(v)',[anahtar,x])
                await pg.reload(wait_until='domcontentloaded')
                fark=await pg.evaluate(AC)
                if fark or sorun:
                    ayrilan.append((i,tur,k['gun'],k['dk'],str(fark)[:680],sorun))
                    print('FARK',ayrilan[-1],flush=True)
                sayi[tur]+=1
                if i%100==0:print(i,dict(sayi),flush=True)
            assert not ayrilan,ayrilan[:5]
            assert all(sayi[t] for t in ['mahalle','mesai','ek','recep','hafta','Ebediye','geçiş','Kule'])
            print('GEÇTİ ·',len(kayit),'yeniden açılış, 0 fark',dict(sayi),flush=True)
        finally:
            await br.close()
if __name__=='__main__':
    asyncio.run(ana())
