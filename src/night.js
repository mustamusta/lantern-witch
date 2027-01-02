// The road without lamps: the night that lies on it, the street lamps that push it back, and what waits beside the way (a house, a town, the peddler).
import { rgba } from "./gl.js?v=20270103021756"; import { clamp, ease, lerp } from "./world.js?v=20270103021756"; import { seen } from "./things.js?v=20270103021756"; import { AT } from "./stages.js?v=20270103021756"; import { drop } from "./action.js?v=20270103021756";
const { sin, cos, abs, min, max, PI, exp, sign } = Math;
/** Each hero hears a talk on the road once. */
const heard = (G, k) => G.save.heard?.[G.hero + k], hear = (G, k) => { G.save.heard = { ...G.save.heard, [G.hero + k]: 1 }; G.keep(); };
const free = G => G.mode === "play" && G.p.ground && !G.p.out && !G.wall;

/** A crooked street lamp, or a watch fire at the castle: a wind lights it, or whoever walks by. snuffed: it burns until the hero comes near, and then somebody puts it out. */
export class Post {
  constructor(x, y, watch) { Object.assign(this, { x, y, lit: watch ? 1 : 0, snuffed: watch, off: watch ? "z_fire0" : "k_post", on: watch ? "z_fire1" : "k_post1", t: 0, rad: 60, aim: watch ? [x, y - 260] : [x + 62, y - 275] }); }
  air(w, G) { return this.hit(G); }
  hit(G) { if (this.lit) return false; this.lit = .001; G.sound("lantern", .8, 1.15); G.fx.stars(this.aim[0], this.aim[1], 9, 260); G.charge(.06); return true; }
  step(h, G) { this.t += h; if (this.snuffed) { if (abs(G.p.x - this.x) < 620 && G.mode === "play") { this.snuffed = false; this.lit = 0; G.sound("suck", .7, 1); for (const d of [-1, 0, 1]) G.fx.dust(this.x + 20 * d, this.y - 270, d, .7); } return; } if (this.lit) this.lit = min(1, this.lit + h * 2.4); else if (abs(G.p.x - this.x) < 70 && abs(G.p.y - this.y) < 90 && !G.p.out) this.hit(G); }
  draw(g, G) { if (!seen(G, this.x, 300)) return; g.shade = 0; if (this.lit < 1) g.put(this.off, this.x, this.y + 10, { py: 1 }); if (this.lit) g.put(this.on, this.x, this.y + 10, { py: 1, c: rgba(1, 1, 1, this.lit) }); }
}

/** The night: only a round piece of the world can be seen. Near a burning lamp it is wide; in the town every lamp makes it wider for good. */
export class Night {
  constructor(x, y, o = {}) { Object.assign(this, { x, y, t: 0, r: 560, u: 1, deep: false, thick: o.thick || .9, town: o.town, wide: o.wide }); }
  step(h, G) {
    this.t += h; const p = G.p; this.x = p.x; if (this.at !== undefined) { this.r = lerp(this.r, this.wide, 1 - exp(-h * 2.6)); return; } let d = 1e9, n = 0; for (const o of G.things) { if (!(o.lit > 0)) continue; n++; d = min(d, abs(o.x - p.x)); if (o.town) this.town = true; }
    const near = ease(clamp(1 - (d - 260) / 900)), base = this.town ? 480 + 60 * n : 470, r = this.wide || max(G.wall ? 1080 : 0, lerp(base, 1240, near)); this.r = lerp(this.r, r, 1 - exp(-h * 2.6));
    if (this.town && G.things.some(o => o.kind2 === "wick" && o.out)) this.u = max(0, this.u - h * .3); if (this.u <= 0) this.over = true;
  }
  draw(g, G) {
    const r = this.r + (1 - this.u) * 1500, P = g.parts.white, u = P.u + P.du / 2, v = P.v + P.dv / 2, N = 80, X = this.at ?? G.p.x, Y = (this.at === undefined ? G.p.y : this.y) - 140; g.shade = 0; g.lod = 0;
    for (const [k, a] of [[1, .55], [1.16, 1]]) { const c = rgba(.12, .07, .11, this.thick * a * this.u), at = []; g.room(P.t, 2 * N, N * 6); for (let i = 0; i < N; i++) { const b = i / N * 2 * PI, q = r * k * (1 + .014 * sin(b * 4 + this.t * 1.3 + k) + .007 * sin(b * 7 - this.t * 2)); at.push(g.vert(X + cos(b) * q, Y + sin(b) * q, u, v, c), g.vert(X + cos(b) * 3600, Y + sin(b) * 3600, u, v, c)); } for (let i = 0; i < N; i++) { const j = (i + 1) % N; g.quad(at[2 * i], at[2 * i + 1], at[2 * j + 1], at[2 * j]); } }
    for (const o of G.things) { if (!seen(G, o.x) || o.over) continue; if (o.lit === 0 && o.aim) { const b = .75 + .2 * sin(this.t * 4 + o.x); g.put("spark", o.aim[0], o.aim[1], { a: this.t * .6, sx: b, sy: b, c: rgba(1, .86, .50, this.u) }); } else if (o.K && !o.out && !o.gone && abs(o.x - X) > r * .92) { const y = o.y - (o.z || 0) - (o.rad || 60) * 1.75, w = sin(this.t * 2.1 + o.x) > .97 ? .15 : 1; for (const d of [6, 26]) g.put("tiny", o.x + (o.f || 1) * d, y, { sx: .75, sy: .75 * w, c: rgba(1, .86, .50, this.u) }); } }
  }
}

