import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kafa import *
S = math.sin; C = math.cos; PI = math.pi
def mermer(ad, a, b, damar, olcek=1.1, rough=.12, esik=(.482, .518)):
    m = bpy.data.materials.new(ad); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; p.inputs['Roughness'].default_value = rough; p.inputs['Coat Weight'].default_value = .4; p.inputs['Coat Roughness'].default_value = .05
    tc = nt.nodes.new('ShaderNodeTexCoord'); n1 = nt.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = olcek; n1.inputs['Detail'].default_value = 12; n1.inputs['Distortion'].default_value = 1.6; nt.links.new(tc.outputs['Object'], n1.inputs['Vector'])
    r1 = nt.nodes.new('ShaderNodeValToRGB'); r1.color_ramp.elements[0].color = lin(a); r1.color_ramp.elements[1].color = lin(b); r1.color_ramp.elements[0].position = .32; r1.color_ramp.elements[1].position = .7; nt.links.new(n1.outputs[0], r1.inputs[0])
    n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = olcek * .8; n2.inputs['Detail'].default_value = 9; n2.inputs['Roughness'].default_value = .6; n2.inputs['Distortion'].default_value = .9; nt.links.new(tc.outputs['Object'], n2.inputs['Vector'])
    r2 = nt.nodes.new('ShaderNodeValToRGB'); e = r2.color_ramp.elements; e[0].position = esik[0]; e[0].color = (0, 0, 0, 1); e[1].position = esik[1]; e[1].color = (0, 0, 0, 1); q = e.new((esik[0] + esik[1]) / 2); q.color = (.62, .62, .62, 1); nt.links.new(n2.outputs[0], r2.inputs[0])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = lin(damar); nt.links.new(r1.outputs[0], mx.inputs[6]); nt.links.new(r2.outputs[0], mx.inputs[0]); nt.links.new(mx.outputs[2], p.inputs['Base Color']); return m
def terrazzo():
    m = bpy.data.materials.new('mozaik'); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; p.inputs['Roughness'].default_value = .13; p.inputs['Coat Weight'].default_value = .5; p.inputs['Coat Roughness'].default_value = .04
    tc = nt.nodes.new('ShaderNodeTexCoord'); son = lin('8f8472')
    prev = None
    for i, (ol, es, rk) in enumerate([(7, .2, 'd9cdb4'), (11, .17, '3d3a33'), (9, .15, '6e3a2c'), (15, .18, 'efe6d2')]):
        v = nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = ol; mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (i * 3.1, i * 1.7, 0); nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], v.inputs['Vector'])
        l = nt.nodes.new('ShaderNodeMath'); l.operation = 'LESS_THAN'; l.inputs[1].default_value = es; nt.links.new(v.outputs['Distance'], l.inputs[0]); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = lin(rk)
        if prev is None: mx.inputs[6].default_value = son
        else: nt.links.new(prev, mx.inputs[6])
        nt.links.new(l.outputs[0], mx.inputs[0]); prev = mx.outputs[2]
    nt.links.new(prev, p.inputs['Base Color']); return m
ALTIN = lambda r=.24: mat('altin%s' % r, 'c9973f', r, metal=1)
def isikk(yer, hedef, boy, guc, renk, boy2=None, ayna=False):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = guc; l.size = boy; l.color = renk
    if boy2: l.shape = 'RECTANGLE'; l.size_y = boy2
    o = bpy.data.objects.new('a', l); bpy.context.scene.collection.objects.link(o); o.location = yer; o.rotation_euler = (Vector(hedef) - Vector(yer)).to_track_quat('-Z', 'Y').to_euler(); o.visible_glossy = ayna; return o
def nokta(yer, guc, renk, r=.12):
    l = bpy.data.lights.new('n', 'POINT'); l.energy = guc; l.color = renk; l.shadow_soft_size = r; o = bpy.data.objects.new('n', l); bpy.context.scene.collection.objects.link(o); o.location = yer
