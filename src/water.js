// Water: puddles, barrels and jars to break, and the rain. Lightning loves it, and so does she.
import { seen } from "./things.js?v=20270103021756"; import { rgba } from "./gl.js?v=20270103021756"; import { surface, ease } from "./world.js?v=20270103021756"; import { loop } from "./sound.js?v=20270103021756";
const { sin, abs, random, min, max, hypot } = Math, R = (a, b) => a + random() * (b - a);
/** A puddle. w: half its width. T: so long it stays (nothing: for good). Whoever falls into it is wet; lightning runs through all of it (Volt.flood). */
export class Pool {
  pool = true; constructor(x, y, o) { Object.assign(this, { x, y, w: 300, t: random() * 9, zap: 0, u: 1, rips: [] }, typeof o === "number" ? { w: o } : o); this.in = new Map(); }
  /** The heat of the fire duelist drinks it up; when she is herself again it slowly comes back. */
  dry = 0; heat(h, G) { const a = G.air.mad > 0 && abs(G.p.x - this.x) < this.w + 520; this.dry = max(0, min(1, this.dry + (a ? .9 : -.2) * h)); if (a && this.dry < 1 && random() < h * 26) G.fx.add({ n: "z_soot" + (1 + random() * 2 | 0), x: this.x + R(-.9, .9) * this.w, y: this.y, vx: R(-20, 20), vy: R(-240, -120), sway: 1, s: .35, s1: 1.1, life: R(.7, 1.2), fade: 1, c: rgba(.95, .88, .86, .7) }); }
  splash(G, x, k = 1) { G.fx.add({ n: "w_splash", x, y: this.y + 12, py: 1, s: .3 * k, s1: .62 * k, life: .26, end: 1 }); for (let i = 0; i < 4 * k; i++) G.fx.add({ n: "w_drop", x: x + R(-30, 30), y: this.y, vx: R(-220, 220) * k, vy: R(-460, -200) * k, g: 1500, s: R(.4, .8), life: .5, end: 1 }); this.rips.push({ x, t: 0 }); G.sound("splash", .3 * k); }
  step(h, G) {
    this.t += h; this.heat(h, G); this.zap = max(0, this.zap - h); this.u = min(1, this.u + h * 4); for (const r of this.rips) r.t += h; if (this.rips.length) this.rips = this.rips.filter(r => r.t < .6); if (this.T && (this.T -= h) < 0) this.over = true; const p = G.p, on = p.ground && abs(p.x - this.x) < this.w && abs(p.y - this.y) < 40;
    if (on) { if (!this.wade || abs(p.x - this.wade) > 92) { this.splash(G, p.x, this.wade ? .8 : 1.4); this.wade = p.x; } if (!p.out) G.air.glee?.(G); } else this.wade = 0;
    for (const o of G.things) if (o.K) { const a = !o.out && !o.gone && !o.up && abs(o.x - this.x) < this.w && abs(o.y - this.y) < 60 && !(o.z > 20); if (a) { o.wet = 4; const l = this.in.get(o); if (l === undefined || abs(l - o.x) > 110) { this.splash(G, o.x, l === undefined ? 1.2 : .7); this.in.set(o, o.x); } } else this.in.delete(o); }
    if (G.wet && random() < h * this.w / 26) this.rips.push({ x: this.x + R(-.9, .9) * this.w, t: .2 });
  }
  draw(g, G) {
    if (this.dry >= 1 || !seen(G, this.x, this.w + 60)) return; g.shade = 0; const n = this.w > 330 ? "w_pool" : "w_pool2", P = g.parts[n], k = 2 * this.w / (P.w - 2 * P.m) * (.4 + .6 * ease(this.u)) * (this.T < .6 ? this.T / .6 : 1) * (1 - this.dry); g.put(n, this.x, this.y + 20, { sx: k * (1 + .006 * sin(this.t * 2)), sy: min(1.05, .55 + k * .3), c: this.zap > 0 && (this.t * 22 | 0) % 2 ? rgba(1, .95, .62) : rgba(1, 1, 1) });
    for (const r of this.rips) { const u = r.t / .6; g.put("w_ring", r.x, this.y + 18, { sx: .25 + .5 * u, sy: (.25 + .5 * u) * .42, c: rgba(1, 1, 1, 1 - u) }); }
  }
}
/** A barrel, a jar or a trough full of water. One hit, and it is a puddle. */
export class Keg {
  volty = true; constructor(x, y, k = "barrel") { Object.assign(this, { x, y, k, t: 0, sh: 0, sv: 0, rad: k === "trough" ? 90 : 60, aim: [x, y - 70] }); }
  air(w, G) {
    if (this.over) return false; this.over = true; const f = w.f || 1; G.sound("keg", 1); G.sound("splash", .8); G.shake(5); G.stop = max(G.stop, .03); G.fx.add({ n: "w_splash", x: this.x, y: this.y + 14, py: 1, s: .7, s1: 1.35, life: .34, end: 1 }); G.fx.add({ n: "w_side", x: this.x + f * 110, y: this.y - 40, vx: f * 300, s: .7, s1: 1.1, f, life: .3, end: 1 });
    for (let i = 0; i < 9; i++) G.fx.add({ n: i < 7 ? "w_board" + (1 + i % 3) : "w_hoop", x: this.x + R(-40, 40), y: this.y - R(30, 130), vx: f * R(60, 420) + R(-160, 160), vy: R(-760, -300), g: 1700, r: R(0, 6), vr: R(-9, 9), s: R(.6, .95), life: R(.8, 1.3), fade: 1 }); for (let i = 0; i < 14; i++) G.fx.add({ n: "w_drop", x: this.x + R(-40, 40), y: this.y - R(20, 120), vx: f * 120 + R(-420, 420), vy: R(-820, -260), g: 1700, s: R(.6, 1.2), life: .7, end: 1 });
    for (const o of G.things) if (o.K && !o.out && abs(o.x - this.x) < 230 && abs(o.y - this.y) < 160) o.wet = 4; const b = surface(G, this.x, this.y - 30)?.[1] ?? this.y, p = new Pool(this.x, b, { w: this.k === "trough" ? 290 : 205, u: 0, T: 16 }); G.later(.07, () => { G.things.unshift(p); if (abs(G.p.x - this.x) < 900) G.air.glee?.(G); G.air.flood?.(G, p, { f, who: {} }); }); return true;
  }
  step(h) { this.t += h; this.sv += (-this.sh * 200 - this.sv * 9) * h; this.sh += this.sv * h; }
  draw(g, G) { if (!seen(G, this.x, 260)) return; g.shade = 0; g.put({ barrel: "w_barrel", jar: "w_jar", trough: "w_trough" }[this.k], this.x, this.y + 10, { py: 1, sx: this.k === "trough" ? .8 : .62, sy: this.k === "trough" ? .8 : .62, a: this.sh * .05 }); }
}
/** Rain over the whole stage: slanted strokes in front, drops that jump up from the ground. It only looks; the wet ones are made by puddles.
 *  And the weather lives: the rain swells and calms down, gusts throw it sideways, far lightning lights up the clouds and rolls long after, and sometimes one strikes near behind the trees. */
