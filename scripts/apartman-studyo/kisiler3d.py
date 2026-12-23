from kafa import *
from kafa import _mat
S = math.sin; C = math.cos; PI = math.pi
def kure(az, el, k=1, c=(0, .16, .46), R=(1.1, 1.1, 1.04)):
    """Point on the scalp: az 0 front, + to her left; el height; both in degrees."""
    a, e = math.radians(az), math.radians(el); return (c[0] + S(a) * C(e) * R[0] * k, c[1] - C(a) * C(e) * R[1] * k, c[2] + S(e) * R[2] * k)
def akis(a, b, n=6, kabar=0, egri=0):
    """Lock of hair running along the scalp from (az,el,k) to (az,el,k)."""
    p = []
    for i in range(n):
        t = i / (n - 1); k = a[2] + (b[2] - a[2]) * t + kabar * S(t * PI); p.append(kure(a[0] + (b[0] - a[0]) * t + egri * S(t * PI), a[1] + (b[1] - a[1]) * t, k))
    return p
def yama(ad, pts, Y, m, pay=.03, kalin=.05, bol=4, ayna=False):
    """A cut piece of cloth laid on the body: pts are (x, z)."""
    os = []
    for s in ((1, -1) if ayna else (1,)):
        bm = bmesh.new(); vs = [bm.verts.new((x * s, 0, z)) for x, z in pts]; bm.faces.new(vs); bmesh.ops.triangulate(bm, faces=bm.faces[:])
        for _ in range(bol): bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.calc_length() > .09], cuts=1, use_grid_fill=True); bmesh.ops.triangulate(bm, faces=bm.faces[:])
        for v in bm.verts: v.co.y = Y.y(v.co.x, v.co.z, pay)
        for _ in range(14):
            yeni = {v: (v.co.y + sum(e.other_vert(v).co.y for e in v.link_edges) / max(1, len(v.link_edges))) / 2 for v in bm.verts}
            for v, q in yeni.items(): v.co.y = min(q, v.co.y + .05)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); me = bpy.data.meshes.new(ad); bm.to_mesh(me); bm.free(); o = ekle(ad, me, m)
        q = o.modifiers.new('s', 'SMOOTH'); q.iterations = 3
        t = o.modifiers.new('k', 'SOLIDIFY'); t.thickness = kalin; t.offset = 0; b = o.modifiers.new('b', 'BEVEL'); b.width = min(.02, kalin * .4); b.segments = 3; b.limit_method = 'ANGLE'; os.append(o)
    return os
KUM = lambda r, **k: mat('kumas' + r, r, k.pop('rough', .8), sheen=k.pop('sheen', .4), bump=k.pop('bump', .3), olcek=k.pop('olcek', 80), tur=k.pop('tur', 'weave'), **k)
IPEK = lambda r, **k: mat('ipek' + r, r, k.pop('rough', .34), sheen=.25, spec=.6, bump=k.pop('bump', .06), olcek=6, tur='noise', **k)
ALTIN = lambda: mat('altin', 'd9a441', .22, metal=1)
CELIK = lambda: mat('celik', 'b9bfc4', .25, metal=1)
def dugme(x, z, Y, r=.05, m=None, pay=.05): silindir('dugme', x, Y.y(x, z, pay), z, r, r, .04, m or mat('dugme', '1a1614', .3, coat=.6), (PI / 2, 0, 0), .012, 20)
def takim(renk, gomlek='f1ece0', kravat=None, desen=None, dik=-1.55, genis=1, yaka=1, kumas=None):
    """A jacket that was fitted: shirt, collar, lapels, tie."""
    k = kumas or KUM(renk); g = govde(renk, genis, k); Y = Yuzey(g)
    gm = KUM(gomlek, rough=.7, bump=.12, sheen=.15)
    yama('gomlek', [(-.42, dik - .08), (.42, dik - .08), (.3, -2.2), (.07, -3.5), (-.07, -3.5), (-.3, -2.2)], Y, gm, .02, .03)
    yama('yaka', [(.05, dik - .22), (.44, dik + .16), (.6, dik - .1), (.34, dik - .52)], Y, gm, .1, .05, ayna=True)
    yama('klapa', [(.5, dik + .02), (.76, dik - .16), (.98, -2.36), (.72, -2.44), (.8, -2.6), (.1, -3.75), (.04, -3.6), (.3, -2.3)], Y, k, .075 * yaka, .06, ayna=True)
    if kravat:
        km = IPEK(kravat, ikinci=desen, desen='serit' if desen else None, dolcek=1.6, desik=.72); yama('dugum', [(-.15, dik - .14), (.15, dik - .14), (.09, dik - .42), (-.09, dik - .42)], Y, km, .13, .12); yama('kravat', [(-.09, dik - .4), (.09, dik - .4), (.21, -3.3), (0, -3.6), (-.21, -3.3)], Y, km, .09, .05)
    return g, Y
def yaka_v(renk, ic='f1ece0', derin=-2.5, dik=-1.5, genis=1, kumas=None, bant=True):
    k = kumas or KUM(renk, tur='noise', olcek=26, bump=.5, sheen=.6); g = govde(renk, genis, k); Y = Yuzey(g)
    yama('ic', [(-.4, dik), (.4, dik), (.3, -2), (0, derin), (-.3, -2)], Y, KUM(ic, rough=.72, bump=.12), .02, .03)
    yama('yaka', [(.04, dik - .24), (.42, dik + .14), (.58, dik - .12), (.3, dik - .54)], Y, KUM(ic, rough=.72, bump=.12), .09, .05, ayna=True)
    if bant: yama('bant', [(.4, dik + .02), (.54, dik - .06), (.42, -2.1), (.07, derin - .1), (.07, -3.9), (-.03, -3.9), (0, derin + .06), (.3, -2)], Y, k, .06, .07, ayna=True)
    return g, Y
