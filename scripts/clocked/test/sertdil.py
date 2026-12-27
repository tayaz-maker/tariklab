"""Sert dil sözlüğü. Her satır gerçek bir oyun satırına bağlı, tekrarsız ve kapatılabilir olmalı."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer

KOK = Path(__file__).resolve().parent.parent
with sync_playwright() as pw:
    b = pw.chromium.launch()
    p = b.new_page()
    hata = []
    p.on('pageerror', lambda e: hata.append(str(e)))
    p.goto((KOK / 'oyun/index.html').as_uri())
    kaynak = ''.join((KOK / 'oyun' / f).read_text(encoding='utf8') for f in ('sozler.js', 'akis.js', 'gece.js', 'veri.js', 'cizim.js', 'oyun.js'))
    s = p.evaluate("""()=>{
      const k=Object.entries(Sert.sozluk), h=new Set(Object.values(SOZ_HAVUZLARI).flat());
      Ayar.deger.sert=false; const temiz=k.every(([a])=>Sert.cevir(a)===a);
      Ayar.deger.sert=true; const sert=k.every(([a,b])=>Sert.cevir(a)===b && a!==b);
      const yasak=new Set([...ELIF_TAKIL,...HATICE_LAF,...KADIR_LAF]);
      return {temiz,sert,tek:new Set(k.map(x=>x[1])).size===k.length,yasak:k.filter(([a])=>yasak.has(a)).length,
        disari:k.map(x=>x[0]).filter(a=>!h.has(a)),adet:k.length};
    }""")
    kayip = [x for x in s['disari'] if x not in kaynak]
    b.close()
assert s['temiz'] and s['sert'] and s['tek'] and not s['yasak'] and not kayip and not hata, (s, kayip, hata)
print(f"GEÇTİ · {s['adet']} sert satır, hepsi oyunda, kapatınca temiz. Elif, Hatice ve Kadir dışarıda.")
