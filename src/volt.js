// The magic of the third hero: lightning. The same swipes as the winds, but it does not blow, it strikes: it jumps from one to the next, leaves sparks on whoever it has touched,
// runs over water, and the longer she fights, the more of a thunderstorm hangs over the road.
import { Air, KIND, wide, floor, link } from "./air.js?v=20270103021756"; import { rank, knows } from "./learn.js?v=20270103021756"; import { clamp, lerp, ease } from "./world.js?v=20270103021756"; import { rgba } from "./gl.js?v=20270103021756";
const { sin, cos, abs, min, max, PI, random, sign, hypot, floor: whole } = Math, R = (a, b) => a + random() * (b - a), pick = (n, k) => n + (1 + random() * k | 0);
/** Her combinations. The last two are hers alone: all sparks explode together; thunder all around her. */
export const VOLT = { fall: ["up", "down"], geyser: ["down", "up"], ladder: ["up", "up"], comet: ["up", "side"], gale: ["side", "side", "side"], cross: ["side", "back"], wave: ["low", "arc"], rush: ["low", "side"], razor: ["arc", "side"], stone: ["down", "side"], rain: ["up", "up", "down"], hunt: ["whirl", "side"], boom: ["arc", "down"], clap: ["down", "down"] };
/** Always the same number for the same question: the bolts keep their shape for a moment instead of trembling with every picture. */
const luck = (a, b) => { const v = sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - whole(v); };
/** The strongest combinations always burn blue. */
const FIERCE = new Set(["gale", "comet", "rain", "boom"]), blueOf = o => o ? 2 : 0;
const MAXV = 6;      // so many sparks one body can carry

export class Volt extends Air {
  sparks = true; mood = 0; calm = 0; seed = 1; flashT = 9; flashK = 0; wild = 0; next = 1; reign = 0; frail = 1.25;      // she strikes hardest, and is hurt most easily
 
  constructor() { super(); this.bolts = []; this.skies = []; this.marks = []; this.cells = []; this.runs = []; this.spears = []; }
  // ---------- blue lightning: the same shapes, hotter. It belongs to one swipe (who.blue), so everything that swipe sets off later is blue too.
  /** Is this one blue? n: a combination, or how full the charge is (0..1). When she is quite carried away, any combination can be. */
  fierce(n) { return typeof n === "number" ? n >= .6 : !!n && n !== "whirl" && (FIERCE.has(n) || (this.mood > .85 && random() < .4)); }
  get blue() { return !!this.who?.blue; }
  /** What flies to her hands while she charges: sparks, no wind. */
  drawn() { return { n: pick("z_s", 4), s: R(.7, 1.2), r: R(0, 6), vr: 12, blue: this.lit }; }
  /** What her hands show: while she charges, the charge. */
  get lit() { return this.br ? this.fierce(this.br.c || 0) : this.blue; }
  /** Blue reaches further, and every card for a larger area makes the difference bigger. */
  get area() { return this.blue ? 1.25 + .1 * rank("wide") : 1; }
  zone(o) { super.zone(o); if (this.blue) { const z = this.z.at(-1), q = this.area; z.rx *= q; z.ry *= q; } }
  add(G, o) { if (this.blue) { const q = this.area; o.blue = true; o.s *= q; if (o.s1) o.s1 *= q; } G.fx.add(o); }
  cuts() { return false; }
  // no wind is drawn for her
  gust() {}
  stroke() {} press(G, x, y, k, f) { this.zone({ k: "down", x, y: y - 330, rx: 210 * (k > 1 ? 1.35 : 1), ry: 560, life: .16, fx: 0, fy: 1750, sky: true, power: k, f }); }
  carry(G, x, y, f, n) { this.dust(G, x + f * 60, y - 130, min(9, n), 420, f * 420); }
  lift(G, x, b, H, n) { for (let i = 0; i < n * .6; i++) G.fx.add({ n: random() < .6 ? "z_s" + (1 + random() * 4 | 0) : "tiny", x: x + R(-90, 90), y: b - R(0, 90), vx: R(-40, 40), vy: -H * R(.9, 1.7), drag: 1.2, g: 260, r: R(0, 6), vr: R(-9, 9), s: R(.4, .9), life: R(.35, .8), end: 1 }); }
  ground(G, x, b, g, k) { if (g === null) { this.dust(G, x, b, 5, 300); return; } this.crown(G, x, b, .8 * k); }
  blade(G, x, y, vx, vy, f, a, s, s1, life) { this.add(G, { n: "z_ball", x, y, vx, vy, vr: 14, s: s * .5, s1: s1 * .5, life: life * .8, end: 1 }); }
  // ---------- what lightning looks like
  /** Small zigzags and bright dust that fly off. */
  dust(G, x, y, n, v, vx = 0, blue = this.blue) { for (let i = 0; i < n; i++) { const a = R(0, 6.28), q = v * R(.35, 1.1); G.fx.add({ n: random() < .62 ? pick("z_s", 4) : random() < .5 ? "tiny" : "spark", x: x + R(-14, 14), y: y + R(-14, 14), vx: vx + cos(a) * q, vy: sin(a) * q - 60, g: 520, drag: 1.5, r: a, vr: R(-11, 11), s: R(.4, .95), life: R(.22, .6), end: 1, blue }); } }
  smoke(G, x, y, n, s = 1) { for (let i = 0; i < n; i++) G.fx.add({ n: pick("z_soot", 2), x: x + R(-34, 34), y: y + R(-20, 20), vx: R(-34, 34), vy: R(-130, -50), sway: 1, r: R(-.5, .5), vr: R(-.8, .8), s: s * R(.35, .6), s1: s * R(.8, 1.2), life: R(.7, 1.3), fade: 1 }); }
  /** A bolt from a to b: points, or questions for where they are now. */
  bolt(a, b, w = 1, T = .2, d = 0) { if (this.bolts.length < 40) this.bolts.push({ a, b, w: this.blue ? w * 1.2 : w, T, t: -d, n: this.seed++, blue: this.blue }); }
  hand(G, k = "n") { return () => G.p.H.palm ? G.p.H.palm(k, 20) : [G.p.x, G.p.y - 150]; }
  /** Both hands on one point. */
  reach(G, b, w, T, d) { this.bolt(this.hand(G), b, w, T, d); this.bolt(this.hand(G, "f"), b, w * .55, T * .8, d); }
  crown(G, x, y, k) { this.add(G, { n: "z_crown", x, y: y + 16, py: 1, s: .55 * k, s1: 1.05 * k, f: random() < .5 ? -1 : 1, life: .2, end: 1 }); this.dust(G, x, y - 14, 4 + 4 * k, 420 + 160 * k); this.marks.push({ n: "z_web", x, y: y + 12, s: .62 * k * this.area, t: 0, T: .34, blue: this.blue }); }
  scorch(x, y, k) { if (this.marks.length > 26) this.marks.shift(); this.marks.push({ n: "z_scorch", x, y: y + 9, s: k, t: 0, T: 6 }); }
  /** A short pale moment. Never more than two in a second, and never fully white. */
  flash(k) { if (this.flashT < .5) return; this.flashT = 0; this.flashB = this.blue; this.flashK = min(.34, k); }
  /** Lightning out of the sky. k: how strong; soft: only weather, nobody is meant. */
  sky(G, x, y, k = 1, o = {}) {
    const g = floor(G, x, y - 60) ?? floor(G, x, y - 400), b = g ?? y; this.skies.push({ x, y: b + 10, w: (.55 + .3 * k) * (this.blue ? 1.2 : 1), t: 0, T: .26 + .08 * k, n: this.seed++, blue: this.blue }); G.sound("strike", min(1, .5 + .25 * k) * (o.soft ? .55 : 1), o.soft ? .85 : 1); this.flash(.12 + .09 * k); G.shake((o.soft ? 3 : 7) * k); if (!o.soft) G.stop = max(G.stop, .03 + .02 * k);
    if (g !== null) { this.crown(G, x, b, .8 + .4 * k); this.scorch(x, b, .6 + .3 * k); this.smoke(G, x, b - 14, 2 + k, .9 + .2 * k); G.fx.bits(G, x, b, 2 + 2 * k | 0, 420 + 130 * k, "rock"); for (const q of [-1, 1]) G.fx.dust(x + q * 40, b + 8, q, .8 + .2 * k); }
    if (o.d) this.after(o.d, () => G.sound("thunder", .7)); return b;
  }
  /** Lightning that runs along the ground, from x to one side. */
  run(G, x, y, f, L, v, k = 1) { this.runs.push({ x, y, f, L, v, k, d: 0, t: 0, who: this.who, last: [x, y] }); }

