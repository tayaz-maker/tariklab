"""Bakes the sheet of Türkiye for the atlas of Çete Savaşları (src/game/ulke-veri.ts).

  python3 scripts/cete/ulke-bake.py <folder with the Natural Earth files>

Input: Natural Earth 1:10m, public domain (naturalearthdata.com): ne_10m_admin_1_states_provinces.geojson,
ne_10m_lakes.geojson, ne_10m_roads.geojson. The places of the district centres come from GeoNames, CC BY 4.0
(python package geonamescache). Nothing is fetched while the site is built.

The sheet speaks the same language as the sheet of İstanbul (scripts/cete/sehir-bake.py): a province where the game
is played is cut into the areas of its quarters, each area into the province's real districts. Which district
counts for which quarter is the game's own invention, and so are the borders between them.
"""
import itertools, json, math, os, random, sys, unicodedata

import geonamescache
from shapely.geometry import LineString, MultiPoint, Point, Polygon, box, shape
from shapely import coverage_simplify, ops
from shapely.ops import linemerge, nearest_points, polygonize, polylabel, unary_union, voronoi_diagram

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "src/game/ulke-veri.ts")
SHEET = box(-60, 0, 940, 800)

# The cities of the game: province, quarters in order, and the real districts of the province. Where the quarters
# are named with districts of their own, those are theirs; the rest is dealt out around the city.
SEHIRLER = {
    "istanbul": ("İstanbul", (28.95, 41.02), ["eyup", "tarlabasi", "kadikoy", "sultangazi"], None),
    "ankara": ("Ankara", (32.86, 39.94), ["cincin", "siteler", "mamak"], "Altındağ Mamak Elmadağ Kalecik Çubuk Akyurt Çankaya Gölbaşı Bala Haymana Polatlı Şereflikoçhisar Yenimahalle Kahramankazan Kızılcahamam Beypazarı Nallıhan Ayaş Çamlıdere Güdül"),
    "izmir": ("İzmir", (27.14, 38.42), ["tepecik", "kadifekale", "karabaglar"], "Konak Bornova Kemalpaşa Karabağlar Buca Menderes Torbalı Bayındır Ödemiş Tire Kiraz Selçuk Bergama Kınık Dikili Aliağa Foça Menemen Urla Çeşme Karaburun Seferihisar Karşıyaka"),
    "adana": ("Adana", (35.32, 37.0), ["daglioglu", "sakirpasa", "gulbahcesi"], "Seyhan Yüreğir Ceyhan Yumurtalık Karataş Karaisalı Pozantı Aladağ Kozan İmamoğlu Feke Saimbeyli Tufanbeyli"),
    "bursa": ("Bursa", (29.06, 40.19), ["arabayatagi", "duacinari"], "Osmangazi Yıldırım Nilüfer Gemlik Mudanya İnegöl Orhangazi İznik Yenişehir Karacabey Mustafakemalpaşa Orhaneli Keles Büyükorhan Harmancık"),
    "kocaeli": ("Kocaeli", (29.75, 40.77), ["gebze", "derince"], "İzmit Gebze Dilovası Körfez Derince Gölcük Karamürsel Kandıra Kartepe"),
    "antalya": ("Antalya", (30.71, 36.89), ["zeytinkoy", "kepez"], "Muratpaşa Kepez Serik Manavgat Alanya Gazipaşa Kemer Kumluca Finike Demre Kaş Elmalı Korkuteli Akseki İbradı"),
    "mersin": ("Mersin", (34.64, 36.8), ["demirtas", "sevketsumer"], "Akdeniz Toroslar Mezitli Tarsus Çamlıyayla Erdemli Silifke Mut Gülnar Aydıncık Bozyazı Anamur"),
    "gaziantep": ("Gaziantep", (37.38, 37.07), ["duztepe", "unaldi"], "Şahinbey Şehitkamil Nizip Karkamış Oğuzeli Araban Yavuzeli Nurdağı İslahiye"),
    "samsun": ("Samsun", (36.33, 41.29), ["canik", "bafra"], "İlkadım Canik Atakum Tekkeköy Çarşamba Terme Salıpazarı Ayvacık Asarcık Kavak Havza Ladik Vezirköprü Bafra Alaçam Yakakent"),
    "trabzon": ("Trabzon", (39.72, 41.0), ["comlekci", "moloz"], "Ortahisar Akçaabat Yomra Arsin Araklı Sürmene Of Hayrat Çaykara Köprübaşı Maçka Tonya Vakfıkebir Beşikdüzü Şalpazarı Düzköy"),
    "diyarbakir": ("Diyarbakır", (40.22, 37.92), ["baglar", "benusen"], "Bağlar Yenişehir Sur Bismil Silvan Hazro Kocaköy Lice Kulp Hani Dicle Eğil Ergani Çermik Çüngüş Çınar"),
}
# İstanbul is played on a sheet of its own; here its four quarters stand for the parts of the city around them.
ISTANBUL = {
    "eyup": [("Eyüpsultan", 28.90, 41.17), ("Arnavutköy", 28.74, 41.20)],
    "tarlabasi": [("Beyoğlu", 28.98, 41.05), ("Sarıyer", 29.02, 41.17), ("Fatih", 28.94, 41.01)],
    "kadikoy": [("Kadıköy", 29.05, 40.99), ("Beykoz", 29.17, 41.14), ("Pendik", 29.28, 40.93), ("Şile", 29.60, 41.12)],
    "sultangazi": [("Sultangazi", 28.80, 41.09), ("Büyükçekmece", 28.58, 41.03), ("Çatalca", 28.42, 41.17), ("Silivri", 28.22, 41.10)],
}
# What the list of places does not know by this name (looked up on the map).
ELLE = {"Kepez": (30.72, 36.94), "Muratpaşa": (30.72, 36.88), "Akdeniz": (34.66, 36.81), "Toroslar": (34.60, 36.86), "Mezitli": (34.54, 36.75), "Şahinbey": (37.36, 37.03),
        "Şehitkamil": (37.38, 37.12), "İlkadım": (36.31, 41.27), "Canik": (36.36, 41.24), "Atakum": (36.24, 41.33), "Ortahisar": (39.72, 40.98), "Konak": (27.13, 38.42),
        "Karabağlar": (27.12, 38.37), "Karşıyaka": (27.11, 38.47), "Altındağ": (32.88, 39.97), "Çankaya": (32.84, 39.88), "Yenimahalle": (32.74, 39.99), "Mamak": (32.95, 39.94),
        "Osmangazi": (29.04, 40.19), "Yıldırım": (29.12, 40.19), "Nilüfer": (28.93, 40.22), "Seyhan": (35.29, 37.0), "Yüreğir": (35.38, 36.97), "Sur": (40.27, 37.90), "Yenişehir@Diyarbakır": (40.21, 37.94), "Bağlar": (40.17, 37.90),
        "Kartepe": (30.04, 40.74), "Dilovası": (29.54, 40.79), "Kahramankazan": (32.68, 40.23), "Köprübaşı": (40.12, 40.81), "Düzköy": (39.43, 40.87), "Ayvacık@Samsun": (36.63, 40.99), "Tekkeköy": (36.46, 41.21),
        "Aydıncık@Mersin": (33.32, 36.14), "Hayrat": (40.37, 40.89), "Büyükorhan": (28.89, 39.77), "Harmancık": (29.15, 39.68), "Demre": (29.99, 36.24), "İbradı": (31.60, 37.10)}
