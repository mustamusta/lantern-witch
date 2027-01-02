// The magic of the fifth hero: ice. Her cuts are short and her blades fly; whoever she hits gets cold and slow. Who has little strength left (FROST) freezes to a statue, and the next blow breaks it (see Fighter.freeze and shatter).
import { Air, COMBO, link, wide, floor } from "./air.js?v=20270103021756"; import { Earth, Wall } from "./earth.js?v=20270103021756"; import { Rain } from "./water.js?v=20270103021756"; import { clamp, lerp, ease } from "./world.js?v=20270103021756"; import { rgba } from "./gl.js?v=20270103021756";
const { sin, cos, abs, min, max, PI, random, sign } = Math, R = (a, b) => a + random() * (b - a), TAU = 2 * PI;
/** Below this part of its strength a creature can be frozen. */
export const FROST = .4;
/** Her own two: a wall that closes the road, and rain. */
export const FROST_COMBO = { ...COMBO, boom: ["arc", "down"], clap: ["down", "down"] };
const BOSS = 5;      // so many hits freeze the arm of a very big one for a moment

/** A wall of ice: foes cannot pass, their blows and knives stop at it, and who leans on it gets cold. */
class IceWall extends Wall {
  constructor(x, y, h, w, f, by) { super("r_knife", x, y, h, w, 7, 4, f); this.by = by; }
  hurt(G, n = 1) { this.hp -= n; this.shake = .25; G.sound("iceHit", .9, .8); G.fx.bits(G, this.x, this.y - this.h * .5, 4, 380, "r_ice"); if (this.hp <= 0) this.fall(G); }
  fall(G) { if (this.over) return; this.over = this.back.dead = true; G.sound("shatter", .8, 1.1); G.fx.bits(G, this.x, this.y - this.h * .5, 14, 620, "r_ice"); this.by.snow(G, this.x, this.y - this.h * .4, 12, 420); this.by.frost(this.x, this.y, 170); }
  step(h, G) { super.step(h, G); if (this.over) return; for (const o of G.things) if (o.K && !o.out && o.full && abs(o.x - this.x) < this.w + 90 && abs(o.y - this.y) < 120) o.cold = max(o.cold || 0, .6); }
  draw(g) { if (this.over) return; g.shade = 0; const k = this.top / this.h, s = this.shake > 0 ? 3 * sin(this.t * 90) : 0; for (const [d, q, a, t] of [[-.9, .62, -.16, 3.4], [.95, .58, .18, 3.2], [-.42, .86, -.06, 4.2], [.46, .92, .07, 4.2], [0, 1.06, .01, 4.8]]) g.put("r_knife", this.x + s + d * this.w, this.y + 16, { a: -PI / 2 + a, px: .04, sx: q * this.h * k / 50, sy: t * 1.5 }); }
}
/** Her rain. It falls over everything on the screen and makes it wet, whoever fights under it: water carries lightning (Volt.bite), and wet ones get cold twice as fast. Where it rains anyway, only the wetness is new. */
class Shower extends Rain {
  constructor(G, T) { super(); this.T = T; this.dry = !G.wet; this.far = this.close = this.blow = 1e9; this.tick = 0; G.wet = true; this.shower = true; }
  step(h, G) {
    if (this.over) return; if (this.dry) super.step(h, G); else this.t += h; if (this.t > this.T && (this.k -= 2 * h, !this.dry || this.k <= 0)) { this.over = true; if (this.dry) G.wet = false; return; }
    if ((this.tick -= h) > 0) return; this.tick = .25; for (const o of G.things) if (o.K && !o.out && abs(o.x - G.p.x) < 1100) { if (!(o.wet > 0)) G.fx.add({ n: "w_splash", x: o.x, y: o.y + 8, py: 1, s: .3, s1: .7, life: .25, end: 1 }); o.wet = 4; }
  }
  back(g, G) { if (this.dry) super.back(g, G); } draw(g, G) { if (this.dry) super.draw(g, G); }
}