def cizgi_sac(az, tepe=47, yan=.0031): return tepe - yan * az * az
def tara_geri(n=70, tepe=47, hedef=lambda az: (az * .3, 88, 1.07), kab=.05, k=.91, en=112):
    return [akis((az, cizgi_sac(az, tepe), k), hedef(az), 7, kab) for az in [-en + 2 * en * i / (n - 1) for i in range(n)]]
def biyik(Y, m, z=-.42, w=.52, sark=.18, kalin=.075, n=26, tohum=2, uc=0):
    r = random.Random(tohum); b = []
    for s in (-1, 1):
        for i in range(n):
            t = r.random(); q = r.random(); x0 = s * (.02 + q * .2); z0 = z + .06 - t * .12; p = []
            for j in range(5):
                u = j / 4; x = x0 + s * u * (w - q * .12); zz = z0 - u * u * sark * (.7 + .5 * t) + uc * max(0, u - .6) ** 1.6; p.append((x, Y.y(min(max(x, -.85), .85), zz, .07 + .07 * S(u * PI) * (1 - t * .4)), zz))
            b.append(p)
    return teller('biyik', b, m, kalin, tohum)
def sakal(Y, m, ust=-.3, alt=-1.55, n=170, kalin=.075, tohum=4, gir=.0):
    r = random.Random(tohum); b = []
    for i in range(n):
        a = (r.random() * 2 - 1); x = a * .92; zt = ust - .1 - .42 * (1 - abs(a) ** 1.5) - r.random() * .5
        if abs(x) < .34 and zt > -.86: zt = -.8 - r.random() * .15
        y = Y.y(x, zt, .02); L = .3 + r.random() * .3; ucx = x * (.86 - .3 * (1 - abs(a))); b.append([(x, y, zt), (x * 1.03, y - .09, zt - L * .35), (ucx, y - .06 + .05 * abs(a), zt - L * .75), (ucx * .9, y + .04, max(alt, zt - L * 1.15))])
    return teller('sakal', b, m, kalin, tohum)
def gozluk(T, Y, tip, m, z=.1, r=.32, kalin=.032, koyu=None):
    gx = T.get('goz_x', .42) + .02; y = min(Y.y(.42, z), Y.y(.3, z - .1), Y.y(.62, z - r * .9), Y.y(.3, z - r * .9)) - (.12 if tip != 'yarim' else .16); cam = mat('cam' + str(koyu), koyu or 'e6eef0', .05, alpha=1 if koyu else .05, coat=1 if koyu else .25, spec=.9 if koyu else .4)
    for s in (-1, 1):
        def nok(a):
            if tip == 'yuvarlak': return C(a) * r, S(a) * r
            if tip == 'kare': q = max(abs(C(a)), abs(S(a)) * 1.25) ** .72; return C(a) * r * 1.12 / q, S(a) * r * .92 / q
            if tip == 'yarim': return C(a) * r, (S(a) * r * .72 if S(a) < 0 else S(a) * r * .2)
            q = 1 + .16 * C(a) * s + (.1 if S(a) > 0 else 0); return C(a) * r * 1.2, S(a) * r * q
        p = []; vs = [(s * gx, y - .02, z)]
        for i in range(33): a = i / 32 * 2 * PI; dx, dz = nok(a); p.append((s * gx + dx, y + .05 * (dx * s / r) ** 2 * (1 if dx * s > 0 else .2), z + dz, kalin)); vs.append(p[-1][:3])
        cu = boru('cerceve', [p], m)
        me = bpy.data.meshes.new('cam'); me.from_pydata(vs, [], [(0, i, i + 1) for i in range(1, 33)])
        if koyu: ekle('cam', me, cam)
        boru('sap', [[(s * (gx + r * 1.08), y + .05, z + .08, kalin), (s * 1.06, y + .35, z + .1, kalin), (s * 1.14, -.05, z + .1, kalin), (s * 1.12, .2, z + .05, kalin)]], m)
    boru('kopru', [[(-gx + r * .96, y, z + .06, kalin), (0, y - .05, z + .13, kalin), (gx - r * .96, y, z + .06, kalin)]], m)
