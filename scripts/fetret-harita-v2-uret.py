"""FETRET harita sürüm 2 geometri üreticisi (Aşama 2b).

Girdi: public/games/fetret/veri/harita.json (il ve ülke bölüşümü, etiket ve şehir noktaları) ve Natural Earth 10m
(kamu malı). Çıktı: public/games/fetret/veri/harita-v2.json. Oyunun bağlı olduğu her alan (kimlikler, adlar, etiket ve
şehir noktaları, boğaz uçları, deniz yollarının uçları) eski dosyadan AYNEN kopyalanır; yalnız geometri yenilenir.
Komşuluk ve alan eşitliği scripts/fetret-harita-v2.test.mjs ile denetlenir.

Kullanım (Python 3.11+, shapely 2, numpy, scikit-image):
  mkdir ne && for f in ne_10m_land ne_10m_minor_islands ne_10m_lakes ne_10m_rivers_lake_centerlines \
      ne_10m_geography_marine_polys ne_10m_geography_regions_polys; do
    curl -sSfo ne/$f.geojson https://raw.githubusercontent.com/nvkelso/natural-earth-vector/<commit>/geojson/$f.geojson
  done
  python3 -I scripts/fetret-harita-v2-uret.py public/games/fetret/veri/harita.json ne \
      public/games/fetret/veri/harita-v2.json <commit>
Son üretimde <commit> = ca96624a56bd078437bca8184e78163e5039ad19 (kaynak alanına yazılır).
"""
import json, math, re, sys
import numpy as np
import shapely
from shapely.geometry import shape, box, Polygon, MultiPolygon, LineString, Point, MultiLineString
from shapely.ops import polygonize, voronoi_diagram, linemerge

IZGARA = 0.01  # sağlam kesişim için koordinat ızgarası


def poli(g):
    """Yalnız alan parçalarını bırakır (kesişimden çıkan çizgi ve noktalar atılır)."""
    g = shapely.make_valid(g)
    if g.geom_type in ("Polygon", "MultiPolygon"):
        return g
    parca = [p for p in getattr(g, "geoms", []) if p.geom_type in ("Polygon", "MultiPolygon")]
    return shapely.union_all(parca) if parca else Polygon()


def unary_union(liste):
    return poli(shapely.union_all([poli(g) for g in liste], grid_size=IZGARA))


def kes(a, b):
    return poli(shapely.intersection(poli(a), poli(b), grid_size=IZGARA))


def cikar(a, b):
    return poli(shapely.difference(poli(a), poli(b), grid_size=IZGARA))


def birles(a, b):
    return poli(shapely.union(poli(a), poli(b), grid_size=IZGARA))

ESKI = sys.argv[1]; NE = sys.argv[2]; CIKTI = sys.argv[3]
H = json.load(open(ESKI, encoding="utf-8"))
L0, L1 = H["izdusum"]["boylam"]; B0, B1 = H["izdusum"]["enlem"]
GX, GY, GW, GH = H["gorunum"]


def izdus(lon, lat):
    return ((lon - L0) / (L1 - L0) * GW + GX, (B1 - lat) / (B1 - B0) * GH + GY)


def izdus_geo(g):
    return shapely.transform(g, lambda a: np.column_stack([(a[:, 0] - L0) / (L1 - L0) * GW + GX, (B1 - a[:, 1]) / (B1 - B0) * GH + GY]))


def yol_poligon(yol):
    halkalar = []
    for p in re.split(r"(?=M)", yol):
        n = [(float(a), float(b)) for a, b in re.findall(r"(-?[\d.]+)[ ,](-?[\d.]+)", p)]
        if len(n) > 2:
            halkalar.append(Polygon(n).buffer(0))
    return unary_union(halkalar)


CERCEVE = box(GX - 40, GY - 40, GX + GW + 40, GY + GH + 40)
alan_geo = box(L0 - 1, B0 - 1, L1 + 1, B1 + 1)
kara_parca = []
for ad in ("ne_10m_land", "ne_10m_minor_islands"):
    for ft in json.load(open(f"{NE}/{ad}.geojson"))["features"]:
        g = shape(ft["geometry"])
        if not g.intersects(alan_geo):
            continue
        kara_parca.append(izdus_geo(g.intersection(alan_geo)))
KARA = kes(unary_union(kara_parca), CERCEVE)

# Boğazlar: gerçek genişlik (1-3 km) temel ölçekte 1 pikselin altında kalır. Okunurluk için en az genişlikte kanal açılır
# (kartografik genelleştirme). Orta çizgiler enlem-boylamla elle verilmiştir.
BOGAZ_ORTA = {
    "İstanbul Boğazı": [(29.135, 41.235), (29.075, 41.18), (29.06, 41.12), (29.05, 41.075), (29.02, 41.035), (28.985, 41.0)],
    "Çanakkale Boğazı": [(26.69, 40.44), (26.6, 40.36), (26.48, 40.25), (26.405, 40.155), (26.33, 40.1), (26.19, 40.02)],
}
BOGAZ_GENISLIK = {"İstanbul Boğazı": 4.5, "Çanakkale Boğazı": 5.5}
kanallar = []
def uzat(nok, boy=8.0):
    """Kanalın iki ucunu açık suya doğru uzatır; düz uçlu tampon iki kıyıyı uçta birbirine değdirmesin."""
    (x0, y0), (x1, y1) = nok[0], nok[1]
    (xa, ya), (xb, yb) = nok[-2], nok[-1]
    d0 = math.hypot(x0 - x1, y0 - y1); d1 = math.hypot(xb - xa, yb - ya)
    bas = (x0 + (x0 - x1) / d0 * boy, y0 + (y0 - y1) / d0 * boy)
    son = (xb + (xb - xa) / d1 * boy, yb + (yb - ya) / d1 * boy)
    return [bas, *nok, son]

