from kapilar import *


# ------------------------------------------------------------------------ Apartman
def apartman():
    """The lift of the house: two brass leaves, green marble, a dial that has always been a floor behind."""
    W, H = 1.96, 2.72
    world("0b100e", 0.35)
    verde, kara = marble("verde", "0d2119", "1d4836", "8fae98", 1.5, 0.13, (0.488, 0.512)), marble("kara", "0f0f10", "24221e", "a08a5c", 1.4, 0.1, (0.488, 0.512))
    a = brass()
    pw = 1.02
    top = H + 0.36
    for q in (-1, 1):
        for i in range(3):
            x = q * (W / 2 + 0.3 + pw * (i + 0.5))
            o = box(x, 0.2, -0.1, pw - 0.012, 0.4, 5.6, verde, 0.004)
            o.location.y = 0.2
            box(x + q * pw / 2, -0.006, -0.1, 0.02, 0.03, 5.6, a, 0.003)
    box(0, 0.2, top, W + 0.6, 0.4, 3, verde, 0.004)
    for q in (-1, 1):
        box(q * (W / 2 + 0.3 + 1.5), -0.03, 0, 3, 0.07, 0.24, kara, 0.008)
        box(q * (W / 2 + 0.3 + 1.5), -0.04, 0.24, 3, 0.09, 0.022, a, 0.004)
    # stepped brass portal
    for k, (d, t) in enumerate(((0.1, 0.0), (0.2, -0.05), (0.3, -0.1))):
        for q in (-1, 1):
            box(q * (W / 2 + 0.05 + 0.1 * k), 0.06 + t / 2, 0, 0.096, 0.3 + t, H - 0.001 + 0.1 * k, a if k != 1 else kara, 0.006)
        box(0, 0.06 + t / 2, H + 0.0 + 0.1 * k, W + 0.2 * (k + 1), 0.3 + t, 0.096, a if k != 1 else kara, 0.006)
    # leaves: brushed brass, a fan of rays from the floor
    leaf = mat("kanat", "b98a3c", 0.3, 1, b="8a6226", scale=1.5, stretch=(30, 30, 0.6), rough_b=0.44, bump=0.03, contrast=(0.3, 0.7))
    line = brass("cizgi", rough=0.16, rough_b=0.22, b="e0b866")
    for q in (-1, 1):
        cx = q * W / 4
        box(cx, 0.05, 0.02, W / 2 - 0.006, 0.05, H - 0.02, leaf, 0.004)
        for i in range(9):
            t = i / 8
            x1, z1 = q * W / 2, 0.0
            ang = PI / 2 * (0.07 + 0.86 * t)
            L = min((W / 2 - 0.06) / max(1e-6, C(ang)) if C(ang) > 1e-3 else 9, (H - 0.62) / max(1e-6, S(ang)))
            x2, z2 = x1 - q * L * C(ang), z1 + L * S(ang)
            f = 0.2
            tube([(x1 - q * f * C(ang), 0.022, z1 + f * S(ang)), (x2, 0.022, z2)], 0.0085, line)
        box(cx, 0.022, H - 0.56, W / 2 - 0.1, 0.012, 0.014, line, 0.003)
        for i in range(8):
            box(q * (0.09 + i * (W / 2 - 0.18) / 7), 0.022, H - 0.5, 0.013, 0.012, 0.38, line, 0.003)
        ring(q * W / 2, 0.022, 0.0, 0.62, 0.008, line, "y", 40, 10, (PI / 2, PI) if q > 0 else (0, PI / 2))
        ring(q * W / 2, 0.022, 0.0, 0.2, 0.012, line, "y", 40, 10, (PI / 2, PI) if q > 0 else (0, PI / 2))
    # the light of the car between and under the leaves
    box(0, 0.3, 0, 0.012, 0.3, H, glow("aralik", "ffd79a", 14), 0)
    box(0, 0.3, 0.0, W, 0.3, 0.014, glow("alt", "ffd79a", 7), 0)
    # dial
    z = H + 0.62
    turn([(0.001, 0), (0.375, 0), (0.395, 0.02), (0.395, 0.05), (0.36, 0.06), (0.355, 0.045), (0.001, 0.045)], kara, (0, -0.0, z), 72, "y")
    ring(0, -0.055, z, 0.38, 0.018, a)
    ring(0, -0.05, z, 0.25, 0.005, a)
    mark = mat("isaret", "fff0cc", 0.4, emit=2.6, emit_color="ffd48a")
    for i in range(9):
        q = PI * (0.04 + 0.92 * i / 8)
        ball(0.315 * C(q), -0.052, z + 0.315 * S(q), 0.017, mark, 14)
    prism([(-0.014, z - 0.08), (0.014, z - 0.08), (0.007, z + 0.24), (-0.007, z + 0.24)], -0.066, 0.01, line).rotation_euler = (PI / 2, 0, 0)
    ball(0, -0.066, z, 0.03, a, 20)
    # call plate
    x = W / 2 + 0.3 + 0.42
    box(x, -0.02, 1.02, 0.13, 0.03, 0.3, a, 0.01)
    for k, on in ((1.1, False), (1.22, True)):
        turn([(0.03, 0), (0.03, 0.012), (0.001, 0.014)], mat(f"d{k}", "ffb347", 0.3, emit=9 if on else 0.0, emit_color="ff9a2e") if on else kara, (x, -0.035, k), 28, "y")
        ring(x, -0.036, k, 0.032, 0.0045, line, n=28, k=8)
    # two lamps
    opal = mat("opal", "ffe9c4", 0.35, emit=5.5, emit_color="ffcf90")
    for q in (-1, 1):
        x = q * (W / 2 + 0.3 + 0.46)
        turn([(0.001, 0), (0.05, 0.004), (0.06, 0.05), (0.062, 0.36), (0.05, 0.42), (0.001, 0.425)], opal, (x, -0.13, 2.12), 36)
        for h in (2.1, 2.54):
            rod(x, -0.13, h, 0.07, 0.022, a, n=36)
        box(x, -0.06, 2.2, 0.03, 0.14, 0.26, a, 0.006)
        lamp((x, -0.32, 2.33), 26, "ffc27a", 0.07)
    # floor: dark stone, brass inlay
    f = marble("zemin", "141311", "221f1a", "7c6a48", 0.7, 0.07)
    floor(f)
    for x in (-1.6, -0.8, 0, 0.8, 1.6):
        box(x, -4.5, -0.006, 0.014, 9, 0.0075, a, 0)
    for y in (-0.6, -1.4, -2.2):
        box(0, y, -0.006, 12, 0.014, 0.0076, a, 0)
    area((-3.8, -6.4, 4.8), (0, 0, 1.6), 2.6, 480, "ffe0b4", mirror=False)
    area((3.6, -7, 3.2), (0.4, 0, 1.2), 3.2, 200, "a9c4e8", mirror=False)
    area((-1.5, -7.6, 2.2), (0, 0, 1.4), 1.2, 60, "ffe6c4", 2.2)
    area((0, -6, 0.4), (0, 0, 2.4), 2.5, 60, "ffcf95")
    return W, H


# --------------------------------------------------------------------- HANEDANIAN
def cloth(w, h, at, m, folds=7, deep=0.05, seed=1, nx=120, nz=60, lean=0.0, gather=0.0):
    """A hanging cloth; at = (x of its middle, y, z of its foot)."""
    r = random.Random(seed)
    ph = [r.uniform(0, 6.28) for _ in range(6)]

    def p(u, v):
        d = 1 - v
        k = deep * (0.35 + 0.65 * d)
        y = k * (S(2 * PI * folds * u + ph[0]) + 0.45 * S(2 * PI * folds * 1.9 * u + ph[1] + d * 0.8) + 0.3 * S(2 * PI * folds * 0.45 * u + ph[2]))
        x = (u - 0.5) * w * (1 - gather * S(PI * min(1, d * 1.0)) ** 2 * 0.0) + lean * d * h
        return (at[0] + x + 0.012 * S(5 * v + ph[3]), at[1] + y, at[2] + v * h)

    return grid(nx, nz, p, m, thick=0.006)


def ram(cx, cz, s):
    """The ram's horn, the oldest mark on the tents of the steppe, drawn anew."""
    pts = []
    for q in (1, -1):
        side = []
        for i in range(26):
            t = i / 25
            a = -PI / 2 + t * 3.9
            R = s * (0.52 - 0.33 * t)
            side.append((q * (0.36 * s + R * C(a) * 0.8), 0.18 * s + R * S(a) + 0.12 * s))
        for i in range(25, -1, -1):
            t = i / 25
            a = -PI / 2 + t * 3.9
            R = s * (0.52 - 0.33 * t) - s * 0.13 * (1 - 0.55 * t)
            side.append((q * (0.36 * s + R * C(a) * 0.8), 0.18 * s + R * S(a) + 0.12 * s))
        pts.append([(cx + x, cz + z) for x, z in side])
    # head and foot of the mark: two lozenges, one above the other
    head = [(cx, cz - 0.45 * s), (cx + 0.42 * s, cz - 0.155 * s), (cx, cz + 0.13 * s), (cx - 0.42 * s, cz - 0.155 * s)]
    foot = [(cx, cz - 0.8 * s), (cx + 0.14 * s, cz - 0.64 * s), (cx, cz - 0.48 * s), (cx - 0.14 * s, cz - 0.64 * s)]
    return pts + [head, foot]


