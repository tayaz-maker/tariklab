// Matrices for the 3D village: column by column, the way the graphics card reads them.
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => {
  const k = clamp(t);
  return k * k * (3 - 2 * k);
};
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const unit = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export function mul(a, b, out = new Float32Array(16)) {
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return out;
}
/** A lens; shift moves the picture sideways and up (shares of the half width and height). */
export function lens(fov, shape, near, far, shiftX = 0, shiftY = 0) {
  const f = 1 / Math.tan(fov / 2);
  return new Float32Array([f / shape, 0, 0, 0, 0, f, 0, 0, shiftX, shiftY, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]);
}
export function flat(half, high, near, far) {
  return new Float32Array([1 / half, 0, 0, 0, 0, 1 / high, 0, 0, 0, 0, -2 / (far - near), 0, 0, 0, -(far + near) / (far - near), 1]);
}
export function look(eye, at, up = [0, 1, 0]) {
  const z = unit(sub(eye, at)),
    x = unit(cross(up, z)),
    y = cross(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]);
}
/** Where a point lands: x and y from -1 to 1, and how far away it is. */
export function project(m, x, y, z) {
  const w = m[3] * x + m[7] * y + m[11] * z + m[15];
  return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, w];
}