for ad, noktalar in BOGAZ_ORTA.items():
    cizgi = LineString(uzat([izdus(*p) for p in noktalar]))
    kanallar.append(cizgi.buffer(BOGAZ_GENISLIK[ad] / 2, cap_style="flat").buffer(0.8).buffer(-0.8))
KARA = cikar(KARA, unary_union(kanallar))
KARA = shapely.simplify(KARA, 0.2, preserve_topology=True)

bolgeler = {}
for grup in ("iller", "ulkeler"):
    for k, v in H[grup].items():
        bolgeler[k] = yol_poligon(v["yol"])
eski_birlesik = unary_union(list(bolgeler.values()))

# Kara parçaları: anakaralar Voronoi ile en yakın bölgeye; adalar örtüşmeye göre bir bölgeye ya da yansız.
parcalar = list(getattr(KARA, "geoms", [KARA]))
anakara_esik = 30000.0  # px²: yalnız Avrupa ve Asya anakarası (Girit ~3500, Kıbrıs ~4200)
anakara = unary_union([p for p in parcalar if p.area >= anakara_esik])
adalar = [p for p in parcalar if p.area < anakara_esik]

# Voronoi: bölge sınırlarından sık örnek nokta; her hücre örneğin bölgesine aittir.
gorulen = {}
for k, g in bolgeler.items():
    for p in getattr(g, "geoms", [g]):
        halka = shapely.segmentize(p.exterior, 2.0)
        for x, y in list(halka.coords)[:-1]:
            gorulen.setdefault((round(x, 1), round(y, 1)), k)
ornek = list(gorulen.keys()); etiket = list(gorulen.values())
noktalar = shapely.MultiPoint(ornek)
hucreler = voronoi_diagram(noktalar, envelope=CERCEVE.buffer(200), edges=False)
# hücreyi kendi noktasıyla eşle
agac = shapely.STRtree([Point(p) for p in ornek])
hucre_bolge = {}
for h in hucreler.geoms:
    i = agac.query(h, predicate="contains")
    if len(i):
        hucre_bolge.setdefault(etiket[i[0]], []).append(h)
yeni = {}
for k, g in bolgeler.items():
    genis = unary_union([g] + hucre_bolge.get(k, []))
    yeni[k] = genis
# Örtüşmeleri temizle: özgün bölge önceliklidir, Voronoi eklentisi yalnız boşta kalan karayı alır.
bos_kara = cikar(anakara, eski_birlesik)
son = {}
for k, g in bolgeler.items():
    ek = kes(cikar(yeni[k], eski_birlesik), bos_kara)
    son[k] = birles(kes(g, anakara), ek)

# Adalar: bir bölgeyle %35'ten çok örtüşen ada o bölgeye katılır; kalanlar yansız ada.
yansiz = []
for a in adalar:
    en = max(bolgeler.items(), key=lambda kv: kv[1].intersection(a).area)
    if en[1].intersection(a).area >= 0.35 * a.area:
        son[en[0]] = birles(son[en[0]], a)
    else:
        yansiz.append(a)
# Eski adların hangi yansız adaya ait olduğu: en çok örtüşen.
adli_ada = []
for a in H["adalar"]:
    eski = yol_poligon(a["yol"])
    aday = max(yansiz, key=lambda p: p.intersection(eski).area) if yansiz else None
    if aday is not None and aday.intersection(eski).area > 0:
        adli_ada.append((a["ad"], aday))


# Ayrıklık: eski çokgenler birbirine biraz binebilir; sırayla öncekilerin birleşimi çıkarılır.
alinan = Polygon()
for k in list(son):
    son[k] = cikar(son[k], alinan)
    alinan = birles(alinan, son[k])
adli_kume = {id(p) for _, p in adli_ada}
adsiz = [p for p in yansiz if id(p) not in adli_kume]

