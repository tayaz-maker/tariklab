"""Reads cached OpenStreetMap layers for the 3D table of TC SIM: Boardworld and turns them into clean shapes.

Used by scripts/boardworld-masa-geo.py. Everything here is geometry: shoreline, water, districts,
centre lines of roads and railways, woods and runways, all in table units.
"""
import json, math, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from shapely.geometry import GeometryCollection, LineString, MultiLineString, MultiPolygon, Point, Polygon, box
from shapely.ops import linemerge, polygonize, unary_union
from shapely.prepared import prep
from skimage.morphology import disk, remove_small_holes, skeletonize

WIDTH = 1000


class Frame:
    """Longitude/latitude window of one city and its table units (1000 wide)."""

    def __init__(self, west, south, east, north):
        self.west, self.south, self.east, self.north = west, south, east, north
        self.kx = math.cos(math.radians((south + north) / 2))
        self.scale = WIDTH / ((east - west) * self.kx)
        self.height = round((north - south) * self.scale)
        self.metres = 111320 / self.scale

    def at(self, lat, lon):
        return ((lon - self.west) * self.kx * self.scale, (self.north - lat) * self.scale)

    def points(self, geometry):
        return [self.at(p["lat"], p["lon"]) for p in geometry if p]


def load(cache, city, kind):
    with open(os.path.join(cache, f"{city}-{kind}.json"), encoding="utf-8") as handle:
        return json.load(handle)["elements"]


def polys(geom):
    if geom.is_empty:
        return []
    if isinstance(geom, Polygon):
        return [geom]
    return [p for p in getattr(geom, "geoms", []) if isinstance(p, Polygon)]


def lines(geom):
    if geom.is_empty:
        return []
    if isinstance(geom, LineString):
        return [geom]
    return [l for g in getattr(geom, "geoms", []) for l in lines(g)]


def area_of(element, frame):
    """Closed way or multipolygon relation -> shape in table units."""
    if element["type"] == "way":
        pts = frame.points(element.get("geometry", []))
        return Polygon(pts).buffer(0) if len(pts) > 3 and pts[0] == pts[-1] else Polygon()
    if element["type"] != "relation":
        return Polygon()
    ways = {"outer": [], "inner": []}
    for m in element.get("members", []):
        if m["type"] == "way" and m.get("geometry") and m.get("role") in ("outer", "inner", ""):
            pts = frame.points(m["geometry"])
            if len(pts) > 1:
                ways["inner" if m["role"] == "inner" else "outer"].append(LineString(pts))
    shapes = {k: unary_union([p.buffer(0) for p in polygonize(unary_union(v))]) if v else Polygon() for k, v in ways.items()}
    return shapes["outer"].difference(shapes["inner"]).buffer(0)


