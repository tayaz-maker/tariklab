"""python3 test/mesajlar.py — aynı sabah dört seçim ve bir bülten.
Üretim oyununun panelleri, telefon tuşları, saati ve kayıtları kullanılır.
"""
import asyncio
from pathlib import Path
from runpy import run_path

from playwright.async_api import async_playwright

YOL = run_path(str(Path(__file__).with_name('yollar.py')))
KUR = r"""() => {
  const bak=Yol.izle;
  const bolum=id=>{
    if(!Dakka.acik) Dakka.ac();
    if(Dakka.sayfa!=='ana') $('telAna').click();
    const tus=$('telMenu').querySelector('[data-uygulama="'+id+'"]');
    bak(tus,'Uygulama yok '+id);
    tus.click();
    bak(Dakka.sayfa===id && durak,'Telefon saati durmadı');
  };
  const tus=id=>$('telIcerik').querySelector('[data-islem="'+id+'"]');
  const dene=(id,canli=false)=>{
    const b=tus(id), kol=G.t, zaman=G.yasanan;
    bak(b && !b.disabled,'Kapalı işlem '+id);
    const dk=Number(b.dataset.dk);
    bak(dk>0 && b.innerText.includes(dk+' dk'),'Süre yok '+id);
    b.click();
    if(canli) {
      bak(G.t===kol,'Arama ücreti baştan kesildi');
      for(let i=0;i<dk*60+2;i++) {
        adim(1/60);
        if(i===29) bak(Math.abs(kol-G.t-.5/60)<1e-7,'Hat saniye saniye akmıyor');
      }
    }
    bak(Math.abs(G.yasanan-zaman-dk)<1e-6 && Math.abs((kol-G.t)*60-dk)<1e-6,'Bedel '+id);
    bak(!tus(id) && !$('telSonuc').hidden,'Tekrarlanan işlem '+id);
    const sonra=G.t;
    b.click();
    bak(sonra===G.t,'Eski düğme iki kez ücret aldı');
    return dk;
  };
  window.tel={bolum,tus,dene,bak};
}"""

GUN = r"""async sec=>{
  const {bak,bolum,tus,dene}=tel;
  const s=await Yol.baslat(1);
  const m=G.mesajlar;
  bak(m.posta.kap && !m.posta.pano && !m.posta.etiket,'Mesajın dayanağı yok');
  if(sec==='gec') await bekleDk(m.posta.kap.son+1,G.gun);
  const once=[G.dk,G.t,G.itibar];
  bolum('haber');bolum('rehber');bolum('mesaj');
  for(let i=0;i<60;i++) adim(1/60);
  bak(JSON.stringify(once)===JSON.stringify([G.dk,G.t,G.itibar]),'Gezinti ücretsiz değil');
  if(sec==='ret') dene('ret_kap');
  else if(sec!=='cevapsiz') dene('yanit_kap');
  if(sec==='gec') {
    bak(!m.erzakGun,'Geç mesaj tek başına ödül verdi');
    bolum('rehber');dene('servis',true);
  }
  $('defterKapat').click();
  if(sec==='cevapsiz') {
    const t=G.t+G.yasanan/60,it=G.itibar;
    await bekleDk(m.posta.kap.son+ONERI_MESAJ.ekSure+1,G.gun);
    bak(Math.abs(t-G.t-G.yasanan/60)<1e-6 && G.itibar===it,'Yanıtsız mesaj hesap değiştirdi');
    bolum('mesaj');
    bak(!tus('yanit_kap'),'Süresi dolan mesaja cevap verildi');
    $('defterKapat').click();
  }
  bak(m.posta.kap.durum===sec && m.posta.kap.sonuc,'Yanıt sonucu '+sec);
  await Yol.takvim(s);
  bak(G.gun===2 && !G.bitti && m.posta.etiket,'İlk paket sonrası amir yazmadı');
  bak(G.yedi===(sec==='erken' || sec==='gec'),'Ertesi sabah erzak '+sec);
  const k=kayitOku();
  bak(k.gun===2 && k.yedi===G.yedi && k.mesajlar.posta.kap.durum===sec,'Sabah kaydı');
  return [k.mesajlar,k.yedi];
}"""

PANO = r"""async ()=>{
  const {bak,bolum,dene,tus}=tel;
  await Yol.baslat(1);
  await kapiIs('muhtar',[(i,a)=>a('s')?'s':undefined],G.gun);
  const it=G.itibar;
  bolum('haber');
  bak(!$('telIcerik').innerText.includes(G.ad+' bugün sandığa'),'İzinsiz isim');
  bolum('mesaj');dene('yanit_pano');
  bak(G.itibar===it+ONERI_MESAJ.itibar,'Bağış haberi itibarı');
  bolum('haber');
  bak($('telIcerik').innerText.includes(G.ad+' bugün sandığa'),'İzinli bağış yayımlanmadı');
  bolum('mesaj');bak(!tus('yanit_pano'),'İkinci kez itibar');
  $('defterKapat').click();
  await Yol.kopruye('evet',true);
  bolum('haber');
  bak(!$('telIcerik').innerText.includes('Giriş tarifesi'),'Bülten izinsiz');
  bolum('rehber');
  const dk=dene('duru',true);
  bak(dk===ONERI_MESAJ.kisa*ONERI_TEL.santral,'Ebediye süresi');
  bolum('haber');
  bak($('telIcerik').innerText.includes('Giriş tarifesi'),'Arama bülteni açmadı');
  $('defterKapat').click();
  await Yol.ebediye('izin');
  bak($('kagit').innerText.includes('Dakkafon'),'Dökümde telefon yok');
  $('kuleye').click();
  await ad(60);
  bak(!!G.kule,'Kuleye giriş');
  Dakka.ac('mesaj');
  bak($('telIcerik').innerText.includes('Şebeke yok') &&
      !$('telIcerik').querySelector('[data-islem]'),'Kulede hat açık');
  Dakka.kapat();
}"""


async def ana():
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        sorun = []
        try:
            for sec in ('erken','gec','ret','cevapsiz','pano'):
                pg = await br.new_page(viewport={'width':390,'height':844})
                pg.on('pageerror', lambda e: sorun.append(str(e)))
                await pg.add_init_script(YOL['AY']['TOHUM'])
                await pg.goto(YOL['AY']['URL'])
                await pg.add_script_tag(content=YOL['KOD'])
                await pg.evaluate(KUR)
                if sec == 'pano':
                    await pg.evaluate(PANO)
                else:
                    beklenen = await pg.evaluate(GUN, sec)
                    await pg.reload()
                    await pg.wait_for_function('Sekme.izin()')
                    sonuc = await pg.evaluate("""async ()=>{
                      elle=true; Ses.basla=()=>{};
                      $('devam').click();
                      await null;
                      return [G.mesajlar,G.yedi];
                    }""")
                    assert beklenen == sonuc, (sec,beklenen,sonuc)
                assert not sorun, sorun
                print(sec, 'GEÇTİ',flush=True)
                await pg.context.close()
        finally:
            await br.close()
    print('GEÇTİ · 4 yanıt yolu, kayıt, isim izni, Ebediye tarifesi, Kule')

if __name__ == '__main__':
    asyncio.run(ana())
