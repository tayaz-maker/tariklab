"""python3 test/fis.py [--ekran DİZİN] — yerel dekont ve kısıtlı çerçeve."""
import argparse
import base64
from pathlib import Path

from playwright.sync_api import sync_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer

URL = (Path(__file__).resolve().parent.parent / 'oyun/index.html').as_uri()
BOY = [(320, 568, 'hafta'), (390, 844, 'olum'), (844, 390, 'ebediye'),
       (720, 800, 'ay'), (1280, 800, 'kule')]

# Kullanıcının panosuna erişilmez. Başarılı yazma ve izin reddi bellekte sınanır.
KUR = r"""(() => {
  window.dene = {yazi:null, izin:true, cizim:[], indir:0};
  Object.defineProperty(navigator,'clipboard',{value:{
    writeText:async t => {
      if(!dene.izin) throw Error('Kapalı');
      dene.yazi=t;
    }
  }});
  document.execCommand=()=>{throw Error('Sistem panosuna erişim denemesi')};
  const tik=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function() {
    if(this.download) dene.indir++;
    return tik.call(this);
  };
  const yaz=CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...d) {
    if(!this.canvas.isConnected && this.canvas.width===1080) {
      const en=this.measureText(t).width;
      const sol=x-(this.textAlign==='right'?en:this.textAlign==='center'?en/2:0);
      dene.cizim.push({t,sol,sag:sol+en,y});
    }
    return yaz.call(this,t,x,y,...d);
  };
})()"""

BAS = r"""async tur => {
  elle=true;
  $('baslik').hidden=true;
  G=yeniOyun('Şükrü Işıkçağıran');
  Object.assign(G,{gun:tur==='hafta'?14:30,dk:1435,t:28,elifSaat:12,
    bitti:true,akar:false,dokum:tur==='hafta',aySonu:tur==='ay',kiraKacan:1});
  G.yasanan=G.gun*1440-440;
  perdeHazirla();
  if(tur!=='olum') {
    Object.assign(G.ist,{kaz:138,calinan:5,kumarEl:10,faiz:12,kazK:1,kayK:1,
      verilen:15,paket:202,imece:4,har:{'Bilek kapışması':45.3}});
  } else G.neden=['Kira ödenirken kolun sıfırlandı.','Bu ay ev sahibin senden uzun yaşadı.'];
  if(tur==='ebediye'||tur==='kule') G.ebediye={gun:7,kasa:5,getiri:3,durdurma:6,yol:'nobet'};
  if(tur==='kule'){
    G.kule={kat:3,son:'dagit',erzak:38,belgeler:['makbuz','zil','liste']};
    for(const id of ['nuri','kadir','muhtar','vadeci','hatice','recep'])
      (G.hikaye??={})[id]=Array(4).fill('hayir');
  }
  let son=false,hata;
  dekont(tur!=='olum').then(()=>son=true,e=>hata=e);
  if(!$('sonAlt').hidden) throw Error('Yazıcı bitmeden kayıt düğmesi açıldı.');
  for(let i=0;i<2500&&!son&&!hata;i++){adim(1/60); await null; await null;}
  if(hata) throw hata;
  if(!son||$('sonAlt').hidden) throw Error('Yazıcı bitmedi.');
  await document.fonts.ready;
  ciz();
  return [...$('kagit').children].map(e=>e.children.length?
    [...e.children].map(q=>q.textContent).join('  '):e.textContent).join('\n');
}"""

OLC = r"""sec => {
  const hata=[];
  for(const e of document.querySelectorAll(sec)){
    const r=e.getBoundingClientRect();
    if(e.hidden||!r.width) continue;
    if(r.x<0||r.right>innerWidth+.5||r.y<0||r.bottom>innerHeight+.5||
       e.scrollWidth>e.clientWidth+1) hata.push(e.id+' taşma');
    if(e.tagName==='BUTTON' && (r.width<40 || r.height<40 ||
      !e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))))
      hata.push(e.id+' düğme');
  }
  return hata;
}"""


