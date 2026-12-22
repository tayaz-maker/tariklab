# ADDICTED derleyici: SESSIZ=1 python3 src/games/addicted/build.py  ->  src/games/addicted/dist/index.html
# Yayındaki dosya: public/games/addicted/index.html (çıktıyla bayt bayt aynı olmalı)
import os,re,pathlib,sys
if not os.environ.get('SESSIZ'):
    sys.exit('SESSIZ=1 gerekli: repoda yalnız sessiz sürümün kaynağı var.')
os.chdir(pathlib.Path(__file__).resolve().parent)
s=pathlib.Path('src'); t=(s/'index.html').read_text()
live=(s/'live.js').read_text()
if os.environ.get('SESSIZ'):
    live=re.sub(r'/\*TIT-BASLA\*/[\s\S]*?/\*TIT-BITIS\*/', (s/'live-sessiz.js').read_text(), live)
t=t.replace('/*CSS*/',(s/'style.css').read_text()).replace('/*ENGINE*/',(s/'argo.js').read_text()+'\n'+(s/'icerik.js').read_text()+'\n'+(s/'engine.js').read_text()).replace('/*LIVE*/',live).replace('/*WORLD*/',(s/'pix.js').read_text()+'\n'+(s/'pixzemin.js').read_text()+'\n'+(s/'world.js').read_text()+'\n'+(s/'ic.js').read_text()).replace('/*UI*/',(s/'ui.js').read_text())
pathlib.Path('dist').mkdir(exist_ok=True); (pathlib.Path('dist')/'index.html').write_text(t)
print(len(t))
