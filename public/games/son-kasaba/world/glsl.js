// How everything in the village looks: light, air, surfaces, water, leaves, sky and the
// last touch of the lens. Written for WebGL2; every program shares the first block.

/** Numbers that look like chance, and soft clouds of them. */
const NOISE = /* glsl */ `
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){ vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return textureLod(uNoise, (i + f + .5) / 256., 0.).r; }
float fbm(vec2 p){ return noise(p) * .5 + noise(p * 2.03 + 11.3) * .25 + noise(p * 4.1 + 5.7) * .125 + noise(p * 8.3 + 1.9) * .0625 + .03; }
float ridge(vec2 p){ float s = 0., a = .57; for (int i = 0; i < 3; i++) { float n = 1. - abs(noise(p) * 2. - 1.); s += n * n * a; p = p * 2.07 + 7.1; a *= .5; } return s; }
`;
/** Light and air. Colours are amounts of light, not of paint: a lamp may be 6. */
const LIGHT = /* glsl */ `
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
uniform vec3 uEye, uSunDir, uSun, uSkyLight, uBounce, uTop, uMid, uLow, uGlow, uHaze, uHazeSun;
uniform float uTime, uNight, uSnow, uWet, uCloud, uFog, uShadowSoft, uShadowOn;
uniform mat4 uShadowM; uniform sampler2DShadow uShadow; uniform sampler2D uNoise; uniform int uTaps;
${NOISE}
const vec2 DISK[10] = vec2[10](vec2(-.84,-.074), vec2(.962,-.195), vec2(.185,-.893), vec2(-.203,.621), vec2(.519,.767), vec2(-.326,-.406), vec2(.473,-.48), vec2(-.696,.457), vec2(.507,.064), vec2(.05,.05));
float sunlit(vec3 w, vec3 n){
  if (uShadowOn < .5) return 1.;
  vec3 q = (uShadowM * vec4(w + n * .22, 1.)).xyz * .5 + .5;
  if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1. || q.z > 1.) return 1.;
  float a = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, c = cos(a), s = sin(a), sum = 0.;
  mat2 r = mat2(c, -s, s, c);
  // Four looks to all sides; only at the edge of a shadow do the others follow.
  for (int i = 0; i < 4; i++) sum += textureLod(uShadow, vec3(q.xy + r * DISK[i] * uShadowSoft, q.z - .0007), 0.);
  if (uTaps > 4 && sum > .01 && sum < 3.99) { for (int i = 4; i < uTaps; i++) sum += textureLod(uShadow, vec3(q.xy + r * DISK[i] * uShadowSoft, q.z - .0007), 0.); sum /= float(uTaps); }
  else sum *= .25;
  vec2 e = min(q.xy, 1. - q.xy);
  return mix(1., sum, smoothstep(0., .03, min(e.x, e.y)));
}
float cloudy(vec2 p){ return noise(p) * .56 + noise(p * 2.3 + 11.3) * .32 + .05; }
/** Shade of drifting clouds on the land. */
float clouds(vec3 w){ return 1. - uCloud * smoothstep(.46, .74, cloudy(w.xz * .0062 + vec2(uTime * .012, uTime * .004))); }
vec3 skyAt(vec3 d){
  float h = max(d.y, 0.), s = max(dot(d, uSunDir), 0.);
  vec3 c = mix(mix(uLow, uMid, smoothstep(0., .2, h)), uTop, smoothstep(.08, .62, h));
  return c + uGlow * (pow(s, 5.) * .32 + pow(s, 40.) * .7);
}
/** Light on a surface: sun, sky from above, ground from below. */
vec3 lightOn(vec3 n, vec3 w, float ao, float wrap){
  float k = max((dot(n, uSunDir) + wrap) / (1. + wrap), 0.);
  vec3 direct = k > 0. ? uSun * k * sunlit(w, n) * clouds(w) : vec3(0.);
  return direct + mix(uBounce, uSkyLight, n.y * .5 + .5) * ao;
}
vec3 air(vec3 c, vec3 w){
  vec3 d = w - uEye; float l = length(d); d /= l;
  float f = 1. - exp(-pow(max(l - 150., 0.) * uFog, 1.35));
  f *= mix(1., .5, smoothstep(20., 210., w.y));
  float s = pow(max(dot(d, uSunDir), 0.), 5.);
  return mix(c, uHaze + uHazeSun * s, clamp(f, 0., .97));
}
vec3 bump(vec3 n, vec3 w, float h){
  vec3 dx = dFdx(w), dy = dFdy(w), r1 = cross(dy, n), r2 = cross(n, dx);
  float det = dot(dx, r1);
  return normalize((abs(det) + 1e-9) * n - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2));
}
vec3 real(vec3 c){ return pow(max(c, 0.), vec3(2.2)); }
/** How much a surface turns away from the eye, to a power. */
float edge(vec3 n, vec3 v, float p){ return pow(clamp(1. - max(dot(n, v), 0.), 0., 1.), p); }
float snowOn(vec3 n, vec3 w){
  if (uSnow < .01) return 0.;
  float up = smoothstep(.3, .72, n.y + (noise(w.xz * 1.4) - .5) * .25);
  return up * smoothstep(1. - uSnow, 1.28 - uSnow, noise(w.xz * .17) * .5 + noise(w.xz * .8) * .35 + .22 * n.y) * step(.01, uSnow);
}
const vec3 SNOW = vec3(.80, .85, .93);
`;
const STATE = /* glsl */ `
uniform highp sampler2D uState;
vec4 stateOf(float id, int row){ return texelFetch(uState, ivec2(int(id + .5), row), 0); }
/** Things rise out of the ground when they are built and sink when they are gone. */
vec3 standing(vec3 p, vec4 st, vec3 foot){
  float g = st.y;
  if (g < .999) p = foot + (p - foot) * vec3(.6 + .4 * g, g, .6 + .4 * g) * step(.004, g);
  return p;
}
`;
const WIND = /* glsl */ `
vec3 swayed(vec3 p, float k, float t){ return p + vec3(sin(t * 2.3 + p.x * .9 + p.y * 1.3 + p.z * .7), sin(t * 3.1 + p.x * 1.9) * .3, cos(t * 1.9 + p.z * 1.1 + p.y)) * k * .5; }
`;

