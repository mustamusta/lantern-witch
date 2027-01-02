// The potter's magic. The same swipes as the winds, but the ground answers: rocks fly, walls rise and stay standing, stones become his armour.
import { Air, KIND, wide, floor, link } from "./air.js?v=20270103021756"; import { rank, knows } from "./learn.js?v=20270103021756"; import { clamp, lerp, ease } from "./world.js?v=20270103021756"; import { rgba } from "./gl.js?v=20270103021756";
let G_;      // the game, for the questions about what he knows
const { sin, cos, abs, min, max, PI, random, sign, hypot } = Math, R = (a, b) => a + random() * (b - a);
/** His combinations: most are drawn like hers, the last three are his alone. */
export const STONE = { fall: ["up", "down"], geyser: ["down", "up"], ladder: ["up", "up"], comet: ["up", "side"], gale: ["side", "side", "side"], cross: ["side", "back"], wave: ["low", "arc"], rush: ["low", "side"], razor: ["arc", "side"], stone: ["down", "side"], rain: ["up", "up", "down"], hunt: ["whirl", "side"], fort: ["low", "up"], tremor: ["down", "down"], skin: ["whirl", "down"], pit: ["low", "down"], golem: ["whirl", "up"], wheel: ["whirl", "whirl"], range: ["down", "down", "up"] };

/** Ground that he has pulled up. It stands for a while: he can climb on it, others can't pass, and blades and blows stop at it. */
export class Wall {
  constructor(n, x, y, h, w, T, hp, f) { Object.assign(this, { n, x, y, h, w, T, hp, f, t: 0, top: 0, shake: 0, aim: [x, y - h / 2], rad: w, wall: true, back: { way: true, x0: x - w, x1: x + w, y: y, vx: 0, vy: 0, stone: true } }); }
  get up() { return false; }
  hurt(G, n = 1) { this.hp -= n; this.shake = .25; G.sound("crack", .7, .8); G.fx.bits(G, this.x, this.y - this.h * .5, 3, 360, "rock"); if (this.hp <= 0) this.fall(G); }
  fall(G) { if (this.over) return; this.over = this.back.dead = true; G.sound("rubble", .9); G.fx.bits(G, this.x, this.y - this.h * .4, 7, 480, "rock"); G.fx.bits(G, this.x, this.y, 3, 380, "clod"); for (const q of [-1, 1]) G.fx.dust(this.x + q * this.w * .6, this.y + 8, q, 1.3); G.fx.burst(this.x, this.y - this.h * .4, 1.2); }
  step(h, G) {
    if (this.over) return; this.t += h; this.shake -= h; this.top = this.h * ease(this.t / .13); this.back.y = this.y - this.top; if (this.t > this.T) { this.fall(G); return; } if (this.t > this.T - .7) this.shake = max(this.shake, .05);
    for (const o of G.things) { const d = o.x - this.x; if (o === this || abs(d) > this.w + 90 || o.over) continue;
      if (o.send && !o.mine && !o.drop && !o.stuck && abs(d) < this.w + 24 && o.y > this.y - this.top - 10) { o.drop = true; o.vx *= -.25; o.vy = -460; o.t = 0; this.hurt(G, .5); if (this.over) return; }
      else if (o.mode === "run" && o.wild > 0 && o.f * d < 0 && abs(o.y - this.y) < 120) { o.mode = "tired"; o.s = 0; o.v = 0; G.shake(8); G.sound("land", 1, "path"); G.fx.stars(o.x, o.y - 120, 5); this.fall(G); return; } }
  }
  draw(g) { if (this.over) return; g.shade = 0; const P = g.parts[this.n], H = P.h - 2 * P.m, W = P.w - 2 * P.m, k = this.top / this.h, s = this.shake > 0 ? 3 * sin(this.t * 90) : 0; g.put(this.n, this.x + s, this.y + 12, { py: 1, sx: this.f * (this.w * 2.12 / W) * (1.12 - .12 * k), sy: max(.05, k) * (this.h + 14) / H }); }
}

/** A helper out of wet clay. It walks to the nearest foe, strikes, steps in the way of blows, and falls apart when its time is over. */
class Golem {
  constructor(x, y, f, who) { Object.assign(this, { x, y, f, who, t: 0, T: 10, s: 0, v: 0, ph: 0, mode: "walk", rad: 90, aim: [x, y - 160], golem: true }); }
  go(m) { this.mode = m; this.s = 0; }
  step(h, G) {
    if (this.over) return; const p = G.p, A = G.air; this.t += h; this.s += h; if (this.t > this.T || p.out || abs(p.x - this.x) > 1500) { this.over = true; A.crash(G, this.x, this.y - 120, 2.4); G.fx.bits(G, this.x, this.y - 160, 8, 460, "clod"); G.sound("timber", .5, .8); return; } if (this.t < .5) return;
    let o = null; for (const q of G.things) if (q.K && !q.out && !(q.z > 200) && abs(q.x - this.x) < 900 && abs(q.y - this.y) < 260 && (!o || abs(q.x - this.x) < abs(o.x - this.x))) o = q; const to = o ? o.x : p.x - p.face * 190, d = to - this.x; let want = 0;
    if (this.mode === "walk") { if (abs(d) > 20) this.f = sign(d); if (o && abs(d) < 190 + (o.rad || 0) * .5 && this.s > .25) { this.go("wind"); G.sound("snort", .6, .7); } else if (abs(d) > (o ? 150 : 60)) want = this.f * (o ? 330 : 380); }
    else if (this.mode === "wind") { if (this.s > .36) { this.go("hit"); const b = A.who, e = A.echo; A.who = this.who; A.echo = true; A.zone({ k: "stone", x: this.x + this.f * 150, y: this.y - 110, rx: 190, ry: 190, life: .12, fx: this.f * 620, fy: -860, power: 2, f: this.f }); A.who = b; A.echo = e; A.crash(G, this.x + this.f * 170, this.y - 20, 2.2); A.grow("ecrack", this.x + this.f * 170, this.y + 14, 1.1, this.f, .7); G.sound("airSlam", .9, .8); } }
    else if (this.s > .42) this.go("walk");
    this.v = lerp(this.v, want, 1 - Math.exp(-h * 9)); const X = this.x + this.v * h, g = floor(G, X + this.f * 50, this.y - 60); if (g !== null && abs(g - this.y) < 70 && !(G.wall && (X < G.wall[0] || X > G.wall[1]))) { this.x = X; this.y = g; } this.aim[0] = this.x; this.aim[1] = this.y - 160;
    const a = this.ph; this.ph += abs(this.v) * h / 130; if ((a | 0) !== (this.ph | 0)) { G.sound("land", .7, "path"); G.fx.dust(this.x, this.y + 10, -this.f, 1); G.shake(2); }
  }
  draw(g) { if (this.over) return; g.shade = 0; const k = ease(this.t / .45), e = clamp((this.T - this.t) / 1.2), w = sin(this.ph * PI), m = this.mode, n = m === "wind" ? "c_wind" : m === "hit" ? "c_smash" : "c_stand", u = clamp(this.s / .12); g.put(n, this.x + (e < 1 ? 4 * sin(this.t * 70) : 0), this.y + 12 - abs(w) * 8, { py: 1, sx: this.f * (1 + .06 * (1 - k)) * (m === "hit" ? 1 + .08 * (1 - u) : 1), sy: max(.04, k) * (m === "hit" ? .94 + .06 * u : 1 + .012 * sin(this.t * 4)), a: .045 * w * this.f }); }
}
/** The ground opens. Who stands on it, or walks on it later, sinks in up to the waist and is open to everything. */
class Pit {
  constructor(x, y, r, T) { Object.assign(this, { x, y, r, T, t: 0, has: new Set() }); }
  draw() {}      // the hole itself is drawn with his other stones, half behind and half in front
  step(h, G) { this.t += h; if (this.t > this.T) this.over = true; else if (this.t < this.T - .8) for (const o of G.things) if (o.sink && !o.out && !o.up && !(o.z > 40) && !this.has.has(o) && abs(o.x - this.x) < this.r - 20 && abs(o.y - this.y) < 90) { this.has.add(o); o.sink(G, this.T - this.t + .2); } }
}