# --- Tarih denetimi (Fable'ın listesi, docs/fetret/gorsel/HARITA-TARIH.md) ---
# Kaynaklı olan çizilir; belirsiz olan kesin çizgiyle çizilmez: yeni ya da belirsiz sınır parçaları "yaklaşık" işaretlenir
# (oyunda kesik-noktalı çizgi), kaydı olmayanlar "belirsiz" işaretini (?) alır. Kasabalar enlem-boylamla verilir.
YER = {
    "Kastamonu": (33.78, 41.38), "Tosya": (34.04, 41.02), "Çankırı": (33.61, 40.60), "Kalecik": (33.41, 40.10),
    "Sivrihisar": (31.54, 39.45), "Beypazarı": (31.92, 40.17), "Kayseri": (35.49, 38.72), "Tokat": (36.55, 40.31),
    "İzmir": (27.14, 38.42), "İznik": (29.72, 40.43), "Gemlik": (29.15, 40.43), "Anadoluhisarı": (29.07, 41.08),
    "Yenişehir": (29.65, 40.26), "Ulubat": (28.43, 40.17), "Yanbolu": (26.51, 42.48), "Sinop": (35.15, 42.03),
    "Sulina": (29.65, 45.16),
}
yer_n = lambda ad: Point(izdus(*YER[ad]))
# Aktarımlar (OT I s. 316-319, 347-349; güven A): Candar'a Çankırı ve Kalecik, Karaman'a Sivrihisar, Beypazarı ve Kayseri.
# Alanlar harita birimindedir (1 birim ≈ 1,47 km) ve kasabayı payla kapsar; oyunun komşuluk tablosu değişmesin diye
# Beypazarı Karaman'ın ayrık parçasıdır (Eskişehir-Ankara ve Ankara-Bolu sınırları kesilmez), Kayseri'nin kuzeyinde
# Dulkadir'in ince bir şeridi kalır (Karaman Sivas'a değmez). Bu aktarımların bütün yeni kenarları "yaklaşık"tır.
AKTARIM = [
    ("candar", ("ankara", "bozok"), Polygon([(836, 438), (895, 436), (886, 478), (862, 509), (850, 509), (841, 482)]), ("Çankırı", "Kalecik"), ()),
    ("karaman", ("eskisehir", "ankara"), Polygon([(733, 592), (733, 560), (738, 544), (752, 541), (761, 550), (761, 592)]), ("Sivrihisar",), ()),
    ("karaman", ("ankara",), yer_n("Beypazarı").buffer(8, quad_segs=6), ("Beypazarı",), ("bolu", "eskisehir")),
    ("karaman", ("dulkadir",), Polygon([(962, 599), (970, 600.5), (978, 604.5), (981, 622), (966, 628), (960, 612)]), ("Kayseri",), ("sivaskent", "kirsehir")),
]
YAKLASIK_BOLGE = ("selanik", "bizans", "sivas", "sivaskent", "silistre")  # bütün sınırları yaklaşık (Fable 1, 2, 7, 9)

# --- Elle çizilmiş görünüm: iç sınırlara düzgün, küçük bir kıvrım (kıyılar gerçek kalır) ---
rng = np.random.default_rng(1402)
DALGA = [(rng.uniform(0, 2 * np.pi), rng.uniform(0, 2 * np.pi), 2 * np.pi / L, rng.uniform(0, np.pi)) for L in (47, 29, 17)]
GENLIK = 1.7
kiyi_cizgi = KARA.boundary


def kivir(xy):
    x, y = xy[:, 0], xy[:, 1]
    dx = np.zeros_like(x); dy = np.zeros_like(y)
    for (fx, fy, w, aci), a in zip(DALGA, (1.0, 0.55, 0.3)):
        u = x * np.cos(aci) + y * np.sin(aci); v = -x * np.sin(aci) + y * np.cos(aci)
        dx += a * np.sin(w * v + fx); dy += a * np.sin(w * u + fy)
    uzak = shapely.distance(shapely.points(xy), kiyi_cizgi)
    t = np.clip(uzak / 5.0, 0, 1)
    return np.column_stack([x + GENLIK * dx * t, y + GENLIK * dy * t])


parcalar_hepsi = [(k, g) for k, g in son.items()] + [(f"ada:{ad}", g) for ad, g in adli_ada] + [(f"adacik:{i}", g) for i, g in enumerate(adsiz)]
cizgiler = shapely.union_all([g.boundary for _, g in parcalar_hepsi])
kivrik = []
for c in getattr(cizgiler, "geoms", [cizgiler]):
    c = shapely.segmentize(c, 2.5)
    kivrik.append(shapely.transform(c, kivir))
yuzler = list(polygonize(kivrik))
agac2 = shapely.STRtree([g for _, g in parcalar_hepsi])
kume = {}
for y in yuzler:
    adaylar = agac2.query(y)
    if not len(adaylar):
        continue
    en = max(adaylar, key=lambda i: shapely.intersection(parcalar_hepsi[i][1], y, grid_size=IZGARA).area)
    if shapely.intersection(parcalar_hepsi[en][1], y, grid_size=IZGARA).area < 0.3 * y.area:
        continue  # kara dışı (ör. kapalı göl gibi) yüz
    kume.setdefault(parcalar_hepsi[en][0], []).append(y)
nihai = {k: shapely.union_all(v, grid_size=IZGARA) for k, v in kume.items()}

# Aktarımlar kıvrımdan sonra yapılır; alanın kenarı da aynı kıvrımla çizilir (yeni sınırlar ötekilerle aynı görünür).
# Alan, alıcının değmemesi gereken bölgelerden 3 birim uzak tutulur (oyunun komşuluk tablosu değişmez).
AKTARIM = [
    (a_, v_, cikar(Polygon(kivir(np.array(shapely.segmentize(alan.exterior, 2.5).coords))), unary_union([nihai[d].buffer(3) for d in dm]) if dm else Polygon()), k_)
    for a_, v_, alan, k_, dm in AKTARIM
]
for alan_, verenler, alan, _ in AKTARIM:
    for v_ in verenler:
        parca_ = kes(nihai[v_], alan)
        nihai[v_] = cikar(nihai[v_], alan)
        nihai[alan_] = birles(nihai[alan_], parca_)

