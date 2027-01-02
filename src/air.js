// Her magic: the air. One swipe is one wind, winds that follow each other quickly become a combo.
// Kinds: up, down, side, arc (up and to the side), low (down and to the side), whirl (a circle).
import { rgba } from "./gl.js?v=20270103021756"; import { lerp, clamp, ease, surface } from "./world.js?v=20270103021756"; import { toss, tired } from "./things.js?v=20270103021756"; import { WOOD, smash } from "./action.js?v=20270103021756"; import { knows, rank } from "./learn.js?v=20270103021756"; import { ignite, steam, carried } from "./react.js?v=20270103021756";
const { sin, cos, abs, min, max, PI, hypot, sign, random, exp } = Math, R = (a, b) => a + random() * (b - a), out = u => 1 - (1 - clamp(u)) ** 3;
export const KIND = ["side", "low", "down", "low", "side", "arc", "up", "arc"];                    // eight directions, clockwise from the right
export const COMBO = { fall: ["up", "down"], geyser: ["down", "up"], ladder: ["up", "up"], comet: ["up", "side"], gale: ["side", "side", "side"], cross: ["side", "back"], wave: ["low", "arc"], rush: ["low", "side"], razor: ["arc", "side"], stone: ["down", "side"], rain: ["up", "up", "down"], hunt: ["whirl", "side"] };
export const link = () => 1.25 + .35 * rank("long"), AMBER = rgba(1, .70, .34);                               // seconds between two winds of a combo; the colour of a wind that carries fire
/** How wide her winds are: a card makes all of them larger. */
export const wide = () => 1 + .18 * rank("wide");
/** Which special wind comes out, seen from the winds before it. */
function special(log, k, f, t) {
  const a = log.at(-1), b = log.at(-2); if (!a || t - a.t > link()) return null; const b2 = b && a.t - b.t < link();
  if (k === "side") { const s = { low: "rush", arc: "razor", down: "stone", whirl: "hunt" }[a.k]; if (s) return s; } if (k === "down" && a.n === "ladder") return "rain";
  if (k === "down" && (a.k === "up" || a.k === "arc")) return "fall"; if (k === "up" && a.k === "down") return "geyser"; if (k === "up" && a.k === "up" && a.n !== "ladder") return "ladder"; if (k === "side" && a.k === "up") return "comet";
  if (k === "side" && a.k === "side") return a.f !== f ? "cross" : b2 && b.k === "side" && b.f === f && a.n !== "gale" ? "gale" : null; if (k === "arc" && a.k === "low" && a.f === f) return "wave";
  if (a.k === k && !a.n && a.f === f) { if (k === "low" || k === "arc") return "wave"; if (k === "down") return "geyser"; } return null;      // the same wind again always becomes a strong one
}
/** The ground under a point, or null over a deep gap. */
export const floor = (G, x, y) => surface(G, x, y)?.[1] ?? null;

// ---------- the ways a stroke of air can take: s runs from 0 to 1
const helix = (x, y, H, a, b, turns, ph, d) => s => { const w = ph + d * s * turns * 2 * PI, r = lerp(a, b, s); return [x + r * cos(w), y - H * s + r * .24 * sin(w)]; };
const line = (x, y, f, L, amp, ph, r = 0, at = .5) => s => { const q = r ? clamp((s - at) / .30) * 2 * PI : 0; return [x + f * (L * s + r * sin(q)), y + amp * sin(s * 4.6 + ph) - r * (1 - cos(q))]; };
const bow = (x, y, f, r0, r1, a, b) => s => { const w = lerp(a, b, s) * PI / 180, r = lerp(r0, r1, s); return [x + f * r * cos(w), y - r * sin(w)]; };
const pour = (x, top, y, d, w, L) => s => { const a = clamp(s / .6), b = clamp((s - .52) / .48); return [x + d * (w * (1 - a * .4) + L * b * b * (1.6 - .6 * b)), lerp(top, y - 16, a ** 1.25) - 46 * sin(b * PI * .9) * b]; };

export class Air {
  constructor() { this.z = []; this.s = []; this.tw = []; this.log = []; this.lock = 0; this.q = []; this.later = []; this.t = 0; this.hits = 0; this.hitT = 0; this.boost = 1; this.turns = new Set(); this.cap = 1; this.wait = 0; this.shocks = []; this.br = null; this.balls = []; this.last = 0; this.who = null; this.echo = false; this.ember = 0; this.good = 0; }
  /** Only a few opponents strike at a time (cap): each takes a turn, and gives it back. */
  has(o) { return this.turns.has(o); }
  take(o) { if (this.has(o)) return true; if (this.turns.size >= this.cap || this.wait > 0) return false; this.turns.add(o); if (this.cap > 1) this.wait = .3; return true; }
  free(d, o) { if (this.turns.delete(o)) this.wait = max(this.wait, this.cap > 1 ? d * .55 : d); }
  /** A swipe: d = 0..7, or "whirl". It waits its turn when she is still busy with the last one. */
  /** Another hero takes over: what is on its way still flies, but nothing new begins here. */
  leave() { this.idle = true; this.q = []; this.br = null; }
  /** She comes in with a gust. */
  join(G) { const p = G.p, x = p.x, y = p.y - 140; this.who = { src: "join" }; this.echo = true; G.sound("airUp", .8, 1.2); G.fx.burst(x, y, 1.4); G.fx.dust(x, p.y + 10, 1, 1.1); G.fx.dust(x, p.y + 10, -1, 1.1); G.fx.leaves(x, y, 8, 460); this.zone({ k: "nova", x, y, rx: 240, ry: 190, life: .07, fx: 560, fy: -400, away: x, power: .8, f: p.face }); }
  /** How different her last six moves were: always the same two are known after a while and do little, four different ones do more. The deeper the road, the faster they learn. */
  fresh_(G, o) { const L = this.log; if (L.length < 6 || this.t - L[0].t > 9) return 1; const n = new Set(L.map(a => a.n || a.k)).size; if (n > 3) return 1.15; if (n > 2 || G.deep < 1) return 1; if (!(this.dull > this.t)) { this.dull = this.t + 7; G.named("knows"); } return max(.45, 1 - .14 * G.deep); }
  ask(d) { this.q.push({ d, t: this.t }); if (this.q.length > 2) this.q.shift(); }
  /** A puff of wind; fire and lightning have none. */
  gust(G, x, y, s) { G.fx.air(x, y, s); }
  stroke(f, o = {}) { if (this.s.length < 46) this.s.push({ f, who: this.who, t: -(o.d || 0), T: o.T || .5, w: (o.w || 30) * wide(), n: o.n || (random() < .62 ? "air1" : "air2"), a: o.a ?? 1, len: o.len || 1, back: o.back, flip: random() < .5 }); }
  /** Every wind knows the swipe it comes from (who) and whether it is only an echo made by a card. */
  zone(o) { const z = { t: -(o.d || 0), life: .3, rx: 100, ry: 100, vx: 0, vy: 0, hit: new Set(), power: this.boost, who: this.who, echo: this.echo, ...o }, q = wide(); z.rx *= q; z.ry *= q; if (this.who?.combo) z.power *= 1 + .15 * rank("long"); this.z.push(z); if (this.ember > 0 && rank("ember")) this.kindle(z); }
  after(d, f) { const { who, echo } = this; this.later.push({ d, f: () => { const a = this.who, b = this.echo; this.who = who; this.echo = echo; f(); this.who = a; this.echo = b; } }); }
  /** A card repeats a wind: weaker, and nobody gets used to it. */
  again(d, f) { this.after(d, () => { this.echo = true; const b = this.boost; this.boost = .7; f(); this.boost = b; }); }
  /** The wind has gone through a fire and carries it on. */
  kindle(z) { if (z.fire) return; z.fire = true; z.power *= 1.3; if (z.who) z.who.fire = true; }

