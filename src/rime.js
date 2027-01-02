// The fifth hero, the ice thief: her puppet. Walk, legs and balance come from heroine.js, the blade that is part of the arm from narin.js. She is the opposite of a dancer: low, quick, both hands busy, and never bored without her coin.
import { rgba, WHITE } from "./gl.js?v=20270103021756"; import { Strand, pose, limb, arm as whole } from "./heroine.js?v=20270103021756"; import { Narin, dance } from "./narin.js?v=20270103021756"; import { lerp, clamp, ease } from "./world.js?v=20270103021756";
const { sin, cos, PI, abs, min, max, atan2, floor, sign } = Math, D = PI / 180, FAR = rgba(.86, .82, .90), NECK = [.58, .90], HEAD = [47, 51.3], INK = rgba(.145, .092, .11), ICE = rgba(.55, .79, .87), PALE = rgba(.88, .95, .97);
const LOW = { hip: 88, hx: 8, nx: 52, ny: 0, na: 0, fx: -54, fy: 0, fa: 34 };
const MOVES = {
  side: [
    // the cut from behind her back, low and short
    dance(.42, .26, [], [[0, { ns: 62, ne: 30, blade: 150, lean: 8, fs: -50, fe: 60, head: -4 }], [.10, { ns: -84, ne: 6, blade: 6, lean: 24, fs: 70, fe: 20, head: -14, chest: 5, ...LOW }], [.20, { ns: -112, ne: 30, blade: -50, lean: 24, fs: 84, fe: 24, head: -14 }], [.42, { ns: 6, ne: 50, blade: -10, lean: 8, fs: 20, fe: 40, head: -2 }]]),
    // and back again, with the back of the hand
    dance(.42, .26, [], [[0, { ns: -116, ne: 70, blade: -150, lean: 12, fs: -20, fe: 40, head: -6 }], [.10, { ns: -66, ne: 2, blade: 24, lean: 25, fs: 60, fe: 30, head: -14, chest: -5, ...LOW }], [.20, { ns: -30, ne: 4, blade: 70, lean: 22, fs: 74, fe: 20 }], [.42, { ns: 10, ne: 46, blade: -10, lean: 8, fs: 20, fe: 40, head: -2 }]]),
    // the other hand: an ice blade out of the strap, thrown from the hip
    dance(.46, .26, [], [[0, { fs: 8, fe: 20, ns: 30, ne: 40, blade: 120, lean: -4, head: -2 }], [.07, { fs: -30, fe: 110, lean: -8 }], [.15, { fs: -94, fe: 2, lean: 20, chest: 8, head: -12, ns: 74, ne: 20, blade: 150, ...LOW }], [.28, { fs: -98, fe: 4, lean: 20 }], [.46, { fs: -10, fe: 50, ns: 6, ne: 50, blade: 30, lean: 6, head: 0 }]])],
  up: [dance(.50, .36, [], [[0, { ns: 30, ne: 20, blade: 100, fs: -10, fe: 40, lean: 24, head: 6, hip: 84, nx: 20, fx: -20 }], [.13, { ns: -160, ne: 4, blade: -84, fs: 50, fe: 20, lean: -8, head: -20, hip: 134, nx: 14, ny: 44, na: 40, fx: -6, fa: 24 }], [.30, { ns: -176, ne: 8, blade: -110, lean: -10, head: -20, hip: 133 }], [.50, { ns: 0, ne: 50, blade: -20, lean: 4, fs: 10, fe: 40, head: 0, hip: 118, ny: 0, na: 0 }]])],
  down: [dance(.54, .40, [], [[0, { ns: -150, ne: 50, blade: -60, fs: -120, fe: 30, lean: -10, head: -8, hip: 130 }], [.12, { ns: -40, ne: 6, blade: 86, fs: 96, fe: 10, lean: 34, head: -6, hip: 62, nx: 38, fx: -36, fa: 54 }], [.32, { ns: -38, ne: 8, blade: 88, fs: 104, fe: 4, lean: 34, head: -14, hip: 61 }], [.54, { ns: 4, ne: 50, blade: 0, fs: 10, fe: 40, lean: 4, head: 0, hip: 116, nx: 4, fx: -4, fa: 0 }]])],
  arc: [dance(.48, .32, [.02], [[0, { ns: 50, ne: 10, blade: 130, fs: -20, fe: 50, lean: 14, hip: 96 }], [.16, { ns: -110, ne: 4, blade: -20, fs: -100, fe: 6, lean: 6, head: -12, hip: 124, nx: 34, fx: -26, fa: 18 }], [.28, { ns: -150, ne: 8, blade: -80, fs: -130, fe: 6, lean: -12, head: -18 }], [.48, { ns: 0, ne: 50, blade: -20, fs: 10, fe: 40, lean: 4, head: 0 }]])],
  low: [dance(.50, .36, [], [[0, { ns: -90, ne: 60, blade: -60, fs: 20, fe: 20, lean: 6 }], [.12, { ns: -40, ne: 2, blade: 20, fs: 120, fe: 0, lean: 36, head: -26, hip: 58, hx: 4, nx: 74, fx: -58, fa: 50 }], [.30, { ns: -20, ne: 4, blade: 60, fs: 128, fe: -4, lean: 35, head: -26, hip: 58 }], [.50, { ns: 4, ne: 50, blade: 0, fs: 10, fe: 40, lean: 6, head: 0, hip: 116, hx: 0, nx: 6, fx: -4, fa: 0 }]])],
  whirl: [dance(.72, .58, [.03, .28], [[0, { ns: 60, ne: 20, blade: 120, fs: -40, fe: 40, lean: 10, hip: 96 }], [.12, { ns: -92, ne: 2, blade: 0, fs: 92, fe: 2, lean: 8, head: -10, hip: 104, nx: 26, fx: -22, fa: 30 }], [.50, { ns: -98, ne: 2, blade: -10, fs: 98, fe: 2, lean: 10, head: -12, hip: 100 }], [.72, { ns: 4, ne: 50, blade: 0, fs: 10, fe: 40, lean: 5, head: 0, hip: 117, nx: 4, fx: -4, fa: 0 }]])],
  bow: [dance(1.0, .8, [], [[0, { ns: -10, ne: 90, blade: -20, fs: -20, fe: 60, lean: 0 }], [.3, { ns: 40, ne: 30, blade: 160, fs: -60, fe: 30, lean: 16, head: 4 }], [.7, { ns: 40, ne: 30, blade: 160, fs: -60, fe: 30, lean: 16, head: 4 }], [1.0, { ns: -10, ne: 90, blade: -20, fs: -20, fe: 60, lean: 0, head: 0 }]])] };
