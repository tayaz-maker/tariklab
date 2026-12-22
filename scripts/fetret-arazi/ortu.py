"""3. adım: ESA WorldCover 2021 (CC BY 4.0) sınıfları ve sayfa ızgarasında (2 piksel / birim) sınıf payları.

Vekil sunucu arkasında sertifika hatası olursa CURL_CA_BUNDLE ve GDAL_CURL_CA_BUNDLE ortam değişkenlerini verin.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
import cv2, rasterio
from concurrent.futures import ThreadPoolExecutor
from rasterio.enums import Resampling
os.environ.setdefault("GDAL_DISABLE_READDIR_ON_OPEN","EMPTY_DIR"); os.environ.setdefault("CPL_VSIL_CURL_ALLOWED_EXTENSIONS",".tif")
N=1500  # 3 derece başına örnek (500 px/derece)
def al(lonlat):
    lo,la=lonlat
    ad=f"N{la:02d}E{lo:03d}"
    yol=f"/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_{ad}_Map.tif"
    for d in range(3):
        try:
            with rasterio.Env(GDAL_HTTP_MAX_RETRY=3,GDAL_HTTP_RETRY_DELAY=1), rasterio.open(yol) as s:
                return lonlat, s.read(1,out_shape=(N,N),resampling=Resampling.nearest), s.overviews(1)
        except Exception as e:
            h=str(e)
            if "404" in h or "does not exist" in h or "not recognized" in h: return lonlat,None,h[:80]
    return lonlat,None,h[:200]
los=range(15,43,3); las=range(33,49,3)
with ThreadPoolExecutor(12) as ex: sonuc=list(ex.map(al,[(a,b) for a in los for b in las]))
buyuk=np.zeros((len(las)*N,len(los)*N),np.uint8)
for (lo,la),a,bilgi in sonuc:
    if a is None: print("yok",lo,la,bilgi); continue
    i=(max(las)-la)//3; j=(lo-15)//3
    buyuk[i*N:(i+1)*N,j*N:(j+1)*N]=a
np.save("veri/ortu.npy",buyuk); print(buyuk.shape, dict(zip(*np.unique(buyuk,return_counts=True))), "kuzey",max(las)+3,"guney",min(las))

# ---- sınıf payları
S=2; W,H=1600*S,1140*S
# --- arazi örtüsü oranları (2 px/birim)
o=np.load("veri/ortu.npy")  # 500 px/derece, lon15..45 lat51..33
r0=int(round((51-48.4)*500)); r1=int(round((51-33.2)*500)); c1=int(round(28*500))
o=o[r0:r1,0:c1]
def oran(*k):
    m=np.isin(o,k).astype(np.uint8)*255
    return cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
A={ad:oran(*k) for ad,k in dict(agac=(10,),cali=(20,),cayir=(30,),tarla=(40,50),ciplak=(60,),kar=(70,),su=(80,0),sazlik=(90,)).items()}
np.savez_compressed("veri/oran2.npz",**A)
for k,v in A.items(): print(k, v.mean().round(3))