export class Earth extends Air {
  grit = 0; dare = 0; pits = []; wheels = [];
  constructor() { super(); this.shots = []; this.grown = []; this.walls = []; this.ring = null; this.plates = 0; this.ram = 0; }
  cuts() { return false; } stroke() {} blade() {} carry(G, x, y, f) { G.fx.dust(x - f * 20, y + 8, -f, .8); }      // no wind is drawn for him
  find(k, f) {
    const L = this.log, a = L.at(-1), b = L.at(-2); if (!a || this.t - a.t > link()) return null; const near = b && a.t - b.t < link();
    if (k === "side") { if (a.k === "side") return a.f !== f ? "cross" : near && b.k === "side" && b.f === f && a.n !== "gale" ? "gale" : null; return { low: "rush", arc: "razor", down: "stone", whirl: "hunt", up: "comet" }[a.k] || null; }
    if (k === "down") return a.n === "ladder" ? "rain" : { up: "fall", arc: "fall", whirl: "skin", low: "pit", down: a.n === "tremor" ? null : "tremor" }[a.k] || null;
    if (k === "up") return { down: a.n === "tremor" && knows(G_, "range") ? "range" : "geyser", low: "fort", whirl: "golem", up: a.n === "ladder" ? null : "ladder" }[a.k] || null; if (k === "arc" && (a.k === "low" || (a.k === "arc" && !a.n))) return "wave"; return k === "low" && a.k === "low" && !a.n ? "wave" : null;
  }
  twice() { const a = this.log.at(-1); return a && a.k === "whirl" && a.n !== "wheel" && this.t - a.t < link() ? "wheel" : null; }
  /** What is stopped by his shield, his armour or his walls makes him heavier: up to three small stones circle around his fists, and the next stone he throws takes them all with it. */
  leave() { super.leave(); this.ring = null; this.ram = this.grit = 0; }
  /** He comes in with stones under his feet. */
  join(G) { const p = G.p; this.who = { src: "join" }; this.echo = true; this.crash(G, p.x, p.y - 20, 1.7); G.sound("land", 1, "path"); this.zone({ k: "nova", x: p.x, y: p.y - 130, rx: 240, ry: 190, life: .07, fx: 520, fy: -440, away: p.x, power: .8, f: p.face }); }
  steel(G) { if (this.grit >= 3 || this.idle) return; this.grit++; G.sound("crack", .6, 1.2 + .25 * this.grit); G.fx.stars(G.p.x, G.p.y - 150, 3, 180); if (this.grit === 3) { G.named("grit"); G.sound("chime", .7, .8); } }
  cast(G, d) { G_ = G; const was = this.who; super.cast(G, d); if (this.grit && this.who !== was && this.who.grit) { if (this.grit === 3) { G.shake(7); G.stop = max(G.stop, .05); } G.fx.bits(G, G.p.x + G.p.face * 60, G.p.y - 140, 2 * this.grit, 420, "rock", G.p.face * 300); this.grit = 0; } }
  zone(o) { const u = this.who?.grit || 0; super.zone(o); if (u) { const z = this.z.at(-1); z.power *= 1 + .35 * u; z.rx *= 1 + .1 * u; z.ry *= 1 + .1 * u; } }
  /** "Look at me!" His shield goes up and everyone near forgets the others, and their own guard. */
  taunt(G) { if (this.dare > 0) return; let n = 0; for (const o of G.things) if (o.anger && !o.out && abs(o.x - G.p.x) < 680 && abs(o.y - G.p.y) < 260) { o.anger(G); n++; } if (!n) return; this.dare = 5; G.sound("land", 1, "path"); G.sound("rubble", .6, 1.2); G.shake(5); G.fx.dust(G.p.x, G.p.y + 10, 1, 1); G.fx.dust(G.p.x, G.p.y + 10, -1, 1); G.named("dare"); }
  // ---------- the building stones of every spell
  /** The ground at x, seen from his height: also from the top of a tower. */
  base(G, x, y, up = 90) { const g = floor(G, x, y - up + 46); return g === null || g - y > 480 ? null : g; }
  /** Something of stone that flies or rolls; its blow travels with it, and it breaks on what it meets. */
  shot(G, o, z) { this.zone({ life: o.T, x: o.x, y: o.y, f: o.f, ...z }); const q = { t: 0, vx: 0, vy: 0, g: 0, r: 0, vr: 0, s: 1, hits: 1, ...o, z: this.z.at(-1) }, u = this.who?.grit || 0; q.s *= wide() * (1 + .16 * u); if (u) q.hits += u; this.shots.push(q); return q; }
  grow(n, x, y, s, f = 1, T = .6, d = 0) { this.grown.push({ n, x, y, s: s * wide(), f, T, t: -d }); }
  raise(G, n, x, y, h, w, T, hp, f) { for (const o of this.walls) if (abs(o.x - x) < o.w + w - 20) o.fall(G); const o = new Wall(n, x, y, h, w, T, hp, f); this.walls.push(o); G.things.push(o); G.fx.bits(G, x, y, 5, 520, "rock"); G.fx.bits(G, x, y, 3, 420, "clod"); for (const q of [-1, 1]) G.fx.dust(x + q * w, y + 8, q, 1.1); this.grow("ecrack", x, y + 12, w / 95, 1, 1.1); return o; }
  crash(G, x, y, k = 1) { G.sound("rubble", .5 + .2 * k, 1.25 - .15 * k); G.fx.bits(G, x, y, 3 + 2 * k | 0, 420 + 90 * k, "rock"); G.fx.burst(x, y, .7 + .35 * k); if (k > 1) { G.shake(5 * k); G.fx.dust(x, y + 20, 1, k); G.fx.dust(x, y + 20, -1, k); } }
  /** A boulder out of the sky. */
  drop(G, x, y, s, k, d = 0) { this.after(d, () => { const g = this.base(G, x, y); if (g === null) return; this.shot(G, { n: "boulder", x, y: g - 800, vy: 900, g: 2600, vr: R(-3, 3), s, T: 1.2, f: 1, hits: 9, land: q => { this.crash(G, x, g - 20, 1 + k * .5); this.grow("ecrack", x, g + 12, 1.1 * s, 1, .9); this.zone({ k: "down", x, y: g - 70, rx: 190 * s, ry: 120, life: .1, fx: 260, fy: -640, away: x, power: k, f: 1 }); } }, { k: "stone", rx: 70 * s, ry: 80 * s, fx: 0, fy: 500, power: .3, echo: true }); }); }
  // ---------- one swipe
  side(G, x, y, f, air, p) {
    const w = !air && this.walls.find(o => !o.over && (o.x - x) * f > 10 && (o.x - x) * f < 250 && abs(o.y - y) < 90); if (w) { this.hurl(G, w, f); return; }
    G.sound("rubble", .55, 1.35); G.sound("airSide", .35, .7); if (!air) { G.fx.bits(G, x + f * 60, y, 2, 420, "clod", f * 200); G.fx.dust(x + f * 40, y + 8, f, .7); }
    this.shot(G, { n: random() < .5 ? "rocka" : "rockb", x: x + f * 80, y: y - 150, vx: f * 1500, vy: -60, g: 260, vr: f * 11, s: .95, T: .52, f }, { k: "side", rx: 78, ry: 112, fx: f * 860, fy: -300 }); if (air && !this.echo) this.dash(G, p, f, air);
  }
  /** A standing wall is kicked away and flies. */
  hurl(G, w, f, k = 1) { const y = w ? w.y : 0; w.over = w.back.dead = true; G.sound("airSlam", 1); G.sound("rubble", .8); G.shake(9); G.stop = .06; G.fx.bits(G, w.x, y, 5, 480, "rock", -f * 200); G.fx.dust(w.x, y + 8, -f, 1.3); const P = G.g.parts[w.n], s = w.h / (P.h - 2 * P.m) * .92;
    this.shot(G, { n: w.n, x: w.x, y: y - w.h / 2 - 20, vx: f * 1350, vy: -240, g: 620, vr: f * 4.2, s, T: .85, f, hits: 4 }, { k: "side", rx: 100, ry: 130, fx: f * 1120, fy: -500, power: 2 * k }); }
  arc(G, x, y, f, air, p, d, k = 1) {
    G.sound("crack", .7, 1.5); G.sound("airArc", .5, .8); if (!air) G.fx.bits(G, x + f * 70, y, 3, 560, "rock", f * 160);
    [[1240, -820, 1], [1400, -480, .5], [1040, -1120, .5]].forEach(([u, v, q], i) => this.after(i * .035, () => { const e = this.echo; if (i) this.echo = true; this.shot(G, { n: i % 2 ? "shardb" : "sharda", x: x + f * 74, y: y - 130, vx: f * u, vy: v, g: 700, aim: true, s: .85 * k, T: .5, f, hits: i ? 1 : 2 }, { k: "arc", rx: (i ? 46 : 105) * k, ry: (i ? 46 : 115) * k, fx: f * 470, fy: -930 * (k > 1 ? 1.3 : 1), power: k > 1 ? 2 : q }); this.echo = e; }));
    if (this.echo) return; if (air && p.hops > 0) { p.hops--; p.vy = -720; p.vx = f * 700; p.free = true; p.gliding = false; this.step0(G, p); } else if (air) p.vy = min(p.vy, -200);
  }
  /** In the air a slab breaks off under his feet and throws him on. */
  step0(G, p) { G.sound("crack", .7); G.fx.add({ n: "slab", x: p.x, y: p.y + 24, vx: -p.vx * .1, vy: 160, g: 1900, vr: R(-3, 3), s: .8, s1: .7, life: .6, end: 1 }); G.fx.bits(G, p.x, p.y + 20, 3, 260, "rock"); G.fx.dust(p.x, p.y + 20, 0, .7); }
  up(G, x, y, f, air, p, d, H = 520, v = 1010, at) {
    const X = at ?? (air ? x : x + f * 128), g = this.base(G, X, y); G.sound("airSlam", .7, 1.2); G.sound("rubble", .8);
    if (air) { super.up(G, x, y, f, air, p, d, H, v, at); this.step0(G, p); return; }
    this.zone({ k: "up", x: X, y: (g ?? y) - H / 2 + 20, rx: 105, ry: H / 2 + 40, life: .24, fx: 200, fy: -v, away: X - f * 90, f }); G.shake(6); if (g === null) { G.fx.add({ n: "slab", x: X, y: y + 60, vy: -900, g: 1900, vr: 2, s: 1, life: 1, end: 1 }); return; } this.raise(G, "pillar", X, g, 196, 44, 5.5, 3, f);
  }
  low(G, x, y, f, air, p) {
    G.sound("crack", .9, 1.1); G.sound("rubble", .5, 1.3); const b = this.base(G, x + f * 40, y, 140); if (b === null) { this.side(G, x, y, f, air, p); return; }
    this.zone({ k: "low", x: x + f * 60, y: b - 60, rx: 84, ry: 84, vx: f * 1420, life: .46, fx: f * 380, fy: -620, trip: true, f });
    for (let i = 0; i < 7; i++) this.after(i * .062, () => { const X = x + f * (110 + i * 92), g = this.base(G, X, b); if (g === null || abs(g - b) > 90) return; this.grow("spikes", X, g + 10, .52 + .05 * i, f, .42); G.fx.bits(G, X, g, 2, 400, "rock", f * 120); if (i % 2) G.fx.dust(X, g + 8, f, .7); });
  }
  down(G, x, y, f, air, p, d, k = 1) { super.down(G, x, y, f, air, p, d, k); if (air && floor(G, x, y) !== null) G.fx.add({ n: "slab", x, y: y + 26, vy: 1650, s: .9, life: .2, end: 1 }); }
  slam(G, x, y, k = 1, f = 1, drawn) { super.slam(G, x, y, k, f, drawn); if (rank("draw") && !drawn && !this.echo) return; const g = floor(G, x, y - 30); if (g === null) return; G.sound("rubble", .7); this.grow("ecrack", x, g + 14, 1.15 * (k > 1 ? 1.4 : 1), f, 1); for (const q of [-1, 1]) for (let i = 0; i < 1 + k; i++) { const X = x + q * (110 + 90 * i), e = floor(G, X, g - 40); if (e !== null && abs(e - g) < 60) { this.grow("spikes", X, e + 10, (.62 - .12 * i) * (k > 1 ? 1.25 : 1), q, .5, .03 + i * .05); G.fx.bits(G, X, e, 2, 460, "rock", q * 120); } } }
  /** Stones circle around him: who comes near is pushed away, blades bounce off. */
  whirl(G, x, y, f, air, p) { G.sound("rubble", 1); G.sound("tornado", .4, .7); G.shake(6); G.fx.bits(G, x, y, 6, 520, "rock"); this.ring = { t: 0, T: 4.2 + 1.2 * rank("eye"), n: rank("twins") ? 9 : 5, r: 150 + 18 * rank("eye"), who: this.who, z: 0, a: 0 }; }
  // ---------- combinations
  fall(G, x, y, f, air, p) { if (air) { super.fall(G, x, y, f, air, p); return; } const w = this.walls.find(o => !o.over && abs(o.x - x - f * 128) < 90), X = w ? w.x : x + f * 170; G.shake(6); this.drop(G, X, y, 1.15, 2); this.after(.42, () => w?.fall(G)); }
  comet(G, x, y, f, air, p) { let w = this.walls.filter(o => !o.over && (o.x - x) * f > -60 && (o.x - x) * f < 330).at(-1); if (w) { this.hurl(G, w, f, 1.1); return; } G.sound("airSlam", 1); G.sound("rubble", .8); G.shake(8); this.shot(G, { n: "slab", x: x + f * 90, y: y - 130, vx: f * 1500, vy: -200, g: 500, vr: f * 6, s: 1.6, T: .8, f, hits: 4 }, { k: "side", rx: 105, ry: 130, fx: f * 1100, fy: -500, power: 2 }); }
  gale(G, x, y, f, air, p) {
    G.sound("airSlam", 1.1); G.sound("rubble", 1); G.shake(12); G.stop = .06; const g = this.base(G, x + f * 60, y); if (g !== null) { G.fx.bits(G, x + f * 60, g, 7, 560, "rock"); this.grow("ecrack", x + f * 70, g + 12, 1, f, .8); }
    this.shot(G, { n: "fist", x: x + f * 90, y: y - 165, vx: f * 1500, r: PI / 2 * f, s: .95, from: .3, T: .62, f, hits: 9, trail: true }, { k: "side", rx: 135, ry: 190, fx: f * 1320, fy: -480, power: 2 });
  }
  /** Two walls clap together, with everyone between them. */
  cross(G, x, y, f, air, p) {
    let o = null; for (const q of G.things) if (q.K && !q.out && (q.x - x) * f > 0 && abs(q.x - x) < 560 && abs(q.y - y) < 300 && (!o || abs(q.x - x) < abs(o.x - x))) o = q; const X = o ? x + f * max(190, abs(o.x - x)) : x + f * 280, b = this.base(G, X, y) ?? y; G.sound("rubble", 1); G.shake(6);
    for (const q of [-1, 1]) { this.shot(G, { n: "wall", x: X - q * 330, y: b - 96, vx: q * 1150, s: .95, sx: -q, from: .4, T: .24, f: q, hits: 99, quiet: true }, { k: "stone", rx: 60, ry: 110, fx: q * 500, fy: -200, power: .3, echo: true }); G.fx.dust(X - q * 330, b + 8, q, 1.3); }
    this.after(.22, () => { G.sound("airSlam", 1.15, .85); G.shake(14); G.stop = .08; this.crash(G, X, b - 110, 2.4); G.fx.stars(X, b - 150, 7, 380); this.zone({ k: "stone", x: X, y: b - 120, rx: 150, ry: 150, life: .1, fx: f * 420, fy: -980, power: 2.2, f }); });
  }
  /** The ground itself runs away in a wave and carries them off. */
  wave(G, x, y, f, air, p) { const b = this.base(G, x + f * 90, y, 140); if (b === null) { this.arc(G, x, y, f, air, p, 7, 1.5); return; } G.sound("airSlam", 1, .8); G.sound("rubble", 1, .8); G.shake(10); G.stop = .04; this.shot(G, { n: "mound", x: x + f * 80, y: b, vx: f * 980, s: 1.25, sx: f, from: .3, ride: 0, py: 1, T: .95, f, hits: 99, trail: true }, { k: "arc", oy: -70, rx: 120, ry: 120, fx: f * 620, fy: -1050, power: 2 }); }
  rush(G, x, y, f, air, p) { super.rush(G, x, y, f, air, p); this.ram = .42; G.sound("rubble", .8); }
  razor(G, x, y, f, air, p) { G.sound("crack", 1, 1.4); G.shake(5); for (let i = 0; i < 7; i++) this.after(i * .045, () => { if (i % 2) G.sound("crack", .5, 1.7); if (i > 0) this.echo = i % 3 > 0; const v = (i % 4 - 1.5) * 130; this.shot(G, { n: i % 2 ? "shardb" : "sharda", x: p.x + f * 80, y: p.y - 150 + (i * 37 % 5 - 2) * 26, vx: f * 2000, vy: v, aim: true, s: .75, T: .42, f, hits: 1 }, { k: "side", rx: 60, ry: 62, fx: f * 620, fy: -340, power: .75 }); }); if (air) p.vy = min(p.vy, -260); }
  stone(G, x, y, f, air, p) { const b = this.base(G, x + f * 100, y, 140); G.sound("rubble", 1, .8); G.sound("airSlam", .9); G.shake(12); G.stop = .05; if (b !== null) { G.fx.bits(G, x + f * 100, b, 7, 560, "clod"); this.grow("ecrack", x + f * 100, b + 12, 1, f, .8); } this.shot(G, { n: "boulder", x: x + f * 110, y: (b ?? y) - 84, vx: f * 900, s: 1.05, from: .3, ride: 84, roll: 86, T: 1.7, f, hits: 6, trail: true }, { k: "stone", rx: 88, ry: 100, fx: f * 560, fy: -820, power: 1.7 }); }
  geyser(G, x, y, f, air, p) {
    const X = x + f * 210, b = this.base(G, X, y); G.sound("airSlam", 1.1, .8); G.sound("rubble", 1.1, .75); G.shake(13); G.stop = .06; if (b === null) { this.up(G, x, y, f, air, p, 6); return; }
    this.grow("mountain", X, b + 16, .72, f, 1); this.grow("ecrack", X, b + 14, 1.7, 1, 1.3); G.fx.bits(G, X, b, 9, 760, "rock"); G.fx.bits(G, X, b, 6, 620, "clod"); for (const q of [-1, 1]) G.fx.dust(X + q * 170, b + 8, q, 1.6); this.zone({ k: "up", x: X, y: b - 200, rx: 215, ry: 260, life: .16, fx: 170, fy: -1120, away: X, power: 2, f });
  }
  /** A tower under his own feet. */
  ladder(G, x, y, f, air, p) {
    const b = air ? null : this.base(G, x, y); if (b === null || p.ground?.way && !p.ground.stone) { super.ladder(G, x, y, f, air, p); this.step0(G, p); return; } G.sound("airSlam", 1); G.sound("rubble", 1); G.shake(9); G.stop = .04;
    const w = this.raise(G, "pillar", x, b, 350, 58, 6, 5, f); w.top = b - y; p.ground = w.back; w.back.y = p.y; p.vx = 0; p.vy = 0; this.zone({ k: "up", x, y: b - 160, rx: 170, ry: 230, life: .16, fx: 420, fy: -900, away: x, power: 1.6, f });
  }
  rain(G, x, y, f, air, p) { if (air) super.down(G, x, y, f, air, p, 2, 2); else this.after(.05, () => this.walls.filter(o => o.back === p.ground).forEach(o => o.hp = min(o.hp, 1))); G.shake(8); [230, -230, 420, -400, 620, 80, -600].forEach((q, i) => this.drop(G, x + q * f, y, .62 + .3 * (i % 3 === 0), i % 3 ? 1.2 : 1.8, .08 + i * .11)); }
  hunt(G, x, y, f, air, p) {
    const n = this.ring ? this.ring.n + 1 : 5; this.ring = null; const L = G.things.filter(o => o.K && !o.out && abs(o.x - x) < 900 && abs(o.y - y) < 520).sort((a, b) => abs(a.x - x) - abs(b.x - x)); G.sound("rubble", .8, 1.2);
    for (let i = 0; i < n; i++) this.after(i * .07, () => { if (i) this.echo = i % 2 > 0; G.sound("airSide", .4, .8); const a = i / n * 2 * PI; this.shot(G, { n: i % 2 ? "rocka" : "rockb", x: p.x + cos(a) * 130, y: p.y - 140 + sin(a) * 60, vx: f * 1200, vy: -260 + 90 * i, vr: 12, s: .8, T: .8, f, to: L[i % (L.length || 1)] }, { k: "side", rx: 64, ry: 70, fx: f * 700, fy: -420, power: 1 }); });
  }
  fort(G, x, y, f, air, p) { G.sound("airSlam", 1, .9); G.sound("rubble", 1); G.shake(10); G.stop = .05; for (const q of [-1, 1]) { const X = x + q * 175, b = this.base(G, X, y); if (b === null) continue; this.raise(G, "wall", X, b, 172, 72, 7.5, 6, q); this.zone({ k: "up", x: X, y: b - 120, rx: 120, ry: 170, life: .14, fx: 520, fy: -760, away: x, power: 1.4, f: q }); } }
  tremor(G, x, y, f, air, p) { this.down(G, x, y, f, air, p, 2, 1); G.quake = 10; G.sound("rubble", 1.1, .7); for (const q of [-1, 1]) for (let i = 1; i < 8; i++) this.after(i * .05, () => { const X = x + q * i * 105, g = this.base(G, X, y); if (g === null || abs(g - y) > 130) return; if (i % 2) this.grow("ecrack", X, g + 14, .8, q, .8); G.fx.bits(G, X, g, 2, 520, i % 2 ? "rock" : "clod"); G.fx.dust(X, g + 8, q, .8); this.zone({ k: "low", x: X, y: g - 50, rx: 66, ry: 74, life: .07, fx: q * 160, fy: -700, trip: true, f: q, power: 1.2 }); }); }
  skin(G, x, y, f, air, p) { this.ring = null; this.plate(G, 2); this.burst(G, x, y - 140, 230, 1.4, f); }
  // ---------- what he learns after the hill
  pit(G, x, y, f, air, p) {
    let o = null; for (const q of G.things) if (q.sink && !q.out && !q.up && (q.x - x) * f > 40 && abs(q.x - x) < 560 && abs(q.y - y) < 200 && (!o || abs(q.x - x) < abs(o.x - x))) o = q; const X = o ? o.x + f * 60 : x + f * 270, b = this.base(G, X, y, 140); if (b === null) { this.down(G, x, y, f, air, p, 2, 1.5); return; }
    G.sound("airSlam", 1, .7); G.sound("rubble", 1.2, .65); G.shake(11); G.stop = .05; G.quake = max(G.quake, 8); G.fx.bits(G, X, b, 9, 560, "clod"); G.fx.bits(G, X, b, 6, 620, "rock"); for (const q of [-1, 1]) G.fx.dust(X + q * 190, b + 8, q, 1.6); const o2 = new Pit(X, b, 250 * wide(), 3.8); this.pits.push(o2); G.things.push(o2); G.practised(this.who);
  }
  golem(G, x, y, f, air, p) { const X = x + f * 170, b = this.base(G, X, y) ?? y; for (const o of G.things) if (o.golem) o.t = max(o.t, o.T); G.sound("airSlam", 1, .8); G.sound("rubble", 1.1, .7); G.shake(10); G.stop = .06; G.fx.bits(G, X, b, 9, 700, "clod"); G.fx.bits(G, X, b, 5, 560, "rock"); for (const q of [-1, 1]) G.fx.dust(X + q * 120, b + 8, q, 1.5); this.zone({ k: "up", x: X, y: b - 150, rx: 150, ry: 190, life: .14, fx: f * 420, fy: -900, power: 1.6, f }); G.things.push(new Golem(X, b, f, { src: "golem", grit: this.who.grit })); G.practised(this.who); }
  /** The ground turns like his wheel at home: everyone on it goes round, and then off it. */
  wheel(G, x, y, f, air, p) { this.ring = null; const b = this.base(G, x, y, 200) ?? y; G.sound("rubble", 1.1, .8); G.sound("tornado", .8, .6); G.shake(9); this.wheels.push({ x, y: b, t: 0, a: 0, T: 1.5, r: 330 * wide(), z: 0, has: new Map(), who: this.who }); p.safe = max(p.safe, 1.2); }
  turn(o, h, G) {
    const k = ease(o.t / .3); o.t += h; o.a += h * (4 + 9 * o.t / o.T); o.z -= h; this.who = o.who; G.quake = max(G.quake, 3); if (random() < h * 40) { const a = random() * 2 * PI; G.fx.dust(o.x + cos(a) * o.r * k, o.y + 10, -sign(sin(a)), 1); if (random() < .4) G.fx.bits(G, o.x + cos(a) * o.r * k, o.y, 1, 380, "clod"); }
    for (const q of G.things) if (q.K && !q.out && !o.has.has(q) && hypot(q.aim[0] - o.x, (q.aim[1] - o.y + 100) * 1.3) < o.r * k + 40) { if (q.K.iron) { if (o.z <= 0) { this.echo = o.t > .2; this.zone({ k: "stone", x: q.aim[0], y: q.aim[1], rx: 70, ry: 90, life: .05, fx: 0, fy: -200, power: .7, f: 1 }); } } else { o.has.set(q, Math.atan2(0, q.x - o.x)); this.struck(G, q.aim[0], q.aim[1], 1); } } if (o.z <= 0) o.z = .24;
    for (const [q, a] of o.has) { if (q.out) continue; const b = a + o.a, u = 1 - Math.exp(-h * 14); this.keep(q); q.x = lerp(q.x, o.x + cos(b) * o.r * .72, u); q.y = lerp(q.y, o.y - 70 + sin(b) * 40, u); q.rot = (q.rot || 0) + 9 * h; q.deep = sin(b) < 0; }
    if (o.t > o.T) { this.echo = false; G.sound("airSlam", 1.1); G.sound("rubble", 1); G.shake(13); G.stop = max(G.stop, .07); this.zone({ k: "stone", x: o.x, y: o.y - 90, rx: o.r + 50, ry: 210, life: .12, fx: 1050, fy: -820, away: o.x, power: 2.4, f: 1 }); this.grow("ecrack", o.x, o.y + 14, 1.8, 1, 1); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; G.fx.add({ n: "rock" + (1 + random() * 4 | 0), x: o.x + cos(a) * o.r * .8, y: o.y - 30, vx: cos(a) * 900, vy: -R(200, 620), g: 1900, vr: R(-9, 9), s: R(.8, 1.5), life: .8, end: 1 }); } }
  }
  /** A whole range of mountains runs out to both sides, each one higher than the last. */
  range(G, x, y, f, air, p) { this.log.length = 0; G.practised(this.who); p.safe = max(p.safe, .9); G.sound("nova", .8, .6); G.sound("rubble", 1.2, .6); G.shake(16); G.stop = .1; G.quake = 10; for (let i = 0; i < 5; i++) for (const q of [f, -f]) this.after(.05 + i * .11, () => { const X = x + q * (200 + i * 210), b = this.base(G, X, y, 200); if (b === null) return; this.echo = i > 0; this.grow("mountain", X, b + 16, .5 + .12 * i, q, 1.5 - i * .1); this.grow("ecrack", X, b + 14, 1.2, 1, 1.2); G.fx.bits(G, X, b, 6, 760, "rock"); G.fx.dust(X, b + 8, q, 1.6); G.sound("rubble", .8, .7 + .06 * i); G.quake = 9; this.zone({ k: "up", x: X, y: b - 190, rx: 170, ry: 300, life: .16, fx: q * 420, fy: -1250, power: 2.6, f: q }); }); }
  /** What his cards add. The cards are the same ones, the ground gives them another shape. */
  cards(G, n, k, f, p) {
    if (n && n !== "whirl") { if (rank("finale")) this.after(.5, () => { this.echo = true; this.burst(G, p.x + p.face * 230, p.y - 150, 200 + 50 * rank("finale"), 1.5, p.face); }); return; }
    if (k === "side") { for (let i = 1; i <= rank("echo"); i++) this.again(.15 * i, () => this.shot(G, { n: "rocka", x: p.x + f * 80, y: p.y - 150 - 30 * i, vx: f * 1500, vy: -90 * i, g: 260, vr: f * 11, s: .75, T: .52, f }, { k: "side", rx: 70, ry: 90, fx: f * 640, fy: -260 }));
      if (rank("back")) this.again(.4, () => this.shot(G, { n: "rockb", x: p.x + f * 700, y: p.y - 150, vx: -f * 1450, vr: -f * 11, s: .85, T: .42, f: -f, hits: 3 }, { k: "side", rx: 80, ry: 110, fx: -f * 640, fy: -260 })); }
    if (k === "up" && p.ground) for (let i = 1; i <= rank("tall"); i++) this.again(.10 * i, () => this.up(G, p.x, p.y, f, false, p, 6, 520, 1010, p.x + f * (128 + 175 * i)));
    if (k === "arc") for (let i = 1; i <= rank("blades"); i++) this.again(.13 * i, () => this.arc(G, p.x, p.y, f, false, p, 7, 1 + .12 * i)); if (k === "low" && rank("both")) this.again(.06, () => this.low(G, p.x, p.y, -f, false, p));
  }
  burst(G, x, y, r, k, f) {
    const big = k > 3, g = floor(G, x, y), q = r * wide(); G.sound(big ? "nova" : "airSlam", 1, .8); G.sound("rubble", 1); G.shake(big ? 18 : 9); G.stop = max(G.stop, big ? .11 : .05); this.zone({ k: "nova", x, y, rx: r, ry: r * .9, life: .12, fx: 640 + 110 * k, fy: -520 - 90 * k, away: x, power: k, f }); G.fx.burst(x, y, 1.4 + k * .3);
    for (let i = 0; i < 9 + 3 * k; i++) { const a = i / (9 + 3 * k) * 2 * PI + R(-.2, .2), v = q / .26; G.fx.add({ n: i % 3 ? "rock" + (1 + random() * 4 | 0) : i % 2 ? "sharda" : "rocka", x: x + cos(a) * 60, y: y + sin(a) * 60, vx: cos(a) * v, vy: sin(a) * v * .9, drag: 2.2, g: 900, r: a, vr: i % 3 ? R(-10, 10) : 0, s: i % 3 ? R(.9, 1.5) : R(.4, .7), life: R(.35, .6), end: 1 }); }
    if (g !== null && g - y < 420) { this.grow("ecrack", x, g + 14, 1 + .25 * k, 1, 1.1); for (const s of [-1, 1]) for (let i = 0; i < 2 + k; i++) this.after(i * .04, () => { const X = x + s * (70 + i * 90), e = floor(G, X, g - 30); if (e !== null && abs(e - g) < 60) { G.fx.add({ seq: "dust", x: X, y: e + 8, py: 1, f: s, vx: s * 300, life: .55, s: 1.25 - i * .1 }); this.grow("spikes", X, e + 10, .55 + .06 * k, s, .45); } }); G.fx.bits(G, x, g, 4 + 2 * k, 560 + 60 * k, "rock"); G.fx.bits(G, x, g, 2 + k, 460, "clod"); }
  }
  /** Everything he has: mountains break out of the ground on both sides, one after the other, and the sky throws the pieces back. */
  storm(G) {
    const p = G.p, f = p.face, x = p.x, y = p.y; this.who = { src: "storm" }; this.echo = false; p.safe = max(p.safe, 2.8); p.dive = 0; p.H.magic("down"); G.named("storm"); G.stop = .16; G.quake = 10; G.sound("nova", .9, .6); G.sound("rubble", 1.2, .6); this.plate(G, 3);
    for (let i = 0; i < 4; i++) for (const q of [f, -f]) this.after(.12 + i * .2, () => { const X = x + q * (230 + i * 250), b = this.base(G, X, y, 200); if (b === null) return; this.grow("mountain", X, b + 16, .62 + .13 * i, q, 1.5 - i * .1); this.grow("ecrack", X, b + 14, 1.6, 1, 1.7); G.sound("airSlam", .9, .8 - i * .05); G.shake(12); G.fx.bits(G, X, b, 6, 760, "rock"); G.fx.bits(G, X, b, 4, 600, "clod"); G.fx.dust(X - 120, b + 8, -1, 1.6); G.fx.dust(X + 120, b + 8, 1, 1.6); this.zone({ k: "up", x: X, y: b - 220, rx: 190, ry: 300, life: .14, fx: 160, fy: -1150, away: X, power: 2, f: q }); });
    [260, -260, 520, -520, 780, -780].forEach((q, i) => this.drop(G, x + q, y, 1, 1.8, 1.05 + i * .09)); this.after(1.75, () => { this.burst(G, p.x, p.y - 150, 760, 5, p.face); G.quake = 10; });
  }
  // ---------- armour: the finger stays after a swipe, and the stones come to him
  plate(G, n) { const was = this.plates; this.plates = min(3 + rank("nova2"), max(was, n)); this.plateT = 16; G.sound("land", .9, "path"); G.sound("crack", .7, .8); const p = G.p; G.fx.stars(p.x, p.y - 170, 5, 240); G.fx.bits(G, p.x, p.y - 150, 4, 300, "rock"); }
  breath(h, G) {
    const p = G.p, K = G.keys; let b = this.br;
    if (!b) { if (!K.hold || !knows(G, "hold") || K.down || G.mode !== "play" || p.hurtT > 0 || p.pull || p.out || p.held || !p.ground || this.lock > 0 || this.q.length) return; b = this.br = { t: 0, a: 1, f: p.face, n: 0, c: 0, has: new Map() }; G.sound("rubble", .8, .8); p.H.magic("down"); }
    if (p.hurtT > 0 || p.out || p.pull || K.down || G.mode !== "play") { this.br = null; G.fx.bits(G, p.x, p.y - 140, 4, 260, "rock"); return; }
    if (!K.hold) { this.br = null; this.lock = .2; if (b.t < .2) return; const c = b.c, full = c >= 1; p.H.magic("up"); this.who = { src: full ? "nova" : "hold" }; this.echo = false; G.named(this.who.src); this.plate(G, full ? 3 + rank("nova2") : c > .5 ? 2 : 1); this.burst(G, p.x, p.y - 140, 230 + 190 * c, 1.2 + 2 * c, p.face); return; }
    b.t += h; b.c = min(knows(G, "nova") ? 1 : .94, b.t / (1.15 - .28 * rank("lung"))); p.H.cast = .13; G.quake = max(G.quake, 1 + 2.4 * b.c); if (b.c >= 1 && !b.full) { b.full = true; G.sound("chime", .8, .7); G.fx.stars(p.x, p.y - 180, 8, 260); }
    b.n -= h; if (b.n <= 0) { b.n = .05; const q = random() < .5 ? -1 : 1, r = R(110, 300), g = this.base(G, p.x + q * r, p.y) ?? p.y, T = .32, Y = p.y - R(50, 230); G.fx.add({ n: random() < .6 ? "rock" + (1 + random() * 4 | 0) : "clod" + (1 + random() * 4 | 0), x: p.x + q * r, y: g, vx: -q * r / T, vy: (Y - g) / T, vr: R(-12, 12), s: R(.6, 1.2), life: T, end: 1 }); if (random() < .4) G.fx.dust(p.x + q * r, g + 8, -q, .6); }
  }
  /** A blow has got through: a plate breaks and takes most of it, a heavy blow breaks two; and his shield even takes the heavy ones, once. */
  armour(G, f, heavy, n) {
    const p = G.p; if (p.guardT > 0 || this.plates > 0) this.steel(G); if (p.guardT > 0 && heavy) { p.face = -f; p.vx = f * 620; p.guardHit = .25; p.safe = .5; this.crash(G, p.x - f * 90, p.y - 130, 1.8); G.stop = .08; p.lose(G, n * .4, true); return true; }
    if (this.plates <= 0) return false; this.plates = max(0, this.plates - (heavy ? 2 : 1)); p.lose(G, n * .35, true); p.safe = .6; p.vx = f * 260; G.stop = .07; this.crash(G, p.x - f * 40, p.y - 160, 1.6); G.fx.stars(p.x - f * 60, p.y - 160, 5, 300); this.who = { src: "plate" }; this.echo = true; this.zone({ k: "nova", x: p.x, y: p.y - 130, rx: 170, ry: 160, life: .06, fx: 520, fy: -420, away: p.x, power: .6, f: -f }); return true;
  }
  /** Where the walls let someone walk. */
  fence(o, r) { let [a, b] = r; for (const w of this.walls) { if (w.over || abs(w.y - o.y) > 130 || abs(o.x - w.x) < w.w * .5) continue; if (w.x < o.x) a = max(a, w.x + w.w - 20); else b = min(b, w.x - w.w + 20); } return b - a > 170 ? [a, b] : r; }
  /** A blow of a foe lands on a wall that stands between them. */
  shields(G, o, t = G.p) { const at = w => !w.over && (w.x - o.x) * (t.x - w.x) > 0 && abs(w.y - o.y) < 130, w = this.walls.find(w => at(w) && t.y > w.y - w.h + 40), c = !w && G.things.find(q => q.golem && at(q)); if (c) { c.t += o.B.heavy ? 1.6 : .7; this.crash(G, c.x, c.y - 150, .8); return true; } if (!w) return false; w.hurt(G, o.B.heavy ? 3 : 1); this.steel(G); G.shake(4); return true; }
  step(h, G) {
    const p = G.p; G_ = G; super.step(h, G); this.ram -= h; this.dare -= h; this.pits = this.pits.filter(o => !o.over); if (this.wheels.length) { const { who, echo } = this; for (const o of this.wheels) this.turn(o, h, G); this.wheels = this.wheels.filter(o => o.t <= o.T); this.who = who; this.echo = echo; } if (this.plates && (this.plateT -= h) <= 0) { this.plates--; this.plateT = 5; G.fx.bits(G, p.x, p.y - 150, 3, 200, "rock"); } if (!this.idle) p.H.plates = this.br ? this.br.t < .12 ? 0 : 1 + 2.2 * this.br.c | 0 : this.plates;
    this.walls = this.walls.filter(w => !w.over); for (const w of G.air.shocks) { const o = this.walls.find(o => abs(o.x - w.x) < o.w + 16 && abs(o.y - w.y) < 60); if (o) { w.t = 9; o.hurt(G, 2); } }
    for (const o of this.grown) o.t += h; this.grown = this.grown.filter(o => o.t < o.T);
    for (const q of this.shots) { q.t += h; const z = q.z; if (q.to && !q.to.out) { const [a, b] = q.to.aim, d = hypot(a - q.x, b - q.y) || 1, k = 1 - Math.exp(-h * 9); q.vx = lerp(q.vx, (a - q.x) / d * 1500, k); q.vy = lerp(q.vy, (b - q.y) / d * 1500, k); }
      q.vy += q.g * h; q.x += q.vx * h; q.y += q.vy * h; q.r += (q.roll ? q.vx / q.roll : q.vr) * h; const deep = G.lands.some(l => q.x > l.x0 && q.x < l.x1 && q.y > l.y + 40 && q.y < l.y + 900), g = q.ride !== undefined ? floor(G, q.x, q.y - q.ride) : null;
      if (q.ride !== undefined && !deep) { if (g !== null && q.y >= g - q.ride - 6) { q.y = g - q.ride; q.vy = 0; q.g = 0; } else q.g = 2400; if (q.trail && (q.d = (q.d || 0) - h) <= 0) { q.d = .05; G.fx.dust(q.x - q.f * 60, q.y + q.ride + 8, -q.f, .9); if (random() < .5) G.fx.bits(G, q.x, q.y + q.ride, 1, 360, "clod"); } }
      else if (q.trail && (q.d = (q.d || 0) - h) <= 0) { q.d = .035; G.fx.add({ n: "rock" + (1 + random() * 4 | 0), x: q.x - q.f * 80, y: q.y + R(-80, 80), vx: q.vx * .3, vy: R(-120, 60), g: 1100, vr: R(-9, 9), s: R(.6, 1.1), life: .5, end: 1 }); }
      z.x = q.x; z.y = q.y + (z.oy || 0); let n = 0; for (const o of z.hit) if (o.aim && (o.K || o.wild !== undefined)) n++; const s = q.vy > 0 && q.ride === undefined ? floor(G, q.x, q.y - 30) : null, down = s !== null && q.y > s - 30 && !q.quiet;
      if (n >= q.hits || deep || down) { if (down && q.land) q.land(q); else this.crash(G, q.x, q.y, min(2, .5 + q.hits * .25)); q.t = 99; z.life = min(z.life, z.t + .02); } else if (q.t >= q.T && !q.quiet) this.crash(G, q.x, q.y + (q.py ? -40 : 0), .8); }
    this.shots = this.shots.filter(q => q.t < q.T); const r = this.ring;
    if (r) { r.t += h; r.a += h * 5; r.z -= h; if (r.z <= 0) { r.z = .3; const { who, echo } = this; this.who = r.who; this.echo = r.t > .5; this.zone({ k: "stone", x: p.x, y: p.y - 130, rx: r.r, ry: 130, life: .06, fx: 460, fy: -430, away: p.x, power: .6, f: p.face }); this.who = who; this.echo = echo; } for (const o of G.things) if (o.send && !o.mine && !o.drop && !o.stuck && hypot(o.x - p.x, o.y - p.y + 130) < r.r + 40) { o.drop = true; o.vx *= -.25; o.vy = -460; o.t = 0; G.sound("crack", .6, 1.3); G.fx.bits(G, o.x, o.y, 2, 260, "rock"); } if (r.t > r.T || p.out) { G.fx.bits(G, p.x, p.y - 130, 5, 300, "rock"); this.ring = null; } }
  }
  stones(g, p, front) {
    for (let i = 0; i < this.grit; i++) { const a = this.t * 5 + i * 2 * PI / 3, s = sin(a); if (s > 0 === front) g.put("rock" + (i + 1), p.x + p.face * 14 + cos(a) * 74, p.y - 118 + s * 16 - 4 * i, { a: a * 1.4, sx: 1.25 + .2 * s, sy: 1.25 + .2 * s }); }
    for (const o of this.wheels) { const k = ease(o.t / .25) * ease((o.T - o.t) / .12); for (let i = 0; i < 16; i++) { const q = i % 2 ? .97 : .62, a = o.a * (i % 2 ? 1 : 1.3) + i / 16 * 2 * PI, s = sin(a); if (s > 0 === front) g.put(i % 3 ? i % 2 ? "rocka" : "rockb" : "slab", o.x + cos(a) * o.r * q * k, o.y - 14 + s * 44 * q - 16 * k, { a: i % 3 ? a : .1 * s, sx: (.8 + .2 * s) * k, sy: (.8 + .2 * s) * k }); } }
    const r = this.ring; if (!r) return; const k = ease(r.t / .3) * ease((r.T - r.t) / .3); for (let i = 0; i < r.n; i++) { const a = r.a + i / r.n * 2 * PI, s = sin(a); if (s > 0 === front) g.put(i % 2 ? "rocka" : "rockb", p.x + cos(a) * r.r * wide() * k, p.y - 60 - 80 * k + s * 40 + 12 * sin(r.t * 5 + i * 2), { a: r.t * 3 + i, sx: k * (.74 + .12 * s), sy: k * (.74 + .12 * s) }); } }
  back(g, G) { g.shade = 0; for (const o of this.pits) this.hole(g, o, 0); for (const o of this.grown) { if (o.t < 0) continue; const flat = o.n === "ecrack", k = flat ? 1 : ease(o.t / .08) * (1 + .12 * sin(clamp(o.t / .16) * PI)) * ease((o.T - o.t) / .16), q = flat ? ease(o.t / .07) : 1; g.put(o.n, o.x, o.y, { py: flat ? .5 : 1, sx: o.f * o.s * q, sy: o.s * max(.03, k), c: flat ? rgba(1, 1, 1, clamp((o.T - o.t) * 3)) : undefined }); } this.stones(g, G.p, false); }
  draw(g, G) {
    const p = G.p; g.shade = 0; for (const o of this.pits) this.hole(g, o, 1); for (const q of this.shots) { const k = q.s * (q.from ? lerp(q.from, 1, ease(q.t / .12)) : 1), a = q.aim ? Math.atan2(q.vy, q.vx) : q.r; g.put(q.n, q.x, q.y + (q.py ? 14 : 0), { a, py: q.py ?? .5, sx: k * (q.sx || 1), sy: k }); }
    this.stones(g, p, true); if (p.guardT > 0 && !this.idle) this.shield(g, p); if (this.ram > 0) { const k = ease(this.ram / .1); g.put("shield", p.x + p.face * 86, p.y - 128, { sx: -p.face * 1.05 * k, sy: 1.05 * k, a: p.face * .08 }); }
  }
  hole(g, o, front) { const k = ease(o.t / .16) * ease((o.T - o.t) / .3), s = o.r / 250; g.put(front ? "pitf" : "pitb", o.x, o.y + (front ? 20 : 12), { sx: s * k, sy: s * max(.05, k), py: front ? .5 : .5 }); }
  /** A shield breaks out of the ground in front of him. */
  shield(g, p) { const u = ease(p.guardT / .09), q = max(0, p.guardHit) * 4; g.put("shield", p.x + p.face * (90 - 16 * q), p.y + 12, { py: 1, sx: -p.face * (1 + .05 * q), sy: max(.04, u) * (1.04 - .06 * q), a: p.face * (.04 - .1 * q) }); }
}
