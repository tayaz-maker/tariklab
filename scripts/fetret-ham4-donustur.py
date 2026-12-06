"""FETRET: Grok PARTİ 12 harita süslerini (ham4, PR #389) haritanın süs katmanına çevirir.

Girdi: PR #389'un varlik/ham4/ klasörü (birleştirilmez; ham dosyalar depoya girmez). Yalnız denetimden geçen ya da
küçük notla geçen dosyalar çevrilir (docs/fetret/gorsel/harita-v3/HAM4-DENETIM.md).

Her dosya için:
  1. Arka plan: mürekkep kutusunun dışındaki kâğıttan ikinci derece yüzey uydurulur; görüntü ona bölünür (kâğıt beyaz olur).
  2. Rötuş: denetimde yeri verilen harf benzeri ya da başıboş izler silinir (kâğıda ya da çevresindeki renge doldurulur).
  3. Renk-alfa: beyaz saydam olur, mürekkep ve boya kalır. Sonuç parşömenin üstünde çarpmaya (multiply) çok yakın görünür
     ama ayrı bir karışım katmanı açmaz (mobilde her karışım katmanı her karede yeniden boyanır).
  4. İsteğe bağlı dolgu: kartuşun içi, pusula gülü, gemi teknesi ve yelkeni, şehir çizimi opak kâğıt tonuyla doldurulur
     (altındaki rumba, dalga ya da boya görünmez; yazı okunur kalır).
  5. Kırpma, küçültme, WebP (alfalı). Büyükler için @sm yarım boy.
Parşömen (harita.zemin.2) ayrı işlenir: kat izi ve lekeler giderilir, ton kodla üretilen kâğıdın tabanına çekilir; sonuç
üreticiye --kagit ile verilir (scripts/fetret-harita-v3-uret.py), deniz ve dağ gölgesi onun üstüne basılır.

Kullanım (Python 3.11+, numpy, scipy, Pillow):
  python3 -I scripts/fetret-ham4-donustur.py <ham4-klasörü> public/games/fetret <kagit-çıktısı.png>
Çıktı: varlik/harita/sus/*.webp ve varlik/harita/sus/DONUSUM.json (kaynak SHA-256, kutu, adımlar, boyut).
"""
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

HAM, OYUN, KAGIT_CIKTI = sys.argv[1:4]
CIKIS = os.path.join(OYUN, "varlik/harita/sus")
os.makedirs(CIKIS, exist_ok=True)
KAGIT_TONU = np.array([0.949, 0.902, 0.776], np.float32)  # #f2e6c6: süs katmanının kâğıdı (harita-v3-sus.js KAGIT)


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
    if m.sum() < 5000:  # kutu tuvalin neredeyse tamamı: kenar şeridi kullanılır
        m[:] = False
        m[:24], m[-24:], m[:, :24], m[:, -24:] = True, True, True, True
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
    return np.clip(renk, 0, 1), a, a0


def dolgu(a0, tur, kapama):
    """Opak dolgu maskesi. 'tum': çizimin içindeki her boşluk; 'doku': yalnız taramalı ya da boyalı boşluklar (yelken,
    tekne); halatların arasındaki düz kâğıt saydam kalır."""
    cizim = ndimage.binary_closing(a0 > 0.12, structure=np.ones((3, 3)), iterations=kapama)
    ic = ndimage.binary_fill_holes(cizim)
    if tur == "tum":
        return ic
    bosluk, n = ndimage.label(ic & ~cizim)
    if not n:
        return cizim
    ort = ndimage.mean(a0, bosluk, index=np.arange(1, n + 1))
    dolu = np.concatenate([[False], ort > 0.035])
    return cizim | dolu[bosluk]


def rotus_kagit(img, bg, kutular):
    for x0, y0, x1, y1 in kutular:
        img[y0:y1, x0:x1] = bg[y0:y1, x0:x1]


def rotus_kizil(n, kutular):
    """Kutudaki kızıl (kırmızı baskın) pikselleri en yakın kızıl olmayan pikselin rengiyle değiştirir."""
    for x0, y0, x1, y1 in kutular:
        p = n[y0:y1, x0:x1]
        kizil = (p[..., 0] - p[..., 1] > 0.12) & (p[..., 0] - p[..., 2] > 0.12)
        kizil = ndimage.binary_dilation(kizil, iterations=3)
        _, (iy, ix) = ndimage.distance_transform_edt(kizil, return_indices=True)
        n[y0:y1, x0:x1] = p[iy, ix]


