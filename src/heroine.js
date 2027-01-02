// The heroine: a painted puppet. Legs and arms follow poses, everything long (hat tip, hair, cape, sash, skirt) is real moving cloth.
import { rgba, WHITE } from "./gl.js?v=20270103021756";
const { PI, sin, cos, abs, min, max, hypot, atan2, acos, sqrt, sign, exp } = Math;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = t => (t = clamp(t), t * t * (3 - 2 * t)), D = PI / 180;
const FAR = rgba(.80, .74, .86);

// ---------- poses: numbers with names. Angles in degrees, clockwise on the screen (she looks right): + leans forward, + swings a hand back.
const P0 = { hip: 121, hx: 0, lean: 2, chest: 0, head: 0, hat: 0, nx: -9, ny: 0, na: 0, fx: 15, fy: 0, fa: 0, ns: 8, ne: 16, fs: -30, fe: 62, staff: 3, sx: 0, plant: 0, grip: .56 };
// where the feet go when a standing hero strikes: a real step into the blow
const STEP = { side: { nx: -46, na: 30, fx: 44, hip: -12 }, up: { nx: -16, na: 30, fx: 16, fa: 16, hip: 4 }, down: { nx: -38, na: 24, fx: 34, hip: -8 }, arc: { nx: -32, na: 26, fx: 30, hip: -4 }, low: { nx: -52, na: 40, fx: 48, hip: -14 }, whirl: { nx: -8, na: 36, fx: 12, fa: 32, hip: 6 } };
const OTHER = { ns: "fs", ne: "fe", fs: "ns", fe: "ne", nx: "fx", na: "fa", fx: "nx", fa: "na" };
const KEYS = Object.keys(P0), LEG = 1.17; export const pose = o => { const q = { ...o }; for (const k of ["nx", "ny", "fx", "fy"]) if (k in q) q[k] *= LEG; return Object.assign({}, P0, q); };
const mix = (a, b, t, out = {}) => { for (const k of KEYS) out[k] = lerp(a[k], b[k], t); return out; };

/** Smooth way through keys [u, value]; m0 and m1: speed at both ends, so a foot leaves and meets the ground without a jerk. */
const way = (K, u, m0, m1) => {
  let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++;
  const [a, A] = K[i], [b, B] = K[i + 1], h = b - a, t = (u - a) / h, S = j => (K[j + 1][1] - K[j - 1][1]) / (K[j + 1][0] - K[j - 1][0]);
  const p = i ? S(i) : m0, q = i + 2 < K.length ? S(i + 1) : m1, t2 = t * t, t3 = t2 * t; return A * (2 * t3 - 3 * t2 + 1) + p * h * (t3 - 2 * t2 + t) + B * (3 * t2 - 2 * t3) + q * h * (t3 - t2);
};
// Walk (0), run (1) and sprint (2): how long a foot stands, how far it reaches in front and behind.
const GAIT = [{ d: .61, a: 33, b: 37 }, { d: .39, a: 102, b: 76 }, { d: .31, a: 112, b: 88 }];
export const stride = (r, k) => { const i = r > 1 ? 1 : 0, w = GAIT[i], q = GAIT[i + 1]; r -= i; const d = lerp(w.d, q.d, r), a = lerp(w.a, q.a, r) * k, b = lerp(w.b, q.b, r) * k; return { d, a, b, S: (a + b) / d }; };
/** Where a foot is at moment p of its step. While it stands it moves exactly as fast as the ground: it can't slide. */
function foot(p, r, k) {
  const { d, a, b } = stride(r, k); p -= Math.floor(p); r = min(r, 1);
  if (p < d) { const u = p / d; return [lerp(a, -b, u), 0, u < .16 ? lerp(-13, 0, ease(u / .16)) : u > .58 ? lerp(0, lerp(34, 48, r), ((u - .58) / .42) ** 1.6) : 0]; }
  const u = (p - d) / (1 - d), v = -(a + b) / d * (1 - d);
  const W = [[[0, -b], [.22, -b * .82], [.52, 3], [.82, a * .98], [1, a]], [[0, 0], [.22, 11], [.52, 9], [.82, 6], [1, 0]], [[0, 34], [.22, 40], [.52, 10], [.82, -17], [1, -13]]];
  const R = [[[0, -b], [.22, -b * 2.1], [.48, -40], [.72, a * .8], [.89, a * 1.12], [1, a]], [[0, 0], [.22, 50], [.48, 33], [.72, 22], [.88, 12], [1, 0]], [[0, 48], [.22, 98], [.48, 84], [.72, 14], [.88, -22], [1, -13]]];
  const f = (i, m0, m1) => lerp(way(W[i], u, m0, m1), way(R[i], u, m0, m1), r); return [f(0, v, v), max(0, f(1, 60 * r + 20, -40)), f(2, 90, 20)];
}
function gait(p, r, k, out) {
  const n = foot(p, r, k), f = foot(p + .5, r, k), { d } = stride(r, k), T = 2 * PI, c = cos(T * (p - .02)), c2 = cos(2 * T * (p - d * .42)); r = min(r, 1);
  Object.assign(out, { hip: lerp(119, 86, r) + -c2 * lerp(2.2, 7, r) * k, hx: lerp(1, 5, r), lean: lerp(4, 27, r) - c2 * lerp(.6, 2, r), chest: cos(T * (p - .1)) * lerp(1.5, 3.5, r), head: lerp(-2, -10, r) + c2 * lerp(.8, 2.2, r), hat: lerp(-1, 4, r) + cos(2 * T * (p - d * .42 - .12)) * lerp(1.2, 3.5, r),
    nx: n[0], ny: n[1], na: n[2], fx: f[0], fy: f[1], fa: f[2], ns: c * lerp(20, 50, r) * k + lerp(4, 8, r), ne: lerp(22, 78, r) - cos(T * (p - .1)) * lerp(9, 22, r), fs: lerp(-30, -46, r) - c * lerp(7, 15, r), fe: lerp(56, 40, r) + c * lerp(5, 9, r), staff: lerp(6, 34, r) + c * lerp(3, 6, r), sx: 0, plant: 0, grip: .56 });
  return out;
}
const RISE = pose({ hip: 124, lean: 7, chest: -3, head: -8, hat: 6, nx: 22, ny: 40, na: 12, fx: -20, fy: -4, fa: 62, ns: 62, ne: 38, fs: -70, fe: 40, staff: 18 });
const FALL = pose({ hip: 122, lean: 9, chest: 2, head: 4, hat: -12, nx: 17, ny: 12, na: -6, fx: -17, fy: 26, fa: 40, ns: 112, ne: 26, fs: -98, fe: 30, staff: -4 });
const GLIDE = pose({ hip: 122, lean: -3, chest: -2, head: 6, hat: -4, nx: 6, ny: 10, na: 24, fx: -9, fy: 17, fa: 34, ns: -188, ne: -14, fs: -84, fe: 26, staff: 16 });
const SKID = pose({ hip: 100, hx: -14, lean: -17, chest: 3, head: 9, hat: 8, nx: 40, ny: 0, na: -14, fx: -6, fy: 0, fa: 26, ns: -36, ne: 22, fs: -52, fe: 20, staff: -14 });
const HURT = pose({ hip: 112, hx: -6, lean: -24, chest: -5, head: -14, hat: -18, nx: 30, ny: 26, na: -20, fx: 2, fy: 12, fa: 10, ns: -60, ne: 20, fs: -96, fe: 10, staff: -30 });

