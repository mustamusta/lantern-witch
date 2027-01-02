// The small plays at the camp: how the ice thief comes, goes and comes back, and what the ferrywoman has to do with it. The words are in plays.js.
// One visit to the camp, one play at most; each of them only once (save.plays). save.gone: 1 she is away with the lamp, 2 she has brought it back. save.bowl: where the player put her bowl, 1 with the others, 2 out at the edge.
// With "?all&play=caught" (any key of ACTS) the plays run from that one on.
import { FEET, lerp, clamp } from "./world.js?v=20270103021756"; import { Night } from "./night.js?v=20270103021756"; import { Fighter } from "./fight.js?v=20270103021756"; import { HEROES, NAMES } from "./heroes.js?v=20270103021756"; import { COUNT, AT } from "./stages.js?v=20270103021756"; import { PLAYS } from "./plays.js?v=20270103021756"; import { lang } from "./words.js?v=20270103021756"; import { rgba } from "./gl.js?v=20270103021756"; import { ui } from "./ui.js?v=20270103021756"; import { Pool } from "./water.js?v=20270103021756";
const { sin, cos, abs, min, max, sign, exp, PI, random } = Math, hud = document.getElementById("hud");
const TENT = 624, LAMP = 770, KETTLE = 1261, FIRE = 1560;

/** One who plays along: a hero's own puppet, or a picture (the ferrywoman, Ounce). */
class Actor {
  constructor(k, x, y, f = -1) { Object.assign(this, { k, x, y, f, to: x, sp: 0, v: 0, ph: 0, t: random() * 5 }); if (HEROES[k]) { const H = this.H = new HEROES[k].H(); Object.assign(H, { x, y: y + 8, face: f, turn: f, ground: y + 14, wind: [-14, 0] }); H.settle(); H.step(.016); } }
  go(x, v = 250) { this.to = x; this.sp = v; }
  get there() { return abs(this.to - this.x) < 3; }
  step(h, G) {
    this.t += h; const d = this.to - this.x, v = this.there ? 0 : sign(d) * min(this.sp, 60 + abs(d) * 4); this.v = v; this.x += abs(v * h) > abs(d) ? d : v * h; if (v) this.f = sign(v); this.ph += abs(v) * h / 92; const H = this.H; if (!H) return;
    H.x = this.x; H.vx = v; H.face = this.f; H.wind = [-14 + G.gust, 0]; H.shadeK = G.p.H.shadeK; H.set(v ? "move" : "idle", .12); H.step(h);
  }
  draw(g) { if (this.H) return this.H.draw(g); g.shade = 0; const s = sin(this.ph * PI), go = this.v !== 0, n = this.k === "ferry" ? "ferry" : go && s > 0 ? "u_walk" : "u_stand"; g.put(n, this.x, this.y + 10 - (go ? 6 * abs(cos(this.ph * PI)) : 0), { py: 1, sx: this.f, sy: 1 + (go ? 0 : .009 * sin(this.t * 2)), a: go ? .022 * s : 0 }); }
}