def hanedanian():
    """The Golden Tent: two hangings, a fire behind them, horse tails on the poles."""
    W, H = 1.9, 2.74
    world("0d1018", 0.5)
    felt = mat("kece", "6e1f1c", 0.95, b="541512", scale=5, bump=0.5, bump_scale=70, sheen=0.4)
    dark = mat("kece2", "2a1410", 0.95, b="1d0e0b", scale=5, bump=0.5, bump_scale=70, sheen=0.3)
    cream = mat("apl", "dcc79c", 0.9, b="c4ab7c", scale=7, bump=0.4, bump_scale=80, sheen=0.3)
    gold = brass("altin", a="d9a441", b="a87525", rough=0.24)
    # walls of the tent in broad seams
    for q in (-1, 1):
        cloth(3.0, 5.4, (q * (W / 2 + 0.2 + 1.5), 0.1, -0.3), dark, 5, 0.035, 3 + q, 130, 30)
    cloth(W + 0.8, 1.9, (0, 0.06, H + 0.02), dark, 3, 0.03, 9, 90, 20)
    # hangings
    side = mat("perde", "8a221c", 0.88, b="6a1713", scale=3, bump=0.35, bump_scale=110, sheen=0.55, stretch=(3, 3, 1))
    for q in (-1, 1):
        cloth(W / 2 + 0.05, H + 0.04, (q * (W / 4 + 0.006), -0.02, 0.02), side, 4.5, 0.034, 20 + q, 110, 90)
    # borders of the hangings follow the folds: rows of small lozenges
    def on(q, x, z):
        r = random.Random(20 + q)
        ph = [r.uniform(0, 6.28) for _ in range(6)]
        w, h = W / 2 + 0.05, H + 0.04
        u = (x - q * (W / 4 + 0.006)) / w + 0.5
        d = 1 - (z - 0.02) / h
        k = 0.034 * (0.35 + 0.65 * d)
        return -0.02 + k * (S(2 * PI * 4.5 * u + ph[0]) + 0.45 * S(2 * PI * 4.5 * 1.9 * u + ph[1] + d * 0.8) + 0.3 * S(2 * PI * 4.5 * 0.45 * u + ph[2])) - 0.009
    thread = mat("sim", "e2b04f", 0.34, 0.9, b="b27c2a", scale=9, bump=0.3, bump_scale=160)
    for q in (-1, 1):
        v, f = [], []
        def quad(x, z, a, b):
            k = len(v)
            for dx, dz in ((0, -b), (a, 0), (0, b), (-a, 0)):
                v.append((x + dx, on(q, x + dx, z + dz), z + dz))
            f.append((k, k + 1, k + 2, k + 3))
        for i in range(44):
            z = 0.12 + i * (H - 0.2) / 43
            quad(q * 0.075, z, 0.028, 0.026)
            quad(q * (W / 2 - 0.07), z, 0.024, 0.026)
        for row in range(5):
            for i in range(11):
                x = q * (0.13 + i * (W / 2 - 0.25) / 10)
                quad(x, 0.12 + row * 0.052, 0.03, 0.022)
        body("bordur", v, f, thread)
        for x0 in (0.118, 0.032):
            tube([(q * x0, on(q, q * x0, z) - 0.002, z) for z in [0.06 + k * (H - 0.08) / 40 for k in range(41)]], 0.0045, thread)
        # one large mark on each hanging
        for shape in ram(q * W / 4 + q * 0.02, 1.52, 0.3) + ram(q * W / 4 + q * 0.02, 0.86, 0.17) + ram(q * W / 4 + q * 0.02, 2.16, 0.17):
            pr = prism(shape, -0.082, 0.006, thread, 0.0015)
            pr.name = "isaret"
    # valance: a row of tongues with the same mark, a rope and tassels
    n = 7
    for i in range(n):
        x = -W / 2 - 0.14 + (W + 0.28) * (i + 0.5) / n
        w = (W + 0.28) / n * 0.96
        z = H + 0.14
        o = [(x - w / 2, z), (x - w / 2, z - 0.24), (x, z - 0.4), (x + w / 2, z - 0.24), (x + w / 2, z)]
        prism(o, -0.16, 0.012, cream if i % 2 == 0 else felt, 0.002)
        for shape in ram(x, z - 0.17, 0.105):
            prism(shape, -0.17, 0.006, felt if i % 2 == 0 else thread, 0.001)
        ball(x, -0.165, z - 0.42, 0.02, gold, 16)
        turn([(0.012, 0), (0.026, -0.015), (0.03, -0.09), (0.02, -0.1)], thread, (x, -0.165, z - 0.44), 16)
    beam = wood("kiris", "4a2a14", "2c170a", 0.4, 0.4, "x")
    rod(0, -0.17, H + 0.18, 0.05, W + 1.05, beam, "x")
    for q in (-1, 1):
        ball(q * (W / 2 + 0.53), -0.17, H + 0.18, 0.075, gold, 24)
        for k in range(5):
            ring(q * (0.2 + k * 0.2), -0.17, H + 0.18, 0.052, 0.01, gold, "x", 24, 8)
    # poles with horse tails
    hair = mat("kil", "1a120d", 0.6, b="2c1f16", scale=20)
    for q in (-1, 1):
        x = q * (W / 2 + 0.36)
        rod(x, -0.3, 0, 0.038, 3.02, beam)
        for z in (0.5, 1.4, 2.62):
            turn([(0.04, -0.03), (0.052, -0.02), (0.052, 0.02), (0.04, 0.03)], gold, (x, -0.3, z), 24)
        turn([(0.03, 0), (0.075, 0.03), (0.09, 0.08), (0.06, 0.14), (0.02, 0.17), (0.03, 0.2), (0.012, 0.3), (0.001, 0.36)], gold, (x, -0.3, 3.0), 32)
        r = random.Random(7 + q)
        for _ in range(150):
            a, d = r.uniform(0, 2 * PI), r.uniform(0.3, 1)
            L = r.uniform(0.55, 0.78)
            pts = [(x + 0.05 * C(a) * d, -0.3 + 0.05 * S(a) * d, 2.98)]
            for t in range(1, 7):
                u = t / 6
                pts.append((x + (0.05 + 0.055 * S(PI * u) * d) * C(a) + 0.02 * S(3 * u + a), -0.3 + (0.05 + 0.055 * S(PI * u) * d) * S(a), 2.98 - L * u))
            tube(pts, 0.0032, hair, 8)
        lamp((q * (W / 2 + 0.75), -0.9, 0.3), 30, "ff8a3c", 0.1)
        # fire bowls
        bx = q * (W / 2 + 0.78)
        iron = mat("demir", "24211f", 0.5, 0.8, b="14110f", scale=8)
        turn([(0.03, 0), (0.05, 0.02), (0.03, 0.3), (0.05, 0.36), (0.17, 0.44), (0.2, 0.5), (0.185, 0.5), (0.05, 0.42), (0.001, 0.42)], iron, (bx, -0.62, 0), 36)
        for k in range(16):
            a, d = r.uniform(0, 6.28), r.uniform(0, 0.12)
            ball(bx + d * C(a), -0.62 + d * S(a), 0.485 + r.uniform(0, 0.03), r.uniform(0.022, 0.04), glow(f"kor{q}{k}", r.choice(("ff4a0c", "e8380a", "ff6a18")), r.uniform(1.2, 5)), 10)
        fire(bx, -0.64, 0.5, 0.115, 3 + q)
        lamp((bx, -0.62, 0.78), 55, "ff8f3a", 0.14)
    # what burns inside
    box(0, 0.7, 0, W, 0.02, H, glow("ates", "ff9b3d", 5.5), 0)
    # beaten earth and a runner that leads in
    earth = mat("toprak", "3a2a1c", 0.95, b="22180f", scale=4, bump=0.7, bump_scale=26)
    floor(earth)
    rug = mat("hali", "4a100d", 0.98, b="340a08", scale=8, bump=0.5, bump_scale=140)
    box(0, -2.1, 0, 1.5, 4.2, 0.018, rug, 0.006)
    for q in (-1, 1):
        for k in range(30):
            y = -0.1 - k * 0.14
            body("s", [(q * 0.62, y, 0.02), (q * 0.62 + 0.05, y - 0.06, 0.02), (q * 0.62, y - 0.12, 0.02), (q * 0.62 - 0.05, y - 0.06, 0.02)], [(0, 3, 2, 1)], cream)
        box(q * 0.5, -2.1, 0.018, 0.018, 4.2, 0.002, thread, 0)
    area((-4.6, -6, 5.4), (0, 0, 1.7), 2.4, 640, "ffdfb8")
    area((5, -4.6, 4.2), (0.3, 0, 1.5), 2.2, 300, "7fa0e0")
    return W, H


register("apartman", apartman, exposure=0.1)
register("hanedanian", hanedanian, exposure=0.15)


# ------------------------------------------------------------------ FETRET 1402-1413
def star(n, R, r0, rot=0.0):
    pts = []
    for i in range(2 * n):
        a, q = rot + PI * i / n, R if i % 2 == 0 else r0
        pts.append((q * C(a), q * S(a)))
    return pts


def clip_poly(poly, x0, x1, z0, z1):
    """A convex-ish outline cut to a rectangle."""
    def cut(p, inside, meet):
        out = []
        for i in range(len(p)):
            a, b = p[i - 1], p[i]
            if inside(b):
                if not inside(a):
                    out.append(meet(a, b))
                out.append(b)
            elif inside(a):
                out.append(meet(a, b))
        return out
    def mx(x):
        return lambda a, b: (x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]))
    def mz(z):
        return lambda a, b: (a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]), z)
    for ins, meet in ((lambda p: p[0] >= x0, mx(x0)), (lambda p: p[0] <= x1, mx(x1)), (lambda p: p[1] >= z0, mz(z0)), (lambda p: p[1] <= z1, mz(z1))):
        if not poly:
            return []
        poly = cut(poly, ins, meet)
    return poly