# Kırıntı temizliği: eski, elle çizilmiş çokgenler karşı kıyıya taşabilir (ör. Gelibolu'nun Lapseki kıyısına düşen
# parçası). Başka bir bölgeye değen, KIRINTI px²'den küçük her parça en uzun ortak sınırı olduğu bölgeye geçer;
# kimseye değmeyen küçük parçalar (kıyı adacıkları) yerinde kalır.
KIRINTI = 5.0
for k in list(nihai):
    if k.startswith(("ada:", "adacik:")):
        continue
    parcalar_k = [p for p in getattr(nihai[k], "geoms", [nihai[k]]) if p.geom_type == "Polygon" and not p.is_empty]
    if len(parcalar_k) < 2:
        continue
    kalan = []
    for p in parcalar_k:
        if p.area >= KIRINTI:
            kalan.append(p)
            continue
        degenler = [(j, shapely.intersection(p.boundary, nihai[j].boundary, grid_size=IZGARA).length) for j in nihai if j != k and not j.startswith(("ada:", "adacik:"))]
        j, boy = max(degenler, key=lambda x: x[1])
        if boy > 0:
            nihai[j] = shapely.union_all([nihai[j], p], grid_size=IZGARA)
            print(f"kırıntı: {k} -> {j} ({p.area:.2f} px², ortak sınır {boy:.2f})")
        else:
            kalan.append(p)
    nihai[k] = shapely.union_all(kalan, grid_size=IZGARA)


# Aktarılan kasabalar el çizimi kıvrımdan sonra da kendi bölgelerinde; Karaman Sivas'a değmiyor.
for alan_, _, _, kasabalar in AKTARIM:
    for ad in kasabalar:
        if not nihai[alan_].buffer(-1.0).contains(yer_n(ad)):
            raise SystemExit(f"{ad} {alan_} içinde değil")
for ad, alan_ in (("Kastamonu", "candar"), ("Tosya", "candar"), ("Tokat", "sivas"), ("İzmir", "aydin")):
    if not nihai[alan_].contains(yer_n(ad)):
        raise SystemExit(f"{ad} {alan_} içinde değil")
if shapely.intersection(nihai["karaman"].boundary, nihai["sivaskent"].boundary, grid_size=IZGARA).length > 0:
    raise SystemExit("Karaman Sivas'a değiyor")


def yol(g, ondalik=1):
    """Çokgeni kısa SVG yoluna çevirir (göreli komutlar, 1 ondalık)."""
    parca = []
    for p in getattr(g, "geoms", [g]):
        if p.geom_type != "Polygon" or p.is_empty:
            continue
        for halka in [p.exterior, *p.interiors]:
            n = np.round(np.asarray(halka.coords)[:-1] * 10).astype(int)
            if len(n) < 3:
                continue
            fark = np.diff(n, axis=0)
            parca.append("M" + f"{n[0][0] / 10:g} {n[0][1] / 10:g}" + "l" + " ".join(f"{a / 10:g} {b / 10:g}" for a, b in fark) + "z")
    return "".join(parca)


def cizgi_yolu(g):
    parca = []
    for c in getattr(g, "geoms", [g]):
        if c.geom_type != "LineString" or c.is_empty:
            continue
        n = np.round(np.asarray(c.coords) * 10).astype(int)
        if len(n) < 2:
            continue
        fark = np.diff(n, axis=0)
        parca.append("M" + f"{n[0][0] / 10:g} {n[0][1] / 10:g}" + "l" + " ".join(f"{a / 10:g} {b / 10:g}" for a, b in fark))
    return "".join(parca)


# --- Deniz: üç tonlu derinlik ve kıyıya koşut su çizgileri (bütün denizlerde aynı kural) ---
def tampon(d, sade):
    return shapely.simplify(kes(KARA.buffer(d, quad_segs=4), CERCEVE), sade, preserve_topology=True)


derinlik = {"sig": yol(tampon(6, 0.5)), "orta": yol(tampon(16, 0.8))}
su_cizgileri = [cizgi_yolu(shapely.simplify(kes(KARA.buffer(d, quad_segs=4), CERCEVE).boundary, 0.35)) for d in (2.2, 4.4, 7.0)]

# --- Göller (doğal; 20. yüzyıl baraj gölleri alınmaz) ---
goller = []
for ft in json.load(open(f"{NE}/ne_10m_lakes.geojson"))["features"]:
    if ft["properties"].get("featurecla") == "Reservoir":
        continue
    g = shape(ft["geometry"])
    if g.intersects(alan_geo):
        goller.append(shapely.simplify(izdus_geo(g.intersection(alan_geo)), 0.25))

# --- Nehirler: eski adlı altı nehir adıyla, ötekiler adsız ---
NEHIR_AD = {"Danube": "Tuna", "Bratul Chillia": "Tuna", "Bratul Sulina": "Tuna", "Bratul Sfintu Gheorghe": "Tuna", "Borcea": "Tuna",
            "Evros": "Meriç", "Sakarya": "Sakarya", "Kiz?lirmak": "Kızılırmak", "Firat": "Fırat", "Al Furat": "Fırat"}
