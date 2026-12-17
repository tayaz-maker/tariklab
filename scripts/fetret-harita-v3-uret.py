"""FETRET harita sürüm 3: el çizimi tarih atlası katmanları (İŞ B).

Girdi: public/games/fetret/veri/harita-v2.json (oyunun bağlı olduğu bütün alanlar ve kıyı; AYNEN kopyalanır) ve
Natural Earth 10m klasörü (nehir ve göl; kamu malı). İl kimlikleri, il çokgenleri, komşuluk ve sınır parçaları v2 ile
birebir aynıdır: v3 yalnız görünümü değiştirir (scripts/fetret-harita-v3.test.mjs denetler).

Çıktı:
  veri/harita-v3.json          v2'nin oyun alanları + "sanat" (statik vektör katmanları, el titremesi yola gömülü)
  varlik/harita/zemin.webp     parşömen + suluboya deniz + dağ gölgesi (tek parça, döşeme yok); ~sm yarım çözünürlük

Parşömen kâğıdı şimdilik kodla üretilir (geçici). Grok'un harita.zemin.* görseli gelince --kagit <dosya> ile verilir:
deniz yıkaması, dağ gölgesi ve kenar kararması o kâğıdın üstüne aynı kuralla basılır.

Boğaz ve Marmara okunurluk kuralı (küçük ölçek):
  1. Boğaz kanalı haritada en az 4,5 birimdir (v2 üreticisi genişletir).
  2. Kıyı mürekkebinin üstüne boğazın orta çizgisi boyunca deniz renginde bir şerit çizilir; ekranda en az 2,2 px
     (CSS: max(kanal, 2.2px / ölçek)). Mürekkep ne kadar kalın olursa olsun boğaz kapanmaz.
  3. Dar sularda (karanın 5 birimlik kapanışı) dalga, nokta, rumba ve dıştaki su çizgileri çizilmez; yalnız kıyı
     mürekkebi ve ilk su çizgisi kalır.
  4. Marmara ve boğaz adları uzak ölçekte gizlidir (LOD 1/2); işaretler boğazın üstüne yerleşmez.

Kullanım (Python 3.11+, shapely 2, numpy, scipy, Pillow):
  python3 -I scripts/fetret-harita-v3-uret.py public/games/fetret <ne-klasörü> [--kagit <dosya> | --zemin-koru]
<ne-klasörü>: scripts/fetret-harita-v2-uret.py'deki Natural Earth dosyaları (aynı commit).
"""
import json, math, re, sys, os, gzip
from functools import reduce
import numpy as np
import shapely
from shapely.geometry import shape, box, Polygon, MultiPolygon, LineString, MultiLineString, Point
from shapely.ops import linemerge
from scipy import ndimage
from PIL import Image, ImageDraw

KOK, NE = sys.argv[1], sys.argv[2]
KAGIT = sys.argv[sys.argv.index("--kagit") + 1] if "--kagit" in sys.argv else None
# --zemin-koru: Grok'un kâğıt görseli elde yokken yalnız il bölüşümü değiştiyse kullanılır. Kıyı değişmediği için zemin
# resmi (parşömen, deniz yıkaması, dağ gölgesi) aynıdır: depodaki zemin*.webp dosyalarına dokunulmaz, boğaz şeridinin
# zeminden örneklenen rengi eski harita-v3.json'dan alınır.
ZEMIN_KORU = "--zemin-koru" in sys.argv
ESKI_BOGAZ = {b["ad"]: b["renk"] for b in json.load(open(f"{KOK}/veri/harita-v3.json", encoding="utf-8"))["sanat"]["bogazlar"]} if ZEMIN_KORU else {}
H = json.load(open(f"{KOK}/veri/harita-v2.json", encoding="utf-8"))
GX, GY, GW, GH = H["gorunum"]
L0, L1 = H["izdusum"]["boylam"]
B0, B1 = H["izdusum"]["enlem"]
rng = np.random.default_rng(1413)


def izdus(lon, lat):
    return ((lon - L0) / (L1 - L0) * GW + GX, (B1 - lat) / (B1 - B0) * GH + GY)


def izdus_geo(g):
    return shapely.transform(g, lambda a: np.column_stack([(a[:, 0] - L0) / (L1 - L0) * GW + GX, (B1 - a[:, 1]) / (B1 - B0) * GH + GY]))


def hat(*lonlat):
    return [izdus(*p) for p in lonlat]


# ---------------------------------------------------------------- yol çözme ve yazma (v2 biçimi: "Mx yl dx dy ... z")
def alt_yollar(yol):
    for parca in re.findall(r"M[^M]*", yol):
        sayi = [float(v) for v in re.findall(r"-?\d+(?:\.\d+)?", parca)]
        yield np.cumsum(np.array(sayi).reshape(-1, 2), axis=0)


def yol_poligon(yol):
    """Halkaları çift-tek kuralıyla birleştirir (delikli çokgenler ve çok parçalılar)."""
    halkalar = [Polygon(h).buffer(0) for h in alt_yollar(yol) if len(h) > 2]
    return reduce(lambda a, b: a.symmetric_difference(b), halkalar) if halkalar else Polygon()


def sayilar(n):
    n = np.round(np.asarray(n) * 10).astype(int)
    fark = np.diff(n, axis=0)
    return f"{n[0][0] / 10:g} {n[0][1] / 10:g}", " ".join(f"{a / 10:g} {b / 10:g}" for a, b in fark)


def halka_yolu(coords):
    if len(coords) < 3:
        return ""
    bas, govde = sayilar(coords)
    return f"M{bas}l{govde}z"


def poli_yolu(g):
    parca = []
    for p in getattr(g, "geoms", [g]):
        if p.geom_type != "Polygon" or p.is_empty:
            continue
        for h in [p.exterior, *p.interiors]:
            parca.append(halka_yolu(np.asarray(h.coords)[:-1]))
    return "".join(parca)


def cizgi_yolu(g):
    parca = []
    for c in getattr(g, "geoms", [g]):
        if c.geom_type == "MultiLineString":
            parca.append(cizgi_yolu(c))
            continue
        if c.geom_type != "LineString" or c.is_empty:
            continue
        n = np.asarray(c.coords)
        if len(n) < 2:
            continue
        bas, govde = sayilar(n)
        if govde.strip("0 -") == "":
            continue
        parca.append(f"M{bas}l{govde}")
    return "".join(parca)


def cizgiler(g):
    """Bir geometri içindeki bütün LineString'ler."""
    if g.is_empty:
        return []
    if g.geom_type == "LineString":
        return [g]
    if g.geom_type in ("MultiLineString", "GeometryCollection"):
        return [x for c in g.geoms for x in cizgiler(c)]
    return []


# ---------------------------------------------------------------- yardımcılar: gürültü, normal, şerit
def gurultu1(s, dalgalar):
    """Yay uzunluğu boyunca düzgün gürültü (sinüs toplamı); el titremesi ve kalınlık değişimi için."""
    out = np.zeros_like(s, dtype=float)
    for boy, gen in dalgalar:
        out += gen * np.sin(2 * np.pi * s / boy + rng.uniform(0, 2 * np.pi))
    return out


def yay(p):
    return np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])


def normaller(p, kapali):
    if kapali:
        t = np.roll(p, -1, axis=0) - np.roll(p, 1, axis=0)
    else:
        t = np.gradient(p, axis=0)
    t /= np.maximum(np.hypot(t[:, 0], t[:, 1]), 1e-9)[:, None]
    return np.column_stack([-t[:, 1], t[:, 0]])


def titret(p, genlik, dalgalar=((23, 1.0), (9, 0.5), (4.3, 0.25))):
    """Açık çizgiyi normali boyunca kaydırır (elle çizim titremesi yola gömülür; canlı süzgeç yok)."""
    if len(p) < 3:
        return p
    s = yay(p)
    return p + normaller(p, False) * (genlik * gurultu1(s, dalgalar) / sum(a for _, a in dalgalar))[:, None]


def yumusat(v, pencere, kapali):
    if pencere <= 1:
        return v
    k = np.ones(pencere) / pencere
    if kapali:
        ek = np.concatenate([v[-pencere:], v, v[:pencere]])
        return np.convolve(ek, k, "same")[pencere:-pencere]
    return np.convolve(np.pad(v, pencere, mode="edge"), k, "same")[pencere:-pencere]


ISIK = np.array([0.55, 0.835])  # gölge yönü: ışık sol üstten (kuzeybatı); güneydoğuya bakan kıyı ve yamaç koyu


# ---------------------------------------------------------------- kara, çerçeve, dar sular
KARA = yol_poligon(H["kiyi"])
CERCEVE = box(GX, GY, GX + GW, GY + GH)
ADA_PARCALARI = list(KARA.geoms)
DAR = (KARA.buffer(5, quad_segs=4).buffer(-5, quad_segs=4)).difference(KARA)  # dar sular: boğazlar, ince körfezler
DENIZ = CERCEVE.difference(KARA)
BOGAZ_ORTA = {  # v2 üreticisiyle aynı (enlem-boylam)
    "İstanbul Boğazı": [(29.16, 41.26), (29.135, 41.235), (29.075, 41.18), (29.06, 41.12), (29.05, 41.075), (29.02, 41.035), (28.985, 41.0), (28.96, 40.98)],
    "Çanakkale Boğazı": [(26.73, 40.47), (26.69, 40.44), (26.6, 40.36), (26.48, 40.25), (26.405, 40.155), (26.33, 40.1), (26.19, 40.02), (26.13, 39.99)],
}
BOGAZ_GENISLIK = {"İstanbul Boğazı": 4.5, "Çanakkale Boğazı": 5.5}

# Süs yerleri (pusula, kartuş, gemiler, ölçek): dalga ve noktalar bunların altına düşmez. Çizici aynı yerleri kullanır.
SUS = {
    "pusula": {"x": 104, "y": 790, "r": 58},
    "pusula2": {"x": 1046, "y": 236, "r": 30},
    # Ölçek çubuğu kartuşun içinde; Grok kartuşunun oranı (1,78:1). Alt kenarı Kastamonu'nun 78 birim kuzeyinde durur:
    # Candar sancağı (ekranda sabit boyda; en uzak görünümde haritada 74 birim yüksek) kartuşa değmez.
    "kartus": {"x": 700, "y": 196, "w": 236, "h": 132},
    "gemiler": [
        {"x": 46, "y": 600, "tur": "kadirga", "yon": 1, "boy": 34},
        {"x": 676, "y": 858, "tur": "yelkenli", "yon": -1, "boy": 30},
        {"x": 612, "y": 176, "tur": "yelkenli", "yon": 1, "boy": 28, "resim": "yelkenli-2"},  # PARTİ 16: Karadeniz ticaret yolu
        {"x": 980, "y": 330, "tur": "kadirga", "yon": -1, "boy": 30},
    ],
}
for g_ in SUS["gemiler"]:
    if not DENIZ.buffer(-12).contains(Point(g_["x"], g_["y"])):
        raise SystemExit(f"gemi karada ya da kıyıya çok yakın: {g_}")


def hayvan_kutusu(v):
    """Süsün ayrılmış alanı ("alan" verilmişse o: dalga, nokta ve rumba bu kutuya girmez)."""
    w, h = v.get("alan", (v["w"], v["h"]))
    return box(v["x"] - w / 2, v["y"] - h / 2, v["x"] + w / 2, v["y"] + h / 2)


