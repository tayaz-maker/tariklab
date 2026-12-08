#!/usr/bin/env python3
"""FETRET: boyalı simge takımının küçük boy sürümü (optik boy).

Takım (varlik/arayuz/ikonlar.webp, 96 px kare) 24 px ve üstünde iyi okunur; 16-20 px'te ince kalem çizgileri altı kat
küçülünce silikleşir. Bu betik aynı takımdan küçük boy için ikinci bir dosya üretir (ikonlar@kucuk.webp, 64 px kare):
her simge kendi kutusuna yayılır, çizgiler kalınlaştırılır ve koyulaştırılır. Yeni çizim yoktur; kaynak takımın
kendisidir (ham kaynaklar DONUSUM.json'da kayıtlı).

Kullanım: python3 -I scripts/fetret-simge-kucuk.py public/games/fetret [önizleme.png]
"""
import hashlib
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image

OYUN = sys.argv[1]
KLASOR = os.path.join(OYUN, "varlik/arayuz")
HUCRE, KUCUK = 96, 64
OLCU = []  # önizleme için: simge başına [doluluk, parlaklık, incelik, açıklık]
PAY = 7  # 96 px'lik hücrede simgenin çevresindeki boşluk (madalyonda köşeler yuvarlağın içinde kalsın)


def kucuk_hucre(h):
    """96 px RGBA hücre -> 64 px RGBA hücre (kutuya yayılmış, kalın ve koyu çizgili)."""
    a = h[..., 3].astype(np.float32) / 255
    ys, xs = np.nonzero(a > 0.06)
    if not len(xs):
        return np.zeros((KUCUK, KUCUK, 4), np.uint8)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    parca = h[y0:y1, x0:x1].astype(np.float32)
    pa = parca[..., 3:4] / 255
    on = np.dstack([parca[..., :3] * pa, pa * 255])  # alfa ile çarpılmış
    # Kutuya yay: uzun kenar hücreyi (pay hariç) doldurur.
    olcek = (HUCRE - 2 * PAY) / max(x1 - x0, y1 - y0)
    yeni = (max(1, round((x1 - x0) * olcek)), max(1, round((y1 - y0) * olcek)))
    on = cv2.resize(on, yeni, interpolation=cv2.INTER_CUBIC if olcek > 1 else cv2.INTER_AREA)
    tuval = np.zeros((HUCRE, HUCRE, 4), np.float32)
    ox, oy = (HUCRE - yeni[0]) // 2, (HUCRE - yeni[1]) // 2
    tuval[oy : oy + yeni[1], ox : ox + yeni[0]] = np.clip(on, 0, 255)
    alfa = tuval[..., 3] / 255
    renk = np.where(alfa[..., None] > 1e-3, tuval[..., :3] / np.maximum(alfa[..., None], 1e-3), 0)
    # Simgenin yapısı ölçülür. Takımda kâğıt rengi saydamlığa çevrildiği için soluk çizimin rengi değil alfası
    # düşüktür. İnce çizimler (tuğ, başak, ağaç) kalınlaşır, soluklar (soy ağacı, kış) koyulaşır; zaten dolgun ve
    # koyu olanlar (beşik, kitap, karga) az dokunulur, yoksa küçük boyda kara lekeye döner.
    boyali = alfa > 0.06
    doluluk = float(alfa.sum() / max(1.0, (yeni[0] * yeni[1])))  # kutunun ne kadarı boyalı
    alfa_ort = float(alfa[boyali].mean()) if boyali.any() else 1.0
    incelik = float(np.clip((0.55 - doluluk) / 0.35, 0, 1))  # 1: ince çizim, 0: dolgun
    solukluk = float(np.clip((0.8 - alfa_ort) / 0.4, 0, 1))  # 1: soluk, 0: koyu
    OLCU.append([round(doluluk, 2), round(alfa_ort, 2), round(incelik, 2), round(solukluk, 2)])
    # Kalınlaştır: alfa ve koyu renk komşuya taşar (ince çizimde tam, dolgunda hiç).
    cekirdek = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    koyuluk = 255 - renk.mean(axis=2)
    genis = cv2.dilate(alfa * (0.35 + 0.65 * koyuluk / 255), cekirdek)
    alfa2 = np.clip(np.maximum(alfa, genis * 0.9 * incelik), 0, 1)
    # Koyulaştır: soluk çizimde alfa eğrisi dikleşir (yarı saydam çizgi dolar), koyuda neredeyse aynı kalır.
    alfa2 = 1 - (1 - alfa2) ** (1.15 + 1.25 * solukluk)
    yayik = cv2.erode(np.where(alfa[..., None] > 0.05, renk, 255).astype(np.float32), cekirdek)
    renk2 = np.where(alfa[..., None] > 0.05, renk * (1 - incelik) + yayik * incelik, yayik)
    renk2 = np.where(alfa2[..., None] > 1e-3, renk2, 0)
    isik = renk2.mean(axis=2, keepdims=True)
    renk2 = np.clip(isik + (renk2 - isik) * 1.15, 0, 255)  # doygunluk biraz artar
    on2 = np.dstack([renk2 * alfa2[..., None], alfa2 * 255])
    k = cv2.resize(on2, (KUCUK, KUCUK), interpolation=cv2.INTER_AREA)
    ka = k[..., 3:4] / 255
    cikti = np.dstack([np.where(ka > 1e-3, k[..., :3] / np.maximum(ka, 1e-3), 0), k[..., 3]])
    return np.clip(cikti, 0, 255).round().astype(np.uint8)