const GUARD = pose({ hip: 100, hx: -8, lean: 10, chest: 4, head: -6, hat: 0, nx: -30, fx: 30, ns: -30, ne: 34, fs: -72, fe: 6, staff: -14, grip: .5 });
const HANG = pose({ hip: 134, hx: -6, lean: -2, head: -18, hat: 12, nx: 3, ny: 6, na: 22, fx: -8, fy: 14, fa: 34, ns: -96, ne: 30, fs: -118, fe: 22, staff: 4, grip: .5 });
const PULL = pose({ hip: 104, hx: 12, lean: 34, chest: 6, head: -14, hat: 0, nx: 20, ny: 44, na: 6, fx: -12, fy: 2, fa: 40, ns: -50, ne: 24, fs: -70, fe: 24, staff: 10, grip: .4 });

// ---------- cloth
/** One whole limb over its joint: a, b, c the three joints, L the painted length from a to b; the picture begins 8 units before a. r: how round the joint is. root: [from, to, wide, thin], units past a: before from the picture is not there yet, after to all of it is, and it grows from thin times its width to all of it until wide: so a sleeve comes out of the coat without a seam. */
export function bent(H, g, name, a, b, c, L, col, r, root) {
  const f = H.J.s, l2 = hypot(c[0] - b[0], c[1] - b[1]) || 1, len = g.parts[name].h, M = 29, q = [], on = s => { const z = s < L ? s / L : (s - L) / l2, A = s < L ? a : b, E = s < L ? b : c; return [lerp(A[0], E[0], z), lerp(A[1], E[1], z)]; };
  for (let i = 0; i < M; i++) { const s = -8 + len * i / (M - 1); let p; if (abs(s - L) < r) { const u = (s - L + r) / (2 * r), A = on(L - r), E = on(L + r); p = [0, 1].map(j => (1 - u) ** 2 * A[j] + 2 * u * (1 - u) * b[j] + u * u * E[j]); } else p = on(s); q.push(H.x + f * p[0], H.y + p[1]); }
  const o = { c: col, sub: 3, flip: f < 0 }; if (root) { const [from, to, wide, thin] = root, W = g.parts[name].w, past = t => len * t - 8 - from; o.c = t => ((col & 0xffffff) | (255 * ease(past(t) / (to - from)) << 24)) >>> 0; o.width = t => W * lerp(thin, 1, ease(past(t) / (wide - from))); }
  g.ribbon(name, q, o);
}
/** An arm in one piece, from the shoulder over the elbow to the wrist (or to the finger tips). */
export const arm = (H, g, k, name, col, root) => bent(H, g, name, H.J["s" + k], H.J["e" + k], H.J["w" + k], H.size.up, col, 7, root);
/** A leg that stands inside its boot: the whole boot behind it, the leg in one piece over the knee, the front of the boot before it (front: false for a closed shoe, which simply covers the end of the leg). at: the ankle in the picture of the boot, up: where its shaft begins to follow the shin. */
export function limb(H, g, k, c, { leg, boot, at: [px, py], up, front = true }) {
  const J = H.J, f = J.s, h = J["h" + k], n = J["k" + k], e = J["a" + k], a = J["r" + k], lim = 1.05, b = clamp(J["l" + k] - a, -lim, lim), B = g.parts[boot], w = B.w - 2 * B.m, hh = B.h - 2 * B.m;
  const shoe = m => g.grid(m, 2, 9, (u, v, o) => { const t = a + b * ease((up - v) / (up * .62)), x = (u - px) * w, y = (v - py) * hh; o[0] = H.x + f * (e[0] + cos(t) * x - sin(t) * y); o[1] = H.y + e[1] + sin(t) * x + cos(t) * y; }, c);
  if (front) shoe(boot); bent(H, g, leg, h, n, e, 71, c, 10); shoe(front ? boot + "_f" : boot);
}

