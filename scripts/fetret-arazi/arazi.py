"""Arazi boyacısı: ışık, orman, bozkır, tarla, çıplak kaya, kar, kıyı ve deniz. disari.py kullanır; tek başına
`python arazi.py 1|2|4` önizleme resmi yazar.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
import cv2, pickle, math, time, os
from scipy import ndimage as nd
T0=time.time(); say=lambda *a: print(f"[{time.time()-T0:5.1f}]",*a,flush=True)
SX,SY,SW,SH=-200,-120,1600,1140  # sayfa (birim)
OX,OY,PW,PH=SX,SY,SW,SH  # pencere: büyük ölçekte sayfa parça parça boyanır
def pencere(x,y,w,h):
    global OX,OY,PW,PH; OX,OY,PW,PH=x,y,w,h
def kes(a,k): return a[(OY-SY)*k:(OY-SY+PH)*k,(OX-SX)*k:(OX-SX+PW)*k]
G=lambda a,s: cv2.GaussianBlur(a,(0,0),s) if s>0 else a
ss=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def srgb(h): return np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)/255
lin=lambda c: np.where(c<=0.04045,c/12.92,((c+0.055)/1.055)**2.4).astype(np.float32)
sr=lambda c: np.where(c<=0.0031308,c*12.92,1.055*np.clip(c,1e-6,None)**(1/2.4)-0.055).astype(np.float32)
C=lambda h: lin(srgb(h))
def mix(a,b,t): return a+(b-a)*t[...,None]
D4=np.load("veri/dem4.npy"); z7=np.load("veri/deniz567.npz")['z7']
KARA=pickle.load(open("kara.pkl","rb"))
def maske(g,s):
    """AA'lı alan maskesi (s piksel/birim)"""
    k=2; im=np.zeros((PH*s*k,PW*s*k),np.uint8)
    for p in getattr(g,'geoms',[g]):
        if p.is_empty or p.geom_type!='Polygon': continue
        for i,r in enumerate([p.exterior,*p.interiors]):
            cv2.fillPoly(im,[((np.asarray(r.coords)-[OX,OY])*s*k*64-32).round().astype(np.int32)],0 if i else 255,cv2.LINE_8,6)
    return cv2.resize(im,(PW*s,PH*s),interpolation=cv2.INTER_AREA).astype(np.float32)/255
gg=dict(np.load("goller4.npz")); A2=dict(np.load("veri/oran2.npz")); NEH=pickle.load(open("nehirler.pkl","rb"))
def golge(z,ex,s,yon=((315,.60),(275,.18),(355,.14),(225,.08)),al=40):
    gx=cv2.Sobel(z,cv2.CV_32F,1,0,ksize=3,scale=1/8)*ex*s/1480; gy=cv2.Sobel(z,cv2.CV_32F,0,1,ksize=3,scale=1/8)*ex*s/1480
    n=1/np.sqrt(1+gx*gx+gy*gy); t=np.zeros_like(z); a_=np.radians(al)
    for az,w in yon:
        a=np.radians(az); t+=w*(-gx*np.sin(a)*np.cos(a_)+gy*np.cos(a)*np.cos(a_)+np.sin(a_))*n
    return t/np.sin(a_)
_g={}
def gur(s,sig,seed):
    c=max(1,sig/3)/s; k=(seed,round(c,4))
    if k not in _g:
        r=np.random.default_rng(seed).standard_normal((int(SH/c)+4,int(SW/c)+4)).astype(np.float32); r=cv2.GaussianBlur(r,(0,0),1.0); _g[k]=r/r.std()
    mx=(((np.arange(PW*s)+.5)/s+OX-SX)/c+1).astype(np.float32); my=(((np.arange(PH*s)+.5)/s+OY-SY)/c+1).astype(np.float32)
    return cv2.remap(_g[k],np.tile(mx,(PH*s,1)),np.tile(my[:,None],(1,PW*s)),cv2.INTER_CUBIC)
