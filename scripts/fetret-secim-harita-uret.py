"""FETRET şehzade seçim ekranının küçük başlangıç haritasını üretir: veri/harita-secim.json.

Kaynak oyunun kendi haritasıdır (veri/harita-tuval.json illeri, veri/harita-kabartma.json kıyısı). Büyük dosyalar açılış
ekranında istenmesin diye il sınırları topolojisi bozulmadan (komşu iller aynı sınırı paylaşır) sadeleştirilir, kıyı kaba
bir siluete iner. Oyun haritası bu dosyayı kullanmaz.

Çalıştırma: python3 scripts/fetret-secim-harita-uret.py   (gereken: shapely 2.1+)
"""
import json
import re
from pathlib import Path

import shapely
from shapely.geometry import MultiPolygon, Polygon, box
from shapely.ops import unary_union

VERI = Path(__file__).resolve().parent.parent / "public/games/fetret/veri"
IL_SADELIK = 1.5  # harita birimi; ekranda yarım pikselden az
KIYI_SADELIK = 1.6
PAY = 26  # illerin çevresinde bırakılan kenar


def yol_coz(yol):
    """"M… l… z" yolundan (bağıl kırık çizgi) halkalar."""
    halkalar = []
    for parca in re.findall(r"M[^Mz]*z?", yol):
        bas, _, geri = parca.partition("l")
        x, y = map(float, re.findall(r"-?[\d.]+", bas)[:2])
        n = [(x, y)]
        s = list(map(float, re.findall(r"-?[\d.]+", geri)))
        for dx, dy in zip(s[::2], s[1::2]):
            x, y = x + dx, y + dy
            n.append((x, y))
        if len(n) > 3:
            halkalar.append(n)
    return halkalar


def alan(yol):
    """Halkalar tek-çift kuralıyla birleşir (iç halka deliktir)."""
    g = Polygon()
    for h in sorted((Polygon(n).buffer(0) for n in yol_coz(yol)), key=lambda p: -p.area):
        g = g.symmetric_difference(h)
    return g


def parcalar(g, en_az):
    l = [g] if isinstance(g, Polygon) else [p for p in getattr(g, "geoms", []) if isinstance(p, Polygon)]
    return [p for p in l if p.area >= en_az]


def yaz(g, en_az=4):
    """Çokgeni bağıl, bir ondalıklı yola çevirir."""
    cikti = []
    for p in sorted(parcalar(g, en_az), key=lambda p: -p.area):
        for halka in [p.exterior, *[i for i in p.interiors if Polygon(i).area >= en_az]]:
            n = [(round(x * 10), round(y * 10)) for x, y in halka.coords[:-1]]
            t = lambda v: f"{v / 10:g}"
            s = [f"M{t(n[0][0])} {t(n[0][1])}l"]
            for a, b in zip(n, n[1:]):
                if a != b:
                    s.append(f"{t(b[0] - a[0])} {t(b[1] - a[1])} ")
            cikti.append("".join(s).rstrip() + "z")
    return "".join(cikti)


tuval = json.loads((VERI / "harita-tuval.json").read_text("utf8"))
kabartma = json.loads((VERI / "harita-kabartma.json").read_text("utf8"))
iller = {k: alan(v["yol"]) for k, v in tuval["iller"].items()}

# Her ilin en büyük parçası ve ona yakın irice adaları kalır; sadeleştirme bütün iller için birliktedir (ortak sınır ortak kalır).
anahtar, sekil = [], []
for k, g in iller.items():
    for p in parcalar(g, 12):
        anahtar.append(k)
        sekil.append(p)
sade = shapely.coverage_simplify(shapely.set_precision(shapely.geometrycollections(sekil), 0.01).geoms, IL_SADELIK)
topla = {}
for k, p in zip(anahtar, sade):
    topla.setdefault(k, []).append(p)
iller = {k: unary_union(v) for k, v in topla.items()}

x0, y0, x1, y1 = unary_union(list(iller.values())).bounds
# Altta biraz daha yer: sürgündeki şehzadenin sığındığı Germiyan da görünsün.
gorunum = [round(x0 - PAY), round(y0 - PAY), round(x1 - x0 + 2 * PAY), round(y1 - y0 + 2 * PAY) + 48]
cerceve = box(gorunum[0], gorunum[1], gorunum[0] + gorunum[2], gorunum[1] + gorunum[3])
kara = unary_union([alan(kabartma["kara"]), *iller.values()]).intersection(cerceve).simplify(KIYI_SADELIK)

cikti = {
    "surum": 1,
    "kaynak": "veri/harita-tuval.json (iller) ve veri/harita-kabartma.json (kıyı); scripts/fetret-secim-harita-uret.py",
    "gorunum": gorunum,
    "kara": yaz(kara, 30),
    "iller": {k: yaz(g) for k, g in iller.items()},
    # İl merkezleri ve (sürgündeki şehzadenin durduğu) saraylar; şehri çizilmeyen komşuda adının yeri.
    "sehirler": {k: [round(n) for n in (v["sehir"]["nokta"] if v.get("sehir") else v["etiket"])] for k, v in [*tuval["iller"].items(), *tuval["ulkeler"].items()]},
}
metin = json.dumps(cikti, ensure_ascii=False, separators=(",", ":")) + "\n"
(VERI / "harita-secim.json").write_text(metin, "utf8")
print(gorunum, len(metin), "bayt; kara", len(cikti["kara"]), "iller", sum(map(len, cikti["iller"].values())), "il sayısı", len(iller))
