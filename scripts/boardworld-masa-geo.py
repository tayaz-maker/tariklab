"""Bakes the 3D table of TC SIM: Boardworld from OpenStreetMap (public/games/tc-sim-boardworld/masa/geo-<city>.mjs).

  python3 scripts/boardworld-masa-geo.py fetch <cache>          layers from an Overpass server, cached as JSON
  python3 scripts/boardworld-masa-geo.py extract <cache> <pbf>  building footprints and city walls (Istanbul extract)
  python3 scripts/boardworld-masa-geo.py bake <cache> <out>     writes geo-istanbul.mjs, geo-ankara.mjs, geo-izmir.mjs

Shoreline, lakes, islands, district borders, roads, railways, runways, ferry routes, woods, parks and
cemeteries are the real ones, simplified to table scale. Every named place carries a position written
down here by hand as well; the bake stops if OpenStreetMap disagrees by more than its tolerance, so a
landmark cannot sit in the wrong spot. Houses are thinned out from the real built-up area: the table
shows the shape of the city, not every building. Data (c) OpenStreetMap contributors, ODbL 1.0.

Needs: numpy, scipy, pillow, shapely, scikit-image; osmium for `extract`.
"""
import gzip, json, math, os, random, re, sys, time, urllib.parse, urllib.request

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from shapely import affinity
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from shapely.prepared import prep

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from boardworld_masa_layers import WIDTH, Frame, area_of, centre_lines, land_from_coast, lines, load, polys, way_lines
from boardworld_masa_places import CITIES

ENDPOINT = "https://maps.mail.ru/osm/tools/overpass/api/interpreter"
AGENT = "TarikLab-Boardworld-map-build/1.0 (https://www.tariklab.com)"
AREA = "(way{q}({b});relation{q}({b}););out geom;"
LAYERS = {
    "coast": 'way["natural"="coastline"]({b});out geom;',
    "water": AREA.replace("{q}", '["natural"="water"]'),
    "river": 'way["waterway"~"^(river|canal)$"]({b});out geom;',
    "stream": 'way["waterway"~"^(stream|drain|river|canal)$"]["name"~"Kurbağalı|Göksu|Küçüksu|Meles|Arap Deresi|Poyraz"]({b});out geom;',
    "road": 'way["highway"~"^(motorway|trunk|primary)$"]({b});out geom;',
    "rail": 'way["railway"="rail"]["service"!~"."]({b});out geom;',
    "green": '(way["landuse"~"^(forest|cemetery)$"]({b});relation["landuse"~"^(forest|cemetery)$"]({b});way["natural"="wood"]({b});relation["natural"="wood"]({b});way["leisure"~"^(park|nature_reserve)$"]({b});relation["leisure"~"^(park|nature_reserve)$"]({b}););out geom;',
    "urban": AREA.replace("{q}", '["landuse"~"^(residential|commercial|retail|industrial|education|military)$"]'),
    "air": AREA.replace("{q}", '["aeroway"~"^(runway|aerodrome|terminal)$"]'),
    "ferry": '(way["route"="ferry"]({b});relation["route"="ferry"]({b}););out geom;',
    "admin": 'relation["boundary"="administrative"]["admin_level"="6"]({b});out geom;',
    "port": AREA.replace("{q}", '["landuse"~"^(harbour|port)$"]'),
    "stadium": AREA.replace("{q}", '["leisure"="stadium"]'),
    "tower": '(way["building"]["building:levels"~"^(2[2-9]|[3-9][0-9])$"]({b});relation["building"]["building:levels"~"^(2[2-9]|[3-9][0-9])$"]({b});way["building"]["height"~"^(9[0-9]|[1-9][0-9][0-9])"]({b});nwr["man_made"~"^(tower|communications_tower)$"]["name"]({b}););out tags center bb;',
    "mosque": '(way["amenity"="place_of_worship"]["religion"="muslim"]["name"]({b});relation["amenity"="place_of_worship"]["religion"="muslim"]["name"]({b}););out tags center bb;',
    "wall": '(way["barrier"="city_wall"]({b});way["historic"~"^(citywalls|city_wall|castle|fort)$"]({b});relation["historic"~"^(castle|fort)$"]({b}););out geom;',
}


def named(spec):
    """One question for every place written down in boardworld_masa_places.py."""
    names = sorted({row[1] for row in spec["marks"] if row[1] != "@port"} | {row[0] for key in ("stadiums", "lakes", "areas", "quarters") for row in spec[key]})
    return 'nwr["name"~"^(' + "|".join(re.escape(n).replace("\\ ", " ").replace("\\-", "-") for n in names) + ')$"]({b});out geom;'


def fetch(cache):
    os.makedirs(cache, exist_ok=True)
    for city, spec in CITIES.items():
        west, south, east, north = spec["frame"]
        for kind, query in {**LAYERS, "named": named(spec)}.items():
            path = os.path.join(cache, f"{city}-{kind}.json")
            if os.path.exists(path) or (kind in ("coast", "ferry") and city == "ankara"):
                continue
            q = "[out:json][timeout:170];" + query.replace("{b}", f"{south},{west},{north},{east}")
            for attempt in range(14):
                try:
                    request = urllib.request.Request(ENDPOINT + "?" + urllib.parse.urlencode({"data": q}), headers={"User-Agent": AGENT})
                    data = urllib.request.urlopen(request, timeout=200).read()
                    if json.loads(data).get("remark"):
                        raise RuntimeError("incomplete answer")
                    with open(path, "wb") as handle:
                        handle.write(data)
                    print(path, len(data))
                    time.sleep(3)
                    break
                except Exception as error:  # noqa: BLE001 - a busy public server; wait and ask again
                    print(path, "again:", str(error)[:80])
                    time.sleep(6 + attempt * 2)
            else:
                raise SystemExit(f"{path}: server did not answer")