/* ---- everything built ---- */
const SOLID_IN = /* glsl */ `
in vec3 aPos; in vec4 aNor; in vec4 aCol; in vec2 aUv; in vec4 aFx; in float aObj;
uniform mat4 uCam, uModel; uniform float uTime;
${STATE}${WIND}
`;
export const SOLID_VERTEX = /* glsl */ `precision highp float; precision highp int;
${SOLID_IN}
out vec3 vW, vN, vC; out vec2 vUv; out float vShade; flat out vec4 vFx, vSt; flat out float vObj;
void main(){
  vec4 st = stateOf(aObj, 0);
  vec3 p = standing(aPos, st, stateOf(aObj, 1).xyz);
  if (aFx.w > 0.) p = swayed(p, aFx.w / 255., uTime);
  vec4 w = uModel * vec4(p, 1.);
  vW = w.xyz; vN = mat3(uModel) * aNor.xyz; vC = aCol.rgb; vShade = aCol.a; vUv = aUv; vFx = aFx; vSt = st; vObj = aObj;
  gl_Position = uCam * w;
}`;
export const SOLID_SHADOW_VERTEX = /* glsl */ `precision highp float; precision highp int;
${SOLID_IN}
void main(){ vec3 p = standing(aPos, stateOf(aObj, 0), stateOf(aObj, 1).xyz); if (aFx.w > 0.) p = swayed(p, aFx.w / 255., uTime); gl_Position = uCam * uModel * vec4(p, 1.); }`;
export const SHADOW_FRAGMENT = /* glsl */ `precision mediump float; void main(){}`;

