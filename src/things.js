// Everything that lives or can be used in the forest. Each thing: step(h, G) and draw(g, G); air(wind, G) = one of her winds meets it ("body": it flies and counts for the combo).
import { rgba, WHITE } from "./gl.js?v=20270103021756"; import { lerp, clamp, ease, luck, surface, INK } from "./world.js?v=20270103021756"; import { ignite, light, burns, blast } from "./react.js?v=20270103021756";
const { sin, cos, abs, min, max, PI, hypot, sign, exp, random, round, ceil, atan2 } = Math, R = (a, b) => a + random() * (b - a);
const near = (G, x, y, rx, ry) => abs(G.p.x - x) < rx && abs(G.p.y - 130 - y) < ry + 100;   // y: middle of the thing
export const seen = (G, x, r = 300) => x > G.v.l - r && x < G.v.r + r;
/** Warm light with a torn paper edge instead of a soft haze. */
function disc(g, x, y, r, c) { const P = g.parts.white, u = P.u + P.du / 2, v = P.v + P.dv / 2, N = 40; g.room(P.t, 2 * N + 1, N * 12); g.lod = 0; const m = g.vert(x, y, u, v, c); for (let i = 0; i < N; i++) { const a = i / N * 2 * PI, q = r * (1 + .022 * sin(a * 3 + 1) + .016 * sin(a * 7)); g.vert(x + cos(a) * q, y + sin(a) * q, u, v, c); g.vert(x + cos(a) * (q + 2.4), y + sin(a) * (q + 2.4), u, v, c & 0xffffff); } for (let i = 0; i < N; i++) { const a = m + 1 + 2 * i, b = m + 1 + 2 * ((i + 1) % N); g.quad(m, a, b, b); g.quad(a, a + 1, b, b + 1); } }

// ---------- short-lived pictures: dust, stars, leaves
const RED = rgba(.80, .74, .80);      // a darker, quieter red that sits with the other colours
export class Puffs {
  constructor() { this.a = []; this.pools = []; }
  /** orb: turns round a middle line · s1: grows to this size · fade: becomes clear · end: gets small at the end. */
  add(o) { if (this.a.length < 320) this.a.push({ t: 0, vx: 0, vy: 0, g: 0, r: 0, vr: 0, s: 1, life: .5, ...o }); }
  dust(x, y, dir = 0, s = 1) { this.add({ seq: "dust", x, y, py: 1, f: dir < 0 ? -1 : 1, vx: dir * 30, life: .42, s }); }
  burst(x, y, s = 1) { this.add({ seq: "burst", x, y, py: .5, life: .34, s, r: luck(x | 0, y | 0) }); }
  air(x, y, s = 1) { this.add({ seq: "puff", x, y, py: .5, life: .32, s, r: random() * 6 }); }
  stars(x, y, n = 6, v = 190) { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + random() * .7, q = v * (.6 + random() * .7); this.add({ n: random() < .5 ? "tiny" : "spark", x, y, vx: cos(a) * q, vy: sin(a) * q - 60, g: 340, s: .5 + random() * .5, vr: 3, life: .5 + random() * .3, end: 1 }); } }
  leaves(x, y, n = 4, v = 130, vx = 0) { for (let i = 0; i < n; i++) this.add({ n: "leaf" + (1 + random() * 6 | 0), x: x + random() * 40 - 20, y, vx: vx + (random() - .5) * v * 2, vy: -random() * v * 1.4, g: 260, drag: 2, s: .55 + random() * .5, r: random() * 6, vr: (random() - .5) * 7, life: 1.3, end: 1, sway: 1 }); }
  // ---------- what falls and stays: blood, stones, splinters. floor: the ground they land on
  /** Blood from a hit: a splash in the direction of the blow and drops that fly, fall and stain the ground. k: how hard (0.3 .. 3). */
  blood(G, x, y, dir, k = 1) {
    const f = dir < 0 ? -1 : 1, q = min(1.5, .55 + .3 * k), floor = surface(G, x + f * 40, y)?.[1]; this.add({ c: RED, seq: "bl", m: 4, x: x - f * 14, y, px: .04, f, life: .30 + .05 * k, s: q * .82, r: -f * R(.05, .5) }); if (k > 1.4) this.add({ n: random() < .5 ? "arc1" : "streak", x: x + f * 60, y: y - 30, vx: f * 240, vy: -120, f, life: .26, s: q * .9, fade: 1, r: -f * R(.1, .6) });
    for (let i = 0, n = 3 + k * 5; i < n; i++) { const a = R(-1.25, .25), v = R(180, 420 + 190 * k); this.add({ c: RED, n: "drop" + (1 + random() * 4 | 0), x, y: y + R(-20, 20), vx: f * cos(a) * v, vy: sin(a) * v - 90, g: 1700, s: R(.35, .95), aim: 1, life: 1.6, floor, pool: 1 }); } }
  /** A frozen one flies apart: blood to all sides, pieces of ice, red ones among them, and a big stain. wet: false for those without blood. */
  gore(G, x, y, f, k = 1, wet = true) {
    const floor = surface(G, x, y)?.[1]; this.bits(G, x, y, 12 * k, 760, "r_ice", f * 120); if (!wet) return; for (const q of [f, -f]) { this.blood(G, x, y, q, 3); this.add({ c: RED, seq: "bl", m: 4, x: x - q * 20, y: y - 20, px: .04, f: q, life: .5, s: (q === f ? 2.3 : 1.7) * k, r: -q * R(.05, .4) }); } this.add({ c: RED, seq: "bl", m: 4, x, y: y + 10, px: .04, life: .46, s: 1.9 * k, r: -PI / 2 + R(-.2, .2) });
    for (let i = 0; i < 26 * k; i++) { const a = R(0, 2 * PI), v = R(260, 1050); this.add({ c: RED, n: "drop" + (1 + random() * 4 | 0), x: x + R(-30, 30), y: y + R(-40, 40), vx: cos(a) * v + f * 120, vy: sin(a) * v - 260, g: 1700, s: R(.6, 1.7), aim: 1, life: 1.8, floor, pool: 1 }); }
    for (let i = 0; i < 7; i++) this.add({ c: rgba(.86, .36, .40), n: "r_ice" + (1 + random() * 4 | 0), x: x + R(-40, 40), y: y + R(-50, 30), vx: R(-460, 460) + f * 120, vy: -R(260, 800), g: 1750, r: R(0, 6), vr: R(-13, 13), s: R(.5, 1.1), life: R(1.5, 2.3), end: 1, floor, hop: 2 }); if (floor !== undefined && floor - y < 420) { this.pool(x, floor, 1.7 * k, 9, .5); this.pool(x + f * 120, floor, .8, 8, .7); this.pool(x - f * 100, floor, .6, 8, .6); }
  }
  /** A stain on the ground: spreads, stays, dries away. */
  pool(x, y, s, life = 9, grow = .3) { if (this.pools.length > 46) this.pools.shift(); this.pools.push({ x, y, s, t: 0, life, grow, n: "pool" + (s > .85 ? 3 : s > .4 ? 2 : 1), f: random() < .5 ? -1 : 1 }); }
  /** Stones, clods of earth or splinters that fly up, bounce once and lie still for a moment. */
  bits(G, x, y, n, v, kind = "rock", vx = 0) { const floor = surface(G, x, y - 30)?.[1]; for (let i = 0; i < n; i++) { const a = -PI / 2 + R(-1.1, 1.1), q = v * R(.45, 1.1); this.add({ n: kind + (1 + random() * 4 | 0), x: x + R(-46, 46), y: y - 8, vx: vx + cos(a) * q, vy: sin(a) * q, g: 1750, r: R(0, 6), vr: R(-13, 13), s: R(.45, 1.15), life: R(1.3, 2.1), end: 1, floor, hop: 2 }); } }
  /** A heavy body meets the ground: dust to both sides, earth and stones, and the earth shakes. k: 1 a small one, 2 a big one. */
  thud(G, x, y, k, v) { const q = clamp(v / 1000, .35, 1.5) * k; for (const d of [-1, 1]) for (let i = 0; i < 1 + q; i++) this.add({ seq: "dust", x: x + d * (36 + i * 62 * k), y: y + 10, py: 1, f: d, vx: d * (110 + 90 * i), life: .46 + i * .09, s: (.7 + .28 * q) * (1 - i * .16) }); this.bits(G, x, y, 2 + q * 3, 330 + 170 * q, "clod"); this.bits(G, x, y, 1 + q * 3, 380 + 190 * q, "rock"); G.shake(3 + 4 * q); }
  under(g) { g.shade = 0; for (const p of this.pools) { const u = p.t, k = p.s * (1 - (1 - min(1, u / p.grow)) ** 3), a = clamp((p.life - u) / 1.6); g.put(p.n, p.x, p.y + 7, { sx: k * p.f, sy: k * .62, c: rgba(.80, .74, .80, a) }); } }
  step(h) { for (const p of this.pools) p.t += h; if (this.pools.length && this.pools[0].t > this.pools[0].life) this.pools.shift();
    for (const p of this.a) { p.t += h; if (p.aim) p.r = atan2(p.vy, p.vx) + PI; if (p.floor !== undefined && p.y > p.floor && p.vy > 0) { if (p.pool) { p.t = 9; if (random() < .55) this.pool(p.x, p.floor, p.s * R(.25, .6), R(4, 8), .12); continue; } p.y = p.floor; if (--p.hop > 0) { p.vy *= -.36; p.vx *= .5; p.vr *= .5; } else { p.vx = p.vy = p.g = p.vr = 0; p.floor = undefined; } } p.vy += p.g * h; if (p.drag) { p.vx *= 1 - p.drag * h; p.vy *= 1 - p.drag * h; } if (p.orb) { p.orb.a += p.orb.w * h; p.orb.x += p.vx * h; p.x = p.orb.x + cos(p.orb.a) * p.orb.r; } else p.x += (p.vx + (p.sway ? 40 * sin(p.t * 5 + p.r) : 0)) * h; p.y += p.vy * h; p.r += p.vr * h; } this.a = this.a.filter(p => p.t < p.life); }
  draw(g) { g.shade = 0; for (const p of this.a) { g.shade = p.ice ? 3 : p.blue ? 2 : 0; const u = p.t / p.life, s = (p.s1 ? lerp(p.s, p.s1, 1 - (1 - u) ** 2) : p.s) * (p.end ? min(1, (1 - u) * 3) : 1); g.put(p.seq ? p.seq + (1 + min((p.m || 5) - 1, u * (p.m || 5) | 0)) : p.n, p.x, p.y, { px: p.px ?? .5, py: p.py ?? .5, sx: s * (p.f || 1), sy: s, a: p.r, c: p.fade ? rgba(1, 1, 1, min(1, (1 - u) * 1.7)) : p.c || WHITE }); } }
}

