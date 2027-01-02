// Lowlight, the burned baker's town: ash that falls all day, small flames in the ruins, and the circle on the square.
import { rgba } from "./gl.js?v=20270103021756"; import { clamp, ease, lerp, luck } from "./world.js?v=20270103021756"; import { seen } from "./things.js?v=20270103021756";
const { sin, min, max, PI, exp, abs } = Math;

/** Ash over the whole stage. It falls slowly and never straight. */
export class Ash {
  deep = false; constructor() { this.t = this.k = 0; } get x() { return window.G.p.x; }
  step(h) { this.t += h; this.k = min(1, this.k + h * .7); }
  /** A day without a sun: brown smoke above, everything behind the road is paler. */
  back(g, G) { const V = G.v, k = this.k, c = (a, ...q) => rgba(...q, a * k), M = (V.t + V.b) / 2; g.shade = 0; g.rows("white", [[V.l - 60, V.r + 60, V.t - 60, c(.62, .34, .27, .29)], [V.l - 60, V.r + 60, M, c(.36, .50, .38, .36)], [V.l - 60, V.r + 60, V.b + 60, c(.22, .52, .36, .30)]]); this.fall(g, V, 34, .55, c(.6, .58, .52, .53)); }
  fall(g, V, n, z, c) { const P = g.parts.white, W = V.r - V.l + 200, H = V.b - V.t + 200; for (let i = 0; i < n; i++) { const s = (5 + 8 * luck(i, 3)) * z, q = .6 + .8 * luck(i, 5), X = ((i * 211.7 - V.l * z - this.t * 26 * q + 40 * sin(this.t * q + i)) % W + W) % W, Y = ((i * 339.3 + this.t * 74 * z * q - V.t * z) % H + H) % H; g.put("white", V.l - 100 + X, V.t - 100 + Y, { a: this.t * q + i, sx: s * 1.5 / (P.w - 2 * P.m), sy: s * (.35 + .65 * abs(sin(this.t * 1.7 * q + i))) / (P.h - 2 * P.m), c }); } }
  draw(g, G) { g.shade = 0; const k = this.k; this.fall(g, G.v, 26, 1, rgba(.86, .82, .80, .85 * k)); this.fall(g, G.v, 9, 1.8, rgba(.24, .17, .18, .6 * k)); }
}

/** What still burns a little. When she comes near, it grows and leans towards her. She does not mention it. */
export class Ember {
  constructor(x, y, k = 1) { Object.assign(this, { x, y, k, t: luck(x, 2) * 9, u: 0, b: 0, deep: false }); }
  step(h, G) { this.t += h; const p = G.p, d = p.x - this.x, near = G.hero === "narin" ? clamp(1 - abs(d) / 620) : 0; this.u = lerp(this.u, near, 1 - exp(-h * 3)); this.b = lerp(this.b, clamp(d / 160, -1, 1) * near, 1 - exp(-h * 4)); }
  draw(g, G) { if (!seen(G, this.x, 160)) return; const k = this.k * (.55 + .75 * this.u), L = []; if (g.parts.f_loop1) { g.shade = 0; const n = (this.t * 12 | 0) + (this.x | 0); for (const [d, s] of [[-19, .5], [20, .58], [0, .8]]) g.put("f_loop" + (1 + (n + (d & 3)) % 6), this.x + d * this.k, this.y + 11, { a: this.b * .4, sx: s * k * .8 * (d < 0 ? -1 : 1), sy: s * k, py: 1 }); return; } for (let i = 0; i < 4; i++) L.push([this.x + (i - 1.5) * 17 * this.k, this.y + 9, -PI / 2 + this.b * .55, (44 + 30 * luck(i, 7)) * k * (1 + .16 * sin(this.t * 7 + i * 2)), 10 * k + 2, i, this.b * .5]); G.crew.narin.air.tongues(g, L, 2.6, .5); }
}

/** The circle on the square: burned in by somebody who danced. Whoever looks closely sees feet. */
export class Round {
  constructor(x, y) { Object.assign(this, { x, y, deep: false }); }
  step() {}
  draw(g, G) {
    if (!seen(G, this.x, 900)) return; g.shade = 0; const X = this.x, Y = this.y + 31, N = 56, at = (i, rx, ry) => { const t = i / N * PI * 2; return [X + Math.cos(t) * rx, Y + sin(t) * ry]; }, wob = i => 1 + .5 * sin(i * 1.7) * sin(i * .63);
    const floor = rgba(.20, .14, .16, .42), ink = rgba(.13, .09, .11, .86);                                    // scorched stones inside, a rim of soot that is thick in front and thin behind
    for (let i = 0; i < N; i++) { const p = at(i, 716, 21), q = at(i + 1, 716, 21); g.four([X, Y], p, q, [X, Y], floor); const w = k => { const f = .5 + .5 * sin(k / N * PI * 2); return [716 - (26 + 16 * f) * wob(k % N), 21 - (3.5 + 5 * f) * wob(k % N)]; }; g.four(p, q, at(i + 1, ...w(i + 1)), at(i, ...w(i)), ink); }
    const P = g.parts.low_ring; for (const [w, k] of [[1500, 60], [1478, 54]]) g.put("low_ring", X, this.y + 35, { sx: w / (P.w - 2 * P.m), sy: k / (P.h - 2 * P.m) });
  }
}