export class Ice extends Air {
  frosty = true; frail = 1.1; walls = []; sled = 0;
  constructor() { super(); this.sh = []; this.sp = []; this.fr = []; }
  /** Everything of hers cuts, only snow does not. */
  cuts(z) { return !z.soft; }
  // no wind is drawn for her
  stroke() {} gust(G, x, y, s = 1) { this.snow(G, x, y, 5 * s, 240); }
  drawn() { return { n: "r_ice" + (1 + random() * 4 | 0), s: R(.25, .5), r: R(0, 6), vr: 9 }; }
  snow(G, x, y, n, v, vx = 0, vy = -60) { for (let i = 0; i < n; i++) { const a = R(0, TAU), q = v * R(.3, 1.1); G.fx.add({ n: random() < .5 ? "tiny" : "r_ball", x: x + R(-16, 16), y: y + R(-16, 16), vx: vx + cos(a) * q, vy: vy + sin(a) * q, g: 420, drag: 1.6, r: a, vr: R(-6, 6), s: random() < .5 ? R(.1, .2) : R(.14, .3), life: R(.35, .8), end: 1 }); } }
  chips(G, x, y, n, v, vx = 0) { G.fx.bits(G, x, y, n, v, "r_ice", vx); }
  blade(G, x, y, vx, vy, f, a, s, s1, life) { this.fly({ n: "r_knife", x, y, vx, vy, T: life, s: s1 }); }
  carry(G, x, y, f, n) { this.snow(G, x + f * 60, y - 130, min(8, n * .6), 360, f * 420); }
  lift(G, x, b, H, n) { for (let i = 0; i < n * .4; i++) this.snow(G, x + R(-80, 80), b - R(0, 80), 1, 120, 0, -H * R(.7, 1.3)); }
  press(G, x, y, k, f) { this.zone({ k: "down", x, y: y - 330, rx: 210 * (k > 1 ? 1.35 : 1), ry: 560, life: .16, fx: 0, fy: 1750, sky: true, power: k, f }); }
  /** What comes down on the ground lets crystals grow to both sides. */
  ground(G, x, b, g, k) { this.snow(G, x, b - 20, 8 * k, 380); if (g === null) return; G.sound("iceGrow", .9, .9); this.frost(x, b, 190 * k); for (const q of [-1, 1]) { G.fx.dust(x + q * 40, b + 8, q, .7 * k); for (let i = 0; i < 2 + k; i++) this.spike(G, x + q * (46 + i * 62), b, (150 - i * 30) * k, q * (.14 + .12 * i), i * .035); } }

  // ---------- what ice looks like: blades that fly, crystals that grow, a thin skin on the ground
  fly(o) { if (this.sh.length < 40) this.sh.push({ t: 0, g: 0, s: 1, vr: 0, r: Math.atan2(o.vy, o.vx), ...o }); }
  spike(G, x, y, h, a = 0, d = 0, T = .75) { if (this.sp.length > 46) return; const e = floor(G, x, y - 60); if (e === null || abs(e - y) > 90) return; this.sp.push({ x, y: e, h: h * R(1.1, 1.45), a, t: -d, T, n: random() < .6 ? "r_knife" : "r_ice3" }); }
  frost(x, y, w, T = 2.4) { if (this.fr.length > 30) this.fr.shift(); this.fr.push({ x, y, w, t: 0, T }); }
  /** A blade with its blow: it breaks on whoever it meets. */
  dart(G, x, y, f, vy, v, T, s = 1, power = 1, o = {}) { const n = o.n || "r_knife"; this.zone({ k: "side", x, y, rx: 46 * s + 14, ry: 34 * s + 24, vx: f * v, vy, life: T, fx: f * 420, fy: -200, power, f, ...o }); this.fly({ n, x, y, vx: f * v, vy, T, s, z: this.z.at(-1) }); }