# The real district a quarter lies in, where the province has it on the map: that one is counted for it.
KOK = {"cincin": "Altındağ", "mamak": "Mamak", "tepecik": "Konak", "karabaglar": "Karabağlar", "daglioglu": "Seyhan", "arabayatagi": "Yıldırım", "gebze": "Gebze", "derince": "Derince", "zeytinkoy": "Muratpaşa", "kepez": "Kepez",
       "sevketsumer": "Akdeniz", "demirtas": "Toroslar", "duztepe": "Şahinbey", "unaldi": "Şehitkamil", "canik": "Canik", "bafra": "Bafra", "comlekci": "Ortahisar", "baglar": "Bağlar", "benusen": "Yenişehir"}
ISLER = ["j101", "j102", "j103", "j109", "j110", "j106", "j107", "j108", "j111", "j112", "j104", "j105", "j113", "j114"]
MEKAN = ["klinik", "nezaret", "pavyon"]


def xz(lon, lat):
    # a little higher than on the ground: the painter looks at the map from the south and flattens it by a tenth
    return (472 + (lon - 35.2) * 0.7771 * 51, 408 - (lat - 39.0) * 56)


def flat(g):
    return ops.transform(lambda x, y, z=None: tuple(zip(*[xz(a, b) for a, b in zip(x, y)])) if hasattr(x, "__iter__") else xz(x, y), g)