ALINMAZ = {"Ferenc Csatorna"}  # 18. yüzyıl kanalı
nehir_parca = {}
for ft in json.load(open(f"{NE}/ne_10m_rivers_lake_centerlines.geojson"))["features"]:
    p = ft["properties"]
    if p.get("name") in ALINMAZ:
        continue
    g = shape(ft["geometry"])
    if not g.intersects(alan_geo):
        continue
    g = shapely.simplify(kes_cizgi := shapely.intersection(izdus_geo(g.intersection(alan_geo)), KARA.buffer(0.5)), 0.3)
    ad = NEHIR_AD.get(p.get("name"), "")
    nehir_parca.setdefault(ad, []).append((g, p.get("scalerank", 9)))
nehirler = []
for ad in ("Tuna", "Meriç", "Vardar", "Sakarya", "Kızılırmak", "Fırat"):
    if ad == "Vardar":  # Natural Earth 10m'de yok: eski haritanın çizgisi kullanılır, kıyıda kesilir
        eski = next(n for n in H["nehirler"] if n["ad"] == "Vardar")["yol"]
        n = [(float(a), float(b)) for a, b in re.findall(r"(-?[\d.]+)[ ,](-?[\d.]+)", eski)]
        g = shapely.intersection(shapely.transform(shapely.segmentize(LineString(n), 2.5), kivir), KARA.buffer(0.5))
        nehirler.append({"ad": ad, "yol": cizgi_yolu(linemerge(g) if g.geom_type == "MultiLineString" else g), "boy": 1})
        continue
    g = shapely.union_all([x for x, _ in nehir_parca.get(ad, [])])
    g = linemerge(g) if g.geom_type == "MultiLineString" else g
    nehirler.append({"ad": ad, "yol": cizgi_yolu(g), "boy": 1})
adsiz_nehir = shapely.union_all([x for x, r in nehir_parca.get("", []) if r <= 9])
adsiz_nehir = linemerge(adsiz_nehir) if adsiz_nehir.geom_type == "MultiLineString" else adsiz_nehir

# --- Dağlar: Natural Earth sıradağ alanlarında hizalı (şaşırtmalı) ızgarada simge noktaları ---
dag_alani = []
for ft in json.load(open(f"{NE}/ne_10m_geography_regions_polys.geojson"))["features"]:
    if ft["properties"].get("FEATURECLA") != "Range/mtn":
        continue
    g = shape(ft["geometry"])
    if g.intersects(alan_geo):
        dag_alani.append(kes(izdus_geo(g.intersection(alan_geo)), KARA.buffer(-6)))
DAG = unary_union(dag_alani)
daglar = []
ADIM_X, ADIM_Y = 26, 17
for j, yy in enumerate(np.arange(GY + 8, GY + GH, ADIM_Y)):
    for xx in np.arange(GX + 8 + (ADIM_X / 2 if j % 2 else 0), GX + GW, ADIM_X):
        if DAG.contains(Point(xx, yy)):
            daglar.append([round(float(xx), 1), round(float(yy), 1)])

# --- Sınır parçaları: iki bölgenin ortak kenarı (sahiplik değişince çizgi türü oyunda seçilir) ---
bolge_adlari = list(H["iller"]) + list(H["ulkeler"])
agac3 = shapely.STRtree([nihai[k] for k in bolge_adlari])
# "Yaklaşık" parçalar: YAKLASIK_BOLGE'nin bütün sınırları ve aktarımların yeni kenarları (kıvrım payıyla).
yaklasik_alan = shapely.union_all(
    [nihai[k].boundary.buffer(1.0) for k in YAKLASIK_BOLGE] + [alan.boundary.buffer(1.5) for _, _, alan, _ in AKTARIM]
)


# Bölünmüş iller (harita genişletmesi): aynı eski ilden kesilen iki ilin ortak sınırı bütünüyle yaklaşıktır
# (1402'nin kaza sınırları kaynaklarda çizili değildir). `ana`: ilin kesildiği eski il (harita.json).
ANA = {k: v.get("ana", k) for k, v in H["iller"].items()}


def sinir_ekle(a, b, ortak):
    """Ortak sınırı yaklaşık ve kesin parçalara böler; 2 birimden kısa parça ötekine katılır."""
    yp = shapely.intersection(ortak, yaklasik_alan)
    kp = shapely.difference(ortak, yaklasik_alan)
    parcalar_ = [(yp, True), (kp, False)]
    if a in ANA and b in ANA and ANA[a] == ANA[b]:
        parcalar_ = [(ortak, True)]
    elif min(yp.length, kp.length) < 2.0:
        parcalar_ = [(ortak, yp.length >= kp.length)]
    for g, yaklasik in parcalar_:
        if g.geom_type == "MultiLineString":
            g = linemerge(g)
        if g.geom_type == "GeometryCollection":
            g = shapely.union_all([x for x in g.geoms if x.geom_type in ("LineString", "MultiLineString")])
        kayit = {"a": a, "b": b, "boy": round(g.length, 1), "yol": cizgi_yolu(g)}
        if yaklasik:
            kayit["yaklasik"] = True
        sinirlar.append(kayit)


