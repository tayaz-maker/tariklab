"""Bakes the atlas of Çete Savaşları (src/game/sehir-veri.ts).

  python3 scripts/cete/sehir-bake.py

Input: public/games/tc-sim-boardworld/masa/geo-istanbul.mjs, the OpenStreetMap extract that TC SIM:
Boardworld already ships (its own bake is scripts/boardworld-masa-geo.py). This script keeps what a
political map of İstanbul needs: shoreline, the districts of the city, main roads, woods, bridges and
ferry lines. The four districts of the game are cut into quarters, so that the map can show how much of
one is whose; the quarters carry real names at their real places, their borders are drawn by this script.
It also drives the real road network once, so a job has a real way from every home district to its address.
Data (c) OpenStreetMap contributors, ODbL 1.0; the output is a derived database under the same licence.

Needs: numpy, shapely (2.x).
"""
import heapq, json, math, os, random

import numpy as np
from shapely.geometry import LineString, MultiPoint, Point, Polygon, box
from shapely.ops import linemerge, nearest_points, polygonize, polylabel, unary_union, voronoi_diagram
from shapely.prepared import prep

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
SRC = os.path.join(ROOT, "public/games/tc-sim-boardworld/masa/geo-istanbul.mjs")
OUT = os.path.join(ROOT, "src/game/sehir-veri.ts")
WINDOW = box(40, 170, 720, 700)  # where the roads are driven
SHEET = box(60, 60, 880, 736)  # what the atlas shows

# Where the game's addresses are, in the units of the map (86.6 m). Written by hand, checked below.
YER = {
    # the four home districts: where the player's men gather
    "eyup": (387.5, 407.5), "tarlabasi": (431.0, 424.0), "kadikoy": (479.5, 486.0), "sultangazi": (338.0, 322.0),
    # jobs
    "j101": (426.6, 440.2), "j102": (391.5, 379.0), "j103": (422.0, 421.5), "j109": (443.0, 394.0), "j110": (423.0, 378.0),
    "j106": (335.0, 457.5), "j107": (292.0, 414.0), "j108": (497.0, 481.0), "j111": (437.0, 405.5), "j112": (478.0, 337.0),
    "j104": (466.0, 371.0), "j105": (143.5, 507.0), "j113": (499.5, 291.0), "j114": (420.0, 457.0),
    # property
    "r106": (431.5, 436.0), "r102": (381.5, 414.0), "r107": (598.0, 440.0), "r103": (403.0, 458.5), "r104": (484.5, 396.0),
    "r201": (474.0, 489.5), "r202": (553.0, 482.0), "r108": (497.0, 284.5), "r203": (492.6, 377.8),
    # places with a name of their own
    "klinik": (396.0, 447.0), "nezaret": (429.0, 387.0), "veliefendi": (341.5, 481.0), "pavyon": (408.5, 459.0),
}
# The quarters of the four districts: names and places of the real ones.
MAHALLE = {
    "eyup": [("Eyüp Merkez", 385.5, 409), ("Alibeyköy", 396, 373), ("Rami", 368, 408.5), ("Silahtarağa", 398.5, 384.5), ("Yeşilpınar", 379, 364), ("Güzeltepe", 387.5, 384), ("Nişanca", 384, 420), ("Karadolap", 381, 374), ("Topçular", 370, 416), ("Çırçır", 389, 361), ("Düğmeciler", 377, 414)],
    "tarlabasi": [("Tarlabaşı", 431, 423), ("Taksim", 437.4, 420.5), ("Galata", 426.4, 436), ("Cihangir", 437, 430), ("Kasımpaşa", 418.5, 428), ("Hasköy", 408, 418), ("Dolapdere", 428, 415), ("Okmeydanı", 419, 405.5), ("Örnektepe", 405.5, 403.5), ("Sütlüce", 399.5, 397.5), ("Piyalepaşa", 420, 416.5)],
    "kadikoy": [("Çarşı", 479, 485), ("Moda", 475, 494), ("Yeldeğirmeni", 473.5, 478), ("Hasanpaşa", 489.5, 478), ("Acıbadem", 494.5, 467), ("Koşuyolu", 487, 463.5), ("Fikirtepe", 499.5, 484), ("Fenerbahçe", 486, 505.5), ("Göztepe", 511, 499), ("Merdivenköy", 514, 486), ("Caddebostan", 512, 512), ("Erenköy", 524.5, 505), ("Suadiye", 530, 521), ("Kozyatağı", 536, 502), ("Bostancı", 547, 526)],
    "sultangazi": [("Merkez", 338, 322), ("Gazi", 358, 337), ("Cebeci", 322, 314), ("Habibler", 303, 324), ("Esentepe", 341, 343), ("Sultançiftliği", 322, 334), ("Zübeyde Hanım", 349, 352), ("Yunus Emre", 354, 322), ("Malkoçoğlu", 309, 306), ("50. Yıl", 327, 346), ("Yayla", 311, 340), ("Uğur Mumcu", 339, 301), ("Eski Habibler", 312, 286)],
}
SEMT = {"eyup": "Eyüpsultan", "tarlabasi": "Beyoğlu", "kadikoy": "Kadıköy", "sultangazi": "Sultangazi"}