def land_from_coast(coast, frame, margin=6):
    """Shoreline ways keep land on their left; every face between them votes."""
    board = box(-margin, -margin, WIDTH + margin, frame.height + margin)
    ways = [frame.points(e["geometry"]) for e in coast]
    if not ways:
        return board
    faces = list(polygonize(unary_union([unary_union([LineString(w) for w in ways]).intersection(board), board.exterior])))
    votes = [0] * len(faces)
    ready = [prep(f) for f in faces]
    for w in ways:
        for i in range(1, len(w), max(1, len(w) // 12)):
            (ax, ay), (bx, by) = w[i - 1], w[i]
            l = math.hypot(bx - ax, by - ay)
            if l < 1e-6:
                continue
            # y grows southward here, so "left of the way" is (dy, -dx).
            nx, ny, mx, my = (by - ay) / l * 0.02, -(bx - ax) / l * 0.02, (ax + bx) / 2, (ay + by) / 2
            for sign in (1, -1):
                p = Point(mx + nx * sign, my + ny * sign)
                for k, f in enumerate(ready):
                    if f.contains(p):
                        votes[k] += sign
                        break
    return unary_union([f for f, v in zip(faces, votes) if v > 0]).buffer(0)


def _trace(skeleton):
    """Pixel skeleton -> polylines between junctions."""
    ring = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
    around = ndimage.convolve(skeleton.astype(np.uint8), np.array([[1, 1, 1], [1, 0, 1], [1, 1, 1]], np.uint8), mode="constant")
    node = skeleton & (around != 2)
    label, count = ndimage.label(node, structure=np.ones((3, 3)))
    centre = {k + 1: (c[1], c[0]) for k, c in enumerate(ndimage.center_of_mass(node, label, range(1, count + 1)))}
    h, w = skeleton.shape
    seen, out = set(), []

    def walk(start, came):
        path, at, back = [start], start, came
        seen.add(start)
        while True:
            step = None
            for dy, dx in ring:
                q = (at[0] + dy, at[1] + dx)
                if q == back or not (0 <= q[0] < h and 0 <= q[1] < w) or not skeleton[q]:
                    continue
                if node[q]:
                    if back is None or label[q] != label[back] or len(path) > 2:
                        return path, label[q]
                elif q not in seen:
                    step = step or q
            if step is None:
                return path, 0
            back, at = at, step
            seen.add(at)
            path.append(at)

    for y, x in zip(*np.nonzero(node)):
        for dy, dx in ring:
            q = (y + dy, x + dx)
            if 0 <= q[0] < h and 0 <= q[1] < w and skeleton[q] and not node[q] and q not in seen:
                path, end = walk(q, (y, x))
                pts = [centre[label[y, x]]] + [(p[1], p[0]) for p in path] + ([centre[end]] if end else [])
                out.append(pts)
    for y, x in zip(*np.nonzero(skeleton & ~node)):
        if (y, x) not in seen:
            path, _ = walk((y, x), None)
            if len(path) > 8:
                out.append([(p[1], p[0]) for p in path] + [(path[0][1], path[0][0])])
    return out


def centre_lines(shapes, frame, *, width=1.1, res=4, fill=14, spur=5, tol=0.16, close=3):
    """Twin carriageways, slip roads and junction loops become one line."""
    img = Image.new("L", (WIDTH * res, frame.height * res))
    pen = ImageDraw.Draw(img)
    for l in shapes:
        pen.line([(x * res, y * res) for x, y in l.coords], fill=255, width=max(1, round(width * res)))
    mask = ndimage.binary_closing(np.pad(np.array(img) > 0, 8), disk(close))[8:-8, 8:-8]
    mask = remove_small_holes(mask, max_size=int(fill * res * res))
    parts = [LineString([(x / res, y / res) for x, y in p]) for p in _trace(skeletonize(mask)) if len(p) > 1]
    for _ in range(3):
        ends = {}
        for l in parts:
            for c in (l.coords[0], l.coords[-1]):
                ends[(round(c[0], 2), round(c[1], 2))] = ends.get((round(c[0], 2), round(c[1], 2)), 0) + 1
        rim = lambda c: c[0] < 2 or c[1] < 2 or c[0] > WIDTH - 2 or c[1] > frame.height - 2
        loose = lambda l: any(ends[(round(c[0], 2), round(c[1], 2))] == 1 and not rim(c) for c in (l.coords[0], l.coords[-1]))
        parts = [l for l in parts if l.length >= spur or not loose(l)]
        merged = linemerge(MultiLineString(parts))
        parts = lines(merged)
    return [smooth(l, tol) for l in parts if l.length > spur * 0.8]


def smooth(line, tol):
    n = max(2, int(line.length / 0.9))
    pts = np.array([line.interpolate(i / n, normalized=True).coords[0] for i in range(n + 1)])
    for _ in range(2):
        mid = pts.copy()
        mid[1:-1] = (pts[:-2] + 2 * pts[1:-1] + pts[2:]) / 4
        pts = mid
    return LineString(pts).simplify(tol)


def way_lines(elements, frame, keep=lambda tags: True):
    out = []
    for e in elements:
        if e["type"] == "way" and keep(e.get("tags", {})):
            pts = frame.points(e.get("geometry", []))
            if len(pts) > 1:
                out.append(LineString(pts))
    return out