def fetret():
    """The door of the council: interlaced wood in a stone portal, one torch burning, snow in the corners."""
    W, H, spring = 1.96, 2.98, 1.86
    world("0e1624", 0.6)
    stone = mat("tas", "8c8474", 0.85, b="655e50", scale=1.6, bump=0.45, bump_scale=16, coat=0)
    stone2 = mat("tas2", "9a917e", 0.82, b="736a59", scale=2.2, bump=0.35, bump_scale=22)
    out = arch(W + 0.24, spring, H - spring + 0.14, 24, -0.4)
    # ashlar wall with the opening cut out
    wide = [(-4.6, -0.4), (-4.6, 5.6), (4.6, 5.6), (4.6, -0.4)]
    prism(wide[:1] + wide[1:], 0.35, 0.7, stone, holes=[out])
    mortar = mat("derz", "37322a", 0.95)
    r = random.Random(2)
    # the joints end under the mouldings: none crosses the opening
    side = [(x, z) for x, z in out if x > 0]
    edge = lambda z: max((x for (x, z0), (_, z1) in zip(side, side[1:]) if z1 <= z <= z0), default=0) + 0.12 if z < H + 0.14 else 0
    for j in range(13):
        z = -0.06 + j * 0.36
        near = edge(z)
        for q in (-1, 1) if j else ():
            box(q * (near + 4.6) / 2, -0.0035, z - 0.004, 4.6 - near, 0.012, 0.009, mortar, 0)
        for i in range(-6, 7):
            x = i * 0.74 + (0.37 if j % 2 else 0) + r.uniform(-0.05, 0.05)
            foot = next((z + k * 0.03 for k in range(13) if abs(x) > edge(z + k * 0.03)), z + 0.36)
            if foot < z + 0.36:
                box(x, -0.0035, foot, 0.009, 0.012, z + 0.36 - foot, mortar, 0)
    # stepped mouldings that follow the arch
    for k in range(4):
        a = arch(W + 0.24 + 0.2 * (k + 1), spring, H - spring + 0.14 + 0.115 * (k + 1), 24, -0.02)
        b = arch(W + 0.24 + 0.2 * k, spring, H - spring + 0.14 + 0.115 * k, 24, -0.02)
        prism(a + list(reversed(b)), -0.03 - 0.028 * (k if k % 2 else k + 1.4), 0.16, stone2 if k % 2 else stone, 0.012)
    # rope moulding
    a = arch(W + 0.24 + 0.52, spring, H - spring + 0.14 + 0.3, 30, 0.0)
    for i, (x, z) in enumerate(a):
        if i in (0, len(a) - 1):
            for q in range(26):
                ball(x, -0.15, q * spring / 26 + 0.03, 0.026, stone2, 10)
        else:
            ball(x, -0.15, z, 0.026, stone2, 10)
    # carved bosses on both shoulders
    for q in (-1, 1):
        cx, cz = q * 1.42, 2.98
        turn([(0.001, 0.06), (0.05, 0.06), (0.07, 0.04), (0.2, 0.045), (0.23, 0.06), (0.26, 0.04), (0.265, 0)], stone2, (cx, -0.004, cz), 60, "y").rotation_euler = (PI / 2, 0, 0)
        for i in range(12):
            t = 2 * PI * i / 12
            ball(cx + 0.14 * C(t), -0.05, cz + 0.14 * S(t), 0.026, stone2, 10)
        prism([(cx + x, cz + z) for x, z in star(8, 0.075, 0.035)], -0.066, 0.02, stone2, 0.004)
    # the leaves
    walnut = wood("ceviz", "5b3218", "2f170a", 0.38, 0.35, "z", 0.1)
    walnut2 = wood("ceviz2", "7a4722", "47260f", 0.36, 0.35, "x", 0.08)
    ivory = mat("kemik", "d9c69c", 0.4, b="b89f70", scale=12)
    box(0, 0.2, 0, W + 0.1, 0.06, H + 0.1, walnut, 0)
    g = 0.46
    for q in (-1, 1):
        x0, x1 = (0.012, W / 2) if q > 0 else (-W / 2, -0.012)
        for xx in (x0 + 0.045 if q > 0 else x1 - 0.045, x1 - 0.045 if q > 0 else x0 + 0.045):
            box(xx, 0.15, 0, 0.09, 0.07, H, walnut, 0.006)
        ix0, ix1 = min(x0, x1) + 0.09, max(x0, x1) - 0.09
        for foot, top in ((0, 0.1), (0.62, 0.74), (2.2, 2.32), (2.9, 3)):
            box((ix0 + ix1) / 2, 0.15, foot, ix1 - ix0, 0.07, top - foot, walnut, 0.006)
        for z0, z1 in ((0.1, 0.62), (0.74, 2.2), (2.32, 2.9)):
            # interlaced stars: ten points, kites between them
            cw = (ix1 - ix0) / 2
            nz = max(1, round((z1 - z0) / cw))
            ch = (z1 - z0) / nz
            for i in range(3):
                for j in range(2 * nz + 1):
                    if (i + j) % 2:
                        continue
                    cx, cz = ix0 + cw * i, z0 + ch * j / 1.0 if False else z0 + ch * j / 2 * 2 / 2
                    s = min(cw, ch)
                    big = clip_poly([(cx + x, cz + z) for x, z in star(10, s * 0.33, s * 0.2, PI / 10)], ix0, ix1, z0, z1)
                    if len(big) > 2:
                        prism(big, 0.143, 0.03, walnut2, 0.004)
                    small = clip_poly([(cx + x, cz + z) for x, z in star(10, s * 0.13, s * 0.08, PI / 10)], ix0, ix1, z0, z1)
                    if len(small) > 2:
                        prism(small, 0.124, 0.02, ivory, 0.002)
                    for k in range(10):
                        a = PI / 10 + 2 * PI * k / 10
                        kite = [(0.36, 0), (0.45, 0.075), (0.62, 0), (0.45, -0.075)]
                        pts = clip_poly([(cx + s * (u * C(a) - w * S(a)), cz + s * (u * S(a) + w * C(a))) for u, w in kite], ix0, ix1, z0, z1)
                        if len(pts) > 2:
                            prism(pts, 0.146, 0.026, walnut, 0.003)
    iron = mat("dovme", "3a3733", 0.42, 0.9, b="211f1c", scale=9, bump=0.2, bump_scale=40)
    gold = brass("tombak", a="cf9b45", b="8a5f22")
    for q in (-1, 1):
        x = q * 0.2
        turn([(0.001, 0.05), (0.03, 0.05), (0.045, 0.03), (0.1, 0.02), (0.115, 0)], gold, (x, 0.115, 1.42), 40, "y")
        for i in range(8):
            ball(x + 0.09 * C(i * PI / 4), 0.09, 1.42 + 0.09 * S(i * PI / 4), 0.012, gold, 10)
        ring(x, 0.045, 1.33, 0.092, 0.013, iron, "y", 48, 12)
        for z in (0.3, 1.02, 1.9, 2.55):
            for i in range(5):
                ball(q * (W / 2 - 0.045), 0.112, z - 0.12 + i * 0.06, 0.013, iron, 10)
    # light in the seam
    box(0, 0.16, 0, 0.012, 0.02, H, glow("aralik", "ffb65a", 16), 0)
    # one torch burns, the other is out
    for q in (-1, 1):
        x = q * 1.62
        ring(x, -0.13, 1.78, 0.07, 0.012, iron, "z", 28, 8)
        box(x, -0.05, 1.74, 0.03, 0.18, 0.03, iron, 0.004)
        turn([(0.022, 0), (0.03, 0.3), (0.055, 0.42), (0.06, 0.5), (0.001, 0.5)], wood(f"mesale{q}", "3a2412", "1e1208", 0.7, 0), (x, -0.13, 1.46), 24)
    fire(-1.62, -0.13, 1.93, 0.075, 9)
    lamp((-1.62, -0.34, 2.12), 120, "ff9a45", 0.09)
    # steps, paving, a little snow blown into the corners
    box(0, -0.22, -0.02, W + 1.3, 0.7, 0.12, stone2, 0.02)
    pave = mat("kaldirim", "5c574d", 0.8, b="403c34", scale=2.4, bump=0.5, bump_scale=9, rough_b=0.5)
    floor(pave)
    snow = mat("kar", "dfe8f4", 0.7, b="c2cfe2", scale=6, bump=0.3, bump_scale=30)
    for q in (-1, 1):
        for i in range(10):
            ball(q * (1.75 + 0.16 * i), -0.18 - 0.05 * (i % 3), -0.05, 0.16 + 0.05 * (i % 4), snow, 20, 0.62)
        grid(40, 4, lambda u, v, q=q: (q * (1.45 + 1.6 * u), -0.02 - 0.34 * v, 0.115 * (1 - v) * (0.55 + 0.45 * S(7 * u)) * min(1, 5 * u) - 0.01), snow)
    r = random.Random(12)
    flake = glow("tane", "dce8ff", 0.9)
    for _ in range(110):
        y = r.uniform(-5.5, -0.4)
        ball(r.uniform(-2.3, 2.3), y, r.uniform(-0.2, 3.9), r.uniform(0.0035, 0.0075), flake, 6)
    area((4.6, -6, 5.6), (0, 0, 1.6), 2.6, 430, "9fbaf0")
    area((-1.6, -7.5, 3.4), (0, 0, 1.4), 2.6, 330, "e4d6c0")
    return W, H


