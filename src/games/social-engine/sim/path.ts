import { W, H, isGround, canCross, solid, furnished } from "../world/map.ts";

// A* on the neighbourhood's grid, 8-way, with reusable buffers. Seat cells (block level 2) can be
// a goal or a start but are never walked through, so nobody strolls across a chair.
const N = W * H;
const g = new Float32Array(N);
const f = new Float32Array(N);
const from = new Int32Array(N);
const stamp = new Uint32Array(N);
const closed = new Uint32Array(N);
const heap = new Int32Array(N * 4);
let run = 0,
  size = 0;

const DX = [1, -1, 0, 0, 1, 1, -1, -1],
  DY = [0, 0, 1, -1, 1, -1, 1, -1];
const STEP = DX.map((dx, d) => DY[d] * W + dx);

/** What the ground and the walls allow never changes: for every cell a bit for each neighbour that can be stepped to.
 * A diagonal must be clear on both sides and may not cut through a wall corner. */
const ways = new Uint8Array(N);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    if (!isGround(x, y)) continue;
    for (let d = 0; d < 8; d++) {
      const nx = x + DX[d],
        ny = y + DY[d];
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || !isGround(nx, ny)) continue;
      if (d < 4 ? canCross(x, y, nx, ny) : isGround(nx, y) && isGround(x, ny) && canCross(x, y, nx, y) && canCross(x, y, x, ny) && canCross(nx, y, nx, ny) && canCross(x, ny, nx, ny)) ways[y * W + x] |= 1 << d;
    }
  }

function push(n: number): void {
  let i = size++;
  const v = f[n];
  while (i > 0) {
    const p = (i - 1) >> 1,
      q = heap[p];
    if (f[q] < v || (f[q] === v && q < n)) break;
    heap[i] = q;
    i = p;
  }
  heap[i] = n;
}
function pop(): number {
  const top = heap[0],
    last = heap[--size],
    v = f[last];
  let i = 0;
  for (;;) {
    let c = i * 2 + 1;
    if (c >= size) break;
    let q = heap[c];
    if (c + 1 < size) {
      const r = heap[c + 1];
      if (f[r] < f[q] || (f[r] === f[q] && r < q)) {
        c++;
        q = r;
      }
    }
    if (v < f[q] || (v === f[q] && last < q)) break;
    heap[i] = q;
    i = c;
  }
  heap[i] = last;
  return top;
}

/** Ways already found, for as long as nobody moves the furniture: the same errand is walked over and over. */
const known = new Map<number, number[]>();
const KEEP = 6000;
let asOf = -1;

const NONE: readonly number[] = [];

/** Returns cell centres from (but excluding) the start cell to the goal, flattened; empty if unreachable.
 * `no`: what this search may not enter besides walls (a car's narrow places). */
export function findPath(sx: number, sy: number, gx: number, gy: number, no: ((x: number, y: number) => boolean) | null = null): number[] {
  if (!no) return wayTo(sx, sy, gx, gy).slice();
  sx = Math.floor(sx);
  sy = Math.floor(sy);
  gx = Math.floor(gx);
  gy = Math.floor(gy);
  if (!isGround(gx, gy) || !isGround(sx, sy)) return [];
  const start = sy * W + sx,
    goal = gy * W + gx;
  return start === goal ? [] : search(sx, sy, gx, gy, start, goal, no);
}
/** The same way as it is remembered, to be looked at and not touched: for whoever asks at every step. */
export function wayTo(sx: number, sy: number, gx: number, gy: number): readonly number[] {
  sx = Math.floor(sx);
  sy = Math.floor(sy);
  gx = Math.floor(gx);
  gy = Math.floor(gy);
  if (!isGround(gx, gy) || !isGround(sx, sy)) return NONE;
  const start = sy * W + sx,
    goal = gy * W + gx;
  if (start === goal) return NONE;
  if (asOf !== furnished()) {
    known.clear();
    asOf = furnished();
  }
  const key = start * N + goal,
    had = known.get(key);
  if (had) return had;
  const way = onFoot(gx, gy, start, goal);
  if (known.size >= KEEP) known.delete(known.keys().next().value!);
  known.set(key, way);
  return way;
}

