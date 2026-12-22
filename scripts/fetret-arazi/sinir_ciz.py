"""6. adım: etiket ızgarasından ortak kenarlı çokgenler. Sınır yayları bir kez yumuşatılır, iki bölge aynı köşeleri paylaşır;
sonuçtaki komşuluk oyun verisiyle (oyun_verisi.json) karşılaştırılır.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
import cv2, pickle
from collections import defaultdict
from shapely.geometry import LineString, box, Point
from shapely.ops import polygonize
from scipy import ndimage as nd
S=2; W,H_=1600*S,1140*S; OX,OY=-200,-120
H=json.load(open(KOK+'harita-v2.json')); O=json.load(open(KOK+'oyun_verisi.json'))
adlar=list(H['iller'])+list(H['ulkeler'])
z=np.load("etiket.npz"); et=z['et']; kara=z['kara']
# denize ve etiketsiz karaya en yakın etiket: sınır çizgisi kıyıyı aşarak kesin kessin
i=nd.distance_transform_edt(et==0,return_distances=False,return_indices=True); L=et[tuple(i)]
# küçük lekeler: 3x3 çoğunluk
def cogunluk(L,n=2):
    for _ in range(n):
        en=np.zeros(L.shape,np.float32); y=L.copy()
        for k in range(1,len(adlar)+1):
            m=(L==k); 
            if not m.any(): continue
            b=cv2.blur(m.astype(np.float32),(5,5)); s=b>en; y[s]=k; en[s]=b[s]
        L=y
    return L
L=cogunluk(L)
Hh,Ww=L.shape
# köşe ızgarasında kenarlar
kenar=defaultdict(list)
dy,dx=np.nonzero(L[:,1:]!=L[:,:-1])  # dikey kenar: köşe (x+1,y)-(x+1,y+1)
for y,x in zip(dy.tolist(),dx.tolist()): a,b=(x+1,y),(x+1,y+1); kenar[a].append(b); kenar[b].append(a)
dy,dx=np.nonzero(L[1:]!=L[:-1])
for y,x in zip(dy.tolist(),dx.tolist()): a,b=(x,y+1),(x+1,y+1); kenar[a].append(b); kenar[b].append(a)
dugum={p for p,q in kenar.items() if len(q)!=2}
gor=set(); zin=[]
def k_(a,b): return (a,b) if a<b else (b,a)
for p in list(dugum)+list(kenar):
    for q in kenar[p]:
        if k_(p,q) in gor: continue
        if p not in dugum and any(True for _ in ()): continue
        yolu=[p,q]; gor.add(k_(p,q))
        while yolu[-1] not in dugum and yolu[-1]!=yolu[0]:
            a,b=yolu[-2],yolu[-1]; n=[r for r in kenar[b] if r!=a]
            n=[r for r in n if k_(b,r) not in gor]
            if not n: break
            gor.add(k_(b,n[0])); yolu.append(n[0])
        zin.append(yolu)
izin={tuple(c) for c in z['izin'].tolist()}
_il=set(H['iller']); _kom={tuple(sorted(c)) for c in O['komsuluk']}
_say={tuple(sorted((s_,x))) for s_,v in O['saraylar'].items() for x in v.get('komsu',[]) if x not in v.get('denizle',[])}
def izinli(c):
    a,b=adlar[c[0]-1],adlar[c[1]-1]; k=tuple(sorted((a,b)))
    if a in _il and b in _il: return k in _kom
    if (a in O['saraylar'] and b in _il) or (b in O['saraylar'] and a in _il): return k in _say
    return c in izin
def yanlar(yolu):
    (x0,y0),(x1,y1)=yolu[len(yolu)//2-1],yolu[len(yolu)//2]
    if x0==x1: y=min(y0,y1); a,b=L[y,x0-1],L[y,x0]
    else: x=min(x0,x1); a,b=L[y0-1,x],L[y0,x]
    return (int(min(a,b)),int(max(a,b)))
# İzin verilmeyen kısa temas (dört bölgenin buluştuğu yerde iki düğüm): iki düğüm tek noktaya toplanır
grup={}; kal=[]
def kok(p):
    while grup.get(p,p)!=p: p=grup[p]
    return p
enuz=defaultdict(int)
for y in zin: c=yanlar(y); enuz[c]=max(enuz[c],len(y)-1)
for y in zin:
    c=yanlar(y)
    if y[0]!=y[-1] and ((not izinli(c) and len(y)-1<=9*S) or (len(y)-1<=4*S and enuz[c]>len(y)-1)):
        grup.setdefault(y[0],y[0]); grup.setdefault(y[-1],y[-1]); grup[kok(y[0])]=kok(y[-1]); print("topla",adlar[c[0]-1],adlar[c[1]-1],(len(y)-1)/S)
    else:
        if not izinli(c) and kara[tuple(np.array(y[len(y)//2])[::-1])]: print("İZİNSİZ UZUN",adlar[c[0]-1],adlar[c[1]-1],(len(y)-1)/S,(y[0][0]/S+OX,y[0][1]/S+OY))
        kal.append(y)
tasi={}
for k in {kok(p) for p in grup}:
    g_=[p for p in grup if kok(p)==k]; o=tuple(np.mean(g_,axis=0))
    for p in g_: tasi[p]=o
def uc(y):
    y=list(y)
    for i in(0,-1):
        if y[i] in tasi: y[i]=tasi[y[i]]
    return y
zin=[uc(y) for y in kal]
print("zincir",len(zin),"düğüm",len(dugum))
def duzle(p,sig):
    p=np.asarray(p,float)/S+[OX,OY]
    kapali=np.allclose(p[0],p[-1])
    # eşit aralık
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
    n=max(3,int(s[-1]/0.4)); t=np.linspace(0,s[-1],n); q=np.column_stack([np.interp(t,s,p[:,0]),np.interp(t,s,p[:,1])])
    h=sig/(s[-1]/(n-1))
    if kapali: r=nd.gaussian_filter1d(q[:-1],h,axis=0,mode='wrap'); r=np.vstack([r,r[:1]])
    else:
        # uçlar sabit: noktasal yansıtma
        r=np.column_stack([nd.gaussian_filter1d(np.r_[2*q[0,j]-q[1:,j][::-1],q[:,j],2*q[-1,j]-q[:-1,j][::-1]],h)[n-1:2*n-1] for j in(0,1)])
        r[0],r[-1]=q[0],q[-1]
    g=LineString(r).simplify(0.13)
    return g
hatlar=[duzle(z_,1.7) for z_ in zin if len(z_)>2]
# kara: eski çokgenlerin birleşimi (kıyı aynen), ince yarıklar kapalı
P={k:pol(v['yol']) for g in('iller','ulkeler') for k,v in H[g].items()}
U=shapely.union_all(list(P.values()),grid_size=0.1)
kapali=U.buffer(0.3,join_style='mitre').buffer(-0.3,join_style='mitre')
yarik=shapely.union_all([p for p in shapely.get_parts(shapely.difference(kapali,U,grid_size=0.1)) if p.area<3 and p.buffer(-0.35).is_empty])
KARA=shapely.union(U,yarik,grid_size=0.1)
KARA=shapely.union_all([Polygon(p.exterior,[r for r in p.interiors if Polygon(r).area>2.5]) for p in shapely.get_parts(KARA) if p.area>0.8],grid_size=0.1)
print("kara",U.area,KARA.area,len(shapely.get_parts(KARA)))
nek=pickle.load(open("ne-kara.pkl","rb"))
CER=box(-40,-40,1240,940); SAYFA=box(-200,-120,1400,1020)
dis=shapely.intersection(shapely.difference(nek,CER),SAYFA,grid_size=0.1)
def cozum(kara_g,cerceve):
    """Hatlar ve kıyı 0,1 birimlik ızgarada düğümlenir; yüzler etiketlenir; her etiketin çokgeni ortak kenarlarla kurulur."""
    cz=shapely.union_all([*hatlar,kara_g.boundary],grid_size=0.1)
    yuz=[f for f in polygonize(cz) if shapely.contains_properly(kara_g.buffer(0.02),f.representative_point())]
    # yüz etiketi: raster çoğunluğu
    lab=[]
    for f in yuz:
        x0,y0,x1,y1=f.bounds; 
        X=np.arange(int((x0-OX)*S),int((x1-OX)*S)+1); Y=np.arange(int((y0-OY)*S),int((y1-OY)*S)+1)
        gx,gy=np.meshgrid(X,Y); px,py=(gx.ravel()+.5)/S+OX,(gy.ravel()+.5)/S+OY
        ic=shapely.contains_xy(f.buffer(-0.15) if f.area>4 else f,px,py)
        if ic.any():
            v=L[np.clip(gy.ravel()[ic],0,Hh-1),np.clip(gx.ravel()[ic],0,Ww-1)]
        else:
            r=f.representative_point(); v=np.array([L[min(Hh-1,int((r.y-OY)*S)),min(Ww-1,int((r.x-OX)*S))]])
        lab.append(int(np.bincount(v).argmax()))
    return yuz,lab
yuz,lab=cozum(KARA,CER)
print("yüz",len(yuz))
def kenarlar(f):
    for r in [f.exterior,*f.interiors]:
        c=[(round(x*10),round(y*10)) for x,y in r.coords]
        for a,b in zip(c,c[1:]):
            if a!=b: yield k_(a,b)
sahip=defaultdict(list)
for i_,f in enumerate(yuz):
    for e in kenarlar(f): sahip[e].append(i_)
uzn=lambda e: ((e[0][0]-e[1][0])**2+(e[0][1]-e[1][1])**2)**.5/10
# küçük kopuk parçalar: aynı etiketli büyük yüze değmiyorsa ve <9 birim² ise en uzun ortak kenarlı komşuya katılır
for tur in range(6):
    n=0
    kom=[defaultdict(float) for _ in yuz]
    for e,s in sahip.items():
        if len(s)==2: kom[s[0]][s[1]]+=uzn(e); kom[s[1]][s[0]]+=uzn(e)
    # etiket bileşenleri
    bil=[-1]*len(yuz); boy=[]
    for i_ in range(len(yuz)):
        if bil[i_]>=0: continue
        y=[i_]; bil[i_]=len(boy); t=0
        while y:
            a=y.pop(); t+=yuz[a].area
            for b in kom[a]:
                if bil[b]<0 and lab[b]==lab[a]: bil[b]=len(boy); y.append(b)
        boy.append(t)
    for i_ in range(len(yuz)):
        if boy[bil[i_]]<9 and kom[i_]:
            oy=defaultdict(float)
            for b,u in kom[i_].items():
                if bil[b]!=bil[i_]: oy[lab[b]]+=u
            if oy: lab[i_]=max(oy,key=oy.get); n+=1
    print("birleştirilen",n)
    if not n: break
def cokgen(k):
    """Etiketin sınır kenarları → kapalı halkalar (tam sayı köşe)."""
    es=set()
    for i_,f in enumerate(yuz):
        if lab[i_]!=k: continue
        for e in kenarlar(f): es^={e}
    adj=defaultdict(list)
    for a,b in es: adj[a].append(b); adj[b].append(a)
    hal=[]
    while es:
        a,b=next(iter(es)); es.discard((a,b)); y=[a,b]
        while y[-1]!=y[0]:
            c=y[-1]; ad=[q for q in adj[c] if k_(c,q) in es]
            if not ad: raise SystemExit("açık halka %s"%adlar[k-1])
            if len(ad)>1:
                p=y[-2]; v=np.subtract(c,p); ad.sort(key=lambda q: np.arctan2(v[0]*(q[1]-c[1])-v[1]*(q[0]-c[0]),np.dot(v,np.subtract(q,c))))
            es.discard(k_(c,ad[0])); y.append(ad[0])
        hal.append(y[:-1])
    return hal
B={k:cokgen(n) for n,k in enumerate(adlar,1)}
pickle.dump((B,yuz,lab),open("bolge.pkl","wb"))
ken,kom,Z=zincirler(B)
print("zincir",len(Z),"köşe",sum(len(h) for b in B.values() for h in b))
cift={tuple(sorted(e)) for a,b,_ in Z for e in [(a,b)]}
bek={tuple(sorted(c)) for c in O['komsuluk']}; il=set(H['iller'])
geo={c for c in cift if c[0] in il and c[1] in il}
uz=defaultdict(float)
for a,b,c in Z: uz[tuple(sorted((a,b)))]+=sum(((p[0]-q[0])**2+(p[1]-q[1])**2)**.5 for p,q in zip(c,c[1:]))/10
print("il-il fazla",[(c,round(uz[c],1)) for c in geo-bek],"eksik",bek-geo)
for s,v in O['saraylar'].items():
    g={a if b==s else b for a,b in cift if s in(a,b)}&il; b={x for x in v.get('komsu',[]) if x not in v.get('denizle',[])}
    if g!=b: print("saray",s,"fazla",[(x,round(uz[tuple(sorted((x,s)))],1)) for x in g-b],"eksik",b-g)
for g in('iller','ulkeler'):
    for k,v in H[g].items():
        p=pol(B[k])
        for s in('sehir','merkez','etiket'):
            q=v.get(s); 
            if q is None: continue
            q=q['nokta'] if isinstance(q,dict) else q
            if not p.contains(Point(q)): print("dışarıda",k,s,q,round(p.distance(Point(q)),2))
print({k:len(v) for k,v in B.items() if len(v)>3})