_a=A2['agac']; NEM=np.clip(G(_a,28)/(G((A2['su']<0.5).astype(np.float32),28)+1e-3)*1.75,0,1)
ENL=np.repeat((48.4-(np.arange(_a.shape[0])+.5)/150)[:,None].astype(np.float32),_a.shape[1],1)
NEM=np.clip(NEM+0.22*ss(41.8,45.5,ENL)-0.12*ss(41,37.5,ENL),0,1); A2={k:v for k,v in A2.items()}; AY=G(_a,0.7); TY=G(A2['tarla'],1); CY=G(A2['ciplak'],1); ZY=G(A2['sazlik'],1.2)
def uret(s):
    W,H=PW*s,PH*s; S=(W,H)
    D=cv2.resize(kes(D4,4),S,interpolation=cv2.INTER_AREA) if s<4 else kes(D4,4)
    kara=maske(KARA,s); say("maske",s)
    al=lambda a: cv2.resize(kes(a,2),S,interpolation=cv2.INTER_AREA if s<2 else cv2.INTER_LINEAR)
    gol=cv2.resize(kes(gg['gol'],4),S,interpolation=cv2.INTER_AREA).astype(np.float32)/255*kara; tuz=cv2.resize(kes(gg['tuz'],4),S,interpolation=cv2.INTER_AREA).astype(np.float32)/255
    kd=cv2.resize((cv2.distanceTransform((maske(KARA,2)>0.5).astype(np.uint8),cv2.DIST_L2,5)/2).astype(np.float32),S,interpolation=cv2.INTER_AREA if s<2 else cv2.INTER_LINEAR)
    Dk=np.clip(D,0,None)*ss(0,1.5,kd)
    nem=al(NEM); en=al(ENL); agac=np.clip(al(AY)*1.3,0,1); tarla=np.clip(al(TY),0,1); cip=np.clip(al(CY),0,1); saz=al(ZY)
    b1=gur(s,14*s,11); b2=gur(s,3.2*s,12); b3=gur(s,0.9*s,13); say("örtü",s)
    zem=mix(np.broadcast_to(C('#cfb584'),(H,W,3)),np.broadcast_to(C('#a7ad6b'),(H,W,3)),np.clip(nem+0.07*b1,0,1))
    zem=mix(zem,mix(np.broadcast_to(C('#d9c28c'),(H,W,3)),np.broadcast_to(C('#bdbd78'),(H,W,3)),np.clip(nem+0.1*b2,0,1)),tarla*np.clip(0.55+0.25*b2,0,1))
    zem=mix(zem,np.broadcast_to(C('#d6c096'),(H,W,3)),np.clip(cip*0.9,0,1)); zem=mix(zem,np.broadcast_to(C('#8f9d62'),(H,W,3)),np.clip(saz*1.2,0,.8))
    igne=np.clip(ss(700,1500,Dk+60*b1)+0.25*ss(38.2,36.6,en),0,1)
    orm=mix(np.broadcast_to(C('#748c50'),(H,W,3)),np.broadcast_to(C('#51714a'),(H,W,3)),igne)
    ag=np.clip(agac+0.10*b3*agac,0,1)*(1-ss(1950,2250,Dk+50*b2))
    zem=mix(zem,orm,ag**0.9*0.92)
    yay=ss(1500,2100,Dk+70*b2)*(1-ag); zem=mix(zem,np.broadcast_to(C('#ada37c'),(H,W,3)),yay*0.55)
    say("zemin",s)
    # --- ışık
    px=lambda u:u*s
    h1=golge(G(Dk,0.55),2.6 if s>1 else 3.4,s); h2=golge(G(Dk,1.5),4.2 if s>1 else 5.0,s); h3=golge(G(Dk,px(2.2)),8.5,s); h4=golge(G(Dk,px(6.5)),13,s)
    L=0.36*h1+0.30*h2+0.28*h3+0.18*h4-0.12; L=1+(L-1)*(1.28 if s==1 else 1.15)
    cuk=np.clip((Dk-G(Dk,px(5)))/330,-1,1); L=L+0.10*cuk
    egim=np.clip(np.hypot(cv2.Sobel(G(Dk,1),cv2.CV_32F,1,0,ksize=3,scale=1/8),cv2.Sobel(G(Dk,1),cv2.CV_32F,0,1,ksize=3,scale=1/8))*s/1480*4,0,2)
    kaya=np.clip(ss(1250,2300,Dk+80*b2)*ss(0.25,0.9,egim),0,1)*(1-0.75*ag); zem=mix(zem,np.broadcast_to(C('#a2917c'),(H,W,3)),kaya*0.8)
    kar=ss(2380,2880,Dk+110*b2-(en-40)*-70)*np.clip(1.15-0.35*egim,0.3,1); zem=mix(zem,np.broadcast_to(C('#f6f4ef'),(H,W,3)),kar*0.95)
    say("ışık",s)
    return dict(D=D,Dk=Dk,kara=kara,gol=gol,tuz=tuz,kd=kd,ag=ag,igne=igne,zem=zem,L=L.astype(np.float32),b2=b2,b3=b3,en=en,kar=kar,egim=egim)
