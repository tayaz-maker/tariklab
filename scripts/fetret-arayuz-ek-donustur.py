#!/usr/bin/env python3
"""FETRET sürüm 2: PARTİ 17'nin (ham9, PR #404) düzeltilmiş arayüz parçalarından geçenleri çevirir.

Ham dosyalar depoya girmez (PR #404 birleşmez); buraya yalnız çevrilmiş WebP dosyaları ve döküm yazılır.
  - muhur.2.png  -> varlik/arayuz/muhur.webp  (192x192, zemin saydam): karar ve oyun sonu penceresinde başlığın yanında
Denetim: docs/fetret/gorsel/surum-2/ARAYUZ-DENETIM.md §5.

Kullanım: python3 -I scripts/fetret-arayuz-ek-donustur.py <ham9 klasörü> public/games/fetret
"""
import hashlib
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image

HAM, OYUN = sys.argv[1], sys.argv[2]
MUHUR_BOY = 192
URETIM = "2026-12-07"  # ham9/DOKUM.json'daki üretim tarihi (PARTİ 17)


def sha(yol):
    with open(yol, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def muhur():
    """Krem zemin kenardan taşırma dolguyla ayrılır: mühürün içindeki krem desen (zeminle aynı renk) yerinde kalır."""
    kaynak = os.path.join(HAM, "muhur.2.png")
    bgr = cv2.imread(kaynak, cv2.IMREAD_COLOR)
    y, g = bgr.shape[:2]
    maske = np.zeros((y + 2, g + 2), np.uint8)
    for kose in [(0, 0), (g - 1, 0), (0, y - 1), (g - 1, y - 1)]:
        cv2.floodFill(bgr.copy(), maske, kose, 0, (14, 14, 14), (14, 14, 14), cv2.FLOODFILL_FIXED_RANGE | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
    zemin = maske[1:-1, 1:-1] > 0
    alfa = np.where(zemin, 0, 255).astype(np.uint8)
    alfa = cv2.erode(alfa, np.ones((3, 3), np.uint8))  # krem saçak kalmasın
    alfa = cv2.GaussianBlur(alfa, (0, 0), 1.2)
    ys, xs = np.nonzero(alfa > 8)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    kenar = max(x1 - x0, y1 - y0)
    pay = round(kenar * 0.04)
    kare = kenar + 2 * pay
    ox, oy = (x0 + x1) // 2 - kare // 2, (y0 + y1) // 2 - kare // 2
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32)
    a = alfa.astype(np.float32) / 255
    # Küçültmeden önce renk alfayla çarpılır: saydam zeminin kremi kenara bulaşmaz.
    carpik = np.dstack([rgb * a[..., None], a * 255])
    tuval = np.zeros((kare, kare, 4), np.float32)
    sx0, sy0 = max(ox, 0), max(oy, 0)
    sx1, sy1 = min(ox + kare, g), min(oy + kare, y)
    tuval[sy0 - oy : sy1 - oy, sx0 - ox : sx1 - ox] = carpik[sy0:sy1, sx0:sx1]
    kucuk = cv2.resize(tuval, (MUHUR_BOY, MUHUR_BOY), interpolation=cv2.INTER_AREA)
    ka = kucuk[..., 3:4] / 255
    renk = np.where(ka > 0, kucuk[..., :3] / np.maximum(ka, 1e-6), 0)
    cikti = np.dstack([np.clip(renk, 0, 255), np.clip(kucuk[..., 3], 0, 255)]).round().astype(np.uint8)
    hedef = os.path.join(OYUN, "varlik/arayuz/muhur.webp")
    Image.fromarray(cikti, "RGBA").save(hedef, "WEBP", quality=90, method=6, exact=False)
    return "muhur.webp", {
        "kaynak": ["ham9/muhur.2.png"],
        "kaynakSha256": [sha(kaynak)],
        "bayt": os.path.getsize(hedef),
        "arac": "Grok Imagine",
        "uretimTarihi": URETIM,
        "boyut": [MUHUR_BOY, MUHUR_BOY],
        "kutu": [int(x0), int(y0), int(x1), int(y1)],
        "not": "Kırmızı mum mühür, sekiz kollu geometrik rozet; yazı ve arma yok. Zemin kenardan dolguyla saydamlaştırıldı.",
    }


# Kayıt, ham7 takımının kaydıyla (DONUSUM.json) aynı biçimdedir: dosya adı -> ham kaynak, SHA-256, ölçü.
kayit = {
    "surum": 1,
    "aciklama": "FETRET arayüz takımına PARTİ 17 düzeltmelerinden eklenen parçalar: çevrilmiş dosyaların ham kaynakları (ham dosyalar depoda değildir; PR #404).",
    "dosyalar": dict([muhur()]),
}
with open(os.path.join(OYUN, "varlik/arayuz/DONUSUM-ham9.json"), "w", encoding="utf-8") as f:
    json.dump(kayit, f, ensure_ascii=False, indent=1)
    f.write("\n")
print(json.dumps({k: {"boyut": v["boyut"], "bayt": v["bayt"]} for k, v in kayit["dosyalar"].items()}, ensure_ascii=False))
