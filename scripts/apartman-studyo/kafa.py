# Studio for the neighbours: every head is built from code, lit like a portrait sitting.
import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree
import numpy as np

def lin(h):
    if isinstance(h, str): h = int(h.strip('#'), 16)
    return tuple((((h >> k) & 255) / 255) ** 2.2 for k in (16, 8, 0)) + (1,)

def temizle():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.engine = 'CYCLES'

# ---------------------------------------------------------------- materials
_mat = {}
def mat(ad, renk, rough=.5, sss=0, sheen=0, metal=0, coat=0, bump=0, olcek=60, tur='noise', spec=.5, emis=0, alpha=1, trans=0, ikinci=None, desen=None, dolcek=8, desik=.35):
    k = (ad, renk, rough, sss, sheen, metal, coat, bump, olcek, tur, ikinci, desen, dolcek, desik, alpha, trans, emis)
    if k in _mat: return _mat[k]
    m = bpy.data.materials.new(ad); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
    if not b:
        b = nt.nodes.new('ShaderNodeBsdfPrincipled'); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(b.outputs[0], o.inputs[0])
    b.inputs['Base Color'].default_value = lin(renk); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal; b.inputs['Specular IOR Level'].default_value = spec
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .12
    b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Sheen Roughness'].default_value = .35
    b.inputs['Alpha'].default_value = alpha; b.inputs['Transmission Weight'].default_value = trans
    if emis: b.inputs['Emission Color'].default_value = lin(renk); b.inputs['Emission Strength'].default_value = emis
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.16, .06, .035); b.inputs['Subsurface Scale'].default_value = .5
    tc = nt.nodes.new('ShaderNodeTexCoord')
    if bump:
        if tur == 'weave':
            t = nt.nodes.new('ShaderNodeTexWave'); t.inputs['Scale'].default_value = olcek; t.inputs['Distortion'].default_value = 1.2; t.bands_direction = 'DIAGONAL'
        else:
            t = nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = olcek; t.inputs['Detail'].default_value = 6
        nt.links.new(tc.outputs['Object'], t.inputs['Vector'])
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02
        nt.links.new(t.outputs[0 if tur != 'weave' else 1], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    if ikinci:
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = lin(renk); mx.inputs[7].default_value = lin(ikinci)
        if desen == 'benek':
            v = nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = dolcek; v.inputs['Randomness'].default_value = .25; nt.links.new(tc.outputs['Object'], v.inputs['Vector'])
            c = nt.nodes.new('ShaderNodeMath'); c.operation = 'LESS_THAN'; c.inputs[1].default_value = desik; nt.links.new(v.outputs['Distance'], c.inputs[0]); nt.links.new(c.outputs[0], mx.inputs[0])
        elif desen == 'serit':
            w = nt.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = dolcek; w.bands_direction = 'DIAGONAL'; nt.links.new(tc.outputs['Object'], w.inputs['Vector'])
            c = nt.nodes.new('ShaderNodeMath'); c.operation = 'GREATER_THAN'; c.inputs[1].default_value = desik; nt.links.new(w.outputs[1], c.inputs[0]); nt.links.new(c.outputs[0], mx.inputs[0])
        elif desen == 'cizgi':
            w = nt.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = dolcek; w.bands_direction = 'X'; nt.links.new(tc.outputs['Object'], w.inputs['Vector'])
            c = nt.nodes.new('ShaderNodeMath'); c.operation = 'GREATER_THAN'; c.inputs[1].default_value = desik; nt.links.new(w.outputs[1], c.inputs[0]); nt.links.new(c.outputs[0], mx.inputs[0])
        elif desen == 'mix':
            n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = dolcek; nt.links.new(tc.outputs['Object'], n.inputs['Vector']); nt.links.new(n.outputs[0], mx.inputs[0])
        nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    _mat[k] = m
    return m

def ten(renk, allik=.2, benek=False, sakal=None):
    """Skin: soft light under the surface, warmer cheeks, nose and ears; stubble if asked."""
    m = bpy.data.materials.new('ten'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = .47; b.inputs['Specular IOR Level'].default_value = .42
    b.inputs['Subsurface Weight'].default_value = .22; b.inputs['Subsurface Radius'].default_value = (.2, .07, .04); b.inputs['Subsurface Scale'].default_value = .45
    tc = nt.nodes.new('ShaderNodeTexCoord'); son = None
    def karis(girdi, hedef, fak):
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        if girdi is None: mx.inputs[6].default_value = lin(renk)
        else: nt.links.new(girdi, mx.inputs[6])
        mx.inputs[7].default_value = lin(hedef); nt.links.new(fak, mx.inputs[0]); return mx.outputs[2]
    def leke(p, r, guc):
        d = nt.nodes.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; d.inputs[1].default_value = p; nt.links.new(tc.outputs['Object'], d.inputs[0])
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs['From Min'].default_value = r; mr.inputs['From Max'].default_value = r * .15; mr.inputs['To Max'].default_value = guc
        nt.links.new(d.outputs['Value'], mr.inputs['Value']); return mr.outputs[0]
    for p, r, g in [((.62, -.78, -.28), .5, allik), ((-.62, -.78, -.28), .5, allik), ((0, -1.25, -.12), .34, allik * .9), ((1.12, 0, .05), .4, allik), ((-1.12, 0, .05), .4, allik)]:
        son = karis(son, 'c1452f', leke(p, r, g))
    if sakal:
        z = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], z.inputs[0])
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs['From Min'].default_value = -.22; mr.inputs['From Max'].default_value = -.55; nt.links.new(z.outputs[2], mr.inputs['Value'])
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 70; nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
        q = nt.nodes.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; nt.links.new(mr.outputs[0], q.inputs[0]); nt.links.new(n.outputs[0], q.inputs[1])
        q2 = nt.nodes.new('ShaderNodeMath'); q2.operation = 'MULTIPLY'; q2.inputs[1].default_value = 1.05; nt.links.new(q.outputs[0], q2.inputs[0]); son = karis(son, sakal, q2.outputs[0])
    if benek:
        v = nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 9; nt.links.new(tc.outputs['Object'], v.inputs['Vector'])
        lt = nt.nodes.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = .16; nt.links.new(v.outputs['Distance'], lt.inputs[0])
        a = None
        for p in ((.45, -.95, -.12), (-.45, -.95, -.12), (0, -1.1, 0)):
            l = leke(p, .42, .6)
            if a is None: a = l
            else:
                x = nt.nodes.new('ShaderNodeMath'); x.operation = 'MAXIMUM'; nt.links.new(a, x.inputs[0]); nt.links.new(l, x.inputs[1]); a = x.outputs[0]
        q = nt.nodes.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; nt.links.new(lt.outputs[0], q.inputs[0]); nt.links.new(a, q.inputs[1]); son = karis(son, '8a4a26', q.outputs[0])
    nt.links.new(son, b.inputs['Base Color'])
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 55; n.inputs['Detail'].default_value = 5; nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .1; bp.inputs['Distance'].default_value = .02; nt.links.new(n.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    return m

# ---------------------------------------------------------------- shapes
def ekle(ad, me, m, duz=True):
    o = bpy.data.objects.new(ad, me); bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    if duz:
        for p in me.polygons: p.use_smooth = True
    return o
def kureler(parca, seg=28):
    bm = bmesh.new()
    for q in parca:
        x, y, z, a, b, c = q[:6]; rot = q[6] if len(q) > 6 else (0, 0, 0)
        M = Matrix.Translation((x, y, z)) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((a, b, c, 1))
        bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=1, matrix=M)
    return bm