sinirlar = []
for i, a in enumerate(bolge_adlari):
    for j in agac3.query(nihai[a]):
        if j <= i:
            continue
        b = bolge_adlari[j]
        ortak = shapely.intersection(nihai[a].boundary, nihai[b].boundary, grid_size=IZGARA)
        cizgiler_ = [g for g in getattr(ortak, "geoms", [ortak]) if g.geom_type in ("LineString", "MultiLineString") and not g.is_empty]
        if not cizgiler_:
            continue
        birlesik = shapely.union_all(cizgiler_)
        if birlesik.is_empty:
            continue
        ortak = linemerge(birlesik) if birlesik.geom_type == "MultiLineString" else birlesik
        if ortak.length < 2.0:
            continue
        sinir_ekle(a, b, ortak)

# --- Dalgalar: açık denizde hizalı, şaşırtmalı ızgara (rastgele dağılım yok) ---
acik_deniz = cikar(CERCEVE.buffer(-14), KARA.buffer(26))
dalgalar = []
for j, yy in enumerate(np.arange(GY + 30, GY + GH - 20, 34)):
    for xx in np.arange(GX + 30 + (27 if j % 2 else 0), GX + GW - 20, 54):
        if acik_deniz.contains(Point(xx, yy).buffer(9)):
            dalgalar.append([round(float(xx), 1), round(float(yy), 1)])

# --- Deniz adları için eğri yollar (kartografik: italik, harf aralıklı, denizin uzun ekseni boyunca) ---
DENIZ_YOLU = {
    "Karadeniz": "M640 266Q771 238 902 266",
    "Ege Denizi": "M322 552Q372 588 426 646",
    "Akdeniz": "M470 872Q600 852 730 872",
    "Marmara": "M526 466Q563 455 602 463",
    "Adriyatik": "M16 386Q56 424 104 474",
}
denizler_v2 = []
for d_ in H["denizler"]:
    denizler_v2.append({**json.loads(json.dumps(d_)), "yol": DENIZ_YOLU[d_["ad"]]})

# --- Boğazlar: geçiş çizgisi yeni kanalın ortasına, ad etiketi kanala koşut ---
bogaz_v2, bogaz_etiket = [], []
for b_ in H["bogazlar"]:
    orta = LineString([izdus(*p_) for p_ in BOGAZ_ORTA[b_["ad"]]])
    m = orta.interpolate(0.5, normalized=True)
    a_ = orta.interpolate(0.45, normalized=True); c_ = orta.interpolate(0.55, normalized=True)
    dx, dy = c_.x - a_.x, c_.y - a_.y; n_ = math.hypot(dx, dy); nx, ny = -dy / n_, dx / n_
    w = BOGAZ_GENISLIK[b_["ad"]] / 2 + 2.5
    bogaz_v2.append({**json.loads(json.dumps(b_)), "cizgi": [[round(m.x - nx * w, 1), round(m.y - ny * w, 1)], [round(m.x + nx * w, 1), round(m.y + ny * w, 1)]]})
    kay = orta.offset_curve(-(BOGAZ_GENISLIK[b_["ad"]] / 2 + 7))
    if kay.length:
        bogaz_etiket.append({"ad": b_["ad"], "yol": cizgi_yolu(shapely.simplify(kay, 0.5))})

# --- Deniz yolları: geometri yeni kıyıya uydurulur (uçlar ve kimlikler aynı kalır) ---
from shapely.ops import nearest_points
KARA_V2 = shapely.union_all([nihai[k] for k in bolge_adlari], grid_size=IZGARA)
DENIZ_V2 = cikar(CERCEVE.buffer(40), KARA_V2.buffer(1.5))
def denize(p_):
    P = Point(p_)
    if DENIZ_V2.contains(P):
        return [round(P.x, 1), round(P.y, 1)]
    q_ = nearest_points(DENIZ_V2.buffer(-0.3), P)[0]
    return [round(q_.x, 1), round(q_.y, 1)]

def gecit(bogaz_ad, bati, dogu):
    """Boğazı dik kesen kısa geçiş çizgisi: batı ucu `bati`, doğu ucu `dogu` bölgesine değer."""
    orta = LineString(uzat([izdus(*p_) for p_ in BOGAZ_ORTA[bogaz_ad]]))
    w = BOGAZ_GENISLIK[bogaz_ad] / 2 + 2.5
    for t in np.linspace(1.0, 0.0, 201):
        a_ = orta.interpolate(max(0, t - 0.01), normalized=True); c_ = orta.interpolate(min(1, t + 0.01), normalized=True)
        m = orta.interpolate(t, normalized=True)
        dx, dy = c_.x - a_.x, c_.y - a_.y; n_ = math.hypot(dx, dy); nx, ny = -dy / n_, dx / n_
        u1 = Point(m.x - nx * w, m.y - ny * w); u2 = Point(m.x + nx * w, m.y + ny * w)
        if u1.x > u2.x:
            u1, u2 = u2, u1
        if nihai[bati].distance(u1) < 0.6 and nihai[dogu].distance(u2) < 0.6:
            return [[round(u1.x, 1), round(u1.y, 1)], [round(u2.x, 1), round(u2.y, 1)]]
    raise SystemExit(f"{bogaz_ad}: {bati}-{dogu} geçidi bulunamadı")

