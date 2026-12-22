"""8. adım: nehirler ve göller. Akış yükseklikten hesaplanır, büyük nehirlerin yatağı Natural Earth'ten kazınır; bugünün baraj
gölleri alınmaz (1402'de yoktu).
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
import cv2, ctypes, pickle, math
from shapely.geometry import shape, box, LineString
from scipy import ndimage as nd
S=2; W,H_=1600*S,1140*S; OX,OY=-200,-120
H2=json.load(open(KOK+"harita-v2.json"))
nek=pickle.load(open("ne-kara.pkl","rb"))
def ras(g):
    im=np.zeros((H_,W),np.uint8)
    for p in getattr(g,'geoms',[g]):
        if p.is_empty or p.geom_type!='Polygon': continue
        for i,r in enumerate([p.exterior,*p.interiors]):
            cv2.fillPoly(im,[((np.asarray(r.coords)-[OX,OY])*S*256-128).round().astype(np.int32)],0 if i else 1,cv2.LINE_8,8)
    return im
CER=box(-40,-40,1240,940); K=pol(H2['kiyi']); KARA=shapely.union_all([K,nek.difference(CER)])
pickle.dump(KARA,open("kara.pkl","wb"))
kara=ras(KARA)>0
D=cv2.resize(np.load("veri/dem4.npy"),(W,H_),interpolation=cv2.INTER_AREA)
G=lambda a,s: cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
P=lambda lon,lat: ((lon-15)*1200/21*S,(48.4-lat)*75*S)
# --- doğal göller: WorldCover su bileşenleri, bilinen göl noktalarından seçilir; kıyı gölleri (lagün, liman) da alınır
o=np.load("veri/ortu.npy",mmap_mode='r')[int((51-48.4)*500):int((51-33.2)*500),0:14000]
su=(o==80).astype(np.uint8)
GOL=dict(iznik=(40.43,29.53),sapanca=(40.715,30.26),ulubat=(40.17,28.6),manyas=(40.2,27.97),tuz=(38.8,33.35),beysehir=(37.75,31.5),egirdir=(38.05,30.87),hoyran=(38.22,30.87),burdur=(37.73,30.18),acigol=(37.82,29.88),aksehir=(38.52,31.43),eber=(38.63,31.15),salda=(37.55,29.68),sugla=(37.33,32.02),seyfe=(39.2,34.42),van=(38.6,42.6),bafa=(37.5,27.46),koycegiz=(36.92,28.66),marmara=(38.62,28.02),terkos=(41.33,28.6),hazar=(38.48,39.4),bcekmece=(41.05,28.55),kcekmece=(41.0,28.75),ohrid=(41.05,20.72),prespa=(40.9,21.03),kprespa=(40.75,21.1),doyran=(41.21,22.75),kesriye=(40.52,21.3),vegoritida=(40.75,21.79),volvi=(40.68,23.47),koronia=(40.68,23.15),iskodra=(42.17,19.32),yanya=(39.66,20.88),trihonis=(38.57,21.55),vistonida=(41.05,25.11),balaton=(46.83,17.75),razelm=(44.9,28.95),sinoe=(44.6,28.85),yliki=(38.4,23.28),humus=(34.65,36.6),nazik=(38.85,42.3),ercek=(38.66,43.0),cildir=(41.03,43.2),mogan=(39.77,32.79),fertod=(47.8,16.75),amik=(36.33,36.33))
num,lb,st,_=cv2.connectedComponentsWithStats(su,connectivity=8)
kabul=np.zeros(num,bool); yokmu=[]
for ad,(la,lo) in GOL.items():
    y,x=int((48.4-la)*500),int((lo-15)*500); r=22
    p=lb[max(0,y-r):y+r+1,max(0,x-r):x+r+1]; u=np.unique(p[p>0]); 
    if len(u): u=u[np.argmax(st[u,4])]; kabul[u]=True
    else: yokmu.append(ad)
print("bulunamayan göl",yokmu)
kd=cv2.distanceTransform(kara.astype(np.uint8),cv2.DIST_L2,5)/S
buyuk=np.nonzero(st[:,4]>260)[0]
cx=(st[:,0]+st[:,2]/2)/500; cy=(st[:,1]+st[:,3]/2)/500
for b in buyuk[1:]:
    X=int(cx[b]*1200/21*S); Y=int(cy[b]*75*S)
    if 0<=X<W and 0<=Y<H_ and 0<kd[Y,X]<5 and st[b,4]<60000: kabul[b]=True
golham=(kabul[lb]).astype(np.uint8)*255
gol=cv2.resize(golham,(W*2,H_*2),interpolation=cv2.INTER_AREA).astype(np.float32)/255 # 4 px/birim
# Tuz Gölü: tuz çanağı (yazın çıplak): su + çıplak sınıfı birlikte
y0,x0=int((48.4-39.15)*500),int((33.0-15)*500); t=o[y0:y0+350,x0:x0+350]; 
tz=((t==60)|(t==80)|(t==70)).astype(np.uint8); n_,l_,s_,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(tz,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))); 
k_=1+np.argmax(s_[1:,4]); tuz=np.zeros_like(golham); tuz[y0:y0+350,x0:x0+350]=(l_==k_)*255
tuz=cv2.resize(cv2.GaussianBlur(tuz,(0,0),3),(W*2,H_*2),interpolation=cv2.INTER_AREA).astype(np.float32)/255
np.savez_compressed("goller4.npz",gol=(gol*255).astype(np.uint8),tuz=(tuz*255).astype(np.uint8)); print("tuz alanı",tuz.sum()/16)
g2=cv2.resize(gol,(W,H_),interpolation=cv2.INTER_AREA)>0.4
# --- NE nehirleri yatağa yakılır (düz ovada akış doğru yatağı bulsun)
yak=np.zeros((H_,W),np.uint8); izd=lambda c: ((np.asarray(c)[:,:2]-[15,48.4])*[1200/21*S,-75*S])
nl=[]
for ad in('ne_10m_rivers_lake_centerlines','ne_10m_rivers_europe'):
    for f in json.load(open(f"veri/ne/{ad}.geojson"))['features']:
        if not f['geometry']: continue
        g=shape(f['geometry'])
        if not g.intersects(box(15,33.2,43,48.4)) : continue
        if 'Canal' in str(f['properties'].get('featurecla')) or f['properties'].get('name') in('Ferenc Csatorna',): continue
        for l in getattr(g,'geoms',[g]):
            c=izd(l.coords); cv2.polylines(yak,[(c*16).round().astype(np.int32)],False,1,2,cv2.LINE_8,4); nl.append((f['properties'].get('name'),c))
duz=np.clip(1-(cv2.dilate(D,np.ones((9,9)))-cv2.erode(D,np.ones((9,9))))/140,0,1)
Z=np.clip(D,0,None)-yak*(6+45*G(duz,3))
cikis=((~kara)|(cv2.erode(g2.astype(np.uint8),np.ones((3,3)))>0)).astype(np.uint8)
for lon,lat,r in ((33.3,37.6,6),(34.4,39.2,2),(35.27,38.75,3),(33.35,38.75,8)):
    x,y=P(lon,lat); cv2.circle(cikis,(int(x),int(y)),int(r*S),1,-1)
A=dict(np.load("veri/oran2.npz")); ag=0.35+1.6*np.clip(G(A['agac'],20),0,1)
x,y=P(17.05,48.13); ag[int(y)-1:int(y)+2,int(x)-1:int(x)+2]+=90000/9
L=derle("su"); f=lambda a,t:a.ctypes.data_as(ctypes.POINTER(t))
Z=np.ascontiguousarray(Z+G(np.random.default_rng(1).standard_normal((H_,W)),3)*1.5,np.float32); ag=np.ascontiguousarray(ag,np.float32)
yon=np.empty((H_,W),np.int32); bir=np.empty((H_,W),np.float32); dolu=np.empty((H_,W),np.float32)
L.akis(f(Z,ctypes.c_float),f(cikis,ctypes.c_ubyte),f(ag,ctypes.c_float),W,H_,f(yon,ctypes.c_int),f(bir,ctypes.c_float),f(dolu,ctypes.c_float))
# --- çizgiler: baştan aşağı izle
ESIK=520
yon=yon.ravel(); b=bir.ravel(); ck=cikis.ravel()>0
aday=np.nonzero((b>ESIK)&~ck)[0]; ust=np.zeros(W*H_,bool); y_=yon[aday]; ust[y_[y_>=0]]=True
bas=aday[~ust[aday]]; bas=bas[np.argsort(-b[bas])]
gor=np.zeros(W*H_,bool); cizgi=[]
# uzun kol önce: ağza uzaklık
uz=np.zeros(W*H_,np.float32); sr=aday[np.argsort(-b[aday])]
for i in sr:
    j=yon[i]
    if j>=0: uz[i]=uz[j]+math.hypot(i%W-j%W,i//W-j//W)
for i in bas[np.argsort(-uz[bas])]:
    y=[i]; gor[i]=True
    while True:
        j=yon[y[-1]]
        if j<0: break
        y.append(j)
        if gor[j] or ck[j]: break
        gor[j]=True
    if len(y)<14: continue
    a=np.array(y); xy=np.column_stack([(a%W+.5)/S+OX,(a//W+.5)/S+OY]); q=b[a]
    cizgi.append((xy,q))
def duz_(xy,q,s=2.2):
    n=len(xy); r=np.column_stack([nd.gaussian_filter1d(np.r_[2*xy[0,j]-xy[1:,j][::-1],xy[:,j],2*xy[-1,j]-xy[:-1,j][::-1]],s*S/1.2)[n-1:2*n-1] for j in(0,1)]); r[0],r[-1]=xy[0],xy[-1]
    return r[::1],q
cizgi=[duz_(*c,s=1.1) for c in cizgi]
pickle.dump(cizgi,open("nehirler.pkl","wb")); print("nehir çizgisi",len(cizgi),"en büyük",[int(c[1].max()) for c in sorted(cizgi,key=lambda c:-c[1].max())[:8]])
im=np.full((H_,W,3),(150,110,70),np.uint8); g=np.clip(G(D,1)-G(D,4),-80,80)/80; im[kara]=np.clip(205*(1+0.25*g[kara]),0,255)[:,None]
for xy,q in cizgi:
    for i in range(0,len(xy)-1):
        w=max(1,int(round(0.55*math.log10(q[i]/ESIK*2.2)*S))); p0,p1=[tuple(((c-[OX,OY])*S*16).round().astype(int).tolist()) for c in(xy[i],xy[i+1])]
        cv2.line(im,p0,p1,(170,90,30),w,cv2.LINE_AA,4)
im[(cv2.resize(gol,(W,H_),interpolation=cv2.INTER_AREA)>0.4)]=(170,90,30); im[(cv2.resize(tuz,(W,H_),interpolation=cv2.INTER_AREA)>0.5)]=(235,225,235)
cv2.imwrite("nehir.png",cv2.resize(im,(1600,1140),interpolation=cv2.INTER_AREA))
