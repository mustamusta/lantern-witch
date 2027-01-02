// Those who come along: the fox cub, the moth and the piglet. They follow her, help a little, and wait for her at the camp.
import { COUNT, AT, SOLO } from "./stages.js?v=20270103021756"; import { rgba, WHITE } from "./gl.js?v=20270103021756"; import { lerp, clamp, ease, surface } from "./world.js?v=20270103021756"; import { seen, toss, Boar, Moth } from "./things.js?v=20270103021756"; import { NEED } from "./tales.js?v=20270103021756"; import { HEROES, NAMES } from "./heroes.js?v=20270103021756"; import { called, light } from "./play.js?v=20270103021756";
const { sin, cos, abs, min, max, PI, sign, exp, random, hypot } = Math;
/** What each one does: run: how fast; every: seconds between two helps. */
export const PALS = { fen: { run: 980, gap: 185, every: 5.5 }, button: { run: 860, gap: 180, every: 8 }, luma: { gap: 150, every: 28 } };
export class Pal {
  constructor(who, x, y, mode = "walk") { const P = PALS[who]; Object.assign(this, { P, pal: who, x, y, f: 1, v: 0, ph: 0, t: random() * 9, s: 0, mode, idle: 0, wait: who === "luma" ? 8 : 2.5, aim: [x, y - 60], fl: 1 }); if (who === "button") this.o = new Boar(x, y, { k: .52 }); if (who === "luma") this.o = new Moth(x, y); }
  go(m) { this.mode = m; this.s = 0; }
  /** From here to there in one jump. */
  leap(x, y, G, up = 90) { this.a = [this.x, this.y]; this.b = [x, y]; const d = hypot(x - this.x, y - this.y); this.T = clamp(d / 1150, .30, .75); this.up = up + max(0, this.y - y) * .25 + d * .10; this.f = sign(x - this.x) || this.f; this.go("leap"); G.fx.dust(this.x, this.y + 8, -this.f, .5); }
  /** The ground beside her, if she stands on some. */
  beside(G) { const p = G.p; if (!p.ground) return null; const s = surface(G, p.x, p.y - 20); if (!s) return null; const [o, y] = s, x = o.x0 !== undefined ? clamp(p.x - this.P.gap * p.face, min(p.x, o.x0 + 34), max(p.x, o.x1 - 34)) : p.x; return [x, o.at ? o.at(x) : y, o]; }
  step(h, G) {
    this.t += h; this.s += h; this.wait -= h; this.fl = lerp(this.fl, this.f, 1 - exp(-h * 16)); const p = G.p, P = this.P, far = abs(p.x - this.x) + abs(p.y - this.y); this.aim[0] = this.x; this.aim[1] = this.y - 60;
    if (this.stay) { this.v = lerp(this.v, 0, 1 - exp(-h * 8)); this.idle += h; if (abs(p.x - this.x) < 330) this.f = sign(p.x - this.x) || this.f; return; }
    if (this.pal === "luma") return this.fly(h, G);
    if (this.mode === "fear") { if (this.s > 1.3) this.go("look"); return; } if (this.mode === "look") { this.f = sign(p.x - this.x) || this.f; if (this.s > 2.2) { this.go("walk"); this.idle = 0; } return; }
    if (this.mode === "leap") { const u = min(1, this.s / this.T); this.x = lerp(this.a[0], this.b[0], u); this.y = lerp(this.a[1], this.b[1], u) - this.up * 4 * u * (1 - u); this.idle = 0; if (u >= 1) { this.go("walk"); this.v = this.f * 200; G.fx.dust(this.x, this.y + 8, 0, .5); } return; }
    const S = surface(G, this.x, this.y - 20), B = this.beside(G);
    if (far > 1500 || !S || S[1] - this.y > 60) { if (!B) { this.lost = true; return; } if (this.lost || far > 900) { this.x = clamp(p.x - 560 * p.face, B[2].x0 !== undefined ? min(p.x, B[2].x0 + 34) : p.x, B[2].x1 !== undefined ? max(p.x, B[2].x1 - 34) : p.x); this.y = B[1]; G.fx.leaves(this.x, this.y - 40, 4, 160); this.lost = false; this.go("walk"); } else this.leap(B[0], B[1], G); return; }
    this.lost = false; this.y = S[1]; const x0 = (S[0].x0 ?? this.x - 90) + 30, x1 = (S[0].x1 ?? this.x + 90) - 30; let want = B && B[2] === S[0] ? B[0] : clamp(p.x - P.gap * p.face, x0, x1), sp = P.run, foe = null;
    if (this.wait <= 0 && G.mode === "play") for (const o of G.things) if (o.K && !o.out && !o.up && o.hp > .6 && o.mode !== "down" && abs(o.y - this.y) < 60 && abs(o.x - p.x) < 520 && (!foe || abs(o.x - this.x) < abs(foe.x - this.x))) foe = o;
    if (foe && foe.x > x0 && foe.x < x1) { want = foe.x; if (abs(foe.x - this.x) < 104) return this.help(foe, G); }
    else if (B && B[2] !== S[0] && (abs(B[1] - this.y) > 50 || B[0] < x0 || B[0] > x1)) return this.leap(B[0], B[1], G);
    const dx = want - this.x, d = abs(dx), aim = d < 26 ? 0 : sign(dx) * min(sp, 90 + d * 3.4); this.v = lerp(this.v, aim, 1 - exp(-h * 8)); if (abs(this.v) > 30) this.f = sign(this.v); else if (abs(p.x - this.x) > 40) this.f = sign(p.x - this.x);
    this.x = clamp(this.x + this.v * h, min(x0, this.x), max(x1, this.x)); this.ph += abs(this.v) * h / 118; this.idle = abs(this.v) < 40 ? this.idle + h : 0; this.near = G.things.some(o => o.K && !o.out && abs(o.x - this.x) < 560 && abs(o.y - this.y) < 160); if (abs(this.v) > 500 && random() < h * 5) G.fx.dust(this.x - 40 * this.f, this.y + 8, -this.f, .35);
  }
  /** A bite, or a head against the knees. It never ends a fight; that weight stays with her. */
  help(o, G) {
    this.wait = this.P.every; const f = sign(o.x - this.x) || this.f, fox = this.pal === "fen"; o.hp = max(.5, o.hp - (fox ? .8 : 1.2) * G.force); o.seen = 3; o.pop = .16; G.air.free(.5, o); G.fx.air(this.x + f * 60, this.y - 70, .7); G.shake(2); G.sound(fox ? "flesh" : "airHit", .6, 1.2);
    if (fox) { G.fx.blood(G, o.x - f * 30, o.y - 60, f, .5); if (o.mode !== "guard" || !o.K.poise) { o.go("hit"); o.stun = .6; o.v = f * 170; } } else if (o.K.poise) { o.poise -= 2; o.go("hit"); o.stun = .5; o.v = f * 260; } else { o.go("air"); o.j = 0; toss(o, f * 330, -640); o.vr = f * 4; }
    const B = this.beside(G); if (B) this.leap(B[0], B[1], G, 130); else this.leap(this.x - f * 240, this.y, G, 130);
  }
  fly(h, G) {
    const p = G.p, o = this.o, x = p.x - this.P.gap * p.face, y = p.y - 330, d = hypot(x - this.x, y - this.y); if (d > 1500) { this.x = x - 700 * p.face; this.y = y - 200; } const k = 1 - exp(-h * (d > 420 ? 5 : 2.6)), ox = this.x; this.x = lerp(this.x, x + 34 * sin(this.t * .9), k); this.y = lerp(this.y, y + 24 * sin(this.t * 1.7), k); this.v = (this.x - ox) / max(h, .001); this.f = abs(this.v) > 60 ? sign(this.v) : p.face;
    if (this.wait <= 0 && G.mode === "play" && p.hp < p.max * .8 && !p.out) { this.wait = this.P.every; p.heal(G, 14); G.sound("chime", .9, 1.2); G.fx.stars(p.x, p.y - 160, 10, 240); G.fx.stars(this.x, this.y + 60, 6, 160); }
  }
  /** Bent a little by winds; nothing hurts them. */
  draw(g, G) {
    if (this.lost || !seen(G, this.x)) return; g.shade = 0; const { t, f } = this, X = this.x, v = abs(this.v), leap = this.mode === "leap";
    if (this.o) { const o = this.o; if (this.pal === "luma") { Object.assign(o, { x: X, y: this.y, t, f, vx: this.v, fr: 0, ride: false, sw: clamp(-this.v * .0005, -.4, .4) + .06 * sin(t * 2) }); g.turn(X, this.y, X, this.y, 0, .62); o.draw(g, G); g.turn(); } else { Object.assign(o, { x: X, y: this.y, t, f, v: leap ? 420 : this.v, ph: leap ? o.ph + .02 : this.ph * .62, mode: "walk", seen: 0 }); o.draw(g, G); g.turn(); } return; }
    let n = "stand", dy = 0, a = 0, sy = 1 + .012 * sin(t * 3.1); if (this.mode === "fear") { n = "fear"; sy = 1 + .02 * sin(t * 30); } else if (this.mode === "look") n = this.s < 1 ? "stand" : "sit"; else if (leap) { const u = this.s / this.T; n = "jump"; a = f * lerp(-.12, .85, ease(u)); dy = -20; }
    else if (v > 210) { const c = sin(this.ph * PI * 1.25); n = c > 0 ? "run2" : "run1"; dy = -abs(c) * 11; a = f * .05 * c; } else if (v > 34) { n = sin(this.ph * PI * 2.4) > 0 ? "trot" : "stand"; dy = -4 * abs(sin(this.ph * PI * 2.4)); } else if (this.near) n = "threat"; else if (this.idle > 13) { n = "sleep"; sy = 1 + .022 * sin(t * 1.7); } else if (this.idle > 2) n = "sit";
    g.put("f_" + n, X, this.y + 9 + dy, { py: leap ? .7 : 1, a, sx: abs(this.fl) < .25 ? .25 * f : this.fl, sy });
  }
}
/** A cage with someone in it. Two winds break the lock, but not while its guards are still standing. */
export class Cage {
  constructor(x, y, o) { Object.assign(this, { x, y, who: o.who, t: 0, open: 0, hits: 0, sh: 0, sv: 0, rad: 105, aim: [x, y - 110], pal: null }); }
  guards(G) { return G.things.some(o => o.K && !o.out && abs(o.x - this.x) < 1000 && abs(o.y - this.y) < 200); }
  air(w, G) {
    this.sv += w.f * 3; if (this.open) return false; G.sound("cage", .8, 1.1); G.fx.bits(G, this.x, this.y - 110, 2, 330, "chip"); if (this.guards(G)) return true; if (++this.hits < 2) return true;
    this.open = .001; G.sound("break", 1); G.stop = .08; G.shake(7); G.fx.bits(G, this.x + 50, this.y - 110, 8, 520, "chip", w.f * 200); G.fx.stars(this.x, this.y - 110, 9, 260); this.empty = true;
    { const q = this.pal = new Pal(this.who, this.x, this.y, "fear"); G.things.push(q); G.save.pals = { ...G.save.pals, [this.who]: 1 }; G.save.with = this.who; G.keep(); G.later(2.6, () => { G.sound("calm"); G.say("fen"); }); } return true;
  }
  step(h, G) { this.t += h; this.sv += (-this.sh * 160 - this.sv * 7) * h; this.sh += this.sv * h; if (this.open) this.open += h; else if (!this.said && abs(G.p.x - this.x) < 420 && !this.guards(G)) { this.said = true; G.say("cage"); } }
  draw(g, G) { if (!seen(G, this.x)) return; g.shade = 0; const Y = this.y + 9, a = this.sh * .05; if (!this.empty) g.put("f_fear", this.x - 4, Y - 24, { py: 1, sx: .86, sy: .86 + .012 * sin(this.t * 26) }); g.put(this.empty ? "cageopen" : "cage", this.x + (this.empty ? 20 : 0), Y, { py: 1, a }); }
}
// ---------- the camp
/** Someone at the camp: words when she comes near, and the wish to come along. at: how the one stands there. */
const have = (who, S, G) => { const free = G.free; return who === "trace" ? !!G.solo : who === "board" ? !G.solo : who === "ferry" ? !G.solo && (G.free || !!S.plays?.boat) : G.solo && G.solo !== "sora" && !["kettle", "lamp", "sign"].includes(who) ? false : free || (who === "fen" ? !!S.pals?.fen : who === "luma" ? !!S.best[AT.moths] : who === "button" ? !!S.best[AT.boar] : who === "girl" ? !!S.best[AT.dark] : true); };
export class Friend {
  /** As long as he walks alone, the camp talks to him apart from her. */
  key(G) { return this.topic + ({ potter: "_p", spark: "_t", narin: "_n" }[G.solo] || ""); } get topic() { const G = window.G, k = this.who; return G.solo ? k : k === "ferry" && G.hero === "rime" ? "rim_ferry" : G.save.gone === 1 && (k === "lamp" || k === "kettle") ? k + "gone" : k; }
  /** The next talk: which one, and whether it is new. done: how many stages are bright (while one walks alone: of the own ones). */
  talkAt(G) { const N = NEED[this.topic], done = G.free ? COUNT : Object.keys(G.save.best).filter(k => !G.solo || SOLO[k] === G.solo).length, n = G.save.talk?.[this.key(G)] || 0, open = N.filter(k => k <= done).length; return { i: min(n, max(open, 1) - 1), fresh: n < open }; }
  constructor(who, x, y) { Object.assign(this, { who, x, y, hx: x, t: 0, talk: true, r: 150 }); if (PALS[who]) { this.q = new Pal(who, x, who === "luma" ? y - 330 : y); this.q.stay = true; this.q.idle = 3; if (who === "luma") this.hy = y - 330; } }
  step(h, G) { this.t += h; if (this.here === undefined) { this.here = have(this.who, G.save, G); if (this.who === "ferry" && G.save.talk?.ferry > 1) this.x += 50; } if (!this.here) return; if (G.stage) { const q = this.q; if (q) { q.t += h; q.idle += h; } return; } if (NEED[this.who]) this.fresh = this.who === "ferry" && called(G) || this.talkAt(G).fresh; const q = this.q; if (!q) return; const go = G.save.with === this.who; if (q.stay && go) { q.stay = false; q.go("walk"); } else if (!q.stay && !go) { const d = this.hx - q.x; if (abs(d) < 24 || this.who === "luma") q.stay = true; else { q.f = sign(d); q.v = lerp(q.v, q.f * 330, 1 - exp(-h * 6)); q.x += q.v * h; q.ph += abs(q.v) * h / 118; q.t += h; q.fl = q.f; q.mode = "walk"; q.idle = 0; this.x = q.x; return; } }
    q.step(h, G); if (q.stay && this.hy) { q.x = lerp(q.x, this.hx, 1 - exp(-h * 2)); q.y = lerp(q.y, this.hy + 16 * sin(this.t * 1.4), 1 - exp(-h * 2)); } this.x = q.x; }
  get top() { return this.who === "luma" ? this.q.y - 60 : this.y - ({ kettle: 250, fen: 165, button: 150, lamp: 390, sign: 330, board: 330, trace: 330, girl: 290, ferry: 315 }[this.who] || 200); }
  draw(g, G) { if (!this.here) return; this.q?.draw(g, G); if (!G.stage && seen(G, this.x, 300)) { g.shade = 0; if (this.who === "ferry") g.put("ferry", this.x, this.y + 10, { py: 1, sx: G.p.x < this.x ? -1 : 1, sy: 1 + .009 * sin(this.t * 2) }); if (this.who === "lamp" && !G.solo && G.save.gone !== 1) light(g, this.x + 146, this.y, this.t); } if (this.fresh && G.mode === "play") { g.shade = 0; const b = 1 + .12 * sin(this.t * 4); g.put("spark", this.x, this.top - 26, { a: this.t, sx: 1.1 * b, sy: 1.1 * b, c: rgba(1, .86, .50) }); } }
}
/** The hero who is not being played: stands by the fire, looks at whoever comes, and may take over. */
export class Mate extends Friend {
  constructor(x, y, n = 0) { super("mate", x, y); this.r = 130; this.n = n; }
  get top() { return this.y - (HEROES[this.is]?.top || 300); }
  /** Each two of them have their own talks. */
  get topic() { const L = [this.is, window.G.hero], S = window.G.save; if (S.bowl && L.includes("rime")) { const k = `aft${S.bowl === 1 ? "a" : "b"}_${L.find(k => k !== "rime")}`; if ((S.talk?.[k] || 0) < NEED[k].length) return k; } return L.includes("rime") ? "rim_" + L.find(k => k !== "rime") : L.includes("narin") ? "nar_" + L.find(k => k !== "narin") : L.includes("spark") ? "tri_" + L.find(k => k !== "spark") : "mate"; }
  step(h, G) { const k = NAMES.filter(k => k !== G.hero && G.there(k))[this.n], p = G.p; if (!k || G.stage) { this.here = false; return; } if (this.is !== k) { this.is = k; this.x = k === "rime" && G.save.bowl === 1 ? 1430 : this.hx; this.H = new HEROES[k].H(); Object.assign(this.H, { x: this.x, y: this.y + 8, face: -1, turn: -1, ground: this.y + 14 }); this.H.settle(); } this.here = true; super.step(h, G);
    const H = this.H, d = p.x - this.x; if (abs(d) > 40 && abs(d) < 420) H.face = sign(d); H.wind = [-14 + G.gust, 0]; H.shadeK = p.H.shadeK; H.step(h); }
  draw(g, G) { if (G.stage || !this.here) return; if (this.H && seen(G, this.x, 300)) this.H.draw(g); super.draw(g, G); }
}
/** Things of the camp that only stand there. */
export class Prop { constructor(x, y, n, f = 1) { Object.assign(this, { x, y, n, f }); } step() {} draw(g, G) { if (!seen(G, this.x, 400)) return; g.shade = 0; g.put(this.n, this.x, this.y + 10, { py: 1, sx: this.f }); } }
/** The girl who does not wake up, and beside her, from the third stage on, her father. When her breath has come home she sits and holds her bird. */
export class Girl extends Friend {
  constructor(x, y) { super("girl", x, y); this.r = 170; }
  draw(g, G) {
    if (this.here && seen(G, this.x, 500)) { g.shade = 0; const S = G.save.best, up = G.free || S[AT.jars], t = this.t, Y = this.y + 10, b = .5 + .5 * sin(t * 1.5), dad = G.free || S[AT.ropes];
      if (dad) g.put(up ? "v_stand" : "v_kneel", this.x + 205, Y, { py: 1, sx: -.94, sy: .94 * (1 + .009 * sin(t * 1.9)) }); g.put(up ? "g_up" : "g_bed", this.x, Y, { py: 1, sy: 1 + (up ? .008 : .014) * b });
      if (!up) { const u = (t * .24) % 1; if (u < .8) g.put("tiny", this.x - 70 + 16 * sin(u * 7), this.y - 150 - 70 * u, { sx: .7, sy: .7, c: rgba(1, .97, .88, .8 * (1 - u / .8)) }); } }
    super.draw(g, G);
  }
}
/** The camp fire: the flame is alive, sparks go up; a wind makes it roar. */
export class Fire {
  constructor(x, y) { Object.assign(this, { x, y, t: 0, k: 1, rad: 70, aim: [x, y - 60] }); } air(w, G) { this.k = 2; if (!this.hot) { G.sound("puff", .5, 1); return true; } return "fire"; }
  step(h, G) { this.t += h; this.k = lerp(this.k, 1, 1 - exp(-h * 1.6)); if (random() < h * 5 * this.k * this.k) G.fx.add({ n: "tiny", x: this.x + (random() - .5) * 40, y: this.y - 90, vx: (random() - .5) * 60, vy: -130 - 120 * random(), sway: 1, s: .35 + .35 * random(), life: 1.5, vr: 2, end: 1, c: rgba(1, .72, .36) }); }
  draw(g, G) { if (!seen(G, this.x, 400)) return; g.shade = 0; const { t, k } = this; g.grid("fire", 6, 10, (u, v, o) => { const P = g.parts.fire, w = P.w - 2 * P.m, h = P.h - 2 * P.m, q = clamp((.46 - v) / .46), m = q * clamp((.24 - abs(u - .52)) / .08); o[0] = this.x + (u - .5) * w + m * q * (9 * sin(t * 9 - v * 9) + 5 * sin(t * 14.3)) * k; o[1] = this.y + 12 - (1 - v) * h - m * h * .20 * ((k - 1) * 1.6 + .30 * sin(t * 11) + .18 * sin(t * 17)); }); }
}