/** Something is said when somebody comes by here. */
export class Tell {
  constructor(x, y, k, duo) { Object.assign(this, { x, y, k, duo }); }
  step(h, G) { if (this.duo && (!["sora", "potter"].every(k => G.team().includes(k)) || G.save.heard?.[this.k])) return; if (abs(G.p.x - this.x) < 130 && abs(G.p.y - this.y) < 120 && free(G)) { this.over = true; if (this.duo) { G.save.heard = { ...G.save.heard, [this.k]: 1 }; G.keep(); G.tale(this.k); } else if (!heard(G, this.k)) { hear(G, this.k); this.k === "house" ? G.film("cups") : G.tale(this.k); } } }
  draw() {}
}

/** Far away the last lamp burns, and somebody thin stands beside it with a long pole. When the hero comes, the light goes out for a moment, and nobody is there any more. */
const PALE = rgba(.84, .85, .90);
export class Glimpse {
  constructor(x, y, k) { Object.assign(this, { x, y, k, t: 0, u: 0, deep: false, castle: k === "seen_p" }); }
  step(h, G) {
    this.t += h; const p = G.p; if (!this.u) { if (abs(p.x - this.x) < 260 && abs(p.y - this.y) < 160 && free(G)) { this.u = .001; G.sound("bell", .5, .5); } return; } const was = this.u, at = s => was < s && this.u >= s; this.u += h;
    if (at(1.5)) { G.sound("suck", 1, .7); G.sound("airSlam", .4, .6); } if (at(3.5)) G.tale(this.k);
  }
  /** Behind the road. His place, his lamp and he: small, because it is far. */
  back(g, G) {
    const x = this.x + 420, y = this.y - 330; if (!seen(G, x, 500)) return; g.shade = 0; const out = this.u > 1.75, S = .52;
    if (this.castle) { g.put("z_wall", x - 150, y + 170, { py: 1, sx: .55, sy: .55, c: PALE }); g.put("z_wall", x + 40, y + 170, { py: 1, sx: -.55, sy: .55, c: PALE }); g.put("p_big", x - 40, y + 162, { py: 0, sx: 1.1, c: PALE }); } else g.put("p_big", x, y, { py: 0, c: PALE });
    const Y = this.castle ? y + 2 : y + 6, L = this.castle ? ["z_fire1", "z_fire0"] : ["k_post1", "k_post"]; g.put(L[+out], x + 95, Y, { py: 1, sx: -S, sy: S, c: out ? PALE : rgba(1, 1, 1) });
    if (this.u < 2.1) g.put(this.u > .9 ? "l_raise" : "l_stand", x - 28, Y, { py: 1, sx: S, sy: S * (1 + .008 * sin(this.t * 2)), c: rgba(.30, .22, .28) });
  }
  draw(g, G) { const k = ease(clamp((this.u - 1.5) / .16)) * (1 - ease(clamp((this.u - 2.3) / .8))); if (!(k > 0)) return; const { l, r, t, b } = G.v, c = rgba(.12, .07, .11, .93 * k); g.shade = 0; g.rows("white", [[l - 60, r + 60, t - 60, c], [l - 60, r + 60, b + 60, c]]); }
}

/** Ounce, the travelling peddler: he stands beside the road, has a word and a bottle for everybody, and goes his way. */
export class Peddler {
  constructor(x, y, k) { Object.assign(this, { x, y, k, t: 0, f: -1, ph: 0, v: 0 }); }
  step(h, G) {
    this.t += h; const p = G.p; if (this.here === undefined) this.here = !G.save.best[AT.market] && !heard(G, this.k); if (!this.here) { this.over = true; return; }
    if (this.told) { if (G.mode !== "play") return; if (!this.gave) { this.gave = 1; drop(G, "flask", this.x - 90 * this.f, this.y - 250); this.f = p.x > this.x ? -1 : 1; } if ((this.w = (this.w || 0) + h) < .5) return; this.v = lerp(this.v, this.f * 250, 1 - exp(-h * 4)); this.x += this.v * h; this.ph += abs(this.v) * h / 92; if (!seen(G, this.x, 300)) this.over = true; return; }
    this.f = sign(p.x - this.x) || this.f; if (abs(p.x - this.x) < 210 && abs(p.y - this.y) < 120 && free(G)) { this.told = true; hear(G, this.k); G.sound("calm", .7); G.tale(this.k); }
  }
  draw(g, G) {
    if (!this.here || !seen(G, this.x, 300)) return; g.shade = 0; const s = sin(this.ph * PI), go = abs(this.v) > 30; g.put(go && s > 0 ? "u_walk" : "u_stand", this.x, this.y + 10 - (go ? 7 * abs(cos(this.ph * PI)) : 0), { py: 1, sx: this.f, sy: 1 + (go ? 0 : .011 * sin(this.t * 2.4)), a: go ? .025 * s : 0 });
    if (!this.told) { const b = 1 + .12 * sin(this.t * 4); g.put("spark", this.x, this.y - 375, { a: this.t, sx: 1.1 * b, sy: 1.1 * b, c: rgba(1, .86, .50) }); }
  }
}