  // ---------- who is hit
  foes(G, x, y, r, not) { return G.things.filter(o => o.air && o.aim && !o.out && !o.over && !not?.has(o) && (o.K || o.volty || o.wild > 0) && hypot(o.aim[0] - x, (o.aim[1] - y) * 1.2) < r).sort((a, b) => hypot(a.aim[0] - x, a.aim[1] - y) - hypot(b.aim[0] - x, b.aim[1] - y)); }
  /** From the first one it jumps on to the next, and the next: up to n times. All share one list (hit), so nobody is struck twice. */
  chain(G, from, hit, n, z, w = 1, d = 0) {
    let at = from, i = 0; const seen = new Set(hit); for (; i < n; i++) { const [x, y] = at.aim, o = this.foes(G, x, y, 430 * wide() * this.area, seen)[0]; if (!o) break; seen.add(o); const a = at; this.after(d + .055 * (i + 1), () => { this.bolt(() => a.aim, () => o.aim, w * (1 - .08 * i), .22); if (i % 2) G.sound("bolt", .5, 1.1 + .06 * i); this.zone({ ...z, x: o.aim[0], y: o.aim[1], rx: 8, ry: 8, vx: 0, vy: 0, life: .04, hit, f: sign(o.aim[0] - a.aim[0]) || z.f, fx: abs(z.fx) * (sign(o.aim[0] - a.aim[0]) || z.f) }); }); at = o; } return i;
  }
  /** Something was hit by her (see Air.touch): it shakes, burns a little, smokes, and keeps a spark. */
  bite(o, z, G) {
    if (!o.K) return; const k = z.power, wet = o.wet > 0 || o.cold > .35; o.blue = !!z.who?.blue; o.volt = max(o.volt || 0, .34 + .22 * min(3, k)); o.char = min(1, (o.char || 0) + .10 + .10 * k); if (o.mode === "hit") o.stun = (o.stun || 0) + .14; if (k < 2 && !z.boom) o.sparks = min(MAXV, (o.sparks || 0) + 1);
    const [x, y] = o.aim; this.dust(G, x, y, 5 + 2 * min(4, k), 460); this.smoke(G, x, y - 20, 1 + (k >= 2 ? 2 : 0), .8); G.sound("sizzle", .5, wet ? .8 : 1.1); this.mood = min(1, this.mood + .06 + .03 * k); this.calm = 0;
    if (wet && !z.wet && !z.echo) { o.wet = o.cold = 0; o.hp -= .8 * k * G.force; if (!(this.wetT > this.t)) { this.wetT = this.t + 5; G.named("wet"); } this.dust(G, x, y, 10, 620); this.chain(G, o, new Set([o]), 3, { k: "side", fx: 420, fy: -240, power: k, f: z.f, wet: true }, 1.1); }
  }
  /** Where it goes in: a jagged star instead of a puff of air. */
  mark(G, x, y, k) { const s = .7 + .22 * min(4, k); this.add(G, { n: "z_burst", x, y, s: s * .7, s1: s * 1.5, r: R(0, 6), life: .16, end: 1 }); if (k > 1.4) this.add(G, { n: "z_star", x, y, s: s * .12, s1: s * .42, r: R(0, 6), vr: 3, life: .17, end: 1 }); G.sound("airHit", .5, 1.2); G.shake(3); for (let i = 0; i < 2 + k; i++) { const a = R(0, 6.28), r = R(110, 230); this.bolt([x, y], [x + cos(a) * r, y + sin(a) * r], .55, .13); } }
  touch(z, G) { super.touch(z, G); for (const w of G.things) if (w.pool && !w.over && w.live !== z.who && abs(w.x - z.x) < w.w + z.rx && abs(w.y - z.y) < z.ry + 70) this.flood(G, w, z); }
  /** Lightning in water is everywhere at once. */
  /** Water! She laughs, and everything goes faster for a while. */
  glee(G) { if (this.idle) return; const new_ = this.wild <= 0; this.wild = 7; if (new_ && !(this.gleeT > this.t)) { this.gleeT = this.t + 6; G.named("joy"); this.mood = min(1, this.mood + .35); G.sound("chime", .6, 1.3); const q = G.p; this.dust(G, q.x, q.y - 180, 14, 520); } }
  flood(G, w, z) {
    w.live = z.who; w.zap = .8; G.sound("boltL", .8, .85); G.sound("splash", .6); this.flash(.16); for (let i = 0; i < 5; i++) this.after(i * .1, () => { const a = w.x + R(-1, 1) * w.w, b = w.x + R(-1, 1) * w.w; this.bolt([a, w.y - 4], [b, w.y - 4 - R(0, 60)], .7, .16); this.dust(G, a, w.y - 6, 4, 420); });
    this.after(.05, () => { this.zone({ k: "up", x: w.x, y: w.y - 60, rx: w.w - 20, ry: 90, life: .1, fx: 0, fy: -760, power: 2, f: z.f, wet: true }); G.fx.add({ n: "w_splash", x: w.x, y: w.y + 8, py: 1, s: .5, s1: 1.3, life: .3, end: 1 }); });
  }
  // ---------- one swipe
  cast(G, d) { const was = this.who, b = this.boost; if (this.wild > 0) this.boost = 1.25; super.cast(G, d); this.boost = b; if (this.who === was) return; this.mood = min(1, this.mood + .09); this.calm = 0; const p = G.p, q = this.hand(G)(); this.dust(G, q[0], q[1], 7, 420, p.face * 120); if (this.wild > 0) this.lock *= .62; }
  find(k, f) {
    const L = this.log, a = L.at(-1), b = L.at(-2); if (!a || this.t - a.t > link()) return null; const near = b && a.t - b.t < link();
    if (k === "side") { if (a.k === "side") return a.f !== f ? "cross" : near && b.k === "side" && b.f === f && a.n !== "gale" ? "gale" : null; return { low: "rush", arc: "razor", down: "stone", whirl: "hunt", up: "comet" }[a.k] || null; }
    if (k === "down") return a.n === "ladder" ? "rain" : { up: "fall", arc: "boom", low: "fall", down: a.n === "clap" ? null : "clap" }[a.k] || null; if (k === "up") return { down: "geyser", up: a.n === "ladder" ? null : "ladder" }[a.k] || null;
    if (k === "arc" && (a.k === "low" || (a.k === "arc" && !a.n))) return "wave"; return k === "low" && a.k === "low" && !a.n ? "wave" : null;
  }
  /** Chain lightning: straight ahead to the first one, and on from there. */
  side(G, x, y, f, air, p, d, { L = 620, n = 2, k = 1, w = 1, fx = 560, fy = -240 } = {}) {
    L *= this.area;
    G.sound("bolt", .9); const h = y - 150, hit = new Set(), T = this.foes(G, x + f * L * .5, h, L * .5 * wide() + 60).filter(o => (o.aim[0] - x) * f > -20 && abs(o.aim[1] - h) < 210).sort((a, b) => abs(a.aim[0] - x) - abs(b.aim[0] - x)), o = T[0], z = { k: "side", fx: f * fx, fy, power: k * this.boost, f }, to = o ? abs(o.aim[0] - x) : L;
    this.reach(G, o ? () => o.aim : [x + f * L, h + R(-70, 50)], w, .22); if (!o) this.bolt([x + f * L * .55, h], [x + f * L * .9, h + R(-190, 190)], w * .6, .16, .03);
    this.zone({ ...z, x: x + f * (to / 2 + 20), y: h, rx: to / 2 / wide() / this.area + 10, ry: 110, life: .07, hit }); if (o) { if (abs(o.aim[1] - h) > 110) this.zone({ ...z, x: o.aim[0], y: o.aim[1], rx: 10, ry: 10, life: .05, hit }); const e = T.at(-1); this.chain(G, o, hit, n + rank("echo"), z, w); if (e !== o && !hit.has(e)) this.dust(G, ...o.aim, 3, 300); } if (!this.echo) this.dash(G, p, f, air);
  }
  arc(G, x, y, f, air, p, d, k = 1) {
    G.sound("boltUp", .8, k > 1 ? .9 : 1.1); const b = this.boost; super.arc(G, x, y, f, air, p, d, k); const z = this.z.at(-1); this.boost = b;
    for (const [q, u, w] of [[1, 1, 1], [.72, 1.25, .7], [1.2, .7, .7]]) this.bolt(this.hand(G), [x + f * 430 * k * q, y - 150 - 430 * k * u], w * (k > 1 ? 1.2 : 1), .24, .02 * u); this.bolt(() => [z.x - f * 40, z.y + 40], () => [z.x + f * 60, z.y - 60], .9, .3);
  }
  up(G, x, y, f, air, p, d, H = 520, v = 1010, at) { super.up(G, x, y, f, air, p, d, H, v, at); const z = this.z.at(-1), g = z.y + H / 2 - 20; G.sound("boltUp", .9); for (let i = 0; i < 3; i++) this.bolt([z.x + (i - 1) * 46, g], [z.x + (i - 1) * 70 + R(-40, 40), g - H * R(.85, 1.1)], i === 1 ? 1.15 : .7, .26, i * .025); this.reach(G, [z.x, g], .7, .16); }
  low(G, x, y, f, air, p) { G.sound("boltL", .7, 1.2); const g = floor(G, x + f * 60, y - 20), b = g ?? y; super.low(G, x, y, f, air, p); this.reach(G, [x + f * 110, b], .9, .18); if (g !== null) this.run(G, x + f * 80, b, f, 760, 1700); }
  /** The big one from the sky. It looks for somebody near where she points. */
  slam(G, x, y, k = 1, f = 1) {
    const near = this.foes(G, x, y - 60, 230 * k).filter(o => !o.up)[0], X = near ? near.x : x, b = this.sky(G, X, y, k); if (k > 1) for (const q of [-1, 1]) this.after(.07, () => this.sky(G, X + q * 150, y, .8));
    this.zone({ k: "down", x: X, y: b - 80, rx: 210 * k, ry: 130, life: .12, fx: 260, fy: -640 * (k > 1 ? 1.15 : 1), away: X, power: k, f }); if (k > 1 || rank("quake")) for (const q of [-1, 1]) { const L = 300 * k + 180 * rank("quake"); this.run(G, X + q * 60, b, q, L, 1500); this.zone({ k: "low", x: X + q * 120, y: b - 60, rx: 70, ry: 80, vx: q * 1500, life: L / 1500, fx: q * 340, fy: -560, trip: true, f: q, power: .8 }); } for (const w of G.ways) if (w.hit && w.lv !== undefined && x > w.x0 && x < w.x1) w.hit(700);
  }
  // ---------- combinations
  gale(G, x, y, f, air, p) { this.side(G, x, y, f, air, p, 0, { L: 900, n: 7, k: 2, w: 1.5, fx: 1100, fy: -480 }); G.sound("boltL", 1); G.shake(9); G.stop = .05; this.flash(.2); const h = y - 150; for (let i = 0; i < 4; i++) this.bolt(this.hand(G, i % 2 ? "f" : "n"), [x + f * R(600, 980), h + (i - 1.5) * 120], .8, .26, i * .03); }
  comet(G, x, y, f, air, p) { super.comet(G, x, y, f, air, p); const z = this.z.at(-1); G.sound("boltL", 1); for (let i = 0; i < 5; i++) this.bolt(this.hand(G, i % 2 ? "f" : "n"), [x + f * R(760, 1050), y - 440 + i * 105], .9, .24, i * .02); this.bolt(() => [z.x, z.y - 240], () => [z.x, z.y + 240], 1.3, .4); }
  cross(G, x, y, f, air, p) { super.cross(G, x, y, f, air, p); const cx = x + f * 210, h = y - 140; G.sound("boltL", .9); for (const q of [-1, 1]) for (let i = 0; i < 2; i++) this.bolt([cx + q * 620, h - 60 + i * 110], [cx, h + R(-30, 30)], 1, .3, i * .05); this.after(.36, () => this.sky(G, cx, y, 1.5)); }
  wave(G, x, y, f, air, p) { super.wave(G, x, y, f, air, p); G.sound("boltL", .8); }
  /** She herself becomes the lightning. */
  rush(G, x, y, f, air, p) { const from = [p.x, p.y - 140], b = this.t; super.rush(G, x, y, f, air, p); G.sound("boltL", 1, 1.1); this.ghost = { t: 0, T: p.dash + .05 }; this.flash(.14); for (let i = 0; i < 3; i++) this.bolt([from[0], from[1] + (i - 1) * 70], () => [p.x, p.y - 140 + (i - 1) * 50], i === 1 ? 1.5 : .9, p.dash + .22); this.after(p.dash, () => { this.dust(G, p.x, p.y - 130, 14, 620); this.crown(G, p.x, p.y, 1); }); }
  razor(G, x, y, f, air, p) { for (let i = 0; i < 3; i++) this.after(i * .11, () => { const e = this.echo; this.side(G, p.x, p.y, f, air, p, 0, i < 2 ? { L: 760, n: 1, k: 1, fx: 200, fy: -110 } : { L: 820, n: 4, k: 2.2, w: 1.4, fx: 1050, fy: -500 }); this.echo = e; }); }
  /** Down, then to the side: one strike after the other walks away from her. */
  stone(G, x, y, f, air, p) { if (air) { this.gale(G, x, y, f, air, p); return; } G.sound("charge", .5, 1.4); for (let i = 0; i < 5; i++) this.after(.04 + i * .1, () => { const X = x + f * (180 + i * 175), g = floor(G, X, y - 40); if (g === null || abs(g - y) > 120) return; this.sky(G, X, y, .9); this.zone({ k: "stone", x: X, y: g - 80, rx: 105, ry: 130, life: .08, fx: f * 260, fy: -860, power: 1.8, f }); }); }
  /** Every spark she has left on somebody explodes, all at once, and the bolts jump between them. */
  boom(G, x, y, f, air, p) {
    const L = G.things.filter(o => o.K && !o.out && o.sparks > 0 && abs(o.x - p.x) < 1300); if (!L.length) { this.slam(G, x + f * 90, y, 1.4, f); return; } G.sound("charge", .5, 1.8); for (const o of L) this.bolt(this.hand(G), () => o.aim, .6, .2);
    this.after(.14, () => { G.sound("burst", 1); G.shake(8 + 3 * L.length); G.stop = .09; this.flash(.3); L.forEach((o, i) => { const n = o.sparks; o.sparks = 0; if (o.out) return; const [a, b] = o.aim; this.add(G, { n: "z_burst", x: a, y: b, s: .5, s1: 1.1 + .22 * n, r: R(0, 6), life: .24, end: 1 }); this.add(G, { n: "z_star", x: a, y: b, s: .2, s1: .42 + .1 * n, r: R(0, 6), vr: 2, life: .2, end: 1 }); this.dust(G, a, b, 6 + 2 * n, 700); if (L[i + 1]) this.bolt([a, b], L[i + 1].aim, 1.2, .3); this.zone({ k: "nova", x: a, y: b, rx: 90 + 26 * n, ry: 90 + 26 * n, life: .08, fx: 420, fy: -620, away: a - f, power: 1.2 + .55 * n, f, boom: true }); }); }); if (air) p.vy = min(p.vy, -300);
  }
  /** Down twice: thunder all around her. */
  clap(G, x, y, f, air, p) { if (air) { this.down(G, x, y, f, air, p, 0, 2); return; } p.safe = max(p.safe, .3); for (const [q, d] of [[-150, 0], [150, .05], [-330, .1], [330, .15]]) this.after(d, () => { this.sky(G, x + q, y, 1); }); this.add(G, { n: "z_ring", x, y: y + 6, s: .4, s1: 1.7, life: .34, end: 1 }); this.zone({ k: "nova", x, y: y - 110, rx: 430, ry: 210, life: .12, fx: 640, fy: -700, away: x, power: 2, f }); this.after(.3, () => G.sound("thunder", .9)); }
  /** A small thunderstorm of its own. It hangs over them and strikes whoever is below. */
  whirl(G, x, y, f, air, p) { p.H.twirl = 0; G.sound("charge", .7, 1.2); G.sound("thunder", .8, 1.2); for (const q of rank("twins") ? [-f, f] : [f]) this.cells.push({ x: x + q * 240, y: (floor(G, x + q * 240, y - 60) ?? y) - 500, f: q, v: 40, t: 0, T: 2.7 + .7 * rank("eye"), d: .3, who: this.who, w: (1 + .3 * rank("eye")) * wide() }); this.bolt(this.hand(G), [x + f * 240, y - 480], 1, .24); this.bolt(this.hand(G, "f"), [x + f * 200, y - 480], .8, .24, .04); if (air) p.vy = min(p.vy, -420); }
  twice() { return null; }
  hunt(G, x, y, f, air, p) { const w = this.cells.at(-1); this.side(G, x, y, f, air, p); if (!w) { this.whirl(G, x, y, f, air, p); return; } w.f = f; w.v = 460; if (this.blue) w.who = { ...w.who, blue: true }; w.t = min(w.t, .5); w.fast = 1; G.sound("thunder", .8, 1.3); }
  /** Everything: for a few seconds the whole sky belongs to her. */
  storm(G) {
    const p = G.p; this.who = { src: "storm", blue: true }; this.echo = false; this.reign = 2.7; p.safe = max(p.safe, 3); p.dive = 0; p.H.magic("up"); p.H.hold = 1; G.named("storm"); G.stop = .16; G.shake(16); this.mood = 1; G.sound("charge", 1); G.sound("thunder", 1);
    for (let i = 0; i < 15; i++) this.after(.35 + i * .13, () => { const L = this.foes(G, p.x, p.y - 200, 900), o = L[i % (L.length || 1)], x = o && i % 3 ? o.x : lerp(G.v.l + 60, G.v.r - 60, random()), g = this.sky(G, x, p.y, 1.2 + .5 * random(), { d: i % 5 ? 0 : .2 }); this.zone({ k: "up", x, y: g - 200, rx: 130, ry: 300, life: .08, fx: 0, fy: -620, power: 1.7, f: p.face }); p.H.magic(i % 2 ? "up" : "whirl"); });
    this.after(2.4, () => { this.burst(G, p.x, p.y - 150, 780, 5, p.face); G.quake = 10; p.H.hold = 0; });
  }
  burst(G, x, y, r, k, f) {
    const big = k > 3, g = floor(G, x, y); G.sound("burst", big ? 1 : .7, big ? 1 : 1.3); G.shake(big ? 18 : 9); G.stop = max(G.stop, big ? .11 : .05); this.flash(big ? .34 : .18); this.zone({ k: "nova", x, y, rx: r, ry: r * .9, life: .12, fx: 640 + 110 * k, fy: -520 - 90 * k, away: x, power: k, f, boom: true }); const s = r * wide() / 250;
    this.add(G, { n: "z_star", x, y, s: s * .3, s1: s * 1.05, life: .24, r: R(0, 6), vr: 2, end: 1 }); this.add(G, { n: "z_burst", x, y, s: s * .8, s1: s * 2.2, life: .3, r: R(0, 6), vr: -1, end: 1 }); this.dust(G, x, y, 12 + 4 * k, 900); this.smoke(G, x, y, 4 + k, 1.3); for (let i = 0; i < 5 + 2 * k; i++) { const a = (i + random()) / (5 + 2 * k) * 6.28; this.bolt([x, y], [x + cos(a) * r * R(.8, 1.2), y + sin(a) * r * R(.6, .95)], R(.6, 1.2), R(.2, .34), R(0, .05)); }
    if (g !== null && g - y < 420) { this.crown(G, x, g, 1.4); this.scorch(x, g, 1.3); G.fx.bits(G, x, g, 3 + 2 * k, 560, "rock"); for (const q of [-1, 1]) this.run(G, x, g, q, r, 1600); }
  }
  sphere(g, x, y, r, a, c) { const k = r / 105, n = whole(this.t * 16); g.put("z_ball", x, y, { a: a * .6, sx: k, sy: k }); for (let i = 0; i < 3 + 3 * c; i++) { const b = luck(n, i) * 6.28, d = r * (.9 + .5 * luck(n, i + 9)); g.put("z_s" + (1 + whole(luck(n, i + 5) * 4)), x + cos(b) * d, y + sin(b) * d, { a: b, sx: .9, sy: .9 }); } }
  // ---------- the lightning spear: a swipe, the finger stays, and lets go before the ball is full
  loose(G, b) {
    const p = G.p, { x, y, f } = b, c = b.c || 0; if (b.t < .2 || c >= 1 || b.d === 6 || b.d === 2 || b.d === "whirl") { super.loose(G, b); return; }
    this.lock = .2; p.H.magic("side"); this.who = { src: "hold", blue: this.fierce(c) }; this.echo = false; G.named("spear"); G.sound("boltL", 1, 1.15 - .25 * c); G.sound("strike", .6 + .3 * c, 1.25); G.shake(5 + 5 * c); G.stop = max(G.stop, .03); this.flash(.1 + .1 * c); p.vx = -f * 160 * c;
    for (const o of b.has.keys()) if (!o.out && o.up) { o.air({ k: "throw", fx: f * 1500, fy: -300, power: 1.2 + 1.6 * c, f }, G); this.bite(o, { power: 1 + c, f, who: this.who, echo: true }, G); this.struck(G, o.aim[0], o.aim[1], 1.5); }
    const v = 2300, z = { k: "spear", x: x + f * 60, y, rx: 90, ry: 100, vx: f * v, life: .55, fx: f * 900, fy: -340, power: 1.2 + 1.8 * c, f }; this.zone(z); this.spears.push({ x: x + f * 60, y, f, v, t: 0, T: .55, d: 0, s: (.8 + .4 * c) * this.area, who: this.who, n: this.seed++ });
    this.add(G, { n: "z_burst", x: x + f * 40, y, s: .5, s1: 1.1 + .5 * c, r: R(0, 6), life: .16, end: 1 }); this.dust(G, x, y, 10 + 8 * c, 640, -f * 200); this.reach(G, [x + f * 90, y], .9, .12);
  }
  /** On its way it lashes out at the ground, and leaves broken bolts behind. */
  fly(s, h, G) {
    s.t += h; s.x += s.f * s.v * h; if ((s.d -= h) > 0) return; s.d = .045; const was = this.who; this.who = s.who; const g = floor(G, s.x, s.y), X = s.x - s.f * 190 * s.s; this.bolt([X, s.y + R(-20, 20)], [X - s.f * R(160, 260), s.y + R(-70, 70)], .6, .2); if (g !== null && g - s.y < 420) { this.bolt([s.x, s.y], [s.x + s.f * R(-60, 60), g], .6, .13); G.fx.dust(s.x, g + 8, -s.f, .9); this.dust(G, s.x, g - 8, 2, 380); } this.dust(G, X, s.y, 2, 300); this.who = was;
  }
  /** Cut out of paper like everything else: ink, then yellow, then the pale core. The shaft is a zigzag that jumps twenty times a second. */
  spear(g, s) {
    const n = whole(this.t * 20) + s.n, m = n % 2 ? 1 : -1, k = s.s * min(1, .55 + s.t * 8) * min(1, (s.T - s.t) * 9), at = (u, v) => [s.x + s.f * u * k, s.y + m * v * k], J = i => 26 * (luck(n, i) - .5), P = [[-470, J(1), 1], [-352, -30 + J(2), 5], [-368, 20 + J(3), 7], [-226, -28 + J(4), 9], [-246, 24 + J(5), 10], [-96, -20 + J(6), 11], [-112, 16 + J(7), 12], [40, 0, 12]];
    // the blade, and thorns that point backwards: [front, back, half width, notch, moved up or down]
    const H = [[262, -30, 40, 44, 0], [34, -96, 30, -22, 0], [-190, -262, 21, -214, -10], [-300, -356, 15, -318, 10]];
    g.shade = blueOf(s.who.blue); const quad = (A, B, C, D, c) => g.four(A, B, C, D, c);
    for (const [e, z, c] of [[7, 1, rgba(.145, .106, .114, 1)], [0, 1, rgba(1, .86, .26, 1)], [0, .42, rgba(1, .98, .84, 1)]]) {
      for (let i = 0; i < 7; i++) { const [a, b, w] = P[i], [d, h, q] = P[i + 1], l = hypot(d - a, h - b) || 1, x = -(h - b) / l, y = (d - a) / l, r = w * z + e, t = q * z + e; quad(at(a + x * r, b + y * r), at(d + x * t, h + y * t), at(d - x * t, h - y * t), at(a - x * r, b - y * r), c); }
      for (const [u, v, w, o, y] of H) { const m = lerp(o, u, .35), F = q => m + (q - m) * z; quad(at(F(u) + 3.4 * e, y), at(F(v) - 1.7 * e, y - w * z - 1.5 * e), at(F(o) - 1.2 * e, y), at(F(v) - 1.7 * e, y + w * z + 1.5 * e), c); }
    }
    for (let i = 0; i < 3; i++) this.line(g, ...at(-420 + 150 * i, 50 * (luck(n, i + 20) - .5)), ...at(-250 + 170 * i, 110 * (luck(n, i + 30) - .5)), .5, n * 7 + i);
    g.shade = 0;
  }
  /** In she comes: with a strike, where else. */
  join(G) { const p = G.p; this.who = { src: "join" }; this.echo = true; this.sky(G, p.x, p.y, 1.1); this.zone({ k: "nova", x: p.x, y: p.y - 130, rx: 240, ry: 190, life: .07, fx: 520, fy: -440, away: p.x, power: .9, f: p.face }); }
  /** Her guard is a barrier of pure lightning: a cage of bolts all around her that never stands still, nothing solid and nothing out of the ground. Both hands feed it; a blow that hits it makes it burst outwards. */
  shield(g, p) {
    const u = ease(p.guardT / .12), hit = max(0, p.guardHit) * 4, n = whole(this.t * 15), X = p.x + p.face * 8, Y = p.y - 138, r = (150 + 20 * hit + 4 * sin(this.t * 22)) * u, at = (i, N, m) => { const a = i / N * 6.28 + this.t * .9, q = r * (.93 + .14 * luck(m, i % N)); return [X + cos(a) * q, Y + sin(a) * q * 1.12]; };
    for (const [N, w, k] of [[7, .72, 0], [5, .5, 50]]) for (let i = 0; i < N; i++) { const m = n + k, A = at(i, N, m), B = at((i + 1) % N, N, m); this.line(g, A[0], A[1], B[0], B[1], (w + .3 * hit) * u, m * 3 + i); }
    for (const k of ["n", "f"]) { const q = this.hand(window.G, k)(), B = at(whole(luck(n, k === "n" ? 3 : 4) * 7), 7, n); this.line(g, q[0], q[1], B[0], B[1], .5 * u, n * 5 + (k === "n" ? 1 : 2)); }
    for (let i = 0; i < 5 + 5 * hit; i++) { const a = luck(n, i + 80) * 6.28, q = r * (1.02 + (.16 + .5 * hit) * luck(n, i + 90)); g.put("z_s" + (1 + (n + i) % 4), X + cos(a) * q, Y + sin(a) * q * 1.12, { a, sx: 1.05, sy: 1.05 }); }
    if (hit > .05) { const x = X + p.face * r * .96; g.put("z_burst", x, Y, { a: n, sx: .5 + .8 * hit, sy: .5 + .8 * hit }); for (let i = -1; i < 2; i++) this.line(g, x, Y, x + p.face * (120 + 90 * hit), Y + i * 90 + 40 * (luck(n, i + 5) - .5), .6 * hit + .2, n + 60 + i); }
  }