export const SOLID_FRAGMENT = /* glsl */ `${LIGHT}
in vec3 vW, vN, vC; in vec2 vUv; in float vShade; flat in vec4 vFx, vSt; flat in float vObj;
uniform sampler2D uSigns; out vec4 o;
vec3 brickAt(vec2 u, float seed){
  vec2 g = u / vec2(.52, .2); float r = floor(g.y); g.x += mod(r, 2.) * .5;
  vec2 f = fract(g), a = fwidth(g); float k = 1. - smoothstep(.3, .9, max(a.x, a.y));
  float joint = max(smoothstep(.06 + a.x, .06, f.x), smoothstep(.12 + a.y, .12, f.y));
  vec3 c = mix(vec3(.36, .15, .1), vec3(.47, .22, .14), hash(vec2(floor(g.x), r) + seed));
  return mix(c, vec3(.42, .36, .3), joint * k * .8);
}
void main(){
  vec3 N = normalize(vN), V = normalize(uEye - vW), base = real(vC), lit = vec3(0.);
  float shade = vShade, gloss = 0., mirror = 0., seed = vFx.z, wear = vSt.z, still = 1.;
  int m = int(vFx.x + .5);
  if (m == 1) {
    // Plaster: a little uneven, darker under the eaves and at the foot; where nobody cares it falls off.
    float h = vFx.y * .1, n = noise(vUv * 1.3 + seed) * .6 + noise(vUv * 4.7 + seed * 1.7) * .4;
    shade *= mix(.62, 1., smoothstep(-.2, 1.1, vUv.y));
    if (h < 25.) shade *= mix(.58, 1., smoothstep(0., .75, h - vUv.y));
    base *= .9 + .16 * n;
    base *= 1. - wear * .34 * smoothstep(.35, .8, noise(vec2(vUv.x * 2.6 + seed, vUv.y * .32)));
    float gone = smoothstep(.72 - .42 * wear, .76 - .42 * wear, n) * step(.12, wear);
    base = mix(mix(base, vec3(dot(base, vec3(.3, .5, .2))) * vec3(.94, .9, .82), wear * .55), brickAt(vUv, seed), gone);
    N = bump(N, vW, (n * .02 - gone * .05));
  } else if (m == 2) {
    // Tiles, a little larger than life so that they can be seen from the hill.
    vec2 g = vUv / vec2(.44, .62), a = fwidth(g); float k = 1. - smoothstep(.28, .8, max(a.x, a.y));
    float row = floor(g.y); vec2 f = fract(g); float each = hash(vec2(floor(g.x) + row * .5, row) + seed);
    float arch = sqrt(max(0., 1. - pow(abs(f.x - .5) * 2., 2.)));
    base *= mix(.94, .78 + .4 * each, .25 + .5 * k) * mix(.84, (.62 + .38 * arch) * (.72 + .28 * smoothstep(0., .3, f.y)), k);
    base *= .84 + .3 * noise(vUv * .5 + seed);
    base = mix(base, vec3(.16, .15, .11), wear * smoothstep(.35, .75, noise(vUv * .9 + seed * 3.)) * .8);
    N = bump(N, vW, (arch * .035 - f.y * .02) * k * k);
    gloss = .06;
  } else if (m == 3) {
    // Windows. Someone at home, a curtain, a lamp; or the sky in dark glass; or boards.
    float kind = vFx.y; bool shop = kind > 150.; if (shop) kind = 2.; vec2 u = vUv, a = fwidth(u);
    float rim = kind > 1.5 ? .035 : .085, bar;
    // From far away a thin bar covers only its share of the point; it must not close the whole window.
    #define LINE(where, mid, wide) smoothstep((wide) + (a.x + a.y) * .7, (wide), abs((where) - (mid))) * (wide) / ((wide) + (a.x + a.y) * .35)
    bar = max(max(1. - smoothstep(rim, rim + a.x, u.x), smoothstep(1. - rim - a.x, 1. - rim, u.x)), max(1. - smoothstep(rim, rim + a.y, u.y), smoothstep(1. - rim - a.y, 1. - rim, u.y))) * mix(1., .4, smoothstep(.12, .5, a.x));
    if (kind < .5) bar = max(bar, max(LINE(u.x, .5, .03), LINE(u.y, .7, .022)));
    else if (kind < 1.5) { vec2 q = fract(u * vec2(4., 5.)); vec2 b = a * vec2(4., 5.); bar = max(bar, max(smoothstep(.08 + b.x, .08, min(q.x, 1. - q.x)), smoothstep(.08 + b.y, .08, min(q.y, 1. - q.y)))); }
    else if (kind > 2.5) { vec2 q = fract(u * vec2(vFx.y - 1., 1.)); bar = max(bar, smoothstep(.05 + a.x * (vFx.y - 1.), .05, min(q.x, 1. - q.x))); }
    float r = hash(vec2(seed * .73, vObj * 1.31)), r2 = hash(vec2(seed * 1.9 + 3., vObj)), home = smoothstep(r - .08, r + .08, vSt.x * 1.12);
    vec3 room = mix(vec3(1., .36, .07), vec3(1., .5, .15), r2);
    if (r2 > .93) room = vec3(.5, .68, 1.);
    float side = min(u.x, 1. - u.x), wide = .2 + .16 * fract(r2 * 11.) + .07 * u.y, curtain = kind > .5 ? 0. : smoothstep(wide + a.x, wide, side) * step(.3, fract(r2 * 7.)), fold = .8 + .2 * cos(u.x * 74.) * smoothstep(.05, .02, a.x);
    float inside = (.55 + .6 * smoothstep(.1, .9, u.y)) * (1. - .45 * curtain) * mix(1., .72 + .5 * noise(u * 5. + seed), .6);
    float off = smoothstep(.07, .3, a.x); // a window far off is one warm point
    lit = room * mix(vec3(1.), vec3(1.2, .74, .38), off) * inside * home * uNight * (1. - bar) * (kind > 1.5 ? 1.5 : 2.3 + 2.6 * off);
    vec3 dark = mix(vec3(.02, .027, .036) * (1.6 - u.y), mix(vec3(.36, .34, .3), vec3(.34, .24, .2), step(.8, fract(r2 * 17.))) * fold, curtain * .8);
    if (shop) { // shelves with goods, as long as the shop is open
      vec2 g = u * vec2(9., 3.) + vec2(.1, 0.), c = floor(g), f = fract(g), w = fwidth(g); float n = 1. - smoothstep(.25, .8, max(w.x, w.y)), h1 = hash(c + seed), h2 = hash(c * 1.7 + seed + 4.);
      vec3 what = h1 < .2 ? vec3(.62, .1, .06) : h1 < .4 ? vec3(.72, .46, .08) : h1 < .55 ? vec3(.12, .34, .16) : h1 < .7 ? vec3(.1, .26, .46) : h1 < .85 ? vec3(.7, .64, .5) : vec3(.4, .2, .1);
      float item = smoothstep(.06, .06 + w.x * 1.5 + .02, f.x) * smoothstep(.94, .94 - w.x * 1.5 - .02, f.x) * smoothstep(.12, .14 + w.y, f.y) * smoothstep(.55 + .35 * h2 + w.y, .55 + .35 * h2, f.y), board = smoothstep(.12 + w.y, .1, f.y);
      vec3 shelf = mix(vec3(.05, .04, .035), what * (.55 + .6 * h2), item); shelf = mix(shelf, vec3(.3, .22, .14), board * .8); shelf = mix(vec3(.2, .16, .11), shelf, n);
      float open = smoothstep(.2, .6, vSt.x); dark = mix(dark, shelf * (.42 + .4 * u.y), open * .92); lit *= mix(vec3(1.), .35 + shelf * 2.6, open * .8); }
    float fres = .12 + .75 * edge(N, V, 3.);
    vec3 glass = dark; mirror = fres * (1. - bar);
    if (wear > .45 && fract(r * 5.3) < wear * 1.1 && kind < 1.8) {
      float plank = step(.5, fract(u.y * 2.4 + u.x * .5 * (r - .5) + r)); vec2 q = vec2(u.x * 3., u.y * 5.);
      vec3 wood = vec3(.2, .14, .09) * (.7 + .5 * noise(q * vec2(1., 6.) + seed));
      if (r2 < .55) { glass = mix(glass, wood, plank); mirror *= 1. - plank; lit *= 1. - plank; } else { mirror *= .2; glass *= .4; }
    }
    // In the evening the frames go dark with the wall, so that only a lamp inside makes a window bright.
    float late = uNight * (kind > 1.5 ? .7 : .78); mirror *= 1. - late * .8; glass *= 1. - late * .7;
    base = mix(glass, base * mix(1., .55, wear) * (1. - late), bar);
    shade = 1.; still = 0.;
  } else if (m == 4) {
    float wide = vFx.y > 1.5 ? .34 : vFx.y > .5 ? .13 : .24; vec2 g = vec2(vUv.x / wide, vUv.y);
    if (vFx.y == 1.) g = vec2(vUv.y / wide, vUv.x);
    float a = fwidth(g.x), k = 1. - smoothstep(.3, .9, a);
    base *= (.82 + .3 * hash(vec2(floor(g.x), seed))) * (.9 + .2 * noise(vec2(g.x * 3., g.y * .8) + seed)) * (1. - .45 * k * smoothstep(.12, .02, min(fract(g.x), 1. - fract(g.x))));
    base = mix(base, vec3(dot(base, vec3(.33))) * .9, wear * .7);
  } else if (m == 5) {
    vec2 g = vUv / vec2(.74, .37); float r = floor(g.y); g.x += hash(vec2(r, 3.)) * 7.; g.x += .22 * sin(g.x * 2.1 + r);
    vec2 f = fract(g), a = fwidth(g); float k = 1. - smoothstep(.25, .8, max(a.x, a.y)), joint = max(smoothstep(.05 + a.x, .05, f.x), smoothstep(.09 + a.y, .09, f.y));
    base *= mix(.95, .74 + .46 * hash(vec2(floor(g.x), r)), .4 + .6 * k) * (1. - .24 * joint * k) * (.86 + .26 * noise(vUv * 3.1));
    N = bump(N, vW, (noise(vUv * 3.) * .04 - joint * .028) * k);
    base = mix(base, base * vec3(.62, .68, .5), wear * noise(vUv * .7) * .9);
  } else if (m == 6) {
    vec3 b = brickAt(vUv, seed); base = b * base / vec3(.42, .19, .12) * .92; base *= .88 + .22 * noise(vUv * .8);
    shade *= mix(.7, 1., smoothstep(-.2, 1.4, vUv.y)); base = mix(base, base * vec3(.6, .58, .52), wear * noise(vUv * .45 + 3.));
  } else if (m == 7) {
    float g = vUv.x / .42, k = 1. - smoothstep(.25, .7, fwidth(g)); N = bump(N, vW, .05 * sin(g * 6.2832) * k);
    base *= .92 + .12 * noise(vUv * .7); base = mix(base, vec3(.24, .12, .06), wear * smoothstep(.45, .8, noise(vUv * vec2(1.4, .5) + seed)) * .85);
    gloss = .35 * (1. - wear);
  } else if (m == 8) {
    vec4 t = texture(uSigns, vUv); base = mix(real(t.rgb), vec3(dot(real(t.rgb), vec3(.33))) * vec3(.8, .76, .68), wear * .8); lit = base * vSt.x * uNight * 1.5; shade = 1.;
  } else if (m == 9) {
    base *= .86 + .2 * noise(vUv * .6 + seed) + .06 * noise(vUv * 5.); base = mix(base, base * vec3(.6, .6, .52), wear * noise(vUv * .5));
  } else if (m == 10) {
    // The road: worn tracks, a broken line in the middle, holes nobody has filled.
    float n = noise(vW.xz * .35) * .5 + noise(vW.xz * 1.7) * .3 + noise(vW.xz * 6.) * .2, x = vUv.x, t = 1. - smoothstep(.35, .75, abs(abs(x) - 1.75));
    base *= .84 + .3 * n + .06 * t;
    float dash = smoothstep(.09 + fwidth(x), .09, abs(x)) * smoothstep(.0, .06, fract(vUv.y / 9.) - .02) * smoothstep(.5, .44, fract(vUv.y / 9.));
    float side = smoothstep(.07 + fwidth(x), .07, abs(abs(x) - 3.3));
    float hole = smoothstep(.72 - wear * .22, .78 - wear * .22, noise(vW.xz * .42 + 9.) * .7 + noise(vW.xz * 1.3) * .3) * step(.05, wear);
    base = mix(mix(base, vec3(.62, .6, .55), (dash + side * .7) * (.85 - wear * .5) * (.6 + .4 * n)), vec3(.115, .1, .085), hole * .8);
    gloss = uWet * .9 + .04; N = bump(N, vW, -hole * .12);
  } else if (m == 11) {
    // Paving in rings around the fountain.
    vec2 g = vec2(vUv.x / .86, vUv.y / .86); float r = floor(g.y); g.x += r * .37; vec2 f = fract(g), a = fwidth(g); float k = 1. - smoothstep(.3, .9, max(a.x, a.y));
    float joint = max(smoothstep(.07 + a.x, .07, min(f.x, 1. - f.x)), smoothstep(.07 + a.y, .07, min(f.y, 1. - f.y)));
    base *= mix(1., .8 + .36 * hash(vec2(floor(g.x), r)), .7) * (1. - .34 * joint * k); base *= .9 + .18 * noise(vW.xz * .9); gloss = .06 + uWet * .7;
  } else if (m == 12) {
    lit = base * vSt.x * uNight * 9.; shade = 1.; still = 0.;
  } else if (m == 13) {
    vec2 g = vUv / vec2(.8, .8), f = fract(g), a = fwidth(g); float k = 1. - smoothstep(.3, .9, max(a.x, a.y));
    base = mix(vec3(.014, .03, .085), vec3(.28, .32, .4), max(smoothstep(.05 + a.x, .05, min(f.x, 1. - f.x)), smoothstep(.05 + a.y, .05, min(f.y, 1. - f.y))) * k * .7); mirror = .1 + .5 * edge(N, V, 3.); gloss = .8;
  } else if (m == 14) {
    base *= .85 + .25 * noise(vUv * 1.6); gloss = .3; mirror = .08;
  } else if (m == 15) {
    float n = noise(vW.xz * 3. + vW.y * 2.) * .6 + noise(vW.xy * 7.) * .4; base *= .55 + .9 * n; N = bump(N, vW, n * .3);
  } else base *= .93 + .12 * noise(vW.xz * 1.7 + vW.y);
  if (dot(N, V) < 0.) N = N - V * dot(N, V) * 1.02;
  float snow = still * snowOn(N, vW) * (m == 10 ? .5 : 1.);
  base = mix(base, SNOW, snow); gloss *= 1. - snow; mirror *= 1. - snow;
  base *= 1. - uWet * .24 * still;
  vec3 c = base * lightOn(N, vW, shade, 0.) + lit;
  if (gloss + mirror > 0.) {
    vec3 R = reflect(-V, N), H = normalize(V + uSunDir); float s = sunlit(vW, N);
    c += uSun * s * (gloss * .5 * pow(max(dot(N, H), 0.), 24.) + mirror * 5. * pow(max(dot(R, uSunDir), 0.), 180.));
    c = mix(c, skyAt(R) * .85, clamp(mirror + gloss * .22 * edge(N, V, 4.), 0., 1.) * (m == 3 ? 1. - .75 * uNight * min(1., dot(lit, vec3(1.))) : 1.));
  }
  c += vSt.w * (vec3(.10, .085, .05) + vec3(1., .82, .5) * edge(N, V, 2.5) * .6) * (.5 + uSun.g * .5);
  o = vec4(air(c, vW), length(vW - uEye));
}`;