export class Rain {
  deep = false; constructor() { this.t = this.k = this.lit = this.wind = 0; this.bolts = []; this.far = 3; this.close = 13; this.blow = 7; } get x() { return window.G.p.x; }
  step(h, G) {
    this.t += h; this.k = min(1, this.k + h * .7); if (this.over) return; const on = G.mode === "play" || G.mode === "talk" ? this.k : 0; this.hard = .5 + .5 * sin(this.t * .13 - 1.2); loop("rain", .5 * on); if (this.hard > .3) loop("rainhard", .75 * (this.hard - .3) * on); if (this.hard < .5) loop("drops", (.5 - this.hard) * on); const V = G.v; if (!V) return; this.lit = max(0, this.lit - h * 2.6); this.wind = max(0, this.wind - h * .45); this.bolts = this.bolts.filter(b => (b.t += h) < b.T);
    if (on && (this.far -= h) < 0) { this.far = R(6, 13); const d = R(.7, 2.2); this.spark(V, .5, R(.42, .56)); this.after = [d, "roll", R(.55, .95)]; }
    if (on && (this.close -= h) < 0) { this.close = R(17, 30); this.spark(V, 1, R(.70, .86)); G.sound("crackle", .8); this.after = [.16, "near", R(.75, 1)]; this.quake = .16; }
    if (on && (this.blow -= h) < 0) { this.blow = R(9, 18); this.wind = 1; G.sound("gust", R(.6, 1)); for (let i = 0; i < 5; i++) G.fx.add({ n: "w_drop", x: V.r + R(0, 200), y: R(V.t + 200, V.b - 200), vx: -R(900, 1500), vy: R(60, 260), g: 200, s: R(.5, .9), life: 1.1, end: 1 }); }
    if (this.after && (this.after[0] -= h) < 0) { G.sound(this.after[1], this.after[2]); this.after = null; } if (this.quake && (this.quake -= h) < 0) { this.quake = 0; G.shake(5); } for (let i = 0; i < 2; i++) if (random() < h * 22) { const x = R(V.l, V.r), y = surface(G, x, G.p.y - 500, 1400)?.[1]; if (y && y < V.b) G.fx.add({ n: "w_drop", x, y: y + R(0, 16), vx: R(-60, 60), vy: R(-170, -90), g: 900, s: .38, life: .24, end: 1 }); }
  }
  /** Lightning far behind the forest. big: how near; low: how far down it reaches, as a part of the screen. */
  spark(V, big, low) { this.lit = max(this.lit, .45 + .4 * big); this.bolts.push({ u: R(.12, .88), big, low, t: 0, T: .34 + .1 * big, n: 1 + random() * 3 | 0, f: random() < .5 ? -1 : 1 }); }
  /** The sky of a rainy day: heavy clouds, and everything behind the road is darker. */
  back(g, G) {
    g.shade = 0; const V = G.v, W = V.r - V.l, k = this.k, t = this.t, M = (V.t + V.b) / 2; g.rows("white", [[V.l - 60, V.r + 60, V.t - 60, rgba(.25, .20, .38, .62 * k)], [V.l - 60, V.r + 60, M, rgba(.29, .24, .42, .44 * k)], [V.l - 60, V.r + 60, V.b + 60, rgba(.32, .27, .44, .30 * k)]]);
    for (let i = 0; i < 7; i++) { const S = 560, N = 7 * S, X = ((i * S + t * (16 + 6 * (i % 3)) - V.l * (.25 + .08 * (i % 2))) % N + N) % N - S; g.put(i % 2 ? "z_cloud2" : "z_cloud1", V.l + X, V.t + [-24, 34, 0][i % 3] - 220 * (1 - k), { sx: i % 3 ? 1.15 : -1.15, sy: 1.05, c: rgba(.74, .70, .82, k) }); }
    if (this.lit > 0) g.rows("white", [[V.l - 60, V.r + 60, V.t - 60, rgba(.86, .80, 1, .34 * this.lit)], [V.l - 60, V.r + 60, V.b, rgba(.80, .72, .95, .05 * this.lit)]]);
    for (const b of this.bolts) { if ((b.t * 24 | 0) % 4 === 2) continue; const k = "z_sky" + b.n, P = g.parts[k], H = (V.b - V.t) * b.low + 80, u = b.t / b.T; g.put(k, V.l + W * b.u, V.t - 80 + H, { py: 1, sx: b.f * (.34 + .34 * b.big) * (1 - .4 * u), sy: H / (P.h - 2 * P.m), c: rgba(1, .97, .86, (.55 + .4 * b.big) * (1 - u * u)) }); }
    this.fall(g, V, 60, .55, rgba(.80, .82, .92, .50 * k), 3);
  }
  /** n strokes; z: how near (how big and how fast). */
  fall(g, V, n, z, c, w) { n = n * (.75 + .5 * (this.hard ?? .5)) | 0; const P = g.parts.white, W = V.r - V.l + 400, H = V.b - V.t + 400, v = 2300 * z, sx = w / (P.w - 2 * P.m), h = P.h - 2 * P.m, { p, air } = window.G, hot = 640 * (air.tint || 0); for (let i = 0; i < n; i++) { const q = 1 + .5 * ((i * 7 % 11) / 11), X = ((i * 211.7 - V.l * z - this.t * v * .2) % W + W) % W, Y = ((i * 339.3 + i * i * 17 + this.t * v * q - V.t * z) % H + H) % H; if (hot > 0 && hypot(V.l - 200 + X - p.x, (V.t - 200 + Y - p.y + 140) * 1.1) < hot * (.85 + .3 * q)) continue; g.put("white", V.l - 200 + X, V.t - 200 + Y, { a: .19 + .22 * sin(min(1, this.wind * 1.4) * 1.57), sx, sy: 105 * z * q / h, c }); } }
  draw(g, G) { g.shade = 0; this.fall(g, G.v, 70, 1, rgba(.93, .94, 1, .62 * this.k), 4); this.fall(g, G.v, 16, 1.7, rgba(.20, .14, .26, .34 * this.k), 5); }
}