# ---------------------------------------------------------------------- ADDICTED
def addicted():
    """A padded club door. Everything there is to see of the other side is a round window."""
    W, H = 1.72, 2.84
    world("0b0712", 0.5)
    wall = mat("duvar", "1c122b", 0.55, b="130b1f", scale=2.4, bump=0.18, bump_scale=30)
    wall_with_hole(W + 0.2, H + 0.1, wall)
    chrome = mat("krom", "c9c2d6", 0.14, 1, b="8f86a2", scale=6, rough_b=0.26)
    dark = mat("kasa", "15101e", 0.3, 0.4, coat=0.5)
    for q in (-1, 1):
        box(q * (W / 2 + 0.05), -0.05, 0, 0.1, 0.24, H + 0.1, dark, 0.012)
        box(q * (W / 2 + 0.105), -0.09, 0, 0.018, 0.2, H + 0.11, chrome, 0.004)
        for k in range(3):  # fluted pilasters
            box(q * (W / 2 + 0.32 + 0.17 * k), -0.03, -0.05, 0.11, 0.1, 5, wall, 0.045, 4)
    box(0, -0.05, H, W + 0.2, 0.24, 0.1, dark, 0.012)
    box(0, -0.09, H + 0.1, W + 0.23, 0.2, 0.018, chrome, 0.004)
    # quilted leather
    hide = mat("deri", "3a1030", 0.34, b="2a0a24", scale=3, coat=0.25, bump=0.16, bump_scale=120, rough_b=0.46)
    cz, R = 1.76, 0.36
    dx, dz = 0.215, 0.29

    def quilt(u, v):
        x, z = (u - 0.5) * (W - 0.02), 0.02 + v * (H - 0.03)
        a, b = x / dx, (z - cz) / dz
        p, q = (a + b) / 2, (a - b) / 2
        fp, fq = abs(p - round(p)), abs(q - round(q))
        d = min(1, (fp * 2) ** 0.55) * min(1, (fq * 2) ** 0.55)
        e = min(1, min(x + W / 2, W / 2 - x, z, H - z) / 0.05)
        near = max(0.0, min(1.0, (math.hypot(x, z - cz) - R) / 0.09))
        return (x, 0.03 - 0.075 * d * min(1, max(0, e)) ** 0.5 * near ** 0.6 - 0.004, z)

    grid(300, 460, quilt, hide)
    btn = mat("dugme", "5a1a4a", 0.25, coat=0.5)
    for i in range(-5, 6):
        for j in range(-8, 6):
            if (i + j) % 2:
                continue
            x, z = i * dx, cz + j * dz
            if abs(x) < W / 2 - 0.05 and 0.06 < z < H - 0.05 and math.hypot(x, z - cz) > R + 0.09:
                ball(x, 0.022, z, 0.017, btn, 16, 1)
    # the window
    turn([(R - 0.035, 0.0), (R - 0.035, 0.075), (R - 0.01, 0.1), (R + 0.035, 0.1), (R + 0.062, 0.07), (R + 0.066, 0.0)], chrome, (0, 0.02, cz), 96, "y")
    for i in range(12):
        a = 2 * PI * i / 12 + PI / 12
        ball(0.013 * 0 + (R + 0.012) * C(a), -0.083, cz + (R + 0.012) * S(a), 0.0115, chrome, 12)
    iris(0, cz, R)
    ring(0, -0.045, cz, R + 0.105, 0.0105, glow("halka", "ff3fae", 20), "y", 110, 12)
    # push plate, bar, kick plate
    box(0, -0.052, 1.0, 0.5, 0.012, 0.2, chrome, 0.006)
    box(0, -0.055, 0.05, W - 0.16, 0.012, 0.24, chrome, 0.004)
    # two tubes that fade upwards on the walls
    for q in (-1, 1):
        x = q * (W / 2 + 0.78)
        rod(x, -0.09, 0.35, 0.0125, 2.75, glow(f"boru{q}", "8a4dff" if q < 0 else "ff3fae", 13), n=20)
    f = mat("zemin", "0a0710", 0.05, b="140c1e", scale=1.6, coat=1, rough_b=0.16)
    floor(f)
    box(0, -0.1, 0, W + 0.5, 0.42, 0.03, dark, 0.008)
    area((-3.8, -6.4, 3.4), (0, 0, 1.5), 1.6, 330, "b59cff")
    area((4.4, -5.6, 2.8), (0.2, 0, 1.4), 1.6, 260, "ff8ccf")
    area((0, -7, 6), (0, 0, 1.2), 3, 190, "d8d0ff", mirror=False)
    return W, H


def iris(cx, cz, R):
    """An eye made of light: threads of colour round a black pupil."""
    m = bpy.data.materials.new("iris")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    new, wire = nt.nodes.new, nt.links.new
    tc, sep = new("ShaderNodeTexCoord"), new("ShaderNodeSeparateXYZ")
    wire(tc.outputs["Object"], sep.inputs[0])
    at = new("ShaderNodeMath")
    at.operation = "ARCTAN2"
    wire(sep.outputs[1], at.inputs[0])
    wire(sep.outputs[0], at.inputs[1])
    ln = new("ShaderNodeVectorMath")
    ln.operation = "LENGTH"
    wire(tc.outputs["Object"], ln.inputs[0])
    dv = new("ShaderNodeMath")
    dv.operation = "DIVIDE"
    dv.inputs[1].default_value = R
    wire(ln.outputs["Value"], dv.inputs[0])
    # noise in polar space: long threads. cos and sin of the angle keep the seam closed
    co, si = new("ShaderNodeMath"), new("ShaderNodeMath")
    co.operation, si.operation = "COSINE", "SINE"
    wire(at.outputs[0], co.inputs[0])
    wire(at.outputs[0], si.inputs[0])
    cb = new("ShaderNodeCombineXYZ")
    wire(co.outputs[0], cb.inputs[0])
    wire(si.outputs[0], cb.inputs[1])
    sc = new("ShaderNodeMath")
    sc.operation = "MULTIPLY"
    sc.inputs[1].default_value = 0.32
    wire(dv.outputs[0], sc.inputs[0])
    wire(sc.outputs[0], cb.inputs[2])
    n = new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value, n.inputs["Detail"].default_value, n.inputs["Roughness"].default_value = 13, 10, 0.72
    wire(cb.outputs[0], n.inputs["Vector"])
    th = new("ShaderNodeMapRange")
    th.inputs["From Min"].default_value, th.inputs["From Max"].default_value = 0.36, 0.7
    wire(n.outputs["Fac"], th.inputs["Value"])
    ramp = new("ShaderNodeValToRGB")
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = 0.36, lin("ffb3dc")
    e[1].position, e[1].color = 1.0, lin("1a0838")
    for p, c in ((0.46, "ff4fb4"), (0.66, "a336e8"), (0.86, "4a1ba6")):
        q = e.new(p)
        q.color = lin(c)
    wire(dv.outputs[0], ramp.inputs[0])
    bright = new("ShaderNodeValToRGB")
    e = bright.color_ramp.elements
    e[0].position, e[0].color = 0.31, (0, 0, 0, 1)
    e[1].position, e[1].color = 1.0, (0.12, 0.12, 0.12, 1)
    for p, c in ((0.35, 1.0), (0.6, 0.75), (0.88, 0.5)):
        q = e.new(p)
        q.color = (c, c, c, 1)
    wire(dv.outputs[0], bright.inputs[0])
    st = new("ShaderNodeMath")
    st.operation = "MULTIPLY_ADD"
    st.inputs[1].default_value, st.inputs[2].default_value = 1.5, 0.22
    wire(th.outputs[0], st.inputs[0])
    po = new("ShaderNodeMath")
    po.operation = "MULTIPLY"
    wire(st.outputs[0], po.inputs[0])
    wire(bright.outputs[0], po.inputs[1])
    am = new("ShaderNodeMath")
    am.operation = "MULTIPLY"
    am.inputs[1].default_value = 5.5
    wire(po.outputs[0], am.inputs[0])
    em, ou = new("ShaderNodeEmission"), new("ShaderNodeOutputMaterial")
    wire(ramp.outputs[0], em.inputs["Color"])
    wire(am.outputs[0], em.inputs["Strength"])
    wire(em.outputs[0], ou.inputs[0])
    turn([(0.0001, 0), (R, 0)], m, (cx, 0.0, cz), 96, "y")
    # a pane in front of it
    turn([(0.0001, 0.02), (R * 0.5, 0.017), (R, 0.0)], mat("cam", "ffffff", 0.02, glass=1, ior=1.12), (cx, -0.03, cz), 96, "y")


register("fetret", fetret, exposure=0.2)
register("addicted", addicted, exposure=0.15)


# ---------------------------------------------------------------- SOCIAL ENGINE
def writing(text, x, z, y, size, m, font=None, depth=0.004, space=1.0, align="CENTER"):
    cu = bpy.data.curves.new("yazi", "FONT")
    cu.body, cu.size, cu.extrude, cu.align_x, cu.align_y, cu.space_character = text, size, depth, align, "CENTER", space
    if font:
        cu.font = bpy.data.fonts.load(font)
    cu.materials.append(m)
    o = link(bpy.data.objects.new("yazi", cu))
    o.location, o.rotation_euler = (x, y, z), (PI / 2, 0, 0)
    return o


