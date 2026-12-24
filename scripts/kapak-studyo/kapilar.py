"""The ten doors, one per game. usage: python kapilar.py <name|hepsi> <pixels> <samples> <folder>"""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from studyo import *

BRASS = dict(a="c79a4a", rough=0.26, metal=1, b="8d6426", scale=2.2, contrast=(0.45, 0.9), rough_b=0.42)


def brass(name="brass", **k):
    return mat(name, **{**BRASS, **k})


def wall_with_hole(w, h, m, depth=0.5, wide=9, tall=7, front=0.0):
    """A wall with a plain rectangular opening. Its three pieces share one origin, so the plaster runs on without a seam."""
    side = (wide - w) / 2
    for x, z, across, up in ((-(wide + w) / 4, -0.4, side, tall), ((wide + w) / 4, -0.4, side, tall), (0, h, w, tall - h)):
        o = box(x, front + depth / 2, z, across, depth, up, m, 0)
        for v in o.data.vertices:
            v.co += o.location
        o.location = (0, 0, 0)


def floor(m, z=0.0, size=16):
    return box(0, -size / 2 + 1.0, z - 0.1, size, size, 0.1, m, 0)


# ---------------------------------------------------------------- Çete Savaşları
def cete():
    """A steel shutter in a side street, red neon round it, the ground still wet."""
    W, H = 2.06, 2.86
    world("0b1420", 0.5)
    tile = mat("btb", "1c222b", 0.32, b="2b3340", scale=1.2, coat=0.3)
    # small glass mosaic, the way the fronts of the eighties were covered
    wall = mat("harc", "0c0e12", 0.8)
    wall_with_hole(W + 0.24, H + 0.12, wall)
    r = random.Random(4)
    tints = [mat(f"cam{i}", c, 0.2, b=d, scale=30, coat=0.5) for i, (c, d) in enumerate((("1d2530", "27313f"), ("232c38", "1a212b"), ("2c3744", "202935"), ("18202a", "222c38")))]
    s = 0.094
    n = int(5.2 / s)
    groups = {i: ([], []) for i in range(len(tints))}
    for i in range(n):
        for j in range(n):
            x, z = -2.6 + (i + 0.5) * s, -0.05 + (j + 0.5) * s
            if abs(x) < W / 2 + 0.17 and z < H + 0.17:
                continue
            v, f = groups[r.choices(range(4), (5, 4, 2, 4))[0]]
            k, q, t = len(v), s * 0.45, r.uniform(-0.0035, 0.0035)
            v += [(x - q, -0.012 + t, z - q), (x + q, -0.012 - t, z - q), (x + q, -0.012 - t, z + q), (x - q, -0.012 + t, z + q), (x - q, 0.01, z - q), (x + q, 0.01, z - q), (x + q, 0.01, z + q), (x - q, 0.01, z + q)]
            f += [(k, k + 1, k + 2, k + 3), (k, k + 4, k + 5, k + 1), (k + 1, k + 5, k + 6, k + 2), (k + 2, k + 6, k + 7, k + 3), (k + 3, k + 7, k + 4, k)]
    for i, (v, f) in groups.items():
        body("btb", v, f, tints[i])
    del tile
    # guide rails and the box the shutter rolls into
    steel = mat("celik", "4a5563", 0.34, 0.9, b="2c343f", scale=5, rough_b=0.55, wear="9aa6b4")
    for q in (-1, 1):
        box(q * (W / 2 + 0.06), -0.03, 0, 0.12, 0.16, H + 0.1, steel, 0.01)
        box(q * (W / 2 + 0.055), -0.12, 0, 0.05, 0.03, H + 0.1, steel, 0.005)
    box(0, -0.12, H + 0.02, W + 0.42, 0.34, 0.32, steel, 0.02)
    # the curtain: one long profile, thirty-odd slats
    slat = mat("panjur", "4d5c6e", 0.36, 0.55, b="36424f", scale=2.2, rough_b=0.5, bump=0.05, bump_scale=60, stretch=(1, 1, 3))
    prof, z, gap = [], 0.075, 0.0
    step = 0.088
    while z < H + 0.06:
        for k in range(9):
            a = k / 9
            prof.append((-0.036 * S(PI * a) ** 0.75 - 0.004, z + step * 0.93 * a))
        prof.append((0.006, z + step * 0.95))
        prof.append((0.006, z + step * 0.995))
        z += step
    grid(2, len(prof) - 1, lambda u, v: ((u - 0.5) * W, prof[round(v * (len(prof) - 1))][0], prof[round(v * (len(prof) - 1))][1]), slat, smooth=False)
    box(0, -0.015, 0.02, W, 0.07, 0.075, steel, 0.012)
    for q in (-1, 1):
        tube([(q * 0.52 - 0.1, -0.05, 0.36), (q * 0.52 - 0.1, -0.11, 0.36), (q * 0.52 + 0.1, -0.11, 0.36), (q * 0.52 + 0.1, -0.05, 0.36)], 0.011, steel)
    # two padlocks nobody closed
    pad = brass("kilit", rough=0.3)
    for q in (-1, 1):
        box(q * 0.86, -0.085, 0.03, 0.085, 0.045, 0.075, pad, 0.012)
        ring(q * 0.86, -0.085, 0.112, 0.024, 0.0065, mat("halka", "c8ccd2", 0.2, 1), "y", 24, 8, (0, PI))
    # light under the edge
    box(0, 0.35, 0.0, W, 0.4, 0.02, glow("ic", "ffb066", 9), 0)
    # neon: one tube round the opening, one short line of a second colour
    red, cyan = glow("neon", "ff2436", 26), glow("neon2", "39d6ff", 9)
    x, top, c = W / 2 + 0.3, H + 0.56, 0.16
    pts = [(-x, 0.42)] + [(-x, top - c)] + [(-x + c - c * C(PI / 2 * i / 8), top - c + c * S(PI / 2 * i / 8)) for i in range(1, 9)]
    pts += [(-a, b) for a, b in reversed(pts)]
    tube([(a, -0.1, b) for a, b in pts], 0.017, red, 16)
    for a, b in pts[:1] + pts[-1:]:
        rod(a, -0.1, b - 0.09, 0.026, 0.09, mat("kapak", "111111", 0.4), n=20)
    tube([(-0.46, -0.32, H + 0.18), (0.46, -0.32, H + 0.18)], 0.011, cyan, 12)
    # wet ground
    g = mat("asfalt", "0c0e11", 0.62, b="14171b", scale=1.15, rough_b=0.03, bump=0.35, bump_scale=70, contrast=(0.42, 0.56))
    floor(g)
    box(0, -0.42, 0, 9, 0.5, 0.05, mat("esik", "23272d", 0.45, b="15181c", scale=4, rough_b=0.15, bump=0.15), 0.012)
    area((-4.6, -6.5, 5.2), (0, 0, 1.6), 3.5, 700, "7fa6dc")
    area((0.4, -7.5, 6.5), (0, 0, 1.2), 5, 420, "8fa3c4")
    area((3.2, -2.6, 0.5), (0.6, 0, 1.5), 1.0, 46, "ff3346")
    return W, H