// ---------- bodies: what the wind can carry. y is where its feet are, by how high it flies
/** Long enough in the air: nothing but a slam moves it now, it comes down. */
export const tired = o => o.up && o.airT > 2.1;
/** Throws a body. Without speed: something else moves it this moment (the whirlwind). */
export function toss(o, vx, vy) { if (tired(o) && vy <= 0) return; if (!o.up) { o.up = true; o.hop = 0; o.airT = 0; o.bump = .1; } o.bx = vx; o.bv = vy; o.slam = false; o.spun = !vx && !vy; }
export function fly(o, h, G) {
  o.airT += h; if (o.spun) { o.spun = false; o.by = 200; return; }
  o.bv = min(1900, o.bv + (o.slam ? 2600 : o.K && o.hp <= 0 ? 2500 : abs(o.bv) < 260 ? 760 : 1750) * h); const y0 = o.y; o.x += o.bx * h; o.y += o.bv * h; o.bx *= 1 - .3 * h; o.rot = (o.rot || 0) + (o.vr || 0) * h;
  const w = o.rad * .7, back = () => { if (abs(o.bx) > 300) { G.fx.air(o.x + sign(o.bx) * w, o.y - o.rad, .8); G.sound("airHit", .6); G.shake(4); } o.bx *= -.45; o.vr = -(o.vr || 0); };
  for (const l of G.lands) if (o.y > l.y + 40 && o.x > l.x0 - w && o.x < l.x1 + w) { const left = o.x < (l.x0 + l.x1) / 2; o.x = left ? l.x0 - w : l.x1 + w; if ((o.bx > 0) === left) back(); } const e0 = G.wall ? G.wall[0] : G.x0 + 60, e1 = G.wall ? G.wall[1] : G.x1 - 60; if (G.wall ? o.ring && (o.x < e0 || o.x > e1) : o.x < e0 || o.x > e1) { o.x = clamp(o.x, e0, e1); back(); if (G.wall && abs(o.bx) > 200 && o.K && !(o.hitW > o.t - .4)) { o.hitW = o.t; o.hp -= 1.5 * G.force; o.seen = 3; G.sound("timber", .5, 1.3); G.fx.leaves(o.x, o.y - o.rad, 5, 260); } }
  chain(o, h, G); const f = surface(G, o.x, y0); o.by = f ? f[1] - o.y : 999; if (o.y > G.low + 260) { o.up = false; o.rot = 0; o.deep = undefined; o.lost(G); return; }
  if (!f || o.bv <= 0 || o.y < f[1]) return; const v = o.bv; o.y = f[1]; o.by = 0; if (f[0].av !== undefined) f[0].av += .6;
  if (o.slam) { o.slam = false; o.bv = -560; o.bx *= .6; o.hop = 1; G.sound("airSlam", .6); G.shake(7); if (o.fell) o.fell(G, 1.5 * v, 0); for (const q of [-1, 1]) { G.fx.dust(o.x + q * 50, o.y + 10, q, 1.25); G.fx.leaves(o.x + q * 40, o.y - 10, 3, 210, q * 160); } G.fx.air(o.x, o.y - 30, 1.3); o.down?.(G); }
  else if (v > 620 && o.hop < 2) { o.hop++; o.bv = -v * .32; o.bx *= .68; o.vr = (o.vr || 0) * .5; if (o.fell) o.fell(G, v, o.hop); else { G.fx.dust(o.x - 40, o.y + 10, -1, .8); G.fx.dust(o.x + 40, o.y + 10, 1, .8); G.sound("land", .8, "path"); } }
  else { o.up = false; o.deep = undefined; o.rot = o.rot - 2 * PI * round(o.rot / 2 / PI); if (v > 150) { if (o.fell) o.fell(G, v, 3); else G.fx.dust(o.x, o.y + 10, sign(o.bx) || 1, .7); } o.landed(G, f); }
}
/** A flying or rolling body takes others with it. */
/* whoever is beaten flies as a weapon: harder than one who is only pushed */ function chain(o, h, G) { const dead = o.K && o.hp <= 0; if ((o.bump = (o.bump || 0) - h) > 0 || hypot(o.bx, o.bv) < 420) return; const y = o.y - o.rad; for (const q of G.things) if (q !== o && q.air && abs(q.aim[0] - o.x) < o.rad + (q.rad || 34) && abs(q.aim[1] - y) < o.rad + (q.rad || 50)) { o.bump = .3; if (q.air({ k: "side", fx: o.bx * .8, fy: -460, power: dead ? 2 : 1, f: sign(o.bx) || 1, echo: true, fire: o.burn > 0 || o.flame > 0 }, G) === "body") { if (q.K && (o.burn > 0 || o.flame > 0)) ignite(G, q, 2); G.air.struck(G, q.aim[0], q.aim[1], dead ? 2 : 1); o.bx *= dead ? .8 : .6; return; } } }
export const roll = (w, k = 6) => (w.k === "up" ? w.f * k * .7 : sign(w.fx || w.f) * k) * (.8 + random() * .5);

