// After the hill: the people behind the wall, the one who makes the masks, and Doctor Mull.
import { rgba, WHITE } from "./gl.js?v=20270103021756"; import { lerp, clamp, ease } from "./world.js?v=20270103021756"; import { bar, seen } from "./things.js?v=20270103021756"; import { Fighter, Knife } from "./fight.js?v=20270103021756";
const { sin, cos, abs, min, max, PI, sign, random, atan2 } = Math, R = (a, b) => a + random() * (b - a);

/** Those who stand behind the hero. x: the front one, the side the others come from. Fighters aim at them as they do at the hero. */
export class Flock {
  constructor(x, y) { Object.assign(this, { x, y, hp: 170, max: 170, lag: 1, t: 0, hit: 0, glad: 0, asked: false }); }
  fresh() { this.hp = this.max; this.lag = 1; this.hit = this.glad = 0; this.asked = false; }
  heal(k) { this.hp = min(this.max, this.hp + this.max * k); }
  meet(G, f, heavy, n = 12) { if (this.hp <= 0) return "miss"; this.hp = max(0, this.hp - n); this.hit = .35; G.shake(3); G.sound("grab", .8, .8); G.sound("airHit", .5, .7); G.fx.dust(this.x, this.y + 10, f, .7); if (this.hp < this.max * .45 && !this.asked) { this.asked = true; G.say("holdwall"); } return "hit"; }
  step(h) { this.t += h; this.hit = max(0, this.hit - h); this.lag = lerp(this.lag, this.hp / this.max, min(1, h * 3)); }
  draw(g, G, on) { if (!seen(G, this.x - 130, 400)) return; g.shade = 0; const glad = this.glad;
    for (const [n, d, s, q] of [["w_dad", -118, 1, 0], ["w_gran", -222, 1, 1.7], ["w_boy", -34, 1, 3.1]]) { const j = glad ? abs(sin(this.t * 5.4 + q)) * 16 : 0, a = this.hit ? .05 * sin(this.t * 60 + q) : .008 * sin(this.t * 31 + q); g.put(n + (glad ? "2" : ""), this.x + d, this.y + 10 - j, { py: 1, a, sy: s * (1 + .014 * sin(this.t * 2.6 + q)) }); }
    if (on) bar(g, this.x - 125, this.y - 262, 190, this.hp / this.max, this.lag, 1); }
}

/** Something thrown: a plate, a needle. It can be sent back like a knife. o: pic, vx, vy, n (how much it hurts), spin, back (it returns once), wait (it comes from above, after this long) */
export class Dart extends Knife {
  constructor(x, y, f, o) { super(x, y, f); this.vx = f * (o.vx ?? 860); this.vy = o.vy || 0; Object.assign(this, { pic: o.pic, n: o.n, spin: o.spin || 0, back: o.back, wait: o.wait || 0, s: o.s || 1, own: o.own, late: o.wait || 0, fall: !!o.wait, ground: o.ground }); }
  step(h, G) {
    if (this.wait > 0) { this.wait -= h; this.t = 0; if (this.wait <= 0) G.sound("knife", .5, 1.5); return; }
    if (this.back && !this.mine && !this.drop && !this.stuck) { const w = G.wall || [G.x0, G.x1]; if (this.back === 1 && (this.t > .95 || this.x < w[0] + 20 || this.x > w[1] - 20)) { this.back = 2; this.t = .3; this.f *= -1; this.vx *= -1; G.sound("knife", .6, .8); } else if (this.back === 2 && this.own && (this.own.x - this.x) * this.f < 40) { this.over = true; return; } }
    super.step(h, G);
  }
  draw(g, G) {
    if (this.fall && !this.stuck && seen(G, this.x)) { const k = ease(1 - this.wait / this.late), y = this.ground + 10, w = 46 * k; g.ribbon("white", [this.x - w, y, this.x, y + 1, this.x + w, y], { width: 13 * k, c: rgba(.20, .11, .16, .55), sub: 2, across: 1 }); }
    if (this.wait > 0) return; if (this.stuck || this.drop) return super.draw(g, G); if (!seen(G, this.x)) return; g.shade = 0; const a = this.spin ? .16 * sin(this.t * this.spin) : this.f * atan2(this.vy, abs(this.vx)); if (!this.fall) g.put("streak", this.x - this.f * 90, this.y, { sx: this.f * .5, sy: .35, c: rgba(1, 1, 1, .55) }); g.put(this.pic, this.x, this.y, { a, sx: this.f * this.s, sy: this.s }); }
}

/** What the big ones after the hill have in common: they stay when they are beaten, and whoever they called falls with them. */
export class Chief extends Fighter {
  constructor(x, y, o, kind) { super(x, y, { ...o, kind, name: kind }); this.hk = 0; }
  step(h, G) { if (this.out) { this.t += h; this.s += h; this.up = false; return; } super.step(h, G); if (this.mode === "strike" && this.B.cast && !this.fx) { this.fx = 1; this.cast(G, this.last); } }
  /** Where a thing leaves the hand. */
  hand() { return [this.x + this.f * 118, this.y - this.K.tall * .66]; }
  die(G) { this.go("dead"); this.up = false; this.hp = 0; this.v = this.rot = 0; if (this.z) { this.z = 0; } G.air.free(1, this); for (const o of G.things) if (o !== this && o.K && o.ring && !o.out) { o.y -= o.z || 0; o.z = 0; o.die(G); } G.air.shocks.length = 0; for (const o of G.things) if (o instanceof Dart) o.over = true; G.loot(this.x, this.y - 80, this.K); G.calmed(this); G.later(1.7, () => G.tale(this.kind2)); }
}

