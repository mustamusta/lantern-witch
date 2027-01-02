// How the third and the fourth one come to the others, on the road.
import { FEET } from "./world.js?v=20270103021756"; import { seen } from "./things.js?v=20270103021756"; import { Fighter } from "./fight.js?v=20270103021756";
const { abs, min, random } = Math;

/** Tria (spark): she stands in the rain and laughs, and everybody around her falls down. The two who hear it come running, and from then on they are three.
 * Narin: six stand around her. She bows, and then she is behind them, one after the other. */
export class Join {
  constructor(x, y, k = "spark") { Object.assign(this, { k, x, y, t: 0, u: 0, at: 0, n: 0 }); }
  step(h, G) {
    this.t += h; this.u += h; const p = G.p, C = G.crew[this.k], V = C.air, rain = this.k === "spark", play = G.mode === "play", far = abs(p.x - this.x); if (this.at > 3) return; if (!this.H) { const H = this.H = new C.H.constructor(); Object.assign(H, { x: this.x, y: this.y + FEET - 5, face: -1, turn: -1, ground: this.y + FEET + 6, joy: rain ? 1 : 0 }); H.settle(); for (let i = 0; i < (rain ? 5 : 6); i++) { const o = new Fighter(this.x + [-330, -190, 200, 330, 450, -450][i], this.y, { kind: i % 2 ? "cutter" : "imp" }); o.soft = true; o.cool = 99; G.things.push(o); (this.mob ||= []).push(o); } }
    const H = this.H; H.step(h); if (this.at < 2) for (const o of this.mob) { const d = o.x - (o.ring ??= o.x); if (abs(d) > 60) { o.x = o.ring + 60 * Math.sign(d); o.vx = 0; } } if (rain && this.at < 3 && play && random() < h * (far < 1500 ? 1.6 : .5)) V.sky(G, this.x + (random() - .5) * 1500, this.y + 8, .8, { soft: true });
    if (this.at === 0) { if (far < 1500 && p.ground && play) { this.at = 1; this.u = 0; rain ? G.tale("th0") : G.film("after", 0, 4); } }
    else if (this.at === 1) { if (!play) this.u = 0; else if (far < 760 || this.u > 4) { this.at = 2; this.u = 0; if (!rain) H.magic("bow"); } }
    else if (this.at === 2) { if (this.n < this.mob.length) { if (!rain) this.dance(h, G, V); else if (this.u > .32) { this.u = 0; const o = this.mob[this.n++]; H.face = o.x < this.x ? -1 : 1; H.magic(this.n % 2 ? "down" : "up"); V.sky(G, o.x, o.y + 8, 1.3, {}); o.volt = 1; o.char = 1; o.hp = 0; o.air({ k: "down", f: H.face, fx: 300 * H.face, fy: -500, power: 3, who: {} }, G); G.shake(9); } } else if (this.u > 1.3 && far < 620 && p.ground && play) { this.at = 3; H.face = p.x < this.x ? -1 : 1; p.face = -H.face; rain ? G.tale("th1") : G.film("after", 4); } }
    else if (play) { this.at = 4; G.joined = this.k; G.part(null); G.fx.stars(H.x, this.y - 170, 16, 360); G.turn(this.k); this.over = true; }
  }
  /** One long step to the next guest: she stands behind him before he falls. */
  dance(h, G, V) {
    const H = this.H, o = this.mob[this.n]; if (!this.go) { if (this.u < (this.n ? .16 : .9)) return; const f = o.x < H.x ? -1 : 1; this.go = { a: H.x, b: o.x + f * 120, f, t: 0 }; H.face = f; H.magic(["side", "arc", "low"][this.n % 3]); G.sound("airDash", .8, 1.3); }
    const q = this.go; q.t += h; const u = min(1, q.t / .2); H.x = q.a + (q.b - q.a) * u * (2 - u); if (u < 1) return;
    this.go = null; this.u = 0; this.n++; V.column(G, o.x, o.y, 260, .8); V.embers(G, o.x, o.y - 120, 10, 420); o.burn = 1; o.hp = 0; o.air({ k: "up", f: q.f, fx: 260 * q.f, fy: -620, power: 3, who: {} }, G); G.shake(7); G.stop = .05;
  }
  draw(g, G) { if (this.H && this.at < 4 && seen(G, this.x, 300)) { g.shade = 0; this.H.draw(g); } }
}