def plain(s):
    s = s.replace("ı", "i").replace("İ", "I")
    return "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c)).lower()


def off(points):
    """What the edge of the data cuts is drawn on beyond the sheet, so that no view ends in a straight shore."""
    x0, y0, x1, y1 = SHEET.bounds
    return [(x - 700 if x < x0 + 0.9 else x + 700 if x > x1 - 0.9 else x, y - 700 if y < y0 + 0.9 else y + 700 if y > y1 - 0.9 else y) for x, y in points]


def encode(points):
    out, px, py = [], 0, 0
    for x, y in points:
        ix, iy = round(x * 10), round(y * 10)
        if out and ix == px and iy == py:
            continue
        out += [ix - px, iy - py] if out else [ix, iy]
        px, py = ix, iy
    return out


def parts(g, kind="Polygon"):
    if g.is_empty:
        return []
    return [q for q in (list(g.geoms) if hasattr(g, "geoms") else [g]) if q.geom_type == kind]


solid = lambda g: unary_union(parts(g))
big = lambda g: max(parts(g), key=lambda p: p.area)
rings = lambda p, lake=3: [encode(p.exterior.coords[:-1])] + [encode(h.coords[:-1]) for h in p.interiors if Polygon(h).area > lake]
load = lambda n: json.load(open(os.path.join(SRC, n + ".geojson")))["features"]

near = box(20, 31, 50, 47)
iller, dis = {}, []
for f in load("ne_10m_admin_1_states_provinces"):
    g = shape(f["geometry"])
    if not g.intersects(near):
        continue
    if f["properties"]["adm0_a3"] == "TUR":
        iller[f["properties"]["name_tr"] or f["properties"]["name"]] = flat(g.buffer(0))
    else:
        dis.append(flat(g.buffer(0).intersection(near)))
iller = {n.replace(" (il)", "").replace(" ili", ""): g for n, g in iller.items()}
lakes = [flat(shape(f["geometry"])) for f in load("ne_10m_lakes") if shape(f["geometry"]).intersects(near)]
lakes = unary_union([p.buffer(0) for l in lakes for p in parts(l) if p.area > 5]).buffer(0.01)
tr = unary_union([g.buffer(0.15) for g in iller.values()]).buffer(-0.15)
other = unary_union([g.buffer(0.15) for g in dis]).buffer(-0.15).difference(tr.buffer(0.12)).intersection(SHEET)
# the coverage stays whole: every province is simplified together with its neighbours
names = sorted(iller)
simple = dict(zip(names, coverage_simplify([iller[n].buffer(0) for n in names], 0.55)))
simple = {n: solid(g.difference(lakes)) for n, g in simple.items()}
tr2 = unary_union([g.buffer(0.05) for g in simple.values()]).buffer(-0.05)
other2 = solid(other.difference(lakes).simplify(1.1).difference(tr2.buffer(0.05)))
land = unary_union([tr2.buffer(0.1), other2.buffer(0.1)]).buffer(-0.1)
kara = [p for p in parts(land.simplify(0.12)) if p.area > 4]

gc = [v for v in geonamescache.GeonamesCache(min_city_population=500).get_cities().values() if v["countrycode"] == "TR"]


def centre(name, il):
    for k in (f"{name}@{il}", name):
        if k in ELLE:
            return Point(xz(*ELLE[k]))
    hood = iller[il].buffer(1.5)
    hits = [v for v in gc if plain(name) in (plain(v["name"]), *map(plain, v["alternatenames"]))]
    hits = [v for v in hits if hood.contains(Point(xz(v["longitude"], v["latitude"])))]
    if not hits:
        return None
    v = max(hits, key=lambda v: v["population"])
    return Point(xz(v["longitude"], v["latitude"]))


def wander(a, b, seed, depth, sway):
    if depth == 0 or math.dist(a, b) < 1.6:
        return [a, b]
    r = random.Random(f"{seed}{a[0]:.2f}{a[1]:.2f}{b[0]:.2f}")
    k = math.dist(a, b) * r.uniform(-sway, sway)
    m = ((a[0] + b[0]) / 2 - (b[1] - a[1]) / math.dist(a, b) * k, (a[1] + b[1]) / 2 + (b[0] - a[0]) / math.dist(a, b) * k)
    return wander(a, m, seed, depth - 1, sway)[:-1] + wander(m, b, seed, depth - 1, sway)