def deniz(s,q):
    W,H=PW*s,PH*s; S=(W,H); al=lambda a: cv2.resize(kes(a,2),S,interpolation=cv2.INTER_AREA if s<2 else cv2.INTER_CUBIC)
    der=np.clip(-al(z7),0,None); m2=(maske(KARA,2)>0.5).astype(np.uint8)
    dd=cv2.resize((cv2.distanceTransform(1-m2,cv2.DIST_L2,5)/2).astype(np.float32),S,interpolation=cv2.INTER_LINEAR)
    der=np.minimum(der,dd*dd*9+dd*14)  # kıyıda sığ (genişletilmiş boğazlar da)
    der=G(der,0.5*s); t=np.clip(np.log1p(der/35)/np.log1p(2600/35),0,1)
    c=mix(np.broadcast_to(C('#74a9a8'),(H,W,3)),np.broadcast_to(C('#3d7487'),(H,W,3)),ss(0.0,0.42,t)); c=mix(c,np.broadcast_to(C('#1f465e'),(H,W,3)),ss(0.35,1.0,t))
    h=0.6*golge(G(-der,1.2*s),3.2,s)+0.4*golge(G(-der,4*s),6,s); c=c*np.clip(0.40+0.60*h,0.62,1.3)[...,None]
    c=mix(c,np.broadcast_to(C('#a9cfc6'),(H,W,3)),0.55*np.exp(-(dd/1.1)**2)+0.22*np.exp(-(dd/3.6)**2))
    return c,dd,der,t
import cairocffi as cairo, ctypes
_L=derle("agac"); _f=lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_float))
def agaclar(oran,igne,ara,r0,r1,toh):
    H,W=oran.shape; k,i,g=(np.zeros((H,W),np.float32) for _ in range(3)); o=np.ascontiguousarray(oran,np.float32); n=np.ascontiguousarray(igne,np.float32)
    _L.agaclar(_f(o),_f(n),W,H,ctypes.c_float(ara),ctypes.c_float(r0),ctypes.c_float(r1),ctypes.c_uint(toh),_f(k),_f(i),_f(g),int(round((OX-SX)*OLCEK)),int(round((OY-SY)*OLCEK))); return k,i,g
def yamalar(W,H,ara,toh):
    t,c=(np.zeros((H,W),np.float32) for _ in range(2)); _L.yamalar(W,H,ctypes.c_float(ara),ctypes.c_uint(toh),_f(t),_f(c),int(round((OX-SX)*OLCEK)),int(round((OY-SY)*OLCEK))); return t,c
def nehirciz(s):
    W,H=PW*s,PH*s; yz=cairo.ImageSurface(cairo.FORMAT_A8,W,H); c=cairo.Context(yz); c.scale(s,s); c.translate(-OX,-OY); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    esik={1:4200,2:1300,4:520}[s]; gen={1:0.62,2:0.42,4:0.30}[s]; enaz={1:0.42,2:0.24,4:0.13}[s]
    for xy,qq in NEH:
        if qq.max()<=esik: continue
        w=enaz+gen*np.clip(np.log10(np.maximum(qq,1)/esik),0,3)**1.1*0.62; i0=int(np.argmax(qq>esik)); n=len(xy)
        # kaynakta ince başlar
        yolu=np.r_[0,np.cumsum(np.hypot(*np.diff(xy,axis=0).T))]; w=w*np.clip(0.35+0.65*(yolu-yolu[i0])/14,0.35,1)
        for i in range(i0,n-1,2):
            j=min(n-1,i+2); c.set_line_width(float(w[i])); c.move_to(*xy[i].tolist()); 
            if j>i+1: c.line_to(*xy[i+1].tolist())
            c.line_to(*xy[j].tolist()); c.stroke()
    yz.flush(); a=np.frombuffer(yz.get_data(),np.uint8).reshape(H,yz.get_stride())[:,:W]
    return a.astype(np.float32)/255
def isikla(zem,L):
    kis=np.clip(L,0,1); g=mix(np.broadcast_to(C('#3a3550')*0.62,zem.shape),np.ones(zem.shape,np.float32),kis**1.25); p=np.clip(L-1,0,1.2)
    return zem*g*(1+p[...,None]*np.array([1.0,0.93,0.74],np.float32))
