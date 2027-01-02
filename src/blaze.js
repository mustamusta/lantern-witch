// The magic of the fourth hero: fire. As long as she is calm her rapier writes it into the air, and every hit makes her hotter. When she lets go she throws the rapier away:
// then meteors fall, a phoenix flies through the picture and the ground burns, until nothing is left of it and she catches the rapier again.
import { loop } from "./sound.js?v=20270103021756";
import { Air, wide, floor, link } from "./air.js?v=20270103021756"; import { rank } from "./learn.js?v=20270103021756"; import { clamp, lerp, ease } from "./world.js?v=20270103021756"; import { rgba } from "./gl.js?v=20270103021756";
const { sin, cos, abs, min, max, PI, random, sign, hypot, atan2, floor: whole } = Math, R = (a, b) => a + random() * (b - a), TAU = 6.2832;
/** Her combinations. The last two are hers alone: everybody who burns explodes; a ring of fire around her. */
export const BLAZE = { fall: ["up", "down"], geyser: ["down", "up"], ladder: ["up", "up"], comet: ["up", "side"], gale: ["side", "side", "side"], cross: ["side", "back"], wave: ["low", "arc"], rush: ["low", "side"], razor: ["arc", "side"], stone: ["down", "side"], rain: ["up", "up", "down"], hunt: ["whirl", "side"], boom: ["arc", "down"], clap: ["down", "down"] };
const INK = rgba(.145, .092, .11), ORANGE = rgba(.98, .47, .09), RED = rgba(.80, .22, .13), YELLOW = rgba(1, .78, .28), ROCK = rgba(.30, .20, .22), ROCK2 = rgba(.44, .30, .29), luck = (a, b) => { const v = sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - whole(v); };
/** How long she is beside herself. */
const RAGE = 12, PLANT = { fernBig: 1, fernSmall: 1, berry: 1, blue: 1, shrooms: 1, shroomsS: 1 };

