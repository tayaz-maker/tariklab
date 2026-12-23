"""Sixteen rooms: what you see past each neighbour's shoulder when the door opens."""
from mekan import *
from kafa import _mat
R = random.Random
def top(x, y, z, r, m, sx=1, sy=1, sz=1):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, y, z), segments=28, ring_count=16); o = bpy.context.object; o.scale = (sx, sy, sz); o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return o
def duvar(a, b=None, desen='cizgi', olcek=1.6, desik=.5, zemin='4a2a18', rough=.8):
    kup(0, 7.5, 0, 9, .2, 6, mat('duvar', a, rough, ikinci=b, desen=desen if b else None, dolcek=olcek, desik=desik)); kup(0, 5, -.05, 9, 5.6, .06, mat('parke', zemin, .3, coat=.4)); kup(0, 5, 5.6, 9, 6, .1, mat('tvn', 'd8ccb4', .8)); kup(0, 7.36, 0, 9, .08, .3, mat('supurge', 'e4d9c2', .5))
def isit(guc=170, renk=(1, .78, .5), nk=None): isikk((0, 4.6, 5.4), (0, 4.6, 0), 2.6, guc, renk); nk and nokta(*nk)
def tablo(x, z, a, b, ic, cer=None, y=7.34): kup(x, y, z - b / 2, a + .12, .06, b + .12, cer or ALTIN(), .02); kup(x, y - .04, z - b / 2 + .06, a, .04, b, ic)
def lamba(x=1.62, renk='ffcf8a', guc=210, z=.95, isk=(1, .7, .38), boy=1): silindir('abajur', x, 6.9, z + 1.1 * boy, .42 * boy, .25 * boy, .56 * boy, mat('abajur' + renk, renk, .6, emis=2.6)); silindir('ayak', x, 6.9, z + .4 * boy, .09, .05, .8 * boy, ALTIN()); nokta((x, 6.5, z + 1.15 * boy), guc, isk, .3)
def konsol(renk='2c170d', x=1.4, a=2.1, z=.95): kup(x, 7, 0, a, .6, z, mat('konsol' + renk, renk, .25, coat=.6), .02)
def raf(z, renk='5b3620', x=.7, a=2.9, d=.5): kup(x, 7.12, z, a, d, .07, mat('raf' + renk, renk, .4, coat=.3), .01)
def kitaplar(z, x0, x1, renkler, boy=.46, tohum=1):
    r = R(tohum); x = x0
    while x < x1: w = r.uniform(.05, .11); h = boy * r.uniform(.74, 1); kup(x + w / 2, 7.05, z, w * .92, .32, h, mat('kt' + (k := r.choice(renkler)), k, .55), .008); x += w
def kedi(x, y, z, renk, boy=1, d=1):
    m = mat('kedi' + renk, renk, .9, sheen=.8, bump=.3, olcek=40, tur='noise'); hamur('kedi', [(x, y, z + .3 * boy, .2 * boy, .19 * boy, .3 * boy), (x, y - .02, z + .55 * boy, .13 * boy, .13 * boy, .16 * boy), (x, y - .06, z + .78 * boy, .17 * boy, .16 * boy, .15 * boy), (x - .1 * boy, y - .14 * boy, z + .06 * boy, .07 * boy, .12 * boy, .07 * boy), (x + .1 * boy, y - .14 * boy, z + .06 * boy, .07 * boy, .12 * boy, .07 * boy)], m, .03, 4)
    for s in (-1, 1): silindir('kulak', x + s * .1 * boy, y - .05, z + .95 * boy, .06 * boy, .004, .13 * boy, m, (0, s * .2, 0), 0, 12); top(x + s * .065 * boy, y - .2 * boy, z + .8 * boy, .026 * boy, mat('kedigoz', 'd8e86a', .1, emis=.7))
    boru('kuyruk', [[(x + d * .16 * boy, y + .05, z + .08, .05 * boy), (x + d * .4 * boy, y, z + .1, .05 * boy), (x + d * .5 * boy, y - .05, z + .32 * boy, .045 * boy), (x + d * .42 * boy, y - .05, z + .5 * boy, .035 * boy)]], m)