/* ---- the land ---- */
export const LAND_VERTEX = /* glsl */ `precision highp float;
in vec3 aPos; in vec4 aNor; uniform mat4 uCam; out vec3 vW, vN;
void main(){ vW = aPos; vN = aNor.xyz; gl_Position = uCam * vec4(aPos, 1.); }`;
export const LAND_FRAGMENT = /* glsl */ `${LIGHT}
in vec3 vW, vN; uniform sampler2D uGround, uLetters; uniform vec4 uGroundBox, uLettersBox; uniform vec3 uGrassA, uGrassB, uDry, uSoil; uniform float uFar, uFlower, uCare, uDirt;
out vec4 o;
void main(){
  vec3 N = normalize(vN), V = normalize(uEye - vW); vec2 p = vW.xz;
  vec2 u = (p - uGroundBox.xy) * uGroundBox.zw; vec3 g = u.x > 0. && u.y > 0. && u.x < 1. && u.y < 1. ? texture(uGround, u).rgb : vec3(0.);
  float a = noise(p * .021), b = noise(p * .085 + 4.), c = noise(p * .47 + 9.), d = noise(p * 2.3), e = noise(p * 7.1);
  float far = smoothstep(180., 420., length(vW - uEye));
  // Grass in drifts, dry where the soil is thin.
  vec3 col = mix(uGrassB, uGrassA, smoothstep(.25, .8, a * .55 + b * .45));
  col = mix(col, uDry, smoothstep(.5, .95, b * .5 + c * .32 + a * .25) * .7);
  float blade = noise(vec2(p.x * 9. + p.y * 1.3, p.y * 2.1 - p.x * .4)) * smoothstep(120., 30., length(vW - uEye));
  col *= .78 + .22 * c + .2 * d * (1. - far) + .12 * e * (1. - far) + .16 * (blade - .3);
  vec2 cell = floor(p * 3.4), in1 = fract(p * 3.4) - .5 - (vec2(hash(cell + 3.), hash(cell + 9.)) - .5) * .5;
  float bloom = step(.95, hash(cell)) * smoothstep(.24, .15, length(in1)) * smoothstep(.42, .6, noise(p * .16 + 3.)) * uFlower * (1. - far);
  col = mix(col, hash(floor(p * .2) + 7.) > .5 ? vec3(.62, .05, .03) : hash(cell + 5.) > .5 ? vec3(.8, .76, .66) : vec3(.78, .56, .08), bloom * .9);
  // Bare ground: tracks, yards, banks.
  float bare = smoothstep(.2, .62, g.r + (c - .5) * .34 + (d - .5) * .2);
  vec3 soil = uSoil * (.74 + .3 * c + .22 * d + .12 * e);
  col = mix(col, soil, bare);
  float puddle = uWet * bare * smoothstep(.6, .7, noise(p * .33 + 2.) * .7 + c * .3);
  // Steep and high: rock, then the mountains.
  float up = vW.y, steep = 1. - N.y, big = smoothstep(95., 150., up);
  bool high = up > 44. || uFar > .5;
  float rr = high ? ridge(p * .011) * .7 + ridge(p * .031 + 2.) * .3 : .5;
  vec3 M = N;
  if (high) { M = bump(N, vW, rr * 11. * smoothstep(66., 150., up) * smoothstep(6., 1.6, length(fwidth(vW)))); steep = 1. - mix(N, M, .5).y; }
  vec3 rock = mix(vec3(.21, .2, .215), vec3(.34, .31, .3), rr) * (.8 + .4 * c);
  float forest = !high ? 0. : smoothstep(.46, .6, fbm(p * .018 + 3.) + .1 * (d - .5)) * smoothstep(48., 80., up) * (1. - smoothstep(120., 185., up)) * smoothstep(.62, .3, steep);
  col = mix(col, vec3(.045, .075, .05) * (.7 + .8 * noise(p * .35)), forest * .85);
  col = mix(col, rock, smoothstep(.2, .46, steep + big * .16) * smoothstep(46., 100., up));
  float cap = smoothstep(150. - uSnow * 120., 215. - uSnow * 110., up + (rr - .5) * 70.) * smoothstep(.72, .36, steep);
  float white = max(cap, snowOn(M, vW) * (1. - bare * .38));
  // The name of the village, laid out on the hill in whitewashed stones.
  vec2 q = (p - uLettersBox.xy) * uLettersBox.zw;
  if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) {
    float t = texture(uLetters, vec2(q.x, q.y)).r, s = hash(floor(p * 1.5)), k = smoothstep(.35, .6, t);
    // The slope looks north: the first snow stays there, and the name is swept free of it.
    white = max(white, smoothstep(.06, .25, uSnow) * smoothstep(0., .08, min(min(q.x, 1. - q.x), min(q.y, 1. - q.y) * .4)) * .96);
    vec3 stone = mix(vec3(.8, .79, .75) * mix(1., .75, uDirt), vec3(.15, .14, .15), smoothstep(.08, .3, uSnow));
    col = mix(col, stone * (.78 + .34 * s), k * smoothstep(.02, .2, s + uCare)); white *= 1. - k * .94;
    M = normalize(M + (vec3(s, 0., hash(floor(p * 1.5) + 3.)) - vec3(.5, 0., .5)) * .5 * k);
  }
  col = mix(col, SNOW, white);
  float ao = 1. - g.g * .72;
  col *= 1. - uWet * .26 * (1. - white);
  vec3 L = lightOn(M, vW, ao, 0.);
  vec3 r = col * mix(L * ao, L, .4);
  r += min(mix(col, vec3(dot(col, vec3(.34))), .55), .22) * vec3(1., .47, .14) * g.b * g.b * uNight * 6.4 + vec3(1., .4, .1) * g.b * uNight * .035;
  if (puddle > 0.) r = mix(r, skyAt(reflect(-V, vec3(0., 1., 0.))) * .7, puddle * (.25 + .6 * pow(clamp(1. - V.y, 0., 1.), 3.)));
  o = vec4(air(r, vW), length(vW - uEye));
}`;

