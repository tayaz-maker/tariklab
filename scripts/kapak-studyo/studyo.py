"""Shared parts of the cover studio: materials, simple bodies, lamps, camera.

Every cover of tariklab.com is a door, built in code here and photographed with Blender's Cycles. Nothing is drawn by a
picture service and nothing is taken from anywhere else. See README.md for how to run it.
"""
import math
import random

import bpy
from mathutils import Vector

PI = math.pi
S, C = math.sin, math.cos


def lin(hexa):
    """A colour as people write it (sRGB hex) to what the renderer counts with."""
    v = [int(hexa[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4) for c in v) + (1,)


def clean():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    return sc


def link(o):
    bpy.context.scene.collection.objects.link(o)
    return o


# ------------------------------------------------------------------ materials
def mat(
    name,
    a,
    rough=0.5,
    metal=0.0,
    b=None,
    scale=3.0,
    detail=8,
    stretch=(1, 1, 1),
    bump=0.0,
    bump_scale=None,
    coat=0.0,
    emit=0.0,
    emit_color=None,
    glass=0.0,
    ior=1.45,
    wear=None,
    wear_width=0.012,
    rough_b=None,
    sheen=0.0,
    contrast=(0.35, 0.65),
    alpha=1.0,
):
    """One material: colour a (and b in patches), roughness, relief, worn edges."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = lin(a)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    p.inputs["Coat Weight"].default_value = coat
    p.inputs["Coat Roughness"].default_value = 0.08
    p.inputs["IOR"].default_value = ior
    p.inputs["Transmission Weight"].default_value = glass
    p.inputs["Sheen Weight"].default_value = sheen
    p.inputs["Alpha"].default_value = alpha
    if emit:
        p.inputs["Emission Color"].default_value = lin(emit_color or a)
        p.inputs["Emission Strength"].default_value = emit
    new, wire = nt.nodes.new, nt.links.new
    if b or bump or rough_b is not None:
        tc = new("ShaderNodeTexCoord")
        mp = new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = stretch
        wire(tc.outputs["Object"], mp.inputs["Vector"])
        n = new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = scale
        n.inputs["Detail"].default_value = detail
        n.inputs["Roughness"].default_value = 0.62
        wire(mp.outputs[0], n.inputs["Vector"])
        r = new("ShaderNodeMapRange")
        r.inputs["From Min"].default_value, r.inputs["From Max"].default_value = contrast
        wire(n.outputs["Fac"], r.inputs["Value"])
        if b:
            mx = new("ShaderNodeMix")
            mx.data_type = "RGBA"
            mx.inputs[6].default_value, mx.inputs[7].default_value = lin(a), lin(b)
            wire(r.outputs[0], mx.inputs[0])
            wire(mx.outputs[2], p.inputs["Base Color"])
        if rough_b is not None:
            rr = new("ShaderNodeMapRange")
            rr.inputs["From Min"].default_value, rr.inputs["From Max"].default_value = contrast
            rr.inputs["To Min"].default_value, rr.inputs["To Max"].default_value = rough, rough_b
            wire(n.outputs["Fac"], rr.inputs["Value"])
            wire(rr.outputs[0], p.inputs["Roughness"])
        if bump:
            n2 = n
            if bump_scale:
                n2 = new("ShaderNodeTexNoise")
                n2.inputs["Scale"].default_value = bump_scale
                n2.inputs["Detail"].default_value = 6
                wire(mp.outputs[0], n2.inputs["Vector"])
            bm = new("ShaderNodeBump")
            bm.inputs["Strength"].default_value = bump
            bm.inputs["Distance"].default_value = 0.02
            wire(n2.outputs["Fac"], bm.inputs["Height"])
            wire(bm.outputs[0], p.inputs["Normal"])
    if wear:
        # where an edge is rounded the paint is gone
        g, bv, d = new("ShaderNodeNewGeometry"), new("ShaderNodeBevel"), new("ShaderNodeVectorMath")
        bv.samples = 4
        bv.inputs["Radius"].default_value = wear_width
        d.operation = "DOT_PRODUCT"
        wire(bv.outputs[0], d.inputs[0])
        wire(g.outputs["Normal"], d.inputs[1])
        tc2, nn = new("ShaderNodeTexCoord"), new("ShaderNodeTexNoise")
        nn.inputs["Scale"].default_value = 7
        nn.inputs["Detail"].default_value = 9
        wire(tc2.outputs["Object"], nn.inputs["Vector"])
        k = new("ShaderNodeMapRange")
        k.inputs["From Min"].default_value, k.inputs["From Max"].default_value = 0.4, 0.68
        k.inputs["To Min"].default_value, k.inputs["To Max"].default_value = 0.0, 2.6
        wire(nn.outputs["Fac"], k.inputs["Value"])
        away, much = new("ShaderNodeMath"), new("ShaderNodeMath")
        away.operation, much.operation = "SUBTRACT", "MULTIPLY"
        away.inputs[0].default_value = 1.0
        wire(d.outputs["Value"], away.inputs[1])
        wire(away.outputs[0], much.inputs[0])
        wire(k.outputs[0], much.inputs[1])
        e = new("ShaderNodeMapRange")
        e.inputs["From Min"].default_value, e.inputs["From Max"].default_value = 0.03, 0.1
        wire(much.outputs[0], e.inputs["Value"])
        mx = new("ShaderNodeMix")
        mx.data_type = "RGBA"
        wire(e.outputs[0], mx.inputs[0])
        src = p.inputs["Base Color"].links
        if src:
            wire(src[0].from_socket, mx.inputs[6])
        else:
            mx.inputs[6].default_value = lin(a)
        mx.inputs[7].default_value = lin(wear)
        wire(mx.outputs[2], p.inputs["Base Color"])
    return m


def glow(name, color, strength):
    """A surface that is a lamp."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    e, o = nt.nodes.new("ShaderNodeEmission"), nt.nodes.new("ShaderNodeOutputMaterial")
    e.inputs["Color"].default_value = lin(color)
    e.inputs["Strength"].default_value = strength
    nt.links.new(e.outputs[0], o.inputs[0])
    return m


def flame(name, low="ff3000", mid="ff7a00", top="ffb52a", power=1.25, height=0.3):
    """Fire: deep orange at the foot, yellow in the heart, and see-through towards its edge."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    new, wire = nt.nodes.new, nt.links.new
    tc, sep, mr = new("ShaderNodeTexCoord"), new("ShaderNodeSeparateXYZ"), new("ShaderNodeMapRange")
    mr.inputs["From Max"].default_value = height
    wire(tc.outputs["Object"], sep.inputs[0])
    wire(sep.outputs[2], mr.inputs["Value"])
    r = new("ShaderNodeValToRGB")
    e = r.color_ramp.elements
    e[0].position, e[0].color = 0.0, lin(low)
    e[1].position, e[1].color = 1.0, lin(low)
    for p, c in ((0.25, top), (0.6, mid)):
        q = e.new(p)
        q.color = lin(c)
    wire(mr.outputs[0], r.inputs[0])
    em, tr, mx, lw, ou = new("ShaderNodeEmission"), new("ShaderNodeBsdfTransparent"), new("ShaderNodeMixShader"), new("ShaderNodeLayerWeight"), new("ShaderNodeOutputMaterial")
    em.inputs["Strength"].default_value = power
    lw.inputs["Blend"].default_value = 0.42
    wire(r.outputs[0], em.inputs["Color"])
    wire(lw.outputs["Facing"], mx.inputs[0])
    wire(em.outputs[0], mx.inputs[1])
    wire(tr.outputs[0], mx.inputs[2])
    wire(mx.outputs[0], ou.inputs[0])
    return m


def fire(x, y, z, size, seed=1):
    """A handful of tongues, each bent a little."""
    r = random.Random(seed)
    for k in range(7):
        s = size * (1.0 if k == 0 else r.uniform(0.45, 0.8))
        dx, dy = (0, 0) if k == 0 else (r.uniform(-0.55, 0.55) * size, r.uniform(-0.4, 0.4) * size)
        h, w, bend, ph = s * r.uniform(2.3, 3.0), s * 0.62, r.uniform(-0.35, 0.35) * s, r.uniform(0, 6)
        rows, n = 26, 20
        v, f = [], []
        for j in range(rows + 1):
            t = j / rows
            rad = w * (max(0.0, S(PI * t ** 0.62)) ** 0.9) * (1 - 0.35 * t) + 0.0004
            cx, cy = bend * t * t + 0.12 * s * S(5 * t + ph) * t, 0.05 * s * C(4 * t + ph) * t
            for i in range(n):
                a = 2 * PI * i / n
                v.append((cx + rad * C(a), cy + rad * S(a), t * h))
        for j in range(rows):
            for i in range(n):
                f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
        o = body("alev", v, f, flame(f"alev{seed}{k}", height=h), smooth=True)
        o.location = (x + dx, y + dy, z)


def marble(name, a, b, vein, scale=1.1, rough=0.12, band=(0.482, 0.518), coat=0.4):
    m = mat(name, a, rough=rough, b=b, scale=scale, detail=12, coat=coat, contrast=(0.32, 0.68))
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    new, wire = nt.nodes.new, nt.links.new
    tc, n = new("ShaderNodeTexCoord"), new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = scale * 0.8
    n.inputs["Detail"].default_value = 9
    n.inputs["Roughness"].default_value = 0.6
    n.inputs["Distortion"].default_value = 1.6
    wire(tc.outputs["Object"], n.inputs["Vector"])
    r = new("ShaderNodeValToRGB")
    e = r.color_ramp.elements
    e[0].position, e[0].color = band[0], (0, 0, 0, 1)
    e[1].position, e[1].color = band[1], (0, 0, 0, 1)
    q = e.new((band[0] + band[1]) / 2)
    q.color = (1, 1, 1, 1)
    wire(n.outputs["Fac"], r.inputs[0])
    mx = new("ShaderNodeMix")
    mx.data_type = "RGBA"
    wire(r.outputs[0], mx.inputs[0])
    wire(p.inputs["Base Color"].links[0].from_socket, mx.inputs[6])
    mx.inputs[7].default_value = lin(vein)
    wire(mx.outputs[2], p.inputs["Base Color"])
    return m


def wood(name, a, b, rough=0.4, coat=0.3, along="z", bump=0.12, wear=None, ring=1.0):
    """Long grain along one axis."""
    st = {"z": (14, 14, 0.9), "x": (0.9, 14, 14), "y": (14, 0.9, 14)}[along]
    return mat(name, a, rough=rough, b=b, scale=1.6 * ring, detail=10, stretch=st, bump=bump, coat=coat, contrast=(0.3, 0.7), wear=wear)


# -------------------------------------------------------------------- bodies
def body(name, verts, faces, m, smooth=False, bevel=0.0, seg=2):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.materials.append(m)
    if smooth:
        for f in me.polygons:
            f.use_smooth = True
    o = link(bpy.data.objects.new(name, me))
    if bevel:
        md = o.modifiers.new("b", "BEVEL")
        md.width, md.segments, md.limit_method = bevel, seg, "ANGLE"
        md.harden_normals = False
    return o


def box(x, y, z, w, d, h, m, bevel=0.006, seg=2, name="k"):
    """Centre in x and y, foot in z."""
    a, b = w / 2, d / 2
    v = [(sx * a, sy * b, zz) for zz in (0, h) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    f = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    o = body(name, v, f, m, bevel=min(bevel, w / 2.2, d / 2.2, h / 2.2), seg=seg)
    o.location = (x, y, z)
    return o


def turn(profile, m, at=(0, 0, 0), n=48, axis="z", name="t"):
    """A body from the lathe: profile = [(radius, height), …]."""
    v, f = [], []
    for r, h in profile:
        for i in range(n):
            a = 2 * PI * i / n
            v.append((r * C(a), r * S(a), h))
    for j in range(len(profile) - 1):
        for i in range(n):
            k = (i + 1) % n
            f.append((j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i))
    if profile[0][0] > 0:
        f.append(tuple(reversed(range(n))))
    if profile[-1][0] > 0:
        f.append(tuple(range((len(profile) - 1) * n, len(profile) * n)))
    o = body(name, v, f, m, smooth=True)
    md = o.modifiers.new("e", "EDGE_SPLIT")
    md.split_angle = math.radians(38)
    o.location = at
    o.rotation_euler = {"z": (0, 0, 0), "y": (PI / 2, 0, 0), "x": (0, PI / 2, 0)}[axis]
    return o


def rod(x, y, z, r, h, m, axis="z", n=32, top=None):
    """A cylinder; for axis y or x it is centred on its place."""
    t = r if top is None else top
    if axis == "z":
        return turn([(r, 0), (t, h)], m, (x, y, z), n, "z")
    return turn([(r, -h / 2), (t, h / 2)], m, (x, y, z), n, axis)


def ball(x, y, z, r, m, n=32, squash=1.0):
    p = [(max(1e-4, r * S(PI * i / n)), -r * C(PI * i / n) * squash) for i in range(n + 1)]
    p[0], p[-1] = (0, -r * squash), (0, r * squash)
    v, f = [], []
    k = n
    for rr, h in p[1:-1]:
        for i in range(k):
            a = 2 * PI * i / k
            v.append((rr * C(a), rr * S(a), h))
    v += [(0, 0, -r * squash), (0, 0, r * squash)]
    rows = len(p) - 2
    for j in range(rows - 1):
        for i in range(k):
            q = (i + 1) % k
            f.append((j * k + i, j * k + q, (j + 1) * k + q, (j + 1) * k + i))
    for i in range(k):
        q = (i + 1) % k
        f.append((rows * k, q, i))
        f.append((rows * k + 1, (rows - 1) * k + i, (rows - 1) * k + q))
    o = body("b", v, f, m, smooth=True)
    o.location = (x, y, z)
    return o


def ring(x, y, z, R, r, m, axis="y", n=64, k=16, arc=(0, 2 * PI)):
    """A torus, or a part of one."""
    v, f = [], []
    whole = abs(arc[1] - arc[0] - 2 * PI) < 1e-6
    N = n if whole else n + 1
    for i in range(N):
        a = arc[0] + (arc[1] - arc[0]) * i / n
        for j in range(k):
            b = 2 * PI * j / k
            q = R + r * C(b)
            v.append((q * C(a), q * S(a), r * S(b)))
    for i in range(n):
        for j in range(k):
            a, b = i * k + j, i * k + (j + 1) % k
            c, d = ((i + 1) % N) * k + (j + 1) % k, ((i + 1) % N) * k + j
            f.append((a, d, c, b))
    o = body("r", v, f, m, smooth=True)
    o.location = (x, y, z)
    o.rotation_euler = {"z": (0, 0, 0), "y": (PI / 2, 0, 0), "x": (0, PI / 2, 0)}[axis]
    return o


def tube(points, r, m, n=14, closed=False, name="tube"):
    """A round bar along points."""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = r, max(2, n // 4), True
    sp = cu.splines.new("POLY")
    sp.points.add(len(points) - 1)
    for q, p in zip(sp.points, points):
        q.co = (*p, 1)
    sp.use_cyclic_u, sp.use_smooth = closed, True
    cu.materials.append(m)
    return link(bpy.data.objects.new(name, cu))


def prism(outline, y, depth, m, bevel=0.0, holes=(), name="pr"):
    """A flat shape in the x-z plane with a thickness, holes allowed."""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions, cu.fill_mode = "2D", "BOTH"
    cu.extrude, cu.bevel_depth, cu.bevel_resolution = depth / 2 - bevel, bevel, 1
    for pts in (outline, *holes):
        sp = cu.splines.new("POLY")
        sp.points.add(len(pts) - 1)
        for q, (a, b) in zip(sp.points, pts):
            q.co = (a, b, 0, 1)
        sp.use_cyclic_u = True
    cu.materials.append(m)
    o = link(bpy.data.objects.new(name, cu))
    o.location, o.rotation_euler = (0, y, 0), (PI / 2, 0, 0)
    return o


def grid(nx, nz, at, m, smooth=True, thick=0.0):
    """A sheet: at(u, v) -> (x, y, z) for u, v in 0..1."""
    v = [at(i / nx, j / nz) for j in range(nz + 1) for i in range(nx + 1)]
    f = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx)]
    o = body("g", v, f, m, smooth=smooth)
    if thick:
        md = o.modifiers.new("s", "SOLIDIFY")
        md.thickness, md.offset = thick, 0
    return o


def arch(w, spring, rise, n=24, foot=0.0):
    """Outline of an opening with a (pointed or round) top, from the left foot over the top to the right foot."""
    pts = [(-w / 2, foot), (-w / 2, spring)]
    if rise > w / 2 * 1.02:
        # pointed: two arcs that meet in the middle
        h, a = rise, w / 2
        R = (a * a + h * h) / (2 * a)
        for i in range(1, n + 1):
            t = math.asin(min(1, h / R)) * i / n
            pts.append((-w / 2 + R - R * C(t), spring + R * S(t)))
        pts += [(-x, z) for x, z in reversed(pts[2:-1])]
    else:
        for i in range(1, 2 * n):
            t = PI * i / (2 * n)
            pts.append((-w / 2 * C(t), spring + rise * S(t)))
    return pts + [(w / 2, spring), (w / 2, foot)]


# ------------------------------------------------------- lamps, camera, world
def area(at, to, size, power, color="ffffff", size_y=None, seen=False, mirror=True):
    l = bpy.data.lights.new("a", "AREA")
    l.energy, l.size, l.color = power, size, lin(color)[:3]
    if size_y:
        l.shape, l.size_y = "RECTANGLE", size_y
    o = link(bpy.data.objects.new("a", l))
    o.location = at
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    o.visible_camera, o.visible_glossy = seen, mirror
    return o


def lamp(at, power, color="ffc98a", r=0.08):
    l = bpy.data.lights.new("n", "POINT")
    l.energy, l.color, l.shadow_soft_size = power, lin(color)[:3], r
    o = link(bpy.data.objects.new("n", l))
    o.location = at
    return o


def spot(at, to, power, color="ffffff", angle=40, blend=0.6, r=0.1):
    l = bpy.data.lights.new("s", "SPOT")
    l.energy, l.color, l.spot_size, l.spot_blend, l.shadow_soft_size = power, lin(color)[:3], math.radians(angle), blend, r
    o = link(bpy.data.objects.new("s", l))
    o.location = at
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    return o


def dawn(y, z0, z1, stops, width=60):
    """A sky as a tall lamp: stops = [(height 0..1, colour, strength), …]."""
    m = bpy.data.materials.new("gok")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    new, wire = nt.nodes.new, nt.links.new
    g, sep, mr = new("ShaderNodeNewGeometry"), new("ShaderNodeSeparateXYZ"), new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = z0, z1
    wire(g.outputs["Position"], sep.inputs[0])
    wire(sep.outputs[2], mr.inputs["Value"])
    r = new("ShaderNodeValToRGB")
    e = r.color_ramp.elements
    for i, (h, c, k) in enumerate(stops):
        q = e[i] if i < 2 else e.new(h)
        q.position, q.color = h, tuple(v * k for v in lin(c)[:3]) + (1,)
    wire(mr.outputs[0], r.inputs[0])
    em, ou = new("ShaderNodeEmission"), new("ShaderNodeOutputMaterial")
    wire(r.outputs[0], em.inputs["Color"])
    wire(em.outputs[0], ou.inputs[0])
    return body("gok", [(-width / 2, y, z0), (width / 2, y, z0), (width / 2, y, z1), (-width / 2, y, z1)], [(0, 1, 2, 3)], m)


def world(color="0a0d10", power=0.35):
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    w.use_nodes = True
    b = w.node_tree.nodes.get("Background")
    b.inputs[0].default_value, b.inputs[1].default_value = lin(color), power


# ---- the frame every door is seen in: 4.4 x 4.4 metres at the wall (y = 0)
FIELD = 4.4
EYE = 1.72
FAR = 9.0
FLOOR = 0.6  # metres of the picture below the threshold


def shoot(path, size, samples, exposure=0.0, field=FIELD, eye=EYE, far=FAR, mid=None, look="AgX - Medium High Contrast", wide=1.0):
    """Straight on, like a shift lens: the horizon stays at eye height, vertical lines stay vertical."""
    sc = bpy.context.scene
    c = bpy.data.cameras.new("k")
    o = link(bpy.data.objects.new("k", c))
    mid = field / 2 - FLOOR if mid is None else mid
    o.location, o.rotation_euler = (0, -far, eye), (PI / 2, 0, 0)
    c.sensor_width = 36
    c.lens = 36 * far / (field * wide)
    c.shift_y = (mid - eye) / (field * wide)
    c.clip_end = 400
    sc.camera = o
    render(path, int(size * wide), size, samples, exposure, look)


def render(path, w, h, samples, exposure=0.0, look="AgX - Medium High Contrast"):
    sc = bpy.context.scene
    r = sc.render
    r.resolution_x, r.resolution_y = w, h
    r.image_settings.file_format, r.image_settings.color_mode, r.filepath = "PNG", "RGB", path
    cy = sc.cycles
    cy.device, cy.samples, cy.use_adaptive_sampling, cy.adaptive_threshold = "CPU", samples, True, 0.02
    cy.use_denoising, cy.denoiser = True, "OPENIMAGEDENOISE"
    cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transmission_bounces, cy.volume_bounces = 8, 3, 4, 6, 0
    cy.caustics_reflective = cy.caustics_refractive = False
    cy.sample_clamp_indirect = 4
    v = sc.view_settings
    v.view_transform, v.look, v.exposure = "AgX", look, exposure
    bpy.ops.render.render(write_still=True)