def resim(a, b, olcek=2.2, desen='mix'): return mat('resim' + a + b, a, .6, ikinci=b, desen=desen, dolcek=olcek)
def ampul(x, z, guc=120, renk=(1, .76, .46)): boru('kablo', [[(x, 6.2, 5.6, .012), (x, 6.2, z + .15, .012)]], mat('kablo', '141210', .6)); top(x, 6.2, z, .13, mat('cam', 'ffdf9e', .3, emis=9)); nokta((x, 5.9, z), guc, renk, .12)

def r0(): duvar('6f7a58', '7d8864', olcek=2.2); konsol(); lamba(); isit(150, nk=((-1, 5, 3), 50, (1, .8, .55))); tablo(.1, 3.7, 1.15, .86, resim('2f5a34', 'c9b45a', 3)); tablo(1.35, 3.85, .5, .62, resim('8a7a62', 'd8c9a8')); kup(.75, 6.9, .95, .8, .32, .5, mat('radyo', '5a3018', .3, coat=.7), .05); kup(.62, 6.73, 1.03, .42, .02, .32, mat('kumasr', 'c9a86a', .9)); [silindir('d', .95, 6.72, zz, .05, .05, .05, ALTIN(), (PI / 2, 0, 0)) for zz in (1.12, 1.3)]
def r1(): duvar('9a5560', 'a8656c', olcek=2.4); konsol('e7dcc6'); lamba(1.75, 'ffd9b0', 170); isit(160); kedi(.95, 6.75, .95, 'c8742c', 1.15, -1); raf(3.12, x=.35, a=1.5); kedi(.0, 6.95, 3.19, '2a2623', .95, 1); kedi(.7, 6.95, 3.19, 'e8dfce', .9, -1); tablo(1.62, 3.75, .6, .7, resim('d9b36a', '7a3a2a')); kup(.35, 7.36, 2.2, .5, .02, .62, resim('d6e0d0', '6a8a7a'))
def r2(): duvar('7e98a4', '6c8590', 'mix', .7); konsol('6a4a30'); isit(130, (1, .86, .66), ((1.7, 5.8, 3.6), 110, (1, .78, .5))); kv = [mat('kova' + k, k, .35, coat=.4) for k in ('c23b2e', '2f6fb0', 'e0b62e')]; [silindir('kova', x, 6.8, .95 + .3, .2, .28, .58, kv[i]) for i, x in enumerate((.72, 1.32, 1.92))]; boru('boru', [[(-.9, 7.2, 4.35, .07), (1.1, 7.2, 4.35, .07), (1.1, 7.2, 3.9, .07), (2.6, 7.2, 3.9, .07)]], mat('bakir', 'b0673a', .3, metal=1)); [top(1.1, 7.05, z, .035, mat('su', 'cfe8f5', .05, emis=.6), sz=1.6) for z in (3.5, 3.05, 2.5)]; [kup(x, 7.37, z, .5, .02, .38, resim(a, b, 5)) for x, z, a, b in ((-.2, 3.2, 'fff3d8', 'd04a3a'), (.4, 3.45, 'f7f1e2', '3a78c0'), (-.1, 2.6, 'fdf6e4', 'e0a020'))]
def r3():
    duvar('1f4a4c', '245558', olcek=3); isit(150, (1, .86, .66)); re = ['d6563c', 'e0a63a', '3a8f7a', '3b6fb0', 'ece3d2']
    for k, z in enumerate((1.7, 2.5, 3.3, 4.1)): raf(z, 'e4dac6'); [kup(-.62 + i * .2 + .1, 7.05, z + .07, .17, .34, .6, mat('dos' + re[(i // 3 + k) % 5], re[(i // 3 + k) % 5], .5), .01) for i in range(13) if not (k == 1 and 7 < i < 11)]
    konsol('e4dac6', z=.8); kup(1.3, 6.8, .95, 1.15, .06, .72, mat('ekran0', '101314', .3), .02); kup(1.3, 6.76, 1.0, 1.05, .02, .62, mat('ekran', '123a3a', .3, emis=.9)); [kup(.95 + i * .14, 6.74, 1.06, .09, .02, .1 + .07 * ((i * 3) % 5), mat('cub' + str(i % 2), ('8ff0c8', 'ffd07a')[i % 2], .3, emis=3)) for i in range(6)]
def r4(): duvar('5a1620', '6d1f2a', 'mix', 2.6, .5, '2c170d'); konsol('1c0f0a'); lamba(1.8, 'ffe0ae', 190); isit(150); tablo(.55, 3.62, 1.7, 1.24, resim('26351f', 'c79a4a', 1.6), mat('kalin', 'd9a441', .22, metal=1)); [kup(.55 + sx * .92, 7.26, 3.62 + sz * .7 - .1, .2, .08, .2, mat('kalin', 'd9a441', .22, metal=1), .05) for sx in (-1, 1) for sz in (-1, 1)]; m = mat('bust', 'ece6da', .3, coat=.3); hamur('bust', [(.95, 6.8, 1.55, .16, .16, .21), (.95, 6.82, 1.3, .1, .1, .12), (.95, 6.84, 1.13, .28, .16, .12)], m, .03, 4); kup(.95, 6.84, .95, .3, .3, .1, mat('kaide', '17120d', .2, coat=.8))
def r5():
    duvar('e0a83c', 'e8b85a', olcek=2); konsol('f0e4c8'); isit(170, (1, .88, .66)); lamba(1.85, 'fff0c8', 150); rk = ['d6452e', '2f7fb0', '3f9a5a', 'f4efe0']
    for i, (x, z, a, b) in enumerate([(-.35, 3.7, 'fffaf0', 'e0563c'), (.3, 3.95, 'fffaf0', '3a8fc0'), (.95, 3.65, 'fffaf0', '4aa860'), (.1, 3.0, 'fffaf0', 'c04a9a'), (1.5, 3.9, 'fffaf0', 'e0901c')]): kup(x, 7.36, z - .2, .52, .02, .42, resim(a, b, 4 + i))
    for i in range(7): kup(.62 + (i % 4) * .27 + (i > 3) * .13, 6.8, .95 + (i > 3) * .25, .24, .24, .24, mat('blok' + rk[i % 4], rk[i % 4], .4, coat=.3), .03)
    for i, (x, z) in enumerate(((-.5, 4.05), (-.12, 4.3), (.2, 3.98))): top(x, 6.4, z, .26, mat('balon' + rk[i], rk[i], .15, coat=1), sz=1.2); boru('ip', [[(x, 6.4, z - .3, .006), (x * .6, 6.4, 2.0, .006)]], mat('ip', 'f0ead8', .7))
def r6():
    duvar('b8a488', 'a08a6c', 'mix', .9); isit(90, (1, .8, .55)); ampul(.1, 4.3, 190); tg = mat('tugla', '8a4228', .8); r = R(4)
    for j in range(16):
        for i in range(7):
            x = 1.0 + i * .34 + (j % 2) * .17; z = 1.0 + j * .2
            if x > 1.05 + .5 * math.sin(j * .7) ** 2 and r.random() > .05: kup(x, 7.34, z, .31, .1, .17, tg, .015)
    kup(.1, 7.32, 2.45, 1.5, .05, 1.2, mat('pano', 'c9a66a', .7)); c = mat('celikt', 'c5cbd0', .25, metal=1); s = mat('sapk', 'c23b2e', .35, coat=.5)
    for i, x in enumerate((-.4, -.12, .16, .44, .7)): kup(x, 7.24, 2.75 + .1 * (i % 2), .07, .05, .4, s, .02); kup(x, 7.24, 3.15 + .1 * (i % 2), .05 if i % 2 else .2, .05, .3 if i % 2 else .11, c, .01)
    for sx in (-.2, .2): boru('merdiven', [[(1.25 + sx, 6.6, .2, .035), (1.4 + sx * .8, 7.1, 4.2, .035)]], mat('alu', 'c9b45a', .4))
    for k in range(9): t = k / 9; boru('basamak', [[(1.05 + .15 * t + .04 * t, 6.6 + .5 * t, .5 + 3.8 * t, .025), (1.45 + .15 * t - .04 * t, 6.6 + .5 * t, .5 + 3.8 * t, .025)]], mat('alu', 'c9b45a', .4))
def r7():
    duvar('22402f', '284a37', olcek=3); isit(150); re = ['7a2a24', '2a4a6a', '3a5a3a', 'b08a4a', '4a2a3a', 'd8ccb0', '1f1a18']
    for k, z in enumerate((1.3, 2.0, 2.7, 3.4, 4.1)): raf(z, '3a2014', x=.35, a=2.1); kitaplar(z + .07, -.65, 1.38, re, .52, k + 3)
    silindir('saat', 1.72, 7.3, 3.7, .32, .32, .08, ALTIN(), (PI / 2, 0, 0)); silindir('kadran', 1.72, 7.24, 3.7, .27, .27, .04, mat('kadrann', 'f4eddc', .5), (PI / 2, 0, 0)); boru('ak', [[(1.72, 7.2, 3.7, .014), (1.72, 7.2, 3.9, .01)], [(1.72, 7.2, 3.7, .018), (1.84, 7.2, 3.66, .012)]], mat('akrep', '14110e', .5)); lamba(1.75, '9ff0c0', 120, .7, (1, .82, .52)); konsol(z=.7, x=1.9, a=.9)
def r8():
    duvar('26282e', '2c2f36', olcek=3, zemin='1c1a1a'); isit(70, (.7, .8, 1)); nm = mat('neon', 'ff4a2e', .3, emis=9); boru('neon', [[(-.6, 7.3, 3.1, .03), (.1, 7.3, 4.3, .03), (.35, 7.3, 3.5, .03), (1.0, 7.3, 4.5, .03), (1.9, 7.3, 4.5, .03)]], nm); nokta((.5, 6.6, 3.9), 120, (1, .3, .16), .4); raf(2.35, '15130f', x=1.2, a=1.9); k = [('c23b2e', .75), ('ece6da', 1.35), ('1d5fa8', 1.92)]
    for rk, x in k: m = mat('kask' + rk, rk, .12, coat=1); top(x, 6.95, 2.72, .27, m, 1, 1.1, 1.05); top(x, 6.78, 2.7, .2, mat('vizor', '0a0c10', .05, coat=1), 1.05, .7, .6)
    konsol('15130f'); lamba(1.8, 'ffb27a', 90); tablo(.0, 2.5, .8, .95, resim('d0452c', '14161c', 2, 'serit'), mat('siyahc', '0c0c0e', .4))
def r9():
    duvar('7a3f26', '8f5230'); konsol(); lamba(); isit(); kup(.15, 7.33, 2.75, 1.5, .04, 1.3, resim('7a1a20', 'c89a4a', 5, 'serit')); kup(.15, 7.31, 2.9, 1.16, .04, 1.0, resim('17382e', 'a8323a', 6))
    for i, (x, z) in enumerate(((1.15, 3.9), (1.6, 4.05), (1.3, 3.4), (1.78, 3.5))): tablo(x, z, .32, .24, resim(('8fb4c8', 'c8b48f', '9ab08a', 'c89a9a')[i], ('3a5a7a', '7a4a2a', '3a5a3a', '7a2a3a')[i], 4), mat('beyazc', 'efe6d4', .5))
    b = mat('caydan', 'c9d0d4', .15, metal=1); hamur('caydanlik', [(.85, 6.8, 1.16, .22, .22, .18), (.85, 6.8, 1.46, .15, .15, .12)], b, .03, 4); boru('emzik', [[(1.02, 6.75, 1.12, .04), (1.18, 6.72, 1.34, .025)]], b)
def r10():
    duvar('e6dfce', '3f7f86', 'mix', 6, .8, '6a4a34', .25); isit(140, (1, .84, .6)); boru('ray', [[(-.8, 6.9, 3.75, .03), (2.2, 6.9, 3.75, .03)]], ALTIN()); cu = mat('bakirt', 'c8713a', .2, metal=1)
    for i, x in enumerate((-.5, -.05, .42, .95, 1.5)): r = .2 + .05 * ((i * 2) % 3); silindir('tava', x, 6.85, 3.0 - r * .3, r, r * 1.08, .1, cu, (PI / 2, 0, 0)); boru('sap', [[(x, 6.86, 3.0, .025), (x, 6.88, 3.72, .02)]], cu)
    kup(1.35, 7.0, 0, 1.7, .7, 1.5, mat('firin', '7a3a24', .7, bump=.3, olcek=9), .05); silindir('agiz', 1.4, 6.62, .92, .34, .34, .06, mat('ates', 'ff7a22', .4, emis=2.2), (PI / 2, 0, 0)); nokta((1.35, 6.0, 1.2), 90, (1, .5, .18), .25)
    for i in range(5): top(.55 + i * .33, 6.85, 1.62, .11, mat('ekmek', 'd89a4a', .7), 1.2, 1, .62)
def r11(): duvar('8d86a0', '857d98', 'mix', .6); isit(60, (.9, .85, 1)); ampul(.95, 4.0, 150); kup(.05, 7.38, 3.0, .95, .02, .74, mat('iz', 'aaa3bc', .85)); top(.05, 7.32, 3.9, .03, ALTIN()); konsol('8a6a4a'); [kup(.72 + i * .05, 6.76 - i * .02, .95 + i * .012, .44, .28, .012, mat('zarf' + str(i % 2), ('f2ead8', 'd8b8a8')[i % 2], .8)) for i in range(5)]; kup(1.6, 6.9, .95, .72, .5, .5, mat('koli', 'b08a58', .85), .01); kup(1.6, 6.64, .95, .1, .01, .5, mat('koliband', 'd8c49a', .4)); tablo(1.6, 3.2, .42, .52, resim('e0b0a0', '6a4a6a', 3), mat('ahsapc', '6a4a30', .5)); silindir('vazo', .62, 6.95, 1.2, .09, .06, .42, mat('vazo', '5a8a9a', .15, coat=1)); boru('sapc', [[(.62, 6.95, 1.4, .01), (.55, 6.95, 1.8, .01)]], mat('yes', '4a7a3a', .6)); top(.55, 6.95, 1.86, .09, mat('cicek', 'e8b83a', .6))
def r12():
    duvar('4a3a78', '53428a', olcek=2.6); isit(80, (.85, .75, 1)); konsol('e8dcc8'); lamba(1.85, 'ffc0d8', 90, isk=(1, .55, .7)); r = R(2); am = mat('peri', 'ffdc9a', .3, emis=14)
    for k in range(3): yol = [(-1.0 + i * .19, 7.2, 4.5 - k * .22 - .28 * S(PI * ((i + k * 3) % 9) / 9), .008) for i in range(18)]; boru('tel', [yol], mat('tel', '2a2620', .6)); [top(x, 7.15, z - .05, .035, am) for x, _, z, _ in yol]
    nokta((.4, 6.6, 4.1), 80, (1, .8, .5), .6); kup(.2, 7.33, 2.35, 1.5, .04, 1.15, mat('mantar', 'b98a58', .9, bump=.4, olcek=60, tur='noise'))
    for i in range(8): kup(-.38 + (i % 4) * .38 + r.uniform(-.04, .04), 7.29 - i * .002, 2.5 + (i // 4) * .52, .28, .01, .36, resim('f4eddc', ('d0452c', '17120d', '2f7f9a', 'e0a020')[i % 4], 7 + i)).rotation_euler[1] = r.uniform(-.12, .12)
    kitaplar(.95, .55, 1.3, ['e0563c', 'f0c040', '3a9a8a', 'e8dcc8'], .42, 7)
def r13():
    duvar('3a5a72', '426480', olcek=2.4); isit(110, (.86, .9, 1)); konsol(); lamba(1.9, 'ffd9a0', 120); ce = mat('pencere', 'ece3d2', .4); kup(.45, 7.34, 2.55, 1.75, .08, 1.75, ce, .02); kup(.45, 7.28, 2.65, 1.55, .04, 1.55, mat('gece', '16283c', .08, coat=1, ikinci='35506a', desen='mix', dolcek=1.2, emis=.35)); kup(.45, 7.24, 2.65, .06, .05, 1.55, ce); kup(.45, 7.24, 3.4, 1.55, .05, .06, ce); r = R(9); dm = mat('damla', 'dfeefa', .05, emis=1.2)
    for _ in range(46): x = r.uniform(-.28, 1.2); z = r.uniform(2.75, 4.1); boru('yagmur', [[(x, 7.22, z, .004), (x - .02, 7.22, z - r.uniform(.12, .3), .006)]], dm)
    p = mat('pirincd', 'c9973f', .2, metal=1); boru('durbun', [[(.55, 6.6, 1.85, .1), (.95, 6.7, 2.2, .12), (1.3, 6.8, 2.5, .15)]], p); [boru('ayakd', [[(.95, 6.7, 2.1, .03), (.95 + dx, 6.7 + dy, .95, .025)]], mat('ayakm', '3a2014', .4)) for dx, dy in ((-.3, .1), (.3, .1), (0, -.3))]; silindir('barometre', 1.75, 7.3, 3.5, .24, .24, .08, p, (PI / 2, 0, 0)); silindir('bic', 1.75, 7.24, 3.5, .19, .19, .04, mat('kadrann', 'f4eddc', .5), (PI / 2, 0, 0))
def r14(): duvar('d9d3c8', zemin='8a8478'); isit(120, (1, .94, .86)); kup(.55, 7.3, 2.25, 1.9, .08, 2.05, mat('tuval', 'f2eee4', .7), .01); b = [mat('fir' + k, k, .35, coat=.3) for k in ('17181c', 'b8232c', 'c9973f')]; boru('firca', [[(-.2, 7.22, 2.6, .05), (.3, 7.22, 3.9, .16), (.75, 7.22, 2.9, .12), (1.3, 7.22, 4.05, .04)]], b[0]); silindir('daire', 1.05, 7.24, 2.95, .32, .32, .02, b[1], (PI / 2, 0, 0), 0); kup(.1, 7.24, 2.5, .9, .02, .06, b[2]); isikk((.55, 5.6, 5.3), (.55, 7.3, 3.2), .5, 150, (1, .9, .74)); konsol('17181c', x=1.7, a=1.1); hamur('heykel', [(1.6, 6.9, 1.2, .16, .16, .26), (1.72, 6.9, 1.6, .12, .12, .24), (1.58, 6.9, 1.95, .1, .1, .16)], mat('siyahh', '101114', .1, coat=1), .03, 6)
def r15():
    duvar('6a7a6a', '748474', olcek=3); isit(150, (1, .86, .64)); rk = ['c9ccd0', '1c1a18', 'c9973f', 'c23b2e', 'e0b62e', '2f6fb0']; r = R(5)
    for k, z in enumerate((1.5, 2.3, 3.1, 3.9)):
        raf(z, '8a6a44')
        for i in range(9):
            x = -.55 + i * .3; c = mat('rulo' + (q := rk[(i * 2 + k) % 6]), q, .3, coat=.4)
            if (i + k) % 4 == 3: silindir('kavanoz', x, 7.0, z + .3, .12, .12, .42, mat('kav', 'd8c9a0', .15, coat=1, ikinci='6a5a3a', desen='mix', dolcek=9)); silindir('kapak', x, 7.0, z + .54, .125, .125, .06, c)
            else: [halka('bant', x, 7.0, z + .12 + j * .12, .1, .055, c) for j in range(2 + (i + k) % 3)]
    ampul(1.5, 4.6, 110); konsol('5a4a34', z=.9)
if __name__ == '__main__':
    K = os.environ.get('KLASOR', 'son'); os.makedirs(K, exist_ok=True); w, h, n = (int(x) for x in sys.argv[2:5])
    for kim in (['r%d' % i for i in range(16)] if sys.argv[1] == 'hepsi' else sys.argv[1].split(',')):
        _mat.clear()
        try: sahanlik(os.path.join(K, f'oda-{kim}.png'), w, h, n, globals()[kim])
        except Exception: import traceback; print('HATA', kim); traceback.print_exc()