deniz_yollari = []
for y_ in H["denizYollari"]:
    yeni = json.loads(json.dumps(y_))
    if len(y_["cizgi"]) == 2 and "bizans" in y_["uclar"] and "kocaeli" in y_["uclar"]:
        yeni["cizgi"] = gecit("İstanbul Boğazı", "bizans", "kocaeli")
    else:
        noktalar = [denize(p_) for p_ in y_["cizgi"]]
        # Karayı kesen parça, denizde ızgara üstünde en kısa yolla (0,5 birim hücre) yeniden çizilir; sonra sadeleştirilir.
        from skimage.graph import route_through_array
        rota = [noktalar[0]]
        for a_, b_ in zip(noktalar, noktalar[1:]):
            parca_ = LineString([a_, b_])
            if parca_.intersection(KARA_V2).length <= 0.05:
                rota.append(b_)
                continue
            x0_, y0_, x1_, y1_ = parca_.buffer(30).bounds
            h_ = 0.5
            xs_ = np.arange(x0_, x1_, h_); ys_ = np.arange(y0_, y1_, h_)
            XX, YY = np.meshgrid(xs_, ys_)
            deniz_mi = shapely.contains_xy(DENIZ_V2, XX, YY)
            maliyet = np.where(deniz_mi, 1.0, 1e6)
            ij = lambda q: (int(round((q[1] - y0_) / h_)), int(round((q[0] - x0_) / h_)))
            yol_, _ = route_through_array(maliyet, ij(a_), ij(b_), fully_connected=True, geometric=True)
            ara = LineString([(xs_[j], ys_[i]) for i, j in yol_])
            for tol in (1.5, 1.0, 0.6, 0.3, 0.0):
                sade = shapely.simplify(ara, tol) if tol else ara
                if sade.intersection(KARA_V2).length <= 0.05:
                    break
            rota += [[round(x_, 1), round(y__, 1)] for x_, y__ in list(sade.coords)[1:-1]] + [b_]
        yeni["cizgi"] = rota
        kalan = LineString(yeni["cizgi"]).intersection(KARA_V2).length
        if kalan > 0.5:
            raise SystemExit(f"{y_['ad']}: {kalan:.1f} birim karadan geçiyor")
    deniz_yollari.append(yeni)

# --- Şehir noktaları ve etiketler yeni çokgenin içinde mi? (kıyı yer değiştirdiyse en yakın iç noktaya çekilir) ---
duzeltilen = []
def ice_al(k, nokta):
    p_ = Point(nokta)
    if nihai[k].buffer(-1.5).contains(p_):
        return nokta
    from shapely.ops import nearest_points
    q_ = nearest_points(nihai[k].buffer(-3), p_)[0]
    duzeltilen.append((k, nokta, [round(q_.x, 1), round(q_.y, 1)]))
    return [round(q_.x, 1), round(q_.y, 1)]

kopya = lambda o: json.loads(json.dumps(o))
cikti = {
    "surum": 2,
    "kaynak": "Kıyı, ada, göl, nehir ve sıradağ alanları: Natural Earth 10m (kamu malı), nvkelso/natural-earth-vector@" + sys.argv[4] + ". "
              "İl ve ülke bölüşümü veri/harita.json'dan; iç sınırlar elle çizim görünümü için hafifçe kıvrılmıştır. Boğazlar okunurluk için genişletilmiştir.",
    "gorunum": H["gorunum"], "izdusum": H["izdusum"],
    "iller": {k: {**kopya(v), "yol": yol(nihai[k]), "sehir": {**kopya(v["sehir"]), "nokta": ice_al(k, v["sehir"]["nokta"])}} for k, v in H["iller"].items()},
    "ulkeler": {k: {**kopya(v), "yol": yol(nihai[k])} for k, v in H["ulkeler"].items()},
    # Ada kaydının eski alanları (ör. sahip) aynen kalır; yalnız yol yenilenir, etiket yoksa eklenir.
    "adalar": [{**kopya(next(a for a in H["adalar"] if a["ad"] == ad)), "yol": yol(nihai[f"ada:{ad}"]), "etiket": next((a.get("etiket") for a in H["adalar"] if a["ad"] == ad), None) or [round(g.representative_point().x, 1), round(g.representative_point().y, 1)]} for ad, g in adli_ada],
    "adaciklar": yol(shapely.union_all([nihai[k] for k in nihai if k.startswith("adacik:")])),
    "denizler": denizler_v2,
    "nehirler": nehirler,
    "akarsular": cizgi_yolu(adsiz_nehir),
    "goller": yol(shapely.union_all(goller)),
    "bogazlar": bogaz_v2,
    "bogazEtiketleri": bogaz_etiket,
    "sinirlar": sinirlar,
    "dalgalar": dalgalar,
    "denizYollari": deniz_yollari,
    "gecilmez": kopya(H["gecilmez"]),
    "kiyi": yol(KARA),
    "derinlik": derinlik,
    "suCizgileri": su_cizgileri,
    "dagAlani": yol(DAG),
    "daglar": daglar,
}
# --- Tarih denetiminin görünüm alanları (yalnız yeni anahtarlar; eski haritanın alanları aynen kalır) ---
nokta_ = lambda ad: [round(v, 1) for v in izdus(*YER[ad])]
# Fable 7: eski "Tokat ve Sivas" ili ikiye bölündü; `sivas` kimliği Tokat yöresidir (şehri Tokat), Sivas ayrı ildir.
cikti["iller"]["sivas"]["belirsiz"] = True
cikti["iller"]["sivaskent"]["belirsiz"] = True
cikti["iller"]["silistre"]["belirsiz"] = True  # Fable 9
cikti["ulkeler"]["atina"]["gorunenAd"] = "Atina"  # Fable 11
cikti["ulkeler"]["hamid_teke"]["gorunenAd"] = "Hamid"  # Fable 3, 5
cikti["ulkeler"]["hamid_teke"]["etiketler"] = [{"ad": "Hamid", "nokta": [697, 684]}, {"ad": "Teke", "nokta": [703, 731], "belirsiz": True}]
for e_ in cikti["ulkeler"]["hamid_teke"]["etiketler"]:
    if not nihai["hamid_teke"].buffer(-3).contains(Point(e_["nokta"])):
        raise SystemExit(f"{e_['ad']} etiketi Hamid-Teke dışında")
