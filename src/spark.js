// The third hero, she of the lightning: her puppet. Walk, legs and balance are the ones of heroine.js; her coat, her braids, her hands and her gestures are her own.
// charge: 0 her hands rest, 1 they are lightning. joy: water is near, and she laughs.
import { rgba, WHITE } from "./gl.js?v=20270103021756";
import { Heroine, Strand, pose, limb } from "./heroine.js?v=20270103021756";
import { lerp, clamp, ease } from "./world.js?v=20270103021756";
const { sin, cos, PI, abs, min, max, atan2, random, floor } = Math, D = PI / 180, FAR = rgba(.80, .74, .86), NECK = [.56, .93];
const GUARD = pose({ hip: 100, hx: -6, lean: 12, chest: 4, head: -6, nx: -34, fx: 32, ns: -66, ne: 52, fs: -84, fe: 34 });
// she stands on her own lightning: arms wide, hands down
const FLY = pose({ hip: 122, lean: 8, chest: -4, head: -8, nx: 12, ny: 34, na: 34, fx: -16, fy: 12, fa: 44, ns: 58, ne: 14, fs: -58, fe: 12 });
const SWING = {
  side: { ns: [74, -92], ne: [96, 2], fs: [-64, 52], fe: [70, 40], lean: [-14, 22], hip: [0, -12], head: [4, -8] }, up: { ns: [10, -172], ne: [50, 4], fs: [20, -160], fe: [60, 8], lean: [26, -14], head: [10, -18], hip: [-24, 5] },
  down: { ns: [-184, -24], ne: [18, 4], fs: [-190, -38], fe: [18, 4], lean: [-16, 40], head: [-14, 10], hip: [8, -36] }, arc: { ns: [44, -136], ne: [80, 2], fs: [-50, 44], fe: [60, 30], lean: [16, -12], head: [4, -12] },
  low: { ns: [-150, -38], ne: [40, 2], fs: [40, 64], fe: [30, 20], lean: [-6, 36], hip: [0, -34], head: [0, -14] }, whirl: { ns: [104, 104], ne: [2, 2], fs: [-104, -104], fe: [2, 2], lean: [0, -6], head: [0, -12] } };
// where the wrist lies in each picture of a hand
const W0 = { open: [.58, .49], fist: [.50, .55], spread: [.48, .48], claw: [.48, .51], point: [.48, .48] }, W1 = { open: [.52, .535], fist: [.49, .66], spread: [.50, .505], claw: [.535, .57], point: [.55, .51] };
const HAND = { side: "spread", up: "claw", down: "fist", arc: "point", low: "spread", whirl: "spread" };