/** What happens, in order. yield a number: so many seconds; yield a function: until it is true. */
const ACTS = {
  wash: { at: AT.ropes, *run(s) {
    const { A } = s; s.look(1000); s.cast("potter", 1390); s.tracks = true; yield 1; yield* s.say("wash", 0, 4);
    yield* s.cut(() => { s.tracks = false; s.night(1400, 330, .9); A.potter.f = -1; s.cast("ferry", 60, 1); });
    A.ferry.go(880, 300); yield () => A.ferry.there; yield .7; A.ferry.go(-80, 300); yield 1.1; s.cast("rime", 2080, -1).go(1480, 270); yield () => A.rime.there; yield .8; s.G.sound("lantern", .25, 1.6); A.rime.go(2100, 330); yield 1; A.potter.f = 1; yield 1.2; A.potter.f = -1; yield .5;
    yield* s.cut(() => { s.dim = null; s.tracks = true; delete A.ferry; delete A.rime; }); yield* s.say("wash", 4); } },
  boat: { at: AT.moths, *run(s) {
    const { A } = s; s.look(1000); s.cast("sora", 1180); s.cast("potter", 1400); s.cast("ferry", 40, 1).go(800, 260); s.cast("spark", -60, 1).go(960, 275); s.wet = A.spark; yield () => A.ferry.there && A.spark.there; yield* s.say("boat0"); yield* s.say("boat1"); A.spark.go(1660, 420); yield 1; yield* s.say("boat2"); } },
  caught: { at: AT.boar, *run(s) {
    const { A, G } = s; s.look(900); s.lamp = { x: LAMP, y: 0 }; s.night(LAMP, 250, .93); yield .8; yield* s.say("caught0"); const R = s.cast("rime", 60, 1); R.go(700, 150); yield () => R.there; yield* s.say("caught1"); s.lamp.in = R; G.sound("lantern", .3, 1.3); yield .8; R.f = -1; yield .7;
    s.lamp.deep = 1; G.sound("breath", .8, .8); yield 1.3; yield* s.say("caught2", 0, 1); yield .5; yield* s.say("caught2", 1); yield .4; yield* s.say("caught3"); yield .5;
    G.sound("lantern", .9, 1); s.dim.wide = 1250; for (const [k, x, v] of [["potter", 1090, 620], ["sora", 880, 560], ["spark", 1270, 700], ["narin", 1440, 460]]) s.cast(k, x + 760, -1).go(x, v); yield () => ["potter", "sora", "spark"].every(k => A[k].there); R.f = 1; yield .3;
    yield* s.say("caught4"); yield* s.say("caught5", 0, 1); s.lamp.in = A.sora; yield* s.say("caught5", 1); yield* s.say("caught6"); yield* s.say("caught7"); },
    end(G) { const P = G.save.party; if (P && P.length < 4 && !P.includes("rime")) G.save.party = [...P, "rime"]; } },
  fish: { at: AT.flowers, *run(s) {
    const { A, G } = s; s.look(1300); s.night(FIRE - 60, 900, .5); s.cast("potter", 1390, 1); s.cast("rime", 1740, -1); yield 1; yield* s.say("fish0", 0, 1); s.bowls = [1650]; G.sound("land", .3, 1.6); yield* s.say("fish0", 1);
    yield* s.cut(() => { delete A.potter; s.cast("ferry", 500, 1).go(1290, 300); }); yield () => A.ferry.there; yield* s.say("fish1"); yield .5; G.sound("crack", .8, 1.1); G.shake(3); yield .5; yield* s.say("fish2"); yield* s.say("fish3"); A.ferry.go(150, 330); yield 1.6; yield* s.say("fish4"); } },
  gone: { at: AT.jars, *run(s) {
    const { A, G } = s; s.look(1350); s.night(FIRE - 40, 1000, .5); s.cast("rime", 1060, 1); s.cast("sora", 1240, -1); s.cast("spark", 1420, -1); s.cast("narin", 1720, -1); s.cast("potter", 1860, -1); s.lamp = { x: 0, y: 0, in: A.sora }; s.dance = [A.narin, A.spark]; yield 1; yield* s.say("gone0", 0, 3); s.lamp.in = A.rime; yield* s.say("gone0", 3); A.sora.go(1560, 300); s.dance.push(A.sora); yield 2.2; A.rime.f = -1; yield .9; A.rime.go(-100, 420); yield () => A.rime.there; s.dance = []; A.sora.f = -1; A.sora.go(1380, 260); yield .8; yield* s.say("gone1", 0, 2); A.spark.f = -1; yield .8; yield* s.say("gone1", 2);
    yield* s.cut(() => { for (const k in A) delete A[k]; s.only = true; s.look(1300); s.props = [["k_shelf", 1750], ["k_stall", 830], ["k_scale", 1330]]; s.cast("ounce", 1580, -1); s.lamp.in = s.cast("rime", 1030, 1); s.night(1310, 470, .95); }); yield .8;
    yield* s.say("gone2"); s.lamp.in = null; s.lamp.x = 1216; s.lamp.y = -176; G.sound("lantern", .5, .8); yield .9; yield* s.say("gone3"); yield* s.say("gone4", 0, 1); s.lamp.hold = true; s.dim.wide = 250; G.sound("suck", .5, .8); yield 1.6; yield* s.say("gone4", 1); yield 1; s.lamp.hold = false; s.lamp.deep = 1; G.sound("breath", .9, .8); s.dim.wide = 470; yield 1.5; yield* s.say("gone5"); s.lamp.in = A.rime; yield .6; yield* s.say("gone6", 0, 2); A.rime.f = -1; s.eyes = true; G.sound("suck", .6, .6); yield 1.1; yield* s.say("gone6", 2); },
    end(G) { G.save.gone = 1; } },
  bowl: { at: AT.market, ok: S => S.gone === 2, *run(s) {
    const { A, G } = s; s.look(1200); s.night(FIRE - 140, 820, .55); s.cast("sora", 1240, -1); s.cast("potter", 1420, -1); s.cast("spark", 1700, -1); s.cast("narin", 1830, -1); s.lamp = { x: 0, y: 0, in: A.sora }; s.bowls = [1290, 1660, 1770, 1890]; s.cast("rime", 60, 1).go(760, 200); yield () => A.rime.there; yield .5; yield* s.say("bowl0"); yield* s.say("bowl1");
    let n = 0; ui.choose("bowlq", PLAYS[lang.now].bowl, G, k => n = k); yield () => n; G.save.bowl = n; G.sound("land", .3, 1.6); if (n === 1) { s.bowls.push(1510); yield .5; A.rime.go(1560, 260); yield () => A.rime.there; A.rime.f = -1; } else { s.bowls.push(640); yield .5; A.rime.go(560, 200); yield () => A.rime.there; } yield .6; yield* s.say(n === 1 ? "bowla" : "bowlb"); A.narin.go(A.spark.x + 75, 300); yield .6; yield* s.say("bowl2"); } },
  river: { at: AT.market, call: true, *run(s) {
    const { A, G } = s; s.look(800); s.night(330, 480, .8); s.cast("ferry", 190, 1); s.cast("rime", 470, -1); s.bowls = [330, 372]; s.pool = new Pool(330, s.y, 190); yield 1; G.sound("splash", .25, 1.2); yield* s.say("spoon0", 0, 5); G.sound("splash", .3, 1); yield .8; yield* s.say("spoon0", 5); yield* s.say("spoon1", 0, 1); s.bottle = true; G.sound("chime", .4, .8); yield* s.say("spoon1", 1); yield .6; G.sound("crack", .4, 1.9); yield* s.say("spoon2"); yield 1.1; yield* s.say("spoon3");
    yield* s.cut(() => { s.dim = null; s.bottle = false; s.bowls = [260, 430]; A.rime.x = A.rime.to = 380; A.rime.f = 1; s.cast("potter", 980, -1); s.cast("narin", 1120, -1); }); yield 1; yield* s.say("spoon4", 0, 1); A.narin.go(1900, 300); A.potter.go(1760, 290); yield 1.6; A.rime.f = -1; yield* s.say("spoon4", 1); } },
};
const ORDER = Object.keys(ACTS);

