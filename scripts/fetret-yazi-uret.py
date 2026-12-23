#!/usr/bin/env python3
"""FETRET yazı tiplerini (Alegreya, Alegreya Sans, Spectral, Cormorant Garamond; SIL OFL 1.1) kaynağından yeniden üretir.

Çalıştırma (depo kökünden; fonttools ve brotli gerekir):
    python3 -m venv /tmp/fetret-yazi-venv
    /tmp/fetret-yazi-venv/bin/pip install fonttools==4.69.1 brotli==1.2.1
    /tmp/fetret-yazi-venv/bin/python -I scripts/fetret-yazi-uret.py
Seçenekler:
    --cikti DIZIN     çıktı klasörü (varsayılan: public/games/fetret/varlik/yazi/)
    --onbellek DIZIN  indirilen kaynak dosyaları burada tut, sonraki çalıştırmada yeniden kullan

Betik ne yapar:
  1. google/fonts deposunun SABİT bir işlemesinden (GOOGLE_FONTS_SHA) kaynak dosyaları indirir,
     her birinin SHA256 özetini doğrular; uymayan olursa durur.
  2. OFL.txt üst bilgisinde "Reserved Font Name" bildirimi olmadığını denetler (varsa durur: alt kümeye
     aynı ad verilemez).
  3. Alegreya (dik ve italik) ve Cormorant Garamond değişken yazı tiplerinden durağan örnekleri çıkarır.
  4. pyftsubset ile Latin + Latin Extended-A (ve birkaç noktalama/simge) alt kümesini woff2 olarak yazar,
     ipuçlarını (hinting) düşürür.
  5. OFL.txt dosyalarını bayt bayt kopyalar ve çıktıların SHA256 özetini beklenenle karşılaştırır.
"""

import argparse
import hashlib
import os
import shutil
import subprocess
import sys
import tempfile
import urllib.request

# google/fonts deposunun kaynak alınan işlemesi (main dalı, 2026-12-04'te çözüldü).
GOOGLE_FONTS_SHA = "ea38d571f5afd617cab890d5e86377c75ced3e99"
HAM_ADRES = "https://raw.githubusercontent.com/google/fonts/" + GOOGLE_FONTS_SHA + "/"

# Kaynak dosyalar: depodaki yol -> SHA256. ("[" ve "]" adreste %5B / %5D olarak yazılır.)
KAYNAKLAR = {
    "ofl/spectral/OFL.txt": "501d6ceca8e552630fe3aa9442b9a818565680a1a2f79f3fb8c13d6f309a9e98",
    "ofl/spectral/Spectral-Regular.ttf": "c89021dc20720c8d0dcf40b0b2f6e00c13665fa8041717f581396f51b8c78f5d",
    "ofl/spectral/Spectral-Italic.ttf": "7ec97244259db4008c4b1224c7914e5371c797c0044af9d85c2d761ba0e5f787",
    "ofl/spectral/Spectral-SemiBold.ttf": "5f86915a744832ecf6e4a17ab04bea091b9fa992ef5164ff65ae34c1da2fe94b",
    "ofl/cormorantgaramond/OFL.txt": "60700d351cac4650c51f3f9db318d2a420f8b45052dba2715eb5fec41f0f6956",
    "ofl/cormorantgaramond/CormorantGaramond[wght].ttf": "b20b7d9626dd956b2c5e558692ad328b1f19e3275e2782db4fa07670d83f35e0",
    "ofl/alegreya/OFL.txt": "f6f60d5d4cf4f4b1fc4e41353c897a2f5a16e6396c0cd8fa8bdfd2f4586a9a68",
    "ofl/alegreya/Alegreya[wght].ttf": "ba5564634b93a8f8ba57b48cd4f1ae7417d2b4656fbac779028679b00de3cf12",
    "ofl/alegreya/Alegreya-Italic[wght].ttf": "fa915eec76227935dc5fb678953c94b71287c360928013cfdb441dfe52f5a391",
    "ofl/alegreyasans/OFL.txt": "0677891e6a143f297350d260ad766ad33bfc18ed5fa4f213acf648d6b597ec1a",
    "ofl/alegreyasans/AlegreyaSans-Regular.ttf": "8fab634196007afca839f1e5a6fb300976daff55d8528b590ef032f01b14ea10",
    "ofl/alegreyasans/AlegreyaSans-Medium.ttf": "4b89fe7804fd1485ec2757795a53ffdb66e1206dd56f844c2d72b3c944815b43",
    "ofl/alegreyasans/AlegreyaSans-Bold.ttf": "a3055a1893759bdbd7504bb22abc583769e7974c49353176eac0b03792c9fb8e",
}

