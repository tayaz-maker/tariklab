"""10. adım: kabartma haritasının vektör verisi (veri/harita-kabartma.json): kara, ülkelerin çerçeve dışındaki devamı,
göller, altı sınıf nehir. Yollar onda birlik tam sayılara yuvarlanır.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
import cv2, pickle, gzip, importlib
from shapely.geometry import LineString, box, Point
from skimage import measure
from scipy import ndimage as nd
H=json.load(open(KOK+"harita-v2.json")); KARA=pickle.load(open("kara.pkl","rb"))
CER=box(-40,-40,1240,940); SAYFA=box(-200,-120,1400,1020); SX,SY=-200,-120
def tam(c): return [(round(x*10),round(y*10)) for x,y in c]
def sade(h):
    g=[h[0]]
    for p in h[1:]:
        if p!=g[-1]: g.append(p)
    if len(g)>1 and g[0]==g[-1]: g.pop()
    return g
def yol(g,tol=0,enaz=0.25):
    out=[]
    for p in sorted(shapely.get_parts(g),key=lambda p:-p.area):
        if p.geom_type!='Polygon' or p.area<enaz: continue
        if tol: p=p.simplify(tol)
        for r in [p.exterior,*p.interiors]:
            h=sade(tam(r.coords)); 
            if len(h)>2: out.append(yaz(h))
    return "".join(out)
# kara: çerçeve içinde oyunun kıyısı, dışında Natural Earth (hafif sadeleştirilmiş)
P={k:pol(v['yol']) for g in('iller','ulkeler') for k,v in H[g].items()}
IC=shapely.union_all([*P.values(),pol(H['kiyi'])],grid_size=0.1)
DIS=shapely.union_all([p.simplify(0.35) for p in shapely.get_parts(KARA.difference(CER))]).intersection(SAYFA)
kara=shapely.union_all([IC,DIS],grid_size=0.1)
kara=shapely.union_all([Polygon(p.exterior,[r for r in p.interiors if Polygon(r).area>1.2]) for p in shapely.get_parts(kara) if p.area>0.35])
print("kara parça",len(shapely.get_parts(kara)),"köşe",shapely.get_num_coordinates(kara))
# dış ülkeler: etiket ızgarasından, yumuşatılmış
z=np.load("etiket.npz"); et=z['et']; adlar=list(H['iller'])+list(H['ulkeler'])
i=nd.distance_transform_edt(et==0,return_distances=False,return_indices=True); L=et[tuple(i)]
dis={}; HALKA=SAYFA.difference(CER)
kon=shapely.intersection(kara,HALKA)
for n,k in enumerate(adlar,1):
    m=(L==n)
    if not m.any(): continue
    b=P[k].bounds
    if b[0]>-39 and b[1]>-39 and b[2]<1239 and b[3]<939: continue
    mm=np.pad(m,1,mode='edge').astype(np.float32); cs=measure.find_contours(np.pad(cv2.GaussianBlur(mm,(0,0),1.2),1),0.5); pp=[]
    g=Polygon()
    for c in cs:
        if len(c)<8: continue
        q=Polygon(np.column_stack([(c[:,1]-1.5)/2+SX,(c[:,0]-1.5)/2+SY])).buffer(0); g=g.symmetric_difference(q)
    ana_kara=[p for p in shapely.get_parts(kon) if p.area>2]
    g=shapely.intersection(g.simplify(0.4).buffer(0.3),shapely.union_all(ana_kara),grid_size=0.1)
    # yalnız ülkeyle bağlantılı kara (İtalya, Kafkas ötesi adalar değil)
    komsu=P[k].buffer(1.5); g=shapely.union_all([p for p in shapely.get_parts(g) if p.geom_type=='Polygon' and p.area>1.5 and (p.intersects(komsu))])
    if g.is_empty: continue
    if k=='trabzon': g=g.intersection(box(-300,384,1302,2000))  # Gürcistan Trabzon'un değildir: boyasız kalır
    if k=='altinordu':
        # Kuban ve Çerkez kıyısı: çerçevenin içinde hiçbir gücün çokgeninde değildir; Altın Orda'nın devamıdır
        bos=shapely.difference(shapely.intersection(kara,CER,grid_size=0.1),shapely.union_all([*P.values()],grid_size=0.1),grid_size=0.1)
        ek=[p for p in shapely.get_parts(bos) if p.geom_type=='Polygon' and p.area>40 and p.centroid.x>1000 and p.centroid.y<330]
        print("  boş parça",[(round(p.area),[round(v) for v in p.bounds]) for p in ek])
        g=shapely.union_all([g,*[p.buffer(0.35) for p in ek]],grid_size=0.1).intersection(kara.buffer(0.3))
    dis[k]=yol(g,0,1.5); print(k,round(g.area),len(dis[k]))
# göller
gz=np.load("goller4.npz"); gm=gz['gol'].astype(np.float32)/255
m2=np.zeros((1140*4,1600*4),np.uint8)
for p in shapely.get_parts(kara):
    for j,r in enumerate([p.exterior,*p.interiors]): cv2.fillPoly(m2,[((np.asarray(r.coords)-[SX,SY])*4*16-8).round().astype(np.int32)],0 if j else 1,cv2.LINE_8,4)
gm*=cv2.erode(m2,np.ones((3,3)))
g=Polygon(); 
for c in measure.find_contours(np.pad(cv2.GaussianBlur(gm,(0,0),1.3),1),0.5):
    if len(c)<10: continue
    q=Polygon(np.column_stack([(c[:,1]-0.5)/4+SX,(c[:,0]-0.5)/4+SY])).buffer(0)
    if q.area>0.5: g=g.symmetric_difference(q)
KIYI=shapely.union_all([p.exterior for p in shapely.get_parts(kara)])
def kiyida(p):
    # oyunun kıyısı ile yükseklik verisinin kıyısı arasında kalan deniz artığı: kıyıya yapışık ve ince uzun
    ince=4*3.1416*p.area/max(p.length,1e-6)**2
    return p.distance(KIYI)<1.6 and (p.area<26 or ince<0.30)
_t=[p for p in shapely.get_parts(g) if p.area>0.7 and not (p.centroid.x>840 and p.centroid.y<25)]
goller=shapely.union_all([p for p in _t if not kiyida(p)]); print("kıyı artığı atılan",sum(kiyida(p) for p in _t),"/",len(_t))
print("göl",len(shapely.get_parts(goller)),round(goller.area)); GY=yol(goller,0.12,0.6)
# nehirler: birikime göre altı sınıf
NEH=pickle.load(open("nehirler.pkl","rb")); ES=[520,1300,4200,14000,50000,200000]
sn=[[] for _ in ES]; top=0
for xy,q in NEH:
    k=np.searchsorted(ES,q,side='right')-1; k=np.maximum(k,0); a=0
    while a<len(xy)-1:
        b=a+1
        while b<len(xy)-1 and k[b]==k[a]: b+=1
        c=LineString(xy[a:b+1]).simplify(0.16); 
        if c.length>0.8:
            h=sade(tam(c.coords)); 
            if len(h)>1: sn[k[a]].append(yaz(h,False)); top+=len(h)
        a=b
print("nehir köşe",top,[len(s) for s in sn])
out=dict(surum=1,sayfa=[-200,-120,1600,1140],kara=yol(kara,0,0.35),dis=dis,goller=GY,nehirler=["".join(s) for s in sn],nehirEsik=ES)
b=json.dumps(out,ensure_ascii=False,separators=(",",":")).encode(); open(KOK+"harita-kabartma.json","wb").write(b)
print({k:(len(v) if isinstance(v,str) else sum(len(x) for x in (v.values() if isinstance(v,dict) else v)) if k in('dis','nehirler') else v) for k,v in out.items()}, len(b), len(gzip.compress(b,9)))