export class Play {
  constructor(key, G) { Object.assign(this, { key, G, A: {}, t: 0, deep: false, x: G.p.x, y: G.lands[0].y, wait: 0 }); this.it = ACTS[key].run(this); }
  cast(k, x, f = -1) { return this.A[k] = new Actor(k, x, this.y, f); }
  /** Where the camera stands. */
  look(x) { const p = this.G.p; p.place(x, this.y, 1); this.G.look(true); }
  night(at, wide, thick) { this.dim = Object.assign(new Night(at, this.y, { wide, thick }), { at, r: wide }); }
  *say(k, from = 0, to) { ui.scene(k, this.G, from, to); yield () => this.G.mode !== "talk"; }
  *cut(f) { ui.dark(true); yield .42; f(); ui.dark(false); yield .5; }
  step(h, G) {
    this.t += h; this.x = G.p.x; for (const k in this.A) this.A[k].step(h, G); this.dim?.step(h, G); this.pool?.step(h, G); for (const [i, a] of (this.dance || []).entries()) { const u = this.t * 1.6 + i; if (a.there) { a.go(a.x + 74 * sign(sin(u)) * (i % 2 ? 1 : -1), 210); if (random() < .3) a.H.magic("whirl"); } }
    const L = this.lamp; if (L) { const o = L.in, k = 1 - exp(-h * 7), x = o ? o.x + 62 * o.f : L.x, y = o ? -128 : L.y; L.px = lerp(L.px ?? x, x, k); L.py = lerp(L.py ?? y, y, k); if (!L.hold) L.b = (L.b || 0) + h; L.deep = max(0, (L.deep || 0) - h * .4); }
    if (this.wet && random() < h * 7) G.fx.add({ n: "drop1", x: this.wet.x + (random() - .5) * 90, y: this.y - 60 - 170 * random(), vy: 120, s: .45, life: .5, end: 1 });
    if (this.done) return; const w = this.wait; if (typeof w === "function" ? !w() : (this.wait -= h) > 0) return; const n = this.it.next(); if (!n.done) { this.wait = n.value; return; } this.done = true; finish(G, this.key);
  }
  draw(g, G) {
    const Y = this.y + 10; g.shade = 0; if (this.dim) { const { l, r, t, b } = G.v, c = rgba(.13, .08, .24, .42); g.rows("white", [[l - 60, r + 60, t - 60, c], [l - 60, r + 60, b + 60, c]]); } for (const [n, x] of this.props || []) g.put(n, x, Y, { py: 1 });
    this.pool?.draw(g, G); g.shade = 0; if (this.tracks) for (let i = 0; i < 9; i++) { g.put("drop2", 130 + i * 92, Y + 5 + 9 * (i % 2), { sx: .62, sy: .72 }); if (i < 6) g.put("r_ice4", 1460 + i * 92, Y + 3 + 9 * (i % 2), { sx: 2, sy: 1.7 }); }
    for (const x of this.bowls || []) g.put("n_bowl", x, Y, { py: 1, sx: .8, sy: .8 }); for (const k in this.A) this.A[k].draw(g); g.shade = 0; if (this.bottle) g.put("k_bottle", 262, this.y - 150, { a: .05 * sin(this.t * 1.6), sx: .6, sy: .6, c: rgba(.45, .95, .62) });
    const L = this.lamp; if (L) light(g, L.px ?? L.x, this.y + (L.py ?? L.y), L.b || 0, L.hold ? 0 : 1 + 2.5 * (L.deep || 0)); this.dim?.draw(g, G);
    if (this.eyes) for (let i = 0; i < 9; i++) { const a = PI * (1.06 + .11 * i), x = 1310 + cos(a) * 690, y = this.y - 130 + sin(a) * 60 * (i % 3); for (const d of [0, 20]) g.put("tiny", x + d, y, { sx: .8, sy: sin(this.t * 2 + i * 2) > .96 ? .1 : .8, c: rgba(1, .86, .50) }); }
  }
}
/** Her brother's lamp: it breathes, in and out. */
export const light = (g, x, y, t, k = 1) => { const b = 1 + .05 * k * sin(t * 1.5); g.shade = 0; g.put("lanternOn", x, y + 10, { py: 1, sx: b, sy: b }); };

