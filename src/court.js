// The eight who sit in the white hall, and the one they serve: Wick the snuffer, the Bell Woman, and a shadow that stands in the distance and is gone when somebody comes.
import { rgba } from "./gl.js?v=20270103021756"; import { clamp, ease, lerp } from "./world.js?v=20270103021756"; import { seen } from "./things.js?v=20270103021756"; import { Chief, Dart } from "./late.js?v=20270103021756"; import { Fighter } from "./fight.js?v=20270103021756"; import { drop } from "./action.js?v=20270103021756";
const { sin, cos, abs, min, max, PI, random } = Math;
/** Neither of the two has a shield: they stand, look and wait. */
const pose = n => ({ knee: "kneel", dead: "kneel", fall: "hit", run: "walk", strike: "throw", guard: "stand" })[n] || n;

/** The light goes out: only a small round piece of the world is left around the hero. The one who did it is known by the two eyes and the little lamps at the belt. */
class Dark {
  constructor(T, who) { Object.assign(this, { x: who.x, y: who.y, t: 0, T, who, deep: false }); }
  step(h, G) { this.t += h; this.x = G.p.x; if ((this.who.out || G.p.out) && this.T - this.t > .5) this.T = this.t + .5; if (this.t > this.T) this.over = true; }
  draw(g, G) {
    const k = ease(clamp(this.t / .45)) * ease(clamp((this.T - this.t) / .5)), r = lerp(1500, 350, k), P = g.parts.white, u = P.u + P.du / 2, v = P.v + P.dv / 2, N = 96, c = rgba(.12, .07, .11, .94 * k), X = G.p.x, Y = G.p.y - 140; g.shade = 0; g.room(P.t, 2 * N, N * 6); g.lod = 0; const at = [];
    for (let i = 0; i < N; i++) { const a = i / N * 2 * PI, q = r * (1 + .016 * sin(a * 4 + this.t * 2) + .008 * sin(a * 7 - this.t * 3)); at.push(g.vert(X + cos(a) * q, Y + sin(a) * q, u, v, c), g.vert(X + cos(a) * 3400, Y + sin(a) * 3400, u, v, c)); }
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; g.quad(at[2 * i], at[2 * i + 1], at[2 * j + 1], at[2 * j]); }
    const w = this.who; if (w.out || abs(w.x - X) < r * .8) return; const wink = sin(this.t * 2.3) > .96 ? .15 : 1, e = w.mode === "wind" ? 1.5 : 1, y = w.y - w.z - 236; for (const d of [10, 34]) g.put("tiny", w.x + w.f * d, y, { sx: .9 * e, sy: .9 * e * wink, c: rgba(1, .86, .50, k) }); g.put("l_toss2", w.x - w.f * 18, w.y - w.z - 112, { a: .1 * sin(this.t * 5), sx: .8, sy: .8, c: rgba(1, 1, 1, k) });
  }
}

/** One of his little lamps: it flies in a bow and goes out on the ground. */
class Lamp extends Dart { dull = true;
  constructor(x, y, f, o) { super(x, y, f, { ...o, pic: "l_toss2", n: 8, spin: 11 }); }
  step(h, G) { if (!this.mine && !this.drop && !this.stuck) this.vy += 1900 * h; super.step(h, G); if (this.stuck) { this.over = true; G.fx.bits(G, this.x, this.y - 20, 4, 300, "chip"); G.fx.stars(this.x, this.y - 20, 5, 220); } }
}

/** Wick, the first and the weakest of the eight. He throws his little lamps, sweeps with the long snuffer, and when he is afraid he puts out the light. */
export class Wick extends Chief {
  constructor(x, y, o = {}) { super(x, y, o, "wick"); this.outs = 0; this.pose = pose; }
  /** In the middle of the fight he says something to the one before him. */
  word(G) { const k = { sora: "cup", narin: "eyes" }[G.hero]; if (k && !(this.said ||= {})[k]) { this.said[k] = 1; G.say(k); } }
  varek() { return this.last === "slash" && random() < .5 ? "bonk" : "slash"; }
  far(d, h) { return d < 300 || random() > h * 2 ? null : "toss"; }
  step(h, G) {
    super.step(h, G); if (this.out || !this.full) return; const k = this.hp / this.full; if (k < .5) this.word(G); if (this.outs < (k < .32 ? 2 : k < .68 ? 1 : 0) && (this.mode === "walk" || this.mode === "rest")) { this.outs++; this.blow(G, "snuff"); } }
  cast(G, b) {
    if (b === "toss") { const n = 1 + this.outs, A = 1900; for (let i = 0; i < n; i++) G.later(i * .24, () => { if (this.out) return; const x = this.x + this.f * 96, y = this.y - 214, T = .82 + .1 * i, d = clamp((G.p.x + G.p.vx * .25 * i - x) * this.f, 160, 900); G.things.push(new Lamp(x, y, this.f, { vx: d / T, vy: 90 / T - A * T / 2 })); G.sound("airSide", .6, 1.4); }); }
    else if (b === "snuff") { G.named("snuff"); G.sound("suck", 1, .7); G.shake(5); G.things.push(new Dark(this.outs > 1 ? 9 : 7, this)); this.fast = this.outs > 1 ? .8 : .9; }
  }
}

