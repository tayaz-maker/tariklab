"""1. adım: kaynak veriyi indirir (yaklaşık 160 MB; yarıda kalırsa kaldığı yerden sürer).

  veri/dem/      AWS Terrain Tiles (Terrarium), düzey 9: karanın yüksekliği
  veri/dem7/     aynı kaynak, düzey 5-7: deniz derinliği (düzey 9'un bazı denizlerinde derinlik yok)
  veri/ne/       Natural Earth 10m (kamu malı), sabit sürüm
Arazi örtüsünü (ESA WorldCover) ortu.py uzaktan okur; bütün dosya inmez.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
import math, urllib.request
from concurrent.futures import ThreadPoolExecutor

DEM = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
NE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/{ad}.geojson"
NE_AD = ["ne_10m_land", "ne_10m_minor_islands", "ne_10m_lakes", "ne_10m_lakes_europe", "ne_10m_rivers_europe", "ne_10m_rivers_lake_centerlines", "ne_10m_coastline"]


def karo(lon, lat, z):
    return int((lon + 180) / 360 * 2**z), int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * 2**z)


def is_listesi():
    for x in range(276, 318):
        for y in range(176, 207):
            yield DEM.format(z=9, x=x, y=y), f"veri/dem/9-{x}-{y}.png"
    for z in (5, 6, 7):
        (x0, y0), (x1, y1) = karo(14.6, 48.7, z), karo(43.4, 32.9, z)
        for x in range(x0, x1 + 1):
            for y in range(y0, y1 + 1):
                yield DEM.format(z=z, x=x, y=y), f"veri/dem7/{z}-{x}-{y}.png"
    for ad in NE_AD:
        yield NE.format(ad=ad), f"veri/ne/{ad}.geojson"


def indir(is_):
    adres, yol = is_
    if os.path.exists(yol) and os.path.getsize(yol):
        return 0
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    for deneme in range(4):
        try:
            veri = urllib.request.urlopen(adres, timeout=60).read()
            with open(yol + ".yarim", "wb") as f:
                f.write(veri)
            os.replace(yol + ".yarim", yol)
            return 1
        except OSError as hata:
            son = hata
    raise SystemExit(f"{adres}: {son}")


with ThreadPoolExecutor(24) as havuz:
    print("indirilen dosya:", sum(havuz.map(indir, is_listesi())))