export class Strand {
  /** n points, len units long. stiff(i): how strongly a point keeps the shape the piece has at rest (0 loose cloth, 1 stiff felt). rest(i): its direction against the root, in degrees. */
  constructor({ n, len, grav, drag, damp = .985, stiff = () => 0, rest = () => 0, flap = .3, pace = 9, phase = 0, bend = 30, wind = [-50, 190] }) { Object.assign(this, { lo: wind[0] * D, hi: wind[1] * D, n, fold: 2 * cos(bend * D / 2) * len / (n - 1), seg: len / (n - 1), grav, drag, damp, stiff, rest, flap, pace, phase }); this.p = new Float32Array(n * 2); this.o = new Float32Array(n * 2); this.fresh = true; }
  step(h, x, y, dir, side, wind, t, ground, hit) {
    const { n, p, o, seg } = this;
    if (this.fresh) { this.fresh = false; p[0] = x; p[1] = y; let a = dir; for (let i = 1; i < n; i++) { a = dir + side * this.rest(i) * D; p[2 * i] = p[2 * i - 2] + cos(a) * seg; p[2 * i + 1] = p[2 * i - 1] + sin(a) * seg; } o.set(p); }
    p[0] = o[0] = x; p[1] = o[1] = y; const damp = this.damp ** (h * 120);
    for (let i = 1; i < n; i++) {
      const a = 2 * i, b = a + 1, vx = (p[a] - o[a]) / h * damp, vy = (p[b] - o[b]) / h * damp, rx = wind[0] - vx, ry = wind[1] - vy, s = hypot(rx, ry) + 1, f = this.flap * min(s, 700) * sin(t * this.pace * (1 + min(s, 600) / 420) - i * (5.2 / n) * 1.25 + this.phase) * (.35 + i / n);
      // air pushes along, and makes a wave travel down the cloth, across the stream
      const ax = this.drag * rx - ry / s * f * this.drag, ay = this.grav + this.drag * ry * .8 + rx / s * f * this.drag;
      o[a] = p[a]; o[b] = p[b]; p[a] += (vx + ax * h) * h; p[b] += (vy + ay * h) * h;
    }
    for (let k = 0; k < 8; k++) for (let i = 1; i < n; i++) {
      const a = 2 * i, b = a + 1, w = this.stiff(i);
      if (w && !k) { const d = dir + side * this.rest(i) * D, X = p[a - 2] + cos(d) * seg, Y = p[b - 2] + sin(d) * seg, q = 1 - (1 - w) ** (h * 120); const ex = (X - p[a]) * q, ey = (Y - p[b]) * q; p[a] += ex; p[b] += ey; o[a] += ex * .5; o[b] += ey * .5; }
      let dx = p[a] - p[a - 2], dy = p[b] - p[b - 2], d = hypot(dx, dy) || 1, e = (d - seg) / d, m = i === 1 ? 1 : .5; if (i > 1) { p[a - 2] += dx * e * .5; p[b - 2] += dy * e * .5; } p[a] -= dx * e * m; p[b] -= dy * e * m;
      // cloth can't fold sharper than its own width allows
      if (i > 1) { let ux = p[a] - p[a - 4], uy = p[b] - p[b - 4], l = hypot(ux, uy) || 1; if (l < this.fold) { const q = (this.fold - l) / l * .5; if (i > 2) { p[a - 4] -= ux * q * .5; p[b - 4] -= uy * q * .5; } p[a] += ux * q; p[b] += uy * q; } }
      if (hit) hit(p, a, i); if (p[b] > ground) { p[b] = ground; o[a] = lerp(o[a], p[a], .3); }
    }
    // it can swing round, but not roll up: the way it has turned since the root stays inside its limits
    { let last = dir, sum = 0; for (let i = 1; i < n; i++) { const a = 2 * i, b = a + 1, dx = p[a] - p[a - 2], dy = p[b] - p[b - 2], q = atan2(dy, dx); let e = (q - last) * side; e -= 2 * PI * Math.round(e / (2 * PI)); sum += e; last = q; const over = sum > this.hi ? sum - this.hi : sum < this.lo ? sum - this.lo : 0; if (over) { const r = -over * side * min(1, h * 26), c = cos(r), z = sin(r), X = p[a - 2], Y = p[b - 2]; for (let k = i; k < n; k++) for (const A of [p, o]) { const x = A[2 * k] - X, y = A[2 * k + 1] - Y; A[2 * k] = X + c * x - z * y; A[2 * k + 1] = Y + z * x + c * y; } sum -= over * min(1, h * 26); last += r; } } }
    // the root end must not stretch: a last pass from the root outwards
    for (let i = 1; i < n; i++) { const a = 2 * i, b = a + 1, dx = p[a] - p[a - 2], dy = p[b] - p[b - 2], d = hypot(dx, dy) || 1; if (d > seg * 1.04) { p[a] = p[a - 2] + dx / d * seg * 1.04; p[b] = p[b - 2] + dy / d * seg * 1.04; } }
  }
  /** She turned round: the cloth goes round with her and swings on. */
  mirror(X) { const { p, o, n } = this; for (let i = 0; i < 2 * n; i += 2) { const v = p[i] - o[i]; p[i] = 2 * X - p[i]; o[i] = p[i] - v * .35; } }
  shift(x, y) { for (let i = 0; i < this.n; i++) { this.p[2 * i] += x; this.o[2 * i] += x; this.p[2 * i + 1] += y; this.o[2 * i + 1] += y; } }
}
// How she throws each wind: from the first pose to the second, in one quick swing. Angles as in the poses.
const SWING = {
  side: { fs: [-150, -84], fe: [50, 4], staff: [-50, 66], lean: [-10, 14], ns: [60, 70], sx: [0, 10] }, up: { fs: [-30, -172], fe: [30, 6], staff: [60, -8], lean: [10, -8], head: [4, -12], ns: [-20, -165] }, down: { fs: [-178, -40], fe: [20, 10], staff: [-20, 70], lean: [-8, 30], ns: [-170, -30], head: [-8, 8] },
  arc: { fs: [-20, -140], fe: [24, 6], staff: [70, 20], lean: [14, -6], ns: [30, 74], head: [6, -10] }, low: { fs: [-120, -38], fe: [30, 6], staff: [-30, 84], lean: [-4, 24], ns: [20, 80], hip: [0, -14] }, whirl: { fs: [-95, -95], fe: [5, 5], staff: [60, 80], ns: [95, 95], lean: [0, 0] } };
