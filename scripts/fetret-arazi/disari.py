"""9. adım: oyunun kullandığı resimler (public/games/fetret/varlik/harita).

  kabartma/<düzey>/  gri ışık döşemeleri, 1, 2 ve 4 piksel / birim (kabartma haritası; 0,5 gri = düz arazi)
  doseme/<düzey>/    doğal renkli döşemeler, 1 ve 2 piksel / birim (düz harita: ekran kartı olmayan aygıt)
  renk, deniz        kara rengi ve deniz (ışıksız)
  yukseklik          üst yarı yükseklik (karekök, 4200 m), alt yarı orman payı
  kiyi               kıyıya işaretli uzaklık: 128 + 8 x birim
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import arazi as A
from arazi import *
from PIL import Image
CK=os.environ.get("FETRET_ARAZI_CIKTI") or os.path.join(OYUN,"varlik","harita"); MASA=np.array([0x14,0x26,0x3a],np.float32)
def yaz(a,yol,q=80,m=6,**k):
    os.makedirs(os.path.dirname(yol),exist_ok=True); Image.fromarray(a).save(yol,"WEBP",quality=q,method=m,**k); return os.path.getsize(yol)
def karart(o,s):
    """Çerçevenin dışı masaya söner (sayfanın kenarı hiçbir ekranda görünmez)."""
    h,w=o.shape[:2]; x=(np.arange(w)+.5)/s+SX; y=(np.arange(h)+.5)/s+SY
    dx=np.maximum(np.maximum(-x,x-1200)-55,0)/140; dy=np.maximum(np.maximum(-y,y-900)-28,0)/88
    t=ss(0,1,np.minimum(1,np.hypot(dx[None,:],dy[:,None]))).astype(np.float32)[...,None]
    return (o*(1-t)+MASA*t+.5).astype(np.uint8)
def dose(a,L,s,klasor,q):
    B=512; ny,nx=math.ceil(a.shape[0]/B),math.ceil(a.shape[1]/B); t=0; en=0
    for j in range(ny):
        for i in range(nx):
            p=a[j*B:(j+1)*B,i*B:(i+1)*B]
            if p.shape[:2]!=(B,B):
                k=np.empty((B,B)+a.shape[2:],np.uint8); k[:]=MASA.astype(np.uint8) if a.ndim==3 else 127; k[:p.shape[0],:p.shape[1]]=p; p=k
            n=yaz(p,f"{CK}/{klasor}/{L}/{i}-{j}.webp",q); t+=n; en=max(en,n)
    print(klasor,L,(nx,ny),"toplam KB",t//1024,"en büyük KB",en//1024); return t
if __name__=="__main__":
    import shutil
    for alt in ("kabartma","doseme"): shutil.rmtree(f"{CK}/{alt}",ignore_errors=True)
    for L,s in enumerate((1,2,4)):
        o=sayfa(s,*{1:(1,1),2:(1,1),4:(4,3)}[s],yaz=("im","zem","dn","kara","L") if s<4 else ("L",))
        lg=o["L"]; dose(lg,L,s,"kabartma",{1:72,2:66,4:60}[s])
        if s<4: k=karart(o["im"].astype(np.float32),s); dose(k,L,s,"doseme",{1:80,2:74}[s])
        if s==1:
            yaz(cv2.resize(k,(800,570),interpolation=cv2.INTER_AREA),f"{CK}/onizleme.webp",60)
            print("deniz",yaz(o["dn"],f"{CK}/deniz.webp",80)//1024)
        if s==2:
            kr=o["kara"].astype(np.float32)/255; z=o["zem"].astype(np.float32); ag=np.where(kr>0.6,1,0).astype(np.float32); f=z*ag[...,None]; w=ag.copy(); d=f.copy()
            for sg in (2,6,18): 
                b=G(w,sg); c=G(f,sg)/np.maximum(b,1e-4)[...,None]; y=(ag<1)&(b>2e-3)&(d.sum(-1)==0); d[y]=c[y]
            d[d.sum(-1)==0]=(170,160,110); r=cv2.resize(d,(2048,1459),interpolation=cv2.INTER_AREA); print("renk",yaz(np.clip(r+.5,0,255).astype(np.uint8),f"{CK}/renk.webp",84)//1024)
        del o
    # veri düzlemleri (gri, üst üste): yükseklik (karekök), kıyı uzaklığı (işaretli, 1/16 birim), orman
    pencere(SX,SY,SW,SH); W,H=1600,1140
    D=cv2.resize(D4,(3200,2280),interpolation=cv2.INTER_AREA); m2=maske(KARA,2)>0.5
    kd=cv2.distanceTransform(m2.astype(np.uint8),cv2.DIST_L2,5)/2; dd=cv2.distanceTransform((~m2).astype(np.uint8),cv2.DIST_L2,5)/2
    Y=np.clip(D,0,None)*ss(0,2.2,kd); Y=G(Y.astype(np.float32),1.2); Y=cv2.resize(Y,(800,570),interpolation=cv2.INTER_AREA); print("en yüksek",Y.max())
    yk=(np.sqrt(np.clip(Y,0,4200)/4200)*255+.5).astype(np.uint8)
    ud=cv2.resize((kd-dd).astype(np.float32),(W,H),interpolation=cv2.INTER_AREA); ku=np.clip(128+ud*8,0,255).astype(np.uint8)
    ag=cv2.resize(np.clip(AY*1.25,0,1)*(kd>0.5),(800,570),interpolation=cv2.INTER_AREA); ag=(ag*255).astype(np.uint8)
    print("yukseklik",yaz(np.vstack([yk,ag]),f"{CK}/yukseklik.webp",88)//1024,"kiyi",yaz(ku,f"{CK}/kiyi.webp",86)//1024)
    np.save("yukseklik.npy",Y)