def decode(flat):
    x, y = flat[0], flat[1]
    out = [(x / 10, y / 10)]
    for i in range(2, len(flat), 2):
        x += flat[i]
        y += flat[i + 1]
        out.append((x / 10, y / 10))
    return out


def encode(points):
    flat, px, py = [], 0, 0
    for x, y in points:
        ix, iy = round(x * 10), round(y * 10)
        if flat and ix == px and iy == py:
            continue
        flat += [ix - px, iy - py] if flat else [ix, iy]
        px, py = ix, iy
    return flat


def poly(rings):
    r = [decode(q) for q in rings]
    p = Polygon(r[0], [h for h in r[1:] if len(h) > 3])
    return p if p.is_valid else p.buffer(0)


def parts(g, kind):
    if g.is_empty:
        return []
    gs = list(g.geoms) if hasattr(g, "geoms") else [g]
    return [q for q in gs if q.geom_type == kind]


def rings(p):
    return [encode(p.exterior.coords[:-1])] + [encode(h.coords[:-1]) for h in p.interiors if Polygon(h).area > 1.2]


def sheet_rings(p):
    """Rings of a shape of the sheet. What the edge of the data cuts is drawn on, so no view ends in a straight shore."""
    x0, y0, x1, y1 = SHEET.bounds

    def on(q):
        x, y = q
        return (x - 600 if x < x0 + 0.6 else x + 600 if x > x1 - 0.6 else x, y - 600 if y < y0 + 0.6 else y + 600 if y > y1 - 0.6 else y)

    return [encode([on(q) for q in p.exterior.coords[:-1]])] + [encode([on(q) for q in h.coords[:-1]]) for h in p.interiors if Polygon(h).area > 1.2]


text = open(SRC, encoding="utf8").read()
geo = json.loads(text[text.index("export default") + len("export default"):].strip().rstrip(";"))

district = {v["n"]: unary_union([poly(p) for p in v["p"]]) for v in list(geo["tiles"].values()) + geo["context"]}
# Borders between neighbours carry hairline gaps in the source; close them before reading the shore.
land = unary_union([d.buffer(0.35, join_style=2) for d in district.values()]).buffer(-0.35, join_style=2)
for _, r in geo["lakes"]:
    lake = poly(r)
    if lake.area > 6:
        land = land.difference(lake)
land = land.intersection(WINDOW)
# Some neighbours lie a street apart in the source. On the ground nobody sees that; on the map it would be drawn
# as water, with a shore on both sides. What is filled here is narrower than 200 m and not a lake.
lakes = unary_union([poly(r) for _, r in geo["lakes"]])
whole = land.buffer(1.05, join_style=2).buffer(-1.05, join_style=2).difference(lakes.buffer(-0.05))
whole = unary_union([Polygon(p.exterior, [h for h in p.interiors if Polygon(h).buffer(-0.7).area > 5]) for p in parts(whole.intersection(WINDOW), "Polygon")])
shore = [p for p in parts(whole.simplify(0.22), "Polygon") if p.area > 3]

zones = {}
for k, n in SEMT.items():
    z = district[n].intersection(land)
    if k == "eyup":  # the district runs to the Black Sea; the game is played in its old quarters, south of the motorway
        z = z.intersection(Polygon([(0, 1000), (1000, 1000), (1000, 356), (424, 354), (416, 349), (409, 352), (402, 346), (394, 349), (387, 345), (380, 350), (372, 348), (364, 355), (0, 356)]))
    z = max(parts(z.buffer(0.6).buffer(-0.6), "Polygon"), key=lambda p: p.area)
    zones[k] = z.simplify(0.3)

