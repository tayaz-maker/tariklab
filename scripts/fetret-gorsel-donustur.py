#!/usr/bin/env python3
"""FETRET: Grok'un ham görsellerini (varlik/ham/) oyunun kullandığı WebP boylarına çevirir.

Kullanım:
  python3 -I scripts/fetret-gorsel-donustur.py --ham <ham-klasoru> [--cikti public/games/fetret/varlik]
                                              [--yalniz kimlik1,kimlik2] [--haric kimlik1,kimlik2]
                                              [--kirpma scripts/fetret-portre-kirpma.json]

Ham klasör Grok'un dalındaki public/games/fetret/varlik/ham/ düzenindedir (portre/, olay/, kapak/, DOKUM.json).
İkinci ham parti (PR #379, varlik/ham2/) düz bir klasördür: tür dosya adının ilk parçasıdır (sahne.*, son.*, menu.*)
ve DOKUM.json kayıtları yalın dosya adıyla tutulur. Klasörün adı (ham, ham2) kaynak yoluna yazılır.
Sürüm 2 partileri (ham3, ham6, ham9, ham10) de düzdür ve olay görsellerini genel.* ve kr.* adıyla taşır: klasörde
olay/ alt klasörü yoksa bu iki ön ekli dosyalar olay sayılır.
Kurallar (docs/fetret/GROK-ISTEMLERI.md, BRIEF.md §10):
  portre  4:5  768x960 (<= 120 KB), 384x480 (@sm), 192x240 (@xs)
  olay    16:9 1280x720 (<= 180 KB), 640x360 (@sm)
  kapak   16:9 1600x900 (<= 220 KB), 800x450 (@sm); og 1200x630 aynı kapaktan ortadan kırpılır
  sahne, son, menu   olayla aynı: 16:9 1280x720 (<= 180 KB), 640x360 (@sm)
(KB = 1000 bayt.) Grok'un ayrı og görseli kullanılmaz: og, kapakla aynı kompozisyon olmalıdır.
Kırpma: portrede (3:4 -> 4:5) üstten kesilecek satır sayısı --kirpma dosyasından okunur (göz çizgisi çıktının üçte
birinde, baş üstü kesilmeden); dosyada yoksa fazlalığın tamamı ALTTAN kesilir. Yatay görsellerde ortadan kesilir.
Kalite: en büyük boy bayt sınırına sığana dek WebP kalitesi 88'den aşağı inilir (en az 60); küçük boylar aynı kaliteyi,
en çok kendi tavanlarını (@sm 80, @xs 72) kullanır. Üst veri (EXIF, XMP, ICC dışı) yazılmaz. Her çıktı varlik/gorsel-kaynak.json'a kaynağıyla birlikte kaydedilir.
"""
import argparse
import hashlib
import io
import json
import os
import sys

from PIL import Image

# (ek, boy, bayt sınırı, kalite tavanı). Küçük boylarda kalite farkı gözle seçilmez; tavan, portrelerin @xs takımını
# BRIEF §11.4'teki "portre toplamı < 400 KB" bütçesine sığdırır.
KURAL = {
    "portre": {"oran": (4, 5), "kirp": "alt", "boylar": [("", (768, 960), 120_000, None), ("@sm", (384, 480), None, 80), ("@xs", (192, 240), None, 72)]},
    "olay": {"oran": (16, 9), "kirp": "orta", "boylar": [("", (1280, 720), 180_000, None), ("@sm", (640, 360), None, 80)]},
    "kapak": {"oran": (16, 9), "kirp": "orta", "boylar": [("", (1600, 900), 220_000, None), ("@sm", (800, 450), None, 80)]},
}
OG = (1200, 630)
# Düz klasördeki türler (ham2/): kuralları olayla aynıdır.
DUZ = ("sahne", "son", "menu")
for _tur in DUZ:
    KURAL[_tur] = KURAL["olay"]
# Düz klasörde olay görsellerinin ön ekleri (sürüm 2 partileri).
DUZ_OLAY = ("genel.", "kr.")