  /** A blow has hit her barrier. */
  stopped(G, x, y, k) { G.sound("bolt", .7 + .2 * k, .9); this.flash(.05 * k); this.mark(G, x, y, k); this.dust(G, x, y, 8 * k, 620); }
  // ---------- time goes on
  step(h, G) {
    super.step(h, G); const p = G.p; this.flashT += h; this.calm += h; this.reign -= h; if (this.wild > 0) { this.wild -= h; this.lock -= h * .5; } if (!this.idle) p.H.joy = this.wild > 0 ? 1 : 0; if (this.ghost && (this.ghost.t += h) > this.ghost.T) this.ghost = null;
    for (const [k, L] of [["bolts", this.bolts], ["skies", this.skies], ["marks", this.marks]]) if (L.length) { for (const b of L) b.t += h; this[k] = L.filter(b => b.t < b.T); }
    if (this.runs.length) { const was = this.who; for (const r of this.runs) { this.who = r.who; r.t += h; r.x += r.f * r.v * h; r.L -= r.v * h; const g = floor(G, r.x, r.y - 60); if (g === null || abs(g - r.y) > 80) { r.L = 0; continue; } r.y = g; if ((r.d -= h) <= 0) { r.d = .035; const to = [r.x, g + 2]; this.bolt(r.last, to, .75 * r.k, .22); this.bolt([r.x, g], [r.x + r.f * R(10, 60), g - R(50, 130)], .5, .12); r.last = to; this.dust(G, r.x, g - 8, 2, 330); if (random() < .4) G.fx.dust(r.x, g + 8, r.f, .7); if (random() < .3) this.smoke(G, r.x, g - 6, 1, .6); } } this.who = was; this.runs = this.runs.filter(r => r.L > 0); }
    if (this.spears.length) { for (const s of this.spears) this.fly(s, h, G); this.spears = this.spears.filter(s => s.t < s.T); }
    for (const c of this.cells) this.cell(c, h, G); this.cells = this.cells.filter(c => c.t < c.T);
    // who has been hit shakes, smokes and cools down again
    for (const o of G.things) { if (!o.K) continue; if (o.wet > 0) { o.wet -= h; if (random() < h * 9) G.fx.add({ n: "w_drop", x: o.x + R(-.6, .6) * o.rad, y: o.aim[1] + R(-20, 40), g: 1200, s: .45, life: .35, end: 1 }); } if (o.volt > 0) { o.volt -= h; if (random() < h * 26) this.dust(G, o.aim[0] + R(-.6, .6) * o.rad, o.aim[1] + R(-.8, .8) * o.rad, 1, 240, 0, o.blue); } if (o.char > 0) { if (random() < h * (3 + 9 * o.char) * (o.out ? .7 : 1)) this.smoke(G, o.aim[0] + R(-.5, .5) * o.rad, (o.out ? o.y - 20 : o.aim[1] - 20), 1, .45 + .3 * o.char); o.char -= h * .11; } }
    if (this.idle) { this.mood = max(0, this.mood - h * .3); return; }
    if (this.calm > 3) this.mood = max(G.wet ? .4 : 0, this.mood - h * .16); this.weather(h, G);
  }
  /** While she fights, the weather joins in: small strikes all over the picture, most of them near somebody who deserves it. */
  weather(h, G) {
    if (this.mood < .22 || G.mode !== "play" || G.camp || (this.next -= h * (.35 + 1.5 * this.mood)) > 0) return; this.next = R(.5, 1.5); const p = G.p, V = G.v, L = this.calm < 3 ? this.foes(G, p.x, p.y - 150, 1100) : [], o = L.length && random() < .6 ? L[random() * L.length | 0] : null; let x = o ? o.x + R(-90, 90) : R(V.l + 40, V.r - 40); if (!o && abs(x - p.x) < 150) x += 260 * (sign(x - p.x) || 1);
    if (random() < .3) { const y = V.t + R(90, 190); this.bolt([x - R(120, 320), y], [x + R(120, 320), y + R(-60, 80)], .9, .24); G.sound("thunder", .45, R(.9, 1.2)); this.flash(.09); return; }      // from cloud to cloud
    const g = this.sky(G, x, p.y, .7, { soft: true }); if (!o) return; const e = this.echo, w = this.who; this.echo = true; this.who = { src: "sky" }; this.zone({ k: "side", x, y: g - 90, rx: 90, ry: 120, life: .06, fx: 0, fy: -200, power: .7, f: sign(o.x - p.x) || 1 }); this.echo = e; this.who = w;
  }
  cell(c, h, G) {
    c.t += h; c.x += c.f * c.v * h; if (c.fast) { const o = this.foes(G, c.x, c.y + 400, 700).find(o => (o.x - c.x) * c.f > -60); if (o && abs(o.x - c.x) < 90) c.x -= c.f * c.v * h * .85; } if (c.t < .35 || (c.d -= h) > 0) return; c.d = c.fast ? .24 : .36; const L = this.foes(G, c.x, c.y + 420, 330 * c.w), o = L[whole(random() * min(3, L.length))], x = o ? o.x : c.x + R(-150, 150) * c.w, a = this.who, e = this.echo; this.who = c.who; this.echo = false;
    const b = this.sky(G, x, c.y + 520, .8, { soft: !o }), s = this.skies.at(-1); s.top = c.y + 40; s.sx = c.x; if (o) this.zone({ k: "up", x, y: b - 90, rx: 95, ry: 170, life: .07, fx: 0, fy: -560, power: 1.1, f: c.f }); this.who = a; this.echo = e;
  }

