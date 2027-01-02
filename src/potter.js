// The second hero, the potter: his puppet. The walk, the legs and the balance are the ones of heroine.js; his body, his clothes and his gestures are his own.
import { rgba, WHITE } from "./gl.js?v=20270103021756";
import { Heroine, Strand, Spring, pose, limb, arm as whole } from "./heroine.js?v=20270103021756";
import { lerp, clamp, ease } from "./world.js?v=20270103021756";
const { sin, cos, PI, abs, min, max, hypot } = Math, D = PI / 180, FAR = rgba(.80, .74, .86);
const GUARD = pose({ hip: 98, hx: -6, lean: 14, chest: 4, head: -8, nx: -34, fx: 32, ns: -58, ne: 74, fs: -74, fe: 60 });
const SURF = pose({ hip: 98, hx: -2, lean: 6, chest: 2, head: -4, nx: -27, ny: 0, na: 0, fx: 27, fy: 0, fa: 0, ns: 70, ne: 24, fs: -72, fe: 20 });
// both hands are free: he punches, tears the ground up and slams it down
const SWING = {
  side: { ns: [64, -90], ne: [78, 3], fs: [-70, 34], fe: [40, 66], lean: [-12, 18], hip: [0, -10] }, up: { ns: [-14, -166], ne: [34, 8], fs: [-6, -158], fe: [40, 10], lean: [30, -10], head: [8, -14], hip: [-26, 4] },
  down: { ns: [-176, -36], ne: [16, 8], fs: [-184, -46], fe: [16, 8], lean: [-12, 38], head: [-8, 6], hip: [6, -30] }, arc: { ns: [50, -128], ne: [60, 4], fs: [-40, 20], fe: [50, 50], lean: [12, -8], head: [4, -8] },
  low: { ns: [70, -34], ne: [30, 6], fs: [40, -52], fe: [30, 6], lean: [0, 34], hip: [0, -30], head: [0, -12] }, whirl: { ns: [95, 95], ne: [5, 5], fs: [-95, -95], fe: [5, 5], lean: [0, 0] } };

