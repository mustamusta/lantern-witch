// What makes a stage an action game: things to break, what falls out of them, traps, bombs, arenas, the cage birds and Varek the trapper.
import { OWN, learn, learnt } from "./learn.js?v=20270103021756"; import { rgba, WHITE } from "./gl.js?v=20270103021756"; import { lerp, clamp, ease, luck, surface } from "./world.js?v=20270103021756"; import { toss, fly, roll, seen } from "./things.js?v=20270103021756"; import { Fighter, Knife } from "./fight.js?v=20270103021756"; import { Flock, Maker, Mull } from "./late.js?v=20270103021756"; import { light, burns, blast, shower } from "./react.js?v=20270103021756"; import { Wick, Bell, Ounce } from "./court.js?v=20270103021756";
const { sin, cos, abs, min, max, PI, sign, exp, random, hypot } = Math, R = (a, b) => a + random() * (b - a);

// ---------- breaking
/** What stands about in the forest and is made of wood: it breaks like the crates do. */
export const WOOD = { fence: 1, barrel: 1, sign: 1 };
export function smash(G, d, w) {
  const all = w.power >= 2; d.hp = (d.hp ?? 2) - (all ? 2 : 1); d.pa = 0; if (d.hp > 0) { G.sound("crack", .7, 1.1); G.fx.bits(G, d.x, d.y - 40, 2, 330, "plank", w.f * 120); G.shake(2); return; }
  d.dead = true; broken(G, d.x, d.y - 40, "plank", w.f, 5); if (w.fire) shower(G, d.x, d.y - 60); loot(G, d.x, d.y - 50, .25, .04);
}
function broken(G, x, y, kind, f, n) { G.sound("break", kind === "plank" ? .9 : .7, kind === "plank" ? R(.9, 1.1) : 1.5); G.fx.bits(G, x, y, n, 620, kind, f * 210); G.fx.dust(x - 30, y + 48, -1, .8); G.fx.dust(x + 30, y + 48, 1, .8); G.stop = max(G.stop, .035); G.shake(5); G.charge(.015); }
const loot = (G, x, y, heal, flask) => { const r = random(); drop(G, r < flask ? "flask" : r < flask + heal ? "heal" : "spark", x, y); if (r > flask + heal) drop(G, "spark", x, y); };
export const drop = (G, k, x, y) => G.things.push(new Drop(x, y, k));
/** What a beaten enemy leaves behind: always some of its stolen breath, and more help the worse she is doing. */
export const spoils = (G, x, y, K) => { const p = G.p, big = K.big > 1; for (let i = 0; i < (big ? 4 : 2); i++) drop(G, "spark", x, y); if (random() < (p.hp < p.max * .35 ? .4 : big ? .25 : .10)) drop(G, "heal", x, y); if (random() < (big ? .06 : .015)) drop(G, "flask", x, y); };