export class Blaze extends Air {
  heat = 0; calm = 0; mad = 0; tint = 0;
  constructor() { super(); this.fl = []; this.pits = []; this.cols = []; this.lances = []; this.rocks = []; this.birds = []; this.waves = []; this.slabs = []; this.cracks = []; this.booms = []; this.sun = null; this.rumble = 0; this.iron = null; this.big = {}; }
  leave() { super.leave(); if (this.mad > 0) this.mad = .01; }
  /** The bar for the big one waits until she is herself again. */
  get reign() { return this.mad; }
  /** As long as it lasts she doesn't touch the ground, and little can hurt her. */
  get flies() { return this.mad > 0; } get frail() { return this.mad > 0 ? .6 : 1; }
  low0(G) { return G.p.sky ?? G.p.y; }
  /** From here on what she touches catches fire. */
  get hot() { return this.mad > 0 || rank("ember") > 0 || this.heat > .5 || !!this.who?.combo; }
  zone(o) { super.zone({ ...o, fire: o.fire ?? this.hot }); }
  drawn() { return { n: random() < .4 ? "spark" : "tiny", s: R(.7, 1.2), c: rgba(1, R(.5, .78), .26) }; }
  // no wind is drawn for her
  stroke() {}
  /** The rapier cuts as long as she holds it; in the burst there is only fire. */
  cuts(z) { return !(this.mad > 0) && z.k !== "nova" && z.k !== "down"; }
  gust(G, x, y, s = 1) { this.embers(G, x, y, 6 * s, 260); }
  blade(G, x, y, vx, vy, f, a, s, s1, life) { this.lances.push({ x, y, vx, vy, t: 0, T: life, s: s * (.7 + .5 * this.heat), n: random() * 99 }); }
  press(G, x, y, k, f) { this.zone({ k: "down", x, y: y - 330, rx: 210 * (k > 1 ? 1.35 : 1), ry: 560, life: .16, fx: 0, fy: 1750, sky: true, power: k, f }); }
  carry(G, x, y, f, n) { this.embers(G, x + f * 60, y - 130, min(12, n), 420, f * 420); }
  lift(G, x, b, H, n) { for (let i = 0; i < n * .7; i++) this.embers(G, x + R(-80, 80), b - R(0, 80), 1, 160, 0, -H * R(.6, 1.2)); }
  ground(G, x, b, g, k) { this.embers(G, x, b - 10, 8 * k, 420, 0, -160); if (g === null) return; for (const q of [-1, 1]) G.fx.dust(x + q * 40, b + 8, q, .9 * k); this.ring(G, x, b, k); }
  // ---------- what fire looks like
  embers(G, x, y, n, v, vx = 0, vy = -60) { for (let i = 0; i < n; i++) { const a = R(0, TAU), q = v * R(.3, 1.1); G.fx.add({ n: random() < .35 ? "spark" : "tiny", x: x + R(-14, 14), y: y + R(-14, 14), vx: vx + cos(a) * q, vy: vy + sin(a) * q, g: -120, drag: 1.7, sway: 1, vr: 3, s: R(.5, 1.15), life: R(.35, .95), end: 1, c: rgba(1, R(.42, .80), .24) }); } }
  smoke(G, x, y, n, s = 1) { for (let i = 0; i < n; i++) G.fx.add({ n: "z_soot" + (1 + random() * 2 | 0), x: x + R(-34, 34), y: y + R(-20, 20), vx: R(-34, 34), vy: R(-150, -60), sway: 1, r: R(-.5, .5), vr: R(-.8, .8), s: s * R(.35, .6), s1: s * R(.9, 1.4), life: R(.7, 1.4), fade: 1 }); }
  /** One loose flame: it flies, turns the way it flies, and goes out. a: which way its tip points. */
  flame(x, y, vx, vy, L, T, o = {}) { if (this.fl.length < 90) this.fl.push({ x, y, vx, vy, L, T, t: 0, w: L * .3, n: random() * 99, ...o }); }
  /** A crown of flames that opens where something hits the ground. */
  ring(G, x, y, k = 1) { for (let i = 0; i < 5 + 2 * k; i++) { const u = i / (4 + 2 * k) * 2 - 1; this.flame(x + u * 30 * k, y + 6, u * 420 * k, -R(120, 300) * (1.2 - abs(u)) * k, R(70, 110) * k, R(.24, .4), { drag: 3 }); } }
  scorch(x, y, s) { if (this.pits.length < 24) this.pits.push({ x, y, w: s, t: 9, T: 14, cold: true }); }
  /** Burning ground: whoever stands in it goes on being hurt. */
  pit(G, x, y, w, T = 2.6) { const g = floor(G, x, y - 60); if (g === null || abs(g - y) > 260) return; if (this.pits.filter(q => !q.cold).length < 12) this.pits.push({ x, y: g, w, t: 0, T, d: .3, who: this.who }); }
  // ---------- who is hit
  foes(G, x, y, r) { return G.things.filter(o => o.air && o.aim && !o.out && !o.over && (o.K || o.wild > 0) && hypot(o.aim[0] - x, (o.aim[1] - y) * 1.2) < r).sort((a, b) => hypot(a.aim[0] - x, a.aim[1] - y) - hypot(b.aim[0] - x, b.aim[1] - y)); }
  bite(o, z, G) { if (!o.K) return; const k = z.power; this.heat = min(1, this.heat + .045 + .03 * min(3, k)); if (this.heat > .7) G.charge(.01); this.calm = 0; o.char = min(1, (o.char || 0) + .08 * k); if (z.fire) { G.sound("sizzle", .35, .8); this.smoke(G, o.aim[0], o.aim[1] - 20, 1, .7); } }
  /** The point goes in: a small bright star and flames that leave on the other side. */
  mark(G, x, y, k) { G.sound("steel", .6 + .1 * k); G.sound("airHit", .5 + .1 * k, 1.35); G.shake(2 + k); const f = this.zf || G.p.face; for (let i = 0; i < 3 + k; i++) { const a = R(-.7, .7) + (f > 0 ? 0 : PI); this.flame(x, y, cos(a) * R(300, 620), sin(a) * R(300, 620), R(46, 80) * (1 + .15 * k), R(.14, .26), { drag: 4 }); } this.embers(G, x, y, 4 + 2 * k, 460, f * 160); }
  /** The tip of her blade, or her hand when she has none. */
  tip(G, u = 1) { const H = G.p.H; return H.point && !this.mad ? H.point(u) : H.palm ? H.palm("n", 20) : [G.p.x + G.p.face * 90, G.p.y - 150]; }
  // ---------- one swipe
  cast(G, d) { const was = this.who; super.cast(G, d); if (this.who === was) return; this.heat = min(1, this.heat + .035); this.calm = 0; if (this.mad > 0) this.lock = .24; }
  find(k, f) {
    if (this.mad > 0) return null; const L = this.log, a = L.at(-1), b = L.at(-2); if (!a || this.t - a.t > link()) return null; const near = b && a.t - b.t < link();
    if (k === "side") { if (a.k === "side") return a.f !== f ? "cross" : near && b.k === "side" && b.f === f && a.n !== "gale" ? "gale" : null; return { low: "rush", arc: "razor", down: "stone", whirl: "hunt", up: "comet" }[a.k] || null; }
    if (k === "down") return a.n === "ladder" ? "rain" : { up: "fall", arc: "boom", low: "fall", down: a.n === "clap" ? null : "clap" }[a.k] || null; if (k === "up") return { down: "geyser", up: a.n === "ladder" ? null : "ladder" }[a.k] || null;
    if (k === "arc" && (a.k === "low" || (a.k === "arc" && !a.n))) return "wave"; return k === "low" && a.k === "low" && !a.n ? "wave" : null;
  }
  /** A lunge. Whoever the point can reach is hit; from the point a tongue of fire goes on. */
  side(G, x, y, f, air, p, d, { k = 1, L = 620, fx = 620, fy = -250, s = 1 } = {}) {
    if (this.mad > 0) return this.breathe(G, x, y, f, p); G.sound("lick", .8); G.sound("steel", .5); const h = y - 150; if (!this.echo) this.dash(G, p, f, air);
    this.zone({ k: "side", x: x + f * 130, y: h, rx: 140, ry: 120, life: .12, fx: f * fx, fy, power: k, f }); const K = (.7 + .6 * this.heat) * s; this.after(.05, () => this.lance(p.x + f * 200, p.y - 150, f, 0, 1700, L / 1700, K, k * .7, { fx: f * fx * .7, fy }));
  }
  /** Fire that flies: it is thin and quick when she is calm. */
  lance(x, y, f, vy, v, T, s, power, o = {}) { this.zone({ k: "side", x, y, rx: 70 * s + 20, ry: 60 * s + 30, vx: f * v, vy, life: T, fx: f * 500, fy: -220, power, f, ...o }); this.lances.push({ x, y, vx: f * v, vy, t: 0, T, s, n: random() * 99 }); }
  up(G, x, y, f, air, p, d, H = 520, v = 1010, at) {
    const m = this.mad > 0; if (m) { H = 760; v = 1250; this.boost = 2; y = this.low0(G); air = false; } super.up(G, x, y, f, air, p, d, H, v, at); const z = this.z.at(-1), b = z.y + z.ry / wide() - 40 - 20 + 20; this.column(G, z.x, floor(G, z.x, y - 60) ?? y + 20, H, m ? 1.35 : .62 + .4 * this.heat); if (m) for (const q of [-1, 1]) this.after(.08, () => { this.boost = 2; const X = z.x + q * 230; super.up(G, x, y, f, false, p, 6, 620, 1100, X); this.column(G, X, floor(G, X, y - 60) ?? y + 20, 640, 1.1); this.boost = 1; }); this.boost = 1;
  }
  column(G, x, b, H, s) { G.sound("pillar", .4 + .3 * s, 1.35 - .3 * s); this.cols.push({ x, y: b + 8, H, s, t: 0, T: .42 + .16 * s, n: random() * 99 }); this.ring(G, x, b, .8 * s); this.embers(G, x, b - 60, 10 * s, 300, 0, -500); this.scorch(x, b, 60 * s); }
  arc(G, x, y, f, air, p, d, k = 1) { if (this.mad > 0) return this.phoenix(G, f); G.sound("lick", .8); super.arc(G, x, y, f, air, p, d, k); }
  /** A sweep over the ground: the fire runs on in a low line. */
  low(G, x, y, f, air, p) { const m = this.mad > 0; if (m) { y = this.low0(G); air = false; } super.low(G, x, y, f, air, p); this.wave0(G, x + f * 90, y, f, m ? 1100 : 560, m ? 1.6 : .7 + .4 * this.heat); if (m) { this.wave0(G, x - f * 90, y, -f, 1100, 1.6); this.zone({ k: "low", x: x - f * 60, y: y - 70, rx: 110, ry: 130, vx: -f * 1500, life: .7, fx: -f * 400, fy: -700, trip: true, power: 2, f: -f }); this.zone({ k: "low", x: x + f * 60, y: y - 90, rx: 110, ry: 130, vx: f * 1500, life: .7, fx: f * 400, fy: -700, trip: true, power: 2, f }); } }
  wave0(G, x, y, f, L, s) { this.waves.push({ x, y, f, L, s, d: 0, i: 0, who: this.who }); }
  down(G, x, y, f, air, p, ...o) { this.mad > 0 ? this.meteor(G, x + f * 260, this.low0(G), f) : super.down(G, x, y, f, air, p, ...o); }
  slam(G, x, y, k = 1, f = 1, drawn) {
    if (this.mad > 0) return this.meteor(G, x + f * 220, y, f); if (rank("draw") && !drawn && !this.echo) { this.gather(G, x, y, 480); this.after(.16, () => this.slam(G, x, y, k, f, true)); return; } const b = floor(G, x, y - 30) ?? y; G.sound("airSlam", .5 + .2 * k, 1.1); G.sound("bloom", .7); G.sound("nova", .3 + .2 * k, 1.4); G.shake(6 + 5 * k); G.stop = max(G.stop, .03 + .02 * k); this.ground(G, x, b, b, 1.2 * k); this.scorch(x, b, 110 * k); if (this.hot || k > 1) this.pit(G, x, b, 90 * k, 1.6); if (k > 1) this.column(G, x, b, 420, 1);
    this.zone({ k: "down", x, y: b - 70, rx: 220 * k, ry: 125, life: .12, fx: 260, fy: -640 * (k > 1 ? 1.15 : 1), away: x, power: k, f }); if (k > 1 || rank("quake")) for (const q of [-1, 1]) { this.wave0(G, x + q * 90, b, q, 240 * k + 180 * rank("quake"), .9); this.zone({ k: "low", x: x + q * 120, y: b - 60, rx: 70, ry: 80, vx: q * 1500, life: (240 * k + 180 * rank("quake")) / 1500, fx: q * 340, fy: -560, trip: true, f: q, power: .8 }); }
    for (const w of G.ways) if (w.hit && w.lv !== undefined && x > w.x0 && x < w.x1) w.hit(700);
  }
  // ---------- combinations
  gale(G, x, y, f, air, p) { this.side(G, x, y, f, air, p, 0, { k: 2, L: 1100, fx: 1200, fy: -480, s: 1.9 }); G.sound("bloom", .8, 1.1); G.shake(9); G.stop = .05; for (const q of [-1, 1]) this.after(.09, () => this.lance(p.x + f * 170, p.y - 150 + q * 60, f, q * 90, 1500, .55, 1, 1)); }
  comet(G, x, y, f, air, p) { super.comet(G, x, y, f, air, p); for (let i = 0; i < 5; i++) this.after(i * .03, () => this.lances.push({ x: x + f * 140, y: y - 420 + i * 95, vx: f * 1900, vy: 0, t: 0, T: .42, s: 1.2 - .15 * abs(i - 2), n: random() * 99 })); G.sound("lick", 1, .8); }
  cross(G, x, y, f, air, p) { super.cross(G, x, y, f, air, p); const cx = x + f * 210; this.after(.36, () => this.column(G, cx, floor(G, cx, y - 60) ?? y, 560, 1.2)); }
  /** She goes right through them, and only behind her it begins to burn. */
  rush(G, x, y, f, air, p) { super.rush(G, x, y, f, air, p); const T = p.dash; for (let i = 1; i < 7; i++) this.after(T * i / 6, () => { for (let k = 0; k < 3; k++) this.flame(p.x - f * 60, p.y - 50 - k * 70, -f * 60, -60, R(110, 150), .4); if (i % 2) this.pit(G, p.x - f * 40, p.y, 60, 1.4); }); this.after(T + .18, () => { G.sound("bloom", .8); const L = this.foes(G, (x + p.x) / 2, y - 130, abs(p.x - x) / 2 + 120); for (const o of L.slice(0, 5)) { this.ring(G, o.aim[0], o.aim[1] + 40, 1); this.zone({ k: "nova", x: o.aim[0], y: o.aim[1], rx: 40, ry: 60, life: .05, fx: 120, fy: -420, away: o.aim[0] - f, power: 1.4, f }); } }); }
  razor(G, x, y, f, air, p) { this.dash(G, p, f, air); for (let i = 0; i < 3; i++) this.after(i * .11, () => { G.sound("steel", .7, 1 + .1 * i); G.sound("lick", .6, 1 + .1 * i); p.H.magic("side"); this.lance(p.x + f * 150, p.y - 150 + (i - 1) * 46, f, (i - 1) * 60, 1900, .5, i < 2 ? .9 : 1.5, i < 2 ? 1 : 2.2, { fx: f * (i < 2 ? 240 : 1100), fy: i < 2 ? -120 : -520 }); }); }
  /** Down, then to the side: one pillar after the other walks away from her. */
  stone(G, x, y, f, air, p) { if (air) return this.gale(G, x, y, f, air, p); for (let i = 0; i < 5; i++) this.after(.04 + i * .09, () => { const X = x + f * (190 + i * 165), g = floor(G, X, y - 40); if (g === null || abs(g - y) > 120) return; this.column(G, X, g, 380 + 40 * i, .9 + .08 * i); G.shake(5); this.zone({ k: "stone", x: X, y: g - 110, rx: 85, ry: 150, life: .1, fx: f * 260, fy: -900, power: 1.8, f }); }); }
  rain(G, x, y, f, air, p) { for (let i = 0; i < 6; i++) this.after(.1 + i * .11, () => { const L = this.foes(G, p.x, p.y - 150, 720), o = L[i % (L.length || 1)], X = o && i % 3 ? o.x : p.x + f * (120 + i * 110) * (i % 2 ? 1 : -.7); this.meteor(G, X, y, f, .30, 1.3); }); }
  /** All who still burn explode at the same moment. */
  boom(G, x, y, f, air, p) { const L = G.things.filter(o => o.K && !o.out && o.burn > 0 && abs(o.x - p.x) < 1300); if (!L.length) { this.slam(G, x + f * 90, y, 1.5, f); return; } G.sound("lift", .5, 1.4); this.after(.16, () => { G.stop = .09; for (const o of L) { if (o.out) continue; o.burn = 0; this.burst(G, ...o.aim, 170, 2.2, f); } }); if (air) p.vy = min(p.vy, -300); }
  clap(G, x, y, f, air, p) { if (air) { this.down(G, x, y, f, air, p, 0, 2); return; } p.safe = max(p.safe, .3); this.burst(G, x, y - 110, 360, 2, f); for (const q of [-1, 1]) this.wave0(G, x + q * 60, y, q, 420, 1.2); }
  /** A turn on the tips of her toes, the blade stretched out: a wheel of fire around her. */
  whirl(G, x, y, f, air, p) {
    p.H.twirl = 0; const m = this.mad > 0, n = m ? 5 : 3 + rank("eye"), r = (m ? 330 : 200) + 30 * rank("eye"); G.sound("lift", .6, 1.3); for (let i = 0; i < n; i++) this.after(i * .17, () => { G.sound("lick", .6, 1 + .06 * i); this.wheel = { t: 0, T: .3, r, f }; this.zone({ k: i === n - 1 ? "nova" : "side", x: p.x, y: m ? p.y : p.y - 140, rx: r, ry: m ? 420 : 170, life: .07, fx: i === n - 1 ? 760 : 160, fy: i === n - 1 ? -480 : -140, away: p.x, power: (m ? 1.6 : .8) + (i === n - 1 ? .8 : 0), f }); });
    if (m) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; this.flame(x, y - 140, cos(a) * 900, sin(a) * 600, 170, .55, { drag: 2 }); } if (rank("twins")) for (const q of [-1, 1]) this.after(.3, () => this.lance(p.x + q * 100, p.y - 130, q, 0, 900, .6, 1.2, 1)); if (air) p.vy = min(p.vy, -420);
  }
  hunt(G, x, y, f, air, p) { this.side(G, x, y, f, air, p); for (let i = 0; i < 4; i++) this.after(.08 * i, () => { const o = this.foes(G, p.x + f * 400, p.y - 150, 620)[i % 3], h = p.y - 150, vy = o ? clamp((o.aim[1] - h) * 2.2, -700, 500) : (i - 1.5) * 160; this.lance(p.x + f * 120, h, f, vy, 1250, .6, 1.25, 1.2); }); }
  // ---------- she lets go
  storm(G) {
    const p = G.p, y0 = p.y; this.who = { src: "storm" }; this.echo = false; this.mad = RAGE; this.heat = 1; this.big = {}; p.safe = max(p.safe, 2.8); p.dive = 0; p.hp = max(1, p.hp - p.max * .08); G.hearts(); G.named("storm"); G.stop = .18; G.shake(16); G.sound("lift", 1);
    const [hx, hy] = this.tip(G, .1); p.H.mad = 1; p.H.magic("up"); this.iron = { x: hx, y: hy, vx: p.face * 60, vy: -1500, a: -PI / 2, s: "up", f: p.face, x0: p.x - p.face * 130 };
    this.after(.22, () => { this.burst(G, p.x, p.y - 150, 520, 3.5, p.face); G.quake = 10; for (const q of [-1, 1]) this.wave0(G, p.x + q * 60, y0, q, 900, 1.5); }); this.after(.3, () => { p.H.magic("up"); G.sound("lift", 1, .8); this.sun = { t: 0, r: 1, f: p.face, x: p.x, y: p.y - 150, n: random() * 99, who: this.who }; }); this.after(3.1, () => this.phoenix(G, p.face, true));
  }
  /** The last breath of it, then she is herself again. */
  over(G) { const p = G.p; this.mad = 0; this.heat = .15; G.sound("hush", .9); if (!this.idle) { this.who = { src: "storm" }; this.echo = true; this.burst(G, p.x, p.y - 150, 420, 2.6, p.face); this.echo = false; } const H = G.crew?.narin?.H || p.H; H.mad = 0; if (this.idle) this.iron = null; if (this.iron) { this.iron.s = "home"; this.iron.t = 0; } H.bare = !!this.iron; }
  /** Straight out of both hands: not a flame, a flood. */
  breathe(G, x, y, f, p) {
    const o = this.foes(G, p.x + f * 420, p.y, 620).find(o => (o.aim[0] - p.x) * f > 40), X = o ? o.aim[0] : x + f * 520, Y = o ? o.aim[1] : this.low0(G) - 70, a = clamp(atan2(Y - y + 150, abs(X - x)), -.5, 1.15), ca = f * cos(a), sa = sin(a);      // from up there it goes down to where they stand
    G.sound("bloom", 1, .85); G.shake(7); p.vx -= f * 260; for (let i = 0; i < 14; i++) this.after(i * .022, () => { const q = p.H.palm ? p.H.palm(i % 2 ? "n" : "f", 20) : [p.x + f * 90, p.y - 150], v = R(1100, 1750), w = R(-190, 190); this.flame(q[0], q[1], ca * v - sa * w, sa * v + cos(a) * w, R(150, 250), R(.38, .55), { drag: 1.3 }); });
    this.embers(G, x + f * 120, y - 150, 14, 500, ca * 700, sa * 700); this.zone({ k: "side", x: x + ca * 110, y: y - 150 + sa * 110, rx: 150, ry: 170, vx: ca * 1500, vy: sa * 1500, life: .5, fx: f * 1000, fy: -420, power: 2.2, f }); this.after(.24, () => this.pit(G, X, this.low0(G), 130)); }
  /** A stone out of the sky. Without a size it is the big one: half of the picture. */
  meteor(G, x, y, f, size = 0, power = 0) {
    if (!size && (this.big.rock > this.t || this.sun)) { for (let i = 0; i < 3; i++) this.after(i * .09, () => this.meteor(G, x + f * (i - 1) * 190 + R(-40, 40), y, f, .34, 1.6)); return; } if (!size) this.big.rock = this.t + 2;
    const V = G.v, H = V.b - V.t, r = size ? 170 * size : H * .46, g = floor(G, x, y - 460) ?? y, T = size ? .42 : .95; this.rocks.push({ x, y: g, r, f, t: 0, T, H: H + r, n: random() * 99, power: power || 5, who: this.who, big: !size }); if (!size) { G.sound("comes", 1); G.sound("charge", .7, .6); }
  }
  /** The fireball of the start: it grows before her hands until it fills the picture, then she throws it. */
  sun1(h, G) {
    const s = this.sun, p = G.p, H = G.v.b - G.v.t; s.t += h; const u = min(1, s.t / 1.1); s.r = H * .46 * (.08 + .92 * u ** 1.5) * (1 + .025 * sin(this.t * 31) * u);
    if (s.x1 === undefined) { s.x = p.x + s.f * (90 + s.r * .85); s.y = p.y - 160 - s.r * .3; G.shake(1 + 6 * u); if (random() < h * 60) { const a = R(0, TAU), d = s.r + R(120, 320); this.flame(s.x + cos(a) * d, s.y + sin(a) * d, -cos(a) * 620, -sin(a) * 620, R(60, 120), .34); }
      if (s.t > 1.16) { s.x1 = s.x; s.y1 = s.y; s.t1 = 0; s.X = p.x + s.f * 500; for (const d of [500, 380, 640, 260]) if (floor(G, p.x + s.f * d, this.low0(G) - 200) !== null) { s.X = p.x + s.f * d; break; } s.Y = floor(G, s.X, this.low0(G) - 200) ?? this.low0(G); p.H.magic("down"); G.sound("bloom", 1, .6); G.sound("comes", .8, 1.3); p.vx -= s.f * 300; } return; }
    s.t1 += h / .4; const q = min(1, s.t1) ** 1.7; s.x = lerp(s.x1, s.X, q); s.y = lerp(s.y1, s.Y - s.r * .5, q) - 70 * sin(q * PI); if (random() < h * 90) this.flame(s.x - s.f * s.r * .6, s.y - R(0, s.r), -s.f * 500, -300, R(140, 260), .4); if (s.t1 >= 1) { this.sun = null; this.crush(G, { ...s, x: s.X, y: s.Y, power: 6 }); }
  }
  /** What falls here breaks everything: the land gives way, slabs stand up, stones fly and fall again, a wall of dust rolls to both sides. */
  crush(G, m) {
    const { x, y, r, f } = m, V = G.v; this.who = m.who; G.sound("meteor", 1); G.sound("airSlam", .8, .65); G.sound("rubble", 1, .8); G.sound("thunder", .9, .7); this.after(.16, () => G.sound("fallBig", 1, .8)); this.after(.4, () => G.sound("rubble", .8, .7)); G.quake = 15; this.rumble = 1.5; G.stop = max(G.stop, .15); this.glare = .16;
    this.zone({ k: "nova", x, y: y - r * .5, rx: r * 2, ry: r * 1.7, life: .16, fx: 900, fy: -1150, away: x - f, power: m.power, f, fire: true });
    for (const l of G.lands) { const d = max(0, l.x0 - x, x - l.x1); if (d < 1500 && abs(l.y - y) < 700) l.jolt(x, 1 - d / 1700); }
    this.booms.push({ n: "boom", x, y: y + 14, w: r * 4.2, t: 0, T: .62, f }, { n: "star", x, y: y - r * .5, w: r * 2.6, t: 0, T: .2, f });
    // fire and smoke
    for (let i = 0; i < 20; i++) { const u = R(-1, 1); this.flame(x + u * r * .7, y, u * 1500, -R(500, 1500) * (1.15 - abs(u)), R(170, 330), R(.4, .8), { drag: 2 }); } this.embers(G, x, y - 60, 34, 1100, 0, -400); this.smoke(G, x, y - 80, 8, 3); this.scorch(x, y, r * 1.15); this.pit(G, x, y, r * .8, 3); for (const q of [-1, 1]) this.wave0(G, x + q * r * .6, y, q, 900, 1.7);
    // a wall of dust to both sides
    for (const q of [-1, 1]) for (let i = 0; i < 8; i++) this.after(i * .055, () => { const X = x + q * (r * .3 + i * 120), g = floor(G, X, y - 90); if (g === null || abs(g - y) > 220) return; G.fx.add({ seq: "dust", x: X, y: g + 12, py: 1, f: q, vx: q * 260, life: .8, s: 3.1 - i * .2 }); if (i % 2) { this.smoke(G, X, g - 50, 1, 2.2 - i * .1); G.fx.bits(G, X, g, 2, 520, "clod", q * 160); } });
    // whole stones, thrown high; where they land there is dust again
    for (let i = 0; i < 9; i++) { const u = (i + .5) / 9 * 2 - 1, X = x + u * r * .7, vx = u * R(420, 900), vy = -R(900, 1500) * (1.1 - .4 * abs(u)), T = -2 * vy / 1900, s = R(.32, .8), F = floor(G, X + vx * T, y - 200); G.fx.add({ n: "rock" + (1 + random() * 4 | 0), x: X, y: y - 40, vx, vy, g: 1900, r: R(0, 6), vr: R(-7, 7), s: s * 3, life: T + 1.1, end: 1, floor: F === null ? undefined : F - 40 * s, hop: 2 }); if (F !== null) this.after(T + (F - y) / max(500, -vy), () => { for (const q of [-1, 1]) G.fx.dust(X + vx * T + q * 30, F + 10, q, 1.5 * s + .5); if (i % 3 === 0) G.sound("land", .8, "path"); G.shake(4); }); }
    G.fx.bits(G, x, y, 14, 1100, "rock"); G.fx.bits(G, x, y, 9, 900, "clod");
    // slabs of the path stand up, cracks run down the cliff
    if (this.slabs.length > 24) this.slabs.splice(0, 12); for (let i = 0; i < 10; i++) { const q = i % 2 ? 1 : -1, d = r * (.32 + .15 * (i >> 1)) + R(-18, 18), X = x + q * d, g = floor(G, X, y - 90); if (g !== null && abs(g - y) < 90) this.slabs.push({ x: X, y: g, w: R(34, 62), h: R(70, 150) * (1.1 - (i >> 1) * .13), a: q * (.35 + .1 * (i >> 1) + R(-.1, .1)), t: -.02 * (i >> 1), T: 3.4 + R(0, .8), f: q }); }
    if (this.cracks.length > 14) this.cracks.splice(0, 7); for (let i = 0; i < 7; i++) { const X = x + (i - 3) * r * .3 + R(-20, 20), g = floor(G, X, y - 90); if (g !== null && abs(g - y) < 90) this.cracks.push({ x: X, y: g, L: R(150, 420) * (1.1 - abs(i - 3) * .2), d: (i - 3) * .12, t: 0, T: 6, n: random() * 99 }); }
    // small plants are gone, leaves come down from the trees
    for (const d of G.deco.list) if (PLANT[d.n] && !d.dead) { const q = abs(d.x - x); if (q < r * 1.1 && abs(d.y - y) < 120) { d.dead = true; for (let i = 0; i < 3; i++) this.leafs(G, d.x, d.y - 40, 520); } else if (q < 1500) d.pv = (d.pv || 0) + sign(d.x - x) * 9 * (1 - q / 1500); } for (let i = 0; i < 22; i++) this.leafs(G, R(V.l, V.r), V.t + R(-40, 160), 90);
    for (let i = 0; i < 7 * rank("cloud"); i++) this.after(.5 + i * .13, () => { const X = R(G.v.l + 120, G.v.r - 60); this.who = m.who; this.meteor(G, X, this.low0(G), f, R(.24, .4), 1.5); });
  }
  leafs(G, x, y, v) { G.fx.add({ n: "leaf" + (1 + random() * 6 | 0), x: x + R(-30, 30), y, vx: R(-1, 1) * v, vy: v > 200 ? -R(.4, 1) * v : R(60, 160), g: v > 200 ? 500 : 60, sway: 1, r: R(0, 6), vr: R(-6, 6), s: R(.5, .95), life: R(1.6, 2.6), end: 1 }); }
  /** The ground still trembles for a while, and what was loosened comes down. */
  after1(h, G) { if (!(this.rumble > 0)) return; this.rumble -= h; G.shake(7 * min(1, this.rumble)); if (random() < h * 16) { const V = G.v, X = R(V.l, V.r), F = floor(G, X, this.low0(G) - 420); G.fx.add({ n: "rock" + (1 + random() * 4 | 0), x: X, y: V.t - 30, vy: R(100, 400), g: 1500, r: R(0, 6), vr: R(-8, 8), s: R(.5, 1.3), life: 1.7, end: 1, floor: F ?? undefined, hop: 2 }); } }
  hitRock(G, m) {
    if (m.big) return this.crush(G, m); for (const l of G.lands) if (m.x > l.x0 && m.x < l.x1) l.jolt(m.x, .16);
    this.who = m.who; const { x, y, r, f } = m, k = m.big ? 1 : .4; G.sound(m.big ? "meteor" : "bloom", m.big ? .9 : .6, m.big ? 1.1 : 1.1); G.sound("airSlam", m.big ? 1 : .5, .8); if (m.big) { G.sound("rubble", 1); G.quake = 12; G.stop = max(G.stop, .12); this.glare = .12; } G.shake(m.big ? 22 : 7); this.zone({ k: "nova", x, y: y - 100, rx: r * (m.big ? 1.9 : 2.2), ry: m.big ? r * 1.7 : 150, life: .14, fx: 700, fy: -900, away: x - f, power: m.power, f });
    for (let i = 0; i < 18 * k + 4; i++) { const u = R(-1, 1); this.flame(x + u * r * .7, y, u * 1100 * k + u * 200, -R(300, 1100) * (1.15 - abs(u)) * (.4 + k * .6), R(120, 260) * (.4 + .6 * k), R(.35, .75), { drag: 2 }); } this.embers(G, x, y - 60, 30 * k + 6, 900, 0, -300); this.smoke(G, x, y - 60, 9 * k, 2); G.fx.bits(G, x, y, m.big ? 14 : 3, m.big ? 900 : 480, "rock"); this.scorch(x, y, r * 1.1); this.pit(G, x, y, r * .8, m.big ? 3 : 1.2); if (m.big) for (const q of [-1, 1]) { this.wave0(G, x + q * r * .6, y, q, 760, 1.7); for (let i = 0; i < 4; i++) this.after(i * .04, () => G.fx.dust(x + q * (r * .4 + i * 90), y + 8, q, 1.6)); }
  }
  /** It comes out of the fire behind her and flies through the whole picture. */
  phoenix(G, f, first) {
    if (!first && this.big.bird > this.t) { for (let i = 0; i < 4; i++) this.after(i * .07, () => { const p = G.p; this.lance(p.x + f * 90, p.y - 170, f, -260 + 170 * i, 1300, .75, 1.35, 1.4); }); return; } this.big.bird = this.t + 2.6; const V = G.v, H = V.b - V.t, s = H / 620, p = G.p;
    G.sound("bird", 1); G.sound("lift", .6, .8); G.shake(10); this.birds.push({ x: f > 0 ? V.l - 260 * s : V.r + 260 * s, y: this.low0(G) - H * .36, y0: this.low0(G) - H * .36, f, s: s * 1.15, v: (V.r - V.l + 700 * s) / 1.35, t: 0, T: 1.75, n: random() * 99, d: 0, who: this.who });
  }
  burst(G, x, y, r, k, f) {
    const big = k > 3, g = floor(G, x, y); G.sound("bloom", big ? 1 : .7, big ? .75 : 1.1); G.shake(big ? 18 : 8); G.stop = max(G.stop, big ? .1 : .04); this.zone({ k: "nova", x, y, rx: r, ry: r * .9, life: .12, fx: 640 + 110 * k, fy: -520 - 90 * k, away: x, power: k, f, fire: true }); if (big) this.glare = .1; this.booms.push({ n: "rose", x, y, w: r * 1.9, t: 0, T: big ? .5 : .34, f });
    const n = 9 + whole(3 * k); for (let i = 0; i < n; i++) { const a = (i + R(-.3, .3)) / n * TAU, v = r * R(3.2, 4.4); this.flame(x + cos(a) * r * .15, y + sin(a) * r * .15, cos(a) * v, sin(a) * v, r * R(.5, .75), R(.26, .42), { drag: 4.5, w: r * .19 }); } this.embers(G, x, y, 10 + 5 * k, r * 2.6); this.smoke(G, x, y, 2 + k, 1 + .15 * k);
    if (g !== null && g - y < 420) { this.scorch(x, g, r * .5); if (big) this.pit(G, x, g, r * .45, 2); G.fx.bits(G, x, g, 2 + 2 * k, 520, "rock"); }
  }
  // ---------- held breath: a ball of fire on the point of the blade
  loose(G, b) {
    const p = G.p, { x, y, f } = b, c = b.c || 0; if (b.t < .2 || c >= 1 || b.d === 6 || b.d === 2 || b.d === "whirl") { super.loose(G, b); return; } this.lock = .2; p.H.magic("side"); this.who = { src: "hold" }; this.echo = false; G.named("spear"); G.sound("bloom", .7 + .3 * c, 1.2 - .3 * c); G.sound("steel", .7); G.shake(4 + 5 * c); p.vx = -f * 160 * c;
    for (const o of b.has.keys()) if (!o.out && o.up) { o.air({ k: "throw", fx: f * 1500, fy: -300, power: 1.2 + 1.6 * c, f }, G); o.burn = 2.6; this.struck(G, o.aim[0], o.aim[1], 1.5); } this.lance(x + f * 60, y, f, 0, 2100, .6, 1.5 + 1.3 * c, 1.2 + 1.8 * c, { k: "spear", fx: f * 900, fy: -340, rx: 90, ry: 100, fire: true });
  }
  join(G) { const p = G.p; this.who = { src: "join" }; this.echo = true; this.burst(G, p.x, p.y - 140, 230, .9, p.face); }
  /** A blow has met her blade: it turns it aside, and a spark jumps. */
  stopped(G, x, y, k) { G.p.H.parry?.(); G.sound("steel", .9, 1.2); G.sound("airHit", .5, 1.6); this.mark(G, x, y, k); if (this.heat > .65 && !this.mad && G.p.guardT < .22) { this.heat -= .5; G.p.heal(G, 8); G.later(.35, () => G.named("bow")); } else this.heat = min(1, this.heat + .06); }
  // ---------- time goes on
  step(h, G) {
    super.step(h, G); const p = G.p; this.calm += h; this.glare = max(0, (this.glare || 0) - h); this.tint += clamp((this.mad > 0 ? 1 : 0) - this.tint, -h * 1.6, h * 5); if (this.mad > 0 && G.mode === "play") { this.mad -= h; if (this.mad <= 0 && !this.idle && p.hp > 0 && floor(G, p.x, p.y - 60) === null) this.mad = .02; if (this.mad <= 0 || p.hp <= 0) this.over(G); else if (!this.idle) { this.parch(h, G); loop("burn", .9); } } else if (this.calm > 2.5) this.heat = max(0, this.heat - h * .12); if (!this.idle) p.H.heat = this.mad > 0 ? 1 : this.heat;
    for (const q of this.fl) { q.t += h; const d = Math.exp(-(q.drag || 1) * h); q.vx *= d; q.vy = q.vy * d - 160 * h; q.x += q.vx * h; q.y += q.vy * h; } if (this.fl.length) this.fl = this.fl.filter(q => q.t < q.T); for (const c of this.cols) c.t += h; this.cols = this.cols.filter(c => c.t < c.T); if (this.wheel && (this.wheel.t += h) > this.wheel.T) this.wheel = null;
    for (const l of this.lances) { l.t += h; if (l.t < 0) continue; l.x += l.vx * h; l.y += l.vy * h; if (random() < h * 40) this.embers(G, l.x, l.y, 1, 120, l.vx * .3); } this.lances = this.lances.filter(l => l.t < l.T);
    const was = this.who, e = this.echo;
    for (const w of this.waves) { w.d -= h; while (w.d <= 0 && w.L > 0) { w.d += .03; w.x += w.f * 48; w.L -= 48; const g = floor(G, w.x, w.y - 60); if (g === null || abs(g - w.y) > 80) { w.L = 0; break; } w.y = g; this.flame(w.x, g + 6, w.f * 90, -50, R(80, 120) * w.s, R(.3, .45), { up: 1 }); if (++w.i % 5 === 0 && w.s > 1.3) { this.who = w.who; this.pit(G, w.x, g, 80, 1.8); } } } this.waves = this.waves.filter(w => w.L > 0);
    for (const q of this.pits) { q.t += h; if (q.cold || q.t > q.T || (q.d -= h) > 0) continue; q.d = .45; this.who = q.who || { src: "pit" }; this.echo = true; for (const o of this.foes(G, q.x, q.y - 60, q.w + 40)) o.burn = max(o.burn || 0, .9); if (random() < .5) this.embers(G, q.x + R(-1, 1) * q.w, q.y - 20, 2, 80, 0, -160); if (random() < .3) this.smoke(G, q.x + R(-1, 1) * q.w, q.y - 50, 1, .7); } this.pits = this.pits.filter(q => q.t < q.T);
    this.echo = false; for (const m of this.rocks) { m.t += h; if (random() < h * (m.big ? 90 : 30)) { const [X, Y] = this.at(m); this.embers(G, X + R(-.6, .6) * m.r, Y - m.r * .5, 1, 200, 0, -300); } if (m.t >= m.T) this.hitRock(G, m); } this.rocks = this.rocks.filter(m => m.t < m.T);
    for (const b of this.birds) { b.t += h; b.x += b.f * b.v * h; b.y = b.y0 + 70 * sin(b.t * 3.2) * b.s; if (random() < h * 70) this.embers(G, b.x - b.f * R(0, 420) * b.s, b.y + R(-160, 160) * b.s, 1, 200, -b.f * 100); if ((b.d -= h) <= 0) { b.d = .09; this.who = b.who; this.zone({ k: "side", x: b.x, y: b.y + 60 * b.s, rx: 210 * b.s, ry: 330 * b.s, life: .08, fx: b.f * 900, fy: -560, power: 1.5, f: b.f, hit: b.hit ||= new Set() }); const g = floor(G, b.x, G.p.y - 200); if (g !== null && random() < .7) this.pit(G, b.x, g, 80, 1.5); } if (b.t > .8 && b.hit && !b.twice) { b.twice = 1; b.hit = new Set(); } } this.birds = this.birds.filter(b => b.t < b.T);
    if (this.sun) this.sun1(h, G); this.after1(h, G); for (const L of [this.slabs, this.cracks, this.booms]) for (const q of L) q.t += h; if (this.booms.length) this.booms = this.booms.filter(q => q.t < q.T); if (this.slabs.length) this.slabs = this.slabs.filter(q => q.t < q.T); if (this.cracks.length) this.cracks = this.cracks.filter(q => q.t < q.T);
    this.who = was; this.echo = e; if (this.iron) this.steel2(h, G);
    if (this.mad > 0 && !this.idle && random() < h * 40) this.embers(G, R(G.v.l, G.v.r), G.v.b - R(0, 200), 1, 90, 0, -320);
    for (const o of G.things) if (o.K && !(o.volt > 0) && o.char > 0 && !this.idle) { if (random() < h * (2 + 7 * o.char)) this.smoke(G, o.aim[0] + R(-.5, .5) * o.rad, (o.out ? o.y - 20 : o.aim[1] - 20), 1, .45 + .3 * o.char); o.char -= h * .11; }
  }
  /** Around her the air dries out: leaves curl and rise, the ground under her cracks, everything trembles upwards. */
  parch(h, G) {
    const p = G.p, y = this.low0(G); if ((this.dryT = (this.dryT || 0) - h) < 0) { this.dryT = .22; const g = floor(G, p.x, p.y - 60); if (g !== null) this.scorch(p.x + R(-50, 50), g, R(80, 130)); }
    if (random() < h * 13) G.fx.add({ n: "leaf" + (1 + random() * 6 | 0), x: p.x + R(-420, 420), y: y - R(0, 60), vx: R(-60, 60), vy: -R(260, 520), sway: 1, r: R(0, 6), vr: R(-7, 7), s: R(.4, .8), life: R(.9, 1.5), end: 1, c: rgba(.78, .42, .24) }); if (random() < h * 12) this.embers(G, p.x + R(-150, 150), p.y - R(-60, 80), 1, 70, -p.vx * .2, -260); if (random() < h * 9) this.smoke(G, p.x + R(-360, 360), y - 10, 1, .6);
    if (this.mad > 1.4 || (this.mad * 7 | 0) % 2) for (const k of ["n", "f"]) if (p.H.palm && random() < h * 22) { const q = p.H.palm(k, 18); this.flame(q[0], q[1], -p.vx * .15 + R(-30, 30), -R(120, 220), R(46, 78), R(.2, .32)); }
  }
  at(m) { const u = m.t / m.T, a = u * u * .35 + u * .65; return [m.x - m.f * (1 - a) * m.H * .62, m.y - m.r * .55 - (1 - a) * m.H]; }
  /** The rapier on its own: up into the air, down into the ground, and back into her hand. */
  steel2(h, G) {
    const q = this.iron, p = G.p; q.t = (q.t || 0) + h; if (q.s === "up") { q.vy += 3600 * h; q.x += q.vx * h; q.y += q.vy * h; q.a += 17 * h * q.f; const g = floor(G, q.x, p.y - 200) ?? p.y; if (q.vy > 0 && q.y > g - 120) { q.s = "in"; q.y = g - 122; q.a = PI / 2; q.t = 0; G.sound("crack", .7, 1.7); G.fx.dust(q.x, g + 8, 1, .8); G.fx.dust(q.x, g + 8, -1, .8); this.embers(G, q.x, g - 10, 8, 300); } }
    else if (q.s === "in") { q.w = .16 * sin(q.t * 42) * Math.exp(-q.t * 5); } else { const H = p.H, to = H.point ? H.point(0) : [p.x, p.y - 150], u = min(1, q.t / .42); if (q.x1 === undefined) { q.x1 = q.x; q.y1 = q.y; } q.w = 0; q.x = lerp(q.x1, to[0], ease(u)); q.y = lerp(q.y1, to[1], ease(u)) - 240 * sin(u * PI); q.a += 20 * h; if (u >= 1) { this.iron = null; H.bare = false; G.sound("steel", .9); this.embers(G, to[0], to[1], 6, 260); H.magic?.("whirl"); } }
  }
  // ---------- painting: paper fire. All ink first, then red-orange, then yellow, so that many tongues become one flame
  /** L: list of tongues [x, y, direction, length, half width, number, bend]. */
  tongues(g, L, e = 3.2, core = .5) {
    g.shade = 0; for (const [k, z, c] of [[1, e, INK], [1, 0, ORANGE], [core, 0, YELLOW]]) { if (!k) continue; for (const [x, y, a, len, w, n, b = 0] of L) { const ca = cos(a), sa = sin(a), N = 7, l = len * (k < 1 ? k * 1.15 : 1), W = w * k; let P = null;
      for (let i = 0; i <= N; i++) { const s = i / N, m = (l + z * 2.6) * s - z * (1 - s), q = (b * s * s + .16 * sin(this.t * 17 + n * 7 - s * 5) * s) * len, r = W * min(1, .5 + s * 2.1) * (1 - s) ** .8 * (1 + .16 * sin(n * 5 + s * 9 - this.t * 21)) + z * (1 - s * .55) * (i === N ? 0 : 1), X = x + ca * m - sa * q, Y = y + sa * m + ca * q, A = [X - sa * r, Y + ca * r], B = [X + sa * r, Y - ca * r]; if (P) g.four(P[0], A, B, P[1], c); P = [A, B]; } } }
  }
  /** A round body of fire. */
  disc(g, x, y, r, c, n = 14, rough = 0, id = 0) { let P = null; for (let i = 0; i <= n; i += 2) { const p = j => { const a = j / n * TAU, q = r * (1 + rough * (luck(id, j % n) - .5)); return [x + cos(a) * q, y + sin(a) * q]; }; if (i < n) g.four([x, y], p(i), p(i + 1), p(i + 2), c); } }
  sphere(g, x, y, r, a, c) { const L = []; for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + a * .3; L.push([x + cos(b) * r * .5, y + sin(b) * r * .5, b - .5 * cos(b) - .2, r * (.75 + .25 * sin(this.t * 14 + i * 2)), r * .42, i]); } this.tongues(g, L, 3.4, .55); this.disc(g, x, y, r * .62, YELLOW); this.disc(g, x, y, r * .3, rgba(1, .95, .76)); }
  back(g, G) {
    const V = G.v, m = this.tint; g.shade = 0; if (m > .01) { const c = (r, a) => rgba(...r, a * m), A = [.52, .14, .10], B = [.95, .40, .12]; g.rows("white", [[V.l - 60, V.r + 60, V.t - 60, c(A, .46)], [V.l - 60, V.r + 60, V.t + (V.b - V.t) * .55, c(A, .26)], [V.l - 60, V.r + 60, V.b + 60, c(B, .34)]]); }
    for (const m of this.rocks) if (m.big) { const u = m.t / m.T; g.put("z_scorch", m.x, m.y + 9, { sx: m.r / 105 * (.3 + .8 * u), sy: 1.3, c: rgba(1, 1, 1, .9 * u) }); }
    for (const q of this.pits) { G.stand(q.x); const u = q.t / q.T, w = q.w * (q.cold ? 1 : .9), a = min(1, (1 - u) * 3) * .55, y = q.y + 9; g.grid && g.parts.z_scorch ? g.put("z_scorch", q.x, y, { sx: w / 105, sy: min(1.4, w / 105), c: rgba(1, 1, 1, a * 1.5) }) : 0; }
    for (const q of this.cracks) { G.stand(q.x); this.crack(g, q); } for (const q of this.slabs) if (q.t > 0) { G.stand(q.x); this.slab(g, q); } G.stand();
    for (const b of this.birds) this.bird(g, b); if (this.wheel) this.wheel1(g, G.p, this.wheel, true);
  }
  draw(g, G) {
    g.shade = 0; const p = G.p, V = G.v, b = this.br, see = x => x > V.l - 260 && x < V.r + 260; if (b && b.t > .06) this.sphere(g, b.x, b.y, (24 + 70 * b.c) * (1 + .05 * sin(this.t * 40)), b.a, b.c); for (const q of this.balls) this.sphere(g, q.x, q.y, q.r, q.a, 1);
    for (const c of this.cols) this.pillar(g, c); for (const q of this.booms) this.bang(g, q); const L = [], pic = g.parts.f_loop1, tick = whole(this.t * 13), loop = (x, y, s, i) => g.put("f_loop" + (1 + (tick + i * 5) % 6), x, y, { sx: s * (i % 2 ? 1 : -1), sy: s, py: .97 });
    for (const q of this.pits) if (!q.cold && see(q.x)) { const u = ease(q.t / .2) * ease((q.T - q.t) / .5), n = max(2, whole(q.w / 26)); for (let i = 0; i < n; i++) { const v = (i + .5) / n * 2 - 1, s = luck(i, whole(q.x)); if (pic) loop(q.x + v * q.w, q.y + 12, (.42 + .5 * s) * u * (1.15 - .5 * abs(v)), i); else L.push([q.x + v * q.w, q.y + 10, -PI / 2 + .12 * sin(this.t * 3 + i), (46 + 60 * s) * u * (1.15 - .5 * abs(v)) * (1 + .2 * sin(this.t * 11 + i * 3)), 17 * u + 3, i + s, 0]); } }
    if (L.length) this.tongues(g, L, 2.8, .55); const F = []; for (const q of this.fl) { if (!see(q.x)) continue; const u = q.t / q.T, k = min(1, .35 + u * 6) * (1 - u) ** .7, a = q.up ? -PI / 2 + .3 * sign(q.vx) : atan2(q.vy, q.vx) ; F.push([q.x, q.y, a, q.L * k, q.w * k, q.n, 0]); } if (F.length) this.tongues(g, F, 2.8, .52);
    // what flies has its round front ahead and its tongues behind
    const D = []; for (const l of this.lances) { if (l.t < 0 || !see(l.x)) continue; const u = l.t / l.T, k = l.s * min(1, .5 + u * 5) * min(1, (1 - u) * 4), a = atan2(l.vy, l.vx) + PI; if (pic) { const n = tick % 2 ? 1 : -1; g.put("f_thrust", l.x, l.y, { a: a - PI, sx: .42 * k, sy: .62 * k * n, px: .9, py: .56 }); continue; } for (const [d, len, w] of [[0, 170, 21], [.17, 105, 14], [-.17, 115, 14]]) D.push([l.x, l.y, a + d, len * k, w * k, l.n + d * 9, 0]); } if (D.length) this.tongues(g, D, 3, .55);
    for (const o of G.things) if ((o.K ? !o.out && !o.gone && o.burn > 0 : o.flame > 0 && !o.over) && see(o.x)) { const [x, y] = o.aim, r = o.rad, k = o.K ? min(1, o.burn) : min(1.25, .5 + o.flame), E = []; for (let i = 0; i < 4; i++) { const s = luck(whole(this.t * 9) + i, o.hx | 0); if (pic) { if (i < 3) loop(x + (i - 1) * r * .5, y + r * (.75 - .5 * luck(i, o.hx | 0)), (.36 + .14 * luck(i, 3)) * k, i + (o.hx & 7)); } else E.push([x + (i - 1.5) * r * .42, y + r * (.5 - .5 * s), -PI / 2 - .2 * sign(o.vx || 0), (40 + 46 * s) * k, 12 * k, i, 0]); } if (E.length) this.tongues(g, E, 2.4, .5); }
    for (const m of this.rocks) this.rock(g, m); if (this.sun) this.sunball(g, this.sun); if (this.wheel) this.wheel1(g, p, this.wheel, false); if (p.guardT > 0 && !this.idle) this.shield(g, p); const q = this.iron; if (q && g.parts.n_rapier) g.put("n_rapier", q.x, q.y, { a: q.a + (q.w || 0), px: q.s === "in" ? .16 : .3, py: .5 }), g.put("n_basket", q.x + (q.s === "in" ? 0 : -cos(q.a) * 26), q.y - (q.s === "in" ? 6 : sin(q.a) * 26), { a: q.a + (q.w || 0) });
    if (this.glare > 0) { const c = rgba(1, .90, .66, min(.34, this.glare * 3)); g.rows("white", [[V.l - 60, V.r + 60, V.t - 60, c], [V.l - 60, V.r + 60, V.b + 60, c]]); }
  }
  /** A crack in the cliff: it glows first, then it is only dark. */
  crack(g, q) { const u = ease(q.t / .16), a = min(1, (q.T - q.t) / 1.2), hot = clamp(1.5 - q.t * .6), N = 6, L = q.L * u, P = []; for (let i = 0; i <= N; i++) { const s = i / N; P.push([q.x + q.d * L * s + (i ? (luck(q.n, i) - .5) * 46 : 0), q.y + 12 + L * s, (1 - s) * 9 + 1]); } for (const [k, c] of [[1.5, rgba(.145, .092, .11, a)], [.8, rgba(.98, .47, .09, hot * a)], [.35, rgba(1, .78, .28, hot * a)]]) if (hot > 0 || k > 1) for (let i = 0; i < N; i++) { const A = P[i], B = P[i + 1]; g.four([A[0] - A[2] * k, A[1]], [A[0] + A[2] * k, A[1]], [B[0] + B[2] * k, B[1]], [B[0] - B[2] * k, B[1]], c); } }
  /** A slab of the path, broken out and standing up. */
  slab(g, q) { const u = ease(q.t / .13) * (1 + .12 * sin(min(1, q.t / .4) * PI)) * ease((q.T - q.t) / .5), h = q.h * u, w = q.w, s = sin(q.a), c = cos(q.a), at = (X, Y) => [q.x + X * c + Y * s, q.y + 16 + X * s * q.f * .25 - Y * c], F = q.f, box = (e, a, b, k, C) => g.four(at(a * w - e, -4), at(b * w + e, -4), at(b * w * .72 + e, h * k + e), at(a * w * .72 - e, h * (k - .16 * F) + e), C); if (h < 3) return; box(4.5, -.5, .5, 1, INK); box(0, -.5, .5, 1, ROCK2); F > 0 ? box(0, .22, .5, 1, ROCK) : box(0, -.5, -.22, 1, ROCK); const A = at(-.36 * w - 3, h * (1 - .16 * F)), B = at(.36 * w + 3, h), n = 9; g.four(A, B, [B[0] - s * n, B[1] + c * n], [A[0] - s * n, A[1] + c * n], rgba(.80, .64, .50)); }
  /** The great fireball: a dark red rim that turns, orange, and a pale heart. */
  sunball(g, s) { const { x, y, r, n } = s, t = this.t, ring = (N, d, len, w, sp, c0) => { const L = []; for (let i = 0; i < N; i++) { const b = i / N * TAU + t * sp, k = .8 + .4 * luck(i, n | 0); L.push([x + cos(b) * r * d, y + sin(b) * r * d, b + (sp > 0 ? -1 : 1) * .95, r * len * k * (.9 + .12 * sin(t * 13 + i * 2)), r * w, i + n, 0]); } return L; }; g.shade = 0; const P = g.parts.f_rose; if (P) { const W = P.w - 2 * P.m, D = (k, a, c) => g.put("f_rose", x, y, { a, sx: s.f * k * r / W, sy: k * r / W }); this.tongues(g, ring(13, .8, .62, .17, 1.3), 6, .5); this.disc(g, x, y, r * .86, INK, 30, .06, 2); this.disc(g, x, y, r * .83, RED, 30, .06, 2); D(2.15, t * 1.5); D(1.42, -t * 2.3); D(.86, t * 3.4); const Q = g.parts.f_star, w = .62 * r / (Q.w - 2 * Q.m) * (1 + .1 * sin(t * 23)); g.put("f_star", x, y, { a: -t * 2, sx: w, sy: w }); return; }
    this.tongues(g, ring(15, .74, .66, .17, 1.3), 6, .5); this.tongues(g, ring(17, .62, .42, .13, -.8), 0, .3); this.disc(g, x, y, r * .8, ORANGE, 28, .12, 3); this.tongues(g, ring(11, .42, .5, .12, -1.9), 0, .62); this.disc(g, x, y, r * .5, YELLOW, 24, .12, 5); const L = ring(8, .2, .5, .11, 2.6); this.tongues(g, L, 0, 0); this.disc(g, x, y, r * .3, rgba(1, .95, .76), 20, .1, 8); }
  /** A tower of fire: waves run up its sides, its top is torn. */
  pillar(g, c) {
    const u = c.t / c.T, up = ease(u / .28), k = min(1, (1 - u) * 2.6), H = c.H * up, w = 62 * c.s * k, L = [], pic = g.parts.f_pillar; if (pic) { const e = whole(this.t * 13 + c.n) % 2 ? 1 : -1; g.shade = 0; g.grid("f_pillar", 1, 8, (u, v, o) => { const z = 1 - v; o[0] = c.x + e * (u - .5) * w * 3.6 * (.8 + .2 * up) + sin(this.t * 17 + z * 6 + c.n) * z * 16 * c.s; o[1] = c.y - z * H * 1.12; }); } for (let i = 0; i < (pic ? 0 : 5); i++) L.push([c.x + (i - 2) * w * .5, c.y, -PI / 2 + (i - 2) * .05, H * (.62 + .38 * luck(whole(c.n), i)) * (1 - .12 * abs(i - 2)), w * (.62 - .08 * abs(i - 2)), c.n + i, .03 * (i - 2)]); for (let i = 0; i < 5; i++) { const v = (this.t * 2.1 + i / 5) % 1; L.push([c.x + (i % 2 ? 1 : -1) * w * .7, c.y - H * .75 * v, -PI / 2 + (i % 2 ? .42 : -.42), 90 * c.s * k, 16 * c.s * k, i + c.n, 0]); } this.tongues(g, L, 3.4, .56);
  }
  /** The fire in the air around her while she turns; the half behind her is drawn before her. */
  wheel1(g, p, w, back) { const u = w.t / w.T, k = min(1, (1 - u) * 3), L = [], n = 9; for (let i = 0; i < n; i++) { const a = -u * TAU * w.f * 1.1 - i * .34 * -w.f, z = sin(a); if ((z < 0) !== back) continue; const s = 1 - i / n; L.push([p.x + cos(a) * w.r, p.y - 140 + z * w.r * .26, cos(a + PI / 2 * w.f) > 0 ? PI + .2 : -.2, (70 + 60 * s) * k, (10 + 16 * s) * k, i, 0]); } if (L.length) this.tongues(g, L, 3, .55); }
  /** A painted burst: it jumps open, stands a moment and falls together. Paper never turns transparent. */
  bang(g, q) { const P = g.parts["f_" + q.n]; if (!P) return; const u = q.t / q.T, a = ease(u / .22), b = ease((1 - u) / .45), W = P.w - 2 * P.m, k = q.w / W * (.35 + .65 * a), rose = q.n === "rose"; g.shade = 0; g.put("f_" + q.n, q.x, q.y, { a: rose ? q.f * u * 2.6 : q.n === "star" ? q.f * .3 : 0, sx: q.f * k * (rose ? b : 1), sy: k * (rose ? b : q.n === "boom" ? 1.25 * b * (.9 + .1 * sin(q.t * 40)) : 1), py: q.n === "boom" ? 1 : .5 }); }
  rock(g, m) {
    const P = g.parts.f_meteor; if (P) { const [x, y] = this.at(m), k = m.r / (320 * .87), s = 1 + .03 * sin(m.t * 47 + m.n); g.shade = 0; g.put("f_meteor", x, y, { a: m.f * (.42 + (m.big ? .02 : .05) * sin(m.t * 31 + m.n)), sx: m.f * k * s, sy: k * (2 - s), px: .748, py: .707 }); return; }
    const [x, y] = this.at(m), r = m.r, a = atan2(-m.H, -m.f * m.H * .62), L = [], n = m.big ? 11 : 6; for (let i = 0; i < n; i++) { const v = (i + .5) / n * 2 - 1, b = a + v * 1.25; L.push([x + cos(b) * r * .62, y + sin(b) * r * .62, a + v * .32, r * (2.3 - 1.3 * abs(v)) * (.85 + .3 * luck(whole(m.n), i)), r * .34, i + m.n, 0]); } this.tongues(g, L, m.big ? 5 : 3, .6);
    const id = whole(m.n), spin = m.t * (m.big ? 1.6 : 5), N = m.big ? 18 : 10, pt = (j, k) => { const b = j / N * TAU + spin; return [x + cos(b) * r * k * (.92 + (m.big ? .2 : .16) * luck(id, j % N)), y + sin(b) * r * k * (.92 + (m.big ? .2 : .16) * luck(id, j % N))]; }, disc = (k, c) => { for (let i = 0; i < N; i += 2) g.four([x, y], pt(i, k), pt(i + 1, k), pt(i + 2, k), c); }; disc(1 + 5 / r, INK); disc(1, ROCK); disc(1, ROCK);
    // lighter faces, and cracks that glow
    for (let i = 0; i < N; i += 3) g.four(pt(i, .3), pt(i, .9), pt(i + 1, .92), pt(i + 1, .5), ROCK2); for (let i = 1; i < N; i += 3) { const A = pt(i, .16), B = pt(i + .5, .55), C = pt(i - .1, .93), t = r * .035, seg = (P, Q, w0, w1, c) => { const dx = Q[0] - P[0], dy = Q[1] - P[1], l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; g.four([P[0] + nx * w0, P[1] + ny * w0], [Q[0] + nx * w1, Q[1] + ny * w1], [Q[0] - nx * w1, Q[1] - ny * w1], [P[0] - nx * w0, P[1] - ny * w0], c); }; for (const [q, c] of m.big ? [[1.1, ORANGE], [.4, YELLOW]] : [[1.9, ORANGE], [.8, YELLOW]]) { seg(A, B, t * q, t * q, c); seg(B, C, t * q, t * .3 * q, c); } }
  }
  /** The phoenix: every feather is a tongue of fire. */
  bird(g, b) {
    if (g.parts.f_bird) return this.bird1(g, b); const { x, y, f, s } = b, t = this.t, beat = sin(b.t * 9), L = [], at = (u, v) => [x + f * u * s, y + v * s], dir = a => f > 0 ? a : PI - a, add = (u, v, a, len, w, n, bend = 0) => { const p = at(u, v); L.push([p[0], p[1], dir(a), len * s, w * s, n, bend * f]); };
    for (let i = 0; i < 6; i++) add(-110, 14 + i * 4, PI + (i - 2.5) * .15 + .06 * sin(t * 6 + i), 430 - 46 * abs(i - 2.5), 20, i, .12 * sin(t * 5 + i));      // the long tail
    const wing = (k, n0, back) => { for (let i = 0; i < 11; i++) { const v = i / 10, up = -1.62 - .5 * beat * k, a = lerp(up + .25, up - 1.45, v), r = 34 + 120 * (1 - v); add(20 - 74 * v + cos(up) * r * .4 * k, -16 + sin(up) * r * .55 * k * sign(1), a, (390 - 210 * v * v) * (.86 + .14 * sin(t * 8 + i)) * (back ? .8 : 1), 25 - 6 * v, n0 + i, -.12 - .12 * beat); } };
    wing(1, 20, true); this.tongues(g, L, 4 * s, .5); L.length = 0; wing(.75, 40, false); this.tongues(g, L, 4 * s, .55); L.length = 0;
    add(-150, 26, .02, 330, 58, 3, -.06); add(96, 0, -.62, 150, 34, 4, .16); for (let i = 0; i < 3; i++) add(172, -104, PI + .5 + i * .3, 100 - 16 * i, 11, 60 + i, .1); this.tongues(g, L, 4 * s, .58);
    const [hx, hy] = at(182, -98), q = (P, c) => g.four(...P.map(p => at(...p)), c); this.disc(g, hx, hy, 35 * s, INK, 12); this.disc(g, hx, hy, 30 * s, ORANGE, 12); this.disc(g, hx - f * 4 * s, hy + 6 * s, 19 * s, YELLOW, 12); q([[200, -120], [268, -88], [236, -74], [202, -76]], INK); q([[204, -112], [256, -89], [234, -81], [204, -82]], RED); q([[180, -112], [200, -104], [196, -98], [182, -100]], INK);
  }
  /** The painted phoenix: its long feathers wave behind it, the far wing, the body, the near wing. Its wings pull it forward: quick down, slow up. */
  bird1(g, b) {
    const { x, y, f, s } = b, t = b.t, q = t * 8.5, beat = cos(q + .5 * sin(q)), lift = -beat * 16; g.shade = 0; const W = 610 * s, Hh = W * 707 / 1310, put = (X, Y, o) => { o[0] = x + f * X; o[1] = y + lift * s + Y; };
    for (const [i, n] of [[4, 2], [0, 3], [3, 1], [1, 2], [2, 1]]) { const p = [], v = i - 2, L = (470 - 34 * abs(v)) * s; for (let j = 0; j < 9; j++) { const z = j / 8, a = v * .17 * (1 - .3 * z); p.push(x + f * (-.44 * W - cos(a) * L * z), y + lift * s * (1 - z) + .03 * Hh + sin(a) * L * z + sin(t * 9 - z * 4.2 + i) * 34 * s * z); } g.ribbon("f_feath" + n, p, { flip: f > 0, sub: 3, width: 84 * s }); }
    const wing = (n, X, Y, w, h, lag, lean) => { const e = q - lag, C = cos(e + .5 * sin(e)), Q = C > 0 ? .3 + .7 * C ** .6 : .3 - .85 * (-C) ** .6, B = .42 * sin(e); g.grid(n, 3, 9, (u, v, o) => { const z = 1 - v, a = lean + B * z, d = (.24 - u) * w; put(X + d * cos(a * .5) + sin(a) * z * h * .6, Y - z * h * (Q + .12 * sin(e - 1.2 * z)) + d * .18 * sin(a), o); }); };
    wing("f_wingF", 34 * s, -.10 * Hh, 235 * s, 590 * s, .3, .16); g.grid("f_bird", 10, 3, (u, v, o) => put((u - .494) * W, (v - .60) * Hh + sin(t * 9 - u * 3.4) * 9 * s * abs(u - .5) * 2, o)); wing("f_wingN", 6 * s, .04 * Hh, 310 * s, 660 * s, 0, -.14);
  }
  /** Her guard: the blade draws a fan of fire in front of her; without it the fire itself stands in the way. */
  shield(g, p) { const u = ease(p.guardT / .1), hit = max(0, p.guardHit) * 4, m = this.mad > 0, L = [], n = m ? 11 : 7, r = (m ? 150 : 122) * u * (1 + .12 * hit); for (let i = 0; i < n; i++) { const v = i / (n - 1) * 2 - 1, a = v * 1.15 + .08 * sin(this.t * 9 + i); L.push([p.x + p.face * cos(a) * r, p.y - 138 + sin(a) * r * 1.2, p.face > 0 ? a * .5 - 1.0 : PI - a * .5 + 1.0, (58 + 40 * hit + 14 * sin(this.t * 15 + i * 2)) * u * (m ? 1.5 : 1), 15 * u, i, 0]); } this.tongues(g, L, 2.8, .55); }
}