def esarp(m, m2=None, dantel=None, cene=True):
    """Headscarf: a ring of folds round the face, a cap behind it, cloth on the shoulders."""
    P = [(0, .34, .4, 1.2, 1.12, 1.26), (0, .42, -.7, 1.02, .86, .95)]
    for i in range(52):
        a = i / 52 * 2 * PI; P.append((C(a) * .98, -.36 - .1 * S(a), .12 + S(a) * 1.13, .19, .3, .19))
    o = hamur('esarp', P, m, voxel=.04, yumusat=9)
    for v in o.data.vertices:
        if (v.co.x / .84) ** 2 + ((v.co.z - .12) / .98) ** 2 < 1 and v.co.y < .3: v.co.y = .3
    o.data.update()
    b = []
    for k in range(5):
        r = 1.02 + k * .045; b.append([(C(a) * r * 1.02, -.34 + k * .16 - .06 * S(a), .12 + S(a) * r * 1.16, .035) for a in [i / 24 * 2 * PI for i in range(25)]])
    boru('kat', b[1:], m)
    if cene: hamur('omuzluk', [(0, -.02, -1.72, .98, .74, .36), (0, -.36, -2.02, .74, .42, .42), (.12, -.52, -2.42, .4, .28, .5)], m2 or m, voxel=.05, yumusat=6); boru('kivrim', [[(-.7, -.5, -1.62, .05), (-.2, -.78, -1.98, .06), (.3, -.76, -2.3, .05)], [(.74, -.44, -1.6, .05), (.3, -.76, -1.86, .06), (-.25, -.78, -2.12, .05)], [(-.5, -.62, -1.9, .04), (.05, -.8, -2.16, .05), (.3, -.74, -2.66, .04)]], m2 or m)
    if dantel:
        for i in range(44):
            a = i / 44 * 2 * PI; bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=.042, location=(C(a) * .82, -.6 - .1 * S(a), .12 + S(a) * .98)); bpy.context.object.data.materials.append(dantel)
def kedi(x, y, z, renk, koyu, olc=1):
    m = mat('kedi', renk, .85, sheen=.6, bump=.6, olcek=30, ikinci=koyu, desen='cizgi', dolcek=2.2, desik=.78); o = olc
    hamur('kedi', [(x, y + .1 * o, z - .5 * o, .4 * o, .4 * o, .5 * o), (x, y - .06 * o, z + .02 * o, .33 * o, .3 * o, .28 * o), (x, y - .3 * o, z - .07 * o, .15 * o, .12 * o, .1 * o)], m, voxel=.03, yumusat=4)
    for s in (-1, 1):
        silindir('kulak', x + s * .2 * o, y - .02 * o, z + .3 * o, .12 * o, .012, .24 * o, m, (0, s * .25, 0), .01); bpy.ops.mesh.primitive_uv_sphere_add(radius=.055 * o, location=(x + s * .13 * o, y - .31 * o, z + .05 * o)); bpy.context.object.data.materials.append(mat('kedigoz', '9ac23c', .08, coat=1, emis=.15))
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.03 * o, location=(x + s * .125 * o, y - .352 * o, z + .05 * o)); q = bpy.context.object; q.scale = (.45, .6, 1.3); q.data.materials.append(mat('siyah', '050505', .2))
        boru('biyikk', [[(x + s * .1 * o, y - .38 * o, z - .06 * o, .006), (x + s * .3 * o, y - .4 * o, z - .03 * o, .005), (x + s * .5 * o, y - .34 * o, z + (.02 - k * .06) * o, .002)] for k in range(3)], mat('kil', 'f2eee6', .4))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.04 * o, location=(x, y - .42 * o, z - .03 * o)); bpy.context.object.data.materials.append(mat('burunk', 'c4776a', .4))

def r0(r):
    m = ten('c99470', .24); T = dict(boy=1.06, cene=.5, en=.97, yanak=.26, burun=(.17, .42, .46), kas=('e4e0d6', .09, .36), iris='5b7486', kulak=1.15, kapak=3, agiz_z=-.7, agiz_w=.26)
    _, Y = yuz(T, r, m); yaka_v('5b4230', 'e7dfcb', kumas=KUM('5b4230', tur='noise', olcek=18, bump=.6, ikinci='3e2c20', desen='cizgi', dolcek=7, desik=.55))
    ak = sac_mat('ece8dd', 'cfcabd'); biyik(Y, ak, z=-.44, w=.6, sark=.34, kalin=.095, n=30)
    teller('yan', [akis((s * (78 + i * 5), 10 - j * 7, .98), (s * (84 + i * 6), -26 - j * 6, .98), 4) for s in (-1, 1) for i in range(7) for j in range(3)], ak, .05)
    tw = mat('tuvit', '4b5548', .9, sheen=.5, bump=.8, olcek=45, tur='weave', ikinci='6d6a52', desen='mix', dolcek=22)
    hamur('kasket', [(0, .1, 1.02, 1.2, 1.24, .4), (0, -.3, 1.08, 1.02, .92, .34), (0, .3, .86, 1.12, 1.04, .32)], tw, .045, 6); hamur('siper', [(0, -1.02, .84, .82, .42, .07, (.32, 0, 0)), (0, -.86, .9, .9, .4, .08, (.25, 0, 0))], tw, .035, 4)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.07, location=(0, .02, 1.45)); bpy.context.object.data.materials.append(tw)
def r1(r):
    m = ten('d9a684', .28); T = dict(boy=.98, cene=.46, en=.93, yanak=.32, burun=(.15, .26, .24), kas=('b9b2ad', .045, .28), iris='6b5a40', agiz_z=-.62, agiz_w=.28, dudak='a85a4e', goz_r=.25)
    _, Y = yuz(T, r, m); govde('6e5876', 1, KUM('6e5876', tur='noise', olcek=24, bump=.6)); e = IPEK('ece7ee', rough=.5, bump=.1); esarp(e, dantel=mat('dantel', 'fbf8f4', .5)); gozluk(T, Y, 'yuvarlak', ALTIN(), .11, .31, .022); kedi(1.42, -.42, -1.62, 'c9803a', '8a4a1c', 1.12)