def hamur(ad, parca, m, voxel=.045, yumusat=6, ek=None):
    """Clay: ellipsoids melted into one body."""
    bm = kureler(parca)
    if ek: ek(bm)
    me = bpy.data.meshes.new(ad); bm.to_mesh(me); bm.free()
    o = ekle(ad, me, m)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True
    s = o.modifiers.new('s', 'SMOOTH'); s.iterations = yumusat; s.factor = .5
    dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg); me2 = bpy.data.meshes.new_from_object(ev)
    o.modifiers.clear(); o.data = me2
    if m and not me2.materials: me2.materials.append(m)
    for p in me2.polygons: p.use_smooth = True
    return o
def boru(ad, yollar, m, kesit=1, seg=6, res=10):
    """yollar: list of [(x,y,z,r), …]; smooth tapered tubes in one object."""
    cu = bpy.data.curves.new(ad, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = seg // 2; cu.resolution_u = res; cu.use_fill_caps = True
    for y in yollar:
        s = cu.splines.new('NURBS'); s.points.add(len(y) - 1); s.order_u = min(4, len(y)); s.use_endpoint_u = True
        for p, q in zip(s.points, y): p.co = (q[0], q[1], q[2], 1); p.radius = max(.001, q[3])
        s.use_smooth = True
    if m: cu.materials.append(m)
    o = bpy.data.objects.new(ad, cu); bpy.context.scene.collection.objects.link(o); return o
def kutu(ad, x, y, z, a, b, c, m, rot=(0, 0, 0), pah=.03):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Diagonal((a, b, c, 1)))
    me = bpy.data.meshes.new(ad); bm.to_mesh(me); bm.free(); o = ekle(ad, me, m); o.location = (x, y, z); o.rotation_euler = rot
    if pah: v = o.modifiers.new('p', 'BEVEL'); v.width = pah; v.segments = 3
    return o