def cut(z, pts, seed):
    """The ground of every name: the nearest one takes it, and the lines between them wander a little."""
    cells = voronoi_diagram(MultiPoint([p for _, p in pts]), envelope=box(*z.bounds).buffer(200))
    ridges = set()
    for c in cells.geoms:
        cs = [(round(x, 3), round(y, 3)) for x, y in c.exterior.coords]
        for a, b in zip(cs, cs[1:]):
            ridges.add((min(a, b), max(a, b)))
    for sway in (0.15, 0.11, 0.07, 0.03, 0.0):
        lanes = [LineString(wander(a, b, seed, 5, sway)) for a, b in sorted(ridges)]
        bits = [c for c in polygonize(unary_union([z.exterior, *lanes])) if c.representative_point().within(z)]
        if all(sum(p.within(c) for _, p in pts) < 2 for c in bits):
            break
    got = {n: [] for n, _ in pts}
    for c in bits:
        inside = [n for n, p in pts if p.within(c)]
        if inside:
            got[inside[0]].append(c)
    for c in bits:
        if not any(p.within(c) for _, p in pts):
            n = max(got, key=lambda m: unary_union(got[m]).intersection(c.buffer(0.05)).area if got[m] else 0)
            got[n].append(c)
    return {n: big(unary_union(g).buffer(0.03, join_style=2)) for n, g in got.items() if g}


def lettering(p):
    c = polylabel(p, 0.5)
    best = (0, 0.0)
    for deg in range(-40, 41, 5):
        a = math.radians(deg)
        l = p.intersection(LineString([(c.x - 400 * math.cos(a), c.y - 400 * math.sin(a)), (c.x + 400 * math.cos(a), c.y + 400 * math.sin(a))]))
        l = max(parts(l, "LineString"), key=lambda q: q.length if q.distance(c) < 0.1 else 0)
        score = l.length * (1 - abs(deg) / 130)
        if score > best[0]:
            best = (score, deg, l.length, l.interpolate(0.5, normalized=True))
    _, deg, length, mid = best
    m = Point((c.x + mid.x) / 2, (c.y + mid.y) / 2)
    if not p.contains(m):
        m = c
    return [round(m.x, 1), round(m.y, 1), deg, round(length, 1), round(p.exterior.distance(m), 1)]