def kup(x, y, z, a, b, c, m, pah=.0): return kutu('k', x, y, z + c / 2, a, b, c, m, pah=pah)
def kaucuk(x, y, z, boy=1, tohum=1):
    """The rubber plant every entrance hall has had since the sixties."""
    r = random.Random(tohum); y1 = mat('yaprak', '2c5a33', .3, coat=.6, ikinci='4a7f42', desen='mix', dolcek=4); g = mat('govdea', '4a3a28', .8); silindir('saksi', x, y, z + .28 * boy, .26 * boy, .36 * boy, .56 * boy, ALTIN(.35), pah=.02)
    for s in range(3):
        ux, uy = r.uniform(-.28, .28), r.uniform(-.28, .28); H = r.uniform(1.5, 2.1) * boy; boru('dal', [[(x, y, z + .5 * boy, .03), (x + ux * .5, y + uy * .5, z + H * .6, .025), (x + ux, y + uy, z + H, .012)]], g)
        for i in range(11):
            t = .28 + .72 * i / 10; a = i * 2.4 + s; L = r.uniform(.42, .6) * boy * (1.1 - t * .35); w = L * .27; o = Vector((x + ux * t, y + uy * t, z + H * t)); d = Vector((C(a), S(a), .55)).normalized(); yan = d.cross(Vector((0, 0, 1))).normalized(); vs = []; fs = []
            for j in range(8):
                u = j / 7; c = o + d * L * u + Vector((0, 0, -.5 * L * u * u)); g2 = w * S(PI * min(1, u * .96 + .03)) ** .7
                for k in (-1, 0, 1): vs.append(tuple(c + yan * g2 * k + Vector((0, 0, .05 * abs(k) * L))))
            for j in range(7):
                for k in range(2): p = j * 3 + k; fs.append((p, p + 1, p + 4, p + 3))
            me = bpy.data.meshes.new('y'); me.from_pydata(vs, [], fs); ekle('y', me, y1)
def dunya(r=(.02, .022, .028), g=1):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes.get('Background'); b.inputs[0].default_value = (*r, 1); b.inputs[1].default_value = g
def cek2(yol, w, h, yer, hedef, mm, ornek, seffaf=False, poz=0, dof=None):
    s = bpy.context.scene; c = bpy.data.cameras.new('k'); c.lens = mm; o = bpy.data.objects.new('k', c); s.collection.objects.link(o); o.location = yer; o.rotation_euler = (Vector(hedef) - Vector(yer)).to_track_quat('-Z', 'Y').to_euler(); s.camera = o
    if dof: c.dof.use_dof = True; c.dof.focus_distance = dof[0]; c.dof.aperture_fstop = dof[1]
    r = s.render; r.resolution_x = w; r.resolution_y = h; r.film_transparent = seffaf; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA' if seffaf else 'RGB'; r.filepath = yol
    cy = s.cycles; cy.device = 'CPU'; cy.samples = ornek; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 8; cy.sample_clamp_indirect = 3; cy.caustics_reflective = False; cy.caustics_refractive = False
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = poz; bpy.ops.render.render(write_still=True)

