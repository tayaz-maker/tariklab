// The thin layer between the village and the graphics card (WebGL2): programs, meshes,
// pictures and targets to draw into. No library; everything the village needs is here.
import { inPortions } from "../../shared/kart-nefesi.mjs";

/**
 * Keeps count of what a card was asked for, so that it can all be given back at once: the names
 * of the create calls in front, the things themselves behind.
 */
function keeper(gl) {
  const held = new Map();
  for (const kind of ["Buffer", "Texture", "Framebuffer", "Renderbuffer", "Program", "Shader", "VertexArray"]) {
    const [make, drop, all] = [gl[`create${kind}`].bind(gl), gl[`delete${kind}`].bind(gl), new Set()];
    held.set(kind, { drop, all });
    gl[`create${kind}`] = (...a) => {
      const it = make(...a);
      all.add(it);
      return it;
    };
    gl[`delete${kind}`] = (it) => {
      all.delete(it);
      drop(it);
    };
  }
  return () => {
    for (const { drop, all } of held.values()) {
      for (const it of all) drop(it);
      all.clear();
    }
  };
}
const keepers = new WeakMap();
/** Gives everything back to the card and closes it. */
export function closeCard(gl) {
  keepers.get(gl)?.();
  gl.getExtension("WEBGL_lose_context")?.loseContext();
}
/** Opens the card, or returns null where there is none worth the name. */
export function openCard(canvas, { force = false } = {}) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
    failIfMajorPerformanceCaveat: !force,
  });
  if (!gl) return null;
  if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return null;
  keepers.set(gl, keeper(gl));
  return gl;
}

function shader(gl, type, text, name) {
  const s = gl.createShader(type);
  gl.shaderSource(s, `#version 300 es\n${text}`);
  gl.compileShader(s);
  return { s, type, text, name };
}
/** Compiles without waiting; `ready` checks (and reports) when the program is first used. */
export function program(gl, name, vertex, fragment, attributes = []) {
  const parts = [shader(gl, gl.VERTEX_SHADER, vertex, name), shader(gl, gl.FRAGMENT_SHADER, fragment, name)],
    p = gl.createProgram();
  for (const { s } of parts) gl.attachShader(p, s);
  attributes.forEach((id, i) => gl.bindAttribLocation(p, i, id));
  gl.linkProgram(p);
  let uniforms = null;
  return {
    name,
    p,
    /** True once the driver has finished with it; where nobody can say, it is asked on first use. */
    done(together) {
      return !together || Boolean(gl.getProgramParameter(p, together.COMPLETION_STATUS_KHR));
    },
    get uniforms() {
      if (uniforms) return uniforms;
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        const why = parts.map(({ s }) => gl.getShaderInfoLog(s)).join("\n") + gl.getProgramInfoLog(p);
        throw new Error(`${name}: ${why}`);
      }
      uniforms = [];
      let unit = 0;
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const { name: full, type, size } = gl.getActiveUniform(p, i),
          at = gl.getUniformLocation(p, full),
          id = full.replace(/\[0\]$/, ""),
          picture = type === gl.SAMPLER_2D || type === gl.SAMPLER_2D_SHADOW;
        uniforms.push({ id, at, type, size, unit: picture ? unit++ : -1 });
      }
      return uniforms;
    },
  };
}
/** Makes a program current and hands it its values. */
export function use(gl, prog, ...sets) {
  gl.useProgram(prog.p);
  for (const { id, at, type, unit } of prog.uniforms) {
    let v;
    for (const set of sets) if (id in set) v = set[id];
    if (v === undefined) continue;
    if (unit >= 0) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, v);
      gl.uniform1i(at, unit);
    } else if (type === gl.FLOAT && typeof v === "number") gl.uniform1f(at, v);
    else if (type === gl.FLOAT) gl.uniform1fv(at, v);
    else if (type === gl.FLOAT_VEC2) gl.uniform2fv(at, v);
    else if (type === gl.FLOAT_VEC3) gl.uniform3fv(at, v);
    else if (type === gl.FLOAT_VEC4) gl.uniform4fv(at, v);
    else if (type === gl.FLOAT_MAT4) gl.uniformMatrix4fv(at, false, v);
    else if (type === gl.INT || type === gl.BOOL) gl.uniform1i(at, v);
  }
}

const DRAWS = ["drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced"];
/**
 * The first picture on a card, a few draws at a time with a pause for the page after them (see kart-nefesi.mjs).
 * `picture` draws all of it; what was drawn before, or has to wait, is left out.
 */
export function firstDraws(gl, picture) {
  const numbers = new Map(),
    numberOf = (it) => numbers.get(it) ?? (numbers.set(it, numbers.size), numbers.size - 1),
    now = {},
    watch = (call, at) => {
      gl[call] = (...a) => {
        now[call] = a[at];
        Object.getPrototypeOf(gl)[call].apply(gl, a);
      };
    };
  return inPortions(gl, (may) => {
    for (const [call, at] of [["useProgram", 0], ["bindVertexArray", 0], ["bindFramebuffer", 1]]) watch(call, at);
    for (const call of DRAWS)
      gl[call] = (...a) => {
        if (may([now.useProgram, now.bindVertexArray, now.bindFramebuffer].map(numberOf).join())) Object.getPrototypeOf(gl)[call].apply(gl, a);
      };
    try {
      picture();
    } finally {
      for (const call of ["useProgram", "bindVertexArray", "bindFramebuffer", ...DRAWS]) delete gl[call];
    }
  });
}

