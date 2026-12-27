"""Dosyalar inerken gelen boyut, tuş ve dokunma oyunu kilitlememeli.

Her betik sırayla geciktirilir, o sırada olaylar yollanır. python3 test/acilis.py
"""
import http.server,threading,time,re,sys,functools,random
from playwright.sync_api import sync_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer
from pathlib import Path
K=str(Path(__file__).resolve().parent.parent)
G={'d':{}}
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_GET(self):
        n=self.path.split('/')[-1].split('?')[0]; time.sleep(G['d'].get(n,0));
        try: super().do_GET()
        except Exception: pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=K+'/oyun')); threading.Thread(target=s.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{s.server_port}/index.html'
js=re.findall(r'src="([\w-]+\.js)"',open(K+'/oyun/index.html',encoding='utf8').read()); print(len(js),'dosya')
bul={}
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for i in range(len(js)):
        G['d']={js[i]:.7}
        c=b.new_context(); p=c.new_page(); er=[]; p.on('pageerror',lambda e:er.append((e.stack or str(e))[:300]))
        p.goto(url,wait_until='commit')
        for _ in range(7):
            try: p.evaluate("()=>{dispatchEvent(new Event('resize'));document.dispatchEvent(new Event('visibilitychange'));for(const c of ['Escape','KeyE','KeyM','KeyP','KeyQ'])document.body?.dispatchEvent(new KeyboardEvent('keydown',{code:c,key:c,bubbles:true}));document.getElementById('hi')?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));document.getElementById('basla')?.click()}")
            except Exception: pass
            p.wait_for_timeout(120)
        p.wait_for_timeout(250)
        k=p.evaluate("()=>!!document.getElementById('saatTakildi')")
        if er or k: bul[js[i]]=(k,er[:1]); print(js[i],k,er[:1])
        c.close()
    b.close()
print('GEÇTİ · '+str(len(js))+' betik, 0 kilitlenme' if not bul else str(len(bul))+' sorunlu')
sys.exit(bool(bul))