# Deniz süsü (PARTİ 13 deniz yılanı, scripts/fetret-ham5-donustur.py; PARTİ 14 deniz canavarı,
# scripts/fetret-yeniden-donustur.py): açık denizde; gemi, pusula ve kartuştan, deniz adlarından ve tarihî deniz
# yollarından uzakta. Her biri için adaylar sırayla denenir; ilk uyan alınır. "resim" verilmeyen deniz yılanıdır.
# Deniz canavarı, yerine geçtiği ikinci deniz yılanının ayrılmış alanını ("alan") korur: dalgalar ve rumbalar yerinden
# oynamaz, yalnız o süsün bulunduğu döşemeler yeniden pişer.
def _hayvan_orani(ad):
    with Image.open(f"{KOK}/varlik/harita/sus/{ad}.webp") as im_:
        return im_.height / im_.width


HAYVAN_ORAN = {None: _hayvan_orani("deniz-yilani"), "deniz-canavari": _hayvan_orani("deniz-canavari")}
_dolu_deniz = shapely.union_all(
    [Point(SUS["pusula"]["x"], SUS["pusula"]["y"]).buffer(SUS["pusula"]["r"] + 10), Point(SUS["pusula2"]["x"], SUS["pusula2"]["y"]).buffer(SUS["pusula2"]["r"] + 10)]
    + [box(SUS["kartus"]["x"] - 10, SUS["kartus"]["y"] - 10, SUS["kartus"]["x"] + SUS["kartus"]["w"] + 10, SUS["kartus"]["y"] + SUS["kartus"]["h"] + 10)]
    + [Point(g_["x"], g_["y"]).buffer(g_["boy"] * 1.3) for g_ in SUS["gemiler"]]
    + [LineString(d["cizgi"]).buffer(8) for d in H.get("denizYollari", []) + H.get("tarihiYollar", []) if len(d["cizgi"]) > 1]
    + [Point(d["etiket"]).buffer(14).union(box(d["etiket"][0] - 70, d["etiket"][1] - 14, d["etiket"][0] + 70, d["etiket"][1] + 14)) for d in H["denizler"]]
)
SUS["hayvanlar"] = []
for ad_, w_, yon_, resim_, adaylar_ in [
    ("Karadeniz'in doğusu", 62, -1, None, [(1120, 335), (1110, 360), (1130, 305)]),
    ("Akdeniz, Kıbrıs'ın kuzeyi", 54, 1, "deniz-canavari", [(790, 840), (770, 835), (810, 845)]),
]:
    for x_, y_ in adaylar_:
        v_ = {"ad": ad_, "x": x_, "y": y_, "w": w_, "h": round(w_ * HAYVAN_ORAN[resim_], 1), "yon": yon_}
        if resim_:
            v_ |= {"resim": resim_, "alan": [w_, round(w_ * HAYVAN_ORAN[None], 1)]}
        k_ = hayvan_kutusu(v_)
        if DENIZ.buffer(-3).contains(k_) and not k_.intersects(_dolu_deniz):
            SUS["hayvanlar"].append(v_)
            break
    else:
        raise SystemExit(f"deniz süsüne yer yok: {ad_}")
SUS_ALANI = shapely.union_all(
    [Point(SUS["pusula"]["x"], SUS["pusula"]["y"]).buffer(SUS["pusula"]["r"] + 6), Point(SUS["pusula2"]["x"], SUS["pusula2"]["y"]).buffer(SUS["pusula2"]["r"] + 5)]
    + [box(v["x"] - 6, v["y"] - 6, v["x"] + v["w"] + 6, v["y"] + v["h"] + 6) for v in (SUS["kartus"],)]
    + [box(g_["x"] - g_["boy"] * 0.75, g_["y"] - g_["boy"] * 1.1, g_["x"] + g_["boy"] * 0.75, g_["y"] + g_["boy"] * 0.35) for g_ in SUS["gemiler"]]
    + [hayvan_kutusu(v).buffer(2) for v in SUS["hayvanlar"]]
)

# Şehir ve yer noktaları: dağ ve ağaç bunların üstüne çizilmez (işaret okunur kalsın).
SEHIRLER = [tuple(v.get("merkez", v["sehir"])["nokta"]) for v in H["iller"].values()]
SEHIRLER += [tuple(v["sehir"]["nokta"]) for v in H["ulkeler"].values() if v.get("sehir")]
SEHIRLER += [tuple(y["nokta"]) for y in H.get("yerler", [])]
SEHIR_ALANI = shapely.union_all([Point(p).buffer(8) for p in SEHIRLER])