/** How much a creature can still take. k: left, l: what it had a moment ago. */
export function bar(g, x, y, w, k, l, a) { const s = g.shade, L = (x1, wd, c) => x1 > .02 && g.ribbon("white", [x - w / 2, y + 1.5, x - w / 2 + w * x1 / 2, y - 1.5, x - w / 2 + w * x1, y], { width: wd, c, sub: 2, across: 1 }); g.shade = 0; g.ribbon("white", [x - w / 2 - 5, y + 1.5, x, y - 1.5, x + w / 2 + 5, y], { width: 19, c: rgba(.20, .125, .17, a), sub: 2, across: 1 }); if (a > .5) { L(1, 9, rgba(.42, .30, .38)); L(l, 9, rgba(1, .93, .80)); L(k, 9, k > .34 ? rgba(.95, .72, .30) : rgba(.87, .42, .30)); } g.shade = s; }

/** A moon seed: hangs in the air, flies to her when she comes close. */
export class Seed {
  constructor(x, y, id) { this.x = this.hx = x; this.y = this.hy = y; this.id = id; this.t = id * .37; this.got = 0; }
  step(h, G) { this.t += h; if (this.got) return; const p = G.p, dx = p.x - this.x, dy = p.y - 120 - this.y, d = hypot(dx, dy * .72); if (!this.fly && d < 118 && !p.out) this.fly = .01; if (this.fly) { this.fly += h; const k = min(1, this.fly * this.fly * 26 * h * 6 + .05); this.x += dx * k; this.y += dy * k; if (d < 44 || this.fly > .5) { this.got = 1; G.seed(this); } } }
  draw(g, G) { if (this.got || !seen(G, this.x, 60)) return; g.shade = 0; const s = 1 + .04 * sin(this.t * 3); g.put("seed_m", this.x, this.y + (this.fly ? 0 : 5 * sin(this.t * 2.2)), { sx: s * cos(sin(this.t * 1.1) * .5), sy: s, a: .1 * sin(this.t * 1.7) }); if ((this.t * .7 + this.id * .13) % 2.6 < .3) g.put("tiny", this.x + 19, this.y - 21, { sx: .8, sy: .8, a: this.t }); }
}
/** A lamp post. Dark until a wind of hers wakes its flame; then she comes back here after a fall. */
export class Lantern {
  constructor(x, y) { Object.assign(this, { x, y, lit: 0, sw: 0, sv: 0, t: 0, aim: [x + 60, y - 140] }); }
  air(w, G) { this.sv += w.f * 5; return this.hit(G); }
  hit(G) { if (this.lit) return false; this.lit = .001; this.sv = 5; G.lit(this); return true; }
  step(h, G) { this.t += h; if (this.lit) this.lit = min(1, this.lit + h * 2.2); if (abs(G.p.x - this.x - 60) < 50 && abs(G.p.y - this.y) < 60) this.sv += clamp(G.p.vx / 640, -1, 1) * 11 * h; this.sv += (-this.sw * 26 - this.sv * 1.3 + sin(this.t * 1.1) * .16) * h; this.sw += this.sv * h; }
  draw(g, G) { if (!seen(G, this.x)) return; g.shade = 0; const X = this.x + 53, Y = this.y - 168; g.put("lamp", this.x, this.y + 8, { py: 1 }); g.put(this.lit ? "lanternOn" : "lanternOff", X, Y, { py: .02, a: this.sw, c: WHITE }); if (!this.lit && G.help) g.put("spark", X, Y - 26 + 5 * sin(this.t * 4), { sx: .7, sy: .7 }); }
}
/** The moon gate at the end of a stage: opens when a wind reaches it, or when she comes near with all lanterns lit. */
export class Gate {
  constructor(x, y) { Object.assign(this, { x, y, open: 0, t: 0, aim: [x, y - 190] }); }
  air(w, G) { return this.hit(G); }
  hit(G) { if (this.open) return false; this.open = .001; G.sound("gate"); return true; }
  step(h, G) { this.t += h; if (!this.open && abs(G.p.x - this.x) < 560) this.hit(G); if (this.open) this.open = min(1, this.open + h * 1.5); if (this.open > .8 && (abs(G.p.x - this.x) < 34 || G.p.x > this.x && G.p.x < this.x + 620 && !G.locked()) && abs(G.p.y - this.y) < 80) { if (!G.locked()) G.won(this); else if (!(this.said > this.t - 7)) { this.said = this.t; G.say("cage"); } } }
  back(g, G) { if (!seen(G, this.x, 400)) return; g.shade = 0; const o = ease(this.open), y = this.y - 196; if (o) { disc(g, this.x + 4, y + 34, 158 * o, rgba(.98, .86, .60)); disc(g, this.x + 3, y + 34, 122 * o, rgba(1, .93, .74)); g.shade = 0; for (let i = 0; i < 3; i++) g.put("swirl", this.x, y, { a: this.t * (.7 + i * .2) + i * 2.1, sx: o * (1.3 + i * .35), sy: o * (1.3 + i * .35), px: .2, py: .8, c: rgba(1, .93, .80, .9) }); } g.put("gate", this.x, this.y + 10, { py: 1 }); }
  draw(g, G) { if (!this.open || !seen(G, this.x, 400)) return; g.shade = 0; for (let i = 0; i < 6; i++) { const u = (this.t * .4 + i / 6) % 1, a = i * 1.05 + this.t * .5; g.put("tiny", this.x + cos(a) * 170 * (1 - u * .4), this.y - 196 + sin(a) * 170 * (1 - u * .4), { sx: sin(u * PI), sy: sin(u * PI), a: this.t }); } }
  /** The right half of the gate stands in front of her when she walks through. */
}
export class Chest {
  constructor(x, y) { Object.assign(this, { x, y, open: 0, t: 0, aim: [x, y - 50] }); }
  air(w, G) { return this.go(G); }
  go(G) { if (this.open) return false; this.open = .001; G.chest(this); return true; }
  step(h, G) { this.t += h; if (this.open) this.open = min(1, this.open + h * 3); else if (near(G, this.x, this.y - 40, 60, 40)) this.go(G); }
  draw(g, G) { if (!seen(G, this.x)) return; g.shade = 0; const w = this.open ? 1 : 1 + .02 * max(0, sin(this.t * 2.4)); g.put(this.open ? "chestO" : "chest", this.x, this.y + 14, { py: 1, sx: 2 - w, sy: w * (this.open ? 1 + .12 * sin(min(1, this.open) * PI) : 1) }); }
}

