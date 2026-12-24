"""The cabinet the books stand in: one bay with its lamp, made to be repeated sideways, and the brass plate above it.

    python raf.py raf <out.png> <px per cm> <samples>
    python raf.py plaka <out.png> <px per cm> <samples>
    python raf.py tac <out.png> <px per cm> <samples>       the crown of the cabinet: the bar at the top of the page
    python raf.py cekmece <out.png> <px per cm> <samples>   a drawer front, for the words under a shelf

One bay is two books wide. Its camera is the camera of the books (kitap.py), so both stand in the same room.
"""
import math, random, sys
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from kitap import FAR, H, Nodes, card, lamp, lin, link, shoot

PI = math.pi
BAY = 39.1  # centimetres from lamp to lamp
FOOT, HEAD = -9.0, 35.9  # what the picture shows, measured from the board
BACK, FRONT = 11.0, -7.5  # the panel behind the books, the edge of the board
RAIL = 29.5  # where the rail with the plate begins
CROWN = (46.0, 4.2)  # width with the ends that are blended, height
DRAWER = (39.1, 8.0)


def wood(name, dark, light, along="x", gloss=0.34, scale=1.0, seed=0.0, coat=0.35):
    """Walnut, stained dark and polished: long pores, slow bands, a thin coat."""
    g = Nodes(name)
    at = g.add("ShaderNodeTexCoord").outputs["Object"]

    def stretched(factor, shift):
        m = g.add("ShaderNodeMapping")
        g.wire(at, m.inputs[0])
        long_, short = 0.045 * factor * scale, 1.0 * factor * scale
        m.inputs["Scale"].default_value = (long_, short, short) if along == "x" else (short, short, long_)
        m.inputs["Location"].default_value = (seed + shift, seed * 1.7, seed * 0.6)
        return m.outputs[0]

    bands = g.noise(stretched(0.62, 0), 1.0, 5)
    bands.inputs["Distortion"].default_value = 1.5
    fibre = g.noise(stretched(5.5, 3), 1.0, 5).outputs[0]
    pores = g.ramp(g.noise(stretched(16, 7), 1.0, 2).outputs[0], 0.58, 0.72)
    tone = g.math("ADD", g.math("MULTIPLY", g.ramp(bands.outputs[0], 0.3, 0.7), 0.62), g.math("MULTIPLY", g.ramp(fibre, 0.3, 0.72), 0.38))
    colour = g.mix(tone, lin(dark), lin(light))
    colour = g.mix(g.math("MULTIPLY", pores, 0.55), colour, lin("0d0704"))
    p = g.add("ShaderNodeBsdfPrincipled")
    g.wire(colour, p.inputs["Base Color"])
    g.wire(g.math("ADD", g.math("MULTIPLY", fibre, 0.16), gloss), p.inputs["Roughness"])
    p.inputs["Coat Weight"].default_value, p.inputs["Coat Roughness"].default_value = coat, 0.16
    g.wire(g.bump(pores, 0.12, 0.02, g.bump(fibre, 0.05, 0.03), invert=True), p.inputs["Normal"])
    out = g.add("ShaderNodeOutputMaterial")
    g.wire(p.outputs[0], out.inputs[0])
    return g.m


