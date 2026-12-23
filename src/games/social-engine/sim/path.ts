import { W, H, isGround, blockAt, canCross } from "../world/map.ts";

// A* on the 48×36 grid, 8-way, with reusable buffers. Seat cells (block level 2) can be
// a goal or a start but are never walked through, so nobody strolls across a chair.
const N = W * H;
const g = new Float32Array(N);
const f = new Float32Array(N);
const from = new Int32Array(N);
const stamp = new Uint32Array(N);
const closed = new Uint32Array(N);
const heap = new Int32Array(N * 4);
let run = 0;

const DIRS = [1, 0, -1, 0, 0, 1, 0, -1, 1, 1, 1, -1, -1, 1, -1, -1];

/** What the present search may not enter besides walls (a car's narrow places, somebody's furniture). */
let veto: ((x: number, y: number) => boolean) | null = null;
function passable(x: number, y: number, goal: number): boolean {
  if (!isGround(x, y) || (veto && y * W + x !== goal && veto(x, y))) return false;
  const b = blockAt(x, y);
  return b === 0 || y * W + x === goal;
}

/** Returns cell centres from (but excluding) the start cell to the goal, flattened; empty if unreachable. */
export function findPath(sx: number, sy: number, gx: number, gy: number, no: ((x: number, y: number) => boolean) | null = null): number[] {
  veto = no;
  sx = Math.floor(sx);
  sy = Math.floor(sy);
  gx = Math.floor(gx);
  gy = Math.floor(gy);
  if (!isGround(gx, gy) || !isGround(sx, sy)) return [];
  const start = sy * W + sx,
    goal = gy * W + gx;
  if (start === goal) return [];
  run++;
  let size = 0;
  const push = (n: number) => {
    let i = size++;
    heap[i] = n;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (f[heap[p]] < f[n] || (f[heap[p]] === f[n] && heap[p] < n)) break;
      heap[i] = heap[p];
      i = p;
    }
    heap[i] = n;
  };
  const pop = (): number => {
    const top = heap[0],
      last = heap[--size];
    let i = 0;
    for (;;) {
      let c = i * 2 + 1;
      if (c >= size) break;
      if (c + 1 < size && (f[heap[c + 1]] < f[heap[c]] || (f[heap[c + 1]] === f[heap[c]] && heap[c + 1] < heap[c]))) c++;
      if (f[last] < f[heap[c]] || (f[last] === f[heap[c]] && last < heap[c])) break;
      heap[i] = heap[c];
      i = c;
    }
    heap[i] = last;
    return top;
  };
  const h = (x: number, y: number) => {
    const dx = Math.abs(x - gx),
      dy = Math.abs(y - gy);
    return (dx > dy ? dx - dy : dy - dx) + Math.min(dx, dy) * 1.4142;
  };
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
    const cx = cur % W,
      cy = (cur - cx) / W;
    for (let d = 0; d < 16; d += 2) {
      const dx = DIRS[d],
        dy = DIRS[d + 1],
        nx = cx + dx,
        ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || !passable(nx, ny, goal)) continue;
      if (dx && dy) {
        // a diagonal must be clear on both sides and may not cut through a wall corner
        if (!passable(cx + dx, cy, -1) || !passable(cx, cy + dy, -1)) continue;
        if (!canCross(cx, cy, cx + dx, cy) || !canCross(cx, cy, cx, cy + dy)) continue;
        if (!canCross(cx + dx, cy, nx, ny) || !canCross(cx, cy + dy, nx, ny)) continue;
      } else if (!canCross(cx, cy, nx, ny)) continue;
      const n = ny * W + nx,
        cost = g[cur] + (dx && dy ? 1.4142 : 1);
      if (stamp[n] === run && cost >= g[n]) continue;
      stamp[n] = run;
      g[n] = cost;
      f[n] = cost + h(nx, ny);
      from[n] = cur;
      push(n);
    }
  }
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
