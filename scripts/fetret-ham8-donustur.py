"""FETRET: Grok PARTİ 16 harita çizimlerini (ham8, PR #403) haritanın süs katmanına çevirir.

Girdi: PR #403'ün varlik/ham8/ klasörü (birleştirilmez; ham dosyalar depoya girmez). Yalnız denetimden geçen VE haritada
yeri olan dosyalar çevrilir (docs/fetret/gorsel/harita-v3/HAM8-DENETIM.md). KULLANILMAZ (kullanıcı kararı): dag.kume.5,
dag.kume.7, dalga.kume.8, sehir.han.2. Yöntem scripts/fetret-ham4-donustur.py ile aynıdır; o betik yerel içe aktarma
olmadan (python3 -I) çalıştığı için yardımcılar burada yinelenir:
  1. Arka plan: mürekkep kutusunun dışındaki kâğıttan ikinci derece yüzey uydurulur; görüntü ona bölünür (kâğıt beyaz olur).
  2. Renk-alfa: beyaz saydam olur, mürekkep ve boya kalır.
  3. Dolgu (yalnız şehir çizimleri ve gemiler): çizimin içi opak kâğıt tonuyla doldurulur; altındaki boya, sınır ve dalga
     görünmez. Kara süsleri (kervan, ordugâh, han, köy) ve damgalar (dağ, ağaç) doldurulmaz: mürekkep gibi durur.
  4. Kırpma, küçültme, WebP (alfalı).

Kullanım (Python 3.11+, numpy, scipy, Pillow):
  python3 -I scripts/fetret-ham8-donustur.py <ham8-klasörü> public/games/fetret
Çıktı: varlik/harita/sus/*.webp (aşağıdaki SUSLER) ve varlik/harita/sus/DONUSUM-ham8.json (kaynak SHA-256, kutu, boyut).
"""
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

HAM, OYUN = sys.argv[1:3]
SUS = os.path.join(OYUN, "varlik/harita/sus")
os.makedirs(SUS, exist_ok=True)
KAGIT_TONU = np.array([0.949, 0.902, 0.776], np.float32)  # #f2e6c6: opak dolgunun kâğıt tonu (ham4 ile aynı)
YASAK = {"dag.kume.5.png", "dag.kume.7.png", "dalga.kume.8.png", "sehir.han.2.png"}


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