/** A warm light, a flask, or a spark for the storm. It jumps out, and flies to her when she is near. */
export class Drop {
  constructor(x, y, k) { Object.assign(this, { x, y, k, vx: R(-240, 240), vy: R(-620, -380), t: 0, a: random() * 6 }); }
  step(h, G) {
    this.t += h; const p = G.p, dx = p.x - this.x, dy = p.y - 130 - this.y, d = hypot(dx, dy); if (this.t > 12) { this.over = true; return; }
    if (this.t > .45 && d < (this.k === "spark" ? 700 : 330) && !p.out) { const v = min(1900, 500 + this.t * 900); this.x += dx / d * v * h; this.y += dy / d * v * h; if (d < 60) this.get(G); return; }
    this.vy += 1700 * h; this.x += this.vx * h; this.y += this.vy * h; const f = surface(G, this.x, this.y - 30); if (f && this.vy > 0 && this.y > f[1] - 26) { this.y = f[1] - 26; this.vy *= -.35; this.vx *= .5; } if (this.y > G.low + 100) this.over = true;
  }
  get(G) { const p = G.p; this.over = true; if (this.k === "spark") { G.charge(.05); G.sound("seed", .5, 5); G.fx.stars(this.x, this.y, 2, 120); } else if (this.k === "flask" && p.flasks < 3) { p.flasks++; G.hearts(); G.sound("kettle", .6, 1.4); G.fx.stars(this.x, this.y, 6, 200); } else { p.heal(G, this.k === "flask" ? 25 : 9); G.sound("calm", .5, 1.3); G.fx.stars(this.x, this.y, 5, 180); } }
  draw(g, G) { if (!seen(G, this.x, 60)) return; g.shade = 0; const a = clamp((12 - this.t) * 1.5), k = this.k, s = 1 + .08 * sin(this.t * 7), c = rgba(1, 1, 1, a); if (k === "spark") g.put("spark", this.x, this.y, { a: this.t * 3 + this.a, sx: .72 * s, sy: .72 * s, c }); else g.put(k, this.x, this.y - 6 - 5 * abs(sin(this.t * 3)), { sx: .78 * s, sy: .78 * s, a: k === "flask" ? .12 * sin(this.t * 4) : 0, c }); }
}
/** A crate (two blows) or a pot (one). A strong wind, or somebody thrown at it, breaks it at once. o.on: the crate it stands on. */
export class Crate {
  constructor(x, y, o = {}) { Object.assign(this, { x, y, pot: !!o.pot, on: o.on, hp: o.pot ? 1 : 2, rad: o.pot ? 42 : 52, aim: [x, y - 52], pop: 0, pv: 0, vy: 0, f: luck(x) < .5 ? -1 : 1, a: (luck(x, 3) - .5) * .06, full: o.full, wood: !o.pot }); }
  air(w, G) {
    if (this.over) return false; const f = w.f || 1; if (w.fire && this.wood && w.power < 2) { light(G, this); this.pv += 5; return true; } this.hp -= w.power >= 2 || w.close === undefined ? 2 : 1; if (this.hp > 0) { this.pv += 5; G.sound("crack", .8, R(.9, 1.1)); G.fx.bits(G, this.x, this.y - 50, 3, 380, "plank", f * 140); G.shake(3); return true; }
    this.over = true; broken(G, this.x, this.y - 50, this.pot ? "shard" : "plank", f, this.pot ? 6 : 7); if (this.wood && (w.fire || this.flame)) shower(G, this.x, this.y - 60); if (this.full) for (const k of this.full) drop(G, k, this.x, this.y - 60); else loot(G, this.x, this.y - 60, this.pot ? .3 : .42, this.pot ? .05 : .11); return true;
  }
  step(h, G) { if (burns(G, this, h, 1.2)) { blast(G, this.x, this.y - 50, 1); this.air({ k: "blast", power: 3, f: this.f }, G); return; } this.pv += (-this.pop * 300 - this.pv * 12) * h; this.pop += this.pv * h; const y = this.on && !this.on.over ? this.on.y - 104 : surface(G, this.x, this.y - 30)?.[1] ?? this.y; if (this.y < y - 1) { this.vy += 1900 * h; this.y = min(y, this.y + this.vy * h); if (this.y === y) { this.vy = 0; this.pv += 3; G.sound("land", .5, "wood"); G.fx.dust(this.x, y + 8, 0, .7); } } this.aim[1] = this.y - 50; }
  draw(g, G) { if (!seen(G, this.x, 80)) return; g.shade = 0; const n = this.pot ? "pot" : this.hp < 2 ? "crateB" : "crate"; g.put(n, this.x, this.y + 9, { py: 1, sx: this.f * (1 + this.pop * .5), sy: 1 - this.pop * .5, a: this.a }); }
}
/** A puffball: a wind throws it, it swells and bursts. It grows again after a while. */
export class Puff {
  constructor(x, y) { Object.assign(this, { x, y, hx: x, hy: y, rad: 40, aim: [x, y - 36], bx: 0, bv: 0, by: 0, rot: 0, t: luck(x) * 6, lit: 0, away: 0 }); }
  air(w, G) { if (this.away) return false; this.f = w.f || 1; if (w.fire) this.hot = true; if (!this.lit) { this.lit = .001; G.sound("suck", .6, 1.5); } if (w.k === "burst" || w.power > 2.4) this.lit = max(this.lit, .55); toss(this, w.sky ? this.bx * .3 : w.fx * 1.15, w.sky ? w.fy : w.fy * .75); this.vr = roll(w, 7); return true; }
  boom(G) { const y = this.y - 40; this.away = 7; this.up = false; this.lit = 0; this.rot = 0; this.bx = 0; G.sound("puff", 1, .7); G.sound("airSlam", 1, .8); G.fx.air(this.x, y, 2.4); G.fx.air(this.x - 70, y + 20, 1.5); G.fx.air(this.x + 70, y - 10, 1.6); G.fx.leaves(this.x, y, 8, 420); G.fx.stars(this.x, y, 8, 420); G.shake(9); if (this.hot) { this.hot = false; blast(G, this.x, y, 2); } else G.air.burst(G, this.x, y, 240, 2.6, this.f || 1); }
  landed(G) { this.boom(G); } lost() { this.away = 5; this.lit = 0; this.bx = 0; }
  step(h, G) {
    this.t += h; if (this.away) { if ((this.away -= h) <= 0) { this.away = 0; this.x = this.hx; this.y = this.hy; this.grow = 0; } return; } this.grow = min(1, (this.grow ?? 1) + h * 2); this.aim[0] = this.x; this.aim[1] = this.y - 36;
    if (this.lit && (this.lit += h) > .72) return this.boom(G); if (this.up) { fly(this, h, G); if (!this.away && this.lit > .08) for (const o of G.things) if (o.K && !o.out && abs(o.aim[0] - this.x) < o.rad + 30 && abs(o.aim[1] - this.y + 36) < o.rad + 40) return this.boom(G); }
  }
  draw(g, G) { if (this.away || !seen(G, this.x, 90)) return; g.shade = 0; const u = this.lit ? clamp(this.lit / .6) : 0, s = (u ? .62 + .5 * u + .05 * sin(this.t * 60) : 1 + .03 * sin(this.t * 3)) * (this.grow ?? 1); g.put(u ? "puffB" : "puff", this.x, this.y + 6 - (u ? 60 * s : 34 * s), { a: this.rot, sx: s, sy: s }); }
}
/** One of Varek's traps: jaws in the grass. A wind snaps it shut; whoever is thrown on it regrets that. */
export class Trap {
  constructor(x, y, o = {}) { Object.assign(this, { x, y, aim: [x, y - 20], rad: 40, life: o.life || 0, t: 0, s: 0, from: o.from, pop: 0 }); }
  snap(G) { this.shut = true; this.pop = 1; G.sound("cage", .9, 1.5); G.fx.stars(this.x, this.y - 40, 4, 220); G.fx.dust(this.x, this.y + 8, 0, .7); }
  air(w, G) { if (this.shut || this.s < .4 && this.from) return false; this.snap(G); return true; }
  step(h, G) {
    this.s += h; this.pop *= exp(-h * 12); if (this.life && this.s > this.life || this.shut && this.t++ > 900) { this.over = true; return; } if (this.shut || (this.from && this.s < .5)) return; const p = G.p;
    if (!p.out && p.safe <= 0 && abs(p.x - this.x) < 50 && p.y > this.y - 26 && p.y < this.y + 30) { this.snap(G); p.hurt(G, -sign(p.vx) || -p.face, true, 14); return; }
    for (const o of G.things) if (o.K && o.up && o.bv > 0 && abs(o.x - this.x) < 70 && o.y > this.y - 70) { this.snap(G); o.hp -= 3 * G.force; o.seen = 3; G.sound("flesh", .8); if (!o.K.dry) G.fx.blood(G, this.x, this.y - 40, o.bx || 1, 1.6); G.stop = max(G.stop, .06); G.charge(.03); return; }
  }
  draw(g, G) { if (!seen(G, this.x, 120)) return; g.shade = 0; let x = this.x, y = this.y, a = 0; if (this.from && this.s < .5) { const u = this.s / .5; x = lerp(this.from[0], this.x, u); y = lerp(this.from[1], this.y, u) - 260 * u * (1 - u) * 2; a = u * 9; } g.put(this.shut ? "trapS" : "trapO", x, y + 11, { py: a ? .5 : 1, a, sy: 1 + .35 * this.pop, c: this.life ? rgba(1, 1, 1, clamp((this.life - this.s) * 2)) : WHITE }); }
}