  /** What flies out of whoever her ice hits, together with the blood: splinters, water and cold dust, most of it the way the blow goes. */
  spray(G, x, y, f, k = 1) {
    for (let i = 0; i < 7 * k; i++) { const a = R(-1.15, .5), v = R(260, 760) * (.7 + .3 * k), q = random() < .25 ? -f : f; G.fx.add({ n: "r_ice" + (1 + random() * 4 | 0), x: x + R(-20, 20), y: y + R(-34, 34), vx: q * cos(a) * v, vy: sin(a) * v - 80, g: 1300, r: R(0, 6), vr: R(-15, 15), s: R(.28, .8), life: R(.5, 1), end: 1 }); }
    for (let i = 0; i < 9 * k; i++) { const a = R(-1.4, .5), v = R(200, 700) * (.7 + .3 * k), q = random() < .3 ? -f : f; G.fx.add({ n: "w_drop", x: x + R(-16, 16), y: y + R(-26, 26), vx: q * cos(a) * v, vy: sin(a) * v - 120, g: 1500, s: R(.5, 1.1), life: R(.4, .8), end: 1 }); }
    for (let i = 0; i < 1 + k; i++) { const a = R(0, TAU), v = R(120, 330); G.fx.add({ seq: "dust", ice: 1, x: x + R(-30, 30), y: y + R(-30, 30), f: random() < .5 ? 1 : -1, vx: cos(a) * v + f * 170, vy: sin(a) * v - 50, drag: 2.2, r: R(-.6, .6), s: R(.35, .6), s1: R(.65, 1.05) * (.7 + .3 * k), life: R(.38, .65), fade: 1 }); }
  }
  // ---------- who is hit
  bite(o, z, G) {
    if (!o.K || o.out || !o.full) return; const [x, y] = o.aim; o.cold = min(1, (o.cold || 0) + (.3 + .15 * z.power) * (o.wet > 0 ? 2 : 1)); this.spray(G, x, y, z.f || 1, .8 + .35 * min(3, z.power));
    if (o.hp > o.full * FROST || o.ice > 0) return; if (!o.K.iron || (o.frost = (o.frost || 0) + 1) >= BOSS) { o.frost = 0; o.freeze(G, z.who); }
  }
  mark(G, x, y, k) { G.sound("iceHit", .8 + .1 * k); G.sound("airHit", .4 + .1 * k, 1.5); G.shake(2 + k); this.snow(G, x, y, 3 + k, 320); }