/** A springy number: follows its aim, swings over a little. */
export class Spring { constructor(k, d, v = 0) { this.k = k; this.d = d; this.x = v; this.v = 0; } step(h, aim) { this.v += ((aim - this.x) * this.k - this.v * this.d) * h; this.x += this.v * h; return this.x; } }

export class Heroine {
  constructor() {
    this.x = 0; this.y = 0; this.vx = 0; this.vy = 0; this.face = 1; this.turn = 1; this.phase = 0; this.t = 0; this.state = "idle"; this.since = 0; this.cur = pose({}); this.from = pose({}); this.aim = pose({}); this.fade = 1; this.fadeT = .15;
    this.cast = 9; this.kind = "side"; this.blast = [0, 0]; this.eye = "calm"; this.blink = 2; this.wind = [-14, 0]; this.ground = 1e9; this.seen = []; this.shadeK = 1; this.look = 0; this.twirl = 9; this.steps = 0; this.steep = 0; this.idleT = 0;
    this.size = { torso: 74, up: 38, fore: 47, sh: 9 }; const S = this.S = {};
    S.tip = new Strand({ wind: [-125, 80], bend: 34, n: 14, len: 262, grav: 360, drag: 3.7, damp: .98, flap: .5, pace: 5.0, stiff: i => i < 2 ? .9 : i < 3 ? .5 : i < 5 ? .16 : i < 8 ? .03 : 0, rest: i => [0, 0, -6, -16, -28, -42, -54, -63, -70, -75, -78, -80, -80, -80][i] });
    S.hair = new Strand({ wind: [-40, 66], bend: 20, n: 11, len: 232, grav: 600, drag: 4.9, damp: .975, flap: .30, pace: 6.1, stiff: i => i < 3 ? .10 : .004, rest: i => i < 3 ? 14 : 4, phase: 1 });
    S.hair2 = new Strand({ wind: [-40, 58], bend: 24, n: 9, len: 186, grav: 600, drag: 5.4, damp: .975, flap: .38, pace: 6.6, stiff: i => i < 3 ? .08 : 0, rest: i => 22, phase: 2.4 });
    S.lock = new Strand({ wind: [-40, 62], bend: 26, n: 7, len: 118, grav: 680, drag: 4.4, damp: .97, flap: .36, pace: 7, stiff: i => i < 3 ? .09 : 0, rest: i => 2, phase: 4 });
    S.lockF = new Strand({ wind: [-35, 58], bend: 24, n: 6, len: 74, grav: 720, drag: 3.8, damp: .965, flap: .26, pace: 7.4, stiff: i => i < 3 ? .14 : 0, rest: i => -4, phase: 5 });
    S.cape = new Strand({ wind: [-40, 80], bend: 17, n: 8, len: 162, grav: 700, drag: 4.8, damp: .972, flap: .30, pace: 5.6, stiff: i => i < 3 ? .10 : .01, rest: i => 10, phase: .6 });
    S.sashA = new Strand({ bend: 26, n: 12, len: 236, grav: 540, drag: 5.8, damp: .97, flap: .46, pace: 7.8, stiff: i => i < 2 ? .06 : 0, rest: i => 16, phase: 3 });
    S.lining = new Strand({ wind: [-40, 72], bend: 20, n: 8, len: 118, grav: 900, drag: 3.6, damp: .97, flap: .36, pace: 6.8, stiff: i => i < 3 ? .08 : 0, rest: i => 2, phase: 1.7 });
    S.belt = new Strand({ bend: 30, n: 5, len: 50, grav: 900, drag: 2.4, damp: .965, flap: .12, stiff: i => .02, rest: i => 0, phase: 0 });
    S.skF = new Strand({ bend: 24, n: 6, len: 76, grav: 900, drag: 2.7, damp: .955, flap: .16, pace: 7, stiff: i => .12, rest: i => -19, phase: 2 });
    S.skB = new Strand({ bend: 24, n: 6, len: 76, grav: 900, drag: 3.0, damp: .955, flap: .22, pace: 7, stiff: i => .11, rest: i => 22, phase: 0 });
    this.dip = new Spring(260, 19); this.leanX = new Spring(120, 15); this.hatS = new Spring(150, 11); this.bell = new Spring(90, 3.2); this.seed = new Spring(70, 2.6); this.flap = new Spring(110, 9); this.breath = 0;
  }
  set(state, fade = .12) { if (state === this.state) return; this.state = state; this.since = 0; this.from = { ...this.cur }; this.fade = 0; this.fadeT = fade; }
  /** After a jump through space (a new stage): cloth starts at rest again. */
  settle() { for (const s of Object.values(this.S)) s.fresh = true; this.cur = pose({}); this.turn = this.face; this.dip.x = this.dip.v = 0; }
  /** Throws a wind: up, down, side, arc, low or whirl. */
  magic(kind) { this.other = this.both && kind === "side" && this.kind === "side" && !this.other; this.cast = 0;   /* both: blows from the left and the right in turn */ this.kind = kind; if (kind === "whirl") this.twirl = 0; }
  land(v) { this.dip.v += clamp(v * .42, 60, 420); }
  /** One step of the animation. v: how she moves over the ground. */
  step(h) {
    const s = this.state, v = abs(this.vx); this.t += h; this.since += h; this.cast += h; this.twirl += h; const A = this.aim;
    if (s === "move") {
      const r = ease((v - 150) / 190) + ease((v - 430) / 200), k = v < 120 ? .45 + .55 * v / 120 : 1, { S } = stride(r, k), before = this.phase; this.phase += v / S * h; gait(this.phase, r, k, A); this.run = r;
      // a foot meets the ground twice in each stride
      if (Math.floor(before * 2) !== Math.floor(this.phase * 2)) this.steps++; if (r > 1) { A.lean += 6 * (r - 1); A.ns += 12 * (r - 1); }
    } else if (s === "idle") {
      this.idleT += h; const b = sin(this.t * 2.1), q = this.idleT; Object.assign(A, P0, { hip: 121 + b * .9, lean: 2 - b * .5, chest: b * .9, head: -1 + b * .7, hat: b * .8, ns: 8 + b * 1.6, ne: 16 + b * 2, fs: -22 + b * .8, fe: 54, staff: 3, plant: 1 });
      const w = q % 13; if (w > 4 && w < 6.6) A.head += -9 * ease((w - 4) / .5) * ease((6.6 - w) / .5);   // looks up at the trees
      if (w > 8.6 && w < 11.4) { const e = ease((w - 8.6) / .8) * ease((11.4 - w) / .8); A.ns = lerp(A.ns, -188, e); A.ne = lerp(A.ne, -14 + 5 * sin(this.t * 9), e); A.hat += -5 * e * (1 + .5 * sin(this.t * 9)); A.head += 5 * e; }   // sets her hat right
    } else if (s === "air") {
      const f = ease((this.vy + 260) / 620); mix(RISE, FALL, f, A); A.ns += sin(this.t * 13) * 5 * f; A.fs += cos(this.t * 13) * 4 * f; A.nx += clamp(this.vx * .01, -5, 5);
    } else if (s === "glide") { Object.assign(A, GLIDE); const q = sin(this.t * 3.4); A.nx += 4 * q; A.fx -= 4 * q; A.ny += 3 * q; A.ns += 5 * q; A.staff += 4 * q; A.lean += clamp(abs(this.vx) * .025, 0, 9) - 2 * q; }
    else if (s === "skid") Object.assign(A, SKID); else if (s === "hurt") Object.assign(A, HURT); else if (s === "guard") { Object.assign(A, GUARD); A.lean += sin(this.t * 5); }
    else if (s === "hang") { Object.assign(A, HANG); const q = sin(this.t * 2.6); A.nx += 5 * q; A.fx += 5 * q; A.lean += q; }
    else if (s === "pull") mix(HANG, PULL, ease(this.since / .16), A);
    if (s !== "idle") this.idleT = 0; this.own?.(A, s);
    this.fade = min(1, this.fade + h / this.fadeT); const C = this.fade >= 1 ? Object.assign(this.cur, A) : mix(this.from, A, ease(this.fade), this.cur);
    // over all of it: the swing of the staff, soft knees after a landing, a lean when she speeds up or brakes
    if (this.cast < .42) { const u = this.cast, w = ease(u / .035) * ease((.42 - u) / .2), q = 1 - (1 - clamp((u - .03) / .10)) ** 3, over = 1 + .10 * sin(clamp((u - .1) / .16) * PI); C.plant *= 1 - w; const hand = m => this.other && OTHER[m] || m; for (const [n, [a, b]] of Object.entries((this.swing || SWING)[this.kind])) { const m = hand(n); const v = a + (b - a) * q * over; if (m === "lean" || m === "head" || m === "hip" || m === "sx") C[m] += v * w; else C[m] = lerp(C[m], v, w); }
      if ((this.state === "idle" || this.state === "guard") && (this.swing || SWING)[this.kind].lean) { const z = ease(u / .10) * ease((.42 - u) / .17), s = STEP[this.kind]; C.fy += 9 * sin(clamp(u / .10) * PI); for (const n in s) if (n === "hip") C.hip += s.hip * z; else { const m = hand(n); C[m] = lerp(C[m], s[n] * (n[1] === "x" ? LEG : 1), z); } } }
    this.turn += clamp(this.face - this.turn, -h / .055, h / .055);
    this.dip.step(h, 0); this.leanX.step(h, clamp(((this.vx - (this.pvx ?? this.vx)) / h) * this.face * .0042, -11, 11)); this.pvx = this.vx; this.hatS.step(h, clamp(-this.vy * .014, -13, 11)); this.flap.step(h, clamp(abs(this.vx) * .055 + max(0, this.vy) * .05, 0, 46));
    this.blink -= h; if (this.blink < -.11) this.blink = 1.4 + Math.random() * 3.4; this.joints(); this.cloth(h);
  }
  // ---------- where everything is
  world(x, y) { return [this.x + this.J.s * x, this.y + y]; }
  joints() {
    const C = this.cur, J = this.J = this.J || {}, tw = this.twirl < .34 ? cos(this.twirl / .34 * 2 * PI) : 1; let f = this.turn * tw; if (abs(f) < .6) f = .6 * (sign(f) || 1); if (J.s && sign(f) !== J.s) { for (const m in this.S) this.S[m].mirror(this.x); this.roots = null; this.pb = this.ph = undefined; } J.f = abs(f); J.s = sign(f);
    const dip = clamp(this.dip.x, -10, 52), hip = max(78, C.hip * 1.316 - dip), H = J.H = [C.hx - dip * .12, -hip], ln = (C.lean + this.leanX.x + dip * .5) * D; J.lean = ln;
    const Z = this.size, N = J.N = [H[0] + sin(ln) * Z.torso, H[1] - 10 - cos(ln) * Z.torso]; J.W = [H[0] + sin(ln) * 19, H[1] - 9 - cos(ln) * 17]; J.ch = ln + C.chest * D; J.head = ln * .35 + C.head * D; J.hat = J.head + .10 + (C.hat + this.hatS.x) * D;
    const sy = Z.sy ?? 15, sh = (dx, dy) => [N[0] + cos(J.ch) * dx - sin(J.ch) * dy, N[1] + sin(J.ch) * dx + cos(J.ch) * dy];
    J.sn = sh(-Z.sh - C.chest * .5, sy); J.sf = sh(((Z.far || Z.sh) + C.chest * .5) * (1 - (Z.turn || 0) * ease((C.fs - 40) / 50)), sy);   // turn: a far arm that goes back takes its shoulder along
    // legs: the foot is where the pose wants it, the knee follows
    for (const [k, X, Y, an] of [["n", C.nx, C.ny, C.na], ["f", C.fx, C.fy, C.fa]]) {
      let a = an * D; const hp = [H[0] + (k === "n" ? -4 : 4), H[1] + 2]; for (let i = 0; i < 3; i++) {   // an ankle bends only so far: then the heel comes up
      const q = a > 0 ? 25 : -17; let ax = X + q - cos(a) * q + sin(a) * 25, ay = -max(0, Y) - sin(a) * q - cos(a) * 25; if (Y < 0) ay -= Y;
      const L1 = 71, L2 = 67; let dx = ax - hp[0], dy = ay - hp[1], d = hypot(dx, dy); if (d > L1 + L2 - 1) { const z = (L1 + L2 - 1) / d; dx *= z; dy *= z; d = L1 + L2 - 1; ax = hp[0] + dx; ay = hp[1] + dy; }
      const b = atan2(dy, dx) - acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)); J["h" + k] = hp; J["k" + k] = [hp[0] + cos(b) * L1, hp[1] + sin(b) * L1]; J["a" + k] = [ax, ay]; J["l" + k] = -atan2(ax - J["k" + k][0], ay - J["k" + k][1]); J["r" + k] = a; if (i < 2 && J["l" + k] - a > .86) a = min(1.1, J["l" + k] - .78); else break; }
    }
    // arms: upper arm and forearm angles, 0 hangs down, minus is forward
    for (const [k, s, e] of [["n", C.ns, C.ne], ["f", C.fs, C.fe]]) { const a = s * D + ln * .3, b = a - e * D, S = J["s" + k]; J["ua" + k] = a; J["fa" + k] = b; const E = J["e" + k] = [S[0] - sin(a) * Z.up, S[1] + cos(a) * Z.up]; J["w" + k] = [E[0] - sin(b) * Z.fore, E[1] + cos(b) * Z.fore]; }
    J.staff = C.staff * D; J.g = [J.wf[0] + C.sx, J.wf[1]];
    const R = (px, py, w, hh, a, at, x, y) => { const X = (px - at[0]) * w, Y = (py - at[1]) * hh; return [x + cos(a) * X - sin(a) * Y, y + sin(a) * X + cos(a) * Y]; };
    J.R = R; const hd = (px, py) => R(px, py, 60.4, 64.1, J.head, [.505, .93], N[0], N[1]); J.hatAt = hd(.594, .10);
    const ht = (px, py) => R(px, py, 195.3, 86.5, J.hat, HATP, J.hatAt[0], J.hatAt[1]); J.tip = ht(.08, .5); J.hairAt = hd(.20, .50); J.lockAt = hd(.12, .52); J.lockFAt = hd(.40, .66); J.lock2 = hd(.30, .44);
    J.grip = lerp(C.grip, clamp(1 - (-J.g[1] - 2) / (272 * cos(J.staff)), .24, .7), C.plant); J.hook = R(.60, .115, 70.4, 272, J.staff, [STAFFP[0], J.grip], J.g[0], J.g[1] + 2);
    return J;
  }
  /** Where every piece of cloth is fixed, and which way it leaves. */
  hang(J, W, s) { const down = PI / 2, a = x => s > 0 ? x : PI - x; return [{ tip: W(J.tip), hair: W(J.hairAt), hair2: W(J.lockAt), lock: W(J.lock2), lockF: W(J.lockFAt), cape: W([J.N[0] - 8, J.N[1] + 9]), sashA: W([J.W[0] - 11, J.W[1] + 1]), lining: W([J.N[0] - 6, J.N[1] + 16]), belt: W([J.W[0] + 6, J.W[1] + 2]), skF: W([J.W[0] + 12.5, J.W[1] + 3]), skB: W([J.W[0] - 12.5, J.W[1] + 3]) }, { tip: a(PI - .1 + J.hat), hair: a(down + .30 + J.head), hair2: a(down + .42 + J.head), lock: a(down + .16 + J.head), lockF: a(down + J.head * .5), cape: a(down + .16 + J.lean * .7), sashA: a(down + .35), lining: a(down + .1 + J.lean * .7), belt: a(down), skF: a(down - .0 + J.lean * .5), skB: a(down + J.lean * .5) }]; }
  cloth(h) {
    const J = this.J, s = J.s, W = (q) => this.world(q[0], q[1]), n = max(1, Math.round(h * 120)), k = h / n, g = this.ground - 3, side = s, T = this.t;
    const S = this.S, R = this.roots = this.roots || {}, [now, dir] = this.hang(J, W, s, T);
    const legs = [["hn", "kn", "an"], ["hf", "kf", "af"]].map(l => l.map(q => W(J[q])));
    // the skirt lies on her thighs: its front edge in front of the foremost, its back edge behind the last one
    const edge = (y, front) => { let e = front ? -1e9 : 1e9; for (const l of legs) for (let i = 0; i < 2; i++) { const [x0, y0] = l[i], [x1, y1] = l[i + 1]; if ((y - y0) * (y - y1) <= 0 && y0 !== y1) { const x = (x0 + (x1 - x0) * (y - y0) / (y1 - y0) - this.x) * s; e = front ? max(e, x + 11) : min(e, x - 11); } } return abs(e) > 1e8 ? e : clamp(e, -50, 64); };
    const hitF = (p, i) => { const e = edge(p[i + 1], true); if (e > -1e8 && (p[i] - this.x) * s < e) p[i] = lerp(p[i], this.x + e * s, .6); }, hitB = (p, i) => { const e = edge(p[i + 1], false); if (e < 1e8 && (p[i] - this.x) * s > e) p[i] = lerp(p[i], this.x + e * s, .6); };
    const back = (p, i, j) => { const X = (p[i] - this.x) * s, lim = J.N[0] - 6 + max(0, (p[i + 1] - this.y - J.N[1]) * .06); if (this.state !== "hurt" && X > lim && p[i + 1] > this.y + J.N[1] && p[i + 1] < this.y - 40) p[i] = lerp(p[i], this.x + lim * s, .25); };
    for (let q = 1; q <= n; q++) { const t = q / n; for (const [m, st] of Object.entries(S)) { const A = R[m] || now[m], x = lerp(A[0], now[m][0], t), y = lerp(A[1], now[m][1], t), gust = [this.wind[0] * (1 + .6 * sin(T * .9 + x * .004)), this.wind[1]]; st.step(k, x, y, dir[m], side, gust, T, g, m === "skF" ? hitF : m === "skB" ? hitB : BACK.has(m) ? back : null); } }
    for (const m in now) R[m] = now[m];
    this.toys(h, W, J, S);
  }
  /** The bell on her hat and the seed on her staff swing. */
  toys(h, W, J, S) {
    const p = S.tip.p, e = 2 * S.tip.n, ta = atan2(p[e - 1] - p[e - 3], p[e - 2] - p[e - 4]), bx = p[e - 2], pb = this.pb || bx, pv = (bx - pb) / h; this.pb = bx; this.bell.step(h, clamp(-(pv - (this.pbv ?? pv)) / h * .0006, -1.4, 1.4)); this.pbv = pv;
    const hk = W(J.hook), ph = this.ph || hk[0], hv = (hk[0] - ph) / h; this.ph = hk[0]; this.seed.step(h, clamp(-(hv - (this.phv ?? hv)) / h * .0009, -1.2, 1.2)); this.phv = hv;
  }
  // ---------- drawing, from the back to the front
  draw(g, bright = 1) {
    const J = this.J, f = J.s, s = J.s, S = this.S, { x: X, y: Y } = this, W = q => this.world(q[0], q[1]); g.sq = J.f; g.sqx = X; g.shade = this.shadeK; const C = this.tint || WHITE, F = this.tint || FAR;
    // a flat piece on a joint
    const part = (n, at, a, px, py, c = C, sx = 1, sy = 1) => { const P = g.parts[n], w = P.w - 2 * P.m, h = P.h - 2 * P.m; g.grid(n, 1, 1, (u, v, o) => { const x = (u - px) * w * sx, y = (v - py) * h * sy; o[0] = X + f * (at[0] + cos(a) * x - sin(a) * y); o[1] = Y + at[1] + sin(a) * x + cos(a) * y; }, c); };
    const rib = (n, st, o = {}) => g.ribbon(n, st.p, { flip: s < 0, c: C, ...o });
    const leg = (k, c) => { const q = [J["h" + k], J["k" + k], J["a" + k]].map(W), [h, n, a] = q, m = (p, r, t) => [lerp(p[0], r[0], t), lerp(p[1], r[1], t)], pts = [h, m(h, n, .5), m(h, n, .84), m(m(m(h, n, .92), m(n, a, .08), .5), n, .45), m(n, a, .16), m(n, a, .4), m(n, a, .74)].flat(), w = t => lerp(23, 14.5, ease(t * 1.1)) + 2 * sin(t * PI * 2.2) * (t > .5 ? -.5 : .3); g.ribbon("leg", pts, { width: t => (w(t) + 5.4) * 1.09, c, sub: 4, flip: s < 0 }); };
    // a soft boot: its shaft follows the shin, its sole the ground
    const boot = (n, k, c) => { const at = J["a" + k], a = J["r" + k], b = clamp(J["l" + k] - a, -.6 - .35 * min(1, abs(a)), .6 + .35 * min(1, abs(a))), P = g.parts[n], w = P.w - 2 * P.m, h = P.h - 2 * P.m; g.grid(n, 2, 7, (u, v, o) => { const t = a + b * ease((.62 - v) / .4), x = (u - .36) * w, y = (v - .60) * h; o[0] = X + f * (at[0] + cos(t) * x - sin(t) * y); o[1] = Y + at[1] + sin(t) * x + cos(t) * y; }, c); };
    // far arm with the staff
    part("staff", [J.g[0], J.g[1] + 2], J.staff, STAFFP[0], J.grip);
    const hk = W(J.hook), sa = this.seed.x * .8; g.put("seed", hk[0], hk[1], { a: sa * s, px: .43, py: .03, sx: s, c: C });
    part("glove_fist", J.ef, J.faf, .42, .09); part("sleeve", J.sf, J.uaf, .56, .12, F);
    // everything that streams behind her
    rib("lining", S.lining); rib("cape_back", S.cape); rib("sash_a", S.sashA);
    boot("s_boot", "f", F); leg("f", F); boot("s_boot_f", "f", F);
    rib("lock_b", S.hair2, { c: rgba(.90, .86, .95) }); rib("hair", S.hair);
    boot("s_boot", "n", C); leg("n", C); boot("s_boot_f", "n", C);
    // skirt: a cloth between its front and its back edge
    { const a = S.skB.p, b = S.skF.p, m = S.skB.n - 1, t = this.t; g.grid("skirt", 8, 8, (u, v, o) => { const q = clamp(v) * m, i = min(m - 1, q | 0), r = q - i, L = lerp(.36, .03, clamp(v)), Q = lerp(.70, .97, clamp(v)), w = (u - L) / (Q - L), k = sin(clamp(w) * PI); const x0 = lerp(a[2 * i], a[2 * i + 2], r), y0 = lerp(a[2 * i + 1], a[2 * i + 3], r), x1 = lerp(b[2 * i], b[2 * i + 2], r), y1 = lerp(b[2 * i + 1], b[2 * i + 3], r); o[0] = lerp(x0, x1, w); o[1] = lerp(y0, y1, w) + (v < 0 ? v * 76 : v > 1 ? (v - 1) * 76 : 0) + k * v * (3 + 1.6 * sin(t * 7 + u * 5)); }, C); }
    rib("belt_end", S.belt);
    part("torso", J.W, J.ch, .52, .905);
    // near arm
    const up = this.cur.ns < -95, hand = () => part(this.state === "move" && this.run > .4 ? "glove_fist" : "glove_open", J.en, J.fan, .42, .09); if (!up) hand(); part("sleeve", J.sn, J.uan, .56, .12);
    rib("lock_a", S.lock);
    // head, then the short cape over her shoulders, then the hat
    const hat = n => part(n, J.hatAt, J.hat, HATP[0], HATP[1]); hat("hat");
    const eye = this.state === "hurt" ? "hurt" : this.eye !== "calm" ? this.eye : this.cast < .4 || this.state === "guard" ? "fight" : this.blink < 0 ? "blink" : "calm"; part("head_" + eye, J.N, J.head, .505, .93);
    const fl = this.flap.x * D, P = g.parts.cape_front, cw = P.w - 2 * P.m, ch = P.h - 2 * P.m, w0 = this.t; g.grid("cape_front", 6, 6, (u, v, o) => { const x = (u - .83) * cw, y = (v - .16) * ch, d = clamp(hypot(x, y * .8) / 70), bk = clamp((.95 - u) / .5), a = J.ch * (1 - bk * .6) + (fl - .8) * d * (.2 + .8 * bk) + .05 * d * sin(w0 * 7.5 - d * 4) * (1 + fl * 4); o[0] = X + f * (J.N[0] - 1 + cos(a) * x - sin(a) * y); o[1] = Y + J.N[1] - 2 + sin(a) * x + cos(a) * y; }, C);
    { const w = g.parts.hat_tip.w; rib("hat_tip", S.tip, { width: t => w * (1.07 + .30 * sin(PI * clamp(t))) }); } const p = S.tip.p, e = 2 * S.tip.n; g.put("bell", lerp(p[e - 2], p[e - 4], .34), lerp(p[e - 1], p[e - 3], .34), { a: this.bell.x + (p[e - 2] - p[e - 4]) * -.02, px: .37, py: .04, sx: s, c: C }); hat("hat_front"); if (up) hand(); g.sq = 1;
  }
}
const BACK = new Set(["cape", "lining", "hair", "hair2", "lock"]), HATP = [.690, .539], STAFFP = [.225, .56];
