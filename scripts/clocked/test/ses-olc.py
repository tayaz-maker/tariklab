"""Yerel WebAudio efektlerini tek tek PCM/WAV'a basar.
Kullanım: python3 test/ses-olc.py /tmp/clocked-ses
"""
from pathlib import Path
import sys,base64,wave,array,math
from playwright.sync_api import sync_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer
kok=Path(__file__).resolve()
url=((kok.parents[1] if kok.parent.name=='test' else kok.parent/'clocked')/'oyun/index.html').as_uri()
cikti=Path(sys.argv[1])
cikti.mkdir(exist_ok=True,parents=True)
sesler='tik kalp ode al sec gez yaz kapi paket carp korna siren vur kacir etiket yazici duz can yagmur'.split()
js="""async ([ad,s])=>{
 const oran=24000;
 const c=new OfflineAudioContext(1,Math.round(s*oran),oran);
 window.AudioContext=function(){return c};
 Ses.ac=null;
 Ses.basla();
 if(!Ses.ac) throw Error('WebAudio açılamadı');
 Ses.yagmurG.gain.value=0;
 if (ad==='vur') Ses.vur(true);
 else if(ad==='kacir') Ses.vur(false);
 else if(ad==='yagmur') Ses.yagmurG.gain.value=.041;
 else if(ad==='birlikte') {Ses.kalp();Ses.ode();Ses.carp();Ses.siren();Ses.yaz();Ses.tik();}
 else if(ad==='sonDakika') {Ses.kalp();Ses.bogukluk(true);Ses.tik();Ses.ode();}
 else if(ad==='tramvay') Ses.tramvay();
 else Ses[ad]();
 const d=(await c.startRendering()).getChannelData(0);
 let tek='',zirve=0;
 for(const v of d) {
   if(!Number.isFinite(v)) throw Error(ad);
   zirve=Math.max(zirve,Math.abs(v));
   const q=Math.round(Math.max(-1,Math.min(1,v))*32767);
   tek+=String.fromCharCode(q&255,(q>>8)&255);
 }
 return [btoa(tek),zirve];
}"""
with sync_playwright() as p:
 b=p.chromium.launch()
 pg=b.new_page()
 pg.goto(url);pg.evaluate('elle=true; Ses.muzik=()=>{};Ses.yagmur=()=>{}')
 if pg.evaluate("!!Ses.tramvay"): sesler.append('tramvay')
 sesler+=['sonDakika','birlikte']
 for ad in sesler:
  sn={'duz':3.5,'siren':1.9,'can':2.2,'birlikte':2,'tramvay':2,'yagmur':1}.get(ad,.85)
  data,tepe=pg.evaluate(js,[ad,sn])
  d=base64.b64decode(data)
  with wave.open(str(cikti/(ad+'.wav')),'wb') as w:
   w.setparams((1,2,24000,0,'NONE',''));w.writeframes(d)
  x=array.array('h',d)
  db=lambda x:20*math.log10(max(x,1e-10))
  rms=max(math.sqrt(sum(i*i for i in x[j:j+1200])/1200) for j in range(0,len(x),1200))/32767
  print(f'{ad:12} tepe {db(tepe):6.1f} dBFS | 50 ms etkin {db(rms):6.1f} dBFS')
  assert 0<tepe<1,ad
 b.close()

with sync_playwright() as pw:
 b=pw.chromium.launch()
 pg=b.new_page()
 pg.goto(url)
 pg.evaluate("elle=true; Ses.muzik=()=>{};Ses.yagmur=()=>{}")
 for katman in ['mahalle','gece','kapisma','tehlike','ebediye','kule','dagit','baskan','kac']:
  ham=pg.evaluate("""async ad=>{
   const c=new OfflineAudioContext(1,24000*5,24000);
   window.AudioContext=function(){return c};
   Ses.ac=null; Ses.basla(); Ses.yagmurG.gain.value=0;
   Miks.katman(ad,0);
   for(let i=0;i<20;i++) Miks.cal(i,i*ONERI_SES.vurus);
   const d=(await c.startRendering()).getChannelData(0);
   let s='';
   for(const v of d) {
     if(!Number.isFinite(v)||Math.abs(v)>=1)throw Error(ad);
     let q=Math.round(v*32767);
     s+=String.fromCharCode(q&255,(q>>8)&255);
   }
   return btoa(s);
  }""",katman)
  data=base64.b64decode(ham)
  with wave.open(str(cikti/(katman+'.wav')),'wb') as w:
   w.setparams((1,2,24000,0,'NONE',''));w.writeframes(data)
  tepe=max(map(abs,array.array('h',data)))/32767
  assert tepe>.001
  print(f'{katman:12} müzik {20*math.log10(tepe):6.1f} dBFS')
 pg.reload()
 pg.evaluate('elle=true')
 pg.click('#basla')
 pg.keyboard.press('Escape')
 for id,n in [('muzik',29),('efekt',67)]:
  pg.locator('#'+id+'Ses').fill(str(n))
 pg.reload()
 assert pg.evaluate("[$('muzikSes').value,$('efektSes').value]")==['29','67']
 print('Müzik ve efekt düzeyleri yeniden açılışta korundu.')
 b.close()