semt, mahalle, yer, sehir = {}, {}, {}, {}
for city, (il, merkez, hoods, liste) in SEHIRLER.items():
    z = Polygon(big(simple[il]).exterior)
    core = z.buffer(-1.1)
    mid = Point(xz(*merkez))
    inside = lambda p: p if p.within(core) else nearest_points(core, p)[0]
    if liste is None:  # İstanbul lies on both sides of the water: both belong together here
        ps = sorted(parts(simple[il]), key=lambda p: -p.area)[:2]
        z = big(unary_union(ps).buffer(1.2).buffer(-1.0))
        z = Polygon(z.exterior)
        core = z.buffer(-0.6)
        pts = [(n, inside(Point(xz(x, y)))) for h in hoods for n, x, y in ISTANBUL[h]]
        owner = {n: h for h in hoods for n, _, _ in ISTANBUL[h]}
        cells = cut(z, pts, city)
    else:
        pts, seen = [], []
        for n in liste.split():
            p = centre(n, il)
            if p is None:
                print("  no place for", il, n)
                continue
            p = inside(p)
            # centres of one big city lie in one street at this distance: they are moved apart
            for _ in range(60):
                close = [q for q in seen if q.distance(p) < 2.6]
                if not close:
                    break
                q = close[0]
                d = max(q.distance(p), 0.05)
                a = math.atan2(p.y - q.y, p.x - q.x) if d > 0.1 else random.Random(n).uniform(0, 6.28)
                p = inside(Point(p.x + math.cos(a) * 0.5 + 0.05, p.y + math.sin(a) * 0.5))
            seen.append(p)
            pts.append((n, p))
        cells = cut(z, pts, city)
        # around the city, in as many equal parts as it has quarters, each of one piece
        total = sum(c.area for c in cells.values())
        ang = {n: math.atan2(c.centroid.y - mid.y, c.centroid.x - mid.x) for n, c in cells.items()}
        best = None
        for turn, dizi in itertools.product(range(0, 360, 5), itertools.permutations(hoods)):
            t = math.radians(turn)
            order = sorted(cells, key=lambda n: (ang[n] - t) % (2 * math.pi))
            own, run = {}, 0
            for n in order:
                own[n] = dizi[min(len(hoods) - 1, int((run + cells[n].area / 2) / total * len(hoods)))]
                run += cells[n].area
            loose = area = 0
            for h in hoods:
                g = [cells[n] for n in cells if own[n] == h]
                u = unary_union([c.buffer(0.03) for c in g]) if g else Polygon()
                if not g:
                    loose += 1000
                    continue
                loose += u.area - big(u).area
                area += abs(u.area / total - 1 / len(hoods))
            score = loose * 10 + area * 100 + 40 * sum(own[KOK[h]] != h for h in hoods if h in KOK)
            if best is None or score < best[0]:
                best = (score, own)
        owner = best[1]
        # a district with the name of a quarter goes to it, as long as both stay in one piece
        for h in hoods:
            if KOK.get(h) in owner and owner[KOK[h]] != h:
                new = {**owner, KOK[h]: h}
                if all(len(parts(unary_union([cells[n].buffer(0.05) for n in cells if new[n] == q]))) == 1 for q in hoods):
                    owner = new
    taken = Polygon()
    for h in hoods:
        g = {n: c for n, c in cells.items() if owner[n] == h}
        ground = big(unary_union([c.buffer(0.04, join_style=2) for c in g.values()]))
        ground = big(Polygon(ground.exterior).intersection(z).difference(taken))
        taken = taken.union(ground.buffer(0.02))
        ground = Polygon(ground.exterior).simplify(0.1)
        lab = polylabel(ground, 0.3)
        first = KOK.get(h) if KOK.get(h) in g else min(g, key=lambda n: g[n].distance(lab) * 100 + g[n].centroid.distance(lab))
        home = polylabel(g[first].intersection(ground) if g[first].intersection(ground).geom_type == "Polygon" else big(g[first].intersection(ground)), 0.3)
        semt[h] = encode(ground.exterior.coords[:-1])
        yer[h] = [round(home.x, 1), round(home.y, 1)]
        row = []
        for n, c in g.items():
            c = big(c.intersection(ground))
            row.append((n, c, polylabel(c, 0.3)))
        row.sort(key=lambda e: (e[0] != first, e[1].centroid.distance(home)))
        whole = sum(c.area for _, c, _ in row)
        mahalle[h] = [[n, round(c.area / whole, 4), [encode(c.simplify(0.1).exterior.coords[:-1])], [round(p.x, 1), round(p.y, 1)]] for n, c, p in row]
    zone = z
    s = lettering(z)
    sehir[city] = [round(v, 1) for v in s[:2]] + [round(v, 1) for v in z.bounds]
    if liste is not None:
        # where the work of a city is done: spread over its ground, always in the same places
        r = random.Random(city)
        room = z.buffer(-max(1.0, min(3.0, math.sqrt(z.area) * 0.05)))
        spots = []
        fixed = [Point(*yer[h]) for h in hoods]
        x0, y0, x1, y1 = room.bounds
        cands = [Point(r.uniform(x0, x1), r.uniform(y0, y1)) for _ in range(2600)]
        cands = [p for p in cands if p.within(room)]
        for _ in ISLER + MEKAN:
            p = max(cands, key=lambda q: min(q.distance(o) for o in spots + fixed))
            spots.append(p)
        r.shuffle(spots)
        for n, p in zip(ISLER + MEKAN, spots):
            yer[f"{city}:{n}"] = [round(p.x, 1), round(p.y, 1)]

# the other provinces: six quiet tones, neighbours never share one
used_il = {v[0] for v in SEHIRLER.values()}
rest = [(n, sorted(parts(g), key=lambda p: -p.area)) for n, g in simple.items() if n not in used_il]
near_ = {n: {m for m, q in rest if m != n and unary_union(ps).distance(unary_union(q)) < 1.2} for n, ps in rest}
tone = {}
for n, _ in sorted(rest, key=lambda e: -len(near_[e[0]])):
    t0 = [tone[m] for m in near_[n] if m in tone]
    tone[n] = min((t for t in range(6) if t not in t0), key=lambda t: list(tone.values()).count(t), default=0)
ilce = [[n, tone[n], [rings(q) for q in ps if q.area > 2], lettering(ps[0])] for n, ps in rest]