/* ---- water ---- */
export const WATER_VERTEX = /* glsl */ `precision highp float;
in vec3 aPos; in vec2 aUv; uniform mat4 uCam; uniform float uRise; out vec3 vW; out vec2 vUv;
void main(){ vW = aPos + vec3(0., uRise, 0.); vUv = aUv; gl_Position = uCam * vec4(vW, 1.); }`;
export const WATER_FRAGMENT = /* glsl */ `${LIGHT}
in vec3 vW; in vec2 vUv; uniform float uDirt, uFull, uIce; out vec4 o;
void main(){
  float t = uTime; vec2 q = vec2(vUv.x * 2.2, vUv.y * .34);
  float n1 = noise(q * vec2(1.6, 2.4) + vec2(0., t * 1.5)), n2 = noise(q * vec2(3.9, 5.6) + vec2(3., t * 2.4)), n3 = noise(q * vec2(9., 11.) + vec2(1., t * 3.6));
  float calm = smoothstep(260., 60., length(uEye - vW));
  vec3 N = normalize(vec3((n1 - .5) * .13 + ((n2 - .5) * .1 + (n3 - .5) * .06) * calm, 1., (n2 - .5) * .12 * calm + (n3 - .5) * .07 * calm)), V = normalize(uEye - vW);
  float side = abs(vUv.x), deep = 1. - side * side;
  vec3 body = mix(vec3(.09, .12, .09), vec3(.02, .085, .1), deep); body = mix(body, vec3(.11, .085, .04), uDirt);
  float f = .05 + .8 * edge(N, V, 4.);
  vec3 c = body * lightOn(vec3(0., 1., 0.), vW, 1., 0.) * 1.6; vec3 R = reflect(-V, N); R.y = abs(R.y);
  c = mix(c, skyAt(R), clamp(f, 0., 1.) * mix(1., .55, uDirt));
  c += uSun * sunlit(vW, vec3(0., 1., 0.)) * pow(max(dot(R, uSunDir), 0.), 60.) * .9;
  float foam = smoothstep(.74, .95, n2 * .62 + n3 * .38 + side * side * .3) * (.12 + .88 * smoothstep(.7, 1., side)) * uFull;
  c = mix(c, vec3(.62, .68, .7) * lightOn(vec3(0., 1., 0.), vW, 1., 0.), foam * .5 * (1. - uDirt * .5));
  float ice = uIce * smoothstep(.25, .8, side + (n1 - .5) * .1 + .15);
  c = mix(c, SNOW * lightOn(vec3(0., 1., 0.), vW, 1., 0.), ice);
  o = vec4(air(c, vW), length(vW - uEye));
}`;

