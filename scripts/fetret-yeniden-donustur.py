#!/usr/bin/env python3
"""FETRET: PARTİ 14 ve 17 "yeniden" çizimlerini (ham6/yeniden, PR #401; ham9/yeniden, PR #404) oyunun dosyalarına çevirir.

Ham dosyalar depoya girmez (PR'lar birleştirilmez). Yalnız denetimden geçenler çevrilir
(docs/fetret/gorsel/surum-2/YENIDEN-DENETIM.md):
  kapak.3 (ham6)            -> varlik/kapak/kapak.webp 1600x900 (<= 220 KB), kapak@sm.webp 800x450, og.webp 1200x630
  tip.alim.1, tip.sirp.2    -> varlik/portre/<kimlik>{,@sm,@xs}.webp (768x960 <= 120 KB, 384x480, 192x240)
  hayvan.deniz.1 (ham6)     -> varlik/harita/sus/deniz-canavari.webp (kâğıt saydam, 240 px)
  minyatur.tahtta.3 (ham9)  -> varlik/harita/madalyon/tahtta-3.webp (yuvarlak madalyon, 128 px)
Çevrilmeyenler: kapak.1, kapak.2 (kullanıcı kapak.3'ü seçti), ham9 kapak.2 (aynı nedenle), ham6 minyatur.tahtta.3
(zambak ve haçlı asa: Batı arması), tip.yeniceri.2 (püsküllü başlık, işlemeli cepken: çağ dışı).

og görseli kapakla aynı kompozisyondur (ortadan 1200:630 kırpılır); üstüne oyunun kendi yazı tipiyle (Cormorant Garamond,
OFL) yalnız ad ve yıl yazılır. Yazı ÜST GÖKYÜZÜNDEDİR: alt solda otağ vardır, oraya yazı konmaz (kullanıcı kararı).
kapak.webp ve kapak@sm.webp yazısızdır; açılış ekranı başlığı canlı metin olarak üstüne koyar.

Yöntem öbür betiklerle aynıdır (fetret-gorsel-donustur.py: kırpma, bayt sınırına sığana dek kalite; fetret-ham5-donustur.py:
kâğıt düzleme, beyazdan renk ayırma, madalyon). Betikler yerel içe aktarma olmadan (python3 -I) çalıştığı için yardımcılar
burada yinelenir.

Kullanım (Python 3.11+, numpy, Pillow):
  python3 -I scripts/fetret-yeniden-donustur.py <ham6/yeniden> <ham9/yeniden> public/games/fetret
"""
import hashlib
import io
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HAM6, HAM9, OYUN = sys.argv[1:4]
VARLIK = os.path.join(OYUN, "varlik")
BURASI = os.path.dirname(os.path.abspath(__file__))
KAYNAK = {"ham6": ("ham6/yeniden", HAM6, "PR #401 (assets/fetret-gorseller-6) varlik/ham6/yeniden/"),
          "ham9": ("ham9/yeniden", HAM9, "PR #404 (assets/fetret-gorseller-9) varlik/ham9/yeniden/")}
ARAC, TARIH = "Grok Imagine", "2026-12-07"


def ham(parti, ad):
    return open(os.path.join(KAYNAK[parti][1], ad), "rb").read()


def webp(resim, kalite, **ek):
    tampon = io.BytesIO()
    resim.save(tampon, "WEBP", quality=kalite, method=6, **ek)
    return tampon.getvalue()


def sigdir(resim, sinir):
    for kalite in range(88, 59, -2):
        veri = webp(resim, kalite)
        if sinir is None or len(veri) <= sinir:
            return veri, kalite
    raise SystemExit(f"bayt sınırına sığmadı: {sinir}")


def yaz(klasor, dosya, veri):
    os.makedirs(os.path.join(VARLIK, klasor), exist_ok=True)
    open(os.path.join(VARLIK, klasor, dosya), "wb").write(veri)
    print(f"{klasor}/{dosya}: {len(veri)} bayt")


kayit_yolu = os.path.join(VARLIK, "gorsel-kaynak.json")
kayit = json.load(open(kayit_yolu, encoding="utf-8"))


def kaydet(anahtar, parti, ad, bayt, kaynak, kirpma, boyut, veri, kalite, ek=None):
    kayit["dosyalar"][anahtar] = {
        "kaynak": f"{KAYNAK[parti][0]}/{ad}",
        "kaynakSha256": hashlib.sha256(bayt).hexdigest(),
        "kaynakBoyut": list(kaynak.size),
        "kirpma": kirpma,
        "boyut": list(boyut),
        "bayt": len(veri),
        "kalite": kalite,
        "arac": ARAC,
        "uretimTarihi": TARIH,
        **(ek or {}),
    }