// ---------- the arena
const make = (q, x, y) => { const o = typeof q === "string" ? { kind: q } : q; return o.kind === "varek" ? new Varek(x, y, o) : o.kind === "maker" ? new Maker(x, y, o) : o.kind === "mull" ? new Mull(x, y, o) : o.kind === "wick" ? new Wick(x, y, o) : o.kind === "bell" ? new Bell(x, y, o) : o.kind === "ounce" ? new Ounce(x, y, o) : o.kind === "bird" ? new Bird(x, y, o) : new Fighter(x, y, o); };
/** Roots close the way in front of her and behind her; wave after wave comes until none is left. */
/** The wall without an end: what comes in round n. */
const round = n => { const L = [], k = n % 5 === 0 ? 1 : 0, hard = ["clay", "clay", "masked", "stump"], easy = ["imp", "masked", "imp", "clay", "bird"], m = min(6, 2 + (n * .42 | 0)); if (k) L.push({ kind: "stump", sc: 1.35 }); while (L.length < m) L.push(random() < .12 + n * .025 ? hard[random() * 4 | 0] : easy[random() * (n > 3 ? 5 : 3) | 0]); return L; };
/** Who comes in numbers; everybody else comes once. */
export const COMMON = ["imp", "cutter", "climber", "masked", "stump", "bird", "clay"];
export class Ring {
  constructor(x, y, o) { if (o.hold) this.flock = new Flock(x + 430, y); Object.assign(this, { endless: o.endless, talk: o.talk, after: o.after, x: x + o.w / 2, y, x0: x, x1: x + o.w, waves: o.waves, teach: o.teach, need: o.need || 3, on: 0, n: 0, u: 0, mob: [], s: 0, count: 0, idle: 0 }); }
  /** A practice arena: a wind of the right kind has hit someone. */
  did(G) { this.idle = 0; if (this.count >= this.need) return; this.count++; G.waves(this.count, this.need, true); G.sound("seed", 1, this.count * 2); if (this.count === this.need) { learn(G, this.teach); G.sound("chest", 1, 1.2); G.fx.stars(G.p.x, G.p.y - 170, 12, 320); G.later(.5, () => G.say("own")); } }
  start(G) { this.on = 1; this.n = this.from || 0; this.s = 0; this.mob = []; this.count = this.idle = 0; if (this.teach === "side" && !learnt(G, "side")) this.lesson = true; if (this.lesson) { G.lesson = this; for (const k in OWN) if (OWN[k].includes(this.teach)) G.turn(k); G.say(this.teach); } else if (G.team().length > 1 && !G.save.swapped) G.later(2.5, () => G.save.swapped || G.say("swap")); if (this.flock) { this.flock.fresh(); G.flock = this.flock; G.say("holdwall"); } G.wall = [this.x0 + 95, this.x1 - 95]; G.sound("rubble", 1, .7); G.sound("timber", .8, .8); G.shake(10); for (const x of [this.x0, this.x1]) { G.fx.thud(G, x, this.y, 1.4, 900); G.fx.leaves(x, this.y - 60, 10, 420); } G.battle?.(true); }
  /** The wall without an end: what was held is written down, and every fifth round brings a card. */
  held(G) { const n = this.n; if (!n) return; if (n > (G.save.wall || 0)) { G.save.wall = n; G.keep(); } if (n % 5 === 0 && !G.save.rings?.["wall:" + n]) G.later(.5, () => G.card("wall:" + n)); if (n % 5 === 0 || n % 2 && random() < .5) drop(G, n % 5 ? "heal" : "flask", G.p.x + 90, this.y - 280); }
  wave(G) { if (this.endless) { this.held(G); this.waves[this.n] = round(this.n + 1); G.deep = min(9, 2 + this.n * .5); G.hard = 1.4 + .07 * min(this.n, 20); } if (this.flock && this.n) this.flock.heal(.3); const L = [...this.waves[this.n++]]; this.s = 0; if (!this.lesson && !this.flock && !this.endless && G.deep >= 2 && L.every(q => COMMON.includes(q))) for (let i = G.deep >= 7 ? 2 : 1; i > 0; i--) L.push(L.filter(q => q !== "stump" && q !== "clay")[i % 2] || L[0]);      // the deeper the road, the more of them if (this.talk && this.n === this.waves.length) { const k = this.talk; this.talk = null; G.later(1, () => G.tale(k)); }      // whoever leads them speaks when he comes himself
    if (this.lesson) G.waves(this.count, this.need, true); else G.waves(this.n, this.endless ? Infinity : this.waves.length); G.sound("bell", .6, .8); L.forEach((q, i) => { const p = G.p, right = this.flock ? true : (i + this.n) % 2 === 0, a = right ? this.x1 - 240 - 90 * i : this.x0 + 240 + 90 * i, x = this.flock ? this.x1 - 150 - 80 * i : abs(a - p.x) < 260 ? (right ? this.x0 + 260 : this.x1 - 260) : a, o = make(q, x, this.y); o.soft = this.lesson; o.ring = true; o.prey = this.flock && i % 3 !== 2 && !(o instanceof Bird); o.home = this.x; o.go("enter"); o.z = 760 + i * 230; o.vz = -200; o.cool = .7 + i * .5; this.mob.push(o); G.things.push(o); }); }
  reset(G) { if (this.on !== 1) return; if (this.flock) G.flock = null; if (this.endless) { if (this.n > 1) G.held(this.n - 1); this.waves = []; } for (const o of this.mob) o.over = true; this.mob = []; this.on = 0; G.lesson = null; G.wall = null; G.waves(0, 0); G.battle?.(false); }
  step(h, G) {
    this.s += h; const p = G.p; if (this.flock) { this.flock.step(h); if (this.on === 1 && this.flock.hp <= 0 && !p.out) { p.hp = 0; p.gone(G, true); return; } } this.u = clamp(this.u + (this.on === 1 ? h * 3.2 : -h * 1.6)); if (this.on === 0 && !this.wait && p.ground && !p.out && G.mode === "play" && p.x > this.x0 + (this.flock ? 470 : 190) && p.x < this.x1 - 190 && abs(p.y - this.y) < 60) this.start(G); if (this.on !== 1) return; G.air.cap = max(G.air.cap, G.deep >= 5 ? 4 : G.deep >= 2 ? 3 : 2); const left = this.mob.filter(o => !o.out && !o.gone && !o.over && !(o.up && o.hp <= 0)).length;
    if (this.lesson && this.count < this.need) {      // still practising: the finger shows it again after a while, and somebody to try it on is always there
      if ((this.idle += h) > 9) { this.idle = 0; G.say(this.teach); } if (this.teach === "storm" && !G.air.tw.length) G.power = 1; if (this.n === this.waves.length && !left && this.s > 1) this.n--; }
    if (this.n < this.waves.length || this.endless ? (this.n === 0 ? this.s > .7 : !left && this.s > .8 || left === 1 && this.s > (G.deep > 2 && !this.flock ? 4 : 7) && !this.mob.some(o => !o.out && o.K.iron)) : false) this.wave(G);
    else if (!this.endless && this.n === this.waves.length && !left && this.s > .3) { this.on = 2; if (this.after) G.later(1.1, () => G.tale(this.after)); G.rest(.35); if (this.flock) { G.flock = null; this.flock.glad = 1; } G.lesson = null; G.wall = null; if (!this.teach) { const key = G.id + ":" + G.things.filter(o => o instanceof Ring && !o.teach).indexOf(this); if (!G.save.rings?.[key]) G.later(1.3, () => G.card(key)); } G.slow = max(G.slow || 0, .5); G.sound("rubble", .8, .8); G.sound("chest", .9); G.shake(6); G.waves(0, 0); G.battle?.(false); for (let i = 0; i < 3; i++) drop(G, "heal", p.x + R(-160, 160), this.y - 260); if (p.flasks < 2) drop(G, "flask", p.x, this.y - 280); }
  }
  draw(g, G) { this.flock?.draw(g, G, this.on === 1); if (this.u <= 0) return; const k = ease(this.u); for (const [n, x, s] of [["rootA", this.x0, 1], ["rootB", this.x1, 1]]) if (seen(G, x)) { g.shade = 0; g.put(n, x + (this.u < 1 ? 4 * sin(this.u * 60) : 0), this.y + 16, { py: 1, sx: s * (.8 + .2 * k), sy: k }); } }
}