def kirp(resim, oran, yontem, ust=None):
    g, y = resim.size
    hedef = oran[0] / oran[1]
    if abs(g / y - hedef) < 1e-3:
        return resim, (0, 0, g, y)
    if g / y > hedef:  # fazla geniş: yanlardan
        yeni = round(y * hedef)
        x0 = (g - yeni) // 2
        kutu = (x0, 0, x0 + yeni, y)
    else:  # fazla uzun
        yeni = round(g / hedef)
        if ust is not None:
            y0 = max(0, min(int(ust), y - yeni))
        else:
            y0 = 0 if yontem == "alt" else (y - yeni) // 2
        kutu = (0, y0, g, y0 + yeni)
    return resim.crop(kutu), kutu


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


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ham", required=True)
    ap.add_argument("--cikti", default=os.path.join(os.path.dirname(__file__), "..", "public", "games", "fetret", "varlik"))
    ap.add_argument("--yalniz", default="")
    ap.add_argument("--haric", default="")
    ap.add_argument("--kirpma", default=os.path.join(os.path.dirname(__file__), "fetret-portre-kirpma.json"))
    a = ap.parse_args()
    ust_kesim = {}
    if a.kirpma and os.path.exists(a.kirpma):
        ust_kesim = {k: v["y0"] for k, v in json.load(open(a.kirpma, encoding="utf-8"))["portre"].items()}
    yalniz = {x for x in a.yalniz.split(",") if x}
    haric = {x for x in a.haric.split(",") if x}
    dokum = {d["dosya"]: d for d in json.load(open(os.path.join(a.ham, "DOKUM.json"), encoding="utf-8"))}
    ham_ad = os.path.basename(os.path.normpath(a.ham))
    kayit_yolu = os.path.join(a.cikti, "gorsel-kaynak.json")
    kayit = json.load(open(kayit_yolu, encoding="utf-8")) if os.path.exists(kayit_yolu) else {"surum": 1, "dosyalar": {}}

    sayi = 0
    for tur, kural in KURAL.items():
        duz = tur in DUZ
        on_ekler = (tur + ".",)
        if tur == "olay" and not os.path.isdir(os.path.join(a.ham, "olay")):
            duz, on_ekler = True, DUZ_OLAY
        klasor = a.ham if duz else os.path.join(a.ham, tur)
        if not os.path.isdir(klasor):
            continue
        for ad in sorted(os.listdir(klasor)):
            if duz and not ad.startswith(on_ekler):
                continue
            kimlik, uzanti = os.path.splitext(ad)
            if uzanti.lower() not in (".png", ".jpg", ".jpeg", ".webp"):
                continue
            if (yalniz and kimlik not in yalniz) or kimlik in haric:
                continue
            if tur == "kapak" and kimlik != "kapak":
                continue
            ham_yol = os.path.join(klasor, ad)
            ham_bayt = open(ham_yol, "rb").read()
            kaynak = Image.open(io.BytesIO(ham_bayt)).convert("RGB")
            kirpik, kutu = kirp(kaynak, kural["oran"], kural["kirp"], ust_kesim.get(kimlik) if tur == "portre" else None)
            hedef_klasor = os.path.join(a.cikti, tur)
            os.makedirs(hedef_klasor, exist_ok=True)
            kalite = None
            ciktilar = list(kural["boylar"])
            if tur == "kapak":
                ciktilar.append(("og", OG, None, 82))
            for ek, boy, sinir, tavan in ciktilar:
                if ek == "og":
                    og_kaynak, _ = kirp(kaynak, OG, "orta")
                    resim = og_kaynak.resize(OG, Image.LANCZOS)
                    bu_kalite = min(kalite or 82, tavan)
                    veri = webp(resim, bu_kalite)
                    dosya = "og.webp"
                else:
                    resim = kirpik.resize(boy, Image.LANCZOS)
                    if kalite is None:
                        veri, kalite = sigdir(resim, sinir)
                        bu_kalite = kalite
                    else:
                        bu_kalite = min(kalite, tavan) if tavan else kalite
                        veri = webp(resim, bu_kalite)
                    dosya = f"{kimlik}{ek}.webp"
                if sinir is not None and len(veri) > sinir:
                    raise SystemExit(f"{dosya}: {len(veri)} bayt > {sinir}")
                open(os.path.join(hedef_klasor, dosya), "wb").write(veri)
                d = dokum.get(ad if duz else f"{tur}/{ad}", {})
                kayit["dosyalar"][f"{tur}/{dosya}"] = {
                    "kaynak": f"{ham_ad}/{ad}" if duz else f"{ham_ad}/{tur}/{ad}",
                    "kaynakSha256": hashlib.sha256(ham_bayt).hexdigest(),
                    "kaynakBoyut": list(kaynak.size),
                    "kirpma": list(kutu) if ek != "og" else "orta 1200:630",
                    "boyut": list(boy),
                    "bayt": len(veri),
                    "kalite": bu_kalite,
                    "arac": d.get("arac", ""),
                    "uretimTarihi": d.get("tarih", ""),
                }
                sayi += 1
    kayit["dosyalar"] = dict(sorted(kayit["dosyalar"].items()))
    with open(kayit_yolu, "w", encoding="utf-8") as f:
        json.dump(kayit, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(f"{sayi} dosya yazıldı; kayıt: {kayit_yolu}")


if __name__ == "__main__":
    sys.exit(main())