const free = (G, k) => G.free && new URLSearchParams(location.search).get("play") === k;
/** With a link: everything before that play has been seen. Without one, the test game knows no runaway. */
export function prepare(G) { if (!G.free) return; const k = new URLSearchParams(location.search).get("play"), i = ORDER.indexOf(k), S = G.save; if (i < 0) { if (S.gone === 1) S.gone = 0; G.still = true; return; } S.plays = Object.fromEntries(ORDER.slice(0, i).map(k => [k, 1])); S.gone = i > 4 ? 2 : 0; if (i < 6) S.bowl = 0; else S.bowl ||= 1; }
/** Is there one for this visit? */
const due = (G, k) => { const o = ACTS[k], S = G.save; return !S.plays?.[k] && (G.free ? !G.still : !!S.best[o.at]) && (!o.ok || o.ok(S)); };
export function begin(G, k) {
  if (!k) { if (!G.camp || G.solo || G.rested) { G.rested = false; return; } k = ORDER.find(k => !G.save.plays?.[k]); if (!k || ACTS[k].call || !due(G, k)) return; }
  const o = G.stage = new Play(k, G); G.things.push(o); G.mode = "act"; G.p.vx = 0; G.hand.clear(); ui.near(null, G); hud.style.visibility = "hidden"; o.step(0, G);
}
/** The ferrywoman has something to show: once the bowl stands somewhere. */
export const called = G => !G.solo && !!G.save.plays?.bowl && due(G, "river");
function finish(G, k) { ui.dark(true); setTimeout(() => { if (k === "river" && G.save.seen?.ninth !== 2) { ui.dark(false); return ui.ninth(G, () => finish(G, k)); } G.save.plays = { ...G.save.plays, [k]: 1 }; ACTS[k].end?.(G); G.keep(); G.rested = true; G.open(COUNT); if (k === "caught") ui.big(ui.nameOf("rime")); if (k === "bowl") begin(G, "river"); }, 420); }
export const clear = G => { G.stage = null; hud.style.visibility = ""; };

