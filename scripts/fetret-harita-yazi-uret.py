#!/usr/bin/env python3
"""FETRET harita yazısını (Fondamento, SIL OFL 1.1) kaynağından yeniden üretir: WOFF2, yeni aile adıyla.

Neden yeni ad: Fondamento'nun lisansı "Fondamento" adını Ayrılmış Yazı Tipi Adı (Reserved Font Name) olarak bildirir.
OFL 1.1'e göre biçim değiştirmek (TTF -> WOFF2) de "Modified Version" sayılır ve değiştirilmiş sürüm ayrılmış adı
kullanıcıya gösterilen birincil ad olarak taşıyamaz (koşul 3). Bu yüzden aile adı "Fetret Harita" yapılır. Telif
bildirimi (ad kaydı 0 ve 10), lisans (13, 14) ve tasarımcı bilgisi olduğu gibi kalır; OFL.txt bayt bayt kopyalanır.

Glif, çizim ve OpenType özelliklerine dokunulmaz (alt küme yok). Yalnız iki tablo düşer: FFTM (FontForge zaman damgası)
ve DSIG (dijital imza; dosya değişince geçersizdir).

Çalıştırma (depo kökünden; fonttools ve brotli gerekir, sürümler scripts/fetret-yazi-uret.py ile aynı):
    /tmp/fetret-yazi-venv/bin/python -I scripts/fetret-harita-yazi-uret.py [--onbellek DIZIN]
Çıktı: public/games/fetret/varlik/yazi/harita/fetret-harita.woff2 ve OFL.txt
"""

import argparse
import hashlib
import os
import shutil
import sys
import tempfile
import urllib.request

GOOGLE_FONTS_SHA = "ea38d571f5afd617cab890d5e86377c75ced3e99"
HAM_ADRES = "https://raw.githubusercontent.com/google/fonts/" + GOOGLE_FONTS_SHA + "/"
KAYNAKLAR = {
    "ofl/fondamento/Fondamento-Regular.ttf": "ee03a7ccb3b7cdf3cd095d0cc34f9e70c16b1779cbc7c466bf9077323a6ea764",
    "ofl/fondamento/OFL.txt": "382232d1add5623ba5b06394afa071f4eeecccb6d2b2bd02cfecff4a8a45065a",
}
AYRILMIS_AD = "Fondamento"
AILE = "Fetret Harita"
PS_AD = "FetretHarita-Regular"
# Kullanıcıya gösterilen ad kayıtları (ad kimliği -> yeni değer). 0, 7, 8, 9, 10, 11, 12, 13, 14 değişmez.
YENI_ADLAR = {
    1: AILE,
    3: PS_AD + " 1.000",
    4: AILE + " Regular",
    6: PS_AD,
    16: AILE,
    17: "Regular",
    18: AILE,
}
CIKTI = "fetret-harita.woff2"
CIKTI_SHA = "adad3228d4dc9d4cc4f72f5c84a5938114963a9603937657f1b9a1e0734cd786"  # fontTools 4.69.1, brotli 1.2.1
BEKLENEN_SURUM = {"fontTools": "4.69.1", "brotli": "1.2.1"}


def sha256(yol):
    with open(yol, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def indir(onbellek):
    yerel = {}
    for yol, ozet in KAYNAKLAR.items():
        hedef = os.path.join(onbellek, yol.replace("/", "__"))
        if not (os.path.exists(hedef) and sha256(hedef) == ozet):
            with urllib.request.urlopen(HAM_ADRES + yol, timeout=60) as yanit, open(hedef, "wb") as f:
                shutil.copyfileobj(yanit, f)
        if sha256(hedef) != ozet:
            sys.exit(f"HATA: {yol} özeti tutmuyor: {sha256(hedef)} (beklenen {ozet})")
        yerel[yol] = hedef
    return yerel


def main():
    kok = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    ap = argparse.ArgumentParser(description="FETRET harita yazısını üretir.")
    ap.add_argument("--cikti", default=os.path.join(kok, "public", "games", "fetret", "varlik", "yazi", "harita"))
    ap.add_argument("--onbellek", default=None)
    arg = ap.parse_args()

    import brotli
    import fontTools
    from fontTools.ttLib import TTFont

    surumler = {"fontTools": fontTools.version, "brotli": getattr(brotli, "__version__", "?")}
    for ad, beklenen in BEKLENEN_SURUM.items():
        if surumler[ad] != beklenen:
            print(f"UYARI: {ad} {surumler[ad]} (sınanan {beklenen}); baytlar farklı çıkabilir.")

    os.makedirs(arg.cikti, exist_ok=True)
    gecici = tempfile.mkdtemp(prefix="fetret-harita-yazi-")
    onbellek = arg.onbellek or gecici
    os.makedirs(onbellek, exist_ok=True)
    try:
        yerel = indir(onbellek)
        ofl = open(yerel["ofl/fondamento/OFL.txt"], encoding="utf-8").read()
        if f'Reserved Font Names "{AYRILMIS_AD}"' not in ofl:
            sys.exit("DUR: ayrılmış ad bildirimi beklendiği gibi değil; ad kararını yeniden gözden geçir.")
        # head.modified kaynaktaki gibi kalır (yoksa her üretim saatine göre farklı bayt çıkar).
        f = TTFont(yerel["ofl/fondamento/Fondamento-Regular.ttf"], recalcTimestamp=False)
        for tablo in ("FFTM", "DSIG"):
            if tablo in f:
                del f[tablo]
        ad = f["name"]
        for kayit in ad.names:
            if kayit.nameID in YENI_ADLAR:
                kayit.string = YENI_ADLAR[kayit.nameID]
        # Birincil adlarda ayrılmış ad kalmamalı; telif ve marka bildirimlerinde kalır (bildirim, ad değil).
        for kayit in ad.names:
            if kayit.nameID in YENI_ADLAR and AYRILMIS_AD.lower() in kayit.toUnicode().lower():
                sys.exit(f"HATA: ad kaydı {kayit.nameID} hâlâ ayrılmış adı taşıyor")
        if "Reserved" not in (ad.getDebugName(0) or ""):
            sys.exit("HATA: telif bildirimi (ad kaydı 0) kayıp")
        f.flavor = "woff2"
        hedef = os.path.join(arg.cikti, CIKTI)
        f.save(hedef)
        shutil.copyfile(yerel["ofl/fondamento/OFL.txt"], os.path.join(arg.cikti, "OFL.txt"))
        ozet = sha256(hedef)
        print(f"{CIKTI}: {os.path.getsize(hedef)} bayt, SHA-256 {ozet}")
        if CIKTI_SHA and ozet != CIKTI_SHA:
            sys.exit(f"HATA: çıktı özeti beklenenden farklı (beklenen {CIKTI_SHA})")
    finally:
        shutil.rmtree(gecici, ignore_errors=True)


if __name__ == "__main__":
    main()