/** The snail with the kettle: jump on its lid and the steam throws you up. */
export class Snail {
  constructor(x, y, o = {}) { Object.assign(this, { x, y, hx: x, r: o.r ?? 110, f: o.f || 1, t: luck(x) * 9, puff: 9, wake: 0, wave: 0, lid: 0, lv: 0, aim: [x, y - 90], push: 0 }); }
  air(w, G) { if (this.puff < .5) return false; this.puff = 0; this.wake = 3; G.sound("puff"); this.steam(G, 3); return true; }
  steam(G, n) { for (let i = 0; i < n; i++) G.fx.add({ seq: "dust", x: this.x - 22 * this.f + (Math.random() - .5) * 40, y: this.y - 168 - i * 14, vy: -150 - Math.random() * 120, vx: (Math.random() - .5) * 90, drag: 2, life: .7 + i * .1, s: .8 + Math.random() * .5, py: .5 }); this.lid = 40; this.lv = 260; }
  step(h, G) { this.t += h; this.puff += h; this.wake -= h; if (this.puff > 2 && this.t % 1.9 < h) G.fx.add({ seq: "dust", x: this.x + 78 * this.f, y: this.y - 136, vy: -40, vx: 24 * this.f, life: .8, s: .34, py: .5, f: this.f }); const m = ease(clamp(sin(this.t * 2.2) * .5 + .5)); if (this.puff > 1.2 && this.r) { this.x += this.f * 34 * m * h; if ((this.x - this.hx) * this.f > this.r) this.f *= -1; } this.wave = m; this.lv -= 1500 * h; this.lid = max(0, this.lid + this.lv * h); if (!this.lid && this.lv < 0) { this.lv = this.lv < -120 ? -this.lv * .3 : 0; } this.aim[0] = this.x; this.aim[1] = this.y - 90;
    const p = G.p, kx = this.x - 26 * this.f, top = this.y - 172; if (p.vy > 60 && abs(p.x - kx) < 74 && p.y > top - 6 && p.y - p.vy * h * 1.5 < top + 34) { p.y = top; p.boost(1240); this.puff = 0; this.wake = 2; this.steam(G, 4); G.sound("kettle"); G.shake(5); } }
  draw(g, G) { if (!seen(G, this.x)) return; g.shade = 0; const f = this.f, sq = this.puff < .5 ? 1 - .22 * sin(min(1, this.puff / .16) * PI) * (1 - this.puff * 2) + .08 * sin(this.puff * 24) * (1 - this.puff * 2) : 1, X = this.x, Y = this.y + 10, w = this.wave, B = g.parts.s_body, bw = B.w - 2 * B.m, bh = B.h - 2 * B.m;
    // the kettle rides on its back
    const kx = X - 26 * f, ky = Y - 24, rk = (.03 * sin(this.t * 2.2 - .6)) * f, K = (n, dx, dy, o) => { const c = cos(rk), s = sin(rk); g.put(n, kx + (dx * c - dy * s * sq), ky + dx * s + dy * c * sq, { a: rk, sx: f, sy: sq, ...o }); };
    const eyes = this.wake > 0 ? 1 : 0, hx = X + (bw * .5 - 32 + 6 * w) * f, hy = Y - bh + 14 + 3 * w; g.put(eyes ? "s_eyeA" : "s_eyeS", hx - 8 * f, hy, { py: .96, a: (.16 - .05 * sin(this.t * 1.9)) * -f, sx: f * .95, sy: .95, c: rgba(.86, .82, .90) });
    g.grid("s_body", 10, 3, (u, v, o) => { const q = 1 - v, st = (u - .35) * 12 * w, hump = sin(u * PI * 3 - this.t * 4.4) * 1.8 * (1 - q); o[0] = X + f * ((u - .5) * bw + st); o[1] = Y - q * bh + hump * q - 3 * w * q * clamp((u - .7) / .3); });
    K("s_handle", 0, -84, { py: .93, a: rk + .05 * sin(this.t * 3) + (this.puff < .6 ? .2 * sin(this.puff * 30) * (1 - this.puff / .6) : 0) }); K("s_kettle", 6, 0, { py: 1 }); K("s_lid", -13, -94 - this.lid, { py: .86, a: rk + this.lid * .006 });
    g.put(eyes ? "s_eyeA" : "s_eyeS", hx + 8 * f, hy + 3, { py: .96, a: (.24 + .05 * sin(this.t * 2.3)) * f, sx: f, sy: 1 }); }
}
/** A moth with a lantern: hold on to the lantern and it carries you. */
export class Moth {
  constructor(x, y, o = {}) { Object.assign(this, { x, y, ax: x, ay: y, bx: o.x ?? x, by: o.y ?? y, sp: o.sp || 190, t: luck(x) * 7, u: 0, dir: 0, ride: false, wait: .4, f: 1, sw: 0, sv: 0, vx: 0, vy: 0, ferry: o.x !== undefined, load: 0, lv: 0, fr: 0, sail: 0 }); this.aim = [x, y]; }
  air(w, G) { this.fr = 1.2; this.sv += w.f * 5; G.sound("moth"); if (this.ferry && !this.ride) { this.dir = -1; this.wait = 0; } return true; }
  step(h, G) { this.t += h; this.fr -= h; this.sail -= h; if (this.sail > 0 && random() < h * 30) G.fx.add({ n: "wisp1", x: this.x - 90 * this.f, y: this.y + (random() - .5) * 90, vx: -300 * this.f, f: this.f, s: .7, life: .3, end: 1 }); const p = G.p, len = hypot(this.bx - this.ax, this.by - this.ay) || 1; const ox = this.x, oy = this.y;
    if (this.ferry) { if (this.ride) this.dir = 1; else if (this.u > 0) { this.wait -= h; if (this.wait < 0) this.dir = -1; } this.go = lerp(this.go || 0, this.dir, 1 - Math.exp(-h * 3.2)); this.u = clamp(this.u + this.go * this.sp * (1 + 1.8 * clamp(this.sail * 3)) * h / len); if ((this.u >= 1 && this.dir > 0) || (this.u <= 0 && this.dir < 0)) this.dir = 0; if (this.ride) this.wait = 1.1; const e = this.u; this.x = lerp(this.ax, this.bx, e); this.y = lerp(this.ay, this.by, e) + 9 * sin(this.t * 1.9) + this.load; if (abs(this.go) > .2) this.f = sign((this.bx - this.ax) * this.go) || 1; }
    else { this.x = this.ax + 90 * sin(this.t * .6); this.y = this.ay + 26 * sin(this.t * 1.3); this.f = cos(this.t * .6) > 0 ? 1 : -1; }
    this.vx = (this.x - ox) / h; this.vy = (this.y - oy) / h; this.lv += ((this.ride ? 26 : 0) - this.load) * 60 * h - this.lv * 6 * h; this.load += this.lv * h; this.sv += (-this.sw * 30 - this.sv * 1.6 - clamp(this.vx - (this.pv || 0), -60, 60) * .022 / max(h, .004) * .01) * h; this.pv = this.vx; this.sw += this.sv * h; this.aim[0] = this.x; this.aim[1] = this.y + 40;
    if (!this.ride && !p.held && p.canHold && !p.ground) { const hx = p.x + 18 * p.face, hy = p.y - 236; if (abs(hx - this.x) < 62 && abs(hy - (this.y + 66)) < 66) { p.hold(this); this.ride = true; G.sound("grab"); } } }
  grip() { return [this.x - sin(this.sw) * 60, this.y + 74]; }
  draw(g, G) { if (!seen(G, this.x)) return; g.shade = 0; const { x, y, f, t } = this, fast = this.ride ? 21 : 13, w = sin(t * fast), b = 3 * sin(t * fast - 1), a = clamp(this.vx * .0006, -.16, .16), W = (n, px, py, dx, dy, c, k) => { const q = .62 + .38 * (w * k * .5 + .5); g.put(n, x + dx * f, y + dy + b, { px, py, sx: f, sy: q * (1 + .1 * w), a: f * (-.12 + .62 * w * k), c }); };
    const L = this.grip(); { const q = [x + 6 * f, y + 30 + b, L[0] + 0, L[1] - 26]; g.ribbon("white", q, { width: 5.5, c: INK, sub: 1, across: 1 }); g.ribbon("white", q, { width: 2.2, c: rgba(.8, .6, .42), sub: 1, across: 1 }); } g.put("m_lantern", L[0], L[1] - 34, { py: 0, a: this.sw });
    W("m_wingA", .94, .92, 4, -14, rgba(.84, .78, .88), .9); W("m_wingB", .94, .2, 0, -2, rgba(.84, .78, .88), .8);
    g.put(this.fr > 0 ? "m_scared" : "m_body", x, y + b, { sx: f, a: a * f * f }); g.put("m_antenna", x + 36 * f, y - 26 + b, { px: .1, py: .95, sx: f, a: f * (.1 + .06 * sin(t * 5)) }); W("m_wingA", .94, .92, -6, -10, WHITE, 1); W("m_wingB", .94, .2, -8, 4, WHITE, .85); }
}
/** The moss boar and its piglets: it snorts, then runs at her. Her winds carry it through the air until it has had enough; then it falls asleep. */
export class Boar {
  constructor(x, y, o = {}) { const k = o.k || 1; Object.assign(this, { x, y, hx: x, hy: y, k, r: o.r || 420, f: -1, mode: "walk", s: 0, t: luck(x) * 5, v: 0, ph: 0, aim: [x, y - 90 * k], dz: 0, body: true, rad: 88 * k, all: k < 1 ? 3 : 6, seen: 0, rot: 0, by: 0, rock: 0, rv: 0 }); this.wild = this.all; this.L = x - this.r; this.R = x + this.r; this.a0 = this.L - 130; this.a1 = this.R + 130; }
  air(w, G) {
    if (this.mode === "sleep") { this.rv += (w.fx ? sign(w.fx) : w.f) * 2.4; return true; } if (this.up && this.wild <= 0) return true; const k = this.k < 1 ? 1.06 : .88; this.wild -= (w.power + (w.sky && this.up ? 1 : 0)) * G.force; this.seen = 2.2; this.trip = w.trip; if (this.mode !== "air") { this.mode = "air"; this.s = 0; G.sound("squeal", this.k < 1 ? .8 : 1, this.k < 1 ? 1.35 : 1); }
    if (w.sky) { toss(this, this.bx * .3, w.fy); this.slam = true; this.vr = this.f * 3; } else { toss(this, w.fx * k, w.fy * k); this.vr = roll(w, this.k < 1 ? 9 : 5); } if (this.wild <= 0) G.fx.stars(this.aim[0], this.aim[1], 5); return "body"; }
  down(G) { this.wild--; this.seen = 2.2; }
  landed(G, f) { this.bx = this.v = 0; const o = f[0]; this.a0 = min(this.x, o.x0 + 70 * this.k); this.a1 = max(this.x, o.x1 - 70 * this.k); this.L = max(this.a0 + 60, this.x - this.r); this.R = min(this.a1 - 60, this.x + this.r); this.hx = (this.L + this.R) / 2; if (this.wild <= 0) this.sleep(G); else { this.mode = "down"; this.s = this.trip ? -.7 : 0; } }
  sleep(G) { this.mode = "sleep"; this.s = 0; this.up = false; G.sound("calm"); G.fx.stars(this.x, this.y - 120 * this.k, 7); G.calmed?.(this); }
  lost(G) { this.x = clamp((this.L + this.R) / 2, G.x0 + 100, G.x1 - 100); this.x = this.home ?? this.x; this.y = this.hy; this.bx = this.v = 0; G.fx.air(this.x, this.y - 70, 1.4); this.sleep(G); }
  step(h, G) {
    this.home ??= this.x; this.t += h; this.s += h; this.seen -= h; this.lag = lerp(this.lag ?? this.all, max(0, this.wild), 1 - exp(-h * 5)); this.rv += (-this.rock * 60 - this.rv * 4) * h; this.rock += this.rv * h; const p = G.p, k = this.k, dx = p.x - this.x, same = abs(p.y - this.y) < 150, { L, R } = this; let aim = 0; this.aim[0] = this.x; this.aim[1] = this.y - 90 * k;
    if (this.up) { this.ph += h * 2.6; fly(this, h, G); return; } this.rot *= exp(-h * 14);
    if (this.mode === "walk") { aim = 70 * this.f; if (this.x < L) this.f = 1; if (this.x > R) this.f = -1; if (same && abs(dx) < 620 && p.x > L - 160 && p.x < R + 160 && this.s > .8 && !p.out) { this.mode = "warn"; this.s = 0; this.f = sign(dx) || 1; G.sound("snort", k < 1 ? .7 : 1, k < 1 ? 1.4 : 1); } }
    else if (this.mode === "warn") { if (this.s > .7) { this.mode = "run"; this.s = 0; } else if (random() < h * 9) G.fx.dust(this.x - 70 * k * this.f, this.y + 8, -this.f, .6 * k); }
    else if (this.mode === "run") { aim = (k < 1 ? 540 : 500) * this.f; if (this.s > .1 && random() < h * 8) G.fx.dust(this.x - 90 * k * this.f, this.y + 8, -this.f, .8 * k); if (this.x < L - 90 || this.x > R + 90 || this.s > 2.2) { this.mode = "tired"; this.s = 0; G.sound("skid"); } }
    else if (this.mode === "tired" && this.s > 1.4) { this.mode = "walk"; this.s = 0; this.f = this.x > this.hx ? -1 : 1; } else if (this.mode === "down" && this.s > .55) { this.mode = "walk"; this.s = .3; this.f = sign(dx) || 1; }
    this.v = lerp(this.v, aim, 1 - exp(-h * (this.mode === "run" ? 5 : 7))); this.x = clamp(this.x + this.v * h, this.a0, this.a1); this.ph += abs(this.v) * h / (abs(this.v) > 200 ? 150 : 92) / (k < 1 ? .72 : 1);
    if (this.mode === "sleep") { this.back = { x0: this.x - 104 * k, x1: this.x + 104 * k, y: this.y - 150 * k, way: true, vx: 0, vy: 0, solid2: true }; if ((this.dz += h) > 1.5) { this.dz = 0; G.fx.add({ n: "leaf" + (1 + random() * 6 | 0), x: this.x + 90 * k * this.f, y: this.y - 150 * k, vy: -46, vx: 12, sway: 1, s: .6, life: 1.5, vr: 1, end: 1 }); } }
    else if (this.mode !== "down" && near(G, this.x + 18 * k * this.f, this.y - 70 * k, 40 + 76 * k, k < 1 ? 14 : 44) && p.vy < 700 && !p.dive) { const q = sign(dx) || -this.f, r = p.meet(G, q, false, k < 1 ? 8 : 18); if (r === "guard") { this.mode = "tired"; this.s = 0; this.v = -q * 420; } else if (r === "parry") this.air({ k: "arc", fx: -q * 460, fy: -680, power: 2, f: -q }, G); } }
  draw(g, G) { if (!seen(G, this.x)) return; g.shade = 0; const { f, t, mode, k } = this, fl = mode === "air", dz = mode === "down", sl = mode === "sleep" ? ease(this.s / .5) : 0, run = fl ? .8 : clamp((abs(this.v) - 100) / 250), wk = fl ? 1 : clamp(abs(this.v) / 50), c = 2 * PI * this.ph, X = this.x, sh = mode === "warn" ? 3 * sin(t * 40) : 0, br = sin(t * (sl ? 1.6 : 3)) * (sl ? 5 : 2.4), up = -abs(sin(c)) * (4 + 14 * run) * wk * (fl ? .3 : 1) + 40 * sl + (dz ? 26 : 0), Y = this.y - 8, a = f * (run * .07 * sin(c * 1) + (mode === "warn" ? .07 : 0)) + this.rock * .5;
    g.turn(X, this.y - (fl ? 92 : 0), X, this.y - (fl ? 92 * k : 0), fl ? this.rot : this.rot * .6, k);
    const leg = (n, dx, p, col) => { const s = sin(c + p), l = max(0, cos(c + p)); g.put(n, X + (dx + s * 12 * wk) * f, Y - 62 + up * .5 + 34 * sl, { py: .08, a: -f * s * (.38 + .34 * run) * wk - (dz ? f * .5 * sign(dx) : 0), sx: f, sy: 1 - .16 * l * wk, c: col }); }, D = rgba(.72, .66, .78);
    leg("b_legB", -62, 2.6, D); leg("b_legF", 66, .6, D); g.put("b_tail", X - 122 * f, Y - 120 + up, { px: .9, py: .3, sx: f, a: f * (.2 * sin(t * 6) + run * .3) });
    { const P = g.parts.b_body, w = P.w - 2 * P.m, h = P.h - 2 * P.m; g.grid("b_body", 5, 5, (u, v, o) => { const q = 1 - v, x = (u - .5) * w * (1 + br * .004), y = -q * (h + br) + 12; o[0] = X + sh + f * (x * cos(a) - y * sin(a) * f); o[1] = Y - 14 + up + y + x * sin(a); }); }
    leg("b_legB", -84, 0, WHITE); leg("b_legF", 44, 3.3, WHITE); g.put(sl || (fl && this.wild <= 0) ? "b_sleep" : mode === "warn" || mode === "run" || fl ? "b_angry" : "b_calm", X + sh + 92 * f, Y - 112 + up * 1.1 + 22 * sl + 3 * sin(t * 2.1), { px: .32, py: .52, sx: f, a: a + f * (mode === "warn" ? .16 : run * .12 + .03 * sin(t * 2) + .16 * sl) + (dz ? .12 * sin(t * 11) : 0) }); g.turn();
    const top = this.y - 232 * k - 12; if (dz) for (let i = 0; i < 3; i++) { const q = t * 6 + i * 2.1; g.put("tiny", X + 70 * k * f + cos(q) * 62 * k, top + 40 * k + sin(q) * 15 * k, { a: q, sx: 1.1, sy: 1.1 }); }
    if (this.seen > 0 && !sl) bar(g, X, top - 18, k < 1 ? 80 : 140, max(0, this.wild) / this.all, this.lag / this.all, min(1, this.seen * 3)); }
}
/** Things that lie about: barrels, stones, books. The wind lifts and rolls them, and they knock over whatever is in their way. */
export class Loose {
  constructor(x, y, o = {}) { Object.assign(this, { x, y, hx: x, hy: y, n: o.n || "barrel", k: o.k || 1, rot: 0, bx: 0, bv: 0, by: 0, body: true, rad: 44, aim: [x, y - 44], away: 0, wood: /barrel|books|wheel/.test(o.n || "barrel") }); }
  air(w, G) { if (this.away) return false; if (w.fire && this.wood) light(G, this); if (w.sky) { toss(this, this.bx * .3, w.fy); this.slam = true; } else { toss(this, w.fx, w.fy); this.vr = roll(w, 8); } return "body"; }
  landed(G) { this.vr = 0; } lost() { this.away = 2.6; this.bx = 0; }
  step(h, G) { if (this.away) { if ((this.away -= h) <= 0) { this.away = 0; this.x = this.hx; this.y = this.hy; this.rot = 0; G.fx.air(this.x, this.y - 40, 1); } return; } this.aim[0] = this.x; this.aim[1] = this.y - this.rad; if (burns(G, this, h, 1.5)) { blast(G, this.x, this.y - 40, this.n === "barrel" ? 2 : 1); G.fx.bits(G, this.x, this.y - 40, 7, 620, "plank"); G.sound("break", .9); this.flame = 0; this.up = false; this.lost(); this.away = 7; return; }
    if (this.up) return fly(this, h, G); if (abs(this.bx) > 12) { this.x = clamp(this.x + this.bx * h, G.x0 + 60, G.x1 - 60); this.rot += this.bx * h / this.rad; this.bx *= 1 - (this.n === "barrel" ? 1.1 : 3) * h; chain(this, h, G); const f = surface(G, this.x, this.y); if (!f || f[1] > this.y + 12) toss(this, this.bx, 1); else this.y = f[1]; } else { this.bx = 0; const q = PI / 2 * round(this.rot / PI * 2); this.rot = lerp(this.rot, q, 1 - exp(-h * 9)); } }
  draw(g, G) { if (this.away || !seen(G, this.x, 100)) return; g.shade = 0; const P = g.parts[this.n], w = (P.w - 2 * P.m) * this.k, H = (P.h - 2 * P.m) * this.k; this.rad = (w + H) / 4; g.put(this.n, this.x, this.y + 7 - (abs(cos(this.rot)) * H + abs(sin(this.rot)) * w) / 2, { a: this.rot, sx: this.k, sy: this.k }); }
}
/** Thorns: on the path or hanging. */
export class Thorns {
  constructor(x, y, kind = "W") { const w = { W: 258, S: 120, H: 220 }[kind]; Object.assign(this, { x, y, kind, w, t: luck(x) * 9, sh: 0, aim: [x, y] }); }
  air() { this.sh = 1; return true; }
  step(h, G) { this.t += h; this.sh = max(0, this.sh - h * 3); const p = G.p, H = this.kind === "H"; if (abs(p.x - this.x) < this.w / 2 + 2 && (H ? p.y - 235 < this.y + 58 && p.y > this.y : p.y > this.y - 34 && p.y < this.y + 40 && p.vy > -200)) { this.sh = 1; p.hurt(G, sign(p.x - this.x) || -p.face, !H, 15); } }
  draw(g, G) { if (!seen(G, this.x)) return; g.shade = 0; const P = g.parts["thorn" + this.kind], w = P.w - 2 * P.m, h = P.h - 2 * P.m, H = this.kind === "H"; g.grid("thorn" + this.kind, 8, 3, (u, v, o) => { const q = H ? v : 1 - v; o[0] = this.x + (u - .5) * w + q * 3 * sin(this.t * 1.6 + u * 7) + this.sh * q * 9 * sin(this.t * 42); o[1] = (H ? this.y + v * h - 8 : this.y + 17 - q * h) + q * 2 * sin(this.t * 2 + u * 9); }); }
}
/** A cap that throws her up. */
export class Cap {
  constructor(x, y, o = {}) { Object.assign(this, { x, y, v: o.v || 1080, s: 0, sv: 0, h: o.h || 1 }); }
  step(h, G) { this.sv += (-this.s * 420 - this.sv * 9) * h; this.s += this.sv * h; const p = G.p, top = this.y - 142 * this.h; if (p.vy > 40 && abs(p.x - this.x) < 118 && p.y > top - 4 && p.y - p.vy * h * 1.5 < top + 30) { p.y = top; p.boost(this.v); this.sv = -9; G.sound("cap"); G.fx.leaves(this.x, top, 3); } }
  draw(g, G) { if (!seen(G, this.x)) return; g.shade = 0; const s = this.s, P = g.parts.p_shroom, w = P.w - 2 * P.m, h = (P.h - 2 * P.m) * this.h; g.grid("p_shroom", 6, 6, (u, v, o) => { const q = 1 - v, m = sin(clamp(u) * PI); o[0] = this.x + (u - .5) * w * (1 - s * .5 * q); o[1] = this.y + 12 - q * h * (1 + s * .55) - s * 26 * q * q * m; }); }
}
/** A ledge that breaks under her feet and grows back. */
export class Ledge {
  constructor(x, y) { Object.assign(this, { x, y, w: 220, way: true, vx: 0, vy: 0, on: false, s: 0, t: 0, gone: 0, x0: x - 116, x1: x + 116 }); }
  step(h, G) { this.t += h; if (this.gone) { this.gone += h; if (this.gone > 3 && abs(G.p.x - this.x) > 90) { this.gone = 0; this.s = 0; this.back = .4; } } else { if (this.on && !this.s) { this.s = .001; G.sound("crack"); } if (this.s) { this.s += h; if (this.s > .62) { this.gone = .001; G.sound("break"); [-72, 4, 76].forEach((d, i) => G.fx.add({ n: "cr" + (i + 1), x: this.x + d, y: this.y + 28, vy: 40 + i * 30, vx: d * .5, g: 1500, vr: (i - 1) * 2.4 + .6, life: 1.1 })); G.fx.dust(this.x, this.y + 40, 0, 1.1); } } } this.dead = !!this.gone; this.on = false; this.back = max(0, (this.back || 0) - h); }
  draw(g, G) { if (this.gone || !seen(G, this.x)) return; g.shade = 0; const k = this.s ? 1 : 0, u = 1 - ease(this.back / .4 || 0); g.put("crumble", this.x + k * 2.6 * sin(this.t * 70), this.y + k * this.s * 7, { py: 0, sx: u, sy: u, a: k * .012 * sin(this.t * 55) }); }
}
/** A swing on a rope that goes to and fro, or up and down. */
export class Lift {
  constructor(x, y, o = {}) { Object.assign(this, { hx: x, hy: y, x, y, mx: o.x || 0, my: o.y || 0, s: o.s || 5, p: o.p || 0, t: 0, way: true, vx: 0, vy: 0, on: false, a: 0, av: 0, load: 0 }); this.place(); }
  place() { this.x0 = this.x - 112; this.x1 = this.x + 112; }
  step(h) { this.t += h; const x = this.x, y = this.y, q = sin(this.t * 2 * PI / this.s + this.p * 2 * PI); this.load = lerp(this.load, this.on ? 6 : 0, 1 - Math.exp(-h * 9)); this.x = this.hx + this.mx * q; this.y = this.hy + this.my * q + this.load; this.vx = (this.x - x) / h; this.vy = (this.y - y) / h; this.av += (-this.a * 14 - this.av * 1.4 - clamp((this.vx - (this.pv || 0)) / h, -900, 900) * .0009) * h; this.pv = this.vx; this.a += this.av * h; this.on = false; this.place(); }
  draw(g, G) { if (!seen(G, this.x)) return; g.shade = 0; const T = min(G.v.t - 80, this.y - 420), P = g.parts.lift, a = this.a * .5, h = P.h - 2 * P.m, top = [this.x + sin(a) * h, this.y - h * .82 * cos(a)]; const q = [this.hx + (this.x - this.hx) * .9, T, top[0], top[1]]; g.ribbon("white", q, { width: 10, c: INK, sub: 1, across: 1 }); g.ribbon("white", q, { width: 5.4, c: rgba(.80, .60, .44), sub: 1, across: 1 }); g.put("lift", this.x, this.y - 3, { py: .815, a }); }
}
/** A flower that breathes: whoever glides over it is carried up. */
export class Flower {
  constructor(x, y, o = {}) { Object.assign(this, { x, y, h: o.h || 620, t: luck(x) * 8, in: 0 }); }
  step(h, G) { this.t += h; const p = G.p; this.in = lerp(this.in, abs(p.x - this.x) < 105 && p.y < this.y - 20 && p.y > this.y - this.h && p.gliding ? 1 : 0, 1 - Math.exp(-h * 8)); if (this.in > .3) p.lift = 1; if (seen(G, this.x) && Math.random() < h * 7) G.fx.add({ n: Math.random() < .55 ? "flake" + (1 + Math.random() * 2 | 0) : "leaf" + (1 + Math.random() * 6 | 0), x: this.x + (Math.random() - .5) * 90, y: this.y - 90, vy: -330 - Math.random() * 120, sway: 1, r: Math.random() * 6, vr: 3, s: .6 + Math.random() * .4, life: this.h / 430, end: 1 }); }
  draw(g, G) { if (!seen(G, this.x)) return; g.shade = 0; const s = sin(this.t * 2.2); for (let i = 0; i < 3; i++) { const u = (this.t * .55 + i / 3) % 1, a = sin(u * PI) * .42; g.put("swirl", this.x + 46 * sin(i * 2.1 + u * 4), this.y - 100 - u * (this.h - 140), { sx: (i % 2 ? 1 : -1) * 1.0, sy: 1.0, a: -.5 * u, c: rgba(.94, .90, .97, a) }); } g.grid("flower", 4, 6, (u, v, o) => { const P = g.parts.flower, q = 1 - v; o[0] = this.x + (u - .5) * P.w * (1 + .05 * s * q) + q * q * 7 * sin(this.t * 1.1); o[1] = this.y + 10 - q * P.h * (1 + .035 * s * q); }); }
}