def r2(r):
    m = ten('b9835c', .2, sakal='2c1e17'); T = dict(cene=.56, burun=(.16, .34, .3), kas=('1c1410', .065, .37), iris='3a2414', kulak=1.35, kapak=2, agiz_w=.31)
    _, Y = yuz(T, r, m); g, _ = yaka_v('28505c', 'ebe6da', derin=-2.7, kumas=KUM('28505c'))
    h = sac_mat('17110e', '2b1f18', .36); hamur('tabaka', [(0, .3, .6, 1.08, 1.0, 1.0)], h, .05, 5); q = random.Random(5); b = []
    for i in range(150):
        az = q.uniform(-100, 100); el = q.uniform(40, 80); b.append(akis((az, el, .96), (az + q.uniform(-38, 38), el + q.uniform(-20, 14), 1.16 + q.random() * .18), 4, .06))
    for i in range(190):
        az = q.choice((-1, 1)) * q.uniform(52, 118); el = q.uniform(2, 46); b.append(akis((az, el, .95), (az + q.uniform(4, 16) * (1 if az > 0 else -1), el - q.uniform(4, 16), 1.05), 3, .02))
    teller('sac', b, h, .075, 6)
def r3(r):
    m = ten('d9a582', .22); T = dict(boy=1.02, cene=.44, en=.9, yanak=.24, burun=(.13, .26, .24), kas=('2c1a12', .042, .32), iris='4a3018', kirpik=1, agiz_w=.27, dudak='b04a40', ruj=.3, boyun=.84)
    _, Y = yuz(T, r, m); takim('1f3d39', 'f3efe4', genis=.92); h = sac_mat('3a2016', '55301f', .3); hamur('tabaka', [(0, .4, .62, 1.0, 1.0, 1.0)], h, .045, 6)
    teller('sac', tara_geri(86, 50), h, .05, 3)
    b = []
    for k in range(9): a0 = k * .7; b.append([(C(a0 + i * .5) * (.3 + .1 * S(k)), .12 + S(a0 + i * .5) * .3, 1.62 + (k - 4) * .06 + i * .02) for i in range(8)])
    hamur('topuz', [(0, .12, 1.64, .33, .33, .3)], h, .04, 4); teller('topuztel', b, h, .075, 5)
    boru('kalem', [[(-.86, -.12, 1.42, .05), (.8, .2, 1.9, .05)]], mat('kalem', 'e0a526', .35, coat=.7)); silindir('uc', -.93, -.133, 1.4, .012, .05, .16, mat('agacuc', 'e8c79b', .6), (0, -1.86 + PI, 0), 0); silindir('silgi', .86, .212, 1.918, .055, .055, .14, mat('silgi', 'c25a52', .6), (0, 1.28, 0))
    gozluk(T, Y, 'kare', mat('asetat', '14100e', .16, coat=1), .11, .33, .04)
def r4(r):
    m = ten('cf9a76', .24); T = dict(cene=.68, en=1.02, yanak=.3, burun=(.17, .36, .3), kas=('b9bdc2', .08, .37), iris='46606e', kapak=2, agiz_w=.34, agiz_z=-.64)
    _, Y = yuz(T, r, m); g, G = takim('1c2740', 'f4f0e6', '7c1f28', 'c99a48', genis=1.06, kumas=KUM('1c2740', ikinci='2e3b58', desen='cizgi', dolcek=3.4, desik=.965)); yama('mendil', [(1.02, -2.74), (1.4, -2.7), (1.32, -2.52), (1.2, -2.58), (1.1, -2.5)], G, IPEK('f3ead8'), .06, .04)
    h = sac_mat('cfd2d5', 'a7abb0', .34); hamur('tabaka', [(0, .32, .62, 1.07, 1.0, 1.0)], h, .05, 5); b = []
    for i in range(84):
        t = i / 83; az = -98 + t * 196; b.append(akis((az * .82 + 8, 46 - abs(az) * .3, .93), (az * 1.25 + 26, 74 - abs(az) * .3, 1.2), 7, .2 * (1 - abs(az) / 130), 16))
    teller('sac', b, h, .09, 4); teller('yan', [akis((s * (66 + i * 5), 24, .95), (s * (92 + i * 6), -12, 1.03), 5, .04) for s in (-1, 1) for i in range(12)], h, .06)
def r5(r):
    m = ten('dba47c', .3, benek=True); T = dict(boy=.98, cene=.44, en=.92, yanak=.3, burun=(.13, .24, .2), kas=('4a2816', .045, .32), iris='5a7a4a', kirpik=1, goz_r=.29, agiz_w=.28, dudak='b5564a', boyun=.84)
    _, Y = yuz(T, r, m); k = KUM('b8712a', tur='noise', olcek=16, bump=.9, sheen=.7); govde('b8712a', .93, k); halka('yaka', 0, .12, -1.62, .6, .16, k, (.22, 0, 0))
    h = sac_mat('4a2614', '6e3d20', .38); hamur('tabaka', [(0, .34, .56, 1.04, 1.0, 1.04)], h, .05, 5); q = random.Random(8); b = []
    def bukle(p, d, L, R, f): 
        u = Vector((d[1], -d[0], .2)).normalized(); v = Vector(d).cross(u).normalized(); return [tuple(Vector(p) + Vector(d) * L * i / 13 + (u * C(i * f) + v * S(i * f)) * R * (.6 + .4 * i / 13)) for i in range(14)]
    for i in range(120):
        az = q.uniform(-112, 112); el = q.uniform(30 - abs(az) * .3, 86); p = Vector(kure(az, el, 1.02)); d = (p - Vector((0, .3, .3))).normalized() * .4 + Vector((S(math.radians(az)) * .7, .1, -.45 + q.random() * .3)); b.append(bukle(p, d.normalized(), q.uniform(.34, .55), q.uniform(.08, .13), q.uniform(.85, 1.2)))
    for i in range(46):
        p = Vector((1.12 + q.uniform(-.1, .2), .2 + q.uniform(-.2, .2), .42 + q.uniform(-.15, .2))); b.append(bukle(p, Vector((q.uniform(-.05, .5), q.uniform(-.4, .1), -1)).normalized(), q.uniform(.8, 1.3), .12, q.uniform(.8, 1.1)))
    teller('sac', b, h, .055, 9); halka('toka', 1.16, .16, .56, .17, .07, IPEK('1f7a74'), (0, 1.2, 0))