# ------------------------------------------------------------------- Racon Manager
def racon():
    """The coffee house after closing time; a light is still on."""
    W, H = 1.84, 2.62
    world("0c0e0d", 0.4)
    plaster = mat("siva", "b9a274", 0.85, b="8c7445", scale=1.4, bump=0.25, bump_scale=9)
    paint = mat("yagli", "20483a", 0.36, b="16352b", scale=1.6, coat=0.25, bump=0.12, bump_scale=6)
    wall_with_hole(W + 0.3, H + 0.86, plaster)
    # painted dado and a wooden rail over it
    green = mat("dograma", "1f4a39", 0.38, b="143328", scale=2, coat=0.35, bump=0.07, bump_scale=24, wear="8f7a4e", stretch=(6, 6, 1))
    for q in (-1, 1):
        box(q * (W / 2 + 0.15 + 1.5), -0.012, -0.05, 3, 0.03, 1.25, paint, 0)
        box(q * (W / 2 + 0.15 + 1.5), -0.03, 1.2, 3, 0.06, 0.07, green, 0.012)
    # frame, transom bar
    for q in (-1, 1):
        box(q * (W / 2 + 0.085), 0.0, 0, 0.17, 0.26, H + 0.84, green, 0.012)
        box(q * (W / 2 + 0.085), -0.15, 0, 0.11, 0.06, H + 0.84, green, 0.012)
    box(0, 0, H, W, 0.2, 0.13, green, 0.012)
    box(0, -0.04, H + 0.74, W + 0.36, 0.34, 0.12, green, 0.015)
    # light inside, behind glass that has seen a lot of smoke
    pane = mat("buzlu", "f0c886", 0.42, glass=1, ior=1.3, bump=0.5, bump_scale=42)
    amber = mat("kehribar", "d58a2a", 0.3, glass=1, ior=1.35, bump=0.3, bump_scale=30)
    ruby = mat("yakut", "a3261f", 0.3, glass=1, ior=1.35, bump=0.3, bump_scale=30)
    wall_in = mat("ic", "e0b26a", 0.9)
    box(0, 2.3, -0.1, 6, 0.1, 4.6, wall_in, 0)
    # leaves
    for q in (-1, 1):
        cx = q * W / 4
        w = W / 2 - 0.012
        f = 0.105
        for dx in (-1, 1):
            box(cx + dx * (w / 2 - f / 2), 0, 0.015, f, 0.07, H - 0.02, green, 0.009)
        for zz, hh in ((0.015, 0.2), (0.9, 0.12), (H - 0.13, 0.12)):
            box(cx, 0, zz, w - 2 * f, 0.07, hh, green, 0.009)
        box(cx, 0.01, 0.2, w - 2 * f, 0.03, 0.72, green, 0)
        box(cx, -0.012, 0.29, w - 2 * f - 0.16, 0.04, 0.53, green, 0.022, 3)
        z0, z1 = 1.02, H - 0.13
        gw = w - 2 * f
        box(cx, 0.012, z0, gw, 0.012, z1 - z0, pane, 0)
        box(cx, 0, z0, 0.028, 0.05, z1 - z0, green, 0.006)
        for k in range(1, 4):
            box(cx, 0, z0 + (z1 - z0) * k / 4 - 0.014, gw, 0.05, 0.028, green, 0.006)
        # brass: long plate and a turned grip
        hx = q * 0.075
        box(hx, -0.04, 0.98, 0.05, 0.012, 0.42, brass(), 0.006)
        tube([(hx, -0.045, 1.08), (hx, -0.11, 1.08), (hx, -0.125, 1.13), (hx, -0.125, 1.26), (hx, -0.11, 1.31), (hx, -0.045, 1.31)], 0.0115, brass())
        box(q * (W / 2 - 0.3), -0.038, 0.03, 0.42, 0.006, 0.16, brass("tekme", rough=0.36), 0.002)
    # transom: coloured glass in an old pattern
    z0, h = H + 0.13, 0.61
    box(0, 0.02, z0, W, 0.012, h, amber, 0)
    for i in range(1, 6):
        box(-W / 2 + W * i / 6, 0, z0, 0.026, 0.05, h, green, 0.005)
    for i in range(6):
        cx = -W / 2 + W * (i + 0.5) / 6
        a, b = W / 12 * 0.68, h / 2 * 0.72
        prism([(cx, z0 + h / 2 - b), (cx + a, z0 + h / 2), (cx, z0 + h / 2 + b), (cx - a, z0 + h / 2)], 0.004, 0.014, ruby)
        for s1, s2 in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
            tube([(cx + s1 * a, 0, z0 + h / 2), (cx, 0, z0 + h / 2 + s2 * b)], 0.0065, green)
    # what is inside: two chairs' backs and a lamp, only as shapes
    dark = mat("golge", "1a0f08", 0.8)
    box(-0.5, 1.5, 0, 0.9, 0.5, 0.78, dark)
    box(0.55, 1.4, 0, 0.36, 0.05, 1.32, dark)
    box(-0.95, 1.35, 0, 0.34, 0.05, 1.3, dark)
    lamp((0.05, 1.2, 2.35), 150, "ffb45c", 0.12)
    area((0, 1.9, 3.2), (0, 0, 1.4), 1.6, 120, "ff9e44")
    # threshold and patterned cement tiles
    box(0, -0.12, 0, W + 0.5, 0.5, 0.045, marble("mermer", "8f8a80", "6e695f", "4d4a44", 2, 0.3), 0.012)
    tiles(-0.37)
    # a stool with a glass of tea
    st = wood("tabure", "5a3216", "3a1d0b", 0.42, 0.3)
    x, y = 1.42, -0.85
    for a in range(4):
        q = a * PI / 2 + PI / 4
        tube([(x + 0.15 * C(q), y + 0.15 * S(q), 0.47), (x + 0.2 * C(q), y + 0.2 * S(q), 0)], 0.014, st)
    turn([(0.001, 0.46), (0.185, 0.46), (0.19, 0.475), (0.185, 0.5), (0.001, 0.5)], st, (x, y, 0), 40)
    tea(x, y, 0.5)
    area((-4.2, -6.2, 4.8), (0.2, 0, 1.4), 2.2, 620, "ffdcae")
    area((5, -5, 3), (0.4, 0, 1.2), 1.6, 110, "9fc3ff")
    return W, H