# ---------------------------------------------------------------- 1) kıyı mürekkebi: kalınlığı değişen şerit
def kiyi_seridi():
    parca = []
    sade = shapely.simplify(KARA, 0.35, preserve_topology=True)
    for p in getattr(sade, "geoms", [sade]):
        for i, h in enumerate([p.exterior, *p.interiors]):
            c = np.asarray(h.coords)[:-1]
            if len(c) < 3:
                continue
            alan = 0.5 * np.sum(c[:, 0] * np.roll(c[:, 1], -1) - np.roll(c[:, 0], -1) * c[:, 1])
            ic = normaller(c, True) * (np.sign(alan) if i == 0 else -np.sign(alan))
            golge = np.clip(-(ic @ ISIK), 0, 1)  # denize bakan normal gölge yönündeyse kalın
            s = yay(np.vstack([c, c[:1]]))[:-1]
            pencere = max(1, min(7, len(c) // 4))
            w = 0.26 + 0.95 * yumusat(golge, pencere, True) + 0.16 * gurultu1(s, ((53, 1), (19, 0.6)))
            w = np.clip(w, 0.18, 1.35)
            if Polygon(c).area < 4:
                w = np.minimum(w, 0.45)
            icteki = c + ic * w[:, None]
            parca.append(halka_yolu(np.vstack([c, c[:1], icteki[:1], icteki[::-1]])))
    return "".join(parca)


# ---------------------------------------------------------------- 2) su çizgileri: kıyıdan yayılıp sönen, kırık, titrek
SU_SEVIYE = [  # (uzaklık birim, en küçük kara parçası alanı, tutulan oran)
    (1.5, 0, 1.0),
    (3.3, 25, 0.93),
    (5.6, 140, 0.8),
    (8.6, 900, 0.62),
    (12.6, 6000, 0.45),
]


def su_cizgileri():
    sonuc = []
    ic_cerceve = CERCEVE.buffer(-2)
    for k, (d, en_kucuk, oran) in enumerate(SU_SEVIYE):
        kaynak = shapely.union_all([p for p in ADA_PARCALARI if p.area >= en_kucuk])
        halka = kaynak.buffer(d, quad_segs=3).boundary
        halka = shapely.simplify(halka, 0.35)
        halka = halka.intersection(ic_cerceve).difference(KARA.buffer(d * 0.6))
        if k >= 2:
            halka = halka.difference(DAR.buffer(2))
        parcalar = []
        for c in cizgiler(halka):
            c = shapely.segmentize(c, 2.2)
            p = np.asarray(c.coords)
            if len(p) < 2:
                continue
            p = titret(p, 0.18 + 0.07 * k)
            s = yay(p)
            # kırık çizgi: parça 14-60 birim, boşluk 3-14 birim; dış seviyelerde daha çok boşluk
            i0, konum = 0, 0.0
            while konum < s[-1]:
                boy = rng.uniform(14, 60) * (0.6 + oran * 0.5)
                bosluk = rng.uniform(3, 14) * (1.6 - oran)
                a, b = konum, min(s[-1], konum + boy)
                if rng.random() < oran + 0.05:
                    sec = (s >= a) & (s <= b)
                    if sec.sum() >= 2:
                        parcalar.append(LineString(p[sec]))
                konum = b + bosluk
        sonuc.append(cizgi_yolu(shapely.MultiLineString([shapely.simplify(x, 0.25) for x in parcalar if x.length > 2])))
    return sonuc


# ---------------------------------------------------------------- 3) göller: Natural Earth + elle (NE 10m'de olmayanlar)
EL_GOLLER = [  # (ad, boylam, enlem, uzun eksen km, kısa eksen km, eğim derece; doğu=0, saat yönünün tersi)
    ("İznik", 29.52, 40.44, 31, 11, 4), ("Ulubat", 28.6, 40.17, 22, 11, -8), ("Manyas", 27.98, 40.19, 19, 11, 10),
    ("Sapanca", 30.25, 40.72, 16, 5, 4), ("Burdur", 30.2, 37.72, 26, 8, 38), ("Acıgöl", 29.87, 37.82, 15, 6, 20),
    ("Akşehir", 31.43, 38.53, 17, 9, -25), ("Eber", 31.18, 38.64, 12, 8, 10), ("Bafa", 27.45, 37.5, 11, 5, 15),
    ("Doyran", 22.73, 41.2, 9, 7, 70), ("Kesriye", 21.3, 40.51, 9, 5, 80), ("Yanya", 20.88, 39.66, 8, 3.5, 50),
    ("Koroneia", 23.15, 40.68, 11, 5, 5), ("Volvi", 23.48, 40.68, 17, 6, -5), ("Hazar", 39.36, 38.5, 20, 5, 30),
    ("Küçükçekmece", 28.75, 41.03, 7, 3, 110), ("Terkos", 28.6, 41.33, 8, 3, 10),
]


def goller():
    liste = []
    alan_geo = box(L0 - 1, B0 - 1, L1 + 1, B1 + 1)
    for ft in json.load(open(f"{NE}/ne_10m_lakes.geojson"))["features"]:
        if ft["properties"].get("featurecla") == "Reservoir":
            continue
        g = shape(ft["geometry"])
        if g.intersects(alan_geo):
            liste.append(shapely.simplify(izdus_geo(g.intersection(alan_geo)), 0.3))
    km = 1 / H["izdusum"].get("kmBirim", 1.47)
    for ad, lon, lat, a, b, aci in EL_GOLLER:
        x, y = izdus(lon, lat)
        t = np.linspace(0, 2 * np.pi, 40, endpoint=False)
        r = 1 + 0.09 * np.sin(2 * t + rng.uniform(0, 6)) + 0.06 * np.sin(3 * t + rng.uniform(0, 6)) + 0.04 * np.sin(5 * t + rng.uniform(0, 6))
        px, py = a / 2 * km * np.cos(t) * r, b / 2 * km * np.sin(t) * r
        ca, sa = math.cos(math.radians(aci)), math.sin(math.radians(aci))
        g = Polygon(np.column_stack([x + px * ca + py * sa, y - px * sa + py * ca]))
        if any(g.intersects(o) for o in liste):
            continue  # Natural Earth'te zaten var
        liste.append(g)
    G = shapely.union_all(liste).intersection(KARA.buffer(-0.3))
    ic = G.buffer(-1.1, quad_segs=3)
    ic = shapely.MultiPolygon([p for p in getattr(ic, "geoms", [ic]) if p.geom_type == "Polygon" and p.area > 6]) if not ic.is_empty else ic
    return G, poli_yolu(G), cizgi_yolu(titret_cizgiler(ic.boundary, 0.15)) if not ic.is_empty else ""


def titret_cizgiler(g, genlik):
    return shapely.MultiLineString([LineString(titret(np.asarray(shapely.segmentize(c, 2.0).coords), genlik)) for c in cizgiler(g)])


# ---------------------------------------------------------------- 4) nehirler: kaynağından ağzına incelen şerit
NEHIR_AD = {
    "Danube": "Tuna", "Bratul Chillia": "Tuna", "Bratul Sulina": "Tuna", "Bratul Sfintu Gheorghe": "Tuna", "Borcea": "Tuna",
    "Evros": "Meriç", "Sakarya": "Sakarya", "Kiz?lirmak": "Kızılırmak", "Byk Menderes": "Büyük Menderes", "Firat": "Fırat", "Al Furat": "Fırat",
    "Strymnas": "Karasu (Struma)", "Morava": "Morava", "Drina": "Drina", "Sava": "Sava", "Olt": "Olt", "Prut": "Prut",
    "Simav": "Simav", "Ceyhan": "Ceyhan", "Haliacmon": "İnce Karasu", "Drin": "Drin", "Mures": "Mureş", "Ialomita": "Yalomiçe",
}
ALINMAZ = {"Ferenc Csatorna"}  # 18. yüzyıl kanalı
# Natural Earth 10m'de olmayan ya da eksik çizilen yataklar (yaklaşık, elle): enlem-boylam kaynaktan ağza.
EL_NEHIR = {
    "Yeşilırmak": [(37.3, 40.02), (36.95, 40.18), (36.55, 40.33), (36.3, 40.36), (36.08, 40.4), (35.95, 40.52), (35.84, 40.64), (35.98, 40.73), (36.22, 40.79), (36.51, 40.77)],
    "Gediz": [(29.55, 39.03), (29.3, 38.92), (29.0, 38.75), (28.72, 38.6), (28.42, 38.54), (28.14, 38.5), (27.85, 38.58), (27.58, 38.66), (27.3, 38.66), (27.08, 38.62), (26.86, 38.6)],
    "Sakarya": [(31.02, 39.35), (31.45, 39.45), (31.9, 39.5), (32.12, 39.6), (31.98, 39.76), (31.72, 39.9), (31.5, 39.99), (31.4, 40.07), (31.12, 40.13), (30.78, 40.18), (30.46, 40.22), (30.18, 40.3), (30.0, 40.37)],
    "Porsuk": [(29.95, 39.38), (30.2, 39.6), (30.52, 39.78), (30.9, 39.73), (31.3, 39.7), (31.62, 39.62), (31.9, 39.52)],
    "Tunca": [(24.95, 42.62), (25.4, 42.62), (25.85, 42.58), (26.2, 42.52), (26.5, 42.46), (26.62, 42.2), (26.6, 41.9), (26.56, 41.7)],
    "Arda": [(24.3, 41.52), (24.75, 41.6), (25.2, 41.58), (25.6, 41.68), (26.0, 41.68), (26.35, 41.66), (26.55, 41.68)],
}
# Ana nehirler (adlı, kalın) ve ağız genişliği (birim). Ötekiler ince "akarsu".
ANA = {"Tuna": 3.2, "Meriç": 2.0, "Vardar": 1.8, "Sakarya": 1.9, "Kızılırmak": 2.2, "Yeşilırmak": 1.8, "Gediz": 1.6, "Büyük Menderes": 1.7, "Fırat": 2.2}
ORTA = {"Karasu (Struma)": 1.3, "Morava": 1.3, "Drina": 1.2, "Sava": 1.6, "Olt": 1.3, "Prut": 1.2, "Simav": 1.0, "Ceyhan": 1.2, "İnce Karasu": 1.1,
        "Drin": 1.1, "Mureş": 1.2, "Yalomiçe": 0.9, "Tunca": 1.1, "Arda": 1.1, "Kelkit": 1.1, "Porsuk": 0.9}


def nehir_seridi(c, w_kaynak, w_agiz, kaynak, agiz):
    """İki yanlı şerit: genişlik kaynağa uzaklığa göre artar (ana yatak ve kollarında aynı kural)."""
    p = np.asarray(shapely.segmentize(c, 1.6).coords)
    p = titret(p, 0.12, ((17, 1), (6, 0.4)))
    L = max(1.0, math.dist(kaynak, agiz))
    t = np.clip(np.hypot(p[:, 0] - kaynak[0], p[:, 1] - kaynak[1]) / L, 0, 1) ** 0.75
    w = (w_kaynak + (w_agiz - w_kaynak) * t) / 2
    n = normaller(p, False)
    sol, sag = p + n * w[:, None], p - n * w[:, None]
    return np.vstack([sol, sag[::-1]]), p


def kivrimli(noktalar):
    """Elle verilen seyrek yatak noktalarından kıvrımlı (menderesli) çizgi: Chaikin yumuşatma + büyük titreme."""
    p = np.asarray(noktalar, float)
    for _ in range(3):
        q = np.empty((2 * len(p) - 2, 2))
        q[0::2] = 0.75 * p[:-1] + 0.25 * p[1:]
        q[1::2] = 0.25 * p[:-1] + 0.75 * p[1:]
        p = np.vstack([p[:1], q, p[-1:]])
    p = np.asarray(shapely.segmentize(LineString(p), 1.5).coords)
    return LineString(titret(p, 1.1, ((19, 1.0), (8, 0.7), (3.6, 0.3))))


def nehirler(GOL):
    alan_geo = box(L0 - 1, B0 - 1, L1 + 1, B1 + 1)
    parca = {}
    for ft in json.load(open(f"{NE}/ne_10m_rivers_lake_centerlines.geojson"))["features"]:
        p = ft["properties"]
        ad = p.get("name")
        if ad in ALINMAZ:
            continue
        g = shape(ft["geometry"])
        if not g.intersects(alan_geo):
            continue
        g = izdus_geo(g.intersection(alan_geo))
        if ad == "Kelkit":  # Natural Earth'te Kelkit çizgisi birleşmeden sonra Yeşilırmak'ın aşağı yatağını da taşır
            bol = Point(izdus(36.51, 40.77)).buffer(1.0)
            yukari = [x for x in cizgiler(g.difference(bol)) if x.centroid.y > bol.centroid.y]
            asagi = [x for x in cizgiler(g.difference(bol)) if x.centroid.y <= bol.centroid.y]
            parca.setdefault("Kelkit", []).extend(yukari)
            parca.setdefault("Yeşilırmak", []).extend(asagi)
            continue
        if ad == "Sakarya":  # NE'de yukarı yatak yok, İnegöl kolu var: Osmaneli'nin doğusu alınır, yukarısı elle
            g = g.intersection(box(*izdus(29.97, 41.5), *izdus(31.5, 39.0)))
        hedef = NEHIR_AD.get(ad, "")
        parca.setdefault(hedef, []).extend(cizgiler(g))
    for ad, nokta in EL_NEHIR.items():
        parca.setdefault(ad, []).append(kivrimli(hat(*nokta)))
    vardar = next(n for n in H["nehirler"] if n["ad"] == "Vardar")["yol"]
    parca["Vardar"] = [LineString(h) for h in alt_yollar(vardar)]

    karada = KARA.buffer(0.6)
    sonuc, akarsu = [], []
    agizlar = []
    for ad, liste in parca.items():
        g = shapely.union_all(liste).intersection(karada).difference(GOL.buffer(-0.2))
        g = linemerge(g) if g.geom_type == "MultiLineString" else g
        parcalar = [c for c in cizgiler(g) if c.length > 3]
        if not parcalar:
            continue
        if not ad or (ad not in ANA and ad not in ORTA):
            akarsu.extend(parcalar)
            continue
        # ağız: kıyıya (kara sınırına) en yakın uç; kaynak: ağza en uzak uç
        uclar = [Point(c.coords[i]) for c in parcalar for i in (0, -1)]
        agiz = min(uclar, key=lambda q: KARA.boundary.distance(q))
        kaynak = max(uclar, key=lambda q: q.distance(agiz))
        if KARA.boundary.distance(agiz) < 3:
            agizlar.append((agiz.x, agiz.y, ANA.get(ad, ORTA.get(ad))))
        w = ANA.get(ad) or ORTA.get(ad)
        seritler, ortalar = [], []
        for c in parcalar:
            c = shapely.simplify(c, 0.3)
            s, p = nehir_seridi(c, 0.35, w, (kaynak.x, kaynak.y), (agiz.x, agiz.y))
            seritler.append(halka_yolu(s))
            ortalar.append(LineString(p))
        kayit = {"ad": ad, "serit": "".join(seritler), "orta": cizgi_yolu(shapely.MultiLineString([shapely.simplify(x, 0.4) for x in ortalar])), "boy": 2 if ad in ANA else 1}
        sonuc.append(kayit)
    sira = list(ANA) + list(ORTA)
    sonuc.sort(key=lambda k: sira.index(k["ad"]))
    ak = shapely.union_all([shapely.simplify(c, 0.35) for c in akarsu if c.length > 6])
    return sonuc, cizgi_yolu(titret_cizgiler(ak, 0.12)), agizlar


# ---------------------------------------------------------------- 5) kabartma: elle yerleştirilmiş dağ kümeleri ve ormanlar
# Sırt çizgileri enlem-boylamla, coğrafya bilgisinden elle (yaklaşık). boy: B büyük, O orta, K küçük (tepe). sira: arka sıra.
SIRADAG = [
    ("Balkan Dağları", "O", 2, [(22.4, 43.78), (22.85, 43.4), (23.4, 43.12), (24.0, 42.92), (24.6, 42.78), (25.2, 42.74), (25.9, 42.74), (26.6, 42.75), (27.3, 42.72), (27.8, 42.7)]),
    ("Orta Balkan", "K", 1, [(24.0, 42.55), (24.6, 42.5), (25.2, 42.46), (25.7, 42.48)]),
    ("Rodoplar", "O", 2, [(23.9, 41.9), (24.35, 41.72), (24.8, 41.62), (25.25, 41.55), (25.7, 41.45)]),
    ("Rila", "B", 1, [(23.4, 42.16), (23.62, 42.18)]),
    ("Pirin", "B", 1, [(23.38, 41.82), (23.45, 41.66)]),
    ("Vitoşa", "K", 1, [(23.25, 42.56), (23.33, 42.54)]),
    ("Osogova", "K", 1, [(22.35, 42.2), (22.6, 42.14)]),
    ("Şar Dağı", "O", 1, [(20.7, 42.16), (20.95, 42.08), (21.15, 41.98)]),
    ("Kopaonik", "K", 1, [(20.7, 43.35), (20.85, 43.2)]),
    ("Arnavut Alpleri", "B", 1, [(19.45, 42.55), (19.8, 42.5), (20.15, 42.45)]),
    ("Arnavutluk dağları", "O", 2, [(20.15, 42.15), (20.35, 41.8), (20.45, 41.45), (20.5, 41.1), (20.55, 40.8)]),
    ("Dinarik Alpler", "O", 2, [(18.6, 44.0), (18.85, 43.62), (19.05, 43.3), (19.3, 43.0)]),
    ("Zlatibor", "K", 1, [(19.6, 43.75), (19.85, 43.68)]),
    ("Pindus", "O", 2, [(20.75, 40.55), (20.98, 40.2), (21.12, 39.85), (21.3, 39.5), (21.55, 39.15), (21.8, 38.85)]),
    ("Olimpos", "B", 1, [(22.33, 40.1), (22.42, 40.04)]),
    ("Ossa ve Pelion", "K", 1, [(22.68, 39.8), (22.95, 39.5), (23.05, 39.4)]),
    ("Orta Yunanistan", "O", 1, [(21.85, 38.78), (22.2, 38.68), (22.5, 38.55), (22.85, 38.36)]),
    ("Aynaroz", "K", 1, [(24.3, 40.18), (24.33, 40.16)]),
    ("Mora dağları", "O", 1, [(21.8, 37.98), (22.15, 37.92), (22.35, 37.75), (22.3, 37.45), (22.35, 37.15), (22.42, 36.8), (22.45, 36.55)]),
    ("Parnon", "K", 1, [(22.6, 37.2), (22.72, 36.98)]),
    ("Girit dağları", "O", 1, [(23.92, 35.3), (24.12, 35.3), (24.7, 35.22), (24.85, 35.2), (25.42, 35.12), (25.55, 35.12)]),
    ("Beşparmak", "K", 1, [(33.0, 35.33), (33.4, 35.33), (33.9, 35.42)]),
    ("Trodos", "O", 1, [(32.75, 34.98), (32.95, 34.96)]),
    ("Karpatlar", "B", 2, [(22.6, 45.28), (23.2, 45.38), (23.8, 45.42), (24.4, 45.55), (25.0, 45.5), (25.5, 45.45), (25.95, 45.55), (26.25, 45.78), (26.45, 46.12), (26.4, 46.5), (26.25, 46.8)]),
    ("Istranca", "K", 1, [(27.25, 41.98), (27.6, 41.88), (27.95, 41.78)]),
    ("Tekir Dağı", "K", 1, [(27.1, 40.78), (27.35, 40.72)]),
    ("Kaz Dağı", "O", 1, [(26.72, 39.72), (26.95, 39.7), (27.15, 39.66)]),
    ("Uludağ", "B", 1, [(29.05, 40.08), (29.25, 40.06)]),
    ("Samanlı Dağları", "K", 1, [(29.3, 40.58), (29.7, 40.62), (30.05, 40.62)]),
    ("Domaniç ve Türkmen dağları", "K", 1, [(29.45, 39.82), (29.75, 39.72), (30.1, 39.45)]),
    ("Murat Dağı", "O", 1, [(29.55, 38.98), (29.75, 38.9)]),
    ("Bozdağlar", "O", 1, [(27.75, 38.3), (28.1, 38.33), (28.5, 38.36)]),
    ("Aydın Dağları", "K", 1, [(27.55, 38.05), (27.95, 38.08), (28.35, 38.12)]),
    ("Menteşe dağları", "O", 1, [(28.15, 37.3), (28.55, 37.1), (29.0, 36.92), (29.4, 36.8)]),
    ("Bey Dağları", "B", 2, [(29.75, 36.6), (30.15, 36.55), (30.25, 36.85), (30.3, 37.15)]),
    ("Toroslar", "B", 2, [(31.0, 37.55), (31.5, 37.25), (32.0, 36.98), (32.6, 36.88), (33.2, 36.92), (33.8, 37.05), (34.4, 37.32), (34.85, 37.45), (35.15, 37.65), (35.3, 37.9)]),
    ("Sultan Dağları", "O", 1, [(31.0, 38.6), (31.35, 38.35), (31.7, 38.08)]),
    ("Anamas Dağları", "K", 1, [(30.95, 37.85), (31.2, 37.68)]),
    ("Antitoroslar", "O", 2, [(35.65, 38.05), (36.1, 38.15), (36.6, 38.3), (37.1, 38.48), (37.6, 38.62)]),
    ("Nur Dağları", "O", 1, [(36.2, 36.55), (36.35, 36.85), (36.5, 37.15)]),
    ("Erciyes", "B", 1, [(35.45, 38.53)]),
    ("Hasan Dağı", "B", 1, [(34.17, 38.13)]),
    ("Köroğlu Dağları", "O", 2, [(30.75, 40.62), (31.3, 40.68), (31.9, 40.66), (32.5, 40.72), (32.9, 40.78)]),
    ("Ilgaz Dağları", "O", 1, [(33.3, 41.05), (33.7, 41.06), (34.15, 41.1)]),
    ("Küre Dağları", "K", 1, [(32.7, 41.7), (33.3, 41.82), (33.9, 41.85), (34.5, 41.75)]),
    ("Canik Dağları", "O", 1, [(35.55, 40.98), (36.1, 40.92), (36.7, 40.82)]),
    ("Doğu Karadeniz dağları", "B", 2, [(37.4, 40.72), (37.9, 40.62), (38.5, 40.58), (39.0, 40.55), (39.5, 40.52)]),
    ("Köse Dağları", "O", 1, [(37.6, 40.12), (38.1, 40.15), (38.6, 40.08)]),
    ("Tecer Dağları", "K", 1, [(36.7, 39.48), (37.1, 39.4), (37.5, 39.42)]),
    ("Emirdağ", "K", 1, [(31.0, 39.05), (31.3, 38.98)]),
]
BOY = {"B": (9.0, 12.5), "O": (6.8, 8.8), "K": (4.6, 5.6)}  # (yarı genişlik, yükseklik) birim


def tepe(x, y, w, h, egik, sivri):
    """Tek dağ: sol yamaç dışbükey, sağ yamaç hafif içbükey; tepe biraz sağa kayık. Büyük sıradağlarda sivri, öteki
    dağlarda yuvarlak (köstebek tepesi). Titreme noktalara gömülü."""
    t = np.linspace(0, 1, 7)
    tx = x + egik * w
    sol = np.column_stack([x - w + (tx - (x - w)) * t, y - h * np.sin(t * np.pi / 2) ** 0.85])
    sag_y = (1 - t) ** 1.25 if sivri else np.cos(t * np.pi / 2) ** 1.3
    sag = np.column_stack([tx + (x + w - tx) * t, y - h * sag_y])
    p = np.vstack([sol, sag[1:]])
    p[1:-1] += rng.normal(0, 0.12 * h / 8, (len(p) - 2, 2))
    return p


def tarama(p, x, y, w, h, egik):
    """Gölge yamacına (sağ) koşut, aşağı inen tarama çizgileri."""
    tx = x + egik * w
    cizgi = []
    n = 3 if h < 6 else 4 if h < 9 else 5
    for i in range(n):
        u = (i + 0.7) / (n + 0.3)
        ux = tx + (x + w - tx) * u
        uy = float(np.interp(ux, p[6:, 0], p[6:, 1]))
        boy = (y - uy) * rng.uniform(0.55, 0.85)
        dx = -0.32 * boy
        cizgi.append([(ux - 0.35, uy + 0.5), (ux - 0.35 + dx, uy + boy)])
    return cizgi


def kabartma():
    tepeler = []  # (taban y, siluet, hat, tarama)
    karada = KARA.buffer(-2.5).difference(SEHIR_ALANI)
    for ad, boy, sira, nokta in SIRADAG:
        hw, hh = BOY[boy]
        pts = hat(*nokta)
        if len(pts) == 1:
            sirt = [pts[0]]
        else:
            ln = LineString(pts)
            adim = hw * 1.02
            n = max(1, int(ln.length / adim))
            sirt = [ln.interpolate((i + 0.5) / n, normalized=True) for i in range(n)]
            sirt = [(q.x, q.y) for q in sirt]
        # sıralar: 0 ana sırt; 1 arka (kuzeye kayık, küçük); -1 ön etek tepeleri (büyük sıradağlarda, seyrek)
        for r in list(range(sira)) + ([-1] if boy == "B" and len(sirt) > 1 else []):
            olc = 1.0 if r == 0 else 0.72 if r > 0 else 0.5
            for j, (x, y) in enumerate(sirt):
                if r < 0 and rng.random() < 0.45:
                    continue
                if r:  # arka ya da ön sıra: yarım adım kaydırılmış
                    x += hw * 0.55 * (1 if j % 2 else -1)
                    y += -hh * 0.62 if r > 0 else hh * 0.55
                if r == 0 and len(sirt) > 2 and rng.random() < 0.08:
                    continue  # sırtta ara sıra boşluk (geçit)
                x += rng.normal(0, hw * 0.3)
                y += rng.normal(0, hh * 0.15)
                w = hw * olc * rng.uniform(0.8, 1.2)
                h = hh * olc * rng.uniform(0.7, 1.3)
                if len(sirt) == 1 and boy == "B":
                    w, h = hw * 1.15, hh * 1.35
                if not karada.contains(Point(x, y - h / 2)):
                    continue
                egik = rng.uniform(-0.12, 0.2)
                p = tepe(x, y, w, h, egik, boy == "B" and r >= 0)
                tepeler.append((y, Polygon(np.vstack([p, [(x + w, y + 0.3), (x - w, y + 0.3)]])).buffer(0), LineString(p), tarama(p, x, y, w, h, egik), (x, y, w, h)))
    return tepeler


ORMAN = [  # (ad, boylam, enlem, yarıçap km, eski ağaç sayısı): tarihî ormanlık yerler, elle ve yaklaşık; Grok damgası konur
    ("Deliorman", 26.7, 43.62, 45, 26), ("Istranca", 27.55, 41.86, 30, 16), ("Belgrad ormanı", 28.95, 41.2, 10, 6),
    ("Ağaç Denizi", 30.65, 40.82, 30, 16), ("Bolu ormanları", 31.7, 40.85, 32, 16), ("Küre ormanları", 33.4, 41.6, 35, 16),
    ("Canik ormanları", 36.2, 41.05, 30, 14), ("Rodop ormanları", 24.6, 41.75, 38, 18), ("Balkan ormanları", 25.0, 42.95, 34, 14),
    ("Şumadiya", 20.65, 44.1, 40, 20), ("Vlasya", 26.0, 44.6, 35, 16), ("Kaz Dağı ormanı", 26.95, 39.78, 16, 8),
    ("Uludağ ormanı", 29.15, 40.15, 14, 8), ("Toros sedirleri", 32.3, 37.08, 30, 12), ("Bosna ormanları", 18.95, 44.3, 38, 18),
    ("Pindus ormanları", 21.15, 39.75, 26, 10), ("Samanlı ormanı", 29.9, 40.66, 14, 7), ("Karpat ormanları", 25.0, 45.75, 38, 16),
]


# ---------------------------------------------------------------- 6) deniz: dalga kümeleri, rumbalar, sığlık noktaları
def dalgalar():
    acik = CERCEVE.buffer(-14).difference(KARA.buffer(17)).difference(DAR.buffer(10)).difference(SUS_ALANI)
    shapely.prepare(acik)
    aday = rng.uniform([GX, GY], [GX + GW, GY + GH], (9000, 2))
    secilen = []
    izgara = {}
    for x, y in aday:
        k = (int(x // 26), int(y // 26))
        if any(math.hypot(x - u, y - v) < 27 + 9 * rng.random() for i in (-1, 0, 1) for j in (-1, 0, 1) for u, v in izgara.get((k[0] + i, k[1] + j), [])):
            continue
        if not shapely.contains_xy(acik, x, y):
            continue
        izgara.setdefault(k, []).append((x, y))
        secilen.append((x, y))
    parca = []
    for x, y in secilen:
        olc = rng.uniform(0.75, 1.2)
        aci = math.radians(rng.uniform(-9, 9))
        ca, sa = math.cos(aci), math.sin(aci)
        R = lambda u, v: (u * ca - v * sa, u * sa + v * ca)
        for (ox, oy, tepe_sayi, boy, yuks) in ((0, 0, rng.choice([2, 3, 3]), 3.4, 1.5), (2.6, 2.4, 2, 2.8, 1.0)):
            if oy and rng.random() < 0.35:
                continue
            bx, by = R(ox * olc, oy * olc)
            yol = f"M{x + bx:.1f} {y + by:.1f}"
            for _ in range(tepe_sayi):
                b = boy * olc * rng.uniform(0.85, 1.15)
                hy = yuks * olc * rng.uniform(0.8, 1.2)
                c1, e1 = R(b / 2, -hy), R(b, 0)
                yol += f"q{c1[0]:.1f} {c1[1]:.1f} {e1[0]:.1f} {e1[1]:.1f}"
            parca.append(yol)
    return "".join(parca), len(secilen)


def rumbalar():
    """Portolan rumbaları, üç renk: 8 ana rüzgâr mürekkep, 8 yarım rüzgâr yeşil, 16 çeyrek rüzgâr kızıl. Seyrek kalsın diye
    çeyrek rüzgârlar yalnız büyük gülden çıkar."""
    merkezler = [(SUS["pusula"]["x"], SUS["pusula"]["y"], SUS["pusula"]["r"] + 2), (SUS["pusula2"]["x"], SUS["pusula2"]["y"], SUS["pusula2"]["r"] + 2), (*izdus(24.6, 36.15), 0)]
    su = CERCEVE.buffer(-3).difference(KARA.buffer(1.8)).difference(DAR.buffer(3)).difference(SUS_ALANI)
    ana, yarim, ceyrek = [], [], []
    for m, (cx, cy, r0) in enumerate(merkezler):
        for k in range(32 if m == 0 else 16):
            a = math.radians(k * (11.25 if m == 0 else 22.5))
            u = (math.sin(a), -math.cos(a))
            c = LineString([(cx + u[0] * r0, cy + u[1] * r0), (cx + u[0] * 2200, cy + u[1] * 2200)]).intersection(su)
            adim = k if m else k / 2  # 22,5 derecelik adım cinsinden
            hedef = ceyrek if adim != int(adim) else ana if int(adim) % 2 == 0 else yarim
            hedef.extend(x for x in cizgiler(c) if x.length > 8)
    yol = lambda l: cizgi_yolu(shapely.MultiLineString(l))
    return yol(ana), yol(yarim), yol(ceyrek), [[round(x, 1), round(y, 1)] for x, y, _ in merkezler]


# ---------------------------------------------------------------- 7) raster zemin: parşömen + suluboya deniz + dağ gölgesi
S = 1.5  # piksel / harita birimi
SX0, SY0, SW, SH = GX - 200, GY - 120, GW + 400, GH + 240
RW, RH = int(SW * S), int(SH * S)


def piksel(x, y):
    return ((x - SX0) * S, (y - SY0) * S)


def rasterle(g, ust=2):
    img = Image.new("L", (RW * ust, RH * ust), 0)
    dr = ImageDraw.Draw(img)
    for p in getattr(g, "geoms", [g]):
        if p.geom_type != "Polygon" or p.is_empty:
            continue
        dr.polygon([tuple(np.multiply(piksel(*q), ust)) for q in p.exterior.coords], fill=255)
        for h in p.interiors:
            dr.polygon([tuple(np.multiply(piksel(*q), ust)) for q in h.coords], fill=0)
    return np.asarray(img.resize((RW, RH), Image.BOX), dtype=np.float32) / 255


def alan_gurultu(sigma_px, kucult=8):
    """Düzgün gürültü (ortalama 0, sapma 1); büyük sigma küçük ızgarada üretilip büyütülür (hızlı)."""
    k = max(1, min(kucult, int(sigma_px // 3) or 1))
    a = rng.normal(0, 1, (RH // k + 3, RW // k + 3)).astype(np.float32)
    a = ndimage.gaussian_filter(a, sigma_px / k, mode="wrap")
    if k > 1:
        a = ndimage.zoom(a, k, order=1)
    a = a[:RH, :RW]
    return (a - a.mean()) / (a.std() + 1e-9)


def kagit_uret():
    taban = np.array([0.925, 0.866, 0.728], np.float32)
    lum = 1 + 0.032 * alan_gurultu(140) + 0.018 * alan_gurultu(28) + 0.012 * alan_gurultu(6) + 0.016 * alan_gurultu(0.7, 1)
    sic = alan_gurultu(90)  # sıcaklık: bazı yerler daha sarı-kahve
    img = np.empty((RH, RW, 3), np.float32)
    for i in range(3):
        img[..., i] = taban[i] * lum * (1 - 0.025 * sic * (0.2 + 0.5 * i))
    yy, xx = np.mgrid[0:RH, 0:RW].astype(np.float32)
    # lekeler: halka izli çay/su lekeleri; büyükler sayfa kenarında (haritanın içinde yalnız küçük ve soluk)
    for i in range(10):
        kenar = rng.integers(4)
        cx = rng.uniform(0, RW) if kenar < 2 else (rng.uniform(0, RW * 0.1) if kenar == 2 else rng.uniform(RW * 0.9, RW))
        cy = rng.uniform(0, RH * 0.1) if kenar == 0 else rng.uniform(RH * 0.9, RH) if kenar == 1 else rng.uniform(0, RH)
        r = rng.uniform(25, 90) * S
        if i >= 6:
            cx, cy, r = rng.uniform(0, RW), rng.uniform(0, RH), rng.uniform(8, 22) * S
        x0, x1 = int(max(0, cx - r * 1.4)), int(min(RW, cx + r * 1.4))
        y0, y1 = int(max(0, cy - r * 1.4)), int(min(RH, cy + r * 1.4))
        if x1 <= x0 or y1 <= y0:
            continue
        X, Y = xx[y0:y1, x0:x1] - cx, yy[y0:y1, x0:x1] - cy
        aci = np.arctan2(Y, X)
        rr = r * (1 + sum(rng.uniform(0.03, 0.09) * np.sin(k * aci + rng.uniform(0, 6)) for k in (2, 3, 5, 7)))
        s = np.hypot(X, Y) / rr
        guc = rng.uniform(0.01, 0.028)
        etki = guc * np.clip(1 - s, 0, 1) ** 0.5 + guc * 0.9 * np.exp(-((s - 1) / 0.012) ** 2)
        img[y0:y1, x0:x1] *= (1 - etki[..., None] * np.array([0.6, 0.9, 1.4], np.float32))
    # pas lekeleri (foxing)
    for _ in range(90):
        cx, cy = rng.uniform(0, RW), rng.uniform(0, RH)
        r = rng.uniform(0.6, 3.2) * S
        x0, x1, y0, y1 = int(max(0, cx - r * 3)), int(min(RW, cx + r * 3)), int(max(0, cy - r * 3)), int(min(RH, cy + r * 3))
        if x1 <= x0 or y1 <= y0:
            continue
        d = np.hypot(xx[y0:y1, x0:x1] - cx, yy[y0:y1, x0:x1] - cy) / r
        etki = rng.uniform(0.05, 0.16) * np.exp(-d ** 2)
        img[y0:y1, x0:x1] *= (1 - etki[..., None] * np.array([0.5, 0.85, 1.4], np.float32))
    # kat izleri: ortadan dikey ve yatay katlanmış sayfa
    for eksen, konum in (("x", piksel(GX + GW / 2, 0)[0]), ("y", piksel(0, GY + GH / 2)[1])):
        d = (xx if eksen == "x" else yy) - konum
        d = d + 1.2 * alan_gurultu(40) * (1 if eksen == "x" else 0) + 1.2 * alan_gurultu(40) * (1 if eksen == "y" else 0)
        golge = 0.06 * np.exp(-np.clip(d, 0, None) / (4 * S)) * (d >= 0) + 0.025 * np.exp(-np.clip(-d, 0, None) / (2 * S)) * (d < 0)
        isik = 0.05 * np.exp(-(d / (0.5 * S)) ** 2)
        kir = 0.02 * np.exp(-(d / (9 * S)) ** 2) * (1 + alan_gurultu(10))
        img *= (1 - golge - np.clip(kir, 0, None))[..., None]
        img += (isik * 0.6)[..., None]
    # kenar kararması ve yanık kenar
    kenar = np.minimum.reduce([xx, RW - 1 - xx, yy, RH - 1 - yy]) / S + 3 * alan_gurultu(12)
    kar = 0.26 * np.exp(-np.clip(kenar, 0, None) / 22) + 0.08 * np.exp(-np.clip(kenar, 0, None) / 120)
    img *= (1 - kar[..., None] * np.array([0.75, 1.0, 1.35], np.float32))
    return img


def zemin(tepeler, GOL, agizlar):
    if KAGIT:
        k = Image.open(KAGIT).convert("RGB").resize((RW, RH), Image.LANCZOS)
        img = np.asarray(k, np.float32) / 255
    else:
        img = kagit_uret()
    kara = rasterle(KARA)
    cer = rasterle(CERCEVE, 1)
    gol = rasterle(GOL)
    d_kara = ndimage.distance_transform_edt(kara < 0.5) / S  # denizde kıyıya uzaklık (birim)
    d_gol = ndimage.distance_transform_edt(gol > 0.5) / S
    lekeli = 0.045 * alan_gurultu(70) + 0.022 * alan_gurultu(16)
    tane = alan_gurultu(0.6, 1)
    # Suluboya deniz: kıyıda koyu (pigment birikir), açığa doğru söner; kıyıda turkuaz, açıkta soluk lacivert.
    s = 0.34 + 0.3 * np.exp(-d_kara / 9) + 0.18 * np.exp(-d_kara / 28) + 0.2 * np.exp(-d_kara / 1.0) + lekeli
    s = np.clip(s * (1 + 0.12 * tane), 0, 1) * (1 - kara) * cer
    sg = np.clip(0.55 + 0.25 * np.exp(-d_gol / 1.0) + lekeli, 0, 1) * gol
    s = np.maximum(s, sg)
    karisim = (1 - np.exp(-d_kara / 30))[..., None]
    P = np.array([0.42, 0.62, 0.7], np.float32) * (1 - karisim) + np.array([0.47, 0.63, 0.8], np.float32) * karisim
    gri = img.mean(axis=2, keepdims=True) * 0.98
    img = img + (gri - img) * (0.8 * s[..., None])  # yıkamanın altında kâğıdın sarısı söner
    img = img * (1 - s[..., None] + s[..., None] * P)
    # dağ gölgesi: dağların gölge (sağ) yanında yumuşak kahve
    golge = np.zeros((RH // 2, RW // 2), np.float32)
    for _, _, _, _, (x, y, w, h) in tepeler:
        px, py = piksel(x + w * 0.35, y - h * 0.3)
        i, j = int(py / 2), int(px / 2)
        if 0 <= i < golge.shape[0] and 0 <= j < golge.shape[1]:
            golge[i, j] += h * w
    golge = ndimage.gaussian_filter(golge, 3.5 * S)
    golge = ndimage.zoom(golge, 2, order=1)[:RH, :RW]
    golge = np.clip(golge / (np.percentile(golge[golge > 0], 99) + 1e-9), 0, 1) * 0.14 * kara
    img *= (1 - golge[..., None] * np.array([0.55, 0.8, 1.15], np.float32))
    img = np.clip(img, 0, 1)
    return img, d_kara, kara, cer


def noktalar(d_kara, kara, cer, agizlar):
    """Sığlık noktaları: kıyıdan 0,9-6 birim; körfez ve nehir ağzında sık, dar suda yok."""
    dar = rasterle(DAR) > 0.5
    korfez = rasterle(KARA.buffer(12, quad_segs=3).buffer(-12, quad_segs=3).difference(KARA)) > 0.5
    xs = np.arange(GX + 0.5, GX + GW, 1.05)
    ys = np.arange(GY + 0.5, GY + GH, 1.05)
    X, Y = np.meshgrid(xs, ys)
    X = X + rng.uniform(-0.45, 0.45, X.shape)
    Y = Y + rng.uniform(-0.45, 0.45, Y.shape)
    pi = np.clip(((Y - SY0) * S).astype(int), 0, RH - 1)
    pj = np.clip(((X - SX0) * S).astype(int), 0, RW - 1)
    d = d_kara[pi, pj]
    p = np.where((d > 0.9) & (d < 7), 0.035 * np.exp(-(d - 0.9) / 2.0), 0)
    p += np.where(korfez[pi, pj] & (d > 0.9), 0.12 * np.exp(-(d - 0.9) / 3.5), 0)
    for x, y, w in agizlar:
        p += 0.22 * np.exp(-((X - x) ** 2 + (Y - y) ** 2) / (2 * (4 + 2 * w) ** 2)) * (d > 0.9)
    p *= (~dar[pi, pj]) * (cer[pi, pj] > 0.5)
    sus = rasterle(SUS_ALANI) > 0.5
    p *= ~sus[pi, pj]
    sec = rng.random(p.shape) < p
    return "".join(f"M{x:.1f} {y:.1f}h.1" for x, y in zip(X[sec], Y[sec])), int(sec.sum())


# ---------------------------------------------------------------- 8) siyasi renk bandı: her sınır parçasının iki iç yanı
# Elle boyanmış atlaslarda renk sınır boyunca koyulaşır, içe doğru açılır. İki şerit: dar ve koyu (sınırdan BANT[0]·2
# içeri), geniş ve soluk (BANT[1]·2 içeri). Oyun her şeridi yolun ortasından, genişliği 2 × uzaklık olacak biçimde çizer.
BANT = (2.0, 4.6)


def renk_bantlari():
    """H.sinirlar ile aynı sırada [[a_dar, a_genis], [b_dar, b_genis]]: a ilinin ve b ilinin içindeki ofset çizgileri.
    Oyun, sahiplik değişince bandın rengini değiştirir ya da bandı gizler (iç sınırda band yok)."""
    bolge = {k: yol_poligon(v["yol"]) for grup in ("iller", "ulkeler") for k, v in H[grup].items()}
    # Şerit kıyıda biter (denize taşmasın): il içi ve kara içi kesişimi.
    kara_ic = KARA.buffer(-0.4)
    ic = {k: g.buffer(-0.25).intersection(kara_ic) for k, g in bolge.items()}
    sonuc = []
    for sn in H["sinirlar"]:
        parcalar = [LineString(p) for p in alt_yollar(sn["yol"]) if len(p) > 1]
        yan = {(k, i): [] for k in (sn["a"], sn["b"]) for i in range(len(BANT))}
        for c in parcalar:
            if c.length < 1:
                continue
            for i, uz in enumerate(BANT):
                for d in (uz, -uz):
                    for oc in cizgiler(c.offset_curve(d, quad_segs=2, join_style="round")):
                        if oc.length < 0.8:
                            continue
                        orta = oc.interpolate(0.5, normalized=True)
                        hedef = sn["a"] if bolge[sn["a"]].distance(orta) < bolge[sn["b"]].distance(orta) else sn["b"]
                        yan[(hedef, i)].extend(cizgiler(oc.intersection(ic[hedef])))
        sonuc.append([[cizgi_yolu(shapely.MultiLineString([shapely.simplify(x, 0.35) for x in yan[(k, i)] if x.length > 0.8])) for i in range(len(BANT))] for k in (sn["a"], sn["b"])])
    return sonuc


# ---------------------------------------------------------------- 9) bölge adları için eğri yazı yolları
YAZI_YARICAP = 620  # yayın yarıçapı; yazı yayın ortasında durur, uzaklaşınca (yazı küçülünce) daha düz görünür
YAZI_KIRIS = 460    # yay uzunluğu: en uzak görünümde (mobil) en uzun bölge adı da sığsın
YAZI_EGIM = 14      # derece; dik ülkelerde bile yazı bundan fazla eğilmez
# Elle verilen yazı eğimi (derece): Doğu beylikleri haritanın doğu kenarında dar ve dik bir şerittir, adı şerit boyunca
# aşağıdan yukarı akar (yatay yazınca Dulkadır'ın adına ve çerçeveye biner); Boğdan'ın adı düz durur (eğik yazı
# Eflak sınırını kesiyordu).
YAZI_ELLE = {"dogu": [-78.0], "bogdan": [0.0]}


def bolge_yazi_yollari():
    """Her ülke etiketi için yazı noktasından geçen hafif bir yay (gökkuşağı yönü). Eğim, ülkenin yazı çevresindeki
    sınırının ana ekseninden (temel bileşen) alınır ve ±YAZI_EGIM ile sınırlanır. Çıktı: ülke → [yol, ...] (etiket
    sırasıyla)."""
    sonuc = {}
    for k, u in H["ulkeler"].items():
        g = yol_poligon(u["yol"])
        etiketler = u.get("etiketler") or [{"nokta": u["etiket"]}]
        yollar = []
        for sira, e in enumerate(etiketler):
            px, py = e["nokta"]
            yakin = g.intersection(Point(px, py).buffer(130))
            noktalar = np.array([c for parca in getattr(yakin, "geoms", [yakin]) if not parca.is_empty for c in parca.exterior.coords]) if not yakin.is_empty else np.zeros((0, 2))
            aci = 0.0
            if len(noktalar) > 8:
                m = noktalar - noktalar.mean(axis=0)
                _, vek = np.linalg.eigh(m.T @ m)
                ux, uy = vek[:, -1]
                if ux < 0:
                    ux, uy = -ux, -uy
                aci = math.degrees(math.atan2(uy, ux))
            aci = max(-YAZI_EGIM, min(YAZI_EGIM, aci))
            if k in YAZI_ELLE:
                aci = YAZI_ELLE[k][sira]
            t = math.radians(aci)
            u_ = np.array([math.cos(t), math.sin(t)])
            n_ = np.array([-math.sin(t), math.cos(t)])  # aşağı bakan normal: yayın merkezi yazının altında
            c = np.array([px, py]) + n_ * YAZI_YARICAP
            fi = math.asin((YAZI_KIRIS / 2) / YAZI_YARICAP)
            bas = c + YAZI_YARICAP * (math.sin(-fi) * u_ - math.cos(-fi) * n_)
            son = c + YAZI_YARICAP * (math.sin(fi) * u_ - math.cos(fi) * n_)
            yollar.append(f"M{bas[0]:.1f} {bas[1]:.1f}A{YAZI_YARICAP} {YAZI_YARICAP} 0 0 1 {son[0]:.1f} {son[1]:.1f}")
        sonuc[k] = yollar
    return sonuc


# ---------------------------------------------------------------- 10) ortaçağ biçimi (M5): Grok süsleri, damga, liman
# Süs çizimleri scripts/fetret-ham4-donustur.py ile varlik/harita/sus/ altına çevrilir (renk-alfa: kâğıt saydam).
SUS_DOSYA = f"{KOK}/varlik/harita/sus"


def oran(ad):
    with Image.open(f"{SUS_DOSYA}/{ad}.webp") as im:
        return im.height / im.width


def sus_kaydi(ad, kucuk=False):
    k = {"dosya": f"varlik/harita/sus/{ad}.webp", "oran": round(oran(ad), 4)}
    if kucuk:
        k["kucuk"] = f"varlik/harita/sus/{ad}~sm.webp"
    return k


DAG_GEN = {"B": 52, "O": 42, "K": 30}  # damga genişliği (birim); sıradağ sınıfı


def dag_damgalari():
    """Kodla çizilen tepelerin yerine Grok dağ kümeleri: yatay sırtlarda geniş şerit (dag-2, dag-4; uzun sırtta dag-4
    ile PARTİ 16'nın etekleri taramalı dag-6'sı dönüşümlü), dik ya da kısa sırtlarda üç tepeli küme (dag-1). Damga dik
    kalır (dağ eğilmez); şehir ve yer noktalarının üstüne konmaz."""
    karada = KARA.buffer(-1.0)
    yasak = SEHIR_ALANI.buffer(1.5)
    out = []
    for ad, boy, sira, nokta in SIRADAG:
        pts = hat(*nokta)
        W = DAG_GEN[boy]
        aday = []
        if len(pts) == 1:
            aday.append(("dag-1", *pts[0], W * 1.1))
        else:
            ln = LineString(pts)
            dx, dy = pts[-1][0] - pts[0][0], pts[-1][1] - pts[0][1]
            if abs(dx) >= 1.3 * abs(dy) and ln.length >= 1.6 * W:
                n = max(1, round(ln.length / (W * 1.5)))
                adim = ln.length / n
                tur = "dag-4" if adim >= 64 else "dag-2"
                for i in range(n):
                    q = ln.interpolate((i + 0.5) / n, normalized=True)
                    # dag-6 daha yüksektir (3:1): aynı sırtta bir geniş, bir yüksek damga; biraz dar basılır.
                    if tur == "dag-4" and i % 2 == 1:
                        aday.append(("dag-6", q.x, q.y, adim * 0.92))
                    else:
                        aday.append((tur, q.x, q.y, adim * 1.06))
            else:
                n = max(1, round(ln.length / (W * 0.7)))
                for i in range(n):
                    q = ln.interpolate((i + 0.5) / n, normalized=True)
                    aday.append(("dag-1", q.x, q.y, W * (0.88 if i % 2 else 1.0)))
        for j, (tur, x, y, w) in enumerate(aday):
            h = w * oran(tur)
            taban = y + h * 0.3
            for kay in (0, -w / 3, w / 3):
                ic = box(x + kay - w * 0.4, taban - h * 0.85, x + kay + w * 0.4, taban - h * 0.05)
                if karada.contains(Point(x + kay, taban - h * 0.35)) and not ic.intersects(yasak):
                    out.append({"r": tur, "x": round(x + kay - w / 2, 1), "y": round(taban - h, 1), "w": round(w, 1), "h": round(h, 1), "ayna": j % 2 == 1, "ad": ad})
                    break
    out.sort(key=lambda d: d["y"] + d["h"])  # arkadaki önce: öndeki dağ üstte
    return out


# Orman türü (yaklaşık; bitki örtüsü kuşağına göre): K köknar ve sedir (yüksek ve kuzey), Y yapraklı (ova, yayla, kıyı).
# Damga genişliği (birim) çizimin oranına göre: hepsi yaklaşık aynı boyda ağaç verir.
ORMAN_TURU = {
    "Deliorman": "Y", "Istranca": "Y", "Belgrad ormanı": "Y", "Ağaç Denizi": "Y", "Bolu ormanları": "K", "Küre ormanları": "K",
    "Canik ormanları": "Y", "Rodop ormanları": "K", "Balkan ormanları": "K", "Şumadiya": "Y", "Vlasya": "Y", "Kaz Dağı ormanı": "Y",
    "Uludağ ormanı": "K", "Toros sedirleri": "K", "Bosna ormanları": "K", "Pindus ormanları": "K", "Samanlı ormanı": "Y",
    "Karpat ormanları": "K",
}
ORMAN_DAMGA = {"K": "orman-3", "Y": "orman-4"}
ORMAN_GEN = {"orman-1": 22, "orman-3": 20, "orman-4": 25}


def orman_damgalari(daglar_):
    """Grok ağaç kümeleri tarihî ormanlık yerlerde: yarıçapa göre 1-4 damga; dağ damgası ve şehirle çakışmaz. Damga
    ormanın türüne göre seçilir (ORMAN_TURU: köknar, yapraklı; PARTİ 16); çok damgalı ormanda genel küme
    (orman-1) ile dönüşümlü."""
    km = 1 / H["izdusum"].get("kmBirim", 1.47)
    dolu = shapely.union_all([box(d["x"] + d["w"] * 0.1, d["y"] + d["h"] * 0.15, d["x"] + d["w"] * 0.9, d["y"] + d["h"]) for d in daglar_])
    karada = KARA.buffer(-1.0)
    yasak = SEHIR_ALANI.buffer(1.5)
    out = []
    for ad, lon, lat, r_km, _ in ORMAN:
        cx, cy = izdus(lon, lat)
        R = r_km * km
        k = max(1, min(4, round(R / 13)))
        yerler = [(cx, cy)] if k == 1 else [(cx + 0.5 * R * math.cos(2 * math.pi * i / k + 0.4) * 1.2, cy + 0.5 * R * math.sin(2 * math.pi * i / k + 0.4) * 0.8) for i in range(k)]
        konan = 0
        for i, (x, y) in enumerate(yerler):
            r = ORMAN_DAMGA[ORMAN_TURU[ad]] if konan % 2 == 0 else "orman-1"
            W = ORMAN_GEN[r]
            h = W * oran(r)
            kutu = box(x - W * 0.4, y - h * 0.9, x + W * 0.4, y)
            if not karada.contains(Point(x, y - h * 0.3)) or kutu.intersects(yasak) or kutu.intersects(dolu):
                continue
            konan += 1
            out.append({"r": r, "x": round(x - W / 2, 1), "y": round(y - h, 1), "w": W, "h": round(h, 1), "ayna": i % 2 == 1, "ad": ad})
    out.sort(key=lambda d: d["y"] + d["h"])
    return out


# Kara süsleri (PARTİ 13 ve 16): az ve dağınık. (ad, resim, boylam, enlem, genişlik birim, ayna). Yerler yaklaşıktır.
KARA_SUS = [
    ("Konya-Aksaray yolu: Sultan Hanı", "han", 33.55, 38.25, 28, False),
    ("Konya-Aksaray kervan yolu", "kervan", 33.05, 38.02, 46, False),
    ("Bozok yaylası: Türkmen obaları", "ordugah-2", 35.3, 39.55, 32, False),
    ("Aşağı Meriç ovası: Rumeli ordugâhı", "ordugah-1", 25.93, 41.49, 32, True),
    ("Sivas-Erzincan yolu: kervan", "kervan-2", 38.2, 39.75, 42, True),
    ("Bucak bozkırı: Tatar obası", "ordugah-3", 29.6, 46.3, 34, False),
    ("Çubuk ovası: boşalmış ordugâh (1402)", "ordugah-4", 33.0, 40.25, 28, False),
    ("Menteşe yöresi: köy", "koy-1", 28.21, 37.48, 30, False),
    ("Germiyan yaylası: köy", "koy-3", 29.5, 39.4, 30, True),
]
KARA_SUS_SINIR_PAYI = 2.5  # birim: süs kutusu sınır çizgisine bundan çok yaklaşmaz
KARA_SUS_NEHIR_PAYI = 1.5


def kara_damgalari(daglar_, ormanlar_, gol, nehirler_):
    """Kervan, ordugâh, han ve köy çizimleri: karada; göl, nehir, şehir, il adı, SINIR, dağ ve ağaç damgasıyla ve
    birbirleriyle çakışmadan. Verilen yer uymazsa çevresinde 6 birimlik adımlarla aranır (en çok 36 birim); yine uymazsa
    üretim durur. Yazı ve sancakla çakışma yakınlığa bağlıdır (yazı ekranda sabit boydadır): onu çizici denetler, süs
    yazıya ya da işarete değeceği yakınlıkta çizilmez (arayuz/harita-tuval.js; scripts/fetret-harita-tuval-browser.mjs)."""
    dolu = shapely.union_all([box(d["x"] + d["w"] * 0.1, d["y"] + d["h"] * 0.15, d["x"] + d["w"] * 0.9, d["y"] + d["h"]) for d in daglar_ + ormanlar_])
    karada = KARA.buffer(-2.0).difference(gol.buffer(3.0))
    etiket = shapely.union_all([box(v["etiket"][0] - 26, v["etiket"][1] - 9, v["etiket"][0] + 26, v["etiket"][1] + 18) for v in H["iller"].values()])
    sinir = shapely.union_all([LineString(p) for b in H["sinirlar"] for p in alt_yollar(b["yol"]) if len(p) >= 2]).buffer(KARA_SUS_SINIR_PAYI)
    nehir = shapely.union_all([LineString(p) for n in nehirler_ for p in alt_yollar(n["orta"]) if len(p) >= 2]).buffer(KARA_SUS_NEHIR_PAYI)
    yasak = shapely.union_all([SEHIR_ALANI.buffer(4.0), etiket, dolu, sinir, nehir])
    kaymalar = sorted({(dx, dy) for dx in range(-36, 37, 6) for dy in range(-36, 37, 6)}, key=lambda k: (math.hypot(*k), k))
    out = []
    konan = []
    for ad, r, lon, lat, W, ayna in KARA_SUS:
        h = W * oran(r)
        cx, cy = izdus(lon, lat)
        for dx, dy in kaymalar:
            x, y = cx + dx, cy + dy
            kutu = box(x - W / 2, y - h / 2, x + W / 2, y + h / 2)
            if karada.contains(kutu) and CERCEVE.buffer(-6).contains(kutu) and not kutu.intersects(yasak) and not any(kutu.intersects(o) for o in konan):
                out.append({"r": r, "x": round(x - W / 2, 1), "y": round(y - h / 2, 1), "w": W, "h": round(h, 1), "ayna": ayna, "ad": ad})
                konan.append(kutu.buffer(6))
                break
        else:
            raise SystemExit(f"kara süsüne yer yok: {ad}")
    return out


# Liman adları (portolan usulü kıyıya dik yazılır; okunurluk önce: açı ±50° ile sınırlı). Önemli limanlar kızıl mürekkep.
# Adlar dönemin Türkçe kullanımıdır; yerler yaklaşık. (ad, boylam, enlem, önem 1/0)
LIMANLAR = [
    ("Varna", 27.92, 43.21, 1), ("Kefe", 35.38, 45.03, 1), ("Sinop", 35.15, 42.03, 1), ("Kandiye", 25.13, 35.34, 1),
    ("Modon", 21.7, 36.81, 1), ("Draç", 19.45, 41.32, 1), ("Magosa", 33.94, 35.12, 1), ("Antalya", 30.7, 36.89, 1),
    ("Kili", 29.27, 45.43, 0), ("Akkerman", 30.35, 46.2, 0), ("Samsun", 36.33, 41.29, 0), ("Amasra", 32.39, 41.75, 0),
    ("Ereğli", 31.45, 41.28, 0), ("Şile", 29.61, 41.18, 0), ("Mudanya", 28.88, 40.37, 0), ("Enez", 26.08, 40.72, 0),
    ("Foça", 26.75, 38.67, 0), ("Ayasluğ", 27.37, 37.95, 0), ("Koron", 21.96, 36.8, 0), ("Avlonya", 19.49, 40.47, 0),
    ("Alaiye", 32.0, 36.54, 0), ("Anabolu", 22.8, 37.57, 0),
]
LIMAN_ACI = 50


def limanlar():
    sinir = shapely.boundary(KARA)
    out = []
    for ad, lon, lat, onem in LIMANLAR:
        p = Point(izdus(lon, lat))
        if not CERCEVE.buffer(-12).contains(p):
            continue
        d = sinir.project(p)
        q = sinir.interpolate(d)
        a, b = sinir.interpolate(d - 3), sinir.interpolate(d + 3)
        tx, ty = b.x - a.x, b.y - a.y
        boy = math.hypot(tx, ty) or 1
        nx, ny = -ty / boy, tx / boy
        if not KARA.contains(Point(q.x + nx * 4, q.y + ny * 4)):
            nx, ny = -nx, -ny  # normal karaya baksın
        aci = math.degrees(math.atan2(ny, nx))
        son = abs(aci) > 90  # yazı sola gidiyorsa çevrilir; sonu kıyıda biter
        if son:
            aci = aci - 180 if aci > 0 else aci + 180
        aci = max(-LIMAN_ACI, min(LIMAN_ACI, aci))
        out.append({"ad": ad, "nokta": [round(q.x + nx * 1.5, 1), round(q.y + ny * 1.5, 1)], "aci": round(aci, 1), "son": son, "onem": onem})
    return out


# Büyük şehir çizimleri (Grok): İstanbul kodla çizilen büyük vinyet kalır (PARTİ 16'nın sehir.buyuk.4'ünde ortada minare
# var: 1402'nin Bizans İstanbul'u için çağ dışı). Üç payitaht (Edirne, Bursa, Amasya) büyük çizilir; PARTİ 16'nın üç
# şehri (Ankara: kayalık tepede kale; Gelibolu: donanma üssü, surlu liman; Selanik: yamaca tırmanan surlar, kubbeli
# kilise) biraz küçük (SEHIR_BOY): payitahtlar öne çıksın.
SEHIR_RESIMLERI = {"edirne": "sehir-nehir", "bursa": "sehir-sur", "amasya": "sehir-hisar", "ankara": "sehir-hisar-3", "gelibolu": "sehir-liman-3",
                   "selanik": "sehir-kale-6"}
SEHIR_BOY = {"sehir-hisar-3": 21, "sehir-liman-3": 21, "sehir-kale-6": 20}  # işaret boyu (ekran pikseli); verilmeyen 26


# ---------------------------------------------------------------- 11) sahiplik netliği (M6): güç paleti, desen, başkent
# Renkler pigment paletinden; komşu iki gücün yıkaması (parşömenle çarpılmış) CIEDE2000 ile ayrılır, renk körlüğü
# simülasyonunda (Machado 2009) da ayrılsın diye ikinci kanal desen (komşular farklı desen). Bizans moru sabit.
# Şehzade renkleri oyun verisindedir (sehzadeler[].renk); desenleri tasarim/desen.js ile aynı dört tür.
YABANCI_RENK = {
    "bizans": "#6e3f7c", "sirbistan": "#d39aa6", "eflak": "#6f8f72", "germiyan": "#b4566f", "candar": "#3c8a84",
    "karaman": "#4fa3a0", "aydin": "#cf7b2c", "saruhan": "#6c8fb8", "mentese": "#2f6f7f", "dulkadir": "#2f3550", "macaristan": "#57514a",
    "bosna": "#78803a", "arnavutluk": "#6e6e74", "atina": "#9a86b5", "bogdan": "#94507f", "altinordu": "#a86f2e",
    "trabzon": "#3f4f78", "dogu": "#c77c8e", "memluk": "#7a5433", "hamid_teke": "#a4512a", "mora": "#556b3e",
    "venedik": "#a08a62", "ceneviz": "#9c4b33", "rodos": "#8f4a2c",
}
SEHZADE_DESEN = {"suleyman": "yatay", "mehmed": "capraz", "musa": "nokta", "isa": "dikey"}
YABANCI_DESENLER = ["izgara", "kafes", "dalga", "halka", "arti", "zikzak"]
ADA_KOMSU = [("venedik", "atina"), ("venedik", "mora"), ("ceneviz", "aydin"), ("ceneviz", "saruhan"), ("rodos", "mentese")]
SANCAK = {"sirbistan": "sirp", "macaristan": "macar"}
# Hükümdar madalyonu (PARTİ 13 tahttaki hükümdar minyatürü): sarıklı (tahtta-1) şehzadeler ve beylikler, tahtta taçlı
# (tahtta-2) Bizans imparatoru, sedirde inci çemberli (tahtta-3, PARTİ 17 yeniden çizimi) Sırp despotu ve Eflak voyvodası.
MADALYON = {"bizans": "tahtta-2", "sirbistan": "tahtta-3", "eflak": "tahtta-3", "germiyan": "tahtta-1", "candar": "tahtta-1",
            "karaman": "tahtta-1", "aydin": "tahtta-1"}
# Başkent (ad, boylam, enlem, not). Haritanın dışında kalanlar (Buda, Suçava, Kahire, Trabzon...) yazılmaz.
BASKENT = {
    "bizans": ("İstanbul", None, None, ""),
    "sirbistan": ("Kruşevaç", 21.33, 43.58, "1403'ten sonra Belgrad; kaynaklar farklı anlatıyor"),
    "eflak": ("Tırgovişte", 25.46, 44.93, ""),
    "germiyan": ("Kütahya", 29.98, 39.42, ""),
    "candar": ("Kastamonu", 33.78, 41.38, ""),
    "karaman": ("Konya", 32.48, 37.87, ""),
    "aydin": ("İzmir", None, None, "Cüneyd'in merkezi; Aydınoğulları'nın eski merkezi Birgi"),
    "saruhan": ("Manisa", 27.43, 38.61, ""),
    "mentese": ("Milas", 27.78, 37.31, "Menteşe merkezi; Peçin kalesi yanı başındadır"),
    "dulkadir": ("Elbistan", 37.2, 38.2, ""),
    "atina": ("Atina", 23.73, 37.98, ""),
    "mora": ("Mistra", 22.37, 37.07, ""),
    "rodos": ("Rodos", 28.23, 36.44, ""),
}
ADLAR = {"venedik": ("Venedik", "Venedik"), "ceneviz": ("Ceneviz", "Ceneviz"), "rodos": ("Rodos Şövalyeleri", "Rodos")}


def gucler():
    ul = H["ulkeler"]
    adj = {}
    for b in H["sinirlar"]:
        adj.setdefault(b["a"], set()).add(b["b"])
        adj.setdefault(b["b"], set()).add(b["a"])
    kenar = set()
    for u in ul:
        for v in adj.get(u, ()):
            if v in ul:
                kenar.add(tuple(sorted((u, v))))
    kenar |= {tuple(sorted(k)) for k in ADA_KOMSU}
    # Desen: en çok komşusu olandan başlayarak, komşusunda olmayan ilk desen (açgözlü boyama; sırası sabit).
    desen = {}
    for g in sorted(YABANCI_RENK, key=lambda g: (-sum(g in k for k in kenar), g)):
        komsu = {desen.get(b if a == g else a) for a, b in kenar if g in (a, b)}
        desen[g] = next(d for d in YABANCI_DESENLER if d not in komsu)
    out = {}
    for g, renk in YABANCI_RENK.items():
        ad, kisa = ADLAR[g] if g in ADLAR else (ul[g].get("gorunenAd") or ul[g]["ad"], ul[g]["ad"])
        k = {"ad": ad, "kisa": kisa, "renk": renk, "desen": desen[g]}
        # Sancak işareti yalnız çizimi varsa (varlik/simge); yoksa başkent bayrağı düz renktir (PR #367'ye kadar).
        sancak = SANCAK.get(g, g)
        if os.path.exists(os.path.join(KOK, "varlik", "simge", f"sancak.{sancak}.svg")):
            k["sancak"] = sancak
        if g in MADALYON:
            k["madalyon"] = f"varlik/harita/madalyon/{MADALYON[g]}.webp"
        if g in BASKENT:
            bad, lon, lat, not_ = BASKENT[g]
            if lon is None:
                nokta = ul["bizans"]["sehir"]["nokta"] if g == "bizans" else next(y["nokta"] for y in H["yerler"] if y["ad"] == bad)
            else:
                nokta = [round(v, 1) for v in izdus(lon, lat)]
            if not CERCEVE.buffer(-10).contains(Point(nokta)):
                raise SystemExit(f"başkent çerçevenin dışında: {g} {bad}")
            k["baskent"] = {"ad": bad, "nokta": nokta, **({"not": not_} if not_ else {}), **({"yeni": True} if lon is not None else {})}
            if g == "karaman":
                k["baskent"]["resim"] = "sehir-sur"
        out[g] = k
    for p, d in SEHZADE_DESEN.items():
        out[p] = {"desen": d, "sancak": p, "madalyon": "varlik/harita/madalyon/tahtta-1.webp"}
    return out, sorted(list(k) for k in kenar)


def il_momentleri():
    """Her ilin alan momentleri [A, ∫x, ∫y, ∫x², ∫y², ∫xy] (birim): oyun sırasında aynı sahibin illeri toplanıp güç adının
    yeri (ağırlık merkezi) ve doğrultusu (asal eksen) bulunur."""
    out = {}
    for k, v in H["iller"].items():
        g = shapely.geometry.polygon.orient(yol_poligon(v["yol"]).buffer(0)) if yol_poligon(v["yol"]).geom_type == "Polygon" else yol_poligon(v["yol"]).buffer(0)
        parcalar = list(g.geoms) if hasattr(g, "geoms") else [g]
        m = np.zeros(6)
        for pg in parcalar:
            pg = shapely.geometry.polygon.orient(pg)
            for i, halka in enumerate([pg.exterior, *pg.interiors]):
                c = np.asarray(halka.coords)
                x, y = c[:-1, 0], c[:-1, 1]
                x2, y2 = c[1:, 0], c[1:, 1]
                cr = x * y2 - x2 * y
                m += [cr.sum() / 2, ((x + x2) * cr).sum() / 6, ((y + y2) * cr).sum() / 6, ((x * x + x * x2 + x2 * x2) * cr).sum() / 12,
                      ((y * y + y * y2 + y2 * y2) * cr).sum() / 12, ((x * y2 + 2 * x * y + 2 * x2 * y2 + x2 * y) * cr).sum() / 24]
        out[k] = [round(float(v_), 1) for v_ in m]
    return out


# ---------------------------------------------------------------- çalıştır
GOL, gol_yolu, gol_ic = goller()
nehir_kayit, akarsu_yolu, agizlar = nehirler(GOL)
tepeler = kabartma()
dag_damga = dag_damgalari()
orman_damga = orman_damgalari(dag_damga)
kara_damga = kara_damgalari(dag_damga, orman_damga, GOL, nehir_kayit)
guc_kayit, guc_komsu = gucler()
img, d_kara, kara_r, cer_r = zemin(tepeler, GOL, agizlar)
nokta_yolu, nokta_sayi = noktalar(d_kara, kara_r, cer_r, agizlar)
dalga_yolu, dalga_sayi = dalgalar()
rumba_ana, rumba_yarim, rumba_ceyrek, rumba_merkez = rumbalar()
bogaz_acik = []
for ad, nokta in BOGAZ_ORTA.items():
    # Yalnız dar kısım (iki kıyının arası): açık suda mürekkep kenarı çizilmez. Renk: zeminin boğazdaki ortalaması.
    orta = LineString(hat(*nokta)).intersection(DAR.buffer(1.0))
    orta = max(cizgiler(orta), key=lambda c: c.length)
    ornek = [piksel(q.x, q.y) for q in (orta.interpolate(t, normalized=True) for t in np.linspace(0.1, 0.9, 9))]
    renk = np.mean([img[int(y), int(x)] for x, y in ornek], axis=0)
    bogaz_acik.append({"ad": ad, "genislik": BOGAZ_GENISLIK[ad], "renk": ESKI_BOGAZ.get(ad) or "#" + "".join(f"{int(v * 255 + 0.5):02x}" for v in renk), "yol": cizgi_yolu(orta)})

os.makedirs(f"{KOK}/varlik/harita", exist_ok=True)
if not ZEMIN_KORU:
    resim = Image.fromarray((img * 255 + 0.5).astype(np.uint8), "RGB")
    resim.save(f"{KOK}/varlik/harita/zemin.webp", "WEBP", quality=80, method=6)
    resim.resize((RW // 2, RH // 2), Image.LANCZOS).save(f"{KOK}/varlik/harita/zemin~sm.webp", "WEBP", quality=80, method=6)

ATILAN = {"kiyi", "derinlik", "suCizgileri", "dalgalar", "dagAlani", "daglar", "adaciklar", "akarsular", "goller", "nehirler"}
cikti = {k: v for k, v in H.items() if k not in ATILAN}
cikti["surum"] = 3
cikti["kaynak"] = (
    H["kaynak"] + " Sürüm 3: il, ülke ve sınır geometrisi sürüm 2 ile aynıdır. Kıyı mürekkebi, su çizgileri, dalga, rumba, "
    "sığlık noktaları, dağ, orman ve elle eklenen nehir ve göl yatakları kodla çizilmiş özgün süslemedir; dağ ve orman yerleri ile "
    "Natural Earth'te olmayan yataklar (Yeşilırmak'ın yukarı yatağı, Gediz, Sakarya'nın yukarı yatağı, Porsuk, Tunca, Arda) yaklaşıktır."
)
cikti["sanat"] = {
    "zemin": {"dosya": "varlik/harita/zemin.webp", "kucuk": "varlik/harita/zemin~sm.webp", "x": SX0, "y": SY0, "w": SW, "h": SH, "gecici": KAGIT is None and not ZEMIN_KORU},
    "kiyi": kiyi_seridi(),
    "suCizgileri": su_cizgileri(),
    "dalgalar": dalga_yolu,
    "rumbalar": {"ana": rumba_ana, "yarim": rumba_yarim, "ceyrek": rumba_ceyrek, "merkezler": rumba_merkez},
    "noktalar": nokta_yolu,
    "bogazlar": bogaz_acik,
    "goller": gol_yolu,
    "golIc": gol_ic,
    "nehirler": nehir_kayit,
    "akarsular": akarsu_yolu,
    "damgalar": {"dag": dag_damga, "orman": orman_damga, "kara": kara_damga},
    "sus": SUS,
    "bantlar": renk_bantlari(),
    "bantUzaklik": list(BANT),
    "bolgeYazilari": bolge_yazi_yollari(),
    "susResimleri": {
        "kose": {**sus_kaydi("kose"), "boy": 46},
        "kartus": {**sus_kaydi("kartus", True)},
        "pusula": {**sus_kaydi("pusula", True), "merkez": [0.5, 0.5868], "yaricap": 0.4524},
        "yelkenli": sus_kaydi("yelkenli"),
        "gemi": {ad: sus_kaydi(ad) for ad in ("kadirga", "yelkenli-2")},
        "damga": {ad: sus_kaydi(ad) for ad in sorted({d["r"] for d in dag_damga + orman_damga + kara_damga})},
        "hayvan": sus_kaydi("deniz-yilani"),
        "hayvanlar": {ad: sus_kaydi(ad) for ad in sorted({v["resim"] for v in SUS["hayvanlar"] if v.get("resim")})},
        "serit": {**sus_kaydi("serit", True), "tekrar": "yatay; dikey kenarda saat yönünün tersine 90° döndürülür"},
        "sehir": {ad: {**sus_kaydi(ad), **({"boy": SEHIR_BOY[ad]} if ad in SEHIR_BOY else {})} for ad in sorted({*SEHIR_RESIMLERI.values(), "sehir-sur"})},
    },
    "sehirResimleri": SEHIR_RESIMLERI,
    "limanlar": limanlar(),
    "gucler": guc_kayit,
    "gucKomsu": guc_komsu,
    "ilMoment": il_momentleri(),
}
yol_ = f"{KOK}/veri/harita-v3.json"
json.dump(cikti, open(yol_, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
ham = open(yol_, "rb").read()
print(f"harita-v3.json {len(ham)} bayt, gzip {len(gzip.compress(ham, 9))}")
print({k: len(json.dumps(v, ensure_ascii=False)) for k, v in cikti["sanat"].items()})
print(f"{len(dag_damga)} dağ damgası, {len(orman_damga)} orman damgası, {len(tepeler)} gölge tepesi, {dalga_sayi} dalga, {nokta_sayi} nokta, {len(nehir_kayit)} nehir")
for ad in ("zemin.webp", "zemin~sm.webp"):
    print(ad, os.path.getsize(f"{KOK}/varlik/harita/{ad}"), "bayt")
