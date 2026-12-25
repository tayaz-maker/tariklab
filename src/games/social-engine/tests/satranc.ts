// Enough of the game to know a legal move, a check and a mate: with it the twelve boards on Nuri Amca's table are played instead of believed (zanaat.test.ts).
export type Board = string[][];
export function read(fen: string): Board {
  const b: Board = Array.from({ length: 8 }, () => Array<string>(8).fill(""));
  fen.split("/").forEach((r, i) => {
    let x = 0;
    for (const c of r) {
      if (/\d/.test(c)) x += Number(c);
      else b[7 - i][x++] = c;
    }
  });
  return b;
}
const light = (c: string): boolean => c !== "" && c === c.toUpperCase();
const inside = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < 8 && y < 8;
const ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]],
  DIAG = [[1, 1], [-1, 1], [1, -1], [-1, -1]],
  HOP = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
function reach(b: Board, x: number, y: number): [number, number][] {
  const c = b[y][x],
    w = light(c),
    k = c.toLowerCase(),
    out: [number, number][] = [];
  const go = (dx: number, dy: number, n: number): void => {
    for (let i = 1; i <= n; i++) {
      const a = x + dx * i,
        d = y + dy * i;
      if (!inside(a, d) || (b[d][a] && light(b[d][a]) === w)) return;
      out.push([a, d]);
      if (b[d][a]) return;
    }
  };
  if (k === "p") {
    const d = w ? 1 : -1;
    if (inside(x, y + d) && !b[y + d][x]) {
      out.push([x, y + d]);
      if (y === (w ? 1 : 6) && !b[y + 2 * d][x]) out.push([x, y + 2 * d]);
    }
    for (const e of [-1, 1]) if (inside(x + e, y + d) && b[y + d][x + e] && light(b[y + d][x + e]) !== w) out.push([x + e, y + d]);
  } else if (k === "n") for (const [dx, dy] of HOP) go(dx, dy, 1);
  else for (const [dx, dy] of k === "r" ? ORTH : k === "b" ? DIAG : [...ORTH, ...DIAG]) go(dx, dy, k === "k" ? 1 : 7);
  return out;
}
export function check(b: Board, white: boolean): boolean {
  let at: [number, number] = [0, 0];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (b[y][x] === (white ? "K" : "k")) at = [x, y];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (b[y][x] && light(b[y][x]) !== white && reach(b, x, y).some(([a, d]) => a === at[0] && d === at[1])) return true;
  return false;
}
export function play(b: Board, move: string): Board {
  const n = b.map((r) => [...r]),
    [fx, fy, tx, ty] = [move.charCodeAt(0) - 97, Number(move[1]) - 1, move.charCodeAt(2) - 97, Number(move[3]) - 1],
    c = n[fy][fx];
  n[fy][fx] = "";
  n[ty][tx] = c === "P" && ty === 7 ? "Q" : c === "p" && ty === 0 ? "q" : c;
  return n;
}
export function moves(b: Board, white: boolean): string[] {
  const out: string[] = [];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (b[y][x] && light(b[y][x]) === white) for (const [a, d] of reach(b, x, y)) {
    const move = `${String.fromCharCode(97 + x)}${y + 1}${String.fromCharCode(97 + a)}${d + 1}`;
    if (!check(play(b, move), white)) out.push(move);
  }
  return out;
}
export const mate = (b: Board, white: boolean): boolean => check(b, white) && !moves(b, white).length;