def brass(name="brass", rough=0.2, brushed=None, colour="b98f4e"):
    g = Nodes(name)
    p = g.add("ShaderNodeBsdfPrincipled")
    p.inputs["Metallic"].default_value = 1
    at = g.add("ShaderNodeTexCoord").outputs["Object"]
    cloud = g.noise(at, 0.5, 3).outputs[0]
    g.wire(g.mix(g.ramp(cloud, 0.25, 0.85, 0.0, 0.45), lin(colour), lin("8d6a35")), p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = rough
    if brushed:
        m = g.add("ShaderNodeMapping")
        g.wire(at, m.inputs[0])
        m.inputs["Scale"].default_value = (0.35, 90, 90)
        lines = g.noise(m.outputs[0], 1.0, 3).outputs[0]
        g.wire(g.math("ADD", g.math("MULTIPLY", lines, 0.22), rough - 0.05), p.inputs["Roughness"])
        g.wire(g.bump(lines, brushed, 0.01), p.inputs["Normal"])
    out = g.add("ShaderNodeOutputMaterial")
    g.wire(p.outputs[0], out.inputs[0])
    return g.m


def bar(x0, x1, y0, y1, z0, z1, material, edge=0.12, steps=3):
    """A straight piece with softened edges."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    o = bpy.context.active_object
    o.scale = (x1 - x0, y1 - y0, z1 - z0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new("edge", "BEVEL")
    b.width, b.segments, b.limit_method = edge, steps, "ANGLE"
    o.data.materials.append(material)
    for f in o.data.polygons:
        f.use_smooth = True
    return o


def rod(a, b, radius, material, cap=True):
    a, b = Vector(a), Vector(b)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=radius, depth=(b - a).length, location=(a + b) / 2, end_fill_type="NGON" if cap else "NOTHING")
    o = bpy.context.active_object
    o.rotation_euler = (b - a).to_track_quat("Z", "Y").to_euler()
    m = o.modifiers.new("edge", "BEVEL")
    m.width, m.segments, m.limit_method = radius * 0.18, 3, "ANGLE"
    o.data.materials.append(material)
    for f in o.data.polygons:
        f.use_smooth = True
    return o


def ball(at, radius, material, squash=1.0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=radius, location=at)
    o = bpy.context.active_object
    o.scale = (1, 1, squash)
    o.data.materials.append(material)
    for f in o.data.polygons:
        f.use_smooth = True
    return o


def shade(x, y, z, long_, radius, outside, inside):
    """The half pipe of a picture lamp, open towards the panel and down."""
    n, v, f = 40, [], []
    start, stop = math.radians(38), math.radians(236)
    for ring, r in enumerate((radius, radius - 0.12)):
        for end in (-1, 1):
            for i in range(n + 1):
                a = start + (stop - start) * i / n
                v.append((x + end * long_ / 2, y + r * math.cos(a), z + r * math.sin(a)))
    s = n + 1
    for i in range(n):
        f.append((i, i + 1, s + i + 1, s + i))
        f.append((2 * s + i, 3 * s + i, 3 * s + i + 1, 2 * s + i + 1))
        f.append((i, 2 * s + i, 2 * s + i + 1, i + 1))
        f.append((s + i, s + i + 1, 3 * s + i + 1, 3 * s + i))
    f += [(0, s, 3 * s, 2 * s), (n, 2 * s + n, 3 * s + n, s + n)]
    me = bpy.data.meshes.new("shade")
    me.from_pydata(v, [], f)
    me.materials.append(outside)
    me.materials.append(inside)
    for i, p in enumerate(me.polygons):
        p.use_smooth = True
        p.material_index = 1 if i < 4 * n and i % 4 == 1 else 0
    link(bpy.data.objects.new("shade", me))
    # closed ends
    for end in (-1, 1):
        ring = [(x + end * long_ / 2, y, z)] + [(x + end * long_ / 2, y + radius * math.cos(start + (stop - start) * i / n), z + radius * math.sin(start + (stop - start) * i / n)) for i in range(n + 1)]
        me = bpy.data.meshes.new("end")
        me.from_pydata(ring, [], [(0, i + 1, i + 2) for i in range(n)])
        me.materials.append(outside)
        link(bpy.data.objects.new("end", me))


def bay():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    panel = [wood(f"panel{i}", "0e0906", "33241a", "z", 0.38, 0.8, 5.0 + 11 * i) for i in range(3)]
    stile = wood("stile", "0c0805", "291c13", "z", 0.34, 1.0, 31.0)
    rail = wood("rail", "0a0705", "20160e", "x", 0.46, 1.0, 47.0, 0.15)
    board = wood("board", "0e0906", "30221a", "x", 0.26, 1.0, 71.0)
    metal, polished = brass(rough=0.27), brass("polished", 0.16)
    white = Nodes("inside")
    p = white.add("ShaderNodeBsdfPrincipled")
    p.inputs["Base Color"].default_value, p.inputs["Roughness"].default_value = lin("f3e2bf"), 0.5
    out = white.add("ShaderNodeOutputMaterial")
    white.wire(p.outputs[0], out.inputs[0])
    for k in (-1, 0, 1):
        x = k * BAY
        # the field between two stiles, set back, with a moulding round it
        bar(x - BAY / 2, x + BAY / 2, BACK, BACK + 1, -1, RAIL + 6, panel[k + 1], 0.02)
        bar(x + BAY / 2 - 2.6, x + BAY / 2 + 2.6, BACK - 0.9, BACK + 0.5, 2.6, RAIL + 6, stile, 0.16)
        for side in (-1, 1):
            e = x + side * (BAY / 2 - 2.6)
            bar(min(e, e - side * 0.55), max(e, e - side * 0.55), BACK - 0.55, BACK + 0.3, 2.6, RAIL - 1.2, stile, 0.22, 4)
        bar(x - BAY / 2, x + BAY / 2, BACK - 0.9, BACK + 0.5, -0.2, 2.6, rail, 0.16)
        bar(x - BAY / 2 + 2.6, x + BAY / 2 - 2.6, BACK - 0.55, BACK + 0.3, 2.6, 3.1, stile, 0.2, 4)
        # the picture lamp hangs from the rail
        for side in (-1, 1):
            rod((x + side * 4.2, FRONT + 1.2, RAIL + 0.4), (x + side * 4.2, FRONT + 1.2, RAIL - 1.1), 0.24, metal)
            ball((x + side * 4.2, FRONT + 1.2, RAIL - 0.05), 0.5, polished, 0.6)
        shade(x, FRONT + 1.2, RAIL - 2.1, 15.5, 1.05, metal, white.m)
        for side in (-1, 1):
            ball((x + side * 7.85, FRONT + 1.2, RAIL - 2.0), 0.34, polished)
        # its light falls on the panel and the board; the polish shows only a soft sheen of it
        for to, power in (((x, BACK, RAIL - 9), 7200), ((x, 3, 4), 2600)):
            lamp((x, FRONT + 1.5, RAIL - 2.4), to, 14, 1.0, power, "ffd6a8").visible_glossy = False
        lamp((x, FRONT + 4, RAIL - 1), (x, BACK, RAIL - 8), 22, 9, 420, "ffd3a0")
    wide = 2.2 * BAY
    bar(-wide, wide, FRONT, BACK, -2.5, 0, board, 0.42, 5)
    bar(-wide, wide, FRONT - 0.05, FRONT + 0.3, -1.42, -1.12, polished, 0.05)  # a thread of brass in the edge
    bar(-wide, wide, FRONT + 1.0, BACK, -16, -2.5, rail, 0.05)
    bar(-wide, wide, FRONT + 0.4, FRONT + 3, RAIL, RAIL + 16, rail, 0.3, 4)
    bar(-wide, wide, FRONT + 0.1, FRONT + 2, RAIL, RAIL + 0.7, stile, 0.28, 4)
    bar(-wide, wide, FRONT + 0.1, FRONT + 2, HEAD - 1.0, HEAD + 3, stile, 0.28, 4)

    camera = link(bpy.data.objects.new("camera", bpy.data.cameras.new("camera")))
    sc.camera = camera
    eye = H / 2 + 1.2
    camera.location, camera.rotation_euler = (0, -FAR, eye), (PI / 2, 0, 0)
    camera.data.clip_end = 500
    field = HEAD - FOOT
    camera.data.sensor_fit, camera.data.sensor_height = "VERTICAL", 36
    camera.data.lens = 36 * (FAR - 1.5) / field
    camera.data.shift_y = ((HEAD + FOOT) / 2 - eye) / field
    world = bpy.data.worlds.new("world")
    sc.world = world
    world.use_nodes = True
    back = world.node_tree.nodes["Background"]
    back.inputs[0].default_value, back.inputs[1].default_value = lin("241c16"), 0.25
    for k in (-1, 0, 1):
        lamp((k * BAY - 8, -60, 30), (k * BAY, FRONT, 4), 34, 18, 2400, "ffd6a6")
    card((0, -90, 58), (0, FRONT, 24), 240, 46, "ffe3bb", "3a2310", 0.8)
    card((0, -70, 10), (0, FRONT, RAIL - 2), 240, 40, "ffd9a0", "7a4f22", 2.4)
    return sc, field


def plate():
    """The brass plate: its ends keep their size, the middle may be stretched."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    metal, dark = brass("plate", 0.34, 0.3, "bd9a5c"), brass("line", 0.45, None, "2e1f0d")
    w, h = 30.0, 5.0
    bar(-w / 2 + 0.1, w / 2 - 0.1, -0.35, 0.0, 0.1, h - 0.1, metal, 0.12, 4)
    a, b = 0.62, 0.07
    for x0, x1, z0, z1 in ((-w / 2 + a, w / 2 - a, a, a + b), (-w / 2 + a, w / 2 - a, h - a - b, h - a), (-w / 2 + a, -w / 2 + a + b, a, h - a), (w / 2 - a - b, w / 2 - a, a, h - a)):
        bar(x0, x1, -0.362, -0.3, z0, z1, dark, 0.005, 1)
    for side in (-1, 1):
        x = side * (w / 2 - 1.75)
        ball((x, -0.36, h / 2), 0.42, brass("screw", 0.16), 1).scale = (1, 0.55, 1)
        slot = bar(x - 0.36, x + 0.36, -0.62, -0.5, h / 2 - 0.05, h / 2 + 0.05, dark, 0.01, 1)
        slot.rotation_euler = (0, math.radians(24 * side), 0)
    camera = link(bpy.data.objects.new("camera", bpy.data.cameras.new("camera")))
    sc.camera = camera
    camera.location, camera.rotation_euler = (0, -FAR, h / 2), (PI / 2, 0, 0)
    camera.data.sensor_fit, camera.data.sensor_height, camera.data.lens = "VERTICAL", 36, 36 * (FAR - 0.35) / h
    world = bpy.data.worlds.new("world")
    sc.world = world
    world.use_nodes = True
    back = world.node_tree.nodes["Background"]
    back.inputs[0].default_value, back.inputs[1].default_value = lin("2b221a"), 0.5
    lamp((-6, -20, 26), (0, 0, 2), 50, 6, 9000, "ffe6bd")
    card((0, -60, 30), (0, 0, 2.4), 160, 70, "fff3da", "8a6230", 2.6)
    return sc, h


def stage(tall, wide):
    """A front seen straight on, without any perspective, lit from above like the bay."""
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    camera = link(bpy.data.objects.new("camera", bpy.data.cameras.new("camera")))
    sc.camera = camera
    camera.location, camera.rotation_euler = (0, -60, tall / 2), (PI / 2, 0, 0)
    camera.data.type, camera.data.ortho_scale = "ORTHO", max(wide, tall)
    world = bpy.data.worlds.new("world")
    sc.world = world
    world.use_nodes = True
    back = world.node_tree.nodes["Background"]
    back.inputs[0].default_value, back.inputs[1].default_value = lin("2a221b"), 0.45
    lamp((0, -34, tall + 34), (0, 0, tall / 2), 200, 14, 90000, "ffe2bd")
    lamp((0, -80, tall + 10), (0, 0, tall / 2), 120, 40, 22000, "ffe6c8").visible_glossy = False
    card((0, -60, tall + 40), (0, 0, tall / 2), 260, 60, "ffeccd", "4a3018", 2.6)
    return sc, tall


def crown():
    """A frieze to write on, below it a stepped moulding and a thread of brass. Made a little wide: the ends are blended."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    face = wood("face", "0c0805", "281b13", "x", 0.3, 0.8, 21.0, 0.3)
    step = wood("step", "0a0604", "20160f", "x", 0.3, 1.0, 9.0, 0.3)
    thread = brass("thread", 0.18)
    w = CROWN[0]
    bar(-w, w, 0, 3, 1.0, CROWN[1] + 2, face, 0.02)
    bar(-w, w, -0.7, 2, 0.62, 1.12, step, 0.22, 5)
    bar(-w, w, -0.45, 2, 0.3, 0.7, step, 0.1, 4)
    bar(-w, w, -0.95, 2, -0.6, 0.34, step, 0.12, 4)
    bar(-w, w, -1.02, 2, 0.02, 0.12, thread, 0.03, 3)
    return stage(CROWN[1], CROWN[0])


def drawer():
    """A frame, a groove, and a field that rises from it; the middle may be stretched."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    w, h = DRAWER
    frame = wood("frame", "0b0705", "231811", "x", 0.36, 0.9, 14.0, 0.25)
    field = wood("field", "0d0805", "2a1d15", "x", 0.32, 0.8, 63.0, 0.3)
    thread = brass("thread", 0.2)
    bar(-w, w, 0.5, 2, -4, h + 4, frame, 0.02)
    m = 0.75
    bar(-w / 2 + m, w / 2 - m, -0.05, 2, m, h - m, field, 0.3, 5)
    a = m + 0.95
    for x0, x1, z0, z1 in ((-w / 2 + a, w / 2 - a, a, a + 0.07), (-w / 2 + a, w / 2 - a, h - a - 0.07, h - a), (-w / 2 + a, -w / 2 + a + 0.07, a, h - a), (w / 2 - a - 0.07, w / 2 - a, a, h - a)):
        bar(x0, x1, -0.09, 0.2, z0, z1, thread, 0.02, 2)
    return stage(h, w)


if __name__ == "__main__":
    what, path, ppc, samples = sys.argv[1], Path(sys.argv[2]).resolve(), float(sys.argv[3]), int(sys.argv[4])
    random.seed(4)
    scene, tall = {"raf": bay, "plaka": plate, "tac": crown, "cekmece": drawer}[what]()
    wide = {"raf": BAY, "plaka": 30.0, "tac": CROWN[0], "cekmece": DRAWER[0]}[what]
    shoot(scene, path, round(wide * ppc), round(tall * ppc), samples)