/* ---- leaves ---- */
const LEAF_IN = /* glsl */ `
in vec3 aPos; in vec4 aNor; in vec4 aBlob; in vec4 iAt; in vec4 iLook;
uniform mat4 uCam; uniform float uTime, uWind, uFull; uniform vec4 uKinds[5];
vec3 placed(out float leaf, out vec3 local){
  int k = int(iLook.y + .5); leaf = aBlob.w; vec4 kind = uKinds[k]; float full = leaf > .5 ? kind.w * iLook.w : 1.;
  local = aBlob.xyz + (aPos - aBlob.xyz) * full;
  float a = iLook.x, c = cos(a), s = sin(a); vec3 p = local * vec3(iAt.w, iAt.w * iLook.z, iAt.w);
  p = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
  float h = p.y; p.xz += vec2(sin(uTime * 1.3 + iAt.x * .21 + iAt.z * .13), cos(uTime * 1.1 + iAt.z * .2)) * h * h * .0011 * uWind;
  return p + iAt.xyz;
}`;
export const LEAF_VERTEX = /* glsl */ `precision highp float; precision highp int;
${LEAF_IN}
out vec3 vW, vN, vL; flat out vec4 vKind; out float vLeaf; flat out float vSeed; out float vIn;
void main(){ vec3 l; vW = placed(vLeaf, l); vL = l; float a = iLook.x, c = cos(a), s = sin(a); vec3 n = aNor.xyz; vN = vec3(n.x * c + n.z * s, n.y, -n.x * s + n.z * c);
  vKind = uKinds[int(iLook.y + .5)]; vSeed = fract(iAt.x * .137 + iAt.z * .071); vIn = clamp(length(l.xz) * 1.6 + l.y * .5, 0., 1.); gl_Position = uCam * vec4(vW, 1.); }`;
export const LEAF_SHADOW_VERTEX = /* glsl */ `precision highp float; precision highp int;
${LEAF_IN}
void main(){ float leaf; vec3 l; gl_Position = uCam * vec4(placed(leaf, l), 1.); }`;
export const LEAF_FRAGMENT = /* glsl */ `${LIGHT}
in vec3 vW, vN, vL; flat in vec4 vKind; in float vLeaf; flat in float vSeed; in float vIn; uniform float uBloom, uTurn; out vec4 o;
float leafy(vec3 p, vec3 n){ vec3 k = abs(n); k /= k.x + k.y + k.z; return noise(p.zy) * k.x + noise(p.xz + 17.) * k.y + noise(p.xy + 31.) * k.z; }
/** Leaves as small overlapping scales: how far to the nearest one, seen from the flattest side. */
float scales(vec3 p, vec3 n){ vec3 k = abs(n); vec2 q = k.y > k.x && k.y > k.z ? p.xz : k.x > k.z ? p.zy : p.xy; vec2 i = floor(q), f = fract(q); float d = 1.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = vec2(hash(i + g), hash(i + g + 19.7)); vec2 r = g + o - f; d = min(d, dot(r, r)); } return 1. - sqrt(d); }
void main(){
  vec3 N = normalize(vN), V = normalize(uEye - vW), base; float ao = 1.;
  if (vLeaf < .5) { base = vec3(.12, .085, .055) * (.8 + .5 * noise(vL.xy * vec2(9., 3.))); base = mix(base, SNOW, uSnow * .55 * smoothstep(.0, .6, N.y)); }
  else {
    float close = smoothstep(.42, .1, length(fwidth(vW))), n1 = leafy(vW * 1.5, N), n2 = close > .02 ? scales(vW * 4.3, N) : .5, n = mix(.5, n1 * .5 + n2 * .5, .35 + .65 * close), rim = abs(dot(N, V));
    if (rim < .14 + .5 * (.75 - n2) * close) discard;
    base = real(vKind.rgb) * (.44 + .78 * smoothstep(.2, .8, n)) * mix(vec3(1.08, .96, .72), vec3(.7, .84, .8), fract(vSeed * 5.3)) * (.82 + .3 * vSeed);
    base = mix(vec3(dot(base, vec3(.3, .55, .15))), base, .82);
    float turn = uTurn * smoothstep(.1, .9, vSeed + n * .3);
    base = mix(base, mix(vec3(.62, .2, .03), vec3(.72, .42, .06), fract(vSeed * 7.)), turn * step(vLeaf, 1.5));
    float flower = uBloom * step(1.5, vLeaf) * step(vLeaf, 2.5);
    base = mix(base, mix(vec3(.9, .62, .66), vec3(.92, .86, .84), step(.5, fract(vSeed * 13.))) * (.75 + .4 * n), flower);
    N = bump(N, vW, (n1 * .32 + n2 * .07) * close); ao = mix(.42, 1., vIn);
    base = mix(base, SNOW, uSnow * smoothstep(.1, .65, N.y + (n - .5) * .5));
  }
  vec3 c = base * lightOn(N, vW, ao, .25);
  // Leaves let light through: even in the shade of a neighbour a tree is green, not black.
  if (vLeaf > .5) c += base * uSkyLight * (.3 + .25 * vIn) + base * uSun * pow(max(dot(-V, uSunDir), 0.), 3.) * .7 * sunlit(vW, N);
  o = vec4(air(c, vW), length(vW - uEye));
}`;

/* ---- people ---- */
export const FOLK_VERTEX = /* glsl */ `precision highp float;
in vec3 aPos; in vec4 aNor; in vec4 aCol; in vec4 iAt; in vec4 iLook; uniform mat4 uCam; uniform float uTime; out vec3 vW, vN, vC;
vec3 dye(float c){ return vec3(floor(c / 65536.), mod(floor(c / 256.), 256.), mod(c, 256.)) / 255.; }
void main(){
  vec3 p = aPos * iLook.w; float part = floor(aCol.a * 7.99), go = iLook.z, w = sin(uTime * 8. * go + iAt.x * 3.);
  if (part == 1. || part == 2.) { float s = part == 1. ? 1. : -1.; p.z += (aPos.y < .85 ? (.85 - aPos.y) : 0.) * w * s * .62 * step(.01, go) * iLook.w; }
  p.y += abs(w) * .04 * step(.01, go);
  float c = cos(iAt.w), s = sin(iAt.w); vec3 n = aNor.xyz;
  vW = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c) + iAt.xyz; vN = vec3(n.x * c + n.z * s, n.y, -n.x * s + n.z * c);
  vC = part == 3. ? dye(iLook.x) : part == 4. ? dye(iLook.y) : part == 5. ? mix(dye(iLook.x), vec3(.93, .88, .78), .62) : aCol.rgb;
  gl_Position = uCam * vec4(vW, 1.);
}`;
export const FOLK_FRAGMENT = /* glsl */ `${LIGHT}
in vec3 vW, vN, vC; out vec4 o; void main(){ vec3 N = normalize(vN); o = vec4(air(real(vC) * lightOn(N, vW, .8 + .2 * N.y, .1), vW), length(vW - uEye)); }`;