# --- the sheet: every district of the city, with the streets between them closed
sheet_land = unary_union([d.buffer(0.35, join_style=2) for d in district.values()]).buffer(-0.35, join_style=2).intersection(SHEET)
for _, r in geo["lakes"]:
    lake = poly(r)
    if lake.area > 14:
        sheet_land = sheet_land.difference(lake)
sheet_land = sheet_land.buffer(1.05, join_style=2).buffer(-1.05, join_style=2).difference(unary_union([poly(r) for _, r in geo["lakes"] if poly(r).area > 14]).buffer(-0.05))
sheet_land = unary_union([Polygon(p.exterior, [h for h in p.interiors if Polygon(h).buffer(-1.3).area > 4]) for p in parts(sheet_land.intersection(SHEET), "Polygon")])
# no lake touches the edge: drawn on it would run out of the sheet as a canal
sheet_land = unary_union([sheet_land, box(SHEET.bounds[2] - 3, 216, SHEET.bounds[2], 734), box(SHEET.bounds[0], 64, SHEET.bounds[0] + 7, 514), box(SHEET.bounds[0], SHEET.bounds[1], 130, SHEET.bounds[1] + 26)])
coast = [p for p in parts(sheet_land.simplify(0.26), "Polygon") if p.area > 5]


def solid(g):
    return unary_union(parts(g, "Polygon"))


provinces = []
taken = unary_union(list(zones.values()))
for name, d in district.items():
    if name in ("Beyoğlu", "Kadıköy", "Sultangazi"):
        continue
    others = unary_union([o for n, o in district.items() if n != name])
    p = solid(d.union(d.buffer(1.2, join_style=1).difference(others, grid_size=0.01), grid_size=0.01))
    p = solid(solid(p.intersection(sheet_land, grid_size=0.01)).difference(taken, grid_size=0.01))
    taken = solid(taken.union(p, grid_size=0.01))
    ps = [q for q in parts(p.simplify(0.5), "Polygon") if q.area > 6]
    if ps:
        provinces.append((name, ps))

# a rock that belongs to no district would be a black spot
coast = [p for p in coast if p.intersection(taken).area > p.area * 0.4]


def lettering(p):
    """Where the name of a province goes: its middle, the way it lies and how long a line fits there."""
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
    return [round(m.x, 1), round(m.y, 1), deg, round(length, 1), round(p.exterior.distance(m), 1)]


# six quiet tones; neighbours never share one
near = {n: {m for m, q in provinces if m != n and unary_union(ps).distance(unary_union(q)) < 1.5} for n, ps in provinces}
tone = {}
for n, _ in sorted(provinces, key=lambda e: -len(near[e[0]])):
    used = [tone[m] for m in near[n] if m in tone]
    tone[n] = min((t for t in range(6) if t not in used), key=lambda t: list(tone.values()).count(t), default=0)
ilce = []
for n, ps in provinces:
    big = max(ps, key=lambda q: q.area)
    ilce.append([n, tone[n], [sheet_rings(q) for q in ps], lettering(big)])


# --- quarters: the nearest name takes the ground; the lines between them wander like lanes do
def wander(a, b, seed, depth, sway):
    if depth == 0 or math.dist(a, b) < 1.2:
        return [a, b]
    r = random.Random(f"{seed}{a[0]:.2f}{a[1]:.2f}{b[0]:.2f}")
    k = math.dist(a, b) * r.uniform(-sway, sway)
    m = ((a[0] + b[0]) / 2 - (b[1] - a[1]) / math.dist(a, b) * k, (a[1] + b[1]) / 2 + (b[0] - a[0]) / math.dist(a, b) * k)
    return wander(a, m, seed, depth - 1, sway)[:-1] + wander(m, b, seed, depth - 1, sway)