const KIND = (gl, data) =>
  data instanceof Float32Array ? gl.FLOAT : data instanceof Int8Array ? gl.BYTE : data instanceof Uint8Array ? gl.UNSIGNED_BYTE : data instanceof Uint16Array ? gl.UNSIGNED_SHORT : gl.SHORT;
/**
 * parts: { place, data, size, norm, each } per attribute; `each` 1 for one value per copy.
 * Returns what draw() needs. A part with a name can be written again later (see refill).
 */
export function mesh(gl, { parts, index = null, count = 0, copies = 0, often = false }) {
  const vao = gl.createVertexArray(),
    buffers = {};
  gl.bindVertexArray(vao);
  for (const { place, data, size, norm = false, each = 0, name, often = false } of parts) {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, often ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, size, KIND(gl, data), norm, 0, 0);
    if (each) gl.vertexAttribDivisor(place, each);
    if (name) buffers[name] = b;
  }
  let type = 0;
  if (index) {
    buffers.index = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.index);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, often ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    type = index instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
  }
  gl.bindVertexArray(null);
  return { vao, buffers, count: index ? index.length : count, type, copies, mode: gl.TRIANGLES };
}
/** Another list of triangles over the same points. */
export function relist(gl, m, index) {
  gl.bindVertexArray(m.vao);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.DYNAMIC_DRAW);
  gl.bindVertexArray(null);
  m.count = index.length;
}
export function refill(gl, m, name, data) {
  gl.bindBuffer(gl.ARRAY_BUFFER, m.buffers[name]);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
}
/** What one picture costs: how often the card is called and how many triangles it gets. */
export const cost = { calls: 0, triangles: 0 };
export function draw(gl, m) {
  cost.calls++;
  cost.triangles += (m.count / 3) * (m.copies || 1);
  gl.bindVertexArray(m.vao);
  if (m.copies && m.type) gl.drawElementsInstanced(m.mode, m.count, m.type, 0, m.copies);
  else if (m.copies) gl.drawArraysInstanced(m.mode, 0, m.count, m.copies);
  else if (m.type) gl.drawElements(m.mode, m.count, m.type, 0);
  else gl.drawArrays(m.mode, 0, m.count);
}

/** A picture from a canvas or from numbers. */
export function picture(gl, source, { smooth = true, mips = false, repeat = false, w = 0, h = 0 } = {}) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, smooth ? gl.LINEAR : gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : smooth ? gl.LINEAR : gl.NEAREST);
  repaint(gl, t, source, { mips, w, h });
  if (mips) {
    const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  }
  return t;
}
export function repaint(gl, t, source, { mips = false, w = 0, h = 0 } = {}) {
  gl.bindTexture(gl.TEXTURE_2D, t);
  if (source instanceof Float32Array) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, source);
  else if (source instanceof Uint8Array) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, source);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
  if (mips) gl.generateMipmap(gl.TEXTURE_2D);
}

/** Somewhere to draw: a light-accurate picture, with its own smooth edges if asked. */
export function target(gl, w, h, { deep = false, samples = 0 } = {}) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const out = gl.createFramebuffer(),
    keep = [];
  gl.bindFramebuffer(gl.FRAMEBUFFER, out);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  let into = out;
  const most = samples ? Math.min(samples, ...[gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)?.[0] || 0]) : 0;
  const buffer = (format, where) => {
    const r = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, r);
    if (most > 1) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, most, format, w, h);
    else gl.renderbufferStorage(gl.RENDERBUFFER, format, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, where, gl.RENDERBUFFER, r);
    keep.push(r);
  };
  if (most > 1) {
    into = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, into);
    buffer(gl.RGBA16F, gl.COLOR_ATTACHMENT0);
  }
  if (deep) buffer(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT);
  const whole = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  return {
    tex,
    w,
    h,
    whole,
    bind() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, into);
      gl.viewport(0, 0, w, h);
    },
    /** Lays the smooth edges down into the picture that can be read. */
    settle() {
      if (into === out) return;
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, into);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, out);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      if (deep) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, into);
        gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
      }
    },
    free() {
      gl.deleteTexture(tex);
      gl.deleteFramebuffer(out);
      if (into !== out) gl.deleteFramebuffer(into);
      for (const r of keep) gl.deleteRenderbuffer(r);
    },
  };
}
/** A small finished picture that can be read back point by point. */
export function plate(gl, w, h) {
  const tex = gl.createTexture(),
    f = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  return {
    bind() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.viewport(0, 0, w, h);
    },
    /** The points, top row first. */
    read() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      const up = new Uint8Array(w * h * 4),
        out = new Uint8ClampedArray(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, up);
      for (let y = 0; y < h; y++) out.set(up.subarray(y * w * 4, (y + 1) * w * 4), (h - 1 - y) * w * 4);
      return out;
    },
    free() {
      gl.deleteTexture(tex);
      gl.deleteFramebuffer(f);
    },
  };
}
/** The view from the sun: distances only, read back as "is something in between?". */
export function shadowTarget(gl, size) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
  for (const [k, v] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
    [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  const f = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  return {
    tex,
    size,
    bind() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.viewport(0, 0, size, size);
    },
    free() {
      gl.deleteTexture(tex);
      gl.deleteFramebuffer(f);
    },
  };
}