def r6(r):
    m = ten('b98058', .22); T = dict(cene=.6, en=1.02, yanak=.28, burun=(.17, .32, .28), kas=('1f140d', .075, .38), iris='3c2612', agiz_w=.28, agiz_z=-.66)
    _, Y = yuz(T, r, m); g, G = yaka_v('4a5234', 'cfc7b2', derin=-2.7, kumas=KUM('4a5234', bump=.45)); h = sac_mat('22150d', '3a2416', .4); sakal(Y, h, n=230, kalin=.085); biyik(Y, h, z=-.42, w=.42, sark=.2, kalin=.07, n=22)
    hamur('tabaka', [(0, .3, .6, 1.08, 1.0, 1.02)], h, .05, 5); q = random.Random(11); b = []
    for i in range(150):
        az = q.uniform(-105, 105); el = q.uniform(26, 84); b.append(akis((az, el, 1.0), (az * 1.1 + q.uniform(-22, 22), min(96, el + q.uniform(-6, 26)), 1.3 + q.random() * .22), 5, .02, q.uniform(-14, 14)))
    for i in range(190):
        az = q.choice((-1, 1)) * q.uniform(54, 118); el = q.uniform(-4, 46); b.append(akis((az, el, .95), (az + q.uniform(4, 16) * (1 if az > 0 else -1), el - q.uniform(2, 14), 1.08), 3, .02))
    teller('sac', b, h, .08, 12)
    s = mat('sari', 'd99a1c', .3, coat=.8); k = mat('kaucuk', '17181a', .6); boru('kafabant', [[(-.98, -.2, -1.78, .07), (-.5, -.62, -1.96, .07), (0, -.78, -2.02, .07), (.5, -.62, -1.96, .07), (.98, -.2, -1.78, .07)]], k)
    for a in (-1, 1): silindir('kulaklik', a * 1.02, -.24, -1.74, .34, .3, .24, s, (0, PI / 2 * a, a * .4), .06); silindir('yastik', a * .86, -.2, -1.74, .32, .32, .14, k, (0, PI / 2 * a, a * .4), .06)
    al = mat('alci', 'f3efe6', .9); 
    for i in range(16): p = kure(q.uniform(-60, 60), q.uniform(45, 85), 1.36); bpy.ops.mesh.primitive_ico_sphere_add(radius=q.uniform(.02, .045), location=p); bpy.context.object.data.materials.append(al)
def r7(r):
    m = ten('d8a88a', .2); T = dict(boy=1.06, cene=.42, en=.88, yanak=.22, burun=(.13, .32, .3), kas=('77787e', .036, .32), iris='4c5c68', kirpik=1, goz_r=.24, kapak=2, agiz_w=.24, agiz_z=-.66, dudak='8f3b3c', ruj=.2, boyun=.84)
    _, Y = yuz(T, r, m); g, G = yaka_v('4a1826', 'f4efe4', derin=-1.95, kumas=IPEK('4a1826', rough=.55, bump=.12), bant=False, genis=.92); bpy.ops.mesh.primitive_uv_sphere_add(radius=.13, location=(0, G.y(0, -1.96, .12), -1.96)); o = bpy.context.object; o.scale = (1, .5, 1); o.data.materials.append(ALTIN()); halka('bros', 0, G.y(0, -1.96, .13), -1.96, .15, .025, ALTIN(), (PI / 2, 0, 0))
    h = sac_mat('a4a6ab', '82848a', .3); hamur('tabaka', [(0, .4, .62, .98, 1.0, 1.0)], h, .045, 6); teller('sac', tara_geri(86, 50, kab=.07), h, .05, 3)
    hamur('topuz', [(0, .16, 1.62, .42, .4, .34)], h, .04, 4); teller('t', [[(C(a + i * .5) * .38, .16 + S(a + i * .5) * .36, 1.5 + k * .09 + i * .012) for i in range(9)] for k, a in enumerate([0, .9, 1.8, 2.7])], h, .1, 5)
    gozluk(T, Y, 'yarim', ALTIN(), -.02, .3, .02); boru('zincir', [[(s * 1.12, .16, -.02, .016), (s * 1.12, -.1, -.7, .016), (s * .82, -.5, -1.5, .016), (s * .5, -.62, -1.9, .016), (s * .3, .1, -1.7, .01)] for s in (-1, 1)], ALTIN())
