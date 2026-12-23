/**
 * The camera of the room: what turns a lit model into a picture. The scene is
 * drawn in linear light, then bloom, a shallow focus, a film curve, a colour
 * grade, a vignette and fine grain are laid over it in one last pass.
 */
const FULL = "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
const DOWN = `varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float first;
vec3 s(vec2 o) { vec3 c = texture2D(t, vUv + o * px).rgb; if (first < 0.5) return c; return any(isnan(c)) ? vec3(0.0) : clamp(c, 0.0, 9.0); } // one bad pixel must never spread through the glow
void main() { vec3 a = s(vec2(0.0)) * 4.0 + s(vec2(-1.0, -1.0)) + s(vec2(1.0, -1.0)) + s(vec2(-1.0, 1.0)) + s(vec2(1.0, 1.0)); gl_FragColor = vec4(a / 8.0, 1.0); }`;
const UP = `varying vec2 vUv; uniform sampler2D t, low; uniform vec2 px; uniform float mixIn;
void main() { vec3 c = vec3(0.0); 
  c += texture2D(low, vUv + vec2(-2.0, 0.0) * px).rgb + texture2D(low, vUv + vec2(2.0, 0.0) * px).rgb + texture2D(low, vUv + vec2(0.0, -2.0) * px).rgb + texture2D(low, vUv + vec2(0.0, 2.0) * px).rgb;
  c += 2.0 * (texture2D(low, vUv + vec2(-1.0, 1.0) * px).rgb + texture2D(low, vUv + vec2(1.0, 1.0) * px).rgb + texture2D(low, vUv + vec2(-1.0, -1.0) * px).rgb + texture2D(low, vUv + vec2(1.0, -1.0) * px).rgb);
  gl_FragColor = vec4(mix(texture2D(t, vUv).rgb, c / 12.0, mixIn), 1.0); }`;
const LAST = `varying vec2 vUv; uniform sampler2D t, b1, b2, b3; uniform vec2 size; uniform float time, pos, bloom, vig, grain, night; uniform vec3 shade, glow; uniform vec4 focus;
// ACES as fitted by Stephen Hill
vec3 film(vec3 c) { c = vec3(dot(vec3(0.59719, 0.35458, 0.04823), c), dot(vec3(0.07600, 0.90834, 0.01566), c), dot(vec3(0.02840, 0.13383, 0.83777), c));
  vec3 a = c * (c + 0.0245786) - 0.000090537, b = c * (0.983729 * c + 0.4329510) + 0.238081; c = a / b;
  return clamp(vec3(dot(vec3(1.60475, -0.53108, -0.07367), c), dot(vec3(-0.10208, 1.10813, -0.00605), c), dot(vec3(-0.00327, -0.07276, 1.07602), c)), 0.0, 1.0); }
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  vec3 c = texture2D(t, vUv).rgb; if (any(isnan(c))) c = vec3(0.0); vec2 d = (vUv - focus.xy) * vec2(focus.z, focus.w);
  float away = smoothstep(0.55, 1.25, length(d));
  c = mix(c, texture2D(b1, vUv).rgb, smoothstep(0.0, 0.6, away)); c = mix(c, texture2D(b2, vUv).rgb, smoothstep(0.45, 1.0, away) * 0.85);
  vec3 g = texture2D(b3, vUv).rgb; c += bloom * max(vec3(0.0), g - 0.16) * glow;
  c *= pos; vec2 q = vUv - 0.5; float v = 1.0 - vig * smoothstep(0.18, 0.95, length(q * vec2(1.05, 1.0)) * 1.25); c *= v;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, 1.06);
  c = film(c);
  float k = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c += shade * (1.0 - smoothstep(0.0, 0.42, k)) * (1.0 - k); c = mix(c, c * glow, smoothstep(0.35, 0.95, k) * 0.35);
  c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)); c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);
  c += (hash(gl_FragCoord.xy + fract(time) * 61.0) - 0.5) * grain;
  gl_FragColor = vec4(c, 1.0);
}`;

export function createSinema(T, renderer, { samples = 4 } = {}) {
  const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); geo.setAttribute("uv", new T.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  const mesh = new T.Mesh(geo), scene = new T.Scene(), cam = new T.PerspectiveCamera(); mesh.frustumCulled = false; scene.add(mesh);
  const mat = (fragmentShader, uniforms) => new T.ShaderMaterial({ vertexShader: FULL, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
  const target = (w, h, extra = {}) => { const r = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, ...extra }); return r; };
  const down = mat(DOWN, { t: { value: null }, px: { value: [0, 0] }, first: { value: 0 } }), up = mat(UP, { t: { value: null }, low: { value: null }, px: { value: [0, 0] }, mixIn: { value: 0.6 } });
  const last = mat(LAST, { t: { value: null }, b1: { value: null }, b2: { value: null }, b3: { value: null }, size: { value: [1, 1] }, time: { value: 0 }, pos: { value: 1 }, bloom: { value: 0.5 }, vig: { value: 0.5 }, grain: { value: 0.03 }, night: { value: 0 }, shade: { value: [0.0, 0.014, 0.024] }, glow: { value: [1.06, 1.0, 0.9] }, focus: { value: [0.5, 0.5, 1, 1] } });
  let main = null, chain = [], back = [], W = 0, H = 0, light = false;
  const free = () => { main?.dispose(); [...chain, ...back].forEach((r) => r.dispose()); chain = []; back = []; };
  const pass = (m, to) => { mesh.material = m; renderer.setRenderTarget(to); renderer.render(scene, cam); };
  return {
    U: last.uniforms,
    size(w, h) { if (w === W && h === H) return; free(); W = w; H = h; main = target(w, h, { depthBuffer: true, samples: light ? 0 : samples }); const n = light ? 4 : 6; let a = light ? w >> 1 : w, b = light ? h >> 1 : h; for (let i = 0; i < n; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); chain.push(target(a, b)); if (i < n - 1) back.push(target(a, b)); } },
    /** For weak devices: no smoothing samples, no soft focus, a shorter glow. */
    hafif(on) { light = on; W = H = 0; },
    /** `out` is where the finished picture goes; nothing means the page. */
    draw(world, camera, out = null) {
      renderer.setRenderTarget(main); renderer.render(world, camera);
      let from = main.texture, fw = W, fh = H;
      chain.forEach((r, i) => { down.uniforms.t.value = from; down.uniforms.px.value = [1 / fw, 1 / fh]; down.uniforms.first.value = i ? 0 : 1; pass(down, r); from = r.texture; fw = r.width; fh = r.height; });
      let low = chain[chain.length - 1];
      for (let i = chain.length - 2; i >= 0; i--) { up.uniforms.t.value = chain[i].texture; up.uniforms.low.value = low.texture; up.uniforms.px.value = [1 / low.width, 1 / low.height]; up.uniforms.mixIn.value = i > 1 ? 0.62 : 0.5; pass(up, back[i]); low = back[i]; }
      const u = last.uniforms; u.t.value = main.texture; u.b1.value = back[0].texture; u.b2.value = back[1].texture; u.b3.value = back[light ? 1 : 2].texture; u.size.value = [W, H]; if (light) u.focus.value = [0.5, 0.5, 0.2, 0.2];
      pass(last, out);
    },
    dispose() { free(); geo.dispose(); down.dispose(); up.dispose(); last.dispose(); },
  };
}