ADA_SAHIBI = {"Limni": "bizans", "Rodos": "rodos"}  # Fable 10 (Sakız Ceneviz, Ağrıboz Venedik eski veride)
for a_ in cikti["adalar"]:
    if a_["ad"] in ADA_SAHIBI and "sahip" not in a_:
        a_["sahip"] = ADA_SAHIBI[a_["ad"]]
    if a_["ad"] in ("Midilli", "İmroz", "Girit", "Kıbrıs"):
        a_["belirsiz"] = True
next(y_ for y_ in cikti["denizYollari"] if y_["ad"] == "Boğaz geçidi")["not"] = "1410 ve 1412-13 geçişleri Bizans gemileriyle"
# Yer adları (Fable 13; "İstanbul" eski veride). Kosmidion İstanbul'a, İnceğiz Bizans etiketine bu ölçekte biner; Çamurlu'nun
# yeri depodaki kaynaklarda yok: alınmadı. lod: 1 orta, 2 yakın ayrıntı düzeyinde görünür.
cikti["yerler"] = [
    {"ad": "Yenişehir", "nokta": nokta_("Yenişehir"), "lod": 2},
    {"ad": "Ulubat", "nokta": nokta_("Ulubat"), "lod": 2},
    {"ad": "İzmir", "nokta": nokta_("İzmir"), "lod": 1, "not": "Aşağı kale Aralık 1402'ye kadar Rodos şövalyelerinde; 1404'ten sonra Cüneyd'in"},
    *({"ad": ad, "nokta": nokta_(ad), "lod": 2} for ad in ("Çankırı", "Kalecik", "Sivrihisar", "Beypazarı", "Kayseri")),
]
for y_ in cikti["yerler"]:
    if not any(nihai[k].contains(Point(y_["nokta"])) for k in nihai):
        raise SystemExit(f"{y_['ad']} karada değil")
# Tarihî geçişler (Fable 12): güzergâh yaklaşıktır, yalnız uçlar ve ara duraklar kaynaktadır.
sinop, sulina = izdus(*YER["Sinop"]), izdus(*YER["Sulina"])
yon = math.hypot(sinop[0] - sulina[0], sinop[1] - sulina[1])
deniz_ucu = [round(sulina[0] + (sinop[0] - sulina[0]) / yon * 10, 1), round(sulina[1] + (sinop[1] - sulina[1]) / yon * 10, 1)]
cikti["tarihiYollar"] = [
    {"ad": "1402: Süleyman, İznik–Gemlik–Anadoluhisarı", "yil": "1402", "cizgi": [nokta_("İznik"), nokta_("Gemlik"), nokta_("Anadoluhisarı")]},
    {"ad": "1409: Musa, Sinop'tan Eflak'a deniz yoluyla", "yil": "1409", "cizgi": [nokta_("Sinop"), deniz_ucu], "ok": True},
]
if KARA.contains(Point(deniz_ucu)) or LineString(cikti["tarihiYollar"][1]["cizgi"]).buffer(0.1).intersection(KARA).area > 40:
    raise SystemExit("Musa'nın deniz yolu karadan geçiyor")
cikti["tarihNotlari"] = json.load(open(ESKI.rsplit("/", 1)[0] + "/harita-v2-tarih.json", encoding="utf-8"))

json.dump(cikti, open(CIKTI, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
import os, gzip
ham = open(CIKTI, "rb").read()
print("düzeltilen şehir noktası:", duzeltilen)
print(len(sinirlar), "sınır parçası;", len(dalgalar), "dalga")
print(len(nihai), "parça;", len(daglar), "dağ;", len(ham), "bayt;", len(gzip.compress(ham, 9)), "bayt gzip")
for k in ("kiyi", "adaciklar", "akarsular", "goller", "dagAlani"): print(" ", k, len(cikti[k]))
print("  derinlik", {k: len(v) for k, v in derinlik.items()}, "su", [len(x) for x in su_cizgileri])