/* ---- smoke, dust, birds ---- */
export const PUFF_VERTEX = /* glsl */ `precision highp float;
in vec4 iAt; in vec4 iLook; uniform mat4 uCam; uniform vec3 uRight, uUp; out vec2 vUv; out vec3 vW; flat out vec4 vLook;
void main(){ vec2 q = vec2(gl_VertexID == 1 || gl_VertexID == 2 || gl_VertexID == 4 ? 1. : -1., gl_VertexID > 1 && gl_VertexID != 3 ? 1. : -1.); vUv = q; vLook = iLook;
  vW = iAt.xyz + (uRight * q.x + uUp * q.y) * iAt.w; gl_Position = uCam * vec4(vW, 1.); }`;
export const PUFF_FRAGMENT = /* glsl */ `${LIGHT}
in vec2 vUv; in vec3 vW; flat in vec4 vLook; out vec4 o;
vec3 dye(float c){ return vec3(floor(c / 65536.), mod(floor(c / 256.), 256.), mod(c, 256.)) / 255.; }
void main(){
  if (vLook.y < -1.5) { // a scrap of coloured paper, turning as it falls
    float w = cos(vLook.w * 37.), s = sin(vLook.w * 21.); vec2 q = vec2(vUv.x * s - vUv.y * w, vUv.x * w + vUv.y * s); if (abs(q.x) > .9 || abs(q.y) > .2 + .5 * abs(w)) discard;
    vec3 p = real(dye(vLook.x)) * (uSun * .42 + uSkyLight * .8); o = vec4(air(p, vW) * vLook.z, vLook.z); return; }
  float r = length(vUv); if (r > 1.) discard; float n = noise(vUv * 1.7 + vLook.w * 9.) * .6 + noise(vUv * 4. + vLook.w * 5.) * .4, a = smoothstep(1., .15, r + (n - .5) * .7) * vLook.z;
  vec3 N = normalize(vec3(vUv.x, .6 + vUv.y * .5, .5)); vec3 c = (vLook.y < -.5 ? real(dye(vLook.x)) : vec3(vLook.x)) * (uSun * .3 * (.6 + .4 * dot(N, uSunDir)) + uSkyLight * .9) + uGlow * max(vLook.y, 0.);
  o = vec4(air(c, vW) * a, a); }`;

/* ---- the sky ---- */
export const SCREEN_VERTEX = /* glsl */ `precision highp float; out vec2 vUv; void main(){ vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); vUv = p * .5 + .5; gl_Position = vec4(p, 1., 1.); }`;
export const SKY_FRAGMENT = /* glsl */ `${LIGHT}
in vec2 vUv; uniform vec4 uRays[3]; uniform float uStars, uOvercast; uniform vec3 uMoon, uCloudLit, uCloudDark; out vec4 o;
void main(){
  vec2 q = vUv * 2. - 1.; vec3 d = normalize(uRays[0].xyz + uRays[1].xyz * q.x + uRays[2].xyz * q.y);
  vec3 c = skyAt(d); float s = max(dot(d, uSunDir), 0.);
  c += uGlow * smoothstep(.99955, .9998, s) * 14. * (1. - uOvercast) * (1. - uNight * .0);
  if (d.y > 0.) {
    vec2 p = d.xz / (d.y + .16); float w = uTime * .006;
    float n = fbm(p * .85 + vec2(w, 0.)) * .62 + fbm(p * 2.4 + vec2(w * 1.6, 3.)) * .38, lit = fbm(p * .85 + vec2(w, 0.) + uSunDir.xz * .16) * .62 + .19;
    float k = smoothstep(.5 - uOvercast * .36, .74 - uOvercast * .3, n) * smoothstep(.0, .1, d.y) * (1. - .5 * smoothstep(.5, 1., d.y));
    vec3 cloud = mix(uCloudDark, uCloudLit, clamp((n - lit) * 3.2 + .55, 0., 1.)) + uGlow * pow(s, 9.) * .5;
    c = mix(c, cloud, k * .9);
    vec2 g = d.xz / (1. + d.y) * 190.; vec2 i = floor(g); float h = hash(i); vec2 f = fract(g) - .5 - (vec2(hash(i + 3.), hash(i + 7.)) - .5) * .6;
    c += vec3(.85, .92, 1.) * uStars * step(.965, h) * smoothstep(.13, .0, length(f)) * (.5 + .5 * sin(uTime * (1. + h * 3.) + h * 60.)) * (1. - k) * smoothstep(.02, .2, d.y) * 1.5;
    float m = dot(d, uMoon); if (uStars > .01) { vec3 side = normalize(uMoon + vec3(.012, .004, 0.)); c += vec3(1., .97, .88) * uStars * (smoothstep(.99982, .99988, m) * (1. - smoothstep(.99984, .9999, dot(d, side))) * 3. + pow(max(m, 0.), 900.) * .35) * (1. - k); }
  }
  o = vec4(c, 2000.);
}`;

/* ---- rain and snow, close to the lens ---- */
export const FALL_VERTEX = /* glsl */ `precision highp float;
uniform mat4 uCam; uniform vec3 uEye, uAhead; uniform float uTime, uSnowing; out float vA; out vec2 vUv;
float h(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
void main(){
  float i = float(gl_InstanceID), a = h(i), b = h(i + 77.), c = h(i + 191.); vec2 q = vec2(gl_VertexID == 1 || gl_VertexID == 2 || gl_VertexID == 4 ? 1. : -1., gl_VertexID > 1 && gl_VertexID != 3 ? 1. : -1.); vUv = q;
  vec3 mid = uEye + uAhead * mix(26., 120., c); float span = mix(34., 120., c), t = uSnowing > .5 ? uTime * (.05 + .04 * b) : uTime * (.9 + .3 * b);
  vec3 p = mid + vec3((a - .5) * span * 2., (fract(b - t) - .5) * span, (h(i + 311.) - .5) * 30.);
  if (uSnowing > .5) p.xz += vec2(sin(uTime * .8 + i), cos(uTime * .6 + i * 1.7)) * 1.2;
  vec3 r = normalize(cross(uAhead, vec3(0., 1., 0.))), u = uSnowing > .5 ? cross(r, uAhead) : normalize(vec3(-.12, 1., 0.));
  float s = uSnowing > .5 ? .09 + .1 * a : .02; p += r * q.x * s + u * q.y * (uSnowing > .5 ? s : 1.5); vA = .35 + .5 * a; gl_Position = uCam * vec4(p, 1.);
}`;
export const FALL_FRAGMENT = /* glsl */ `precision highp float; in float vA; in vec2 vUv; uniform vec3 uSkyLight, uSun; uniform float uSnowing, uMuch; out vec4 o;
void main(){ float a = uSnowing > .5 ? smoothstep(1., .2, length(vUv)) * .85 : (1. - abs(vUv.x)) * smoothstep(1., .3, abs(vUv.y)) * .32; a *= vA * uMuch; o = vec4((uSkyLight * .8 + uSun * .35 + .03) * a, a); }`;