def kaydet(rgba, ad, genislik):
    im = Image.fromarray((np.clip(rgba, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")
    yukseklik = round(im.height * genislik / im.width)
    im = im.resize((genislik, yukseklik), Image.LANCZOS)
    yol = os.path.join(SUS, f"{ad}.webp")
    im.save(yol, "WEBP", quality=86, method=6, alpha_quality=90)
    return [{"dosya": f"varlik/harita/sus/{ad}.webp", "boyut": [genislik, yukseklik], "bayt": os.path.getsize(yol)}]


# (kaynak, çıktı adı, mürekkep kutusu [x0, y0, x1, y1], ayarlar). Kutular ölçülmüştür (kâğıttan sapan piksellerin kutusu),
# küçük payla.
SUSLER = [
    # Gemiler: kadırga yeniden çizimi (ham4'teki kadırga elenmişti; o güne dek kodla çiziliyordu) ve ikinci bir yelkenli.
    ("gemi.kadirga.4.png", "kadirga", [315, 389, 1226, 1068], {"genislik": 240, "esik": 0.05, "dolgu": "doku", "kapama": 5,
        "not": "Kürekli, tek direkli, Latin yelkenli kadırga; kızıl flama. Tekne ve yelken opak, halat araları saydam."}),
    ("gemi.yelkenli.4.png", "yelkenli-2", [325, 269, 1234, 1165], {"genislik": 220, "esik": 0.05, "dolgu": "doku", "kapama": 5,
        "not": "Tek direkli, kare yelkenli yuvarlak tekne (koka): Karadeniz ticaret yolu."}),
    # Kabartma damgaları.
    ("dag.kume.6.png", "dag-6", [16, 535, 1525, 1032], {"genislik": 280, "esik": 0.05,
        "not": "Etekleri taramalı geniş sıradağ (3:1): uzun, yatay sırtlarda dag-4 ile dönüşümlü."}),
    ("orman.kume.3.png", "orman-3", [406, 396, 1131, 1059], {"genislik": 120, "esik": 0.05, "not": "Köknar kümesi: yüksek ve kuzey ormanları."}),
    ("orman.kume.4.png", "orman-4", [172, 260, 1370, 1270], {"genislik": 150, "esik": 0.05, "solma": [1170, 1262],
        "not": "Yapraklı ağaç kümesi: ova ve yayla ormanları. Ağaçların altındaki zemin lekesi alt kenarda yumuşakça silindi."}),
    # Kara süsleri.
    ("kervan.deve.2.png", "kervan-2", [130, 447, 1416, 1007], {"genislik": 220, "esik": 0.05, "not": "Üç develi kervan, iki binici."}),
    ("ordugah.cadir.3.png", "ordugah-3", [184, 417, 1350, 1141], {"genislik": 200, "esik": 0.05, "not": "Topak evler, tuğ ve otlayan atlar: Türkmen obası."}),
    ("ordugah.cadir.4.png", "ordugah-4", [170, 286, 1357, 1254], {"genislik": 190, "esik": 0.05, "not": "Dört çadır ve ocak: sefer ordugâhı."}),
    ("sehir.han.1.png", "han", [73, 339, 1484, 1206], {"genislik": 200, "esik": 0.04, "not": "Avlulu, burçlu kervansaray: Konya-Aksaray yolu (Sultan Hanı)."}),
    ("sehir.koy.1.png", "koy-1", [118, 356, 1420, 1280], {"genislik": 190, "esik": 0.05, "not": "Kiremit damlı, servili köy; küçük minare."}),
    ("sehir.koy.3.png", "koy-3", [28, 272, 1517, 1259], {"genislik": 200, "esik": 0.05, "not": "Yamaç köyü, taş minare, bağlar."}),
    # Şehir çizimleri (işaret katmanında çizilir: içi opak).
    ("sehir.hisar.3.png", "sehir-hisar-3", [196, 323, 1361, 1237], {"genislik": 200, "esik": 0.05, "dolgu": "tum", "kapama": 4, "not": "Kayalık tepede iç kale ve sur: Ankara için."}),
    ("sehir.liman.3.png", "sehir-liman-3", [262, 407, 1284, 1127], {"genislik": 200, "esik": 0.05, "dolgu": "tum", "kapama": 4, "not": "Surlu liman şehri, mendirek ve kadırgalar: Gelibolu için (donanma üssü)."}),
    ("sehir.kale.6.png", "sehir-kale-6", [218, 326, 1328, 1307], {"genislik": 190, "esik": 0.05, "dolgu": "tum", "kapama": 4, "not": "Yamaca tırmanan surlar, kubbeli kilise: Selanik için."}),
]

kayit = {"kaynak": "PR #403 (assets/fetret-gorseller-8) varlik/ham8/", "kullanilmaz": sorted(YASAK), "susler": []}
for kaynak, ad, kutu, ay in SUSLER:
    assert kaynak not in YASAK, kaynak
    img = oku(kaynak)
    n = np.clip(img / np.maximum(arka_plan(img, kutu), 1e-3), 0, 1)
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
    cikti = kaydet(np.dstack([renk, a])[max(0, y0) : y1, max(0, x0) : x1], ad, ay["genislik"])
    kayit["susler"].append({"kaynak": kaynak, "sha256": sha(kaynak), "kutu": kutu, "ad": ad, "cikti": cikti, "not": ay["not"]})
    print(ad, [c["bayt"] for c in cikti])
json.dump(kayit, open(os.path.join(SUS, "DONUSUM-ham8.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
