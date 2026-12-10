#!/usr/bin/env python3
"""FETRET: PARTİ 20 (ham12, PR #410) yeniden çizimlerinden tip portresini oyunun dosyalarına çevirir.

Ham dosyalar depoya girmez (PR birleştirilmez). Bu betik yalnız portreyi çevirir:
  tip.yeniceri.2 -> varlik/portre/tip.yeniceri.2{,@sm,@xs}.webp (768x960 <= 120 KB, 384x480, 192x240)
ham12'nin altı simgesi ve iki başlık resmi scripts/fetret-arayuz-donustur.mjs ile çevrilir (--ham12).

Yöntem öbür tip portreleriyle aynıdır (fetret-yeniden-donustur.py): 3:4 (1200x1600) -> 4:5, üstten kesilecek satır
scripts/fetret-portre-kirpma.json'dan; büyük boy bayt sınırına sığana dek kalite iner, küçük boylar aynı tavanlarla.
Üretim tarihi ham klasörün DOKUM.json kaydından okunur.

Kullanım (Python 3.9+, Pillow):
  python3 -I scripts/fetret-ham12-donustur.py <ham12> public/games/fetret
"""
import hashlib
import io
import json
import os
import sys

from PIL import Image

HAM12, OYUN = sys.argv[1:3]
VARLIK = os.path.join(OYUN, "varlik")
BURASI = os.path.dirname(os.path.abspath(__file__))
DOKUM = {d["dosya"]: d for d in json.load(open(os.path.join(HAM12, "DOKUM.json"), encoding="utf-8"))}


def webp(resim, kalite):
    tampon = io.BytesIO()
    resim.save(tampon, "WEBP", quality=kalite, method=6)
    return tampon.getvalue()


def sigdir(resim, sinir):
    for kalite in range(88, 59, -2):
        veri = webp(resim, kalite)
        if sinir is None or len(veri) <= sinir:
            return veri, kalite
    raise SystemExit(f"bayt sınırına sığmadı: {sinir}")


kayit_yolu = os.path.join(VARLIK, "gorsel-kaynak.json")
kayit = json.load(open(kayit_yolu, encoding="utf-8"))
KIRPMA = json.load(open(os.path.join(BURASI, "fetret-portre-kirpma.json"), encoding="utf-8"))["portre"]
BOYLAR = [("", (768, 960), 120_000, None), ("@sm", (384, 480), None, 80), ("@xs", (192, 240), None, 72)]
for kimlik in ("tip.yeniceri.2",):
    ad = f"{kimlik}.png"
    bayt = open(os.path.join(HAM12, ad), "rb").read()
    dokum = DOKUM[ad]
    assert dokum["filigran"] is False, f"{ad}: filigranlı ham çevrilmez"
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
        open(os.path.join(VARLIK, "portre", f"{kimlik}{ek}.webp"), "wb").write(veri)
        print(f"portre/{kimlik}{ek}.webp: {len(veri)} bayt (kalite {bu})")
        kayit["dosyalar"][f"portre/{kimlik}{ek}.webp"] = {
            "kaynak": f"ham12/{ad}",
            "kaynakSha256": hashlib.sha256(bayt).hexdigest(),
            "kaynakBoyut": list(kaynak.size),
            "kirpma": kutu,
            "boyut": list(boy),
            "bayt": len(veri),
            "kalite": bu,
            "arac": dokum["arac"],
            "uretimTarihi": dokum["tarih"],
        }

kayit["dosyalar"] = dict(sorted(kayit["dosyalar"].items()))
with open(kayit_yolu, "w", encoding="utf-8") as f:
    json.dump(kayit, f, ensure_ascii=False, indent=1)
    f.write("\n")
print("bitti; kayıt:", kayit_yolu)
