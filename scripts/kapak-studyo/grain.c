/* The skin of the leather as a height sheet, once for all bindings:
   cc -O3 -march=native -ffast-math grain.c -lm -o grain && ./grain <width px> <height px> <px per cm> <seed> <out.pgm>
   Writes two 16-bit pictures one under the other: the pebbles with their creases, and a slow cloud for colour and gloss. */
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

static uint32_t mix(uint32_t x) { x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; return x ^ (x >> 16); }
static uint32_t seed;
static float rnd(int x, int y, int k) { return (mix((uint32_t)x * 73856093U ^ (uint32_t)y * 19349663U ^ (uint32_t)k * 83492791U ^ seed) & 0xffffff) / 16777216.0f; }
static float ease(float t) { return t * t * (3 - 2 * t); }
static float value(float x, float y, int k) {
  int i = (int)floorf(x), j = (int)floorf(y);
  float u = ease(x - i), v = ease(y - j);
  float a = rnd(i, j, k), b = rnd(i + 1, j, k), c = rnd(i, j + 1, k), d = rnd(i + 1, j + 1, k);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
static float cloud(float x, float y, int octaves, int k) {
  float sum = 0, part = 0.5f, all = 0;
  for (int o = 0; o < octaves; o++) { sum += part * value(x, y, k + o); all += part; x *= 2.03f; y *= 2.03f; part *= 0.5f; }
  return sum / all;
}
/* distance to the border between the two nearest cells */
static float crease(float x, float y, int k) {
  int i = (int)floorf(x), j = (int)floorf(y), bi = 0, bj = 0;
  float best = 9, bx = 0, by = 0, edge = 9;
  for (int q = -1; q <= 1; q++) for (int p = -1; p <= 1; p++) {
    float cx = i + p + rnd(i + p, j + q, k) - x, cy = j + q + rnd(i + p, j + q, k + 1) - y, d = cx * cx + cy * cy;
    if (d < best) { best = d; bx = cx; by = cy; bi = p; bj = q; }
  }
  for (int q = bj - 2; q <= bj + 2; q++) for (int p = bi - 2; p <= bi + 2; p++) {
    float cx = i + p + rnd(i + p, j + q, k) - x, cy = j + q + rnd(i + p, j + q, k + 1) - y, dx = cx - bx, dy = cy - by, l = dx * dx + dy * dy;
    if (l > 1e-5f) { float d = (0.5f * (cx + bx) * dx + 0.5f * (cy + by) * dy) / sqrtf(l); if (d < edge) edge = d; }
  }
  return edge;
}
static float ramp(float v, float b) { v = v / b; return v <= 0 ? 0 : v >= 1 ? 1 : ease(v); }
static void put(FILE *f, float v) { int n = (int)(v * 65535); n = n < 0 ? 0 : n > 65535 ? 65535 : n; fputc(n >> 8, f); fputc(n & 255, f); }

int main(int argc, char **argv) {
  if (argc < 6) return 1;
  int w = atoi(argv[1]), h = atoi(argv[2]);
  float ppc = atof(argv[3]);
  seed = (uint32_t)atoi(argv[4]) * 2654435761U;
  FILE *f = fopen(argv[5], "wb");
  fprintf(f, "P5\n%d %d\n65535\n", w, 2 * h);
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
    float a = x / ppc, b = y / ppc;
    float p = a + 0.11f * (cloud(a * 3.1f, b * 3.1f, 3, 11) - 0.5f) * 2, q = b + 0.11f * (cloud(a * 3.1f, b * 3.1f, 3, 31) - 0.5f) * 2;
    put(f, (0.75f * ramp(crease(p * 7.4f, q * 7.4f, 51), 0.17f) + 0.3f * ramp(crease(p * 16, q * 16, 71), 0.24f) + 0.22f * cloud(a * 34, b * 34, 4, 91)) / 1.27f);
  }
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) put(f, cloud(x / ppc * 0.55f, y / ppc * 0.55f, 4, 131));
  return fclose(f);
}