def rounded(w, h, r, cx=0.0, z0=0.0, n=8, top_only=False):
    pts = []
    for px, pz, a0 in ((w / 2 - r, r, -PI / 2), (w / 2 - r, h - r, 0), (-w / 2 + r, h - r, PI / 2), (-w / 2 + r, r, PI)):
        if top_only and pz == r:
            pts.append((cx + (w / 2 if px > 0 else -w / 2), z0))
            continue
        for i in range(n + 1):
            a = a0 + PI / 2 * i / n
            pts.append((cx + px + r * C(a), z0 + pz + r * S(a)))
    return pts


FONT = os.environ.get("KAPAK_FONT", "")


def social():
    """The last tram: two glass leaves, the city's lights lying on the paint."""
    W, H = 1.72, 2.72
    world("100b22", 0.7)
    paint = mat("boya", "3f2a78", 0.16, b="352268", scale=0.8, coat=1)
    cream = mat("krem", "e9dcc0", 0.2, b="dccdb0", scale=0.9, coat=1)
    rubber = mat("lastik", "0b0b0e", 0.6)
    alu = mat("alu", "b9bcc8", 0.28, 1, b="8d909e", scale=12, stretch=(1, 1, 24), rough_b=0.4)
    glass = mat("cam", "ffffff", 0.03, glass=1, ior=1.1)
    door_y = -0.035
    # side of the tram: violet below, cream band, violet roof edge
    hole = rounded(W + 0.12, H + 0.06, 0.16, 0, -0.02)
    def skin(z0, z1, m, y=0.06, d=0.1):
        for q in (-1, 1):
            box(q * (W / 2 + 0.06 + 2), y, z0, 4, d, z1 - z0, m, 0.0)
    prism([(-5, -0.3), (-5, 1.02), (5, 1.02), (5, -0.3)], 0.05, 0.1, paint, 0, holes=[clip_poly(hole, -5, 5, -0.3, 1.0199)]) if False else None
    skin(-0.02, 1.04, paint)
    skin(1.075, 2.3, cream)
    skin(2.335, 5.2, paint)
    skin(1.04, 1.075, alu, 0.045, 0.1)
    skin(2.3, 2.335, alu, 0.045, 0.1)
    box(0, 0.06, H + 0.05, W + 0.14, 0.1, 3, paint, 0)
    # windows left and right with warm and cold light in them
    for q in (-1, 1):
        cx = q * (W / 2 + 0.06 + 0.86)
        prism(rounded(1.32, 0.98, 0.12, cx, 1.2), 0.004, 0.02, rubber, 0.004)
        prism(rounded(1.26, 0.92, 0.1, cx, 1.23), -0.004, 0.012, mat(f"pencere{q}", "120d22", 0.04, coat=1), 0.002)
        prism(rounded(1.26, 0.92, 0.1, cx, 1.23), -0.0045, 0.012, mat(f"isikli{q}", "ffcf96" if q > 0 else "9fb7ff", 0.05, emit=0.55, emit_color="ffb870" if q > 0 else "8aa4ff", alpha=0.5), 0.002)
    # opening: rubber lip, dark well, lit inside
    prism(rounded(W + 0.16, H + 0.08, 0.17, 0, -0.03), -0.0, 0.06, rubber, 0.012, holes=[rounded(W + 0.02, H + 0.01, 0.11, 0, 0.0)])
    box(0, 1.6, -0.1, 5, 0.05, 4.5, mat("arka", "2a2350", 0.6, b="1d1840", scale=2), 0)
    for q in (-1, 1):
        rod(q * 0.34, 0.55, -0.1, 0.017, 4, brass("boru", rough=0.2), n=20)
    for k in range(3):
        box(-0.55 + 0.55 * k, 1.35, 0, 0.42, 0.3, 0.95, mat(f"koltuk{k}", "5a3fb0", 0.7, b="40297f", scale=9), 0.05, 4)
    box(0, 0.8, 2.62, 2.4, 0.5, 0.03, glow("tavan", "fff0d8", 7), 0)
    o = lamp((0, 0.7, 2.3), 60, "ffe6c0", 0.2)
    o.visible_camera = o.visible_glossy = o.visible_transmission = False
    area((0, 0.9, 2.55), (0, 1.2, 0), 1.6, 50, "ffe6c0")
    # leaves
    for q in (-1, 1):
        cx, w = q * W / 4, W / 2 - 0.008
        prism(rounded(w, H - 0.02, 0.09, cx, 0.01), door_y, 0.05, paint, 0.007, holes=[rounded(w - 0.19, H - 0.5, 0.1, cx + q * 0.012, 0.36)])
        prism(rounded(w - 0.16, H - 0.47, 0.11, cx + q * 0.012, 0.345), door_y - 0.004, 0.05, rubber, 0.006, holes=[rounded(w - 0.215, H - 0.525, 0.09, cx + q * 0.012, 0.3725)])
        box(cx + q * 0.012, door_y, 0.36, w - 0.19, 0.008, H - 0.5, glass, 0)
        box(q * 0.012, door_y, 0.02, 0.022, 0.062, H - 0.04, rubber, 0.008)
        tube([(q * 0.115, door_y - 0.03, 1.02), (q * 0.115, door_y - 0.085, 1.05), (q * 0.115, door_y - 0.085, 1.47), (q * 0.115, door_y - 0.03, 1.5)], 0.013, brass("tutamak", rough=0.18))
        # painted stripe that runs through the whole tram
        box(cx, door_y - 0.027, 0.2, w - 0.03, 0.004, 0.035, cream, 0.001)
    skin(0.2, 0.235, cream, 0.004, 0.012)
    # button ring, lit
    turn([(0.04, 0), (0.04, 0.014), (0.001, 0.016)], glow("dugme", "39ffb0", 5), (W / 2 + 0.2, 0.004, 1.13), 36, "y")
    ring(W / 2 + 0.2, 0.0, 1.13, 0.046, 0.008, alu, n=36)
    # where it goes
    prism(rounded(1.5, 0.3, 0.05, 0, H + 0.17), -0.0, 0.05, rubber, 0.008)
    prism(rounded(1.42, 0.22, 0.03, 0, H + 0.21), -0.026, 0.01, glow("tabela", "ffb648", 1.4), 0.002)
    writing("DARAMCIK", 0, H + 0.322, -0.034, 0.185, mat("harf", "1a1206", 0.5), FONT or None, 0.002, 1.12)
    # step and platform
    box(0, -0.13, -0.05, W + 0.2, 0.26, 0.05, alu, 0.008)
    box(0, -0.2, -0.004, W + 0.1, 0.05, 0.008, mat("sari", "ffc531", 0.5, emit=0.25), 0.002)
    ground = mat("peron", "15131f", 0.42, b="0d0c15", scale=1.3, rough_b=0.04, bump=0.25, bump_scale=60, contrast=(0.4, 0.58))
    box(0, -4.32, -0.2, 14, 8, 0.12, ground, 0)
    box(0, -0.36, -0.2, 14, 0.12, 0.13, mat("kenar", "4a4658", 0.5, b="343142", scale=6), 0.01)
    # the city, only as light on glass and paint
    r = random.Random(8)
    for x, z, sx, sz, c, p in ((-3.6, 3.7, 0.16, 1.9, "ff4fd0", 60), (-3.1, 3.2, 0.1, 1.1, "ff9ae6", 24), (-2.2, 4.5, 0.9, 0.12, "49c8ff", 40), (-1.4, 5.0, 0.5, 0.1, "49c8ff", 20), (2.3, 4.2, 0.14, 1.6, "ffae42", 46), (2.75, 3.8, 0.1, 0.8, "ffd08a", 18), (4.3, 3.0, 0.12, 2.0, "8c5cff", 50), (1.0, 5.3, 1.1, 0.12, "ff5a7a", 36), (3.6, 5.0, 0.5, 0.09, "7cf0ff", 18)):
        area((x * 1.25, -6.2, z), (0, 0, 1.4), sx, p, c, sz)
    for _ in range(46):  # lit windows across the street
        x, z = r.uniform(-7, 7), r.uniform(1.4, 7.6)
        body("p", [(x, -9.5, z), (x + 0.16, -9.5, z), (x + 0.16, -9.5, z + 0.22), (x, -9.5, z + 0.22)], [(0, 1, 2, 3)], glow("kpencere", r.choice(("ffd59a", "ffe7c4", "b9c8ff", "ffb46a")), r.uniform(2, 7))).visible_camera = False
    area((-3.4, -6.8, 5), (0, 0, 1.4), 2.4, 330, "c9bfff", mirror=False)
    area((3.4, -6.8, 3), (0, 0, 1.4), 2.4, 160, "ffd9c0", mirror=False)
    return W, H


