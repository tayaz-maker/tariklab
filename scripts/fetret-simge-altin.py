#!/usr/bin/env python3
"""FETRET: boyalı simge takımının koyu zemin sürümü (altın kakma).

Takım (varlik/arayuz/ikonlar.webp ve küçük boyu ikonlar~kucuk.webp) kâğıt üstüne koyu mürekkeple çizilmiştir; koyu
arayüzde görünmez. Bu betik ikisinden de tek renkli birer maske üretir: mürekkebin koyuluğu saydamlığa geçer, renk stilden
gelir (tasarim/gece.css `.pikon`, `color`). Çizim aynıdır, yeni çizim yoktur; ham kaynaklar DONUSUM.json'da kayıtlıdır.

Kullanım: python3 -I scripts/fetret-simge-altin.py public/games/fetret
"""
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image

KLASOR = os.path.join(sys.argv[1], "varlik/arayuz")
US = 0.6  # mürekkep koyuluğu -> örtücülük eğrisi: ince çizgiler de seçilsin
TAKIM = {"ikonlar.webp": "ikonlar~altin.webp", "ikonlar~kucuk.webp": "ikonlar~kucuk~altin.webp"}

ozet = lambda yol: hashlib.sha256(open(yol, "rb").read()).hexdigest()
ana = json.load(open(os.path.join(KLASOR, "DONUSUM.json"), encoding="utf-8"))["dosyalar"]["ikonlar.webp"]
dosyalar = {}
for kaynak, hedef in TAKIM.items():
    yol = os.path.join(KLASOR, kaynak)
    a = np.asarray(Image.open(yol).convert("RGBA")).astype(np.float32) / 255
    isik = a[..., :3] @ np.array([0.3, 0.59, 0.11], np.float32)
    ortu = np.clip(a[..., 3] * np.clip(1 - isik, 0, 1) ** US * 1.08, 0, 1)
    maske = np.full((*ortu.shape, 4), 255, np.uint8)
    maske[..., 3] = (ortu * 255).round().astype(np.uint8)
    maske[..., 3][maske[..., 3] < 10] = 0
    cikti = os.path.join(KLASOR, hedef)
    Image.fromarray(maske, "RGBA").save(cikti, "WEBP", quality=1, alpha_quality=72, method=6)
    dosyalar[hedef] = {
        "kaynak": ana["kaynak"],
        "kaynakSha256": ana["kaynakSha256"],
        "turetildi": {"dosya": kaynak, "sha256": ozet(yol)},
        "bayt": os.path.getsize(cikti),
        "arac": ana["arac"],
        "uretimTarihi": ana["uretimTarihi"],
        "boyut": [maske.shape[1], maske.shape[0]],
        "not": "Koyu zemin için tek renkli maske: mürekkebin koyuluğu saydamlığa çevrildi, renk stilden gelir.",
    }
    print(hedef, maske.shape[1::-1], os.path.getsize(cikti))
with open(os.path.join(KLASOR, "DONUSUM-altin.json"), "w", encoding="utf-8") as f:
    json.dump({"surum": 1, "aciklama": "FETRET boyalı simge takımının koyu zemin (altın kakma) maskeleri: ikonlar.webp ve ikonlar~kucuk.webp'ten türetildi; yeni ham kaynak yok.", "dosyalar": dosyalar}, f, ensure_ascii=False, indent=1)
    f.write("\n")