def resim_kontrol(p, yazi):
    p.evaluate("()=>$('fisResim').decode()")
    en, boy, cizim = p.evaluate("()=>[$('fisResim').naturalWidth,$('fisResim').naturalHeight,dene.cizim]")
    assert en == 1080 and boy > en
    for satir in cizim:
        assert 60 <= satir['sol'] < satir['sag'] <= en-60 and 140 < satir['y'] < boy-76, satir
    # Sütunların sarılma sırası değişebilir. Her harf tam bir kez basılmalı.
    assert sorted(''.join(''.join(s['t'] for s in cizim).split())) == sorted(''.join(yazi.split()))
    sorun = p.evaluate(OLC, '#fisPencere,#fisKapat,#fisBilgi,#fisRulo')
    assert not sorun, sorun
    assert p.evaluate("""() => {
      const r=$('fisRulo'), img=$('fisResim'), alan=r.getBoundingClientRect();
      const ust=img.getBoundingClientRect();
      r.scrollTop=r.scrollHeight;
      const alt=img.getBoundingClientRect();
      r.scrollTop=0;
      return ust.width>0 && ust.top>=alan.top-1 && ust.left>=alan.left-1 &&
        ust.right<=alan.right+1 && alt.bottom<=alan.bottom+1;
    }""")
    return base64.b64decode(p.locator('#fisResim').get_attribute('src').split(',', 1)[1])


def dene(b, w, h, tur, dizin):
    with b.new_context(viewport={'width':w,'height':h}, has_touch=w<1000,
                       accept_downloads=True) as ctx:
        ctx.add_init_script(KUR)
        hatalar = []
        ctx.on('request', lambda r: hatalar.append(r.url) if r.url.startswith(('http:', 'https:')) else None)
        p = ctx.new_page()
        p.set_default_timeout(6000)
        p.on('pageerror', lambda e: hatalar.append(str(e)))
        p.goto(URL)

        def ekran(ad):
            if dizin:
                p.screenshot(path=dizin / f'{w}x{h}-{tur}-{ad}.png', animations='disabled')

        yazi = p.evaluate(BAS, tur)
        assert 'Şükrü Işıkçağıran' in yazi and 'NaN' not in yazi and 'undefined' not in yazi
        assert not p.evaluate(OLC, '#kagit,#sonAlt,#sonAlt button')
        assert p.locator('#sonAlt button:visible').count() == (5 if tur in ('hafta','ebediye') else 4)
        ekran('fis')
        p.click('#metinKopyala')
        assert p.evaluate('dene.yazi') == yazi
        with p.expect_download() as bilgi:
            p.click('#resimKaydet')
        png = resim_kontrol(p, yazi)
        assert png.startswith(b'\x89PNG\r\n\x1a\n')
        assert bilgi.value.suggested_filename == 'clocked-dekont.png'
        assert bilgi.value.path().read_bytes() == png
        assert p.evaluate('dene.indir') == 1
        ekran('resim')
        if dizin:
            (dizin / f'{tur}.png').write_bytes(png)
        p.keyboard.press('Escape')
        p.wait_for_selector('#fisPencere',state='hidden')
        p.evaluate('dene.izin=false')
        p.click('#metinKopyala')
        p.wait_for_selector('#fisMetin')
        assert p.locator('#fisMetin').input_value() == yazi
        assert p.evaluate("()=>$('fisMetin').selectionEnd-$('fisMetin').selectionStart===$('fisMetin').value.length")
        assert not p.evaluate(OLC, '#fisPencere,#fisKapat,#fisMetin')
        ekran('metin')
        p.click('#fisKapat')
        assert not p.locator('#fisPencere').is_visible()
        assert not hatalar, hatalar
        print(f'{w}×{h} {tur} · PNG, metin ve izin reddi geçti.')


def cerceve(b):
    with b.new_context(viewport={'width':390,'height':844}, has_touch=True) as ctx:
        ctx.add_init_script(KUR)
        p = ctx.new_page()
        p.goto(URL+'?sade=1')
        assert p.locator('#fisPencere,#metinKopyala,#resimKaydet').count() == 0
        p.set_content(f'<iframe width="360" height="790" sandbox="allow-scripts allow-same-origin" src="{URL}"></iframe>')
        f = p.frames[-1]
        yazi = f.evaluate(BAS, 'olum')
        f.click('#resimKaydet')
        resim_kontrol(f, yazi)
        assert f.evaluate('dene.indir') == 0
        assert 'basılı tut' in f.inner_text('#fisBilgi')
        print('Sade kip değişmedi. Çerçevede yalnız önizleme açıldı.')


if __name__ == '__main__':
    sec = argparse.ArgumentParser()
    sec.add_argument('--ekran', type=Path)
    klasor = sec.parse_args().ekran
    if klasor:
        klasor.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        tarayici = pw.chromium.launch()
        try:
            for boy in BOY:
                dene(tarayici, *boy, klasor)
            cerceve(tarayici)
        finally:
            tarayici.close()