# -------------------------------------------------------------------------- TC SIM
def tcsim():
    """The front door of a flat, third floor: number 31, the stair light about to go out."""
    W, H = 1.3, 2.62
    world("0f1210", 0.4)
    top = mat("ust", "d6cba9", 0.7, b="c2b58f", scale=1.6, bump=0.22, bump_scale=60)
    low = mat("alt", "3f7567", 0.24, b="356458", scale=1.2, coat=0.45, bump=0.16, bump_scale=40)
    line = mat("cizgi", "1f3a33", 0.4)
    wall_with_hole(W + 0.22, H + 0.11, top)
    for q in (-1, 1):
        box(q * (W / 2 + 0.11 + 2), -0.006, -0.05, 4, 0.02, 1.42, low, 0)
        box(q * (W / 2 + 0.11 + 2), -0.009, 1.37, 4, 0.02, 0.022, line, 0)
        box(q * (W / 2 + 0.11 + 2), -0.02, -0.05, 4, 0.05, 0.17, marble("supur", "6e6a62", "57534c", "8b867b", 2, 0.35), 0.006)
    steel = mat("kasa", "6a4a30", 0.35, 0.2, b="543822", scale=3, coat=0.35)
    veneer = wood("kaplama", "7d4a26", "4e2a12", 0.34, 0.5, "z", 0.06)
    veneer2 = wood("kaplama2", "8a5530", "583117", 0.32, 0.5, "x", 0.06)
    chrome = mat("krom", "d2d0cb", 0.16, 1, b="a3a19c", scale=10, rough_b=0.3)
    for q in (-1, 1):
        box(q * (W / 2 + 0.055), -0.03, 0, 0.11, 0.2, H, steel, 0.014, 3)
    box(0, -0.03, H, W + 0.22, 0.2, 0.11, steel, 0.014, 3)
    box(0, 0.02, 0.012, W - 0.008, 0.07, H - 0.016, veneer, 0.008)
    # raised fields and steel strips
    for z0, z1 in ((0.12, 0.92), (1.02, 1.22), (1.32, 2.5)):
        box(0, -0.018, z0, W - 0.24, 0.03, z1 - z0, veneer2 if z1 - z0 < 0.3 else veneer, 0.016, 3)
        for z in (z0 - 0.035, z1 + 0.023):
            box(0, -0.018, z, W - 0.24, 0.012, 0.012, chrome, 0.003)
    # number, peephole, handle, three keyholes
    if True:
        plate = brass("levha", rough=0.22)
        prism(rounded(0.25, 0.19, 0.022, 0, 2.15), -0.038, 0.014, mat("emaye_b", "f3efe2", 0.18, coat=0.9), 0.004)
        prism(rounded(0.226, 0.166, 0.014, 0, 2.162), -0.043, 0.012, mat("emaye", "17386e", 0.16, coat=1), 0.002)
        writing("31", 0, 2.247, -0.0515, 0.15, mat("rakam", "f6f3ea", 0.3, coat=0.6), FONT or None, 0.002, 1.05)
    turn([(0.001, 0.012), (0.013, 0.012), (0.016, 0.02), (0.03, 0.018), (0.034, 0)], plate, (0, -0.03, 1.72), 36, "y")
    turn([(0.0001, 0.001), (0.012, 0.0)], glow("goz", "ffd48a", 14), (0, -0.0445, 1.72), 24, "y")
    hx = -W / 2 + 0.115
    box(hx, -0.03, 1.0, 0.052, 0.016, 0.3, chrome, 0.012, 3)
    rod(hx, -0.07, 1.17, 0.012, 0.07, chrome, "y", 20)
    tube([(hx, -0.1, 1.17), (hx + 0.03, -0.107, 1.17), (hx + 0.14, -0.107, 1.168)], 0.0125, chrome)
    for z in (1.05, 0.62, 1.9):
        turn([(0.001, 0.008), (0.02, 0.008), (0.024, 0)], chrome, (hx, -0.032, z), 24, "y")
        box(hx, -0.042, z - 0.009, 0.004, 0.004, 0.018, mat("delik", "050505", 0.9), 0)
    # the light of the flat under the door
    box(0, 0.05, 0.0, W, 0.06, 0.012, glow("esik", "ffc070", 16), 0)
    # bell and the button of the stair light
    bx = W / 2 + 0.36
    prism(rounded(0.092, 0.14, 0.018, bx, 1.5), -0.02, 0.016, mat("plastik", "efe9da", 0.35, coat=0.3), 0.004)
    turn([(0.001, 0.008), (0.02, 0.006), (0.021, 0)], mat("zil", "c9bfa8", 0.3, coat=0.4), (bx, -0.028, 1.545), 28, "y")
    box(bx, -0.03, 1.59, 0.05, 0.004, 0.02, mat("isimlik", "fffdf2", 0.6), 0)
    ax = -W / 2 - 0.4
    prism(rounded(0.095, 0.095, 0.02, ax, 1.5), -0.02, 0.016, mat("plastik2", "efe9da", 0.35, coat=0.3), 0.004)
    turn([(0.001, 0.007), (0.024, 0.006), (0.026, 0)], glow("otomat", "ff7a1e", 6), (ax, -0.028, 1.5475), 28, "y")
    lamp((ax, -0.09, 1.5475), 0.9, "ff8a2e", 0.03)
    # calendar the door-keeper hands out every January
    cx, cz = W / 2 + 0.62, 2.02
    box(cx, -0.016, cz - 0.2, 0.32, 0.012, 0.44, mat("karton", "b3231f", 0.6, coat=0.2), 0.003)
    box(cx, -0.03, cz - 0.17, 0.27, 0.02, 0.27, mat("yaprak", "f5efdf", 0.8), 0.002)
    writing("1", cx, cz - 0.045, -0.0425, 0.19, mat("murekkep", "1b1a18", 0.6), FONT or None, 0.0008)
    ball(cx, -0.03, cz + 0.255, 0.006, chrome, 10)
    # mat and two pairs of shoes that never went in
    hemp = mat("paspas", "5c4a30", 0.98, b="3d3020", scale=30, bump=1, bump_scale=220, sheen=0.4)
    box(0, -0.52, 0, 1.02, 0.56, 0.022, hemp, 0.008)
    f = marble("basamak", "87827a", "6f6a62", "534f49", 1.8, 0.22, coat=0.2)
    floor(f)
    box(0, -0.06, 0, W + 0.2, 0.3, 0.014, marble("esiktas", "a8a297", "8e887d", "6a655c", 2, 0.2), 0.004)
    for x, y, a, c in ((0.62, -0.5, 0.15, "a8322a"), (0.75, -0.48, 0.05, "a8322a"), (0.96, -0.56, -0.1, "2b3a55"), (1.09, -0.53, 0.02, "2b3a55")):
        shoe(x, y, a, c)
    area((-3.6, -6.2, 5.4), (0, 0, 1.5), 1.9, 470, "fff0d2")
    area((4.6, -5.5, 3.6), (0.3, 0, 1.3), 1.8, 130, "a9c8e8")
    spot((0, -1.6, 4.4), (0, -0.2, 0.9), 210, "ffdca6", 74, 0.9, 0.12)
    return W, H


def shoe(x, y, turned, color):
    """A plain trainer, toe towards the wall."""
    sole, upper = mat("taban", "e8e4d8", 0.6), mat("saya" + color, color, 0.7, bump=0.2, bump_scale=160)
    n, L = 40, 0.27
    def half(t):
        return 0.043 * (1 - 0.24 * S(PI * min(1, max(0, (t - 0.1) / 0.6)))) * min(1, (t / 0.09 + 0.0001) ** 0.5) * min(1, ((1 - t) / 0.16 + 0.0001) ** 0.55) * (1.0 + 0.12 * t)
    def rows(prof, m):
        v, f = [], []
        for h, k in prof:
            for i in range(2 * n):
                t = (i / n) if i < n else 2 - i / n
                s = 1 if i < n else -1
                hh = h(t) if callable(h) else h
                v.append((s * half(min(0.9999, max(0.0001, t))) * k, (t - 0.5) * L, hh))
        r = 2 * n
        for j in range(len(prof) - 1):
            for i in range(r):
                f.append((j * r + i, j * r + (i + 1) % r, (j + 1) * r + (i + 1) % r, (j + 1) * r + i))
        f.append(tuple(range((len(prof) - 1) * r, len(prof) * r)))
        o = body("ayakkabi", v, f, m, smooth=True)
        o.location, o.rotation_euler = (x, y, 0), (0, 0, turned)
    rows([(0.0, 0.98), (0.004, 1.06), (0.024, 1.06), (0.028, 1.0)], sole)
    lift = lambda a: (lambda t: 0.026 + a * (1 - 0.62 * min(1, max(0, (t - 0.28) / 0.6)) ** 0.8))
    rows([(0.026, 1.0), (lift(0.03), 1.0), (lift(0.055), 0.86), (lift(0.07), 0.58), (lift(0.066), 0.42), (lift(0.03), 0.36)], upper)


register("social-engine", social, exposure=0.25)
register("tc-sim", tcsim, exposure=0.1)


# -------------------------------------------------------------- TC SIM: Boardworld
def smooth(pts, n=6, closed=False):
    """Catmull-Rom through the points."""
    out = []
    k = len(pts)
    for i in range(k if closed else k - 1):
        p0, p1, p2, p3 = (pts[(i - 1) % k] if closed or i else pts[0]), pts[i], pts[(i + 1) % k], (pts[(i + 2) % k] if closed or i + 2 < k else pts[-1])
        for j in range(n):
            t = j / n
            out.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p0, p1, p2, p3)))
    if not closed:
        out.append(pts[-1])
    return out