def r8(r):
    m = ten('c08a62', .22); T = dict(cene=.52, en=.96, yanak=.26, burun=(.15, .28, .26), kas=('1a120d', .055, .35), iris='4a3018', agiz_w=.31, kas_z=-.05)
    _, Y = yuz(T, r, m); g, G = yaka_v('14171b', '23282f', derin=-2.1, kumas=mat('deri', '14171b', .42, bump=.35, olcek=30, coat=.15)); L = mat('neon', 'b7d32a', .5, emis=.12); yama('serit', [(1.02, -2.0), (1.26, -2.1), (.74, -3.4), (.5, -3.3)], G, L, .05, .03, ayna=True)
    k = mat('kask', 'a51f1c', .16, coat=1, spec=.6); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=72, v_segments=48, radius=1)
    sil = []
    for v in bm.verts:
        x, y, z = v.co
        if (y < -.05 and z < .36 - .1 * abs(x) and abs(x) < .8) or z < -.62: sil.append(v)
    bmesh.ops.delete(bm, geom=sil, context='VERTS'); me = bpy.data.meshes.new('kask'); bm.to_mesh(me); bm.free(); o = ekle('kask', me, k); o.scale = (1.3, 1.36, 1.3); o.location = (0, .12, .42); t = o.modifiers.new('k', 'SOLIDIFY'); t.thickness = .07; t.offset = -1; b = o.modifiers.new('b', 'BEVEL'); b.width = .02; b.segments = 3; b.limit_method = 'ANGLE'
    A = Yuzey(o); bz = mat('beyaz', 'f0ebdf', .2, coat=1); boru('cizgi', [[(x, .12 - 1.375 * C(a), .42 + 1.315 * S(a), .035) for a in [math.radians(24 + i * 12) for i in range(13)]] for x in (-.16, .16)], bz)
    v = mat('vizor', '0d1014', .06, coat=1, spec=.9); vs = []; fs = []
    for i in range(41):
        a = math.radians(-78 + i * 3.9)
        for j in range(7): u = j / 6; R = 1.345 + .03 * S(u * PI); vs.append((S(a) * R * .985, .12 - C(a) * (R + .05), .84 + u * .36 + .06 * C(a)))
    for i in range(40):
        for j in range(6): p = i * 7 + j; fs.append((p, p + 7, p + 8, p + 1))
    me = bpy.data.meshes.new('vizor'); me.from_pydata(vs, [], fs); o = ekle('vizor', me, v); t = o.modifiers.new('k', 'SOLIDIFY'); t.thickness = .04
    for s in (-1, 1): silindir('civata', s * 1.36, .02, .98, .13, .13, .08, CELIK(), (0, PI / 2, 0), .02)
    boru('kayis', [[(s * .98, -.16, -.1, .045), (s * .86, -.42, -.7, .045), (s * .4, -.78, -1.16, .045), (0, -.84, -1.24, .045)] for s in (-1, 1)], mat('kaucuk', '17181a', .6))
def r9(r):
    m = ten('d6a07c', .42); T = dict(boy=.95, cene=.54, en=1.0, yanak=.42, burun=(.17, .28, .24), kas=('3a261c', .055, .32), iris='4a3018', kirpik=1, agiz_w=.32, dudak='a83a36', ruj=.2, goz_r=.25)
    _, Y = yuz(T, r, m); govde('1d4a3f', 1.08, KUM('1d4a3f', tur='noise', olcek=30)); e = IPEK('a32534', rough=.36, ikinci='e9c98a', desen='benek', dolcek=4.2, desik=.13); esarp(e)
    for s in (-1, 1): halka('kupe', s * .8, -.74, -.72, .19, .034, ALTIN(), (PI / 2, 0, s * .5))
def r10(r):
    m = ten('c78d66', .4); T = dict(boy=.95, cene=.6, en=1.06, yanak=.4, burun=(.2, .34, .3), kas=('17100c', .09, .38), iris='3a2414', agiz_w=.3, agiz_z=-.68, boyun=1.1)
    _, Y = yuz(T, r, m); k = KUM('efe9dc', bump=.2); g = govde('efe9dc', 1.12, k); G = Yuzey(g); halka('dikyaka', 0, .1, -1.6, .62, .13, k, (.2, 0, 0)); yama('on', [(-.62, -1.9), (.62, -1.9), (.54, -3.9), (-.54, -3.9)], G, k, .05, .06)
    for s in (-1, 1):
        for i in range(3): dugme(s * .4, -2.2 - i * .5, G, .075, mat('dugmek', '1a1614', .25, coat=1), .1)
    biyik(Y, sac_mat('120d0b', '241a14', .32), z=-.44, w=.66, sark=.2, kalin=.1, n=34, uc=.7)
    b = mat('kep', 'f6f2e8', .8, sheen=.4, bump=.08); silindir('bant', 0, .1, .98, 1.08, 1.12, .5, b, (-.08, 0, 0), .05, 64); P = []
    for i in range(9): a = i / 9 * 2 * PI; P.append((C(a) * .72, .14 + S(a) * .72, 1.72, .56, .56, .52))
    hamur('kabarik', P + [(0, .14, 1.95, .95, .95, .4), (0, .14, 1.4, 1.02, 1.02, .4)], b, .05, 3); boru('pili', [[(C(a) * 1.06, .1 + S(a) * 1.06, 1.18, .03), (C(a) * 1.17, .12 + S(a) * 1.17, 1.5, .035), (C(a) * 1.2, .14 + S(a) * 1.2, 1.8, .02)] for a in [i / 26 * 2 * PI for i in range(26)]], b)
