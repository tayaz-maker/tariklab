"""FETRET: Grok PARTİ 13 harita çizimlerini (ham5, PR #392) haritanın süs katmanına çevirir.

Girdi: PR #392'nin varlik/ham5/ klasörü (birleştirilmez; ham dosyalar depoya girmez). Yalnız denetimden geçen dosyalar
çevrilir (docs/fetret/gorsel/harita-v3/HAM5-DENETIM.md). Yöntem scripts/fetret-ham4-donustur.py ile aynıdır; o betik
yerel içe aktarma olmadan (python3 -I) çalıştığı için yardımcılar burada yinelenir:
  1. Arka plan: mürekkep kutusunun dışındaki kâğıttan ikinci derece yüzey uydurulur; görüntü ona bölünür (kâğıt beyaz olur).
  2. Renk-alfa: beyaz saydam olur, mürekkep ve boya kalır (parşömenin üstünde çarpmaya yakın görünür, ayrı karışım katmanı
     açmaz).
  3. Kırpma, küçültme, WebP (alfalı).
Hükümdar minyatürleri madalyon olur: figür yuvarlak kesilir, içi opak kâğıt tonudur (altındaki boya ve sınır görünmez).
Çerçeve şeridi tekrar birimine kırpılır (x 340-2902): uç uca eklenince dikiş görünmez. Dikey şerit yatayın saat yönünün tersine 90° döndürülmüş
eşidir (piksel piksel aynı), ayrı dosya üretilmez; çizici aynı resmi döndürür.

Kullanım (Python 3.11+, numpy, Pillow):
  python3 -I scripts/fetret-ham5-donustur.py <ham5-klasörü> public/games/fetret
Çıktı: varlik/harita/sus/{deniz-yilani,kervan,ordugah-1,ordugah-2,serit,serit@sm}.webp, varlik/harita/sus/DONUSUM-ham5.json,
varlik/harita/madalyon/{tahtta-1,tahtta-2}.webp ve varlik/harita/madalyon/DONUSUM.json (kaynak SHA-256, kutu, boyut).
"""
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image

HAM, OYUN = sys.argv[1:3]
SUS = os.path.join(OYUN, "varlik/harita/sus")
MADALYON = os.path.join(OYUN, "varlik/harita/madalyon")
os.makedirs(SUS, exist_ok=True)
os.makedirs(MADALYON, exist_ok=True)
KAGIT_TONU = np.array([0.949, 0.902, 0.776], np.float32)  # #f2e6c6: madalyon halkasının içi (harita-v3.css)


def oku(ad):
    return np.asarray(Image.open(os.path.join(HAM, ad)).convert("RGB"), np.float32) / 255


def sha(ad):
    return hashlib.sha256(open(os.path.join(HAM, ad), "rb").read()).hexdigest()


def arka_plan(img, kutu, pay=40):
    """Mürekkep kutusunun dışındaki kâğıda ikinci derece yüzey (x, y, x², xy, y²) uydurur."""
    h, w, _ = img.shape
    yy, xx = np.mgrid[0:h, 0:w]
    x0, y0, x1, y1 = kutu
    m = np.ones((h, w), bool)
    m[max(0, y0 - pay) : y1 + pay, max(0, x0 - pay) : x1 + pay] = False
    X, Y = xx / w, yy / h
    taban = np.stack([np.ones_like(X), X, Y, X * X, X * Y, Y * Y], -1)
    out = np.empty_like(img)
    for c in range(3):
        k, *_ = np.linalg.lstsq(taban[m], img[..., c][m], rcond=None)
        out[..., c] = taban @ k
    return out


def renk_alfa(n, esik):
    """Beyazdan renk ayırma: a = en büyük (1 - kanal); renk = 1 - (1 - n) / a. Eşik kâğıt tanesini siler."""
    a0 = (1 - n).max(2)
    renk = 1 - (1 - n) / np.maximum(a0, 1e-4)[..., None]
    a = np.clip((a0 - esik) / (1 - esik), 0, 1)
    return np.clip(renk, 0, 1), a


def yaz(im, klasor, ad, kalite=86):
    yol = os.path.join(klasor, f"{ad}.webp")
    im.save(yol, "WEBP", quality=kalite, method=6, alpha_quality=90)
    return {"dosya": os.path.relpath(yol, OYUN).replace(os.sep, "/"), "boyut": list(im.size), "bayt": os.path.getsize(yol)}


