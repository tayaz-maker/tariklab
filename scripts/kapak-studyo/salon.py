"""The hall behind the ten doors, for the top of the home page.
usage: python salon.py <genis|dik> <width> <height> <samples> <folder with the photographed doors> <out.png>"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from studyo import *
from kapilar import brass

# left and right wall, from the front to the back; with each door the colour of the light that falls out of it
LEFT = [("fetret", "ffa24a", 34), ("cete-savaslari", "ff3344", 40), ("tc-sim", "ffdca6", 24), ("son-kasaba", "ffb469", 34), ("addicted", "e04bd0", 40)]
RIGHT = [("racon", "ffae58", 40), ("apartman", "ffd08a", 34), ("social-engine", "9a7bff", 44), ("hanedanian", "ff7a34", 40), ("tc-sim-boardworld", "62d8f2", 34)]
X, STEP, FIRST, SPRING, N = 3.1, 4.0, 2.3, 3.75, 5
DW, DH = 2.24, 3.3


def photo(name, path):
    """The photographed door as a surface that gives off its own light."""
    m = bpy.data.materials.new("foto" + name)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(path)
    tex.interpolation = "Cubic"
    nt.links.new(tex.outputs[0], p.inputs["Base Color"])
    nt.links.new(tex.outputs[0], p.inputs["Emission Color"])
    p.inputs["Emission Strength"].default_value = 0.85
    p.inputs["Roughness"].default_value = 0.35
    return m


def door(side, y, name, tint, power, folder):
    u0, u1 = 0.5 - DW / FIELD / 2, 0.5 + DW / FIELD / 2
    v0, v1 = FLOOR / FIELD, (FLOOR + DH) / FIELD
    path = os.path.join(folder, name + ".png")
    # cut to the arch of the recess
    outline = arch(DW, DH - DW / 2, DW / 2, 24, 0.0)
    me = bpy.data.meshes.new("kapi")
    x = side * (X + 0.34)
    verts = [(x, y - side * a, z) for a, z in outline]
    me.from_pydata(verts, [], [tuple(range(len(verts))) if side < 0 else tuple(reversed(range(len(verts))))])
    uv = me.uv_layers.new()
    for loop in me.loops:
        a, z = outline[loop.vertex_index]
        t = a / DW + 0.5
        uv.data[loop.index].uv = (u0 + (u1 - u0) * t, v0 + (v1 - v0) * z / DH)
    me.materials.append(photo(name, path))
    link(bpy.data.objects.new("kapi", me))
    area((side * (X + 0.2), y, 1.75), (side * (X - 2.6), y - 0.35, 0.0), 1.5, power, tint, 2.4)


def skyline(y, m):
    """The old city across the water, as a paper cut."""
    r = random.Random(11)
    pts = [(-9, -2), (-9, 0.5)]
    x = -9.0
    while x < 9:
        w, h = r.uniform(0.18, 0.5), 0.55 + 0.6 * math.exp(-((x + 0.4) / 2.4) ** 2) + r.uniform(0, 0.16)
        pts += [(x, h), (x + w, h)]
        x += w
    prism(pts + [(9, -2)], y, 0.05, m)
    def mosque(cx, base, s):
        prism([(cx + s * 0.62 * C(PI * i / 24), base + s * 0.52 * S(PI * i / 24)) for i in range(25)], y - 0.02, 0.05, m)
        for q in (-1, 1):
            prism([(cx + q * s * 0.62 + s * 0.26 * C(PI * i / 16), base - 0.05 * s + s * 0.24 * S(PI * i / 16)) for i in range(17)], y - 0.02, 0.05, m)
        prism([(cx - s * 0.92, base - s), (cx - s * 0.92, base), (cx + s * 0.92, base), (cx + s * 0.92, base - s)], y - 0.02, 0.05, m)
        prism([(cx - 0.012 * s, base + s * 0.5), (cx + 0.012 * s, base + s * 0.5), (cx, base + s * 0.68)], y - 0.02, 0.05, m)
        for q in (-1.12, 1.12):
            z = base + s * 1.22
            prism([(cx + q * s - 0.035 * s, base - s), (cx + q * s - 0.028 * s, z), (cx + q * s, z + 0.3 * s), (cx + q * s + 0.028 * s, z), (cx + q * s + 0.035 * s, base - s)], y - 0.02, 0.05, m)
            for k in (0.62, 0.95):
                prism([(cx + q * s - 0.06 * s, base + k * s), (cx + q * s - 0.045 * s, base + k * s + 0.05 * s), (cx + q * s + 0.045 * s, base + k * s + 0.05 * s), (cx + q * s + 0.06 * s, base + k * s)], y - 0.02, 0.05, m)
    mosque(-0.42, 1.55, 0.62)
    mosque(0.78, 1.3, 0.4)
    mosque(-1.62, 1.2, 0.34)


def hall(folder):
    world("0a1210", 0.12)
    black = marble("kara", "0d0f0e", "1c1f1c", "8d7a52", 0.8, 0.1, (0.49, 0.51))
    green = marble("yesil", "0c1f18", "193d30", "7f9c88", 1.0, 0.12, (0.489, 0.511))
    lacquer = mat("lake", "0f1512", 0.2, b="0b0f0d", scale=1.5, coat=0.7)
    vault = mat("kemer", "2b2a24", 0.75, b="1f1f1b", scale=1.2, bump=0.12, bump_scale=30)
    a = brass("piring", rough=0.24)
    y0, y1 = -9.0, FIRST + STEP * N - 1.2
    L = y1 - y0
    # floor with brass inlay
    box(0, (y0 + y1) / 2, -0.1, 2 * X + 1, L, 0.1, black, 0)
    for x in (-2.05, 2.05):
        box(x, (y0 + y1) / 2, -0.006, 0.03, L, 0.0075, a, 0)
    for i in range(-3, N + 1):
        yy = FIRST + STEP * (i - 0.5)
        box(0, yy, -0.006, 4.1, 0.03, 0.0076, a, 0)
        body("baklava", [(-0.42, yy, 0.0019), (0, yy - 0.42, 0.0019), (0.42, yy, 0.0019), (0, yy + 0.42, 0.0019)], [(0, 1, 2, 3)], a)
        body("baklava2", [(-0.37, yy, 0.0028), (0, yy - 0.37, 0.0028), (0.37, yy, 0.0028), (0, yy + 0.37, 0.0028)], [(0, 1, 2, 3)], green)
    for side, doors in ((-1, LEFT), (1, RIGHT)):
        for i in range(-2, N):
            y = FIRST + STEP * i
            # wall of the bay with an arched recess
            out = arch(DW, DH - DW / 2, DW / 2, 24, 0.0)
            wall = [(-STEP / 2 + 0.3, 0), (-STEP / 2 + 0.3, SPRING), (STEP / 2 - 0.3, SPRING), (STEP / 2 - 0.3, 0)]
            o = prism(wall, 0, 0.36, lacquer, holes=[out])
            o.location, o.rotation_euler = (side * (X + 0.18), y, 0), (PI / 2, 0, -side * PI / 2)
            edge = arch(DW + 0.12, DH - DW / 2, DW / 2 + 0.06, 24, 0.0)
            tube([(side * (X - 0.012), y - side * p, z) for p, z in edge], 0.02, a)
            edge = arch(DW + 0.34, DH - DW / 2, DW / 2 + 0.17, 24, 0.0)
            tube([(side * (X - 0.004), y - side * p, z) for p, z in edge], 0.007, a)
            if i >= 0:
                door(side, y, *doors[i], folder)
            # pilaster
            yy = y + STEP / 2
            box(side * (X + 0.02), yy, 0, 0.44, 0.6, SPRING, green, 0.012)
            for q in (-1, 1):
                box(side * (X - 0.2), yy + q * 0.285, 0.34, 0.02, 0.022, SPRING - 0.6, a, 0.003)
            box(side * (X + 0.0), yy, 0, 0.52, 0.68, 0.3, black, 0.012)
            box(side * (X - 0.02), yy, 0.3, 0.52, 0.66, 0.035, a, 0.006)
            box(side * (X - 0.02), yy, SPRING - 0.2, 0.54, 0.7, 0.05, a, 0.008)
            box(side * (X - 0.02), yy, SPRING - 0.15, 0.6, 0.76, 0.17, black, 0.012)
            # lamp: a glass globe on a brass arm
            gx = side * (X - 0.42)
            tube([(side * (X - 0.2), yy, 2.28), (side * (X - 0.34), yy, 2.24), (gx, yy, 2.34)], 0.016, a)
            turn([(0.02, 0), (0.07, 0.02), (0.075, 0.035), (0.03, 0.05)], a, (gx, yy, 2.33), 28)
            ball(gx, yy, 2.49, 0.125, glow(f"kure{side}{i}", "ffdca8", 4.2), 28)
            lamp((gx, yy, 2.49), 20, "ffc988", 0.125).visible_camera = False
        # cornice that hides the light of the vault
        box(side * (X - 0.02), (y0 + y1) / 2, SPRING, 0.62, L, 0.1, black, 0.012)
        box(side * (X - 0.31), (y0 + y1) / 2, SPRING + 0.03, 0.02, L, 0.03, a, 0.004)
        box(side * (X - 0.05), (y0 + y1) / 2, SPRING + 0.11, 0.12, L, 0.02, glow(f"gizli{side}", "ffbe78", 2.1), 0)
    # barrel vault and its ribs
    n, R = 40, X + 0.3
    rise = 2.1
    grid(n, 2, lambda u, v: (-R * C(PI * u), y0 + (y1 - y0) * v, SPRING + 0.1 + rise * S(PI * u)), vault)
    for i in range(-2, N + 1):
        yy = FIRST + STEP * (i - 0.5)
        v, f = [], []
        for j in range(n + 1):
            t = PI * j / n
            for dy, d in ((-0.3, 0.0), (-0.3, 0.14), (0.3, 0.14), (0.3, 0.0)):
                v.append((-(R - d) * C(t), yy + dy, SPRING + 0.1 + (rise - d) * S(t)))
        for j in range(n):
            for k in range(3):
                q = j * 4 + k
                f.append((q, q + 1, q + 5, q + 4))
        body("kaburga", v, f, lacquer, smooth=False)
        for dy in (-0.27, 0.27):
            tube([(-(R - 0.145) * C(PI * j / n), yy + dy, SPRING + 0.1 + (rise - 0.145) * S(PI * j / n)) for j in range(n + 1)], 0.011, a)
    # the far window: night over the old city
    w_out = arch(3.5, 2.7, 1.75, 30, 0.0)
    prism([(-4.4, -0.2), (-4.4, 6.6), (4.4, 6.6), (4.4, -0.2)], y1 + 0.15, 0.3, lacquer, holes=[w_out])
    for d, r in ((0.08, 0.035), (0.3, 0.012)):
        tube([(p, y1 - 0.012, z) for p, z in arch(3.5 + d, 2.7, 1.75 + d / 2, 30, 0.0)], r, a)
    for x in (-0.875, 0, 0.875):
        box(x, y1 + 0.1, 0, 0.035, 0.06, 4.6, a, 0.004)
    for z in (0.9, 1.8, 2.7):
        box(0, y1 + 0.1, z, 3.5, 0.05, 0.03, a, 0.004)
    dawn(y1 + 7, -3, 9.5, ((0.0, "31507e", 0.9), (0.26, "7f97c0", 1.25), (0.45, "3c5f98", 1.0), (0.7, "1a3262", 0.75), (1.0, "0b1838", 0.55)), 30)
    ball(1.0, y1 + 6.6, 4.35, 0.34, glow("ay", "fff3d8", 5.5), 40)
    skyline(y1 + 4.4, mat("siluet", "070c16", 1.0))
    body("su", [(-9, y1 + 4.3, -0.4), (9, y1 + 4.3, -0.4), (9, y1 + 0.35, -0.4), (-9, y1 + 0.35, -0.4)], [(3, 2, 1, 0)], mat("su", "0a1830", 0.12, coat=1, bump=0.25, bump_scale=14))
    area((0, y1 + 0.1, 2.5), (0, 0, 0.4), 3.2, 210, "9dbdf2", 4.0)
    area((0, -6.5, 4.2), (0, 6, 1.2), 3, 120, "ffd9a6", mirror=False)


if __name__ == "__main__":
    kind, w, h, samples, folder, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5], sys.argv[6]
    clean()
    hall(folder)
    sc = bpy.context.scene
    c = bpy.data.cameras.new("k")
    o = link(bpy.data.objects.new("k", c))
    sc.camera = o
    c.sensor_width, c.clip_end = 36, 200
    if kind == "genis":
        # wide: the vanishing point a little above the middle, the floor free for the words
        o.location, c.lens, c.shift_y = (0, -4.6, 1.75), 26, -0.045
    else:
        o.location, c.lens, c.shift_y = (0, -5.4, 1.75), 24, -0.02
        c.sensor_fit = "VERTICAL"
        c.sensor_height = 36
    o.rotation_euler = (PI / 2, 0, 0)
    render(out, w, h, samples, 0.3)