def halka(ad, x, y, z, R, r, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=(x, y, z), rotation=rot, major_segments=48, minor_segments=12); o = bpy.context.object; o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return o
def silindir(ad, x, y, z, r1, r2, h, m, rot=(0, 0, 0), pah=.02, n=40):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r1, radius2=r2, depth=h, location=(x, y, z), rotation=rot); o = bpy.context.object; o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    if pah: v = o.modifiers.new('p', 'BEVEL'); v.width = pah; v.segments = 3; v.limit_method = 'ANGLE'
    return o
def agac(o):
    dg = bpy.context.evaluated_depsgraph_get(); return BVHTree.FromObject(o, dg)
class Yuzey:
    """Finds the front of the face so features sit on the skin."""
    def __init__(s, *o): s.t = [agac(x) for x in o]
    def y(s, x, z, pay=0):
        en = 9
        for t in s.t:
            h = t.ray_cast(Vector((x, -6, z)), Vector((0, 1, 0)))
            if h[0] is not None: en = min(en, h[0].y)
        return (en if en < 9 else -.3) - pay

# ---------------------------------------------------------------- the face
def goz_mat(iris):
    m = bpy.data.materials.new('goz'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = .08; b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .02
    tc = nt.nodes.new('ShaderNodeTexCoord'); d = nt.nodes.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; d.inputs[1].default_value = (0, -1, 0); nt.links.new(tc.outputs['Object'], d.inputs[0])
    r = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(d.outputs['Value'], r.inputs[0]); e = r.color_ramp.elements
    e[0].position = 0; e[0].color = (.002, .002, .002, 1); e[1].position = 1; e[1].color = lin('e9e2d8')
    k = lin(iris); koyu = tuple(c * .28 for c in k[:3]) + (1,)
    for p, c in [(.23, (.002, .002, .002, 1)), (.27, k), (.42, tuple(min(1, c * 1.25) for c in k[:3]) + (1,)), (.52, koyu), (.58, lin('e9e2d8'))]:
        q = e.new(p); q.color = c
    nt.links.new(r.outputs[0], b.inputs['Base Color']); return m

def kapak(ad, x, y, z, r, m, ust=True, aci=0, egim=0, kirpik=None):
    """Eyelid: a shell of skin turned over the eyeball. aci: how far from the middle its edge rests."""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=r)
    sil = [v for v in bm.verts if v.co.z < -1e-4]; bmesh.ops.delete(bm, geom=sil, context='VERTS')
    me = bpy.data.meshes.new(ad); bm.to_mesh(me); bm.free(); o = ekle(ad, me, m)
    t = o.modifiers.new('k', 'SOLIDIFY'); t.thickness = .045; t.offset = 1
    b = o.modifiers.new('b', 'BEVEL'); b.width = .018; b.segments = 3; b.limit_method = 'ANGLE'; b.angle_limit = 1
    a = math.radians(aci); M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(egim, 4, 'Y') @ (Matrix.Rotation(-a, 4, 'X') if ust else Matrix.Rotation(a, 4, 'X') @ Matrix.Rotation(math.pi, 4, 'X'))
    o.matrix_world = M
    if kirpik:
        R = r + .04; yol = []
        for i in range(13):
            q = math.pi + (i / 12) * math.pi; p = M @ Vector((math.cos(q) * R, math.sin(q) * R, -.005)); yol.append((*p, .012 + .03 * math.sin(i / 12 * math.pi)))
        boru('kirpik', [yol], kirpik)
    return o