def tiles(y0):
    """Cement tiles: a dark star on a light ground, worn by feet."""
    base = mat("karo", "8d8371", 0.42, b="6a6253", scale=3, rough_b=0.2, coat=0.15)
    ink, red = mat("karo2", "23282a", 0.4, b="33383a", scale=6, coat=0.15), mat("karo3", "7a2f22", 0.42, b="5c2118", scale=6, coat=0.15)
    box(0, y0 - 3.5, -0.03, 12, 7, 0.03, base, 0)
    t = 0.3
    vi, fi, vr, fr = [], [], [], []
    for i in range(-9, 9):
        for j in range(12):
            cx, cy = (i + 0.5) * t, y0 - (j + 0.5) * t
            k = len(vi)
            pts = []
            for q in range(16):
                a, r = q * PI / 8, t * (0.44 if q % 2 == 0 else 0.25)
                pts.append((cx + r * C(a), cy + r * S(a), 0.0012))
            vi += pts
            fi.append(tuple(range(k, k + 16)))
            k = len(vr)
            vr += [(cx + t * 0.13 * C(q * PI / 4), cy + t * 0.13 * S(q * PI / 4), 0.0024) for q in range(8)]
            fr.append(tuple(range(k, k + 8)))
    body("yildiz", vi, fi, ink)
    body("gobek", vr, fr, red)


