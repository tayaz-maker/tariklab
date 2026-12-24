"""One leather binding, photographed.

    python kitap.py <slug> <out.png> <height px> <samples> [yan|on|sirt]

yan: standing on the shelf, turned a little, with its own shadow (transparent picture).
on:  seen straight from the front, for the moment it is opened.
sirt: only its spine, as it stands between the others on a narrow shelf.
Reads kitaplar.json (leather), the four plates of the game that levha.mjs writes and the two sheets of leather
(deri-on.png, deri-sirt.png) that grain.c makes.
"""
import json, math, sys
from pathlib import Path

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
PI, S, C = math.pi, math.sin, math.cos
W, H, T = 15.2, 23.0, 3.5  # centimetres: board with spine, height, thickness
HINGE, DIP = 1.42, 0.36  # the groove between spine and board
R, LIP = 0.14, 0.32  # rounded edges of the board, how far the cover reaches round them
BANDS = [3.0, 6.2, 16.0, 19.2]  # raised bands of the spine, from the top
TURN, FAR = 26.0, 86.0  # how far it is turned on the shelf, where the camera stands
FIELD = 26.4  # centimetres of picture height at the book
SPINE = 4.0  # centimetres of picture width for the spine


def lin(code):
    v = [int(code[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v) + (1,)


def link(o):
    bpy.context.scene.collection.objects.link(o)
    return o


def outline(n_spine=56, n_groove=26, n_board=46):
    """The cover seen from above, from the back of the spine to the fore edge: x, y, outward normal, how much spine it is."""
    front = -T / 2
    p = []
    for i in range(n_spine + 1):
        f = PI / 2 - PI * i / n_spine
        c = max(0.0, C(f))
        p.append((0.42 - 0.62 * c**0.6, (T / 2 - 0.12) * S(f), c))
    for i in range(1, n_groove + 1):
        t = i / n_groove
        p.append((0.42 + (HINGE - 0.42) * t, front + 0.12 * (1 - min(1, t * 3)) ** 2 + DIP * S(PI * t) ** 2, 0))
    for i in range(1, n_board + 1):
        p.append((HINGE + (W - HINGE) * i / n_board, front, 0))
    out = []
    for i, (x, y, k) in enumerate(p):
        a, b = p[max(0, i - 1)], p[min(len(p) - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        n = math.hypot(dx, dy) or 1
        out.append((x, y, dy / n, -dx / n, k))
    return out, n_spine


def cover(material, side=0.0):
    """side: how far the lettering of the spine moves to stand in its middle when it is seen straight on."""
    line, spine = outline()
    arc = [0]
    for a, b in zip(line, line[1:]):
        arc.append(arc[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    middle = arc[spine] / 2
    round_ = [(R * (1 - S(PI / 2 * j / 6)), R * (1 - C(PI / 2 * j / 6))) for j in range(7)]
    rows = [(R, LIP), (0, LIP * 0.75)] + round_[::-1] + [(R + 0.1 * i, 0) for i in range(1, int((H - 2 * R) / 0.1))]
    rows += [(H - z, d) for z, d in round_] + [(H, LIP * 0.75), (H - R, LIP)]
    fore = [(R * S(PI / 2 * j / 6), R * (1 - C(PI / 2 * j / 6))) for j in range(1, 7)] + [(R, LIP)]
    v, front_uv, spine_uv = [], [], []
    for z, d in rows:
        for i, (x, y, nx, ny, k) in enumerate(line):
            u = 0
            if k > 0:
                for band in BANDS:
                    q = abs((H - z) - band) / 0.3
                    if q < 1:
                        u += 0.17 * (1 - q * q) ** 1.5 * min(1, k * 2.2)
            v.append((x + nx * (u - d), y + ny * (u - d), z))
            front_uv.append((x / W, z / H))
            spine_uv.append(((arc[i] - middle + side + 2.6) / 5.2 if i <= spine + 6 else 9, z / H))
        for a, b in fore:
            v.append((W + a, -T / 2 + max(b, d), z))
            front_uv.append((2, z / H))
            spine_uv.append((9, z / H))
    n = len(line) + len(fore)
    f = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(rows) - 1) for i in range(n - 1)]
    me = bpy.data.meshes.new("cover")
    me.from_pydata(v, [], f)
    me.materials.append(material)
    for name, uv in (("on", front_uv), ("sirt", spine_uv)):
        layer = me.uv_layers.new(name=name)
        for loop in me.loops:
            layer.data[loop.index].uv = uv[loop.vertex_index]
    for face in me.polygons:
        face.use_smooth = True
    return link(bpy.data.objects.new("cover", me))


def box(x0, x1, y0, y1, z0, z1, material):
    v = [(x, y, z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
    f = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    me = bpy.data.meshes.new("box")
    me.from_pydata(v, [], f)
    me.materials.append(material)
    return link(bpy.data.objects.new("box", me))


class Nodes:
    """A small helper to wire a material."""

    def __init__(self, name):
        self.m = bpy.data.materials.new(name)
        self.m.use_nodes = True
        self.t = self.m.node_tree
        self.t.nodes.clear()

    def add(self, kind, **k):
        n = self.t.nodes.new(kind)
        for a, b in k.items():
            setattr(n, a, b)
        return n

    def wire(self, a, b):
        self.t.links.new(a, b)

    def math(self, op, *args):
        n = self.add("ShaderNodeMath", operation=op)
        for i, x in enumerate(args):
            if isinstance(x, (int, float)):
                n.inputs[i].default_value = x
            else:
                self.wire(x, n.inputs[i])
        return n.outputs[0]

    def ramp(self, value, a, b, c=0.0, d=1.0):
        n = self.add("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP")
        self.wire(value, n.inputs[0])
        for i, x in zip((1, 2, 3, 4), (a, b, c, d)):
            n.inputs[i].default_value = x
        return n.outputs[0]

    def mix(self, factor, a, b):
        n = self.add("ShaderNodeMix", data_type="RGBA")
        for i, x in ((0, factor), (6, a), (7, b)):
            if isinstance(x, (int, float, tuple)):
                n.inputs[i].default_value = x
            else:
                self.wire(x, n.inputs[i])
        return n.outputs[2]

    def noise(self, at, scale, detail=4):
        n = self.add("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value, n.inputs["Detail"].default_value = scale, detail
        self.wire(at, n.inputs["Vector"])
        return n

    def picture(self, path, uv, colour):
        n = self.add("ShaderNodeTexImage", extension="CLIP", interpolation="Cubic")
        n.image = bpy.data.images.load(str(path))
        n.image.colorspace_settings.name = "sRGB" if colour else "Non-Color"
        u = self.add("ShaderNodeUVMap", uv_map=uv)
        self.wire(u.outputs[0], n.inputs[0])
        return n.outputs[0]

    def bump(self, height, strength, distance, below=None, invert=False):
        n = self.add("ShaderNodeBump", invert=invert)
        n.inputs["Strength"].default_value, n.inputs["Distance"].default_value = strength, distance
        self.wire(height, n.inputs["Height"])
        if below is not None:
            self.wire(below, n.inputs["Normal"])
        return n.outputs[0]


def leather(book, plates, slug):
    """Grained leather with coloured foil pressed into it. The plates say where (white) and in which colour."""
    g = Nodes("leather")
    skins = []
    for part in ("on", "sirt"):
        s = g.add("ShaderNodeSeparateColor")
        g.wire(g.picture(plates / f"deri-{part}.png", part, False), s.inputs[0])
        skins.append(s.outputs)
    # the spine has a sheet of its own; its blue channel says where it lies
    of = lambda i: g.math("ADD", g.math("MULTIPLY", skins[1][i], skins[1][2]), g.math("MULTIPLY", skins[0][i], g.math("SUBTRACT", 1.0, skins[1][2])))
    grain, wide = g.math("MULTIPLY", of(0), 1.27), of(1)
    masks, colours = [], []
    for part in ("on", "sirt"):
        s = g.add("ShaderNodeSeparateColor")
        g.wire(g.picture(plates / f"{slug}-{part}.png", part, False), s.inputs[0])
        masks.append(s.outputs[0])
        colours.append(g.picture(plates / f"{slug}-{part}-renk.png", part, True))
    mask = g.math("MAXIMUM", *masks)
    ink = g.mix(g.ramp(masks[1], 0.0, 0.02), colours[0], colours[1])

    skin = g.add("ShaderNodeBsdfPrincipled")
    base = lin(book["deri"])
    dark = tuple(x * 0.7 for x in base[:3]) + (1,)
    light = tuple(min(1, x * 1.3 + 0.0015) for x in base[:3]) + (1,)
    g.wire(g.mix(g.math("MULTIPLY", g.ramp(grain, 0.25, 1.05), g.ramp(wide, 0.2, 0.8, 0.55, 1.0)), dark, light), skin.inputs["Base Color"])
    g.wire(g.math("ADD", g.math("MULTIPLY", g.ramp(grain, 0.2, 1.1), -0.13), g.math("ADD", g.math("MULTIPLY", wide, 0.1), 0.49)), skin.inputs["Roughness"])
    skin.inputs["Specular IOR Level"].default_value = 0.5
    pressed = g.bump(mask, 0.9, 0.035, g.bump(grain, 0.55, 0.045), invert=True)
    g.wire(pressed, skin.inputs["Normal"])

    foil = g.add("ShaderNodeBsdfPrincipled")
    foil.inputs["Metallic"].default_value = book.get("maden", 0.82)
    g.wire(ink, foil.inputs["Base Color"])
    g.wire(g.math("ADD", g.math("MULTIPLY", grain, 0.06), 0.26), foil.inputs["Roughness"])
    g.wire(g.bump(mask, 0.55, 0.03, g.bump(grain, 0.17, 0.05), invert=True), foil.inputs["Normal"])

    # the foil is a breath thinner where the grain is deepest
    cover_ = g.math("MULTIPLY", mask, g.math("ADD", g.math("MULTIPLY", g.ramp(grain, 0.0, 0.2), 0.16), 0.84))
    both = g.add("ShaderNodeMixShader")
    g.wire(cover_, both.inputs[0])
    g.wire(skin.outputs[0], both.inputs[1])
    g.wire(foil.outputs[0], both.inputs[2])
    out = g.add("ShaderNodeOutputMaterial")
    g.wire(both.outputs[0], out.inputs[0])
    return g.m


def paper():
    g = Nodes("paper")
    p = g.add("ShaderNodeBsdfPrincipled")
    m = g.add("ShaderNodeMapping")
    g.wire(g.add("ShaderNodeTexCoord").outputs["Object"], m.inputs[0])
    m.inputs["Scale"].default_value = (0.05, 40, 0.05)
    g.wire(g.mix(g.noise(m.outputs[0], 5).outputs[0], lin("a08a62"), lin("e6d8b8")), p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = 0.8
    out = g.add("ShaderNodeOutputMaterial")
    g.wire(p.outputs[0], out.inputs[0])
    return g.m


def lamp(at, to, wide, tall, power, colour):
    l = bpy.data.lights.new("lamp", "AREA")
    l.energy, l.shape, l.size, l.size_y, l.color = power, "RECTANGLE", wide, tall, lin(colour)[:3]
    o = link(bpy.data.objects.new("lamp", l))
    o.location = at
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    o.visible_camera = False
    return o


def card(at, to, wide, tall, top, foot, power):
    """A lit card whose light falls off: what the foil mirrors. It lights nothing else."""
    g = Nodes("card")
    s = g.add("ShaderNodeSeparateXYZ")
    g.wire(g.add("ShaderNodeTexCoord").outputs["UV"], s.inputs[0])
    r = g.add("ShaderNodeValToRGB")
    e = r.color_ramp.elements
    e[0].color, e[1].color = lin(foot), lin(top)
    g.wire(g.math("ADD", g.math("MULTIPLY", s.outputs[1], 0.72), g.math("MULTIPLY", g.math("SUBTRACT", 1.0, s.outputs[0]), 0.28)), r.inputs[0])
    em = g.add("ShaderNodeEmission")
    em.inputs[1].default_value = power
    g.wire(r.outputs[0], em.inputs[0])
    out = g.add("ShaderNodeOutputMaterial")
    g.wire(em.outputs[0], out.inputs[0])
    me = bpy.data.meshes.new("card")
    me.from_pydata([(-wide / 2, -tall / 2, 0), (wide / 2, -tall / 2, 0), (wide / 2, tall / 2, 0), (-wide / 2, tall / 2, 0)], [], [(0, 1, 2, 3)])
    me.materials.append(g.m)
    layer = me.uv_layers.new(name="UVMap")
    for i, uv in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        layer.data[i].uv = uv
    o = link(bpy.data.objects.new("card", me))
    o.location = at
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("Z", "Y").to_euler()
    o.visible_camera = o.visible_shadow = o.visible_diffuse = False
    return o


def book(slug, plates, view):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    data = json.loads((HERE / "kitaplar.json").read_text())[slug]
    skin = leather(data, plates, slug)
    turn = link(bpy.data.objects.new("turn", None))
    for part in (cover(skin, 0.33 if view == "sirt" else 0.0), box(1.0, W - 0.3, -T / 2 + 0.62, T / 2 - 0.3, 0.3, H - 0.3, paper()), box(0.6, W + 0.12, T / 2 - 0.32, T / 2, 0, H, skin)):
        part.parent = turn
    angle = math.radians({"yan": TURN, "sirt": 90}.get(view, 0))
    turn.rotation_euler = (0, 0, angle)
    bpy.context.view_layer.update()
    at = lambda x, y, z: turn.matrix_world @ Vector((x, y, z))
    front = at(W / 2, -T / 2, H / 2) if view != "sirt" else at(-0.2, 0, H / 2)
    middle_x = {"yan": front.x - 0.75, "sirt": front.x}.get(view, W / 2 - 0.1)
    if view == "sirt":
        angle = 0.0  # the light comes to the spine as it comes to a cover that faces the reader

    camera = link(bpy.data.objects.new("camera", bpy.data.cameras.new("camera")))
    sc.camera = camera
    camera.data.clip_end = 500
    camera.location = (middle_x, -FAR, H / 2 + 1.2)
    camera.rotation_euler = (PI / 2, 0, 0)
    camera.data.sensor_fit, camera.data.sensor_height = "VERTICAL", 36
    camera.data.lens = 36 * (FAR - 1.5) / FIELD
    camera.data.shift_y = -1.2 / FIELD

    world = bpy.data.worlds.new("world")
    sc.world = world
    world.use_nodes = True
    back = world.node_tree.nodes["Background"]
    back.inputs[0].default_value, back.inputs[1].default_value = lin("1f1b17"), 0.5
    normal = Vector((S(angle), -C(angle), 0))
    sight = Vector((0, 1, 0))
    mirror = sight - 2 * sight.dot(normal) * normal
    card(front + mirror * 78 + Vector((0, 0, 16)), front, 120, 130, "fff4dd", "6a4a26", 3.0)
    card(front + Vector((-78, 14, 14)), at(0, 0, H / 2), 70, 120, "ffe9c4", "4a3216", 2.2)
    lamp(front + Vector((-40, -52, 46)), front + Vector((-1, 0, 3)), 34, 30, 52000, "ffe9cc")  # the soft window
    lamp(front + Vector((-60, -12, 6)), at(0, 0, H / 2), 10, 40, 6200, "ffd8ac")  # along the spine
    lamp(front + Vector((6, -9, 46)), front + Vector((0, 0, 6)), 30, 8, 7600, "fff1dc")  # from the picture lamp above
    lamp(front + Vector((44, 26, 20)), at(W, 0, H / 2), 8, 34, 5200, "cfe0ff")  # a cool edge
    return sc, turn


def floor(sc):
    """The board it stands on and the wall behind it only keep the shadow."""
    g = Nodes("floor")
    p = g.add("ShaderNodeBsdfPrincipled")
    p.inputs["Base Color"].default_value = lin("5a3a20")
    out = g.add("ShaderNodeOutputMaterial")
    g.wire(p.outputs[0], out.inputs[0])
    me = bpy.data.meshes.new("floor")
    me.from_pydata([(-60, -16, 0), (80, -16, 0), (80, 16, 0), (-60, 16, 0)], [], [(0, 1, 2, 3)])
    me.materials.append(g.m)
    o = link(bpy.data.objects.new("floor", me))
    o.is_shadow_catcher = True


def shoot(sc, path, wide, tall, samples):
    r = sc.render
    r.resolution_x, r.resolution_y, r.film_transparent = wide, tall, True
    r.image_settings.file_format, r.image_settings.color_mode, r.image_settings.color_depth, r.filepath = "PNG", "RGBA", "16", str(path)
    cy = sc.cycles
    cy.device, cy.samples = "CPU", samples
    cy.use_adaptive_sampling, cy.adaptive_threshold = True, 0.015
    cy.use_denoising, cy.denoiser = True, "OPENIMAGEDENOISE"
    cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.sample_clamp_indirect = 6, 3, 4, 6
    sc.view_settings.view_transform, sc.view_settings.look = "AgX", "AgX - Medium High Contrast"
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    slug, path, tall, samples = sys.argv[1], Path(sys.argv[2]).resolve(), int(sys.argv[3]), int(sys.argv[4])
    view = sys.argv[5] if len(sys.argv) > 5 else "yan"
    scene, _ = book(slug, Path(sys.argv[6]) if len(sys.argv) > 6 else HERE / "levha", view)
    if view != "on":
        floor(scene)
    shoot(scene, path, round(tall * (SPINE / FIELD if view == "sirt" else 0.68)), tall, samples)