// ---------- the cage bird
export class Bird extends Fighter {
  constructor(x, y, o = {}) { super(x, y, { ...o, kind: "bird" }); this.z = 330; this.tz = 330; this.r = o.r || 800; this.wx = luck(x, 7) * 6; }
  pick() { return "dive"; } sink() {}
  answer(G) { this.took = 0; this.go("walk"); this.cool = .5; }
  landed(G) { super.landed(G); }
  pose() { const m = this.mode; return this.up || m === "hit" || m === "down" ? "hit" : m === "dead" ? "dead" : m === "wind" ? "wind" : m === "dive" ? "dive" : m === "spit" ? "spit" : ["up", "out", "down", "out"][(this.t * (abs(this.v) > 200 ? 13 : 9) + this.wx | 0) % 4]; }
  think(h, G, { dx, d, calm, slow }) {
    const p = G.p, A = G.air, m = this.mode, up = this.y - p.y; let aim = 0;
    if (m === "enter") { this.z = max(330, this.z - 900 * h); if (this.z <= 330) this.go("walk"); return; }
    if (m === "down" || m === "hit" || m === "dizzy" || m === "guard" || m === "sunk") { if (this.s > (m === "dizzy" ? 1.5 : .55)) { this.go("walk"); this.cool = .8; this.vz = 0; } return; }      // whatever has stopped it: after a moment it flies again
    if (m === "walk") {
      this.f = sign(dx) || 1; const c = calm && !(p.out || G.mode !== "play") ? d > 1300 : calm, tx = c ? this.home + 130 * sin(this.t * .7) : clamp(p.x - this.f * (250 + 70 * sin(this.t * .9 + this.wx)), this.home - this.r, this.home + this.r), tz = (c ? 330 : max(120, up + 330)) + 26 * sin(this.t * 2.3 + this.wx); aim = clamp((tx - this.x) * 2.2, -this.K.walk * 1.6, this.K.walk * 1.6); this.z = lerp(this.z, tz, 1 - exp(-h * 3)); if (c) { A.free(0, this); this.v = lerp(this.v, aim, 1 - exp(-h * 4)); this.x += this.v * h; return; } this.seen = max(this.seen, .3);
      if (this.cool <= 0 && this.s > .5 && d < 620 && A.take(this)) { this.next = random() < .62 ? "dive" : "spit"; this.B = { n: 10 }; this.go("wind"); this.shown = false; G.sound("squeal", .55, 1.9); }
    } else if (m === "wind") { const T = (this.next === "dive" ? .58 : .5) * slow; this.f = sign(dx) || this.f; this.z += (this.next === "dive" ? 90 : 0) * h; aim = -this.f * 90; if (!this.shown && this.s > T - .36) { this.shown = true; this.signT = this.t; G.fx.add({ n: "spark", x: this.x + this.f * 40, y: this.y - this.z - 80, s: .5, s1: 1.7, life: .3, vr: 5, end: 1 }); G.sound("chime", .4, 1.7); }
      if (this.s > T) { if (this.next === "dive") { this.go("dive"); this.did = false; this.x00 = this.x; this.z00 = this.z; this.xp = dx + p.vx * .16; this.zp = max(20, up + 40); G.sound("airDash", .7, 1.3); } else { this.go("spit"); const x = this.x + this.f * 60, y = this.y - this.z - 70; for (const q of G.deep > 3 ? [-.16, 0, .16] : [0]) { const k = new Knife(x, y, this.f), a = Math.atan2(p.y - 130 - y, p.x - x) + q; k.vx = cos(a) * 720; k.vy = sin(a) * 720; k.pic = "b_bit1"; k.tilt = a + (this.f < 0 ? PI : 0); G.things.push(k); } G.sound("knife", .6, 1.6); } } }
    else if (m === "spit") { if (this.s > .4) this.off(A); }
    else if (m === "dive") { const u = this.s / (.74 * slow), q = 1 - (2 * u - 1) ** 2; this.x = this.x00 + this.xp * 2 * u; this.z = lerp(this.z00, this.zp, q); this.v = 0; if (random() < h * 40) G.fx.leaves(this.x, this.y - this.z - 50, 1, 60); if (!this.did && abs(p.x - this.x) < 62 && abs(p.y - 120 - (this.y - this.z - 50)) < 140) { const r = p.meet(G, this.f, false, 10); if (r !== "miss") { this.did = true; if (r === "parry") { this.y -= this.z; this.z = 0; this.go("air"); this.j = 0; toss(this, -this.f * 380, -480); this.vr = -this.f * 5; A.free(.6, this); return; } if (r === "guard") this.hp = max(.5, this.hp - 1); } } if (u >= 1) this.off(A); return; }
    this.v = lerp(this.v, aim, 1 - exp(-h * 4)); this.x += this.v * h; if (this.ring && G.wall) this.x = clamp(this.x, G.wall[0] + 40, G.wall[1] - 40); for (const q of G.things) if (q !== this && q.z && q.K === this.K && !q.up && !q.out && abs(q.x - this.x) < 110) this.x += (sign(this.x - q.x) || 1) * 160 * h;
  }
  off(A) { this.go("walk"); this.cool = 1 + random() * .9; A.free(.3, this); }
}