def lobi(yol, w, h, ornek):
    temizle(); yesil = mermer('verde', '0d2019', '1f4436', '9fb8a2', .9); kara = mermer('kara', '0f0f10', '26241f', 'b79a66', .8); ceviz = mat('ceviz', '3a2014', .3, coat=.5, bump=.1, olcek=8, ikinci='5b3620', desen='mix', dolcek=2.4); A = ALTIN(); tavan = mat('tavan', 'cfc3ab', .8)
    G = 15; H = 6.2
    kup(0, 0, -.1, G + 6, 16, .1, terrazzo())
    for i in range(-5, 6): kup(i * 1.9, 0, -.004, .025, 16, .006, A)
    for j in range(-4, 4): kup(0, j * 1.9, -.004, G + 6, .025, .006, A)
    # back wall: book-matched marble between brass
    for i in range(-4, 5):
        if abs(i) > 0: kup(i * 1.85, 6.1, .5, 1.82, .2, H - .5, yesil)
        kup(i * 1.85 + .925 * (1 if i >= 0 else -1), 5.98, .5, .035, .04, H - .5, A)
    kup(0, 6.05, 0, G + 6, .26, .5, kara); kup(0, 5.92, .5, G + 6, .05, .035, A); kup(0, 6.1, H - .02, G + 6, .4, .3, ceviz); kup(0, 5.88, H - .06, G + 6, .04, .04, A)
    for s in (-1, 1):
        kup(s * 8.3, 1, 0, .3, 10.4, H, ceviz)
        for j in range(6): kup(s * 8.13, -3 + j * 1.8, .5, .04, .06, H - .5, A)
    # lift: brass frame, two leaves, a dial above
    kup(0, 5.92, 0, 2.7, .3, 3.95, A, .02); ic = mat('asansor', '8a6a34', .3, metal=1, bump=.03, olcek=120)
    for s in (-1, 1):
        kup(s * .56, 5.76, .05, 1.08, .06, 3.6, ic, .01)
        for k in range(7): kup(s * (.18 + k * .125), 5.72, .3, .02, .03, 3.1, A)
        for zz in (.32, 1.8, 3.34): kup(s * .56, 5.715, zz, .9, .03, .03, A)
    halka('kadran', 0, 5.74, 4.4, .52, .035, A, (PI / 2, 0, 0)); silindir('kadranic', 0, 5.8, 4.4, .5, .5, .06, kara, (PI / 2, 0, 0)); boru('ibre', [[(0, 5.7, 4.4, .03), (.28, 5.7, 4.68, .012)]], A)
    for i in range(9): a = PI * i / 8; kup(C(a) * .41, 5.72, 4.4 + S(a) * .41 - .02, .04, .02, .04, mat('isaret', 'fff0cc', .4, emis=2.4))
    # sixteen letterboxes
    x0 = -5.05; kup(x0, 5.92, 1.5, 3.1, .22, 2.45, ceviz, .02)
    for i in range(4):
        for j in range(4): X = x0 - 1.08 + i * .72; Z = 1.62 + j * .57; kup(X, 5.77, Z, .67, .06, .52, ALTIN(.32), .015); kup(X, 5.73, Z + .33, .36, .02, .05, mat('yarik', '0c0a08', .8)); kup(X, 5.73, Z + .12, .24, .015, .1, mat('etiket', 'efe6d2', .7)); silindir('kilit', X + .22, 5.72, Z + .17, .025, .025, .03, A, (PI / 2, 0, 0), 0)
    # a frosted street door, and the light behind it
    x1 = 5.05; kup(x1, 5.95, 0, 3.1, .2, 4, ceviz, .02); cam = mat('buzlu', 'ffd9a0', .5, emis=1.25)
    for s in (-1, 1):
        kup(x1 + s * .72, 5.83, .3, 1.24, .04, 3.4, cam)
        for k in range(5): kup(x1 + s * .72 - .5 + k * .25, 5.8, .3, .025, .04, 3.4, A)
        for zz in (.3, 1.3, 2.4, 3.68): kup(x1 + s * .72, 5.79, zz, 1.24, .05, .04, A)
        kup(x1 + s * .13, 5.74, 1.5, .05, .1, .9, A, .02)
    # ceiling, cove and a chandelier that was expensive once
    kup(0, 0, H + .28, G + 6, 16, .1, tavan); kup(0, 2, H + .1, 9.4, 6.4, .12, mat('gizli', 'ffcf8e', .5, emis=1.1)); kup(0, 2, H - .02, 9, 6, .14, tavan, .03)
    cz = 5.05; cy = 1.6; silindir('sap', 0, cy, (cz + H) / 2, .03, .03, H - cz, A); bpy.ops.mesh.primitive_uv_sphere_add(radius=.2, location=(0, cy, cz)); bpy.context.object.data.materials.append(A); opal = mat('opal', 'ffe3b4', .3, emis=5.5)
    for i in range(18):
        a = i * 2.39996; e = math.asin(1 - 2 * (i + .5) / 18) * .8; L = 1.0 + .3 * (i % 3) / 2; d = Vector((C(a) * C(e), S(a) * C(e), S(e))); u = Vector((0, cy, cz)) + d * L; boru('kol', [[(0, cy, cz, .012), (*((Vector((0, cy, cz)) + u) / 2), .012), (*u, .012)]], A); bpy.ops.mesh.primitive_uv_sphere_add(radius=.1 + .03 * (i % 2), location=u); o = bpy.context.object; o.data.materials.append(opal)
        for q in o.data.polygons: q.use_smooth = True
    for x in (-2.45, 2.45):
        kup(x, 5.86, 3.1, .12, .1, .9, A, .02); silindir('aplik', x, 5.7, 3.55, .13, .19, .55, opal); nokta((x, 5.45, 3.6), 26, (1, .74, .42))
    kaucuk(-7.2, 4.7, 0, 1.35, 3); kaucuk(7.3, 4.6, 0, 1.2, 8)
    nokta((0, cy, cz), 330, (1, .78, .5), .8); isikk((-6.5, -6, 5.6), (0, 3, 1), 4, 420, (1, .85, .66)); isikk((6.5, -5, 4.6), (0, 4, 1), 4, 170, (.6, .76, 1)); isikk((-7.4, 1.6, 4.6), (-7, 5, 1.4), 1.2, 90, (1, .86, .62)); isikk((7.4, 1.6, 4.6), (7, 5, 1.4), 1.2, 90, (1, .86, .62)); isikk((0, -7, 4.4), (0, 6, 2), 7, 160, (1, .8, .55), 1.2, True); isikk((x1, 5.4, 2.2), (x1 - 1.4, 0, 0), 2, 90, (1, .72, .4)); dunya()
    cek2(yol, w, h, (0, -8.4, 2.3), (0, 5, 2.75), 29, ornek, poz=.32)