def fetch_streets(cache):
    """Midpoints of every residential street: the most complete record of where people live."""
    for city, spec in CITIES.items():
        path = os.path.join(cache, f"{city}-streets.txt")
        if os.path.exists(path):
            continue
        west, south, east, north = spec["frame"]
        parts, n = [], 3
        for i in range(n):
            for j in range(n):
                b = [south + (north - south) * i / n, west + (east - west) * j / n, south + (north - south) * (i + 1) / n, west + (east - west) * (j + 1) / n]
                q = '[out:csv(::lat,::lon;false;" ")][timeout:120];way["highway"~"^(residential|living_street)$"](' + ",".join(f"{v:.5f}" for v in b) + ");out center;"
                for attempt in range(16):
                    try:
                        request = urllib.request.Request(ENDPOINT + "?" + urllib.parse.urlencode({"data": q}), headers={"User-Agent": AGENT})
                        text = urllib.request.urlopen(request, timeout=150).read().decode()
                        if text.lstrip().startswith("<"):
                            raise RuntimeError("busy")
                        parts.append(text)
                        break
                    except Exception:  # noqa: BLE001
                        time.sleep(4 + attempt)
                else:
                    raise SystemExit(f"{path}: server did not answer")
                time.sleep(1.5)
        with open(path, "w") as handle:
            handle.write("".join(parts))
        print(path, sum(t.count("\n") for t in parts), "streets")


def extract(cache, pbf):
    """Footprint area and storeys of every building in the Istanbul extract (download.bbbike.org/osm/bbbike/Istanbul)."""
    import osmium
    rows = []
    for o in osmium.FileProcessor(pbf).with_areas(osmium.filter.KeyFilter("building")):
        if not o.is_area() or o.tags.get("building", "no") == "no":
            continue
        ring = next(([(n.lat, n.lon) for n in r] for r in o.outer_rings()), None)
        if not ring:
            continue
        lat, lon = sum(p[0] for p in ring) / len(ring), sum(p[1] for p in ring) / len(ring)
        kx, ky = 111320 * math.cos(math.radians(lat)), 110950
        size = abs(sum((ring[i][1] * kx) * (ring[i - 1][0] * ky) - (ring[i - 1][1] * kx) * (ring[i][0] * ky) for i in range(len(ring)))) / 2
        rows.append((round(lat, 5), round(lon, 5), round(size), int(number(o.tags.get("building:levels"))), round(number(o.tags.get("height"))), o.tags["building"][:4]))
    with open(os.path.join(cache, "istanbul-buildings.json"), "w") as handle:
        json.dump(rows, handle)
    print(len(rows), "buildings")


def number(value):
    try:
        return float(str(value).replace(",", ".").split()[0].split(";")[0].rstrip("m"))
    except (ValueError, IndexError):
        return 0.0


def bearing(lat, lon):
    """Direction of prayer, so mosques stand the way they really stand."""
    a, b, d = math.radians(lat), math.radians(21.4225), math.radians(39.8262 - lon)
    return math.degrees(math.atan2(math.sin(d) * math.cos(b), math.cos(a) * math.sin(b) - math.sin(a) * math.cos(b) * math.cos(d))) % 360


def middle(e):
    """Centre of a node, or of a way or relation that came with its centre or its bounds."""
    if "lat" in e:
        return e["lat"], e["lon"]
    if e.get("center"):
        return e["center"]["lat"], e["center"]["lon"]
    b = e.get("bounds")
    return ((b["minlat"] + b["maxlat"]) / 2, (b["minlon"] + b["maxlon"]) / 2) if b else None


def ints(coords, k=10, keep=False):
    """Tenths of a table unit, each point as the step from the one before."""
    out, px, py = [], 0, 0
    for i, (x, y) in enumerate((round(x * k), round(y * k)) for x, y in coords):
        if i and (x, y) == (px, py) and not keep:
            continue
        out += [x - px, y - py]
        px, py = x, y
    return out


def pack(geom, min_area):
    return [[ints(list(p.exterior.coords)[:-1])] + [ints(list(r.coords)[:-1]) for r in p.interiors if Polygon(r).area > min_area * 0.6]
            for p in sorted(polys(geom), key=lambda p: -p.area) if p.area >= min_area]


def soften(g, tol, gap):
    g = g.simplify(tol, preserve_topology=True).buffer(-gap - 0.5, join_style="round", quad_segs=3)
    return g.buffer(0.5, join_style="round", quad_segs=3).simplify(0.1, preserve_topology=True)