def yuz(T, ruh, m):
    """T: sizes and colours of one person. ruh: 0 angry, 1 cold, 2 fair, 3 warm."""
    g = T.get
    en, boy, cene, yanak = g('en', 1), g('boy', 1), g('cene', .5), g('yanak', .3)
    bn, bb, bz = g('burun', (.17, .3, .26)); gz = g('goz_z', .12); gx = g('goz_x', .42); gr = g('goz_r', .27) * 1.1
    gul = {0: -.02, 1: 0, 2: .02, 3: .09}[ruh]
    P = [(0, .1, .42 * boy, 1.04 * en, 1.06, .98 * boy), (0, -.08, -.3 * boy, .88 * en, .9, .8 * boy), (0, -.3, -.72 * boy, cene * 1.12, .58, .46), (0, -.42, -.95 * boy, cene * .8, .42, .26), (0, -.55, .42, .74 * en, .55, .3),
         (0, .26, -1.35, .52 * g('boyun', 1), .48, .95), (0, .3, -1.75, .66 * g('boyun', 1), .5, .5)]
    for s in (-1, 1):
        P += [(s * .46 * en, -.45, -.26 + gul, yanak + .13, .41, .36), (s * 1.02 * en, .1, .02, .13, .22, .3 * g('kulak', 1), (0, s * .18, s * .35)), (s * (1.1 * en + .03 * g('kulak', 1)), .16, .1, .07, .2 * g('kulak', 1), .3 * g('kulak', 1), (0, s * .2, s * .5)),
              (s * gx, -.72, gz + .3, .3, .2, .1)]
    # nose: bridge, body, tip, wings
    P += [(0, -.94, .14, .1 + bn * .15, .16, .3), (0, -1.0 - bb * .28, -.06 - bz * .35, bn * .72, bb * .7, bz * .8, (.35, 0, 0)), (0, -1.04 - bb * .52, -.16 - bz * .62, bn, bb * .55, bn * .85)]
    for s in (-1, 1): P.append((s * bn * .85, -1.0 - bb * .3, -.19 - bz * .62, bn * .5, bb * .45, bn * .5))
    P += g('ekyuz', [])
    kafa = hamur('kafa', P, m, voxel=.034, yumusat=9)
    # hollow the sockets a little so the lids have a place to sit
    for v in kafa.data.vertices:
        for s in (-1, 1):
            d = (Vector((v.co.x, v.co.z)) - Vector((s * gx, gz))).length
            if v.co.y < -.3 and d < .46: v.co.y += .19 * (1 - (d / .46) ** 2) ** 2
    kafa.data.update()
    Y = Yuzey(kafa)
    gm = goz_mat(g('iris', '3a2414')); bak = {0: (0, 0), 1: (.32, -.02), 2: (.06, 0), 3: (.04, .02)}[ruh]
    kirp = mat('kirpik', g('kirpik_r', '120c0a'), .5) if g('kirpik') else None
    acU = {0: 17, 1: 7, 2: 24, 3: 20}[ruh] - g('kapak', 0); acA = {0: 18, 1: 22, 2: 26, 3: 3}[ruh]; eg = {0: .26, 1: .04, 2: -.05, 3: -.08}[ruh]
    for s in (-1, 1):
        gy = Y.y(s * gx, gz) + gr * .78
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=1, location=(s * gx, gy, gz)); o = bpy.context.object; o.scale = (gr,) * 3; o.data.materials.append(gm)
        for p in o.data.polygons: p.use_smooth = True
        o.rotation_euler = (-bak[1], 0, bak[0] - s * .13)
        if not g('gozluk_koyu'):
            kapak('ust', s * gx, gy, gz, gr * 1.045, m, True, acU, s * eg, kirp); kapak('alt', s * gx, gy, gz, gr * 1.03, m, False, acA, s * (-.02 if ruh != 3 else .06))
    # brows
    kr, kk, kw = g('kas', ('1c1512', .06, .34)); km = mat('kas', kr, .75, sheen=.2, bump=.5, olcek=40)
    dz = {0: (-.0, -.17), 1: (0, -.02), 2: (.02, .03), 3: (.03, .1)}[ruh]
    for s in (-1, 1):
        yol = []
        for i in range(7):
            t = i / 6; x = s * (gx - kw * .82 + t * kw * 1.8); kem = math.sin(t * math.pi) * (.1 if ruh != 0 else .045)
            z = gz + .36 + g('kas_z', 0) + kem + dz[1] * (1 - t) + dz[0] * t - .05 * t; yol.append((x, Y.y(x, z, kk * .35), z, kk * (.75 + .5 * math.sin((t * .8 + .15) * math.pi)) * 1 * min(1, .45 + t * 2.4) * min(1, .18 + (1 - t) * 2.2)))
        boru('kas', [yol], km)
        if kk > .075:
            r = random.Random(3); tel = []
            for i in range(34):
                t = r.random(); x = s * (gx - kw * .8 + t * kw * 1.75); z = gz + .36 + g('kas_z', 0) + math.sin(t * math.pi) * (.1 if ruh else .045) + dz[1] * (1 - t) + dz[0] * t - .05 * t + (r.random() - .5) * kk
                y = Y.y(x, z, kk * .9); tel.append([(x, y + .04, z, .018), (x + s * .08, y - .03, z + .05, .016), (x + s * .16, y, z + .05 + r.random() * .04, .004)])
            boru('kastel', tel, km)
    # mouth
    mz = g('agiz_z', -.62); mw = g('agiz_w', .3); dud = mat('dudak', g('dudak', '94584a'), .38, sss=.15, coat=g('ruj', 0), spec=.5)
    kal = g('dudak_k', .042)
    if ruh == 3:
        n = 24; ust = []; alt = []; vs = []; fs = []; dv = []; df = []
        W = mw * 1.28
        for i in range(n + 1):
            u = -1 + 2 * i / n; x = u * W; zt = mz + .03 + .1 * u * u; zb = zt - .235 * math.sqrt(max(0, 1 - u * u)) * g('gulus', 1) - .004
            ust.append((x, Y.y(x, zt, .012), zt, kal * (.5 + .5 * (1 - u * u)))); alt.append((x, Y.y(x, zb, .012), zb, kal * (.6 + .6 * (1 - u * u))))
            for k in range(6): z = zt + (zb - zt) * k / 5; vs.append((x, Y.y(x, z, .008), z))
            for k in range(3): z = zt - .008 + max(zb - zt, -.1) * k / 2 * .92; dv.append((x * .96, Y.y(x, z, .02), z))
        for i in range(n):
            for k in range(5): a = i * 6 + k; fs.append((a, a + 1, a + 7, a + 6))
            for k in range(2): a = i * 3 + k; df.append((a, a + 1, a + 4, a + 3))
        me = bpy.data.meshes.new('ic'); me.from_pydata(vs, [], fs); ekle('ic', me, mat('agizici', '3a0c0c', .5))
        me = bpy.data.meshes.new('dis'); me.from_pydata(dv, [], df); ekle('dis', me, mat('dis', 'f2ebdf', .16, sss=.2, coat=.6))
        boru('dudak', [ust, alt], dud)
        kose = [[(s * W * 1.02, Y.y(s * W, mz + .13, .0) + .02, mz + .13, .03), (s * (W + .07), Y.y(s * (W + .07), mz + .18) + .02, mz + .18, .012)] for s in (-1, 1)]
    else:
        f = {0: lambda u: -.075 * u * u + .03, 1: lambda u: .012 * u, 2: lambda u: .06 * u * u - .02}[ruh]; W = mw * {0: .92, 1: .86, 2: 1}[ruh]; ust = []; alt = []
        for i in range(13):
            u = -1 + i / 6; x = u * W; z = mz + f(u); yuk = kal * (1 - abs(u) ** 2.4) * .9
            ust.append((x, Y.y(x, z + yuk * .55, .004), z + yuk * .7 + (.012 if abs(u) > .1 else 0), max(.007, yuk * .85))); alt.append((x, Y.y(x, z - yuk, .012), z - yuk * .95, max(.007, yuk * 1.15)))
        boru('dudak', [ust, alt], dud)
        ar = [(-W * 1.04 + i / 12 * W * 2.08, 0, 0, 0) for i in range(13)]
        boru('ara', [[(x, Y.y(x, mz + f(x / W), .012), mz + f(x / W), .011 + .006 * abs(x / W)) for x, *_ in ar]], mat('ara', '4a1a14', .7))
    return kafa, Y