def rgba_resim(rgba):
    return Image.fromarray((np.clip(rgba, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")


# (kaynak, çıktı adı, mürekkep kutusu [x0, y0, x1, y1], genişlik, not). Kutular denetimden (HAM5-DENETIM.md), küçük payla.
SUSLER = [
    ("hayvan.deniz.2.png", "deniz-yilani", [190, 442, 1340, 1110], 240, "Deniz süsü: açık denizde, gemi ve pusuladan uzakta."),
    ("kervan.deve.1.png", "kervan", [94, 524, 1430, 1002], 220, "Kara süsü: Konya-Aksaray kervan yolu."),
    ("ordugah.cadir.1.png", "ordugah-1", [104, 396, 1452, 1180], 200,
     "Kara süsü: Rumeli'de otağ. Çadır bezindeki küçük çiçek motifleri harita boyunda kaybolur (denetim notu)."),
    ("ordugah.cadir.2.png", "ordugah-2", [118, 545, 1388, 1052], 200, "Kara süsü: Türkmen yaylasında topaklar."),
]
kayit = {"kaynak": "PR #392 (assets/fetret-gorseller-5) varlik/ham5/", "susler": [], "serit": None}
for kaynak, ad, kutu, gen, not_ in SUSLER:
    img = oku(kaynak)
    n = np.clip(img / np.maximum(arka_plan(img, kutu), 1e-3), 0, 1)
    renk, a = renk_alfa(n, 0.05)
    x0, y0, x1, y1 = kutu
    im = rgba_resim(np.dstack([renk, a])[y0:y1, x0:x1])
    im = im.resize((gen, round(im.height * gen / im.width)), Image.LANCZOS)
    cikti = [yaz(im, SUS, ad)]
    kayit["susler"].append({"kaynak": kaynak, "sha256": sha(kaynak), "kutu": kutu, "ad": ad, "cikti": cikti, "not": not_})
    print(ad, [c["bayt"] for c in cikti])

# --- Çerçeve şeridi: bant satırları 499-684; tekrar birimi x 340-2902 (iki ucu aynı yıldızın ortasından geçer) ---
SERIT = "cerceve.serit.yatay.1.png"
img = oku(SERIT)
bant = [0, 495, img.shape[1], 690]
n = np.clip(img / np.maximum(arka_plan(img, bant, pay=4), 1e-3), 0, 1)
renk, a = renk_alfa(n, 0.04)
TEKRAR = [340, 490, 2902, 695]
x0, y0, x1, y1 = TEKRAR
im = rgba_resim(np.dstack([renk, a])[y0:y1, x0:x1])
buyuk = im.resize((800, round(im.height * 800 / im.width)), Image.LANCZOS)  # 11 birimlik bant, en yakında ~70 px
kucuk = im.resize((400, round(im.height * 400 / im.width)), Image.LANCZOS)
kayit["serit"] = {
    "kaynak": SERIT, "sha256": sha(SERIT), "tekrar": TEKRAR,
    "dikey": {"kaynak": "cerceve.serit.dikey.1.png", "sha256": sha("cerceve.serit.dikey.1.png"),
              "not": "Yatay şeridin saat yönünün tersine 90° döndürülmüşüyle piksel piksel aynı; ayrı dosya üretilmez, çizici yatay resmi döndürür."},
    "cikti": [yaz(buyuk, SUS, "serit"), yaz(kucuk, SUS, "serit@sm")],
    "not": "Tekrar birimi uç uca eklenince dikiş görünmez (iki uç aynı sekiz köşeli yıldızın ortasından geçer).",
}
assert np.array_equal(np.rot90(np.asarray(Image.open(os.path.join(HAM, SERIT)).convert("RGB")), 1),
                      np.asarray(Image.open(os.path.join(HAM, "cerceve.serit.dikey.1.png")).convert("RGB"))), "dikey şerit yatayın döndürülmüşü değil"
print("serit", [c["bayt"] for c in kayit["serit"]["cikti"]])
json.dump(kayit, open(os.path.join(SUS, "DONUSUM-ham5.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

# --- Hükümdar minyatürleri: yuvarlak madalyon (içi opak kâğıt tonu, dışı saydam) ---
# (kaynak, çıktı, mürekkep kutusu, daire merkezi ve çapı [cx, cy, çap]): baş ve minder ya da taht içeride kalır. Arka plan
# mürekkep kutusunun dışından uydurulur (minderin ucu dairenin dışına taşar).
MINYATUR = [
    ("minyatur.tahtta.1.png", "tahtta-1", [176, 229, 1378, 1318], [777, 792, 1170], "Sarıklı hükümdar minderde: şehzadeler ve Müslüman beylikler."),
    ("minyatur.tahtta.2.png", "tahtta-2", [424, 197, 1095, 1320], [760, 760, 1190], "Taçlı hükümdar tahtta: Bizans, Sırbistan, Eflak."),
]
BOY = 128
md = {"kaynak": "PR #392 (assets/fetret-gorseller-5) varlik/ham5/", "madalyonlar": {}}
for kaynak, ad, murekkep, (cx, cy, cap), not_ in MINYATUR:
    img = oku(kaynak)
    r = cap / 2
    kutu = [round(cx - r), round(cy - r), round(cx + r), round(cy + r)]
    n = np.clip(img / np.maximum(arka_plan(img, murekkep, pay=30), 1e-3), 0, 1)
    x0, y0, x1, y1 = kutu
    kare = n[y0:y1, x0:x1] * KAGIT_TONU
    S = kare.shape[0]
    yy, xx = np.mgrid[0:S, 0:S]
    alfa = np.clip(r - np.hypot(xx + 0.5 - S / 2, yy + 0.5 - S / 2), 0, 1)
    im = rgba_resim(np.dstack([kare, alfa])).resize((BOY, BOY), Image.LANCZOS)
    c = yaz(im, MADALYON, ad, kalite=84)
    md["madalyonlar"][ad] = {"kaynak": kaynak, "sha256": sha(kaynak), "daire": [cx, cy, cap], "kutu": murekkep, "cikti": c, "not": not_}
    print(ad, c["bayt"])
json.dump(md, open(os.path.join(MADALYON, "DONUSUM.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