/* ---- the lens ---- */
const LENS = /* glsl */ `precision highp float; precision highp sampler2D; in vec2 vUv; uniform sampler2D uFrom; uniform vec2 uStep; out vec4 o;
`;
export const DOWN_FRAGMENT = /* glsl */ `${LENS} uniform float uKnee;
vec3 tap(vec2 d){ vec3 c = min(texture(uFrom, vUv + d * uStep).rgb, vec3(24.)); return c; }
void main(){
  vec3 a = tap(vec2(-1.)), b = tap(vec2(1., -1.)), c = tap(vec2(-1., 1.)), d = tap(vec2(1.)), e = tap(vec2(0.)), f = tap(vec2(-2., 0.)), g = tap(vec2(2., 0.)), h = tap(vec2(0., -2.)), i = tap(vec2(0., 2.));
  vec3 s = (a + b + c + d) * .125 + e * .25 + (f + g + h + i) * .0625;
  if (uKnee > 0.) { float l = max(s.r, max(s.g, s.b)); s *= smoothstep(uKnee * .7, uKnee * 1.7, l); s /= 1. + l * .06; }
  o = vec4(s, 1.);
}`;
export const UP_FRAGMENT = /* glsl */ `${LENS} uniform float uGain;
void main(){ vec3 s = vec3(0.); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) s += texture(uFrom, vUv + vec2(x, y) * uStep).rgb * (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.); o = vec4(s / 16. * uGain, 1.); }`;
/** A soft copy for what lies outside the sharp part of the picture. */
export const SOFT_FRAGMENT = /* glsl */ `${LENS}
void main(){ vec3 s = vec3(0.); float w = 0.; for (int i = 0; i < 22; i++) { float r = sqrt((float(i) + .5) / 22.), a = float(i) * 2.39996; vec2 q = vec2(cos(a), sin(a)) * r; vec3 c = min(texture(uFrom, vUv + q * uStep).rgb, vec3(10.)); float k = 1. + dot(c, vec3(.3)); s += c * k; w += k; } o = vec4(s / w, 1.); }`;
export const FINAL_FRAGMENT = /* glsl */ `precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 o;
uniform sampler2D uFrom, uBloomMap, uSoftMap; uniform float uExposure, uBloomGain, uSoftOn, uVignette, uSaturation, uGrain, uTime, uFade, uShape; uniform vec2 uFocus, uSunAt; uniform vec3 uLift, uGain; uniform float uRaysGain;
vec3 film(vec3 x){
  const mat3 a = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777), b = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602);
  vec3 v = a * x; v = (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .432951) + .238081); return clamp(b * v, 0., 1.);
}
float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main(){
  vec4 s = texture(uFrom, vUv); vec3 c = min(s.rgb, vec3(40.));
  float away = max(abs(vUv.y - uFocus.x) - uFocus.y, 0.) / max(.02, 1. - uFocus.y);
  if (uSoftOn > .5) c = mix(c, texture(uSoftMap, vUv).rgb, smoothstep(.02, .42, away) * .92);
  vec3 bloom = texture(uBloomMap, vUv).rgb;
  c += bloom * uBloomGain;
  if (uRaysGain > .001) { vec2 d = (uSunAt - vUv) / 14.; vec3 r = vec3(0.); vec2 p = vUv; float k = 1.; for (int i = 0; i < 14; i++) { p += d; r += texture(uBloomMap, p).rgb * k; k *= .9; } c += r * uRaysGain / 14.; }
  c *= uExposure;
  c = film(c);
  c = c * uGain + uLift * (1. - c) * (1. - c);
  float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, uSaturation);
  vec2 q = (vUv - .5) * vec2(min(1.25, uShape), 1.); c *= 1. - uVignette * smoothstep(.32, .98, length(q));
  c = pow(max(c, 0.), vec3(1. / 2.2));
  c += (h(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * uGrain;
  o = vec4(mix(c, vec3(.035, .045, .085), uFade), 1.);
}`;

/* ---- what grows in the fields ---- */
const CROP_IN = /* glsl */ `
in vec3 aPos; in vec4 aFx; uniform mat4 uCam; uniform float uTime, uWind, uTilled; uniform vec4 uCrop[4];
vec3 grown(out float top, out vec4 kind){ kind = uCrop[int(aFx.x + .5)]; top = aFx.y; float r = aFx.z / 255.; vec3 p = aPos;
  float w1 = sin(aPos.x * .19 + aPos.z * .07) * cos(aPos.z * .23 - aPos.x * .05), h = kind.w * (.94 + .14 * w1) * (aFx.x > 2.5 ? .5 + r : smoothstep(0., .2, uTilled * 1.15 - fract(floor(aPos.z * .11) * .37 + floor(aPos.x * .09) * .61))); p.y += top * h; p.xz += top * h * uWind * .22 * vec2(sin(uTime * 1.6 + p.x * .14 + p.z * .22), cos(uTime * 1.2 + p.z * .17)); return p; }`;
export const CROP_VERTEX = /* glsl */ `precision highp float; precision highp int;
${CROP_IN}
out vec3 vW, vN; out float vTop; flat out vec4 vKind; flat out float vSeed;
void main(){ vW = grown(vTop, vKind); vSeed = aFx.z / 255.; float side = aFx.w - 1.; vN = normalize(vec3(0., .75, side * .6 + .2)); gl_Position = uCam * vec4(vW, 1.); }`;
export const CROP_FRAGMENT = /* glsl */ `${LIGHT}
in vec3 vW, vN; in float vTop; flat in vec4 vKind; flat in float vSeed; out vec4 o;
void main(){ if (vKind.w < .02) discard; float n = noise(vW.xz * 2.6) * .6 + noise(vW.xz * 8.) * .4; vec3 c = real(vKind.rgb) * (.38 + .5 * vTop + .4 * n) * (.86 + .28 * vSeed); c = mix(c, SNOW, uSnow * smoothstep(.3, .9, vTop) * .8);
  vec3 N = normalize(vN); o = vec4(air(c * lightOn(N, vW, .45 + .55 * vTop, .35), vW), length(vW - uEye)); }`;