def boardworld():
    """A folding board on its edge: one leaf is Europe, one is Asia, the light between them is the Bosphorus."""
    W, H = 2.0, 2.8
    world("0c1412", 0.45)
    baize = mat("cuha", "12382f", 0.95, b="0d2b24", scale=5, bump=0.3, bump_scale=160, sheen=0.6)
    walnut = wood("ceviz", "4a2a16", "2a150a", 0.34, 0.45, "z")
    walnut_x = wood("ceviz_x", "4a2a16", "2a150a", 0.34, 0.45, "x")
    a = brass()
    # the wall is a panelled study in green cloth
    box(0, 0.35, -0.3, 9, 0.3, 6, baize, 0)
    for x in (-2.02, -1.36, 1.36, 2.02):
        box(x, 0.17, -0.3, 0.075, 0.1, 6, walnut, 0.012)
    for z in (0.18, 3.12):
        box(0, 0.165, z, 9, 0.1, 0.09, walnut_x, 0.012)
        box(0, 0.11, z + 0.035, 9, 0.02, 0.012, a, 0.003)
    # two trays, edges of walnut, corners of brass
    sea = mat("deniz", "14606b", 0.16, b="0c3f4c", scale=1.6, coat=0.8, bump=0.12, bump_scale=9)
    land = [mat("kara1", "7f9c62", 0.8, b="6a874f", scale=5, bump=0.3, bump_scale=60), mat("kara2", "a7b373", 0.8, b="8fa060", scale=5, bump=0.3, bump_scale=60), mat("kara3", "d2c48c", 0.8, b="bfae74", scale=5, bump=0.3, bump_scale=60)]
    for q in (-1, 1):
        cx = q * (W / 4 + 0.004)
        w = W / 2 - 0.008
        box(cx, 0.05, 0.0, w, 0.13, H, walnut, 0.01)
        box(cx, -0.0135, 0.075, w - 0.1, 0.012, H - 0.15, sea, 0)
        for xx in (cx - w / 2 + 0.026, cx + w / 2 - 0.026):
            box(xx, -0.02, 0, 0.052, 0.045, H, walnut, 0.008)
        for zz in (0, H - 0.075):
            box(cx, -0.02, zz, w, 0.045, 0.075, walnut_x, 0.008)
        for xx in (cx - w / 2, cx + w / 2):
            for zz in (0, H):
                s, t = (1 if xx < cx else -1), (1 if zz == 0 else -1)
                prism([(xx, zz), (xx + s * 0.16, zz), (xx, zz + t * 0.16)] if s * t > 0 else [(xx, zz), (xx, zz + t * 0.16), (xx + s * 0.16, zz)], -0.046, 0.007, a, 0.0015)
        for zz in (0.42, H - 0.42):
            box(q * (W / 2 + 0.03), -0.01, zz - 0.11, 0.09, 0.05, 0.22, a, 0.006)
            rod(q * (W / 2 + 0.002), -0.045, zz - 0.115, 0.017, 0.23, a, n=20)
    # coasts, drawn by hand: north is up, the strait runs along the seam
    x0, x1, z0, z1 = -W / 2 + 0.055, W / 2 - 0.055, 0.08, H - 0.08
    west = smooth([(-0.17, z1), (-0.2, 2.45), (-0.09, 2.28), (-0.15, 2.05), (-0.06, 1.9), (-0.13, 1.7), (-0.08, 1.52), (-0.17, 1.4), (-0.32, 1.47), (-0.47, 1.62), (-0.56, 1.72), (-0.5, 1.57), (-0.34, 1.33), (-0.2, 1.24), (-0.22, 1.1), (-0.42, 1.0), (-0.66, 1.04), (x0, 0.93)])
    east = smooth([(0.12, z1), (0.16, 2.5), (0.07, 2.3), (0.13, 2.1), (0.05, 1.93), (0.11, 1.72), (0.07, 1.5), (0.16, 1.33), (0.1, 1.16), (0.2, 1.02), (0.42, 0.9), (0.6, 0.72), (0.82, 0.62), (x1, 0.44)])
    def coast(line, side, k, m, y):
        s = 0.075 * k
        ln = [(x + side * s * (1 + 0.35 * S(7 * z + k)), z + (0.45 * s if z < 1.1 else 0)) for x, z in line]
        ln = [(max(x0, min(x1, x)), min(z1, z)) for x, z in ln]
        edge = [(x0, z1)] if side < 0 else [(x1, z1)]
        prism(ln + ([(x0, ln[-1][1])] if side < 0 else [(x1, ln[-1][1])]) + edge, y, 0.022, m, 0.003)
    for k in range(3):
        coast(west, -1, k * 1.5, land[k], -0.028 - k * 0.02)
        coast(east, 1, k * 1.5, land[k], -0.028 - k * 0.02)
    for x, z, r in ((0.52, 0.52, 0.045), (0.4, 0.43, 0.036), (0.27, 0.37, 0.03), (0.63, 0.41, 0.026)):  # the islands
        turn([(0.001, 0.03), (r * 0.6, 0.026), (r, 0)], land[0], (x, -0.02, z), 24, "y")
    # small houses in the colours of the game
    r = random.Random(31)
    tints = [mat(f"ev{i}", c, 0.5, coat=0.3) for i, c in enumerate(("efe6cf", "d9cba6", "c8402f", "3f6fa8", "e2b33c", "f3efe4"))]
    def inside(x, z):
        line = west if x < 0 else east
        near = min(line, key=lambda p: abs(p[1] - z) + (0 if (p[0] < 0) == (x < 0) else 9))
        return (x < near[0] - 0.12 and z > 1.2) if x < 0 else (x > near[0] + 0.12 and z > 0.9)
    for _ in range(420):
        x, z = r.uniform(x0 + 0.06, x1 - 0.06), r.uniform(0.95, z1 - 0.06)
        if abs(x) < 0.16 or not inside(x, z):
            continue
        s, h = r.uniform(0.016, 0.034), r.uniform(0.03, 0.12)
        box(x, -0.06 - h / 2, z, s, h, s * r.uniform(0.9, 1.5), r.choices(tints, (6, 5, 1.2, 0.8, 0.8, 5))[0], 0.003)
    # the bridge is the latch
    gold = brass("kopru", rough=0.2)
    zb = 1.86
    for q in (-1, 1):
        for dz in (-0.03, 0.03):
            rod(q * 0.2, -0.13, zb + dz, 0.0105, 0.2, gold, "y", 16)
        box(q * 0.2, -0.225, zb - 0.045, 0.026, 0.02, 0.09, gold, 0.004)
    box(0, -0.105, zb - 0.03, 0.86, 0.014, 0.06, gold, 0.004)
    for dz in (-0.03, 0.03):
        pts = [(-0.43 + 0.86 * i / 40, 0, 0) for i in range(41)]
        line = [(x, -0.11 - (0.112 * min(1, ((abs(x)) / 0.2)) ** 2 if abs(x) <= 0.2 else 0.112 * max(0, 1 - (abs(x) - 0.2) / 0.23)), zb + dz) for x, _, _ in pts]
        tube(line, 0.0048, gold)
        for x, y, z in line[3:-3:2]:
            tube([(x, y, z), (x, -0.108, z)], 0.0018, gold)
    # the strait lit from behind
    box(0, 0.02, 0.0, 0.012, 0.02, H, glow("bogaz", "59e0ff", 26), 0)
    # two pawns wait on the sill, two dice beside them
    sill = box(0, -0.35, -0.02, 9, 1.0, 0.06, walnut_x, 0.012)
    del sill
    box(0, -0.83, -0.9, 9, 0.05, 0.86, walnut_x, 0.006)
    for x in (-1.5, 0, 1.5):
        box(x, -0.862, -0.62, 1.34, 0.02, 0.46, walnut_x, 0.012, 3)
        turn([(0.001, 0.035), (0.02, 0.033), (0.026, 0.02), (0.014, 0.008), (0.024, 0)], a, (x, -0.872, -0.36), 28, "y")
    def pawn(x, y, m, k=1.0):
        turn([(p * k, h * k) for p, h in ((0.001, 0), (0.085, 0), (0.09, 0.015), (0.08, 0.035), (0.05, 0.06), (0.032, 0.12), (0.028, 0.17), (0.05, 0.185), (0.03, 0.2), (0.047, 0.22), (0.056, 0.25), (0.047, 0.285), (0.02, 0.303), (0.001, 0.306))], m, (x, y, 0.04), 48)
    pawn(-1.36, -0.5, mat("piyon", "c2281f", 0.16, coat=1))
    pawn(-1.62, -0.36, mat("piyon2", "e8d9a8", 0.2, coat=1), 0.9)
    pawn(1.3, -0.42, mat("piyon3", "1f6f5c", 0.16, coat=1), 0.95)
    die, pip = mat("zar", "f4efe2", 0.25, coat=0.6), mat("nokta", "17130f", 0.5)
    for x, y, t, n in ((1.55, -0.6, 0.3, 3), (1.74, -0.5, -0.5, 1)):
        o = box(x, y, 0.04, 0.12, 0.12, 0.12, die, 0.022, 4)
        o.rotation_euler = (0, 0, t)
        spots = {1: [(0, 0)], 3: [(-0.03, -0.03), (0, 0), (0.03, 0.03)]}[n]
        for u, v in spots:
            ball(x + u * C(t) + 0.0595 * S(t), y + u * S(t) - 0.0595 * C(t), 0.1 + v, 0.0105, pip, 10)
        for u, v in ((-0.03, 0.03), (0.03, -0.03)):
            ball(x + u * C(t) - v * S(t), y + u * S(t) + v * C(t), 0.16, 0.0105, pip, 10)
    area((-4, -6.2, 5), (0, 0, 1.6), 1.9, 900, "ffe4b8")
    area((4.4, -5.6, 3.4), (0.2, 0, 1.4), 1.8, 320, "a4d0e8")
    for x in (-1.69, 1.69):
        lamp((x, -0.35, 2.75), 14, "ffc98a", 0.06).visible_camera = False
    return W, H