  find(k, f) { return special(this.log, k, f, this.t); }
  cast(G, d) {
    const p = G.p, k = d === "whirl" ? "whirl" : KIND[d], f = k === "whirl" || k === "up" || k === "down" ? p.face : (d === 0 || d === 1 || d === 7) ? 1 : -1, s = k === "whirl" ? this.twice?.(f) || "whirl" : this.find(k, f), n = s && knows(G, s) ? s : null;
    if (!knows(G, k)) { G.sound("airSide", .3, 1.4); this.gust(G, p.x + f * 90, p.y - 150, .7); this.lock = .2; return; }        // not hers yet: only a small puff of air
    this.who = { src: n || k, combo: !!n && n !== "whirl", grit: this.grit, blue: this.fierce?.(n) }; this.last = d; this.log.push({ k, f, t: this.t, n }); if (this.log.length > 6) this.log.shift(); this.lock = n ? .19 : .14; if (p.edge) { p.edge = null; p.wait = .25; }
    if (!p.held) p.face = f; p.H.magic(k); const air = !p.ground && !p.held; p.cast = { k, f, t: 0 }; if (n) { G.named(n); G.sound("chime", .8); } G.nexts();
    const x = p.x, y = p.y; this[n || k](G, x, y, f, air, p, d); this.cards(G, n, k, f, p); if (air && k !== "down" && p.vy > -120 && p.hang > 0) { p.hang--; p.vy = -170; }
    p.H.blast = k === "up" || k === "arc" ? [-f * 60, -330] : k === "down" ? [0, 260] : [-f * 420, -40]; G.nudge(k === "up" ? [0, -1] : k === "down" ? [0, 1] : [f, k === "arc" ? -.6 : k === "low" ? .4 : 0], n ? 12 : 4);
  }
  /** What her cards add to the wind she has just made. */
  cards(G, n, k, f, p) {
    if (n && n !== "whirl") { if (rank("finale")) this.after(.5, () => { this.echo = true; this.burst(G, p.x + p.face * 230, p.y - 150, 200 + 50 * rank("finale"), 1.5, p.face); }); return; }
    if (k === "side") { for (let i = 1; i <= rank("echo"); i++) this.again(.17 * i, () => this.side(G, p.x, p.y, f, false, p));
      if (rank("back")) this.again(.44, () => { const x = p.x + f * 760, h = p.y - 150; G.sound("airSide", .6, 1.2); this.blade(G, x, h, -f * 1700, 0, -f, 0, .9, 1.2, .4); for (let i = 0; i < 3; i++) this.stroke(line(x, h + (i - 1) * 50, -f, 700, 14, i * 2, i === 1 ? 40 : 0), { d: i * .02, T: .46, w: 32, len: .8 }); this.zone({ k: "side", x, y: h, rx: 100, ry: 140, vx: -f * 1600, life: .38, fx: -f * 640, fy: -260, f: -f }); }); }
    if (k === "up") for (let i = 1; i <= rank("tall"); i++) this.again(.10 * i, () => this.up(G, p.x, p.y, f, false, p, 6, 520, 1010, p.x + f * (118 + 190 * i)));
    if (k === "arc") for (let i = 1; i <= rank("blades"); i++) this.again(.13 * i, () => this.arc(G, p.x, p.y, f, false, p, 7, 1 + .12 * i));
    if (k === "low" && rank("both")) this.again(.06, () => this.low(G, p.x, p.y, -f, false, p));
  }
  // ---------- the winds. (x,y): her feet, f: which way, air: she is in the air
  up(G, x, y, f, air, p, d, H = 520, v = 1010, at) {
    const cx = at ?? (air ? x : x + f * 118), g = floor(G, cx, y - 20), b = g !== null && g - y < 260 ? g : y + 40; G.sound("airUp", H > 600 ? 1 : .85);
    for (let i = 0; i < 4; i++) this.stroke(helix(cx, b - 8, H * R(.86, 1.06), 34 + i * 12, 78 + i * 16, 1.25 + i * .12, i * 1.6 + R(0, .5), i % 2 ? 1 : -1), { d: i * .05, T: .62, w: 34 - i * 3, back: i === 2, len: .72 });
    this.stroke(line2(cx - 20 * f, b, cx + 14 * f, b - H * 1.08, 24), { d: .03, T: .5, w: 26, n: "air2" });
    this.ground(G, cx, b, g, 1); this.lift(G, cx, b, H, 16); this.zone({ k: "up", x: cx, y: b - H / 2 + 20, rx: 118, ry: H / 2 + 40, life: .3, fx: 0, fy: -v, cx, f });
    if (air && p.hops > 0) { p.hops--; p.vy = -960; p.free = true; p.ground = null; p.gliding = false; } else if (air) p.vy = min(p.vy, -240);
  }
  ladder(G, x, y, f, air, p) { this.boost = 2; this.up(G, x, y, f, false, p, 6, 780, 1290); this.boost = 1; p.vy = -1190; p.free = true; p.ground = null; p.coyote = 0; p.gliding = false; p.vx = lerp(p.vx, f * 240, .6); p.H.twirl = 0; G.shake(4); for (let i = 0; i < 2; i++) this.stroke(helix(x + f * 40, y, 640, 60, 34, 1.4, i * 3, 1), { d: .04 * i, T: .7, w: 30 }); }
  geyser(G, x, y, f, air, p) { G.shake(8); G.stop = .05; for (const [q, w] of [[0, 0], [-215, .07], [215, .07]]) this.after(w, () => { this.boost = 2; this.up(G, x, y, f, false, p, 6, q ? 560 : 800, q ? 1100 : 1330, x + f * 60 + q); this.boost = 1; }); if (air && p.hops > 0) { p.vy = -900; p.free = true; p.hops--; } }
  side(G, x, y, f, air, p) {
    G.sound("airSide"); const h = y - 150; for (let i = 0; i < 5; i++) this.stroke(line(x - f * (150 - i * 20), h + (i - 2) * 40 + R(-9, 9), f, 760 + R(-90, 60), R(8, 20), R(0, 6), i === 1 || i === 3 ? R(34, 50) : 0, R(.42, .56)), { d: i * .022, T: .46, w: [22, 34, 40, 30, 20][i], len: .8 });
    this.blade(G, x + f * 90, h, f * 1750, 0, f, 0, .8, 1.25, .34); this.zone({ k: "side", x: x + f * 80, y: h, rx: 96, ry: 140, vx: f * 1750, life: .36, fx: f * 860, fy: -300, f }); this.carry(G, x, y, f, 10); if (!this.echo) this.dash(G, p, f, air);
  }
  gale(G, x, y, f, air, p) {
    G.sound("airSide", 1.1); G.sound("tornado", .55); G.shake(9); G.stop = .05; const h = y - 170; for (let i = 0; i < 10; i++) this.stroke(line(x - f * R(120, 260), h + (i - 4.5) * 42, f, R(1000, 1350), R(12, 30), R(0, 6), i % 3 === 1 ? R(46, 74) : 0, R(.35, .6)), { d: i % 4 * .03, T: R(.55, .75), w: R(24, 50), len: .85 });
    for (let i = 0; i < 3; i++) this.after(i * .06, () => this.blade(G, x + f * 80, h + (i - 1) * 78, f * 1900, 0, f, 0, 1.1, 1.8, .5)); this.zone({ k: "side", x: x + f * 60, y: h, rx: 130, ry: 240, vx: f * 1900, life: .6, fx: f * 1320, fy: -480, power: 2, f }); this.carry(G, x, y, f, 26); this.dash(G, p, f, air);
  }
  comet(G, x, y, f, air, p) {
    G.sound("airSide", 1.1); G.shake(5); const h = y - 190; for (let i = 0; i < 6; i++) this.stroke(line(x - f * 120, h - 170 + i * 66, f, R(860, 1080), 14, R(0, 6), i % 2 ? 44 : 0, .5), { d: i * .018, T: .5, w: R(26, 46), len: .8 });
    this.blade(G, x + f * 90, h, f * 2000, 0, f, 0, 1.1, 1.7, .4); this.zone({ k: "side", x: x + f * 100, y: h - 70, rx: 150, ry: 300, vx: f * 2000, life: .42, fx: f * 1650, fy: -190, power: 2, f, comet: true }); this.carry(G, x, y, f, 14); this.dash(G, p, f, air);
  }
  cross(G, x, y, f, air, p) {
    G.sound("airSide"); this.after(.08, () => G.sound("airArc")); const cx = x + f * 210, h = y - 140; for (const q of [-1, 1]) { for (let i = 0; i < 4; i++) this.stroke(line(cx + q * 640, h + (i - 1.5) * 52, -q, 600, 16, i * 2, i === 1 ? 40 : 0), { d: i * .025, T: .5, w: 34, len: .8 }); this.blade(G, cx + q * 560, h, -q * 1650, 0, -q, 0, .9, 1.2, .32); this.zone({ k: "side", x: cx + q * 620, y: h, rx: 130, ry: 190, vx: -q * 1500, life: .36, pull: cx, fx: 0, fy: -260, f: -q }); }
    this.after(.36, () => { G.sound("airUp", .9); G.shake(8); this.gust(G, cx, h, 2.1); for (let i = 0; i < 4; i++) this.stroke(helix(cx, y, 460, 80, 40, 1.4, i * 1.6, i % 2 ? 1 : -1), { d: i * .03, T: .55, w: 32 }); this.lift(G, cx, y, 460, 18); this.zone({ k: "up", x: cx, y: h - 40, rx: 190, ry: 260, life: .12, fx: 0, fy: -900, power: 2, cx, f }); });
  }
  arc(G, x, y, f, air, p, d, k = 1) {
    G.sound("airArc", k > 1 ? 1.1 : 1); const cx = x + f * 10, cy = y - 150; for (let i = 0; i < 4; i++) this.stroke(bow(cx, cy, f, (90 + i * 34) * k, (190 + i * 62) * k, -78 + i * 4, 88 - i * 6), { d: i * .03, T: .46, w: (48 - i * 7) * (k > 1 ? 1.2 : 1), len: .85 });
    this.stroke(line2(x + f * 60, y - 110, x + f * 470 * k, y - 560 * k, 30 * f), { d: .06, T: .5, w: 30, n: "air2" }); this.blade(G, x + f * 80, y - 170, f * 1050, -1080, f, -.80, .85 * k, 1.5 * k, .38); this.carry(G, x, y, f, 8, -500);
    this.zone({ k: "arc", x: x + f * 84, y: y - 120, rx: 120 * k, ry: 130 * k, vx: f * 1050, vy: -950, life: .36, fx: f * 470 * (k > 1 ? 1.2 : 1), fy: -930 * (k > 1 ? 1.3 : 1), power: k > 1 ? 2 : 1, f }); if (air && p.hops > 0) { p.hops--; p.vy = -720; p.vx = f * 700; p.free = true; p.gliding = false; } else if (air) p.vy = min(p.vy, -200);
  }
  wave(G, x, y, f, air, p) { G.shake(8); G.stop = .04; const g = floor(G, x + f * 160, y - 20); this.ground(G, x + f * 160, y, g, 1.6); this.arc(G, x, y, f, air, p, 7, 1.55); this.after(.07, () => this.arc(G, x + f * 170, y - 20, f, false, p, 7, 1.2)); }
  low(G, x, y, f, air, p) {
    G.sound("airSweep"); const g = floor(G, x + f * 60, y - 20), b = g ?? y, down = b - y > 90, sx = x + f * 60; if (down) this.stroke(line2(x, y - 130, sx + f * 170, b - 30, -50 * f), { T: .4, w: 40 }); const X = down ? sx + f * 150 : x - f * 40;
    for (let i = 0; i < 4; i++) this.stroke(line(X, b - 22 - i * 24, f, R(620, 780), R(5, 12), R(0, 6), i > 1 ? R(24, 40) : 0, R(.4, .6)), { d: (down ? .1 : 0) + i * .03, T: .52, w: 34 - i * 4, len: .8 });
    for (let i = 0; i < 6; i++) this.after((down ? .1 : 0) + i * .045, () => { const q = X + f * (60 + i * 105), e = floor(G, q, b - 30); if (e !== null && abs(e - b) < 60) { G.fx.add({ seq: "dust", x: q, y: e + 8, py: 1, f, vx: f * 210, life: .5, s: 1 - i * .07 }); G.fx.leaves(q, e - 10, 2, 190, f * 330); } });
    this.zone({ k: "low", d: down ? .1 : 0, x: X + f * 60, y: b - 60, rx: 90, ry: 84, vx: f * 1420, life: .46, fx: f * 380, fy: -560, trip: true, f }); if (air && down) { p.vx = f * 720; p.vy = max(p.vy, 420); }
  }
  down(G, x, y, f, air, p, d, k = 1) {
    if (air && floor(G, x, y) === null) { p.vy = min(p.vy, -300); G.sound("airUp", .5); this.press(G, x, y, k, f); for (let i = 0; i < 4; i++) this.stroke(line2(x + (i - 1.5) * 46, y - 120, x + (i - 1.5) * 60, y + 380, 10), { d: i * .02, T: .34, w: 34 }); return; }   // never down into a deep gap
    if (air) { p.dive = k; p.diveY = y; p.diveWho = this.who; p.vy = 1650; p.vx *= .35; p.gliding = false; p.free = false; G.sound("airUp", .5); const b = floor(G, x, y); for (let i = 0; i < 4; i++) this.stroke(line2(x + (i - 1.5) * 46, y - 420, x + (i - 1.5) * 30, min(b, y + 520) - 40, 10), { d: i * .02, T: .34, w: 34, n: i % 2 ? "air2" : "air1" }); this.press(G, x, y, k, f); return; }
    this.press(G, x + f * 90, y, k, f); this.slam(G, x + f * 90, y, k, f);
  }
  /** Air falls on everything that flies. */
  press(G, x, y, k, f) { this.zone({ k: "down", x, y: y - 330, rx: 210 * (k > 1 ? 1.35 : 1), ry: 560, life: .16, fx: 0, fy: 1750, sky: true, power: k, f }); }
  /** The column meets the ground and runs out to both sides. */
  slam(G, x, y, k = 1, f = 1, drawn) {
    if (rank("draw") && !drawn && !this.echo) { this.gather(G, x, y, 480); this.after(.16, () => this.slam(G, x, y, k, f, true)); return; }
    const far = 4 * rank("quake"); if (far) for (const q of [-1, 1]) this.after(.1, () => { this.echo = true; for (let i = 0; i < 4 + far; i++) this.after(i * .045, () => { const X = x + q * (200 + i * 84), e = floor(G, X, y - 60); if (e !== null && abs(e - y) < 60) { G.fx.add({ seq: "blow", x: X, y: e + 10, py: 1, life: .4, s: .8 }); if (i % 2) G.fx.bits(G, X, e, 1, 460, "rock"); } }); this.zone({ k: "low", x: x + q * 180, y: y - 60, rx: 80, ry: 80, vx: q * 1860, life: .045 * (4 + far), fx: q * 340, fy: -620, trip: true, f: q, power: .9 }); });
    G.sound("airSlam", k > 1 ? 1.15 : .95); G.shake(k > 1 ? 15 : 9); G.stop = k > 1 ? .07 : .04; const g = floor(G, x, y - 30), b = g ?? y; for (const q of [-1, 1]) for (let i = 0; i < 3 + (k > 1 ? 2 : 0); i++) this.stroke(pour(x + q * 8, b - 460 - i * 40, b - i * 15, q, 20 + i * 24, (260 + i * 60) * k), { d: i * .022, T: .5, w: (44 - i * 6) * (k > 1 ? 1.2 : 1), len: .8 });
    this.ground(G, x, b, g, 1.45 * (k > 1 ? 1.35 : 1)); if (g !== null) for (const q of [-1, 1]) for (let i = 0; i < 4 * k; i++) this.after(i * .04, () => { const X = x + q * (70 + i * 78), e = floor(G, X, b - 30); if (e !== null && abs(e - b) < 60) { G.fx.add({ seq: "dust", x: X, y: e + 8, py: 1, f: q, vx: q * 240, life: .5, s: 1.05 - i * .1 }); G.fx.leaves(X, e - 8, 2, 220, q * 240); } });
    this.zone({ k: "down", x, y: b - 70, rx: 230 * k, ry: 120, life: .12, fx: 260, fy: -640 * (k > 1 ? 1.15 : 1), away: x, power: k, f }); for (const w of G.ways) if (w.hit && w.lv !== undefined && x > w.x0 && x < w.x1) w.hit(700);
  }
  /** The air rushes in from both sides and drags them together. */
  gather(G, x, y, r) { G.sound("suck", .7, 1.3); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) this.stroke(line(x + q * r, y - 40 - i * 60, -q, r * .85, 12, i * 2), { d: i * .02, T: .3, w: 28 }); const L = G.things.filter(o => o.K && !o.out && !o.K.iron && abs(o.x - x) < r * wide() && abs(o.y - y) < 260); for (let i = 0; i < 6; i++) this.after(i * .025, () => { for (const o of L) { const [a, b] = o.floor(G); o.x = clamp(lerp(o.x, x + sign(o.x - x) * 70, .3), min(a + 40, o.x), max(b - 40, o.x)); } }); }
  fall(G, x, y, f, air, p) { this.down(G, x, y, f, air, p, 2, 2); }
  whirl(G, x, y, f, air, p) { p.H.twirl = 0; G.shake(6); G.sound("tornado", 1); for (const w of this.tw) w.T = min(w.T, w.t + .1); for (const q of rank("twins") ? [-f, f] : [f]) { const X = x + q * 210, g = floor(G, X, y - 60); this.tw.push({ x: X, y: g ?? y + 60, f: q, t: 0, T: 2.05 + .55 * rank("eye"), has: new Map(), h: 0, who: this.who, fire: this.ember > 0 && !!rank("ember") }); } for (let i = 0; i < 3; i++) this.stroke(bow(x, y - 165, f, 70, 128 + i * 15, 200, -150), { d: i * .05, T: .5, w: 40 }); if (air) p.vy = min(p.vy, -420); }

  /** Low, then to the side: she herself becomes the wind and goes right through them. */
  rush(G, x, y, f, air, p) {
    if (p.held) p.held = null; G.sound("airDash", 1); G.sound("airSide", 1.1); G.shake(7); let far = 0; if (!air) { while (far < 620 && floor(G, x + f * (far + 60), y - 60) !== null && !G.lands.some(l => l.y < y - 60 && x + f * (far + 60) > l.x0 && x + f * (far + 60) < l.x1)) far += 40; } else far = 420;      // she stops at the edge of a cliff
    const T = max(.06, far / 2000); p.dash = T; p.dashF = f; p.rush = 2000; p.safe = max(p.safe, T + .12); this.after(T, () => { p.rush = 0; p.vx = f * 420; });
    for (let i = 0; i < 6; i++) this.stroke(line(x - f * 90, y - 40 - i * 44, f, far + R(200, 420), 10, R(0, 6), 0, .5), { d: i * .012, T: .42, w: R(24, 44), len: .9 }); this.zone({ k: "rush", x: x + f * 40, y: y - 130, rx: 90, ry: 150, vx: f * 2000, life: T + .06, fx: f * 420, fy: -760, power: 2, f }); this.carry(G, x, y, f, 16);
  }
  /** Up in a bow, then to the side: three thin sickles of air, one after the other. */
  razor(G, x, y, f, air, p) {
    for (let i = 0; i < 3; i++) this.after(i * .11, () => { const X = p.x, Y = p.y - 150 + (i - 1) * 46; G.sound("airArc", .9, 1.2 + i * .12); this.blade(G, X + f * 80, Y, f * 1950, 0, f, (i - 1) * .35, 1.05, 1.5, .5); this.stroke(line(X - f * 40, Y, f, 980, 8, i * 2, 0, .5), { T: .36, w: 26, len: .7 }); this.zone({ k: "side", x: X + f * 60, y: Y, rx: 90, ry: 120, vx: f * 1950, life: .5, fx: f * (i < 2 ? 240 : 1100), fy: i < 2 ? -120 : -520, power: i < 2 ? 1 : 2.2, f }); }); this.carry(G, x, y, f, 10); this.dash(G, p, f, air);
  }
  /** Down, then to the side: the ground itself runs away from her in a row of broken stones. */
  stone(G, x, y, f, air, p) {
    if (air) { this.gale(G, x, y, f, air, p); return; } G.sound("airSlam", 1); G.sound("rubble", 1); G.shake(12); G.stop = .05;
    for (let i = 0; i < 8; i++) this.after(i * .055, () => { const X = x + f * (130 + i * 105), g = floor(G, X, y - 40); if (g === null || abs(g - y) > 90) return; G.fx.add({ seq: "blow", x: X, y: g + 12, py: 1, life: .46, s: 1.15 }); G.fx.bits(G, X, g, 3, 640, "rock", f * 160); if (i % 2) G.fx.bits(G, X, g, 2, 520, "clod"); G.shake(5); this.zone({ k: "stone", x: X, y: g - 70, rx: 70, ry: 110, life: .08, fx: f * 260, fy: -900, power: 1.7, f }); });
  }
  /** Up, up, down: three columns of air come down all around her. */
  rain(G, x, y, f, air, p) { this.down(G, x, y, f, air, p, 2, 2); for (const [q, w] of [[320, .16], [-320, .24], [600, .34], [-600, .42]]) this.after(w, () => { const X = x + q, g = floor(G, X, y - 300); if (g === null) return; for (let i = 0; i < 3; i++) this.stroke(line2(X + (i - 1) * 50, g - 700, X + (i - 1) * 34, g - 30, 12), { d: i * .02, T: .3, w: 40 }); this.press(G, X, g, 1.6, f); this.slam(G, X, g, 1.5, f); }); }
  /** A whirl, then to the side: the storm she has made goes hunting. */
  hunt(G, x, y, f, air, p) { this.side(G, x, y, f, air, p); const w = this.tw.at(-1); if (w) { w.f = f; w.v = 900; w.t = min(w.t, .5); G.sound("tornado", 1, 1.2); G.shake(8); } else this.whirl(G, x, y, f, air, p); }
  /** All she has saved up: the whole storm at once. */
  storm(G) {
    const p = G.p; this.who = { src: "storm" }; this.echo = false; p.safe = max(p.safe, 2.6); p.dive = 0; p.H.magic("whirl"); p.H.twirl = 0; G.named("storm"); G.stop = .16; G.shake(16); G.sound("nova", .9, .8); G.sound("tornado", 1, .8); for (const f of [-1, 1]) { const X = p.x + f * 230, g = floor(G, X, p.y - 60); this.tw.push({ x: X, y: g ?? p.y, f, t: 0, T: 1.9, has: new Map(), h: 0, v: 420, who: this.who }); }
    for (let i = 0; i < 6; i++) this.stroke(bow(p.x, p.y - 165, i % 2 ? 1 : -1, 90, 190 + i * 40, 200, -170), { d: i * .06, T: .7, w: 46 }); this.after(1.0, () => { if (p.ground && !p.out) { p.vy = -760; p.ground = null; p.free = true; } G.sound("airUp", 1.1); this.zone({ k: "up", x: p.x, y: p.y - 200, rx: 620, ry: 420, life: .1, fx: 0, fy: -1150, power: 2, f: p.face }); this.lift(G, p.x, p.y, 640, 24); }); this.after(1.75, () => { this.burst(G, p.x, p.y - 150, 760, 5, p.face); G.quake = 10; });
  }

  // ---------- breath: the finger stays after a swipe and she breathes in; it lets go and everything goes out at once
  breath(h, G) {
    const p = G.p, K = G.keys; let b = this.br;
    if (!b) { if (!K.hold || !knows(G, "hold") || K.down || G.mode !== "play" || p.hurtT > 0 || p.pull || p.out || p.held || !p.ground || this.lock > 0 || this.q.length) return; b = this.br = { t: 0, a: 0, d: this.last, f: p.face, has: new Map(), n: 0 }; G.sound("suck", .9); p.H.magic("side"); }
    if (p.hurtT > 0 || p.out || p.pull || K.down || G.mode !== "play") { this.br = null; this.gust(G, b.x ?? p.x, b.y ?? p.y - 150, .8); return; }
    if (!K.hold) { this.br = null; this.loose(G, b); return; }
    b.t += h; const c = b.c = min(knows(G, "nova") ? 1 : .94, b.t / (1.15 - .28 * rank("lung"))), f = b.f = p.face, x = b.x = p.x + f * (105 + 30 * c), y = b.y = p.y - 172 - 14 * c, wide = b.d === 6 || b.d === 2 || b.d === "whirl", far = (330 + 420 * c) * (1 + .3 * rank("lung")); b.a += (6 + 10 * c) * h; p.H.cast = .10; G.quake = max(G.quake, 2.2 * c);
    if (c >= 1 && !b.full) { b.full = true; G.sound("chime", .8, .7); G.fx.stars(x, y, 8, 260); }
    for (const o of G.things) { if (!o.K || o.out) continue; const [ox, oy] = o.aim, dx = (ox - p.x) * f, d = Math.hypot(ox - x, oy - y); let a = b.has.get(o); if (!a && (d > far || (dx < -30 && !wide) || this.balls.some(q => q.has.has(o)))) continue;      // what the great ball carries stays with it
      if (!a && ((!o.K.poise && b.t > .22) || (c > .85 && d < 300))) { b.has.set(o, a = { a: Math.atan2(oy - y, ox - x), r: d }); this.free(.3, o); }
      if (a) { a.a += (5 + 5 * c) * h; a.r = lerp(a.r, o.K.poise ? 120 : 92, 1 - exp(-h * 5)); this.keep(o); const q = 1 - exp(-h * 12); o.x = lerp(o.x, x + f * 40 + cos(a.a) * a.r, q); o.y = lerp(o.y, y + o.K.tall * .45 + sin(a.a) * a.r * .6, q); o.rot = (o.rot || 0) + 7 * h; o.deep = sin(a.a) < 0; }
      else if (d > 190) { const [l, r] = o.floor(G); o.x = clamp(o.x - sign(ox - p.x) * (130 + 330 * c) * h, l + 40, r - 40); if (random() < h * 14) G.fx.dust(o.x, o.y + 10, sign(ox - p.x), .7); } }
    for (const s of G.seeds) if (!s.got && !s.fly && Math.hypot(s.x - x, s.y - y) < far * .8) s.fly = .01;
    for (const d of G.deco.list) if (abs(d.x - x) < far && abs(d.y - p.y) < 130) d.pv = (d.pv || 0) + sign(x - d.x) * 22 * h;
    b.n -= h; if (b.n <= 0) { b.n = .055 - .02 * c; const q = wide && random() < .5 ? -f : f, r = far * R(.5, .95), v = -q * r / .34, Y = y + R(-190, 130), n = random(); G.fx.add({ n: n < .3 ? "stream" : n < .8 ? "leaf" + (1 + random() * 6 | 0) : "flake1", x: x + q * r, y: Y, vx: v, vy: (y - Y) / .34, f: -q, s: n < .3 ? R(.5, .9) : R(.6, 1), r: n < .3 ? Math.atan((y - Y) / (x - (x + q * r))) : R(0, 6), vr: n < .3 ? 0 : 9, life: .33, end: 1, ...this.drawn?.() }); if (random() < .3 * c) G.fx.bits(G, x + q * R(60, 260), p.y, 1, 260, "rock", -q * 420); }
  }
  /** Out it goes. Short: a push and whatever she had caught is thrown far. Long: the big ball. */
  loose(G, b) {
    const p = G.p, { x, y, f } = b, c = b.c || 0, wide = b.d === 6 || b.d === 2 || b.d === "whirl"; this.lock = .2; p.H.magic(wide ? "up" : "side"); if (b.t < .2) return; this.who = { src: c >= 1 ? "nova" : "hold", blue: this.fierce?.(c) }; this.echo = false;
    if (c >= 1) { G.named("nova"); if (wide) { this.nova(G, p.x, p.y - 150, 500, 4, f); return; } this.balls.push({ x, y, f, t: 0, r: 108, a: b.a, has: b.has, who: this.who }); G.sound("airSide", 1.1); G.sound("tornado", .5); G.shake(7); p.vx = -f * 260; this.carry(G, p.x, p.y, f, 14); return; }
    if (wide) { G.named("push"); this.burst(G, p.x, p.y - 150, 240 + 190 * c, 1.2 + 1.6 * c, f); return; }
    G.named(b.has.size ? "throw" : "spear"); G.sound("spear", 1); G.shake(4 + 4 * c); const v = 2300;
    for (const o of b.has.keys()) if (!o.out && o.up) { o.air({ k: "throw", fx: f * 1500, fy: -300, power: 1.2 + 1.6 * c, f }, G); this.struck(G, o.aim[0], o.aim[1], 1.5); }
    G.fx.add({ n: "spear", x: x + f * 120, y, vx: f * v, f, s: .8 + .5 * c, s1: 1.2 + .6 * c, life: .55, fade: true }); for (let i = 0; i < 2 + 4 * c; i++) G.fx.add({ n: "rock" + (1 + random() * 4 | 0), x: x + R(-50, 50), y: y + R(-50, 50), vx: f * R(1300, 1900), vy: R(-160, 60), g: 700, r: R(0, 6), vr: R(-14, 14), s: R(.5, 1.1), life: .8, end: 1 });
    for (let i = 0; i < 3; i++) this.stroke(line(x - f * 40, y + (i - 1) * 34, f, R(900, 1200), 12, R(0, 6), 0, .5), { d: i * .02, T: .45, w: 30, len: .8 }); this.zone({ k: "spear", x: x + f * 60, y, rx: 90, ry: 100, vx: f * v, life: .55, fx: f * 900, fy: -340, power: 1.2 + 1.8 * c, f }); this.carry(G, p.x, p.y, f, 8);
  }
  /** The big ball rolls through the air, takes up who is light and bursts at who is heavy. */
  ball(b, h, G) {
    b.t += h; b.a += 13 * h; b.x += b.f * (420 + 620 * ease(b.t / .5)) * h; const g = floor(G, b.x, b.y + 60); if (g !== null) b.y = lerp(b.y, g - 160, 1 - exp(-h * 5)); b.r = 108 + 34 * ease(b.t / .8); let hit = b.t > 1 || (G.wall && (b.x < G.wall[0] || b.x > G.wall[1]));      // the edge of an arena holds the others back: it bursts there
    for (const o of G.things) { if (!o.air || b.has.has(o) || o.out) continue; if (Math.hypot(o.aim[0] - b.x, o.aim[1] - b.y) > b.r + (o.rad || 50) * .7) continue; if (o.K && !o.K.poise) { b.has.set(o, { a: 0, r: 60 }); this.struck(G, o.aim[0], o.aim[1], 1); } else if (o.K || o.wild > 0) hit = true; }
    for (const [o, a] of b.has) { if (o.out) continue; a.a += 11 * h; this.keep(o); o.x = lerp(o.x, b.x + cos(a.a) * 70, 1 - exp(-h * 16)); o.y = lerp(o.y, b.y + o.K.tall * .45 + sin(a.a) * 50, 1 - exp(-h * 16)); o.rot = (o.rot || 0) + 12 * h; o.deep = sin(a.a) < 0; }
    if (random() < h * 40) this.carry(G, b.x - b.f * 90, b.y + 150, -b.f, 1); if (g !== null && random() < h * 34) { G.fx.dust(b.x, g + 10, -b.f, 1.1); if (random() < .4) G.fx.bits(G, b.x, g, 1, 420, random() < .5 ? "rock" : "clod"); }
    if (hit) { b.t = 9; this.who = b.who; this.echo = false; this.nova(G, b.x, b.y, 470, 4, b.f); }
  }
  /** A guard in the last moment, with a card: the held breath goes out all around her. */
  still(G, x, y, f) { this.who = { src: "still" }; this.after(.05, () => { this.echo = true; this.burst(G, x, y, 230 + 80 * rank("still"), 1 + .5 * rank("still"), f); }); }
  /** The great ball bursts; with a card it draws breath once more and bursts again. */
  nova(G, x, y, r, k, f) { this.burst(G, x, y, r, k, f); if (rank("nova2")) this.after(.38, () => { this.echo = true; this.burst(G, x, y, r * 1.2, 3.4, f); }); }
  /** Air holds it: it can do nothing, and it is open to whatever comes next. */
  keep(o) { if (o.mode !== "air") { if (o.z) { o.y -= o.z; o.z = 0; } o.go("air"); o.j = 0; } toss(o, 0, 0); }
  /** Everything at once, to all sides. */
  burst(G, x, y, r, k, f) {
    const big = k > 3, g = floor(G, x, y); G.sound(big ? "nova" : "airSlam", 1); G.shake(big ? 18 : 9); G.stop = max(G.stop, big ? .11 : .05); this.zone({ k: "nova", x, y, rx: r, ry: r * .9, life: .12, fx: 640 + 110 * k, fy: -520 - 90 * k, away: x, power: k, f });
    const s = r * wide() / 165; G.fx.add({ n: "nova4", x, y, s: s * .35, s1: s * 1.05, life: .34, r: R(0, 6), vr: 2, fade: 1 }); G.fx.add({ n: "nova5", x, y, s: s * .3, s1: s * 1.5, life: .42, r: R(0, 6), vr: -1, fade: 1 }); if (big) G.fx.add({ n: "nova6", x, y, s: s * .5, s1: s * 1.9, life: .6, r: R(0, 6), vr: 1.4, fade: 1 });
    for (let i = 0; i < 10 + 4 * k; i++) { const a = R(0, 6.28), v = R(500, 1300); G.fx.add({ n: "leaf" + (1 + random() * 6 | 0), x: x + cos(a) * 60, y: y + sin(a) * 60, vx: cos(a) * v, vy: sin(a) * v, drag: 1.6, g: 300, r: a, vr: R(-10, 10), s: R(.6, 1.1), life: R(.6, 1.2), end: 1 }); }
    if (g !== null && g - y < 420) { for (const q of [-1, 1]) for (let i = 0; i < 2 + k; i++) this.after(i * .04, () => { const X = x + q * (70 + i * 90), e = floor(G, X, g - 30); if (e !== null && abs(e - g) < 60) G.fx.add({ seq: "dust", x: X, y: e + 8, py: 1, f: q, vx: q * 300, life: .55, s: 1.25 - i * .1 }); }); G.fx.bits(G, x, g, 3 + 2 * k, 520 + 60 * k, "rock"); G.fx.bits(G, x, g, 2 + k, 460, "clod"); }
  }
  /** The ball in her hands or on its way. */
  sphere(g, x, y, r, a, c) { const k = r / 160, n = c < .4 ? "nova1" : c < 1 ? "nova2" : "nova3"; g.put(n, x, y, { a, sx: k * (n === "nova3" ? 1 : 1.2), sy: k * (n === "nova3" ? 1 : 1.2) }); if (c >= 1) g.put("nova2", x, y, { a: -a * .7, sx: k * 1.55, sy: k * 1.55, c: rgba(1, 1, 1, .8) }); }

  // ---------- small helpers of the winds
  /** The wind takes her with it. */
  dash(G, p, f, air) { if (p.held) { p.held.sail = .55; return; } if (air ? p.dashes > 0 : p.going === f) { if (air) p.dashes--; p.dash = air ? .19 : .15; p.vx = f * 1120; p.dashF = f; G.sound("airDash", .7); G.fx.dust(p.x - f * 30, p.y + 13, -f, air ? .0 : 1); }
    // standing still she steps up to whoever is in front of her
    else if (!air && !p.going) { const o = G.things.find(o => o.K && !o.out && !o.up && abs(o.y - p.y) < 90 && (o.x - p.x) * f > 150 && (o.x - p.x) * f < 460); if (o) { p.dash = min(.15, ((o.x - p.x) * f - 130) / 1120); p.vx = f * 1120; p.dashF = f; G.fx.dust(p.x - f * 30, p.y + 13, -f, .8); } } }
  blade(G, x, y, vx, vy, f, a, s, s1, life) { const q = wide(); G.fx.add({ n: "blade", x, y, vx, vy, f, r: a * f, s: s * q, s1: s1 * q, life, fade: true, drag: 1.2 }); }
  ground(G, x, b, g, k) { if (g === null) { this.gust(G, x, b, k * .9); return; } G.fx.add({ seq: "blow", x, y: b + 12, py: 1, life: .46, s: 1.05 * k }); G.fx.leaves(x, b - 12, 5, 260 * k); for (let i = 0; i < 7 * k; i++) G.fx.add({ n: "grit", x: x + R(-60, 60), y: b - 4, vx: R(-330, 330) * k, vy: R(-520, -160) * k, g: 1500, r: R(0, 6), vr: R(-9, 9), s: R(.5, 1.1), life: R(.35, .7), end: 1 }); }
  /** Leaves and torn paper turn round inside a rising wind. */
  lift(G, x, b, H, n) { for (let i = 0; i < n; i++) G.fx.add({ n: random() < .7 ? "leaf" + (1 + random() * 6 | 0) : random() < .5 ? "flake1" : "wisp" + (1 + random() * 2 | 0), orb: { x, r: R(26, 110), w: R(7, 12) * (random() < .5 ? 1 : -1), a: R(0, 6.3) }, x, y: b - R(0, 60), vy: -H * R(1.2, 2.1), drag: 1.1, g: 420, r: R(0, 6), vr: R(-8, 8), s: R(.5, 1), life: R(.6, 1.15), end: 1 }); }
  carry(G, x, y, f, n, up = -60) { for (let i = 0; i < n; i++) G.fx.add({ n: random() < .72 ? "leaf" + (1 + random() * 6 | 0) : "flake" + (1 + random() * 2 | 0), x: x + f * R(-60, 160), y: y - R(20, 280), vx: f * R(700, 1500), vy: R(-160, 60) + up, drag: 1.7, g: 170, r: R(0, 6), vr: R(-12, 12), s: R(.5, 1), life: R(.5, 1.1), end: 1, sway: 1 }); G.fx.add({ n: "wisp1", x: x + f * 60, y: y - 200, vx: f * 900, drag: 2, f, s: .8, life: .4, end: 1 }); }

  // ---------- time goes on
  step(h, G) {
    this.t += h; this.lock -= h; if (this.hitT > 0 && (this.hitT -= h) <= 0) { this.hits = 0; G.count(0); } const p = G.p;
    if (this.q.length && this.lock <= 0 && G.mode === "play" && p.hurtT <= 0 && !p.pull && !p.out) { const q = this.q.shift(); if (this.t - q.t < .7) this.cast(G, q.d); }
    this.wait -= h; for (const o of this.turns) if (o.out || o.up || o.over) this.free(.5, o);
    for (const w of this.shocks) { w.t += h; w.d -= h; w.x += w.f * 640 * h; const g = floor(G, w.x, w.y - 30); if (g === null || abs(g - w.y) > 40) { w.t = 9; continue; } if (w.d <= 0) { w.d = .055; G.fx.add({ seq: "dust", x: w.x, y: w.y + 8, py: 1, f: w.f, vx: w.f * 160, life: .42, s: 1.35 - w.t }); if (random() < .5) G.fx.leaves(w.x, w.y - 8, 1, 200, w.f * 200); } if (!w.hit && abs(p.x - w.x) < 48 && p.y > w.y - 46 && p.y < w.y + 30) { w.hit = true; p.meet(G, w.f, false, 12); } } this.shocks = this.shocks.filter(w => w.t < .72);
    if (this.later.length) { const L = this.later; this.later = []; for (const l of L) if ((l.d -= h) <= 0) l.f(); else this.later.push(l); } this.ember -= h; if (!this.idle) this.sores(h, G);
    for (const s of this.s) s.t += h; this.s = this.s.filter(s => s.t < s.T);
    for (const z of this.z) { z.t += h; if (z.t < 0) continue; z.x += z.vx * h; z.y += z.vy * h; if (z.fire && random() < h * 90) this.spark(G, z.x + R(-.7, .7) * z.rx, z.y + R(-.8, .8) * z.ry, z.vx * .25); this.touch(z, G); } this.z = this.z.filter(z => z.t < z.life);
    if (!this.idle) this.breath(h, G); for (const b of this.balls) this.ball(b, h, G); this.balls = this.balls.filter(b => b.t < 9);
    for (const w of this.tw) this.turn(w, h, G); this.tw = this.tw.filter(w => w.t < w.T);
  }
  spark(G, x, y, vx = 0) { G.fx.add({ n: random() < .3 ? "spark" : "tiny", x, y, vx: vx + R(-90, 90), vy: R(-260, -60), sway: 1, s: R(.5, 1.1), life: R(.4, .9), vr: 3, end: 1, c: rgba(1, R(.5, .78), .26) }); }
  /** Fire and small cuts go on hurting for a while. */
  sores(h, G) {
    for (const o of G.things) { if (!o.K || o.out || !(o.burn > 0 || o.cut > 0)) continue; const a = o.burn > 0; if (a && random() < h * 26) this.spark(G, o.aim[0] + R(-.7, .7) * o.rad, o.aim[1] + R(-.6, .9) * o.rad); o.burn -= h; o.cut -= h; if ((o.sore = (o.sore ?? .4) - h) > 0) continue; o.sore = .4;
      const n = (a ? .9 : 0) + (o.cut > 0 ? .4 * rank("leaf") : 0); if (!n) continue; if (o.hp <= 0) continue; o.hp -= n * G.force; o.seen = 3; o.pop = -.05; if (!a && !o.K.dry) G.fx.blood(G, o.aim[0], o.aim[1], o.f, .5); if (o.hp <= 0) o.burnt(G); }
  }
  /** Is this one a blade? Her sickles of air are; whirls, columns and blows are not. */
  cuts(z) { return z.k === "side" || z.k === "arc" || z.k === "rush"; }
  /** What a wind meets on its way: creatures, lanterns, fire, plants. */
  touch(z, G) {
    for (const d of G.deco.list) { if (d.x < z.x - z.rx - 40) continue; if (d.x > z.x + z.rx + 40) break; if (WOOD[d.n] && !d.dead && !z.hit.has(d) && abs(d.y - 60 - z.y) < z.ry + 60) { z.hit.add(d); smash(G, d, z); } if (abs(d.y - 40 - z.y) < z.ry + 60) d.pv = (d.pv || 0) + clamp((z.k === "up" || z.k === "down" ? sign(d.x - z.x) * 8 : z.f * 13) - (d.pv || 0), -3, 3); }
    for (const o of G.things) { if (!o.air || z.hit.has(o)) continue; const [x, y] = o.aim; if (abs(x - z.x) > z.rx + (o.rad || 50) || abs(y - z.y) > z.ry + (o.rad || 50)) continue; if (G.wall && o.K && !o.ring && (o.x < G.wall[0] || o.x > G.wall[1])) continue; if (z.sky && !o.up) continue; if (z.k === "down" && !z.sky && o.up && o.by > 300) continue;
      let fx = z.fx, fy = z.fy; if (z.pull !== undefined) fx = clamp((z.pull - x) * 3.3, -1400, 1400); if (z.away !== undefined) fx = z.fx * (sign(x - z.away) || z.f); if (z.cx !== undefined) fx = (z.cx - x) * 2.2; z.hit.add(o); const p = G.p, close = z.k === "side" && abs(o.x - p.x) < 270 && abs(o.y - p.y) < 160;
      const r = o.air({ k: z.k, fx, fy, power: z.power, f: z.k === "nova" ? sign(fx) : z.f, sky: z.sky, comet: z.comet, trip: z.trip, echo: z.echo, close: close && !z.echo, who: z.who, cut: this.cuts(z), cold: this.frosty, fire: !!z.fire || (this.sparks && z.power >= 2) }, G); if (r === "fire") { this.kindle(z); this.ember = 5; G.sound("nova", .35, 1.7); }
      if (r === "body") { if (o.K && !z.fire && z.fire !== false && o.burn > 0 && !z.echo && z.k !== "down") { if (this.frosty) steam(G, o); else { this.kindle(z); carried(G); } } else if (o.K && z.fire) ignite(G, o); if (o.K && rank("leaf") && z.k === "side") o.cut = 2.4; this.bite?.(o, z, G); this.struck(G, x, y, z.power, z.who, z.echo); if (close && !z.echo && o.K) { p.dash = min(p.dash, .03); p.vx *= .25; } } }
    for (const o of G.ways) if (o.av !== undefined && !z.hit.has(o) && abs(o.x - z.x) < z.rx + 100 && abs(o.y - z.y) < z.ry + 160) { z.hit.add(o); o.av += z.f * 1.6; }
  }
  /** A body was hit: the count goes up, time holds its breath, she can jump in the air again. */
  /** What a hit looks like. */
  mark(G, x, y, k) { this.gust(G, x, y, .8 + .35 * k); G.sound("airHit", .8 + .15 * k); }
  struck(G, x, y, k = 1, who = this.who, echo) { if (who && !echo) G.practised(who); if (rank("kind") && ++this.good >= 14 - 4 * rank("kind") && !(this.kindT > this.t)) { this.good = 0; this.kindT = this.t + 2; G.p.heal(G, 4); } const A = G.air; A.hits++; G.p.won(G, k); if (who?.src !== "storm") G.charge(.009 + .013 * k); A.hitT = 1.9; G.count(A.hits); this.mark(G, x, y, k); G.stop = max(G.stop, .03 + .02 * k); G.shake(2 * k); const p = G.p; if (p.air < 1.8) p.fresh(); }
  turn(w, h, G) {
    w.t += h; const g = floor(G, w.x + w.f * 40, w.y - 60); if (g !== null && abs(g - w.y) < 90) { w.x += w.f * (w.v || 230) * h; w.y = lerp(w.y, g, min(1, h * 12)); } w.h = 560 * ease(w.t / .35); const end = w.t >= w.T;
    if (!end && random() < h * 34) this.lift(G, w.x, w.y, 520, 1); if (!end && random() < h * 13) G.fx.add({ seq: "dust", x: w.x + R(-50, 50), y: w.y + 10, py: 1, f: random() < .5 ? -1 : 1, vx: R(-160, 160), life: .45, s: R(.6, 1.1) });
    for (const d of G.deco.list) if (abs(d.x - w.x) < 330 && abs(d.y - w.y) < 90) d.pv = (d.pv || 0) + sign(w.x - d.x) * 34 * h * (1.2 - abs(d.x - w.x) / 330) + sin(this.t * 17 + d.x) * 12 * h;
    for (const o of G.things) { if (!o.air) continue; const [x, y] = o.aim, near = abs(x - w.x) < (200 + 90 * rank("eye")) * wide() && y > w.y - 700 && y < w.y + 60; if (!o.body) { if (near && !w.has.has(o)) { w.has.set(o, 1); if (o.air({ k: "up", fx: 0, fy: -700, power: 1, f: w.f }, G) === "fire") { w.fire = true; this.ember = 5; G.sound("nova", .4, 1.6); } } continue; }
      let a = w.has.get(o); if (!a && near && w.t < w.T - .3 && !tired(o)) { w.has.set(o, a = { a: x > w.x ? 0 : PI, t: 0, n: 0 }); if (o.mode === "down") { o.go("air"); o.j = 0; }      /* picked up from the ground: it flies now, and can be hurt again */ this.struck(G, x, y, 1, w.who); } if (!a) continue; if (end) { toss(o, w.f * 420 + cos(a.a) * 260, -1080, G); o.air({ k: "up", fx: o.bx, fy: -1080, power: 2, f: w.f }, G); continue; }
      a.t += h; a.a += 9.5 * h; toss(o, 0, 0, G); const r = lerp(60, 132, ease(a.t / .6)), k = 1 - exp(-h * 9); o.x = lerp(o.x, w.x + cos(a.a) * r, k * 1.6 > 1 ? 1 : k * 1.6); o.y = lerp(o.y, w.y - 120 - 230 * ease(a.t / .7) + 24 * sin(a.a), k); o.rot = (o.rot || 0) + 8 * h; o.deep = sin(a.a) < 0; if (o.burn > 0) w.fire = true; if (w.fire) ignite(G, o); if (a.t > (a.n + 1) * .42) { a.n++; this.struck(G, o.aim[0], o.aim[1], 0, w.who); } }
  }
  // ---------- painting
  back(g, G) { g.shade = 0; for (const s of this.s) if (s.back) this.paint(g, s, rgba(.86, .82, .90, .95)); for (const w of this.tw) this.rings(g, w, true); }
  draw(g, G) { g.shade = 0; const b = this.br; if (b && b.t > .06) { const c = b.c, u = (this.t * 2.6) % 1; g.put("suck", b.x, b.y, { a: b.a * .4, sx: lerp(1.5, .35, u) * (.5 + .6 * c), sy: lerp(1.5, .35, u) * (.5 + .6 * c), c: rgba(1, 1, 1, .85 * sin(u * PI)) }); this.sphere(g, b.x, b.y, (26 + 72 * c) * (1 + .04 * sin(this.t * 30)), b.a, c); } for (const q of this.balls) this.sphere(g, q.x, q.y, q.r, q.a, 1); if (G.p.guardT > 0 && !this.idle) this.shield(g, G.p); for (const w of this.tw) this.rings(g, w, false); for (const s of this.s) if (!s.back) this.paint(g, s); }
  paint(g, s, tint) {
    if (s.t < 0) return; const u = s.t / s.T, a = max(0, out(u * 1.7) ), b = ease((u - .30) / .70) * 1.0, lo = max(b, a - s.len), hi = a; if (hi - lo < .02) return; const q = [], n = 13; for (let i = 0; i <= n; i++) { const e = s.f(lerp(lo, hi, i / n)); q.push(e[0], e[1]); }
    const w = s.w * (.35 + .65 * min(1, (hi - lo) * 1.6)) * min(1, (1 - u) * 4); g.ribbon(s.n, q, { width: w, flip: s.flip, sub: 3, across: 2, thin: true, c: s.who?.fire ? AMBER : tint || rgba(1, 1, 1, s.a) });
  }
  /** Her guard: air that turns in front of her. */
  shield(g, p) { const u = ease(p.guardT / .1), hit = max(0, p.guardHit) * 4; for (let i = 0; i < 4; i++) { const r = (118 + i * 13 + 16 * hit) * u, a = sin(this.t * (9 + i * 2) + i * 1.7) * .22, L = .62 + .3 * ((this.t * 2.3 + i * .27) % 1), q = []; for (let j = 0; j <= 8; j++) { const w = lerp(-L, L, j / 8) * 1.25 + a; q.push(p.x + p.face * (6 + cos(w) * r), p.y - 132 + sin(w) * r * 1.22); } g.ribbon(i % 2 ? "air2" : "air1", q, { width: (i ? 24 : 34) * (1 + hit * .4), sub: 3, across: 2, thin: true, flip: i > 1 }); } }
  rings(g, w, back) {
    const u = w.t / w.T, k = ease(w.t / .3) * ease((w.T - w.t) / .3), N = 9; for (let i = 0; i < N; i++) { const v = i / (N - 1), y = w.y - 14 - w.h * v, sway = 26 * v * sin(this.t * 4.4 + v * 3), r = lerp(38, 158, v ** 1.15) * k * wide() * (1 + .07 * sin(this.t * 11 + i * 2)), ph = this.t * (13 - v * 4) + i * 1.9, q = [], a0 = back ? PI : 0; if (r < 6) continue;
      for (let j = 0; j <= 9; j++) { const a = a0 + j / 9 * PI; q.push(w.x + sway + cos(a) * r, y + sin(a) * r * .27 - (j / 9 - .5) * (back ? -1 : 1) * 14); } g.ribbon(i % 3 === 1 ? "air2" : "air1", q, { width: s => (30 + 26 * v) * k * (.62 + .38 * cos(a0 + s * PI - ph)), sub: 3, across: 2, thin: true, flip: back, c: w.fire ? AMBER : back ? rgba(.80, .75, .85) : 0xffffffff }); }
  }
}
/** A nearly straight stroke with a small bow. */
function line2(x0, y0, x1, y1, bend) { const dx = x1 - x0, dy = y1 - y0, l = hypot(dx, dy) || 1; return s => { const b = bend * sin(s * PI); return [x0 + dx * s - dy / l * b, y0 + dy * s + dx / l * b]; }; }