/** The neighbours each cell can be left for, in the order of DX and DY, packed eight to a cell; and every cell's place. */
const FROM = new Uint32Array(N + 1),
  NEXT = new Int32Array(N * 8),
  TURN = new Uint8Array(N * 8),
  XS = new Uint8Array(N),
  YS = new Uint8Array(N);
{
  let k = 0;
  for (let c = 0; c < N; c++) {
    XS[c] = c % W;
    YS[c] = (c - XS[c]) / W;
    FROM[c] = k;
    for (let d = 0; d < 8; d++) if (ways[c] & (1 << d)) {
      NEXT[k] = c + STEP[d];
      TURN[k++] = d;
    }
  }
  FROM[N] = k;
}
/** The search for whoever goes on foot: the same as the one below, cell for cell, with everything that can be known
 * beforehand looked up instead of worked out (`tests/sim.test.ts` holds the two against each other). */
function onFoot(gx: number, gy: number, start: number, goal: number): number[] {
  run++;
  size = 0;
  g[start] = 0;
  const sdx = Math.abs(XS[start] - gx),
    sdy = Math.abs(YS[start] - gy);
  f[start] = (sdx > sdy ? sdx - sdy : sdy - sdx) + (sdx < sdy ? sdx : sdy) * 1.4142;
  from[start] = -1;
  stamp[start] = run;
  push(start);
  while (size) {
    const cur = pop();
    if (cur === goal) break;
    if (closed[cur] === run) continue;
    closed[cur] = run;
    const so = g[cur];
    for (let k = FROM[cur], end = FROM[cur + 1]; k < end; k++) {
      const n = NEXT[k];
      if (solid[n] && n !== goal) continue;
      const d = TURN[k];
      let cost = so + 1;
      if (d > 3) {
        if (solid[cur + DX[d]] || solid[cur + DY[d] * W]) continue;
        cost = so + 1.4142;
      }
      if (stamp[n] === run && cost >= g[n]) continue;
      stamp[n] = run;
      g[n] = cost;
      const dx = Math.abs(XS[n] - gx),
        dy = Math.abs(YS[n] - gy);
      f[n] = cost + ((dx > dy ? dx - dy : dy - dx) + (dx < dy ? dx : dy) * 1.4142);
      from[n] = cur;
      push(n);
    }
  }
  return trace(start, goal);
}
/** The search that can be told what else to keep out of. */
export function search(sx: number, sy: number, gx: number, gy: number, start: number, goal: number, no: ((x: number, y: number) => boolean) | null): number[] {
  const h = (x: number, y: number) => {
    const dx = Math.abs(x - gx),
      dy = Math.abs(y - gy);
    return (dx > dy ? dx - dy : dy - dx) + Math.min(dx, dy) * 1.4142;
  };
  run++;
  size = 0;
  g[start] = 0;
  f[start] = h(sx, sy);
  from[start] = -1;
  stamp[start] = run;
  push(start);
  while (size) {
    const cur = pop();
    if (cur === goal) break;
    if (closed[cur] === run) continue;
    closed[cur] = run;
    const open = ways[cur],
      cx = cur % W,
      cy = (cur - cx) / W;
    for (let d = 0; d < 8; d++) {
      if (!(open & (1 << d))) continue;
      const n = cur + STEP[d];
      if (n !== goal && solid[n]) continue;
      const nx = cx + DX[d],
        ny = cy + DY[d];
      if (no && n !== goal && no(nx, ny)) continue;
      if (d > 3 && (solid[cur + DX[d]] || solid[cur + DY[d] * W] || (no && (no(nx, cy) || no(cx, ny))))) continue;
      const cost = g[cur] + (d > 3 ? 1.4142 : 1);
      if (stamp[n] === run && cost >= g[n]) continue;
      stamp[n] = run;
      g[n] = cost;
      f[n] = cost + h(nx, ny);
      from[n] = cur;
      push(n);
    }
  }
  return trace(start, goal);
}
/** Back from the goal to the start, and turned round. */
function trace(start: number, goal: number): number[] {
  if (stamp[goal] !== run) return [];
  const cells: number[] = [];
  for (let n = goal; n !== start && n !== -1; n = from[n]) cells.push(n);
  const out: number[] = [];
  for (let i = cells.length - 1; i >= 0; i--) {
    const x = cells[i] % W;
    out.push(x + 0.5, (cells[i] - x) / W + 0.5);
  }
  return out;
}