kayit = json.load(open(os.path.join(KLASOR, "ikonlar.json"), encoding="utf-8"))
kaynak = os.path.join(KLASOR, "ikonlar.webp")
atlas = np.asarray(Image.open(kaynak).convert("RGBA"))
sutun, adet = kayit["sutun"], len(kayit["sira"])
satir = -(-adet // sutun)
assert atlas.shape[:2] == (satir * HUCRE, sutun * HUCRE), atlas.shape
cikti = np.zeros((satir * KUCUK, sutun * KUCUK, 4), np.uint8)
for i in range(adet):
    x, y = i % sutun, i // sutun
    cikti[y * KUCUK : (y + 1) * KUCUK, x * KUCUK : (x + 1) * KUCUK] = kucuk_hucre(atlas[y * HUCRE : (y + 1) * HUCRE, x * HUCRE : (x + 1) * HUCRE])
hedef = os.path.join(KLASOR, "ikonlar@kucuk.webp")
Image.fromarray(cikti, "RGBA").save(hedef, "WEBP", quality=84, method=6, exact=False)
ana = json.load(open(os.path.join(KLASOR, "DONUSUM.json"), encoding="utf-8"))["dosyalar"]["ikonlar.webp"]
dokum = {
    "surum": 1,
    "aciklama": "FETRET boyalı simge takımının küçük boy (optik) sürümü: ikonlar.webp'ten türetildi; yeni ham kaynak yok.",
    "dosyalar": {
        "ikonlar@kucuk.webp": {
            "kaynak": ana["kaynak"],
            "kaynakSha256": ana["kaynakSha256"],
            "turetildi": {"dosya": "ikonlar.webp", "sha256": hashlib.sha256(open(kaynak, "rb").read()).hexdigest()},
            "bayt": os.path.getsize(hedef),
            "arac": ana["arac"],
            "uretimTarihi": ana["uretimTarihi"],
            "boyut": [sutun * KUCUK, satir * KUCUK],
            "hucre": KUCUK,
            "not": "Her simge kutusuna yayıldı; ince çizimler kalınlaştırıldı, soluklar koyulaştırıldı (simgenin kendisi 26 px altında gösterilirken).",
        }
    },
}
with open(os.path.join(KLASOR, "DONUSUM-kucuk.json"), "w", encoding="utf-8") as f:
    json.dump(dokum, f, ensure_ascii=False, indent=1)
    f.write("\n")
print(json.dumps({"dosya": "ikonlar@kucuk.webp", "boyut": dokum["dosyalar"]["ikonlar@kucuk.webp"]["boyut"], "bayt": os.path.getsize(hedef)}))

if len(sys.argv) > 2:
    # Önizleme: her simge 16, 18, 20, 24 px'te; üstte eski (96 px takımdan), altta yeni (64 px takımdan); açık ve koyu zemin.
    boylar = [16, 18, 20, 24]
    kat = 3  # ekranda rahat bakmak için büyütme (en yakın komşu)
    en = sum(boylar) + 6 * len(boylar) + 8
    def serit(zemin, madalyon):
        s = np.zeros((2 * 30, adet * en, 3), np.float32)
        s[:] = zemin
        for i in range(adet):
            x, y = i % sutun, i // sutun
            for sat, (kay, hu) in enumerate([(atlas, HUCRE), (cikti, KUCUK)]):
                h = kay[y * hu : (y + 1) * hu, x * hu : (x + 1) * hu].astype(np.float32)
                px = i * en + 4
                for b in boylar:
                    ic = round(b * 0.78) if madalyon else b
                    ha = h[..., 3:4] / 255
                    k = cv2.resize(np.dstack([h[..., :3] * ha, ha * 255]), (ic, ic), interpolation=cv2.INTER_AREA)
                    ka = k[..., 3:4] / 255
                    oy = sat * 30 + (30 - b) // 2
                    if madalyon:
                        cv2.circle(s, (px + b // 2, oy + b // 2), b // 2, (244, 234, 208), -1, cv2.LINE_AA)
                    d = (b - ic) // 2
                    bolge = s[oy + d : oy + d + ic, px + d : px + d + ic]
                    bolge[:] = bolge * (1 - ka) + k[..., :3]
                    px += b + 6
        return s
    sayfa = np.vstack([serit((244, 234, 208), False), serit((22, 48, 79), True)])
    # 35 simge tek satıra sığmaz: 12'şerli satırlara böl
    parcalar = []
    for bas in range(0, adet, 12):
        p = sayfa[:, bas * en : min(adet, bas + 12) * en]
        if p.shape[1] < 12 * en:
            p = np.hstack([p, np.full((p.shape[0], 12 * en - p.shape[1], 3), 244, np.float32)])
        parcalar.append(p)
        parcalar.append(np.full((6, 12 * en, 3), 120, np.float32))
    son = np.clip(np.vstack(parcalar), 0, 255).astype(np.uint8)
    son = cv2.resize(son, (son.shape[1] * kat, son.shape[0] * kat), interpolation=cv2.INTER_NEAREST)
    Image.fromarray(son).save(sys.argv[2])
    print("ölçüler:", json.dumps(OLCU, ensure_ascii=False))
