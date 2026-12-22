# ADDICTED derleyici (depo kökünden çalıştır):
#   SESSIZ=1 python3 src/games/addicted/build.py  ->  dist/index.html    site sürümü, public/games/addicted/index.html ile bayt bayt aynı
#            python3 src/games/addicted/build.py  ->  dist/ADDICTED.html  tek dosyalık çevrimdışı sürüm, titreşimli; siteye konmaz
import os,re,pathlib
sessiz=bool(os.environ.get('SESSIZ'))
os.chdir(pathlib.Path(__file__).resolve().parent)
MODULLER=['ic','sahne','duello','duello-ciz','yerler','sonlar','secim']  # dünya modülünden sonra, arayüzden önce
s=pathlib.Path('src'); t=(s/'index.html').read_text()
live=(s/'live.js').read_text()
tit=(s/'live-sessiz.js') if sessiz else pathlib.Path('../../../docs/addicted/cevrimdisi/live-titresim.js')
yeni=tit.read_text()
live=re.sub(r'/\*TIT-BASLA\*/[\s\S]*?/\*TIT-BITIS\*/', lambda m: yeni, live)
t=t.replace('/*CSS*/',(s/'style.css').read_text()).replace('/*ENGINE*/',(s/'argo.js').read_text()+'\n'+(s/'icerik.js').read_text()+'\n'+(s/'engine.js').read_text()).replace('/*LIVE*/',live).replace('/*WORLD*/',(s/'pix.js').read_text()+'\n'+(s/'pixzemin.js').read_text()+'\n'+(s/'mevsim.js').read_text()+'\n'+(s/'world.js').read_text()+'\n'+'\n'.join((s/f'{m}.js').read_text() for m in MODULLER)).replace('/*UI*/',(s/'ui.js').read_text())
pathlib.Path('dist').mkdir(exist_ok=True); (pathlib.Path('dist')/('index.html' if sessiz else 'ADDICTED.html')).write_text(t)
print(len(t))