class City:
    def __init__(self, cache, name, spec):
        self.cache, self.name, self.spec, self.frame = cache, name, spec, Frame(*spec["frame"])
        self.rng = random.Random(f"boardworld-masa:{name}")
        self.board = box(0, 0, WIDTH, self.frame.height)
        self.checked, self.faults = [], []

    def layer(self, kind):
        return load(self.cache, self.name, kind)

    # ---- Ground ----
    def ground(self):
        f, spec = self.frame, self.spec
        land = land_from_coast(self.layer("coast") if spec["coast"] else [], f).intersection(self.board)
        self.lakes = [(e.get("tags", {}).get("name"), g) for e in self.layer("water") if e.get("tags", {}).get("water") not in ("river", "canal", "stream", "wastewater")
                      for g in [area_of(e, f).intersection(self.board)] if g.area >= spec["lake"]]
        self.water = unary_union([g for _, g in self.lakes])
        dry = land.difference(self.water)
        borders = {e["tags"]["name"]: area_of(e, f) for e in self.layer("admin")}
        self.tiles, taken = {}, []
        for index, (slug, name, trait) in enumerate(spec["tiles"]):
            gid = slug if self.name == "istanbul" and index < 3 else f"{self.name}:{slug}"
            self.tiles[gid] = [slug, name, trait, borders.pop(name).intersection(dry)]
        self.context = [[n, g.intersection(dry)] for n, g in borders.items() if g.intersection(dry).area > 5]
        # Filled shore that no border claims yet belongs to the district it touches most.
        rows = [(t, 3) for t in self.tiles.values()] + [(c, 1) for c in self.context]
        spare = dry.difference(unary_union([r[k] for r, k in rows]).buffer(0.01))
        for p in polys(spare):
            if p.area < 0.05:
                continue
            row, k = max(rows, key=lambda r: r[0][r[1]].buffer(0.25).intersection(p).area - r[0][r[1]].distance(p) * 100)
            row[k] = unary_union([row[k], p.buffer(0.02)])
        self.dry, self.land = dry, land
        res = 4
        img = Image.new("L", (WIDTH * res, f.height * res), 0)
        pen = ImageDraw.Draw(img)

        def paint(geom, value):
            for p in polys(geom):
                pen.polygon([(x * res, y * res) for x, y in p.exterior.coords], fill=value)
        paint(dry, 100)
        for r in [Polygon(i) for p in polys(dry) for i in p.interiors] + [g for _, g in self.lakes]:
            paint(r, 0)
        base = np.array(img)
        for i, t in enumerate(self.tiles.values()):
            layer = Image.new("L", img.size, 0)
            pen = ImageDraw.Draw(layer)
            paint(t[3], 1)
            for r in [Polygon(i) for p in polys(t[3]) for i in p.interiors]:
                paint(r, 0)
            base[np.array(layer) == 1] = i + 1
        self.owners = base

    def owner(self, x, y):
        """1.. = playable tile, 0 = quiet surroundings, -1 = open water."""
        row, col = min(self.owners.shape[0] - 1, max(0, int(y * 4))), min(self.owners.shape[1] - 1, max(0, int(x * 4)))
        v = int(self.owners[row, col])
        return -1 if v == 0 else 0 if v == 100 else v

    # ---- Lines ----
    def network(self):
        f, sea = self.frame, self.board.difference(self.land)
        under = lambda tags: tags.get("tunnel") in ("yes", "building_passage", "covered")

        def open_air(kinds):
            return way_lines(self.layer("road"), f, lambda t: t.get("highway") in kinds and not under(t))
        major = centre_lines(open_air(("motorway", "trunk")), f, spur=7)
        near = unary_union([l.buffer(1.5) for l in major])
        minor = centre_lines([g for l in open_air(("primary",)) for g in lines(l.difference(near))], f, fill=10, spur=self.spec["spur"])
        rail = centre_lines(way_lines(self.layer("rail"), f, lambda t: not under(t)), f, width=0.8, spur=9)
        self.roads = [("major", l) for l in major] + [("minor", self.join(l, major)) for l in minor]
        self.rails = rail
        self.sea = sea
        rivers = {}
        for e in self.layer("river") + self.layer("stream"):
            n = e.get("tags", {}).get("name")
            if n in self.spec["rivers"] and not under(e["tags"]):
                rivers.setdefault(n, []).append(LineString(f.points(e["geometry"])))
        missing = set(self.spec["rivers"]) - set(rivers)
        if missing:
            raise SystemExit(f"{self.name}: rivers not in the data: {missing}")
        self.rivers = [l for group in rivers.values() for l in centre_lines(group, f, width=0.9, spur=4)]

    @staticmethod
    def join(line, majors):
        """Side streets reach the main road they were cut from."""
        pts = list(line.coords)
        for end in (0, -1):
            p = Point(pts[end])
            hit = min(majors, key=lambda l: l.distance(p), default=None)
            if hit is not None and hit.distance(p) < 2.2:
                q = hit.interpolate(hit.project(p))
                pts.insert(0 if end == 0 else len(pts), (q.x, q.y))
        return LineString(pts)

    # ---- Named places ----
    def index(self):
        f, self.known = self.frame, {}
        for e in self.layer("named"):
            shape_ = area_of(e, f) if e["type"] != "node" else Polygon()
            c = middle(e)
            if not c:
                continue
            x, y = f.at(*c)
            if not shape_.is_empty:
                p = shape_.centroid if shape_.contains(shape_.centroid) else shape_.representative_point()
                x, y = p.x, p.y
            self.known.setdefault(e["tags"]["name"], []).append((x, y, None if shape_.is_empty else shape_))
        # Quays are often mapped without a name; "@port" is the nearest one.
        for e in self.layer("port"):
            g = area_of(e, f)
            if not g.is_empty:
                self.known.setdefault("@port", []).append((g.centroid.x, g.centroid.y, g))

    def find(self, name, lat, lon, tolerance=0.9):
        """Position from the data, held against the one written down by hand (kilometres)."""
        x, y = self.frame.at(lat, lon)
        rows = self.known.get(name, [])
        if not rows:
            self.faults.append(f"'{name}' is not in the data")
            return x, y, None
        best = min(rows, key=lambda r: math.hypot(r[0] - x, r[1] - y))
        off = math.hypot(best[0] - x, best[1] - y) * self.frame.metres / 1000
        if off > tolerance:
            self.faults.append(f"'{name}' is {off:.2f} km away from the place written down for it")
        self.checked.append((name, round(off * 1000)))
        shaped = [r for r in rows if r[2] is not None and math.hypot(r[0] - best[0], r[1] - best[1]) < 6]
        return best[0], best[1], shaped[0][2] if shaped else None

    @staticmethod
    def axis(shape_):
        """Turn (degrees) that lays a model's x axis along the long side of a shape."""
        c = list(shape_.minimum_rotated_rectangle.exterior.coords)
        a, b = max(((c[i], c[i + 1]) for i in range(2)), key=lambda s: math.dist(*s))
        return -math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])), math.dist(c[0], c[1]), math.dist(c[1], c[2])

    def facing_shore(self, x, y):
        """Front of the model (+z) toward the nearest water."""
        p = Point(x, y)
        q = min((r.exterior.interpolate(r.exterior.project(p)) for r in polys(self.dry) if r.area > 40), key=p.distance)
        a, b = (p, q) if self.dry.contains(p) else (q, p)
        return math.degrees(math.atan2(b.x - a.x, b.y - a.y))

    def places(self):
        f, spec = self.frame, self.spec
        self.centres = {}
        for gid, (slug, name, trait, g) in self.tiles.items():
            lat, lon = spec["centres"][slug]
            x, y = f.at(lat, lon)
            inner = g.buffer(-3.2)
            if not inner.contains(Point(x, y)):
                q = min((p.exterior.interpolate(p.exterior.project(Point(x, y))) for p in polys(inner) if p.area > 20), key=Point(x, y).distance)
                x, y = q.x, q.y
            self.centres[gid] = (x, y)
        self.marks, self.labels = [], []
        for model, name, lat, lon, turn, radius, title in spec["marks"]:
            x, y, shape_ = self.find(name, lat, lon)
            if turn == "qibla":
                turn = 180 - (bearing(lat, lon) + 180)
            elif turn == "shore":
                turn = self.facing_shore(x, y)
            elif turn == "axis":
                turn = self.axis(shape_)[0] if shape_ is not None else 0
            if model:
                self.marks.append((model, x, y, turn, radius))
            self.labels.append(("simge", title, x, y))
        self.stadiums = []
        for name, lat, lon, title, first, second in spec["stadiums"]:
            x, y, shape_ = self.find(name, lat, lon)
            if shape_ is None:
                continue
            turn, a, b = self.axis(shape_)
            c = shape_.centroid
            # Drawn a little larger than life, like every other piece on the table.
            k = min(1.7, max(1, 3.1 / max(a, b)))
            self.stadiums.append((c.x, c.y, turn, max(a, b) * k, min(a, b) * k, first, second))
            self.labels.append(("simge", title, c.x, c.y))
        for title, lat, lon in spec["waters"]:
            self.labels.append(("deniz", title, *f.at(lat, lon)))
        for name, lat, lon, title in spec["lakes"]:
            x, y, _ = self.find(name, lat, lon, 2.5)
            self.labels.append(("su", title, x, y))
        for name, lat, lon in spec["quarters"]:
            x, y, _ = self.find(name, lat, lon, 1.6)
            self.labels.append(("semt", name, x, y))
        for name, lat, lon, title in spec["areas"]:
            x, y, _ = self.find(name, lat, lon, 3.0)
            self.labels.append(("yesil", title, x, y))
        if self.faults:
            raise SystemExit("\n".join([f"{self.name}: the map data disagrees with the written places"] + self.faults))

    # ---- Bridges, runways, walls, ferries ----
    def structures(self):
        f, spec = self.frame, self.spec
        self.spans = []
        crossings = []
        for kind, l in self.roads:
            for piece in lines(l.intersection(self.board.difference(self.dry))):
                if piece.length > 1.6:
                    crossings.append((kind, piece))
        for model, title, lat, lon in spec["spans"]:
            x, y = f.at(lat, lon)
            hits = [(k, p) for k, p in crossings if p.distance(Point(x, y)) < 5]
            if not hits:
                raise SystemExit(f"{self.name}: no road crosses the water at {title[0]}")
            _, piece = max(hits, key=lambda h: h[1].length)
            crossings.remove(next(c for c in crossings if c[1] is piece))
            a, b = piece.coords[0], piece.coords[-1]
            self.spans.append((model, *a, *b))
            self.labels.append(("kopru", title, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2))
        for _, piece in crossings:
            if 1.6 < piece.length < 70 and not any(piece.distance(Point((s[1] + s[3]) / 2, (s[2] + s[4]) / 2)) < 4 for s in self.spans):
                self.spans.append(("flat", *piece.coords[0], *piece.coords[-1]))
        self.runways = []
        for e in self.layer("air"):
            if e["tags"]["aeroway"] != "runway":
                continue
            pts = f.points(e["geometry"])
            if len(pts) > 3 and pts[0] == pts[-1]:
                c = list(Polygon(pts).minimum_rotated_rectangle.exterior.coords)
                mid = lambda p, q: ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
                a, b = (mid(c[0], c[1]), mid(c[2], c[3])) if math.dist(c[0], c[1]) < math.dist(c[1], c[2]) else (mid(c[1], c[2]), mid(c[3], c[0]))
            else:
                a, b = pts[0], pts[-1]
            if math.dist(a, b) * f.metres > 900 and self.board.contains(Point(a)) and self.board.contains(Point(b)):
                if not any(math.dist(a, r[:2]) + math.dist(b, r[2:4]) < 3 or math.dist(b, r[:2]) + math.dist(a, r[2:4]) < 3 for r in self.runways):
                    self.runways.append((*a, *b))
        self.halls = []
        for e in self.layer("air"):
            if e["tags"]["aeroway"] == "terminal":
                g = area_of(e, f)
                if g.area > 1.1:
                    self.halls.append(g.simplify(0.09))
        self.walls = []
        if spec["walls"]:
            ways = [LineString(f.points(e["geometry"])) for e in self.layer("wall") if e["tags"].get("barrier") == "city_wall" and len(e.get("geometry", [])) > 1]
            self.walls = [l for l in centre_lines(ways, f, width=0.8, spur=1.6, fill=6) if l.length > 1.8]
        self.boats = []
        routes = {}
        if spec["boats"]:
            for e in self.layer("ferry"):
                if e["type"] == "way":
                    routes.setdefault(e["tags"].get("name"), []).append(LineString(f.points(e["geometry"])))
            for name in spec["boats"]:
                if name not in routes:
                    raise SystemExit(f"{self.name}: ferry route '{name}' is not in the data")
                l = max(routes[name], key=lambda l: l.length)
                self.boats.append(l.intersection(self.board.buffer(-2)) if not self.board.buffer(-2).contains(l) else l)

    # ---- Green, houses, trees ----
    def cover(self):
        f, spec = self.frame, self.spec
        kinds = {"wood": [], "park": [], "grave": [], "marsh": []}
        for e in self.layer("green"):
            t = e.get("tags", {})
            g = area_of(e, f)
            if g.area < 1.5:
                continue
            if t.get("leisure") == "nature_reserve":
                if t.get("name") in spec["marshes"]:
                    kinds["marsh"].append(g)
                continue
            kinds["grave" if t.get("landuse") == "cemetery" else "park" if t.get("leisure") == "park" else "wood"].append(g)
        pave = unary_union([l.buffer(1.5 if k == "major" else 1.0) for k, l in self.roads])
        self.green, taken = {}, pave
        for kind in ("grave", "park", "wood", "marsh"):
            g = unary_union(kinds[kind]).buffer(0.35).buffer(-0.35).intersection(self.dry).difference(taken) if kinds[kind] else Polygon()
            self.green[kind] = g
            taken = unary_union([taken, g])
        res = 2
        H, W = f.height * res, WIDTH * res
        built, levels = np.zeros((H, W), np.float32), np.zeros((H, W), np.float32)
        kind = np.zeros((H, W), np.uint8)
        img = Image.new("L", (W, H), 0)
        pen = ImageDraw.Draw(img)
        share = {"residential": 1, "retail": 2, "commercial": 3, "industrial": 4, "education": 5, "military": 6}
        rows = [(e["tags"]["landuse"], area_of(e, f)) for e in self.layer("urban")]
        for use, g in sorted(rows, key=lambda r: -r[1].area):
            for p in polys(g):
                pen.polygon([(x * res, y * res) for x, y in p.exterior.coords], fill=share[use])
        kind = np.array(img)
        built = np.choose(kind, [0, 0.27, 0.34, 0.34, 0.3, 0.1, 0.06]).astype(np.float32)
        path = os.path.join(self.cache, f"{self.name}-buildings.json")
        if os.path.exists(path):
            with open(path) as handle:
                data = json.load(handle)
            real, tall, seen = np.zeros((H, W), np.float32), np.zeros((H, W), np.float32), np.zeros((H, W), np.float32)
            unit = (f.metres / res) ** 2
            for lat, lon, size, lv, h, _ in data:
                x, y = f.at(lat, lon)
                i, j = int(y * res), int(x * res)
                if 0 <= i < H and 0 <= j < W:
                    real[i, j] += size / unit
                    if lv or h:
                        tall[i, j] += (lv or h / 3.2) * size
                        seen[i, j] += size
            real = ndimage.gaussian_filter(real, 1.6)
            tall, seen = ndimage.gaussian_filter(tall, 2.2), ndimage.gaussian_filter(seen, 2.2)
            lats, lons = [r[0] for r in data], [r[1] for r in data]
            (x0, y0), (x1, y1) = f.at(max(lats), min(lons)), f.at(min(lats), max(lons))
            inside = np.zeros((H, W), bool)
            inside[int(y0 * res):int(y1 * res), int(x0 * res):int(x1 * res)] = True
            built = np.where(inside, np.minimum(real, 0.6), built)
            levels = np.where(seen > 1, tall / np.maximum(seen, 1), 0)
        homes = np.zeros((H, W), np.float32)
        with open(os.path.join(self.cache, f"{self.name}-streets.txt")) as handle:
            for row in handle:
                lat, lon = map(float, row.split())
                x, y = f.at(lat, lon)
                i, j = int(y * res), int(x * res)
                if 0 <= i < H and 0 <= j < W:
                    homes[i, j] += 1
        per_km2 = ndimage.gaussian_filter(homes, 150 / (f.metres / res)) / ((f.metres / res / 1000) ** 2)
        built = np.maximum(built, np.clip(per_km2 / 190 * 0.36, 0, 0.42).astype(np.float32))
        self.built_map, self.level_map, self.use_map, self.res = built, levels, kind, res

        clear = [Point(c).buffer(5.6) for c in self.centres.values()] + [Point(x, y).buffer(r) for _, x, y, _, r in self.marks if r]
        clear += [affinity.rotate(box(x - w / 2 - 1.7, y - h / 2 - 1.7, x + w / 2 + 1.7, y + h / 2 + 1.7), -t) for x, y, t, w, h, _, _ in self.stadiums]
        clear += [LineString([r[:2], r[2:4]]).buffer(2.6) for r in self.runways] + [l.buffer(1) for l in self.walls] + [g.buffer(1.2) for g in self.halls]
        road = [l.buffer(2.0 if k == "major" else 1.45) for k, l in self.roads] + [l.buffer(1.2) for l in self.rails] + [l.buffer(1.0) for l in self.rivers]
        self.closed = unary_union(clear + road)
        self.houses()
        self.woods()

    def cell(self, grid, x, y):
        return grid[min(grid.shape[0] - 1, max(0, int(y * self.res))), min(grid.shape[1] - 1, max(0, int(x * self.res)))]

    def angle(self, x, y):
        p = Point(x, y)
        k = self.tree.nearest(p)
        l = self.all_roads[k]
        d = l.project(p)
        a, b = l.interpolate(max(0, d - 1.5)), l.interpolate(min(l.length, d + 1.5))
        return math.atan2(b.y - a.y, b.x - a.x)

    def houses(self):
        from shapely.strtree import STRtree
        rng, res = self.rng, self.res
        self.all_roads = [l for _, l in self.roads]
        self.tree = STRtree(self.all_roads)
        no = prep(self.closed)
        soft = prep(unary_union([g for g in self.green.values()]).buffer(-0.5))
        rows, grid = [], {}

        def fits(x, y, gap):
            cx, cy = int(x // 6), int(y // 6)
            return not any((qx - x) ** 2 + (qy - y) ** 2 < ((gap + qg) / 2) ** 2 for ix in range(cx - 2, cx + 3) for iy in range(cy - 2, cy + 3) for qx, qy, qg in grid.get((ix, iy), ()))

        def put(x, y, gap, row):
            grid.setdefault((int(x // 6), int(y // 6)), []).append((x, y, gap))
            rows.append(row)
        # Real towers first: they make the skyline.
        towers = []
        for e in self.layer("tower"):
            t, c = e["tags"], middle(e)
            if not c or t.get("man_made"):
                continue
            metres = number(t.get("height")) or number(t.get("building:levels")) * 3.5
            x, y = self.frame.at(*c)
            if metres < 76 or not self.board.contains(Point(x, y)):
                continue
            b = e.get("bounds")
            side = 32
            if b:
                side = min(90, max(24, math.sqrt((b["maxlat"] - b["minlat"]) * 111000 * (b["maxlon"] - b["minlon"]) * 111000 * self.frame.kx)))
            towers.append((metres, x, y, side))
        inner = {k: prep(t[3].buffer(-0.9)) for k, t in self.tiles.items()}
        count = 0
        for metres, x, y, side in sorted(towers, reverse=True):
            tile = self.owner(x, y)
            if tile < 0 or not fits(x, y, 2.3) or any(math.hypot(x - m[1], y - m[2]) < m[4] * 0.8 for m in self.marks if m[4]):
                continue
            w = 1.25 + side / 62
            put(x, y, 2.5, (x, y, w, w * rng.uniform(0.82, 1), 3.4 + metres / 23, self.angle(x, y), 6, tile))
            count += 1
        self.tower_count = count
        # Neighbourhood mosques at their own addresses, the larger ones first.
        found = {}
        for e in self.layer("mosque"):
            b, c = e.get("bounds"), middle(e)
            if b and c:
                x, y = self.frame.at(*c)
                size = (b["maxlat"] - b["minlat"]) * (b["maxlon"] - b["minlon"]) * 111000 ** 2 * self.frame.kx
                found.setdefault(self.owner(x, y), []).append((size * (2.2 if e["tags"].get("wikidata") else 1), x, y, *c))
        for tile, options in found.items():
            if tile < 0:
                continue
            chosen = []
            for size, x, y, lat, lon in sorted(options, reverse=True):
                if len(chosen) >= (self.spec["mosques"] if tile else 14) or size < 700:
                    break
                far = 13 if tile else 34
                if all(math.dist((x, y), q) > far for q in chosen) and fits(x, y, 3.6) and not no.contains(Point(x, y)) and self.dry.buffer(-1.6).contains(Point(x, y)):
                    chosen.append((x, y))
                    put(x, y, 4.4, (x, y, 3, 3, 2, math.radians(180 - (bearing(lat, lon) + 180)) * -1, 4, tile))
        cells = np.argwhere(self.built_map > 0.05)
        order = list(range(len(cells)))
        rng.shuffle(order)
        quiet, busy = 0, 0
        for k in order:
            i, j = cells[k]
            x, y = (j + rng.random()) / res, (i + rng.random()) / res
            tile = self.owner(x, y)
            if tile < 0:
                continue
            cover = float(self.built_map[i, j])
            gap = max(4.2, min(9.5, 4.1 * (0.36 / max(cover, 0.02)) ** 0.42)) * self.spec["gap"]
            if tile == 0:
                gap = gap * 1.7 + 1.5
            if not fits(x, y, gap):
                continue
            p = Point(x, y)
            if no.contains(p) or soft.contains(p) or not (inner[list(self.tiles)[tile - 1]].contains(p) if tile else self.owner(x + 1.2, y) >= 0 and self.owner(x - 1.2, y) >= 0 and self.owner(x, y + 1.2) >= 0 and self.owner(x, y - 1.2) >= 0):
                continue
            use, storeys, r = int(self.use_map[i, j]), float(self.level_map[i, j]), rng.random()
            trait = list(self.tiles.values())[tile - 1][2] if tile else "residential"
            storeys = storeys * rng.uniform(0.75, 1.3) if storeys else rng.choice((2, 3, 4, 5, 6, 8)) if trait != "heritage" else rng.choice((2, 3, 3, 4))
            kind = 0 if storeys < 4 else 1
            if use == 4 and r < 0.72:
                kind = 3
            elif use in (2, 3) and r < 0.55 and trait != "heritage":
                kind = 2
            elif trait in ("heritage", "culture") and r < (0.3 if trait == "heritage" else 0.16):
                kind = 5
            size = 0.92 + 0.5 * min(cover, 0.5)
            w, h = rng.uniform(2.1, 3.0) * size, rng.uniform(1.4, 2.0) + min(storeys, 4) * 0.12
            if kind == 1:
                w, h = rng.uniform(2.2, 3.0) * size, 2.0 + min(storeys, 14 if trait != "heritage" else 5) * 0.27
            if kind == 2:
                w, h = rng.uniform(2.6, 3.4) * size, 3.4 + min(max(storeys, 5), 20) * 0.3
            if kind == 3:
                w, h = rng.uniform(3.2, 4.4), rng.uniform(1.6, 2.3)
            if kind == 5:
                w, h = rng.uniform(2.3, 3.1), rng.uniform(2.5, 3.4)
            if tile == 0:
                h = h * 0.72
            depth = w * (rng.uniform(0.72, 1) if kind != 3 else rng.uniform(0.6, 0.8))
            put(x, y, gap, (x, y, w, depth, h, self.angle(x, y) + rng.uniform(-0.08, 0.08), kind, tile))
        self.built = rows

    def woods(self):
        rng, rows, grid = self.rng, [], {}
        shut = prep(unary_union([self.closed]))
        near = {}
        for b in self.built:
            near.setdefault((int(b[0] // 4), int(b[1] // 4)), []).append(b)

        def free(x, y, gap):
            cx, cy = int(x // 4), int(y // 4)
            for ix in (-1, 0, 1):
                for iy in (-1, 0, 1):
                    if any((q[0] - x) ** 2 + (q[1] - y) ** 2 < gap * gap for q in grid.get((cx + ix, cy + iy), ())):
                        return False
                    if any((b[0] - x) ** 2 + (b[1] - y) ** 2 < 5.8 for b in near.get((cx + ix, cy + iy), ())):
                        return False
            return True

        def plant(geom, wanted, gap, slim, low, high):
            shapes = [p for p in polys(geom.buffer(-0.5)) if p.area > 0.4]
            total = sum(p.area for p in shapes)
            if not total:
                return
            for p in shapes:
                n = min(max(1, round(wanted * p.area / total)), round(p.area / (gap * gap * 0.9)) + 1)
                x0, y0, x1, y1 = p.bounds
                ready, done = prep(p), 0
                for _ in range(n * 9):
                    if done >= n:
                        break
                    x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
                    if ready.contains(Point(x, y)) and not shut.contains(Point(x, y)) and free(x, y, gap):
                        s = 1 if rng.random() < slim else 0
                        rows.append((x, y, rng.uniform(low, high), self.owner(x, y), s))
                        grid.setdefault((int(x // 4), int(y // 4)), []).append((x, y))
                        done += 1
        tiles = unary_union([t[3] for t in self.tiles.values()])
        plant(self.green["wood"].intersection(tiles), 420, 2.6, 0.2, 0.85, 1.35)
        plant(self.green["wood"].difference(tiles), 300, 4.2, 0.2, 0.9, 1.4)
        plant(self.green["park"].intersection(tiles), 260, 2.2, 0.1, 0.65, 1.05)
        plant(self.green["grave"].intersection(tiles), 150, 1.8, 0.9, 0.7, 1.05)
        for gid, (cx, cy) in self.centres.items():
            for _ in range(60):
                x, y = cx + rng.gauss(0, 20), cy + rng.gauss(0, 17)
                if self.owner(x, y) == list(self.tiles).index(gid) + 1 and self.owner(x + 1, y) > 0 and self.owner(x, y + 1) > 0 and not shut.contains(Point(x, y)) and free(x, y, 3):
                    rows.append((x, y, rng.uniform(0.6, 0.9), self.owner(x, y), 0))
                    grid.setdefault((int(x // 4), int(y // 4)), []).append((x, y))
        self.trees = rows

    # ---- Output ----
    def cut(self, l, code, out, lanes=None):
        """Lines are cut where they change ground, so each piece can move with its own tile."""
        n = max(2, int(l.length / 0.8))
        pts = [l.interpolate(i / n, normalized=True) for i in range(n + 1)]
        own = [self.owner(p.x, p.y) for p in pts]
        for i in range(1, n):
            if own[i] == -1 and any(o != -1 for o in own[max(0, i - 2):i]) and any(o != -1 for o in own[i + 1:i + 3]):
                own[i] = own[i - 1]
        start = 0
        for i in range(1, n + 2):
            if i <= n and own[i] == own[start]:
                continue
            run = pts[start:min(i + 1, n + 1)]
            if len(run) > 1 and own[start] != -1:
                piece = LineString([(p.x, p.y) for p in run]).simplify(0.11)
                if piece.length > 0.5:
                    out.append([code, own[start], ints((piece if own[start] else piece.simplify(0.3)).coords)])
            start = i
        if lanes is not None and l.length > 55:
            step = max(1, round(3.6 / (l.length / n)))
            some = list(zip(pts, own))[::step]
            lanes.append([ints([(p.x, p.y) for p, _ in some], keep=True), [o for _, o in some]])

    def bake(self):
        self.ground()
        self.network()
        self.index()
        self.places()
        self.structures()
        self.cover()
        f = self.frame
        pieces, lanes = [], []
        for l in self.rivers:
            self.cut(l, 3, pieces)
        for l in self.rails:
            self.cut(l, 2, pieces)
        for kind, l in self.roads:
            self.cut(l, 1 if kind == "major" else 0, pieces, lanes if kind == "major" else None)
        parks = []
        for code, kind in enumerate(("park", "wood", "grave", "marsh")):
            for i, (g, least) in enumerate([(t[3], 2.2) for t in self.tiles.values()] + [(unary_union([c[1] for c in self.context]), 12)]):
                part = self.green[kind].intersection(g).buffer(-0.45).simplify(0.38 if least < 5 else 1.0)
                for p in pack(part, least):
                    parks.append([code, i + 1 if least < 5 else 0, p])
        tiles = {}
        for gid, (slug, name, trait, g) in self.tiles.items():
            tiles[gid] = {"n": name, "t": trait, "c": [round(v, 1) for v in self.centres[gid]], "p": pack(soften(g, 0.2, 0.42), 1.4)}
        context = []
        for name, g in self.context:
            body = max(polys(g), key=lambda p: p.area)
            c = body.centroid if body.buffer(-4).contains(body.centroid) else body.representative_point()
            context.append({"n": name, "c": [round(c.x, 1), round(c.y, 1)], "p": pack(soften(g, 0.55, 0.3), 1.4)})
        # Lakes sit a little below their own banks, not down at sea level.
        lakes = []
        for _, g in self.lakes:
            for p in polys(g.buffer(0.7).simplify(0.3)):
                if p.area < 3:
                    continue
                rim = [self.owner(*p.exterior.interpolate(k / 24, normalized=True).buffer(1.2).exterior.coords[j]) for k in range(24) for j in (0, 8, 16)]
                low = sum(1 for o in rim if o == 0) > 2
                if sum(1 for o in rim if o == -1) < len(rim) * 0.8:
                    lakes += [[0 if low else 1, rings] for rings in pack(p, 2)]
        flat = lambda rows, k: [round(v * m) for row in rows for v, m in zip(row, k)]
        self.built.sort(key=lambda b: (b[7], b[6]))
        order = {"deniz": 0, "kopru": 1, "simge": 2, "su": 3, "yesil": 4, "semt": 5}
        labels = [[k, t if isinstance(t, str) else list(t), round(x, 1), round(y, 1), max(0, self.owner(x, y))] for k, t, x, y in sorted(self.labels, key=lambda r: order[r[0]])]
        return {
            "size": [WIDTH, f.height], "metres": round(f.metres, 1), "tiles": tiles, "context": context, "lakes": lakes, "roads": pieces, "lanes": lanes, "parks": parks,
            "spans": [[s[0], *(round(v, 1) for v in s[1:])] for s in self.spans],
            "runways": [[*(round(v, 1) for v in r), max(0, self.owner((r[0] + r[2]) / 2, (r[1] + r[3]) / 2))] for r in self.runways],
            "halls": [[max(0, self.owner(g.centroid.x, g.centroid.y)), rings] for g in self.halls for rings in pack(g, 0.4)],
            "walls": [[max(0, self.owner(*l.interpolate(0.5, normalized=True).coords[0])), [round(v * 10) for p in l.coords for v in p]] for l in self.walls],
            "ferry": [[round(v * 10) for p in l.simplify(0.4).coords for v in p] for l in self.boats],
            "marks": [[m, round(x, 1), round(y, 1), round(t), self.owner(x, y)] for m, x, y, t, _ in self.marks],
            "stadiums": [[round(x, 1), round(y, 1), round(t), round(w, 2), round(h, 2), max(0, self.owner(x, y)), a, b] for x, y, t, w, h, a, b in self.stadiums],
            "labels": labels,
            "built": flat(self.built, (10, 10, 10, 10, 10, 50, 1, 1)),
            "trees": flat(self.trees, (10, 10, 10, 1, 1)),
        }


HEAD = ("// Generated by scripts/boardworld-masa-geo.py. Do not edit by hand.\n"
        "// © OpenStreetMap contributors, ODbL 1.0 — https://www.openstreetmap.org/copyright\n"
        "// Shorelines, borders, roads, rail, runways, ferry routes and named places follow the map data,\n"
        "// simplified to table scale. Houses and trees are thinned out: a model, not a navigation map.\n")


def bake(cache, out, only=None):
    for name, spec in CITIES.items():
        if only and name not in only:
            continue
        started = time.time()
        city = City(cache, name, spec)
        data = city.bake()
        text = HEAD + "export default " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
        with open(os.path.join(out, f"geo-{name}.mjs"), "w", encoding="utf-8") as handle:
            handle.write(text)
        sizes = {k: len(json.dumps(v, separators=(",", ":"))) for k, v in data.items()}
        print(name, f"{time.time() - started:.0f}s", "bytes", len(text), "gzip", len(gzip.compress(text.encode())), sizes)
        print("  houses", len(city.built), "towers", city.tower_count, "trees", len(city.trees), "runways", len(city.runways), "spans", [s[0] for s in city.spans], "walls", len(city.walls))
        print("  checked", len(city.checked), "names; furthest:", sorted(city.checked, key=lambda c: -c[1])[:6])


if __name__ == "__main__":
    if sys.argv[1] == "fetch":
        fetch(sys.argv[2])
        fetch_streets(sys.argv[2])
    elif sys.argv[1] == "extract":
        extract(sys.argv[2], sys.argv[3])
    else:
        bake(sys.argv[2], sys.argv[3], set(sys.argv[4:]))