roads = []
ls = []
for f in load("ne_10m_roads"):
    p = f["properties"]
    if p.get("scalerank", 99) > 6 or not f["geometry"]:
        continue
    g = shape(f["geometry"])
    if g.intersects(box(25, 35, 46, 43)):
        ls += parts(flat(g), "LineString") + ([q for q in flat(g).geoms] if g.geom_type == "MultiLineString" else [])
merged = linemerge(unary_union(ls)).intersection(tr2.buffer(-0.3))
for l in parts(merged, "LineString"):
    if l.length > 5:
        roads.append(encode(l.simplify(0.5).coords))

dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
body = {
    "kara": [[encode(off(p.exterior.coords[:-1])), *rings(p)[1:]] for p in kara],
    "ilce": ilce,
    "semt": semt,
    "mahalle": mahalle,
    "yol": roads,
    "yer": yer,
    "sehir": sehir,
}
with open(OUT, "w", encoding="utf8") as f:
    f.write("""// Generated by scripts/cete/ulke-bake.py. Do not edit by hand.
// Made with Natural Earth (public domain) and place names from GeoNames (CC BY 4.0, https://www.geonames.org).
// The sheet of Türkiye for the atlas of Çete Savaşları, in the same shape as src/game/sehir-veri.ts: land, provinces,
// main roads, and the twelve provinces of the game cut into the areas of their quarters. Which district counts for
// which quarter is invented. Points are tenths of a sheet unit (about 2 km), delta coded; x runs east, y south.
// prettier-ignore
export const ULKE = {
""")
    for k, v in body.items():
        f.write(f"  {k}: {dump(v)},\n")
    f.write("  orman: [], kopru: [], vapur: [],\n} as const;\n")
# --- the same country for Racon Manager, as plain SVG paths: fewer corners, no roads, no districts
def yol(p, ince=0.8):
    d = ""
    for r in [p.exterior, *[h for h in p.interiors if Polygon(h).area > 6]]:
        pts = [(round(x * 2), round(y * 2)) for x, y in Polygon(r).simplify(ince).exterior.coords[:-1]]
        pts = [q for i, q in enumerate(pts) if q != pts[i - 1]]
        if len(pts) < 3:
            continue
        d += f"M{pts[0][0]} {pts[0][1]}l" + " ".join(f"{b[0] - a[0]} {b[1] - a[1]}" for a, b in zip(pts, pts[1:])).replace(" -", "-") + "z"
    return d


def geri(flat_):
    x, y, out = 0, 0, []
    for i in range(0, len(flat_), 2):
        x += flat_[i]
        y += flat_[i + 1]
        out.append((x / 10, y / 10))
    return Polygon(out)


SADE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public/games/racon/ulke-veri.js")
sade = {
    "kara": "".join(yol(p.intersection(box(60, 180, 890, 640)), 1.2) for p in map(lambda q: q.buffer(0), kara) if p.intersects(box(60, 180, 890, 640)) and p.intersection(box(60, 180, 890, 640)).geom_type == "Polygon" and p.area > 8)
    + "".join(yol(q, 1.2) for p in kara for g in [p.buffer(0).intersection(box(60, 180, 890, 640))] if g.geom_type != "Polygon" for q in parts(g) if q.area > 8),
    "tr": "".join(yol(p, 0.9) for p in parts(tr2) if p.area > 5),
    "il": "".join(yol(ps[0], 0.9) for _, ps in rest),
    "semt": {h: yol(geri(semt[h]), 0.6) for h in semt},
    "yer": {h: [round(v * 2) for v in yer[h]] for h in semt},
    "sehir": {c: [round(v * 2) for v in b] for c, b in sehir.items()},
}
with open(SADE, "w", encoding="utf8") as f:
    f.write("// Generated by scripts/cete/ulke-bake.py. Do not edit by hand.\n// Natural Earth (public domain) and GeoNames (CC BY 4.0). Türkiye as SVG paths; one unit is about a kilometre.\n// prettier-ignore\nexport const ULKE = {\n")
    for k, v in sade.items():
        f.write(f"  {k}: {dump(v)},\n")
    f.write("};\n")
print("racon", os.path.getsize(SADE), "bytes")
print("written", os.path.getsize(OUT), "bytes;", len(kara), "lands", len(ilce), "provinces", len(roads), "roads")
for h in mahalle:
    print(h, len(mahalle[h]), [m[0] for m in mahalle[h]])