  // ---------- the swipes
  side(G, x, y, f, air, p) {
    const i = (p.H.count?.side || 0) % 3, h = y - 150; G.sound("airArc", .8, 1.35 + .1 * i); this.zone({ k: "side", x: x + f * 110, y: h, rx: 100, ry: 120, vx: f * 420, life: .14, fx: f * 560, fy: -240, power: 1.7, f }); const near = this.z.at(-1).hit;
    if (i < 2) { this.dart(G, x + f * 120, h, f, 0, 1500, .26, .8, .7); this.z.at(-1).hit = near; }                       // one cut, one wound: the blade only reaches those the dagger has not
    else for (const q of [-1, 0, 1]) { this.dart(G, x + f * 90, h + q * 14, f, q * 190, 1750, .4, .95, .8); this.z.at(-1).hit = near; }
    if (!this.echo) this.dash(G, p, f, air);
  }
  up(G, x, y, f, air, p, d, H = 520, v = 1010, at) { super.up(G, x, y, f, air, p, d, H, v, at); const X = at ?? x + f * 118, g = floor(G, X, y - 60); if (g === null) return; G.sound("iceGrow", 1); this.frost(X, g, 130); for (const q of [0, -1, 1]) this.spike(G, X + q * 44, g, H * (q ? .32 : .52), q * .2, abs(q) * .04); }
  low(G, x, y, f, air, p) { super.low(G, x, y, f, air, p); G.sound("skid", .7, 1.5); for (let i = 0; i < 7; i++) this.after(i * .04, () => { const X = x + f * (i * 100), g = floor(G, X, y - 40); if (g !== null && abs(g - y) < 90) { this.frost(X, g, 120, 1.8); if (i > 1) this.spike(G, X, g, 62, f * .5, 0, .5); } }); if (!this.echo) this.dash(G, p, f, air); }
  find(k, f) { const a = this.log.at(-1); if (k === "down" && a && this.t - a.t < link()) { if (a.k === "arc" && !a.n) return "boom"; if (a.k === "down" && a.n !== "clap" && a.n !== "rain") return "clap"; } return super.find(k, f); }
  /** She runs away with style: a road of ice grows under her feet, over gaps too, and it throws up everyone in her way. Only without a far side does she stop at the edge. */
  rush(G, x, y, f, air, p) {
    if (p.held) p.held = null; const free = q => !G.lands.some(l => l.y < y - 60 && l.y > y - 700 && x + f * q > l.x0 && x + f * q < l.x1) && !(G.wall && (x + f * q < G.wall[0] + 40 || x + f * q > G.wall[1] - 40)); let far = 0; for (let q = 40; q <= 960 && free(q); q += 40) { const g = floor(G, x + f * (q + 50), y - 60); if (g !== null && g > y - 50 && g < y + 130) far = q; } if (air) far = max(far, 420);
    const T = max(.08, far / 1850); p.dash = T; p.dashF = f; p.rush = 1850; p.safe = max(p.safe, T + .15); this.sled = T + .03; this.sy = y; this.road = { x0: x - f * 60, x1: x, y, t: 0, T: 2.2 }; p.H.slide?.(); this.after(T, () => { p.rush = 0; p.vx = f * 480; }); G.sound("skid", 1, 1.2); G.sound("iceGrow", 1); G.sound("airDash", .7, 1.2); G.shake(5); this.zone({ k: "rush", x: x + f * 40, y: y - 120, rx: 100, ry: 150, vx: f * 1850, life: T + .06, fx: f * 420, fy: -760, power: 2, f });
  }
  /** Road closed. */
  boom(G, x, y, f, air, p) { let X = x + f * 210, g = floor(G, X, y - 60); if (g === null) { X = x + f * 90; g = floor(G, X, y - 60); } if (g === null || g > y + 320) { this.arc(G, x, y, f, air, p, 7); return; } for (const w of this.walls) if (!w.over && (this.walls.length > 1 || abs(w.x - X) < 110)) { w.fall(G); break; } const o = new IceWall(X, g, 300, 62, f, this); this.walls.push(o); G.things.push(o); G.sound("iceGrow", 1, .8); G.sound("break", .6, 1.3); G.shake(7); this.frost(X, g, 230, 4); this.chips(G, X, g, 8, 560); this.zone({ k: "up", x: X, y: g - 130, rx: 110, ry: 180, life: .16, fx: f * 420, fy: -620, away: X - f * 60, power: 1.5, f }); }
  /** A wall in the way of a spear flies with it, in pieces. */
  smash(G, x, y, f) { for (const w of this.walls) if (!w.over && (w.x - x) * f > 0 && (w.x - x) * f < 420 && abs(w.y - y) < 120) { w.fall(G); for (let i = -3; i < 4; i++) this.dart(G, w.x + f * 40, w.y - 150 + i * 30, f, i * 170, R(1500, 1900), .5, 1.1, 1.3); } }
  /** Bad weather. */
  clap(G, x, y, f, air, p) { this.down(G, x, y, f, air, p, 0, 2); this.pour(G, 12); }
  pour(G, T) { const s = G.things.find(o => o.shower && !o.over); G.sound("splash", 1, .8); G.sound("gust", .7); if (s) s.T = s.t + T; else G.things.push(new Shower(G, T)); }
  fence(o, r) { return Earth.prototype.fence.call(this, o, r); } shields(G, o, t = G.p) { const w = this.walls.find(w => !w.over && (w.x - o.x) * (t.x - w.x) > 0 && abs(w.y - o.y) < 130 && t.y > w.y - w.h + 40); if (!w) return false; w.hurt(G, o.B.heavy ? 3 : 1); o.cold = 1; G.shake(4); return true; }
  gale(G, x, y, f, air, p) { this.smash(G, x, y, f); G.sound("spear", 1, 1.2); G.shake(8); G.stop = .05; for (const q of [-2, -1, 0, 1, 2]) this.after(abs(q) * .03, () => this.dart(G, x + f * 60, y - 160 + q * 26, f, q * 150, 1900, .6, .62, 1.1, { n: "r_spear", fx: f * 1100, fy: -460, power: q ? 1.2 : 2 })); this.dash(G, p, f, air); }
  comet(G, x, y, f, air, p) { this.smash(G, x, y, f); G.sound("spear", 1, .8); G.shake(7); this.dart(G, x + f * 120, y - 210, f, 0, 2000, .5, 1.25, 2, { n: "r_spear", rx: 170, ry: 220, fx: f * 1650, fy: -190, comet: true }); this.carry(G, x, y, f, 14); this.dash(G, p, f, air); }
  cross(G, x, y, f, air, p) { super.cross(G, x, y, f, air, p); const cx = x + f * 210; this.after(.36, () => { const g = floor(G, cx, y - 60); if (g !== null) for (let i = -2; i < 3; i++) this.spike(G, cx + i * 56, g, 300 - 60 * abs(i), i * .12, abs(i) * .03); }); }
  stone(G, x, y, f, air, p) { super.stone(G, x, y, f, air, p); if (!air) for (let i = 0; i < 8; i++) this.after(i * .055, () => { const X = x + f * (130 + i * 105); this.spike(G, X, y, 210, f * .2, 0, .9); this.frost(X, y, 130); }); }
  rain(G, x, y, f, air, p) { super.rain(G, x, y, f, air, p); this.hail(G, x, y, 9, 640); }
  storm(G) { super.storm(G); const p = G.p; for (let i = 0; i < 5; i++) this.after(.2 + i * .3, () => this.hail(G, p.x, p.y, 7, 760)); }
  /** Spears out of the sky. */
  hail(G, x, y, n, w) { for (let i = 0; i < n; i++) this.after(R(0, .3), () => { const X = x + R(-w, w), g = floor(G, X, y - 300); if (g === null) return; this.fly({ n: "r_spear", x: X - 90, y: g - 760, vx: 240, vy: 1950, T: .33, s: .6, end: g }); this.after(.33, () => { this.spike(G, X, g, 120, .1, 0, .6); this.chips(G, X, g, 2, 420); this.zone({ k: "up", x: X, y: g - 70, rx: 60, ry: 90, life: .06, fx: 60, fy: -480, power: 1, f: 1 }); }); }); }
  burst(G, x, y, r, k, f) {
    const g = floor(G, x, y); G.sound("shatter", .8, 1.15); G.sound("nova", k > 3 ? .8 : .4, 1.4); G.shake(k > 3 ? 16 : 8); G.stop = max(G.stop, k > 3 ? .1 : .05); this.zone({ k: "nova", x, y, rx: r, ry: r * .9, life: .12, fx: 560 + 100 * k, fy: -480 - 80 * k, away: x, power: k, f });
    const n = 12 + 2 * k | 0; for (let i = 0; i < n; i++) { const a = i / n * TAU, v = r * 4.4; this.fly({ n: i % 3 ? "r_knife" : "r_ice3", x: x + cos(a) * 50, y: y + sin(a) * 50, vx: cos(a) * v, vy: sin(a) * v, T: .24, s: 1.1 }); } this.snow(G, x, y, 10 + 3 * k, r * 2.4); if (g !== null && g - y < 420) { this.frost(x, g, r * 1.3); for (let i = -2; i < 3; i++) this.spike(G, x + i * r * .3, g, 130 + 16 * k, i * .18, abs(i) * .03); }
  }
  /** A short breath: a snowball. The longer, the bigger; a full one rolls and takes everybody along (see Air.ball). */
  loose(G, b) {
    const c = b.c || 0; if (b.t < .2 || c >= 1 || b.d === 6 || b.d === 2 || b.d === "whirl") return super.loose(G, b); const p = G.p, { x, y, f } = b; this.lock = .2; p.H.magic("side"); this.who = { src: "hold" }; this.echo = false; G.sound("spear", .7, 1.3); const s = 1 + 1.7 * c;
    for (const o of b.has.keys()) if (!o.out && o.up) { o.air({ k: "throw", fx: f * 1500, fy: -300, power: 1.2 + 1.6 * c, f, cold: true, who: this.who }, G); this.struck(G, o.aim[0], o.aim[1], 1.5); } this.dart(G, x, y, f, -60, 1500, .7, s, 1 + 1.8 * c, { n: "r_ball", k: "spear", soft: true, fx: f * 900, fy: -340 }); this.sh.at(-1).vr = f * 12;
  }
  sphere(g, x, y, r, a, c) { const big = c > .55, P = g.parts[big ? "r_big" : "r_ball"], k = 2.1 * r / (P.w - 2 * P.m); g.put(big ? "r_big" : "r_ball", x, y, { a, sx: k, sy: k }); }
  rings(g, w, back) { for (let i = 0; i < 14; i++) { const u = i / 14, a = this.t * 9 * w.f + i * 2.4, z = sin(a); if (z < 0 !== !!back) continue; const r = 54 + 90 * u; g.put(i % 3 ? "r_knife" : "r_ice3", w.x + cos(a) * r, w.y - 30 - u * w.h * .8 + z * 12, { a: -.25 * z, sx: max(.25, abs(z)) * .9 * (z > 0 ? 1 : -1), sy: .9 }); } }
  stopped(G, x, y, k) { G.p.H.parry?.(); G.sound("iceHit", 1, .85); this.chips(G, x, y, 2 + 2 * k, 420); }