# Alt küme: Latin, Latin-1 Ek, Latin Genişletilmiş-A, birleşik aksanlar, tipografik noktalama, üst/alt
# rakamlar, birkaç ok ve simge. Yazı tipinde bulunmayan kod noktaları kendiliğinden düşer.
UNICODES = (
    "U+0020-007E,U+00A0-017F,U+0192,U+02C6,U+02C7,U+02D8,U+02D9,U+02DA,U+02DB,U+02DC,U+02DD,"
    "U+0300-0304,U+0306-0308,U+030A-030C,U+0326-0328,U+1E9E,U+2010-2015,U+2018-201E,U+2020-2022,"
    "U+2026,U+2030,U+2032,U+2033,U+2039,U+203A,U+2044,U+2070-2079,U+2080-2089,U+20AC,U+2116,U+2122,"
    "U+2190-2195,U+2212,U+2215,U+2219,U+221E,U+2248,U+2260,U+2264,U+2265,U+25A0-25FF,U+2600-26FF,U+2726"
)

# Spectral: bütün OpenType özellikleri korunur.
SPECTRAL_OZELLIK = "*"
# Cormorant Garamond: "*" ile toplam 200 KB bütçesi aşıldığından aalt ve ss01-ss15 (üslup takımları)
# dışarıda bırakılır; Türkçe/Lehçe locl, smcp/c2sc, tnum/lnum/onum, kern, liga ve ötekiler korunur.
CORMORANT_OZELLIK = (
    "c2sc,calt,case,ccmp,cv01,cv02,cv05,cv06,cv07,dlig,dnom,frac,hlig,liga,lnum,locl,"
    "numr,onum,ordn,sinf,smcp,subs,sups,tnum,zero,kern,mark,mkmk"
)

# Alegreya ve Alegreya Sans: arayüzde kullanılan özellikler yeter (üslup takımları ve süslü harfler düşer).
ALEGREYA_OZELLIK = "calt,case,ccmp,liga,lnum,onum,pnum,tnum,locl,smcp,c2sc,sups,subs,ordn,kern,mark,mkmk"

# Üretilecek woff2 dosyaları: (çıktı adı, kaynak yol, wght örneği ya da None, korunacak özellikler, SHA256)
CIKTILAR = [
    ("spectral-400.woff2", "ofl/spectral/Spectral-Regular.ttf", None, SPECTRAL_OZELLIK,
     "91814b6cea534792ba86291f0b22fabe23f15b7656d548732912a002dce4961d"),
    ("spectral-400-italik.woff2", "ofl/spectral/Spectral-Italic.ttf", None, SPECTRAL_OZELLIK,
     "f1b57c5fa4855ae4610d8b55bf0eeb81d43df6ba6320442ec09d6be2899d9304"),
    ("spectral-600.woff2", "ofl/spectral/Spectral-SemiBold.ttf", None, SPECTRAL_OZELLIK,
     "04468e68cf8445b2f4593a5a8c0c8c605553dcf454ec938102f5042e1a889cf9"),
    ("cormorant-garamond-600.woff2", "ofl/cormorantgaramond/CormorantGaramond[wght].ttf", 600,
     CORMORANT_OZELLIK, "a1558640790c9558b67c4529146ea4331c600a7b6b1f25ba9c6d164003695817"),
    ("cormorant-garamond-700.woff2", "ofl/cormorantgaramond/CormorantGaramond[wght].ttf", 700,
     CORMORANT_OZELLIK, "bfdc751292d0c721040c30052a0a7a666905642fb23e0c90f893e0e7ae12faca"),
    ("alegreya-400.woff2", "ofl/alegreya/Alegreya[wght].ttf", 400, ALEGREYA_OZELLIK,
     "77f8c44b73ed5643305da95f835ebcd8d9d44b9538c298b5b9ec11a33d65a44d"),
    ("alegreya-400-italik.woff2", "ofl/alegreya/Alegreya-Italic[wght].ttf", 400, ALEGREYA_OZELLIK,
     "2c3fee5416809a895c0a11f140ec5b9c9daa66911517afb055d7d88bac8f165c"),
    ("alegreya-700.woff2", "ofl/alegreya/Alegreya[wght].ttf", 700, ALEGREYA_OZELLIK,
     "87ef9bcd7e677e76446d670a2270fa0091a76657cb33b4a62080ff4697ae504a"),
    ("alegreya-sans-400.woff2", "ofl/alegreyasans/AlegreyaSans-Regular.ttf", None, ALEGREYA_OZELLIK,
     "d071ddb0127c76fbc7e1fc2e4ca2574d426b554b85598a2ebc756ee07e4baffb"),
    ("alegreya-sans-500.woff2", "ofl/alegreyasans/AlegreyaSans-Medium.ttf", None, ALEGREYA_OZELLIK,
     "17274bee9b233d4e46e66fb9642bd2af9ec96ba9eb11b1e223516c572e7fb56b"),
    ("alegreya-sans-700.woff2", "ofl/alegreyasans/AlegreyaSans-Bold.ttf", None, ALEGREYA_OZELLIK,
     "caa857a0c8a6eda1df2771e8aea58d9c0283e91c065141c2f128c405bcfc9db3"),
]

# Lisans metinleri: çıktı adı -> kaynak yol (bayt bayt kopya).
LISANSLAR = {
    "OFL-Spectral.txt": "ofl/spectral/OFL.txt",
    "OFL-CormorantGaramond.txt": "ofl/cormorantgaramond/OFL.txt",
    "OFL-Alegreya.txt": "ofl/alegreya/OFL.txt",
    "OFL-AlegreyaSans.txt": "ofl/alegreyasans/OFL.txt",
}

