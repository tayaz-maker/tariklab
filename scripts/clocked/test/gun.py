"""python3 test/gun.py — Saat Günü, tahliye ve zarf. Gerçek gün ve telefon işlemleri."""
import asyncio
from pathlib import Path
from runpy import run_path

from playwright.async_api import async_playwright

YOL = run_path(str(Path(__file__).with_name('yollar.py')))

DENE = r"""async yol=>{
  const s=await Yol.baslat(1), bak=Yol.izle, a=ONERI_GUN;
  const git=async n=>{
    while(G.gun<n && !G.bitti) await Yol.takvim(s);
    await ad(45);
    bak(!G.bitti && G.gun===n,'Gün '+n);
  };
  const dugme=id=>$('defterPencere').querySelector('[data-islem=gun_'+id+']');
  const sec=(id,net)=>{
    if(!Dakka.acik) Dakka.ac('gun');
    const b=dugme(id), t=G.t, an=G.yasanan;
    bak(b && !b.disabled,'İşlem yok '+id);
    const dk=Number(b.dataset.dk);
    bak(dk===a.islem*(G.ebediye?ONERI_TEL.santral:1),'Süre '+id);
    b.click();
    bak(Math.abs(G.t-t+dk/60-net)<1e-6 && Math.abs(G.yasanan-an-dk)<1e-6,'Hesap '+id);
    const bakiye=G.t;
    b.click();
    bak(G.t===bakiye,'Çifte ödeme '+id);
    const kayit=kayitOku();
    bak(kayit && JSON.stringify(kayit.gunDefteri)===JSON.stringify(G.gunDefteri),'Kayıt '+id);
  };
  const kapat=()=>Dakka.kapat();
  Dakka.ac('gun');
  bak(!dugme('katil'),'Erken açıldı');
  kapat();
  await git(8);
  const y=a.akrep;
  sec('katil',-y.pay);
  const d=G.gunDefteri.akrep;
  if(yol==='ayril') {
    sec('birak',0);
    bak(d.grup.son==='ayrildi' && !dugme('katil'),'Ayrılma');
    return;
  }
  if(yol==='kac') {
    const itibar=G.itibar;
    sec('one',0);sec('al',y.pay*a.uyeler);sec('kac',0);
    bak(d.grup.son==='kacti' && G.itibar===Math.max(0,itibar-a.kacis),'Kaçış');
    kapat();
    await git(y.risk);
    bak(!G.evsiz && Baglar.duydu('nuri','akrep_kacis'),'Haber yayılmadı');
    sec('imza',y.tasima);
    bak(G.evsiz && G.kiraTamam && G.yorgun && noktalar.find(n=>n.fn===ev).ad.includes('Kapı önü'),'Tahliye');
    return;
  }
  kapat();
  await git(y.risk);
  sec('itiraz',-y.rapor);
  bak(!G.evsiz && !G.kiraSeri && !dugme('imza'),'İtiraz');
  kapat();
  await git(y.ilk+y.donem);
  sec('ode',-y.pay);sec('al',y.pay*a.uyeler);
  kapat();
  await git(y.dugun);
  sec('taki_ince',-y.ince);
  const z=d.zarflar.find(z=>z.tur==='davet');
  bak(z.h===y.ince && z.az && !z.donus && !dugme('taki_kalin'),'Takı');
  kapat();
  await git(y.dugun+1);
  const t=G.t;
  Gun.sabah();
  bak(z.donus && G.t===t,'Mükerrer zarf');
  await git(y.ilk+2*y.donem);
  sec('ode',-y.pay);
  bak(d.grup.son==='tamam' && !dugme('al') && !dugme('ode'),'Son pay');
  kapat();
  const liste=[['m','']];
  Gun.fis(liste);
  bak(['Saat Günü','Dönüşüm','Takı'].every(ad=>liste.some(k=>k[0]===ad)),'Dekont');
  bak(new Set(['kac','dagit','baskan'].map(Gun.soz)).size===3,'Üç son');
  await Yol.kopruye('evet',true);
  // Aynı hayat Ebediye'de devam eder.
  async function kapi(id,...secimler) {
    const hedef=EB_YER[id];
    for(let i=0;i<2000&&!G.bitti;i++){
      const x=hedef.x-oy.x, y=hedef.y-oy.y;
      if(Math.hypot(x,y)<8) break;
      tus.l=x < -3; tus.r=x > 3; tus.u=y < -3; tus.d=y > 3; await ad();
    }
    dur();await ad(3);
    bak(yakin?.x===hedef.x,'Varılamadı '+id);
    POL.sira=[(i,a)=>a(secimler[0])?secimler.shift():undefined];
    bas('e');await ad(3);await cevap();await ad(30);
    bak(!secimler.length,'Seçilemedi '+secimler);
  }
  await kapi('banka','denetle','x');await kapi('teras','uyu');
  await kapi('kafe','sor','x');
  const e=a.ebediye;
  sec('katil',-e.pay);kapat();
  await kapi('teras','uyu');await kapi('muzayede','iz');
  sec('ode',-e.pay);sec('al',e.pay*a.uyeler);sec('imza',e.tasima);kapat();
  await kapi('teras','uyu');await kapi('matbaa','kopya');
  sec('ode',-e.pay);sec('taki_kalin',-e.kalin);kapat();
  await kapi('teras','uyu');
  const v=G.gunDefteri.ebediye;
  bak(v.grup.son==='tamam' && v.zarflar[0].donus && d.grup.son==='tamam','İki defter');
}"""


async def ana():
    async with async_playwright() as p:
        br = await p.chromium.launch()
        sorun = []
        try:
            pg = await br.new_page()
            pg.on('pageerror', lambda e: sorun.append(str(e)))
            await pg.add_init_script(YOL['AY']['TOHUM']+';window.requestAnimationFrame=()=>0')
            for yol in ('ayril','kac','tamam'):
                await YOL['hazirla'](pg)
                await pg.evaluate(DENE, yol)
                assert not sorun, sorun
                print('GEÇTİ ·', yol, flush=True)
        except Exception as exc:
            print(exc, sorun, flush=True)
            raise
        finally:
            await br.close()


if __name__ == '__main__':
    asyncio.run(ana())