export class Potter extends Heroine {
  constructor() {
    super(); this.both = true; this.swing = SWING; this.size = { torso: 88, up: 45, fore: 47, sh: 12 }; this.plates = 0; this.popT = 0; const S = this.S = {};
    S.ribA = new Strand({ wind: [-70, 110], bend: 28, n: 9, len: 94, grav: 420, drag: 6.4, damp: .97, flap: .52, pace: 8.2, stiff: i => i < 2 ? .10 : 0, rest: i => 16, phase: 1 });
    S.ribB = new Strand({ wind: [-60, 100], bend: 30, n: 7, len: 68, grav: 460, drag: 6.0, damp: .97, flap: .46, pace: 9.1, stiff: i => i < 2 ? .10 : 0, rest: i => 6, phase: 3.1 });
    S.tail = new Strand({ wind: [-60, 90], bend: 26, n: 5, len: 46, grav: 700, drag: 4.2, damp: .965, flap: .30, pace: 7.6, stiff: i => i < 2 ? .30 : .05, rest: i => 10, phase: 2 });
    S.lock = new Strand({ wind: [-40, 40], bend: 26, n: 4, len: 17, grav: 700, drag: 3.6, damp: .96, flap: .26, pace: 7.8, stiff: i => .16, rest: i => 0, phase: 5 });
    S.cape = new Strand({ wind: [-40, 74], bend: 18, n: 7, len: 88, grav: 900, drag: 3.9, damp: .97, flap: .30, pace: 6.2, stiff: i => i < 3 ? .10 : .01, rest: i => 6, phase: .6 });
    S.skF = new Strand({ wind: [-58, 58], bend: 24, n: 6, len: 54, grav: 950, drag: 2.5, damp: .955, flap: .15, pace: 7, stiff: i => .13, rest: i => -11, phase: 2 });
    S.skB = new Strand({ wind: [-58, 58], bend: 24, n: 6, len: 54, grav: 950, drag: 2.8, damp: .955, flap: .20, pace: 7, stiff: i => .12, rest: i => 13, phase: 0 });
    this.potS = new Spring(95, 3.4); this.hem = new Spring(120, 9);
  }
  /** His own way of standing, running and holding his hands (there is no staff in them). */
  own(A, s) {
    const t = this.t;
    if (s === "move") { const r = min(1, this.run), m = lerp(4, 8, r); A.fs = m - (A.ns - m); A.fe = A.ne; A.lean *= .86; A.hx += 2 * r; }
    else if (s === "idle") {
      const b = sin(t * 2.1), w = this.idleT % 13; A.ns = 9 + b * 1.6; A.ne = 17 + b * 2; A.fs = -9 - b * 1.4; A.fe = 20 + b * 2; A.nx = -13; A.fx = 18; A.lean = -1.5 - b * .5; A.chest = -3; A.head = 2;
      if (w > 8.6 && w < 11.4) { const e = ease((w - 8.6) / .4) * ease((11.4 - w) / .4), q = sin(t * 11); A.fs = lerp(A.fs, -46, e); A.fe = lerp(A.fe, 116 + 5 * q, e); A.head += (7 + 2 * q) * e; }   // rubs clay off his nose
    } else if (s === "glide") { Object.assign(A, SURF); const q = sin(t * 3.4), v = clamp(abs(this.vx) * .02, 0, 12); A.lean += v - 2 * q; A.ns += 7 * q; A.fs += 7 * q; A.hip += 2 * q; }
    else if (s === "guard") { Object.assign(A, GUARD); A.lean += sin(t * 5); }
    else if (s === "air") A.fe += 14;
  }
  hang(J, W, s) {
    const down = PI / 2, a = x => s > 0 ? x : PI - x, R = J.R, k = .56, arm = [lerp(J.sn[0], J.en[0], k) - 8, lerp(J.sn[1], J.en[1], k)], hd = (px, py) => R(px, py, 59, 63.6, J.head, NECK, J.N[0], J.N[1]);
    return [{ ribA: W(arm), ribB: W([arm[0] + 1, arm[1] + 3]), tail: W(hd(.10, .50)), lock: W(hd(.70, .20)), cape: W([J.N[0] - 14, J.N[1] + 10]), skF: W([J.W[0] + 15, J.W[1] - 4]), skB: W([J.W[0] - 16, J.W[1] - 4]) },
      { ribA: a(down + .7), ribB: a(down + .5), tail: a(down + .55 + J.head), lock: a(down - .1 + J.head * .6), cape: a(down + .20 + J.lean * .7), skF: a(down - .08 + J.lean * .5), skB: a(down + .10 + J.lean * .5) }];
  }
  toys(h, W, J) { const q = W([J.W[0] + 13, J.W[1]]), x = this.pq ?? q[0], v = (q[0] - x) / h; this.pq = q[0]; this.potS.step(h, clamp(-(v - (this.pqv ?? v)) / h * .0008, -1.1, 1.1)); this.pqv = v; this.hem.step(h, clamp(-this.vy * .00055, -.35, .30) * -1); this.popT = this.state === "glide" ? min(1, this.popT + h * 7) : 0; }
  draw(g) {
    const J = this.J, f = J.s, S = this.S, { x: X, y: Y } = this, C = this.tint || WHITE, F = this.tint || FAR, t = this.t; g.sq = J.f; g.sqx = X; g.shade = this.shadeK;
    const part = (n, at, a, px, py, c = C, k = 1, m = 1) => { const P = g.parts[n], w = (P.w - 2 * P.m) * k, h = (P.h - 2 * P.m) * k; g.grid(n, 1, 1, (u, v, o) => { const x = (u - px) * w * m, y = (v - py) * h; o[0] = X + f * (at[0] + cos(a) * x - sin(a) * y); o[1] = Y + at[1] + sin(a) * x + cos(a) * y; }, c); };
    const rib = (n, st, o = {}) => g.ribbon(n, st.p, { flip: f < 0, c: C, ...o }), pl = this.plates;
    if (this.popT) part("slab", [0, 14], 0, .5, .30, C, .4 + .6 * ease(this.popT));
    // a hand: open when he rests, flat when he throws, a fist for everything else
    const push = this.cast < .36 && (this.kind === "arc" || this.kind === "low" || this.kind === "up"), fist = this.cast < .4 || this.state === "guard" || (this.state === "idle" && this.idleT % 13 < 8.4) || (this.state === "move" && this.run > .4), hand = push ? "push" : fist ? "fist" : "open";
    const arm = (k, c, bare) => { whole(this, g, k, "p_a_" + (bare ? "bare_" : "ribbon_") + hand, c); if (pl > 0) part("aforearm", J["e" + k], J["fa" + k], .5, .02, c); };
    const leg = (k, c) => { limb(this, g, k, c, LEGS); if (pl > 2) { const n = J["k" + k], a = J["a" + k]; part("aknee", n, -Math.atan2(a[0] - n[0], a[1] - n[1]), .42, .45, c); } };
    arm("f", F, true); rib("p_back", S.cape, { c: rgba(.82, .74, .82), width: s => 16 + 50 * s ** .7 });
    leg("f", F); leg("n", C);
    { const a = S.skB.p, b = S.skF.p, m = S.skB.n - 1; g.grid("p_skirt", 8, 7, (u, v, o) => { const q = clamp(v) * m, i = min(m - 1, q | 0), r = q - i, L = lerp(.24, .02, clamp(v)), Q = lerp(.80, .98, clamp(v)), w = (u - L) / (Q - L), k = sin(clamp(w) * PI), x0 = lerp(a[2 * i], a[2 * i + 2], r), y0 = lerp(a[2 * i + 1], a[2 * i + 3], r), x1 = lerp(b[2 * i], b[2 * i + 2], r), y1 = lerp(b[2 * i + 1], b[2 * i + 3], r); o[0] = lerp(x0, x1, w); o[1] = lerp(y0, y1, w) + (v < 0 ? v * 54 : v > 1 ? (v - 1) * 54 : 0) + k * v * (3 + 1.4 * sin(t * 7 + u * 5)); }, C); }
    part("p_torso", J.W, J.ch, .52, .93);
    part("p_pot", [J.W[0] + 12, J.W[1] - 2], this.potS.x + J.lean * .2, .5, .03);
    if (pl > 1) part("achest", [J.N[0] + 3, J.N[1] + 36], J.ch, .5, .3);
    rib("p_tail", S.tail); const eye = this.state === "hurt" ? "hurt" : this.eye !== "calm" ? this.eye : this.cast < .4 || this.state === "guard" ? "fight" : this.blink < 0 ? "blink" : "calm";
        part("p_head_" + eye, J.N, J.head, NECK[0], NECK[1]); rib("p_lock", S.lock); rib("ribbon_b", S.ribB); rib("ribbon_a", S.ribA); arm("n", C);
    // the poncho lies on his shoulders: its hem swings, and a lifted arm lifts it
    { const P = g.parts.poncho, w = P.w - 2 * P.m, h = P.h - 2 * P.m, fl = this.flap.x * D, hm = this.hem.x, la = clamp(-this.cur.ns / 150), lf = clamp(-this.cur.fs / 150), up = ease((-this.cur.ns - 35) / 55); g.grid("poncho", 8, 6, (u, v, o) => { const x = (u - .53) * w, y = (v - .12) * h * (1 - .42 * up * ease((u - .30) / .45) * clamp(v)), d = clamp(hypot(x, y * .9) / 66), bk = clamp((.55 - u) / .5), fr = clamp((u - .5) / .5), a = J.ch + (fl * .7 * bk + hm * (bk - fr) + .05 * sin(t * 6.5 - d * 4 + u * 3) * (1 + fl * 3)) * d - (la * .12 + lf * .16) * fr * d; o[0] = X + f * (J.N[0] + cos(a) * x * (1 - .10 * d * (la + lf)) - sin(a) * y); o[1] = Y + J.N[1] - 1 + sin(a) * x + cos(a) * y; }, C); }
    if (pl > 0) part("ashoulder", [J.sn[0] - 6, J.sn[1] + 2], J.ch - .1, .5, .45);
    g.sq = 1;
  }
}
const NECK = [.55, .95];
const LEGS = { leg: "p_leg", boot: "p_boot", at: [.305, .47], up: .52 };