# Baytların birebir tutması için sınanan araç sürümleri.
BEKLENEN_SURUM = {"fontTools": "4.69.1", "brotli": "1.2.1"}


def sha256(yol):
    with open(yol, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def adres(yol):
    return HAM_ADRES + yol.replace("[", "%5B").replace("]", "%5D")


def indir(onbellek):
    """Kaynakları indirir (önbellekte doğru özetle varsa yeniden kullanır) ve özetleri doğrular."""
    yerel = {}
    for yol, ozet in KAYNAKLAR.items():
        hedef = os.path.join(onbellek, yol.replace("/", "__"))
        if not (os.path.exists(hedef) and sha256(hedef) == ozet):
            with urllib.request.urlopen(adres(yol), timeout=60) as yanit, open(hedef, "wb") as f:
                shutil.copyfileobj(yanit, f)
        gercek = sha256(hedef)
        if gercek != ozet:
            sys.exit(f"HATA: {yol} özeti tutmuyor: {gercek} (beklenen {ozet})")
        yerel[yol] = hedef
    return yerel


def rfn_denetle(ofl_yolu):
    """OFL üst bilgisinde (lisans gövdesinden önceki telif satırları) Reserved Font Name bildirimi var mı."""
    with open(ofl_yolu, encoding="utf-8") as f:
        metin = f.read()
    ust = metin.split("This Font Software is licensed under", 1)[0]
    if "reserved font name" in ust.lower():
        sys.exit(f"DUR: {ofl_yolu} bir Reserved Font Name bildiriyor; alt kümeye özgün ad verilemez.")


def calistir(komut, klasor):
    # Araçlar yalıtılmış kipte (-I) ve boş bir çalışma klasöründe çalışır.
    sonuc = subprocess.run([sys.executable, "-I", "-m"] + komut, cwd=klasor, capture_output=True, text=True)
    if sonuc.returncode != 0:
        sys.exit("HATA: " + " ".join(komut) + "\n" + sonuc.stdout + sonuc.stderr)


def main():
    kok = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    ap = argparse.ArgumentParser(description="FETRET yazı tiplerini üretir.")
    ap.add_argument("--cikti", default=os.path.join(kok, "public", "games", "fetret", "varlik", "yazi"))
    ap.add_argument("--onbellek", default=None)
    arg = ap.parse_args()

    import brotli
    import fontTools
    surumler = {"fontTools": fontTools.version, "brotli": getattr(brotli, "__version__", "?")}
    for ad, beklenen in BEKLENEN_SURUM.items():
        if surumler[ad] != beklenen:
            print(f"UYARI: {ad} {surumler[ad]} (sınanan {beklenen}); baytlar farklı çıkabilir.")

    os.makedirs(arg.cikti, exist_ok=True)
    gecici = tempfile.mkdtemp(prefix="fetret-yazi-")
    onbellek = arg.onbellek or os.path.join(gecici, "kaynak")
    os.makedirs(onbellek, exist_ok=True)
    calisma = os.path.join(gecici, "calisma")
    os.makedirs(calisma)
    try:
        yerel = indir(onbellek)
        for yol in LISANSLAR.values():
            rfn_denetle(yerel[yol])

        hata = False
        for ad, kaynak, wght, ozellik, beklenen in CIKTILAR:
            girdi = yerel[kaynak]
            if wght is not None:
                # Değişken yazı tipinden durağan örnek (adlar STAT'a göre güncellenir, zaman damgası korunur).
                ornek = os.path.join(calisma, f"ornek-{wght}.ttf")
                calistir(["fontTools.varLib.instancer", girdi, f"wght={wght}", "--update-name-table",
                          "--no-recalc-timestamp", "-q", "-o", ornek], calisma)
                girdi = ornek
            cikti = os.path.join(arg.cikti, ad)
            calistir(["fontTools.subset", girdi, f"--unicodes={UNICODES}", f"--layout-features={ozellik}",
                      "--flavor=woff2", "--name-IDs=*", "--name-languages=*", "--notdef-outline",
                      "--no-hinting", f"--output-file={cikti}"], calisma)
            ozet = sha256(cikti)
            durum = "tamam" if ozet == beklenen else "FARKLI (beklenen " + beklenen + ")"
            hata |= ozet != beklenen
            print(f"{ad:32} {os.path.getsize(cikti):7} B  {ozet}  {durum}")

        for ad, kaynak in LISANSLAR.items():
            shutil.copyfile(yerel[kaynak], os.path.join(arg.cikti, ad))
            print(f"{ad:32} {os.path.getsize(yerel[kaynak]):7} B  {KAYNAKLAR[kaynak]}  tamam")
    finally:
        shutil.rmtree(gecici, ignore_errors=True)
    if hata:
        sys.exit("Bazı çıktılar beklenen özetle tutmuyor (araç sürümü farkı olabilir).")


if __name__ == "__main__":
    main()