def kaydet(rgba, ad, genislik, kucuk=None):
    im = Image.fromarray((np.clip(rgba, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")
    yukseklik = round(im.height * genislik / im.width)
    im = im.resize((genislik, yukseklik), Image.LANCZOS)
    yol = os.path.join(CIKIS, f"{ad}.webp")
    im.save(yol, "WEBP", quality=86, method=6, alpha_quality=90)
    cikti = [{"dosya": f"varlik/harita/sus/{ad}.webp", "boyut": [genislik, yukseklik], "bayt": os.path.getsize(yol)}]
    if kucuk:
        k = im.resize((kucuk, round(yukseklik * kucuk / genislik)), Image.LANCZOS)
        yol = os.path.join(CIKIS, f"{ad}@sm.webp")
        k.save(yol, "WEBP", quality=84, method=6, alpha_quality=90)
        cikti.append({"dosya": f"varlik/harita/sus/{ad}@sm.webp", "boyut": list(k.size), "bayt": os.path.getsize(yol)})
    return cikti


# (kaynak, çıktı adı, mürekkep kutusu [x0, y0, x1, y1], ayarlar). Kutular denetimden (HAM4-DENETIM.md); sonra küçük pay.
SUSLER = [
    ("sus.kose.2.png", "kose", [33, 30, 650, 663], {"genislik": 200, "esik": 0.05,
        "kagit": [[455, 62, 700, 88], [660, 62, 702, 106], [64, 445, 93, 726], [64, 680, 112, 726]],
        "not": "Köşedeki 'j' biçimli iki ince çizgi uzantısı silindi (harf benzeri; kodla çizilen çift çizgiyle de çakışır)."}),
    ("kartus.cerceve.2.png", "kartus", [146, 406, 1390, 1112], {"genislik": 600, "kucuk": 320, "esik": 0.04, "dolgu": "tum", "kapama": 4,
        "not": "İç alan opak kâğıt tonuyla doldurulur: başlık ve ölçek rumba ve dalgaların üstünde okunur."}),
    ("gul.pusula.2.png", "pusula", [354, 215, 1181, 1110], {"genislik": 420, "kucuk": 210, "esik": 0.04, "dolgu": "tum", "kapama": 6,
        "not": "Güney ucundaki ikinci zambak kırpıldı (y > 1110): kuzey tek kalsın. Gül opak kâğıt tonuyla doldurulur."}),
    ("gemi.yelkenli.2.png", "yelkenli", [339, 282, 1194, 1196], {"genislik": 220, "esik": 0.05, "dolgu": "tum", "kapama": 6,
        "kizil": [[445, 600, 505, 655], [1015, 602, 1072, 655]],
        "not": "Yelkenlerdeki iki küçük kızıl iz yelken rengine döndürüldü (başıboş, bayrağa benzer işaret)."}),
    ("sehir.kale.3.png", "sehir-nehir", [53, 407, 1492, 1010], {"genislik": 220, "esik": 0.05, "dolgu": "tum", "kapama": 4,
        "not": "Su yansımasının alt bölümü (y > 1010) kırpıldı. Edirne için."}),
    ("sehir.kale.1.png", "sehir-sur", [138, 540, 1408, 1107], {"genislik": 220, "esik": 0.05, "dolgu": "tum", "kapama": 4, "not": "Bursa ve Konya için."}),
    ("sehir.hisar.1.png", "sehir-hisar", [27, 406, 1492, 1146], {"genislik": 200, "esik": 0.05, "dolgu": "tum", "kapama": 4, "not": "Amasya için (tepe kalesi)."}),
    ("dag.kume.1.png", "dag-1", [81, 483, 1469, 1031], {"genislik": 220, "esik": 0.05, "not": ""}),
    ("dag.kume.2.png", "dag-2", [26, 564, 1513, 976], {"genislik": 260, "esik": 0.05, "not": ""}),
    ("dag.kume.4.png", "dag-4", [1, 870, 1532, 1214], {"genislik": 280, "esik": 0.05, "not": "Çok yassı (5,2:1): yalnız uzun sıradağlarda, en az 60 birim genişlikte."}),
    ("orman.kume.1.png", "orman-1", [324, 317, 1203, 1222], {"genislik": 140, "esik": 0.05, "solma": [1060, 1150],
        "not": "Ağaçların altındaki yeşil yıkama y 1060-1150 arasında yumuşakça silindi."}),
]

kayit = {"kaynak": "PR #389 (assets/fetret-gorseller-4) varlik/ham4/", "susler": [], "kagit": None}
for kaynak, ad, kutu, ay in SUSLER:
    img = oku(kaynak)
    bg = arka_plan(img, kutu)
    if ay.get("kagit"):
        rotus_kagit(img, bg, ay["kagit"])
    n = np.clip(img / np.maximum(bg, 1e-3), 0, 1)
    if ay.get("kizil"):
        rotus_kizil(n, ay["kizil"])
    if ay.get("solma"):
        y0, y1 = ay["solma"]
        t = np.clip((np.arange(n.shape[0]) - y0) / (y1 - y0), 0, 1)[:, None, None]
        n = 1 - (1 - n) * (1 - t)
    renk, a, a0 = renk_alfa(n, ay["esik"])
    if ay.get("dolgu"):
        m = dolgu(a0, ay["dolgu"], ay.get("kapama", 3))
        renk = np.where(m[..., None], n * KAGIT_TONU, renk)
        a = np.where(m, 1.0, a)
    x0, y0, x1, y1 = kutu
    rgba = np.dstack([renk, a])[y0:y1, x0:x1]
    cikti = kaydet(rgba, ad, ay["genislik"], ay.get("kucuk"))
    kayit["susler"].append({"kaynak": kaynak, "sha256": sha(kaynak), "kutu": kutu, "ad": ad, "cikti": cikti, "not": ay["not"]})
    print(ad, [c["bayt"] for c in cikti])

# --- Parşömen: harita.zemin.2 ---
ZEMIN = "harita.zemin.2.png"
img = oku(ZEMIN)
h, w, _ = img.shape
# Kat izi: y≈860-878 boyunca 4-5 ton koyu ince çift çizgi. Satır ortalaması geniş pencereyle yumuşatılıp oranla düzeltilir.
satir = ndimage.uniform_filter1d(img.mean(1), 3, axis=0)
yumusak = ndimage.uniform_filter1d(satir, 61, axis=0)
duzelt = np.ones((h, 3), np.float32)
duzelt[830:910] = yumusak[830:910] / satir[830:910]
img *= duzelt[:, None, :]
# Lekeler: kahve leke (350-375, 1405-1440) ve iki küçük nokta; çevredeki kâğıtla doldurulur.
for (x0, y0, x1, y1) in [(340, 1395, 385, 1450), (1448, 284, 1468, 304), (2342, 1118, 2362, 1138)]:
    maske = np.zeros((h, w), bool)
    maske[y0:y1, x0:x1] = True
    _, (iy, ix) = ndimage.distance_transform_edt(maske, return_indices=True)
    halka = img[iy, ix]
    yumus = np.stack([ndimage.gaussian_filter(halka[..., c], 6) for c in range(3)], -1)
    tane = img - np.stack([ndimage.gaussian_filter(img[..., c], 6) for c in range(3)], -1)
    yama = yumus + np.roll(tane, (60, 60), axis=(0, 1))  # komşu kâğıdın tanesi: düz yama olmasın
    img[maske] = yama[maske]
# Ton: ortadaki kâğıdın ortancası kodla üretilen kâğıdın tabanına çekilir (aydınlatır ve sarıyı azaltır); kenar kararması ve
# doku oranca korunur. Mavi ve yeşil siyasi boyalar sararmasın.
TABAN = np.array([0.925, 0.866, 0.728], np.float32)
orta = img[h // 4 : 3 * h // 4, w // 4 : 3 * w // 4].reshape(-1, 3)
img = np.clip(img * (TABAN / np.median(orta, 0)), 0, 1)
Image.fromarray((img * 255 + 0.5).astype(np.uint8)).save(KAGIT_CIKTI)
kayit["kagit"] = {"kaynak": ZEMIN, "sha256": sha(ZEMIN), "cikti": "üreticiye --kagit ile verilir; zemin.webp içinde",
                  "not": "Kat izi (y 830-910) satır oranıyla, leke (340-385, 1395-1450) ve iki nokta komşu kâğıtla giderildi; ton kodla üretilen kâğıdın tabanına çekildi."}
json.dump(kayit, open(os.path.join(CIKIS, "DONUSUM.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("kağıt", KAGIT_CIKTI)