def r11(r):
    m = ten('cc9670', .22); T = dict(boy=1.04, cene=.44, en=.9, yanak=.24, burun=(.14, .32, .28), kas=('1a110d', .048, .34), iris='3a2414', kirpik=1, goz_r=.275, kapak=1, agiz_w=.28, dudak='8c3436', boyun=.84)
    _, Y = yuz(T, r, m); takim('4a1a2c', '2a1218', genis=.93); at = mat('kasmir', '9c6a3c', .9, sheen=.8, bump=.5, olcek=30); hamur('atki', [(C(a) * .66, .14 + S(a) * .54, -1.62 + .1 * S(a * 2), .24, .22, .22) for a in [i / 14 * 2 * PI for i in range(14)]] + [(.3, -.55, -2.1, .24, .16, .5), (.36, -.62, -2.7, .24, .14, .6)], at, .045, 5)
    h = sac_mat('110c0d', '241a1c', .24); hamur('tabaka', [(0, .27, .6, 1.03, 1.0, 1.05)], h, .05, 5); b = []
    for s in (-1, 1):
        for i in range(58):
            t = i / 57; az0 = s * (3 + t * 14); x = s * (1.02 + .22 * S(t * PI)); y = -.42 + t * .95; b.append([kure(az0, 84 - t * 22, 1.06), kure(s * (34 + t * 34), 44 - t * 2, 1.05), (s * (1.0 + .06 * t), y - .14, .35), (x, y, -.6), (x * 1.05, y - .05, -1.6), (x * 1.0, y - .22, -2.6 - .2 * S(i * 2.1))])
    teller('sac', b, h, .07, 3)
def r12(r):
    m = ten('dcac8b', .28); T = dict(boy=.98, cene=.4, en=.9, yanak=.28, burun=(.12, .22, .2), kas=('15101a', .04, .3), iris='2f6a6a', kirpik=1, goz_r=.3, agiz_w=.27, dudak='b8505f', ruj=.3, boyun=.82)
    _, Y = yuz(T, r, m); k = KUM('3d3270', tur='noise', olcek=30, sheen=.6); govde('3d3270', .95, k); hamur('kapuson', [(C(a) * .82, .24 + S(a) * .62, -1.74 - .16 * S(a), .3, .28, .3) for a in [i / 16 * 2 * PI for i in range(16)]], k, .05, 5); boru('ip', [[(s * .3, -.62, -1.92, .032), (s * .34, -.76, -2.3, .032), (s * .33, -.74, -2.8, .032)] for s in (-1, 1)], mat('ip', 'e6dfd2', .7))
    h = sac_mat('100c14', '221a2a', .2); hamur('tabaka', [(0, .32, .56, 1.04, 1.02, 1.06)], h, .05, 5); b = []; tz = []
    for s in (-1, 1):
        for i in range(50):
            t = i / 49; y = -.62 + t * 1.2; (tz if s > 0 and 4 < i < 18 else b).append([kure(20 + s * (4 + t * 10), 82 - t * 14, 1.08), kure(s * (44 + t * 40), 46 - t * 8, 1.12), (s * 1.12, y, .2), (s * (1.16 - .04 * t), y - .02, -.45), (s * (.98 - .02 * t), y - .06, -.96)])
    for i in range(44): t = i / 43; b.append(akis((26 - t * 8, 82, 1.07), (-58 + t * 104, 20 + 9 * t, 1.0 + .04 * S(t * PI)), 7, .1))
    teller('sac', b, h, .068, 3); teller('turkuaz', tz, sac_mat('0f8f88', '14b3a6', .24), .07, 3)
    ks = mat('kulaklikb', 'ece6da', .3, coat=.5); boru('bant', [[(-1.0, -.1, -1.66, .075), (-.6, .5, -1.4, .075), (.6, .5, -1.4, .075), (1.0, -.1, -1.66, .075)]], ks)
    for a in (-1, 1): silindir('kup', a * 1.0, -.34, -1.72, .33, .3, .2, ks, (0, PI / 2 * a, a * .75), .06); silindir('yas', a * .86, -.24, -1.72, .3, .3, .16, mat('kaucuk', '17181a', .6), (0, PI / 2 * a, a * .75), .06)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.028, location=(-.13, Y.y(-.13, -.28, .01), -.28)); bpy.context.object.data.materials.append(CELIK())