/** A bottle with somebody's breath in it: it flies in a bow and breaks. */
class Bottle extends Lamp {
  constructor(x, y, f, o) { super(x, y, f, o); this.pic = "k_bottle"; this.n = 11; }
  step(h, G) { super.step(h, G); if (this.over && this.stuck) { G.fx.air(this.x, this.y - 60, .9); G.sound("break", .5, 1.8); } }
}

/** Ounce, the eighth: he never shouts and he never sits. He throws his bottles, calls his good friends, and drinks from a bottle when it goes badly; who hits him then sets the breath free. */
export class Ounce extends Chief {
  constructor(x, y, o = {}) { super(x, y, o, "ounce"); this.sips = this.calls = 0; }
  pose(n) { return { knee: "kneel", dead: "kneel", fall: "hit", run: "walk", strike: "smash", throw: "smash" }[n] || n; }
  varek() { return this.last === "slash" && random() < .6 ? "weigh" : "slash"; }
  far(d, h) { return d < 300 || random() > h * 2.2 ? null : "flask"; }
  step(h, G) {
    super.step(h, G); if (this.out || !this.full) return; const k = this.hp / this.full, idle = this.mode === "walk" || this.mode === "rest";
    if (this.last === "sip" && this.mode === "wind") { this.was ??= this.hp; if (this.hp < this.was - 1.5) { this.was = null; this.s = 0; this.B = { ...this.B, rest: 1.5 }; this.go("rest"); this.pop = .25; G.named("spill"); G.sound("break", 1, 1.5); G.sound("breath", .8, 1.2); G.fx.air(this.x, this.y - 260, 1.4); G.fx.stars(this.x, this.y - 260, 14, 340); for (let i = 0; i < 2; i++) drop(G, "heal", this.x - this.f * (60 + 50 * i), this.y - 260); } return; } this.was = null;
    if (!idle) return; if (this.calls < (k < .34 ? 2 : k < .68 ? 1 : 0)) { this.calls++; this.blow(G, "call"); } else if (this.sips < (k < .22 ? 3 : k < .5 ? 2 : k < .8 ? 1 : 0)) { this.sips++; this.blow(G, "sip"); G.named("sip"); }
  }
  cast(G, b) {
    if (b === "flask") { const n = 2 + (this.calls > 0) + (this.calls > 1), A = 1900; for (let i = 0; i < n; i++) G.later(i * .2, () => { if (this.out) return; const x = this.x + this.f * 96, y = this.y - 230, T = .78 + .13 * i, d = clamp((G.p.x + G.p.vx * .3 * i - x) * this.f, 160, 980); G.things.push(new Bottle(x, y, this.f, { vx: d / T, vy: 90 / T - A * T / 2 })); G.sound("airSide", .6, 1.5); }); }
    else if (b === "sip") { this.hp = min(this.full, this.hp + this.full * .14); this.pop = .22; G.sound("suck", .9, 1.2); G.fx.stars(this.x, this.y - 250, 12, 280); }
    else if (b === "call") { G.named("friends"); G.sound("bell", .9, 1.3); this.fast = this.calls > 1 ? .78 : .88; const w = G.wall || [G.x0, G.x1]; (this.calls > 1 ? ["masked", "clay"] : ["masked", "imp"]).forEach((kind, i) => { const o = new Fighter(i ? w[0] + 200 : w[1] - 200, this.y, { kind }); o.ring = true; o.home = (w[0] + w[1]) / 2; o.go("enter"); o.z = 760 + i * 200; o.vz = -200; o.cool = 1 + i * .6; G.things.push(o); }); }
  }
}