def sahanlik(yol, w, h, ornek, oda=None):
    temizle(); yesil = mermer('verde', '0d2019', '1f4436', '9fb8a2', .8); A = ALTIN(); cila = mat('cila', '3a0d12', .14, coat=1); cila2 = mat('cila2', '2c090d', .18, coat=1); siva = mat('siva', 'b9a988', .8, bump=.08, olcek=40)
    kup(0, 0, -.1, 9, 9, .1, terrazzo()); 
    for s in (-1, 1): kup(s * 3.05, 2, 0, 3.6, .3, 1.35, yesil); kup(s * 3.05, 2.02, 1.35, 3.6, .3, 4, siva); kup(s * 3.05, 1.83, 1.33, 3.6, .05, .06, A)
    kup(0, 2.02, 3.92, 2.5, .3, 1.6, siva)
    for s in (-1, 1): kup(s * 1.3, 1.9, 0, .2, .42, 3.96, cila2, .02); kup(s * 1.19, 1.8, 0, .03, .26, 3.8, A)
    kup(0, 1.9, 3.78, 2.8, .42, .2, cila2, .02); kup(0, 1.78, 3.76, 2.4, .26, .03, A)
    # the leaf, standing open into the flat
    k = bpy.data.objects.new('mente', None); bpy.context.scene.collection.objects.link(k); k.location = (-1.17, 2.05, 0); par = [kutu('kanat', 1.13, 0, 1.88, 2.26, .11, 3.74, cila, pah=.02)]
    for zz, hh in ((.95, 1.3), (2.75, 1.7)):
        par.append(kutu('gobek', 1.13, -.06, zz, 1.7, .05, hh, cila2, pah=.03))
        for dz in (-hh / 2, hh / 2): par.append(kutu('cita', 1.13, -.08, zz + dz, 1.74, .03, .03, A, pah=0))
        for dx in (-.86, .86): par.append(kutu('cita', 1.13 + dx, -.08, zz, .03, .03, hh, A, pah=0))
    par.append(silindir('tokmak', 2.08, -.16, 1.86, .1, .1, .1, A, (PI / 2, 0, 0)))
    for p in par: p.parent = k
    k.rotation_euler = (0, 0, math.radians(77))
    if oda: oda()
    else:
        # the flat behind it, a warm room out of focus
        kup(0, 7.5, 0, 9, .2, 6, mat('kagit', '7a3f26', .8, ikinci='8f5230', desen='cizgi', dolcek=1.6, desik=.5)); kup(0, 5, -.05, 9, 5.6, .06, mat('parke', '4a2a18', .3, coat=.4)); kup(-1.2, 7.3, 1.9, 1.4, .06, 1.7, A, .02); kup(-1.2, 7.26, 1.98, 1.24, .05, 1.54, mat('tablo', '28453f', .6, ikinci='b98a4e', desen='mix', dolcek=1.4))
        kup(1.5, 7, 0, 1.9, .6, .95, mat('konsol', '2c170d', .25, coat=.6), .02); silindir('abajur', 1.7, 6.9, 2.05, .46, .26, .62, mat('abajur', 'ffcf8a', .6, emis=2.6)); silindir('ayak', 1.7, 6.9, 1.35, .09, .05, .8, A); nokta((1.7, 6.6, 2.1), 210, (1, .7, .38), .3); isikk((0, 4.6, 5.4), (0, 4.6, 0), 2.6, 170, (1, .78, .5)); kup(0, 5, 5.6, 9, 6, .1, siva)
    isikk((-3.4, -3.6, 4.6), (0, 2, 1.6), 2, 210, (1, .84, .64)); isikk((3.6, -3, 3), (0, 2, 1.4), 3, 46, (.6, .76, 1)); nokta((2.1, 1.2, 3.55), 34, (1, .75, .42)); kup(2.1, 1.8, 3.1, .1, .12, .5, A, .02); silindir('aplik', 2.1, 1.66, 3.5, .12, .18, .46, mat('opal', 'ffe3b4', .3, emis=5)); dunya()
    cek2(yol, w, h, (0, -6.4, 2.5), (.02, 2, 2.62), 79, ornek, poz=.25, dof=(8.2, 3.4 if oda else 1.4))

def koltuk(yol, w, h, ornek):
    temizle(); kad = mat('kadife', '56141d', .85, sheen=1, bump=.25, olcek=60, tur='noise'); A = ALTIN(); hamur('sirt', [(x, .62, z, .75, .34, .62) for x in (-1.25, -.5, .5, 1.25) for z in (-.35, -1.1, -1.9)] + [(0, .62, -.2, 1.5, .32, .5)], kad, .06, 8); boru('pirinc', [[(-2.0, .5, -2.4, .04), (-2.04, .55, -.9, .04), (-1.9, .55, .05, .04), (-1.0, .58, .36, .04), (0, .58, .42, .04), (1.0, .58, .36, .04), (1.9, .55, .05, .04), (2.04, .55, -.9, .04), (2.0, .5, -2.4, .04)]], A)
    for x, z in [(-1.3, -.2), (-.45, -.1), (.45, -.1), (1.3, -.2)]: bpy.ops.mesh.primitive_uv_sphere_add(radius=.05, location=(x, .18, z)); bpy.context.object.data.materials.append(kad)
    isik(); cek(yol, w, h, ornek, uzak=12.8, z=-.06)
if __name__ == '__main__':
    ad, w, h, n, yol = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]; globals()[ad](yol, w, h, n)