# ---------------------------------------------------------------- hair
def sac_mat(renk, ikinci=None, rough=.42): return mat('sac' + str(renk), renk, rough, sheen=.15, bump=.35, olcek=22, spec=.55, ikinci=ikinci, desen='mix' if ikinci else None, dolcek=3)
def teller(ad, baslar, m, r=.05, tohum=1, seg=4):
    """baslar: list of guide polylines; each gets a tapered, slightly restless clump."""
    rr = random.Random(tohum); y = []
    for p in baslar:
        k = r * (.75 + rr.random() * .6); n = len(p); s = []
        for i, q in enumerate(p):
            t = i / (n - 1); w = k * (.2 + 1.2 * math.sin(math.pi * (.06 + t * .86))) * (1 if t < .97 else .3); s.append((q[0] + (rr.random() - .5) * r * .5, q[1] + (rr.random() - .5) * r * .5, q[2] + (rr.random() - .5) * r * .5, w))
        y.append(s)
    return boru(ad, y, m, seg=seg, res=6)

# ---------------------------------------------------------------- the sitting
def govde(renk, genis=1, m=None, yuk=0, ek=()):
    m = m or mat('kumas', renk, .82, sheen=.35, bump=.25, olcek=90, tur='weave')
    P = [(0, .35, -3.35 + yuk, 1.75 * genis, .95, 1.25), (0, .3, -2.2 + yuk, .72, .5, .42)]
    yuk += .32
    P = [(a, b, c + .32, *k) for a, b, c, *k in P]
    for s in (-1, 1): P += [(s * 1.35 * genis, .38, -2.85 + yuk, .72, .66, .62), (s * .8 * genis, .32, -2.42 + yuk, .7, .52, .36, (0, s * .32, 0)), (s * 1.8 * genis, .4, -3.7 + yuk, .62, .66, 1.2)]
    return hamur('govde', P + list(ek), m, voxel=.06, yumusat=5)