def boyaz(s):
    global OLCEK; OLCEK=s
    q=uret(s); dn,dd,der,t=deniz(s,q); say("deniz"); nh=nehirciz(s); say("nehir")
    W,H=PW*s,PH*s; zem,L=q['zem'],q['L']
    # tarla yamaları ve ağaç taçları: her düzeyde ekrandaki boyu aynı kalan ince doku
    tr=np.clip(cv2.resize(kes(TY,2),(W,H),interpolation=cv2.INTER_LINEAR if s>=2 else cv2.INTER_AREA)-q['ag'],0,1)*(1-np.clip(q['egim']*1.4,0,1))
    yt,yc=yamalar(W,H,{1:4.2,2:6.0,4:8.5}[s],77); yt=G(yt,0.6); yc=G(yc,0.55); gu={1:.030,2:.045,4:.06}[s]
    zem=zem*(1+tr*(yt*gu+yc*gu*0.55))[...,None]
    kap,isk,glg=agaclar(np.clip(q['ag'],0,1),q['igne'],{1:2.1,2:2.35,4:2.9}[s],{1:.75,2:.85,4:1.05}[s],{1:1.15,2:1.35,4:1.75}[s],5); say("ağaç")
    kap=G(kap,0.35)*{1:.55,2:.8,4:1}[s]; isk=G(isk,0.35); glg=G(glg,0.5)
    zem=zem*(1-0.26*np.clip(glg-kap,0,1)*{1:.6,2:.85,4:1}[s])[...,None]*(1-0.10*kap)[...,None]
    L=L+kap*isk*{1:.35,2:.5,4:.62}[s]
    # kumsal: kıyının içinde ince açık şerit
    kum=np.exp(-(q['kd']/0.42)**2)*(1-np.clip(q['egim'],0,1))*(q['kara']>0)*{1:.35,2:.5,4:.7}[s]
    zem=mix(zem,np.broadcast_to(C('#e3d3a6'),zem.shape),kum)
    k=isikla(zem,L); su=np.clip(nh*0.92+q['gol'],0,1); gk=np.clip(G(q['gol'],1.2*s)*2-1,0,1)
    k=mix(k,np.broadcast_to(C('#efe8e0'),k.shape),q['tuz']*0.8)
    k=k*(1-0.22*np.clip(G(su,0.8*s**0.5)-su,0,1))[...,None]
    k=mix(k,mix(np.broadcast_to(C('#5b93a0'),k.shape),np.broadcast_to(C('#3a6f86'),k.shape),gk),su)
    im=mix(dn,k,q['kara'])
    return dict(im=im,zem=zem,L=L,su=su,dn=dn,kara=q['kara'],q=q,dd=dd,t=t)
def sayfa(s,nx=1,ny=1,pay=40,yaz=None):
    """Bütün sayfayı pencere pencere boyar; seçilen katmanları uint8 olarak birleştirir."""
    out={}
    for j in range(ny):
        for i in range(nx):
            x0,x1=SX+SW*i//nx,SX+SW*(i+1)//nx; y0,y1=SY+SH*j//ny,SY+SH*(j+1)//ny
            a0,a1,b0,b1=max(SX,x0-pay),min(SX+SW,x1+pay),max(SY,y0-pay),min(SY+SH,y1+pay)
            a0-=(a0-SX)%2; b0-=(b0-SY)%2; pencere(a0,b0,a1-a0,b1-b0); b=boyaz(s)
            k={"im":np.clip(sr(b['im']),0,1),"zem":np.clip(sr(b['zem']),0,1),"dn":np.clip(sr(b['dn']),0,1),"kara":b['kara'],"su":b['su'],"L":np.clip(b['L']/2,0,1)}
            for ad,v in k.items():
                if yaz and ad not in yaz: continue
                if ad not in out: out[ad]=np.empty((SH*s,SW*s)+v.shape[2:],np.uint8)
                p=v[(y0-b0)*s:(y1-b0)*s,(x0-a0)*s:(x1-a0)*s]; out[ad][(y0-SY)*s:(y1-SY)*s,(x0-SX)*s:(x1-SX)*s]=(p*255+0.5).astype(np.uint8)
            say(f"pencere {i},{j}")
    pencere(SX,SY,SW,SH); return out
if __name__=="__main__":
    s=int(sys.argv[1]); o=sayfa(s,*{1:(1,1),2:(1,1),4:(4,3)}[s]); np.savez(f"ara{s}.npz",**{k:v for k,v in o.items() if s<4 or k in("im",)}); im=o["im"]
    x0,y0=-SX*s,-SY*s; c=im[y0:y0+900*s,x0:x0+1200*s][:,:,::-1]
    if s==1: cv2.imwrite("arazi1.jpg",c,[1,92])
    elif s==2: a,b,w,h=[int(v*s) for v in (380,300,600,450)]; cv2.imwrite("arazi2.jpg",c[b:b+h,a:a+w],[1,92])
    else:
        for n,(a,b) in enumerate(((440,380),(150,300),(850,560),(560,600))): cv2.imwrite(f"arazi4{'abcd'[n]}.jpg",c[b*4:b*4+900,a*4:a*4+1200],[1,92])