# --- Kapak: 16:9 (ham 2400x1350), kırpma yok ---
KAPAK = "kapak.3.png"
bayt = ham("ham6", KAPAK)
kaynak = Image.open(io.BytesIO(bayt)).convert("RGB")
assert kaynak.size == (2400, 1350), kaynak.size
buyuk = kaynak.resize((1600, 900), Image.LANCZOS)
veri, kalite = sigdir(buyuk, 220_000)
yaz("kapak", "kapak.webp", veri)
kaydet("kapak/kapak.webp", "ham6", KAPAK, bayt, kaynak, [0, 0, 2400, 1350], (1600, 900), veri, kalite)
kucuk = kaynak.resize((800, 450), Image.LANCZOS)
kk = min(kalite, 80)
veri = webp(kucuk, kk)
yaz("kapak", "kapak@sm.webp", veri)
kaydet("kapak/kapak@sm.webp", "ham6", KAPAK, bayt, kaynak, [0, 0, 2400, 1350], (800, 450), veri, kk)

# og: ortadan 1200:630 (üstten ve alttan 45'er ham satır), üst gökyüzünde ad ve yıl.
OG = (1200, 630)
og_boy = round(2400 * OG[1] / OG[0])
og_y0 = (1350 - og_boy) // 2
og_kutu = [0, og_y0, 2400, og_y0 + og_boy]
og = kaynak.crop(og_kutu).resize(OG, Image.LANCZOS)
YAZI = os.path.join(VARLIK, "yazi")
AD, YIL = "FETRET", "1402-1413"
ad_yazi = ImageFont.truetype(os.path.join(YAZI, "cormorant-garamond-700.woff2"), 132)
yil_yazi = ImageFont.truetype(os.path.join(YAZI, "cormorant-garamond-600.woff2"), 46)


def satir(yazi, metin, aralik):
    """Harf aralıklı tek satır: [(harf, x)], toplam genişlik."""
    x, yerler = 0.0, []
    for h in metin:
        yerler.append((h, x))
        x += yazi.getlength(h) + aralik
    return yerler, x - aralik


def bas(cizim, yazi, metin, aralik, ust, renk):
    yerler, gen = satir(yazi, metin, aralik)
    x0 = (OG[0] - gen) / 2
    for h, x in yerler:
        cizim.text((x0 + x, ust), h, font=yazi, fill=renk)


# Gölge: aynı yazının bulanık koyu kopyası (gökyüzünün aydınlık yerinde de okunur), üstüne parşömen rengi yazı.
golge = Image.new("L", OG, 0)
gc = ImageDraw.Draw(golge)
AD_UST, YIL_UST = 12, 124  # yıl satırı ufuktaki şehrin üstünde biter
bas(gc, ad_yazi, AD, 18, AD_UST + 3, 255)
bas(gc, yil_yazi, YIL, 10, YIL_UST + 2, 255)
golge = golge.filter(ImageFilter.GaussianBlur(7)).point(lambda v: min(255, int(v * 1.5)))
og = Image.composite(Image.new("RGB", OG, (24, 14, 22)), og, golge.point(lambda v: int(v * 0.78)))
oc = ImageDraw.Draw(og)
bas(oc, ad_yazi, AD, 18, AD_UST, (244, 234, 208))  # --kagit (parşömen)
bas(oc, yil_yazi, YIL, 10, YIL_UST, (232, 200, 122))  # altın
veri = webp(og, 82)
yaz("kapak", "og.webp", veri)
kaydet("kapak/og.webp", "ham6", KAPAK, bayt, kaynak, "orta 1200:630", OG, veri, 82,
       {"yazi": f"{AD} {YIL}: üst gökyüzünde, Cormorant Garamond (OFL, varlik/yazi/)"})

# --- Portreler: 3:4 (1200x1600) -> 4:5; üstten kesilecek satır scripts/fetret-portre-kirpma.json'dan ---
KIRPMA = json.load(open(os.path.join(BURASI, "fetret-portre-kirpma.json"), encoding="utf-8"))["portre"]
BOYLAR = [("", (768, 960), 120_000, None), ("@sm", (384, 480), None, 80), ("@xs", (192, 240), None, 72)]
for kimlik in ("tip.alim.1", "tip.sirp.2"):
    ad = f"{kimlik}.png"
    bayt = ham("ham6", ad)
    kaynak = Image.open(io.BytesIO(bayt)).convert("RGB")
    assert kaynak.size == (1200, 1600), (kimlik, kaynak.size)
    y0 = KIRPMA[kimlik]["y0"]
    kutu = [0, y0, 1200, y0 + 1500]
    kirpik = kaynak.crop(kutu)
    kalite = None
    for ek, boy, sinir, tavan in BOYLAR:
        resim = kirpik.resize(boy, Image.LANCZOS)
        if kalite is None:
            veri, kalite = sigdir(resim, sinir)
            bu = kalite
        else:
            bu = min(kalite, tavan)
            veri = webp(resim, bu)
        yaz("portre", f"{kimlik}{ek}.webp", veri)
        kaydet(f"portre/{kimlik}{ek}.webp", "ham6", ad, bayt, kaynak, kutu, boy, veri, bu)

kayit["dosyalar"] = dict(sorted(kayit["dosyalar"].items()))
with open(kayit_yolu, "w", encoding="utf-8") as f:
    json.dump(kayit, f, ensure_ascii=False, indent=1)
    f.write("\n")

