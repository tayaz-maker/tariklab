"""5. adım: eski sınırlar araziye oturtulur. Bölgeler çekirdeklerinden yayılır; yayılmanın bedeli sırtta ve nehirde
yükselir, sınır oralarda durur. Üç bölgenin buluştuğu yerler ve dar geçitler yumuşak kilitlidir: komşuluk değişmez.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
import cv2, ctypes, pickle
from shapely.geometry import shape, box
from scipy import ndimage as nd
S=2; W,H_=1600*S,1140*S; OX,OY=-200,-120
H=json.load(open(KOK+'harita-v2.json'))
adlar=list(H['iller'])+list(H['ulkeler'])
P={k:pol(v['yol']) for g in('iller','ulkeler') for k,v in H[g].items()}
def ras(g,deger=1,hedef=None,tip=np.int32):
    im=np.zeros((H_,W),np.uint8) if hedef is None else hedef
    for p in getattr(g,'geoms',[g]):
        if p.is_empty: continue
        for i,r in enumerate([p.exterior,*p.interiors]):
            c=((np.asarray(r.coords)-[OX,OY])*S*256-128).round().astype(np.int32)
            cv2.fillPoly(im,[c],0 if i else deger,cv2.LINE_8,8)
    return im
E=np.zeros((H_,W),np.int32)
for n,k in enumerate(adlar,1): E[ras(P[k])>0]=n
# NE karası (sayfa geneli, çerçeve dışında)
def ne(ad):
    d=json.load(open(f"veri/ne/{ad}.geojson"))
    out=[]
    for f in d['features']:
        g=shape(f['geometry'])
        if g.intersects(box(14,32,44,50)): out.append(shapely.make_valid(g).intersection(box(14.5,32.8,43.6,48.8)))
    return shapely.union_all(out)
izd=lambda g: shapely.transform(g,lambda a: np.column_stack([(a[:,0]-18.5)*1200/21,(46.8-a[:,1])*75]))
nek=izd(shapely.union_all([ne('ne_10m_land'),ne('ne_10m_minor_islands')]))
pickle.dump(nek,open("ne-kara.pkl","wb"))
CER=box(-40,-40,1240,940)
K=pol(H['kiyi'])
disari=nek.difference(CER)
kara=(ras(K)|ras(disari))>0
# Eski veride Karadeniz'in kuzeyinde ve doğusunda artakalan şerit "macaristan" sayılmıştı (Kuban, Azak, Boğdan'ın kuzeyi):
# boşaltılır, yayılma onu Boğdan ile Altın Orda'ya verir.
nm=adlar.index('macaristan')+1
xs=(np.arange(W)+.5)/S+OX; ys=(np.arange(H_)+.5)/S+OY
dogu_=(xs[None,:]>545)|((xs[None,:]>455)&(ys[:,None]<-2))
E[(E==nm)&dogu_]=0
ana=E>0
su=dict(np.load("veri/su2.npz")); D=cv2.resize(np.load("veri/dem4.npy"),(W,H_),interpolation=cv2.INTER_AREA)
G=lambda a,s: cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
nehir=np.clip(np.log10(su['bir']/500)/1.8,0,1); nehir=cv2.dilate(nehir.astype(np.float32),np.ones((3,3)))
sirt=np.clip((D-G(D,7))/170,0,1)*0.75+np.clip((D-G(D,2.5))/60,0,1)*0.45
g=np.random.default_rng(1402); gr=sum(G(g.standard_normal((H_,W)).astype(np.float32),s)*s*w for s,w in((3,.5),(8,1),(20,1.4)))
gr/=gr.std()
mal=np.clip(1+9*nehir+4.5*sirt+0.55*gr,0.35,None).astype(np.float32)
# çekirdek: sınırdan uzak iç kısım + şehir ve ad çevresi
cek=np.zeros((H_,W),np.int32)
WMAX=11*S; KEN={}
kom_ic=np.zeros((H_,W),np.float32)
for n,k in enumerate(adlar,1):
    m=(E==n)
    # yalnız kara sınırına uzaklık: denize/çerçeveye bakan kenar çekirdeği daraltmasın
    bas=ana&~m
    uz=cv2.distanceTransform((~bas).astype(np.uint8),cv2.DIST_L2,5)
    en=np.percentile(uz[m],97)
    r=min(WMAX,0.55*en)
    KEN[n]=(uz,r)
# Kilit: üç bölgenin buluştuğu düğümlerin çevresi ve iki sınırın yan yana gittiği dar koridorlar eski yerinde kalır
# (komşuluklar değişmesin). Kilit içinde her bölgenin eski toprağı çekirdektir.
def dugumler(E):
    y=[]
    a=E[:-1,:-1];b=E[:-1,1:];c=E[1:,:-1];d=E[1:,1:]
    k=np.sort(np.stack([a,b,c,d]),axis=0); f=(np.diff(k,axis=0)!=0).sum(0)+1; f=f-(k[0]==0)
    return np.argwhere(f>=3)
kilit=np.zeros((H_,W),np.uint8)
EF=E.copy(); i_=nd.distance_transform_edt(E==0,return_distances=False,return_indices=True); EF=np.where(kara,E[tuple(i_)],0)
for y_,x_ in dugumler(EF): cv2.circle(kilit,(int(x_)+1,int(y_)+1),int(1.5*S),1,-1)
for n in range(1,len(adlar)+1):
    m=(E==n).astype(np.uint8); el=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(6*S*2+1,6*S*2+1))
    ince=m&~cv2.morphologyEx(m,cv2.MORPH_OPEN,el)
    ic_=cv2.distanceTransform(ana.astype(np.uint8),cv2.DIST_L2,5)>8*S
    num,lb,st,_=cv2.connectedComponentsWithStats((ince&ic_).astype(np.uint8))
    for q in range(1,num):
        if st[q,4]>60*S*S: kilit|=cv2.dilate((lb==q).astype(np.uint8),np.ones((2*S*2+1,2*S*2+1),np.uint8)); print("koridor",adlar[n-1],st[q,4]/S/S,st[q,:2]/S+[OX,OY])
# kilit yumuşaktır: düğümde sınır yerinde, 16 birim ötede tam serbest
dj=cv2.distanceTransform((kilit==0).astype(np.uint8),cv2.DIST_L2,5)/S; t_=np.clip((dj-2)/14,0,1); yumusak=t_*t_*(3-2*t_)
for n in range(1,len(adlar)+1):
    uz,r=KEN[n]; cek[(E==n)&(uz>0.8*S+(r-0.8*S)*yumusak)]=n
noktalar={}
for g_ in('iller','ulkeler'):
    for k,v in H[g_].items():
        l=[]
        for s in('sehir','merkez'):
            if v.get(s): l.append((v[s]['nokta'],5.5))
        l.append((v['etiket'],7)); noktalar[k]=l
for y in H['yerler']: noktalar.setdefault('_yer',[]).append((y['nokta'],3))
V3=json.load(open(KOK+'harita-v3.json'))
for k,gk in V3['sanat']['gucler'].items():
    b=gk.get('baskent')
    if b and k in P: noktalar[k].append((b['nokta'],5))
yy,xx=np.mgrid[0:H_,0:W]
def disk(p,r):
    x,y=(p[0]-OX)*S,(p[1]-OY)*S; a=int(r*S)+2
    x0,x1,y0,y1=int(x)-a,int(x)+a+1,int(y)-a,int(y)+a+1
    return (slice(max(0,y0),y1),slice(max(0,x0),x1)),x,y
for k,l in noktalar.items():
    for p,r in l:
        sl,x,y=disk(p,r); n=E[int(y),int(x)] if k=='_yer' else adlar.index(k)+1
        if n==0: continue
        # noktanın sınıra uzaklığından büyük olmasın
        m=((xx[sl]-x)**2+(yy[sl]-y)**2<=(r*S)**2)&(E[sl]==n); cek[sl][m]=n
et=cek.copy(); uz=np.empty((H_,W),np.float32); L=derle("su")
f=lambda a,t:a.ctypes.data_as(ctypes.POINTER(t))
mal=np.ascontiguousarray(mal); gec=np.ascontiguousarray(kara.astype(np.uint8))
L.yayil(f(mal,ctypes.c_float),f(gec,ctypes.c_ubyte),f(et,ctypes.c_int),f(uz,ctypes.c_float),W,H_)
# kaynağa bağlı olmayan adalar: eski etiket (varsa)
bos=(et==0)&(E>0); et[bos]=E[bos]
izin={(int(min(a,b)),int(max(a,b))) for A_,B_ in((EF[:,1:],EF[:,:-1]),(EF[1:],EF[:-1])) for a,b in np.unique(np.stack([A_[A_!=B_],B_[A_!=B_]],1),axis=0) if a and b}
np.savez_compressed("etiket.npz",izin=np.array(sorted(izin)),et=et,E=E,kara=kara,cek=cek)
E2=E.copy()
print("değişen kara payı", ((et!=E)&(E>0)).sum()/(E>0).sum())
rn=np.random.default_rng(5).integers(90,235,(len(adlar)+1,3)); rn[0]=(150,110,70)
im=rn[et].astype(np.uint8); 
kn=np.zeros((H_,W),bool); kn[:,1:]|=E[:,1:]!=E[:,:-1]; kn[1:]|=E[1:]!=E[:-1]
im[kn&(E>0)]=(0,0,255); im[nehir>0.35]=(im[nehir>0.35]*0.5+np.array([200,90,20])*0.5).astype(np.uint8)
gol=np.clip(G(D,1)-G(D,3),-60,60)/60; im=np.clip(im*(1+0.25*gol[...,None]),0,255).astype(np.uint8)
cv2.imwrite("etiket.png",im[120*S:1020*S,200*S:1400*S])