quarters = {}
for k, seeds in MAHALLE.items():
    z = Polygon(zones[k].exterior)
    core = z.buffer(-1.4)
    pts = [(n, Point(x, y) if Point(x, y).within(core) else nearest_points(core, Point(x, y))[0]) for n, x, y in seeds]
    cells = voronoi_diagram(MultiPoint([p for _, p in pts]), envelope=box(*z.bounds).buffer(60))
    ridges = set()
    for c in cells.geoms:
        cs = [(round(x, 3), round(y, 3)) for x, y in c.exterior.coords]
        for a, b in zip(cs, cs[1:]):
            ridges.add((min(a, b), max(a, b)))
    for sway in (0.17, 0.13, 0.09, 0.05, 0.0):  # as crooked as every name can keep a piece of its own
        lanes = [LineString(wander(a, b, k, 4, sway)) for a, b in sorted(ridges)]
        bits = [c for c in polygonize(unary_union([z.exterior, *lanes])) if c.representative_point().within(z)]
        if all(sum(p.within(c) for _, p in pts) < 2 for c in bits):
            break
    got = {n: [] for n, _ in pts}
    for c in bits:
        inside = [n for n, p in pts if p.within(c)]
        if inside:
            got[inside[0]].append(c)
    for c in bits:  # slivers go to the neighbour with the longest common border
        if not any(p.within(c) for _, p in pts):
            n = max(got, key=lambda m: unary_union(got[m]).intersection(c.buffer(0.05)).area if got[m] else 0)
            got[n].append(c)
    home = Point(YER[k])
    row = []
    for n, p in pts:
        g = max(parts(unary_union(got[n]).buffer(0.02), "Polygon"), key=lambda q: q.area)
        row.append((g.distance(home), g.centroid.distance(home), n, p, g))
    row.sort(key=lambda e: (e[0] > 0.1, e[1]))
    total = sum(e[4].area for e in row)
    quarters[k] = [[n, round(g.area / total, 4), [encode(g.simplify(0.12).exterior.coords[:-1])], [round(p.x, 1), round(p.y, 1)]] for _, _, n, p, g in row]

green = unary_union([poly(p[2]) for p in geo["parks"]]).intersection(land)
sheet_green = unary_union([poly(p[2]) for p in geo["parks"]]).intersection(sheet_land)
woods = [p for p in parts(sheet_green.buffer(1.4).buffer(-1.4).simplify(1.3), "Polygon") if p.area > 160]

lines = {0: [], 1: []}
for cls, _, flat in geo["roads"]:
    if cls in lines:  # 2 and 3 are rail
        lines[cls].append(LineString(decode(flat)))
roads = []
for cls, ls in lines.items():
    merged = linemerge(unary_union(ls))
    for l in parts(merged.intersection(WINDOW), "LineString"):
        if l.length > 1.5:
            roads.append((cls, l.simplify(0.25)))

# --- driving: a graph over every road vertex, neighbours closer than SNAP are joined, bridges added
SNAP = 1.7
nodes, index, edges = [], {}, {}


def node(p):
    k = (round(p[0], 1), round(p[1], 1))
    if k not in index:
        index[k] = len(nodes)
        nodes.append(k)
        edges[index[k]] = []
    return index[k]


def join(a, b, cost):
    d = math.dist(nodes[a], nodes[b])
    edges[a].append((b, d * cost))
    edges[b].append((a, d * cost))


for cls, ls in lines.items():
    for l in ls:
        pts = [l.interpolate(t).coords[0] for t in np.arange(0, l.length, 1.5)] + [l.coords[-1]]
        ids = [node(p) for p in pts]
        for a, b in zip(ids, ids[1:]):
            if a != b:
                join(a, b, 1.0 if cls else 1.25)
for kind, x0, y0, x1, y1 in geo["spans"]:
    join(node((x0, y0)), node((x1, y1)), 1.0)
xy = np.array(nodes)
heads = {(round(s[a], 1), round(s[a + 1], 1)) for s in geo["spans"] for a in (1, 3)}
dry = prep(land.buffer(0.8))
for i, p in enumerate(nodes):
    d = np.hypot(xy[:, 0] - p[0], xy[:, 1] - p[1])
    reach = 4.5 if p in heads else SNAP
    for j in np.nonzero((d < reach) & (d > 0))[0]:
        if dry.covers(LineString([p, nodes[j]])):
            join(i, int(j), 1.6)

# main roads end where the map stops calling them main; the streets between are driven, at a walking pace
line_of, tips = {}, []
for cls, ls in lines.items():
    for n, l in enumerate(ls):
        ids = [index[(round(p[0], 1), round(p[1], 1))] for p in (l.coords[0], l.coords[-1])]
        for t in np.arange(0, l.length, 1.5):
            q = l.interpolate(t).coords[0]
            line_of[index[(round(q[0], 1), round(q[1], 1))]] = (cls, n)
        line_of[ids[1]] = (cls, n)
        tips += [(i, (cls, n)) for i in ids]