// ---------- Varek
export class Varek extends Fighter {
  constructor(x, y, o = {}) { super(x, y, { ...o, kind: "varek", name: "varek" }); this.hk = 0; }
  pose(n) { return { knee: "kneel", dead: "kneel", fall: "hit", run: "walk" }[n] || n; }
  varek(d) { const l = this.last; return l === "club" && random() < .6 ? "charge" : this.fast ? "quick" : "club"; }
  /** From a distance: the hook, the shoulder, or traps in the grass. */
  far(d, h) { if (d < 300 || d > 900 || random() > h * 2.2) return null; const l = this.last, r = random(); return r < .5 && l !== "hook" ? "hook" : r < .8 && l !== "charge" ? "charge" : l !== "traps" ? "traps" : "hook"; }
  step(h, G) {
    if (this.out) { this.t += h; this.s += h; this.hk = 0; this.up = false; return; } super.step(h, G); if (this.full && !this.called && this.hp < this.full * .55) { this.called = true; this.fast = .86; G.named("called"); G.sound("snort", 1, .6); for (const q of [-1, 1]) { const b = new Bird(clamp(this.x + q * 420, (G.wall || [G.x0])[0] + 60, (G.wall || [0, G.x1])[1] - 60), this.y); b.ring = this.ring; b.home = this.x; b.go("enter"); b.z = 900; b.cool = 1.2; G.things.push(b); } } if (this.hp < this.full * .28) this.fast = .76;
    if (this.mode === "rest" && this.B.slam && this.s < h * 1.5 && this.fast && this.last !== "x" && random() < .5) { this.next = "quick"; this.s = this.B.rest * .45; }
  }
  tip() { return this.x + this.f * (130 + this.hk * 640); }
  chain(G, h) {      // out it flies, and back it comes, with her or without her
    const p = G.p, T = this.B.on, u = this.s / T; if (!this.fx) { this.fx = 1; this.got = false; G.sound("knife", 1, .7); G.sound("cage", .7, 1.4); } this.hk = u < .45 ? ease(u / .45) : ease((1 - u) / .55); const x = this.tip(), y = this.y - 175;
    if (!this.did && u < .6 && abs(p.x - x) < 80 && p.y > y - 10 && p.y - 250 < y) { const r = p.meet(G, this.f, false, 10); if (r !== "miss") { this.did = true; if (r === "hit") { this.got = true; this.s = T * .46; p.safe = 0; G.sound("grab", 1, .8); } else if (r === "parry") { this.poise -= 6; if (this.poise <= 0) { this.dizzy(G); G.named("broken"); return; } this.s = T * .7; } } }
    if (this.got && !p.out) { p.x = lerp(p.x, this.x + this.f * max(190, 130 + this.hk * 640), .5); p.vx = 0; p.safe = max(p.safe, .1); this.next = "quick"; }
  }
  lay(G) { const p = G.p, S = this.floor(G); for (const q of [.55, 1]) { const x = clamp(this.x + this.f * (abs(p.x - this.x) * q + 40), S[0] + 90, S[1] - 90); G.things.push(new Trap(x, this.y, { life: 9, from: [this.x + this.f * 90, this.y - 240] })); } G.sound("grab", .8, 1.2); }
  rope(g) { const x0 = this.x + this.f * 160, x1 = this.tip(), y = this.y - 186, n = max(1, abs(x1 - x0) / 21 | 0), D = rgba(.24, .15, .22), M = rgba(.66, .58, .62); g.shade = 0; for (const [w, c] of [[11, D], [4.5, M]]) for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + .8) / n), s = 9 * sin(i * .5 + this.t * 22) * (1 - this.hk); g.ribbon("white", [a, y + s, (a + b) / 2, y + s + (i % 2 ? 4 : -4), b, y + s], { width: w, c, sub: 2, across: 1 }); }
    for (const [w, c] of [[21, D], [12, rgba(.86, .80, .80)]]) { const q = []; for (let i = 0; i <= 10; i++) { const a = lerp(-2.3, 1.7, i / 10); q.push(x1 + this.f * (30 + 34 * cos(a)), y + 34 * sin(a)); } g.ribbon("white", q, { width: u => w * Math.sqrt(sin(PI * clamp(u * .9 + .05))), c, sub: 2, across: 1 }); } }
  die(G) { this.go("dead"); this.up = false; this.hp = 0; this.v = this.rot = this.hk = 0; G.air.free(1, this); for (const o of G.things) if (o !== this && o.K && o.ring && !o.out) { o.y -= o.z; o.z = 0; o.die(G); } G.air.shocks.length = 0; for (const o of G.things) if (o instanceof Trap && !o.shut) o.snap(G); G.loot(this.x, this.y - 80, this.K); G.calmed(this); G.later(1.6, () => G.tale("varek")); }
}