export class Spark extends Heroine {
  constructor() {
    super(); this.both = true; this.swing = SWING; this.size = { torso: 76, up: 37, fore: 45, sh: 11 }; this.charge = this.joy = this.hold = 0; const S = this.S = {};
    const braid = (phase, rest) => new Strand({ wind: [-50, 120], bend: 24, n: 12, len: 118, grav: 330, drag: 4.4, damp: .982, flap: .42, pace: 6.2, stiff: i => i < 3 ? .12 : .034, rest: i => rest + 34 * sin(i * .72 - .4 + phase * .3), phase });
    S.brA = braid(0, 20); S.brB = braid(2.3, 6);
    const rib = (len, phase) => new Strand({ wind: [-90, 120], bend: 17, n: 7, len, grav: 300, drag: 6.4, damp: .97, flap: .6, pace: 8.6, stiff: i => i < 2 ? .08 : 0, rest: i => 12, phase });
    S.raA = rib(70, 1); S.raB = rib(44, 3.2); S.rbA = rib(66, 4.4); S.rbB = rib(42, 5.6);
    S.lock = new Strand({ wind: [-40, 50], bend: 26, n: 5, len: 40, grav: 640, drag: 4, damp: .965, flap: .34, pace: 7.8, stiff: i => i < 3 ? .14 : .02, rest: i => 6, phase: 5 });
    const coat = o => new Strand({ bend: 17, n: 9, grav: 760, drag: 4.4, damp: .972, flap: .28, pace: 5.8, ...o });
    S.cape = coat({ wind: [-30, 84], len: 142, stiff: i => i < 3 ? .10 : .008, rest: i => 13, phase: .6 });      // the back edge of the coat
    S.coF = coat({ wind: [-24, 44], len: 134, stiff: i => i < 4 ? .12 : .02, rest: i => 1, phase: 1.5, flap: .22, drag: 3.5 });      // its open front edge
    S.lining = coat({ wind: [-40, 80], len: 128, stiff: i => i < 3 ? .10 : .01, rest: i => 5, phase: 2.5, flap: .34 });
    S.far = coat({ wind: [-52, 52], len: 128, stiff: i => i < 3 ? .12 : .02, rest: i => -9, phase: 3.4 });
    S.skF = new Strand({ wind: [-58, 58], bend: 24, n: 6, len: 50, grav: 950, drag: 2.5, damp: .955, flap: .15, pace: 7, stiff: i => .13, rest: i => -11, phase: 2 });
    S.skB = new Strand({ wind: [-58, 58], bend: 24, n: 6, len: 50, grav: 950, drag: 2.8, damp: .955, flap: .20, pace: 7, stiff: i => .12, rest: i => 12, phase: 0 });
  }
  magic(kind) { super.magic(kind); this.charge = 1.25; }
  step(h) {
    this.charge = this.hold ? 1 : max(0, this.charge - h * 1.1); const q = clamp(this.charge), S = this.S; if (this.state === "glide") this.charge = max(this.charge, .8);
    // lightning in her hands lifts her hair
    for (const m of ["brA", "brB"]) { S[m].grav = lerp(330, -520, q); S[m].flap = lerp(.42, .7, q); } for (const m of ["raA", "raB", "rbA", "rbB"]) S[m].grav = lerp(300, -260, q); if (this.joy) this.charge = max(this.charge, .6); super.step(h);
    // the ribbons stay on their knots, however fast she is
    for (const [b, L] of [["brA", ["raA", "raB"]], ["brB", ["rbA", "rbB"]]]) { const p = S[b].p, e = 2 * S[b].n - 2; for (const k of L) { const q = S[k], X = p[e] - q.p[0], Y = p[e + 1] - q.p[1]; for (let i = 0; i < 2 * q.n; i += 2) { q.p[i] += X; q.o[i] += X; q.p[i + 1] += Y; q.o[i + 1] += Y; } } }
  }
  own(A, s) {
    const t = this.t;
    if (s === "move") { const r = min(1, this.run), m = lerp(3, 8, r); A.fs = m - (A.ns - m); A.fe = A.ne; A.hx += 2 * r; if (this.joy) { A.head -= 6; A.hip += 3; } }
    else if (s === "idle") {
      const b = sin(t * 2.1), w = this.idleT % 13; A.ns = 20 + b * 2; A.ne = 10 + b * 2; A.fs = -24 - b * 1.6; A.fe = 8 + b * 2; A.nx = -17; A.fx = 21; A.hip = 127 + b * .8; A.hx = 2; A.lean = -2 - b * .5; A.chest = -3; A.head = -1 + b * .7;
      const e = this.play = this.joy ? 0 : ease((w - 7.6) / .4) * ease((11.4 - w) / .4);
      if (e > 0) { const q = sin(t * 3); A.ns = lerp(A.ns, -34 + 4 * q, e); A.ne = lerp(A.ne, 78 + 6 * q, e); A.fs = lerp(A.fs, -40, e); A.fe = lerp(A.fe, 52 - 5 * q, e); A.head += 9 * e; if (e > .5) this.charge = max(this.charge, .5); }      // a spark jumps from hand to hand
      if (this.joy) { const j = abs(sin(t * 7)); A.hip += 5 * j; A.ns = 138 + 12 * sin(t * 9); A.ne = 14 - 10 * sin(t * 9); A.fs = -128 + 12 * sin(t * 9); A.fe = 8 + 10 * sin(t * 9); A.head = -12 + 4 * sin(t * 7); A.lean = -6; A.na = A.fa = 10 * j; }      // water!
    } else if (s === "glide") { Object.assign(A, FLY); const q = sin(t * 4.2); A.lean += clamp(abs(this.vx) * .03, 0, 14) - 2 * q; A.ns += 8 * q; A.fs += 8 * q; A.nx += 3 * q; A.fx -= 3 * q; }
    else if (s === "guard") { Object.assign(A, GUARD); A.lean += sin(t * 5); this.charge = max(this.charge, .5); } else if (s === "air") { A.fs -= 8; A.fe -= 6; A.ns += 8; }
    if (s !== "idle") this.play = 0;
  }
  hang(J, W, s) {
    const down = PI / 2, a = x => s > 0 ? x : PI - x, R = J.R, hd = (px, py) => R(px, py, 57, 60, J.head, NECK, J.N[0], J.N[1]), N = J.N, ch = J.ch, sh = (x, y) => [N[0] + cos(ch) * x - sin(ch) * y, N[1] + sin(ch) * x + cos(ch) * y];
    const end = k => { const p = this.S[k].p, e = 2 * this.S[k].n; return p[e - 1] ? [[p[e - 2], p[e - 1]], atan2(p[e - 1] - p[e - 3], p[e - 2] - p[e - 4])] : [W(hd(.2, .8)), a(down + 1)]; }, [ea, da] = end("brA"), [eb, db] = end("brB"), back = J.lean * .7;
    return [{ brA: W(hd(.24, .60)), brB: W(hd(.30, .72)), raA: ea, raB: ea, rbA: eb, rbB: eb, lock: W(hd(.60, .30)), cape: W(sh(-19, 10)), coF: W(sh(4, 13)), lining: W(sh(-8, 14)), far: W(sh(15, 12)), skF: W([J.W[0] + 13, J.W[1] - 4]), skB: W([J.W[0] - 13, J.W[1] - 4]) },
      { brA: a(down + .62 + J.head + .14 * sin(this.t * 1.7)), brB: a(down + .38 + J.head + .12 * sin(this.t * 1.5 + 1)), raA: da + .3 * s, raB: da - .35 * s, rbA: db + .3 * s, rbB: db - .35 * s, lock: a(down + J.head * .6), cape: a(down + .20 + back), coF: a(down + .02 + J.lean * .4), lining: a(down + .12 + back), far: a(down - .10 + J.lean * .5), skF: a(down - .08 + J.lean * .5), skB: a(down + .08 + J.lean * .5) }];
  }
  toys() {}
  /** Where a hand is in the world: k n the near one, f the far one; o: so far past the wrist. */
  palm(k, o = 14) { const J = this.J, b = J["fa" + k], w = J["w" + k]; return this.world(w[0] - sin(b) * o, w[1] + cos(b) * o); }
  draw(g) {
    const J = this.J, f = J.s, S = this.S, { x: X, y: Y } = this, C = this.tint || WHITE, F = this.tint || FAR, t = this.t; g.sq = J.f; g.sqx = X; g.shade = this.shadeK * .55;
    const part = (n, at, a, px, py, c = C) => { const P = g.parts[n], w = P.w - 2 * P.m, h = P.h - 2 * P.m; g.grid(n, 1, 1, (u, v, o) => { const x = (u - px) * w, y = (v - py) * h; o[0] = X + f * (at[0] + cos(a) * x - sin(a) * y); o[1] = Y + at[1] + sin(a) * x + cos(a) * y; }, c); };
    const rib = (n, st, o = {}) => g.ribbon(n, st.p, { flip: f < 0, c: C, ...o });
    // a cloth between two moving edges; l, r: where its edges are in the picture, above and below
    const sheet = (n, A, B, len, l, r, c, wave) => { const a = A.p, b = B.p, m = A.n - 1; g.grid(n, 7, 9, (u, v, o) => { const q = clamp(v) * m, i = min(m - 1, floor(q)), z = q - i, L = lerp(l[0], l[1], clamp(v)), Q = lerp(r[0], r[1], clamp(v)), w = (u - L) / (Q - L), k = sin(clamp(w) * PI), at = (p, d) => lerp(p[2 * i + d], p[2 * i + 2 + d], z); o[0] = lerp(at(a, 0), at(b, 0), w); o[1] = lerp(at(a, 1), at(b, 1), w) + (v < 0 ? v * len : v > 1 ? (v - 1) * len : 0) + k * v * wave * (1 + .5 * sin(t * 7 + u * 5)); }, c); };
    const q = this.charge, cast = this.cast < .5, lit = q > .25 || (q > .02 && sin(t * 70) > 0), rest = this.state === "guard" ? "spread" : this.state === "glide" ? "spread" : this.play > .3 || this.hold ? "claw" : this.joy ? "spread" : this.state === "move" && this.run > .4 ? "fist" : this.state === "air" ? "spread" : "open", hand = cast ? HAND[this.kind] : rest;
    const arm = (k, c) => { const L = lit ? W1[hand] : W0[hand], e = J["e" + k], b = J["fa" + k], m = [e[0] - sin(b) * 9, e[1] + cos(b) * 9]; part("t_cuff", m, b, .5, .5, c); part((lit ? "l_" : "h_") + hand, J["w" + k], b, L[0], L[1], lit ? WHITE : c); part("t_rim", m, b, .5, .5, c); part("t_sleeve", J["s" + k], J["ua" + k] - .17, .62, .17, c); };
    const tail = (b, r1, r2, c) => { rib("t_braid", S[b], { c, sub: 4 }); rib("t_rib_a", S[r1]); rib("t_rib_b", S[r2]); const p = S[b].p, e = 2 * S[b].n; g.put("t_knot", p[e - 2], p[e - 1], { a: atan2(p[e - 1] - p[e - 3], p[e - 2] - p[e - 4]) }); };
    tail("brB", "rbA", "rbB", rgba(.88, .84, .94)); arm("f", F);
    rib("t_front", S.lining, { c: rgba(.55, .47, .66), width: s => 26 + 46 * s ** .7 }); rib("t_far", S.far, { width: s => 22 + 22 * s });
    limb(this, g, "f", F, LEGS); limb(this, g, "n", C, LEGS);
    sheet("t_skirt", S.skB, S.skF, 50, [.24, .02], [.78, .98], C, 3); part("t_torso", J.W, J.ch, .54, .93);
    part("t_collar", J.N, J.ch, .52, .50); part("t_head_" + this.look2(), J.N, J.head, NECK[0], NECK[1]); rib("t_lock", S.lock);
    sheet("t_coat", S.cape, S.coF, 138, [.40, .02], [.76, .98], C, 4);
    arm("n", C); part("t_collar_n", J.N, J.ch, .52, .50); tail("brA", "raA", "raB", C); g.sq = 1; if (lit) this.crackle(g, q);
  }
  look2() { return this.state === "hurt" ? "hurt" : this.eye !== "calm" ? this.eye : this.joy ? "laugh" : this.cast < .6 || this.state === "guard" ? "fight" : this.play > .4 ? "smile" : this.blink < 0 ? "blink" : "calm"; }
  /** Small bolts that jump around her hands, new ones twenty times a second. */
  crackle(g, q) {
    if (!g.parts.z_s1) return; g.shade = window.G?.crew?.spark?.air?.lit ? 2 : 0; const n = floor(this.t * 20), R = i => { const v = sin(n * 12.9898 + i * 78.233) * 43758.5453; return v - floor(v); }; let i = 0;
    for (const k of ["f", "n"]) { const p = this.palm(k); for (let j = 0; j < 3; j++) { const a = R(i++) * 6.28, d = 8 + 26 * R(i++), s = (.5 + .6 * R(i++)) * min(1, .4 + q); g.put("z_s" + (1 + floor(R(i++) * 4)), p[0] + cos(a) * d, p[1] + sin(a) * d, { a: a + R(i++), sx: s, sy: s }); } }
    if (this.play > .5) { const a = this.palm("n", 22), b = this.palm("f", 22), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, P = g.parts.z_long1; g.put("z_long" + (1 + n % 3), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { a: atan2(dy, dx), sx: l / (P.w - 2 * P.m), sy: .5 * (n % 2 ? 1 : -1) }); } g.shade = 0;
  }
}
const LEGS = { leg: "t_leg", boot: "t_boot", at: [.325, .545], up: .58 };
