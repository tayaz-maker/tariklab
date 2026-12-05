"""FETRET: haritadaki hükümdar madalyonları (M5). Kurgusal portrelerden (#374, varlik/portre/kisi.*.webp; kayıt A031)
yüz bölgesi yuvarlak kesilir. PARTİ 13'teki oturan hükümdar minyatürleri gelene kadar geçicidir.

Kullanım: python3 -I scripts/fetret-madalyon.py <portre-klasörü> public/games/fetret
Çıktı: varlik/harita/madalyon/<güç>.webp (96x96, yuvarlak alfa) ve DONUSUM.json (kaynak SHA-256).
"""
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

PORTRE, OYUN = sys.argv[1:3]
CIKIS = os.path.join(OYUN, "varlik/harita/madalyon")
os.makedirs(CIKIS, exist_ok=True)
KISI = {
    "suleyman": "suleyman", "mehmed": "mehmed", "musa": "musa", "isa": "isa", "bizans": "manuel2", "sirbistan": "stefan",
    "eflak": "mircea", "germiyan": "yakub2", "candar": "isfendiyar", "karaman": "karamanoglu_mehmed", "aydin": "cuneyd",
}
BOY = 96
# Yüz kutusu, portrenin oranıyla (768x960): yatayda %20-80, dikeyde %6'dan başlayan kare.
X0, Y0, KENAR = 0.20, 0.06, 0.60
kayit = {}
for guc, kisi in KISI.items():
    yol = os.path.join(PORTRE, f"kisi.{kisi}.webp")
    im = Image.open(yol).convert("RGB")
    w, h = im.size
    k = round(KENAR * w)
    x, y = round(X0 * w), round(Y0 * h)
    kare = im.crop((x, y, x + k, y + k)).resize((BOY * 4, BOY * 4), Image.LANCZOS)
    maske = Image.new("L", kare.size, 0)
    ImageDraw.Draw(maske).ellipse((2, 2, kare.width - 3, kare.height - 3), fill=255)
    kare.putalpha(maske)
    kare = kare.resize((BOY, BOY), Image.LANCZOS)
    hedef = os.path.join(CIKIS, f"{guc}.webp")
    kare.save(hedef, "WEBP", quality=84, method=6, alpha_quality=90)
    kayit[guc] = {"kaynak": f"varlik/portre/kisi.{kisi}.webp", "sha256": hashlib.sha256(open(yol, "rb").read()).hexdigest(), "bayt": os.path.getsize(hedef)}
json.dump({"kutu": {"x": X0, "y": Y0, "kenar": KENAR}, "madalyonlar": kayit}, open(os.path.join(CIKIS, "DONUSUM.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print({k: v["bayt"] for k, v in kayit.items()})