# ----------------------------------------------------------------- SON KÖY MANAGER
def sonkoy():
    """The gate of the last courtyard, first light behind it."""
    W, H = 2.0, 2.42
    world("c98f6a", 0.32)
    rock = [mat(f"tas{i}", c, 0.92, b=d, scale=3 + i, bump=0.8, bump_scale=14) for i, (c, d) in enumerate((("9a8c76", "776a56"), ("857a69", "655b4c"), ("a89880", "85775f"), ("776d60", "5a5146")))]
    lime = mat("harc", "6b5f4f", 0.97, b="544a3c", scale=8, bump=0.8, bump_scale=30)
    # dry stone wall
    r = random.Random(5)
    for q in (-1, 1):
        box(q * (W / 2 + 0.2 + 1.7), 0.32, -0.1, 3.4, 0.4, 3.3, lime, 0)
    z = -0.02
    while z < 3.06:
        h = r.uniform(0.15, 0.25)
        for q in (-1, 1):
            x = W / 2 + 0.2
            while x < 3.1:
                w = r.uniform(0.2, 0.46)
                o = box(q * (x + w / 2), 0.08 + r.uniform(-0.03, 0.03), z, w - 0.022, 0.24, h - 0.02, r.choice(rock), 0.034, 3)
                o.rotation_euler = (r.uniform(-0.03, 0.03), r.uniform(-0.025, 0.025), 0)
                x += w
        z += h
    # posts and lintel from one old tree
    oak = wood("mese", "6b5138", "3c2b1b", 0.8, 0, "z", 0.5)
    oak_x = wood("mese_x", "6b5138", "3c2b1b", 0.8, 0, "x", 0.5)
    for q in (-1, 1):
        box(q * (W / 2 + 0.1), 0.0, -0.05, 0.2, 0.3, H + 0.1, oak, 0.03, 3)
    box(0, -0.02, H + 0.02, W + 0.95, 0.34, 0.24, oak_x, 0.035, 3)
    # tiled coping
    tile = mat("kiremit", "a85232", 0.8, b="7f3a22", scale=5, bump=0.4, bump_scale=40)
    for i in range(31):
        x = -3.0 + i * 0.2
        for k in range(3):
            y, zz = -0.2 + 0.14 * k, 3.17 + 0.085 * k
            pts = [(0.088 * C(PI * j / 10), 0.088 * S(PI * j / 10)) for j in range(11)]
            v = [(x + a + r.uniform(-0.002, 0.002), y - 0.12 + r.uniform(-0.012, 0.012), zz + b - 0.03) for a, b in pts] + [(x + a, y + 0.13, zz + b + 0.045) for a, b in pts]
            o = body("k", v, [(j, j + 1, j + 12, j + 11) for j in range(10)], tile, smooth=True)
            md = o.modifiers.new("s", "SOLIDIFY")
            md.thickness, md.offset = 0.016, 1
    box(0, 0.12, 3.09, 6.4, 0.5, 0.1, lime, 0.01)
    box(0, 0.2, H + 0.26, W + 0.5, 0.2, 0.5, lime, 0.01)
    # the sky of a cold morning
    dawn(60, -6, 26, ((0.0, "ffb26a", 1.5), (0.36, "ff9a62", 1.2), (0.44, "e8907a", 0.8), (0.6, "7d86b8", 0.55), (1.0, "2b3a66", 0.35)), 90)
    # planks in the blue every village had one tin of
    blue = [mat(f"mavi{i}", c, 0.62, b=d, scale=2.2, detail=12, stretch=(9, 9, 1.1), bump=0.3, bump_scale=6, contrast=(0.42, 0.6), wear="8a6a48", wear_width=0.02) for i, (c, d) in enumerate((("3f8f95", "5a7f78"), ("4a9aa0", "6a8a80"), ("35838c", "7a7660")))]
    iron = mat("demir", "2f2a26", 0.6, 0.8, b="4d3022", scale=10, bump=0.3, bump_scale=50)
    for q in (-1, 1):
        n = 5
        w = (W / 2 - 0.014) / n
        for i in range(n):
            cx = q * (0.012 + w * (i + 0.5))
            top = H - 0.02 - r.uniform(0, 0.012)
            o = box(cx, 0.02 + r.uniform(-0.006, 0.006), 0.05 + r.uniform(0, 0.02), w - 0.007, 0.045, top - 0.06, r.choice(blue), 0.007, 2)
        for z in (0.36, 1.98):
            box(q * (W / 4 + 0.003), -0.02, z, W / 2 - 0.05, 0.05, 0.15, blue[1], 0.009)
            box(q * (W / 4 + 0.09), -0.052, z + 0.05, W / 2 - 0.2, 0.012, 0.05, iron, 0.004)
            for k in range(5):
                ball(q * (0.2 + k * 0.17), -0.058, z + 0.075, 0.013, iron, 12)
        d = Vector((q * (W / 2 - 0.12), 0, 0.58)) - Vector((q * 0.1, 0, 1.94))
        o = box(0, 0, -0.07, d.length, 0.045, 0.14, blue[0], 0.009)
        o.location = (q * (W / 4 - 0.01 + 0.0), -0.018, 1.26)
        o.rotation_euler = (0, math.atan2(-(0.58 - 1.94), (W / 2 - 0.12) - 0.1) * q, 0)
    for q in (-1, 1):
        ring(q * 0.13, -0.075, 1.12, 0.062, 0.0095, iron, "y", 36, 10)
        turn([(0.001, 0.02), (0.02, 0.018), (0.045, 0.004), (0.045, 0)], iron, (q * 0.13, -0.045, 1.185), 24, "y")
    # the sign: white on blue, as on every road
    plate = mat("levha", "1c4fa0", 0.35, b="174489", scale=6, coat=0.3)
    white = mat("beyaz", "f4f4ee", 0.5)
    prism(rounded(1.72, 0.4, 0.045, 0, H + 0.225), -0.215, 0.02, white, 0.003)
    prism(rounded(1.67, 0.35, 0.03, 0, H + 0.25), -0.222, 0.02, plate, 0.003)
    writing("DALIYARAK", 0, H + 0.428, -0.236, 0.2, white, FONT or None, 0.002, 1.08)
    for q in (-1, 1):
        ball(q * 0.79, -0.234, H + 0.425, 0.011, iron, 10)
    # sunrise behind the planks
    box(0, 0.6, -0.2, W + 0.2, 0.02, H + 0.6, glow("safak", "ffa552", 4.2), 0)
    # ground: earth, a path, grass, leaves
    earth = mat("toprak", "7a5f43", 0.97, b="5b452f", scale=3, bump=0.9, bump_scale=18)
    grid(90, 60, lambda u, v: ((u - 0.5) * 10, 0.4 - v * 9, 0.03 * S(9 * u + 4 * v) * S(13 * v) - 0.02 - 0.03 * math.exp(-((u - 0.5) * 9) ** 2)), earth)
    grass = [mat(f"ot{i}", c, 0.8) for i, c in enumerate(("7d8440", "a09a52", "5f6d34"))]
    for m_i, m in enumerate(grass):
        v, f = [], []
        for _ in range(1500):
            q = r.choice((-1, 1))
            x = q * (0.95 + abs(r.gauss(0, 0.62)) + 0.15)
            y = -r.random() ** 1.7 * 2.6 + 0.02
            if abs(x) < 1.05 + 0.1 * y:
                continue
            h, a, l = r.uniform(0.05, 0.17), r.uniform(0, 6.28), r.uniform(-0.05, 0.05)
            k = len(v)
            v += [(x - 0.004 * C(a), y - 0.004 * S(a), -0.03), (x + 0.004 * C(a), y + 0.004 * S(a), -0.03), (x + l, y + l * 0.5, h)]
            f.append((k, k + 1, k + 2))
        body("ot", v, f, m)
    leafs = [mat(f"yaprak{i}", c, 0.7) for i, c in enumerate(("c9762a", "a8481f", "d9a13a"))]
    for m in leafs:
        v, f = [], []
        for _ in range(46):
            x, y, a, s = r.uniform(-2, 2), r.uniform(-2.2, -0.1), r.uniform(0, 6.28), r.uniform(0.018, 0.036)
            k = len(v)
            for p, t in ((1.5, 0), (0.7, 1.2), (-1.2, 0), (0.7, -1.2)):
                v.append((x + s * (p * C(a) - 0.5 * t * S(a)), y + s * (p * S(a) + 0.5 * t * C(a)), 0.012 + r.uniform(0, 0.02)))
            f.append((k, k + 1, k + 2, k + 3))
        body("yaprak", v, f, m)
    # a school bell nobody rings
    bell = brass("zil", rough=0.32, b="7a5a2a")
    x = -W / 2 - 0.62
    box(x, -0.12, 2.32, 0.05, 0.36, 0.05, iron, 0.006)
    turn([(0.001, 0), (0.02, 0), (0.045, -0.02), (0.06, -0.07), (0.07, -0.13), (0.098, -0.175), (0.09, -0.178), (0.05, -0.06), (0.001, -0.03)], bell, (x, -0.26, 2.3), 40)
    ball(x, -0.26, 2.12, 0.018, iron, 12)
    area((-4.8, -5, 5.6), (0, 0, 1.4), 2.6, 520, "ffd9a8")
    area((4.6, -6.4, 4.6), (0.2, 0, 1.3), 4, 300, "9fb4e0")
    return W, H


register("tc-sim-boardworld", boardworld, exposure=0.2)
register("son-kasaba", sonkoy, exposure=0.05)