  // ---------- painting
  /** One painted zigzag from here to there; long ones are made of several with a crooked line between them. New shape for every n. */
  line(g, x0, y0, x1, y1, w, n) {
    const dx = x1 - x0, dy = y1 - y0, l = hypot(dx, dy); if (l < 6) return; const m = max(1, Math.ceil(l / 420)), ux = -dy / l, uy = dx / l; let ax = x0, ay = y0;
    for (let i = 1; i <= m; i++) { const q = i === m ? 0 : (luck(n, i) - .5) * l * .22, u = i / m, bx = x0 + dx * u + ux * q, by = y0 + dy * u + uy * q, L = hypot(bx - ax, by - ay), k = "z_long" + (1 + whole(luck(n, i + 20) * 3)), P = g.parts[k], sx = (L + 14) / (P.w - 2 * P.m); g.put(k, (ax + bx) / 2, (ay + by) / 2, { a: Math.atan2(by - ay, bx - ax), sx: luck(n, i + 40) < .5 ? -sx : sx, sy: w * (luck(n, i + 60) < .5 ? -1 : 1) * min(1.9, .8 + L / 420) }); ax = bx; ay = by; }
  }
  back(g, G) {
    g.shade = 0; const V = G.v, m = ease(this.mood), W = V.r - V.l, k = this.t; if (m > .02) { // the sky over her fight
      const c = rgba(.30, .24, .42, .30 * m), c0 = rgba(.30, .24, .42, 0); g.rows("white", [[V.l - 60, V.r + 60, V.t - 60, c], [V.l - 60, V.r + 60, V.t + (V.b - V.t) * .5, rgba(.30, .24, .42, .14 * m)], [V.l - 60, V.r + 60, V.b + 60, c0]]);
      for (let i = 0; i < 6; i++) { const S = 640, X = ((i * S + k * (14 + 5 * (i % 3)) - V.l * (.35 + .1 * (i % 2))) % (6 * S) + 6 * S) % (6 * S) - S, n = i % 2 ? "z_cloud2" : "z_cloud1"; g.put(n, V.l + X, V.t + (i % 2 ? 70 : 30) - 260 * (1 - m) + 8 * sin(k * .9 + i), { sx: (i % 3 ? 1 : -1) * 1.05, sy: 1, c: rgba(.92, .90, .96, min(1, m * 1.8)) }); } }
    for (const q of this.marks) { g.shade = blueOf(q.blue); const u = q.t / q.T, z = q.n === "z_scorch"; g.put(q.n, q.x, q.y, { sx: q.s * (z ? 1 : .8 + .4 * u), sy: q.s * (z ? 1 : 1 - u * .5), c: rgba(1, 1, 1, z ? min(1, (1 - u) * 2.5) : whole(q.t * 26) % 3 === 2 ? .35 : 1) }); }
    g.shade = 0; for (const c of this.cells) if (c.t < c.T) { const u = ease(c.t / .3) * ease((c.T - c.t) / .3), j = 3 * sin(k * 50); g.put("z_cloud2", c.x + j, c.y, { sx: .62 * u * c.w, sy: .95 * u }); g.put("z_cloud1", c.x - 20 - j, c.y - 46, { sx: .44 * u * c.w, sy: .66 * u }); }
  }
  draw(g, G) {
    g.shade = 0; const p = G.p, V = G.v, n0 = whole(this.t * 20), b = this.br; if (b && b.t > .06) { g.shade = blueOf(this.lit); this.sphere(g, b.x, b.y, (24 + 74 * b.c) * (1 + .05 * sin(this.t * 40)), b.a, b.c); const n = n0 * 3; for (const k of ["n", "f"]) { const q = this.hand(G, k)(); this.line(g, q[0], q[1], b.x, b.y, .5, n + (k === "n" ? 1 : 2)); } for (let i = 0; i < 2 + 3 * b.c; i++) { const a = luck(n0, i + 3) * 6.28, r = 150 + 200 * b.c; this.line(g, b.x, b.y, b.x + cos(a) * r, b.y + sin(a) * r * .8, .5, n + i + 5); } }
    for (const q of this.balls) { g.shade = blueOf(q.who.blue); this.sphere(g, q.x, q.y, q.r, q.a, 1); for (let i = 0; i < 3; i++) { const a = luck(n0, i) * 6.28; this.line(g, q.x, q.y, q.x + cos(a) * 260, q.y + sin(a) * 200, .6, n0 + i * 11); } }
    for (const s of this.spears) this.spear(g, s);
    // sparks and shocks on those she has touched
    for (const o of G.things) { if (!o.K || o.out || o.gone || !(o.volt > 0 || o.sparks > 0) || o.x < V.l - 200 || o.x > V.r + 200) continue; g.shade = blueOf(o.blue); const [x, y] = o.aim, r = o.rad * .95; if (o.volt > 0) for (let i = 0; i < 4; i++) { const a = luck(n0 + o.hx, i) * 6.28, d = luck(n0 + o.hx, i + 7), X = x + cos(a) * r * d, Y = y + sin(a) * r * 1.3 * d; if (i < 2) this.line(g, X, Y, X + (luck(n0, i + 30) - .5) * 150, Y + (luck(n0, i + 33) - .5) * 190, .5, n0 + i * 5 + (o.hx | 0)); else g.put("z_s" + (1 + (n0 + i) % 4), X, Y, { a, sx: 1.1, sy: 1.1 }); }
      for (let i = 0; i < (o.sparks || 0); i++) { const a = this.t * 4.4 + i / o.sparks * 6.28, q = r * 1.12; g.put("z_s" + (1 + i % 4), x + cos(a) * q, y - 10 + sin(a) * q * .42, { a: a * 2 + whole(this.t * 12), sx: .8, sy: .8 }); } }
    g.shade = 0; if (p.guardT > 0 && !this.idle) this.shield(g, p);
    for (const c of this.cells) if (c.t < c.T - .2 && c.t > .25 && (g.shade = blueOf(c.who.blue), true)) for (let i = 0; i < 2; i++) this.line(g, c.x + (luck(n0, i) - .5) * 380, c.y + 10, c.x + (luck(n0, i + 3) - .5) * 380, c.y + 50, .5, n0 + i);
    for (const q of this.bolts) { if (q.t < 0) continue; g.shade = blueOf(q.blue); const u = q.t / q.T, A = typeof q.a === "function" ? q.a() : q.a, B = typeof q.b === "function" ? q.b() : q.b, k = min(1, (1 - u) * 2.2) * min(1, .5 + u * 6), n = q.n * 31 + whole(q.t * 22); this.line(g, A[0], A[1], B[0], B[1], q.w * k, n); if (q.w >= .9) { const e = .3 + .5 * luck(n, 71), X = lerp(A[0], B[0], e), Y = lerp(A[1], B[1], e); g.put("z_s" + (1 + n % 4), X, Y, { a: luck(n, 72) * 6, sx: 1.3 * k, sy: 1.3 * k }); } if (u < .5) g.put("z_burst", B[0], B[1], { a: n, sx: .5 * q.w * k, sy: .5 * q.w * k }); }
    for (const s of this.skies) { g.shade = blueOf(s.blue); const u = s.t / s.T, n = s.n * 17 + whole(s.t * 15), k = "z_sky" + (1 + n % 3), P = g.parts[k], top = s.top ?? V.t - 80, H = max(80, s.y - top); if (whole(s.t * 30) % 4 === 3) continue; const w = 1.35 * s.w * (1 - .5 * u) * min(1, .45 + H / 1200); g.put(k, s.sx === undefined ? s.x : lerp(s.x, s.sx, .3), s.y, { py: 1, sx: w * (n % 2 ? 1 : -1), sy: H / (P.h - 2 * P.m), a: s.sx === undefined ? 0 : Math.atan2(s.sx - s.x, H) * .7 }); if (u < .6) g.put("z_burst", s.x, s.y - 16, { a: n, sx: 1.1 * s.w, sy: .8 * s.w }); }
    g.shade = 0; if (this.flashT < .13 && this.flashK > 0) { const c = rgba(this.flashB ? .84 : 1, this.flashB ? .91 : .97, this.flashB ? 1 : .82, this.flashK * (1 - this.flashT / .13)); g.rows("white", [[V.l - 60, V.r + 60, V.t - 60, c], [V.l - 60, V.r + 60, V.b + 60, c]]); }
  }
}