const GUARD = pose({ hip: 100, hx: -6, lean: 4, chest: -3, head: -8, nx: 30, fx: -32, fa: 12, ns: -70, ne: 60, fs: -60, fe: 74 });
// she rides her own ice: sideways on it, low, arms wide
const RIDE = pose({ hip: 96, lean: 12, chest: 4, head: -12, nx: 40, ny: 0, na: 0, fx: -34, fy: 2, fa: 12, ns: 62, ne: 14, fs: -84, fe: 16 });
const FLIP = .62;      // how long her coin is in the air

/** Down on the ice: one leg stretched out in front, the other folded under her, the dagger dragged behind. */
const GLIDE_LOW = { hip: 64, hx: -12, nx: 84, ny: 4, na: -14, fx: -18, fy: 0, fa: 30, lean: -20, head: 12 }, SLIDE = dance(.66, .5, [], [[0, { ns: 40, ne: 20, blade: -40, fs: -30, fe: 30, lean: 10 }], [.08, { ns: 96, ne: 8, blade: 160, fs: -58, fe: 24, chest: -5, ...GLIDE_LOW }], [.5, { ns: 104, ne: 4, blade: 168, fs: -66, fe: 18, chest: -5, ...GLIDE_LOW }], [.66, { ns: 20, ne: 60, blade: -20, fs: -14, fe: 60, lean: 6 }]]);
export class Rime extends Narin {
  slide() { this.now = SLIDE; this.at = 0; }
  constructor() {
    super(); this.size = { torso: 78, up: 41, fore: 40, sh: 18 }; this.blade = -20; const S = this.S = {}, coat = o => new Strand({ bend: 18, n: 9, grav: 700, drag: 4.4, damp: .973, flap: .34, pace: 5.9, ...o }), hair = (len, phase, rest) => new Strand({ wind: [-70, 80], bend: 20, n: 6, len, grav: 520, drag: 4.6, damp: .97, flap: .42, pace: 7.6, stiff: i => i < 2 ? .22 : .03, rest: () => rest, phase });
    S.cape = coat({ wind: [-36, 92], len: 126, stiff: i => i < 3 ? .10 : .01, rest: () => 12, phase: .6 }); S.lining = coat({ wind: [-36, 84], len: 108, stiff: i => i < 3 ? .10 : .01, rest: () => 4, phase: 2.5 });
    S.front = coat({ wind: [-30, 70], len: 118, stiff: i => i < 3 ? .12 : .02, rest: () => 8, phase: 1.5 }); S.far = coat({ wind: [-50, 54], len: 114, stiff: i => i < 3 ? .12 : .02, rest: () => -8, phase: 3.4 });
    const sash = (len, phase) => new Strand({ wind: [-90, 120], bend: 24, n: 8, len, grav: 460, drag: 5.8, damp: .97, flap: .52, pace: 8, stiff: i => i < 2 ? .05 : 0, rest: () => 12, phase }); S.sashA = sash(66, 1); S.sashB = sash(46, 3.1);
    S.bob = hair(36, 1, 0);   // never drawn: how this one swings, the back of her hair swings
  }
  get moves() { return MOVES; } get inks() { return [INK, ICE, PALE]; } get reach() { return 54; }
  loft() { this.rise = 0; }
  own(A, s) {
    const t = this.t, b = sin(t * 2.1); let want = -20, fh = 0; this.coin = -1;
    if (s === "idle") {
      // one hip out, the dagger at her shoulder, the coin goes up and comes down
      const w = this.idleT % 9; Object.assign(A, { hip: 123 + b * .8, hx: -5, lean: -4 - b * .5, chest: 3 + b * .5, head: 1 + b * .7, nx: -16, na: 0, fx: 22, fa: 0, ns: 16 + b * 1.5, ne: 132 + b * 2, fs: -14 + b, fe: 78 }); want = -58 + b * 3; fh = -8; this.coin = 0;
      for (const at of [1.6, 2.7, 6.2]) { const u = (w - at) / FLIP, f = ease((u + .3) / .3) * ease((1.3 - u) / .3); if (f > 0) { A.fe += 10 * sin(clamp(u + .3, 0, 1) * PI) * f; A.head -= 7 * sin(clamp(u) * PI); if (u > 0 && u < 1) this.coin = u; } }
      // she looks over her shoulder: nobody? good.
      const e = ease((w - 4) / .3) * ease((5.5 - w) / .3); A.head += 12 * e; A.lean -= 3 * e; this.sly = e > .5;
    } else if (s === "move") { const r = min(1, this.run), q = sin(2 * PI * this.phase); A.lean = A.lean * 1.1 + 7 * r; A.head -= 6 * r; A.ns = lerp(A.ns * .4 + 10, 58 + 9 * q, r); A.ne = lerp(40, 16, r); A.fs = lerp(-14, -34 - 26 * q, r); A.fe = lerp(40, 58, r); want = lerp(20, 168 + 6 * q, r); fh = 10 * r; }
    else if (s === "glide" || s === "skid") { Object.assign(A, RIDE); const q = sin(t * 3.1); A.lean += 2 * q + clamp(abs(this.vx) * .012, 0, 6); A.ns += 6 * q; A.fs += 6 * q; want = 150 + 6 * q; fh = -40; }
    else if (s === "guard") { Object.assign(A, GUARD); A.lean += sin(t * 5) - 7 * this.poke; A.ne += 20 * this.poke; want = -80 - 40 * this.poke; fh = -20; }
    else if (s === "air") { const f = ease((this.vy + 260) / 620); A.ns = lerp(46, 84, f); A.ne = lerp(20, 30, f); A.fs = lerp(-80, -116, f); A.fe = lerp(40, 20, f); want = lerp(140, 170, f); fh = -30 * f; A.lean += 6; A.nx += 6; A.ny += 12 * (1 - f); }
    else if (s === "hurt") { want = 100; fh = 30; } else if (s === "hang" || s === "pull") { A.ns = 24; A.ne = 10; want = 112; }
    if (s !== "idle") this.sly = false; this.want = want; this.hand2 = fh;
  }
  hang(J, W, s) {
    const down = PI / 2, a = x => s > 0 ? x : PI - x, hd = (x, y) => W(J.R(x, y, ...HEAD, J.head, NECK, J.N[0], J.N[1])), c = J.ch, w = (x, y) => W([J.W[0] + cos(c) * x - sin(c) * y, J.W[1] + sin(c) * x + cos(c) * y]), l = J.lean * .6;
    return [{ cape: w(-12, 12), lining: w(-3, 12), front: w(-21, 12), far: w(17, 12), sashA: w(-24, 13), sashB: w(-23, 15), bob: hd(...CROWN) },
      { cape: a(down + .24 + l), lining: a(down + .08 + l), front: a(down + .16 + l), far: a(down - .12 + J.lean * .4), sashA: a(down + .4), sashB: a(down + .15), bob: a(down + .06 + J.head * .7) }];
  }
  draw(g) {
    const J = this.J, f = J.s, S = this.S, { x: X, y: Y } = this, C = this.tint || WHITE, F = this.tint || FAR, P2 = PI / 2; this.blaze(g); g.sq = J.f; g.sqx = X; g.shade = this.shadeK * .55;
    const part = (n, at, a, px, py, c = C) => { const P = g.parts["r_" + n], w = P.w - 2 * P.m, h = P.h - 2 * P.m; g.grid("r_" + n, 1, 1, (u, v, o) => { const x = (u - px) * w, y = (v - py) * h; o[0] = X + f * (at[0] + cos(a) * x - sin(a) * y); o[1] = Y + at[1] + sin(a) * x + cos(a) * y; }, c); };
    const rib = (n, c = C, o = {}) => g.ribbon("r_" + n, S[n].p, { flip: f < 0, c, sub: 4, ...o }), hand = (k, n, a, c) => part("h_" + n, J["w" + k], a, ...WRIST[n], c);
    const arm = (k, c) => whole(this, g, k, "r_arm", c);
    const coin = this.coin >= 0 && !this.now, cast = this.now && this.at < this.now.T - .1, at = (x, y) => { const c = J.ch; return [J.W[0] + cos(c) * x - sin(c) * y, J.W[1] + sin(c) * x + cos(c) * y]; };
    rib("cape"); rib("lining", F); rib("far", F); part("rope", at(-20, 20), J.ch + .5, .5, .3, F);
    hand("f", coin ? "pinch" : cast || this.state === "glide" || this.state === "skid" || this.state === "air" ? "spread" : this.state === "move" ? "knuck" : "open", this.hf, F); arm("f", F);
    if (coin) { const w = J.wf, b = this.hf, u = this.coin, p = [w[0] - sin(b) * 20 + 2, w[1] + cos(b) * 20 - 4 - 330 * u * (1 - u)]; g.put("r_coin", X + f * p[0], Y + p[1], { sy: u ? max(.14, abs(cos(u * PI * 5))) : 1 }); }
    limb(this, g, "f", F, LEGF); limb(this, g, "n", C, LEGN); rib("front");
    part("torso", J.W, J.ch, .55, .89); part("hips", at(0, 7), J.lean * .7, .5, .14); rib("sashB"); rib("sashA"); part("knot", at(-23, 14), J.ch, .5, .5);
    part("collar", J.N, J.ch, .50, .30); this.head(g, C);
    const b = this.blade * D; let d = b - (J.fan + P2); d -= 2 * PI * Math.round(d / (2 * PI)); part("dagger", J.fist, b, .16, .52); hand("n", "fist", J.fan + clamp(d, -1.15, 1.15) * .6, C); arm("n", C); g.sq = 1;
  }
  /** Her hair is part of the painted head, cut in one line. So it moves in one piece: behind the ear it swings, the face stays as it is. */
  head(g, c) {
    const J = this.J, f = J.s, n = "r_head_" + this.look2(), P = g.parts[n], w = P.w - 2 * P.m, h = P.h - 2 * P.m, p = this.S.bob.p, e = p.length, A = cos(J.head), B = sin(J.head), k = clamp(atan2(-f * (p[e - 2] - p[0]), p[e - 1] - p[1]) - J.head - .06, -.16, .8);
    g.grid(n, 12, 12, (u, v, o) => {
      let x = (u - CROWN[0]) * w, y = (v - CROWN[1]) * h; const q = k * ease((.47 - u) / .32) * ease((v - .36) / .5), C = cos(q), S = sin(q); [x, y] = [C * x - S * y, S * x + C * y]; x += (CROWN[0] - NECK[0]) * w; y += (CROWN[1] - NECK[1]) * h;
      o[0] = this.x + f * (J.N[0] + A * x - B * y); o[1] = this.y + J.N[1] + B * x + A * y; }, c);
  }
  look2() { return this.state === "hurt" ? "hurt" : this.eye === "laugh" || this.mad ? "grin" : this.eye !== "calm" && this.eye !== undefined ? ({ smile: "grin", burst: "grin", sad: "sad" }[this.eye] || (this.eye in { fight: 1, hurt: 1, blink: 1 } ? this.eye : "fight")) : this.now && this.at < .4 ? "fight" : this.blink < 0 && !this.sly ? "blink" : this.sly ? "fight" : "calm"; }
}
const CROWN = [.36, .36], LEGN = { leg: "r_leg", boot: "r_boot", at: [.25, .12], up: .34, front: false }, LEGF = { ...LEGN, leg: "r_legF" }, WRIST = { open: [.52, .10], fist: [.49, .12], knuck: [.52, .12], spread: [.49, .10], pinch: [.53, .12], point: [.53, .10] };