/** The mask maker. Plates fly, plates come back, and soldiers climb out of the kiln. */
export class Maker extends Chief {
  constructor(x, y, o = {}) { super(x, y, o, "maker"); this.calls = 0; }
  pose(n) { return { knee: "kneel", dead: "kneel", fall: "hit", run: "walk", strike: "throw" }[n] || n; }
  varek(d) { return this.last === "slash" && random() < .6 ? "iron" : "slash"; }
  far(d, h) { if (d < 290 || random() > h * 2.4) return null; return this.last === "plate" && random() < .75 ? "disc" : "plate"; }
  step(h, G) { super.step(h, G); if (this.out || !this.full) return; const k = this.hp / this.full; if (k < .4) this.fast = .8; if (this.calls < (k < .36 ? 2 : k < .7 ? 1 : 0) && (this.mode === "walk" || this.mode === "rest")) { this.calls++; this.blow(G, "fire"); } }
  cast(G, b) { const [x, y] = this.hand(), f = this.f;
    if (b === "plate") { const n = this.calls ? 3 : 2; for (let i = 0; i < n; i++) G.later(i * .2, () => { if (this.out) return; G.things.push(new Dart(x, y + 34 * i, f, { pic: "k_plate", vx: 900, n: 9, spin: 26, own: this })); G.sound("knife", .8, 1.1 + .1 * i); }); }
    else if (b === "disc") { G.things.push(new Dart(x, this.y - 58, f, { pic: "k_plate", vx: 1080, n: 12, spin: 34, back: 1, s: 1.45, own: this })); G.sound("knife", 1, .6); }
    else if (b === "fire") { G.named("called"); G.sound("rubble", 1, .7); G.shake(8); const w = G.wall || [G.x0, G.x1]; for (const q of this.calls > 1 ? [-1, 1] : [sign(this.x - G.p.x) || 1]) { const o = new Fighter(clamp(G.p.x + q * 430, w[0] + 70, w[1] - 70), this.y, { kind: "clay" }); Object.assign(o, { ring: this.ring, home: this.x, z: 820, vz: -200, cool: 1.1 }); o.go("enter"); G.things.push(o); } }
  }
  die(G) { G.sound("break", 1, .9); G.sound("crack", 1, .7); G.fx.bits(G, this.x + this.f * 20, this.y - 250, 9, 520, "k_shard", this.f * 160); super.die(G); }
}

/** Doctor Mull: needles in fans, needles out of the air, and what is in the glass he keeps for himself. */
export class Mull extends Chief {
  constructor(x, y, o = {}) { super(x, y, o, "mull"); this.doses = 0; }
  pose(n) { return { knee: "kneel", dead: "kneel", fall: "hit", run: "walk", strike: "throw" }[n] || n; }
  varek(d) { return this.last === "slash" ? (random() < .65 ? "sting" : "slash") : random() < .6 ? "slash" : "sting"; }
  far(d, h) { if (d < 280 || random() > h * 2.4) return null; const l = this.last, r = random(); return r < .38 && l !== "fan" ? "fan" : r < .7 && l !== "rain" ? "rain" : l !== "stab" ? "stab" : "fan"; }
  step(h, G) { super.step(h, G); if (this.out || !this.full) return; const k = this.hp / this.full; if (this.doses < (k < .3 ? 2 : k < .62 ? 1 : 0) && (this.mode === "walk" || this.mode === "rest")) { this.doses++; this.blow(G, "dose"); } }
  /** What he takes from others makes him whole again. */
  touch(G) { const p = G.p, a = p.hp; super.touch(G); if (p.hp < a && this.last === "stab") { this.hp = min(this.full, this.hp + this.full * .04); G.fx.stars(p.x, p.y - 150, 8, 260); } }
  cast(G, b) { const [x, y] = this.hand(), f = this.f, p = G.p;
    if (b === "fan") { const n = this.doses ? 5 : 3; for (let i = 0; i < n; i++) G.things.push(new Dart(x, y, f, { pic: "k_needle", vx: 940, vy: lerp(-210, 250, i / (n - 1)), n: 8 })); G.sound("knife", 1, 1.35); }
    else if (b === "rain") { const n = this.doses ? 7 : 5, w = G.wall || [G.x0, G.x1], at = p.x + clamp(p.vx * .45, -190, 190); for (let i = 0; i < n; i++) { const q = i ? (i % 2 ? 1 : -1) * 150 * Math.ceil(i / 2) : 0, X = at + q; if (X > w[0] - 10 && X < w[1] + 10) G.things.push(new Dart(X, this.y - 860, 1, { pic: "k_needle", vx: 0, vy: 1750, n: 10, wait: .78 + .09 * i, ground: this.y })); } G.sound("knife", .9, .8); }
    else if (b === "dose") { this.fast = this.doses > 1 ? .72 : .84; this.poise = this.K.poise; this.pop = .22; G.named("dose"); G.sound("break", .8, 1.7); G.sound("suck", .9, .8); G.fx.bits(G, this.x, this.y - 230, 6, 420, "k_shard", 0); G.fx.stars(this.x, this.y - 230, 10, 300); G.shake(6); }
  }
}