# --- Harita süsü ve madalyon (fetret-ham5-donustur.py ile aynı yöntem) ---
KAGIT_TONU = np.array([0.949, 0.902, 0.776], np.float32)  # #f2e6c6: madalyon halkasının içi


def oku(bayt):
    return np.asarray(Image.open(io.BytesIO(bayt)).convert("RGB"), np.float32) / 255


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


def rgba_resim(rgba):
    return Image.fromarray((np.clip(rgba, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")


def murekkep_kutusu(img, esik=0.10, pay=14):
    """Kâğıttan belirgin biçimde koyu piksellerin kutusu (köşe ortancasına göre), payla."""
    kagit = np.median(np.concatenate([img[:60, :60].reshape(-1, 3), img[:60, -60:].reshape(-1, 3), img[-60:, :60].reshape(-1, 3), img[-60:, -60:].reshape(-1, 3)]), 0)
    koyu = (kagit - img).max(2) > esik
    ys, xs = np.where(koyu)
    h, w, _ = img.shape
    return [max(0, int(xs.min()) - pay), max(0, int(ys.min()) - pay), min(w, int(xs.max()) + pay), min(h, int(ys.max()) + pay)]


def alfali_yaz(im, klasor, ad, kalite):
    yol = os.path.join(VARLIK, klasor, f"{ad}.webp")
    im.save(yol, "WEBP", quality=kalite, method=6, alpha_quality=90)
    print(f"{klasor}/{ad}.webp: {os.path.getsize(yol)} bayt")
    return {"dosya": f"varlik/{klasor}/{ad}.webp", "boyut": list(im.size), "bayt": os.path.getsize(yol)}


# Deniz canavarı: kâğıt saydam, mürekkep kalır.
HAYVAN = "hayvan.deniz.1.png"
bayt = ham("ham6", HAYVAN)
img = oku(bayt)
kutu = murekkep_kutusu(img)
n = np.clip(img / np.maximum(arka_plan(img, kutu), 1e-3), 0, 1)
renk, a = renk_alfa(n, 0.05)
x0, y0, x1, y1 = kutu
im = rgba_resim(np.dstack([renk, a])[y0:y1, x0:x1])
GEN = 240
im = im.resize((GEN, round(im.height * GEN / im.width)), Image.LANCZOS)
cikti = alfali_yaz(im, "harita/sus", "deniz-canavari", 86)
json.dump(
    {"kaynak": KAYNAK["ham6"][2],
     "susler": [{"kaynak": HAYVAN, "sha256": hashlib.sha256(bayt).hexdigest(), "kutu": kutu, "ad": "deniz-canavari", "cikti": [cikti],
                 "not": "Deniz süsü: Akdeniz'de (Kıbrıs'ın kuzeyi); Karadeniz'deki deniz yılanıyla (PARTİ 13) çeşit olsun diye."}]},
    open(os.path.join(VARLIK, "harita/sus/DONUSUM-yeniden.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

# Hükümdar madalyonu: figür yuvarlak kesilir, içi opak kâğıt tonu.
MINYATUR = "minyatur.tahtta.3.png"
bayt = ham("ham9", MINYATUR)
img = oku(bayt)
murekkep = murekkep_kutusu(img, pay=10)
mx0, my0, mx1, my1 = murekkep
cx, cy = round((mx0 + mx1) / 2), round((my0 + my1) / 2)
cap = int(np.ceil(max(mx1 - mx0, my1 - my0) * 1.02))
r = cap / 2
n = np.clip(img / np.maximum(arka_plan(img, murekkep, pay=30), 1e-3), 0, 1)
dolgu = int(np.ceil(r)) + 2  # daire resmin dışına taşarsa kâğıtla doldurulur
n = np.pad(n, ((dolgu, dolgu), (dolgu, dolgu), (0, 0)), constant_values=1.0)
kare = n[round(cy - r) + dolgu : round(cy + r) + dolgu, round(cx - r) + dolgu : round(cx + r) + dolgu] * KAGIT_TONU
S = kare.shape[0]
yy, xx = np.mgrid[0:S, 0:S]
alfa = np.clip(r - np.hypot(xx + 0.5 - S / 2, yy + 0.5 - S / 2), 0, 1)
im = rgba_resim(np.dstack([kare, alfa])).resize((128, 128), Image.LANCZOS)
cikti = alfali_yaz(im, "harita/madalyon", "tahtta-3", 84)
json.dump(
    {"kaynak": KAYNAK["ham9"][2],
     "madalyonlar": {"tahtta-3": {"kaynak": MINYATUR, "sha256": hashlib.sha256(bayt).hexdigest(), "daire": [cx, cy, cap], "kutu": murekkep, "cikti": cikti,
                                  "not": "Taçlı (inci dizili çember) hükümdar sedirde: Sırbistan ve Eflak. Bizans tahtta-2'de kalır."}}},
    open(os.path.join(VARLIK, "harita/madalyon/DONUSUM-yeniden.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("bitti; kayıt:", kayit_yolu)