def r13(r):
    m = ten('cb966f', .24); T = dict(boy=1.14, cene=.48, en=.92, yanak=.24, burun=(.17, .4, .44), kas=('3a302a', .095, .38), iris='5a6e78', kulak=1.2, kapak=2, agiz_z=-.74, agiz_w=.29, goz_z=.1)
    _, Y = yuz(T, r, m); g, G = yaka_v('3f4d5c', 'dfd6bd', derin=-2.3, kumas=KUM('3f4d5c', tur='noise', olcek=14, bump=.9, sheen=.6)); h = sac_mat('8a857e', '6a655e', .4); teller('yan', [akis((s * (76 + i * 6), 16 - j * 8, .97), (s * (88 + i * 8), -24 - j * 4, 1.0), 4, .02) for s in (-1, 1) for i in range(9) for j in range(4)], h, .05)
    boru('alin', [[(x, Y.y(x, z + .02 * C(x * 4), -.012), z + .02 * C(x * 4), .012) for x in [-.44 + i * .11 for i in range(9)]] for z in (.78, .9)], m)
    s = mat('durbun', '16181b', .35, coat=.4, bump=.2, olcek=60); y = -.98
    for a in (-1, 1): silindir('govde', a * .32, y, -2.72, .27, .2, .8, s, (0, 0, 0), .04); silindir('mercek', a * .32, y, -3.14, .3, .3, .16, s, (0, 0, 0), .03); silindir('oku', a * .32, y, -2.28, .17, .17, .14, s, (0, 0, 0), .03); halka('h', a * .32, y, -3.06, .3, .02, ALTIN()); boru('kayis', [[(a * .5, y + .1, -2.4, .04), (a * .72, -.55, -2.0, .04), (a * .66, .1, -1.62, .04), (0, .6, -1.5, .04)]], mat('deri2', '3c2517', .5))
    kutu('mil', 0, y, -2.7, .36, .16, .34, s)
def r14(r):
    m = ten('e0b193', .16); T = dict(boy=1.02, cene=.4, en=.88, yanak=.22, burun=(.12, .26, .24), kas=('6b4722', .036, .32), iris='4a5a66', gozluk_koyu=1, agiz_w=.26, dudak='a3161f', ruj=.7, dudak_k=.05, boyun=.8)
    _, Y = yuz(T, r, m); k = KUM('121316', rough=.6, bump=.2); g, G = takim('121316', '26272b', genis=.93, kumas=k); hamur('kalkik', [(s * (.62 + .1 * i), .3 - i * .16, -1.36 - .13 * i, .13, .34, .42, (0, s * .3, 0)) for s in (-1, 1) for i in range(4)], k, .045, 4)
    gozluk(T, Y, 'kedi', mat('asetat', '0b0b0d', .1, coat=1), .1, .36, .045, koyu='070809'); h = sac_mat('9a6a34', 'd8ac66', .3); hamur('tabaka', [(0, .27, .6, 1.02, 1.0, 1.05)], h, .05, 5); b = []
    for s in (-1, 1):
        for i in range(64):
            t = i / 63; y = -.5 + t * 1.05; w = .16 * S(i * .45); b.append([kure(-16 + s * (4 + t * 12), 84 - t * 20, 1.07), kure(s * (36 + t * 40) - 5, 44 - t * 2, 1.08), (s * 1.12, y - .12, .3), (s * (1.0 + .1 * S(i)), y - .05, -.3), (s * (1.2 + w), y - .1, -.9), (s * (1.02 + w), y - .28, -1.5), (s * (1.18 + w * .6), y - .3, -2.1), (s * 1.02, y - .34, -2.6)])
    teller('sac', b, h, .075, 3)
def r15(r):
    m = ten('c08c64', .22, sakal='3a332d'); T = dict(cene=.6, burun=(.17, .34, .3), kas=('3e352d', .072, .37), iris='4a5a4a', kulak=1.15, agiz_w=.3, agiz_z=-.66, boyun=1.06)
    _, Y = yuz(T, r, m); g, G = takim('47525e', 'ddd5c0', genis=1.04, kumas=KUM('47525e', bump=.4)); h = sac_mat('5c5148', '3f372f', .6); q = random.Random(3); hamur('tabaka', [(0, .36, .6, 1.03, 1.0, 1.0)], h, .045, 6)
    teller('sac', [akis((az, el, 1.0), (az * 1.02, el + 7, 1.09), 3) for az, el in [(az, q.uniform(cizgi_sac(az, 44), 88)) for az in [q.uniform(-116, 116) for _ in range(900)]]], h, .032, 2, 3); biyik(Y, h, z=-.42, w=.44, sark=.13, kalin=.05, n=40)
    boru('kalem', [[(1.14, -.62, .22, .05), (1.2, .42, .5, .05)]], mat('kalem', 'e0a526', .35, coat=.7)); silindir('uc', 1.137, -.7, .2, .012, .05, .17, mat('agacuc', 'e8c79b', .6), (PI / 2 + .26, 0, .05), 0)
    yama('cep', [(.86, -2.86), (1.5, -2.86), (1.46, -3.6), (.88, -3.6)], G, KUM('47525e', bump=.4), .07, .05)
    for i, x in enumerate((1.02, 1.18, 1.34)): silindir('tornavida', x, G.y(x, -2.8, .12), -2.66, .06, .07, .42, mat('sap' + str(i), ('b0301f', 'c98f1c', '1f2a33')[i], .3, coat=.7)); 
KISI = {f: globals()[f] for f in ['r%d' % i for i in range(16)]}
def ciz(kim, ruh, yol, **k): temizle(); _mat.clear(); KISI[kim](ruh); isik(); cek(yol, **k)
if __name__ == '__main__':
    import sys, os
    KLASOR = os.environ.get('KLASOR', 'son'); os.makedirs(KLASOR, exist_ok=True)
    boy = float(sys.argv[2]) if len(sys.argv) > 2 else 1
    for is_ in sys.argv[1].split(','):
        kim, ruh = is_.split(':')
        try: ciz(kim, int(ruh), os.path.join(KLASOR, f'{kim}-{ruh}.png'), w=int(480 * boy), h=int(536 * boy), ornek=int(sys.argv[3]) if len(sys.argv) > 3 else 24)
        except Exception as e: import traceback; print('HATA', is_); traceback.print_exc()