for i, own in tips:
    p = nodes[i]
    d = np.hypot(xy[:, 0] - p[0], xy[:, 1] - p[1])
    seen = {own}
    for j in np.argsort(d)[1:900]:
        if d[j] > 17 or len(seen) > 3:
            break
        other = line_of.get(int(j))
        if other and other not in seen and dry.covers(LineString([p, nodes[j]])):
            join(i, int(j), 2.0)
            seen.add(other)


def drive(a, b):
    """Shortest way over the roads; the first and last block are walked."""
    def near(p):
        d = np.hypot(xy[:, 0] - p[0], xy[:, 1] - p[1])
        return [(int(j), float(d[j])) for j in np.argsort(d)[:6]]
    goal = dict(near(b))
    best, prev, heap = {}, {}, []
    for j, d in near(a):
        best[j] = d * 2
        heapq.heappush(heap, (d * 2, j))
    end, cost = None, 1e9
    while heap:
        d, u = heapq.heappop(heap)
        if d > best.get(u, 1e9) or d > cost:
            continue
        if u in goal and d + goal[u] * 2 < cost:
            end, cost = u, d + goal[u] * 2
        for v, w in edges[u]:
            if d + w < best.get(v, 1e9):
                best[v] = d + w
                prev[v] = u
                heapq.heappush(heap, (d + w, v))
    assert end is not None, (a, b)
    path = [end]
    while path[-1] in prev:
        path.append(prev[path[-1]])
    return [a] + [nodes[i] for i in reversed(path)] + [b]


for k, p in YER.items():
    assert Point(p).within(land), f"{k} is in the water"
for k in SEMT:
    assert Point(YER[k]).within(zones[k]), k
ways = {}
wet = prep(land.buffer(1.4).union(unary_union([LineString([(s[1], s[2]), (s[3], s[4])]).buffer(6) for s in geo["spans"]])))
for k in SEMT:
    for to, p in YER.items():
        if to[0] == "j" or to in SEMT and to != k:
            l = LineString(drive(YER[k], p))
            assert wet.covers(l), f"{k} -> {to} swims at {l.difference(wet.context).bounds}"
            detour = l.length / max(6, math.dist(YER[k], p))
            if detour > 2.4:
                print(f"detour {detour:.1f}: {k} -> {to}")
            ways[f"{k}>{to}"] = encode(l.simplify(0.35).coords)

ferry = [LineString(np.array(f).reshape(-1, 2) / 10) for f in geo["ferry"]]
ferry = [encode(l.simplify(0.5).coords) for l in ferry if l.within(WINDOW)]
main_roads = []
for l in parts(linemerge(unary_union(lines[1])).intersection(SHEET), "LineString"):
    if l.length > 6:
        main_roads.append(encode(l.simplify(0.35).coords))

data = {
    "kara": [sheet_rings(p) for p in coast],
    "ilce": ilce,
    "semt": {k: rings(z)[0] for k, z in zones.items()},
    "mahalle": quarters,
    "orman": [rings(p)[0] for p in woods],
    "yol": main_roads,
    # the three great bridges and the ones over the Golden Horn
    "kopru": [[s[0]] + s[1:] for s in geo["spans"] if s[0] != "flat" or (388 < s[1] < 432 and 398 < s[2] < 446)],
    "vapur": ferry,
    "yer": {k: list(v) for k, v in YER.items()},
    "guzergah": ways,
}
body = "{\n" + ",\n".join(f"  {k}: {json.dumps(v, ensure_ascii=False, separators=(',', ':'))}" for k, v in data.items()) + "\n}"
head = """// Generated by scripts/cete/sehir-bake.py. Do not edit by hand.
// © OpenStreetMap contributors, ODbL 1.0 — https://www.openstreetmap.org/copyright
// The atlas of Çete Savaşları: shoreline, the districts of İstanbul with the way their names lie, the
// quarters of the four districts of the game, main roads, woods, bridges, ferry lines and the way from
// every home district to every job. Borders between quarters are drawn by the script, not surveyed.
// Simplified and thinned out from the map data: a model, not a navigation map. Points are tenths of a
// map unit (86.6 m), delta coded; x runs east, y runs south.
// prettier-ignore
export const SEHIR = """
open(OUT, "w", encoding="utf8").write(head + body + " as const;\n")
size = os.path.getsize(OUT)
print(f"{size/1024:.0f} KB", {k: len(json.dumps(v)) // 1024 for k, v in data.items()}, "roads", len(roads), "ways", len(ways))
