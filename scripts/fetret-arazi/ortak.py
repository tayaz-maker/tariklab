"""FETRET arazi hattı: ortak yollar ve geometri yardımcıları.

Çalışma klasörü FETRET_ARAZI ortam değişkenidir (yoksa ./fetret-arazi-is): indirilen veri ve ara çıktılar orada durur,
depoya girmez. Bütün betikler o klasörde çalışır.
"""
import ctypes, json, os, re, subprocess
from collections import defaultdict
import numpy as np

BETIK = os.path.dirname(os.path.abspath(__file__))
OYUN = os.path.join(BETIK, "..", "..", "public", "games", "fetret")
KOK = os.path.join(OYUN, "veri", "")
IS = os.path.abspath(os.environ.get("FETRET_ARAZI", "fetret-arazi-is"))
os.makedirs(os.path.join(IS, "veri", "ne"), exist_ok=True)
os.chdir(IS)


def derle(ad):
    """C yardımcısını (su.c, agac.c) çalışma klasöründe derler ve yükler."""
    kaynak, hedef = os.path.join(BETIK, ad + ".c"), os.path.join(IS, ad + ".so")
    if not os.path.exists(hedef) or os.path.getmtime(hedef) < os.path.getmtime(kaynak):
        subprocess.run(["gcc", "-O3", "-march=native", "-shared", "-fPIC", "-o", hedef, kaynak, "-lm"], check=True)
    return ctypes.CDLL(hedef)


def halkalar(yol):
    out=[]
    for parca in re.findall(r"M[^M]*",yol):
        m=re.match(r"M\s*(-?[\d.]+)[ ,]+(-?[\d.]+)\s*(.*)$",parca,re.S)
        x,y=round(float(m[1])*10),round(float(m[2])*10); h=[(x,y)]
        govde=m[3]; kom='L'
        for t in re.findall(r"([lLzZ])([^lLzZ]*)",govde):
            s=[round(float(v)*10) for v in re.findall(r"-?\d+(?:\.\d+)?",t[1])]
            for i in range(0,len(s)-1,2):
                if t[0]=='l': x+=s[i]; y+=s[i+1]
                elif t[0]=='L': x,y=s[i],s[i+1]
                h.append((x,y))
        # art arda aynı noktaları at
        g=[h[0]]
        for p in h[1:]:
            if p!=g[-1]: g.append(p)
        if len(g)>1 and g[0]==g[-1]: g.pop()
        out.append(g)
    return out
def yaz(h,kapali=True):
    s=lambda v: ("%g"%(v/10))
    b=f"M{s(h[0][0])} {s(h[0][1])}l"+" ".join(f"{s(b[0]-a[0])} {s(b[1]-a[1])}" for a,b in zip(h,h[1:]))
    return b+("z" if kapali else "")
def zincirler(bol):
    ken=defaultdict(set)
    for k,hs in bol.items():
        for h in hs:
            for i in range(len(h)):
                a,b=h[i],h[(i+1)%len(h)]
                if a!=b: ken[(a,b) if a<b else (b,a)].add(k)
    # düğüm: üç ya da daha çok farklı bölge kenarı
    kom=defaultdict(set)
    cift=defaultdict(set)
    for e,s in ken.items():
        for p in e: kom[p]|=s
        if len(s)==2: cift[tuple(sorted(s))].add(e)
        if len(s)>2: print("uclu",e,s)
    Z=[]
    for (a,b),es in cift.items():
        adj=defaultdict(list)
        for p,q in es: adj[p].append(q); adj[q].append(p)
        kalan=set(es)
        def git(p):
            yolu=[p]
            while True:
                n=[q for q in adj[yolu[-1]] if ((yolu[-1],q) if yolu[-1]<q else (q,yolu[-1])) in kalan]
                if not n: return yolu
                q=n[0]; kalan.discard((yolu[-1],q) if yolu[-1]<q else (q,yolu[-1])); yolu.append(q)
                if len(adj[q])!=2 or len(kom[q])>2: return yolu
        uclar=[p for p in adj if len(adj[p])!=2 or len(kom[p])>2]
        for p in uclar:
            while any(((p,q) if p<q else (q,p)) in kalan for q in adj[p]): Z.append((a,b,git(p)))
        while kalan: 
            e=next(iter(kalan)); Z.append((a,b,git(e[0])))
    return ken,kom,Z
import shapely
from shapely.geometry import Polygon
def pol(yol):
    g=Polygon()
    for h in halkalar(yol) if isinstance(yol,str) else yol:
        if len(h)<3: continue
        p=shapely.make_valid(Polygon([(x/10,y/10) for x,y in h]))
        g=g.symmetric_difference(p)
    return g