/** The market without the lamp: much darker, and a little before Ounce the lights around them are eyes. Then somebody comes back. */
export class Back {
  constructor(x, y) { Object.assign(this, { x, y, t: 0, u: 0, at: 0, n: 0, deep: false }); }
  get on() { return window.G.save.gone === 1; }
  step(h, G) {
    if (!this.on) { this.over = true; return; } const p = G.p, play = G.mode === "play", C = G.crew; this.t += h; this.u += h; if (!play && this.at !== 4) this.u = 0; const H = this.A?.H; if (this.A) this.A.step(h, G);
    if (this.at > 0) for (const o of this.mob) if (!o.out) { o.cool = 99; const d = o.x - o.ring; if (abs(d) > 50) { o.x = o.ring + 50 * sign(d); o.vx = 0; } }
    if (this.at === 0) { if (play && p.x > this.x - 260 && p.ground && !G.wall && !p.out) { this.at = 1; this.u = 0; this.px = p.x; p.vx = 0; G.night.wide = 330; G.sound("suck", .9, .6); this.mob = [-640, -520, -410, 420, 530, 650].map((d, i) => { const o = new Fighter(p.x + d, this.y, { kind: i % 2 ? "masked" : "imp" }); Object.assign(o, { soft: true, cool: 99, ring: o.x }); G.things.push(o); return o; }); } }
    else if (this.at === 1) { if (this.u > 1.6) { this.at = 2; this.A = new Actor("rime", p.x + 1150, this.y, -1); this.A.go(p.x + 190, 900); this.lamp = true; G.sound("airDash", .8, 1.2); } }
    else if (this.at === 2) { if (this.A.there && p.ground && play) { this.at = 3; this.u = 0; p.face = 1; G.tale("back0"); } }
    else if (this.at === 3) { if (!play) return; if (this.lamp) { this.lamp = false; G.night.wide = 780; G.sound("lantern", 1); G.fx.stars(p.x, p.y - 170, 16, 320); this.u = 0; } if (this.u > .9) { this.at = 4; this.u = 0; G.tale("back1"); } }
    else if (this.at === 4) { if (!play) { this.u = 0; return; } if (!this.rain) { this.rain = true; H.magic("down"); C.rime.air.pour(G, 14); } if (this.u < 1.1 + this.n * .3) return; const o = this.mob[this.n++]; if (o && !o.out) { C.spark.air.sky(G, o.x, o.y + 8, 1.3, {}); o.volt = o.char = 1; o.hp = 0; o.air({ k: "down", f: sign(o.x - p.x), fx: 300 * sign(o.x - p.x), fy: -560, power: 3, who: {} }, G); G.shake(9); } if (this.n > this.mob.length + 2) { this.at = 5; G.tale("back2"); } }
    else if (play) { G.night.wide = 0; G.night.thick = .74; G.joined = "rime"; const P = G.save.party; if (P && P.length < 4 && !P.includes("rime")) G.save.party = [...P, "rime"]; G.part(null); G.fx.stars(this.A.x, this.y - 170, 16, 360); G.turn("rime"); this.over = true; }
  }
  draw(g, G) { if (!this.A) return; g.shade = 0; this.A.draw(g); if (this.lamp) light(g, this.A.x + 62 * this.A.f, this.y - 128, this.t); }
}
/** A stage is built: without the lamp its night is thicker. */
export const gloom = G => { G.night = G.things.find(o => o instanceof Night); if (G.save.gone === 1 && G.id === AT.market && G.night) G.night.thick = .93; };