/** A sound one can see: three bows that run along the ground. It can be jumped over, held off, or sent back; some of them come back by themselves. */
class Toll extends Dart { dull = true;
  constructor(x, y, f, o) { super(x, y, f, { ...o, pic: "l_toss2" }); }
  step(h, G) { super.step(h, G); if (this.drop || this.stuck) this.over = true; }
  draw(g, G) { if (this.over || !seen(G, this.x)) return; g.shade = 0; const k = min(1, this.t * 6); for (let i = 0; i < 3; i++) { const r = (30 + 20 * i) * k * (1 + .06 * sin(this.t * 34 + i)), q = []; for (let j = -4; j <= 4; j++) { const a = j * .25; q.push(this.x + this.f * (cos(a) * r - 40), this.y + sin(a) * r); } g.ribbon("white", q, { width: 15 - i * 2, c: rgba(.20, .11, .14), sub: 2, across: 1 }); g.ribbon("white", q, { width: 8 - i * 1.4, c: this.mine ? rgba(.98, .96, .90) : rgba(.96, .78, .45), sub: 2, across: 1 }); } }
}

/** The Bell Woman: her own throat is tied, the bells speak for her. */
export class Bell extends Chief {
  constructor(x, y, o = {}) { super(x, y, o, "bell"); this.pose = pose; this.loud = 0; }
  varek() { return this.last === "slash" && random() < .65 ? "toll" : "slash"; }
  far(d, h) { if (d < 300 || random() > h * 2.3) return null; return this.last === "ring" && random() < .55 ? "toll" : "ring"; }
  step(h, G) {
    super.step(h, G); if (this.out || !this.full) return; const k = this.hp / this.full; if (k < .55 && !this.loud) { this.loud = 1; this.fast = .85; G.named("echo"); } if (k < .28) this.fast = .74;
    // the bell on the ground is felt on both sides, and later twice
    if (this.mode === "strike" && this.last === "toll" && !this.both) { this.both = true; const wave = f => G.air.shocks.push({ x: this.x + f * 150, y: this.y, f, t: 0, d: 0 }); G.sound("bell", 1, .7); wave(-this.f); if (this.loud) G.later(.42, () => { if (this.out) return; G.sound("bell", .8, .6); G.shake(5); wave(this.f); wave(-this.f); }); } else if (this.mode !== "strike") this.both = false;
  }
  cast(G, b) { if (b !== "ring") return; const n = this.loud ? 4 : 3, f = this.f; for (let i = 0; i < n; i++) G.later(i * .46, () => { if (this.out) return; G.sound("bell", .8, 1 + .12 * i); G.things.push(new Toll(this.x + f * 150, this.y - 72, f, { vx: 760, n: 9, own: this, back: this.loud && i === n - 1 ? 1 : 0 })); }); }
  die(G) { G.sound("break", 1, .8); G.sound("bell", 1, .5); G.fx.stars(this.x, this.y - 220, 16, 420); for (let i = 0; i < 4; i++) G.later(.3 + i * .28, () => G.sound("calm", .5, .8 + .2 * i)); super.die(G); }
}

/** She who sits in the dark. Now and then somebody stands between the trees and looks; whoever comes near finds only leaves. */
export class Shade {
  constructor(x, y) { Object.assign(this, { x, y, t: 0, u: 1, f: -1 }); }
  step(h, G) { this.t += h; if (!this.gone) { this.f = Math.sign(G.p.x - this.x) || 1; if (abs(G.p.x - this.x) < 430) { this.gone = true; G.sound("breath", .9, .55); G.fx.leaves(this.x, this.y - 200, 9, 240); if (!G.save.shade && G.mode === "play") { G.save.shade = 1; G.keep(); G.later(.9, () => G.say("shade")); } } } else if ((this.u -= h * 1.1) <= 0) this.over = true; }
  back(g, G) { if (!seen(G, this.x, 300) || this.u <= 0) return; g.shade = 0; const s = 1 + .008 * sin(this.t * 1.3); g.put("n_side", this.x, this.y + 14, { py: 1, sx: this.f * (.9 + .25 * (1 - this.u)), sy: .9 * s * (1 + .14 * (1 - this.u)), c: rgba(1, 1, 1, .88 * this.u) }); }
  draw() {}
}