  // ---------- time goes on, and the drawing
  step(h, G) {
    super.step(h, G); this.walls = this.walls.filter(w => !w.over); if (this.road) { const r = this.road; r.t += h; if (this.sled > 0) r.x1 = G.p.x + G.p.face * 90; if (r.t > r.T) { for (let x = min(r.x0, r.x1) + 60; x < max(r.x0, r.x1); x += 130) this.chips(G, x, r.y, 1, 200); this.road = null; } }
    if (this.sled > 0) { const p = G.p; this.sled -= h; if (!p.ground) p.vy = min(p.vy, 0); const Y = p.ground ? p.y : this.sy; if (!(abs((this.lx ?? 1e9) - p.x) < 44)) { this.lx = p.x; if (p.ground) this.frost(p.x, Y, 120, 1.5); this.spike(G, p.x - p.face * 30, Y, R(50, 110), -p.face * .7, 0, .45); this.snow(G, p.x - p.face * 40, Y - 10, 2, 260, -p.face * 300); } }
    for (const s of this.sh) { s.t += h; s.x += s.vx * h; s.y += s.vy * h; if (s.vr) s.r += s.vr * h; if (s.z && [...s.z.hit].some(o => o.K)) { if (s.n === "r_ball") this.snow(G, s.x, s.y, 12, 420); this.chips(G, s.x, s.y, 2, 380); s.t = 99; } } this.sh = this.sh.filter(s => s.t < s.T);
    for (const s of this.sp) { s.t += h; if (s.t > s.T && !s.off) { s.off = true; if (s.h > 90) this.chips(G, s.x, s.y - s.h * .4, 1, 260); } } this.sp = this.sp.filter(s => s.t < s.T + .12); for (const q of this.fr) q.t += h; this.fr = this.fr.filter(q => q.t < q.T);
    const p = G.p; if (!this.idle && p.ground && (p.gliding || abs(p.vx) > 700) && !(abs((this.lastX ?? 1e9) - p.x) < 60)) { this.lastX = p.x; const g = floor(G, p.x, p.y - 30); if (g !== null) this.frost(p.x, g, 90, 1.1); }
  }
  back(g, G) { super.back(g, G); if (this.road) { const r = this.road, f = r.x1 > r.x0 ? 1 : -1, L = abs(r.x1 - r.x0), u = clamp((r.T - r.t) / .2); for (let d = 0, i = 0; d < L; d += 95, i++) { g.put("r_knife", r.x0 + f * min(d + 60, L - 30), r.y + 16, { a: (i % 2 ? .035 : -.03), sx: f * 3.3, sy: 1.5 * u }); if (i % 2) g.put("r_knife", r.x0 + f * d, r.y + 18, { a: PI / 2 + .1 * f, px: .04, sx: (.7 + .35 * (i % 3)) * u, sy: 1.1 }); } } for (const q of this.fr) { const u = ease(q.t / .12), a = clamp((q.T - q.t) / .5); g.put("r_knife", q.x, q.y + 9, { sx: q.w * u / 100, sy: .55, c: rgba(1, 1, 1, .8 * a) }); } for (const s of this.sp) if (s.t > 0) this.grow(g, s); }
  grow(g, s) { const u = ease(s.t / .07) * (1 + .12 * sin(min(1, s.t / .2) * PI)) * (s.t > s.T ? 1 - (s.t - s.T) / .12 : 1), k = s.h / 90; g.put(s.n, s.x, s.y + 14, { a: -PI / 2 + s.a, px: .04, sx: k * u, sy: max(2, k * 1.7) }); }
  draw(g, G) { super.draw(g, G); g.shade = 0; if (this.sled > 0) { const p = G.p, f = p.face, Y = (p.ground ? p.y : this.sy) + 12; for (const [d, h, a] of [[92, 120, .9], [60, 90, 1.15], [20, 70, 1.35]]) g.put("r_knife", p.x + f * d, Y, { a: -PI / 2 + f * a, px: .04, sx: h / 100 * (1 + .1 * sin(this.t * 40 + d)), sy: 2 }); } for (const s of this.sh) g.put(s.n, s.x, s.y, { a: s.r, sx: s.s, sy: s.s }); }
  /** Her guard: three crystals in front of her. */
  shield(g, p) { const u = ease(p.guardT / .1), hit = max(0, p.guardHit) * 4; for (const [d, h, a] of [[70, 170, -.12], [128, 176, .2], [98, 236, .04]]) g.put("r_knife", p.x + p.face * (d + 8 * hit), p.y + 16, { a: -PI / 2 + a * p.face, px: .04, sx: h / 100 * u, sy: 2.5 + .5 * hit }); }
}
