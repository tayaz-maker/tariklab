"""4. adım: suyun akışı. Vadiler ve sırtlar (ters yüzeyin akışı) sınırların oturacağı çizgilerdir."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
import cv2, time
S=2; W,H=1600*S,1140*S
D4=np.load("veri/dem4.npy"); D=cv2.resize(D4,(W,H),interpolation=cv2.INTER_AREA)
L=derle("su")
P=ctypes.POINTER
def akis(z,cikis,ag):
    z=np.ascontiguousarray(z,np.float32); c=np.ascontiguousarray(cikis,np.uint8); ag=np.ascontiguousarray(ag,np.float32)
    y=np.empty((H,W),np.int32); b=np.empty((H,W),np.float32); d=np.empty((H,W),np.float32)
    f=lambda a,t:a.ctypes.data_as(P(t))
    L.akis(f(z,ctypes.c_float),f(c,ctypes.c_ubyte),f(ag,ctypes.c_float),W,H,f(y,ctypes.c_int),f(b,ctypes.c_float),f(d,ctypes.c_float))
    return y,b,d
def px(lon,lat): return ((lon-15)*1200/21*S,(48.4-lat)*75*S)
A=dict(np.load("veri/oran2.npz"))
agac=cv2.GaussianBlur(A['agac'],(0,0),20)
ag=0.35+1.6*np.clip(agac,0,1)
# kapalı havza gölleri (su çıkışı sayılır): Tuz, Burdur, Akşehir, Eber, Acıgöl, Van, Konya düzlüğü, Seyfe
gol=np.zeros((H,W),np.uint8)
for lon,lat,r in ((33.35,38.75,9),(30.18,37.73,4),(31.43,38.5,3),(31.15,38.65,2),(29.87,37.83,3),(33.3,37.6,6),(34.4,39.2,2),(43,38.6,18),(35.4,38.35,2),(30.88,38.05,5),(31.5,37.78,6),(35.27,38.75,3)):
    x,y=px(lon,lat); cv2.circle(gol,(int(x),int(y)),int(r*S/1.0),1,-1)
deniz=D<=0.3
deniz=cv2.morphologyEx(deniz.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
cikis=(deniz|gol).astype(np.uint8)
t=time.time()
ag2=ag.copy()
# Tuna sayfanın kuzeybatısından girer
x,y=px(17.05,48.13); ag2[int(y)-1:int(y)+2,int(x)-1:int(x)+2]+=90000/9
y1,b1,dol=akis(np.clip(D,0,None)+cv2.GaussianBlur(np.random.default_rng(1).standard_normal((H,W)).astype(np.float32),(0,0),3)*1.5,cikis,ag2)
print("nehir",time.time()-t,b1.max())
# sırtlar: ters çevrilmiş yüzeyin akışı
y2,b2,_=akis(-cv2.GaussianBlur(D,(0,0),1.6),cikis,np.ones((H,W),np.float32))
np.savez("veri/su2.npz",yon=y1,bir=b1,sirt=b2,cikis=cikis)
