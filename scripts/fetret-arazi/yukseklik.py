"""2. adım: yükseklik karoları sayfanın ızgarasına (enlem-boylam, 4 piksel / birim) örneklenir; deniz derinliği ayrıdır."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
import cv2, math

# ---- kara (düzey 9)
z=9; x0,x1,y0,y1=276,317,176,206
M=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),np.float32)
for x in range(x0,x1+1):
    for y in range(y0,y1+1):
        im=cv2.imread(f"veri/dem/{z}-{x}-{y}.png",cv2.IMREAD_COLOR).astype(np.float32) # BGR
        M[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=im[:,:,2]*256+im[:,:,1]+im[:,:,0]/256-32768
print(M.shape,M.min(),M.max())
S=4; W,H=1600*S,1140*S
lon=15.0+(np.arange(W)+0.5)/S/ (1200/21.0)
lat=48.4-(np.arange(H)+0.5)/S/(900/12.0)
mx=((lon+180)/360*2**z-x0)*256-0.5
my=((1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*2**z-y0)*256-0.5
mapx=np.tile(mx.astype(np.float32),(H,1)); mapy=np.tile(my.astype(np.float32)[:,None],(1,W))
D=cv2.remap(M,mapx,mapy,cv2.INTER_CUBIC)
np.save("veri/dem4.npy",D); print(D.shape,D.min(),D.max(), D[int((48.4-40.07)*75*4), int((29.22-15)*57.142857*4)])

# ---- deniz derinliği (düzey 5-7)
S=2; W,H=1600*S,1140*S
lon=15.0+(np.arange(W)+0.5)/S/(1200/21.0); lat=48.4-(np.arange(H)+0.5)/S/75
def ty(lat,z): return (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*2**z
def tx(lon,z): return (lon+180)/360*2**z
def al(z):
    x0,x1=int(tx(14.6,z)),int(tx(43.4,z)); y0,y1=int(ty(48.7,z)),int(ty(32.9,z))
    M=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),np.float32)
    for x in range(x0,x1+1):
        for y in range(y0,y1+1):
            im=cv2.imread(f"veri/dem7/{z}-{x}-{y}.png",cv2.IMREAD_COLOR).astype(np.float32)
            M[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=im[:,:,2]*256+im[:,:,1]+im[:,:,0]/256-32768
    mx=((lon+180)/360*2**z-x0)*256-0.5; my=((1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*2**z-y0)*256-0.5
    return cv2.remap(M,np.tile(mx.astype(np.float32),(H,1)),np.tile(my.astype(np.float32)[:,None],(1,W)),cv2.INTER_CUBIC)
D9=cv2.resize(np.load("veri/dem4.npy"),(W,H),interpolation=cv2.INTER_AREA)
g=[]
for z in (5,6,7):
    a=al(z); g.append(a); print(z,a.min(), "adriyatik", a[int((48.4-42.2)*150),int((18.2-15)*114.3)], "iskenderun",a[int((48.4-36.4)*150),int((35.4-15)*114.3)])
np.savez("veri/deniz567.npz",z5=g[0],z6=g[1],z7=g[2])
