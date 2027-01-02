// The fourth hero, she of the fire: her puppet. Walk, legs and balance are the ones of heroine.js. The rapier is part of her arm: it has its own angle (blade, in degrees: 0 points forward, -90 up),
// turns round the fist that holds it, and never leaves it. Every swipe is a few steps of a dance (DANCE), and each dance begins where the last one is.
// heat: 0..1, how much of her ribbon burns. mad: the burst; the rapier is gone, and she is somebody else.
import { rgba, WHITE } from "./gl.js?v=20270103021756";
import { Heroine, Strand, Spring, pose, limb, arm } from "./heroine.js?v=20270103021756";
import { lerp, clamp, ease } from "./world.js?v=20270103021756";
const { sin, cos, PI, abs, min, max, atan2, random, floor, hypot, sign, exp, round } = Math, D = PI / 180, FAR = rgba(.80, .74, .86), NECK = [.43, .87];
const INK = rgba(.145, .092, .11), ORANGE = rgba(.98, .47, .09), YELLOW = rgba(1, .76, .26);
export const BLADE = 142;      // from the fist to the point
const FEET = ["nx", "ny", "fx", "fy"], LEGS = new Set(["hip", "hx", "nx", "ny", "na", "fx", "fy", "fa"]), OWN = new Set(["blade", "fh"]);
/** One dance: T seconds long, the legs dance until L (then they may run again), spin: moments at which she turns once round herself. K: [moment, what the body does then]. */
export const dance = (T, L, spin, K) => { const way = {}; for (const [t, q] of K) for (const m in q) (way[m] ||= []).push([t, FEET.includes(m) ? q[m] * 1.17 : q[m]]); return { T, L, spin, way }; };
/** The way through the moments of one number: round where it goes on, still where it turns back. */
const flow = (W, t) => {
  const n = W.length - 1; if (t <= W[0][0]) return W[0][1]; if (t >= W[n][0]) return W[n][1]; let i = 0; while (t > W[i + 1][0]) i++;
  const s = j => (W[j + 1][1] - W[j][1]) / (W[j + 1][0] - W[j][0]), m = j => { if (j < 1 || j >= n) return 0; const a = s(j - 1), b = s(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const [a, A] = W[i], [b, B] = W[i + 1], h = b - a, u = (t - a) / h, v = u * u, w = v * u; return A * (2 * w - 3 * v + 1) + m(i) * h * (w - 2 * v + u) + B * (3 * v - 2 * w) + m(i + 1) * h * (w - v);
};
const LUNGE = { hip: 80, hx: 12, nx: 62, ny: 0, na: 0, fx: -66, fy: 0, fa: 34 };
// the far arm stays with her in all of it: a little forward with a soft elbow, never up behind her back and never stretched out before her
const DANCE = {
  bow: [
    // before the first step: a real bow, the blade upright before her heart
    dance(1.0, .8, [], [[0, { ns: -4, ne: 60, blade: -20, lean: -2, fs: -3, fe: 15, head: 0, hip: 126, nx: 8, fx: -10 }], [.26, { ns: -30, ne: 112, blade: -84, lean: 24, fs: 4, fe: 12, head: 16, hip: 112, nx: 26, fx: -28, fa: 20 }], [.66, { ns: -30, ne: 112, blade: -84, lean: 26, fs: 5, fe: 12, head: 18, hip: 112, nx: 26, fx: -28, fa: 20 }], [1.0, { ns: -40, ne: 20, blade: -30, lean: 2, fs: -3, fe: 15, head: 0, hip: 120, nx: 14, fx: -14, fa: 0 }]])],
  side: [
    // the lunge: everything in one line, from the heel behind her to the point
    dance(.60, .34, [], [[0, { ns: -20, ne: 104, blade: -8, lean: -6, fs: -22, fe: 50, fh: -4, head: 2, chest: -4 }], [.10, { ns: -93, ne: 3, blade: -4, lean: 15, fs: -6, fe: 24, fh: -12, head: -9, chest: 4, ...LUNGE }], [.26, { ns: -96, ne: 2, blade: -7, lean: 17, fs: 4, fe: 16, fh: -18, head: -10, hip: 78, nx: 64, fx: -68 }], [.42, { ns: -74, ne: 34, blade: -170, lean: 6, fs: -10, fe: 28, fh: -8, hip: 104, nx: 40, fx: -30 }], [.60, { ns: -30, ne: 40, blade: -300, lean: 2, fs: -5, fe: 18, fh: 0, head: -2 }]]),
    // a whole circle of the blade beside her, and the cut that comes out of it
    dance(.60, .32, [], [[0, { ns: -60, ne: 50, blade: -60, lean: -8, fs: -10, fe: 34, head: -4 }], [.10, { ns: -118, ne: 44, blade: -210, lean: -4, fs: -24, fe: 44, fh: -4, hip: 124, nx: 10, ny: 26, na: 20, fx: -16, fa: 8 }], [.20, { ns: -88, ne: 4, blade: -358, lean: 18, fs: -4, fe: 22, fh: -14, head: -10, hip: 84, hx: 12, nx: 58, ny: 0, na: 0, fx: -58, fa: 32 }], [.34, { ns: -64, ne: 2, blade: -318, lean: 20, fs: 2, fe: 16, fh: -18, hip: 84 }], [.60, { ns: -14, ne: 24, blade: -300, lean: 2, fs: -5, fe: 18, fh: 0, head: 0 }]]),
    // she turns her back on him for a moment. That is the insult.
    dance(.64, .42, [.02], [[0, { ns: -40, ne: 70, blade: -20, lean: 0, fs: -28, fe: 48 }], [.16, { ns: -92, ne: 8, blade: 0, lean: -4, fs: -26, fe: 46, fh: -8, head: -4, hip: 130, nx: 6, ny: 34, na: 34, fx: -4, fa: 14 }], [.34, { ns: -96, ne: 2, blade: -6, lean: 14, fs: -4, fe: 22, fh: -18, head: -10, ...LUNGE }], [.46, { ns: -84, ne: 14, blade: -40, lean: 10 }], [.64, { ns: -20, ne: 30, blade: 60, lean: 2, fs: -5, fe: 18, fh: 0, head: 0, hip: 118, nx: 14, fx: -14 }]])],
  up: [
    // up on her toes, one knee drawn up, the point draws a line into the sky
    dance(.62, .46, [.10], [[0, { ns: 16, ne: 20, blade: 74, lean: 16, head: 6, fs: -10, fe: 38, hip: 98, nx: 14, fx: -18 }], [.12, { ns: -104, ne: 12, blade: -30, lean: 2, head: -8, fs: -22, fe: 42 }], [.24, { ns: -172, ne: 2, blade: -92, lean: -7, head: -20, fs: -24, fe: 44, fh: 10, hip: 134, nx: 14, ny: 52, na: 50, fx: -3, fy: 0, fa: 26 }], [.42, { ns: -176, ne: 4, blade: -96, lean: -8, head: -20, fs: -26, fe: 48, fh: 16, hip: 134, nx: 16, ny: 48, na: 50, fx: -3, fa: 26 }], [.62, { ns: -60, ne: 40, blade: -230, lean: 0, head: -2, fs: -10, fe: 24, fh: 0, hip: 122, ny: 0, na: 0 }]]),
    // the blade runs once round her fist above her head
    dance(.62, .42, [], [[0, { ns: 10, ne: 10, blade: 60, lean: 14, fs: -18, fe: 38, head: 6, hip: 100 }], [.14, { ns: -150, ne: 8, blade: -80, lean: -6, fs: -22, fe: 42, fh: -8, head: -16, hip: 132, nx: 12, ny: 30, na: 40, fx: -8, fa: 26 }], [.40, { ns: -168, ne: 18, blade: -450, lean: -9, fs: -26, fe: 48, fh: -18, head: -16, hip: 130, nx: 16, ny: 34, na: 44, fx: -8, fa: 24 }], [.62, { ns: -30, ne: 40, blade: -610, lean: 0, fs: -6, fe: 22, fh: 0, head: 0, hip: 121, ny: 0, na: 0 }]])],
  down: [
    // the blade high, then down on one knee, and the point goes into the ground
    dance(.66, .48, [], [[0, { ns: -120, ne: 40, blade: -150, lean: -6, fs: -24, fe: 42, head: -10 }], [.10, { ns: -176, ne: 24, blade: -240, lean: -12, fs: -30, fe: 50, head: -16, hip: 134, nx: 16, ny: 20, na: 20, fx: -12, fa: 20 }], [.20, { ns: -48, ne: 10, blade: -276, lean: 26, fs: -20, fe: 42, fh: -12, head: 4, hip: 62, hx: 4, nx: 36, ny: 0, na: 0, fx: -34, fa: 56 }], [.40, { ns: -46, ne: 12, blade: -274, lean: 25, fs: -14, fe: 36, fh: -18, head: 2, hip: 62, nx: 36, fx: -34, fa: 56 }], [.66, { ns: -10, ne: 26, blade: -300, lean: 2, fs: -5, fe: 18, fh: 0, head: 0, hip: 120, nx: 0, fx: 10, fa: 0 }]])],
  arc: [
    // from the hip up over her head; her back bends after it
    dance(.60, .40, [], [[0, { ns: 34, ne: 10, blade: 120, lean: 14, fs: -12, fe: 30, head: 4, hip: 104, nx: 30, fx: -28 }], [.12, { ns: -70, ne: 6, blade: 10, lean: 4, fs: -22, fe: 38, fh: -6 }], [.24, { ns: -138, ne: 2, blade: -58, lean: -17, fs: 4, fe: 20, fh: -16, head: -16, hip: 112, hx: -6, nx: 40, na: -10, fx: -26, fa: 14 }], [.38, { ns: -150, ne: 4, blade: -74, lean: -18, fs: 8, fe: 16, fh: -19, head: -16 }], [.60, { ns: -40, ne: 40, blade: -200, lean: 0, fs: -5, fe: 18, fh: 0, head: 0, hip: 120, hx: 0, nx: 6, na: 0, fx: 0, fa: 0 }]]),
    dance(.60, .40, [.04], [[0, { ns: 34, ne: 10, blade: 110, lean: 12, fs: -12, fe: 30, hip: 104 }], [.20, { ns: -96, ne: 4, blade: 0, lean: -4, fs: -24, fe: 44, fh: -8, hip: 130, nx: 8, ny: 30, na: 40, fx: -4, fa: 20 }], [.32, { ns: -140, ne: 2, blade: -60, lean: -15, fs: 4, fe: 20, fh: -18, head: -16, hip: 116, nx: 38, ny: 0, na: -8, fx: -24, fa: 16 }], [.60, { ns: -40, ne: 40, blade: -150, lean: 0, fs: -5, fe: 18, fh: 0, head: 0, hip: 120, nx: 6, na: 0, fx: 0, fa: 0 }]])],
  low: [
    // almost lying on the ground
    dance(.60, .40, [], [[0, { ns: -130, ne: 30, blade: -140, lean: -2, fs: -28, fe: 44 }], [.12, { ns: -70, ne: 6, blade: -20, lean: 22, fs: -16, fe: 32, fh: -8, head: -10, hip: 72, nx: 60, fx: -58, fa: 36 }], [.24, { ns: -46, ne: 2, blade: 22, lean: 34, fs: 6, fe: 18, fh: -16, head: -22, hip: 60, hx: 10, nx: 70, fx: -78, fa: 44 }], [.38, { ns: -40, ne: 4, blade: 26, lean: 33, fs: 8, fe: 16, fh: -19, head: -22, hip: 61 }], [.60, { ns: -20, ne: 30, blade: -60, lean: 2, fs: -5, fe: 18, fh: 0, head: 0, hip: 119, hx: 0, nx: 6, fx: 0, fa: 0 }]])],
  whirl: [
    // three turns on one foot, everything flies
    dance(.95, .80, [.04, .30, .56], [[0, { ns: -30, ne: 50, blade: 0, lean: 0, fs: -18, fe: 50, hip: 108 }], [.14, { ns: -94, ne: 2, blade: 0, lean: -3, fs: -26, fe: 42, fh: -4, head: -6, hip: 134, hx: 0, nx: 16, ny: 44, na: 46, fx: -2, fy: 0, fa: 28 }], [.46, { ns: -98, ne: 2, blade: -8, lean: -4, fs: -28, fe: 44, fh: -8, head: -8, hip: 135, ny: 48 }], [.76, { ns: -150, ne: 10, blade: -96, lean: -6, fs: -26, fe: 46, fh: -16, head: -14, hip: 134, nx: 12, ny: 34, na: 40 }], [.95, { ns: -20, ne: 34, blade: -300, lean: 2, fs: -5, fe: 18, fh: 0, head: 0, hip: 121, nx: 0, ny: 0, na: 0, fx: 6, fa: 0 }]])] };
// without the rapier: both arms at once, wide and without any manners
const RAGE = {
  side: [dance(.46, .34, [], [[0, { ns: 70, ne: 70, fs: 40, fe: 80, lean: -18, head: 6, hip: 112 }], [.12, { ns: -88, ne: 2, fs: -98, fe: 2, lean: 26, head: -16, hip: 92, nx: 48, fx: -48, fa: 34 }], [.28, { ns: -80, ne: 4, fs: -104, fe: 4, lean: 28, head: -18 }], [.46, { ns: 10, ne: 30, fs: -20, fe: 40, lean: 8, head: -6 }]]),
    dance(.46, .34, [.02], [[0, { ns: 60, ne: 20, fs: -60, fe: 20, lean: -8 }], [.18, { ns: -40, ne: 40, fs: -130, fe: 10, lean: 10, hip: 116 }], [.28, { ns: -96, ne: 2, fs: 80, fe: 10, lean: 24, head: -14, hip: 96, nx: 46, fx: -44, fa: 30 }], [.46, { ns: 10, ne: 30, fs: -20, fe: 40, lean: 8, head: -6 }]])],
  up: [dance(.50, .38, [], [[0, { ns: 30, ne: 60, fs: 10, fe: 70, lean: 30, head: 10, hip: 84 }], [.14, { ns: -164, ne: 6, fs: -186, fe: -6, lean: -14, head: -24, hip: 134, nx: 14, ny: 20, na: 30, fx: -12, fa: 24 }], [.34, { ns: -170, ne: 8, fs: -192, fe: -10, lean: -16, head: -26, hip: 132 }], [.50, { ns: -10, ne: 40, fs: -20, fe: 40, lean: 6, head: -4, hip: 116, ny: 0, na: 0 }]])],
  down: [dance(.52, .40, [], [[0, { ns: -160, ne: 20, fs: -190, fe: -10, lean: -18, head: -20, hip: 134 }], [.14, { ns: -30, ne: 8, fs: -50, fe: 8, lean: 40, head: -4, hip: 66, nx: 36, fx: -36, fa: 50 }], [.34, { ns: -26, ne: 8, fs: -46, fe: 8, lean: 42, head: -10, hip: 64 }], [.52, { ns: 10, ne: 40, fs: -20, fe: 40, lean: 8, head: -4, hip: 114, nx: 10, fx: -6, fa: 0 }]])],
  arc: [dance(.48, .34, [], [[0, { ns: 60, ne: 30, fs: 20, fe: 40, lean: 20, hip: 96 }], [.14, { ns: -136, ne: 2, fs: -120, fe: 4, lean: -14, head: -20, hip: 124, nx: 34, fx: -24, fa: 16 }], [.30, { ns: -146, ne: 2, fs: -128, fe: 4, lean: -16, head: -22 }], [.48, { ns: 0, ne: 40, fs: -20, fe: 40, lean: 6, head: -4 }]])],
  low: [dance(.48, .36, [], [[0, { ns: -150, ne: 20, fs: -120, fe: 30, lean: -10 }], [.14, { ns: -30, ne: 2, fs: 70, fe: 4, lean: 38, head: -24, hip: 66, nx: 58, fx: -58, fa: 40 }], [.32, { ns: -26, ne: 2, fs: 84, fe: 4, lean: 38, head: -26, hip: 65 }], [.48, { ns: 0, ne: 40, fs: -20, fe: 40, lean: 8, head: -6, hip: 114, nx: 10, fx: -6, fa: 0 }]])],
  whirl: [dance(.80, .66, [.02, .24, .46], [[0, { ns: 30, ne: 50, fs: -22, fe: 42, hip: 100 }], [.14, { ns: 106, ne: 2, fs: -106, fe: 2, lean: 0, head: -18, hip: 128, nx: 10, ny: 20, na: 24, fx: -10, fa: 20 }], [.60, { ns: 130, ne: -6, fs: -130, fe: -6, lean: -6, head: -26, hip: 130 }], [.80, { ns: 10, ne: 40, fs: -20, fe: 40, lean: 6, head: -4, hip: 116, ny: 0, na: 0, fa: 0 }]])] };
// when somebody strikes at her, the blade stands in his way and her other hand waits before her belt. At rest the far arm hangs beside her
const GUARD = pose({ hip: 106, hx: -6, lean: -3, chest: -3, head: -3, nx: 34, fx: -30, fa: 10, ns: -62, ne: 46, fs: 6, fe: 64 });
const GLIDE = pose({ hip: 126, lean: 4, chest: -4, head: -8, nx: 14, ny: 44, na: 44, fx: -18, fy: 6, fa: 54, ns: -104, ne: 4, fs: -26, fe: 26 });
/** The hair when it has come open: [where it grows on the head, its direction (added to straight down, towards the back and up), length, width, lift, pace]. */
const OPEN = [[.16, .74, 1.35, 150, 25, -120, 5.1], [.08, .60, 1.75, 188, 30, -420, 5.9], [.07, .44, 2.15, 214, 32, -640, 4.8], [.14, .27, 2.5, 226, 33, -820, 5.5], [.27, .15, 2.85, 205, 30, -980, 6.3], [.42, .09, 3.15, 160, 24, -1050, 6.9]];
const LOFT = [["tail", 420, -760], ["lock", 380, -820], ["ribA", 380, -500], ["ribB", 380, -500], ["cape", 700, -130], ["coF", 700, 60], ["lining", 700, -190], ["far", 700, 20]];
// in the air: standing in it when she is slow, lying in it when she is fast
const HOVER = pose({ hip: 126, lean: 1, chest: -7, head: -10, nx: 13, ny: 40, na: 40, fx: -9, fy: 2, fa: 58, ns: -34, ne: 12, fs: 40, fe: -26 }), SOAR = pose({ hip: 122, lean: 50, chest: -6, head: -44, nx: -44, ny: 44, na: 62, fx: -80, fy: 46, fa: 74, ns: 92, ne: 10, fs: 66, fe: 8 });
const WILD = pose({ hip: 124, lean: 10, chest: -6, head: -14, nx: 12, ny: 30, na: 34, fx: -18, fy: 12, fa: 50, ns: 96, ne: 20, fs: -112, fe: 20 });
const near = (a, b) => a + 360 * round((b - a) / 360);      // the same angle, but the one closest to b

export class Narin extends Heroine {
  constructor() {
    super(); this.swing = { side: {}, up: {}, down: {}, arc: {}, low: {}, whirl: {}, bow: {} }; this.size = { torso: 84, up: 41, fore: 41, sh: 17, far: 19, sy: 8, turn: 1.95, rest: [17, 19, 6] }; this.heat = this.mad = 0; this.blade = 60; this.fh = 0; this.lag = new Spring(210, 13); this.count = {}; this.trail = []; this.tips = 0; this.poke = 0; const S = this.S = {};
    S.tail = new Strand({ wind: [-60, 100], bend: 20, n: 14, len: 176, grav: 420, drag: 4.7, damp: .980, flap: .40, pace: 5.6, stiff: i => i < 3 ? .10 : .006, rest: i => i < 3 ? 15 : 5, phase: 1 });
    S.lock = new Strand({ wind: [-60, 90], bend: 22, n: 11, len: 92, grav: 380, drag: 5.4, damp: .978, flap: .56, pace: 6.9, stiff: i => i < 2 ? .08 : 0, rest: i => 20, phase: 3 });
    const rib = (len, phase) => new Strand({ wind: [-110, 130], bend: 22, n: 9, len, grav: 380, drag: 6.2, damp: .972, flap: .6, pace: 8.4, stiff: () => 0, rest: () => 0, phase }); S.ribA = rib(74, 1); S.ribB = rib(52, 3.4);
    OPEN.forEach((q, i) => S["o" + i] = new Strand({ wind: [-90, 120], bend: 24, n: 12, len: q[3], grav: q[5], drag: 4.2, damp: .978, flap: .62, pace: q[6], stiff: i => i < 3 ? .16 : .012, rest: i => i < 3 ? 6 : 3, phase: i * 1.9 }));
    const coat = o => new Strand({ bend: 17, n: 10, grav: 700, drag: 4.6, damp: .973, flap: .32, pace: 5.6, ...o });
    S.cape = coat({ wind: [-30, 92], len: 172, stiff: i => i < 3 ? .10 : .006, rest: i => 14, phase: .6 });
    S.coF = coat({ wind: [-24, 46], len: 164, stiff: i => i < 4 ? .12 : .02, rest: i => 1, phase: 1.5, flap: .22, drag: 3.6 });
    S.lining = coat({ wind: [-40, 86], len: 158, stiff: i => i < 3 ? .10 : .01, rest: i => 6, phase: 2.5, flap: .36 });
    S.far = coat({ wind: [-52, 52], len: 173, stiff: i => i < 3 ? .12 : .02, rest: i => -4, phase: 3.4 });
    S.skF = new Strand({ wind: [-58, 58], bend: 24, n: 7, len: 86, grav: 900, drag: 2.7, damp: .957, flap: .17, pace: 7, stiff: i => .12, rest: i => -10, phase: 2 });
    S.skB = new Strand({ wind: [-58, 66], bend: 24, n: 7, len: 86, grav: 900, drag: 3.1, damp: .957, flap: .24, pace: 7, stiff: i => .10, rest: i => 14, phase: 0 });
  }
  settle() { super.settle(); this.trail = []; this.now = null; this.blade = 60; }
  /** The next dance begins out of the pose she is in at this moment. */
  magic(kind) { const M = this.moves, L = M[kind] || M.side, i = this.count[kind] = (this.count[kind] ?? -1) + 1, d = L[i % L.length]; super.magic(kind); this.twirl = 9; this.was = { ...this.cur, blade: this.blade, fh: this.fh }; this.now = d; this.at = 0; this.turned = 0; if (d.way.blade) this.off = near(d.way.blade[0][1], this.blade) - d.way.blade[0][1]; }
  get moves() { return this.mad ? RAGE : DANCE; }
  /** The colours of the cut that hangs in the air. */
  get inks() { return [INK, ORANGE, YELLOW]; }
  get reach() { return BLADE; }
  /** A blow has met her blade: it gives way a little and comes back. */
  parry() { this.poke = 1; }
  /** rise: in the burst nothing on her hangs any more. Hair, ribbon and coat stand up in the hot air. */
  loft(h) { if (this.mad && !this.loose) OPEN.forEach((q, i) => this.S["o" + i].fresh = true); this.loose = this.mad; const r = this.rise = (this.rise || 0) + ((this.mad ? 1 : 0) - (this.rise || 0)) * (1 - exp(-h * (this.mad ? 5 : 3))), S = this.S; for (const [k, a, b] of LOFT) S[k].grav = lerp(a, b, r); }
  step(h) { this.h = h; this.loft(h); this.poke = max(0, this.poke - h * 4.5); if (this.now) { this.at += h; while (this.turned < this.now.spin.length && this.at >= this.now.spin[this.turned]) { this.turned++; this.twirl = 0; } } super.step(h); this.sweep(h); }
  own(A, s) {
    const t = this.t, m = this.mad, b = sin(t * 2.1); let want = 62, fh = 0;
    if (s === "move") {
      // she runs quietly from the hips; the blade follows behind her, the far hand steers
      const r = min(1, this.run), q = sin(2 * PI * this.phase); if (m) { A.lean += 8; A.ns = lerp(A.ns, 74 + 14 * q, r); A.ne = lerp(A.ne, 8, r); A.fs = lerp(A.fs, 58 - 14 * q, r); A.fe = lerp(A.fe, 6, r); A.head -= 6; }
      else { A.lean *= .72; A.ns = lerp(A.ns * .4 + 12, 52 + 7 * q, r); A.ne = lerp(A.ne * .5, 8, r); A.fs = lerp(-6 - A.ns * .3, -14 - 15 * q, r); A.fe = lerp(20, 42 + 6 * q, r); fh = lerp(0, 6 * q, r); want = lerp(70, 168 + 5 * q, r); }
    } else if (s === "idle") {
      const w = this.idleT % 15; if (m) { const j = sin(t * 13) * .8; Object.assign(A, { hip: 112 + 2 * b, lean: 13 + b, chest: 5, head: -12 + 4 * sin(t * 3.1) + j, nx: -26, fx: 30, ns: 46 + 7 * b, ne: 8 + j, fs: -58 - 7 * b, fe: 8 - j }); }
      else {
        Object.assign(A, { hip: 126 + b * .8, hx: 1, lean: -2 - b * .5, chest: -3 + b * .5, head: -2 + b * .7, nx: -21, na: 0, fx: 20, fa: 0, ns: 5 + b * 1.2, ne: 20 + b * 1.6, fs: -3 - b * 1.2, fe: 15 + b * 1.6 }); want = 64 + b * 1.5;
        // she can't stand still for long: a slow circle of the blade, a bow. The other arm stays with her
        const e = ease((w - 5) / .5) * ease((9.4 - w) / .6); if (e > 0) { const u = clamp((w - 5) / 4.2), q = sin(u * PI * 2); A.ns = lerp(A.ns, -66 - 30 * sin(u * PI), e); A.ne = lerp(A.ne, 30, e); A.fs = lerp(A.fs, -8 - 3 * q, e); A.fe = lerp(A.fe, 30 + 4 * q, e); want -= 360 * ease(u); A.hip += 5 * e; A.nx += 9 * q * e; A.fa = 12 * e; A.lean -= 4 * e; this.shut = e > .5; } else this.shut = false;
        const c = ease((w - 11.4) / .5) * ease((13.8 - w) / .5); if (c > 0) { A.lean += 24 * c; A.head += 16 * c; A.hip -= 8 * c; A.ns = lerp(A.ns, -30, c); A.ne = lerp(A.ne, 112, c); want = lerp(want, -84, c); A.fs = lerp(A.fs, 4, c); A.fe = lerp(A.fe, 12, c); A.fx -= 12 * c; }
      }
    } else if (s === "glide" && m) { const u = ease((abs(this.vx) - 120) / 640), q = sin(t * 2.6), v = clamp(this.vy / 600, -1, 1); for (const k in HOVER) A[k] = lerp(HOVER[k], SOAR[k], u); A.lean += 2 * q + 12 * v * u; A.ns -= 7 * q + 26 * max(0, v); A.fs += 7 * q + 30 * max(0, v); A.ny += 4 * q; A.fy -= 3 * q; A.head -= 3 * q; }
    else if (s === "glide") { Object.assign(A, m ? WILD : GLIDE); const q = sin(t * 3.4); A.lean += clamp(abs(this.vx) * .02, 0, 9) - 2 * q; A.ns += 5 * q; A.fs += 5 * q; A.nx += 3 * q; fh = 4 * q; want = -14 + 8 * q; }
    else if (s === "guard") { Object.assign(A, GUARD); if (m) Object.assign(A, { ns: -70, ne: 40, fs: -84, fe: 20 }); A.lean += sin(t * 5) - 7 * this.poke; A.ns -= 16 * this.poke; A.ne += 22 * this.poke; want = -72 - 46 * this.poke; }
    else if (s === "air") { const f = ease((this.vy + 260) / 620); if (m) { A.ns = lerp(120, 140, f); A.fs = -lerp(110, 150, f); A.ne = A.fe = 14; } else { A.ns = lerp(30, -112, f); A.ne = lerp(14, 10, f); A.fs = lerp(-22, -18, f); A.fe = lerp(36, 28, f); want = lerp(112, -36, f); A.nx += 6; A.ny += 10 * (1 - f); } }
    else if (s === "hurt") { want = 128; A.fs = -16; A.fe = 42; } else if (s === "hang" || s === "pull") { A.ns = 24; A.ne = 10; want = 112; }
    if (s === "skid") { A.ns = -84; A.ne = 8; A.fs = 2; A.fe = 24; want = 8; } if (s !== "idle") this.shut = false; this.want = want; this.hand2 = fh;
  }
  /** The dance is laid over what the body does anyway. */
  joints() {
    const C = this.cur, h = this.h || .016, d = this.now; let bl = null, fh = this.hand2 || 0;
    if (d) {
      const t = this.at, out = ease((d.T - t) / .20), into = ease(t / .075), run = clamp((abs(this.vx) - 160) / 160), feet = lerp(out, min(out, ease((d.L - t) / .12)), run);
      for (const m in d.way) { if (OWN.has(m)) continue; let v = lerp(C[m], flow(d.way[m], t), LEGS.has(m) ? feet : out); C[m] = into < 1 ? lerp(this.was[m], v, into) : v; }
      if (d.way.fh) fh = lerp(fh, flow(d.way.fh, t), out); fh = lerp(this.was.fh, fh, into); if (d.way.blade && t < d.T - .06) bl = lerp(this.was.blade, flow(d.way.blade, t) + this.off, into);
      if (t >= d.T || this.state === "hurt") this.now = null;
    }
    if (bl === null) { const w = near(this.want ?? 60, this.blade); bl = this.blade + (w - this.blade) * (1 - exp(-h * (this.state === "guard" ? 26 : 11))); } this.blade = bl; this.fh = d ? fh : this.fh + (fh - this.fh) * (1 - exp(-h * 9));
    const Z = this.size; if (Z.rest) { const [a, b, r] = Z.rest, go = s => r * ease((-20 - s) / 70); Z.sh = a - go(C.ns); Z.far = b - go(C.fs); }      // an arm that reaches forward takes its shoulder along
    super.joints(); const J = this.J; this.lag.step(min(h, .03), J.faf); this.hf = J.faf + this.fh * D + clamp(this.lag.x - J.faf, -.35, .35) * .9;      // the free hand comes a little later than the arm
    const b = this.blade * D; J.fist = [J.wn[0] - sin(J.fan) * 8, J.wn[1] + cos(J.fan) * 8]; J.tip = [J.fist[0] + cos(b) * this.reach, J.fist[1] + sin(b) * this.reach]; J.root = [J.fist[0] + cos(b) * 34, J.fist[1] + sin(b) * 34];
  }
  hang(J, W, s) {
    const down = PI / 2, a = x => s > 0 ? x : PI - x, R = J.R, hd = (px, py) => R(px, py, ...HEAD, J.head, NECK, J.N[0], J.N[1]), N = J.N, ch = J.ch, sh = (x, y) => [N[0] + cos(ch) * x - sin(ch) * y, N[1] + sin(ch) * x + cos(ch) * y], back = J.lean * .7, k = W(J.fist || J.wn);
    const O = {}, OD = {}; OPEN.forEach((q, i) => { O["o" + i] = W(hd(q[0], q[1])); OD["o" + i] = a(down + q[2] + J.head * .6); });
    return [{ ...O, tail: W(hd(...TIE)), lock: W(hd(TIE[0] + .03, TIE[1] - .02)), ribA: [k[0], k[1] + 6], ribB: [k[0], k[1] + 6], cape: W(sh(-19, 26)), coF: W(sh(8, 28)), lining: W(sh(-8, 24)), far: W(sh(20, 4)), skF: W([J.W[0] + 14, J.W[1] - 5]), skB: W([J.W[0] - 14, J.W[1] - 5]) },
      { ...OD, tail: a(down + lerp(.55, 2.5, this.rise || 0) + J.head * .6), lock: a(down + lerp(.8, 2.8, this.rise || 0) + J.head * .6), ribA: a(down + .2), ribB: a(down - .2), cape: a(down + .20 + .75 * (this.rise || 0) + back), coF: a(down + .02 - .28 * (this.rise || 0) + J.lean * .4), lining: a(down + .12 + .95 * (this.rise || 0) + back), far: a(down - .10 - .35 * (this.rise || 0) + J.lean * .5), skF: a(down - .08 + J.lean * .5), skB: a(down + .10 + J.lean * .5) }];
  }
  toys() {}
  /** Where a hand is in the world (k: n near, f far), o past the wrist; and the point of the blade. */
  palm(k, o = 12) { const J = this.J, b = k === "f" ? this.hf : J.fan, w = J["w" + k]; return this.world(w[0] - sin(b) * o, w[1] + cos(b) * o); }
  point(u = 1) { const J = this.J; return this.world(lerp(J.fist[0], J.tip[0], u), lerp(J.fist[1], J.tip[1], u)); }
  /** The blade remembers for a moment where it has been: that is where its fire hangs in the air. */
  sweep(h) {
    const T = this.trail; for (const q of T) q.t += h; while (T.length && T[0].t > .24) T.shift(); if (this.mad || this.bare) return;
    const J = this.J, a = this.point(1), b = this.point(.30), l = T.at(-1); let v = l && J.s === this.side ? hypot(a[0] - this.x - l.r[0], a[1] - this.y - l.r[1]) / h : 0; this.side = J.s;
    if (this.now && this.at < this.now.T - .1 && v > 420) T.push({ t: 0, a, b, r: [a[0] - this.x, a[1] - this.y], v, cut: false, id: this.tips++ }); else { if (l) l.cut = true; T.push({ t: 0, a, b, r: [a[0] - this.x, a[1] - this.y], v: 0, cut: true }); }
  }
  /** Fire cut out of paper on the way of the point: ink, orange and yellow. Its outer edge rises slowly and breaks off, tongue after tongue, all leaning back from where the blade is going. */
  blaze(g) {
    const T = this.trail; if (T.length < 3) return; g.shade = 0; const hot = .62 + .7 * this.heat, runs = []; let run = null;
    for (const p of T) { if (p.cut) { run = null; continue; } if (!run) runs.push(run = []); run.push(p); }
    for (const R of runs) {
      if (R.length < 3) continue; const P = []; let way = R[0].id * 7;
      for (let i = 0; i < R.length - 1; i++) { const a = R[max(0, i - 1)], b = R[i], c = R[i + 1], d = R[min(R.length - 1, i + 2)], l = hypot(c.a[0] - b.a[0], c.a[1] - b.a[1]), n = max(1, Math.ceil(l / 7));
        for (let k = 0; k < n; k++) { const u = k / n, q = o => .5 * (2 * b.a[o] + (c.a[o] - a.a[o]) * u + (2 * a.a[o] - 5 * b.a[o] + 4 * c.a[o] - d.a[o]) * u * u + (3 * b.a[o] - a.a[o] - 3 * c.a[o] + d.a[o]) * u * u * u), t = lerp(b.t, c.t, u), dx = b.a[0] - b.b[0], dy = b.a[1] - b.b[1], m = hypot(dx, dy) || 1; P.push({ x: q(0), y: q(1), nx: dx / m, ny: dy / m, w: way + l * u, t }); } way += l; }
      const n = P.length, end = P[n - 1].w, from = P[0].w; if (n < 3) continue;
      for (let i = 0; i < n; i++) { const a = P[max(0, i - 1)], b = P[min(n - 1, i + 1)], l = hypot(b.x - a.x, b.y - a.y) || 1, p = P[i]; p.tx = (b.x - a.x) / l; p.ty = (b.y - a.y) / l; p.W = 27 * hot * clamp(1 - p.t / .24) ** .7 * min(1, (end - p.w) / 34 + .12) * min(1, (p.w - from) / 60 + .05); }
      const tooth = (p, L, o) => { const u = ((p.w + o) / L) % 1; return (1 - u) ** 1.7; }, out = (p, k, e) => { const a = tooth(p, 58, this.t * 90) * .95 + tooth(p, 23, this.t * 150) * .28, H = p.W * (.22 + a) * k + e, B = a * p.W * 1.1 * k; return [p.x + p.nx * H - p.tx * B, p.y + p.ny * H - p.ty * B]; }, low = (p, k, e) => { const a = tooth(p, 41, 9), H = p.W * (.24 + a * .3) * k + e; return [p.x - p.nx * H - p.tx * a * p.W * .5, p.y - p.ny * H - p.ty * a * p.W * .5]; };
      const lay = (k, q, e, c) => { let A = out(P[0], k, e), B = low(P[0], q, e); for (let i = 1; i < n; i++) { const C = out(P[i], k, e), D = low(P[i], q, e); g.four(A, C, D, B, c); A = C; B = D; } };
      const [ink, one, two] = this.inks; lay(1, 1, 3, ink); lay(1, 1, 0, one); lay(.42, .3, 0, two);
    }
  }
  draw(g) {
    const J = this.J, f = J.s, S = this.S, { x: X, y: Y } = this, C = this.tint || WHITE, F = this.tint || FAR, t = this.t, m = this.mad, hot = this.heat; this.blaze(g); g.sq = J.f; g.sqx = X; g.shade = this.shadeK * .55;
    const part = (n, at, a, px, py, c = C, k = 1, fy = 1) => { const P = g.parts[n], w = (P.w - 2 * P.m) * k, h = (P.h - 2 * P.m) * k * fy; g.grid(n, 1, 1, (u, v, o) => { const x = (u - px) * w, y = (v - py) * h; o[0] = X + f * (at[0] + cos(a) * x - sin(a) * y); o[1] = Y + at[1] + sin(a) * x + cos(a) * y; }, c); };
    const rib = (n, st, o = {}) => g.ribbon(n, st.p, { flip: f < 0, c: C, ...o });
    const sheet = (n, A, B, len, l, r, c, wave) => { const a = A.p, b = B.p, m = A.n - 1; g.grid(n, 7, 10, (u, v, o) => { const q = clamp(v) * m, i = min(m - 1, floor(q)), z = q - i, L = lerp(l[0], l[1], clamp(v)), Q = lerp(r[0], r[1], clamp(v)), w = (u - L) / (Q - L), k = sin(clamp(w) * PI), at = (p, d) => lerp(p[2 * i + d], p[2 * i + 2 + d], z); o[0] = lerp(at(a, 0), at(b, 0), w); o[1] = lerp(at(a, 1), at(b, 1), w) + (v < 0 ? v * len : v > 1 ? (v - 1) * len : 0) + k * v * wave * (1 + .5 * sin(t * 7 + u * 5)); }, c); };
    const sleeve = (k, c) => arm(this, g, k, k === "f" ? "n_armB" : "n_arm", c, ROOT);
    const cast = this.now && this.at < this.now.T - .1, pic = m ? cast ? "throw" : "palm" : "open";
    const hand = (k, n, a, c) => { const w = WRIST[n]; part("n_h_" + n, J["w" + k], a, w[0], w[1], c); };
    // everything that streams behind her
    rib("n_lining", S.lining, { width: s => 28 + 50 * s ** .7 }); const behind = this.cur.fs > 45, other = () => { hand("f", pic, this.hf, F); sleeve("f", F); }; if (behind) other();      // an arm that goes back goes behind her; otherwise it hangs outside the coat, as in her picture
    limb(this, g, "f", F, BOOTS); limb(this, g, "n", C, BOOTS);
    if (m && g.parts.f_lock1) { const r = min(1, .3 + this.rise), up = k => s => k * r * (.8 + .35 * sin(min(1, s * 1.4) * PI * .5)); g.shade = 0; rib("f_mass", S.o2, { sub: 4, across: 6, width: up(104), c: F }); for (const [i, n, w] of [[0, 6, 24], [5, 5, 26], [1, 3, 44], [4, 4, 42], [2, 2, 62], [3, 1, 60]]) rib("f_lock" + n, S["o" + i], { sub: 4, width: up(w), c: C }); g.shade = this.shadeK * .55; }
    else if (m) for (const i of [0, 5, 1, 4, 2, 3]) rib("n_tailF", S["o" + i], { sub: 4, width: s => OPEN[i][4] * (.95 + .42 * sin(min(1, s * 1.5) * PI * .5)) * min(1, .3 + this.rise), c: i % 2 ? C : F });
    sheet("n_skirt", S.skB, S.skF, 86, SK[0], SK[1], C, 4); part("n_torso", J.W, J.ch, .52, .93);
    { const P = g.parts.n_collar, w = P.w - 2 * P.m, h = P.h - 2 * P.m, c = cos(J.ch), s = sin(J.ch); g.grid("n_collar", 12, 8, (u, v, o) => { let x = (u - COL[0]) * w; const y = (v - COL[1]) * h; if (x < -13) x = -13 + (x + 13) * (1 - .32 * ease(y / 22)); o[0] = X + f * (J.N[0] + c * x - s * y); o[1] = Y + J.N[1] + s * x + c * y; }, C); }      // below the shoulder the coat goes in to her back: there is an arm in that sleeve, it does not hang there empty
    rib("n_far", S.far, { width: s => 27 + 23 * s, c: s => ((C & 0xffffff) | (255 * ease(s * 15) << 24)) >>> 0 }); if (!behind) other(); const face = this.look2(), loose = face === "burst" && g.parts.f_lock1; part("n_head_" + (loose ? "open" : face), J.N, J.head, loose ? .50 : NECK[0], loose ? .90 : NECK[1]);
    sheet(m ? "n_coatF" : "n_coat", S.cape, S.coF, 166, [.36, .03], [.74, .97], C, 5);
    rib("n_strand", S.lock); if (!m) rib("n_tail", S.tail, { sub: 4 });
    if (m || this.bare) hand("n", m ? cast ? "throw" : "palm" : "open", J.fan, C); else this.sword(g, part, C, hot); sleeve("n", C); g.sq = 1; if (m || hot > .3) this.lick(g, m ? 1 : hot);
  }
  /** The rapier: blade, rings and handle behind the fist, the bars of the basket in front of it. So the fist holds it, whichever way the blade points. */
  sword(g, part, C, hot) {
    const J = this.J, S = this.S, b = this.blade * D, P = J.fist; let d = b - (J.fan + PI / 2); d -= 2 * PI * round(d / (2 * PI)); const back = abs(d) > 1.75, a = J.fan + clamp(d, -1.15, 1.15) * .72;
    const rib = (n, st, k) => g.ribbon(n, st.p, { flip: J.s < 0, c: C }); for (const [k, L] of [["B", S.ribB], ["A", S.ribA]]) rib(hot > .25 ? "n_rib" + k + "f" : "n_rib" + k, L);
    part("n_rapier", P, b, RAP[0], RAP[1], C); const n = back ? "fistB" : "fist", w = WRIST[n]; part("n_h_" + n, J.wn, a, w[0], w[1], C); part("n_basket", P, b, BAS[0], BAS[1], C); part("n_knot", [P[0] - cos(b) * 3, P[1] + 7], 0, .5, .3, C);
  }
  /** Small flames on her: on the blade when she is hot, on her hands and her coat when nothing holds her any more. */
  lick(g, k) {
    if (!g.parts.f_loop1) return; g.shade = 0; const n = floor(this.t * 14), at = (p, s, i, a = 0) => g.put("f_loop" + (1 + (n + i) % 6), p[0], p[1], { sx: s * (i % 2 ? 1 : -1), sy: s, py: .94, a });
    if (!this.mad) { for (let i = 0; i < 4; i++) at(this.point(.36 + .17 * i), (.14 + .05 * (i % 2)) * (.4 + k), i); return; }
    for (const [i, q] of ["f", "n"].entries()) { const p = this.palm(q, 14); at([p[0], p[1] + 12], .42, i); } const c = this.S.cape.p, e = this.S.tail.p; for (let i = 3; i < 10; i += 2) at([c[2 * i], c[2 * i + 1] + 6], .22 + .02 * i, i); for (let i = 6; i < 14; i += 3) at([e[2 * i], e[2 * i + 1] + 6], .24, i + 1);
  }
  look2() { return this.state === "hurt" ? "hurt" : this.mad ? "burst" : this.eye !== "calm" ? (this.eye === "laugh" ? "smile" : this.eye) : this.shut ? "blink" : this.now && this.at < .5 ? this.heat > .5 && this.turned && this.twirl < .4 ? "blink" : "fight" : this.state === "guard" ? "calm" : this.blink < 0 ? "blink" : "calm"; }
}
// ---------- where things lie in the pictures of tools/fire.json: [across, down], 0..1
const ROOT = [1, 8, 18, .62];      // the sleeves are painted with a stump that belongs under the shoulder of the coat: it stays unseen, the sleeve begins below it
const HEAD = [43.7, 48.8], TIE = [.12, .70], BOOTS = { leg: "n_leg", boot: "n_boot", at: [.285, .52], up: .56 }, COL = [.49, .30], RAP = [.105, .5], BAS = [.30, .5], SK = [[.24, .02], [.78, .98]];
const WRIST = { open: [.46, .07], palm: [.41, .07], back: [.46, .07], fist: [.42, .10], fistB: [.39, .10], throw: [.29, .07] };