def isik():
    def alan(ad, yer, hedef, boy, guc, renk):
        l = bpy.data.lights.new(ad, 'AREA'); l.energy = guc; l.size = boy; l.color = renk; o = bpy.data.objects.new(ad, l); bpy.context.scene.collection.objects.link(o); o.location = yer
        o.rotation_euler = (Vector(hedef) - Vector(yer)).to_track_quat('-Z', 'Y').to_euler()
    alan('ana', (-4.2, -5.2, 3.6), (0, 0, -.2), 3.2, 560, (1, .86, .7)); alan('dolgu', (5, -5, .2), (0, 0, -.4), 5, 95, (.62, .76, 1))
    alan('kontur', (4.2, 3.6, 2.6), (0, 0, 0), 1.6, 900, (1, .8, .55)); alan('kontur2', (-4.4, 3.4, 1.4), (0, 0, -.3), 1.6, 420, (.55, .75, 1)); alan('tepe', (0, 1.2, 5.5), (0, .2, 0), 2.4, 190, (1, .93, .84))
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes.get('Background'); b.inputs[0].default_value = (.05, .055, .07, 1); b.inputs[1].default_value = .6
def cek(yol, w=480, h=536, ornek=48, uzak=12.8, z=-.06, mm=92, tepe=0):
    s = bpy.context.scene; c = bpy.data.cameras.new('k'); c.lens = mm; o = bpy.data.objects.new('k', c); s.collection.objects.link(o); o.location = (0, -uzak, z + .35); o.rotation_euler = (Vector((0, 0, z)) - o.location).to_track_quat('-Z', 'Y').to_euler(); s.camera = o
    r = s.render; r.resolution_x = w; r.resolution_y = h; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.filepath = yol
    cy = s.cycles; cy.device = 'CPU'; cy.samples = ornek; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 6; cy.transparent_max_bounces = 8; cy.sample_clamp_indirect = 4
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .15
    bpy.ops.render.render(write_still=True)