def tea(x, y, z):
    glass = mat("bardak", "ffffff", 0.02, glass=1, ior=1.45)
    brew = mat("cay", "8c1f06", 0.02, glass=1, ior=1.33, emit=0.35, emit_color="b83208")
    plate = mat("tabak", "efe9dc", 0.2, coat=0.6)
    turn([(0.001, 0), (0.05, 0.001), (0.075, 0.014), (0.074, 0.017), (0.048, 0.006), (0.001, 0.005)], plate, (x, y, z), 48)
    k = 1.15
    o = [(0.022, 0.006), (0.03, 0.012), (0.034, 0.03), (0.027, 0.055), (0.026, 0.065), (0.034, 0.1)]
    turn([(a * k, b * k) for a, b in o] + [((a - 0.0022) * k, b * k) for a, b in reversed(o)], glass, (x, y, z), 48)
    turn([((a - 0.0026) * k, b * k) for a, b in o[:-1]] + [(0.0305 * k, 0.09 * k), (0.0001, 0.09 * k)], brew, (x, y, z), 48)


ALL = {}


def register(name, fn, **k):
    ALL[name] = (fn, k)


register("cete-savaslari", cete, exposure=0.35)
register("racon", racon, exposure=0.2)

if __name__ == "__main__":
    import kapilar2  # noqa: F401  (the other eight register themselves)

    who, size, samples, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    for name, (fn, k) in __import__("kapilar").ALL.items():
        if who not in ("hepsi", name):
            continue
        clean()
        w, h = fn()
        shoot(os.path.join(out, f"{name}.png"), size, samples, **k)
        print("KAPI", name, w, h, flush=True)
